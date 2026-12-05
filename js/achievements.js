/**
 * Veritas English - 학습 동기부여, 레벨업 & 연속 스트릭 업적 엔진 (Achievements & Motivation Engine)
 * 숫자 학도 레벨(Lv.1+), 6단계 베리타스 티어, 20종 명예의 뱃지, 잔디 연동 스트릭 마일스톤 및 레벨업 축하 연출
 */

class AchievementsEngine {
    constructor() {
        this.badgesCatalog = [
            // 1. 연속 학습 스트릭 부문 (6종)
            { id: 'streak_3', name: '작심삼일 탈출', category: 'streak', icon: 'flame', desc: '3일 연속 매일 학습 달성', exp: 100 },
            { id: 'streak_7', name: '성실의 미덕', category: 'streak', icon: 'zap', desc: '7일 연속 매일 학습 달성', exp: 150 },
            { id: 'streak_14', name: '2주 연속 습관', category: 'streak', icon: 'calendar-check', desc: '14일 연속 매일 학습 달성', exp: 200 },
            { id: 'streak_30', name: '불굴의 학도', category: 'streak', icon: 'crown', desc: '30일 연속 매일 학습 달성', exp: 300 },
            { id: 'streak_60', name: '습관의 정점', category: 'streak', icon: 'gem', desc: '60일 연속 매일 학습 달성', exp: 400 },
            { id: 'streak_100', name: '베리타스 레전드', category: 'streak', icon: 'sun', desc: '100일 연속 매일 학습 달성', exp: 600 },

            // 2. 어휘 부문 (3종)
            { id: 'voca_50', name: '어휘 탐험가', category: 'voca', icon: 'compass', desc: '단어 50개 마스터 (플래시카드+퀴즈)', exp: 100 },
            { id: 'voca_200', name: '보카 마스터', category: 'voca', icon: 'book-open', desc: '단어 200개 마스터', exp: 200 },
            { id: 'voca_500', name: '걸어다니는 사전', category: 'voca', icon: 'library', desc: '단어 500개 마스터', exp: 300 },

            // 3. 독해 부문 (3종)
            { id: 'reading_100_1', name: '첫 만점의 기쁨', category: 'reading', icon: 'sparkles', desc: '내신 독해 100점 1회 달성', exp: 100 },
            { id: 'reading_100_5', name: '독해 우등생', category: 'reading', icon: 'award', desc: '내신 독해 100점 5회 달성', exp: 200 },
            { id: 'reading_100_20', name: '독해 지존', category: 'reading', icon: 'trophy', desc: '내신 독해 100점 20회 달성', exp: 300 },

            // 4. 서술형 어순배열 부문 (2종)
            { id: 'scramble_5', name: '구문의 시작', category: 'scramble', icon: 'puzzle', desc: '서술형 어순배열 5문장 성공', exp: 100 },
            { id: 'scramble_20', name: '서술형 마스터', category: 'scramble', icon: 'split', desc: '서술형 어순배열 20문장 성공', exp: 200 },

            // 5. 오답·취약 어휘 극복 부문 (3종)
            { id: 'wrong_5', name: '오답 청소기', category: 'wrong', icon: 'check-check', desc: '오답노트 5문제 극복 완료', exp: 100 },
            { id: 'wrong_20', name: '약점 제로', category: 'wrong', icon: 'shield-check', desc: '오답노트 20문제 극복 완료', exp: 200 },
            { id: 'weak_master_10', name: '취약 어휘 헌터', category: 'wrong', icon: 'crosshair', desc: '취약 단어 10개 완전 극복', exp: 150 },

            // 6. 실전 시험 & 승급 부문 (3종)
            { id: 'exam_1', name: '실전 첫걸음', category: 'exam', icon: 'clipboard-check', desc: '내신 모의고사 1회 완주', exp: 100 },
            { id: 'exam_5', name: '시험의 고수', category: 'exam', icon: 'medal', desc: '내신 모의고사 5회 완주', exp: 200 },
            { id: 'tier_silver', name: '정진하는 학도', category: 'tier', icon: 'star', desc: '실버 학도(500 EXP) 등극', exp: 150 }
        ];

        this.currentModalView = 'badges';
        this.badgeQueue = [];
        this.isShowingBadgeToast = false;
        this.init();
    }

    init() {
        this.renderHeaderCapsule();
    }

    getLevelInfoSafe() {
        if (window.storage && typeof window.storage.getCurrentLevel === 'function') {
            return window.storage.getCurrentLevel();
        }
        return { level: 1, currentLevelExp: 0, requiredForNext: 100, remainingToNext: 100, progressPercent: 0, totalExp: 0 };
    }

    getEffectiveStreak() {
        const profile = window.storage?.userProfile || {};
        return Math.max(profile.streak || 1, profile.heatmapStreak || 0);
    }

    renderHeaderCapsule() {
        const capsule = document.getElementById('user-tier-header-capsule');
        if (!capsule || !window.storage) return;

        const profile = window.storage.userProfile || {};
        const tier = window.storage.getCurrentTier();
        const levelInfo = this.getLevelInfoSafe();
        const badgesCount = (profile.badges || []).length;
        const streak = this.getEffectiveStreak();

        const tierIcons = {
            bronze: '🌱',
            silver: '🥉',
            gold: '🥈',
            platinum: '🥇',
            diamond: '💎',
            master: '👑'
        };

        capsule.innerHTML = `
            <div onclick="window.achievements.openModal()" 
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700/80 shadow-xs cursor-pointer transition-all active:scale-95 group"
                title="Lv.${levelInfo.level} ${tier.name} • 다음 레벨까지 ${levelInfo.remainingToNext} EXP">
                <div class="relative flex items-center justify-center">
                    <span class="text-base">${tierIcons[tier.key] || '🏅'}</span>
                    <span class="absolute -bottom-1 -right-1.5 px-1 rounded bg-amber-400 text-slate-950 font-mono text-[9px] font-black leading-tight shadow-xs">
                        ${levelInfo.level}
                    </span>
                </div>
                <div class="text-left hidden sm:block pl-1">
                    <div class="flex items-center gap-1.5 leading-none">
                        <span class="text-[11px] font-mono font-black text-amber-300">Lv.${levelInfo.level}</span>
                        <span class="text-xs font-serif font-bold ${tier.color}">${tier.shortName || tier.name}</span>
                        <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-orange-500/20 text-orange-300 font-mono font-semibold">🔥${streak}</span>
                        <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 font-mono font-semibold">🏅${badgesCount}</span>
                    </div>
                    <div class="w-28 bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                        <div class="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all duration-500" style="width: ${levelInfo.progressPercent}%"></div>
                    </div>
                </div>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors"></i>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    renderDashboardCard() {
        const container = document.getElementById('dash-tier-rank-card') || document.getElementById('dash-welcome-tier-box');
        if (!container || !window.storage) return;

        const profile = window.storage.userProfile || {};
        const tier = window.storage.getCurrentTier();
        const levelInfo = this.getLevelInfoSafe();
        const exp = profile.exp || 0;
        const myBadges = profile.badges || [];
        const myBadgeSet = new Set(myBadges);
        const badgesCount = myBadges.length;
        const totalBadges = this.badgesCatalog.length;
        const streak = this.getEffectiveStreak();
        const maxStreak = Math.max(profile.maxStreak || 0, streak);
        const studiedToday = Boolean(profile.studiedToday);

        let nextTierText = '최고 티어 달성!';
        let tierProgressPercent = 100;
        if (tier.next) {
            const diff = tier.next - exp;
            const range = tier.next - tier.min;
            tierProgressPercent = Math.min(100, Math.max(0, Math.round(((exp - tier.min) / range) * 100)));
            nextTierText = `다음 티어까지 ${diff.toLocaleString()} EXP`;
        }

        const tierIcons = {
            bronze: '🌱',
            silver: '🥉',
            gold: '🥈',
            platinum: '🥇',
            diamond: '💎',
            master: '👑'
        };

        // 연속 학습 스트릭 마일스톤 트래커 (3일 -> 7일 -> 14일 -> 30일 -> 60일 -> 100일)
        const streakMilestones = [
            { days: 3, id: 'streak_3', label: '3일', emoji: '🔥' },
            { days: 7, id: 'streak_7', label: '7일', emoji: '⚡' },
            { days: 14, id: 'streak_14', label: '14일', emoji: '📅' },
            { days: 30, id: 'streak_30', label: '30일', emoji: '👑' },
            { days: 60, id: 'streak_60', label: '60일', emoji: '💎' },
            { days: 100, id: 'streak_100', label: '100일', emoji: '🌟' }
        ];
        const nextMilestone = streakMilestones.find(m => streak < m.days) || streakMilestones[streakMilestones.length - 1];
        const remainingMilestoneDays = Math.max(0, nextMilestone.days - streak);

        container.innerHTML = `
            <div class="space-y-4">
                <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
                    <!-- 좌측: 레벨 & 티어 엠블럼 & 진척도 바 -->
                    <div class="flex items-center gap-4 flex-1 min-w-0">
                        <div class="relative shrink-0">
                            <div class="w-16 h-16 rounded-2xl ${tier.bg} text-white flex items-center justify-center text-3xl shadow-sm border border-slate-200">
                                ${tierIcons[tier.key] || '🏅'}
                            </div>
                            <span class="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-slate-900 text-amber-300 font-mono text-[11px] font-black border-2 border-white shadow-sm">
                                Lv.${levelInfo.level}
                            </span>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="text-xs font-mono font-bold uppercase tracking-wider text-blue-900">Veritas Scholar Rank</span>
                                <span class="px-2 py-0.5 rounded-full ${studiedToday ? 'bg-orange-50 text-orange-800 border-orange-200' : 'bg-amber-50 text-amber-800 border-amber-200'} border text-[11px] font-mono font-bold">
                                    🔥 ${streak}일 연속 ${studiedToday ? '• 오늘 완료!' : '• 오늘 도전 중'}
                                </span>
                                ${maxStreak > streak ? `<span class="text-[10px] font-mono text-slate-400">최장 ${maxStreak}일</span>` : ''}
                            </div>
                            <h3 class="font-serif font-black text-xl text-slate-900 mt-0.5 flex flex-wrap items-center gap-2">
                                <span class="text-indigo-700 font-mono">Lv.${levelInfo.level}</span>
                                <span>${tier.name}</span>
                                <span class="text-xs font-mono font-normal text-slate-500">(${exp.toLocaleString()} EXP)</span>
                            </h3>
                            
                            <!-- 숫자 레벨 EXP 진척도 바 -->
                            <div class="mt-2 max-w-lg space-y-1.5">
                                <div>
                                    <div class="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-0.5">
                                        <span>다음 레벨 (Lv.${levelInfo.level + 1}): <strong class="text-indigo-800 font-bold">${levelInfo.remainingToNext} EXP 남음</strong></span>
                                        <span class="text-indigo-700 font-bold">${levelInfo.currentLevelExp} / ${levelInfo.requiredForNext} (${levelInfo.progressPercent}%)</span>
                                    </div>
                                    <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div class="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 h-full rounded-full transition-all duration-700" style="width: ${levelInfo.progressPercent}%"></div>
                                    </div>
                                </div>
                                <div class="flex items-center justify-between text-[10px] font-mono text-slate-400">
                                    <span>티어 진척도: ${nextTierText}</span>
                                    <span>${tierProgressPercent}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 우측: 뱃지 현황 & 명예의 전당 바로가기 액션 버튼군 -->
                    <div class="flex flex-wrap items-center gap-3 shrink-0 justify-start lg:justify-end pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                        <div class="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center min-w-28">
                            <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">획득 업적 뱃지</div>
                            <div class="font-mono font-black text-lg text-amber-600 mt-0.5">🏅 ${badgesCount} / ${totalBadges}</div>
                        </div>
                        <button type="button" onclick="window.studyReportEngine && window.studyReportEngine.open('weekly')" 
                            class="px-4 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-serif font-bold shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95">
                            <i data-lucide="bar-chart-3" class="w-4 h-4 text-indigo-600"></i>
                            <span>📊 주간·월간 A4 리포트</span>
                        </button>
                        <button type="button" onclick="window.achievements.openModal()" 
                            class="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-serif font-bold shadow-xs flex items-center gap-2 transition-all cursor-pointer group active:scale-95">
                            <i data-lucide="trophy" class="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform"></i>
                            <span>명예의 전당 &amp; 업적 도감</span>
                            <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform"></i>
                        </button>
                    </div>
                </div>

                <!-- 하단: 연속 학습 스트릭 배지 마일스톤 트래커 -->
                <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="flex items-center gap-2 text-xs">
                        <span class="font-serif font-bold text-slate-800 flex items-center gap-1">
                            <span>🔥</span> 연속 학습 스트릭 배지 로드맵
                        </span>
                        <span class="text-[11px] text-slate-500">
                            ${remainingMilestoneDays > 0
                                ? `다음 <strong>${nextMilestone.label} 배지</strong>까지 <strong class="text-orange-600">${remainingMilestoneDays}일</strong> 남음`
                                : `<strong class="text-emerald-700">100일 전설 스트릭 달성!</strong>`}
                        </span>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5">
                        ${streakMilestones.map(m => {
                            const reached = streak >= m.days || myBadgeSet.has(m.id);
                            return `
                                <button type="button" onclick="window.achievements.openModal()"
                                    class="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1 ${reached
                                        ? 'bg-amber-50 border-amber-300 text-amber-900 shadow-2xs'
                                        : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300'}"
                                    title="${m.label} 연속 학습 달성 배지">
                                    <span>${reached ? m.emoji : '🔒'}</span>
                                    <span>${m.label}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    toggleExpGuideView() {
        if (this.currentModalView === 'guide') {
            this.switchModalView('badges');
        } else {
            this.switchModalView('guide');
        }
    }

    switchModalView(viewName) {
        this.currentModalView = viewName;
        const viewBadges = document.getElementById('achievements-view-badges');
        const viewGuide = document.getElementById('achievements-view-guide');
        const btnText = document.getElementById('btn-toggle-exp-guide-text');
        const titleEl = document.getElementById('achievements-modal-title');
        const descEl = document.getElementById('achievements-modal-desc');

        if (viewName === 'guide') {
            if (viewBadges) viewBadges.classList.add('hidden');
            if (viewGuide) { viewGuide.classList.remove('hidden'); this.switchExpSubtab('guide'); }
            if (btnText) btnText.textContent = '🏅 뱃지 도감 보기';
            if (titleEl) titleEl.textContent = '💡 Veritas EXP & 레벨업 가이드';
            if (descEl) descEl.textContent = '다양한 학습 활동으로 EXP를 모으고 학도 레벨과 티어를 승급하세요.';
        } else {
            if (viewBadges) viewBadges.classList.remove('hidden');
            if (viewGuide) viewGuide.classList.add('hidden');
            if (btnText) btnText.textContent = 'EXP 획득 가이드';
            if (titleEl) titleEl.textContent = 'Veritas Hall of Fame & 업적 도감';
            if (descEl) descEl.textContent = `매일의 학습 활동으로 레벨업하고 ${this.badgesCatalog.length}종 명예의 뱃지를 수집하세요.`;
        }

        if (window.lucide) window.lucide.createIcons();
    }

    openModal() {
        const modal = document.getElementById('modal-achievements');
        if (!modal) return;
        this.renderModalContent();
        this.switchModalView('badges');
        modal.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
    }

    closeModal() {
        const modal = document.getElementById('modal-achievements');
        if (modal) modal.classList.add('hidden');
    }

    renderModalContent() {
        const profile = window.storage.userProfile || {};
        const tier = window.storage.getCurrentTier();
        const levelInfo = this.getLevelInfoSafe();
        const exp = profile.exp || 0;
        const myBadgeSet = new Set(profile.badges || []);
        const totalBadges = this.badgesCatalog.length;
        const streak = this.getEffectiveStreak();
        const tierCatalog = typeof window.storage.getTierCatalog === 'function'
            ? window.storage.getTierCatalog()
            : [];

        const gridEl = document.getElementById('achievements-badges-grid');
        const summaryEl = document.getElementById('achievements-summary-banner');

        if (summaryEl) {
            summaryEl.innerHTML = `
                <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white shadow-md border border-slate-800">
                    <div class="flex items-center gap-4 text-center sm:text-left">
                        <div class="relative">
                            <div class="w-16 h-16 rounded-2xl ${tier.bg} text-white flex items-center justify-center text-3xl shadow-lg border-2 border-white/20">
                                ${tier.icon || '🏅'}
                            </div>
                            <span class="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono text-[11px] font-black shadow-sm">
                                Lv.${levelInfo.level}
                            </span>
                        </div>
                        <div>
                            <div class="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-300">
                                <span>Veritas Hall of Fame • Level ${levelInfo.level}</span>
                            </div>
                            <h2 class="font-serif font-black text-2xl text-white mt-0.5">${tier.name}</h2>
                            <p class="text-xs text-slate-300 mt-1">
                                총 경험치: <strong>${exp.toLocaleString()} EXP</strong> • 연속 출석: <strong>🔥 ${streak}일</strong> • 다음 레벨까지 <strong>${levelInfo.remainingToNext} EXP</strong>
                            </p>
                        </div>
                    </div>
                    <div class="bg-white/10 px-4 py-3 rounded-xl border border-white/15 text-center min-w-32">
                        <div class="text-[10px] font-mono uppercase tracking-wider text-slate-300">획득한 업적 뱃지</div>
                        <div class="font-mono font-black text-2xl text-amber-400 mt-0.5">${myBadgeSet.size} / ${totalBadges}</div>
                    </div>
                </div>
            `;
        }

        const guideEl = document.getElementById('achievements-exp-guide-box');
        if (guideEl) {
            guideEl.innerHTML = `
                <div class="p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-slate-50 to-blue-50/50 border border-amber-200/90 shadow-2xs space-y-4 transition-all">
                    <div class="flex items-center justify-between pb-3 border-b border-amber-200/60">
                        <div class="flex items-center gap-2">
                            <div class="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center text-sm shadow-xs font-bold">
                                💡
                            </div>
                            <div>
                                <h4 class="font-serif font-black text-sm text-slate-900">EXP 획득 공식 &amp; 레벨/티어 승급 룰북</h4>
                                <p class="text-[11px] text-slate-500">모든 학습 활동마다 실시간으로 EXP가 누적되어 레벨업 및 티어 승급이 이뤄집니다.</p>
                            </div>
                        </div>
                        <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300">Real-time Sync</span>
                    </div>

                    <!-- 주요 EXP 획득 경로 카드 그리드 -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🃏</span> 플래시카드 &amp; 스마트 퀴즈
                                </span>
                                <span class="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">+25~50 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">플래시카드 1세트 완주(+25), 스마트 퀴즈 정확도 비례 보상(+20~50)</p>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🔥</span> 매일 출석 &amp; 일일 목표
                                </span>
                                <span class="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">+20~30 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">매일 출석 체크(+20) 및 일일 목표 단어 완수 보너스(+30)</p>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🎯</span> 취약 단어 &amp; 오답 극복
                                </span>
                                <span class="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">+10~15 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">취약 단어 마스터(+10) 및 오답노트 문제 극복 완료(+15)</p>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🔤</span> 서술형 어순배열
                                </span>
                                <span class="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">+15~20 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">문장 완성 시 +15 EXP (노미스 원샷 통과 시 +5 EXP 보너스)</p>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🎓</span> 내신 실전 모의고사
                                </span>
                                <span class="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">+80~150 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">시험 득점 점수 비례 지급 (20문항 이상 완주 시 1.5배 보너스)</p>
                        </div>

                        <div class="p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-serif font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <span>🏅</span> ${totalBadges}종 명예 뱃지 수집
                                </span>
                                <span class="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">+100~600 EXP</span>
                            </div>
                            <p class="text-[11px] text-slate-500">스트릭(3~100일)·어휘·오답 극복 마일스톤 달성 시 대량 보너스</p>
                        </div>
                    </div>

                    <!-- 6단계 티어 승급 기준 바 (storage.getTierCatalog() 단일 기준 동기화) -->
                    <div class="pt-2">
                        <div class="text-[11px] font-serif font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                            <i data-lucide="award" class="w-3.5 h-3.5 text-amber-500"></i>
                            <span>6단계 베리타스 티어 승급 기준표</span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-center text-[10px] font-mono">
                            ${tierCatalog.map(t => `
                                <div class="p-2 rounded-lg border ${t.cardBg} ${t.key === tier.key ? 'ring-2 ring-indigo-500 shadow-xs' : ''}">
                                    <div class="font-bold ${t.titleColor}">${t.icon} ${t.shortName}</div>
                                    <div class="text-slate-500 mt-0.5">${t.rangeLabel}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- EXP 획득 바로가기 퀵 버튼군 -->
                    <div class="pt-3 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2.5">
                        <span class="text-xs font-serif font-bold text-slate-700">지금 바로 EXP 획득하러 가기:</span>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" onclick="window.achievements.closeModal(); window.app && window.app.switchTab('flashcards');" 
                                class="px-3 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-serif font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
                                <i data-lucide="layers" class="w-3.5 h-3.5 text-amber-300"></i>
                                <span>플래시카드 (+25)</span>
                            </button>
                            <button type="button" onclick="window.achievements.closeModal(); window.app && window.app.switchTab('review'); setTimeout(() => window.app && window.app.switchReviewSubTab('wrong'), 100);" 
                                class="px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-serif font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
                                <i data-lucide="check-check" class="w-3.5 h-3.5 text-amber-300"></i>
                                <span>취약·오답 클리닉 (+10~15)</span>
                            </button>
                            <button type="button" onclick="window.achievements.closeModal(); window.app && window.app.switchTab('reading'); setTimeout(() => window.app && window.app.switchReadingSubTab('exam'), 100);" 
                                class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-serif font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
                                <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-300"></i>
                                <span>내신 모의고사 (+80~150)</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        if (gridEl) {
            gridEl.innerHTML = this.badgesCatalog.map(b => {
                const isUnlocked = myBadgeSet.has(b.id);
                return `
                    <div class="p-4 rounded-xl border transition-all ${isUnlocked ? 'bg-amber-50/40 border-amber-200 shadow-xs' : 'bg-slate-50 border-slate-200/80 opacity-65'}">
                        <div class="flex items-start gap-3">
                            <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${isUnlocked ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-200 text-slate-400'}">
                                <i data-lucide="${isUnlocked ? b.icon : 'lock'}" class="w-5 h-5"></i>
                            </div>
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center justify-between gap-1">
                                    <h4 class="font-serif font-bold text-sm text-slate-900 truncate">${b.name}</h4>
                                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold shrink-0 ${isUnlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                                        ${isUnlocked ? '✓ 획득' : `+${b.exp} EXP`}
                                    </span>
                                </div>
                                <p class="text-xs text-slate-600 mt-1 leading-snug">${b.desc}</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    /**
     * 경쾌한 Web Audio 축하 팡파레 효과음 (브라우저 자동재생 정책 안전 처리)
     */
    playCelebrationChime(type = 'levelup') {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            const notes = type === 'tier'
                ? [523.25, 659.25, 783.99, 1046.5]
                : (type === 'badge' ? [587.33, 783.99, 987.77] : [523.25, 659.25, 783.99]);

            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.09);
                gain.gain.setValueAtTime(0.001, now + idx * 0.09);
                gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.09 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.09);
                osc.stop(now + idx * 0.09 + 0.36);
            });
            setTimeout(() => { try { ctx.close(); } catch (_) {} }, 1200);
        } catch (_) {
            // 오디오 재생 불가 환경에서는 조용히 패스
        }
    }

    /**
     * 실시간 플로팅 +EXP 마이크로 피드백 배지
     */
    showFloatingExpGain(amount, reason = '') {
        if (!amount || amount <= 0 || typeof document === 'undefined') return;
        const pill = document.createElement('div');
        pill.className = 'fixed top-16 right-5 z-[9990] pointer-events-none px-3.5 py-2 rounded-full bg-slate-900/95 text-amber-300 border border-amber-400/50 shadow-lg flex items-center gap-2 text-xs font-mono font-black transition-all duration-500';
        pill.style.opacity = '0';
        pill.style.transform = 'translateY(10px) scale(0.95)';
        pill.innerHTML = `
            <span>⚡ +${amount} EXP</span>
            ${reason ? `<span class="text-[11px] font-sans font-medium text-slate-200 max-w-[180px] truncate">${reason}</span>` : ''}
        `;
        document.body.appendChild(pill);

        requestAnimationFrame(() => {
            pill.style.opacity = '1';
            pill.style.transform = 'translateY(0) scale(1)';
        });

        setTimeout(() => {
            pill.style.opacity = '0';
            pill.style.transform = 'translateY(-14px) scale(0.96)';
            setTimeout(() => pill.remove(), 450);
        }, 2300);
    }

    /**
     * 레벨업 & 베리타스 티어 승급 축하 오버레이 모달
     */
    triggerLevelUpCelebration({ prevLevel, newLevel, prevTier, newTier, levelUp, tierChanged, amount, reason }) {
        if (typeof confetti === 'function') {
            confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
            setTimeout(() => {
                confetti({ particleCount: 65, angle: 60, spread: 60, origin: { x: 0.15, y: 0.6 } });
                confetti({ particleCount: 65, angle: 120, spread: 60, origin: { x: 0.85, y: 0.6 } });
            }, 220);
        }

        this.playCelebrationChime(tierChanged ? 'tier' : 'levelup');
        this.renderHeaderCapsule();
        this.renderDashboardCard();

        const existing = document.getElementById('modal-veritas-levelup');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'modal-veritas-levelup';
        modal.className = 'fixed inset-0 z-[9995] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="relative bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-amber-200">
                <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-6 text-center text-white relative">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-xs font-mono font-bold mb-3">
                        <span>${tierChanged ? '👑 TIER PROMOTION & LEVEL UP!' : '✨ LEVEL UP ACHIEVED!'}</span>
                    </div>
                    <div class="w-20 h-20 mx-auto rounded-2xl ${newTier.bg} flex items-center justify-center text-4xl shadow-xl border-2 border-amber-300/70 mb-3">
                        ${newTier.icon || '🏆'}
                    </div>
                    <h3 class="font-serif font-black text-2xl text-white tracking-tight">
                        ${tierChanged ? `${newTier.name} 승급!` : `학도 레벨 Lv.${newLevel.level} 달성!`}
                    </h3>
                    <div class="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/15 font-mono text-sm font-bold">
                        <span class="text-slate-300">Lv.${prevLevel.level}</span>
                        <span class="text-amber-300">➔</span>
                        <span class="text-amber-300 text-base">Lv.${newLevel.level}</span>
                    </div>
                </div>

                <div class="p-6 text-center space-y-4">
                    <p class="text-sm text-slate-700 leading-relaxed">
                        <strong>${reason || '꾸준한 학습'}</strong>으로 <span class="font-mono font-bold text-emerald-700">+${amount} EXP</span>를 획득하여 한 단계 더 도약했습니다!
                    </p>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-1.5">
                        <div class="flex items-center justify-between text-xs font-mono">
                            <span class="text-slate-500">다음 목표: Lv.${newLevel.level + 1}</span>
                            <span class="font-bold text-indigo-700">${newLevel.currentLevelExp} / ${newLevel.requiredForNext} EXP</span>
                        </div>
                        <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                            <div class="bg-gradient-to-r from-indigo-600 to-emerald-500 h-full rounded-full" style="width: ${newLevel.progressPercent}%"></div>
                        </div>
                    </div>

                    <div class="flex items-center gap-2 pt-1">
                        <button type="button" onclick="document.getElementById('modal-veritas-levelup')?.remove(); window.achievements.openModal();"
                            class="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-serif font-bold transition-colors cursor-pointer">
                            🏅 업적 도감 보기
                        </button>
                        <button type="button" onclick="document.getElementById('modal-veritas-levelup')?.remove();"
                            class="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-serif font-bold shadow-sm transition-colors cursor-pointer">
                            계속 학습하기 →
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    /**
     * 여러 배지가 동시 해금되어도 놓치지 않도록 순차 큐(Queue) 연출
     */
    queueBadgeCelebrations(badges = []) {
        if (!Array.isArray(badges) || badges.length === 0) return;
        this.badgeQueue.push(...badges);
        if (!this.isShowingBadgeToast) {
            this.processNextBadgeCelebration();
        }
    }

    processNextBadgeCelebration() {
        if (this.badgeQueue.length === 0) {
            this.isShowingBadgeToast = false;
            return;
        }
        this.isShowingBadgeToast = true;
        const badge = this.badgeQueue.shift();
        this.triggerBadgeCelebration(badge);
        setTimeout(() => {
            this.processNextBadgeCelebration();
        }, 3200);
    }

    triggerBadgeCelebration(badge) {
        if (!badge) return;
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 85,
                spread: 75,
                origin: { y: 0.5 }
            });
        }
        this.playCelebrationChime('badge');

        // 전용 슬라이드인 뱃지 획득 배너
        if (typeof document !== 'undefined') {
            const existing = document.getElementById('veritas-badge-unlock-banner');
            if (existing) existing.remove();
            const banner = document.createElement('div');
            banner.id = 'veritas-badge-unlock-banner';
            banner.className = 'fixed bottom-6 right-6 z-[9992] max-w-sm bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-amber-400/60 flex items-center gap-3.5 cursor-pointer transition-all duration-300';
            banner.onclick = () => { banner.remove(); this.openModal(); };
            banner.innerHTML = `
                <div class="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center text-xl shrink-0 shadow-md">
                    🏅
                </div>
                <div class="min-w-0 flex-1">
                    <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">NEW BADGE UNLOCKED!</div>
                    <div class="font-serif font-black text-sm text-white truncate">${badge.name}</div>
                    <div class="text-[11px] text-slate-300 truncate">${badge.desc} <strong class="text-emerald-400 font-mono">(+${badge.exp} EXP)</strong></div>
                </div>
            `;
            document.body.appendChild(banner);
            setTimeout(() => {
                banner.style.opacity = '0';
                banner.style.transform = 'translateY(12px)';
                setTimeout(() => banner.remove(), 350);
            }, 2900);
        }

        if (window.readingEngine && typeof window.readingEngine.showToast === 'function') {
            window.readingEngine.showToast(`🏆 신규 업적 달성! [${badge.name}] (+${badge.exp} EXP)`);
        }
        this.renderHeaderCapsule();
        this.renderDashboardCard();
    }

    /**
     * 일일 학습 목표(Daily Goal) 달성 축하 연출
     */
    triggerDailyMissionCelebration({ target = 20, completed = 20, bonusExp = 30 } = {}) {
        if (typeof confetti === 'function') {
            confetti({ particleCount: 110, spread: 90, origin: { y: 0.6 } });
        }
        this.playCelebrationChime('badge');
        if (window.readingEngine && typeof window.readingEngine.showToast === 'function') {
            window.readingEngine.showToast(`🎉 오늘의 학습 목표(${completed}/${target}단어) 달성! (+${bonusExp} EXP 보너스)`);
        }
        this.renderHeaderCapsule();
        this.renderDashboardCard();
    }

    switchExpSubtab(subtab) {
        const guideBox = document.getElementById('achievements-exp-guide-box');
        const historyBox = document.getElementById('achievements-exp-history-box');
        const btnGuide = document.getElementById('btn-exp-subtab-guide');
        const btnHistory = document.getElementById('btn-exp-subtab-history');

        if (subtab === 'history') {
            if (guideBox) guideBox.classList.add('hidden');
            if (historyBox) historyBox.classList.remove('hidden');
            if (btnGuide) {
                btnGuide.className = 'px-3.5 py-1.5 rounded-lg text-xs font-serif font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer';
            }
            if (btnHistory) {
                btnHistory.className = 'px-3.5 py-1.5 rounded-lg text-xs font-serif font-bold bg-amber-500 text-white shadow-xs transition-all cursor-pointer';
            }
            this.renderExpHistory();
        } else {
            if (guideBox) guideBox.classList.remove('hidden');
            if (historyBox) historyBox.classList.add('hidden');
            if (btnGuide) {
                btnGuide.className = 'px-3.5 py-1.5 rounded-lg text-xs font-serif font-bold bg-amber-500 text-white shadow-xs transition-all cursor-pointer';
            }
            if (btnHistory) {
                btnHistory.className = 'px-3.5 py-1.5 rounded-lg text-xs font-serif font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer';
            }
        }
        if (window.lucide) window.lucide.createIcons();
    }

    renderExpHistory() {
        const historyBox = document.getElementById('achievements-exp-history-box');
        if (!historyBox) return;

        const history = (window.storage && window.storage.userProfile && Array.isArray(window.storage.userProfile.expHistory))
            ? window.storage.userProfile.expHistory
            : [];

        if (history.length === 0) {
            historyBox.innerHTML = `
                <div class="py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <i data-lucide="clock" class="w-10 h-10 mx-auto text-slate-400 mb-2"></i>
                    <p class="font-serif font-bold text-slate-700 text-base">아직 기록된 EXP 획득 이력이 없습니다.</p>
                    <p class="text-xs text-slate-500 mt-1">출석 체크, 플래시카드, 퀴즈, 레벨테스트 등 학습 활동을 완료하면 여기에 실시간으로 기록됩니다.</p>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        // 역순 정렬 (최신순)
        const reversed = [...history].reverse();
        historyBox.innerHTML = `
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div class="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                    <span class="font-serif font-bold text-slate-700">최근 EXP 획득 내역 (최신 ${reversed.length}건)</span>
                    <span class="font-mono text-slate-500 text-[11px]">누적 총 ${(window.storage.userProfile.exp || 0).toLocaleString()} EXP</span>
                </div>
                <div class="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    ${reversed.map(item => {
                        const dateObj = new Date(item.timestamp);
                        const dateStr = isNaN(dateObj.getTime()) ? '' : `${dateObj.getMonth() + 1}/${dateObj.getDate()} ${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;
                        return `
                            <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-amber-300 transition-all text-xs">
                                <div class="flex items-center gap-2.5 min-w-0">
                                    <span class="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                                        ⚡
                                    </span>
                                    <div class="min-w-0">
                                        <div class="font-serif font-bold text-slate-900 truncate">${item.reason || '학습 활동 완료'}</div>
                                        <div class="text-[10px] text-slate-400 font-mono">${dateStr}</div>
                                    </div>
                                </div>
                                <div class="text-right shrink-0 ml-3">
                                    <span class="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-xs">+${item.amount} EXP</span>
                                    <div class="text-[10px] text-slate-400 font-mono mt-0.5">${item.totalExp ? item.totalExp.toLocaleString() + ' EXP' : ''}</div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
    }
}

// 전역 인스턴스
window.achievements = new AchievementsEngine();
