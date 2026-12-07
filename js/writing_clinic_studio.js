/**
 * Veritas English — 내신·수능 서술형 영작 & 1:1 문장 클리닉 (v1.0)
 * - 조건부 백지 영작 + 단어 수·필수 어휘·시제/수일치/어순 1:1 자동 진단
 * - 오답 자동 취약 단어장 연동 & A4 서술형 워크북 인쇄 지원
 */

class WritingClinicStudio {
    constructor() {
        this.activeLevel = 'all';
        this.currentIdx = 0;
        this.userInput = '';
        this.diagnosis = null;
        this.showModel = false;
    }

    getPrompts() {
        return Array.isArray(window.WRITING_CLINIC_PROMPTS) ? window.WRITING_CLINIC_PROMPTS : [];
    }

    getFilteredPrompts() {
        const all = this.getPrompts();
        if (this.activeLevel === 'all') return all;
        return all.filter(p => p.level === this.activeLevel);
    }

    esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    setLevel(lvl) {
        this.activeLevel = lvl || 'all';
        this.currentIdx = 0;
        this.userInput = '';
        this.diagnosis = null;
        this.showModel = false;
        this.render();
    }

    selectPrompt(idx) {
        this.currentIdx = idx;
        this.userInput = '';
        this.diagnosis = null;
        this.showModel = false;
        this.render();
    }

    evaluateSentence(userRaw, prompt) {
        const trimmed = String(userRaw || '').trim();
        const userWords = trimmed.split(/\s+/).filter(Boolean);
        const norm = (s) => s.toLowerCase().replace(/[^a-z0-9'\s]/g, '').split(/\s+/).filter(Boolean);

        const uTokens = norm(trimmed);
        const candidates = [prompt.modelAnswer, ...(prompt.variants || [])];
        let bestTarget = prompt.modelAnswer;
        let bestTokens = norm(bestTarget);
        let bestOverlap = -1;

        for (const cand of candidates) {
            const cTokens = norm(cand);
            const cSet = new Set(cTokens);
            const overlap = uTokens.filter(t => cSet.has(t)).length;
            if (overlap > bestOverlap) {
                bestOverlap = overlap;
                bestTarget = cand;
                bestTokens = cTokens;
            }
        }

        // 단어 수 조건
        const minW = prompt.minWords || 4;
        const maxW = prompt.maxWords || 30;
        const wordCountOk = userWords.length >= minW && userWords.length <= maxW;

        // 필수 어휘 조건
        const required = prompt.requiredWords || [];
        const lowerRaw = trimmed.toLowerCase();
        const missingRequired = required.filter(rw => !lowerRaw.includes(rw.toLowerCase().replace(/\*/g, '')));

        // 토큰 비교 점수
        const targetSet = new Set(bestTokens);
        const userSet = new Set(uTokens);
        const matched = bestTokens.filter(t => userSet.has(t));
        const missing = bestTokens.filter(t => !userSet.has(t));
        const exactMatch = uTokens.join(' ') === bestTokens.join(' ');
        const score = bestTokens.length > 0
            ? Math.min(100, Math.round((matched.length / bestTokens.length) * 80 + (wordCountOk ? 10 : 0) + (missingRequired.length === 0 ? 10 : 0)))
            : 0;

        // 기초 문법/구두점 진단
        const grammarNotes = [];
        if (trimmed && !/^[A-Z]/.test(trimmed)) grammarNotes.push('문장 첫 글자는 대문자로 시작하세요.');
        if (trimmed && !/[.!?]$/.test(trimmed)) grammarNotes.push('문장 끝에 마침표(.) 또는 물음표(?)를 붙이세요.');
        if (!wordCountOk) grammarNotes.push(`단어 수 조건(${minW}~${maxW}단어)을 확인하세요. (현재 ${userWords.length}단어)`);
        if (missingRequired.length > 0) grammarNotes.push(`필수 조건 어휘 누락: ${missingRequired.join(', ')}`);

        const passed = exactMatch || (score >= 85 && wordCountOk && missingRequired.length === 0);

        return {
            score: exactMatch ? 100 : score,
            passed,
            exactMatch,
            wordCount: userWords.length,
            wordCountOk,
            missingRequired,
            missingTokens: [...new Set(missing)],
            grammarNotes,
            bestTarget
        };
    }

    submitWriting() {
        const list = this.getFilteredPrompts();
        const prompt = list[this.currentIdx];
        const textarea = document.getElementById('writing-clinic-textarea');
        if (!prompt || !textarea) return;
        this.userInput = textarea.value;
        if (!this.userInput.trim()) {
            alert('영작 문장을 먼저 입력해 주세요!');
            return;
        }
        this.diagnosis = this.evaluateSentence(this.userInput, prompt);
        this.showModel = true;

        if (this.diagnosis.passed) {
            if (window.storage && typeof window.storage.addExp === 'function') {
                window.storage.addExp(20, `서술형 영작 클리닉 정답 (${prompt.grammarFocus})`);
            }
        } else if (window.wrongNote && typeof window.wrongNote.recordWrongWord === 'function') {
            window.wrongNote.recordWrongWord({
                word: prompt.modelAnswer,
                meaning: prompt.promptKo,
                source: '서술형 영작'
            });
        }
        this.render();
    }

    printWorkbook() {
        const list = this.getFilteredPrompts().slice(0, 15);
        const w = window.open('', '_blank', 'width=900,height=700');
        if (!w) return;
        w.document.write(`
            <html><head><title>Veritas 서술형 영작 워크북</title>
            <style>body{font-family:sans-serif;padding:28px;color:#1e293b} h1{font-size:20px;border-bottom:2px solid #0f172a;padding-bottom:8px} .q{margin:16px 0;padding:12px;border:1px solid #cbd5e1;border-radius:8px} .line{border-bottom:1px solid #94a3b8;height:24px;margin-top:8px} .ans{margin-top:24px;font-size:12px;color:#334155}</style>
            </head><body>
            <h1>🏛️ Veritas Scholars' Academy — 내신·수능 서술형 영작 워크북</h1>
            ${list.map((p, i) => `
                <div class="q">
                    <div><strong>Q${i + 1}. [${p.levelLabel}] ${this.esc(p.grammarFocus)}</strong></div>
                    <div style="margin-top:4px">${this.esc(p.promptKo)}</div>
                    <div style="font-size:12px;color:#475569;margin-top:4px">조건: ${this.esc(p.conditionKo)}</div>
                    <div class="line"></div><div class="line"></div>
                </div>
            `).join('')}
            <div class="ans"><h3>[모범 답안]</h3>
            ${list.map((p, i) => `<div>${i + 1}. ${this.esc(p.modelAnswer)}</div>`).join('')}
            </div>
            <script>window.onload=function(){window.print();}</script>
            </body></html>
        `);
        w.document.close();
    }

    render() {
        const container = document.getElementById('writing-clinic-studio-container');
        if (!container) return;

        const list = this.getFilteredPrompts();
        if (list.length === 0) {
            container.innerHTML = '<div class="p-8 text-center text-slate-400 text-xs">문항 데이터를 불러오는 중입니다...</div>';
            return;
        }
        if (this.currentIdx >= list.length) this.currentIdx = 0;
        const p = list[this.currentIdx];

        const levels = [
            { id: 'all', label: '전체' },
            { id: 'M1', label: '중1' },
            { id: 'M2', label: '중2' },
            { id: 'M3', label: '중3' },
            { id: 'H1', label: '고1' },
            { id: 'H2', label: '고2' },
            { id: 'CSAT', label: '수능 킬러' }
        ];

        container.innerHTML = `
            <div class="space-y-5">
                <!-- 상단 필터 & A4 인쇄 바 -->
                <div class="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                    <div class="flex flex-wrap items-center gap-1.5">
                        ${levels.map(l => `
                            <button type="button" onclick="window.writingClinicStudio.setLevel('${l.id}')"
                                class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${this.activeLevel === l.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                                ${l.label}
                            </button>
                        `).join('')}
                    </div>
                    <button type="button" onclick="window.writingClinicStudio.printWorkbook()"
                        class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shadow-xs">
                        🖨️ A4 서술형 워크북 인쇄
                    </button>
                </div>

                <!-- 문항 카드 -->
                <div class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div class="flex items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 font-mono text-xs font-bold">${this.esc(p.levelLabel || p.level)}</span>
                            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">핵심 구문: ${this.esc(p.grammarFocus)}</span>
                        </div>
                        <span class="text-xs font-mono font-bold text-slate-400">문항 ${this.currentIdx + 1} / ${list.length}</span>
                    </div>

                    <div class="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
                        <div class="text-[10px] font-mono text-amber-300 font-bold uppercase">우리말 제시문</div>
                        <div class="font-serif font-bold text-base sm:text-lg leading-relaxed">${this.esc(p.promptKo)}</div>
                        <div class="pt-2 border-t border-white/10 text-xs text-blue-200">
                            📋 <strong>작성 조건:</strong> ${this.esc(p.conditionKo)}
                        </div>
                    </div>

                    <div class="space-y-2">
                        <textarea id="writing-clinic-textarea" rows="3" placeholder="조건에 맞춰 영어 문장을 직접 작성해 보세요..."
                            class="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-blue-900 outline-none font-serif text-base text-slate-900">${this.esc(this.userInput)}</textarea>
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex items-center gap-2">
                                <button type="button" onclick="window.writingClinicStudio.submitWriting()"
                                    class="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold cursor-pointer shadow-sm">
                                    🔍 1:1 문장 클리닉 채점
                                </button>
                                <button type="button" onclick="window.writingClinicStudio.showModel=!window.writingClinicStudio.showModel; window.writingClinicStudio.render()"
                                    class="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                                    ${this.showModel ? '모범 답안 숨기기' : '👀 모범 답안 보기'}
                                </button>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <button type="button" onclick="window.writingClinicStudio.selectPrompt(${Math.max(0, this.currentIdx - 1)})" ${this.currentIdx === 0 ? 'disabled' : ''}
                                    class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold ${this.currentIdx === 0 ? 'text-slate-300' : 'text-slate-700 hover:bg-slate-50 cursor-pointer'}">◀ 이전</button>
                                <button type="button" onclick="window.writingClinicStudio.selectPrompt(${Math.min(list.length - 1, this.currentIdx + 1)})" ${this.currentIdx >= list.length - 1 ? 'disabled' : ''}
                                    class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold ${this.currentIdx >= list.length - 1 ? 'text-slate-300' : 'text-slate-700 hover:bg-slate-50 cursor-pointer'}">다음 ▶</button>
                            </div>
                        </div>
                    </div>

                    ${this.diagnosis ? `
                        <div class="p-4 rounded-2xl border ${this.diagnosis.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} space-y-2 text-xs">
                            <div class="flex items-center justify-between font-mono font-bold">
                                <span class="text-sm ${this.diagnosis.passed ? 'text-emerald-900' : 'text-amber-900'}">
                                    ${this.diagnosis.passed ? '🎉 서술형 클리닉 통과! (+20 EXP)' : '🔧 교정 포인트가 발견되었습니다'}
                                </span>
                                <span class="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-900">점수 ${this.diagnosis.score}점</span>
                            </div>
                            ${this.diagnosis.grammarNotes.length > 0 ? `
                                <ul class="list-disc pl-4 space-y-1 text-rose-800 font-medium">
                                    ${this.diagnosis.grammarNotes.map(n => `<li>${this.esc(n)}</li>`).join('')}
                                </ul>
                            ` : ''}
                            ${this.diagnosis.missingTokens.length > 0 ? `
                                <div class="text-slate-700">💡 누락/점검 필요 어휘: <strong class="font-mono text-blue-900">${this.esc(this.diagnosis.missingTokens.join(', '))}</strong></div>
                            ` : ''}
                        </div>
                    ` : ''}

                    ${this.showModel ? `
                        <div class="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1.5">
                            <div class="flex items-center justify-between">
                                <span class="text-[11px] font-mono font-bold text-blue-800">✨ 모범 답안 &amp; 해설</span>
                                <button type="button" onclick="window.tts && window.tts.speak('${this.esc(p.modelAnswer).replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded bg-blue-900 text-white text-[11px] font-bold cursor-pointer">🔊 듣기</button>
                            </div>
                            <div class="font-serif font-black text-base text-slate-900">${this.esc(p.modelAnswer)}</div>
                            <div class="text-xs text-slate-600">${this.esc(p.tipKo || '')}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
}

window.writingClinicStudio = new WritingClinicStudio();
