/**
 * Veritas English — 자체 제작 영어 뉴스 방송 & 영자 신문 스튜디오 (v1.0)
 * - Step 1: 인앱 베리타스 뉴스 방송 플레이어 (16:9 뉴스 스튜디오 · 속보 티커 · SVG 슬라이드 · 앵커 TTS & 싱크 자막)
 * - Step 2: Veritas Times 정통 영자 신문 정독 + 시사 어휘 원클릭 저장 + 3줄 배경지식 카드
 * - Step 3: 내용 이해 퀴즈 3문항 & 1분 앵커 요약 스피킹 (+45 EXP & SRS 연동)
 */

class VeritasNewsStudio {
    constructor() {
        this.activeCategory = 'all';
        this.searchQuery = '';
        this.currentArticle = null;
        this.currentStep = 1;

        // 방송 플레이어 상태
        this.isPlaying = false;
        this.currentSegmentIdx = 0;
        this.subtitleEnOn = true;
        this.subtitleKoOn = true;
        this.quizAnswers = {};
        this.showAnchorModel = false;
        this.summaryMicResult = null;
        this.playbackSessionId = 0;
    }

    getArticles() {
        return Array.isArray(window.VERITAS_NEWS_ARCHIVE) ? window.VERITAS_NEWS_ARCHIVE : [];
    }

    getCompletedIds() {
        try {
            const uid = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
            const raw = localStorage.getItem(`veritas_${uid}_news_completed`);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    markCompleted(articleId) {
        try {
            const uid = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
            const list = this.getCompletedIds();
            if (!list.includes(articleId)) {
                list.push(articleId);
                localStorage.setItem(`veritas_${uid}_news_completed`, JSON.stringify(list));
            }
        } catch (e) {}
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

    setCategory(cat) {
        this.activeCategory = cat || 'all';
        this.renderCatalog();
    }

    setSearch(q) {
        this.searchQuery = String(q || '').trim().toLowerCase();
        this.renderCatalog();
    }

    renderCatalog() {
        const container = document.getElementById('news-studio-catalog-container');
        if (!container) return;

        const all = this.getArticles();
        const doneIds = this.getCompletedIds();
        const cats = [
            { id: 'all', label: `전체 (${all.length})` },
            { id: 'world', label: '🌍 세계·국제' },
            { id: 'tech', label: '🤖 AI·테크' },
            { id: 'env', label: '🌱 환경·기후' },
            { id: 'econ', label: '💹 경제·트렌드' },
            { id: 'edu', label: '🎓 교육·문화' }
        ];

        const filtered = all.filter(a => {
            if (this.activeCategory !== 'all' && a.category !== this.activeCategory) return false;
            if (this.searchQuery) {
                const hay = `${a.headline} ${a.headlineKo} ${(a.vocab || []).map(v => v.word).join(' ')}`.toLowerCase();
                if (!hay.includes(this.searchQuery)) return false;
            }
            return true;
        });

        container.innerHTML = `
            <div class="space-y-5">
                <!-- 상단 배너 -->
                <div class="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] font-black tracking-wider">VERITAS BROADCAST &amp; TIMES</span>
                            <span class="text-xs font-mono text-amber-300">총 ${all.length}편 자체 제작 완비 • 완독 ${doneIds.length}편</span>
                        </div>
                        <h3 class="font-serif font-black text-lg sm:text-xl">📺 베리타스 영어 뉴스 방송 &amp; 영자 신문 아카이브</h3>
                        <p class="text-xs text-slate-300 mt-1">직접 제작한 원어민 뉴스 브리핑 영상을 시청하고, Veritas Times 기사 정독으로 시사 어휘와 배경지식을 동시에 쌓으세요.</p>
                    </div>
                    <div class="relative w-full md:w-64 shrink-0">
                        <input type="text" value="${this.esc(this.searchQuery)}" placeholder="뉴스 주제·시사 어휘 검색..."
                            oninput="window.newsStudio.setSearch(this.value)"
                            class="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-400">
                    </div>
                </div>

                <!-- 카테고리 필터 -->
                <div class="flex flex-wrap items-center gap-1.5">
                    ${cats.map(c => `
                        <button type="button" onclick="window.newsStudio.setCategory('${c.id}')"
                            class="px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition-all cursor-pointer ${
                                this.activeCategory === c.id
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }">
                            ${c.label}
                        </button>
                    `).join('')}
                </div>

                <!-- 뉴스 카드 그리드 -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${filtered.map(a => {
                        const isDone = doneIds.includes(a.id);
                        return `
                            <div class="bg-white rounded-2xl border ${isDone ? 'border-emerald-200 bg-emerald-50/15' : 'border-slate-200 hover:border-blue-900'} p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3">
                                <div>
                                    <div class="flex items-center justify-between gap-2 mb-2">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-900 border border-blue-200 text-[11px] font-bold">${a.categoryLabel}</span>
                                            <span class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-mono font-bold">Lv.${a.level || 4}</span>
                                        </div>
                                        ${isDone ? '<span class="text-[11px] font-bold text-emerald-700">✅ 완독</span>' : `<span class="text-[10px] font-mono text-slate-400">${this.esc(a.dateLabel || 'VERITAS TIMES')}</span>`}
                                    </div>
                                    <h4 class="font-serif font-black text-base text-slate-900 leading-snug">${this.esc(a.headline)}</h4>
                                    <p class="text-xs text-blue-900 font-bold mt-1">${this.esc(a.headlineKo)}</p>
                                    <div class="flex flex-wrap gap-1.5 mt-3">
                                        ${(a.vocab || []).map(v => `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-mono">${this.esc(v.word)}</span>`).join('')}
                                    </div>
                                </div>
                                <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span class="text-[11px] text-slate-400">📺 방송 4컷 · 📰 신문 · 🧠 퀴즈</span>
                                    <button type="button" onclick="window.newsStudio.openArticle('${a.id}')"
                                        class="px-3.5 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold cursor-pointer shadow-xs">
                                        📺 방송 시청 &amp; 신문 읽기 →
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    openArticle(id) {
        const art = this.getArticles().find(a => a.id === id);
        if (!art) return;
        this.stopBroadcast();
        this.currentArticle = art;
        this.currentStep = 1;
        this.currentSegmentIdx = 0;
        this.subtitleEnOn = true;
        this.subtitleKoOn = true;
        this.quizAnswers = {};
        this.showAnchorModel = false;
        this.summaryMicResult = null;
        this.renderModal();
    }

    closeModal() {
        this.stopBroadcast();
        const m = document.getElementById('modal-veritas-news');
        if (m) m.remove();
        document.body.style.overflow = '';
        this.renderCatalog();
    }

    stopBroadcast() {
        this.playbackSessionId++;
        this.isPlaying = false;
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
    }

    togglePlayBroadcast() {
        if (!this.currentArticle) return;
        if (this.isPlaying) {
            this.stopBroadcast();
            this.renderModalBody();
            return;
        }
        this.isPlaying = true;
        const session = ++this.playbackSessionId;
        this.playSegmentLoop(this.currentSegmentIdx, session);
    }

    playSingleSegment(idx) {
        if (!this.currentArticle) return;
        this.stopBroadcast();
        this.currentSegmentIdx = idx;
        this.isPlaying = true;
        const session = ++this.playbackSessionId;
        this.playSegmentLoop(idx, session, true);
    }

    playSegmentLoop(idx, session, singleOnly = false) {
        if (session !== this.playbackSessionId || !this.currentArticle) return;
        const segs = this.currentArticle.segments || [];
        if (idx >= segs.length) {
            this.isPlaying = false;
            this.currentSegmentIdx = 0;
            this.renderModalBody();
            return;
        }
        this.currentSegmentIdx = idx;
        this.renderModalBody();

        const seg = segs[idx];
        if (window.tts && typeof window.tts.speak === 'function') {
            window.tts.speak(seg.en, {
                onEnd: () => {
                    if (session !== this.playbackSessionId) return;
                    if (singleOnly) {
                        this.isPlaying = false;
                        this.renderModalBody();
                    } else {
                        setTimeout(() => this.playSegmentLoop(idx + 1, session, false), 450);
                    }
                }
            });
        } else {
            this.isPlaying = false;
            this.renderModalBody();
        }
    }

    saveVocabWord(word, meaning, pos, example) {
        if (!window.storage || typeof window.storage.addWord !== 'function') return;
        const exists = (window.storage.words || []).some(w => w.word.toLowerCase() === word.toLowerCase());
        if (!exists) {
            window.storage.addWord({ word, meaning, partOfSpeech: pos || '[명]', example: example || '' });
            alert(`✅ "${word}" (${meaning}) 단어가 내 단어장 & 복습 큐에 저장되었습니다!`);
        } else {
            alert(`ℹ️ "${word}" 단어는 이미 내 단어장에 등록되어 있습니다.`);
        }
    }

    selectQuizAnswer(qIdx, optIdx) {
        this.quizAnswers[qIdx] = optIdx;
        this.renderModalBody();
    }

    runAnchorSummaryMic() {
        if (!window.shadowingEngine || !this.currentArticle) return;
        const modelEn = this.currentArticle.anchorSummaryModel?.en || '';
        window.shadowingEngine.openPracticeModal({
            targetText: modelEn,
            meaning: this.currentArticle.anchorSummaryModel?.ko || '',
            title: '📺 1분 앵커 뉴스 요약 스피킹'
        });
    }

    completeArticle() {
        if (!this.currentArticle) return;
        this.markCompleted(this.currentArticle.id);
        if (window.storage) {
            if (typeof window.storage.recordHistoryLog === 'function') {
                window.storage.recordHistoryLog({
                    type: 'reading',
                    title: `베리타스 뉴스·신문 완독: ${this.currentArticle.headlineKo}`,
                    detail: `뉴스 방송 시청 + 영자 신문 정독 + 퀴즈·요약 완료`,
                    score: 100,
                    total: 100,
                    wordCount: (this.currentArticle.vocab || []).length,
                    accuracy: 100,
                    actionTab: 'reading'
                });
            }
            if (typeof window.storage.addExp === 'function') {
                window.storage.addExp(45, `베리타스 뉴스·신문 완독 (${this.currentArticle.headlineKo})`);
            }
        }
        if (window.heatmapEngine) window.heatmapEngine.render();
        alert(`🎉 [${this.currentArticle.headlineKo}] 뉴스 방송 & 신문 정독을 완료했습니다!\n+45 EXP가 적립되었습니다.`);
        this.closeModal();
    }

    setStep(step) {
        this.stopBroadcast();
        this.currentStep = step;
        this.renderModalBody();
    }

    renderModal() {
        let modal = document.getElementById('modal-veritas-news');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-veritas-news';
            modal.className = 'fixed inset-0 z-[9960] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
            document.body.appendChild(modal);
        }
        document.body.style.overflow = 'hidden';
        this.renderModalBody();
    }

    renderModalBody() {
        const modal = document.getElementById('modal-veritas-news');
        const art = this.currentArticle;
        if (!modal || !art) return;

        const segs = art.segments || [];
        const activeSeg = segs[this.currentSegmentIdx] || segs[0] || {};
        const stepLabels = ['1. 📺 뉴스 방송 시청', '2. 📰 영자 신문 & 배경지식', '3. 🧠 퀴즈 & 앵커 요약'];

        let contentHtml = '';
        if (this.currentStep === 1) {
            contentHtml = `
                <div class="space-y-4">
                    <!-- 16:9 자체 제작 베리타스 뉴스 스튜디오 플레이어 -->
                    <div class="rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 shadow-xl text-white">
                        <!-- 상단 방송국 바 -->
                        <div class="px-4 py-2 bg-gradient-to-r from-rose-900 via-slate-900 to-blue-950 flex items-center justify-between text-[11px] font-mono border-b border-white/10">
                            <div class="flex items-center gap-2">
                                <span class="px-2 py-0.5 rounded bg-rose-600 text-white font-black flex items-center gap-1">
                                    <span class="w-1.5 h-1.5 rounded-full bg-white ${this.isPlaying ? 'animate-ping' : ''}"></span>
                                    LIVE BROADCAST
                                </span>
                                <span class="text-amber-300 font-bold">VERITAS WORLD NEWS</span>
                            </div>
                            <span class="text-slate-300">SEGMENT ${this.currentSegmentIdx + 1} / ${segs.length}</span>
                        </div>

                        <!-- 메인 뉴스 화면 (앵커 + 자료 인포그래픽 슬라이드) -->
                        <div class="p-5 sm:p-6 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 grid grid-cols-1 md:grid-cols-3 gap-4 items-center min-h-[210px]">
                            <!-- 좌측: 뉴스 앵커 & 파형 -->
                            <div class="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 text-center space-y-2">
                                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center text-3xl shadow-lg border-2 border-amber-200">
                                    🎙️
                                </div>
                                <div class="text-xs font-serif font-bold text-white">Veritas News Anchor</div>
                                <div class="flex items-end gap-1 h-4">
                                    ${[10, 16, 8, 14, 11, 15, 9].map((h, i) => `
                                        <span class="w-1 rounded-full bg-amber-400 transition-all ${this.isPlaying ? 'animate-pulse' : 'opacity-40'}" style="height:${this.isPlaying ? h : 4}px; animation-delay:${i * 80}ms"></span>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- 우측: 보도 자료 슬라이드 카드 -->
                            <div class="md:col-span-2 p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-blue-400/30 space-y-2">
                                <div class="flex items-center justify-between">
                                    <span class="text-[11px] font-mono font-bold text-amber-300 uppercase">📊 ${this.esc(activeSeg.slideTitle || 'News Briefing')}</span>
                                    <span class="text-2xl">${activeSeg.slideIcon || '🌍'}</span>
                                </div>
                                <div class="font-mono font-black text-2xl sm:text-3xl text-blue-300">${this.esc(activeSeg.slideStat || 'KEY REPORT')}</div>
                                <div class="pt-2 border-t border-white/10 space-y-1.5">
                                    ${this.subtitleEnOn ? `<p class="font-serif text-sm sm:text-base text-white leading-relaxed">${this.esc(activeSeg.en)}</p>` : '<p class="text-xs text-slate-400 italic">[🙈 영어 자막 OFF — 앵커 음성을 집중해서 들어보세요]</p>'}
                                    ${this.subtitleKoOn ? `<p class="text-xs text-slate-300">${this.esc(activeSeg.ko)}</p>` : ''}
                                </div>
                            </div>
                        </div>

                        <!-- 하단 속보 티커 & 컨트롤 -->
                        <div class="px-4 py-2 bg-rose-950/90 border-t border-rose-800/60 text-[11px] font-mono text-amber-200 truncate">
                            ⚡ ${this.esc(art.ticker || art.headline)}
                        </div>
                        <div class="px-4 py-3 bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div class="flex flex-wrap items-center gap-2">
                                <button type="button" onclick="window.newsStudio.togglePlayBroadcast()"
                                    class="px-4 py-1.5 rounded-xl font-bold cursor-pointer ${this.isPlaying ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-amber-400 hover:bg-amber-300 text-slate-950'}">
                                    ${this.isPlaying ? '⏸ 일시정지' : '▶ 전체 뉴스 방송 재생'}
                                </button>
                                <button type="button" onclick="window.newsStudio.subtitleEnOn=!window.newsStudio.subtitleEnOn; window.newsStudio.renderModalBody()"
                                    class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${this.subtitleEnOn ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}">
                                    ${this.subtitleEnOn ? '💬 영어 자막 ON' : '🙈 자막 OFF'}
                                </button>
                                <button type="button" onclick="window.newsStudio.subtitleKoOn=!window.newsStudio.subtitleKoOn; window.newsStudio.renderModalBody()"
                                    class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${this.subtitleKoOn ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'}">
                                    ${this.subtitleKoOn ? '🇰🇷 해석 ON' : '해석 OFF'}
                                </button>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <button type="button" data-tts-accent-short onclick="window.tts && window.tts.toggleAccent()"
                                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 text-amber-300 font-mono font-bold border border-slate-600 cursor-pointer">
                                    ${window.tts ? window.tts.getAccentLabel() : '🇺🇸 US'}
                                </button>
                                <select data-tts-rate-select onchange="window.tts && window.tts.setRate(this.value, true)"
                                    class="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-mono font-bold border border-slate-600 cursor-pointer">
                                    <option value="0.75" ${window.tts?.rate === 0.75 ? 'selected' : ''}>0.75x</option>
                                    <option value="0.9" ${window.tts?.rate === 0.9 ? 'selected' : ''}>0.9x</option>
                                    <option value="1" ${(!window.tts || window.tts.rate === 1) ? 'selected' : ''}>1.0x</option>
                                    <option value="1.15" ${window.tts?.rate === 1.15 ? 'selected' : ''}>1.15x</option>
                                    <option value="1.25" ${window.tts?.rate === 1.25 ? 'selected' : ''}>1.25x</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- 구간별 앵커 리포트 목록 -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${segs.map((s, i) => `
                            <button type="button" onclick="window.newsStudio.playSingleSegment(${i})"
                                class="p-3 rounded-xl border text-left transition-all cursor-pointer ${i === this.currentSegmentIdx ? 'bg-blue-50 border-blue-900 ring-1 ring-blue-900' : 'bg-white border-slate-200 hover:bg-slate-50'}">
                                <div class="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
                                    <span class="text-blue-900">${s.slideIcon || '📰'} Part ${i + 1}: ${this.esc(s.slideTitle)}</span>
                                    <span class="text-amber-700">🔊 듣기</span>
                                </div>
                                <div class="text-xs text-slate-700 line-clamp-2">${this.subtitleEnOn ? this.esc(s.en) : '(자막 숨김 상태)'}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (this.currentStep === 2) {
            contentHtml = `
                <div class="space-y-5">
                    <!-- Veritas Times 정통 영자 신문 지면 -->
                    <div class="bg-[#FDFBF7] border-2 border-slate-800 rounded-xl p-5 sm:p-7 shadow-sm space-y-4">
                        <div class="border-b-2 border-slate-900 pb-3 text-center">
                            <div class="text-[10px] font-mono tracking-[0.25em] text-slate-500 uppercase font-bold">THE VERITAS TIMES • GLOBAL STUDENT EDITION</div>
                            <h2 class="font-serif font-black text-xl sm:text-2xl text-slate-950 mt-1">${this.esc(art.headline)}</h2>
                            <div class="text-xs font-bold text-blue-900 mt-1">${this.esc(art.headlineKo)}</div>
                            <div class="text-[11px] font-mono text-slate-500 mt-1">${this.esc(art.byline)} • ${this.esc(art.dateLabel || '')}</div>
                        </div>

                        <div class="space-y-3 text-sm leading-relaxed text-slate-900 font-serif">
                            ${segs.map(s => `
                                <div class="p-3 rounded-lg bg-white/80 border border-stone-200 space-y-1">
                                    <p>${this.esc(s.en)}</p>
                                    <p class="text-xs font-sans text-slate-600">${this.esc(s.ko)}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 핵심 시사 어휘 & 원클릭 단어장 저장 -->
                    <div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                        <h4 class="font-serif font-black text-sm text-slate-900">📌 기사 핵심 시사 어휘 (클릭 시 단어장 저장)</h4>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            ${(art.vocab || []).map(v => `
                                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2">
                                    <div>
                                        <div class="flex items-center gap-1.5">
                                            <span class="font-serif font-black text-blue-900 text-sm">${this.esc(v.word)}</span>
                                            <span class="text-[10px] font-mono text-slate-500">${this.esc(v.pos || '')}</span>
                                        </div>
                                        <div class="text-xs font-bold text-slate-800">${this.esc(v.meaning)}</div>
                                        <div class="text-[11px] text-slate-500 italic mt-0.5">"${this.esc(v.example)}"</div>
                                    </div>
                                    <div class="flex flex-col gap-1 shrink-0">
                                        <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(v.word)}')" class="px-2 py-1 rounded bg-white border border-slate-300 text-[10px] font-bold cursor-pointer">🔊</button>
                                        <button type="button" onclick="window.newsStudio.saveVocabWord('${this.escArg(v.word)}','${this.escArg(v.meaning)}','${this.escArg(v.pos)}','${this.escArg(v.example)}')" class="px-2 py-1 rounded bg-blue-900 text-white text-[10px] font-bold cursor-pointer">+저장</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 3줄 배경지식 브리핑 -->
                    <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                        <h4 class="font-serif font-black text-sm text-amber-950">💡 3줄 시사 배경지식 브리핑</h4>
                        <ul class="space-y-1.5 text-xs text-amber-950/90 list-disc pl-4">
                            ${(art.backgroundBrief || []).map(b => `<li>${this.esc(b)}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            `;
        } else {
            const qs = art.quiz || [];
            contentHtml = `
                <div class="space-y-5">
                    <!-- 내용 이해 퀴즈 -->
                    <div class="space-y-3">
                        <h4 class="font-serif font-black text-sm text-slate-900">🧠 기사 내용 이해 &amp; 추론 퀴즈 (${qs.length}문항)</h4>
                        ${qs.map((q, qIdx) => {
                            const picked = this.quizAnswers[qIdx];
                            const hasPicked = picked !== undefined;
                            return `
                                <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                                    <div class="font-serif font-bold text-sm text-slate-900">Q${qIdx + 1}. ${this.esc(q.q)}</div>
                                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        ${(q.options || []).map((opt, oIdx) => {
                                            let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                                            if (hasPicked) {
                                                if (oIdx === q.answerIdx) cls = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                                                else if (oIdx === picked) cls = 'bg-rose-100 border-rose-500 text-rose-950';
                                            }
                                            return `
                                                <button type="button" onclick="window.newsStudio.selectQuizAnswer(${qIdx}, ${oIdx})"
                                                    class="p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${cls}">
                                                    ${oIdx + 1}) ${this.esc(opt)}
                                                </button>
                                            `;
                                        }).join('')}
                                    </div>
                                    ${hasPicked ? `<div class="p-2.5 rounded-xl bg-blue-50 text-blue-950 text-xs">💡 <strong>해설:</strong> ${this.esc(q.exp)}</div>` : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <!-- 1분 앵커 요약 스피킹 -->
                    <div class="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-mono font-bold text-amber-300">🎙️ ANCHOR SUMMARY SPEAKING</span>
                            <span class="text-[11px] text-slate-300">2문장 핵심 브리핑</span>
                        </div>
                        <p class="text-xs text-slate-200">방금 읽은 뉴스의 핵심 내용을 원어민 앵커처럼 2문장으로 요약해 소리 내어 말해 보세요!</p>
                        <div class="flex flex-wrap gap-2">
                            <button type="button" onclick="window.newsStudio.runAnchorSummaryMic()"
                                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer">
                                🎙️ 앵커 요약 섀도잉 시작
                            </button>
                            <button type="button" onclick="window.newsStudio.showAnchorModel=!window.newsStudio.showAnchorModel; window.newsStudio.renderModalBody()"
                                class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer">
                                ${this.showAnchorModel ? '모범 요약 숨기기' : '👀 모범 앵커 요약 보기'}
                            </button>
                        </div>
                        ${this.showAnchorModel && art.anchorSummaryModel ? `
                            <div class="p-3 rounded-xl bg-white/10 border border-white/15 space-y-1">
                                <div class="font-serif text-sm text-amber-200">"${this.esc(art.anchorSummaryModel.en)}"</div>
                                <div class="text-xs text-slate-300">${this.esc(art.anchorSummaryModel.ko)}</div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        modal.innerHTML = `
            <div class="w-full max-w-4xl h-[92vh] bg-slate-50 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div class="min-w-0">
                        <div class="text-[10px] font-mono text-amber-300 font-bold">${art.categoryLabel} • Lv.${art.level || 4}</div>
                        <h3 class="font-serif font-black text-sm sm:text-base truncate">${this.esc(art.headlineKo)}</h3>
                    </div>
                    <div class="flex items-center gap-1.5">
                        ${stepLabels.map((lbl, idx) => `
                            <button type="button" onclick="window.newsStudio.setStep(${idx + 1})"
                                class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${this.currentStep === idx + 1 ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                                ${lbl}
                            </button>
                        `).join('')}
                        <button type="button" onclick="window.newsStudio.closeModal()" class="ml-2 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer">✕</button>
                    </div>
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-6">
                    ${contentHtml}
                </div>

                <div class="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
                    <button type="button" onclick="window.newsStudio.setStep(${Math.max(1, this.currentStep - 1)})" ${this.currentStep === 1 ? 'disabled' : ''}
                        class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold ${this.currentStep === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-700 hover:bg-slate-100 cursor-pointer'}">
                        ← 이전 단계
                    </button>
                    ${this.currentStep < 3 ? `
                        <button type="button" onclick="window.newsStudio.setStep(${this.currentStep + 1})"
                            class="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold cursor-pointer">
                            다음 단계로 →
                        </button>
                    ` : `
                        <button type="button" onclick="window.newsStudio.completeArticle()"
                            class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-black cursor-pointer shadow-sm">
                            🏆 뉴스·신문 완독 완료 (+45 EXP)
                        </button>
                    `}
                </div>
            </div>
        `;
    }
}

window.newsStudio = new VeritasNewsStudio();
