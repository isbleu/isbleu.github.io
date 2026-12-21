(function () {
  'use strict';
  if (!window.MistakeLab) return;

  var subjects = [
    {
      id: 'math',
      name: '数学',
      icon: '📐',
      color: '#2563EB',
      status: 'active',
      description: '沪教版（五·四学制）六年级上册：一次式、一元一次方程、线段与射线、数轴动点与思维拓展'
    },
    {
      id: 'chinese',
      name: '语文',
      icon: '📖',
      color: '#D97706',
      status: 'active',
      description: '沪教版六年级语文：古诗文默写、病句标点、文言比较阅读、说明文与记叙文踩点答题'
    },
    {
      id: 'english',
      name: '英语',
      icon: '🔤',
      color: '#059669',
      status: 'active',
      description: '沪教版（五·四学制）六年级上册：音标拼写、词性转换、情景问答与感叹句、阅读理解与书面表达'
    },
    {
      id: 'geography',
      name: '地理',
      icon: '🌍',
      color: '#7C3AED',
      status: 'planned',
      description: '预留扩展插槽：放入新试卷包后将自动激活（经纬网、地形图与气候单元错题）'
    }
  ];

  subjects.forEach(function (s) {
    window.MistakeLab.registerSubject(s);
  });
})();
