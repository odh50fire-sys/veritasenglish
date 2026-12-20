/**
 * Veritas English - 우리 학교 내신 DNA 프로파일러 & 맞춤 출제관 (School DNA Profiler)
 * 학교명, 학년, 교과서 출판사 및 4대 출제 성향(영영풀이/외부지문/어법변별/서술형)을 저장하고
 * 내신 대비 및 시험지 스튜디오(examStudio)에 자동 반영합니다.
 */
(function (global) {
    class SchoolDNAEngine {
        constructor() {
            this.PUBLISHERS = [
                { id: 'neungryul_kim', name: '능률(김성곤)', desc: '긴 본문·구문 중심·서술형 변별 높음' },
                { id: 'donga_yoon', name: '동아(윤정미)', desc: '핵심 대화문·생활 문법·어휘 빈칸 빈출' },
                { id: 'chunjae_lee', name: '천재(이재영)', desc: '영영풀이·어법 함정·꼼꼼한 본문 암기' },
                { id: 'visang_kim', name: '비상(김진완)', desc: '시사·문화 지문·외부지문 연계 출제 다수' },
                { id: 'mirae_choi', name: '미래엔(최연희)', desc: '서술형 조건 영작·문장 전환 단골' },
                { id: 'ybm_park', name: 'YBM(박준언)', desc: '어휘력·문맥 추론·객관식 고난도' },
                { id: 'other', name: '기타 / 학교 자체 프린트', desc: '부교재·모의고사 중심 맞춤 비중' }
            ];
            this.GRADES = ['중1', '중2', '중3', '고1', '고2', '고3'];
        }

        getUid() {
            return (global.storage && global.storage.userRegistry && global.storage.userRegistry.activeUserId) ||
                (global.storage && global.storage.currentProfileId) || 'user_default';
        }

        getStorageKey() {
            return `veritas_${this.getUid()}_school_dna_v1`;
        }

        getProfile() {
            try {
                const raw = localStorage.getItem(this.getStorageKey());
                if (raw) return JSON.parse(raw);
            } catch (e) {}
            return {
                schoolName: '',
                grade: '중2',
                publisher: 'neungryul_kim',
                weights: {
                    engEng: 60,      // 영영풀이 출제 비중
                    external: 50,    // 외부지문 연계 비중
                    grammar: 70,     // 어법·어휘 변별력
                    writing: 65      // 서술형 배점 비중
                },
                updatedAt: null
            };
        }

        saveProfile(profile) {
            const merged = {
                ...this.getProfile(),
                ...profile,
                updatedAt: new Date().toISOString()
            };
            try {
                localStorage.setItem(this.getStorageKey(), JSON.stringify(merged));
            } catch (e) {}
            this.renderBanner();
            return merged;
        }

        getPublisherInfo(id) {
            return this.PUBLISHERS.find(p => p.id === id) || this.PUBLISHERS[0];
        }

        renderBanner(containerId = 'school-dna-banner-mount') {
            const mount = document.getElementById(containerId);
            if (!mount) return;
            const p = this.getProfile();
            const pub = this.getPublisherInfo(p.publisher);
            const hasSchool = Boolean(p.schoolName && p.schoolName.trim());

            mount.innerHTML = `
                <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white shadow-md border border-blue-800/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div class="space-y-1.5">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-mono font-black">SCHOOL DNA</span>
                            <span class="text-xs font-mono text-blue-200">${p.grade} · ${pub.name}</span>
                            ${hasSchool ? `<span class="px-2 py-0.5 rounded bg-white/15 text-amber-200 text-xs font-bold">🏫 ${this.esc(p.schoolName)}</span>` : '<span class="text-xs text-amber-300">학교를 등록하면 출제 성향에 맞춰 시험지가 자동 맞춤됩니다</span>'}
                        </div>
                        <div class="font-serif font-bold text-sm sm:text-base">
                            ${hasSchool ? `${this.esc(p.schoolName)} 맞춤 내신 프로파일 가동 중` : '우리 학교 내신 DNA 프로파일러 & 맞춤 출제관'}
                        </div>
                        <div class="flex flex-wrap gap-2 text-[11px] text-blue-200">
                            <span>영영풀이 <strong class="text-amber-300">${p.weights.engEng}%</strong></span>
                            <span>• 외부지문 <strong class="text-amber-300">${p.weights.external}%</strong></span>
                            <span>• 어법변별 <strong class="text-amber-300">${p.weights.grammar}%</strong></span>
                            <span>• 서술형 <strong class="text-amber-300">${p.weights.writing}%</strong></span>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <button type="button" onclick="window.schoolDNAEngine.openModal()" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold cursor-pointer">
                            ⚙️ ${hasSchool ? '학교 DNA 수정' : '우리 학교 등록'}
                        </button>
                        <button type="button" onclick="window.schoolDNAEngine.generateCustomExam(false)" class="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-xs cursor-pointer">
                            ⚡ DNA 맞춤 모의고사
                        </button>
                        <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('school-dna-book')" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-xs cursor-pointer">
                            📚 DNA 전용 교재
                        </button>
                    </div>
                </div>
            `;
        }

        esc(s) {
            return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }

        openModal() {
            const p = this.getProfile();
            const bodyHtml = `
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
                    <div class="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div class="sm:col-span-2">
                                <label class="block text-xs font-bold text-slate-700 mb-1">학교명</label>
                                <input id="sdna-school" type="text" value="${this.esc(p.schoolName)}" placeholder="예: 대치중학교 / 한영외고" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs outline-none focus:border-blue-900">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">학년</label>
                                <select id="sdna-grade" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white">
                                    ${this.GRADES.map(g => `<option value="${g}" ${p.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">교과서 출판사</label>
                            <select id="sdna-pub" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white">
                                ${this.PUBLISHERS.map(pub => `<option value="${pub.id}" ${p.publisher === pub.id ? 'selected' : ''}>${pub.name} — ${pub.desc}</option>`).join('')}
                            </select>
                        </div>
                        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                            <div class="text-xs font-bold text-slate-900">우리 학교 기출 성향 가중치 조절</div>
                            ${[
                                ['engEng', '영영풀이 출제 비중', p.weights.engEng],
                                ['external', '외부지문 연계 비중', p.weights.external],
                                ['grammar', '어법·어휘 변별 난이도', p.weights.grammar],
                                ['writing', '서술형 배점 비중', p.weights.writing]
                            ].map(([key, label, val]) => `
                                <div class="space-y-1">
                                    <div class="flex justify-between text-xs">
                                        <span class="font-medium text-slate-700">${label}</span>
                                        <span id="sdna-val-${key}" class="font-mono font-bold text-blue-900">${val}%</span>
                                    </div>
                                    <input id="sdna-w-${key}" type="range" min="10" max="100" step="5" value="${val}" oninput="document.getElementById('sdna-val-${key}').textContent=this.value+'%'" class="w-full accent-blue-900">
                                </div>
                            `).join('')}
                        </div>
                        <div class="flex flex-wrap justify-end gap-2 pt-2">
                            <button type="button" onclick="window.schoolDNAEngine._submitModal()" class="px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-blue-900 text-amber-300 text-xs font-bold shadow-md cursor-pointer">
                                💾 학교 DNA 저장 및 적용
                            </button>
                        </div>
                    </div>

                    <div class="bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 rounded-3xl shadow-md space-y-4 flex flex-col justify-between">
                        <div class="space-y-3">
                            <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-mono font-black">LIVE PREVIEW</span>
                            <h3 class="font-serif font-black text-lg">우리 학교 맞춤 출제관</h3>
                            <p class="text-xs text-blue-200 leading-relaxed">저장된 출판사와 출제 성향 가중치를 기반으로 <strong>시험지 스튜디오</strong>와 <strong>전용 DNA 부교재</strong>가 자동 구성됩니다.</p>
                        </div>
                        <div class="space-y-2 pt-4 border-t border-white/15">
                            <button type="button" onclick="window.schoolDNAEngine._submitModal(); window.schoolDNAEngine.generateCustomExam(false)" class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer">⚡ DNA 맞춤 모의고사 응시</button>
                            <button type="button" onclick="window.schoolDNAEngine._submitModal(); window.schoolDNAEngine.generateCustomExam(true)" class="w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer">🖨️ A4 2단 시험지 바로 인쇄</button>
                        </div>
                    </div>
                </div>
            `;

            if (global.GoalStudioShell) {
                global.GoalStudioShell.renderWorkspace({
                    modalId: 'modal-school-dna',
                    activeId: 'school_dna',
                    badge: 'SCHOOL DNA PROFILER',
                    title: '🏫 우리 학교 내신 DNA 프로파일러 & 맞춤 출제관',
                    headerGradient: 'from-slate-950 via-blue-950 to-indigo-950',
                    closeFn: "document.getElementById('modal-school-dna').classList.add('hidden')",
                    bodyHtml
                });
                return;
            }
        }

        _submitModal() {
            const schoolName = document.getElementById('sdna-school')?.value.trim() || '';
            const grade = document.getElementById('sdna-grade')?.value || '중2';
            const publisher = document.getElementById('sdna-pub')?.value || 'neungryul_kim';
            const weights = {
                engEng: parseInt(document.getElementById('sdna-w-engEng')?.value || '60', 10),
                external: parseInt(document.getElementById('sdna-w-external')?.value || '50', 10),
                grammar: parseInt(document.getElementById('sdna-w-grammar')?.value || '70', 10),
                writing: parseInt(document.getElementById('sdna-w-writing')?.value || '65', 10)
            };
            this.saveProfile({ schoolName, grade, publisher, weights });
            const modal = document.getElementById('modal-school-dna');
            if (modal) modal.classList.add('hidden');
        }

        generateCustomExam(printMode = false) {
            const p = this.getProfile();
            const pub = this.getPublisherInfo(p.publisher);
            if (!global.examStudio || typeof global.examStudio.generateExam !== 'function') {
                alert('시험지 스튜디오가 준비 중입니다.');
                return;
            }
            const exam = global.examStudio.generateExam();
            if (exam) {
                exam.title = `[${p.schoolName || '우리 학교'} DNA] ${p.grade} ${pub.name} 맞춤 모의고사`;
                global.examStudio.currentExam = exam;
                if (printMode) {
                    global.examStudio.printExamPaper();
                    global.examStudio.exitToSetup();
                } else {
                    global.examStudio.startCBTMode();
                }
            }
        }
    }

    global.schoolDNAEngine = new SchoolDNAEngine();
})(window);
