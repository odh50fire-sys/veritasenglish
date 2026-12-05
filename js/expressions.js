/**
 * Veritas English - 원어민 실전 스피킹 & 미디어 표현 Lab 엔진 (v5.0)
 * 4대 트랙 체제:
 *   1) youtube : YouTube 100% 공식 영상 타임스탬프 스피킹 Lab (Option B, 5시리즈 · 20단원 · 80표현)
 *   2) media   : 신규 8대 실전 미디어 스피킹 시리즈 (8시리즈 × 20단원 = 160단원 · 640표현)
 *   3) scene   : 5대 작품별 회차/장면 정주행 (인턴 20 · HSMTMTS S1 50 · 프렌즈 60 · 주토피아 20 · 인사이드 아웃 1 20 = 170장면 · 680표현)
 *   4) classic : 기존 구버전 8대 시리즈 (80단원 · 320표현 — 원본 100% 보존)
 */

class NativeExpressionsEngine {
    constructor() {
        this.activeTrack = 'youtube'; // 'youtube' | 'media' | 'scene' | 'classic'
        this.activeSeriesByTrack = {
            youtube: 'yt-friends',
            media: 'media-cinema',
            scene: 'scene-intern',
            classic: 'series-daily'
        };
        this.activeSeriesId = 'yt-friends';
        this.activeEpisodeFilter = 'ALL'; // Track B 대량 장면(HSMTMTS E01~E10 / Friends S01~S10) 필터

        this.currentCategory = 'all';
        this.searchQuery = '';
        this.selectedDailyDate = null;
        this.selectedDailySeriesFilter = 'all';

        // 4단계 스튜디오 상태
        this.currentUnit = null;
        this.currentStudioStep = 1;
        this.studioState = this.createFreshStudioState();
        this.reflexTimerId = null;

        // 즐겨찾기 북마크 초기화
        this.bookmarks = [];
        this.reloadBookmarks();
    }

    createFreshStudioState() {
        return {
            // Classic v1 호환 상태
            step3Chips: {},
            step4QuizAnswers: {},
            step4WritingShow: {},

            // New Speaking Studio v5 상태
            exprPageIndex: 0,           // 각 단계 내 현재 표현 페이지 (0 ~ 3)
            visitedExprPages: {},       // { "step-idx": true }
            subtitleOn: true,           // Step 1: 자막 ON/OFF
            koSubtitleOn: true,         // Step 1: 한국어 해석 ON/OFF
            videoTab: {},               // { exprId: 'youtube' | 'youglish' }
            activeYtExprId: null,       // Step 1: 현재 활성 YouTube iframe 표현 ID
            ytAutoplayExprId: null,     // 사용자가 직접 클릭해 활성화한 표현 ID (자동재생)
            youglishOpen: {},           // { exprId: boolean }
            step2DrillTab: {},          // { exprId: 'shadow' | 'pattern' | 'call' | 'blind' }
            blindRevealed: {},          // { exprId: boolean }
            callRevealed: {},           // { key: boolean }
            micResults: {},             // { key: evalResult }
            micActiveKey: null,
            reflexCountdown: {},        // { exprId: number | 'GO' }
            reflexRevealed: {},         // { exprId: boolean }
            missionDone: {}             // { exprId: boolean }
        };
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

    escapeJsArg(str) {
        return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
    }

    // ------------------------------------------------------------------------
    // 데이터 접근 통합 헬퍼 (4대 트랙 통합)
    // ------------------------------------------------------------------------
    getTrackCatalog(track = this.activeTrack) {
        if (track === 'youtube') return window.NATIVE_YT_SERIES_CATALOG || [];
        if (track === 'media') return window.NATIVE_MEDIA_SERIES_CATALOG || [];
        if (track === 'scene') return window.NATIVE_SCENE_SERIES_CATALOG || [];
        return window.NATIVE_SERIES_CATALOG || [];
    }

    getTrackUnits(track = this.activeTrack) {
        if (track === 'youtube') return window.NATIVE_YT_UNITS_DATA || [];
        if (track === 'media') return window.NATIVE_MEDIA_UNITS_DATA || [];
        if (track === 'scene') return window.NATIVE_SCENE_UNITS_DATA || [];
        return window.NATIVE_UNITS_DATA || [];
    }

    getTrackExpressions(track = this.activeTrack) {
        if (track === 'youtube') return window.NATIVE_YT_EXPRESSIONS_BANK || [];
        if (track === 'media') return window.NATIVE_MEDIA_EXPRESSIONS_BANK || [];
        if (track === 'scene') return window.NATIVE_SCENE_EXPRESSIONS_BANK || [];
        return window.NATIVE_EXPRESSIONS_MASTER_BANK || [];
    }

    getAllCatalogs() {
        return [
            ...(window.NATIVE_YT_SERIES_CATALOG || []),
            ...(window.NATIVE_MEDIA_SERIES_CATALOG || []),
            ...(window.NATIVE_SCENE_SERIES_CATALOG || []),
            ...(window.NATIVE_SERIES_CATALOG || [])
        ];
    }

    getAllUnits() {
        return [
            ...(window.NATIVE_YT_UNITS_DATA || []),
            ...(window.NATIVE_MEDIA_UNITS_DATA || []),
            ...(window.NATIVE_SCENE_UNITS_DATA || []),
            ...(window.NATIVE_UNITS_DATA || [])
        ];
    }

    getAllExpressions() {
        return [
            ...(window.NATIVE_YT_EXPRESSIONS_BANK || []),
            ...(window.NATIVE_MEDIA_EXPRESSIONS_BANK || []),
            ...(window.NATIVE_SCENE_EXPRESSIONS_BANK || []),
            ...(window.NATIVE_EXPRESSIONS_MASTER_BANK || [])
        ];
    }

    isSpeakingUnit(unit) {
        if (!unit) return false;
        return unit.track === 'youtube' || unit.track === 'media' || unit.track === 'scene';
    }

    // ------------------------------------------------------------------------
    // 북마크 관리
    // ------------------------------------------------------------------------
    getBookmarkStorageKey() {
        const userId = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_native_bookmarks`;
    }

    reloadBookmarks() {
        try {
            const key = this.getBookmarkStorageKey();
            let raw = localStorage.getItem(key);
            if (!raw && (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId === 'user_default')) {
                raw = localStorage.getItem('veritas_native_bookmarks');
            }
            this.bookmarks = raw ? JSON.parse(raw) : [];
        } catch (e) {
            this.bookmarks = [];
        }
    }

    saveBookmarks() {
        try {
            localStorage.setItem(this.getBookmarkStorageKey(), JSON.stringify(this.bookmarks));
        } catch (e) {
            console.error('Failed to save native bookmarks:', e);
        }
    }

    isBookmarked(id) {
        return this.bookmarks.includes(id);
    }

    toggleBookmark(id, event) {
        if (event) event.stopPropagation();
        const idx = this.bookmarks.indexOf(id);
        if (idx !== -1) {
            this.bookmarks.splice(idx, 1);
        } else {
            this.bookmarks.push(id);
        }
        this.saveBookmarks();
        this.renderExpressionList();
    }

    // ------------------------------------------------------------------------
    // 트랙 · 시리즈 · 필터 전환
    // ------------------------------------------------------------------------
    setTrack(trackName) {
        const valid = ['youtube', 'media', 'scene', 'classic'];
        this.activeTrack = valid.includes(trackName) ? trackName : 'youtube';
        const catalog = this.getTrackCatalog(this.activeTrack);
        const savedSeries = this.activeSeriesByTrack[this.activeTrack];
        this.activeSeriesId = catalog.some(s => s.id === savedSeries)
            ? savedSeries
            : (catalog[0] ? catalog[0].id : '');
        this.activeEpisodeFilter = 'ALL';

        this.updateTrackSwitcherUI();
        this.renderSeriesDeck();
        this.renderUnitsGrid();
        this.renderExpressionList();
        if (window.lucide) window.lucide.createIcons();
    }

    updateTrackSwitcherUI() {
        document.querySelectorAll('#native-track-switcher [data-native-track]').forEach(btn => {
            const isActive = btn.getAttribute('data-native-track') === this.activeTrack;
            if (isActive) {
                btn.className = 'px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer bg-slate-900 text-white shadow-sm border border-slate-900';
            } else {
                btn.className = 'px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80';
            }
        });

        const headingEl = document.getElementById('series-deck-heading');
        const badgeEl = document.getElementById('series-deck-mode-badge');
        const trackHeaders = {
            youtube: ['▶️ YouTube 100% 공식 영상 타임스탬프 스피킹 Lab (5시리즈 · 20공식클립)', '실제 공식 영상 직재생 & 타임스탬프 반복'],
            media: ['🎬 실전 미디어 테마별 스피킹 체계 (8대 시리즈 × 20단원 = 160단원 · 640표현)', '영상·자막·4종 회화 스피킹 스튜디오'],
            scene: ['🎞️ 5대 대표 작품 회차/장면 정주행 (총 170장면 · 680표현)', '에피소드·장면 순서 정주행'],
            classic: ['📚 클래식 원어민 Lab — 기존 구버전 8대 시리즈 (총 80단원 · 320표현)', '구버전 원본 100% 보존']
        };
        const [hText, bText] = trackHeaders[this.activeTrack] || trackHeaders.youtube;
        if (headingEl) headingEl.textContent = hText;
        if (badgeEl) badgeEl.textContent = bText;
    }

    selectSeries(seriesId) {
        if (!seriesId) return;
        this.activeSeriesId = seriesId;
        this.activeSeriesByTrack[this.activeTrack] = seriesId;
        this.activeEpisodeFilter = 'ALL';
        this.renderSeriesDeck();
        this.renderUnitsGrid();
        this.renderExpressionList();
    }

    setEpisodeFilter(epGroup) {
        this.activeEpisodeFilter = epGroup || 'ALL';
        this.renderUnitsGrid();
    }

    getActiveDailyDate() {
        return this.selectedDailyDate || (window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10));
    }

    changeDailyDate(daysDelta) {
        const current = this.getActiveDailyDate();
        this.selectedDailyDate = window.storage.addDays(current, daysDelta);
        this.renderDailyMissions();
    }

    resetToToday() {
        this.selectedDailyDate = window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
        this.renderDailyMissions();
    }

    loadNextDailySet() {
        const dateStr = this.getActiveDailyDate();
        if (window.storage && window.storage.nextDailyExpressionSet) {
            window.storage.nextDailyExpressionSet(dateStr);
        }
        this.renderDailyMissions();
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
    }

    setDailySeriesFilter(seriesId) {
        this.selectedDailySeriesFilter = seriesId || 'all';
        this.renderDailyMissions();
    }

    setCategory(category) {
        this.currentCategory = category;
        document.querySelectorAll('.expr-cat-btn').forEach(btn => {
            if (btn.getAttribute('data-category') === category) {
                btn.classList.add('active-cat');
                btn.classList.remove('text-slate-700', 'bg-transparent');
            } else {
                btn.classList.remove('active-cat');
                btn.classList.add('text-slate-700');
            }
        });
        this.renderExpressionList();
    }

    setSearch(query) {
        this.searchQuery = (query || '').trim().toLowerCase();
        this.renderExpressionList();
    }

    render() {
        this.updateTrackSwitcherUI();
        this.renderDailyMissions();
        this.renderSeriesDeck();
        this.renderUnitsGrid();
        this.renderExpressionList();
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    // ------------------------------------------------------------------------
    // 1. 시리즈 카탈로그 덱 렌더링
    // ------------------------------------------------------------------------
    renderSeriesDeck() {
        const container = document.getElementById('native-series-deck');
        if (!container) return;

        const catalog = this.getTrackCatalog(this.activeTrack);
        const units = this.getTrackUnits(this.activeTrack);
        if (catalog.length > 0 && !catalog.some(s => s.id === this.activeSeriesId)) {
            this.activeSeriesId = catalog[0].id;
            this.activeSeriesByTrack[this.activeTrack] = this.activeSeriesId;
        }

        let totalCompletedAll = 0;

        const cardsHtml = catalog.map(series => {
            const seriesUnits = units.filter(u => u.seriesId === series.id);
            const totalUnits = seriesUnits.length || series.totalUnits || 10;
            const completedCount = window.storage && window.storage.getSeriesCompletedUnitsCount
                ? window.storage.getSeriesCompletedUnitsCount(series.id)
                : 0;
            totalCompletedAll += completedCount;
            const pct = totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0;
            const isActive = (series.id === this.activeSeriesId);
            const unitUnitLabel = this.activeTrack === 'scene' ? '장면' : '단원';

            return `
                <div onclick="window.nativeExpressionsEngine.selectSeries('${series.id}')"
                     class="group relative p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
                         isActive
                             ? 'bg-blue-50/80 border-blue-900 ring-2 ring-blue-900/20 shadow-md'
                             : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 shadow-2xs'
                     }">
                    <div class="flex items-start justify-between gap-1.5 mb-2">
                        <span class="text-2xl">${series.icon || '📚'}</span>
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            isActive ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-700'
                        }">
                            ${series.badge || '시리즈'}
                        </span>
                    </div>

                    <div class="space-y-1">
                        <div class="text-[11px] font-mono font-bold text-slate-400">Series ${series.seriesNumber}</div>
                        <h4 class="font-serif font-black text-xs sm:text-sm text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-1">
                            ${series.titleKo}
                        </h4>
                        <p class="text-[10px] text-slate-500 line-clamp-1">
                            ${series.titleEn}
                        </p>
                    </div>

                    <div class="mt-3 pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                        <div class="flex items-center justify-between text-[10px] font-mono">
                            <span class="text-slate-400">${series.levelRange || 'Lv.3~7'}</span>
                            <span class="font-bold ${pct === 100 ? 'text-emerald-700 font-black' : 'text-slate-600'}">
                                ${completedCount}/${totalUnits} (${pct}%)
                            </span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full ${pct === 100 ? 'bg-emerald-500' : 'bg-blue-900'} transition-all duration-300" style="width: ${pct}%"></div>
                        </div>
                        <div class="pt-1.5 flex items-center justify-between">
                            <span class="text-[10px] font-mono text-slate-400">총 ${totalUnits}${unitUnitLabel}</span>
                            <button type="button" onclick="event.stopPropagation(); window.nativeExpressionsEngine && window.nativeExpressionsEngine.openSeriesPlannerModal('${series.id}')" class="px-2 py-0.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 text-[10px] font-bold font-serif flex items-center gap-1 transition-colors cursor-pointer">
                                <span>📅 플래너</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = cardsHtml;

        const progressEl = document.getElementById('series-deck-overall-progress');
        if (progressEl) {
            const totalUnitsCount = units.length || 1;
            const overallPct = Math.round((totalCompletedAll / totalUnitsCount) * 100);
            const label = this.activeTrack === 'scene' ? '장면' : '단원';
            progressEl.innerHTML = `현재 트랙 총 ${totalUnitsCount}개 ${label} 중 <strong class="text-blue-900">${totalCompletedAll}개</strong> 완독 (${overallPct}%)`;
        }
    }

    // ------------------------------------------------------------------------
    // 2. 선택된 시리즈의 단원 / 장면 카드 그리드 렌더링 (에피소드·시즌 빠른 필터 포함)
    // ------------------------------------------------------------------------
    renderUnitsGrid() {
        const container = document.getElementById('native-series-units-grid');
        const epFilterBar = document.getElementById('native-episode-filter-bar');
        if (!container) return;

        const catalog = this.getTrackCatalog(this.activeTrack);
        const activeSeries = catalog.find(s => s.id === this.activeSeriesId) || catalog[0];
        const allTrackUnits = this.getTrackUnits(this.activeTrack);
        const seriesUnits = allTrackUnits.filter(u => u.seriesId === (activeSeries ? activeSeries.id : ''));

        // 상단 시리즈 헤더 갱신
        const badgeEl = document.getElementById('active-series-badge');
        const titleEl = document.getElementById('active-series-title');
        const descEl = document.getElementById('active-series-desc');
        const progressBadgeEl = document.getElementById('active-series-progress-badge');

        if (activeSeries && badgeEl) {
            badgeEl.innerText = `Series ${activeSeries.seriesNumber} • ${activeSeries.badge}`;
            titleEl.innerText = `${activeSeries.icon} ${activeSeries.titleKo} (${activeSeries.titleEn})`;
            descEl.innerText = activeSeries.desc;

            const completed = window.storage && window.storage.getSeriesCompletedUnitsCount
                ? window.storage.getSeriesCompletedUnitsCount(activeSeries.id)
                : 0;
            const unitWord = this.activeTrack === 'scene' ? '장면' : '단원';
            progressBadgeEl.innerHTML = `<span class="text-slate-500">진도:</span> <strong class="text-blue-900">${completed}</strong> / ${seriesUnits.length} ${unitWord} 완독`;
        }

        // 에피소드 / 시즌 빠른 필터 바 (HSMTMTS S1 E01~E10 · Friends S01~S10)
        const groups = (activeSeries && Array.isArray(activeSeries.episodeGroups) && activeSeries.episodeGroups.length > 0)
            ? activeSeries.episodeGroups
            : [];

        if (epFilterBar) {
            if (groups.length > 0) {
                epFilterBar.classList.remove('hidden');
                const filterTitle = activeSeries.filterLabel || '회차';
                epFilterBar.innerHTML = `
                    <span class="text-[11px] font-serif font-bold text-slate-600 mr-1">🎞️ ${filterTitle} 빠른 이동:</span>
                    <button type="button" onclick="window.nativeExpressionsEngine.setEpisodeFilter('ALL')"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${this.activeEpisodeFilter === 'ALL' ? 'bg-slate-900 text-white shadow-2xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'}">
                        전체 (${seriesUnits.length})
                    </button>
                    ${groups.map(g => {
                        const cnt = seriesUnits.filter(u => u.episodeGroup === g).length;
                        const active = this.activeEpisodeFilter === g;
                        return `
                            <button type="button" onclick="window.nativeExpressionsEngine.setEpisodeFilter('${g}')"
                                class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${active ? 'bg-blue-900 text-white shadow-2xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'}">
                                ${g} (${cnt})
                            </button>
                        `;
                    }).join('')}
                `;
            } else {
                epFilterBar.classList.add('hidden');
                epFilterBar.innerHTML = '';
            }
        }

        const visibleUnits = (this.activeEpisodeFilter !== 'ALL' && groups.length > 0)
            ? seriesUnits.filter(u => u.episodeGroup === this.activeEpisodeFilter)
            : seriesUnits;

        if (visibleUnits.length === 0) {
            container.innerHTML = `
                <div class="col-span-full py-8 text-center text-slate-400 text-xs">
                    이 시리즈에 등록된 단원이 없습니다.
                </div>
            `;
            return;
        }

        const cardsHtml = visibleUnits.map(unit => {
            const isDone = window.storage && window.storage.isNativeUnitCompleted
                ? window.storage.isNativeUnitCompleted(unit.unitId)
                : false;
            const hasOfficialYt = Boolean(unit.youtubeId);
            const codeBadge = unit.sceneCode || `Unit ${unit.unitNumber}`;

            const exprPills = (unit.expressions || []).map(e => `
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[11px] font-mono hover:border-blue-900 transition-colors">
                    <span class="text-blue-600 font-bold text-[10px]">●</span> ${this.escapeHtml(e.title)}
                </span>
            `).join('');

            return `
                <div class="group relative bg-white p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isDone
                        ? 'border-emerald-200 bg-emerald-50/20 shadow-xs'
                        : 'border-slate-200 hover:border-blue-900 hover:shadow-md'
                }">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-black ${
                                    isDone ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-800'
                                }">
                                    ${codeBadge}
                                </span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200">
                                    Lv.${unit.recommendedLevel || 3}
                                </span>
                                ${hasOfficialYt ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">▶️ 공식 영상</span>` : ''}
                            </div>
                            ${
                                isDone
                                    ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-serif font-bold">
                                           <span>✅</span> 완독
                                       </span>`
                                    : `<span class="text-[11px] font-mono text-slate-400">${this.isSpeakingUnit(unit) ? '스피킹 4단계' : '클래식 4단계'}</span>`
                            }
                        </div>

                        <h4 class="font-serif font-black text-base text-slate-900 group-hover:text-blue-900 transition-colors">
                            ${this.escapeHtml(unit.titleKo)}
                        </h4>
                        <div class="text-xs text-slate-500 font-mono mt-0.5">
                            ${this.escapeHtml(unit.titleEn)}
                        </div>

                        <p class="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                            ${this.escapeHtml(unit.summary || '')}
                        </p>

                        <div class="mt-3 pt-3 border-t border-slate-100">
                            <div class="text-[10px] font-mono font-bold text-slate-400 mb-1.5">핵심 스피킹 표현 4선</div>
                            <div class="flex flex-wrap gap-1.5">
                                ${exprPills}
                            </div>
                        </div>
                    </div>

                    <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span class="text-[11px] text-slate-400">
                            ${isDone ? '에빙하우스 SRS 복습 등록됨' : (this.isSpeakingUnit(unit) ? '🎬 영상·섀도잉 4단계 훈련' : '클래식 4단계 스튜디오')}
                        </span>
                        <button type="button"
                                onclick="window.nativeExpressionsEngine.openUnitStudio('${unit.unitId}')"
                                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-serif font-bold transition-all cursor-pointer shadow-xs ${
                                    isDone
                                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                                        : 'bg-blue-900 hover:bg-blue-800 text-white'
                                }">
                            <span>${isDone ? '🔄 다시 섀도잉' : (this.isSpeakingUnit(unit) ? '🎙️ 스피킹 스튜디오' : '🚀 4단계 스튜디오')}</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = cardsHtml;
        if (window.lucide) window.lucide.createIcons();
    }

    // ------------------------------------------------------------------------
    // 3. 데일리 미션 렌더링 (기존 대시보드/데일리 추천 100% 호환 + 섀도잉 체크 추가)
    // ------------------------------------------------------------------------
    renderDailyMissions() {
        const container = document.getElementById('daily-missions-section');
        if (!container) return;

        const todayStr = window.storage ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
        const activeDateStr = this.getActiveDailyDate();
        const isToday = (activeDateStr === todayStr);

        const offset = window.storage ? window.storage.getDailySetOffset(activeDateStr) : 0;
        const pastCompletedIds = window.storage ? window.storage.getPastCompletedDailyIds(activeDateStr) : [];
        const userLvl = window.storage ? window.storage.getAcademicLevel() : 3;

        const daily = this.getMasterDailyExpressions(activeDateStr, offset, pastCompletedIds, userLvl, this.selectedDailySeriesFilter);
        const expr1 = daily.expr1;
        const expr2 = daily.expr2;

        if (!expr1 || !expr2) {
            container.innerHTML = `<div class="p-6 rounded-2xl bg-slate-900 text-center text-slate-400 text-xs border border-slate-800">원어민 표현 데이터를 준비하는 중입니다...</div>`;
            return;
        }

        const isExpr1Done = window.storage && window.storage.isDailyMissionCompleted(activeDateStr, expr1.id);
        const isExpr2Done = window.storage && window.storage.isDailyMissionCompleted(activeDateStr, expr2.id);
        const totalMasteredDaily = window.storage ? window.storage.getTotalCompletedDailyCount() : 0;

        const seriesCatalog = this.getAllCatalogs();
        const seriesFilterOptions = `
            <option value="all" ${this.selectedDailySeriesFilter === 'all' ? 'selected' : ''}>🌐 전체 시리즈 통합 추천</option>
            ${seriesCatalog.map(s => `
                <option value="${s.id}" ${this.selectedDailySeriesFilter === s.id ? 'selected' : ''}>${s.icon} ${s.titleKo}</option>
            `).join('')}
        `;

        container.innerHTML = `
            <div class="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-7 border border-slate-800 shadow-md">
                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
                    <div>
                        <div class="flex flex-wrap items-center gap-2 mb-2">
                            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 font-mono text-xs font-bold border border-amber-400/30">
                                <i data-lucide="calendar-days" class="w-3.5 h-3.5"></i>
                                <span>${activeDateStr} ${isToday ? '(오늘)' : ''} 데일리 스피킹 추천</span>
                            </span>
                            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-200 font-mono text-[11px]">
                                Set #${offset + 1}
                            </span>
                        </div>
                        <h2 class="font-serif font-black text-xl sm:text-2xl text-white">
                            하루 2표현 입에 붙이기 — 원어민 데일리 미션
                        </h2>
                        <p class="text-xs sm:text-sm text-slate-300 mt-1">
                            매일 새로운 2개 표현을 듣고 <strong>🎙️ 10초 섀도잉</strong>으로 바로 말해 본 뒤 스튜디오로 직행하세요.
                        </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 self-start lg:self-auto shrink-0">
                        <select onchange="window.nativeExpressionsEngine.setDailySeriesFilter(this.value)"
                                class="bg-white/10 text-white text-xs px-3 py-1.5 rounded-xl border border-white/20 outline-none focus:border-amber-400 cursor-pointer max-w-[200px]">
                            ${seriesFilterOptions}
                        </select>
                        <div class="inline-flex items-center bg-white/10 rounded-xl p-1 border border-white/10">
                            <button onclick="window.nativeExpressionsEngine.changeDailyDate(-1)" class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer">
                                <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i> 어제
                            </button>
                            <button onclick="window.nativeExpressionsEngine.resetToToday()" class="px-2.5 py-1.5 rounded-lg ${isToday ? 'bg-amber-400 text-slate-950 font-bold' : 'hover:bg-white/10 text-slate-200'} text-xs transition-colors cursor-pointer">
                                오늘
                            </button>
                            <button onclick="window.nativeExpressionsEngine.changeDailyDate(1)" class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer">
                                내일 <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
                            </button>
                        </div>
                        <button onclick="window.nativeExpressionsEngine.loadNextDailySet()" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-serif font-bold text-xs flex items-center gap-1 transition-all shadow-sm cursor-pointer">
                            <i data-lucide="shuffle" class="w-3.5 h-3.5"></i> 2개 더 뽑기
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-6">
                    ${this.renderDailyCard(expr1, isExpr1Done, activeDateStr, '첫 번째 추천')}
                    ${this.renderDailyCard(expr2, isExpr2Done, activeDateStr, '두 번째 추천')}
                </div>

                <div class="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
                    <div class="flex items-center gap-2">
                        <i data-lucide="trophy" class="w-4 h-4 text-amber-400"></i>
                        <span>누적 마스터 표현: <strong class="text-amber-300 font-mono text-sm">${totalMasteredDaily}개</strong></span>
                    </div>
                    <span class="text-slate-400">학습 완료 시 에빙하우스 망각곡선 1일·3일·7일·30일 주기 복습 큐에 자동 등록됩니다.</span>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    renderDailyCard(expr, isDone, activeDateStr, label) {
        if (!expr) return '';
        const isBm = this.isBookmarked(expr.id);
        const seriesTitle = (expr.mediaSource && expr.mediaSource.workTitle) || expr.seriesTitleKo || '원어민 실전 표현';
        const unitTitle = (expr.mediaSource && expr.mediaSource.sceneLabel) || expr.unitTitleKo || `Unit ${expr.unitNumber || 1}`;
        const activeSentence = expr.exampleEn || expr.audioSentence || (expr.awkwardVsNative && expr.awkwardVsNative.native) || '';
        const activeMeaning = expr.koreanMeaning || expr.exampleKo || '';

        return `
            <div class="rounded-xl p-5 border transition-all ${
                isDone
                    ? 'bg-emerald-950/40 border-emerald-500/40'
                    : 'bg-white/5 border-white/10 hover:border-amber-400/50'
            } flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            ${label} • ${expr.toneBadge || expr.category || 'speaking'}
                        </span>
                        <div class="flex items-center gap-2">
                            <span class="text-[11px] font-mono text-slate-400">Lv.${expr.level || 3}</span>
                            <button onclick="window.nativeExpressionsEngine.toggleBookmark('${expr.id}', event)"
                                    class="text-slate-400 hover:text-amber-400 transition-colors cursor-pointer text-xs" title="북마크 토글">
                                ${isBm ? '⭐' : '☆'}
                            </button>
                        </div>
                    </div>

                    <div class="flex items-baseline gap-2 flex-wrap">
                        <h3 class="font-serif font-black text-xl text-white">
                            ${this.escapeHtml(expr.title)}
                        </h3>
                        <span class="text-xs text-amber-300 font-medium">
                            ${this.escapeHtml(activeMeaning)}
                        </span>
                    </div>

                    <div class="mt-2 text-[11px] font-mono text-slate-300 bg-black/30 px-2.5 py-1 rounded-md border border-white/5 flex items-center justify-between">
                        <span class="truncate">🎬 ${this.escapeHtml(seriesTitle)} • ${this.escapeHtml(unitTitle)}</span>
                        ${expr.unitId ? `
                            <button onclick="window.nativeExpressionsEngine.openUnitStudio('${expr.unitId}')" class="text-amber-300 hover:underline shrink-0 ml-2 cursor-pointer font-bold">
                                스튜디오 →
                            </button>
                        ` : ''}
                    </div>

                    ${activeSentence ? `
                        <div class="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1.5">
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider">실전 원어민 대사</span>
                                <div class="flex items-center gap-1.5">
                                    <button onclick="window.tts.speak('${this.escapeJsArg(activeSentence)}')"
                                            class="px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-[11px] font-semibold cursor-pointer">
                                        🔊 듣기
                                    </button>
                                    <button onclick="window.shadowingEngine && window.shadowingEngine.openPracticeModal({ targetText: '${this.escapeJsArg(activeSentence)}', meaning: '${this.escapeJsArg(activeMeaning)}', title: '데일리 10초 섀도잉 체크' })"
                                            class="px-2 py-0.5 rounded-md bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 text-[11px] font-semibold cursor-pointer">
                                        🎙️ 따라 말하기
                                    </button>
                                </div>
                            </div>
                            <div class="text-xs sm:text-sm text-slate-100 font-serif leading-relaxed italic">
                                "${this.renderInteractiveSentenceTokens(activeSentence, activeMeaning)}"
                            </div>
                        </div>
                    ` : ''}
                </div>

                <div class="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <span class="text-[11px] text-slate-400">
                        ${isDone ? '✅ 학습 완료됨' : '미학습 상태'}
                    </span>
                    <div class="flex items-center gap-2">
                        ${expr.unitId ? `
                            <button onclick="window.nativeExpressionsEngine.openUnitStudio('${expr.unitId}')"
                                    class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-serif font-bold transition-all cursor-pointer">
                                스튜디오
                            </button>
                        ` : ''}
                        <button onclick="window.nativeExpressionsEngine.completeDailyMission('${expr.id}', '${activeDateStr}')"
                                class="px-3.5 py-1.5 rounded-lg text-xs font-serif font-bold transition-all cursor-pointer shadow-xs ${
                                    isDone
                                        ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/40'
                                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-black'
                                }">
                            ${isDone ? '완료 취소' : '학습 완료 & 복습 등록'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    completeDailyMission(exprId, dateStr) {
        const d = dateStr || this.getActiveDailyDate();
        const allExprs = this.getAllExpressions();
        let expr = allExprs.find(e => e.id === exprId) || (window.NATIVE_EXPRESSIONS_MAP && window.NATIVE_EXPRESSIONS_MAP[exprId]);
        if (!expr && typeof findNativeExpressionById === 'function') {
            expr = findNativeExpressionById(exprId);
        }

        const isDone = window.storage.isDailyMissionCompleted(d, exprId);
        if (isDone) {
            if (window.storage.dailyMissions[d]) {
                delete window.storage.dailyMissions[d][exprId];
                window.storage.saveDailyMissions();
            }
        } else {
            if (expr && window.storage.registerDailyNativeExpression) {
                window.storage.registerDailyNativeExpression(expr, d);
            }
            if (window.storage && typeof window.storage.addExp === 'function') {
                window.storage.addExp(15, `데일리 원어민 표현 완료 (${expr ? expr.title : ''})`);
            }
        }

        this.renderDailyMissions();
        this.renderUnitsGrid();
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
    }

    getMasterDailyExpressions(dateStr, extraOffset = 0, completedIds = [], userLevel = null, seriesFilter = 'all') {
        const bank = this.getAllExpressions();
        if (bank.length === 0) return { expr1: null, expr2: null };

        let pool = bank;
        if (seriesFilter && seriesFilter !== 'all') {
            pool = bank.filter(e => e.seriesId === seriesFilter);
            if (pool.length === 0) pool = bank;
        }

        const parts = (dateStr || new Date().toISOString().slice(0, 10)).split('-').map(Number);
        const utcDays = Math.floor(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1) / 86400000);
        const baseIndex = Math.abs(utcDays * 2 + extraOffset * 2);

        let uncompleted = pool.filter(e => !completedIds.includes(e.id));
        if (uncompleted.length < 2) uncompleted = pool;

        const idx1 = baseIndex % uncompleted.length;
        const idx2 = (baseIndex + 1) % uncompleted.length;
        let expr1 = uncompleted[idx1];
        let expr2 = uncompleted[idx2];
        if (expr1 && expr2 && expr1.id === expr2.id && uncompleted.length > 1) {
            expr2 = uncompleted[(idx2 + 1) % uncompleted.length];
        }
        return { expr1, expr2 };
    }

    // =========================================================================
    // 4단계 몰입형 스튜디오 모달 (신규 스피킹 스튜디오 v5 + 구버전 클래식 원본 호환)
    // =========================================================================
    openUnitStudio(unitId) {
        const allUnits = this.getAllUnits();
        const unit = allUnits.find(u => u.unitId === unitId);
        if (!unit) {
            alert('단원 데이터를 찾을 수 없습니다.');
            return;
        }

        this.stopAllAudioAndTimers();
        this.currentUnit = unit;
        this.currentStudioStep = 1;
        this.studioState = this.createFreshStudioState();

        const modal = document.getElementById('modal-expression-studio');
        if (!modal) return;

        const catalog = this.getAllCatalogs();
        const series = catalog.find(s => s.id === unit.seriesId);

        const seriesBadgeEl = document.getElementById('studio-series-badge');
        const unitBadgeEl = document.getElementById('studio-unit-badge');
        const titleEl = document.getElementById('studio-unit-title');
        const iconEl = document.getElementById('studio-header-icon');

        if (seriesBadgeEl) seriesBadgeEl.innerText = series ? series.titleKo : '원어민 시리즈';
        if (unitBadgeEl) unitBadgeEl.innerText = unit.sceneCode || `Unit ${unit.unitNumber}`;
        if (titleEl) titleEl.innerText = `${unit.titleKo} (${unit.titleEn})`;
        if (iconEl && series) iconEl.innerText = series.icon || '✨';

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        this.renderStudioStep({ resetScroll: true });
    }

    stopAllAudioAndTimers() {
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
        if (window.shadowingEngine && typeof window.shadowingEngine.stopListening === 'function') {
            window.shadowingEngine.stopListening();
        }
        if (this.reflexTimerId) {
            clearInterval(this.reflexTimerId);
            this.reflexTimerId = null;
        }
    }

    closeUnitStudio() {
        this.stopAllAudioAndTimers();
        const modal = document.getElementById('modal-expression-studio');
        if (modal) modal.classList.add('hidden');
        document.body.style.overflow = '';
        this.renderUnitsGrid();
        this.renderSeriesDeck();
    }

    goToStudioStep(step, exprIdx = 0) {
        this.stopAllAudioAndTimers();
        if (step < 1) step = 1;
        if (step > 4) step = 4;
        this.currentStudioStep = step;
        const exprs = (this.currentUnit && this.currentUnit.expressions) || [];
        const safeIdx = Math.max(0, Math.min(exprIdx, Math.max(0, exprs.length - 1)));
        this.studioState.exprPageIndex = safeIdx;
        this.studioState.ytAutoplayExprId = null;
        if (exprs[safeIdx]) {
            this.studioState.activeYtExprId = exprs[safeIdx].id;
        }
        this.renderStudioStep({ resetScroll: true });
    }

    goToExprPage(idx) {
        if (!this.currentUnit) return;
        const exprs = this.currentUnit.expressions || [];
        if (exprs.length === 0) return;
        const safeIdx = Math.max(0, Math.min(idx, exprs.length - 1));
        this.stopAllAudioAndTimers();
        this.studioState.exprPageIndex = safeIdx;
        this.studioState.ytAutoplayExprId = null;
        if (exprs[safeIdx]) {
            this.studioState.activeYtExprId = exprs[safeIdx].id;
        }
        this.renderStudioStep({ resetScroll: true });
    }

    prevExprPage() {
        const cur = this.studioState.exprPageIndex || 0;
        if (cur > 0) this.goToExprPage(cur - 1);
    }

    nextExprPage() {
        const exprs = (this.currentUnit && this.currentUnit.expressions) || [];
        const cur = this.studioState.exprPageIndex || 0;
        if (cur < exprs.length - 1) this.goToExprPage(cur + 1);
    }

    prevStudioStep() {
        if (this.currentUnit && this.isSpeakingUnit(this.currentUnit)) {
            const exprs = this.currentUnit.expressions || [];
            const cur = this.studioState.exprPageIndex || 0;
            if (cur > 0) {
                this.goToExprPage(cur - 1);
                return;
            }
            if (this.currentStudioStep > 1) {
                this.goToStudioStep(this.currentStudioStep - 1, Math.max(0, exprs.length - 1));
            }
            return;
        }
        if (this.currentStudioStep > 1) this.goToStudioStep(this.currentStudioStep - 1);
    }

    nextStudioStep() {
        if (this.currentUnit && this.isSpeakingUnit(this.currentUnit)) {
            const exprs = this.currentUnit.expressions || [];
            const cur = this.studioState.exprPageIndex || 0;
            if (cur < exprs.length - 1) {
                this.goToExprPage(cur + 1);
                return;
            }
        }
        if (this.currentStudioStep < 4) {
            this.goToStudioStep(this.currentStudioStep + 1, 0);
        } else {
            this.completeUnit();
        }
    }

    completeUnit() {
        if (!this.currentUnit) return;
        const unit = this.currentUnit;
        const isSpeaking = this.isSpeakingUnit(unit);

        if (window.storage && window.storage.markNativeUnitCompleted) {
            window.storage.markNativeUnitCompleted(unit.unitId, unit);
        }

        if (window.storage && typeof window.storage.recordHistoryLog === 'function') {
            window.storage.recordHistoryLog({
                type: 'native',
                title: `원어민 실전 스피킹: [${unit.sceneCode || 'Unit ' + unit.unitNumber}] ${unit.titleKo}`,
                detail: `4단계 실전 스튜디오 완독 및 핵심 4표현 SRS 복습 등록`,
                score: 100,
                total: 100,
                wordCount: (unit.expressions || []).length || 4,
                accuracy: 100,
                actionTab: 'expressions'
            });
        }

        if (window.storage && typeof window.storage.addExp === 'function') {
            window.storage.addExp(isSpeaking ? 40 : 25, `원어민 스튜디오 완독 (${unit.titleKo})`);
            if (typeof window.storage.checkDailyMissionBonus === 'function') {
                window.storage.checkDailyMissionBonus();
            }
        }

        if (window.heatmapEngine && typeof window.heatmapEngine.render === 'function') {
            window.heatmapEngine.render();
        }

        alert(`🎉 축하합니다!\n[${unit.sceneCode || 'Unit ' + unit.unitNumber}: ${unit.titleKo}] 4단계 파이프라인을 성공적으로 완독했습니다!\n\n+${isSpeaking ? 40 : 25} EXP 획득 & 단원 내 핵심 표현 4개가 에빙하우스 복습 큐에 자동 등록되었습니다.`);

        this.closeUnitStudio();
        this.render();
        if (window.app && window.app.renderDashboard) {
            window.app.renderDashboard();
        }
    }

    renderStudioStep(opts = {}) {
        const bodyEl = document.getElementById('expression-studio-body');
        const prevBtn = document.getElementById('studio-prev-step-btn');
        const nextBtn = document.getElementById('studio-next-step-btn');
        const indicatorEl = document.getElementById('studio-step-indicator');
        if (!bodyEl || !this.currentUnit) return;

        const prevScrollTop = bodyEl.scrollTop;
        const isSpeaking = this.isSpeakingUnit(this.currentUnit);
        const exprs = this.currentUnit.expressions || [];
        const totalExprs = exprs.length || 1;
        let activeIdx = Math.max(0, Math.min(this.studioState.exprPageIndex || 0, totalExprs - 1));
        this.studioState.exprPageIndex = activeIdx;
        if (isSpeaking) {
            this.studioState.visitedExprPages[`${this.currentStudioStep}-${activeIdx}`] = true;
        }

        const desktopLabels = isSpeaking
            ? ['1. 영상·자막·다예문 & 뜻', '2. 4종 멀티 회화 훈련', '3. 3초 즉각 스피킹', '4. 실전 써먹기 미션']
            : ['1. 뉘앙스 탐구 & 쉐도잉', '2. 리얼 다이얼로그', '3. 1초 반응 스피킹', '4. 뉘앙스 배틀 & 영작'];
        const mobLabels = isSpeaking
            ? ['1.영상·뜻', '2.4종회화', '3.3초스피킹', '4.실전미션']
            : ['1.뉘앙스', '2.대화문', '3.1초반응', '4.퀴즈/영작'];

        document.querySelectorAll('.expr-studio-step-btn').forEach(btn => {
            const step = Number(btn.getAttribute('data-step'));
            if (desktopLabels[step - 1]) btn.textContent = desktopLabels[step - 1];
            if (step === this.currentStudioStep) {
                btn.className = 'expr-studio-step-btn px-2.5 py-1 rounded-lg border font-bold bg-amber-400 text-slate-950 border-amber-300 transition-all cursor-pointer shadow-xs';
            } else if (step < this.currentStudioStep) {
                btn.className = 'expr-studio-step-btn px-2.5 py-1 rounded-lg border text-emerald-300 border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/40 transition-all cursor-pointer';
            } else {
                btn.className = 'expr-studio-step-btn px-2.5 py-1 rounded-lg border text-slate-300 border-slate-700 hover:bg-slate-700/50 transition-all cursor-pointer';
            }
        });

        document.querySelectorAll('.expr-studio-mob-step').forEach(btn => {
            const step = Number(btn.getAttribute('data-step'));
            if (mobLabels[step - 1]) btn.textContent = mobLabels[step - 1];
            if (step === this.currentStudioStep) {
                btn.className = 'expr-studio-mob-step px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold';
            } else {
                btn.className = 'expr-studio-mob-step px-2 py-0.5 rounded text-slate-300';
            }
        });

        if (isSpeaking) {
            if (prevBtn) {
                prevBtn.disabled = (this.currentStudioStep === 1 && activeIdx === 0);
                if (activeIdx > 0) {
                    prevBtn.innerHTML = `← 이전 표현 (${activeIdx}/${totalExprs})`;
                } else if (this.currentStudioStep > 1) {
                    prevBtn.innerHTML = `← Step ${this.currentStudioStep - 1} 단계로`;
                } else {
                    prevBtn.innerHTML = '← 이전 단계';
                }
            }
            if (nextBtn) {
                if (activeIdx < totalExprs - 1) {
                    nextBtn.innerHTML = `다음 표현 (${activeIdx + 2}/${totalExprs}) →`;
                    nextBtn.className = 'px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-serif font-bold transition-all shadow-sm cursor-pointer';
                } else if (this.currentStudioStep < 4) {
                    nextBtn.innerHTML = `Step ${this.currentStudioStep + 1} 단계로 →`;
                    nextBtn.className = 'px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold transition-all shadow-sm cursor-pointer';
                } else {
                    nextBtn.innerHTML = '🏆 단원 완독 & SRS 등록 (+40 EXP)';
                    nextBtn.className = 'px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-black transition-all shadow-md cursor-pointer';
                }
            }
            if (indicatorEl) {
                indicatorEl.innerHTML = `<span class="text-blue-900 font-bold">${desktopLabels[this.currentStudioStep - 1]}</span> <span class="text-slate-300 mx-1">|</span> <strong class="text-indigo-700">표현 ${activeIdx + 1}/${totalExprs}</strong>`;
            }
        } else {
            if (prevBtn) {
                prevBtn.disabled = (this.currentStudioStep === 1);
                prevBtn.innerHTML = '← 이전 단계';
            }
            if (nextBtn) {
                if (this.currentStudioStep === 4) {
                    nextBtn.innerHTML = '🏆 단원 완독 & 복습 등록';
                    nextBtn.className = 'px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-serif font-black transition-all shadow-md cursor-pointer';
                } else {
                    nextBtn.innerHTML = `Step ${this.currentStudioStep + 1} 단계로 →`;
                    nextBtn.className = 'px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold transition-all shadow-sm cursor-pointer';
                }
            }
            if (indicatorEl) {
                indicatorEl.innerHTML = `<span class="text-blue-900 font-bold">${desktopLabels[this.currentStudioStep - 1]}</span> (Step ${this.currentStudioStep}/4)`;
            }
        }

        if (isSpeaking) {
            switch (this.currentStudioStep) {
                case 1: bodyEl.innerHTML = this.renderSpeakingStep1Theater(); break;
                case 2: bodyEl.innerHTML = this.renderSpeakingStep2MultiDrills(); break;
                case 3: bodyEl.innerHTML = this.renderSpeakingStep3Reflex(); break;
                case 4: bodyEl.innerHTML = this.renderSpeakingStep4SpeakOut(); break;
            }
        } else {
            // 기존 구버전 클래식 스튜디오 100% 보존
            switch (this.currentStudioStep) {
                case 1: bodyEl.innerHTML = this.renderStep1Nuance(); break;
                case 2: bodyEl.innerHTML = this.renderStep2Dialogue(); break;
                case 3: bodyEl.innerHTML = this.renderStep3Reaction(); break;
                case 4: bodyEl.innerHTML = this.renderStep4QuizWriting(); break;
            }
        }

        bodyEl.scrollTop = opts.resetScroll ? 0 : prevScrollTop;
        if (window.lucide) window.lucide.createIcons();
    }

    /**
     * [신규 스피킹 스튜디오] 단계 내 4페이지(표현별 1페이지) 네비게이션 바
     */
    renderExprPageNavigator(exprs, activeIdx) {
        const total = exprs.length || 1;
        const step = this.currentStudioStep;
        return `
            <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="flex items-center gap-2 shrink-0">
                    <span class="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 font-mono text-xs font-black">
                        📄 페이지 ${activeIdx + 1} / ${total}
                    </span>
                    <span class="text-[11px] text-slate-500 font-medium hidden md:inline">한 표현씩 집중하고 넘겨보세요</span>
                </div>

                <div class="flex items-center gap-1.5 flex-wrap">
                    <button type="button" onclick="window.nativeExpressionsEngine.prevExprPage()"
                        ${activeIdx === 0 ? 'disabled' : ''}
                        class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold transition-all ${activeIdx === 0 ? 'bg-slate-50 text-slate-300 cursor-not-allowed' : 'bg-white hover:bg-slate-100 text-slate-700 cursor-pointer'}">
                        ◀
                    </button>
                    ${exprs.map((item, i) => {
                        const isCurrent = i === activeIdx;
                        const visited = Boolean(this.studioState.visitedExprPages[`${step}-${i}`]);
                        return `
                            <button type="button" onclick="window.nativeExpressionsEngine.goToExprPage(${i})"
                                class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 max-w-[165px] ${
                                    isCurrent
                                        ? 'bg-blue-900 text-white border border-amber-400 shadow-xs'
                                        : (visited
                                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
                                            : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100')
                                }">
                                <span class="font-mono text-[10px] ${isCurrent ? 'text-amber-300' : (visited ? 'text-emerald-600' : 'text-slate-400')}">${visited && !isCurrent ? '✓' : (i + 1)}</span>
                                <span class="truncate">${this.escapeHtml(item.title)}</span>
                            </button>
                        `;
                    }).join('')}
                    <button type="button" onclick="window.nativeExpressionsEngine.nextExprPage()"
                        ${activeIdx === total - 1 ? 'disabled' : ''}
                        class="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold transition-all ${activeIdx === total - 1 ? 'bg-slate-50 text-slate-300 cursor-not-allowed' : 'bg-white hover:bg-slate-100 text-slate-700 cursor-pointer'}">
                        ▶
                    </button>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // [신규 스피킹 스튜디오 v5] Step 1: 통합 영상·자막·다예문 시어터 & 뜻 디코딩
    //   - 최상단(1+3순위 결합): 실제 원어민 영상 + 자막 ON/OFF + 파란색 핵심 표현 클릭 반복 듣기 + 4종 예문·대사
    //   - 하단(2순위): 명확한 한국어 뜻 & 원어민 뉘앙스 카드
    // =========================================================================
    highlightCoreExpressionBlue(sentence, corePhrase, exprId) {
        if (!sentence) return '';
        const cleanPhrase = String(corePhrase || '')
            .replace(/ -ing/gi, '')
            .replace(/someone's/gi, '')
            .replace(/someone/gi, '')
            .trim();

        const safeSentence = this.escapeHtml(sentence);
        if (!cleanPhrase) return safeSentence;

        // 문장 내에서 핵심 표현(또는 핵심 2단어 이상)을 대소문자 무시하고 찾아 파란색 클릭형 버튼으로 강조!
        const escapedRegex = cleanPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(${escapedRegex})`, 'gi');
        const repeatCall = `window.nativeExpressionsEngine.replayBlueExpression('${exprId}', '${this.escapeJsArg(cleanPhrase)}', '${this.escapeJsArg(sentence)}')`;

        if (re.test(safeSentence)) {
            return safeSentence.replace(re, `<button type="button" onclick="${repeatCall}" class="inline px-1.5 py-0.5 mx-0.5 rounded-md bg-blue-100 hover:bg-blue-200 text-blue-700 font-black border-b-2 border-blue-500 transition-colors cursor-pointer" title="클릭하면 이 표현을 한 번 더 들을 수 있습니다">🔊 $1</button>`);
        }

        // 형태 변화(과거형·복수형 등)로 완전 일치하지 않을 경우 첫 핵심 단어를 찾아 파란색 강조
        const words = cleanPhrase.split(/\s+/).filter(w => w.length >= 3);
        if (words.length > 0) {
            const stem = words[0].slice(0, Math.max(3, words[0].length - 1)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const stemRe = new RegExp(`(\\b${stem}[a-z']*)`, 'i');
            if (stemRe.test(safeSentence)) {
                return safeSentence.replace(stemRe, `<button type="button" onclick="${repeatCall}" class="inline px-1.5 py-0.5 mx-0.5 rounded-md bg-blue-100 hover:bg-blue-200 text-blue-700 font-black border-b-2 border-blue-500 transition-colors cursor-pointer" title="클릭하면 이 표현을 한 번 더 들을 수 있습니다">🔊 $1</button>`);
            }
        }

        return safeSentence;
    }

    replayBlueExpression(exprId, phrase, fullSentence) {
        const expr = (this.currentUnit?.expressions || []).find(e => e.id === exprId);
        // 1. 공식 YouTube 임베드가 있는 표현이면 해당 시작 초(startSec)로 점프하여 구간 반복!
        if (expr && expr.mediaSource && expr.mediaSource.youtubeId) {
            const iframe = document.getElementById(`yt-player-${exprId}`);
            const start = expr.mediaSource.startSec || 0;
            const cc = this.studioState.subtitleOn ? 1 : 0;
            if (iframe) {
                iframe.src = `https://www.youtube-nocookie.com/embed/${expr.mediaSource.youtubeId}?start=${start}&autoplay=1&rel=0&cc_load_policy=${cc}&t=${Date.now()}`;
            } else if ((this.studioState.videoTab[exprId] || 'youtube') === 'youtube') {
                this.studioState.activeYtExprId = exprId;
                this.studioState.ytAutoplayExprId = exprId;
                this.renderStudioStep();
            }
        }
        // 2. 원어민 TTS로 핵심 표현을 또렷하게 한 번 더 반복 재생!
        if (window.tts) {
            const accent = (expr && expr.mediaSource && expr.mediaSource.accent) || window.tts.voiceLang || 'en-US';
            window.tts.speak(phrase, {
                accent,
                onEnd: () => {
                    if (fullSentence && fullSentence.toLowerCase() !== phrase.toLowerCase()) {
                        setTimeout(() => window.tts.speak(fullSentence, { accent }), 300);
                    }
                }
            });
        }
    }

    activateYtPlayer(exprId) {
        this.studioState.videoTab[exprId] = 'youtube';
        this.studioState.activeYtExprId = exprId;
        this.studioState.ytAutoplayExprId = exprId;
        this.renderStudioStep();
    }

    toggleStudioSubtitles() {
        this.studioState.subtitleOn = !this.studioState.subtitleOn;
        this.renderStudioStep();
    }

    toggleStudioKoSubtitles() {
        this.studioState.koSubtitleOn = !this.studioState.koSubtitleOn;
        this.renderStudioStep();
    }

    setExprVideoTab(exprId, tab) {
        this.studioState.videoTab[exprId] = tab;
        if (tab === 'youglish') {
            this.studioState.youglishOpen[exprId] = true;
        }
        this.renderStudioStep();
    }

    toggleYouGlishEmbed(exprId) {
        this.studioState.youglishOpen[exprId] = !this.studioState.youglishOpen[exprId];
        this.renderStudioStep();
    }

    renderSpeakingStep1Theater() {
        const exprs = this.currentUnit.expressions || [];
        const activeIdx = Math.max(0, Math.min(this.studioState.exprPageIndex || 0, Math.max(0, exprs.length - 1)));
        const expr = exprs[activeIdx];
        if (!expr) return '';
        const idx = activeIdx;
        const subOn = this.studioState.subtitleOn;
        const koOn = this.studioState.koSubtitleOn;

        const ms = expr.mediaSource || {};
        const hasYt = Boolean(ms.youtubeId);
        const activeVidTab = this.studioState.videoTab[expr.id] || (hasYt ? 'youtube' : 'youglish');
        const isYgOpen = Boolean(this.studioState.youglishOpen[expr.id]);
        const accentSlug = (ms.accent === 'en-GB' || window.tts?.voiceLang === 'en-GB') ? 'uk' : 'us';
        const cleanQ = encodeURIComponent(String(expr.title || '').replace(/ -ing|someone's|someone/gi, '').trim());
        const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`"${ms.workTitle || ''}" "${expr.title}" scene`)}`;
        const playPhraseUrl = `https://www.playphrase.me/#/search?q=${cleanQ}`;
        const youglishDirectUrl = `https://youglish.com/pronounce/${cleanQ}/english/${accentSlug}`;
        const examples = Array.isArray(expr.examples) && expr.examples.length > 0
            ? expr.examples
            : [{ tag: '🎬 핵심 대사', en: expr.audioSentence || '', ko: expr.koreanMeaning || '' }];
        const shouldAuto = this.studioState.ytAutoplayExprId === expr.id ? 1 : 0;

        return `
            <div class="max-w-4xl mx-auto space-y-4">
                <!-- 4페이지 표현 전환 네비게이터 (1표현 = 1페이지) -->
                ${this.renderExprPageNavigator(exprs, activeIdx)}

                <!-- 상단 통합 컨트롤 바: 자막 ON/OFF · 한국어 해석 · US/UK 억양 · 배속 -->
                <div class="p-3 bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-md flex flex-wrap items-center justify-between gap-2.5 text-xs">
                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" onclick="window.nativeExpressionsEngine.toggleStudioSubtitles()"
                            class="px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${subOn ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}">
                            <span>${subOn ? '💬 자막 ON' : '🙈 자막 OFF (리스닝 집중)'}</span>
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.toggleStudioKoSubtitles()"
                            class="px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${koOn ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}">
                            ${koOn ? '🇰🇷 해석 ON' : '해석 OFF'}
                        </button>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5">
                        <button type="button" data-tts-accent-short onclick="window.tts && window.tts.toggleAccent()"
                            class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono font-bold border border-slate-600 cursor-pointer">
                            ${window.tts ? window.tts.getAccentLabel() : '🇺🇸 US'}
                        </button>
                        <select data-tts-rate-select onchange="window.tts && window.tts.setRate(this.value, true)"
                            class="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-mono font-bold border border-slate-600 outline-none cursor-pointer">
                            <option value="0.75" ${window.tts?.rate === 0.75 ? 'selected' : ''}>0.75x</option>
                            <option value="0.9" ${window.tts?.rate === 0.9 ? 'selected' : ''}>0.9x</option>
                            <option value="1" ${(!window.tts || window.tts.rate === 1) ? 'selected' : ''}>1.0x</option>
                            <option value="1.15" ${window.tts?.rate === 1.15 ? 'selected' : ''}>1.15x</option>
                            <option value="1.25" ${window.tts?.rate === 1.25 ? 'selected' : ''}>1.25x</option>
                        </select>
                        <span class="hidden md:inline text-[11px] text-blue-300 font-medium ml-1">💡 파란색 표현 클릭 = 다시 듣기</span>
                    </div>
                </div>

                <!-- 현재 페이지 표현 통합 시어터 카드 (1/4 ~ 4/4) -->
                <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <!-- 상단 헤더: 표현 번호 & 출처 배지 -->
                    <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5 flex-wrap">
                            <span class="w-7 h-7 rounded-full bg-blue-900 text-white text-xs font-mono font-black flex items-center justify-center shadow-xs">${idx + 1}</span>
                            <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-bold">
                                🎬 ${this.escapeHtml(ms.workTitle || 'Real Media')}
                            </span>
                            <span class="text-xs font-mono text-slate-500">${this.escapeHtml(ms.sceneLabel || '')}</span>
                        </div>
                        <button type="button" onclick="window.nativeExpressionsEngine.replayBlueExpression('${expr.id}', '${this.escapeJsArg(expr.title)}', '${this.escapeJsArg(examples[0]?.en || '')}')"
                            class="px-3 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs">
                            <span>🔁</span>
                            <span>"${this.escapeHtml(expr.title)}" 다시 듣기</span>
                        </button>
                    </div>

                    <!-- [최상단 통합 블록: 1순위 영상·자막 + 3순위 다양한 예문·대사 4종 결합!] -->
                    <div class="p-5 space-y-4 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white">
                        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                ${hasYt ? `
                                    <button type="button" onclick="window.nativeExpressionsEngine.setExprVideoTab('${expr.id}', 'youtube')"
                                        class="px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${activeVidTab === 'youtube' ? 'bg-rose-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}">
                                        ▶️ 공식 YouTube 영상 (${ms.startSec || 0}초~)
                                    </button>
                                ` : ''}
                                <button type="button" onclick="window.nativeExpressionsEngine.setExprVideoTab('${expr.id}', 'youglish')"
                                    class="px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${activeVidTab === 'youglish' ? 'bg-blue-600 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}">
                                    🗣️ 실제 원어민 발화 영상 (YouGlish ${accentSlug.toUpperCase()})
                                </button>
                            </div>

                            <div class="flex items-center gap-1.5 flex-wrap">
                                <a href="${playPhraseUrl}" target="_blank" rel="noopener"
                                    class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 text-[11px] font-bold">
                                    🎞️ 영화·미드 대사 컷 ↗
                                </a>
                                <a href="${ytSearchUrl}" target="_blank" rel="noopener"
                                    class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-semibold">
                                    ▶️ YouTube 장면 검색 ↗
                                </a>
                            </div>
                        </div>

                        <!-- 현재 표현 전용 영상 플레이어 프레임 -->
                        ${activeVidTab === 'youtube' && hasYt ? `
                            <div class="relative w-full aspect-video max-h-[340px] bg-black border border-white/15 shadow-lg">
                                <iframe id="yt-player-${expr.id}"
                                    class="w-full h-full block"
                                    src="https://www.youtube-nocookie.com/embed/${ms.youtubeId}?start=${ms.startSec || 0}&autoplay=${shouldAuto}&rel=0&cc_load_policy=${subOn ? 1 : 0}"
                                    title="${this.escapeHtml(ms.workTitle || expr.title)}"
                                    frameborder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen></iframe>
                            </div>
                        ` : `
                            <div class="rounded-2xl bg-slate-950/90 border border-white/10 p-4 space-y-3">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <div class="text-xs text-slate-300">
                                        <strong class="text-blue-300">"${this.escapeHtml(expr.title)}"</strong> 표현이 실제 원어민 YouTube 영상에서 발화되는 구간을 바로 재생합니다.
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <button type="button" onclick="window.nativeExpressionsEngine.toggleYouGlishEmbed('${expr.id}')"
                                            class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer">
                                            ${isYgOpen ? '▲ 인앱 영상 플레이어 접기' : '🎬 인앱 원어민 영상 바로 열기'}
                                        </button>
                                        <a href="${youglishDirectUrl}" target="_blank" rel="noopener"
                                            class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold">
                                            새 창에서 보기 ↗
                                        </a>
                                    </div>
                                </div>
                                ${isYgOpen ? `
                                    <div class="w-full h-[360px] rounded-xl overflow-hidden bg-white border border-slate-700">
                                        <iframe class="w-full h-full" src="${youglishDirectUrl}" title="YouGlish: ${this.escapeHtml(expr.title)}" frameborder="0" allow="autoplay; encrypted-media"></iframe>
                                    </div>
                                ` : ''}
                            </div>
                        `}

                        <!-- 통합 인터랙티브 자막 & 4종 다양한 예문·대사 읽기 리스트 -->
                        <div class="space-y-2.5 pt-2 border-t border-white/10">
                            <div class="flex items-center justify-between text-[11px]">
                                <span class="font-mono font-bold text-amber-300 uppercase tracking-wider">
                                    💬 인터랙티브 자막 &amp; 다양한 실전 예문·대사 (${examples.length}종)
                                </span>
                                <span class="text-slate-400">
                                    ${subOn ? '파란색 핵심 표현을 클릭하면 한 번 더 들을 수 있어요!' : '자막 OFF 상태 — 귀로 먼저 들어보세요!'}
                                </span>
                            </div>

                            <div class="grid grid-cols-1 gap-2">
                                ${examples.map((ex, exIdx) => `
                                    <div class="p-3 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 transition-all">
                                        <div class="flex items-start justify-between gap-2.5">
                                            <div class="min-w-0 flex-1 space-y-1">
                                                <div class="flex items-center gap-2">
                                                    <span class="px-2 py-0.5 rounded bg-white/10 text-amber-300 text-[10px] font-bold">${this.escapeHtml(ex.tag || `예문 ${exIdx + 1}`)}</span>
                                                </div>
                                                ${subOn ? `
                                                    <div class="font-serif text-sm sm:text-[15px] text-white leading-relaxed">
                                                        "${this.highlightCoreExpressionBlue(ex.en, expr.title, expr.id)}"
                                                    </div>
                                                ` : `
                                                    <div class="font-serif text-sm text-slate-400 italic select-none">
                                                        [ 🙈 자막 숨김 — 오른쪽 🔊 버튼을 눌러 귀로 먼저 들어보세요 ]
                                                    </div>
                                                `}
                                                ${koOn && ex.ko ? `
                                                    <div class="text-xs text-slate-300 font-sans">
                                                        ${this.escapeHtml(ex.ko)}
                                                    </div>
                                                ` : ''}
                                            </div>
                                            <div class="flex items-center gap-1 shrink-0">
                                                <button type="button" onclick="window.tts.speak('${this.escapeJsArg(ex.en)}')"
                                                    class="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer" title="이 문장 원어민 발음 듣기">
                                                    🔊 듣기
                                                </button>
                                                <button type="button" onclick="window.shadowingEngine && window.shadowingEngine.openPracticeModal({ targetText: '${this.escapeJsArg(ex.en)}', meaning: '${this.escapeJsArg(ex.ko || expr.koreanMeaning)}', title: '대사 섀도잉 발음 체크' })"
                                                    class="px-2 py-1.5 rounded-lg bg-blue-500/30 hover:bg-blue-500/50 text-blue-100 text-xs font-bold cursor-pointer" title="이 문장 바로 따라 말하기">
                                                    🎙️
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- [하단 블록: 2순위 명확한 한국어 뜻 & 원어민 뉘앙스 디코딩 카드] -->
                    <div class="p-5 sm:p-6 space-y-4 bg-white">
                        <div class="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h3 class="font-serif font-black text-2xl text-blue-900">
                                        ${this.escapeHtml(expr.title)}
                                    </h3>
                                    <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
                                        ${this.escapeHtml(expr.toneBadge || '원어민 구어')}
                                    </span>
                                </div>
                                <div class="mt-1.5 text-base font-bold text-slate-900">
                                    📖 뜻: <span class="text-blue-800">${this.escapeHtml(expr.koreanMeaning)}</span>
                                </div>
                                ${expr.extendedMeaning ? `
                                    <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                                        💡 <strong>사용 상황 &amp; 확장 뉘앙스:</strong> ${this.escapeHtml(expr.extendedMeaning)}
                                    </p>
                                ` : ''}
                            </div>
                        </div>

                        ${expr.awkwardVsNative ? `
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                                <div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                                    <div class="font-bold text-rose-800 mb-1">❌ 한국식 직역 / 어색한 표현</div>
                                    <div class="text-slate-700 italic">"${this.escapeHtml(expr.awkwardVsNative.awkward)}"</div>
                                </div>
                                <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                                    <div class="font-bold text-emerald-800 mb-1">✨ 원어민 실전 대사</div>
                                    <div class="text-slate-900 font-bold">"${this.escapeHtml(expr.awkwardVsNative.native)}"</div>
                                </div>
                                <div class="col-span-full pt-2 border-t border-slate-200 text-[11px] text-slate-700 leading-relaxed">
                                    <strong>🎯 뉘앙스 핵심:</strong> ${this.escapeHtml(expr.awkwardVsNative.reason)}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // [신규 스피킹 스튜디오 v5] Step 2: 4종 멀티 회화 & 섀도잉 집중 훈련
    //   ① 3단 속도 강세·연음 섀도잉  ② 패턴 치환 드릴  ③ 1:1 마이크로 맞장구  ④ 블라인드 인출 스피킹
    // =========================================================================
    setStep2DrillTab(exprId, tab) {
        this.studioState.step2DrillTab[exprId] = tab;
        this.renderStudioStep();
    }

    toggleBlindReveal(exprId) {
        this.studioState.blindRevealed[exprId] = !this.studioState.blindRevealed[exprId];
        this.renderStudioStep();
    }

    toggleCallReveal(key) {
        this.studioState.callRevealed[key] = !this.studioState.callRevealed[key];
        this.renderStudioStep();
    }

    runInlineMicCheck(key, targetText, requiredPhrase = '') {
        if (!window.shadowingEngine) return;

        if (this.studioState.micActiveKey === key && window.shadowingEngine.isListening) {
            window.shadowingEngine.stopListening();
            this.studioState.micActiveKey = null;
            this.renderStudioStep();
            return;
        }

        if (!window.shadowingEngine.isSupported()) {
            // 미지원 환경: 공용 모달(자가 섀도잉 폴백 포함) 오픈
            window.shadowingEngine.openPracticeModal({
                targetText,
                title: '섀도잉 발음 체크 (자가 체크 지원)'
            });
            return;
        }

        this.studioState.micActiveKey = key;
        this.renderStudioStep();

        window.shadowingEngine.startListening({
            targetText,
            requiredPhrase,
            onResult: (evalRes) => {
                this.studioState.micResults[key] = evalRes;
                if (evalRes.passed || (requiredPhrase && evalRes.phraseMatched)) {
                    window.shadowingEngine.rewardShadowingPass(requiredPhrase || targetText.slice(0, 24), Math.max(80, evalRes.score));
                }
            },
            onError: (_code, msg) => {
                this.studioState.micResults[key] = { error: msg };
            },
            onEnd: () => {
                this.studioState.micActiveKey = null;
                this.renderStudioStep();
            }
        });
    }

    markSelfDrillPassed(key, label) {
        this.studioState.micResults[key] = {
            score: 90,
            grade: 'A',
            gradeLabel: '✅ 자가 섀도잉 발화 완료!',
            gradeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
            passed: true,
            phraseMatched: true,
            spokenText: '(소리 내어 따라 말하기 자가 완료)',
            words: []
        };
        if (window.shadowingEngine) {
            window.shadowingEngine.rewardShadowingPass(label, 85);
        }
        this.renderStudioStep();
    }

    renderMicFeedbackBox(key) {
        const res = this.studioState.micResults[key];
        if (!res) return '';
        if (res.error) {
            return `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">${this.escapeHtml(res.error)}</div>`;
        }
        return `
            <div class="p-3 rounded-xl border ${res.gradeColor} text-xs space-y-1.5">
                <div class="flex items-center justify-between font-mono font-bold">
                    <span>정확도 ${res.score}% (Grade ${res.grade})</span>
                    <span>${res.passed ? '✅ 통과!' : '🔁 한 번 더!'}</span>
                </div>
                <div class="font-medium">${this.escapeHtml(res.gradeLabel)}</div>
                ${res.words && res.words.length > 0 && window.shadowingEngine ? `
                    <div class="p-2 rounded-lg bg-white border border-slate-200 flex flex-wrap gap-1">
                        ${window.shadowingEngine.renderEvaluatedWordsHtml(res)}
                    </div>
                ` : ''}
                ${res.spokenText ? `<div class="text-[11px] opacity-75">인식된 발화: "${this.escapeHtml(res.spokenText)}"</div>` : ''}
            </div>
        `;
    }

    renderSpeakingStep2MultiDrills() {
        const exprs = this.currentUnit.expressions || [];
        const activeIdx = Math.max(0, Math.min(this.studioState.exprPageIndex || 0, Math.max(0, exprs.length - 1)));
        const expr = exprs[activeIdx];
        if (!expr) return '';
        const idx = activeIdx;

        const activeTab = this.studioState.step2DrillTab[expr.id] || 'shadow';
        const pt = expr.pronunciationTip || {};
        const stressHtml = this.escapeHtml(pt.stressMarked || expr.title).replace(/\*\*(.*?)\*\*/g, '<strong class="text-amber-300 underline decoration-amber-400">$1</strong>');
        const targetLine = expr.audioSentence || (expr.examples && expr.examples[0] && expr.examples[0].en) || expr.title;
        const shadowKey = `shadow-${expr.id}`;
        const isMicShadow = this.studioState.micActiveKey === shadowKey;

        let tabBodyHtml = '';

        if (activeTab === 'shadow') {
            tabBodyHtml = `
                <div class="space-y-3">
                    <div class="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
                        <div class="text-[10px] font-mono text-amber-300 font-bold">강세(노랑) &amp; 연음(‿) 리듬 가이드</div>
                        <div class="font-serif text-lg tracking-wide">${stressHtml}</div>
                        <div class="text-xs text-slate-300">💡 ${this.escapeHtml(pt.linkingGuide || '강세 단어에 힘을 주고 단어 사이를 끊지 않고 부드럽게 이어 말하세요.')}</div>
                        <div class="pt-2 border-t border-white/10 font-serif text-sm text-blue-200 italic">"${this.escapeHtml(targetLine)}"</div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(targetLine)}', { rate: 0.75 })" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold cursor-pointer">🐢 0.75x 느리게</button>
                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(targetLine)}', { rate: 1.0 })" class="px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-mono font-bold cursor-pointer">🔊 1.0x 원어민</button>
                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(targetLine)}', { rate: 1.2 })" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold cursor-pointer">⚡ 1.2x 빠르게</button>
                        <button type="button" onclick="window.nativeExpressionsEngine.runInlineMicCheck('${shadowKey}', '${this.escapeJsArg(targetLine)}', '${this.escapeJsArg(expr.title)}')"
                            class="px-3.5 py-1.5 rounded-xl ${isMicShadow ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer shadow-xs">
                            ${isMicShadow ? '🔴 듣는 중... 말하세요!' : '🎙️ 마이크 발음 채점'}
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.markSelfDrillPassed('${shadowKey}', '${this.escapeJsArg(expr.title)}')"
                            class="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer ml-auto">
                            ✓ 소리 내어 완료
                        </button>
                    </div>
                    ${this.renderMicFeedbackBox(shadowKey)}
                </div>
            `;
        } else if (activeTab === 'pattern') {
            const drills = expr.patternDrills || [];
            tabBodyHtml = `
                <div class="space-y-2.5">
                    <div class="text-xs text-slate-600">핵심 표현 <strong>"${this.escapeHtml(expr.title)}"</strong> 틀을 유지하면서 3가지 상황으로 바꿔 입으로 말해 보세요!</div>
                    ${drills.map((d, dIdx) => {
                        const pKey = `pat-${expr.id}-${dIdx}`;
                        const activeMic = this.studioState.micActiveKey === pKey;
                        return `
                            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <div class="text-[11px] font-bold text-indigo-700">변형 ${dIdx + 1}: ${this.escapeHtml(d.promptKo)}</div>
                                        <div class="font-serif font-bold text-sm text-slate-900 mt-0.5">"${this.escapeHtml(d.en)}"</div>
                                        <div class="text-[11px] text-slate-500">${this.escapeHtml(d.ko)}</div>
                                    </div>
                                    <div class="flex items-center gap-1.5 shrink-0">
                                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(d.en)}')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold cursor-pointer">🔊 듣기</button>
                                        <button type="button" onclick="window.nativeExpressionsEngine.runInlineMicCheck('${pKey}', '${this.escapeJsArg(d.en)}', '${this.escapeJsArg(expr.title)}')"
                                            class="px-2.5 py-1 rounded-lg ${activeMic ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer">
                                            ${activeMic ? '🔴 인식 중' : '🎙️ 말하기'}
                                        </button>
                                    </div>
                                </div>
                                ${this.renderMicFeedbackBox(pKey)}
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        } else if (activeTab === 'call') {
            const calls = expr.callResponses || [];
            tabBodyHtml = `
                <div class="space-y-3">
                    <div class="text-xs text-slate-600">원어민 파트너가 먼저 말을 겁니다! 🔊 버튼을 듣고 <strong>"${this.escapeHtml(expr.title)}"</strong> 표현으로 즉시 받아쳐 보세요!</div>
                    ${calls.map((c, cIdx) => {
                        const cKey = `call-${expr.id}-${cIdx}`;
                        const isRev = Boolean(this.studioState.callRevealed[cKey]);
                        const activeMic = this.studioState.micActiveKey === cKey;
                        return `
                            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                                <div class="flex items-start justify-between gap-2">
                                    <div class="p-2.5 rounded-xl bg-blue-900 text-white text-xs max-w-[85%]">
                                        <div class="text-[10px] text-amber-300 font-mono mb-0.5">🗣️ Native Partner ${cIdx + 1}</div>
                                        <div class="font-serif text-sm">"${this.escapeHtml(c.partnerEn)}"</div>
                                        <div class="text-[11px] text-blue-200 mt-0.5">${this.escapeHtml(c.partnerKo)}</div>
                                    </div>
                                    <button type="button" onclick="window.tts.speak('${this.escapeJsArg(c.partnerEn)}')" class="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold shrink-0 cursor-pointer">🔊 질문 듣기</button>
                                </div>
                                <div class="p-2.5 rounded-xl bg-white border border-dashed border-indigo-300 text-xs space-y-2">
                                    <div class="font-bold text-indigo-900">💡 내 대답 미션: ${this.escapeHtml(c.userHintKo)}</div>
                                    <div class="flex flex-wrap items-center gap-2">
                                        <button type="button" onclick="window.nativeExpressionsEngine.runInlineMicCheck('${cKey}', '${this.escapeJsArg(c.modelEn)}', '${this.escapeJsArg(expr.title)}')"
                                            class="px-3 py-1 rounded-lg ${activeMic ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer">
                                            ${activeMic ? '🔴 대답 듣는 중...' : '🎙️ 마이크로 대답하기'}
                                        </button>
                                        <button type="button" onclick="window.nativeExpressionsEngine.toggleCallReveal('${cKey}')"
                                            class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                                            ${isRev ? '모범 대답 숨기기' : '👀 모범 대답 확인'}
                                        </button>
                                    </div>
                                    ${isRev ? `
                                        <div class="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center justify-between gap-2">
                                            <div>
                                                <div class="font-serif font-bold">"${this.escapeHtml(c.modelEn)}"</div>
                                                <div class="text-[11px] text-emerald-700">${this.escapeHtml(c.modelKo)}</div>
                                            </div>
                                            <button type="button" onclick="window.tts.speak('${this.escapeJsArg(c.modelEn)}')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold cursor-pointer">🔊</button>
                                        </div>
                                    ` : ''}
                                    ${this.renderMicFeedbackBox(cKey)}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            // blind recall
            const bKey = `blind-${expr.id}`;
            const isRev = Boolean(this.studioState.blindRevealed[expr.id]);
            const activeMic = this.studioState.micActiveKey === bKey;
            tabBodyHtml = `
                <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 text-center">
                    <div class="text-[11px] font-mono font-bold text-amber-800 uppercase">🙈 BLIND RECALL SPEAKING (영어 자막 가림)</div>
                    <div class="font-serif font-black text-lg text-slate-900">"${this.escapeHtml(expr.koreanMeaning)}"</div>
                    <p class="text-xs text-slate-600">영어 대사를 보지 않고, 지금 바로 원어민 문장으로 입 밖으로 말해 보세요!</p>
                    <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button type="button" onclick="window.nativeExpressionsEngine.runInlineMicCheck('${bKey}', '${this.escapeJsArg(targetLine)}', '${this.escapeJsArg(expr.title)}')"
                            class="px-4 py-2 rounded-xl ${activeMic ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer shadow-xs">
                            ${activeMic ? '🔴 말하는 중...' : '🎙️ 기억해서 말해보기'}
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.toggleBlindReveal('${expr.id}')"
                            class="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold cursor-pointer">
                            ${isRev ? '🙈 정답 다시 가리기' : '👀 정답 문장 확인하기'}
                        </button>
                    </div>
                    ${isRev ? `
                        <div class="p-3 rounded-xl bg-white border border-blue-200 text-left flex items-center justify-between gap-2">
                            <div>
                                <div class="text-[10px] font-mono text-blue-700 font-bold">원어민 모범 문장</div>
                                <div class="font-serif font-black text-base text-slate-900">"${this.escapeHtml(targetLine)}"</div>
                            </div>
                            <button type="button" onclick="window.tts.speak('${this.escapeJsArg(targetLine)}')" class="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-bold cursor-pointer">🔊 듣기</button>
                        </div>
                    ` : ''}
                    <div class="text-left">${this.renderMicFeedbackBox(bKey)}</div>
                </div>
            `;
        }

        return `
            <div class="max-w-4xl mx-auto space-y-4">
                <!-- 4페이지 표현 전환 네비게이터 (1표현 = 1페이지) -->
                ${this.renderExprPageNavigator(exprs, activeIdx)}

                <div class="p-3.5 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3">
                    <span class="text-lg">🗣️</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-indigo-950">Step 2. 4종 멀티 회화 &amp; 섀도잉 집중 훈련</h4>
                        <p class="text-xs text-indigo-900/80 mt-0.5 leading-relaxed">
                            현재 표현을 <strong>① 3단 속도 섀도잉 · ② 패턴 치환 · ③ 1:1 맞장구 · ④ 블라인드 인출</strong>로 입에 붙인 뒤 다음 페이지로 넘어가세요!
                        </p>
                    </div>
                </div>

                <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div class="flex items-center gap-2">
                            <span class="w-6 h-6 rounded-full bg-indigo-700 text-white text-xs font-mono font-bold flex items-center justify-center">${idx + 1}</span>
                            <h4 class="font-serif font-black text-base text-slate-900">${this.escapeHtml(expr.title)}</h4>
                            <span class="text-xs text-slate-500 font-medium">(${this.escapeHtml(expr.koreanMeaning)})</span>
                        </div>
                    </div>

                    <!-- 4종 멀티 회화 연습 전환 탭 -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 text-[11px] font-bold">
                        <button type="button" onclick="window.nativeExpressionsEngine.setStep2DrillTab('${expr.id}', 'shadow')"
                            class="py-2 px-2 rounded-lg transition-all cursor-pointer ${activeTab === 'shadow' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'}">
                            ① 🔊 3단 속도 섀도잉
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.setStep2DrillTab('${expr.id}', 'pattern')"
                            class="py-2 px-2 rounded-lg transition-all cursor-pointer ${activeTab === 'pattern' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'}">
                            ② 🔁 패턴 치환 드릴
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.setStep2DrillTab('${expr.id}', 'call')"
                            class="py-2 px-2 rounded-lg transition-all cursor-pointer ${activeTab === 'call' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'}">
                            ③ 💬 1:1 맞장구
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.setStep2DrillTab('${expr.id}', 'blind')"
                            class="py-2 px-2 rounded-lg transition-all cursor-pointer ${activeTab === 'blind' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'}">
                            ④ 🙈 블라인드 인출
                        </button>
                    </div>

                    ${tabBodyHtml}
                </div>
            </div>
        `;
    }

    // =========================================================================
    // [신규 스피킹 스튜디오 v5] Step 3: 3초 즉각 스피킹 챌린지
    // =========================================================================
    startReflexCountdown(exprId, modelEn, corePhrase) {
        if (this.reflexTimerId) clearInterval(this.reflexTimerId);
        let count = 3;
        this.studioState.reflexCountdown[exprId] = count;
        this.renderStudioStep();

        this.reflexTimerId = setInterval(() => {
            count--;
            if (count > 0) {
                this.studioState.reflexCountdown[exprId] = count;
                this.renderStudioStep();
            } else {
                clearInterval(this.reflexTimerId);
                this.reflexTimerId = null;
                this.studioState.reflexCountdown[exprId] = 'GO';
                this.renderStudioStep();
                if (window.shadowingEngine && window.shadowingEngine.isSupported()) {
                    this.runInlineMicCheck(`reflex-${exprId}`, modelEn, corePhrase);
                }
            }
        }, 1000);
    }

    toggleReflexReveal(exprId) {
        this.studioState.reflexRevealed[exprId] = !this.studioState.reflexRevealed[exprId];
        this.renderStudioStep();
    }

    renderSpeakingStep3Reflex() {
        const exprs = this.currentUnit.expressions || [];
        const activeIdx = Math.max(0, Math.min(this.studioState.exprPageIndex || 0, Math.max(0, exprs.length - 1)));
        const expr = exprs[activeIdx];
        if (!expr) return '';
        const idx = activeIdx;

        const rc = expr.reflexChallenge || { situationKo: expr.koreanMeaning, hintKo: expr.title, modelEn: expr.audioSentence, modelKo: expr.koreanMeaning };
        const cd = this.studioState.reflexCountdown[expr.id];
        const isRev = Boolean(this.studioState.reflexRevealed[expr.id]);
        const rKey = `reflex-${expr.id}`;

        return `
            <div class="max-w-4xl mx-auto space-y-4">
                <!-- 4페이지 표현 전환 네비게이터 (1표현 = 1페이지) -->
                ${this.renderExprPageNavigator(exprs, activeIdx)}

                <div class="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                    <span class="text-lg">⚡</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-amber-950">Step 3. 3초 즉각 스피킹 챌린지 (3-Second Reflex)</h4>
                        <p class="text-xs text-amber-900/80 mt-0.5 leading-relaxed">
                            실제 대화에서는 생각할 시간이 3초뿐입니다! 돌발 한국어 상황을 보고 <strong>[⏱️ 3초 챌린지 시작]</strong>을 눌러 바로 말해 본 뒤 다음 표현으로 넘겨 보세요.
                        </p>
                    </div>
                </div>

                <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                    <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-mono text-xs font-bold">챌린지 ${idx + 1} / ${exprs.length}</span>
                        ${cd ? `<span class="px-3 py-0.5 rounded-full ${cd === 'GO' ? 'bg-emerald-600 text-white animate-bounce' : 'bg-rose-600 text-white'} font-mono text-xs font-black">${cd === 'GO' ? '🎙️ 지금 바로 말하세요!' : `⏱️ ${cd}...`}</span>` : ''}
                    </div>

                    <div class="p-5 rounded-xl bg-slate-900 text-white space-y-1.5">
                        <div class="text-[10px] font-mono text-amber-300 uppercase">🎯 돌발 실전 상황</div>
                        <div class="font-serif font-bold text-lg leading-snug">${this.escapeHtml(rc.situationKo)}</div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" onclick="window.nativeExpressionsEngine.startReflexCountdown('${expr.id}', '${this.escapeJsArg(rc.modelEn)}', '${this.escapeJsArg(expr.title)}')"
                            class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-serif font-black cursor-pointer shadow-xs">
                            ⏱️ 3초 카운트다운 &amp; 스피킹 시작
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.toggleReflexReveal('${expr.id}')"
                            class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                            ${isRev ? '정답 숨기기' : '👀 모범 원어민 대사 확인'}
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.markSelfDrillPassed('${rKey}', '${this.escapeJsArg(expr.title)}')"
                            class="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer ml-auto">
                            ✓ 속으로/입으로 완료
                        </button>
                    </div>

                    ${isRev ? `
                        <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-2">
                            <div>
                                <div class="font-serif font-black text-sm text-blue-950">"${this.escapeHtml(rc.modelEn)}"</div>
                                <div class="text-xs text-blue-800 mt-0.5">${this.escapeHtml(rc.modelKo)}</div>
                            </div>
                            <button type="button" onclick="window.tts.speak('${this.escapeJsArg(rc.modelEn)}')" class="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-bold cursor-pointer shrink-0">🔊 듣기</button>
                        </div>
                    ` : ''}

                    ${this.renderMicFeedbackBox(rKey)}
                </div>
            </div>
        `;
    }

    // =========================================================================
    // [신규 스피킹 스튜디오 v5] Step 4: 실전 써먹기 프리토킹 미션
    // =========================================================================
    renderSpeakingStep4SpeakOut() {
        const exprs = this.currentUnit.expressions || [];
        const activeIdx = Math.max(0, Math.min(this.studioState.exprPageIndex || 0, Math.max(0, exprs.length - 1)));
        const expr = exprs[activeIdx];
        if (!expr) return '';
        const idx = activeIdx;

        const m = expr.speakOutMission || {
            questionEn: `Try using "${expr.title}" in your own sentence!`,
            questionKo: `나만의 문장에 "${expr.title}" 표현을 써먹어 보세요.`,
            guideKo: `핵심 표현 "${expr.title}" 포함`,
            sampleAnswerEn: expr.audioSentence || ''
        };
        const mKey = `mission-${expr.id}`;
        const activeMic = this.studioState.micActiveKey === mKey;
        const res = this.studioState.micResults[mKey];
        const phraseOk = res && res.phraseMatched;

        return `
            <div class="max-w-4xl mx-auto space-y-4">
                <!-- 4페이지 표현 전환 네비게이터 (1표현 = 1페이지) -->
                ${this.renderExprPageNavigator(exprs, activeIdx)}

                <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                    <span class="text-lg">🏆</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-emerald-950">Step 4. 원어민 실전 써먹기 프리토킹 미션</h4>
                        <p class="text-xs text-emerald-900/80 mt-0.5 leading-relaxed">
                            현재 표현을 내 이야기에 자연스럽게 섞어 직접 영어로 말해 보세요! 4페이지 완료 후 완독 버튼을 누르면 <strong>+40 EXP</strong>와 함께 <strong>에빙하우스 SRS 복습 큐</strong>에 자동 등록됩니다.
                        </p>
                    </div>
                </div>

                <div class="bg-white rounded-2xl p-5 sm:p-6 border ${phraseOk ? 'border-emerald-300 bg-emerald-50/15' : 'border-slate-200'} shadow-xs space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-mono text-xs font-bold">미션 ${idx + 1} / ${exprs.length}</span>
                            <span class="font-serif font-black text-base text-blue-900">"${this.escapeHtml(expr.title)}"</span>
                            <span class="text-xs text-slate-500">${this.escapeHtml(expr.koreanMeaning)}</span>
                        </div>
                        ${phraseOk ? `<span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">✅ 핵심 표현 사용 확인!</span>` : ''}
                    </div>

                    <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <div class="font-serif font-bold text-base text-slate-900">"${this.escapeHtml(m.questionEn)}"</div>
                        <div class="text-xs text-slate-600">${this.escapeHtml(m.questionKo)}</div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(m.questionEn)}')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">🔊 질문 듣기</button>
                        <button type="button" onclick="window.nativeExpressionsEngine.runInlineMicCheck('${mKey}', '${this.escapeJsArg(m.sampleAnswerEn)}', '${this.escapeJsArg(expr.title)}')"
                            class="px-4 py-1.5 rounded-xl ${activeMic ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer shadow-xs">
                            ${activeMic ? '🔴 자유롭게 말하는 중...' : '🎙️ 내 답변 말해보기 (핵심 표현 감지)'}
                        </button>
                        <button type="button" onclick="window.nativeExpressionsEngine.markSelfDrillPassed('${mKey}', '${this.escapeJsArg(expr.title)}')"
                            class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer ml-auto">
                            ✓ 미션 완료 체크
                        </button>
                    </div>

                    <div class="text-xs text-slate-500 pt-1">
                        💡 참고 예시: <span class="font-serif italic text-slate-700">"${this.escapeHtml(m.sampleAnswerEn)}"</span>
                        <button type="button" onclick="window.tts.speak('${this.escapeJsArg(m.sampleAnswerEn)}')" class="ml-1 text-blue-700 hover:underline cursor-pointer font-bold">🔊</button>
                    </div>

                    ${this.renderMicFeedbackBox(mKey)}
                </div>
            </div>
        `;
    }

    // =========================================================================
    // [구버전 클래식 스튜디오 원본 보존] Step 1 ~ Step 4 (Classic Track 전용)
    // =========================================================================
    renderStep1Nuance() {
        const exprs = this.currentUnit.expressions || [];
        return `
            <div class="max-w-4xl mx-auto space-y-6">
                <div class="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-3">
                    <span class="text-xl">💡</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-blue-950">Step 1. 직역 vs 원어민 뉘앙스 &amp; 오디오 쉐도잉 (클래식 구버전)</h4>
                        <p class="text-xs text-blue-900/80 mt-0.5 leading-relaxed">
                            한국인들이 자주 실수하는 어색한 직역 표현과 원어민의 자연스러운 실전 표현의 1인치 차이를 비교 탐구하세요.
                        </p>
                    </div>
                </div>
                <div class="space-y-6">
                    ${exprs.map((expr, idx) => `
                        <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="w-6 h-6 rounded-full bg-blue-900 text-white text-xs font-mono font-bold flex items-center justify-center">${idx + 1}</span>
                                    <h3 class="font-serif font-black text-xl text-slate-900">${expr.title}</h3>
                                    <span class="text-sm font-medium text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">${expr.koreanMeaning}</span>
                                </div>
                                <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700">Lv.${expr.level || 3} • ${expr.category}</span>
                            </div>
                            ${expr.awkwardVsNative ? `
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                                    <div class="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                                        <div class="font-bold text-rose-800 mb-1">❌ 한국식 직역 / 어색한 표현</div>
                                        <div class="text-slate-800 italic">"${expr.awkwardVsNative.awkward}"</div>
                                    </div>
                                    <div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                                        <div class="font-bold text-emerald-800 mb-1">✨ 원어민 뉘앙스 실전 표현</div>
                                        <div class="text-slate-900 font-semibold">"${expr.awkwardVsNative.native}"</div>
                                    </div>
                                    <div class="col-span-full pt-2 border-t border-slate-200 text-slate-700 text-[11px]"><strong>💡 뉘앙스 비결:</strong> ${expr.awkwardVsNative.reason}</div>
                                </div>
                            ` : ''}
                            <div class="space-y-2 text-xs">
                                <p class="text-slate-700 leading-relaxed"><strong>📖 상세 해설:</strong> ${expr.explanation || ''}</p>
                                ${expr.collocation ? `<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-[11px]"><span class="text-amber-600 font-bold">자주 쓰이는 짝꿍 연어:</span> ${expr.collocation}</div>` : ''}
                            </div>
                            ${expr.audioSentence ? `
                                <div class="p-3 rounded-xl bg-slate-900 text-white flex items-center justify-between gap-3">
                                    <div class="min-w-0">
                                        <div class="text-[10px] font-mono text-amber-300 font-bold mb-0.5">AUDIO SHADOWING PRACTICE</div>
                                        <div class="text-sm font-serif italic text-slate-100">"${expr.audioSentence}"</div>
                                    </div>
                                    <button onclick="window.tts.speak('${this.escapeJsArg(expr.audioSentence)}')" class="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-serif font-bold text-xs shrink-0 cursor-pointer">🔊 들으며 따라하기</button>
                                </div>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderStep2Dialogue() {
        const exprs = this.currentUnit.expressions || [];
        return `
            <div class="max-w-4xl mx-auto space-y-6">
                <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
                    <span class="text-xl">💬</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-emerald-950">Step 2. 리얼 다이얼로그 티키타카 롤플레잉 (클래식 구버전)</h4>
                        <p class="text-xs text-emerald-900/80 mt-0.5">원어민 2턴 대화문을 들으며 파트너 대화를 익혀보세요.</p>
                    </div>
                </div>
                <div class="space-y-6">
                    ${exprs.map((expr, idx) => {
                        const turns = expr.dialogue || [];
                        return `
                            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                                <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                                    <div class="flex items-center gap-2">
                                        <span class="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-mono font-bold flex items-center justify-center">${idx + 1}</span>
                                        <h4 class="font-serif font-black text-base text-slate-900">실전 대화 속 [${expr.title}]</h4>
                                    </div>
                                    <span class="text-xs text-slate-400 font-mono">${expr.koreanMeaning}</span>
                                </div>
                                <div class="space-y-3">
                                    ${turns.map((turn, tIdx) => {
                                        const isSpeakerA = (tIdx % 2 === 0);
                                        return `
                                            <div class="flex items-start gap-3 ${isSpeakerA ? '' : 'flex-row-reverse'}">
                                                <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${isSpeakerA ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'}">${turn.speaker ? turn.speaker[0] : (isSpeakerA ? 'A' : 'B')}</div>
                                                <div class="max-w-[85%] rounded-2xl p-3.5 text-xs ${isSpeakerA ? 'bg-slate-100 text-slate-900 rounded-tl-none' : 'bg-blue-900 text-white rounded-tr-none'}">
                                                    <div class="font-mono text-[10px] opacity-70 mb-1">${turn.speaker || (isSpeakerA ? 'Speaker A' : 'Speaker B')}</div>
                                                    <div class="font-serif text-sm">"${turn.textEn}"</div>
                                                    <div class="text-[11px] opacity-80 mt-1">${turn.textKo}</div>
                                                    <div class="mt-2 pt-2 border-t border-black/10 flex justify-end">
                                                        <button onclick="window.tts.speak('${this.escapeJsArg(turn.textEn)}')" class="px-2 py-1 rounded bg-black/10 hover:bg-black/20 text-[10px] cursor-pointer">🔊 듣기</button>
                                                    </div>
                                                </div>
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    renderStep3Reaction() {
        const exprs = this.currentUnit.expressions || [];
        return `
            <div class="max-w-4xl mx-auto space-y-6">
                <div class="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                    <span class="text-xl">⚡</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-amber-950">Step 3. 1초 반응 스피킹 &amp; 단어 칩 슬롯팅 (클래식 구버전)</h4>
                        <p class="text-xs text-amber-900/80 mt-0.5">상황 프롬프트를 보고 빈칸 슬롯에 올바른 단어 칩을 선택하세요.</p>
                    </div>
                </div>
                <div class="space-y-6">
                    ${exprs.map((expr, idx) => {
                        const r = expr.instantReaction;
                        if (!r) return '';
                        const selected = this.studioState.step3Chips[expr.id];
                        const isAnswered = !!selected;
                        const isCorrect = (selected === r.correctChunk);
                        const templateHtml = r.template.replace('[ ? ]', `<span class="inline-flex items-center min-w-[100px] px-3 py-1 mx-1 rounded-lg border-2 border-dashed font-black text-sm ${!isAnswered ? 'border-amber-400 bg-amber-50 text-amber-900' : (isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-rose-500 bg-rose-50 text-rose-800')}">${selected || '[ 빈칸 클릭 ]'}</span>`);
                        return `
                            <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                                <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                                    <h4 class="font-serif font-black text-base text-slate-900">${idx + 1}. 1초 반응: [${expr.title}]</h4>
                                    <span class="text-xs font-mono text-slate-400">${expr.koreanMeaning}</span>
                                </div>
                                <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800">${r.situationPrompt}</div>
                                <div class="p-4 rounded-xl bg-slate-900 text-white font-serif text-sm flex items-center justify-between gap-3">
                                    <div>${templateHtml}</div>
                                    ${isAnswered && isCorrect ? `<button onclick="window.tts.speak('${this.escapeJsArg(r.template.replace('[ ? ]', r.correctChunk))}')" class="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs shrink-0 cursor-pointer">🔊 듣기</button>` : ''}
                                </div>
                                <div class="flex flex-wrap gap-2">
                                    ${(r.pool || []).map(chip => `
                                        <button type="button" onclick="window.nativeExpressionsEngine.selectReactionChip('${expr.id}', '${this.escapeJsArg(chip)}')"
                                            class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold border cursor-pointer ${selected === chip ? (isCorrect ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-rose-600 text-white border-rose-600') : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'}">${chip}</button>
                                    `).join('')}
                                    ${isAnswered ? `<button type="button" onclick="window.nativeExpressionsEngine.resetReactionChip('${expr.id}')" class="px-3 py-2 text-xs text-slate-400 underline cursor-pointer">다시 풀기</button>` : ''}
                                </div>
                                ${isAnswered ? `<div class="p-3 rounded-xl text-xs ${isCorrect ? 'bg-emerald-50 text-emerald-900 font-bold' : 'bg-rose-50 text-rose-900'}">${isCorrect ? '🎉 완벽합니다!' : `❌ 정답은 "${r.correctChunk}" 입니다.`}</div>` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    selectReactionChip(exprId, chunk) {
        this.studioState.step3Chips[exprId] = chunk;
        this.renderStudioStep();
    }

    resetReactionChip(exprId) {
        delete this.studioState.step3Chips[exprId];
        this.renderStudioStep();
    }

    renderStep4QuizWriting() {
        const exprs = this.currentUnit.expressions || [];
        return `
            <div class="max-w-4xl mx-auto space-y-6">
                <div class="p-4 bg-purple-50 border border-purple-200 rounded-2xl flex items-start gap-3">
                    <span class="text-xl">✍️</span>
                    <div>
                        <h4 class="font-serif font-black text-sm text-purple-950">Step 4. 뉘앙스 배틀 퀴즈 &amp; 조건부 영작 클리닉 (클래식 구버전)</h4>
                        <p class="text-xs text-purple-900/80 mt-0.5">기존 구버전 객관식 퀴즈와 영작 클리닉입니다.</p>
                    </div>
                </div>
                <div class="space-y-6">
                    ${exprs.map((expr, idx) => {
                        const q = expr.quiz;
                        const w = expr.writingClinic;
                        const selectedOpt = this.studioState.step4QuizAnswers[expr.id];
                        const isQuizAnswered = (typeof selectedOpt === 'number');
                        const isQuizCorrect = isQuizAnswered && q && (selectedOpt === q.answer);
                        const isWritingShown = !!this.studioState.step4WritingShow[expr.id];
                        return `
                            <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                                <h4 class="font-serif font-black text-base text-slate-900">${idx + 1}. 클리닉: [${expr.title}]</h4>
                                ${q ? `
                                    <div class="space-y-2">
                                        <div class="text-xs font-bold text-slate-700">${q.question}</div>
                                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            ${(q.options || []).map((opt, optIdx) => {
                                                let btnStyle = 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';
                                                if (isQuizAnswered) {
                                                    if (optIdx === q.answer) btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                                                    else if (selectedOpt === optIdx) btnStyle = 'bg-rose-100 border-rose-400 text-rose-950';
                                                }
                                                return `<button type="button" onclick="window.nativeExpressionsEngine.selectQuizOption('${expr.id}', ${optIdx})" class="p-2.5 rounded-xl text-xs font-serif text-left border cursor-pointer ${btnStyle}">${optIdx + 1}. ${opt}</button>`;
                                            }).join('')}
                                        </div>
                                        ${isQuizAnswered ? `<div class="p-3 rounded-xl text-xs ${isQuizCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}"><strong>${isQuizCorrect ? '정답!' : '오답!'}</strong> ${q.explanation}</div>` : ''}
                                    </div>
                                ` : ''}
                                ${w ? `
                                    <div class="pt-3 border-t border-slate-100 space-y-2">
                                        <div class="text-xs font-bold text-slate-700">영작: ${w.promptKo} (${w.condition})</div>
                                        <textarea placeholder="영어 문장을 작성해 보세요..." class="w-full p-3 text-xs border border-slate-300 rounded-xl h-20 resize-none font-serif"></textarea>
                                        <button type="button" onclick="window.nativeExpressionsEngine.toggleWritingAnswer('${expr.id}')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">${isWritingShown ? '모범답안 접기' : '모범답안 보기'}</button>
                                        ${isWritingShown ? `<div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-serif font-bold text-slate-900">"${w.modelAnswer}"</div>` : ''}
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    selectQuizOption(exprId, optIdx) {
        this.studioState.step4QuizAnswers[exprId] = optIdx;
        this.renderStudioStep();
    }

    toggleWritingAnswer(exprId) {
        this.studioState.step4WritingShow[exprId] = !this.studioState.step4WritingShow[exprId];
        this.renderStudioStep();
    }

    // =========================================================================
    // 4. 하단 개별 표현 아카이브 리스트 렌더링 (현재 트랙 기준 + 전체 검색)
    // =========================================================================
    renderExpressionList() {
        const container = document.getElementById('native-expressions-list');
        if (!container) return;

        const bank = this.searchQuery ? this.getAllExpressions() : this.getTrackExpressions(this.activeTrack);
        let filtered = bank;

        if (this.currentCategory === 'bookmark') {
            filtered = this.getAllExpressions().filter(e => this.isBookmarked(e.id));
        } else if (this.currentCategory !== 'all' && this.activeTrack === 'classic') {
            filtered = filtered.filter(e => e.category === this.currentCategory);
        }

        if (this.searchQuery) {
            filtered = filtered.filter(e => {
                const title = (e.title || '').toLowerCase();
                const meaning = (e.koreanMeaning || e.summary || '').toLowerCase();
                const work = (e.mediaSource?.workTitle || e.seriesTitleKo || '').toLowerCase();
                return title.includes(this.searchQuery) || meaning.includes(this.searchQuery) || work.includes(this.searchQuery);
            });
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="col-span-full py-12 text-center text-slate-400 space-y-2">
                    <div class="text-3xl">🔍</div>
                    <div class="text-sm font-bold text-slate-600">검색 조건에 일치하는 표현이 없습니다.</div>
                </div>
            `;
            return;
        }

        const displayList = filtered.slice(0, 36);
        container.innerHTML = displayList.map(expr => {
            const isBm = this.isBookmarked(expr.id);
            const workLabel = (expr.mediaSource && expr.mediaSource.workTitle) || expr.seriesTitleKo || '원어민 표현';
            const sentence = expr.audioSentence || expr.exampleEn || '';
            return `
                <div class="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-900 transition-all shadow-2xs hover:shadow-md flex flex-col justify-between">
                    <div>
                        <div class="flex items-start justify-between gap-2 mb-2">
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 truncate max-w-[82%]">
                                ${this.escapeHtml(workLabel)} • Lv.${expr.level || 3}
                            </span>
                            <button onclick="window.nativeExpressionsEngine.toggleBookmark('${expr.id}', event)" class="text-slate-400 hover:text-amber-400 cursor-pointer text-sm">${isBm ? '⭐' : '☆'}</button>
                        </div>
                        <h4 class="font-serif font-black text-lg text-slate-900">${this.escapeHtml(expr.title)}</h4>
                        <div class="text-xs font-semibold text-amber-700 mt-0.5">${this.escapeHtml(expr.koreanMeaning || expr.summary || '')}</div>
                        ${sentence ? `
                            <div class="mt-3 text-xs text-slate-600 font-serif italic flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-lg">
                                <span>"${this.renderInteractiveSentenceTokens(sentence, expr.koreanMeaning)}"</span>
                                <button onclick="window.tts.speak('${this.escapeJsArg(sentence)}')" class="text-slate-500 hover:text-blue-900 cursor-pointer shrink-0">🔊</button>
                            </div>
                        ` : ''}
                    </div>
                    ${expr.unitId ? `
                        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <span class="text-[11px] text-slate-400 font-mono truncate max-w-[55%]">${this.escapeHtml(expr.sceneCode || expr.unitTitleKo || 'Speaking Studio')}</span>
                            <button onclick="window.nativeExpressionsEngine.openUnitStudio('${expr.unitId}')" class="text-xs font-serif font-bold text-blue-900 hover:underline cursor-pointer">
                                스튜디오에서 연습 →
                            </button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    renderInteractiveSentenceTokens(sentenceText, sentenceKo = '') {
        if (!sentenceText) return '';
        const tokens = sentenceText.split(/(\s+|[.,!?;:"'()\[\]]+)/);
        const encodedKo = encodeURIComponent(sentenceKo || '');
        const encodedEn = encodeURIComponent(sentenceText || '');
        return tokens.map(token => {
            const clean = token.replace(/[^a-zA-Z\-]/g, '').trim();
            if (clean.length > 0 && /^[a-zA-Z]/.test(clean)) {
                return `<span class="reading-word-token hover:bg-amber-200 hover:text-blue-950 rounded px-0.5 cursor-pointer transition-colors underline decoration-dotted decoration-slate-400 hover:decoration-blue-900" onclick="window.nativeExpressionsEngine.inspectExampleWord('${clean.replace(/'/g, "\\'")}', '${encodedEn}', '${encodedKo}')" title="단어 뜻 보기 및 사전 추가">${token}</span>`;
            }
            return token;
        }).join('');
    }

    inspectExampleWord(cleanWord, encodedEn, encodedKo) {
        const sentenceEn = decodeURIComponent(encodedEn || '');
        const sentenceKo = decodeURIComponent(encodedKo || '');
        if (window.readingEngine && window.readingEngine.openWordInspector) {
            window.readingEngine.openWordInspector(cleanWord, sentenceEn, sentenceKo);
        }
    }

    // =========================================================================
    // 원어민 시리즈 플래너 모달 (4대 트랙 전 시리즈 100% 지원)
    // =========================================================================
    openSeriesPlannerModal(seriesId = null) {
        const catalog = this.getAllCatalogs();
        if (!seriesId) seriesId = this.activeSeriesId || catalog[0]?.id || 'yt-friends';
        this._plannerSeriesId = seriesId;

        const modal = document.getElementById('modal-native-series-planner');
        if (!modal) return;

        const select = document.getElementById('native-planner-series-select');
        const allUnits = this.getAllUnits();
        if (select) {
            select.innerHTML = catalog.map(s => {
                const sUnits = allUnits.filter(u => u.seriesId === s.id);
                return `<option value="${s.id}" ${s.id === seriesId ? 'selected' : ''}>${s.icon || ''} ${s.titleKo} (${sUnits.length}단원)</option>`;
            }).join('');
        }

        this.syncPlannerSeriesInfo(seriesId);

        const dateInput = document.getElementById('native-planner-start-date');
        const today = window.storage?.getTodayDateString ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
        if (dateInput) {
            dateInput.value = today;
            dateInput.min = today;
            dateInput.onchange = () => this.updateSeriesPlannerPreview();
        }

        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        this.updateSeriesPlannerPreview();
        if (window.lucide) window.lucide.createIcons();
    }

    onPlannerSeriesSelectChange(seriesId) {
        this._plannerSeriesId = seriesId;
        this.syncPlannerSeriesInfo(seriesId);
        this.updateSeriesPlannerPreview();
    }

    syncPlannerSeriesInfo(seriesId) {
        const catalog = this.getAllCatalogs();
        const series = catalog.find(s => s.id === seriesId);
        if (!series) return;
        const seriesUnits = this.getAllUnits().filter(u => u.seriesId === seriesId).sort((a, b) => a.unitNumber - b.unitNumber);

        const subtitleEl = document.getElementById('native-planner-series-subtitle');
        const badgeEl = document.getElementById('native-planner-series-badge');
        const countEl = document.getElementById('native-planner-series-count');
        const titleEl = document.getElementById('native-planner-series-title');
        const descEl = document.getElementById('native-planner-series-desc');

        if (subtitleEl) subtitleEl.textContent = `시리즈 전 단원(${seriesUnits.length}단원)을 캘린더 플래너에 날짜별로 일괄 배정합니다.`;
        if (badgeEl) badgeEl.textContent = `Series ${series.seriesNumber} • ${series.badge || '전문 시리즈'}`;
        if (countEl) countEl.textContent = `총 ${seriesUnits.length}개 단원 (${seriesUnits.length * 4}개 표현)`;
        if (titleEl) titleEl.textContent = `${series.icon || '💬'} ${series.titleKo} (${series.titleEn})`;
        if (descEl) descEl.textContent = series.desc || '';
    }

    closeSeriesPlannerModal() {
        const modal = document.getElementById('modal-native-series-planner');
        if (modal) modal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
    }

    updateSeriesPlannerPreview() {
        if (!this._plannerSeriesId) return;
        const seriesId = this._plannerSeriesId;
        const seriesUnits = this.getAllUnits().filter(u => u.seriesId === seriesId).sort((a, b) => a.unitNumber - b.unitNumber);
        const dateInput = document.getElementById('native-planner-start-date');
        const startDate = (dateInput && dateInput.value) ? dateInput.value : (window.storage?.getTodayDateString() || new Date().toISOString().slice(0, 10));
        const paceRadio = document.querySelector('input[name="native-planner-pace"]:checked');
        const pace = paceRadio ? paceRadio.value : 'daily';

        const dates = [];
        const [y, m, d] = startDate.split('-').map(Number);
        let cursor = new Date(y, m - 1, d);
        let safetyCounter = 0;
        while (dates.length < seriesUnits.length && safetyCounter < 1000) {
            safetyCounter++;
            const curStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
            const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
            if (!isRest) {
                dates.push(curStr);
                cursor.setDate(cursor.getDate() + (pace === 'alternate' ? 2 : 1));
            } else {
                cursor.setDate(cursor.getDate() + 1);
            }
        }

        const rangeEl = document.getElementById('native-planner-date-range');
        if (rangeEl && dates.length > 0) {
            rangeEl.textContent = `${dates[0]} ~ ${dates[dates.length - 1]} (${dates.length}회차)`;
        }

        const previewContainer = document.getElementById('native-planner-schedule-preview');
        if (previewContainer) {
            previewContainer.innerHTML = seriesUnits.map((unit, idx) => {
                const planDate = dates[idx] || startDate;
                return `
                    <div class="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 shrink-0">${unit.sceneCode || 'Unit ' + unit.unitNumber}</span>
                            <span class="font-bold text-slate-800 truncate text-xs">${this.escapeHtml(unit.titleKo)}</span>
                        </div>
                        <span class="text-[11px] font-mono text-slate-500 shrink-0 ml-2">📅 ${planDate}</span>
                    </div>
                `;
            }).join('');
        }
    }

    submitSeriesPlanner() {
        if (!this._plannerSeriesId) return;
        const seriesId = this._plannerSeriesId;
        const series = this.getAllCatalogs().find(s => s.id === seriesId);
        const dateInput = document.getElementById('native-planner-start-date');
        const startDate = (dateInput && dateInput.value) ? dateInput.value : null;
        const paceRadio = document.querySelector('input[name="native-planner-pace"]:checked');
        const pace = paceRadio ? paceRadio.value : 'daily';

        if (!window.storage || !window.storage.registerNativeSeries) {
            alert('플래너 저장소 모듈을 찾을 수 없습니다.');
            return;
        }

        const res = window.storage.registerNativeSeries(seriesId, startDate, pace);
        this.closeSeriesPlannerModal();

        if (window.planner) {
            if (window.planner.renderActivePlans) window.planner.renderActivePlans();
            if (window.planner.renderCalendar) window.planner.renderCalendar();
            if (window.planner.renderMonthlyHeatmap) window.planner.renderMonthlyHeatmap();
            if (window.planner.renderSelectedDateDetail) window.planner.renderSelectedDateDetail();
        }

        alert(`🎉 [${series ? series.titleKo : '원어민 시리즈'}] 전 단원(${res.addedUnits}개 단원)이 플래너에 성공적으로 배정되었습니다!\n기간: ${res.startDate} ~ ${res.endDate}`);
    }
}

// 전역 인스턴스 초기화
window.nativeExpressionsEngine = new NativeExpressionsEngine();
window.expressionsEngine = window.nativeExpressionsEngine;
