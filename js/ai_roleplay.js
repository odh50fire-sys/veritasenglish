/**
 * Veritas English — AI 상황별 프리토킹 롤플레이 시뮬레이터 (v2.0)
 * - 4대 카테고리 × 10종 = 총 40종 실전 시나리오
 * - 음성(SpeechRecognition) + 텍스트 실시간 티키타카 + 1:1 문법/뉘앙스 코칭
 * - v2.0 고도화: 전체 대화 오디오 드라마 연속 재생 + 나만의 말하기 교정 노트 + 자유 대화 연장 모드
 */

class AiRoleplayEngine {
    constructor() {
        this.activeCategory = 'all';
        this.catalogTab = 'scenarios'; // 'scenarios' | 'corrections'
        this.currentScenario = null;
        this.turnIdx = 0;
        this.messages = [];
        this.showHints = false;
        this.isListening = false;
        this.completedIds = this.loadCompleted();
        this.corrections = this.loadCorrections();

        // 오디오 드라마 연속 재생 상태
        this.isDramaPlaying = false;
        this.dramaPlayIdx = -1;
        this.dramaSessionId = 0;

        // 자유 대화 연장 상태
        this.extraFollowUpAdded = false;
    }

    getScenarios() {
        return Array.isArray(window.AI_ROLEPLAY_SCENARIOS) ? window.AI_ROLEPLAY_SCENARIOS : [];
    }

    getUid() {
        return (window.storage && window.storage.userRegistry && window.storage.userRegistry.activeUserId) || 'user_default';
    }

    loadCompleted() {
        try {
            const raw = localStorage.getItem(`veritas_${this.getUid()}_roleplay_done`);
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    }

    saveCompleted(id) {
        if (!this.completedIds.includes(id)) this.completedIds.push(id);
        try {
            localStorage.setItem(`veritas_${this.getUid()}_roleplay_done`, JSON.stringify(this.completedIds));
        } catch (e) {}
    }

    loadCorrections() {
        try {
            const raw = localStorage.getItem(`veritas_${this.getUid()}_roleplay_corrections`);
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    }

    saveCorrections() {
        try {
            localStorage.setItem(`veritas_${this.getUid()}_roleplay_corrections`, JSON.stringify(this.corrections));
        } catch (e) {}
    }

    saveCorrectionItem(msgIdx) {
        const m = this.messages[msgIdx];
        if (!m || m.role !== 'user' || !m.feedback) return;
        const scTitle = this.currentScenario ? this.currentScenario.titleKo : '롤플레이';
        const entry = {
            id: `corr-${Date.now()}-${msgIdx}`,
            scenarioTitle: scTitle,
            userText: m.text,
            nativeText: m.feedback.nativeUpgrade,
            nativeKo: m.feedback.nativeUpgradeKo,
            coachTip: m.feedback.coachTip,
            savedAt: new Date().toISOString().slice(0, 10)
        };
        const dup = this.corrections.some(c => c.userText === entry.userText && c.nativeText === entry.nativeText);
        if (!dup) {
            this.corrections.unshift(entry);
            this.saveCorrections();
        }
        m.savedToNote = true;
        this.renderModal();
    }

    deleteCorrectionItem(id) {
        this.corrections = this.corrections.filter(c => c.id !== id);
        this.saveCorrections();
        this.renderCatalog();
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

    setCatalogTab(tab) {
        this.catalogTab = tab || 'scenarios';
        this.renderCatalog();
    }

    renderCatalog() {
        const container = document.getElementById('ai-roleplay-catalog-container');
        if (!container) return;

        const all = this.getScenarios();
        this.corrections = this.loadCorrections();
        const cats = [
            { id: 'all', label: `전체 (${all.length}종)` },
            { id: 'travel', label: '✈️ 여행·생존 (10)' },
            { id: 'campus', label: '🏫 학교·캠퍼스 (10)' },
            { id: 'daily', label: '💬 일상·사교 (10)' },
            { id: 'business', label: '💼 면접·비즈니스 (10)' }
        ];

        const filtered = all.filter(s => this.activeCategory === 'all' || s.category === this.activeCategory);

        const topTabsHtml = `
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div class="flex items-center gap-2">
                    <button type="button" onclick="window.aiRoleplayEngine.setCatalogTab('scenarios')"
                        class="px-3.5 py-2 rounded-xl text-xs font-serif font-bold cursor-pointer ${this.catalogTab === 'scenarios' ? 'bg-blue-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}">
                        🎭 실전 시나리오 (${all.length}종)
                    </button>
                    <button type="button" onclick="window.aiRoleplayEngine.setCatalogTab('corrections')"
                        class="px-3.5 py-2 rounded-xl text-xs font-serif font-bold cursor-pointer ${this.catalogTab === 'corrections' ? 'bg-blue-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}">
                        📝 내 말하기 교정 노트 (${this.corrections.length})
                    </button>
                </div>
                <span class="text-[11px] font-mono text-slate-500">완주 ${this.completedIds.length}/${all.length} 시나리오</span>
            </div>
        `;

        if (this.catalogTab === 'corrections') {
            container.innerHTML = `
                <div class="space-y-4">
                    ${topTabsHtml}
                    ${this.corrections.length === 0 ? `
                        <div class="p-10 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-2">
                            <div class="text-3xl">📝</div>
                            <div class="font-serif font-bold text-sm text-slate-700">저장된 말하기 교정 노트가 아직 없습니다.</div>
                            <p class="text-xs text-slate-500">AI 롤플레이 중 [📌 교정 노트 저장] 버튼을 누르면 내 문장과 원어민 추천 문장이 이곳에 정리됩니다!</p>
                        </div>
                    ` : `
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            ${this.corrections.map(c => `
                                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
                                    <div class="flex items-center justify-between text-[11px]">
                                        <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 font-bold">${this.esc(c.scenarioTitle)}</span>
                                        <button type="button" onclick="window.aiRoleplayEngine.deleteCorrectionItem('${c.id}')" class="text-slate-400 hover:text-rose-600 font-bold cursor-pointer">삭제</button>
                                    </div>
                                    <div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                                        <span class="font-bold text-rose-800 block mb-0.5">내 표현:</span>
                                        <span class="text-slate-800">"${this.esc(c.userText)}"</span>
                                    </div>
                                    <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="font-bold text-emerald-800">✨ 원어민 추천 문장:</span>
                                            <div class="flex items-center gap-1">
                                                <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(c.nativeText)}')" class="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold cursor-pointer">🔊</button>
                                                <button type="button" onclick="window.shadowingEngine && window.shadowingEngine.openPracticeModal({targetText:'${this.escArg(c.nativeText)}', meaning:'${this.escArg(c.nativeKo)}', title:'교정 노트 섀도잉'})" class="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold cursor-pointer">🎙️</button>
                                            </div>
                                        </div>
                                        <div class="font-serif font-bold text-slate-900">"${this.esc(c.nativeText)}"</div>
                                        <div class="text-slate-600">${this.esc(c.nativeKo)}</div>
                                    </div>
                                    <div class="text-[11px] text-slate-500">💡 ${this.esc(c.coachTip)}</div>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="space-y-4">
                ${topTabsHtml}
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
        this.stopDramaReplay();
        this.currentScenario = sc;
        this.turnIdx = 0;
        this.showHints = false;
        this.extraFollowUpAdded = false;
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
        this.stopDramaReplay();
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
        const modal = document.getElementById('modal-ai-roleplay');
        if (modal) modal.remove();
        document.body.style.overflow = '';
        this.renderCatalog();
    }

    stopDramaReplay() {
        this.dramaSessionId++;
        this.isDramaPlaying = false;
        this.dramaPlayIdx = -1;
        if (window.tts && typeof window.tts.stop === 'function') window.tts.stop();
    }

    toggleDramaReplay() {
        if (this.isDramaPlaying) {
            this.stopDramaReplay();
            this.renderModal();
            return;
        }
        if (!this.messages || this.messages.length === 0) return;
        this.isDramaPlaying = true;
        const session = ++this.dramaSessionId;
        this.playDramaStep(0, session);
    }

    playDramaStep(idx, session) {
        if (session !== this.dramaSessionId) return;
        if (idx >= this.messages.length) {
            this.isDramaPlaying = false;
            this.dramaPlayIdx = -1;
            this.renderModal();
            return;
        }
        this.dramaPlayIdx = idx;
        this.renderModal();

        const msg = this.messages[idx];
        const lineToSpeak = msg.role === 'partner'
            ? msg.en
            : (msg.feedback && msg.feedback.nativeUpgrade ? msg.feedback.nativeUpgrade : msg.text);
        const pitch = msg.role === 'partner' ? 1.06 : 0.94;

        if (window.tts && typeof window.tts.speak === 'function') {
            window.tts.speak(lineToSpeak, {
                pitch,
                onEnd: () => {
                    if (session !== this.dramaSessionId) return;
                    setTimeout(() => this.playDramaStep(idx + 1, session), 380);
                }
            });
        } else {
            this.isDramaPlaying = false;
            this.dramaPlayIdx = -1;
            this.renderModal();
        }
    }

    startExtraFollowUp() {
        if (!this.currentScenario || this.extraFollowUpAdded) return;
        this.stopDramaReplay();
        this.extraFollowUpAdded = true;
        const followUpTurn = {
            partnerEn: `By the way, that was super clear! One quick extra question: what do you like most about this situation in real life?`,
            partnerKo: `그나저나 방금 정말 자연스러웠어요! 보너스 질문 하나만 더: 실제 상황이라면 어떤 점이 제일 좋을 것 같나요?`,
            userGoalKo: `자유 대화: 나만의 생각이나 느낌을 1문장으로 자유롭게 영어로 말해 보기`,
            targetPhrase: '',
            modelReplyEn: `Honestly, I love how natural and relaxed everything feels when people communicate openly.`,
            modelReplyKo: `솔직히 서로 편하게 소통할 때 느껴지는 자연스러운 분위기가 제일 좋아요.`
        };
        this.activeFollowUpTurn = followUpTurn;
        this.messages.push({ role: 'partner', en: followUpTurn.partnerEn, ko: followUpTurn.partnerKo });
        this.renderModal();
        if (window.tts) window.tts.speak(followUpTurn.partnerEn);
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

        const isBonusTurn = this.turnIdx >= sc.turns.length && this.activeFollowUpTurn;
        const curTurn = isBonusTurn ? this.activeFollowUpTurn : sc.turns[this.turnIdx];
        const feedback = this.analyzeUserReply(text, curTurn);
        this.messages.push({ role: 'user', text, feedback, savedToNote: false });

        if (isBonusTurn) {
            this.activeFollowUpTurn = null;
            if (window.storage && typeof window.storage.addExp === 'function') {
                window.storage.addExp(10, `AI 롤플레이 보너스 자유대화 (${sc.titleKo})`);
            }
            this.showHints = false;
            this.renderModal();
            return;
        }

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
        const isBonusTurn = this.turnIdx >= (this.currentScenario?.turns.length || 0) && this.activeFollowUpTurn;
        const curTurn = isBonusTurn ? this.activeFollowUpTurn : this.currentScenario?.turns[this.turnIdx];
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

        const isBonusTurn = this.turnIdx >= sc.turns.length && Boolean(this.activeFollowUpTurn);
        const isFinished = this.turnIdx >= sc.turns.length && !this.activeFollowUpTurn;
        const curTurn = isBonusTurn ? this.activeFollowUpTurn : (!isFinished ? sc.turns[this.turnIdx] : null);

        modal.innerHTML = `
            <div class="w-full max-w-3xl h-[90vh] bg-slate-50 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col">
                <div class="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div>
                        <div class="text-[10px] font-mono text-amber-300 font-bold">${this.esc(sc.categoryLabel)} • TURN ${Math.min(this.turnIdx + 1, sc.turns.length)}/${sc.turns.length}</div>
                        <h3 class="font-serif font-black text-base">${sc.icon || '🎭'} ${this.esc(sc.titleKo)}</h3>
                    </div>
                    <div class="flex items-center gap-2">
                        ${this.messages.length >= 2 ? `
                            <button type="button" onclick="window.aiRoleplayEngine.toggleDramaReplay()"
                                class="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${this.isDramaPlaying ? 'bg-rose-600 text-white animate-pulse' : 'bg-amber-400 text-slate-950 hover:bg-amber-300'}">
                                ${this.isDramaPlaying ? '⏸ 오디오 드라마 정지' : '🎭 전체 오디오 드라마 재생'}
                            </button>
                        ` : ''}
                        <button type="button" onclick="window.aiRoleplayEngine.closeModal()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer">✕</button>
                    </div>
                </div>

                <div class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                    ${this.messages.map((m, mIdx) => {
                        const isPlayingNow = this.dramaPlayIdx === mIdx;
                        if (m.role === 'partner') {
                            return `
                                <div class="flex items-start gap-2.5">
                                    <div class="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-sm shrink-0">🗣️</div>
                                    <div class="bg-white border ${isPlayingNow ? 'border-amber-400 ring-2 ring-amber-300' : 'border-slate-200'} rounded-2xl rounded-tl-none p-3.5 max-w-[85%] shadow-2xs space-y-1 transition-all">
                                        <div class="font-serif font-bold text-sm text-slate-900">"${this.esc(m.en)}"</div>
                                        <div class="text-xs text-slate-500">${this.esc(m.ko)}</div>
                                        <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(m.en)}')" class="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer">🔊 다시 듣기</button>
                                    </div>
                                </div>
                            `;
                        }
                        return `
                            <div class="flex flex-col items-end space-y-1.5">
                                <div class="bg-blue-900 ${isPlayingNow ? 'ring-2 ring-amber-300' : ''} text-white rounded-2xl rounded-tr-none p-3.5 max-w-[85%] shadow-xs text-sm font-serif transition-all">
                                    "${this.esc(m.text)}"
                                </div>
                                ${m.feedback ? `
                                    <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 max-w-[85%] text-[11px] text-emerald-950 space-y-1.5">
                                        <div>💡 <strong>AI 코칭:</strong> ${this.esc(m.feedback.coachTip)}</div>
                                        <div class="flex items-center justify-between gap-2 pt-1 border-t border-emerald-200/70">
                                            <span>✨ <strong>원어민 추천:</strong> "${this.esc(m.feedback.nativeUpgrade)}"</span>
                                            <button type="button" onclick="window.tts && window.tts.speak('${this.escArg(m.feedback.nativeUpgrade)}')" class="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold cursor-pointer shrink-0">🔊</button>
                                        </div>
                                        <div class="flex justify-end">
                                            <button type="button" onclick="window.aiRoleplayEngine.saveCorrectionItem(${mIdx})" ${m.savedToNote ? 'disabled' : ''}
                                                class="px-2.5 py-0.5 rounded-lg text-[10px] font-bold ${m.savedToNote ? 'bg-slate-200 text-slate-600' : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'}">
                                                ${m.savedToNote ? '✓ 교정 노트 저장됨' : '📌 내 말하기 교정 노트 저장'}
                                            </button>
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}

                    ${isFinished ? `
                        <div class="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-center space-y-3 mt-4">
                            <div class="text-2xl">🎉</div>
                            <div class="font-serif font-black text-base">롤플레이 미션 완주! (+35 EXP 적립)</div>
                            <div class="text-xs text-emerald-100">상단 [🎭 전체 오디오 드라마 재생]으로 원어민과 내 추천 문장을 통째로 복습해 보세요!</div>
                            ${!this.extraFollowUpAdded ? `
                                <button type="button" onclick="window.aiRoleplayEngine.startExtraFollowUp()"
                                    class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-serif font-black cursor-pointer shadow-xs">
                                    💬 보너스 자유 후속 대화 이어하기 (+10 EXP)
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}
                </div>

                ${!isFinished && curTurn ? `
                    <div class="p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-bold text-indigo-900">🎯 ${isBonusTurn ? '보너스 자유대화' : '내 차례 미션'}: ${this.esc(curTurn.userGoalKo)}</span>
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
