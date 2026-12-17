(function () {
  'use strict';

  var Lab = window.MistakeLab;
  var MR = window.MathRender;
  var Store = window.MistakeStorage;
  var Exporter = window.MistakeExporter;

  var ui = {
    activeTab: 'dashboard',
    filters: {
      subject: 'all',
      packId: 'all',
      errorTag: 'all',
      kind: 'all',
      status: 'all',
      search: ''
    },
    currentQuestionId: null,
    trainerUi: {
      showWrong: false,
      hintLevel: 0,
      showSolution: false,
      selectedChoice: null,
      fillInput: '',
      fillChecked: null,
      subjectiveDraft: '',
      showRubric: false
    },
    reviewsUi: {
      selectedReviewId: null,
      filter: 'all',
      allCollapsed: false,
      collapsedItems: {}
    },
    cardFilterSubject: 'all',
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
    hub: {
      scopeSubject: 'all',
      scopeKind: 'all',
      scopeStatus: 'all',
      printMode: 'blank'
    }
  };

  function showToast(msg) {
    var el = document.getElementById('toast-box');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.classList.add('hidden');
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
        console.warn('Failed to load module:', src);
        done();
      };
      document.body.appendChild(script);
    });
  }

  function syncCustomPacksFromStorage() {
    var st = Store.load();
    if (Array.isArray(st.customPacks)) {
      st.customPacks.forEach(function (p) {
        try {
          Lab.registerPack(p);
        } catch (e) {
          console.warn('Invalid custom pack skipped:', e);
        }
      });
    }
  }

  function normalizeFillString(raw) {
    var s = String(raw || '').trim();
    s = s.replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/，/g, ',').replace(/。/g, '.').replace(/（/g, '(').replace(/）/g, ')');
    s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    s = s.replace(/\s+/g, '').toLowerCase();
    return s;
  }

  function isFillCorrect(userInput, acceptedAnswers) {
    var u = normalizeFillString(userInput);
    if (!u) return false;
    var uStripped = u.replace(/^[a-z]=/, '').replace(/(秒|个|根|元|项)$/, '');
    var arr = Array.isArray(acceptedAnswers) ? acceptedAnswers : [];
    for (var i = 0; i < arr.length; i++) {
      var a = normalizeFillString(arr[i]);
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

  function getProgressMap() {
    return Store.load().progress || {};
  }

  function getFilteredQuestions() {
    return Lab.getQuestions(Object.assign({}, ui.filters, { progressMap: getProgressMap() }));
  }

  function switchTab(tabName) {
    ui.activeTab = tabName;
    var btns = document.querySelectorAll('.nav-btn, .m-nav-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-tab') === tabName);
    }
    var panels = document.querySelectorAll('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
      panels[j].classList.toggle('active', panels[j].id === 'tab-' + tabName);
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetTrainerQuestionState() {
    ui.trainerUi = {
      showWrong: false,
      hintLevel: 0,
      showSolution: false,
      selectedChoice: null,
      fillInput: '',
      fillChecked: null,
      subjectiveDraft: '',
      showRubric: false
    };
  }

  function openInTrainer(filters, targetQuestionId) {
    ui.filters = Object.assign({
      subject: 'all',
      packId: 'all',
      errorTag: 'all',
      kind: 'all',
      status: 'all',
      search: ''
    }, filters || {});
    resetTrainerQuestionState();
    var list = getFilteredQuestions();
    if (targetQuestionId && list.some(function (q) { return q.id === targetQuestionId; })) {
      ui.currentQuestionId = targetQuestionId;
    } else {
      ui.currentQuestionId = list.length > 0 ? list[0].id : null;
    }
    switchTab('trainer');
  }

  function openReviewById(reviewId) {
    ui.reviewsUi.selectedReviewId = reviewId;
    ui.reviewsUi.filter = 'all';
    ui.reviewsUi.allCollapsed = false;
    ui.reviewsUi.collapsedItems = {};
    switchTab('reviews');
  }

  function renderProfileWidgets() {
    var st = Store.load();
    var lv = Store.getLevelInfo(st.xp);
    var stats = Lab.getStats(st.progress);

    var sideEl = document.getElementById('sidebar-profile');
    if (sideEl) {
      sideEl.innerHTML =
        '<div class="profile-lv"><span>' + MR.escapeHtml(lv.title) + '</span><span>' + lv.xp + ' XP</span></div>' +
        '<div class="xp-bar-track"><div class="xp-bar-fill" style="width:' + lv.progressPct + '%"></div></div>' +
        '<div class="profile-xp-sub">已拿下 ' + stats.mastered + '/' + stats.total + ' 题 · 今日练 ' + st.dailyReviewedCount + ' 次</div>';
    }

    var mobEl = document.getElementById('mobile-status');
    if (mobEl) {
      mobEl.textContent = lv.title + ' · ' + stats.mastered + '/' + stats.total;
    }
  }

  function renderDashboard() {
    var container = document.getElementById('tab-dashboard');
    if (!container) return;
    var st = Store.load();
    var lv = Store.getLevelInfo(st.xp);
    var stats = Lab.getStats(st.progress);
    var pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

    var radius = 44;
    var circumference = 2 * Math.PI * radius;
    var dashOffset = circumference - (pct / 100) * circumference;

    var radarRowsHtml = Lab.state.errorTags.map(function (tag) {
      var bucket = stats.byErrorTag[tag.id] || { total: 0, originalCount: 0, mastered: 0 };
      var widthPct = stats.total > 0 ? Math.max(8, Math.round((bucket.total / stats.total) * 100 * 1.8)) : 0;
      if (widthPct > 100) widthPct = 100;
      return (
        '<div class="radar-row" data-action="filter-tag" data-tag="' + MR.escapeHtml(tag.id) + '">' +
          '<div class="radar-head">' +
            '<span>' + MR.escapeHtml(tag.name) + '</span>' +
            '<span style="color:var(--text-light);font-weight:600">原题 ' + bucket.originalCount + ' · 共 ' + bucket.total + ' 题（已拿下 ' + bucket.mastered + '）</span>' +
          '</div>' +
          '<div class="radar-track"><div class="radar-fill" style="width:' + widthPct + '%;background:' + MR.escapeHtml(tag.color) + '"></div></div>' +
          '<div class="radar-tip">' + MR.escapeHtml(tag.tip) + '</div>' +
        '</div>'
      );
    }).join('');

    var reviewMapByPack = {};
    Lab.getReviews().forEach(function (r) {
      if (r.packId) reviewMapByPack[r.packId] = r.id;
    });

    var packCardsHtml = Lab.state.packs.map(function (pack) {
      var sub = Lab.getSubject(pack.subject);
      var subName = sub ? sub.name : pack.subject;
      var pStats = Lab.getStats(st.progress, { packId: pack.id });
      var pPct = pStats.total > 0 ? Math.round((pStats.mastered / pStats.total) * 100) : 0;
      var badgeClass = pack.subject === 'math' ? 'badge-math' : (pack.subject === 'chinese' ? 'badge-chinese' : 'badge-indigo');
      var linkedReviewId = reviewMapByPack[pack.id];
      return (
        '<div class="pack-card">' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<span class="badge ' + badgeClass + '">' + MR.escapeHtml(subName) + (pack.isCustom ? ' · 自定义' : '') + '</span>' +
              '<span style="font-size:12px;color:var(--text-light)">' + MR.escapeHtml(pack.examDate || '') + '</span>' +
            '</div>' +
            '<h3 style="margin:10px 0 4px;font-size:15.5px">' + MR.escapeHtml(pack.title) + '</h3>' +
            '<div style="font-size:13px;color:var(--text-muted)">' + MR.escapeHtml(pack.scoreSummary || '') + '</div>' +
            '<div class="pack-progress-track"><div class="pack-progress-fill" style="width:' + pPct + '%"></div></div>' +
            '<div style="font-size:12px;color:var(--text-light)">原卷错题 ' + pStats.originalCount + ' + 变式 ' + pStats.variantCount + ' ｜ 已掌握 ' + pStats.mastered + '/' + pStats.total + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button class="btn btn-primary btn-sm" data-action="open-pack" data-pack="' + MR.escapeHtml(pack.id) + '">去闯关刷题</button>' +
            (linkedReviewId
              ? '<button class="btn btn-sm" data-action="open-review" data-rid="' + MR.escapeHtml(linkedReviewId) + '">全卷复盘</button>'
              : '<button class="btn btn-sm" data-action="open-pack-variants" data-pack="' + MR.escapeHtml(pack.id) + '">只练变式</button>') +
          '</div>' +
        '</div>'
      );
    }).join('');

    var plannedSlotsHtml = Lab.state.subjects
      .filter(function (s) { return s.status !== 'active'; })
      .map(function (s) {
        return (
          '<div class="pack-card planned">' +
            '<div>' +
              '<span class="badge">' + MR.escapeHtml(s.name) + ' · 待扩充插槽</span>' +
              '<h3 style="margin:10px 0 4px;font-size:15.5px">' + MR.escapeHtml(s.name) + '新试卷包预留位</h3>' +
              '<p style="font-size:13px;color:var(--text-light);margin:0">' + MR.escapeHtml(s.description) + '</p>' +
            '</div>' +
            '<button class="btn btn-sm" data-action="goto-hub">立即添加新试卷 →</button>' +
          '</div>'
        );
      }).join('');

    var addNewCardHtml =
      '<div class="pack-card planned">' +
        '<div>' +
          '<span class="badge badge-indigo">模块化扩展</span>' +
          '<h3 style="margin:10px 0 4px;font-size:15.5px">接入新试卷或历史复盘</h3>' +
          '<p style="font-size:13px;color:var(--text-light);margin:0">支持网页零代码录入、JSON 导入、或按模板生成新卷 `.js` 自动注册。</p>' +
        '</div>' +
        '<button class="btn btn-amber btn-sm" data-action="goto-hub">打开扩充中心 →</button>' +
      '</div>';

    var reminders = [];
    Lab.state.packs.forEach(function (p) {
      if (Array.isArray(p.habitReminders)) {
        p.habitReminders.forEach(function (r) {
          reminders.push('<strong>[' + MR.escapeHtml(p.title.slice(0, 12)) + '…]</strong> ' + MR.renderText(r));
        });
      }
    });

    container.innerHTML =
      '<div class="card hero-bento">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="badge badge-indigo">' + MR.escapeHtml(lv.title) + '</span>' +
            '<span style="font-size:12.5px;color:var(--text-light)">距离下一段位（' + MR.escapeHtml(lv.nextTitle) + '）：' + lv.xp + ' / ' + lv.nextMinXp + ' XP</span>' +
          '</div>' +
          '<h1 class="hero-headline">王梓育 · 跨学科错题升级舱</h1>' +
          '<p class="hero-sub">整合原卷完整复盘、错因雷达追踪与同源举一反三变式题，把每一次丢分变成下一次提分。</p>' +
          '<div class="hero-stats-row">' +
            '<div class="stat-tile"><div class="stat-val">' + stats.originalCount + '</div><div class="stat-label">原卷错题</div></div>' +
            '<div class="stat-tile"><div class="stat-val">' + stats.variantCount + '</div><div class="stat-label">举一反三变式</div></div>' +
            '<div class="stat-tile"><div class="stat-val" style="color:var(--emerald)">' + stats.mastered + '</div><div class="stat-label">已彻底拿下</div></div>' +
            '<div class="stat-tile"><div class="stat-val" style="color:var(--rose)">' + (stats.fresh + stats.learning) + '</div><div class="stat-label">待清零题数</div></div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
            '<button class="btn btn-primary" data-action="quick-sprint-unmastered">开始今日 5 题微测</button>' +
            '<button class="btn" data-action="open-unmastered">进入错题闯关</button>' +
            '<button class="btn" data-action="goto-reviews">查看历史试卷全卷复盘</button>' +
          '</div>' +
        '</div>' +
        '<div class="ring-card">' +
          '<div class="ring-wrap">' +
            '<svg width="110" height="110" viewBox="0 0 110 110">' +
              '<circle cx="55" cy="55" r="' + radius + '" fill="none" stroke="#E2E8F0" stroke-width="10"/>' +
              '<circle cx="55" cy="55" r="' + radius + '" fill="none" stroke="#10B981" stroke-width="10" stroke-linecap="round" transform="rotate(-90 55 55)" stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + dashOffset.toFixed(1) + '"/>' +
            '</svg>' +
            '<div class="ring-text">' +
              '<div class="ring-pct">' + pct + '%</div>' +
              '<div class="ring-cap">总掌握度</div>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:12.5px;color:var(--text-muted);text-align:center">今日已复盘 <strong>' + st.dailyReviewedCount + '</strong> 次</div>' +
        '</div>' +
      '</div>' +

      '<div class="bento-grid-2">' +
        '<div class="card">' +
          '<div class="card-title"><span>跨学科五大错因雷达</span><span style="font-size:12px;color:var(--text-light);font-weight:500">点击任意一项直达专项</span></div>' +
          radarRowsHtml +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title"><span>卷面规范与解题习惯提醒</span><span style="font-size:12px;color:var(--text-light);font-weight:500">考前必扫清单</span></div>' +
          '<ul style="margin:0;padding-left:18px;line-height:1.85;font-size:14px">' +
            reminders.map(function (item) { return '<li>' + item + '</li>'; }).join('') +
          '</ul>' +
          '<div class="drawer-box" style="margin-top:14px;background:var(--primary-soft);border-color:#C7D2FE">' +
            '<strong>提分潜力评估：</strong>数学方程计算（100%）与应用题建模（23~25题全对）功底扎实；语文名著与信息推断稳健。只要堵住审题粗心、补齐数学压轴模型与语文踩点模板，双科均具备明显冲优实力！' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title"><span>模块化试卷与复盘书架</span><span style="font-size:12px;color:var(--text-light);font-weight:500">已接入 ' + Lab.state.packs.length + ' 份训练集 · ' + Lab.getReviews().length + ' 份全卷复盘</span></div>' +
        '<div class="bento-grid-3">' + packCardsHtml + plannedSlotsHtml + addNewCardHtml + '</div>' +
      '</div>';
  }

  function renderTrainer() {
    var container = document.getElementById('tab-trainer');
    if (!container) return;
    var pMap = getProgressMap();
    var list = getFilteredQuestions();

    if (!ui.currentQuestionId || !list.some(function (q) { return q.id === ui.currentQuestionId; })) {
      ui.currentQuestionId = list.length > 0 ? list[0].id : null;
      resetTrainerQuestionState();
    }

    var current = ui.currentQuestionId ? Lab.getQuestion(ui.currentQuestionId) : null;
    var currentIdx = current ? list.findIndex(function (q) { return q.id === current.id; }) : -1;

    var subjectPills = [{ id: 'all', name: '全部学科' }]
      .concat(Lab.state.subjects.filter(function (s) { return s.status === 'active'; }))
      .map(function (s) {
        var active = ui.filters.subject === s.id ? ' active' : '';
        return '<button class="pill-btn' + active + '" data-action="set-filter" data-key="subject" data-val="' + MR.escapeHtml(s.id) + '">' + MR.escapeHtml(s.name) + '</button>';
      }).join('');

    var packOptions = '<option value="all">全部试卷包</option>' + Lab.state.packs.map(function (p) {
      var sel = ui.filters.packId === p.id ? ' selected' : '';
      return '<option value="' + MR.escapeHtml(p.id) + '"' + sel + '>' + MR.escapeHtml(p.title) + '</option>';
    }).join('');

    var tagOptions = '<option value="all">全部错因标签</option>' + Lab.state.errorTags.map(function (t) {
      var sel = ui.filters.errorTag === t.id ? ' selected' : '';
      return '<option value="' + MR.escapeHtml(t.id) + '"' + sel + '>' + MR.escapeHtml(t.name) + '</option>';
    }).join('');

    var dotsHtml = list.map(function (q, idx) {
      var st = (pMap[q.id] && pMap[q.id].status) || 'new';
      var active = current && q.id === current.id ? ' active' : '';
      var shortLabel = q.sourceNo.replace('第 ', '').replace(' 题', '');
      return (
        '<button class="q-dot' + active + '" data-action="select-q" data-qid="' + MR.escapeHtml(q.id) + '" title="' + MR.escapeHtml(q.sourceNo + ' · ' + q.topic) + '">' +
          '<span class="dot-indicator dot-' + st + '"></span>' +
          '<span>' + (idx + 1) + '. ' + MR.escapeHtml(shortLabel) + '</span>' +
        '</button>'
      );
    }).join('');

    var questionHtml = '';
    if (!current) {
      questionHtml =
        '<div class="card" style="text-align:center;padding:42px">' +
          '<p style="font-size:16px;margin-bottom:14px">当前筛选条件下没有匹配的题目。</p>' +
          '<button class="btn btn-primary" data-action="reset-filters">重置全部筛选条件</button>' +
        '</div>';
    } else {
      var qProg = pMap[current.id] || { status: 'new', attempts: 0, selfNote: '', checklistChecked: [] };
      var subObj = Lab.getSubject(current.subject);
      var subClass = current.subject === 'math' ? 'badge-math' : (current.subject === 'chinese' ? 'badge-chinese' : 'badge-indigo');
      var statusLabelMap = { new: '待攻克', learning: '需二刷', mastered: '已拿下' };
      var statusClassMap = { new: 'badge-new', learning: 'badge-learning', mastered: 'badge-mastered' };
      var stars = '★'.repeat(current.difficulty || 1) + '☆'.repeat(3 - (current.difficulty || 1));

      var tagBadges = (current.errorTags || []).map(function (tid) {
        var tg = Lab.getErrorTag(tid);
        return tg ? '<span class="badge">' + MR.escapeHtml(tg.shortName) + '</span>' : '';
      }).join('');

      var interactiveBody = '';
      if (current.questionType === 'choice') {
        interactiveBody = '<div class="option-list">' + (current.options || []).map(function (opt) {
          var cls = 'option-btn';
          if (ui.trainerUi.selectedChoice === opt.key) {
            cls += (current.acceptedAnswers || []).indexOf(opt.key) !== -1 ? ' correct' : ' wrong';
          }
          return (
            '<button class="' + cls + '" data-action="pick-choice" data-key="' + MR.escapeHtml(opt.key) + '">' +
              '<span class="option-key">' + MR.escapeHtml(opt.key) + '</span>' +
              '<span>' + MR.renderText(opt.text) + '</span>' +
            '</button>'
          );
        }).join('') + '</div>';

        if (ui.trainerUi.selectedChoice) {
          var picked = (current.options || []).filter(function (o) { return o.key === ui.trainerUi.selectedChoice; })[0];
          var isRight = (current.acceptedAnswers || []).indexOf(ui.trainerUi.selectedChoice) !== -1;
          interactiveBody +=
            '<div class="feedback-banner ' + (isRight ? 'feedback-ok' : 'feedback-err') + '">' +
              '<strong>' + (isRight ? '回答正确：' : '再思考一下：') + '</strong>' +
              (picked && picked.feedback ? MR.renderText(picked.feedback) : '') +
            '</div>';
        }
      } else if (current.questionType === 'fill') {
        interactiveBody =
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0">' +
            '<input id="fill-answer-input" class="form-input" style="flex:1;min-width:220px" type="text" placeholder="输入答案（如：-3或1 / 胜日寻芳泗水滨）" value="' + MR.escapeHtml(ui.trainerUi.fillInput) + '">' +
            '<button class="btn btn-primary" data-action="check-fill">核对答案</button>' +
          '</div>';
        if (ui.trainerUi.fillChecked === true) {
          interactiveBody += '<div class="feedback-banner feedback-ok"><strong>回答正确！</strong>标准参考：' + MR.renderText((current.acceptedAnswers || []).join(' 或 ')) + '</div>';
        } else if (ui.trainerUi.fillChecked === false) {
          interactiveBody += '<div class="feedback-banner feedback-err"><strong>核对未匹配。</strong>可点击下方“分步提示”或对照参考答案：' + MR.renderText((current.acceptedAnswers || [])[0] || '') + '</div>';
        }
      } else {
        var checkedArr = Array.isArray(qProg.checklistChecked) ? qProg.checklistChecked : [];
        var totalRubric = Array.isArray(current.rubric) ? current.rubric.length : 0;
        interactiveBody =
          '<div style="margin:14px 0">' +
            '<label class="field-label">独立作答草稿区（建议按 ①②③ 分点或列清关键步骤）：</label>' +
            '<textarea id="subjective-draft" class="form-textarea" placeholder="先打腹稿并分点作答，完成后点击“红笔踩点自评”核对得分点...">' + MR.escapeHtml(ui.trainerUi.subjectiveDraft) + '</textarea>' +
            '<div style="margin-top:9px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
              '<button class="btn btn-amber btn-sm" data-action="toggle-rubric">' + (ui.trainerUi.showRubric ? '收起红笔踩点自评' : '展开红笔踩点自评清单') + '</button>' +
              (totalRubric > 0 ? '<span style="font-size:13px;color:var(--text-muted)">已踩中：<strong>' + checkedArr.length + ' / ' + totalRubric + '</strong> 个核心得分点</span>' : '') +
            '</div>' +
          '</div>';
        if (ui.trainerUi.showRubric && totalRubric > 0) {
          interactiveBody +=
            '<div class="rubric-box">' +
              '<div style="font-weight:700;margin-bottom:6px;color:var(--rose-dark)">对照你的作答，逐条勾选踩中的得分点：</div>' +
              current.rubric.map(function (item, idx) {
                var isChecked = checkedArr.indexOf(idx) !== -1 ? ' checked' : '';
                return (
                  '<label class="rubric-item">' +
                    '<input type="checkbox" data-action="toggle-rubric-item" data-idx="' + idx + '"' + isChecked + '>' +
                    '<span>' + MR.renderText(item) + '</span>' +
                  '</label>'
                );
              }).join('') +
            '</div>';
        }
      }

      var hintsHtml = '';
      if (ui.trainerUi.hintLevel > 0 && Array.isArray(current.hints)) {
        hintsHtml = '<div class="drawer-box">' +
          current.hints.slice(0, ui.trainerUi.hintLevel).map(function (h) {
            return '<div style="margin-bottom:6px">' + MR.renderText(h) + '</div>';
          }).join('') +
        '</div>';
      }

      var wrongDrawerHtml = '';
      if (ui.trainerUi.showWrong && current.studentWrong) {
        wrongDrawerHtml =
          '<div class="drawer-box wrong-box">' +
            '<div><strong>原卷当时作答：</strong>' + MR.renderText(current.studentWrong) + '</div>' +
            (current.diagnosis ? '<div style="margin-top:6px"><strong>错因诊断：</strong>' + MR.renderText(current.diagnosis) + '</div>' : '') +
          '</div>';
      }

      var solutionDrawerHtml = '';
      if (ui.trainerUi.showSolution) {
        var linkedCardsHtml = (current.methodCardIds || []).map(function (cid) {
          var mc = Lab.getMethodCard(cid);
          return mc ? '<button class="btn btn-sm" data-action="open-card-tab" data-subject="' + MR.escapeHtml(mc.subject) + '">查看方法卡：' + MR.escapeHtml(mc.title) + '</button>' : '';
        }).join(' ');
        solutionDrawerHtml =
          '<div class="drawer-box solution">' +
            (current.diagnosis && !ui.trainerUi.showWrong ? '<div style="margin-bottom:8px"><strong>错因诊断：</strong>' + MR.renderText(current.diagnosis) + '</div>' : '') +
            '<div><strong>标准答案与解析：</strong><br>' + MR.renderText(current.solution) + '</div>' +
            (current.takeaway ? '<div class="takeaway-banner">防错口诀：' + MR.renderText(current.takeaway) + '</div>' : '') +
            (linkedCardsHtml ? '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' + linkedCardsHtml + '</div>' : '') +
          '</div>';
      }

      var variants = current.kind === 'original' ? Lab.getVariantsFor(current.id) : [];
      var parentOrig = current.kind === 'variant' ? Lab.getOriginalFor(current) : null;
      var jumpRelationBtn = '';
      if (variants.length > 0) {
        jumpRelationBtn = '<button class="btn btn-amber btn-sm" data-action="jump-question" data-qid="' + MR.escapeHtml(variants[0].id) + '">挑战关联变式题（' + variants.length + '道）→</button>';
      } else if (parentOrig) {
        jumpRelationBtn = '<button class="btn btn-sm" data-action="jump-question" data-qid="' + MR.escapeHtml(parentOrig.id) + '">← 返回原卷错题（' + MR.escapeHtml(parentOrig.sourceNo) + '）</button>';
      }

      questionHtml =
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
              '<span class="badge ' + subClass + '">' + (subObj ? MR.escapeHtml(subObj.name) : MR.escapeHtml(current.subject)) + '</span>' +
              '<span class="badge ' + (current.kind === 'variant' ? 'badge-variant' : 'badge-original') + '">' + (current.kind === 'variant' ? '举一反三变式' : '原卷错题') + '</span>' +
              '<span class="badge">' + MR.escapeHtml(current.sourceNo) + '</span>' +
              '<span class="badge">' + MR.escapeHtml(current.topic) + '</span>' +
              '<span class="badge">' + MR.escapeHtml(current.scoreLost || '') + '</span>' +
              tagBadges +
              '<span style="font-size:13px;color:#D97706">' + stars + '</span>' +
            '</div>' +
            '<span class="badge ' + statusClassMap[qProg.status] + '">' + statusLabelMap[qProg.status] + '</span>' +
          '</div>' +

          '<div style="font-size:12.5px;color:var(--text-light);margin-top:8px">来源试卷：' + MR.escapeHtml(current.packTitle) + '（支持键盘 ← / → 切题）</div>' +

          (current.passage ? '<div class="passage-box"><strong>阅读材料与背景节选：</strong><br>' + MR.renderText(current.passage) + '</div>' : '') +

          '<div class="q-stem">' + MR.renderText(current.stem) + '</div>' +

          (current.image ? (
            '<div class="q-image-box">' +
              '<img src="' + MR.escapeHtml(current.image) + '" alt="' + MR.escapeHtml(current.imageCaption || current.topic) + '" data-action="zoom-img" data-cap="' + MR.escapeHtml(current.imageCaption || current.topic) + '">' +
              '<div class="q-image-cap">点击图片可放大查看：' + MR.escapeHtml(current.imageCaption || '') + '</div>' +
            '</div>'
          ) : '') +

          interactiveBody +

          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            (current.studentWrong ? '<button class="btn btn-sm" data-action="toggle-wrong">' + (ui.trainerUi.showWrong ? '隐藏当时错解' : '查看我当时的错解') + '</button>' : '') +
            (Array.isArray(current.hints) && current.hints.length > 0 ? '<button class="btn btn-sm" data-action="next-hint">分步提示（' + ui.trainerUi.hintLevel + '/' + current.hints.length + '）</button>' : '') +
            '<button class="btn btn-sm btn-emerald" data-action="toggle-solution">' + (ui.trainerUi.showSolution ? '收起完整解析' : '展开完整解析与口诀') + '</button>' +
            jumpRelationBtn +
          '</div>' +

          wrongDrawerHtml +
          hintsHtml +
          solutionDrawerHtml +

          '<div class="mastery-bar">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button class="btn btn-rose btn-sm" data-action="mark-status" data-status="new">还是卡壳</button>' +
              '<button class="btn btn-amber btn-sm" data-action="mark-status" data-status="learning">需二刷 (+10 XP)</button>' +
              '<button class="btn btn-emerald btn-sm" data-action="mark-status" data-status="mastered">彻底拿下 (+20 XP)</button>' +
            '</div>' +
            '<div style="display:flex;gap:8px">' +
              '<button class="btn btn-sm" data-action="prev-q"' + (currentIdx <= 0 ? ' disabled' : '') + '>← 上一题</button>' +
              '<button class="btn btn-sm btn-primary" data-action="next-q"' + (currentIdx >= list.length - 1 ? ' disabled' : '') + '>下一题 →</button>' +
            '</div>' +
          '</div>' +

          '<div style="margin-top:14px">' +
            '<label class="field-label">我的专属订正心得（自动保存到本机）：</label>' +
            '<input id="personal-note-input" class="form-input form-input-full" type="text" placeholder="记录自己的易错提醒，例如：看到“射线”先画两个落点！"' + ' value="' + MR.escapeHtml(qProg.selfNote || '') + '">' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="focus-column">' +
        '<div class="card">' +
          '<div class="filter-bar" style="margin-bottom:12px">' +
            '<div class="segmented">' + subjectPills + '</div>' +
            '<select class="form-select" data-action="filter-select" data-key="packId">' + packOptions + '</select>' +
            '<select class="form-select" data-action="filter-select" data-key="errorTag">' + tagOptions + '</select>' +
            '<select class="form-select" data-action="filter-select" data-key="kind">' +
              '<option value="all"' + (ui.filters.kind === 'all' ? ' selected' : '') + '>原题 + 变式</option>' +
              '<option value="original"' + (ui.filters.kind === 'original' ? ' selected' : '') + '>仅原卷错题</option>' +
              '<option value="variant"' + (ui.filters.kind === 'variant' ? ' selected' : '') + '>仅变式题</option>' +
            '</select>' +
            '<select class="form-select" data-action="filter-select" data-key="status">' +
              '<option value="all"' + (ui.filters.status === 'all' ? ' selected' : '') + '>全部状态</option>' +
              '<option value="unmastered"' + (ui.filters.status === 'unmastered' ? ' selected' : '') + '>待清零</option>' +
              '<option value="mastered"' + (ui.filters.status === 'mastered' ? ' selected' : '') + '>已拿下</option>' +
            '</select>' +
            '<input id="trainer-search" class="form-input" style="min-width:160px;flex:1" type="search" placeholder="搜索题号、考点或关键词..." value="' + MR.escapeHtml(ui.filters.search) + '">' +
          '</div>' +
          '<div style="font-size:12px;color:var(--text-light);margin-bottom:8px">共筛选 <strong>' + list.length + '</strong> 题（红＝待攻克 · 黄＝需二刷 · 绿＝已拿下）：</div>' +
          '<div class="q-nav-strip">' + dotsHtml + '</div>' +
        '</div>' +
        questionHtml +
      '</div>';
  }

  function renderReviews() {
    var container = document.getElementById('tab-reviews');
    if (!container) return;
    var reviews = Lab.getReviews();
    if (reviews.length === 0) {
      container.innerHTML = '<div class="card"><p>暂无已接入的历史试卷复盘。</p></div>';
      return;
    }

    if (!ui.reviewsUi.selectedReviewId || !Lab.getReview(ui.reviewsUi.selectedReviewId)) {
      ui.reviewsUi.selectedReviewId = reviews[0].id;
    }
    var rev = Lab.getReview(ui.reviewsUi.selectedReviewId);
    var st = Store.load();
    var revMastered = (st.reviewMastered && st.reviewMastered[rev.id]) || {};
    var revPlan = (st.reviewChecklist && st.reviewChecklist[rev.id]) || {};

    var switcherHtml = '<div class="review-switcher">' + reviews.map(function (r) {
      var active = r.id === rev.id ? ' active' : '';
      var subObj = Lab.getSubject(r.subject);
      var subCls = r.subject === 'math' ? 'badge-math' : (r.subject === 'chinese' ? 'badge-chinese' : 'badge-indigo');
      return (
        '<button class="review-tab-card' + active + '" data-action="select-review" data-rid="' + MR.escapeHtml(r.id) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
            '<span class="badge ' + subCls + '">' + (subObj ? MR.escapeHtml(subObj.name) : MR.escapeHtml(r.subject)) + '</span>' +
            '<span style="font-size:12px;color:var(--text-light)">' + MR.escapeHtml(r.examDate || '') + '</span>' +
          '</div>' +
          '<div style="font-size:15.5px;font-weight:800;margin:8px 0 4px;color:var(--text)">' + MR.escapeHtml(r.title) + '</div>' +
          '<div style="font-size:13px;color:var(--text-muted)">成绩：<strong>' + MR.escapeHtml(r.scoreDisplay) + '</strong> · 共 ' + r.items.length + ' 项全卷拆解</div>' +
        '</button>'
      );
    }).join('') + '</div>';

    var kpiHtml = '<div class="review-kpi-grid">' + (rev.kpis || []).map(function (k) {
      return '<div class="kpi-box ' + MR.escapeHtml(k.tone) + '"><div style="font-size:12.5px;font-weight:700">' + MR.escapeHtml(k.label) + '</div><div class="kpi-val">' + MR.escapeHtml(k.value) + '</div></div>';
    }).join('') + '</div>';

    var moduleBarsHtml = '<div class="bento-grid-2">' + (rev.moduleBars || []).map(function (mb) {
      return (
        '<div style="background:var(--surface-soft);border:1px solid var(--border);border-radius:12px;padding:12px 14px">' +
          '<div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:700;margin-bottom:6px">' +
            '<span>' + MR.escapeHtml(mb.name) + '</span>' +
            '<span style="color:' + MR.escapeHtml(mb.color) + '">' + MR.escapeHtml(mb.scoreText) + '</span>' +
          '</div>' +
          '<div class="radar-track"><div class="radar-fill" style="width:' + mb.pct + '%;background:' + MR.escapeHtml(mb.color) + '"></div></div>' +
          '<div style="font-size:12px;color:var(--text-light);margin-top:5px">' + MR.escapeHtml(mb.detail) + '</div>' +
        '</div>'
      );
    }).join('') + '</div>';

    var chartsHtml = (rev.charts || []).map(function (ch) {
      return (
        '<div class="q-image-box" style="margin-top:16px">' +
          '<img src="' + MR.escapeHtml(ch.src) + '" alt="' + MR.escapeHtml(ch.caption) + '" data-action="zoom-img" data-cap="' + MR.escapeHtml(ch.caption) + '">' +
          '<div class="q-image-cap">' + MR.escapeHtml(ch.caption) + '</div>' +
        '</div>'
      );
    }).join('');

    // Count items per filter
    var totalN = rev.items.length;
    var issuesN = rev.items.filter(function (i) { return i.status === 'wrong' || i.status === 'partial'; }).length;
    var wrongN = rev.items.filter(function (i) { return i.status === 'wrong'; }).length;
    var partialN = rev.items.filter(function (i) { return i.status === 'partial'; }).length;
    var correctN = rev.items.filter(function (i) { return i.status === 'correct'; }).length;
    var essayN = rev.items.filter(function (i) { return i.status === 'essay'; }).length;

    var filterButtons = [
      { key: 'all', label: '全部 (' + totalN + ')' },
      { key: 'issues', label: '错题与扣分 (' + issuesN + ')' },
      { key: 'wrong', label: '完全错误 (' + wrongN + ')' },
      { key: 'partial', label: '部分正确 (' + partialN + ')' },
      { key: 'correct', label: '全对 (' + correctN + ')' },
      { key: 'essay', label: '拓展/写作 (' + essayN + ')' }
    ].map(function (fb) {
      var active = ui.reviewsUi.filter === fb.key ? ' active' : '';
      return '<button class="pill-btn' + active + '" data-action="review-filter" data-filter="' + fb.key + '">' + fb.label + '</button>';
    }).join('');

    var jumpLinks = (rev.sections || []).map(function (sec) {
      var shortTitle = sec.title
        .replace(/（(?:第|每|共|\d+|原卷).*$/, '')
        .replace(/《[^》]+》.*$/, '');
      return '<a href="#rev-' + MR.escapeHtml(rev.id + '-' + sec.id) + '">' + MR.escapeHtml(shortTitle) + '</a>';
    }).join('');

    var sectionsHtml = (rev.sections || []).map(function (sec) {
      var secItems = rev.items.filter(function (it) {
        if (it.section !== sec.id) return false;
        var f = ui.reviewsUi.filter;
        if (f === 'issues') return it.status === 'wrong' || it.status === 'partial';
        if (f !== 'all') return it.status === f;
        return true;
      });
      if (secItems.length === 0 && ui.reviewsUi.filter !== 'all') return '';

      var refHtml = '';
      if (sec.refTitle && Array.isArray(sec.refParagraphs)) {
        refHtml =
          '<div class="drawer-box" style="background:#F0FDFA;border-color:#99F6E4;margin-bottom:12px">' +
            '<div style="font-weight:800;color:#0F766E;margin-bottom:6px">' + MR.escapeHtml(sec.refTitle) + '</div>' +
            sec.refParagraphs.map(function (p) { return '<p style="margin:5px 0;font-size:14px">' + MR.renderText(p) + '</p>'; }).join('') +
          '</div>';
      }

      var itemsHtml = secItems.map(function (it) {
        var badgeCls = it.status === 'correct' ? 'badge-mastered' : (it.status === 'partial' ? 'badge-learning' : (it.status === 'wrong' ? 'badge-original' : 'badge-indigo'));
        var isCollapsed = Object.prototype.hasOwnProperty.call(ui.reviewsUi.collapsedItems, it.id)
          ? ui.reviewsUi.collapsedItems[it.id]
          : ui.reviewsUi.allCollapsed;
        var isMastered = !!revMastered[it.id];

        return (
          '<article class="review-q-card" data-rstatus="' + MR.escapeHtml(it.status) + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
              '<div style="font-size:15.5px;font-weight:800">' + MR.escapeHtml(it.title) + '</div>' +
              '<span class="badge ' + badgeCls + '">' + MR.escapeHtml(it.badge) + '</span>' +
            '</div>' +
            '<div class="drawer-box" style="margin-top:10px">' +
              '<div><strong>原题题干：</strong>' + MR.renderText(it.prompt) + '</div>' +
              (Array.isArray(it.options) && it.options.length > 0 ? (
                '<ul style="margin:8px 0 0 18px;padding:0;font-size:14px">' +
                  it.options.map(function (o) { return '<li style="margin:3px 0">' + MR.renderText(o) + '</li>'; }).join('') +
                '</ul>'
              ) : '') +
            '</div>' +
            (it.image ? (
              '<div class="q-image-box">' +
                '<img src="' + MR.escapeHtml(it.image) + '" alt="' + MR.escapeHtml(it.title) + '" data-action="zoom-img" data-cap="' + MR.escapeHtml(it.title) + '">' +
                '<div class="q-image-cap">点击查看大图</div>' +
              '</div>'
            ) : '') +
            '<div class="drawer-box" style="background:#F1F5F9;margin-top:8px"><strong>王梓育原答：</strong>' + MR.renderText(it.student || '') + '</div>' +
            '<div class="' + (isCollapsed ? 'hidden' : '') + '" style="margin-top:10px;border-top:1px dashed var(--border-strong);padding-top:10px">' +
              '<div class="feedback-banner feedback-ok" style="margin:0 0 8px"><strong>标准答案 / 示范：</strong>' + MR.renderText(it.answer || '') + '</div>' +
              (it.analysis ? '<div style="font-size:14px;margin-bottom:8px"><strong>深度解析：</strong><br>' + MR.renderText(it.analysis) + '</div>' : '') +
              (it.errorNote ? '<div class="drawer-box wrong-box" style="margin-top:6px"><strong>错因诊断：</strong>' + MR.renderText(it.errorNote) + '</div>' : '') +
              (it.tip ? '<div class="drawer-box" style="background:var(--primary-soft);border-color:#C7D2FE;margin-top:6px"><strong>防错提醒：</strong>' + MR.renderText(it.tip) + '</div>' : '') +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px">' +
              '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
                ((it.status === 'wrong' || it.status === 'partial' || it.status === 'essay') ? (
                  '<label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--text-muted);cursor:pointer">' +
                    '<input type="checkbox" data-action="toggle-rev-master" data-rid="' + MR.escapeHtml(rev.id) + '" data-iid="' + MR.escapeHtml(it.id) + '"' + (isMastered ? ' checked' : '') + '>' +
                    '<span>已订正掌握</span>' +
                  '</label>'
                ) : '') +
                (it.trainerQuestionId ? '<button class="btn btn-sm btn-amber" data-action="jump-question-tab" data-qid="' + MR.escapeHtml(it.trainerQuestionId) + '">练原题与变式题 →</button>' : '') +
              '</div>' +
              '<button class="btn btn-sm" data-action="toggle-rev-item" data-iid="' + MR.escapeHtml(it.id) + '">' + (isCollapsed ? '查看解析' : '收起解析') + '</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      return (
        '<div id="rev-' + MR.escapeHtml(rev.id + '-' + sec.id) + '">' +
          '<div class="review-sec-banner">' +
            '<h3 style="margin:0;font-size:16.5px">' + MR.escapeHtml(sec.title) + '</h3>' +
            '<span style="font-size:12.5px;color:#CBD5E1">' + MR.escapeHtml(sec.summary || '') + '</span>' +
          '</div>' +
          refHtml +
          itemsHtml +
        '</div>'
      );
    }).join('');

    var extraChartsHtml = (rev.extraCharts || []).map(function (ec) {
      return (
        '<div class="card">' +
          '<div class="card-title"><span>' + MR.escapeHtml(ec.title) + '</span></div>' +
          '<div class="q-image-box" style="margin:0">' +
            '<img src="' + MR.escapeHtml(ec.src) + '" alt="' + MR.escapeHtml(ec.caption) + '" data-action="zoom-img" data-cap="' + MR.escapeHtml(ec.caption) + '">' +
            '<div class="q-image-cap">' + MR.escapeHtml(ec.caption) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var planHtml = '';
    if (Array.isArray(rev.trainingPlan) && rev.trainingPlan.length > 0) {
      planHtml =
        '<div class="card">' +
          '<div class="card-title"><span>本卷后续提分训练打卡清单（自动保存）</span></div>' +
          '<div class="bento-grid-2">' +
            rev.trainingPlan.map(function (grp) {
              return (
                '<div style="background:var(--surface-soft);border:1px solid var(--border);border-radius:13px;padding:14px 16px">' +
                  '<h4 style="margin:0 0 8px;color:var(--primary);font-size:14.5px">' + MR.escapeHtml(grp.week) + '</h4>' +
                  grp.items.map(function (pi) {
                    var done = !!revPlan[pi.id];
                    return (
                      '<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:7px 0;cursor:pointer;' + (done ? 'text-decoration:line-through;color:#94A3B8' : '') + '">' +
                        '<input type="checkbox" data-action="toggle-rev-plan" data-rid="' + MR.escapeHtml(rev.id) + '" data-pid="' + MR.escapeHtml(pi.id) + '"' + (done ? ' checked' : '') + '>' +
                        '<span>' + MR.renderText(pi.text) + '</span>' +
                      '</label>'
                    );
                  }).join('') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      switcherHtml +
      '<div class="review-hero">' +
        '<div class="review-hero-top">' +
          '<div style="flex:1;min-width:260px">' +
            '<h2 style="margin:0 0 6px;font-size:21px">' + MR.escapeHtml(rev.title) + ' — ' + MR.escapeHtml(rev.subtitle) + '</h2>' +
            '<div style="font-size:13.5px;color:#CBD5E1">' + MR.escapeHtml(rev.studentInfo) + ' ｜ 日期：' + MR.escapeHtml(rev.examDate) + '</div>' +
            '<div style="margin-top:12px;display:flex;gap:9px;flex-wrap:wrap">' +
              (rev.packId ? '<button class="btn btn-amber btn-sm" data-action="open-pack" data-pack="' + MR.escapeHtml(rev.packId) + '">进入本卷错题闯关与变式练习 →</button>' : '') +
              '<button class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3)" data-action="print-review" data-rid="' + MR.escapeHtml(rev.id) + '">打印本卷完整复盘</button>' +
            '</div>' +
          '</div>' +
          '<div class="review-score-pill">' +
            '<div class="review-score-num">' + MR.escapeHtml(rev.scoreDisplay) + '</div>' +
            '<div style="font-size:12px;color:#E2E8F0;margin-top:4px">' + MR.escapeHtml(rev.scoreSub) + '</div>' +
          '</div>' +
        '</div>' +
        (rev.note ? '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.16);font-size:13px;color:#DBEAFE">' + MR.renderText(rev.note) + '</div>' : '') +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title"><span>试卷总评与失分结构</span></div>' +
        kpiHtml +
        moduleBarsHtml +
        chartsHtml +
      '</div>' +

      '<div class="sticky-review-bar">' +
        '<div class="segmented">' + filterButtons + '</div>' +
        '<button class="btn btn-sm" data-action="toggle-all-rev">' + (ui.reviewsUi.allCollapsed ? '展开全部解析' : '自测模式（收起全部解析）') + '</button>' +
      '</div>' +

      '<div class="quick-jump-row">' + jumpLinks + '</div>' +
      sectionsHtml +
      extraChartsHtml +
      planHtml;
  }

  function startSprintPreset(presetKey) {
    var pMap = getProgressMap();
    var pool = [];
    var name = '';
    if (presetKey === 'careless') {
      name = '跨学科审题排雷 5 题';
      pool = Lab.getQuestions({ errorTag: 'read-careless' });
    } else if (presetKey === 'math-hard') {
      name = '数学核心模型与压轴 5 题';
      pool = Lab.getQuestions({ subject: 'math' }).filter(function (q) { return q.difficulty >= 2; });
    } else if (presetKey === 'cn-core') {
      name = '语文阅读与基础踩点 5 题';
      pool = Lab.getQuestions({ subject: 'chinese' });
    } else if (presetKey === 'variants') {
      name = '举一反三变式实战 5 题';
      pool = Lab.getQuestions({ kind: 'variant' });
    } else {
      name = '专攻未掌握错题 5 题';
      pool = Lab.getQuestions({ status: 'unmastered', progressMap: pMap });
      if (pool.length === 0) pool = Lab.getQuestions({});
    }
    var shuffled = pool.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    if (shuffled.length === 0) {
      showToast('题库暂无符合该条件的题目');
      return;
    }
    clearInterval(ui.sprint.timerHandle);
    ui.sprint.active = true;
    ui.sprint.finished = false;
    ui.sprint.presetName = name;
    ui.sprint.questionIds = shuffled.map(function (q) { return q.id; });
    ui.sprint.index = 0;
    ui.sprint.answers = {};
    ui.sprint.secondsLeft = 600;
    if (ui.sprint.timerEnabled) {
      ui.sprint.timerHandle = setInterval(function () {
        if (!ui.sprint.active || ui.sprint.finished) return;
        ui.sprint.secondsLeft--;
        var timerEl = document.getElementById('sprint-timer-text');
        if (timerEl) timerEl.textContent = formatClock(ui.sprint.secondsLeft);
        if (ui.sprint.secondsLeft <= 0) finishSprint();
      }, 1000);
    }
    switchTab('sprint');
  }

  function formatClock(sec) {
    var s = Math.max(0, sec);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function finishSprint() {
    clearInterval(ui.sprint.timerHandle);
    ui.sprint.finished = true;
    var qs = ui.sprint.questionIds.map(function (id) { return Lab.getQuestion(id); }).filter(Boolean);
    var rightCount = 0;
    qs.forEach(function (q) {
      var ans = ui.sprint.answers[q.id];
      var ok = false;
      if (q.questionType === 'choice') ok = (q.acceptedAnswers || []).indexOf(ans) !== -1;
      else if (q.questionType === 'fill') ok = isFillCorrect(ans || '', q.acceptedAnswers);
      else ok = !!ans;
      if (ok) rightCount++;
      Store.recordResult(q.id, ok ? 'mastered' : 'learning', ok ? 15 : 5);
    });
    showToast('微测完成！得分 ' + rightCount + '/' + qs.length + '，已同步掌握度与经验值');
    renderAll();
  }

  function renderSprint() {
    var container = document.getElementById('tab-sprint');
    if (!container) return;

    if (!ui.sprint.active) {
      container.innerHTML =
        '<div class="card">' +
          '<div class="card-title"><span>10 分钟限时微测（一次 5 题，专治考场手生与审题慢）</span></div>' +
          '<p style="color:var(--text-muted);margin-top:0">选择一组微测主题，不看提示独立作答，交卷后自动判定并更新错题掌握度：</p>' +
          '<div style="margin-bottom:14px">' +
            '<label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:14px">' +
              '<input type="checkbox" data-action="toggle-sprint-timer"' + (ui.sprint.timerEnabled ? ' checked' : '') + '>' +
              '<span>开启 10 分钟倒计时提醒</span>' +
            '</label>' +
          '</div>' +
          '<div class="bento-grid-3">' +
            '<div class="pack-card"><div><span class="badge badge-original">推荐</span><h3 style="margin:8px 0 4px">专攻未掌握错题</h3><p style="font-size:13px;color:var(--text-light)">从待攻克/需二刷题中随机抽取 5 题攻坚。</p></div><button class="btn btn-primary btn-sm" data-action="start-sprint" data-preset="unmastered">开始微测 →</button></div>' +
            '<div class="pack-card"><div><span class="badge badge-math">数学</span><h3 style="margin:8px 0 4px">数学核心与压轴</h3><p style="font-size:13px;color:var(--text-light)">数轴折点、环形追及、幻方规律 5 题组合。</p></div><button class="btn btn-primary btn-sm" data-action="start-sprint" data-preset="math-hard">开始微测 →</button></div>' +
            '<div class="pack-card"><div><span class="badge badge-chinese">语文</span><h3 style="margin:8px 0 4px">语文阅读与基础</h3><p style="font-size:13px;color:var(--text-light)">省略号、病句、文言翻译与阅读模板 5 题。</p></div><button class="btn btn-primary btn-sm" data-action="start-sprint" data-preset="cn-core">开始微测 →</button></div>' +
            '<div class="pack-card"><div><span class="badge badge-indigo">跨学科</span><h3 style="margin:8px 0 4px">审题排雷专项</h3><p style="font-size:13px;color:var(--text-light)">专练“第二次”“输了3场”“两文都”等审题陷阱。</p></div><button class="btn btn-primary btn-sm" data-action="start-sprint" data-preset="careless">开始微测 →</button></div>' +
            '<div class="pack-card"><div><span class="badge badge-variant">变式</span><h3 style="margin:8px 0 4px">举一反三新题挑战</h3><p style="font-size:13px;color:var(--text-light)">全部抽取同源变式题，检验真正学会没！</p></div><button class="btn btn-amber btn-sm" data-action="start-sprint" data-preset="variants">开始微测 →</button></div>' +
          '</div>' +
        '</div>';
      return;
    }

    var qs = ui.sprint.questionIds.map(function (id) { return Lab.getQuestion(id); }).filter(Boolean);
    if (ui.sprint.finished) {
      var correctTotal = 0;
      var rowsHtml = qs.map(function (q, i) {
        var ans = ui.sprint.answers[q.id] || '（未作答）';
        var ok = false;
        if (q.questionType === 'choice') ok = (q.acceptedAnswers || []).indexOf(ans) !== -1;
        else if (q.questionType === 'fill') ok = isFillCorrect(ans, q.acceptedAnswers);
        else ok = ans !== '（未作答）';
        if (ok) correctTotal++;
        return (
          '<div class="drawer-box" style="margin-bottom:10px">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
              '<strong>第 ' + (i + 1) + ' 题 · ' + MR.escapeHtml(q.sourceNo + ' ' + q.topic) + '</strong>' +
              '<span class="badge ' + (ok ? 'badge-mastered' : 'badge-original') + '">' + (q.questionType === 'subjective' ? (ok ? '已作答（请对照踩点）' : '未作答') : (ok ? '正确' : '待巩固')) + '</span>' +
            '</div>' +
            '<div style="font-size:13.5px;margin-top:6px">你的作答：' + MR.escapeHtml(ans) + ' ｜ 参考答案：' + MR.renderText((q.acceptedAnswers || [])[0] || '详见解析') + '</div>' +
            '<div style="margin-top:8px"><button class="btn btn-sm" data-action="jump-question-tab" data-qid="' + MR.escapeHtml(q.id) + '">在闯关模式查看完整解析 →</button></div>' +
          '</div>'
        );
      }).join('');

      container.innerHTML =
        '<div class="focus-column"><div class="card">' +
          '<div class="card-title"><span>微测成绩单 · ' + MR.escapeHtml(ui.sprint.presetName) + '</span><span class="badge badge-mastered">完成 ' + correctTotal + ' / ' + qs.length + '</span></div>' +
          rowsHtml +
          '<div style="margin-top:14px"><button class="btn btn-primary" data-action="exit-sprint">返回微测选题页</button></div>' +
        '</div></div>';
      return;
    }

    var curQ = qs[ui.sprint.index];
    var curAns = ui.sprint.answers[curQ.id] || '';
    var inputArea = '';
    if (curQ.questionType === 'choice') {
      inputArea = '<div class="option-list">' + (curQ.options || []).map(function (opt) {
        var sel = curAns === opt.key ? ' correct' : '';
        return '<button class="option-btn' + sel + '" data-action="sprint-pick" data-key="' + MR.escapeHtml(opt.key) + '"><span class="option-key">' + MR.escapeHtml(opt.key) + '</span><span>' + MR.renderText(opt.text) + '</span></button>';
      }).join('') + '</div>';
    } else if (curQ.questionType === 'fill') {
      inputArea = '<input id="sprint-text-ans" class="form-input form-input-full" type="text" placeholder="输入答案..." value="' + MR.escapeHtml(curAns) + '">';
    } else {
      inputArea = '<textarea id="sprint-text-ans" class="form-textarea" placeholder="按 ①②③ 分点作答或写清关键推导步骤...">' + MR.escapeHtml(curAns) + '</textarea>';
    }

    container.innerHTML =
      '<div class="focus-column"><div class="card">' +
        '<div class="card-title">' +
          '<span>' + MR.escapeHtml(ui.sprint.presetName) + '（第 ' + (ui.sprint.index + 1) + ' / ' + qs.length + ' 题）</span>' +
          (ui.sprint.timerEnabled ? '<span class="badge badge-original" id="sprint-timer-text">' + formatClock(ui.sprint.secondsLeft) + '</span>' : '') +
        '</div>' +
        '<div style="font-size:13px;color:var(--text-light);margin-bottom:6px">' + MR.escapeHtml(curQ.packTitle + ' · ' + curQ.sourceNo + ' · ' + curQ.topic) + '</div>' +
        (curQ.passage ? '<div class="passage-box">' + MR.renderText(curQ.passage) + '</div>' : '') +
        '<div class="q-stem">' + MR.renderText(curQ.stem) + '</div>' +
        (curQ.image ? '<div class="q-image-box"><img src="' + MR.escapeHtml(curQ.image) + '" data-action="zoom-img" data-cap="' + MR.escapeHtml(curQ.imageCaption || '') + '"></div>' : '') +
        inputArea +
        '<div style="display:flex;justify-content:space-between;margin-top:16px;flex-wrap:wrap;gap:10px">' +
          '<button class="btn" data-action="exit-sprint">退出微测</button>' +
          '<div style="display:flex;gap:8px">' +
            '<button class="btn" data-action="sprint-prev"' + (ui.sprint.index <= 0 ? ' disabled' : '') + '>← 上一题</button>' +
            (ui.sprint.index < qs.length - 1
              ? '<button class="btn btn-primary" data-action="sprint-next">下一题 →</button>'
              : '<button class="btn btn-emerald" data-action="sprint-finish">交卷并批改</button>') +
          '</div>' +
        '</div>' +
      '</div></div>';
  }

  function renderMethodCards() {
    var container = document.getElementById('tab-cards');
    if (!container) return;
    var memorized = Store.load().memorizedCards || [];
    var cards = Lab.state.methodCards.filter(function (c) {
      return ui.cardFilterSubject === 'all' || c.subject === ui.cardFilterSubject;
    });

    var filterBar = ['all', 'math', 'chinese'].map(function (key) {
      var label = key === 'all' ? '全部方法卡' : (key === 'math' ? '数学专卡' : '语文专卡');
      var active = ui.cardFilterSubject === key ? ' active' : '';
      return '<button class="pill-btn' + active + '" data-action="card-filter" data-subject="' + key + '">' + label + '</button>';
    }).join('');

    var cardsHtml = cards.map(function (c) {
      var isMem = memorized.indexOf(c.id) !== -1;
      var badgeCls = c.subject === 'math' ? 'badge-math' : (c.subject === 'chinese' ? 'badge-chinese' : 'badge-indigo');
      return (
        '<div class="method-card' + (isMem ? ' memorized' : '') + '">' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
              '<span class="badge ' + badgeCls + '">' + MR.escapeHtml(c.badge) + '</span>' +
              '<span style="font-size:12px;color:var(--text-light)">' + MR.escapeHtml(c.subtitle || '') + '</span>' +
            '</div>' +
            '<h3 style="margin:10px 0 10px;font-size:17px">' + MR.escapeHtml(c.title) + '</h3>' +
            '<ol class="method-steps">' +
              (c.steps || []).map(function (s) { return '<li>' + MR.renderText(s) + '</li>'; }).join('') +
            '</ol>' +
            (c.example ? '<div class="drawer-box" style="margin-top:10px;font-size:13.5px"><strong>实战举例：</strong>' + MR.renderText(c.example) + '</div>' : '') +
            (c.warning ? '<div class="takeaway-banner" style="font-size:13px">避坑提醒：' + MR.renderText(c.warning) + '</div>' : '') +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
            '<button class="btn btn-sm ' + (isMem ? 'btn-emerald' : '') + '" data-action="toggle-card-mem" data-cid="' + MR.escapeHtml(c.id) + '">' + (isMem ? '已熟记' : '标记为已熟记') + '</button>' +
            '<button class="btn btn-sm btn-primary" data-action="practice-card" data-cid="' + MR.escapeHtml(c.id) + '">去练关联错题 →</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      '<div class="card">' +
        '<div class="card-title"><span>高频题型解题方法速查卡（已熟记 ' + memorized.length + ' / ' + Lab.state.methodCards.length + ' 张）</span></div>' +
        '<div class="segmented">' + filterBar + '</div>' +
      '</div>' +
      '<div class="bento-grid-2">' + cardsHtml + '</div>';
  }

  function getHubScopedQuestions() {
    return Lab.getQuestions({
      subject: ui.hub.scopeSubject,
      kind: ui.hub.scopeKind,
      status: ui.hub.scopeStatus,
      progressMap: getProgressMap()
    });
  }

  function buildAiPromptTemplate() {
    return [
      '请分析我上传的新试卷照片/PDF，并严格按照下面模块化的 JSON 试卷包格式输出（可直接粘贴导入我的《初中错题训练集》网页，或保存为 data/packs/<学科>/<文件名>.js）：',
      '1. 先对原卷失分点与习惯进行简要诊断；',
      '2. 输出一个完整 JSON 对象，包含字段：id（唯一英文）、subject（math/chinese/english/geography）、title（试卷全称）、examDate、scoreSummary、highlights（数组）、habitReminders（数组）、questions（数组）；',
      '3. 每道原卷错题（kind: "original"）必须配套生成 1~2 道举一反三同源变式题（kind: "variant", parentId 指向原题 id）；',
      '4. 每道题包含：id、kind、parentId、sourceNo、topic、questionType（choice/fill/subjective）、difficulty（1~3）、scoreLost、errorTags（从 read-careless / calc-slip / concept-gap / model-missing / expression-habit 中选）、methodCardIds、stem（行内数学公式用 $...$ 包裹）、passage（语文阅读节选）、options（选择题）、acceptedAnswers、rubric（主观题红笔踩点清单）、studentWrong、diagnosis、hints（2步渐进提示）、solution、takeaway（防错口诀）。'
    ].join('\n');
  }

  function renderHub() {
    var container = document.getElementById('tab-hub');
    if (!container) return;
    var scoped = getHubScopedQuestions();
    var printHtml = Exporter.buildPrintHtml(scoped, ui.hub.printMode);
    var printSheetEl = document.getElementById('print-sheet');
    if (printSheetEl) {
      printSheetEl.innerHTML = printHtml;
    }

    var st = Store.load();
    var customPacks = Array.isArray(st.customPacks) ? st.customPacks : [];
    var customPackOptions = customPacks.map(function (p) {
      return '<option value="' + MR.escapeHtml(p.id) + '">' + MR.escapeHtml(p.title) + '（已有 ' + (p.questions || []).length + ' 题）</option>';
    }).join('');

    var customPacksListHtml = customPacks.length === 0
      ? '<p style="font-size:13px;color:var(--text-light);margin:6px 0">暂无通过网页添加的自定义试卷包（下面添加后会显示在这里，可一键导出为永久 `.js` 模块文件）。</p>'
      : customPacks.map(function (p) {
          return (
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:10px;margin-top:8px;flex-wrap:wrap">' +
              '<div><strong>' + MR.escapeHtml(p.title) + '</strong> <span class="badge">' + MR.escapeHtml(p.subject) + ' · ' + (p.questions || []).length + ' 题</span></div>' +
              '<div style="display:flex;gap:8px">' +
                '<button class="btn btn-sm btn-primary" data-action="export-custom-js" data-pid="' + MR.escapeHtml(p.id) + '">导出永久 .js 模块</button>' +
                '<button class="btn btn-sm btn-rose" data-action="remove-custom-pack" data-pid="' + MR.escapeHtml(p.id) + '">删除</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

    container.innerHTML =
      '<div class="card">' +
        '<div class="card-title"><span>一、纸质刷题卷打印 & 幕布复盘卡导出</span><span class="badge badge-indigo">当前选中 ' + scoped.length + ' 题</span></div>' +
        '<div class="filter-bar" style="margin-bottom:14px">' +
          '<select class="form-select" data-action="hub-scope" data-key="scopeSubject">' +
            '<option value="all"' + (ui.hub.scopeSubject === 'all' ? ' selected' : '') + '>全部学科</option>' +
            Lab.state.subjects.filter(function (s) { return s.status === 'active'; }).map(function (s) {
              return '<option value="' + MR.escapeHtml(s.id) + '"' + (ui.hub.scopeSubject === s.id ? ' selected' : '') + '>' + MR.escapeHtml(s.name) + '</option>';
            }).join('') +
          '</select>' +
          '<select class="form-select" data-action="hub-scope" data-key="scopeKind">' +
            '<option value="all"' + (ui.hub.scopeKind === 'all' ? ' selected' : '') + '>原卷错题 + 变式巩固</option>' +
            '<option value="original"' + (ui.hub.scopeKind === 'original' ? ' selected' : '') + '>仅原卷错题</option>' +
            '<option value="variant"' + (ui.hub.scopeKind === 'variant' ? ' selected' : '') + '>仅举一反三变式</option>' +
          '</select>' +
          '<select class="form-select" data-action="hub-scope" data-key="scopeStatus">' +
            '<option value="all"' + (ui.hub.scopeStatus === 'all' ? ' selected' : '') + '>全部掌握度</option>' +
            '<option value="unmastered"' + (ui.hub.scopeStatus === 'unmastered' ? ' selected' : '') + '>仅未彻底掌握的题</option>' +
          '</select>' +
          '<select class="form-select" data-action="hub-scope" data-key="printMode">' +
            '<option value="blank"' + (ui.hub.printMode === 'blank' ? ' selected' : '') + '>空白刷题卷（留出作答横线）</option>' +
            '<option value="review"' + (ui.hub.printMode === 'review' ? ' selected' : '') + '>精讲复盘卷（含错因+解析+口诀）</option>' +
          '</select>' +
          '<button class="btn btn-primary" data-action="print-now">立即打印 / 存为 PDF</button>' +
          '<button class="btn btn-amber" data-action="export-mubu">导出幕布兼容复盘卡 (.md)</button>' +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--text-light);margin-bottom:8px">实时排版预览（打印时自动切换 A4 纸张并隐藏侧边栏）：</div>' +
        '<div class="print-preview-frame">' + printHtml + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title"><span>二、新试卷扩充中心（以后考完新卷子，三种零门槛方式直接加入）</span></div>' +
        '<div class="bento-grid-2">' +
          '<div style="border:1px solid var(--border);border-radius:14px;padding:16px">' +
            '<h3 style="margin:0 0 10px;font-size:15.5px">方式 A · 随手录入新错题 / 新建试卷包</h3>' +
            '<div class="form-grid">' +
              '<div><label class="field-label">归属试卷包</label><select id="quick-pack-select" class="form-select" style="width:100%"><option value="__new__">＋ 新建一张试卷包</option>' + customPackOptions + '</select></div>' +
              '<div><label class="field-label">学科</label><select id="quick-subject" class="form-select" style="width:100%"><option value="math">数学</option><option value="chinese">语文</option><option value="english">英语</option><option value="geography">地理</option><option value="science">科学</option></select></div>' +
              '<div><label class="field-label">新试卷名称（新建时填）</label><input id="quick-pack-title" class="form-input form-input-full" type="text" placeholder="如：2026学年第一学期数学练习五"></div>' +
              '<div><label class="field-label">原题号</label><input id="quick-source-no" class="form-input form-input-full" type="text" placeholder="如：第 14 题"></div>' +
              '<div><label class="field-label">考点名称</label><input id="quick-topic" class="form-input form-input-full" type="text" placeholder="如：一元一次方程行程应用"></div>' +
              '<div><label class="field-label">错因标签</label><select id="quick-err-tag" class="form-select" style="width:100%">' +
                Lab.state.errorTags.map(function (t) { return '<option value="' + MR.escapeHtml(t.id) + '">' + MR.escapeHtml(t.name) + '</option>'; }).join('') +
              '</select></div>' +
              '<div><label class="field-label">题型</label><select id="quick-qtype" class="form-select" style="width:100%"><option value="fill">填空 / 计算题</option><option value="choice">选择题（A/B/C/D）</option><option value="subjective">主观解答 / 阅读大题</option></select></div>' +
              '<div><label class="field-label">当时错解（选填）</label><input id="quick-wrong" class="form-input form-input-full" type="text" placeholder="如：选 B 或 漏算第2解"></div>' +
            '</div>' +
            '<div style="margin-top:10px"><label class="field-label">完整题干（支持 $...$ 数学公式）</label><textarea id="quick-stem" class="form-textarea" placeholder="请输入题目内容..."></textarea></div>' +
            '<div style="margin-top:8px"><label class="field-label">选择题选项（仅选择题填，每行一个，如 A. 内容）</label><textarea id="quick-options" class="form-textarea" style="min-height:60px" placeholder="A. ...&#10;B. ...&#10;C. ...&#10;D. ..."></textarea></div>' +
            '<div class="form-grid" style="margin-top:8px">' +
              '<div><label class="field-label">标准答案（选择填字母，填空填答案）</label><input id="quick-answer" class="form-input form-input-full" type="text" placeholder="如：C 或 12"></div>' +
              '<div><label class="field-label">一句话防错口诀</label><input id="quick-takeaway" class="form-input form-input-full" type="text" placeholder="如：看清“第二次”再列方程"></div>' +
            '</div>' +
            '<div style="margin-top:8px"><label class="field-label">详细解析（或主观题踩点要点）</label><textarea id="quick-solution" class="form-textarea" style="min-height:64px" placeholder="写明核心步骤或得分点..."></textarea></div>' +
            '<div style="margin-top:10px"><button class="btn btn-primary" data-action="submit-quick-add">加入错题库并立即训练</button></div>' +
          '</div>' +

          '<div style="display:flex;flex-direction:column;gap:14px">' +
            '<div style="border:1px solid var(--border);border-radius:14px;padding:16px">' +
              '<h3 style="margin:0 0 8px;font-size:15.5px">方式 B · 导入 JSON 试卷包（文件或直接粘贴）</h3>' +
              '<div style="margin-bottom:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
                '<input id="import-pack-file" type="file" accept=".json">' +
                '<button class="btn btn-sm" data-action="download-json-template">下载空白 JSON 模板</button>' +
              '</div>' +
              '<textarea id="import-pack-paste" class="form-textarea" placeholder="也可以直接把 AI 生成的试卷包 JSON 粘贴到这里，点击下方按钮立即加载..."></textarea>' +
              '<div style="margin-top:8px"><button class="btn btn-emerald btn-sm" data-action="import-pack-json">校验并导入试卷包</button></div>' +
            '</div>' +

            '<div style="border:1px solid var(--border);border-radius:14px;padding:16px">' +
              '<h3 style="margin:0 0 8px;font-size:15.5px">方式 C · AI 一键扩充新试卷标准指令</h3>' +
              '<p style="font-size:13px;color:var(--text-light);margin:0 0 10px">考完新卷子后，把试卷照片/PDF 发给 AI 并粘贴这条指令，即可自动产出原题复盘＋变式题包：</p>' +
              '<button class="btn btn-amber btn-sm" data-action="copy-ai-prompt">一键复制 AI 扩充提示词</button>' +
            '</div>' +

            '<div style="border:1px solid var(--border);border-radius:14px;padding:16px">' +
              '<h3 style="margin:0 0 6px;font-size:15.5px">已通过网页添加的自定义试卷包</h3>' +
              '<p style="font-size:12.5px;color:var(--text-light);margin:0">导出为 `.js` 放入 `data/packs/<学科>/` 并运行 `python tools/sync_manifest.py` 即可同步至 GitHub Pages 与本地离线包！</p>' +
              customPacksListHtml +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="card-title"><span>三、学习进度与经验值备份</span></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
          '<button class="btn" data-action="export-backup">导出学习进度备份 (.json)</button>' +
          '<label class="btn" style="cursor:pointer">导入恢复进度 (.json)<input id="import-backup-file" type="file" accept=".json" style="display:none"></label>' +
          '<button class="btn btn-rose" data-action="reset-progress">清空打卡进度（保留题库）</button>' +
        '</div>' +
      '</div>';
  }

  function renderAll() {
    renderProfileWidgets();
    if (ui.activeTab === 'dashboard') renderDashboard();
    if (ui.activeTab === 'trainer') renderTrainer();
    if (ui.activeTab === 'reviews') renderReviews();
    if (ui.activeTab === 'sprint') renderSprint();
    if (ui.activeTab === 'cards') renderMethodCards();
    if (ui.activeTab === 'hub') renderHub();
  }

  function handleQuickAddSubmit() {
    var packSel = document.getElementById('quick-pack-select').value;
    var subject = document.getElementById('quick-subject').value;
    var packTitle = document.getElementById('quick-pack-title').value.trim();
    var sourceNo = document.getElementById('quick-source-no').value.trim() || '新错题';
    var topic = document.getElementById('quick-topic').value.trim() || '综合考点';
    var errTag = document.getElementById('quick-err-tag').value;
    var qType = document.getElementById('quick-qtype').value;
    var studentWrong = document.getElementById('quick-wrong').value.trim();
    var stem = document.getElementById('quick-stem').value.trim();
    var rawOpts = document.getElementById('quick-options').value.trim();
    var answerRaw = document.getElementById('quick-answer').value.trim();
    var takeaway = document.getElementById('quick-takeaway').value.trim();
    var solution = document.getElementById('quick-solution').value.trim();

    if (!stem) {
      showToast('请先填写完整题干');
      return;
    }

    var packMeta;
    if (packSel === '__new__') {
      if (!packTitle) {
        showToast('新建试卷包时，请填写新试卷名称');
        return;
      }
      packMeta = { id: 'custom_' + subject + '_' + Date.now(), subject: subject, title: packTitle };
    } else {
      var found = Lab.getPack(packSel);
      packMeta = found ? { id: found.id, subject: found.subject, title: found.title } : { id: packSel, subject: subject, title: packTitle || packSel };
    }

    var options = [];
    if (qType === 'choice' && rawOpts) {
      options = rawOpts.split('\n').map(function (line) { return line.trim(); }).filter(Boolean).map(function (line, idx) {
        var m = line.match(/^([A-Da-d])[.、:：\s]+(.*)$/);
        var k = m ? m[1].toUpperCase() : String.fromCharCode(65 + idx);
        return { key: k, text: m ? m[2] : line, feedback: '' };
      });
    }

    var accepted = answerRaw ? [answerRaw] : [];
    var rubric = [];
    if (qType === 'subjective') {
      rubric = solution ? solution.split('\n').map(function (s) { return s.trim(); }).filter(Boolean) : ['① 写明核心思路与关键词'];
    }

    var qObj = {
      id: 'q_' + Date.now(),
      kind: 'original',
      parentId: null,
      sourceNo: sourceNo,
      topic: topic,
      questionType: qType,
      difficulty: 2,
      scoreLost: '新增错题',
      errorTags: [errTag],
      methodCardIds: [],
      stem: stem,
      passage: '',
      options: options,
      acceptedAnswers: accepted,
      rubric: rubric,
      studentWrong: studentWrong || null,
      diagnosis: studentWrong ? ('原错解：' + studentWrong) : '',
      hints: [],
      solution: solution || ('参考答案：' + (answerRaw || '见题干要点')),
      takeaway: takeaway,
      image: null,
      imageCaption: ''
    };

    var res = Store.addQuestionToCustomPack(packMeta, qObj);
    Lab.registerPack(res.pack);
    showToast('已加入错题库！共 ' + res.pack.questions.length + ' 题');
    openInTrainer({ packId: res.pack.id }, qObj.id);
  }

  function handleImportPackText(rawText) {
    try {
      var parsed = JSON.parse(rawText);
      if (!parsed.id || !parsed.subject || !parsed.title || !Array.isArray(parsed.questions)) {
        showToast('JSON 缺少必填字段（id / subject / title / questions）');
        return;
      }
      Store.saveCustomPack(parsed);
      Lab.registerPack(Object.assign({}, parsed, { isCustom: true }));
      showToast('成功导入新试卷包《' + parsed.title + '》（' + parsed.questions.length + ' 题）！');
      renderAll();
    } catch (e) {
      showToast('JSON 解析失败：' + e.message);
    }
  }

  function setupEvents() {
    document.getElementById('main-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('.nav-btn');
      if (btn) switchTab(btn.getAttribute('data-tab'));
    });

    document.getElementById('mobile-bottom-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('.m-nav-btn');
      if (btn) switchTab(btn.getAttribute('data-tab'));
    });

    document.getElementById('app-shell').addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (!el) return;
      var action = el.getAttribute('data-action');

      if (action === 'filter-tag') {
        openInTrainer({ errorTag: el.getAttribute('data-tag') });
      } else if (action === 'open-pack') {
        openInTrainer({ packId: el.getAttribute('data-pack') });
      } else if (action === 'open-pack-variants') {
        openInTrainer({ packId: el.getAttribute('data-pack'), kind: 'variant' });
      } else if (action === 'open-unmastered') {
        openInTrainer({ status: 'unmastered' });
      } else if (action === 'open-review') {
        openReviewById(el.getAttribute('data-rid'));
      } else if (action === 'goto-reviews') {
        switchTab('reviews');
      } else if (action === 'quick-sprint-unmastered') {
        startSprintPreset('unmastered');
      } else if (action === 'goto-hub') {
        switchTab('hub');
      } else if (action === 'set-filter') {
        ui.filters[el.getAttribute('data-key')] = el.getAttribute('data-val');
        resetTrainerQuestionState();
        renderTrainer();
      } else if (action === 'reset-filters') {
        ui.filters = { subject: 'all', packId: 'all', errorTag: 'all', kind: 'all', status: 'all', search: '' };
        resetTrainerQuestionState();
        renderTrainer();
      } else if (action === 'select-q' || action === 'jump-question') {
        ui.currentQuestionId = el.getAttribute('data-qid');
        resetTrainerQuestionState();
        renderTrainer();
      } else if (action === 'jump-question-tab') {
        openInTrainer({}, el.getAttribute('data-qid'));
      } else if (action === 'pick-choice') {
        ui.trainerUi.selectedChoice = el.getAttribute('data-key');
        renderTrainer();
      } else if (action === 'check-fill') {
        var inp = document.getElementById('fill-answer-input');
        ui.trainerUi.fillInput = inp ? inp.value : '';
        var cur = Lab.getQuestion(ui.currentQuestionId);
        ui.trainerUi.fillChecked = cur ? isFillCorrect(ui.trainerUi.fillInput, cur.acceptedAnswers) : false;
        renderTrainer();
      } else if (action === 'toggle-rubric') {
        var draftEl = document.getElementById('subjective-draft');
        if (draftEl) ui.trainerUi.subjectiveDraft = draftEl.value;
        ui.trainerUi.showRubric = !ui.trainerUi.showRubric;
        renderTrainer();
      } else if (action === 'toggle-wrong') {
        ui.trainerUi.showWrong = !ui.trainerUi.showWrong;
        renderTrainer();
      } else if (action === 'next-hint') {
        var qObj = Lab.getQuestion(ui.currentQuestionId);
        var maxH = (qObj && Array.isArray(qObj.hints)) ? qObj.hints.length : 0;
        ui.trainerUi.hintLevel = ui.trainerUi.hintLevel < maxH ? ui.trainerUi.hintLevel + 1 : 0;
        renderTrainer();
      } else if (action === 'toggle-solution') {
        ui.trainerUi.showSolution = !ui.trainerUi.showSolution;
        renderTrainer();
      } else if (action === 'open-card-tab') {
        ui.cardFilterSubject = el.getAttribute('data-subject') || 'all';
        switchTab('cards');
      } else if (action === 'mark-status') {
        var stVal = el.getAttribute('data-status');
        var xp = stVal === 'mastered' ? 20 : (stVal === 'learning' ? 10 : 0);
        Store.recordResult(ui.currentQuestionId, stVal, xp);
        showToast(stVal === 'mastered' ? '彻底拿下 +20 XP' : (stVal === 'learning' ? '已标记需二刷 +10 XP' : '已标记待攻克'));
        renderAll();
      } else if (action === 'prev-q' || action === 'next-q') {
        var curList = getFilteredQuestions();
        var curIdx = curList.findIndex(function (x) { return x.id === ui.currentQuestionId; });
        var nextIdx = action === 'prev-q' ? curIdx - 1 : curIdx + 1;
        if (nextIdx >= 0 && nextIdx < curList.length) {
          ui.currentQuestionId = curList[nextIdx].id;
          resetTrainerQuestionState();
          renderTrainer();
        }
      } else if (action === 'select-review') {
        openReviewById(el.getAttribute('data-rid'));
      } else if (action === 'review-filter') {
        ui.reviewsUi.filter = el.getAttribute('data-filter');
        renderReviews();
      } else if (action === 'toggle-all-rev') {
        ui.reviewsUi.allCollapsed = !ui.reviewsUi.allCollapsed;
        ui.reviewsUi.collapsedItems = {};
        renderReviews();
      } else if (action === 'toggle-rev-item') {
        var iid = el.getAttribute('data-iid');
        var curCol = Object.prototype.hasOwnProperty.call(ui.reviewsUi.collapsedItems, iid)
          ? ui.reviewsUi.collapsedItems[iid]
          : ui.reviewsUi.allCollapsed;
        ui.reviewsUi.collapsedItems[iid] = !curCol;
        renderReviews();
      } else if (action === 'print-review') {
        var revObj = Lab.getReview(el.getAttribute('data-rid'));
        if (revObj) {
          document.getElementById('print-sheet').innerHTML = Exporter.buildReviewPrintHtml(revObj);
          window.print();
        }
      } else if (action === 'zoom-img') {
        var modal = document.getElementById('lightbox-modal');
        document.getElementById('lightbox-img').src = el.getAttribute('src');
        document.getElementById('lightbox-caption').textContent = el.getAttribute('data-cap') || '配图放大预览';
        modal.classList.remove('hidden');
      } else if (action === 'start-sprint') {
        startSprintPreset(el.getAttribute('data-preset'));
      } else if (action === 'exit-sprint') {
        clearInterval(ui.sprint.timerHandle);
        ui.sprint.active = false;
        ui.sprint.finished = false;
        renderSprint();
      } else if (action === 'sprint-pick') {
        var qId = ui.sprint.questionIds[ui.sprint.index];
        ui.sprint.answers[qId] = el.getAttribute('data-key');
        renderSprint();
      } else if (action === 'sprint-prev' || action === 'sprint-next') {
        var sprintInput = document.getElementById('sprint-text-ans');
        if (sprintInput) ui.sprint.answers[ui.sprint.questionIds[ui.sprint.index]] = sprintInput.value;
        ui.sprint.index += (action === 'sprint-next' ? 1 : -1);
        renderSprint();
      } else if (action === 'sprint-finish') {
        var finInput = document.getElementById('sprint-text-ans');
        if (finInput) ui.sprint.answers[ui.sprint.questionIds[ui.sprint.index]] = finInput.value;
        finishSprint();
      } else if (action === 'card-filter') {
        ui.cardFilterSubject = el.getAttribute('data-subject');
        renderMethodCards();
      } else if (action === 'toggle-card-mem') {
        Store.toggleCardMemorized(el.getAttribute('data-cid'));
        renderMethodCards();
      } else if (action === 'practice-card') {
        openInTrainer({ methodCardId: el.getAttribute('data-cid') });
      } else if (action === 'print-now') {
        var scoped = getHubScopedQuestions();
        document.getElementById('print-sheet').innerHTML = Exporter.buildPrintHtml(scoped, ui.hub.printMode);
        window.print();
      } else if (action === 'export-mubu') {
        var md = Exporter.buildMubuMarkdown(getHubScopedQuestions());
        Exporter.downloadFile('王梓育初中错题复盘卡-幕布版.md', md, 'text/markdown;charset=utf-8');
        showToast('已下载幕布兼容 Markdown 文件！');
      } else if (action === 'submit-quick-add') {
        handleQuickAddSubmit();
      } else if (action === 'import-pack-json') {
        var pasteEl = document.getElementById('import-pack-paste');
        if (!pasteEl || !pasteEl.value.trim()) {
          showToast('请先选择 .json 文件或粘贴 JSON 内容');
          return;
        }
        handleImportPackText(pasteEl.value.trim());
      } else if (action === 'download-json-template') {
        var tpl = {
          id: '2026_g6s1_new_exam',
          subject: 'math',
          title: '2026学年新试卷名称',
          examDate: '2026-12-20',
          scoreSummary: '85 / 100',
          highlights: ['卷面优点'],
          habitReminders: ['习惯提醒'],
          questions: [{
            id: 'new-q01', kind: 'original', parentId: null, sourceNo: '第 1 题', topic: '考点名称',
            questionType: 'choice', difficulty: 1, scoreLost: '扣3分', errorTags: ['read-careless'],
            methodCardIds: ['mc-all-circle'], stem: '完整题干，支持 $...$ 公式', passage: '',
            options: [{ key: 'A', text: '选项A', feedback: '解析' }, { key: 'B', text: '选项B', feedback: '解析' }],
            acceptedAnswers: ['A'], rubric: [], studentWrong: '原错选 B', diagnosis: '错因诊断',
            hints: ['提示1', '提示2'], solution: '完整解析', takeaway: '防错口诀', image: null, imageCaption: ''
          }]
        };
        Exporter.downloadFile('新试卷包空白模板.json', JSON.stringify(tpl, null, 2), 'application/json;charset=utf-8');
      } else if (action === 'copy-ai-prompt') {
        var promptTxt = buildAiPromptTemplate();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(promptTxt).then(function () {
            showToast('AI 扩充提示词已复制到剪贴板！');
          });
        } else {
          showToast('请参考 README 指南复制 AI 提示词');
        }
      } else if (action === 'export-custom-js') {
        var pid = el.getAttribute('data-pid');
        var pack = Lab.getPack(pid);
        if (pack) {
          Exporter.downloadFile(pid + '.js', Exporter.buildPackJsModule(pack), 'application/javascript;charset=utf-8');
          showToast('已导出永久 .js 模块！');
        }
      } else if (action === 'remove-custom-pack') {
        var rpid = el.getAttribute('data-pid');
        Store.removeCustomPack(rpid);
        Lab.removePack(rpid);
        showToast('已移除自定义试卷包');
        renderAll();
      } else if (action === 'export-backup') {
        Exporter.downloadFile('王梓育错题进度备份.json', Store.exportBackupJSON(), 'application/json;charset=utf-8');
        showToast('已导出进度备份文件');
      } else if (action === 'reset-progress') {
        if (window.confirm('确定要清空所有打卡进度和经验值吗？（题库与自定义试卷包会保留）')) {
          Store.resetProgress();
          showToast('打卡进度已重置');
          renderAll();
        }
      }
    });

    document.getElementById('app-shell').addEventListener('change', function (e) {
      var el = e.target;
      var action = el.getAttribute('data-action');
      if (action === 'filter-select') {
        ui.filters[el.getAttribute('data-key')] = el.value;
        resetTrainerQuestionState();
        renderTrainer();
      } else if (action === 'toggle-rubric-item') {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        Store.toggleChecklist(ui.currentQuestionId, idx, el.checked);
        renderTrainer();
      } else if (action === 'toggle-rev-master') {
        Store.toggleReviewMastered(el.getAttribute('data-rid'), el.getAttribute('data-iid'), el.checked);
      } else if (action === 'toggle-rev-plan') {
        Store.toggleReviewPlan(el.getAttribute('data-rid'), el.getAttribute('data-pid'), el.checked);
        renderReviews();
      } else if (action === 'toggle-sprint-timer') {
        ui.sprint.timerEnabled = el.checked;
      } else if (action === 'hub-scope') {
        ui.hub[el.getAttribute('data-key')] = el.value;
        renderHub();
      } else if (el.id === 'import-pack-file' && el.files && el.files[0]) {
        var reader = new FileReader();
        reader.onload = function () { handleImportPackText(reader.result); };
        reader.readAsText(el.files[0], 'utf-8');
      } else if (el.id === 'import-backup-file' && el.files && el.files[0]) {
        var bReader = new FileReader();
        bReader.onload = function () {
          try {
            Store.importBackupJSON(bReader.result);
            syncCustomPacksFromStorage();
            showToast('进度与自定义题包恢复成功！');
            renderAll();
          } catch (err) {
            showToast('恢复失败：' + err.message);
          }
        };
        bReader.readAsText(el.files[0], 'utf-8');
      }
    });

    document.getElementById('app-shell').addEventListener('input', function (e) {
      var el = e.target;
      if (el.id === 'trainer-search') {
        ui.filters.search = el.value;
        renderTrainer();
        var reFocused = document.getElementById('trainer-search');
        if (reFocused) {
          reFocused.focus();
          reFocused.setSelectionRange(reFocused.value.length, reFocused.value.length);
        }
      } else if (el.id === 'personal-note-input' && ui.currentQuestionId) {
        Store.setSelfNote(ui.currentQuestionId, el.value);
      } else if (el.id === 'fill-answer-input') {
        ui.trainerUi.fillInput = el.value;
      } else if (el.id === 'subjective-draft') {
        ui.trainerUi.subjectiveDraft = el.value;
      }
    });

    // Keyboard shortcut in Trainer
    document.addEventListener('keydown', function (e) {
      if (ui.activeTab !== 'trainer') return;
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var list = getFilteredQuestions();
        var idx = list.findIndex(function (x) { return x.id === ui.currentQuestionId; });
        var next = e.key === 'ArrowLeft' ? idx - 1 : idx + 1;
        if (next >= 0 && next < list.length) {
          ui.currentQuestionId = list[next].id;
          resetTrainerQuestionState();
          renderTrainer();
        }
      }
    });

    document.getElementById('lightbox-close').addEventListener('click', function () {
      document.getElementById('lightbox-modal').classList.add('hidden');
    });
    document.getElementById('lightbox-modal').addEventListener('click', function (e) {
      if (e.target.id === 'lightbox-modal') {
        document.getElementById('lightbox-modal').classList.add('hidden');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var allScripts = [].concat(window.MistakeLabManifest || [], window.MistakeLabReviewManifest || []);
    loadScriptsList(allScripts, function () {
      syncCustomPacksFromStorage();
      setupEvents();
      renderAll();
    });
  });
})();
