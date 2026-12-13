/**
 * Veritas English - 부교재 전용 [보카북 & 워크북] 스튜디오 엔진 (BookStudioEngine)
 * 21개 큐레이션 부교재 + AI 맞춤 교재 전용
 * 8대 시리즈별 고유 비주얼 디자인 & 특화 학습·문제 구성 자동 합성 및 무오류 A4 인쇄
 */

(function (window) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // 9대 대분류에 대응하는 비주얼/학습 특화 테마 맵핑
  const SERIES_MAP = {
    // 1. 오리지널 마스터 보카
    'veritas-original-l1': 'original',
    'veritas-original-l2': 'original',
    'veritas-original-l3': 'original',
    'veritas-original-l4': 'original',
    'veritas-original-l5': 'original',
    'veritas-original-l6': 'original',
    'veritas-original-l7': 'original',
    'veritas-original-l8': 'original',
    'veritas-original-l9': 'original',
    'veritas-original-l10': 'original',

    // 2. 내신 대비 (중등 & 고등 & 킬러 & 숙어특강)
    'curated-m1-1': 'middle',
    'curated-m1-2': 'middle',
    'curated-m2-1': 'middle',
    'curated-m2-2': 'middle',
    'curated-m3-1': 'middle',
    'curated-m3-2': 'middle',
    'curated-h1-1': 'high',
    'curated-h1-2': 'high',
    'curated-h2-1': 'high',
    'curated-h2-2': 'high',
    'curated-killer': 'killer',
    'curated-m-idioms': 'idioms',
    'curated-csat-idioms': 'idioms',
    'curated-native-proverbs': 'idioms',

    // 3. 능률 VOCA 시리즈 (중등~수능)
    'neungryul-middle-basic': 'middle',
    'neungryul-middle-essential': 'middle',
    'neungryul2025': 'middle',
    'neungryul_etym_2025': 'middle',
    'neungryul-middle-idiom': 'middle',
    'neungryul-high-basic': 'killer',
    'neungryul-csat-essential': 'killer',
    'neungryul-csat-advanced': 'killer',

    // 4. 능률 리딩튜터 시리즈
    'junior-1': 'reading_tutor_challenger',
    'junior-2': 'reading_tutor_challenger',
    'junior-3': 'reading_tutor_challenger',
    'junior-4': 'reading_tutor_challenger',
    'challenger-1': 'reading_tutor_challenger',
    'challenger-2': 'reading_tutor_challenger',
    'challenger-3': 'reading_tutor_challenger',

    // 4-2. Reading Expert 시리즈 (1~5 & Advanced 1~2)
    'reading-expert-1': 'reading_tutor_challenger',
    'reading-expert-2': 'reading_tutor_challenger',
    'reading-expert-3': 'reading_tutor_challenger',
    'reading-expert-4': 'reading_tutor_challenger',
    'reading-expert-5': 'reading_tutor_challenger',
    'reading-expert-adv-1': 'reading_tutor_challenger',
    'reading-expert-adv-2': 'reading_tutor_challenger',

    // 4-3. 해커스 보카 전 시리즈 (중등~고등~수능~토익~텝스~토플)
    'hackers-basic': 'killer',
    'hackers-middle-essential': 'killer',
    'hackers-high-basic': 'killer',
    'hackers-csat': 'killer',
    'hackers-toeic': 'academic',
    'hackers-teps': 'academic',
    'hackers-toefl': 'academic',

    // 5. 옥스퍼드 Oxford 핵심 어휘 시리즈
    'oxford-vol1': 'oxford',
    'oxford-vol2': 'oxford',
    'oxford-vol3': 'oxford',
    'oxford-vol4': 'oxford',

    // 6. 지문 필수 학술 어휘 시리즈 (Pathways & Q:Skills)
    'pathways-1': 'pathways',
    'pathways-2': 'pathways',
    'pathways-3': 'pathways',
    'pathways-4': 'pathways',
    'qskills-intro': 'academic',
    'qskills-1': 'academic',
    'qskills-2': 'academic',
    'qskills-3': 'academic',
    'qskills-4': 'academic',
    'qskills-5': 'academic',

    // 7. 실전 여행 영어 시리즈
    'curated-travel-air': 'travel',
    'curated-travel-hotel': 'travel',
    'curated-travel-dining': 'travel',
    'curated-travel-transit': 'travel',
    'curated-travel-emerge': 'travel',

    // 8. 미국 교과서 학술 어휘 시리즈
    'curated-us-elem': 'academic',
    'curated-us-mid1': 'academic',
    'curated-us-mid2': 'academic',

    // 9. 프리미엄 어휘 특강 & 실전 미디어 마스터
    'season-netflix-slang': 'season_netflix_slang',
    'season-ted-news': 'season_ted_news',
    'season-academic-essay': 'season_academic_essay',
    'season-middle-starter': 'season_middle_starter',
    'season-toeic-rc1500': 'season_toeic_rc',
    'curated-phrasal': 'trend',
    'curated-tech': 'trend',
    'curated-emotions': 'literature',
    'curated-literature': 'literature',

    // 10. 실전 테마 마스터 시리즈 (5종 교재)
    'theme-phrasal-idioms': 'idioms',
    'theme-daily-speaking': 'trend',
    'theme-essay-writing': 'academic',
    'theme-polysemy-master': 'killer',
    'theme-confusing-pairs': 'killer'
  };

  // 교재 등록 화면(voca-book-select)과 100% 일치하는 9대 대분류 카탈로그 정의
  const MASTER_CATALOG_GROUPS = [
    {
        "id": "voca-veritas-original-optgroup",
        "label": "👑 [핵심 보카] 베리타스 오리지널 보카 시리즈 (베리타스 대표 단어장, 10종 교재)",
        "books": [
            {
                "id": "veritas-original-l1",
                "title": "[Lv.1] 베리타스 오리지널 스타터 (Starter) - 초등 기본 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l2",
                "title": "[Lv.2] 베리타스 오리지널 익스플로러 (Explorer) - 초등 심화 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l3",
                "title": "[Lv.3] 베리타스 오리지널 파이오니어 (Pioneer) - 중학교 1학년 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l4",
                "title": "[Lv.4] 베리타스 오리지널 네비게이터 (Navigator) - 중학교 2학년 1학기 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l5",
                "title": "[Lv.5] 베리타스 오리지널 챌린저 (Challenger) - 중학교 2학년 2학기 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l6",
                "title": "[Lv.6] 베리타스 오리지널 스트래티지스트 (Strategist) - 중학교 3학년 1학기 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l7",
                "title": "[Lv.7] 베리타스 오리지널 마스터 (Master) - 중학교 3학년 2학기 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l8",
                "title": "[Lv.8] 베리타스 오리지널 이노베이터 (Innovator) - 예비고 & 공통영어 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l9",
                "title": "[Lv.9] 베리타스 오리지널 리더 (Leader) - 수능 기본 & 고난도 빈출 (30일, 600단어)",
                "disabled": false
            },
            {
                "id": "veritas-original-l10",
                "title": "[Lv.10] 베리타스 오리지널 엘리트 (Elite) - 아카데믹 & SAT (30일, 600단어)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-school-exam-optgroup",
        "label": "🎓 [내신 대비] 중등&고등 내신 필수 어휘 & 서술형 특강 시리즈 (14종 교재)",
        "books": [
            {
                "id": "curated-m1-1",
                "title": "[Lv.3] 중 1-1 내신 필수 어휘 마스터 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m1-2",
                "title": "[Lv.4] 중 1-2 내신 필수 어휘 마스터 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m2-1",
                "title": "[Lv.5] 중 2-1 내신 심화 어휘 마스터 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m2-2",
                "title": "[Lv.6] 중 2-2 내신 심화 어휘 마스터 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m3-1",
                "title": "[Lv.7] 중 3-1 내신 고난도 어휘 마스터 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m3-2",
                "title": "[Lv.8] 중 3-2 내신 킬러 & 고등 연계 어휘 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-h1-1",
                "title": "[Lv.8] 고 1-1 공통영어 내신 1등급 보카 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-h1-2",
                "title": "[Lv.8] 고 1-2 공통영어 내신 1등급 보카 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-h2-1",
                "title": "[Lv.9] 고 2-1 영어Ⅰ 내신·학평 실전 보카 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-h2-2",
                "title": "[Lv.9] 고 2-2 영어Ⅱ 심화·서술형 보카 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-killer",
                "title": "[Lv.9] 수능 1등급 킬러 다의어 & 혼동 어휘 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-m-idioms",
                "title": "[Lv.5] [내신특강] 중학 교과서 빈출 필수 숙어 50 (5 DAYS, 50숙어)",
                "disabled": false
            },
            {
                "id": "curated-csat-idioms",
                "title": "[Lv.8] [수능특강] 고등 교과서 & 수능 빈출 킬러 숙어 50 (5 DAYS, 50숙어)",
                "disabled": false
            },
            {
                "id": "curated-native-proverbs",
                "title": "[Lv.9] [심화특강] 찐 원어민 관용구 & 클래식 영미 속담 50 (5 DAYS, 50표현)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-neungryul-series-optgroup",
        "label": "🔥 [중등&고등 보카] 능률VOCA 시리즈 (중등~수능 필수 어휘, 8종 교재)",
        "books": [
            {
                "id": "neungryul-middle-basic",
                "title": "[Lv.3] 능률 VOCA 중학 기본 [2025] (DAY 01~50, 1,000단어 • 예비중~중1)",
                "disabled": false
            },
            {
                "id": "neungryul-middle-essential",
                "title": "[Lv.5] 능률 VOCA 중학 필수 [2025] (DAY 01~50, 1,200단어 • 중2~3 내신)",
                "disabled": false
            },
            {
                "id": "neungryul2025",
                "title": "[Lv.7] 능률 VOCA 중등 고난도 (DAY 01~40, 1,200단어 • 중3 심화)",
                "disabled": false
            },
            {
                "id": "neungryul_etym_2025",
                "title": "[Lv.8] 능률 VOCA 어원편 중등 (DAY 01~30, 765단어 • 어원 중심)",
                "disabled": false
            },
            {
                "id": "neungryul-middle-idiom",
                "title": "[Lv.5] 능률 VOCA 중학 숙어 [2025] (DAY 01~35, 640숙어 • 고교 대비)",
                "disabled": false
            },
            {
                "id": "neungryul-high-basic",
                "title": "[Lv.8] 능률 VOCA 고등 기본 [2025] (DAY 01~40, 1,200단어 • 고교 내신)",
                "disabled": false
            },
            {
                "id": "neungryul-csat-essential",
                "title": "[Lv.9] 능률 VOCA 수능 필수 [2025] (DAY 01~60, 2,000단어 • 수능 1~2등급)",
                "disabled": false
            },
            {
                "id": "neungryul-csat-advanced",
                "title": "[Lv.9] 능률 VOCA 수능 고난도 [2025] (DAY 01~50, 2,000단어 • 킬러 빈칸추론)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-reading-tutor-optgroup",
        "label": "📚 [중등&고등 독해] 능률 리딩튜터 시리즈 (중등~수능 독해 어휘, 7종 교재)",
        "books": [
            {
                "id": "junior-1",
                "title": "[Lv.3] 리딩튜터 주니어 1 (예비중~중1 기초 독해 • 40일, 733단어)",
                "disabled": false
            },
            {
                "id": "junior-2",
                "title": "[Lv.4] 리딩튜터 주니어 2 (중1~중2 내신 독해 • 40일, 749단어)",
                "disabled": false
            },
            {
                "id": "junior-3",
                "title": "[Lv.5] 리딩튜터 주니어 3 (중2~중3 실전 독해 • 40일, 677단어)",
                "disabled": false
            },
            {
                "id": "junior-4",
                "title": "[Lv.6] 리딩튜터 주니어 4 (중3~예비고 발전 독해 • 40일, 659단어)",
                "disabled": false
            },
            {
                "id": "challenger-1",
                "title": "[Lv.7] 리딩튜터 챌린저 1 (고교 입문·내신 1등급 완성 • 40일, 750단어)",
                "disabled": false
            },
            {
                "id": "challenger-2",
                "title": "[Lv.8] 리딩튜터 챌린저 2 (고교 실전·학평 1등급 정복 • 40일, 900단어)",
                "disabled": false
            },
            {
                "id": "challenger-3",
                "title": "[Lv.9] 리딩튜터 챌린저 3 (수능 1등급 킬러·심화 독해 • 40일, 800단어)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-hackers-optgroup",
        "label": "🔥 [시중 보카] 해커스 보카 전 시리즈 (중등·고등·수능·토익·텝스·토플, 7종 교재)",
        "books": [
            {
                "id": "hackers-basic",
                "title": "[Lv.4] 해커스 보카 기초 영단어 (예비중~중등 필수 • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-middle-essential",
                "title": "[Lv.5] 해커스 보카 중학 필수 (중2~중3 내신 1등급 • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-high-basic",
                "title": "[Lv.7] 해커스 보카 고등 기본 (고1~고2 내신·학평 • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-csat",
                "title": "[Lv.9] 해커스 보카 수능 (수능 1등급 빈출·어원 • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-toeic",
                "title": "[Lv.8] 해커스 보카 토익 핵심 (비즈니스·RC/LC • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-teps",
                "title": "[Lv.10] 해커스 보카 텝스(TEPS) 고난도 (어휘·청해·독해 • 30일, 600단어)",
                "disabled": false
            },
            {
                "id": "hackers-toefl",
                "title": "[Lv.10] 해커스 보카 토플(TOEFL) 아카데믹 (초록이 핵심 • 30일, 600단어)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-reading-expert-optgroup",
        "label": "📘 [시중 독해] Reading Expert 시리즈 (1~5 & Advanced 1~2 • 7종 교재, 총 6,000단어)",
        "books": [
            {
                "id": "reading-expert-1",
                "title": "[Lv.3] Reading Expert 1 (중1~중2 기초 독해 • 15 Units, 952단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-2",
                "title": "[Lv.4] Reading Expert 2 (중2 기본 독해 • 15 Units, 956단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-3",
                "title": "[Lv.5] Reading Expert 3 (중2~중3 실전 독해 • 15 Units, 952단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-4",
                "title": "[Lv.6] Reading Expert 4 (중3 심화 독해 • 15 Units, 953단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-5",
                "title": "[Lv.7] Reading Expert 5 (중3~예비고 발전 독해 • 15 Units, 959단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-adv-1",
                "title": "[Lv.8] Advanced Reading Expert 1 (고1 내신·학평 • 16 Units, 619단어)",
                "disabled": false
            },
            {
                "id": "reading-expert-adv-2",
                "title": "[Lv.9] Advanced Reading Expert 2 (고2·수능 실전 • 16 Units, 609단어)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-oxford-core-optgroup",
        "label": "🏛️ [옥스퍼드] Oxford 핵심 어휘 시리즈 (기초~학술 어휘, 4종 교재)",
        "books": [
            {
                "id": "oxford-vol1",
                "title": "[Lv.3] Oxford 3000™: 기초·입문 (Elementary A1~A2 / 50일, 1,500어휘)",
                "disabled": false
            },
            {
                "id": "oxford-vol2",
                "title": "[Lv.5] Oxford 3000™: 중급·도약 (Intermediate B1~B2 / 50일, 1,500어휘)",
                "disabled": false
            },
            {
                "id": "oxford-vol3",
                "title": "[Lv.7] Oxford 5000™: 상급 어휘 (Upper-Int. B2 Plus / 40일, 1,000어휘)",
                "disabled": false
            },
            {
                "id": "oxford-vol4",
                "title": "[Lv.9] Oxford 5000™: 최고급 학술 (Advanced C1 / 40일, 1,000어휘)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-academic-reading-optgroup",
        "label": "🌍 [독해&작문] 지문 필수 학술 어휘 시리즈 (내셔널 지오그래픽&옥스퍼드, 10종 교재)",
        "books": [
            {
                "id": "pathways-1",
                "title": "[Lv.6] Pathways: Reading, Writing, and Critical Thinking 1 (20일, 400어휘)",
                "disabled": false
            },
            {
                "id": "pathways-2",
                "title": "[Lv.7] Pathways: Reading, Writing, and Critical Thinking 2 (20일, 400어휘)",
                "disabled": false
            },
            {
                "id": "pathways-3",
                "title": "[Lv.8] Pathways: Reading, Writing, and Critical Thinking 3 (20일, 400어휘)",
                "disabled": false
            },
            {
                "id": "pathways-4",
                "title": "[Lv.9] Pathways: Reading, Writing, and Critical Thinking 4 (20일, 400어휘)",
                "disabled": false
            },
            {
                "id": "qskills-intro",
                "title": "[Lv.5] Q: Skills for Success Intro (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            },
            {
                "id": "qskills-1",
                "title": "[Lv.6] Q: Skills for Success 1 (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            },
            {
                "id": "qskills-2",
                "title": "[Lv.7] Q: Skills for Success 2 (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            },
            {
                "id": "qskills-3",
                "title": "[Lv.8] Q: Skills for Success 3 (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            },
            {
                "id": "qskills-4",
                "title": "[Lv.9] Q: Skills for Success 4 (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            },
            {
                "id": "qskills-5",
                "title": "[Lv.10] Q: Skills for Success 5 (Reading & Writing / 추후 구현 예정)",
                "disabled": true
            }
        ]
    },
    {
        "id": "voca-travel-situation-optgroup",
        "label": "✈️ [여행 영어] 실전 시추에이션 영어 표현 (글로벌 여행 & 현지 생존 영어, 5종 교재)",
        "books": [
            {
                "id": "curated-travel-air",
                "title": "[Lv.1] 생존 여행 1: 공항 & 기내 & 입국심사 (3 DAYS, 30표현)",
                "disabled": false
            },
            {
                "id": "curated-travel-hotel",
                "title": "[Lv.2] 생존 여행 2: 호텔 & 숙소 & 체크인 (3 DAYS, 30표현)",
                "disabled": false
            },
            {
                "id": "curated-travel-dining",
                "title": "[Lv.2] 생존 여행 3: 식당 & 카페 & 주문 (3 DAYS, 30표현)",
                "disabled": false
            },
            {
                "id": "curated-travel-transit",
                "title": "[Lv.3] 생존 여행 4: 대중교통 & 길찾기 & 쇼핑 (3 DAYS, 30표현)",
                "disabled": false
            },
            {
                "id": "curated-travel-emerge",
                "title": "[Lv.4] 생존 여행 5: 병원 & 약국 & 긴급상황 (3 DAYS, 30표현)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-us-textbook-optgroup",
        "label": "🏫 [미국 교과서] 학술 어휘 시리즈 (Tier 2 Academic Voca, 3종 교재)",
        "books": [
            {
                "id": "curated-us-elem",
                "title": "[Lv.6] 미국 교과서 학술 어휘 Step 1 (Grade 4-5, 200단어 / 20일 완성)",
                "disabled": false
            },
            {
                "id": "curated-us-mid1",
                "title": "[Lv.8] 미국 교과서 학술 어휘 Step 2 (Grade 6-7, 200단어 / 20일 완성)",
                "disabled": false
            },
            {
                "id": "curated-us-mid2",
                "title": "[Lv.10] 미국 교과서 학술 어휘 Step 3 (Grade 8-9, 200단어 / 20일 완성)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-special-theme-optgroup",
        "label": "📖 [어휘 특강] 프리미엄 테마 & 실전 미디어 마스터 (분야별 어휘 특강, 8종 교재)",
        "books": [
            {
                "id": "season-netflix-slang",
                "title": "[Lv.9] 넷플릭스·미드 생존 구어체 & SNS 슬랭 500 (25일, 500어휘)",
                "disabled": false
            },
            {
                "id": "season-ted-news",
                "title": "[Lv.8] TED & 글로벌 뉴스 시사 영단어 600 (30일, 600어휘)",
                "disabled": false
            },
            {
                "id": "season-academic-essay",
                "title": "[Lv.9] 영미권 대학 강의 & 에세이 필수 학술 어휘 600 (30일, 600어휘)",
                "disabled": false
            },
            {
                "id": "season-toeic-rc1500",
                "title": "[Lv.7] 토익(TOEIC) 기출 RC 파트 5·6·7 핵심 보카 1,500 (50일, 1,500어휘)",
                "disabled": false
            },
            {
                "id": "curated-phrasal",
                "title": "[Lv.7] 원어민 실전 핵심 구동사 & 콜로케이션 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-tech",
                "title": "[Lv.10] 최신 시사 뉴스 & 테크·AI 트렌드 보카 (5 DAYS, 100단어)",
                "disabled": false
            },
            {
                "id": "curated-emotions",
                "title": "[Lv.9] 원어민 감정 · 심경 & 성격 묘사 마스터 (5 DAYS, 50단어)",
                "disabled": false
            },
            {
                "id": "curated-literature",
                "title": "[Lv.9] 영미 명작 문학 & 스토리텔링 클래식 어휘 (5 DAYS, 50단어)",
                "disabled": false
            }
        ]
    },
    {
        "id": "voca-theme-master-optgroup",
        "label": "🎯 [테마 특강] 실전 테마 마스터 시리즈 (5종 교재, 1,500어휘)",
        "books": [
            {
                "id": "theme-phrasal-idioms",
                "title": "[테마 1] 수능·내신 킬러 필수 숙어 & 구동사 300 (10 DAYS, 300단어)",
                "disabled": false
            },
            {
                "id": "theme-daily-speaking",
                "title": "[테마 2] 원어민 실전 회화 & 미드 뉘앙스 필수 표현 300 (10 DAYS, 300단어)",
                "disabled": false
            },
            {
                "id": "theme-essay-writing",
                "title": "[테마 3] 아카데믹 논리 에세이 & 서술형 영작 치트키 300 (10 DAYS, 300단어)",
                "disabled": false
            },
            {
                "id": "theme-polysemy-master",
                "title": "[테마 4] 시험 킬러 다의어 & 문맥 전환 마스터 300 (10 DAYS, 300단어)",
                "disabled": false
            },
            {
                "id": "theme-confusing-pairs",
                "title": "[테마 5] 뉘앙스 & 혼동 어휘 클리닉 300 (10 DAYS, 300단어)",
                "disabled": false
            }
        ]
    }
];

  const SERIES_INFO = {
    original: {
      name: '베리타스 오리지널 마스터 보카',
      sub: 'Lv.1 스타터부터 Lv.10 엘리트까지 총 6,000단어 30일 완성 공식 기본서',
      icon: '👑',
      accentColor: '#0f172a',
      badgeClass: 'series-theme-original'
    },
    middle: {
      name: '중등 내신 어휘 마스터',
      sub: '교과서 단원별 빈출 어휘 & 서술형 완벽 대비',
      icon: '🎓',
      accentColor: '#1e3a8a',
      badgeClass: 'series-theme-middle'
    },
    high: {
      name: '고등 내신 1등급 킬러 보카',
      sub: '2022 개정 교과서 및 기출 혼동 어휘 & 다의어 완성',
      icon: '🏛️',
      accentColor: '#1e3a8a',
      badgeClass: 'series-theme-middle'
    },
    killer: {
      name: '수능 1등급 킬러 보카',
      sub: '출제 1순위 다의어 & 혼동 어휘 정밀 분석',
      icon: '🎯',
      accentColor: '#881337',
      badgeClass: 'series-theme-killer'
    },
    trend: {
      name: '트렌드 & 실전 구어',
      sub: '테크·AI 뉴스 & 리얼 슬랭·핵심 구동사',
      icon: '⚡',
      accentColor: '#0f766e',
      badgeClass: 'series-theme-trend'
    },
    academic: {
      name: '미국 교과서 학술 어휘',
      sub: 'Tier 2 Academic Lexicon & 영영 풀이',
      icon: '🏫',
      accentColor: '#0f172a',
      badgeClass: 'series-theme-academic'
    },
    idioms: {
      name: '필수 숙어 & 관용구·속담',
      sub: '중학·고등 빈출 숙어 100 & 찐 원어민 관용구·속담',
      icon: '🧩',
      accentColor: '#047857',
      badgeClass: 'series-theme-idioms'
    },
    travel: {
      name: '글로벌 여행 서바이벌',
      sub: '공항·호텔·식당·교통 현장 직결 실전 영어',
      icon: '✈️',
      accentColor: '#0369a1',
      badgeClass: 'series-theme-travel'
    },
    literature: {
      name: '감정 묘사 & 클래식 문학',
      sub: '원어민 감정 스펙트럼 & 영미 명작 문학 어휘',
      icon: '📜',
      accentColor: '#701a75',
      badgeClass: 'series-theme-literature'
    },
    custom_ai: {
      name: 'AI 맞춤 생성 보카',
      sub: '학습자 목적 & 수준 기반 인공지능 맞춤 교재',
      icon: '✨',
      accentColor: '#4c1d95',
      badgeClass: 'series-theme-custom_ai'
    },
    season_netflix_slang: {
      name: '넷플릭스·미드 구어 & SNS 슬랭',
      sub: '미드 대본 섀도잉 & Z세대 최신 SNS 슬랭·리얼 구어체 완성',
      icon: '🍿',
      accentColor: '#b91c1c',
      badgeClass: 'series-theme-season_netflix_slang'
    },
    season_ted_news: {
      name: 'TED & 글로벌 뉴스 시사 영단어',
      sub: 'BBC·CNN 뉴스 브리핑 & TED 명강연 시사 섀도잉 리더',
      icon: '🎙️',
      accentColor: '#991b1b',
      badgeClass: 'series-theme-season_ted_news'
    },
    season_academic_essay: {
      name: '영미권 대학 강의 & 학술 에세이',
      sub: 'Tier-2/3 학술 담화 표지 & 논문 패러프레이징·논증 라이팅',
      icon: '🏛️',
      accentColor: '#1e1b4b',
      badgeClass: 'series-theme-season_academic_essay'
    },
    season_middle_starter: {
      name: '중학 첫걸음 필수 기초 영단어',
      sub: '교육부 중학 기초 1,000 & 불규칙 동사 100선 3단 변화 완전 정복',
      icon: '🌱',
      accentColor: '#047857',
      badgeClass: 'series-theme-season_middle_starter'
    },
    pathways: {
      name: '내셔널 지오그래픽 Pathways 아카데믹 리딩',
      sub: 'NGL 3rd Ed. 최신판 다큐멘터리 지문 연동 대학 교양 & 학술 에세이 마스터',
      icon: '🌍',
      accentColor: '#ca8a04',
      badgeClass: 'series-theme-pathways'
    },
    reading_tutor_challenger: {
      name: '리딩튜터 챌린저 실전 독해 보카',
      sub: 'NE능률 2025 개정 최신판 지문 연동 고교 내신 1등급 & 수능 킬러 정복',
      icon: '📖',
      accentColor: '#4338ca',
      badgeClass: 'series-theme-reading_tutor'
    },
    season_toeic_rc: {
      name: '토익(TOEIC) 기출 RC 핵심 보카',
      sub: 'Part 5·6·7 실전 빈출 어휘 & 3초 컷 빈출 연어(Collocation) 클리닉',
      icon: '💼',
      accentColor: '#0369a1',
      badgeClass: 'series-theme-season_toeic_rc'
    },
    oxford: {
      name: 'Oxford 3000™ & 5000™ Complete Series',
      sub: 'Oxford Univ. Press 공식 선정 A1~C1 필수 어휘 5,000단어 18열 완전체',
      icon: '🏛️',
      accentColor: '#3730A3',
      badgeClass: 'series-theme-oxford'
    }
  };

  const SPECIAL_MODES = {
    original: [
      { id: 'collocation', name: '🔗 핵심 콜로케이션', desc: '부교재 1: 전치사 & 연어 결합집 (Lv.3~10 전용)', minLevel: 3 },
      { id: 'writing_drill', name: '✍️ 서술형 패턴 드릴', desc: '부교재 2: 조건 영작 & 패턴 드릴 (Lv.3~10 전용)', minLevel: 3 },
      { id: 'cloze_sprint', name: '⚡ 5분 스프린트 펑크', desc: '부교재 3: 5분 빈칸 펑크 테스트북' }
    ],
    middle: [
      { id: 'writing', name: '✍️ 서술형 영작 노트', desc: '내신 서술형 조건부 문장 완성' },
      { id: 'cram', name: '⚡ 10분 파이널 시트', desc: 'A4 1장 초압축 시험직전 암기' }
    ],
    killer: [
      { id: 'matrix', name: '🎯 혼동어휘 클리닉', desc: '수능 1:1 혼동어휘 정밀 대조' },
      { id: 'cram', name: '⚡ 10분 파이널 시트', desc: 'A4 1장 초압축 수능 보카' }
    ],
    travel: [
      { id: 'pocket', name: '✈️ 포켓 회화 핸드북', desc: '현장 실전 롤플레잉 포켓북' }
    ],
    trend: [
      { id: 'script', name: '🎬 섀도잉 실전 대본집', desc: '미드·유튜브 리얼 대화문' }
    ],
    academic: [
      { id: 'academic_reader', name: '🏫 학술 영영 리더', desc: 'Tier-2 영영정의 & 미니 지문' }
    ],
    idioms: [
      { id: 'writing', name: '✍️ 통문장 영작 완성', desc: '전치사 결합형 통문장 훈련' }
    ],
    literature: [
      { id: 'reader', name: '📜 명작 소설 원문 리더', desc: '고전 명작 발췌 & 감정 스펙트럼' }
    ],
    custom_ai: [
      { id: 'writing', name: '✍️ 서술형 영작 노트', desc: '맞춤 서술형 문장 완성' },
      { id: 'cram', name: '⚡ 10분 파이널 시트', desc: 'A4 1장 초압축 파이널' }
    ],
    season_netflix_slang: [
      { id: 'script', name: '🎬 섀도잉 실전 대본집', desc: '부교재 1: 미드·유튜브 리얼 대화문 & 롤플레잉 드릴' },
      { id: 'slang_talk', name: '💬 Z세대 메신저(DM) 톡 드릴', desc: '부교재 2: SNS/문자 메시지 실전 슬랭 완성 노트' },
      { id: 'cram', name: '⚡ 10분 생존 슬랭 시트', desc: '부교재 3: A4 1장 초압축 생존 리액션 & 구어' }
    ],
    season_ted_news: [
      { id: 'ted_brief', name: '🎙️ TED 1분 시사 브리핑', desc: '부교재 1: 시사 헤드라인 & 1분 스피치 낭독 시트' },
      { id: 'cloze_sprint', name: '⚡ 5분 시사 빈칸 펑크', desc: '부교재 2: 글로벌 뉴스 필수 시사 어휘 고속 인출' },
      { id: 'writing', name: '✍️ 시사 이슈 서술형 노트', desc: '부교재 3: 뉴스 쟁점 핵심 문장 영작 완성' }
    ],
    season_academic_essay: [
      { id: 'academic_reader', name: '🏫 학술 담화 & 패러프레이징', desc: '부교재 1: 논문·원서 독해 & 동의어 치환 드릴' },
      { id: 'writing_drill', name: '✍️ 에세이 논증 패턴 드릴', desc: '부교재 2: 학술 담화 표지 & 조건 영작 노트' },
      { id: 'cloze_sprint', name: '⚡ 5분 학술 빈칸 펑크', desc: '부교재 3: 에세이 핵심 어휘 고속 인출 테스트' }
    ],
    season_middle_starter: [
      { id: 'irregular_verbs', name: '⚡ 불규칙 동사 100선 마스터', desc: '부교재 1: 원형-과거-과거분사 3단 변화 총정리 시트' },
      { id: 'writing', name: '✍️ 중학 첫걸음 영작 노트', desc: '부교재 2: 기초 어순 배열 & 기본 문장 쓰기' },
      { id: 'cram', name: '⚡ 10분 기초 보카 파이널', desc: '부교재 3: A4 1장 초압축 기초 어휘 정리' }
    ],
    pathways: [
      { id: 'passage_cloze', name: '🔭 다큐 문맥 빈칸 드릴', desc: '부교재 1: 내셔널 지오그래픽 탐사 지문 문맥 서술형 빈칸 인출' },
      { id: 'collocation_match', name: '🔗 AWL 학술 연어 클리닉', desc: '부교재 2: 대학 에세이 & 리포트 필수 Academic Collocation 훈련' },
      { id: 'cram', name: '⚡ 지문 직전 초압축 족보', desc: '부교재 3: A4 1장 10단어 초고속 복습 & 리딩 퀵 서머리' }
    ],
    reading_tutor_challenger: [
      { id: 'passage_cloze', name: '🎯 지문 문맥 빈칸 펑크', desc: '부교재 1: 지문 주제 기반 고교 내신 서술형 빈칸 인출 드릴' },
      { id: 'collocation_match', name: '⚡ 고교 빈출 연어 매칭', desc: '부교재 2: 수능 1등급 직결 필수 콜로케이션 클리닉' },
      { id: 'cram', name: '⚡ 지문 직전 초압축 족보', desc: '부교재 3: A4 1장 섹션별 표제어 초고속 복습 시트' }
    ],
    season_toeic_rc: [
      { id: 'toeic_collocation', name: '⏱️ 3초 컷 빈출 연어 클리닉', desc: '부교재 1: 파트 5 최다 빈출 전치사/명사 짝단어 족보' },
      { id: 'toeic_part5', name: '🎯 파트 5 실전 4지선다 모의', desc: '부교재 2: 토익 실전 시험지와 동일한 RC 4지선다 워크북' },
      { id: 'cram', name: '⚡ 시험장 직전 초압축 족보', desc: '부교재 3: A4 1장 토익 RC 빈출 어휘 총정리' }
    ],
    oxford: [
      { id: 'cefr_drill', name: '🎯 CEFR 레벨별 어휘 인출 드릴', desc: '특화형 1: CEFR 등급별 대표 예문 서술형 빈칸 인출' },
      { id: 'cram', name: '⚡ 시험 직전 초압축 족보', desc: '특화형 2: A4 1장 DAY별 어휘 초압축 족보' }
    ]
  };

  class BookStudioEngine {
    isIdiomOrNativeSeries() {
      const meta = this.currentBookMeta || {};
      const checkStr = [
        meta.id,
        meta.title,
        meta.category,
        meta.series,
        meta.badge
      ].filter(Boolean).join(' ').toLowerCase();

      return /idiom|phrasal|slang|proverb|native|숙어|구동사|원어민|관용구|슬랭|이어동사/.test(checkStr);
    }

    constructor() {
      this.currentBookId = null;
      this.currentMode = 'voca'; // 'voca' | 'workbook' | 'both' | 'test_sheet' | 'notes'
      this.selectedDay = 'ALL';  // 'ALL' or 'DAY 01', 'DAY 02'
      this.blindMode = 'none';   // 'none' | 'meaning' | 'word'
      this.includeAnswers = true;
      this.shuffleSeed = 0;      // 워크북 문제 섞기 시드
      this.currentBookMeta = null;
      this.groupedDays = {};

      // A4 단어 시험지(Test Sheet) 전용 상태 변수
      this.testType = 'meaning'; // 'meaning' (뜻 쓰기) | 'spelling' (철자 쓰기) | 'mixed' (50:50 혼합)
      this.testIncludeAnswers = true; // 호환 유지용 플래그
      this.testViewTab = 'test_only'; // 'test_only' (시험지만) | 'answer_only' (정답·해설지만) | 'grouped_both' (시험지 전체 -> 정답지 전체)
      this.testShuffle = false; // 문제 순서 랜덤 섞기
      this.testFirstLetterHint = false; // 철자 쓰기 시 첫 글자 힌트 제공
      this.testSeed = 1;

      // 맞춤 학습 필기 노트 시스템 상태 변수
      this.currentNoteTemplate = 'voca_recall'; // 'cornell' | 'collocation' | 'syntax' | 'writing' | 'blank_test'
      this.notePrintMode = 'content'; // 'content' (필기본 인쇄) | 'blank' (손글씨용 빈 양식 인쇄)
      this.notesStorageKey = 'veritas_book_studio_notes_v1';
    }

    /**
     * 사용 가능한 부교재 목록 반환 (능률 제외 21개 + AI 맞춤 단어장)
     */
    getAvailableBooks() {
      const list = [];
      const addedIds = new Set();

      // 1. 교재 등록(voca-book-select)의 9대 대분류 카탈로그 순서대로 모든 교재 등록
      MASTER_CATALOG_GROUPS.forEach((group, gIdx) => {
        group.books.forEach(b => {
          if (!addedIds.has(b.id)) {
            // 기본 메타 추출 (레벨, 총 Days 등)
            let level = 1;
            let totalDays = 5;
            let badge = '교재';
            const lvlMatch = b.title.match(/\[Lv\.(\d+)\]/);
            if (lvlMatch) level = parseInt(lvlMatch[1], 10);

            const dayMatch = b.title.match(/(\d+)\s*(?:일|DAYS|DAY)/i);
            if (dayMatch) totalDays = parseInt(dayMatch[1], 10);

            list.push({
              id: b.id,
              title: b.title,
              badge: badge,
              totalDays: totalDays,
              level: level,
              groupId: group.id,
              groupLabel: group.label,
              category: group.id.replace('voca-', '').replace('-optgroup', ''),
              series: SERIES_MAP[b.id] || 'middle',
              disabled: !!b.disabled,
              isOriginalCurriculum: b.id.startsWith('veritas-original-'),
              isCustom: false
            });
            addedIds.add(b.id);
          }
        });
      });

      // 2. AI 맞춤 생성 교재 동적 추가
      if (window.storage && typeof window.storage.getCustomCollections === 'function') {
        const customColls = window.storage.getCustomCollections() || [];
        customColls.forEach(c => {
          if (!addedIds.has(c.id)) {
            list.push({
              id: c.id,
              title: c.title || 'AI 맞춤 생성 교재',
              badge: c.badge || 'AI 맞춤',
              totalDays: c.totalDays || c.days || 5,
              level: c.level || 5,
              category: 'custom',
              series: 'custom_ai',
              isCustom: true
            });
            addedIds.add(c.id);
          }
        });
      }

      return list;
    }

    /**
     * 교재 데이터 로드 및 Day별 그룹화 (다양한 데이터 필드명 완벽 정규화)
     */
    loadBookData(bookId) {
      this.currentBookId = bookId;
      const books = this.getAvailableBooks();
      this.currentBookMeta = books.find(b => b.id === bookId) || books[0];
      if (!this.currentBookMeta) return false;

      let rawWords = [];

      if (this.currentBookMeta.isCustom) {
        // AI 맞춤 단어장
        if (window.storage && typeof window.storage.getCustomWords === 'function') {
          const allCustom = window.storage.getCustomWords() || [];
          rawWords = allCustom.filter(w => w.collectionId === bookId);
        }
      } else if (this.currentBookMeta.isOriginalCurriculum || (bookId && bookId.startsWith('veritas-original-'))) {
        // 베리타스 오리지널 6,000 필수 영단어
        const allOrig = window.VERITAS_ORIGINAL_WORDS_DATA || [];
        rawWords = allOrig.filter(w => w.collectionId === bookId);
      } else if (bookId === 'neungryul_etym_2025') {
        rawWords = window.NEUNGRYUL_VOCA_ETYM_2025_DATA || (window.SAMPLE_WORDS ? window.SAMPLE_WORDS.filter(w => w.collectionId === 'neungryul_etym_2025') : []);
      } else if (bookId === 'neungryul2025') {
        rawWords = window.NEUNGRYUL_VOCA_2025_DATA || (window.SAMPLE_WORDS ? window.SAMPLE_WORDS.filter(w => w.collectionId === 'neungryul2025') : []);
      } else if (bookId && bookId.startsWith('neungryul-middle-')) {
        const allNeungryulMid = window.VERITAS_NEUNGRYUL_MIDDLE_ALL_WORDS_DATA || [];
        rawWords = allNeungryulMid.filter(w => w.collectionId === bookId);
        if (rawWords.length === 0) {
          if (bookId === 'neungryul-middle-basic') rawWords = window.NEUNGRYUL_VOCA_MIDDLE_BASIC_DATA || [];
          else if (bookId === 'neungryul-middle-essential') rawWords = window.NEUNGRYUL_VOCA_MIDDLE_ESSENTIAL_DATA || [];
          else if (bookId === 'neungryul-middle-idiom') rawWords = window.NEUNGRYUL_VOCA_MIDDLE_IDIOM_DATA || [];
        }
      } else if (bookId && bookId.startsWith('neungryul-')) {
        const allNeungryulHigh = window.VERITAS_NEUNGRYUL_HIGH_WORDS_DATA || [];
        rawWords = allNeungryulHigh.filter(w => w.collectionId === bookId);
        if (rawWords.length === 0) {
          if (bookId === 'neungryul-high-basic') rawWords = window.NEUNGRYUL_VOCA_HIGH_BASIC_2025_DATA || [];
          else if (bookId === 'neungryul-csat-essential') rawWords = window.NEUNGRYUL_VOCA_SAT_ESSENTIAL_2025_DATA || [];
          else if (bookId === 'neungryul-csat-advanced') rawWords = window.NEUNGRYUL_VOCA_SAT_ADV_2025_DATA || [];
        }
      } else if (bookId && bookId.startsWith('junior-')) {
        const allJr = window.VERITAS_JUNIOR_WORDS_DATA || [];
        rawWords = allJr.filter(w => w.collectionId === bookId);
        if (rawWords.length === 0) {
          if (bookId === 'junior-1') rawWords = window.READING_TUTOR_JUNIOR_1_DATA || [];
          else if (bookId === 'junior-2') rawWords = window.READING_TUTOR_JUNIOR_2_DATA || [];
          else if (bookId === 'junior-3') rawWords = window.READING_TUTOR_JUNIOR_3_DATA || [];
          else if (bookId === 'junior-4') rawWords = window.READING_TUTOR_JUNIOR_4_DATA || [];
        }
      } else if (bookId && bookId.startsWith('challenger-')) {
        const allCh = window.VERITAS_CHALLENGER_WORDS_DATA || [];
        rawWords = allCh.filter(w => w.collectionId === bookId);
        if (rawWords.length === 0 && window.READING_TUTOR_CHALLENGER_WORDS_DATA) {
          rawWords = window.READING_TUTOR_CHALLENGER_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('hackers-')) {
        if (window.HACKERS_VOCA_WORDS_DATA) {
          rawWords = window.HACKERS_VOCA_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('reading-expert-')) {
        if (window.READING_EXPERT_WORDS_DATA) {
          rawWords = window.READING_EXPERT_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('oxford-')) {
        if (window.VERITAS_OXFORD_WORDS_DATA) {
          rawWords = window.VERITAS_OXFORD_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('pathways-')) {
        if (window.VERITAS_PATHWAYS_WORDS_DATA) {
          rawWords = window.VERITAS_PATHWAYS_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('season-')) {
        if (window.VERITAS_SEASONS_WORDS_DATA) {
          rawWords = window.VERITAS_SEASONS_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      } else if (bookId && bookId.startsWith('theme-')) {
        const allThemed = window.THEMED_VOCABULARY_WORDS_DATA || [];
        rawWords = allThemed.filter(w => w.collectionId === bookId);
      } else {
        // 내신 대비(중등 1~3, 고등 1~2, 킬러, 숙어) & 여행 & 미국 교과서 & 테크 등
        const allCurated = window.CURATED_WORDS_DATA || [];
        rawWords = allCurated.filter(w => w.collectionId === bookId);
        if (rawWords.length === 0 && window.VERITAS_OXFORD_WORDS_DATA) {
          rawWords = window.VERITAS_OXFORD_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
        if (rawWords.length === 0 && window.VERITAS_PATHWAYS_WORDS_DATA) {
          rawWords = window.VERITAS_PATHWAYS_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
        if (rawWords.length === 0 && window.VERITAS_SEASONS_WORDS_DATA) {
          rawWords = window.VERITAS_SEASONS_WORDS_DATA.filter(w => w.collectionId === bookId);
        }
      }

            // Day별 정렬 및 그룹화 (모든 키 완벽 대응)
      this.groupedDays = {};
      rawWords.forEach((w, idx) => {
        const dayKey = w.DAY || (w.day ? `DAY ${String(w.day).padStart(2, '0')}` : 'DAY 01');
        if (!this.groupedDays[dayKey]) {
          this.groupedDays[dayKey] = [];
        }

        const resolvedWord = String(
          w.영단어 || w.단어 || w.word || w.lemma || w.표제어 || w.어휘 || ''
        ).trim();

        const resolvedMeaning = String(
          w.뜻 || w.meaning || w.의미 || w.해설 || ''
        ).trim();

        const resolvedExample = String(
          w.예문 || w.example || w.sentence || w.문장 || ''
        ).trim();

        const resolvedTranslation = String(
          w.해석 || w.translation || w.예문해석 || ''
        ).trim();

        const resolvedPos = String(
          w.품사 || w.pos || ''
        ).trim();

        const resolvedNum = w.번호 || w.num || (this.groupedDays[dayKey].length + 1);

        this.groupedDays[dayKey].push({
          num: resolvedNum,
          word: resolvedWord,
          pos: resolvedPos,
          meaning: resolvedMeaning,
          example: resolvedExample,
          translation: resolvedTranslation,
          collocation: w.collocation || '',
          writingPattern: w.writingPattern || '',
          clozeHint: w.clozeHint || '',
          pronunciation: w.발음 || w.pronunciation || '',
          nuanceTip: w.nuanceTip || w.뉘앙스 || '',
          level: w.level || 1,
          badge: w.badge || '',
          chapterTitle: w.chapterTitle || w.chapter_title || '',
          sectionTheme: w.sectionTheme || w.section_theme || '',
          subunit: w.subunit || ''
        });
      });

      // 각 Day 내에서 번호순 정렬
      Object.keys(this.groupedDays).forEach(d => {
        this.groupedDays[d].sort((a, b) => a.num - b.num);
      });

      return true;
    }

    /**
     * 스튜디오 모달 열기
     */
    open(bookId = null, defaultMode = 'voca', filterDay = 'ALL') {
      const books = this.getAvailableBooks();
      if (books.length === 0) {
        alert('이용 가능한 부교재 데이터가 없습니다.');
        return;
      }

      const targetId = (bookId && String(bookId).trim()) ? String(bookId).trim() : (books.some(b => b.id === this.currentBookId) ? this.currentBookId : books[0].id);
      this.currentMode = defaultMode;
      this.selectedDay = filterDay;
      this.blindMode = 'none';
      if (defaultMode === 'test_sheet') {
        this.testViewTab = 'test_only';
      }

      this.loadBookData(targetId);
      this.renderModal();
    }

    /**
     * 나만의 취약 단어 / 오답 단어 전용 A4 시험지 & 정답지 분리 스튜디오 열기
     */
    openWeakWordsTestSheet(wordsArray, title = '나만의 취약 단어 집중 클리닉 시험지') {
      if (!Array.isArray(wordsArray) || wordsArray.length === 0) {
        alert('시험지로 생성할 취약 단어가 없습니다.');
        return;
      }

      this.currentBookId = '__WEAK_WORDS__';
      this.currentMode = 'test_sheet';
      this.selectedDay = 'ALL';
      this.blindMode = 'none';
      this.testViewTab = 'test_only';
      this.currentBookMeta = {
        id: '__WEAK_WORDS__',
        title: title,
        badge: '취약 클리닉',
        totalDays: Math.ceil(wordsArray.length / 30),
        level: 5,
        category: 'weak_clinic',
        series: 'killer',
        isVirtual: true
      };

      this.groupedDays = {};
      const chunkSize = 30;
      for (let i = 0; i < wordsArray.length; i += chunkSize) {
        const setNum = Math.floor(i / chunkSize) + 1;
        const setKey = `SET ${String(setNum).padStart(2, '0')}`;
        const slice = wordsArray.slice(i, i + chunkSize);
        this.groupedDays[setKey] = slice.map((w, idx) => ({
          num: i + idx + 1,
          word: String(w.word || w.단어 || w.영단어 || '').trim(),
          pos: String(w.partOfSpeech || w.pos || w.품사 || '').trim(),
          meaning: String(w.meaning || w.뜻 || '').trim(),
          example: String(w.example || w.예문 || '').trim(),
          translation: String(w.exampleMeaning || w.translation || w.해석 || w.예문해석 || '').trim(),
          wrongCount: w.wrongCount || 0,
          pronunciation: w.pronunciation || w.발음 || '',
          nuanceTip: w.nuanceTip || w.note || ''
        })).filter(item => item.word);
      }

      this.renderModal();
    }

    /**
     * 모달 렌더링
     */
    renderModal() {
      let modal = document.getElementById('book-studio-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'book-studio-modal';
        document.body.appendChild(modal);
      }

      modal.className = 'fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col overflow-hidden';

      const meta = this.currentBookMeta || {};
      const seriesKey = meta.series || 'middle';
      const seriesInfo = SERIES_INFO[seriesKey] || SERIES_INFO.middle;
      const days = Object.keys(this.groupedDays);

      modal.innerHTML = `
        <!-- 상단 고정 제어 툴바 (인쇄 시 완전 숨김) -->
        <div class="studio-toolbar no-print bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg shrink-0">
          <div class="flex items-center gap-3">
            <span class="text-2xl">${seriesInfo.icon}</span>
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                  ${seriesInfo.name}
                </span>
                <span class="text-xs text-slate-400 hidden sm:inline">Veritas 부교재 출판 스튜디오</span>
              </div>
              <h2 class="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>${meta.title}</span>
              </h2>
            </div>
          </div>

          <!-- 컨트롤러 버튼 그룹 -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- 교재 변경 드롭다운 -->
            <select id="studio-book-select" class="bg-slate-800 text-white text-xs rounded-lg px-2.5 py-1.5 border border-slate-700 outline-none cursor-pointer max-w-[160px] sm:max-w-[210px] truncate" onchange="window.bookStudioEngine.onBookChange(this.value)">
              ${this.renderBookOptionsHtml()}
            </select>

            <!-- 단원 선택 (전체 vs 특정 Day) -->
            <select id="studio-day-select" class="bg-slate-800 text-amber-300 font-semibold text-xs rounded-lg px-2.5 py-1.5 border border-slate-700 outline-none cursor-pointer" onchange="window.bookStudioEngine.onDayChange(this.value)">
              <option value="ALL" ${this.selectedDay === 'ALL' ? 'selected' : ''}>전체 단원 (${days.length} Days)</option>
              ${days.map(d => `<option value="${d}" ${this.selectedDay === d ? 'selected' : ''}>${d} (${this.groupedDays[d].length}단어)</option>`).join('')}
            </select>

            <!-- 모드 전환 (기본 2종 + 특화 스페셜 부교재 동적 확장) -->
            <div class="inline-flex flex-wrap items-center rounded-lg bg-slate-800 p-0.5 border border-slate-700 text-xs font-semibold gap-0.5">
              <button onclick="window.bookStudioEngine.setMode('voca')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === 'voca' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}">
                📖 보카북
              </button>
              <button onclick="window.bookStudioEngine.setMode('workbook')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === 'workbook' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}">
                📝 워크북
              </button>
              <button onclick="window.bookStudioEngine.setMode('both')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === 'both' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'}">
                📚 합본
              </button>
              <button onclick="window.bookStudioEngine.setMode('test_sheet')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === 'test_sheet' ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'text-indigo-300 hover:text-white'}">
                📑 A4 시험지
              </button>
              <button onclick="window.bookStudioEngine.setMode('notes')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === 'notes' ? 'bg-amber-400 text-slate-950 font-bold shadow-xs' : 'text-amber-300 hover:text-white'}">
                ✍️ 맞춤 필기노트
              </button>
              ${this.renderSpecialModeButtons(seriesKey)}
            </div>

            <!-- 셀프 테스트 (블라인드 가리기) 토글 -->
            <select id="studio-blind-select" class="bg-slate-800 text-slate-200 text-xs rounded-lg px-2 py-1.5 border border-slate-700 outline-none cursor-pointer" onchange="window.bookStudioEngine.onBlindChange(this.value)">
              <option value="none" ${this.blindMode === 'none' ? 'selected' : ''}>👀 정상 보기</option>
              <option value="meaning" ${this.blindMode === 'meaning' ? 'selected' : ''}>🙈 뜻 가리기 (테스트)</option>
              <option value="word" ${this.blindMode === 'word' ? 'selected' : ''}>🤐 단어 가리기 (영작)</option>
            </select>

            <!-- 문제 새로 섞기 (워크북/합본 모드) -->
            ${this.currentMode !== 'voca' ? `
            <button onclick="window.bookStudioEngine.reshuffle()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 cursor-pointer" title="단어 배분과 문제 순서를 새로 섞습니다 (정답지도 함께 바뀜)">
              🔀 문제 새로 섞기
            </button>` : ''}

            <!-- 인쇄 버튼 -->
            ${this.currentMode === 'test_sheet' ? `
            <div class="inline-flex items-center gap-1.5">
              <button type="button" onclick="window.bookStudioEngine.printTestSheetOnly()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-transform active:scale-95 cursor-pointer" title="시험지 시트만 별도 파일로 A4 인쇄 또는 PDF 저장">
                <i data-lucide="file-text" class="w-4 h-4"></i>
                <span>시험지 인쇄 (PDF)</span>
              </button>
              <button type="button" onclick="window.bookStudioEngine.printAnswerSheetOnly()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-transform active:scale-95 cursor-pointer" title="정답·해설지 시트만 별도 파일로 A4 인쇄 또는 PDF 저장">
                <i data-lucide="file-check" class="w-4 h-4"></i>
                <span>정답·해설지 인쇄 (PDF)</span>
              </button>
            </div>
            ` : `
            <button onclick="window.bookStudioEngine.print()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-transform active:scale-95 cursor-pointer" title="A4 고품질 인쇄 또는 PDF 저장">
              <i data-lucide="printer" class="w-4 h-4"></i>
              <span>A4 인쇄 (PDF)</span>
            </button>
            `}

            <!-- 닫기 버튼 -->
            <button onclick="window.bookStudioEngine.close()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer" title="창 닫기">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>
        </div>

        ${this.currentMode === 'test_sheet' ? `
        <!-- A4 시험지 전용 서브 툴바 (인쇄 시 숨김) -->
        <div class="no-print bg-slate-950 border-b border-slate-800 px-4 sm:px-6 py-2.5 flex flex-col gap-2 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-serif font-bold text-slate-400 mr-1 flex items-center gap-1">
                <i data-lucide="file-question" class="w-3.5 h-3.5 text-indigo-400"></i> 시험 유형:
              </span>
              <button type="button" onclick="window.bookStudioEngine.setTestType('meaning')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testType === 'meaning' ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
                📝 뜻 쓰기 (영단어 제시)
              </button>
              <button type="button" onclick="window.bookStudioEngine.setTestType('spelling')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testType === 'spelling' ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
                ✍️ 철자 쓰기 (한국어 뜻 제시)
              </button>
              <button type="button" onclick="window.bookStudioEngine.setTestType('mixed')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testType === 'mixed' ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
                🔀 50:50 혼합 테스트
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              ${this.testType !== 'meaning' ? `
              <button type="button" onclick="window.bookStudioEngine.toggleTestFirstLetterHint()" class="px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${this.testFirstLetterHint ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}" title="스펠링 첫 글자를 힌트로 제공합니다">
                <i data-lucide="${this.testFirstLetterHint ? 'check-square' : 'square'}" class="w-3.5 h-3.5"></i>
                <span>💡 첫 글자 힌트</span>
              </button>` : ''}

              <button type="button" onclick="window.bookStudioEngine.toggleTestShuffle()" class="px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${this.testShuffle ? 'bg-purple-600 text-white border-purple-500 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}" title="단어 출제 순서를 무작위로 섞습니다 (시험지와 정답지 시드 자동 일치)">
                <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
                <span>🔀 무작위 셔플</span>
              </button>
            </div>
          </div>

          <!-- 시험지 / 정답지 분리 보기 및 개별 파일 저장 바 -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[11px] font-serif font-bold text-slate-400 mr-1 flex items-center gap-1">
                <i data-lucide="layers" class="w-3.5 h-3.5 text-emerald-400"></i> 문서 전환:
              </span>
              <button type="button" onclick="window.bookStudioEngine.setTestViewTab('test_only')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testViewTab === 'test_only' ? 'bg-indigo-500 text-white border-indigo-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
                📄 시험지만 보기
              </button>
              <button type="button" onclick="window.bookStudioEngine.setTestViewTab('answer_only')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testViewTab === 'answer_only' ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
                ✅ 정답·해설지만 보기
              </button>
              <button type="button" onclick="window.bookStudioEngine.setTestViewTab('grouped_both')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.testViewTab === 'grouped_both' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}" title="시험지 전체를 먼저 모으고, 뒤에 정답지 전체를 묶어 봅니다">
                📚 합본 (시험지 전체 → 정답지 전체)
              </button>
            </div>

            <div class="flex items-center gap-2 text-[11px] text-slate-400">
              <span>💡 시험지·정답지가 각각 별도 PDF 파일명으로 분리 저장됩니다.</span>
            </div>
          </div>
        </div>
        ` : ''}

        ${this.currentMode === 'notes' ? `
        <!-- 노트 전용 서브 툴바 (인쇄 시 숨김) -->
        <div class="no-print bg-slate-950 border-b border-slate-800 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-serif font-bold text-slate-400 mr-1 flex items-center gap-1">
              <i data-lucide="notebook-pen" class="w-3.5 h-3.5 text-amber-400"></i> 공통 학습 공책:
            </span>
            <button type="button" onclick="window.bookStudioEngine.setNoteTemplate('voca_recall')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.currentNoteTemplate === 'voca_recall' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
              🗂️ 3단 보카 인출 노트
            </button>
            <button type="button" onclick="window.bookStudioEngine.setNoteTemplate('cornell_syntax')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.currentNoteTemplate === 'cornell_syntax' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
              📐 코넬 구문·문법 노트
            </button>
            <button type="button" onclick="window.bookStudioEngine.setNoteTemplate('voca_clinic')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.currentNoteTemplate === 'voca_clinic' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
              🔍 어휘 확장·오답 클리닉
            </button>
            <button type="button" onclick="window.bookStudioEngine.setNoteTemplate('general_ruled')" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${this.currentNoteTemplate === 'general_ruled' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
              📝 빈 4선 영어공책
            </button>
          </div>

          <div class="flex items-center gap-2">
            <!-- 단어 자동 채우기 버튼 -->
            <button type="button" onclick="window.bookStudioEngine.autoPopulateNoteWords()" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs" title="현재 DAY 단어 데이터를 필기 양식에 자동으로 채웁니다">
              <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
              <span>💡 DAY 단어 자동 채우기</span>
            </button>

            <!-- 손글씨 빈 양식 인쇄 모드 토글 -->
            <button type="button" onclick="window.bookStudioEngine.toggleNotePrintMode()" class="px-2.5 py-1 rounded-lg border font-bold flex items-center gap-1 transition-all cursor-pointer ${this.notePrintMode === 'blank' ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-xs' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}" title="필기 내용 대신 손글씨용 빈 양식(괘선/모눈)으로 인쇄">
              <i data-lucide="${this.notePrintMode === 'blank' ? 'check-square' : 'square'}" class="w-3.5 h-3.5"></i>
              <span>${this.notePrintMode === 'blank' ? '📄 손글씨 빈 양식 (선택됨)' : '📄 손글씨 빈 양식으로 인쇄'}</span>
            </button>

            <!-- 필기 초기화 버튼 -->
            <button type="button" onclick="window.bookStudioEngine.clearCurrentDayNote()" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-red-400 border border-slate-700 transition-colors cursor-pointer" title="현재 DAY의 필기 내용을 초기화합니다">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
        ` : ''}

        <!-- 메인 프리뷰 영역 (A4 용지 렌더링) -->
        <div id="studio-scroll-area" class="studio-paper-preview flex-1 overflow-y-auto ${seriesInfo.badgeClass} ${this.blindMode === 'meaning' ? 'blind-meanings' : (this.blindMode === 'word' ? 'blind-words' : '')}">
          <div id="studio-paper-container" class="w-full max-w-[210mm] mx-auto">
            ${this.buildPreviewHtml()}
          </div>
        </div>
      `;

      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    /**
     * 교재 선택 드롭다운 옵션 HTML 생성
     */
    renderBookOptionsHtml() {
      const books = this.getAvailableBooks();
      let html = '';

      // 0. 현재 열린 세션이 취약 단어 전용 가상 시험지인 경우 최상단 표시
      if (this.currentBookId === '__WEAK_WORDS__' && this.currentBookMeta) {
        html += `<optgroup label="🎯 나만의 취약 단어 집중 클리닉">`;
        html += `<option value="__WEAK_WORDS__" selected>${escapeHtml(this.currentBookMeta.title)}</option>`;
        html += `</optgroup>`;
      }

      // 1. AI 맞춤 생성 교재 (있을 경우 최상단)
      const customBooks = books.filter(b => b.isCustom);
      if (customBooks.length > 0) {
        html += `<optgroup label="🎨 나만의 AI 맞춤 생성 단어장">`;
        customBooks.forEach(b => {
          html += `<option value="${b.id}" ${b.id === this.currentBookId ? 'selected' : ''}>${escapeHtml(b.title)}</option>`;
        });
        html += `</optgroup>`;
      }

      // 2. 9대 대분류 카탈로그 순서 그대로 출력
      MASTER_CATALOG_GROUPS.forEach(group => {
        const groupBooks = books.filter(b => !b.isCustom && b.groupId === group.id);
        if (groupBooks.length > 0) {
          html += `<optgroup label="${escapeHtml(group.label)}">`;
          groupBooks.forEach(b => {
            const disAttr = b.disabled ? ' disabled' : '';
            html += `<option value="${b.id}" ${b.id === this.currentBookId ? 'selected' : ''}${disAttr}>${escapeHtml(b.title)}</option>`;
          });
          html += `</optgroup>`;
        }
      });

      return html;
    }

        onBookChange(bookId) {
      this.selectedDay = 'ALL';
      this.loadBookData(bookId);
      const bookLvl = (this.currentBookMeta && this.currentBookMeta.level) || 1;
      if (bookLvl < 3 && (this.currentMode === 'collocation' || this.currentMode === 'writing_drill')) {
        this.currentMode = 'voca';
      }
      this.renderModal();
    }

    onDayChange(dayVal) {
      this.selectedDay = dayVal;
      this.refreshPaper();
    }

    setMode(mode) {
      this.currentMode = mode;
      this.renderModal();
    }

    setTestType(type) {
      this.testType = type;
      this.renderModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    setTestViewTab(tab) {
      this.testViewTab = tab;
      this.testIncludeAnswers = (tab !== 'test_only');
      this.renderModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    toggleTestIncludeAnswers() {
      this.testIncludeAnswers = !this.testIncludeAnswers;
      this.testViewTab = this.testIncludeAnswers ? 'grouped_both' : 'test_only';
      this.renderModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    toggleTestShuffle() {
      this.testShuffle = !this.testShuffle;
      if (this.testShuffle) {
        this.testSeed = (this.testSeed || 1) + 1;
      }
      this.renderModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    toggleTestFirstLetterHint() {
      this.testFirstLetterHint = !this.testFirstLetterHint;
      this.renderModal();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    onBlindChange(val) {
      this.blindMode = val;
      const scrollArea = document.getElementById('studio-scroll-area');
      if (scrollArea) {
        scrollArea.classList.remove('blind-meanings', 'blind-words');
        if (val === 'meaning') scrollArea.classList.add('blind-meanings');
        if (val === 'word') scrollArea.classList.add('blind-words');
      }
    }

    refreshPaper() {
      const container = document.getElementById('studio-paper-container');
      if (container) {
        container.innerHTML = this.buildPreviewHtml();
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
      }
    }

    /**
     * 파일명 안전 문자열 생성 (PDF 저장 시 자동 파일명 제안용)
     */
    buildSafePrintTitle(suffix) {
      const bookTitle = (this.currentBookMeta && this.currentBookMeta.title) ? this.currentBookMeta.title : '베리타스_단어장';
      const dayLabel = this.selectedDay === 'ALL' ? '전체' : this.selectedDay;
      const raw = `${bookTitle}_${dayLabel}_${suffix}`;
      return raw.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_').slice(0, 90);
    }

    /**
     * 브라우저 인쇄 모드 전용 클래스 부착 후 print 실행
     */
    print(options = {}) {
      const { extraClass = '', customTitle = null, restoreViewTab = null } = options;
      const prevTitle = document.title;
      if (customTitle) {
        document.title = customTitle;
      }

      document.body.classList.add('is-printing-book-studio');
      if (extraClass) {
        document.body.classList.add(extraClass);
      }

      let cleanedUp = false;
      const cleanup = () => {
        if (cleanedUp) return;
        cleanedUp = true;
        document.body.classList.remove('is-printing-book-studio', 'print-only-test-sheets', 'print-only-answer-sheets');
        if (customTitle) {
          document.title = prevTitle;
        }
        if (restoreViewTab !== null && this.testViewTab !== restoreViewTab) {
          this.testViewTab = restoreViewTab;
          this.refreshPaper();
        }
        window.removeEventListener('afterprint', cleanup);
      };

      window.addEventListener('afterprint', cleanup);
      setTimeout(() => {
        window.print();
        setTimeout(cleanup, 800);
      }, 120);
    }

    /**
     * A4 단어 시험지만 별도 파일(PDF)로 인쇄/저장
     */
    printTestSheetOnly() {
      const prevTab = this.testViewTab;
      if (this.currentMode !== 'test_sheet') {
        this.currentMode = 'test_sheet';
      }
      this.testViewTab = 'test_only';
      this.refreshPaper();
      const customTitle = this.buildSafePrintTitle('단어시험지');
      this.print({
        extraClass: 'print-only-test-sheets',
        customTitle,
        restoreViewTab: prevTab
      });
    }

    /**
     * A4 단어 정답·해설지만 별도 파일(PDF)로 인쇄/저장
     */
    printAnswerSheetOnly() {
      const prevTab = this.testViewTab;
      if (this.currentMode !== 'test_sheet') {
        this.currentMode = 'test_sheet';
      }
      this.testViewTab = 'answer_only';
      this.refreshPaper();
      const customTitle = this.buildSafePrintTitle('정답및해설지');
      this.print({
        extraClass: 'print-only-answer-sheets',
        customTitle,
        restoreViewTab: prevTab
      });
    }

    close() {
      const modal = document.getElementById('book-studio-modal');
      if (modal) {
        modal.remove();
      }
      document.body.classList.remove('is-printing-book-studio', 'print-only-test-sheets', 'print-only-answer-sheets');
    }

    // =========================================================================
    // 문서 렌더링 로직 (표지, 목차, 보카북, 워크북, 정답지)
    // =========================================================================


    renderSpecialModeButtons(seriesKey) {
      const rawModes = SPECIAL_MODES[seriesKey] || [];
      const bookLvl = (this.currentBookMeta && this.currentBookMeta.level) || 1;
      const modes = rawModes.filter(m => !m.minLevel || bookLvl >= m.minLevel);
      if (!modes.length) return '';
      return modes.map(m => `
        <button onclick="window.bookStudioEngine.setMode('${m.id}')" class="px-2.5 py-1 rounded-md transition-colors ${this.currentMode === m.id ? 'bg-amber-600 text-white font-bold shadow-xs' : 'text-amber-300 hover:text-white'}" title="${m.desc}">
          ${m.name}
        </button>
      `).join('');
    }

    buildPreviewHtml() {
      const meta = this.currentBookMeta;
      const days = this.selectedDay === 'ALL' ? Object.keys(this.groupedDays) : [this.selectedDay];
      let html = '';

      // [맞춤 학습 필기 노트 모드 처리]
      if (this.currentMode === 'notes') {
        let notesHtml = '';
        days.forEach(dayKey => {
          const words = this.groupedDays[dayKey] || [];
          if (words.length > 0) {
            notesHtml += this.renderStudyNoteSheet(dayKey, words, this.currentNoteTemplate || 'voca_recall');
          }
        });
        return notesHtml;
      }

      // [A4 단어 시험지 모드 처리 - 시험지/정답지 완전 분리 및 그룹화]
      if (this.currentMode === 'test_sheet') {
        const preparedDays = [];
        days.forEach(dayKey => {
          const words = this.groupedDays[dayKey] || [];
          if (words.length > 0) {
            preparedDays.push({
              dayKey,
              prepared: this.prepareTestSheetWords(dayKey, words)
            });
          }
        });

        let testHtml = '';
        const viewTab = this.testViewTab || 'test_only';

        if (viewTab === 'test_only') {
          preparedDays.forEach(({ dayKey, prepared }) => {
            testHtml += this.renderVocaTestQuestionSheet(dayKey, prepared);
          });
        } else if (viewTab === 'answer_only') {
          preparedDays.forEach(({ dayKey, prepared }) => {
            testHtml += this.renderVocaTestAnswerSheet(dayKey, prepared);
          });
        } else {
          // grouped_both: 시험지 전체 먼저 -> 정답·해설지 전체 뒤에 (절대 교차 출력하지 않음)
          preparedDays.forEach(({ dayKey, prepared }) => {
            testHtml += this.renderVocaTestQuestionSheet(dayKey, prepared);
          });
          preparedDays.forEach(({ dayKey, prepared }) => {
            testHtml += this.renderVocaTestAnswerSheet(dayKey, prepared);
          });
        }

        return testHtml;
      }

      // [스페셜 부교재 모드 처리]
      if (this.currentMode === 'cram') {
        const seriesKey = this.currentBookMeta ? this.currentBookMeta.series : '';
        if (seriesKey === 'pathways' || seriesKey === 'reading_tutor_challenger' || seriesKey === 'oxford') {
          let cramHtml = '';
          days.forEach(dayKey => {
            const words = this.groupedDays[dayKey] || [];
            if (words.length > 0) {
              cramHtml += this.renderPathwaysCramSheet(dayKey, words, seriesKey);
            }
          });
          return cramHtml;
        }
        return this.renderCramSheet(days);
      }

      if (this.currentMode === 'passage_cloze') {
        let clozeHtml = '';
        days.forEach(dayKey => {
          const words = this.groupedDays[dayKey] || [];
          if (words.length > 0) {
            clozeHtml += this.renderPassageClozeSheet(dayKey, words);
          }
        });
        return clozeHtml;
      }

      if (this.currentMode === 'cefr_drill') {
        let cefrHtml = '';
        days.forEach(dayKey => {
          const words = this.groupedDays[dayKey] || [];
          if (words.length > 0) {
            cefrHtml += this.renderCefrDrillSheet(dayKey, words);
          }
        });
        return cefrHtml;
      }

      if (this.currentMode === 'collocation_match') {
        let collocHtml = '';
        days.forEach(dayKey => {
          const words = this.groupedDays[dayKey] || [];
          if (words.length > 0) {
            collocHtml += this.renderCollocationMatchSheet(dayKey, words);
          }
        });
        return collocHtml;
      }

      // 1. 전체 인쇄 모드일 경우: 표지(Cover) + 목차(TOC) 포함
      if (this.selectedDay === 'ALL') {
        html += this.renderCoverSheet();
        html += this.renderTOCSheet();
      }

      // 2. Day별 시트 렌더링
      days.forEach(dayKey => {
        const words = this.groupedDays[dayKey] || [];
        if (words.length === 0) return;

        if (this.currentMode === 'voca' || this.currentMode === 'both') {
          html += this.renderVocaDaySheet(dayKey, words);
        }
        if (this.currentMode === 'workbook' || this.currentMode === 'both') {
          html += this.renderWorkbookDaySheet(dayKey, words);
        }
        if (this.currentMode === 'writing') {
          html += this.renderWritingNoteSheet(dayKey, words);
        }
        if (this.currentMode === 'pocket') {
          html += this.renderPocketTravelSheet(dayKey, words);
        }
        if (this.currentMode === 'script') {
          html += this.renderShadowingScriptSheet(dayKey, words);
        }
        if (this.currentMode === 'academic_reader') {
          html += this.renderAcademicReaderSheet(dayKey, words);
        }
        if (this.currentMode === 'matrix') {
          html += this.renderMatrixSheet(dayKey, words);
        }
        if (this.currentMode === 'reader') {
          html += this.renderLiteratureReaderSheet(dayKey, words);
        }
        if (this.currentMode === 'collocation') {
          html += this.renderOriginalCollocationSheet(dayKey, words);
        }
        if (this.currentMode === 'writing_drill') {
          html += this.renderOriginalWritingDrillSheet(dayKey, words);
        }
        if (this.currentMode === 'cloze_sprint') {
          html += this.renderOriginalClozeSprintSheet(dayKey, words);
        }
        if (this.currentMode === 'slang_talk') {
          html += this.renderSlangChatSheet(dayKey, words);
        }
        if (this.currentMode === 'ted_brief') {
          html += this.renderTedBriefSheet(dayKey, words);
        }
        if (this.currentMode === 'irregular_verbs') {
          html += this.renderIrregularVerbsSheet(dayKey, words);
        }
        if (this.currentMode === 'toeic_collocation') {
          html += this.renderToeicCollocationSheet(dayKey, words);
        }
        if (this.currentMode === 'toeic_part5') {
          html += this.renderToeicPart5Sheet(dayKey, words);
        }
        if (this.currentMode === 'passage_cloze') {
          html += this.renderPassageClozeSheet(dayKey, words);
        }
        if (this.currentMode === 'collocation_match') {
          html += this.renderCollocationMatchSheet(dayKey, words);
        }
      });

      // 3. 빠른 정답지 (워크북/합본/서술형 모드 지원)
      if ((this.currentMode === 'workbook' || this.currentMode === 'both') && this.includeAnswers) {
        html += this.renderAnswerKeySheet(days);
      }

      return html;
    }

    /**
     * 교재 표지 (Cover Page)
     */
    
    /**
     * A4 단어 시험지 / 정답지 공용 데이터 정규화 및 시드 기반 셔플 헬퍼
     * (시험지와 정답지가 항상 동일한 문항 순서와 출제 유형을 100% 일치시킴)
     */
    prepareTestSheetWords(dayKey, words) {
      let testWords = (words || []).map((w, i) => ({
        ...w,
        origIndex: i + 1,
        word: String(w.word || w.단어 || w.영단어 || '').trim(),
        meaning: String(w.meaning || w.뜻 || '').trim(),
        pos: String(w.pos || w.partOfSpeech || w.품사 || '').trim(),
        example: String(w.example || w.예문 || '').trim(),
        exampleMeaning: String(w.exampleMeaning || w.translation || w.해석 || w.예문해석 || '').trim()
      })).filter(w => w.word);

      // 셔플 활성화 시 시드 기반 결정적(Deterministic) 셔플
      if (this.testShuffle) {
        let seed = (this.testSeed || 1) * 31 + dayKey.charCodeAt(dayKey.length - 1);
        for (let i = testWords.length - 1; i > 0; i--) {
          seed = (seed * 9301 + 49297) % 233280;
          const rnd = seed / 233280.0;
          const j = Math.floor(rnd * (i + 1));
          [testWords[i], testWords[j]] = [testWords[j], testWords[i]];
        }
      }

      // 각 문항별 출제 유형 확정
      testWords = testWords.map((item, idx) => {
        const qNum = idx + 1;
        let qMode = this.testType;
        if (qMode === 'mixed') {
          qMode = (qNum % 2 === 1) ? 'meaning' : 'spelling';
        }
        return { ...item, qNum, qMode };
      });

      const pointPerItem = testWords.length > 0 ? (100 / testWords.length).toFixed(1).replace(/\.0$/, '') : '0';
      const mid = Math.ceil(testWords.length / 2);

      return {
        testWords,
        col1: testWords.slice(0, mid),
        col2: testWords.slice(mid),
        mid,
        pointPerItem
      };
    }

    /**
     * 원클릭 A4 단어 시험지(학생 응시용) 단독 렌더러
     */
    renderVocaTestQuestionSheet(dayKey, prepared) {
      const meta = this.currentBookMeta || {};
      const { testWords, col1, col2, pointPerItem } = prepared;
      if (!testWords || testWords.length === 0) return '';

      let typeDesc = "영단어를 보고 알맞은 한국어 뜻을 바르게 쓰시오.";
      if (this.testType === 'spelling') {
        typeDesc = "제시된 우리말 뜻과 품사를 보고 알맞은 영단어(철자)를 바르게 쓰시오.";
      } else if (this.testType === 'mixed') {
        typeDesc = "문항별 조건(영단어 제시 시 '뜻 쓰기', 우리말 제시 시 '영단어 쓰기')에 맞추어 답을 완성하시오.";
      }

      const renderQuestionItem = (item) => {
        const mode = item.qMode;
        let promptHtml = '';
        let answerAreaHtml = '';
        const posText = item.pos ? `<span class="text-[10px] text-slate-500 font-mono">(${escapeHtml(item.pos)})</span>` : '';

        if (mode === 'meaning') {
          promptHtml = `
            <div class="flex items-baseline gap-1.5 flex-1 min-w-0">
              <span class="font-bold font-serif text-[13px] text-slate-900 tracking-wide">${escapeHtml(item.word)}</span>
              ${posText}
            </div>
          `;
          answerAreaHtml = `
            <div class="flex items-center gap-1.5 mt-1 text-xs text-slate-400">
              <span class="font-bold text-[11px] text-slate-500 shrink-0">뜻:</span>
              <div class="flex-1 border-b-2 border-slate-300 min-h-[20px] pb-0.5"></div>
            </div>
          `;
        } else {
          promptHtml = `
            <div class="flex items-baseline gap-1.5 flex-1 min-w-0">
              <span class="font-medium text-[12px] text-slate-800">${escapeHtml(item.meaning)}</span>
              ${posText}
            </div>
          `;
          if (this.testFirstLetterHint && item.word.length > 0) {
            const firstLetter = item.word.charAt(0);
            answerAreaHtml = `
              <div class="flex items-center gap-1.5 mt-1 text-xs">
                <span class="font-bold text-[11px] text-slate-500 shrink-0">철자:</span>
                <span class="font-mono font-black text-indigo-700 text-xs">${escapeHtml(firstLetter)}</span>
                <div class="flex-1 border-b-2 border-slate-300 min-h-[20px] pb-0.5"></div>
              </div>
            `;
          } else {
            answerAreaHtml = `
              <div class="flex items-center gap-1.5 mt-1 text-xs text-slate-400">
                <span class="font-bold text-[11px] text-slate-500 shrink-0">철자:</span>
                <div class="flex-1 border-b-2 border-slate-300 min-h-[20px] pb-0.5"></div>
              </div>
            `;
          }
        }

        return `
          <div class="studio-test-qitem flex items-start gap-2 py-1.5 px-2 rounded border border-slate-100 bg-white hover:bg-slate-50/50 min-h-[46px] box-border">
            <span class="font-mono font-black text-xs text-slate-400 w-5 text-right shrink-0">${String(item.qNum).padStart(2, '0')}</span>
            <div class="flex-1 min-w-0">
              ${promptHtml}
              ${answerAreaHtml}
            </div>
          </div>
        `;
      };

      return `
        <div class="studio-a4-sheet studio-test-sheet flex flex-col justify-between" style="page-break-after: always; break-after: page;">
          <div>
            <!-- 헤더: 시험지 표제 & 학생 인적사항/채점란 -->
            <div class="border-b-2 border-slate-900 pb-3 mb-3">
              <div class="flex items-center justify-between text-xs mb-1">
                <div class="flex items-center gap-1.5 font-mono font-black text-slate-900 tracking-wider">
                  <span>VERITAS ENGLISH</span>
                  <span class="text-slate-400 font-normal">|</span>
                  <span class="text-indigo-700 font-bold font-sans">Scholars' Academy Daily Test</span>
                </div>
                <div class="text-[11px] text-slate-500 font-semibold truncate max-w-[280px]">
                  ${escapeHtml(meta.title || '베리타스 단어장')}
                </div>
              </div>

              <div class="flex items-end justify-between gap-4 mt-2">
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <span class="px-2 py-0.5 rounded bg-indigo-900 text-amber-300 font-black text-xs font-mono">${dayKey}</span>
                    <span class="text-xs font-bold text-slate-600 font-sans">
                      ${this.testType === 'meaning' ? '📖 한국어 뜻 쓰기 평가' : (this.testType === 'spelling' ? '✍️ 영단어 철자 쓰기 평가' : '🔀 50:50 혼합 인출 평가')}
                    </span>
                  </div>
                  <h1 class="text-xl font-black text-slate-900 tracking-tight font-serif">
                    ${meta.isVirtual ? '나만의 취약 단어 집중 클리닉 시험지' : '베리타스 일일 어휘 성취도 평가 시험지'}
                  </h1>
                  <p class="text-[11px] text-slate-500 font-medium mt-0.5">
                    💡 <strong>시험 안내:</strong> ${typeDesc} (배점: 문항당 ${pointPerItem}점 / 총 ${testWords.length}문항, 100점 만점)
                  </p>
                </div>

                <!-- 학생 인적사항 및 점수 박스 -->
                <div class="flex items-stretch border border-slate-900 rounded-lg overflow-hidden shrink-0 bg-white shadow-xs">
                  <div class="px-3 py-1.5 text-center border-r border-slate-200">
                    <div class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">일자 (Date)</div>
                    <div class="text-xs font-bold text-slate-800 font-mono mt-0.5">202_ . __ . __</div>
                  </div>
                  <div class="px-3 py-1.5 text-center border-r border-slate-200 min-w-[70px]">
                    <div class="text-[9px] font-bold text-slate-500 uppercase tracking-widest">이름 (Name)</div>
                    <div class="text-xs font-bold text-slate-800 mt-0.5">&nbsp;</div>
                  </div>
                  <div class="px-3 py-1.5 text-center bg-slate-50 min-w-[80px]">
                    <div class="text-[9px] font-black text-indigo-900 uppercase tracking-widest">득점 / 만점</div>
                    <div class="text-sm font-black text-slate-900 font-mono mt-0.5">
                      <span class="text-slate-300 font-normal">____</span> / 100
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 문항 그리드: 2단 분할 -->
            <div class="grid grid-cols-2 gap-x-5 gap-y-1.5">
              <div class="flex flex-col gap-1.5">
                ${col1.map(item => renderQuestionItem(item)).join('')}
              </div>
              <div class="flex flex-col gap-1.5">
                ${col2.map(item => renderQuestionItem(item)).join('')}
              </div>
            </div>
          </div>

          <!-- 하단 푸터 & 통과 기준 -->
          <div class="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 mt-2">
            <div class="flex items-center gap-3">
              <span>🎯 합격 기준: <strong>80점 이상 (맞은 개수: ${Math.ceil(testWords.length * 0.8)}개 이상)</strong></span>
              <span class="text-slate-300">|</span>
              <span>재시험 여부: [ &nbsp; ] 통과 &nbsp;&nbsp; [ &nbsp; ] 오답 클리닉 후 재시험</span>
            </div>
            <div class="flex items-center gap-2 font-mono">
              <span>담당 강사 확인 날인: ____________ (인)</span>
            </div>
          </div>
        </div>
      `;
    }

    /**
     * 원클릭 A4 단어 정답 및 해설지(Answer Key & Commentary) 단독 렌더러
     */
    renderVocaTestAnswerSheet(dayKey, prepared) {
      const meta = this.currentBookMeta || {};
      const { testWords, col1, col2, pointPerItem } = prepared;
      if (!testWords || testWords.length === 0) return '';

      const renderAnswerRow = (item, i) => {
        const isSpellingAnswer = item.qMode === 'spelling';
        const modeBadge = isSpellingAnswer
          ? `<span class="inline-block px-1 py-0.2 rounded bg-indigo-100 text-indigo-800 text-[9px] font-bold">철자</span>`
          : `<span class="inline-block px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">뜻</span>`;

        return `
          <tr class="${i % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}">
            <td class="py-1 px-1.5 text-center font-mono font-bold text-slate-400">${String(item.qNum).padStart(2, '0')}</td>
            <td class="py-1 px-1 text-center">${modeBadge}</td>
            <td class="py-1 px-1.5 font-serif ${isSpellingAnswer ? 'font-black text-indigo-900 bg-indigo-50/60' : 'font-bold text-slate-900'}">${escapeHtml(item.word)}</td>
            <td class="py-1 px-1 text-center text-slate-500 font-mono text-[10px]">${escapeHtml(item.pos || '')}</td>
            <td class="py-1 px-1.5 ${!isSpellingAnswer ? 'font-bold text-emerald-900 bg-emerald-50/50' : 'text-slate-700 font-medium'}">${escapeHtml(item.meaning)}</td>
          </tr>
        `;
      };

      const exampleCandidates = testWords.filter(w => w.example).slice(0, 6);

      return `
        <div class="studio-a4-sheet studio-test-answer-sheet flex flex-col justify-between" style="page-break-after: always; break-after: page;">
          <div>
            <!-- 정답지 헤더 -->
            <div class="border-b-2 border-emerald-800 pb-3 mb-3">
              <div class="flex items-center justify-between text-xs mb-1">
                <div class="flex items-center gap-1.5 font-mono font-black text-emerald-950 tracking-wider">
                  <span>VERITAS ENGLISH</span>
                  <span class="text-slate-400 font-normal">|</span>
                  <span class="text-emerald-700 font-bold font-sans">Answer Key &amp; Commentary Sheet</span>
                </div>
                <div class="text-[11px] text-slate-500 font-semibold truncate max-w-[280px]">
                  ${escapeHtml(meta.title || '베리타스 단어장')}
                </div>
              </div>

              <div class="flex items-end justify-between gap-4 mt-2">
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <span class="px-2 py-0.5 rounded bg-emerald-700 text-white font-black text-xs font-mono">${dayKey} 정답·해설지</span>
                    <span class="text-xs font-bold text-slate-600 font-sans">
                      ${this.testType === 'meaning' ? '📖 뜻 쓰기 채점용 (초록 강조 = 정답)' : (this.testType === 'spelling' ? '✍️ 철자 쓰기 채점용 (남색 강조 = 정답)' : '🔀 50:50 혼합 채점용 (강조 셀 = 정답)')}
                    </span>
                  </div>
                  <h2 class="text-xl font-black text-slate-900 tracking-tight font-serif">
                    ${dayKey} 어휘 성취도 평가 정답 및 예문 해설표
                  </h2>
                </div>

                <div class="text-right text-xs text-slate-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 shrink-0">
                  <div>문항 배점: <strong>${pointPerItem}점</strong> (총 ${testWords.length}문항)</div>
                  <div class="text-[10px] text-emerald-800 font-bold mt-0.5">합격 기준: 80점 이상 (${Math.ceil(testWords.length * 0.8)}개)</div>
                </div>
              </div>
            </div>

            <!-- 2단 정답 테이블 -->
            <div class="grid grid-cols-2 gap-x-4 gap-y-2">
              <div class="border border-slate-200 rounded-lg overflow-hidden">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-slate-700 font-bold text-[10px] border-b border-slate-200">
                    <tr>
                      <th class="py-1 px-1.5 w-7 text-center font-mono">No</th>
                      <th class="py-1 px-1 w-9 text-center">유형</th>
                      <th class="py-1 px-1.5 w-24">표제어</th>
                      <th class="py-1 px-1 w-8 text-center font-mono">품사</th>
                      <th class="py-1 px-1.5">정답 뜻</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-[10.5px]">
                    ${col1.map((item, i) => renderAnswerRow(item, i)).join('')}
                  </tbody>
                </table>
              </div>

              <div class="border border-slate-200 rounded-lg overflow-hidden">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 text-slate-700 font-bold text-[10px] border-b border-slate-200">
                    <tr>
                      <th class="py-1 px-1.5 w-7 text-center font-mono">No</th>
                      <th class="py-1 px-1 w-9 text-center">유형</th>
                      <th class="py-1 px-1.5 w-24">표제어</th>
                      <th class="py-1 px-1 w-8 text-center font-mono">품사</th>
                      <th class="py-1 px-1.5">정답 뜻</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-[10.5px]">
                    ${col2.map((item, i) => renderAnswerRow(item, i)).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- 대표 예문 및 해석 해설 섹션 -->
            ${exampleCandidates.length > 0 ? `
            <div class="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div class="font-bold text-slate-800 mb-1.5 flex items-center justify-between">
                <div class="flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span class="text-[11px]">핵심 표제어 실전 예문 &amp; 문맥 해설 (오답 복습용)</span>
                </div>
                <span class="text-[10px] font-mono text-slate-400">주요 ${exampleCandidates.length}제</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5 text-[10px] text-slate-600">
                ${exampleCandidates.map(item => `
                  <div class="p-1.5 bg-white rounded border border-slate-100">
                    <div class="font-bold font-serif text-slate-900">
                      <span class="text-emerald-700 font-mono mr-1">#${String(item.qNum).padStart(2, '0')}</span>${escapeHtml(item.word)}
                      <span class="font-normal font-sans text-slate-700 ml-1">${escapeHtml(item.example)}</span>
                    </div>
                    ${item.exampleMeaning ? `<div class="text-[9.5px] text-slate-500 mt-0.5">${escapeHtml(item.exampleMeaning)}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
            ` : ''}
          </div>

          <!-- 교사 총평 및 클리닉 체크 -->
          <div class="pt-2.5 border-t border-slate-200 flex items-center justify-between text-[10.5px] text-slate-600 mt-2">
            <div class="flex items-center gap-3">
              <span><strong>[ 채점 피드백 ]</strong> 맞은 개수: ____ / ${testWords.length}개</span>
              <span>취약 유형: [ &nbsp; ] 뜻 혼동 &nbsp; [ &nbsp; ] 철자 실수 &nbsp; [ &nbsp; ] 품사/다의어</span>
            </div>
            <div>
              <span>채점 확인: ________________ (서명)</span>
            </div>
          </div>
        </div>
      `;
    }

    /**
     * 하위 호환용 래퍼 (기존 호출부 유지)
     */
    renderVocaTestSheet(dayKey, words) {
      const prepared = this.prepareTestSheetWords(dayKey, words);
      return this.renderVocaTestQuestionSheet(dayKey, prepared);
    }

    /**
     * 표제어의 의미와 품사에 부합하는 100% 자연스러운 문맥형 대화문 생성기
     */
    buildContextualDialogue(w) {
      const ex = String(w.example || '').trim();
      const word = String(w.word || '').trim();
      const pos = String(w.pos || '').toLowerCase();
      const meaning = String(w.meaning || '').trim();

      // 예문에 이미 A/B 대화 따옴표가 있는 경우
      if (ex.includes('A:') && ex.includes('B:')) {
        const parts = ex.split(/B:/);
        return {
          speakerA: parts[0].replace(/A:/, '').trim().replace(/^["']|["']$/g, ''),
          speakerB: parts[1].trim().replace(/^["']|["']$/g, '')
        };
      }

      // 의미 및 품사 기반 문맥형 자연스러운 질문 도출
      let promptA = "What did the team conclude about this situation?";
      if (pos.includes('v') || meaning.includes('하다') || meaning.includes('되다')) {
        if (meaning.includes('취소') || meaning.includes('연기') || meaning.includes('중단')) {
          promptA = "Is the upcoming event still scheduled to take place as planned?";
        } else if (meaning.includes('동의') || meaning.includes('결정') || meaning.includes('해결')) {
          promptA = "Have they finally reached a consensus on the matter?";
        } else if (meaning.includes('구매') || meaning.includes('판매') || meaning.includes('비용')) {
          promptA = "How did the department handle the financial transaction?";
        } else if (meaning.includes('개선') || meaning.includes('증가') || meaning.includes('개발')) {
          promptA = "What progress has been made on the ongoing project?";
        } else {
          promptA = `How did they decide to handle the matter regarding ${word}?`;
        }
      } else if (pos.includes('a') || meaning.includes('한') || meaning.includes('적인')) {
        if (meaning.includes('중요') || meaning.includes('필수') || meaning.includes('심각')) {
          promptA = "Why is everyone paying so much attention to this issue?";
        } else if (meaning.includes('편리') || meaning.includes('효과') || meaning.includes('우수')) {
          promptA = "What makes this new approach so highly recommended?";
        } else {
          promptA = "How would you describe the overall condition of the project?";
        }
      } else if (meaning.includes('편견') || meaning.includes('갈등') || meaning.includes('어려움')) {
        promptA = "What was the main obstacle encountered during the discussion?";
      } else {
        promptA = "Could you explain the key takeaway from the recent report?";
      }

      return {
        speakerA: promptA,
        speakerB: ex || `We must make sure that we thoroughly understand ${word}.`
      };
    }

    renderCoverSheet() {
      const meta = this.currentBookMeta || {};
      const seriesKey = meta.series || 'middle';
      const seriesInfo = SERIES_INFO[seriesKey] || SERIES_INFO.middle;
      const totalWords = Object.values(this.groupedDays).reduce((acc, cur) => acc + cur.length, 0);
      const totalDays = Object.keys(this.groupedDays).length;

      return `
        <div class="studio-a4-sheet studio-cover-sheet">
          <div>
            <div class="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-8">
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono font-black tracking-widest text-slate-800">VERITAS ENGLISH</span>
                <span class="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">• Scholars' Academy</span>
              </div>
              <span class="text-xs font-serif font-bold text-slate-600">부교재 스페셜 에디션</span>
            </div>

            <div class="mb-6">
              <span class="studio-cover-badge">
                <span>${seriesInfo.icon}</span>
                <span>${seriesInfo.name}</span>
                <span class="text-slate-400">|</span>
                <span>${meta.badge || '특화 부교재'}</span>
              </span>
            </div>

            <h1 class="studio-cover-title text-3xl sm:text-4xl mb-3">
              ${meta.title}
            </h1>
            <p class="text-base text-slate-600 font-medium mb-6">
              ${seriesInfo.sub}
            </p>

            <div class="inline-flex items-center gap-4 px-4 py-2 bg-slate-100 rounded-lg text-xs font-bold text-slate-700">
              <span>📅 학습 분량: <strong>${totalDays} DAYs</strong></span>
              <span>•</span>
              <span>📚 총 수록 어휘: <strong>${totalWords}단어</strong></span>
              <span>•</span>
              <span>🎯 권장 레벨: <strong>Lv.${meta.level || 3}</strong></span>
            </div>
          </div>

          <div class="my-8 py-8 border-y border-dashed border-slate-300">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">본 부교재의 구성과 학습법</h3>
            <div class="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div class="p-3.5 rounded-lg bg-white border border-slate-200">
                <div class="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span>📖 Part 1. 보카북 (Voca Book)</span>
                </div>
                <p class="text-[11.5px] text-slate-600 leading-relaxed">
                  표제어와 품사, 핵심 한국어 뜻, 실전 예문 및 고품질 해석을 통해 어휘를 체계적으로 인지하고 3회독 누적 암기를 완성합니다.
                </p>
              </div>
              <div class="p-3.5 rounded-lg bg-white border border-slate-200">
                <div class="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span>📝 Part 2. 워크북 (Workbook)</span>
                </div>
                <p class="text-[11.5px] text-slate-600 leading-relaxed">
                  단어 쓰기, 의미 매칭, 문맥 예문 빈칸 추론(Cloze) 등 다양한 능동적 인출 훈련으로 뇌에 장기 기억으로 고착화합니다.
                </p>
              </div>
            </div>
          </div>

          <div class="pt-6 border-t-2 border-slate-900 flex items-end justify-between">
            <div class="space-y-1.5 text-xs text-slate-700">
              <div>학습자 성명: <span class="inline-block w-28 border-b border-slate-400"></span></div>
              <div>학습 시작일: <span class="inline-block w-28 border-b border-slate-400"></span></div>
              <div>담당 지도교사: <span class="inline-block w-28 border-b border-slate-400"></span></div>
            </div>
            <div class="text-right">
              <div class="text-[11px] font-bold text-slate-400">Veritas English Supplementary Series</div>
              <div class="text-xs font-mono font-black text-slate-900 tracking-wider">A4 PRINT EDITION</div>
            </div>
          </div>
        </div>
      `;
    }

    /**
     * 목차 시트 (Table of Contents)
     */
    renderTOCSheet() {
      const meta = this.currentBookMeta;
      const days = Object.keys(this.groupedDays);

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Table of Contents</span>
              <h2 class="text-xl font-black text-slate-900">학습 목차 & 진도 점검표</h2>
            </div>
            <span class="text-xs font-bold text-slate-500">${meta.title}</span>
          </div>

          <div class="studio-toc-grid mt-4">
            ${days.map(d => {
              const words = this.groupedDays[d] || [];
              const first3 = words.slice(0, 3).map(w => w.word || '어휘').join(', ');
              return `
                <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="studio-day-tag text-xs">${d}</span>
                    <span class="text-[11px] font-bold text-slate-500">${words.length} Words</span>
                  </div>
                  <div class="text-xs text-slate-600 truncate mb-2">
                    주요 어휘: <span class="font-serif italic font-bold text-slate-800">${first3}...</span>
                  </div>
                  <div class="flex items-center justify-between pt-2 border-t border-slate-200 text-[10px] text-slate-500">
                    <span>1회독 [ ]</span>
                    <span>2회독 [ ]</span>
                    <span>워크북 [ ]</span>
                    <span>확인: ___/___</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="mt-8 p-4 rounded-lg bg-blue-50/60 border border-blue-200 text-xs text-blue-900 leading-relaxed">
            <strong>💡 효율적인 부교재 학습 가이드:</strong>
            <p class="mt-1">
              1. <strong>보카북(Voca Book)</strong>으로 표제어와 예문을 소리 내어 2회 이상 정독합니다.<br/>
              2. 셀프 테스트(뜻 가리기 또는 단어 가리기)를 통해 헷갈리는 어휘를 1차 선별합니다.<br/>
              3. <strong>워크북(Workbook)</strong> 문제를 풀면서 문맥 속에서 단어를 직접 철자로 적어보며 완벽히 숙달합니다.
            </p>
          </div>
        </div>
      `;
    }

    /**
     * 보카북 단원(Day) 시트
     */

    /**
     * [Day당 최소 1개 100% 보장] 원래 단어장 밑에 배치할 대표 원어민 꿀팁 선별
     */
    selectDayNativeTip(words, seriesKey) {
      const db = window.NATIVE_TIPS_DATABASE || {};

      // 1. Day 내 단어 중 DB와 일치하는 단어 우선 탐색
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const raw = (w.word || '').toLowerCase().trim();
        if (db[raw]) {
          return { ...db[raw], keyword: w.word };
        }
        // 숙어/구동사 부분 매칭
        const keys = Object.keys(db);
        for (let j = 0; j < keys.length; j++) {
          const k = keys[j];
          if (raw === k || raw.startsWith(k + ' ') || raw.endsWith(' ' + k)) {
            return { ...db[k], keyword: w.word };
          }
        }
      }

      // 2. 만약 DB에 직접 매칭이 없는 경우 (AI 커스텀 등): Day 대표 단어로 지능형 팁 생성
      const sample = words[0] || { word: 'Voca', meaning: '어휘' };
      return {
        tag: '원어민 뉘앙스 & 실전 팁',
        keyword: sample.word,
        title: `'${sample.word}' 원어민처럼 자연스럽게 활용하기`,
        tip: `<b>${sample.word}</b>(${sample.meaning})은(는) 개별 단어의 뜻뿐만 아니라 함께 어울리는 전치사나 짝꿍 표현(콜로케이션)과 통문장으로 입에 익힐 때 가장 자연스러운 원어민 영어가 완성됩니다.`
      };
    }

    renderVocaDaySheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const seriesKey = meta.series || 'middle';
      const seriesInfo = SERIES_INFO[seriesKey] || SERIES_INFO.middle;
      const dayTip = this.selectDayNativeTip(words, seriesKey);

      // A4 높이(297mm) 초과 방지: 페이지당 정확히 10단어씩 분할 (5행 x 2열)
      const pageSize = 10;
      const totalPages = Math.ceil(words.length / pageSize) || 1;
      let pagesHtml = '';

      for (let pIdx = 0; pIdx < totalPages; pIdx++) {
        const pageWords = words.slice(pIdx * pageSize, (pIdx + 1) * pageSize);
        const isFirstPage = pIdx === 0;
        const isLastPage = pIdx === totalPages - 1;
        const pageLabel = totalPages > 1 ? ` (Page ${pIdx + 1} / ${totalPages})` : '';

        pagesHtml += `
          <div class="studio-a4-sheet">
            <div class="studio-day-header">
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <span class="studio-day-tag">${dayKey}${pageLabel}</span>
                  <span class="text-xs font-bold text-slate-700">${seriesInfo.name}</span>
                  <span class="text-slate-300">•</span>
                  <span class="text-xs font-medium text-slate-500 truncate max-w-[220px]">${meta.title}</span>
                </div>
                <div class="text-xs text-slate-500 font-medium">
                  단어 ${pIdx * pageSize + 1}~${Math.min((pIdx + 1) * pageSize, words.length)}번 (총 ${words.length}단어) | 3회독 누적 암기 트레이닝
                </div>
              </div>
              <div class="text-right text-[11px] text-slate-500">
                <div>학습일: ____년 __월 __일</div>
                <div class="font-bold text-slate-800 mt-0.5">암기 확인: [ &nbsp; / ${pageWords.length} ]</div>
              </div>
            </div>

            <!-- 어휘 카드 2단 그리드 (각 열 50% 엄격 유지, 박스 돌출 차단) -->
            <div class="studio-voca-grid">
              ${pageWords.map(w => this.renderWordCard(w, seriesKey)).join('')}
            </div>

            <!-- 마지막 페이지에만 원어민 꿀팁 배너 배치하여 A4 높이 무오류 보장 -->
            ${isLastPage && dayTip ? `
              <div class="studio-day-native-tip-banner mt-3.5 p-3 rounded-xl border border-amber-300 bg-amber-50/70 shadow-2xs">
                <div class="flex items-center justify-between border-b border-amber-200/80 pb-1.5 mb-2">
                  <div class="flex items-center gap-2">
                    <span class="text-sm">💡</span>
                    <span class="text-xs font-black text-amber-950 tracking-tight">Today's Native Speaker Tip • 원어민 꿀팁</span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-200/90 text-amber-950 text-[10px] font-bold border border-amber-300">${dayTip.tag || '뉘앙스 & 실전 구어'}</span>
                  </div>
                  <span class="text-[11px] font-extrabold text-amber-900 bg-white/90 px-2 py-0.5 rounded border border-amber-200">#${dayTip.keyword}</span>
                </div>
                <div class="text-xs">
                  <div class="font-bold text-amber-950 mb-1 flex items-center gap-1.5">
                    <span class="text-xs">📌</span>
                    <span class="text-[11.5px] font-black">${dayTip.title}</span>
                  </div>
                  <p class="text-[11px] text-slate-700 leading-relaxed pl-4 font-normal">${dayTip.tip}</p>
                </div>
              </div>
            ` : ''}

            <!-- 10단어 이하 교재를 위한 하단 특별 학습 노트 섹션 -->
            ${totalPages === 1 && words.length <= 8 ? `
              <div class="studio-compact-day-notes mt-4 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
                <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
                  <span class="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span>✍️ ${dayKey} 핵심 단어 활용 문장 작문 & 오답 정리 노트</span>
                  </span>
                  <span class="text-[10px] text-slate-500 font-medium">Daily Application Note</span>
                </div>
                <div class="space-y-1.5 text-xs text-slate-600">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-800 shrink-0">1. 핵심 문장:</span>
                    <span class="flex-1 border-b border-slate-300 h-5"></span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-slate-800 shrink-0">2. 핵심 문장:</span>
                    <span class="flex-1 border-b border-slate-300 h-5"></span>
                  </div>
                </div>
              </div>
            ` : ''}

            <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
              <span>VERITAS ENGLISH SCHOLARS' ACADEMY • SUPPLEMENTARY VOCA BOOK</span>
              <span>${dayKey} • PAGE ${pIdx + 1} OF ${totalPages}</span>
            </div>
          </div>
        `;
      }

      return pagesHtml;
    }

    getPosBadgeClass(pos) {
      if (!pos) return 'studio-word-pos';
      const p = String(pos).toLowerCase().trim();
      if (p.startsWith('v')) return 'pos-badge-v';
      if (p.startsWith('n')) return 'pos-badge-n';
      if (p.startsWith('a') && !p.startsWith('ad')) return 'pos-badge-a';
      if (p.startsWith('ad')) return 'pos-badge-ad';
      if (p.startsWith('prep') || p.startsWith('conj')) return 'pos-badge-prep';
      return 'pos-badge-n';
    }

    renderWordCard(w, seriesKey) {
      const displayWord = w.word || 'VOCA';

      if (seriesKey === 'killer') {
        const meanings = w.meaning.split(/[,;/]|\d+\.\s*/).map(s => s.trim()).filter(Boolean);
        const m1 = meanings[0] || w.meaning;
        const m2 = meanings.slice(1).join(', ') || '문맥상 파생 의미';

        return `
          <div class="studio-word-card">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma">${displayWord}</span>
                  ${w.pos ? `<span class="${this.getPosBadgeClass(w.pos)} shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                  <span>3<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>

              <div class="mt-1 space-y-1">
                <div class="studio-word-meaning text-xs flex items-baseline gap-1">
                  <span class="text-[10px] font-bold text-rose-700 bg-rose-50 px-1 rounded shrink-0">① 기본</span>
                  <span>${m1}</span>
                </div>
                ${meanings.length > 1 ? `
                  <div class="studio-word-meaning text-xs flex items-baseline gap-1 text-indigo-900">
                    <span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1 rounded shrink-0">② 킬러</span>
                    <span>${m2}</span>
                  </div>
                ` : ''}
              </div>
            </div>

            ${w.example ? `
              <div class="studio-word-example">
                <div class="font-medium">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      if (seriesKey === 'academic') {
        return `
          <div class="studio-word-card border-l-4 border-slate-900">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma">${displayWord}</span>
                  ${w.pos ? `<span class="${this.getPosBadgeClass(w.pos)} shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>

              <div class="studio-word-meaning">
                ${w.meaning}
              </div>
            </div>

            ${w.example ? `
              <div class="studio-word-example bg-slate-50/70 p-1.5 rounded mt-1.5">
                <div class="font-serif italic text-slate-800">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      if (seriesKey === 'travel') {
        return `
          <div class="studio-word-card border-l-4 border-sky-600 bg-sky-50/20">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-sky-700 font-bold shrink-0">#${w.num}</span>
                  <span class="studio-word-lemma text-sky-900">${displayWord}</span>
                </div>
                <span class="text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded shrink-0">Travel</span>
              </div>
              <div class="studio-word-meaning text-slate-900">
                ${w.meaning}
              </div>
            </div>

            ${w.example ? `
              <div class="studio-word-example border-sky-100">
                <div class="font-semibold text-sky-950">🗣️ ${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-600 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      // 1) 넷플릭스·미드 구어 & SNS 슬랭 카드
      if (seriesKey === 'pathways') {
        return `
          <div class="studio-word-card border-l-4 border-yellow-500 bg-yellow-50/15">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-amber-700 font-bold shrink-0">#${String(w.num).padStart(2, '0')}</span>
                  <span class="studio-word-lemma text-slate-900 font-serif font-black">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-amber-100 text-amber-900 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 mt-1">
                ${w.meaning}
              </div>
              ${w.pronunciation ? `<div class="text-[10px] text-amber-700 font-mono mt-0.5">${w.pronunciation}</div>` : ''}
              ${w.example ? `
                <div class="studio-word-example text-slate-600 mt-1 pl-2 border-l border-amber-300">
                  <div class="font-serif italic text-slate-800">${w.example}</div>
                  ${w.trans ? `<div class="text-[11px] text-slate-500 mt-0.5">${w.trans}</div>` : ''}
                </div>` : ''}
              ${w.collocation ? `<div class="text-[10px] text-amber-800 mt-1 font-semibold">📌 ${w.collocation}</div>` : ''}
            </div>
          </div>
        `;
      }

      if (seriesKey === 'reading_tutor_challenger') {
        return `
          <div class="studio-word-card border-l-4 border-indigo-600 bg-indigo-50/10">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-indigo-700 font-bold shrink-0">#${String(w.num).padStart(2, '0')}</span>
                  <span class="studio-word-lemma text-indigo-950 font-serif font-black">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 mt-1">
                ${w.meaning}
              </div>
              ${w.pronunciation ? `<div class="text-[10px] text-indigo-600 font-mono mt-0.5">${w.pronunciation}</div>` : ''}
              ${w.example ? `
                <div class="studio-word-example text-slate-600 mt-1 pl-2 border-l border-indigo-200">
                  <div class="font-serif italic text-slate-700">${w.example}</div>
                  ${w.trans ? `<div class="text-[11px] text-slate-500 mt-0.5">${w.trans}</div>` : ''}
                </div>` : ''}
              ${w.collocation ? `<div class="text-[10px] text-indigo-700 mt-1 font-semibold">📌 ${w.collocation}</div>` : ''}
            </div>
          </div>
        `;
      }

      if (seriesKey === 'season_netflix_slang') {
        return `
          <div class="studio-word-card border-l-4 border-rose-600 bg-rose-50/10">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-rose-700 font-bold shrink-0">#${String(w.num).padStart(2, '0')}</span>
                  <span class="studio-word-lemma text-rose-950 font-serif font-black">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-rose-100 text-rose-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 mt-1">
                ${w.meaning}
              </div>
              ${(w.nuanceTip && this.isIdiomOrNativeSeries()) ? `
                <div class="mt-1 text-[10.5px] bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                  <span>💡 뉘앙스:</span>
                  <span class="font-medium">${w.nuanceTip}</span>
                </div>
              ` : ''}
            </div>
            ${w.example ? `
              <div class="studio-word-example border-rose-100 mt-1.5">
                <div class="font-sans text-slate-800 font-medium">🗣️ "${this.highlightWord(w.example, displayWord)}"</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-500 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      // 2) TED & 글로벌 뉴스 시사 영단어 카드
      if (seriesKey === 'season_ted_news') {
        return `
          <div class="studio-word-card border-l-4 border-teal-700 bg-teal-50/15">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-teal-800 font-bold shrink-0">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma text-teal-950 font-serif font-black">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-teal-100 text-teal-900 font-mono px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <span class="text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">TED/News</span>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 mt-1">
                ${w.meaning}
              </div>
              ${w.collocation ? `
                <div class="mt-1 text-[10.5px] bg-teal-50/80 text-teal-950 px-2 py-0.5 rounded border border-teal-200 flex items-center gap-1">
                  <span class="font-bold text-teal-800">🌐 연어:</span>
                  <span class="font-semibold">${w.collocation}</span>
                </div>
              ` : ''}
            </div>
            ${w.example ? `
              <div class="studio-word-example border-teal-100 mt-1.5">
                <div class="font-serif italic text-slate-900">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-600 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      // 3) 영미권 대학 강의 & 학술 에세이 카드
      if (seriesKey === 'season_academic_essay') {
        return `
          <div class="studio-word-card border-l-4 border-indigo-950 bg-slate-50/30">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-slate-800 font-bold shrink-0">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma text-indigo-950 font-serif font-black tracking-tight">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-slate-200 text-slate-800 font-serif italic px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <span class="text-[10px] font-mono font-bold text-indigo-900 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">Academic Lv.9</span>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 mt-1">
                ${w.meaning}
              </div>
              ${w.writingPattern ? `
                <div class="mt-1 text-[10.5px] bg-indigo-50 text-indigo-950 px-2 py-0.5 rounded border border-indigo-200 flex items-center gap-1">
                  <span class="font-bold text-indigo-800">✍️ 패턴:</span>
                  <span class="font-mono">${w.writingPattern}</span>
                </div>
              ` : ''}
            </div>
            ${w.example ? `
              <div class="studio-word-example border-slate-200 mt-1.5">
                <div class="font-serif text-slate-900 leading-snug">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-600 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      // 4) 중학 첫걸음 필수 기초 영단어 카드
      if (seriesKey === 'season_middle_starter') {
        return `
          <div class="studio-word-card border-l-4 border-emerald-600 bg-emerald-50/10">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-emerald-800 font-bold shrink-0">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma text-emerald-950 font-bold text-base">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <div class="studio-checks shrink-0">
                  <span>1<span class="studio-check-box ml-0.5"></span></span>
                  <span>2<span class="studio-check-box ml-0.5"></span></span>
                  <span>3<span class="studio-check-box ml-0.5"></span></span>
                </div>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 text-sm mt-1">
                ${w.meaning}
              </div>
              ${w.collocation ? `
                <div class="mt-1 text-[10.5px] bg-amber-50 text-amber-950 px-2 py-0.5 rounded border border-amber-300 font-medium">
                  ⚡ <strong>3단 변화/연어:</strong> ${w.collocation}
                </div>
              ` : ''}
            </div>
            ${w.example ? `
              <div class="studio-word-example border-emerald-100 mt-1.5">
                <div class="font-sans text-slate-900 font-medium">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-600 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      // 5) 토익(TOEIC) 기출 RC 핵심 보카 카드
      if (seriesKey === 'season_toeic_rc') {
        return `
          <div class="studio-word-card border-l-4 border-blue-700 bg-blue-50/10">
            <div>
              <div class="flex items-center justify-between">
                <div class="flex items-baseline gap-1.5 min-w-0">
                  <span class="studio-word-num text-blue-900 font-bold shrink-0">${String(w.num).padStart(2, '0')}.</span>
                  <span class="studio-word-lemma text-blue-950 font-bold text-base tracking-tight">${displayWord}</span>
                  ${w.pos ? `<span class="studio-word-pos bg-blue-100 text-blue-900 font-mono font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">${w.pos}</span>` : ''}
                </div>
                <span class="text-[10px] font-bold text-blue-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">TOEIC RC</span>
              </div>
              <div class="studio-word-meaning font-bold text-slate-900 text-xs mt-1">
                ${w.meaning}
              </div>
              ${w.collocation ? `
                <div class="mt-1 text-[10.5px] bg-sky-50 text-sky-950 px-2 py-0.5 rounded border border-sky-200">
                  ⏱️ <strong>3초 컷 짝단어:</strong> <span class="font-bold text-blue-900">${w.collocation}</span>
                </div>
              ` : ''}
              ${(w.nuanceTip && this.isIdiomOrNativeSeries()) ? `
                <div class="mt-0.5 text-[10px] text-slate-500">
                  🎯 출제 팁: ${w.nuanceTip}
                </div>
              ` : ''}
            </div>
            ${w.example ? `
              <div class="studio-word-example border-blue-100 mt-1.5">
                <div class="font-sans text-slate-900 font-medium">${this.highlightWord(w.example, displayWord)}</div>
                ${w.translation ? `<div class="studio-word-trans text-slate-600 mt-0.5">${w.translation}</div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      return `
        <div class="studio-word-card">
          <div>
            <div class="flex items-center justify-between">
              <div class="flex items-baseline gap-1.5 min-w-0">
                <span class="studio-word-num">${String(w.num).padStart(2, '0')}.</span>
                <span class="studio-word-lemma">${displayWord}</span>
                ${w.pos ? `<span class="${this.getPosBadgeClass(w.pos)} shrink-0">${w.pos}</span>` : ''}
              </div>
              <div class="studio-checks shrink-0">
                <span>1<span class="studio-check-box ml-0.5"></span></span>
                <span>2<span class="studio-check-box ml-0.5"></span></span>
                <span>3<span class="studio-check-box ml-0.5"></span></span>
              </div>
            </div>
            <div class="studio-word-meaning">
              ${w.meaning}
            </div>
          </div>

          ${w.example ? `
            <div class="studio-word-example">
              <div>${this.highlightWord(w.example, displayWord)}</div>
              ${w.translation ? `<div class="studio-word-trans mt-0.5">${w.translation}</div>` : ''}
            </div>
          ` : ''}
        </div>
      `;
    }

    // =========================================================================
    // 워크북 문제 데이터 생성 (시드 고정 → 문제지와 정답지 100% 일치)
    // - 하루치 단어가 Section 1·2·3에 "겹치지 않게" 한 번씩만 배분됨
    // - 문항 번호는 1번부터 끝까지 연속 → 정답지 문항 수 = 문제지 문항 수
    // =========================================================================

    hashString(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    createRng(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    seededShuffle(arr, rng) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    /**
     * [문제 새로 섞기] 시드 변경 → 단어 배분·순서·보기 순서가 새로 바뀜 (정답지도 함께 갱신)
     */
    reshuffle() {
      this.shuffleSeed = (this.shuffleSeed || 0) + 1;
      this.testSeed = (this.testSeed || 0) + 1;
      this.refreshPaper();
    }

    getWorkbookData(dayKey, words) {
      const seed = this.hashString(`${this.currentBookId}|${dayKey}|${this.shuffleSeed || 0}`);
      const rng = this.createRng(seed);
      const pool = this.seededShuffle(words, rng);

      // 1) 예문에서 실제로 빈칸 처리가 가능한 단어만 Section 2(문맥 빈칸) 후보로 선별
      const clozeCandidates = [];
      const others = [];
      pool.forEach(w => {
        const m = this.findClozeMatch(w.example, w.word);
        if (m) clozeCandidates.push({ w, m });
        else others.push(w);
      });

      const targetCloze = Math.max(1, Math.round(words.length * 0.25));
      const clozePicked = clozeCandidates.slice(0, targetCloze);
      const rest = this.seededShuffle(
        others.concat(clozeCandidates.slice(targetCloze).map(c => c.w)),
        rng
      );

      // 2) 나머지 단어를 Section 1(철자) / Section 3(의미 연결)로 반씩 배분 (중복 없음)
      const s1Count = Math.ceil(rest.length / 2);
      const s1Words = rest.slice(0, s1Count);
      const s3Words = rest.slice(s1Count);

      let no = 0;
      const section1 = s1Words.map(w => ({
        no: ++no,
        word: w.word,
        meaning: w.meaning,
        hint: this.makeSpellingHint(w.word)
      }));

      const section2 = clozePicked.map(c => ({
        no: ++no,
        word: c.w.word,
        matched: c.m.matched,
        sentenceHtml: c.m.html,
        translation: c.w.translation || c.w.meaning,
        meaning: c.w.meaning
      }));

      // 3) 의미 연결 보기(A, B, C...)는 별도로 섞고, 문항별 정답 기호를 기록
      const order = this.seededShuffle(s3Words.map((_, i) => i), rng);
      const labelByIdx = {};
      const s3Options = order.map((origIdx, pos) => {
        const label = String.fromCharCode(65 + pos);
        labelByIdx[origIdx] = label;
        return { label, meaning: s3Words[origIdx].meaning };
      });
      const section3 = s3Words.map((w, i) => ({
        no: ++no,
        word: w.word,
        meaning: w.meaning,
        answerLabel: labelByIdx[i]
      }));

      return { section1, section2, section3, s3Options, total: no };
    }

    rangeLabel(items) {
      if (!items.length) return '';
      const a = items[0].no;
      const b = items[items.length - 1].no;
      return a === b ? `${a}번` : `${a}~${b}번`;
    }

    /**
     * 워크북 단원(Day) 시트
     */
    renderWorkbookDaySheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const seriesKey = meta.series || 'middle';
      const seriesInfo = SERIES_INFO[seriesKey] || SERIES_INFO.middle;
      const wb = this.getWorkbookData(dayKey, words);

      // 워크북 문항 수에 따라 2페이지 분할하여 A4 높이 넘침 원천 차단
      const needsTwoPages = true; // 2페이지 여유 분배로 큼직한 폰트 및 시원한 가독성 보장

      if (!needsTwoPages) {
        return `
          <div class="studio-a4-sheet">
            <div class="studio-day-header border-b-2 border-slate-900">
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <span class="studio-day-tag bg-slate-900">${dayKey} WORKBOOK</span>
                  <span class="text-xs font-bold text-slate-700">${seriesInfo.name}</span>
                </div>
                <div class="text-xs text-slate-500 font-medium">
                  총 ${wb.total}문항 · 하루치 ${words.length}단어를 중복 없이 모두 출제
                </div>
              </div>
              <div class="text-right text-[11px] text-slate-500">
                <div>학습자: _____________</div>
                <div class="font-bold text-slate-800 mt-0.5">점수: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${wb.total}문항</div>
              </div>
            </div>

            ${this.renderWorkbookSection1(wb)}
            ${this.renderWorkbookSection2(wb)}
            ${this.renderWorkbookSection3(wb)}

            <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
              <span>VERITAS ENGLISH SUPPLEMENTARY SERIES • WORKBOOK</span>
              <span>${dayKey} • COMPLETE</span>
            </div>
          </div>
        `;
      }

      // 2페이지로 깔끔하게 분할 렌더링
      return `
        <!-- 워크북 Page 1: Section 1 & Section 2 -->
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-slate-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-slate-900">${dayKey} WORKBOOK (Part 1)</span>
                <span class="text-xs font-bold text-slate-700">${seriesInfo.name}</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                Section 1 (철자 인출) &amp; Section 2 (문맥 빈칸) • Page 1 of 2
              </div>
            </div>
            <div class="text-right text-[11px] text-slate-500">
              <div>학습자: _____________</div>
              <div class="font-bold text-slate-800 mt-0.5">확인: [ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]</div>
            </div>
          </div>

          ${this.renderWorkbookSection1(wb)}
          ${this.renderWorkbookSection2(wb)}

          <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH SUPPLEMENTARY SERIES • WORKBOOK</span>
            <span>${dayKey} • PAGE 1 OF 2</span>
          </div>
        </div>

        <!-- 워크북 Page 2: Section 3 & 의미 연결 -->
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-slate-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-slate-900">${dayKey} WORKBOOK (Part 2)</span>
                <span class="text-xs font-bold text-slate-700">${seriesInfo.name}</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                Section 3 (의미 매칭) &amp; 실전 어휘 종합 점검 • Page 2 of 2
              </div>
            </div>
            <div class="text-right text-[11px] text-slate-500">
              <div>학습자: _____________</div>
              <div class="font-bold text-slate-800 mt-0.5">최종 점수: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${wb.total}</div>
            </div>
          </div>

          ${this.renderWorkbookSection3(wb)}

          <!-- 하단 오답 클리닉 노트 -->
          <div class="mt-6 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
            <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2 text-xs font-bold text-slate-900">
              <span>✍️ 틀린 단어 셀프 클리닉 &amp; 복습 작성란</span>
              <span class="text-[10px] text-slate-500">Mistake Review</span>
            </div>
            <div class="space-y-2 text-xs">
              <div class="flex items-center gap-2">
                <span class="w-16 font-bold text-slate-700">오답 1:</span>
                <span class="flex-1 border-b border-slate-300 h-5"></span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-16 font-bold text-slate-700">오답 2:</span>
                <span class="flex-1 border-b border-slate-300 h-5"></span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-16 font-bold text-slate-700">오답 3:</span>
                <span class="flex-1 border-b border-slate-300 h-5"></span>
              </div>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH SUPPLEMENTARY SERIES • WORKBOOK</span>
            <span>${dayKey} • PAGE 2 OF 2</span>
          </div>
        </div>
      `;
    }

    renderWorkbookSection1(wb) {
      if (!wb.section1.length) return '';
      return `
        <div class="p-2.5 rounded-xl bg-teal-50/80 border border-teal-200 flex items-center justify-between text-xs mt-3 mb-2.5 shadow-2xs">
          <span class="font-bold text-teal-950 flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded bg-teal-700 text-white font-mono text-[10px] font-bold">SECTION 1</span>
            <span class="font-serif">우리말 뜻을 보고 알맞은 영단어를 철자로 완성하시오. (${this.rangeLabel(wb.section1)})</span>
          </span>
          <span class="text-[10px] font-mono text-teal-700 font-bold bg-white px-2 py-0.5 rounded border border-teal-200">Spelling &amp; Recall</span>
        </div>
        <div class="grid grid-cols-2 gap-3">
          ${wb.section1.map(q => `
            <div class="studio-wb-qitem flex flex-col justify-between p-3 rounded-xl border border-teal-200/80 bg-white shadow-2xs">
              <div class="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug mb-2 flex items-baseline gap-1.5">
                <span class="font-serif font-black text-teal-800">[${String(q.no).padStart(2, '0')}]</span>
                <span class="break-words">${q.meaning}</span>
              </div>
              <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span class="text-xs font-mono font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 shrink-0">${q.hint}</span>
                <span class="studio-wb-cloze-blank flex-1 max-w-[220px] border-b-2 border-teal-600"></span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    renderWorkbookSection2(wb) {
      if (!wb.section2.length) return '';
      return `
        <div class="p-2.5 rounded-xl bg-indigo-50/80 border border-indigo-200 flex items-center justify-between text-xs mt-4 mb-2.5 shadow-2xs">
          <span class="font-bold text-indigo-950 flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded bg-indigo-700 text-white font-mono text-[10px] font-bold">SECTION 2</span>
            <span class="font-serif">문맥을 읽고 빈칸에 들어갈 알맞은 어휘를 완성하시오. (${this.rangeLabel(wb.section2)})</span>
          </span>
          <span class="text-[10px] font-mono text-indigo-700 font-bold bg-white px-2 py-0.5 rounded border border-indigo-200">Context Cloze</span>
        </div>
        <div class="space-y-2.5">
          ${wb.section2.map(q => `
            <div class="studio-wb-qitem p-3.5 border-2 border-indigo-100 rounded-xl bg-white shadow-2xs space-y-1.5">
              <div class="text-xs sm:text-[13.5px] text-slate-950 leading-relaxed font-serif font-medium">
                <span class="font-sans font-black text-indigo-800 mr-1.5">[${String(q.no).padStart(2, '0')}]</span>
                <span>${q.sentenceHtml}</span>
              </div>
              <div class="text-xs text-slate-600 pl-4 flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-slate-100">
                <span class="max-w-[65%] font-sans text-slate-600">[해석] ${q.translation}</span>
                <div class="flex items-center gap-2 font-bold text-indigo-950 shrink-0">
                  <span class="text-xs">정답:</span>
                  <span class="inline-block w-44 sm:w-56 border-b-2 border-indigo-600 h-5"></span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    renderWorkbookSection3(wb) {
      if (!wb.section3.length) return '';
      return `
        <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs mt-3 mb-2.5 shadow-2xs">
          <span class="font-bold text-amber-950 flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded bg-amber-700 text-white font-mono text-[10px] font-bold">SECTION 3</span>
            <span class="font-serif">왼쪽의 영단어와 오른쪽의 알맞은 의미를 바르게 연결하시오. (${this.rangeLabel(wb.section3)})</span>
          </span>
          <span class="text-[10px] font-mono text-amber-700 font-bold bg-white px-2 py-0.5 rounded border border-amber-200">Meaning Match</span>
        </div>
        <div class="grid grid-cols-2 gap-4 p-3 bg-amber-50/30 rounded-2xl border border-amber-200 text-xs">
          <div class="space-y-2.5">
            ${wb.section3.map(q => `
              <div class="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                <span class="font-bold text-slate-950 text-xs sm:text-[13px] break-words pr-2">
                  <strong class="text-blue-900 mr-2 font-mono">${String(q.no).padStart(2, '0')}.</strong>${q.word || 'VOCA'}
                </span>
                <span class="w-3 h-3 rounded-full bg-slate-300 inline-block shrink-0"></span>
              </div>
            `).join('')}
          </div>
          <div class="space-y-2.5">
            ${wb.s3Options.map(o => `
              <div class="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
                <span class="w-3 h-3 rounded-full bg-slate-300 inline-block shrink-0"></span>
                <span class="pl-2 text-slate-900 font-medium text-xs sm:text-[12.5px] break-words">
                  <strong class="text-emerald-800 mr-2 font-mono">(${o.label})</strong>${o.meaning}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="mt-2.5 text-right text-xs text-slate-700 font-bold leading-relaxed bg-white p-2 rounded-xl border border-slate-200">
          연결 정답: ${wb.section3.map(q => `${q.no}-[ &nbsp;&nbsp; ]`).join(' &nbsp;&nbsp;&nbsp; ')}
        </div>
      `;
    }

    renderAnswerKeySheet(days) {
      const meta = this.currentBookMeta;

      const sectionBlock = (title, items, renderItem) => items.length ? `
        <div class="mb-3">
          <div class="text-[11px] font-bold text-slate-700 mb-1.5">${title} <span class="text-slate-400 font-medium">(${this.rangeLabel(items)})</span></div>
          <div class="studio-answer-grid">
            ${items.map(renderItem).join('')}
          </div>
        </div>
      ` : '';

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-slate-900">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Answer Key</span>
              <h2 class="text-xl font-black text-slate-900">워크북 정답 및 해설</h2>
            </div>
            <span class="text-xs font-bold text-slate-500">${meta.title}</span>
          </div>

          <div class="space-y-5 mt-4">
            ${days.map(d => {
              const words = this.groupedDays[d] || [];
              if (!words.length) return '';
              const wb = this.getWorkbookData(d, words);
              return `
                <div class="studio-answer-day p-4 rounded-lg border border-slate-200 bg-slate-50/50">
                  <div class="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                    <span class="font-bold text-xs text-slate-900 bg-slate-200 px-2.5 py-1 rounded">${d} 정답</span>
                    <span class="text-[11px] text-slate-500 font-semibold">총 ${wb.total}문항</span>
                  </div>

                  ${sectionBlock('Section 1. 철자 완성', wb.section1, q => `
                    <div class="studio-answer-item">
                      <div class="flex items-baseline gap-1.5">
                        <span class="font-bold text-slate-400 text-[11px] shrink-0">${q.no}.</span>
                        <span class="studio-answer-lemma">${q.word}</span>
                      </div>
                      <div class="studio-answer-meaning">${q.meaning}</div>
                    </div>
                  `)}

                  ${sectionBlock('Section 2. 문맥 빈칸', wb.section2, q => {
                    const diff = q.matched && q.matched.toLowerCase() !== q.word.toLowerCase();
                    return `
                      <div class="studio-answer-item">
                        <div class="flex items-baseline gap-1.5">
                          <span class="font-bold text-slate-400 text-[11px] shrink-0">${q.no}.</span>
                          <span class="studio-answer-lemma">${diff ? q.matched : q.word}</span>
                        </div>
                        <div class="studio-answer-meaning">${diff ? `원형: ${q.word} · ` : ''}${q.meaning}</div>
                      </div>
                    `;
                  })}

                  ${sectionBlock('Section 3. 의미 연결', wb.section3, q => `
                    <div class="studio-answer-item">
                      <div class="flex items-baseline gap-1.5">
                        <span class="font-bold text-slate-400 text-[11px] shrink-0">${q.no}.</span>
                        <span class="studio-answer-lemma">(${q.answerLabel})</span>
                      </div>
                      <div class="studio-answer-meaning">${q.word} = ${q.meaning}</div>
                    </div>
                  `)}
                </div>
              `;
            }).join('')}
          </div>

          <div class="mt-8 pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400">
            © VERITAS ENGLISH SCHOLARS' ACADEMY • ALL RIGHTS RESERVED
          </div>
        </div>
      `;
    }


    // =========================================================================
    // 특화 스페셜 부교재 렌더러 (Specialized Supplementary Book Engines)
    // =========================================================================

    /**
     * 1) ✍️ [내신 서술형 영작 조건부 완성 노트] (중등 내신 & 숙어 & AI 맞춤)
     */
    renderWritingNoteSheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const seriesKey = meta.series || 'middle';
      const seriesInfo = SERIES_INFO[seriesKey] || SERIES_INFO.middle;
      const isIdiomSeries = seriesKey === 'idioms';
      const isLongExpr = (w) => String(w.word || '').trim().split(/\s+/).length >= 3;

      // Section 1: 영작 문항 (예문 + 해석이 있는 단어 우선, 최대 6개)
      const targetWords = words.filter(w => w.example && w.translation).slice(0, 6);
      const section1Words = targetWords.length >= 4 ? targetWords : words.slice(0, 6);
      const usedIds = new Set(section1Words.map(w => w.word));

      // Section 2: Section 1과 "다른 문장"만 사용 (같은 예문이 반복되어 영작 정답이 노출되는 문제 방지)
      // + 예문 속 표제어가 실제로 빈칸 처리되는 문항만 출제 (정답 노출 방지)
      const gapHtml = '<span class="studio-cloze-gap font-mono text-slate-700 font-bold border-b border-slate-400 px-3 py-0.5 inline-block min-w-[70px] text-center">[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>';
      const section2Items = [];
      words.filter(w => !usedIds.has(w.word)).forEach(w => {
        if (section2Items.length >= 4) return;
        const sInfo = (window.contextSentenceHelper && typeof window.contextSentenceHelper.getOrGenerateSentence === 'function')
          ? window.contextSentenceHelper.getOrGenerateSentence(w)
          : null;
        const candidates = [w.example, sInfo ? sInfo.sentence : ''].filter(Boolean);
        for (const s of candidates) {
          const m = this.findClozeMatch(s, w.word, gapHtml);
          if (m) { section2Items.push({ w, html: m.html }); break; }
        }
      });

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-slate-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-blue-900">${dayKey} 서술형 영작 노트</span>
                <span class="text-xs font-bold text-slate-700">${seriesInfo.name}</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                학교 시험 서술형 만점 대비 • 조건부 문장 완성 &amp; 어형 변화 집중 클리닉
              </div>
            </div>
            <div class="text-right text-[11px] text-slate-500">
              <div>학습자: _____________</div>
              <div class="font-bold text-slate-800 mt-0.5">점수: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 100점</div>
            </div>
          </div>

          <!-- Section 1. 조건부 문장 영작 드릴 -->
          <div class="studio-wb-section-title">
            <span>Section 1. 다음 우리말과 일치하도록 주어진 [조건]에 맞추어 완전한 영어 문장을 쓰시오.</span>
            <span class="text-[10px] font-normal text-slate-500">Conditional Writing</span>
          </div>

          <div class="space-y-3">
            ${section1Words.map((w, idx) => {
              const trans = w.translation || `그들은 ${w.meaning}에 대해 이야기하고 있었다.`;
              const long = isLongExpr(w);
              return `
                <div class="studio-writing-item">
                  <div class="studio-writing-head ${long ? 'is-stacked' : ''}">
                    <div class="studio-writing-prompt text-xs font-bold text-slate-900 leading-snug">
                      <span class="text-blue-900 font-black mr-1">[${idx + 1}번]</span>
                      <span>${trans}</span>
                    </div>
                    <div class="studio-writing-conds">
                      <span class="studio-writing-condition">제시어: <strong>${w.word}</strong></span>
                      <span class="studio-writing-condition">${isIdiomSeries ? '필요시 동사 시제 변형' : '어형 변형 가능'}</span>
                    </div>
                  </div>
                  <div class="text-[11px] text-slate-500 mb-1 studio-wrap-text">
                    [조건] ① 제시어를 반드시 활용할 것 &nbsp; ② 시제와 수일치에 주의하여 완전한 문장으로 쓸 것
                  </div>
                  <div class="pt-2">
                    <span class="text-xs font-bold text-slate-700">답안 작성:</span>
                    <span class="studio-writing-line"></span>
                    ${long ? '<span class="studio-writing-line"></span>' : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${section2Items.length ? `
          <!-- Section 2. 문맥 빈칸 완성 드릴 (Section 1과 다른 문장) -->
          <div class="studio-wb-section-title mt-4">
            <span>Section 2. ${isIdiomSeries ? '문맥을 읽고 빈칸에 들어갈 알맞은 표현을 우리말 뜻을 참고하여 쓰시오.' : '문맥을 읽고 괄호 안의 단어를 문법과 의미에 맞게 알맞은 형태로 고쳐 쓰시오.'}</span>
            <span class="text-[10px] font-normal text-slate-500">${isIdiomSeries ? 'Expression Cloze' : 'Form Transformation'}</span>
          </div>

          <div class="space-y-2">
            ${section2Items.map(({ w, html }, idx) => `
                <div class="studio-wb-qitem p-2.5 border border-slate-200">
                  <div class="text-xs text-slate-900 font-serif leading-relaxed studio-wrap-text">
                    <span class="studio-wb-qnum font-sans font-bold">${idx + 1}.</span>
                    <span>${html}</span>
                  </div>
                  <div class="mt-1 text-[11px] text-blue-900 font-bold studio-wrap-text">
                    ${isIdiomSeries ? `[ 뜻: ${w.meaning} ]` : `[ 제시어: ${w.word} ]`}
                  </div>
                  <div class="mt-2 text-[11px] font-bold text-slate-700">
                    정답: <span class="studio-writing-line inline-answer"></span>
                  </div>
                </div>
              `).join('')}
          </div>
          ` : ''}

          <!-- 하단 푸터 -->
          <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH SUPPLEMENTARY SERIES • WRITING NOTEBOOK</span>
            <span>${dayKey} • DESCRIPTIVE ENGLISH PRACTICE</span>
          </div>
        </div>
      `;
    }

    /**
     * 2) ⚡ [시험 직전 10분 최종 파이널 체크 시트] (A4 1장 초압축 암기장)
     */
    renderCramSheet(days) {
      const meta = this.currentBookMeta;
      const allWords = [];
      days.forEach(d => {
        (this.groupedDays[d] || []).forEach(w => {
          allWords.push({ ...w, day: d });
        });
      });

      return `
        <div class="studio-a4-sheet" style="padding: 10mm 10mm;">
          <!-- 초압축 헤더 -->
          <div class="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
            <div class="flex items-center gap-2">
              <span class="text-lg">⚡</span>
              <div>
                <h1 class="text-base font-black text-slate-900 tracking-tight leading-none">
                  ${meta.title} • 시험 직전 10분 초압축 파이널 치트시트
                </h1>
                <span class="text-[10px] text-slate-500 font-medium">전체 ${days.length} DAYs (${allWords.length}단어) 총정리 • 접이식 셀프 테스트선 탑재</span>
              </div>
            </div>
            <div class="text-right text-[10px] text-slate-600">
              <span class="font-bold bg-amber-200 text-amber-950 px-2 py-0.5 rounded">FINAL CRAM</span>
            </div>
          </div>

          <!-- 3열 초압축 테이블 (가운데 접이식 선) -->
          <div class="studio-cram-container">
            ${allWords.map((w, idx) => `
              <div class="studio-cram-row">
                <div class="flex items-baseline gap-1 truncate pr-1">
                  <span class="text-[9px] font-bold text-slate-400 font-mono">${String(idx + 1).padStart(3, '0')}</span>
                  <span class="font-bold text-slate-900 text-xs">${w.word || 'VOCA'}</span>
                  ${w.pos ? `<span class="text-[9px] text-slate-500">(${w.pos})</span>` : ''}
                </div>
                <div class="text-[10px] text-slate-700 font-medium truncate text-right max-w-[55%]">
                  ${w.meaning}
                </div>
              </div>
            `).join('')}
          </div>

          <!-- 하단 접이식 셀프 테스트 안내선 -->
          <div class="mt-4 pt-2 border-t border-dashed border-amber-400 text-center text-[10px] text-amber-900 bg-amber-50/70 p-2 rounded">
            <strong>✂️ 시험 직전 10분 암기 팁:</strong> A4 종이를 세로로 3등분하여 오른편 뜻 부분을 손이나 책받침으로 가리면서 1초 만에 뜻이 튀어나오지 않는 단어에 형광펜을 치세요!
          </div>
        </div>
      `;
    }

    /**
     * 3) ✈️ [포켓 서바이벌 현장 회화 핸드북] (여행 영어 5종)
     */
    renderPocketTravelSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-sky-700">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-sky-700">${dayKey} 포켓 서바이벌</span>
                <span class="text-xs font-bold text-sky-950">글로벌 여행 현장 직결 회화</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                공항·호텔·식당 현장에서 1초 만에 펼쳐 손가락으로 짚거나 바로 말하는 실전 핸드북
              </div>
            </div>
            <div class="text-right text-[11px] text-sky-800 font-bold">
              POCKET SURVIVAL
            </div>
          </div>

          <!-- 상황별 롤플레잉 대화문 카드 2단 그리드 -->
          <div class="grid grid-cols-2 gap-3 mt-3">
            ${words.map((w, idx) => `
              <div class="p-3 rounded-lg border border-sky-200 bg-sky-50/30 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between border-b border-sky-100 pb-1.5 mb-2">
                    <span class="text-xs font-black text-sky-900 flex items-center gap-1">
                      <span>📍 Situational Key #${idx + 1}</span>
                    </span>
                    <span class="text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.2 rounded">${w.word}</span>
                  </div>
                  <div class="text-xs font-bold text-slate-900 mb-1">
                    🗣️ [현장 표현]: "${w.example || `Could you please check this ${w.word}?`}"
                  </div>
                  <div class="text-[11px] text-slate-600 mb-2">
                    [한국어 뜻]: ${w.translation || w.meaning}
                  </div>
                </div>
                <div class="pt-2 border-t border-dashed border-sky-200 text-[10.5px] text-sky-900 bg-white/70 p-1.5 rounded">
                  <strong>💡 현장 대처 팁:</strong> 상대방이 못 알아들으면 이 카드의 영어를 손가락으로 가리키며 <strong>"This one, please!"</strong>라고 말하세요.
                </div>
              </div>
            `).join('')}
          </div>

          <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH TRAVEL COMPANION • POCKET SURVIVAL EDITION</span>
            <span>${dayKey} • INSTANT PHRASEBOOK</span>
          </div>
        </div>
      `;
    }

    /**
     * 4) 🎬 [미드 & 유튜브 섀도잉 실전 대본집] (구동사 & 슬랭)
     */
    renderShadowingScriptSheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const scenes = words.slice(0, 6); // 6개 고품질 씬이 A4 1장에 완벽 피트

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-teal-800">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-teal-800">${dayKey} 섀도잉 대본집</span>
                <span class="text-xs font-bold text-teal-950">미드·원어민 리얼 씬 스크립트</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                질문과 답변이 100% 상호 호응하는 자연스러운 원어민 억양 및 감정 발화 트레이닝
              </div>
            </div>
            <div class="text-right text-[11px] text-teal-800 font-bold">
              SHADOWING SCRIPT
            </div>
          </div>

          <div class="space-y-3 mt-3">
            ${scenes.map((w, idx) => {
              const diag = this.buildContextualDialogue(w);
              return `
                <div class="studio-script-dialogue p-2.5 rounded-lg border border-teal-200 bg-white">
                  <div class="flex items-center justify-between border-b border-slate-200 pb-1 mb-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="text-xs font-black text-teal-900 shrink-0">Scene #${idx + 1}</span>
                      <span class="text-[11px] font-bold text-teal-950 bg-teal-100 px-2 py-0.5 rounded truncate">${w.word}</span>
                      <span class="text-[11px] text-slate-500 truncate">(${w.meaning})</span>
                    </div>
                    <div class="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 shrink-0">
                      <span>섀도잉:</span>
                      <span>1<span class="studio-check-box ml-0.5"></span></span>
                      <span>2<span class="studio-check-box ml-0.5"></span></span>
                      <span>3<span class="studio-check-box ml-0.5"></span></span>
                    </div>
                  </div>

                  <div class="space-y-1.5 text-xs text-slate-800 font-sans">
                    <div class="flex items-start gap-1.5">
                      <span class="studio-script-speaker text-slate-600 font-bold shrink-0">Speaker A:</span>
                      <span class="italic text-slate-700 font-medium leading-snug">"${diag.speakerA}"</span>
                    </div>
                    <div class="bg-teal-50/60 p-2 rounded border border-teal-100 mt-1">
                      <div class="flex items-start gap-1.5">
                        <span class="studio-script-speaker text-teal-900 font-black shrink-0">Speaker B:</span>
                        <span class="font-bold text-slate-950 leading-snug">"${this.highlightWord(diag.speakerB, w.word)}"</span>
                      </div>
                      <div class="text-[10.5px] text-slate-600 mt-1 pl-4 border-t border-teal-100 pt-1">
                        📌 <strong>해석:</strong> ${w.translation || w.meaning}
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH REAL DIALOGUE SERIES • SHADOWING PLAYBOOK</span>
            <span>${dayKey} • NATURAL CONTEXTUAL Q&amp;A</span>
          </div>
        </div>
      `;
    }

    renderMatrixSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-rose-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-rose-900">${dayKey} 혼동어휘 클리닉</span>
                <span class="text-xs font-bold text-rose-950">수능 1등급 킬러 1:1 대조 매트릭스</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                철자·발음 혼동 및 다의어 킬러 의미 1:1 정밀 대조 분석표
              </div>
            </div>
            <div class="text-right text-[11px] text-rose-900 font-bold">
              CONFUSION MATRIX
            </div>
          </div>

          <div class="space-y-3 mt-3">
            ${words.map((w, idx) => `
              <div class="p-3 rounded-lg border border-rose-200 bg-rose-50/20">
                <div class="flex items-center justify-between border-b border-rose-100 pb-1 mb-2">
                  <span class="text-xs font-black text-rose-950">[킬러 문맥 #${idx + 1}]</span>
                  <span class="text-xs font-black text-rose-900">${w.word}</span>
                </div>
                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div class="p-2 rounded bg-white border border-rose-200/70">
                    <div class="font-bold text-slate-800 mb-1">① 기본 의미:</div>
                    <div class="text-slate-700">${w.meaning}</div>
                  </div>
                  <div class="p-2 rounded bg-rose-100/40 border border-rose-300/80">
                    <div class="font-bold text-rose-950 mb-1">② 수능 킬러 문맥 의미:</div>
                    <div class="text-rose-900 font-medium">${w.translation || '지문 속 함정 의미 주의'}</div>
                  </div>
                </div>
                <div class="mt-2 text-[11px] text-slate-700 bg-white p-2 rounded border border-slate-200">
                  <strong>기출형 예문:</strong> ${this.highlightWord(w.example || '', w.word)}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH CSAT KILLER SERIES • CONFUSION MATRIX</span>
            <span>${dayKey} • ADVANCED DISTINCTION</span>
          </div>
        </div>
      `;
    }

    /**
     * 6) 🏫 [미국 교과서 학술 영영 리더 & 코퍼스 지문] (미국 교과서 학술 어휘)
     */
    renderAcademicReaderSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-slate-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-slate-900">${dayKey} Academic Reader</span>
                <span class="text-xs font-bold text-slate-700">Tier-2 Academic Corpus & English Definition</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                미국 교과서(과학/사회) 속 학술 영영 정의 및 코퍼스 지문 정밀 리딩
              </div>
            </div>
            <div class="text-right text-[11px] text-slate-600 font-bold">
              ACADEMIC READER
            </div>
          </div>

          <div class="space-y-3 mt-3">
            ${words.map((w, idx) => `
              <div class="p-3 rounded-lg border border-slate-300 bg-slate-50/60">
                <div class="flex items-baseline justify-between border-b border-slate-200 pb-1.5 mb-2">
                  <div class="flex items-baseline gap-2">
                    <span class="font-serif font-black text-sm text-slate-900">${w.word}</span>
                    <span class="font-serif italic text-xs text-slate-600">/${w.pos || 'acad.'}/</span>
                  </div>
                  <span class="text-xs font-bold text-blue-900">${w.meaning}</span>
                </div>
                <div class="text-xs font-serif text-slate-800 leading-relaxed bg-white p-2.5 rounded border border-slate-200">
                  <div class="text-[10px] uppercase font-mono font-bold text-slate-400 mb-1">Context Passage:</div>
                  ${this.highlightWord(w.example || '', w.word)}
                </div>
              </div>
            `).join('')}
          </div>

          <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH US ACADEMIC SERIES • CORPUS READER</span>
            <span>${dayKey} • SCHOLARLY READING</span>
          </div>
        </div>
      `;
    }

    /**
     * 7) 📜 [영미 명작 소설 원문 리더 & 감정 스펙트럼] (감정 & 문학)
     */
    renderLiteratureReaderSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      return `
        <div class="studio-a4-sheet">
          <div class="studio-day-header border-b-2 border-fuchsia-900">
            <div>
              <div class="flex items-center gap-2 mb-1">
                <span class="studio-day-tag bg-fuchsia-900">${dayKey} Literature Reader</span>
                <span class="text-xs font-bold text-fuchsia-950">영미 명작 원문 발췌 & 감정 스펙트럼</span>
              </div>
              <div class="text-xs text-slate-500 font-medium">
                고전 문학 소설 속 원문 단락과 원어민 감정 강도 척도 분석
              </div>
            </div>
            <div class="text-right text-[11px] text-fuchsia-900 font-bold">
              CLASSIC LITERATURE
            </div>
          </div>

          <div class="space-y-3 mt-3">
            ${words.map((w, idx) => `
              <div class="p-3.5 rounded-lg border border-fuchsia-200 bg-fuchsia-50/20 font-serif">
                <div class="flex items-center justify-between border-b border-fuchsia-100 pb-1.5 mb-2 font-sans">
                  <div class="flex items-baseline gap-2">
                    <span class="text-sm font-black text-fuchsia-950">${w.word}</span>
                    <span class="text-xs text-fuchsia-800 font-medium">(${w.meaning})</span>
                  </div>
                  <span class="text-[10px] font-bold text-fuchsia-900 bg-fuchsia-100 px-2 py-0.5 rounded">Literature Note</span>
                </div>
                <div class="text-xs text-slate-800 italic leading-relaxed bg-white p-2.5 rounded border border-fuchsia-100">
                  "${this.highlightWord(w.example || '', w.word)}"
                </div>
                ${w.translation ? `<div class="text-[11px] font-sans text-slate-600 mt-1 pl-2">[해석] ${w.translation}</div>` : ''}
              </div>
            `).join('')}
          </div>

          <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
            <span>VERITAS ENGLISH LITERARY CLASSICS • FICTION READER</span>
            <span>${dayKey} • NOVEL EXCERPTS</span>
          </div>
        </div>
      `;
    }

    // =========================================================================
    // 헬퍼 유틸리티
    // =========================================================================

    escapeRegex(s) {
      return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    makeClozeSentence(sentence, targetWord) {
      if (!sentence || !targetWord) return sentence || '';
      const m = this.findClozeMatch(sentence, targetWord, '<span class="studio-cloze-gap font-mono text-slate-700 font-bold border-b border-slate-400 px-3 py-0.5 inline-block min-w-[70px] text-center">[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>');
      if (m) return m.html;
      const esc = this.escapeRegex(targetWord);
      return sentence.replace(new RegExp(esc, 'gi'), '<span class="studio-cloze-gap font-mono text-slate-700 font-bold border-b border-slate-400 px-3 py-0.5 inline-block min-w-[70px] text-center">[ &nbsp;&nbsp;&nbsp;&nbsp; ]</span>');
    }

    highlightWord(sentence, targetWord) {
      if (!sentence || !targetWord) return sentence || '';
      const m = this.findClozeMatch(sentence, targetWord, '<strong class="text-slate-900 underline decoration-slate-400">$&</strong>');
      return m ? m.html : sentence;
    }

    makeSpellingHint(word) {
      if (!word) return '______';
      const clean = word.trim();
      if (clean.includes(' ')) {
        const parts = clean.split(/\s+/);
        return parts.map(p => p.length <= 2 ? p : p.charAt(0) + '_'.repeat(p.length - 1)).join(' ');
      }
      if (clean.length <= 3) return clean.charAt(0) + ' ' + '_ '.repeat(clean.length - 1).trim();
      return clean.slice(0, 2) + ' ' + '_ '.repeat(clean.length - 2).trim();
    }

    /**
     * 예문 속 표제어(활용형 포함)를 찾아 치환.
     * 찾지 못하면 null → 해당 단어는 문맥 빈칸 문제로 출제하지 않음 (정답이 문장에 그대로 노출되는 문제 방지)
     */
    findClozeMatch(sentence, word, replacement) {
      if (!sentence || !word) return null;
      const w = String(word).trim();
      if (!w) return null;
      const blank = replacement ||
        '<span class="studio-cloze-gap">&nbsp;</span>';

      const tryRegex = (re) => {
        const m = sentence.match(re);
        if (!m) return null;
        // 문장 안에 같은 단어가 여러 번 나와도 모두 치환 (정답 노출 방지)
        return { matched: m[0], html: sentence.replace(new RegExp(re.source, 'gi'), blank) };
      };

      const suffix = "(?:s|es|ed|d|ing|er|est|ly|ies|ied)?";

      if (!/\s/.test(w)) {
        const e = this.escapeRegex(w);
        const last = this.escapeRegex(w.slice(-1));
        // 1) 원형 + 활용 어미 (stop → stopped 처럼 자음 중복 포함)
        let r = tryRegex(new RegExp(`\\b${e}(?:${last})?${suffix}\\b`, 'i'));
        if (r) return r;
        // 2) e/y 탈락형 (make → making, study → studied)
        if (/[ey]$/i.test(w) && w.length >= 5) {
          const stem = this.escapeRegex(w.slice(0, -1));
          r = tryRegex(new RegExp(`\\b${stem}(?:ing|ed|ies|ied|ier|iest|ily|ation)\\b`, 'i'));
          if (r) return r;
        }
        return null;
      }

      // 숙어/구동사/속담: 고정 어구만 빈칸 처리하고, 목적어 자리(A, B, someone 등)와
      // 분리형 구동사 사이 삽입어(take [clean water] for granted)는 그대로 노출
      return this.findIdiomClozeMatch(sentence, w, blank);
    }

    findIdiomClozeMatch(sentence, phrase, blank) {
      const IRREGULAR = {
        be: ['be', 'is', 'are', 'was', 'were', 'been', 'being', 'am'],
        bite: ['bit', 'bitten'], give: ['gave', 'given'], bring: ['brought'], come: ['came'],
        take: ['took', 'taken'], make: ['made'], hold: ['held'], burn: ['burnt'], leave: ['left'],
        go: ['went', 'gone'], fall: ['fell', 'fallen'], see: ['saw', 'seen'], throw: ['threw', 'thrown'],
        steal: ['stole', 'stolen'], sit: ['sat'], sleep: ['slept'], speak: ['spoke', 'spoken'],
        lose: ['lost'], stand: ['stood'], bear: ['bore', 'borne'], pay: ['paid'], run: ['ran'],
        get: ['got', 'gotten'], catch: ['caught'], keep: ['kept'], find: ['found'], shed: ['shed'],
        wreak: ['wrought'], blow: ['blew', 'blown'], feel: ['felt'], break: ['broke', 'broken'],
        do: ['did', 'done', 'does'], have: ['has', 'had'], strike: ['struck']
      };
      const MULTI_WILD = /^(A|B|one|oneself|someone|somebody|something|sb|sth|it|~)$/;
      const SINGLE_WILD = /^(one's|someone's|your|my|his|her|their|our)$/i;
      const WILD_MULTI_RE = "([A-Za-z'\\-]+(?:\\s+[A-Za-z'\\-]+){0,3}?)";
      const WILD_SINGLE_RE = "([A-Za-z'\\-]+)";

      const clean = String(phrase).replace(/[.!?]+$/, '').trim();
      const tokens = clean.split(/\s+/);
      const kinds = tokens.map(t => (MULTI_WILD.test(t) ? 'wild' : SINGLE_WILD.test(t) ? 'wild1' : 'lit'));
      if (!kinds.includes('lit')) return null;

      let src = '';
      const groupKinds = []; // 'lit' = 빈칸 처리, 'keep' = 문장에 그대로 노출
      tokens.forEach((t, i) => {
        if (i > 0) {
          src += '\\s+';
          // 분리형 구동사: 첫 단어 뒤에 최대 4단어 삽입 허용 (take [clean water] for granted)
          if (i === 1 && kinds[0] === 'lit' && kinds[1] === 'lit') {
            src += "((?:[A-Za-z'\\-]+,?\\s+){0,4}?)";
            groupKinds.push('keep');
          }
        }
        if (kinds[i] === 'wild') { src += WILD_MULTI_RE; groupKinds.push('keep'); return; }
        if (kinds[i] === 'wild1') { src += WILD_SINGLE_RE; groupKinds.push('keep'); return; }

        const base = t.replace(/,$/, '');
        const lower = base.toLowerCase();
        let p = this.escapeRegex(base) + (t.endsWith(',') ? ',?' : '');
        if (i === 0) {
          if (lower === "don't") {
            p = "(?:don't|do\\s+not|never)";
          } else {
            const alts = (IRREGULAR[lower] || []).map(x => this.escapeRegex(x));
            const stem = (/e$/.test(lower) && lower.length >= 4) ? this.escapeRegex(base.slice(0, -1)) + '[a-z]{0,4}' : '';
            p = `(?:${[this.escapeRegex(base) + '[a-z]{0,4}', stem, ...alts].filter(Boolean).join('|')})`;
          }
        }
        src += `(${p})`;
        groupKinds.push('lit');
      });

      const re = new RegExp(`\\b${src}(?![A-Za-z])`, 'i');
      const m = sentence.match(re);
      if (!m) return null;

      // 결과 조립: 연속된 고정 어구는 하나의 빈칸으로 병합
      const pieces = [];
      let litBuf = [];
      const flush = () => {
        if (litBuf.length) {
          const litText = litBuf.join(' ');
          pieces.push(blank.replace(/\$&/g, litText));
          litBuf = [];
        }
      };
      groupKinds.forEach((k, gi) => {
        const val = (m[gi + 1] || '').trim();
        if (k === 'lit') { litBuf.push(val); return; }
        if (!val) return;
        flush();
        pieces.push(val);
      });
      flush();

      const html = sentence.slice(0, m.index) + pieces.join(' ') + sentence.slice(m.index + m[0].length);
      return { matched: m[0], html };
    }
    /**
     * 부교재 1: 핵심 콜로케이션 & 전치사 결합집 (A4 시트)
     */
    renderOriginalCollocationSheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const seriesInfo = SERIES_INFO.original;
      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">부교재 1</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">🔗 ${dayKey} 핵심 콜로케이션 & 전치사 결합집</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>학습일: _____년 ___월 ___일</div>
              <div class="font-bold text-slate-800 mt-1">이름: ____________</div>
            </div>
          </div>

          <div class="sheet-body flex-1 grid grid-cols-2 gap-3 text-xs">
      `;

      words.forEach((w, idx) => {
        html += `
          <div class="p-2.5 rounded-lg border border-slate-200 bg-slate-50 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between border-b border-slate-200 pb-1 mb-1.5">
                <span class="font-black text-sm text-slate-900">${idx + 1}. ${w.word}</span>
                <span class="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">${w.pos} ${w.meaning}</span>
              </div>
              <div class="bg-amber-50 border border-amber-200 rounded px-2 py-1 text-amber-950 font-bold mb-1.5 flex items-center gap-1.5">
                <span class="text-amber-600">🔗</span>
                <span>${w.collocation || w.word}</span>
              </div>
              <p class="text-[11px] text-slate-700 leading-snug">${w.example}</p>
              <p class="text-[10px] text-slate-500 mt-0.5">${w.translation}</p>
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas English Core 6,000 Master Companion Series</span>
            <span>${dayKey} Collocation & Preposition Workbook</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 부교재 2: 서술형 조건 영작 & 패턴 드릴 (A4 시트)
     */
    renderOriginalWritingDrillSheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const drillWords = words.slice(0, 10); // 1일 10개 핵심 패턴 드릴

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-700 text-white">부교재 2</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">✍️ ${dayKey} 서술형 조건 영작 & 문장 패턴 드릴</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>제한 시간: 15분</div>
              <div class="font-bold text-slate-800 mt-1">점수: _____ / 100</div>
            </div>
          </div>

          <div class="sheet-body flex-1 space-y-3 text-xs">
      `;

      drillWords.forEach((w, idx) => {
        html += `
          <div class="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
            <div class="flex items-center justify-between mb-1">
              <span class="font-bold text-slate-900">[문항 ${idx + 1}] 조건 제시어: <strong class="text-blue-700">${w.word}</strong> (${w.pos} ${w.meaning})</span>
              <span class="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">패턴: ${w.writingPattern || 'S + V + O'}</span>
            </div>
            <div class="text-[11px] text-slate-600 mb-1.5">
              <strong>[조건 해석]</strong> "${w.translation}"
            </div>
            <div class="border-b border-dashed border-slate-400 h-6 flex items-end text-[11px] font-mono text-slate-800">
              <span class="text-slate-400 mr-2">영작:</span>
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas English Core 6,000 Master Companion Series</span>
            <span>${dayKey} Writing Pattern Drill Sheet</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 부교재 3: 5분 파이널 스프린트 빈칸 펑크 테스트 (A4 시트)
     */
    renderOriginalClozeSprintSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-700 text-white">부교재 3</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">⚡ ${dayKey} 5분 파이널 스프린트 빈칸 펑크 테스트</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>시험 시간: 5분 (초스피드 셀프 체크)</div>
              <div class="font-bold text-slate-800 mt-1">이름: ____________ ( ___ / 20 )</div>
            </div>
          </div>

          <div class="sheet-body flex-1 grid grid-cols-2 gap-3 text-xs">
      `;

      words.forEach((w, idx) => {
        html += `
          <div class="p-2 border border-slate-200 rounded bg-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-5 text-slate-400 font-bold">${idx + 1}.</span>
              <span class="font-mono font-bold text-sm text-slate-900 tracking-wider">${w.clozeHint || w.word}</span>
            </div>
            <div class="w-24 border-b border-slate-400 text-right pr-1 text-slate-300 font-mono text-[10px]">
              ( 정답 기입 )
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas English Core 6,000 Master Companion Series</span>
            <span>${dayKey} 5-Minute Final Sprint Cloze Testbook</span>
          </div>
        </div>
      `;
      return html;
    }


    /**
     * 신규 특화 부교재 1: 💬 Z세대 메신저(DM) & SNS 실전 대화 워크북 (넷플릭스·슬랭)
     */
    renderSlangChatSheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const targetWords = words.slice(0, 8); // 8개 실전 대화 씬

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-rose-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-600 text-white">부교재 2</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">💬 ${dayKey} Z세대 메신저(DM) &amp; SNS 실전 대화 워크북</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>학습일: _____년 ___월 ___일</div>
              <div class="font-bold text-rose-900 mt-1">진단: [ &nbsp; / 8 대화 완성 ]</div>
            </div>
          </div>

          <div class="sheet-body flex-1 space-y-3 text-xs">
      `;

      targetWords.forEach((w, idx) => {
        const gap = `<span class="border-b-2 border-rose-500 font-mono font-bold text-rose-900 px-3 py-0.5 inline-block min-w-[90px] text-center bg-rose-50/50">[ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]</span>`;
        let replacedEx = w.example;
        const m = this.findClozeMatch(w.example, w.word, gap);
        if (m) replacedEx = m.html;

        html += `
          <div class="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
            <div class="flex items-center justify-between pb-1 mb-2 border-b border-slate-200/80">
              <span class="font-black text-rose-900">Chat #${idx + 1} • <strong class="text-slate-800">${w.word}</strong> <span class="font-normal text-slate-500">(${w.meaning})</span></span>
              <span class="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">힌트: ${w.clozeHint || w.word[0] + '___'}</span>
            </div>
            <div class="space-y-1.5">
              <div class="flex items-start gap-2">
                <span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-bold text-[10px] shrink-0 mt-0.5">Alex</span>
                <div class="bg-white p-2 rounded-lg border border-slate-200 text-slate-700 text-[11px] flex-1">
                  "${this.buildContextualDialogue(w).speakerA}"
                </div>
              </div>
              <div class="flex items-start gap-2">
                <span class="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] shrink-0 mt-0.5">You</span>
                <div class="bg-rose-50/80 p-2 rounded-lg border border-rose-200 text-slate-900 text-[11px] font-medium flex-1">
                  "${replacedEx}"
                  <div class="text-[10px] text-slate-500 mt-1">해석: ${w.translation}</div>
                </div>
              </div>
            </div>
            <div class="mt-2 pt-1.5 border-t border-dashed border-slate-200 flex items-center justify-between text-[11px]">
              <span class="text-slate-600 font-bold">✍️ 슬랭 답안:</span>
              <span class="border-b border-slate-400 w-3/4 h-5"></span>
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas Netflix &amp; Native Slang Companion Series</span>
            <span>${dayKey} Real Messenger &amp; DM Workbook</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 신규 특화 부교재 2: 🎙️ TED 1분 시사 브리핑 & 섀도잉 스피치 노트 (TED & 뉴스)
     */
    renderTedBriefSheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const targetWords = words.slice(0, 5); // 5개 심층 브리핑

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-teal-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-800 text-white">부교재 1</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">🎙️ ${dayKey} TED 1분 시사 브리핑 &amp; 섀도잉 스피치 노트</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>목표: 1분 연속 스피치 낭독</div>
              <div class="font-bold text-teal-900 mt-1">학습일: _____년 ___월 ___일</div>
            </div>
          </div>

          <div class="sheet-body flex-1 space-y-3.5 text-xs">
      `;

      targetWords.forEach((w, idx) => {
        html += `
          <div class="p-3.5 rounded-xl border border-teal-200 bg-teal-50/20">
            <div class="flex items-center justify-between border-b border-teal-200/80 pb-1.5 mb-2">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-teal-900 text-white font-mono font-bold text-[10.5px]">Brief #${idx + 1}</span>
                <span class="font-serif font-black text-sm text-teal-950">${w.word}</span>
                <span class="text-[11px] font-bold text-teal-800">(${w.pos} ${w.meaning})</span>
              </div>
              <div class="flex items-center gap-2 text-[10px] text-slate-500">
                <span>⏱️ 스피치: [ &nbsp;&nbsp;&nbsp;&nbsp;초 / 60초 ]</span>
                <span>체크: [ ] 1회 [ ] 2회 [ ] 3회</span>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="text-xs font-serif leading-relaxed text-slate-900 bg-white p-2.5 rounded-lg border border-teal-100">
                "Ladies and gentlemen, looking at the recent global developments, ${this.highlightWord(w.example, w.word)}"
              </div>
              <div class="text-[11px] text-slate-600 pl-1">
                📌 <strong>한국어 해석:</strong> "${w.translation}"
              </div>
              <div class="flex flex-wrap items-center gap-3 pt-1 text-[10.5px] text-slate-600">
                <span class="bg-teal-100 text-teal-950 px-2 py-0.5 rounded font-bold">🌐 핵심 연어: ${w.collocation || w.word}</span>
                <span class="text-slate-500">💡 <strong>시사 포인트:</strong> ${w.nuanceTip || '전문 보도 및 강연 빈출 담화 표현'}</span>
              </div>
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas TED &amp; Global News Briefing Companion Series</span>
            <span>${dayKey} 1-Minute Speech &amp; Shadowing Playbook</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 신규 특화 부교재 3: ⚡ 불규칙 동사 100선 & 기초 어휘 3단 변화 마스터 시트 (중학 기초 1,000)
     */
    renderIrregularVerbsSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-emerald-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-700 text-white">부교재 1</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">⚡ ${dayKey} 중학 필수 불규칙 동사 &amp; 기초 어휘 3단 변화 마스터</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>중학 내신 1등급 필수 기초</div>
              <div class="font-bold text-emerald-900 mt-1">점수: _____ / 100</div>
            </div>
          </div>

          <!-- Section 1. 3단 변화 & 의미 표 -->
          <div class="sheet-body flex-1 space-y-4 text-xs">
            <div class="studio-wb-section-title">
              <span>Section 1. 다음 표의 빈칸에 알맞은 과거형과 과거분사형(P.P.) 또는 우리말 뜻을 쓰시오.</span>
              <span class="text-[10px] font-normal text-slate-500">Base - Past - Past Participle</span>
            </div>

            <div class="overflow-hidden border border-slate-300 rounded-lg">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-emerald-900 text-white font-bold text-[11px]">
                    <th class="p-2 border-r border-emerald-800 w-10 text-center">No.</th>
                    <th class="p-2 border-r border-emerald-800 w-28">원형 (Base Form)</th>
                    <th class="p-2 border-r border-emerald-800 w-28">과거형 (Past)</th>
                    <th class="p-2 border-r border-emerald-800 w-28">과거분사 (P.P.)</th>
                    <th class="p-2">대표 한국어 뜻</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
      `;

      words.slice(0, 15).forEach((w, idx) => {
        const isOdd = idx % 2 === 1;
        html += `
          <tr class="${isOdd ? 'bg-slate-50/60' : 'bg-white'}">
            <td class="p-1.5 border-r border-slate-200 text-center font-bold text-slate-500">${idx + 1}</td>
            <td class="p-1.5 border-r border-slate-200 font-bold text-emerald-950">${w.word}</td>
            <td class="p-1.5 border-r border-slate-200 font-mono text-slate-400">[ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]</td>
            <td class="p-1.5 border-r border-slate-200 font-mono text-slate-400">[ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ]</td>
            <td class="p-1.5 text-slate-700 font-medium">${w.meaning}</td>
          </tr>
        `;
      });

      html += `
                </tbody>
              </table>
            </div>

            <!-- Section 2. 기본 문장 완성 영작 -->
            <div class="studio-wb-section-title mt-4">
              <span>Section 2. 주어진 단어를 문맥의 알맞은 시제(현재/과거/완료)로 바꾸어 빈칸을 완성하시오.</span>
              <span class="text-[10px] font-normal text-slate-500">Sentence Completion</span>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              ${words.slice(0, 4).map((w, idx) => `
                <div class="p-2 rounded border border-slate-200 bg-white">
                  <div class="text-[11px] font-serif text-slate-900 leading-snug">
                    <span class="font-bold text-emerald-800">${idx + 1}.</span> ${this.highlightWord(w.example, w.word)}
                  </div>
                  <div class="mt-1 text-[10px] text-slate-500 flex justify-between">
                    <span>제시어: [ <strong>${w.word}</strong> ]</span>
                    <span>뜻: ${w.meaning}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas Middle School Starter 1,000 Companion Series</span>
            <span>${dayKey} Irregular Verbs &amp; Basic Lexicon Matrix</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 신규 특화 부교재 4: ⏱️ 3초 컷 빈출 연어(Collocation) 클리닉 (토익 RC 1,500)
     */
    renderToeicCollocationSheet(dayKey, words) {
      const meta = this.currentBookMeta;

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-blue-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-800 text-white">부교재 1</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">⏱️ ${dayKey} 토익 RC Part 5 3초 컷 빈출 연어(Collocation) 클리닉</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>정기토익 Part 5 만점 대비</div>
              <div class="font-bold text-blue-900 mt-1">학습일: _____년 ___월 ___일</div>
            </div>
          </div>

          <div class="sheet-body flex-1 grid grid-cols-2 gap-3 text-xs">
      `;

      words.slice(0, 16).forEach((w, idx) => {
        html += `
          <div class="p-2.5 rounded-lg border border-blue-200 bg-blue-50/20 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between border-b border-blue-200/70 pb-1 mb-1.5">
                <span class="font-bold text-blue-950">[${idx + 1}] ${w.word}</span>
                <span class="text-[10px] font-bold text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200">${w.pos} ${w.meaning}</span>
              </div>
              <div class="bg-white border border-blue-200 rounded p-1.5 mb-1.5">
                <div class="text-[10.5px] font-black text-blue-900 flex items-center gap-1">
                  <span>⏱️ 3초 컷 짝단어:</span>
                  <span class="font-mono text-slate-900">${w.collocation || w.word}</span>
                </div>
              </div>
              <div class="text-[11px] text-slate-800 font-sans leading-snug">
                "${this.highlightWord(w.example, w.word)}"
              </div>
              <div class="text-[10px] text-slate-500 mt-0.5">${w.translation}</div>
            </div>
            ${(w.nuanceTip && this.isIdiomOrNativeSeries()) ? `
              <div class="mt-1 pt-1 border-t border-dashed border-blue-200 text-[10px] text-blue-800">
                🎯 <strong>출제 족보:</strong> ${w.nuanceTip}
              </div>
            ` : ''}
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas TOEIC RC 1,500 Companion Series</span>
            <span>${dayKey} Part 5 3-Second Speed Collocation Clinic</span>
          </div>
        </div>
      `;
      return html;
    }

    /**
     * 신규 특화 부교재 5: 🎯 파트 5 실전 4지선다 모의 워크북 (토익 RC 1,500)
     */
    renderToeicPart5Sheet(dayKey, words) {
      const meta = this.currentBookMeta;
      const targetQuestions = words.slice(0, 10); // 10문항 정통 토익 Part 5

      let html = `
        <div class="studio-a4-sheet">
          <div class="sheet-header border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-slate-950">부교재 2</span>
                <span class="text-xs font-bold text-slate-500">${meta.title}</span>
              </div>
              <h2 class="text-xl font-black text-slate-900 mt-1">🎯 ${dayKey} 토익 RC Part 5 실전 4지선다 모의 워크북</h2>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>제한 시간: 7분 (문항당 40초)</div>
              <div class="font-bold text-slate-900 mt-1">점수: _____ / 10</div>
            </div>
          </div>

          <div class="sheet-body flex-1 space-y-3.5 text-xs">
            <div class="text-[11px] text-slate-600 bg-slate-100 p-2 rounded font-sans">
              <strong>Directions:</strong> Select the best answer from choices (A), (B), (C), and (D) to complete each sentence.
            </div>
      `;

      targetQuestions.forEach((w, idx) => {
        // Create 4 choices using other words from words array
        const otherWords = words.filter(ow => ow.word !== w.word);
        const distractors = otherWords.slice(idx * 3, idx * 3 + 3).map(ow => ow.word);
        while (distractors.length < 3) distractors.push('require', 'provide', 'submit');

        const choices = [w.word, ...distractors.slice(0, 3)].sort();
        const letters = ['(A)', '(B)', '(C)', '(D)'];
        const blankSentence = w.example.replace(new RegExp(`\\b${w.word}\\b`, 'gi'), '____________');

        html += `
          <div class="p-2.5 rounded border border-slate-200 bg-white">
            <div class="font-serif text-slate-900 text-xs leading-relaxed mb-2">
              <span class="font-sans font-bold text-blue-900 mr-1.5">${101 + idx}.</span>
              <span>${blankSentence}</span>
            </div>
            <div class="grid grid-cols-4 gap-2 text-xs font-sans pl-5 text-slate-800">
              ${choices.map((c, cIdx) => `
                <div class="flex items-center gap-1">
                  <span class="font-bold text-slate-500">${letters[cIdx]}</span>
                  <span class="font-medium">${c}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      });

      html += `
          </div>
          <div class="sheet-footer pt-3 mt-4 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
            <span>Veritas TOEIC RC 1,500 Companion Series</span>
            <span>${dayKey} Part 5 Mock Test Sheet</span>
          </div>
        </div>
      `;
      return html;
    }
    /**
     * 스페셜 부교재 1: 지문 주제 연계 서술형 빈칸 인출 (다큐 문맥 빈칸 드릴)
     * National Geographic Pathways 및 수능/학술 지문 문맥 빈칸 완성 (A4 1장 10단어, 20단어 시 2장 자동 분할 완결)
     */
    renderPassageClozeSheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const chapterTitle = words[0]?.chapterTitle || '';
      const sectionTheme = words[0]?.sectionTheme || meta.title || 'Academic Reading';

      const chunks = [];
      const chunkSize = 10;
      for (let i = 0; i < words.length; i += chunkSize) {
        chunks.push(words.slice(i, i + chunkSize));
      }
      if (chunks.length === 0) chunks.push([]);

      let totalHtml = '';

      chunks.forEach((chunkWords, cIdx) => {
        const isMultiPart = chunks.length > 1;
        const partLabel = isMultiPart ? ` (Part ${cIdx + 1}/${chunks.length})` : '';
        const offset = cIdx * chunkSize;

        let html = `
        <div class="studio-a4-sheet bg-white p-7 text-slate-800 flex flex-col justify-between" style="page-break-after: always; height: 297mm; max-height: 297mm; overflow: hidden; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-indigo-600 pb-3 mb-4">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 bg-indigo-100 text-indigo-700 font-bold rounded text-xs">Pathways Intensive</span>
                  <span class="text-xs text-slate-500 font-medium">${escapeHtml(meta.title || 'Pathways')}</span>
                </div>
                <h1 class="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>🔭 다큐 문맥 빈칸 드릴</span>
                  <span class="text-xs font-normal text-slate-500">(지문 주제 연계 서술형 빈칸 인출)</span>
                </h1>
                <p class="text-xs text-indigo-800 font-semibold mt-0.5">
                  [${dayKey}${partLabel}] ${escapeHtml(chapterTitle ? chapterTitle + ' - ' + sectionTheme : sectionTheme)}
                </p>
              </div>
              <div class="text-right flex flex-col items-end">
                <div class="border border-slate-300 rounded px-2.5 py-1 text-center bg-slate-50 text-xs">
                  <span class="text-slate-400 block text-[10px]">SCORE</span>
                  <span class="font-bold text-slate-700">_____ / ${chunkWords.length}</span>
                </div>
                <span class="text-[10px] text-slate-400 mt-1">Class: ________ Name: ________</span>
              </div>
            </div>

            <!-- 안내 배너 -->
            <div class="bg-indigo-50 border border-indigo-200 rounded-lg p-2.5 mb-3 flex items-center justify-between text-xs text-indigo-900">
              <span class="font-medium">💡 <b>지시문:</b> 내셔널지오그래픽 다큐 및 학술 본문 문맥을 읽고, [우리말 힌트]에 알맞은 핵심 어휘를 정확한 철자와 품사형태로 빈칸에 쓰시오.</span>
              <span class="font-bold text-indigo-700 text-[11px] shrink-0 ml-2">배점: 각 10점</span>
            </div>

            <!-- 10개 문제 리스트 (컴팩트 그리드: 박스 넘침 원천 차단) -->
            <div class="space-y-2.5">
        `;

        chunkWords.forEach((w, idx) => {
          const num = offset + idx + 1;
          const targetWord = w.word;
          const rawExample = w.example || 'No example sentence available.';
          
          const escapedWord = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`\\b${escapedWord}\\b`, 'gi');
          let clozeSentence = rawExample;
          if (regex.test(rawExample)) {
            clozeSentence = rawExample.replace(regex, `<span class="inline-block border-b-2 border-indigo-500 font-mono text-indigo-900 font-bold px-3 mx-1 text-center" style="min-width: 90px;">(${num}) ____________</span>`);
          } else {
            clozeSentence = rawExample + ` <span class="inline-block border-b-2 border-indigo-500 font-mono text-indigo-900 font-bold px-3 mx-1 text-center" style="min-width: 90px;">(${num}) ____________</span>`;
          }

          const firstLetter = targetWord.charAt(0);
          const wordLen = targetWord.length;

          html += `
            <div class="p-2 border border-slate-200 rounded-md bg-slate-50/50 hover:bg-white text-xs leading-relaxed">
              <div class="flex items-start justify-between gap-2">
                <div class="flex-1">
                  <span class="font-black text-indigo-700 mr-1.5">${num}.</span>
                  <span class="text-slate-900 font-serif">${clozeSentence}</span>
                </div>
                <div class="shrink-0 text-right">
                  <span class="inline-block bg-slate-200 text-slate-700 text-[10px] font-mono px-1.5 py-0.5 rounded">힌트: ${firstLetter}___ (${wordLen}자)</span>
                </div>
              </div>
              <div class="mt-1 pl-4 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-1">
                <span><b>[문맥 의미]</b> ${escapeHtml(w.meaning)} <span class="text-slate-400 font-serif italic">(${w.pos})</span></span>
                ${w.collocation ? `<span class="text-indigo-600 font-medium">연어: <i>${escapeHtml(w.collocation)}</i></span>` : ''}
              </div>
            </div>
          `;
        });

        html += `
              </div>
            </div>

            <!-- 푸터 -->
            <div class="sheet-footer pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
              <span>Veritas Pathways Academic Companion Drill Series</span>
              <span>${dayKey}${partLabel} 다큐 문맥 빈칸 인출 드릴</span>
            </div>
          </div>
        `;

        totalHtml += html;
      });

      return totalHtml;
    }
    /**
     * 스페셜 부교재 2: 학술 에세이 직결 필수 연어 정복 (AWL 학술 언어 클리닉)
     * National Geographic Academic Collocations & Phrasal Patterns (A4 1장 10단어, 20단어 시 2장 자동 분할 완결)
     */
    renderCollocationMatchSheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const chapterTitle = words[0]?.chapterTitle || '';
      const sectionTheme = words[0]?.sectionTheme || meta.title || 'Academic Collocations';

      const chunks = [];
      const chunkSize = 10;
      for (let i = 0; i < words.length; i += chunkSize) {
        chunks.push(words.slice(i, i + chunkSize));
      }
      if (chunks.length === 0) chunks.push([]);

      let totalHtml = '';

      chunks.forEach((chunkWords, cIdx) => {
        const isMultiPart = chunks.length > 1;
        const partLabel = isMultiPart ? ` (Part ${cIdx + 1}/${chunks.length})` : '';
        const offset = cIdx * chunkSize;

        let html = `
        <div class="studio-a4-sheet bg-white p-7 text-slate-800 flex flex-col justify-between" style="page-break-after: always; height: 297mm; max-height: 297mm; overflow: hidden; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-teal-600 pb-3 mb-4">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 bg-teal-100 text-teal-800 font-bold rounded text-xs">AWL Essential Clinic</span>
                  <span class="text-xs text-slate-500 font-medium">${escapeHtml(meta.title || 'Pathways')}</span>
                </div>
                <h1 class="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>🔗 AWL 학술 언어 클리닉</span>
                  <span class="text-xs font-normal text-slate-500">(학술 에세이 직결 필수 연어 정복)</span>
                </h1>
                <p class="text-xs text-teal-800 font-semibold mt-0.5">
                  [${dayKey}${partLabel}] ${escapeHtml(chapterTitle ? chapterTitle + ' - ' + sectionTheme : sectionTheme)}
                </p>
              </div>
              <div class="text-right flex flex-col items-end">
                <div class="border border-slate-300 rounded px-2.5 py-1 text-center bg-slate-50 text-xs">
                  <span class="text-slate-400 block text-[10px]">SCORE</span>
                  <span class="font-bold text-slate-700">_____ / 100</span>
                </div>
                <span class="text-[10px] text-slate-400 mt-1">Class: ________ Name: ________</span>
              </div>
            </div>

            <!-- 안내 배너 -->
            <div class="bg-teal-50 border border-teal-200 rounded-lg p-2.5 mb-3 text-xs text-teal-900 leading-normal">
              <b>학술 에세이 훈련 지침:</b> 대학 교양 보고서 및 IELTS/TOEFL Writing에서 감점을 방지하는 고빈도 학술 연어(Academic Collocation)와 전치사 패턴을 익히고, 좌측의 연어 빈칸을 채운 뒤 우측의 우리말 문맥 결합을 완성하시오.
            </div>

            <!-- 2열 카드 그리드: 10개 단어 연어 클리닉 -->
            <div class="grid grid-cols-2 gap-2.5">
        `;

        chunkWords.forEach((w, idx) => {
          const num = offset + idx + 1;
          const collocations = w.collocation ? w.collocation.split(/[,;/]/).map(c => c.trim()).filter(Boolean) : [`use ${w.word}`, `key ${w.word}`];
          const primaryColloc = collocations[0] || `${w.word} pattern`;
          
          const clozeColloc = primaryColloc.replace(new RegExp(`\b${w.word}\b`, 'gi'), '__________');

          html += `
            <div class="border border-slate-200 rounded-lg p-2.5 bg-slate-50/70 hover:bg-white flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between border-b border-slate-200 pb-1 mb-1.5">
                  <span class="font-bold text-teal-800 text-xs">${num}. ${escapeHtml(w.word)}</span>
                  <span class="text-[10px] text-slate-500 font-serif italic">${w.pos} | ${escapeHtml(w.meaning)}</span>
                </div>
                
                <!-- 필수 연어 공식 -->
                <div class="bg-white border border-teal-100 rounded px-2 py-1 mb-1.5">
                  <div class="text-[10px] font-bold text-teal-700 flex items-center gap-1">
                    <span>🎯 학술 연어 공식:</span>
                    <span class="font-mono text-slate-900 font-semibold">${clozeColloc}</span>
                  </div>
                </div>

                <!-- 문맥 결합 작문 -->
                <div class="text-[11px] text-slate-700 leading-snug">
                  <p class="font-serif text-slate-800 italic text-[10.5px]">"${escapeHtml(w.example)}"</p>
                </div>
              </div>

              <!-- 하단 인출 체크박스 -->
              <div class="mt-2 pt-1 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500">
                <span class="font-mono">정답: <span class="border-b border-slate-400 px-3 inline-block"></span></span>
                <span class="flex items-center gap-1">
                  <input type="checkbox" class="w-3 h-3 text-teal-600 rounded"> 암기 완료
                </span>
              </div>
            </div>
          `;
        });

        html += `
              </div>
            </div>

            <!-- 푸터 -->
            <div class="sheet-footer pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
              <span>Veritas Pathways AWL Academic Collocation Series</span>
              <span>${dayKey}${partLabel} 학술 에세이 직결 필수 연어 정복</span>
            </div>
          </div>
        `;

        totalHtml += html;
      });

      return totalHtml;
    }
    /**
     * 스페셜 부교재 3: 지문 직전 초압축 족보 (A4 1장 10단어, 20단어 시 2장 자동 분할 초고속 복습 시트)
     * Pathways 및 중등/고등 독해 교재를 위해 지문/Day별 A4 1장에 딱 10단어씩 배치 (박스 및 텍스트 넘침 0%)
     */
    renderPathwaysCramSheet(dayKey, words, seriesKey) {
      const meta = this.currentBookMeta || {};
      const chapterTitle = words[0]?.chapterTitle || '';
      const sectionTheme = words[0]?.sectionTheme || meta.title || 'Academic Reading';

      const chunks = [];
      const chunkSize = 10;
      for (let i = 0; i < words.length; i += chunkSize) {
        chunks.push(words.slice(i, i + chunkSize));
      }
      if (chunks.length === 0) chunks.push([]);

      let totalHtml = '';

      chunks.forEach((chunkWords, cIdx) => {
        const isMultiPart = chunks.length > 1;
        const partLabel = isMultiPart ? ` (Part ${cIdx + 1}/${chunks.length})` : '';
        const offset = cIdx * chunkSize;

        let html = `
        <div class="studio-a4-sheet bg-white p-7 text-slate-800 flex flex-col justify-between" style="page-break-after: always; height: 297mm; max-height: 297mm; overflow: hidden; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-amber-500 pb-3 mb-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold rounded text-xs">A4 1장 10단어 초고속 복습</span>
                  <span class="text-xs text-slate-500 font-medium">${escapeHtml(meta.title || 'Pathways')}</span>
                </div>
                <h1 class="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>⚡ 지문 직전 초압축 족보</span>
                  <span class="text-xs font-normal text-slate-500">${seriesKey === 'oxford' ? '(1장 10단어 핵심 어휘 및 공식 실전 예문 총망라)' : '(1장 10단어 핵심 어휘·연어·뉘앙스 총망라)'}</span>
                </h1>
                <p class="text-xs text-amber-800 font-semibold mt-0.5">
                  [${dayKey}${partLabel}] ${escapeHtml(chapterTitle ? chapterTitle + ' - ' + sectionTheme : sectionTheme)}
                </p>
              </div>
              <div class="text-right">
                <div class="text-[10px] text-slate-400">Class: ________ Name: ________</div>
                <div class="text-xs font-bold text-amber-700 mt-1">${chunkWords.length} Words Quick Mastery</div>
              </div>
            </div>

            <!-- 10단어 고밀도 테이블 (A4 1장에 정확히 10행으로 완벽 맞춤) -->
            <div class="border border-slate-300 rounded-lg overflow-hidden shadow-sm">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 border-b border-slate-300 text-[11px] font-bold">
                    <th class="py-1.5 px-2.5 w-8 text-center">No</th>
                    <th class="py-1.5 px-3 w-36">어휘 (품사 / 발음)</th>
                    <th class="py-1.5 px-3 w-40">핵심 의미</th>
                    <th class="py-1.5 px-3">${seriesKey === 'oxford' ? '옥스퍼드 공식 대표 예문 &amp; 해석' : '학술 필수 연어 &amp; 다큐 대표 예문'}</th>
                    <th class="py-1.5 px-2 w-14 text-center">체크</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
        `;

        chunkWords.forEach((w, idx) => {
          const num = offset + idx + 1;
          const rowBg = idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white';
          const pronunciation = w.pronunciation ? `<span class="text-slate-400 font-mono text-[10px]">[${escapeHtml(w.pronunciation)}]</span>` : '';
          const nuance = w.nuanceTip ? `<span class="inline-block bg-amber-50 text-amber-800 text-[10px] px-1 py-0.2 rounded font-sans ml-1">Tip: ${escapeHtml(w.nuanceTip)}</span>` : '';

          html += `
            <tr class="${rowBg} hover:bg-amber-50/40">
              <td class="py-2 px-2.5 text-center font-bold text-slate-400 text-xs">${num}</td>
              <td class="py-2 px-3 align-top">
                <div class="font-bold text-slate-900 text-sm tracking-tight">${escapeHtml(w.word)}</div>
                <div class="text-[10px] text-slate-500 font-serif italic">${escapeHtml(w.pos)} ${pronunciation}</div>
              </td>
              <td class="py-2 px-3 align-top">
                <div class="font-semibold text-slate-800">${escapeHtml(w.meaning)}</div>
              </td>
              <td class="py-2 px-3 align-top leading-tight">
                ${(w.collocation && seriesKey !== 'oxford') ? `<div class="text-[10.5px] font-bold text-indigo-700 mb-0.5">🔗 ${escapeHtml(w.collocation)}</div>` : ''}
                <div class="text-[11px] text-slate-600 font-serif italic">"${escapeHtml(w.example)}"</div>
                <div class="text-[10px] text-slate-400 mt-0.5">${escapeHtml(w.exampleMeaning || '')}</div>
              </td>
              <td class="py-2 px-2 text-center align-middle">
                <div class="flex flex-col items-center gap-1">
                  <input type="checkbox" class="w-3.5 h-3.5 text-amber-600 rounded">
                  <span class="text-[9px] text-slate-400">1회</span>
                </div>
              </td>
            </tr>
          `;
        });

        html += `
                </tbody>
              </table>
            </div>

            <!-- 하단 복습 코너: 스피드 인출 테스트 -->
            <div class="mt-3 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <div class="text-[11px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>⚡ 지문 읽기 직전 3분 스피드 셀프 테스트</span>
                <span class="text-[10px] text-slate-400">뜻을 가리고 영어 단어를 말해보세요!</span>
              </div>
              <div class="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                ${chunkWords.map((w, i) => `
                  <div class="bg-white border border-slate-200 rounded p-1">
                    <span class="text-slate-400 block">${offset + i + 1}</span>
                    <span class="font-bold text-slate-800 block truncate" title="${escapeHtml(w.word)}">${escapeHtml(w.word)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 푸터 -->
          <div class="sheet-footer pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
            <span>Veritas Pathways Academic Cram Sheet Series</span>
            <span>${dayKey}${partLabel} 지문 직전 초압축 족보</span>
          </div>
        </div>
        `;

        totalHtml += html;
      });

      return totalHtml;
    }


    /**
     * Oxford 특화 부교재: CEFR 레벨별 어휘 인출 드릴 (A4 1장 10문항 완결)
     * Oxford 3000™ & 5000™ 코퍼스 예문 기반 서술형 빈칸 인출 테스트 (박스 넘침 0%)
     */
    renderCefrDrillSheet(dayKey, words) {
      const meta = this.currentBookMeta || {};
      const chapterTitle = words[0]?.chapterTitle || `${meta.badge || 'Oxford'} Core Drill`;
      const sectionTheme = words[0]?.sectionTheme || meta.title || 'Oxford Academic Lexicon';

      let html = `
        <div class="studio-a4-sheet bg-white p-7 text-slate-800 flex flex-col justify-between" style="page-break-after: always; height: 297mm; max-height: 297mm; overflow: hidden; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-indigo-900 pb-3 mb-4">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 bg-indigo-950 text-amber-300 font-bold rounded text-xs">Oxford 3000™ &amp; 5000™</span>
                  <span class="text-xs text-slate-500 font-medium">${escapeHtml(meta.title || 'Oxford Lexicon')}</span>
                </div>
                <h1 class="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>🎯 CEFR 레벨별 어휘 인출 드릴</span>
                  <span class="text-xs font-normal text-slate-500">(코퍼스 예문 연계 서술형 빈칸 인출)</span>
                </h1>
                <p class="text-xs text-indigo-900 font-semibold mt-0.5">
                  [${dayKey}] ${escapeHtml(chapterTitle)} • ${escapeHtml(sectionTheme)}
                </p>
              </div>
              <div class="text-right flex flex-col items-end">
                <div class="border border-slate-300 rounded px-2.5 py-1 text-center bg-slate-50 text-xs">
                  <span class="text-slate-400 block text-[10px]">SCORE</span>
                  <span class="font-bold text-indigo-950">_____ / 100</span>
                </div>
                <span class="text-[10px] text-slate-400 mt-1">Class: ________ Name: ________</span>
              </div>
            </div>

            <!-- 안내 배너 -->
            <div class="bg-indigo-50/80 border border-indigo-200 rounded-lg p-2.5 mb-3 flex items-center justify-between text-xs text-indigo-950">
              <span class="font-medium">💡 <b>지시문:</b> 옥스퍼드 코퍼스 예문의 문맥을 파악하고, [우리말 뜻]과 [CEFR 레벨]에 부합하는 표제어를 정확한 철자로 빈칸에 쓰시오.</span>
              <span class="font-bold text-indigo-700 text-[11px] shrink-0 ml-2">배점: 각 10점</span>
            </div>

            <!-- 10개 문제 리스트 (컴팩트 그리드: 박스 넘침 0%) -->
            <div class="space-y-2.5">
      `;

      words.slice(0, 10).forEach((w, idx) => {
        const num = idx + 1;
        const targetWord = w.word;
        const rawExample = w.example || 'Example sentence not provided.';
        const escapedWord = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedWord}\\b`, 'gi');
        
        let clozeSentence = rawExample;
        if (regex.test(rawExample)) {
          clozeSentence = rawExample.replace(regex, `<span class="inline-block border-b-2 border-indigo-700 font-mono text-indigo-950 font-bold px-3 mx-1 text-center" style="min-width: 90px;">(${num}) ____________</span>`);
        } else {
          clozeSentence = rawExample + ` <span class="inline-block border-b-2 border-indigo-700 font-mono text-indigo-950 font-bold px-3 mx-1 text-center" style="min-width: 90px;">(${num}) ____________</span>`;
        }

        const firstLetter = targetWord.charAt(0);
        const wordLen = targetWord.length;
        const cefrBadge = w.cefr ? `<span class="px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 font-bold text-[9px] mr-1.5">${escapeHtml(w.cefr)}</span>` : '';

        html += `
          <div class="p-2 border border-slate-200 rounded-md bg-slate-50/60 hover:bg-white text-xs leading-relaxed">
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1">
                ${cefrBadge}
                <span class="font-black text-indigo-900 mr-1">${num}.</span>
                <span class="text-slate-900 font-serif">${clozeSentence}</span>
              </div>
              <div class="shrink-0 text-right">
                <span class="inline-block bg-slate-200 text-slate-700 text-[10px] font-mono px-1.5 py-0.5 rounded">힌트: ${firstLetter}___ (${wordLen}자)</span>
              </div>
            </div>
            <div class="mt-1 pl-4 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-1">
              <span><b>[문맥 의미]</b> ${escapeHtml(w.meaning)} <span class="text-slate-400 font-serif italic">(${escapeHtml(w.pos)})</span></span>
              
            </div>
          </div>
        `;
      });

      html += `
            </div>
          </div>

          <!-- 푸터 -->
          <div class="sheet-footer pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
            <span>Veritas Oxford 3000™ &amp; 5000™ Companion Drill Series</span>
            <span>${dayKey} CEFR 레벨별 어휘 인출 드릴 (A4 1장 완결)</span>
          </div>
        </div>
      `;

      return html;
    }

        // =========================================================================
    // 📝 범용 만능 영어 학습 공책 시스템 (4대 표준 공통 템플릿)
    // 1. voca_recall: 에빙하우스 3단 보카 암기 & 인출 노트
    // 2. cornell_syntax: 코넬식 영문법 & 구문 독해 분석 노트
    // 3. voca_clinic: 어휘 확장 & 오답 클리닉 마스터 노트
    // 4. general_ruled: 빈 일반 영어 공책 (정통 4선 영어 쓰기 공책 - Option A)
    // =========================================================================

    setNoteTemplate(tmplKey) {
      this.currentNoteTemplate = tmplKey;
      this.renderModal();
      if (window.lucide) window.lucide.createIcons();
    }

    toggleNotePrintMode() {
      this.notePrintMode = (this.notePrintMode === 'blank') ? 'content' : 'blank';
      this.renderModal();
      if (window.lucide) window.lucide.createIcons();
    }

    getNoteStorageKey(dayKey, tmplKey) {
      const bookId = this.currentBookId || 'default';
      return `veritas_notes_${bookId}_${dayKey}_${tmplKey}`;
    }

    getSavedNoteData(dayKey, tmplKey) {
      try {
        const raw = localStorage.getItem(this.getNoteStorageKey(dayKey, tmplKey));
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    autoSaveNote(dayKey, tmplKey, fieldId, value) {
      try {
        const key = this.getNoteStorageKey(dayKey, tmplKey);
        const data = this.getSavedNoteData(dayKey, tmplKey);
        data[fieldId] = value;
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
        console.warn('Note auto-save failed:', e);
      }
    }

    autoPopulateNoteWords() {
      const dayKey = (this.selectedDay === 'ALL') ? Object.keys(this.groupedDays)[0] : this.selectedDay;
      const words = this.groupedDays[dayKey] || [];
      if (words.length === 0) {
        alert('가져올 단어 데이터가 없습니다.');
        return;
      }

      const tmpl = this.currentNoteTemplate || 'voca_recall';
      const key = this.getNoteStorageKey(dayKey, tmpl);
      const data = this.getSavedNoteData(dayKey, tmpl);

      if (tmpl === 'voca_recall') {
        words.slice(0, 25).forEach((w, idx) => {
          data[`vr_word_${idx}`] = w.word || '';
          data[`vr_meaning_${idx}`] = `${w.pos ? '(' + w.pos + ') ' : ''}${w.meaning || ''}`;
          if (w.example) data[`vr_ex_${idx}`] = w.example;
        });
      } else if (tmpl === 'cornell_syntax') {
        const cueList = words.slice(0, 8).map(w => `• ${w.word}: ${w.meaning}`).join('\n');
        data['cornell_cue'] = cueList;
        const notesList = words.slice(0, 5).filter(w => w.example).map(w => `[${w.word}]\n${w.example}\n(${w.example_kr || w.meaning})`).join('\n\n');
        data['cornell_notes'] = notesList;
        data['cornell_summary'] = `${dayKey} 핵심 ${words.length}단어 주요 구문 및 어법 포인트 총정리.`;
      } else if (tmpl === 'voca_clinic') {
        words.slice(0, 8).forEach((w, idx) => {
          data[`vc_word_${idx}`] = w.word || '';
          data[`vc_meaning_${idx}`] = w.meaning || '';
          data[`vc_ex_${idx}`] = w.example || '';
        });
      } else if (tmpl === 'general_ruled') {
        words.slice(0, 14).forEach((w, idx) => {
          data[`gr_line_${idx}`] = `${w.word} : ${w.meaning}`;
        });
      }

      localStorage.setItem(key, JSON.stringify(data));
      this.refreshPaper();
      console.log('BookStudio autoPopulateNoteWords complete: ' + dayKey);
    }

    clearCurrentDayNote() {
      const dayKey = (this.selectedDay === 'ALL') ? Object.keys(this.groupedDays)[0] : this.selectedDay;
      const tmpl = this.currentNoteTemplate || 'voca_recall';
      if (!confirm(`[${dayKey}] 현재 공책의 모든 필기 내용을 초기화하시겠습니까?`)) return;
      localStorage.removeItem(this.getNoteStorageKey(dayKey, tmpl));
      this.refreshPaper();
    }

    renderStudyNoteSheet(dayKey, words, templateType) {
      const saved = this.getSavedNoteData(dayKey, templateType);

      if (templateType === 'cornell_syntax') {
        return this.renderCornellSyntaxNoteSheet(dayKey, words, saved);
      } else if (templateType === 'voca_clinic') {
        return this.renderVocaClinicNoteSheet(dayKey, words, saved);
      } else if (templateType === 'general_ruled') {
        return this.renderGeneralRuledNoteSheet(dayKey, words, saved);
      } else {
        return this.renderVocaRecallNoteSheet(dayKey, words, saved);
      }
    }

    /**
     * 템플릿 1: 🗂️ 에빙하우스 3단 보카 암기 & 인출 노트 (3-Step Active Recall Voca Note)
     */
    renderVocaRecallNoteSheet(dayKey, words, saved) {
      const meta = this.currentBookMeta || {};
      const isBlank = (this.notePrintMode === 'blank');
      const maxWords = 22;
      const rows = [];
      const count = Math.max(words.length, maxWords);

      for (let i = 0; i < maxWords; i++) {
        const w = words[i] || {};
        const wordVal = isBlank ? '' : (saved[`vr_word_${i}`] !== undefined ? saved[`vr_word_${i}`] : (w.word || ''));
        const meanVal = isBlank ? '' : (saved[`vr_meaning_${i}`] !== undefined ? saved[`vr_meaning_${i}`] : (w.meaning ? `${w.pos ? '(' + w.pos + ') ' : ''}${w.meaning}` : ''));
        const exVal = isBlank ? '' : (saved[`vr_ex_${i}`] || '');
        const chk1 = saved[`vr_chk1_${i}`] ? 'checked' : '';
        const chk2 = saved[`vr_chk2_${i}`] ? 'checked' : '';
        const chk3 = saved[`vr_chk3_${i}`] ? 'checked' : '';

        rows.push(`
          <tr class="border-b border-slate-200 text-xs">
            <td class="py-1 px-1.5 font-mono text-slate-400 text-center w-7 border-r border-slate-200">${String(i + 1).padStart(2, '0')}</td>
            <!-- 1열: 단어 & 발음 -->
            <td class="py-1 px-2 border-r border-slate-200 w-[28%] font-serif">
              <input type="text" placeholder="Word & POS" value="${escapeHtml(wordVal)}"
                class="w-full bg-transparent border-none outline-none font-bold text-slate-900 focus:bg-amber-50 rounded"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_word_${i}', this.value)" />
            </td>
            <!-- 2열: 우리말 뜻 & 연상 힌트 -->
            <td class="py-1 px-2 border-r border-slate-200 w-[38%]">
              <input type="text" placeholder="Meaning / Mnemonic Clue" value="${escapeHtml(meanVal)}"
                class="w-full bg-transparent border-none outline-none text-slate-800 focus:bg-amber-50 rounded"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_meaning_${i}', this.value)" />
            </td>
            <!-- 3열: 3회 인출 체크박스 & 철자 쓰기 -->
            <td class="py-1 px-2 w-[34%]">
              <div class="flex items-center justify-between gap-1">
                <input type="text" placeholder="Active Recall Practice" value="${escapeHtml(exVal)}"
                  class="flex-1 bg-transparent border-none outline-none font-mono text-[11px] text-indigo-900 font-semibold focus:bg-amber-50 rounded"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_ex_${i}', this.value)" />
                <div class="flex items-center gap-1 shrink-0 text-[10px] font-mono text-slate-400">
                  <label class="cursor-pointer inline-flex items-center gap-0.5"><input type="checkbox" ${chk1} onchange="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_chk1_${i}', this.checked)" class="rounded w-3 h-3 text-indigo-600 cursor-pointer" /><span class="text-[9px]">1D</span></label>
                  <label class="cursor-pointer inline-flex items-center gap-0.5"><input type="checkbox" ${chk2} onchange="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_chk2_${i}', this.checked)" class="rounded w-3 h-3 text-indigo-600 cursor-pointer" /><span class="text-[9px]">7D</span></label>
                  <label class="cursor-pointer inline-flex items-center gap-0.5"><input type="checkbox" ${chk3} onchange="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_recall', 'vr_chk3_${i}', this.checked)" class="rounded w-3 h-3 text-indigo-600 cursor-pointer" /><span class="text-[9px]">30D</span></label>
                </div>
              </div>
            </td>
          </tr>
        `);
      }

      return `
        <div class="paper-sheet a4-page bg-white text-slate-900 shadow-xl mx-auto my-6 p-6 font-sans relative flex flex-col justify-between" style="min-height: 297mm; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-indigo-900 pb-3 mb-2">
              <div>
                <span class="inline-block bg-indigo-950 text-amber-300 font-serif font-black text-[11px] px-2.5 py-0.5 rounded tracking-wider uppercase mb-1">
                  Active Recall Voca Notebook • ${meta.title || 'Veritas English'}
                </span>
                <h2 class="text-xl font-serif font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>${dayKey} 3단 보카 암기 &amp; 주기 인출 노트</span>
                </h2>
              </div>
              <div class="text-right text-xs font-mono text-slate-500 space-y-0.5">
                <div>Date: <span class="border-b border-slate-300 inline-block w-24 text-center">${new Date().toISOString().slice(0, 10)}</span></div>
                <div>Review: <span class="font-bold text-indigo-700">[1일] [7일] [30일]</span></div>
              </div>
            </div>

            <!-- 안내 가이드 -->
            <div class="no-print bg-indigo-50/70 border border-indigo-200 rounded-lg p-2 mb-2 flex items-center justify-between text-xs text-indigo-900">
              <span>💡 <b>3단 접기 활용법:</b> 종이를 세로 3단으로 접어 단어/뜻을 가리며 자가 테스트하세요. 우측 1D·7D·30D 체크박스는 복습 주기에 맞춰 체크합니다.</span>
              <span class="text-[11px] font-mono text-indigo-600">A4 1장 최적화 (22단어 수납)</span>
            </div>

            <!-- 3열 테이블 -->
            <table class="w-full border border-slate-200 border-collapse table-fixed">
              <thead>
                <tr class="bg-slate-100 text-[11px] font-bold text-slate-700 border-b border-slate-300">
                  <th class="py-1.5 w-7 text-center border-r border-slate-300">No</th>
                  <th class="py-1.5 px-2 text-left border-r border-slate-300 w-[28%]">단어 &amp; 품사 (Word &amp; POS)</th>
                  <th class="py-1.5 px-2 text-left border-r border-slate-300 w-[38%]">우리말 뜻 &amp; 연상 힌트 (Meaning &amp; Clue)</th>
                  <th class="py-1.5 px-2 text-left w-[34%]">3회 인출 체크 &amp; 철자 연습 (Recall Practice)</th>
                </tr>
              </thead>
              <tbody>
                ${rows.join('')}
              </tbody>
            </table>
          </div>

          <!-- 푸터 -->
          <div class="pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>Veritas Active Recall Notebook • 3-Step Memorization System</span>
            <span>${dayKey} (Page 1/1)</span>
          </div>
        </div>
      `;
    }

    /**
     * 템플릿 2: 📐 코넬식 영문법 & 구문 독해 분석 노트 (Universal Cornell Syntax & Grammar Note)
     */
    renderCornellSyntaxNoteSheet(dayKey, words, saved) {
      const meta = this.currentBookMeta || {};
      const isBlank = (this.notePrintMode === 'blank');
      const valGoal = isBlank ? '' : (saved['cornell_goal'] || '');
      const valCue = isBlank ? '' : (saved['cornell_cue'] || '');
      const valNotes = isBlank ? '' : (saved['cornell_notes'] || '');
      const valSummary = isBlank ? '' : (saved['cornell_summary'] || '');

      return `
        <div class="paper-sheet a4-page bg-white text-slate-900 shadow-xl mx-auto my-6 p-6 font-sans relative flex flex-col justify-between" style="min-height: 297mm; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-slate-800 pb-3 mb-2">
              <div>
                <span class="inline-block bg-slate-900 text-amber-300 font-serif font-black text-[11px] px-2.5 py-0.5 rounded tracking-wider uppercase mb-1">
                  Cornell Note-taking System • ${meta.title || 'Veritas English'}
                </span>
                <h2 class="text-xl font-serif font-black text-slate-900 tracking-tight">
                  ${dayKey} 코넬식 영문법 &amp; 구문 독해 분석 노트
                </h2>
              </div>
              <div class="text-right text-xs font-mono text-slate-500 space-y-0.5">
                <div>Date: <span class="border-b border-slate-300 inline-block w-24 text-center">${new Date().toISOString().slice(0, 10)}</span></div>
                <div>Topic: <span class="border-b border-slate-300 inline-block w-28 text-center">${dayKey} Grammar &amp; Syntax</span></div>
              </div>
            </div>

            <!-- 학습 목표 필기 바 -->
            <div class="p-2 mb-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 text-xs">
              <span class="font-bold text-indigo-900 shrink-0 font-serif">🎯 오늘의 학습 목표 / 핵심 문법:</span>
              <input type="text" placeholder="ex: 관계대명사 that vs what의 차이점 및 주어-동사 수일치 구문 분석"
                value="${escapeHtml(valGoal)}"
                class="flex-1 bg-transparent border-none outline-none font-medium text-slate-800"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'cornell_syntax', 'cornell_goal', this.value)" />
            </div>

            <!-- 코넬 2열 본문 그리드 -->
            <div class="border border-slate-300 rounded-lg overflow-hidden flex min-h-[580px]">
              <!-- 좌측 큐(Cue) 컬럼 (28%) -->
              <div class="w-[28%] bg-slate-50/70 border-r border-slate-300 p-3 flex flex-col justify-between">
                <div>
                  <div class="border-b border-slate-200 pb-1 mb-2">
                    <span class="text-[11px] font-serif font-black text-slate-800 tracking-wider uppercase block">🔑 CUE COLUMN</span>
                    <span class="text-[10px] text-slate-500 font-sans">핵심 키워드 / 질문 / 문법 공식</span>
                  </div>
                  <textarea placeholder="• 핵심 어휘 및 숙어&#10;• 문법 공식 (S+V+O+C)&#10;• 헷갈리는 질문들&#10;• 시험 주의 포인트..."
                    class="w-full bg-transparent border-none outline-none font-serif text-xs text-slate-900 leading-relaxed resize-none h-[490px]"
                    oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'cornell_syntax', 'cornell_cue', this.value)">${escapeHtml(valCue)}</textarea>
                </div>
              </div>

              <!-- 우측 메인 필기(Notes) 컬럼 (72%) -->
              <div class="w-[72%] p-3.5 flex flex-col justify-between bg-white">
                <div>
                  <div class="border-b border-slate-200 pb-1 mb-2">
                    <span class="text-[11px] font-serif font-black text-indigo-950 tracking-wider uppercase block">📝 MAIN NOTES &amp; SYNTAX DISSECTION</span>
                    <span class="text-[10px] text-slate-500 font-sans">문장 성분(S, V, O, C) 끊어읽기 / 직독직해 / 상세 필기</span>
                  </div>
                  <textarea placeholder="[구문 분석 & 직독직해 필기 공간]&#10;&#10;S: The newly implemented policy&#10;V: will mitigate&#10;O: the severe economic risk [facing small businesses].&#10;&#10;[직독직해]&#10;새롭게 시행된 정책은 / 완화할 것이다 / 심각한 경제적 위험을 / [소상공인들이 직면한]."
                    class="w-full bg-transparent border-none outline-none font-serif text-xs text-slate-900 leading-relaxed resize-none h-[490px]"
                    oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'cornell_syntax', 'cornell_notes', this.value)">${escapeHtml(valNotes)}</textarea>
                </div>
              </div>
            </div>

            <!-- 하단 요약(Summary) 바 -->
            <div class="mt-2.5 p-3 rounded-lg bg-amber-50/70 border border-amber-200">
              <span class="text-[11px] font-serif font-black text-amber-950 block mb-1">
                💡 SUMMARY (오늘 학습한 핵심 내용 1문장 압축 정리)
              </span>
              <textarea placeholder="오늘 배운 구문 또는 문법의 가장 중요한 결론을 1~2문장으로 요약하세요."
                class="w-full bg-transparent border-none outline-none font-serif text-xs text-amber-950 leading-relaxed resize-none" rows="2"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'cornell_syntax', 'cornell_summary', this.value)">${escapeHtml(valSummary)}</textarea>
            </div>
          </div>

          <!-- 푸터 -->
          <div class="pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>Veritas Cornell Syntax Notebook • Systematic English Learning</span>
            <span>${dayKey} (Page 1/1)</span>
          </div>
        </div>
      `;
    }

    /**
     * 템플릿 3: 🔍 어휘 확장 & 오답 클리닉 마스터 노트 (Vocabulary Expansion & Clinic Note)
     */
    renderVocaClinicNoteSheet(dayKey, words, saved) {
      const meta = this.currentBookMeta || {};
      const isBlank = (this.notePrintMode === 'blank');
      const cards = [];

      for (let i = 0; i < 8; i++) {
        const w = words[i] || {};
        const wordVal = isBlank ? '' : (saved[`vc_word_${i}`] !== undefined ? saved[`vc_word_${i}`] : (w.word || ''));
        const reasonVal = isBlank ? '' : (saved[`vc_reason_${i}`] || '');
        const synVal = isBlank ? '' : (saved[`vc_syn_${i}`] || '');
        const antVal = isBlank ? '' : (saved[`vc_ant_${i}`] || '');
        const derVal = isBlank ? '' : (saved[`vc_der_${i}`] || '');
        const colVal = isBlank ? '' : (saved[`vc_col_${i}`] || '');
        const exVal = isBlank ? '' : (saved[`vc_ex_${i}`] !== undefined ? saved[`vc_ex_${i}`] : (w.example || ''));
        const chk = saved[`vc_chk_${i}`] ? 'checked' : '';

        cards.push(`
          <div class="border border-slate-300 rounded-lg p-2.5 bg-slate-50/50 flex flex-col justify-between text-xs space-y-1.5">
            <!-- 카드 헤더: 표제어 + 오답 원인 -->
            <div class="flex items-center justify-between border-b border-slate-200 pb-1 gap-2">
              <div class="flex items-center gap-1.5 flex-1">
                <span class="w-5 h-5 rounded-full bg-slate-800 text-white font-mono text-[10px] flex items-center justify-center font-bold shrink-0">${i + 1}</span>
                <input type="text" placeholder="표제어 (Target Word)" value="${escapeHtml(wordVal)}"
                  class="font-serif font-black text-slate-900 bg-transparent border-none outline-none text-xs w-32 focus:bg-amber-50 rounded"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_word_${i}', this.value)" />
              </div>
              <div class="flex items-center gap-1">
                <label class="inline-flex items-center gap-1 text-[10px] font-serif text-slate-500 cursor-pointer">
                  <input type="checkbox" ${chk} onchange="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_chk_${i}', this.checked)" class="rounded w-3 h-3 text-emerald-600 cursor-pointer" />
                  <span>체화</span>
                </label>
              </div>
            </div>

            <!-- 오답 및 헷갈린 이유 기록 -->
            <div class="bg-rose-50/70 border border-rose-200 rounded px-2 py-0.5 text-[11px] flex items-center gap-1">
              <span class="text-rose-700 font-bold shrink-0">⚠️ 오답 원인:</span>
              <input type="text" placeholder="ex: 철자 혼동, 다의어 뜻 착각, 전치사 오용..." value="${escapeHtml(reasonVal)}"
                class="w-full bg-transparent border-none outline-none text-rose-950 font-medium"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_reason_${i}', this.value)" />
            </div>

            <!-- 4각 확장 매핑 -->
            <div class="grid grid-cols-2 gap-1 text-[10px] bg-white border border-slate-200 rounded p-1.5">
              <div class="flex items-center gap-1">
                <span class="text-indigo-600 font-bold shrink-0">유의어:</span>
                <input type="text" placeholder="Synonyms" value="${escapeHtml(synVal)}"
                  class="w-full bg-transparent border-none outline-none font-serif text-slate-800"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_syn_${i}', this.value)" />
              </div>
              <div class="flex items-center gap-1">
                <span class="text-rose-600 font-bold shrink-0">반의어:</span>
                <input type="text" placeholder="Antonyms" value="${escapeHtml(antVal)}"
                  class="w-full bg-transparent border-none outline-none font-serif text-slate-800"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_ant_${i}', this.value)" />
              </div>
              <div class="flex items-center gap-1">
                <span class="text-emerald-600 font-bold shrink-0">파생어:</span>
                <input type="text" placeholder="Derivatives" value="${escapeHtml(derVal)}"
                  class="w-full bg-transparent border-none outline-none font-serif text-slate-800"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_der_${i}', this.value)" />
              </div>
              <div class="flex items-center gap-1">
                <span class="text-amber-600 font-bold shrink-0">짝단어:</span>
                <input type="text" placeholder="Collocation" value="${escapeHtml(colVal)}"
                  class="w-full bg-transparent border-none outline-none font-serif text-slate-800"
                  oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_col_${i}', this.value)" />
              </div>
            </div>

            <!-- 교정 예문 직접 쓰기 -->
            <div class="pt-0.5">
              <span class="text-[9px] font-bold text-slate-400 block mb-0.5">✍️ 올바른 문맥 예문 직접 쓰기:</span>
              <input type="text" placeholder="정확한 예문을 직접 작성해보세요" value="${escapeHtml(exVal)}"
                class="w-full bg-white border border-slate-200 rounded px-2 py-0.5 font-serif text-[11px] text-slate-900 focus:bg-amber-50 outline-none"
                oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'voca_clinic', 'vc_ex_${i}', this.value)" />
            </div>
          </div>
        `);
      }

      return `
        <div class="paper-sheet a4-page bg-white text-slate-900 shadow-xl mx-auto my-6 p-6 font-sans relative flex flex-col justify-between" style="min-height: 297mm; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-slate-900 pb-3 mb-2.5">
              <div>
                <span class="inline-block bg-slate-900 text-amber-300 font-serif font-black text-[11px] px-2.5 py-0.5 rounded tracking-wider uppercase mb-1">
                  Vocabulary Clinic &amp; Expansion • ${meta.title || 'Veritas English'}
                </span>
                <h2 class="text-xl font-serif font-black text-slate-900 tracking-tight">
                  ${dayKey} 어휘 확장 &amp; 오답 클리닉 마스터 노트
                </h2>
              </div>
              <div class="text-right text-xs font-mono text-slate-500 space-y-0.5">
                <div>Date: <span class="border-b border-slate-300 inline-block w-24 text-center">${new Date().toISOString().slice(0, 10)}</span></div>
                <div>Target: <span class="font-bold text-slate-700">취약 어휘 8선 심층 분석</span></div>
              </div>
            </div>

            <!-- 2열 x 4행 그리드 -->
            <div class="grid grid-cols-2 gap-2.5">
              ${cards.join('')}
            </div>
          </div>

          <!-- 푸터 -->
          <div class="pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>Veritas Vocabulary Expansion &amp; Clinic Note</span>
            <span>${dayKey} (Page 1/1)</span>
          </div>
        </div>
      `;
    }

    /**
     * 템플릿 4: 📝 빈 일반 영어 공책 (정통 4선 영어 쓰기 공책 - Option A)
     * Standard 4-Line English Handwriting Practice Notebook
     */
    renderGeneralRuledNoteSheet(dayKey, words, saved) {
      const meta = this.currentBookMeta || {};
      const isBlank = (this.notePrintMode === 'blank');
      const staves = [];
      const totalStaves = 14;

      for (let i = 0; i < totalStaves; i++) {
        const val = isBlank ? '' : (saved[`gr_line_${i}`] || '');
        const num = String(i + 1).padStart(2, '0');

        staves.push(`
          <div class="relative w-full h-[48px] my-1 border-b border-slate-300">
            <!-- 4선 가이드라인 -->
            <!-- Line 1: Top Ascender Line (Slate 300) -->
            <div class="absolute top-[8px] left-7 right-0 border-t border-slate-300 pointer-events-none"></div>
            <!-- Line 2: Midline / Mean Line (Dashed Slate 300) -->
            <div class="absolute top-[20px] left-7 right-0 border-t border-dashed border-slate-300 pointer-events-none"></div>
            <!-- Line 3: Baseline / 기준선 (Red solid line) -->
            <div class="absolute top-[32px] left-7 right-0 border-t-2 border-rose-500 pointer-events-none"></div>
            <!-- Line 4: Bottom Descender Line (Slate 300) -->
            <div class="absolute top-[44px] left-7 right-0 border-t border-slate-300 pointer-events-none"></div>

            <!-- 행 번호 -->
            <span class="absolute left-0 top-[18px] text-[10px] font-mono text-slate-400 font-bold select-none">${num}</span>

            <!-- 디지털 타이핑 필기용 입력창 (빈 양식 모드에서는 텍스트 미출력) -->
            <input type="text" value="${escapeHtml(val)}"
              placeholder=""
              class="absolute left-8 right-1 top-[10px] h-[26px] bg-transparent border-none outline-none font-serif text-[18px] text-slate-900 tracking-wide font-normal leading-none z-10 ${isBlank ? 'opacity-0' : ''}"
              oninput="window.bookStudioEngine.autoSaveNote('${dayKey}', 'general_ruled', 'gr_line_${i}', this.value)" />
          </div>
        `);
      }

      return `
        <div class="paper-sheet a4-page bg-white text-slate-900 shadow-xl mx-auto my-6 p-6 font-sans relative flex flex-col justify-between" style="min-height: 297mm; box-sizing: border-box;">
          <div>
            <!-- 헤더 -->
            <div class="flex justify-between items-start border-b-2 border-slate-900 pb-3 mb-2">
              <div>
                <span class="inline-block bg-slate-900 text-amber-300 font-serif font-black text-[11px] px-2.5 py-0.5 rounded tracking-wider uppercase mb-1">
                  English Handwriting Notebook • ${meta.title || 'General English Study'}
                </span>
                <h2 class="text-xl font-serif font-black text-slate-900 tracking-tight">
                  ${dayKey} 정통 4선 영어 쓰기 공책
                </h2>
              </div>
              <div class="text-right text-xs font-mono text-slate-500 space-y-0.5">
                <div>Date: <span class="border-b border-slate-300 inline-block w-28 text-center">${new Date().toISOString().slice(0, 10)}</span></div>
                <div>Topic: <span class="border-b border-slate-300 inline-block w-36 text-center">Handwriting &amp; Practice</span></div>
              </div>
            </div>

            <!-- 안내 가이드 (인쇄 시 숨김) -->
            <div class="no-print bg-slate-100 border border-slate-200 rounded-lg p-2 mb-2 flex items-center justify-between text-xs text-slate-700">
              <span>✍️ <b>정통 4선 가이드:</b> 붉은색 기준선(Baseline)에 소문자 몸통을 맞추어 대·소문자의 높낮이를 바르게 필기하는 표준 4선 영어 공책입니다.</span>
              <span class="text-[11px] font-mono text-slate-500">14 세트 수납 (A4 1장)</span>
            </div>

            <!-- 14개 4선지 세트 -->
            <div class="space-y-0">
              ${staves.join('')}
            </div>
          </div>

          <!-- 푸터 -->
          <div class="pt-2 mt-2 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>Veritas 4-Line English Handwriting Practice Notebook • Option A</span>
            <span>${dayKey} (Page 1/1)</span>
          </div>
        </div>
      `;
    }

  }

  // 글로벌 싱글톤 인스턴스 등록
  window.bookStudioEngine = new BookStudioEngine();

})(window);
