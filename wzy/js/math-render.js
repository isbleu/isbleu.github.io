(function (root) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readBracedGroup(str, startIdx) {
    if (startIdx >= str.length || str[startIdx] !== '{') return null;
    var depth = 0;
    for (var i = startIdx; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) {
          return {
            content: str.slice(startIdx + 1, i),
            nextIdx: i + 1
          };
        }
      }
    }
    return null;
  }

  function renderLatexTokens(tex) {
    var out = '';
    var i = 0;
    while (i < tex.length) {
      var ch = tex[i];
      if (ch === '\\') {
        if (tex.slice(i, i + 5) === '\\frac') {
          var numGroup = readBracedGroup(tex, i + 5);
          if (numGroup) {
            var denGroup = readBracedGroup(tex, numGroup.nextIdx);
            if (denGroup) {
              out += '<span class="math-frac"><span class="math-num">' +
                renderLatexTokens(numGroup.content) +
                '</span><span class="math-den">' +
                renderLatexTokens(denGroup.content) +
                '</span></span>';
              i = denGroup.nextIdx;
              continue;
            }
          }
        }
        if (tex.slice(i, i + 7) === '\\mathbf') {
          var bGroup = readBracedGroup(tex, i + 7);
          if (bGroup) {
            out += '<strong>' + renderLatexTokens(bGroup.content) + '</strong>';
            i = bGroup.nextIdx;
            continue;
          }
        }
        if (tex.slice(i, i + 5) === '\\text') {
          var tGroup = readBracedGroup(tex, i + 5);
          if (tGroup) {
            out += '<span class="math-text">' + escapeHtml(tGroup.content) + '</span>';
            i = tGroup.nextIdx;
            continue;
          }
        }
        var cmdMatch = tex.slice(i).match(/^\\([A-Za-z]+|%|\\)/);
        if (cmdMatch) {
          var cmd = cmdMatch[1];
          var symMap = {
            times: '×',
            div: '÷',
            pm: '±',
            neq: '≠',
            ne: '≠',
            le: '≤',
            leq: '≤',
            ge: '≥',
            geq: '≥',
            Rightarrow: '⇒',
            rightarrow: '→',
            leftarrow: '←',
            cdot: '·',
            cdots: '⋯',
            ldots: '…',
            dots: '…',
            left: '',
            right: '',
            star: '★',
            approx: '≈',
            circ: '°',
            triangle: '△',
            angle: '∠',
            infty: '∞',
            '%': '%',
            '\\': ' '
          };
          if (Object.prototype.hasOwnProperty.call(symMap, cmd)) {
            out += symMap[cmd];
          } else {
            out += escapeHtml(cmd);
          }
          i += cmdMatch[0].length;
          continue;
        }
        out += escapeHtml(ch);
        i++;
        continue;
      }

      if (ch === '^' || ch === '_') {
        var tag = ch === '^' ? 'sup' : 'sub';
        if (tex[i + 1] === '{') {
          var scriptGroup = readBracedGroup(tex, i + 1);
          if (scriptGroup) {
            out += '<' + tag + '>' + renderLatexTokens(scriptGroup.content) + '</' + tag + '>';
            i = scriptGroup.nextIdx;
            continue;
          }
        } else if (i + 1 < tex.length) {
          out += '<' + tag + '>' + escapeHtml(tex[i + 1]) + '</' + tag + '>';
          i += 2;
          continue;
        }
      }

      if (ch === '{' || ch === '}') {
        i++;
        continue;
      }

      if (ch === '-') {
        out += '−';
        i++;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }
    return out;
  }

  function renderFormula(tex) {
    if (tex === null || tex === undefined) return '';
    return '<span class="math-inline">' + renderLatexTokens(String(tex).trim()) + '</span>';
  }

  function formatProse(plain) {
    var escaped = escapeHtml(plain);
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');
    escaped = escaped.replace(/\r?\n/g, '<br>');
    return escaped;
  }

  function renderText(input) {
    if (input === null || input === undefined) return '';
    var str = String(input);
    var result = '';
    var cursor = 0;
    var i = 0;

    while (i < str.length) {
      if (str[i] === '\\' && str[i + 1] === '$') {
        i += 2;
        continue;
      }
      if (str[i] === '$') {
        var closeIdx = -1;
        for (var j = i + 1; j < str.length; j++) {
          if (str[j] === '\\' && str[j + 1] === '$') {
            j++;
            continue;
          }
          if (str[j] === '\n') {
            break;
          }
          if (str[j] === '$') {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx !== -1) {
          if (i > cursor) {
            result += formatProse(str.slice(cursor, i).replace(/\\\$/g, '$'));
          }
          var formula = str.slice(i + 1, closeIdx);
          result += renderFormula(formula);
          cursor = closeIdx + 1;
          i = cursor;
          continue;
        }
      }
      i++;
    }

    if (cursor < str.length) {
      result += formatProse(str.slice(cursor).replace(/\\\$/g, '$'));
    }
    return result;
  }

  var api = {
    escapeHtml: escapeHtml,
    renderFormula: renderFormula,
    renderText: renderText
  };

  if (root) {
    root.MathRender = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
