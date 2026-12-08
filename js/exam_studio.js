/**
 * Veritas English - 중등 내신 대비 시험지 생성기 및 실전 모의고사 엔진 (Exam Studio)
 * 학년별 맞춤 모의고사 생성(10/20/25제), 실전 CBT 타이머 & OMR 카드 풀이, A4 시험지 인쇄
 */

class ExamStudioEngine {
    constructor() {
        this.currentExam = null; // { id, title, grade, questions: [], timeLimitSec: 2700 }
        this.userAnswers = {};   // { [qIndex]: selectedOption }
        this.timerSeconds = 0;
        this.timerInterval = null;
        this.isSubmitted = false;
        this.examResult = null;  // { score, gradeLevel, correctCount, wrongCount }
        this.examHistory = [];
    }

    render() {
        this.renderHistory();
        this.renderWizardDefaults();
    }

    renderWizardDefaults() {
        const setupView = document.getElementById('exam-setup-view');
        if (!setupView || document.getElementById('exam-v2-mixed-bar')) return;

        const bar = document.createElement('div');
        bar.id = 'exam-v2-mixed-bar';
        bar.className = 'mb-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-900 to-slate-900 text-white shadow-md flex flex-wrap items-center justify-between gap-3';
        bar.innerHTML = `
            <div>
                <div class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">VERITAS EXAM STUDIO 2.0</div>
                <div class="font-serif font-bold text-sm sm:text-base mt-0.5">독해 + 내 취약 어휘 + 혼동 어휘 혼합 실전 모의고사</div>
                <p class="text-[11px] text-blue-200 mt-0.5">내 오답/취약 단어와 헷갈리는 어휘를 독해 지문과 한 시험지로 묶어 응시하거나 A4 2단 시험지로 인쇄합니다.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="window.examStudio.startMixedWeaknessExam(false)" class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-xs cursor-pointer">
                    ⚡ 혼합 모의고사 응시
                </button>
                <button type="button" onclick="window.examStudio.startMixedWeaknessExam(true)" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold cursor-pointer">
                    🖨️ A4 2단 시험지 인쇄
                </button>
            </div>
        `;
        setupView.insertBefore(bar, setupView.firstChild);
    }

    formatGradeLabel(grade) {
        const map = {
            'PRE_M1': '예비중 [Lv.2~3]',
            'M1_1': '중 1-1 [Lv.3]',
            'M1_2': '중 1-2 [Lv.4]',
            'M2_1': '중 2-1 [Lv.5]',
            'M2_2': '중 2-2 [Lv.6]',
            'M3_1': '중 3-1 [Lv.7]',
            'M3_2': '중 3-2 [Lv.8]',
            'M1': '중1 [Lv.3~4]',
            'M2': '중2 [Lv.5~6]',
            'M3': '중3 [Lv.7~8]',
            'H1_1': '고 1-1 [Lv.8]',
            'H1_2': '고 1-2 [Lv.8]',
            'H2_1': '고 2-1 [Lv.8]',
            'H2_2': '고 2-2 [Lv.8]',
            'CSAT_B': '수능 기본 [Lv.9]',
            'CSAT_R': '수능 실전 [Lv.9]',
            'CSAT_K': '수능 킬러 [Lv.9]',
            'HIGH': '고등 내신 1등급 [Lv.8]',
            'CSAT': '수능 1등급 킬러 [Lv.9]',
            'all': '전학년 통합'
        };
        return map[grade] || grade || '통합';
    }

    renderHistory() {
        const container = document.getElementById('exam-history-list');
        if (!container || !window.storage) return;

        const history = window.storage.mockExams || [];
        if (history.length === 0) {
            container.innerHTML = `
                <div class="p-8 text-center bg-white rounded-2xl border border-slate-200">
                    <p class="text-xs text-slate-400">아직 응시한 모의고사가 없습니다. 아래에서 첫 모의고사를 생성해보세요!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = history.slice(0, 5).map(item => `
            <div class="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-2xs">
                <div>
                    <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-900 text-[10px] font-bold font-mono">${this.formatGradeLabel(item.grade)}</span>
                        <h4 class="font-serif font-bold text-sm text-slate-900">${item.title}</h4>
                    </div>
                    <div class="text-xs text-slate-500 mt-0.5">
                        ${item.date} • ${item.totalQuestions}문항 중 ${item.correctCount || 0}문제 정답
                    </div>
                </div>
                <div class="text-right shrink-0">
                    <div class="font-mono font-black text-xl ${item.score >= 90 ? 'text-emerald-600' : item.score >= 80 ? 'text-blue-900' : 'text-slate-800'}">
                        ${item.score}점
                    </div>
                    <div class="text-[10px] font-bold ${item.score >= 90 ? 'text-emerald-600' : 'text-slate-400'}">
                        ${item.score >= 90 ? 'A 등급' : item.score >= 80 ? 'B 등급' : 'C 등급 이하'}
                    </div>
                </div>
            </div>
        `).join('');
    }

    formatQuestionItem(p, originalQ, qNum) {
        return {
            qNum: qNum,
            passageId: p.id,
            passageTitle: p.title || p.koreanTitle || '내신 독해 지문',
            passageGrade: p.grade || '',
            passageText: p.sentences ? p.sentences.map(s => s.en).join(' ') : (p.content || ''),
            passageWithUnderline: originalQ.passageWithUnderline || null,
            passageWithBlank: originalQ.passageWithBlank || null,
            // questionText가 데이터 원본의 표준 프로퍼티이며, 기타 네이밍 호환
            questionText: String(originalQ.questionText || originalQ.question || originalQ.prompt || '다음 글을 읽고 물음에 답하시오.').trim(),
            type: originalQ.type || 'multiple_choice',
            typeLabel: originalQ.typeLabel || '객관식',
            options: Array.isArray(originalQ.options) ? originalQ.options : [],
            correctIndex: typeof originalQ.correctIndex === 'number' ? originalQ.correctIndex : 0,
            explanation: originalQ.explanation || ''
        };
    }

    // ------------------------------------------------------------------------
    // 모의고사 시험지 자동 생성기 (Synthesizer)
    // ------------------------------------------------------------------------
    generateMockExam() {
        return this.generateExam();
    }

    generateExam() {
        const gradeSelect = document.getElementById('exam-gen-grade');
        const countSelect = document.getElementById('exam-gen-count');
        const timeSelect = document.getElementById('exam-gen-time');

        const selectedGrade = gradeSelect ? gradeSelect.value : 'all';
        const questionCount = countSelect ? parseInt(countSelect.value, 10) : 20;
        const timeLimitMinutes = timeSelect ? parseInt(timeSelect.value, 10) : 45;

        // 지문 풀 필터링
        let passagePool = typeof READING_PASSAGES !== 'undefined' ? [...READING_PASSAGES] : [];
        if (selectedGrade !== 'all') {
            const unitMap = {
                'PRE_M1': 'unit-pre-m1',
                'M1_1': 'unit-m1-1',
                'M1_2': 'unit-m1-2',
                'M2_1': 'unit-m2-1',
                'M2_2': 'unit-m2-2',
                'M3_1': 'unit-m3-1',
                'M3_2': 'unit-m3-2',
                'H1_1': 'unit-h1-1',
                'H1_2': 'unit-h1-2',
                'H2_1': 'unit-h2-1',
                'H2_2': 'unit-h2-2',
                'CSAT_B': 'unit-csat-basic',
                'CSAT_R': 'unit-csat-real',
                'CSAT_K': 'unit-csat-killer',
                'M1': '중1',
                'M2': '중2',
                'M3': '중3',
                'HIGH': '고등',
                'CSAT': '수능'
            };
            if (unitMap[selectedGrade]) {
                const target = unitMap[selectedGrade];
                if (target.startsWith('unit-')) {
                    passagePool = passagePool.filter(p => p.unitId === target);
                } else {
                    passagePool = passagePool.filter(p => p.grade === target);
                }
            } else {
                passagePool = passagePool.filter(p => p.grade === selectedGrade);
            }
        }

        if (passagePool.length === 0) {
            passagePool = typeof READING_PASSAGES !== 'undefined' ? [...READING_PASSAGES] : [];
        }

        // 지문 셔플
        passagePool.sort(() => Math.random() - 0.5);

        // 문항 추출 (1차: 지문당 최대 2문제 균등 추출 -> 2차: 25문항 등 목표치 미달 시 추가 보충)
        const questions = [];
        const usedQuestionIds = new Set();

        // 1단계: 지문당 최대 2문항 균등 배분
        for (const p of passagePool) {
            if (questions.length >= questionCount) break;
            const availableQ = (p.questions || []).filter(q => !usedQuestionIds.has(q.id));
            if (availableQ.length === 0) continue;
            const qShuffled = [...availableQ].sort(() => Math.random() - 0.5);
            const pickCount = Math.min(2, questionCount - questions.length, qShuffled.length);
            for (let i = 0; i < pickCount; i++) {
                const originalQ = qShuffled[i];
                usedQuestionIds.add(originalQ.id);
                questions.push(this.formatQuestionItem(p, originalQ, questions.length + 1));
            }
        }

        // 2단계: 목표 문항수(예: 25문항) 미달 시 잔여 문항 풀에서 추가 보충
        if (questions.length < questionCount) {
            for (const p of passagePool) {
                if (questions.length >= questionCount) break;
                const remainingQ = (p.questions || []).filter(q => !usedQuestionIds.has(q.id));
                const qShuffled = [...remainingQ].sort(() => Math.random() - 0.5);
                while (qShuffled.length > 0 && questions.length < questionCount) {
                    const originalQ = qShuffled.pop();
                    usedQuestionIds.add(originalQ.id);
                    questions.push(this.formatQuestionItem(p, originalQ, questions.length + 1));
                }
            }
        }

        // 시험지 객체 구축
        const gradeTitleMap = {
            'PRE_M1': '예비중 (초6~중1 입문)',
            'M1_1': '중 1-1 내신',
            'M1_2': '중 1-2 내신',
            'M2_1': '중 2-1 내신',
            'M2_2': '중 2-2 내신',
            'M3_1': '중 3-1 내신',
            'M3_2': '중 3-2 내신',
            'M1': '중1 내신 성취도',
            'M2': '중2 중간·기말고사 대비',
            'M3': '중3 최상위 내신 완성',
            'all': '중등 전학년 실전'
        };

        this.currentExam = {
            id: 'mock-' + Date.now(),
            title: `2026학년도 ${gradeTitleMap[selectedGrade] || '중등 내신'} 실전 모의고사 (${questions.length}문항)`,
            grade: selectedGrade,
            questionCount: questions.length,
            timeLimitSec: timeLimitMinutes * 60,
            questions
        };

        this.userAnswers = {};
        this.isSubmitted = false;
        this.examResult = null;

        // 시험 시작 화면 전환
        this.startCBTMode();
    }

    // ------------------------------------------------------------------------
    // 실전 CBT 응시 모드
    // ------------------------------------------------------------------------
    startCBTMode() {
        const setupView = document.getElementById('exam-setup-view');
        const cbtView = document.getElementById('exam-cbt-view');
        const resultView = document.getElementById('exam-result-view');

        if (setupView) setupView.classList.add('hidden');
        if (resultView) resultView.classList.add('hidden');
        if (cbtView) cbtView.classList.remove('hidden');

        // 타이머 시작
        this.timerSeconds = this.currentExam.timeLimitSec;
        this.startTimer();

        // 렌더링
        this.renderCBTScreen();
    }

    startTimer() {
        clearInterval(this.timerInterval);
        const timerEl = document.getElementById('exam-timer-display');
        
        const updateTimer = () => {
            if (this.currentExam.timeLimitSec === 0) {
                if (timerEl) timerEl.textContent = '무제한';
                return;
            }
            if (this.timerSeconds <= 0) {
                clearInterval(this.timerInterval);
                alert('⏰ 시험 시간이 종료되었습니다! 답안이 자동으로 제출됩니다.');
                this.submitExam(true);
                return;
            }
            const mins = Math.floor(this.timerSeconds / 60);
            const secs = this.timerSeconds % 60;
            if (timerEl) {
                timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
                if (this.timerSeconds <= 300) {
                    timerEl.classList.add('text-rose-600', 'animate-pulse');
                } else {
                    timerEl.classList.remove('text-rose-600', 'animate-pulse');
                }
            }
            this.timerSeconds--;
        };

        updateTimer();
        this.timerInterval = setInterval(updateTimer, 1000);
    }

    renderCBTScreen() {
        const titleEl = document.getElementById('exam-cbt-title');
        const questionsContainer = document.getElementById('exam-cbt-questions-container');
        const omrContainer = document.getElementById('exam-omr-grid');

        if (!this.currentExam) return;

        if (titleEl) titleEl.textContent = this.currentExam.title;

        // 문제 리스트 렌더링
        if (questionsContainer) {
            questionsContainer.innerHTML = this.currentExam.questions.map((q, idx) => `
                <div id="exam-q-box-${idx}" class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 scroll-mt-24">
                    <div class="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-bold font-mono">
                                문항 ${q.qNum}
                            </span>
                            ${q.typeLabel ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium text-[11px]">${q.typeLabel}</span>` : ''}
                        </div>
                        <span class="text-slate-400 font-serif text-[11px] truncate max-w-[200px]">[${q.passageTitle}]</span>
                    </div>

                    <!-- 지문 박스 -->
                    <div class="p-4 rounded-xl bg-slate-50 border border-slate-100 font-serif text-sm leading-relaxed text-slate-800 max-h-48 overflow-y-auto">
                        ${q.passageText}
                    </div>

                    ${q.passageWithUnderline ? `
                        <div class="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 font-serif text-xs sm:text-sm leading-relaxed text-blue-950 font-medium">
                            <span class="inline-block px-1.5 py-0.5 rounded bg-blue-200 text-blue-900 text-[10px] font-bold font-mono mr-1.5 align-middle">어법 밑줄 지문</span>
                            ${q.passageWithUnderline}
                        </div>
                    ` : ''}

                    ${q.passageWithBlank ? `
                        <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 font-serif text-xs sm:text-sm leading-relaxed text-amber-950 font-medium">
                            <span class="inline-block px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px] font-bold font-mono mr-1.5 align-middle">빈칸 문맥</span>
                            ${q.passageWithBlank}
                        </div>
                    ` : ''}

                    <!-- 질문 문구 -->
                    <h3 class="font-serif font-bold text-base text-slate-900 leading-snug whitespace-pre-line">
                        ${q.questionText}
                    </h3>

                    <!-- 5지선다 버튼 -->
                    <div class="grid grid-cols-1 gap-2 pt-1">
                        ${q.options.map((opt, optIdx) => `
                            <button type="button" onclick="window.examStudio.selectOption(${idx}, ${optIdx})"
                                id="btn-opt-${idx}-${optIdx}"
                                class="exam-opt-btn w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-800 text-xs sm:text-sm font-medium transition-all flex items-center gap-2.5">
                                <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-mono text-xs flex items-center justify-center font-bold shrink-0">
                                    ${optIdx + 1}
                                </span>
                                <span>${opt}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }

        // OMR 답안 마킹 카드 렌더링
        if (omrContainer) {
            omrContainer.innerHTML = this.currentExam.questions.map((q, idx) => `
                <div class="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50 text-xs border-b border-slate-100">
                    <span class="font-mono font-bold text-slate-500 w-6">${q.qNum}</span>
                    <div class="flex items-center gap-1.5">
                        ${[0, 1, 2, 3, 4].map(optIdx => `
                            <button type="button" onclick="window.examStudio.selectOption(${idx}, ${optIdx})"
                                id="omr-${idx}-${optIdx}"
                                class="w-6 h-6 rounded-full border border-slate-300 font-mono text-[11px] font-bold text-slate-600 hover:bg-blue-100 flex items-center justify-center transition-all cursor-pointer">
                                ${optIdx + 1}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        }

        if (window.lucide) window.lucide.createIcons();
    }

    selectOption(qIndex, optIndex) {
        if (this.isSubmitted) return;
        this.userAnswers[qIndex] = optIndex;

        // OMR 마킹 시각화 갱신
        for (let i = 0; i < 5; i++) {
            const omrBtn = document.getElementById(`omr-${qIndex}-${i}`);
            if (omrBtn) {
                if (i === optIndex) {
                    omrBtn.className = 'w-6 h-6 rounded-full bg-slate-900 text-white font-mono text-[11px] font-bold flex items-center justify-center shadow-xs';
                } else {
                    omrBtn.className = 'w-6 h-6 rounded-full border border-slate-300 font-mono text-[11px] font-bold text-slate-600 hover:bg-blue-100 flex items-center justify-center transition-all cursor-pointer';
                }
            }
            const optBtn = document.getElementById(`btn-opt-${qIndex}-${i}`);
            if (optBtn) {
                if (i === optIndex) {
                    optBtn.className = 'exam-opt-btn w-full text-left p-3 rounded-xl border-2 border-blue-900 bg-blue-50/70 text-blue-950 text-xs sm:text-sm font-bold shadow-xs flex items-center gap-2.5';
                } else {
                    optBtn.className = 'exam-opt-btn w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-800 text-xs sm:text-sm font-medium transition-all flex items-center gap-2.5';
                }
            }
        }

        // 풀이 진행 카운트 갱신
        const answeredCount = Object.keys(this.userAnswers).length;
        const total = this.currentExam.questions.length;
        const progressEl = document.getElementById('exam-cbt-progress');
        if (progressEl) progressEl.textContent = `${answeredCount} / ${total} 완료`;
    }

    submitExam(force = false) {
        if (this.isSubmitted) return;
        const total = this.currentExam.questions.length;
        const answeredCount = Object.keys(this.userAnswers).length;

        if (!force && answeredCount < total) {
            if (!confirm(`아직 풀지 않은 문제가 있습니다 (${answeredCount}/${total} 완료).\n정말 이대로 답안을 제출하시겠습니까?`)) {
                return;
            }
        }

        clearInterval(this.timerInterval);
        this.isSubmitted = true;

        // 채점
        let correctCount = 0;
        this.currentExam.questions.forEach((q, idx) => {
            const userChoice = this.userAnswers[idx];
            const isCorrect = (userChoice === q.correctIndex);
            if (isCorrect) {
                correctCount++;
            } else {
                // 오답노트에 자동 등록
                if (window.storage?.recordWrongAnswer) {
                    window.storage.recordWrongAnswer({
                        sourceType: 'exam',
                        passageId: q.passageId,
                        passageTitle: q.passageTitle,
                        questionText: `[모의고사 Q${q.qNum}] ${q.questionText}`,
                        userChoice: typeof userChoice === 'number' && q.options[userChoice] ? q.options[userChoice] : '미응답',
                        correctChoice: q.options[q.correctIndex] || '',
                        explanation: q.explanation || '',
                        options: q.options,
                        correctIndex: q.correctIndex
                    });
                }
            }
        });

        const score = Math.round((correctCount / total) * 100);
        let gradeLevel = 'E';
        if (score >= 90) gradeLevel = 'A';
        else if (score >= 80) gradeLevel = 'B';
        else if (score >= 70) gradeLevel = 'C';
        else if (score >= 60) gradeLevel = 'D';

        const timeSpentSec = this.currentExam.timeLimitSec - this.timerSeconds;

        this.examResult = {
            score,
            gradeLevel,
            correctCount,
            wrongCount: total - correctCount,
            total,
            timeSpentSec
        };

        // 저장소에 시험 성적 등록
        if (window.storage?.recordMockExamResult) {
            window.storage.recordMockExamResult({
                title: this.currentExam.title,
                grade: this.currentExam.grade,
                score,
                totalQuestions: total,
                correctCount,
                timeSpentSec
            });
        }

        if (score >= 80 && typeof confetti === 'function') {
            confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
        }

        this.renderResultView();
    }

    renderResultView() {
        const cbtView = document.getElementById('exam-cbt-view');
        const resultView = document.getElementById('exam-result-view');

        if (cbtView) cbtView.classList.add('hidden');
        if (resultView) resultView.classList.remove('hidden');

        const scoreEl = document.getElementById('exam-res-score');
        const gradeEl = document.getElementById('exam-res-grade');
        const titleEl = document.getElementById('exam-res-title');
        const correctEl = document.getElementById('exam-res-correct');
        const wrongEl = document.getElementById('exam-res-wrong');
        const timeEl = document.getElementById('exam-res-time');
        const analysisList = document.getElementById('exam-res-analysis-list');

        if (!this.examResult) return;

        if (scoreEl) scoreEl.textContent = this.examResult.score;
        if (gradeEl) gradeEl.textContent = `성취도 ${this.examResult.gradeLevel} 등급`;
        if (titleEl) titleEl.textContent = this.currentExam.title;
        if (correctEl) correctEl.textContent = `${this.examResult.correctCount}문항`;
        if (wrongEl) wrongEl.textContent = `${this.examResult.wrongCount}문항`;
        
        const mins = Math.floor(this.examResult.timeSpentSec / 60);
        const secs = this.examResult.timeSpentSec % 60;
        if (timeEl) timeEl.textContent = `${mins}분 ${secs}초`;

        if (analysisList) {
            analysisList.innerHTML = this.currentExam.questions.map((q, idx) => {
                const userChoice = this.userAnswers[idx];
                const isCorrect = (userChoice === q.correctIndex);

                return `
                    <div class="p-4 rounded-xl border ${isCorrect ? 'bg-emerald-50/20 border-emerald-200' : 'bg-rose-50/20 border-rose-200'} text-xs">
                        <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
                            <span class="font-bold font-mono">Q${q.qNum}. [${q.typeLabel}]</span>
                            <span class="font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}">
                                ${isCorrect ? '✓ 정답 (100점)' : '✕ 오답 (오답노트 등록)'}
                            </span>
                        </div>
                        <p class="font-serif font-bold text-slate-900 mt-2 text-sm whitespace-pre-line">${q.questionText}</p>
                        <div class="mt-2 space-y-1">
                            <div>내 답: <strong class="${isCorrect ? 'text-emerald-800' : 'text-rose-800'}">${typeof userChoice === 'number' ? `${userChoice + 1}번 (${q.options[userChoice]})` : '미응답'}</strong></div>
                            ${!isCorrect ? `<div>정답: <strong class="text-emerald-800">${q.correctIndex + 1}번 (${q.options[q.correctIndex]})</strong></div>` : ''}
                        </div>
                        ${q.explanation ? `
                            <div class="mt-2 p-2 rounded bg-slate-100 text-slate-700 leading-relaxed font-sans">
                                <strong>해설:</strong> ${q.explanation}
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        }

        if (window.lucide) window.lucide.createIcons();
    }

    exitToSetup() {
        const setupView = document.getElementById('exam-setup-view');
        const cbtView = document.getElementById('exam-cbt-view');
        const resultView = document.getElementById('exam-result-view');

        if (setupView) setupView.classList.remove('hidden');
        if (cbtView) cbtView.classList.add('hidden');
        if (resultView) resultView.classList.add('hidden');

        this.renderHistory();
    }

    // ------------------------------------------------------------------------
    // A4 종이 시험지 인쇄 지원 (Printable Worksheet Mode)
    // ------------------------------------------------------------------------
    printExamFromSetup() {
        this.generateExam();
        this.printExamPaper();
        this.exitToSetup();
    }

    printExamPaper() {
        if (!this.currentExam) {
            alert('인쇄할 시험지가 생성되지 않았습니다.');
            return;
        }

        // 인쇄용 컨테이너에 HTML 주입
        let printArea = document.getElementById('exam-print-area');
        if (!printArea) {
            printArea = document.createElement('div');
            printArea.id = 'exam-print-area';
            printArea.className = 'hidden print:block font-serif text-slate-900';
            document.body.appendChild(printArea);
        }

        printArea.innerHTML = `
            <div class="p-6 max-w-5xl mx-auto space-y-5">
                <!-- 학교 시험지 헤더 -->
                <div class="border-b-2 border-slate-900 pb-4 text-center">
                    <div class="text-xs font-mono tracking-widest text-slate-500 uppercase">Veritas Scholars' Academy • A4 2-Column Official Mock Exam</div>
                    <h1 class="text-2xl font-black mt-1 text-slate-900">${this.currentExam.title}</h1>
                    <div class="mt-3 flex items-center justify-between text-xs border border-slate-400 p-2">
                        <span>과목: <strong>영어 (종합 실전)</strong></span>
                        <span>문항수: <strong>${this.currentExam.questions.length}문항</strong></span>
                        <span>제한시간: <strong>${Math.floor(this.currentExam.timeLimitSec / 60)}분</strong></span>
                        <span>학번 / 성명: ____________________</span>
                    </div>
                </div>

                <!-- 문항 리스트 (A4 2단 분할 스타일) -->
                <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4">
                    ${this.currentExam.questions.map(q => `
                        <div class="space-y-2 break-inside-avoid pb-4 border-b border-slate-200">
                            <div class="flex items-start gap-2">
                                <span class="font-bold text-sm">[${q.qNum}]</span>
                                <div class="min-w-0 flex-1">
                                    <div class="font-bold text-xs sm:text-sm text-slate-900 whitespace-pre-line">${q.questionText}</div>
                                    ${q.passageText ? `
                                        <div class="mt-1.5 p-2.5 bg-slate-50 border border-slate-200 text-[11px] leading-relaxed font-serif">
                                            ${q.passageText}
                                        </div>
                                    ` : ''}
                                    ${q.passageWithUnderline ? `
                                        <div class="mt-1 p-2 bg-blue-50/60 border border-blue-200 text-[11px] font-serif leading-relaxed text-blue-950">
                                            <strong class="text-blue-900 font-mono text-[10px]">[어법 밑줄]</strong> ${q.passageWithUnderline}
                                        </div>
                                    ` : ''}
                                    <div class="mt-2 grid grid-cols-1 gap-1 text-[11px]">
                                        ${q.options.map((opt, oIdx) => `
                                            <div>${['①', '②', '③', '④', '⑤'][oIdx]} ${opt}</div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- 정답 및 해설지 (페이지 분리 + 빠른 OMR 정답표) -->
                <div class="break-before-page pt-6 border-t-2 border-dashed border-slate-400">
                    <h2 class="text-lg font-black text-center mb-3">[ 빠른 OMR 정답표 & 상세 해설지 ]</h2>
                    <div class="mb-4 p-3 rounded-lg border border-slate-300 bg-slate-50 flex flex-wrap gap-2 justify-center text-xs font-mono">
                        ${this.currentExam.questions.map(q => `
                            <span class="px-2 py-1 bg-white border border-slate-300 rounded">
                                <strong>${q.qNum}번</strong> ${['①', '②', '③', '④', '⑤'][q.correctIndex]}
                            </span>
                        `).join('')}
                    </div>
                    <div class="columns-1 md:columns-2 print:columns-2 gap-5 space-y-2 text-xs">
                        ${this.currentExam.questions.map(q => `
                            <div class="p-2 border border-slate-200 break-inside-avoid">
                                <strong class="text-sm font-bold">[Q${q.qNum}] 정답: ${['①', '②', '③', '④', '⑤'][q.correctIndex]}</strong>
                                <p class="mt-1 text-slate-700">${q.explanation || '핵심 문맥 및 어법 해설'}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        window.print();
    }

    buildMixedExtraQuestions(targetCount = 6) {
        const extras = [];
        const wordsPool = (window.storage && typeof window.storage.getWeakWords === 'function' && window.storage.getWeakWords().length > 0)
            ? window.storage.getWeakWords()
            : (window.storage && typeof window.storage.getWords === 'function' ? window.storage.getWords() : []);

        const shuffledWords = [...wordsPool].sort(() => Math.random() - 0.5).slice(0, Math.ceil(targetCount / 2));
        shuffledWords.forEach((w, idx) => {
            if (!w || !w.word || !w.meaning) return;
            const distractors = wordsPool
                .filter(other => other.id !== w.id && other.meaning && other.meaning !== w.meaning)
                .sort(() => Math.random() - 0.5)
                .slice(0, 4)
                .map(o => o.meaning);
            while (distractors.length < 4) {
                distractors.push(['일시적인 변화', '근본적인 원리', '상호 협력 체계', '객관적 기준'][distractors.length]);
            }
            const opts = [...distractors, w.meaning].sort(() => Math.random() - 0.5);
            extras.push({
                id: `mixed-vocab-${Date.now()}-${idx}`,
                qNum: 0,
                passageId: w.id,
                passageTitle: `[취약어휘] ${w.word}`,
                passageText: w.example ? `예문: "${w.example}"` : '',
                passageWithUnderline: '',
                questionText: `다음 영단어 "${w.word}"의 뜻으로 가장 적절한 것은?`,
                options: opts,
                correctIndex: opts.indexOf(w.meaning),
                explanation: `${w.word} (${w.partOfSpeech || ''}) = ${w.meaning}`,
                userSelectedIndex: null
            });
        });

        const confList = (typeof window !== 'undefined' && Array.isArray(window.CONFUSABLE_WORDS_DATA)) ? [...window.CONFUSABLE_WORDS_DATA].sort(() => Math.random() - 0.5) : [];
        confList.slice(0, Math.max(0, targetCount - extras.length)).forEach((pair, idx) => {
            const wordA = pair.wordA || pair.a;
            const wordB = pair.wordB || pair.b;
            const mA = pair.meaningA || '';
            const mB = pair.meaningB || '';
            if (!wordA || !wordB || !mA) return;
            const opts = [mA, mB || '반대되는 의미', '추상적 개념', '감각적 표현', '해당 없음'].slice(0, 5);
            const shuffledOpts = [...opts].sort(() => Math.random() - 0.5);
            extras.push({
                id: `mixed-conf-${Date.now()}-${idx}`,
                qNum: 0,
                passageId: pair.id || `conf-${idx}`,
                passageTitle: `[혼동어휘] ${wordA} vs ${wordB}`,
                passageText: pair.exampleA ? `문맥: "${pair.exampleA}"` : '',
                passageWithUnderline: '',
                questionText: `혼동 어휘 "${wordA}"(${wordB}와 구별)의 뜻으로 알맞은 것은?`,
                options: shuffledOpts,
                correctIndex: shuffledOpts.indexOf(mA),
                explanation: `${wordA}(${mA}) ↔ ${wordB}(${mB}). ${pair.tip || ''}`,
                userSelectedIndex: null
            });
        });

        return extras;
    }

    startMixedWeaknessExam(printImmediately = false) {
        const baseExam = this.generateExam();
        const extraQs = this.buildMixedExtraQuestions(6);
        if (baseExam && extraQs.length > 0) {
            const combined = [...baseExam.questions.slice(0, Math.max(4, baseExam.questions.length - extraQs.length)), ...extraQs];
            combined.forEach((q, idx) => { q.qNum = idx + 1; });
            baseExam.questions = combined;
            baseExam.title = `[혼합 실전] 독해 + 취약어휘 + 혼동어휘 모의고사`;
            this.currentExam = baseExam;
        }
        if (printImmediately) {
            this.printExamPaper();
            this.exitToSetup();
        } else {
            this.startCBTMode();
        }
    }
}

// 전역 인스턴스
window.examStudio = new ExamStudioEngine();
window.examStudioEngine = window.examStudio;
