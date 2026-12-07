/**
 * Veritas English — AI 상황별 프리토킹 롤플레이 시뮬레이터 (v1.0)
 * - 4대 카테고리 × 10종 = 총 40종 실전 시나리오
 * - 음성(SpeechRecognition) + 텍스트 실시간 티키타카 + 1:1 문법/뉘앙스 코칭 피드백
 */

class AiRoleplayEngine {
    constructor() {
        this.activeCategory = 'all';
        this.currentScenario = null;
        this.turnIdx = 0;
        this.messages = [];
        this.showHints = false;
        this.isListening = false;
        this.completedIds = this.loadCompleted();
    }

    getScenarios() {
        return Array.isArray(window.AI_ROLEPLAY_SCENARIOS) ? window.AI_ROLEPLAY_SCENARIOS : [];
    }

    loadCompleted() {
        try {
            const uid = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
            const raw = localStorage.getItem(`veritas_${uid}_roleplay_done`);
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    }

    saveCompleted(id) {
        if (!this.completedIds.includes(id)) this.completedIds.push(id);
        try {
            const uid = (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
            localStorage.setItem(`veritas_${uid}_roleplay_done`, JSON.stringify(this.completedIds));
        } catch (e) {}
    }

    esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    escArg(s) {
        return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
    }

    setCategory(cat) {
        this.activeCategory = cat || 'all';
        this.renderCatalog();
    }

    renderCatalog() {
        const container = document.getElementById('ai-roleplay-catalog-container');
        if (!container) return;

        const all = this.getScenarios();
        const cats = [
            { id: 'all', label: `전체 (${all.length}종)` },
            { id: 'travel', label: '✈️ 여행·생존 (10)' },
            { id: 'campus', label: '🏫 학교·캠퍼스 (10)' },
            { id: 'daily', label: '💬 일상·사교 (10)' },
            { id: 'business', label: '💼 면접·비즈니스 (10)' }
        ];

        const filtered = all.filter(s => this.activeCategory === 'all' || s.category === this.activeCategory);

        container.innerHTML = `
            <div class="space-y-4">
                <div class="flex flex-wrap items-center gap-1.5">
                    ${cats.map(c => `
                        <button type="button" onclick="window.aiRoleplayEngine.setCategory('${c.id}')"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${this.activeCategory === c.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}">
                            ${c.label}
                        </button>
                    `).join('')}
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3.5">
                    ${filtered.map(s => {
                        const isDone = this.completedIds.includes(s.id);
                        return `
                            <div class="bg-white rounded-2xl border ${isDone ? 'border-emerald-200 bg-emerald-50/15' : 'border-slate-200 hover:border-blue-900'} p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3">
                                <div>
                                    <div class="flex items-center justify-between gap-2 mb-1.5">
                                        <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 text-[10px] font-bold">${this.esc(s.categoryLabel)}</span>
                                        ${isDone ? '<span class="text-[11px] font-bold text-emerald-700">✅ 완료</span>' : `<span class="text-[10px] font-mono text-slate-400">Lv.${s.level || 4} • ${(s.turns || []).length}턴</span>`}
                                    </div>
                                    <h4 class="font-serif font-black text-base text-slate-900">${s.icon || '🎭'} ${this.esc(s.titleKo)}</h4>
                                    <p class="text-xs text-slate-500 mt-1">${this.esc(s.descKo)}</p>
                                    <div class="flex flex-wrap gap-1 mt-2">
                                        ${(s.keyPhrases || []).map(kp => `<span class="px-2 py-0.5 rounded bg-blue-50 text-blue-900 text-[10px] font-mono font-bold">${this.esc(kp)}</span>`).join('')}
                                    </div>
                                </div>
                                <button type="button" onclick="window.aiRoleplayEngine.openScenario('${s.id}')"
                                    class="w-full py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-serif font-bold cursor-pointer">
                                    🎙️ 실전 롤플레이 시작하기 →
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    openScenario(id) {
        const sc = this.getScenarios().find(s => s.id === id);
        if (!sc) return;
        this.currentScenario = sc;
        this.turnIdx = 0;
        this.showHints = false;
        const firstTurn = sc.turns[0];
        this.messages = [
            { role: 'partner', en: firstTurn.partnerEn, ko: firstTurn.partnerKo }
        ];

        let modal = document.getElementById('modal-ai-roleplay');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-ai-roleplay';
            modal.className = 'fixed inset-0 z-[9965] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
            document.body.appendChild(modal);
        }
        document.body.style.overflow = 'hidden';
        this.renderModal();
        if (window.tts) window.tts.speak(firstTurn.partnerEn);
    }

    closeModal() {
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
        const modal = document.getElementById('modal-ai-roleplay');
        if (modal) modal.remove();
        document.body.style.overflow = '';
        this.renderCatalog();
    }

    analyzeUserReply(text, turn) {
        const clean = String(text || '').trim();
        const lower = clean.toLowerCase();
        const target = (turn.targetPhrase || '').toLowerCase();
        const usedTarget = target ? lower.includes(target.replace(/someone|something/g, '').trim().split(' ')[0]) : true;
        const wordCount = clean.split(/\s+/).filter(Boolean).length;

        const tips = [];
        if (wordCount < 3) tips.push('조금 더 완전한 문장으로 길게 말해 보면 훨씬 자연스러워요.');
        if (!usedTarget && turn.targetPhrase) tips.push(`핵심 표현 "${turn.targetPhrase}"을(를) 넣어보면 더 원어민답습니다!`);
        if (/^[a-z]/.test(clean)) tips.push('문장 첫 글자는 대문자로 쓰는 습관을 들여보세요.');

        return {
            usedTarget,
            nativeUpgrade: turn.modelReplyEn,
            nativeUpgradeKo: turn.modelReplyKo,
            coachTip: tips.length > 0 ? tips.join(' ') : '완벽한 원어민 톤과 자연스러운 문장 길이입니다! 👏'
        };
    }

    submitReply(textOverride = null) {
        const sc = this.currentScenario;
        if (!sc) return;
        const input = document.getElementById('roleplay-user-input');
        const text = textOverride !== null ? textOverride : (input ? input.value.trim() : '');
        if (!text) return;

        const curTurn = sc.turns[this.turnIdx];
        const feedback = this.analyzeUserReply(text, curTurn);
        this.messages.push({ role: 'user', text, feedback });

        this.turnIdx++;
        if (this.turnIdx < sc.turns.length) {
            const nextTurn = sc.turns[this.turnIdx];
            this.messages.push({ role: 'partner', en: nextTurn.partnerEn, ko: nextTurn.partnerKo });
            if (window.tts) setTimeout(() => window.tts.speak(nextTurn.partnerEn), 300);
        } else {
            this.saveCompleted(sc.id);
            if (window.storage) {
                if (typeof window.storage.recordHistoryLog === 'function') {
                    window.storage.recordHistoryLog({
                        type: 'speaking',
                        title: `AI 프리토킹 롤플레이: ${sc.titleKo}`,
                        detail: `${sc.turns.length}턴 실전 대화 완료`,
                        score: 100,
                        total: 100,
                        wordCount: sc.turns.length,
                        accuracy: 100,
                        actionTab: 'expressions'
                    });
                }
                if (typeof window.storage.addExp === 'function') {
                    window.storage.addExp(35, `AI 롤플레이 완주 (${sc.titleKo})`);
                }
            }
        }
        this.showHints = false;
        this.renderModal();
    }

    startVoiceReply() {
        if (!window.shadowingEngine || !window.shadowingEngine.isSupported()) {
            alert('현재 브라우저에서는 음성 인식이 제한되어 텍스트 입력 또는 힌트 칩 클릭으로 진행해 주세요!');
            return;
        }
        const curTurn = this.currentScenario?.turns[this.turnIdx];
        if (!curTurn) return;
        this.isListening = true;
        this.renderModal();
        window.shadowingEngine.startListening({
            targetText: curTurn.modelReplyEn,
            onResult: (res) => {
                this.isListening = false;
                if (res && res.spokenText) {
                    this.submitReply(res.spokenText);
                } else {
                    this.renderModal();
                }
            },
            onError: () => { this.isListening = false; this.renderModal(); },
            onEnd: () => { this.isListening = false; this.renderModal(); }
        });
    }

    renderModal() {
        const modal = document.getElementById('modal-ai-roleplay');
        const sc = this.currentScenario;
        if (!modal || !sc) return;

        const isFinished = this.turnIdx >= sc.turns.length;
        const curTurn = !isFinished ? sc.turns[this.turnIdx] : null;

        modal.innerHTML = `
            <div class="w-full max-w-3xl h-[90vh] bg-slate-50 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
                    <div>
                        <div class="text-[10px] font-mono text-amber-300 font-bold">${this.esc(sc.categoryLabel)} • TURN ${Math.min(this.turnIdx + 1, sc.turns.length)}/${sc.turns.length}</div>
                        <h3 class="font-serif font-black text-base">${sc.icon || '🎭'} ${this.esc(sc.titleKo)}</h3>
                    </div>
                    <button type="button" onclick="window.aiRoleplayEngine.closeModal()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">✕</button>
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                    ${this.messages.map(m => {
                        if (m.role === 'partner') {
                            return `
                                <div class="flex items-start gap-2.5">
                                    <div class="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-sm shrink-0">🗣️</div>
                                    <div class="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3.5 max-w-[85%] shadow-2xs space-y-1">
                                        <div class="font-serif font-bold text-sm text-slate-900">"${this.esc(m.en)}"</div>
                                        <div class="text-xs text-slate-500">${this.esc(m.ko)}</div>
                                        <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(m.en)}')" class="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer">🔊 다시 듣기</button>
                                    </div>
                                </div>
                            `;
                        }
                        return `
                            <div class="flex flex-col items-end space-y-1.5">
                                <div class="bg-blue-900 text-white rounded-2xl rounded-tr-none p-3.5 max-w-[85%] shadow-xs text-sm font-serif">
                                    "${this.esc(m.text)}"
                                </div>
                                ${m.feedback ? `
                                    <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 max-w-[85%] text-[11px] text-emerald-950 space-y-1">
                                        <div>💡 <strong>AI 코칭:</strong> ${this.esc(m.feedback.coachTip)}</div>
                                        <div class="flex items-center justify-between gap-2 pt-1 border-t border-emerald-200/70">
                                            <span>✨ <strong>원어민 추천:</strong> "${this.esc(m.feedback.nativeUpgrade)}"</span>
                                            <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(m.feedback.nativeUpgrade)}')" class="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold cursor-pointer shrink-0">🔊</button>
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}

                    ${isFinished ? `
                        <div class="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-center space-y-2 mt-4">
                            <div class="text-2xl">🎉</div>
                            <div class="font-serif font-black text-base">롤플레이 미션 완주! (+35 EXP 적립)</div>
                            <div class="text-xs text-emerald-100">대화 스크립트와 원어민 추천 문장을 다시 들어보며 입에 완전히 익혀 보세요.</div>
                        </div>
                    ` : ''}
                </div>

                ${!isFinished && curTurn ? `
                    <div class="p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-bold text-indigo-900">🎯 내 차례 미션: ${this.esc(curTurn.userGoalKo)}</span>
                            <button type="button" onclick="window.aiRoleplayEngine.showHints=!window.aiRoleplayEngine.showHints; window.aiRoleplayEngine.renderModal()"
                                class="text-xs font-bold text-amber-700 hover:underline cursor-pointer">
                                ${this.showHints ? '힌트 숨기기' : '💡 힌트·모범답안 보기'}
                            </button>
                        </div>
                        ${this.showHints ? `
                            <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs">
                                <span>추천 답변: <strong class="text-slate-900">"${this.esc(curTurn.modelReplyEn)}"</strong></span>
                                <button type="button" onclick="window.aiRoleplayEngine.submitReply('${this.escArg(curTurn.modelReplyEn)}')" class="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold cursor-pointer shrink-0">이 문장으로 말하기</button>
                            </div>
                        ` : ''}
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.aiRoleplayEngine.startVoiceReply()"
                                class="px-3.5 py-2.5 rounded-xl ${this.isListening ? 'bg-rose-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-bold cursor-pointer shrink-0">
                                ${this.isListening ? '🔴 듣는 중...' : '🎙️ 말하기'}
                            </button>
                            <input id="roleplay-user-input" type="text" placeholder="영어로 직접 입력하거나 마이크를 누르세요..."
                                onkeydown="if(event.key==='Enter') window.aiRoleplayEngine.submitReply()"
                                class="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs outline-none focus:border-blue-900">
                            <button type="button" onclick="window.aiRoleplayEngine.submitReply()"
                                class="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer shrink-0">
                                전송 →
                            </button>
                        </div>
                    </div>
                ` : `
                    <div class="p-4 bg-white border-t border-slate-200 flex justify-end shrink-0">
                        <button type="button" onclick="window.aiRoleplayEngine.closeModal()" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">목록으로 돌아가기</button>
                    </div>
                `}
            </div>
        `;
    }
}

window.aiRoleplayEngine = new AiRoleplayEngine();
