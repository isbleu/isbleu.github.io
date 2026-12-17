(function () {
  'use strict';
  if (!window.MistakeLab) return;

  var tags = [
    {
      id: 'read-careless',
      name: '审题漏词与漏问',
      shortName: '审题漏词',
      color: '#E11D48',
      description: '漏看限定词（如“第二次”“输了3场”“无法察觉时”“错误的一项”）、串题或漏答第二问。',
      tip: '动笔前先用笔圈出“限定词 + 设问数①② + 分值配点数”。'
    },
    {
      id: 'calc-slip',
      name: '口算粗心与未验算',
      shortName: '口算未验',
      color: '#F59E0B',
      description: '会做但心算失误、读法当成解、算错倍数或做完未用 5 秒钟代回原题核对。',
      tip: '做完立刻花 5 秒把答案代回原方程、原诗句或原语境口算/默念复查。'
    },
    {
      id: 'concept-gap',
      name: '基础概念与辨析盲区',
      shortName: '概念盲区',
      color: '#7C3AED',
      description: '等式同乘漏乘常数、几何公理混淆、省略号作用误判、病句语序不当、文言一词多义与主语省略辨析不清。',
      tip: '重点对比易混概念，文言先用括号补主语、再把义项代入通读。'
    },
    {
      id: 'model-missing',
      name: '核心模型与答题框架缺失',
      shortName: '模型框架',
      color: '#2563EB',
      description: '数轴折点射线漏解、环形多次追及少算情形；语文环境描写、说明方法、标题对比等缺踩点模板。',
      tip: '遇到压轴或主观大题先调用对应方法卡，按①②③分点或分类讨论作答。'
    },
    {
      id: 'expression-habit',
      name: '书面表达与卷面规范',
      shortName: '表达规范',
      color: '#0D9488',
      description: '口语词汇替代书面术语、照抄比喻句未提炼心理词、负号间距过紧或题旁大面积涂改。',
      tip: '主观题先打 3~5 字腹稿再落笔；口语词升级为“精神寄托、自信释然、平淡直白”等书面语。'
    }
  ];

  tags.forEach(function (t) {
    window.MistakeLab.registerErrorTag(t);
  });
})();
