/**
 * Veritas English - 공인어학시험 (TOEIC · TEPS · TOEFL iBT) 스튜디오 엔진
 * 공통(Vocabulary, Listening, Reading) + TEPS(Grammar, Audio-Only) + TOEFL/SW(Note-taking, Speaking 녹음, Writing 타이핑)
 */
(function (global) {
    class CertExamStudioEngine {
        constructor() {
            this.examId = 'toeic';
            this.section = 'vocabulary';
            this.accent = 'en-US';
            this.tepsBlindAudio = true;
            this.qIdx = 0;
            this.answered = false;
            this.lastChoice = null;
            this.timerId = null;
            this.timerSec = 0;
            this.mediaRecorder = null;
            this.recordedUrl = null;
            this.isRecording = false;
        }

        getBank() {
            return global.CERT_EXAM_BANK || {};
        }

        getUid() {
            return (global.storage && global.storage.userRegistry && global.storage.userRegistry.activeUserId) ||
                (global.storage && global.storage.currentProfileId) || 'user_default';
        }

        getKey() {
            return `veritas_${this.getUid()}_cert_profile_v1`;
        }

        loadProfile() {
            try {
                const raw = localStorage.getItem(this.getKey());
                if (raw) return JSON.parse(raw);
            } catch (e) {}
            return {
                targets: { toeic: 850, teps: 387, toefl: 95 },
                solved: { toeic: {}, teps: {}, toefl: {} },
                notes: {}
            };
        }

        saveProfile(prof) {
            try {
                localStorage.setItem(this.getKey(), JSON.stringify(prof));
            } catch (e) {}
        }

        open(examId = null) {
            if (examId && this.getBank()[examId]) this.examId = examId;
            const bank = this.getBank()[this.examId];
            if (bank && !bank.sections.includes(this.section)) {
                this.section = bank.sections[0] || 'vocabulary';
            }
            this.qIdx = 0;
            this.answered = false;
            this.lastChoice = null;
            this.stopTimer();

            let modal = document.getElementById('modal-cert-exam-studio');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'modal-cert-exam-studio';
                modal.className = 'fixed inset-0 z-[9973] bg-slate-950/85 flex items-center justify-center p-2 sm:p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            this.renderModal();
        }

        close() {
            this.stopTimer();
            const modal = document.getElementById('modal-cert-exam-studio');
            if (modal) modal.classList.add('hidden');
        }

        switchExam(examId) {
            this.examId = examId;
            const bank = this.getBank()[examId];
            this.section = (bank && bank.sections[0]) || 'vocabulary';
            this.qIdx = 0;
            this.answered = false;
            this.lastChoice = null;
            this.stopTimer();
            this.renderModal();
        }

        switchSection(sec) {
            this.section = sec;
            this.qIdx = 0;
            this.answered = false;
            this.lastChoice = null;
            this.stopTimer();
            this.renderModal();
        }

        setTargetScore(score) {
            const prof = this.loadProfile();
            prof.targets[this.examId] = parseInt(score, 10);
            this.saveProfile(prof);
            this.renderModal();
        }

        setAccent(acc) {
            this.accent = acc;
            this.renderModal();
        }

        playAudio(text) {
            if (!text || !global.tts) return;
            global.tts.speak(text, this.accent || 'en-US');
        }

        stopTimer() {
            if (this.timerId) {
                clearInterval(this.timerId);
                this.timerId = null;
            }
        }

        startCountdown(seconds, labelId = 'cert-timer-display') {
            this.stopTimer();
            this.timerSec = seconds;
            const update = () => {
                const el = document.getElementById(labelId);
                if (el) {
                    const m = String(Math.floor(this.timerSec / 60)).padStart(2, '0');
                    const s = String(this.timerSec % 60).padStart(2, '0');
                    el.textContent = `${m}:${s}`;
                }
            };
            update();
            this.timerId = setInterval(() => {
                if (this.timerSec > 0) {
                    this.timerSec--;
                    update();
                } else {
                    this.stopTimer();
                }
            }, 1000);
        }

        chooseOption(optIdx) {
            if (this.answered) return;
            const bank = this.getBank()[this.examId];
            const list = (bank && bank[this.section]) || [];
            const cur = list[this.qIdx];
            if (!cur) return;

            this.answered = true;
            this.lastChoice = optIdx;
            const isCorrect = optIdx === cur.ans;

            const prof = this.loadProfile();
            if (!prof.solved[this.examId]) prof.solved[this.examId] = {};
            const prev = prof.solved[this.examId][this.section] || { correct: 0, total: 0 };
            prev.total += 1;
            if (isCorrect) {
                prev.correct += 1;
                if (global.storage && typeof global.storage.addExp === 'function') {
                    global.storage.addExp(15, `${bank.name} ${this.section.toUpperCase()} 정답`);
                }
            }
            prof.solved[this.examId][this.section] = prev;
            this.saveProfile(prof);
            this.renderModal();
        }

        nextQuestion() {
            const bank = this.getBank()[this.examId];
            const list = (bank && bank[this.section]) || [];
            this.qIdx = (this.qIdx + 1) % Math.max(1, list.length);
            this.answered = false;
            this.lastChoice = null;
            this.renderModal();
        }

        async toggleRecording() {
            if (this.isRecording && this.mediaRecorder) {
                this.mediaRecorder.stop();
                this.isRecording = false;
                return;
            }
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('이 브라우저에서는 마이크 녹음이 지원되지 않습니다.');
                return;
            }
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const chunks = [];
                const mr = new MediaRecorder(stream);
                mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
                mr.onstop = () => {
                    const blob = new Blob(chunks, { type: 'audio/webm' });
                    this.recordedUrl = URL.createObjectURL(blob);
                    stream.getTracks().forEach(t => t.stop());
                    this.renderModal();
                };
                mr.start();
                this.mediaRecorder = mr;
                this.isRecording = true;
                this.renderModal();
            } catch (e) {
                alert('마이크 권한을 허용해 주세요.');
            }
        }

        saveNote() {
            const val = document.getElementById('cert-notetaking-input')?.value || '';
            const prof = this.loadProfile();
            prof.notes[`${this.examId}_${this.section}`] = val;
            this.saveProfile(prof);
        }

        updateWordCount() {
            const txt = document.getElementById('cert-writing-input')?.value || '';
            const count = txt.trim().split(/\s+/).filter(Boolean).length;
            const el = document.getElementById('cert-word-count');
            if (el) el.textContent = `${count} words`;
        }

        makeWordsClickable(text) {
            return String(text || '').replace(/([A-Za-z][A-Za-z'-]*)/g, (m) => {
                const safe = m.replace(/'/g, "\\'");
                return `<span onclick="if(window.readingEngine && window.readingEngine.openWordInspector){ window.readingEngine.openWordInspector('${safe}', '', ''); } else if(window.tts){ window.tts.speak('${safe}'); }" class="cursor-pointer hover:text-indigo-700 hover:underline decoration-indigo-300 underline-offset-2">${m}</span>`;
            });
        }

        renderModal() {
            const modal = document.getElementById('modal-cert-exam-studio');
            if (!modal) return;
            const banks = this.getBank();
            const bank = banks[this.examId];
            if (!bank) return;

            const prof = this.loadProfile();
            const targetScore = (prof.targets && prof.targets[this.examId]) || bank.tiers[3].score;
            const items = bank[this.section] || [];
            const cur = items[this.qIdx] || items[0];

            const secLabels = {
                vocabulary: '📚 Vocabulary',
                listening: '🎧 Listening',
                grammar: '🩺 Grammar',
                reading: '📖 Reading',
                speaking: '🎙️ Speaking',
                writing: '✍️ Writing'
            };

            modal.innerHTML = `
                <div class="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
                    <div class="px-5 py-4 bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span class="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">CERTIFICATION EXAM STUDIO • ${bank.badge}</span>
                            <h3 class="font-serif font-black text-lg">🏆 공인어학시험 스튜디오 (TOEIC · TEPS · TOEFL iBT)</h3>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" onclick="window.goalBookStudio && window.goalBookStudio.open('cert-exam-book')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">📚 티어별 실전북</button>
                            <button type="button" onclick="window.certExamStudio.close()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer">닫기</button>
                        </div>
                    </div>

                    <div class="p-5 overflow-y-auto space-y-4 text-sm">
                        <!-- 시험 선택 & 목표 점수 티어 선택 -->
                        <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                            <div class="inline-flex p-1 rounded-xl bg-white border border-slate-200 gap-1">
                                ${['toeic', 'teps', 'toefl'].map(id => `
                                    <button type="button" onclick="window.certExamStudio.switchExam('${id}')" class="px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer ${this.examId === id ? 'bg-blue-950 text-amber-300' : 'text-slate-600 hover:text-slate-900'}">
                                        ${banks[id].name}
                                    </button>
                                `).join('')}
                            </div>

                            <div class="flex flex-wrap items-center gap-2 text-xs">
                                <span class="font-bold text-slate-700">🎯 목표 점수:</span>
                                <select onchange="window.certExamStudio.setTargetScore(this.value)" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-blue-950">
                                    ${bank.tiers.map(t => `<option value="${t.score}" ${t.score === targetScore ? 'selected' : ''}>${t.label}</option>`).join('')}
                                </select>
                            </div>
                        </div>

                        <!-- 영역(종목) 탭 + 진행률 -->
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex flex-wrap gap-1.5">
                                ${bank.sections.map(sec => {
                                    const st = (prof.solved[this.examId] && prof.solved[this.examId][sec]) || { correct: 0, total: 0 };
                                    return `
                                        <button type="button" onclick="window.certExamStudio.switchSection('${sec}')" class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                                            this.section === sec ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }">
                                            ${secLabels[sec] || sec} <span class="opacity-75 font-mono text-[10px]">(${st.correct}/${st.total})</span>
                                        </button>
                                    `;
                                }).join('')}
                            </div>
                            <div class="flex items-center gap-2 text-xs font-mono">
                                <span id="cert-timer-display" class="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 font-bold">00:00</span>
                                <button type="button" onclick="window.certExamStudio.startCountdown(60)" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">⏱️ 1분 타이머</button>
                            </div>
                        </div>

                        <!-- 영역별 특화 본문 -->
                        ${this.renderSectionBody(cur, prof)}
                    </div>
                </div>
            `;
        }

        renderSectionBody(cur, prof) {
            if (!cur) return `<div class="p-6 text-center text-slate-500">문항을 불러오는 중입니다.</div>`;

            if (this.section === 'speaking') {
                return `
                    <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-900 text-xs font-bold">🎙️ 실전 Speaking (준비 ${cur.prepSec}초 · 답변 ${cur.speakSec}초)</span>
                            <div class="flex gap-1.5">
                                <button type="button" onclick="window.certExamStudio.startCountdown(${cur.prepSec})" class="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer">준비 ${cur.prepSec}s</button>
                                <button type="button" onclick="window.certExamStudio.startCountdown(${cur.speakSec})" class="px-3 py-1 rounded-lg bg-rose-100 text-rose-900 text-xs font-bold cursor-pointer">답변 ${cur.speakSec}s</button>
                            </div>
                        </div>
                        <div class="p-4 rounded-xl bg-white border border-slate-200 font-serif font-bold text-slate-900">${cur.prompt}</div>
                        <div class="flex flex-wrap items-center gap-3">
                            <button type="button" onclick="window.certExamStudio.toggleRecording()" class="px-4 py-2 rounded-xl font-bold text-xs cursor-pointer ${this.isRecording ? 'bg-rose-600 text-white animate-pulse' : 'bg-indigo-700 text-white hover:bg-indigo-800'}">
                                ${this.isRecording ? '⏹️ 녹음 중지' : '🎙️ 내 답변 녹음 시작'}
                            </button>
                            ${this.recordedUrl ? `<audio controls src="${this.recordedUrl}" class="h-9"></audio>` : ''}
                        </div>
                        <details class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                            <summary class="font-bold text-emerald-900 cursor-pointer">💡 모범 답변 스크립트 &amp; 원어민 듣기</summary>
                            <p class="mt-2 font-serif text-emerald-950">${cur.sample}</p>
                            <button type="button" onclick="window.certExamStudio.playAudio(this.dataset.s)" data-s="${cur.sample.replace(/"/g, '&quot;')}" class="mt-1.5 px-2.5 py-1 rounded bg-white border border-emerald-300 font-bold cursor-pointer">🔊 원어민 발음</button>
                        </details>
                    </div>
                `;
            }

            if (this.section === 'writing') {
                return `
                    <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                        <div class="flex items-center justify-between text-xs">
                            <span class="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">✍️ 실전 Writing 타이핑 에디터</span>
                            <div class="flex items-center gap-2">
                                <span id="cert-word-count" class="font-mono font-bold text-indigo-800">0 words</span>
                                <button type="button" onclick="window.certExamStudio.startCountdown(${cur.timeSec || 300})" class="px-2.5 py-1 rounded bg-slate-900 text-amber-300 font-bold cursor-pointer">⏱️ 시험 타이머</button>
                            </div>
                        </div>
                        <div class="p-4 rounded-xl bg-white border border-slate-200 font-serif font-bold text-slate-900">${cur.prompt}</div>
                        <textarea id="cert-writing-input" oninput="window.certExamStudio.updateWordCount()" rows="6" placeholder="Write your response here..." class="w-full p-3.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-600"></textarea>
                        <details class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                            <summary class="font-bold text-emerald-900 cursor-pointer">💡 고득점 모범 에세이 확인</summary>
                            <p class="mt-2 font-serif text-emerald-950">${cur.sample}</p>
                        </details>
                    </div>
                `;
            }

            const isListening = this.section === 'listening';
            const savedNote = (prof.notes && prof.notes[`${this.examId}_${this.section}`]) || '';

            return `
                <div class="grid grid-cols-1 ${isListening && this.examId === 'toefl' ? 'lg:grid-cols-3' : ''} gap-4">
                    <div class="${isListening && this.examId === 'toefl' ? 'lg:col-span-2' : ''} p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span class="px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 font-bold">${cur.part || this.section.toUpperCase()}</span>
                            ${isListening ? `
                                <div class="flex flex-wrap items-center gap-1.5">
                                    ${this.examId === 'toeic' ? `
                                        <span class="font-bold text-slate-600">억양:</span>
                                        ${[['en-US', '🇺🇸 미국'], ['en-GB', '🇬🇧 영국'], ['en-AU', '🇦🇺 호주'], ['en-CA', '🇨🇦 캐나다']].map(([code, lbl]) => `
                                            <button type="button" onclick="window.certExamStudio.setAccent('${code}')" class="px-2 py-0.5 rounded border cursor-pointer ${this.accent === code ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-slate-700 border-slate-300'}">${lbl}</button>
                                        `).join('')}
                                    ` : ''}
                                    ${this.examId === 'teps' ? `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">🎧 Audio-Only 블라인드 모드</span>` : ''}
                                    <button type="button" onclick="window.certExamStudio.playAudio(this.dataset.aud)" data-aud="${String(cur.audioText || '').replace(/"/g, '&quot;')}" class="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer">🔊 오디오 재생</button>
                                </div>
                            ` : ''}
                        </div>

                        ${cur.passage ? `
                            <div class="p-4 rounded-xl bg-white border border-slate-200 font-serif text-sm sm:text-base leading-relaxed text-slate-900 max-h-56 overflow-y-auto whitespace-pre-line">
                                ${this.makeWordsClickable(cur.passage)}
                            </div>
                        ` : ''}

                        ${!(isListening && this.examId === 'teps' && !this.answered) ? `
                            <div class="font-serif font-bold text-base text-slate-900 whitespace-pre-line">${cur.q}</div>
                        ` : `
                            <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 font-bold">
                                🎧 TEPS 청해 실전: 문제를 텍스트로 보지 않고 위 [오디오 재생]을 먼저 들은 뒤 아래 선지를 고르세요! (정답 선택 후 스크립트 공개)
                            </div>
                        `}

                        <div class="grid grid-cols-1 gap-2">
                            ${(cur.options || []).map((opt, oIdx) => {
                                let cls = 'bg-white border-slate-200 hover:border-indigo-500 text-slate-800';
                                if (this.answered) {
                                    if (oIdx === cur.ans) cls = 'bg-emerald-600 border-emerald-700 text-white font-bold';
                                    else if (oIdx === this.lastChoice) cls = 'bg-rose-600 border-rose-700 text-white';
                                }
                                return `
                                    <button type="button" onclick="window.certExamStudio.chooseOption(${oIdx})" ${this.answered ? 'disabled' : ''} class="p-3 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${cls}">
                                        ${['①', '②', '③', '④'][oIdx]} ${opt}
                                    </button>
                                `;
                            }).join('')}
                        </div>

                        ${this.answered ? `
                            <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                                <div class="font-bold">${this.lastChoice === cur.ans ? '✅ 정답입니다! (+15 EXP)' : '❌ 오답입니다.'}</div>
                                ${cur.audioText ? `<div class="p-2 rounded bg-white border border-emerald-200 font-serif text-slate-800"><strong>스크립트:</strong> ${cur.audioText}</div>` : ''}
                                <div><strong>해설:</strong> ${cur.exp}</div>
                                <div class="flex justify-end pt-1">
                                    <button type="button" onclick="window.certExamStudio.nextQuestion()" class="px-4 py-1.5 rounded-lg bg-slate-900 text-amber-300 font-bold cursor-pointer">다음 문항 →</button>
                                </div>
                            </div>
                        ` : ''}
                    </div>

                    ${isListening && this.examId === 'toefl' ? `
                        <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col space-y-2">
                            <div class="font-serif font-bold text-xs text-amber-950">📝 TOEFL 실시간 노트테이킹 메모장</div>
                            <textarea id="cert-notetaking-input" oninput="window.certExamStudio.saveNote()" rows="10" placeholder="강의를 들으며 핵심 키워드·인과관계·예시를 빠르게 필기하세요..." class="flex-1 w-full p-2.5 rounded-xl border border-amber-300 bg-white text-xs outline-none focus:border-amber-600">${savedNote}</textarea>
                            <div class="text-[10px] text-amber-800">자동 저장됩니다.</div>
                        </div>
                    ` : ''}
                </div>
            `;
        }
    }

    global.certExamStudio = new CertExamStudioEngine();
})(window);
