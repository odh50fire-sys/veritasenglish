/**
 * Veritas Non-Fiction e-Library Engine (베리타스 비문학 원서 e-Book 도서관 엔진)
 * 12대 시리즈 서재 탐색, 양면/단면 실감형 e-Book 리더기, 3대 테마,
 * 삽화 렌더러, 6단계 원서 학습 파이프라인(배경-어휘-독해-구조맵-퀴즈-명문장/출처)
 */

class EBookEngine {
    constructor() {
        this.books = [];
        this.seriesList = [];
        this.currentCategoryFilter = 'all'; // 'all', 'history', 'society', 'science'
        this.currentSeriesFilter = 'all';
        this.currentLevelFilter = 'all';
        this.searchQuery = '';

        this.currentBook = null;
        this.currentStep = 1; // 1: 어휘15, 2: e-Book독해, 3: FlowChart, 4: 수능10제, 5: 서술형영작
        this.readerTheme = 'sepia'; // 'paper', 'sepia', 'dark'
        this.readerSpreadMode = 'spread'; // 'spread' (양면 2-Page 펼침) | 'single' (단면 집중 모드)
        this.fontSize = 16; // px
        this.showSlash = true;
        this.showKorean = true;
        this.currentSpreadIndex = 0; // 0: page 1-2, 1: page 3-4, etc.
        this.paginatedPages = [];

        this.isPlayingAudio = false;
        this.currentAudioParagraphIndex = 0;
        this.userQuizAnswers = {};
        this.userScrambleAnswers = {};

        this.readingProgress = {}; // bookId -> { completed: boolean, lastStep: number, completedAt: number }
        this._hasBoundKeyboard = false;

        // [방안 3 핵심] 시리즈 플래너 Pro 옵션 상태
        this._plannerMode = 'pace'; // 'pace' | 'days'
        this._plannerPreset = 'daily'; // 'daily' | 'twice_daily' | 'alternate' | 'every_3_days' | 'custom_books' | 'custom_days'
        this._plannerSelectedDays = [1, 2, 3, 4, 5]; // 기본 주중(월~금)
    }

    init() {
        this.books = window.EBOOK_LIBRARY_DATA || window.EBOOK_BOOKS_DATA || [];
        
        // 22개 정식 시리즈 메타데이터 로드 및 자가 복구(Fallback) 보장
        if (window.EBOOK_SERIES_DATA && window.EBOOK_SERIES_DATA.length > 0) {
            this.seriesList = window.EBOOK_SERIES_DATA;
        } else {
            // 자가 복구: 도서 데이터 기반 22개 시리즈 자동 도출
            this.seriesList = this.deriveSeriesListFromBooks(this.books);
            window.EBOOK_SERIES_DATA = this.seriesList;
        }
        this.loadProgress();
        this.renderLibrary();

        // 3D 책장 넘김 키보드 방향키 바인딩
        if (!this._hasBoundKeyboard) {
            document.addEventListener('keydown', (e) => {
                const modal = document.getElementById('modal-ebook-reader');
                if (modal && !modal.classList.contains('hidden') && this.currentStep === 2) {
                    if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        this.flipPage(-1);
                    } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        this.flipPage(1);
                    }
                }
            });
            this._hasBoundKeyboard = true;
        }

        console.log('📖 EBookEngine V2 initialized with', this.books.length, 'books across', this.seriesList.length, 'series.');
    }

    getProgressStorageKey() {
        const userId = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_ebook_progress`;
    }

    loadProgress() {
        try {
            const key = this.getProgressStorageKey();
            let saved = localStorage.getItem(key);
            if (!saved && (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId === 'user_default')) {
                saved = localStorage.getItem('veritas_ebook_progress');
            }
            if (saved) {
                this.readingProgress = JSON.parse(saved);
            } else {
                this.readingProgress = {};
            }
        } catch (e) {
            this.readingProgress = {};
        }
    }

    saveProgress() {
        try {
            localStorage.setItem(this.getProgressStorageKey(), JSON.stringify(this.readingProgress));
        } catch (e) {
            console.error('Failed to save ebook progress:', e);
        }
    }

    renderVeritasCoverHtml(book, heightClass = 'h-44') {
        const palettes = {
            history: 'from-amber-900 via-stone-900 to-slate-950',
            science: 'from-blue-900 via-indigo-950 to-slate-950',
            bio: 'from-emerald-900 via-teal-950 to-slate-950',
            society: 'from-purple-900 via-slate-900 to-slate-950',
            art: 'from-rose-900 via-stone-900 to-slate-950'
        };
        const icons = {
            history: '🏛️',
            science: '🔬',
            bio: '🧬',
            society: '🌍',
            art: '🎨'
        };
        const sid = String(book.seriesId || 'science').toLowerCase();
        const grad = palettes[sid] || 'from-slate-800 via-blue-950 to-slate-950';
        const icon = icons[sid] || '📖';
        const hasLocalCover = book.coverImage && !String(book.coverImage).includes('unsplash.com');
        if (hasLocalCover) {
            return `<img src="${book.coverImage}" alt="${book.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90">`;
        }
        return `
            <div class="w-full ${heightClass} bg-gradient-to-br ${grad} flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                <div class="absolute inset-0 opacity-15" style="background-image: radial-gradient(circle at 20% 20%, #fcd34d 1px, transparent 1px); background-size: 18px 18px;"></div>
                <div class="text-3xl mb-1.5 drop-shadow">${icon}</div>
                <div class="text-[10px] font-mono uppercase tracking-widest text-amber-300/90 font-bold">VERITAS NON-FICTION</div>
                <div class="font-serif font-bold text-xs text-white/90 line-clamp-1 mt-0.5 max-w-[85%]">${book.title || ''}</div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // 서재 (Library Shelf) 렌더링
    // ------------------------------------------------------------------------
    renderLibrary() {
        const container = document.getElementById('ebook-library-shelf-container');
        if (!container) return;

        // 필터링 적용
        let filtered = this.books.filter(book => {
            const series = this.seriesList.find(s => s.id === book.seriesId);
            if (this.currentCategoryFilter !== 'all') {
                if (!series || series.category !== this.currentCategoryFilter) return false;
            }
            if (this.currentSeriesFilter !== 'all' && book.seriesId !== this.currentSeriesFilter) {
                return false;
            }
            if (this.currentLevelFilter !== 'all' && book.level !== parseInt(this.currentLevelFilter)) {
                return false;
            }
            if (this.searchQuery) {
                const q = this.searchQuery.toLowerCase();
                const titleMatch = (book.title || '').toLowerCase().includes(q);
                const subtitleMatch = (book.subTitle || book.subtitle || '').toLowerCase().includes(q);
                const seriesMatch = series && series.name ? series.name.toLowerCase().includes(q) : false;
                if (!titleMatch && !subtitleMatch && !seriesMatch) return false;
            }
            return true;
        });

        // 통계 계산
        const completedCount = Object.values(this.readingProgress).filter(p => p.completed).length;

        // 통계 헤더 업데이트
        const statsEl = document.getElementById('ebook-shelf-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-xs font-bold font-mono">
                        <i data-lucide="book-marked" class="w-3.5 h-3.5 text-blue-700"></i>
                        <span>보유 장서: 총 ${this.books.length}권 (${this.seriesList.length}대 시리즈)</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold font-mono">
                        <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-700"></i>
                        <span>완독 도서: ${completedCount}권</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-900 border border-purple-200 text-xs font-bold font-mono">
                        <i data-lucide="sparkles" class="w-3.5 h-3.5 text-purple-700"></i>
                        <span>필터 검색 결과: ${filtered.length}권</span>
                    </span>
                </div>
            `;
        }

        // 시리즈 셀렉트 드롭다운 동기화
        const seriesSelect = document.getElementById('ebook-filter-series-select');
        if (seriesSelect) {
            const availableSeries = this.currentCategoryFilter === 'all'
                ? this.seriesList
                : this.seriesList.filter(s => s.category === this.currentCategoryFilter);
            
            const currentSelected = this.currentSeriesFilter;
            let optionsHtml = `<option value="all">전체 시리즈 (${availableSeries.length}개 시리즈)</option>`;
            optionsHtml += availableSeries.map(s => `<option value="${s.id}">[${s.shortName}] ${s.name}</option>`).join('');
            
            if (seriesSelect.getAttribute('data-last-cat') !== this.currentCategoryFilter) {
                seriesSelect.innerHTML = optionsHtml;
                seriesSelect.setAttribute('data-last-cat', this.currentCategoryFilter);
                if (availableSeries.some(s => s.id === currentSelected)) {
                    seriesSelect.value = currentSelected;
                } else {
                    seriesSelect.value = 'all';
                    this.currentSeriesFilter = 'all';
                }
            }
        }

        // 도서 카드 그리드 렌더링
        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="col-span-full py-16 text-center space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <div class="w-12 h-12 rounded-full bg-slate-200 text-slate-500 mx-auto flex items-center justify-center">
                        <i data-lucide="search-x" class="w-6 h-6"></i>
                    </div>
                    <p class="text-sm font-bold text-slate-700">선택한 조건에 일치하는 도서가 없습니다.</p>
                    <p class="text-xs text-slate-500">필터 조건을 재설정하거나 검색어를 변경해 보세요.</p>
                    <button type="button" onclick="window.ebookEngine.resetFilters()" class="px-3.5 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer">
                        필터 초기화
                    </button>
                </div>
            `;
            if (window.lucide) window.lucide.createIcons();
            return;
        }

        // 시리즈 헤더 배너 (특정 시리즈 필터링 시)
        let headerBannerHtml = '';
        if (this.currentSeriesFilter !== 'all') {
            const selectedSeries = this.seriesList.find(s => s.id === this.currentSeriesFilter);
            if (selectedSeries) {
                headerBannerHtml = `
                    <div class="col-span-full mb-3 p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-amber-50/70 to-blue-50/70 border border-amber-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="space-y-1.5">
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-500 text-white shadow-2xs">
                                    ${selectedSeries.shortName}
                                </span>
                                <h3 class="font-serif font-black text-slate-900 text-base sm:text-lg">
                                    ${selectedSeries.name}
                                </h3>
                                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-blue-100 text-blue-900 border border-blue-200">
                                    총 ${filtered.length}권 완비
                                </span>
                            </div>
                            <p class="text-xs text-slate-600 leading-relaxed font-sans">
                                ${selectedSeries.description}
                            </p>
                        </div>
                        <button type="button" onclick="window.ebookEngine.openSeriesPlannerModal('${selectedSeries.id}')" class="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-98 text-white text-xs font-bold font-serif flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0">
                            <i data-lucide="calendar-plus" class="w-4 h-4"></i>
                            <span>📅 이 시리즈 플래너에 배정하기</span>
                        </button>
                    </div>
                `;
            }
        }

        container.innerHTML = headerBannerHtml + filtered.map(book => {
            const series = this.seriesList.find(s => s.id === book.seriesId) || { name: '비문학 시리즈', badgeColor: 'blue', shortName: '시리즈' };
            const isCompleted = this.readingProgress[book.id]?.completed;
            const levelBadgeColor = book.level === 1 ? 'bg-emerald-100 text-emerald-900 border-emerald-300' :
                                    book.level === 2 ? 'bg-blue-100 text-blue-900 border-blue-300' :
                                    book.level === 3 ? 'bg-indigo-100 text-indigo-900 border-indigo-300' :
                                    book.level === 4 ? 'bg-purple-100 text-purple-900 border-purple-300' :
                                    'bg-rose-100 text-rose-900 border-rose-300';

            return `
                <div class="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
                    <!-- 상단 책 커버 미리보기 -->
                    <div class="relative h-44 overflow-hidden bg-slate-900">
                        ${this.renderVeritasCoverHtml(book, 'h-44')}
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/35 to-transparent"></div>
                        
                        <!-- 좌측 상단 시리즈 & 레벨 배지 -->
                        <div class="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono tracking-tight bg-slate-900/80 backdrop-blur-xs text-white border border-white/20">
                                ${series.shortName} Vol.${book.vol}
                            </span>
                            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono border ${levelBadgeColor}">
                                Level ${book.level}
                            </span>
                        </div>

                        <!-- 완독 배지 -->
                        ${isCompleted ? `
                            <div class="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
                                <i data-lucide="check-circle" class="w-3 h-3"></i>
                                <span>완독 완료</span>
                            </div>
                        ` : ''}

                        <!-- 커버 하단 제목 오버레이 -->
                        <div class="absolute bottom-3 left-3 right-3 text-white space-y-1">
                            <h4 class="font-serif font-black text-base leading-tight drop-shadow-sm line-clamp-2">
                                ${book.title}
                            </h4>
                        </div>
                    </div>

                    <!-- 도서 본문 설명 및 메타 정보 -->
                    <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <p class="text-xs text-slate-600 line-clamp-2 font-medium leading-relaxed">
                            ${book.subTitle || book.subtitle}
                        </p>

                        <!-- AR / Lexile / 권수 배지 -->
                        <div class="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                            <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold border border-slate-200">
                                ${book.ar || 'AR -'}
                            </span>
                            <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold border border-slate-200">
                                ${book.lexile || 'Lexile -'}
                            </span>
                            <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
                                ${(book.wordCount || (book.readingPassage?.paragraphs ? book.readingPassage.paragraphs.reduce((sum, p) => sum + (p.en ? p.en.split(/\s+/).length : 0), 0) : 480))} words
                            </span>
                        </div>

                        <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                            <span class="flex items-center gap-1 font-mono">
                                <i data-lucide="book" class="w-3.5 h-3.5 text-slate-400"></i>
                                <span>총 ${book.readingPassage ? book.readingPassage.totalParagraphs : 6}문단</span>
                            </span>
                            <span class="flex items-center gap-1 font-mono">
                                <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i>
                                <span>약 ${book.estimatedMinutes || book.readTimeMin || 15}분 소요</span>
                            </span>
                        </div>

                        <!-- 액션 버튼 -->
                        <div class="pt-1">
                            <button type="button" onclick="window.ebookEngine.openReader('${book.id}')" class="w-full py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 active:scale-98 text-white font-serif font-bold text-xs shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                                <i data-lucide="book-open" class="w-4 h-4 text-blue-200"></i>
                                <span>${isCompleted ? '다시 읽기 (e-Book 열기)' : 'e-Book 도서 열기'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
    }

    setCategoryFilter(category) {
        this.currentCategoryFilter = category;
        this.currentSeriesFilter = 'all';
        const select = document.getElementById('ebook-filter-series-select');
        if (select) select.value = 'all';

        // 탭 버튼 active 클래스 토글
        document.querySelectorAll('.ebook-cat-btn').forEach(btn => {
            const isMatch = btn.getAttribute('data-cat') === category;
            btn.classList.toggle('bg-blue-900', isMatch);
            btn.classList.toggle('text-white', isMatch);
            btn.classList.toggle('bg-slate-100', !isMatch);
            btn.classList.toggle('text-slate-700', !isMatch);
        });

        this.renderLibrary();
    }

    setSeriesFilter(seriesId) {
        this.currentSeriesFilter = seriesId;
        this.renderLibrary();
    }

    setLevelFilter(level) {
        this.currentLevelFilter = level;
        this.renderLibrary();
    }

    setSearchQuery(query) {
        this.searchQuery = query.trim();
        this.renderLibrary();
    }

    resetFilters() {
        this.currentCategoryFilter = 'all';
        this.currentSeriesFilter = 'all';
        this.currentLevelFilter = 'all';
        this.searchQuery = '';
        const searchInput = document.getElementById('ebook-shelf-search');
        if (searchInput) searchInput.value = '';
        const seriesSelect = document.getElementById('ebook-filter-series-select');
        if (seriesSelect) {
            seriesSelect.removeAttribute('data-last-cat');
            seriesSelect.value = 'all';
        }
        const levelSelect = document.getElementById('ebook-filter-level-select');
        if (levelSelect) levelSelect.value = 'all';

        this.setCategoryFilter('all');
    }

    // ------------------------------------------------------------------------
    // 시리즈 플래너 모달 (Series Planner Modal)
    // ------------------------------------------------------------------------
    openSeriesPlannerModal(seriesId = null) {
        if (!seriesId) {
            if (this.currentSeriesFilter && this.currentSeriesFilter !== 'all') {
                seriesId = this.currentSeriesFilter;
            } else {
                seriesId = this.seriesList[0]?.id;
            }
        }
        this._plannerSeriesId = seriesId;
        this._plannerMode = 'pace';
        this._plannerPreset = 'daily';
        this._plannerSelectedDays = [1, 2, 3, 4, 5];

        const modal = document.getElementById('modal-ebook-series-planner');
        if (!modal) return;

        // 시리즈 셀렉트 드롭다운 채우기
        const select = document.getElementById('ebook-planner-series-select');
        if (select) {
            select.innerHTML = this.seriesList.map(s => {
                const bookCount = this.books.filter(b => b.seriesId === s.id).length;
                return `<option value="${s.id}" ${s.id === seriesId ? 'selected' : ''}>[${s.shortName}] ${s.name} (${bookCount}권)</option>`;
            }).join('');
        }

        this.syncPlannerSeriesInfo(seriesId);

        // 시작일 기본값 오늘
        const dateInput = document.getElementById('ebook-planner-start-date');
        const today = window.storage?.getTodayDateString ? window.storage.getTodayDateString() : new Date().toISOString().slice(0, 10);
        if (dateInput) {
            dateInput.value = today;
            dateInput.min = today;
            dateInput.onchange = () => this.updateSeriesPlannerPreview();
        }

        // 모드 및 프리셋 UI 초기화
        this.switchPlannerMode('pace', false);
        this.selectPlannerPreset('daily', false);
        this.syncDaysButtonsDom();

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
        const series = this.seriesList.find(s => s.id === seriesId);
        if (!series) return;
        const seriesBooks = this.books.filter(b => b.seriesId === seriesId).sort((a, b) => a.vol - b.vol);

        const subtitleEl = document.getElementById('ebook-planner-series-subtitle');
        const badgeEl = document.getElementById('ebook-planner-series-badge');
        const countEl = document.getElementById('ebook-planner-series-count');
        const titleEl = document.getElementById('ebook-planner-series-title');
        const descEl = document.getElementById('ebook-planner-series-desc');

        if (subtitleEl) subtitleEl.textContent = `시리즈 전권(${seriesBooks.length}권)을 캘린더 플래너에 날짜별로 일괄 배정합니다.`;
        if (badgeEl) badgeEl.textContent = series.shortName;
        if (countEl) countEl.textContent = `총 ${seriesBooks.length}권 배정`;
        if (titleEl) titleEl.textContent = `[${series.shortName}] ${series.name}`;
        if (descEl) descEl.textContent = series.description || '';
    }

    closeSeriesPlannerModal() {
        const modal = document.getElementById('modal-ebook-series-planner');
        if (modal) modal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
    }

    // [방안 3] 모드 전환: 주기 설정 vs 요일 맞춤
    switchPlannerMode(mode, refresh = true) {
        this._plannerMode = mode;
        const tabPace = document.getElementById('btn-ebook-planner-tab-pace');
        const tabDays = document.getElementById('btn-ebook-planner-tab-days');
        const panelPace = document.getElementById('ebook-planner-panel-pace');
        const panelDays = document.getElementById('ebook-planner-panel-days');

        if (mode === 'pace') {
            if (tabPace) {
                tabPace.className = 'px-3 py-1 rounded-lg bg-white text-blue-900 shadow-2xs font-bold transition-all cursor-pointer';
            }
            if (tabDays) {
                tabDays.className = 'px-3 py-1 rounded-lg text-slate-500 hover:text-slate-800 font-bold transition-all cursor-pointer';
            }
            if (panelPace) panelPace.classList.remove('hidden');
            if (panelDays) panelDays.classList.add('hidden');
        } else {
            if (tabDays) {
                tabDays.className = 'px-3 py-1 rounded-lg bg-white text-blue-900 shadow-2xs font-bold transition-all cursor-pointer';
            }
            if (tabPace) {
                tabPace.className = 'px-3 py-1 rounded-lg text-slate-500 hover:text-slate-800 font-bold transition-all cursor-pointer';
            }
            if (panelDays) panelDays.classList.remove('hidden');
            if (panelPace) panelPace.classList.add('hidden');
            this.syncDaysButtonsDom();
        }

        if (refresh) this.updateSeriesPlannerPreview();
    }

    // [방안 3] 4대 빠른 프리셋 선택
    selectPlannerPreset(presetKey, refresh = true) {
        this._plannerPreset = presetKey;

        // 프리셋 버튼 active 스타일 업데이트
        const presetIds = ['daily', 'twice_daily', 'alternate', 'every_3_days'];
        presetIds.forEach(key => {
            const btn = document.getElementById(`ebook-preset-${key}`);
            if (btn) {
                if (key === presetKey) {
                    btn.className = 'ebook-pace-preset-btn p-2.5 rounded-xl border-2 border-blue-900 bg-blue-50/80 text-blue-950 font-serif font-bold text-xs text-center transition-all cursor-pointer shadow-2xs';
                } else {
                    btn.className = 'ebook-pace-preset-btn p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 font-serif font-bold text-xs text-center transition-all cursor-pointer';
                }
            }
        });

        // 커스텀 라디오 체크 해제
        document.querySelectorAll('input[name="ebook-planner-pace-type"]').forEach(r => r.checked = false);

        if (refresh) this.updateSeriesPlannerPreview();
    }

    onPaceTypeChange(type) {
        this._plannerPreset = type;
        // 프리셋 버튼들 비활성화 스타일
        const presetIds = ['daily', 'twice_daily', 'alternate', 'every_3_days'];
        presetIds.forEach(key => {
            const btn = document.getElementById(`ebook-preset-${key}`);
            if (btn) {
                btn.className = 'ebook-pace-preset-btn p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 font-serif font-bold text-xs text-center transition-all cursor-pointer';
            }
        });
        this.updateSeriesPlannerPreview();
    }

    onCustomPaceChange() {
        const customBooksRadio = document.querySelector('input[name="ebook-planner-pace-type"][value="custom_books"]');
        const customDaysRadio = document.querySelector('input[name="ebook-planner-pace-type"][value="custom_days"]');
        if (this._plannerPreset !== 'custom_books' && this._plannerPreset !== 'custom_days') {
            if (customBooksRadio) customBooksRadio.checked = true;
            this._plannerPreset = 'custom_books';
        }
        this.updateSeriesPlannerPreview();
    }

    // [방안 3] 요일 맞춤: 개별 요일 토글
    togglePlannerDay(dayNum) {
        dayNum = Number(dayNum);
        const idx = this._plannerSelectedDays.indexOf(dayNum);
        if (idx !== -1) {
            if (this._plannerSelectedDays.length > 1) {
                this._plannerSelectedDays.splice(idx, 1);
            } else {
                alert('최소 1개 이상의 요일을 선택해야 합니다.');
                return;
            }
        } else {
            this._plannerSelectedDays.push(dayNum);
            this._plannerSelectedDays.sort((a, b) => a - b);
        }
        this.syncDaysButtonsDom();
        this.updateSeriesPlannerPreview();
    }

    // [방안 3] 요일 맞춤: 빠른 요일 프리셋 (매일, 주중, 주말, 월수금)
    selectPlannerDayPreset(preset) {
        if (preset === 'all') {
            this._plannerSelectedDays = [0, 1, 2, 3, 4, 5, 6];
        } else if (preset === 'weekdays') {
            this._plannerSelectedDays = [1, 2, 3, 4, 5];
        } else if (preset === 'weekends') {
            this._plannerSelectedDays = [0, 6];
        } else if (preset === 'mwf') {
            this._plannerSelectedDays = [1, 3, 5];
        }
        this.syncDaysButtonsDom();
        this.updateSeriesPlannerPreview();
    }

    syncDaysButtonsDom() {
        document.querySelectorAll('.ebook-day-btn').forEach(btn => {
            const day = Number(btn.getAttribute('data-day'));
            const isSelected = this._plannerSelectedDays.includes(day);
            if (isSelected) {
                btn.className = 'ebook-day-btn py-2 rounded-xl border border-blue-900 bg-blue-900 text-white font-bold text-xs transition-all cursor-pointer shadow-2xs';
            } else {
                if (day === 0) {
                    btn.className = 'ebook-day-btn py-2 rounded-xl border border-slate-200 font-bold text-xs text-red-600 hover:bg-red-50 transition-all cursor-pointer';
                } else if (day === 6) {
                    btn.className = 'ebook-day-btn py-2 rounded-xl border border-slate-200 font-bold text-xs text-blue-600 hover:bg-blue-50 transition-all cursor-pointer';
                } else {
                    btn.className = 'ebook-day-btn py-2 rounded-xl border border-slate-200 font-bold text-xs text-slate-700 hover:bg-slate-100 transition-all cursor-pointer';
                }
            }
        });
    }

    // 날짜 및 페이스 계산기 (프리뷰와 스토리지 일치)
    calculatePlannerDates(startDate, bookCount) {
        const [y, m, d] = startDate.split('-').map(Number);
        let cursor = new Date(y, m - 1, d);
        let dates = [];
        let safety = 0;
        let paceLabel = '';

        if (this._plannerMode === 'days') {
            const sessionSelect = document.getElementById('ebook-planner-books-per-session');
            const booksPerSession = Math.max(1, parseInt(sessionSelect ? sessionSelect.value : 1) || 1);
            const daysMap = ['일', '월', '화', '수', '목', '금', '토'];
            const dayNames = this._plannerSelectedDays.map(d => daysMap[d]).join('·');
            paceLabel = `매주 [${dayNames}] ${booksPerSession}권씩`;

            while (dates.length < bookCount && safety < 1500) {
                safety++;
                const cY = cursor.getFullYear();
                const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                const cD = String(cursor.getDate()).padStart(2, '0');
                const curStr = `${cY}-${cM}-${cD}`;
                const curDay = cursor.getDay();

                const isAllowed = this._plannerSelectedDays.includes(curDay);
                const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                if (!isRest && isAllowed) {
                    for (let i = 0; i < booksPerSession && dates.length < bookCount; i++) {
                        dates.push(curStr);
                    }
                }
                cursor.setDate(cursor.getDate() + 1);
            }
        } else {
            // 주기 모드 (Pace)
            if (this._plannerPreset === 'twice_daily') {
                paceLabel = '하루 2권씩 완독 (집중 속독)';
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        dates.push(curStr);
                        if (dates.length < bookCount) dates.push(curStr);
                    }
                    cursor.setDate(cursor.getDate() + 1);
                }
            } else if (this._plannerPreset === 'custom_books') {
                const booksInput = document.getElementById('ebook-custom-books-per-day');
                const bCount = Math.max(1, parseInt(booksInput ? booksInput.value : 2) || 2);
                paceLabel = `하루에 ${bCount}권씩 완독`;
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        for (let i = 0; i < bCount && dates.length < bookCount; i++) {
                            dates.push(curStr);
                        }
                    }
                    cursor.setDate(cursor.getDate() + 1);
                }
            } else if (this._plannerPreset === 'alternate') {
                paceLabel = '2일에 1권씩 정독 (격일)';
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        dates.push(curStr);
                        cursor.setDate(cursor.getDate() + 2);
                    } else {
                        cursor.setDate(cursor.getDate() + 1);
                    }
                }
            } else if (this._plannerPreset === 'every_3_days') {
                paceLabel = '3일에 1권씩 정독 (심층 분할)';
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        dates.push(curStr);
                        cursor.setDate(cursor.getDate() + 3);
                    } else {
                        cursor.setDate(cursor.getDate() + 1);
                    }
                }
            } else if (this._plannerPreset === 'custom_days') {
                const daysInput = document.getElementById('ebook-custom-days-per-book');
                const dCount = Math.max(1, parseInt(daysInput ? daysInput.value : 4) || 4);
                paceLabel = `${dCount}일에 1권씩 정독`;
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        dates.push(curStr);
                        cursor.setDate(cursor.getDate() + dCount);
                    } else {
                        cursor.setDate(cursor.getDate() + 1);
                    }
                }
            } else {
                paceLabel = '매일 1권씩 완독 (기본 데일리)';
                while (dates.length < bookCount && safety < 1500) {
                    safety++;
                    const cY = cursor.getFullYear();
                    const cM = String(cursor.getMonth() + 1).padStart(2, '0');
                    const cD = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${cY}-${cM}-${cD}`;
                    const isRest = window.storage?.isRestDay ? window.storage.isRestDay(curStr) : false;
                    if (!isRest) {
                        dates.push(curStr);
                    }
                    cursor.setDate(cursor.getDate() + 1);
                }
            }
        }

        const distinctDays = Array.from(new Set(dates)).length;
        return {
            dates: dates,
            startDate: dates[0] || startDate,
            endDate: dates[dates.length - 1] || startDate,
            distinctDays: distinctDays,
            paceLabel: paceLabel
        };
    }

    updateSeriesPlannerPreview() {
        if (!this._plannerSeriesId) return;
        const seriesId = this._plannerSeriesId;
        const seriesBooks = this.books.filter(b => b.seriesId === seriesId).sort((a, b) => a.vol - b.vol);
        const dateInput = document.getElementById('ebook-planner-start-date');
        const startDate = (dateInput && dateInput.value) ? dateInput.value : (window.storage?.getTodayDateString() || new Date().toISOString().slice(0, 10));

        const res = this.calculatePlannerDates(startDate, seriesBooks.length);
        const dates = res.dates;

        const rangeEl = document.getElementById('ebook-planner-date-range');
        if (rangeEl && dates.length > 0) {
            rangeEl.innerHTML = `<span class="text-slate-600 font-normal">[${res.paceLabel}]</span> <span class="text-blue-900 font-bold">${res.startDate} ~ ${res.endDate} (총 ${res.distinctDays}일)</span>`;
        }

        const daysMap = ['일', '월', '화', '수', '목', '금', '토'];

        const previewContainer = document.getElementById('ebook-planner-schedule-preview');
        if (previewContainer) {
            previewContainer.innerHTML = seriesBooks.map((book, idx) => {
                const planDate = dates[idx] || startDate;
                const [y, m, d] = planDate.split('-').map(Number);
                const dayOfWeekStr = daysMap[new Date(y, m - 1, d).getDay()] || '';
                return `
                    <div class="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-900 shrink-0">
                                Vol.${book.vol}
                            </span>
                            <span class="font-bold text-slate-800 truncate text-xs">
                                ${book.title}
                            </span>
                        </div>
                        <span class="text-[11px] font-mono text-slate-600 font-semibold shrink-0 ml-2">
                            📅 ${planDate} (${dayOfWeekStr})
                        </span>
                    </div>
                `;
            }).join('');
        }
    }

    submitSeriesPlanner() {
        if (!this._plannerSeriesId) return;
        const seriesId = this._plannerSeriesId;
        const series = this.seriesList.find(s => s.id === seriesId);
        const dateInput = document.getElementById('ebook-planner-start-date');
        const startDate = (dateInput && dateInput.value) ? dateInput.value : null;

        // 배정 설정 객체 구성
        let scheduleConfig = null;
        if (this._plannerMode === 'days') {
            const sessionSelect = document.getElementById('ebook-planner-books-per-session');
            scheduleConfig = {
                mode: 'days',
                daysOfWeek: this._plannerSelectedDays,
                booksPerSession: Math.max(1, parseInt(sessionSelect ? sessionSelect.value : 1) || 1)
            };
        } else {
            if (this._plannerPreset === 'custom_books') {
                const booksInput = document.getElementById('ebook-custom-books-per-day');
                scheduleConfig = {
                    mode: 'pace',
                    booksPerDay: Math.max(1, parseInt(booksInput ? booksInput.value : 2) || 2),
                    daysPerBook: 1
                };
            } else if (this._plannerPreset === 'custom_days') {
                const daysInput = document.getElementById('ebook-custom-days-per-book');
                scheduleConfig = {
                    mode: 'pace',
                    booksPerDay: 1,
                    daysPerBook: Math.max(1, parseInt(daysInput ? daysInput.value : 4) || 4)
                };
            } else {
                scheduleConfig = this._plannerPreset; // 'daily' | 'twice_daily' | 'alternate' | 'every_3_days'
            }
        }

        if (!window.storage || !window.storage.registerEBookSeries) {
            alert('플래너 저장소 모듈을 찾을 수 없습니다.');
            return;
        }

        const res = window.storage.registerEBookSeries(seriesId, startDate, scheduleConfig);
        this.closeSeriesPlannerModal();

        // 플래너 렌더링 갱신
        if (window.planner) {
            if (window.planner.renderActivePlans) window.planner.renderActivePlans();
            if (window.planner.renderCalendar) window.planner.renderCalendar();
            if (window.planner.renderMonthlyHeatmap) window.planner.renderMonthlyHeatmap();
            if (window.planner.renderSelectedDateDetail) window.planner.renderSelectedDateDetail();
        }

        // 축하 알림 메시지
        alert(`🎉 [${series ? series.name : '시리즈'}] 전권(${res.addedBooks}권)이 플래너에 성공적으로 배정되었습니다!\n기간: ${res.startDate} ~ ${res.endDate} (총 ${res.distinctDays || 1}일간 배정)\n학습 캘린더에서 매일의 원서 학습 일정을 확인하세요.`);
    }

    // ------------------------------------------------------------------------
    // 실감형 e-Book 리더기 모달 열기 & 닫기
    // ------------------------------------------------------------------------
    openReader(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        this.currentBook = book;
        this.currentStep = 1;
        this.currentSpreadIndex = 0;
        this.paginatedPages = this.paginateBook(book);
        this.currentAudioParagraphIndex = 0;
        this.isPlayingAudio = false;
        this.userQuizAnswers = {};
        this.flowChartAnswers = {};
        this.flowChartChecked = false;
        this.activeBlankId = null;
        this.writingAnswers = {};

        const modal = document.getElementById('modal-ebook-reader');
        if (!modal) return;

        // 리더기 테마 적용
        this.applyTheme(this.readerTheme);

        // 헤더 메타정보 주입
        const titleEl = document.getElementById('ebook-reader-title');
        const seriesBadgeEl = document.getElementById('ebook-reader-series-badge');
        const levelBadgeEl = document.getElementById('ebook-reader-level-badge');
        const series = this.seriesList.find(s => s.id === book.seriesId);
        const lvlCfg = window.EBOOK_LEVEL_CONFIG ? window.EBOOK_LEVEL_CONFIG[book.level] : null;

        if (titleEl) titleEl.textContent = book.title;
        if (seriesBadgeEl) {
            seriesBadgeEl.textContent = series ? series.name : '비문학 원서';
        }
        if (levelBadgeEl) {
            levelBadgeEl.textContent = lvlCfg ? `${lvlCfg.name} (${book.ar || ''})` : (book.levelName || `Level ${book.level}`);
        }

        // 스텝 바 동기화 및 스텝 콘텐츠 렌더링
        this.goToStep(this.currentStep);

        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');

        if (window.lucide) window.lucide.createIcons();
    }

    closeReader() {
        this.stopAudio();
        const modal = document.getElementById('modal-ebook-reader');
        if (modal) modal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
    }

    // ------------------------------------------------------------------------
    // 6단계 학습 플로우 네비게이션
    // ------------------------------------------------------------------------
    
    // ------------------------------------------------------------------------
    // 5단계 학습 플로우 네비게이션
    // ------------------------------------------------------------------------
    goToStep(stepNum) {
        this.currentStep = stepNum;
        this.stopAudio();

        // 상단 스텝퍼 버튼 액티브 상태 토글
        document.querySelectorAll('.ebook-step-btn').forEach(btn => {
            const step = parseInt(btn.getAttribute('data-step'));
            const isActive = (step === stepNum);
            btn.classList.toggle('bg-blue-900', isActive);
            btn.classList.toggle('text-white', isActive);
            btn.classList.toggle('border-blue-900', isActive);
            btn.classList.toggle('bg-white/80', !isActive);
            btn.classList.toggle('text-slate-600', !isActive);
            btn.classList.toggle('border-slate-200', !isActive);
        });

        // 각 스텝 뷰 컨테이너 토글 (1~5)
        for (let i = 1; i <= 5; i++) {
            const stepEl = document.getElementById(`ebook-step-view-${i}`);
            if (stepEl) {
                stepEl.classList.toggle('hidden', i !== stepNum);
            }
        }

        // 스텝별 콘텐츠 렌더링
        switch (stepNum) {
            case 1: this.renderStep1Vocabulary(); break;
            case 2: this.renderStep2Reading(); break;
            case 3: this.renderStep3FlowChart(); break;
            case 4: this.renderStep4Quizzes(); break;
            case 5: this.renderStep5Writing(); break;
        }

        // 스크롤 상단으로
        const contentBox = document.getElementById('ebook-reader-content-scroll');
        if (contentBox) contentBox.scrollTop = 0;

        if (window.lucide) window.lucide.createIcons();
    }

    // ------------------------------------------------------------------------
    // STEP 1: 본문 실존 필수 어휘 15선 (Target Vocabulary 15)
    // ------------------------------------------------------------------------
    renderStep1Vocabulary() {
        const container = document.getElementById('ebook-step-view-1');
        if (!container || !this.currentBook) return;
        const vocaList = this.currentBook.vocabulary || [];

        container.innerHTML = `
            <div class="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
                <!-- 상단 헤더 배너 -->
                <div class="p-5 rounded-2xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800 shadow-md">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                                STEP 1 • TARGET VOCABULARY
                            </span>
                            <span class="text-xs text-slate-300 font-mono">본문 실존 100% 매칭</span>
                        </div>
                        <h3 class="font-serif font-black text-xl text-white">
                            🔑 본문 실존 핵심 어휘 15선
                        </h3>
                        <p class="text-xs text-slate-300 leading-relaxed font-sans">
                            본문에 실제로 등장하는 핵심 개념어와 내신·수능 빈출 고난도 어휘 15개를 먼저 익혀 원서 독해 속도를 2배 높입니다.
                        </p>
                    </div>
                    <div class="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 border-white/10 pt-2 sm:pt-0">
                        <span class="px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-mono font-bold border border-blue-400/30">
                            총 ${vocaList.length}개 어휘 완비
                        </span>
                        <button type="button" onclick="window.ebookEngine.goToStep(2)" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer">
                            <span>2단계 본문 독해 →</span>
                        </button>
                    </div>
                </div>

                <!-- 15개 어휘 카드 그리드 -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    ${vocaList.map((v, idx) => {
                        const safeWord = (v.word || '').replace(/'/g, "\'");
                        return `
                            <div class="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5 hover:border-blue-400 hover:shadow-xs transition-all flex flex-col justify-between">
                                <div class="space-y-1.5">
                                    <div class="flex items-center justify-between">
                                        <div class="flex items-center gap-1.5 min-w-0">
                                            <span class="w-5 h-5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                                                ${idx + 1}
                                            </span>
                                            <span class="font-serif font-black text-base text-slate-900 truncate">${v.word}</span>
                                            <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 font-mono shrink-0">${v.pos || 'n.'}</span>
                                        </div>
                                        <button type="button" onclick="if(window.tts) window.tts.speak('${safeWord}', 'en-US')" class="p-1 rounded-md text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer shrink-0" title="원어민 발음 듣기">
                                            <i data-lucide="volume-2" class="w-4 h-4"></i>
                                        </button>
                                    </div>

                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                            ${v.meaning}
                                        </span>
                                        ${v.tag ? `
                                            <span class="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                                ${v.tag}
                                            </span>
                                        ` : ''}
                                    </div>
                                </div>

                                <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600 font-serif italic leading-relaxed">
                                    <span class="font-bold text-slate-800 font-sans not-italic block mb-0.5">📖 본문 실제 문맥:</span>
                                    "${v.example || v.contextSentence || ''}"
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- 하단 네비게이션 -->
                <div class="pt-2 flex items-center justify-end">
                    <button type="button" onclick="window.ebookEngine.goToStep(2)" class="px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer">
                        <span>2단계: 실감형 e-Book 본문 독해 시작하기</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    }

    
    // ------------------------------------------------------------------------
    // 실감형 2-Page 책장 넘김 리더기 핵심 메서드 (Pagination & Single Page Render)
    // ------------------------------------------------------------------------
    paginateBook(book) {
        if (!book) return [];
        const chapters = book.chapters || book.content?.chapters || [];
        const pages = [];

        // 1페이지: 표지 및 인트로 페이지 (Title & Cover Page)
        pages.push({
            type: 'cover',
            pageNumber: 1,
            chapterNum: '',
            chapterTitle: 'Veritas Book Volume',
            book: book
        });

        // 챕터별 콘텐츠를 논리적 종이 책 페이지 크기로 분할
        chapters.forEach((chap, chapIdx) => {
            let currentBlocks = [];
            let currentWords = 0;
            const cNum = chap.chapterNum || chap.num || (chapIdx + 1);

            // 챕터 헤더 블록
            currentBlocks.push({
                type: 'chapter_header',
                chapterNum: cNum,
                title: chap.title
            });

            (chap.paragraphs || []).forEach(p => {
                if (p.isMedia) {
                    if (currentBlocks.length > 1) {
                        pages.push({
                            type: 'content',
                            chapterNum: chap.chapterNum,
                            chapterTitle: chap.title,
                            blocks: currentBlocks
                        });
                        currentBlocks = [];
                        currentWords = 0;
                    }
                    currentBlocks.push({
                        type: 'media',
                        ...p
                    });
                } else {
                    const wordCount = (p.en || '').split(/\s+/).length;
                    if (currentWords + wordCount > 130 && currentBlocks.length > 0) {
                        pages.push({
                            type: 'content',
                            chapterNum: chap.chapterNum,
                            chapterTitle: chap.title,
                            blocks: currentBlocks
                        });
                        currentBlocks = [];
                        currentWords = 0;
                    }
                    currentBlocks.push({
                        type: 'paragraph',
                        ...p
                    });
                    currentWords += wordCount;
                }
            });

            if (currentBlocks.length > 0) {
                pages.push({
                    type: 'content',
                    chapterNum: chap.chapterNum,
                    chapterTitle: chap.title,
                    blocks: currentBlocks
                });
            }
        });

        // 항상 Reading Synthesis(colophon) 페이지 추가
        pages.push({
            type: 'colophon',
            chapterNum: '',
            chapterTitle: 'Synthesis & Reflection',
            book: book
        });

        // 1-indexed 페이지 번호 부여
        pages.forEach((p, idx) => {
            p.pageNumber = idx + 1;
        });

        return pages;
    }

    flipPage(delta) {
        if (!this.paginatedPages || this.paginatedPages.length === 0) return;
        const totalSpreads = this.readerSpreadMode === 'spread' 
            ? Math.ceil(this.paginatedPages.length / 2) 
            : this.paginatedPages.length;

        const nextIndex = this.currentSpreadIndex + delta;

        if (nextIndex < 0) {
            this.goToStep(1); // 1단계 필수 어휘로 이동
            return;
        }

        if (nextIndex >= totalSpreads) {
            this.goToStep(3); // 3단계 논리 Flow Chart로 이동
            return;
        }

        const stageEl = document.getElementById('ebook-spread-stage');
        if (stageEl) {
            stageEl.classList.remove('animate-page-turn-right', 'animate-page-turn-left');
            void stageEl.offsetWidth;
            stageEl.classList.add(delta > 0 ? 'animate-page-turn-right' : 'animate-page-turn-left');
        }

        this.currentSpreadIndex = nextIndex;
        this.renderStep2Reading();
    }

    jumpToSpread(idx) {
        if (idx < 0 || !this.paginatedPages) return;
        const totalSpreads = this.readerSpreadMode === 'spread' 
            ? Math.ceil(this.paginatedPages.length / 2) 
            : this.paginatedPages.length;
        if (idx >= totalSpreads) return;

        this.currentSpreadIndex = idx;
        this.renderStep2Reading();
    }

    renderSinglePageHtml(page, isLeft) {
        if (!page) {
            return `
                <div class="p-6 md:p-8 flex flex-col justify-center items-center text-center opacity-40">
                    <i data-lucide="book" class="w-12 h-12 text-stone-400 mb-2"></i>
                    <p class="text-xs font-serif italic text-stone-500">End of Volume Spread</p>
                </div>
            `;
        }

        const isDark = this.readerTheme === 'dark';
        const titleColor = isDark ? 'text-amber-100' : 'text-stone-900';
        const bodyColor = isDark ? 'text-stone-200' : 'text-stone-800';
        const subColor = isDark ? 'text-stone-400' : 'text-stone-500';
        const footerBorder = isDark ? 'border-stone-800 text-stone-500' : 'border-stone-200/80 text-stone-400';

        let innerContent = '';

        if (page.type === 'cover') {
            const b = page.book;
            const lvlCfg = window.EBOOK_LEVEL_CONFIG ? window.EBOOK_LEVEL_CONFIG[b.level] : null;
            innerContent = `
                <div class="space-y-4 my-auto">
                    <div class="text-center space-y-2">
                        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold ${lvlCfg ? lvlCfg.badgeClass : 'bg-blue-100 text-blue-900'}">
                            <i data-lucide="award" class="w-3.5 h-3.5"></i>
                            <span>${lvlCfg ? lvlCfg.name : ('Level ' + b.level)} • ${b.ar || ''} • ${b.lexile || ''}</span>
                        </div>
                        <h2 class="font-serif font-black text-xl md:text-2xl ${titleColor} leading-tight">
                            ${b.title}
                        </h2>
                        <p class="text-xs ${subColor} font-sans leading-relaxed">
                            ${b.subTitle || b.subtitle || ''}
                        </p>
                    </div>

                    <div class="my-4 rounded-xl overflow-hidden shadow-md border border-stone-300/60 max-h-56">
                        ${this.renderVeritasCoverHtml(b, 'h-44')}
                    </div>

                    <div class="p-3.5 rounded-xl bg-stone-500/10 border border-stone-300/40 text-xs ${bodyColor} leading-relaxed font-sans">
                        <span class="font-bold text-amber-900 block mb-1">📖 Volume Overview:</span>
                        ${b.summary || (b.primer && b.primer.context) || ''}
                    </div>

                    <div class="text-center pt-2">
                        <span class="text-[11px] font-mono text-stone-500 flex items-center justify-center gap-1">
                            <span>Chapter 1 시작하기</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </span>
                    </div>
                </div>
            `;
        } else if (page.type === 'colophon') {
            const b = page.book;
            innerContent = `
                <div class="space-y-5 my-auto">
                    <div class="text-center pb-2 border-b border-stone-200/80">
                        <span class="text-[10px] font-mono uppercase tracking-widest text-amber-700 font-bold">Veritas Non-Fiction Reader</span>
                        <h3 class="font-serif font-black text-lg ${titleColor}">Reading Synthesis</h3>
                    </div>

                    ${b.highlightQuote ? `
                        <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-300/50 space-y-2">
                            <span class="text-[10px] font-bold text-amber-800 uppercase flex items-center gap-1">
                                <i data-lucide="quote" class="w-3 h-3"></i> Core Takeaway Quote
                            </span>
                            <p class="font-serif italic font-bold text-sm ${titleColor} leading-relaxed">
                                "${b.highlightQuote.en || b.highlightQuote.quote || ''}"
                            </p>
                            <p class="text-xs ${subColor} font-sans">
                                ${b.highlightQuote.ko || b.highlightQuote.translation || ''}
                            </p>
                            ${b.highlightQuote.author ? `
                                <p class="text-[11px] font-mono text-stone-500 pt-0.5">
                                    — ${b.highlightQuote.author}
                                </p>
                            ` : ''}
                        </div>
                    ` : ''}

                    <div class="p-4 rounded-xl bg-blue-500/10 border border-blue-300/50 space-y-2">
                        <h4 class="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                            <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                            <span>본문 독해 완료 (Next Step)</span>
                        </h4>
                        <p class="text-xs ${bodyColor} leading-relaxed font-sans">
                            본문 챕터 전체를 모두 완독하였습니다. 우측 화살표(→)를 누르시거나 아래 버튼을 클릭하여 3단계 논리 Flow Chart 완성으로 이동하세요!
                        </p>
                    </div>

                    <button type="button" onclick="window.ebookEngine.goToStep(3)" class="w-full py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer">
                        <span>3단계: 논리 Flow Chart 완성하기</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            `;
        } else {
            let blocksHtml = '';
            (page.blocks || []).forEach(b => {
                if (b.type === 'chapter_header') {
                    blocksHtml += `
                        <div class="border-b border-stone-300/70 pb-2 mb-3">
                            <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500">
                                ${b.chapterNum ? `Chapter ${b.chapterNum}` : 'Chapter'}
                            </span>
                            <h4 class="font-serif font-black text-lg ${titleColor}">
                                ${b.title}
                            </h4>
                        </div>
                    `;
                } else if (b.type === 'media') {
                    const isExt = b.url && String(b.url).includes('unsplash.com');
                    blocksHtml += `
                        <div class="my-3 rounded-xl overflow-hidden border border-stone-300/80 shadow-xs bg-stone-900/5">
                            ${isExt ? `
                                <div class="w-full h-28 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center gap-3 px-4 text-amber-200">
                                    <span class="text-2xl">🖼️</span>
                                    <span class="font-serif text-xs font-bold text-white/90">${b.alt || 'Veritas Editorial Visual'}</span>
                                </div>
                            ` : `<img src="${b.url}" alt="${b.alt || 'Illustration'}" class="w-full max-h-52 object-cover hover:scale-101 transition-transform duration-300">`}
                            <div class="p-2 bg-stone-100/90 text-stone-600 text-[10px] font-serif italic text-center border-t border-stone-200">
                                ${b.caption}
                            </div>
                        </div>
                    `;
                } else if (b.type === 'paragraph') {
                    const interactiveEn = this.makeWordsClickable(b.en, b.en, b.ko);
                    const formattedChunks = Array.isArray(b.chunks)
                        ? b.chunks.map(c => typeof c === 'string' ? c : (c.en ? `${c.en} (${c.ko || ''})` : '')).filter(Boolean).join(' / ')
                        : '';
                    const chunksHtml = this.showSlash && formattedChunks ? `
                        <div class="text-[11px] font-mono text-stone-500 bg-stone-500/10 px-2 py-0.5 rounded border border-stone-300/40 my-1 leading-relaxed">
                            <span class="font-bold text-stone-700">구문 끊기:</span> ${formattedChunks}
                        </div>
                    ` : '';
                    const koHtml = this.showKorean ? `
                        <p class="text-xs ${subColor} leading-relaxed font-sans pt-0.5">
                            ${b.ko}
                        </p>
                    ` : '';

                    blocksHtml += `
                        <div class="space-y-1 p-1.5 rounded-lg transition-colors hover:bg-stone-500/5" data-paragraph-num="${b.num || 0}">
                            <p class="font-serif leading-relaxed ${bodyColor} selection:bg-amber-200" style="font-size: ${this.fontSize}px;">
                                ${interactiveEn}
                            </p>
                            ${chunksHtml}
                            ${koHtml}
                        </div>
                    `;
                }
            });
            innerContent = `<div class="space-y-3">${blocksHtml}</div>`;
        }

        return `
            <div class="flex flex-col justify-between h-full">
                <!-- 상단 러닝 헤더 -->
                <div class="flex items-center justify-between pb-2 border-b ${footerBorder} text-[10px] font-mono ${subColor} shrink-0 mb-3">
                    <span class="truncate max-w-[200px]">${page.chapterTitle || 'Veritas English'}</span>
                    <span class="tracking-widest uppercase">${isLeft ? 'Left Page' : 'Right Page'}</span>
                </div>

                <!-- 페이지 본문 -->
                <div class="grow flex flex-col justify-center overflow-y-auto pr-1">
                    ${innerContent}
                </div>

                <!-- 하단 러닝 푸터 (페이지 번호) -->
                <div class="pt-2 border-t ${footerBorder} text-center text-[11px] font-mono ${subColor} shrink-0 mt-3 flex items-center justify-between">
                    <span class="text-[10px] text-stone-400">Veritas e-Library</span>
                    <span class="font-bold text-stone-600">— ${page.pageNumber} —</span>
                    <span class="text-[10px] text-stone-400">${page.book?.title ? page.book.title.slice(0, 16) + '...' : ''}</span>
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // STEP 2: 실감형 본문 심층 독해 (Dual-Page Deep Reading)
    // ------------------------------------------------------------------------
    renderStep2Reading() {

        const container = document.getElementById('ebook-step-view-2');
        if (!container || !this.currentBook) return;
        const book = this.currentBook;

        if (!this.paginatedPages || this.paginatedPages.length === 0) {
            this.paginatedPages = this.paginateBook(book);
        }

        const isSpread = this.readerSpreadMode === 'spread';
        const totalSpreads = isSpread ? Math.ceil(this.paginatedPages.length / 2) : this.paginatedPages.length;
        const s = Math.min(Math.max(0, this.currentSpreadIndex), Math.max(0, totalSpreads - 1));
        this.currentSpreadIndex = s;

        let leftPage = null;
        let rightPage = null;

        if (isSpread) {
            leftPage = this.paginatedPages[s * 2];
            rightPage = this.paginatedPages[s * 2 + 1] || null;
        } else {
            leftPage = this.paginatedPages[s];
        }

        const themeStyles = {
            paper: {
                bg: 'bg-white',
                border: 'border-slate-300',
                text: 'text-slate-900',
                spine: 'bg-gradient-to-r from-stone-300 via-stone-100 to-stone-300'
            },
            sepia: {
                bg: 'bg-[#fbf7ee]',
                border: 'border-[#e4d8be]',
                text: 'text-stone-900',
                spine: 'bg-gradient-to-r from-[#d8caa8] via-[#ece2ca] to-[#d8caa8]'
            },
            dark: {
                bg: 'bg-slate-900',
                border: 'border-slate-800',
                text: 'text-stone-100',
                spine: 'bg-gradient-to-r from-slate-950 via-slate-800 to-slate-950'
            }
        };
        const currentThemeStyle = themeStyles[this.readerTheme] || themeStyles.sepia;

        const startPageNum = isSpread ? (s * 2 + 1) : (s + 1);
        const endPageNum = isSpread ? Math.min(s * 2 + 2, this.paginatedPages.length) : (s + 1);
        const progressPct = this.paginatedPages.length > 0 ? Math.round((endPageNum / this.paginatedPages.length) * 100) : 0;

        container.innerHTML = `
            <div class="space-y-4 max-w-6xl mx-auto">
                <!-- 리더기 전용 조작 툴바 및 독서 진행률 인디케이터 -->
                <div class="p-3 rounded-2xl bg-stone-100 border border-stone-300/80 text-xs text-stone-700 space-y-2">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <!-- 오디오북 재생 컨트롤 -->
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.ebookEngine.toggleAudioPlay()" class="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer">
                                <i data-lucide="${this.isPlayingAudio ? 'pause' : 'volume-2'}" class="w-3.5 h-3.5"></i>
                                <span>${this.isPlayingAudio ? '오디오 일시정지' : '원어민 오디오북 재생'}</span>
                            </button>
                            <span class="text-[11px] text-stone-500 font-mono hidden sm:inline">
                                US 원어민 음성
                            </span>
                        </div>

                        <!-- 뷰어 옵션 (양면/단면, 테마, 폰트크기, 구문끊기, 해석) -->
                        <div class="flex items-center gap-2 flex-wrap">
                            <button type="button" onclick="window.ebookEngine.toggleSlash()" class="px-2.5 py-1 rounded-md border text-[11px] font-bold transition-all cursor-pointer ${this.showSlash ? 'bg-blue-100 border-blue-300 text-blue-900' : 'bg-white border-stone-200 text-stone-500'}">
                                직독직해(/) ${this.showSlash ? 'ON' : 'OFF'}
                            </button>

                            <button type="button" onclick="window.ebookEngine.toggleKorean()" class="px-2.5 py-1 rounded-md border text-[11px] font-bold transition-all cursor-pointer ${this.showKorean ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : 'bg-white border-stone-200 text-stone-500'}">
                                해석 ${this.showKorean ? 'ON' : 'OFF'}
                            </button>

                            <button type="button" onclick="window.ebookEngine.toggleSpreadMode()" class="px-2.5 py-1 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-[11px] font-bold text-stone-700 flex items-center gap-1 cursor-pointer" title="양면 펼침 / 단면 스크롤 전환">
                                <i data-lucide="${this.readerSpreadMode === 'spread' ? 'book-open' : 'file-text'}" class="w-3 h-3"></i>
                                <span>${this.readerSpreadMode === 'spread' ? '📖 양면 책 모드' : '📄 단면 집중 모드'}</span>
                            </button>

                            <div class="flex items-center border border-stone-300 rounded-md bg-white overflow-hidden">
                                <button type="button" onclick="window.ebookEngine.changeFontSize(-1)" class="px-2 py-1 text-stone-600 hover:bg-stone-100 font-mono font-bold text-xs" title="글꼴 축소">A-</button>
                                <span class="px-1.5 text-[10px] font-mono text-stone-500">${this.fontSize}px</span>
                                <button type="button" onclick="window.ebookEngine.changeFontSize(1)" class="px-2 py-1 text-stone-600 hover:bg-stone-100 font-mono font-bold text-xs" title="글꼴 확대">A+</button>
                            </div>

                            <div class="flex items-center gap-1">
                                <button type="button" onclick="window.ebookEngine.applyTheme('paper')" class="w-5 h-5 rounded-full bg-white border-2 ${this.readerTheme === 'paper' ? 'border-blue-900 scale-110 shadow-xs' : 'border-stone-300'} cursor-pointer" title="페이퍼 화이트 테마"></button>
                                <button type="button" onclick="window.ebookEngine.applyTheme('sepia')" class="w-5 h-5 rounded-full bg-[#f4ecd8] border-2 ${this.readerTheme === 'sepia' ? 'border-blue-900 scale-110 shadow-xs' : 'border-stone-300'} cursor-pointer" title="세피아 북 테마"></button>
                                <button type="button" onclick="window.ebookEngine.applyTheme('dark')" class="w-5 h-5 rounded-full bg-slate-900 border-2 ${this.readerTheme === 'dark' ? 'border-blue-900 scale-110 shadow-xs' : 'border-stone-300'} cursor-pointer" title="나이트 다크 테마"></button>
                            </div>
                        </div>
                    </div>

                    <!-- 독서 진행률 인디케이터 바 -->
                    <div class="flex items-center gap-3 pt-1 border-t border-stone-200/80">
                        <div class="grow bg-stone-200 rounded-full h-1.5 overflow-hidden">
                            <div class="bg-blue-900 h-full rounded-full transition-all duration-300" style="width: ${progressPct}%;"></div>
                        </div>
                        <span class="text-[11px] font-mono font-bold text-stone-600 shrink-0">
                            Page ${startPageNum}${isSpread && endPageNum !== startPageNum ? ' - ' + endPageNum : ''} / ${this.paginatedPages.length} (${progressPct}%)
                        </span>
                    </div>
                </div>

                <!-- 3D 실감형 책 펼침 스테이지 (Book Spread Stage) -->
                <div class="relative ebook-book-stage py-2 px-5 md:px-7">
                    <!-- 좌측 이전 플로팅 버튼 -->
                    <button type="button" onclick="window.ebookEngine.flipPage(-1)" ${s === 0 ? 'title="2단계: 필수 어휘로 이동"' : 'title="이전 페이지 (키보드 ←)"'} class="absolute -left-1 md:left-0 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-slate-300 shadow-md text-slate-700 hover:text-blue-900 hover:scale-105 active:scale-95 flex items-center justify-center z-20 transition-all cursor-pointer">
                        <i data-lucide="chevron-left" class="w-5 h-5 md:w-6 md:h-6"></i>
                    </button>

                    <!-- 양면 양장본 책 본체 -->
                    <div id="ebook-spread-stage" class="ebook-spread-hardcover ${currentThemeStyle.bg} border ${currentThemeStyle.border} min-h-[560px] flex flex-col md:flex-row transition-all duration-300">
                        ${isSpread ? `
                            <!-- 좌측 페이지 (Left Page) -->
                            <div class="w-full md:w-1/2 p-5 md:p-7 ebook-page-left min-h-[540px] flex flex-col justify-between">
                                ${this.renderSinglePageHtml(leftPage, true)}
                            </div>

                            <!-- 중앙 제본선 (Book Spine / Gutter) -->
                            <div class="hidden md:block ebook-book-spine"></div>

                            <!-- 우측 페이지 (Right Page) -->
                            <div class="w-full md:w-1/2 p-5 md:p-7 ebook-page-right min-h-[540px] flex flex-col justify-between">
                                ${this.renderSinglePageHtml(rightPage, false)}
                            </div>
                        ` : `
                            <!-- 단면 모드 (Single Page) -->
                            <div class="w-full p-6 md:p-8 min-h-[540px] flex flex-col justify-between">
                                ${this.renderSinglePageHtml(leftPage, true)}
                            </div>
                        `}
                    </div>

                    <!-- 우측 다음 플로팅 버튼 -->
                    <button type="button" onclick="window.ebookEngine.flipPage(1)" ${s >= totalSpreads - 1 ? 'title="4단계: 콘셉트 맵으로 이동"' : 'title="다음 페이지 (키보드 →)"'} class="absolute -right-1 md:right-0 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 rounded-full bg-blue-900 border border-blue-950 shadow-md text-white hover:bg-blue-800 hover:scale-105 active:scale-95 flex items-center justify-center z-20 transition-all cursor-pointer">
                        <i data-lucide="chevron-right" class="w-5 h-5 md:w-6 md:h-6"></i>
                    </button>
                </div>

                <!-- 하단 스프레드 점프 네비게이터 & 단계 이동 -->
                <div class="flex items-center justify-between pt-2 flex-wrap gap-2">
                    <button type="button" onclick="window.ebookEngine.goToStep(1)" class="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer">
                        ← 이전: 필수 어휘 15선
                    </button>

                    <!-- 페이지 스프레드 점프 바 -->
                    <div class="flex items-center gap-1.5 overflow-x-auto py-1 max-w-[500px]">
                        ${Array.from({ length: totalSpreads }).map((_, idx) => {
                            const pStart = isSpread ? (idx * 2 + 1) : (idx + 1);
                            const pEnd = isSpread ? Math.min(idx * 2 + 2, this.paginatedPages.length) : (idx + 1);
                            const isCurrent = idx === s;
                            return `
                                <button type="button" onclick="window.ebookEngine.jumpToSpread(${idx})" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${isCurrent ? 'bg-blue-900 text-white shadow-xs' : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200'}">
                                    ${pStart}${isSpread && pEnd !== pStart ? '-' + pEnd : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>

                    <button type="button" onclick="window.ebookEngine.goToStep(3)" class="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer">
                        <span>3단계: 논리 Flow Chart</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    // ------------------------------------------------------------------------
    
    // ------------------------------------------------------------------------
    // STEP 3: 인터랙티브 논리 Flow Chart 계층형 다이어그램 (Hierarchical Tree)
    // ------------------------------------------------------------------------
    renderStep3FlowChart() {
        const container = document.getElementById('ebook-step-view-3');
        if (!container || !this.currentBook) return;
        const book = this.currentBook;
        const fc = book.flowChart || {
            title: book.title + " 논리 Flow Chart",
            executiveSummary: "본문의 핵심 논리 전개를 구조화한 다이어그램입니다.",
            nodes: [],
            wordPool: []
        };
        const tl = fc.treeLayout;

        if (!this.flowChartAnswers) this.flowChartAnswers = {};

        // All 8 blank definitions
        const allBlanks = tl ? [
            ...(tl.branchLeft?.blanks || []),
            ...(tl.branchRight?.blanks || []),
            ...(tl.subTier?.blanks || []),
            ...(tl.parallelPair?.left?.blanks || []),
            ...(tl.parallelPair?.right?.blanks || []),
            ...(tl.conclusion?.blanks || [])
        ] : (fc.nodes || []).map(n => ({ id: 'b' + n.step, word: n.blankWord, hint: n.hint }));

        const totalBlanks = allBlanks.length || 8;
        let correctCount = 0;
        let placedCount = 0;
        allBlanks.forEach(b => {
            const userW = this.flowChartAnswers[b.id];
            if (userW) {
                placedCount++;
                if (userW.toLowerCase() === b.word.toLowerCase()) correctCount++;
            }
        });

        const isChecked = this.flowChartChecked;
        const isAllCorrect = isChecked && correctCount === totalBlanks;

        container.innerHTML = `
            <div class="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
                <!-- 상단 헤더 배너 -->
                <div class="p-5 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-purple-800/60 shadow-md">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-400/20 text-purple-300 border border-purple-400/40">
                                STEP 3 • LOGIC TREE FLOWCHART
                            </span>
                            <span class="text-xs text-purple-200 font-mono">100% 영문 계층형 논리 구조도</span>
                        </div>
                        <h3 class="font-serif font-black text-xl text-white">
                            🗺️ ${fc.title || (book.title + ' - Logic Flow Chart')}
                        </h3>
                        <p class="text-xs text-slate-300 leading-relaxed font-sans">
                            글의 5단계 논리 전개도(주제 ➔ 배경/원인 ➔ 핵심 메커니즘 ➔ 상호 조건-실행 ➔ 최종 결론)를 따라 하단 단어 풀에서 알맞은 키워드를 채워 넣으세요.
                        </p>
                    </div>
                    <div class="shrink-0 flex items-center gap-2.5">
                        <button type="button" onclick="window.ebookEngine.resetFlowChart()" class="px-3.5 py-2.5 rounded-xl border border-purple-400/40 hover:bg-white/10 text-purple-200 font-serif font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer" title="모든 슬롯 초기화">
                            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                            <span>다시 풀기</span>
                        </button>
                        <button type="button" onclick="window.ebookEngine.checkFlowChart()" class="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-serif font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer">
                            <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                            <span>구조 완성 검사</span>
                        </button>
                    </div>
                </div>

                <!-- 검사 결과 피드백 배너 (검사 시 표시) -->
                ${isChecked ? `
                    <div class="p-4 rounded-2xl border-2 flex items-center justify-between gap-3 animate-in fade-in duration-200 ${isAllCorrect ? 'bg-emerald-500/10 border-emerald-500/80 text-emerald-950' : 'bg-amber-500/10 border-amber-500/80 text-amber-950'}">
                        <div class="flex items-center gap-3">
                            <span class="w-9 h-9 rounded-xl flex items-center justify-center font-bold shrink-0 ${isAllCorrect ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}">
                                <i data-lucide="${isAllCorrect ? 'check' : 'alert-circle'}" class="w-5 h-5"></i>
                            </span>
                            <div>
                                <h4 class="font-bold text-sm">
                                    ${isAllCorrect ? '🎉 완벽합니다! 논리 구조 8개 빈칸 전체 정답!' : `📝 8개 중 ${correctCount}개 정답 (오답 ${totalBlanks - correctCount}개)`}
                                </h4>
                                <p class="text-xs text-slate-600">
                                    ${isAllCorrect ? '본문의 논리적 인과관계를 완벽하게 파악하셨습니다. 4단계 실전 문제로 이동하세요.' : '붉은색으로 표시된 빈칸을 클릭하여 비운 뒤, 알맞은 단어를 단어 풀에서 다시 선택하세요.'}
                                </p>
                            </div>
                        </div>
                        <span class="px-3 py-1 rounded-full text-xs font-mono font-bold shrink-0 ${isAllCorrect ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-200 text-amber-900'}">
                            ${correctCount} / ${totalBlanks} 정답
                        </span>
                    </div>
                ` : ''}

                <!-- 계층형 화이트보드 다이어그램 캔버스 (Whiteboard Lecture Tree Canvas - 첨부 이미지 판서 스타일 1:1 완벽 구현) -->
                <div class="p-6 md:p-10 rounded-3xl bg-slate-50 border-2 border-slate-300 shadow-xl text-slate-900 space-y-6 relative overflow-hidden">
                    <!-- 미세 모눈종이 그리드 배경 효과 -->
                    <div class="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none"></div>

                    ${tl ? `
                        <!-- TIER 1: 최상단 메인 토픽 (Red Outline Box - 이미지 상단 [콴자] 1:1 재현) -->
                        <div class="relative z-10 flex flex-col items-center">
                            <div class="px-8 py-3 rounded-lg border-2 border-rose-600 bg-white text-rose-700 shadow-md text-center max-w-md hover:shadow-lg transition-all">
                                <div class="text-[11px] font-mono font-bold tracking-wider text-rose-500 uppercase">
                                    ${fc.root?.badge || 'CORE TOPIC'}
                                </div>
                                <h3 class="font-serif font-black text-lg md:text-xl text-slate-900 tracking-tight">
                                    ${fc.root?.text || book.title}
                                </h3>
                            </div>
                            <!-- 상단에서 아래로 내려오는 메인 연결 수직선 -->
                            <div class="w-1 h-8 bg-slate-800"></div>
                        </div>

                        <!-- TIER 2: 1단계 분기 - [핵심 정의/배경] ─── [핵심 원칙/메커니즘] (이미지 1단 1:1 재현) -->
                        <div class="relative z-10">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch relative">
                                <!-- 좌우 박스를 이어주는 수평 연결선 (PC 화면) -->
                                <div class="hidden md:block absolute top-1/2 left-[48%] right-[48%] h-1 bg-slate-800 -translate-y-1/2 z-0"></div>

                                <!-- 좌측 박스: Context & Catalyst (이미지 왼쪽 정의 박스 대응) -->
                                <div class="relative z-10 p-5 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2.5 flex flex-col justify-between hover:border-blue-600 transition-all">
                                    <div class="space-y-2">
                                        <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
                                            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                                ${tl.branchLeft?.phase || '1. CONTEXT & CATALYST'}
                                            </span>
                                            <span class="text-[11px] font-mono text-slate-500 font-semibold">${tl.branchLeft?.titleEn || 'Context / Origin'}</span>
                                        </div>
                                        <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans pt-1 font-medium">
                                            ${this.renderMaskedTextWithSlots(tl.branchLeft?.maskedText, tl.branchLeft?.blanks)}
                                        </div>
                                    </div>
                                    <div class="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] text-slate-500 font-mono">
                                        ${(tl.branchLeft?.blanks || []).map(b => `<span title="${b.hint}" class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${b.id.toUpperCase()}: ${b.hint}</span>`).join('')}
                                    </div>
                                </div>

                                <!-- 우측 박스: Principles & Logic (이미지 오른쪽 원칙 박스 대응) -->
                                <div id="flowchart-right-box" class="relative z-10 p-5 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2.5 flex flex-col justify-between hover:border-purple-600 transition-all">
                                    <div class="space-y-2">
                                        <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
                                            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                                ${tl.branchRight?.phase || '2. CORE MECHANISMS'}
                                            </span>
                                            <span class="text-[11px] font-mono text-slate-500 font-semibold">${tl.branchRight?.titleEn || 'Core Principles'}</span>
                                        </div>
                                        <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans pt-1 font-medium">
                                            ${this.renderMaskedTextWithSlots(tl.branchRight?.maskedText, tl.branchRight?.blanks)}
                                        </div>
                                    </div>
                                    <div class="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] text-slate-500 font-mono">
                                        ${(tl.branchRight?.blanks || []).map(b => `<span title="${b.hint}" class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${b.id.toUpperCase()}: ${b.hint}</span>`).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 우측 박스 아래에서 하부로 연결되는 수직선 (이미지 속 직각 꺾임 선) -->
                        <div class="relative z-10 flex justify-center md:justify-end md:pr-1/4">
                            <div class="w-1 h-7 bg-slate-800"></div>
                        </div>

                        <!-- TIER 3: 세부 항목 목록 와이드 박스 (이미지 [통합, 선택, 책임, 협동...] 넓은 박스 1:1 재현) -->
                        <div class="relative z-10 p-5 md:p-6 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2.5 hover:border-indigo-600 transition-all">
                            <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
                                <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    ${tl.subTier?.phase || '3. SYSTEM DYNAMICS & MANIFESTATION'}
                                </span>
                                <span class="text-[11px] font-mono text-slate-500 font-semibold">${tl.subTier?.titleEn || 'Operational Dynamics'}</span>
                            </div>
                            <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans font-medium">
                                ${this.renderMaskedTextWithSlots(tl.subTier?.maskedText, tl.subTier?.blanks)}
                            </div>
                            <div class="pt-1.5 border-t border-slate-100 flex flex-wrap gap-2 text-[11px] text-slate-500 font-mono">
                                ${(tl.subTier?.blanks || []).map(b => `<span class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${b.id.toUpperCase()}: ${b.hint}</span>`).join('')}
                            </div>
                        </div>

                        <!-- 중앙 수직 연결선 -->
                        <div class="relative z-10 flex justify-center">
                            <div class="w-1 h-7 bg-slate-800"></div>
                        </div>

                        <!-- TIER 4: [조건] ─── [준비/실행] 병렬 박스 쌍 (이미지 [콴자 기간] ── [촛불 7개 준비] 1:1 재현) -->
                        <div class="relative z-10 flex flex-col sm:flex-row items-stretch justify-center gap-4 sm:gap-6 relative">
                            <!-- 좌측 조건 박스 -->
                            <div class="w-full sm:w-1/2 p-5 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2 hover:border-amber-600 transition-all flex flex-col justify-between">
                                <div>
                                    <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
                                        <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                            ${tl.parallelPair?.left?.phase || 'KEY PREMISE & SETTING'}
                                        </span>
                                        <span class="text-[11px] font-mono text-slate-500 font-semibold">Premise / Frame</span>
                                    </div>
                                    <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans font-medium">
                                        ${this.renderMaskedTextWithSlots(tl.parallelPair?.left?.maskedText, tl.parallelPair?.left?.blanks)}
                                    </div>
                                </div>
                                <div class="pt-1.5 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                                    <span class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${tl.parallelPair?.left?.blanks?.[0]?.id.toUpperCase()}: ${tl.parallelPair?.left?.blanks?.[0]?.hint || ''}</span>
                                </div>
                            </div>

                            <!-- 수평 연결 브릿지 (가로선) -->
                            <div class="hidden sm:flex items-center justify-center -mx-3 z-20">
                                <div class="w-6 h-1 bg-slate-800"></div>
                            </div>

                            <!-- 우측 실행/작용 박스 -->
                            <div class="w-full sm:w-1/2 p-5 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2 hover:border-emerald-600 transition-all flex flex-col justify-between">
                                <div>
                                    <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
                                        <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                            ${tl.parallelPair?.right?.phase || 'OPERATIONAL ACTION'}
                                        </span>
                                        <span class="text-[11px] font-mono text-slate-500 font-semibold">Action / Protocol</span>
                                    </div>
                                    <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans font-medium">
                                        ${this.renderMaskedTextWithSlots(tl.parallelPair?.right?.maskedText, tl.parallelPair?.right?.blanks)}
                                    </div>
                                </div>
                                <div class="pt-1.5 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                                    <span class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${tl.parallelPair?.right?.blanks?.[0]?.id.toUpperCase()}: ${tl.parallelPair?.right?.blanks?.[0]?.hint || ''}</span>
                                </div>
                            </div>
                        </div>

                        <!-- 중앙 수직 연결선 -->
                        <div class="relative z-10 flex justify-center">
                            <div class="w-1 h-7 bg-slate-800"></div>
                        </div>

                        <!-- TIER 5: 최종 실천 행동 / 종합 결론 와이드 박스 (이미지 맨 하단 와이드 박스 1:1 재현) -->
                        <div class="relative z-10 w-full p-5 md:p-6 rounded-xl border-2 border-slate-800 bg-white shadow-md space-y-2.5 hover:border-teal-600 transition-all">
                            <div class="flex items-center justify-between flex-wrap gap-2 border-b border-slate-200 pb-1.5">
                                <div class="flex items-center gap-2">
                                    <span class="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-teal-50 text-teal-800 border border-teal-200">
                                        ${tl.conclusion?.phase || '4. ULTIMATE SYNTHESIS & OUTCOME'}
                                    </span>
                                    <span class="text-xs font-serif font-black text-slate-900">
                                        ${tl.conclusion?.titleEn || 'Enduring Significance'}
                                    </span>
                                </div>
                                <span class="text-[11px] font-mono text-slate-500 font-semibold">Final Conclusion</span>
                            </div>
                            <div class="text-sm md:text-base text-slate-850 leading-relaxed font-sans font-medium">
                                ${this.renderMaskedTextWithSlots(tl.conclusion?.maskedText, tl.conclusion?.blanks)}
                            </div>
                            <div class="pt-1.5 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                                <span class="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">💡 ${tl.conclusion?.blanks?.[0]?.id.toUpperCase()}: ${tl.conclusion?.blanks?.[0]?.hint || ''}</span>
                            </div>
                        </div>
                    ` : `
                        <!-- 레거시 노드 폴백 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${(fc.nodes || []).map(node => `
                                <div class="p-4 rounded-xl border-2 border-slate-800 bg-white text-slate-900 space-y-2 shadow-sm">
                                    <div class="text-xs font-bold text-purple-700">${node.step}. ${node.phase}</div>
                                    <h4 class="font-bold text-slate-900 text-sm">${node.title}</h4>
                                    <div class="text-xs text-slate-700">${node.maskedText}</div>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>

                <!-- 하단 단어 풀 트레이 (Word Bank Pool) -->
                <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <div class="flex items-center gap-2">
                            <span class="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 font-bold flex items-center justify-center">
                                <i data-lucide="layers" class="w-4 h-4"></i>
                            </span>
                            <span class="font-serif font-bold text-sm text-slate-900">
                                Word Bank Pool (단어 풀 12선)
                            </span>
                            <span class="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-mono text-[11px] font-bold border border-purple-200">
                                ${placedCount} / ${totalBlanks} 슬롯 채움
                            </span>
                        </div>
                        <span class="text-xs text-purple-800 font-medium">
                            ${this.activeBlankId ? `👉 선택된 슬롯 [${this.activeBlankId.toUpperCase()}]에 단어를 배치합니다` : '💡 단어를 클릭하면 첫 번째 빈 슬롯에 자동 채워집니다 (슬롯 클릭 시 선택/삭제)'}
                        </span>
                    </div>

                    <!-- 12개 단어 칩 -->
                    <div class="flex items-center gap-2.5 flex-wrap pt-1">
                        ${(fc.wordPool || []).map(word => {
                            const isUsed = Object.values(this.flowChartAnswers).some(w => w && w.toLowerCase() === word.toLowerCase());
                            return `
                                <button type="button" onclick="window.ebookEngine.placeWordIntoNextSlot('${word}')" class="px-4 py-2 rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer ${isUsed ? 'bg-slate-100 text-slate-400 border-slate-200 line-through opacity-50 cursor-not-allowed' : 'bg-white hover:bg-purple-50 text-purple-900 border-purple-200 shadow-2xs hover:scale-105 active:scale-95 hover:border-purple-400'}">
                                    ${word}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>

                <!-- Executive Summary 박스 -->
                <div class="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-1.5">
                    <div class="flex items-center gap-2 text-purple-900 font-bold text-xs">
                        <i data-lucide="sparkles" class="w-4 h-4 text-purple-700"></i>
                        <span>Executive Summary (논리적 핵심 결론 요약)</span>
                    </div>
                    <p class="text-xs md:text-sm font-serif italic text-purple-950 leading-relaxed">
                        "${fc.executiveSummary}"
                    </p>
                </div>

                <!-- 하단 네비게이션 -->
                <div class="pt-2 flex items-center justify-between">
                    <button type="button" onclick="window.ebookEngine.goToStep(2)" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                        ← 이전: 실감형 본문 독해
                    </button>
                    <button type="button" onclick="window.ebookEngine.goToStep(4)" class="px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer">
                        <span>4단계: 수능·내신 실전 10제 풀기</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;

        if (window.lucide) window.lucide.createIcons();
    }

    renderMaskedTextWithSlots(maskedText, blanks) {
        if (!maskedText) return '';
        let rendered = maskedText;
        (blanks || []).forEach(blank => {
            const userWord = this.flowChartAnswers ? this.flowChartAnswers[blank.id] : null;
            const isChecked = this.flowChartChecked;
            const isCorrect = userWord && userWord.toLowerCase() === blank.word.toLowerCase();
            const isActive = this.activeBlankId === blank.id;

            let slotClass = 'bg-slate-100 border-dashed border-2 border-slate-400 text-slate-600 hover:border-purple-600 hover:bg-purple-50';
            if (isActive) {
                slotClass = 'bg-amber-100 border-2 border-amber-500 text-amber-900 ring-2 ring-amber-400/50 shadow-sm';
            }
            if (userWord) {
                if (isChecked) {
                    slotClass = isCorrect
                        ? 'bg-emerald-100 border-2 border-emerald-600 text-emerald-900 font-bold shadow-sm'
                        : 'bg-rose-100 border-2 border-rose-600 text-rose-900 font-bold shadow-sm';
                } else {
                    slotClass = 'bg-purple-100 border-2 border-purple-600 text-purple-900 font-bold shadow-sm';
                }
            }

            const slotHtml = `
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border-2 font-mono font-bold text-xs transition-all cursor-pointer ${slotClass}" onclick="window.ebookEngine.handleBlankSlotClick('${blank.id}', event)" title="${blank.hint || '클릭하여 선택/삭제'}">
                    <span>${userWord || `[ ${blank.id.toUpperCase()} ]`}</span>
                    ${userWord ? '<i data-lucide="x" class="w-3 h-3 text-slate-400 hover:text-white transition-colors"></i>' : ''}
                </span>
            `;

            rendered = rendered.replace('[ ? ]', slotHtml);
        });
        return rendered;
    }

    handleBlankSlotClick(blankId, event) {
        if (event) event.stopPropagation();
        if (!this.flowChartAnswers) this.flowChartAnswers = {};
        if (this.flowChartAnswers[blankId]) {
            delete this.flowChartAnswers[blankId];
            this.activeBlankId = blankId;
        } else {
            this.activeBlankId = blankId;
        }
        this.renderStep3FlowChart();
    }

    placeWordIntoNextSlot(word) {
        if (!this.flowChartAnswers) this.flowChartAnswers = {};
        const fc = this.currentBook?.flowChart;
        if (!fc) return;

        const allBlankIds = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'];

        // If activeBlankId is selected and empty, fill it
        let targetId = null;
        if (this.activeBlankId && !this.flowChartAnswers[this.activeBlankId]) {
            targetId = this.activeBlankId;
        } else {
            // Find first empty slot
            for (let id of allBlankIds) {
                if (!this.flowChartAnswers[id]) {
                    targetId = id;
                    break;
                }
            }
        }

        if (targetId) {
            this.flowChartAnswers[targetId] = word;
            // Set next unfilled blank as active
            const nextEmpty = allBlankIds.find(id => !this.flowChartAnswers[id]);
            this.activeBlankId = nextEmpty || null;
            this.renderStep3FlowChart();
        }
    }

    clearFlowSlot(blankId) {
        if (this.flowChartAnswers && this.flowChartAnswers[blankId]) {
            delete this.flowChartAnswers[blankId];
            this.activeBlankId = blankId;
            this.renderStep3FlowChart();
        }
    }

    checkFlowChart() {
        this.flowChartChecked = true;
        this.renderStep3FlowChart();
    }

    resetFlowChart() {
        this.flowChartAnswers = {};
        this.flowChartChecked = false;
        this.activeBlankId = null;
        this.renderStep3FlowChart();
    }

    // ------------------------------------------------------------------------
    // STEP 4: 수능·내신형 객관식 실전 10제 (Quizzes 10)
    // ------------------------------------------------------------------------
    renderStep4Quizzes() {
        const container = document.getElementById('ebook-step-view-4');
        if (!container || !this.currentBook) return;
        const quizzes = this.currentBook.quizzes || [];

        if (!this.userQuizAnswers) this.userQuizAnswers = {};

        container.innerHTML = `
            <div class="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
                <!-- 상단 헤더 & OMR 네비게이터 -->
                <div class="p-5 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-indigo-800/60 shadow-md">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-400/20 text-indigo-300 border border-indigo-400/40">
                                STEP 4 • COMPREHENSIVE EXAM
                            </span>
                            <span class="text-xs text-indigo-200 font-mono">수능 10대 핵심 평가 유형</span>
                        </div>
                        <h3 class="font-serif font-black text-xl text-white">
                            🧠 수능·내신형 실전 10제
                        </h3>
                        <p class="text-xs text-slate-300 leading-relaxed font-sans">
                            대의 파악, 세부 일치, 빈칸 추론, 어법, 문맥 어휘 등 실전 평가 유형을 정밀 검증합니다.
                        </p>
                    </div>
                    <span class="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-mono font-bold border border-indigo-400/30 shrink-0">
                        총 ${quizzes.length}문항 완비
                    </span>
                </div>

                <!-- OMR 네비게이터 번호 바 -->
                <div class="flex items-center gap-1.5 p-2 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar border border-slate-200/80">
                    <span class="text-[11px] font-bold text-slate-500 font-mono mr-1 shrink-0">문항:</span>
                    ${quizzes.map((q, idx) => {
                        const isAnswered = this.userQuizAnswers[q.id] !== undefined;
                        const isCorrect = isAnswered && (this.userQuizAnswers[q.id] === q.answer);
                        let numClass = 'bg-white text-slate-700 border-slate-200';
                        if (isAnswered) {
                            numClass = isCorrect ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-600';
                        }
                        return `
                            <a href="#quiz-card-${q.id}" class="w-7 h-7 rounded-lg border font-mono font-bold text-xs flex items-center justify-center shrink-0 transition-all ${numClass}">
                                ${idx + 1}
                            </a>
                        `;
                    }).join('')}
                </div>

                <!-- 10개 문항 카드 리스트 (와이드 2열 그리드) -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    ${quizzes.map((q, idx) => {
                        const userAns = this.userQuizAnswers[q.id];
                        const isSubmitted = userAns !== undefined;
                        const isCorrect = userAns === q.answer;

                        return `
                            <div id="quiz-card-${q.id}" class="p-5 rounded-2xl bg-white border ${isSubmitted ? (isCorrect ? 'border-emerald-300 bg-emerald-50/20' : 'border-rose-300 bg-rose-50/20') : 'border-slate-200'} shadow-2xs space-y-3 transition-all">
                                <div class="flex items-center justify-between">
                                    <span class="px-2.5 py-0.5 rounded text-[10px] font-bold font-mono ${isSubmitted ? (isCorrect ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900') : 'bg-slate-100 text-slate-700'}">
                                        ${q.label || (`Q${idx + 1} • ` + q.type.replace('_', ' '))}
                                    </span>
                                    ${isSubmitted ? `
                                        <span class="text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-rose-600'}">
                                            ${isCorrect ? '✓ 정답입니다!' : '✕ 오답 (해설 확인)'}
                                        </span>
                                    ` : ''}
                                </div>

                                <p class="font-serif font-bold text-sm text-slate-900 leading-snug">
                                    ${q.question}
                                </p>

                                <!-- 4지선다 보기 -->
                                <div class="space-y-2 pt-1">
                                    ${q.options.map((opt, optIdx) => {
                                        let btnClass = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/50';
                                        if (isSubmitted) {
                                            if (optIdx === q.answer) {
                                                btnClass = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                                            } else if (optIdx === userAns) {
                                                btnClass = 'bg-rose-100 border-rose-400 text-rose-950 font-bold';
                                            } else {
                                                btnClass = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                                            }
                                        }

                                        return `
                                            <button type="button" onclick="window.ebookEngine.answerQuiz(${q.id}, ${optIdx})" class="w-full p-3 rounded-xl border text-left text-xs transition-all flex items-start gap-2.5 cursor-pointer ${btnClass}" ${isSubmitted ? 'disabled' : ''}>
                                                <span class="w-5 h-5 rounded-full border border-current font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                                                    ${['A', 'B', 'C', 'D'][optIdx]}
                                                </span>
                                                <span class="leading-relaxed flex-1">${opt}</span>
                                            </button>
                                        `;
                                    }).join('')}
                                </div>

                                <!-- 상세 해설 박스 -->
                                ${isSubmitted ? `
                                    <div class="mt-3 p-3.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs text-slate-700 space-y-1 animate-in fade-in duration-150">
                                        <span class="font-bold text-blue-900 block">💡 상세 해설:</span>
                                        <p class="leading-relaxed font-sans">${q.explanation}</p>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- 하단 네비게이션 -->
                <div class="pt-2 flex items-center justify-between">
                    <button type="button" onclick="window.ebookEngine.goToStep(3)" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                        ← 이전: Flow Chart
                    </button>
                    <button type="button" onclick="window.ebookEngine.goToStep(5)" class="px-6 py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-serif font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer">
                        <span>5단계: 주관식·서술형 클리닉 풀기</span>
                        <i data-lucide="arrow-right" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    }

    answerQuiz(qId, optIdx) {
        if (!this.userQuizAnswers) this.userQuizAnswers = {};
        this.userQuizAnswers[qId] = optIdx;
        this.renderStep4Quizzes();
    }

    // ------------------------------------------------------------------------
    // STEP 5: 심층 주관식 & 서술형 영작 & 요약문 작성 클리닉 (Writing Studio)
    // ------------------------------------------------------------------------
    renderStep5Writing() {
        const container = document.getElementById('ebook-step-view-5');
        if (!container || !this.currentBook) return;
        const book = this.currentBook;
        const studio = book.writingStudio || { questions: [] };

        if (!this.writingAnswers) this.writingAnswers = {};

        container.innerHTML = `
            <div class="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
                <!-- 상단 헤더 -->
                <div class="p-5 rounded-2xl bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-emerald-800/60 shadow-md">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                                STEP 5 • SUBJECTIVE & WRITING CLINIC
                            </span>
                            <span class="text-xs text-emerald-200 font-mono">주관식 2 + 서술형 2 + 요약문 1</span>
                        </div>
                        <h3 class="font-serif font-black text-xl text-white">
                            ✍️ 심층 주관식 & 서술형 영작 클리닉
                        </h3>
                        <p class="text-xs text-slate-300 leading-relaxed font-sans">
                            본문의 핵심 내용을 토대로 고난도 주관식 단답 퀴즈와 내신 서술형 조건부 영작을 완성하세요.
                        </p>
                    </div>
                </div>

                <!-- 5문항 렌더링 -->
                <div class="space-y-6">
                    ${(studio.questions || []).map((q, idx) => {
                        const ansData = this.writingAnswers[q.id] || {};
                        const isSubmitted = ansData.submitted;

                        return `
                            <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                                <div class="flex items-center justify-between pb-2 border-b border-slate-100">
                                    <span class="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-50 text-teal-900 border border-teal-200">
                                        ${q.part}
                                    </span>
                                    ${isSubmitted ? `
                                        <span class="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                            <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> 채점 완료
                                        </span>
                                    ` : ''}
                                </div>

                                <div class="space-y-1.5">
                                    <p class="font-serif font-bold text-sm text-slate-900 leading-snug whitespace-pre-line">
                                        ${q.prompt}
                                    </p>
                                    ${q.koreanGuide ? `
                                        <p class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-sans leading-relaxed">
                                            💡 ${q.koreanGuide}
                                        </p>
                                    ` : ''}
                                </div>

                                <!-- 조건 목록 (서술형/요약문인 경우) -->
                                ${q.conditions ? `
                                    <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                                        <span class="font-bold flex items-center gap-1"><i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-600"></i> 필수 충족 조건:</span>
                                        <ul class="list-disc list-inside space-y-0.5 text-[11px] text-amber-800 font-sans">
                                            ${q.conditions.map(c => `<li>${c}</li>`).join('')}
                                        </ul>
                                    </div>
                                ` : ''}

                                <!-- 입력 필드 -->
                                <div class="space-y-2">
                                    ${q.type === 'CONDITION_WRITING' ? `
                                        <textarea id="writing-input-${q.id}" rows="3" placeholder="조건에 맞추어 영문장을 작성하세요..." class="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-serif leading-relaxed outline-none focus:border-teal-700 focus:bg-white transition-all" ${isSubmitted ? 'readonly' : ''}>${ansData.text || ''}</textarea>
                                    ` : `
                                        <input type="text" id="writing-input-${q.id}" placeholder="정답 영문 단어/어구를 입력하세요..." value="${ansData.text || ''}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono outline-none focus:border-teal-700 focus:bg-white transition-all" ${isSubmitted ? 'readonly' : ''}>
                                    `}

                                    ${!isSubmitted ? `
                                        <div class="flex justify-end">
                                            <button type="button" onclick="window.ebookEngine.submitWritingAnswer('${q.id}', '${q.type}')" class="px-4 py-2 rounded-xl bg-teal-800 hover:bg-teal-700 text-white font-serif font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer">
                                                <span>답안 제출 & 모범 답안 비교</span>
                                                <i data-lucide="send" class="w-3.5 h-3.5"></i>
                                            </button>
                                        </div>
                                    ` : ''}
                                </div>

                                <!-- 모범 답안 & 문법 해설 (제출 후 노출) -->
                                ${isSubmitted ? `
                                    <div class="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-2 animate-in fade-in duration-200">
                                        <div class="flex items-center gap-1.5 font-bold text-emerald-900">
                                            <i data-lucide="check" class="w-4 h-4 text-emerald-600"></i>
                                            <span>모범 답안 (Model Answer):</span>
                                        </div>
                                        <p class="font-serif font-bold text-sm text-emerald-950 bg-white p-2.5 rounded-lg border border-emerald-100">
                                            "${q.modelAnswer || (q.acceptedAnswers ? q.acceptedAnswers.join(' / ') : '')}"
                                        </p>
                                        ${q.grammarPoints ? `
                                            <div class="text-[11px] text-emerald-800 leading-relaxed font-sans pt-1">
                                                <span class="font-bold">🔍 핵심 문법 체크포인트:</span> ${q.grammarPoints}
                                            </div>
                                        ` : ''}
                                        ${q.explanation ? `
                                            <div class="text-[11px] text-emerald-800 leading-relaxed font-sans pt-1">
                                                <span class="font-bold">💡 정답 해설:</span> ${q.explanation}
                                            </div>
                                        ` : ''}
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- 최종 완독 인증 카드 -->
                <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-900 text-white shadow-xl space-y-4 text-center">
                    <div class="w-12 h-12 rounded-full bg-emerald-500/30 border border-emerald-400 text-emerald-300 mx-auto flex items-center justify-center">
                        <i data-lucide="award" class="w-6 h-6"></i>
                    </div>
                    <div class="space-y-1">
                        <h4 class="font-serif font-black text-xl">
                            축하합니다! 5단계 독해·작문 과정을 완수하셨습니다.
                        </h4>
                        <p class="text-xs text-emerald-200/90 max-w-md mx-auto">
                            완독 인증 버튼을 누르면 나의 독서 통계에 완독 기록이 안전하게 저장되고 학습 배지가 부여됩니다.
                        </p>
                    </div>
                    <div>
                        <button type="button" onclick="window.ebookEngine.completeBook('${book.id}')" class="px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-serif font-black text-sm shadow-lg transition-transform active:scale-95 cursor-pointer">
                            🏆 이 도서 완독 인증하고 기록 저장하기
                        </button>
                    </div>
                </div>

                <!-- 하단 네비게이션 -->
                <div class="pt-2 flex items-center justify-between">
                    <button type="button" onclick="window.ebookEngine.goToStep(4)" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer">
                        ← 이전: 수능 객관식 10제
                    </button>
                    <button type="button" onclick="window.ebookEngine.closeReader()" class="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                        리더기 닫고 서재로
                    </button>
                </div>
            </div>
        `;
    }

    submitWritingAnswer(qId, type) {
        const inputEl = document.getElementById(`writing-input-${qId}`);
        if (!inputEl) return;
        const text = inputEl.value.trim();
        if (!this.writingAnswers) this.writingAnswers = {};
        this.writingAnswers[qId] = {
            text: text,
            submitted: true
        };
        this.renderStep5Writing();
    }

    completeBook(bookId) {
        this.readingProgress[bookId] = {
            completed: true,
            completedAt: Date.now()
        };
        this.saveProgress();

        // 학습 이력(History) 자동 기록
        if (window.storage && typeof window.storage.recordHistoryLog === 'function') {
            const seriesTitle = this.currentBook?.seriesTitle || '원서';
            const bookTitle = this.currentBook?.title || bookId;
            const levelStr = this.currentBook?.level || 'e-Book';
            window.storage.recordHistoryLog({
                type: 'ebook',
                title: `e-Book 원서 독해: [${seriesTitle}] ${bookTitle}`,
                detail: `${levelStr} 원서 5단계 완독 파이프라인 정복 완료`,
                score: 100,
                total: 100,
                accuracy: 100,
                actionTab: 'ebook'
            });
        }

        // 업적 시스템 연동 (있는 경우)
        if (window.achievements && typeof window.achievements.checkBadgeProgress === 'function') {
            window.achievements.checkBadgeProgress();
        }

        alert(`🎉 축하합니다!\n\n'${this.currentBook.title}' 도서를 성공적으로 완독하셨습니다.\n독서 기록이 저장되었습니다.`);
        this.renderStep6QuotesAndCredits();
        this.renderLibrary();
    }

    // ------------------------------------------------------------------------
    // 유틸리티: 단어 클릭 인스펙터 연동 & 테마 제어
    // ------------------------------------------------------------------------
    makeWordsClickable(text, fullSentenceEn = '', fullSentenceKo = '') {
        if (!text) return '';
        const safeEn = (fullSentenceEn || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
        const safeKo = (fullSentenceKo || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
        // 단어 단위로 쪼개어 span으로 감싸기
        const tokens = text.split(/(\s+|[.,!?;:"'()\[\]{}]+)/);
        return tokens.map(token => {
            const clean = token.replace(/[^a-zA-Z'-]/g, '').trim();
            if (clean && clean.length > 1) {
                const safeWord = clean.replace(/'/g, "\\'");
                return `<span class="cursor-pointer hover:text-blue-600 hover:underline transition-colors active:scale-95" onclick="event.stopPropagation(); window.readingEngine && window.readingEngine.openWordInspector('${safeWord}', '${safeEn}', '${safeKo}')">${token}</span>`;
            }
            return token;
        }).join('');
    }

    applyTheme(theme) {
        this.readerTheme = theme;
        const box = document.getElementById('ebook-reader-content-scroll');
        if (!box) return;

        box.classList.remove('bg-white', 'text-slate-900', 'bg-[#fbf0d9]', 'text-[#433422]', 'bg-slate-900', 'text-slate-100');

        if (theme === 'paper') {
            box.classList.add('bg-white', 'text-slate-900');
        } else if (theme === 'dark') {
            box.classList.add('bg-slate-900', 'text-slate-100');
        } else {
            // sepia
            box.classList.add('bg-[#fbf0d9]', 'text-[#433422]');
        }
    }

    toggleSpreadMode() {
        this.readerSpreadMode = (this.readerSpreadMode === 'spread') ? 'single' : 'spread';
        if (this.currentStep === 2) {
            this.renderStep2Reading();
        }
    }

    changeFontSize(delta) {
        this.fontSize = Math.max(14, Math.min(26, this.fontSize + delta));
        if (this.currentStep === 2) {
            this.renderStep2Reading();
        }
    }

    toggleSlash() {
        this.showSlash = !this.showSlash;
        if (this.currentStep === 2) {
            this.renderStep2Reading();
        }
    }

    toggleKorean() {
        this.showKorean = !this.showKorean;
        if (this.currentStep === 2) {
            this.renderStep2Reading();
        }
    }

    // ------------------------------------------------------------------------
    // 오디오북 재생 제어 (문단별 순차 TTS)
    // ------------------------------------------------------------------------
    toggleAudioPlay() {
        if (this.isPlayingAudio) {
            this.stopAudio();
        } else {
            this.startAudio();
        }
    }

    startAudio() {
        if (!this.currentBook || !window.tts) return;
        const chapters = this.currentBook.content?.chapters || [];
        const allTextParagraphs = [];
        chapters.forEach(c => {
            c.paragraphs.forEach(p => {
                if (!p.isMedia && p.en) {
                    allTextParagraphs.push(p);
                }
            });
        });

        if (allTextParagraphs.length === 0) return;

        this.isPlayingAudio = true;
        this.playParagraphAudioRecursive(allTextParagraphs, this.currentAudioParagraphIndex);
        if (this.currentStep === 2) this.renderStep2Reading();
    }

    playParagraphAudioRecursive(paragraphs, index) {
        if (!this.isPlayingAudio || index >= paragraphs.length) {
            this.stopAudio();
            return;
        }

        this.currentAudioParagraphIndex = index;
        const p = paragraphs[index];

        // 문단 하이라이트
        document.querySelectorAll('[data-paragraph-num]').forEach(el => {
            el.classList.remove('ring-2', 'ring-blue-500', 'bg-blue-50/40');
        });
        const currentEl = document.querySelector(`[data-paragraph-num="${p.num}"]`);
        if (currentEl) {
            currentEl.classList.add('ring-2', 'ring-blue-500', 'bg-blue-50/40');
            currentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        if (window.tts) {
            window.tts.speak(p.en, 'en-US');
            // 대략적인 소요 시간 계산 후 다음 문단 (1초당 약 2.5단어)
            const wordCount = p.en.split(/\s+/).length;
            const durationMs = Math.max(3000, (wordCount / 2.5) * 1000);

            this.audioTimeout = setTimeout(() => {
                this.playParagraphAudioRecursive(paragraphs, index + 1);
            }, durationMs);
        }
    }

    stopAudio() {
        this.isPlayingAudio = false;
        if (this.audioTimeout) {
            clearTimeout(this.audioTimeout);
            this.audioTimeout = null;
        }
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        document.querySelectorAll('[data-paragraph-num]').forEach(el => {
            el.classList.remove('ring-2', 'ring-blue-500', 'bg-blue-50/40');
        });
        if (this.currentStep === 2) this.renderStep2Reading();
    }
}

// 인스턴스 등록
window.ebookEngine = new EBookEngine();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (window.ebookEngine) window.ebookEngine.init();
    });
} else {
    setTimeout(() => {
        if (window.ebookEngine) window.ebookEngine.init();
    }, 100);
}
