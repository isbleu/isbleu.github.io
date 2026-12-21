(function () {
  'use strict';

  var Lab = window.MistakeLab;
  var MR = window.MathRender;
  var Store = window.MistakeStorage;
  var Exporter = window.MistakeExporter;

  var ui = {
    activeTab: 'dashboard',
    trainerScope: 'unmastered', // 'unmastered' | 'all' | 'variant' | 'pack:<id>' | 'tag:<id>' | 'subject:<id>'
    trainerSearch: '',
    sessionIds: [],
    currentQuestionId: null,
    trainerState: {
      qid: null,
      peeled: { wrong: false, hint: false, ans: false, sol: false },
      selectedChoice: null,
      fillInput: '',
      fillChecked: null,
      subjectiveDraft: ''
    },
    reviews: {
      selectedId: null,
      filter: 'all', // 'all' | 'need' | 'wrong' | 'correct'
      tapeMode: false,
      peeledItems: {}
    },
    correct: {
      scope: 'unreviewed', // 'unreviewed' | 'all' | 'review:<id>'
      search: '',
      sessionKeys: [],
      currentKey: null,
      peeled: { student: false, ans: false }
    },
    sprint: {
      active: false,
      finished: false,
      presetName: '',
      questionIds: [],
      index: 0,
      answers: {},
      timerEnabled: true,
      secondsLeft: 600,
      timerHandle: null
    },
    cardSubject: 'all',
    hub: {
      source: 'mistakes', // 'mistakes' | 'correct'
      subject: 'all',
      kind: 'all',
      status: 'all',
      printMode: 'blank'
    }
  };

  function esc(str) {
    return MR.escapeHtml(str == null ? '' : String(str));
  }

  function renderRich(str) {
    return MR.renderText(str == null ? '' : String(str));
  }

  function showToast(msg) {
    var box = document.getElementById('toast-box');
    if (!box) return;
    box.textContent = msg;
    box.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      box.classList.add('hidden');
    }, 2600);
  }

  function loadScriptsList(srcList, callback) {
    var list = Array.isArray(srcList) ? srcList.slice() : [];
    if (list.length === 0) {
      callback();
      return;
    }
    var remaining = list.length;
    function done() {
      remaining--;
      if (remaining <= 0) callback();
    }
    list.forEach(function (src) {
      var script = document.createElement('script');
      script.src = src;
      script.onload = done;
      script.onerror = function () {
        console.warn('Failed to load script:', src);
        done();
      };
      document.body.appendChild(script);
    });
  }

  function syncCustomPacksFromStorage() {
    var st = Store.load();
    if (Array.isArray(st.customPacks)) {
      st.customPacks.forEach(function (pack) {
        try {
          Lab.registerPack(pack);
        } catch (e) {
          console.warn('Invalid custom pack skipped:', e);
        }
      });
    }
  }

  function getProgressMap() {
    return Store.load().progress || {};
  }

  function getQuestionStatus(q, progressMap) {
    var rec = progressMap[q.id];
    return (rec && rec.status) || 'fresh';
  }

  function normalizeText(str) {
    return String(str || '')
      .trim()
      .replace(/，/g, ',')
      .replace(/；/g, ';')
      .replace(/（/g, '(')
      .replace(/）/g, ')')
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  function checkFillMatch(input, acceptedAnswers) {
    var normIn = normalizeText(input);
    if (!normIn) return false;
    var list = Array.isArray(acceptedAnswers) ? acceptedAnswers : [];
    for (var i = 0; i < list.length; i++) {
      var normAcc = normalizeText(list[i]);
      if (normIn === normAcc) return true;
      var strippedIn = normIn.replace(/^[a-z]=/, '');
      var strippedAcc = normAcc.replace(/^[a-z]=/, '');
      if (strippedIn && strippedIn === strippedAcc) return true;
    }
    return false;
  }

  function formatAnswerRich(ans) {
    if (Array.isArray(ans)) {
      if (ans.length === 0) return '见下方采分要点';
      return ans.map(function (item) {
        return formatAnswerRich(item);
      }).join(' <span style="color:#71717A;">/</span> ');
    }
    var s = String(ans == null ? '' : ans);
    if (s && s.indexOf('$') === -1 && /\\[a-zA-Z]+/.test(s)) {
      return renderRich('$' + s + '$');
    }
    return renderRich(s);
  }

  function openLightbox(src, caption) {
    var modal = document.getElementById('lightbox-modal');
    var img = document.getElementById('lightbox-img');
    var cap = document.getElementById('lightbox-caption');
    if (!modal || !img) return;
    img.src = src;
    if (cap) cap.textContent = caption || '配图放大预览';
    modal.classList.remove('hidden');
  }

  function closeLightbox() {
    var modal = document.getElementById('lightbox-modal');
    if (modal) modal.classList.add('hidden');
  }

  /* =========================================================
     Header HUD & Tab Switching
     ========================================================= */
  function renderHeaderHud() {
    var hud = document.getElementById('header-hud');
    if (!hud) return;
    var st = Store.load();
    var lv = Store.getLevelInfo(st.xp || 0);
    var stats = Lab.getStats(st.progress || {});
    var titleText = String(lv.title || '').indexOf('Lv.') === 0 ? lv.title : ('Lv.' + lv.level + ' ' + lv.title);
    hud.innerHTML =
      '<div class="sticker mint">' + esc(titleText) + ' · ' + (st.xp || 0) + ' XP</div>' +
      '<div class="sticker lemon">已封印 ' + stats.mastered + ' / ' + stats.total + ' 题</div>';
  }

  function setActiveTab(tabId) {
    ui.activeTab = tabId;
    var tabs = document.querySelectorAll('#main-nav .binder-tab');
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      if (t.getAttribute('data-tab') === tabId) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    }
    var panels = document.querySelectorAll('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
      var p = panels[j];
      if (p.id === 'tab-' + tabId) {
        p.classList.add('active');
      } else {
        p.classList.remove('active');
      }
    }
    renderActiveTab();
  }

  function renderActiveTab() {
    renderHeaderHud();
    if (ui.activeTab === 'dashboard') renderDashboard();
    else if (ui.activeTab === 'trainer') renderTrainer();
    else if (ui.activeTab === 'correct') renderCorrect();
    else if (ui.activeTab === 'reviews') renderReviews();
    else if (ui.activeTab === 'sprint') renderSprint();
    else if (ui.activeTab === 'cards') renderCards();
    else if (ui.activeTab === 'hub') renderHub();
  }

  /* =========================================================
     1. Dashboard (封面总览)
     ========================================================= */
  function renderDashboard() {
    var container = document.getElementById('tab-dashboard');
    if (!container) return;

    var st = Store.load();
    var progressMap = st.progress || {};
    var stats = Lab.getStats(progressMap);
    var lv = Store.getLevelInfo(st.xp || 0);
    var unmasteredCount = stats.total - stats.mastered;
    var correctEntries = getAllCorrectItems();
    var masteryPct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

    var html = '';
    html += '<div class="section-head">';
    html += '  <div><h1 class="section-title">📓 手账封面与提分进度总览</h1><p class="section-sub">先撕胶带回忆错因与口诀，答对一题盖一枚 PASS 印章！</p></div>';
    html += '  <div class="pager-bar">';
    html += '    <button class="nb-btn lemon" data-action="go-trainer-scope" data-scope="unmastered">✏️ 刷待清零错题 (' + unmasteredCount + ')</button>';
    html += '    <button class="nb-btn mint" data-action="go-tab" data-tab="correct">🌟 正确题巩固 (' + correctEntries.length + ')</button>';
    html += '    <button class="nb-btn peach" data-action="go-tab" data-tab="sprint">⚡ 开一局10分微测</button>';
    html += '  </div>';
    html += '</div>';

    // 4 KPI Tiles
    html += '<div class="kpi-grid">';
    html += '  <div class="kpi-tile lemon"><div class="kpi-label">待清零错题 + 变式</div><div class="kpi-num">' + unmasteredCount + '</div><div class="kpi-note">共收录 ' + stats.total + ' 题（原卷 ' + stats.originalCount + ' + 变式 ' + stats.variantCount + '）</div></div>';
    html += '  <div class="kpi-tile mint"><div class="kpi-label">已封印 PASS 掌握</div><div class="kpi-num">' + stats.mastered + '</div><div class="kpi-note">总掌握率 ' + masteryPct + '% · 复刷中 ' + stats.learning + ' 题</div></div>';
    html += '  <div class="kpi-tile sky"><div class="kpi-label">当前手账等级</div><div class="kpi-num">Lv.' + lv.level + '</div><div class="kpi-note">' + esc(lv.title) + '（距下一级 ' + (lv.nextMinXp ? Math.max(0, lv.nextMinXp - (st.xp || 0)) + ' XP' : '已满级') + '）</div></div>';
    html += '  <div class="kpi-tile coral"><div class="kpi-label">累计归档全卷</div><div class="kpi-num">' + Lab.state.packs.length + ' 份</div><div class="kpi-note">含 ' + Lab.state.reviews.length + ' 套完整历史全卷逐题复盘</div></div>';
    html += '</div>';

    // 2-Column Main Dashboard Body
    html += '<div class="dash-grid">';

    // Left: Active Exam Folders + Overall Progress
    html += '<div>';
    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-head"><span class="nb-box-title">📚 学科通关进度条</span><span class="sticker">' + masteryPct + '%</span></div>';
    Lab.state.subjects.forEach(function (sub) {
      var subStats = stats.bySubject[sub.id];
      var subTotal = subStats ? subStats.total : 0;
      var subMast = subStats ? subStats.mastered : 0;
      var pct = subTotal > 0 ? Math.round((subMast / subTotal) * 100) : 0;
      html += '<div style="margin-bottom:10px;">';
      html += '  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;margin-bottom:4px;">';
      html += '    <span>' + esc(sub.icon + ' ' + sub.name) + (subTotal === 0 ? '（预留扩展槽）' : '') + '</span>';
      html += '    <span>' + subMast + ' / ' + subTotal + ' 题 (' + pct + '%)</span>';
      html += '  </div>';
      html += '  <div class="nb-progress-track"><div class="nb-progress-fill ' + (sub.id === 'math' ? 'sky' : sub.id === 'chinese' ? 'lemon' : 'mint') + '" style="width:' + pct + '%;"></div></div>';
      html += '</div>';
    });
    html += '  </div>';

    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-head"><span class="nb-box-title">📂 活页试卷夹（已归档）</span><button class="nb-btn sm" data-action="go-tab" data-tab="hub">+ 导入新试卷</button></div>';
    html += '    <div class="pack-grid">';
    Lab.state.packs.forEach(function (pack) {
      var sub = Lab.getSubject(pack.subject) || { name: pack.subject, icon: '📘' };
      var pStats = Lab.getStats(progressMap, { packId: pack.id });
      var rev = Lab.state.reviews.filter(function (r) { return r.packId === pack.id; })[0];
      html += '  <div class="pack-card ' + esc(pack.subject) + '">';
      html += '    <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">';
      html += '      <span class="nb-tag sky">' + esc(sub.icon + ' ' + sub.name) + '</span>';
      html += '      <span class="nb-tag src">' + esc(pack.scoreSummary || pack.examDate || '') + '</span>';
      html += '    </div>';
      html += '    <div class="pack-title">' + esc(pack.title) + '</div>';
      html += '    <div class="pack-meta">日期：' + esc(pack.examDate || '未填') + ' · 共 ' + pStats.total + ' 题（已封印 ' + pStats.mastered + ' 题）</div>';
      if (Array.isArray(pack.highlights) && pack.highlights.length > 0) {
        html += '  <div style="font-size:12.5px;font-weight:700;color:#166534;">🌟 ' + renderRich(pack.highlights[0]) + '</div>';
      }
      html += '    <div class="pack-actions">';
      html += '      <button class="nb-btn sm lemon" data-action="go-trainer-scope" data-scope="pack:' + esc(pack.id) + '">✏️ 翻开错题页</button>';
      if (rev) {
        html += '    <button class="nb-btn sm mint" data-action="go-review" data-review-id="' + esc(rev.id) + '">🗂️ 查全卷复盘</button>';
      }
      html += '    </div>';
      html += '  </div>';
    });
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    // Right: 5 Error Tag Radar + Habit Reminders
    html += '<div>';
    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-head"><span class="nb-box-title">🎯 五大丢分病灶雷达（点击直达专练）</span></div>';
    Lab.state.errorTags.forEach(function (tag) {
      var ts = stats.byErrorTag[tag.id] || { total: 0, mastered: 0 };
      var remaining = ts.total - ts.mastered;
      var pct = ts.total > 0 ? Math.round((ts.mastered / ts.total) * 100) : 0;
      html += '<div class="radar-row" data-action="go-trainer-scope" data-scope="tag:' + esc(tag.id) + '">';
      html += '  <div class="radar-top"><span>📌 ' + esc(tag.name) + '</span><span>待攻克 ' + remaining + ' / ' + ts.total + '</span></div>';
      html += '  <div class="nb-progress-track" style="height:10px;margin-bottom:6px;"><div class="nb-progress-fill" style="width:' + pct + '%;background:' + esc(tag.color || '#FDE047') + ';"></div></div>';
      html += '  <div style="font-size:12px;font-weight:700;color:#52525B;">💡 ' + renderRich(tag.tip || tag.description) + '</div>';
      html += '</div>';
    });
    html += '  </div>';

    html += '  <div class="nb-box" style="background:#FEFCE8;">';
    html += '    <div class="nb-box-head"><span class="nb-box-title">🖍️ 考场保分便利贴</span><button class="nb-btn sm" data-action="go-tab" data-tab="cards">背口诀卡 →</button></div>';
    html += '    <ul class="step-list">';
    Lab.state.packs.forEach(function (pack) {
      if (Array.isArray(pack.habitReminders)) {
        pack.habitReminders.slice(0, 2).forEach(function (rem) {
          html += '<li><strong>[' + esc(pack.title.slice(-4)) + ']</strong> ' + renderRich(rem) + '</li>';
        });
      }
    });
    html += '    </ul>';
    html += '  </div>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  }

  /* =========================================================
     2. Trainer (错题手账 — 2-Page Spread + Tap-to-Peel Tapes + PASS Stamp)
     ========================================================= */
  function filterQuestionsByScope(scope, searchStr, progressMap) {
    var filters = { progressMap: progressMap, search: searchStr || '' };
    if (scope === 'unmastered') {
      filters.status = 'unmastered';
    } else if (scope === 'variant') {
      filters.kind = 'variant';
    } else if (scope.indexOf('pack:') === 0) {
      filters.packId = scope.slice(5);
    } else if (scope.indexOf('tag:') === 0) {
      filters.errorTag = scope.slice(4);
    } else if (scope.indexOf('subject:') === 0) {
      filters.subject = scope.slice(8);
    }
    return Lab.getQuestions(filters);
  }

  function rebuildTrainerSession(preferredQid) {
    var progressMap = getProgressMap();
    var matched = filterQuestionsByScope(ui.trainerScope, ui.trainerSearch, progressMap);
    ui.sessionIds = matched.map(function (q) { return q.id; });
    if (preferredQid && ui.sessionIds.indexOf(preferredQid) >= 0) {
      ui.currentQuestionId = preferredQid;
    } else if (ui.sessionIds.length > 0 && ui.sessionIds.indexOf(ui.currentQuestionId) < 0) {
      ui.currentQuestionId = ui.sessionIds[0];
    } else if (ui.sessionIds.length === 0) {
      ui.currentQuestionId = null;
    }
    resetPerQuestionUi(ui.currentQuestionId);
  }

  function resetPerQuestionUi(qid) {
    var st = Store.load();
    var rec = qid && st.progress ? st.progress[qid] : null;
    ui.trainerState = {
      qid: qid,
      peeled: { wrong: false, hint: false, ans: false, sol: false },
      selectedChoice: null,
      fillInput: '',
      fillChecked: null,
      subjectiveDraft: (rec && rec.selfNote) || ''
    };
  }

  function getSessionList() {
    if (!ui.sessionIds || ui.sessionIds.length === 0) {
      rebuildTrainerSession(ui.currentQuestionId);
    }
    var out = [];
    ui.sessionIds.forEach(function (id) {
      var q = Lab.getQuestion(id);
      if (q) out.push(q);
    });
    return out;
  }

  function renderTrainer() {
    var container = document.getElementById('tab-trainer');
    if (!container) return;

    var progressMap = getProgressMap();
    var list = getSessionList();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === ui.currentQuestionId) {
        idx = i;
        break;
      }
    }
    if (idx < 0 && list.length > 0) {
      idx = 0;
      ui.currentQuestionId = list[0].id;
      resetPerQuestionUi(ui.currentQuestionId);
    }
    var q = idx >= 0 ? list[idx] : null;
    if (q && ui.trainerState.qid !== q.id) {
      resetPerQuestionUi(q.id);
    }

    var scopeButtons = [
      { id: 'unmastered', label: '🔥 待清零' },
      { id: 'variant', label: '✨ 只刷变式' },
      { id: 'all', label: '📚 全部 (' + Lab.state.questions.length + ')' }
    ];
    Lab.state.packs.forEach(function (p) {
      var shortName = p.title.replace(/^2026学年(第一学期)?六年级(第一学期)?/, '');
      if (shortName.length > 10) shortName = shortName.slice(-10);
      scopeButtons.push({ id: 'pack:' + p.id, label: shortName });
    });

    var html = '';
    html += '<div class="filter-ribbon">';
    html += '  <div class="filter-pills">';
    scopeButtons.forEach(function (btn) {
      html += '<button class="filter-pill ' + (ui.trainerScope === btn.id ? 'active' : '') + '" data-action="set-trainer-scope" data-scope="' + esc(btn.id) + '">' + esc(btn.label) + '</button>';
    });
    if (ui.trainerScope.indexOf('tag:') === 0) {
      var activeTag = Lab.getErrorTag(ui.trainerScope.slice(4));
      html += '<span class="sticker coral">当前病灶：' + esc(activeTag ? activeTag.shortName : ui.trainerScope) + '</span>';
    }
    html += '    <input id="trainer-search-input" class="nb-input" style="width:170px;padding:5px 9px;" placeholder="搜考点 / 题号..." value="' + esc(ui.trainerSearch) + '">';
    html += '  </div>';
    html += '  <div class="pager-bar">';
    html += '    <button class="nb-btn sm" data-action="trainer-refresh">🔄 刷新队列</button>';
    html += '    <button class="nb-btn sm" data-action="trainer-prev">← 上一页</button>';
    html += '    <span class="pager-label">第 ' + (list.length ? (idx + 1) : 0) + ' / ' + list.length + ' 页</span>';
    html += '    <button class="nb-btn sm" data-action="trainer-next">下一页 →</button>';
    html += '  </div>';
    html += '</div>';

    if (!q) {
      html += '<div class="nb-box" style="text-align:center;padding:36px 20px;">';
      html += '  <div style="font-size:36px;margin-bottom:8px;">🎉</div>';
      html += '  <h2 style="font-size:20px;font-weight:900;margin-bottom:8px;">当前筛选夹里没有题目啦！</h2>';
      html += '  <p style="font-size:13.5px;font-weight:700;color:#52525B;margin-bottom:14px;">如果待清零已全部封印，可以点下方按钮切到「全部」或「只刷变式」复刷巩固。</p>';
      html += '  <button class="nb-btn lemon" data-action="set-trainer-scope" data-scope="all">查看全部 ' + Lab.state.questions.length + ' 题</button>';
      html += '</div>';
      container.innerHTML = html;
      return;
    }

    var pack = Lab.getPack(q.packId) || { title: q.packId };
    var sub = Lab.getSubject(q.subject) || { name: q.subject, icon: '📘' };
    var status = getQuestionStatus(q, progressMap);
    var rec = progressMap[q.id] || {};
    var stampClass = status === 'mastered' ? 'stamped' : (status === 'learning' ? 'learning' : '');
    var stampText = status === 'mastered' ? 'PASS · 已封印!' : (status === 'learning' ? 'REVIEW · 复刷中' : 'PENDING · 待破译');

    html += '<div class="spread-grid">';

    // LEFT PAGE: Question Stem, Image, Interactive Attempt, Stamp Actions
    html += '<div class="page-col">';
    html += '  <div class="stamp-seal ' + stampClass + '">' + stampText + '</div>';
    html += '  <div class="tag-row tag-row-stamped">';
    html += '    <span class="nb-tag sky">' + esc(sub.icon + ' ' + sub.name) + '</span>';
    html += '    <span class="nb-tag ' + (q.kind === 'variant' ? 'var' : 'orig') + '">' + (q.kind === 'variant' ? '✨ 举一反三变式' : '🔥 原卷错题') + '</span>';
    html += '    <span class="nb-tag src">' + esc(q.sourceNo || q.id) + '</span>';
    html += '    <span class="nb-tag lav">' + renderRich(q.topic || '核心考点') + '</span>';
    if (q.scoreLost) {
      html += '  <span class="nb-tag peach">' + esc(q.scoreLost) + '</span>';
    }
    html += '  </div>';

    if (q.passage) {
      html += '  <div class="passage-card"><div class="passage-title">📖 原文材料节选</div><div>' + renderRich(q.passage) + '</div></div>';
    }

    html += '  <div class="stem-card">';
    html += '    <div style="font-size:12px;font-weight:800;color:#52525B;margin-bottom:6px;">出处：' + esc(pack.title) + '</div>';
    html += '    <div>' + renderRich(q.stem) + '</div>';
    html += '  </div>';

    if (q.stemImage) {
      html += '  <div class="img-sticker" data-action="zoom-image" data-src="' + esc(q.stemImage) + '" data-caption="' + esc(q.sourceNo || '') + '">';
      html += '    <img src="' + esc(q.stemImage) + '" alt="' + esc(q.sourceNo || '') + '">';
      html += '    <div class="img-caption">🔍 点击放大题目原图</div>';
      html += '  </div>';
    }

    // Question type interactive zone
    if (q.questionType === 'choice' && Array.isArray(q.options) && q.options.length > 0) {
      html += '  <div class="nb-opts">';
      q.options.forEach(function (opt) {
        var picked = ui.trainerState.selectedChoice === opt.key;
        var isRight = Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.indexOf(opt.key) >= 0;
        var cls = 'nb-opt';
        if (picked) cls += isRight ? ' correct' : ' wrong';
        html += '    <button class="' + cls + '" data-action="trainer-pick-choice" data-key="' + esc(opt.key) + '">';
        html += '      <span>' + esc(opt.key) + '.</span><span>' + renderRich(opt.text) + '</span>';
        html += '    </button>';
      });
      html += '  </div>';
      if (ui.trainerState.selectedChoice) {
        var pickedOpt = q.options.filter(function (o) { return o.key === ui.trainerState.selectedChoice; })[0];
        var okChoice = Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.indexOf(ui.trainerState.selectedChoice) >= 0;
        html += '  <div class="feedback-banner ' + (okChoice ? 'ok' : 'bad') + '">';
        html += (okChoice ? '✅ 选择正确！(+15 XP) ' : '❌ 这项有陷阱：') + renderRich((pickedOpt && pickedOpt.feedback) || (okChoice ? q.takeaway : '请对比右侧防错提示再选一次'));
        html += '  </div>';
      }
    } else if (q.questionType === 'fill') {
      html += '  <div class="fill-box">';
      html += '    <input id="trainer-fill-input" class="nb-input" placeholder="输入你的答案（例如 3 或 -5/2 或诗句）..." value="' + esc(ui.trainerState.fillInput) + '">';
      html += '    <button class="nb-btn lemon" data-action="trainer-check-fill">核对答案</button>';
      html += '  </div>';
      if (ui.trainerState.fillChecked === true) {
        html += '  <div class="feedback-banner ok">✅ 完全正确！(+15 XP) 点击下方「盖印 PASS」或直接做下一页吧。</div>';
      } else if (ui.trainerState.fillChecked === false) {
        html += '  <div class="feedback-banner bad">⚠️ 和标准写法不完全一致。可以再试一次，或点击右侧「标准答案胶带」核对等价写法！</div>';
      }
    } else {
      // Subjective / Essay with rubric checklist
      if (Array.isArray(q.rubric) && q.rubric.length > 0) {
        var savedChecks = Array.isArray(rec.checklistChecked) ? rec.checklistChecked : [];
        html += '  <div class="rubric-box">';
        html += '    <div class="rubric-title">📋 主观题采分点清单（先口述/打腹稿，自检打钩）</div>';
        q.rubric.forEach(function (item, rIdx) {
          var chk = savedChecks.indexOf(rIdx) >= 0 ? 'checked' : '';
          html += '    <label class="check-row"><input type="checkbox" data-action="trainer-check-rubric" data-idx="' + rIdx + '" ' + chk + '><span>' + renderRich(item) + '</span></label>';
        });
        html += '  </div>';
      }
    }

    // Stamp & Note Actions
    html += '  <div class="stamp-actions">';
    html += '    <button class="nb-btn mint" data-action="mark-status" data-status="mastered">✅ 盖印 PASS (封印 +25 XP)</button>';
    html += '    <button class="nb-btn peach" data-action="mark-status" data-status="learning">🔄 标为再刷 (+10 XP)</button>';
    if (status !== 'fresh') {
      html += '  <button class="nb-btn sm" data-action="mark-status" data-status="fresh">重置印章</button>';
    }
    html += '  </div>';

    html += '  <div>';
    html += '    <div style="font-size:12.5px;font-weight:900;margin-bottom:5px;">✍️ 我的手账笔记 / 错因反思（自动保存）</div>';
    html += '    <textarea id="trainer-note-input" class="nb-textarea" placeholder="写下这次差点踩坑的点、或者默写时易错字...">' + esc(ui.trainerState.subjectiveDraft) + '</textarea>';
    html += '    <div style="margin-top:6px;display:flex;justify-content:flex-end;">';
    html += '      <button class="nb-btn sm sky" data-action="save-note">💾 保存手账笔记</button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>'; // end left page

    // RIGHT PAGE: Tap-to-Peel Highlighter Tapes + Variant/Original Jump
    html += '<div class="page-col">';
    html += '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">';
    html += '    <div style="font-size:17px;font-weight:900;">🕵️ 右页 · 撕开胶带自检区</div>';
    html += '    <div class="pager-bar">';
    html += '      <button class="nb-btn sm lemon" data-action="peel-all-tapes" data-open="1">全部撕开</button>';
    html += '      <button class="nb-btn sm" data-action="peel-all-tapes" data-open="0">贴回重背</button>';
    html += '    </div>';
    html += '  </div>';

    // Tape 1: Student Wrong & Diagnosis
    html += renderTapeBox('wrong', 'warn', '① 原卷错因档案', '👆 点我撕开胶带 · 看当时怎么错的',
      '<div><strong>原卷情况：</strong>' + renderRich(q.studentWrong || '重点变式巩固题') + '</div>' +
      '<div style="margin-top:6px;"><strong>精准诊断：</strong>' + renderRich(q.diagnosis || '对照下方的思路口诀巩固同类题。') + '</div>'
    );

    // Tape 2: Hints
    var hintsHtml = '';
    if (Array.isArray(q.hints) && q.hints.length > 0) {
      hintsHtml = '<ol class="step-list">' + q.hints.map(function (h) { return '<li>' + renderRich(h) + '</li>'; }).join('') + '</ol>';
    } else {
      hintsHtml = '<div>先圈出题干关键词，再分步列式/分点作答。</div>';
    }
    html += renderTapeBox('hint', 'hint', '② 分步思路提示（先遮着想 10 秒）', '👆 点我撕开思路提示 · 不直接剧透答案', hintsHtml);

    // Tape 3: Answer + Takeaway
    var ansRichHtml = formatAnswerRich(q.acceptedAnswers);
    html += renderTapeBox('ans', 'ans', '③ 标准答案 & 一句话防错口诀', '👆 点我撕开标准答案与防错口诀',
      '<div style="font-size:15px;font-weight:900;margin-bottom:6px;">标准答案：' + ansRichHtml + '</div>' +
      '<div style="background:#ECFDF5;border:2px solid #18181B;border-radius:8px;padding:8px 10px;">💡 <strong>防错口诀：</strong>' + renderRich(q.takeaway || '') + '</div>'
    );

    // Tape 4: Full Solution + Method Cards
    var mcHtml = '';
    if (Array.isArray(q.methodCardIds) && q.methodCardIds.length > 0) {
      mcHtml = '<div style="margin-top:10px;padding-top:8px;border-top:2px dashed #18181B;"><strong>关联口诀贴纸：</strong><br>';
      q.methodCardIds.forEach(function (cid) {
        var card = Lab.getMethodCard(cid);
        if (card) {
          mcHtml += '<button class="method-chip" data-action="go-tab" data-tab="cards">🔖 ' + esc(card.title) + '</button>';
        }
      });
      mcHtml += '</div>';
    }
    var solImgHtml = '';
    if (q.image) {
      solImgHtml = '<div class="img-sticker" style="margin-top:10px;" data-action="zoom-image" data-src="' + esc(q.image) + '" data-caption="' + esc(q.imageCaption || q.topic) + '">' +
        '<img src="' + esc(q.image) + '" alt="' + esc(q.imageCaption || q.topic) + '">' +
        '<div class="img-caption">🔍 点击放大图解：' + renderRich(q.imageCaption || q.sourceNo) + '</div>' +
        '</div>';
    }
    html += renderTapeBox('sol', 'sol', '④ 完整规范解析 & 关联方法卡', '👆 点我撕开完整规范解析步骤（含图解）',
      '<div>' + renderRich(q.solution || '') + '</div>' + solImgHtml + mcHtml
    );

    // Variants / Parent Question Quick Jump
    if (q.kind === 'original') {
      var variants = Lab.getVariantsFor(q.id);
      if (variants.length > 0) {
        html += '<div class="nb-box" style="margin-top:12px;margin-bottom:0;background:#ECFDF5;">';
        html += '  <div style="font-size:13px;font-weight:900;margin-bottom:8px;">✨ 配套举一反三变式（' + variants.length + ' 题）</div>';
        html += '  <div class="pager-bar">';
        variants.forEach(function (v, vIdx) {
          var vDone = getQuestionStatus(v, progressMap) === 'mastered';
          html += '    <button class="nb-btn sm ' + (vDone ? 'mint' : 'lemon') + '" data-action="jump-question" data-qid="' + esc(v.id) + '">' + (vDone ? '✅ ' : '→ ') + '变式 ' + (vIdx + 1) + '</button>';
        });
        html += '  </div>';
        html += '</div>';
      }
    } else if (q.parentId) {
      var parentQ = Lab.getOriginalFor(q);
      if (parentQ) {
        html += '<div class="nb-box" style="margin-top:12px;margin-bottom:0;background:#FFF1F2;">';
        html += '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">';
        html += '    <span style="font-size:13px;font-weight:900;">🔥 对应原卷母题：' + esc(parentQ.sourceNo + ' · ' + parentQ.topic) + '</span>';
        html += '    <button class="nb-btn sm coral" data-action="jump-question" data-qid="' + esc(parentQ.id) + '">回看原题 →</button>';
        html += '  </div>';
        html += '</div>';
      }
    }

    html += '</div>'; // end right page
    html += '</div>'; // end spread-grid

    container.innerHTML = html;
  }

  function renderTapeBox(key, headTone, title, coverText, bodyHtml) {
    var peeled = !!ui.trainerState.peeled[key];
    return (
      '<div class="tape-box ' + (peeled ? 'peeled' : 'sealed') + '">' +
      '  <div class="tape-head ' + esc(headTone) + '">' +
      '    <span>' + esc(title) + '</span>' +
      '    <button class="nb-btn sm" data-action="toggle-tape" data-tape="' + esc(key) + '">' + (peeled ? '贴回胶带' : '撕开') + '</button>' +
      '  </div>' +
      '  <div class="tape-cover" data-action="toggle-tape" data-tape="' + esc(key) + '">' + esc(coverText) + '</div>' +
      '  <div class="tape-body">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     2.5 Correct Questions Review (正确题巩固)
     ========================================================= */
  function getAllCorrectItems() {
    var out = [];
    (Lab.state.reviews || []).forEach(function (rev) {
      var secMap = {};
      (rev.sections || []).forEach(function (sec) { secMap[sec.id] = sec; });
      (rev.items || []).forEach(function (item) {
        if (item.status === 'correct') {
          out.push({
            key: rev.id + '::' + item.id,
            review: rev,
            section: secMap[item.section] || null,
            item: item
          });
        }
      });
    });
    return out;
  }

  function getFilteredCorrectEntries(allEntries) {
    var st = Store.load();
    var revMap = st.correctReviewed || {};
    var kw = String(ui.correct.search || '').trim().toLowerCase();
    return allEntries.filter(function (entry) {
      var isDone = !!(revMap[entry.review.id] && revMap[entry.review.id][entry.item.id]);
      if (ui.correct.scope === 'unreviewed' && isDone) return false;
      if (ui.correct.scope.indexOf('review:') === 0 && entry.review.id !== ui.correct.scope.slice(7)) return false;
      if (kw) {
        var hay = [entry.review.title, entry.item.title, entry.item.prompt, entry.item.answer].join(' ').toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
  }

  function rebuildCorrectSession(preferredKey) {
    var matched = getFilteredCorrectEntries(getAllCorrectItems());
    ui.correct.sessionKeys = matched.map(function (e) { return e.key; });
    if (preferredKey && ui.correct.sessionKeys.indexOf(preferredKey) >= 0) {
      ui.correct.currentKey = preferredKey;
    } else if (ui.correct.sessionKeys.length > 0 && ui.correct.sessionKeys.indexOf(ui.correct.currentKey) < 0) {
      ui.correct.currentKey = ui.correct.sessionKeys[0];
    } else if (ui.correct.sessionKeys.length === 0) {
      ui.correct.currentKey = null;
    }
    ui.correct.peeled = { student: false, ans: false };
  }

  function renderCorrect() {
    var container = document.getElementById('tab-correct');
    if (!container) return;

    var allEntries = getAllCorrectItems();
    var entryMap = {};
    allEntries.forEach(function (e) { entryMap[e.key] = e; });

    var st = Store.load();
    var revMap = st.correctReviewed || {};
    var totalDone = allEntries.filter(function (e) {
      return !!(revMap[e.review.id] && revMap[e.review.id][e.item.id]);
    }).length;

    if (!ui.correct.sessionKeys || ui.correct.sessionKeys.length === 0) {
      rebuildCorrectSession(ui.correct.currentKey);
    }
    var list = ui.correct.sessionKeys.map(function (k) { return entryMap[k]; }).filter(Boolean);
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === ui.correct.currentKey) { idx = i; break; }
    }
    if (idx < 0 && list.length > 0) {
      idx = 0;
      ui.correct.currentKey = list[0].key;
    }
    var cur = idx >= 0 ? list[idx] : null;

    var html = '';
    html += '<div class="section-head">';
    html += '  <div><h1 class="section-title">🌟 正确题巩固复习夹（已稳固 ' + totalDone + ' / ' + allEntries.length + ' 题）</h1><p class="section-sub">做对的题也要定期抽查保持手感！答案默认用胶带遮住，先自己口述/心算一遍再撕开核对。</p></div>';
    html += '</div>';

    html += '<div class="filter-ribbon">';
    html += '  <div class="filter-pills">';
    html += '    <button class="filter-pill ' + (ui.correct.scope === 'unreviewed' ? 'active' : '') + '" data-action="set-correct-scope" data-scope="unreviewed">🔥 待巩固 (' + (allEntries.length - totalDone) + ')</button>';
    html += '    <button class="filter-pill ' + (ui.correct.scope === 'all' ? 'active' : '') + '" data-action="set-correct-scope" data-scope="all">🌟 全部 (' + allEntries.length + ')</button>';
    (Lab.state.reviews || []).forEach(function (rev) {
      var shortName = rev.title.replace(/^2026学年(第一学期)?六年级(第一学期)?/, '');
      if (shortName.length > 10) shortName = shortName.slice(-10);
      html += '  <button class="filter-pill ' + (ui.correct.scope === 'review:' + rev.id ? 'active' : '') + '" data-action="set-correct-scope" data-scope="review:' + esc(rev.id) + '">' + esc(shortName) + '</button>';
    });
    html += '    <input id="correct-search-input" class="nb-input" style="width:160px;padding:5px 9px;" placeholder="搜题号 / 考点..." value="' + esc(ui.correct.search) + '">';
    html += '  </div>';
    html += '  <div class="pager-bar">';
    html += '    <button class="nb-btn sm peach" data-action="correct-random">🎲 随机抽题</button>';
    html += '    <button class="nb-btn sm" data-action="correct-prev">← 上一页</button>';
    html += '    <span class="pager-label">第 ' + (list.length ? (idx + 1) : 0) + ' / ' + list.length + ' 页</span>';
    html += '    <button class="nb-btn sm" data-action="correct-next">下一页 →</button>';
    html += '  </div>';
    html += '</div>';

    if (!cur) {
      html += '<div class="nb-box" style="text-align:center;padding:34px 20px;">';
      html += '  <div style="font-size:36px;margin-bottom:8px;">🏆</div>';
      html += '  <h2 style="font-size:20px;font-weight:900;margin-bottom:8px;">当前筛选夹里没有待巩固的正确题啦！</h2>';
      html += '  <button class="nb-btn mint" data-action="set-correct-scope" data-scope="all">查看全部 ' + allEntries.length + ' 道正确题</button>';
      html += '</div>';
      container.innerHTML = html;
      return;
    }

    var item = cur.item;
    var rev = cur.review;
    var sec = cur.section;
    var sub = Lab.getSubject(rev.subject) || { name: rev.subject, icon: '📘' };
    var isDone = !!(revMap[rev.id] && revMap[rev.id][item.id]);

    html += '<div class="spread-grid">';

    // LEFT PAGE
    html += '<div class="page-col">';
    html += '  <div class="stamp-seal ' + (isDone ? 'stamped' : '') + '">' + (isDone ? 'PASS · 已稳固!' : 'REVIEW · 待抽查') + '</div>';
    html += '  <div class="tag-row tag-row-stamped">';
    html += '    <span class="nb-tag var">' + esc(sub.icon + ' ' + sub.name) + ' · 原卷做对</span>';
    html += '    <span class="nb-tag src">' + esc(item.title) + '</span>';
    html += '  </div>';

    if (sec && Array.isArray(sec.refParagraphs) && sec.refParagraphs.length > 0) {
      html += '  <details style="margin-bottom:12px;"><summary class="nb-btn sm sky" style="margin-bottom:8px;">📖 展开本大题完整阅读材料（' + esc(sec.refTitle || '参考材料') + '）</summary>';
      html += '    <div class="passage-card" style="margin-bottom:0;max-height:280px;overflow-y:auto;">';
      sec.refParagraphs.forEach(function (p) {
        html += '      <p style="margin-bottom:6px;">' + renderRich(p) + '</p>';
      });
      html += '    </div>';
      html += '  </details>';
    }

    html += '  <div class="stem-card">';
    html += '    <div style="font-size:12px;font-weight:800;color:#52525B;margin-bottom:6px;">出处：' + esc(rev.title) + '</div>';
    html += '    <div>' + renderRich(item.prompt || '') + '</div>';
    html += '  </div>';

    if (Array.isArray(item.options) && item.options.length > 0) {
      html += '  <div class="nb-opts">';
      item.options.forEach(function (op) {
        html += '    <div class="nb-opt" style="cursor:default;"><span>' + renderRich(op) + '</span></div>';
      });
      html += '  </div>';
    }

    html += '  <div class="stamp-actions">';
    html += '    <button class="nb-btn ' + (isDone ? 'mint' : 'lemon') + '" data-action="toggle-correct-done" data-review-id="' + esc(rev.id) + '" data-item-id="' + esc(item.id) + '">' + (isDone ? '✅ 已盖印稳固（点击撤销）' : '✅ 盖印 · 已稳固 (+15 XP)') + '</button>';
    html += '  </div>';
    html += '</div>';

    // RIGHT PAGE: Tap-to-peel tapes
    html += '<div class="page-col">';
    html += '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">';
    html += '    <div style="font-size:17px;font-weight:900;">🕵️ 右页 · 撕开胶带核对</div>';
    html += '    <div class="pager-bar">';
    html += '      <button class="nb-btn sm lemon" data-action="correct-peel-all" data-open="1">全部撕开</button>';
    html += '      <button class="nb-btn sm" data-action="correct-peel-all" data-open="0">贴回重测</button>';
    html += '    </div>';
    html += '  </div>';

    html += renderCorrectTape('student', 'hint', '① 我当时原卷的满分作答', '👆 先自己重做一遍，再点我撕开原卷答案',
      '<div style="font-size:14.5px;font-weight:800;">' + renderRich(item.student || '') + '</div>'
    );
    html += renderCorrectTape('ans', 'ans', '② 标准答案 & 巩固要点', '👆 点我撕开标准答案与解析要点',
      '<div style="font-size:15px;font-weight:900;margin-bottom:6px;">标准答案：' + renderRich(item.answer || '') + '</div>' +
      (item.analysis ? '<div style="background:#ECFDF5;border:2px solid #18181B;border-radius:8px;padding:8px 10px;">💡 <strong>亮点与要点：</strong>' + renderRich(item.analysis) + '</div>' : '')
    );

    html += '</div>';
    html += '</div>';
    container.innerHTML = html;
  }

  function renderCorrectTape(key, headTone, title, coverText, bodyHtml) {
    var peeled = !!ui.correct.peeled[key];
    return (
      '<div class="tape-box ' + (peeled ? 'peeled' : 'sealed') + '">' +
      '  <div class="tape-head ' + esc(headTone) + '">' +
      '    <span>' + esc(title) + '</span>' +
      '    <button class="nb-btn sm" data-action="correct-toggle-tape" data-tape="' + esc(key) + '">' + (peeled ? '贴回胶带' : '撕开') + '</button>' +
      '  </div>' +
      '  <div class="tape-cover" data-action="correct-toggle-tape" data-tape="' + esc(key) + '">' + esc(coverText) + '</div>' +
      '  <div class="tape-body">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  /* =========================================================
     3. Reviews (历史全卷逐题复盘)
     ========================================================= */
  function renderReviews() {
    var container = document.getElementById('tab-reviews');
    if (!container) return;

    var reviews = Lab.state.reviews;
    if (reviews.length === 0) {
      container.innerHTML = '<div class="nb-box">暂无历史试卷复盘记录。</div>';
      return;
    }
    if (!ui.reviews.selectedId || !Lab.getReview(ui.reviews.selectedId)) {
      ui.reviews.selectedId = reviews[0].id;
    }
    var rev = Lab.getReview(ui.reviews.selectedId);
    var st = Store.load();
    var revMasteredMap = (st.reviewMastered && st.reviewMastered[rev.id]) || {};
    var revChecklistMap = (st.reviewChecklist && st.reviewChecklist[rev.id]) || {};

    var html = '';
    html += '<div class="section-head">';
    html += '  <div><h1 class="section-title">🗂️ 历史全卷逐题档案库</h1><p class="section-sub">切换试卷查看满分题与失分题，支持自测胶带遮盖答案与一键跳转变式题。</p></div>';
    html += '  <div class="pager-bar">';
    html += '    <button class="nb-btn ' + (ui.reviews.tapeMode ? 'lemon' : '') + '" data-action="toggle-review-tape">' + (ui.reviews.tapeMode ? '👀 取消胶带遮盖' : '🖍️ 开启自测胶带模式') + '</button>';
    html += '    <button class="nb-btn mint" data-action="print-current-review">🖨️ 打印当前全卷复盘</button>';
    html += '  </div>';
    html += '</div>';

    // Exam Switcher Cards
    html += '<div class="review-exam-grid">';
    reviews.forEach(function (r) {
      var active = r.id === rev.id;
      html += '<button class="review-exam-btn ' + (active ? 'active' : '') + '" data-action="select-review" data-review-id="' + esc(r.id) + '">';
      html += '  <div class="review-exam-title">' + esc(r.title) + '</div>';
      html += '  <div class="review-exam-meta">日期：' + esc(r.examDate || '') + ' · 得分：' + esc(r.scoreDisplay || '') + ' · 共 ' + (r.items ? r.items.length : 0) + ' 题</div>';
      html += '</button>';
    });
    html += '</div>';

    // Review Summary & KPIs
    html += '<div class="nb-box" style="background:#FEFCE8;">';
    html += '  <div class="nb-box-head">';
    html += '    <div><div class="nb-box-title">' + esc(rev.title + ' · ' + (rev.subtitle || '完整解析与错题复盘')) + '</div><div style="font-size:12.5px;font-weight:700;color:#52525B;">' + esc(rev.studentInfo || '') + ' · ' + esc(rev.scoreSub || '') + '</div></div>';
    html += '    <div class="sticker lemon" style="font-size:16px;">得分：' + esc(rev.scoreDisplay) + '</div>';
    html += '  </div>';
    if (rev.note) {
      html += '  <div style="font-size:13.5px;font-weight:700;background:#FFFFFF;border:2px solid #18181B;border-radius:10px;padding:10px 12px;">📌 ' + renderRich(rev.note) + '</div>';
    }
    html += '</div>';

    if (Array.isArray(rev.kpis) && rev.kpis.length > 0) {
      var tones = ['mint', 'lemon', 'coral', 'sky'];
      html += '<div class="kpi-grid">';
      rev.kpis.forEach(function (k, kIdx) {
        html += '<div class="kpi-tile ' + tones[kIdx % tones.length] + '"><div class="kpi-label">' + esc(k.label) + '</div><div class="kpi-num" style="font-size:24px;">' + esc(k.value) + '</div></div>';
      });
      html += '</div>';
    }

    // Module Bars
    if (Array.isArray(rev.moduleBars) && rev.moduleBars.length > 0) {
      html += '<div class="nb-box"><div class="nb-box-title" style="margin-bottom:10px;">📊 四大板块得分拆解</div><div class="module-bar-list">';
      rev.moduleBars.forEach(function (mb) {
        html += '<div>';
        html += '  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;margin-bottom:4px;gap:8px;flex-wrap:wrap;"><span>' + esc(mb.name) + '</span><span>' + esc(mb.scoreText) + '</span></div>';
        html += '  <div class="nb-progress-track" style="height:12px;"><div class="nb-progress-fill" style="width:' + Number(mb.pct || 0) + '%;background:' + esc(mb.color || '#6EE7B7') + ';"></div></div>';
        if (mb.detail) html += '<div style="font-size:12px;font-weight:700;color:#52525B;margin-top:3px;">' + renderRich(mb.detail) + '</div>';
        html += '</div>';
      });
      html += '</div></div>';
    }

    // Visual Charts if present
    var allCharts = [].concat(rev.charts || []).concat(rev.extraCharts || []);
    if (allCharts.length > 0) {
      html += '<div class="chart-gallery">';
      allCharts.forEach(function (ch) {
        html += '<div class="img-sticker" style="margin-bottom:0;" data-action="zoom-image" data-src="' + esc(ch.src) + '" data-caption="' + esc(ch.caption || ch.title || '图解预览') + '">';
        if (ch.title) html += '<div style="font-size:13px;font-weight:900;margin-bottom:6px;text-align:center;">' + esc(ch.title) + '</div>';
        html += '  <img src="' + esc(ch.src) + '" alt="' + esc(ch.caption || ch.title || '图表') + '">';
        html += '  <div class="img-caption">🔍 ' + renderRich(ch.caption || '') + '</div>';
        html += '</div>';
      });
      html += '</div>';
    }

    // Filter Bar & Section Jumps
    var items = rev.items || [];
    var wrongCount = items.filter(function (it) { return it.status === 'wrong' || it.status === 'partial' || it.status === 'essay'; }).length;
    html += '<div class="filter-ribbon">';
    html += '  <div class="filter-pills">';
    html += '    <button class="filter-pill ' + (ui.reviews.filter === 'all' ? 'active' : '') + '" data-action="set-review-filter" data-filter="all">全部 (' + items.length + ')</button>';
    html += '    <button class="filter-pill ' + (ui.reviews.filter === 'need' ? 'active' : '') + '" data-action="set-review-filter" data-filter="need">只看扣分/待练 (' + wrongCount + ')</button>';
    html += '    <button class="filter-pill ' + (ui.reviews.filter === 'correct' ? 'active' : '') + '" data-action="set-review-filter" data-filter="correct">只看满分题</button>';
    html += '  </div>';
    html += '  <div class="pager-bar">';
    (rev.sections || []).forEach(function (sec, sIdx) {
      html += '    <button class="nb-btn sm" data-action="scroll-review-sec" data-sec="' + esc(sec.id) + '">板块' + (sIdx + 1) + '</button>';
    });
    html += '  </div>';
    html += '</div>';

    // Sections & Items
    (rev.sections || []).forEach(function (sec) {
      var secItems = items.filter(function (it) {
        if (it.section !== sec.id) return false;
        if (ui.reviews.filter === 'need') return it.status !== 'correct';
        if (ui.reviews.filter === 'correct') return it.status === 'correct';
        return true;
      });
      if (secItems.length === 0) return;

      html += '<div id="rev-sec-' + esc(sec.id) + '" class="nb-box" style="background:#FFFFFF;">';
      html += '  <div style="border-bottom:2.5px solid #18181B;padding-bottom:8px;margin-bottom:14px;">';
      html += '    <h2 style="font-size:17px;font-weight:900;">' + esc(sec.title) + '</h2>';
      if (sec.summary) html += '<div style="font-size:12.5px;font-weight:700;color:#52525B;">' + renderRich(sec.summary) + '</div>';
      html += '  </div>';

      if (Array.isArray(sec.refParagraphs) && sec.refParagraphs.length > 0) {
        html += '  <div class="passage-card"><div class="passage-title">📜 ' + esc(sec.refTitle || '参考材料') + '</div>';
        sec.refParagraphs.forEach(function (p) {
          html += '    <p style="margin-bottom:6px;">' + renderRich(p) + '</p>';
        });
        html += '  </div>';
      }

      secItems.forEach(function (item) {
        var isNeed = item.status !== 'correct';
        var itemMastered = !!revMasteredMap[item.id];
        var key = rev.id + ':' + item.id;
        var isPeeled = !ui.reviews.tapeMode || !!ui.reviews.peeledItems[key];

        html += '<div class="review-item-card ' + (isNeed ? 'wrong-item' : '') + '">';
        html += '  <div class="review-item-head">';
        html += '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">';
        html += '      <span class="nb-tag ' + (item.status === 'correct' ? 'var' : (item.status === 'wrong' ? 'orig' : 'peach')) + '">' + esc(item.badge || item.status) + '</span>';
        html += '      <strong style="font-size:14.5px;">' + renderRich(item.title) + '</strong>';
        html += '    </div>';
        html += '    <div class="pager-bar">';
        if (isNeed) {
          html += '      <button class="nb-btn sm ' + (itemMastered ? 'mint' : '') + '" data-action="toggle-review-mastered" data-review-id="' + esc(rev.id) + '" data-item-id="' + esc(item.id) + '">' + (itemMastered ? '✅ 已订正掌握' : '☐ 标为已订正') + '</button>';
        }
        if (item.trainerQuestionId) {
          html += '      <button class="nb-btn sm lemon" data-action="jump-question" data-qid="' + esc(item.trainerQuestionId) + '">✏️ 去练原题/变式</button>';
        }
        html += '    </div>';
        html += '  </div>';

        if (item.prompt) {
          html += '  <div style="font-size:14px;font-weight:700;margin-bottom:8px;">' + renderRich(item.prompt) + '</div>';
        }
        if (Array.isArray(item.options) && item.options.length > 0) {
          html += '  <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:13.5px;margin-bottom:8px;">';
          item.options.forEach(function (op) {
            html += '    <span class="nb-tag">' + renderRich(op) + '</span>';
          });
          html += '  </div>';
        }
        if (item.image) {
          html += '  <div class="img-sticker" data-action="zoom-image" data-src="' + esc(item.image) + '" data-caption="' + esc(item.title) + '"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '"><div class="img-caption">🔍 点击放大图解</div></div>';
        }

        html += '  <div style="font-size:13px;font-weight:800;color:#52525B;margin-bottom:8px;">你的原卷作答：' + renderRich(item.student || '（未记录）') + '</div>';

        html += '  <div class="tape-box ' + (isPeeled ? 'peeled' : 'sealed') + '" style="margin-bottom:0;">';
        if (ui.reviews.tapeMode) {
          html += '    <div class="tape-head rev"><span>标准答案与解析</span><button class="nb-btn sm" data-action="toggle-review-item-tape" data-key="' + esc(key) + '">' + (isPeeled ? '贴回胶带' : '撕开') + '</button></div>';
          html += '    <div class="tape-cover" data-action="toggle-review-item-tape" data-key="' + esc(key) + '">👆 自测模式：先自己重想一遍答案，再点我撕开！</div>';
        }
        html += '    <div class="tape-body" style="background:#F8FAFC;">';
        html += '      <div><strong>标准答案：</strong>' + renderRich(item.answer || '') + '</div>';
        if (item.analysis) html += '<div style="margin-top:5px;"><strong>详细解析：</strong>' + renderRich(item.analysis) + '</div>';
        if (item.errorNote) html += '<div style="margin-top:5px;color:#BE123C;"><strong>错因诊断：</strong>' + renderRich(item.errorNote) + '</div>';
        if (item.tip) html += '<div style="margin-top:5px;color:#15803D;"><strong>防错提示：</strong>' + renderRich(item.tip) + '</div>';
        html += '    </div>';
        html += '  </div>';
        html += '</div>';
      });

      html += '</div>';
    });

    // Training Plan
    if (Array.isArray(rev.trainingPlan) && rev.trainingPlan.length > 0) {
      html += '<div class="nb-box" style="background:#ECFDF5;">';
      html += '  <div class="nb-box-title" style="margin-bottom:12px;">🗓️ 考后分阶段突破行动表</div>';
      rev.trainingPlan.forEach(function (stage) {
        html += '  <div style="margin-bottom:12px;">';
        html += '    <div style="font-size:14px;font-weight:900;margin-bottom:6px;">' + renderRich(stage.week) + '</div>';
        (stage.items || []).forEach(function (it) {
          var checked = !!revChecklistMap[it.id];
          html += '    <label class="check-row"><input type="checkbox" data-action="toggle-review-plan" data-review-id="' + esc(rev.id) + '" data-item-id="' + esc(it.id) + '" ' + (checked ? 'checked' : '') + '><span>' + renderRich(it.text) + '</span></label>';
        });
        html += '  </div>';
      });
      html += '</div>';
    }

    container.innerHTML = html;
  }

  /* =========================================================
     4. Sprint (10分微测)
     ========================================================= */
  function stopSprintTimer() {
    if (ui.sprint.timerHandle) {
      clearInterval(ui.sprint.timerHandle);
      ui.sprint.timerHandle = null;
    }
  }

  function startSprintTimer() {
    stopSprintTimer();
    if (!ui.sprint.timerEnabled) return;
    ui.sprint.timerHandle = setInterval(function () {
      ui.sprint.secondsLeft--;
      var clockEl = document.getElementById('sprint-clock');
      if (clockEl) clockEl.textContent = formatClock(Math.max(0, ui.sprint.secondsLeft));
      if (ui.sprint.secondsLeft <= 0) {
        stopSprintTimer();
        finishSprint();
      }
    }, 1000);
  }

  function formatClock(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function buildSprintPresetIds(presetKey) {
    var progressMap = getProgressMap();
    var all = Lab.state.questions.slice();
    var pool = [];
    if (presetKey === 'unmastered') {
      pool = Lab.getQuestions({ status: 'unmastered', progressMap: progressMap });
    } else if (presetKey === 'math-var') {
      pool = Lab.getQuestions({ subject: 'math', kind: 'variant', progressMap: progressMap });
    } else if (presetKey === 'cn-var') {
      pool = Lab.getQuestions({ subject: 'chinese', kind: 'variant', progressMap: progressMap });
    } else if (presetKey === 'en-var') {
      pool = Lab.getQuestions({ subject: 'english', kind: 'variant', progressMap: progressMap });
    } else if (presetKey === 'calc-tag') {
      pool = Lab.getQuestions({ errorTag: 'calc-slip', progressMap: progressMap });
      if (pool.length < 4) pool = pool.concat(Lab.getQuestions({ errorTag: 'read-careless', progressMap: progressMap }));
    } else {
      pool = all;
    }
    if (pool.length === 0) pool = all;
    var unm = pool.filter(function (q) { return getQuestionStatus(q, progressMap) !== 'mastered'; });
    var picked = (unm.length >= 4 ? unm : pool).slice(0, 6);
    return picked.map(function (q) { return q.id; });
  }

  function startSprint(presetKey, label) {
    var ids = buildSprintPresetIds(presetKey);
    if (ids.length === 0) {
      showToast('当前题库为空，无法组卷');
      return;
    }
    ui.sprint.active = true;
    ui.sprint.finished = false;
    ui.sprint.presetName = label;
    ui.sprint.questionIds = ids;
    ui.sprint.index = 0;
    ui.sprint.answers = {};
    ui.sprint.secondsLeft = 600;
    startSprintTimer();
    renderSprint();
  }

  function finishSprint() {
    stopSprintTimer();
    ui.sprint.active = false;
    ui.sprint.finished = true;

    ui.sprint.questionIds.forEach(function (qid) {
      var q = Lab.getQuestion(qid);
      if (!q) return;
      var ans = ui.sprint.answers[qid];
      var correct = false;
      if (q.questionType === 'choice') {
        correct = !!(ans && Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.indexOf(ans) >= 0);
      } else if (q.questionType === 'fill') {
        correct = checkFillMatch(ans, q.acceptedAnswers);
      } else {
        correct = ans === 'pass';
      }
      Store.recordResult(qid, correct ? 'mastered' : 'learning', correct ? 20 : 8);
    });
    renderHeaderHud();
    renderSprint();
  }

  function renderSprint() {
    var container = document.getElementById('tab-sprint');
    if (!container) return;

    var html = '';
    if (!ui.sprint.active && !ui.sprint.finished) {
      html += '<div class="section-head"><div><h1 class="section-title">⚡ 10 分钟极限微测模式</h1><p class="section-sub">从题库抽取 6 道高价值错题或变式，关掉提示先做一遍，交卷自动盖印并结算 XP！</p></div></div>';
      html += '<div style="margin-bottom:14px;"><label class="check-row"><input type="checkbox" data-action="toggle-sprint-timer" ' + (ui.sprint.timerEnabled ? 'checked' : '') + '><span>开启 10:00 倒计时挑战（不勾选则无倒计时从容作答）</span></label></div>';
      html += '<div class="sprint-presets">';
      var presets = [
        { key: 'unmastered', icon: '🔥', title: '待清零急救包', desc: '优先抽取尚未盖印 PASS 的原卷错题与变式（6题）' },
        { key: 'math-var', icon: '📐', title: '数学变式冲刺卷', desc: '专练一次式、等式性质、数轴折叠与追及变式（6题）' },
        { key: 'cn-var', icon: '📖', title: '语文踩点迁移卷', desc: '专练默写语境、文言加点字与现代文结构（6题）' },
        { key: 'en-var', icon: '🔤', title: '英语错题变式专练', desc: '专练拼写音标、情景问答感叹句与阅读避坑（6题）' },
        { key: 'calc-tag', icon: '🧮', title: '粗心漏词防呆专练', desc: '专治“审题漏词”与“口算粗心未验算”（6题）' }
      ];
      presets.forEach(function (pr) {
        html += '<button class="preset-card" data-action="start-sprint" data-preset="' + esc(pr.key) + '" data-label="' + esc(pr.title) + '">';
        html += '  <div style="font-size:24px;margin-bottom:6px;">' + pr.icon + '</div>';
        html += '  <div style="font-size:15.5px;font-weight:900;margin-bottom:4px;">' + esc(pr.title) + '</div>';
        html += '  <div style="font-size:12.5px;font-weight:700;color:#52525B;">' + esc(pr.desc) + '</div>';
        html += '</button>';
      });
      html += '</div>';
      container.innerHTML = html;
      return;
    }

    if (ui.sprint.active) {
      var qid = ui.sprint.questionIds[ui.sprint.index];
      var q = Lab.getQuestion(qid);
      var total = ui.sprint.questionIds.length;
      html += '<div class="sprint-timer-bar">';
      html += '  <div style="font-size:15px;font-weight:900;">⚡ ' + esc(ui.sprint.presetName) + ' · 第 ' + (ui.sprint.index + 1) + ' / ' + total + ' 题</div>';
      html += '  <div class="pager-bar">';
      if (ui.sprint.timerEnabled) {
        html += '    <span id="sprint-clock" class="timer-clock">⏱ ' + formatClock(ui.sprint.secondsLeft) + '</span>';
      }
      html += '    <button class="nb-btn sm" data-action="abort-sprint">退出重选</button>';
      html += '    <button class="nb-btn sm mint" data-action="finish-sprint">提前交卷</button>';
      html += '  </div>';
      html += '</div>';

      if (q) {
        var curAns = ui.sprint.answers[q.id] || '';
        html += '<div class="nb-box" style="background:#FFFFFF;">';
        html += '  <div class="tag-row"><span class="nb-tag src">' + esc(q.sourceNo || q.id) + '</span><span class="nb-tag lav">' + esc(q.topic) + '</span></div>';
        if (q.passage) html += '  <div class="passage-card">' + renderRich(q.passage) + '</div>';
        html += '  <div class="stem-card">' + renderRich(q.stem) + '</div>';
        if (q.image) html += '  <div class="img-sticker" data-action="zoom-image" data-src="' + esc(q.image) + '" data-caption="' + esc(q.topic) + '"><img src="' + esc(q.image) + '" alt="配图"><div class="img-caption">🔍 点击放大</div></div>';

        if (q.questionType === 'choice' && Array.isArray(q.options)) {
          html += '  <div class="nb-opts">';
          q.options.forEach(function (op) {
            var picked = curAns === op.key;
            html += '    <button class="nb-opt ' + (picked ? 'correct' : '') + '" data-action="sprint-set-ans" data-qid="' + esc(q.id) + '" data-val="' + esc(op.key) + '"><span>' + esc(op.key) + '.</span><span>' + renderRich(op.text) + '</span></button>';
          });
          html += '  </div>';
        } else if (q.questionType === 'fill') {
          html += '  <div class="fill-box"><input id="sprint-fill-input" class="nb-input" data-qid="' + esc(q.id) + '" placeholder="输入答案，按下一题或交卷自动判分..." value="' + esc(curAns) + '"></div>';
        } else {
          html += '  <div class="nb-box" style="background:#FEFCE8;"><div style="font-size:13px;font-weight:900;margin-bottom:8px;">主观题请在草稿纸先写思路，再自评是否能答全要点：</div><div class="pager-bar">';
          html += '    <button class="nb-btn ' + (curAns === 'pass' ? 'mint' : '') + '" data-action="sprint-set-ans" data-qid="' + esc(q.id) + '" data-val="pass">✅ 我能稳定写全要点</button>';
          html += '    <button class="nb-btn ' + (curAns === 'retry' ? 'coral' : '') + '" data-action="sprint-set-ans" data-qid="' + esc(q.id) + '" data-val="retry">🔄 还有卡壳点，交卷后复盘</button>';
          html += '  </div></div>';
        }

        html += '  <div style="display:flex;justify-content:space-between;margin-top:12px;">';
        html += '    <button class="nb-btn" data-action="sprint-step" data-delta="-1" ' + (ui.sprint.index === 0 ? 'disabled' : '') + '>← 上一题</button>';
        if (ui.sprint.index < total - 1) {
          html += '  <button class="nb-btn lemon" data-action="sprint-step" data-delta="1">下一题 →</button>';
        } else {
          html += '  <button class="nb-btn mint" data-action="finish-sprint">📝 交卷结算</button>';
        }
        html += '  </div>';
        html += '</div>';
      }
      container.innerHTML = html;
      return;
    }

    // Sprint Finished Report
    var passCnt = 0;
    var resultRows = ui.sprint.questionIds.map(function (qid) {
      var q = Lab.getQuestion(qid);
      var ans = ui.sprint.answers[qid] || '未作答';
      var ok = false;
      if (q) {
        if (q.questionType === 'choice') ok = !!(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.indexOf(ans) >= 0);
        else if (q.questionType === 'fill') ok = checkFillMatch(ans, q.acceptedAnswers);
        else ok = ans === 'pass';
      }
      if (ok) passCnt++;
      return { q: q, ans: ans, ok: ok };
    });

    html += '<div class="nb-box" style="background:#FEF08A;">';
    html += '  <div class="section-head" style="margin-bottom:0;">';
    html += '    <div><h2 class="section-title">🏁 微测完成：' + passCnt + ' / ' + resultRows.length + ' 题通关！</h2><p class="section-sub">做对的题已自动盖印 PASS 并获得 +20 XP，卡壳题已标为复刷中。</p></div>';
    html += '    <div class="pager-bar"><button class="nb-btn lemon" data-action="abort-sprint">再测一轮</button><button class="nb-btn mint" data-action="go-tab" data-tab="trainer">回错题手账</button></div>';
    html += '  </div>';
    html += '</div>';

    resultRows.forEach(function (row, idx) {
      if (!row.q) return;
      html += '<div class="review-item-card ' + (row.ok ? '' : 'wrong-item') + '">';
      html += '  <div class="review-item-head"><span class="nb-tag ' + (row.ok ? 'var' : 'orig') + '">' + (row.ok ? '✅ 通关' : '❌ 需复盘') + ' · 第' + (idx + 1) + '题</span><button class="nb-btn sm lemon" data-action="jump-question" data-qid="' + esc(row.q.id) + '">在手账本中打开 →</button></div>';
      html += '  <div style="font-weight:800;margin-bottom:6px;">' + renderRich(row.q.stem) + '</div>';
      html += '  <div style="font-size:13px;"><strong>你的作答：</strong>' + esc(row.ans) + ' ｜ <strong>标准答案：</strong>' + (row.q.acceptedAnswers && row.q.acceptedAnswers.length ? formatAnswerRich(row.q.acceptedAnswers) : renderRich(row.q.takeaway || '')) + '</div>';
      html += '</div>';
    });

    container.innerHTML = html;
  }

  /* =========================================================
     5. Cards (口诀贴纸)
     ========================================================= */
  function renderCards() {
    var container = document.getElementById('tab-cards');
    if (!container) return;

    var st = Store.load();
    var memoArr = Array.isArray(st.memorizedCards) ? st.memorizedCards : [];
    var cards = Lab.state.methodCards.filter(function (c) {
      return ui.cardSubject === 'all' || c.subject === ui.cardSubject;
    });
    var memoCount = Lab.state.methodCards.filter(function (c) { return memoArr.indexOf(c.id) >= 0; }).length;

    var html = '';
    html += '<div class="section-head">';
    html += '  <div><h1 class="section-title">🔖 方法口诀贴纸墙（已背熟 ' + memoCount + ' / ' + Lab.state.methodCards.length + ' 张）</h1><p class="section-sub">考前 3 分钟只翻这 ' + Lab.state.methodCards.length + ' 张口诀贴纸，点卡片按钮直接练对应真题。</p></div>';
    html += '  <div class="filter-pills">';
    html += '    <button class="filter-pill ' + (ui.cardSubject === 'all' ? 'active' : '') + '" data-action="set-card-filter" data-sub="all">全部 (' + Lab.state.methodCards.length + ')</button>';
    html += '    <button class="filter-pill ' + (ui.cardSubject === 'math' ? 'active' : '') + '" data-action="set-card-filter" data-sub="math">📐 数学</button>';
    html += '    <button class="filter-pill ' + (ui.cardSubject === 'chinese' ? 'active' : '') + '" data-action="set-card-filter" data-sub="chinese">📖 语文</button>';
    html += '    <button class="filter-pill ' + (ui.cardSubject === 'english' ? 'active' : '') + '" data-action="set-card-filter" data-sub="english">🔤 英语</button>';
    html += '  </div>';
    html += '</div>';

    html += '<div class="card-grid">';
    cards.forEach(function (card) {
      var done = memoArr.indexOf(card.id) >= 0;
      var linked = Lab.state.questions.filter(function (q) {
        return Array.isArray(q.methodCardIds) && q.methodCardIds.indexOf(card.id) >= 0;
      });
      html += '<div class="method-sticker-card ' + (done ? 'memorized' : '') + '">';
      html += '  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">';
      html += '    <span class="nb-tag ' + (done ? 'var' : 'src') + '">' + esc(card.badge || card.subject) + '</span>';
      html += '    <button class="nb-btn sm ' + (done ? 'mint' : '') + '" data-action="toggle-card-memo" data-card-id="' + esc(card.id) + '">' + (done ? '✅ 已背熟' : '📌 标为已背') + '</button>';
      html += '  </div>';
      html += '  <div><div style="font-size:16px;font-weight:900;">' + renderRich(card.title) + '</div><div style="font-size:12px;font-weight:700;color:#52525B;">' + renderRich(card.subtitle || '') + '</div></div>';
      html += '  <ol class="step-list">' + (card.steps || []).map(function (s) { return '<li>' + renderRich(s) + '</li>'; }).join('') + '</ol>';
      if (card.example) {
        html += '  <div style="background:#FFFFFF;border:2px solid #18181B;border-radius:8px;padding:8px 10px;font-size:12.5px;"><strong>例题对照：</strong>' + renderRich(card.example) + '</div>';
      }
      if (card.warning) {
        html += '  <div style="font-size:12.5px;font-weight:800;color:#BE123C;">⚠️ 易错红线：' + renderRich(card.warning) + '</div>';
      }
      if (linked.length > 0) {
        html += '  <div style="margin-top:auto;"><button class="nb-btn sm sky" data-action="jump-question" data-qid="' + esc(linked[0].id) + '">✏️ 刷关联错题 (' + linked.length + '题)</button></div>';
      }
      html += '</div>';
    });
    html += '</div>';

    container.innerHTML = html;
  }

  /* =========================================================
     6. Hub (打印与扩充中心)
     ========================================================= */
  function getHubFilteredQuestions() {
    var progressMap = getProgressMap();
    return Lab.getQuestions({
      subject: ui.hub.subject,
      kind: ui.hub.kind,
      status: ui.hub.status,
      progressMap: progressMap
    });
  }

  function buildAiPromptText() {
    return [
      '请把刚做完的试卷错题整理成可直接导入【王梓育初中错题活页手账本】的 JSON 题包对象：',
      '字段要求：',
      '{',
      '  "id": "2026_g6s1_math_ex5",',
      '  "subject": "math", // math | chinese | english | geography',
      '  "title": "试卷标题",',
      '  "examDate": "2026-12-25",',
      '  "scoreSummary": "88 / 100",',
      '  "highlights": ["优点1"],',
      '  "habitReminders": ["防错提醒1"],',
      '  "questions": [',
      '    {',
      '      "id": "ex5-q01",',
      '      "kind": "original", // original 或 variant',
      '      "parentId": null,',
      '      "sourceNo": "第1题",',
      '      "topic": "考点名称",',
      '      "questionType": "choice", // choice | fill | subjective',
      '      "scoreLost": "扣3分",',
      '      "errorTags": ["read-careless"],',
      '      "methodCardIds": ["mc-all-circle"],',
      '      "stem": "题干内容，公式用单个 $...$ 包裹",',
      '      "options": [{"key":"A","text":"...","feedback":"..."}],',
      '      "acceptedAnswers": ["A"],',
      '      "rubric": [],',
      '      "studentWrong": "错选...",',
      '      "diagnosis": "错因...",',
      '      "hints": ["提示1"],',
      '      "solution": "完整解析",',
      '      "takeaway": "一句话口诀"',
      '    }',
      '  ]',
      '}'
    ].join('\n');
  }

  function getHubFilteredCorrectEntries() {
    var all = getAllCorrectItems();
    var st = Store.load();
    var revMap = st.correctReviewed || {};
    return all.filter(function (entry) {
      if (ui.hub.subject !== 'all' && entry.review.subject !== ui.hub.subject) return false;
      var isDone = !!(revMap[entry.review.id] && revMap[entry.review.id][entry.item.id]);
      if (ui.hub.status === 'unmastered' && isDone) return false;
      if (ui.hub.status === 'mastered' && !isDone) return false;
      return true;
    });
  }

  function renderHub() {
    var container = document.getElementById('tab-hub');
    if (!container) return;

    var isCorrectSrc = ui.hub.source === 'correct';
    var list = isCorrectSrc ? getHubFilteredCorrectEntries() : getHubFilteredQuestions();
    var previewTitle = isCorrectSrc
      ? '王梓育 · 历史正确题巩固打印卷（共 ' + list.length + ' 题）'
      : '王梓育 · 个性化错题巩固打印卷（共 ' + list.length + ' 题）';
    var previewHtml = isCorrectSrc
      ? Exporter.buildCorrectPrintHtml(list, ui.hub.printMode, previewTitle)
      : Exporter.buildPrintHtml(list, ui.hub.printMode, previewTitle);
    var st = Store.load();
    var customPacks = st.customPacks || [];

    var html = '';
    html += '<div class="section-head"><div><h1 class="section-title">🖨️ A4 打印导出 & 试卷扩充工作台</h1><p class="section-sub">打印纯题目空白重做卷（严格无答案、无剧透图解）/ 导出幕布 .md 笔记 / 录入或导入新试卷包。</p></div></div>';

    html += '<div class="hub-grid">';

    // Left Column: Print + Mubu Export + Backup
    html += '<div>';
    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-title" style="margin-bottom:10px;">🖨️ A4 练习卷组装与幕布笔记导出</div>';
    html += '    <div class="form-grid" style="margin-bottom:12px;">';
    html += '      <label class="form-field">题库来源<select id="hub-source" class="nb-select">';
    html += '        <option value="mistakes"' + (!isCorrectSrc ? ' selected' : '') + '>错题与变式库</option>';
    html += '        <option value="correct"' + (isCorrectSrc ? ' selected' : '') + '>历史正确题巩固库</option>';
    html += '      </select></label>';
    html += '      <label class="form-field">学科筛选<select id="hub-subject" class="nb-select">';
    html += '        <option value="all"' + (ui.hub.subject === 'all' ? ' selected' : '') + '>全部学科</option>';
    Lab.state.subjects.forEach(function (s) {
      html += '      <option value="' + esc(s.id) + '"' + (ui.hub.subject === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    });
    html += '      </select></label>';
    if (!isCorrectSrc) {
      html += '      <label class="form-field">题型分类<select id="hub-kind" class="nb-select">';
      html += '        <option value="all"' + (ui.hub.kind === 'all' ? ' selected' : '') + '>原题 + 变式</option>';
      html += '        <option value="original"' + (ui.hub.kind === 'original' ? ' selected' : '') + '>仅原卷错题</option>';
      html += '        <option value="variant"' + (ui.hub.kind === 'variant' ? ' selected' : '') + '>仅举一反三变式</option>';
      html += '      </select></label>';
    }
    html += '      <label class="form-field">掌握状态<select id="hub-status" class="nb-select">';
    html += '        <option value="all"' + (ui.hub.status === 'all' ? ' selected' : '') + '>全部状态</option>';
    html += '        <option value="unmastered"' + (ui.hub.status === 'unmastered' ? ' selected' : '') + '>' + (isCorrectSrc ? '仅待抽查巩固' : '仅待清零错题') + '</option>';
    html += '        <option value="mastered"' + (ui.hub.status === 'mastered' ? ' selected' : '') + '>' + (isCorrectSrc ? '仅已稳固' : '仅已封印题') + '</option>';
    html += '      </select></label>';
    html += '      <label class="form-field">排版模式<select id="hub-print-mode" class="nb-select">';
    html += '        <option value="blank"' + (ui.hub.printMode === 'blank' ? ' selected' : '') + '>纯空白重做卷（无答案、无剧透图）</option>';
    html += '        <option value="review"' + (ui.hub.printMode === 'review' ? ' selected' : '') + '>含答案与完整解析复盘版</option>';
    html += '      </select></label>';
    html += '    </div>';
    html += '    <div class="pager-bar">';
    html += '      <button class="nb-btn lemon" data-action="hub-print-questions">🖨️ 打印当前 (' + list.length + '题)</button>';
    if (!isCorrectSrc) {
      html += '    <button class="nb-btn mint" data-action="hub-export-mubu">⬇️ 导出幕布复习笔记 (.md)</button>';
    }
    html += '    </div>';
    html += '    <div class="print-preview-frame">' + previewHtml + '</div>';
    html += '  </div>';

    html += '  <div class="nb-box" style="background:#FEFCE8;">';
    html += '    <div class="nb-box-title" style="margin-bottom:8px;">💾 本地学习进度备份与迁移</div>';
    html += '    <p style="font-size:12.5px;font-weight:700;color:#52525B;margin-bottom:10px;">换设备或换浏览器前可导出进度 JSON，包含 PASS 印章、笔记与自定义题包。</p>';
    html += '    <div class="pager-bar">';
    html += '      <button class="nb-btn sm sky" data-action="backup-export">📤 导出进度备份 (.json)</button>';
    html += '      <label class="nb-btn sm" style="cursor:pointer;">📥 导入恢复备份<input id="backup-import-file" type="file" accept=".json" style="display:none;"></label>';
    html += '      <button class="nb-btn sm coral" data-action="reset-all-progress">🗑️ 清空本地进度</button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    // Right Column: Quick Add Form + JSON Pack Import + Custom Packs List
    html += '<div>';
    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-title" style="margin-bottom:10px;">➕ 随手记 1 道新错题（自动入库）</div>';
    html += '    <form id="quick-add-form" class="form-grid">';
    html += '      <label class="form-field">学科<select name="subject" class="nb-select"><option value="math">数学</option><option value="chinese">语文</option><option value="english">英语</option><option value="geography">地理</option></select></label>';
    html += '      <label class="form-field">题型<select name="questionType" class="nb-select"><option value="fill">填空/计算题</option><option value="choice">选择题</option><option value="subjective">解答/阅读主观题</option></select></label>';
    html += '      <label class="form-field">所属错题夹标题<input name="packTitle" class="nb-input" value="我的日常随手错题集"></label>';
    html += '      <label class="form-field">原卷题号 & 考点<input name="topic" class="nb-input" placeholder="如：第12题 · 绝对值化简" required></label>';
    html += '      <label class="form-field full">完整题干（公式用 $...$ 包裹）<textarea name="stem" class="nb-textarea" placeholder="例：已知 $|x-2|=3$，求 $x$ 的值。" required></textarea></label>';
    html += '      <label class="form-field full">选择题选项（仅选择题填，每行 A. 内容）<textarea name="optionsText" class="nb-textarea" style="min-height:56px;" placeholder="A. 选项一&#10;B. 选项二"></textarea></label>';
    html += '      <label class="form-field">标准答案（多个用英文逗号隔开）<input name="acceptedAnswers" class="nb-input" placeholder="如：5,-1 或 A"></label>';
    html += '      <label class="form-field">当时怎么错的<input name="studentWrong" class="nb-input" placeholder="如：漏了负解 x=-1"></label>';
    html += '      <label class="form-field full">一句话防错口诀<input name="takeaway" class="nb-input" placeholder="如：绝对值等于正数必有两解！"></label>';
    html += '      <label class="form-field full">详细解析<textarea name="solution" class="nb-textarea" style="min-height:58px;" placeholder="写出关键推导步骤..."></textarea></label>';
    html += '      <div class="form-field full"><button type="submit" class="nb-btn mint">💾 保存新错题并立即加入错题手账</button></div>';
    html += '    </form>';
    html += '  </div>';

    html += '  <div class="nb-box">';
    html += '    <div class="nb-box-head"><span class="nb-box-title">📦 批量导入新试卷 JSON 包 / 生成离线 .js 模块</span><button class="nb-btn sm lemon" data-action="copy-ai-prompt">📋 复制 AI 录题 Prompt</button></div>';
    html += '    <textarea id="json-pack-textarea" class="nb-textarea" placeholder="把整理好的完整试卷包 JSON 粘贴到这里，点击下方导入即可瞬间扩充！"></textarea>';
    html += '    <div class="pager-bar" style="margin-top:10px;">';
    html += '      <button class="nb-btn sky" data-action="import-json-pack">🚀 导入 JSON 试卷包</button>';
    html += '      <label class="nb-btn sm" style="cursor:pointer;">📁 从 .json 文件导入<input id="pack-import-file" type="file" accept=".json" style="display:none;"></label>';
    html += '    </div>';
    if (customPacks.length > 0) {
      html += '    <div style="margin-top:14px;border-top:2px dashed #18181B;padding-top:10px;">';
      html += '      <div style="font-size:13px;font-weight:900;margin-bottom:8px;">已导入的自定义扩展卷包（' + customPacks.length + ' 份）</div>';
      customPacks.forEach(function (cp) {
        html += '      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;background:#FFFFFF;border:2px solid #18181B;border-radius:8px;padding:6px 10px;">';
        html += '        <span style="font-size:12.5px;font-weight:800;">' + esc(cp.title) + ' (' + (cp.questions ? cp.questions.length : 0) + '题)</span>';
        html += '        <div class="pager-bar">';
        html += '          <button class="nb-btn sm" data-action="export-pack-js" data-pack-id="' + esc(cp.id) + '">导出 .js</button>';
        html += '          <button class="nb-btn sm coral" data-action="delete-custom-pack" data-pack-id="' + esc(cp.id) + '">删除</button>';
        html += '        </div>';
        html += '      </div>';
      });
      html += '    </div>';
    }
    html += '  </div>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  }

  /* =========================================================
     Event Handling (Centralized Delegation + Keyboard)
     ========================================================= */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var zoomTarget = e.target.closest('[data-action="zoom-image"]');
      if (zoomTarget) {
        openLightbox(zoomTarget.getAttribute('data-src'), zoomTarget.getAttribute('data-caption'));
        return;
      }

      if (e.target.id === 'lightbox-close' || e.target.id === 'lightbox-modal') {
        closeLightbox();
        return;
      }

      var tabBtn = e.target.closest('#main-nav .binder-tab');
      if (tabBtn) {
        setActiveTab(tabBtn.getAttribute('data-tab'));
        return;
      }

      var actEl = e.target.closest('[data-action]');
      if (!actEl) return;
      var action = actEl.getAttribute('data-action');

      if (action === 'go-tab') {
        setActiveTab(actEl.getAttribute('data-tab'));
      } else if (action === 'go-trainer-scope') {
        ui.trainerScope = actEl.getAttribute('data-scope') || 'unmastered';
        rebuildTrainerSession(null);
        setActiveTab('trainer');
      } else if (action === 'go-review') {
        ui.reviews.selectedId = actEl.getAttribute('data-review-id');
        setActiveTab('reviews');
      } else if (action === 'set-trainer-scope') {
        ui.trainerScope = actEl.getAttribute('data-scope') || 'unmastered';
        rebuildTrainerSession(null);
        renderTrainer();
      } else if (action === 'trainer-refresh') {
        rebuildTrainerSession(ui.currentQuestionId);
        renderTrainer();
        showToast('已按当前筛选重新整理队列');
      } else if (action === 'trainer-prev' || action === 'trainer-next') {
        var list = getSessionList();
        if (list.length === 0) return;
        var curIdx = list.findIndex(function (x) { return x.id === ui.currentQuestionId; });
        var nextIdx = action === 'trainer-next' ? (curIdx + 1) % list.length : (curIdx - 1 + list.length) % list.length;
        ui.currentQuestionId = list[nextIdx].id;
        resetPerQuestionUi(ui.currentQuestionId);
        renderTrainer();
      } else if (action === 'jump-question') {
        var targetId = actEl.getAttribute('data-qid');
        var progressMap = getProgressMap();
        var curMatched = filterQuestionsByScope(ui.trainerScope, ui.trainerSearch, progressMap);
        if (!curMatched.some(function (q) { return q.id === targetId; })) {
          ui.trainerScope = 'all';
          ui.trainerSearch = '';
        }
        rebuildTrainerSession(targetId);
        setActiveTab('trainer');
      } else if (action === 'trainer-pick-choice') {
        var q = Lab.getQuestion(ui.currentQuestionId);
        if (!q) return;
        var key = actEl.getAttribute('data-key');
        ui.trainerState.selectedChoice = key;
        var isRight = Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.indexOf(key) >= 0;
        Store.recordResult(q.id, isRight ? 'learning' : 'learning', isRight ? 15 : 5);
        renderHeaderHud();
        renderTrainer();
      } else if (action === 'trainer-check-fill') {
        var fq = Lab.getQuestion(ui.currentQuestionId);
        var inp = document.getElementById('trainer-fill-input');
        if (!fq || !inp) return;
        ui.trainerState.fillInput = inp.value;
        var ok = checkFillMatch(inp.value, fq.acceptedAnswers);
        ui.trainerState.fillChecked = ok;
        Store.recordResult(fq.id, 'learning', ok ? 15 : 5);
        renderHeaderHud();
        renderTrainer();
      } else if (action === 'mark-status') {
        var mq = Lab.getQuestion(ui.currentQuestionId);
        if (!mq) return;
        var newStatus = actEl.getAttribute('data-status');
        var xpDelta = newStatus === 'mastered' ? 25 : (newStatus === 'learning' ? 10 : 0);
        Store.recordResult(mq.id, newStatus, xpDelta);
        showToast(newStatus === 'mastered' ? '✅ 盖印 PASS！点“下一页”继续推进' : (newStatus === 'learning' ? '🔄 已标为复刷中 (+10 XP)' : '已重置本作答状态'));
        renderHeaderHud();
        renderTrainer(); // Notice sessionIds is preserved so card updates in-place!
      } else if (action === 'save-note') {
        var noteEl = document.getElementById('trainer-note-input');
        if (!ui.currentQuestionId || !noteEl) return;
        ui.trainerState.subjectiveDraft = noteEl.value;
        Store.setSelfNote(ui.currentQuestionId, noteEl.value);
        showToast('💾 手账笔记已保存到本地');
      } else if (action === 'toggle-tape') {
        var tk = actEl.getAttribute('data-tape');
        ui.trainerState.peeled[tk] = !ui.trainerState.peeled[tk];
        renderTrainer();
      } else if (action === 'peel-all-tapes') {
        var open = actEl.getAttribute('data-open') === '1';
        ui.trainerState.peeled = { wrong: open, hint: open, ans: open, sol: open };
        renderTrainer();
      } else if (action === 'select-review') {
        ui.reviews.selectedId = actEl.getAttribute('data-review-id');
        renderReviews();
      } else if (action === 'set-review-filter') {
        ui.reviews.filter = actEl.getAttribute('data-filter');
        renderReviews();
      } else if (action === 'toggle-review-tape') {
        ui.reviews.tapeMode = !ui.reviews.tapeMode;
        renderReviews();
      } else if (action === 'toggle-review-item-tape') {
        var rKey = actEl.getAttribute('data-key');
        ui.reviews.peeledItems[rKey] = !ui.reviews.peeledItems[rKey];
        renderReviews();
      } else if (action === 'toggle-review-mastered') {
        var rid = actEl.getAttribute('data-review-id');
        var iid = actEl.getAttribute('data-item-id');
        Store.toggleReviewMastered(rid, iid);
        renderReviews();
      } else if (action === 'scroll-review-sec') {
        var secEl = document.getElementById('rev-sec-' + actEl.getAttribute('data-sec'));
        if (secEl) secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'print-current-review') {
        var revObj = Lab.getReview(ui.reviews.selectedId);
        if (!revObj) return;
        document.getElementById('print-sheet').innerHTML = Exporter.buildReviewPrintHtml(revObj);
        window.print();
      } else if (action === 'start-sprint') {
        startSprint(actEl.getAttribute('data-preset'), actEl.getAttribute('data-label'));
      } else if (action === 'sprint-set-ans') {
        ui.sprint.answers[actEl.getAttribute('data-qid')] = actEl.getAttribute('data-val');
        renderSprint();
      } else if (action === 'sprint-step') {
        var sInp = document.getElementById('sprint-fill-input');
        if (sInp) ui.sprint.answers[sInp.getAttribute('data-qid')] = sInp.value;
        var delta = Number(actEl.getAttribute('data-delta') || 0);
        ui.sprint.index = Math.max(0, Math.min(ui.sprint.questionIds.length - 1, ui.sprint.index + delta));
        renderSprint();
      } else if (action === 'finish-sprint') {
        var fInp = document.getElementById('sprint-fill-input');
        if (fInp) ui.sprint.answers[fInp.getAttribute('data-qid')] = fInp.value;
        finishSprint();
      } else if (action === 'abort-sprint') {
        stopSprintTimer();
        ui.sprint.active = false;
        ui.sprint.finished = false;
        renderSprint();
      } else if (action === 'set-card-filter') {
        ui.cardSubject = actEl.getAttribute('data-sub');
        renderCards();
      } else if (action === 'toggle-card-memo') {
        Store.toggleCardMemorized(actEl.getAttribute('data-card-id'));
        renderHeaderHud();
        renderCards();
      } else if (action === 'set-correct-scope') {
        ui.correct.scope = actEl.getAttribute('data-scope') || 'unreviewed';
        rebuildCorrectSession(null);
        renderCorrect();
      } else if (action === 'correct-prev' || action === 'correct-next') {
        var cKeys = ui.correct.sessionKeys || [];
        if (cKeys.length === 0) return;
        var cIdx = cKeys.indexOf(ui.correct.currentKey);
        var cNext = action === 'correct-next' ? (cIdx + 1) % cKeys.length : (cIdx - 1 + cKeys.length) % cKeys.length;
        ui.correct.currentKey = cKeys[cNext];
        ui.correct.peeled = { student: false, ans: false };
        renderCorrect();
      } else if (action === 'correct-random') {
        var rKeys = ui.correct.sessionKeys || [];
        if (rKeys.length === 0) return;
        ui.correct.currentKey = rKeys[Math.floor(Math.random() * rKeys.length)];
        ui.correct.peeled = { student: false, ans: false };
        renderCorrect();
      } else if (action === 'correct-toggle-tape') {
        var ctk = actEl.getAttribute('data-tape');
        ui.correct.peeled[ctk] = !ui.correct.peeled[ctk];
        renderCorrect();
      } else if (action === 'correct-peel-all') {
        var cOpen = actEl.getAttribute('data-open') === '1';
        ui.correct.peeled = { student: cOpen, ans: cOpen };
        renderCorrect();
      } else if (action === 'toggle-correct-done') {
        var cRid = actEl.getAttribute('data-review-id');
        var cIid = actEl.getAttribute('data-item-id');
        Store.toggleCorrectReviewed(cRid, cIid);
        renderHeaderHud();
        renderCorrect();
        showToast('✅ 已更新正确题巩固印章');
      } else if (action === 'hub-print-questions') {
        if (ui.hub.source === 'correct') {
          var hcList = getHubFilteredCorrectEntries();
          document.getElementById('print-sheet').innerHTML = Exporter.buildCorrectPrintHtml(hcList, ui.hub.printMode, '王梓育 · 历史正确题巩固打印卷（共' + hcList.length + '题）');
        } else {
          var hList = getHubFilteredQuestions();
          document.getElementById('print-sheet').innerHTML = Exporter.buildPrintHtml(hList, ui.hub.printMode, '王梓育 · 错题活页巩固打印卷（共' + hList.length + '题）');
        }
        window.print();
      } else if (action === 'hub-export-mubu') {
        var mList = getHubFilteredQuestions();
        var md = Exporter.buildMubuMarkdown(mList, { title: '王梓育 · 错题巩固幕布笔记' });
        Exporter.downloadFile('王梓育错题幕布笔记.md', md, 'text/markdown;charset=utf-8');
        showToast('⬇️ 已导出严格符合幕布规范的 .md 文件');
      } else if (action === 'copy-ai-prompt') {
        var txt = buildAiPromptText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { showToast('📋 已复制 AI 录题 Prompt！'); });
        } else {
          showToast('当前环境不支持剪贴板，请手工复制模板');
        }
      } else if (action === 'import-json-pack') {
        var area = document.getElementById('json-pack-textarea');
        if (!area || !area.value.trim()) {
          showToast('请先粘贴 JSON 试卷包内容');
          return;
        }
        importPackJsonString(area.value);
      } else if (action === 'export-pack-js') {
        var pid = actEl.getAttribute('data-pack-id');
        var pack = Lab.getPack(pid);
        if (!pack) return;
        Exporter.downloadFile(pid + '.js', Exporter.buildPackJsModule(pack), 'application/javascript;charset=utf-8');
        showToast('已导出 ' + pid + '.js');
      } else if (action === 'delete-custom-pack') {
        var delId = actEl.getAttribute('data-pack-id');
        Store.removeCustomPack(delId);
        Lab.removePack(delId);
        rebuildTrainerSession(null);
        renderActiveTab();
        showToast('已移除自定义题包');
      } else if (action === 'backup-export') {
        Exporter.downloadFile('wzy_mistake_backup.json', Store.exportBackupJSON(), 'application/json;charset=utf-8');
        showToast('📤 已下载进度备份 JSON');
      } else if (action === 'reset-all-progress') {
        if (window.confirm('确定清空所有本地练习印章、笔记和等级记录吗？内置题库不会被删除。')) {
          Store.resetProgress();
          rebuildTrainerSession(null);
          renderActiveTab();
          showToast('已清空本地进度');
        }
      }
    });

    document.addEventListener('change', function (e) {
      var target = e.target;
      if (target.matches('[data-action="trainer-check-rubric"]')) {
        if (!ui.currentQuestionId) return;
        Store.toggleChecklist(ui.currentQuestionId, Number(target.getAttribute('data-idx')), target.checked);
      } else if (target.matches('[data-action="toggle-review-plan"]')) {
        Store.toggleReviewPlan(target.getAttribute('data-review-id'), target.getAttribute('data-item-id'), target.checked);
      } else if (target.matches('[data-action="toggle-sprint-timer"]')) {
        ui.sprint.timerEnabled = !!target.checked;
      } else if (target.id === 'hub-source') {
        ui.hub.source = target.value;
        renderHub();
      } else if (target.id === 'hub-subject') {
        ui.hub.subject = target.value;
        renderHub();
      } else if (target.id === 'hub-kind') {
        ui.hub.kind = target.value;
        renderHub();
      } else if (target.id === 'hub-status') {
        ui.hub.status = target.value;
        renderHub();
      } else if (target.id === 'hub-print-mode') {
        ui.hub.printMode = target.value;
        renderHub();
      } else if (target.id === 'pack-import-file' && target.files && target.files[0]) {
        var r1 = new FileReader();
        r1.onload = function () { importPackJsonString(r1.result); };
        r1.readAsText(target.files[0], 'utf-8');
      } else if (target.id === 'backup-import-file' && target.files && target.files[0]) {
        var r2 = new FileReader();
        r2.onload = function () {
          try {
            Store.importBackupJSON(r2.result);
            syncCustomPacksFromStorage();
            rebuildTrainerSession(null);
            renderActiveTab();
            showToast('📥 进度备份恢复成功！');
          } catch (err) {
            showToast('导入失败：' + err.message);
          }
        };
        r2.readAsText(target.files[0], 'utf-8');
      }
    });

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'trainer-search-input') {
        ui.trainerSearch = t.value;
        rebuildTrainerSession(null);
        renderTrainer();
        var reEl = document.getElementById('trainer-search-input');
        if (reEl) {
          reEl.focus();
          reEl.setSelectionRange(reEl.value.length, reEl.value.length);
        }
      } else if (t.id === 'correct-search-input') {
        ui.correct.search = t.value;
        rebuildCorrectSession(null);
        renderCorrect();
        var ceEl = document.getElementById('correct-search-input');
        if (ceEl) {
          ceEl.focus();
          ceEl.setSelectionRange(ceEl.value.length, ceEl.value.length);
        }
      } else if (t.id === 'trainer-fill-input') {
        ui.trainerState.fillInput = t.value;
      } else if (t.id === 'trainer-note-input') {
        ui.trainerState.subjectiveDraft = t.value;
      }
    });

    document.addEventListener('submit', function (e) {
      if (e.target.id !== 'quick-add-form') return;
      e.preventDefault();
      var fd = new FormData(e.target);
      var qType = String(fd.get('questionType') || 'fill');
      var optsRaw = String(fd.get('optionsText') || '').trim();
      var options = [];
      if (qType === 'choice' && optsRaw) {
        optsRaw.split(/\r?\n/).forEach(function (line) {
          var m = line.trim().match(/^([A-D])[\.\、:：\s]+(.*)$/);
          if (m) options.push({ key: m[1], text: m[2], feedback: '' });
        });
      }
      var accRaw = String(fd.get('acceptedAnswers') || '').trim();
      var acceptedAnswers = accRaw ? accRaw.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
      var qObj = {
        kind: 'original',
        sourceNo: '随手记',
        topic: String(fd.get('topic') || '日常错题'),
        questionType: qType,
        difficulty: 2,
        scoreLost: '日常巩固',
        errorTags: ['concept-gap'],
        methodCardIds: [],
        stem: String(fd.get('stem') || ''),
        options: options,
        acceptedAnswers: acceptedAnswers,
        studentWrong: String(fd.get('studentWrong') || ''),
        diagnosis: '手工录入复盘',
        hints: ['先圈画条件，再动笔核对。'],
        solution: String(fd.get('solution') || ''),
        takeaway: String(fd.get('takeaway') || '')
      };
      var subject = String(fd.get('subject') || 'math');
      var packTitle = String(fd.get('packTitle') || '我的日常随手错题集').trim();
      var savedPack = Store.addQuestionToCustomPack({
        id: 'custom_' + subject + '_notes',
        subject: subject,
        title: packTitle,
        examDate: new Date().toISOString().slice(0, 10),
        scoreSummary: '日常自录'
      }, qObj);
      Lab.registerPack(savedPack);
      rebuildTrainerSession(savedPack.questions[savedPack.questions.length - 1].id);
      showToast('✅ 新错题已入库！');
      renderActiveTab();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (ui.activeTab !== 'trainer') return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        var prevBtn = document.querySelector('[data-action="trainer-prev"]');
        if (prevBtn) prevBtn.click();
      } else if (e.key === 'ArrowRight') {
        var nextBtn = document.querySelector('[data-action="trainer-next"]');
        if (nextBtn) nextBtn.click();
      }
    });
  }

  function importPackJsonString(rawText) {
    try {
      var obj = JSON.parse(rawText);
      if (!obj || !obj.id || !obj.title || !Array.isArray(obj.questions)) {
        throw new Error('JSON 缺少 id、title 或 questions 数组');
      }
      Store.saveCustomPack(obj);
      Lab.registerPack(obj);
      rebuildTrainerSession(null);
      renderActiveTab();
      showToast('🚀 已成功导入《' + obj.title + '》（共 ' + obj.questions.length + ' 题）');
    } catch (err) {
      showToast('JSON 解析失败：' + err.message);
    }
  }

  /* =========================================================
     Boot Sequence
     ========================================================= */
  function boot() {
    var packFiles = window.MistakeLabManifest || [];
    var reviewFiles = window.MistakeLabReviewManifest || [];
    loadScriptsList(packFiles.concat(reviewFiles), function () {
      syncCustomPacksFromStorage();
      rebuildTrainerSession(null);
      bindEvents();
      renderActiveTab();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
