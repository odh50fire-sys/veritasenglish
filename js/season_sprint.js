/**
 * Veritas English — 1분 스피킹 & 어휘 타임어택 시즌 챌린지 (v1.0)
 * - ISO 주차 기반 6대 시즌 테마 자동 로테이션
 * - 60초 카운트다운 + 연속 콤보 배율(x1~x4) + 개인 최고 기록(PB) & 트로피 배지
 */

class SeasonSprintEngine {
    constructor() {
        this.timerId = null;
        this.timeLeft = 60;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.correctCount = 0;
        this.totalCount = 0;
        this.pool = [];
        this.currentQ = null;
        this.isRunning = false;
        this.selectedThemeIdx = null;
    }

    getIsoWeekNumber(d = new Date()) {
        const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const dayNum = date.getUTCDay() || 7;
        date.setUTCDate(date.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
        return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
    }

    getThemes() {
        return [
            { id: 'phrasal', title: '🔥 필수 구동사 1분 컷', desc: '원어민이 매일 쓰는 핵심 구동사 스피드 매칭', badge: 'PHRASAL VERBS' },
            { id: 'usuk', title: '🇬🇧🇺🇸 미국 vs 영국 표현 배틀', desc: '리얼 토크·영국식 미디어 어휘 스위치 챌린지', badge: 'US vs UK' },
            { id: 'confusable', title: '⚖️ 혼동 어휘 함정 피하기', desc: '헷갈리는 유사 철자·유의어 1초 판별', badge: 'CONFUSABLES' },
            { id: 'news', title: '📰 글로벌 시사·뉴스 어휘 스프린트', desc: 'Veritas Times 핵심 시사 어휘 타임어택', badge: 'NEWS VOCA' },
            { id: 'media_all', title: '🎬 할리우드·시트콤 리얼 회화 640', desc: '원어민 실전 회화 표현 1초 뜻 매칭', badge: 'REAL MEDIA' },
            { id: 'my_words', title: '📚 내 단어장 서바이벌 어택', desc: '내 단어장·취약 단어 중심 개인 맞춤 스프린트', badge: 'PERSONAL DECK' }
        ];
    }

    getCurrentSeasonTheme() {
        const themes = this.getThemes();
        const week = this.getIsoWeekNumber();
        const idx = this.selectedThemeIdx !== null ? this.selectedThemeIdx : (week % themes.length);
        return { ...themes[idx], week, idx };
    }

    getStatsKey() {
        const uid = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
        return `veritas_${uid}_season_sprint_pb`;
    }

    getPersonalBest() {
        try {
            const raw = localStorage.getItem(this.getStatsKey());
            return raw ? JSON.parse(raw) : { bestScore: 0, totalRuns: 0, trophies: 0 };
        } catch (e) {
            return { bestScore: 0, totalRuns: 0, trophies: 0 };
        }
    }

    saveRunStats(score) {
        const pb = this.getPersonalBest();
        pb.totalRuns = (pb.totalRuns || 0) + 1;
        let isNewRecord = false;
        if (score > (pb.bestScore || 0)) {
            pb.bestScore = score;
            isNewRecord = true;
        }
        if (score >= 150) {
            pb.trophies = (pb.trophies || 0) + 1;
        }
        try {
            localStorage.setItem(this.getStatsKey(), JSON.stringify(pb));
        } catch (e) {}
        return { pb, isNewRecord };
    }

    buildPool(themeId) {
        let items = [];
        const mediaBank = window.NATIVE_MEDIA_EXPRESSIONS_BANK || [];
        if (themeId === 'phrasal') {
            items = mediaBank.filter(e => e.seriesId === 'media-phrasal').map(e => ({ prompt: e.title, answer: e.koreanMeaning }));
        } else if (themeId === 'usuk') {
            items = mediaBank.filter(e => e.seriesId === 'media-usuk').map(e => ({ prompt: e.title, answer: e.koreanMeaning }));
        } else if (themeId === 'confusable') {
            const cw = window.CONFUSABLE_WORDS_BANK || [];
            cw.forEach(p => {
                items.push({ prompt: p.wordA.word, answer: p.wordA.meaning });
                items.push({ prompt: p.wordB.word, answer: p.wordB.meaning });
            });
        } else if (themeId === 'news') {
            const news = window.VERITAS_NEWS_ARCHIVE || [];
            news.forEach(a => (a.vocab || []).forEach(v => items.push({ prompt: v.word, answer: v.meaning })));
        } else if (themeId === 'my_words') {
            const words = (window.storage && window.storage.words) || [];
            items = words.filter(w => !w.isReadingPassage && !w.isGrammarUnit).map(w => ({ prompt: w.word, answer: w.meaning }));
        }
        if (items.length < 10) {
            items = mediaBank.slice(0, 120).map(e => ({ prompt: e.title, answer: e.koreanMeaning }));
        }
        return items.filter(x => x.prompt && x.answer);
    }

    open() {
        this.stopTimer();
        this.isRunning = false;
        let modal = document.getElementById('modal-season-sprint');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-season-sprint';
            modal.className = 'fixed inset-0 z-[9965] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
            document.body.appendChild(modal);
        }
        document.body.style.overflow = 'hidden';
        this.renderModal('intro');
    }

    close() {
        this.stopTimer();
        this.isRunning = false;
        const modal = document.getElementById('modal-season-sprint');
        if (modal) modal.remove();
        document.body.style.overflow = '';
    }

    stopTimer() {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    startSprint(themeIdx = null) {
        if (themeIdx !== null) this.selectedThemeIdx = themeIdx;
        const theme = this.getCurrentSeasonTheme();
        this.pool = this.buildPool(theme.id);
        this.timeLeft = 60;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.correctCount = 0;
        this.totalCount = 0;
        this.isRunning = true;
        this.nextQuestion();

        this.stopTimer();
        this.timerId = setInterval(() => {
            this.timeLeft--;
            if (this.timeLeft <= 0) {
                this.finishSprint();
            } else {
                const timerEl = document.getElementById('sprint-timer-val');
                if (timerEl) timerEl.textContent = `${this.timeLeft}s`;
            }
        }, 1000);
    }

    nextQuestion() {
        if (this.pool.length < 4) return;
        const q = this.pool[Math.floor(Math.random() * this.pool.length)];
        const distractors = [];
        let guard = 0;
        while (distractors.length < 3 && guard < 40) {
            guard++;
            const cand = this.pool[Math.floor(Math.random() * this.pool.length)];
            if (cand.answer !== q.answer && !distractors.includes(cand.answer)) {
                distractors.push(cand.answer);
            }
        }
        const options = [q.answer, ...distractors].sort(() => Math.random() - 0.5);
        this.currentQ = { ...q, options };
        this.renderModal('playing');
    }

    submitAnswer(opt) {
        if (!this.isRunning || !this.currentQ) return;
        this.totalCount++;
        if (opt === this.currentQ.answer) {
            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.correctCount++;
            const mult = Math.min(4, 1 + Math.floor(this.combo / 3));
            this.score += 10 * mult;
        } else {
            this.combo = 0;
        }
        this.nextQuestion();
    }

    speakCurrentPrompt() {
        if (this.currentQ && window.tts) window.tts.speak(this.currentQ.prompt);
    }

    finishSprint() {
        this.stopTimer();
        this.isRunning = false;
        const { pb, isNewRecord } = this.saveRunStats(this.score);
        const acc = this.totalCount > 0 ? Math.round((this.correctCount / this.totalCount) * 100) : 0;
        const expEarned = Math.max(10, Math.min(60, Math.round(this.score / 5)));

        if (window.storage) {
            if (typeof window.storage.recordHistoryLog === 'function') {
                window.storage.recordHistoryLog({
                    type: 'wordrush',
                    title: `1분 시즌 챌린지: ${this.getCurrentSeasonTheme().title}`,
                    detail: `${this.score}점 (최고 콤보 ${this.maxCombo} • ${this.correctCount}/${this.totalCount})`,
                    score: this.correctCount,
                    total: this.totalCount || 1,
                    wordCount: this.totalCount,
                    accuracy: acc,
                    actionTab: 'quiz'
                });
            }
            if (typeof window.storage.addExp === 'function') {
                window.storage.addExp(expEarned, `1분 시즌 챌린지 완주 (${this.score}점)`);
            }
        }
        this.renderModal('result', { pb, isNewRecord, acc, expEarned });
    }

    esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    escArg(s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
    }

    renderModal(state, extra = {}) {
        const modal = document.getElementById('modal-season-sprint');
        if (!modal) return;
        const theme = this.getCurrentSeasonTheme();
        const pb = this.getPersonalBest();

        let bodyHtml = '';
        if (state === 'intro') {
            const themes = this.getThemes();
            bodyHtml = `
                <div class="space-y-5">
                    <div class="p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-indigo-500/15 border border-amber-300/60 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono text-[10px] font-black">SEASON WEEK ${theme.week}</span>
                            <h4 class="font-serif font-black text-xl text-slate-900 mt-1">${theme.title}</h4>
                            <p class="text-xs text-slate-600 mt-0.5">${theme.desc}</p>
                        </div>
                        <div class="flex items-center gap-3 text-center">
                            <div class="px-3.5 py-2 rounded-xl bg-white border border-slate-200">
                                <div class="text-[10px] font-mono text-slate-400">PERSONAL BEST</div>
                                <div class="font-mono font-black text-lg text-blue-900">${pb.bestScore || 0}</div>
                            </div>
                            <div class="px-3.5 py-2 rounded-xl bg-white border border-slate-200">
                                <div class="text-[10px] font-mono text-slate-400">TROPHIES</div>
                                <div class="font-mono font-black text-lg text-amber-600">🏆 ${pb.trophies || 0}</div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="text-xs font-bold text-slate-600 mb-2">도전할 시즌 테마 선택:</div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            ${themes.map((t, i) => `
                                <button type="button" onclick="window.seasonSprintEngine.selectedThemeIdx=${i}; window.seasonSprintEngine.renderModal('intro')"
                                    class="p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${theme.idx === i ? 'bg-slate-900 text-white border-amber-400 shadow-md' : 'bg-white border-slate-200 hover:bg-slate-50'}">
                                    <div class="text-xs font-serif font-black">${t.title}</div>
                                    <div class="text-[11px] ${theme.idx === i ? 'text-slate-300' : 'text-slate-500'} mt-0.5">${t.desc}</div>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <button type="button" onclick="window.seasonSprintEngine.startSprint()"
                        class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-800 hover:to-indigo-800 text-white font-serif font-black text-base shadow-lg cursor-pointer">
                        ⚡ 60초 타임어택 시작하기!
                    </button>
                </div>
            `;
        } else if (state === 'playing' && this.currentQ) {
            const mult = Math.min(4, 1 + Math.floor(this.combo / 3));
            bodyHtml = `
                <div class="space-y-5">
                    <div class="grid grid-cols-3 gap-3 text-center">
                        <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                            <div class="text-[10px] font-mono text-rose-700 font-bold">남은 시간</div>
                            <div id="sprint-timer-val" class="font-mono font-black text-2xl text-rose-700">${this.timeLeft}s</div>
                        </div>
                        <div class="p-3 rounded-2xl bg-blue-50 border border-blue-200">
                            <div class="text-[10px] font-mono text-blue-700 font-bold">SCORE</div>
                            <div class="font-mono font-black text-2xl text-blue-950">${this.score}</div>
                        </div>
                        <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                            <div class="text-[10px] font-mono text-amber-800 font-bold">COMBO (x${mult})</div>
                            <div class="font-mono font-black text-2xl text-amber-700">🔥 ${this.combo}</div>
                        </div>
                    </div>

                    <div class="p-6 rounded-3xl bg-slate-900 text-white text-center space-y-3">
                        <span class="text-[10px] font-mono text-amber-300 uppercase">${theme.badge}</span>
                        <div class="font-serif font-black text-2xl sm:text-3xl">${this.esc(this.currentQ.prompt)}</div>
                        <button type="button" onclick="window.seasonSprintEngine.speakCurrentPrompt()"
                            class="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer">
                            🔊 발음 듣기
                        </button>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        ${this.currentQ.options.map(opt => `
                            <button type="button" onclick="window.seasonSprintEngine.submitAnswer('${this.escArg(opt)}')"
                                class="p-4 rounded-2xl bg-white hover:bg-blue-50 border-2 border-slate-200 hover:border-blue-900 text-left text-sm font-bold text-slate-900 transition-all cursor-pointer active:scale-98">
                                ${this.esc(opt)}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else {
            bodyHtml = `
                <div class="text-center space-y-4 py-4">
                    <div class="text-5xl">${extra.isNewRecord ? '👑' : '🏆'}</div>
                    <h4 class="font-serif font-black text-2xl text-slate-900">
                        ${extra.isNewRecord ? '신기록 달성! NEW PERSONAL BEST!' : '1분 시즌 챌린지 완주!'}
                    </h4>
                    <div class="font-mono font-black text-4xl text-blue-900">${this.score}점</div>
                    <div class="flex justify-center gap-4 text-xs font-mono text-slate-600">
                        <span>정답: ${this.correctCount}/${this.totalCount} (${extra.acc}%)</span>
                        <span>최고 콤보: ${this.maxCombo}</span>
                        <span class="text-emerald-700 font-bold">+${extra.expEarned} EXP</span>
                    </div>
                    <div class="flex justify-center gap-2 pt-3">
                        <button type="button" onclick="window.seasonSprintEngine.startSprint()" class="px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold cursor-pointer">🔁 한 번 더 도전</button>
                        <button type="button" onclick="window.seasonSprintEngine.close()" class="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer">닫기</button>
                    </div>
                </div>
            `;
        }

        modal.innerHTML = `
            <div class="w-full max-w-2xl bg-slate-50 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
                    <div class="font-serif font-black text-sm">⚔️ 1분 스피킹 &amp; 어휘 시즌 챌린지</div>
                    <button type="button" onclick="window.seasonSprintEngine.close()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">✕</button>
                </div>
                <div class="p-5 sm:p-6">${bodyHtml}</div>
            </div>
        `;
    }
}

window.seasonSprintEngine = new SeasonSprintEngine();
