/**
 * Veritas English - 주간·월간 학습 성취 리포트 & A4 공식 성적표 엔진 (StudyReportEngine)
 * 순수 SVG 일자별 학습량·정확도 추이 차트, 5대 영역 밸런스 레이더 차트, 약점 정밀 진단 및 원클릭 A4 PDF 출력
 */

class StudyReportEngine {
    constructor() {
        this.period = 'weekly'; // 'weekly' (7일) | 'monthly' (30일)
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

    formatLocalDate(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    /**
     * 주간(7일) 또는 월간(30일) 학습 지표 전수 집계
     */
    computeMetrics(period = 'weekly') {
        const daysCount = period === 'monthly' ? 30 : 7;
        const today = new Date();
        const dateList = [];
        const dayMap = {};

        for (let i = daysCount - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const key = this.formatLocalDate(d);
            dateList.push(key);
            dayMap[key] = {
                date: key,
                label: `${d.getMonth() + 1}/${d.getDate()}`,
                wordsCount: 0,
                sessions: 0,
                accuracies: [],
                expGained: 0
            };
        }

        const startDate = dateList[0];
        const endDate = dateList[dateList.length - 1];
        const storage = window.storage || {};
        const words = Array.isArray(storage.words) ? storage.words : [];
        const history = Array.isArray(storage.history) ? storage.history : [];
        const profile = storage.userProfile || {};
        const expHistory = Array.isArray(profile.expHistory) ? profile.expHistory : [];
        const wrongAnswers = Array.isArray(storage.wrongAnswers) ? storage.wrongAnswers : [];

        // 1. 기간 내 단어 복습/완료 집계
        let periodWordsTotal = 0;
        words.forEach(w => {
            if (w.isReadingPassage || w.isGrammarUnit || w.isEBookTask) return;
            const revDate = w.lastReviewed ? String(w.lastReviewed).slice(0, 10) : '';
            const compDate = w.completedAt ? String(w.completedAt).slice(0, 10) : '';
            const hitDate = (revDate && dayMap[revDate]) ? revDate : ((compDate && dayMap[compDate]) ? compDate : '');
            if (hitDate) {
                dayMap[hitDate].wordsCount += 1;
                periodWordsTotal += 1;
            }
        });

        // 2. 기간 내 학습 이력(History) 및 5대 영역 활동 집계
        const areaCounts = {
            voca: 0,     // 플래시카드 · 스마트 퀴즈
            speaking: 0, // 원어민 표현 · 섀도잉
            reading: 0,  // 내신 독해 · e-Book
            grammar: 0,  // 문법 클리닉
            clinic: 0    // 서술형 · 오답 극복 · 모의고사
        };

        const allAccuracies = [];
        history.forEach(h => {
            const rawDate = h.date || (h.timestamp ? String(h.timestamp).slice(0, 10) : '');
            if (!rawDate || !dayMap[rawDate]) return;

            dayMap[rawDate].sessions += 1;
            const wc = Number(h.wordCount || h.questionCount || 0);
            if (wc > 0 && dayMap[rawDate].wordsCount === 0) {
                dayMap[rawDate].wordsCount += wc;
            }

            if (typeof h.accuracy === 'number' && !isNaN(h.accuracy)) {
                dayMap[rawDate].accuracies.push(h.accuracy);
                allAccuracies.push(h.accuracy);
            }

            const t = String(h.type || '').toLowerCase();
            if (t === 'flashcard' || t === 'quiz' || t === 'review' || t === 'wordrush') {
                areaCounts.voca += Math.max(1, Math.round(wc / 5) || 1);
            } else if (t === 'native' || t === 'shadowing' || t === 'speaking') {
                areaCounts.speaking += 2;
            } else if (t === 'reading' || t === 'ebook') {
                areaCounts.reading += 2;
            } else if (t === 'grammar') {
                areaCounts.grammar += 2;
            } else if (t === 'wrong' || t === 'scramble' || t === 'exam') {
                areaCounts.clinic += 2;
            } else {
                areaCounts.voca += 1;
            }
        });

        // 3. 기간 내 EXP 획득 집계
        let periodExp = 0;
        expHistory.forEach(item => {
            const dStr = item.timestamp ? String(item.timestamp).slice(0, 10) : '';
            if (dStr && dayMap[dStr]) {
                const amt = Number(item.amount) || 0;
                dayMap[dStr].expGained += amt;
                periodExp += amt;
            }
        });

        // 4. 활동 일수 & 평균 정답률
        const dailySeries = dateList.map(k => {
            const row = dayMap[k];
            const avgAcc = row.accuracies.length > 0
                ? Math.round(row.accuracies.reduce((a, b) => a + b, 0) / row.accuracies.length)
                : null;
            return {
                ...row,
                activityScore: row.wordsCount + row.sessions * 3,
                avgAccuracy: avgAcc
            };
        });

        const activeDays = dailySeries.filter(d => d.wordsCount > 0 || d.sessions > 0 || d.expGained > 0).length;
        const avgAccuracy = allAccuracies.length > 0
            ? Math.round(allAccuracies.reduce((a, b) => a + b, 0) / allAccuracies.length)
            : 0;

        // 5. 5대 영역 밸런스 점수 (0 ~ 100 정규화)
        const targetFactor = period === 'monthly' ? 18 : 6;
        const balance = {
            voca: Math.min(100, Math.round(((areaCounts.voca + Math.round(periodWordsTotal / 10)) / targetFactor) * 100)),
            speaking: Math.min(100, Math.round((areaCounts.speaking / Math.max(3, Math.round(targetFactor * 0.6))) * 100)),
            reading: Math.min(100, Math.round((areaCounts.reading / Math.max(3, Math.round(targetFactor * 0.6))) * 100)),
            grammar: Math.min(100, Math.round((areaCounts.grammar / Math.max(3, Math.round(targetFactor * 0.6))) * 100)),
            clinic: Math.min(100, Math.round(((areaCounts.clinic + (profile.resolvedWeakWordsCount || 0) * 0.5) / Math.max(3, Math.round(targetFactor * 0.6))) * 100))
        };

        // 6. 취약 단어 TOP 5 & 취약 유형 진단
        const weakWords = (typeof storage.getWeakWords === 'function') ? storage.getWeakWords() : [];
        const topWeakWords = weakWords.slice(0, 5);
        const resolvedWeakCount = (profile.resolvedWeakWordsCount || 0) + wrongAnswers.filter(w => w.isResolved).length;

        const weakReasonCounts = { meaning: 0, spelling: 0, listening: 0, cloze: 0, flashcard: 0 };
        weakWords.forEach(w => {
            const r = String(w.weakReason || '');
            if (r.includes('스펠링')) weakReasonCounts.spelling++;
            else if (r.includes('리스닝')) weakReasonCounts.listening++;
            else if (r.includes('문맥')) weakReasonCounts.cloze++;
            else if (r.includes('플래시카드')) weakReasonCounts.flashcard++;
            else weakReasonCounts.meaning++;
        });

        // 7. 종합 학업 성취 등급 산출
        const attendanceRatio = activeDays / daysCount;
        const compositeScore = Math.round(
            Math.min(100, attendanceRatio * 100) * 0.4 +
            (avgAccuracy || (periodWordsTotal > 0 ? 80 : 0)) * 0.35 +
            Math.min(100, (periodWordsTotal / (period === 'monthly' ? 200 : 50)) * 100) * 0.25
        );

        let grade = 'B';
        let gradeTitle = '성실한 성장 학도 (Steady Scholar)';
        if (compositeScore >= 85) { grade = 'A+'; gradeTitle = '최우수 영재 학도 (Summa Cum Laude)'; }
        else if (compositeScore >= 70) { grade = 'A'; gradeTitle = '우수 정진 학도 (Magna Cum Laude)'; }
        else if (compositeScore >= 50) { grade = 'B+'; gradeTitle = '도약 중인 탐구자 (Rising Scholar)'; }
        else if (compositeScore < 20) { grade = 'START'; gradeTitle = '새로운 도약 시작 (New Chapter)'; }

        // 8. 데이터 기반 맞춤 처방전 3가지 생성
        const prescriptions = [];
        if (weakWords.length >= 3) {
            prescriptions.push({
                icon: '🎯',
                title: `취약 단어 ${weakWords.length}개 집중 클리닉 권장`,
                desc: '누적 오답 단어를 취약 단어장 탭에서 2단계 스펠링 퀴즈와 A4 취약 시험지로 1회 복습하면 정답률이 크게 오릅니다.',
                actionLabel: '취약 단어장 이동 →',
                actionCode: "window.studyReportEngine.close(); window.app && window.app.switchTab('wrong');"
            });
        }
        if (balance.speaking < 50) {
            prescriptions.push({
                icon: '🎙️',
                title: '원어민 실전 스피킹·섀도잉 비중 확대',
                desc: '읽기/암기 대비 입으로 말하는 섀도잉 훈련이 부족합니다. 원어민 미디어 스피킹 Lab에서 하루 1장면 섀도잉에 도전해 보세요.',
                actionLabel: '원어민 스피킹 Lab →',
                actionCode: "window.studyReportEngine.close(); window.app && window.app.switchTab('expressions');"
            });
        }
        if (attendanceRatio < 0.7) {
            prescriptions.push({
                icon: '🔥',
                title: '매일 10분 연속 출석 스트릭 습관 만들기',
                desc: `현재 ${daysCount}일 중 ${activeDays}일 학습했습니다. 하루 10단어라도 매일 잔디를 심어 7일·14일 연속 스트릭 배지를 획득해 보세요!`,
                actionLabel: '플래시카드 시작 →',
                actionCode: "window.studyReportEngine.close(); window.app && window.app.switchTab('flashcards');"
            });
        }
        if (prescriptions.length === 0) {
            prescriptions.push({
                icon: '🏆',
                title: '완벽한 학습 밸런스 유지 중!',
                desc: '출석률, 어휘 정확도, 약점 관리가 모두 최상위 수준입니다. 원어민 미디어 스피킹과 상위 레벨 테마 특강으로 실력을 확장해 보세요.',
                actionLabel: '테마 특강 보러가기 →',
                actionCode: "window.studyReportEngine.close(); window.app && window.app.switchTab('planner');"
            });
        }

        const levelInfo = typeof storage.getCurrentLevel === 'function' ? storage.getCurrentLevel() : { level: 1, progressPercent: 0 };
        const tierInfo = typeof storage.getCurrentTier === 'function' ? storage.getCurrentTier() : { name: 'Bronze Scholar', icon: '🌱' };
        const activeUser = typeof storage.getActiveUser === 'function' ? storage.getActiveUser() : { name: '베리타스 학도' };

        return {
            period,
            daysCount,
            startDate,
            endDate,
            studentName: (activeUser && (activeUser.username || activeUser.name) && String(activeUser.username || activeUser.name).trim()) ? (activeUser.username || activeUser.name) : '베리타스 장학생',
            levelInfo,
            tierInfo,
            streak: Math.max(profile.streak || 1, profile.heatmapStreak || 0),
            maxStreak: Math.max(profile.maxStreak || 1, profile.streak || 1),
            periodWordsTotal,
            periodExp,
            totalExp: profile.exp || 0,
            activeDays,
            avgAccuracy,
            dailySeries,
            balance,
            weakWordsCount: weakWords.length,
            topWeakWords,
            resolvedWeakCount,
            weakReasonCounts,
            grade,
            gradeTitle,
            compositeScore,
            prescriptions
        };
    }

    /**
     * 순수 SVG 1: 일자별 학습량 & 정확도 추이 복합 차트
     */
    renderDailyTrendSvg(dailySeries) {
        const W = 440;
        const H = 175;
        const padL = 32;
        const padR = 16;
        const padT = 18;
        const padB = 28;
        const chartW = W - padL - padR;
        const chartH = H - padT - padB;

        const maxVal = Math.max(10, ...dailySeries.map(d => d.activityScore));
        const n = dailySeries.length;
        const stepX = chartW / Math.max(1, n);
        const barW = Math.max(4, Math.min(26, stepX * 0.58));

        // Y축 기준선 3개
        const gridLines = [0, 0.5, 1].map(ratio => {
            const y = padT + chartH * (1 - ratio);
            const labelVal = Math.round(maxVal * ratio);
            return `
                <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3,3" stroke-width="1" />
                <text x="${padL - 5}" y="${y + 3}" text-anchor="end" font-size="8.5" fill="#94a3b8" font-family="monospace">${labelVal}</text>
            `;
        }).join('');

        // 막대 그래프
        const bars = dailySeries.map((d, i) => {
            const cx = padL + i * stepX + stepX / 2;
            const barH = Math.max(d.activityScore > 0 ? 4 : 0, (d.activityScore / maxVal) * chartH);
            const y = padT + chartH - barH;
            const showLabel = n <= 7 || i === 0 || i === n - 1 || i % 5 === 0;
            return `
                <rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${barH}" rx="3" fill="${d.activityScore > 0 ? '#1e3a8a' : '#e2e8f0'}" opacity="0.88">
                    <title>${d.date}: 학습량 ${d.wordsCount}단어, 세션 ${d.sessions}회</title>
                </rect>
                ${showLabel ? `<text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="8.5" fill="#64748b" font-family="monospace">${d.label}</text>` : ''}
            `;
        }).join('');

        // 정답률 추세선 (있는 날짜만 연결)
        const accPoints = [];
        dailySeries.forEach((d, i) => {
            if (d.avgAccuracy !== null) {
                const cx = padL + i * stepX + stepX / 2;
                const cy = padT + chartH * (1 - d.avgAccuracy / 100);
                accPoints.push({ x: cx, y: cy, acc: d.avgAccuracy, date: d.date });
            }
        });

        const polyline = accPoints.length >= 2
            ? `<polyline fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${accPoints.map(p => `${p.x},${p.y}`).join(' ')}" />`
            : '';

        const dots = accPoints.map(p => `
            <circle cx="${p.x}" cy="${p.y}" r="3.2" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2">
                <title>${p.date} 평균 정답률: ${p.acc}%</title>
            </circle>
        `).join('');

        return `
            <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="일자별 학습량 및 정답률 추이 차트">
                ${gridLines}
                ${bars}
                ${polyline}
                ${dots}
            </svg>
        `;
    }

    /**
     * 순수 SVG 2: 5대 영역 학습 밸런스 레이더 차트
     */
    renderBalanceRadarSvg(balance) {
        const size = 210;
        const cx = size / 2;
        const cy = size / 2 + 4;
        const maxR = 66;
        const axes = [
            { key: 'voca', label: '어휘·퀴즈', val: balance.voca || 0 },
            { key: 'speaking', label: '원어민 스피킹', val: balance.speaking || 0 },
            { key: 'reading', label: '내신 독해', val: balance.reading || 0 },
            { key: 'grammar', label: '문법 클리닉', val: balance.grammar || 0 },
            { key: 'clinic', label: '오답·서술형', val: balance.clinic || 0 }
        ];

        const getPoint = (idx, radius) => {
            const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / axes.length;
            return {
                x: cx + radius * Math.cos(angle),
                y: cy + radius * Math.sin(angle)
            };
        };

        const rings = [0.33, 0.66, 1].map(r => {
            const pts = axes.map((_, i) => {
                const p = getPoint(i, maxR * r);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="${r < 1 ? '2,2' : 'none'}" />`;
        }).join('');

        const spokes = axes.map((a, i) => {
            const p = getPoint(i, maxR);
            const lp = getPoint(i, maxR + 20);
            return `
                <line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />
                <text x="${lp.x.toFixed(1)}" y="${(lp.y + 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">${a.label}</text>
            `;
        }).join('');

        const dataPts = axes.map((a, i) => {
            const r = Math.max(8, (Math.min(100, a.val) / 100) * maxR);
            const p = getPoint(i, r);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');

        const dataDots = axes.map((a, i) => {
            const r = Math.max(8, (Math.min(100, a.val) / 100) * maxR);
            const p = getPoint(i, r);
            return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#1d4ed8" stroke="#fff" stroke-width="1.2" />`;
        }).join('');

        return `
            <svg viewBox="0 0 ${size} ${size}" class="w-48 h-48 mx-auto" role="img" aria-label="5대 영역 학습 밸런스 레이더 차트">
                ${rings}
                ${spokes}
                <polygon points="${dataPts}" fill="rgba(37, 99, 235, 0.22)" stroke="#1d4ed8" stroke-width="2" />
                ${dataDots}
            </svg>
        `;
    }

    open(period = 'weekly') {
        this.period = period === 'monthly' ? 'monthly' : 'weekly';
        this.renderModal();
    }

    setPeriod(period) {
        this.period = period === 'monthly' ? 'monthly' : 'weekly';
        this.renderModal();
    }

    close() {
        const modal = document.getElementById('modal-study-report');
        if (modal) modal.remove();
        document.body.classList.remove('is-printing-study-report');
    }

    printReport() {
        const m = this.computeMetrics(this.period);
        const periodKo = this.period === 'monthly' ? '월간' : '주간';
        const safeName = String(m.studentName || '학생').replace(/[\\/:*?"<>|\s]+/g, '_');
        const prevTitle = document.title;
        document.title = `Veritas_${periodKo}_학습리포트_${safeName}_${m.endDate}`;

        document.body.classList.add('is-printing-study-report');

        let cleaned = false;
        const cleanup = () => {
            if (cleaned) return;
            cleaned = true;
            document.body.classList.remove('is-printing-study-report');
            document.title = prevTitle;
            window.removeEventListener('afterprint', cleanup);
        };
        window.addEventListener('afterprint', cleanup);

        setTimeout(() => {
            window.print();
            setTimeout(cleanup, 800);
        }, 120);
    }

    renderModal() {
        let modal = document.getElementById('modal-study-report');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-study-report';
            modal.className = 'fixed inset-0 z-[9970] bg-slate-950/80 backdrop-blur-sm flex flex-col overflow-hidden';
            document.body.appendChild(modal);
        }

        const m = this.computeMetrics(this.period);
        const periodLabel = this.period === 'monthly' ? '월간 학습 성취 리포트 (최근 30일)' : '주간 학습 성취 리포트 (최근 7일)';

        modal.innerHTML = `
            <!-- 상단 컨트롤 툴바 (인쇄 시 숨김) -->
            <div class="no-print bg-slate-900 text-white px-4 sm:px-6 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div class="flex items-center gap-3">
                    <span class="text-xl">📊</span>
                    <div>
                        <div class="text-[10px] font-mono text-amber-300 uppercase tracking-wider font-bold">VERITAS ACADEMIC ANALYTICS</div>
                        <h3 class="font-serif font-black text-sm sm:text-base">${periodLabel}</h3>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <div class="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700 text-xs font-bold">
                        <button type="button" onclick="window.studyReportEngine.setPeriod('weekly')"
                            class="px-3 py-1.5 rounded-md transition-all cursor-pointer ${this.period === 'weekly' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'}">
                            📅 주간 (7일)
                        </button>
                        <button type="button" onclick="window.studyReportEngine.setPeriod('monthly')"
                            class="px-3 py-1.5 rounded-md transition-all cursor-pointer ${this.period === 'monthly' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white'}">
                            🗓️ 월간 (30일)
                        </button>
                    </div>

                    <button type="button" onclick="window.studyReportEngine.printReport()"
                        class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95">
                        <i data-lucide="printer" class="w-4 h-4"></i>
                        <span>A4 공식 성적표 PDF/인쇄</span>
                    </button>

                    <button type="button" onclick="window.studyReportEngine.close()"
                        class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer" title="닫기">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>

            <!-- 메인 스크롤 프리뷰 영역 -->
            <div class="flex-1 overflow-y-auto bg-slate-800/70 p-3 sm:p-6">
                <!-- A4 공식 성적표 용지 -->
                <div id="study-report-a4-sheet" class="bg-white max-w-[210mm] min-h-[285mm] mx-auto rounded-xl shadow-2xl p-6 sm:p-8 flex flex-col justify-between text-slate-900 border border-slate-200">
                    <div class="space-y-5">
                        <!-- 리포트 헤더 -->
                        <div class="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div>
                                <div class="flex items-center gap-2 text-[11px] font-mono font-bold text-blue-900 tracking-wider uppercase">
                                    <span>VERITAS SCHOLARS' ACADEMY</span>
                                    <span class="text-slate-300">|</span>
                                    <span class="text-amber-700">OFFICIAL LEARNING REPORT CARD</span>
                                </div>
                                <h1 class="font-serif font-black text-2xl text-slate-900 mt-1">
                                    ${this.period === 'monthly' ? '월간' : '주간'} 영어 학업 성취도 &amp; 약점 분석 리포트
                                </h1>
                                <div class="text-xs text-slate-500 font-mono mt-1">
                                    분석 기간: <strong class="text-slate-800">${m.startDate} ~ ${m.endDate}</strong> (최근 ${m.daysCount}일) • 학생: <strong class="text-slate-900">${this.escapeHtml(m.studentName)}</strong>
                                </div>
                            </div>

                            <div class="flex items-center gap-3 shrink-0 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2">
                                <div class="text-right">
                                    <div class="text-[10px] font-mono uppercase text-slate-500 font-bold">종합 성취 등급</div>
                                    <div class="text-xs font-serif font-bold text-slate-800">${m.gradeTitle}</div>
                                </div>
                                <div class="w-12 h-12 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center font-serif font-black text-xl shadow-xs">
                                    ${m.grade}
                                </div>
                            </div>
                        </div>

                        <!-- 4대 핵심 성취 KPI 카드 -->
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div class="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
                                <div class="text-[10px] font-mono font-bold text-blue-800 uppercase">기간 학습 어휘</div>
                                <div class="font-mono font-black text-2xl text-blue-950 mt-0.5">${m.periodWordsTotal.toLocaleString()}<span class="text-xs font-normal ml-0.5">단어</span></div>
                                <div class="text-[10px] text-slate-500 mt-0.5">활동일 ${m.activeDays} / ${m.daysCount}일</div>
                            </div>
                            <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                                <div class="text-[10px] font-mono font-bold text-emerald-800 uppercase">퀴즈 평균 정확도</div>
                                <div class="font-mono font-black text-2xl text-emerald-950 mt-0.5">${m.avgAccuracy > 0 ? m.avgAccuracy + '%' : '집계 중'}</div>
                                <div class="text-[10px] text-slate-500 mt-0.5">극복 오답 누적 ${m.resolvedWeakCount}건</div>
                            </div>
                            <div class="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200">
                                <div class="text-[10px] font-mono font-bold text-indigo-800 uppercase">학도 레벨 &amp; EXP</div>
                                <div class="font-mono font-black text-2xl text-indigo-950 mt-0.5">Lv.${m.levelInfo.level}</div>
                                <div class="text-[10px] text-slate-500 mt-0.5">기간 +${m.periodExp} EXP (총 ${m.totalExp.toLocaleString()})</div>
                            </div>
                            <div class="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200">
                                <div class="text-[10px] font-mono font-bold text-amber-800 uppercase">연속 출석 스트릭</div>
                                <div class="font-mono font-black text-2xl text-amber-950 mt-0.5">🔥 ${m.streak}일</div>
                                <div class="text-[10px] text-slate-500 mt-0.5">최장 기록 ${m.maxStreak}일 • ${m.tierInfo.icon || ''} ${m.tierInfo.shortName || m.tierInfo.name}</div>
                            </div>
                        </div>

                        <!-- 2열 SVG 차트 섹션 -->
                        <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
                            <div class="md:col-span-7 p-4 rounded-xl bg-white border border-slate-200">
                                <div class="flex items-center justify-between mb-2">
                                    <h3 class="font-serif font-black text-sm text-slate-900">📈 일자별 학습량 &amp; 정확도 추이</h3>
                                    <div class="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                                        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-xs bg-blue-900 inline-block"></span>학습량</span>
                                        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>정답률(%)</span>
                                    </div>
                                </div>
                                ${this.renderDailyTrendSvg(m.dailySeries)}
                            </div>

                            <div class="md:col-span-5 p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
                                <h3 class="font-serif font-black text-sm text-slate-900 mb-1">🧭 5대 영역 학습 밸런스</h3>
                                ${this.renderBalanceRadarSvg(m.balance)}
                                <div class="grid grid-cols-5 gap-1 text-center text-[9.5px] font-mono pt-1 border-t border-slate-100">
                                    <div><div class="text-slate-400">어휘</div><strong class="text-blue-900">${m.balance.voca}%</strong></div>
                                    <div><div class="text-slate-400">스피킹</div><strong class="text-blue-900">${m.balance.speaking}%</strong></div>
                                    <div><div class="text-slate-400">독해</div><strong class="text-blue-900">${m.balance.reading}%</strong></div>
                                    <div><div class="text-slate-400">문법</div><strong class="text-blue-900">${m.balance.grammar}%</strong></div>
                                    <div><div class="text-slate-400">클리닉</div><strong class="text-blue-900">${m.balance.clinic}%</strong></div>
                                </div>
                            </div>
                        </div>

                        <!-- 약점 정밀 진단 & 맞춤 처방전 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <!-- 좌측: 최다 오답 취약 단어 TOP 5 -->
                            <div class="p-4 rounded-xl bg-rose-50/40 border border-rose-200 space-y-2.5">
                                <div class="flex items-center justify-between">
                                    <h3 class="font-serif font-black text-sm text-rose-950">🔍 집중 복습 필요 취약 단어 TOP 5</h3>
                                    <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-mono text-[10px] font-bold">총 ${m.weakWordsCount}개</span>
                                </div>
                                ${m.topWeakWords.length > 0 ? `
                                    <div class="space-y-1.5">
                                        ${m.topWeakWords.map((w, idx) => `
                                            <div class="flex items-center justify-between p-2 rounded-lg bg-white border border-rose-100 text-xs">
                                                <div class="min-w-0">
                                                    <span class="font-mono font-bold text-rose-600 mr-1.5">${idx + 1}.</span>
                                                    <strong class="font-serif text-slate-900">${this.escapeHtml(w.word)}</strong>
                                                    <span class="text-slate-500 ml-1.5">${this.escapeHtml(w.meaning || '')}</span>
                                                </div>
                                                <span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-mono text-[10px] font-bold shrink-0">
                                                    오답 ${Math.max(1, w.wrongCount || 1)}회
                                                </span>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : `
                                    <div class="p-4 rounded-lg bg-white border border-emerald-200 text-center text-xs text-emerald-800 font-bold">
                                        ✨ 현재 미해결 취약 단어가 없습니다! 매우 훌륭합니다.
                                    </div>
                                `}
                            </div>

                            <!-- 우측: 베리타스 맞춤 처방전 -->
                            <div class="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-2.5">
                                <h3 class="font-serif font-black text-sm text-amber-950">💡 베리타스 AI 맞춤 학습 처방전</h3>
                                <div class="space-y-2">
                                    ${m.prescriptions.map(p => `
                                        <div class="p-2.5 rounded-lg bg-white border border-amber-100 text-xs space-y-1">
                                            <div class="font-serif font-bold text-slate-900 flex items-center gap-1.5">
                                                <span>${p.icon}</span>
                                                <span>${p.title}</span>
                                            </div>
                                            <p class="text-[11px] text-slate-600 leading-relaxed">${p.desc}</p>
                                            <button type="button" onclick="${p.actionCode}" class="no-print text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer">
                                                ${p.actionLabel}
                                            </button>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 하단 공식 확인 및 서명란 -->
                    <div class="pt-4 mt-4 border-t-2 border-slate-200 space-y-3">
                        <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                            <span class="font-serif font-bold text-slate-700">✍️ 다음 ${this.period === 'monthly' ? '달' : '주'} 나의 영어 학습 다짐:</span>
                            <div class="border-b border-dashed border-slate-300 mt-4"></div>
                        </div>
                        <div class="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 font-mono">
                            <span>발행일: ${m.endDate} • Veritas English Scholars' Academy</span>
                            <div class="flex items-center gap-5">
                                <span>학생 확인: ____________ (인)</span>
                                <span>학부모 / 강사 확인: ____________ (인)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }
}

window.studyReportEngine = new StudyReportEngine();
