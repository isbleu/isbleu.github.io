(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerReview({
    id: 'review_2026_g6s1_en_u45',
    packId: '2026_g6s1_en_u45',
    subject: 'english',
    title: '2026学年六年级第一学期英语6A Unit4-Unit5单元练习',
    subtitle: '完整解析与薄弱环节复盘',
    studentInfo: '六（8）班 王梓育（学号 1）',
    examDate: '2026-12-21',
    scoreDisplay: '59.5 / 100',
    scoreSub: '卷面另附 +1（逐项核对红笔扣分合计 40.5 分）',
    note: '核心诊断：听力理解选择拿了 14/15 分（93.3%），阅读信息配对 5/5 满分（100%），完形填空 5/6 分（83.3%），说明英语“听懂与读懂逻辑”底子很稳！40.5 分扣分集中在三大可快速抢分漏洞：① 拼写与音标输出（-11 分）；② 情景问答疑问词与 How 感叹句倒装（-8 分）；③ 任务型阅读定位与作文动词冲突（-11.5 分）。',
    kpis: [
      { label: '听力选择 (I.A-C)', value: '14 / 15', tone: 'green' },
      { label: '信息配对 (VII.A)', value: '5 / 5', tone: 'green' },
      { label: '拼写+句型失分', value: '-19 分', tone: 'red' },
      { label: '任务阅读+写作', value: '10.5 / 22', tone: 'amber' }
    ],
    moduleBars: [
      { name: 'I.A-C 听力选择 (Q1-15)', scoreText: '14 / 15 分 (93.3%)', pct: 93.3, color: '#10B981', detail: '极强！仅错 Q8 (A temple)' },
      { name: 'I.D 听力填空拼写 (Q16-20)', scoreText: '3 / 10 分 (30.0%)', pct: 30.0, color: '#EF4444', detail: '重灾区：错 7 空（-7 分），听懂但写不对字母' },
      { name: 'II 音标写词 + V 词形转换', scoreText: '6 / 10 分 (60.0%)', pct: 60.0, color: '#F59E0B', detail: '卷面合记 -3 分：错 volleyball/against/second/meanings' },
      { name: 'III 单选 + IV 选词填空', scoreText: '8 / 15 分 (53.3%)', pct: 53.3, color: '#EA580C', detail: '错 Q29/31/32/33 (-4) 与 Q36/39/40 (-3)' },
      { name: 'VI 情景问答与连词成句', scoreText: '4 / 12 分 (33.3%)', pct: 33.3, color: '#EF4444', detail: '重灾区：Q47/48/49/51（-8 分），疑问词与感叹句倒装' },
      { name: 'VII.A-C 客观阅读与完形', scoreText: '13 / 16 分 (81.3%)', pct: 81.3, color: '#10B981', detail: '信息配对满分！完形 5/6；阅读选择错 Q58/Q60' },
      { name: 'VII.D 任务型阅读 (Q68-73)', scoreText: '4 / 12 分 (33.3%)', pct: 33.3, color: '#EF4444', detail: '重灾区：Q68/69 串段、Q70 Was->did、Q71 残缺、Q73 寓意' },
      { name: 'VIII 书面表达 (Q74)', scoreText: '6.5 / 10 分 (65.0%)', pct: 65.0, color: '#2563EB', detail: '要点全且会用 If...will...；扣在拼写与 be+实义动词冲突' }
    ],
    charts: [
      {
        src: 'assets/images/en_u45_score_breakdown.png',
        caption: '图 1：6A Unit 4-Unit 5 英语各题型得分率与 40.5 分四大失分病灶归因图'
      }
    ],
    extraCharts: [
      {
        title: '王梓育 6A 英语四大高频失分题型 · 贴墙纠错口诀卡',
        src: 'assets/images/en_u45_error_patterns.png',
        caption: '图 2：考前 5 分钟速记卡（音节拼读 / 情景疑问词 / How 感叹句 / 作文动词冲突）'
      }
    ],
    sections: [
      { id: 'en-s1', title: '一、Part 1 听力部分（I.A-D｜共 25 分）', summary: 'I.A-C 选择 14/15；I.D 填空拼写 3/10（-7 分）' },
      { id: 'en-s2', title: '二、II 音标写词 & V 词形转换（共 10 分）', summary: 'calves / quietly / unforgettable / recognise / diary / smooth 全对；卷面合记 -3 分' },
      { id: 'en-s3', title: '三、III 语法单选（Q26-35｜共 10 分）', summary: '实得 6/10 分，错 Q29/31/32/33（-4 分）' },
      { id: 'en-s4', title: '四、IV 选词填空（Q36-40｜共 5 分）', summary: '实得 2/5 分，错 Q36/39/40（-3 分）' },
      { id: 'en-s5', title: '五、VI 情景问答与连词成句（Q46-51｜共 12 分）', summary: '实得 4/12 分，错 Q47/48/49/51（-8 分）' },
      { id: 'en-s6', title: '六、VII.A-C 信息配对 / 阅读选择 / 完形（共 16 分）', summary: '实得 13/16 分（信息配对满分！完形 5/6）' },
      { id: 'en-s7', title: '七、VII.D 任务型阅读《The Ant and the Pigeon》（共 12 分）', summary: '实得 4/12 分（-8 分），重灾区在定位防串段与 Was 回答' },
      { id: 'en-s8', title: '八、VIII 书面表达《Swimming Club》（共 10 分）', summary: '实得 6.5/10 分（-3.5 分）' }
    ],
    items: [
      /* Section 1: Listening (4 items) */
      {
        id: 'en_r01', section: 'en-s1', title: 'I.A-C 听力选择（Q1-7, Q9-15，共 14 题）',
        status: 'correct', badge: '正确（+14 分）',
        prompt: '看图选句、对话理解、短文理解选择题（除 Q8 外全部答对）。',
        student: '14 题全部选对',
        answer: '14/15（93.3%）',
        analysis: '听力抓主旨和细节反应非常敏锐，保持优势！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r02', section: 'en-s1', title: 'I.B 第 8 题（地点听力理解｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        prompt: '听对话判断地点选项：A. Some shops  B. Some hotels  C. A temple  D. A post office',
        student: '错选 A (Some shops)',
        answer: 'C (A temple)',
        analysis: '对话中核心地点信息为寺庙（temple），注意区分干扰项。',
        errorNote: '听到关键词后未核对最后确认地点。',
        tip: '听地点题重点盯住转折词 but / actually 后面的地点。'
      },
      {
        id: 'en_r03', section: 'en-s1', title: 'I.D 第 16-18 题（听力填空拼写）',
        status: 'partial', badge: '部分正确（对 goat/like/feed，错 2 空 -2 分）',
        trainerQuestionId: 'en-u45-q01',
        prompt: '16. chose a ___ (goat)  17. ___ (like) ___ (carrots) and apples  18. ___ (feed) ... ___ (collect)',
        student: 'goat / like / carnotes / feed / cilicebed',
        answer: 'goat / like / carrots / feed / collect',
        analysis: 'carrots 双写 r 并加复数 s；第 18 题第一空 feed 已答对，第二空 every morning 填一般现在时动词原形 collect（双写 l）。',
        errorNote: '双写字母规则不牢，易混淆辅音双写（rr / ll）与词尾变化。',
        tip: 'car-rots、col-lect 按音节记忆！'
      },
      {
        id: 'en_r04', section: 'en-s1', title: 'I.D 第 19-20 题（听力填空拼写）',
        status: 'wrong', badge: '错误（错 5 空 -5 分）',
        trainerQuestionId: 'en-u45-q02',
        prompt: '19. make ___ ___ (delicious cookies)  20. when she ___ ___ ___ (heard my voice) calling her.',
        student: 'dilishes coockie / heared mex voise',
        answer: 'delicious cookies / heard my voice',
        analysis: 'delicious 后缀 -cious；cookie 复数 cookies；hear 过去式不规则 heard；voice 结尾 -ce。',
        errorNote: '按中文谐音直拼，不规则过去式误加 -ed。',
        tip: 'heard 只加 d，voice 结尾 ice！'
      },

      /* Section 2: Phonetics & Word Forms (4 items) */
      {
        id: 'en_r05', section: 'en-s2', title: 'II 第 21-23 题（音标写词全对）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '21. recognise  22. diary  23. smooth',
        student: 'recognise / diary / smooth',
        answer: 'recognise / diary / smooth',
        analysis: '三个较长高频词全部一次拼写正确，非常棒！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r06', section: 'en-s2', title: 'II 第 24 题（音标写词｜volleyball）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q04',
        prompt: 'play ___ /\'vɒlibɔːl/ together',
        student: 'voliball',
        answer: 'volleyball',
        analysis: '复合词 volley + ball，注意双写 l 与 ey。',
        errorNote: '音译拼写漏掉 ley。',
        tip: 'vol-ley-ball 三段拆分记忆！'
      },
      {
        id: 'en_r07', section: 'en-s2', title: 'II 第 25 题（音标写词｜against）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q05',
        prompt: 'fight ___ /ə\'genst/ difficulties',
        student: 'egenst',
        answer: 'against',
        analysis: 'ai 组合发 /e/，记忆方式为 a + gain + st。',
        errorNote: '受音标干扰未记牢字母组合。',
        tip: 'a-gain-st 拆开记最稳！'
      },
      {
        id: 'en_r08', section: 'en-s2', title: 'V 第 41-45 题（词形转换）',
        status: 'partial', badge: '部分正确（对 calves/quietly/unforgettable）',
        trainerQuestionId: 'en-u45-q11',
        prompt: '41. second (two)  42. calves (calf)  43. quietly (quiet)  44. meanings (mean)  45. unforgettable (forget)',
        student: 'secound / calves / quietly / meaning / unforgettable',
        answer: 'second / calves / quietly / meanings / unforgettable',
        analysis: '难度最大的 calves 与 unforgettable 全对！仅 41 second 多写 u，44 many 后漏复数 -s。',
        errorNote: '序数词拼写粗心，未圈量词 many。',
        tip: 'second 无 u，看到 many 必查复数 -s！'
      },

      /* Section 3: Grammar Choice (5 items) */
      {
        id: 'en_r09', section: 'en-s3', title: 'III 单选正确题汇总（Q26, 27, 28, 30, 34, 35）',
        status: 'correct', badge: '正确（+6 分）',
        prompt: '26. us  27. better  28. relaxed  30. make  34. will become  35. but',
        student: '6 题全部答对',
        answer: '6/10',
        analysis: '宾格、比较级、形容词、help sb do、将来时和转折连词全部掌握扎实。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r10', section: 'en-s3', title: 'III 第 29 题（冠词 a / an）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q06',
        prompt: 'I always spend ___ hour a day exercising.',
        student: '错选 A (a)',
        answer: 'B (an)',
        analysis: 'hour 的 h 不发音，以元音音素开头，须用 an。',
        errorNote: '只看字母没看发音。',
        tip: 'an hour / an honest boy 记牢！'
      },
      {
        id: 'en_r11', section: 'en-s3', title: 'III 第 31 题（介词 like / as）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q07',
        prompt: 'exercise classes ___ yoga and ball games',
        student: '错选 B (as)',
        answer: 'A (like)',
        analysis: '举例用 like（或 such as），as 单独意为“作为”。',
        errorNote: '混淆 as 与 such as。',
        tip: '单个词举例选 like！'
      },
      {
        id: 'en_r12', section: 'en-s3', title: 'III 第 32 题（时间介词 during）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q08',
        prompt: 'When we meet difficult problems ___ exercising, we can support each other!',
        student: '错选 A (before)',
        answer: 'B (during)',
        analysis: '锻炼期间遇到困难互相支持，语义最顺畅。',
        errorNote: '未代入中文通读核对时间逻辑。',
        tip: 'during = 在……期间。'
      },
      {
        id: 'en_r13', section: 'en-s3', title: 'III 第 33 题（频度副词 never）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q09',
        prompt: 'But now I try different sports and ___ give up easily.',
        student: '错选 A (always)',
        answer: 'C (never)',
        analysis: '培养勇气后“从不轻易放弃”。',
        errorNote: '忽略 But now 转折态度。',
        tip: '看清褒贬语境再选频度副词！'
      },

      /* Section 4: Box fill (2 items) */
      {
        id: 'en_r14', section: 'en-s4', title: 'IV 第 37-38 题（feeds / warnings）',
        status: 'correct', badge: '正确（+2 分）',
        prompt: '37. stays with the babies and ___ (feeds) them  38. give ___ (warnings) to each other',
        student: 'E / F（全部正确）',
        answer: 'E (feeds) / F (warnings)',
        analysis: '准确利用并列动词三单和名词复数线索。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r15', section: 'en-s4', title: 'IV 第 36、39、40 题（选词填空）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'en-u45-q10',
        prompt: '36. ways to ___ their young  39. should also ___ that  40. keep the ___ of the natural world',
        student: '36 错选 B；39 错选 D；40 错选 A',
        answer: '36. C (take care of) / 39. A (remember) / 40. B (balance)',
        analysis: 'ways to 后填动原，should 后填动原，the...of 中间必填名词 balance。',
        errorNote: '选词前未先判断空格词性。',
        tip: '先标词性再填词，正确率翻倍！'
      },

      /* Section 5: Sentence rewrite (5 items) */
      {
        id: 'en_r16', section: 'en-s5', title: 'VI 第 46、50 题（情景问答正确）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '46. Where do wild animals live?  50. Can I join you?',
        student: '两题全部写对',
        answer: 'Where do wild animals live? / Can I join you?',
        analysis: '基础特殊疑问句与请求句型表达非常标准。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r17', section: 'en-s5', title: 'VI 第 47 题（询问怎么啦｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q12',
        prompt: '___ to them?',
        student: 'Why do you worry',
        answer: 'What happened',
        analysis: '固定句型 What happened to them?（注意 happened 用过去式）。',
        errorNote: '未结合后文 to them? 审题。',
        tip: '___ to sb.? 问怎么啦秒填 What happened！'
      },
      {
        id: 'en_r18', section: 'en-s5', title: 'VI 第 48 题（询问原因｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q13',
        prompt: '___ in danger? (答：Because people destroy their homes...)',
        student: 'What make them in danger',
        answer: 'Why are they',
        analysis: '答句用 Because，问句须用 Why，且 be in danger 提前 are。',
        errorNote: '疑问词错误且主谓不一致。',
        tip: 'Because 配 Why，复数配 are！'
      },
      {
        id: 'en_r19', section: 'en-s5', title: 'VI 第 49 题（询问方式｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q14',
        prompt: '询问我们能够如何帮助这些动物',
        student: 'What can we help them',
        answer: 'How can we help them?',
        analysis: '询问方式方法用 How，不用 What。',
        errorNote: '疑问词混淆。',
        tip: '“如何/怎样”一律用 How！'
      },
      {
        id: 'en_r20', section: 'en-s5', title: 'VI 第 51 题（How 感叹句倒装｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q15',
        prompt: '连词成句：important, it, protect, to, wild, is, how, animals',
        student: 'It is how important to protect wild animals.',
        answer: 'How important it is to protect wild animals!',
        analysis: 'How 感叹句结构：How + adj. + 主语 + 谓语 (+ 其它)!',
        errorNote: '写成陈述语序，未倒装。',
        tip: '有形无名用 How，把 How important 放句首！'
      },

      /* Section 6: Reading A-C (3 items) */
      {
        id: 'en_r21', section: 'en-s6', title: 'VII.A 信息配对（Q52-56，满分！）',
        status: 'correct', badge: '满分（+5 分）',
        prompt: '运动会 6 个项目与 5 位学生时间/兴趣精准匹配',
        student: '5 题全对',
        answer: '5/5（100%）',
        analysis: '多条件筛选逻辑能力极其出色！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r22', section: 'en-s6', title: 'VII.B 阅读选择 Giant Pandas（Q57-61）',
        status: 'partial', badge: '部分正确（实得 3/5，-2 分）',
        trainerQuestionId: 'en-u45-q16',
        prompt: 'Q58 Pandas usually live ___；Q60 nature reserves 词义推断',
        student: 'Q58 错选 C；Q60 错选 C',
        answer: 'Q58 B (alone by themselves)；Q60 B (protected areas...)',
        analysis: 'Q58 小标题明写 They live alone；Q60 nature reserves 为自然保护区。',
        errorNote: '未紧抓小标题与 wild/protect 上下文线索。',
        tip: '猜词题必看前后句线索！'
      },
      {
        id: 'en_r23', section: 'en-s6', title: 'VII.C 完形填空 Olympics（Q62-67）',
        status: 'partial', badge: '部分正确（实得 5/6，错 Q65 -1 分）',
        trainerQuestionId: 'en-u45-q17',
        prompt: 'Winning feels great, ___ it is not everything.',
        student: '错选 A (so)',
        answer: 'B (but)',
        analysis: '前面“很棒”，后面“不是全部”，语义明显转折用 but。',
        errorNote: '混淆因果 so 与转折 but。',
        tip: '一正一负找转折词 but！'
      },

      /* Section 7: Task Reading D (6 items) */
      {
        id: 'en_r24', section: 'en-s7', title: 'VII.D 第 68 题（What did the ant find?｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q18',
        prompt: 'What did the ant find one day?',
        student: 'The find a place to get out',
        answer: 'A grain of corn. / He found a grain of corn.',
        analysis: '原文第一句就是 One day an ant found a grain of corn。',
        errorNote: '严重串段，抄到了后面落水情节。',
        tip: '圈出 find，回到原文找 found！'
      },
      {
        id: 'en_r25', section: 'en-s7', title: 'VII.D 第 69 题（Why did the ant go back fast?｜-2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q18',
        prompt: 'Why did the ant go back home as fast as he could?',
        student: 'Becouse he began to be afriaid that he was out of breath',
        answer: 'Because he didn\'t want anybody/others to take the grain of corn from him.',
        analysis: '紧跟第一段 so that 原因句回答，同时注意拼写 Because / afraid。',
        errorNote: '再次串段到溺水处，并有拼写失误。',
        tip: '定位原词 as fast as he could 再读后半句！'
      },
      {
        id: 'en_r26', section: 'en-s7', title: 'VII.D 第 70 题（Was 一般疑问回答｜-1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q19',
        prompt: 'Was the ant able to get out of the river by himself?',
        student: 'Yes, he did',
        answer: 'No, he wasn\'t.',
        analysis: '蚂蚁是靠鸽子扔草才爬上岸的，且问句以 Was 开头，必须用 wasn\'t 回答！',
        errorNote: '事实判断与助动词双重失误。',
        tip: '问句圈出第一个词 Was，答句必带 was/wasn\'t！'
      },
      {
        id: 'en_r27', section: 'en-s7', title: 'VII.D 第 71 题（信息完整度｜-1 分）',
        status: 'partial', badge: '部分正确（-1 分）',
        trainerQuestionId: 'en-u45-q19',
        prompt: 'What did the pigeon see when she came to the river?',
        student: 'She saw the ant crying',
        answer: 'She saw the ant crying for help in the water.',
        analysis: '只写了 crying，漏掉了关键目的 for help 和地点 in the water。',
        errorNote: '关键细节未抄全。',
        tip: '回答 What did sb. see 把短语信息抄完整！'
      },
      {
        id: 'en_r28', section: 'en-s7', title: 'VII.D 第 72 题（How did the ant save the pigeon?）',
        status: 'correct', badge: '正确（+2 分）',
        prompt: 'How did the ant save the pigeon when the pigeon was in danger?',
        student: 'He climbed up the boy\'s leg and gave him a hard bite.',
        answer: 'He climbed up the boy\'s leg and gave him a hard bite.',
        analysis: '长句定位精准、时态与拼写全对，特别棒！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_r29', section: 'en-s7', title: 'VII.D 第 73 题（寓意提炼｜得 1/3 分）',
        status: 'partial', badge: '部分正确（-2 分）',
        trainerQuestionId: 'en-u45-q19',
        prompt: 'What does "Every person is another\'s butter." try to tell us?',
        student: 'Every person, as people or animals, all is another\'s butter. We should help each other to make the world good.',
        answer: 'Even the smallest person can do the greatest help. / Helping others is helping ourselves.',
        analysis: '方向理解对了，但照抄 butter 不够地道凝练。',
        errorNote: '寓意题照搬比喻原词，句式啰嗦。',
        tip: '寓意题用自己的话凝练成 1 句励志英文！'
      },

      /* Section 8: Writing (1 item) */
      {
        id: 'en_r30', section: 'en-s8', title: 'VIII 第 74 题（书面表达 Swimming Club｜6.5/10）',
        status: 'partial', badge: '部分得分（-3.5 分）',
        trainerQuestionId: 'en-u45-q20',
        prompt: '作为 Li Hua 给体育俱乐部写申请信（至少 60 词，含意愿、优势与表现）。',
        student: '选择 Swimming Club，三要点齐全且会用 If..., I will...；存在 8 处拼写/大小写错与 be+实义动词冲突。',
        answer: 'Hello, Swimming Club! I am Li Hua. I really want to join your club. I learned to swim when I was six years old, so I am good at swimming now. I am free every Friday afternoon. If I join the club, I will practise swimming hard and keep myself strong. I will also listen to the teachers and never swim alone. Thank you very much!',
        analysis: '框架和表达意愿很赞！扣分主要是基础拼写（Hellow/goold/swin/relle/thaks/alot/Li hua/friday）与动词冲突（I was really want / I was good at swim）。',
        errorNote: '写完缺乏 2 分钟自查拼写与语法的习惯。',
        tip: '作文交卷前专查三件事：be 动词不撞实义动词、专有名词大写、高频词拼写！'
      }
    ],
    trainingPlan: [
      {
        week: '第一阶段（第 1 周）：抢回 11 分“拼写与音标失血”',
        items: [
          { id: 'en_p1', text: '每天音节听写 10 个易错词：carrots, collect, delicious, cookies, heard, voice, volleyball, against, second, really' },
          { id: 'en_p2', text: '牢记不规则过去式 heard 与复数警报词（many / some / all 后加 -s）' }
        ]
      },
      {
        week: '第二阶段（第 2 周）：拿下 8 分“情景问答与感叹句”',
        items: [
          { id: 'en_p3', text: '背熟三句型：What happened to...? / Why are they in danger? / How can we help...?' },
          { id: 'en_p4', text: '专练 5 道 How 感叹句倒装（How + adj. + 主 + 谓!）和 Was/Did 开头问答一致性' }
        ]
      },
      {
        week: '第三阶段（第 3 周）：稳住阅读定位与作文零低级错',
        items: [
          { id: 'en_p5', text: '每天 1 篇任务型阅读：圈疑问词 -> 划原文答案句 -> 检查是否漏地点/目的' },
          { id: 'en_p6', text: '每篇作文交卷前必做 2 分钟三查：be+实义动词冲突、星期人名大写、高频拼写' }
        ]
      }
    ]
  });
})();
