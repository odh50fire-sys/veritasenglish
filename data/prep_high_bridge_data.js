/**
 * Veritas English - 예비고·특목고 아카데믹 브릿지 30일 승급 캠프 데이터 (30 Days)
 * Week 1: 인문·철학 | Week 2: 자연과학·생명 | Week 3: 사회·역사 | Week 4: 경제·테크·실전
 */
(function (global) {
    const coreDays = [
        {
            day: 1, week: 1, theme: '인문·철학', title: '인지적 겸손과 비판적 사고',
            vocab: [
                { w: 'epistemology', m: '인식론', p: '[명]' },
                { w: 'cognitive', m: '인지적인', p: '[형]' },
                { w: 'scrutinize', m: '면밀히 조사하다', p: '[동]' },
                { w: 'presumption', m: '추정, 억측', p: '[명]' },
                { w: 'rigorous', m: '엄격한, 철저한', p: '[형]' }
            ],
            passageEn: 'Intellectual humility is not about doubting everything; rather, it is the willingness to scrutinize one’s own presumptions when confronted with credible counterevidence. Scholars who embrace rigorous self-questioning tend to revise flawed models faster than those who defend familiar beliefs.',
            passageKo: '지적 겸손은 모든 것을 의심하는 것이 아니라, 신뢰할 만한 반증에 직면했을 때 자신의 억측을 기꺼이 면밀히 검토하는 태도이다. 철저한 자기 검증을 받아들이는 학자들은 익숙한 신념을 방어하는 사람들보다 결함 있는 모델을 더 빠르게 수정한다.',
            keywords: ['humility', 'scrutinize', 'counterevidence'],
            modelSummary: 'Intellectual humility helps thinkers revise flawed beliefs by scrutinizing presumptions against counterevidence.'
        },
        {
            day: 2, week: 1, theme: '인문·철학', title: '언어가 사고를 형성하는 방식',
            vocab: [
                { w: 'linguistic', m: '언어적인', p: '[형]' },
                { w: 'subtle', m: '미묘한', p: '[형]' },
                { w: 'categorize', m: '분류하다', p: '[동]' },
                { w: 'perception', m: '인식, 지각', p: '[명]' },
                { w: 'nuance', m: '미묘한 차이', p: '[명]' }
            ],
            passageEn: 'Across cultures, subtle differences in vocabulary guide how speakers categorize time, space, and color. Although language does not strictly imprison thought, linguistic habits continuously direct attention toward specific nuances of experience.',
            passageKo: '문화권마다 어휘의 미묘한 차이는 화자들이 시간, 공간, 색채를 분류하는 방식을 이끈다. 언어가 사고를 엄격히 가두지는 않지만, 언어적 습관은 경험의 특정한 미묘한 차이로 주의를 끊임없이 유도한다.',
            keywords: ['language', 'attention', 'perception'],
            modelSummary: 'Linguistic habits subtly shape human perception by directing attention to specific nuances.'
        },
        {
            day: 8, week: 2, theme: '자연과학·생명', title: '생태계의 회복탄력성과 티핑 포인트',
            vocab: [
                { w: 'resilience', m: '회복탄력성', p: '[명]' },
                { w: 'biodiversity', m: '생물 다양성', p: '[명]' },
                { w: 'threshold', m: '임계점, 문턱', p: '[명]' },
                { w: 'abrupt', m: '갑작스러운', p: '[형]' },
                { w: 'equilibrium', m: '평형 상태', p: '[명]' }
            ],
            passageEn: 'Complex ecosystems often absorb gradual stress without visible decline until they cross a critical threshold. Once biodiversity falls below that limit, an abrupt shift can push the entire habitat into a degraded equilibrium that is difficult to reverse.',
            passageKo: '복잡한 생태계는 종종 임계점을 넘기 전까지는 눈에 띄는 쇠퇴 없이 점진적인 스트레스를 흡수한다. 생물 다양성이 그 한계 아래로 떨어지면, 갑작스러운 변화가 전체 서식지를 되돌리기 어려운 악화된 평형 상태로 밀어 넣을 수 있다.',
            keywords: ['biodiversity', 'threshold', 'abrupt'],
            modelSummary: 'When biodiversity drops past a critical threshold, ecosystems can undergo abrupt and hard-to-reverse decline.'
        },
        {
            day: 15, week: 3, theme: '사회·역사', title: '도시 설계와 사회적 신뢰',
            vocab: [
                { w: 'civic', m: '시민의, 공공의', p: '[형]' },
                { w: 'cohesion', m: '결속, 응집력', p: '[명]' },
                { w: 'isolation', m: '고립', p: '[명]' },
                { w: 'infrastructure', m: '기반 시설', p: '[명]' },
                { w: 'foster', m: '촉진하다, 기르다', p: '[동]' }
            ],
            passageEn: 'Walkable neighborhoods and accessible public parks do more than beautify a city; they serve as civic infrastructure that fosters everyday encounters among strangers. Without shared spaces, urban density paradoxically deepens social isolation rather than cohesion.',
            passageKo: '걷기 좋은 동네와 접근성 높은 공공 공원은 도시를 아름답게 만드는 것 이상으로, 낯선 이들 사이의 일상적 마주침을 촉진하는 시민 기반 시설 역할을 한다. 공유 공간이 없으면 도시의 밀집도는 역설적으로 결속이 아닌 사회적 고립을 심화시킨다.',
            keywords: ['shared spaces', 'civic', 'cohesion'],
            modelSummary: 'Accessible public spaces act as civic infrastructure that reduces urban isolation and fosters social cohesion.'
        },
        {
            day: 22, week: 4, theme: '경제·테크', title: '자동화 시대의 인간 고유 역량',
            vocab: [
                { w: 'automate', m: '자동화하다', p: '[동]' },
                { w: 'complement', m: '보완하다', p: '[동]' },
                { w: 'ethical', m: '윤리적인', p: '[형]' },
                { w: 'judgment', m: '판단력', p: '[명]' },
                { w: 'indispensable', m: '필수 불가결한', p: '[형]' }
            ],
            passageEn: 'As algorithms automate routine analytical tasks, human value increasingly shifts toward framing ambiguous problems and exercising ethical judgment. Professionals who treat AI as a tool to complement empathy and creativity remain indispensable.',
            passageKo: '알고리즘이 반복적인 분석 업무를 자동화함에 따라, 인간의 가치는 점차 모호한 문제를 정의하고 윤리적 판단력을 행사하는 영역으로 이동한다. AI를 공감과 창의성을 보완하는 도구로 다루는 전문가들은 여전히 필수 불가결하다.',
            keywords: ['automation', 'complement', 'judgment'],
            modelSummary: 'In an automated era, human ethical judgment and creativity complemented by AI remain indispensable.'
        }
    ];

    const weekThemes = [
        { week: 1, theme: '인문·철학', words: [['paradox', '역설', '[명]'], ['empirical', '경험적인', '[형]'], ['virtue', '미덕', '[명]'], ['discourse', '담론', '[명]'], ['intrinsic', '본질적인', '[형]']] },
        { week: 2, theme: '자연과학·생명', words: [['catalyst', '촉매', '[명]'], ['hypothesis', '가설', '[명]'], ['adaptation', '적응', '[명]'], ['molecule', '분자', '[명]'], ['sustainable', '지속 가능한', '[형]']] },
        { week: 3, theme: '사회·역사', words: [['sovereignty', '주권', '[명]'], ['pluralism', '다원주의', '[명]'], ['institution', '제도', '[명]'], ['solidarity', '연대', '[명]'], ['inequality', '불평등', '[명]']] },
        { week: 4, theme: '경제·테크', words: [['incentive', '유인책', '[명]'], ['disruptive', '파괴적 혁신의', '[형]'], ['allocation', '배분', '[명]'], ['encryption', '암호화', '[명]'], ['volatility', '변동성', '[명]']] }
    ];

    const allDays = [];
    for (let d = 1; d <= 30; d++) {
        const preset = coreDays.find(x => x.day === d);
        if (preset) {
            allDays.push(preset);
            continue;
        }
        const week = Math.min(4, Math.ceil(d / 7));
        const wt = weekThemes[week - 1];
        const lead = wt.words[d % wt.words.length];
        allDays.push({
            day: d,
            week,
            theme: wt.theme,
            title: `Day ${String(d).padStart(2, '0')} · ${wt.theme} 핵심 구문 독해`,
            vocab: wt.words.map(([w, m, p]) => ({ w, m, p })),
            passageEn: `In ${wt.theme} discourse, understanding how "${lead[0]}" (${lead[1]}) interacts with long-term systemic change enables high-school scholars to evaluate complex arguments accurately rather than relying on surface impressions.`,
            passageKo: `${wt.theme} 담론에서 '${lead[0]}'(${lead[1]}) 개념이 장기적인 체제 변화와 어떻게 상호작용하는지 이해하면, 표면적 인상에 의존하지 않고 복잡한 논증을 정확히 평가할 수 있다.`,
            keywords: [lead[0], 'systemic', 'evaluate'],
            modelSummary: `Analyzing ${lead[0]} within systemic change helps students evaluate complex ${wt.theme} arguments accurately.`
        });
    }

    global.PREP_HIGH_BRIDGE_DATA = allDays;
})(window);
