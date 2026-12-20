/**
 * Veritas English - 6대 기능별 · 단계별 전용 교재 스튜디오 (Goal Book Studio)
 * 본교재(Study) / 실전 워크북(Workbook) / 정답·해설지(Answer & Guide) 3단 전환 + A4 2단 실물 인쇄
 */
(function (global) {
    class GoalBookStudio {
        constructor() {
            this.BOOKS = [
                {
                    id: 'school-dna-book',
                    title: '🏫 우리 학교 내신 DNA 맞춤 교재',
                    badge: '중등 내신 DNA',
                    steps: ['Step 1 기본 (출판사 핵심)', 'Step 2 심화 (영영풀이·어법)', 'Step 3 서술형 킬러 (외부지문)']
                },
                {
                    id: 'prep-bridge-book',
                    title: '🎯 예비고·특목고 브릿지 30일 캠프북',
                    badge: '예비고·특목고',
                    steps: ['Week 1 인문·철학', 'Week 2 자연과학·생명', 'Week 3 사회·역사', 'Week 4 경제·테크']
                },
                {
                    id: 'high-transformer-book',
                    title: '🔥 고교 내신 변형 포인트 마스터북',
                    badge: '고등 내신 1등급',
                    steps: ['Step 1 지칭·어휘 함정편', 'Step 2 연결사·문장삽입편', 'Step 3 서술형 핵심구문편']
                },
                {
                    id: 'grammar-deathmatch-book',
                    title: '🩺 X-Ray 킬러 문법 데스매치 북',
                    badge: '문법 데스매치',
                    steps: ['Level 1 입문 (중1~2)', 'Level 2 실전 (중3~고1)', 'Level 3 킬러 (고2~수능)']
                },
                {
                    id: 'native-upgrade-book',
                    title: '🌳 콩글리시 탈출 5단계 표현북',
                    badge: '원어민 표현 확장',
                    steps: ['Lv.1 일상·캐주얼', 'Lv.2 미드·슬랭·강조', 'Lv.3 비즈니스·프로']
                },
                {
                    id: 'cert-exam-book',
                    title: '🏆 공인어학시험 티어별 실전북',
                    badge: 'TOEIC·TEPS·TOEFL',
                    steps: ['TOEIC 실전북 (Tier 1~3)', 'TEPS 실전북 (Tier 1~3)', 'TOEFL iBT 실전북 (Tier 1~3)']
                }
            ];
            this.bookId = 'school-dna-book';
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
                modal.className = 'fixed inset-0 z-[9975] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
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

        buildPagesHtml(book, stepLabel) {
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
                                <div class="p-3 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-1">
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
                const days = (global.PREP_HIGH_BRIDGE_DATA || []).slice(this.stepIdx * 7, this.stepIdx * 7 + 4);
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${days.map(d => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-2">
                                <div class="font-bold text-indigo-900">Day ${String(d.day).padStart(2, '0')} · ${d.title}</div>
                                <div class="flex flex-wrap gap-1.5">
                                    ${(d.vocab || []).map(v => `<span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200"><strong>${v.w}</strong> ${this.role === 'workbook' ? '' : v.m}</span>`).join('')}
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
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-2">
                                <div class="font-bold text-purple-900">[지문 ${idx + 1}] ${p.title}</div>
                                <p class="font-serif leading-relaxed text-slate-900">${this.makeClickable(p.text)}</p>
                                <div class="p-2 rounded bg-slate-50 border border-slate-200">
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
                const sets = (global.GRAMMAR_DEATHMATCH_DATA || []).filter((_, i) => i % 3 === (this.stepIdx % 3));
                return `
                    <div class="columns-1 md:columns-2 print:columns-2 gap-6 space-y-4 text-xs">
                        ${sets.map(s => `
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-2">
                                <div class="font-bold text-rose-900">⚔️ ${s.title} (${s.level})</div>
                                ${this.role !== 'workbook' ? `<div class="p-2 rounded bg-amber-50 border border-amber-200 text-amber-950"><strong>판별 공식:</strong> ${s.rule}</div>` : ''}
                                ${(s.items || []).map((it, i) => `
                                    <div class="pt-1 border-t border-slate-100">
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
                            <div class="p-3.5 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-2">
                                <div class="font-bold text-rose-800">Before: "${t.baseKonglish}" (${t.baseKo})</div>
                                ${t.branches.map(b => `
                                    <div class="p-2 rounded bg-slate-50 border border-slate-100">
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

            // cert-exam-book
            const examKeys = ['toeic', 'teps', 'toefl'];
            const exKey = examKeys[this.stepIdx % 3];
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
                            <div class="p-3 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-1">
                                <div class="font-bold">[Vocabulary ${i + 1}] ${v.q}</div>
                                <div>${v.options.map((o, oi) => `${['①', '②', '③', '④'][oi]} ${o}`).join('  ')}</div>
                                ${this.role === 'answers' ? `<div class="text-emerald-700 font-bold">✅ 정답: ${['①', '②', '③', '④'][v.ans]} — ${v.exp}</div>` : ''}
                            </div>
                        `).join('')}
                        ${rcList.map((r, i) => `
                            <div class="p-3 rounded-xl border border-slate-200 bg-white break-inside-avoid space-y-1.5">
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

        printBook() {
            const book = this.BOOKS.find(b => b.id === this.bookId) || this.BOOKS[0];
            const stepLabel = book.steps[this.stepIdx] || book.steps[0];
            let printArea = document.getElementById('goal-book-print-area');
            if (!printArea) {
                printArea = document.createElement('div');
                printArea.id = 'goal-book-print-area';
                printArea.className = 'hidden print:block font-serif text-slate-900';
                document.body.appendChild(printArea);
            }
            const roleTitle = this.role === 'study' ? '본교재' : (this.role === 'workbook' ? '실전 워크북' : '정답·해설지');
            printArea.innerHTML = `
                <div class="p-6 max-w-5xl mx-auto space-y-4">
                    <div class="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
                        <div>
                            <div class="text-[10px] font-mono uppercase tracking-widest text-slate-500">VERITAS GOAL BOOK STUDIO • A4 EDITION</div>
                            <h1 class="text-xl font-black">${book.title} — ${stepLabel} [${roleTitle}]</h1>
                        </div>
                        <div class="text-xs">이름: ________________  날짜: ____________</div>
                    </div>
                    ${this.buildPagesHtml(book, stepLabel)}
                </div>
            `;
            global.print();
        }

        renderModal() {
            const modal = document.getElementById('modal-goal-book-studio');
            if (!modal) return;
            const book = this.BOOKS.find(b => b.id === this.bookId) || this.BOOKS[0];
            const stepLabel = book.steps[this.stepIdx] || book.steps[0];

            modal.innerHTML = `
                <div class="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">VERITAS 6-GOAL BOOK STUDIO</span>
                            <h3 class="font-serif font-black text-lg">📚 6대 기능별 · 단계별 전용 교재 스튜디오</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio.printBook()" class="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer">🖨️ A4 2단 인쇄</button>
                            <button type="button" onclick="window.goalBookStudio.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <select onchange="window.goalBookStudio.setBook(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900">
                                ${this.BOOKS.map(b => `<option value="${b.id}" ${b.id === book.id ? 'selected' : ''}>${b.title}</option>`).join('')}
                            </select>
                            <select onchange="window.goalBookStudio.setStep(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-emerald-900">
                                ${book.steps.map((st, idx) => `<option value="${idx}" ${idx === this.stepIdx ? 'selected' : ''}>${st}</option>`).join('')}
                            </select>
                        </div>
                        <div class="inline-flex p-1 rounded-xl bg-white border border-slate-200 text-xs font-bold">
                            <button type="button" onclick="window.goalBookStudio.setRole('study')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'study' ? 'bg-slate-900 text-white' : 'text-slate-600'}">📖 본교재</button>
                            <button type="button" onclick="window.goalBookStudio.setRole('workbook')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'workbook' ? 'bg-slate-900 text-white' : 'text-slate-600'}">✏️ 워크북</button>
                            <button type="button" onclick="window.goalBookStudio.setRole('answers')" class="px-3 py-1 rounded-lg cursor-pointer ${this.role === 'answers' ? 'bg-slate-900 text-white' : 'text-slate-600'}">✅ 해설지</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto bg-slate-100/60">
                        ${this.buildPagesHtml(book, stepLabel)}
                    </div>
                </div>
            `;
        }
    }

    global.goalBookStudio = new GoalBookStudio();
})(window);
