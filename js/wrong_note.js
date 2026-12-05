/**
 * Veritas English - 나만의 취약 단어 집중 공략 & 스마트 오답노트 엔진 (Weak Words Clinic & Wrong-Answer Note)
 * 1) 취약 단어장(플래시카드·스마트퀴즈 오답 어휘) 집중 공략: 플래시카드 암기, 스마트 퀴즈, A4 시험지/정답지 출력, 원클릭 극복
 * 2) 문제 오답노트(독해·퀴즈·어순배열·모의고사·문법) 및 자동 복습 5/10제 미니 재시험
 */

class WrongNoteEngine {
    constructor() {
        this.activeClinicTab = 'weak_words'; // 'weak_words' | 'wrong_questions'
        this.activeFilter = 'all'; // 'all', 'reading', 'quiz', 'scramble', 'exam', 'grammar'
        this.statusFilter = 'unresolved'; // 'unresolved', 'resolved', 'all'

        // 취약 단어 집중 공략 상태
        this.weakSort = 'wrong_desc'; // 'wrong_desc' | 'recent_desc' | 'alpha_asc'
        this.weakQuizStage = 'choice'; // 'choice' | 'spelling' | 'listening' | 'cloze'
        this.selectedWeakIds = new Set();

        // 재시험 세션 상태
        this.retestQuestions = [];
        this.retestIndex = 0;
        this.retestScore = 0;
        this.retestUserAnswers = [];
    }

    escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    render() {
        this.renderStats();
        this.updateClinicTabUI();
        this.renderWeakWordsList();
        this.updateQuestionFilterUI();
        this.renderList();
    }

    setClinicTab(tabName) {
        this.activeClinicTab = tabName === 'wrong_questions' ? 'wrong_questions' : 'weak_words';
        this.updateClinicTabUI();
        if (this.activeClinicTab === 'weak_words') {
            this.renderWeakWordsList();
        } else {
            this.updateQuestionFilterUI();
            this.renderList();
        }
    }

    updateClinicTabUI() {
        const panelWeak = document.getElementById('clinic-panel-weak-words');
        const panelQuestions = document.getElementById('clinic-panel-wrong-questions');
        const btnWeak = document.getElementById('btn-clinic-tab-weak');
        const btnQuestions = document.getElementById('btn-clinic-tab-questions');

        const isWeak = this.activeClinicTab === 'weak_words';
        if (panelWeak) panelWeak.classList.toggle('hidden', !isWeak);
        if (panelQuestions) panelQuestions.classList.toggle('hidden', isWeak);

        if (btnWeak) {
            btnWeak.className = isWeak
                ? 'px-4 py-2 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-slate-900 text-white shadow-xs'
                : 'px-4 py-2 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
        }
        if (btnQuestions) {
            btnQuestions.className = !isWeak
                ? 'px-4 py-2 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-slate-900 text-white shadow-xs'
                : 'px-4 py-2 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
        }
    }

    setFilter(sourceType) {
        this.activeFilter = sourceType;
        this.updateQuestionFilterUI();
        this.renderList();
    }

    setStatusFilter(status) {
        this.statusFilter = status;
        this.updateQuestionFilterUI();
        this.renderList();
    }

    updateQuestionFilterUI() {
        document.querySelectorAll('#wrong-note-source-filters [data-wrong-source]').forEach(btn => {
            const isActive = btn.dataset.wrongSource === this.activeFilter;
            if (isActive) {
                btn.className = 'px-2.5 py-1 rounded-lg bg-slate-900 text-white border border-slate-900 font-bold shadow-2xs cursor-pointer';
            } else {
                btn.className = 'px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer';
            }
        });

        document.querySelectorAll('#wrong-note-status-filters [data-wrong-status]').forEach(btn => {
            const isActive = btn.dataset.wrongStatus === this.statusFilter;
            if (isActive) {
                btn.className = 'px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer shadow-2xs';
            } else {
                btn.className = 'px-3 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium cursor-pointer';
            }
        });
    }

    // ------------------------------------------------------------------------
    // 나만의 취약 단어장 (Weak Words Clinic) 로직
    // ------------------------------------------------------------------------
    getWeakWordsSorted() {
        const list = (window.storage && typeof window.storage.getWeakWords === 'function')
            ? [...window.storage.getWeakWords()]
            : [];

        if (this.weakSort === 'recent_desc') {
            list.sort((a, b) => (b.lastWrongAt || b.lastForgotten || 0) - (a.lastWrongAt || a.lastForgotten || 0));
        } else if (this.weakSort === 'alpha_asc') {
            list.sort((a, b) => String(a.word || '').localeCompare(String(b.word || '')));
        } else {
            list.sort((a, b) => {
                const diff = (b.wrongCount || 0) - (a.wrongCount || 0);
                if (diff !== 0) return diff;
                return (b.lastWrongAt || b.lastForgotten || 0) - (a.lastWrongAt || a.lastForgotten || 0);
            });
        }
        return list;
    }

    getTargetWeakWords() {
        const allWeak = this.getWeakWordsSorted();
        if (this.selectedWeakIds.size === 0) return allWeak;
        const selected = allWeak.filter(w => this.selectedWeakIds.has(w.id));
        return selected.length > 0 ? selected : allWeak;
    }

    setWeakSort(sortVal) {
        this.weakSort = sortVal;
        this.renderWeakWordsList();
    }

    setWeakQuizStage(stageVal) {
        this.weakQuizStage = stageVal || 'choice';
    }

    toggleWeakSelection(wordId) {
        if (this.selectedWeakIds.has(wordId)) {
            this.selectedWeakIds.delete(wordId);
        } else {
            this.selectedWeakIds.add(wordId);
        }
        this.updateWeakSelectionSummary();
    }

    toggleSelectAllWeak() {
        const allWeak = this.getWeakWordsSorted();
        if (allWeak.length === 0) return;

        if (this.selectedWeakIds.size >= allWeak.length) {
            this.selectedWeakIds.clear();
        } else {
            this.selectedWeakIds = new Set(allWeak.map(w => w.id));
        }
        this.renderWeakWordsList();
    }

    updateWeakSelectionSummary() {
        const el = document.getElementById('weak-selected-summary');
        const allWeak = this.getWeakWordsSorted();
        if (!el) return;
        if (this.selectedWeakIds.size > 0) {
            el.innerHTML = `<strong class="text-indigo-700">${this.selectedWeakIds.size}개 선택됨</strong> (총 ${allWeak.length}개 중)`;
        } else {
            el.textContent = allWeak.length > 0 ? `전체 취약 단어 ${allWeak.length}개 대상` : '취약 단어 0개';
        }
    }

    renderWeakWordsList() {
        const container = document.getElementById('weak-words-clinic-container');
        if (!container) return;

        const weakWords = this.getWeakWordsSorted();
        // 존재하지 않는 ID 정리
        const validIdSet = new Set(weakWords.map(w => w.id));
        for (const id of Array.from(this.selectedWeakIds)) {
            if (!validIdSet.has(id)) this.selectedWeakIds.delete(id);
        }
        this.updateWeakSelectionSummary();

        if (weakWords.length === 0) {
            container.innerHTML = `
                <div class="py-16 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
                    <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl">
                        <i data-lucide="shield-check" class="w-8 h-8"></i>
                    </div>
                    <h3 class="font-serif font-bold text-lg text-slate-800">현재 취약 단어가 없습니다!</h3>
                    <p class="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        플래시카드에서 <strong>[어려움]</strong>으로 표시하거나 스마트 퀴즈에서 틀린 단어들이 이곳에 자동 수집되어 집중 공략할 수 있습니다.
                    </p>
                    <div class="pt-1 flex justify-center gap-2">
                        <button type="button" onclick="window.app && window.app.switchTab('flashcards')"
                            class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-serif font-bold cursor-pointer">
                            플래시카드 학습하러 가기 →
                        </button>
                        <button type="button" onclick="window.app && window.app.switchTab('quiz')"
                            class="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-serif font-bold cursor-pointer">
                            스마트 퀴즈 풀기 →
                        </button>
                    </div>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        container.innerHTML = weakWords.map(w => {
            const isChecked = this.selectedWeakIds.has(w.id);
            const wrongCount = Math.max(1, w.wrongCount || 1);
            const posText = w.partOfSpeech || w.pos || '';
            const safeWord = this.escapeHtml(w.word || '');
            const safeMeaning = this.escapeHtml(w.meaning || '');
            const safeExample = this.escapeHtml(w.example || '');
            const safeExampleMeaning = this.escapeHtml(w.exampleMeaning || w.translation || '');
            const safeReason = this.escapeHtml(w.weakReason || '집중 복습 필요');
            const safeId = this.escapeHtml(w.id);
            const speakArg = String(w.word || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");

            return `
                <div class="p-4 rounded-2xl bg-white border ${isChecked ? 'border-indigo-400 ring-2 ring-indigo-100 bg-indigo-50/15' : 'border-slate-200 hover:border-slate-300'} shadow-2xs transition-all">
                    <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div class="flex items-start gap-3 flex-1 min-w-0">
                            <input type="checkbox" ${isChecked ? 'checked' : ''}
                                onchange="window.wrongNote.toggleWeakSelection('${safeId}')"
                                class="mt-1.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0">

                            <div class="flex-1 min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="font-serif font-black text-lg text-slate-900 tracking-tight">${safeWord}</span>
                                    ${posText ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] font-bold">${this.escapeHtml(posText)}</span>` : ''}
                                    <button type="button" onclick="window.tts && window.tts.speak('${speakArg}')"
                                        class="p-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors cursor-pointer"
                                        title="원어민 발음 듣기">
                                        <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                                    </button>
                                    <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-mono text-[10px] font-bold">
                                        오답 ${wrongCount}회
                                    </span>
                                    <span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                        ${safeReason}
                                    </span>
                                </div>

                                <div class="text-sm font-semibold text-slate-800 mt-1">${safeMeaning}</div>

                                ${safeExample ? `
                                    <div class="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                                        <div class="font-serif text-slate-800 leading-relaxed">${safeExample}</div>
                                        ${safeExampleMeaning ? `<div class="text-slate-500 mt-0.5 text-[11px]">${safeExampleMeaning}</div>` : ''}
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <div class="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0 pl-7 sm:pl-0">
                            <button type="button" onclick="window.wrongNote.clearSingleWeakWord('${safeId}')"
                                class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1">
                                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                                <span>극복 완료 (+10 EXP)</span>
                            </button>
                            <span class="text-[10px] font-mono text-slate-400">
                                SRS Stage ${w.stage || 1}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
    }

    clearSingleWeakWord(wordId) {
        if (!window.storage || typeof window.storage.clearWeakWord !== 'function') return;
        const ok = window.storage.clearWeakWord(wordId, { awardExp: true });
        if (ok) {
            this.selectedWeakIds.delete(wordId);
            this.render();
        }
    }

    bulkClearWeakWords() {
        const targets = this.getTargetWeakWords();
        if (targets.length === 0) {
            alert('극복 처리할 취약 단어가 없습니다.');
            return;
        }
        const label = this.selectedWeakIds.size > 0
            ? `선택한 ${targets.length}개 취약 단어`
            : `전체 취약 단어 ${targets.length}개`;
        if (!confirm(`${label}를 모두 '극복 완료(마스터)' 처리하시겠습니까?`)) return;

        targets.forEach((w) => {
            window.storage.clearWeakWord(w.id, { awardExp: false });
        });
        window.storage.addExp(Math.min(100, targets.length * 10), `취약 단어 일괄 극복 (${targets.length}개)`);
        this.selectedWeakIds.clear();
        this.render();
    }

    /**
     * 원클릭 액션 1: 취약 단어만 플래시카드 집중 암기 시작
     */
    launchWeakFlashcards() {
        const targets = this.getTargetWeakWords();
        if (targets.length === 0) {
            alert('현재 집중 암기할 취약 단어가 없습니다! 플래시카드나 퀴즈에서 틀린 단어가 자동으로 모입니다.');
            return;
        }
        if (window.app && typeof window.app.switchTab === 'function') {
            window.app.switchTab('flashcards');
        }
        setTimeout(() => {
            if (window.flashcardEngine && typeof window.flashcardEngine.loadDeck === 'function') {
                window.flashcardEngine.loadDeck('weak', targets);
            }
        }, 60);
    }

    /**
     * 원클릭 액션 2: 취약 단어만 스마트 퀴즈 집중 풀기 시작
     */
    launchWeakQuiz() {
        const targets = this.getTargetWeakWords();
        if (targets.length === 0) {
            alert('현재 출제할 취약 단어가 없습니다! 플래시카드나 퀴즈에서 틀린 단어가 자동으로 모입니다.');
            return;
        }
        const stageSelect = document.getElementById('weak-quiz-stage-select');
        const mode = (stageSelect && stageSelect.value) ? stageSelect.value : (this.weakQuizStage || 'choice');

        if (window.app && typeof window.app.switchTab === 'function') {
            window.app.switchTab('quiz');
        }
        setTimeout(() => {
            if (window.quizEngine && typeof window.quizEngine.startQuiz === 'function') {
                window.quizEngine.startQuiz(mode, {
                    scope: 'weak',
                    wordPool: targets,
                    isRetryWrongOnly: true,
                    forceNew: true
                });
            }
        }, 80);
    }

    /**
     * 원클릭 액션 3: 취약 단어 전용 A4 시험지 & 정답지 분리 인쇄 스튜디오 열기
     */
    openWeakWordsA4Test() {
        const targets = this.getTargetWeakWords();
        if (targets.length === 0) {
            alert('A4 시험지로 출력할 취약 단어가 없습니다! 먼저 학습에서 틀린 단어들이 모이면 시험지로 출력할 수 있습니다.');
            return;
        }
        if (window.bookStudioEngine && typeof window.bookStudioEngine.openWeakWordsTestSheet === 'function') {
            const title = `나만의 취약 단어 집중 클리닉 (${targets.length}단어)`;
            window.bookStudioEngine.openWeakWordsTestSheet(targets, title);
        } else {
            alert('단어장 스튜디오 엔진이 아직 로드되지 않았습니다.');
        }
    }

    // ------------------------------------------------------------------------
    // 문제 오답노트 (Quiz / Reading / Scramble / Exam / Grammar)
    // ------------------------------------------------------------------------
    getFilteredItems() {
        const list = window.storage?.wrongAnswers || [];
        return list.filter(item => {
            if (this.statusFilter === 'unresolved' && item.isResolved) return false;
            if (this.statusFilter === 'resolved' && !item.isResolved) return false;
            if (this.activeFilter !== 'all' && item.sourceType !== this.activeFilter) return false;
            return true;
        });
    }

    renderStats() {
        const list = window.storage?.wrongAnswers || [];
        const weakWords = (window.storage && typeof window.storage.getWeakWords === 'function')
            ? window.storage.getWeakWords()
            : [];
        const resolvedWeakCount = window.storage?.userProfile?.resolvedWeakWordsCount || 0;

        const weakCount = weakWords.length;
        const totalCount = list.length;
        const unresolvedCount = list.filter(i => !i.isResolved).length;
        const resolvedQuestionsCount = list.filter(i => i.isResolved).length;
        const totalActionNeeded = weakCount + unresolvedCount;

        const weakEl = document.getElementById('stat-weak-words-count');
        const countBadge = document.getElementById('wrong-note-unresolved-count');
        const totalEl = document.getElementById('stat-wrong-total');
        const unresolvedEl = document.getElementById('stat-wrong-unresolved');
        const resolvedEl = document.getElementById('stat-wrong-resolved');
        const navBadge = document.getElementById('nav-wrong-badge');
        const tabWeakBadge = document.getElementById('badge-clinic-tab-weak');
        const tabQBadge = document.getElementById('badge-clinic-tab-questions');

        if (weakEl) weakEl.textContent = weakCount;
        if (countBadge) countBadge.textContent = totalActionNeeded;
        if (totalEl) totalEl.textContent = totalCount;
        if (unresolvedEl) unresolvedEl.textContent = unresolvedCount;
        if (resolvedEl) resolvedEl.textContent = resolvedQuestionsCount + resolvedWeakCount;
        if (tabWeakBadge) tabWeakBadge.textContent = weakCount;
        if (tabQBadge) tabQBadge.textContent = unresolvedCount;

        if (navBadge) {
            if (totalActionNeeded > 0) {
                navBadge.textContent = totalActionNeeded;
                navBadge.classList.remove('hidden');
            } else {
                navBadge.classList.add('hidden');
            }
        }
    }

    renderList() {
        const container = document.getElementById('wrong-note-list-container');
        if (!container) return;

        const items = this.getFilteredItems();

        if (items.length === 0) {
            container.innerHTML = `
                <div class="py-16 text-center bg-white rounded-2xl border border-slate-200">
                    <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mb-3">
                        <i data-lucide="shield-check" class="w-8 h-8"></i>
                    </div>
                    <h3 class="font-serif font-bold text-lg text-slate-800">오답이 없습니다!</h3>
                    <p class="text-xs text-slate-500 mt-1">
                        ${this.statusFilter === 'unresolved' ? '모든 문제 오답을 성공적으로 극복했습니다. 훌륭합니다!' : '해당 필터 조건의 오답 기록이 없습니다.'}
                    </p>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        const sourceLabels = {
            reading: { text: '내신 독해', bg: 'bg-indigo-100 text-indigo-800' },
            quiz: { text: '단어 퀴즈', bg: 'bg-amber-100 text-amber-800' },
            scramble: { text: '서술형 어순배열', bg: 'bg-rose-100 text-rose-800' },
            exam: { text: '실전 모의고사', bg: 'bg-blue-100 text-blue-800' },
            grammar: { text: '문법 클리닉', bg: 'bg-emerald-100 text-emerald-800' }
        };

        container.innerHTML = items.map(item => {
            const badge = sourceLabels[item.sourceType] || { text: item.sourceType, bg: 'bg-slate-100 text-slate-700' };
            const isResolved = item.isResolved;

            return `
                <div class="p-5 rounded-2xl bg-white border transition-all ${isResolved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 shadow-xs'}">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.bg}">
                                ${badge.text}
                            </span>
                            ${item.passageTitle ? `<span class="text-xs text-slate-500 font-serif font-medium truncate max-w-xs">[${item.passageTitle}]</span>` : ''}
                            <span class="text-xs font-mono text-slate-400">• ${item.date || ''}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            ${item.wrongCount > 1 ? `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-mono text-[10px] font-bold">누적 ${item.wrongCount}회 오답</span>` : ''}
                            ${isResolved 
                                ? `<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                                    <i data-lucide="check" class="w-3.5 h-3.5"></i> 극복 완료
                                   </span>`
                                : `<button type="button" onclick="window.wrongNote.resolveItem('${item.id}')" 
                                    class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer">
                                    <i data-lucide="check" class="w-3.5 h-3.5"></i> 극복 완료로 표시
                                   </button>`
                            }
                        </div>
                    </div>

                    <!-- 문제 텍스트 -->
                    <h4 class="font-serif font-bold text-base text-slate-900 leading-snug mb-3">
                        ${item.questionText}
                    </h4>

                    <!-- 오답 vs 정답 박스 -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs mb-3">
                        <div class="flex items-start gap-2 text-rose-900">
                            <span class="w-5 h-5 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center font-bold text-[11px] shrink-0">✕</span>
                            <div>
                                <span class="font-bold text-rose-700">내가 선택한 오답:</span>
                                <div class="mt-0.5 font-medium">${item.userChoice || '오답'}</div>
                            </div>
                        </div>
                        <div class="flex items-start gap-2 text-emerald-950">
                            <span class="w-5 h-5 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-[11px] shrink-0">✓</span>
                            <div>
                                <span class="font-bold text-emerald-700">올바른 정답:</span>
                                <div class="mt-0.5 font-bold">${item.correctChoice || '정답'}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 상세 해설 -->
                    ${item.explanation ? `
                        <div class="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-950 flex items-start gap-2">
                            <i data-lucide="info" class="w-4 h-4 text-blue-600 shrink-0 mt-0.5"></i>
                            <div class="leading-relaxed">
                                <strong class="text-blue-900 font-semibold">정답 해설 &amp; 핵심 분석:</strong><br>
                                ${item.explanation}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
    }

    resolveItem(id) {
        if (!window.storage) return;
        const res = window.storage.resolveWrongAnswer(id);
        if (res) {
            this.render();
            if (window.readingEngine?.showToast) {
                window.readingEngine.showToast('🎉 오답을 극복했습니다! (+15 EXP)');
            }
        }
    }

    // ------------------------------------------------------------------------
    // 자동 복습 미니 재시험 (Retest Generator)
    // ------------------------------------------------------------------------
    startRetest(questionCount = 5) {
        const unresolved = window.storage?.getUnresolvedWrongAnswers() || [];
        if (unresolved.length === 0) {
            alert('현재 해결되지 않은 문제 오답이 없습니다. 모든 약점을 극복했습니다!');
            return;
        }

        const shuffled = [...unresolved].sort(() => Math.random() - 0.5);
        this.retestQuestions = shuffled.slice(0, questionCount);
        this.retestIndex = 0;
        this.retestScore = 0;
        this.retestUserAnswers = [];

        const modal = document.getElementById('modal-wrong-retest');
        if (modal) modal.classList.remove('hidden');

        this.renderRetestStep();
    }

    closeRetestModal() {
        const modal = document.getElementById('modal-wrong-retest');
        if (modal) modal.classList.add('hidden');
        this.render();
    }

    renderRetestStep() {
        const modalBody = document.getElementById('wrong-retest-body');
        if (!modalBody) return;

        if (this.retestIndex >= this.retestQuestions.length) {
            this.renderRetestSummary();
            return;
        }

        const q = this.retestQuestions[this.retestIndex];
        const num = this.retestIndex + 1;
        const total = this.retestQuestions.length;

        modalBody.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between text-xs font-mono text-slate-500 pb-2 border-b border-slate-100">
                    <span class="font-bold text-blue-900">오답 극복 미니 테스트 • 문제 ${num} / ${total}</span>
                    <span>현재 점수: <strong>${this.retestScore}</strong>점</span>
                </div>

                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold uppercase mb-2 inline-block">
                        ${q.sourceType}
                    </span>
                    <h3 class="font-serif font-bold text-base text-slate-900 leading-snug">
                        ${q.questionText}
                    </h3>
                </div>

                <div class="space-y-2">
                    ${q.options && q.options.length > 0 ? `
                        <div class="grid grid-cols-1 gap-2">
                            ${q.options.map((opt, idx) => `
                                <button type="button" onclick="window.wrongNote.submitRetestAnswer(${idx})" 
                                    class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-slate-800 font-medium text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2.5">
                                    <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-600 font-mono text-xs flex items-center justify-center font-bold">
                                        ${idx + 1}
                                    </span>
                                    <span>${opt}</span>
                                </button>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                            <p class="font-bold mb-2">💡 정답을 기억하고 계신가요?</p>
                            <p>정답: <strong>${q.correctChoice}</strong></p>
                            <div class="mt-4 flex gap-2">
                                <button type="button" onclick="window.wrongNote.submitRetestAnswer(true)" class="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 cursor-pointer">
                                    ✓ 확실히 외웠습니다 (극복 인정)
                                </button>
                                <button type="button" onclick="window.wrongNote.submitRetestAnswer(false)" class="flex-1 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-300 cursor-pointer">
                                    ✕ 아직 헷갈립니다 (오답 유지)
                                </button>
                            </div>
                        </div>
                    `}
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    submitRetestAnswer(answer) {
        const q = this.retestQuestions[this.retestIndex];
        let isCorrect = false;

        if (typeof answer === 'boolean') {
            isCorrect = answer;
        } else if (typeof answer === 'number') {
            isCorrect = (answer === q.correctIndex);
        }

        if (isCorrect) {
            this.retestScore += 20;
            window.storage?.resolveWrongAnswer(q.id);
        }

        this.retestUserAnswers.push({ q, isCorrect });
        this.retestIndex++;
        this.renderRetestStep();
    }

    renderRetestSummary() {
        const modalBody = document.getElementById('wrong-retest-body');
        if (!modalBody) return;

        const total = this.retestQuestions.length;
        const correctCount = this.retestUserAnswers.filter(a => a.isCorrect).length;
        const passPercent = Math.round((correctCount / total) * 100);

        if (window.storage && typeof window.storage.recordHistoryLog === 'function') {
            window.storage.recordHistoryLog({
                type: 'wrong',
                title: '스마트 오답노트: 약점 극복 재시험',
                detail: `총 ${total}문제 중 ${correctCount}문제 정답 (${passPercent}%) • 오답 마스터 완료`,
                score: passPercent,
                total: 100,
                accuracy: passPercent,
                actionTab: 'review'
            });
        }

        if (passPercent >= 70 && typeof confetti === 'function') {
            confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
        }

        modalBody.innerHTML = `
            <div class="text-center py-6 space-y-4">
                <div class="w-16 h-16 mx-auto rounded-2xl ${passPercent >= 80 ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'} flex items-center justify-center text-3xl shadow-xs">
                    ${passPercent >= 80 ? '🏆' : '💪'}
                </div>
                <div>
                    <h3 class="font-serif font-black text-2xl text-slate-900">
                        오답 복습 완료!
                    </h3>
                    <p class="text-xs text-slate-500 mt-1">
                        총 ${total}문제 중 <strong class="text-emerald-600 font-bold">${correctCount}문제</strong>를 성공적으로 극복했습니다.
                    </p>
                </div>

                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 max-w-sm mx-auto">
                    <div class="text-xs font-mono text-slate-500">극복 성취도</div>
                    <div class="font-mono font-black text-3xl text-blue-900 mt-0.5">${passPercent}%</div>
                </div>

                <div class="pt-2">
                    <button type="button" onclick="window.wrongNote.closeRetestModal()" 
                        class="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs shadow-md cursor-pointer">
                        오답노트로 돌아가기
                    </button>
                </div>
            </div>
        `;
    }
}

// 전역 인스턴스
window.wrongNote = new WrongNoteEngine();
