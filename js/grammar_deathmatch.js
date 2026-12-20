/**
 * Veritas English - 문법 데스매치 & '왜 틀렸지?' X-Ray 오답 해부실
 * (Grammar Deathmatch & X-Ray Clue Analyzer)
 */
(function (global) {
    class GrammarDeathmatchEngine {
        constructor() {
            this.selectedLevel = 'all';
            this.rounds = [];
            this.idx = 0;
            this.score = 0;
            this.combo = 0;
            this.answered = false;
            this.lastChoice = null;
        }

        getDatasets() {
            return Array.isArray(global.GRAMMAR_DEATHMATCH_DATA) ? global.GRAMMAR_DEATHMATCH_DATA : [];
        }

        startRound(level = 'all') {
            this.selectedLevel = level;
            const sets = this.getDatasets().filter(d => level === 'all' || d.level === level);
            const pool = [];
            sets.forEach(s => {
                (s.items || []).forEach(it => {
                    pool.push({
                        ...it,
                        topicTitle: s.title,
                        level: s.level,
                        tag: s.tag,
                        rule: s.rule
                    });
                });
            });
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            this.rounds = pool.slice(0, 10);
            this.idx = 0;
            this.score = 0;
            this.combo = 0;
            this.answered = false;
            this.lastChoice = null;
        }

        open(level = 'all') {
            this.startRound(level);
            let modal = document.getElementById('modal-grammar-deathmatch');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-grammar-deathmatch';
                modal.className = 'fixed inset-0 z-[9970] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            this.renderModal();
        }

        close() {
            const modal = document.getElementById('modal-grammar-deathmatch');
            if (modal) modal.classList.add('hidden');
        }

        choose(optIdx) {
            if (this.answered || !this.rounds[this.idx]) return;
            const cur = this.rounds[this.idx];
            this.answered = true;
            this.lastChoice = optIdx;

            if (optIdx === cur.ans) {
                this.score++;
                this.combo++;
            } else {
                this.combo = 0;
                if (global.grammarClinicEngine && typeof global.grammarClinicEngine.recordWeakTag === 'function') {
                    global.grammarClinicEngine.recordWeakTag(cur.tag || '핵심 구문·어법');
                }
                if (global.storage && typeof global.storage.recordWrongAnswer === 'function') {
                    global.storage.recordWrongAnswer({
                        sourceType: 'grammar',
                        passageTitle: `[데스매치] ${cur.topicTitle}`,
                        questionText: cur.q,
                        userChoice: cur.options[optIdx],
                        correctChoice: cur.options[cur.ans],
                        explanation: cur.exp
                    });
                }
            }
            this.renderModal();
        }

        next() {
            if (this.idx < this.rounds.length - 1) {
                this.idx++;
                this.answered = false;
                this.lastChoice = null;
                this.renderModal();
            } else {
                if (global.storage && typeof global.storage.addExp === 'function') {
                    global.storage.addExp(this.score * 5 + 10, `문법 데스매치 10라운드 완주 (${this.score}/${this.rounds.length})`);
                }
                if (global.grammarClinicEngine && typeof global.grammarClinicEngine.renderWeaknessRadarStrip === 'function') {
                    global.grammarClinicEngine.renderWeaknessRadarStrip();
                }
                this.idx = this.rounds.length;
                this.renderModal();
            }
        }

        formatXRaySentence(q, clue) {
            if (!this.answered || !clue) return q;
            const safe = clue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return q.replace(new RegExp(`(${safe})`, 'i'), '<span class="px-1.5 py-0.5 rounded bg-rose-500 text-white font-black shadow-sm animate-pulse">🔍 X-Ray: $1</span>');
        }

        renderModal() {
            const modal = document.getElementById('modal-grammar-deathmatch');
            if (!modal) return;
            const isFinished = this.idx >= this.rounds.length;
            const cur = this.rounds[this.idx];

            modal.innerHTML = `
                <div class="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-rose-950 via-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-rose-300 font-bold">X-RAY GRAMMAR DEATHMATCH</span>
                            <h3 class="font-serif font-black text-lg">⚔️ 문법 데스매치 &amp; X-Ray 오답 해부실</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('grammar-deathmatch-book')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">📚 X-Ray 북</button>
                            <button type="button" onclick="window.grammarDeathmatch.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto space-y-4 text-sm">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="inline-flex gap-1 p-1 rounded-xl bg-slate-100 text-xs font-bold">
                                ${[['all', '전체'], ['입문', '입문'], ['실전', '실전'], ['킬러', '킬러']].map(([lv, label]) => `
                                    <button type="button" onclick="window.grammarDeathmatch.open('${lv}')" class="px-3 py-1 rounded-lg cursor-pointer ${this.selectedLevel === lv ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}">${label}</button>
                                `).join('')}
                            </div>
                            <div class="text-xs font-mono font-bold text-slate-700">
                                점수: <span class="text-emerald-700">${this.score}</span> / ${this.rounds.length} · 🔥 ${this.combo}콤보
                            </div>
                        </div>

                        ${isFinished ? `
                            <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 text-center space-y-3">
                                <div class="text-3xl">🏆</div>
                                <h4 class="font-serif font-black text-xl text-slate-900">데스매치 10라운드 완료!</h4>
                                <p class="text-sm text-slate-700">최종 성적: <strong class="text-emerald-700">${this.score} / ${this.rounds.length}</strong> (오답은 문법 취약 레이더 &amp; 오답노트에 자동 기록되었습니다)</p>
                                <button type="button" onclick="window.grammarDeathmatch.open('${this.selectedLevel}')" class="px-5 py-2.5 rounded-xl bg-slate-900 text-amber-300 text-xs font-bold cursor-pointer">🔄 새 라운드 도전하기</button>
                            </div>
                        ` : cur ? `
                            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                                <div class="flex items-center justify-between text-xs">
                                    <span class="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 font-bold">${cur.level} · ${cur.topicTitle}</span>
                                    <span class="font-mono text-slate-500">Round ${this.idx + 1} / ${this.rounds.length}</span>
                                </div>
                                <div class="p-4 rounded-xl bg-white border border-slate-200 font-serif text-base sm:text-lg text-slate-900 leading-relaxed">
                                    ${this.formatXRaySentence(cur.q, cur.clue)}
                                </div>
                                <div class="grid grid-cols-2 gap-3">
                                    ${cur.options.map((opt, oIdx) => {
                                        let cls = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-600';
                                        if (this.answered) {
                                            if (oIdx === cur.ans) cls = 'bg-emerald-600 border-emerald-700 text-white';
                                            else if (oIdx === this.lastChoice) cls = 'bg-rose-600 border-rose-700 text-white';
                                            else cls = 'bg-slate-100 border-slate-200 text-slate-400';
                                        }
                                        return `
                                            <button type="button" onclick="window.grammarDeathmatch.choose(${oIdx})" ${this.answered ? 'disabled' : ''} class="py-3.5 px-4 rounded-xl border-2 font-serif font-bold text-base transition-all cursor-pointer ${cls}">
                                                ${opt}
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                                ${this.answered ? `
                                    <div class="p-4 rounded-xl ${this.lastChoice === cur.ans ? 'bg-emerald-50 border border-emerald-200 text-emerald-950' : 'bg-rose-50 border border-rose-200 text-rose-950'} space-y-1.5 text-xs">
                                        <div class="font-bold text-sm">${this.lastChoice === cur.ans ? '✅ 정답! 결정적 단서를 정확히 찾았습니다.' : '❌ 오답! X-Ray가 비춘 붉은 단서를 확인하세요.'}</div>
                                        <div><strong>핵심 판별 공식:</strong> ${cur.rule}</div>
                                        <div class="text-slate-700">${cur.exp}</div>
                                        <div class="pt-2 flex justify-end">
                                            <button type="button" onclick="window.grammarDeathmatch.next()" class="px-4 py-2 rounded-xl bg-slate-900 text-amber-300 font-bold cursor-pointer">
                                                ${this.idx < this.rounds.length - 1 ? '다음 라운드 →' : '결과 확인 →'}
                                            </button>
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }
    }

    global.grammarDeathmatch = new GrammarDeathmatchEngine();
})(window);
