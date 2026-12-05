/**
 * Veritas English - 4종 지능형 스마트 퀴즈 엔진
 * 1. 4지선다 객관식 퀴즈 (Multiple Choice)
 * 2. 스펠링 타이핑 퀴즈 (Spelling Challenge)
 * 3. 리스닝 딕테이션 퀴즈 (Listening Dictation)
 * 4. 문맥 예문 완성 퀴즈 (Sentence Cloze - 순수 영어 문맥 추론)
 * 
 * [고도화 반영]
 * - 취약 단어(오답/어려움 이력) 우선 출제 & 중복 단어 엄격 배제 (Set)
 * - 오늘의 학습 vs 에빙하우스 복습 출제 범위 철저 분리
 * - 문맥 완성 퀴즈에서 한국어 힌트 완전 제거
 * - 퀴즈 완료 시 학습 완료 마킹 및 플래너 달성 체크 연동
 */

class QuizEngine {
    constructor() {
        this.currentMode = 'choice'; // 'choice', 'spelling', 'listening', 'cloze'
        this.currentScope = 'today'; // 'today', 'review', 'weak', 'all'
        this.quizWords = [];
        this.currentIndex = 0;
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.userAnswers = [];
        this.isAnswered = false;

        // 적응형 단계별 오답 추적 Set
        this.previousStageWrongWordIds = new Set();
        this.currentStageWrongWordIds = new Set();

        this.initKeyboardShortcuts();
    }

    initKeyboardShortcuts() {
        window.addEventListener('keydown', (e) => {
            const activeTab = document.querySelector('.tab-content:not(.hidden)');
            if (!activeTab || activeTab.id !== 'tab-quiz') return;

            // 입력창에 포커스 있으면 스펠링/리스닝 제출(Enter) 외 차단
            if (['INPUT'].includes(document.activeElement.tagName)) {
                if (e.key === 'Enter') {
                    if (this.currentMode === 'spelling') this.submitSpellingAnswer();
                    else if (this.currentMode === 'listening') this.submitListeningAnswer();
                }
                return;
            }

            if (this.currentMode === 'choice' && !this.isAnswered) {
                if (['1', '2', '3', '4'].includes(e.key)) {
                    const btn = document.querySelector(`.quiz-opt-btn[data-option="${e.key}"]`);
                    if (btn) btn.click();
                }
            } else if (this.isAnswered && (e.code === 'Space' || e.key === 'Enter')) {
                e.preventDefault();
                this.nextQuestion();
            }
        });
    }

    /**
     * 출제 범위 설정 (오늘의 학습 vs 복습 vs 취약 단어)
     */
    setQuizScope(scope) {
        this.currentScope = scope;
        this.clearSessionCheckpoint();
        this.previousStageWrongWordIds.clear();
        this.currentStageWrongWordIds.clear();
        document.querySelectorAll('.quiz-scope-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.scope === scope);
        });
        this.startQuiz(this.currentMode, { scope: scope, forceNew: true });
    }

    /**
     * 스마트 퀴즈 시작
     */
    startQuiz(mode = 'choice', options = {}) {
        this.currentMode = mode;
        const scope = options.scope || this.currentScope || 'today';
        this.currentScope = scope;

        // 저장된 미완료 세션이 있는 경우 이어하기
        if (!options.forceNew && !options.wordPool && !options.isRetryWrongOnly) {
            const savedSession = this.getSavedCheckpoint();
            if (savedSession && savedSession.mode === mode && savedSession.scope === scope) {
                if (this.resumeSavedSession()) {
                    return;
                }
            }
        }

        if (!options.keepPriorWrong && !options.isRetryWrongOnly && !options.wordPool) {
            this.previousStageWrongWordIds.clear();
            this.currentStageWrongWordIds.clear();
        }

        const allWords = (window.storage.words || []).filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        const nonSamples = allWords.filter(w => !String(w.id || '').startsWith('sample-'));
        const basePool = nonSamples.length >= 4 ? nonSamples : allWords;
        const today = window.storage.getTodayDateString();

        let candidatePool = [];

        if (options.wordPool && Array.isArray(options.wordPool)) {
            candidatePool = options.wordPool.filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        } else if (scope === 'today') {
            const todayNonSamples = nonSamples.filter(w => w.planDate === today);
            if (todayNonSamples.length >= 4) {
                candidatePool = todayNonSamples;
            } else if (nonSamples.length >= 4) {
                // 요일 필터 등으로 오늘 날짜에 배정된 단어가 부족한 경우 가장 가까운 배정일(첫 DAY)의 등록 단어로 즉시 출제
                const scheduledDates = Array.from(new Set(nonSamples.map(w => w.planDate).filter(Boolean))).sort();
                const targetDate = scheduledDates.find(d => d >= today) || scheduledDates[0];
                candidatePool = targetDate ? nonSamples.filter(w => w.planDate === targetDate) : [...nonSamples];
                if (candidatePool.length < 4) {
                    candidatePool = [...nonSamples];
                }
            } else {
                candidatePool = allWords.filter(w => w.planDate === today);
                if (candidatePool.length < 4) {
                    candidatePool = [...allWords];
                }
            }
        } else if (scope === 'review') {
            const rawDue = window.storage.getDueReviewWords();
            // 오늘 배정된 신규 단어(planDate === today)는 복습 퀴즈 풀에서 엄격히 배제 (단, 망각 리셋 단어는 포함)
            candidatePool = rawDue.filter(w => w.planDate !== today || w.lastForgotten);
            if (candidatePool.length < 4) {
                // 복습 단어가 부족할 경우에도 오늘의 신규 단어가 아닌 과거 학습 단어로만 보충
                const pastWords = basePool.filter(w => w.planDate !== today || w.lastForgotten);
                candidatePool = pastWords.length >= 4 ? pastWords : (candidatePool.length > 0 ? candidatePool : pastWords);
            }
        } else if (scope === 'weak') {
            candidatePool = window.storage.getWeakWords().filter(w => !w.isReadingPassage && !w.isGrammarUnit);
            if (candidatePool.length < 4) {
                const stage1Words = basePool.filter(w => (w.stage || 1) === 1);
                candidatePool = stage1Words.length >= 4 ? stage1Words : [...basePool];
            }
        } else {
            // 'all'
            candidatePool = [...basePool];
        }

        // 복습 스코프일 때는 오늘의 신규 학습 단어가 섞여 들어가지 않도록 allWords fallback 차단
        if (candidatePool.length < 4 && scope !== 'review' && allWords.length >= 4 && !options.isRetryWrongOnly) {
            candidatePool = [...allWords];
        }

        if (candidatePool.length < 4 && !options.isRetryWrongOnly) {
            alert('퀴즈를 진행하려면 최소 4개 이상의 단어가 필요합니다.');
            return;
        }

        // 전 단계 오답 단어(1순위) 분리 & 마킹
        const priorWrongWords = [];
        const otherWords = [];

        for (const w of candidatePool) {
            if (this.previousStageWrongWordIds.has(w.id)) {
                w._isPreviousStageWrong = true;
                priorWrongWords.push(w);
            } else {
                w._isPreviousStageWrong = false;
                otherWords.push(w);
            }
        }

        // 셔플
        priorWrongWords.sort(() => Math.random() - 0.5);

        // 요구사항: 신규 등록 단어 & 취약 단어 우선 출제 & 중복 단어 엄격 배제 (Set 기반)
        const urgentNewWords = otherWords.filter(w => (w.tag && (w.tag.includes('예문') || w.tag.includes('추가'))) || w.isCustomWord || (!w.quizDone && w.planDate === today));
        const urgentIds = new Set(urgentNewWords.map(item => item.id));

        const weakList = otherWords.filter(w => !urgentIds.has(w.id) && ((w.failCount && w.failCount > 0) || w.stage === 1 || w.lastRating === 'hard'));
        const weakIds = new Set(weakList.map(item => item.id));

        const normalList = otherWords.filter(w => !urgentIds.has(w.id) && !weakIds.has(w.id));

        // 각 그룹 무작위 셔플
        urgentNewWords.sort(() => Math.random() - 0.5);
        weakList.sort(() => Math.random() - 0.5);
        normalList.sort(() => Math.random() - 0.5);

        // 우선순위: 전단계 오답 -> 신규/예문 추가 단어 -> 취약 단어 -> 일반 단어 순으로 우선 배치
        const prioritized = [...priorWrongWords, ...urgentNewWords, ...weakList, ...normalList];

        // 중복 단어 배제
        const seenWords = new Set();
        const uniqueQuizWords = [];
        const maxLimit = options.isRetryWrongOnly ? candidatePool.length : 10;
        for (const w of prioritized) {
            const cleanWord = (w.word || '').trim().toLowerCase();
            if (!seenWords.has(cleanWord)) {
                seenWords.add(cleanWord);
                uniqueQuizWords.push(w);
            }
            if (uniqueQuizWords.length >= maxLimit) break;
        }

        this.quizWords = uniqueQuizWords;

        this.currentIndex = 0;
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.userAnswers = [];
        this.isAnswered = false;

        // UI 모드 탭 활성화 상태 동기화
        document.querySelectorAll('.quiz-mode-btn').forEach(btn => {
            btn.classList.toggle('active-mode', btn.dataset.mode === mode);
        });

        // 퀴즈 출제 범위 서브탭 활성화 동기화
        document.querySelectorAll('.quiz-scope-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.scope === this.currentScope);
        });

        const activeView = document.getElementById('quiz-active-view');
        const compView = document.getElementById('quiz-completion-view');
        if (activeView) activeView.classList.remove('hidden');
        if (compView) compView.classList.add('hidden');

        this.saveSessionCheckpoint();
        this.renderQuestion();
    }

    renderQuestion() {
        if (this.currentIndex >= this.quizWords.length) {
            this.finishQuiz();
            return;
        }

        this.isAnswered = false;
        const currentWord = this.quizWords[this.currentIndex];
        const total = this.quizWords.length;
        const num = this.currentIndex + 1;
        const today = window.storage.getTodayDateString();

        // 진행률 및 번호 갱신
        const progressEl = document.getElementById('quiz-progress-bar');
        const numEl = document.getElementById('quiz-num-indicator');
        const scoreEl = document.getElementById('quiz-streak-count');
        const nextBtn = document.getElementById('quiz-next-btn');

        if (progressEl) progressEl.style.width = `${Math.round((num / total) * 100)}%`;
        if (numEl) numEl.textContent = `Question ${num} of ${total}`;
        if (scoreEl) scoreEl.textContent = this.streak;
        if (nextBtn) nextBtn.classList.add('hidden');

        // 요구사항 5: 퀴즈 세션 성격 배지 표시
        const badgeEl = document.getElementById('quiz-session-badge');
        if (badgeEl) {
            if (this.currentScope === 'today') {
                badgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-900 border border-blue-200 shadow-2xs';
                badgeEl.innerHTML = `<i data-lucide="calendar" class="w-3 h-3 text-blue-700"></i><span>오늘의 학습 퀴즈 (${today})</span>`;
            } else if (this.currentScope === 'review') {
                badgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200 shadow-2xs';
                badgeEl.innerHTML = `<i data-lucide="refresh-cw" class="w-3 h-3 text-amber-700"></i><span>에빙하우스 복습 퀴즈</span>`;
            } else if (this.currentScope === 'weak') {
                badgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-900 border border-red-200 shadow-2xs';
                badgeEl.innerHTML = `<i data-lucide="alert-triangle" class="w-3 h-3 text-red-700"></i><span>취약 단어 집중 퀴즈</span>`;
            } else {
                badgeEl.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200';
                badgeEl.innerHTML = `<i data-lucide="sparkles" class="w-3 h-3 text-slate-600"></i><span>전체 종합 퀴즈</span>`;
            }
        }

        // 전 단계 오답 집중 클리닉 배지 표시
        const priorBadgeEl = document.getElementById('quiz-prior-wrong-badge');
        if (priorBadgeEl) {
            if (currentWord && currentWord._isPreviousStageWrong) {
                priorBadgeEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200 shadow-2xs animate-pulse';
                priorBadgeEl.innerHTML = `<i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-rose-600"></i><span>이전 단계 오답 집중 클리닉</span>`;
                priorBadgeEl.classList.remove('hidden');
            } else {
                priorBadgeEl.className = 'hidden';
                priorBadgeEl.innerHTML = '';
            }
        }

        // 각 퀴즈 모드별 컨테이너 토글
        const choiceContainer = document.getElementById('quiz-choice-container');
        const spellingContainer = document.getElementById('quiz-spelling-container');
        const listeningContainer = document.getElementById('quiz-listening-container');
        const clozeContainer = document.getElementById('quiz-cloze-container');

        if (choiceContainer) choiceContainer.classList.add('hidden');
        if (spellingContainer) spellingContainer.classList.add('hidden');
        if (listeningContainer) listeningContainer.classList.add('hidden');
        if (clozeContainer) clozeContainer.classList.add('hidden');

        if (this.currentMode === 'choice') {
            this.renderChoiceQuestion(currentWord, choiceContainer);
        } else if (this.currentMode === 'spelling') {
            this.renderSpellingQuestion(currentWord, spellingContainer);
        } else if (this.currentMode === 'listening') {
            this.renderListeningQuestion(currentWord, listeningContainer);
        } else if (this.currentMode === 'cloze') {
            this.renderClozeQuestion(currentWord, clozeContainer);
        }

        if (window.lucide) window.lucide.createIcons();
    }

    // 1. 객관식 4지선다
    renderChoiceQuestion(currentWord, container) {
        if (!container) return;
        container.classList.remove('hidden');

        const promptWord = document.getElementById('quiz-choice-prompt-word');
        const promptPos = document.getElementById('quiz-choice-prompt-pos');
        const optionsGrid = document.getElementById('quiz-choice-options-grid');

        if (promptWord) promptWord.textContent = currentWord.word;
        if (promptPos) promptPos.textContent = currentWord.partOfSpeech || 'n.';

        // 오답 보기 3개 무작위 선별
        const allOtherMeanings = window.storage.words
            .filter(w => w.id !== currentWord.id && w.meaning !== currentWord.meaning && !w.isReadingPassage && !w.isGrammarUnit)
            .map(w => w.meaning);

        const distractorPool = [...new Set(allOtherMeanings)].sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [...distractorPool, currentWord.meaning].sort(() => Math.random() - 0.5);

        optionsGrid.innerHTML = '';
        options.forEach((optText, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-opt-btn w-full text-left p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all font-sans font-medium text-slate-800 flex items-center justify-between group shadow-sm cursor-pointer';
            btn.dataset.option = String(idx + 1);
            btn.dataset.value = optText;
            btn.innerHTML = `
                <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-blue-100 text-slate-600 group-hover:text-blue-900 font-mono text-xs flex items-center justify-center font-bold">
                        ${idx + 1}
                    </span>
                    <span class="text-base">${optText}</span>
                </div>
                <div class="opt-status-icon"></div>
            `;
            btn.onclick = () => this.handleChoiceSelection(btn, optText, currentWord.meaning, currentWord);
            optionsGrid.appendChild(btn);
        });
    }

    handleChoiceSelection(buttonEl, selectedValue, correctValue, currentWord) {
        if (this.isAnswered) return;
        this.isAnswered = true;

        const isCorrect = (selectedValue === correctValue);
        this.processAnswerResult(isCorrect, currentWord, {
            userSubmission: selectedValue,
            correctAnswer: correctValue,
            sentenceEn: currentWord.example || '',
            sentenceKo: currentWord.exampleMeaning || ''
        });

        document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
            btn.disabled = true;
            if (btn.dataset.value === correctValue) {
                btn.classList.add('border-emerald-600', 'bg-emerald-50', 'text-emerald-950');
                btn.querySelector('.opt-status-icon').innerHTML = '<i data-lucide="check-circle" class="w-5 h-5 text-emerald-600"></i>';
            } else if (btn === buttonEl && !isCorrect) {
                btn.classList.add('border-red-600', 'bg-red-50', 'text-red-950');
                btn.querySelector('.opt-status-icon').innerHTML = '<i data-lucide="x-circle" class="w-5 h-5 text-red-600"></i>';
            }
        });

        if (window.lucide) window.lucide.createIcons();
        this.showNextButton();
    }

    // 2. 스펠링 타이핑
    renderSpellingQuestion(currentWord, container) {
        if (!container) return;
        container.classList.remove('hidden');

        const meaningEl = document.getElementById('quiz-spelling-meaning');
        const hintEl = document.getElementById('quiz-spelling-hint');
        const inputEl = document.getElementById('quiz-spelling-input');
        const feedbackEl = document.getElementById('quiz-spelling-feedback');

        if (meaningEl) meaningEl.textContent = currentWord.meaning;
        if (hintEl) {
            const firstLetter = currentWord.word.charAt(0);
            const blanks = '_ '.repeat(Math.max(1, currentWord.word.length - 1));
            hintEl.textContent = `힌트: ${firstLetter} ${blanks} (${currentWord.word.length}글자)`;
        }
        if (inputEl) {
            inputEl.value = '';
            inputEl.disabled = false;
            inputEl.classList.remove('border-red-500', 'border-emerald-500');
            setTimeout(() => inputEl.focus(), 100);
        }
        if (feedbackEl) feedbackEl.innerHTML = '';
    }

    submitSpellingAnswer() {
        if (this.isAnswered) return;
        const inputEl = document.getElementById('quiz-spelling-input');
        const feedbackEl = document.getElementById('quiz-spelling-feedback');
        if (!inputEl) return;

        const userText = inputEl.value.trim();
        if (!userText) return;

        this.isAnswered = true;
        inputEl.disabled = true;
        const currentWord = this.quizWords[this.currentIndex];
        const isCorrect = (userText.toLowerCase() === currentWord.word.toLowerCase());

        this.processAnswerResult(isCorrect, currentWord, {
            userSubmission: userText,
            correctAnswer: currentWord.word,
            sentenceEn: currentWord.example || '',
            sentenceKo: currentWord.exampleMeaning || ''
        });

        if (isCorrect) {
            inputEl.classList.add('border-emerald-500', 'bg-emerald-50');
            if (feedbackEl) {
                feedbackEl.innerHTML = `<span class="text-emerald-700 font-bold flex items-center justify-center gap-1.5"><i data-lucide="check" class="w-4 h-4"></i> 정답입니다! 완벽한 철자입니다.</span>`;
            }
        } else {
            inputEl.classList.add('border-red-500', 'bg-red-50');
            if (feedbackEl) {
                feedbackEl.innerHTML = `<span class="text-red-700 font-bold flex items-center justify-center gap-1.5"><i data-lucide="alert-circle" class="w-4 h-4"></i> 오답입니다! 정답: <strong>${currentWord.word}</strong></span>`;
            }
        }

        if (window.lucide) window.lucide.createIcons();
        this.showNextButton();
    }

    // 3. 리스닝 딕테이션
    renderListeningQuestion(currentWord, container) {
        if (!container) return;
        container.classList.remove('hidden');

        const inputEl = document.getElementById('quiz-listening-input');
        const feedbackEl = document.getElementById('quiz-listening-feedback');

        if (inputEl) {
            inputEl.value = '';
            inputEl.disabled = false;
            setTimeout(() => inputEl.focus(), 100);
        }
        if (feedbackEl) feedbackEl.innerHTML = '';

        if (window.tts) {
            setTimeout(() => window.tts.speak(currentWord.word), 300);
        }
    }

    submitListeningAnswer() {
        if (this.isAnswered) return;
        const inputEl = document.getElementById('quiz-listening-input');
        const feedbackEl = document.getElementById('quiz-listening-feedback');
        if (!inputEl) return;

        const userText = inputEl.value.trim();
        if (!userText) return;

        this.isAnswered = true;
        inputEl.disabled = true;
        const currentWord = this.quizWords[this.currentIndex];
        const isCorrect = (userText.toLowerCase() === currentWord.word.toLowerCase());

        this.processAnswerResult(isCorrect, currentWord, {
            userSubmission: userText,
            correctAnswer: currentWord.word,
            sentenceEn: currentWord.example || '',
            sentenceKo: currentWord.exampleMeaning || ''
        });

        if (isCorrect) {
            if (feedbackEl) {
                feedbackEl.innerHTML = `<div class="text-emerald-700 font-bold">정답입니다! [${currentWord.word} : ${currentWord.meaning}]</div>`;
            }
        } else {
            if (feedbackEl) {
                feedbackEl.innerHTML = `<div class="text-red-700 font-bold">오답! 들린 단어는 <strong>${currentWord.word}</strong> (${currentWord.meaning}) 입니다.</div>`;
            }
        }

        this.showNextButton();
    }

    // 4. 문맥 완성 퀴즈 (Cloze) - 능률 VOCA 및 전 교재 문맥 문장 완벽 연동
    renderClozeQuestion(currentWord, container) {
        if (!container) return;
        container.classList.remove('hidden');

        // 스마트 문맥 예문 헬퍼를 통해 대상 단어가 100% 반영된 문장 및 빈칸 데이터 획득
        let sInfo = null;
        if (window.contextSentenceHelper && typeof window.contextSentenceHelper.getOrGenerateSentence === 'function') {
            sInfo = window.contextSentenceHelper.getOrGenerateSentence(currentWord);
        }

        let sentence = sInfo ? sInfo.sentence : (currentWord.example || '');
        let translation = sInfo ? sInfo.translation : (currentWord.exampleMeaning || currentWord.meaning || '');
        let clozeSentence = sInfo ? sInfo.clozeSentence : '';
        let matchedWord = (sInfo && sInfo.matchedWord) ? sInfo.matchedWord : currentWord.word;

        if (!clozeSentence || !clozeSentence.includes('【 ____________ 】')) {
            if (window.contextSentenceHelper && window.contextSentenceHelper.findClozeMatch) {
                const match = window.contextSentenceHelper.findClozeMatch(sentence, currentWord.word);
                if (match) {
                    clozeSentence = match.clozeSentence;
                    matchedWord = match.matchedWord;
                }
            }
            if (!clozeSentence || !clozeSentence.includes('【 ____________ 】')) {
                const cleanW = (currentWord.word || '').replace(/[.,!?'"“”]/g, '').trim();
                if (sentence && cleanW) {
                    const esc = cleanW.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    clozeSentence = sentence.replace(new RegExp(`\\b${esc}\\w*\\b`, 'i'), '【 ____________ 】');
                }
                if (!clozeSentence || !clozeSentence.includes('【 ____________ 】')) {
                    if (cleanW.length >= 4) {
                        const stem = cleanW.slice(0, 4).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        clozeSentence = sentence.replace(new RegExp(`\\b\\w*${stem}\\w*\\b`, 'i'), '【 ____________ 】');
                    }
                    if (!clozeSentence || !clozeSentence.includes('【 ____________ 】')) {
                        clozeSentence = `【 ____________ 】 : ${sentence}`;
                    }
                }
            }
        }

        const sentenceEl = document.getElementById('quiz-cloze-sentence');
        const transEl = document.getElementById('quiz-cloze-translation');
        const optionsGrid = document.getElementById('quiz-cloze-options-grid');

        if (sentenceEl) {
            sentenceEl.innerHTML = clozeSentence;
        }

        // 문제 풀이 전에는 한국어 번역 힌트를 감추어 순수 문맥 독해 유도 (요구사항 9)
        if (transEl) {
            transEl.textContent = '';
            transEl.classList.add('hidden');
        }

        // 오답 선지 3개 선별 (단어/숙어/속담 유형 및 품사 일치 스마트 선별)
        const isProverb = currentWord.word.split(/\s+/).length >= 4 || currentWord.word.includes('.') || (currentWord.pos && currentWord.pos.includes('[속]'));
        const isPhrase = !isProverb && (currentWord.word.includes(' ') || (currentWord.pos && (currentWord.pos.includes('[숙]') || currentWord.pos.includes('[관]'))));
        const distType = isProverb ? 'proverb' : (isPhrase ? 'phrase' : 'word');

        const otherWords = (window.storage && window.storage.words ? window.storage.words : [])
            .filter(w => {
                if (w.id === currentWord.id || w.isReadingPassage || w.isGrammarUnit || !w.word) return false;
                if (w.word.toLowerCase() === currentWord.word.toLowerCase()) return false;
                const wordsCount = w.word.trim().split(/\s+/).length;
                if (isProverb) return wordsCount >= 4 || w.word.includes('.');
                if (isPhrase) return wordsCount >= 2 && wordsCount < 4;
                return wordsCount === 1;
            })
            .map(w => w.word);

        let distractors = [...new Set(otherWords)].sort(() => Math.random() - 0.5).slice(0, 3);

        // 단어장 단어가 부족할 경우 보충 오답 풀에서 채움 (유형별 정밀 분기)
        if (distractors.length < 3 && window.contextSentenceHelper && window.contextSentenceHelper.getDistractors) {
            const more = window.contextSentenceHelper.getDistractors(currentWord.word, 3 - distractors.length, distType);
            distractors = [...distractors, ...more];
        }

        const options = [...distractors, currentWord.word].sort(() => Math.random() - 0.5);

        optionsGrid.innerHTML = '';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'w-full py-3.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-serif font-bold text-base transition-all shadow-sm cursor-pointer hover:border-blue-400 text-center';
            btn.textContent = opt;
            btn.onclick = () => {
                if (this.isAnswered) return;
                this.isAnswered = true;
                const isCorrect = (opt.toLowerCase() === currentWord.word.toLowerCase());
                this.processAnswerResult(isCorrect, currentWord, {
                    userSubmission: opt,
                    correctAnswer: currentWord.word,
                    sentenceEn: sentence,
                    sentenceKo: translation
                });

                // 모든 선지 버튼 상태 업데이트 (정답은 초록, 내가 고른 오답은 빨강)
                optionsGrid.querySelectorAll('button').forEach(b => {
                    b.disabled = true;
                    if (b.textContent.toLowerCase() === currentWord.word.toLowerCase()) {
                        b.classList.remove('bg-white', 'border-slate-200');
                        b.classList.add('bg-emerald-100', 'border-emerald-500', 'text-emerald-950', 'ring-2', 'ring-emerald-400');
                    } else if (b === btn && !isCorrect) {
                        b.classList.remove('bg-white', 'border-slate-200');
                        b.classList.add('bg-red-100', 'border-red-500', 'text-red-950');
                    }
                });

                // 문장 내 빈칸에 정답 단어 하이라이트 반영
                if (sentenceEl) {
                    sentenceEl.innerHTML = clozeSentence.replace('【 ____________ 】', `<span class="text-blue-900 underline font-black bg-amber-100/90 px-2 py-0.5 rounded shadow-2xs">${matchedWord}</span>`);
                }

                // 문제 풀이 후 문맥 해석 및 어휘 뜻풀이 박스 표시
                if (transEl && translation) {
                    transEl.classList.remove('hidden');
                    transEl.innerHTML = `
                        <div class="mt-3 p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2 shadow-2xs">
                            <i data-lucide="book-open" class="w-4 h-4 text-blue-900 shrink-0 mt-0.5"></i>
                            <div>
                                <span class="font-bold text-blue-950 block mb-0.5">💡 문맥 해석 & 어휘 뜻풀이</span>
                                <span class="text-slate-800">${translation}</span>
                                <span class="text-slate-500 text-[11px] block mt-0.5 font-medium">[${currentWord.word}] : ${currentWord.meaning}</span>
                            </div>
                        </div>
                    `;
                    if (window.lucide) window.lucide.createIcons();
                }

                this.showNextButton();
            };
            optionsGrid.appendChild(btn);
        });
    }

    processAnswerResult(isCorrect, currentWord, meta = {}) {
        if (!isCorrect) {
            this.currentStageWrongWordIds.add(currentWord.id);
        }

        const diagnosticReason = isCorrect ? '' : this.generateDiagnosticReason(isCorrect, currentWord, meta);

        this.userAnswers.push({
            word: currentWord,
            isCorrect,
            mode: this.currentMode,
            userSubmission: meta.userSubmission || '',
            correctAnswer: meta.correctAnswer || currentWord.word || currentWord.meaning || '',
            sentenceEn: meta.sentenceEn || currentWord.example || '',
            sentenceKo: meta.sentenceKo || currentWord.exampleMeaning || '',
            diagnosticReason
        });

        if (isCorrect) {
            this.score += 10;
            this.streak++;
            if (this.streak > this.maxStreak) this.maxStreak = this.streak;
            window.storage.recordReviewResult(currentWord.id, 'easy');
            window.storage.markWordQuizDone(currentWord.id, true);

            // 취약 단어 집중 공략 모드에서 연속 2회 정답 시 자동 취약 해제
            const storedW = window.storage.words?.find(w => w.id === currentWord.id);
            if (storedW && storedW.isWeak) {
                storedW.consecutiveCorrectInClinic = (storedW.consecutiveCorrectInClinic || 0) + 1;
                if (storedW.consecutiveCorrectInClinic >= 2) {
                    window.storage.clearWeakWord(storedW.id, { awardExp: true });
                } else {
                    window.storage.saveWords();
                }
            }
        } else {
            this.streak = 0;
            window.storage.recordReviewResult(currentWord.id, 'hard');
            window.storage.markWordQuizDone(currentWord.id, false);
            const storedW = window.storage.words?.find(w => w.id === currentWord.id);
            if (storedW) {
                storedW.isWeak = true;
                storedW.consecutiveCorrectInClinic = 0;
                storedW.lastWrongAt = Date.now();
                storedW.weakReason = `스마트 퀴즈 (${this.getModeName(this.currentMode)})`;
                window.storage.saveWords();
            }
        }

        // 실시간 학습 상태 및 플래너 즉시 동기화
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

        this.saveSessionCheckpoint();

        const streakEl = document.getElementById('quiz-streak-count');
        if (streakEl) streakEl.textContent = this.streak;
    }

    generateDiagnosticReason(isCorrect, currentWord, meta) {
        if (isCorrect) return '';
        const mode = this.currentMode;
        const userSub = (meta.userSubmission || '').trim();
        const correctAns = meta.correctAnswer || currentWord.word;

        if (mode === 'choice') {
            const distractorWord = (window.storage?.words || []).find(w => w.meaning === userSub && w.id !== currentWord.id);
            if (distractorWord) {
                return `선택하신 '${userSub}'은(는) [${distractorWord.word}]의 의미입니다. '${currentWord.word}'의 올바른 뜻은 [${currentWord.meaning}]입니다. 두 단어의 의미적 혼동을 주의하세요.`;
            } else {
                return `선택하신 '${userSub}'은(는) 올바른 의미가 아닙니다. '${currentWord.word}'의 정확한 의미는 [${currentWord.meaning}]입니다.`;
            }
        } else if (mode === 'spelling') {
            const spellingAnalysis = this.analyzeSpellingError(userSub, correctAns);
            return `입력하신 철자 '${userSub}'은(는) 정답 [${correctAns}]와(과) 일치하지 않습니다. ${spellingAnalysis}`;
        } else if (mode === 'listening') {
            return `원어민 발음으로 들려드린 단어는 [${correctAns}] (${currentWord.meaning})입니다. 입력하신 '${userSub}'(으)로 청취 음소 혼동이 발생했습니다. 발음 악센트와 연음 청취에 유의하여 다시 들어보세요.`;
        } else if (mode === 'cloze') {
            return `문맥 흐름상 빈칸에 가장 알맞은 어휘는 [${correctAns}] (${currentWord.meaning})입니다. 선택하신 '${userSub}'은(는) 문맥상 자연스럽지 않습니다. 전체 문장의 구조와 전후 어휘 관계를 확인하세요.`;
        }
        return `'${userSub}'이(가) 아닌 [${correctAns}]이(가) 정답입니다.`;
    }

    analyzeSpellingError(userStr, targetStr) {
        userStr = (userStr || '').toLowerCase().trim();
        targetStr = (targetStr || '').toLowerCase().trim();
        if (!userStr) return '답안이 입력되지 않았습니다.';
        if (Math.abs(userStr.length - targetStr.length) >= 3) {
            return `글자 수 차이가 큽니다 (입력: ${userStr.length}자, 정답: ${targetStr.length}자). 기본 어근 및 접사를 다시 점검하세요.`;
        }
        if (userStr.length === targetStr.length) {
            let diffIndices = [];
            for (let i = 0; i < userStr.length; i++) {
                if (userStr[i] !== targetStr[i]) diffIndices.push(i);
            }
            if (diffIndices.length === 2 && Math.abs(diffIndices[0] - diffIndices[1]) === 1) {
                const i1 = diffIndices[0], i2 = diffIndices[1];
                if (userStr[i1] === targetStr[i2] && userStr[i2] === targetStr[i1]) {
                    return `'${userStr[i1]}${userStr[i2]}'의 철자 순서가 바뀌었습니다 (정답은 '${targetStr[i1]}${targetStr[i2]}'). 철자 위치에 주의하세요!`;
                }
            }
            if (diffIndices.length === 1) {
                const idx = diffIndices[0];
                return `${idx + 1}번째 글자 '${userStr[idx]}'이(가) 잘못되었습니다 (정답: '${targetStr[idx]}').`;
            }
            if (diffIndices.length > 0) {
                return `${diffIndices.map(idx => `${idx + 1}번째('${userStr[idx]}'→'${targetStr[idx]}')`).join(', ')} 철자를 수정해야 합니다.`;
            }
        }
        if (userStr.length === targetStr.length - 1) {
            return `철자가 1글자 누락되었습니다 (${userStr.length}자 / 정답: ${targetStr.length}자). 모음이나 겹자음 누락을 확인하세요.`;
        }
        if (userStr.length === targetStr.length + 1) {
            return `불필요한 철자가 1글자 더 들어갔습니다 (${userStr.length}자 / 정답: ${targetStr.length}자).`;
        }
        return `철자가 일치하지 않습니다 (입력: '${userStr}', 정답: '${targetStr}').`;
    }

    showNextButton() {
        const nextBtn = document.getElementById('quiz-next-btn');
        if (nextBtn) {
            nextBtn.classList.remove('hidden');
            nextBtn.focus();
        }
    }

    nextQuestion() {
        this.currentIndex++;
        this.saveSessionCheckpoint();
        this.renderQuestion();
    }

    finishQuiz() {
        this.clearSessionCheckpoint();

        const activeView = document.getElementById('quiz-active-view');
        const compView = document.getElementById('quiz-completion-view');

        if (activeView) activeView.classList.add('hidden');
        if (compView) compView.classList.remove('hidden');

        const totalQuestions = this.quizWords.length;
        const correctCount = this.userAnswers.filter(a => a.isCorrect).length;
        const accuracy = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);

        const scoreEl = document.getElementById('quiz-final-score');
        const accuracyEl = document.getElementById('quiz-final-accuracy');
        const streakEl = document.getElementById('quiz-final-max-streak');
        const titleEl = document.getElementById('quiz-grade-title');

        if (scoreEl) scoreEl.textContent = this.score;
        if (accuracyEl) accuracyEl.textContent = `${accuracy}% (${correctCount}/${totalQuestions})`;
        if (streakEl) streakEl.textContent = this.maxStreak;

        if (titleEl) {
            if (accuracy >= 90) {
                titleEl.textContent = '🏆 영재 명예의 전당 (Summa Cum Laude)';
            } else if (accuracy >= 70) {
                titleEl.textContent = '🎓 우수 학도 (Magna Cum Laude)';
            } else {
                titleEl.textContent = '📖 성실한 탐구자 (Scholar in Progress)';
            }
        }

        // 오답 집중 정밀 진단 클리닉 렌더링
        this.renderWrongClinicReport();

        // 학습 이력 로깅
        const today = window.storage.getTodayDateString();
        window.storage.recordHistoryLog({
            type: 'quiz',
            title: `스마트 퀴즈 (${this.getModeName(this.currentMode)}) 완수`,
            detail: `출제 범위: ${this.getScopeName(this.currentScope)} • 정답률 ${accuracy}% (${correctCount}/${totalQuestions}문항 정답)`,
            score: this.score,
            total: totalQuestions * 10,
            questionCount: totalQuestions,
            wordCount: totalQuestions,
            accuracy: accuracy
        });

        // 365일 에빙하우스 잔디 히트맵 실시간 동기화
        if (window.heatmapEngine && typeof window.heatmapEngine.render === 'function') {
            window.heatmapEngine.render();
        }

        // 다음 퀴즈 단계 버튼 라벨 및 액션 갱신 (객관식 -> 스펠링 -> 리스닝 -> 문맥 완성 -> 복습)
        const stageNames = {
            choice: '스펠링 타이핑',
            spelling: '리스닝 딕테이션',
            listening: '문맥 완성 퀴즈',
            cloze: '에빙하우스 복습'
        };
        const nextBtn = document.getElementById('quiz-next-stage-btn');
        const nextLabel = document.getElementById('quiz-next-stage-label');
        if (nextBtn && nextLabel) {
            const nextTargetName = stageNames[this.currentMode] || '다음 단계';
            if (this.currentMode === 'cloze') {
                nextLabel.textContent = `다음 학습 단계 (${nextTargetName}) 이동`;
            } else {
                nextLabel.textContent = `다음 단계 (${nextTargetName}) 도전`;
            }
        }

        // 플래시카드는 했지만 퀴즈를 못 본 같은 단원의 단어들도 학습 완료로 자동 동기화
        if (window.storage && typeof window.storage.syncUnitCompletionForFlashcardWords === 'function') {
            window.storage.syncUnitCompletionForFlashcardWords(this.quizWords);
        }

        // 일일 학습 플래너 완료 체크마크 갱신
        window.storage.checkAndMarkDayCompletion(today);
        if (window.plannerEngine && window.plannerEngine.render) {
            window.plannerEngine.render();
        }

        // 학습 동기부여 EXP 지급 (정확도 비례 20~50 EXP) 및 일일 목표 달성 보너스 체크
        if (window.storage && typeof window.storage.addExp === 'function' && totalQuestions > 0) {
            const quizExp = accuracy >= 90 ? 50 : (accuracy >= 70 ? 35 : 20);
            window.storage.addExp(quizExp, `스마트 퀴즈 완수 (${this.getModeName(this.currentMode)}, ${accuracy}%)`);
            if (typeof window.storage.checkDailyMissionBonus === 'function') {
                window.storage.checkDailyMissionBonus();
            }
        }

        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }

        if (window.lucide) window.lucide.createIcons();

        if (accuracy >= 70 && typeof confetti === 'function') {
            confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        }
        // 온보딩 스타터 퀘스트 연동 (플래시카드 & 스마트퀴즈, 독해/복습 퀘스트 클리어)
        if (window.onboardingEngine) {
            window.onboardingEngine.completeQuestStep('flashcardFlipped', 5);
            window.onboardingEngine.completeQuestStep('readingSolved');
        }
    }

    renderWrongClinicReport() {
        const container = document.getElementById('quiz-wrong-clinic-container');
        const retryWrongBtn = document.getElementById('quiz-retry-wrong-btn');
        const retryWrongLabel = document.getElementById('quiz-retry-wrong-label');
        if (!container) return;

        const wrongAnswers = this.userAnswers.filter(a => !a.isCorrect);

        if (wrongAnswers.length === 0) {
            if (retryWrongBtn) retryWrongBtn.classList.add('hidden');
            container.innerHTML = `
                <div class="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 text-center space-y-2 shadow-xs">
                    <div class="inline-flex p-3 rounded-full bg-emerald-100 text-emerald-700 shadow-2xs">
                        <i data-lucide="check-check" class="w-8 h-8"></i>
                    </div>
                    <h4 class="font-serif font-black text-lg text-emerald-950">축하합니다! 이번 단계 전 문항 100% 정답!</h4>
                    <p class="text-xs text-emerald-700">오답이 전혀 발생하지 않았습니다. 완벽하게 숙달하셨으니 자신감을 갖고 다음 단계로 나아가세요!</p>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        if (retryWrongBtn) {
            retryWrongBtn.classList.remove('hidden');
            if (retryWrongLabel) retryWrongLabel.textContent = `오답 단어만 바로 재도전 (${wrongAnswers.length}문항)`;
        }

        let cardsHtml = wrongAnswers.map((item, idx) => {
            const word = item.word;
            const userSubEsc = (item.userSubmission || '(답안 미입력)').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const correctAnsEsc = (item.correctAnswer || word.word || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const reasonEsc = (item.diagnosticReason || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const safeWord = (word.word || '').replace(/'/g, "\\'");
            const meaningSuffix = (correctAnsEsc === word.meaning) ? '' : ` <span class="text-xs font-normal text-emerald-700">(${word.meaning})</span>`;

            return `
                <div class="p-5 rounded-2xl bg-white border border-rose-200 shadow-xs space-y-3.5 transition-all hover:border-rose-300">
                    <div class="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-100">
                        <div class="flex items-center gap-2">
                            <span class="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center font-mono">
                                ${idx + 1}
                            </span>
                            <span class="font-serif font-bold text-lg text-slate-900">${word.word}</span>
                            <span class="text-xs text-slate-400 font-mono italic">${word.partOfSpeech || 'n.'}</span>
                            <button type="button" onclick="if(window.tts) window.tts.speak('${safeWord}')" class="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer" title="발음 듣기">
                                <i data-lucide="volume-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                            ${this.getModeName(item.mode)}
                        </span>
                    </div>

                    <!-- 1:1 대비: 내가 제출한 답 vs 올바른 정답 -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1">
                            <span class="text-[11px] font-bold text-rose-800 flex items-center gap-1">
                                <i data-lucide="x-circle" class="w-3.5 h-3.5 text-rose-600"></i> 내가 제출한 오답
                            </span>
                            <div class="font-semibold text-rose-950 font-mono pl-4 break-words">
                                ${userSubEsc}
                            </div>
                        </div>
                        <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                            <span class="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                                <i data-lucide="check-circle" class="w-3.5 h-3.5 text-emerald-600"></i> 올바른 정답
                            </span>
                            <div class="font-bold text-emerald-950 font-mono pl-4 break-words">
                                ${correctAnsEsc}${meaningSuffix}
                            </div>
                        </div>
                    </div>

                    <!-- 오답 원인 분석 클리닉 박스 -->
                    <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 leading-relaxed flex items-start gap-2.5 shadow-2xs">
                        <i data-lucide="help-circle" class="w-4 h-4 text-amber-600 shrink-0 mt-0.5"></i>
                        <div class="space-y-1">
                            <span class="font-bold text-amber-900 block">💡 오답 원인 정밀 진단</span>
                            <p class="text-slate-800">${reasonEsc}</p>
                        </div>
                    </div>

                    <!-- 예문 및 번역 -->
                    ${item.sentenceEn ? `
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                            <p class="font-serif text-slate-800 leading-snug">${item.sentenceEn}</p>
                            ${item.sentenceKo ? `<p class="text-[11px] text-slate-500 font-sans">${item.sentenceKo}</p>` : ''}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="flex items-center justify-between pb-3 border-b border-rose-200 flex-wrap gap-2">
                <div class="flex items-center gap-2">
                    <span class="p-2 rounded-xl bg-rose-100 text-rose-700 shadow-2xs">
                        <i data-lucide="stethoscope" class="w-5 h-5"></i>
                    </span>
                    <div>
                        <h4 class="font-serif font-bold text-base text-rose-950">오답 집중 정밀 진단 클리닉 (${wrongAnswers.length}문항)</h4>
                        <p class="text-xs text-slate-500">틀린 문제와 원인을 분석하고 바른 답을 학습합니다.</p>
                    </div>
                </div>
                <button type="button" onclick="window.quizEngine.saveAllWrongToWrongNote()" class="text-xs font-semibold px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs">
                    <i data-lucide="bookmark-plus" class="w-4 h-4 text-rose-600"></i>
                    <span>오답노트에 일괄 등록</span>
                </button>
            </div>
            <div class="space-y-3 pt-1">
                ${cardsHtml}
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    retryWrongOnlyQuiz() {
        const wrongWords = this.userAnswers.filter(a => !a.isCorrect).map(a => a.word);
        if (wrongWords.length === 0) {
            alert('오답 단어가 없습니다.');
            return;
        }
        this.clearSessionCheckpoint();
        this.startQuiz(this.currentMode, { scope: this.currentScope, wordPool: wrongWords, isRetryWrongOnly: true, forceNew: true });
    }

    saveAllWrongToWrongNote() {
        const wrongAnswers = this.userAnswers.filter(a => !a.isCorrect);
        if (wrongAnswers.length === 0) {
            alert('오답 단어가 없습니다.');
            return;
        }

        let savedCount = 0;
        wrongAnswers.forEach(item => {
            window.storage.recordWrongAnswer({
                sourceType: 'quiz',
                passageTitle: `스마트 퀴즈 [${this.getModeName(item.mode)}]`,
                questionText: `[${item.word.word}]의 올바른 의미/철자 (${item.word.partOfSpeech || 'n.'})`,
                userChoice: item.userSubmission || '(답안 미입력)',
                correctChoice: item.correctAnswer,
                explanation: item.diagnosticReason || `정답: ${item.correctAnswer} (${item.word.meaning})`,
                options: [item.correctAnswer, item.userSubmission].filter(Boolean),
                date: window.storage.getTodayDateString()
            });
            savedCount++;
        });

        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(`오답 단어 ${savedCount}문항이 스마트 오답노트에 성공적으로 등록되었습니다.`, 'success');
        } else {
            alert(`오답 단어 ${savedCount}문항이 스마트 오답노트에 성공적으로 등록되었습니다.`);
        }
    }

    /**
     * 스마트 퀴즈 세션 체크포인트 관리 (중도 이탈 방지) - 학습자 아이디별 키 격리
     */
    getSessionStorageKey() {
        const userId = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_quiz_session`;
    }

    saveSessionCheckpoint() {
        try {
            if (!Array.isArray(this.quizWords) || this.quizWords.length === 0) return;
            if (this.currentIndex >= this.quizWords.length) return;

            const session = {
                date: window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10),
                mode: this.currentMode || 'choice',
                scope: this.currentScope || 'today',
                quizWordIds: this.quizWords.map(w => w.id),
                currentIndex: this.currentIndex,
                score: this.score,
                streak: this.streak,
                maxStreak: this.maxStreak,
                userAnswers: this.userAnswers || [],
                previousStageWrongWordIds: Array.from(this.previousStageWrongWordIds || []),
                currentStageWrongWordIds: Array.from(this.currentStageWrongWordIds || []),
                timestamp: Date.now()
            };
            localStorage.setItem(this.getSessionStorageKey(), JSON.stringify(session));
        } catch (e) {
            console.error('Failed to save quiz checkpoint:', e);
        }
    }

    getSavedCheckpoint() {
        try {
            const raw = localStorage.getItem(this.getSessionStorageKey());
            if (!raw) return null;
            const session = JSON.parse(raw);
            const today = window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
            if (session && session.date === today && Array.isArray(session.quizWordIds) && session.quizWordIds.length > 0 && typeof session.currentIndex === 'number' && session.currentIndex >= 0 && session.currentIndex < session.quizWordIds.length) {
                return session;
            }
            return null;
        } catch (e) {
            console.error('Failed to parse quiz checkpoint:', e);
            return null;
        }
    }

    hasActiveMemorySession() {
        return Array.isArray(this.quizWords) && this.quizWords.length > 0 && typeof this.currentIndex === 'number' && this.currentIndex >= 0 && this.currentIndex < this.quizWords.length;
    }

    clearSessionCheckpoint() {
        try {
            localStorage.removeItem(this.getSessionStorageKey());
        } catch (e) {
            console.error('Failed to clear quiz checkpoint:', e);
        }
    }

    resumeSavedSession() {
        const session = this.getSavedCheckpoint();
        if (!session) return false;

        const allWords = window.storage ? (window.storage.words || []) : [];
        const wordsMap = new Map(allWords.map(w => [String(w.id), w]));
        const restoredWords = session.quizWordIds.map(id => wordsMap.get(String(id))).filter(Boolean);

        if (restoredWords.length === 0) {
            this.clearSessionCheckpoint();
            return false;
        }

        this.currentMode = session.mode || 'choice';
        this.currentScope = session.scope || 'today';
        this.quizWords = restoredWords;
        this.currentIndex = Math.min(session.currentIndex || 0, this.quizWords.length - 1);
        this.score = session.score || 0;
        this.streak = session.streak || 0;
        this.maxStreak = session.maxStreak || 0;
        this.userAnswers = Array.isArray(session.userAnswers) ? session.userAnswers : [];
        this.previousStageWrongWordIds = new Set(session.previousStageWrongWordIds || []);
        this.currentStageWrongWordIds = new Set(session.currentStageWrongWordIds || []);

        for (const w of this.quizWords) {
            w._isPreviousStageWrong = this.previousStageWrongWordIds.has(w.id);
        }

        // UI 모드 탭 활성화 상태 동기화
        document.querySelectorAll('.quiz-mode-btn').forEach(btn => {
            btn.classList.toggle('active-mode', btn.dataset.mode === this.currentMode);
        });

        // 퀴즈 출제 범위 서브탭 활성화 동기화
        document.querySelectorAll('.quiz-scope-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.scope === this.currentScope);
        });

        const activeView = document.getElementById('quiz-active-view');
        const compView = document.getElementById('quiz-completion-view');
        if (activeView) activeView.classList.remove('hidden');
        if (compView) compView.classList.add('hidden');

        this.renderQuestion();
        return true;
    }

    /**
     * 스마트 퀴즈 다음 학습 단계로 즉시 전환 및 시작
     * (객관식 4지선다 -> 스펠링 타이핑 -> 리스닝 딕테이션 -> 문맥 완성 퀴즈 -> 에빙하우스 복습)
     */
    goToNextQuizStage() {
        const stages = ['choice', 'spelling', 'listening', 'cloze'];
        const currIdx = stages.indexOf(this.currentMode);

        if (currIdx !== -1 && currIdx < stages.length - 1) {
            const nextMode = stages[currIdx + 1];
            // 이전 단계 오답 단어 목록을 Set으로 보관하여 다음 단계 1순위 최우선 출제
            this.previousStageWrongWordIds = new Set(this.currentStageWrongWordIds);
            this.currentStageWrongWordIds = new Set();
            this.clearSessionCheckpoint();
            // 동일 단어 풀을 유지하여 동일 단어들에 대한 단계별 심화 학습 진행
            this.startQuiz(nextMode, { scope: this.currentScope, wordPool: this.quizWords, keepPriorWrong: true, forceNew: true });
        } else {
            // 마지막 단계(문맥 완성 퀴즈) 완수 후에는 다음 학습 탭인 에빙하우스 복습으로 이동
            if (window.app && window.app.switchTab) {
                window.app.switchTab('review');
            }
        }
    }

    getModeName(mode) {
        const map = {
            choice: '객관식 4지선다',
            spelling: '스펠링 타이핑',
            listening: '리스닝 딕테이션',
            cloze: '문맥 완성 퀴즈'
        };
        return map[mode] || mode;
    }

    getScopeName(scope) {
        const map = {
            today: '오늘의 학습 단어',
            review: '에빙하우스 복습 단어',
            weak: '취약 단어 집중',
            all: '전체 단어장'
        };
        return map[scope] || scope;
    }
}

// 전역 인스턴스
window.quizEngine = new QuizEngine();
