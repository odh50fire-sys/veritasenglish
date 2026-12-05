/**
 * Veritas English - 3D 플립 플래시카드 & SRS 복습 평가 엔진
 * 1. 키보드 단축키, TTS 음성 연동, 에빙하우스 단계 승급/강등 처리
 * 2. 양방향 뒤집기 모드 (영어->한국어, 한국어->영어)
 * 3. 학습 성격 배지 표시 (오늘의 학습 vs 복습 n단계)
 * 4. 완료 후 취약 단어 모아보기 & 반대 모드로 뒤집어 재학습
 */

class FlashcardEngine {
    isIdiomOrNativeDeck(word) {
        if (!word) return false;
        const targetStr = [
            word.curatedCollectionId,
            word.curatedCollectionTitle,
            word.collectionId,
            word.collectionTitle,
            word.category,
            word.series,
            word.type,
            word.badge
        ].filter(Boolean).join(' ').toLowerCase();

        return /idiom|phrasal|slang|proverb|native|숙어|구동사|원어민|관용구|슬랭|이어동사/.test(targetStr);
    }

    constructor() {
        this.deck = [];
        this.currentIndex = 0;
        this.isFlipped = false;
        this.currentFilter = 'today'; // 'today', 'review', 'weak', 'all'
        this.flipMode = 'eng-to-kor'; // 'eng-to-kor' | 'kor-to-eng'
        this.sessionHardWords = [];
        this.sessionInitialDeck = [];
        this.actionHistory = [];
        this.reviewedSession = {
            total: 0,
            easy: 0,
            good: 0,
            hard: 0
        };

        this.initKeyboardShortcuts();
    }

    initKeyboardShortcuts() {
        window.addEventListener('keydown', (e) => {
            const activeTab = document.querySelector('.tab-content:not(.hidden)');
            if (!activeTab || activeTab.id !== 'tab-flashcards') return;

            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

            if (e.code === 'Space') {
                e.preventDefault();
                this.flipCard();
            } else if (e.code === 'Backspace' || e.code === 'KeyB') {
                e.preventDefault();
                this.prevCard();
            } else if (e.code === 'ArrowLeft' || e.key === '1') {
                e.preventDefault();
                this.rateCard('hard');
            } else if (e.code === 'ArrowDown' || e.key === '2') {
                e.preventDefault();
                this.rateCard('good');
            } else if (e.code === 'ArrowRight' || e.key === '3') {
                e.preventDefault();
                this.rateCard('easy');
            } else if (e.code === 'KeyP') {
                e.preventDefault();
                this.playAudio();
            } else if (e.code === 'KeyM') {
                e.preventDefault();
                this.toggleFlipMode();
            }
        });
    }

    /**
     * 뒤집기 모드 설정 (영어-한국어 ↔ 한국어-영어)
     */
    setFlipMode(mode) {
        this.flipMode = mode;
        const engBtn = document.getElementById('btn-fc-mode-eng');
        const korBtn = document.getElementById('btn-fc-mode-kor');

        if (engBtn && korBtn) {
            if (mode === 'eng-to-kor') {
                engBtn.className = 'px-3 py-1.5 rounded-lg font-bold bg-white text-blue-900 shadow-2xs border border-blue-200 transition-all cursor-pointer';
                korBtn.className = 'px-3 py-1.5 rounded-lg text-slate-600 hover:text-blue-900 transition-all cursor-pointer';
            } else {
                korBtn.className = 'px-3 py-1.5 rounded-lg font-bold bg-white text-blue-900 shadow-2xs border border-blue-200 transition-all cursor-pointer';
                engBtn.className = 'px-3 py-1.5 rounded-lg text-slate-600 hover:text-blue-900 transition-all cursor-pointer';
            }
        }

        this.isFlipped = false;
        const cardElement = document.getElementById('flashcard-flipper');
        if (cardElement) cardElement.classList.remove('is-flipped');
        this.renderCard();
    }

    toggleFlipMode() {
        this.setFlipMode(this.flipMode === 'eng-to-kor' ? 'kor-to-eng' : 'eng-to-kor');
    }

    /**
     * 필터 버튼 클릭 시 안전 전환 (세션 체크)
     */
    selectFilter(filter) {
        if (this.hasActiveMemorySession() || this.getSavedCheckpoint()) {
            if (!confirm('현재 진행 중인 학습 세션이 초기화됩니다. 새로운 덱으로 학습하시겠습니까?')) {
                return;
            }
            this.clearSessionCheckpoint();
        }
        this.loadDeck(filter, null, true);
    }

    /**
     * 필터링에 맞춰 덱 로드
     */
    loadDeck(filter = 'today', customList = null, forceNew = false) {
        this.currentFilter = filter;
        const allWords = (window.storage.words || []).filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        const nonSamples = allWords.filter(w => !String(w.id || '').startsWith('sample-'));
        const today = window.storage.getTodayDateString();

        if (customList && Array.isArray(customList)) {
            this.deck = customList.filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        } else if (filter === 'today') {
            // 1순위: 오늘 배정된 등록 단어 (샘플 제외 우선)
            const todayNonSamples = nonSamples.filter(w => w.planDate === today);
            if (todayNonSamples.length > 0) {
                this.deck = todayNonSamples;
            } else if (nonSamples.length > 0) {
                // 요일 지정 등으로 오늘 날짜에 배정된 단어가 없다면 가장 가까운 배정일(첫 DAY)의 등록 단어를 로드
                const scheduledDates = Array.from(new Set(nonSamples.map(w => w.planDate).filter(Boolean))).sort();
                const targetDate = scheduledDates.find(d => d >= today) || scheduledDates[0];
                this.deck = targetDate ? nonSamples.filter(w => w.planDate === targetDate) : nonSamples.slice(0, 20);
            } else {
                // 등록된 교재가 아직 없을 때만 샘플/전체 단어 중 오늘 또는 복습 단어 표시
                this.deck = allWords.filter(w => w.planDate === today);
                if (this.deck.length === 0) {
                    this.deck = allWords.filter(w => !w.nextReviewDate || w.nextReviewDate <= today);
                }
                if (this.deck.length === 0) {
                    this.deck = [...allWords];
                }
            }
        } else if (filter === 'review') {
            // 에빙하우스 복습 대상
            this.deck = window.storage.getDueReviewWords();
            if (this.deck.length === 0) {
                this.deck = (nonSamples.length > 0 ? nonSamples : allWords).slice(0, 20);
            }
        } else if (filter === 'weak') {
            this.deck = window.storage.getWeakWords().filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        } else {
            this.deck = nonSamples.length > 0 ? [...nonSamples] : [...allWords];
        }

        // 덱 셔플
        this.shuffleDeck();
        this.currentIndex = 0;
        this.isFlipped = false;
        this.sessionHardWords = [];
        this.actionHistory = [];
        this.sessionInitialDeck = [...this.deck];
        this.reviewedSession = { total: 0, easy: 0, good: 0, hard: 0 };

        // 서브탭 스타일 업데이트
        document.querySelectorAll('.fc-filter-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.filter === filter);
        });

        // 저장된 미완료 세션이 있는 경우 이어하기 배너 확인
        if (!forceNew && !customList) {
            this.showResumeBannerIfAvailable();
        } else {
            this.hideResumeBanner();
        }

        this.saveSessionCheckpoint();
        this.renderCard();
    }

    /**
     * 세션 체크포인트 관리 (중도 이탈 방지) - 학습자 아이디별 키 격리
     */
    getSessionStorageKey() {
        const userId = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_flashcard_session`;
    }

    getSavedCheckpoint() {
        try {
            const raw = localStorage.getItem(this.getSessionStorageKey());
            if (!raw) return null;
            const session = JSON.parse(raw);
            const today = window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
            if (session && session.date === today && Array.isArray(session.deckWordIds) && session.deckWordIds.length > 0 && typeof session.currentIndex === 'number' && session.currentIndex >= 0 && session.currentIndex < session.deckWordIds.length) {
                return session;
            }
            return null;
        } catch (e) {
            console.error('Failed to parse flashcard checkpoint:', e);
            return null;
        }
    }

    saveSessionCheckpoint() {
        try {
            if (!Array.isArray(this.deck) || this.deck.length === 0) return;
            if (this.currentIndex >= this.deck.length) return;
            const session = {
                date: window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10),
                filter: this.currentFilter || 'today',
                flipMode: this.flipMode || 'eng-to-kor',
                deckWordIds: this.deck.map(w => w.id),
                currentIndex: this.currentIndex,
                sessionHardWordIds: (this.sessionHardWords || []).map(w => w.id),
                sessionInitialDeckIds: (this.sessionInitialDeck || []).map(w => w.id),
                reviewedSession: { ...this.reviewedSession },
                actionHistory: [...(this.actionHistory || [])],
                timestamp: Date.now()
            };
            localStorage.setItem(this.getSessionStorageKey(), JSON.stringify(session));
        } catch (e) {
            console.error('Failed to save flashcard checkpoint:', e);
        }
    }

    clearSessionCheckpoint() {
        try {
            localStorage.removeItem(this.getSessionStorageKey());
            this.hideResumeBanner();
        } catch (e) {
            console.error('Failed to clear flashcard checkpoint:', e);
        }
    }

    showResumeBannerIfAvailable() {
        const session = this.getSavedCheckpoint();
        const banner = document.getElementById('fc-resume-banner');
        const infoEl = document.getElementById('fc-resume-info');
        if (!banner || !infoEl) return false;

        if (session) {
            const total = session.deckWordIds.length;
            const current = session.currentIndex;
            const pct = Math.round((current / total) * 100);
            const filterNameMap = { today: '오늘의 학습', review: '복습 단어', weak: '취약 단어', all: '전체 단어' };
            const filterLabel = filterNameMap[session.filter] || '단어 학습';

            infoEl.textContent = `[${filterLabel}] ${current} / 총 ${total}단어 완료 (${pct}%)`;
            banner.classList.remove('hidden');
            if (window.lucide) window.lucide.createIcons();
            return true;
        } else {
            banner.classList.add('hidden');
            return false;
        }
    }

    hideResumeBanner() {
        const banner = document.getElementById('fc-resume-banner');
        if (banner) banner.classList.add('hidden');
    }

    hasActiveMemorySession() {
        return Array.isArray(this.deck) && this.deck.length > 0 && typeof this.currentIndex === 'number' && this.currentIndex >= 0 && this.currentIndex < this.deck.length;
    }

    resumeSavedSession() {
        const session = this.getSavedCheckpoint();
        if (!session) {
            return false;
        }

        const allWords = window.storage ? (window.storage.words || []) : [];
        const wordsMap = new Map(allWords.map(w => [String(w.id), w]));
        const restoredDeck = session.deckWordIds.map(id => wordsMap.get(String(id))).filter(Boolean);

        if (restoredDeck.length === 0) {
            this.clearSessionCheckpoint();
            this.loadDeck('today', null, true);
            return false;
        }

        this.deck = restoredDeck;
        this.currentIndex = Math.min(session.currentIndex || 0, this.deck.length - 1);
        this.currentFilter = session.filter || 'today';
        this.setFlipMode(session.flipMode || 'eng-to-kor');
        this.isFlipped = false;

        const initialDeck = (session.sessionInitialDeckIds || []).map(id => wordsMap.get(String(id))).filter(Boolean);
        this.sessionInitialDeck = initialDeck.length > 0 ? initialDeck : [...this.deck];
        this.sessionHardWords = (session.sessionHardWordIds || []).map(id => wordsMap.get(String(id))).filter(Boolean);
        this.reviewedSession = session.reviewedSession || { total: this.currentIndex, easy: 0, good: 0, hard: 0 };
        this.actionHistory = Array.isArray(session.actionHistory) ? session.actionHistory : [];

        document.querySelectorAll('.fc-filter-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.filter === this.currentFilter);
        });

        this.hideResumeBanner();
        this.renderCard();

        if (window.lucide) window.lucide.createIcons();
        return true;
    }

    discardSavedSession() {
        this.clearSessionCheckpoint();
        this.loadDeck(this.currentFilter || 'today', null, true);
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    flipCard() {
        if (this.deck.length === 0) return;
        const cardElement = document.getElementById('flashcard-flipper');
        if (!cardElement) return;

        if (window.readingEngine && window.readingEngine.hideFloatingTooltip) {
            window.readingEngine.hideFloatingTooltip();
        }

        this.isFlipped = !this.isFlipped;
        if (this.isFlipped) {
            cardElement.classList.add('is-flipped');
            // 한국어->영어 모드일 때 카드를 뒤집으면 영어 오디오 자동 재생
            if (this.flipMode === 'kor-to-eng' && window.storage.settings.autoAudio) {
                setTimeout(() => this.playAudio(), 200);
            }
            // 온보딩: 플래시카드 뒤집기 퀘스트 진행
            if (window.onboardingEngine) window.onboardingEngine.completeQuestStep('flashcardFlipped', 1);
        } else {
            cardElement.classList.remove('is-flipped');
        }
    }

    playAudio() {
        const currentWord = this.deck[this.currentIndex];
        if (currentWord && window.tts) {
            const speakerIcon = document.getElementById('fc-speaker-icon');
            if (speakerIcon) speakerIcon.classList.add('text-amber-500', 'animate-pulse');
            window.tts.speak(
                currentWord.word,
                null,
                () => {
                    if (speakerIcon) speakerIcon.classList.remove('text-amber-500', 'animate-pulse');
                }
            );
        }
    }

    getCurrentWord() {
        return this.deck && this.deck[this.currentIndex] ? this.deck[this.currentIndex] : null;
    }

    playExampleAudio() {
        const currentWord = this.deck[this.currentIndex];
        if (currentWord && currentWord.example && window.tts) {
            window.tts.speak(currentWord.example);
        }
    }

    openShadowingForCurrentCard(useExample = false) {
        const currentWord = this.deck[this.currentIndex];
        if (!currentWord || !window.shadowingEngine) return;
        const targetText = (useExample && currentWord.example) ? currentWord.example : currentWord.word;
        const meaning = (useExample && currentWord.example) ? (currentWord.exampleMeaning || currentWord.meaning) : currentWord.meaning;
        window.shadowingEngine.openPracticeModal({
            targetText,
            meaning,
            title: useExample ? '플래시카드 예문 섀도잉 체크' : '플래시카드 영단어 발음 체크'
        });
    }

    rateCard(rating) {
        if (this.deck.length === 0) return;

        const currentWord = this.deck[this.currentIndex];
        if (currentWord) {
            if (!this.actionHistory) this.actionHistory = [];
            this.actionHistory.push({
                index: this.currentIndex,
                wordId: currentWord.id,
                rating: rating
            });

            window.storage.recordReviewResult(currentWord.id, rating);
            window.storage.markWordFlashcardDone(currentWord.id, rating);
            this.reviewedSession.total++;
            this.reviewedSession[rating]++;
            if (rating === 'hard') {
                if (!this.sessionHardWords.some(w => w.id === currentWord.id)) {
                    this.sessionHardWords.push(currentWord);
                }
                // 취약 단어 클리닉 즉시 연동 (오답 이유 및 타임스탬프 보강)
                const storedWord = window.storage.words?.find(w => w.id === currentWord.id);
                if (storedWord) {
                    storedWord.isWeak = true;
                    storedWord.lastWrongAt = Date.now();
                    storedWord.weakReason = '플래시카드 어려움';
                    window.storage.saveWords();
                }
            }

            // 실시간 학습 현황 및 플래너 동기화
            window.storage.checkAndMarkDayCompletion(window.storage.getTodayDateString());
            if (window.plannerEngine && typeof window.plannerEngine.render === 'function') {
                window.plannerEngine.render();
            }
            if (window.heatmapEngine && typeof window.heatmapEngine.render === 'function') {
                window.heatmapEngine.render();
            }
            if (window.app && typeof window.app.renderDashboard === 'function') {
                window.app.renderDashboard();
            }
        }

        // 다음 카드로 전진
        this.currentIndex++;
        this.isFlipped = false;

        const cardElement = document.getElementById('flashcard-flipper');
        if (cardElement) cardElement.classList.remove('is-flipped');

        if (this.currentIndex >= this.deck.length) {
            this.clearSessionCheckpoint();
            this.renderCompletionScreen();
        } else {
            this.saveSessionCheckpoint();
            setTimeout(() => {
                this.renderCard();
            }, 150);
        }
    }

    /**
     * 이전 학습 단어로 뒤로가기
     */
    prevCard() {
        if (!Array.isArray(this.deck) || this.deck.length === 0) return;

        // 완료 화면에서 뒤로가기 누른 경우 마지막 카드로 복귀
        const compView = document.getElementById('flashcard-completion-view');
        if (compView && !compView.classList.contains('hidden')) {
            compView.classList.add('hidden');
            const activeView = document.getElementById('flashcard-active-view');
            if (activeView) activeView.classList.remove('hidden');
            this.currentIndex = Math.max(0, this.deck.length - 1);
            this.isFlipped = false;
            const cardElement = document.getElementById('flashcard-flipper');
            if (cardElement) cardElement.classList.remove('is-flipped');
            this.saveSessionCheckpoint();
            this.renderCard();
            return;
        }

        if (this.currentIndex <= 0) return;

        // 최근 평가 이력 롤백
        if (this.actionHistory && this.actionHistory.length > 0) {
            const lastAction = this.actionHistory.pop();
            if (lastAction) {
                if (this.reviewedSession) {
                    this.reviewedSession.total = Math.max(0, this.reviewedSession.total - 1);
                    if (lastAction.rating && this.reviewedSession[lastAction.rating] > 0) {
                        this.reviewedSession[lastAction.rating]--;
                    }
                }
                if (lastAction.rating === 'hard') {
                    this.sessionHardWords = (this.sessionHardWords || []).filter(w => w.id !== lastAction.wordId);
                }
            }
        }

        this.currentIndex--;
        this.isFlipped = false;

        const cardElement = document.getElementById('flashcard-flipper');
        if (cardElement) cardElement.classList.remove('is-flipped');

        this.saveSessionCheckpoint();
        this.renderCard();

        if (window.lucide) window.lucide.createIcons();
    }

    renderCard() {
        const container = document.getElementById('flashcard-active-view');
        const emptyView = document.getElementById('flashcard-empty-view');
        const compView = document.getElementById('flashcard-completion-view');

        if (compView) compView.classList.add('hidden');

        if (this.deck.length === 0) {
            if (container) container.classList.add('hidden');
            if (emptyView) emptyView.classList.remove('hidden');
            return;
        }

        // 현재 인덱스가 덱 길이를 초과한 경우 완료 화면으로 정상 전환
        if (this.currentIndex >= this.deck.length) {
            this.clearSessionCheckpoint();
            this.renderCompletionScreen();
            return;
        }

        if (container) container.classList.remove('hidden');
        if (emptyView) emptyView.classList.add('hidden');

        const word = this.deck[this.currentIndex];
        const total = this.deck.length;
        const current = this.currentIndex + 1;
        const today = window.storage.getTodayDateString();

        // 진행률 바 업데이트
        const progressPct = Math.round((current / total) * 100);
        const progressBar = document.getElementById('fc-progress-bar');
        const countText = document.getElementById('fc-counter-text');
        const btnPrev = document.getElementById('btn-fc-prev-card');
        if (progressBar) progressBar.style.width = `${progressPct}%`;
        if (countText) countText.textContent = `${current} / ${total}`;
        if (btnPrev) {
            btnPrev.disabled = (this.currentIndex <= 0);
            btnPrev.classList.toggle('opacity-40', this.currentIndex <= 0);
            btnPrev.classList.toggle('cursor-not-allowed', this.currentIndex <= 0);
        }

        // 요구사항 5: 학습 성격 배지 업데이트 (오늘의 학습 vs 복습 몇단계)
        const sessionBadgeEl = document.getElementById('fc-session-badge');
        if (sessionBadgeEl) {
            if (word.planDate === today) {
                sessionBadgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-200 shadow-2xs';
                sessionBadgeEl.innerHTML = `<i data-lucide="calendar" class="w-3 h-3 text-blue-700"></i><span>오늘의 학습 (${today})</span>`;
            } else if (word.planDate && word.planDate > today) {
                sessionBadgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200 shadow-2xs';
                sessionBadgeEl.innerHTML = `<i data-lucide="calendar" class="w-3 h-3 text-indigo-700"></i><span>예정 학습 (${word.planDate})</span>`;
            } else if (word.nextReviewDate && word.nextReviewDate <= today) {
                if (word.isOverdue || word.nextReviewDate < today) {
                    const diff = window.storage ? window.storage.getDaysDiff(word.nextReviewDate, today) : 1;
                    sessionBadgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300 shadow-2xs animate-pulse';
                    sessionBadgeEl.innerHTML = `<span>🚨</span><span>긴급 복습 (D+${Math.max(1, diff)}일 경과)</span>`;
                } else {
                    const cycleMap = { 1: '🌱 1일 주기', 2: '🌿 3일 주기', 3: '🌳 7일 주기', 4: '🔮 14일 주기', 5: '🏆 30일 마스터' };
                    sessionBadgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200 shadow-2xs';
                    sessionBadgeEl.innerHTML = `<i data-lucide="refresh-cw" class="w-3 h-3 text-amber-700"></i><span>${cycleMap[word.stage || 1] || '1일 주기'} 복습</span>`;
                }
            } else {
                sessionBadgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200';
                sessionBadgeEl.innerHTML = `<i data-lucide="book-open" class="w-3 h-3 text-slate-600"></i><span>단어 학습 (${word.planDate || '전체'})</span>`;
            }
        }

        // 카드 앞/뒷면 엘리먼트
        const stageEl = document.getElementById('fc-stage-badge');
        const tagEl = document.getElementById('fc-tag');
        const wordEl = document.getElementById('fc-word');
        const posEl = document.getElementById('fc-pos');
        const audioBtn = document.getElementById('btn-fc-audio');
        const flipGuideText = document.getElementById('fc-flip-guide-text');

        const meaningEl = document.getElementById('fc-meaning');
        const exampleEl = document.getElementById('fc-example');
        const exampleMeaningEl = document.getElementById('fc-example-meaning');
        const exampleWrap = document.getElementById('fc-example-wrap');

        if (stageEl) {
            stageEl.textContent = `SRS ${word.stage || 1}단계`;
            stageEl.className = `text-xs font-serif font-bold px-2 py-0.5 rounded border ${
                word.stage >= 4 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                word.stage >= 2 ? 'bg-blue-50 text-blue-800 border-blue-200' :
                'bg-slate-100 text-slate-700 border-slate-200'
            }`;
        }
        if (tagEl) tagEl.textContent = word.neungryulDay || word.tag || '기본';

        // 요구사항 4: 영어-한국어 ↔ 한국어-영어 양방향 렌더링
        const stdPos = window.posHelper ? window.posHelper.standardizePos(word.partOfSpeech, word.word, word.meaning) : (word.partOfSpeech || '[명]');
        if (posEl) {
            posEl.textContent = stdPos;
            if (window.posHelper) {
                posEl.className = `px-2 py-0.5 rounded-md font-mono text-xs font-bold border transition-all ${window.posHelper.getBadgeColor(stdPos)}`;
            }
        }

        if (this.flipMode === 'eng-to-kor') {
            // 앞면: 영어 단어
            if (wordEl) wordEl.textContent = word.word;
            if (audioBtn) audioBtn.classList.remove('hidden');
            if (flipGuideText) flipGuideText.textContent = '클릭 또는 스페이스바로 우리말 뜻 확인';

            // 뒷면: 한국어 뜻 & 예문
            if (meaningEl) meaningEl.textContent = word.meaning;
        } else {
            // 앞면: 한국어 뜻 (영단어를 떠올리는 챌린지 모드)
            if (wordEl) wordEl.textContent = word.meaning;
            if (audioBtn) audioBtn.classList.add('hidden'); // 영어 스포일 방지
            if (flipGuideText) flipGuideText.textContent = '클릭 또는 스페이스바로 영단어 확인';

            // 뒷면: 영단어 & 스펠링 & 예문
            if (meaningEl) {
                meaningEl.innerHTML = `
                    <div class="flex items-center justify-center gap-3">
                        <span class="text-blue-950 font-serif font-black text-3xl sm:text-4xl">${word.word}</span>
                        <button class="p-2 rounded-full bg-blue-100 text-blue-900 hover:bg-blue-200 cursor-pointer" onclick="event.stopPropagation(); window.flashcardEngine.playAudio();" title="발음 듣기">
                            <i data-lucide="volume-2" class="w-5 h-5"></i>
                        </button>
                    </div>
                `;
            }
        }

        // 예문 공통 렌더링 (독해와 동일한 클릭 가능한 인터랙티브 단어 토큰)
        if (word.example && word.example.trim()) {
            if (exampleWrap) exampleWrap.classList.remove('hidden');
            if (exampleEl) exampleEl.innerHTML = this.renderInteractiveExampleText(word.example, word.exampleMeaning || '');
            if (exampleMeaningEl) exampleMeaningEl.textContent = word.exampleMeaning || '';
        } else {
            if (exampleWrap) exampleWrap.classList.add('hidden');
        }

        // 뉘앙스 & 문화 유래 팁 렌더링
        // 뉘앙스 & 원어민 팁 영역 제어 (원어민 표현, 구동사, 숙어 단어장에만 한정 노출)
        const nuanceWrap = document.getElementById('fc-nuance-wrap');
        const nuanceText = document.getElementById('fc-nuance-text');
        const isIdiomOrNative = this.isIdiomOrNativeDeck(word);
        if (isIdiomOrNative && word.nuanceTip && word.nuanceTip.trim()) {
            if (nuanceWrap) nuanceWrap.classList.remove('hidden');
            if (nuanceText) nuanceText.textContent = word.nuanceTip;
        } else {
            if (nuanceWrap) nuanceWrap.classList.add('hidden');
        }

        // 자동 오디오 재생 (영어-한국어 모드일 때만 앞면에서 재생)
        if (this.flipMode === 'eng-to-kor' && window.storage.settings.autoAudio && window.tts) {
            setTimeout(() => {
                this.playAudio();
            }, 200);
        }

        if (window.lucide) window.lucide.createIcons();
    }

    renderCompletionScreen() {
        const container = document.getElementById('flashcard-active-view');
        const compView = document.getElementById('flashcard-completion-view');

        if (container) container.classList.add('hidden');
        if (compView) {
            compView.classList.remove('hidden');
            this.clearSessionCheckpoint();

            document.getElementById('fc-summary-total').textContent = this.reviewedSession.total;
            document.getElementById('fc-summary-easy').textContent = this.reviewedSession.easy;
            document.getElementById('fc-summary-good').textContent = this.reviewedSession.good;
            document.getElementById('fc-summary-hard').textContent = this.reviewedSession.hard;

            // 전체 학습 단어 플래시카드 완료 마킹
            this.sessionInitialDeck.forEach(w => {
                window.storage.markWordFlashcardDone(w.id);
            });

            // 학습 이력(History) 자동 기록
            const today = window.storage.getTodayDateString();
            window.storage.recordHistoryLog({
                type: 'flashcard',
                title: `플래시카드 완수 (${this.flipMode === 'eng-to-kor' ? '영어➔한국어' : '한국어➔영어'})`,
                detail: `총 ${this.reviewedSession.total}단어 학습 • 완벽암기 ${this.reviewedSession.easy}, 보통 ${this.reviewedSession.good}, 취약 ${this.reviewedSession.hard}`,
                total: this.reviewedSession.total,
                wordCount: this.reviewedSession.total,
                score: this.reviewedSession.easy + this.reviewedSession.good,
                accuracy: Math.round(((this.reviewedSession.easy + this.reviewedSession.good) / Math.max(1, this.reviewedSession.total)) * 100)
            });

            // 365일 에빙하우스 잔디 히트맵 실시간 동기화
            if (window.heatmapEngine && typeof window.heatmapEngine.render === 'function') {
                window.heatmapEngine.render();
            }

            // 같은 단원에서 스마트 퀴즈를 이미 풀었던 단원이면 플래시카드 완료 즉시 전체 학습 완료 동기화
            if (window.storage && typeof window.storage.syncUnitCompletionForFlashcardWords === 'function') {
                window.storage.syncUnitCompletionForFlashcardWords(this.sessionInitialDeck);
            }

            // 요구사항 3: 일자별 플래너 완료 체크 업데이트
            window.storage.checkAndMarkDayCompletion(today);
            if (window.plannerEngine && window.plannerEngine.render) {
                window.plannerEngine.render();
            }

            // 학습 동기부여 EXP 지급 (+25 EXP) 및 일일 목표 달성 보너스 체크
            if (window.storage && typeof window.storage.addExp === 'function' && this.reviewedSession.total > 0) {
                window.storage.addExp(25, `플래시카드 완수 (${this.reviewedSession.total}단어)`);
                if (typeof window.storage.checkDailyMissionBonus === 'function') {
                    window.storage.checkDailyMissionBonus();
                }
            }

            // 요구사항 6: 취약 단어 보기 & 반대 모드로 뒤집기 버튼 상태 갱신
            const weakBtn = document.getElementById('btn-fc-review-weak');
            const switchModeBtn = document.getElementById('btn-fc-switch-flip-mode');

            if (weakBtn) {
                const weakCount = this.sessionHardWords.length;
                if (weakCount > 0) {
                    weakBtn.classList.remove('hidden');
                    weakBtn.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 text-red-600"></i><span>취약 단어 모아보기 (${weakCount}개)</span>`;
                    weakBtn.onclick = () => this.reviewWeakWordsFromSession();
                } else {
                    weakBtn.classList.remove('hidden');
                    weakBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4 text-emerald-600"></i><span>취약 단어 없음 (완벽!)</span>`;
                    weakBtn.onclick = () => alert('이번 세션에서 취약 단어가 발생하지 않았습니다! 모든 단어를 훌륭히 마스터하셨습니다.');
                }
            }

            if (switchModeBtn) {
                if (this.flipMode === 'eng-to-kor') {
                    switchModeBtn.innerHTML = `<i data-lucide="rotate-ccw" class="w-4 h-4 text-blue-900"></i><span>한국어-영어 뒤집어서 다시 학습</span>`;
                    switchModeBtn.onclick = () => {
                        this.setFlipMode('kor-to-eng');
                        this.loadDeck(this.currentFilter, this.sessionInitialDeck);
                    };
                } else {
                    switchModeBtn.innerHTML = `<i data-lucide="rotate-ccw" class="w-4 h-4 text-blue-900"></i><span>영어-한국어로 뒤집어서 다시 학습</span>`;
                    switchModeBtn.onclick = () => {
                        this.setFlipMode('eng-to-kor');
                        this.loadDeck(this.currentFilter, this.sessionInitialDeck);
                    };
                }
            }

            if (window.lucide) window.lucide.createIcons();

            // 콘페티 축하 효과
            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        }
    }

    /**
     * 이번 세션에서 어려웠던 단어들만 모아서 재학습
     */
    reviewWeakWordsFromSession() {
        if (this.sessionHardWords.length === 0) {
            alert('이번 세션에서 취약 단어로 표시된 단어가 없습니다.');
            return;
        }
        this.loadDeck('weak', this.sessionHardWords);
    }

    /**
     * 플래시카드 예문의 영단어들을 독해 시스템과 동일하게 클릭 가능한 인터랙티브 토큰으로 분할 렌더링
     */
    renderInteractiveExampleText(exampleText, exampleMeaning = '') {
        if (!exampleText) return '';
        const tokens = exampleText.split(/(\s+|[.,!?;:"'()\[\]]+)/);
        const encodedKo = encodeURIComponent(exampleMeaning || '');
        const encodedEn = encodeURIComponent(exampleText || '');
        return tokens.map(token => {
            const clean = token.replace(/[^a-zA-Z\-]/g, '').trim();
            if (clean.length > 0 && /^[a-zA-Z]/.test(clean)) {
                return `<span class="reading-word-token hover:bg-amber-200 hover:text-blue-950 rounded px-0.5 cursor-pointer transition-colors underline decoration-dotted decoration-slate-400 hover:decoration-blue-900" onclick="window.flashcardEngine.handleExampleWordClick(event, '${clean.replace(/'/g, "\\'")}', '${encodedEn}', '${encodedKo}')" title="클릭하여 단어 뜻 & 예문 확인">${token}</span>`;
            }
            return token;
        }).join('');
    }

    /**
     * 예문 속 단어 클릭 시 독해의 실시간 플로팅 툴팁 & 단어 인스펙터 시스템을 호출
     */
    handleExampleWordClick(event, cleanWord, encodedEn, encodedKo) {
        if (event && event.stopPropagation) {
            event.stopPropagation();
        }
        if (event && event.preventDefault) {
            event.preventDefault();
        }

        const sentenceEn = decodeURIComponent(encodedEn || '');
        const sentenceKo = decodeURIComponent(encodedKo || '');

        // 1. 독해 실시간 플로팅 툴팁(Reading Floating Tooltip) 우선 노출
        if (window.readingEngine && window.readingEngine.showFloatingWordTooltip) {
            window.readingEngine.showFloatingWordTooltip(event, cleanWord, sentenceEn, sentenceKo);
        } else if (window.readingEngine && window.readingEngine.openWordInspector) {
            // 플로팅 툴팁이 없는 환경에서는 바로 모달 인스펙터 오픈
            window.readingEngine.openWordInspector(cleanWord, sentenceEn, sentenceKo);
        }
    }

    /**
     * 예문에서 단어장에 추가한 신규 단어를 현재 활성 플래시카드 덱에 즉시 동적 주입
     */
    appendWordToActiveDeck(newWord) {
        if (!newWord || !newWord.id) return;
        if (!Array.isArray(this.deck)) this.deck = [];
        if (!Array.isArray(this.sessionInitialDeck)) this.sessionInitialDeck = [];

        // 중복 단어 방지
        const cleanTarget = (newWord.word || '').trim().toLowerCase();
        const exists = this.deck.some(w => w.id === newWord.id || (w.word && w.word.trim().toLowerCase() === cleanTarget));
        if (exists) return;

        // 현재 덱에 즉시 삽입 (현재 카드의 바로 다음 순서로 배치하여 즉시 학습 가능하게 함)
        if (this.deck.length === 0) {
            this.deck = [newWord];
            this.currentIndex = 0;
        } else {
            const insertIdx = Math.min(this.currentIndex + 1, this.deck.length);
            this.deck.splice(insertIdx, 0, newWord);
        }
        this.sessionInitialDeck.push(newWord);

        // UI 카운터 및 진행률 바 실시간 갱신
        const total = this.deck.length;
        const current = Math.min(this.currentIndex + 1, total);
        const countText = document.getElementById('fc-counter-text');
        const progressBar = document.getElementById('fc-progress-bar');
        if (countText) countText.textContent = `${current} / ${total}`;
        if (progressBar) progressBar.style.width = `${Math.round((current / total) * 100)}%`;

        const compView = document.getElementById('flashcard-completion-view');
        const activeView = document.getElementById('flashcard-active-view');
        const emptyView = document.getElementById('flashcard-empty-view');

        if (compView && !compView.classList.contains('hidden')) {
            compView.classList.add('hidden');
            if (activeView) activeView.classList.remove('hidden');
            this.currentIndex = this.deck.length - 1;
            this.renderCard();
        } else if (emptyView && !emptyView.classList.contains('hidden')) {
            emptyView.classList.add('hidden');
            if (activeView) activeView.classList.remove('hidden');
            this.currentIndex = 0;
            this.renderCard();
        }

        this.saveSessionCheckpoint();
    }

    /**
     * 사용자 전환 시 메모리 캐시 및 세션 완전 초기화
     */
    resetForNewUser() {
        this.clearSessionCheckpoint();
        this.deck = [];
        this.sessionInitialDeck = [];
        this.sessionHardWords = [];
        this.currentIndex = 0;
        this.isFlipped = false;
        this.reviewedSession = { total: 0, easy: 0, good: 0, hard: 0 };
        this.loadDeck('today', null, true);
    }
}

// 전역 인스턴스
window.flashcardEngine = new FlashcardEngine();
