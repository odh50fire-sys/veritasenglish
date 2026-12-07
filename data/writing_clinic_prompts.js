(function () {
    window.WRITING_CLINIC_PROMPTS = [
        // ==================== M1 (중1 내신: 13문항) ====================
        {
            id: "wc-01",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "there is / are + 복수명사",
            promptKo: "도서관 책상 위에 흥미로운 영어 책들이 세 권 있다.",
            conditionKo: "There로 시작할 것, 7~12단어, books 활용",
            requiredWords: ["there", "books"],
            minWords: 7,
            maxWords: 12,
            modelAnswer: "There are three interesting English books on the library desk.",
            variants: [
                "There are three interesting English books on a library desk."
            ],
            tipKo: "복수 명사(three interesting English books)가 주어이므로 be동사는 are를 씁니다."
        },
        {
            id: "wc-02",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "be동사 과거형 부정문",
            promptKo: "어제 저녁에는 날씨가 춥지 않았다.",
            conditionKo: "wasn't 또는 was not 사용, 6~10단어, cold, yesterday 포함",
            requiredWords: ["was", "cold", "yesterday"],
            minWords: 6,
            maxWords: 10,
            modelAnswer: "The weather was not cold yesterday evening.",
            variants: [
                "It was not cold yesterday evening.",
                "The weather wasn't cold yesterday evening."
            ],
            tipKo: "단수 주어(The weather / It)의 과거 부정문은 was not(wasn't)을 사용합니다."
        },
        {
            id: "wc-03",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "일반동사 3인칭 단수 현재형",
            promptKo: "내 여동생은 매일 아침 학교에 걸어간다.",
            conditionKo: "walks 활용, 7~10단어, every morning 포함",
            requiredWords: ["sister", "walks", "every", "morning"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "My little sister walks to school every morning.",
            variants: [
                "My younger sister walks to school every morning.",
                "My sister walks to school every morning."
            ],
            tipKo: "주어가 3인칭 단수(My sister)이고 현재의 반복적 습관이므로 동사에 -s를 붙여 walks를 씁니다."
        },
        {
            id: "wc-04",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "일반동사 과거형 의문문",
            promptKo: "너는 지난 주말에 박물관을 방문했니?",
            conditionKo: "Did로 시작할 것, 6~9단어, visit, museum 포함",
            requiredWords: ["did", "visit", "museum"],
            minWords: 6,
            maxWords: 9,
            modelAnswer: "Did you visit the museum last weekend?",
            variants: [
                "Did you visit a museum last weekend?"
            ],
            tipKo: "일반동사 과거형 의문문은 'Did + 주어 + 동사원형(visit) ~?' 어순으로 씁니다."
        },
        {
            id: "wc-05",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "현재진행형 (be + V-ing)",
            promptKo: "그 소년들은 지금 공원에서 축구를 하고 있다.",
            conditionKo: "are playing 활용, 7~11단어, soccer, park 포함",
            requiredWords: ["boys", "are", "playing", "soccer", "park"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "The boys are playing soccer in the park now.",
            variants: [
                "The boys are playing soccer at the park right now."
            ],
            tipKo: "복수 주어(The boys)의 현재진행형은 'are + 동사원형-ing' 형태를 사용합니다."
        },
        {
            id: "wc-06",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "빈도부사의 위치",
            promptKo: "탐은 보통 저녁 식사 후에 숙제를 한다.",
            conditionKo: "usually 포함, 7~10단어, homework, dinner 활용",
            requiredWords: ["tom", "usually", "homework", "dinner"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "Tom usually does his homework after dinner.",
            variants: [
                "Tom usually finishes his homework after dinner."
            ],
            tipKo: "빈도부사(usually)는 일반동사(does) 앞, be동사·조동사 뒤에 위치합니다."
        },
        {
            id: "wc-07",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "조동사 can / must + 동사원형",
            promptKo: "우리는 교실에서 조용히 해야 한다.",
            conditionKo: "must 포함, 6~9단어, quiet, classroom 활용",
            requiredWords: ["must", "quiet", "classroom"],
            minWords: 6,
            maxWords: 9,
            modelAnswer: "We must be quiet in the classroom.",
            variants: [
                "We must stay quiet in the classroom."
            ],
            tipKo: "조동사 must 뒤에는 반드시 동사원형(be)이 오며, quiet는 형용사이므로 be동사가 필요합니다."
        },
        {
            id: "wc-08",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "감각동사 + 형용사",
            promptKo: "네 새로운 아이디어는 정말 멋지게 들린다.",
            conditionKo: "sounds 활용, 5~8단어, idea, great 포함",
            requiredWords: ["idea", "sounds", "great"],
            minWords: 5,
            maxWords: 8,
            modelAnswer: "Your new idea sounds really great.",
            variants: [
                "Your new idea sounds very great.",
                "Your new idea sounds great."
            ],
            tipKo: "감각동사(look, sound, smell, taste, feel) 뒤에는 부사가 아니라 형용사(great)가 보어로 옵니다."
        },
        {
            id: "wc-09",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "4형식 수여동사 (give/buy + IO + DO)",
            promptKo: "나의 삼촌은 내 생일에 나에게 새 자전거를 사 주셨다.",
            conditionKo: "bought 활용, 8~12단어, bike 또는 bicycle 포함",
            requiredWords: ["uncle", "bought", "new", "birthday"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "My uncle bought me a new bike on my birthday.",
            variants: [
                "My uncle bought me a new bicycle on my birthday.",
                "My uncle bought a new bike for me on my birthday."
            ],
            tipKo: "4형식(bought + 간접목적어 me + 직접목적어 a new bike)을 3형식으로 바꿀 때는 전치사 for를 씁니다."
        },
        {
            id: "wc-10",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "형용사의 비교급 + than",
            promptKo: "이 가방은 저 가방보다 더 무겁다.",
            conditionKo: "heavier than 활용, 6~9단어, bag 포함",
            requiredWords: ["bag", "heavier", "than"],
            minWords: 6,
            maxWords: 9,
            modelAnswer: "This bag is heavier than that one.",
            variants: [
                "This bag is heavier than that bag."
            ],
            tipKo: "자음+y로 끝나는 형용사 heavy의 비교급은 y를 i로 고치고 -er을 붙여 heavier가 됩니다."
        },
        {
            id: "wc-11",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "to부정사의 명사적 용법 (목적어)",
            promptKo: "나는 미래에 과학자가 되고 싶다.",
            conditionKo: "want to be 활용, 7~10단어, scientist, future 포함",
            requiredWords: ["want", "to", "scientist", "future"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "I want to be a scientist in the future.",
            variants: [
                "I want to become a scientist in the future."
            ],
            tipKo: "want는 목적어로 to부정사를 취하는 동사이며, 직업 명사 앞에는 부정관사 a를 씁니다."
        },
        {
            id: "wc-12",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "Let's + 동사원형 (제안문)",
            promptKo: "점심 식사 후에 함께 산책하러 가자.",
            conditionKo: "Let's로 시작할 것, 6~9단어, walk, lunch 포함",
            requiredWords: ["let's", "walk", "lunch"],
            minWords: 6,
            maxWords: 9,
            modelAnswer: "Let's go for a walk after lunch.",
            variants: [
                "Let's take a walk together after lunch."
            ],
            tipKo: "'Let's + 동사원형'은 '~하자'라는 제안을 나타내며, '산책하다'는 go for a walk 또는 take a walk를 씁니다."
        },
        {
            id: "wc-13",
            level: "M1",
            levelLabel: "중1 내신",
            grammarFocus: "의문사 의문문 (How often)",
            promptKo: "너는 일주일에 얼마나 자주 도서관에 가니?",
            conditionKo: "How often으로 시작할 것, 7~10단어, library, week 포함",
            requiredWords: ["how", "often", "library", "week"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "How often do you go to the library a week?",
            variants: [
                "How often do you visit the library each week?"
            ],
            tipKo: "빈도를 묻는 의문사는 How often이며, 일반동사 현재 의문문이므로 조동사 do를 씁니다."
        },

        // ==================== M2 (중2 내신: 13문항) ====================
        {
            id: "wc-14",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "to부정사의 부사적 용법 (목적)",
            promptKo: "나는 첫차를 타기 위해 일찍 일어났다.",
            conditionKo: "woke up 또는 got up 활용, 8~12단어, catch, train 포함",
            requiredWords: ["early", "to", "catch", "train"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "I woke up early to catch the first train.",
            variants: [
                "I got up early to catch the first train.",
                "I woke up early in order to catch the first train."
            ],
            tipKo: "'~하기 위해서'라는 목적을 나타낼 때는 'to + 동사원형' 또는 'in order to + 동사원형'을 사용합니다."
        },
        {
            id: "wc-15",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "to부정사의 형용사적 용법",
            promptKo: "나는 오늘 밤에 읽을 흥미로운 책이 몇 권 있다.",
            conditionKo: "books to read 활용, 8~11단어, tonight 포함",
            requiredWords: ["have", "books", "to", "read", "tonight"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "I have some interesting books to read tonight.",
            variants: [
                "I have a few interesting books to read tonight."
            ],
            tipKo: "명사(books) 뒤에서 to부정사(to read)가 수식하여 '~할 책'이라는 의미를 만듭니다."
        },
        {
            id: "wc-16",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "동명사 주어 + 단수동사",
            promptKo: "매일 영어를 말하는 것은 너의 말하기 실력을 향상시킨다.",
            conditionKo: "Speaking으로 시작할 것, 7~10단어, improves, skills 포함",
            requiredWords: ["speaking", "english", "improves", "skills"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "Speaking English every day improves your speaking skills.",
            variants: [
                "Speaking English daily improves your speaking skills."
            ],
            tipKo: "동명사구(Speaking English every day)가 주어일 때는 항상 단수 취급하여 동사에 -s(improves)를 붙입니다."
        },
        {
            id: "wc-17",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "가주어 It ~ 진주어 to부정사",
            promptKo: "규칙적으로 운동하는 것은 건강에 중요하다.",
            conditionKo: "It is로 시작할 것, 7~10단어, important, exercise 포함",
            requiredWords: ["it", "is", "important", "to", "exercise"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "It is important for your health to exercise regularly.",
            variants: [
                "It is important to exercise regularly for good health."
            ],
            tipKo: "주어가 긴 to부정사구일 때는 가주어 It을 문장 앞에 두고 진주어(to exercise regularly)를 뒤로 보냅니다."
        },
        {
            id: "wc-18",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "5형식 사역동사 (make + O + 동사원형)",
            promptKo: "선생님은 우리가 수업 전에 그 시를 외우게 하셨다.",
            conditionKo: "made us 활용, 8~12단어, memorize, poem 포함",
            requiredWords: ["made", "us", "memorize", "poem"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "The teacher made us memorize the poem before class.",
            variants: [
                "Our teacher made us memorize the poem before class."
            ],
            tipKo: "사역동사(make, have, let)는 목적격 보어로 to 없는 동사원형(memorize)을 취합니다."
        },
        {
            id: "wc-19",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "5형식 지각동사 (hear/see + O + V / V-ing)",
            promptKo: "나는 누군가가 복도에서 노래 부르는 것을 들었다.",
            conditionKo: "heard 활용, 7~10단어, someone, hallway 포함",
            requiredWords: ["heard", "someone", "hallway"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "I heard someone singing in the hallway.",
            variants: [
                "I heard someone sing in the hallway."
            ],
            tipKo: "지각동사(hear, see, watch)는 목적격 보어로 동사원형(sing)이나 현재분사(singing)를 쓸 수 있습니다."
        },
        {
            id: "wc-20",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "5형식 동사 + 목적어 + to부정사",
            promptKo: "의사는 나에게 물을 충분히 마시라고 조언했다.",
            conditionKo: "advised 활용, 7~11단어, drink, water 포함",
            requiredWords: ["doctor", "advised", "to", "drink", "water"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "The doctor advised me to drink plenty of water.",
            variants: [
                "The doctor advised me to drink enough water."
            ],
            tipKo: "advise, tell, ask, want 등은 목적격 보어로 반드시 to부정사(to drink)를 취합니다."
        },
        {
            id: "wc-21",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "시간·조건 부사절의 현재시제 (if)",
            promptKo: "내일 비가 오면, 우리는 소풍을 가지 않을 것이다.",
            conditionKo: "If로 시작할 것, 8~12단어, rains, picnic 포함",
            requiredWords: ["if", "rains", "tomorrow", "picnic"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "If it rains tomorrow, we will not go on a picnic.",
            variants: [
                "If it rains tomorrow, we won't go on a picnic."
            ],
            tipKo: "조건을 나타내는 부사절(If절)에서는 미래의 일이라도 will을 쓰지 않고 현재시제(rains)를 씁니다."
        },
        {
            id: "wc-22",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "주격 관계대명사 (who)",
            promptKo: "나는 바이올린을 아주 잘 켜는 친구가 한 명 있다.",
            conditionKo: "who 활용, 9~12단어, friend, violin 포함",
            requiredWords: ["friend", "who", "plays", "violin"],
            minWords: 9,
            maxWords: 12,
            modelAnswer: "I have a friend who plays the violin very well.",
            variants: [
                "I have a friend who plays the violin really well."
            ],
            tipKo: "선행사(a friend)가 단수이고 사람이므로 주격 관계대명사 who 뒤의 동사도 단수형(plays)으로 수일치시킵니다."
        },
        {
            id: "wc-23",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "목적격 관계대명사 (which / that)",
            promptKo: "내가 어제 산 스마트폰은 매우 가볍다.",
            conditionKo: "which 또는 that 포함, 7~11단어, smartphone, bought 포함",
            requiredWords: ["smartphone", "bought", "yesterday", "light"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "The smartphone which I bought yesterday is very light.",
            variants: [
                "The smartphone that I bought yesterday is very light."
            ],
            tipKo: "관계대명사절(which I bought yesterday)이 주어 The smartphone을 수식하며, 동사 is와 수일치합니다."
        },
        {
            id: "wc-24",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "비교급 강조 & 원급 비교 (as ~ as)",
            promptKo: "이 영화는 내가 생각했던 것만큼 흥미롭지 않다.",
            conditionKo: "as ~ as 구문 활용, 7~11단어, movie, exciting 포함",
            requiredWords: ["movie", "as", "exciting", "thought"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "This movie is not as exciting as I thought.",
            variants: [
                "This movie is not so exciting as I thought."
            ],
            tipKo: "부정문에서 원급 비교는 'not as(so) + 형용사 원급 + as' 형태로 '~만큼 …하지 않다'를 표현합니다."
        },
        {
            id: "wc-25",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "one of the 최상급 + 복수명사",
            promptKo: "제주는 한국에서 가장 아름다운 섬들 중 하나이다.",
            conditionKo: "one of the 활용, 8~12단어, most, islands 포함",
            requiredWords: ["one", "of", "the", "most", "islands"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "Jeju is one of the most beautiful islands in Korea.",
            variants: [
                "Jeju Island is one of the most beautiful islands in Korea."
            ],
            tipKo: "'one of the + 최상급 + 복수명사' 구문에서는 반드시 명사를 복수형(islands)으로 써야 합니다."
        },
        {
            id: "wc-26",
            level: "M2",
            levelLabel: "중2 내신",
            grammarFocus: "현재완료 (have/has + p.p. — 계속/경험)",
            promptKo: "민수는 5년 동안 서울에 살아왔다.",
            conditionKo: "has lived 활용, 7~10단어, for, years 포함",
            requiredWords: ["has", "lived", "seoul", "for", "years"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "Minsu has lived in Seoul for five years.",
            variants: [
                "Minsu has lived in Seoul for 5 years."
            ],
            tipKo: "과거부터 현재까지 계속 이어지는 동작은 'have/has + p.p.'와 기간 전치사 for를 함께 씁니다."
        },

        // ==================== M3 (중3 내신: 14문항) ====================
        {
            id: "wc-27",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "현재완료 진행형 (have/has been V-ing)",
            promptKo: "아침부터 계속 눈이 내리고 있다.",
            conditionKo: "has been snowing 활용, 6~9단어, since, morning 포함",
            requiredWords: ["has", "been", "snowing", "since", "morning"],
            minWords: 6,
            maxWords: 9,
            modelAnswer: "It has been snowing since this morning.",
            variants: [
                "It has been snowing since early morning."
            ],
            tipKo: "과거에 시작해 지금도 진행 중인 동작을 강조할 때는 'have/has been + V-ing'와 기준 시점 since를 씁니다."
        },
        {
            id: "wc-28",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "과거완료 (had + p.p. — 대과거)",
            promptKo: "내가 극장에 도착했을 때, 영화는 이미 시작해 버렸다.",
            conditionKo: "had already started 활용, 9~13단어, arrived, theater 포함",
            requiredWords: ["arrived", "theater", "had", "already", "started"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "When I arrived at the theater, the movie had already started.",
            variants: [
                "By the time I arrived at the theater, the movie had already started."
            ],
            tipKo: "과거의 특정 시점(arrived)보다 먼저 일어난 일은 과거완료(had + p.p.)로 표현합니다."
        },
        {
            id: "wc-29",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "조동사 + have + p.p. (후회)",
            promptKo: "나는 시험 전에 더 열심히 공부했어야 했는데.",
            conditionKo: "should have studied 활용, 7~10단어, harder, exam 포함",
            requiredWords: ["should", "have", "studied", "harder", "exam"],
            minWords: 7,
            maxWords: 10,
            modelAnswer: "I should have studied harder before the exam.",
            variants: [
                "I should have studied harder for the exam."
            ],
            tipKo: "'should have + p.p.'는 '~했어야 했는데 (하지 못했다)'라는 과거에 대한 후회나 유감을 나타냅니다."
        },
        {
            id: "wc-30",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "가정법 과거 (If + S + 과거동사, S + would V)",
            promptKo: "만약 내가 너라면, 그 기회를 놓치지 않을 텐데.",
            conditionKo: "If I were you로 시작, 9~13단어, miss, chance 포함",
            requiredWords: ["if", "were", "would", "miss", "chance"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "If I were you, I would not miss that chance.",
            variants: [
                "If I were you, I wouldn't miss the chance."
            ],
            tipKo: "현재 사실의 반대를 가정하는 가정법 과거에서 be동사는 인칭과 무관하게 were를 씁니다."
        },
        {
            id: "wc-31",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "I wish 가정법 과거",
            promptKo: "내가 새처럼 하늘을 날 수 있다면 좋을 텐데.",
            conditionKo: "I wish로 시작할 것, 8~11단어, could, bird 포함",
            requiredWords: ["wish", "could", "fly", "bird"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "I wish I could fly in the sky like a bird.",
            variants: [
                "I wish that I could fly like a bird."
            ],
            tipKo: "'I wish + 주어 + 과거동사(조동사 과거형)'는 현재 이루기 힘든 소망('~라면 좋을 텐데')을 나타냅니다."
        },
        {
            id: "wc-32",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "관계대명사 what (~하는 것)",
            promptKo: "진정으로 중요한 것은 네가 어떻게 실패를 극복하느냐이다.",
            conditionKo: "What으로 시작할 것, 8~12단어, matters, overcome 포함",
            requiredWords: ["what", "matters", "how", "overcome"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "What truly matters is how you overcome failure.",
            variants: [
                "What really matters is how you overcome your failure."
            ],
            tipKo: "선행사를 포함한 관계대명사 what은 명사절을 이끌며, 주어 역할을 할 때 단수동사(is)와 호응합니다."
        },
        {
            id: "wc-33",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "소유격 관계대명사 whose",
            promptKo: "나는 지붕이 빨간색인 오래된 집을 알고 있다.",
            conditionKo: "whose 활용, 8~11단어, house, roof, red 포함",
            requiredWords: ["house", "whose", "roof", "red"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "I know an old house whose roof is red.",
            variants: [
                "I know an old house whose roof is painted red."
            ],
            tipKo: "선행사(an old house)와 뒤 명사(roof)가 '~의'라는 소유 관계일 때 소유격 관계대명사 whose를 씁니다."
        },
        {
            id: "wc-34",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "관계부사 where",
            promptKo: "이곳은 우리가 작년 여름에 처음 만났던 카페이다.",
            conditionKo: "where 활용, 9~13단어, cafe, met, summer 포함",
            requiredWords: ["cafe", "where", "met", "summer"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "This is the cafe where we first met last summer.",
            variants: [
                "This is the cafe where we met for the first time last summer."
            ],
            tipKo: "장소 선행사(the cafe) 뒤에 완전한 절(we first met last summer)이 이어지므로 관계부사 where를 씁니다."
        },
        {
            id: "wc-35",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "양보 접속사 Although vs 전치사 Despite",
            promptKo: "심한 폭풍에도 불구하고, 비행기는 정시에 도착했다.",
            conditionKo: "Although 또는 Despite 활용, 7~11단어, storm, arrived, time 포함",
            requiredWords: ["storm", "plane", "arrived", "time"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "Despite the heavy storm, the plane arrived on time.",
            variants: [
                "Although there was a heavy storm, the plane arrived on time."
            ],
            tipKo: "Despite 뒤에는 명사구(the heavy storm)가 오고, Although 뒤에는 주어+동사가 갖춘 절이 옵니다."
        },
        {
            id: "wc-36",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "so ~ that ... / too ~ to ... 전환",
            promptKo: "그 상자는 너무 무거워서 내가 혼자 들 수 없었다.",
            conditionKo: "so ~ that 또는 too ~ to 활용, 8~12단어, heavy, lift 포함",
            requiredWords: ["box", "heavy", "lift", "alone"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "The box was so heavy that I could not lift it alone.",
            variants: [
                "The box was too heavy for me to lift alone."
            ],
            tipKo: "'so + 형용사 + that + S + could not'은 'too + 형용사 + for + 의미상 주어 + to부정사'로 바꿀 수 있습니다."
        },
        {
            id: "wc-37",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "분사구문 (능동 V-ing)",
            promptKo: "버스 정류장에서 기다리면서, 나는 음악을 들었다.",
            conditionKo: "Waiting으로 시작할 것, 8~11단어, bus stop, music 포함",
            requiredWords: ["waiting", "bus", "stop", "music"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "Waiting at the bus stop, I listened to music.",
            variants: [
                "Waiting at the bus stop, I was listening to music."
            ],
            tipKo: "부사절 'While I was waiting ~'에서 접속사와 주어를 생략하고 능동 관계이므로 현재분사 Waiting으로 씁니다."
        },
        {
            id: "wc-38",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "상관접속사 not only A but also B",
            promptKo: "제인은 영어뿐만 아니라 스페인어도 유창하게 말한다.",
            conditionKo: "not only ~ but also 활용, 9~13단어, spanish, fluently 포함",
            requiredWords: ["not", "only", "but", "also", "spanish", "fluently"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Jane speaks not only English but also Spanish fluently.",
            variants: [
                "Jane speaks not only English but also Spanish very fluently."
            ],
            tipKo: "'not only A but also B' 구문에서 A와 B(English, Spanish)는 문법적으로 대등한 형태여야 합니다."
        },
        {
            id: "wc-39",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "조동사 수동태 (should be + p.p.)",
            promptKo: "모든 쓰레기는 캠핑 후에 치워져야 한다.",
            conditionKo: "should be 또는 must be 수동태 활용, 7~11단어, trash, cleaned 포함",
            requiredWords: ["trash", "be", "cleaned", "camping"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "All trash should be cleaned up after camping.",
            variants: [
                "All the trash must be cleaned up after camping."
            ],
            tipKo: "주어(All trash)가 치워지는 대상이므로 '조동사 + be + p.p.' 형태의 수동태를 사용합니다."
        },
        {
            id: "wc-40",
            level: "M3",
            levelLabel: "중3 내신",
            grammarFocus: "간접의문문 (의문사 + 주어 + 동사)",
            promptKo: "너는 기차가 언제 출발하는지 나에게 말해 줄 수 있니?",
            conditionKo: "Could you 또는 Can you로 시작, 7~11단어, when, leaves 포함",
            requiredWords: ["tell", "me", "when", "train", "leaves"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "Could you tell me when the train leaves?",
            variants: [
                "Can you tell me when the train leaves?"
            ],
            tipKo: "다른 문장 속에 들어간 간접의문문은 '의문사(when) + 주어(the train) + 동사(leaves)'의 평서문 어순을 따릅니다."
        },

        // ==================== H1 (고1 내신: 13문항) ====================
        {
            id: "wc-41",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "가주어 It + 의미상 주어 of + O + to V",
            promptKo: "낯선 사람을 도와준 것은 그녀가 참 친절한 것이었다.",
            conditionKo: "It was kind of 활용, 8~12단어, stranger, help 포함",
            requiredWords: ["it", "kind", "of", "her", "help", "stranger"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "It was very kind of her to help a stranger.",
            variants: [
                "It was kind of her to help the stranger."
            ],
            tipKo: "성격·태도를 나타내는 형용사(kind, wise, careless 등)가 오면 to부정사의 의미상 주어는 for가 아니라 of를 씁니다."
        },
        {
            id: "wc-42",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "가목적어 it ~ 진목적어 to부정사",
            promptKo: "기술은 사람들이 전 세계적으로 소통하는 것을 더 쉽게 만들었다.",
            conditionKo: "made it easier 활용, 9~13단어, technology, communicate 포함",
            requiredWords: ["technology", "made", "it", "easier", "communicate"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Technology has made it easier for people to communicate globally.",
            variants: [
                "Technology made it easier for people to communicate around the world."
            ],
            tipKo: "make/find/think 뒤에 목적어가 to부정사구일 때 가목적어 it을 쓰고 진목적어를 목적격 보어(easier) 뒤에 둡니다."
        },
        {
            id: "wc-43",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "관계대명사의 계속적 용법 (, which)",
            promptKo: "그는 마감 기한을 놓쳤고, 그것은 팀 전체를 실망시켰다.",
            conditionKo: ", which 활용, 9~12단어, missed, deadline, disappointed 포함",
            requiredWords: ["missed", "deadline", "which", "disappointed", "team"],
            minWords: 9,
            maxWords: 12,
            modelAnswer: "He missed the deadline, which disappointed the whole team.",
            variants: [
                "He missed the deadline, which disappointed the entire team."
            ],
            tipKo: "콤마 뒤의 계속적 용법 관계대명사 which는 앞 절 전체(마감 기한을 놓친 것)를 선행사로 받을 수 있습니다."
        },
        {
            id: "wc-44",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "전치사 + 관계대명사 (in which / by which)",
            promptKo: "우리가 정보를 소비하는 방식이 극적으로 변했다.",
            conditionKo: "in which 활용, 9~12단어, way, consume, changed 포함",
            requiredWords: ["way", "in", "which", "consume", "changed"],
            minWords: 9,
            maxWords: 12,
            modelAnswer: "The way in which we consume information has changed dramatically.",
            variants: [
                "The way in which we consume information has changed greatly."
            ],
            tipKo: "the way 뒤에는 관계부사 how를 함께 쓰지 않고, 대신 'in which'나 'that'을 쓰거나 생략합니다."
        },
        {
            id: "wc-45",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "복합관계대명사 whatever / whoever",
            promptKo: "무슨 일이 일어나더라도, 우리는 우리의 목표를 포기하지 않을 것이다.",
            conditionKo: "Whatever로 시작할 것, 8~12단어, happens, give up, goals 포함",
            requiredWords: ["whatever", "happens", "give", "up", "goals"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "Whatever happens, we will never give up our goals.",
            variants: [
                "Whatever happens, we will not give up on our goals."
            ],
            tipKo: "'무슨 일이 일어나더라도(= No matter what happens)'라는 양보의 부사절은 복합관계대명사 Whatever로 이끌 수 있습니다."
        },
        {
            id: "wc-46",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "완료형 분사구문 (Having + p.p.)",
            promptKo: "그 소설을 두 번 읽었기 때문에, 나는 줄거리를 완벽히 기억한다.",
            conditionKo: "Having read로 시작할 것, 9~13단어, novel, plot 포함",
            requiredWords: ["having", "read", "novel", "remember", "plot"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Having read the novel twice, I remember the plot clearly.",
            variants: [
                "Having read the novel twice, I remember the plot completely."
            ],
            tipKo: "분사구문의 시제가 주절(remember)보다 한 시제 앞설 때는 'Having + p.p.' 형태의 완료 분사구문을 씁니다."
        },
        {
            id: "wc-47",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "with + 명사 + 분사 (부대상황)",
            promptKo: "그녀는 팔짱을 낀 채 창밖을 바라보았다.",
            conditionKo: "with her arms 활용, 8~12단어, crossed 또는 folded, window 포함",
            requiredWords: ["with", "arms", "looked", "window"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "She looked out the window with her arms crossed.",
            variants: [
                "She looked out of the window with her arms folded."
            ],
            tipKo: "'with + 목적어 + 분사' 구문에서 목적어(her arms)가 팔짱이 끼어지는 수동 관계이므로 과거분사(crossed/folded)를 씁니다."
        },
        {
            id: "wc-48",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "가정법 과거완료",
            promptKo: "네가 지도를 가져왔더라면, 우리는 길을 잃지 않았을 텐데.",
            conditionKo: "If you had로 시작할 것, 10~14단어, map, lost 포함",
            requiredWords: ["if", "had", "brought", "map", "lost"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "If you had brought a map, we would not have gotten lost.",
            variants: [
                "If you had brought the map, we wouldn't have gotten lost."
            ],
            tipKo: "과거 사실의 반대 가정은 'If + S + had p.p., S + would/could have + p.p.' 공식으로 작성합니다."
        },
        {
            id: "wc-49",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "혼합 가정법 (과거 조건 + 현재 결과)",
            promptKo: "그녀가 그때 그 제안을 받아들였더라면, 지금 더 행복할 텐데.",
            conditionKo: "If she had accepted로 시작, 10~14단어, offer, happier, now 포함",
            requiredWords: ["had", "accepted", "offer", "happier", "now"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "If she had accepted the offer then, she would be happier now.",
            variants: [
                "If she had accepted that offer then, she would be happier now."
            ],
            tipKo: "과거의 일(had accepted)이 현재(now)에 영향을 미칠 때는 주절에 'would + 동사원형'을 쓰는 혼합 가정법을 사용합니다."
        },
        {
            id: "wc-50",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "It ~ that 강조구문",
            promptKo: "우리가 진정으로 필요로 하는 것은 바로 상호 존중이다.",
            conditionKo: "It is로 시작하고 that 포함, 8~11단어, mutual, respect 포함",
            requiredWords: ["it", "is", "mutual", "respect", "that"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "It is mutual respect that we truly need.",
            variants: [
                "It is mutual respect that we really need."
            ],
            tipKo: "'It is ~ that ...' 강조구문은 강조하고자 하는 명사·부사구를 It is와 that 사이에 배치합니다."
        },
        {
            id: "wc-51",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "부정어 도치 (Never + 조동사 + S + V)",
            promptKo: "나는 전에 그렇게 아름다운 일몰을 본 적이 결코 없다.",
            conditionKo: "Never로 시작할 것, 8~11단어, seen, sunset 포함",
            requiredWords: ["never", "have", "seen", "sunset"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "Never have I seen such a beautiful sunset before.",
            variants: [
                "Never have I seen so beautiful a sunset before."
            ],
            tipKo: "부정어 Never가 문두로 나가면 뒤따르는 주어와 조동사(have I seen)가 도치됩니다."
        },
        {
            id: "wc-52",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "The 비교급, the 비교급",
            promptKo: "우리가 더 높이 올라갈수록, 공기는 더 차가워진다.",
            conditionKo: "The higher로 시작할 것, 8~11단어, climb, colder 포함",
            requiredWords: ["the", "higher", "climb", "colder"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "The higher we climb, the colder the air becomes.",
            variants: [
                "The higher we climb, the colder the air gets."
            ],
            tipKo: "'The + 비교급 + S + V, the + 비교급 + S + V' 구문으로 비례 관계('~할수록 더 …하다')를 나타냅니다."
        },
        {
            id: "wc-53",
            level: "H1",
            levelLabel: "고1 내신",
            grammarFocus: "동격의 접속사 that",
            promptKo: "지구가 둥글다는 사실은 오랫동안 알려져 왔다.",
            conditionKo: "The fact that으로 시작, 9~12단어, round, known 포함",
            requiredWords: ["fact", "that", "earth", "round", "known"],
            minWords: 9,
            maxWords: 12,
            modelAnswer: "The fact that the earth is round has been known long.",
            variants: [
                "The fact that the earth is round has long been known."
            ],
            tipKo: "추상명사(fact, idea, belief)의 내용을 설명하는 동격의 접속사 that 뒤에는 완전한 문장이 오며 which로 바꿀 수 없습니다."
        },

        // ==================== H2 (고2 내신: 13문항) ====================
        {
            id: "wc-54",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "Not only 문두 도치",
            promptKo: "그 프로젝트는 비용을 절감했을 뿐만 아니라 효율성도 높였다.",
            conditionKo: "Not only로 시작할 것, 10~14단어, did, save, efficiency 포함",
            requiredWords: ["not", "only", "did", "save", "efficiency"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Not only did the project save costs, but it also increased efficiency.",
            variants: [
                "Not only did the project save costs, but it also raised efficiency."
            ],
            tipKo: "Not only가 문두에 오면 첫 번째 절(did the project save)은 도치되지만, but also 절은 정상 어순을 유지합니다."
        },
        {
            id: "wc-55",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "Only + 부사구/절 도치",
            promptKo: "실수를 한 후에야 비로소 우리는 그 규칙의 가치를 깨닫는다.",
            conditionKo: "Only after로 시작할 것, 10~14단어, mistake, realize, value 포함",
            requiredWords: ["only", "after", "mistake", "realize", "value"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Only after making a mistake do we realize the value of the rule.",
            variants: [
                "Only after we make a mistake do we realize the value of the rule."
            ],
            tipKo: "'Only + 부사(구/절)'가 문장 맨 앞에 오면 주절(do we realize)에서 조동사 도치가 일어납니다."
        },
        {
            id: "wc-56",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "If 생략 도치 가정법 (Had + S + p.p.)",
            promptKo: "그녀가 조금만 더 일찍 출발했더라면, 비행기를 놓치지 않았을 텐데.",
            conditionKo: "Had로 시작할 것 (If 생략), 10~14단어, earlier, flight 포함",
            requiredWords: ["had", "left", "earlier", "missed", "flight"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Had she left a little earlier, she would not have missed the flight.",
            variants: [
                "Had she left slightly earlier, she wouldn't have missed her flight."
            ],
            tipKo: "가정법 과거완료에서 If를 생략하면 'Had + 주어 + p.p.' 형태로 도치됩니다."
        },
        {
            id: "wc-57",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "비인칭 독립분사구문",
            promptKo: "일반적으로 말해서, 규칙적인 수면은 기억력 향상에 도움이 된다.",
            conditionKo: "Generally speaking으로 시작할 것, 7~11단어, sleep, memory 포함",
            requiredWords: ["generally", "speaking", "sleep", "memory"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "Generally speaking, regular sleep helps improve memory.",
            variants: [
                "Generally speaking, getting regular sleep helps improve memory."
            ],
            tipKo: "Generally speaking, Strictly speaking, Frankly speaking 등은 주절의 주어와 무관하게 관용적으로 쓰이는 독립분사구문입니다."
        },
        {
            id: "wc-58",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "완료부정사 (seem to have p.p.)",
            promptKo: "그는 그 중요한 약속을 잊어버린 것처럼 보인다.",
            conditionKo: "seems to have 활용, 8~11단어, forgotten, appointment 포함",
            requiredWords: ["seems", "to", "have", "forgotten", "appointment"],
            minWords: 8,
            maxWords: 11,
            modelAnswer: "He seems to have forgotten the important appointment.",
            variants: [
                "He seems to have forgotten that important appointment."
            ],
            tipKo: "주절의 시제(seems, 현재)보다 더 이전(과거)에 일어난 일을 부정사로 표현할 때는 'to have + p.p.'를 씁니다."
        },
        {
            id: "wc-59",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "동명사의 의미상 주어",
            promptKo: "나는 그가 회의에 늦은 것에 대해 사과하기를 기대한다.",
            conditionKo: "his 또는 him + being late 활용, 8~12단어, apologize, meeting 포함",
            requiredWords: ["apologize", "being", "late", "meeting"],
            minWords: 8,
            maxWords: 12,
            modelAnswer: "I expect him to apologize for his being late for the meeting.",
            variants: [
                "I expect him to apologize for him being late to the meeting."
            ],
            tipKo: "동명사(being late)의 행위 주체가 문장의 주어와 다를 때 동명사 바로 앞에 소유격(his)이나 목적격(him)을 둡니다."
        },
        {
            id: "wc-60",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "부분부정 (not all / not every)",
            promptKo: "모든 과학적 발견이 즉각적인 이익으로 이어지는 것은 아니다.",
            conditionKo: "Not all로 시작할 것, 7~11단어, discoveries, profit 포함",
            requiredWords: ["not", "all", "scientific", "discoveries", "profit"],
            minWords: 7,
            maxWords: 11,
            modelAnswer: "Not all scientific discoveries lead to immediate profit.",
            variants: [
                "Not all scientific discoveries bring immediate profit."
            ],
            tipKo: "'not + all/every/always/necessarily'는 전체 부정이 아니라 '~한 것만은 아니다'라는 부분부정을 나타냅니다."
        },
        {
            id: "wc-61",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "양보의 복합관계부사 however + 형용사/부사",
            promptKo: "그 과제가 아무리 어렵더라도, 우리는 해결책을 찾아야 한다.",
            conditionKo: "However difficult로 시작, 9~12단어, task, solution 포함",
            requiredWords: ["however", "difficult", "task", "solution"],
            minWords: 9,
            maxWords: 12,
            modelAnswer: "However difficult the task may be, we must find a solution.",
            variants: [
                "However difficult the task is, we have to find a solution."
            ],
            tipKo: "'However + 형용사/부사 + 주어 + 동사' 어순으로 '아무리 ~하더라도(= No matter how ~)'를 표현합니다."
        },
        {
            id: "wc-62",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "No sooner ~ than ... 도치",
            promptKo: "우리가 집에 도착하자마자 비가 내리기 시작했다.",
            conditionKo: "No sooner had로 시작, 9~13단어, than, rain 포함",
            requiredWords: ["no", "sooner", "had", "home", "than"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "No sooner had we arrived home than it began to rain.",
            variants: [
                "No sooner had we gotten home than it started to rain."
            ],
            tipKo: "'No sooner had + S + p.p. + than + S + 과거동사'는 '~하자마자 …했다'라는 뜻이며, than 대신 when을 쓰지 않도록 주의합니다."
        },
        {
            id: "wc-63",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "당위성 that절 (suggest/insist + S + (should) V)",
            promptKo: "위원회는 회사가 보안 시스템을 업그레이드해야 한다고 제안했다.",
            conditionKo: "suggested that 활용, 9~13단어, upgrade, security 포함",
            requiredWords: ["committee", "suggested", "that", "upgrade", "security"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "The committee suggested that the company upgrade its security system.",
            variants: [
                "The committee suggested that the company should upgrade its security system."
            ],
            tipKo: "제안·요구·명령 동사(suggest, demand, insist 등) 뒤 that절에 당위성이 담기면 '(should) + 동사원형'을 씁니다."
        },
        {
            id: "wc-64",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "Without / But for 가정법",
            promptKo: "너의 아낌없는 지원이 없다면, 이 자선 행사는 실패할 것이다.",
            conditionKo: "Without 또는 But for로 시작, 9~13단어, support, charity, fail 포함",
            requiredWords: ["support", "charity", "event", "would", "fail"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Without your generous support, this charity event would fail.",
            variants: [
                "But for your generous support, this charity event would fail."
            ],
            tipKo: "'Without / But for + 명사구'는 '~이 없다면(= If it were not for)'의 뜻으로 주절에 가정법 조동사(would)가 옵니다."
        },
        {
            id: "wc-65",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "It is high time + S + 과거동사",
            promptKo: "우리가 기후 변화에 대해 진지하게 행동해야 할 때이다.",
            conditionKo: "It is high time으로 시작, 9~13단어, took, climate 포함",
            requiredWords: ["high", "time", "took", "action", "climate"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "It is high time that we took serious action on climate change.",
            variants: [
                "It is high time we took serious action on climate change."
            ],
            tipKo: "'It is (high) time (that) + 주어 + 과거동사'는 '이미 ~해야 할 때이다'라는 가정법적 뉘앙스를 가집니다."
        },
        {
            id: "wc-66",
            level: "H2",
            levelLabel: "고2 내신",
            grammarFocus: "준동사의 수동형 (to be + p.p. / being + p.p.)",
            promptKo: "아무도 대중 앞에서 부당하게 대우받는 것을 좋아하지 않는다.",
            conditionKo: "being treated 활용, 7~12단어, nobody, unfairly, public 포함",
            requiredWords: ["nobody", "likes", "being", "treated", "unfairly"],
            minWords: 7,
            maxWords: 12,
            modelAnswer: "Nobody likes being treated unfairly in public.",
            variants: [
                "Nobody likes being treated unfairly by others in public."
            ],
            tipKo: "동명사 목적어에서 주어(Nobody)가 대우를 '받는' 수동 관계이므로 'being + p.p.(being treated)' 형태를 씁니다."
        },

        // ==================== CSAT (수능 킬러: 14문항) ====================
        {
            id: "wc-67",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "이중 부정 / 관용 표현 (cannot ~ without)",
            promptKo: "우리는 실패의 위험을 감수하지 않고서는 진정한 혁신을 이룰 수 없다.",
            conditionKo: "cannot ~ without 활용, 10~14단어, innovation, risk 포함",
            requiredWords: ["cannot", "innovation", "without", "taking", "risk"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "We cannot achieve true innovation without taking the risk of failure.",
            variants: [
                "We cannot accomplish true innovation without taking a risk of failure."
            ],
            tipKo: "'cannot A without B-ing'은 'B하지 않고서는 A할 수 없다(A하려면 반드시 B해야 한다)'는 수능 단골 구문입니다."
        },
        {
            id: "wc-68",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "부정 주어 + 비교급 (최상급 의미)",
            promptKo: "어려운 시기에 타인에 대한 공감보다 더 가치 있는 것은 없다.",
            conditionKo: "Nothing으로 시작할 것, 9~13단어, more valuable than, empathy 포함",
            requiredWords: ["nothing", "more", "valuable", "than", "empathy"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Nothing is more valuable than empathy for others in hard times.",
            variants: [
                "Nothing is more valuable than empathy toward others in difficult times."
            ],
            tipKo: "'Nothing is + 비교급 + than A'는 'A보다 더 ~한 것은 없다', 즉 A가 가장 ~하다는 최상급 의미를 강조합니다."
        },
        {
            id: "wc-69",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "관계대명사 내 삽입절 (who we believe)",
            promptKo: "우리가 정직하다고 믿는 사람도 때로는 편견에 빠질 수 있다.",
            conditionKo: "who we believe 활용, 10~14단어, honest, fall into, bias 포함",
            requiredWords: ["who", "believe", "honest", "bias"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Even someone who we believe is honest can sometimes fall into bias.",
            variants: [
                "Even a person who we believe is honest may sometimes fall into bias."
            ],
            tipKo: "삽입절(we believe)을 괄호로 묶어 보면 뒤 동사 is의 주어가 필요하므로 목적격 whom이 아니라 주격 who를 써야 합니다."
        },
        {
            id: "wc-70",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "소유격 관계대명사 + 선행사 수식 구조",
            promptKo: "결과가 예측 불가능한 결정들은 신중한 장기적 계획을 요구한다.",
            conditionKo: "whose outcomes 활용, 9~13단어, decisions, unpredictable, planning 포함",
            requiredWords: ["decisions", "whose", "outcomes", "unpredictable", "planning"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Decisions whose outcomes are unpredictable require careful long-term planning.",
            variants: [
                "Decisions whose outcomes are unpredictable demand careful long-term planning."
            ],
            tipKo: "복수 주어(Decisions)를 관계사절(whose outcomes are unpredictable)이 수식할 때 주절의 본동사(require)와 수일치해야 합니다."
        },
        {
            id: "wc-71",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "추상명사 + 전치사 + 동명사 복합 구문",
            promptKo: "비판적 사고의 부재는 잘못된 정보가 급속히 퍼지는 가능성을 높인다.",
            conditionKo: "absence, likelihood 활용, 10~14단어, misinformation, spreading 포함",
            requiredWords: ["absence", "likelihood", "misinformation", "spreading"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "The absence of critical thinking increases the likelihood of misinformation spreading rapidly.",
            variants: [
                "An absence of critical thinking raises the likelihood of misinformation spreading fast."
            ],
            tipKo: "전치사 of의 목적어로 쓰인 동명사(spreading) 앞에 의미상 주어(misinformation)가 위치하여 수능 독해에서 자주 출제되는 구문입니다."
        },
        {
            id: "wc-72",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "rather than 병렬 구조",
            promptKo: "성공은 결과를 통제하려 하기보다 과정을 받아들이는 데서 온다.",
            conditionKo: "rather than 활용, 10~15단어, embracing, process, controlling 포함",
            requiredWords: ["embracing", "process", "rather", "than", "controlling"],
            minWords: 10,
            maxWords: 15,
            modelAnswer: "Success comes from embracing the process rather than controlling the outcome.",
            variants: [
                "Success comes from embracing the process rather than controlling the result."
            ],
            tipKo: "전치사 from에 걸리는 동명사 embracing과 controlling이 rather than을 사이에 두고 병렬 구조를 이루어야 합니다."
        },
        {
            id: "wc-73",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "장소 부사구 도치 (자동사 + 주어 수일치)",
            promptKo: "수많은 데이터 이면에 숨겨진 인간의 감정이 놓여 있다.",
            conditionKo: "Behind로 시작하고 도치할 것, 7~12단어, lie, emotions 포함",
            requiredWords: ["behind", "data", "lie", "human", "emotions"],
            minWords: 7,
            maxWords: 12,
            modelAnswer: "Behind countless data lie hidden human emotions.",
            variants: [
                "Behind vast amounts of data lie hidden human emotions."
            ],
            tipKo: "장소/방향의 전치사구(Behind countless data)가 문두로 나와 도치될 때, 동사(lie)는 뒤의 진짜 주어(hidden human emotions, 복수)에 수일치합니다."
        },
        {
            id: "wc-74",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "So + 형용사 보어 도치 + that절",
            promptKo: "그 증거가 너무나 설득력이 있어서 아무도 그의 주장에 반박할 수 없었다.",
            conditionKo: "So compelling으로 시작할 것, 11~15단어, evidence, that, refute 포함",
            requiredWords: ["so", "compelling", "evidence", "that", "refute"],
            minWords: 11,
            maxWords: 15,
            modelAnswer: "So compelling was the evidence that nobody could refute his claim.",
            variants: [
                "So compelling was the evidence that no one could refute his argument."
            ],
            tipKo: "'so + 형용사'가 강조를 위해 문두로 나가면 'So + 형용사 + be동사 + 주어 + that ~' 어순으로 도치됩니다."
        },
        {
            id: "wc-75",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "It is not until A that B 강조구문",
            promptKo: "우리가 자유를 잃고 나서야 비로소 그 진정한 가치를 깨닫는다.",
            conditionKo: "It is not until로 시작할 것, 11~15단어, lose, freedom, realize 포함",
            requiredWords: ["not", "until", "lose", "freedom", "that", "realize"],
            minWords: 11,
            maxWords: 15,
            modelAnswer: "It is not until we lose our freedom that we realize its true value.",
            variants: [
                "It is not until we lose freedom that we realize its true worth."
            ],
            tipKo: "'It is not until A that B'는 'A하고 나서야 비로소 B하다'라는 뜻으로, Not until A가 문두로 도치된 구문과 상호 전환이 빈번합니다."
        },
        {
            id: "wc-76",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "양보의 as 도치 (형용사/명사 + as + S + V)",
            promptKo: "그 이론이 아무리 독창적으로 보일지라도, 실증적 뒷받침이 부족하다.",
            conditionKo: "Original as로 시작할 것, 9~13단어, theory, lacks, empirical 포함",
            requiredWords: ["original", "as", "theory", "lacks", "empirical"],
            minWords: 9,
            maxWords: 13,
            modelAnswer: "Original as the theory may seem, it lacks empirical support.",
            variants: [
                "Original as the theory seems, it lacks empirical evidence."
            ],
            tipKo: "'형용사/부사/무관사명사 + as + 주어 + 동사'는 '비록 ~할지라도'라는 양보의 의미를 지닌 고급 도치 구문입니다."
        },
        {
            id: "wc-77",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "A is to B what C is to D (비유 구문)",
            promptKo: "독서가 정신에 미치는 관계는 운동이 신체에 미치는 관계와 같다.",
            conditionKo: "what exercise is to 활용, 10~14단어, reading, mind, body 포함",
            requiredWords: ["reading", "mind", "what", "exercise", "body"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Reading is to the mind what exercise is to the body.",
            variants: [
                "What exercise is to the body, reading is to the mind."
            ],
            tipKo: "'A is to B what C is to D'는 'A와 B의 관계는 C와 D의 관계와 같다'는 수능 필수 비유 구문입니다."
        },
        {
            id: "wc-78",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "준부정어 도치 + 관계절 결합",
            promptKo: "편견을 버린 사람들은 자신의 세계관을 넓힐 기회를 좀처럼 놓치지 않는다.",
            conditionKo: "Rarely do로 시작할 것, 11~15단어, prejudice, miss, worldview 포함",
            requiredWords: ["rarely", "do", "prejudice", "miss", "worldview"],
            minWords: 11,
            maxWords: 15,
            modelAnswer: "Rarely do people who discard prejudice miss a chance to broaden their worldview.",
            variants: [
                "Rarely do those who abandon prejudice miss an opportunity to expand their worldview."
            ],
            tipKo: "준부정어 Rarely가 문두로 나가면서 주절의 조동사 do가 복수 주어(people/those) 앞으로 도치된 복합 구조입니다."
        },
        {
            id: "wc-79",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "수동 분사구문 + 가주어-진주어 결합",
            promptKo: "급변하는 환경에 직면했을 때, 변화에 적응하는 것이 필수적이다.",
            conditionKo: "Faced with로 시작할 것, 10~14단어, essential, adapt 포함",
            requiredWords: ["faced", "with", "essential", "adapt", "change"],
            minWords: 10,
            maxWords: 14,
            modelAnswer: "Faced with a rapidly changing environment, it is essential to adapt to change.",
            variants: [
                "Faced with a fast-changing environment, it is essential to adapt ourselves to change."
            ],
            tipKo: "'~에 직면하다(be faced with)'에서 수동 분사구문 'Faced with ~'를 쓰고, 주절은 가주어-진주어(it is essential to ~)로 연결합니다."
        },
        {
            id: "wc-80",
            level: "CSAT",
            levelLabel: "수능 킬러",
            grammarFocus: "Had it not been for 가정법 도치",
            promptKo: "선구자들의 용기 있는 희생이 없었더라면, 그 개혁은 성공할 수 없었을 것이다.",
            conditionKo: "Had it not been for로 시작, 12~16단어, sacrifice, reform, succeeded 포함",
            requiredWords: ["had", "it", "not", "been", "for", "reform", "succeeded"],
            minWords: 12,
            maxWords: 16,
            modelAnswer: "Had it not been for the pioneers' brave sacrifice, the reform could not have succeeded.",
            variants: [
                "Had it not been for the courageous sacrifice of pioneers, the reform could not have succeeded."
            ],
            tipKo: "'If it had not been for ~'에서 If가 생략되어 도치된 'Had it not been for ~' 구문과 주절의 'could not have p.p.' 시제 일치에 유의하세요."
        }
    ];
})();
