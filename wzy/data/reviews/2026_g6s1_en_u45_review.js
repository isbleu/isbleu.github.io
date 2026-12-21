(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerReview({
    id: 'review_2026_g6s1_en_u45',
    packId: '2026_g6s1_en_u45',
    subject: 'english',
    title: '2026学年六年级第一学期英语6A Unit4-Unit5单元练习',
    subtitle: '完整解析与薄弱环节复盘（70 项逐题完整版）',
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
      {
        id: 'en-s3',
        title: '三、III 语法单选（Q26-35｜共 10 分）',
        summary: '实得 6/10 分，错 Q29/31/32/33（-4 分）',
        refTitle: 'III. Complete the passage 原文短文（完整版）',
        refParagraphs: [
          'Do you often take exercise? We all know that it is good for __26__. But how? Read the following information and get the reasons for it.',
          'Exercising can change my mood (心情). When I exercise, my body produces endorphins (内啡肽). They can make me feel happy. I always feel much __27__ after exercising. Exercising also makes me __28__. When I take exercise, I will forget the problems of my life. I always spend __29__ hour a day exercising. It makes me feel comfortable and sleep well at night.',
          'Exercising can help me __30__ friends. Whenever I move to a new city, I look for exercise classes __31__ yoga and ball games to take. There I meet some people and they have the same interest as me. When we meet difficult problems __32__ exercising, we can support (支持) each other!',
          'Exercising can also build up my courage (勇气). Before, I was afraid to join team games. But now I try different sports and __33__ give up easily. I believe I __34__ more and more brave in the future.',
          'So, next time if you feel down, do some sports. It may not be easy, __35__ I promise you will feel good after that. Believe me!'
        ]
      },
      {
        id: 'en-s4',
        title: '四、IV 选词填空（Q36-40｜共 5 分）',
        summary: '实得 2/5 分，错 Q36/39/40（-3 分）',
        refTitle: 'IV. Fun facts about animals 词框与完整短文',
        refParagraphs: [
          '词框：A. remember  B. balance  C. take care of  D. be careful with  E. feeds  F. warnings',
          'Many animals have special ways to __36__ their young. For example, some birds build nests in high trees so that it\'s difficult for other animals to find them, which helps protect the eggs or chicks from rain and predators (捕食性动物). The mother bird stays with the babies, and __37__ them until they are strong enough to fly.',
          'In the wild, animals also give __38__ to each other. For example, when a lion sees a dangerous animal, it makes a loud noise to warn the others. This helps them run away quickly. Many animals have a strong natural behavior to protect themselves and their families.',
          'We should also __39__ that animals play an important role in nature. They help keep the __40__ of the natural world. It is important for humans to protect them and the places where they live.'
        ]
      },
      {
        id: 'en-s5',
        title: '五、VI 情景问答与连词成句（Q46-51｜共 12 分）',
        summary: '实得 4/12 分，错 Q47/48/49/51（-8 分）',
        refTitle: 'VI. Alice and Peter 完整对话',
        refParagraphs: [
          'Situation: Alice and Peter are talking about wild animal protection (保护).',
          'Alice: Hi, Peter. I read a story about wild animals today.',
          'Peter: Sounds interesting. __46__?（询问野生动物生活的地方）',
          'Alice: They mainly live in forests and mountains. But I worry a lot about them.',
          'Peter: __47__ to them?（询问怎么啦）',
          'Alice: But lots of wild animals are in great danger.',
          'Peter: That\'s terrible. __48__ in danger?（询问野生动物处于危险中的原因）',
          'Alice: Because people destroy their homes and hurt them.',
          'Peter: __49__?（询问我们能够如何帮助这些动物）',
          'Alice: We can plant more trees and stop killing them.',
          'Peter: I want to help too. __50__ join you?（询问能否一起参与帮忙）',
          'Alice: Sure. Let\'s make posters together after school.',
          'Peter: Good idea! When should we start?',
          'Alice: We should start right now.',
          'Peter: __51__（连词成句：important, it, protect, to, wild, is, how, animals）'
        ]
      },
      {
        id: 'en-s6',
        title: '六、VII.A 信息配对（Q52-56｜共 5 分）',
        summary: '实得 5/5 分（100% 满分！逻辑筛选极强）',
        refTitle: 'A–F 学校运动会项目信息表（完整版）',
        refParagraphs: [
          'A. Women\'s 50 m sprint — Individual, Sports ground, 9:00–9:30',
          'B. Women\'s 800 m run — Individual, Sports ground, 10:00–10:30',
          'C. Shot-put — Individual, Sports ground, 10:00–10:30',
          'D. Rock climbing — Individual, Gym, 9:00–9:30',
          'E. Tug of war — Team, Sports ground, 10:30–11:00',
          'F. Women\'s 4×100 m relay — Team, Sports ground, 13:30–14:00'
        ]
      },
      {
        id: 'en-s7',
        title: '七、VII.B 阅读选择 & VII.C 完形填空（共 11 分）',
        summary: '实得 8/11 分（Giant Pandas 3/5；Olympics 5/6）',
        refTitle: 'VII.B《Giant Pandas》与 VII.C《The Modern Olympic Games》完整原文',
        refParagraphs: [
          '【Giant Pandas — China\'s National Treasure (珍宝)】',
          'Giant pandas are China\'s national treasure. They live mainly in the mountains of Sichuan, Shaanxi and Gansu. Most people think pandas are the cutest animals in the world. They have round faces, black patches around their eyes, and chubby bodies. But did you know these fun facts about them?',
          'Baby pandas are tiny! A newborn panda weighs only about 100 grams — that\'s as light as a small apple! The mother panda is about 900 times heavier than her baby.',
          '__59__ Pandas spend 12 to 16 hours a day eating. An adult panda eats about 12 to 38 kilograms of bamboo every day. That\'s as heavy as 150 to 470 apples!',
          'They are good climbers. Even though pandas look big and heavy, they are good at climbing trees. Young pandas love to play in the trees.',
          'They live alone. Unlike many other animals, pandas prefer to live alone. They only come together during the mating season.',
          'Pandas need our help. There are only about 1,800 giant pandas living in the wild. The Chinese government has built nature reserves to protect them. Thanks to these efforts, the panda population is slowly growing!',
          '【The Modern Olympic Games】',
          'The Olympic Games are the world\'s biggest sports meeting. __62__ do sportsmen from all over the world get together? They meet to compete (竞赛) and make friends.',
          'The first modern Olympics opened in Athens in 1896. Back then, there were only 14 countries and 43 events. Now, hundreds of countries __63__ the Games. The Games are held every four years.',
          'There are two kinds of Olympic Games: Summer and Winter Olympics. Summer Games have many __64__ sports such as swimming, running and basketball. Winter Games have different sports for snow and ice, like skiing.',
          'The Olympic rings are famous. They have five colours. The five rings stand for five continents (大洲). Sportsmen try their best to show the Olympic spirit. Winning feels great, __65__ it is not everything.',
          'Before the Games, sportsmen need to __66__ hard for a long time. They also learn to follow rules and respect other players. Sports can bring people from different countries together. That is one of the main __67__ of the Olympics.'
        ]
      },
      {
        id: 'en-s8',
        title: '八、VII.D 任务型阅读 & VIII 书面表达（共 22 分）',
        summary: '实得 10.5/22 分（任务型阅读 4/12；书面表达 6.5/10）',
        refTitle: '《The Ant and the Pigeon》完整原文 & 写作海报要点',
        refParagraphs: [
          'One day an ant found a grain of corn and decided to take it home. He held it very tight, and hurried as fast as he could so that nobody would take the grain of corn from him. There was a river on the way home, but the ant, in a hurry, had forgotten about it, and he fell in, corn and all. The corn slipped from his mouth and went to the bottom of the river. The ant stayed on top of the water and worked hard to find a place to get out. But after a while, the ant began to be afraid that he was out of breath.',
          'A pigeon came to the river to drink, and she saw the ant crying for help in the water. She decided that she would help the little fellow. She took a long, dry piece of grass and dropped it so that it fell near the ant. He climbed on to the grass and soon got out. The ant caught his breath, and then thanked the pigeon for saving him.',
          'There was a boy near the river with a gun. The ant saw him walking up nearer and nearer to the pigeon. Hurrying as fast as he could, the ant climbed up the boy\'s leg and gave him a hard bite. The boy dropped his gun and cried out, and the pigeon saw him and flew to safety.',
          'Each had saved the other. When the pigeon saved the ant she did not know that the ant would ever be able to do anything for her in return. Each was happier because of what each did for the other.',
          'The Bura people say, "Every person is another\'s butter."',
          '【VIII 写作海报 Players wanted @Sports Club】：Swimming Club（Every Friday afternoon, school swimming pool — Practice swimming and keep strong; Listen to teachers and never swim alone）。'
        ]
      }
    ],
    items: [
      /* ========== en-s1: Listening I.A-D (16 items) ========== */
      {
        id: 'en_q1_5', section: 'en-s1', title: 'I.A 第 1–5 题（听句子选图片｜5 分）',
        status: 'correct', badge: '正确（+5 分）',
        prompt: '根据听到的句子选择正确的图片（共 5 题，含导盲犬、宠物、蝴蝶/鸟/蜜蜂、警示牌、奶牛/马/大象等图）。',
        student: '5 题全部选对',
        answer: '1.A / 2.B / 3.C / 4.A / 5.A（5/5）',
        analysis: '基础听力辨图能力非常稳健，满分。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q6', section: 'en-s1', title: 'I.B 第 6 题（听力对话理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: '根据听到的对话和问题，选择最恰当的答案（数字信息）：',
        options: ['A. 23.', 'B. 24.', 'C. 47.', 'D. 25.'],
        student: '选 C',
        answer: 'C (47.)',
        analysis: '数字听辨准确，正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q7', section: 'en-s1', title: 'I.B 第 7 题（听力对话理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: '根据听到的对话和问题，选择最恰当的答案（时长）：',
        options: ['A. About half an hour.', 'B. About an hour.', 'C. About two hours.', 'D. About three hours.'],
        student: '选 B',
        answer: 'B (About an hour.)',
        analysis: '时长信息捕捉准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q8', section: 'en-s1', title: 'I.B 第 8 题（听力对话理解｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        prompt: '根据听到的对话和问题，选择最恰当的答案（地点）：',
        options: ['A. Some shops.', 'B. Some hotels.', 'C. A temple.', 'D. A post office.'],
        student: '错选 A (Some shops)',
        answer: 'C (A temple)',
        analysis: '对话中核心地点信息为寺庙（A temple），注意区分干扰项。',
        errorNote: '听到关键词后未核对最后确认地点。',
        tip: '听地点题重点盯住转折词 but / actually 后面的地点。'
      },
      {
        id: 'en_q9', section: 'en-s1', title: 'I.B 第 9 题（听力对话理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: '根据听到的对话和问题，选择最恰当的答案（活动）：',
        options: ['A. To go cycling.', 'B. To see a film.', 'C. To go shopping.', 'D. To go swimming.'],
        student: '选 D',
        answer: 'D (To go swimming.)',
        analysis: '活动意图听辨准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q10', section: 'en-s1', title: 'I.B 第 10 题（听力对话理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: '根据听到的对话和问题，选择最恰当的答案（天气）：',
        options: ['A. Rainy.', 'B. Windy.', 'C. Snowy.', 'D. Sunny.'],
        student: '选 A',
        answer: 'A (Rainy.)',
        analysis: '天气词听辨准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q11', section: 'en-s1', title: 'I.C 第 11 题（听力短文理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Animals make the world ________.',
        options: ['A. beautiful', 'B. wonderful', 'C. great'],
        student: '选 A',
        answer: 'A (beautiful)',
        analysis: '关键词捕捉准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q12', section: 'en-s1', title: 'I.C 第 12 题（听力短文理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'How should we deal with animals?',
        options: ['A. We should feed them three times a day.', 'B. We should get along with them well.', 'C. We should play with the animals all the time.'],
        student: '选 B',
        answer: 'B',
        analysis: '正确抓到短文主旨态度。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q13', section: 'en-s1', title: 'I.C 第 13 题（听力短文理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'What does a warning say?',
        options: ['A. Never feed animals when they\'re not hungry.', 'B. Never touch animals suddenly.', 'C. Never milk the goats when they\'re happy.'],
        student: '选 B',
        answer: 'B',
        analysis: '警示内容听辨准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q14', section: 'en-s1', title: 'I.C 第 14 题（听力短文理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Why do some animals get sick or even die?',
        options: ['A. Because people often touch them.', 'B. Because people are not careful with them.', 'C. Because people often leave them alone at home.'],
        student: '选 B',
        answer: 'B',
        analysis: '因果细节准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q15', section: 'en-s1', title: 'I.C 第 15 题（听力短文理解｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'What can we learn from the passage?',
        options: ['A. We must treat animals according to warning signs.', 'B. We must treat animals by feeding them every day.', 'C. We treat animals just as we do people.'],
        student: '选 A',
        answer: 'A',
        analysis: '短文主旨归纳正确，I.C 全对！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q16', section: 'en-s1', title: 'I.D 第 16 题（听力填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Last month, my family decided to get a new pet, and we chose a ________.',
        student: 'goat',
        answer: 'goat',
        analysis: '拼写与单数准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q17', section: 'en-s1', title: 'I.D 第 17 题（听力填空｜2 空）',
        status: 'partial', badge: '部分正确（对 1 空，错 1 空 -1 分）',
        trainerQuestionId: 'en-u45-q01',
        prompt: 'Bella enjoys eating snacks ________ ________ and apples.',
        student: 'like / carnotes',
        answer: 'like / carrots',
        analysis: '第一空 like 正确；第二空与 apples 并列，填复数 carrots（双写 r）。',
        errorNote: 'carrots 双写辅音规则不牢，易错拼。',
        tip: 'car-rots 按音节记忆！'
      },
      {
        id: 'en_q18', section: 'en-s1', title: 'I.D 第 18 题（听力填空｜2 空）',
        status: 'partial', badge: '部分正确（对 1 空，错 1 空 -1 分）',
        trainerQuestionId: 'en-u45-q01',
        prompt: 'I prefer to ________ Bella fresh grass and I ________ it every morning.',
        student: 'feed / cilicebed',
        answer: 'feed / collect',
        analysis: '第 18 题第一空 feed 已答对，第二空主语是 I、时间状语 every morning，一般现在时填动词原形 collect（双写 l）。',
        errorNote: '双写字母规则不牢，易混淆辅音双写（rr / ll）与词尾变化。',
        tip: 'col-lect 双写 l，动词原形！'
      },
      {
        id: 'en_q19', section: 'en-s1', title: 'I.D 第 19 题（听力填空｜2 空）',
        status: 'wrong', badge: '错误（错 2 空 -2 分）',
        trainerQuestionId: 'en-u45-q02',
        prompt: 'My mum uses fresh milk to make ________ ________.',
        student: 'dilishes / coockie',
        answer: 'delicious / cookies',
        analysis: 'delicious 后缀 -cious；cookie 泛指用复数 cookies（单 o 加 ck）。',
        errorNote: '按中文谐音直拼。',
        tip: 'de-li-cious + cook-ies！'
      },
      {
        id: 'en_q20', section: 'en-s1', title: 'I.D 第 20 题（听力填空｜3 空）',
        status: 'wrong', badge: '错误（错 3 空 -3 分）',
        trainerQuestionId: 'en-u45-q03',
        prompt: 'One day, Bella got frightened by a loud noise and ran away. Thankfully, she came back when she ________ ________ ________ calling her.',
        student: 'heared / mex / voise',
        answer: 'heard / my / voice',
        analysis: '一般过去时 hear -> heard（只加 d，不加 ed）；my；voice 结尾 -ce。',
        errorNote: '不规则过去式误加 -ed，voice 误写 -ise。',
        tip: 'heard 只加 d，voice 结尾 ice！'
      },

      /* ========== en-s2: Phonetics II & Word Forms V (10 items) ========== */
      {
        id: 'en_q21', section: 'en-s2', title: 'II 第 21 题（音标写词｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'I can ________ /\'rekəgnaɪz/ my old friend from the photo.',
        student: 'recognise',
        answer: 'recognise',
        analysis: '长词音标拼写完全正确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q22', section: 'en-s2', title: 'II 第 22 题（音标写词｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Every night before I go to bed, I write something interesting in my ________ /\'daɪəri/.',
        student: 'diary',
        answer: 'diary',
        analysis: '正确区分 diary（日记）与 dairy（奶制品）。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q23', section: 'en-s2', title: 'II 第 23 题（音标写词｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'The silk feels very ________ /smuːð/ and soft.',
        student: 'smooth',
        answer: 'smooth',
        analysis: '拼写准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q24', section: 'en-s2', title: 'II 第 24 题（音标写词）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q04',
        prompt: 'My classmates and I usually play ________ /\'vɒlibɔːl/ together after finishing our homework.',
        student: 'voliball',
        answer: 'volleyball',
        analysis: '复合词 volley + ball，注意双写 l 与 ey。',
        errorNote: '音译拼写漏掉 ley。',
        tip: 'vol-ley-ball 三段拆分记忆！'
      },
      {
        id: 'en_q25', section: 'en-s2', title: 'II 第 25 题（音标写词）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q05',
        prompt: 'We need to work together and fight ________ /ə\'genst/ difficulties in our daily life.',
        student: 'egenst',
        answer: 'against',
        analysis: 'ai 组合发 /e/，记忆方式为 a + gain + st。',
        errorNote: '受音标干扰未记牢字母组合。',
        tip: 'a-gain-st 拆开记最稳！'
      },
      {
        id: 'en_q41', section: 'en-s2', title: 'V 第 41 题（词形转换）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q11',
        prompt: 'I got the ________ prize in the school English speech contest last month. (two)',
        student: 'secound',
        answer: 'second',
        analysis: '序数词“第二”拼写为 second，中间没有字母 u。',
        errorNote: '序数词多写字母 u。',
        tip: 'sec-ond 没有 u！'
      },
      {
        id: 'en_q42', section: 'en-s2', title: 'V 第 42 题（词形转换｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'The farmer checked on all of the ________ to make sure they were healthy. (calf)',
        student: 'calves',
        answer: 'calves',
        analysis: '不规则复数变 f 为 ves，一次答对，超赞！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q43', section: 'en-s2', title: 'V 第 43 题（词形转换｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Please stand there ________ when you wait for your turn to run in the race. (quiet)',
        student: 'quietly',
        answer: 'quietly',
        analysis: '副词修饰动词 stand，准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q44', section: 'en-s2', title: 'V 第 44 题（词形转换）',
        status: 'wrong', badge: '错误（II+V 卷面合记 -3）',
        trainerQuestionId: 'en-u45-q11',
        prompt: 'The small hand-made gift has many special ________ to me. (mean)',
        student: 'meaning',
        answer: 'meanings',
        analysis: '前面有 many，可数名词 meaning 须用复数 meanings。',
        errorNote: '忽略量词 many，漏加复数 -s。',
        tip: '看到 many / some / all 必查复数 -s！'
      },
      {
        id: 'en_q45', section: 'en-s2', title: 'V 第 45 题（词形转换｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'It was an ________ experience to stay with my grandparents in the countryside. (forget)',
        student: 'unforgettable',
        answer: 'unforgettable',
        analysis: '双写 t 加前缀 un- 与后缀 -able，满分实力！',
        errorNote: '', tip: ''
      },

      /* ========== en-s3: Grammar Choice III (10 items) ========== */
      {
        id: 'en_q26', section: 'en-s3', title: 'III 第 26 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'We all know that it is good for ________.',
        options: ['A. we', 'B. our', 'C. us'],
        student: '选 C',
        answer: 'C (us)',
        analysis: '介词 for 后接人称代词宾格 us。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q27', section: 'en-s3', title: 'III 第 27 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'I always feel much ________ after exercising.',
        options: ['A. good', 'B. better', 'C. best'],
        student: '选 B',
        answer: 'B (better)',
        analysis: 'much 修饰形容词比较级 better。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q28', section: 'en-s3', title: 'III 第 28 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Exercising also makes me ________.',
        options: ['A. relaxs', 'B. relaxed', 'C. relaxing'],
        student: '选 B',
        answer: 'B (relaxed)',
        analysis: 'make sb. + adj.，修饰人感到放松用 relaxed。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q29', section: 'en-s3', title: 'III 第 29 题（语法单选｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q06',
        prompt: 'I always spend ________ hour a day exercising.',
        options: ['A. a', 'B. an', 'C. the'],
        student: '错选 A (a)',
        answer: 'B (an)',
        analysis: 'hour 的 h 不发音，以元音音素开头，须用 an。',
        errorNote: '只看字母没看发音。',
        tip: 'an hour / an honest boy 记牢！'
      },
      {
        id: 'en_q30', section: 'en-s3', title: 'III 第 30 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Exercising can help me ________ friends.',
        options: ['A. make', 'B. making', 'C. to make'],
        student: '选 A',
        answer: 'A (make)',
        analysis: 'help sb. (to) do sth.，卷面判 A 正确（C 亦常见）。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q31', section: 'en-s3', title: 'III 第 31 题（语法单选｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q07',
        prompt: 'Whenever I move to a new city, I look for exercise classes ________ yoga and ball games to take.',
        options: ['A. like', 'B. as', 'C. for'],
        student: '错选 B (as)',
        answer: 'A (like)',
        analysis: '举例用 like（或 such as），as 单独意为“作为”。',
        errorNote: '混淆 as 与 such as。',
        tip: '单个词举例选 like！'
      },
      {
        id: 'en_q32', section: 'en-s3', title: 'III 第 32 题（语法单选｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q08',
        prompt: 'When we meet difficult problems ________ exercising, we can support each other!',
        options: ['A. before', 'B. during', 'C. after'],
        student: '错选 A (before)',
        answer: 'B (during)',
        analysis: '锻炼期间遇到困难互相支持，语义最顺畅。',
        errorNote: '未代入中文通读核对时间逻辑。',
        tip: 'during = 在……期间。'
      },
      {
        id: 'en_q33', section: 'en-s3', title: 'III 第 33 题（语法单选｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q09',
        prompt: 'But now I try different sports and ________ give up easily.',
        options: ['A. always', 'B. sometimes', 'C. never'],
        student: '错选 A (always)',
        answer: 'C (never)',
        analysis: '培养勇气后“从不轻易放弃”。',
        errorNote: '忽略 But now 转折态度。',
        tip: '看清褒贬语境再选频度副词！'
      },
      {
        id: 'en_q34', section: 'en-s3', title: 'III 第 34 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'I believe I ________ more and more brave in the future.',
        options: ['A. become', 'B. becomes', 'C. will become'],
        student: '选 C',
        answer: 'C (will become)',
        analysis: '看到 in the future 立刻判断一般将来时。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q35', section: 'en-s3', title: 'III 第 35 题（语法单选｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'It may not be easy, ________ I promise you will feel good after that.',
        options: ['A. but', 'B. and', 'C. so'],
        student: '选 A',
        answer: 'A (but)',
        analysis: '前后语义转折，判断准确！',
        errorNote: '', tip: ''
      },

      /* ========== en-s4: Box Fill IV (5 items) ========== */
      {
        id: 'en_q36', section: 'en-s4', title: 'IV 第 36 题（选词填空｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q10',
        prompt: 'Many animals have special ways to ________ their young.',
        options: ['A. remember', 'B. balance', 'C. take care of', 'D. be careful with', 'E. feeds', 'F. warnings'],
        student: '错选 B (balance)',
        answer: 'C (take care of)',
        analysis: 'ways to 后须接动词原形或动词短语，“照顾幼崽”。',
        errorNote: '选词前未判断词性。',
        tip: 'to 后接动词原形！'
      },
      {
        id: 'en_q37', section: 'en-s4', title: 'IV 第 37 题（选词填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'The mother bird stays with the babies, and ________ them until they are strong enough to fly.',
        options: ['A. remember', 'B. balance', 'C. take care of', 'D. be careful with', 'E. feeds', 'F. warnings'],
        student: '选 E',
        answer: 'E (feeds)',
        analysis: '与 stays 并列的三单动词 feeds，精准！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q38', section: 'en-s4', title: 'IV 第 38 题（选词填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'In the wild, animals also give ________ to each other.',
        options: ['A. remember', 'B. balance', 'C. take care of', 'D. be careful with', 'E. feeds', 'F. warnings'],
        student: '选 F',
        answer: 'F (warnings)',
        analysis: 'give 后接名词 warnings（警告）。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q39', section: 'en-s4', title: 'IV 第 39 题（选词填空｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q10',
        prompt: 'We should also ________ that animals play an important role in nature.',
        options: ['A. remember', 'B. balance', 'C. take care of', 'D. be careful with', 'E. feeds', 'F. warnings'],
        student: '错选 D (be careful with)',
        answer: 'A (remember)',
        analysis: '后接 that 宾语从句，须用及物动词 remember（记住）。',
        errorNote: '未关注后面 that 从句结构。',
        tip: 'should also + 动原 + that 从句 -> remember！'
      },
      {
        id: 'en_q40', section: 'en-s4', title: 'IV 第 40 题（选词填空｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q10',
        prompt: 'They help keep the ________ of the natural world.',
        options: ['A. remember', 'B. balance', 'C. take care of', 'D. be careful with', 'E. feeds', 'F. warnings'],
        student: '错选 A (remember)',
        answer: 'B (balance)',
        analysis: 'the ... of 中间须填名词 balance（自然界的平衡）。',
        errorNote: '未标出名词词性位置。',
        tip: 'the + 名词 + of 是黄金搭配！'
      },

      /* ========== en-s5: Rewrite VI (6 items) ========== */
      {
        id: 'en_q46', section: 'en-s5', title: 'VI 第 46 题（情景问答｜2 分）',
        status: 'correct', badge: '正确（+2 分）',
        prompt: 'Peter: Sounds interesting. ________?（询问野生动物生活的地方）',
        student: 'Where do wild animals live?',
        answer: 'Where do wild animals live?',
        analysis: '特殊疑问句语序与助动词 do 使用标准，满分！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q47', section: 'en-s5', title: 'VI 第 47 题（情景问答｜2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q12',
        prompt: 'Peter: ________ to them?（询问怎么啦）',
        student: 'Why do you worry',
        answer: 'What happened',
        analysis: '固定句型 What happened to them?（注意 happened 用过去式）。',
        errorNote: '未结合后文 to them? 审题。',
        tip: '___ to sb.? 问怎么啦秒填 What happened！'
      },
      {
        id: 'en_q48', section: 'en-s5', title: 'VI 第 48 题（情景问答｜2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q13',
        prompt: 'Peter: That\'s terrible. ________ in danger?（询问野生动物处于危险中的原因；答：Because people destroy their homes and hurt them.）',
        student: 'What make them in danger',
        answer: 'Why are they',
        analysis: '答句用 Because，问句须用 Why，且 be in danger 提前 are。',
        errorNote: '疑问词错误且主谓不一致。',
        tip: 'Because 配 Why，复数配 are！'
      },
      {
        id: 'en_q49', section: 'en-s5', title: 'VI 第 49 题（情景问答｜2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q14',
        prompt: 'Peter: ________?（询问我们能够如何帮助这些动物；答：We can plant more trees and stop killing them.）',
        student: 'What can we help them',
        answer: 'How can we help them?',
        analysis: '询问方式方法用 How，不用 What。',
        errorNote: '疑问词混淆。',
        tip: '“如何/怎样”一律用 How！'
      },
      {
        id: 'en_q50', section: 'en-s5', title: 'VI 第 50 题（情景问答｜2 分）',
        status: 'correct', badge: '正确（+2 分）',
        prompt: 'Peter: I want to help too. ________ join you?（询问能否一起参与帮忙）',
        student: 'Can I join you?',
        answer: 'Can I join you?',
        analysis: '礼貌请求句型非常地道，满分！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q51', section: 'en-s5', title: 'VI 第 51 题（连词成句｜2 分）',
        status: 'wrong', badge: '错误（-2 分）',
        trainerQuestionId: 'en-u45-q15',
        prompt: '连词成句：important, it, protect, to, wild, is, how, animals',
        student: 'It is how important to protect wild animals.',
        answer: 'How important it is to protect wild animals!',
        analysis: 'How 感叹句结构：How + adj. + 主语 + 谓语 (+ 其它)!',
        errorNote: '写成陈述语序，未倒装。',
        tip: '有形无名用 How，把 How important 放句首！'
      },

      /* ========== en-s6: Reading A Sports Day Matching (5 items) ========== */
      {
        id: 'en_q52', section: 'en-s6', title: 'VII.A 第 52 题（信息配对｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Liu Yang (boy) — I am very strong and like throwing heavy objects. I am in the opening ceremony performance, which finishes at 9:20. I need 10 minutes to change and walk to my event. I cannot go to the gym because I am afraid of heights. I prefer an individual event.',
        student: '选 C',
        answer: 'C (Shot-put, 10:00–10:30)',
        analysis: '投掷铅球、操场、个人赛、10:00 后开始，完全匹配！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q53', section: 'en-s6', title: 'VII.A 第 53 题（信息配对｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Zhao Xin (girl) — I am fast, but only for very short distances. I get tired after 60 metres. I have to help set up chairs for the afternoon session, so I must finish my event before 10:00. I enjoy team events, but I can only do morning events.',
        student: '选 A',
        answer: 'A (Women\'s 50 m sprint, 9:00–9:30)',
        analysis: '短距离（50 米 < 60 米）且 10:00 前完成，精准匹配！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q54', section: 'en-s6', title: 'VII.A 第 54 题（信息配对｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Wang Hao (boy) — I love climbing and I am not afraid of heights. I am free only between 9:00 and 9:40 because I need to leave at 9:45 for a family lunch. I hate running and throwing. I want an individual event.',
        student: '选 D',
        answer: 'D (Rock climbing, Gym, 9:00–9:30)',
        analysis: '攀岩、不怕高、9:00–9:30 个人项目，准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q55', section: 'en-s6', title: 'VII.A 第 55 题（信息配对｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Chen Mei (girl) — I have good endurance (耐力) and can run for a long time. I am free all morning except I have to help at 10:20, so I need to finish my event by 10:15. I prefer individual events. A longer running event would be best for me.',
        student: '选 B',
        answer: 'B (Women\'s 800 m run, 10:00–10:30)',
        analysis: '长跑耐力型个人项目，准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q56', section: 'en-s6', title: 'VII.A 第 56 题（信息配对｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Sun Li (girl) — I want to do a team event with my friends in the afternoon. We are fast runners and good at passing a baton. Running is our favourite. We have to clean the gym in the late morning, so we can only come after 12:00.',
        student: '选 F',
        answer: 'F (Women\'s 4×100 m relay, 13:30–14:00)',
        analysis: '接力赛（passing a baton）、下午时间段，VII.A 满分！',
        errorNote: '', tip: ''
      },

      /* ========== en-s7: Reading B Giant Pandas & Cloze C Olympics (11 items) ========== */
      {
        id: 'en_q57', section: 'en-s7', title: 'VII.B 第 57 题（阅读选择｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Young pandas enjoy playing ________.',
        options: ['A. in the water', 'B. in the trees', 'C. on the grass', 'D. on the rocks'],
        student: '选 B',
        answer: 'B (in the trees)',
        analysis: '直接定位原文 Young pandas love to play in the trees。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q58', section: 'en-s7', title: 'VII.B 第 58 题（阅读选择｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q16',
        prompt: 'Pandas usually live ________ according to the passage.',
        options: ['A. in large family groups', 'B. alone by themselves', 'C. only with their babies', 'D. with other baby pandas'],
        student: '错选 C (only with their babies)',
        answer: 'B (alone by themselves)',
        analysis: '原文小标题直接写明 They live alone.，故选 B。',
        errorNote: '未紧扣原文小标题定位。',
        tip: '找小标题能秒杀细节题！'
      },
      {
        id: 'en_q59', section: 'en-s7', title: 'VII.B 第 59 题（阅读选择｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Which of the following can be put back into the blank (before "Pandas spend 12 to 16 hours a day eating...")?',
        options: ['A. They sleep all day.', 'B. They drink a lot.', 'C. They eat a lot.', 'D. They run very fast.'],
        student: '选 C',
        answer: 'C (They eat a lot.)',
        analysis: '精准概括段落中心句！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q60', section: 'en-s7', title: 'VII.B 第 60 题（词义猜测｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q16',
        prompt: 'The underlined phrase "nature reserves" probably means ________.',
        options: ['A. parks where animals are kept in cages for people to visit', 'B. protected areas where animals can live safely in the wild', 'C. large hospitals where doctors make sick animals better', 'D. special zoos where only baby animals are taken care of'],
        student: '错选 C',
        answer: 'B (protected areas where animals can live safely in the wild)',
        analysis: '结合前后句 wild 与 protect 可知 nature reserves 指自然保护区。',
        errorNote: '猜词未看上下文线索。',
        tip: '词义猜测紧抓前后句线索词！'
      },
      {
        id: 'en_q61', section: 'en-s7', title: 'VII.B 第 61 题（主旨大意｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'The main purpose of this passage is to ________.',
        options: ['A. tell people the sizes of pandas', 'B. show the food pandas eat', 'C. describe how baby pandas learn to climb trees', 'D. share facts about pandas and ask people to protect them'],
        student: '选 D',
        answer: 'D',
        analysis: '准确把握全文“科普+呼吁保护”双层主旨！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q62', section: 'en-s7', title: 'VII.C 第 62 题（完形填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: '________ do sportsmen from all over the world get together? They meet to compete and make friends.',
        options: ['A. Why', 'B. What', 'C. Where', 'D. When'],
        student: '选 A',
        answer: 'A (Why)',
        analysis: '后文 to compete and make friends 表示目的，用 Why 提问。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q63', section: 'en-s7', title: 'VII.C 第 63 题（完形填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Now, hundreds of countries ________ the Games.',
        options: ['A. take away', 'B. take care of', 'C. take part in', 'D. take off'],
        student: '选 C',
        answer: 'C (take part in)',
        analysis: '固定短语 take part in = 参加比赛/活动，精准！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q64', section: 'en-s7', title: 'VII.C 第 64 题（完形填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Summer Games have many ________ sports such as swimming, running and basketball.',
        options: ['A. active', 'B. amazing', 'C. powerful', 'D. popular'],
        student: '选 D',
        answer: 'D (popular)',
        analysis: '游泳跑步篮球是最“受欢迎的”运动项目。',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q65', section: 'en-s7', title: 'VII.C 第 65 题（完形填空｜1 分）',
        status: 'wrong', badge: '错误（-1 分）',
        trainerQuestionId: 'en-u45-q17',
        prompt: 'Winning feels great, ________ it is not everything.',
        options: ['A. so', 'B. but', 'C. because', 'D. if'],
        student: '错选 A (so)',
        answer: 'B (but)',
        analysis: '前面“很棒”，后面“不是全部”，语义明显转折用 but。',
        errorNote: '混淆因果 so 与转折 but。',
        tip: '一正一负找转折词 but！'
      },
      {
        id: 'en_q66', section: 'en-s7', title: 'VII.C 第 66 题（完形填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Before the Games, sportsmen need to ________ hard for a long time.',
        options: ['A. practise', 'B. watch', 'C. cheer', 'D. join'],
        student: '选 A',
        answer: 'A (practise)',
        analysis: 'practise hard（刻苦训练），准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q67', section: 'en-s7', title: 'VII.C 第 67 题（完形填空｜1 分）',
        status: 'correct', badge: '正确（+1 分）',
        prompt: 'Sports can bring people from different countries together. That is one of the main ________ of the Olympics.',
        options: ['A. ideas', 'B. rules', 'C. purposes', 'D. pleasures'],
        student: '选 C',
        answer: 'C (purposes)',
        analysis: 'purposes（目的/宗旨），准确理解语境！',
        errorNote: '', tip: ''
      },

      /* ========== en-s8: Task Reading D & Writing VIII (7 items) ========== */
      {
        id: 'en_q68', section: 'en-s8', title: 'VII.D 第 68 题（任务型阅读｜2 分）',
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
        id: 'en_q69', section: 'en-s8', title: 'VII.D 第 69 题（任务型阅读｜2 分）',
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
        id: 'en_q70', section: 'en-s8', title: 'VII.D 第 70 题（一般疑问回答｜1 分）',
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
        id: 'en_q71', section: 'en-s8', title: 'VII.D 第 71 题（信息完整度｜2 分）',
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
        id: 'en_q72', section: 'en-s8', title: 'VII.D 第 72 题（任务型阅读｜2 分）',
        status: 'correct', badge: '正确（+2 分）',
        prompt: 'How did the ant save the pigeon when the pigeon was in danger?',
        student: 'He climbed up the boy\'s leg and gave him a hard bite.',
        answer: 'He climbed up the boy\'s leg and gave him a hard bite.',
        analysis: '长句定位精准、时态与拼写全对，特别棒！',
        errorNote: '', tip: ''
      },
      {
        id: 'en_q73', section: 'en-s8', title: 'VII.D 第 73 题（寓意提炼｜3 分）',
        status: 'partial', badge: '部分正确（得 1/3 分，-2 分）',
        trainerQuestionId: 'en-u45-q19',
        prompt: 'What does the underlined part "Every person is another\'s butter." at the end of the story try to tell us? (Write your answer in about 20 words.)',
        student: 'Every person, as people or animals, all is another\'s butter. We should help each other to make the world good.',
        answer: 'Even the smallest person can do the greatest help. / Helping others is helping ourselves.',
        analysis: '方向理解对了，但照抄 butter 不够地道凝练。',
        errorNote: '寓意题照搬比喻原词，句式啰嗦。',
        tip: '寓意题用自己的话凝练成 1 句励志英文！'
      },
      {
        id: 'en_q74', section: 'en-s8', title: 'VIII 第 74 题（书面表达 Swimming Club｜10 分）',
        status: 'partial', badge: '部分得分（6.5/10，-3.5 分）',
        trainerQuestionId: 'en-u45-q20',
        prompt: '假如你是李华，请从四个体育社团（Basketball Club / 3-Player Football Club / Swimming Club / Freestyle Rope Skipping Club）中选一个写申请信（至少 60 词，含意愿、优势与社团表现）。',
        student: '选择 Swimming Club，三要点齐全且会用 If..., I will...；存在 8 处拼写/大小写错（Hellow/goold/swin/relle/thaks/alot/Li hua/friday）与 be+实义动词冲突。',
        answer: 'Hello, Swimming Club! I am Li Hua. I really want to join your club. I learned to swim when I was six years old, so I am good at swimming now. I am free every Friday afternoon. If I join the club, I will practise swimming hard and keep myself strong. I will also listen to the teachers and never swim alone. Thank you very much!',
        analysis: '框架和表达意愿很赞！扣分主要是基础拼写与动词冲突（I was really want / I was good at swim）。',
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
