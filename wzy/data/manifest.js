(function () {
  'use strict';

  /**
   * 试卷包与历史复盘自动加载清单（由 tools/sync_manifest.py 自动扫描生成）
   * 以后新增学科、新试卷或历史复盘 .js 文件后，只需运行：python tools/sync_manifest.py
   */
  window.MistakeLabManifest = [
    'data/packs/chinese/2026_g6s1_cn_unit.js',
    'data/packs/english/2026_g6s1_en_u45.js',
    'data/packs/math/2026_g6s1_math_ex3.js',
    'data/packs/math/2026_g6s1_math_ex4.js',
    'data/packs/math/2026_g6s1_math_ex5.js'
  ];

  window.MistakeLabReviewManifest = [
    'data/reviews/2026_g6s1_cn_unit_review.js',
    'data/reviews/2026_g6s1_en_u45_review.js',
    'data/reviews/2026_g6s1_math_ex3_review.js',
    'data/reviews/2026_g6s1_math_ex4_review.js',
    'data/reviews/2026_g6s1_math_ex5_review.js'
  ];
})();
