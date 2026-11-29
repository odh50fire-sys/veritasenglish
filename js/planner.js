/**
 * Veritas English - 영재학교 스타일 학습 플래너 & 캘린더 일정 편집기
 * 날짜별 배정 단어 조회, 일정 재배치(Rescheduling), 일일 목표 설정, 휴식일(Rest day) 지정, DAY별 계획 삭제
 */

class PlannerEngine {
    constructor() {
        const now = new Date();
        this.currentYear = now.getFullYear();
        this.currentMonth = now.getMonth(); // 0-indexed
        this.selectedDateStr = window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);

        this.initEventListeners();
    }

    initEventListeners() {
        // 일일 목표 단어 수 설정 변경
        const targetInput = document.getElementById('planner-target-input');
        if (targetInput) {
            targetInput.value = window.storage.settings.dailyTarget || 15;
            targetInput.addEventListener('change', (e) => {
                const val = parseInt(e.target.value) || 15;
                window.storage.settings.dailyTarget = val;
                window.storage.saveSettings();
                this.render();
            });
        }
    }

    render() {
        if (window.storage && typeof window.storage.syncUnitCompletionForFlashcardWords === 'function') {
            window.storage.syncUnitCompletionForFlashcardWords();
        }
        this.renderCalendar();
        this.renderSelectedDateDetail();
        this.renderOverviewStats();
    }

    changeMonth(delta) {
        this.currentMonth += delta;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear -= 1;
        } else if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear += 1;
        }
        this.renderCalendar();
    }

    renderCalendar() {
        const titleEl = document.getElementById('planner-month-title');
        const gridEl = document.getElementById('planner-calendar-grid');
        if (!gridEl) return;

        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        if (titleEl) {
            titleEl.textContent = `${this.currentYear}년 ${monthNames[this.currentMonth]}`;
        }

        // 현재 등록된 독해 단원 활성 배너 렌더링
        const statusMap = window.storage && window.storage.getReadingUnitStatusMap ? window.storage.getReadingUnitStatusMap() : {};
        const activeUnits = Object.entries(statusMap).filter(([_, s]) => s.isRegistered);
        const activeBannerEl = document.getElementById('planner-active-units-bar');
        if (activeBannerEl) {
            if (activeUnits.length > 0) {
                activeBannerEl.classList.remove('hidden');
                activeBannerEl.innerHTML = `
                    <span class="text-[11px] font-serif font-bold text-slate-500 flex items-center gap-1 shrink-0">
                        <i data-lucide="layers" class="w-3.5 h-3.5 text-indigo-700"></i> 배정된 독해 단원:
                    </span>
                    ${activeUnits.map(([uId, s]) => {
                        const unitObj = (window.READING_UNITS || []).find(u => u.unitId === uId);
                        const title = unitObj ? unitObj.unitTitle : uId;
                        return `
                            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-900 text-xs font-serif font-bold transition-all shadow-2xs">
                                <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-indigo-700"></i>
                                <span>${title}</span>
                                <span class="font-mono text-[11px] text-indigo-600 font-normal">(${s.startDate} ~ ${s.endDate} • ${s.passageCount}편)</span>
                                <button class="ml-1 text-slate-400 hover:text-red-700 cursor-pointer" onclick="window.plannerEngine.deleteReadingUnitFromPlanner('${uId}', '${title}')" title="단원 계획 삭제">
                                    <i data-lucide="x" class="w-3 h-3"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                `;
            } else {
                activeBannerEl.classList.add('hidden');
            }
        }

        // 현재 등록된 비문학 원서 e-Book 시리즈 활성 배너 렌더링
        const activeEBookBannerEl = document.getElementById('planner-active-ebook-bar');
        const ebookStatusMap = window.storage && typeof window.storage.getEBookSeriesStatusMap === 'function' ? window.storage.getEBookSeriesStatusMap() : {};
        const activeEBookSeries = Object.entries(ebookStatusMap).filter(([_, s]) => s.isRegistered);
        if (activeEBookBannerEl) {
            if (activeEBookSeries.length > 0) {
                activeEBookBannerEl.classList.remove('hidden');
                activeEBookBannerEl.innerHTML = `
                    <span class="text-[11px] font-serif font-bold text-slate-500 flex items-center gap-1 shrink-0">
                        <i data-lucide="book-open" class="w-3.5 h-3.5 text-amber-600"></i> 배정된 e-Book 시리즈:
                    </span>
                    ${activeEBookSeries.map(([sId, s]) => {
                        const seriesObj = (window.EBOOK_SERIES_DATA || []).find(ser => ser.id === sId);
                        const title = seriesObj ? seriesObj.name : sId;
                        return `
                            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-serif font-bold transition-all shadow-2xs">
                                <i data-lucide="book" class="w-3.5 h-3.5 text-amber-700"></i>
                                <span class="max-w-[200px] truncate">${title}</span>
                                <span class="font-mono text-[11px] text-amber-700 font-normal">(${s.startDate} ~ ${s.endDate} • ${s.bookCount}권)</span>
                                <button class="ml-1 text-slate-400 hover:text-red-700 cursor-pointer" onclick="window.plannerEngine.deleteEBookSeriesFromPlanner('${sId}', '${title.replace(/'/g, "\\'")}')" title="시리즈 계획 삭제">
                                    <i data-lucide="x" class="w-3 h-3"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                `;
            } else {
                activeEBookBannerEl.classList.add('hidden');
            }
        }

        // 현재 등록된 문법 클리닉 단원 배너 렌더링
        const activeGrammarBannerEl = document.getElementById('planner-active-grammar-bar');
        if (activeGrammarBannerEl) {
            const grammarWords = (window.storage.words || []).filter(w => w.isGrammarUnit);
            if (grammarWords.length > 0) {
                activeGrammarBannerEl.classList.remove('hidden');
                const unitCount = new Set(grammarWords.map(w => w.grammarUnitNo)).size;
                const dates = Array.from(new Set(grammarWords.map(w => w.planDate))).sort();
                const startDate = dates[0] || '';
                const endDate = dates[dates.length - 1] || '';

                activeGrammarBannerEl.innerHTML = `
                    <span class="text-[11px] font-serif font-bold text-slate-500 flex items-center gap-1 shrink-0">
                        <i data-lucide="sparkle" class="w-3.5 h-3.5 text-emerald-600"></i> 배정된 문법 클리닉:
                    </span>
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-serif font-bold transition-all shadow-2xs">
                        <span>문법 클리닉 (총 ${unitCount}개 단원)</span>
                        <span class="font-mono text-[11px] text-emerald-700 font-normal">(${startDate} ~ ${endDate})</span>
                        <button class="ml-1 text-slate-400 hover:text-red-700 cursor-pointer" onclick="window.plannerEngine.deleteAllGrammarUnitsFromPlanner()" title="문법 계획 전체 삭제">
                            <i data-lucide="x" class="w-3 h-3"></i>
                        </button>
                    </div>
                `;
            } else {
                activeGrammarBannerEl.classList.add('hidden');
            }
        }

        // 현재 등록된 외부 교재 및 과제 활성 배너 렌더링 (원클릭 삭제 지원)
        const activeExtBannerEl = document.getElementById('planner-active-ext-books-bar');
        const externalStudies = (window.storage && typeof window.storage.getExternalStudies === 'function')
            ? window.storage.getExternalStudies()
            : [];
        if (activeExtBannerEl) {
            if (externalStudies.length > 0) {
                activeExtBannerEl.classList.remove('hidden');
                activeExtBannerEl.innerHTML = `
                    <span class="text-[11px] font-serif font-bold text-slate-500 flex items-center gap-1 shrink-0">
                        <i data-lucide="book-marked" class="w-3.5 h-3.5 text-amber-700"></i> 배정된 시중 교재·과제:
                    </span>
                    ${externalStudies.map(study => {
                        const totalDone = Object.values(study.scheduleMap || {}).filter(s => s.isDone).length;
                        return `
                            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-950 text-xs font-serif font-bold transition-all shadow-2xs">
                                <span>${study.coverEmoji || '📖'}</span>
                                <span class="line-clamp-1 max-w-[200px]" title="${study.title}">${study.title}</span>
                                <span class="font-mono text-[11px] text-amber-700 font-normal">(${study.startDate} ~ ${study.endDate} • ${totalDone}/${study.totalSessions}회)</span>
                                <button class="ml-1 text-slate-400 hover:text-red-700 cursor-pointer p-0.5 rounded hover:bg-white/80 transition-colors" onclick="window.assistantEngine && window.assistantEngine.deleteExternalStudy('${study.id}', '${study.title.replace(/'/g, "\\'")}')" title="이 교재 전체 삭제">
                                    <i data-lucide="x" class="w-3 h-3"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                `;
            } else {
                activeExtBannerEl.classList.add('hidden');
                activeExtBannerEl.innerHTML = '';
            }
        }

        gridEl.innerHTML = '';

        const firstDayIndex = new Date(this.currentYear, this.currentMonth, 1).getDay(); // 0 is Sun
        const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
        const prevMonthDays = new Date(this.currentYear, this.currentMonth, 0).getDate();

        const todayStr = window.storage.getTodayDateString();

        // 1. 이전 달 잔여 일자
        for (let i = firstDayIndex - 1; i >= 0; i--) {
            const dayNum = prevMonthDays - i;
            const cell = document.createElement('div');
            cell.className = 'min-h-[90px] p-2 bg-slate-50/50 border border-slate-100 rounded-lg text-slate-300 text-xs';
            cell.innerHTML = `<span>${dayNum}</span>`;
            gridEl.appendChild(cell);
        }

        // 2. 이번 달 일자
        for (let day = 1; day <= daysInMonth; day++) {
            const monthStr = String(this.currentMonth + 1).padStart(2, '0');
            const dayStr = String(day).padStart(2, '0');
            const dateStr = `${this.currentYear}-${monthStr}-${dayStr}`;

            const isToday = (dateStr === todayStr);
            const isSelected = (dateStr === this.selectedDateStr);
            const isRest = window.storage.isRestDay(dateStr);
            const wordsOnDate = window.storage.getWordsByDate(dateStr);
            const wordCount = wordsOnDate.length;

            const cell = document.createElement('div');
            cell.className = `min-h-[90px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected ? 'ring-2 ring-blue-900 border-blue-900 bg-blue-50/20 shadow-sm' :
                isToday ? 'border-amber-400 bg-amber-50/30' :
                isRest ? 'border-slate-200 bg-slate-100/70' :
                'border-slate-200 bg-white hover:border-slate-400'
            }`;

            cell.onclick = () => {
                this.selectedDateStr = dateStr;
                this.render();
            };

            const vocabWords = wordsOnDate.filter(w => !w.isReadingPassage && !w.isGrammarUnit && !w.isEBookTask);
            const readingPassages = wordsOnDate.filter(w => w.isReadingPassage);
            const grammarUnits = wordsOnDate.filter(w => w.isGrammarUnit);
            const ebookTasks = wordsOnDate.filter(w => w.isEBookTask);
            const extTasks = (window.storage && typeof window.storage.getTodayExternalTasks === 'function')
                ? window.storage.getTodayExternalTasks(dateStr)
                : [];
            const planInfo = window.storage.plans[dateStr] || {};
            const isWordsCompleted = vocabWords.length === 0 || vocabWords.every(w => (w.flashcardDone && w.quizDone) || w.studyCompleted);
            const isPassagesCompleted = readingPassages.length === 0 || readingPassages.every(p => {
                const r = window.storage.readingRecords && window.storage.readingRecords[p.readingPassageId];
                return (r && typeof r.score === 'number') || p.studyCompleted;
            });
            const isGrammarCompleted = grammarUnits.length === 0 || grammarUnits.every(g => {
                const prog = window.grammarClinicEngine && window.grammarClinicEngine.getUnitProgress(g.grammarUnitId || g.grammarUnitNo, g.grammarLevelCode);
                return (prog && prog.completed) || g.studyCompleted;
            });
            const isEBookCompleted = ebookTasks.length === 0 || ebookTasks.every(eb => {
                const prog = window.ebookEngine && window.ebookEngine.readingProgress ? window.ebookEngine.readingProgress[eb.ebookBookId] : null;
                return (prog && prog.completed) || eb.studyCompleted;
            });
            const isExtCompleted = extTasks.length === 0 || extTasks.every(t => t.isDone);
            const isDayCompleted = planInfo.isDone === true || ((vocabWords.length > 0 || readingPassages.length > 0 || grammarUnits.length > 0 || ebookTasks.length > 0 || extTasks.length > 0) && isWordsCompleted && isPassagesCompleted && isGrammarCompleted && isEBookCompleted && isExtCompleted);

            let badgesHtml = '';
            if (isDayCompleted) {
                badgesHtml += `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold shadow-2xs"><i data-lucide="check-circle-2" class="w-3 h-3 text-emerald-600"></i> ✓ 완수</span>`;
            }
            if (isRest) {
                badgesHtml += `<span class="inline-block px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-mono">휴식일</span>`;
            } else {
                if (grammarUnits.length > 0) {
                    const allGrammarDone = grammarUnits.every(g => {
                        const prog = window.grammarClinicEngine && window.grammarClinicEngine.getUnitProgress(g.grammarUnitId || g.grammarUnitNo, g.grammarLevelCode);
                        return (prog && prog.completed) || g.studyCompleted;
                    });
                    badgesHtml += `
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${
                            allGrammarDone ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        } text-[10px] font-bold">
                            <i data-lucide="sparkle" class="w-3 h-3 text-emerald-600"></i> 문법 ${grammarUnits.length}단원
                        </span>
                    `;
                }
                if (ebookTasks.length > 0) {
                    const allEBookDone = ebookTasks.every(eb => {
                        const prog = window.ebookEngine && window.ebookEngine.readingProgress ? window.ebookEngine.readingProgress[eb.ebookBookId] : null;
                        return (prog && prog.completed) || eb.studyCompleted;
                    });
                    badgesHtml += `
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${
                            allEBookDone ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        } text-[10px] font-bold truncate max-w-full">
                            <i data-lucide="book" class="w-3 h-3 text-amber-700 shrink-0"></i> 원서 ${ebookTasks.length}권
                        </span>
                    `;
                }
                if (extTasks.length > 0) {
                    const doneCount = extTasks.filter(t => t.isDone).length;
                    badgesHtml += `
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${
                            doneCount === extTasks.length ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'
                        } text-[10px] font-bold">
                            <i data-lucide="book-marked" class="w-3 h-3 text-amber-700"></i> 과제 ${doneCount}/${extTasks.length}건
                        </span>
                    `;
                }
                if (readingPassages.length > 0) {
                    badgesHtml += `
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-bold">
                            <i data-lucide="graduation-cap" class="w-3 h-3"></i> 독해 ${readingPassages.length}편
                        </span>
                    `;
                }
                if (vocabWords.length > 0) {
                    badgesHtml += `
                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${
                            vocabWords.length >= window.storage.settings.dailyTarget ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-900'
                        } text-[10px] font-bold">
                            <i data-lucide="book-open" class="w-3 h-3"></i> ${vocabWords.length} 단어
                        </span>
                    `;
                }
            }

            cell.innerHTML = `
                <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold ${isToday ? 'text-amber-800 font-bold underline' : 'text-slate-700'}">${day}</span>
                    ${isToday ? '<span class="text-[9px] bg-amber-400 text-slate-900 px-1 py-0.2 rounded font-bold">TODAY</span>' : ''}
                </div>
                <div class="mt-1 flex flex-col gap-1">
                    ${badgesHtml}
                </div>
            `;

            gridEl.appendChild(cell);
        }

        // 3. 다음 달 빈칸 채우기
        const totalRendered = firstDayIndex + daysInMonth;
        const remaining = (7 - (totalRendered % 7)) % 7;
        for (let i = 1; i <= remaining; i++) {
            const cell = document.createElement('div');
            cell.className = 'min-h-[90px] p-2 bg-slate-50/50 border border-slate-100 rounded-lg text-slate-300 text-xs';
            cell.innerHTML = `<span>${i}</span>`;
            gridEl.appendChild(cell);
        }

        if (window.lucide) window.lucide.createIcons();
    }

    /**
     * [방안 1 핵심] 4대 핵심 분야 와이드 일일 미션 퀘스트 보드 렌더러
     * 플래너 상단 풀 와이드(Full-Width) 영역에 4열 그리드로 선명하게 표시
     */
    renderDailyMissionBoard(dateStr = null) {
        dateStr = dateStr || this.selectedDateStr || (window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10));
        const boardContainer = document.getElementById('planner-daily-mission-board');
        if (!boardContainer) return;

        const dailyReport = (window.storage && typeof window.storage.getDailyMissions === 'function')
            ? window.storage.getDailyMissions(dateStr)
            : { totalAssigned: 0, completedCount: 0, completionPercentage: 0, isAllClear: false, missions: { voca: {}, grammar: {}, native: {}, ebook: {} } };

        const isToday = (window.storage && typeof window.storage.getTodayDateString === 'function')
            ? (dateStr === window.storage.getTodayDateString())
            : false;

        const html = `
            <div class="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-indigo-800/40 space-y-4 animate-in fade-in duration-200">
                <!-- 상단 헤더 & 일일 종합 완수율 게이지 바 -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-800/40">
                    <div class="flex items-center gap-3">
                        <div class="w-11 h-11 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 flex items-center justify-center text-xl shadow-inner shrink-0">
                            🎯
                        </div>
                        <div>
                            <div class="flex items-center gap-2 flex-wrap">
                                <h4 class="font-serif font-black text-base sm:text-lg text-white tracking-tight">
                                    [${dateStr}] 4대 핵심 일일 학습 퀘스트
                                </h4>
                                ${isToday ? `
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-400 text-slate-950">
                                        TODAY
                                    </span>
                                ` : ''}
                                ${dailyReport.isAllClear ? `
                                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 animate-pulse flex items-center gap-1">
                                        <span>👑</span> ALL CLEAR
                                    </span>
                                ` : ''}
                            </div>
                            <p class="text-xs text-indigo-200 mt-0.5">
                                단어장 · 문법 클리닉 · 원어민 표현 · e-Book 도서관의 일일 배정 및 완수 상태를 한눈에 관리하고 즉시 학습하세요.
                            </p>
                        </div>
                    </div>

                    <!-- 종합 완수율 배지 -->
                    <div class="shrink-0 flex items-center gap-4 bg-white/10 px-4 py-2.5 rounded-2xl border border-white/10 self-start sm:self-auto">
                        <div class="text-right">
                            <span class="text-[10px] font-mono text-slate-300 uppercase tracking-wider block">일일 종합 완수율</span>
                            <span class="font-serif font-black text-lg text-amber-300 font-mono">
                                ${dailyReport.completionPercentage}% <span class="text-xs text-slate-300 font-normal">(${dailyReport.completedCount}/${dailyReport.totalAssigned})</span>
                            </span>
                        </div>
                        <div class="w-24 sm:w-28 h-3.5 rounded-full bg-slate-800 overflow-hidden border border-white/10 shrink-0">
                            <div class="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 rounded-full transition-all duration-500" style="width: ${dailyReport.completionPercentage}%;"></div>
                        </div>
                    </div>
                </div>

                <!-- 4대 분야 데일리 퀘스트 카드 그리드 (1열/2열/4열 반응형) -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
                    
                    <!-- 1. 🟦 단어장 퀘스트 (Vocabulary) -->
                    ${dailyReport.missions.voca && dailyReport.missions.voca.assigned ? `
                        <div class="p-4 rounded-2xl border-2 ${dailyReport.missions.voca.isCompleted ? 'border-emerald-500/70 bg-emerald-950/40' : (dailyReport.missions.voca.statusText.includes('🚨') ? 'border-rose-500/80 bg-rose-950/40' : 'border-blue-500/60 bg-blue-950/40')} shadow-md flex flex-col justify-between transition-all hover:scale-[1.01]">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-400/20 text-blue-300 border border-blue-400/30 flex items-center gap-1">
                                        <span>📚</span> 단어장 VOCA
                                    </span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${dailyReport.missions.voca.isCompleted ? 'bg-emerald-400 text-slate-950' : (dailyReport.missions.voca.statusText.includes('🚨') ? 'bg-rose-500 text-white animate-pulse' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40')}">
                                        ${dailyReport.missions.voca.isCompleted ? '✅ 완수' : (dailyReport.missions.voca.statusText.includes('🚨') ? '🚨 긴급 복습' : '⏳ 진행 중')}
                                    </span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-white line-clamp-1">${dailyReport.missions.voca.title}</h5>
                                <p class="text-xs text-slate-300 mt-0.5">${dailyReport.missions.voca.subtitle}</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                                <span class="text-[11px] font-mono ${dailyReport.missions.voca.statusText.includes('🚨') ? 'text-rose-300 font-bold' : 'text-blue-200'}">${dailyReport.missions.voca.statusText}</span>
                                <button type="button" onclick="${dailyReport.missions.voca.statusText.includes('🚨') ? `window.app && window.app.switchTab('review'); setTimeout(() => window.reviewManager && window.reviewManager.switchBin('urgent'), 100);` : `window.app && window.app.switchTab('flashcards')`}" class="px-3 py-1.5 rounded-lg ${dailyReport.missions.voca.statusText.includes('🚨') ? 'bg-rose-600 hover:bg-rose-500' : 'bg-blue-600 hover:bg-blue-500'} text-white font-serif font-bold text-xs flex items-center gap-1 cursor-pointer shadow-2xs transition-colors">
                                    <span>${dailyReport.missions.voca.actionText}</span>
                                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="p-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 shadow-sm flex flex-col justify-between opacity-75">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-700 text-slate-400">📚 단어장 VOCA</span>
                                    <span class="text-[10px] font-mono text-slate-400">배정 없음</span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-slate-400">오늘 배정된 단어가 없습니다</h5>
                                <p class="text-xs text-slate-400 mt-0.5">능률보카, 수능/내신 단어장을 플래너에 등록하세요.</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-slate-700/40 flex justify-end">
                                <button type="button" onclick="window.app && window.app.switchTab('flashcards')" class="px-2.5 py-1 rounded-lg border border-slate-600 text-[11px] text-slate-300 hover:bg-white/10 transition-colors cursor-pointer">단어장 가기</button>
                            </div>
                        </div>
                    `}

                    <!-- 2. 🟪 문법 클리닉 퀘스트 (Grammar Clinic) -->
                    ${dailyReport.missions.grammar && dailyReport.missions.grammar.assigned ? `
                        <div class="p-4 rounded-2xl border-2 ${dailyReport.missions.grammar.isCompleted ? 'border-emerald-500/70 bg-emerald-950/40' : 'border-purple-500/60 bg-purple-950/40'} shadow-md flex flex-col justify-between transition-all hover:scale-[1.01]">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-400/20 text-purple-300 border border-purple-400/30 flex items-center gap-1">
                                        <span>✍️</span> 문법 클리닉
                                    </span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${dailyReport.missions.grammar.isCompleted ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}">
                                        ${dailyReport.missions.grammar.isCompleted ? '✅ 통과' : '⏳ 미완료'}
                                    </span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-white line-clamp-1">${dailyReport.missions.grammar.title}</h5>
                                <p class="text-xs text-slate-300 mt-0.5">${dailyReport.missions.grammar.subtitle}</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                                <span class="text-[11px] font-mono text-purple-200">${dailyReport.missions.grammar.statusText}</span>
                                <button type="button" onclick="window.app && window.app.switchTab('grammar')" class="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-serif font-bold text-xs flex items-center gap-1 cursor-pointer shadow-2xs transition-colors">
                                    <span>${dailyReport.missions.grammar.actionText}</span>
                                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="p-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 shadow-sm flex flex-col justify-between opacity-75">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-700 text-slate-400">✍️ 문법 클리닉</span>
                                    <span class="text-[10px] font-mono text-slate-400">배정 없음</span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-slate-400">오늘 배정된 문법 단원이 없습니다</h5>
                                <p class="text-xs text-slate-400 mt-0.5">3800제 문법 클리닉 단원을 플래너에 배정해보세요.</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-slate-700/40 flex justify-end">
                                <button type="button" onclick="window.app && window.app.switchTab('grammar')" class="px-2.5 py-1 rounded-lg border border-slate-600 text-[11px] text-slate-300 hover:bg-white/10 transition-colors cursor-pointer">문법 코너 가기</button>
                            </div>
                        </div>
                    `}

                    <!-- 3. 🟧 원어민 표현 퀘스트 (Native Expressions Lab) -->
                    ${dailyReport.missions.native && dailyReport.missions.native.assigned ? `
                        <div class="p-4 rounded-2xl border-2 ${dailyReport.missions.native.isCompleted ? 'border-emerald-500/70 bg-emerald-950/40' : 'border-amber-500/60 bg-amber-950/40'} shadow-md flex flex-col justify-between transition-all hover:scale-[1.01]">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                                        <span>💬</span> 원어민 표현 LAB
                                    </span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${dailyReport.missions.native.isCompleted ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}">
                                        ${dailyReport.missions.native.isCompleted ? '✅ 마스터' : '⏳ 미완료'}
                                    </span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-white line-clamp-1">${dailyReport.missions.native.title}</h5>
                                <p class="text-xs text-slate-300 mt-0.5 line-clamp-1">${dailyReport.missions.native.subtitle}</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                                <span class="text-[11px] font-mono text-amber-200">${dailyReport.missions.native.statusText}</span>
                                <button type="button" onclick="window.app && window.app.switchTab('expressions'); if(window.nativeExpressionsEngine && '${dailyReport.missions.native.unitId}') { window.nativeExpressionsEngine.openUnitStudio('${dailyReport.missions.native.unitId}'); }" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-serif font-bold text-xs flex items-center gap-1 cursor-pointer shadow-2xs transition-colors">
                                    <span>${dailyReport.missions.native.actionText}</span>
                                    <i data-lucide="arrow-right" class="w-3 h-3"></i>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="p-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 shadow-sm flex flex-col justify-between opacity-75">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-700 text-slate-400">💬 원어민 표현 LAB</span>
                                    <span class="text-[10px] font-mono text-slate-400">배정 없음</span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-slate-400">오늘 배정된 원어민 단원이 없습니다</h5>
                                <p class="text-xs text-slate-400 mt-0.5">8대 전문 시리즈(80개 단원) 중 관심 시리즈를 플래너에 배정하세요.</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-slate-700/40 flex justify-end">
                                <button type="button" onclick="window.app && window.app.switchTab('expressions')" class="px-2.5 py-1 rounded-lg border border-slate-600 text-[11px] text-slate-300 hover:bg-white/10 transition-colors cursor-pointer">원어민 LAB 가기</button>
                            </div>
                        </div>
                    `}

                    <!-- 4. 🟩 e-Book 도서관 퀘스트 (e-Book Library) -->
                    ${dailyReport.missions.ebook && dailyReport.missions.ebook.assigned ? `
                        <div class="p-4 rounded-2xl border-2 ${dailyReport.missions.ebook.isCompleted ? 'border-emerald-500/70 bg-emerald-950/40' : 'border-emerald-500/60 bg-emerald-950/40'} shadow-md flex flex-col justify-between transition-all hover:scale-[1.01]">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                                        <span>📖</span> e-Book 도서관
                                    </span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${dailyReport.missions.ebook.isCompleted ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}">
                                        ${dailyReport.missions.ebook.isCompleted ? '✅ 완독' : '⏳ 미완독'}
                                    </span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-white line-clamp-1">${dailyReport.missions.ebook.title}</h5>
                                <p class="text-xs text-slate-300 mt-0.5 line-clamp-1">${dailyReport.missions.ebook.subtitle}</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                                <span class="text-[11px] font-mono text-emerald-200">${dailyReport.missions.ebook.statusText}</span>
                                <button type="button" onclick="window.app && window.app.switchTab('ebook'); if(window.ebookEngine && '${dailyReport.missions.ebook.bookId}') { window.ebookEngine.openReader('${dailyReport.missions.ebook.bookId}'); }" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold text-xs flex items-center gap-1 cursor-pointer shadow-2xs transition-colors">
                                    <span>${dailyReport.missions.ebook.actionText}</span>
                                    <i data-lucide="book-open" class="w-3 h-3"></i>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="p-4 rounded-2xl border border-slate-700/60 bg-slate-800/40 shadow-sm flex flex-col justify-between opacity-75">
                            <div>
                                <div class="flex items-center justify-between mb-2">
                                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-700 text-slate-400">📖 e-Book 도서관</span>
                                    <span class="text-[10px] font-mono text-slate-400">배정 없음</span>
                                </div>
                                <h5 class="font-serif font-bold text-sm text-slate-400">오늘 배정된 e-Book 원서가 없습니다</h5>
                                <p class="text-xs text-slate-400 mt-0.5">22대 시리즈 중 관심 있는 원서를 플래너에 등록하세요.</p>
                            </div>
                            <div class="pt-3 mt-3 border-t border-slate-700/40 flex justify-end">
                                <button type="button" onclick="window.app && window.app.switchTab('ebook')" class="px-2.5 py-1 rounded-lg border border-slate-600 text-[11px] text-slate-300 hover:bg-white/10 transition-colors cursor-pointer">e-Book 서재 가기</button>
                            </div>
                        </div>
                    `}

                </div>
            </div>
        `;

        boardContainer.innerHTML = html;
        if (window.lucide) window.lucide.createIcons();
    }

    renderSelectedDateDetail() {
        const titleEl = document.getElementById('planner-detail-date');
        const container = document.getElementById('planner-date-words-list');
        const restToggleBtn = document.getElementById('btn-toggle-rest-day');
        if (!titleEl || !container) return;

        titleEl.textContent = this.selectedDateStr;
        const isRest = window.storage.isRestDay(this.selectedDateStr);
        if (restToggleBtn) {
            restToggleBtn.textContent = isRest ? '휴식일 해제하기' : '이 날을 휴식일로 지정';
            restToggleBtn.className = `px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                isRest ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold shadow-2xs' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`;
            restToggleBtn.onclick = () => {
                const willBeRest = !isRest;
                window.storage.setRestDay(this.selectedDateStr, willBeRest);
                if (willBeRest) {
                    alert(`🏖️ [${this.selectedDateStr}] 하루가 휴식일로 지정되었습니다!\n\n오늘 배정된 학습 과제와 이후의 전체 진도가 다음 학습 요일로 순연(하루씩 밀림)되었습니다.`);
                } else {
                    alert(`✨ [${this.selectedDateStr}] 휴식일 지정이 해제되었습니다!\n\n밀렸던 모든 학습 일정이 원래대로 안전하게 복구되었습니다.`);
                }
                this.render();
                if (window.app && window.app.renderDashboard) {
                    window.app.renderDashboard();
                }
            };
        }

        const allWordsOnDate = window.storage.getWordsByDate(this.selectedDateStr);
        // [방안 1 핵심] 상단 와이드 데일리 미션 퀘스트 보드 동기화
        this.renderDailyMissionBoard(this.selectedDateStr);
        container.innerHTML = '';

        const extTasksOnDate = (window.storage && typeof window.storage.getTodayExternalTasks === 'function')
            ? window.storage.getTodayExternalTasks(this.selectedDateStr)
            : [];

        // 이 날짜에 포함된 능률 VOCA DAY, 테마 단어장 및 중등 독해 단원 일괄 삭제 바 렌더링
        const dayBatchBar = document.getElementById('planner-day-batch-bar');
        const dayBatchChips = document.getElementById('planner-day-batch-chips');

        // 능률 고난도와 능률 어원편 분리
        const neungryul2025Days = Array.from(new Set(allWordsOnDate.filter(w => w.isNeungryul2025).map(w => w.neungryulDay).filter(Boolean))).sort();
        const neungryulEtymDays = Array.from(new Set(allWordsOnDate.filter(w => w.isNeungryulEtym).map(w => w.neungryulDay).filter(Boolean))).sort();
        
        // 테마 단어장 컬렉션/DAY 중복 제거 목록
        const curatedDaysOnDate = [];
        allWordsOnDate.forEach(w => {
            if (w.isCuratedVoca && w.curatedCollectionId && w.curatedDay) {
                const key = `${w.curatedCollectionId}:${w.curatedDay}`;
                if (!curatedDaysOnDate.some(x => x.key === key)) {
                    curatedDaysOnDate.push({
                        key,
                        colId: w.curatedCollectionId,
                        colTitle: w.curatedCollectionTitle || w.tag,
                        day: w.curatedDay
                    });
                }
            }
        });

        // 독해 단원 중복 제거 목록
        const readingUnitsOnDateMap = {};
        allWordsOnDate.forEach(w => {
            if (w.readingUnitId) {
                readingUnitsOnDateMap[w.readingUnitId] = w.tag ? w.tag.replace(' [어휘]', '') : '중등 내신 독해';
            }
        });
        const readingUnitEntries = Object.entries(readingUnitsOnDateMap);

        if (dayBatchBar && dayBatchChips) {
            if (neungryul2025Days.length > 0 || neungryulEtymDays.length > 0 || readingUnitEntries.length > 0 || curatedDaysOnDate.length > 0 || extTasksOnDate.length > 0) {
                dayBatchBar.classList.remove('hidden');
                
                let chipsHtml = '';
                neungryul2025Days.forEach(d => {
                    chipsHtml += `
                        <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-100/80 hover:bg-red-200 border border-red-300 text-red-800 text-xs font-mono font-bold transition-all cursor-pointer" onclick="window.plannerEngine.deleteNeungryulDayFromPlanner('${d}')">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5 text-red-600"></i>
                            <span>[능률고난도] ${d} 계획 삭제</span>
                        </button>
                    `;
                });

                neungryulEtymDays.forEach(d => {
                    chipsHtml += `
                        <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-mono font-bold transition-all cursor-pointer" onclick="window.plannerEngine.deleteNeungryulEtymDayFromPlanner ? window.plannerEngine.deleteNeungryulEtymDayFromPlanner('${d}') : window.plannerEngine.deleteNeungryulDayFromPlanner('${d}')">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5 text-amber-700"></i>
                            <span>[능률어원편] ${d} 계획 삭제</span>
                        </button>
                    `;
                });

                readingUnitEntries.forEach(([uId, uTitle]) => {
                    chipsHtml += `
                        <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 text-indigo-900 text-xs font-serif font-bold transition-all cursor-pointer" onclick="window.plannerEngine.deleteReadingUnitFromPlanner('${uId}', '${uTitle}')">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5 text-indigo-700"></i>
                            <span>${uTitle} 단원 전체 삭제</span>
                        </button>
                    `;
                });

                curatedDaysOnDate.forEach(item => {
                    chipsHtml += `
                        <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 border border-blue-300 text-blue-900 text-xs font-mono font-bold transition-all cursor-pointer" onclick="window.plannerEngine.deleteCuratedDayFromPlanner('${item.colId}', '${item.day}', '${item.colTitle}')">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5 text-blue-700"></i>
                            <span>${item.colTitle} ${item.day} 삭제</span>
                        </button>
                    `;
                });

                extTasksOnDate.forEach(item => {
                    chipsHtml += `
                        <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-serif font-bold transition-all cursor-pointer" onclick="window.assistantEngine && window.assistantEngine.deleteExternalStudy('${item.studyId}', '${item.title.replace(/'/g, "\\'")}')">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5 text-amber-700"></i>
                            <span>[${item.title}] 전체 삭제</span>
                        </button>
                    `;
                });

                dayBatchChips.innerHTML = chipsHtml;
            } else {
                dayBatchBar.classList.add('hidden');
            }
        }

        // 복수 교재/과제 등록 시 교재별 필터 지원 (교재등록/플랜 동시 노출 문제 해결)
        const bookFilterMap = {};
        allWordsOnDate.forEach(w => {
            let key = 'etc';
            let label = '기타 단어';
            if (w.isGrammarUnit) {
                key = `grammar:${w.grammarLevelCode || 'all'}`;
                label = `문법 클리닉 (${w.tag || '문법'})`;
            } else if (w.isReadingPassage || w.isReadingVocab) {
                key = `reading:${w.readingUnitId || 'r'}`;
                label = w.tag ? w.tag.replace(' [어휘]', '').replace(' [독해]', '') : '내신 독해';
            } else if (w.isEBookTask || w.isEBookVocab) {
                key = `ebook:${w.ebookSeriesId || 'e'}`;
                const ser = (window.EBOOK_SERIES_DATA || []).find(s => s.id === w.ebookSeriesId);
                label = ser ? `e-Book: ${ser.shortName}` : '비문학 원서 e-Book';
            } else if (w.isNeungryul2025) {
                key = 'neungryul2025';
                label = '능률 VOCA 중등 고난도';
            } else if (w.isNeungryulEtym) {
                key = 'neungryul_etym';
                label = '능률 VOCA 어원편';
            } else if (w.curatedCollectionId) {
                key = `curated:${w.curatedCollectionId}`;
                label = w.curatedCollectionTitle || w.tag || '테마 단어장';
            }
            if (!bookFilterMap[key]) {
                bookFilterMap[key] = { key, label, count: 0 };
            }
            bookFilterMap[key].count++;
        });

        const filterKeys = Object.keys(bookFilterMap);
        if (filterKeys.length > 1) {
            this.currentDayBookFilter = this.currentDayBookFilter || 'all';
            if (this.currentDayBookFilter !== 'all' && !bookFilterMap[this.currentDayBookFilter]) {
                this.currentDayBookFilter = 'all';
            }

            const filterBar = document.createElement('div');
            filterBar.className = 'flex flex-wrap items-center gap-1.5 mb-3 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs';
            filterBar.innerHTML = `
                <span class="text-[11px] font-serif font-bold text-slate-500 mr-1 flex items-center gap-1">
                    <i data-lucide="layers" class="w-3.5 h-3.5 text-blue-900"></i> 교재별 필터:
                </span>
                <button type="button" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    this.currentDayBookFilter === 'all' ? 'bg-blue-900 text-white shadow-2xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }" onclick="window.plannerEngine.setDayBookFilter('all')">
                    전체 과제 (${allWordsOnDate.length})
                </button>
                ${filterKeys.map(k => `
                    <button type="button" class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        this.currentDayBookFilter === k ? 'bg-blue-900 text-white shadow-2xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }" onclick="window.plannerEngine.setDayBookFilter('${k}')">
                        ${bookFilterMap[k].label} (${bookFilterMap[k].count})
                    </button>
                `).join('')}
            `;
            container.appendChild(filterBar);
        } else {
            this.currentDayBookFilter = 'all';
        }

        // 필터링 적용된 단어 목록
        const words = (this.currentDayBookFilter && this.currentDayBookFilter !== 'all')
            ? allWordsOnDate.filter(w => {
                if (w.isGrammarUnit && `grammar:${w.grammarLevelCode || 'all'}` === this.currentDayBookFilter) return true;
                if ((w.isReadingPassage || w.isReadingVocab) && `reading:${w.readingUnitId || 'r'}` === this.currentDayBookFilter) return true;
                if ((w.isEBookTask || w.isEBookVocab) && `ebook:${w.ebookSeriesId || 'e'}` === this.currentDayBookFilter) return true;
                if (w.isNeungryul2025 && this.currentDayBookFilter === 'neungryul2025') return true;
                if (w.isNeungryulEtym && this.currentDayBookFilter === 'neungryul_etym') return true;
                if (w.curatedCollectionId && `curated:${w.curatedCollectionId}` === this.currentDayBookFilter) return true;
                return false;
            })
            : allWordsOnDate;

        // 문법 단원, e-Book 원서 및 독해 지문 과제를 상단에 최우선 배치
        words.sort((a, b) => {
            if (a.isGrammarUnit && !b.isGrammarUnit) return -1;
            if (!a.isGrammarUnit && b.isGrammarUnit) return 1;
            if (a.isEBookTask && !b.isEBookTask) return -1;
            if (!a.isEBookTask && b.isEBookTask) return 1;
            if (a.isReadingPassage && !b.isReadingPassage) return -1;
            if (!a.isReadingPassage && b.isReadingPassage) return 1;
            return 0;
        });

        if (words.length === 0 && extTasksOnDate.length === 0) {
            const allPlanWords = (window.storage.words || []).filter(w => !String(w.id || '').startsWith('sample-') && w.planDate);
            const scheduledDates = Array.from(new Set(allPlanWords.map(w => w.planDate))).sort();
            let quickJumpHtml = '';
            if (scheduledDates.length > 0) {
                const nearestDate = scheduledDates.find(d => d >= this.selectedDateStr) || scheduledDates[0];
                const sampleOnNearest = allPlanWords.find(w => w.planDate === nearestDate);
                const planName = sampleOnNearest ? (sampleOnNearest.curatedCollectionTitle || sampleOnNearest.tag || '등록된 학습 계획') : '등록된 학습 계획';
                quickJumpHtml = `
                    <div class="mt-3 p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-left">
                        <div class="text-xs font-serif font-bold text-blue-950 flex items-center justify-between gap-2">
                            <span>📅 현재 등록된 계획: ${planName} (총 ${scheduledDates.length}일 과정)</span>
                        </div>
                        <p class="text-[11px] text-slate-600 mt-1">배정 기간: ${scheduledDates[0]} ~ ${scheduledDates[scheduledDates.length - 1]}</p>
                        <button class="mt-2 w-full py-1.5 px-3 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold transition-all cursor-pointer" onclick="window.plannerEngine.jumpToDate('${nearestDate}')">
                            가장 가까운 배정일 (${nearestDate})로 이동 →
                        </button>
                    </div>
                `;
            }
            container.innerHTML = `
                <div class="py-8 px-4 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-3">
                    <p class="text-sm font-medium text-slate-600">이 날짜(${this.selectedDateStr})에 배정된 학습 과제가 없습니다.</p>
                    <p class="text-xs text-slate-400">상단의 [시중 교재·과제 배정] 또는 [문법 클리닉] 탭에서 학습 일정을 등록해 보세요.</p>
                    <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button type="button" onclick="window.assistantEngine && window.assistantEngine.openExternalStudyModal()" class="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-serif font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer">
                            <i data-lucide="book-marked" class="w-3.5 h-3.5 text-amber-700"></i>
                            <span>📚 교재·원서 배정</span>
                        </button>
                    </div>
                    ${quickJumpHtml}
                </div>
            `;
            return;
        }

        const dayPlan = window.storage.plans[this.selectedDateStr] || {};
        const vocabOnDate = words.filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        const readingOnDate = words.filter(w => w.isReadingPassage);
        const grammarOnDate = words.filter(w => w.isGrammarUnit);
        const isVocabDone = vocabOnDate.length === 0 || vocabOnDate.every(w => (w.flashcardDone && w.quizDone) || w.studyCompleted);
        const isReadingDone = readingOnDate.length === 0 || readingOnDate.every(p => {
            const r = window.storage.readingRecords && window.storage.readingRecords[p.readingPassageId];
            return (r && typeof r.score === 'number') || p.studyCompleted;
        });
        const isGrammarDone = grammarOnDate.length === 0 || grammarOnDate.every(g => {
            const prog = window.grammarClinicEngine && window.grammarClinicEngine.getUnitProgress(g.grammarUnitNo);
            return (prog && prog.completed) || g.studyCompleted;
        });
        const isExtDone = extTasksOnDate.length === 0 || extTasksOnDate.every(t => t.isDone);
        const isDayAllDone = dayPlan.isDone === true || ((vocabOnDate.length > 0 || readingOnDate.length > 0 || grammarOnDate.length > 0 || extTasksOnDate.length > 0) && isVocabDone && isReadingDone && isGrammarDone && isExtDone);

        // 상단 타이틀 갱신
        const listTitleEl = document.getElementById('planner-detail-list-title');
        if (listTitleEl) {
            const parts = [];
            if (grammarOnDate.length > 0) parts.push(`문법 ${grammarOnDate.length}단원`);
            if (extTasksOnDate.length > 0) parts.push(`교재/과제 ${extTasksOnDate.length}건`);
            if (readingOnDate.length > 0) parts.push(`독해 ${readingOnDate.length}편`);
            if (vocabOnDate.length > 0) parts.push(`어휘 ${vocabOnDate.length}개`);
            listTitleEl.textContent = parts.length > 0 ? `배정 과제 (${parts.join(' • ')})` : '배정된 과제 목록';
        }

        // 0. 외부 교재 및 학교 과제 전용 섹션 상단 렌더링
        if (extTasksOnDate.length > 0) {
            const extSection = document.createElement('div');
            extSection.className = 'mb-4 p-3.5 bg-gradient-to-br from-amber-50/70 to-white border border-amber-200 rounded-2xl space-y-2.5 shadow-2xs';
            extSection.innerHTML = `
                <div class="flex items-center justify-between text-xs font-bold text-amber-950 pb-2 border-b border-amber-100">
                    <span class="flex items-center gap-1.5">
                        <i data-lucide="book-marked" class="w-4 h-4 text-amber-700"></i>
                        <span>배정된 시중 교재 &amp; 학교 과제 (${extTasksOnDate.length}건)</span>
                    </span>
                    <button type="button" onclick="window.assistantEngine && window.assistantEngine.openExternalStudyModal()" class="text-[11px] text-amber-800 hover:underline cursor-pointer">
                        + 교재 추가
                    </button>
                </div>
                <div class="space-y-2">
                    ${extTasksOnDate.map(t => `
                        <div class="p-2.5 rounded-xl bg-white border ${t.isDone ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'} flex items-center justify-between gap-3 shadow-2xs">
                            <div class="flex items-center gap-2.5">
                                <span class="text-xl">${t.coverEmoji || '📖'}</span>
                                <div>
                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="px-1.5 py-0.2 rounded ${(t.category === 'novel' || t.category === 'reader') ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-700'} text-[10px] font-mono font-bold">${(t.category === 'novel' || t.category === 'reader') ? '원서 읽기' : (t.category === 'grammar' ? '문법' : (t.category === 'reading' ? '독해' : (t.category === 'sat' ? '수능' : (t.category === 'school_task' ? '내신' : (t.category === 'academy' ? '학원' : '교재')))))}</span>
                                        <span class="font-serif font-bold text-xs text-slate-900 line-clamp-1">${t.title}</span>
                                        ${t.isDone ? '<span class="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">✓ 완료</span>' : ''}
                                    </div>
                                    <div class="text-[11px] font-mono text-indigo-700">
                                        오늘 분량: <span class="font-bold text-indigo-900">${t.tocTitle || t.range}</span> (${t.currentProgress}/${t.totalUnits}${t.unitType})
                                    </div>
                                </div>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button" onclick="window.assistantEngine && window.assistantEngine.toggleTodayTask('${t.studyId}', '${this.selectedDateStr}')" class="px-3 py-1.5 rounded-lg ${t.isDone ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-slate-900 hover:bg-slate-800 text-white'} font-serif font-bold text-xs transition-all cursor-pointer flex items-center gap-1 shrink-0 active:scale-95">
                                    <i data-lucide="${t.isDone ? 'check' : 'circle'}" class="w-3.5 h-3.5"></i>
                                    <span>${t.isDone ? '완료됨' : '완료 체크'}</span>
                                </button>
                                <button type="button" onclick="window.assistantEngine && window.assistantEngine.deleteExternalStudy('${t.studyId}', '${t.title.replace(/'/g, "\\'")}')" class="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer" title="이 교재 전체 삭제">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            container.appendChild(extSection);
        }

        // 하단 문법 클리닉 원클릭 바로가기 버튼 갱신
        const grammarQuickActionEl = document.getElementById('planner-grammar-quick-action');
        if (grammarQuickActionEl) {
            if (grammarOnDate.length > 0) {
                const firstGrammar = grammarOnDate[0];
                const prog = window.grammarClinicEngine ? window.grammarClinicEngine.getUnitProgress(firstGrammar.grammarUnitId || firstGrammar.grammarUnitNo, firstGrammar.grammarLevelCode) : null;
                const isPassed = prog && prog.completed;
                grammarQuickActionEl.classList.remove('hidden');
                grammarQuickActionEl.innerHTML = `
                    <button type="button" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 hover:from-emerald-700 hover:to-teal-700 text-white font-serif font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95" onclick="window.grammarClinicEngine.openClinicModal('${firstGrammar.grammarUnitId || firstGrammar.grammarUnitNo}', '${firstGrammar.grammarLevelCode || ''}'); window.app.switchTab('grammar');">
                        <i data-lucide="sparkle" class="w-4 h-4 text-emerald-300"></i>
                        <span>오늘의 문법 클리닉 도전 [${firstGrammar.word.slice(0, 24)}...] ${isPassed ? '✓ 재도전' : '시작 →'}</span>
                    </button>
                `;
            } else {
                grammarQuickActionEl.classList.add('hidden');
            }
        }

        // 하단 독해 원클릭 바로가기 버튼 갱신
        const readingQuickActionEl = document.getElementById('planner-reading-quick-action');
        if (readingQuickActionEl) {
            if (readingOnDate.length > 0) {
                const firstReading = readingOnDate[0];
                const isPassed = window.storage.readingRecords && window.storage.readingRecords[firstReading.readingPassageId]?.score !== undefined;
                readingQuickActionEl.classList.remove('hidden');
                readingQuickActionEl.innerHTML = `
                    <button class="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 hover:from-indigo-800 hover:to-blue-800 text-white font-serif font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95" onclick="window.readingEngine.selectPassage('${firstReading.readingPassageId}'); window.app.switchTab('reading');">
                        <i data-lucide="graduation-cap" class="w-4 h-4 text-amber-300"></i>
                        <span>오늘의 독해 지문 풀기 [${firstReading.word.slice(0, 20)}...] ${isPassed ? '✓ 재도전' : '시작 →'}</span>
                    </button>
                `;
            } else {
                readingQuickActionEl.classList.add('hidden');
            }
        }

        if (isDayAllDone) {
            const banner = document.createElement('div');
            banner.className = 'mb-3 p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs font-bold text-emerald-950 shadow-2xs';
            banner.innerHTML = `
                <div class="flex items-center gap-2">
                    <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600"></i>
                    <span>🎉 이 날짜의 배정 단어 플래시카드 & 스마트 퀴즈 학습이 모두 완료되었습니다!</span>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-mono text-[10px]">✓ 학습 완료</span>
            `;
            container.appendChild(banner);
        }

        words.forEach(w => {
            const row = document.createElement('div');
            
            // 0. 영문법 클리닉 단원 과제인 경우
            if (w.isGrammarUnit) {
                const prog = window.grammarClinicEngine ? window.grammarClinicEngine.getUnitProgress(w.grammarUnitId || w.grammarUnitNo, w.grammarLevelCode) : null;
                const isDone = (prog && prog.completed) || w.studyCompleted;
                row.className = `p-3.5 ${isDone ? 'bg-emerald-50/70 border-emerald-300' : 'bg-emerald-50/30 border-emerald-200'} border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-emerald-400 transition-all`;
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl ${isDone ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'} flex items-center justify-center shrink-0 border border-emerald-200 shadow-2xs">
                            <i data-lucide="sparkle" class="w-4 h-4"></i>
                        </div>
                        <div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-serif font-bold text-slate-900 text-sm">${w.word}</span>
                                <span class="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">${w.tag || '문법클리닉'}</span>
                                ${isDone ? `
                                    <span class="text-[10px] font-mono bg-emerald-200 text-emerald-950 border border-emerald-400 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                                        <i data-lucide="check" class="w-3 h-3 text-emerald-800"></i> ✓ 완료 (${prog ? '★'.repeat(prog.stars || 1) + ' ' + (prog.score || 5) + '점' : '완료'})
                                    </span>
                                ` : ''}
                            </div>
                            <div class="text-xs text-slate-600 mt-0.5">${w.meaning}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button type="button" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-serif font-bold text-xs flex items-center gap-1 shadow-2xs transition-all cursor-pointer" onclick="window.grammarClinicEngine.openClinicModal('${w.grammarUnitId || w.grammarUnitNo}', '${w.grammarLevelCode || ''}'); window.app.switchTab('grammar');">
                            <span>클리닉 학습하기</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                        <button type="button" class="btn-reschedule-single text-xs text-slate-500 hover:text-emerald-800 hover:bg-white px-2 py-1 rounded transition-colors cursor-pointer" data-id="${w.id}">
                            날짜 변경
                        </button>
                        <button type="button" class="btn-delete-single text-slate-400 hover:text-red-700 p-1 rounded cursor-pointer" data-id="${w.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                `;
            }
            // 1. 중등 내신 독해 지문 과제인 경우
            else if (w.isReadingPassage) {
                row.className = 'p-3 bg-indigo-50/50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-indigo-400 transition-all';
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0 border border-indigo-200">
                            <i data-lucide="graduation-cap" class="w-4 h-4 text-indigo-800"></i>
                        </div>
                        <div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-serif font-bold text-slate-900 text-sm">${w.word}</span>
                                <span class="text-[10px] font-mono bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded font-bold">${w.tag || '중등내신독해'}</span>
                                ${window.storage.readingRecords && window.storage.readingRecords[w.readingPassageId]?.score !== undefined ? `<span class="text-[10px] font-mono bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-bold flex items-center gap-1"><i data-lucide="check" class="w-3 h-3 text-emerald-700"></i> ✓ 시험 완료 (${window.storage.readingRecords[w.readingPassageId].score}점)</span>` : ''}
                            </div>
                            <div class="text-xs text-slate-600 mt-0.5">${w.meaning}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button class="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-1 shadow-2xs transition-all cursor-pointer" onclick="window.readingEngine.selectPassage('${w.readingPassageId}'); window.app.switchTab('reading');">
                            <span>지문 읽기 & 시험 풀기</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                        <button class="btn-reschedule-single text-xs text-slate-500 hover:text-blue-900 hover:bg-white px-2 py-1 rounded transition-colors cursor-pointer" data-id="${w.id}">
                            날짜 변경
                        </button>
                        <button class="btn-delete-single text-slate-400 hover:text-red-700 p-1 rounded cursor-pointer" data-id="${w.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                `;
            }
            // 1.5. 비문학 원서 e-Book 도서 과제인 경우
            else if (w.isEBookTask) {
                const bookProg = window.ebookEngine && window.ebookEngine.readingProgress ? window.ebookEngine.readingProgress[w.ebookBookId] : null;
                const isCompleted = (bookProg && bookProg.completed) || w.studyCompleted;
                row.className = 'p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-amber-400 transition-all';
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <i data-lucide="book-open" class="w-5 h-5"></i>
                        </div>
                        <div>
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-serif font-bold text-slate-900 text-sm">${w.word}</span>
                                <span class="text-[10px] font-mono bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">${w.tag || 'e-Book'}</span>
                                <span class="text-[10px] font-mono bg-blue-100 text-blue-900 px-1.5 py-0.5 rounded font-bold">Level ${w.ebookLevel || 1}</span>
                                ${isCompleted ? `<span class="text-[10px] font-mono bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-bold flex items-center gap-1"><i data-lucide="check" class="w-3 h-3 text-emerald-700"></i> ✓ 완독 완료</span>` : ''}
                            </div>
                            <div class="text-xs text-slate-600 mt-0.5">${w.meaning}</div>
                            <div class="text-[11px] text-amber-800 mt-0.5 font-mono">${w.exampleMeaning || ''}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button type="button" class="px-3.5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer" onclick="if(window.app && window.app.switchTab) window.app.switchTab('ebook'); if(window.ebookEngine) window.ebookEngine.openReader('${w.ebookBookId}');">
                            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                            <span>📖 지금 e-Book 읽기</span>
                        </button>
                        <button class="btn-reschedule-single text-xs text-slate-500 hover:text-amber-900 hover:bg-white px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap" data-id="${w.id}">
                            날짜 변경
                        </button>
                        <button class="btn-delete-single text-slate-400 hover:text-red-700 p-1 rounded cursor-pointer" data-id="${w.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                `;
            } 
            // 2. 일반 영단어 또는 지문 어휘인 경우
            else {
                row.className = 'p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between hover:border-slate-300 transition-all';
                row.innerHTML = `
                    <div class="flex items-center gap-3">
                        <button class="speak-item-btn text-slate-400 hover:text-blue-900" data-word="${w.word}">
                            <i data-lucide="volume-2" class="w-4 h-4"></i>
                        </button>
                        <div>
                            <div class="flex items-center gap-1.5">
                                <span class="font-serif font-bold text-slate-900 text-sm">${w.word}</span>
                                <span class="text-[11px] font-mono text-slate-500">${w.partOfSpeech || 'n.'}</span>
                                ${(w.flashcardDone && w.quizDone) || w.studyCompleted ? '<span class="text-[10px] font-mono bg-emerald-100 text-emerald-900 border border-emerald-200 px-1.5 py-0.2 rounded font-bold flex items-center gap-0.5"><i data-lucide="check" class="w-3 h-3 text-emerald-700"></i> ✓ 마스터</span>' : (w.flashcardDone ? '<span class="text-[10px] font-mono bg-blue-100 text-blue-900 border border-blue-200 px-1.5 py-0.2 rounded font-bold">플래시카드완료</span>' : '')}
                                ${w.neungryulDay ? `<span class="text-[10px] font-mono bg-blue-100 text-blue-900 px-1.5 py-0.2 rounded font-bold">${w.neungryulDay} #${w.neungryulNum || ''}</span>` : ''}
                                ${w.isCuratedVoca ? `<span class="text-[10px] font-mono bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-bold">${w.curatedCollectionTitle || w.tag} ${w.curatedDay} #${w.curatedNum || ''}</span>` : ''}
                                ${w.wordsPerDay ? `<span class="text-[10px] font-mono bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.2 rounded font-semibold">하루 ${w.wordsPerDay}단어 코스</span>` : ''}
                                ${w.isReadingVocab ? `<span class="text-[10px] font-mono bg-indigo-50 text-indigo-800 px-1.5 py-0.2 rounded font-bold">${w.tag}</span>` : ''}
                            </div>
                            <div class="text-xs text-slate-600">${w.meaning}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button class="btn-reschedule-single text-xs text-blue-900 hover:bg-blue-50 px-2 py-1 rounded transition-colors cursor-pointer" data-id="${w.id}">
                            날짜 변경
                        </button>
                        <button class="btn-delete-single text-slate-400 hover:text-red-700 p-1 rounded cursor-pointer" data-id="${w.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                `;
            }
            container.appendChild(row);
        });

        // 음성 및 편집 바인딩
        container.querySelectorAll('.speak-item-btn').forEach(btn => {
            btn.onclick = () => window.tts && window.tts.speak(btn.dataset.word);
        });

        container.querySelectorAll('.btn-reschedule-single').forEach(btn => {
            btn.onclick = () => this.promptReschedule([btn.dataset.id]);
        });

        container.querySelectorAll('.btn-delete-single').forEach(btn => {
            btn.onclick = () => {
                if (confirm('이 단어를 삭제하시겠습니까?')) {
                    window.storage.deleteWord(btn.dataset.id);
                    this.render();
                }
            };
        });

        if (window.lucide) window.lucide.createIcons();
    }

    renderOverviewStats() {
        const stats = window.storage.getStatistics();
        const totalWords = stats.total;
        const dailyTarget = window.storage.settings.dailyTarget || 15;
        const todayItems = window.storage.getWordsByDate(window.storage.getTodayDateString());
        const todayVocab = todayItems.filter(w => !w.isReadingPassage);
        const todayPassages = todayItems.filter(w => w.isReadingPassage);
        const extTasks = (window.storage && typeof window.storage.getTodayExternalTasks === 'function')
            ? window.storage.getTodayExternalTasks(window.storage.getTodayDateString())
            : [];

        const vocabCompleted = todayVocab.filter(w => (w.flashcardDone && w.quizDone) || w.studyCompleted).length;
        const passagesCompleted = todayPassages.filter(p => {
            const r = window.storage.readingRecords && window.storage.readingRecords[p.readingPassageId];
            return (r && typeof r.score === 'number') || p.studyCompleted;
        }).length;
        const extCompleted = extTasks.filter(t => t.isDone).length;

        const totalTasks = todayVocab.length + (todayPassages.length * 5) + (extTasks.length * 5);
        const totalCompleted = vocabCompleted + (passagesCompleted * 5) + (extCompleted * 5);
        const targetDenominator = Math.max(dailyTarget, totalTasks);
        const progressPercent = targetDenominator > 0 ? Math.min(100, Math.round((totalCompleted / targetDenominator) * 100)) : 0;

        const todayProgEl = document.getElementById("planner-today-progress-bar");
        const todayTextEl = document.getElementById("planner-today-progress-text");
        if (todayProgEl) todayProgEl.style.width = `${progressPercent}%`;
        if (todayTextEl) {
            const parts = [];
            if (extTasks.length > 0) parts.push(`교재 ${extCompleted}/${extTasks.length}건`);
            if (todayPassages.length > 0) parts.push(`독해 ${passagesCompleted}/${todayPassages.length}편`);
            if (todayVocab.length > 0) parts.push(`단어 ${vocabCompleted}/${todayVocab.length}개`);

            if (parts.length > 0) {
                todayTextEl.textContent = `${parts.join(' • ')} 완료 (${progressPercent}%)`;
            } else {
                todayTextEl.textContent = `${vocabCompleted} / ${dailyTarget} 단어 마스터 (${progressPercent}%)`;
            }
        }
    }

    /**
     * 플래너 내 독해 단원 계획 배정 모달 오픈
     */
    openReadingPlanModal() {
        if (window.app && window.app.openReadingBatchPlanModal) {
            const currentUnit = window.readingEngine ? window.readingEngine.getCurrentUnit() : null;
            window.app.openReadingBatchPlanModal(currentUnit, true);
        } else {
            if (window.app) window.app.switchTab('reading');
        }
    }

    jumpToDate(dateStr) {
        if (!dateStr) return;
        this.selectedDateStr = dateStr;
        const [y, m] = dateStr.split('-').map(Number);
        if (y && m) {
            this.currentYear = y;
            this.currentMonth = m - 1;
        }
        this.render();
    }

    startFlashcardsForSelectedDate() {
        const targetDate = this.selectedDateStr || window.storage.getTodayDateString();
        const dateWords = window.storage.getWordsByDate(targetDate).filter(w => !w.isReadingPassage);
        if (window.app && window.app.switchTab) {
            window.app.switchTab('flashcards');
        }
        if (window.flashcardEngine) {
            if (dateWords.length > 0) {
                window.flashcardEngine.loadDeck('today', dateWords, true);
            } else {
                window.flashcardEngine.loadDeck('today', null, true);
            }
        }
    }

    /**
     * 선택 날짜의 전체 단어 일괄 날짜 이동 (Reschedule All)
     */
    rescheduleCurrentDateWords() {
        const words = window.storage.getWordsByDate(this.selectedDateStr);
        if (words.length === 0) {
            alert('이동할 단어가 없습니다.');
            return;
        }
        this.promptReschedule(words.map(w => w.id));
    }

    promptReschedule(wordIds) {
        const targetDate = prompt('단어를 이동할 날짜를 입력하세요 (예: 2026-10-25):', window.storage.addDays(this.selectedDateStr, 1));
        if (targetDate && /^\d{4}-\d{2}-\d{2}$/.test(targetDate.trim())) {
            const moved = window.storage.moveWordsToDate(wordIds, targetDate.trim());
            alert(`${moved}개의 단어가 [${targetDate.trim()}] 일정으로 성공적으로 이동되었습니다.`);
            this.selectedDateStr = targetDate.trim();
            this.render();
            if (window.ocrEngine && window.ocrEngine.renderNeungryulVocaSection) {
                window.ocrEngine.renderNeungryulVocaSection();
            }
        } else if (targetDate) {
            alert('올바른 날짜 형식 (YYYY-MM-DD)으로 입력해 주세요.');
        }
    }

    /**
     * 선택 날짜의 전체 단어 일괄 삭제
     */
    deleteCurrentDateWords() {
        const words = window.storage.getWordsByDate(this.selectedDateStr);
        if (words.length === 0) {
            alert('삭제할 단어가 없습니다.');
            return;
        }

        if (!confirm(`[${this.selectedDateStr}]에 배정된 총 ${words.length}개 단어의 학습 계획을 모두 삭제하시겠습니까?`)) {
            return;
        }

        words.forEach(w => window.storage.deleteWord(w.id));
        this.render();

        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        if (window.ocrEngine && window.ocrEngine.renderNeungryulVocaSection) {
            window.ocrEngine.renderNeungryulVocaSection();
        }

        alert(`🗑️ [${this.selectedDateStr}]의 모든 학습 계획이 삭제되었습니다.`);
    }

    /**
     * 플래너에서 특정 능률 VOCA DAY 계획 한꺼번에 삭제
     */
    setDayBookFilter(filterKey) {
        this.currentDayBookFilter = filterKey;
        this.renderSelectedDateDetail();
    }

    deleteNeungryulDayFromPlanner(dayStr) {
        if (!confirm(`[능률고난도 ${dayStr}] 배정 계획을 삭제하시겠습니까?\n해당 DAY의 모든 배정 단어가 계획표에서 한꺼번에 삭제됩니다.`)) {
            return;
        }

        const deleted = window.storage.deleteNeungryulByDay(dayStr);
        this.render();

        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        if (window.ocrEngine && window.ocrEngine.renderNeungryulVocaSection) {
            window.ocrEngine.renderNeungryulVocaSection();
        }

        alert(`🗑️ [능률고난도 ${dayStr}] 총 ${deleted}단어의 학습 계획이 한꺼번에 삭제되었습니다.`);
    }

    deleteNeungryulEtymDayFromPlanner(dayStr) {
        if (!confirm(`[능률어원편 ${dayStr}] 배정 계획을 삭제하시겠습니까?\n해당 DAY의 모든 배정 단어가 계획표에서 한꺼번에 삭제됩니다.`)) {
            return;
        }

        const deleted = window.storage.deleteNeungryulEtymByDay ? window.storage.deleteNeungryulEtymByDay(dayStr) : 0;
        this.render();

        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        if (window.ocrEngine && window.ocrEngine.renderNeungryulVocaSection) {
            window.ocrEngine.renderNeungryulVocaSection();
        }

        alert(`🗑️ [능률어원편 ${dayStr}] 총 ${deleted}단어의 학습 계획이 한꺼번에 삭제되었습니다.`);
    }

    /**
     * 플래너에서 중등 내신 독해 단원 계획 일괄 삭제
     */
    /**
     * 플래너에서 테마 단어장 특정 DAY 계획 삭제
     */
    deleteCuratedDayFromPlanner(colId, dayStr, colTitle) {
        if (!confirm(`[${colTitle} ${dayStr}] 계획을 삭제하시겠습니까?\n해당 DAY의 모든 배정 단어가 계획표에서 삭제됩니다.`)) {
            return;
        }

        const deleted = window.storage.deleteCuratedByDay(colId, dayStr);
        this.render();

        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        if (window.ocrEngine && window.ocrEngine.renderNeungryulVocaSection) {
            window.ocrEngine.renderNeungryulVocaSection();
        }

        alert(`🗑️ [${colTitle} ${dayStr}] 총 ${deleted}단어의 학습 계획이 삭제되었습니다.`);
    }

    deleteReadingUnitFromPlanner(unitId, unitTitle) {
        if (!confirm(`[${unitTitle}] 단원의 모든 학습 과제를 계획표에서 일괄 삭제하시겠습니까?`)) {
            return;
        }

        const deleted = window.storage.deleteReadingUnit(unitId);
        this.render();

        if (window.readingEngine) {
            window.readingEngine.renderUnitBanner();
        }
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }

        alert(`🗑️ [${unitTitle}] 관련 학습 과제 총 ${deleted}건이 계획표에서 삭제되었습니다.`);
    }

    /**
     * 비문학 원서 e-Book 시리즈 플래너 배정 일정 일괄 삭제
     */
    deleteEBookSeriesFromPlanner(seriesId, seriesTitle) {
        if (!confirm(`[${seriesTitle}] 비문학 원서 e-Book 시리즈의 모든 배정 일정을 계획표에서 삭제하시겠습니까?`)) {
            return;
        }

        const deleted = window.storage && typeof window.storage.deleteEBookSeries === 'function'
            ? window.storage.deleteEBookSeries(seriesId)
            : 0;

        this.render();

        if (window.ebookEngine && typeof window.ebookEngine.renderLibrary === 'function') {
            window.ebookEngine.renderLibrary();
        }
        if (window.app && typeof window.app.renderDashboard === 'function') {
            window.app.renderDashboard();
        }

        alert(`🗑️ [${seriesTitle}] 시리즈 과제 총 ${deleted}건이 계획표에서 삭제되었습니다.`);
    }

    deleteGrammarUnitFromPlanner(unitRef, title = '', levelCode = null) {
        if (!confirm(`[${title || '문법 단원'}]의 플래너 배정 일정을 삭제하시겠습니까?`)) {
            return;
        }
        const deleted = window.storage ? window.storage.deleteGrammarUnit(unitRef, levelCode) : 0;
        this.render();
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        alert(`🗑️ [${title || '문법 단원'}] 문법 계획이 플래너에서 삭제되었습니다.`);
    }

    deleteAllGrammarUnitsFromPlanner() {
        if (!confirm('등록된 문법 클리닉 모든 단원의 플래너 배정 일정을 전체 삭제하시겠습니까?')) {
            return;
        }
        const deleted = window.storage ? window.storage.deleteAllGrammarUnits() : 0;
        this.render();
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
        alert(`🗑️ 등록된 문법 클리닉 과제 총 ${deleted}건이 플래너에서 삭제되었습니다.`);
    }

    deleteExternalStudyFromPlanner(studyId, title) {
        if (window.assistantEngine && typeof window.assistantEngine.deleteExternalStudy === 'function') {
            window.assistantEngine.deleteExternalStudy(studyId, title);
        } else if (window.storage) {
            const bookTitle = title || '선택한 교재/과제';
            if (!confirm(`[${bookTitle}] 학습 계획 및 모든 배정 일정을 전체 삭제하시겠습니까?\n삭제된 일정은 복구할 수 없습니다.`)) {
                return;
            }
            window.storage.deleteExternalStudy(studyId);
            this.render();
            if (window.app && window.app.renderDashboard) {
                window.app.renderDashboard();
            }
            alert(`🗑️ [${bookTitle}] 학습 계획이 전체 삭제되었습니다.`);
        }
    }

    /**
     * 요구사항 2: 학습 플래너 내 학습 이력 모달 제어
     */
    /**
     * 플래너 내 단어장 계획 수정 및 일일 학습 단어 수 재배정
     */
    openVocaReplanModal() {
        const words = window.storage ? window.storage.words : [];
        let bookInfo = null;

        if (window.ocrEngine) {
            bookInfo = window.ocrEngine.getCurrentBookInfo();
        }

        // 플래너에 등록된 단어가 있는 단어장 자동 탐색
        if (!bookInfo || !bookInfo.dataPool || bookInfo.dataPool.length === 0) {
            const curatedWord = words.find(w => w.curatedCollectionId);
            if (curatedWord && window.ocrEngine) {
                window.ocrEngine.selectVocaBook(curatedWord.curatedCollectionId);
                bookInfo = window.ocrEngine.getCurrentBookInfo();
            } else if (words.some(w => w.isNeungryul2025) && window.ocrEngine) {
                window.ocrEngine.selectVocaBook('neungryul2025');
                bookInfo = window.ocrEngine.getCurrentBookInfo();
            } else if (words.some(w => w.isNeungryulEtym2025) && window.ocrEngine) {
                window.ocrEngine.selectVocaBook('neungryul_etym_2025');
                bookInfo = window.ocrEngine.getCurrentBookInfo();
            }
        }

        if (window.app && window.app.openVocaBatchPlanModal) {
            window.app.openVocaBatchPlanModal(bookInfo);
        } else {
            alert('계획 배정 모달을 열 수 없습니다. 교재 등록 탭에서 단어장을 먼저 확인해 주세요.');
        }
    }

    openLearningHistoryModal() {
        const modal = document.getElementById('modal-learning-history');
        if (!modal) return;
        modal.classList.remove('hidden');
        this.currentHistoryFilter = 'all';
        this.renderLearningHistoryModal();
    }

    closeLearningHistoryModal() {
        const modal = document.getElementById('modal-learning-history');
        if (modal) modal.classList.add('hidden');
    }

    filterLearningHistory(filterType) {
        this.currentHistoryFilter = filterType;
        document.querySelectorAll('.hist-filter-btn').forEach(btn => {
            btn.classList.toggle('active-subtab', btn.dataset.filter === filterType);
        });
        this.renderLearningHistoryModal();
    }

    renderLearningHistoryModal() {
        const listEl = document.getElementById('learning-history-list');
        const wordsStatEl = document.getElementById('hist-stat-words');
        const grammarStatEl = document.getElementById('hist-stat-grammar');
        const nativeStatEl = document.getElementById('hist-stat-native');
        const ebookStatEl = document.getElementById('hist-stat-ebook');
        const scrambleStatEl = document.getElementById('hist-stat-scramble');
        const accStatEl = document.getElementById('hist-stat-acc');

        if (!listEl) return;

        // 6대 KPI 통계 산출
        const stats = window.storage && typeof window.storage.getAllFeatureStats === 'function'
            ? window.storage.getAllFeatureStats()
            : { masteredWords: 0, grammarCompleted: 0, nativeCompleted: 0, ebookCompleted: 0, scrambleCompleted: 0, avgScore: 100 };

        if (wordsStatEl) wordsStatEl.textContent = stats.masteredWords;
        if (grammarStatEl) grammarStatEl.textContent = stats.grammarCompleted;
        if (nativeStatEl) nativeStatEl.textContent = stats.nativeCompleted;
        if (ebookStatEl) ebookStatEl.textContent = stats.ebookCompleted;
        if (scrambleStatEl) scrambleStatEl.textContent = stats.scrambleCompleted;
        if (accStatEl) accStatEl.textContent = `${stats.avgScore}%`;

        // 필터링된 로그 목록
        const filterType = this.currentHistoryFilter || 'all';
        const logs = window.storage.getHistoryLogs(filterType);

        if (logs.length === 0) {
            listEl.innerHTML = `
                <div class="py-12 text-center text-slate-400 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                    <i data-lucide="inbox" class="w-10 h-10 mx-auto text-slate-300 mb-2"></i>
                    <p class="font-serif font-bold text-slate-700 text-sm">해당 분류에 기록된 학습 이력이 아직 없습니다.</p>
                    <p class="text-xs text-slate-400 mt-1">단어장, 퀴즈, 문법 클리닉, 원어민 표현, e-Book 원서 등을 학습하면 자동으로 누적됩니다.</p>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        listEl.innerHTML = logs.map(item => {
            let typeBadge = '';
            let iconName = 'book-open';
            let jumpTab = item.actionTab || 'flashcards';

            if (item.type === 'flashcard') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">플래시카드</span>';
                iconName = 'layers';
                jumpTab = 'flashcards';
            } else if (item.type === 'quiz') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">스마트 퀴즈</span>';
                iconName = 'check-square';
                jumpTab = 'quiz';
            } else if (item.type === 'grammar') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">문법 클리닉</span>';
                iconName = 'bookmark';
                jumpTab = 'grammar';
            } else if (item.type === 'native') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">원어민 표현</span>';
                iconName = 'sparkles';
                jumpTab = 'expressions';
            } else if (item.type === 'ebook') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-900 border border-teal-200">e-Book 원서</span>';
                iconName = 'book';
                jumpTab = 'ebook';
            } else if (item.type === 'reading') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">내신 독해</span>';
                iconName = 'graduation-cap';
                jumpTab = 'reading';
            } else if (item.type === 'scramble') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-200">서술형 영작</span>';
                iconName = 'align-left';
                jumpTab = 'reading';
            } else if (item.type === 'wrong') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-900 border border-red-200">오답 클리닉</span>';
                iconName = 'alert-triangle';
                jumpTab = 'review';
            } else if (item.type === 'exam') {
                typeBadge = '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-900 border border-sky-200">실전 모의고사</span>';
                iconName = 'file-text';
                jumpTab = 'reading';
            }

            let scoreBadge = '';
            if (typeof item.accuracy === 'number') {
                scoreBadge = `<span class="text-xs font-mono font-bold ${item.accuracy >= 80 ? 'text-emerald-700' : 'text-blue-900'}">${item.accuracy}% 달성</span>`;
            } else if (item.score !== null) {
                scoreBadge = `<span class="text-xs font-mono font-bold text-blue-900">${item.score}점</span>`;
            }

            return `
                <div class="p-3.5 bg-white border border-slate-200 hover:border-blue-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:shadow-xs transition-all">
                    <div class="flex items-start gap-3">
                        <div class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                            <i data-lucide="${iconName}" class="w-4 h-4 text-blue-900"></i>
                        </div>
                        <div>
                            <div class="flex flex-wrap items-center gap-2">
                                ${typeBadge}
                                <span class="font-serif font-bold text-slate-900 text-sm">${item.title}</span>
                            </div>
                            <p class="text-xs text-slate-600 mt-1">${item.detail}</p>
                        </div>
                    </div>
                    <div class="flex sm:flex-col items-center sm:items-end justify-between shrink-0 text-right gap-1.5 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                        <div class="flex items-center gap-2 sm:justify-end">
                            <span class="text-[11px] font-mono text-slate-400">${item.date} ${item.timeStr || ''}</span>
                            ${scoreBadge}
                        </div>
                        <button type="button" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-900 text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1" onclick="window.plannerEngine.closeLearningHistoryModal(); window.switchTab('${jumpTab}');">
                            <span>바로가기</span>
                            <i data-lucide="chevron-right" class="w-3 h-3"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
    }
}

// 전역 인스턴스
window.plannerEngine = new PlannerEngine();