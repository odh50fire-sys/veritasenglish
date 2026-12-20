/**
 * Veritas English - 공인어학시험 (TOEIC · TEPS · TOEFL iBT) 데이터 뱅크
 * 공통 기본 종목(Vocabulary, Listening, Reading) + TEPS(Grammar) + TOEFL/S·W(Speaking, Writing)
 */
window.CERT_EXAM_BANK = {
    toeic: {
        id: 'toeic',
        name: 'TOEIC',
        fullName: 'TOEIC (비즈니스·실무 영어)',
        badge: 'LC + RC + VOCA (+S/W)',
        tiers: [
            { score: 550, label: '550+ (중등·입문)' },
            { score: 650, label: '650+ (고등·기본)' },
            { score: 750, label: '750+ (실전 도약)' },
            { score: 850, label: '850+ (대학·취업 핵심)' },
            { score: 900, label: '900+ (고득점 완성)' },
            { score: 950, label: '950+ (만점 킬러)' }
        ],
        sections: ['vocabulary', 'listening', 'reading', 'speaking', 'writing'],
        vocabulary: [
            { q: 'The marketing team will _______ a new campaign next quarter.', options: ['launch', 'attend', 'resign', 'comply'], ans: 0, exp: 'launch a campaign = 캠페인을 개시하다(시작하다). 비즈니스 최빈출 콜로케이션입니다.' },
            { q: 'All employees must _______ with the updated safety regulations.', options: ['notify', 'comply', 'approve', 'deliver'], ans: 1, exp: 'comply with ~ = ~을 준수하다. 파트 5 전치사 with와 함께 단골 출제됩니다.' },
            { q: 'Due to high demand, the shipment may be _______ by two days.', options: ['delayed', 'promoted', 'located', 'invited'], ans: 0, exp: 'be delayed by ~ = ~만큼 지연되다.' }
        ],
        listening: [
            {
                part: 'Part 3 비즈니스 대화',
                audioText: 'Excuse me, Ms. Kim. The client from London just called to move our afternoon meeting to 4 PM. Could you update the conference room reservation?',
                q: 'What does the speaker ask Ms. Kim to do?',
                options: ['Call the client back', 'Change the room booking', 'Cancel the London trip', 'Prepare lunch'],
                ans: 1,
                exp: '마지막 문장의 "update the conference room reservation"이 정답 단서입니다.'
            },
            {
                part: 'Part 4 안내 방송',
                audioText: 'Attention, passengers on Flight 204 to Toronto. Boarding will begin in fifteen minutes at Gate 12. Please have your boarding pass ready.',
                q: 'When will boarding begin?',
                options: ['In 5 minutes', 'In 15 minutes', 'In 30 minutes', 'At 12 o’clock'],
                ans: 1,
                exp: '"Boarding will begin in fifteen minutes"에서 정확히 15분 뒤임을 확인할 수 있습니다.'
            }
        ],
        reading: [
            {
                part: 'Part 5 어법·어휘',
                passage: '[사내 공지] Please submit your expense reports _______ Friday at 5:00 PM.',
                q: '빈칸에 가장 알맞은 것은?',
                options: ['by', 'until', 'during', 'while'],
                ans: 0,
                exp: 'submit(제출하다)처럼 1회성 완료 동작의 마감 기한에는 전치사 by를 사용합니다.'
            },
            {
                part: 'Part 7 실무 이메일',
                passage: 'To: All Staff\nSubject: Office Renovation\nThe 3rd floor lobby will be closed for painting this Saturday. Staff members should use the East Entrance until Monday morning.',
                q: 'Why will the 3rd floor lobby be closed?',
                options: ['For a staff meeting', 'For painting work', 'For equipment delivery', 'For a holiday'],
                ans: 1,
                exp: '이메일 본문 첫 문장 "closed for painting"에서 페인트 작업 때문임을 알 수 있습니다.'
            }
        ],
        speaking: [
            { prompt: 'Express your opinion: Do you prefer working in a large team or a small team? Explain why in 45 seconds.', prepSec: 15, speakSec: 45, sample: 'I prefer working in a small team because communication is faster and everyone can share ideas openly.' }
        ],
        writing: [
            { prompt: 'Write a short business email (40~80 words) requesting to reschedule tomorrow’s project meeting to Friday morning.', timeSec: 300, sample: 'Dear Mr. Park, Due to an urgent client call, could we reschedule tomorrow’s project meeting to Friday at 10 AM? Thank you for your understanding.' }
        ]
    },

    teps: {
        id: 'teps',
        name: 'TEPS',
        fullName: 'TEPS (서울대 영어능력검정)',
        badge: 'VOCA + LC + GRAMMAR + RC',
        tiers: [
            { score: 250, label: '250+ (입문)' },
            { score: 327, label: '327+ (중상·졸업 기준)' },
            { score: 387, label: '387+ (특목·상위권)' },
            { score: 450, label: '450+ (고득점)' },
            { score: 500, label: '500+ (최상위)' },
            { score: 550, label: '550+ (만점권)' }
        ],
        sections: ['vocabulary', 'listening', 'grammar', 'reading'],
        vocabulary: [
            { q: 'A: Did you finish the report?\nB: Almost. I just need to _______ a few loose ends.', options: ['tie up', 'break out', 'run over', 'call off'], ans: 0, exp: 'tie up loose ends = 마무리를 짓다(남은 자잘한 일을 처리하다). TEPS Part 1 구어체 관용어 최빈출입니다.' },
            { q: 'The committee reached a _______ decision that satisfied both sides.', options: ['unanimous', 'negligible', 'erratic', 'hostile'], ans: 0, exp: 'unanimous = 만장일치의. 양측을 모두 만족시킨 합의라는 문맥에 부합합니다.' }
        ],
        listening: [
            {
                part: 'TEPS 청해 (Audio-Only)',
                audioText: 'A: Hey, are you coming to the seminar this afternoon? B: I’d love to, but I’m snowed under with lab reports.',
                q: 'What does the woman mean?',
                options: ['She will attend the seminar.', 'She is too busy with reports.', 'It is snowing outside.', 'She already finished the lab.'],
                ans: 1,
                exp: 'snowed under = 일이 산더미처럼 쌓여 매우 바쁘다라는 구어체 표현입니다.'
            }
        ],
        grammar: [
            { q: 'A: How did the presentation go?\nB: Better than I _______.', options: ['expected', 'was expecting to', 'have been expected', 'expecting'], ans: 0, exp: '구어체 비교 구문에서는 "than I expected"처럼 단순과거로 간결하게 받는 것이 자연스럽습니다.' },
            { q: 'Scarcely _______ the station when the train departed.', options: ['had I reached', 'I had reached', 'did I reached', 'I reached'], ans: 0, exp: '부정어 Scarcely가 문두에 오면 도치 어순(had + 주어 + p.p.)이 필수입니다.' }
        ],
        reading: [
            {
                part: 'TEPS 독해 (1지문 1문항 고속 논리)',
                passage: 'While early urban planners prioritized automobile speed by widening roads, contemporary research shows that wider lanes often induce more traffic rather than easing congestion. Consequently, many cities are reallocating street space to transit and pedestrians.',
                q: 'What is the main point of the passage?',
                options: ['Wider roads permanently solve traffic.', 'Cities are shifting space away from cars.', 'Automobiles are faster than transit.', 'Urban planners ignore congestion.'],
                ans: 1,
                exp: '도로 확장이 오히려 교통량을 유발하므로 대중교통·보행자 중심으로 도로 공간을 재분배하고 있다는 내용입니다.'
            }
        ]
    },

    toefl: {
        id: 'toefl',
        name: 'TOEFL iBT',
        fullName: 'TOEFL iBT (학술·유학 5대 통합)',
        badge: 'VOCA + RC + LC + SPK + WRT',
        tiers: [
            { score: 60, label: '60+ (고교·기초)' },
            { score: 75, label: '75+ (유학 기본)' },
            { score: 85, label: '85+ (교환학생)' },
            { score: 95, label: '95+ (상위권 대학)' },
            { score: 105, label: '105+ (명문대)' },
            { score: 115, label: '115+ (최상위 킬러)' }
        ],
        sections: ['vocabulary', 'reading', 'listening', 'speaking', 'writing'],
        vocabulary: [
            { q: 'In the passage, the word "ubiquitous" is closest in meaning to:', options: ['omnipresent', 'scarce', 'fragile', 'obsolete'], ans: 0, exp: 'ubiquitous = 어디에나 존재하는 = omnipresent. 토플 리딩 동의어 문제의 핵심 유형입니다.' },
            { q: 'The volcanic eruption had a "profound" impact on regional climate.', options: ['deep', 'temporary', 'minor', 'uncertain'], ans: 0, exp: 'profound = 깊은, 심오한 (deep).' }
        ],
        reading: [
            {
                part: 'Academic Reading (심리·생물학)',
                passage: 'Bioluminescence—the production and emission of light by living organisms—is remarkably widespread in marine habitats. Because sunlight scarcely penetrates below 200 meters, deep-sea creatures rely on chemical reactions involving luciferin and luciferase to attract prey, deter predators, or communicate with mates. Far from being a rare curiosity, bioluminescence represents one of the primary visual languages of the ocean.',
                q: 'According to the passage, why do deep-sea organisms rely on bioluminescence?',
                options: ['Ocean water is too warm below 200m.', 'Sunlight barely reaches deep marine zones.', 'Predators avoid chemical reactions.', 'Marine plants produce excess oxygen.'],
                ans: 1,
                exp: '"sunlight scarcely penetrates below 200 meters"가 직접적인 근거입니다.'
            }
        ],
        listening: [
            {
                part: 'Academic Lecture (천문학 강의 • 노트테이킹)',
                audioText: 'Today we are discussing exoplanets—planets orbiting stars outside our solar system. Astronomers rarely see them directly because stars are far brighter. Instead, they use the transit method: when a planet passes in front of its star, the star’s brightness dims slightly at regular intervals. By measuring that tiny dip, scientists can calculate both the planet’s size and its orbital period.',
                q: 'What does the transit method measure to detect an exoplanet?',
                options: ['Changes in starlight brightness', 'Radio waves from moons', 'Surface temperature of asteroids', 'Gravity of nearby galaxies'],
                ans: 0,
                exp: '강의의 핵심 포인트인 "star’s brightness dims slightly"를 노트테이킹으로 포착하면 바로 풀립니다.'
            }
        ],
        speaking: [
            { prompt: 'Independent Speaking: Some students prefer studying with background music, while others prefer complete silence. Which do you prefer and why?', prepSec: 15, speakSec: 45, sample: 'I prefer studying in complete silence because it helps me process complex reading passages without losing concentration.' }
        ],
        writing: [
            { prompt: 'Academic Discussion: Your professor asks whether universities should require all students to take at least one data science course. Write a clear response (60~120 words) supporting your view.', timeSec: 600, sample: 'I strongly agree that universities should require an introductory data science course. In modern academic and professional fields, interpreting evidence and basic statistics is essential regardless of one’s major.' }
        ]
    }
};
