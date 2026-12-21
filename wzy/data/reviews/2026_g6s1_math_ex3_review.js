(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerReview({
    id: 'review_2026_g6s1_math_ex3',
    packId: '2026_g6s1_math_ex3',
    subject: 'math',
    title: '2026学年六年级第一学期数学练习三',
    subtitle: '完整解析与错题复盘',
    studentInfo: '六（8）班 王梓育（学号 1）',
    examDate: '2026-12-02',
    scoreDisplay: '57 / 100',
    scoreSub: '常规题得分（附加题 2 题未作答；12 天后练习四已提至 73 分）',
    note: '核心诊断：本卷 43 分扣分中，仅“字母前写带分数系数”（第 10、25(1) 题，扣 6 分）与“代数式化简求值乱去分母”（第 24 题，扣 7 分）两项低级规范误区就白白丢了 13 分！简答解方程（19~22 题）与第 23 题整式加减依然保持 100% 满分，说明计算硬实力非常稳。',
    kpis: [
      { label: '常规全对', value: '13 题', tone: 'green' },
      { label: '部分得分 / 扣分', value: '1 题', tone: 'amber' },
      { label: '完全错误', value: '11 题', tone: 'red' },
      { label: '附加题未作答', value: '2 题', tone: 'blue' }
    ],
    moduleBars: [
      { name: '一、选择题（1～5题）', scoreText: '9 / 15 分 (60.0%)', pct: 60.0, color: '#2563EB', detail: '扣6分：第2题一次式概念、第4题等式同除0陷阱' },
      { name: '二、填空题（6～18题）', scoreText: '15 / 39 分 (38.5%)', pct: 38.5, color: '#EA580C', detail: '扣24分：第7,8,9,10,11,12,14,18题（每题3分）' },
      { name: '三、简答解方程（19～22题）', scoreText: '16 / 16 分 (100.0%)', pct: 100.0, color: '#10B981', detail: '4 道方程全部满分，去分母与小数化整极稳！' },
      { name: '四、解答题（23～25题）', scoreText: '17 / 30 分 (56.7%)', pct: 56.7, color: '#DC2626', detail: '23题满分；24题丢分母(-7)；25(1)(3)各(-3)' }
    ],
    charts: [],
    extraCharts: [],
    sections: [
      { id: 'sec-choice', title: '一、选择题（第 1～5 题｜每题 3 分，共 15 分）', summary: '实得 9 分，错第 2、4 题（共 -6 分）' },
      { id: 'sec-fill', title: '二、填空题（第 6～18 题｜每题 3 分，共 39 分）', summary: '实得 15 分，错第 7、8、9、10、11、12、14、18 题（共 -24 分）' },
      { id: 'sec-eq', title: '三、简答题解方程（第 19～22 题｜每题 4 分，共 16 分）', summary: '实得 16 分（100% 满分！）' },
      { id: 'sec-word', title: '四、解答题（第 23～25 题｜共 30 分）', summary: '第 23 题全对；第 24 题扣 7 分；第 25 题第 (2) 问对、(1)(3) 问扣 6 分' },
      { id: 'sec-bonus', title: '五、附加题（第 1～2 题｜原卷未作答）', summary: '数轴绝对值距离之和最小值 + 三动点往返相遇模型' }
    ],
    items: [
      {
        id: 'e3_q1', section: 'sec-choice', title: '第 1 题（一元一次方程识别｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '下列方程是一元一次方程的为（ ）',
        options: ['A. $x+2y=1$', 'B. $x^2=4$', 'C. $\\frac{1}{x}=1$', 'D. $x=0$'],
        student: '选 D',
        answer: 'D',
        analysis: '只含 1 个未知数且最高次为 1 的整式方程，仅 $x=0$ 符合，正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q2', section: 'sec-choice', title: '第 2 题（一次式的识别｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q02',
        prompt: '在代数式 $\\frac{m+n}{2}$、$\\frac{2x^2y}{3}$、$\\frac{1}{x}$、$-5$、$a$ 中，一次式的个数是（ ）',
        options: ['A. 1 个', 'B. 2 个', 'C. 3 个', 'D. 4 个'],
        student: '选 C（3 个）',
        answer: 'B（2 个）',
        analysis: '仅 $\\frac{m+n}{2}=\\frac{1}{2}m+\\frac{1}{2}n$ 和 $a$ 是一次式；$\\frac{2x^2y}{3}$ 是 3 次式，$\\frac{1}{x}$ 不是整式，$-5$ 是 0 次常数。',
        errorNote: '一次式概念把关不严，多计入了常数 $-5$ 或高次项。',
        tip: '常数不算一次式，分母含字母非整式！'
      },
      {
        id: 'e3_q3', section: 'sec-choice', title: '第 3 题（解方程去分母｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '在解方程 $\\frac{2x-2}{3}-\\frac{3x-5}{2}=2$ 时，去分母正确的是（ ）',
        options: [
          'A. $2(2x-2)-3(3x-5)=2$',
          'B. $(2x-2)-(3x-5)=2$',
          'C. $2(2x-2)-3(3x-5)=12$',
          'D. $2(2x-2)-(3x-5)=12$'
        ],
        student: '选 C（$2(2x-2)-3(3x-5)=12$）',
        answer: 'C',
        analysis: '常数项 $2$ 正确乘 $6$ 得 $12$，括号完整，正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q4', section: 'sec-choice', title: '第 4 题（等式性质与零陷阱｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q04',
        prompt: '下列说法中，错误的是（ ）',
        options: [
          'A. 若 $a=b$，则 $a+2=b+2$',
          'B. 若 $a=b$，则 $-\\frac{a}{3}=-\\frac{b}{3}$',
          'C. 若 $ac=bc$，则 $a=b$',
          'D. 若 $a=b$，则 $ac=bc$'
        ],
        student: '选 B',
        answer: 'C',
        analysis: '当 $c=0$ 时，$ac=bc$ 恒为 $0=0$，推不出 $a=b$；B 项除以非零数 $-3$ 一定成立。',
        errorNote: '忽略了等式两边同除以字母 $c$ 必须限定 $c\\neq 0$。',
        tip: '同乘任意数皆可，同除必查“能不能为 0”！'
      },
      {
        id: 'e3_q5', section: 'sec-choice', title: '第 5 题（特值巧解对称方程｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '关于 $x$ 的一元一次方程 $\\frac{2020-x}{2019}+\\frac{x-2022}{2021}=\\frac{2024-x}{2023}+\\frac{x-2026}{2025}$ 的解是（ ）',
        options: ['A. $x=0$', 'B. $x=1$', 'C. $x=-1$', 'D. 不存在'],
        student: '选 B（$x=1$）',
        answer: 'B',
        analysis: '代入 $x=1$ 得左右两边均为 $1+(-1)=0$，解题敏锐！',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q6', section: 'sec-fill', title: '第 6 题（列代数式｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '用代数式表示“$x$ 与 $y$ 的平方的差”是 ________。',
        student: '$x-y^2$',
        answer: '$x-y^2$',
        analysis: '准确区分“$x$ 与 $y$ 的平方的差”即 $x-y^2$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q7', section: 'sec-fill', title: '第 7 题（代数式转文字语言｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q07',
        prompt: '代数式 $\\frac{1}{a+b}$ 用文字语言表示为 ________。',
        student: 'a加b分之一',
        answer: '$1$ 除以 $a$ 与 $b$ 的和（或 $a$ 与 $b$ 的和的倒数）',
        analysis: '应先算括号内的 $a$ 与 $b$ 的和，再求倒数（或用 1 除以该和），不能直接照念分数。',
        errorNote: '使用了口头念法而非数学规范文字语言。',
        tip: '代数式文字描述：从里往外读，最后一步运算放句尾！'
      },
      {
        id: 'e3_q8', section: 'sec-fill', title: '第 8 题（一次式的项与常数项｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q08',
        prompt: '一次式 $\\frac{x-2y+3}{3}$ 中的一次项是 ________，常数项是 ________。',
        student: '$-\\frac{x}{3}$、$-\\frac{2y}{3}$；常数项填 $-\\frac{1}{3}$、$-\\frac{1}{3}$',
        answer: '一次项是 $\\frac{1}{3}x$、$-\\frac{2}{3}y$；常数项是 $1$',
        analysis: '$\\frac{x-2y+3}{3}=\\frac{1}{3}x-\\frac{2}{3}y+\\frac{3}{3}=\\frac{1}{3}x-\\frac{2}{3}y+1$。',
        errorNote: '看错正负号且未把 $\\frac{3}{3}$ 约分写成 $1$。',
        tip: '拆分多项式逐项除以分母，看清正负号并约简！'
      },
      {
        id: 'e3_q9', section: 'sec-fill', title: '第 9 题（去括号约分最简｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q09',
        prompt: '去括号：$y-8\\left(\\frac{x}{4}-\\frac{5}{2}\\right)=$ ________。',
        student: '$y-\\frac{8x}{4}+\\frac{40}{2}$',
        answer: '$y-2x+20$',
        analysis: '分配率正确，但需将 $\\frac{8x}{4}$ 约分为 $2x$、$\\frac{40}{2}$ 约分为 $20$。',
        errorNote: '未化简到最简形式就交卷。',
        tip: '结果分数只要能约分，就必须约到底！'
      },
      {
        id: 'e3_q10', section: 'sec-fill', title: '第 10 题（合并同类项假分数规范｜3 分）',
        status: 'wrong', badge: '错误（-3 分｜写带分数）',
        trainerQuestionId: 'math-ex3-q10',
        prompt: '合并同类项：$-7a+b-\\frac{1}{2}a+\\frac{2}{3}b=$ ________。',
        student: '$-7\\frac{1}{2}a+1\\frac{2}{3}b$',
        answer: '$-\\frac{15}{2}a+\\frac{5}{3}b$',
        analysis: '计算无误，初中代数书写规范要求字母前系数必须写成假分数。',
        errorNote: '字母前写了带分数系数被扣分。',
        tip: '铁律：字母前绝不写带分数，一律化假分数！'
      },
      {
        id: 'e3_q11', section: 'sec-fill', title: '第 11 题（一元一次方程双约束定参｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q11',
        prompt: '若 $(m+3)x^{|m|-2}+1=0$ 是一元一次方程，则 $m$ 的值为 ________。',
        student: '$-4$',
        answer: '$3$',
        analysis: '由 $|m|-2=1 \\Rightarrow m=\\pm 3$；再由一次项系数 $m+3\\neq 0$ 舍去 $-3$，故 $m=3$。',
        errorNote: '算错 $|m|-2=1$ 且未检验一次项系数不为 0。',
        tip: '先解指数=1，再验证系数≠0！'
      },
      {
        id: 'e3_q12', section: 'sec-fill', title: '第 12 题（等式性质 vs 合并同类项｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q12',
        prompt: '阅读下框中解方程的过程，四个步骤中，不是依据等式性质变形的是 ________（填序号）：\n$\\frac{x}{2}=\\frac{x}{5}-\\frac{3}{10} \\xrightarrow{\\text{①去分母}} 5x=2x-3 \\xrightarrow{\\text{②移项}} 5x-2x=-3 \\xrightarrow{\\text{③合并同类项}} 3x=-3 \\xrightarrow{\\text{④系数化为1}} x=-1$',
        student: '①',
        answer: '③',
        analysis: '①②④均为等式两边同时操作；③合并同类项仅在左边使用乘法分配律，不依赖等式性质。',
        errorNote: '混淆等式性质与乘法分配律。',
        tip: '等号右边不动、单边化简的（去括号、合并同类项）都不是等式性质！'
      },
      {
        id: 'e3_q13', section: 'sec-fill', title: '第 13 题（同解方程求参数｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '方程 $5(a-1)x=x-2a$ 与 $2(x-2)=5-3x$ 解相同，求 $a$。',
        student: '$\\frac{54}{55}$',
        answer: '$\\frac{54}{55}$',
        analysis: '先求 $x=\\frac{9}{5}$ 再代入求解得 $\\frac{54}{55}$，分数运算非常扎实！',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q14', section: 'sec-fill', title: '第 14 题（两位数的代数表示｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q14',
        prompt: '一个两位数，个位数字是 $a$，十位数字比个位数字小 $2$，用 $a$ 表示为 ________。',
        student: '$10a+a+2$',
        answer: '$11a-20$',
        analysis: '十位数字为 $a-2$，故两位数 $=10(a-2)+a=11a-20$。',
        errorNote: '把“小 2”看成 $+2$ 且未把十位整体乘以 10。',
        tip: '多位数务必按 $10\\times(\\text{十位})+\\text{个位}$ 加括号展开！'
      },
      {
        id: 'e3_q15', section: 'sec-fill', title: '第 15 题（《孙子算经》乘车列方程｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '今有若干人乘车，若每 3 人共乘一辆车，恰好剩 2 辆车；若每 2 人共乘一辆车，剩 9 人无车可乘。问有多少人，多少辆车？设今有 $x$ 人乘车，则可列出方程为 ________。',
        student: '$\\frac{x}{3}+2=\\frac{x-9}{2}$',
        answer: '$\\frac{x}{3}+2=\\frac{x-9}{2}$',
        analysis: '以车辆总数为等量关系列式准确。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q16', section: 'sec-fill', title: '第 16 题（新定义运算｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '对于非零有理数 $a、b$，规定 $a\\star b=ab-(b+1)$，若 $3\\star(x-1)=5$，则 $x=$ ________。',
        student: '$4$',
        answer: '$4$',
        analysis: '代入展开得 $2x=8 \\Rightarrow x=4$，一次正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q17', section: 'sec-fill', title: '第 17 题（整体代入求值｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '若关于 $x$ 的方程 $2x+a-2b=0$ 的解是 $x=-1$，则代数式 $3-a+2b$ 的值为 ________。',
        student: '$1$',
        answer: '$1$',
        analysis: '求得 $a-2b=2$ 后整体代入得 $3-2=1$，正确。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q18', section: 'sec-fill', title: '第 18 题（裂项相消解方程｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex3-q18',
        prompt: '解方程：$\\frac{x}{3}+\\frac{x}{15}+\\frac{x}{35}+\\cdots+\\frac{x}{2023\\times 2025}=1$，则 $x=$ ________。',
        student: '$2$',
        answer: '$\\frac{2025}{1012}$',
        image: 'assets/images/ex3_q18_telescoping.png',
        analysis: '提出 $\\frac{x}{2}$ 裂项相消后保留首项 $1$ 与尾项 $-\\frac{1}{2025}$：$\\frac{x}{2}\\cdot\\frac{2024}{2025}=1 \\Rightarrow x=\\frac{2025}{1012}$。',
        errorNote: '拆项意识正确，但抵消时漏掉了尾项 $-\\frac{1}{2025}$，误算成 $\\frac{x}{2}=1$。',
        tip: '裂项相消必留头（正）和尾（负），画图一看便知！'
      },
      {
        id: 'e3_q19', section: 'sec-eq', title: '第 19 题（解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '$7(-x+3)=25-3(x-1)$',
        student: '$x=-\\frac{7}{4}$',
        answer: '$x=-\\frac{7}{4}$',
        analysis: '去括号与移项全部正确，满分。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q20', section: 'sec-eq', title: '第 20 题（解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '$\\frac{2y-1}{3}=1-\\frac{y+1}{4}$',
        student: '$y=\\frac{13}{11}$',
        answer: '$y=\\frac{13}{11}$',
        analysis: '同乘 12 去分母、常数项 1 变 12 无遗漏，满分。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q21', section: 'sec-eq', title: '第 21 题（解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '$7(x+3)+4=24-3(x+3)$',
        student: '$x=-1$',
        answer: '$x=-1$',
        analysis: '展开计算全对（也可把 $(x+3)$ 看成整体直接移项得 $10(x+3)=20$ 秒算）。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q22', section: 'sec-eq', title: '第 22 题（解方程｜4 分）',
        status: 'correct', badge: '正确（+4 分）',
        prompt: '$\\frac{0.1x-0.2}{0.02}-\\frac{x+1}{5}=3$',
        student: '$x=5$',
        answer: '$x=5$',
        analysis: '分子分母同乘 100 化整后再去分母求解，过程极其工整，满分。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q23', section: 'sec-word', title: '第 23 题（整式加减与求值｜满分）',
        status: 'correct', badge: '正确（满分）',
        prompt: '已知 $A=3a-2b+1$，$B=3b+2a-3$，(1) 求 $A-3B$；(2) 若 $A+B+2C=0$，求 $C$。',
        student: '(1) $-3a-11b+10$；(2) $1-2.5a-\\frac{b}{2}$',
        answer: '(1) $-3a-11b+10$；(2) $-\\frac{5}{2}a-\\frac{1}{2}b+1$',
        analysis: '两问计算全部正确；建议第 (2) 问把小数系数 $2.5$ 也统一写成分数 $-\\frac{5}{2}$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e3_q24', section: 'sec-word', title: '第 24 题（分式型整式化简求值｜扣 7 分）',
        status: 'wrong', badge: '错误（-7 分｜丢分母）',
        trainerQuestionId: 'math-ex3-q24',
        prompt: '先化简，再求值：$\\frac{4x+3}{2}-\\frac{9x-2}{3}+\\frac{5x-1}{4}$，其中 $x=-3$。',
        student: '$24x+18-36x+8+15x-3=3x+23$，代入得 $14$（写“原方程的值是 14”）',
        answer: '$\\frac{3x+23}{12}$（当 $x=-3$ 时，原式 $=\\frac{7}{6}$）',
        analysis: '代数式没有等号，只能通分保留公分母 $12$：$\\frac{6(4x+3)-4(9x-2)+3(5x-1)}{12}=\\frac{3x+23}{12}$，代入 $x=-3$ 得 $\\frac{14}{12}=\\frac{7}{6}$。',
        errorNote: '把没有等号的代数式化简当成了解方程去分母，直接把分母 12 乘丢了。',
        tip: '动笔前先看有没有等号：有等号才能去分母，无等号只能通分保分母！'
      },
      {
        id: 'e3_q25', section: 'sec-word', title: '第 25 题（整体思想专题｜部分正确，扣 6 分）',
        status: 'partial', badge: '部分正确（(2)对，(1)(3)各扣 3 分）',
        trainerQuestionId: 'math-ex3-q25-1',
        prompt: '(1) 合并 $5(p+q)^3-11(p+q)^3+\\frac{1}{2}(p+q)^3$；(2) $4x^2+\\frac{1}{3}y^2=-2$，求 $8-12x^2-y^2$；(3) $x-4z=5, z-3y=-1, 4y+w=11$，求 $x-3z-11y-2w$。',
        student: '(1) $-5\\frac{1}{2}(p+q)^3$（扣 3 分）；(2) $14$（对）；(3) $5+1-22=-16$（扣 3 分）',
        answer: '(1) $-\\frac{11}{2}(p+q)^3$；(2) $14$；(3) $-18$',
        analysis: '(1) 系数必须写假分数 $-\\frac{11}{2}$；(2) 整体乘 3 变号求解全对；(3) 拆出 $(x-4z)+(z-3y)-2(4y+w)=5+(-1)-22=-18$。',
        errorNote: '(1) 写了带分数系数；(3) 拆式正确但代入 $z-3y=-1$ 时漏掉负号算成 $+1$。',
        tip: '系数写假分数，负数代入必加括号！'
      },
      {
        id: 'e3_b1', section: 'sec-bonus', title: '附加题 1（绝对值距离与最小值）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex3-b01',
        prompt: '(1) 数轴上 $A(x), B(1)$ 距离式子与距离为 2 时的 $x$；(2) $|x-1|+|x+3|$ 的最小值及 $x$ 取值范围。',
        student: '（原卷未作答）',
        answer: '(1) $|x-1|$；$3$ 或 $-1$；(2) 最小值 $4$，取值范围 $-3\\le x\\le 1$',
        image: 'assets/images/ex3_bonus_abs_chase.png',
        analysis: '$|x-1|+|x+3|$ 表示 $x$ 到 $1$ 和 $-3$ 的距离之和，当 $x$ 落在这两点之间（$-3\\le x\\le 1$）时取得最小值 $1-(-3)=4$。',
        errorNote: '',
        tip: '绝对值相加求最小：零点之间取最小，值为大数减小数！'
      },
      {
        id: 'e3_b2', section: 'sec-bonus', title: '附加题 2（三动点往返相遇）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex3-b02',
        prompt: '$A(6)$ 速 $1$ 向左，$B(-5)$ 速 $2$ 向右，$C$ 速 $3$ 在 $A、B$ 间往返，三点同停时相遇点为？',
        student: '（原卷未作答）',
        answer: '$\\frac{7}{3}$',
        image: 'assets/images/ex3_bonus_abs_chase.png',
        analysis: '三点同一点相遇即 $A$ 与 $B$ 相遇：$t=\\frac{6-(-5)}{1+2}=\\frac{11}{3}$ 秒，相遇点 $6-1\\times\\frac{11}{3}=\\frac{7}{3}$。',
        errorNote: '',
        tip: '忽略中间往返点 $C$，直接求两端点 $A、B$ 相遇时间与坐标！'
      }
    ],
    trainingPlan: [
      {
        week: '第一铁律：消灭 13 分“书写与概念红线失误”',
        items: [
          { id: 'e3_p1', text: '背熟《代数式书写与化简四大铁律》卡片：系数写假分数、结果约到最简' },
          { id: 'e3_p2', text: '专练 2 道“有等号解方程 vs 无等号通分化简求值”对比题，绝不再丢分母' }
        ]
      },
      {
        week: '第二铁律：夯实概念细节与负数检验',
        items: [
          { id: 'e3_p3', text: '熟记一次式判定、等式同除防 0、合并同类项是乘法分配律、多位数加括号' },
          { id: 'e3_p4', text: '重刷第 18 题裂项相消图解，做到“首项留正、尾项留负”' }
        ]
      },
      {
        week: '第三铁律：攻克两道数轴压轴模型',
        items: [
          { id: 'e3_p5', text: '独立完成附加题 1（绝对值区间最小值）与附加题 2（三动点相遇）及配套变式' }
        ]
      }
    ]
  });
})();
