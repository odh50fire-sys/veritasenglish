(function () {
    window.AI_ROLEPLAY_SCENARIOS = [
        // ==========================================
        // 1. ✈️ 여행·생존 (travel) - 10 scenarios
        // ==========================================
        {
            id: "rp-travel-01",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "☕",
            level: 3,
            titleKo: "카페 음료 커스텀 주문하기",
            descKo: "아이스 오트 라떼, 얼음 적게, 테이크아웃까지 원어민처럼 주문합니다.",
            keyPhrases: ["can I get", "oat milk instead", "easy on the ice", "to go"],
            turns: [
                {
                    partnerEn: "Hi there! Welcome in—what can I get started for you today?",
                    partnerKo: "안녕하세요! 어서 오세요—오늘 어떤 음료로 준비해 드릴까요?",
                    userGoalKo: "'can I get'을 써서 아이스 라떼 톨 사이즈 한 잔 주문하기",
                    targetPhrase: "can I get",
                    modelReplyEn: "Hi! Can I get a tall iced latte, please?",
                    modelReplyKo: "안녕하세요! 아이스 라떼 톨 사이즈 한 잔 주세요."
                },
                {
                    partnerEn: "Sure thing, a tall iced latte. Would you like regular whole milk with that?",
                    partnerKo: "네, 톨 사이즈 아이스 라떼요. 우유는 기본 일반 우유로 드릴까요?",
                    userGoalKo: "'oat milk instead'를 사용해 오트 밀크로 변경 요청하기",
                    targetPhrase: "oat milk instead",
                    modelReplyEn: "Actually, could I do oat milk instead?",
                    modelReplyKo: "혹시 대신 오트 밀크로 바꿀 수 있을까요?"
                },
                {
                    partnerEn: "No problem, oat milk it is. Any adjustments to the ice or sweetness?",
                    partnerKo: "물론이죠, 오트 밀크로 해드릴게요. 얼음이나 당도는 조절해 드릴까요?",
                    userGoalKo: "'easy on the ice'를 써서 얼음을 적게 넣어 달라고 부탁하기",
                    targetPhrase: "easy on the ice",
                    modelReplyEn: "Yes, please go easy on the ice if you can.",
                    modelReplyKo: "네, 가능하면 얼음은 적게 넣어 주세요."
                },
                {
                    partnerEn: "Got it! Will that be for here or are you taking it with you?",
                    partnerKo: "알겠습니다! 매장에서 드시고 가시나요, 아니면 가져가시나요?",
                    userGoalKo: "'to go'를 사용해 포장(테이크아웃)이라고 말하기",
                    targetPhrase: "to go",
                    modelReplyEn: "I'll take it to go, thanks so much!",
                    modelReplyKo: "포장으로 가져갈게요, 정말 감사합니다!"
                }
            ]
        },
        {
            id: "rp-travel-02",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🛂",
            level: 3,
            titleKo: "공항 입국 심사 통과하기",
            descKo: "방문 목적, 체류 기간, 숙소 위치 등 입국 심사관의 질문에 침착하게 답합니다.",
            keyPhrases: ["here for", "staying for", "booked a hotel", "return ticket"],
            turns: [
                {
                    partnerEn: "Next, please. Passport and boarding pass. What is the purpose of your visit?",
                    partnerKo: "다음 분 오세요. 여권과 탑승권 주세요. 방문 목적이 무엇인가요?",
                    userGoalKo: "'here for'를 써서 휴가/관광 목적으로 왔다고 답하기",
                    targetPhrase: "here for",
                    modelReplyEn: "Hello! I'm here for a short vacation and some sightseeing.",
                    modelReplyKo: "안녕하세요! 짧은 휴가와 관광을 하러 왔습니다."
                },
                {
                    partnerEn: "Nice! And how long are you planning to stay in the country?",
                    partnerKo: "좋네요! 이곳에는 얼마나 머무실 계획인가요?",
                    userGoalKo: "'staying for'를 사용해 일주일간 체류할 예정이라고 말하기",
                    targetPhrase: "staying for",
                    modelReplyEn: "I'll be staying for seven days, flying back next Sunday.",
                    modelReplyKo: "7일간 머물 예정이고, 다음 주 일요일에 돌아갑니다."
                },
                {
                    partnerEn: "Okay, where will you be staying during your trip?",
                    partnerKo: "알겠습니다. 여행 기간 동안 어디서 지내시나요?",
                    userGoalKo: "'booked a hotel'을 써서 시내에 있는 호텔을 예약했다고 설명하기",
                    targetPhrase: "booked a hotel",
                    modelReplyEn: "I booked a hotel near downtown called the Grand Central Inn.",
                    modelReplyKo: "시내 근처의 그랜드 센트럴 인이라는 호텔을 예약했습니다."
                },
                {
                    partnerEn: "Do you have proof of your onward or return flight?",
                    partnerKo: "출국 또는 귀국 항공편 증빙 서류가 있으신가요?",
                    userGoalKo: "'return ticket'을 사용해 귀국 항공권 예약 내역을 보여줄 수 있다고 답하기",
                    targetPhrase: "return ticket",
                    modelReplyEn: "Yes, I have a copy of my return ticket right here on my phone.",
                    modelReplyKo: "네, 여기 제 휴대폰에 귀국 항공권 사본이 있습니다."
                }
            ]
        },
        {
            id: "rp-travel-03",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🏨",
            level: 3,
            titleKo: "호텔 체크인 및 룸 요청하기",
            descKo: "예약 확인, 조용한 고층 객실 요청, 조식 및 와이파이 안내까지 자연스럽게 묻습니다.",
            keyPhrases: ["reservation under", "higher floor", "breakfast included", "late check-out"],
            turns: [
                {
                    partnerEn: "Good afternoon! Welcome to the Harbor View Hotel. How may I help you?",
                    partnerKo: "안녕하세요! 하버 뷰 호텔에 오신 것을 환영합니다. 무엇을 도와드릴까요?",
                    userGoalKo: "'reservation under'를 써서 본인 이름으로 된 예약을 체크인하기",
                    targetPhrase: "reservation under",
                    modelReplyEn: "Hi, I'd like to check in. I have a reservation under Minjun Kim.",
                    modelReplyKo: "안녕하세요, 체크인하려고요. 김민준 이름으로 예약되어 있습니다."
                },
                {
                    partnerEn: "Yes, I see your booking for three nights. Do you have any room preferences?",
                    partnerKo: "네, 3박 예약이 확인되었습니다. 특별히 선호하시는 객실 조건이 있나요?",
                    userGoalKo: "'higher floor'를 사용해 조용한 고층 방이 가능한지 묻기",
                    targetPhrase: "higher floor",
                    modelReplyEn: "If possible, could I get a quiet room on a higher floor?",
                    modelReplyKo: "가능하다면 조용한 고층 객실로 받을 수 있을까요?"
                },
                {
                    partnerEn: "Let me check—yes, we have Room 1408 facing the garden. Here are your key cards.",
                    partnerKo: "확인해 볼게요—네, 정원이 보이는 1408호로 배정해 드렸습니다. 카드 키 여기 있습니다.",
                    userGoalKo: "'breakfast included'를 써서 조식이 포함되어 있는지 확인하기",
                    targetPhrase: "breakfast included",
                    modelReplyEn: "Thank you! Could you confirm if I have breakfast included with my stay?",
                    modelReplyKo: "감사합니다! 혹시 제 숙박에 조식이 포함되어 있는지 확인해 주실 수 있나요?"
                },
                {
                    partnerEn: "Yes, breakfast is served from 7 to 10 a.m. on the second floor. Anything else?",
                    partnerKo: "네, 조식은 오전 7시부터 10시까지 2층에서 제공됩니다. 더 필요한 건 없으신가요?",
                    userGoalKo: "'late check-out'을 사용해 마지막 날 레이트 체크아웃이 가능한지 문의하기",
                    targetPhrase: "late check-out",
                    modelReplyEn: "Just one more thing—is it possible to request a late check-out on Sunday?",
                    modelReplyKo: "한 가지만 더요—일요일에 레이트 체크아웃을 요청할 수 있을까요?"
                }
            ]
        },
        {
            id: "rp-travel-04",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🍽️",
            level: 3,
            titleKo: "레스토랑 웨이팅 및 알레르기 문의하기",
            descKo: "예약 없이 방문해 대기 시간을 묻고, 메뉴 추천과 음식 알레르기 주의사항을 전달합니다.",
            keyPhrases: ["table for two", "how long is the wait", "allergic to", "what do you recommend"],
            turns: [
                {
                    partnerEn: "Good evening! Welcome to Bella Bistro. Do you have a reservation with us tonight?",
                    partnerKo: "안녕하세요! 벨라 비스트로에 오신 걸 환영합니다. 오늘 저녁 예약하셨나요?",
                    userGoalKo: "'table for two'를 써서 예약은 없지만 2인석 자리가 있는지 묻기",
                    targetPhrase: "table for two",
                    modelReplyEn: "Hi, we don't have a reservation, sorry. Do you have a table for two?",
                    modelReplyKo: "안녕하세요, 죄송하지만 예약은 못 했어요. 2인 테이블 자리 있을까요?"
                },
                {
                    partnerEn: "We're quite busy right now, so there is a short wait list. Would you like to put your name down?",
                    partnerKo: "지금 손님이 꽤 많아서 잠깐 대기가 있어요. 대기자 명단에 올려드릴까요?",
                    userGoalKo: "'how long is the wait'을 사용해 대기 시간이 대략 얼마나 되는지 묻기",
                    targetPhrase: "how long is the wait",
                    modelReplyEn: "Sure, roughly how long is the wait right now?",
                    modelReplyKo: "네, 지금 대기 시간이 대략 얼마나 될까요?"
                },
                {
                    partnerEn: "About fifteen minutes! Actually, a booth just opened up—right this way. Have you looked at the menu?",
                    partnerKo: "15분 정도요! 아, 마침 부스 자리가 하나 났네요—이쪽으로 오세요. 메뉴는 보셨나요?",
                    userGoalKo: "'what do you recommend'를 써서 인기 있는 대표 메뉴를 추천받기",
                    targetPhrase: "what do you recommend",
                    modelReplyEn: "Everything looks delicious! What do you recommend as your signature dish?",
                    modelReplyKo: "다 맛있어 보이네요! 이곳 대표 메뉴로 어떤 걸 추천하시나요?"
                },
                {
                    partnerEn: "Our seafood pasta is amazing! Before I put your order in, any dietary restrictions?",
                    partnerKo: "저희 해산물 파스타가 정말 훌륭해요! 주문 넣기 전에 못 드시는 음식이나 식단 제한이 있으신가요?",
                    userGoalKo: "'allergic to'를 사용해 땅콩 알레르기가 있음을 미리 알리기",
                    targetPhrase: "allergic to",
                    modelReplyEn: "Yes, I'm allergic to peanuts, so please make sure there aren't any in the dish.",
                    modelReplyKo: "네, 제가 땅콩 알레르기가 있어서 요리에 들어가지 않게 확인 부탁드려요."
                }
            ]
        },
        {
            id: "rp-travel-05",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🚇",
            level: 2,
            titleKo: "지하철 길 묻고 환승 확인하기",
            descKo: "역무원이나 현지인에게 목적지까지 가는 노선, 환승역, 출구 방향을 묻습니다.",
            keyPhrases: ["how do I get to", "which line", "transfer at", "how many stops"],
            turns: [
                {
                    partnerEn: "Excuse me, you look a little lost! Need a hand with the subway map?",
                    partnerKo: "실례지만 조금 길을 헤매시는 것 같네요! 지하철 노선도 보는 걸 도와드릴까요?",
                    userGoalKo: "'how do I get to'를 써서 자연사 박물관에 가는 길을 묻기",
                    targetPhrase: "how do I get to",
                    modelReplyEn: "Oh, thank you! How do I get to the Natural History Museum from here?",
                    modelReplyKo: "아, 감사합니다! 여기서 자연사 박물관까지 어떻게 가나요?"
                },
                {
                    partnerEn: "That's pretty easy to reach from this station. You just need to head uptown.",
                    partnerKo: "이 역에서 가기 아주 쉬워요. 업타운 방향 열차를 타시면 됩니다.",
                    userGoalKo: "'which line'을 사용해 몇 호선(무슨 노선)을 타야 하는지 확인하기",
                    targetPhrase: "which line",
                    modelReplyEn: "Got it. Which line should I take—the Blue Line or the Red Line?",
                    modelReplyKo: "알겠습니다. 블루 라인과 레드 라인 중에 어떤 노선을 타야 하나요?"
                },
                {
                    partnerEn: "Take the Red Line first for three stops, and then you'll need to switch trains.",
                    partnerKo: "먼저 레드 라인을 타고 세 정거장 가신 다음에 열차를 갈아타셔야 해요.",
                    userGoalKo: "'transfer at'을 써서 어느 역에서 환승해야 하는지 묻기",
                    targetPhrase: "transfer at",
                    modelReplyEn: "Okay, and which station should I transfer at?",
                    modelReplyKo: "네, 그럼 어느 역에서 환승해야 하나요?"
                },
                {
                    partnerEn: "Transfer at Union Square to the Green Line going north. You're almost there!",
                    partnerKo: "유니온 스퀘어 역에서 북행 그린 라인으로 환승하세요. 그럼 거의 다 온 거예요!",
                    userGoalKo: "'how many stops'를 써서 환승 후 몇 정거장을 더 가야 하는지 묻기",
                    targetPhrase: "how many stops",
                    modelReplyEn: "Thanks! After I transfer, how many stops is it until the museum?",
                    modelReplyKo: "감사합니다! 환승한 뒤에는 박물관까지 몇 정거장인가요?"
                }
            ]
        },
        {
            id: "rp-travel-06",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🛍️",
            level: 3,
            titleKo: "옷 가게에서 사이즈 교환 및 택스 리펀 요청하기",
            descKo: "마음에 드는 옷의 다른 사이즈를 찾고, 피팅 후 면세 서류 발급까지 요청합니다.",
            keyPhrases: ["try this on", "smaller size", "does it come in", "tax refund"],
            turns: [
                {
                    partnerEn: "Hi there! Let me know if you need help finding anything in the store.",
                    partnerKo: "안녕하세요! 매장에서 찾으시는 물건이 있으면 편하게 말씀해 주세요.",
                    userGoalKo: "'try this on'을 써서 이 재킷을 입어봐도 되는지 묻기",
                    targetPhrase: "try this on",
                    modelReplyEn: "Hi! Where are the fitting rooms? I'd love to try this on.",
                    modelReplyKo: "안녕하세요! 탈의실이 어디 있나요? 이걸 한번 입어보고 싶어요."
                },
                {
                    partnerEn: "They're right at the back on your left! How did that medium jacket fit?",
                    partnerKo: "뒤쪽 왼쪽에 있어요! 미디엄 사이즈 재킷은 잘 맞으셨나요?",
                    userGoalKo: "'smaller size'를 사용해 소매가 길어서 한 치수 작은 사이즈가 있는지 묻기",
                    targetPhrase: "smaller size",
                    modelReplyEn: "It's a bit loose on the sleeves. Do you have this in a smaller size?",
                    modelReplyKo: "소매가 조금 크네요. 혹시 이거 한 치수 작은 사이즈가 있나요?"
                },
                {
                    partnerEn: "Let me check—here's a small! Oh, that fits you much better.",
                    partnerKo: "확인해 볼게요—여기 스몰 사이즈예요! 오, 그게 훨씬 잘 어울리시네요.",
                    userGoalKo: "'does it come in'을 써서 네이비나 블랙 같은 다른 색상도 있는지 묻기",
                    targetPhrase: "does it come in",
                    modelReplyEn: "I love the fit! Does it come in navy or black as well?",
                    modelReplyKo: "핏이 정말 마음에 들어요! 혹시 네이비나 블랙 색상으로도 나오나요?"
                },
                {
                    partnerEn: "Yes, we have navy right here. I'll ring that up for you at the register!",
                    partnerKo: "네, 여기 네이비 색상도 있어요. 계산대에서 바로 결제 도와드릴게요!",
                    userGoalKo: "'tax refund'를 사용해 외국인 관광객 택스 리펀(세금 환급) 양식을 요청하기",
                    targetPhrase: "tax refund",
                    modelReplyEn: "I'll take the navy one! Also, could I get a tax refund form with my receipt?",
                    modelReplyKo: "네이비 색상으로 살게요! 그리고 영수증과 함께 택스 리펀 서류도 받을 수 있을까요?"
                }
            ]
        },
        {
            id: "rp-travel-07",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "💊",
            level: 4,
            titleKo: "해외 약국에서 증상 설명하고 약 추천받기",
            descKo: "여행 중 감기나 소화불량 증상을 설명하고 알맞은 일반의약품과 복용법을 묻습니다.",
            keyPhrases: ["came down with", "over-the-counter", "make me drowsy", "how often"],
            turns: [
                {
                    partnerEn: "Hello, welcome to City Pharmacy. What brings you in today?",
                    partnerKo: "안녕하세요, 시티 약국입니다. 오늘 어떤 일로 오셨나요?",
                    userGoalKo: "'came down with'를 써서 어제부터 목이 아프고 감기 기운이 있다고 말하기",
                    targetPhrase: "came down with",
                    modelReplyEn: "Hi, I think I came down with a bad cold yesterday—I have a sore throat and a runny nose.",
                    modelReplyKo: "안녕하세요, 어제 심한 감기에 걸린 것 같아요—목이 아프고 콧물이 나요."
                },
                {
                    partnerEn: "I'm sorry to hear that. Do you have a fever, or just cold symptoms?",
                    partnerKo: "저런, 힘드시겠네요. 열도 나시나요, 아니면 감기 증상만 있으신가요?",
                    userGoalKo: "'over-the-counter'를 사용해 처방전 없이 살 수 있는 감기약을 추천해 달라고 하기",
                    targetPhrase: "over-the-counter",
                    modelReplyEn: "No fever, thankfully. Could you recommend a good over-the-counter cold medicine?",
                    modelReplyKo: "다행히 열은 없어요. 처방전 없이 살 수 있는 좋은 감기약 하나 추천해 주실 수 있나요?"
                },
                {
                    partnerEn: "This multi-symptom formula works very fast for sore throats and congestion.",
                    partnerKo: "이 종합 감기약이 인후통과 코막힘에 효과가 아주 빨라요.",
                    userGoalKo: "'make me drowsy'를 써서 낮에 돌아다녀야 해서 졸리는 성분인지 확인하기",
                    targetPhrase: "make me drowsy",
                    modelReplyEn: "I still have to walk around today—will this one make me drowsy?",
                    modelReplyKo: "오늘 낮에 계속 돌아다녀야 하는데, 이 약을 먹으면 졸릴까요?"
                },
                {
                    partnerEn: "Good catch! Let me give you the non-drowsy daytime version instead.",
                    partnerKo: "잘 물어보셨어요! 대신 졸리지 않는 낮용 제품으로 드릴게요.",
                    userGoalKo: "'how often'을 사용해 하루에 몇 번, 어떻게 복용해야 하는지 묻기",
                    targetPhrase: "how often",
                    modelReplyEn: "That's much better, thank you. How often should I take it?",
                    modelReplyKo: "그게 훨씬 낫겠네요, 감사합니다. 이 약은 얼마나 자주 먹어야 하나요?"
                }
            ]
        },
        {
            id: "rp-travel-08",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🧳",
            level: 4,
            titleKo: "공항에서 분실 수하물 신고하기",
            descKo: "수하물 수취대에 짐이 나오지 않아 항공사 데스크에서 특징을 설명하고 배송을 요청합니다.",
            keyPhrases: ["didn't show up", "claim tag", "looks like", "deliver it to"],
            turns: [
                {
                    partnerEn: "Baggage Service Desk, how can I help you today?",
                    partnerKo: "수하물 서비스 데스크입니다. 무엇을 도와드릴까요?",
                    userGoalKo: "'didn't show up'을 써서 수하물 찾는 곳에 내 캐리어가 나오지 않았다고 말하기",
                    targetPhrase: "didn't show up",
                    modelReplyEn: "Hi, everyone else got their bags, but my suitcase didn't show up on the carousel.",
                    modelReplyKo: "안녕하세요, 다른 사람들은 다 짐을 찾았는데 제 캐리어가 컨베이어 벨트에 나오지 않았어요."
                },
                {
                    partnerEn: "I'm so sorry about that. May I see your boarding pass and luggage receipt?",
                    partnerKo: "정말 죄송합니다. 탑승권과 수하물 영수증을 볼 수 있을까요?",
                    userGoalKo: "'claim tag'를 사용해 수하물 표(클레임 태그)를 여기 있다고 건네기",
                    targetPhrase: "claim tag",
                    modelReplyEn: "Sure, here is my boarding pass and the baggage claim tag.",
                    modelReplyKo: "네, 여기 제 탑승권과 수하물 클레임 태그가 있습니다."
                },
                {
                    partnerEn: "Thanks. Let me file a delayed bag report. Can you describe your suitcase?",
                    partnerKo: "감사합니다. 수하물 지연 신고서를 작성할게요. 캐리어가 어떻게 생겼는지 설명해 주시겠어요?",
                    userGoalKo: "'looks like'를 써서 캐리어의 색상과 특징을 구체적으로 묘사하기",
                    targetPhrase: "looks like",
                    modelReplyEn: "It's a large dark green hard-shell case, and it looks like it has a yellow ribbon tied to the handle.",
                    modelReplyKo: "큰 짙은 녹색 하드 케이스이고, 손잡이에 노란 리본이 묶여 있는 모양이에요."
                },
                {
                    partnerEn: "Got it. It looks like it missed the connecting flight and will arrive tonight.",
                    partnerKo: "확인되었습니다. 연결편에 실리지 못해서 오늘 밤 도착할 예정이네요.",
                    userGoalKo: "'deliver it to'를 사용해 숙소 호텔로 짐을 배송해 줄 수 있는지 요청하기",
                    targetPhrase: "deliver it to",
                    modelReplyEn: "Will the airline deliver it to my hotel once it arrives?",
                    modelReplyKo: "짐이 도착하면 항공사에서 제 호텔로 배송해 주시나요?"
                }
            ]
        },
        {
            id: "rp-travel-09",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🚕",
            level: 2,
            titleKo: "택시/우버에서 목적지 및 하차 조율하기",
            descKo: "승차 확인부터 교통 체증 우회, 내려달라는 위치 지정까지 기사님과 소통합니다.",
            keyPhrases: ["heading to", "in a bit of a rush", "take the scenic route", "drop me off"],
            turns: [
                {
                    partnerEn: "Hi! Are you Minjun? Just confirming our destination before we pull away.",
                    partnerKo: "안녕하세요! 민준 님 맞으시죠? 출발하기 전에 목적지만 확인할게요.",
                    userGoalKo: "'heading to'를 써서 페리 터미널로 가고 있다고 확인해 주기",
                    targetPhrase: "heading to",
                    modelReplyEn: "Yes, that's me! We're heading to the Ferry Terminal.",
                    modelReplyKo: "네, 맞아요! 페리 터미널로 가는 길이에요."
                },
                {
                    partnerEn: "Great, Ferry Terminal it is. Traffic looks normal—any hurry today?",
                    partnerKo: "좋아요, 페리 터미널이네요. 교통은 무난해 보이는데, 오늘 좀 급하신가요?",
                    userGoalKo: "'in a bit of a rush'를 써서 배 시간에 맞춰야 해서 조금 서두르고 있다고 말하기",
                    targetPhrase: "in a bit of a rush",
                    modelReplyEn: "Actually, I'm in a bit of a rush to catch the 3 p.m. boat.",
                    modelReplyKo: "사실 오후 3시 배를 타야 해서 조금 급한 편이에요."
                },
                {
                    partnerEn: "Gotcha! I'll take the expressway instead of the coastal road to save ten minutes.",
                    partnerKo: "알겠습니다! 해안 도로 대신 고속도로로 가면 10분 정도 아낄 수 있어요.",
                    userGoalKo: "'take the scenic route'를 사용해 돌아가는 경치 좋은 길은 다음에 가겠다고 유쾌하게 답하기",
                    targetPhrase: "take the scenic route",
                    modelReplyEn: "Sounds good—I'll have to take the scenic route some other time!",
                    modelReplyKo: "좋아요—경치 좋은 길은 다음 기회에 가야겠네요!"
                },
                {
                    partnerEn: "Haha, good call! We're pulling up to the terminal now. Right in front of the main doors?",
                    partnerKo: "하하, 좋은 선택이에요! 이제 터미널에 다 왔습니다. 정문 바로 앞에 세워드릴까요?",
                    userGoalKo: "'drop me off'를 사용해 횡단보도 바로 건너편 모퉁이에 내려달라고 말하기",
                    targetPhrase: "drop me off",
                    modelReplyEn: "Actually, could you drop me off right at the corner by the ticket booth?",
                    modelReplyKo: "혹시 매표소 옆 모퉁이 쪽에 내려주실 수 있을까요?"
                }
            ]
        },
        {
            id: "rp-travel-10",
            category: "travel",
            categoryLabel: "✈️ 여행·생존",
            icon: "🧾",
            level: 4,
            titleKo: "식당 계산서 확인 및 정중히 정정하기",
            descKo: "계산서에 잘못 찍힌 메뉴를 정중히 짚어내고, 카드 분할 결제(더치페이)를 요청합니다.",
            keyPhrases: ["check please", "looks like there's a mistake", "didn't order", "split the bill"],
            turns: [
                {
                    partnerEn: "How was everything tonight? Can I get you any dessert or coffee?",
                    partnerKo: "오늘 저녁 식사는 어떠셨나요? 디저트나 커피 더 필요하신가요?",
                    userGoalKo: "'check please'를 써서 식사는 다 했으니 계산서를 부탁드리기",
                    targetPhrase: "check please",
                    modelReplyEn: "Everything was wonderful, thanks! Could we get the check please?",
                    modelReplyKo: "다 너무 맛있었어요, 감사합니다! 계산서 좀 주시겠어요?"
                },
                {
                    partnerEn: "Of course! Here is your bill whenever you're ready.",
                    partnerKo: "물론이죠! 준비되시면 계산해 드릴게요. 여기 계산서입니다.",
                    userGoalKo: "'looks like there's a mistake'를 써서 계산서에 착오가 있는 것 같다고 정중히 말하기",
                    targetPhrase: "looks like there's a mistake",
                    modelReplyEn: "Excuse me, it looks like there's a mistake on the bill.",
                    modelReplyKo: "실례지만, 계산서에 착오가 있는 것 같아요."
                },
                {
                    partnerEn: "Oh, let me take a look! Which item seems wrong?",
                    partnerKo: "어머, 한번 볼게요! 어떤 항목이 잘못되었나요?",
                    userGoalKo: "'didn't order'를 사용해 2인분 음료나 사이드 메뉴 중 시키지 않은 것이 포함됐다고 설명하기",
                    targetPhrase: "didn't order",
                    modelReplyEn: "There's a bottle of sparkling water listed here, but we didn't order that.",
                    modelReplyKo: "여기에 탄산수 한 병이 찍혀 있는데, 저희는 그걸 주문하지 않았거든요."
                },
                {
                    partnerEn: "My apologies! I'll take that right off and bring a fresh total. Paying with one card?",
                    partnerKo: "정말 죄송합니다! 바로 빼고 새 계산서 가져다드릴게요. 카드 하나로 결제하시나요?",
                    userGoalKo: "'split the bill'을 사용해 두 장의 카드로 반씩 나눠 계산해 달라고 요청하기",
                    targetPhrase: "split the bill",
                    modelReplyEn: "Thank you! Actually, could we split the bill evenly between two cards?",
                    modelReplyKo: "감사합니다! 혹시 두 장의 카드로 반씩 나눠 결제할 수 있을까요?"
                }
            ]
        },

        // ==========================================
        // 2. 🏫 학교·캠퍼스 (campus) - 10 scenarios
        // ==========================================
        {
            id: "rp-campus-01",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "👩‍🏫",
            level: 4,
            titleKo: "교수님 오피스 아워에 과제 질문하기",
            descKo: "연구실 면담 시간에 에세이 주제 방향을 확인하고, 참고 자료와 분량 기준을 여쭤봅니다.",
            keyPhrases: ["got a minute", "on the right track", "narrow down", "office hours"],
            turns: [
                {
                    partnerEn: "Come on in! Welcome to my office hours. What can I help you with today?",
                    partnerKo: "들어오세요! 오피스 아워에 잘 왔어요. 오늘 어떤 일로 찾아왔나요?",
                    userGoalKo: "'got a minute'을 써서 잠깐 에세이 개요를 봐주실 시간이 있는지 정중히 묻기",
                    targetPhrase: "got a minute",
                    modelReplyEn: "Hi Professor Miller! Have you got a minute to look over my essay outline?",
                    modelReplyKo: "안녕하세요, 밀러 교수님! 제 에세이 개요를 잠깐 봐주실 시간이 있으신가요?"
                },
                {
                    partnerEn: "Sure, have a seat. Tell me a bit about your main thesis so far.",
                    partnerKo: "물론이죠, 앉아요. 지금까지 잡은 핵심 논지에 대해 이야기해 볼까요?",
                    userGoalKo: "'on the right track'을 써서 내 방향이 맞게 가고 있는지 확인하고 싶다고 말하기",
                    targetPhrase: "on the right track",
                    modelReplyEn: "I'm comparing renewable energy policies in two cities, and I want to make sure I'm on the right track.",
                    modelReplyKo: "두 도시의 재생에너지 정책을 비교하고 있는데, 제가 올바른 방향으로 가고 있는지 확인하고 싶어서요."
                },
                {
                    partnerEn: "The comparison is interesting, though covering all energy types in five pages might be too broad.",
                    partnerKo: "비교 주제는 흥미로운데, 5페이지 분량에 모든 에너지원을 다 다루기엔 범위가 너무 넓을 수 있어요.",
                    userGoalKo: "'narrow down'을 사용해 태양광 정책으로 주제를 좁히는 게 좋을지 여쭤보기",
                    targetPhrase: "narrow down",
                    modelReplyEn: "That makes sense. Should I narrow down my focus to just solar power incentives?",
                    modelReplyKo: "맞는 말씀이네요. 태양광 지원 정책만으로 초점을 좁히는 게 좋을까요?"
                },
                {
                    partnerEn: "Yes, focusing on solar incentives will make your argument much sharper! Let me know if you need sources.",
                    partnerKo: "네, 태양광 지원 정책에 집중하면 논지가 훨씬 날카로워질 거예요! 참고 자료가 필요하면 말해요.",
                    userGoalKo: "'office hours'를 써서 초안 완성 후 다음 주 면담 시간에 다시 와도 되는지 묻기",
                    targetPhrase: "office hours",
                    modelReplyEn: "Thanks so much! Can I drop by your office hours next week once I finish my first draft?",
                    modelReplyKo: "정말 감사합니다! 1차 초안을 끝낸 뒤에 다음 주 오피스 아워에 다시 들러도 될까요?"
                }
            ]
        },
        {
            id: "rp-campus-02",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "🤝",
            level: 3,
            titleKo: "팀 프로젝트 역할 분담 및 일정 조율하기",
            descKo: "조별 과제 첫 모임에서 맡을 파트를 정하고 마감 일정과 공유 문서를 합의합니다.",
            keyPhrases: ["divide up", "take charge of", "touch base", "meet the deadline"],
            turns: [
                {
                    partnerEn: "Hey! Glad we got paired up for the marketing presentation. Where should we start?",
                    partnerKo: "안녕! 마케팅 발표 팀으로 같이 배정돼서 다행이야. 어디서부터 시작할까?",
                    userGoalKo: "'divide up'을 써서 먼저 업무를 어떻게 나눌지 정하자고 제안하기",
                    targetPhrase: "divide up",
                    modelReplyEn: "Same here! First, why don't we divide up the sections among the three of us?",
                    modelReplyKo: "나도! 먼저 우리 셋이서 파트를 어떻게 나눌지 정해보자."
                },
                {
                    partnerEn: "Good idea. We have market research, data visuals, and the final slide design.",
                    partnerKo: "좋은 생각이야. 시장 조사, 데이터 시각화, 그리고 최종 슬라이드 디자인이 있어.",
                    userGoalKo: "'take charge of'를 사용해 시장 조사 파트를 본인이 맡겠다고 지원하기",
                    targetPhrase: "take charge of",
                    modelReplyEn: "I'm pretty comfortable with research, so I can take charge of gathering the market data.",
                    modelReplyKo: "난 자료 조사 쪽이 편해서, 시장 데이터 수집 파트를 내가 맡을게."
                },
                {
                    partnerEn: "Awesome, I'll handle the charts and visuals! When should we check each other's progress?",
                    partnerKo: "좋아, 그럼 내가 차트랑 시각 자료를 맡을게! 서로 진행 상황은 언제 확인하면 좋을까?",
                    userGoalKo: "'touch base'를 써서 수요일 수업 후에 잠깐 만나 중간 점검하자고 제안하기",
                    targetPhrase: "touch base",
                    modelReplyEn: "Let's touch base right after class on Wednesday to see how everyone is doing.",
                    modelReplyKo: "수요일 수업 끝나고 바로 잠깐 만나서 각자 어디까지 했는지 체크하자."
                },
                {
                    partnerEn: "Wednesday works for me. The presentation is next Friday, right?",
                    partnerKo: "수요일 좋아. 발표가 다음 주 금요일이지?",
                    userGoalKo: "'meet the deadline'을 써서 마감 기한을 맞추려면 목요일 밤까지 슬라이드를 합쳐야 한다고 말하기",
                    targetPhrase: "meet the deadline",
                    modelReplyEn: "Yep! So if we want to meet the deadline comfortably, let's combine our slides by Thursday night.",
                    modelReplyKo: "응! 그러니까 여유 있게 마감 기한을 맞추려면 목요일 밤까지는 슬라이드를 합치자."
                }
            ]
        },
        {
            id: "rp-campus-03",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "📚",
            level: 2,
            titleKo: "대학 도서관 자료 찾기 및 대출 연장하기",
            descKo: "사서에게 원하는 전공 서적의 위치를 묻고, 기존에 빌린 책의 대출 기간을 연장합니다.",
            keyPhrases: ["looking for a book", "checked out", "renew", "due date"],
            turns: [
                {
                    partnerEn: "Hello, Library Information Desk. How can I assist you?",
                    partnerKo: "안녕하세요, 도서관 안내 데스크입니다. 무엇을 도와드릴까요?",
                    userGoalKo: "'looking for a book'을 써서 사회학 입문 서적을 찾고 있는데 서가 위치를 묻기",
                    targetPhrase: "looking for a book",
                    modelReplyEn: "Hi! I'm looking for a book on modern sociology, but I couldn't find it on the third floor.",
                    modelReplyKo: "안녕하세요! 현대 사회학 관련 책을 찾고 있는데 3층에서 못 찾겠어서요."
                },
                {
                    partnerEn: "Let me check the catalog for you. Ah, all print copies are currently borrowed by other students.",
                    partnerKo: "목록을 확인해 드릴게요. 아, 인쇄본은 현재 다른 학생들이 모두 대출해 갔네요.",
                    userGoalKo: "'checked out'을 써서 전부 대출 중인지, 전자책(e-book) 버전은 있는지 묻기",
                    targetPhrase: "checked out",
                    modelReplyEn: "Oh, they're all checked out? Do we have an e-book version available online?",
                    modelReplyKo: "아, 전부 대출되었나요? 혹시 온라인으로 볼 수 있는 전자책 버전은 있나요?"
                },
                {
                    partnerEn: "Yes, you can access the PDF right through your student portal! Anything else I can help with?",
                    partnerKo: "네, 학생 포털에서 바로 PDF로 보실 수 있어요! 다른 도움 필요하신가요?",
                    userGoalKo: "'renew'를 사용해 지난주에 빌린 다른 책 두 권의 대출을 연장하고 싶다고 말하기",
                    targetPhrase: "renew",
                    modelReplyEn: "Actually, yes—I'd like to renew two books I borrowed last week.",
                    modelReplyKo: "네, 마침 지난주에 빌린 책 두 권을 대출 연장하고 싶어요."
                },
                {
                    partnerEn: "Sure, just scan your student ID card right here. Done—you've got two extra weeks!",
                    partnerKo: "네, 여기에 학생증을 스캔해 주세요. 완료됐습니다—2주 더 연장되었어요!",
                    userGoalKo: "'due date'를 써서 새로운 반납 예정일이 언제인지 확인하기",
                    targetPhrase: "due date",
                    modelReplyEn: "Great, thank you! What is the new due date for those?",
                    modelReplyKo: "좋아요, 감사합니다! 그럼 새 반납 예정일이 언제인가요?"
                }
            ]
        },
        {
            id: "rp-campus-04",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "📝",
            level: 4,
            titleKo: "수강 신청 대기(Waitlist) 교수님께 승인 요청하기",
            descKo: "정원이 마감된 필수 과목을 듣기 위해 교수님께 대기 순번과 수강 허가 코드를 요청합니다.",
            keyPhrases: ["on the waitlist", "required for my major", "any chance", "permission code"],
            turns: [
                {
                    partnerEn: "Hi there! Did you enjoy the first lecture today?",
                    partnerKo: "안녕하세요! 오늘 첫 수업은 흥미로웠나요?",
                    userGoalKo: "'on the waitlist'을 써서 수업이 너무 좋았는데 아직 수강 대기자 명단에 있다고 말하기",
                    targetPhrase: "on the waitlist",
                    modelReplyEn: "Yes, I really loved it, Professor! Actually, I'm currently on the waitlist for this class.",
                    modelReplyKo: "네, 정말 좋았어요, 교수님! 사실 제가 지금 이 수업 대기자 명단에 올라와 있거든요."
                },
                {
                    partnerEn: "Ah, this seminar fills up fast every semester. What number are you on the list?",
                    partnerKo: "아, 이 세미나는 매 학기 금방 마감되곤 해요. 대기 몇 번인가요?",
                    userGoalKo: "'required for my major'를 사용해 2번이고 전공 필수 과목이라 꼭 들어야 한다고 설명하기",
                    targetPhrase: "required for my major",
                    modelReplyEn: "I'm second on the list, and this course is required for my major to graduate on time.",
                    modelReplyKo: "대기 2번이고, 제때 졸업하려면 이 과목이 전공 필수로 꼭 필요해서요."
                },
                {
                    partnerEn: "I see. Usually a couple of students drop during the first week, so don't worry too much yet.",
                    partnerKo: "그렇군요. 보통 첫 주에 한두 명씩 수강 철회를 하니 아직 너무 걱정하지 말아요.",
                    userGoalKo: "'any chance'를 써서 정원이 안 빠지면 청강이나 추가 정원 허가가 가능한지 조심스럽게 묻기",
                    targetPhrase: "any chance",
                    modelReplyEn: "Is there any chance you could squeeze in one more student if nobody drops?",
                    modelReplyKo: "혹시 아무도 취소하지 않으면 한 명만 더 받아주실 수 있을까요?"
                },
                {
                    partnerEn: "Since you're a senior and showed up on day one, I can add one extra seat for you.",
                    partnerKo: "졸업반이기도 하고 첫날부터 열심히 출석했으니, 한 자리 추가로 열어줄게요.",
                    userGoalKo: "'permission code'를 사용해 수강 등록을 위한 승인 코드를 어떻게 받을 수 있는지 여쭤보기",
                    targetPhrase: "permission code",
                    modelReplyEn: "Thank you so much! Should I email you later to get the permission code?",
                    modelReplyKo: "정말 감사합니다! 수강 승인 코드를 받으려면 나중에 메일을 드리면 될까요?"
                }
            ]
        },
        {
            id: "rp-campus-05",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "🏠",
            level: 3,
            titleKo: "기숙사 룸메이트와 생활 규칙 정하기",
            descKo: "새 룸메이트와 입주 첫날 수면 시간, 청소 당번, 친구 초대 등 공동생활 규칙을 상의합니다.",
            keyPhrases: ["set some ground rules", "early bird", "take turns", "give a heads-up"],
            turns: [
                {
                    partnerEn: "Looks like we're finally all unpacked! This dorm room actually feels pretty cozy.",
                    partnerKo: "이제 짐 정리가 다 끝난 것 같네! 기숙사 방이 생각보다 꽤 아늑하다.",
                    userGoalKo: "'set some ground rules'를 써서 편하게 지내기 위해 몇 가지 기본 규칙을 정하자고 제안하기",
                    targetPhrase: "set some ground rules",
                    modelReplyEn: "Totally! Before classes start, maybe we should set some ground rules so we're both comfortable.",
                    modelReplyKo: "맞아! 수업 시작하기 전에 둘 다 편하게 지낼 수 있게 기본 규칙을 좀 정해두는 게 어때?"
                },
                {
                    partnerEn: "For sure, that always prevents awkwardness later. Are you someone who stays up late?",
                    partnerKo: "물론이지, 그래야 나중에 어색한 일이 안 생기지. 너는 밤늦게까지 깨어 있는 편이야?",
                    userGoalKo: "'early bird'를 사용해 아침형 인간이라 평일 밤 11시 반쯤 자는 편이라고 말하기",
                    targetPhrase: "early bird",
                    modelReplyEn: "I'm more of an early bird—I usually try to go to bed around 11:30 on weekdays.",
                    modelReplyKo: "난 좀 아침형 인간이라 평일에는 보통 밤 11시 반쯤 자려고 하는 편이야."
                },
                {
                    partnerEn: "Good to know! I'll use headphones and keep my desk lamp low after 11:30. What about cleaning?",
                    partnerKo: "알겠어! 11시 반 이후에는 헤드폰 쓰고 스탠드 불도 낮출게. 청소는 어떻게 할까?",
                    userGoalKo: "'take turns'를 사용해 매주 번갈아 가며 쓰레기 비우기와 바닥 청소를 하자고 제안하기",
                    targetPhrase: "take turns",
                    modelReplyEn: "How about we take turns taking out the trash and vacuuming every weekend?",
                    modelReplyKo: "주말마다 번갈아 가면서 쓰레기 버리고 청소기 돌리는 건 어때?"
                },
                {
                    partnerEn: "Deal! One last thing—is it okay if friends hang out here occasionally?",
                    partnerKo: "좋아! 마지막으로 하나만—가끔 친구들이 방에 놀러 와도 괜찮을까?",
                    userGoalKo: "'give a heads-up'을 써서 괜찮지만 미리 문자로 알려주자고 약속하기",
                    targetPhrase: "give a heads-up",
                    modelReplyEn: "Of course! Just give a heads-up by text beforehand so we know when someone's coming over.",
                    modelReplyKo: "당연하지! 누가 오기 전에 문자로 미리 귀띔만 해 주자."
                }
            ]
        },
        {
            id: "rp-campus-06",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "🎤",
            level: 5,
            titleKo: "영어 발표 질의응답(Q&A) 자연스럽게 대처하기",
            descKo: "발표를 마친 뒤 청중의 까다로운 질문에 감사 인사를 전하고 논리적으로 보충 설명합니다.",
            keyPhrases: ["open the floor", "great question", "in other words", "follow up with"],
            turns: [
                {
                    partnerEn: "Thank you for a very clear presentation! We have about five minutes left before the next speaker.",
                    partnerKo: "아주 명쾌한 발표 감사합니다! 다음 발표자 전까지 5분 정도 시간이 남았네요.",
                    userGoalKo: "'open the floor'를 써서 이제 청중의 질문을 받겠다고 안내하기",
                    targetPhrase: "open the floor",
                    modelReplyEn: "Thank you! I'd like to open the floor for any questions you might have.",
                    modelReplyKo: "감사합니다! 이제 궁금하신 점에 대해 질문을 받도록 하겠습니다."
                },
                {
                    partnerEn: "Yes, I have a question—your survey sample size was mostly college students. Doesn't that skew the results?",
                    partnerKo: "네, 질문 하나 있습니다—설문 표본이 대부분 대학생이던데, 결과가 한쪽으로 치우치지 않을까요?",
                    userGoalKo: "'great question'을 써서 좋은 지적이라고 인정한 뒤, 연구 대상의 한계를 설명하기",
                    targetPhrase: "great question",
                    modelReplyEn: "That's a great question. Since our focus was Gen Z spending habits, we targeted campus groups intentionally.",
                    modelReplyKo: "정말 좋은 질문입니다. 저희 연구 초점이 Z세대의 소비 습관이어서 의도적으로 대학생 집단을 대상으로 삼았습니다."
                },
                {
                    partnerEn: "I see, so you weren't trying to generalize the data to older demographics?",
                    partnerKo: "아, 그러니까 기성세대 전체로 데이터를 일반화하려던 건 아니었군요?",
                    userGoalKo: "'in other words'를 사용해 맞다며 핵심 요지를 다시 한번 명료하게 정리하기",
                    targetPhrase: "in other words",
                    modelReplyEn: "Exactly. In other words, the findings only reflect young adults in urban campuses.",
                    modelReplyKo: "정확합니다. 다시 말해, 이번 결과는 도심 대학가의 청년층만 반영한 것입니다."
                },
                {
                    partnerEn: "Got it, thank you for clarifying! I'd actually love to read your full dataset if possible.",
                    partnerKo: "이해했습니다, 명확히 설명해 주셔서 감사해요! 가능하면 전체 데이터 자료도 받아보고 싶네요.",
                    userGoalKo: "'follow up with'를 써서 발표 후 이메일로 자료 링크를 보내드리겠다고 답하기",
                    targetPhrase: "follow up with",
                    modelReplyEn: "I'd be happy to share that! Give me your email after class and I'll follow up with the link.",
                    modelReplyKo: "기꺼이 공유해 드릴게요! 수업 후에 이메일 알려주시면 자료 링크를 보내드리겠습니다."
                }
            ]
        },
        {
            id: "rp-campus-07",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "📣",
            level: 2,
            titleKo: "동아리 박람회에서 가입 및 체험 문의하기",
            descKo: "캠퍼스 동아리 부스에 들러 활동 내용, 모임 빈도, 초보자 참여 가능 여부를 묻습니다.",
            keyPhrases: ["all about", "how often do you meet", "open to beginners", "sign up"],
            turns: [
                {
                    partnerEn: "Hey! Welcome to the Outdoor Adventure Club booth! Interested in joining?",
                    partnerKo: "안녕! 야외 탐험 동아리 부스에 잘 왔어! 가입에 관심 있니?",
                    userGoalKo: "'all about'을 써서 이 동아리가 주로 어떤 활동을 하는 곳인지 묻기",
                    targetPhrase: "all about",
                    modelReplyEn: "Hi! Maybe—could you tell me what your club is all about?",
                    modelReplyKo: "안녕! 관심 있어서 왔어—이 동아리가 주로 어떤 활동을 하는지 알려줄 수 있어?"
                },
                {
                    partnerEn: "We go hiking, kayaking, and stargazing around the region! It's super chill and social.",
                    partnerKo: "우리 지역 근처로 하이킹도 가고 카약도 타고 별도 보러 다녀! 아주 자유롭고 친목 위주야.",
                    userGoalKo: "'how often do you meet'을 사용해 정기 모임이나 활동이 얼마나 자주 있는지 묻기",
                    targetPhrase: "how often do you meet",
                    modelReplyEn: "That sounds awesome! How often do you meet during the semester?",
                    modelReplyKo: "정말 재미있겠다! 학기 중에 모임은 얼마나 자주 있어?"
                },
                {
                    partnerEn: "We usually have a quick meeting every Thursday evening and a trip every other weekend.",
                    partnerKo: "보통 매주 목요일 저녁에 짧게 모이고, 격주 주말마다 나들이를 가.",
                    userGoalKo: "'open to beginners'를 써서 등산이나 카약 경험이 없는 초보자도 괜찮은지 묻기",
                    targetPhrase: "open to beginners",
                    modelReplyEn: "I've never tried kayaking before—is the club open to beginners?",
                    modelReplyKo: "나 카약은 한 번도 안 타봤는데, 초보자도 들어갈 수 있어?"
                },
                {
                    partnerEn: "100%! Most of us started with zero experience, and we provide all the gear.",
                    partnerKo: "당연하지! 우리 대부분도 아무 경험 없이 시작했고, 장비도 다 빌려줘.",
                    userGoalKo: "'sign up'을 사용해 이번 주 체험 활동에 신청하고 싶다고 말하기",
                    targetPhrase: "sign up",
                    modelReplyEn: "Count me in! Where can I sign up for this weekend's hike?",
                    modelReplyKo: "나도 참여할래! 이번 주말 하이킹은 어디서 신청하면 돼?"
                }
            ]
        },
        {
            id: "rp-campus-08",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "🩺",
            level: 4,
            titleKo: "학교 보건실 진료 및 병결 확인서 받기",
            descKo: "고열과 어지럼증으로 학교 보건실을 방문해 당일 진료를 예약하고 수업 결석용 진단서를 요청합니다.",
            keyPhrases: ["walk-in appointment", "running a fever", "excused absence", "pick it up"],
            turns: [
                {
                    partnerEn: "Campus Health Center, good morning. Do you have an appointment with a nurse or doctor today?",
                    partnerKo: "캠퍼스 보건실입니다, 좋은 아침이에요. 오늘 간호사나 의사 진료 예약하셨나요?",
                    userGoalKo: "'walk-in appointment'를 써서 예약 없이 왔는데 당일 현장 진료가 가능한지 묻기",
                    targetPhrase: "walk-in appointment",
                    modelReplyEn: "Hi, I didn't book online—do you accept walk-in appointments today?",
                    modelReplyKo: "안녕하세요, 온라인 예약을 못 했는데 오늘 현장 접수로 진료받을 수 있나요?"
                },
                {
                    partnerEn: "We have a few urgent slots open. Can you tell me what symptoms you're having?",
                    partnerKo: "응급/당일 진료 자리가 몇 개 남아 있어요. 어떤 증상이 있는지 말씀해 주실래요?",
                    userGoalKo: "'running a fever'를 사용해 아침부터 열이 나고 온몸이 쑤신다고 설명하기",
                    targetPhrase: "running a fever",
                    modelReplyEn: "I woke up running a fever, and I've had body aches since this morning.",
                    modelReplyKo: "아침에 일어났을 때부터 열이 나고 온몸이 쑤셔요."
                },
                {
                    partnerEn: "Okay, let's get your temperature checked right away. The doctor will see you in ten minutes.",
                    partnerKo: "네, 바로 체온부터 재볼게요. 10분 뒤에 의사 선생님 진료를 보실 수 있어요.",
                    userGoalKo: "'excused absence'를 써서 오후 수업 교수님께 제출할 병결 확인서(진단서)를 받을 수 있는지 묻기",
                    targetPhrase: "excused absence",
                    modelReplyEn: "Thank you. Also, can I get a medical note for an excused absence from my afternoon lab?",
                    modelReplyKo: "감사합니다. 그리고 오후 실험 수업 병결 처리를 위한 진료 확인서를 받을 수 있을까요?"
                },
                {
                    partnerEn: "Yes, we'll prepare a signed note right after your exam!",
                    partnerKo: "네, 진찰이 끝나는 대로 바로 서명된 확인서를 준비해 드릴게요!",
                    userGoalKo: "'pick it up'을 사용해 진료 후 안내 데스크에서 받아가면 되는지 확인하기",
                    targetPhrase: "pick it up",
                    modelReplyEn: "Thanks so much. Should I just pick it up here at the front desk on my way out?",
                    modelReplyKo: "정말 감사합니다. 나가면서 여기 안내 데스크에서 받아가면 될까요?"
                }
            ]
        },
        {
            id: "rp-campus-09",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "💡",
            level: 5,
            titleKo: "세미나 토론에서 정중히 반론·보충하기",
            descKo: "영어 토론 수업 중 다른 학생의 주장에 공감하면서도 다른 관점과 근거를 논리적으로 덧붙입니다.",
            keyPhrases: ["see your point", "on the other hand", "back that up", "build on"],
            turns: [
                {
                    partnerEn: "I honestly think AI tools should be completely banned in writing classes so students learn properly.",
                    partnerKo: "난 학생들이 제대로 배우려면 글쓰기 수업에서 AI 도구를 완전히 금지해야 한다고 생각해.",
                    userGoalKo: "'see your point'를 써서 상대방의 우려는 이해하지만 조금 다르게 본다고 부드럽게 시작하기",
                    targetPhrase: "see your point",
                    modelReplyEn: "I definitely see your point about building core skills, though I look at it a bit differently.",
                    modelReplyKo: "기초 실력을 쌓아야 한다는 네 의견은 충분히 이해하지만, 난 조금 다르게 봐."
                },
                {
                    partnerEn: "Oh yeah? How do you think classes should handle it instead?",
                    partnerKo: "그래? 그럼 수업에서 대신 어떻게 다루어야 한다고 생각하는데?",
                    userGoalKo: "'on the other hand'를 사용해 반면에 AI를 비판적으로 검토하는 법을 가르칠 수도 있다고 말하기",
                    targetPhrase: "on the other hand",
                    modelReplyEn: "Well, banning it is hard to enforce. On the other hand, teaching students how to fact-check AI drafts could be really practical.",
                    modelReplyKo: "금지해도 단속하기가 어렵잖아. 반면에 학생들이 AI 초안을 팩트체크하는 법을 배우는 건 아주 실용적일 수 있어."
                },
                {
                    partnerEn: "Hmm, maybe, though wouldn't people just rely on it too much anyway?",
                    partnerKo: "음, 그럴 수도 있겠지만 어쨌든 사람들이 너무 의존하게 되지 않을까?",
                    userGoalKo: "'back that up'을 써서 지난주 읽은 논문 자료를 근거로 들어 내 주장을 뒷받침하기",
                    targetPhrase: "back that up",
                    modelReplyEn: "To back that up, the article we read last week showed that guided AI use actually improved students' editing skills.",
                    modelReplyKo: "내 말을 뒷받침하자면, 지난주에 읽은 논문에서 지도 아래 AI를 쓴 학생들의 퇴고 능력이 오히려 향상됐다고 나왔잖아."
                },
                {
                    partnerEn: "That's true—I forgot about that study! So maybe guided workshops are better than a total ban.",
                    partnerKo: "그건 맞네—그 연구를 깜빡했어! 그럼 전면 금지보다 가이드가 있는 워크숍이 나을 수도 있겠다.",
                    userGoalKo: "'build on'을 사용해 상대방이 방금 한 말에 덧붙여 구체적인 대안을 제안하기",
                    targetPhrase: "build on",
                    modelReplyEn: "Yeah! To build on what you just said, maybe professors could allow it for brainstorming but require handwritten outlines.",
                    modelReplyKo: "맞아! 네가 방금 말한 것에 덧붙이자면, 아이디어 발상에는 허용하되 개요는 손으로 쓰게 하는 방법도 있겠지."
                }
            ]
        },
        {
            id: "rp-campus-10",
            category: "campus",
            categoryLabel: "🏫 학교·캠퍼스",
            icon: "🎓",
            level: 5,
            titleKo: "지도교수님께 추천서(Recommendation Letter) 부탁하기",
            descKo: "장학금이나 인턴십 지원을 위해 교수님께 정중히 추천서를 요청하고 필요한 서류를 안내합니다.",
            keyPhrases: ["asking a huge favor", "letter of recommendation", "strong candidate", "send over"],
            turns: [
                {
                    partnerEn: "Hi Minjun! Congrats on wrapping up your research paper so well. What's next for you?",
                    partnerKo: "안녕, 민준! 연구 논문 훌륭하게 마무리한 거 축하해요. 앞으로 계획이 어떻게 되나요?",
                    userGoalKo: "'asking a huge favor'를 써서 조심스럽게 큰 부탁을 하나 드려도 될지 말 꺼내기",
                    targetPhrase: "asking a huge favor",
                    modelReplyEn: "Thank you, Professor! Actually, I'm applying for a summer fellowship, and I hope you don't mind me asking a huge favor.",
                    modelReplyKo: "감사합니다, 교수님! 사실 제가 여름 펠로우십에 지원하는데, 큰 부탁을 하나 드려도 괜찮을지 모르겠습니다."
                },
                {
                    partnerEn: "Not at all, feel free to ask! What is it?",
                    partnerKo: "전혀 괜찮아요, 편하게 말해 봐요! 무슨 일인가요?",
                    userGoalKo: "'letter of recommendation'을 써서 추천서를 써주실 수 있는지 정중히 여쭤보기",
                    targetPhrase: "letter of recommendation",
                    modelReplyEn: "Would you feel comfortable writing a letter of recommendation for my application?",
                    modelReplyKo: "혹시 제 지원서에 들어갈 추천서를 써주실 수 있으실까요?"
                },
                {
                    partnerEn: "I'd be happy to! You were one of the top contributors in my seminar this year.",
                    partnerKo: "기꺼이 써줄게요! 올해 내 세미나에서 가장 열심히 참여한 학생 중 하나였으니까요.",
                    userGoalKo: "'strong candidate'를 써서 감사 인사를 전하고 교수님 수업에서의 프로젝트가 나를 좋은 지원자로 보여줄 거라고 말하기",
                    targetPhrase: "strong candidate",
                    modelReplyEn: "That means so much to me! Working on the data project in your class is what makes me a strong candidate for this program.",
                    modelReplyKo: "정말 감사드립니다! 교수님 수업에서 진행한 데이터 프로젝트 덕분에 제가 이 프로그램에 경쟁력 있는 지원자가 될 수 있었어요."
                },
                {
                    partnerEn: "Definitely mention that in your personal statement too. When is the submission deadline?",
                    partnerKo: "자기소개서에도 그 점을 꼭 언급해요. 추천서 제출 마감일이 언제인가요?",
                    userGoalKo: "'send over'를 써서 마감일은 다음 달 15일이며 내일 이력서와 안내 링크를 메일로 보내드리겠다고 하기",
                    targetPhrase: "send over",
                    modelReplyEn: "It's due on the 15th of next month. I'll send over my resume and the submission link tomorrow!",
                    modelReplyKo: "다음 달 15일까지입니다. 내일 제 이력서랑 제출 링크를 이메일로 보내드리겠습니다!"
                }
            ]
        },

        // ==========================================
        // 3. 💬 일상·사교 (daily) - 10 scenarios
        // ==========================================
        {
            id: "rp-daily-01",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "👋",
            level: 2,
            titleKo: "모임에서 처음 만난 사람과 스몰토크하기",
            descKo: "친구 생일 파티나 모임에서 처음 본 사람과 자연스럽게 인사를 나누고 공통점을 찾습니다.",
            keyPhrases: ["how do you know", "what do you do", "been meaning to", "stay in touch"],
            turns: [
                {
                    partnerEn: "Hey there! Great party, isn't it? I'm Alex, by the way.",
                    partnerKo: "안녕하세요! 파티 분위기 정말 좋죠? 전 알렉스라고 해요.",
                    userGoalKo: "'how do you know'를 써서 인사하고 호스트인 제이미와는 어떻게 아는 사이인지 묻기",
                    targetPhrase: "how do you know",
                    modelReplyEn: "Hi Alex, I'm Minjun! Nice to meet you. How do you know Jamie?",
                    modelReplyKo: "안녕 알렉스, 난 민준이야! 만나서 반가워. 제이미랑은 어떻게 아는 사이야?"
                },
                {
                    partnerEn: "We used to play basketball together in college! How about you—are you from around here?",
                    partnerKo: "대학교 때 같이 농구했었어! 너는—이 동네 근처에서 일하거나 사니?",
                    userGoalKo: "'what do you do'를 사용해 디자인 쪽 일을 한다고 말하고 상대방의 직업을 묻기",
                    targetPhrase: "what do you do",
                    modelReplyEn: "Yeah, I moved here last year to work as a UX designer. What do you do?",
                    modelReplyKo: "응, 작년에 UX 디자이너로 일하려고 여기로 이사 왔어. 넌 무슨 일 해?"
                },
                {
                    partnerEn: "Oh cool! I'm a sound engineer at a local studio, and I actually just started taking pottery classes on weekends.",
                    partnerKo: "오 멋지다! 난 동네 스튜디오에서 음향 엔지니어로 일해, 그리고 요즘 주말에 도자기 공예 배우기 시작했어.",
                    userGoalKo: "'been meaning to'를 써서 나도 전부터 도자기 수업을 한번 들어보고 싶었다고 반응하기",
                    targetPhrase: "been meaning to",
                    modelReplyEn: "No way! I've been meaning to try a pottery class too—how is it so far?",
                    modelReplyKo: "정말? 나도 전부터 도자기 수업 한번 들어보고 싶었는데—지금까지 해보니까 어때?"
                },
                {
                    partnerEn: "It's super relaxing! You should totally come to the Saturday morning trial session with me sometime.",
                    partnerKo: "완전 힐링 돼! 너도 언제 나랑 토요일 오전 체험 수업 같이 가자.",
                    userGoalKo: "'stay in touch'를 써서 좋다고 하며 인스타그램이나 연락처를 교환하자고 제안하기",
                    targetPhrase: "stay in touch",
                    modelReplyEn: "I'd love that! Let's swap Instagrams so we can stay in touch.",
                    modelReplyKo: "너무 좋지! 계속 연락할 수 있게 인스타그램 맞팔하자."
                }
            ]
        },
        {
            id: "rp-daily-02",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🎬",
            level: 2,
            titleKo: "친구와 주말 영화·저녁 약속 잡기",
            descKo: "친한 친구와 이번 주말에 만날 시간, 보고 싶은 영화, 식사 장소를 유쾌하게 조율합니다.",
            keyPhrases: ["up for", "sounds like a plan", "grab a bite", "work for you"],
            turns: [
                {
                    partnerEn: "Hey! It's been a crazy week. Are you free at all this Saturday?",
                    partnerKo: "안녕! 이번 주 진짜 정신없었지. 이번 주 토요일에 시간 좀 돼?",
                    userGoalKo: "'up for'를 써서 시간 괜찮다며 영화 보고 저녁 먹는 거 어떻냐고 제안하기",
                    targetPhrase: "up for",
                    modelReplyEn: "Finally, right? Yeah, I'm free! Would you be up for catching a movie and getting dinner?",
                    modelReplyKo: "그러게 말이야! 응, 시간 돼! 영화 보고 저녁 같이 먹는 거 어때?"
                },
                {
                    partnerEn: "Definitely! That new sci-fi thriller just came out—want to see the 5 p.m. showing?",
                    partnerKo: "완전 좋지! 이번에 새 SF 스릴러 영화 개봉했던데—5시 상영 볼래?",
                    userGoalKo: "'work for you'를 사용해 5시는 좋고, 아니면 6시 반 상영은 어떤지 물어보기",
                    targetPhrase: "work for you",
                    modelReplyEn: "5 p.m. works, or does the 6:30 showing work for you too?",
                    modelReplyKo: "5시도 좋은데, 혹시 6시 반 상영은 어때?"
                },
                {
                    partnerEn: "6:30 is actually even better! We won't have to rush.",
                    partnerKo: "6시 반이 사실 훨씬 낫네! 서두르지 않아도 되겠어.",
                    userGoalKo: "'grab a bite'를 써서 영화 보기 전에 5시쯤 만나 간단히 뭐 좀 먹자고 하기",
                    targetPhrase: "grab a bite",
                    modelReplyEn: "Awesome. Want to meet at 5 near the theater and grab a bite before the movie?",
                    modelReplyKo: "좋아. 영화 보기 전에 5시에 극장 근처에서 만나서 간단히 뭐 좀 먹을래?"
                },
                {
                    partnerEn: "There's a great taco place right across from the cinema! Let's go there.",
                    partnerKo: "극장 바로 맞은편에 끝내주는 타코 집 있어! 거기 가자.",
                    userGoalKo: "'sounds like a plan'을 써서 완벽한 계획이라고 답하며 토요일에 보자고 마무리하기",
                    targetPhrase: "sounds like a plan",
                    modelReplyEn: "Sounds like a plan! See you at 5 on Saturday.",
                    modelReplyKo: "완벽한 계획이네! 토요일 5시에 보자."
                }
            ]
        },
        {
            id: "rp-daily-03",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "✂️",
            level: 3,
            titleKo: "미용실에서 원하는 헤어스타일 설명하기",
            descKo: "헤어 디자이너에게 자르고 싶은 길이, 앞머리/레이어드 스타일, 마무리 손질 방식을 설명합니다.",
            keyPhrases: ["just a trim", "keep the length", "thin it out", "part it on the side"],
            turns: [
                {
                    partnerEn: "Hi! Come on over to the chair. What are we doing with your hair today?",
                    partnerKo: "안녕하세요! 이쪽 의자에 앉으세요. 오늘 머리는 어떻게 해드릴까요?",
                    userGoalKo: "'just a trim'을 써서 크게 바꾸지 않고 끝부분만 살짝 다듬고 싶다고 말하기",
                    targetPhrase: "just a trim",
                    modelReplyEn: "Hi! I'm thinking just a trim today—nothing too drastic.",
                    modelReplyKo: "안녕하세요! 오늘은 과하지 않게 살짝 다듬기만 하려고요."
                },
                {
                    partnerEn: "Got it, nice and natural. About an inch off the ends, or even less?",
                    partnerKo: "알겠어요, 자연스럽게 정리해 드릴게요. 끝에서 2~3cm 정도 자를까요, 아니면 더 적게요?",
                    userGoalKo: "'keep the length'를 사용해 윗머리는 길이를 유지하고 옆이랑 뒷머리만 깔끔하게 정리해 달라고 하기",
                    targetPhrase: "keep the length",
                    modelReplyEn: "I'd like to keep the length on top and just clean up the sides and back.",
                    modelReplyKo: "윗머리는 길이를 유지하고 옆이랑 뒷머리만 깔끔하게 정리해 주세요."
                },
                {
                    partnerEn: "Makes sense! Your hair is quite thick around the crown—do you want some light layers?",
                    partnerKo: "좋아요! 정수리 쪽 숱이 꽤 많으신 편인데—가볍게 층을 좀 내드릴까요?",
                    userGoalKo: "'thin it out'을 써서 맞다며 무겁지 않게 숱을 조금만 쳐달라고 요청하기",
                    targetPhrase: "thin it out",
                    modelReplyEn: "Yes, please! Could you thin it out a little bit so it's easier to style?",
                    modelReplyKo: "네, 좋아요! 손질하기 편하게 숱을 조금만 쳐주실 수 있을까요?"
                },
                {
                    partnerEn: "Done! Let me dry it now. How do you usually style it in the morning?",
                    partnerKo: "다 됐어요! 이제 말려드릴게요. 보통 아침에 스타일링은 어떻게 하시나요?",
                    userGoalKo: "'part it on the side'를 사용해 평소 가르마를 옆으로 넘겨서 자연스럽게 말린다고 말하기",
                    targetPhrase: "part it on the side",
                    modelReplyEn: "I usually just part it on the side with a little bit of light wax.",
                    modelReplyKo: "보통 가벼운 왁스 조금 써서 옆으로 가르마를 타서 넘겨요."
                }
            ]
        },
        {
            id: "rp-daily-04",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🏋️",
            level: 3,
            titleKo: "헬스장 등록 문의 및 무료 체험 신청하기",
            descKo: "동네 피트니스 센터에 들러 회원권 가격, 계약 조건, 무료 일일 체험 가능 여부를 확인합니다.",
            keyPhrases: ["membership options", "locked into a contract", "free trial", "group classes"],
            turns: [
                {
                    partnerEn: "Welcome to Peak Fitness! Are you already a member or looking to join?",
                    partnerKo: "피크 피트니스에 오신 걸 환영합니다! 기존 회원이신가요, 아니면 등록 문의하러 오셨나요?",
                    userGoalKo: "'membership options'를 써서 회원권 종류와 가격 안내를 받고 싶다고 말하기",
                    targetPhrase: "membership options",
                    modelReplyEn: "Hi! I just moved to the neighborhood and wanted to check out your membership options.",
                    modelReplyKo: "안녕하세요! 방금 이 동네로 이사 와서 회원권 종류를 알아보러 왔어요."
                },
                {
                    partnerEn: "Welcome to the neighborhood! Our standard plan is $45 a month with full gym access.",
                    partnerKo: "이사 오신 걸 환영합니다! 기본 플랜은 월 45달러로 헬스장 전체 이용이 가능해요.",
                    userGoalKo: "'locked into a contract'를 사용해 1년 약정에 묶여야 하는지 아니면 월 단위 해지가 가능한지 묻기",
                    targetPhrase: "locked into a contract",
                    modelReplyEn: "That's reasonable! Am I locked into a contract for a year, or is it month-to-month?",
                    modelReplyKo: "가격이 괜찮네요! 1년 약정으로 묶이는 건가요, 아니면 매달 결제하는 방식인가요?"
                },
                {
                    partnerEn: "It's completely month-to-month with no cancellation fees!",
                    partnerKo: "완전 월 단위 결제이고 해지 위약금도 전혀 없습니다!",
                    userGoalKo: "'group classes'를 써서 요가나 스피닝 같은 그룹 수업도 기본 회원권에 포함되는지 묻기",
                    targetPhrase: "group classes",
                    modelReplyEn: "Oh, nice! Are group classes like yoga and spinning included in that price?",
                    modelReplyKo: "아, 좋네요! 요가나 스피닝 같은 그룹 수업도 그 가격에 포함되나요?"
                },
                {
                    partnerEn: "Spinning is included, and yoga is $5 extra per drop-in. Would you like to look around the floor?",
                    partnerKo: "스피닝은 포함이고 요가는 회당 5달러 추가됩니다. 시설 한번 둘러보실래요?",
                    userGoalKo: "'free trial'을 사용해 먼저 일일 무료 체험 패스를 써볼 수 있는지 요청하기",
                    targetPhrase: "free trial",
                    modelReplyEn: "I'd love to! Do you offer a one-day free trial pass before I sign up?",
                    modelReplyKo: "네, 좋아요! 등록하기 전에 하루 무료 체험권을 이용해 볼 수 있을까요?"
                }
            ]
        },
        {
            id: "rp-daily-05",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "📦",
            level: 4,
            titleKo: "온라인 쇼핑몰 배송 지연 및 환불 문의하기",
            descKo: "도착하지 않은 택배 상태를 고객센터에 문의하고, 배송 취소 및 전액 환불을 요청합니다.",
            keyPhrases: ["check on my order", "tracking number", "stuck in transit", "full refund"],
            turns: [
                {
                    partnerEn: "Thank you for calling SwiftShop Customer Support. My name is Dana—how can I help you?",
                    partnerKo: "스위프트샵 고객센터입니다. 상담원 다나입니다—무엇을 도와드릴까요?",
                    userGoalKo: "'check on my order'를 써서 지난주에 주문한 상품 배송 상태를 확인하고 싶다고 말하기",
                    targetPhrase: "check on my order",
                    modelReplyEn: "Hi Dana, I'm calling to check on my order that was supposed to arrive three days ago.",
                    modelReplyKo: "안녕하세요 다나 님, 사흘 전에 도착했어야 할 주문 건을 확인하려고 전화했어요."
                },
                {
                    partnerEn: "I'm sorry about the delay! Do you happen to have your order or tracking code handy?",
                    partnerKo: "배송이 지연되어 죄송합니다! 주문 번호나 운송장 번호를 지금 가지고 계신가요?",
                    userGoalKo: "'tracking number'를 사용해 운송장 번호를 불러줄 테니 확인해 달라고 말하기",
                    targetPhrase: "tracking number",
                    modelReplyEn: "Yes, my tracking number is SW-90482. Could you look that up for me?",
                    modelReplyKo: "네, 운송장 번호는 SW-90482예요. 한번 조회해 주실 수 있을까요?"
                },
                {
                    partnerEn: "Let me pull it up... Hmm, it looks like the carrier hasn't updated the scan since Monday.",
                    partnerKo: "조회해 볼게요... 음, 월요일 이후로 택배사 스캔 기록이 업데이트되지 않았네요.",
                    userGoalKo: "'stuck in transit'을 사용해 며칠째 배송 중에 멈춰 있어서 여행 전에 못 받을 것 같다고 말하기",
                    targetPhrase: "stuck in transit",
                    modelReplyEn: "Yeah, it's been stuck in transit for days, and I actually needed it before my trip tomorrow.",
                    modelReplyKo: "네, 며칠째 배송 중에 멈춰 있더라고요. 사실 내일 여행 가기 전에 꼭 필요했거든요."
                },
                {
                    partnerEn: "I completely understand how frustrating that is. Would you like us to send a replacement express?",
                    partnerKo: "얼마나 답답하실지 충분히 이해합니다. 빠른 배송으로 새 상품을 다시 보내드릴까요?",
                    userGoalKo: "'full refund'를 사용해 이번엔 주문을 취소하고 전액 환불을 받고 싶다고 정중히 요청하기",
                    targetPhrase: "full refund",
                    modelReplyEn: "Thanks, but it'll arrive too late now. I'd prefer to cancel it and get a full refund, please.",
                    modelReplyKo: "감사하지만 지금은 너무 늦을 것 같아요. 이번 건은 취소하고 전액 환불받고 싶습니다."
                }
            ]
        },
        {
            id: "rp-daily-06",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🏡",
            level: 4,
            titleKo: "아파트 관리실에 누수·수리 요청하기",
            descKo: "집 싱크대 아래 물이 새는 문제를 관리사무소에 정확히 전달하고 수리기사 방문 시간을 잡습니다.",
            keyPhrases: ["maintenance request", "leaking under", "getting worse", "swing by"],
            turns: [
                {
                    partnerEn: "Maple Apartments Leasing Office, this is Sam speaking.",
                    partnerKo: "메이플 아파트 관리실입니다, 샘입니다.",
                    userGoalKo: "'maintenance request'를 써서 402호인데 시설 수리 요청을 하려고 전화했다고 말하기",
                    targetPhrase: "maintenance request",
                    modelReplyEn: "Hi Sam, this is Minjun in Unit 402. I need to put in a maintenance request.",
                    modelReplyKo: "안녕하세요 샘, 402호 민준인데요. 수리 요청을 좀 하려고 전화했어요."
                },
                {
                    partnerEn: "Sure, Minjun. What seems to be the issue in your unit?",
                    partnerKo: "네, 민준 님. 집 안에 어떤 문제가 생겼나요?",
                    userGoalKo: "'leaking under'를 사용해 부엌 싱크대 아래 파이프에서 물이 새고 있다고 설명하기",
                    targetPhrase: "leaking under",
                    modelReplyEn: "The pipe is leaking under the kitchen sink whenever I run the water.",
                    modelReplyKo: "물을 틀 때마다 부엌 싱크대 아래쪽 파이프에서 물이 새고 있어요."
                },
                {
                    partnerEn: "Oh, we definitely don't want water damage. Is it a slow drip or a steady stream?",
                    partnerKo: "아, 누수 피해가 생기면 안 되죠. 한두 방울씩 떨어지는 정도인가요, 아니면 계속 흐르나요?",
                    userGoalKo: "'getting worse'를 사용해 어젯밤보다 점점 심해져서 지금 양동이를 받쳐 놓았다고 말하기",
                    targetPhrase: "getting worse",
                    modelReplyEn: "It's getting worse since last night, so I put a bucket underneath it for now.",
                    modelReplyKo: "어젯밤보다 점점 심해지고 있어서 일단 아래에 양동이를 받쳐 두었어요."
                },
                {
                    partnerEn: "Good call! Our plumber is on-site today—does anytime after 2 p.m. work?",
                    partnerKo: "잘하셨네요! 오늘 건물 안에 배관공이 나와 계신데—오후 2시 이후로 괜찮으신가요?",
                    userGoalKo: "'swing by'를 사용해 오후 2시에서 4시 사이에 들러주시면 집에 있겠다고 답하기",
                    targetPhrase: "swing by",
                    modelReplyEn: "Yes! I'll be home all afternoon, so feel free to have him swing by between 2 and 4.",
                    modelReplyKo: "네! 오후 내내 집에 있을 거니까 2시에서 4시 사이에 편하실 때 들러주세요."
                }
            ]
        },
        {
            id: "rp-daily-07",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🎂",
            level: 3,
            titleKo: "친구 생일 초대 정중히 거절하고 대안 제시하기",
            descKo: "선약 때문에 친구의 생일 파티에 못 가게 되었을 때 미안함을 전하고 다음 만남을 제안합니다.",
            keyPhrases: ["won't be able to make it", "something came up", "make it up to you", "rain check"],
            turns: [
                {
                    partnerEn: "Hey! Just checking—are you still coming to my birthday dinner this Friday?",
                    partnerKo: "안녕! 확인차 물어보는데—이번 주 금요일 내 생일 저녁 모임에 아직 올 수 있지?",
                    userGoalKo: "'won't be able to make it'을 써서 정말 미안하지만 금요일에 참석하기 어렵게 됐다고 말하기",
                    targetPhrase: "won't be able to make it",
                    modelReplyEn: "Hey! I feel terrible saying this, but it looks like I won't be able to make it on Friday.",
                    modelReplyKo: "안녕! 이런 말 하기 정말 미안한데, 아무래도 금요일에 못 갈 것 같아."
                },
                {
                    partnerEn: "Oh no, really? Is everything okay?",
                    partnerKo: "어머, 진짜? 무슨 일 생긴 건 아니지?",
                    userGoalKo: "'something came up'을 사용해 갑작스러운 가족 일정이 생겨서 빠질 수 없게 됐다고 설명하기",
                    targetPhrase: "something came up",
                    modelReplyEn: "Yeah, everything's fine—something came up with my family out of town that evening.",
                    modelReplyKo: "응, 별일은 아니야—그날 저녁에 가족과 타지에 갈 일이 갑자기 생겼어."
                },
                {
                    partnerEn: "Aw, we'll definitely miss you! Family always comes first though.",
                    partnerKo: "아쉽네, 네가 없으면 허전할 텐데! 그래도 가족 일이 항상 우선이지.",
                    userGoalKo: "'make it up to you'를 사용해 다음 주에 꼭 내가 밥을 사서 보답하겠다고 말하기",
                    targetPhrase: "make it up to you",
                    modelReplyEn: "Thanks for understanding! Let me make it up to you by treating you to dinner next week.",
                    modelReplyKo: "이해해 줘서 고마워! 다음 주에 내가 저녁 사면서 꼭 보답할게."
                },
                {
                    partnerEn: "Haha, you don't have to do that! Maybe we can grab brunch on Tuesday instead?",
                    partnerKo: "하하, 그렇게까지 안 해도 돼! 대신 화요일에 브런치나 같이 먹을까?",
                    userGoalKo: "'rain check'를 사용해 금요일 파티는 다음으로 미루고 화요일 브런치 너무 좋다고 답하기",
                    targetPhrase: "rain check",
                    modelReplyEn: "Thanks for letting me take a rain check—Tuesday brunch sounds awesome, my treat!",
                    modelReplyKo: "다음으로 미루는 거 이해해 줘서 고마워—화요일 브런치 완전 좋지, 내가 살게!"
                }
            ]
        },
        {
            id: "rp-daily-08",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "📱",
            level: 3,
            titleKo: "휴대폰 요금제 변경 및 로밍 옵션 상담하기",
            descKo: "통신사 매장에서 데이터 무제한 요금제 전환과 단기 해외 로밍 패스를 상담합니다.",
            keyPhrases: ["switch to", "unlimited data", "hidden fees", "roaming pass"],
            turns: [
                {
                    partnerEn: "Hi there! Welcome to Horizon Mobile. How can I help you with your phone plan today?",
                    partnerKo: "안녕하세요! 호라이즌 모바일입니다. 오늘 휴대폰 요금제 어떤 점 도와드릴까요?",
                    userGoalKo: "'switch to'를 사용해 현재 쓰는 요금제에서 데이터가 더 많은 요금제로 바꾸고 싶다고 말하기",
                    targetPhrase: "switch to",
                    modelReplyEn: "Hi! I keep running out of data every month, so I'd like to switch to a better plan.",
                    modelReplyKo: "안녕하세요! 매달 데이터가 부족해서 더 나은 요금제로 바꾸고 싶어요."
                },
                {
                    partnerEn: "I hear you! We have a 50GB plan for $40 or an unlimited plan for $55 a month.",
                    partnerKo: "그렇군요! 월 40달러짜리 50GB 요금제랑 55달러짜리 무제한 요금제가 있습니다.",
                    userGoalKo: "'unlimited data'를 사용해 데이터 무제한 요금제에는 핫스팟 테더링도 포함되는지 묻기",
                    targetPhrase: "unlimited data",
                    modelReplyEn: "Does the unlimited data plan include mobile hotspot sharing too?",
                    modelReplyKo: "무제한 데이터 요금제에는 모바일 핫스팟 공유도 포함되나요?"
                },
                {
                    partnerEn: "Yes, up to 15GB of high-speed hotspot data is included every month!",
                    partnerKo: "네, 매월 최대 15GB까지 고속 핫스팟 데이터가 포함됩니다!",
                    userGoalKo: "'hidden fees'를 써서 월 55달러 외에 숨겨진 추가 요금이나 변경 수수료가 있는지 확인하기",
                    targetPhrase: "hidden fees",
                    modelReplyEn: "That sounds great. Are there any hidden fees or upgrade charges if I change today?",
                    modelReplyKo: "좋네요. 오늘 변경하면 별도의 숨겨진 요금이나 변경 수수료가 붙나요?"
                },
                {
                    partnerEn: "No upgrade fee at all—just standard local taxes. Are you all set with that?",
                    partnerKo: "변경 수수료는 전혀 없고 기본 세금만 붙습니다. 이걸로 바로 진행해 드릴까요?",
                    userGoalKo: "'roaming pass'를 써서 다음 달 일본 여행 때 쓸 일일 로밍 패스도 함께 안내받기",
                    targetPhrase: "roaming pass",
                    modelReplyEn: "Yes, please! Also, could you tell me how the international roaming pass works for a short trip?",
                    modelReplyKo: "네, 해주세요! 그리고 짧은 여행 때 쓸 수 있는 해외 로밍 패스는 어떻게 이용하는지도 알려주실 수 있나요?"
                }
            ]
        },
        {
            id: "rp-daily-09",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🐶",
            level: 2,
            titleKo: "이웃과 반려견 산책하며 자연스럽게 안부 나누기",
            descKo: "아파트 엘리베이터나 공원에서 이웃과 반려견 이야기를 계기로 가볍게 대화를 나눕니다.",
            keyPhrases: ["how old is", "friendly with", "just around the corner", "good to see you"],
            turns: [
                {
                    partnerEn: "Oh, what an adorable puppy! Looks like someone is excited for their morning walk.",
                    partnerKo: "어머, 정말 사랑스러운 강아지네요! 아침 산책 나가서 신난 것 같아요.",
                    userGoalKo: "'how old is'를 써서 고맙다고 하며 이웃의 강아지는 몇 살인지 묻기",
                    targetPhrase: "how old is",
                    modelReplyEn: "Thanks! He really loves mornings. How old is your golden retriever?",
                    modelReplyKo: "감사해요! 아침 산책을 정말 좋아해요. 댁의 골든 리트리버는 몇 살인가요?"
                },
                {
                    partnerEn: "Bella just turned four last month! Does your pup like saying hi to bigger dogs?",
                    partnerKo: "벨라는 지난달에 딱 네 살 됐어요! 댁의 강아지는 큰 개들과 인사하는 거 좋아하나요?",
                    userGoalKo: "'friendly with'를 사용해 다른 강아지들이랑 아주 잘 지내고 낯가림이 없다고 말하기",
                    targetPhrase: "friendly with",
                    modelReplyEn: "Yes, he's super friendly with other dogs and never gets shy.",
                    modelReplyKo: "네, 다른 강아지들이랑 아주 잘 어울리고 낯을 전혀 안 가려요."
                },
                {
                    partnerEn: "Aww, look at them wagging their tails! Do you usually walk at the river park?",
                    partnerKo: "어머, 꼬리 흔드는 거 보세요! 보통 강변 공원 쪽으로 산책 가시나요?",
                    userGoalKo: "'just around the corner'를 써서 코너만 돌면 바로 있는 작은 공원에 자주 간다고 말하기",
                    targetPhrase: "just around the corner",
                    modelReplyEn: "Sometimes, though we usually go to the small dog park just around the corner.",
                    modelReplyKo: "가끔 가는데, 보통은 코너만 돌면 바로 있는 작은 반려견 공원에 자주 가요."
                },
                {
                    partnerEn: "Oh, we love that park too! Maybe we'll bump into you there this weekend.",
                    partnerKo: "아, 저희도 그 공원 좋아해요! 이번 주말에 거기서 마주칠 수도 있겠네요.",
                    userGoalKo: "'good to see you'를 써서 만나서 반가웠다며 주말에 공원에서 보자고 인사하기",
                    targetPhrase: "good to see you",
                    modelReplyEn: "That would be great! It was really good to see you—have a lovely day!",
                    modelReplyKo: "그러게요! 만나서 정말 반가웠어요—오늘 좋은 하루 보내세요!"
                }
            ]
        },
        {
            id: "rp-daily-10",
            category: "daily",
            categoryLabel: "💬 일상·사교",
            icon: "🚗",
            level: 4,
            titleKo: "중고 물품 직거래 상태 확인 및 가격 흥정하기",
            descKo: "중고 마켓에서 자전거를 직거래하며 사용감과 수리 이력을 확인하고 정중히 가격을 조율합니다.",
            keyPhrases: ["still available", "wear and tear", "test it out", "meet in the middle"],
            turns: [
                {
                    partnerEn: "Hey! Thanks for coming by to check out the road bike. Take a good look!",
                    partnerKo: "안녕하세요! 로드 자전거 보러 직접 와주셔서 감사해요. 천천히 살펴보세요!",
                    userGoalKo: "'still available'을 써서 반갑게 인사하며 어제 본 헬멧도 아직 판매 중인지 묻기",
                    targetPhrase: "still available",
                    modelReplyEn: "Hi! It looks even better in person. By the way, is the helmet you listed still available too?",
                    modelReplyKo: "안녕하세요! 실물이 훨씬 좋네요. 그나저나 같이 올리셨던 헬멧도 아직 판매 중인가요?"
                },
                {
                    partnerEn: "Yeah, I still have the helmet! I bought the bike two years ago and barely rode it this summer.",
                    partnerKo: "네, 헬멧도 아직 있어요! 자전거는 2년 전에 샀는데 이번 여름에는 거의 못 탔네요.",
                    userGoalKo: "'wear and tear'를 사용해 눈에 띄는 흠집이나 생활 기스, 부품 마모가 있는지 묻기",
                    targetPhrase: "wear and tear",
                    modelReplyEn: "Nice! Are there any major scratches or wear and tear on the brakes and chain?",
                    modelReplyKo: "좋네요! 브레이크나 체인 쪽에 큰 흠집이나 마모된 부분이 있나요?"
                },
                {
                    partnerEn: "Just a tiny scuff near the pedal, and the brakes were tuned last spring. Want to hop on?",
                    partnerKo: "페달 근처에 작은 스크래치만 하나 있고, 브레이크는 지난봄에 정비했어요. 한번 타보실래요?",
                    userGoalKo: "'test it out'을 사용해 주차장에서 잠깐 시승해 봐도 되는지 묻기",
                    targetPhrase: "test it out",
                    modelReplyEn: "Sure, can I test it out around the parking lot for a minute?",
                    modelReplyKo: "네, 주차장 한 바퀴만 잠깐 타보고 확인해 봐도 될까요?"
                },
                {
                    partnerEn: "Go right ahead! So, I had it listed at $300—how are you feeling about it?",
                    partnerKo: "얼른 타보세요! 제가 300달러에 올렸는데—보시기에 어떠신가요?",
                    userGoalKo: "'meet in the middle'을 써서 260달러는 어떤지, 아니면 280달러로 절충할 수 있는지 제안하기",
                    targetPhrase: "meet in the middle",
                    modelReplyEn: "It rides super smoothly! Would you take $260, or can we meet in the middle at $280 with the helmet?",
                    modelReplyKo: "주행감이 아주 부드럽네요! 260달러는 어떠세요, 아니면 헬멧 포함해서 중간 가격인 280달러에 맞출 수 있을까요?"
                }
            ]
        },

        // ==========================================
        // 4. 💼 면접·비즈니스 (business) - 10 scenarios
        // ==========================================
        {
            id: "rp-business-01",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "🎯",
            level: 4,
            titleKo: "영어 면접 1분 자기소개 및 지원 동기",
            descKo: "글로벌 기업 면접 첫 질문에 경력 요약, 핵심 역량, 회사 지원 동기를 설득력 있게 말합니다.",
            keyPhrases: ["background in", "specialize in", "drawn to", "bring to the table"],
            turns: [
                {
                    partnerEn: "Thanks for joining us today, Minjun! To kick things off, could you walk us through your background?",
                    partnerKo: "오늘 면접에 참여해 주셔서 감사합니다, 민준 님! 시작하면서 간단히 경력 소개 부탁드릴게요.",
                    userGoalKo: "'background in'을 써서 데이터 분석 및 마케팅 분야에서 3년간 일한 경력을 소개하기",
                    targetPhrase: "background in",
                    modelReplyEn: "Thank you for having me! I have a three-year background in digital marketing and data analytics.",
                    modelReplyKo: "초대해 주셔서 감사합니다! 저는 디지털 마케팅과 데이터 분석 분야에서 3년간 일한 경력이 있습니다."
                },
                {
                    partnerEn: "Great, that aligns well with our team. What part of marketing do you focus on most?",
                    partnerKo: "좋네요, 저희 팀과 잘 맞습니다. 마케팅 중에서도 어떤 분야에 가장 집중하셨나요?",
                    userGoalKo: "'specialize in'을 사용해 전환율 최적화와 고객 이탈 방지 캠페인을 전문으로 해왔다고 말하기",
                    targetPhrase: "specialize in",
                    modelReplyEn: "I specialize in user retention campaigns and turning customer feedback into actionable growth strategies.",
                    modelReplyKo: "저는 고객 리텐션 캠페인과 고객 피드백을 실질적인 성장 전략으로 전환하는 일을 전문으로 합니다."
                },
                {
                    partnerEn: "Retention is a huge priority for us right now. Why did you decide to apply to our company?",
                    partnerKo: "리텐션은 지금 저희에게도 아주 중요한 과제입니다. 우리 회사에 지원하게 된 계기가 무엇인가요?",
                    userGoalKo: "'drawn to'를 써서 이 회사의 데이터 기반 문화와 최근 글로벌 확장 비전에 매력을 느꼈다고 답하기",
                    targetPhrase: "drawn to",
                    modelReplyEn: "I was really drawn to your data-driven product culture and your recent expansion into Asian markets.",
                    modelReplyKo: "귀사의 데이터 기반 제품 문화와 최근 아시아 시장으로 확장해 나가는 비전에 큰 매력을 느꼈습니다."
                },
                {
                    partnerEn: "We're definitely scaling fast there. How do you think you can help us in the first six months?",
                    partnerKo: "그 시장에서 확실히 빠르게 성장 중입니다. 입사 후 첫 6개월 동안 어떤 기여를 하실 수 있을까요?",
                    userGoalKo: "'bring to the table'을 써서 내가 팀에 기여할 수 있는 강점과 실무 경험을 강조하기",
                    targetPhrase: "bring to the table",
                    modelReplyEn: "What I bring to the table is hands-on experience running A/B tests that boosted conversion rates by 18% at my last role.",
                    modelReplyKo: "제가 팀에 기여할 수 있는 점은 이전 직장에서 전환율을 18% 높였던 실전 A/B 테스트 운영 경험입니다."
                }
            ]
        },
        {
            id: "rp-business-02",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "💪",
            level: 5,
            titleKo: "면접에서 문제 해결 경험(STAR 기법) 답변하기",
            descKo: "갈등이나 위기 상황을 어떻게 극복했는지 상황·과제·행동·결과 순서로 구체적으로 답변합니다.",
            keyPhrases: ["faced a challenge", "stepped in", "worked closely with", "as a result"],
            turns: [
                {
                    partnerEn: "Tell me about a time when a project didn't go as planned. How did you handle it?",
                    partnerKo: "프로젝트가 계획대로 흘러가지 않았던 경험에 대해 말씀해 주세요. 어떻게 대처하셨나요?",
                    userGoalKo: "'faced a challenge'를 써서 핵심 개발자가 부재중일 때 출시 지연 위기를 겪었던 상황을 꺼내기",
                    targetPhrase: "faced a challenge",
                    modelReplyEn: "Sure. Last quarter, my team faced a challenge when a key vendor delayed our API integration right before launch.",
                    modelReplyKo: "네. 지난 분기에 출시 직전 핵심 협력사의 API 연동이 지연되면서 팀 전체가 난관에 부딪힌 적이 있습니다."
                },
                {
                    partnerEn: "Oof, right before launch is always stressful. What was your role in fixing it?",
                    partnerKo: "아이고, 출시 직전이면 정말 긴장되는 상황이네요. 문제를 해결하는 데 본인은 어떤 역할을 했나요?",
                    userGoalKo: "'stepped in'을 사용해 내가 직접 임시 일정표를 짜고 우선순위를 재정리했다고 설명하기",
                    targetPhrase: "stepped in",
                    modelReplyEn: "I stepped in as coordinator to reprioritize our launch checklist and separate non-essential features for phase two.",
                    modelReplyKo: "제가 조정 역할로 나서서 출시 체크리스트의 우선순위를 재조정하고, 필수적이지 않은 기능은 2차 배포로 분리했습니다."
                },
                {
                    partnerEn: "Smart move! Did the engineering team agree with splitting the features?",
                    partnerKo: "현명한 판단이었네요! 개발팀도 기능을 나누는 데 동의했나요?",
                    userGoalKo: "'worked closely with'를 사용해 개발 리드와 긴밀히 협력해 하루 만에 대체 워크플로우를 구축했다고 말하기",
                    targetPhrase: "worked closely with",
                    modelReplyEn: "Yes, after an honest sync. I worked closely with our lead engineer to build a temporary manual fallback within 24 hours.",
                    modelReplyKo: "네, 솔직한 논의를 거친 뒤 동의했어요. 저는 개발 리드와 긴밀히 협력해 24시간 만에 임시 수동 대체 프로세스를 구축했습니다."
                },
                {
                    partnerEn: "That's impressive under pressure. How did the launch turn out in the end?",
                    partnerKo: "압박감 속에서도 대단하네요. 결국 출시는 어떻게 마무리되었나요?",
                    userGoalKo: "'as a result'를 써서 제시간에 무사히 출시했고 고객 불만 없이 목표 트래픽을 달성했다고 마무리하기",
                    targetPhrase: "as a result",
                    modelReplyEn: "As a result, we launched on schedule with zero downtime and hit 110% of our first-week sign-up goal.",
                    modelReplyKo: "그 결과, 서비스 중단 없이 예정대로 출시했고 첫 주 가입자 목표의 110%를 달성했습니다."
                }
            ]
        },
        {
            id: "rp-business-03",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "💰",
            level: 5,
            titleKo: "최종 오퍼 후 연봉 및 복지 조건 협상하기",
            descKo: "합격 통보를 받은 뒤 감사를 전하면서 시장 가치와 경력을 바탕으로 정중하게 연봉 협상을 진행합니다.",
            keyPhrases: ["thrilled to receive", "based on my research", "room for flexibility", "signing bonus"],
            turns: [
                {
                    partnerEn: "Hi Minjun, great news! The team loved talking with you, and we'd like to extend an official offer.",
                    partnerKo: "안녕하세요 민준 님, 좋은 소식입니다! 팀에서 아주 긍정적으로 평가해서 정식 오퍼를 드리려고 합니다.",
                    userGoalKo: "'thrilled to receive'를 써서 합격 소식에 정말 기쁘고 팀에 합류하고 싶다고 화답하기",
                    targetPhrase: "thrilled to receive",
                    modelReplyEn: "Thank you so much! I'm thrilled to receive the offer and really excited about joining the team.",
                    modelReplyKo: "정말 감사합니다! 오퍼를 받게 되어 너무 기쁘고 팀에 합류할 생각에 무척 설렙니다."
                },
                {
                    partnerEn: "We're excited too! We sent over the package with a base salary of $82,000. Have you had a chance to review it?",
                    partnerKo: "저희도 기대가 큽니다! 기본 연봉 82,000달러 조건으로 패키지를 보내드렸는데, 검토해 보셨나요?",
                    userGoalKo: "'based on my research'를 써서 시장 조사와 내 경력을 고려할 때 88,000달러 수준을 희망한다고 정중히 말하기",
                    targetPhrase: "based on my research",
                    modelReplyEn: "Yes, I reviewed it carefully. Based on my research and my five years of experience, I was hoping for something closer to $88,000.",
                    modelReplyKo: "네, 꼼꼼히 살펴보았습니다. 시장 조사 결과와 제 5년 차 경력을 고려했을 때, 88,000달러에 가까운 수준을 기대하고 있었습니다."
                },
                {
                    partnerEn: "I understand where you're coming from. Our budget for this band tops out at $85,000 right now.",
                    partnerKo: "어떤 말씀이신지 이해합니다. 현재 이 직군 예산 상한선이 85,000달러로 책정되어 있어요.",
                    userGoalKo: "'room for flexibility'를 사용해 기본급 85,000달러와 함께 원격 근무나 성과급에 유연성이 있는지 묻기",
                    targetPhrase: "room for flexibility",
                    modelReplyEn: "I appreciate the transparency. Would there be room for flexibility on $85,000 plus extra remote-work days?",
                    modelReplyKo: "솔직히 말씀해 주셔서 감사합니다. 그렇다면 85,000달러에 재택근무 일수를 늘려주시는 방향으로 조율할 여지가 있을까요?"
                },
                {
                    partnerEn: "We can definitely bump the base to $85,000 and add one extra remote day per week!",
                    partnerKo: "기본급을 85,000달러로 올려드리고 주 1회 재택근무를 추가하는 건 충분히 가능합니다!",
                    userGoalKo: "'signing bonus'를 써서 혹은 사이닝 보너스(입사 보너스) 지원도 가능한지 마지막으로 정중히 확인하기",
                    targetPhrase: "signing bonus",
                    modelReplyEn: "That sounds very fair—is a small signing bonus also an option to bridge the gap?",
                    modelReplyKo: "아주 합리적인 제안이네요—혹시 차액을 보완할 수 있는 소액의 사이닝 보너스도 고려가 가능할까요?"
                }
            ]
        },
        {
            id: "rp-business-04",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "📅",
            level: 3,
            titleKo: "화상 회의(Zoom) 시작 및 안건 확인하기",
            descKo: "글로벌 원격 회의에 접속해 오디오 상태를 확인하고 안건 정리 및 화면 공유를 매끄럽게 진행합니다.",
            keyPhrases: ["hear me clearly", "kick things off", "share my screen", "wrap up"],
            turns: [
                {
                    partnerEn: "Hey Minjun, thanks for hopping on early! Wait, you might be on mute—I can see your lips moving.",
                    partnerKo: "안녕 민준 님, 일찍 들어와 줘서 고마워요! 잠깐만요, 음소거 상태인 것 같은데요—입은 움직이는데 소리가 안 나요.",
                    userGoalKo: "'hear me clearly'를 써서 음소거를 풀고 이제 제 목소리가 잘 들리는지 확인하기",
                    targetPhrase: "hear me clearly",
                    modelReplyEn: "Oops, classic Zoom moment! Can everyone hear me clearly now?",
                    modelReplyKo: "아이고, 줌에서 흔히 하는 실수네요! 이제 제 목소리 다들 잘 들리시나요?"
                },
                {
                    partnerEn: "Loud and clear! Looks like Sarah and Tom just joined as well.",
                    partnerKo: "크고 또렷하게 잘 들려요! 마침 사라와 톰도 방금 접속했네요.",
                    userGoalKo: "'kick things off'를 써서 다 모였으니 오늘 회의 안건으로 바로 시작하자고 말하기",
                    targetPhrase: "kick things off",
                    modelReplyEn: "Great, since everyone is here, let's kick things off by reviewing our Q3 campaign goals.",
                    modelReplyKo: "좋아요, 다들 모이셨으니 3분기 캠페인 목표를 검토하면서 회의를 시작해 볼까요?"
                },
                {
                    partnerEn: "Sounds good. Do you have the updated timeline deck ready?",
                    partnerKo: "좋습니다. 업데이트된 일정표 슬라이드 자료 준비되셨나요?",
                    userGoalKo: "'share my screen'을 사용해 화면을 공유해서 슬라이드를 보여드리겠다고 말하기",
                    targetPhrase: "share my screen",
                    modelReplyEn: "Yes, let me share my screen real quick—just let me know when you can see the slides.",
                    modelReplyKo: "네, 잠깐 화면 공유를 할게요—슬라이드가 보이시면 말씀해 주세요."
                },
                {
                    partnerEn: "We see it! That timeline looks super clean and realistic.",
                    partnerKo: "잘 보입니다! 일정표가 아주 깔끔하고 현실적이네요.",
                    userGoalKo: "'wrap up'을 사용해 남은 5분 동안 각자 할 일을 정리하고 회의를 마무리하자고 제안하기",
                    targetPhrase: "wrap up",
                    modelReplyEn: "Awesome. Let's quickly confirm action items so we can wrap up on time.",
                    modelReplyKo: "좋습니다. 제시간에 회의를 마칠 수 있게 각자 맡을 실행 항목만 빠르게 확인하죠."
                }
            ]
        },
        {
            id: "rp-business-05",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "📊",
            level: 4,
            titleKo: "진행 상황 보고 및 마감 기한 조정 요청하기",
            descKo: "상사에게 프로젝트 진행 현황을 투명하게 보고하고, 타 부서 변수로 인한 일정 조정을 요청합니다.",
            keyPhrases: ["quick update", "ran into a bottleneck", "push back the deadline", "keep you posted"],
            turns: [
                {
                    partnerEn: "Hey Minjun, do you have a minute to tell me where we stand on the client proposal?",
                    partnerKo: "민준 님, 클라이언트 제안서 작업이 지금 어디까지 진행됐는지 잠깐 공유해 줄 수 있어요?",
                    userGoalKo: "'quick update'를 써서 80% 정도 완료됐고 현재 상황을 간단히 보고드리겠다고 시작하기",
                    targetPhrase: "quick update",
                    modelReplyEn: "Sure! Here's a quick update: the research and copy are about 80% done.",
                    modelReplyKo: "네! 간단히 업데이트드리자면, 리서치와 카피 작업은 80% 정도 완료되었습니다."
                },
                {
                    partnerEn: "Nice progress! Are we still on track to send it out tomorrow afternoon?",
                    partnerKo: "진행이 빠르네요! 그럼 내일 오후에 발송하는 일정에는 문제없겠죠?",
                    userGoalKo: "'ran into a bottleneck'을 사용해 재무팀의 견적 승인이 늦어져 병목 현상이 생겼다고 설명하기",
                    targetPhrase: "ran into a bottleneck",
                    modelReplyEn: "Actually, we ran into a bottleneck waiting for the final pricing approval from Finance.",
                    modelReplyKo: "사실 재무팀에서 최종 견적 승인을 기다리는 과정에서 병목이 조금 생겼어요."
                },
                {
                    partnerEn: "Ah, I know Finance is swamped with quarter-end closing. How much extra time do we need?",
                    partnerKo: "아, 재무팀이 분기 마감 때문에 정신없긴 하죠. 시간이 얼마나 더 필요할까요?",
                    userGoalKo: "'push back the deadline'을 사용해 하루만 마감 기한을 금요일 오전으로 미뤄도 될지 요청하기",
                    targetPhrase: "push back the deadline",
                    modelReplyEn: "If we could push back the deadline by just one day to Friday morning, we can include accurate numbers.",
                    modelReplyKo: "마감 기한을 딱 하루만 미뤄서 금요일 오전으로 잡을 수 있다면 정확한 수치를 반영할 수 있습니다."
                },
                {
                    partnerEn: "Friday morning works—better accurate than rushed. Let me know as soon as Finance replies.",
                    partnerKo: "금요일 오전 괜찮아요—서두르는 것보다 정확한 게 낫죠. 재무팀에서 회신 오면 바로 알려줘요.",
                    userGoalKo: "'keep you posted'를 사용해 오늘 오후 안에 재무팀 확인을 받아 계속 진행 상황을 공유드리겠다고 답하기",
                    targetPhrase: "keep you posted",
                    modelReplyEn: "Thanks for understanding! I'll follow up with them this afternoon and keep you posted.",
                    modelReplyKo: "이해해 주셔서 감사합니다! 오늘 오후에 다시 확인해 보고 계속 진행 상황 공유드리겠습니다."
                }
            ]
        },
        {
            id: "rp-business-06",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "🤝",
            level: 5,
            titleKo: "해외 클라이언트 미팅에서 요구사항 조율하기",
            descKo: "해외 고객사의 추가 요청을 정중히 검토하면서 범위와 비용·일정을 비즈니스적으로 조율합니다.",
            keyPhrases: ["out of scope", "happy to accommodate", "on the same page", "next steps"],
            turns: [
                {
                    partnerEn: "We love the website prototype! Oh, and could your team also build a custom mobile app before next month?",
                    partnerKo: "웹사이트 프로토타입 정말 마음에 들어요! 아, 혹시 다음 달 전까지 전용 모바일 앱도 같이 만들어 주실 수 있나요?",
                    userGoalKo: "'happy to accommodate'를 써서 앱 제작도 도와드리고 싶지만 현재 일정에는 빠듯하다고 부드럽게 반응하기",
                    targetPhrase: "happy to accommodate",
                    modelReplyEn: "We're glad you like it! We'd be happy to accommodate a mobile app in phase two, though next month is quite tight.",
                    modelReplyKo: "마음에 드신다니 기쁩니다! 2단계 프로젝트로 모바일 앱 개발을 기꺼이 지원해 드릴 수 있지만, 다음 달까지는 일정이 다소 빠듯합니다."
                },
                {
                    partnerEn: "Really? We assumed a mobile version was included in our original agreement.",
                    partnerKo: "정말요? 저희는 기존 계약 내용에 모바일 버전도 포함된 줄 알았는데요.",
                    userGoalKo: "'out of scope'를 써서 기존 계약서에는 웹 반응형 디자인만 포함되어 있어 모바일 앱은 범위 외 항목임을 정중히 설명하기",
                    targetPhrase: "out of scope",
                    modelReplyEn: "I see where the confusion came from—our current contract covers a mobile-responsive website, so a native app is out of scope.",
                    modelReplyKo: "어디서 오해가 생겼는지 알겠네요—현재 계약에는 모바일 반응형 웹사이트까지만 포함되어 있어서, 네이티브 앱은 기존 범위 외 항목입니다."
                },
                {
                    partnerEn: "Got it, that clarifies things. Still, we want to make sure our mobile users have a smooth experience.",
                    partnerKo: "아, 그렇군요. 이제 명확해졌네요. 그래도 모바일 사용자들이 불편하지 않게 잘 구현됐으면 해요.",
                    userGoalKo: "'on the same page'를 사용해 우리 모두 목표는 같다며 별도 견적서나 반응형 최적화를 제안하기",
                    targetPhrase: "on the same page",
                    modelReplyEn: "Totally, we're on the same page there. We'll optimize the mobile web layout first and send a separate quote for the app.",
                    modelReplyKo: "전적으로 같은 생각입니다. 우선 모바일 웹 화면을 완벽히 최적화하고, 앱 개발에 대한 별도 견적서를 보내드릴게요."
                },
                {
                    partnerEn: "That's a very practical approach. When can we look at the updated mobile web mockups?",
                    partnerKo: "아주 실용적인 접근이네요. 업데이트된 모바일 웹 시안은 언제쯤 볼 수 있을까요?",
                    userGoalKo: "'next steps'를 써서 다음 주 화요일 시안 공유 등 앞으로의 후속 절차를 정리해 주기",
                    targetPhrase: "next steps",
                    modelReplyEn: "As for next steps, we'll email you the mobile mockups by Tuesday and schedule a quick review call.",
                    modelReplyKo: "향후 진행 절차로는 화요일까지 모바일 시안을 이메일로 보내드리고, 짧은 검토 미팅을 잡겠습니다."
                }
            ]
        },
        {
            id: "rp-business-07",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "💬",
            level: 4,
            titleKo: "회의에서 동료 제안에 건설적 피드백 주기",
            descKo: "동료의 아이디어 중 좋은 점은 칭찬하면서도 리스크를 짚고 실질적인 개선안을 제시합니다.",
            keyPhrases: ["love the direction", "one concern I have", "what if we", "worth testing"],
            turns: [
                {
                    partnerEn: "So my pitch is to launch a 24-hour flash sale with 50% off everything to spike our social media buzz.",
                    partnerKo: "제 아이디어는 SNS 화제성을 확 끌어올리기 위해 24시간 동안 전 품목 50% 반짝 세일을 여는 거예요.",
                    userGoalKo: "'love the direction'을 써서 화제성을 높이려는 방향성은 아주 좋다고 먼저 긍정적으로 평가하기",
                    targetPhrase: "love the direction",
                    modelReplyEn: "I really love the direction of creating urgency and getting people talking on social media.",
                    modelReplyKo: "긴박감을 주고 SNS에서 입소문이 나게 하려는 방향성은 정말 좋아요."
                },
                {
                    partnerEn: "Thanks! Do you think our inventory can handle it?",
                    partnerKo: "고마워요! 혹시 우리 재고 물량이 감당할 수 있을까요?",
                    userGoalKo: "'one concern I have'를 사용해 전 품목 50% 할인은 마진율과 재고 소진 면에서 우려된다고 말하기",
                    targetPhrase: "one concern I have",
                    modelReplyEn: "One concern I have is that 50% off sitewide might hurt our margins and sell out core items too fast.",
                    modelReplyKo: "제가 한 가지 우려하는 부분은 전 품목 50% 할인이 수익성을 해치고 주력 상품 재고가 너무 빨리 소진될 수 있다는 점이에요."
                },
                {
                    partnerEn: "Hmm, fair point. We definitely don't want to run out of our bestsellers on day one.",
                    partnerKo: "음, 일리가 있네요. 첫날부터 베스트셀러가 품절되는 건 피하고 싶긴 해요.",
                    userGoalKo: "'what if we'를 사용해 베스트셀러 대신 시즌 지난 상품이나 번들 세트에만 할인을 적용해 보면 어떨지 제안하기",
                    targetPhrase: "what if we",
                    modelReplyEn: "What if we apply the 50% discount only to seasonal bundles and offer 20% off our main collection?",
                    modelReplyKo: "시즌 번들 상품에만 50% 할인을 적용하고, 주력 상품군은 20% 할인으로 가는 건 어떨까요?"
                },
                {
                    partnerEn: "Oh, that protects our margins while keeping the flashy 50% headline! Should we pitch that?",
                    partnerKo: "오, 그러면 50%라는 파격적인 문구는 살리면서도 수익성을 지킬 수 있겠네요! 이 안으로 밀어볼까요?",
                    userGoalKo: "'worth testing'을 써서 데이터로 반응을 확인하기 위해 소규모로 테스트해 볼 가치가 충분하다고 답하기",
                    targetPhrase: "worth testing",
                    modelReplyEn: "Definitely! It's definitely worth testing with our email subscribers first before rolling it out broadly.",
                    modelReplyKo: "물론이죠! 크게 홍보하기 전에 먼저 이메일 구독자들을 대상으로 테스트해 볼 가치가 충분합니다."
                }
            ]
        },
        {
            id: "rp-business-08",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "☕",
            level: 3,
            titleKo: "컨퍼런스 네트워킹 및 링크드인 연결하기",
            descKo: "업계 세미나 휴식 시간에 다른 회사 담당자와 자연스럽게 대화를 트고 연락처를 교환합니다.",
            keyPhrases: ["takeaway from", "connect on LinkedIn", "grab a coffee", "keep in mind"],
            turns: [
                {
                    partnerEn: "That keynote panel on AI workflows was packed! Did you manage to get a seat?",
                    partnerKo: "방금 AI 워크플로우 기조 강연 사람 정말 많았죠! 자리는 잡으셨나요?",
                    userGoalKo: "'takeaway from'을 써서 운 좋게 앉아서 들었다며 강연에서 가장 인상 깊었던 핵심 인사이트를 말하기",
                    targetPhrase: "takeaway from",
                    modelReplyEn: "Barely, in the back row! My biggest takeaway from the talk was how small teams can automate QA.",
                    modelReplyKo: "간신히 맨 뒷줄에 앉았어요! 제게 가장 큰 인사이트는 소규모 팀도 QA를 자동화할 수 있다는 점이었어요."
                },
                {
                    partnerEn: "Same here! I'm Rachel, by the way—I lead product ops over at BrightCloud.",
                    partnerKo: "저도요! 전 레이첼이라고 해요—브라이트클라우드에서 프로덕트 운영을 맡고 있어요.",
                    userGoalKo: "'connect on LinkedIn'을 써서 반갑게 본인 소개를 하고 나중에 링크드인으로 1촌 연결을 맺자고 제안하기",
                    targetPhrase: "connect on LinkedIn",
                    modelReplyEn: "Nice to meet you, Rachel! I'm Minjun, a PM at NovaTech. Let's connect on LinkedIn while we're here!",
                    modelReplyKo: "반갑습니다, 레이첼 님! 저는 노바테크에서 PM으로 일하는 민준입니다. 온 김에 링크드인으로 바로 연결해요!"
                },
                {
                    partnerEn: "Sure, just accepted your request! Are you based here in the city?",
                    partnerKo: "좋아요, 방금 수락했어요! 주로 이 도시에서 근무하시나요?",
                    userGoalKo: "'grab a coffee'를 사용해 회사도 가까우니 다음 달에 커피 한잔하며 정보 교류하자고 제안하기",
                    targetPhrase: "grab a coffee",
                    modelReplyEn: "Yes, our office is right downtown. We should grab a coffee sometime next month and compare notes!",
                    modelReplyKo: "네, 저희 사무실이 바로 시내에 있어요. 다음 달에 시간 되실 때 커피 한잔하면서 이야기 나눠요!"
                },
                {
                    partnerEn: "I'd love that—we're actually hiring two analysts soon, so maybe our paths will cross even more.",
                    partnerKo: "너무 좋죠—마침 저희가 조만간 분석가 두 명을 뽑을 예정이라 더 자주 뵐 수도 있겠네요.",
                    userGoalKo: "'keep in mind'를 써서 주변에 실력 있는 지인이 있으면 꼭 기억해 두고 추천해 드리겠다고 답하기",
                    targetPhrase: "keep in mind",
                    modelReplyEn: "Oh, good to know! I'll definitely keep in mind your hiring plans if anyone in my network is looking.",
                    modelReplyKo: "아, 좋은 정보네요! 제 지인 중에 이직을 찾는 분이 있으면 꼭 기억해 두고 말씀드릴게요."
                }
            ]
        },
        {
            id: "rp-business-09",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "🚨",
            level: 5,
            titleKo: "업무 실수 발생 시 신속히 보고하고 수습하기",
            descKo: "고객 뉴스레터에 잘못된 링크가 발송된 실수를 상사에게 변명 없이 보고하고 즉각적인 대안을 실행합니다.",
            keyPhrases: ["owns up to", "heads-up", "damage control", "prevent this from happening"],
            turns: [
                {
                    partnerEn: "Hey Minjun, you sounded urgent on Slack—what's going on with this morning's newsletter?",
                    partnerKo: "민준 님, 슬랙 메시지가 급해 보이던데—오늘 아침 뉴스레터에 무슨 문제 생겼나요?",
                    userGoalKo: "'heads-up'을 써서 잘못된 쿠폰 링크가 포함된 채 메일이 발송되었다는 긴급 상황을 바로 알리기",
                    targetPhrase: "heads-up",
                    modelReplyEn: "Thanks for hopping on quickly. I wanted to give you an urgent heads-up: our morning newsletter went out with a broken promo link.",
                    modelReplyKo: "빨리 들어와 주셔서 감사합니다. 긴급히 말씀드릴 게 있어서요—오늘 아침 뉴스레터에 오류가 있는 프로모션 링크가 들어가서 발송됐어요."
                },
                {
                    partnerEn: "Oh no, how many subscribers received it? Did we catch it before the full send?",
                    partnerKo: "아이고, 구독자 몇 명한테나 갔나요? 전체 발송 전에 막진 못했나요?",
                    userGoalKo: "'owns up to'를 사용해 이미 전체 발송되었고, 내 최종 확인 실수였음을 변명 없이 책임지고 인정하기",
                    targetPhrase: "owns up to",
                    modelReplyEn: "It went out to all 12,000 subscribers. That was completely my oversight, and I take full ownership—nobody owns up to missed QA better than doing it immediately.",
                    modelReplyKo: "전체 구독자 12,000명에게 발송되었습니다. 전적으로 제 최종 확인 실수였으며, 제가 책임을 지고 바로 보고드려야겠다고 판단했습니다."
                },
                {
                    partnerEn: "I appreciate your honesty and speed. What can we do right now to fix the link?",
                    partnerKo: "솔직하고 빠르게 알려줘서 고마워요. 지금 당장 링크 문제를 수습하려면 뭘 할 수 있을까요?",
                    userGoalKo: "'damage control'을 써서 즉시 서버에서 구버전 URL을 새 페이지로 리다이렉트하고 정정 메일을 준비 중이라고 보고하기",
                    targetPhrase: "damage control",
                    modelReplyEn: "For immediate damage control, I already asked Dev to redirect that broken URL to the live promo page, and I drafted an apology email.",
                    modelReplyKo: "즉각적인 피해 수습을 위해 개발팀에 해당 오류 URL을 정상 페이지로 리다이렉트해 달라고 요청했고, 사과 안내 메일 초안도 써두었습니다."
                },
                {
                    partnerEn: "Smart! Redirecting the URL saves us from having to send a second blast unless clicks keep failing. Let's review our checklist later.",
                    partnerKo: "잘했어요! 리다이렉트만 되면 굳이 정정 메일을 한 번 더 안 보내도 되겠네요. 나중에 체크리스트도 같이 다시 보죠.",
                    userGoalKo: "'prevent this from happening'을 써서 재발 방지를 위해 발송 전 교차 검증 단계를 의무화하겠다고 보고하기",
                    targetPhrase: "prevent this from happening",
                    modelReplyEn: "Absolutely. To prevent this from happening again, I'm adding a mandatory two-person link check before any campaign goes live.",
                    modelReplyKo: "네, 꼭 그렇게 하겠습니다. 이런 일이 재발하지 않도록 앞으로 모든 캠페인 발송 전 2인 교차 링크 검증 절차를 필수로 넣겠습니다."
                }
            ]
        },
        {
            id: "rp-business-10",
            category: "business",
            categoryLabel: "💼 면접·비즈니스",
            icon: "💻",
            level: 3,
            titleKo: "IT 헬프데스크에 사내 계정 및 VPN 오류 문의하기",
            descKo: "사내 시스템과 VPN 접속이 차단됐을 때 IT 지원팀에 증상을 설명하고 원격 지원을 받습니다.",
            keyPhrases: ["locked out of", "error message", "walk me through", "up and running"],
            turns: [
                {
                    partnerEn: "IT Helpdesk, this is Kevin. How can I help you get back to work today?",
                    partnerKo: "IT 헬프데스크 케빈입니다. 오늘 어떤 시스템 문제로 연락 주셨나요?",
                    userGoalKo: "'locked out of'를 써서 비밀번호 변경 후 사내 이메일 계정이 잠겨버렸다고 설명하기",
                    targetPhrase: "locked out of",
                    modelReplyEn: "Hi Kevin, I tried resetting my password this morning and now I'm locked out of my company email.",
                    modelReplyKo: "안녕하세요 케빈 님, 오늘 아침에 비밀번호를 재설정하려다가 사내 이메일 계정이 잠겨버렸어요."
                },
                {
                    partnerEn: "Got it, let me unlock your account on my end. Are you seeing any specific alert on your VPN too?",
                    partnerKo: "알겠습니다, 제 쪽에서 계정 잠금은 풀어드릴게요. 혹시 VPN 쪽에서도 특정 알림이 뜨나요?",
                    userGoalKo: "'error message'를 사용해 인증 토큰이 만료되었다는 오류 메시지가 계속 뜬다고 말하기",
                    targetPhrase: "error message",
                    modelReplyEn: "Yes! Every time I connect to the VPN, I get an error message saying my security token expired.",
                    modelReplyKo: "네! VPN에 연결할 때마다 보안 토큰이 만료되었다는 오류 메시지가 떠요."
                },
                {
                    partnerEn: "Okay, I just reset your account and sent a fresh setup code to your phone. Can you open the authenticator app?",
                    partnerKo: "네, 계정 초기화하고 휴대폰으로 새 설정 코드를 보내드렸어요. 인증 앱 한번 열어보실래요?",
                    userGoalKo: "'walk me through'를 사용해 인증 앱 재연결 단계를 하나씩 차근차근 안내해 달라고 부탁하기",
                    targetPhrase: "walk me through",
                    modelReplyEn: "I have the app open now. Could you walk me through the steps to link the new token?",
                    modelReplyKo: "지금 앱 열었어요. 새 토큰을 연결하는 단계를 하나씩 안내해 주실 수 있나요?"
                },
                {
                    partnerEn: "Just tap the plus icon, enter the 6-digit code I sent, and try logging into the VPN again.",
                    partnerKo: "플러스 아이콘을 누르고 제가 보내드린 6자리 코드를 입력한 다음, VPN에 다시 로그인해 보세요.",
                    userGoalKo: "'up and running'을 써서 방금 연결에 성공해서 이제 모든 업무 시스템이 정상 작동한다고 감사 인사하기",
                    targetPhrase: "up and running",
                    modelReplyEn: "It worked! Both my email and VPN are up and running now—thanks a million!",
                    modelReplyKo: "성공했어요! 이제 이메일이랑 VPN 둘 다 정상 작동합니다—정말 감사합니다!"
                }
            ]
        }
    ];
})();
