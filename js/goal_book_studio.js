/**
 * Veritas English - 6대 기능별 · 단계별 전용 교재 스튜디오 (Goal Book Studio)
 * book_studio.js / clinic_studio.js 표준과 동일한 풀스크린 A4 실물 용지(210mm x 297mm) 뷰 +
 * [교재 전체 완권 vs 단계별 보기] + [본교재 / 워크북 / 답안지] + A4 2단 실물 인쇄
 */
(function (global) {
    class GoalBookStudio {
        constructor() {
            this.BOOKS = [
                {
                    id: 'school-dna-book',
                    title: '🏫 우리 학교 내신 DNA 맞춤 교재',
                    badge: '중등 내신 DNA',
                    isbn: '979-11-92384-601-1',
                    steps: ['Step 1 기본 (출판사 핵심)', 'Step 2 심화 (영영풀이·어법)', 'Step 3 서술형 킬러 (외부지문)']
                },
                {
                    id: 'prep-bridge-book',
                    title: '🎯 예비고·특목고 브릿지 30일 캠프북',
                    badge: '예비고·특목고',
                    isbn: '979-11-92384-602-8',
                    steps: ['Week 1 인문·철학', 'Week 2 자연과학·생명', 'Week 3 사회·역사', 'Week 4 경제·테크']
                },
                {
                    id: 'high-transformer-book',
                    title: '🔥 고교 내신 변형 포인트 마스터북',
                    badge: '고등 내신 1등급',
                    isbn: '979-11-92384-603-5',
                    steps: ['Step 1 지칭·어휘 함정편', 'Step 2 연결사·문장삽입편', 'Step 3 서술형 핵심구문편']
                },
                {
                    id: 'grammar-deathmatch-book',
                    title: '🩺 X-Ray 킬러 문법 데스매치 북',
                    badge: '문법 데스매치',
                    isbn: '979-11-92384-604-2',
                    steps: ['Level 1 입문 (중1~2)', 'Level 2 실전 (중3~고1)', 'Level 3 킬러 (고2~수능)']
                },
                {
                    id: 'native-upgrade-book',
                    title: '🌳 콩글리시 탈출 5단계 표현북',
                    badge: '원어민 표현 확장',
                    isbn: '979-11-92384-605-9',
                    steps: ['Lv.1 일상·캐주얼', 'Lv.2 미드·슬랭·강조', 'Lv.3 비즈니스·프로']
                },
                {
                    id: 'cert-exam-book',
                    title: '🏆 공인어학시험 티어별 실전북',
                    badge: 'TOEIC·TEPS·TOEFL',
                    isbn: '979-11-92384-606-6',
                    steps: ['TOEIC 실전북 (Tier 1~3)', 'TEPS 실전북 (Tier 1~3)', 'TOEFL iBT 실전북 (Tier 1~3)']
                }
            ];
            this.bookId = 'school-dna-book';
            this.scope = 'single'; // 'all' | 'single'
            this.stepIdx = 0;
            this.role = 'study'; // 'study' | 'workbook' | 'answers'
        }

        open(bookId = null, stepIdx = 0) {
            if (bookId && this.BOOKS.some(b => b.id === bookId)) {
                this.bookId = bookId;
            }
            this.stepIdx = stepIdx || 0;

            let modal = document.getElementById('modal-goal-book-studio');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-goal-book-studio';
                document.body.appendChild(modal);
            }
            modal.className = 'fixed inset-0 z-[9975] bg-slate-200 flex flex-col overflow-hidden';
            this.renderModal();
        }

        close() {
            const modal = document.getElementById('modal-goal-book-studio');
            if (modal) modal.classList.add('hidden');
        }

        setBook(id) {
            this.bookId = id;
            this.stepIdx = 0;
            this.renderModal();
        }

        setScope(scope) {
            this.scope = scope;
            this.renderModal();
        }

        setStep(idx) {
            this.stepIdx = parseInt(idx, 10) || 0;
            this.renderModal();
        }

        setRole(role) {
            this.role = role;
            this.renderModal();
        }

        makeClickable(text) {
            return String(text || '').replace(/([A-Za-z][A-Za-z'-]*)/g, (m) => {
                const safe = m.replace(/'/g, "\\'");
                return `<span onclick="if(window.readingEngine && window.readingEngine.openWordInspector){ window.readingEngine.openWordInspector('${safe}', '', ''); } else if(window.tts){ window.tts.speak('${safe}'); }" class="cursor-pointer hover:text-indigo-700 hover:underline decoration-indigo-300 underline-offset-2">${m}</span>`;
            });
        }

        buildPagesHtml(book, stepLabel, forcedStepIdx = null) {
            const sIdx = forcedStepIdx !== null ? forcedStepIdx : this.stepIdx;

            if (book.id === 'school-dna-book') {
                const dna = (global.schoolDNAEngine && global.schoolDNAEngine.getProfile()) || { schoolName: '우리 학교', grade: '중2', publisher: 'neungryul_kim', weights: { engEng: 60, external: 50, grammar: 70, writing: 65 } };
                const pub = (global.schoolDNAEngine && global.schoolDNAEngine.getPublisherInfo(dna.publisher).name) || '능률(김)';
                const words = [
                    { w: 'accomplish', m: '성취하다, 해내다', eng: 'to succeed in doing or completing something' },
                    { w: 'contribute', m: '기여하다, 공헌하다', eng: 'to give something to help achieve a result' },
                    { w: 'essential', m: '필수적인, 본질적인', eng: 'completely necessary and extremely important' },
                    { w: 'persuade', m: '설득하다', eng: 'to make someone agree to do something' },
                    { w: 'recognize', m: '인식하다, 알아보다', eng: 'to know someone or something because of prior experience' }
                ];
                return `
                    <div class="space-y-4">
                        <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                            <strong>🏫 맞춤 프로파일:</strong> ${dna.schoolName || '우리 학교'} (${dna.grade} · ${pub}) | 영영풀이 ${dna.weights.engEng}% · 외부지문 ${dna.weights.external}% · 서술형 ${dna.weights.writing}%
                        </div>
                        <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-3 text-xs">
                            ${words.map((it, i) => `
                                <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-1">
                                    <div class="font-serif font-bold text-sm text-slate-900">${i + 1}. ${this.role === 'workbook' ? '______________' : this.makeClickable(it.w)}</div>
                                    <div><strong>뜻:</strong> ${this.role === 'workbook' ? '( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )' : it.m}</div>
                                    <div class="text-slate-600"><strong>영영풀이:</strong> ${this.makeClickable(it.eng)}</div>
                                    ${this.role === 'answers' ? `<div class="text-emerald-700 font-bold">✅ 정답: ${it.w} (${it.m})</div>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }

            if (book.id === 'prep-bridge-book') {
                const days = (global.PREP_HIGH_BRIDGE_DATA || []).slice(sIdx * 7, sIdx * 7 + 4);
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${days.map(d => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-2">
                                <div class="font-bold text-indigo-900">Day ${String(d.day).padStart(2, '0')} · ${d.title}</div>
                                <div class="flex flex-wrap gap-1.5">
                                    ${(d.vocab || []).map(v => `<span class="px-2 py-0.5 rounded bg-white border border-slate-200"><strong>${v.w}</strong> ${this.role === 'workbook' ? '' : v.m}</span>`).join('')}
                                </div>
                                <p class="font-serif leading-relaxed text-slate-800">${this.makeClickable(d.passageEn)}</p>
                                ${this.role === 'workbook' ? `
                                    <div class="p-2 border border-dashed border-slate-300 rounded text-slate-500">✏️ 1문장 영어 논지 요약: ______________________________________</div>
                                ` : `
                                    <div class="p-2 rounded bg-emerald-50 border border-emerald-200 text-emerald-950"><strong>모범 요약:</strong> ${d.modelSummary}</div>
                                `}
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            if (book.id === 'high-transformer-book') {
                const passages = (global.examTransformerStudio && global.examTransformerStudio.getDefaultPassages().slice(0, 2)) || [];
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${passages.map((p, idx) => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-2">
                                <div class="font-bold text-purple-900">[지문 ${idx + 1}] ${p.title}</div>
                                <p class="font-serif leading-relaxed text-slate-900">${this.makeClickable(p.text)}</p>
                                <div class="p-2 rounded bg-white border border-slate-200">
                                    ${this.role === 'workbook'
                                        ? '✏️ 역출제 미션: 위 지문에서 ① 지칭추론 ② 반의어 함정 ③ 연결사 ④ 서술형 구문 3곳에 밑줄을 그으세요.'
                                        : '✅ 핵심 포인트: 연결사(However/Although) · 반의어 치환 · 지칭 대명사(it/they) 변별 주의'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            if (book.id === 'grammar-deathmatch-book') {
                const sets = (global.GRAMMAR_DEATHMATCH_DATA || []).filter((_, i) => i % 3 === (sIdx % 3));
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${sets.map(s => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-2">
                                <div class="font-bold text-rose-900">⚔️ ${s.title} (${s.level})</div>
                                ${this.role !== 'workbook' ? `<div class="p-2 rounded bg-amber-50 border border-amber-200 text-amber-950"><strong>판별 공식:</strong> ${s.rule}</div>` : ''}
                                ${(s.items || []).map((it, i) => `
                                    <div class="pt-1 border-t border-slate-200">
                                        <div class="font-serif">${i + 1}. ${it.q}</div>
                                        ${this.role === 'answers' ? `<div class="text-rose-700 font-bold">✅ 정답: ${it.options[it.ans]} | 🔍 X-Ray 단서: [${it.clue}] — ${it.exp}</div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            if (book.id === 'native-upgrade-book') {
                const trees = (global.NATIVE_UPGRADE_TREE_DATA || []).slice(0, 4);
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${trees.map(t => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-2">
                                <div class="font-bold text-rose-800">Before: "${t.baseKonglish}" (${t.baseKo})</div>
                                ${t.branches.map(b => `
                                    <div class="p-2 rounded bg-white border border-slate-200">
                                        <span class="font-bold text-amber-800">${b.tone}:</span>
                                        <span class="font-serif">${this.role === 'workbook' ? '____________________________________' : this.makeClickable(b.en)}</span>
                                        ${this.role === 'answers' ? `<div class="text-slate-600">${b.ko} (${b.tip})</div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            const examKeys = ['toeic', 'teps', 'toefl'];
            const exKey = examKeys[sIdx % 3];
            const bank = (global.CERT_EXAM_BANK && global.CERT_EXAM_BANK[exKey]) || {};
            const vocaList = bank.vocabulary || [];
            const rcList = bank.reading || [];
            return `
                <div class="space-y-4 text-xs">
                    <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 font-bold text-indigo-950">
                        🏆 ${bank.fullName || '공인어학시험 실전북'} — ${stepLabel}
                    </div>
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-3">
                        ${vocaList.map((v, i) => `
                            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-1">
                                <div class="font-bold">[Vocabulary ${i + 1}] ${v.q}</div>
                                <div>${v.options.map((o, oi) => `${['①', '②', '③', '④'][oi]} ${o}`).join('  ')}</div>
                                ${this.role === 'answers' ? `<div class="text-emerald-700 font-bold">✅ 정답: ${['①', '②', '③', '④'][v.ans]} — ${v.exp}</div>` : ''}
                            </div>
                        `).join('')}
                        ${rcList.map((r, i) => `
                            <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/50 break-inside-avoid space-y-1.5">
                                <div class="font-bold">[Reading ${i + 1}] ${r.part || ''}</div>
                                <p class="font-serif text-slate-800 whitespace-pre-line">${this.makeClickable(r.passage)}</p>
                                <div class="font-bold">${r.q}</div>
                                <div>${r.options.map((o, oi) => `${['①', '②', '③', '④'][oi]} ${o}`).join('  ')}</div>
                                ${this.role === 'answers' ? `<div class="text-emerald-700 font-bold">✅ 정답: ${['①', '②', '③', '④'][r.ans]} — ${r.exp}</div>` : ''}
                            </div>
                        `).join('')}
                        ${exKey === 'toefl' ? `
                            <div class="p-3 rounded-xl border border-dashed border-amber-400 bg-amber-50/40 break-inside-avoid space-y-2">
                                <div class="font-bold text-amber-950">📝 TOEFL 코넬식 노트테이킹 &amp; 에세이 양식지</div>
                                <div class="grid grid-cols-3 gap-2 border border-amber-300 p-2 bg-white h-28">
                                    <div class="border-r border-amber-200 pr-2 text-slate-400">핵심 키워드</div>
                                    <div class="col-span-2 text-slate-400">강의 세부 논리 및 예시 필기란</div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        renderA4Sheet(book, stepLabel, sIdx, pageNum, totalPages) {
            const roleTitle = this.role === 'study' ? '본교재 (Study Edition)' : (this.role === 'workbook' ? '실전 워크북 (Workbook)' : '정답·해설지 (Answer Key)');
            return `
                <article class="w-full max-w-[210mm] min-h-[297mm] mx-auto bg-white shadow-xl border border-slate-300 p-7 sm:p-10 mb-8 flex flex-col justify-between break-after-page">
                    <div class="space-y-5">
                        <div class="border-b-2 border-slate-900 pb-3 flex items-end justify-between gap-4">
                            <div>
                                <div class="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Veritas Scholars' Academy Press • ${book.badge}</div>
                                <h2 class="font-serif font-black text-lg sm:text-xl text-slate-950 mt-0.5">${book.title}</h2>
                                <div class="text-xs font-bold text-emerald-800 mt-0.5">${stepLabel} — [${roleTitle}]</div>
                            </div>
                            <div class="text-right text-[11px] font-mono text-slate-600 shrink-0">
                                <div>이름: _______________</div>
                                <div class="mt-1">날짜: ____ / ____ / ____</div>
                            </div>
                        </div>
                        ${this.buildPagesHtml(book, stepLabel, sIdx)}
                    </div>

                    <div class="pt-4 mt-6 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>ISBN ${book.isbn} • Veritas English Official Edition</span>
                        <span>Page ${pageNum} / ${totalPages}</span>
                    </div>
                </article>
            `;
        }

        renderCoverSheet(book) {
            const roleTitle = this.role === 'study' ? '본교재 완권' : (this.role === 'workbook' ? '워크북 완권' : '정답·해설지 완권');
            return `
                <article class="w-full max-w-[210mm] min-h-[297mm] mx-auto bg-gradient-to-br from-slate-950 via-blue-950 to-emerald-950 text-white shadow-2xl border border-slate-800 p-10 mb-8 flex flex-col justify-between break-after-page">
                    <div class="space-y-4">
                        <div class="text-xs font-mono uppercase tracking-[0.25em] text-amber-300 font-bold">VERITAS SCHOLARS' ACADEMY PRESS</div>
                        <div class="w-16 h-1 bg-amber-400"></div>
                        <h1 class="font-serif font-black text-3xl sm:text-4xl leading-tight pt-6">${book.title}</h1>
                        <p class="text-sm text-slate-300">${book.badge} 전용 부교재 시리즈 • ${roleTitle}</p>
                    </div>

                    <div class="p-6 rounded-2xl bg-white/10 border border-white/15 space-y-2.5">
                        <div class="text-xs font-mono font-bold text-amber-300 uppercase">Table of Contents (수록 단계)</div>
                        ${book.steps.map((st, idx) => `
                            <div class="flex items-center justify-between text-sm border-b border-white/10 pb-1.5">
                                <span>${idx + 1}. ${st}</span>
                                <span class="font-mono text-xs text-slate-300">p.${idx + 2}</span>
                            </div>
                        `).join('')}
                    </div>

                    <div class="flex items-center justify-between text-xs font-mono text-slate-400 border-t border-white/15 pt-4">
                        <span>ISBN ${book.isbn}</span>
                        <span>Printed in Korea • Veritas Press</span>
                    </div>
                </article>
            `;
        }

        renderDeskHtml(book) {
            if (this.scope === 'all') {
                const totalPages = book.steps.length + 1;
                return this.renderCoverSheet(book) +
                    book.steps.map((st, idx) => this.renderA4Sheet(book, st, idx, idx + 2, totalPages)).join('');
            }
            const stepLabel = book.steps[this.stepIdx] || book.steps[0];
            return this.renderA4Sheet(book, stepLabel, this.stepIdx, 1, 1);
        }

        printBook() {
            const book = this.BOOKS.find(b => b.id === this.bookId) || this.BOOKS[0];
            let printArea = document.getElementById('goal-book-print-area');
            if (!printArea) {
                printArea = document.createElement('div');
                printArea.id = 'goal-book-print-area';
                printArea.className = 'hidden print:block font-serif text-slate-900';
                document.body.appendChild(printArea);
            }
            printArea.innerHTML = this.renderDeskHtml(book);
            global.print();
        }

        renderModal() {
            const modal = document.getElementById('modal-goal-book-studio');
            if (!modal) return;
            const book = this.BOOKS.find(b => b.id === this.bookId) || this.BOOKS[0];

            modal.innerHTML = `
                <!-- book_studio / clinic_studio 동일 스타일 상단 Sticky 컨트롤 바 -->
                <div class="bg-white border-b border-slate-200 shadow-xs px-4 sm:px-6 py-3 print:hidden shrink-0">
                    <div class="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-1 rounded-xl bg-slate-900 text-amber-300 font-serif font-bold text-xs">📚 6대 전용 부교재 스튜디오</span>
                            <select onchange="window.goalBookStudio.setBook(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-serif font-bold text-slate-900">
                                ${this.BOOKS.map(b => `<option value="${b.id}" ${b.id === book.id ? 'selected' : ''}>${b.title}</option>`).join('')}
                            </select>
                            <div class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-serif font-bold">
                                <button type="button" onclick="window.goalBookStudio.setScope('all')" class="px-2.5 py-1 rounded-lg cursor-pointer ${this.scope === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600'}">📖 교재 전체 (완권)</button>
                                <button type="button" onclick="window.goalBookStudio.setScope('single')" class="px-2.5 py-1 rounded-lg cursor-pointer ${this.scope === 'single' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}">📄 단계별 보기</button>
                            </div>
                            ${this.scope === 'single' ? `
                                <select onchange="window.goalBookStudio.setStep(this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-serif font-bold text-emerald-900">
                                    ${book.steps.map((st, idx) => `<option value="${idx}" ${idx === this.stepIdx ? 'selected' : ''}>${st}</option>`).join('')}
                                </select>
                            ` : ''}
                        </div>

                        <div class="flex flex-wrap items-center gap-2">
                            <div class="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-serif font-bold">
                                <button type="button" onclick="window.goalBookStudio.setRole('study')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'study' ? 'bg-emerald-600 text-white' : 'text-slate-600'}">📖 본교재</button>
                                <button type="button" onclick="window.goalBookStudio.setRole('workbook')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'workbook' ? 'bg-amber-500 text-slate-950' : 'text-slate-600'}">✏️ 워크북</button>
                                <button type="button" onclick="window.goalBookStudio.setRole('answers')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'answers' ? 'bg-indigo-700 text-white' : 'text-slate-600'}">✅ 답안지</button>
                            </div>
                            <button type="button" onclick="window.goalBookStudio.printBook()" class="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-serif font-bold text-xs cursor-pointer">🖨️ A4 실물 인쇄</button>
                            <button type="button" onclick="window.goalBookStudio.close()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer">✕ 닫기</button>
                        </div>
                    </div>
                </div>

                <!-- A4 실물 용지 스크롤 데스크 -->
                <div class="flex-1 overflow-y-auto py-6 px-3 sm:px-6 bg-slate-200/80">
                    ${this.renderDeskHtml(book)}
                </div>
            `;
        }
    }

    global.goalBookStudio = new GoalBookStudio();
})(window);
