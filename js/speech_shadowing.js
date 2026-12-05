/**
 * Veritas English - 실시간 섀도잉(따라 말하기) & 발음 정확도 체크 엔진 (SpeechShadowingEngine)
 * Web Speech API (SpeechRecognition) 기반 단어별 발음 정밀 분석 + 축약형 동치 정규화 + 자가 섀도잉 안전 폴백
 */

class SpeechShadowingEngine {
    constructor() {
        this.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
        this.recognition = null;
        this.isListening = false;
        this.activeModalContext = null;
        this.selfTimerInterval = null;
    }

    isSupported() {
        return Boolean(this.SpeechRecognition);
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

    /**
     * 구어 축약형 정규화 및 텍스트 정제
     */
    normalizeForCompare(text) {
        if (!text) return '';
        let s = String(text).toLowerCase()
            .replace(/‿/g, ' ')
            .replace(/[’‘`]/g, "'")
            .replace(/[^a-z0-9'\s]/g, ' ');

        const expansions = [
            [/\bgonna\b/g, 'going to'],
            [/\bwanna\b/g, 'want to'],
            [/\bgotta\b/g, 'got to'],
            [/\bkinda\b/g, 'kind of'],
            [/\bsorta\b/g, 'sort of'],
            [/\blemme\b/g, 'let me'],
            [/\bgimme\b/g, 'give me'],
            [/\bi'm\b/g, 'i am'],
            [/\byou're\b/g, 'you are'],
            [/\bwe're\b/g, 'we are'],
            [/\bthey're\b/g, 'they are'],
            [/\bhe's\b/g, 'he is'],
            [/\bshe's\b/g, 'she is'],
            [/\bit's\b/g, 'it is'],
            [/\bthat's\b/g, 'that is'],
            [/\bthere's\b/g, 'there is'],
            [/\bwhat's\b/g, 'what is'],
            [/\bwho's\b/g, 'who is'],
            [/\blet's\b/g, 'let us'],
            [/\bdon't\b/g, 'do not'],
            [/\bdoesn't\b/g, 'does not'],
            [/\bdidn't\b/g, 'did not'],
            [/\bcan't\b/g, 'cannot'],
            [/\bcannot\b/g, 'cannot'],
            [/\bwon't\b/g, 'will not'],
            [/\bwouldn't\b/g, 'would not'],
            [/\bcouldn't\b/g, 'could not'],
            [/\bshouldn't\b/g, 'should not'],
            [/\bisn't\b/g, 'is not'],
            [/\baren't\b/g, 'are not'],
            [/\bwasn't\b/g, 'was not'],
            [/\bweren't\b/g, 'were not'],
            [/\bi've\b/g, 'i have'],
            [/\byou've\b/g, 'you have'],
            [/\bwe've\b/g, 'we have'],
            [/\bi'll\b/g, 'i will'],
            [/\byou'll\b/g, 'you will'],
            [/\bwe'll\b/g, 'we will'],
            [/\bi'd\b/g, 'i would'],
            [/\byou'd\b/g, 'you would'],
            [/\bcan not\b/g, 'cannot']
        ];

        expansions.forEach(([regex, rep]) => {
            s = s.replace(regex, rep);
        });

        return s.replace(/'/g, '').replace(/\s+/g, ' ').trim();
    }

    levenshtein(a, b) {
        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;
        const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
        for (let i = 0; i <= a.length; i++) dp[i][0] = i;
        for (let j = 0; j <= b.length; j++) dp[0][j] = j;
        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length][b.length];
    }

    /**
     * 목표 문장과 사용자 발화 텍스트 정밀 비교 채점
     */
    evaluatePronunciation(targetText, spokenText, requiredPhrase = '') {
        const displayWords = String(targetText || '').replace(/‿/g, ' ').trim().split(/\s+/).filter(Boolean);
        const normSpoken = this.normalizeForCompare(spokenText);
        const spokenTokens = normSpoken ? normSpoken.split(' ').filter(Boolean) : [];
        const spokenUsed = new Array(spokenTokens.length).fill(false);

        let earnedPoints = 0;
        const wordsResult = displayWords.map(rawWord => {
            const normTargetChunk = this.normalizeForCompare(rawWord);
            const targetParts = normTargetChunk ? normTargetChunk.split(' ').filter(Boolean) : [];
            if (targetParts.length === 0) {
                earnedPoints += 1;
                return { text: rawWord, status: 'exact' };
            }

            let exactCount = 0;
            let closeCount = 0;

            targetParts.forEach(part => {
                // 1순위: 정확 일치
                let foundIdx = spokenTokens.findIndex((tok, i) => !spokenUsed[i] && tok === part);
                if (foundIdx !== -1) {
                    spokenUsed[foundIdx] = true;
                    exactCount++;
                    return;
                }
                // 2순위: 유사 발음 (편집 거리 1~2 또는 긴 단어 접두사 일치)
                const maxDist = part.length >= 6 ? 2 : 1;
                foundIdx = spokenTokens.findIndex((tok, i) => {
                    if (spokenUsed[i]) return false;
                    if (part.length <= 2) return tok === part;
                    return this.levenshtein(tok, part) <= maxDist;
                });
                if (foundIdx !== -1) {
                    spokenUsed[foundIdx] = true;
                    closeCount++;
                }
            });

            if (exactCount === targetParts.length) {
                earnedPoints += 1;
                return { text: rawWord, status: 'exact' };
            }
            if (exactCount + closeCount > 0) {
                earnedPoints += 0.65;
                return { text: rawWord, status: 'close' };
            }
            return { text: rawWord, status: 'missed' };
        });

        const score = displayWords.length > 0
            ? Math.min(100, Math.round((earnedPoints / displayWords.length) * 100))
            : 0;

        // 핵심 표현 포함 여부 검사 (옵션)
        let phraseMatched = true;
        if (requiredPhrase && requiredPhrase.trim()) {
            const normPhrase = this.normalizeForCompare(requiredPhrase);
            if (normPhrase) {
                const phraseTokens = normPhrase.split(' ').filter(Boolean);
                const hit = phraseTokens.filter(pt =>
                    spokenTokens.some(st => st === pt || (pt.length >= 4 && this.levenshtein(st, pt) <= 1))
                ).length;
                phraseMatched = (hit / phraseTokens.length) >= 0.7;
            }
        }

        let grade = 'C';
        let gradeLabel = '한 번 더 또렷하게 따라 말해 보세요!';
        let gradeColor = 'text-rose-600 bg-rose-50 border-rose-200';
        if (score >= 90) {
            grade = 'S';
            gradeLabel = '원어민급 유창한 발음입니다! (Native Level)';
            gradeColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
        } else if (score >= 75) {
            grade = 'A';
            gradeLabel = '아주 자연스럽고 훌륭합니다! (Fluent)';
            gradeColor = 'text-blue-700 bg-blue-50 border-blue-200';
        } else if (score >= 55) {
            grade = 'B';
            gradeLabel = '핵심 단어는 잘 들렸어요! 빨간 단어만 다시 연습해 볼까요?';
            gradeColor = 'text-amber-700 bg-amber-50 border-amber-200';
        }

        return {
            score,
            grade,
            gradeLabel,
            gradeColor,
            passed: score >= 75,
            phraseMatched,
            spokenText: spokenText || '',
            words: wordsResult
        };
    }

    /**
     * 단어별 컬러 하이라이트 HTML 생성
     */
    renderEvaluatedWordsHtml(evalResult) {
        if (!evalResult || !Array.isArray(evalResult.words)) return '';
        return evalResult.words.map(w => {
            const safe = this.escapeHtml(w.text);
            if (w.status === 'exact') {
                return `<span class="inline-block px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold border border-emerald-200">${safe}</span>`;
            }
            if (w.status === 'close') {
                return `<span class="inline-block px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-semibold border border-amber-300" title="비슷하게 발음됨">${safe}</span>`;
            }
            return `<span class="inline-block px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold border border-rose-300 underline decoration-wavy" title="다시 연습 추천">${safe}</span>`;
        }).join(' ');
    }

    /**
     * 실시간 음성 인식 시작
     */
    startListening({ targetText = '', requiredPhrase = '', lang = null, onInterim = null, onResult = null, onError = null, onEnd = null } = {}) {
        if (!this.isSupported()) {
            if (typeof onError === 'function') {
                onError('UNSUPPORTED', '이 브라우저는 음성 인식을 지원하지 않습니다. 자가 섀도잉 체크 모드를 이용해 주세요.');
            }
            return false;
        }

        this.stopListening();
        if (window.tts && typeof window.tts.stop === 'function') {
            window.tts.stop();
        }

        const SpeechRec = this.SpeechRecognition;
        const rec = new SpeechRec();
        rec.lang = lang || (window.tts && window.tts.voiceLang) || 'en-US';
        rec.interimResults = true;
        rec.maxAlternatives = 3;
        rec.continuous = false;

        let finalTranscript = '';
        let bestInterim = '';
        let delivered = false;

        rec.onstart = () => {
            this.isListening = true;
        };

        rec.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const res = event.results[i];
                if (res.isFinal) {
                    // 여러 후보(alternatives) 중 목표 문장과 가장 높은 점수를 내는 후보 채택
                    let bestAlt = res[0].transcript;
                    if (targetText && res.length > 1) {
                        let bestScore = -1;
                        for (let a = 0; a < res.length; a++) {
                            const cand = res[a].transcript;
                            const ev = this.evaluatePronunciation(targetText, cand, requiredPhrase);
                            if (ev.score > bestScore) {
                                bestScore = ev.score;
                                bestAlt = cand;
                            }
                        }
                    }
                    finalTranscript += (finalTranscript ? ' ' : '') + bestAlt;
                } else {
                    interim += res[0].transcript;
                }
            }
            if (interim) bestInterim = interim;
            if (typeof onInterim === 'function') {
                onInterim((finalTranscript + ' ' + interim).trim());
            }
        };

        rec.onerror = (event) => {
            this.isListening = false;
            const errCode = event && event.error ? event.error : 'unknown';
            let msg = '음성 인식 중 오류가 발생했습니다. 다시 시도해 주세요.';
            if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
                msg = '마이크 권한이 차단되어 있습니다. 브라우저 주소창에서 마이크를 허용하거나 아래 자가 섀도잉 체크를 이용해 주세요.';
            } else if (errCode === 'no-speech') {
                msg = '음성이 감지되지 않았습니다. 마이크 가까이에서 또렷하게 말해 보세요.';
            } else if (errCode === 'audio-capture') {
                msg = '마이크 장치를 찾을 수 없습니다. 자가 섀도잉 체크 모드를 이용해 주세요.';
            }
            if (typeof onError === 'function') onError(errCode, msg);
        };

        rec.onend = () => {
            this.isListening = false;
            const spoken = (finalTranscript || bestInterim || '').trim();
            if (!delivered && spoken && typeof onResult === 'function') {
                delivered = true;
                const evalRes = this.evaluatePronunciation(targetText, spoken, requiredPhrase);
                onResult(evalRes);
            }
            if (typeof onEnd === 'function') onEnd(spoken);
        };

        this.recognition = rec;
        try {
            rec.start();
            return true;
        } catch (e) {
            this.isListening = false;
            if (typeof onError === 'function') onError('start-failed', '마이크 시작에 실패했습니다.');
            return false;
        }
    }

    stopListening() {
        if (this.recognition) {
            try { this.recognition.stop(); } catch (_) {}
            this.recognition = null;
        }
        this.isListening = false;
    }

    /**
     * 섀도잉 통과 시 EXP 보상 및 학습 이력 기록
     */
    rewardShadowingPass(label, score = 90) {
        if (!window.storage) return;
        const expAmt = score >= 90 ? 10 : 5;
        if (typeof window.storage.addExp === 'function') {
            window.storage.addExp(expAmt, `🎙️ 섀도잉 발음 통과 (${label})`);
        }
        if (typeof window.storage.recordHistoryLog === 'function') {
            window.storage.recordHistoryLog({
                type: 'native',
                title: `원어민 섀도잉 발음 체크: ${label}`,
                detail: `발음 정확도 ${score}% 달성`,
                score: score,
                total: 100,
                wordCount: 1,
                accuracy: score,
                actionTab: 'expressions'
            });
        }
        if (window.heatmapEngine && typeof window.heatmapEngine.render === 'function') {
            window.heatmapEngine.render();
        }
    }

    // ------------------------------------------------------------------------
    // 공용 섀도잉 발음 체크 모달 (플래시카드 등 어디서든 원클릭 호출)
    // ------------------------------------------------------------------------
    openPracticeModal({ targetText, meaning = '', title = '원어민 섀도잉 발음 체크', accent = null, onComplete = null } = {}) {
        if (!targetText) return;
        this.stopListening();
        if (this.selfTimerInterval) {
            clearInterval(this.selfTimerInterval);
            this.selfTimerInterval = null;
        }

        const activeAccent = accent || (window.tts && window.tts.voiceLang) || 'en-US';
        this.activeModalContext = { targetText, meaning, title, accent: activeAccent, onComplete, rewarded: false };

        let modal = document.getElementById('modal-veritas-shadowing');
        if (modal) modal.remove();

        modal = document.createElement('div');
        modal.id = 'modal-veritas-shadowing';
        modal.className = 'fixed inset-0 z-[9980] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
                <div class="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-5 flex items-center justify-between">
                    <div>
                        <div class="text-[10px] font-mono text-amber-300 uppercase tracking-wider font-bold">VERITAS SHADOWING STUDIO</div>
                        <h3 class="font-serif font-black text-lg">${this.escapeHtml(title)}</h3>
                    </div>
                    <button type="button" onclick="window.shadowingEngine.closePracticeModal()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-sm cursor-pointer">✕</button>
                </div>

                <div class="p-6 space-y-5">
                    <!-- 목표 문장 & 뜻 -->
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                        <div class="font-serif font-black text-xl text-slate-900 leading-snug" id="shadow-modal-target">
                            "${this.escapeHtml(targetText)}"
                        </div>
                        ${meaning ? `<div class="text-xs text-slate-600 font-medium">${this.escapeHtml(meaning)}</div>` : ''}
                    </div>

                    <!-- 배속 & 미/영 원어민 듣기 바 -->
                    <div class="flex flex-wrap items-center justify-center gap-2">
                        <button type="button" onclick="window.tts.speak(window.shadowingEngine.activeModalContext.targetText, { rate: 0.75 })"
                            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold cursor-pointer">
                            🐢 0.75x 느리게
                        </button>
                        <button type="button" onclick="window.tts.speak(window.shadowingEngine.activeModalContext.targetText, { rate: 1.0 })"
                            class="px-3.5 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-mono font-bold cursor-pointer shadow-xs">
                            🔊 1.0x 원어민 속도
                        </button>
                        <button type="button" onclick="window.tts.speak(window.shadowingEngine.activeModalContext.targetText, { rate: 1.2 })"
                            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold cursor-pointer">
                            ⚡ 1.2x 빠르게
                        </button>
                        <button type="button" data-tts-accent-short onclick="window.tts.toggleAccent(); window.tts.speak(window.shadowingEngine.activeModalContext.targetText);"
                            class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold cursor-pointer">
                            ${window.tts ? window.tts.getAccentLabel() : '🇺🇸 US'}
                        </button>
                    </div>

                    <!-- 마이크 발음 체크 버튼 -->
                    <div class="text-center space-y-2.5">
                        <button id="btn-shadow-modal-mic" type="button" onclick="window.shadowingEngine.toggleModalMic()"
                            class="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-serif font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98">
                            <span>🎙️</span>
                            <span id="shadow-modal-mic-label">마이크 누르고 따라 말하기</span>
                        </button>
                        <div id="shadow-modal-interim" class="text-xs text-slate-500 min-h-[18px] italic"></div>
                    </div>

                    <!-- 채점 결과 영역 -->
                    <div id="shadow-modal-result" class="hidden space-y-3"></div>

                    <!-- 마이크 미지원/조용한 공간용 자가 섀도잉 폴백 -->
                    <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                        <span class="text-slate-400">마이크 사용이 어려운 환경인가요?</span>
                        <button type="button" onclick="window.shadowingEngine.runSelfShadowingCheck()"
                            class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold cursor-pointer">
                            🎧 듣고 3초 자가 섀도잉 완료
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    toggleModalMic() {
        const ctx = this.activeModalContext;
        if (!ctx) return;

        const btn = document.getElementById('btn-shadow-modal-mic');
        const label = document.getElementById('shadow-modal-mic-label');
        const interimEl = document.getElementById('shadow-modal-interim');
        const resultEl = document.getElementById('shadow-modal-result');

        if (this.isListening) {
            this.stopListening();
            if (label) label.textContent = '마이크 누르고 따라 말하기';
            if (btn) btn.className = 'w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-serif font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer';
            return;
        }

        if (label) label.textContent = '🔴 듣고 있습니다... 또렷하게 말해 보세요 (다시 누르면 종료)';
        if (btn) btn.className = 'w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-serif font-bold text-sm shadow-md flex items-center justify-center gap-2 animate-pulse cursor-pointer';
        if (interimEl) interimEl.textContent = '음성을 인식하는 중...';

        this.startListening({
            targetText: ctx.targetText,
            onInterim: (txt) => {
                if (interimEl) interimEl.textContent = `인식 중: "${txt}"`;
            },
            onResult: (evalRes) => {
                if (resultEl) {
                    resultEl.classList.remove('hidden');
                    resultEl.innerHTML = `
                        <div class="p-4 rounded-2xl border ${evalRes.gradeColor} space-y-2.5">
                            <div class="flex items-center justify-between">
                                <span class="font-mono font-black text-lg">정확도 ${evalRes.score}% (Grade ${evalRes.grade})</span>
                                <span class="text-[11px] font-bold">${evalRes.passed ? '✅ 통과!' : '🔁 재도전 추천'}</span>
                            </div>
                            <p class="text-xs font-medium">${evalRes.gradeLabel}</p>
                            <div class="p-2.5 rounded-xl bg-white/90 border border-slate-200 flex flex-wrap gap-1.5 text-xs">
                                ${this.renderEvaluatedWordsHtml(evalRes)}
                            </div>
                            <div class="text-[11px] text-slate-500">내 발화 인식: "${this.escapeHtml(evalRes.spokenText)}"</div>
                        </div>
                    `;
                }
                if (evalRes.passed && !ctx.rewarded) {
                    ctx.rewarded = true;
                    this.rewardShadowingPass(ctx.targetText.slice(0, 28), evalRes.score);
                }
                if (typeof ctx.onComplete === 'function') ctx.onComplete(evalRes);
            },
            onError: (_code, msg) => {
                if (interimEl) interimEl.innerHTML = `<span class="text-rose-600 font-semibold">${this.escapeHtml(msg)}</span>`;
            },
            onEnd: () => {
                if (label) label.textContent = '🎙️ 다시 따라 말하기';
                if (btn) btn.className = 'w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-serif font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer';
            }
        });
    }

    runSelfShadowingCheck() {
        const ctx = this.activeModalContext;
        if (!ctx) return;
        const resultEl = document.getElementById('shadow-modal-result');
        const interimEl = document.getElementById('shadow-modal-interim');

        if (window.tts) {
            window.tts.speak(ctx.targetText, null, null, () => {
                let sec = 3;
                if (interimEl) interimEl.innerHTML = `<strong class="text-emerald-700">🎙️ 지금 큰 소리로 따라 말해 보세요! (${sec}초)</strong>`;
                if (this.selfTimerInterval) clearInterval(this.selfTimerInterval);
                this.selfTimerInterval = setInterval(() => {
                    sec--;
                    if (sec > 0) {
                        if (interimEl) interimEl.innerHTML = `<strong class="text-emerald-700">🎙️ 지금 큰 소리로 따라 말해 보세요! (${sec}초)</strong>`;
                    } else {
                        clearInterval(this.selfTimerInterval);
                        this.selfTimerInterval = null;
                        if (interimEl) interimEl.textContent = '✅ 자가 섀도잉 완료!';
                        if (resultEl) {
                            resultEl.classList.remove('hidden');
                            resultEl.innerHTML = `
                                <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold text-center">
                                    🎉 원어민 음성을 듣고 따라 말하기를 완료했습니다! (+5 EXP)
                                </div>
                            `;
                        }
                        if (!ctx.rewarded) {
                            ctx.rewarded = true;
                            this.rewardShadowingPass(ctx.targetText.slice(0, 28), 85);
                        }
                    }
                }, 1000);
            });
        }
    }

    closePracticeModal() {
        this.stopListening();
        if (this.selfTimerInterval) {
            clearInterval(this.selfTimerInterval);
            this.selfTimerInterval = null;
        }
        const modal = document.getElementById('modal-veritas-shadowing');
        if (modal) modal.remove();
        this.activeModalContext = null;
    }
}

window.shadowingEngine = new SpeechShadowingEngine();
