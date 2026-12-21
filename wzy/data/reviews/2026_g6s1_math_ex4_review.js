(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerReview({
    id: 'review_2026_g6s1_math_ex4',
    packId: '2026_g6s1_math_ex4',
    subject: 'math',
    title: '2026学年六年级第一学期数学练习四',
    subtitle: '完整解析与错题复盘',
    studentInfo: '六（8）班 王梓育（学号 1）',
    examDate: '2026-12-14',
    scoreDisplay: '73 / 100',
    scoreSub: '常规题得分（附加题 2 题未作答）',
    note: '核心结论：这份 73 分含金量远高于分数本身！第 19~22 题解方程与第 23~25 题常规应用题全部满分；27 分扣分中约 12 分属于审题粗心与口算失误白白丢失，只要堵住粗心漏洞并补齐“数轴分类讨论”和“环形追及”两个模型，完全具备冲刺 88~95 分的实力。',
    kpis: [
      { label: '常规全对', value: '19 题', tone: 'green' },
      { label: '部分得分 / 扣分', value: '1 题', tone: 'amber' },
      { label: '完全错误', value: '6 题', tone: 'red' },
      { label: '附加题未作答', value: '2 题', tone: 'blue' }
    ],
    moduleBars: [
      { name: '一、选择题（1～5题）', scoreText: '12 / 15 分 (80.0%)', pct: 80.0, color: '#2563EB', detail: '扣3分：第3题等式性质漏乘常数项' },
      { name: '二、填空题（6～18题）', scoreText: '24 / 39 分 (61.5%)', pct: 61.5, color: '#EA580C', detail: '扣15分：第6、9、16、17、18题各-3' },
      { name: '三、解方程（19～22题）', scoreText: '16 / 16 分 (100.0%)', pct: 100.0, color: '#10B981', detail: '全部一次算对，负号去括号无失误！' },
      { name: '四、应用题（23～26题）', scoreText: '21 / 30 分 (70.0%)', pct: 70.0, color: '#DC2626', detail: '23~25满分；第26(2)-4分、第26(3)-5分' }
    ],
    charts: [],
    extraCharts: [],
    sections: [
      { id: 'sec-choice', title: '一、选择题（第 1～5 题｜每题 3 分，共 15 分）', summary: '实得 12 分，错第 3 题（-3 分）' },
      { id: 'sec-fill', title: '二、填空题（第 6～18 题｜每题 3 分，共 39 分）', summary: '实得 24 分，错第 6、9、16、17、18 题（共 -15 分）' },
      { id: 'sec-eq', title: '三、解方程（第 19～22 题｜每题 4 分，共 16 分）', summary: '实得 16 分（满分！第 21 题移项步数可进一步精简）' },
      { id: 'sec-word', title: '四、列方程解应用题（第 23～26 题｜共 30 分）', summary: '23～25 题全对（21 分）；第 26 题第 (1) 问对，(2)(3) 问共扣 9 分' },
      { id: 'sec-bonus', title: '五、附加题（第 1～2 题｜原卷未作答）', summary: '思维拓展：图形递推、三阶幻方与多正方形顶点等和' }
    ],
    items: [
      {
        id: 'm_q1', section: 'sec-choice', title: '第 1 题（一次式的判定｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '在代数式 $-3b$、$2-\\frac{1}{4}y$、$\\frac{x-y}{7}$、$\\frac{1}{x}$、$-8$、$xy+1$ 中，一次式有（ ）',
        options: ['A. 2 个', 'B. 3 个', 'C. 4 个', 'D. 5 个'],
        student: '选 B（3 个）',
        answer: 'B',
        analysis: '一次式指只含字母的一次项和常数项的整式。$-3b$、$2-\\frac{1}{4}y$、$\\frac{x-y}{7}=\\frac{1}{7}x-\\frac{1}{7}y$ 均为一次式；$\\frac{1}{x}$ 分母含字母不是整式；$-8$ 是常数（0 次）；$xy+1$ 中 $xy$ 是 2 次项。共 3 个。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q2', section: 'sec-choice', title: '第 2 题（点、线段、射线的几何位置｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '如右图（从左到右依次为点 $A$、$B$、$O$），下列句子中正确的是（ ）',
        options: [
          'A. 点 $A$ 在线段 $BO$ 上',
          'B. 点 $A$ 在射线 $BO$ 上',
          'C. 点 $A$ 在线段 $BO$ 的延长线上',
          'D. 点 $A$ 在线段 $BO$ 的反向延长线上'
        ],
        student: '选 D',
        answer: 'D',
        analysis: '线段 $BO$ 从 $O$ 向 $B$ 延伸并超出 $B$ 的部分是线段 $BO$ 的反向延长线，点 $A$ 在 $B$ 左侧，因此点 $A$ 在线段 $BO$ 的反向延长线上，D 正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q3', section: 'sec-choice', title: '第 3 题（等式的基本性质｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex4-q03',
        prompt: '已知等式 $3a-2b=5$，则下列等式中不一定成立的是（ ）',
        options: ['A. $3a-5=2b$', 'B. $3a+1=2b+6$', 'C. $3ac=2bc+5$', 'D. $a=\\frac{2}{3}b+\\frac{5}{3}$'],
        student: '原选 B（铅笔订正为 C）',
        answer: 'C',
        analysis: '由 $3a-2b=5$ 得 $3a=2b+5$。A、B、D 三项均符合等式性质一定成立；C 项在两边同时乘 $c$ 时应得 $3ac=2bc+5c$，选项写成 $3ac=2bc+5$ 漏乘了常数项 $5$（仅 $c=1$ 时成立）。',
        errorNote: '对等式两边同乘一个字母时必须“每一项都乘”的原则警惕不足，忽略了没有字母的常数项 5。',
        tip: '同乘同除时先打括号再分配，重点盯住没有字母的常数项！'
      },
      {
        id: 'm_q4', section: 'sec-choice', title: '第 4 题（解方程去分母｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '解方程 $\\frac{3x-1}{2}=1-\\frac{x+3}{3}$ 时，去分母正确的是（ ）',
        options: [
          'A. $2(3x-1)=1-3(x+3)$',
          'B. $3(3x-1)=1-2(x+3)$',
          'C. $2(3x-1)=6-3(x+3)$',
          'D. $3(3x-1)=6-2(x+3)$'
        ],
        student: '选 D',
        answer: 'D（$3(3x-1)=6-2(x+3)$）',
        analysis: '方程两边同乘最小公倍数 $6$，常数项 $1$ 正确乘 $6$ 变为 $6$，未漏乘，完全正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q5', section: 'sec-choice', title: '第 5 题（列代数式表示分组数量｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '如果 $m$ 个学生按 6 人一组分成若干组，其中有一组少 2 人，那么共有组数可表示为（ ）',
        options: [
          'A. $\\frac{m-2}{6}$',
          'B. $\\frac{m+2}{6}$',
          'C. $\\frac{m}{6}+2$',
          'D. $\\frac{m}{6}-2$'
        ],
        student: '选 B（$\\frac{m+2}{6}$）',
        answer: 'B',
        analysis: '有一组少 2 人，补上 2 人后总人数 $m+2$ 恰好每组 6 人无剩余，总组数为 $\\frac{m+2}{6}$。可用特值法 $m=10$ 验证。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q6', section: 'sec-fill', title: '第 6 题（简单一元一次方程求解｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex4-q06',
        prompt: '方程 $-x=x$ 的解为 ________。',
        student: '写“负x等于x”（铅笔订正为 $0$）',
        answer: '$x=0$（或 $0$）',
        analysis: '移项得 $-x-x=0 \\Rightarrow -2x=0 \\Rightarrow x=0$。',
        errorNote: '审题走神，直接将数学式子按中文口头读法写在了横线上，忘记要求写出未知数的具体解。',
        tip: '看到“的解为”，横线上只能写“未知数=具体数”（或该数值），写完花 2 秒代回原式检验。'
      },
      {
        id: 'm_q7', section: 'sec-fill', title: '第 7 题（一次式的项｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '一次式 $\\frac{5-2x}{5}$ 中，一次项是 ________。',
        student: '$-\\frac{2x}{5}$',
        answer: '$-\\frac{2}{5}x$（或 $-\\frac{2x}{5}$）',
        analysis: '拆成 $1-\\frac{2}{5}x$，准确保留了一次项前面的负号。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q8', section: 'sec-fill', title: '第 8 题（文字语言列方程｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '“$x$ 的相反数等于 $x$ 的 $3\\frac{1}{2}$ 倍减去 $-2$ 的差”，可得方程 ________。',
        student: '$-x=\\frac{7}{2}x+2$',
        answer: '$-x=\\frac{7}{2}x+2$',
        analysis: '准确把带分数化为 $\\frac{7}{2}$ 且把减去 $-2$ 化为 $+2$。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q9', section: 'sec-fill', title: '第 9 题（一元一次方程定义求参数｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex4-q09',
        prompt: '如果 $(3+n)x^3-2x+5=0$ 是关于 $x$ 的一元一次方程，那么 $n=$ ________。',
        student: '$-6$（铅笔订正为 $-3$）',
        answer: '$-3$',
        analysis: '一次项系数为 $-2\\neq 0$，令三次项系数 $3+n=0$，解得 $n=-3$。',
        errorNote: '知道要消去 $x^3$ 项，却在心算 $3+n=0$ 时写成了 $-6$，且未代回验证。',
        tip: '求完参数花 2 秒代回括号口算：$3+(-3)=0$，就能瞬间避免低级口算失误。'
      },
      {
        id: 'm_q10', section: 'sec-fill', title: '第 10 题（去括号变形｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '把方程 $-4(-x+5)=2x$，去括号可得 ________。',
        student: '$4x-20=2x$',
        answer: '$4x-20=2x$',
        analysis: '括号前负号分配展开正确，无变号失误。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q11', section: 'sec-fill', title: '第 11 题（方程的解反求参数｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '已知 $-1$ 是关于 $x$ 的方程 $k(x-3)=k+2x$ 的解，则 $k=$ ________。',
        student: '$\\frac{2}{5}$',
        answer: '$\\frac{2}{5}$',
        analysis: '代入 $x=-1$ 得 $-4k=k-2 \\Rightarrow -5k=-2 \\Rightarrow k=\\frac{2}{5}$，一次算对。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q12', section: 'sec-fill', title: '第 12 题（整体代入求代数式｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '如果 $4+2x-6y=0$，那么 $9-x+3y=$ ________。',
        student: '$11$',
        answer: '$11$',
        analysis: '由 $2x-6y=-4$ 两边除以 $-2$ 得 $-x+3y=2$，整体代入得 $9+2=11$，代数变形思维出色。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q13', section: 'sec-fill', title: '第 13 题（将错就错求原式｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '一个一次式减去 $\\frac{4}{3}x$，误抄成加号得 $3x+7$，正确结果是 ________。',
        student: '$\\frac{1}{3}x+7$',
        answer: '$\\frac{1}{3}x+7$',
        analysis: '先还原原式为 $\\frac{5}{3}x+7$，再减去 $\\frac{4}{3}x$ 得 $\\frac{1}{3}x+7$，逆向思维稳健。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q14', section: 'sec-fill', title: '第 14 题（表格法解方程｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '已知整式 $mx+3n$ 的值随 $x$ 的取值变化而变化，下表给出了 $x$ 取不同值时，整式 $mx+3n$ 对应的数值，则关于 $x$ 的方程 $mx=4-3n$ 的解是 ________。\n$x$: $-2, -1, 0, 1, 2, 3$ ｜ $mx+3n$: $8, 4, 0, -4, -8, -12$',
        student: '$-1$（卷面提示：负号写得过紧，外观接近被划掉的 1）',
        answer: '$x=-1$（或 $-1$）',
        analysis: '移项得 $mx+3n=4$，查表得 $x=-1$。卷面书写时注意把负号和数字拉开一点间距。',
        errorNote: '', tip: '写负数时负号与数字保持清晰间距，防止大考误判。'
      },
      {
        id: 'm_q15', section: 'sec-fill', title: '第 15 题（叠合法比较线段长短｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '移动线段 $AB$ 到线段 $CD$ 的位置，使点 $A$ 与点 $C$ 重合，线段 $AB$ 与线段 $CD$ 叠合，若点 $D$ 落在线段 $AB$ 上（$A$、$B$ 之间），则 $CD$ ____ $AB$（填“$>$”、“$<$”或“$=$”）。',
        student: '$<$',
        answer: '$<$',
        analysis: '端点 $D$ 落在 $A$、$B$ 之间，说明 $CD < AB$，准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q16', section: 'sec-fill', title: '第 16 题（直线公理｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex4-q16',
        prompt: '墙上钉牢一根木条，只需要 2 颗钉子，因为 ________。',
        student: '写“一条线段要有两个端点”（铅笔订正为“两点确定一条直线”）',
        answer: '两点确定一条直线',
        analysis: '把木条看作直线、2 颗钉子看作两个点，用 2 颗钉子固定唯一位置依据的是几何基本事实：两点确定一条直线。',
        errorNote: '将“线段有两个端点”的图形特征与“两点确定一条直线”的基本公理混淆。',
        tip: '固定位置＝两点确定一条直线；比路程近＝两点之间线段最短。'
      },
      {
        id: 'm_q17', section: 'sec-fill', title: '第 17 题（球赛积分列方程｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex4-q17',
        prompt: '某球赛的比赛记分方法为：胜一场得 3 分，平一场得 1 分，负一场得 0 分，一支球队一共进行了 9 场比赛，输了 3 场，得 16 分，设该球队胜了 $x$ 场，则可列方程 ________。',
        student: '$3x+(9-x)=16$（铅笔订正为 $3x+(9-3-x)=16$）',
        answer: '$3x+(9-3-x)=16$（或 $3x+(6-x)=16$）',
        analysis: '共 9 场且输了 3 场、胜 $x$ 场，则平局场次为 $9-3-x=6-x$ 场，故列方程 $3x+(9-3-x)=16$。',
        errorNote: '审题漏看“输了 3 场”，把平局场次错写成 $9-x$。',
        tip: '做应用填空先圈出“总场次、输场、未答”等限制条件，再逐类写出数量。'
      },
      {
        id: 'm_q18', section: 'sec-fill', title: '第 18 题（数轴折叠与射线分类讨论｜3 分）',
        status: 'wrong', badge: '错误（-3 分｜漏解）',
        trainerQuestionId: 'math-ex4-q18',
        prompt: '数轴上 $A(-12)$、$B(10)$，以点 $C$ 为折点向右对折，若点 $A$ 落在射线 $CB$ 上且到点 $B$ 距离为 4，则 $C$ 表示的数是 ________。',
        student: '仅填 $-3$（铅笔补了 $1$）',
        answer: '$-3$ 或 $1$',
        image: 'assets/images/q18_number_line_fold.png',
        analysis: '设落点为 $A\'$，到 $B(10)$ 距离为 4 有两处：\n① $A\'=10-4=6$ 时，$C=\\frac{-12+6}{2}=-3$；\n② $A\'=10+4=14$ 时，$C=\\frac{-12+14}{2}=1$（因射线 $CB$ 从 $C$ 向右过 $B$ 无限延伸，经过 $14$，满足题意）。',
        errorNote: '只考虑了落点 $A\'$ 在 $B$ 左侧（线段 $CB$ 上），忽略了“射线 $CB$”向点 $B$ 右侧无限延伸，导致漏解。',
        tip: '看到“距离为 d”先想 B±d 两点；看到“射线 CB”允许落点冲过 B 点向右，再套中点公式验证方向！'
      },
      {
        id: 'm_q19', section: 'sec-eq', title: '第 19 题（移项解一元一次方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '解方程：$5x-2=-x+7$',
        student: '完整解答得 $x=\\frac{3}{2}$',
        answer: '$x=\\frac{3}{2}$',
        analysis: '移项得 $5x+x=7+2 \\Rightarrow 6x=9 \\Rightarrow x=\\frac{3}{2}$，步骤规范、计算准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q20', section: 'sec-eq', title: '第 20 题（含负号去括号解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '解方程：$1-3(8-x)=-2(15-2x)$',
        student: '完整解答得 $x=7$',
        answer: '$x=7$',
        analysis: '去括号得 $1-24+3x=-30+4x \\Rightarrow -x=-7 \\Rightarrow x=7$，双侧负号分配完全正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q21', section: 'sec-eq', title: '第 21 题（去分母解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '解方程：$1-\\frac{2x-1}{3}=\\frac{x+1}{4}-x$',
        student: '完整解答得 $x=-13$（16-8x=-9x+3 后绕了两步移项）',
        answer: '$x=-13$',
        analysis: '两边同乘 12 得 $12-4(2x-1)=3(x+1)-12x \\Rightarrow 16-8x=-9x+3 \\Rightarrow -8x+9x=3-16 \\Rightarrow x=-13$。',
        errorNote: '', tip: '建议固定“未知数移左、常数移右”一步到位，减少来回倒腾。'
      },
      {
        id: 'm_q22', section: 'sec-eq', title: '第 22 题（小数分母化整解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '解方程：$\\frac{0.3x-0.1}{0.2}-\\frac{2x+9}{3}=-6$',
        student: '完整解答得 $x=-3$',
        answer: '$x=-3$',
        analysis: '分子分母同乘 10 化整为 $\\frac{3x-1}{2}-\\frac{2x+9}{3}=-6$，同乘 6 得 $3(3x-1)-2(2x+9)=-36 \\Rightarrow 5x=-15 \\Rightarrow x=-3$，全对。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q23', section: 'sec-word', title: '第 23 题（工程合作问题｜7 分）',
        status: 'correct', badge: '正确（+7 分）',
        prompt: '甲抄写 30 小时完成，乙抄写 20 小时完成，甲抄 3 小时后改由乙抄余下部分，乙还需多少小时？',
        student: '$\\frac{3}{30}+\\frac{x}{20}=1$，解得 $x=18$ 小时',
        answer: '18 小时',
        analysis: '等量关系清晰，列式与求解一步到位。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q24', section: 'sec-word', title: '第 24 题（销售打折满减问题｜7 分）',
        status: 'correct', badge: '正确（+7 分）',
        prompt: '某款眼镜八折优惠，优惠后满 200 元再减 20 元，实际售价 220 元/副，求原价。',
        student: '$\\frac{4}{5}x-20=220$，解得 $x=300$（提示：设元建议补全单位“元”）',
        answer: '300 元',
        analysis: '建模准确，计算正确（八折 240 元满足满 200 减 20 条件）。',
        errorNote: '', tip: '设未知数时写完整：“设这款眼镜的原价为 x 元”。'
      },
      {
        id: 'm_q25', section: 'sec-word', title: '第 25 题（《九章算术》配套问题｜7 分）',
        status: 'correct', badge: '正确（+7 分）',
        prompt: '工匠 44 人，每人每日做斗身 12 个或斗耳 20 个，1 斗身配 2 斗耳，问各安排多少人刚好配套？',
        student: '$\\frac{12x}{1}=\\frac{20(44-x)}{2}$，解得斗身 20 人、斗耳 24 人',
        answer: '安排 20 人做斗身，24 人做斗耳',
        analysis: '比例式列法非常规范，求解准确，满分。',
        errorNote: '', tip: ''
      },
      {
        id: 'm_q26', section: 'sec-word', title: '第 26 题（正方形道路动点与多次追及｜9 分）',
        status: 'partial', badge: '部分正确（(1)对，(2)(3)共扣 9 分）',
        trainerQuestionId: 'math-ex4-q26-3',
        prompt: '边长 12 米的正方形 $ABCD$，小明在 $A$（3 米/秒）、小杰在 $B$（1 米/秒）：(1) 相向第一次相遇 $t$；(2) 顺时针第二次相距 4 米 $t$；(3) 顺时针第三次相遇均停止前，相距 3 米的所有 $t$。',
        student: '(1) $t=3$ 秒（对）；(2) $t=4$ 秒（错，扣 4 分）；(3) $t=36$（铅笔写了 5 个方程思路但未算出，扣 5 分）',
        answer: '(1) $t=3$ 秒；(2) $t=8$ 秒；(3) $t=4.5$ 秒、$7.5$ 秒、$28.5$ 秒、$31.5$ 秒、$52.5$ 秒（共 5 个时刻）',
        image: 'assets/images/q26_square_chase.png',
        analysis: '(1) 相向相遇 $(3+1)t=12 \\Rightarrow t=3$ 秒。\n(2) 初始距 12，速度差 2：第 1 次相距 4 米为 $2t=12-4 \\Rightarrow t=4$；**第 2 次**相距 4 米是追上并超过 4 米，即 $2t=12+4=16 \\Rightarrow t=8$ 秒。\n(3) 周长 48 米，三次相遇路程差分别为 $12$、$12+48=60$、$12+96=108$（分别对应 $6$s、$30$s、$54$s 停止）。每次相遇前后 $\\pm 3$ 各一次（第 3 次相遇后停止，故舍去 $108+3$），解得 $2t=9, 15, 57, 63, 105$，即 $4.5, 7.5, 28.5, 31.5, 52.5$ 秒。',
        errorNote: '(2) 漏看“第二次”停在第一次相距；(3) 已有 5 种情形意识，但未熟练用 $D_k = 12 + (k-1)\\times 48$ 收口算出全部 5 个时刻。',
        tip: '环形多次追及公式：第 k 次相遇路程差 $= D_0 + (k-1)L$；每次相遇前后各做一次 $\\pm d$，用停止时刻剪去尾巴！'
      },
      {
        id: 'm_b1', section: 'sec-bonus', title: '附加题 1（图形剪拼找规律）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex4-b01',
        prompt: '第 1 个图 1 个正方形，每次将其中 1 个正方形剪开变成 4 个小正方形（1, 4, 7, 10…），第 2026 个图中共有正方形多少个？',
        student: '（原卷未作答）',
        answer: '$6076$',
        analysis: '每剪开 1 个正方形，原有 1 个消失、新增 4 个，净增加 $4-1=3$ 个。通项为 $1+3(n-1)=3n-2$，当 $n=2026$ 时，$3\\times 2026-2=6076$。',
        errorNote: '',
        tip: '规律题先算相邻两项的净增量，套入 $a_1 + (n-1)d$。'
      },
      {
        id: 'm_b2', section: 'sec-bonus', title: '附加题 2（幻方定和与正方形顶点等和拓展）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex4-b02',
        prompt: '(1) 1～9 三阶幻方；(2) 0～8 三阶幻方；(3) 将 $-12,-10,-8,-6,-4,-2,1,3,5,7,9,11$ 填入 3 个互不共用顶点的正方形，使每个正方形 4 顶点之和相等，求 $ax+by$。',
        student: '（原卷未作答）',
        answer: '(1) 4,9,2 / 3,5,7 / 8,1,6；(2) 5,0,7 / 6,4,2 / 1,8,3；(3) $111$ 或 $-120$',
        image: 'assets/images/bonus2_magic_and_squares.png',
        analysis: '(1) 1～9 总和 45，幻和 15；(2) 0～8 总和 36，幻和 12，中心 4；(3) 12 个数总和 $-6$，因 3 个正方形不共顶点，每块顶点和 $=-6\\div 3=-2$。求得 $a=-4$、$b=7$、$x+y=-3$。剩余两数为 $-12$ 与 $9$，分 $(x,y)=(-12,9)$ 与 $(9,-12)$ 两种情况，分别得 $ax+by=111$ 或 $-120$。',
        errorNote: '',
        tip: '多图形等和先算全集总和 ÷ 组数；遇对称未知数未定序，必须分类讨论两解！'
      }
    ],
    trainingPlan: [
      {
        week: '第一阶段：抢回“保底 12 分”——审题圈画与口算验算',
        items: [
          { id: 'm_p1', text: '选填应用题动笔先圈限制词：“第几次”、“输了 3 场”、“射线/线段”、“不一定成立”' },
          { id: 'm_p2', text: '解出方程或参数后，养成 5 秒代回原式口算验算习惯（防第 6、9 题失误）' },
          { id: 'm_p3', text: '规范书写：负号 $-1$ 拉开间距、移项一步到位、设元带单位' }
        ]
      },
      {
        week: '第二阶段：专项突破两大拉分压轴模型',
        items: [
          { id: 'm_p4', text: '数轴折叠与射线分类讨论：重刷第 18 题及 2 道变式，牢记 B±d 与中点公式' },
          { id: 'm_p5', text: '环形/正方形多次追及：独立重做第 26(2)(3) 问，吃透 $D_0+(k-1)L$ 与停止剪枝' }
        ]
      },
      {
        week: '第三阶段：几何公理与思维拓展验收',
        items: [
          { id: 'm_p6', text: '对比背诵“两点确定一条直线”与“两点之间线段最短”，第 16 题零失分' },
          { id: 'm_p7', text: '在闯关模式独立拿下附加题 1、2 及对应 3 道思维变式题' }
        ]
      }
    ]
  });
})();
