(function (root) {
  'use strict';

  function getMathRender() {
    if (root && root.MathRender) return root.MathRender;
    if (typeof require === 'function') {
      try { return require('./math-render.js'); } catch (e) { /* ignore */ }
    }
    return {
      escapeHtml: function (s) { return String(s || ''); },
      renderText: function (s) { return String(s || ''); }
    };
  }

  function getRegistry() {
    if (root && root.MistakeLab) return root.MistakeLab;
    if (typeof require === 'function') {
      try { return require('./registry.js'); } catch (e) { /* ignore */ }
    }
    return null;
  }

  function sanitizeMubuText(str) {
    if (str === null || str === undefined) return '';
    var s = String(str).replace(/\r\n/g, '\n');
    // Remove any accidental markdown h3 headers or leading blockquotes or mermaid fences
    s = s.replace(/^###\s+/gm, '');
    s = s.replace(/^>\s?/gm, '');
    s = s.replace(/```mermaid[\s\S]*?```/gi, '');
    // Replace stray single * outside **bold** and $math$
    var lines = s.split('\n').map(function (line) {
      // Ensure $ count is balanced per line
      var count = 0;
      for (var i = 0; i < line.length; i++) {
        if (line[i] === '\\' && line[i + 1] === '$') { i++; continue; }
        if (line[i] === '$') count++;
      }
      if (count % 2 !== 0) {
        line = line.replace(/\$/g, '');
      }
      // Replace single * italic markers when not part of **
      line = line.replace(/(^|[^*])\*([^*\n]+)\*([^*]|$)/g, '$1**$2**$3');
      return line;
    });
    return lines.join('\n');
  }

  function formatInlineAnswer(q) {
    if (q.questionType === 'choice' && Array.isArray(q.acceptedAnswers) && Array.isArray(q.options)) {
      var ansKey = q.acceptedAnswers[0];
      var found = q.options.filter(function (o) { return o.key === ansKey; })[0];
      return found ? (found.key + '. ' + found.text) : ansKey;
    }
    if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0) {
      return q.acceptedAnswers.join(' 或 ');
    }
    if (Array.isArray(q.rubric) && q.rubric.length > 0) {
      return q.rubric.join('；');
    }
    return '详见解析';
  }

  function appendMultilineBullets(lines, indent, label, text) {
    var clean = sanitizeMubuText(text);
    var parts = clean.split('\n').map(function (p) { return p.trim(); }).filter(Boolean);
    if (parts.length === 0) return;
    if (parts.length === 1) {
      lines.push(indent + '- **' + label + '**：' + parts[0]);
    } else {
      lines.push(indent + '- **' + label + '**');
      for (var i = 0; i < parts.length; i++) {
        var item = parts[i].replace(/^[-*]\s+/, '');
        lines.push(indent + '  - ' + item);
      }
    }
  }

  function buildMubuMarkdown(questions, options) {
    var opts = options || {};
    var reg = getRegistry();
    var list = Array.isArray(questions) ? questions : [];
    var title = opts.title || '王梓育初中错题训练集 · 幕布复盘卡';
    var hasImages = list.some(function (q) { return !!q.image; });

    var lines = [];
    lines.push('# ' + sanitizeMubuText(title));
    lines.push('');
    lines.push('- **使用说明**：本文档严格遵循幕布兼容 Markdown 规范（无三级标题、无引用块、无单星号斜体、纯本地高清配图）。');
    lines.push('- **题目总数**：共 ' + list.length + ' 题（含原卷错题与举一反三变式题）');
    if (hasImages) {
      lines.push('- **本地配图提醒**：部分数学几何/数轴题含相对路径配图，导入幕布后如需在节点内直接显示图片，请将对应的本地 PNG 图片手动上传至对应幕布节点中。');
    }
    lines.push('');

    // Group by subject
    var subjectOrder = [];
    var bySubject = {};
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (!bySubject[q.subject]) {
        bySubject[q.subject] = [];
        subjectOrder.push(q.subject);
      }
      bySubject[q.subject].push(q);
    }

    for (var sIdx = 0; sIdx < subjectOrder.length; sIdx++) {
      var subId = subjectOrder[sIdx];
      var subObj = reg ? reg.getSubject(subId) : null;
      var subName = subObj ? subObj.name : subId;
      var subQs = bySubject[subId];

      lines.push('**学科模块：' + sanitizeMubuText(subName) + '（共 ' + subQs.length + ' 题）**');
      lines.push('');

      for (var qIdx = 0; qIdx < subQs.length; qIdx++) {
        var item = subQs[qIdx];
        var kindLabel = item.kind === 'variant' ? '【变式巩固】' : '【原卷错题】';
        var tagNames = (item.errorTags || []).map(function (tid) {
          var t = reg ? reg.getErrorTag(tid) : null;
          return t ? t.name : tid;
        }).join('、');

        lines.push('- **' + kindLabel + sanitizeMubuText(item.sourceNo) + ' · ' + sanitizeMubuText(item.topic) + '**（' + sanitizeMubuText(item.packTitle || '') + '）');
        if (tagNames) {
          lines.push('  - **错因归类**：' + sanitizeMubuText(tagNames) + (item.scoreLost ? '（' + sanitizeMubuText(item.scoreLost) + '）' : ''));
        }
        if (item.passage) {
          appendMultilineBullets(lines, '  ', '阅读材料节选', item.passage);
        }
        appendMultilineBullets(lines, '  ', '题干', item.stem);

        if (item.questionType === 'choice' && Array.isArray(item.options)) {
          lines.push('  - **选项**');
          for (var oIdx = 0; oIdx < item.options.length; oIdx++) {
            var opt = item.options[oIdx];
            lines.push('    - ' + opt.key + '. ' + sanitizeMubuText(opt.text));
          }
        }
        if (item.image) {
          var imgRel = item.image.indexOf('./') === 0 ? item.image : './' + item.image;
          lines.push('  - ![' + sanitizeMubuText(item.imageCaption || item.topic) + '](' + imgRel + ')');
        }
        if (item.studentWrong) {
          lines.push('  - **当时错解**：' + sanitizeMubuText(item.studentWrong));
        }
        if (item.diagnosis) {
          appendMultilineBullets(lines, '  ', '错因诊断', item.diagnosis);
        }
        lines.push('  - **标准答案**：' + sanitizeMubuText(formatInlineAnswer(item)));
        if (Array.isArray(item.rubric) && item.rubric.length > 0) {
          lines.push('  - **踩点自评清单**');
          for (var rIdx = 0; rIdx < item.rubric.length; rIdx++) {
            lines.push('    - ' + sanitizeMubuText(item.rubric[rIdx]));
          }
        }
        if (item.solution) {
          appendMultilineBullets(lines, '  ', '详细解析', item.solution);
        }
        if (item.takeaway) {
          lines.push('  - **防错口诀**：' + sanitizeMubuText(item.takeaway));
        }
        lines.push('');
      }
    }

    return lines.join('\n');
  }

  function buildPrintHtml(questions, mode, title) {
    var mr = getMathRender();
    var reg = getRegistry();
    var list = Array.isArray(questions) ? questions : [];
    var isBlank = mode !== 'review';
    var sheetTitle = title || (isBlank ? '王梓育初中错题专项刷题卷（空白打印版）' : '王梓育初中错题精讲复盘卷（含解析版）');

    var html = [];
    html.push('<div class="print-sheet-doc">');
    html.push('<header class="print-header">');
    html.push('<h1>' + mr.escapeHtml(sheetTitle) + '</h1>');
    html.push('<div class="print-meta">姓名：王梓育 &nbsp;&nbsp;|&nbsp;&nbsp; 班级：六（8）班 &nbsp;&nbsp;|&nbsp;&nbsp; 题量：共 ' + list.length + ' 题 &nbsp;&nbsp;|&nbsp;&nbsp; 日期：____年__月__日 &nbsp;&nbsp;|&nbsp;&nbsp; 自我评分：_____</div>');
    html.push('</header>');

    if (list.length === 0) {
      html.push('<p class="print-empty">当前筛选范围内没有题目，请调整筛选条件后再打印。</p>');
      html.push('</div>');
      return html.join('\n');
    }

    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      var subObj = reg ? reg.getSubject(q.subject) : null;
      var subName = subObj ? subObj.name : q.subject;
      var kindTag = q.kind === 'variant' ? '举一反三变式' : '原卷错题';

      html.push('<article class="print-question-block">');
      html.push('<div class="print-q-head">');
      html.push('<span class="print-q-num">第 ' + (i + 1) + ' 题</span>');
      html.push('<span class="print-q-badge">[' + mr.escapeHtml(subName) + ' · ' + mr.escapeHtml(kindTag) + ']</span>');
      html.push('<span class="print-q-source">' + mr.escapeHtml(q.packTitle || '') + ' · ' + mr.escapeHtml(q.sourceNo) + (isBlank ? '' : (' · ' + mr.escapeHtml(q.topic || ''))) + '</span>');
      html.push('</div>');

      if (q.passage) {
        html.push('<div class="print-passage"><strong>阅读材料节选：</strong><br>' + mr.renderText(q.passage) + '</div>');
      }

      html.push('<div class="print-stem">' + mr.renderText(q.stem) + '</div>');

      if (q.questionType === 'choice' && Array.isArray(q.options)) {
        html.push('<div class="print-options">');
        for (var o = 0; o < q.options.length; o++) {
          var opt = q.options[o];
          html.push('<div class="print-option-item">' + mr.escapeHtml(opt.key) + '. ' + mr.renderText(opt.text) + '</div>');
        }
        html.push('</div>');
      }

      if (q.stemImage) {
        html.push('<div class="print-image-box"><img src="' + mr.escapeHtml(q.stemImage) + '" alt="' + mr.escapeHtml(q.sourceNo || '') + '"></div>');
      }

      if (isBlank) {
        var lineCount = q.questionType === 'subjective' ? 5 : (q.questionType === 'fill' ? 2 : 1);
        html.push('<div class="print-answer-space print-lines-' + lineCount + '">');
        html.push('<div class="print-answer-label">作答区：</div>');
        for (var l = 0; l < lineCount; l++) {
          html.push('<div class="print-ruled-line"></div>');
        }
        html.push('</div>');
      } else {
        if (q.image) {
          html.push('<div class="print-image-box"><img src="' + mr.escapeHtml(q.image) + '" alt="' + mr.escapeHtml(q.imageCaption || q.topic) + '"><div class="print-img-cap">' + mr.escapeHtml(q.imageCaption || '') + '</div></div>');
        }
        html.push('<div class="print-review-box">');
        if (q.studentWrong) {
          html.push('<div><strong>当时错解：</strong>' + mr.renderText(q.studentWrong) + '</div>');
        }
        if (q.diagnosis) {
          html.push('<div><strong>错因诊断：</strong>' + mr.renderText(q.diagnosis) + '</div>');
        }
        html.push('<div><strong>标准答案：</strong>' + mr.renderText(formatInlineAnswer(q)) + '</div>');
        if (Array.isArray(q.rubric) && q.rubric.length > 0) {
          html.push('<div><strong>踩点清单：</strong>' + q.rubric.map(function (r) { return mr.renderText(r); }).join('；') + '</div>');
        }
        if (q.solution) {
          html.push('<div><strong>详细解析：</strong><br>' + mr.renderText(q.solution) + '</div>');
        }
        if (q.takeaway) {
          html.push('<div class="print-takeaway"><strong>防错口诀：</strong>' + mr.renderText(q.takeaway) + '</div>');
        }
        html.push('</div>');
      }

      html.push('</article>');
    }

    html.push('</div>');
    return html.join('\n');
  }

  function buildReviewPrintHtml(review) {
    var mr = getMathRender();
    if (!review) return '';
    var html = [];
    html.push('<div class="print-sheet-doc">');
    html.push('<header class="print-header">');
    html.push('<h1>' + mr.escapeHtml(review.title) + ' — ' + mr.escapeHtml(review.subtitle || '完整解析与错题复盘') + '</h1>');
    html.push('<div class="print-meta">' + mr.escapeHtml(review.studentInfo || '') + ' &nbsp;|&nbsp; 日期：' + mr.escapeHtml(review.examDate || '') + ' &nbsp;|&nbsp; 成绩：<strong>' + mr.escapeHtml(review.scoreDisplay || '') + '</strong>（' + mr.escapeHtml(review.scoreSub || '') + '）</div>');
    html.push('</header>');

    if (review.note) {
      html.push('<div class="print-passage">' + mr.renderText(review.note) + '</div>');
    }

    if (Array.isArray(review.moduleBars) && review.moduleBars.length > 0) {
      html.push('<div class="print-passage"><strong>各板块得分概况：</strong><br>');
      for (var m = 0; m < review.moduleBars.length; m++) {
        var mb = review.moduleBars[m];
        html.push('<span>• ' + mr.escapeHtml(mb.name) + '：' + mr.escapeHtml(mb.scoreText) + '（' + mr.renderText(mb.detail) + '）</span><br>');
      }
      html.push('</div>');
    }

    if (Array.isArray(review.charts)) {
      for (var c = 0; c < review.charts.length; c++) {
        html.push('<div class="print-image-box"><img src="' + mr.escapeHtml(review.charts[c].src) + '" alt="' + mr.escapeHtml(review.charts[c].caption || '') + '"><div class="print-img-cap">' + mr.escapeHtml(review.charts[c].caption || '') + '</div></div>');
      }
    }

    var sections = Array.isArray(review.sections) ? review.sections : [];
    for (var s = 0; s < sections.length; s++) {
      var sec = sections[s];
      html.push('<div class="print-q-head" style="margin-top:14px;border-bottom:1px solid #cbd5e1;padding-bottom:4px"><strong>' + mr.escapeHtml(sec.title) + '</strong> <span style="color:#64748b">（' + mr.renderText(sec.summary || '') + '）</span></div>');
      var secItems = (review.items || []).filter(function (it) { return it.section === sec.id; });
      for (var i = 0; i < secItems.length; i++) {
        var it = secItems[i];
        html.push('<article class="print-question-block">');
        html.push('<div class="print-q-head"><span class="print-q-num">' + mr.renderText(it.title) + '</span><span class="print-q-badge">[' + mr.escapeHtml(it.badge || '') + ']</span></div>');
        html.push('<div class="print-stem">' + mr.renderText(it.prompt) + '</div>');
        if (Array.isArray(it.options) && it.options.length > 0) {
          html.push('<div class="print-options">');
          for (var o = 0; o < it.options.length; o++) {
            html.push('<div class="print-option-item">' + mr.renderText(it.options[o]) + '</div>');
          }
          html.push('</div>');
        }
        if (it.image) {
          html.push('<div class="print-image-box"><img src="' + mr.escapeHtml(it.image) + '" alt="' + mr.escapeHtml(it.title) + '"></div>');
        }
        html.push('<div class="print-review-box">');
        html.push('<div><strong>王梓育原答：</strong>' + mr.renderText(it.student || '') + '</div>');
        html.push('<div><strong>标准答案：</strong>' + mr.renderText(it.answer || '') + '</div>');
        if (it.analysis) html.push('<div><strong>深度解析：</strong>' + mr.renderText(it.analysis) + '</div>');
        if (it.errorNote) html.push('<div><strong>错因诊断：</strong>' + mr.renderText(it.errorNote) + '</div>');
        if (it.tip) html.push('<div class="print-takeaway"><strong>防错提醒：</strong>' + mr.renderText(it.tip) + '</div>');
        html.push('</div></article>');
      }
    }

    if (Array.isArray(review.extraCharts)) {
      for (var ec = 0; ec < review.extraCharts.length; ec++) {
        html.push('<div class="print-image-box"><img src="' + mr.escapeHtml(review.extraCharts[ec].src) + '" alt="' + mr.escapeHtml(review.extraCharts[ec].caption || '') + '"><div class="print-img-cap">' + mr.escapeHtml(review.extraCharts[ec].caption || '') + '</div></div>');
      }
    }

    html.push('</div>');
    return html.join('\n');
  }

  function buildCorrectPrintHtml(entries, mode, title) {
    var mr = getMathRender();
    var list = Array.isArray(entries) ? entries : [];
    var isBlank = mode !== 'review';
    var sheetTitle = title || (isBlank ? '王梓育 · 历史正确题抽查空白巩固卷' : '王梓育 · 历史正确题复习解析卷');

    var html = [];
    html.push('<div class="print-sheet-doc">');
    html.push('<header class="print-header">');
    html.push('<h1>' + mr.escapeHtml(sheetTitle) + '</h1>');
    html.push('<div class="print-meta">姓名：王梓育 &nbsp;&nbsp;|&nbsp;&nbsp; 班级：六（8）班 &nbsp;&nbsp;|&nbsp;&nbsp; 题量：共 ' + list.length + ' 题 &nbsp;&nbsp;|&nbsp;&nbsp; 日期：____年__月__日 &nbsp;&nbsp;|&nbsp;&nbsp; 自我评分：_____</div>');
    html.push('</header>');

    if (list.length === 0) {
      html.push('<p class="print-empty">当前筛选范围内没有正确题，请调整筛选条件后再打印。</p>');
      html.push('</div>');
      return html.join('\n');
    }

    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      var it = entry.item || entry;
      var revTitle = (entry.review && entry.review.title) || '';
      var sec = entry.section || null;

      html.push('<article class="print-question-block">');
      html.push('<div class="print-q-head">');
      html.push('<span class="print-q-num">第 ' + (i + 1) + ' 题</span>');
      html.push('<span class="print-q-badge">[正确题巩固]</span>');
      html.push('<span class="print-q-source">' + mr.escapeHtml(revTitle) + ' · ' + mr.escapeHtml(isBlank ? (it.title || '').replace(/[｜|][^）)]+/g, '') : (it.title || '')) + '</span>');
      html.push('</div>');

      if (sec && Array.isArray(sec.refParagraphs) && sec.refParagraphs.length > 0 && (!i || list[i - 1].section !== sec)) {
        html.push('<div class="print-passage"><strong>' + mr.escapeHtml(sec.refTitle || '参考材料') + '：</strong><br>' + sec.refParagraphs.map(function (p) { return mr.renderText(p); }).join('<br>') + '</div>');
      }

      html.push('<div class="print-stem">' + mr.renderText(it.prompt || '') + '</div>');

      if (Array.isArray(it.options) && it.options.length > 0) {
        html.push('<div class="print-options">');
        for (var o = 0; o < it.options.length; o++) {
          html.push('<div class="print-option-item">' + mr.renderText(it.options[o]) + '</div>');
        }
        html.push('</div>');
      }

      if (isBlank) {
        html.push('<div class="print-answer-space print-lines-2"><div class="print-answer-label">作答区：</div><div class="print-ruled-line"></div><div class="print-ruled-line"></div></div>');
      } else {
        html.push('<div class="print-review-box">');
        html.push('<div><strong>原卷作答：</strong>' + mr.renderText(it.student || '') + '</div>');
        html.push('<div><strong>标准答案：</strong>' + mr.renderText(it.answer || '') + '</div>');
        if (it.analysis) html.push('<div><strong>解析要点：</strong>' + mr.renderText(it.analysis) + '</div>');
        html.push('</div>');
      }
      html.push('</article>');
    }

    html.push('</div>');
    return html.join('\n');
  }

  function buildPackJsModule(pack) {
    var clean = Object.assign({}, pack);
    delete clean.isCustom;
    var json = JSON.stringify(clean, null, 2);
    return [
      '(function () {',
      "  'use strict';",
      '  if (!window.MistakeLab) return;',
      '  window.MistakeLab.registerPack(' + json + ');',
      '})();',
      ''
    ].join('\n');
  }

  function downloadFile(filename, content, mimeType) {
    if (typeof document === 'undefined') return false;
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return true;
  }

  var api = {
    sanitizeMubuText: sanitizeMubuText,
    buildMubuMarkdown: buildMubuMarkdown,
    buildPrintHtml: buildPrintHtml,
    buildCorrectPrintHtml: buildCorrectPrintHtml,
    buildReviewPrintHtml: buildReviewPrintHtml,
    buildPackJsModule: buildPackJsModule,
    downloadFile: downloadFile
  };

  if (root) {
    root.MistakeExporter = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
