/**
 * Veritas English — 자체 제작 영어 뉴스 방송 & 영자 신문 스튜디오 (v3.0)
 * - Step 1: 자체 제작 16:9 실시간 애니메이션 뉴스 방송 플레이어
 *           (여성/남성 원어민 앵커 립싱크 · TV 그래픽 · 속보 티커 · 실시간 카라오케 단어 하이라이트 · 클릭형 단어 뜻 조회)
 * - Step 2: Veritas Times 정통 영자 신문 정독 (단어 클릭 뜻 조회 + 2단 A4 영자 신문 스크랩 PDF/인쇄 + 3줄 배경지식)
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
        this.anchorStyle = 'female'; // 'female' | 'male'
        this.quizAnswers = {};
        this.showAnchorModel = false;
        this.playbackSessionId = 0;

        // 카라오케 단어 하이라이트 상태
        this.activeWordIdx = -1;
        this.karaokeTimerId = null;

        // 16:9 Canvas 애니메이션 루프 상태
        this.animFrameId = null;
        this.animStartTime = performance.now();
        this.tickerOffset = 0;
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

    /**
     * 독해지문 & e-Book 도서관과 동일한 클릭형 단어 뜻 인스펙터 연동 (+ 카라오케 인덱스 부여)
     */
    makeWordsClickable(text, fullSentenceEn = '', fullSentenceKo = '', withKaraokeIdx = false) {
        if (!text) return '';
        const safeEn = String(fullSentenceEn || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
        const safeKo = String(fullSentenceKo || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
        const tokens = String(text).split(/(\s+|[.,!?;:"'()\[\]{}]+)/);
        let wordIdx = 0;
        return tokens.map(token => {
            const clean = token.replace(/[^a-zA-Z'-]/g, '').trim();
            if (clean && clean.length > 1) {
                const safeWord = clean.replace(/'/g, "\\'");
                const kAttr = withKaraokeIdx ? ` data-news-word-idx="${wordIdx++}"` : '';
                return `<span${kAttr} class="cursor-pointer hover:text-amber-400 hover:underline decoration-amber-400 underline-offset-2 transition-all active:scale-95" title="클릭하면 단어 뜻·발음·예문 확인" onclick="event.stopPropagation(); window.readingEngine && window.readingEngine.openWordInspector('${safeWord}', '${safeEn}', '${safeKo}')">${this.esc(token)}</span>`;
            }
            return this.esc(token);
        }).join('');
    }

    highlightKaraokeWord(idx) {
        this.activeWordIdx = idx;
        document.querySelectorAll('[data-news-word-idx]').forEach(el => {
            const wIdx = Number(el.getAttribute('data-news-word-idx'));
            const isHit = wIdx === idx;
            el.classList.toggle('bg-amber-400', isHit);
            el.classList.toggle('text-slate-950', isHit);
            el.classList.toggle('px-1', isHit);
            el.classList.toggle('rounded', isHit);
            el.classList.toggle('font-black', isHit);
        });
    }

    clearKaraokeTimer() {
        if (this.karaokeTimerId) {
            clearInterval(this.karaokeTimerId);
            this.karaokeTimerId = null;
        }
        this.highlightKaraokeWord(-1);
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
                <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] font-black tracking-wider">VERITAS BROADCAST &amp; TIMES</span>
                            <span class="text-xs font-mono text-amber-300">총 ${all.length}편 자체 제작 완비 • 완독 ${doneIds.length}편</span>
                        </div>
                        <h2 class="font-serif font-black text-xl sm:text-2xl">📺 베리타스 뉴스&amp;신문실 (Veritas World News)</h2>
                        <p class="text-xs text-slate-300 mt-1">원어민 앵커의 영어 뉴스 방송(실시간 자막 싱크)을 시청하고, Veritas Times 영자 신문 정독·A4 신문지 인쇄로 배경지식을 쌓으세요.</p>
                    </div>
                    <div class="relative w-full md:w-64 shrink-0">
                        <input type="text" value="${this.esc(this.searchQuery)}" placeholder="뉴스 주제·시사 어휘 검색..."
                            oninput="window.newsStudio.setSearch(this.value)"
                            class="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-400">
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
                                    <span class="text-[11px] text-slate-400">📺 앵커 영상 · 📰 신문 · 🖨️ A4</span>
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
        this.renderModal();
    }

    closeModal() {
        this.stopBroadcast();
        this.stopCanvasLoop();
        const m = document.getElementById('modal-veritas-news');
        if (m) m.remove();
        document.body.style.overflow = '';
        this.renderCatalog();
    }

    stopBroadcast() {
        this.playbackSessionId++;
        this.isPlaying = false;
        this.clearKaraokeTimer();
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
    }

    toggleAnchorStyle() {
        this.anchorStyle = this.anchorStyle === 'female' ? 'male' : 'female';
        this.renderModalBody();
    }

    stopCanvasLoop() {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
    }

    startCanvasLoop() {
        this.stopCanvasLoop();
        const renderFrame = (now) => {
            const canvas = document.getElementById('news-broadcast-canvas');
            if (!canvas || this.currentStep !== 1 || !this.currentArticle) {
                this.animFrameId = null;
                return;
            }
            this.drawNewsBroadcastFrame(canvas, now);
            this.animFrameId = requestAnimationFrame(renderFrame);
        };
        this.animFrameId = requestAnimationFrame(renderFrame);
    }

    /**
     * 실시간 16:9 원어민 뉴스 앵커 방송 영상 렌더링 (여성/남성 앵커 선택 + 립싱크 + 뉴스 그래픽)
     */
    drawNewsBroadcastFrame(canvas, now) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const W = canvas.width;
        const H = canvas.height;
        const t = (now - this.animStartTime) / 1000;
        const art = this.currentArticle;
        const segs = art.segments || [];
        const seg = segs[this.currentSegmentIdx] || segs[0] || {};
        const isMale = this.anchorStyle === 'male';

        // 1. 뉴스 스튜디오 배경
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#070D1F');
        bgGrad.addColorStop(0.55, '#0F224A');
        bgGrad.addColorStop(1, '#091128');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(96, 165, 250, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 44) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 0; gy < H; gy += 44) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W * 0.28, H * 0.62, 185, Math.PI, 0);
        ctx.stroke();

        // 2. 좌측 원어민 뉴스 앵커 캐릭터
        const ax = W * 0.27;
        const breathe = Math.sin(t * 2.2) * (this.isPlaying ? 3.2 : 1.5);
        const headTilt = this.isPlaying ? Math.sin(t * 3.8) * 0.035 : 0;
        const ay = H * 0.56 + breathe;

        const glow = ctx.createRadialGradient(ax, ay - 40, 20, ax, ay - 40, 165);
        glow.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
        glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W * 0.55, H);

        ctx.save();
        // 정장 상체
        ctx.fillStyle = isMale ? '#0F172A' : '#1E293B';
        ctx.beginPath();
        ctx.moveTo(ax - 108, H - 62);
        ctx.quadraticCurveTo(ax - 95, ay + 22, ax - 36, ay + 14);
        ctx.lineTo(ax + 36, ay + 14);
        ctx.quadraticCurveTo(ax + 95, ay + 22, ax + 108, H - 62);
        ctx.closePath();
        ctx.fill();

        // 셔츠/블라우스 & 넥타이/스카프
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.moveTo(ax - 28, ay + 14);
        ctx.lineTo(ax, ay + 78);
        ctx.lineTo(ax + 28, ay + 14);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isMale ? '#1D4ED8' : '#B91C1C';
        ctx.beginPath();
        ctx.moveTo(ax - 7, ay + 24);
        ctx.lineTo(ax + 7, ay + 24);
        ctx.lineTo(ax + 11, ay + 85);
        ctx.lineTo(ax, ay + 98);
        ctx.lineTo(ax - 11, ay + 85);
        ctx.closePath();
        ctx.fill();

        // 목
        ctx.fillStyle = '#F1C29B';
        ctx.fillRect(ax - 16, ay - 16, 32, 34);

        // 머리 & 표정
        ctx.translate(ax, ay - 58);
        ctx.rotate(headTilt);

        // 헤어 스타일 (여성/남성 구분)
        ctx.fillStyle = isMale ? '#1C1917' : '#291D18';
        if (isMale) {
            ctx.beginPath();
            ctx.arc(0, -16, 48, Math.PI * 0.95, Math.PI * 2.05);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(0, -12, 54, Math.PI * 0.8, Math.PI * 2.2);
            ctx.fill();
            ctx.fillRect(-53, -12, 16, 56);
            ctx.fillRect(37, -12, 16, 56);
        }

        // 얼굴
        ctx.fillStyle = '#F7CFAF';
        ctx.beginPath();
        ctx.ellipse(0, 0, isMale ? 45 : 43, isMale ? 54 : 52, 0, 0, Math.PI * 2);
        ctx.fill();

        // 앞머리
        ctx.fillStyle = isMale ? '#1C1917' : '#291D18';
        ctx.beginPath();
        ctx.moveTo(-45, -14);
        ctx.quadraticCurveTo(-20, -64, 24, -52);
        ctx.quadraticCurveTo(47, -40, 44, -10);
        ctx.quadraticCurveTo(18, -32, -8, -28);
        ctx.quadraticCurveTo(-30, -26, -45, -14);
        ctx.fill();

        // 눈썹
        ctx.strokeStyle = '#29221E';
        ctx.lineWidth = isMale ? 3.4 : 2.5;
        const browLift = this.isPlaying ? Math.sin(t * 4.5) * 1.6 : 0;
        ctx.beginPath();
        ctx.moveTo(-24, -15 - browLift); ctx.quadraticCurveTo(-15, -19 - browLift, -7, -15 - browLift);
        ctx.moveTo(7, -15 - browLift); ctx.quadraticCurveTo(15, -19 - browLift, 24, -15 - browLift);
        ctx.stroke();

        // 눈 깜빡임
        const blinkCycle = t % 3.6;
        const isBlinking = blinkCycle > 3.45;
        ctx.fillStyle = '#0F172A';
        if (isBlinking) {
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-22, -4); ctx.lineTo(-9, -4);
            ctx.moveTo(9, -4); ctx.lineTo(22, -4);
            ctx.stroke();
        } else {
            ctx.beginPath(); ctx.arc(-15, -4, 4.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(15, -4, 4.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(-13.8, -5.5, 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(16.2, -5.5, 1.5, 0, Math.PI * 2); ctx.fill();
        }

        // 코
        ctx.strokeStyle = '#D9A179';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-3, 10); ctx.lineTo(3, 12); ctx.stroke();

        // 입 (실시간 립싱크)
        const mouthOpen = this.isPlaying
            ? (2.5 + Math.abs(Math.sin(t * 11.5) * 6.5 + Math.sin(t * 17.3) * 3.5))
            : 1.5;
        ctx.fillStyle = isMale ? '#7F1D1D' : '#9F1239';
        ctx.beginPath();
        ctx.ellipse(0, 25, this.isPlaying ? 10 + Math.sin(t * 9) * 2 : 9, mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
        if (mouthOpen > 4) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(-6, 20.5, 12, 3);
        }

        // 방송 마이크
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-43, 6); ctx.quadraticCurveTo(-30, 26, -12, 27); ctx.stroke();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath(); ctx.arc(-11, 27, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 뉴스 데스크
        const deskGrad = ctx.createLinearGradient(0, H - 78, 0, H - 40);
        deskGrad.addColorStop(0, '#1E3A8A');
        deskGrad.addColorStop(1, '#0F172A');
        ctx.fillStyle = deskGrad;
        ctx.fillRect(0, H - 78, W, 38);
        ctx.fillStyle = '#FBBF24';
        ctx.fillRect(0, H - 78, W, 3);

        // 3. 우측 뉴스 자료 TV 패널
        const px = W * 0.50;
        const py = 54;
        const pw = W * 0.46;
        const ph = H - 150;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.roundRect(px, py, pw, 36, [16, 16, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`REPORT ${this.currentSegmentIdx + 1}/${segs.length} • ${(seg.slideTitle || 'BRIEFING').toUpperCase()}`, px + 16, py + 23);

        ctx.font = '44px sans-serif';
        ctx.fillText(seg.slideIcon || '🌍', px + 22, py + 94);

        ctx.fillStyle = '#93C5FD';
        ctx.font = '900 32px monospace';
        ctx.fillText(seg.slideStat || 'LIVE REPORT', px + 84, py + 92);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 16px sans-serif';
        this.wrapCanvasText(ctx, art.headline || '', px + 18, py + 132, pw - 36, 22, 3);

        const barBaseY = py + ph - 22;
        for (let i = 0; i < 18; i++) {
            const bh = this.isPlaying ? (6 + Math.abs(Math.sin(t * 8 + i * 0.7)) * 26) : 5;
            ctx.fillStyle = this.isPlaying ? '#FBBF24' : 'rgba(148,163,184,0.35)';
            ctx.fillRect(px + 18 + i * 16, barBaseY - bh, 10, bh);
        }

        // 4. 상단 LIVE 배지
        ctx.fillStyle = this.isPlaying ? '#DC2626' : '#475569';
        ctx.beginPath(); ctx.roundRect(18, 16, 82, 26, 6); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(this.isPlaying ? '● ON AIR' : '❚❚ STANDBY', 26, 33);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.beginPath(); ctx.roundRect(108, 16, 188, 26, 6); ctx.fill();
        ctx.fillStyle = '#FCD34D';
        ctx.fillText('VERITAS WORLD NEWS', 120, 33);

        // 5. 속보 티커
        ctx.fillStyle = '#881337';
        ctx.fillRect(0, H - 40, W, 40);
        const tickerText = `⚡ ${art.ticker || art.headline}   •   VERITAS TIMES EDITION   •   `;
        ctx.font = 'bold 14px monospace';
        const tw = ctx.measureText(tickerText).width;
        this.tickerOffset = (this.tickerOffset + (this.isPlaying ? 1.4 : 0.7)) % tw;
        ctx.fillStyle = '#FEF3C7';
        ctx.fillText(tickerText + tickerText, -this.tickerOffset, H - 15);
    }

    wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
        const words = String(text || '').split(' ');
        let line = '';
        let lineCount = 0;
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            if (ctx.measureText(testLine).width > maxWidth && n > 0) {
                ctx.fillText(line.trim(), x, y);
                line = words[n] + ' ';
                y += lineHeight;
                lineCount++;
                if (lineCount >= maxLines - 1) break;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line.trim(), x, y);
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
            this.clearKaraokeTimer();
            this.renderModalBody();
            return;
        }
        this.currentSegmentIdx = idx;
        this.renderModalBody();

        const seg = segs[idx];
        const wordEls = Array.from(document.querySelectorAll('[data-news-word-idx]'));
        const totalWords = wordEls.length;
        let boundaryFired = false;

        // 브라우저/보이스가 onBoundary를 미지원할 경우를 대비한 자동 카라오케 싱크 타이머
        this.clearKaraokeTimer();
        if (totalWords > 0) {
            let fallbackIdx = 0;
            this.highlightKaraokeWord(0);
            const rate = (window.tts && window.tts.rate) ? Number(window.tts.rate) : 1.0;
            const msPerWord = Math.max(190, Math.round(370 / rate));
            this.karaokeTimerId = setInterval(() => {
                if (session !== this.playbackSessionId || boundaryFired) return;
                fallbackIdx++;
                if (fallbackIdx < totalWords) {
                    this.highlightKaraokeWord(fallbackIdx);
                }
            }, msPerWord);
        }

        // charIndex -> 단어 인덱스 매핑 준비
        const cleanText = String(seg.en || '');
        const wordOffsets = [];
        const re = /[a-zA-Z0-9'-]+/g;
        let m;
        while ((m = re.exec(cleanText)) !== null) {
            if (m[0].replace(/[^a-zA-Z'-]/g, '').length > 1) {
                wordOffsets.push(m.index);
            }
        }

        if (window.tts && typeof window.tts.speak === 'function') {
            window.tts.speak(seg.en, {
                pitch: this.anchorStyle === 'male' ? 0.90 : 1.06,
                onBoundary: (ev) => {
                    if (session !== this.playbackSessionId) return;
                    if (typeof ev.charIndex === 'number' && wordOffsets.length > 0) {
                        boundaryFired = true;
                        let hitIdx = 0;
                        for (let i = 0; i < wordOffsets.length; i++) {
                            if (wordOffsets[i] <= ev.charIndex + 1) hitIdx = i;
                        }
                        this.highlightKaraokeWord(hitIdx);
                    }
                },
                onEnd: () => {
                    if (session !== this.playbackSessionId) return;
                    this.clearKaraokeTimer();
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
            this.clearKaraokeTimer();
            this.renderModalBody();
        }
    }

    /**
     * Veritas Times A4 2단 영자 신문 1페이지 스크랩 인쇄
     */
    printNewspaper() {
        const art = this.currentArticle;
        if (!art) return;
        const w = window.open('', '_blank', 'width=950,height=780');
        if (!w) return;
        const segs = art.segments || [];
        w.document.write(`
            <html><head><title>The Veritas Times - ${this.esc(art.headline)}</title>
            <style>
                @page { size: A4 portrait; margin: 12mm; }
                body { font-family: Georgia, serif; color: #0f172a; margin: 0; padding: 16px; background: #fff; }
                .masthead { border-top: 4px solid #0f172a; border-bottom: 2px solid #0f172a; text-align: center; padding: 10px 0; margin-bottom: 14px; }
                .brand { font-size: 11px; letter-spacing: 3px; font-family: monospace; color: #475569; }
                h1 { font-size: 22px; margin: 6px 0 4px; line-height: 1.25; }
                .ko-title { font-family: sans-serif; font-size: 13px; color: #1e3a8a; font-weight: bold; }
                .meta { font-family: monospace; font-size: 10px; color: #64748b; margin-top: 4px; }
                .cols { column-count: 2; column-gap: 20px; text-align: justify; font-size: 12px; line-height: 1.55; margin-bottom: 14px; }
                .seg { break-inside: avoid; margin-bottom: 10px; }
                .seg-ko { font-family: sans-serif; font-size: 10.5px; color: #475569; margin-top: 3px; }
                .box { border: 1.5px solid #0f172a; padding: 10px 12px; border-radius: 6px; margin-bottom: 10px; font-family: sans-serif; font-size: 11px; }
                .box h3 { margin: 0 0 6px; font-size: 12px; color: #0f172a; }
                .vocab-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
            </style></head><body>
            <div class="masthead">
                <div class="brand">THE VERITAS TIMES • GLOBAL STUDENT EDITION</div>
                <h1>${this.esc(art.headline)}</h1>
                <div class="ko-title">${this.esc(art.headlineKo)}</div>
                <div class="meta">${this.esc(art.byline)} • ${this.esc(art.dateLabel || '')} • ${this.esc(art.categoryLabel)}</div>
            </div>
            <div class="cols">
                ${segs.map(s => `
                    <div class="seg">
                        <div><strong>[${this.esc(s.slideTitle)}]</strong> ${this.esc(s.en)}</div>
                        <div class="seg-ko">${this.esc(s.ko)}</div>
                    </div>
                `).join('')}
            </div>
            <div class="box">
                <h3>📌 핵심 시사 어휘 (Key Vocabulary)</h3>
                <div class="vocab-grid">
                    ${(art.vocab || []).map(v => `<div><strong>${this.esc(v.word)}</strong> ${this.esc(v.pos || '')}: ${this.esc(v.meaning)}</div>`).join('')}
                </div>
            </div>
            <div class="box">
                <h3>💡 3줄 시사 배경지식 브리핑</h3>
                <ul style="margin:0;padding-left:16px;">
                    ${(art.backgroundBrief || []).map(b => `<li>${this.esc(b)}</li>`).join('')}
                </ul>
            </div>
            <script>window.onload=function(){window.print();}</script>
            </body></html>
        `);
        w.document.close();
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
                    actionTab: 'news'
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
                    <!-- 자체 제작 16:9 원어민 뉴스 앵커 방송 비디오 플레이어 -->
                    <div class="rounded-2xl overflow-hidden bg-slate-950 border border-slate-700 shadow-xl text-white">
                        <div class="relative w-full aspect-video max-h-[360px] bg-slate-950 flex items-center justify-center">
                            <canvas id="news-broadcast-canvas" width="840" height="420" class="w-full h-full object-contain"></canvas>
                        </div>

                        <!-- 실시간 카라오케 자막 패널 (클릭 시 단어 뜻 인스펙터 팝업!) -->
                        <div class="p-4 bg-slate-900/95 border-t border-slate-800 space-y-1.5">
                            <div class="flex items-center justify-between text-[10px] font-mono text-amber-300">
                                <span>💬 실시간 앵커 카라오케 자막 (단어 클릭 = 즉시 뜻 조회)</span>
                                <span>PART ${this.currentSegmentIdx + 1} / ${segs.length}</span>
                            </div>
                            ${this.subtitleEnOn
                                ? `<p class="font-serif text-sm sm:text-base text-white leading-relaxed">${this.makeWordsClickable(activeSeg.en, activeSeg.en, activeSeg.ko, true)}</p>`
                                : `<p class="text-xs text-slate-400 italic">[🙈 영어 자막 OFF — 앵커 음성을 집중해서 들어보세요]</p>`
                            }
                            ${this.subtitleKoOn ? `<p class="text-xs text-slate-300">${this.esc(activeSeg.ko)}</p>` : ''}
                        </div>

                        <!-- 방송 플레이어 컨트롤 바 -->
                        <div class="px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <button type="button" onclick="window.newsStudio.togglePlayBroadcast()"
                                    class="px-3.5 py-1.5 rounded-xl font-bold cursor-pointer ${this.isPlaying ? 'bg-rose-600 hover:bg-rose-500 text-white' : 'bg-amber-400 hover:bg-amber-300 text-slate-950'}">
                                    ${this.isPlaying ? '⏸ 일시정지' : '▶ 뉴스 방송 재생'}
                                </button>
                                <button type="button" onclick="window.newsStudio.toggleAnchorStyle()"
                                    class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-600 cursor-pointer" title="앵커 아바타 & 음성 톤 전환">
                                    ${this.anchorStyle === 'male' ? '👨‍💼 남성 앵커' : '👩‍💼 여성 앵커'}
                                </button>
                                <button type="button" onclick="window.newsStudio.subtitleEnOn=!window.newsStudio.subtitleEnOn; window.newsStudio.renderModalBody()"
                                    class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${this.subtitleEnOn ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}">
                                    ${this.subtitleEnOn ? '💬 자막 ON' : '🙈 자막 OFF'}
                                </button>
                                <button type="button" onclick="window.newsStudio.subtitleKoOn=!window.newsStudio.subtitleKoOn; window.newsStudio.renderModalBody()"
                                    class="px-2.5 py-1.5 rounded-lg font-bold cursor-pointer ${this.subtitleKoOn ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}">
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

                    <!-- 구간별 앵커 리포트 점프 카드 -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${segs.map((s, i) => `
                            <div onclick="window.newsStudio.playSingleSegment(${i})"
                                class="p-3 rounded-xl border text-left transition-all cursor-pointer ${i === this.currentSegmentIdx ? 'bg-blue-50 border-blue-900 ring-1 ring-blue-900' : 'bg-white border-slate-200 hover:bg-slate-50'}">
                                <div class="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
                                    <span class="text-blue-900">${s.slideIcon || '📰'} Part ${i + 1}: ${this.esc(s.slideTitle)}</span>
                                    <span class="text-amber-700">🔊 재생</span>
                                </div>
                                <div class="text-xs text-slate-700 line-clamp-2">${this.subtitleEnOn ? this.esc(s.en) : '(자막 숨김 상태)'}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (this.currentStep === 2) {
            contentHtml = `
                <div class="space-y-5">
                    <!-- Veritas Times 정통 영자 신문 지면 + A4 신문 스크랩 인쇄 버튼 -->
                    <div class="bg-[#FDFBF7] border-2 border-slate-800 rounded-xl p-5 sm:p-7 shadow-sm space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-300">
                            <span class="text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase font-bold">THE VERITAS TIMES • GLOBAL EDITION</span>
                            <button type="button" onclick="window.newsStudio.printNewspaper()"
                                class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                                <span>🖨️ A4 2단 영자 신문 인쇄/PDF</span>
                            </button>
                        </div>

                        <div class="border-b-2 border-slate-900 pb-3 text-center">
                            <h2 class="font-serif font-black text-xl sm:text-2xl text-slate-950 mt-1">${this.makeWordsClickable(art.headline, art.headline, art.headlineKo)}</h2>
                            <div class="text-xs font-bold text-blue-900 mt-1">${this.esc(art.headlineKo)}</div>
                            <div class="text-[11px] font-mono text-slate-500 mt-1">${this.esc(art.byline)} • ${this.esc(art.dateLabel || '')} • 💡 지문 속 단어를 클릭하면 뜻이 나옵니다</div>
                        </div>

                        <div class="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-900 font-serif">
                            ${segs.map(s => `
                                <div class="p-3.5 rounded-lg bg-white/90 border border-stone-200 space-y-1.5">
                                    <p>${this.makeWordsClickable(s.en, s.en, s.ko)}</p>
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
                                <div class="font-serif text-sm text-amber-200">"${this.makeWordsClickable(art.anchorSummaryModel.en, art.anchorSummaryModel.en, art.anchorSummaryModel.ko)}"</div>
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

        if (this.currentStep === 1) {
            this.startCanvasLoop();
        } else {
            this.stopCanvasLoop();
        }
    }
}

window.newsStudio = new VeritasNewsStudio();

document.addEventListener('DOMContentLoaded', () => {
    if (window.newsStudio) {
        window.newsStudio.renderCatalog();
    }
    document.querySelectorAll('[data-tab="news"]').forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(() => {
                if (window.newsStudio) window.newsStudio.renderCatalog();
            }, 0);
        });
    });
});
