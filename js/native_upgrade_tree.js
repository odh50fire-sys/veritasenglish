/**
 * Veritas English - 콩글리시 → 원어민 5단계 표현 업그레이드 트리 엔진
 */
(function (global) {
    class NativeUpgradeTreeEngine {
        constructor() {
            this.selectedId = null;
        }

        getTrees() {
            return Array.isArray(global.NATIVE_UPGRADE_TREE_DATA) ? global.NATIVE_UPGRADE_TREE_DATA : [];
        }

        open(id = null) {
            const list = this.getTrees();
            this.selectedId = id || (list[0] && list[0].id) || null;

            let modal = document.getElementById('modal-native-upgrade-tree');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-native-upgrade-tree';
                modal.className = 'fixed inset-0 z-[9972] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            this.renderModal();
        }

        close() {
            const modal = document.getElementById('modal-native-upgrade-tree');
            if (modal) modal.classList.add('hidden');
        }

        selectTree(id) {
            this.selectedId = id;
            this.renderModal();
        }

        practiceShadowing(text, ko) {
            if (global.speechShadowingEngine && typeof global.speechShadowingEngine.openModal === 'function') {
                global.speechShadowingEngine.openModal(text, ko);
            } else if (global.tts) {
                global.tts.speak(text);
            }
        }

        renderModal() {
            const modal = document.getElementById('modal-native-upgrade-tree');
            if (!modal) return;
            const list = this.getTrees();
            const cur = list.find(t => t.id === this.selectedId) || list[0];
            if (!cur) return;

            modal.innerHTML = `
                <div class="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-amber-900 via-orange-900 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">NATIVE EXPRESSION UPGRADE TREE</span>
                            <h3 class="font-serif font-black text-lg">🌳 콩글리시 → 원어민 5단계 표현 업그레이드 트리</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('native-upgrade-book')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">📚 5단계 표현북</button>
                            <button type="button" onclick="window.nativeUpgradeTree.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto space-y-5 text-sm">
                        <div class="flex flex-wrap gap-2">
                            ${list.map(t => `
                                <button type="button" onclick="window.nativeUpgradeTree.selectTree('${t.id}')" class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                                    t.id === cur.id ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                                }">
                                    "${t.baseKonglish}"
                                </button>
                            `).join('')}
                        </div>

                        <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div class="text-[10px] font-mono font-bold text-rose-700 uppercase">Before • 한국인이 습관적으로 쓰는 기본 직역</div>
                                <div class="font-serif font-black text-lg text-rose-950 mt-0.5">"${cur.baseKonglish}" <span class="text-xs font-sans font-normal text-rose-700 ml-1">(${cur.baseKo})</span></div>
                            </div>
                            <span class="px-3 py-1 rounded-full bg-white border border-rose-200 text-xs font-bold text-rose-800">👇 아래 5갈래로 업그레이드</span>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                            ${cur.branches.map(b => `
                                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-400 transition-all space-y-2">
                                    <div class="flex items-center justify-between">
                                        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">${b.tone}</span>
                                        <div class="flex items-center gap-1">
                                            <button type="button" onclick="window.tts && window.tts.speak(this.dataset.txt, 'en-US')" data-txt="${b.en.replace(/"/g, '&quot;')}" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold hover:bg-blue-50 cursor-pointer">🇺🇸</button>
                                            <button type="button" onclick="window.tts && window.tts.speak(this.dataset.txt, 'en-GB')" data-txt="${b.en.replace(/"/g, '&quot;')}" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold hover:bg-blue-50 cursor-pointer">🇬🇧</button>
                                            <button type="button" onclick="window.nativeUpgradeTree.practiceShadowing(this.dataset.txt, this.dataset.ko)" data-txt="${b.en.replace(/"/g, '&quot;')}" data-ko="${b.ko.replace(/"/g, '&quot;')}" class="px-2.5 py-1 rounded-lg bg-indigo-700 text-white text-[11px] font-bold hover:bg-indigo-800 cursor-pointer">🎙️ 쉐도잉</button>
                                        </div>
                                    </div>
                                    <div class="font-serif font-bold text-base text-slate-950">"${b.en}"</div>
                                    <div class="text-xs font-semibold text-slate-700">${b.ko}</div>
                                    <div class="text-[11px] text-indigo-800 bg-indigo-50/70 px-2.5 py-1.5 rounded-lg border border-indigo-100">💡 ${b.tip}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        }
    }

    global.nativeUpgradeTree = new NativeUpgradeTreeEngine();
})(window);
