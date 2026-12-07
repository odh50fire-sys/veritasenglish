(function () {
    window.CONFUSABLE_WORDS_BANK = [
        // ==========================================
        // 1. 유사 철자·발음 (spelling) — 20 pairs
        // ==========================================
        {
            id: "cw-01",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "affect",
                pos: "[동]",
                meaning: "~에 영향을 미치다",
                example: "Lack of sleep can seriously affect your concentration.",
                exampleKo: "수면 부족은 집중력에 심각한 영향을 미칠 수 있다.",
                blank: "Lack of sleep can seriously _______ your concentration."
            },
            wordB: {
                word: "effect",
                pos: "[명]",
                meaning: "효과, 영향, 결과",
                example: "The new study method had an immediate positive effect.",
                exampleKo: "새 공부법은 즉각적인 긍정적 효과를 가져왔다.",
                blank: "The new study method had an immediate positive _______."
            },
            diffSummary: "affect는 주로 동사('영향을 주다'), effect는 주로 명사('효과·결과')로 쓰입니다."
        },
        {
            id: "cw-02",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "accept",
                pos: "[동]",
                meaning: "받아들이다, 수락하다",
                example: "She decided to accept the scholarship offer right away.",
                exampleKo: "그녀는 장학금 제안을 즉시 수락하기로 결정했다.",
                blank: "She decided to _______ the scholarship offer right away."
            },
            wordB: {
                word: "except",
                pos: "[전]",
                meaning: "~을 제외하고",
                example: "Everyone passed the final exam except one student.",
                exampleKo: "한 학생을 제외하고 모두가 기말고사를 통과했다.",
                blank: "Everyone passed the final exam _______ one student."
            },
            diffSummary: "accept는 '수락하다·받다'라는 동사이고, except는 '~을 빼고'라는 뜻의 전치사·접속사입니다."
        },
        {
            id: "cw-03",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "adapt",
                pos: "[동]",
                meaning: "적응하다, 개작하다",
                example: "It takes time to adapt to a new school environment.",
                exampleKo: "새로운 학교 환경에 적응하는 데는 시간이 걸린다.",
                blank: "It takes time to _______ to a new school environment."
            },
            wordB: {
                word: "adopt",
                pos: "[동]",
                meaning: "채택하다, 입양하다",
                example: "The committee voted to adopt a more flexible schedule.",
                exampleKo: "위원회는 더 유연한 일정을 채택하기로 표결했다.",
                blank: "The committee voted to _______ a more flexible schedule."
            },
            diffSummary: "adapt(a)는 '환경에 맞추어 적응하다', adopt(o)는 '방침·아이를 선택해 받아들이다(채택·입양)'입니다."
        },
        {
            id: "cw-04",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "advice",
                pos: "[명]",
                meaning: "조언, 충고 (불가산 명사)",
                example: "My teacher gave me helpful advice on time management.",
                exampleKo: "선생님은 시간 관리에 대해 유익한 조언을 해 주셨다.",
                blank: "My teacher gave me helpful _______ on time management."
            },
            wordB: {
                word: "advise",
                pos: "[동]",
                meaning: "조언하다, 충고하다",
                example: "Doctors advise patients to drink plenty of water daily.",
                exampleKo: "의사들은 환자들에게 매일 물을 충분히 마시라고 조언한다.",
                blank: "Doctors _______ patients to drink plenty of water daily."
            },
            diffSummary: "advice(c, [s] 발음)는 셀 수 없는 명사이고, advise(s, [z] 발음)는 동사입니다."
        },
        {
            id: "cw-05",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "complement",
                pos: "[동/명]",
                meaning: "보완하다, 보완물",
                example: "The warm lighting will complement the wooden furniture nicely.",
                exampleKo: "따뜻한 조명이 원목 가구와 멋지게 어우러져 보완해 줄 것이다.",
                blank: "The warm lighting will _______ the wooden furniture nicely."
            },
            wordB: {
                word: "compliment",
                pos: "[명/동]",
                meaning: "칭찬, 칭찬하다",
                example: "He received a sincere compliment on his clear presentation.",
                exampleKo: "그는 명쾌한 발표에 대해 진심 어린 칭찬을 받았다.",
                blank: "He received a sincere _______ on his clear presentation."
            },
            diffSummary: "complement(e)는 complete(완전하게 하다)에서 온 '보완하다', compliment(i)는 '칭찬(하다)'입니다."
        },
        {
            id: "cw-06",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "desert",
                pos: "[명/동]",
                meaning: "사막; 버리다",
                example: "Camels can survive in the dry desert without water for days.",
                exampleKo: "낙타는 며칠 동안 물 없이도 건조한 사막에서 생존할 수 있다.",
                blank: "Camels can survive in the dry _______ without water for days."
            },
            wordB: {
                word: "dessert",
                pos: "[명]",
                meaning: "후식, 디저트",
                example: "We ordered fresh fruit and ice cream for dessert.",
                exampleKo: "우리는 후식으로 신선한 과일과 아이스크림을 주문했다.",
                blank: "We ordered fresh fruit and ice cream for _______."
            },
            diffSummary: "desert(s 1개)는 '사막·버리다', dessert(s 2개)는 식사 후 먹는 달콤한 '디저트'입니다."
        },
        {
            id: "cw-07",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "economic",
                pos: "[형]",
                meaning: "경제의, 경제학적인",
                example: "The report analyzes recent economic growth in Asia.",
                exampleKo: "그 보고서는 아시아의 최근 경제 성장을 분석한다.",
                blank: "The report analyzes recent _______ growth in Asia."
            },
            wordB: {
                word: "economical",
                pos: "[형]",
                meaning: "경제적인, 절약되는",
                example: "Taking the subway is much more economical than driving.",
                exampleKo: "지하철을 타는 것이 운전하는 것보다 훨씬 더 절약된다.",
                blank: "Taking the subway is much more _______ than driving."
            },
            diffSummary: "economic은 '국가·산업 등 경제 전반의', economical은 '비용이나 자원을 아끼는(알뜰한)' 뜻입니다."
        },
        {
            id: "cw-08",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "emigrate",
                pos: "[동]",
                meaning: "(자국을 떠나) 이민 가다",
                example: "Many people chose to emigrate from Europe in the 1800s.",
                exampleKo: "1800년대에 많은 사람들이 유럽을 떠나 이민 가기를 택했다.",
                blank: "Many people chose to _______ from Europe in the 1800s."
            },
            wordB: {
                word: "immigrate",
                pos: "[동]",
                meaning: "(타국으로) 이민 오다",
                example: "Her grandparents decided to immigrate to Canada for work.",
                exampleKo: "그녀의 조부모님은 일자리를 위해 캐나다로 이민 오기로 결정했다.",
                blank: "Her grandparents decided to _______ to Canada for work."
            },
            diffSummary: "emigrate(e=exit)는 '밖으로 나가다(from)', immigrate(i=in)는 '안으로 들어오다(to)'로 전치사와 함께 구분합니다."
        },
        {
            id: "cw-09",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "loose",
                pos: "[형]",
                meaning: "헐거운, 느슨한",
                example: "This jacket feels too loose around my shoulders.",
                exampleKo: "이 재킷은 어깨 부분이 너무 헐거운 느낌이다.",
                blank: "This jacket feels too _______ around my shoulders."
            },
            wordB: {
                word: "lose",
                pos: "[동]",
                meaning: "잃다, 지다",
                example: "Be careful not to lose your boarding pass at the airport.",
                exampleKo: "공항에서 탑승권을 잃어버리지 않도록 조심하세요.",
                blank: "Be careful not to _______ your boarding pass at the airport."
            },
            diffSummary: "loose(oo, [s] 발음)는 '느슨한'이라는 형용사이고, lose(o, [z] 발음)는 '잃다·패배하다'라는 동사입니다."
        },
        {
            id: "cw-10",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "personal",
                pos: "[형]",
                meaning: "개인의, 사적인",
                example: "Never share your personal password with strangers online.",
                exampleKo: "온라인에서 낯선 사람에게 개인 비밀번호를 절대 공유하지 마세요.",
                blank: "Never share your _______ password with strangers online."
            },
            wordB: {
                word: "personnel",
                pos: "[명]",
                meaning: "직원들, 인력, 인사과",
                example: "Only authorized personnel may enter the research lab.",
                exampleKo: "인가된 직원만 연구실에 출입할 수 있다.",
                blank: "Only authorized _______ may enter the research lab."
            },
            diffSummary: "personal은 '개인의'라는 형용사(강세 앞), personnel은 '조직의 전 직원·인사부'라는 명사(강세 뒤)입니다."
        },
        {
            id: "cw-11",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "principal",
                pos: "[명/형]",
                meaning: "교장, 주요한",
                example: "The school principal welcomed the new freshmen warmly.",
                exampleKo: "교장 선생님이 신입생들을 따뜻하게 환영해 주셨다.",
                blank: "The school _______ welcomed the new freshmen warmly."
            },
            wordB: {
                word: "principle",
                pos: "[명]",
                meaning: "원칙, 원리",
                example: "Honesty is an essential principle in scientific research.",
                exampleKo: "정직함은 과학 연구에서 필수적인 원칙이다.",
                blank: "Honesty is an essential _______ in scientific research."
            },
            diffSummary: "principal(al)은 '교장·가장 중요한', principle(le)은 '원칙·법칙(rule)'을 뜻합니다."
        },
        {
            id: "cw-12",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "quiet",
                pos: "[형]",
                meaning: "조용한",
                example: "Please keep quiet while others are taking the test.",
                exampleKo: "다른 사람들이 시험을 보는 동안 조용히 해 주세요.",
                blank: "Please keep _______ while others are taking the test."
            },
            wordB: {
                word: "quite",
                pos: "[부]",
                meaning: "꽤, 상당히, 완전히",
                example: "The math problem was quite difficult for most students.",
                exampleKo: "그 수학 문제는 대부분의 학생들에게 꽤 어려웠다.",
                blank: "The math problem was _______ difficult for most students."
            },
            diffSummary: "quiet(2음절, 콰이엇)는 '조용한' 형용사이고, quite(1음절, 콰이트)는 '매우·꽤'라는 부사입니다."
        },
        {
            id: "cw-13",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "stationary",
                pos: "[형]",
                meaning: "정지한, 움직이지 않는",
                example: "The train remained stationary at the platform for ten minutes.",
                exampleKo: "기차는 승강장에 10분 동안 정지해 있었다.",
                blank: "The train remained _______ at the platform for ten minutes."
            },
            wordB: {
                word: "stationery",
                pos: "[명]",
                meaning: "문구류, 편지지",
                example: "I bought notebooks and pens at the local stationery store.",
                exampleKo: "나는 동네 문구점에서 공책과 펜을 샀다.",
                blank: "I bought notebooks and pens at the local _______ store."
            },
            diffSummary: "stationary(a)는 '제자리에 서 있는(stay)', stationery(e)는 '편지지·문구류(paper, pen)'입니다."
        },
        {
            id: "cw-14",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "dairy",
                pos: "[형/명]",
                meaning: "유제품의, 낙농장",
                example: "Cheese and yogurt are popular dairy products worldwide.",
                exampleKo: "치즈와 요거트는 전 세계적으로 인기 있는 유제품이다.",
                blank: "Cheese and yogurt are popular _______ products worldwide."
            },
            wordB: {
                word: "diary",
                pos: "[명]",
                meaning: "일기, 다이어리",
                example: "Writing a short English diary every night builds fluency.",
                exampleKo: "매일 밤 짧은 영어 일기를 쓰는 것은 유창성을 길러 준다.",
                blank: "Writing a short English _______ every night builds fluency."
            },
            diffSummary: "dairy(ai)는 '우유·유제품(milk)', diary(ia)는 매일 기록하는 '일기'입니다."
        },
        {
            id: "cw-15",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "wander",
                pos: "[동]",
                meaning: "배회하다, 거닐다",
                example: "Tourists love to wander through the historic narrow streets.",
                exampleKo: "관광객들은 유서 깊은 좁은 거리를 거니는 것을 좋아한다.",
                blank: "Tourists love to _______ through the historic narrow streets."
            },
            wordB: {
                word: "wonder",
                pos: "[동/명]",
                meaning: "궁금해하다; 경이로움",
                example: "I often wonder how birds navigate such long distances.",
                exampleKo: "나는 새들이 어떻게 그렇게 먼 거리를 찾아가는지 종종 궁금하다.",
                blank: "I often _______ how birds navigate such long distances."
            },
            diffSummary: "wander(a)는 '목적 없이 돌아다니다(walk)', wonder(o)는 '호기심을 갖고 궁금해하다'입니다."
        },
        {
            id: "cw-16",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "conscience",
                pos: "[명]",
                meaning: "양심",
                example: "Following your conscience helps you make honest choices.",
                exampleKo: "양심을 따르는 것은 정직한 선택을 내리는 데 도움이 된다.",
                blank: "Following your _______ helps you make honest choices."
            },
            wordB: {
                word: "conscious",
                pos: "[형]",
                meaning: "의식하는, 자각하는",
                example: "Young consumers are becoming more conscious of plastic waste.",
                exampleKo: "젊은 소비자들은 플라스틱 쓰레기를 점점 더 의식하고 있다.",
                blank: "Young consumers are becoming more _______ of plastic waste."
            },
            diffSummary: "conscience(science 포함)는 도덕적 '양심'이라는 명사이고, conscious(-ous)는 '알고 깨어 있는' 형용사입니다."
        },
        {
            id: "cw-17",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "later",
                pos: "[부/형]",
                meaning: "나중에, 더 늦은",
                example: "Let us discuss the remaining details later this afternoon.",
                exampleKo: "남은 세부 사항은 오늘 오후 나중에 논의합시다.",
                blank: "Let us discuss the remaining details _______ this afternoon."
            },
            wordB: {
                word: "latter",
                pos: "[형/명]",
                meaning: "후자의, 후반의",
                example: "Between coffee and tea, I strongly prefer the latter.",
                exampleKo: "커피와 차 중에서 나는 후자를 훨씬 더 선호한다.",
                blank: "Between coffee and tea, I strongly prefer the _______."
            },
            diffSummary: "later(t 1개)는 시간상 '더 뒤에', latter(t 2개)는 앞서 언급한 둘 중 '두 번째 것(후자)'을 가리킵니다."
        },
        {
            id: "cw-18",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "lay",
                pos: "[동]",
                meaning: "~을 눕히다, 놓다, (알을) 낳다 (타동사)",
                example: "Please lay the heavy box gently on the wooden table.",
                exampleKo: "무거운 상자를 나무 탁자 위에 조심스럽게 내려놓으세요.",
                blank: "Please _______ the heavy box gently on the wooden table."
            },
            wordB: {
                word: "lie",
                pos: "[동]",
                meaning: "눕다, 놓여 있다 (자동사)",
                example: "I want to lie down on the sofa after a long walk.",
                exampleKo: "오래 걸은 후 소파에 눕고 싶다.",
                blank: "I want to _______ down on the sofa after a long walk."
            },
            diffSummary: "lay-laid-laid는 목적어가 필요한 타동사('놓다'), lie-lay-lain은 목적어가 없는 자동사('눕다·있다')입니다."
        },
        {
            id: "cw-19",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "raise",
                pos: "[동]",
                meaning: "~을 들어 올리다, 기르다 (타동사)",
                example: "Please raise your hand if you have any questions.",
                exampleKo: "질문이 있으시면 손을 들어 주세요.",
                blank: "Please _______ your hand if you have any questions."
            },
            wordB: {
                word: "rise",
                pos: "[동]",
                meaning: "오르다, 떠오르다, 일어나다 (자동사)",
                example: "The sun will rise early over the eastern mountains tomorrow.",
                exampleKo: "내일 해가 동쪽 산 너머로 일찍 떠오를 것이다.",
                blank: "The sun will _______ early over the eastern mountains tomorrow."
            },
            diffSummary: "raise는 목적어(~을)를 올리는 타동사(규칙 변화), rise는 주어 스스로 올라가는 자동사(rose-risen)입니다."
        },
        {
            id: "cw-20",
            category: "spelling",
            categoryLabel: "🔤 유사 철자·발음",
            wordA: {
                word: "weather",
                pos: "[명]",
                meaning: "날씨, 기상",
                example: "Check the weather forecast before planning an outdoor picnic.",
                exampleKo: "야외 소풍을 계획하기 전에 일기 예보를 확인하세요.",
                blank: "Check the _______ forecast before planning an outdoor picnic."
            },
            wordB: {
                word: "whether",
                pos: "[접]",
                meaning: "~인지 아닌지",
                example: "We are not sure whether the concert will start on time.",
                exampleKo: "우리는 콘서트가 제시간에 시작할지 확실하지 않다.",
                blank: "We are not sure _______ the concert will start on time."
            },
            diffSummary: "weather(ea)는 '날씨'라는 명사이고, whether(h 포함)는 '~인지 여부'를 나타내는 접속사입니다."
        },

        // ==========================================
        // 2. 뉘앙스·용법 차이 (nuance) — 20 pairs
        // ==========================================
        {
            id: "cw-21",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "borrow",
                pos: "[동]",
                meaning: "(남에게서) 빌리다",
                example: "May I borrow your umbrella until the rain stops?",
                exampleKo: "비가 그칠 때까지 네 우산을 좀 빌려도 될까?",
                blank: "May I _______ your umbrella until the rain stops?"
            },
            wordB: {
                word: "lend",
                pos: "[동]",
                meaning: "(남에게) 빌려주다",
                example: "Could you lend me a pen for a minute?",
                exampleKo: "잠깐만 나에게 펜 좀 빌려줄 수 있니?",
                blank: "Could you _______ me a pen for a minute?"
            },
            diffSummary: "borrow는 주어 쪽으로 '가져와 빌리는 것(from)', lend는 남에게 '내어 빌려주는 것(to)'입니다."
        },
        {
            id: "cw-22",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "bring",
                pos: "[동]",
                meaning: "(화자·상대 쪽으로) 가져오다, 데려오다",
                example: "Do not forget to bring your student ID card tomorrow.",
                exampleKo: "내일 학생증을 가져오는 것을 잊지 마세요.",
                blank: "Do not forget to _______ your student ID card tomorrow."
            },
            wordB: {
                word: "take",
                pos: "[동]",
                meaning: "(다른 곳으로) 가져가다, 데려가다",
                example: "Remember to take this medicine with you on the trip.",
                exampleKo: "여행 갈 때 이 약을 챙겨 가는 것을 기억하세요.",
                blank: "Remember to _______ this medicine with you on the trip."
            },
            diffSummary: "bring은 말하는 이나 듣는 이가 있는 '이쪽'으로 오는 방향, take는 현재 위치에서 '저쪽'으로 가는 방향입니다."
        },
        {
            id: "cw-23",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "say",
                pos: "[동]",
                meaning: "(내용을) 말하다",
                example: "What did the coach say about our next practice?",
                exampleKo: "코치님이 다음 연습에 대해 뭐라고 말씀하셨니?",
                blank: "What did the coach _______ about our next practice?"
            },
            wordB: {
                word: "tell",
                pos: "[동]",
                meaning: "(누구에게) 말해 주다, 알리다",
                example: "Please tell me the exact time of the meeting.",
                exampleKo: "나에게 정확한 회의 시간을 말해 주세요.",
                blank: "Please _______ me the exact time of the meeting."
            },
            diffSummary: "say 뒤에는 주로 '말한 내용(절·단어)'이 오고, tell 뒤에는 반드시 '듣는 사람(tell me/him)'이 먼저 옵니다."
        },
        {
            id: "cw-24",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "hear",
                pos: "[동]",
                meaning: "(자연스럽게 소리가) 들리다",
                example: "Did you hear a strange noise outside the window?",
                exampleKo: "창밖에서 이상한 소리가 들렸니?",
                blank: "Did you _______ a strange noise outside the window?"
            },
            wordB: {
                word: "listen",
                pos: "[동]",
                meaning: "(집중해서) 귀 기울여 듣다",
                example: "I always listen to English podcasts during my morning commute.",
                exampleKo: "나는 아침 출근길에 항상 영어 팟캐스트를 듣는다.",
                blank: "I always _______ to English podcasts during my morning commute."
            },
            diffSummary: "hear는 의지와 무관하게 귀로 들리는 감각이고, listen (to)은 의도적으로 집중해 듣는 동작입니다."
        },
        {
            id: "cw-25",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "look",
                pos: "[동]",
                meaning: "(시선을 돌려) 보다",
                example: "Please look at the chart on page twelve carefully.",
                exampleKo: "12페이지에 있는 도표를 주의 깊게 보세요.",
                blank: "Please _______ at the chart on page twelve carefully."
            },
            wordB: {
                word: "watch",
                pos: "[동]",
                meaning: "(움직이는 것을) 지켜보다, 시청하다",
                example: "My family likes to watch movies together on Friday nights.",
                exampleKo: "우리 가족은 금요일 밤마다 함께 영화 보는 것을 좋아한다.",
                blank: "My family likes to _______ movies together on Friday nights."
            },
            diffSummary: "look (at)은 정지된 대상이나 특정 지점에 시선을 두는 것, watch는 화면·경기처럼 움직이고 변하는 대상을 주시하는 것입니다."
        },
        {
            id: "cw-26",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "job",
                pos: "[명]",
                meaning: "직업, 일자리, 특정 과업 (가산)",
                example: "Finding a satisfying job after graduation takes steady preparation.",
                exampleKo: "졸업 후 만족스러운 직장을 찾는 데는 꾸준한 준비가 필요하다.",
                blank: "Finding a satisfying _______ after graduation takes steady preparation."
            },
            wordB: {
                word: "work",
                pos: "[명]",
                meaning: "일, 노동, 업무 전반 (불가산)",
                example: "I have a lot of work to finish before Friday.",
                exampleKo: "금요일 전까지 끝내야 할 일이 아주 많다.",
                blank: "I have a lot of _______ to finish before Friday."
            },
            diffSummary: "job은 셀 수 있는 '직책·일자리·한 건의 일'(a job), work는 셀 수 없는 '노동·업무의 총량'(much work)입니다."
        },
        {
            id: "cw-27",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "fun",
                pos: "[명/형]",
                meaning: "즐거움, 재미있는",
                example: "Playing board games with friends is always great fun.",
                exampleKo: "친구들과 보드게임을 하는 것은 언제나 큰 즐거움이다.",
                blank: "Playing board games with friends is always great _______."
            },
            wordB: {
                word: "funny",
                pos: "[형]",
                meaning: "웃긴, 우스꽝스러운, 이상한",
                example: "The comedian told a funny story that made everyone laugh.",
                exampleKo: "그 코미디언은 모두를 웃게 만든 웃긴 이야기를 했다.",
                blank: "The comedian told a _______ story that made everyone laugh."
            },
            diffSummary: "fun은 기분 좋게 즐기는 '재미있는', funny는 배꼽 잡고 웃기거나 묘하게 이상한 '우스운' 뉘앙스입니다."
        },
        {
            id: "cw-28",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "remember",
                pos: "[동]",
                meaning: "(스스로) 기억하다",
                example: "I clearly remember meeting her at the library last fall.",
                exampleKo: "나는 지난가을 도서관에서 그녀를 만났던 것을 생생히 기억한다.",
                blank: "I clearly _______ meeting her at the library last fall."
            },
            wordB: {
                word: "remind",
                pos: "[동]",
                meaning: "(남에게) 상기시키다, 떠올리게 하다",
                example: "This old song will always remind me of high school.",
                exampleKo: "이 옛 노래는 언제나 나에게 고등학교 시절을 떠올리게 한다.",
                blank: "This old song will always _______ me of high school."
            },
            diffSummary: "remember는 주어가 직접 기억해 내는 것, remind는 대상이나 사람이 누군가에게 기억나게 해 주는 것(remind A of B)입니다."
        },
        {
            id: "cw-29",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "rob",
                pos: "[동]",
                meaning: "(장소·사람에게서) 강탈하다, 털다",
                example: "Two masked men tried to rob the small bank yesterday.",
                exampleKo: "어제 복면을 쓴 두 남자가 그 작은 은행을 털려 했다.",
                blank: "Two masked men tried to _______ the small bank yesterday."
            },
            wordB: {
                word: "steal",
                pos: "[동]",
                meaning: "(물건을) 훔치다",
                example: "Someone managed to steal my bicycle from the school rack.",
                exampleKo: "누군가 학교 거치대에서 내 자전거를 훔쳐 갔다.",
                blank: "Someone managed to _______ my bicycle from the school rack."
            },
            diffSummary: "rob 뒤에는 피해를 입은 '사람·장소'(rob a bank / rob A of B)가 오고, steal 뒤에는 '훔친 물건'(steal money)이 옵니다."
        },
        {
            id: "cw-30",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "win",
                pos: "[동]",
                meaning: "(경기·상·승리를) 이기다, 얻다",
                example: "Our school team trained hard to win the regional championship.",
                exampleKo: "우리 학교 팀은 지역 우승을 차지하기 위해 열심히 훈련했다.",
                blank: "Our school team trained hard to _______ the regional championship."
            },
            wordB: {
                word: "beat",
                pos: "[동]",
                meaning: "(상대 팀·사람을) 물리치다, 이기다",
                example: "It will not be easy to beat last year's defending champion.",
                exampleKo: "작년 우승 팀을 꺾는 것은 쉽지 않을 것이다.",
                blank: "It will not be easy to _______ last year's defending champion."
            },
            diffSummary: "win 뒤에는 '경기·메달·상'(win a game)이 오고, beat 뒤에는 '경쟁 상대·적'(beat the opponent)이 옵니다."
        },
        {
            id: "cw-31",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "spend",
                pos: "[동]",
                meaning: "(시간·돈을) 쓰다, 보내다",
                example: "Students should spend enough time reviewing their mistakes.",
                exampleKo: "학생들은 자신의 실수를 복습하는 데 충분한 시간을 써야 한다.",
                blank: "Students should _______ enough time reviewing their mistakes."
            },
            wordB: {
                word: "waste",
                pos: "[동]",
                meaning: "(시간·돈을) 낭비하다, 허비하다",
                example: "Do not waste your energy worrying about things beyond control.",
                exampleKo: "통제할 수 없는 일을 걱정하며 에너지를 낭비하지 마라.",
                blank: "Do not _______ your energy worrying about things beyond control."
            },
            diffSummary: "spend는 목적을 갖고 시간·돈을 '소비·투자하다'라는 중립적 표현이고, waste는 쓸데없이 '버리다·낭비하다'라는 부정적 표현입니다."
        },
        {
            id: "cw-32",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "alone",
                pos: "[형/부]",
                meaning: "혼자서, 단독으로 (객관적 상태)",
                example: "She prefers to study alone in a quiet corner.",
                exampleKo: "그녀는 조용한 구석에서 혼자 공부하는 것을 선호한다.",
                blank: "She prefers to study _______ in a quiet corner."
            },
            wordB: {
                word: "lonely",
                pos: "[형]",
                meaning: "외로운, 쓸쓸한 (주관적 감정)",
                example: "Moving to a foreign city can feel lonely at first.",
                exampleKo: "낯선 외국 도시로 이사하면 처음에는 외롭게 느껴질 수 있다.",
                blank: "Moving to a foreign city can feel _______ at first."
            },
            diffSummary: "alone은 단지 '옆에 다른 사람이 없는' 물리적 상태이고, lonely는 '외롭고 허전한' 마음의 감정입니다."
        },
        {
            id: "cw-33",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "price",
                pos: "[명]",
                meaning: "(상품·서비스의) 가격, 정가",
                example: "The price of fresh vegetables rose sharply this winter.",
                exampleKo: "올겨울 신선한 채소 가격이 가파르게 올랐다.",
                blank: "The _______ of fresh vegetables rose sharply this winter."
            },
            wordB: {
                word: "cost",
                pos: "[명/동]",
                meaning: "(생산·유지에 드는) 비용, 대가",
                example: "Living in the city center involves a high cost of housing.",
                exampleKo: "도심에 사는 것은 높은 주거 비용을 수반한다.",
                blank: "Living in the city center involves a high _______ of housing."
            },
            diffSummary: "price는 물건을 살 때 소비자가 지불하는 '판매가(high/low)', cost는 어떤 일을 치르거나 만드는 데 드는 '총비용·대가'입니다."
        },
        {
            id: "cw-34",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "home",
                pos: "[명/부]",
                meaning: "가정, 보금자리, 집으로",
                example: "After a stressful day, there is no place like home.",
                exampleKo: "스트레스 가득한 하루가 지난 뒤에는 집만 한 곳이 없다.",
                blank: "After a stressful day, there is no place like _______."
            },
            wordB: {
                word: "house",
                pos: "[명]",
                meaning: "주택, (물리적) 집 건물",
                example: "They painted their wooden house white last summer.",
                exampleKo: "그들은 지난여름에 목조 주택을 흰색으로 칠했다.",
                blank: "They painted their wooden _______ white last summer."
            },
            diffSummary: "house는 지붕과 벽으로 이루어진 '물리적 건물'이고, home은 가족과 안식이 있는 정서적 공간이자 '집으로'라는 부사로도 씁니다."
        },
        {
            id: "cw-35",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "few",
                pos: "[형/대]",
                meaning: "거의 없는 (가산 복수 명사)",
                example: "Very few people knew the real reason behind his decision.",
                exampleKo: "그의 결정 뒤에 숨은 진짜 이유를 아는 사람은 거의 없었다.",
                blank: "Very _______ people knew the real reason behind his decision."
            },
            wordB: {
                word: "little",
                pos: "[형/대]",
                meaning: "거의 없는 (불가산 명사)",
                example: "We have very little time left before the deadline.",
                exampleKo: "마감 기한까지 남은 시간이 거의 없다.",
                blank: "We have very _______ time left before the deadline."
            },
            diffSummary: "few 뒤에는 셀 수 있는 복수 명사(few books), little 뒤에는 셀 수 없는 단수 명사(little water)가 옵니다. (a가 없으면 '거의 없는' 부정)"
        },
        {
            id: "cw-36",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "trip",
                pos: "[명]",
                meaning: "(비교적 짧은 왕복) 여행, 출장",
                example: "Our class went on a weekend trip to Gyeongju.",
                exampleKo: "우리 반은 주말에 경주로 여행을 다녀왔다.",
                blank: "Our class went on a weekend _______ to Gyeongju."
            },
            wordB: {
                word: "travel",
                pos: "[명/동]",
                meaning: "(장거리·전반적인) 여행, 이동하다",
                example: "International travel broadens your perspective on different cultures.",
                exampleKo: "해외여행은 다양한 문화에 대한 시야를 넓혀 준다.",
                blank: "International _______ broadens your perspective on different cultures."
            },
            diffSummary: "trip은 목적지가 정해진 '일회성 여정(a business trip)', travel은 일반적 개념의 '여행(불가산)' 또는 '여행하다'라는 동사입니다."
        },
        {
            id: "cw-37",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "high",
                pos: "[형]",
                meaning: "(위치·수치·수준이) 높은",
                example: "The mountain village is famous for its high air quality.",
                exampleKo: "그 산간 마을은 높은 공기 질로 유명하다.",
                blank: "The mountain village is famous for its _______ air quality."
            },
            wordB: {
                word: "tall",
                pos: "[형]",
                meaning: "(사람·나무·건물 키가) 큰, 높은",
                example: "Several tall pine trees stand behind the school gym.",
                exampleKo: "키 큰 소나무 여러 그루가 학교 체육관 뒤에 서 있다.",
                blank: "Several _______ pine trees stand behind the school gym."
            },
            diffSummary: "tall은 바닥에서 위로 좁고 길게 솟은 사람·나무·빌딩에 쓰고, high는 산·담장·점수·가격·수준 등에 폭넓게 씁니다."
        },
        {
            id: "cw-38",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "hard",
                pos: "[형/부]",
                meaning: "어려운, 단단한; 열심히",
                example: "If you practice hard every day, your pronunciation will improve.",
                exampleKo: "매일 열심히 연습하면 발음이 향상될 것이다.",
                blank: "If you practice _______ every day, your pronunciation will improve."
            },
            wordB: {
                word: "hardly",
                pos: "[부]",
                meaning: "거의 ~않다 (부정어)",
                example: "It was so foggy that I could hardly see the road.",
                exampleKo: "안개가 너무 짙어서 도로가 거의 보이지 않았다.",
                blank: "It was so foggy that I could _______ see the road."
            },
            diffSummary: "hard 자체가 '열심히'라는 부사 역할을 하며, hardly는 -ly가 붙으면서 '거의 ~아니다'라는 완전히 다른 뜻의 준부정어가 됩니다."
        },
        {
            id: "cw-39",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "most",
                pos: "[형/대/부]",
                meaning: "대부분의, 가장",
                example: "In our class, most students enjoy reading graphic novels.",
                exampleKo: "우리 반에서는 대부분의 학생들이 그래픽 노블 읽기를 즐긴다.",
                blank: "In our class, _______ students enjoy reading graphic novels."
            },
            wordB: {
                word: "almost",
                pos: "[부]",
                meaning: "거의 (~할 뻔한, ~에 가까운)",
                example: "We have almost finished translating the entire chapter.",
                exampleKo: "우리는 전체 장의 번역을 거의 끝냈다.",
                blank: "We have _______ finished translating the entire chapter."
            },
            diffSummary: "most는 명사를 꾸미는 형용사('대부분의', most people)로 쓰이지만, almost는 부사이므로 almost all people처럼 수식어가 더 필요합니다."
        },
        {
            id: "cw-40",
            category: "nuance",
            categoryLabel: "💬 뉘앙스·용법 차이",
            wordA: {
                word: "other",
                pos: "[형/대]",
                meaning: "다른 (복수·불가산 명사 앞)",
                example: "Do you have any other questions about the assignment?",
                exampleKo: "과제에 대해 다른 질문이 더 있나요?",
                blank: "Do you have any _______ questions about the assignment?"
            },
            wordB: {
                word: "another",
                pos: "[형/대]",
                meaning: "또 하나의 다른 (단수 가산 명사 앞)",
                example: "Would you like another cup of green tea?",
                exampleKo: "녹차 한 잔 더 드시겠어요?",
                blank: "Would you like _______ cup of green tea?"
            },
            diffSummary: "another(an+other)는 반드시 셀 수 있는 '단수 명사' 앞에, other는 주로 '복수 명사나 불가산 명사' 앞에 옵니다."
        },

        // ==========================================
        // 3. 내신·수능 고빈출 (exam) — 20 pairs
        // ==========================================
        {
            id: "cw-41",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "historic",
                pos: "[형]",
                meaning: "역사적으로 중요한, 기념비적인",
                example: "The two leaders signed a historic peace agreement in Seoul.",
                exampleKo: "두 정상은 서울에서 역사적인 평화 협정에 서명했다.",
                blank: "The two leaders signed a _______ peace agreement in Seoul."
            },
            wordB: {
                word: "historical",
                pos: "[형]",
                meaning: "역사의, 역사에 바탕을 둔",
                example: "She enjoys reading historical novels set in the Joseon dynasty.",
                exampleKo: "그녀는 조선 시대를 배경으로 한 역사 소설 읽기를 즐긴다.",
                blank: "She enjoys reading _______ novels set in the Joseon dynasty."
            },
            diffSummary: "historic은 '역사에 남을 만큼 중대한', historical은 '실제 역사나 과거 사실과 관련된' 뜻입니다."
        },
        {
            id: "cw-42",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "sensitive",
                pos: "[형]",
                meaning: "민감한, 예민한, 세심한",
                example: "My skin is very sensitive to sudden changes in temperature.",
                exampleKo: "내 피부는 급격한 기온 변화에 매우 민감하다.",
                blank: "My skin is very _______ to sudden changes in temperature."
            },
            wordB: {
                word: "sensible",
                pos: "[형]",
                meaning: "분별 있는, 합리적인",
                example: "Saving part of your allowance each month is a sensible habit.",
                exampleKo: "매달 용돈의 일부를 저축하는 것은 현명하고 분별 있는 습관이다.",
                blank: "Saving part of your allowance each month is a _______ habit."
            },
            diffSummary: "sensitive는 감정·자극에 '민감한', sensible은 판단력이 있어 '합리적이고 현명한'이라는 뜻입니다."
        },
        {
            id: "cw-43",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "considerable",
                pos: "[형]",
                meaning: "상당한, 적지 않은",
                example: "The project required a considerable amount of time and effort.",
                exampleKo: "그 프로젝트는 상당한 양의 시간과 노력을 필요로 했다.",
                blank: "The project required a _______ amount of time and effort."
            },
            wordB: {
                word: "considerate",
                pos: "[형]",
                meaning: "사려 깊은, 배려하는",
                example: "It was very considerate of you to offer your seat.",
                exampleKo: "자리를 양보해 주시다니 정말 사려 깊으시네요.",
                blank: "It was very _______ of you to offer your seat."
            },
            diffSummary: "considerable(-able)은 양·정도가 '상당히 큰', considerate(-ate)는 남의 입장을 헤아리는 '배려심 깊은'입니다."
        },
        {
            id: "cw-44",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "industrial",
                pos: "[형]",
                meaning: "산업의, 공업의",
                example: "Rapid industrial development transformed the quiet fishing town.",
                exampleKo: "급속한 산업 발전이 조용했던 어촌 마을을 변화시켰다.",
                blank: "Rapid _______ development transformed the quiet fishing town."
            },
            wordB: {
                word: "industrious",
                pos: "[형]",
                meaning: "근면한, 부지런한",
                example: "Ants are often praised as industrious creatures in fables.",
                exampleKo: "개미는 우화에서 종종 근면한 생물로 칭송받는다.",
                blank: "Ants are often praised as _______ creatures in fables."
            },
            diffSummary: "industrial은 '공업·산업(industry)과 관련된', industrious는 사람·태도가 '부지런하고 성실한' 뜻입니다."
        },
        {
            id: "cw-45",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "respectable",
                pos: "[형]",
                meaning: "존경받을 만한, 훌륭한",
                example: "She has built a respectable career in environmental engineering.",
                exampleKo: "그녀는 환경 공학 분야에서 존경받을 만한 경력을 쌓았다.",
                blank: "She has built a _______ career in environmental engineering."
            },
            wordB: {
                word: "respectful",
                pos: "[형]",
                meaning: "공손한, 예의 바른",
                example: "Visitors should remain respectful when entering quiet cultural sites.",
                exampleKo: "방문객들은 조용한 문화유적지에 들어갈 때 공손한 태도를 유지해야 한다.",
                blank: "Visitors should remain _______ when entering quiet cultural sites."
            },
            diffSummary: "respectable(-able)은 남에게 '존경받을 만한', respectful(-ful)은 남을 향해 '공경하고 예의를 갖춘' 뜻입니다."
        },
        {
            id: "cw-46",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "imaginable",
                pos: "[형]",
                meaning: "상상할 수 있는",
                example: "The museum displays every imaginable tool from ancient times.",
                exampleKo: "그 박물관은 고대 시대의 상상할 수 있는 모든 도구를 전시한다.",
                blank: "The museum displays every _______ tool from ancient times."
            },
            wordB: {
                word: "imaginative",
                pos: "[형]",
                meaning: "상상력이 풍부한, 창의적인",
                example: "Children often invent imaginative stories using simple cardboard boxes.",
                exampleKo: "아이들은 종종 단순한 골판지 상자를 가지고 상상력이 풍부한 이야기를 만들어 낸다.",
                blank: "Children often invent _______ stories using simple cardboard boxes."
            },
            diffSummary: "imaginable은 '생각해 낼 수 있는(주로 every/all과 함께)', imaginative는 '창의적 상상력이 넘치는' 뜻입니다."
        },
        {
            id: "cw-47",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "literary",
                pos: "[형]",
                meaning: "문학의, 문학적인",
                example: "Metaphors and symbols are common literary devices in poetry.",
                exampleKo: "은유와 상징은 시에서 흔히 쓰이는 문학적 장치이다.",
                blank: "Metaphors and symbols are common _______ devices in poetry."
            },
            wordB: {
                word: "literal",
                pos: "[형]",
                meaning: "글자 그대로의, 직역의",
                example: "Idioms rarely make sense if you take their literal meaning.",
                exampleKo: "관용구는 글자 그대로의 뜻으로 받아들이면 말이 안 되는 경우가 많다.",
                blank: "Idioms rarely make sense if you take their _______ meaning."
            },
            diffSummary: "literary(literature)는 '문학의', literal(letter)은 비유가 아닌 '문자 그대로의' 뜻입니다. (참고: literate '읽고 쓸 줄 아는')"
        },
        {
            id: "cw-48",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "electric",
                pos: "[형]",
                meaning: "전기의, 전기로 작동하는",
                example: "More drivers are switching to electric vehicles to cut emissions.",
                exampleKo: "배출가스를 줄이기 위해 더 많은 운전자가 전기차로 바꾸고 있다.",
                blank: "More drivers are switching to _______ vehicles to cut emissions."
            },
            wordB: {
                word: "electronic",
                pos: "[형]",
                meaning: "전자의, 전자 공학의",
                example: "Please turn off all electronic devices before the flight departs.",
                exampleKo: "비행기가 출발하기 전에 모든 전자 기기의 전원을 꺼 주세요.",
                blank: "Please turn off all _______ devices before the flight departs."
            },
            diffSummary: "electric은 전력을 동력으로 쓰는 기구(전기차·기타), electronic은 반도체·회로 등 '전자 기술' 기반 기기(전자책·전자기기)에 씁니다."
        },
        {
            id: "cw-49",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "altitude",
                pos: "[명]",
                meaning: "고도, 해발 높이",
                example: "At high altitude, the air becomes thinner and colder.",
                exampleKo: "높은 고도에서는 공기가 더 희박해지고 차가워진다.",
                blank: "At high _______, the air becomes thinner and colder."
            },
            wordB: {
                word: "attitude",
                pos: "[명]",
                meaning: "태도, 마음가짐",
                example: "A positive attitude helps you overcome difficult challenges.",
                exampleKo: "긍정적인 태도는 어려운 난관을 극복하는 데 도움이 된다.",
                blank: "A positive _______ helps you overcome difficult challenges."
            },
            diffSummary: "altitude(al-)는 지면에서의 '높이·고도', attitude(at-)는 대상에 대한 '태도·자세'입니다. (aptitude '적성'도 주의!)"
        },
        {
            id: "cw-50",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "confirm",
                pos: "[동]",
                meaning: "확인하다, 확정하다",
                example: "Please call the hotel to confirm your reservation details.",
                exampleKo: "예약 세부 사항을 확정하려면 호텔에 전화해 주세요.",
                blank: "Please call the hotel to _______ your reservation details."
            },
            wordB: {
                word: "conform",
                pos: "[동]",
                meaning: "따르다, 순응하다 (to)",
                example: "Every player must conform to the official safety rules.",
                exampleKo: "모든 선수는 공식 안전 수칙을 따라야 한다.",
                blank: "Every player must _______ to the official safety rules."
            },
            diffSummary: "confirm(-firm, 굳건히 하다)은 사실·예약을 '확인·확정하다', conform(-form, 모양을 맞추다)은 규칙·관습에 '순응하다'입니다."
        },
        {
            id: "cw-51",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "preserve",
                pos: "[동]",
                meaning: "보존하다, 보호하다",
                example: "We must work together to preserve endangered marine habitats.",
                exampleKo: "우리는 멸종 위기의 해양 서식지를 보존하기 위해 협력해야 한다.",
                blank: "We must work together to _______ endangered marine habitats."
            },
            wordB: {
                word: "reserve",
                pos: "[동/명]",
                meaning: "예약하다, 비축하다",
                example: "It is wise to reserve train tickets early for holidays.",
                exampleKo: "명절에는 기차표를 일찍 예약하는 것이 현명하다.",
                blank: "It is wise to _______ train tickets early for holidays."
            },
            diffSummary: "preserve(pre-)는 손상되지 않게 '미리 지켜 보존하다', reserve(re-)는 나중에 쓰려고 '따로 떼어 예약·비축하다'입니다."
        },
        {
            id: "cw-52",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "acquire",
                pos: "[동]",
                meaning: "습득하다, 얻다, 인수하다",
                example: "Reading widely helps learners acquire natural expressions quickly.",
                exampleKo: "폭넓게 읽는 것은 학습자가 자연스러운 표현을 빠르게 습득하도록 돕는다.",
                blank: "Reading widely helps learners _______ natural expressions quickly."
            },
            wordB: {
                word: "require",
                pos: "[동]",
                meaning: "필요로 하다, 요구하다",
                example: "Most universities require an official transcript during admission.",
                exampleKo: "대부분의 대학은 입학 과정에서 공식 성적 증명서를 요구한다.",
                blank: "Most universities _______ an official transcript during admission."
            },
            diffSummary: "acquire는 노력해서 지식·물건을 '얻다(획득)', require는 조건·자격 등을 '필요로 하다(요구)'입니다."
        },
        {
            id: "cw-53",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "contribute",
                pos: "[동]",
                meaning: "기여하다, 공헌하다, 원인이 되다",
                example: "Regular exercise can contribute to better mental health.",
                exampleKo: "규칙적인 운동은 더 나은 정신 건강에 기여할 수 있다.",
                blank: "Regular exercise can _______ to better mental health."
            },
            wordB: {
                word: "distribute",
                pos: "[동]",
                meaning: "분배하다, 배포하다",
                example: "Volunteers helped distribute warm blankets to local shelters.",
                exampleKo: "자원봉사자들이 지역 쉼터에 따뜻한 담요를 나누어 주는 것을 도왔다.",
                blank: "Volunteers helped _______ warm blankets to local shelters."
            },
            diffSummary: "contribute(con-, 함께 모으다)는 '기여·기부하다(to)', distribute(dis-, 사방으로 나누다)는 '배분·유통하다'입니다."
        },
        {
            id: "cw-54",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "exhausted",
                pos: "[형]",
                meaning: "기진맥진한, 고갈된",
                example: "The runners looked completely exhausted after the long marathon.",
                exampleKo: "달리기 선수들은 긴 마라톤 후에 완전히 기진맥진해 보였다.",
                blank: "The runners looked completely _______ after the long marathon."
            },
            wordB: {
                word: "exhaustive",
                pos: "[형]",
                meaning: "철저한, 빠짐없는, 철저히 조사하는",
                example: "The scientists conducted an exhaustive study on climate data.",
                exampleKo: "과학자들은 기후 데이터에 대해 철저하고 빠짐없는 연구를 수행했다.",
                blank: "The scientists conducted an _______ study on climate data."
            },
            diffSummary: "exhausted는 체력·자원이 '다 써버려 지친', exhaustive는 모든 가능성을 남김없이 다룬 '철저하고 망라한'이라는 뜻입니다."
        },
        {
            id: "cw-55",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "valuable",
                pos: "[형]",
                meaning: "가치 있는, 귀중한",
                example: "Teamwork provides valuable experience for future careers.",
                exampleKo: "팀워크는 미래의 경력을 위한 귀중한 경험을 제공한다.",
                blank: "Teamwork provides _______ experience for future careers."
            },
            wordB: {
                word: "invaluable",
                pos: "[형]",
                meaning: "값을 매길 수 없을 만큼 귀중한",
                example: "Her guidance proved invaluable throughout the difficult research.",
                exampleKo: "그녀의 지도는 어려운 연구 내내 값을 매길 수 없을 만큼 귀중했다.",
                blank: "Her guidance proved _______ throughout the difficult research."
            },
            diffSummary: "invaluable의 in-은 반대가 아니라 '가격으로 따질 수 없을(not able to be valued) 만큼 극도로 귀한' 강조 의미입니다. (반대말은 valueless)"
        },
        {
            id: "cw-56",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "efficient",
                pos: "[형]",
                meaning: "효율적인, 능률적인 (시간·비용 대비)",
                example: "Using flashcards is an efficient way to review vocabulary.",
                exampleKo: "플래시카드를 사용하는 것은 어휘를 복습하는 효율적인 방법이다.",
                blank: "Using flashcards is an _______ way to review vocabulary."
            },
            wordB: {
                word: "effective",
                pos: "[형]",
                meaning: "효과적인, 유효한 (목적 달성)",
                example: "Clear examples make grammar explanations much more effective.",
                exampleKo: "명확한 예문은 문법 설명을 훨씬 더 효과적으로 만든다.",
                blank: "Clear examples make grammar explanations much more _______."
            },
            diffSummary: "efficient는 '적은 자원으로 낭비 없이 해내는(능률)', effective는 '원하는 결과·효과를 제대로 내는(효과)'입니다."
        },
        {
            id: "cw-57",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "confident",
                pos: "[형]",
                meaning: "자신감 있는, 확신하는",
                example: "After weeks of practice, she felt confident on stage.",
                exampleKo: "몇 주간의 연습 끝에 그녀는 무대 위에서 자신감을 느꼈다.",
                blank: "After weeks of practice, she felt _______ on stage."
            },
            wordB: {
                word: "confidential",
                pos: "[형]",
                meaning: "기밀의, 비밀의",
                example: "All medical records are kept strictly confidential by law.",
                exampleKo: "모든 의료 기록은 법에 따라 엄격히 기밀로 유지된다.",
                blank: "All medical records are kept strictly _______ by law."
            },
            diffSummary: "confident는 '스스로를 믿고 자신 있는', confidential은 '남에게 믿고 맡긴 비밀·기밀의' 뜻입니다."
        },
        {
            id: "cw-58",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "classic",
                pos: "[형/명]",
                meaning: "고전적인, 일류의, 대표적 명작",
                example: "This novel is considered a classic work of modern literature.",
                exampleKo: "이 소설은 현대 문학의 대표적인 고전 명작으로 여겨진다.",
                blank: "This novel is considered a _______ work of modern literature."
            },
            wordB: {
                word: "classical",
                pos: "[형]",
                meaning: "고전주의의, 클래식 음악의, 고대 그리스·로마의",
                example: "Listening to classical music helps me focus while reading.",
                exampleKo: "클래식 음악을 듣는 것은 독서할 때 집중하는 데 도움이 된다.",
                blank: "Listening to _______ music helps me focus while reading."
            },
            diffSummary: "classic은 시대를 초월해 '유명하고 전형적인(명작·명품)', classical은 '클래식 음악·고대 그리스 로마 문화'처럼 특정 양식을 가리킵니다."
        },
        {
            id: "cw-59",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "imply",
                pos: "[동]",
                meaning: "암시하다, 넌지시 내비치다",
                example: "His quiet smile seemed to imply agreement with our plan.",
                exampleKo: "그의 잔잔한 미소는 우리 계획에 동의한다는 것을 암시하는 듯했다.",
                blank: "His quiet smile seemed to _______ agreement with our plan."
            },
            wordB: {
                word: "infer",
                pos: "[동]",
                meaning: "추론하다, 미루어 짐작하다",
                example: "Readers can infer the character's feelings from her actions.",
                exampleKo: "독자들은 등장인물의 행동을 통해 그녀의 감정을 추론할 수 있다.",
                blank: "Readers can _______ the character's feelings from her actions."
            },
            diffSummary: "말하거나 글 쓰는 사람이 뜻을 '슬쩍 담는 것'이 imply, 듣거나 읽는 사람이 단서를 보고 '추리해 내는 것'이 infer입니다."
        },
        {
            id: "cw-60",
            category: "exam",
            categoryLabel: "🎓 내신·수능 고빈출",
            wordA: {
                word: "comprehensive",
                pos: "[형]",
                meaning: "포괄적인, 종합적인",
                example: "The textbook offers a comprehensive guide to English syntax.",
                exampleKo: "그 교과서는 영어 구문에 대한 포괄적인 안내서를 제공한다.",
                blank: "The textbook offers a _______ guide to English syntax."
            },
            wordB: {
                word: "comprehensible",
                pos: "[형]",
                meaning: "이해할 수 있는, 알기 쉬운",
                example: "Good teachers explain complex theories in comprehensible language.",
                exampleKo: "좋은 교사는 복잡한 이론을 이해하기 쉬운 언어로 설명한다.",
                blank: "Good teachers explain complex theories in _______ language."
            },
            diffSummary: "comprehensive(-ive)는 여러 요소를 넓게 '다 아우르는(종합적)', comprehensible(-ible)은 뜻이 명확해 '이해할 수 있는'입니다."
        }
    ];
})();
