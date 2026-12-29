(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerReview({
    id: 'review_2026_g6s1_math_ex5',
    packId: '2026_g6s1_math_ex5',
    subject: 'math',
    title: '2026学年六年级第一学期数学练习五',
    subtitle: '完整解析与错题复盘（线段与角专题）',
    studentInfo: '六（8）班 王梓育（学号 1）',
    examDate: '2026-12-29',
    scoreDisplay: '72 / 100',
    scoreSub: '常规题得分（附加题 Q24、Q25 原卷未作答；练习三 57 -> 练习四 73 -> 练习五 72）',
    note: '核心诊断：填空题拿了 30/36 分（83.3%），Q18“巧点”一次性写全三解（9, 6, 12），度分秒计算与推理填空 Q19 全部满分！28 分失分集中在“方位角与作图规范（-10 分）”和“几何概念细节与射线方向（-9 分）”，只要补上这两块短板，数学就能从 72 分平台冲上 85+！',
    kpis: [
      { label: '常规全对', value: '15 题', tone: 'green' },
      { label: '部分扣分 (作图/说理)', value: '4 题', tone: 'amber' },
      { label: '概念/计算错误', value: '4 题', tone: 'red' },
      { label: '附加题未作答', value: '2 题', tone: 'blue' }
    ],
    moduleBars: [
      { name: '一、选择题（1～6题）', scoreText: '12 / 18 分 (66.7%)', pct: 66.7, color: '#F59E0B', detail: '扣6分：Q2 放大镜不改角、Q6 未说共线无法定' },
      { name: '二、填空题（7～18题）', scoreText: '30 / 36 分 (83.3%)', pct: 83.3, color: '#10B981', detail: '强项！Q18 巧点三解全对；仅错 Q10 射线DE、Q15 叠角' },
      { name: '三、简答题（19～23题）', scoreText: '30 / 46 分 (65.2%)', pct: 65.2, color: '#EF4444', detail: 'Q19 满分；Q20(-2)、Q21(-6)、Q22(-2)、Q23(-6)' }
    ],
    charts: [
      {
        src: 'assets/images/ex5_score_and_angles.png',
        caption: '图 1：数学练习五得分拆解与三连考趋势图（57 -> 73 -> 72）'
      }
    ],
    extraCharts: [
      {
        title: '数学练习五 · 四大几何与构造核心模型贴墙图解',
        src: 'assets/images/ex5_geometry_models.png',
        caption: '图 2：考前 3 分钟必看（Q6 圆周位置 / Q10 射线端点 / Q15 叠角 / Q21 方位角 / Q23 & 附加题）'
      }
    ],
    sections: [
      { id: 'e5-choice', title: '一、选择题（第 1～6 题｜每题 3 分，共 18 分）', summary: '实得 12 分，错第 2、6 题（共 -6 分）' },
      { id: 'e5-fill', title: '二、填空题（第 7～18 题｜每题 3 分，共 36 分）', summary: '实得 30 分（83.3%！），错第 10、15 题（共 -6 分）' },
      { id: 'e5-word', title: '三、简答题（第 19～23 题｜共 46 分）', summary: 'Q19 满分；Q20(-2)、Q21(-6)、Q22(-2)、Q23(-6)' },
      { id: 'e5-bonus', title: '四、附加题（第 24～25 题｜原卷未作答）', summary: '直线分平面递推规律 + 线段求和正整数枚举' }
    ],
    items: [
      /* 选择题 Q1-Q6 */
      {
        id: 'e5_q1', section: 'e5-choice', title: '第 1 题（点、线段与反向延长线｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '如图（从左到右依次为 $A、B、O$），下列句子中正确的是（ ）',
        options: ['A. 点 $A$ 在线段 $BO$ 上', 'B. 点 $A$ 在射线 $BO$ 上', 'C. 点 $A$ 在线段 $BO$ 的延长线上', 'D. 点 $A$ 在线段 $BO$ 的反向延长线上'],
        student: '选 D',
        answer: 'D',
        analysis: '线段 $BO$ 的反向延长线从 $B$ 向左延伸，点 $A$ 正好落在该方向上，连续两次做对！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q2', section: 'e5-choice', title: '第 2 题（放大镜看角｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex5-q02',
        prompt: '一个度数为 $20^\\circ$ 的角用能放大 $2$ 倍的放大镜看，则这个角的度数是（ ）',
        options: ['A. $10^\\circ$', 'B. $20^\\circ$', 'C. $40^\\circ$', 'D. 不能确定'],
        student: '错选 D',
        answer: 'B（$20^\\circ$）',
        analysis: '角的大小只与两边张开程度有关，放大镜只放大边长，不改变角的大小。',
        errorNote: '受生活直觉干扰，忽略了角度定义本质。',
        tip: '放大镜放大边长，角度永远不变！'
      },
      {
        id: 'e5_q3', section: 'e5-choice', title: '第 3 题（角平分线辨析｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '在 $\\angle AOB$ 的内部任取一点 $P$，作射线 $OP$，以下结论不一定成立的是（ ）',
        options: ['A. $\\angle AOP + \\angle BOP = \\angle AOB$', 'B. $\\angle AOP = \\angle BOP$', 'C. $\\angle AOB > \\angle BOP$', 'D. $\\angle AOB - \\angle AOP = \\angle BOP$'],
        student: '选 B',
        answer: 'B',
        analysis: '任取一点 $P$ 不一定在角平分线上，所以 $\\angle AOP = \\angle BOP$ 不一定成立。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q4', section: 'e5-choice', title: '第 4 题（同角的余角相等｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '若 $\\angle 1$ 与 $\\angle 2$ 互余，$\\angle 2$ 与 $\\angle 3$ 互余，$\\angle 1 = \\alpha$，则 $\\angle 3$ 是（ ）',
        options: ['A. $\\alpha$', 'B. $90^\\circ - \\alpha$', 'C. $180^\\circ - \\alpha$', 'D. $90^\\circ + \\alpha$'],
        student: '选 A',
        answer: 'A（$\\alpha$）',
        analysis: '同角的余角相等，直接得 $\\angle 3 = \\angle 1 = \\alpha$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q5', section: 'e5-choice', title: '第 5 题（余角与补角概念｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '下列说法中正确的是（ ）',
        options: ['A. 锐角小于它的余角', 'B. 钝角大于它的补角', 'C. 直角没有补角', 'D. 若 $\\angle A+\\angle B+\\angle C=180^\\circ$，则 $\\angle A、\\angle B、\\angle C$ 互补'],
        student: '选 B',
        answer: 'B',
        analysis: '钝角 $>90^\\circ$ 而补角为锐角 $<90^\\circ$，故 B 一定正确；互补仅指两个角。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q6', section: 'e5-choice', title: '第 6 题（线段长度与共线陷阱｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex5-q06',
        prompt: '如果线段 $AB = 11\\text{cm}$，线段 $PA = 4\\text{cm}$，那么线段 $BP$ 的长度为（ ）',
        options: ['A. $7\\text{cm}$', 'B. $15\\text{cm}$', 'C. $7\\text{cm}$ 或 $15\\text{cm}$', 'D. 无法确定'],
        student: '错选 C',
        answer: 'D（无法确定）',
        analysis: '题干未说明点 $P$ 在直线 $AB$ 上，点 $P$ 在以 $A$ 为圆心、半径 $4\\text{cm}$ 的圆上，$BP$ 在 $7\\sim 15\\text{cm}$ 之间均可。',
        errorNote: '审题默认三点共线。',
        tip: '没写“在直线上”，就选无法确定！'
      },

      /* 填空题 Q7-Q18 */
      {
        id: 'e5_q7', section: 'e5-fill', title: '第 7 题（两点之间线段最短｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '下列现象：①两钉固定木条；②弯曲公路改直缩短路程；③植树定两棵确定直线。可用“两点之间，线段最短”解释的是 ________。',
        student: '②',
        answer: '②',
        analysis: '成功区分“两点确定一条直线”与“两点之间线段最短”，练习四错题已彻底掌握！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q8', section: 'e5-fill', title: '第 8 题（线段长短比较｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '已知点 $O$ 在线段 $MN$ 的延长线上，那么 $MO$ ____ $MN$（填“$>$”、“$<$”或“$=$”）。',
        student: '$>$',
        answer: '$>$',
        analysis: '$MO = MN + NO > MN$，准确！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q9', section: 'e5-fill', title: '第 9 题（线段中点计算｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '点 $C、D$ 在线段 $AB$ 上，点 $C$ 为 $AB$ 中点，若 $AC = 5\\text{cm}$，$BD = 2\\text{cm}$，则 $CD =$ ________ $\\text{cm}$。',
        student: '$3$',
        answer: '$3$',
        analysis: '$CB = AC = 5$，故 $CD = 5 - 2 = 3\\text{cm}$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q10', section: 'e5-fill', title: '第 10 题（以射线 DE 为边的角｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex5-q10',
        prompt: '在 $\\triangle ABC$ 中，$D$ 在 $AB$ 上，$E$ 在 $AC$ 上，连接 $DE$。以射线 $DE$ 为边的角是 ________。',
        student: '错填 $\\angle ADE、\\angle DEC$',
        answer: '$\\angle ADE、\\angle BDE$',
        analysis: '射线 $DE$ 的端点是 $D$，角的顶点必须是 $D$；$\\angle DEC$ 的边是射线 $ED$。',
        errorNote: '把射线 $DE$ 和射线 $ED$ 看反方向。',
        tip: '射线首字母决定角顶点！'
      },
      {
        id: 'e5_q11', section: 'e5-fill', title: '第 11 题（平角与垂直求角｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '点 $O$ 是直线 $AB$ 上一点，$\\angle COD = 90^\\circ$，$\\angle BOD = 20^\\circ$，则 $\\angle AOC =$ ________。',
        student: '$110^\\circ$',
        answer: '$110^\\circ$',
        analysis: '$\\angle BOC = 70^\\circ$，故 $\\angle AOC = 180^\\circ - 70^\\circ = 110^\\circ$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q12', section: 'e5-fill', title: '第 12 题（双中点模型｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '点 $C$ 是线段 $AB$ 上一点，$M$ 是 $AC$ 中点，$N$ 是 $CB$ 中点，若 $MN = 12\\text{cm}$，则 $AB =$ ________ $\\text{cm}$。',
        student: '$24$',
        answer: '$24$',
        analysis: '$AB = 2MN = 24\\text{cm}$，双中点模型稳准快！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q13', section: 'e5-fill', title: '第 13 题（度分秒减法｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '计算：$108^\\circ 18\' - 54^\\circ 30\' =$ ________。',
        student: '$53^\\circ 48\'$',
        answer: '$53^\\circ 48\'$',
        analysis: '准确借 $1^\\circ = 60\'$ 变成 $107^\\circ 78\'$ 再相减，满分！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q14', section: 'e5-fill', title: '第 14 题（中点与差值｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '$O$ 是线段 $AB$ 中点，$P$ 是 $AO$ 上一点，若 $BP$ 比 $AP$ 长 $6\\text{cm}$，则 $OP =$ ________ $\\text{cm}$。',
        student: '$3$',
        answer: '$3$',
        analysis: '$BP - AP = 2OP = 6 \\Rightarrow OP = 3\\text{cm}$。',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q15', section: 'e5-fill', title: '第 15 题（双直角叠角｜3 分）',
        status: 'wrong', badge: '错误（-3 分）',
        trainerQuestionId: 'math-ex5-q15',
        prompt: '将一副三角板叠在一起，使直角顶点重合于 $O$，若 $\\angle COB = 34^\\circ$，则 $\\angle AOD$ 的度数是 ________。',
        student: '错填 $112^\\circ$',
        answer: '$146^\\circ$',
        analysis: '$\\angle AOD = 90^\\circ + 90^\\circ - 34^\\circ = 146^\\circ$。',
        errorNote: '叠角容斥关系及减法疏漏。',
        tip: '双直角叠放，两角互补！'
      },
      {
        id: 'e5_q16', section: 'e5-fill', title: '第 16 题（补角与余角方程｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '一个角的补角比这个角大 $30^\\circ$，这个角的余角度数是 ________。',
        student: '$15^\\circ$',
        answer: '$15^\\circ$',
        analysis: '设角为 $x$，$(180-x)-x=30 \\Rightarrow x=75^\\circ$，余角为 $15^\\circ$，完全正确！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q17', section: 'e5-fill', title: '第 17 题（钟面夹角｜3 分）',
        status: 'correct', badge: '正确（+3 分）',
        prompt: '上午九点半时，钟面上的时针和分针形成的角度数是 ________。',
        student: '$105^\\circ$',
        answer: '$105^\\circ$',
        analysis: '$9:30$ 时针指向 $9.5$ 格，与 $6$ 格相差 $3.5 \\times 30^\\circ = 105^\\circ$，很棒！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q18', section: 'e5-fill', title: '第 18 题（线段“巧点”压轴填空｜3 分）',
        status: 'correct', badge: '正确（+3 分｜全对三解！）',
        prompt: '点 $C$ 在线段 $AB$ 上，若 $AB、AC、BC$ 中有一条是另一条的 $2$ 倍，则称 $C$ 是“巧点”。若 $AB = 18\\text{cm}$，则 $AC =$ ________ $\\text{cm}$。',
        student: '$9, 6, 12$',
        answer: '$9, 6, 12$',
        analysis: '分类讨论非常完整（中点 $9$、左三等分 $6$、右三等分 $12$），本卷最高光题目！',
        errorNote: '', tip: ''
      },

      /* 简答题 Q19-Q23 */
      {
        id: 'e5_q19', section: 'e5-word', title: '第 19 题（推理填空求角｜满分）',
        status: 'correct', badge: '正确（满分）',
        prompt: '点 $A、O、B$ 共线，$\\angle AOC = 45^\\circ$，$\\angle AOC = 3\\angle COD$，$OE$ 平分 $\\angle BOD$，补全推理过程求 $\\angle COE$。',
        student: '$15^\\circ、60^\\circ、120^\\circ、60^\\circ、75^\\circ$',
        answer: '$75^\\circ$',
        analysis: '推理步骤清晰严谨，全空满分！',
        errorNote: '', tip: ''
      },
      {
        id: 'e5_q20', section: 'e5-word', title: '第 20 题（尺规作图截取和差｜扣 2 分）',
        status: 'partial', badge: '部分扣分（-2 分）',
        trainerQuestionId: 'math-ex5-q20',
        prompt: '在射线 $BM$ 上截取 $BA = 2BE$，在射线 $CN$ 上截取 $CD = CE - BE$（保留作图痕迹，写结论）。',
        student: '作图基本完成，但痕迹标注与结论规范性扣 2 分',
        answer: '留清圆弧痕迹 + 标字母 + 写“∴ 线段 BA、CD 即为所求作线段”',
        analysis: '注意保留清晰圆弧、标注交点字母，结论严格对齐题干字母顺序。',
        errorNote: '尺规作图规范细节不够严谨。',
        tip: '留弧痕、标字母、写结论！'
      },
      {
        id: 'e5_q21', section: 'e5-word', title: '第 21 题（互补角、角平分线与方位角｜扣 6 分）',
        status: 'partial', badge: '部分扣分（-6 分）',
        trainerQuestionId: 'math-ex5-q21',
        prompt: '点 $O$ 在直线 $AB$ 上，$\\angle AOC = \\angle BOD = 36^\\circ$。(1) 与 $\\angle AOC$ 互补的角；(2) 画 $\\angle AOD$ 角平分线 $OP$；(3) $OA、OB$ 为正东、正西，求 $OP$ 方位角。',
        student: '(1) 仅写 $\\angle BOC$；(2) 缺度数标注；(3) 错写“北南两方向”',
        answer: '(1) $\\angle BOC、\\angle DOA$；(2) $\\angle AOP = 72^\\circ$；(3) 北偏东 $18^\\circ$',
        analysis: '等角代换找第二个补角 $\\angle DOA$；$OP$ 与正北夹角 $= 90^\\circ - 72^\\circ = 18^\\circ$，即北偏东 $18^\\circ$。',
        errorNote: '漏写等角代换补角，方位角格式盲区。',
        tip: '先画南北十字线：北/南 + 偏 + 东/西 + 度数！'
      },
      {
        id: 'e5_q22', section: 'e5-word', title: '第 22 题（方程求角与共线说理｜扣 2 分）',
        status: 'partial', badge: '部分扣分（(1)满分，(2)扣 2 分）',
        trainerQuestionId: 'math-ex5-q22-2',
        prompt: '$A、O、C$ 共线，$OE$ 平分 $\\angle BOC$，$\\angle EOF=90^\\circ$，$\\angle AOB=(3x-50)^\\circ$，$\\angle EOC=(x-10)^\\circ$。(1) 求 $\\angle AOB$；(2) 画 $\\angle DOF=\\angle COF$，说明 $OD$ 与 $OB$ 是否成一直线。',
        student: '(1) $x=50, \\angle AOB=100^\\circ$（满分）；(2) 答“成”，漏画 $OD$ 且说理口语化',
        answer: '(1) $100^\\circ$；(2) 成一直线（$\\angle BOD = 80^\\circ + 100^\\circ = 180^\\circ$）',
        analysis: '先在图上画出射线 $OD$，再用 `∵… ∴…` 严密算出 $\\angle COF=50^\\circ \\Rightarrow \\angle COD=100^\\circ \\Rightarrow \\angle BOD=180^\\circ$。',
        errorNote: '漏画辅助射线，证明偏口语化。',
        tip: '先画图再写 `∵… ∴…` 凑满 $180^\\circ$！'
      },
      {
        id: 'e5_q23', section: 'e5-word', title: '第 23 题（三角板拼角与 17° 模板凑 1°｜扣 6 分）',
        status: 'partial', badge: '部分扣分（-6 分）',
        trainerQuestionId: 'math-ex5-q23',
        prompt: '(1) 除 $45^\\circ-30^\\circ$ 外画另外三种构成 $15^\\circ$ 的示意图；(2) 只用 $17^\\circ$ 模板和直尺画出 $1^\\circ$ 角。',
        student: '(1) 第 3 种未画完；(2) 误用了 $45^\\circ/60^\\circ$ 三角板',
        answer: '(1) $60^\\circ-45^\\circ$、$90^\\circ-45^\\circ-30^\\circ$、$180^\\circ-165^\\circ$；(2) $11\\times 17^\\circ-180^\\circ=7^\\circ \\Rightarrow 17^\\circ-2\\times 7^\\circ=3^\\circ \\Rightarrow 7^\\circ-2\\times 3^\\circ=1^\\circ$',
        analysis: '审题漏看“只用”，通过连续叠加超过 $180^\\circ$ 后辗转相减即可精准作出 $1^\\circ$。',
        errorNote: '漏看限定词“只用”，缺少辗转相减策略。',
        tip: '单模板凑 $1^\\circ$：叠加超 $180^\\circ$ 取余再辗转相减！'
      },

      /* 附加题 Q24-Q25 */
      {
        id: 'e5_b24', section: 'e5-bonus', title: '附加题 24（$n$ 条直线最多分平面）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex5-b24',
        prompt: '1 条直线最多分平面 2 部分，2 条 4 部分，3 条 7 部分…… $n$ 条直线最多分成 ________ 部分。',
        student: '（原卷未作答）',
        answer: '$\\frac{n^2+n+2}{2}$（即 $1+\\frac{n(n+1)}{2}$）',
        analysis: '第 $n$ 条直线最多与前 $n-1$ 条相交，新增 $n$ 个区域，累加即得结果。',
        errorNote: '', tip: '先写相邻增量，再套高斯求和！'
      },
      {
        id: 'e5_b25', section: 'e5-bonus', title: '附加题 25（所有线段之和与正整数枚举）',
        status: 'essay', badge: '原卷未作答（思维拓展）',
        trainerQuestionId: 'math-ex5-b25',
        prompt: '$C$ 在线段 $AB$ 上，$D$ 是 $CB$ 中点，图中所有线段长度之和为 $23$，$AC、CB$ 为正整数，求 $AC$。',
        student: '（原卷未作答）',
        answer: '$AC = 3$',
        analysis: '设 $AC=a, CD=DB=b$，则 6 条线段和 $= 3a+7b=23$，正整数枚举仅 $b=2, a=3$ 成立。',
        errorNote: '', tip: '设最小段求总和，再枚举正整数！'
      }
    ],
    trainingPlan: [
      {
        week: '第一周：堵死 9 分“几何概念与方向陷阱”',
        items: [
          { id: 'e5_p1', text: '背熟三不混淆：放大镜不改角、没说“在直线上”选无法确定、射线 $DE$ 端点在首字母 $D$' },
          { id: 'e5_p2', text: '专练 2 道“有共线 vs 无共线”对比题和双直角叠角互补心算' }
        ]
      },
      {
        week: '第二周：攻克 12 分“方位角与规范说理”',
        items: [
          { id: 'e5_p3', text: '画十字南北线练习北偏东/南偏西转换（如东偏北 $25^\\circ$ = 北偏东 $65^\\circ$）' },
          { id: 'e5_p4', text: '每道几何解答强制三步：先画辅助线与字母 -> 写清 `∵… ∴…` -> 结尾写标准答句' }
        ]
      },
      {
        week: '第三周：掌握单模板凑角与附加思维模型',
        items: [
          { id: 'e5_p5', text: '独立复写 $17^\\circ$ 模板凑 $1^\\circ$ 辗转相减步骤（$7^\\circ \\to 3^\\circ \\to 1^\\circ$）' },
          { id: 'e5_p6', text: '挑战附加题 24（$n$ 条直线分平面）与附加题 25（线段求和枚举）及配套变式' }
        ]
      }
    ]
  });
})();
