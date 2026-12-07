/**
 * Veritas English — 나만의 혼동 어휘·유의어 비교 스튜디오 (v1.0)
 * - 60쌍(120+ 어휘) 유사 철자 · 뉘앙스 차이 · 수능/내신 고빈출 혼동어 1:1 정복
 * - 1초 비교 카드 + 문맥 빈칸 2지선다 퀴즈 + 내 단어장/SRS 원클릭 등록
 */

class ConfusableWordsStudio {
    constructor() {
        this.activeCat = 'all';
        this.mode = 'cards'; // 'cards' | 'quiz'
        this.quizIdx = 0;
        this.quizScore = 0;
        this.quizDeck = [];
        this.lastFeedback = null;
    }

    getPairs() {
        return Array.isArray(window.CONFUSABLE_WORDS_BANK) ? window.CONFUSABLE_WORDS_BANK : [];
    }

    esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    escArg(s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
    }

    open(cat = 'all') {
        this.activeCat = cat;
        this.mode = 'cards';
        let modal = document.getElementById('modal-confusable-words');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-confusable-words';
            modal.className = 'fixed inset-0 z-[9960] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
            document.body.appendChild(modal);
        }
        document.body.style.overflow = 'hidden';
        this.render();
    }

    close() {
        const modal = document.getElementById('modal-confusable-words');
        if (modal) modal.remove();
        document.body.style.overflow = '';
    }

    setCat(cat) {
        this.activeCat = cat;
        if (this.mode === 'quiz') this.startQuiz();
        else this.render();
    }

    startQuiz() {
        const pairs = this.getPairs().filter(p => this.activeCat === 'all' || p.category === this.activeCat);
        const shuffled = [...pairs].sort(() => Math.random() - 0.5).slice(0, 10);
        this.quizDeck = shuffled.map(p => {
            const pickA = Math.random() < 0.5;
            const target = pickA ? p.wordA : p.wordB;
            return {
                pair: p,
                answerWord: target.word,
                blankSentence: target.blank || target.example.replace(new RegExp(`\\b${target.word}\\b`, 'i'), '_______'),
                hintKo: target.exampleKo,
                options: [p.wordA.word, p.wordB.word]
            };
        });
        this.quizIdx = 0;
        this.quizScore = 0;
        this.lastFeedback = null;
        this.mode = 'quiz';
        this.render();
    }

    answerQuiz(chosenWord) {
        const q = this.quizDeck[this.quizIdx];
        if (!q || this.lastFeedback) return;
        const isCorrect = chosenWord.toLowerCase() === q.answerWord.toLowerCase();
        if (isCorrect) this.quizScore++;
        else if (window.wrongNote && typeof window.wrongNote.recordWrongWord === 'function') {
            window.wrongNote.recordWrongWord({
                word: `${q.pair.wordA.word} vs ${q.pair.wordB.word}`,
                meaning: `${q.pair.wordA.meaning} / ${q.pair.wordB.meaning}`,
                source: '혼동어휘 클리닉'
            });
        }
        this.lastFeedback = {
            isCorrect,
            chosenWord,
            correctWord: q.answerWord,
            diffSummary: q.pair.diffSummary
        };
        this.render();
    }

    nextQuizQuestion() {
        this.quizIdx++;
        this.lastFeedback = null;
        if (this.quizIdx >= this.quizDeck.length) {
            if (window.storage && typeof window.storage.addExp === 'function') {
                window.storage.addExp(20 + this.quizScore * 3, '혼동 어휘·유의어 퀴즈 완료');
            }
        }
        this.render();
    }

    savePairToDeck(pairId) {
        const p = this.getPairs().find(x => x.id === pairId);
        if (!p || !window.storage || typeof window.storage.addWord !== 'function') return;
        let added = 0;
        [p.wordA, p.wordB].forEach(item => {
            const exists = (window.storage.words || []).some(w => w.word.toLowerCase() === item.word.toLowerCase());
            if (!exists) {
                window.storage.addWord({
                    word: item.word,
                    meaning: item.meaning,
                    partOfSpeech: item.pos || '[어휘]',
                    example: item.example
                });
                added++;
            }
        });
        alert(added > 0 ? `✅ "${p.wordA.word}" / "${p.wordB.word}" (${added}단어)를 내 단어장에 등록했습니다!` : 'ℹ️ 두 단어 모두 이미 단어장에 등록되어 있습니다.');
    }

    render() {
        const modal = document.getElementById('modal-confusable-words');
        if (!modal) return;
        const all = this.getPairs();
        const filtered = all.filter(p => this.activeCat === 'all' || p.category === this.activeCat);

        const cats = [
            { id: 'all', label: `전체 (${all.length}쌍)` },
            { id: 'spelling', label: '🔤 유사 철자·발음' },
            { id: 'nuance', label: '💬 뉘앙스·용법 차이' },
            { id: 'exam', label: '🎓 내신·수능 고빈출' }
        ];

        let bodyHtml = '';
        if (this.mode === 'cards') {
            bodyHtml = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${filtered.map(p => `
                        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                            <div class="flex items-center justify-between gap-2">
                                <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 text-[10px] font-mono font-bold">${this.esc(p.categoryLabel)}</span>
                                <button type="button" onclick="window.confusableWordsStudio.savePairToDeck('${p.id}')"
                                    class="px-2.5 py-1 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-[10px] font-bold cursor-pointer">
                                    + 두 단어 모두 저장
                                </button>
                            </div>
                            <div class="grid grid-cols-2 gap-2.5">
                                ${[p.wordA, p.wordB].map((w, idx) => `
                                    <div class="p-3 rounded-xl ${idx === 0 ? 'bg-blue-50/70 border border-blue-200' : 'bg-amber-50/70 border border-amber-200'} space-y-1">
                                        <div class="flex items-center justify-between">
                                            <span class="font-serif font-black text-base ${idx === 0 ? 'text-blue-950' : 'text-amber-950'}">${this.esc(w.word)}</span>
                                            <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(w.word)}')" class="text-xs cursor-pointer">🔊</button>
                                        </div>
                                        <div class="text-[11px] font-bold text-slate-800">${this.esc(w.pos || '')} ${this.esc(w.meaning)}</div>
                                        <div class="text-[11px] text-slate-600 italic leading-snug">"${this.esc(w.example)}"</div>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="p-2.5 rounded-xl bg-slate-900 text-amber-200 text-xs leading-relaxed">
                                💡 <strong class="text-white">핵심 구분:</strong> ${this.esc(p.diffSummary)}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (this.quizIdx >= this.quizDeck.length) {
            bodyHtml = `
                <div class="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 my-8 shadow-sm">
                    <div class="text-4xl">🏆</div>
                    <h3 class="font-serif font-black text-xl text-slate-900">혼동 어휘 2지선다 퀴즈 완료!</h3>
                    <div class="font-mono font-black text-3xl text-blue-900">${this.quizScore} / ${this.quizDeck.length} 정답</div>
                    <p class="text-xs text-slate-500">틀린 혼동 어휘 쌍은 취약 단어장에 자동 기록되었습니다.</p>
                    <div class="flex justify-center gap-2 pt-2">
                        <button type="button" onclick="window.confusableWordsStudio.startQuiz()" class="px-4 py-2 rounded-xl bg-blue-900 text-white text-xs font-bold cursor-pointer">🔁 새 10문제 풀기</button>
                        <button type="button" onclick="window.confusableWordsStudio.mode='cards'; window.confusableWordsStudio.render()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer">📚 비교 카드로 돌아가기</button>
                    </div>
                </div>
            `;
        } else {
            const q = this.quizDeck[this.quizIdx];
            bodyHtml = `
                <div class="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-sm my-4">
                    <div class="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
                        <span>문제 ${this.quizIdx + 1} / ${this.quizDeck.length}</span>
                        <span>현재 점수: ${this.quizScore}</span>
                    </div>
                    <div class="p-5 rounded-2xl bg-slate-900 text-white space-y-2">
                        <div class="font-serif text-lg leading-relaxed">"${this.esc(q.blankSentence)}"</div>
                        <div class="text-xs text-slate-300">해석: ${this.esc(q.hintKo || '')}</div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        ${q.options.map(opt => {
                            let cls = 'bg-slate-50 hover:bg-blue-50 border-slate-200 text-slate-900';
                            if (this.lastFeedback) {
                                if (opt.toLowerCase() === this.lastFeedback.correctWord.toLowerCase()) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                                else if (opt === this.lastFeedback.chosenWord) cls = 'bg-rose-100 border-rose-500 text-rose-950';
                            }
                            return `
                                <button type="button" onclick="window.confusableWordsStudio.answerQuiz('${this.escArg(opt)}')"
                                    class="py-4 px-4 rounded-2xl border-2 font-serif font-black text-lg transition-all cursor-pointer ${cls}">
                                    ${this.esc(opt)}
                                </button>
                            `;
                        }).join('')}
                    </div>
                    ${this.lastFeedback ? `
                        <div class="p-4 rounded-2xl ${this.lastFeedback.isCorrect ? 'bg-emerald-50 border border-emerald-200 text-emerald-950' : 'bg-rose-50 border border-rose-200 text-rose-950'} space-y-2 text-xs">
                            <div class="font-bold text-sm">${this.lastFeedback.isCorrect ? '✅ 정확합니다!' : `❌ 정답은 "${this.esc(this.lastFeedback.correctWord)}" 입니다.`}</div>
                            <div>💡 ${this.esc(this.lastFeedback.diffSummary)}</div>
                            <button type="button" onclick="window.confusableWordsStudio.nextQuizQuestion()" class="mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer">
                                다음 문제 →
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        modal.innerHTML = `
            <div class="w-full max-w-5xl h-[90vh] bg-slate-50 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col">
                <div class="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div>
                        <div class="text-[10px] font-mono text-amber-300 font-bold">VERITAS CONFUSABLE WORDS CLINIC</div>
                        <h3 class="font-serif font-black text-base sm:text-lg">⚖️ 나만의 혼동 어휘·유의어 60쌍 비교 스튜디오</h3>
                    </div>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="window.confusableWordsStudio.mode='cards'; window.confusableWordsStudio.render()"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${this.mode === 'cards' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}">
                            📚 1:1 비교 카드
                        </button>
                        <button type="button" onclick="window.confusableWordsStudio.startQuiz()"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${this.mode === 'quiz' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}">
                            ⚡ 문맥 2지선다 퀴즈
                        </button>
                        <button type="button" onclick="window.confusableWordsStudio.close()" class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer">✕</button>
                    </div>
                </div>

                <div class="px-5 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
                    ${cats.map(c => `
                        <button type="button" onclick="window.confusableWordsStudio.setCat('${c.id}')"
                            class="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${this.activeCat === c.id ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                            ${c.label}
                        </button>
                    `).join('')}
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-6">
                    ${bodyHtml}
                </div>
            </div>
        `;
    }
}

window.confusableWordsStudio = new ConfusableWordsStudio();
