/**
 * 新试卷包标准模板（可直接复制并修改为新文件，例如：data/packs/math/2026_g6s1_math_ex5.js）
 * 完成后在项目目录运行：python tools/sync_manifest.py
 * 即可自动注册到系统中；或者直接在网页「打印与扩展中心」粘贴/导入 .json 版本！
 */
(function () {
  'use strict';
  if (!window.MistakeLab) return;

  window.MistakeLab.registerPack({
    id: 'template_pack_demo',          // 唯一英文编号，如 2026_g6s1_math_ex5
    subject: 'math',                   // 学科ID：math | chinese | english | geography | 自定义
    title: '试卷标题（例如：2026学年六年级第一学期数学练习五）',
    examDate: '2026-12-20',            // 考试或练习日期
    scoreSummary: '85 / 100',          // 卷面得分概览
    highlights: [
      '先写1条值得肯定的优点，增强信心'
    ],
    habitReminders: [
      '写1条本卷反映出的书写或审题习惯提醒'
    ],
    questions: [
      {
        id: 'demo-q01',                // 全局唯一题号ID
        kind: 'original',              // 'original'（原卷错题）或 'variant'（举一反三变式题）
        parentId: null,                // 若为 variant，这里填对应原题的 id
        sourceNo: '第 1 题',
        topic: '考点名称',
        questionType: 'choice',        // 'choice'（选择）| 'fill'（填空）| 'subjective'（解答/阅读主观）
        difficulty: 1,                 // 1基础 | 2中档 | 3压轴
        scoreLost: '扣3分',
        errorTags: ['read-careless'],  // read-careless | calc-slip | concept-gap | model-missing | expression-habit
        methodCardIds: ['mc-all-circle'],
        stem: '这里写完整题干，数学公式请用 $...$ 包裹，例如 $\\frac{1}{2}x + 3 = 5$。',
        passage: '',                   // 可选：语文阅读材料原文节选
        options: [
          { key: 'A', text: '选项A', feedback: '为什么选A对或错' },
          { key: 'B', text: '选项B', feedback: '为什么选B对或错' },
          { key: 'C', text: '选项C', feedback: '为什么选C对或错' },
          { key: 'D', text: '选项D', feedback: '为什么选D对或错' }
        ],
        acceptedAnswers: ['A'],        // choice 填 ['A']；fill 可填多个等价写法如 ['0', 'x=0']
        rubric: [],                    // subjective 题填红笔踩点清单数组：['① ...', '② ...']
        studentWrong: '当时错选 B',
        diagnosis: '精准错因诊断。',
        hints: [
          '提示1（审题圈画）：...',
          '提示2（思路模型）：...'
        ],
        solution: '分步标准解析。',
        takeaway: '一句话防错口诀。',
        image: null,                   // 如有配图，放在 assets/images/ 下并写 'assets/images/xxx.png'
        imageCaption: ''
      }
    ]
  });
})();
