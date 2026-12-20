/**
 * Veritas English - 문법 데스매치 & X-Ray 오답 해부 데이터셋 (10대 킬러 문법 쌍)
 */
window.GRAMMAR_DEATHMATCH_DATA = [
    {
        id: 'dm_to_ing',
        title: 'to부정사 vs 동명사 (-ing)',
        level: '입문',
        tag: '준동사·분사',
        rule: '미래·의도 동사(want, decide, hope, plan)는 to-v / 과거·습관·회피 동사(enjoy, finish, mind, avoid, give up)는 -ing',
        items: [
            { q: 'She decided (to study / studying) abroad next year.', options: ['to study', 'studying'], ans: 0, clue: 'decided', exp: 'decide는 미래 지향 동사로 목적어 자리에 to부정사를 취합니다.' },
            { q: 'Would you mind (to open / opening) the window?', options: ['to open', 'opening'], ans: 1, clue: 'mind', exp: 'mind(꺼리다)는 동명사(-ing)만을 목적어로 취합니다.' },
            { q: 'He avoided (to answer / answering) the tricky question.', options: ['to answer', 'answering'], ans: 1, clue: 'avoided', exp: 'avoid(피하다)는 동명사 목적어 전용 동사입니다.' },
            { q: 'We hope (to see / seeing) you at the ceremony.', options: ['to see', 'seeing'], ans: 0, clue: 'hope', exp: 'hope는 희망·미래 동사로 to부정사가 옵니다.' }
        ]
    },
    {
        id: 'dm_pp_past',
        title: '현재완료(have p.p.) vs 단순과거',
        level: '입문',
        tag: '시제·조동사',
        rule: '명백한 과거 시점(yesterday, ago, last night, in 2020, when~)은 무조건 단순과거! since / for / already / yet은 현재완료!',
        items: [
            { q: 'I (visited / have visited) Busan three years ago.', options: ['visited', 'have visited'], ans: 0, clue: 'three years ago', exp: 'ago는 명백한 과거 시점 부사구이므로 현재완료와 함께 쓸 수 없습니다.' },
            { q: 'She (lived / has lived) in Seoul since 2021.', options: ['lived', 'has lived'], ans: 1, clue: 'since 2021', exp: 'since(~이래로 지금까지)는 과거부터 현재까지의 계속을 나타내는 현재완료 단서입니다.' },
            { q: 'When (did you meet / have you met) him?', options: ['did you meet', 'have you met'], ans: 0, clue: 'When', exp: '의문사 When은 특정 과거 시점을 묻기 때문에 현재완료와 함께 쓰지 않습니다.' }
        ]
    },
    {
        id: 'dm_which_where',
        title: '관계대명사 which vs 관계부사 where',
        level: '실전',
        tag: '관계사·접속사',
        rule: '선행사가 장소라도 뒷절이 불완전(주어·목적어 빠짐)하면 which, 뒷절이 완전(S+V+O 다 있음)하면 where!',
        items: [
            { q: 'This is the cafe (which / where) we met yesterday.', options: ['which', 'where'], ans: 1, clue: 'we met yesterday', exp: 'we met yesterday는 목적어가 필요 없는 완전한 1형식 문장이므로 관계부사 where가 맞습니다.' },
            { q: 'This is the cafe (which / where) I visited yesterday.', options: ['which', 'where'], ans: 0, clue: 'visited', exp: 'visited의 목적어가 빠져 있는 불완전한 절이므로 목적격 관계대명사 which가 필요합니다.' },
            { q: 'The city (which / where) is famous for jazz attracts tourists.', options: ['which', 'where'], ans: 0, clue: 'is famous', exp: '뒷절에 주어가 없으므로 주격 관계대명사 which가 와야 합니다.' }
        ]
    },
    {
        id: 'dm_participle',
        title: '능동분사(-ing) vs 수동분사(p.p.)',
        level: '실전',
        tag: '준동사·분사',
        rule: '수식받는 명사(주어)가 동작을 직접 하거나 뒤에 목적어 명사가 있으면 -ing, 동작을 당하면 p.p.!',
        items: [
            { q: 'The letter (writing / written) in English was easy to read.', options: ['writing', 'written'], ans: 1, clue: 'The letter', exp: '편지(letter)는 영어로 쓰여지는 대상이므로 수동 과거분사 written이 옵니다.' },
            { q: 'The boy (playing / played) the piano is my brother.', options: ['playing', 'played'], ans: 0, clue: 'the piano', exp: '뒤에 목적어(the piano)가 있고 소년이 직접 연주하므로 능동 playing이 맞습니다.' },
            { q: 'I was (amazing / amazed) by the view from the top.', options: ['amazing', 'amazed'], ans: 1, clue: 'I was', exp: '사람(I)이 감정을 느끼는 수동 상태이므로 amazed가 맞습니다.' }
        ]
    },
    {
        id: 'dm_agreement',
        title: '주어·동사 수일치 (단수 vs 복수)',
        level: '입문',
        tag: '수일치·태',
        rule: '전치사구(of/in/with...)는 괄호로 묶고 진짜 핵심 주어만 확인! each/every/to-v/V-ing 주어는 무조건 단수 취급!',
        items: [
            { q: 'The number of students (is / are) increasing rapidly.', options: ['is', 'are'], ans: 0, clue: 'The number', exp: '"The number of + 복수명사"는 "~의 수"가 주어이므로 단수 동사 is를 씁니다.' },
            { q: 'A number of students (is / are) waiting outside.', options: ['is', 'are'], ans: 1, clue: 'A number of', exp: '"A number of"는 "많은(many)"이라는 뜻이므로 복수 동사 are를 씁니다.' },
            { q: 'Reading science books (help / helps) build logic.', options: ['help', 'helps'], ans: 1, clue: 'Reading', exp: '동명사구(Reading science books)가 주어일 때는 단수 취급하여 helps를 씁니다.' }
        ]
    },
    {
        id: 'dm_prep_conj',
        title: '접속사(절) vs 전치사(명사구)',
        level: '실전',
        tag: '관계사·접속사',
        rule: '뒤에 주어+동사(S+V)가 나오면 접속사(although, because, while) / 명사(구)만 나오면 전치사(despite, because of, during)!',
        items: [
            { q: '(Although / Despite) the heavy rain, they played soccer.', options: ['Although', 'Despite'], ans: 1, clue: 'the heavy rain', exp: 'the heavy rain은 동사가 없는 명사구이므로 전치사 Despite가 맞습니다.' },
            { q: '(Because / Because of) he was tired, he went to bed early.', options: ['Because', 'Because of'], ans: 0, clue: 'he was tired', exp: 'he was tired라는 주어+동사 절이 왔으므로 접속사 Because가 필요합니다.' },
            { q: 'She stayed calm (while / during) the interview.', options: ['while', 'during'], ans: 1, clue: 'the interview', exp: 'the interview는 명사구이므로 전치사 during이 맞습니다.' }
        ]
    },
    {
        id: 'dm_what_that',
        title: '관계대명사 what vs 접속사/관계사 that',
        level: '킬러',
        tag: '관계사·접속사',
        rule: '선행사 없음 + 뒷절 불완전 = what! / 선행사 있음(불완전) 또는 선행사 없음(뒷절 완전) = that!',
        items: [
            { q: 'I believe (what / that) she said is true.', options: ['what', 'that'], ans: 0, clue: 'she said', exp: 'believe 뒤에 선행사가 없고 said의 목적어가 빠져 불완전하므로 what(~하는 것)이 맞습니다.' },
            { q: 'I believe (what / that) she is honest.', options: ['what', 'that'], ans: 1, clue: 'she is honest', exp: '뒷절(she is honest)이 완전한 2형식 문장이므로 명사절 접속사 that이 맞습니다.' }
        ]
    },
    {
        id: 'dm_subjunctive',
        title: '가정법 과거 vs 가정법 과거완료',
        level: '킬러',
        tag: '가정법·특수구문',
        rule: '현재 사실 반대 = If S + 과거동사(were), S + would V / 과거 사실 반대 = If S + had p.p., S + would have p.p.',
        items: [
            { q: 'If I (know / knew) his number, I would call him now.', options: ['know', 'knew'], ans: 1, clue: 'would call', exp: '주절이 would + 동사원형(가정법 과거)이므로 조건절에도 과거동사 knew가 옵니다.' },
            { q: 'If she had left earlier, she (would catch / would have caught) the train.', options: ['would catch', 'would have caught'], ans: 1, clue: 'had left', exp: 'If절이 had p.p.(가정법 과거완료)이므로 주절도 would have p.p.가 맞습니다.' }
        ]
    },
    {
        id: 'dm_adj_adv',
        title: '형용사(보어·명사수식) vs 부사(동·형·부 수식)',
        level: '입문',
        tag: '핵심 구문·어법',
        rule: '감각동사(look, sound, feel, taste) 및 2형식 동사(remain, stay, become) 뒤 보어 자리는 무조건 형용사! (ly 부사 함정 주의)',
        items: [
            { q: 'Your idea sounds (great / greatly).', options: ['great', 'greatly'], ans: 0, clue: 'sounds', exp: '감각동사 sound 뒤 주격 보어 자리에는 형용사 great가 와야 합니다.' },
            { q: 'Please remain (silent / silently) during the test.', options: ['silent', 'silently'], ans: 0, clue: 'remain', exp: '상태 유지 동사 remain은 보어로 형용사 silent를 취합니다.' }
        ]
    },
    {
        id: 'dm_inversion',
        title: '부정어 도치 어순 (조동사+주어+동사)',
        level: '킬러',
        tag: '가정법·특수구문',
        rule: 'Never / Hardly / Seldom / Not only 등이 문장 맨 앞에 오면 일반 의문문 어순(do/does/did/have + S + V)으로 도치!',
        items: [
            { q: 'Never (I have seen / have I seen) such a stunning sunset.', options: ['I have seen', 'have I seen'], ans: 1, clue: 'Never', exp: '부정어 Never가 문두에 오면 조동사 have가 주어 I 앞으로 도치됩니다.' },
            { q: 'Not only (did he win / he won) the race, but he also broke the record.', options: ['did he win', 'he won'], ans: 0, clue: 'Not only', exp: 'Not only가 문두에 오면 일반동사 과거형은 did + 주어 + 동사원형으로 도치됩니다.' }
        ]
    }
];
