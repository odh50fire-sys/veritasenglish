/**
 * Veritas English - 6대 목적별 스튜디오 공통 풀스크린 워크스페이스 셸
 * 단순 팝업 창 대신 독립된 전체화면 아카데미 스튜디오 환경을 제공합니다.
 */
(function (global) {
    const STUDIOS = [
        { id: 'school_dna', icon: '🏫', label: '학교 내신 DNA', bookId: 'school-dna-book', open: () => global.schoolDNAEngine && global.schoolDNAEngine.openModal() },
        { id: 'transformer', icon: '🔥', label: '고교 변형 스캐너', bookId: 'high-transformer-book', open: () => global.examTransformerStudio && global.examTransformerStudio.open() },
        { id: 'deathmatch', icon: '⚔️', label: '문법 데스매치', bookId: 'grammar-deathmatch-book', open: () => global.grammarDeathmatch && global.grammarDeathmatch.open() },
        { id: 'bridge', icon: '🎯', label: '예비고 30일 브릿지', bookId: 'prep-bridge-book', open: () => global.prepHighBridge && global.prepHighBridge.open() },
        { id: 'nativetree', icon: '🌳', label: '원어민 5단계 트리', bookId: 'native-upgrade-book', open: () => global.nativeUpgradeTree && global.nativeUpgradeTree.open() },
        { id: 'cert', icon: '🏆', label: '공인어학시험', bookId: 'cert-exam-book', open: () => global.certExamStudio && global.certExamStudio.open() }
    ];

    global.GoalStudioShell = {
        STUDIOS,

        closeAll(exceptModalId = null) {
            const ids = [
                'modal-school-dna',
                'modal-exam-transformer',
                'modal-grammar-deathmatch',
                'modal-prep-bridge',
                'modal-native-upgrade-tree',
                'modal-cert-exam-studio'
            ];
            ids.forEach(id => {
                if (id !== exceptModalId) {
                    const el = document.getElementById(id);
                    if (el) el.classList.add('hidden');
                }
            });
        },

        switchTo(studioId) {
            const target = STUDIOS.find(s => s.id === studioId);
            if (!target) return;
            this.closeAll();
            target.open();
        },

        ensureFullScreenContainer(modalId) {
            this.closeAll(modalId);
            let modal = document.getElementById(modalId);
            if (!modal) {
                modal = document.createElement('div');
                modal.id = modalId;
                document.body.appendChild(modal);
            }
            modal.className = 'fixed inset-0 z-[9970] bg-slate-100 flex flex-col overflow-hidden';
            return modal;
        },

        renderWorkspace({ modalId, activeId, badge, title, headerGradient = 'from-slate-950 via-blue-950 to-indigo-950', closeFn, bodyHtml }) {
            const modal = this.ensureFullScreenContainer(modalId);
            const activeStudio = STUDIOS.find(s => s.id === activeId) || STUDIOS[0];

            modal.innerHTML = `
                <!-- 상단 풀스크린 스튜디오 헤더 & 6대 스튜디오 스위처 -->
                <header class="bg-gradient-to-r ${headerGradient} text-white border-b border-white/10 shadow-md shrink-0">
                    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-serif font-black text-base shadow-sm shrink-0">V</div>
                            <div>
                                <div class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">${badge}</div>
                                <h2 class="font-serif font-black text-base sm:text-xl leading-tight">${title}</h2>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('${activeStudio.bookId}')" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-xs cursor-pointer">
                                📚 전용 부교재 스튜디오
                            </button>
                            <button type="button" onclick="${closeFn}" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 cursor-pointer">
                                ✕ 스튜디오 나가기
                            </button>
                        </div>
                    </div>
                    <div class="bg-black/25 border-t border-white/10">
                        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                            ${STUDIOS.map(s => `
                                <button type="button" onclick="window.GoalStudioShell.switchTo('${s.id}')" class="shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    s.id === activeId
                                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                                }">
                                    ${s.icon} ${s.label}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </header>

                <!-- 풀스크린 워크스페이스 본문 -->
                <main class="flex-1 overflow-y-auto bg-slate-100">
                    <div class="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
                        ${bodyHtml}
                    </div>
                </main>
            `;
        }
    };
})(window);
