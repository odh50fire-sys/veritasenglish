/**
 * Veritas English - Text-to-Speech (TTS) 발음 엔진 (v2.0)
 * Web Speech API 기반 고품질 원어민 음성 재생 (US vs UK 억양 구별 + 배속 영구 저장 + 전역 컨트롤 동기화)
 */

class TTSEngine {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.voiceLang = 'en-US'; // 'en-US' (미국) or 'en-GB' (영국)
        this.rate = 1.0;
        this.pitch = 1.05;
        this.isSpeaking = false;

        this.initVoices();
        if (this.synth && this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.initVoices();
        }

        // storage 로드 이후 사용자 설정 복원
        setTimeout(() => this.syncFromStorage(), 80);
    }

    initVoices() {
        if (!this.synth) return;
        this.voices = this.synth.getVoices() || [];
    }

    syncFromStorage() {
        try {
            const settings = window.storage && window.storage.settings;
            if (settings) {
                if (settings.ttsAccent === 'en-GB' || settings.ttsAccent === 'en-US') {
                    this.voiceLang = settings.ttsAccent;
                }
                if (settings.ttsRate && !isNaN(Number(settings.ttsRate))) {
                    this.rate = Math.min(1.5, Math.max(0.6, Number(settings.ttsRate)));
                }
            }
        } catch (_) {}
        this.syncControlsUI();
    }

    persistSettings() {
        try {
            if (window.storage && window.storage.settings) {
                window.storage.settings.ttsAccent = this.voiceLang;
                window.storage.settings.ttsRate = this.rate;
                if (typeof window.storage.saveSettings === 'function') {
                    window.storage.saveSettings();
                }
            }
        } catch (_) {}
    }

    setLanguage(lang, persist = true) {
        this.voiceLang = (lang === 'en-GB' || lang === 'UK' || String(lang).toLowerCase().includes('gb')) ? 'en-GB' : 'en-US';
        if (persist) this.persistSettings();
        this.syncControlsUI();
        return this.voiceLang;
    }

    toggleAccent() {
        const next = this.voiceLang === 'en-GB' ? 'en-US' : 'en-GB';
        return this.setLanguage(next, true);
    }

    setRate(rate, persist = true) {
        const parsed = parseFloat(rate);
        if (!isNaN(parsed)) {
            this.rate = Math.min(1.5, Math.max(0.6, parsed));
        }
        if (persist) this.persistSettings();
        this.syncControlsUI();
        return this.rate;
    }

    getAccentLabel() {
        return this.voiceLang === 'en-GB' ? '🇬🇧 UK' : '🇺🇸 US';
    }

    /**
     * 페이지 내 모든 전역 TTS 억양/배속 컨트롤 UI 동기화
     */
    syncControlsUI() {
        if (typeof document === 'undefined') return;
        const isUK = this.voiceLang === 'en-GB';

        document.querySelectorAll('[data-tts-accent-toggle]').forEach(btn => {
            btn.textContent = isUK ? '🇬🇧 영국식 (UK)' : '🇺🇸 미국식 (US)';
            btn.setAttribute('data-current-accent', this.voiceLang);
        });

        document.querySelectorAll('[data-tts-accent-short]').forEach(btn => {
            btn.textContent = isUK ? '🇬🇧 UK' : '🇺🇸 US';
            btn.setAttribute('data-current-accent', this.voiceLang);
        });

        document.querySelectorAll('[data-tts-accent-btn]').forEach(btn => {
            const target = btn.getAttribute('data-tts-accent-btn');
            const active = target === this.voiceLang;
            btn.classList.toggle('bg-blue-900', active);
            btn.classList.toggle('text-white', active);
            btn.classList.toggle('border-blue-900', active);
            btn.classList.toggle('bg-white', !active);
            btn.classList.toggle('text-slate-600', !active);
            btn.classList.toggle('border-slate-200', !active);
        });

        document.querySelectorAll('[data-tts-rate-select]').forEach(sel => {
            const targetVal = String(this.rate);
            const hasOpt = Array.from(sel.options).some(o => Number(o.value) === Number(targetVal));
            if (hasOpt) {
                sel.value = Array.from(sel.options).find(o => Number(o.value) === Number(targetVal)).value;
            }
        });
    }

    /**
     * 영어 텍스트 발음 재생
     * @param {string} text - 발음할 영어 단어 또는 문장
     * @param {string|Function|Object} accentOrOnStart - 'en-US'|'en-GB', onStart 콜백, 또는 옵션 객체 { accent, rate, onStart, onEnd }
     * @param {Function} onStart - 재생 시작 콜백
     * @param {Function} onEnd - 재생 종료 콜백
     */
    speak(text, accentOrOnStart = null, onStart = null, onEnd = null) {
        if (!this.synth) {
            console.warn('SpeechSynthesis is not supported in this browser.');
            if (typeof onEnd === 'function') onEnd();
            return;
        }

        let explicitAccent = null;
        let explicitRate = null;
        let explicitPitch = null;
        let actualOnStart = onStart;
        let actualOnEnd = onEnd;
        let actualOnBoundary = null;

        if (accentOrOnStart && typeof accentOrOnStart === 'object') {
            explicitAccent = accentOrOnStart.accent || null;
            explicitRate = accentOrOnStart.rate || null;
            explicitPitch = accentOrOnStart.pitch || null;
            actualOnStart = accentOrOnStart.onStart || onStart;
            actualOnEnd = accentOrOnStart.onEnd || onEnd;
            actualOnBoundary = accentOrOnStart.onBoundary || null;
        } else if (typeof accentOrOnStart === 'string') {
            explicitAccent = accentOrOnStart;
        } else if (typeof accentOrOnStart === 'function') {
            actualOnStart = accentOrOnStart;
        }

        this.synth.cancel();

        if (!text || text.trim() === '') {
            if (typeof actualOnEnd === 'function') actualOnEnd();
            return;
        }

        const cleanText = text.replace(/\[.*?\]/g, '').replace(/‿/g, ' ').trim();
        const utterance = new SpeechSynthesisUtterance(cleanText);

        const targetLang = explicitAccent || this.voiceLang || 'en-US';
        const targetVoice = this.findBestFemaleVoice(targetLang);

        if (targetVoice) {
            utterance.voice = targetVoice;
            utterance.lang = targetVoice.lang;
        } else {
            utterance.lang = targetLang;
        }

        const effectiveRate = explicitRate ? Number(explicitRate) : (this.rate || 1.0);
        if (targetLang.toLowerCase().includes('gb')) {
            utterance.rate = Math.max(0.5, effectiveRate * 0.96);
            utterance.pitch = explicitPitch ? Number(explicitPitch) : 1.03;
        } else {
            utterance.rate = Math.max(0.5, effectiveRate);
            utterance.pitch = explicitPitch ? Number(explicitPitch) : 1.06;
        }

        if (typeof actualOnBoundary === 'function') {
            utterance.onboundary = (e) => {
                actualOnBoundary(e);
            };
        }

        utterance.onstart = () => {
            this.isSpeaking = true;
            if (typeof actualOnStart === 'function') actualOnStart();
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            if (typeof actualOnEnd === 'function') actualOnEnd();
        };

        utterance.onerror = (e) => {
            console.error('TTS speech error:', e);
            this.isSpeaking = false;
            if (typeof actualOnEnd === 'function') actualOnEnd();
        };

        this.synth.speak(utterance);
    }

    /**
     * 미국식(en-US) vs 영국식(en-GB) 고품질 여성 보이스 전용 탐색기
     */
    findBestFemaleVoice(langCode) {
        if (!this.voices || this.voices.length === 0) {
            this.initVoices();
        }

        const isUK = langCode.toLowerCase().includes('gb') || langCode.toLowerCase().includes('uk');
        const prefix = isUK ? 'en-GB' : 'en-US';

        const langVoices = this.voices.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(prefix.toLowerCase()));
        const malePatterns = /male|daniel|ryan|thomas|george|oliver|andrew|brian|guy|christopher|eric|roger|steffan|david/i;

        let femalePatterns = [];
        if (isUK) {
            femalePatterns = [
                /sonia/i, /libby/i, /maisie/i, /google.*uk.*female/i,
                /hazel/i, /stephanie/i, /fiona/i, /natural.*gb.*female/i, /female/i
            ];
        } else {
            femalePatterns = [
                /jenny/i, /aria/i, /emma/i, /ava/i, /samantha/i,
                /google.*us.*female/i, /zira/i, /karen/i, /victoria/i,
                /michelle/i, /natural.*us.*female/i, /female/i
            ];
        }

        for (const pattern of femalePatterns) {
            const found = langVoices.find(v => pattern.test(v.name) && !malePatterns.test(v.name));
            if (found) return found;
        }

        const nonMaleVoice = langVoices.find(v => !malePatterns.test(v.name));
        if (nonMaleVoice) return nonMaleVoice;
        if (langVoices.length > 0) return langVoices[0];

        for (const pattern of femalePatterns) {
            const found = this.voices.find(v => v.lang.startsWith('en') && pattern.test(v.name) && !malePatterns.test(v.name));
            if (found) return found;
        }

        return this.voices.find(v => v.lang.startsWith('en')) || null;
    }

    /**
     * 한국어 뜻/예문 해석 발음 재생 (핸즈프리 오디오북 연동)
     */
    speakKorean(text, onStart = null, onEnd = null) {
        if (!this.synth) return;
        this.synth.cancel();
        if (!text || text.trim() === '') {
            if (typeof onEnd === 'function') onEnd();
            return;
        }

        const utterance = new SpeechSynthesisUtterance(text.trim());
        utterance.lang = 'ko-KR';
        utterance.rate = this.rate || 0.95;
        utterance.pitch = 1.0;

        if (!this.voices || this.voices.length === 0) this.initVoices();
        const koVoice = this.voices.find(v => v.lang.startsWith('ko') && /female|heami|sunhi|yuna|유나|혜미|선희|natural/i.test(v.name))
                     || this.voices.find(v => v.lang.startsWith('ko'));
        if (koVoice) utterance.voice = koVoice;

        utterance.onstart = () => {
            this.isSpeaking = true;
            if (typeof onStart === 'function') onStart();
        };
        utterance.onend = () => {
            this.isSpeaking = false;
            if (typeof onEnd === 'function') onEnd();
        };
        utterance.onerror = (e) => {
            console.error('Korean TTS speech error:', e);
            this.isSpeaking = false;
            if (typeof onEnd === 'function') onEnd();
        };
        this.synth.speak(utterance);
    }

    stop() {
        if (this.synth) {
            this.synth.cancel();
            this.isSpeaking = false;
        }
    }
}

// 전역 인스턴스
window.tts = new TTSEngine();
