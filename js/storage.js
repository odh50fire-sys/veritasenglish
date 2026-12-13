/**
 * Veritas English - 통합 로컬 데이터 저장소 관리 (Storage Manager)
 * 단어장, 에빙하우스 망각곡선(SRS), 일일 플래너, 사용자 학습 통계, 원어민 데일리 미션 영구 보관
 */

const USERS_REGISTRY_KEY = 'veritas_users_registry_v1';
const LEGACY_STORAGE_KEYS = {
    WORDS: 'veritas_words_v1',
    SETTINGS: 'veritas_settings_v1',
    PLANS: 'veritas_plans_v1',
    BOOKMARKS: 'veritas_bookmarks_v1',
    HISTORY: 'veritas_history_v1',
    DAILY_MISSIONS: 'veritas_daily_missions_v1',
    READING_RECORDS: 'veritas_reading_records_v1',
    USER_PROFILE: 'veritas_user_profile_v1',
    WRONG_ANSWERS: 'veritas_wrong_answers_v1',
    MOCK_EXAMS: 'veritas_mock_exams_v1',
    CUSTOM_COLLECTIONS: 'veritas_custom_collections_v1',
    CUSTOM_WORDS: 'veritas_custom_words_v1',
    SCHOOL_PROFILE: 'veritas_school_profile_v1',
    EXTERNAL_STUDIES: 'veritas_external_studies_v1'
};

const STORAGE_KEYS = new Proxy({}, {
    get(target, prop) {
        if (typeof window !== 'undefined' && window.storage && typeof window.storage.getStorageKey === 'function') {
            return window.storage.getStorageKey(prop);
        }
        return LEGACY_STORAGE_KEYS[prop] || `veritas_${String(prop).toLowerCase()}_v1`;
    }
});

// 에빙하우스 망각곡선 기반 라이트너 5단계 복습 간격 (일 단위)
const SRS_INTERVALS = {
    1: 1,   // 1단계: 1일 후 (당일 학습 후 다음 날 복습)
    2: 3,   // 2단계: 3일 후
    3: 7,   // 3단계: 7일 후 (1주일)
    4: 14,  // 4단계: 14일 후 (2주일)
    5: 30   // 5단계: 30일 후 (장기기억 마스터 완료)
};

/**
 * 전역 품사 표준화 헬퍼 (POS Helper)
 * 영문 약어(n., v., phr.v. 등)와 한국어 태그를 통합하여 표준 [명], [동], [형], [부], [숙] 뱃지 제공
 */
window.posHelper = {
    standardizePos(posStr = '', word = '', meaning = '') {
        const rawPos = String(posStr || '').trim().toLowerCase();
        const rawMeaning = String(meaning || '').trim();
        const cleanWord = String(word || '').trim();

        // 0. 속담 [속], 관용구 [관] 명시적 매칭
        if (rawPos.includes('[속]') || rawPos.includes('속담') || rawMeaning.includes('[속]')) {
            return '[속]';
        }
        if (rawPos.includes('[관]') || rawPos.includes('관용') || rawMeaning.includes('[관]')) {
            return '[관]';
        }

        // 1. 숙어 (Phrasal verb / Idiom / 2단어 이상 공백 포함) 우선 판별
        if (
            rawPos.includes('phr') || 
            rawPos.includes('idiom') || 
            rawPos.includes('phrase') || 
            rawPos.includes('colloc') || 
            rawPos.includes('숙어') || 
            rawPos.includes('[숙]') ||
            rawMeaning.includes('[숙]') ||
            (cleanWord.includes(' ') && !cleanWord.startsWith('the ') && !cleanWord.startsWith('a '))
        ) {
            return '[숙]';
        }

        // 2. 복합 품사 (예: n./v., v./n., a./n.)
        if (rawPos.includes('n.') && rawPos.includes('v.')) {
            return rawPos.indexOf('n.') < rawPos.indexOf('v.') ? '[명/동]' : '[동/명]';
        }
        if (rawPos.includes('a.') && rawPos.includes('n.')) {
            return rawPos.indexOf('a.') < rawPos.indexOf('n.') ? '[형/명]' : '[명/형]';
        }
        if (rawPos.includes('a.') && rawPos.includes('v.')) {
            return '[형/동]';
        }

        // 3. 한국어 대괄호 품사 태그 매칭
        if (rawPos.includes('[명]') || rawMeaning.includes('[명]')) return '[명]';
        if (rawPos.includes('[동]') || rawMeaning.includes('[동]')) return '[동]';
        if (rawPos.includes('[형]') || rawMeaning.includes('[형]')) return '[형]';
        if (rawPos.includes('[부]') || rawMeaning.includes('[부]')) return '[부]';
        if (rawPos.includes('[접]') || rawMeaning.includes('[접]')) return '[접]';
        if (rawPos.includes('[전]') || rawMeaning.includes('[전]')) return '[전]';
        if (rawPos.includes('[대]') || rawMeaning.includes('[대]')) return '[대]';
        if (rawPos.includes('[감]') || rawMeaning.includes('[감]')) return '[감]';

        // 4. 영문 약어 매칭
        if (rawPos === 'n.' || rawPos === 'noun' || rawPos === 'n') return '[명]';
        if (rawPos === 'v.' || rawPos === 'verb' || rawPos === 'v') return '[동]';
        if (rawPos === 'a.' || rawPos === 'adj.' || rawPos === 'adj' || rawPos === 'adjective' || rawPos === 'a') return '[형]';
        if (rawPos === 'ad.' || rawPos === 'adv.' || rawPos === 'adv' || rawPos === 'adverb') return '[부]';
        if (rawPos === 'conj.' || rawPos === 'conj') return '[접]';
        if (rawPos === 'prep.' || rawPos === 'prep') return '[전]';
        if (rawPos === 'pron.' || rawPos === 'pron') return '[대]';
        if (rawPos === 'interj.') return '[감]';

        // 5. 형태소 기반 휴리스틱 추정 (단어 접미사 검사)
        const lowerWord = cleanWord.toLowerCase();
        if (lowerWord.length >= 4) {
            if (lowerWord.endsWith('ly')) return '[부]';
            if (lowerWord.endsWith('tion') || lowerWord.endsWith('ment') || lowerWord.endsWith('ness') || lowerWord.endsWith('ity') || lowerWord.endsWith('ance') || lowerWord.endsWith('ence') || lowerWord.endsWith('ship')) return '[명]';
            if (lowerWord.endsWith('ful') || lowerWord.endsWith('less') || lowerWord.endsWith('able') || lowerWord.endsWith('ible') || lowerWord.endsWith('ous') || lowerWord.endsWith('ive') || lowerWord.endsWith('ic')) return '[형]';
            if (lowerWord.endsWith('ize') || lowerWord.endsWith('ise') || lowerWord.endsWith('ate') || lowerWord.endsWith('en') || lowerWord.endsWith('ify')) return '[동]';
        }

        // 기본값: 뜻에서 한국어 서술어 종결어미 추정
        if (rawMeaning.endsWith('다') || rawMeaning.endsWith('하다') || rawMeaning.endsWith('되다')) return '[동]';
        if (rawMeaning.endsWith('한') || rawMeaning.endsWith('적') || rawMeaning.endsWith('운') || rawMeaning.endsWith('인')) return '[형]';
        if (rawMeaning.endsWith('게') || rawMeaning.endsWith('히') || rawMeaning.endsWith('로')) return '[부]';

        return '[명]';
    },

    getBadgeColor(stdPos) {
        if (stdPos === '[명]') return 'bg-blue-50 text-blue-800 border-blue-200';
        if (stdPos === '[동]') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
        if (stdPos === '[형]') return 'bg-amber-50 text-amber-800 border-amber-200';
        if (stdPos === '[부]') return 'bg-slate-100 text-slate-700 border-slate-300';
        if (stdPos === '[속]' || stdPos.includes('속')) return 'bg-rose-100 text-rose-900 border-rose-300 font-black shadow-2xs';
        if (stdPos === '[관]' || stdPos.includes('관')) return 'bg-indigo-100 text-indigo-900 border-indigo-300 font-black shadow-2xs';
        if (stdPos === '[숙]' || stdPos.includes('숙')) return 'bg-purple-100 text-purple-900 border-purple-300 font-black shadow-2xs';
        return 'bg-slate-50 text-slate-700 border-slate-200';
    },

    renderPosBadge(posStr = '', word = '', meaning = '') {
        const stdPos = this.standardizePos(posStr, word, meaning);
        const color = this.getBadgeColor(stdPos);
        return `<span class="inline-flex items-center text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${color} shrink-0">${stdPos}</span>`;
    }
};


const ACADEMIC_LEVELS = {
    1: {
        level: 1,
        name: 'Starter',
        nameKo: '스타터',
        subTitle: '기초 입문',
        badge: 'Lv.1 Starter',
        color: 'text-emerald-400',
        borderColor: 'border-emerald-400/40',
        badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        description: '알파벳 파닉스 완성 및 초등 기초 어휘/단문 학습 단계',
        targetGrade: '초등 기초 / 파닉스 완성',
        recommendedVocas: ['curated-travel-air'],
        recommendedPassageSemester: '예비중'
    },
    2: {
        level: 2,
        name: 'Explorer',
        nameKo: '익스플로러',
        subTitle: '기초 다지기',
        badge: 'Lv.2 Explorer',
        color: 'text-teal-400',
        borderColor: 'border-teal-400/40',
        badgeBg: 'bg-teal-500/20 text-teal-300 border-teal-400/30',
        description: '기본 일상 및 여행 생존 어휘, Be동사/일반동사 현재/과거 기본 문장',
        targetGrade: '초등 심화 / 예비중 입문',
        recommendedVocas: ['curated-travel-hotel', 'curated-travel-dining'],
        recommendedPassageSemester: '예비중'
    },
    3: {
        level: 3,
        name: 'Pioneer',
        nameKo: '파이오니어',
        subTitle: '중학 입문',
        badge: 'Lv.3 Pioneer',
        color: 'text-sky-400',
        borderColor: 'border-sky-400/40',
        badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
        description: '중1-1 교과서 필수 어휘, 조동사 및 기본 접속사 활용 단문/복문',
        targetGrade: '중학교 1-1 내신 수준',
        recommendedVocas: ['curated-m1-1', 'curated-travel-transit'],
        recommendedPassageSemester: '중 1-1'
    },
    4: {
        level: 4,
        name: 'Navigator',
        nameKo: '내비게이터',
        subTitle: '중학 도약',
        badge: 'Lv.4 Navigator',
        color: 'text-blue-400',
        borderColor: 'border-blue-400/40',
        badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
        description: '중1-2 표준 내신, To부정사 & 동명사 기초, 일상 회화 대화문 완성',
        targetGrade: '중학교 1-2 내신 수준',
        recommendedVocas: ['curated-m1-2', 'curated-travel-emerge'],
        recommendedPassageSemester: '중 1-2'
    },
    5: {
        level: 5,
        name: 'Challenger',
        nameKo: '챌린저',
        subTitle: '중학 핵심',
        badge: 'Lv.5 Challenger',
        color: 'text-indigo-400',
        borderColor: 'border-indigo-400/40',
        badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
        description: '중2-1 핵심 내신, 수동태 & 관계대명사, 중학 교과서 필수 숙어',
        targetGrade: '중학교 2-1 내신 수준',
        recommendedVocas: ['curated-m2-1', 'curated-m-idioms'],
        recommendedPassageSemester: '중 2-1'
    },
    6: {
        level: 6,
        name: 'Strategist',
        nameKo: '스트래티지스트',
        subTitle: '중학 심화',
        badge: 'Lv.6 Strategist',
        color: 'text-violet-400',
        borderColor: 'border-violet-400/40',
        badgeBg: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
        description: '중2-2 심화 내신, 현재완료 & 분사구문, 미국 교과서 학술 Step 1',
        targetGrade: '중학교 2-2 내신 수준',
        recommendedVocas: ['curated-m2-2', 'curated-us-elem'],
        recommendedPassageSemester: '중 2-2'
    },
    7: {
        level: 7,
        name: 'Master',
        nameKo: '마스터',
        subTitle: '중학 완성',
        badge: 'Lv.7 Master',
        color: 'text-purple-400',
        borderColor: 'border-purple-400/40',
        badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
        description: '중3-1 고난도 내신, 능률 VOCA 중등 고난도, 실전 구동사 마스터',
        targetGrade: '중학교 3-1 고난도 내신',
        recommendedVocas: ['neungryul2025', 'curated-m3-1', 'curated-phrasal'],
        recommendedPassageSemester: '중 3-1'
    },
    8: {
        level: 8,
        name: 'Innovator',
        nameKo: '이노베이터',
        subTitle: '고등 기본',
        badge: 'Lv.8 Innovator',
        color: 'text-amber-400',
        borderColor: 'border-amber-400/40',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        description: '능률 VOCA 고등 기본 [2025], 능률 VOCA 어원편 [2025], 고1 내신 실전 독해',
        targetGrade: '고1~고2 내신 & 고등 기본',
        recommendedVocas: ['neungryul_high_basic_2025', 'neungryul_etym_2025'],
        recommendedPassageSemester: '고 1-1'
    },
    9: {
        level: 9,
        name: 'Leader',
        nameKo: '리더',
        subTitle: '수능 1등급',
        badge: 'Lv.9 Leader',
        color: 'text-rose-400',
        borderColor: 'border-rose-400/40',
        badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
        description: '능률 VOCA 수능 필수 [2025], 능률 VOCA 수능 고난도 [2025], 수능 1등급 킬러 독해',
        targetGrade: '수능 1등급 & 평가원 킬러',
        recommendedVocas: ['neungryul_sat_essential_2025', 'neungryul_sat_adv_2025', 'curated-killer'],
        recommendedPassageSemester: '수능 킬러'
    },
    10: {
        level: 10,
        name: 'Veritas Elite',
        nameKo: '베리타스 엘리트',
        subTitle: '원어민 마스터',
        badge: 'Lv.10 Veritas Elite',
        color: 'text-amber-300',
        borderColor: 'border-amber-400/50',
        badgeBg: 'bg-gradient-to-r from-amber-500/30 via-yellow-400/30 to-amber-500/30 text-amber-200 border-amber-400/50 shadow-sm',
        description: '수능 1등급 만점, 미국 교과서 Tier 2 심화, 최신 시사 뉴스 & AI 테크 보카',
        targetGrade: '고3 수능 만점 및 최고급 비문학 학술',
        recommendedVocas: ['curated-us-mid2', 'curated-tech'],
        recommendedPassageSemester: '중 3-2'
    }
};

if (typeof window !== 'undefined') {
    window.ACADEMIC_LEVELS = ACADEMIC_LEVELS;
}

class StorageManager {
    constructor() {
        if (typeof window !== 'undefined') {
            window.storage = this;
        }
        this.initUserRegistry();
        this.resetState();
        this.loadAll();
    }

    resetState() {
        this.words = [];
        this.settings = {
            dailyTarget: 15,
            audioAccent: 'en-US',
            audioRate: 0.95,
            autoAudio: true,
            theme: 'light',
            studentName: '영재 학도',
            customShortcuts: {
                slot1: { key: 'reading', label: '중·고등 내신 독해 & 비문학 풀기 →' },
                slot2: { key: 'dictionary', label: '영단어 사전 열기' }
            },
            learningGoals: {
                activeMode: 'short',
                shortTerm: {
                    presetId: 'st_week_100',
                    title: '이번 주 테마 어휘 100단어 완독',
                    targetDays: 7,
                    targetCount: 100,
                    startDate: this.getTodayDateString(),
                    targetType: 'words'
                },
                longTerm: {
                    presetId: 'lt_neungryul_40',
                    title: '능률 VOCA 중등 고난도 40일 완강',
                    targetDays: 40,
                    targetCount: 1200,
                    startDate: this.getTodayDateString(),
                    targetType: 'words'
                }
            }
        };
        this.plans = {}; // { 'YYYY-MM-DD': { restDay: false, memo: '', isDone: false } }
        this.bookmarks = []; // native expression ids
        this.history = []; // [{ date: 'YYYY-MM-DD', learnedCount: 15, quizScore: 90 }]
        this.dailyMissions = {}; // { 'YYYY-MM-DD': { [exprId]: true } }
        this.readingRecords = {}; // { [passageId]: { score: 100, timestamp: 123456789 } }
        this.userProfile = {
            name: '영재 학도',
            exp: 0,
            tier: 'bronze',
            badges: [],
            streak: 1,
            academicLevel: 3,
            levelTestHistory: [],
            lastActiveDate: this.getTodayDateString(),
            completedScrambles: []
        };
        this.wrongAnswers = []; // [{ id, sourceType, passageId, questionText, userChoice, correctChoice, explanation, date, isResolved, wrongCount }]
        this.mockExams = []; // [{ id, title, grade, score, totalQuestions, correctCount, timeSpentSec, date }]
        this.customCollections = []; // 사용자 맞춤 AI 생성 단어장 메타데이터 [{ id, title, badge, category, purpose, level, theme, wordsPerDay, totalDays, totalWords, description, createdAt }]
        this.customWords = []; // 사용자 맞춤 AI 생성 단어 데이터 [{ collectionId, collectionTitle, DAY, 번호, 단어, 영단어, 품사, 뜻, 예문, 해석, 예문해석, category, badge }]
        this.schoolProfile = {
            schoolName: '',
            schoolType: 'middle', // 'middle' | 'high'
            grade: 2,
            semester: 1,
            textbook: null,
            subTextbook: '',
            examDDay: null
        };
        this.externalStudies = []; // 외부 학습 교재 및 과제 목록
    }

    // ------------------------------------------------------------------------
    // 다중 사용자(아이디) 프로필 및 레지스트리 관리 (Multi-User Profile Manager)
    // ------------------------------------------------------------------------
    initUserRegistry() {
        try {
            const raw = localStorage.getItem(USERS_REGISTRY_KEY);
            if (raw) {
                this.userRegistry = JSON.parse(raw);
                if (!this.userRegistry.users || !Array.isArray(this.userRegistry.users) || this.userRegistry.users.length === 0) {
                    this.userRegistry = this.createDefaultRegistry();
                    this.saveUserRegistry();
                }
            } else {
                this.userRegistry = this.createDefaultRegistry();
                this.saveUserRegistry();
                // 기존 레거시 데이터가 있으면 user_default로 안전하게 마이그레이션
                this.migrateLegacyDataToUser('user_default');
            }

            // activeUserId 유효성 확인
            const activeUser = this.userRegistry.users.find(u => u.id === this.userRegistry.activeUserId);
            if (!activeUser) {
                this.userRegistry.activeUserId = this.userRegistry.users[0].id;
                this.saveUserRegistry();
            }
        } catch (e) {
            console.error('Failed to init user registry:', e);
            this.userRegistry = this.createDefaultRegistry();
        }
    }

    createDefaultRegistry() {
        return {
            activeUserId: 'user_default',
            users: [
                {
                    id: 'user_default',
                    username: '기본 사용자',
                    avatar: '🎓',
                    grade: '중등 통합',
                    createdAt: new Date().toISOString(),
                    lastActiveAt: new Date().toISOString()
                }
            ]
        };
    }

    migrateLegacyDataToUser(targetUserId) {
        try {
            Object.keys(LEGACY_STORAGE_KEYS).forEach(k => {
                const legKey = LEGACY_STORAGE_KEYS[k];
                const oldVal = localStorage.getItem(legKey);
                if (oldVal !== null) {
                    const newKey = `veritas_${targetUserId}_${k.toLowerCase()}_v1`;
                    if (localStorage.getItem(newKey) === null) {
                        localStorage.setItem(newKey, oldVal);
                    }
                }
            });
        } catch (e) {
            console.error('Migration error:', e);
        }
    }

    saveUserRegistry() {
        try {
            localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(this.userRegistry));
        } catch (e) {
            console.error('Failed to save user registry:', e);
        }
    }

    getStorageKey(type) {
        const userId = (this.userRegistry && this.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_${String(type).toLowerCase()}_v1`;
    }

    getActiveUser() {
        if (!this.userRegistry || !this.userRegistry.users) return null;
        return this.userRegistry.users.find(u => u.id === this.userRegistry.activeUserId) || this.userRegistry.users[0];
    }

    getAllUsers() {
        if (!this.userRegistry || !this.userRegistry.users) return [];
        return [...this.userRegistry.users];
    }

    createUser({ username, avatar = '🎓', grade = '중등', seedSample = false }) {
        const trimmedName = String(username || '').trim() || `학습자 ${this.userRegistry.users.length + 1}`;
        const newId = 'user_' + Date.now();
        const newUser = {
            id: newId,
            username: trimmedName,
            avatar: avatar || '🎓',
            grade: grade || '중등',
            createdAt: new Date().toISOString(),
            lastActiveAt: new Date().toISOString()
        };

        this.userRegistry.users.push(newUser);
        this.saveUserRegistry();

        // 새 사용자로 즉시 전환 (샘플 단어 자동 주입 없음)
        this.switchUser(newId, { seedSample: false });
        return newUser;
    }

    switchUser(targetUserId, options = {}) {
        const targetUser = this.userRegistry.users.find(u => u.id === targetUserId);
        if (!targetUser) {
            console.error('User not found:', targetUserId);
            return null;
        }

        // 현재 사용자 데이터 우선 안전 보관
        this.saveAll();

        // 활성 사용자 ID 갱신
        this.userRegistry.activeUserId = targetUserId;
        targetUser.lastActiveAt = new Date().toISOString();
        this.saveUserRegistry();

        // 상태 초기화 및 해당 사용자 데이터 로드
        this.resetState();
        this.loadAll();

        // 사용자 설정의 studentName 동기화
        if (targetUser.username && this.settings.studentName !== targetUser.username) {
            this.settings.studentName = targetUser.username;
            this.saveSettings();
        }

        // 이벤트 디스패치
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('veritas:user-switched', {
                detail: { user: targetUser }
            }));
        }

        return targetUser;
    }

    updateUser(userId, { username, avatar, grade }) {
        const user = this.userRegistry.users.find(u => u.id === userId);
        if (!user) return null;
        if (username !== undefined) user.username = String(username).trim();
        if (avatar !== undefined) user.avatar = avatar;
        if (grade !== undefined) user.grade = grade;
        this.saveUserRegistry();

        if (userId === this.userRegistry.activeUserId && username) {
            this.settings.studentName = username;
            this.saveSettings();
        }
        return user;
    }

    deleteUser(userId) {
        if (!this.userRegistry.users || this.userRegistry.users.length <= 1) {
            throw new Error('최소 한 명의 학습자 아이디는 유지되어야 합니다.');
        }

        const idx = this.userRegistry.users.findIndex(u => u.id === userId);
        if (idx === -1) return false;

        // 로컬스토리지에서 해당 사용자의 모든 데이터 삭제
        const prefix = `veritas_${userId}_`;
        try {
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith(prefix)) {
                    keysToRemove.push(k);
                }
            }
            keysToRemove.forEach(k => localStorage.removeItem(k));
        } catch (e) {
            console.error('Error clearing user keys:', e);
        }

        // 목록에서 제거
        this.userRegistry.users.splice(idx, 1);

        // 만약 삭제한 사용자가 현재 활성 사용자였다면 첫 번째 사용자로 자동 전환
        if (this.userRegistry.activeUserId === userId) {
            const nextUser = this.userRegistry.users[0];
            this.userRegistry.activeUserId = nextUser.id;
            this.saveUserRegistry();
            this.resetState();
            this.loadAll();
        } else {
            this.saveUserRegistry();
        }

        return true;
    }

    saveAll() {
        this.saveWords();
        this.saveSettings();
        this.savePlans();
        this.saveBookmarks();
        this.saveHistory();
        this.saveDailyMissions();
        this.saveReadingRecords();
        this.saveUserProfile();
        this.saveWrongAnswers();
        this.saveMockExams();
        this.saveCustomCollections();
        this.saveCustomWords();
        this.saveSchoolProfile();
        this.saveExternalStudies();
    }

    loadAll() {
        try {
            const isDefaultUser = (this.userRegistry && this.userRegistry.activeUserId) === 'user_default';
            const userWordsKey = this.getStorageKey('WORDS');
            const rawUserWords = localStorage.getItem(userWordsKey);
            const rawLegacyWords = isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.WORDS) : null;

            let parsedUserWords = [];
            let parsedLegacyWords = [];
            try { if (rawUserWords) parsedUserWords = JSON.parse(rawUserWords); } catch (e) {}
            try { if (rawLegacyWords) parsedLegacyWords = JSON.parse(rawLegacyWords); } catch (e) {}

            if (Array.isArray(parsedUserWords) && parsedUserWords.length > 0) {
                // 기본 사용자의 경우 레거시 키에 더 많은 등록 단어가 있다면 병합 복구
                const isUserOnlySamples = parsedUserWords.every(w => String(w.id || '').startsWith('sample-'));
                const hasLegacyRealWords = isDefaultUser && Array.isArray(parsedLegacyWords) && parsedLegacyWords.some(w => !String(w.id || '').startsWith('sample-'));
                if (isUserOnlySamples && hasLegacyRealWords) {
                    this.words = parsedLegacyWords;
                    localStorage.setItem(userWordsKey, JSON.stringify(this.words));
                } else {
                    this.words = parsedUserWords;
                }
            } else if (isDefaultUser && Array.isArray(parsedLegacyWords) && parsedLegacyWords.length > 0) {
                this.words = parsedLegacyWords;
                localStorage.setItem(userWordsKey, JSON.stringify(this.words));
            } else {
                // 신규/타 아이디 생성 시 완전한 클린 상태 유지 (타 아이디 데이터 누출 원천 차단)
                this.words = [];
            }

            // 자동 16개 샘플 단어(sample-*) 제거
            if (Array.isArray(this.words) && this.words.length > 0) {
                const hadSamples = this.words.some(w => String(w.id || '').startsWith('sample-'));
                if (hadSamples) {
                    this.words = this.words.filter(w => !String(w.id || '').startsWith('sample-'));
                    localStorage.setItem(userWordsKey, JSON.stringify(this.words));
                }
            }

            // 기존 등록 단어 중 예문이 비어있거나 구버전 정적 오류 문장인 경우 자동 보강
            if (window.contextSentenceHelper && Array.isArray(this.words)) {
                this.words.forEach(w => {
                    try {
                        if ((!w.example || !w.example.trim() || w.example.includes('meaning of ______ clearly')) && !w.isReadingPassage && w.word) {
                            const sInfo = window.contextSentenceHelper.getOrGenerateSentence(w);
                            if (sInfo && sInfo.sentence) {
                                w.example = sInfo.sentence;
                                w.exampleMeaning = sInfo.translation;
                            }
                        }
                    } catch (err) {}
                });
            }

            const rawSettings = localStorage.getItem(this.getStorageKey('SETTINGS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.SETTINGS) : null);
            if (rawSettings) {
                this.settings = { ...this.settings, ...JSON.parse(rawSettings) };
            }

            const rawPlans = localStorage.getItem(this.getStorageKey('PLANS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.PLANS) : null);
            if (rawPlans) {
                this.plans = JSON.parse(rawPlans);
            } else {
                this.plans = {};
            }

            const rawBookmarks = localStorage.getItem(this.getStorageKey('BOOKMARKS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.BOOKMARKS) : null);
            if (rawBookmarks) {
                this.bookmarks = JSON.parse(rawBookmarks);
            } else {
                this.bookmarks = [];
            }

            const rawHistory = localStorage.getItem(this.getStorageKey('HISTORY')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.HISTORY) : null);
            if (rawHistory) {
                this.history = JSON.parse(rawHistory);
            } else {
                this.history = [];
            }

            const rawMissions = localStorage.getItem(this.getStorageKey('DAILY_MISSIONS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.DAILY_MISSIONS) : null);
            if (rawMissions) {
                this.dailyMissions = JSON.parse(rawMissions);
            } else {
                this.dailyMissions = {};
            }

            const rawReadingRecords = localStorage.getItem(this.getStorageKey('READING_RECORDS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.READING_RECORDS) : null);
            if (rawReadingRecords) {
                this.readingRecords = JSON.parse(rawReadingRecords);
            } else {
                this.readingRecords = {};
            }

            const rawProfile = localStorage.getItem(this.getStorageKey('USER_PROFILE')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.USER_PROFILE) : null);
            if (rawProfile) {
                this.userProfile = { ...this.userProfile, ...JSON.parse(rawProfile) };
            }

            const rawWrongAnswers = localStorage.getItem(this.getStorageKey('WRONG_ANSWERS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.WRONG_ANSWERS) : null);
            this.wrongAnswers = rawWrongAnswers ? JSON.parse(rawWrongAnswers) : [];

            const rawMockExams = localStorage.getItem(this.getStorageKey('MOCK_EXAMS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.MOCK_EXAMS) : null);
            this.mockExams = rawMockExams ? JSON.parse(rawMockExams) : [];

            const rawCustomColls = localStorage.getItem(this.getStorageKey('CUSTOM_COLLECTIONS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.CUSTOM_COLLECTIONS) : null);
            this.customCollections = rawCustomColls ? JSON.parse(rawCustomColls) : [];

            const rawCustomWords = localStorage.getItem(this.getStorageKey('CUSTOM_WORDS')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.CUSTOM_WORDS) : null);
            this.customWords = rawCustomWords ? JSON.parse(rawCustomWords) : [];

            const rawSchool = localStorage.getItem(this.getStorageKey('SCHOOL_PROFILE')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.SCHOOL_PROFILE) : null);
            if (rawSchool) {
                try {
                    this.schoolProfile = { ...this.schoolProfile, ...JSON.parse(rawSchool) };
                } catch (e) {}
            }

            const rawExt = localStorage.getItem(this.getStorageKey('EXTERNAL_STUDIES')) || (isDefaultUser ? localStorage.getItem(LEGACY_STORAGE_KEYS.EXTERNAL_STUDIES) : null);
            if (rawExt) {
                try {
                    this.externalStudies = JSON.parse(rawExt);
                } catch (e) {}
            } else {
                this.externalStudies = [];
            }

            // 출석(Streak) 일자 갱신 검사
            this.updateDailyStreak();

            // 맞춤 바로가기 기본값 보장
            if (!this.settings.customShortcuts || !this.settings.customShortcuts.slot1 || !this.settings.customShortcuts.slot2) {
                this.settings.customShortcuts = {
                    slot1: { key: 'reading', label: '중·고등 내신 독해 & 비문학 풀기 →' },
                    slot2: { key: 'dictionary', label: '영단어 사전 열기' }
                };
            }

            // 단기/장기 학업 목표 기본값 보장
            if (!this.settings.learningGoals || !this.settings.learningGoals.shortTerm || !this.settings.learningGoals.longTerm) {
                const today = this.getTodayDateString();
                this.settings.learningGoals = {
                    activeMode: (this.settings.learningGoals && this.settings.learningGoals.activeMode) || 'short',
                    shortTerm: (this.settings.learningGoals && this.settings.learningGoals.shortTerm) || {
                        presetId: 'st_week_100',
                        title: '이번 주 테마 어휘 100단어 완독',
                        targetDays: 7,
                        targetCount: 100,
                        startDate: today,
                        targetType: 'words'
                    },
                    longTerm: (this.settings.learningGoals && this.settings.learningGoals.longTerm) || {
                        presetId: 'lt_neungryul_40',
                        title: '능률 VOCA 중등 고난도 40일 완강',
                        targetDays: 40,
                        targetCount: 1200,
                        startDate: today,
                        targetType: 'words'
                    }
                };
            }
        } catch (e) {
            console.error('Failed to load storage data:', e);
        }
    }

    seedSampleWords() {
        if (typeof SAMPLE_WORDS !== 'undefined' && Array.isArray(SAMPLE_WORDS)) {
            const today = this.getTodayDateString();
            this.words = SAMPLE_WORDS.map((item, index) => {
                const nextDate = this.addDays(today, item.stage ? SRS_INTERVALS[item.stage] || 1 : 1);
                return {
                    id: 'sample-' + (index + 1) + '-' + Date.now(),
                    word: item.word,
                    meaning: item.meaning,
                    partOfSpeech: item.partOfSpeech || 'n.',
                    example: item.example || '',
                    exampleMeaning: item.exampleMeaning || '',
                    level: item.level || 'middle',
                    tag: item.tag || '기본 단어',
                    planDate: today,
                    createdAt: Date.now() - (index * 86400000),
                    stage: item.stage || 1,
                    nextReviewDate: nextDate,
                    lastReviewed: item.stage > 1 ? Date.now() - 86400000 : null,
                    reviewCount: item.reviewCount || 0,
                    correctCount: item.correctCount || 0,
                    wrongCount: item.wrongCount || 0,
                    isWeak: item.isWeak || false
                };
            });
            this.saveWords();
        }
    }

    saveWords() {
        try {
            localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(this.words));
        } catch (e) {
            console.error('Failed to save words:', e);
        }
    }

    saveSettings() {
        try {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.settings));
        } catch (e) {
            console.error('Failed to save settings:', e);
        }
    }

    saveReadingRecords() {
        try {
            localStorage.setItem(STORAGE_KEYS.READING_RECORDS, JSON.stringify(this.readingRecords));
        } catch (e) {
            console.error('Failed to save reading records:', e);
        }
    }

    saveUserProfile() {
        try {
            localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(this.userProfile));
        } catch (e) {
            console.error('Failed to save user profile:', e);
        }
    }

    saveProfile() {
        this.saveUserProfile();
    }

    saveWrongAnswers() {
        try {
            localStorage.setItem(this.getStorageKey('WRONG_ANSWERS'), JSON.stringify(this.wrongAnswers));
        } catch (e) {
            console.error('Failed to save wrong answers:', e);
        }
    }

    saveMockExams() {
        try {
            localStorage.setItem(this.getStorageKey('MOCK_EXAMS'), JSON.stringify(this.mockExams));
        } catch (e) {
            console.error('Failed to save mock exams:', e);
        }
    }

    // ------------------------------------------------------------------------
    // AI 맞춤 생성 단어장(Custom Vocabulary Units) 관리
    // ------------------------------------------------------------------------
    getCustomCollections() {
        return this.customCollections || [];
    }

    getCustomWords() {
        return this.customWords || [];
    }

    saveCustomCollections() {
        try {
            localStorage.setItem(this.getStorageKey('CUSTOM_COLLECTIONS'), JSON.stringify(this.customCollections));
        } catch (e) {
            console.error('Failed to save custom collections:', e);
        }
    }

    saveCustomWords() {
        try {
            localStorage.setItem(this.getStorageKey('CUSTOM_WORDS'), JSON.stringify(this.customWords));
        } catch (e) {
            console.error('Failed to save custom words:', e);
        }
    }

    saveCustomCollection(collectionMeta, wordsArray) {
        if (!collectionMeta || !collectionMeta.id) return false;
        if (!this.customCollections) this.customCollections = [];
        const existingIdx = this.customCollections.findIndex(c => c.id === collectionMeta.id);
        if (existingIdx !== -1) {
            this.customCollections[existingIdx] = collectionMeta;
        } else {
            this.customCollections.unshift(collectionMeta);
        }
        this.saveCustomCollections();

        if (!this.customWords) this.customWords = [];
        this.customWords = this.customWords.filter(w => w.collectionId !== collectionMeta.id);
        if (Array.isArray(wordsArray)) {
            this.customWords.push(...wordsArray);
        }
        this.saveCustomWords();
        return true;
    }

    deleteCustomCollection(collectionId) {
        if (!collectionId) return false;
        if (this.customCollections) {
            this.customCollections = this.customCollections.filter(c => c.id !== collectionId);
            this.saveCustomCollections();
        }
        if (this.customWords) {
            this.customWords = this.customWords.filter(w => w.collectionId !== collectionId);
            this.saveCustomWords();
        }
        if (this.words) {
            this.words = this.words.filter(w => w.curatedCollectionId !== collectionId);
            this.saveWords();
        }
        return true;
    }

    // ------------------------------------------------------------------------
    // 티어 & 숫자 레벨(Lv.) & 경험치(EXP) & 뱃지 시스템
    // ------------------------------------------------------------------------
    getTierCatalog() {
        return [
            { key: 'bronze', name: 'Bronze Scholar', shortName: 'Bronze', icon: '🌱', rank: 1, min: 0, next: 500, rangeLabel: '0 ~ 499', color: 'text-amber-700', bg: 'bg-amber-700', cardBg: 'bg-amber-50 border-amber-200', titleColor: 'text-amber-900' },
            { key: 'silver', name: 'Silver Scholar', shortName: 'Silver', icon: '🥉', rank: 2, min: 500, next: 1500, rangeLabel: '500 ~ 1,499', color: 'text-slate-300', bg: 'bg-slate-400', cardBg: 'bg-slate-100 border-slate-300', titleColor: 'text-slate-800' },
            { key: 'gold', name: 'Gold Scholar', shortName: 'Gold', icon: '🥈', rank: 3, min: 1500, next: 3500, rangeLabel: '1,500 ~ 3,499', color: 'text-amber-400', bg: 'bg-amber-500', cardBg: 'bg-yellow-50 border-yellow-300', titleColor: 'text-yellow-800' },
            { key: 'platinum', name: 'Platinum Scholar', shortName: 'Platinum', icon: '🥇', rank: 4, min: 3500, next: 7000, rangeLabel: '3,500 ~ 6,999', color: 'text-emerald-400', bg: 'bg-emerald-600', cardBg: 'bg-teal-50 border-teal-200', titleColor: 'text-teal-800' },
            { key: 'diamond', name: 'Diamond Fellow', shortName: 'Diamond', icon: '💎', rank: 5, min: 7000, next: 12000, rangeLabel: '7,000 ~ 11,999', color: 'text-cyan-400', bg: 'bg-cyan-500', cardBg: 'bg-cyan-50 border-cyan-200', titleColor: 'text-cyan-800' },
            { key: 'master', name: 'Grand Veritas Master', shortName: 'Master', icon: '👑', rank: 6, min: 12000, next: null, rangeLabel: '12,000+ EXP', color: 'text-amber-500', bg: 'bg-gradient-to-r from-amber-500 to-yellow-300', cardBg: 'bg-purple-50 border-purple-200', titleColor: 'text-purple-900' }
        ];
    }

    calculateTier(exp) {
        const val = Math.max(0, Number(exp) || 0);
        const tiers = this.getTierCatalog();
        for (let i = tiers.length - 1; i >= 0; i--) {
            if (val >= tiers[i].min) return tiers[i];
        }
        return tiers[0];
    }

    getCurrentTier() {
        return this.calculateTier(this.userProfile.exp || 0);
    }

    /**
     * EXP 기반 실시간 학도 레벨 계산 (Lv.1 ~ 무제한)
     * Lv.1→2: 100 EXP, 이후 레벨당 +40 EXP씩 완만 증가 (최대 500 EXP/레벨 캡)
     */
    calculateLevel(exp) {
        let remaining = Math.max(0, Math.floor(Number(exp) || 0));
        let level = 1;
        let requiredForNext = 100;
        let cumulativeStart = 0;

        while (remaining >= requiredForNext) {
            remaining -= requiredForNext;
            cumulativeStart += requiredForNext;
            level += 1;
            requiredForNext = Math.min(500, 100 + (level - 1) * 40);
        }

        const progressPercent = Math.min(100, Math.max(0, Math.round((remaining / requiredForNext) * 100)));
        return {
            level,
            currentLevelExp: remaining,
            requiredForNext,
            remainingToNext: requiredForNext - remaining,
            progressPercent,
            totalExp: Math.max(0, Math.floor(Number(exp) || 0)),
            nextLevelTotalExp: cumulativeStart + requiredForNext
        };
    }

    getCurrentLevel() {
        return this.calculateLevel(this.userProfile.exp || 0);
    }

    /**
     * 현재 사용자의 진단 학술 레벨 (1 ~ 10, 기본값 3)
     */
    getAcademicLevel() {
        const lvl = Number(this.userProfile && this.userProfile.academicLevel);
        return (lvl >= 1 && lvl <= 10) ? lvl : 3;
    }

    /**
     * 레벨 번호(1~10)에 따른 메타데이터 반환
     */
    getLevelInfo(levelNum = null) {
        const lvl = levelNum !== null ? Number(levelNum) : this.getAcademicLevel();
        const validLvl = (lvl >= 1 && lvl <= 10) ? lvl : 3;
        return ACADEMIC_LEVELS[validLvl] || ACADEMIC_LEVELS[3];
    }

    /**
     * 학술 레벨 수동 지정 및 저장
     */
    setAcademicLevel(levelNum) {
        const lvl = Math.min(10, Math.max(1, Number(levelNum) || 3));
        this.userProfile.academicLevel = lvl;
        this.saveUserProfile();
        return this.getLevelInfo(lvl);
    }

    /**
     * 레벨테스트 결과 저장 및 +150 EXP 보상 지급
     */
    saveLevelTestResult({ questionCount = 10, score = 0, correctCount = 0, level = 3, categoryScores = {}, isAdaptive = false }) {
        const assignedLevel = Math.min(10, Math.max(1, Number(level) || 3));
        this.userProfile.academicLevel = assignedLevel;
        if (!Array.isArray(this.userProfile.levelTestHistory)) {
            this.userProfile.levelTestHistory = [];
        }
        const record = {
            id: `lt-${Date.now()}`,
            date: this.getTodayDateString(),
            timestamp: Date.now(),
            questionCount,
            score,
            correctCount,
            level: assignedLevel,
            categoryScores,
            isAdaptive: Boolean(isAdaptive)
        };
        this.userProfile.levelTestHistory.unshift(record);
        
        // 보상 EXP 150 지급
        const expResult = this.addExp(150, '실력 진단 레벨테스트 완료');
        this.saveUserProfile();

        // 메인 헤더 및 배너 UI 갱신 이벤트
        if (window.app && typeof window.app.updateHeaderAcademicLevelBadge === 'function') {
            window.app.updateHeaderAcademicLevelBadge();
        }

        return {
            record,
            levelInfo: this.getLevelInfo(assignedLevel),
            expGained: expResult.gained
        };
    }

    addExp(amount, reason = '') {
        if (!amount || amount <= 0) return { gained: 0, newExp: this.userProfile.exp };
        const prevTier = this.getCurrentTier();
        const prevLevel = this.getCurrentLevel();

        this.userProfile.exp = (this.userProfile.exp || 0) + amount;

        // EXP 획득 이력 기록 (최근 100건)
        if (!Array.isArray(this.userProfile.expHistory)) {
            this.userProfile.expHistory = [];
        }
        this.userProfile.expHistory.push({
            amount,
            reason: reason || '학습 완료',
            timestamp: new Date().toISOString(),
            totalExp: this.userProfile.exp
        });
        if (this.userProfile.expHistory.length > 100) {
            this.userProfile.expHistory = this.userProfile.expHistory.slice(-100);
        }

        // 뱃지 검사 (해금 보너스 EXP까지 반영 후 최종 레벨/티어 계산)
        const unlockedBadges = this.checkAndUnlockBadges();

        const newTier = this.getCurrentTier();
        const newLevel = this.getCurrentLevel();
        const tierChanged = prevTier.key !== newTier.key && newTier.rank > prevTier.rank;
        const levelUp = newLevel.level > prevLevel.level;

        if (tierChanged) {
            this.userProfile.tier = newTier.key;
        }
        this.userProfile.level = newLevel.level;
        this.saveUserProfile();

        if (window.achievements) {
            if (typeof window.achievements.renderHeaderCapsule === 'function') {
                window.achievements.renderHeaderCapsule();
            }
            if (typeof window.achievements.renderDashboardCard === 'function') {
                window.achievements.renderDashboardCard();
            }
            if (typeof window.achievements.showFloatingExpGain === 'function') {
                window.achievements.showFloatingExpGain(amount, reason || '학습 완료');
            }
            if ((levelUp || tierChanged) && typeof window.achievements.triggerLevelUpCelebration === 'function') {
                window.achievements.triggerLevelUpCelebration({
                    prevLevel,
                    newLevel,
                    prevTier,
                    newTier,
                    levelUp,
                    tierChanged,
                    amount,
                    reason: reason || '학습 완료'
                });
            }
        }

        if (!levelUp && !tierChanged && window.readingEngine && typeof window.readingEngine.showToast === 'function') {
            window.readingEngine.showToast(`✨ +${amount} EXP 획득! (${reason || '학습 완료'})`);
        }

        return {
            gained: amount,
            newExp: this.userProfile.exp,
            levelUp,
            prevLevel,
            newLevel,
            tierChanged,
            newTier,
            unlockedBadges
        };
    }

    updateDailyStreak() {
        const today = this.getTodayDateString();
        const lastDate = this.userProfile.lastActiveDate;
        if (!lastDate) {
            this.userProfile.streak = 1;
            this.userProfile.maxStreak = Math.max(this.userProfile.maxStreak || 0, 1);
            this.userProfile.lastActiveDate = today;
            this.saveUserProfile();
            return;
        }
        if (lastDate === today) {
            return; // 오늘 이미 출석 반영됨
        }
        const yesterday = this.addDays(today, -1);
        if (lastDate === yesterday) {
            this.userProfile.streak = (this.userProfile.streak || 0) + 1;
        } else {
            this.userProfile.streak = 1; // 연속 끊김
        }
        this.userProfile.maxStreak = Math.max(this.userProfile.maxStreak || 0, this.userProfile.streak);
        this.userProfile.lastActiveDate = today;
        this.saveUserProfile();
        this.addExp(20, '매일 출석 보너스');
    }

    /**
     * 잔디(HeatmapEngine)의 실제 연속 학습 기록과 프로필 스트릭 동기화
     */
    syncStreakFromHeatmap(currentStreak = 0, maxStreak = 0, studiedToday = false) {
        if (!this.userProfile) return;
        const safeCurrent = Math.max(0, Number(currentStreak) || 0);
        const safeMax = Math.max(0, Number(maxStreak) || 0);
        const prevStreak = this.userProfile.streak || 0;

        this.userProfile.heatmapStreak = safeCurrent;
        this.userProfile.studiedToday = Boolean(studiedToday);
        if (safeCurrent > prevStreak) {
            this.userProfile.streak = safeCurrent;
        }
        this.userProfile.maxStreak = Math.max(this.userProfile.maxStreak || 0, safeMax, this.userProfile.streak || 0);
        this.saveUserProfile();

        // 스트릭이 상승했거나 마일스톤을 달성한 경우 배지 검사
        this.checkAndUnlockBadges();
        if (window.achievements && typeof window.achievements.renderDashboardCard === 'function') {
            window.achievements.renderDashboardCard();
        }
    }

    /**
     * 일일 학습 목표 달성 체크 및 1일 1회 보너스(+30 EXP) + 축하 연출
     */
    checkDailyMissionBonus() {
        const today = this.getTodayDateString();
        if (this.userProfile.lastDailyBonusDate === today) return false;

        const target = Number(this.settings?.dailyTarget) || 20;
        const todayDoneCount = (this.words || []).filter(w => {
            if (w.isReadingPassage || w.isGrammarUnit || w.isEBookTask) return false;
            const reviewedToday = w.lastReviewed && String(w.lastReviewed).slice(0, 10) === today;
            const completedToday = w.completedAt && String(w.completedAt).slice(0, 10) === today;
            return reviewedToday || completedToday;
        }).length;

        if (todayDoneCount >= target) {
            this.userProfile.lastDailyBonusDate = today;
            this.userProfile.studiedToday = true;
            this.saveUserProfile();
            this.addExp(30, `일일 학습 목표 달성 (${target}단어 완수)`);
            if (window.achievements && typeof window.achievements.triggerDailyMissionCelebration === 'function') {
                window.achievements.triggerDailyMissionCelebration({ target, completed: todayDoneCount, bonusExp: 30 });
            }
            return true;
        }
        return false;
    }

    checkAndUnlockBadges() {
        if (!this.userProfile.badges) this.userProfile.badges = [];
        const currentBadges = new Set(this.userProfile.badges);
        const newUnlocked = [];
        const effectiveStreak = Math.max(this.userProfile.streak || 0, this.userProfile.heatmapStreak || 0, this.userProfile.maxStreak || 0);

        const BADGE_RULES = [
            { id: 'streak_3', name: '작심삼일 탈출', desc: '3일 연속 학습 달성', exp: 100, check: () => effectiveStreak >= 3 },
            { id: 'streak_7', name: '성실의 미덕', desc: '7일 연속 학습 달성', exp: 150, check: () => effectiveStreak >= 7 },
            { id: 'streak_14', name: '2주 연속 습관', desc: '14일 연속 학습 달성', exp: 200, check: () => effectiveStreak >= 14 },
            { id: 'streak_30', name: '불굴의 학도', desc: '30일 연속 학습 달성', exp: 300, check: () => effectiveStreak >= 30 },
            { id: 'streak_60', name: '습관의 정점', desc: '60일 연속 학습 달성', exp: 400, check: () => effectiveStreak >= 60 },
            { id: 'streak_100', name: '베리타스 레전드', desc: '100일 연속 학습 달성', exp: 600, check: () => effectiveStreak >= 100 },
            { id: 'voca_50', name: '어휘 탐험가', desc: '단어 50개 마스터 (플래시카드+퀴즈)', exp: 100, check: () => this.words.filter(w => (w.flashcardDone && w.quizDone) || w.studyCompleted).length >= 50 },
            { id: 'voca_200', name: '보카 마스터', desc: '단어 200개 마스터', exp: 200, check: () => this.words.filter(w => (w.flashcardDone && w.quizDone) || w.studyCompleted).length >= 200 },
            { id: 'voca_500', name: '걸어다니는 사전', desc: '단어 500개 마스터', exp: 300, check: () => this.words.filter(w => (w.flashcardDone && w.quizDone) || w.studyCompleted).length >= 500 },
            { id: 'reading_100_1', name: '첫 만점의 기쁨', desc: '내신 독해 100점 1회 달성', exp: 100, check: () => Object.values(this.readingRecords || {}).filter(r => r.score === 100).length >= 1 },
            { id: 'reading_100_5', name: '독해 우등생', desc: '내신 독해 100점 5회 달성', exp: 200, check: () => Object.values(this.readingRecords || {}).filter(r => r.score === 100).length >= 5 },
            { id: 'reading_100_20', name: '독해 지존', desc: '내신 독해 100점 20회 달성', exp: 300, check: () => Object.values(this.readingRecords || {}).filter(r => r.score === 100).length >= 20 },
            { id: 'scramble_5', name: '구문의 시작', desc: '서술형 어순배열 5문장 성공', exp: 100, check: () => (this.userProfile.completedScrambles || []).length >= 5 },
            { id: 'scramble_20', name: '서술형 마스터', desc: '서술형 어순배열 20문장 성공', exp: 200, check: () => (this.userProfile.completedScrambles || []).length >= 20 },
            { id: 'wrong_5', name: '오답 청소기', desc: '오답노트 5문제 극복 완료', exp: 100, check: () => (this.wrongAnswers || []).filter(w => w.isResolved).length >= 5 },
            { id: 'wrong_20', name: '약점 제로', desc: '오답노트 20문제 극복 완료', exp: 200, check: () => (this.wrongAnswers || []).filter(w => w.isResolved).length >= 20 },
            { id: 'weak_master_10', name: '취약 어휘 헌터', desc: '취약 단어 10개 극복 완료', exp: 150, check: () => (this.userProfile.resolvedWeakWordsCount || 0) >= 10 },
            { id: 'exam_1', name: '실전 첫걸음', desc: '내신 모의고사 1회 완주', exp: 100, check: () => (this.mockExams || []).length >= 1 },
            { id: 'exam_5', name: '시험의 고수', desc: '내신 모의고사 5회 완주', exp: 200, check: () => (this.mockExams || []).length >= 5 },
            { id: 'tier_silver', name: '정진하는 학도', desc: '실버 학도(500 EXP) 등극', exp: 150, check: () => (this.userProfile.exp || 0) >= 500 }
        ];

        BADGE_RULES.forEach(badge => {
            if (!currentBadges.has(badge.id) && badge.check()) {
                currentBadges.add(badge.id);
                this.userProfile.badges.push(badge.id);
                newUnlocked.push(badge);
                // 뱃지 해금 보너스 경험치 지급 (순환 방지 위해 직접 합산 + 이력 기록)
                this.userProfile.exp = (this.userProfile.exp || 0) + badge.exp;
                if (!Array.isArray(this.userProfile.expHistory)) this.userProfile.expHistory = [];
                this.userProfile.expHistory.push({
                    amount: badge.exp,
                    reason: `🏅 업적 뱃지 달성: ${badge.name}`,
                    timestamp: new Date().toISOString(),
                    totalExp: this.userProfile.exp
                });
            }
        });

        if (newUnlocked.length > 0) {
            this.saveUserProfile();
            if (window.achievements) {
                if (typeof window.achievements.queueBadgeCelebrations === 'function') {
                    window.achievements.queueBadgeCelebrations(newUnlocked);
                } else if (typeof window.achievements.triggerBadgeCelebration === 'function') {
                    window.achievements.triggerBadgeCelebration(newUnlocked[0]);
                }
            }
        }
        return newUnlocked;
    }

    // ------------------------------------------------------------------------
    // 스마트 오답노트 관리
    // ------------------------------------------------------------------------
    recordWrongAnswer(wrongData) {
        if (!wrongData || !wrongData.questionText) return;
        if (!this.wrongAnswers) this.wrongAnswers = [];
        
        // 기존 동일 문제 여부 확인
        const existing = this.wrongAnswers.find(w => w.questionText === wrongData.questionText);
        if (existing) {
            existing.wrongCount = (existing.wrongCount || 1) + 1;
            existing.userChoice = wrongData.userChoice || existing.userChoice;
            existing.date = this.getTodayDateString();
            existing.isResolved = false; // 재오답 발생 시 미해결 상태 복귀
        } else {
            this.wrongAnswers.unshift({
                id: 'wa-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
                sourceType: wrongData.sourceType || 'reading', // 'quiz' | 'reading' | 'scramble' | 'exam'
                passageId: wrongData.passageId || '',
                passageTitle: wrongData.passageTitle || '',
                questionText: wrongData.questionText,
                userChoice: wrongData.userChoice || '',
                correctChoice: wrongData.correctChoice || '',
                explanation: wrongData.explanation || '',
                options: wrongData.options || [],
                correctIndex: wrongData.correctIndex ?? null,
                date: this.getTodayDateString(),
                isResolved: false,
                wrongCount: 1
            });
        }
        this.saveWrongAnswers();
        if (window.wrongNote && typeof window.wrongNote.render === 'function') {
            window.wrongNote.render();
        }
    }

    resolveWrongAnswer(id) {
        if (!this.wrongAnswers) return false;
        const item = this.wrongAnswers.find(w => w.id === id);
        if (item && !item.isResolved) {
            item.isResolved = true;
            item.resolvedAt = this.getTodayDateString();
            this.saveWrongAnswers();
            this.addExp(15, '오답 극복 보너스');
            this.checkAndUnlockBadges();
            if (window.wrongNote && typeof window.wrongNote.render === 'function') {
                window.wrongNote.render();
            }
            return true;
        }
        return false;
    }

    getUnresolvedWrongAnswers(filterType = 'all') {
        if (!this.wrongAnswers) return [];
        return this.wrongAnswers.filter(w => {
            if (w.isResolved) return false;
            if (filterType === 'all') return true;
            return w.sourceType === filterType;
        });
    }

    // ------------------------------------------------------------------------
    // 서술형 어순배열 완수 기록
    // ------------------------------------------------------------------------
    recordScrambleCompletion(scrambleId, isOneShot = true) {
        if (!this.userProfile.completedScrambles) {
            this.userProfile.completedScrambles = [];
        }
        const isFirstTime = !this.userProfile.completedScrambles.includes(scrambleId);
        if (isFirstTime) {
            this.userProfile.completedScrambles.push(scrambleId);
        }
        const expGain = 15 + (isOneShot ? 5 : 0);
        this.addExp(expGain, isOneShot ? '어순 배열 원샷 정답' : '어순 배열 완성');
        this.checkAndUnlockBadges();
        this.saveUserProfile();

        // 학습 이력에 기록
        this.recordHistoryLog({
            type: 'scramble',
            title: `서술형 영작: 문장 어순배열 클리닉`,
            detail: `${isOneShot ? '원샷 퍼펙트 정답' : '어순배열 완성'} (${scrambleId}) • EXP +${expGain}`,
            score: 100,
            total: 100,
            accuracy: 100,
            actionTab: 'reading'
        });

        return { isFirstTime, expGain };
    }

    // ------------------------------------------------------------------------
    // 내신 실전 모의고사 기록
    // ------------------------------------------------------------------------
    recordMockExamResult(examData) {
        if (!this.mockExams) this.mockExams = [];
        const record = {
            id: 'exam-' + Date.now(),
            title: examData.title || '내신 실전 모의고사',
            grade: examData.grade || 'all',
            score: examData.score || 0,
            totalQuestions: examData.totalQuestions || 20,
            correctCount: examData.correctCount || 0,
            timeSpentSec: examData.timeSpentSec || 0,
            date: this.getTodayDateString()
        };
        this.mockExams.unshift(record);
        this.saveMockExams();

        // EXP 계산: 20문항 이상이면 1.5배 보너스
        const baseScore = record.score;
        const expGain = record.totalQuestions >= 20 ? Math.round(baseScore * 1.5) : baseScore;
        this.addExp(expGain, `내신 모의고사 완주 (${baseScore}점)`);
        this.checkAndUnlockBadges();

        // 학습 이력에 기록
        this.recordHistoryLog({
            type: 'exam',
            title: `실전 모의고사: ${record.title}`,
            detail: `성적: ${record.score}점 (정답 ${record.correctCount}/${record.totalQuestions}문항) • 소요시간 ${Math.floor(record.timeSpentSec / 60)}분 ${record.timeSpentSec % 60}초`,
            score: record.score,
            total: 100,
            accuracy: record.score,
            actionTab: 'reading'
        });

        return record;
    }

    // ------------------------------------------------------------------------
    // 맞춤형 메인 바로가기 2개 관리
    // ------------------------------------------------------------------------
    getCustomShortcuts() {
        if (!this.settings.customShortcuts || !this.settings.customShortcuts.slot1 || !this.settings.customShortcuts.slot2) {
            this.settings.customShortcuts = {
                slot1: { key: 'reading', label: '중·고등 내신 독해 & 비문학 풀기 →' },
                slot2: { key: 'dictionary', label: '영단어 사전 열기' }
            };
        }
        return this.settings.customShortcuts;
    }

    saveCustomShortcuts(slot1, slot2) {
        this.settings.customShortcuts = {
            slot1: {
                key: slot1.key || 'reading',
                label: slot1.label || '중·고등 내신 독해 & 비문학 풀기 →'
            },
            slot2: {
                key: slot2.key || 'dictionary',
                label: slot2.label || '영단어 사전 열기'
            }
        };
        this.saveSettings();
        return this.settings.customShortcuts;
    }

    // ------------------------------------------------------------------------
    // 단기 & 장기 학업 목표 관리
    // ------------------------------------------------------------------------
    getLearningGoals() {
        if (!this.settings.learningGoals) {
            const today = this.getTodayDateString();
            this.settings.learningGoals = {
                activeMode: 'short',
                shortTerm: {
                    presetId: 'st_week_100',
                    title: '이번 주 테마 어휘 100단어 완독',
                    targetDays: 7,
                    targetCount: 100,
                    startDate: today,
                    targetType: 'words'
                },
                longTerm: {
                    presetId: 'lt_neungryul_40',
                    title: '능률 VOCA 중등 고난도 40일 완강',
                    targetDays: 40,
                    targetCount: 1200,
                    startDate: today,
                    targetType: 'words'
                }
            };
        }
        return this.settings.learningGoals;
    }

    getActiveGoal() {
        const goals = this.getLearningGoals();
        const mode = goals.activeMode === 'long' ? 'longTerm' : 'shortTerm';
        return {
            mode: goals.activeMode,
            goal: goals[mode]
        };
    }

    setActiveGoalMode(mode) {
        if (!this.settings.learningGoals) this.getLearningGoals();
        this.settings.learningGoals.activeMode = (mode === 'long') ? 'long' : 'short';
        this.saveSettings();
        return this.settings.learningGoals.activeMode;
    }

    saveLearningGoal(mode, goalData) {
        if (!this.settings.learningGoals) this.getLearningGoals();
        const key = mode === 'long' ? 'longTerm' : 'shortTerm';
        this.settings.learningGoals[key] = {
            ...this.settings.learningGoals[key],
            ...goalData
        };
        this.saveSettings();
        return this.settings.learningGoals[key];
    }

    getGoalProgress(goal) {
        if (!goal) return { current: 0, target: 100, pct: 0, daysLeft: 0, totalDays: 7, isExpired: false, dailyPace: 0, daysPassed: 0, startDate: this.getTodayDateString() };

        const target = parseInt(goal.targetCount) || 100;
        const totalDays = parseInt(goal.targetDays) || 7;
        const startDate = goal.startDate || this.getTodayDateString();

        const start = new Date(startDate);
        const today = new Date(this.getTodayDateString());
        const diffTime = today.getTime() - start.getTime();
        const daysPassed = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
        const daysLeft = Math.max(0, totalDays - daysPassed);
        const isExpired = daysPassed > totalDays;

        let current = 0;
        if (goal.targetType === 'passages') {
            const records = this.readingRecords || {};
            // 요구사항 1: 독해는 지문을 읽고 실전문제를 풀어 채점 완료된 지문만 카운트
            current = Object.values(records).filter(r => r && typeof r.score === 'number').length;
        } else if (goal.targetType === 'mastered') {
            current = this.words.filter(w => !w.isReadingPassage && (w.stage || 1) >= 5).length;
        } else {
            // 요구사항 1: 단어는 단순 등록이 아니라 플래시카드-스마트퀴즈를 완료했거나 학습된 단어만 카운트
            current = this.words.filter(w => {
                if (w.isReadingPassage) return false;
                return (w.flashcardDone && w.quizDone) || w.studyCompleted === true || (w.stage && w.stage >= 2);
            }).length;
        }

        const pct = Math.min(100, Math.round((current / target) * 100));
        const remainingCount = Math.max(0, target - current);
        const dailyPace = daysLeft > 0 ? Math.ceil(remainingCount / daysLeft) : remainingCount;

        return {
            current,
            target,
            pct,
            daysPassed,
            daysLeft,
            totalDays,
            isExpired,
            dailyPace,
            startDate
        };
    }

    /**
     * 단어 플래시카드 학습 완료 마킹
     */
    markWordFlashcardDone(wordId, rating = 'good') {
        const w = this.words.find(item => item.id === wordId);
        if (!w) return null;
        w.flashcardDone = true;
        w.lastRating = rating;
        if (w.quizDone) {
            w.studyCompleted = true;
            w.completedAt = Date.now();
        }
        this.saveWords();
        return w;
    }

    /**
     * 단어 스마트 퀴즈 학습 완료 마킹
     */
    markWordQuizDone(wordId, isCorrect = true) {
        const w = this.words.find(item => item.id === wordId);
        if (!w) return null;
        w.quizDone = true;
        if (isCorrect && w.flashcardDone) {
            w.studyCompleted = true;
            w.completedAt = Date.now();
        }
        this.saveWords();
        return w;
    }

    /**
     * 단어의 소속 단원(Unit / DAY / 컬렉션) 고유 키 식별
     */
    getWordUnitKey(w) {
        if (!w) return '';
        if (w.isNeungryul2025 && w.neungryulDay) {
            return `neungryul2025_${w.neungryulDay}`;
        }
        if (w.isNeungryulEtym2025 && w.neungryulDay) {
            return `neungryul_etym_${w.neungryulDay}`;
        }
        if (w.curatedCollectionId && w.curatedDay) {
            return `curated_${w.curatedCollectionId}_${w.curatedDay}`;
        }
        if (w.collectionId && (w.curatedDay || w.DAY)) {
            return `col_${w.collectionId}_${w.curatedDay || w.DAY}`;
        }
        if (w.tag && w.tag.trim()) {
            return `tag_${w.tag.trim().toLowerCase()}`;
        }
        if (w.planDate) {
            return `plan_${w.planDate}`;
        }
        return '';
    }

    /**
     * 스마트 퀴즈로 학습한 단어와 같은 단원이면서 플래시카드를 완료한 단어들을 학습 완료 상태로 자동 동기화
     */
    syncUnitCompletionForFlashcardWords(sampleWords = null) {
        const activeUnitKeys = new Set();

        // 1. 현재 퀴즈 세션의 단어들로부터 단원 키 추출
        if (Array.isArray(sampleWords) && sampleWords.length > 0) {
            sampleWords.forEach(w => {
                const k = this.getWordUnitKey(w);
                if (k) activeUnitKeys.add(k);
            });
        }

        // 2. 전체 단어 중 퀴즈를 완료한 이력이 있는 단어들의 단원 키도 수집
        this.words.forEach(w => {
            if (w.quizDone && !w.isReadingPassage) {
                const k = this.getWordUnitKey(w);
                if (k) activeUnitKeys.add(k);
            }
        });

        const today = this.getTodayDateString();
        // 오늘 일자의 퀴즈 완료 단어가 최소 1개 이상 있는지 확인
        const hasTodayQuizDone = this.words.some(w => w.planDate === today && w.quizDone);

        let syncedCount = 0;
        this.words.forEach(w => {
            if (!w.isReadingPassage && w.flashcardDone) {
                const k = this.getWordUnitKey(w);
                const isMatchingUnit = k && activeUnitKeys.has(k);
                // 오늘 학습한 단어이고 플래시카드를 완료했으며 오늘 퀴즈를 치른 경우 (예문 추가 어휘 및 개별 등록 단어 포함)
                const isTodayWordWithActiveQuiz = hasTodayQuizDone && w.planDate === today;

                if (isMatchingUnit || isTodayWordWithActiveQuiz) {
                    if (!w.quizDone || !w.studyCompleted) {
                        w.quizDone = true;
                        w.studyCompleted = true;
                        w.completedAt = w.completedAt || Date.now();
                        syncedCount++;
                    }
                }
            }
        });

        if (syncedCount > 0) {
            this.saveWords();
        }

        return syncedCount;
    }

    /**
     * 일자별 학습 플래너 완료 체크 상태 검증 및 업데이트 (플래시카드+퀴즈 모두 완료 시 ✓ 부여)
     */
    checkAndMarkDayCompletion(dateStr) {
        // 플래시카드는 완료했으나 스마트 퀴즈를 못 본 같은 단원 단어들 자동 완료 동기화
        this.syncUnitCompletionForFlashcardWords();

        if (!dateStr) dateStr = this.getTodayDateString();
        if (!this.plans[dateStr]) {
            this.plans[dateStr] = { restDay: false, memo: '', isDone: false };
        }
        const dayWords = this.getWordsByDate(dateStr).filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        const dayPassages = this.getWordsByDate(dateStr).filter(w => w.isReadingPassage && !w.isGrammarUnit);
        const dayGrammar = this.getWordsByDate(dateStr).filter(w => w.isGrammarUnit);

        const hasAnyItems = dayWords.length > 0 || dayPassages.length > 0 || dayGrammar.length > 0;
        if (!hasAnyItems) return false;

        const wordsCompleted = dayWords.length === 0 || dayWords.every(w => (w.flashcardDone && w.quizDone) || w.studyCompleted);
        const passagesCompleted = dayPassages.length === 0 || dayPassages.every(p => {
            const r = this.readingRecords && this.readingRecords[p.readingPassageId];
            return (r && typeof r.score === 'number') || p.studyCompleted;
        });
        const grammarCompleted = dayGrammar.length === 0 || dayGrammar.every(g => {
            const r = this.getGrammarUnitProgress(g.grammarUnitId || g.grammarUnitNo, g.grammarLevelCode);
            return (r && r.completed) || g.studyCompleted;
        });

        const allCompleted = wordsCompleted && passagesCompleted && grammarCompleted;

        this.plans[dateStr].flashcardDone = dayWords.some(w => w.flashcardDone);
        this.plans[dateStr].quizDone = dayWords.some(w => w.quizDone);
        this.plans[dateStr].isDone = allCompleted;
        if (allCompleted) {
            this.plans[dateStr].completedAt = this.plans[dateStr].completedAt || Date.now();
        }
        this.savePlans();
        return allCompleted;
    }

    /**
     * 학습 이력 로깅 (히스토리)
     */
    recordHistoryLog({ type, title, detail, score = null, total = null, accuracy = null, date = null, actionTab = null }) {
        if (!this.history || !Array.isArray(this.history)) this.history = [];
        const now = new Date();
        const logItem = {
            id: 'hist_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            timestamp: now.getTime(),
            date: date || this.getTodayDateString(),
            timeStr: now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
            type, // 'flashcard', 'quiz', 'grammar', 'native', 'ebook', 'reading', 'scramble', 'wrong', 'exam'
            title: title || '학습 세션',
            detail: detail || '',
            score,
            total,
            accuracy: accuracy !== null ? accuracy : (score !== null && total ? Math.round((score / total) * 100) : null),
            actionTab: actionTab || null
        };
        this.history.unshift(logItem);
        if (this.history.length > 500) this.history = this.history.slice(0, 500);
        this.saveHistory();
        return logItem;
    }

    /**
     * 전체 학습 기능 통합 이력 조회 (기존 로컬 저장소 진척도 자동 역병합)
     */
    getHistoryLogs(filterType = 'all') {
        const directLogs = (this.history || []).slice();
        const recordedKeys = new Set(directLogs.map(h => `${h.type}_${h.title}`));

        // 1. 문법 클리닉 진척도 역병합
        try {
            const userId = this.currentProfileId || 'default';
            const rawGrammar = localStorage.getItem(`veritas_grammar_progress_${userId}`);
            if (rawGrammar) {
                const gMap = JSON.parse(rawGrammar);
                Object.entries(gMap).forEach(([k, v]) => {
                    if (v && v.completed && !k.startsWith('lvl_')) {
                        const key = `grammar_Unit ${k}`;
                        if (!recordedKeys.has(key)) {
                            recordedKeys.add(key);
                            directLogs.push({
                                id: `hist-grammar-${k}`,
                                type: 'grammar',
                                title: `문법 클리닉: Unit ${k}`,
                                detail: `단원 진단 테스트 완료 • 획득 점수: ${v.score || 5}/5문항 (${v.stars || 3}★ 달성)`,
                                score: v.score || 5,
                                total: 5,
                                accuracy: Math.round(((v.score || 5) / 5) * 100),
                                timestamp: v.updatedAt ? new Date(v.updatedAt).getTime() : Date.now(),
                                date: v.updatedAt ? v.updatedAt.slice(0, 10) : this.getTodayDateString(),
                                actionTab: 'grammar'
                            });
                        }
                    }
                });
            }
        } catch (e) {
            console.error('Failed to aggregate grammar history:', e);
        }

        // 2. 원어민 실전 표현 완독 이력 역병합
        try {
            const nativeUnits = this.getNativeCompletedUnits() || [];
            nativeUnits.forEach(uId => {
                const unitObj = (window.NATIVE_UNITS_DATA || []).find(u => u.unitId === uId);
                const titleStr = unitObj ? `원어민 실전 표현: [${unitObj.seriesTitle || 'Native'}] ${unitObj.titleKo || unitObj.titleEn}` : `원어민 실전 표현: ${uId}`;
                const key = `native_${titleStr}`;
                if (!recordedKeys.has(key)) {
                    recordedKeys.add(key);
                    directLogs.push({
                        id: `hist-native-${uId}`,
                        type: 'native',
                        title: titleStr,
                        detail: `4단계 실전 스튜디오 완독 및 핵심 표현 SRS 복습 등록`,
                        score: 100,
                        total: 100,
                        accuracy: 100,
                        timestamp: Date.now(),
                        date: this.getTodayDateString(),
                        actionTab: 'expressions'
                    });
                }
            });
        } catch (e) {
            console.error('Failed to aggregate native history:', e);
        }

        // 3. e-Book 원서 완독 이력 역병합
        try {
            const ebMap = this.getEBookProgress();
            if (ebMap) {
                Object.entries(ebMap).forEach(([bId, p]) => {
                    if (p && p.completed) {
                        const book = (window.EBOOK_BOOKS_DATA || []).find(b => b.id === bId);
                        const titleStr = book ? `e-Book 원서 독해: [${book.seriesTitle || '원서'}] ${book.title}` : `e-Book 원서 독해: ${bId}`;
                        const key = `ebook_${titleStr}`;
                        if (!recordedKeys.has(key)) {
                            recordedKeys.add(key);
                            directLogs.push({
                                id: `hist-ebook-${bId}`,
                                type: 'ebook',
                                title: titleStr,
                                detail: `${book ? book.level : 'e-Book'} 원서 5단계 완독 파이프라인 정복 완료`,
                                score: 100,
                                total: 100,
                                accuracy: 100,
                                timestamp: p.completedAt || Date.now(),
                                date: p.completedAt ? new Date(p.completedAt).toISOString().slice(0, 10) : this.getTodayDateString(),
                                actionTab: 'ebook'
                            });
                        }
                    }
                });
            }
        } catch (e) {
            console.error('Failed to aggregate ebook history:', e);
        }

        // 4. 내신 실전 모의고사 역병합
        try {
            (this.mockExams || []).forEach(exam => {
                const titleStr = `실전 모의고사: ${exam.title || '내신 실전 모의고사'}`;
                const key = `exam_${titleStr}`;
                if (!recordedKeys.has(key)) {
                    recordedKeys.add(key);
                    directLogs.push({
                        id: `hist-${exam.id}`,
                        type: 'exam',
                        title: titleStr,
                        detail: `성적: ${exam.score}점 (정답 ${exam.correctCount || 0}/${exam.totalQuestions || 20}문항) • 소요시간 ${Math.floor((exam.timeSpentSec || 0) / 60)}분`,
                        score: exam.score,
                        total: 100,
                        accuracy: exam.score,
                        timestamp: exam.id ? Number(String(exam.id).replace('exam-', '')) || Date.now() : Date.now(),
                        date: exam.date || this.getTodayDateString(),
                        actionTab: 'reading'
                    });
                }
            });
        } catch (e) {
            console.error('Failed to aggregate mock exam history:', e);
        }

        // 최신순 정렬 (timestamp 내림차순)
        directLogs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        // 필터링 적용
        if (filterType === 'all') return directLogs;
        if (filterType === 'voca') return directLogs.filter(h => h.type === 'flashcard' || h.type === 'quiz');
        if (filterType === 'grammar') return directLogs.filter(h => h.type === 'grammar');
        if (filterType === 'native') return directLogs.filter(h => h.type === 'native');
        if (filterType === 'ebook') return directLogs.filter(h => h.type === 'ebook');
        if (filterType === 'reading') return directLogs.filter(h => h.type === 'reading');
        if (filterType === 'scramble') return directLogs.filter(h => h.type === 'scramble');
        if (filterType === 'exam') return directLogs.filter(h => h.type === 'exam' || h.type === 'wrong');
        return directLogs.filter(h => h.type === filterType);
    }

    /**
     * 6대 핵심 영역 전체 학습 지표 통계 산출
     */
    getAllFeatureStats() {
        const allWords = this.words || [];
        const masteredWords = allWords.filter(w => !w.isReadingPassage && !w.isGrammarUnit && ((w.flashcardDone && w.quizDone) || w.studyCompleted || (w.stage && w.stage >= 2))).length;

        // 문법 완료 수
        let grammarCompleted = 0;
        try {
            const userId = this.currentProfileId || 'default';
            const raw = localStorage.getItem(`veritas_grammar_progress_${userId}`);
            if (raw) {
                const map = JSON.parse(raw);
                grammarCompleted = Object.values(map).filter(v => v && v.completed && !String(v.unitId || '').startsWith('lvl_')).length;
            }
        } catch (e) {}

        // 원어민 표현 완독 수
        const nativeCompleted = (this.getNativeCompletedUnits() || []).length;

        // e-Book 완독 수
        let ebookCompleted = 0;
        try {
            const map = this.getEBookProgress();
            if (map) {
                ebookCompleted = Object.values(map).filter(v => v && v.completed).length;
            }
        } catch (e) {}

        // 서술형 영작 성공 수
        const scrambleCompleted = (this.userProfile?.completedScrambles || []).length;

        // 독해 & 시험지 평균 정답률
        const readingRecords = this.readingRecords || {};
        const readingScores = Object.values(readingRecords).map(r => r.score).filter(s => typeof s === 'number');
        const examScores = (this.mockExams || []).map(e => e.score).filter(s => typeof s === 'number');
        const allScores = [...readingScores, ...examScores];
        const avgScore = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 100;

        return {
            masteredWords,
            grammarCompleted,
            nativeCompleted,
            ebookCompleted,
            scrambleCompleted,
            avgScore,
            totalLogs: this.getHistoryLogs('all').length
        };
    }

    recordReadingPassageResult(passageId, score, passageTitle = '') {
        if (!this.readingRecords) this.readingRecords = {};
        this.readingRecords[passageId] = {
            score: score,
            timestamp: Date.now(),
            date: this.getTodayDateString(),
            isPassed: score >= 70,
            passageTitle: passageTitle
        };
        this.saveReadingRecords();

        // 계획표에 등록된 독해 항목도 완료 마킹
        const plannedItem = this.words.find(w => w.readingPassageId === passageId && w.isReadingPassage);
        if (plannedItem) {
            plannedItem.studyCompleted = true;
            plannedItem.completedAt = Date.now();
            this.saveWords();
            if (plannedItem.planDate) {
                this.checkAndMarkDayCompletion(plannedItem.planDate);
            }
        }

        // 학습 이력에 기록
        this.recordHistoryLog({
            type: 'reading',
            title: passageTitle ? `중등 내신 독해: ${passageTitle}` : '중등 내신 독해 실전 시험',
            detail: `실전 문항 풀이 완료 • 획득 점수: ${score}점 (${score >= 80 ? '우수' : '보통'})`,
            score: score,
            total: 100,
            accuracy: score
        });

        return this.readingRecords[passageId];
    }

    getReadingPassageCount() {
        return Object.keys(this.readingRecords || {}).length;
    }



    savePlans() {
        try {
            localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(this.plans));
        } catch (e) {
            console.error('Failed to save plans:', e);
        }
    }

    saveBookmarks() {
        try {
            localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(this.bookmarks));
        } catch (e) {
            console.error('Failed to save bookmarks:', e);
        }
    }

    saveHistory() {
        try {
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(this.history));
        } catch (e) {
            console.error('Failed to save history:', e);
        }
    }

    saveDailyMissions() {
        try {
            localStorage.setItem(this.getStorageKey('DAILY_MISSIONS'), JSON.stringify(this.dailyMissions));
        } catch (e) {
            console.error('Failed to save daily missions:', e);
        }
    }

    // ------------------------------------------------------------------------
    // 원어민 데일리 미션 (Daily Native Mission) 등록 및 관리
    // ------------------------------------------------------------------------

    /**
     * 원어민 데일리 표현을 학습 완료하고 단어장 / 플래너 / 퀴즈 / 복습에 등록
     * @param {Object} expression 원어민 표현 객체 (콜로케이션 또는 구동사)
     */
    registerDailyNativeExpression(expression, targetDateStr = null) {
        if (!expression) return null;
        const today = this.getTodayDateString();
        const missionDate = targetDateStr || today;

        // 1. 데일리 미션 완료 기록
        if (!this.dailyMissions[missionDate]) {
            this.dailyMissions[missionDate] = {};
        }
        this.dailyMissions[missionDate][expression.id] = true;
        this.saveDailyMissions();

        // 2. 단어장 내 중복 확인 (이미 등록된 경우 오늘 복습 큐로 승격)
        const existingIndex = this.words.findIndex(
            w => w.word.toLowerCase() === expression.title.toLowerCase() || w.id === `expr-${expression.id}`
        );

        let targetWord;
        if (existingIndex !== -1) {
            targetWord = this.words[existingIndex];
            targetWord.planDate = today;
            targetWord.nextReviewDate = today;
            targetWord.lastReviewed = Date.now();
            targetWord.isDailyNative = true;
        } else {
            targetWord = {
                id: `expr-${expression.id}`,
                word: expression.title,
                meaning: expression.summary,
                partOfSpeech: expression.category === 'collocation' ? 'colloc.' : 'idiom',
                example: expression.exampleEn || expression.comparison?.[0]?.example || '',
                exampleMeaning: expression.exampleKo || '',
                level: 'high',
                tag: '원어민 데일리',
                planDate: today,
                createdAt: Date.now(),
                stage: 1, // 에빙하우스 1단계 등록
                nextReviewDate: today,
                lastReviewed: Date.now(),
                reviewCount: 1,
                correctCount: 1,
                wrongCount: 0,
                isWeak: false,
                isDailyNative: true
            };
            this.words.unshift(targetWord);
        }

        this.saveWords();
        return targetWord;
    }

    /**
     * 특정 날짜에 해당 표현을 학습 완료했는지 확인 (날짜 무관 전체 완료 여부도 함께 지원)
     */
    isDailyMissionCompleted(dateStr, exprId) {
        const d = dateStr || this.getTodayDateString();
        if (this.dailyMissions[d] && this.dailyMissions[d][exprId]) {
            return true;
        }
        return false;
    }

    /**
     * 특정 날짜 이전에 이미 학습 완료한 표현 ID 목록 반환 (매일 중복 없는 새 표현 추천용)
     */
    getPastCompletedDailyIds(currentDateStr) {
        const target = currentDateStr || this.getTodayDateString();
        const completed = new Set();
        Object.keys(this.dailyMissions).forEach(dateKey => {
            if (dateKey !== target && this.dailyMissions[dateKey]) {
                Object.keys(this.dailyMissions[dateKey]).forEach(id => {
                    if (id !== '_offset' && this.dailyMissions[dateKey][id] === true) {
                        completed.add(id);
                    }
                });
            }
        });
        return Array.from(completed);
    }

    /**
     * 해당 날짜의 데일리 추천 세트 오프셋 조회 및 다음 세트로 전환
     */
    getDailySetOffset(dateStr) {
        const d = dateStr || this.getTodayDateString();
        return (this.dailyMissions[d] && typeof this.dailyMissions[d]._offset === 'number')
            ? this.dailyMissions[d]._offset
            : 0;
    }

    nextDailyExpressionSet(dateStr) {
        const d = dateStr || this.getTodayDateString();
        if (!this.dailyMissions[d]) {
            this.dailyMissions[d] = {};
        }
        this.dailyMissions[d]._offset = (this.dailyMissions[d]._offset || 0) + 1;
        this.saveDailyMissions();
        return this.dailyMissions[d]._offset;
    }

    /**
     * 지금까지 학습 완료한 데일리 전용 표현 총 누적 개수
     */
    getTotalCompletedDailyCount() {
        const completed = new Set();
        Object.keys(this.dailyMissions).forEach(dateKey => {
            const map = this.dailyMissions[dateKey];
            if (map) {
                Object.keys(map).forEach(id => {
                    if (id !== '_offset' && map[id] === true) {
                        completed.add(id);
                    }
                });
            }
        });
        return completed.size;
    }

    // ------------------------------------------------------------------------
    // 원어민 시리즈 및 80개 단원 (Series & Units) 완독 관리
    // ------------------------------------------------------------------------

    getEBookProgressStorageKey() {
        const userId = (this.userRegistry && this.userRegistry.activeUserId) || 'user_default';
        return `veritas_${userId}_ebook_progress`;
    }

    getEBookProgress() {
        try {
            const key = this.getEBookProgressStorageKey();
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
            if ((this.userRegistry && this.userRegistry.activeUserId) === 'user_default') {
                const legRaw = localStorage.getItem('veritas_ebook_progress');
                if (legRaw) return JSON.parse(legRaw);
            }
            return {};
        } catch (e) {
            return {};
        }
    }

    getNativeCompletedUnits() {
        try {
            const key = this.getNativeCompletedUnitsKey();
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
            if ((this.userRegistry && this.userRegistry.activeUserId) === 'user_default') {
                const legRaw = localStorage.getItem('veritas_native_completed_units');
                if (legRaw) return JSON.parse(legRaw);
            }
            return [];
        } catch (e) {
            return [];
        }
    }

    isNativeUnitCompleted(unitId) {
        if (!unitId) return false;
        const list = this.getNativeCompletedUnits();
        return list.includes(unitId);
    }

    markNativeUnitCompleted(unitId, unitData = null) {
        if (!unitId) return;
        let list = this.getNativeCompletedUnits();
        if (!list.includes(unitId)) {
            list.push(unitId);
            try {
                localStorage.setItem(this.getNativeCompletedUnitsKey(), JSON.stringify(list));
            } catch (e) {
                console.error('Failed to save native completed unit:', e);
            }
        }

        // 단원 내 4개 표현을 단어장 및 에빙하우스 SRS 복습에 자동 등록
        if (unitData && Array.isArray(unitData.expressions)) {
            unitData.expressions.forEach(expr => {
                this.registerDailyNativeExpression(expr);
            });
        }
    }

    getSeriesCompletedUnitsCount(seriesId) {
        if (!seriesId) return 0;
        const completed = this.getNativeCompletedUnits();
        const allUnits = [
            ...(window.NATIVE_YT_UNITS_DATA || []),
            ...(window.NATIVE_MEDIA_UNITS_DATA || []),
            ...(window.NATIVE_UNITS_DATA || [])
        ];
        const seriesUnits = allUnits.filter(u => u.seriesId === seriesId);
        return seriesUnits.filter(u => completed.includes(u.unitId)).length;
    }

    // ------------------------------------------------------------------------
    // 단어 관리 (CRUD)
    // ------------------------------------------------------------------------

    addWord(wordObj) {
        const today = this.getTodayDateString();
        const newWord = {
            id: 'word-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
            word: wordObj.word.trim(),
            meaning: wordObj.meaning.trim(),
            partOfSpeech: window.posHelper ? window.posHelper.standardizePos(wordObj.partOfSpeech, wordObj.word, wordObj.meaning) : (wordObj.partOfSpeech || '[명]'),
            example: wordObj.example ? wordObj.example.trim() : '',
            exampleMeaning: wordObj.exampleMeaning ? wordObj.exampleMeaning.trim() : '',
            level: wordObj.level || 'middle',
            tag: wordObj.tag || '교재 단어',
            planDate: wordObj.planDate || today,
            createdAt: Date.now(),
            stage: 1,
            nextReviewDate: today,
            lastReviewed: null,
            reviewCount: 0,
            correctCount: 0,
            wrongCount: 0,
            isWeak: false
        };

        this.words.unshift(newWord);
        this.saveWords();
        return newWord;
    }

    addBulkWords(wordList, defaultPlanDate, defaultTag, defaultLevel) {
        const today = this.getTodayDateString();
        const planDate = defaultPlanDate || today;

        const newItems = wordList.map((item, idx) => ({
            id: 'word-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).substr(2, 4),
            word: item.word.trim(),
            meaning: item.meaning.trim(),
            partOfSpeech: window.posHelper ? window.posHelper.standardizePos(item.partOfSpeech, item.word, item.meaning) : (item.partOfSpeech || '[명]'),
            example: item.example ? item.example.trim() : '',
            exampleMeaning: item.exampleMeaning ? item.exampleMeaning.trim() : '',
            level: item.level || defaultLevel || 'middle',
            tag: item.tag || defaultTag || '교재 캡처',
            planDate: planDate,
            createdAt: Date.now(),
            stage: 1,
            nextReviewDate: planDate,
            lastReviewed: null,
            reviewCount: 0,
            correctCount: 0,
            wrongCount: 0,
            isWeak: false
        }));

        this.words = [...newItems, ...this.words];
        this.saveWords();
        return newItems;
    }

    /**
     * 뜻 문자열(예: "[형] 질투하는, 시기하는")에서 표준 한국어 품사를 추출하는 헬퍼
     */
    extractPosFromMeaning(meaningStr, word = '') {
        return window.posHelper ? window.posHelper.standardizePos('', word, meaningStr) : '[명]';
    }

    /**
     * 능률 VOCA 중등 고난도 특정 DAY (예: "DAY 01") 단어를 지정한 날짜(planDateStr)의 계획표에 일괄 등록
     * @param {string} dayStr 예: "DAY 01"
     * @param {string} planDateStr 계획표 배정 일자 (YYYY-MM-DD)
     */
    registerNeungryulByDay(dayStr, planDateStr = null) {
        const dataPool = window.NEUNGRYUL_VOCA_2025_DATA || (typeof NEUNGRYUL_VOCA_2025_DATA !== 'undefined' ? NEUNGRYUL_VOCA_2025_DATA : []);
        const dayRows = dataPool.filter(r => r.DAY === dayStr);
        if (dayRows.length === 0) {
            return { addedCount: 0, day: dayStr, planDate: '' };
        }

        const targetDate = planDateStr || this.getTodayDateString();

        // 이미 해당 DAY가 등록되어 있다면 기존 항목을 제거하고 새 날짜로 갱신 등록
        this.words = this.words.filter(w => !(w.isNeungryul2025 && w.neungryulDay === dayStr));

        const newItems = dayRows.map(row => {
            const word = String(row['영단어'] || row['단어'] || '').trim();
            const meaning = String(row['뜻'] || '').trim();
            const pos = this.extractPosFromMeaning(meaning, word);
            const sInfo = (window.contextSentenceHelper && typeof window.contextSentenceHelper.getOrGenerateSentence === 'function')
                ? window.contextSentenceHelper.getOrGenerateSentence(word, meaning, pos)
                : null;
            return {
                id: `neungryul2025-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
                word: word,
                meaning: meaning,
                partOfSpeech: pos,
                example: sInfo ? sInfo.sentence : '',
                exampleMeaning: sInfo ? sInfo.translation : '',
                level: 'high',
                tag: `능률VOCA [2025] ${dayStr}`,
                neungryulDay: dayStr,
                neungryulNum: row['번호'],
                planDate: targetDate,
                createdAt: Date.now(),
                stage: 1,
                nextReviewDate: targetDate,
                lastReviewed: null,
                reviewCount: 0,
                correctCount: 0,
                wrongCount: 0,
                isWeak: false,
                isNeungryul2025: true
            };
        });

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            addedCount: newItems.length,
            day: dayStr,
            planDate: targetDate
        };
    }

    /**
     * 능률 VOCA 중등 고난도 특정 DAY (예: "DAY 01") 계획표에서 한꺼번에 삭제
     * @param {string} dayStr 예: "DAY 01"
     */
    deleteNeungryulByDay(dayStr) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => {
            if (w.neungryulDay === dayStr) return false;
            if (w.tag && w.tag.includes(dayStr) && w.isNeungryul2025) return false;
            return true;
        });
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 능률 VOCA 중등 고난도 전체 단어 (DAY 01 ~ DAY 40, 1,200단어)를 시작일부터 하루 1 DAY씩 자동 배정 등록
     * @param {string} startDateStr 시작 일자 (YYYY-MM-DD)
     */
    registerAllNeungryulDays(startDateStr = null, selectedDaysOfWeek = null, startDayIndex = 0, wordsPerDay = null) {
        const dataPool = window.NEUNGRYUL_VOCA_2025_DATA || (typeof NEUNGRYUL_VOCA_2025_DATA !== 'undefined' ? NEUNGRYUL_VOCA_2025_DATA : []);
        if (dataPool.length === 0) {
            return { addedCount: 0, totalDays: 0, startDate: '', endDate: '' };
        }

        const start = startDateStr || this.getTodayDateString();
        this.words = this.words.filter(w => !w.isNeungryul2025);
        const allNewItems = [];

        // 맞춤 하루 단어 수 설정 시: 전체 단어 100% 보존 동적 청크 분할
        if (wordsPerDay && wordsPerDay !== 'default' && Number(wordsPerDay) > 0) {
            const wpd = Number(wordsPerDay);
            const chunks = [];
            for (let i = 0; i < dataPool.length; i += wpd) {
                chunks.push(dataPool.slice(i, i + wpd));
            }
            const targetChunks = chunks.slice(Math.max(0, startDayIndex));
            const scheduledDates = this.calculateScheduledDates(start, targetChunks.length, selectedDaysOfWeek);

            targetChunks.forEach((chunkRows, idx) => {
                const planDate = scheduledDates[idx] || start;
                const sessionNum = startDayIndex + idx + 1;
                const sessionLabel = `DAY ${String(sessionNum).padStart(2, '0')}`;
                chunkRows.forEach((row, rIdx) => {
                    allNewItems.push({
                        id: `neungryul2025-s${sessionNum}-${row['번호'] || (idx * wpd + rIdx + 1)}`,
                        word: String(row['영단어'] || row['word'] || '').trim(),
                        meaning: String(row['뜻'] || row['meaning'] || '').trim(),
                        partOfSpeech: this.extractPosFromMeaning(String(row['뜻']), String(row['영단어'])),
                        example: '',
                        exampleMeaning: '',
                        level: 'high',
                        tag: `능률VOCA [고난도] ${sessionLabel} (${chunkRows.length}단어)`,
                        neungryulDay: row['DAY'] || sessionLabel,
                        neungryulNum: row['번호'] || (rIdx + 1),
                        planSession: sessionLabel,
                        planDate: planDate,
                        wordsPerDay: wpd,
                        createdAt: Date.now(),
                        stage: 1,
                        nextReviewDate: planDate,
                        lastReviewed: null,
                        reviewCount: 0,
                        correctCount: 0,
                        wrongCount: 0,
                        isWeak: false,
                        isNeungryul2025: true
                    });
                });
            });

            this.words = [...allNewItems, ...this.words];
            this.saveWords();

            return {
                addedCount: allNewItems.length,
                totalDays: targetChunks.length,
                startDayName: `${startDayIndex + 1}회차 (DAY ${String(startDayIndex + 1).padStart(2, '0')})`,
                startDate: scheduledDates[0] || start,
                endDate: scheduledDates[scheduledDates.length - 1] || start,
                wordsPerDay: wpd
            };
        }

        // 기본값: 교재 원본 DAY 단위 분할
        const allUniqueDays = Array.from(new Set(dataPool.map(r => r.DAY))).sort();
        const targetDays = allUniqueDays.slice(Math.max(0, startDayIndex));
        const scheduledDates = this.calculateScheduledDates(start, targetDays.length, selectedDaysOfWeek);

        targetDays.forEach((dayStr, idx) => {
            const planDate = scheduledDates[idx] || start;
            const rows = dataPool.filter(r => r.DAY === dayStr);
            rows.forEach(row => {
                allNewItems.push({
                    id: `neungryul2025-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
                    word: String(row['영단어']).trim(),
                    meaning: String(row['뜻']).trim(),
                    partOfSpeech: this.extractPosFromMeaning(String(row['뜻']), String(row['영단어'])),
                    example: '',
                    exampleMeaning: '',
                    level: 'high',
                    tag: `능률VOCA [고난도] ${dayStr}`,
                    neungryulDay: dayStr,
                    neungryulNum: row['번호'],
                    planDate: planDate,
                    createdAt: Date.now(),
                    stage: 1,
                    nextReviewDate: planDate,
                    lastReviewed: null,
                    reviewCount: 0,
                    correctCount: 0,
                    wrongCount: 0,
                    isWeak: false,
                    isNeungryul2025: true
                });
            });
        });

        this.words = [...allNewItems, ...this.words];
        this.saveWords();

        return {
            addedCount: allNewItems.length,
            totalDays: targetDays.length,
            startDayName: targetDays[0] || 'DAY 01',
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start
        };
    }
    /**
     * 등록된 능률 VOCA 중등 고난도 전체 계획 일괄 삭제
     */
    deleteAllNeungryulDays() {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => !w.isNeungryul2025);
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 능률 VOCA 어원편 중등 특정 DAY 단어를 지정한 날짜의 계획표에 등록
     */
    registerNeungryulEtymByDay(dayStr, planDateStr = null) {
        const dataPool = window.NEUNGRYUL_VOCA_ETYM_2025_DATA || (typeof NEUNGRYUL_VOCA_ETYM_2025_DATA !== 'undefined' ? NEUNGRYUL_VOCA_ETYM_2025_DATA : []);
        const dayRows = dataPool.filter(r => r.DAY === dayStr);
        if (dayRows.length === 0) {
            return { addedCount: 0, day: dayStr, planDate: '' };
        }

        const targetDate = planDateStr || this.getTodayDateString();

        // 기존 해당 DAY 단어 정리 후 갱신 등록
        this.words = this.words.filter(w => !(w.isNeungryulEtym2025 && w.neungryulDay === dayStr));

        const newItems = dayRows.map(row => {
            const word = String(row['영단어'] || row['단어'] || '').trim();
            const meaning = String(row['뜻'] || '').trim();
            const pos = this.extractPosFromMeaning(meaning, word);
            const sInfo = (window.contextSentenceHelper && typeof window.contextSentenceHelper.getOrGenerateSentence === 'function')
                ? window.contextSentenceHelper.getOrGenerateSentence(word, meaning, pos)
                : null;
            return {
                id: `neungryul-etym-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
                word: word,
                meaning: meaning,
                partOfSpeech: pos,
                example: sInfo ? sInfo.sentence : '',
                exampleMeaning: sInfo ? sInfo.translation : '',
                level: 'middle',
                tag: `능률VOCA [어원편] ${dayStr}`,
                neungryulDay: dayStr,
                neungryulNum: row['번호'],
                planDate: targetDate,
                createdAt: Date.now(),
                stage: 1,
                nextReviewDate: targetDate,
                lastReviewed: null,
                reviewCount: 0,
                correctCount: 0,
                wrongCount: 0,
                isWeak: false,
                isNeungryulEtym2025: true
            };
        });

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            addedCount: newItems.length,
            day: dayStr,
            planDate: targetDate
        };
    }

    /**
     * 능률 VOCA 어원편 중등 특정 DAY 계획표에서 삭제
     */
    deleteNeungryulEtymByDay(dayStr) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => {
            if (w.neungryulDay === dayStr && w.isNeungryulEtym2025) return false;
            if (w.tag && w.tag.includes(dayStr) && w.isNeungryulEtym2025) return false;
            return true;
        });
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 능률 VOCA 어원편 중등 전체 단어 (DAY 01 ~ DAY 30, 765단어)를 시작일부터 하루 1 DAY씩 배정 등록
     */
    registerAllNeungryulEtymDays(startDateStr = null, selectedDaysOfWeek = null, startDayIndex = 0, wordsPerDay = null) {
        const dataPool = window.NEUNGRYUL_VOCA_ETYM_2025_DATA || (typeof NEUNGRYUL_VOCA_ETYM_2025_DATA !== 'undefined' ? NEUNGRYUL_VOCA_ETYM_2025_DATA : []);
        if (dataPool.length === 0) {
            return { addedCount: 0, totalDays: 0, startDate: '', endDate: '' };
        }

        const start = startDateStr || this.getTodayDateString();
        this.words = this.words.filter(w => !w.isNeungryulEtym2025);
        const allNewItems = [];

        // 맞춤 하루 단어 수 설정 시: 전체 단어 100% 보존 동적 청크 분할
        if (wordsPerDay && wordsPerDay !== 'default' && Number(wordsPerDay) > 0) {
            const wpd = Number(wordsPerDay);
            const chunks = [];
            for (let i = 0; i < dataPool.length; i += wpd) {
                chunks.push(dataPool.slice(i, i + wpd));
            }
            const targetChunks = chunks.slice(Math.max(0, startDayIndex));
            const scheduledDates = this.calculateScheduledDates(start, targetChunks.length, selectedDaysOfWeek);

            targetChunks.forEach((chunkRows, idx) => {
                const planDate = scheduledDates[idx] || start;
                const sessionNum = startDayIndex + idx + 1;
                const sessionLabel = `DAY ${String(sessionNum).padStart(2, '0')}`;
                chunkRows.forEach((row, rIdx) => {
                    allNewItems.push({
                        id: `neungryul-etym-s${sessionNum}-${row['번호'] || (idx * wpd + rIdx + 1)}`,
                        word: String(row['영단어'] || row['word'] || '').trim(),
                        meaning: String(row['뜻'] || row['meaning'] || '').trim(),
                        partOfSpeech: this.extractPosFromMeaning(String(row['뜻']), String(row['영단어'])),
                        example: '',
                        exampleMeaning: '',
                        level: 'middle',
                        tag: `능률VOCA [어원편] ${sessionLabel} (${chunkRows.length}단어)`,
                        neungryulDay: row['DAY'] || sessionLabel,
                        neungryulNum: row['번호'] || (rIdx + 1),
                        planSession: sessionLabel,
                        planDate: planDate,
                        wordsPerDay: wpd,
                        createdAt: Date.now(),
                        stage: 1,
                        nextReviewDate: planDate,
                        lastReviewed: null,
                        reviewCount: 0,
                        correctCount: 0,
                        wrongCount: 0,
                        isWeak: false,
                        isNeungryulEtym2025: true
                    });
                });
            });

            this.words = [...allNewItems, ...this.words];
            this.saveWords();

            return {
                addedCount: allNewItems.length,
                totalDays: targetChunks.length,
                startDayName: `${startDayIndex + 1}회차 (DAY ${String(startDayIndex + 1).padStart(2, '0')})`,
                startDate: scheduledDates[0] || start,
                endDate: scheduledDates[scheduledDates.length - 1] || start,
                wordsPerDay: wpd
            };
        }

        // 기본값: 교재 원본 DAY 단위 분할
        const allUniqueDays = Array.from(new Set(dataPool.map(r => r.DAY))).sort();
        const targetDays = allUniqueDays.slice(Math.max(0, startDayIndex));
        const scheduledDates = this.calculateScheduledDates(start, targetDays.length, selectedDaysOfWeek);

        targetDays.forEach((dayStr, idx) => {
            const planDate = scheduledDates[idx] || start;
            const rows = dataPool.filter(r => r.DAY === dayStr);
            rows.forEach(row => {
                allNewItems.push({
                    id: `neungryul-etym-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
                    word: String(row['영단어']).trim(),
                    meaning: String(row['뜻']).trim(),
                    partOfSpeech: this.extractPosFromMeaning(String(row['뜻']), String(row['영단어'])),
                    example: '',
                    exampleMeaning: '',
                    level: 'middle',
                    tag: `능률VOCA [어원편] ${dayStr}`,
                    neungryulDay: dayStr,
                    neungryulNum: row['번호'],
                    planDate: planDate,
                    createdAt: Date.now(),
                    stage: 1,
                    nextReviewDate: planDate,
                    lastReviewed: null,
                    reviewCount: 0,
                    correctCount: 0,
                    wrongCount: 0,
                    isWeak: false,
                    isNeungryulEtym2025: true
                });
            });
        });

        this.words = [...allNewItems, ...this.words];
        this.saveWords();

        return {
            addedCount: allNewItems.length,
            totalDays: targetDays.length,
            startDayName: targetDays[0] || 'DAY 01',
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start
        };
    }
    /**
     * 능률 VOCA 어원편 중등 전체 계획 일괄 삭제
     */
    deleteAllNeungryulEtymDays() {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => !w.isNeungryulEtym2025);
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 능률 VOCA 어원편 중등 DAY별 등록 상태 맵
     */
    getNeungryulEtymDayStatusMap() {
        const map = {};
        this.words.forEach(w => {
            if (w.isNeungryulEtym2025 && w.neungryulDay) {
                if (!map[w.neungryulDay]) {
                    map[w.neungryulDay] = { count: 0, planDate: w.planDate };
                }
                map[w.neungryulDay].count++;
            }
        });
        return map;
    }

    /**
     * 능률 VOCA 어원편 중등 등록 상태 요약
     */
    getNeungryulEtymStatus() {
        const items = this.words.filter(w => w.isNeungryulEtym2025);
        if (items.length === 0) {
            return { isRegistered: false, count: 0, totalDays: 0, registeredDays: [], startDate: '', endDate: '' };
        }
        const dates = Array.from(new Set(items.map(w => w.planDate))).sort();
        const days = Array.from(new Set(items.map(w => w.neungryulDay))).sort();
        return {
            isRegistered: true,
            count: items.length,
            totalDays: days.length,
            registeredDays: days,
            startDate: dates[0] || '',
            endDate: dates[dates.length - 1] || ''
        };
    }

    /**
     * DAY별 현재 계획표 등록 상태 맵 반환
     * 예: { "DAY 01": { count: 30, planDate: "2026-10-24" }, ... }
     */
    getNeungryulDayStatusMap() {
        const map = {};
        this.words.forEach(w => {
            if (w.isNeungryul2025 && w.neungryulDay) {
                if (!map[w.neungryulDay]) {
                    map[w.neungryulDay] = { count: 0, planDate: w.planDate };
                }
                map[w.neungryulDay].count++;
            }
        });
        return map;
    }

    /**
     * 능률 VOCA 중등 고난도가 현재 등록되어 있는지 여부 및 요약 정보 반환
     */
    getNeungryul2025Status() {
        const items = this.words.filter(w => w.isNeungryul2025);
        if (items.length === 0) {
            return { isRegistered: false, count: 0, totalDays: 0, registeredDays: [], startDate: '', endDate: '' };
        }
        const dates = Array.from(new Set(items.map(w => w.planDate))).sort();
        const registeredDays = Array.from(new Set(items.map(w => w.neungryulDay).filter(Boolean))).sort();
        return {
            isRegistered: true,
            count: items.length,
            totalDays: registeredDays.length,
            registeredDays,
            startDate: dates[0] || '',
            endDate: dates[dates.length - 1] || ''
        };
    }

    /**
     * 테마 단어장 특정 DAY 계획표 등록
     */
    registerCuratedByDay(collectionId, dayStr, planDateStr = null) {
        let pool = window.CURATED_WORDS_DATA || (typeof CURATED_WORDS_DATA !== 'undefined' ? CURATED_WORDS_DATA : []);
        if (this.customWords && this.customWords.length > 0) {
            pool = pool.concat(this.customWords);
        }
        if (window.VERITAS_ORIGINAL_WORDS_DATA && window.VERITAS_ORIGINAL_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_ORIGINAL_WORDS_DATA);
        }
        if (window.VERITAS_OXFORD_WORDS_DATA && window.VERITAS_OXFORD_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_OXFORD_WORDS_DATA);
        }
        if (window.VERITAS_PATHWAYS_WORDS_DATA && window.VERITAS_PATHWAYS_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_PATHWAYS_WORDS_DATA);
        }
        if (window.VERITAS_CHALLENGER_WORDS_DATA && window.VERITAS_CHALLENGER_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_CHALLENGER_WORDS_DATA);
        }
        if (window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA && window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA);
        }
        if (window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA && window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA);
        }
        if (window.HACKERS_VOCA_WORDS_DATA && window.HACKERS_VOCA_WORDS_DATA.length > 0) {
            pool = pool.concat(window.HACKERS_VOCA_WORDS_DATA);
        }
        if (window.READING_EXPERT_WORDS_DATA && window.READING_EXPERT_WORDS_DATA.length > 0) {
            pool = pool.concat(window.READING_EXPERT_WORDS_DATA);
        }
        if (window.VERITAS_JUNIOR_WORDS_DATA && window.VERITAS_JUNIOR_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_JUNIOR_WORDS_DATA);
        }
        if (window.HACKERS_VOCA_WORDS_DATA && window.HACKERS_VOCA_WORDS_DATA.length > 0) {
            pool = pool.concat(window.HACKERS_VOCA_WORDS_DATA);
        }
        if (window.READING_EXPERT_WORDS_DATA && window.READING_EXPERT_WORDS_DATA.length > 0) {
            pool = pool.concat(window.READING_EXPERT_WORDS_DATA);
        }
        if (window.VERITAS_SEASONS_WORDS_DATA && window.VERITAS_SEASONS_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_SEASONS_WORDS_DATA);
        }
        if (window.THEMED_VOCABULARY_WORDS_DATA && window.THEMED_VOCABULARY_WORDS_DATA.length > 0) {
            pool = pool.concat(window.THEMED_VOCABULARY_WORDS_DATA);
        }
        const dayRows = pool.filter(r => r.collectionId === collectionId && r.DAY === dayStr);
        if (dayRows.length === 0) {
            return { addedCount: 0, day: dayStr, planDate: '' };
        }

        const targetDate = planDateStr || this.getTodayDateString();

        // 기존 동일 컬렉션 & DAY 삭제 후 갱신
        this.words = this.words.filter(w => !(w.curatedCollectionId === collectionId && w.curatedDay === dayStr));

        const newItems = dayRows.map(row => ({
            id: `curated-${collectionId}-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
            word: String(row['영단어'] || row['단어'] || row['word'] || row['표제어'] || '').trim(),
            meaning: String(row['뜻'] || row['meaning'] || '').trim(),
            partOfSpeech: window.posHelper ? window.posHelper.standardizePos(row['품사'], row['영단어'] || row['단어'], row['뜻']) : (row['품사'] || '[명]'),
            example: row['예문'] || '',
            exampleMeaning: row['예문해석'] || row['해석'] || row['example_ko'] || row['translation'] || '',
            level: row['category'] === 'middle' ? 'middle' : 'high',
            tag: `${row['collectionTitle']} ${dayStr}`,
            curatedCollectionId: collectionId,
            curatedCollectionTitle: row['collectionTitle'],
            curatedDay: dayStr,
            curatedNum: row['번호'],
            planDate: targetDate,
            createdAt: Date.now(),
            stage: 1,
            nextReviewDate: targetDate,
            lastReviewed: null,
            reviewCount: 0,
            correctCount: 0,
            wrongCount: 0,
            isWeak: false,
            isCuratedVoca: true,
            nuanceTip: row['nuanceTip'] || ''
        }));

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            addedCount: newItems.length,
            collectionTitle: dayRows[0]?.collectionTitle || '',
            day: dayStr,
            planDate: targetDate
        };
    }

    /**
     * 테마 단어장 특정 DAY 계획표에서 삭제
     */
    deleteCuratedByDay(collectionId, dayStr) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => !(w.curatedCollectionId === collectionId && w.curatedDay === dayStr));
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 테마 단어장 전체(5개 DAY)를 시작일부터 하루 1 DAY씩 배정 등록
     */
    registerAllCuratedDays(collectionId, startDateStr = null, selectedDaysOfWeek = null, startDayIndex = 0, wordsPerDay = null, includePlus = true) {
        let pool = window.CURATED_WORDS_DATA || (typeof CURATED_WORDS_DATA !== 'undefined' ? CURATED_WORDS_DATA : []);
        if (this.customWords && this.customWords.length > 0) {
            pool = pool.concat(this.customWords);
        }
        if (window.VERITAS_ORIGINAL_WORDS_DATA && window.VERITAS_ORIGINAL_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_ORIGINAL_WORDS_DATA);
        }
        if (window.VERITAS_OXFORD_WORDS_DATA && window.VERITAS_OXFORD_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_OXFORD_WORDS_DATA);
        }
        if (window.VERITAS_PATHWAYS_WORDS_DATA && window.VERITAS_PATHWAYS_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_PATHWAYS_WORDS_DATA);
        }
        if (window.VERITAS_CHALLENGER_WORDS_DATA && window.VERITAS_CHALLENGER_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_CHALLENGER_WORDS_DATA);
        }
        if (window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA && window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA);
        }
        if (window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA && window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA);
        }
        if (window.HACKERS_VOCA_WORDS_DATA && window.HACKERS_VOCA_WORDS_DATA.length > 0) {
            pool = pool.concat(window.HACKERS_VOCA_WORDS_DATA);
        }
        if (window.READING_EXPERT_WORDS_DATA && window.READING_EXPERT_WORDS_DATA.length > 0) {
            pool = pool.concat(window.READING_EXPERT_WORDS_DATA);
        }
        if (window.VERITAS_JUNIOR_WORDS_DATA && window.VERITAS_JUNIOR_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_JUNIOR_WORDS_DATA);
        }
        if (window.HACKERS_VOCA_WORDS_DATA && window.HACKERS_VOCA_WORDS_DATA.length > 0) {
            pool = pool.concat(window.HACKERS_VOCA_WORDS_DATA);
        }
        if (window.READING_EXPERT_WORDS_DATA && window.READING_EXPERT_WORDS_DATA.length > 0) {
            pool = pool.concat(window.READING_EXPERT_WORDS_DATA);
        }
        if (window.VERITAS_SEASONS_WORDS_DATA && window.VERITAS_SEASONS_WORDS_DATA.length > 0) {
            pool = pool.concat(window.VERITAS_SEASONS_WORDS_DATA);
        }
        if (window.THEMED_VOCABULARY_WORDS_DATA && window.THEMED_VOCABULARY_WORDS_DATA.length > 0) {
            pool = pool.concat(window.THEMED_VOCABULARY_WORDS_DATA);
        }
        let colRows = pool.filter(r => r.collectionId === collectionId);
        if (includePlus === false) {
            colRows = colRows.filter(r => !r.isBooster);
        }
        if (colRows.length === 0) {
            return { addedCount: 0, totalDays: 0, collectionTitle: '', startDate: '', endDate: '' };
        }

        const start = startDateStr || this.getTodayDateString();
        // 기존 해당 테마 계획 전체 삭제 후 재등록
        this.words = this.words.filter(w => w.curatedCollectionId !== collectionId);
        const allNewItems = [];

        // 맞춤 하루 단어 수 설정 시: 전체 단어 100% 보존 동적 청크 분할
        if (wordsPerDay && wordsPerDay !== 'default' && Number(wordsPerDay) > 0) {
            const wpd = Number(wordsPerDay);
            const chunks = [];
            for (let i = 0; i < colRows.length; i += wpd) {
                chunks.push(colRows.slice(i, i + wpd));
            }
            const targetChunks = chunks.slice(Math.max(0, startDayIndex));
            const scheduledDates = this.calculateScheduledDates(start, targetChunks.length, selectedDaysOfWeek);

            targetChunks.forEach((chunkRows, idx) => {
                const planDate = scheduledDates[idx] || start;
                const sessionNum = startDayIndex + idx + 1;
                const sessionLabel = `DAY ${String(sessionNum).padStart(2, '0')}`;
                chunkRows.forEach((row, rIdx) => {
                    allNewItems.push({
                        id: `curated-${collectionId}-s${sessionNum}-${row['번호'] || row['word_num'] || (idx * wpd + rIdx + 1)}`,
                        word: String(row['영단어'] || row['단어'] || row['word'] || row['표제어'] || '').trim(),
                        meaning: String(row['뜻'] || row['meaning'] || '').trim(),
                        partOfSpeech: window.posHelper ? window.posHelper.standardizePos(row['품사'] || row['pos'], row['영단어'] || row['단어'] || row['word'] || row['표제어'], row['뜻'] || row['meaning']) : (row['품사'] || row['pos'] || '[명]'),
                        example: row['예문'] || '',
                        exampleMeaning: row['예문해석'] || row['해석'] || row['example_ko'] || row['translation'] || '',
                        level: row['level'] || 'middle',
                        tag: `${row['collectionTitle']} ${sessionLabel} (${chunkRows.length}단어)`,
                        curatedCollectionId: collectionId,
                        curatedCollectionTitle: row['collectionTitle'],
                        curatedDay: row['DAY'] || sessionLabel,
                        curatedNum: row['번호'] || row['word_num'] || (rIdx + 1),
                        planSession: sessionLabel,
                        planDate: planDate,
                        wordsPerDay: wpd,
                        createdAt: Date.now(),
                        stage: 1,
                        nextReviewDate: planDate,
                        lastReviewed: null,
                        reviewCount: 0,
                        correctCount: 0,
                        wrongCount: 0,
                        isWeak: false,
                        isCuratedVoca: true,
                        nuanceTip: row['nuanceTip'] || ''
                    });
                });
            });

            this.words = [...allNewItems, ...this.words];
            this.saveWords();

            return {
                addedCount: allNewItems.length,
                totalDays: targetChunks.length,
                collectionTitle: colRows[0] ? colRows[0].collectionTitle : '',
                startDate: scheduledDates[0] || start,
                endDate: scheduledDates[scheduledDates.length - 1] || start,
                startDayName: `${startDayIndex + 1}회차 (DAY ${String(startDayIndex + 1).padStart(2, '0')})`,
                wordsPerDay: wpd
            };
        }

        // 기본값: 교재 원본 DAY 단위 분할
        const allUniqueDays = Array.from(new Set(colRows.map(r => r.DAY))).sort();
        const targetDays = allUniqueDays.slice(Math.max(0, startDayIndex));
        const scheduledDates = this.calculateScheduledDates(start, targetDays.length, selectedDaysOfWeek);

        targetDays.forEach((dayStr, idx) => {
            const planDate = scheduledDates[idx] || start;
            const rows = colRows.filter(r => r.DAY === dayStr);
            rows.forEach(row => {
                allNewItems.push({
                    id: `curated-${collectionId}-${dayStr.replace(/\s+/g, '')}-${row['번호']}`,
                    word: String(row['영단어'] || row['단어'] || row['word'] || row['표제어'] || '').trim(),
                    meaning: String(row['뜻'] || row['meaning'] || '').trim(),
                    partOfSpeech: window.posHelper ? window.posHelper.standardizePos(row['품사'], row['영단어'] || row['단어'], row['뜻']) : (row['품사'] || '[명]'),
                    example: row['예문'] || '',
                    exampleMeaning: row['예문해석'] || row['해석'] || row['example_ko'] || row['translation'] || '',
                    level: row['level'] || 'middle',
                    tag: `${row['collectionTitle']} ${dayStr}`,
                    curatedCollectionId: collectionId,
                    curatedCollectionTitle: row['collectionTitle'],
                    curatedDay: dayStr,
                    curatedNum: row['번호'],
                    planDate: planDate,
                    createdAt: Date.now(),
                    stage: 1,
                    nextReviewDate: planDate,
                    lastReviewed: null,
                    reviewCount: 0,
                    correctCount: 0,
                    wrongCount: 0,
                    isWeak: false,
                    isCuratedVoca: true,
                    nuanceTip: row['nuanceTip'] || ''
                });
            });
        });

        this.words = [...allNewItems, ...this.words];
        this.saveWords();

        return {
            addedCount: allNewItems.length,
            totalDays: targetDays.length,
            collectionTitle: colRows[0] ? colRows[0].collectionTitle : '',
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start,
            startDayName: targetDays[0] || 'DAY 01'
        };
    }

    /**
     * 테마 단어장 계획 전체 삭제
     */
    deleteAllCuratedDays(collectionId) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => w.curatedCollectionId !== collectionId);
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 특정 테마 단어장의 DAY별 계획표 등록 상태 맵 반환
     */
    getCuratedDayStatusMap(collectionId) {
        const map = {};
        this.words.forEach(w => {
            if (w.curatedCollectionId === collectionId && w.curatedDay) {
                if (!map[w.curatedDay]) {
                    map[w.curatedDay] = { count: 0, planDate: w.planDate };
                }
                map[w.curatedDay].count++;
            }
        });
        return map;
    }

    /**
     * 특정 테마 단어장의 종합 등록 현황 반환
     */
    getCuratedCollectionStatus(collectionId) {
        const items = this.words.filter(w => w.curatedCollectionId === collectionId);
        if (items.length === 0) {
            return { isRegistered: false, count: 0, totalDays: 0, registeredDays: [], startDate: '', endDate: '' };
        }
        const dates = Array.from(new Set(items.map(w => w.planDate))).sort();
        const registeredDays = Array.from(new Set(items.map(w => w.curatedDay).filter(Boolean))).sort();
        return {
            isRegistered: true,
            count: items.length,
            totalDays: registeredDays.length,
            registeredDays,
            startDate: dates[0] || '',
            endDate: dates[dates.length - 1] || ''
        };
    }


    /**
     * 중등 내신 독해 단원 (예: 'unit-m1-1', 10개 지문)을 시작일부터 하루 1편씩 학습 계획표에 배정 등록
     * @param {string} unitId 단원 ID (예: 'unit-m1-1')
     * @param {string} startDateStr 시작 일자 (YYYY-MM-DD)
     */
    registerReadingUnit(unitId, startDateStr = null, selectedDaysOfWeek = null, startPassageIndex = 0) {
        const units = window.READING_UNITS || (typeof READING_UNITS !== 'undefined' ? READING_UNITS : []);
        const passages = window.READING_PASSAGES || (typeof READING_PASSAGES !== 'undefined' ? READING_PASSAGES : []);
        const targetUnit = units.find(u => u.unitId === unitId);
        const unitPassages = passages.filter(p => p.unitId === unitId);

        if (!targetUnit || unitPassages.length === 0) {
            return { addedPassages: 0, addedTotalItems: 0, unitTitle: '', startDate: '', endDate: '' };
        }

        const start = startDateStr || this.getTodayDateString();
        const targetPassages = unitPassages.slice(Math.max(0, startPassageIndex));

        // 기존 해당 단원 계획 삭제 후 재등록
        this.words = this.words.filter(w => !(w.readingUnitId === unitId));

        const scheduledDates = this.calculateScheduledDates(start, targetPassages.length, selectedDaysOfWeek);
        const newItems = [];

        targetPassages.forEach((p, idx) => {
            const planDate = scheduledDates[idx] || start;

            // 1. 지문 자체를 독해 과제로 계획표에 등록
            newItems.push({
                id: `reading-task-${p.id}`,
                word: p.title,
                meaning: `[내신독해] ${p.koreanTitle} (${p.categoryLabel})`,
                partOfSpeech: '독해',
                example: p.summary,
                exampleMeaning: `권장시간: ${p.estimatedTime} | ${p.wordCount}단어 | 실전 내신 4문항 포함`,
                level: (targetUnit.grade === '예비중' || targetUnit.grade === '중1' || targetUnit.grade === '중2') ? 'middle' : 'high',
                tag: `${targetUnit.unitTitle}`,
                isReadingPassage: true,
                readingUnitId: targetUnit.unitId,
                readingPassageId: p.id,
                passageTitle: p.title,
                passageKoTitle: p.koreanTitle,
                planDate: planDate,
                createdAt: Date.now(),
                stage: 1,
                nextReviewDate: planDate,
                lastReviewed: null,
                reviewCount: 0,
                correctCount: 0,
                wrongCount: 0,
                isWeak: false
            });

            // 2. 지문 속 핵심 어휘들도 함께 단어 학습에 포함
            if (p.keyVocabulary && Array.isArray(p.keyVocabulary)) {
                p.keyVocabulary.forEach(v => {
                    newItems.push({
                        id: `reading-vocab-${p.id}-${v.word.replace(/\s+/g, '')}`,
                        word: v.word,
                        meaning: v.meaning,
                        partOfSpeech: v.partOfSpeech || 'n.',
                        example: p.sentences[0]?.en || '',
                        exampleMeaning: p.sentences[0]?.ko || '',
                        level: (targetUnit.grade === '예비중' || targetUnit.grade === '중1' || targetUnit.grade === '중2') ? 'middle' : 'high',
                        tag: `${targetUnit.unitTitle} [어휘]`,
                        isReadingVocab: true,
                        readingUnitId: targetUnit.unitId,
                        readingPassageId: p.id,
                        planDate: planDate,
                        createdAt: Date.now(),
                        stage: 1,
                        nextReviewDate: planDate,
                        lastReviewed: null,
                        reviewCount: 0,
                        correctCount: 0,
                        wrongCount: 0,
                        isWeak: false
                    });
                });
            }
        });

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            addedPassages: targetPassages.length,
            addedTotalItems: newItems.length,
            unitTitle: targetUnit.unitTitle,
            startPassageIndex: startPassageIndex,
            startPassageTitle: targetPassages[0]?.title || '',
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start
        };
    }
    /**
     * 특정 중등 독해 단원 계획표에서 일괄 삭제
     * @param {string} unitId
     */
    deleteReadingUnit(unitId) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => {
            if (w.readingUnitId === unitId) return false;
            return true;
        });
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 모든 독해 단원의 계획표 등록 현황 조회
     */
    getReadingUnitStatusMap() {
        const units = window.READING_UNITS || (typeof READING_UNITS !== 'undefined' ? READING_UNITS : []);
        const map = {};
        units.forEach(u => {
            const items = this.words.filter(w => w.readingUnitId === u.unitId);
            const passages = items.filter(w => w.isReadingPassage);
            if (passages.length > 0) {
                const dates = Array.from(new Set(passages.map(w => w.planDate))).sort();
                map[u.unitId] = {
                    isRegistered: true,
                    passageCount: passages.length,
                    totalItemsCount: items.length,
                    startDate: dates[0] || '',
                    endDate: dates[dates.length - 1] || ''
                };
            } else {
                map[u.unitId] = {
                    isRegistered: false,
                    passageCount: 0,
                    totalItemsCount: 0,
                    startDate: '',
                    endDate: ''
                };
            }
        });
        return map;
    }

    // ------------------------------------------------------------------------
    // 비문학 원서 e-Book 시리즈 플래너 연동 (e-Book Series Planner Integration)
    // ------------------------------------------------------------------------
    /**
     * 특정 e-Book 시리즈 전권을 학습 계획표에 일괄 배정
     * @param {string} seriesId
     * @param {string} startDateStr
     * @param {string|Array<number>} paceOrDays 'daily' | 'alternate' | Array<number> (0~6)
     * @param {number} startBookIndex
     */
    registerEBookSeries(seriesId, startDateStr = null, paceOrDays = 'daily', startBookIndex = 0) {
        const seriesList = window.EBOOK_SERIES_DATA || (window.ebookEngine ? window.ebookEngine.seriesList : []) || [];
        const allBooks = window.EBOOK_BOOKS_DATA || window.EBOOK_LIBRARY_DATA || (window.ebookEngine ? window.ebookEngine.books : []) || [];
        const targetSeries = seriesList.find(s => s.id === seriesId);
        const seriesBooks = allBooks.filter(b => b.seriesId === seriesId).sort((a, b) => a.vol - b.vol);

        if (!targetSeries || seriesBooks.length === 0) {
            return { addedBooks: 0, addedTotalItems: 0, seriesName: '', startDate: '', endDate: '' };
        }

        const start = startDateStr || this.getTodayDateString();
        const targetBooks = seriesBooks.slice(Math.max(0, startBookIndex));

        // 기존 해당 시리즈 계획 삭제 후 재등록
        this.words = this.words.filter(w => !(w.ebookSeriesId === seriesId));

        // [방안 3 핵심] 학습 페이스 설정 파싱 (객체, 배열, 문자열 하위호환)
        let mode = 'pace';
        let booksPerDay = 1;
        let daysPerBook = 1;
        let daysOfWeek = null; // [0..6] (0: 일요일, 1: 월요일, ...)
        let booksPerSession = 1;

        if (typeof paceOrDays === 'object' && paceOrDays !== null && !Array.isArray(paceOrDays)) {
            mode = paceOrDays.mode || 'pace';
            booksPerDay = Math.max(1, parseInt(paceOrDays.booksPerDay) || 1);
            daysPerBook = Math.max(1, parseInt(paceOrDays.daysPerBook) || 1);
            daysOfWeek = Array.isArray(paceOrDays.daysOfWeek) ? paceOrDays.daysOfWeek : null;
            booksPerSession = Math.max(1, parseInt(paceOrDays.booksPerSession) || 1);
        } else if (Array.isArray(paceOrDays)) {
            mode = 'days';
            daysOfWeek = paceOrDays;
            booksPerSession = 1;
        } else if (typeof paceOrDays === 'string') {
            if (paceOrDays === 'twice_daily') {
                mode = 'pace';
                booksPerDay = 2;
                daysPerBook = 1;
            } else if (paceOrDays === 'alternate') {
                mode = 'pace';
                booksPerDay = 1;
                daysPerBook = 2;
            } else if (paceOrDays === 'every_3_days') {
                mode = 'pace';
                booksPerDay = 1;
                daysPerBook = 3;
            } else if (paceOrDays === 'every_7_days') {
                mode = 'pace';
                booksPerDay = 1;
                daysPerBook = 7;
            } else {
                mode = 'pace';
                booksPerDay = 1;
                daysPerBook = 1;
            }
        }

        let scheduledDates = [];
        const [y, m, d] = start.split('-').map(Number);
        let cursor = new Date(y, m - 1, d);
        let safetyCounter = 0;

        if (mode === 'days') {
            // 요일 맞춤 모드: 선택된 요일에만 booksPerSession 권씩 배정
            while (scheduledDates.length < targetBooks.length && safetyCounter < 1500) {
                safetyCounter++;
                const curYear = cursor.getFullYear();
                const curMonth = String(cursor.getMonth() + 1).padStart(2, '0');
                const curDate = String(cursor.getDate()).padStart(2, '0');
                const curStr = `${curYear}-${curMonth}-${curDate}`;
                const curDayOfWeek = cursor.getDay();

                const isDayAllowed = (!daysOfWeek || daysOfWeek.length === 0 || daysOfWeek.includes(curDayOfWeek));
                if (!this.isRestDay(curStr) && isDayAllowed) {
                    for (let i = 0; i < booksPerSession && scheduledDates.length < targetBooks.length; i++) {
                        scheduledDates.push(curStr);
                    }
                }
                cursor.setDate(cursor.getDate() + 1);
            }
        } else {
            // 주기 설정 (Pace) 모드
            if (booksPerDay > 1) {
                // 하루 N권씩 배정
                while (scheduledDates.length < targetBooks.length && safetyCounter < 1500) {
                    safetyCounter++;
                    const curYear = cursor.getFullYear();
                    const curMonth = String(cursor.getMonth() + 1).padStart(2, '0');
                    const curDate = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${curYear}-${curMonth}-${curDate}`;

                    if (!this.isRestDay(curStr)) {
                        for (let i = 0; i < booksPerDay && scheduledDates.length < targetBooks.length; i++) {
                            scheduledDates.push(curStr);
                        }
                    }
                    cursor.setDate(cursor.getDate() + 1);
                }
            } else if (daysPerBook > 1) {
                // N일에 1권씩 배정 (격일, 3일, 7일 등)
                while (scheduledDates.length < targetBooks.length && safetyCounter < 1500) {
                    safetyCounter++;
                    const curYear = cursor.getFullYear();
                    const curMonth = String(cursor.getMonth() + 1).padStart(2, '0');
                    const curDate = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${curYear}-${curMonth}-${curDate}`;

                    if (!this.isRestDay(curStr)) {
                        scheduledDates.push(curStr);
                        cursor.setDate(cursor.getDate() + daysPerBook);
                    } else {
                        cursor.setDate(cursor.getDate() + 1);
                    }
                }
            } else {
                // 매일 1권 배정
                while (scheduledDates.length < targetBooks.length && safetyCounter < 1500) {
                    safetyCounter++;
                    const curYear = cursor.getFullYear();
                    const curMonth = String(cursor.getMonth() + 1).padStart(2, '0');
                    const curDate = String(cursor.getDate()).padStart(2, '0');
                    const curStr = `${curYear}-${curMonth}-${curDate}`;

                    if (!this.isRestDay(curStr)) {
                        scheduledDates.push(curStr);
                    }
                    cursor.setDate(cursor.getDate() + 1);
                }
            }
        }

        const newItems = [];

        targetBooks.forEach((b, idx) => {
            const planDate = scheduledDates[idx] || start;

            // 1. 도서 자체를 e-Book 원서 독해 과제로 등록
            newItems.push({
                id: `ebook-task-${b.id}`,
                word: b.title,
                meaning: `[e-Book 원서] ${b.subTitle} (${targetSeries.shortName})`,
                partOfSpeech: '원서독해',
                example: b.summary,
                exampleMeaning: `권장시간: ${b.readTimeMin || (b.pages && b.pages.length ? b.pages.length * 2 : 15)}분 | Level ${b.level} (${b.ar || ''}, ${b.lexile || ''})`,
                level: b.level <= 2 ? 'middle' : 'high',
                tag: `${targetSeries.shortName} Vol.${b.vol}`,
                isEBookTask: true,
                ebookSeriesId: seriesId,
                ebookBookId: b.id,
                ebookVol: b.vol,
                ebookLevel: b.level,
                ebookPlanDate: planDate,
                planDate: planDate,
                createdAt: Date.now(),
                stage: 1,
                nextReviewDate: planDate,
                lastReviewed: null,
                reviewCount: 0,
                correctCount: 0,
                wrongCount: 0,
                isWeak: false
            });

            // 2. 도서의 필수 어휘들도 단어 학습에 포함
            if (b.vocabulary && Array.isArray(b.vocabulary)) {
                b.vocabulary.slice(0, 3).forEach(v => {
                    newItems.push({
                        id: `ebook-vocab-${b.id}-${(v.word || '').replace(/\\s+/g, '')}`,
                        word: v.word,
                        meaning: v.meaning,
                        partOfSpeech: v.pos || 'n.',
                        example: v.contextEn || '',
                        exampleMeaning: v.contextKo || '',
                        level: b.level <= 2 ? 'middle' : 'high',
                        tag: `${targetSeries.shortName} Vol.${b.vol} [어휘]`,
                        isEBookVocab: true,
                        ebookSeriesId: seriesId,
                        ebookBookId: b.id,
                        ebookPlanDate: planDate,
                        planDate: planDate,
                        createdAt: Date.now(),
                        stage: 1,
                        nextReviewDate: planDate,
                        lastReviewed: null,
                        reviewCount: 0,
                        correctCount: 0,
                        wrongCount: 0,
                        isWeak: false
                    });
                });
            }
        });

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            addedBooks: targetBooks.length,
            addedTotalItems: newItems.length,
            seriesName: targetSeries.name,
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start,
            distinctDays: Array.from(new Set(scheduledDates)).length
        };
    }

    /**
     * 특정 e-Book 시리즈 계획표에서 일괄 삭제
     * @param {string} seriesId
     */
    deleteEBookSeries(seriesId) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => w.ebookSeriesId !== seriesId);
        const deletedCount = beforeCount - this.words.length;
        if (deletedCount > 0) {
            this.saveWords();
        }
        return deletedCount;
    }

    /**
     * 모든 e-Book 시리즈의 계획표 등록 현황 조회
     */
    getEBookSeriesStatusMap() {
        const seriesList = window.EBOOK_SERIES_DATA || [];
        const map = {};
        seriesList.forEach(s => {
            const items = this.words.filter(w => w.ebookSeriesId === s.id);
            const books = items.filter(w => w.isEBookTask);
            if (books.length > 0) {
                const dates = Array.from(new Set(books.map(w => w.planDate))).sort();
                map[s.id] = {
                    isRegistered: true,
                    bookCount: books.length,
                    totalItemsCount: items.length,
                    startDate: dates[0] || '',
                    endDate: dates[dates.length - 1] || ''
                };
            } else {
                map[s.id] = {
                    isRegistered: false,
                    bookCount: 0,
                    totalItemsCount: 0,
                    startDate: '',
                    endDate: ''
                };
            }
        });
        return map;
    }

    // ------------------------------------------------------------------------
    // 영문법 클리닉 단원 플래너 연동 (Grammar Clinic Planner Integration)
    // ------------------------------------------------------------------------
    registerGrammarUnit(unitRef, dateStr = null, levelCode = null) {
        const bank = window.GRAMMAR_CLINIC_BANK || [];
        let targetUnit = null;
        let targetLevel = null;

        if (window.grammarClinicEngine && typeof window.grammarClinicEngine.findUnit === 'function') {
            const found = window.grammarClinicEngine.findUnit(unitRef, levelCode);
            if (found) {
                targetUnit = found.unit;
                targetLevel = found.level;
            }
        }

        if (!targetUnit) {
            const refStr = String(unitRef).trim();
            const refNum = Number(unitRef);
            for (const lvl of bank) {
                if (levelCode && lvl.levelCode !== levelCode) continue;
                const u = (lvl.units || []).find(x => x.unitId === refStr || x.legacyUnitNo === refNum || (levelCode && x.unitNo === refNum));
                if (u) {
                    targetUnit = u;
                    targetLevel = lvl;
                    break;
                }
            }
        }
        if (!targetUnit) return null;

        const targetDate = dateStr || this.getTodayDateString();

        // 기존 동일 단원 등록 삭제 (중복 방지 - unitId 또는 unitNo+levelCode 기준)
        this.words = this.words.filter(w => {
            if (!w.isGrammarUnit) return true;
            if (targetUnit.unitId && w.grammarUnitId === targetUnit.unitId) return false;
            if (w.grammarLevelCode === targetLevel.levelCode && w.grammarUnitNo === targetUnit.unitNo) return false;
            if (targetUnit.legacyUnitNo && w.grammarUnitNo === targetUnit.legacyUnitNo) return false;
            return true;
        });

        const unitPrefix = targetLevel.isSpecial ? `특강 ${targetUnit.unitNo}강` : `Unit ${targetUnit.unitNo}`;
        const itemWord = `[${targetLevel.badge}] ${unitPrefix}. ${targetUnit.title}`;

        const item = {
            id: `grammar-task-unit-${targetUnit.unitId || (targetLevel.levelCode + '_' + targetUnit.unitNo)}`,
            word: itemWord,
            meaning: `[문법클리닉] ${targetUnit.summary}`,
            partOfSpeech: '문법',
            example: targetUnit.formulaCards && targetUnit.formulaCards[0] ? targetUnit.formulaCards[0].formula : '',
            exampleMeaning: targetUnit.formulaCards && targetUnit.formulaCards[0] ? (targetUnit.formulaCards[0].examples && targetUnit.formulaCards[0].examples[0] ? targetUnit.formulaCards[0].examples[0].ko : '') : '',
            level: targetLevel.level <= 2 ? 'middle' : 'high',
            tag: `${targetLevel.badge} (${targetUnit.part})`,
            isGrammarUnit: true,
            grammarUnitId: targetUnit.unitId,
            grammarUnitNo: targetUnit.unitNo,
            grammarLegacyUnitNo: targetUnit.legacyUnitNo,
            grammarLevelCode: targetLevel.levelCode,
            grammarLevelNum: targetLevel.level,
            grammarTitle: targetUnit.title,
            planDate: targetDate,
            createdAt: Date.now(),
            stage: 1,
            nextReviewDate: targetDate,
            lastReviewed: null,
            reviewCount: 0,
            correctCount: 0,
            wrongCount: 0,
            isWeak: false
        };

        this.words.unshift(item);
        this.saveWords();

        return {
            unitId: targetUnit.unitId,
            unitNo: targetUnit.unitNo,
            unitTitle: targetUnit.title,
            planDate: targetDate,
            levelBadge: targetLevel.badge,
            isSpecial: targetLevel.isSpecial
        };
    }

    registerGrammarLevel(levelCode, startDateStr = null, selectedDaysOfWeek = null, startUnitIndex = 0) {
        const bank = window.GRAMMAR_CLINIC_BANK || [];
        const lvl = bank.find(l => l.levelCode === levelCode);
        if (!lvl) return null;

        const allUnits = lvl.units || [];
        const targetUnits = allUnits.slice(Math.max(0, startUnitIndex));
        if (targetUnits.length === 0) return null;

        const start = startDateStr || this.getTodayDateString();
        const scheduledDates = this.calculateScheduledDates(start, targetUnits.length, selectedDaysOfWeek);

        // 해당 레벨의 기존 문법 계획 정리
        this.words = this.words.filter(w => !(w.isGrammarUnit && w.grammarLevelCode === levelCode));

        const newItems = targetUnits.map((u, idx) => {
            const planDate = scheduledDates[idx] || start;
            const unitPrefix = lvl.isSpecial ? `특강 ${u.unitNo}강` : `Unit ${u.unitNo}`;
            const itemWord = `[${lvl.badge}] ${unitPrefix}. ${u.title}`;
            return {
                id: `grammar-task-unit-${u.unitId || (lvl.levelCode + '_' + u.unitNo)}`,
                word: itemWord,
                meaning: `[문법클리닉] ${u.summary}`,
                partOfSpeech: '문법',
                example: u.formulaCards && u.formulaCards[0] ? u.formulaCards[0].formula : '',
                exampleMeaning: u.formulaCards && u.formulaCards[0] ? (u.formulaCards[0].examples && u.formulaCards[0].examples[0] ? u.formulaCards[0].examples[0].ko : '') : '',
                level: lvl.level <= 2 ? 'middle' : 'high',
                tag: `${lvl.badge} (${u.part})`,
                isGrammarUnit: true,
                grammarUnitId: u.unitId,
                grammarUnitNo: u.unitNo,
                grammarLegacyUnitNo: u.legacyUnitNo,
                grammarLevelCode: lvl.levelCode,
                grammarLevelNum: lvl.level,
                grammarTitle: u.title,
                planDate: planDate,
                createdAt: Date.now(),
                stage: 1,
                nextReviewDate: planDate,
                lastReviewed: null,
                reviewCount: 0,
                correctCount: 0,
                wrongCount: 0,
                isWeak: false
            };
        });

        this.words = [...newItems, ...this.words];
        this.saveWords();

        return {
            levelCode: lvl.levelCode,
            levelName: lvl.levelName,
            totalUnits: targetUnits.length,
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start
        };
    }

    deleteGrammarUnit(unitRef, levelCode = null) {
        const beforeCount = this.words.length;
        const refStr = String(unitRef).trim();
        const refNum = Number(unitRef);
        this.words = this.words.filter(w => {
            if (!w.isGrammarUnit) return true;
            if (w.grammarUnitId && w.grammarUnitId === refStr) return false;
            if (levelCode && w.grammarLevelCode === levelCode && w.grammarUnitNo === refNum) return false;
            if (!levelCode && w.grammarLegacyUnitNo && w.grammarLegacyUnitNo === refNum) return false;
            if (!levelCode && w.grammarUnitNo === refNum && (!w.grammarLevelCode || w.grammarLevelCode === 'lv1')) return false;
            return true;
        });
        const deleted = beforeCount - this.words.length;
        if (deleted > 0) this.saveWords();
        return deleted;
    }

    getScheduledGrammarUnit(unitRef, levelCode = null) {
        if (!Array.isArray(this.words)) return null;
        const refStr = String(unitRef).trim();
        const refNum = Number(unitRef);
        return this.words.find(w => {
            if (!w.isGrammarUnit) return false;
            if (w.grammarUnitId && w.grammarUnitId === refStr) return true;
            if (levelCode && w.grammarLevelCode === levelCode && w.grammarUnitNo === refNum) return true;
            if (!levelCode && w.grammarLegacyUnitNo && w.grammarLegacyUnitNo === refNum) return true;
            if (!levelCode && w.grammarUnitNo === refNum && (!w.grammarLevelCode || w.grammarLevelCode === 'lv1')) return true;
            return false;
        }) || null;
    }

    getGrammarUnitProgress(unitRef, levelCode = null) {
        if (window.grammarClinicEngine && typeof window.grammarClinicEngine.getUnitProgress === 'function') {
            return window.grammarClinicEngine.getUnitProgress(unitRef, levelCode);
        }
        return null;
    }

    deleteGrammarLevel(levelCode) {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => !(w.isGrammarUnit && w.grammarLevelCode === levelCode));
        const deleted = beforeCount - this.words.length;
        if (deleted > 0) this.saveWords();
        return deleted;
    }

    deleteAllGrammarUnits() {
        const beforeCount = this.words.length;
        this.words = this.words.filter(w => !w.isGrammarUnit);
        const deleted = beforeCount - this.words.length;
        if (deleted > 0) this.saveWords();
        return deleted;
    }

    updateWord(id, updatedFields) {
        const index = this.words.findIndex(w => w.id === id);
        if (index !== -1) {
            this.words[index] = { ...this.words[index], ...updatedFields };
            this.saveWords();
            return this.words[index];
        }
        return null;
    }

    deleteWord(id) {
        this.words = this.words.filter(w => w.id !== id);
        this.saveWords();
    }

    // ------------------------------------------------------------------------
    // 에빙하우스 망각곡선 (SRS) 복습 엔진
    // ------------------------------------------------------------------------

    /**
     * 단어 복습 평가 기록 (알아요 / 애매해요 / 몰라요)
     */
    recordReviewResult(id, rating) {
        const word = this.words.find(w => w.id === id);
        if (!word) return null;

        const today = this.getTodayDateString();
        word.lastReviewed = Date.now();
        word.reviewCount = (word.reviewCount || 0) + 1;

        if (rating === 'easy') {
            word.correctCount = (word.correctCount || 0) + 1;
            word.stage = Math.min(5, (word.stage || 1) + 1);
            if (word.correctCount >= 2 && word.stage >= 3) {
                word.isWeak = false;
            }
        } else if (rating === 'good') {
            word.correctCount = (word.correctCount || 0) + 1;
        } else {
            word.wrongCount = (word.wrongCount || 0) + 1;
            word.stage = 1;
            word.isWeak = true;
        }

        const daysToAdd = SRS_INTERVALS[word.stage] || 1;
        word.nextReviewDate = this.addDays(today, daysToAdd);

        this.saveWords();
        return word;
    }

    /**
     * [방안 1 핵심] 에빙하우스 망각곡선 주기별 분리 큐 & 🚨 긴급(Overdue) 복습 분류기
     * - Stage 1 (1일 주기): 어제 학습하여 1차 복습 도래
     * - Stage 2 (3일 주기): 3일 전 학습 통과 후 2차 복습 도래
     * - Stage 3 (7일 주기): 7일 전 학습 통과 후 3차 복습 도래
     * - Stage 4 (14일 주기): 2주일 차 복습 도래
     * - Stage 5 (30일 주기): 1개월 차 장기기억 완성 복습 도래
     * - Overdue (🚨 긴급): 복습 예정일이 오늘 이전인데 아직 복습하지 못한 단어
     */
    getEbbinghausBins(targetDate = null) {
        const today = targetDate || this.getTodayDateString();
        const vocabWords = (this.words || []).filter(w => !w.isReadingPassage && !w.isGrammarUnit);

        const bins = {
            todayDue: [],       // 오늘 정규 복습 도래 단어 (nextReviewDate === today)
            overdue: [],        // 🚨 긴급 복습 단어 (nextReviewDate < today)
            stage1: [],         // 1일 주기 (어제 학습 단어)
            stage2: [],         // 3일 주기
            stage3: [],         // 7일 주기
            stage4: [],         // 14일 주기
            stage5: [],         // 30일 주기
            future: [],         // 미래 복습 예정 (nextReviewDate > today)
            counts: {
                totalDueToday: 0,
                urgentOverdue: 0,
                stage1: 0,
                stage2: 0,
                stage3: 0,
                stage4: 0,
                stage5: 0
            }
        };

        vocabWords.forEach(w => {
            // 오늘 배정된 신규 단어는 당일 신규 학습 전용이므로 복습 큐에서는 제외 (단, 까먹어서 당일 리셋된 단어는 포함)
            if (w.planDate === today && !w.lastForgotten) {
                return;
            }

            // nextReviewDate 표준화 및 보정
            let revDate = w.nextReviewDate;
            if (!revDate) {
                // 과거에 배정되었거나 이미 학습한 이력이 있는 경우
                if (w.planDate && w.planDate < today) {
                    revDate = this.addDays(w.planDate, SRS_INTERVALS[w.stage || 1] || 1);
                } else if (w.completed || (w.history && w.history.length > 0) || w.memorized) {
                    revDate = today;
                } else {
                    return; // 아직 학습일이 도래하지 않은 미래 신규 단어
                }
            }

            const stage = Math.min(5, Math.max(1, w.stage || 1));
            const wordCopy = { ...w, nextReviewDate: revDate, stage: stage };

            if (revDate === today || w.lastForgotten) {
                // 오늘 정규 복습 단어
                wordCopy.isOverdue = false;
                wordCopy.overdueDays = 0;
                bins.todayDue.push(wordCopy);
                if (stage === 1) bins.stage1.push(wordCopy);
                else if (stage === 2) bins.stage2.push(wordCopy);
                else if (stage === 3) bins.stage3.push(wordCopy);
                else if (stage === 4) bins.stage4.push(wordCopy);
                else if (stage === 5) bins.stage5.push(wordCopy);
            } else if (revDate < today) {
                // 🚨 긴급 복습 (Overdue) 단어
                const daysDiff = this.getDaysDiff(revDate, today);
                wordCopy.isOverdue = true;
                wordCopy.overdueDays = Math.max(1, daysDiff);
                bins.overdue.push(wordCopy);

                // 긴급 단어도 해당 주기별 버킷에 동시 분류
                if (stage === 1) bins.stage1.push(wordCopy);
                else if (stage === 2) bins.stage2.push(wordCopy);
                else if (stage === 3) bins.stage3.push(wordCopy);
                else if (stage === 4) bins.stage4.push(wordCopy);
                else if (stage === 5) bins.stage5.push(wordCopy);
            } else {
                // 미래 복습 단어
                wordCopy.isOverdue = false;
                bins.future.push(wordCopy);
            }
        });

        // 긴급 단어는 밀린 일수(overdueDays)가 많은 순으로 우선 정렬
        bins.overdue.sort((a, b) => (b.overdueDays || 0) - (a.overdueDays || 0));

        bins.counts = {
            totalDueToday: bins.todayDue.length,
            urgentOverdue: bins.overdue.length,
            stage1: bins.stage1.length,
            stage2: bins.stage2.length,
            stage3: bins.stage3.length,
            stage4: bins.stage4.length,
            stage5: bins.stage5.length
        };

        return bins;
    }

    /**
     * 필터 모드별 복습 단어 추출 (누적 600개 폭탄 방지 및 주기별 타겟팅)
     * @param {'today' | 'urgent' | 'stage1' | 'stage2' | 'stage3' | 'stage4_5' | 'all' | 'recommended'} filterMode
     */
    getDueReviewWords(filterMode = 'today') {
        const bins = this.getEbbinghausBins();

        if (filterMode === 'today') {
            return bins.todayDue;
        } else if (filterMode === 'urgent') {
            return bins.overdue;
        } else if (filterMode === 'stage1') {
            return bins.stage1;
        } else if (filterMode === 'stage2') {
            return bins.stage2;
        } else if (filterMode === 'stage3') {
            return bins.stage3;
        } else if (filterMode === 'stage4_5') {
            return [...bins.stage4, ...bins.stage5];
        } else if (filterMode === 'all') {
            return [...bins.todayDue, ...bins.overdue].slice(0, 100);
        } else {
            // 'recommended' 추천 모드:
            // 오늘 정규 복습 대상 + 시급한 긴급 단어(최대 10개)로 세션 구성 (20~35단어 적정 유지)
            if (bins.todayDue.length > 0) {
                const urgentSlice = bins.overdue.slice(0, 10);
                return [...bins.todayDue, ...urgentSlice];
            } else if (bins.overdue.length > 0) {
                return bins.overdue.slice(0, 25);
            } else {
                return [];
            }
        }
    }

    getWeakWords() {
        return (this.words || [])
            .filter(w => !w.isReadingPassage && !w.isGrammarUnit && !w.isEBookTask && (w.isWeak || (w.wrongCount > 0 && w.wrongCount >= (w.correctCount || 0))))
            .sort((a, b) => {
                const diffWrong = (b.wrongCount || 0) - (a.wrongCount || 0);
                if (diffWrong !== 0) return diffWrong;
                const timeA = a.lastWrongAt || a.lastForgotten || 0;
                const timeB = b.lastWrongAt || b.lastForgotten || 0;
                return timeB - timeA;
            });
    }

    /**
     * 취약 단어 등록 및 오답 횟수 누적
     */
    markWordAsWeak(id, reason = '') {
        const word = (this.words || []).find(w => w.id === id);
        if (!word) return null;

        word.isWeak = true;
        word.wrongCount = (word.wrongCount || 0) + 1;
        word.consecutiveCorrectInClinic = 0;
        word.lastWrongAt = Date.now();
        if (reason) word.weakReason = reason;
        this.saveWords();

        if (window.wrongNote && typeof window.wrongNote.render === 'function') {
            window.wrongNote.render();
        }
        return word;
    }

    /**
     * 취약 단어 극복 완료 (마스터 처리) + 보너스 EXP 지급
     */
    clearWeakWord(id, { awardExp = true } = {}) {
        const word = (this.words || []).find(w => w.id === id);
        if (!word) return false;

        const wasWeak = Boolean(word.isWeak || (word.wrongCount > 0 && word.wrongCount >= (word.correctCount || 0)));
        word.isWeak = false;
        word.weakClearedAt = this.getTodayDateString();
        word.consecutiveCorrectInClinic = 0;
        if ((word.correctCount || 0) <= (word.wrongCount || 0)) {
            word.correctCount = (word.wrongCount || 0) + 1;
        }
        if ((word.stage || 1) < 2) {
            word.stage = 2;
        }
        this.saveWords();

        if (wasWeak) {
            this.userProfile.resolvedWeakWordsCount = (this.userProfile.resolvedWeakWordsCount || 0) + 1;
            this.saveUserProfile();
            if (awardExp) {
                this.addExp(10, `취약 단어 극복 완료 (${word.word})`);
            } else {
                this.checkAndUnlockBadges();
            }
        }

        if (window.wrongNote && typeof window.wrongNote.render === 'function') {
            window.wrongNote.render();
        }
        return true;
    }

    /**
     * [단어사전 연동] "단어 까먹었을 때" 원클릭 스마트 복습 복구
     * 망각곡선 1단계(Stage 1)로 리셋하고 오늘의 복습 큐 및 퀴즈 1순위에 즉시 배정
     */
    markWordAsForgotten(id) {
        const word = this.words.find(w => w.id === id);
        if (!word) return null;

        const today = this.getTodayDateString();
        word.stage = 1;
        word.isWeak = true;
        word.wrongCount = (word.wrongCount || 0) + 1;
        word.lastForgotten = Date.now();
        word.nextReviewDate = today; // 오늘 복습 큐에 즉시 배정
        word.planDate = today;

        this.saveWords();
        return word;
    }

    /**
     * 단어 암기 메모(Mnemonics) 저장
     */
    setWordMemo(id, memoText) {
        const word = this.words.find(w => w.id === id);
        if (!word) return null;

        word.memo = (memoText || '').trim();
        this.saveWords();
        return word;
    }

    /**
     * 단어 북마크(중요 단어) 토글
     */
    toggleWordStar(id) {
        const word = this.words.find(w => w.id === id);
        if (!word) return false;

        word.starred = !word.starred;
        this.saveWords();
        return word.starred;
    }

    // ------------------------------------------------------------------------
    // 플래너 및 일정 관리 (Planner Management)
    // ------------------------------------------------------------------------

    getWordsByDate(dateStr) {
        return this.words.filter(w => w.planDate === dateStr);
    }

    moveWordsToDate(wordIds, targetDateStr) {
        let count = 0;
        this.words.forEach(w => {
            if (wordIds.includes(w.id)) {
                w.planDate = targetDateStr;
                count++;
            }
        });
        if (count > 0) {
            this.saveWords();
        }
        return count;
    }

    /**
     * 특정 일자를 휴식일로 지정하거나 해제
     * - 휴식일 지정 시: 해당 일자의 단어 및 이후 진도를 다음 학습 요일로 1회차씩 연쇄 순연 (Cascade Shift)
     * - 휴식일 해제 시: 연쇄 순연되었던 단어들을 원래 배정 일자로 100% 무손실 복구 (Rollback)
     * @param {string} dateStr 날짜 (YYYY-MM-DD)
     * @param {boolean} isRest 휴식일 여부
     */
    setRestDay(dateStr, isRest) {
        if (!this.plans[dateStr]) {
            this.plans[dateStr] = {};
        }

        const currentlyRest = !!this.plans[dateStr].restDay;
        if (currentlyRest === !!isRest) {
            return;
        }

        if (isRest) {
            this.plans[dateStr].restDay = true;

            // 1. 해당 날짜 및 이후(planDate >= dateStr)의 모든 실제 과제 조회
            const scheduledWords = this.words.filter(w => !String(w.id || '').startsWith('sample-') && w.planDate);
            const todayWords = scheduledWords.filter(w => w.planDate === dateStr);

            if (todayWords.length > 0) {
                // 교재/콘텐츠 그룹 식별 헬퍼
                const getGroupKey = (w) => {
                    if (w.isReadingPassage && w.readingUnitId) return `reading:${w.readingUnitId}`;
                    if (w.curatedCollectionId) return `curated:${w.curatedCollectionId}`;
                    if (w.isNeungryul2025) return 'neungryul2025';
                    if (w.isNeungryulEtym) return 'neungryul_etym';
                    return `tag:${w.tag || 'general'}`;
                };

                const affectedGroups = Array.from(new Set(todayWords.map(getGroupKey)));
                const snapshot = [];

                affectedGroups.forEach(groupKey => {
                    const groupWords = scheduledWords.filter(w => getGroupKey(w) === groupKey && w.planDate >= dateStr);
                    const uniqueDates = Array.from(new Set(groupWords.map(w => w.planDate))).sort();
                    if (uniqueDates.length === 0 || !uniqueDates.includes(dateStr)) return;

                    // 그룹의 다음 추가 배정일(nextCandidate) 계산
                    let nextCandidate = null;
                    if (uniqueDates.length >= 2) {
                        const lastDate = uniqueDates[uniqueDates.length - 1];
                        const prevDate = uniqueDates[uniqueDates.length - 2];
                        const [y1, m1, d1] = prevDate.split('-').map(Number);
                        const [y2, m2, d2] = lastDate.split('-').map(Number);
                        const diffDays = Math.max(1, Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / (1000 * 60 * 60 * 24)));
                        
                        let cursor = this.addDays(lastDate, diffDays);
                        let safety = 0;
                        while (this.isRestDay(cursor) && safety < 60) {
                            cursor = this.addDays(cursor, 1);
                            safety++;
                        }
                        nextCandidate = cursor;
                    } else {
                        let cursor = this.addDays(uniqueDates[0], 1);
                        let safety = 0;
                        while (this.isRestDay(cursor) && safety < 60) {
                            cursor = this.addDays(cursor, 1);
                            safety++;
                        }
                        nextCandidate = cursor;
                    }

                    // 매핑 테이블 생성: D_0 -> D_1, D_1 -> D_2, ..., D_{m-1} -> nextCandidate
                    const dateMap = {};
                    for (let i = 0; i < uniqueDates.length; i++) {
                        const cur = uniqueDates[i];
                        const next = (i + 1 < uniqueDates.length) ? uniqueDates[i + 1] : nextCandidate;
                        dateMap[cur] = next;
                    }

                    // 단어들의 planDate 갱신 및 스냅샷 보존
                    groupWords.forEach(w => {
                        const origDate = w.planDate;
                        const newDate = dateMap[origDate];
                        if (newDate && newDate !== origDate) {
                            snapshot.push({
                                id: w.id,
                                fromDate: origDate,
                                toDate: newDate
                            });
                            w.planDate = newDate;
                            if (w.nextReviewDate === origDate) {
                                w.nextReviewDate = newDate;
                            }
                        }
                    });
                });

                this.plans[dateStr].restCascadeSnapshot = snapshot;
            }
        } else {
            // 휴식일 해제 (원래 일정으로 100% 원복)
            this.plans[dateStr].restDay = false;
            const snapshot = this.plans[dateStr].restCascadeSnapshot;

            if (snapshot && Array.isArray(snapshot) && snapshot.length > 0) {
                snapshot.forEach(item => {
                    const w = this.words.find(x => x.id === item.id);
                    if (w && w.planDate === item.toDate) {
                        w.planDate = item.fromDate;
                        if (w.nextReviewDate === item.toDate) {
                            w.nextReviewDate = item.fromDate;
                        }
                    }
                });
                delete this.plans[dateStr].restCascadeSnapshot;
            }
        }

        this.savePlans();
        this.saveWords();
    }

    isRestDay(dateStr) {
        return !!(this.plans[dateStr] && this.plans[dateStr].restDay);
    }

    toggleBookmark(expressionId) {
        const idx = this.bookmarks.indexOf(expressionId);
        if (idx !== -1) {
            this.bookmarks.splice(idx, 1);
        } else {
            this.bookmarks.push(expressionId);
        }
        this.saveBookmarks();
        return this.bookmarks.includes(expressionId);
    }

    getStatistics() {
        const vocabWords = this.words.filter(w => !w.isReadingPassage && !w.isGrammarUnit);
        const total = vocabWords.length;
        const stages = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let totalCorrect = 0;
        let totalReviews = 0;

        vocabWords.forEach(w => {
            const s = w.stage || 1;
            stages[s] = (stages[s] || 0) + 1;
            totalCorrect += (w.correctCount || 0);
            totalReviews += (w.reviewCount || 0);
        });

        const mastered = stages[5];
        const weakCount = this.getWeakWords().length;
        const dueCount = this.getDueReviewWords().length;
        const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;

        return {
            total,
            stages,
            mastered,
            weakCount,
            dueCount,
            accuracy,
            dailyTarget: this.settings.dailyTarget
        };
    }

    exportBackup() {
        const data = {
            exportDate: new Date().toISOString(),
            words: this.words,
            settings: this.settings,
            plans: this.plans,
            bookmarks: this.bookmarks,
            history: this.history,
            dailyMissions: this.dailyMissions,
            readingRecords: this.readingRecords
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `veritas_english_backup_${this.getTodayDateString()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importBackup(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            if (parsed.words && Array.isArray(parsed.words)) {
                this.words = parsed.words;
                if (parsed.settings) this.settings = parsed.settings;
                if (parsed.plans) this.plans = parsed.plans;
                if (parsed.bookmarks) this.bookmarks = parsed.bookmarks;
                if (parsed.history) this.history = parsed.history;
                if (parsed.dailyMissions) this.dailyMissions = parsed.dailyMissions;
                if (parsed.readingRecords) this.readingRecords = parsed.readingRecords;

                this.saveWords();
                this.saveReadingRecords();
                this.saveSettings();
                this.savePlans();
                this.saveBookmarks();
                this.saveHistory();
                this.saveDailyMissions();
                return true;
            }
        } catch (e) {
            console.error('Import error:', e);
        }
        return false;
    }

    // ------------------------------------------------------------------------
    // 유틸리티 함수
    // ------------------------------------------------------------------------
    getTodayDateString() {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * 요일 선택 및 휴일 체크를 반영한 날짜 리스트 계산
     * @param {string} startDateStr 시작일 (YYYY-MM-DD)
     * @param {number} totalItemsCount 배정할 항목 수 (DAY 수 또는 지문 수)
     * @param {Array<number>|null} selectedDaysOfWeek 선택된 요일 배열 [0..6] (0:일, 1:월, ..., 6:토). null이거나 7개면 매일매일
     * @returns {Array<string>} 배정된 일자 배열 (YYYY-MM-DD)
     */
    calculateScheduledDates(startDateStr, totalItemsCount, selectedDaysOfWeek = null) {
        if (!totalItemsCount || totalItemsCount <= 0) return [];
        const startStr = startDateStr || this.getTodayDateString();
        const hasDayFilter = Array.isArray(selectedDaysOfWeek) && selectedDaysOfWeek.length > 0 && selectedDaysOfWeek.length < 7;
        const dates = [];
        
        const [y, m, d] = startStr.split('-').map(Number);
        let cursor = new Date(y, m - 1, d);

        let safetyCounter = 0;
        while (dates.length < totalItemsCount && safetyCounter < 1000) {
            safetyCounter++;
            const dayOfWeek = cursor.getDay();
            const curYear = cursor.getFullYear();
            const curMonth = String(cursor.getMonth() + 1).padStart(2, '0');
            const curDate = String(cursor.getDate()).padStart(2, '0');
            const curStr = `${curYear}-${curMonth}-${curDate}`;

            const isAllowedDay = !hasDayFilter || selectedDaysOfWeek.includes(dayOfWeek);
            const isRest = this.isRestDay(curStr);

            if (isAllowedDay && !isRest) {
                dates.push(curStr);
            }
            cursor.setDate(cursor.getDate() + 1);
        }
        return dates;
    }

    addDays(dateStr, days) {
        const [y, m, d] = dateStr.split('-').map(Number);
        const date = new Date(y, m - 1, d);
        date.setDate(date.getDate() + days);
        const resYear = date.getFullYear();
        const resMonth = String(date.getMonth() + 1).padStart(2, '0');
        const resDay = String(date.getDate()).padStart(2, '0');
        return `${resYear}-${resMonth}-${resDay}`;
    }

    getDaysDiff(fromStr, toStr) {
        if (!fromStr || !toStr) return 0;
        const [y1, m1, d1] = fromStr.split('-').map(Number);
        const [y2, m2, d2] = toStr.split('-').map(Number);
        const dt1 = new Date(y1, m1 - 1, d1);
        const dt2 = new Date(y2, m2 - 1, d2);
        const diffMs = dt2.getTime() - dt1.getTime();
        return Math.round(diffMs / (1000 * 60 * 60 * 24));
    }

    // ------------------------------------------------------------------------
    // 학교 프로필 & 내신 시험 관리 (School Profile & Exam D-Day)
    // ------------------------------------------------------------------------
    getSchoolProfile() {
        return this.schoolProfile || {
            schoolName: '',
            schoolType: 'middle',
            grade: 2,
            semester: 1,
            textbook: null,
            subTextbook: '',
            examDDay: null
        };
    }

    saveSchoolProfile(profile = null) {
        if (profile) {
            this.schoolProfile = { ...this.schoolProfile, ...profile };
        }
        try {
            const key = this.getStorageKey('SCHOOL_PROFILE');
            localStorage.setItem(key, JSON.stringify(this.schoolProfile));
        } catch (e) {
            console.error('Failed to save school profile:', e);
        }
        return this.schoolProfile;
    }

    // ------------------------------------------------------------------------
    // 외부 교재·도서·학습 활동 관리 (External Studies & Books Copilot)
    // ------------------------------------------------------------------------
    getExternalStudies() {
        return this.externalStudies || [];
    }

    saveExternalStudies(studies = null) {
        if (studies && Array.isArray(studies)) {
            this.externalStudies = studies;
        }
        try {
            const key = this.getStorageKey('EXTERNAL_STUDIES');
            localStorage.setItem(key, JSON.stringify(this.externalStudies));
        } catch (e) {
            console.error('Failed to save external studies:', e);
        }
        return this.externalStudies;
    }

    /**
     * 외부 교재/과제 신규 등록 및 스케줄 생성
     * @param {Object} config { title, publisher, category, coverEmoji, totalUnits, unitType, dailyAmount, scheduledDays, startDate }
     */
    addExternalStudy(config) {
        const id = `ext_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const totalUnits = Number(config.totalUnits) || 30;
        const dailyAmount = Math.max(1, Number(config.dailyAmount) || 1);
        const unitType = config.unitType || 'page'; // 'page' | 'chapter' | 'unit' | 'day' | 'lesson' | '강'
        const startDate = config.startDate || this.getTodayDateString();
        const selectedDays = (config.scheduledDays && config.scheduledDays.length > 0) ? config.scheduledDays : [0, 1, 2, 3, 4, 5, 6];
        const tableOfContents = Array.isArray(config.tableOfContents) ? config.tableOfContents : null;

        const totalSessions = Math.ceil(totalUnits / dailyAmount);
        const scheduledDates = this.calculateScheduledDates(startDate, totalSessions, selectedDays);

        const scheduleMap = {};
        for (let i = 0; i < scheduledDates.length; i++) {
            const d = scheduledDates[i];
            const startUnit = (i * dailyAmount) + 1;
            const endUnit = Math.min(totalUnits, (i + 1) * dailyAmount);
            let label = '';
            if (unitType === 'page') {
                label = (startUnit === endUnit) ? `p.${startUnit}` : `p.${startUnit} ~ p.${endUnit}`;
            } else if (unitType === 'chapter') {
                label = (startUnit === endUnit) ? `Chapter ${startUnit}` : `Ch.${startUnit} ~ ${endUnit}`;
            } else if (unitType === 'day') {
                label = (startUnit === endUnit) ? `DAY ${startUnit}` : `DAY ${startUnit} ~ ${endUnit}`;
            } else if (unitType === '강') {
                label = (startUnit === endUnit) ? `${startUnit}강` : `${startUnit}강 ~ ${endUnit}강`;
            } else {
                label = (startUnit === endUnit) ? `${unitType} ${startUnit}` : `${unitType} ${startUnit}~${endUnit}`;
            }

            let tocTitle = '';
            if (tableOfContents && tableOfContents.length > 0) {
                if (dailyAmount === 1) {
                    tocTitle = tableOfContents[i] || label;
                } else {
                    const sToc = tableOfContents[startUnit - 1] || `${startUnit}`;
                    const eToc = tableOfContents[endUnit - 1] || `${endUnit}`;
                    tocTitle = (startUnit === endUnit) ? sToc : `${sToc} ~ ${eToc}`;
                }
            }

            scheduleMap[d] = {
                sessionIndex: i,
                range: label,
                tocTitle: tocTitle || label,
                isDone: false,
                doneAt: null
            };
        }

        const newStudy = {
            id,
            title: config.title || '외부 영어 교재',
            publisher: config.publisher || '시중 교재',
            category: config.category || 'book',
            coverEmoji: config.coverEmoji || '📖',
            totalUnits,
            unitType,
            dailyAmount,
            scheduledDays: selectedDays,
            startDate: scheduledDates[0] || startDate,
            endDate: scheduledDates[scheduledDates.length - 1] || startDate,
            totalSessions,
            currentProgress: 0,
            tableOfContents,
            scheduleMap,
            createdAt: new Date().toISOString()
        };

        this.externalStudies.push(newStudy);
        this.saveExternalStudies();
        return newStudy;
    }

    deleteExternalStudy(id) {
        this.externalStudies = this.externalStudies.filter(s => s.id !== id);
        this.saveExternalStudies();
        return true;
    }

    /**
     * 특정 날짜의 외부 교재 과제 완료 토글
     * @param {string} studyId 
     * @param {string} dateStr 
     * @returns {Object} { isDone, study, allDone }
     */
    toggleExternalStudyDayDone(studyId, dateStr = null) {
        dateStr = dateStr || this.getTodayDateString();
        const study = this.externalStudies.find(s => s.id === studyId);
        if (!study || !study.scheduleMap || !study.scheduleMap[dateStr]) return null;

        const session = study.scheduleMap[dateStr];
        session.isDone = !session.isDone;
        session.doneAt = session.isDone ? new Date().toISOString() : null;

        let doneSessionsCount = 0;
        Object.values(study.scheduleMap).forEach(sess => {
            if (sess.isDone) doneSessionsCount++;
        });

        study.currentProgress = Math.min(study.totalUnits, doneSessionsCount * study.dailyAmount);
        const allDone = (doneSessionsCount >= study.totalSessions);

        this.saveExternalStudies();

        if (session.isDone && typeof this.addExp === 'function') {
            this.addExp(20);
        }

        return {
            isDone: session.isDone,
            study,
            allDone,
            currentProgress: study.currentProgress,
            totalUnits: study.totalUnits
        };
    }

    /**
     * 특정 일자에 배정된 모든 외부 교재/과제 조회
     */
    getTodayExternalTasks(dateStr = null) {
        dateStr = dateStr || this.getTodayDateString();
        const tasks = [];
        this.externalStudies.forEach(study => {
            if (study.scheduleMap && study.scheduleMap[dateStr]) {
                const sess = study.scheduleMap[dateStr];
                tasks.push({
                    studyId: study.id,
                    title: study.title,
                    publisher: study.publisher,
                    category: study.category,
                    coverEmoji: study.coverEmoji || '📖',
                    unitType: study.unitType,
                    dailyAmount: study.dailyAmount,
                    totalUnits: study.totalUnits,
                    currentProgress: study.currentProgress || 0,
                    range: sess.range,
                    tocTitle: sess.tocTitle || sess.range,
                    sessionIndex: sess.sessionIndex,
                    isDone: !!sess.isDone,
                    doneAt: sess.doneAt
                });
            }
        });
        return tasks;
    }

    /**
     * 원어민 표현 8대 시리즈 플래너 배정
     */
    registerNativeSeries(seriesId, startDateStr = null, pace = 'daily', startUnitIndex = 0) {
        const catalog = [
            ...(window.NATIVE_YT_SERIES_CATALOG || []),
            ...(window.NATIVE_MEDIA_SERIES_CATALOG || []),
            ...(window.NATIVE_SERIES_CATALOG || [])
        ];
        const series = catalog.find(s => s.id === seriesId);
        if (!series) return { success: false, addedUnits: 0, seriesName: '', startDate: '', endDate: '' };

        const allUnits = [
            ...(window.NATIVE_YT_UNITS_DATA || []),
            ...(window.NATIVE_MEDIA_UNITS_DATA || []),
            ...(window.NATIVE_UNITS_DATA || window.NATIVE_ALL_UNITS || [])
        ].filter(u => u.seriesId === seriesId);
        const targetUnits = allUnits.slice(Math.max(0, startUnitIndex));
        if (targetUnits.length === 0) return { success: false, addedUnits: 0, seriesName: '', startDate: '', endDate: '' };

        const start = startDateStr || this.getTodayDateString();
        if (!this.userProfile.nativePlans) {
            this.userProfile.nativePlans = {};
        }

        // 기존 해당 시리즈 일정 삭제 후 재배정
        Object.keys(this.userProfile.nativePlans).forEach(dt => {
            if (this.userProfile.nativePlans[dt].seriesId === seriesId) {
                delete this.userProfile.nativePlans[dt];
            }
        });

        let scheduledDates = [];
        const [y, m, d] = start.split('-').map(Number);
        let cursor = new Date(y, m - 1, d);
        let safety = 0;

        while (scheduledDates.length < targetUnits.length && safety < 1000) {
            safety++;
            const cY = cursor.getFullYear();
            const cM = String(cursor.getMonth() + 1).padStart(2, '0');
            const cD = String(cursor.getDate()).padStart(2, '0');
            const dateStr = `${cY}-${cM}-${cD}`;

            if (!this.isRestDay(dateStr)) {
                scheduledDates.push(dateStr);
                if (pace === 'alternate') {
                    cursor.setDate(cursor.getDate() + 2);
                } else {
                    cursor.setDate(cursor.getDate() + 1);
                }
            } else {
                cursor.setDate(cursor.getDate() + 1);
            }
        }

        targetUnits.forEach((unit, idx) => {
            const dt = scheduledDates[idx];
            if (dt) {
                this.userProfile.nativePlans[dt] = {
                    seriesId: series.id,
                    seriesName: series.titleKo,
                    seriesNumber: series.seriesNumber,
                    unitId: unit.unitId,
                    unitNumber: unit.unitNumber,
                    unitTitle: unit.titleKo || unit.unitTitleKo || '',
                    unitTitleEn: unit.titleEn || unit.unitTitleEn || '',
                    expressionCount: (unit.expressions || []).length || 4,
                    registeredAt: new Date().toISOString()
                };
            }
        });

        this.saveUserProfile();
        return {
            success: true,
            seriesName: series.titleKo,
            addedUnits: targetUnits.length,
            startDate: scheduledDates[0] || start,
            endDate: scheduledDates[scheduledDates.length - 1] || start
        };
    }

    isBookCompleted(bookId) {
        if (!bookId) return false;
        try {
            const prog = this.getEBookProgress();
            if (prog && prog[bookId] && prog[bookId].completed) return true;
        } catch (e) {}
        if (window.ebookEngine && window.ebookEngine.readingProgress) {
            return !!(window.ebookEngine.readingProgress[bookId]?.completed);
        }
        return false;
    }

    /**
     * [방안 1 핵심] 특정 날짜의 4대 핵심 분야 학습 미션 및 종합 완수율 집계
     * 1) 🟦 단어장 (Vocabulary)
     * 2) 🟪 문법 클리닉 (Grammar Clinic)
     * 3) 🟧 원어민 실전 표현 (Native Expressions Lab)
     * 4) 🟩 e-Book 도서관 (e-Book Library)
     */
    getDailyMissions(dateStr = null) {
        dateStr = dateStr || this.getTodayDateString();

        const wordsOnDate = this.getWordsByDate(dateStr);

        // 1. 단어장 미션 (순수 단어장 어휘 + 에빙하우스 주기 복습 & 🚨 긴급 복습 연동)
        const vocaWords = wordsOnDate.filter(w => !w.isReadingPassage && !w.isGrammarUnit && !w.isEBookTask);
        const ebbinghausBins = this.getEbbinghausBins(dateStr);
        const dueTodayCount = ebbinghausBins.counts.totalDueToday;
        const urgentCount = ebbinghausBins.counts.urgentOverdue;

        let vocaMission = { assigned: false };
        if (vocaWords.length > 0 || dueTodayCount > 0 || urgentCount > 0) {
            const completedCount = vocaWords.filter(w => w.completed || (w.history && w.history.length > 0) || w.memorized).length;
            const isCompleted = (vocaWords.length > 0 ? (completedCount >= vocaWords.length) : (dueTodayCount === 0 && urgentCount === 0));
            
            // 배정된 Day 명칭 추출
            let dayLabels = Array.from(new Set(vocaWords.map(w => {
                if (w.isNeungryul2025) return `능률고난도 ${w.neungryulDay || 'Day'}`;
                if (w.isNeungryulEtym) return `능률어원 ${w.neungryulDay || 'Day'}`;
                if (w.collectionId) return w.collectionId;
                return '기본 단어장';
            }))).join(', ');

            if (!dayLabels && (dueTodayCount > 0 || urgentCount > 0)) {
                dayLabels = '에빙하우스 정기 복습';
            }

            let subtitleParts = [];
            if (vocaWords.length > 0) subtitleParts.push(`배정 어휘 ${vocaWords.length}개`);
            if (dueTodayCount > 0) subtitleParts.push(`복습 ${dueTodayCount}개`);
            if (urgentCount > 0) subtitleParts.push(`🚨 긴급 ${urgentCount}개`);
            const subtitleStr = subtitleParts.join(' · ') || '일일 어휘 학습';

            let actionText = '단어 학습하기';
            if (urgentCount > 0) {
                actionText = `🚨 긴급 복습 (${urgentCount}개)`;
            } else if (isCompleted) {
                actionText = '단어장 복습';
            }

            vocaMission = {
                assigned: true,
                type: 'voca',
                title: dayLabels || '일일 배정 단어',
                subtitle: subtitleStr,
                totalCount: vocaWords.length + dueTodayCount + urgentCount,
                completedCount: completedCount,
                isCompleted: isCompleted,
                statusText: urgentCount > 0 
                    ? `🚨 긴급 복습 ${urgentCount}개 발생!` 
                    : (isCompleted ? `완료 (${completedCount}/${vocaWords.length || completedCount}단어)` : `진행 중 (${completedCount}/${vocaWords.length}단어)`),
                actionText: actionText,
                actionTab: 'flashcards'
            };
        }

        // 2. 문법 클리닉 미션
        const extTasks = this.getTodayExternalTasks(dateStr);
        const grammarTasks = extTasks.filter(t => t.category === 'grammar' || t.publisher === '문법');
        const grammarWords = wordsOnDate.filter(w => w.isGrammarUnit);
        let grammarMission = { assigned: false };
        if (grammarTasks.length > 0 || grammarWords.length > 0) {
            const task = grammarTasks[0] || {};
            const gw = grammarWords[0] || {};
            const allDone = grammarTasks.length > 0 ? grammarTasks.every(t => t.isDone) : grammarWords.every(w => w.completed);
            grammarMission = {
                assigned: true,
                type: 'grammar',
                title: task.title || gw.word || '문법 클리닉',
                subtitle: task.tocTitle || task.range || gw.meaning || '문법 클리닉',
                isCompleted: allDone,
                statusText: allDone ? '클리닉 통과 ✅' : '클리닉 미완료 ⏳',
                actionText: allDone ? '결과 다시보기' : '클리닉 시작',
                actionTab: 'grammar'
            };
        }

        // 3. 원어민 실전 표현 미션
        let nativeMission = { assigned: false };
        const nativePlan = (this.userProfile && this.userProfile.nativePlans) ? this.userProfile.nativePlans[dateStr] : null;
        if (nativePlan) {
            const isDone = this.isNativeUnitCompleted(nativePlan.unitId);
            nativeMission = {
                assigned: true,
                type: 'native',
                title: `[${nativePlan.seriesName}] Unit ${nativePlan.unitNumber}`,
                subtitle: `${nativePlan.unitTitle} (${nativePlan.unitTitleEn})`,
                isCompleted: isDone,
                unitId: nativePlan.unitId,
                statusText: isDone ? '4단계 마스터 ✅' : '표현 학습 미완료 ⏳',
                actionText: isDone ? '표현 복습하기' : 'Lab 시작하기',
                actionTab: 'expressions'
            };
        }

        // 4. e-Book 도서관 미션 (다권 완독형 하루 2~3권 배정 완벽 지원)
        let ebookMission = { assigned: false };
        const ebookWords = wordsOnDate.filter(w => w.isEBookTask || (w.ebookPlanDate === dateStr && w.isEBookVolume));
        if (ebookWords.length > 0) {
            const allBooks = window.EBOOK_BOOKS_DATA || window.EBOOK_LIBRARY_DATA || (window.ebookEngine ? window.ebookEngine.books : []) || [];
            const bookTasks = ebookWords.map(ew => {
                const bId = ew.ebookBookId || ew.ebookId;
                const bObj = allBooks.find(b => b.id === bId);
                const done = this.isBookCompleted(bId);
                return {
                    bookId: bId,
                    title: bObj ? bObj.title : (ew.word || ew.ebookTitle || '원서 e-Book'),
                    subTitle: bObj ? bObj.subTitle : '',
                    vol: ew.ebookVol || (bObj ? bObj.vol : null),
                    isDone: done
                };
            });

            const completedCount = bookTasks.filter(b => b.isDone).length;
            const isAllDone = completedCount >= bookTasks.length;
            const firstUnread = bookTasks.find(b => !b.isDone) || bookTasks[0];

            let titleStr = '';
            let subtitleStr = '';
            if (bookTasks.length === 1) {
                titleStr = bookTasks[0].title;
                subtitleStr = bookTasks[0].subTitle || `Vol.${bookTasks[0].vol || 1} 원서`;
            } else {
                titleStr = `오늘의 원서 ${bookTasks.length}권 완독 퀘스트`;
                subtitleStr = bookTasks.map(b => b.vol ? `Vol.${b.vol}` : b.title).join(' · ');
            }

            ebookMission = {
                assigned: true,
                type: 'ebook',
                title: titleStr,
                subtitle: subtitleStr,
                bookId: firstUnread.bookId,
                totalCount: bookTasks.length,
                completedCount: completedCount,
                isCompleted: isAllDone,
                statusText: isAllDone 
                    ? `완독 완료 (${completedCount}/${bookTasks.length}권) ✅` 
                    : `진행 중 (${completedCount}/${bookTasks.length}권) ⏳`,
                actionText: isAllDone ? '원서 다시 읽기' : (bookTasks.length > 1 ? `다음 권 읽기 (Vol.${firstUnread.vol || ''})` : '바로 읽기 ➔'),
                actionTab: 'ebook'
            };
        }

        const missionsList = [vocaMission, grammarMission, nativeMission, ebookMission];
        const assignedList = missionsList.filter(m => m.assigned);
        const totalAssigned = assignedList.length;
        const completedCount = assignedList.filter(m => m.isCompleted).length;
        const completionPct = totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0;

        return {
            date: dateStr,
            isRestDay: this.isRestDay(dateStr),
            totalAssigned: totalAssigned,
            completedCount: completedCount,
            completionPercentage: completionPct,
            isAllClear: totalAssigned > 0 && completedCount === totalAssigned,
            missions: {
                voca: vocaMission,
                grammar: grammarMission,
                native: nativeMission,
                ebook: ebookMission
            }
        };
    }

    /**
     * 원어민 표현 유닛 완료 여부 확인 헬퍼
     */
    isNativeUnitCompleted(unitId) {
        if (!unitId || !this.userProfile) return false;
        const progress = this.userProfile.nativeUnitProgress || {};
        return !!(progress[unitId] && progress[unitId].completed);
    }

}

// 전역 인스턴스
window.storage = new StorageManager();
