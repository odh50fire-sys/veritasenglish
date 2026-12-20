/**
 * Veritas English - 예비고·특목고 아카데믹 브릿지 30일 승급 캠프 엔진
 */
(function (global) {
    class PrepHighBridgeEngine {
        constructor() {
            this.selectedDay = 1;
            this.freeBrowse = false;
            this.step = 1; // 1: 학술어휘 -> 2: 비문학 정독 -> 3: 1문장 논지 요약
        }

        getDays() {
            return Array.isArray(global.PREP_HIGH_BRIDGE_DATA) ? global.PREP_HIGH_BRIDGE_DATA : [];
        }

        getUid() {
            return (global.storage && global.storage.userRegistry && global.storage.userRegistry.activeUserId) ||
                (global.storage && global.storage.currentProfileId) || 'user_default';
        }

        getKey() {
            return `veritas_${this.getUid()}_bridge_progress_v1`;
        }

        loadProgress() {
            try {
                const raw = localStorage.getItem(this.getKey());
                return raw ? JSON.parse(raw) : { completedDays: [], summaries: {} };
            } catch (e) {
                return { completedDays: [], summaries: {} };
            }
        }

        saveProgress(prog) {
            try {
                localStorage.setItem(this.getKey(), JSON.stringify(prog));
            } catch (e) {}
        }

        open(dayNum = null) {
            const prog = this.loadProgress();
            const nextDay = Math.min(30, (prog.completedDays || []).length + 1);
            this.selectedDay = dayNum || nextDay;
            this.step = 1;

            let modal = document.getElementById('modal-prep-bridge');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-prep-bridge';
                modal.className = 'fixed inset-0 z-[9971] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            this.renderModal();
        }

        close() {
            const modal = document.getElementById('modal-prep-bridge');
            if (modal) modal.classList.add('hidden');
        }

        selectDay(d) {
            const prog = this.loadProgress();
            const maxUnlocked = Math.min(30, (prog.completedDays || []).length + 1);
            if (!this.freeBrowse && d > maxUnlocked) {
                alert(`Day ${maxUnlocked}을 먼저 완료하거나 [자유 복습 모드]를 켜 주세요!`);
                return;
            }
            this.selectedDay = d;
            this.step = 1;
            this.renderModal();
        }

        toggleFreeBrowse() {
            this.freeBrowse = !this.freeBrowse;
            this.renderModal();
        }

        setStep(s) {
            this.step = s;
            this.renderModal();
        }

        completeDay() {
            const summaryText = (document.getElementById('bridge-summary-input')?.value || '').trim();
            if (summaryText.length < 10) {
                alert('1문장 영어 논지 요약을 10자 이상 작성해 주세요.');
                return;
            }
            const prog = this.loadProgress();
            if (!prog.completedDays.includes(this.selectedDay)) {
                prog.completedDays.push(this.selectedDay);
                if (global.storage && typeof global.storage.addExp === 'function') {
                    global.storage.addExp(40, `예비고·특목고 브릿지 Day ${this.selectedDay} 승급 완료`);
                }
            }
            prog.summaries[this.selectedDay] = summaryText;
            this.saveProgress(prog);
            this.renderModal();
        }

        makeWordsClickable(text) {
            return String(text || '').replace(/([A-Za-z][A-Za-z'-]*)/g, (m) => {
                const safe = m.replace(/'/g, "\\'");
                return `<span onclick="if(window.readingEngine && window.readingEngine.openWordInspector){ window.readingEngine.openWordInspector('${safe}', '', ''); } else if(window.tts){ window.tts.speak('${safe}'); }" class="cursor-pointer hover:text-indigo-700 hover:underline decoration-indigo-400 underline-offset-2">${m}</span>`;
            });
        }

        renderModal() {
            const modal = document.getElementById('modal-prep-bridge');
            if (!modal) return;
            const days = this.getDays();
            const cur = days.find(x => x.day === this.selectedDay) || days[0];
            const prog = this.loadProgress();
            const maxUnlocked = Math.min(30, (prog.completedDays || []).length + 1);
            const savedSummary = (prog.summaries && prog.summaries[cur.day]) || '';
            const isDone = prog.completedDays.includes(cur.day);

            modal.innerHTML = `
                <div class="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-indigo-950 via-blue-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">PRE-HIGH &amp; SPECIAL HIGH SCHOOL CAMP</span>
                            <h3 class="font-serif font-black text-lg">🎯 예비고·특목고 아카데믹 브릿지 30일 승급 캠프</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('prep-bridge-book')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">📚 30일 캠프북</button>
                            <button type="button" onclick="window.prepHighBridge.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto space-y-4 text-sm">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="text-xs font-bold text-slate-700">
                                승급 현황: <span class="text-indigo-700 font-mono">${prog.completedDays.length} / 30 Days 완료</span>
                            </div>
                            <button type="button" onclick="window.prepHighBridge.toggleFreeBrowse()" class="px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer ${this.freeBrowse ? 'bg-amber-400 border-amber-500 text-slate-950' : 'bg-slate-100 border-slate-200 text-slate-700'}">
                                ${this.freeBrowse ? '🔓 자유 복습 모드 ON' : '🔒 순차 승급 모드'}
                            </button>
                        </div>

                        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                            ${days.map(d => {
                                const done = prog.completedDays.includes(d.day);
                                const locked = !this.freeBrowse && d.day > maxUnlocked;
                                const active = d.day === cur.day;
                                return `
                                    <button type="button" onclick="window.prepHighBridge.selectDay(${d.day})" class="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                                        active ? 'bg-indigo-900 text-amber-300 border-indigo-900' :
                                        done ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                        locked ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    }">
                                        ${done ? '✓' : (locked ? '🔒' : '')} D${String(d.day).padStart(2, '0')}
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span class="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 text-[10px] font-bold">Week ${cur.week} · ${cur.theme}</span>
                                    <h4 class="font-serif font-black text-base sm:text-lg text-slate-900 mt-1">${cur.title}</h4>
                                </div>
                                <div class="inline-flex p-1 rounded-xl bg-white border border-slate-200 text-xs font-bold">
                                    <button type="button" onclick="window.prepHighBridge.setStep(1)" class="px-3 py-1.5 rounded-lg cursor-pointer ${this.step === 1 ? 'bg-indigo-900 text-white' : 'text-slate-600'}">1. 학술 어휘</button>
                                    <button type="button" onclick="window.prepHighBridge.setStep(2)" class="px-3 py-1.5 rounded-lg cursor-pointer ${this.step === 2 ? 'bg-indigo-900 text-white' : 'text-slate-600'}">2. 비문학 정독</button>
                                    <button type="button" onclick="window.prepHighBridge.setStep(3)" class="px-3 py-1.5 rounded-lg cursor-pointer ${this.step === 3 ? 'bg-indigo-900 text-white' : 'text-slate-600'}">3. 논지 요약</button>
                                </div>
                            </div>

                            ${this.step === 1 ? `
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    ${cur.vocab.map(v => `
                                        <div class="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                                            <div>
                                                <div class="font-serif font-bold text-slate-900">${v.w} <span class="text-xs font-mono text-slate-400">${v.p}</span></div>
                                                <div class="text-xs text-slate-600">${v.m}</div>
                                            </div>
                                            <button type="button" onclick="window.tts && window.tts.speak('${v.w}')" class="p-2 rounded-lg bg-slate-100 hover:bg-indigo-100 text-indigo-800 text-xs font-bold cursor-pointer">🔊</button>
                                        </div>
                                    `).join('')}
                                </div>
                                <div class="flex justify-end">
                                    <button type="button" onclick="window.prepHighBridge.setStep(2)" class="px-4 py-2 rounded-xl bg-indigo-700 text-white text-xs font-bold cursor-pointer">2단계 비문학 지문 읽기 →</button>
                                </div>
                            ` : this.step === 2 ? `
                                <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
                                    <div class="flex items-center justify-between text-xs">
                                        <span class="font-bold text-indigo-900">📖 고1·특목 아카데믹 지문 (단어 클릭 시 사전 연동)</span>
                                        <button type="button" onclick="window.tts && window.tts.speak(this.dataset.txt)" data-txt="${cur.passageEn.replace(/"/g, '&quot;')}" class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-bold cursor-pointer">🔊 원어민 듣기</button>
                                    </div>
                                    <p class="font-serif text-base leading-relaxed text-slate-900">${this.makeWordsClickable(cur.passageEn)}</p>
                                    <details class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg">
                                        <summary class="cursor-pointer font-bold text-slate-700">한국어 해석 확인하기</summary>
                                        <p class="mt-1.5 leading-relaxed">${cur.passageKo}</p>
                                    </details>
                                </div>
                                <div class="flex justify-end">
                                    <button type="button" onclick="window.prepHighBridge.setStep(3)" class="px-4 py-2 rounded-xl bg-indigo-700 text-white text-xs font-bold cursor-pointer">3단계 영어 논지 요약 →</button>
                                </div>
                            ` : `
                                <div class="space-y-3">
                                    <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950">
                                        <strong>🎯 미션:</strong> 방금 읽은 지문의 핵심 주장을 아래 키워드를 활용해 영어로 1문장 요약하세요.<br>
                                        <span class="font-mono text-indigo-700">권장 키워드: ${cur.keywords.join(', ')}</span>
                                    </div>
                                    <textarea id="bridge-summary-input" rows="3" placeholder="Write a one-sentence summary in English..." class="w-full p-3 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-600">${savedSummary}</textarea>
                                    <div class="flex flex-wrap items-center justify-between gap-2">
                                        <button type="button" onclick="document.getElementById('bridge-model-ans').classList.toggle('hidden')" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">💡 모범 요약문 확인</button>
                                        <button type="button" onclick="window.prepHighBridge.completeDay()" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer">
                                            ${isDone ? '✓ 요약 업데이트' : '🏆 Day 완료 & 다음 단계 해금 (+40 EXP)'}
                                        </button>
                                    </div>
                                    <div id="bridge-model-ans" class="hidden p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 font-serif">
                                        <strong>모범 요약:</strong> ${cur.modelSummary}
                                    </div>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }
    }

    global.prepHighBridge = new PrepHighBridgeEngine();
})(window);
