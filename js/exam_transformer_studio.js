/**
 * Veritas English - 고교 내신 킬러 지문 변형 포인트 스캐너 & 역출제 스튜디오
 * (Exam Transformer Scanner & Reverse-Test Studio)
 * 지문 속 4대 변형 포인트(① 지칭추론 ② 반의어/어휘함정 ③ 연결사/삽입 ④ 서술형 구문)를
 * 4색 형광펜으로 스캔하고, 학생이 출제자가 되어 변형 포인트를 맞히는 역출제 모드를 제공합니다.
 */
(function (global) {
    class ExamTransformerStudio {
        constructor() {
            this.currentText = '';
            this.currentTitle = '';
            this.points = []; // [{ word, type, label, tip, colorClass }]
            this.userGuesses = new Set();
            this.revealed = false;

            this.PRONOUNS = new Set(['it', 'its', 'they', 'them', 'their', 'this', 'that', 'these', 'those', 'which', 'who', 'whose']);
            this.CONNECTORS = new Set(['however', 'therefore', 'moreover', 'furthermore', 'nevertheless', 'instead', 'consequently', 'meanwhile', 'although', 'despite', 'whereas', 'thus', 'hence']);
            this.ANTONYM_TRAPS = {
                increase: 'decrease', decrease: 'increase',
                allow: 'prevent', prevent: 'allow',
                encourage: 'discourage', discourage: 'encourage',
                accept: 'reject', reject: 'accept',
                positive: 'negative', negative: 'positive',
                beneficial: 'harmful', harmful: 'beneficial',
                essential: 'trivial', temporary: 'permanent',
                permanent: 'temporary', visible: 'invisible',
                explicit: 'implicit', abundant: 'scarce',
                scarce: 'abundant', accelerate: 'slow',
                strengthen: 'weaken', weaken: 'strengthen'
            };
            this.SYNTAX_CUES = new Set(['having', 'being', 'surrounded', 'considered', 'knowing', 'not', 'never', 'only', 'seldom', 'hardly', 'unless', 'provided', 'whether']);
        }

        getDefaultPassages() {
            const list = (typeof READING_PASSAGES !== 'undefined' && Array.isArray(READING_PASSAGES)) ? READING_PASSAGES : [];
            const high = list.filter(p => /고|수능|H1|H2|CSAT/i.test(String(p.grade || p.unitId || '')));
            return (high.length > 0 ? high : list).slice(0, 15);
        }

        analyzeText(text, title = '학교 부교재 / 모의고사 지문') {
            this.currentText = String(text || '').trim();
            this.currentTitle = title;
            this.userGuesses = new Set();
            this.revealed = false;
            this.points = [];

            const tokens = this.currentText.match(/[A-Za-z][A-Za-z'-]*/g) || [];
            const seen = new Set();

            tokens.forEach((raw) => {
                const lower = raw.toLowerCase();
                if (seen.has(lower)) return;
                if (this.CONNECTORS.has(lower)) {
                    seen.add(lower);
                    this.points.push({
                        word: raw, lower, type: 'connector',
                        label: '③ 연결사·문장삽입',
                        tip: `"${raw}"는 글의 논리 전환/인과를 나타내므로 빈칸 및 문장 삽입 출제 1순위입니다.`,
                        badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
                        hlClass: 'bg-amber-200/80 text-slate-950 border-b-2 border-amber-500'
                    });
                } else if (this.ANTONYM_TRAPS[lower]) {
                    seen.add(lower);
                    this.points.push({
                        word: raw, lower, type: 'vocab',
                        label: '② 어휘 반의어 함정',
                        tip: `"${raw}" → 반의어("${this.ANTONYM_TRAPS[lower]}")로 바꿔 내는 어휘 추론 함정 단골 단어입니다.`,
                        badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
                        hlClass: 'bg-rose-200/80 text-rose-950 border-b-2 border-rose-500'
                    });
                } else if (this.SYNTAX_CUES.has(lower)) {
                    seen.add(lower);
                    this.points.push({
                        word: raw, lower, type: 'syntax',
                        label: '④ 서술형·어법 구문',
                        tip: `"${raw}" 주변 절은 분사구문·부정어 도치·가정법 등 서술형 영작 출제 가능성이 높습니다.`,
                        badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
                        hlClass: 'bg-emerald-200/80 text-emerald-950 border-b-2 border-emerald-500'
                    });
                } else if (this.PRONOUNS.has(lower) && this.points.filter(p => p.type === 'pronoun').length < 3) {
                    seen.add(lower);
                    this.points.push({
                        word: raw, lower, type: 'pronoun',
                        label: '① 지칭추론·관계사',
                        tip: `"${raw}"가 앞 문장의 어떤 명사/내용을 가리키는지 지칭 대상 확인이 필수입니다.`,
                        badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
                        hlClass: 'bg-sky-200/80 text-sky-950 border-b-2 border-sky-500'
                    });
                }
            });

            return this.points;
        }

        open(passageId = null) {
            const list = this.getDefaultPassages();
            let target = list[0];
            if (passageId) {
                const found = list.find(p => p.id === passageId);
                if (found) target = found;
            }
            const sampleFallback = 'However, technological progress does not always guarantee positive outcomes. Although modern algorithms increase efficiency, they can also weaken human critical thinking when people accept automated answers without questioning them.';
            this.analyzeText((target && target.text) || sampleFallback, (target && target.title) || '고교 내신 변형 샘플 지문');

            let modal = document.getElementById('modal-exam-transformer');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-exam-transformer';
                modal.className = 'fixed inset-0 z-[9969] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            this.renderModal();
        }

        close() {
            const modal = document.getElementById('modal-exam-transformer');
            if (modal) modal.classList.add('hidden');
        }

        toggleGuess(lowerWord) {
            if (this.revealed) return;
            if (this.userGuesses.has(lowerWord)) {
                this.userGuesses.delete(lowerWord);
            } else {
                this.userGuesses.add(lowerWord);
            }
            this.renderModal();
        }

        revealScan() {
            this.revealed = true;
            const hitCount = Array.from(this.userGuesses).filter(g => this.points.some(p => p.lower === g)).length;
            if (hitCount > 0 && global.storage && typeof global.storage.addExp === 'function') {
                global.storage.addExp(hitCount * 10, `고교 내신 역출제 스튜디오 (${hitCount}개 변형 급소 적중)`);
            }
            this.renderModal();
        }

        loadSelectedPassage(id) {
            const list = this.getDefaultPassages();
            const found = list.find(p => p.id === id);
            if (found) {
                this.analyzeText(found.text, found.title);
                this.renderModal();
            }
        }

        analyzeCustomInput() {
            const ta = document.getElementById('et-custom-textarea');
            const text = ta ? ta.value.trim() : '';
            if (!text || text.length < 20) {
                alert('학교 부교재나 모의고사 영어 지문을 20자 이상 붙여넣어 주세요.');
                return;
            }
            this.analyzeText(text, '직접 입력한 학교 부교재 지문');
            this.renderModal();
        }

        renderHighlightedPassage() {
            const pointMap = new Map(this.points.map(p => [p.lower, p]));
            return this.currentText.replace(/([A-Za-z][A-Za-z'-]*)/g, (m) => {
                const lower = m.toLowerCase();
                const isGuessed = this.userGuesses.has(lower);
                const pt = pointMap.get(lower);

                if (this.revealed && pt) {
                    return `<span onclick="if(window.readingEngine && window.readingEngine.openWordInspector){ window.readingEngine.openWordInspector('${m.replace(/'/g, "\\'")}', '', ''); }" class="px-1 rounded cursor-pointer font-bold ${pt.hlClass}" title="${pt.label}: ${pt.tip.replace(/"/g, '&quot;')}">${m}</span>`;
                }
                if (isGuessed) {
                    return `<span onclick="window.examTransformerStudio.toggleGuess('${lower}')" class="px-1 rounded cursor-pointer bg-indigo-600 text-white font-bold shadow-2xs">${m}</span>`;
                }
                return `<span onclick="window.examTransformerStudio.toggleGuess('${lower}')" class="cursor-pointer hover:bg-indigo-100 rounded px-0.5 transition-colors">${m}</span>`;
            });
        }

        renderModal() {
            const modal = document.getElementById('modal-exam-transformer');
            if (!modal) return;
            const list = this.getDefaultPassages();
            const hitCount = Array.from(this.userGuesses).filter(g => this.points.some(p => p.lower === g)).length;

            modal.innerHTML = `
                <div class="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">HIGH SCHOOL EXAM TRANSFORMER</span>
                            <h3 class="font-serif font-black text-lg">🔥 고교 내신 변형 포인트 스캐너 &amp; 역출제 스튜디오</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('high-transformer-book')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">📚 변형 마스터북</button>
                            <button type="button" onclick="window.examTransformerStudio.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto space-y-4 text-sm">
                        <div class="flex flex-wrap items-center gap-2">
                            <select onchange="window.examTransformerStudio.loadSelectedPassage(this.value)" class="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold">
                                <option value="">-- 내장 고등·수능 지문 선택 --</option>
                                ${list.map(p => `<option value="${p.id}" ${p.title === this.currentTitle ? 'selected' : ''}>${p.title}</option>`).join('')}
                            </select>
                            <button type="button" onclick="document.getElementById('et-custom-wrap').classList.toggle('hidden')" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                                📋 학교 부교재 지문 직접 붙여넣기
                            </button>
                        </div>

                        <div id="et-custom-wrap" class="hidden p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                            <textarea id="et-custom-textarea" rows="3" placeholder="여기에 학교 부교재나 모의고사 영어 지문을 붙여넣으세요..." class="w-full p-2.5 rounded-xl border border-slate-300 text-xs outline-none focus:border-indigo-600"></textarea>
                            <button type="button" onclick="window.examTransformerStudio.analyzeCustomInput()" class="px-4 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-bold cursor-pointer">🔍 지문 변형 포인트 스캔</button>
                        </div>

                        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="font-serif font-bold text-slate-900">📖 ${this.currentTitle}</div>
                                <div class="text-xs font-bold text-indigo-800">
                                    ${this.revealed ? `🎯 역출제 적중: ${hitCount}개 / 총 ${this.points.length}개 급소` : `👆 선생님이 변형 출제할 만한 단어(${this.points.length}개 급소)를 클릭해 예측해 보세요! (선택: ${this.userGuesses.size}개)`}
                                </div>
                            </div>
                            <div class="font-serif text-sm sm:text-base leading-loose text-slate-900 bg-white p-4 rounded-xl border border-slate-200">
                                ${this.renderHighlightedPassage()}
                            </div>
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="flex flex-wrap gap-1.5 text-[11px]">
                                    <span class="px-2 py-0.5 rounded bg-sky-100 text-sky-900 font-bold">① 지칭추론</span>
                                    <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">② 반의어 함정</span>
                                    <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">③ 연결사·삽입</span>
                                    <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">④ 서술형 구문</span>
                                </div>
                                ${!this.revealed ? `
                                    <button type="button" onclick="window.examTransformerStudio.revealScan()" class="px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold shadow-sm cursor-pointer">
                                        ✨ 정답 스캔 &amp; 4대 급소 해부하기
                                    </button>
                                ` : `
                                    <button type="button" onclick="window.scrambleEngine && (window.examTransformerStudio.close(), window.scrambleEngine.openModal())" class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer">
                                        🧩 서술형 어순배열로 이어서 연습
                                    </button>
                                `}
                            </div>
                        </div>

                        ${this.revealed ? `
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                ${this.points.map(pt => `
                                    <div class="p-3 rounded-xl border ${pt.badgeClass} space-y-1">
                                        <div class="flex items-center justify-between text-xs font-bold">
                                            <span>${pt.label}</span>
                                            <span class="font-mono underline">${pt.word}</span>
                                        </div>
                                        <p class="text-xs leading-relaxed opacity-90">${pt.tip}</p>
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }
    }

    global.examTransformerStudio = new ExamTransformerStudio();
})(window);
