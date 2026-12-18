(function (root) {
  'use strict';

  function loadScriptsSequentialOrParallel(srcList, cb) {
    var list = Array.isArray(srcList) ? srcList.slice() : [];
    if (list.length === 0) {
      cb();
      return;
    }
    var left = list.length;
    function tick() {
      left--;
      if (left <= 0) cb();
    }
    list.forEach(function (src) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = tick;
      s.onerror = tick;
      document.body.appendChild(s);
    });
  }

  function ready(cb) {
    function boot() {
      var packs = (window.MistakeLabManifest || []).map(function (p) { return '../' + p; });
      var revs = (window.MistakeLabReviewManifest || []).map(function (r) { return '../' + r; });
      loadScriptsSequentialOrParallel(packs.concat(revs), function () {
        if (window.MistakeStorage && window.MistakeLab) {
          var st = window.MistakeStorage.load();
          if (Array.isArray(st.customPacks)) {
            st.customPacks.forEach(function (cp) {
              try { window.MistakeLab.registerPack(cp); } catch (e) { /* ignore */ }
            });
          }
        }
        cb();
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  function imgSrc(relPath) {
    if (!relPath) return '';
    if (/^(https?:|data:|\/|\.\.\/)/.test(relPath)) return relPath;
    return '../' + relPath.replace(/^\.\//, '');
  }

  function normalizeFill(raw) {
    var s = String(raw || '').trim();
    s = s.replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/，/g, ',').replace(/。/g, '.').replace(/（/g, '(').replace(/）/g, ')');
    s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    return s.replace(/\s+/g, '').toLowerCase();
  }

  function isFillCorrect(userInput, acceptedAnswers) {
    var u = normalizeFill(userInput);
    if (!u) return false;
    var uStripped = u.replace(/^[a-z]=/, '').replace(/(秒|个|根|元|项)$/, '');
    var arr = Array.isArray(acceptedAnswers) ? acceptedAnswers : [];
    for (var i = 0; i < arr.length; i++) {
      var a = normalizeFill(arr[i]);
      var aStripped = a.replace(/^[a-z]=/, '').replace(/(秒|个|根|元|项)$/, '');
      if (u === a || u === aStripped || uStripped === a || uStripped === aStripped) {
        return true;
      }
      if (a.indexOf('或') !== -1 || a.indexOf(',') !== -1) {
        var aParts = a.split(/或|,/).filter(Boolean).sort().join('|');
        var uParts = u.split(/或|,/).filter(Boolean).sort().join('|');
        if (aParts && aParts === uParts) return true;
      }
    }
    return false;
  }

  function formatAnswerText(q) {
    if (!q) return '';
    if (q.questionType === 'choice' && Array.isArray(q.acceptedAnswers) && Array.isArray(q.options)) {
      var key = q.acceptedAnswers[0];
      var opt = q.options.filter(function (o) { return o.key === key; })[0];
      return opt ? (opt.key + '. ' + opt.text) : key;
    }
    if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0) {
      return q.acceptedAnswers.join(' 或 ');
    }
    if (Array.isArray(q.rubric) && q.rubric.length > 0) {
      return q.rubric.join('；');
    }
    return '详见解析';
  }

  function getReviewForPack(packId) {
    if (!window.MistakeLab) return null;
    var revs = window.MistakeLab.getReviews();
    for (var i = 0; i < revs.length; i++) {
      if (revs[i].packId === packId) return revs[i];
    }
    return null;
  }

  function openLightbox(src, caption) {
    var existing = document.getElementById('demo-lightbox');
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'demo-lightbox';
      existing.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px;';
      existing.innerHTML =
        '<div style="background:#fff;color:#0f172a;border-radius:18px;max-width:940px;width:100%;max-height:92vh;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.35)">' +
          '<div style="padding:12px 18px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;font-weight:700">' +
            '<span id="demo-lb-cap"></span>' +
            '<button id="demo-lb-close" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:15px">✕</button>' +
          '</div>' +
          '<div style="padding:16px;overflow:auto;text-align:center"><img id="demo-lb-img" style="max-width:100%;height:auto"></div>' +
        '</div>';
      document.body.appendChild(existing);
      existing.addEventListener('click', function (e) {
        if (e.target === existing || e.target.id === 'demo-lb-close') {
          existing.style.display = 'none';
        }
      });
    }
    document.getElementById('demo-lb-img').src = src;
    document.getElementById('demo-lb-cap').textContent = caption || '配图放大预览';
    existing.style.display = 'flex';
  }

  root.DemoKit = {
    ready: ready,
    imgSrc: imgSrc,
    isFillCorrect: isFillCorrect,
    formatAnswerText: formatAnswerText,
    getReviewForPack: getReviewForPack,
    openLightbox: openLightbox
  };
})(window);
