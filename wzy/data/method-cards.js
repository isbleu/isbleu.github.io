(function () {
  'use strict';
  if (!window.MistakeLab) return;

  var cards = [
    {
      id: 'mc-all-circle',
      subject: 'all',
      title: '动笔前“三圈审题法”',
      subtitle: '跨学科通用 · 抢回保底分',
      badge: '通用必背',
      relatedTags: ['read-careless'],
      steps: [
        '第一圈【圈限定词】：遇到“第二次”“输了3场”“不一定成立”“错误的一项”“无法察觉时”“两文都”，立刻画圈标重。',
        '第二圈【标设问数】：看到“并”“和”“分别”，在题干旁顺手标上①②，交卷前逐一打钩防漏问。',
        '第三圈【看分值配点】：2 分题答 1~2 点；3~4 分主观题至少拆出 2~3 个采分点，先列 3~5 字腹稿再落笔。'
      ],
      example: '数学第 26(2) 问圈出“第二次”就不会停在 t=4；语文第 18 题标出①开导 + ②调整建议，就不会整段都在抄鼓励话。',
      warning: '宁可花 5 秒圈画题干，也不要写完一整段才发现答偏或漏问。'
    },
    {
      id: 'mc-all-verify',
      subject: 'all',
      title: '5 秒逆向复查法',
      subtitle: '跨学科通用 · 消灭低级失误',
      badge: '通用必背',
      relatedTags: ['calc-slip', 'expression-habit'],
      steps: [
        '数学解方程/求参后：把求出的数值代回原方程或系数括号口算一次（如 $3+(-3)=0$）。',
        '数学多解题后：验证每个解是否满足“射线方向”“停止时间”等边界条件。',
        '语文默写与基础后：默念上下句核对诗题作者（注意同卷前面/后面题干是否出现线索），写完主客观题检查书写间距与涂改。'
      ],
      example: '语文第 2 题默写《春日》却误写了《送元二使安西》的诗句，而第 4 题试卷上就印着“客舍青青柳色新”！复查 5 秒就能挽回 2 分。',
      warning: '交卷前最后 3 分钟，只查“带参数代入、诗题对应、有没有漏写单位和负号”。'
    },
    {
      id: 'mc-math-eq',
      subject: 'math',
      title: '等式性质“每一项都照顾”法则',
      subtitle: '数学 · 一次式与方程变形',
      badge: '数学基础卡',
      relatedTags: ['concept-gap', 'calc-slip'],
      steps: [
        '等式两边同乘或同除一个数/字母时，必须用括号把两边“整体”括起来再逐项分配，重点盯住**没有字母的常数项**。',
        '去括号遇到负号：连同括号前的数字和负号一起乘入每一项，负负得正、正负得负。',
        '求一次方程参数：同时检查两件事——①高次项系数 $=0$；②一次项系数 $\\neq 0$。'
      ],
      example: '由 $3a=2b+5$ 两边同乘 $c$，右边是 $(2b+5)c=2bc+5c$，漏乘常数 $5$ 就会错选成 $2bc+5$。',
      warning: '同除字母时还要留意该字母能否为 $0$（除非题干说明非零或只问“不一定成立”）。'
    },
    {
      id: 'mc-math-fold',
      subject: 'math',
      title: '数轴折叠与射线分类讨论卡',
      subtitle: '数学 · 几何初步与分类讨论',
      badge: '数学压轴卡',
      relatedTags: ['model-missing', 'concept-gap'],
      steps: [
        '看到“以点 $C$ 为折点，点 $A$ 与点 $A\'$ 重合”：直接套用**中点公式** $C=\\frac{A+A\'}{2}$（或对称距离 $C-A=A\'-C$）。',
        '看到“到点 $B$ 的距离为 $d$”：不要只算左边 $B-d$，立刻写出两个候选位置 $B-d$ 和 $B+d$。',
        '看到“落在射线 $CB$ 上”：射线 $CB$ 从 $C$ 出发、经过 $B$ 并向 $B$ 的另一侧**无限延伸**！把两个候选 $A\'$ 和对应折点 $C$ 代回检验方向是否一致。'
      ],
      example: 'A(-12)、B(10)，$A\'$ 到 $B$ 距离 4 且在射线 $CB$ 上：$A\'=6$ 得 $C=-3$（$-3 < 6$ 符合）；$A\'=14$ 得 $C=1$（$1 < 10 < 14$ 也符合），共两解！',
      warning: '区分“线段 $CB$”（只能落在 $C、B$ 之间）与“射线 $CB$”（可越过 $B$ 继续向右无限延伸）。'
    },
    {
      id: 'mc-math-chase',
      subject: 'math',
      title: '环形/正方形多次追及模型卡',
      subtitle: '数学 · 动点行程压轴',
      badge: '数学压轴卡',
      relatedTags: ['model-missing', 'read-careless'],
      steps: [
        '先求三要素：**周长 $L$**、**初始追及距离 $D_0$**（慢者在前快者在后的路径长）、**速度差 $\\Delta v = v_{\\text{快}}-v_{\\text{慢}}$**。',
        '写出第 $k$ 次相遇的追及路程差：$D_k = D_0 + (k-1)L$，相遇时刻 $t_k = \\frac{D_k}{\\Delta v}$。',
        '若问“沿路径相距 $d$ 米”（且 $d < \\frac{L}{2}$）：每次相遇**前**（未追上差 $d$）和相遇**后**（超过 $d$）各出现 1 次，对应路程差 $D_k - d$ 和 $D_k + d$。',
        '最后用“停止条件”剪枝：若在第 $m$ 次相遇时停止，则第 $m$ 次相遇**之后**的 $D_m + d$ 必须舍去！'
      ],
      example: '正方形周长 48，初始距 12，速度差 2。第 1、2、3 次相遇路程差为 12、60、108；第 3 次相遇即停，故相距 3 米共有 $12\\pm3$、$60\\pm3$、$108-3$ 共 5 个时刻。',
      warning: '务必分清“第 $k$ 次相遇”与“第 $k$ 次相距 $d$ 米”，并检查 $t$ 是否超出停止时间。'
    },
    {
      id: 'mc-math-pattern',
      subject: 'math',
      title: '幻方定和与图形递推规律卡',
      subtitle: '数学 · 附加思维拓展',
      badge: '思维拓展卡',
      relatedTags: ['model-missing'],
      steps: [
        '【图形递推】：写出前 4 项数量，先算相邻两项的“净增量”（新增数 $-$ 消失数），再套 $a_n = a_1 + (n-1)\\times$ 净增量。',
        '【三阶幻方】：先把 9 个数相加 $\\div 3$ 算出**幻和 $S$**；正中心必填 9 个数的中位数（即 $\\frac{S}{3}$），再找已有 2 个数的行/列/对角线逐一填空。',
        '【多图形等和】：若几个相同结构互不共用顶点，直接用**总和 $\\div$ 图形个数**求出每个图形的定和，再用未知数之和匹配剩余数字并注意**对称多解**！'
      ],
      example: '12 个数总和 $-6$ 分给 3 个不共顶点的正方形，每块顶点和 $=-2$；内正方形求得 $x+y=-3$，剩余 $-12$ 与 $9$ 可互换位置，故 $ax+by$ 有两解。',
      warning: '若变量 $x$ 与 $y$ 在图形中处于完全对称位置且未限制顺序，一定要分情况讨论全部取值。'
    },
    {
      id: 'mc-cn-env',
      subject: 'chinese',
      title: '记叙文“环境描写四维模板”',
      subtitle: '语文 · 现代文阅读必考',
      badge: '语文采分卡',
      relatedTags: ['model-missing', 'expression-habit'],
      steps: [
        '①【交代背景】：点明故事发生的时间、地点或季节（如早春清晨、校园放学后）。',
        '②【渲染氛围】：概括景物特点，渲染出……的氛围（如清新、生机勃勃、宁静或紧张压抑）。',
        '③【烘托心情】：反推人物此刻的心境（切忌脱离本段瞎猜后文情绪！）。',
        '④【推动/象征】：为下文……情节做铺垫，或象征人物……的成长与希望。'
      ],
      example: '《少年仰起他的脸》开头“早春草木萌发、满眼新绿”：①交代早春时间；②渲染清新蓬勃的生机氛围；③烘托海川渐渐明亮、充满希望的心境；④象征少年走出自卑、迎接成长。',
      warning: '写景句的心情烘托一定先看**景物本身的感情色彩**（暖色/新绿通常对应希望、释然，而非紧张）。'
    },
    {
      id: 'mc-cn-title',
      subject: 'chinese',
      title: '记叙文“标题替换对比三步法”',
      subtitle: '语文 · 现代文阅读必考',
      badge: '语文采分卡',
      relatedTags: ['model-missing', 'expression-habit'],
      steps: [
        '①【明确表态】：通常写“不认同”。',
        '②【双侧评改题】：先客观肯定新标题的作用（如“只是贯穿全文的线索”），再指出它的短板（“比较平淡直白，未能体现人物的变化与文章主旨”）。',
        '③【夸赞原标题】：点出原标题好在哪里（运用了……描写/动作神态/一语双关，生动形象地刻画了人物从……到……的转变，直接揭示主旨）。'
      ],
      example: '《留言本》只是串联情节的线索，改为它较平淡；而原标题《少年仰起他的脸》用神态动作生动展现海川从自卑低头到自信昂扬的成长蜕变，点明主旨。',
      warning: '不能只说“与文章不太相符”或“太直白了”，必须把新旧两个标题放在一起做对比！'
    },
    {
      id: 'mc-cn-explan',
      subject: 'chinese',
      title: '说明文“中心句挂钩法”',
      subtitle: '语文 · 说明文阅读必考',
      badge: '语文采分卡',
      relatedTags: ['model-missing', 'read-careless'],
      steps: [
        '找方法：精准识别列数字、作比较、举例子、打比方（不要漏写其中任何一种复合方法）。',
        '配效果词：列数字＝准确具体；作比较＝突出强调；举例子＝真实具体；打比方＝生动形象。',
        '挂中心句：立刻向画线句**前后各扫两句话**，90% 的标准答案得分点就是紧挨着的那句中心句！',
        '补段首设问句：通读本段及相邻段落，先圈出全部高频核心关键词（如“先天因素”+“后天文化认知”），再组织覆盖面准确的问句。'
      ],
      example: '第 17 题“60% 亚裔与四分之一犹太裔对比”，后面紧跟着“这就是文化影响的结果”，作用必须落到“突出强调了文化环境对人格倾向的影响”。',
      warning: '看清分数表达：四分之一（25%）和 60% 不能顺嘴算成“多四倍”，直接照原文事实表述最安全。'
    },
    {
      id: 'mc-cn-classical',
      subject: 'chinese',
      title: '文言文“补主语 + 代入通读法”',
      subtitle: '语文 · 文言比较与基础辨析',
      badge: '语文采分卡',
      relatedTags: ['concept-gap', 'read-careless'],
      steps: [
        '一词多义选择：把字典给出的几个义项**逐个塞回原句**默读一遍，只要语意不通或词性不合立刻排除。',
        '长短句翻译：遇到逗号隔开的连续短句（如“父母恐其成疾，禁之不能止”），先用铅笔在逗号后括号补出隐含主语，判断主语是否切换。',
        '比较阅读判断：选项说“两文都……”时，必须回【甲】【乙】两篇原文分别找对应证据，只要有一篇没有，直接判错！',
        '基础速查：省略号区分“引文省略（只留部分引用）”“说话断续”“列举省略”“语意未尽”；病句优先扫“语序不当（如改正并找出）”。'
      ],
      example: '“父母恐其成疾，禁之不能止”中主语承前都是“父母”，应译为“父母禁止他，却无法制止（他）”，而不是把后半句主语硬改成“他”。',
      warning: '不要被“学习永无止境”这类正确的大道理迷惑，必须回到两篇短文里一一核对是否真写了这个道理。'
    },
    {
      id: 'mc-math-algebra',
      subject: 'math',
      title: '初中代数式书写与化简“四大铁律”',
      subtitle: '数学 · 一次式与整式加减',
      badge: '数学基础卡',
      relatedTags: ['concept-gap', 'expression-habit', 'calc-slip'],
      steps: [
        '【铁律1 · 假分数系数】：字母（或括号整体）前面的分数系数**严禁写带分数**，必须化成假分数（如 $-7\\frac{1}{2}a$ 必须写成 $-\\frac{15}{2}a$）。',
        '【铁律2 · 约分最简】：去括号或拆项后（如 $\\frac{8x}{4}$、$\\frac{3}{3}$），必须把分子分母约分到最简整数或分数。',
        '【铁律3 · 通分留分母】：看到没有等号的“先化简，再求值”算式，**只能通分保留公分母**；只有**有等号的方程**才能两边同乘去分母！',
        '【铁律4 · 文字语言定主干】：代数式写成文字语言，先算的放前面，**最后一步运算**决定句子主干（如 $\\frac{1}{a+b}$ 读作“$a$ 与 $b$ 的和的倒数”或“$1$ 除以 $a$ 与 $b$ 的和”）。'
      ],
      example: '练习三第 24 题 $\\frac{4x+3}{2}-\\frac{9x-2}{3}+\\frac{5x-1}{4}$ 没有等号，必须通分成 $\\frac{6(4x+3)-4(9x-2)+3(5x-1)}{12}=\\frac{3x+23}{12}$，绝不能把分母 $12$ 扔掉！',
      warning: '每次做整式化简题，动笔前先用红笔或铅笔看一眼：题干里有没有“$=$”号？没有等号不许去分母！'
    },
    {
      id: 'mc-en-phonics',
      subject: 'english',
      title: '音节拆解与高频易错拼写卡',
      subtitle: '英语 · 听力填空 / 音标写词 / 词形转换',
      badge: '英语必背卡',
      relatedTags: ['concept-gap', 'expression-habit', 'calc-slip'],
      steps: [
        '【按音节拍手拼读】：长单词不要死记字母串，拆成音节读写——如 `car-rots`（双写 `rr`）、`col-lect`（双写 `ll`）、`de-li-cious`（`-cious` 读作“shus”）、`vol-ley-ball`（`ley` 别漏）。',
        '【盯住双写与字母组合】：`cookies`（单 `o` 加 `ck` + 复数 `ies`）、`against`（中间是 `ai`）、`second`（没有 `u`）、`really`（双写 `ll` + `y`）、`voice`（`-ice` 发 `/s/`）。',
        '【不规则变化与复数雷达】：听到/看到 `many / some / all` 先查可数名词复数 `-s`（如 `many special meanings`）；`hear` 的过去式是 `heard`，不是 `heared`！',
        '【元音音素判冠词】：填 `a/an` 看**发音**不看字母——`hour` 的 `h` 不发音，所以是 `an hour`！'
      ],
      example: '听力填空 I.D 错 7 空几乎都是“听懂了意思却写错字母”，每天花 5 分钟把这 10 个词按音节听写 1 遍，立刻抢回 7~10 分！',
      warning: '写完单词务必回读一遍句子主谓和时态：过去式写 `heard`，前面有 `many` 记得加 `-s`！'
    },
    {
      id: 'mc-en-sentence',
      subject: 'english',
      title: '情景疑问词与 How 感叹句倒装卡',
      subtitle: '英语 · 情景问答 / 连词成句 / 一般疑问回答',
      badge: '英语句型卡',
      relatedTags: ['model-missing', 'concept-gap'],
      steps: [
        '【情景问答疑问词秒选】：看到 `___ to them?`（怎么啦）用 `What happened`；问原因且后接 `in danger` 用 `Why are they`；问“如何帮助”用方式词 `How can we help...`。',
        '【一般疑问句“问谁答谁”】：题干用 `Was the ant...?` 提问，回答必须用 `Yes, he was. / No, he wasn\'t.`，绝对不能串成 `did`！',
        '【`How` 感叹句倒装公式】：`How + adj./adv. + 主语 + 谓语!`（例如 `How important it is to protect wild animals!`），句末记得加感叹号。',
        '【对比 `What` 感叹句】：有形容词无名词用 `How`，形容词紧跟名词用 `What + (a/an) + adj. + 名词 + 主 + 谓!`。'
      ],
      example: 'Q51 原卷错写 `It is how important to protect wild animals.`（陈述语序）；正确倒装应把 `How important` 提前到句首！',
      warning: '动笔回答一般疑问句前，先用铅笔圈出问句的**第一个词**（`Was / Is / Can / Did`），保证前后助动词一致。'
    },
    {
      id: 'mc-en-reading-writing',
      subject: 'english',
      title: '任务型阅读定位 & 作文“一山不容二虎”卡',
      subtitle: '英语 · 阅读问答 / 书面表达自查',
      badge: '英语提分卡',
      relatedTags: ['read-careless', 'model-missing', 'expression-habit'],
      steps: [
        '【阅读问答三步定位法】：① 先圈疑问词（`What / Why / How / Was`）与主干动词；② 回到原文找到**完全对应那一句**（防串段）；③ 补全关键地点/目的词（如 `crying for help in the water`）。',
        '【寓意提炼句型】：遇到故事道理题（如 Q73），少照抄比喻原词 `butter`，直接套用 `Even the smallest person can do the greatest help.` 或 `Helping others is helping ourselves.`。',
        '【作文动词红线（一山不容二虎）】：`be` 动词（`am/is/are/was`）不能直接叠实义动词原形！错写 `I was really want to join` -> 正确 `I really want to join`。',
        '【交卷前 2 分钟作文三查】：① 查 `be` 动词冲突与时态（`was six years old / learned to swim`）；② 查专有名词与星期大写（`Li Hua`, `Friday`, `Hello`）；③ 查高频拼写（`good`, `swim`, `really`, `thanks a lot`）。'
      ],
      example: 'Q68 问蚂蚁找到了什么，原文第一句就是 `found a grain of corn`；先划定位词就能彻底避免串到后面的 `find a place to get out`！',
      warning: '写作中 `be good at` 后面接动词 `-ing`（`good at swimming`），绝不能写 `good at swim`！'
    },
    {
      id: 'mc-math-angle-geo',
      subject: 'math',
      title: '几何射线、叠角、方位角与规范说理卡',
      subtitle: '数学 · 线段与角 / 尺规作图 / 方位角',
      badge: '数学几何卡',
      relatedTags: ['concept-gap', 'model-missing', 'expression-habit'],
      steps: [
        '【三不混淆防坑】：① 放大镜只放大边长，**不改变角的大小**；② 题干没写“在直线 $AB$ 上”，第三点 $P$ 就在以 $A$ 为圆心的圆上，距离**无法确定**；③ 射线 $DE$ 端点在第一个字母 **$D$**，不是 $E$！',
        '【双直角叠角互补】：一副三角板直角顶点 $O$ 重合时，$\\angle AOD = 90^\\circ + 90^\\circ - \\angle COB = 180^\\circ - \\angle COB$，口诀“**双直角叠放，两角互补**”。',
        '【方位角先画十字线】：在中心点 $O$ 先画正北正南线，再看射线与**南北线**的夹角，格式固定为“**北/南 + 偏 + 东/西 + 度数**”。',
        '【尺规与推理规范】：作图题保留清晰圆弧交点字母并写结论“∴ 线段……即为所求作线段”；说明“成一直线”必须画出射线并完整写出 `∵ ... ∴ ∠BOD = 180°` 推理链！'
      ],
      example: '练习五第 21 题 $\\angle AOP = 72^\\circ$（以正东 $OA$ 为基准），先转到正北方向线算余角 $90^\\circ - 72^\\circ = 18^\\circ$，故答 **北偏东 $18^\\circ$**。',
      warning: '做模板构造角题（如“只用 $17^\\circ$ 模板画 $1^\\circ$”）必须先圈出“**只用**”二字，绝不能偷用 $45^\\circ/60^\\circ$ 三角板！'
    }
  ];

  cards.forEach(function (c) {
    window.MistakeLab.registerMethodCard(c);
  });
})();
