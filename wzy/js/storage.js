(function (root) {
  'use strict';

  var STORAGE_KEY = 'wzy_mistake_lab_v1';

  var LEVELS = [
    { level: 1, minXp: 0, title: 'Lv.1 审题猎人' },
    { level: 2, minXp: 80, title: 'Lv.2 细心小将' },
    { level: 3, minXp: 200, title: 'Lv.3 模型达人' },
    { level: 4, minXp: 360, title: 'Lv.4 破题先锋' },
    { level: 5, minXp: 560, title: 'Lv.5 压轴大师' }
  ];

  var memoryFallback = {};
  var customBackend = null;

  function getBackend() {
    if (customBackend) return customBackend;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch (e) {
      // Fallback when localStorage is restricted
    }
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(memoryFallback, k) ? memoryFallback[k] : null; },
      setItem: function (k, v) { memoryFallback[k] = String(v); },
      removeItem: function (k) { delete memoryFallback[k]; }
    };
  }

  function setBackend(backend) {
    customBackend = backend || null;
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function createDefaultState() {
    return {
      version: 1,
      xp: 0,
      dailyReviewedCount: 0,
      lastActiveDate: todayStr(),
      progress: {},
      memorizedCards: [],
      customPacks: [],
      reviewMastered: {},
      reviewChecklist: {},
      correctReviewed: {}
    };
  }

  function normalizeState(raw) {
    var def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;
    var today = todayStr();
    var sameDay = raw.lastActiveDate === today;
    return {
      version: 1,
      xp: typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : 0,
      dailyReviewedCount: sameDay && typeof raw.dailyReviewedCount === 'number' ? raw.dailyReviewedCount : 0,
      lastActiveDate: today,
      progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
      memorizedCards: Array.isArray(raw.memorizedCards) ? raw.memorizedCards : [],
      customPacks: Array.isArray(raw.customPacks) ? raw.customPacks : [],
      reviewMastered: raw.reviewMastered && typeof raw.reviewMastered === 'object' ? raw.reviewMastered : {},
      reviewChecklist: raw.reviewChecklist && typeof raw.reviewChecklist === 'object' ? raw.reviewChecklist : {},
      correctReviewed: raw.correctReviewed && typeof raw.correctReviewed === 'object' ? raw.correctReviewed : {}
    };
  }

  function load() {
    var backend = getBackend();
    try {
      var raw = backend.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      return createDefaultState();
    }
  }

  function save(state) {
    var normalized = normalizeState(state);
    var backend = getBackend();
    backend.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  }

  function getLevelInfo(xp) {
    var val = typeof xp === 'number' ? xp : 0;
    var current = LEVELS[0];
    var next = null;
    for (var i = 0; i < LEVELS.length; i++) {
      if (val >= LEVELS[i].minXp) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    var progressPct = 100;
    if (next) {
      var span = next.minXp - current.minXp;
      progressPct = Math.min(100, Math.max(0, Math.round(((val - current.minXp) / span) * 100)));
    }
    return {
      level: current.level,
      title: current.title,
      xp: val,
      nextMinXp: next ? next.minXp : current.minXp,
      nextTitle: next ? next.title : '已达最高段位',
      progressPct: progressPct
    };
  }

  function getProgress(qid) {
    var state = load();
    return state.progress[qid] || {
      status: 'new',
      attempts: 0,
      streak: 0,
      lastReviewed: null,
      selfNote: '',
      checklistChecked: []
    };
  }

  function recordResult(qid, status, xpDelta, extra) {
    var state = load();
    var prev = state.progress[qid] || {
      status: 'new',
      attempts: 0,
      streak: 0,
      lastReviewed: null,
      selfNote: '',
      checklistChecked: []
    };
    var nextStreak = status === 'mastered' ? (prev.streak || 0) + 1 : 0;
    state.progress[qid] = Object.assign({}, prev, extra || {}, {
      status: status,
      attempts: (prev.attempts || 0) + 1,
      streak: nextStreak,
      lastReviewed: new Date().toISOString()
    });
    if (typeof xpDelta === 'number' && xpDelta > 0) {
      state.xp += xpDelta;
    }
    state.dailyReviewedCount = (state.dailyReviewedCount || 0) + 1;
    state.lastActiveDate = todayStr();
    return save(state);
  }

  function setSelfNote(qid, note) {
    var state = load();
    var prev = state.progress[qid] || {
      status: 'new',
      attempts: 0,
      streak: 0,
      lastReviewed: null,
      selfNote: '',
      checklistChecked: []
    };
    prev.selfNote = note || '';
    state.progress[qid] = prev;
    return save(state);
  }

  function toggleChecklist(qid, idx, checked) {
    var state = load();
    var prev = state.progress[qid] || {
      status: 'new',
      attempts: 0,
      streak: 0,
      lastReviewed: null,
      selfNote: '',
      checklistChecked: []
    };
    var arr = Array.isArray(prev.checklistChecked) ? prev.checklistChecked.slice() : [];
    var pos = arr.indexOf(idx);
    if (checked && pos === -1) arr.push(idx);
    if (!checked && pos !== -1) arr.splice(pos, 1);
    prev.checklistChecked = arr;
    state.progress[qid] = prev;
    return save(state);
  }

  function toggleCardMemorized(cardId) {
    var state = load();
    var idx = state.memorizedCards.indexOf(cardId);
    if (idx === -1) state.memorizedCards.push(cardId);
    else state.memorizedCards.splice(idx, 1);
    return save(state);
  }

  function saveCustomPack(pack) {
    if (!pack || !pack.id || !pack.subject || !pack.title || !Array.isArray(pack.questions)) {
      throw new Error('试卷包格式缺少必填字段（id / subject / title / questions）');
    }
    var state = load();
    var copy = Object.assign({}, pack, { isCustom: true });
    var replaced = false;
    for (var i = 0; i < state.customPacks.length; i++) {
      if (state.customPacks[i].id === copy.id) {
        state.customPacks[i] = copy;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      state.customPacks.push(copy);
    }
    return save(state);
  }

  function addQuestionToCustomPack(packMeta, questionObj) {
    if (!packMeta || !packMeta.id || !packMeta.subject || !packMeta.title) {
      throw new Error('新试卷包信息不完整');
    }
    if (!questionObj || !questionObj.id || !questionObj.stem) {
      throw new Error('题目缺少 id 或 stem');
    }
    var state = load();
    var target = null;
    for (var i = 0; i < state.customPacks.length; i++) {
      if (state.customPacks[i].id === packMeta.id) {
        target = state.customPacks[i];
        break;
      }
    }
    if (!target) {
      target = Object.assign({
        examDate: todayStr(),
        scoreSummary: '自主扩充错题包',
        highlights: ['持续积累新错题，举一反三巩固'],
        habitReminders: []
      }, packMeta, {
        isCustom: true,
        questions: []
      });
      state.customPacks.push(target);
    }
    target.questions = Array.isArray(target.questions) ? target.questions : [];
    var qCopy = Object.assign({}, questionObj);
    var updated = false;
    for (var j = 0; j < target.questions.length; j++) {
      if (target.questions[j].id === qCopy.id) {
        target.questions[j] = qCopy;
        updated = true;
        break;
      }
    }
    if (!updated) {
      target.questions.push(qCopy);
    }
    return {
      state: save(state),
      pack: target
    };
  }

  function removeCustomPack(packId) {
    var state = load();
    state.customPacks = state.customPacks.filter(function (p) { return p.id !== packId; });
    return save(state);
  }

  function exportBackupJSON() {
    return JSON.stringify(load(), null, 2);
  }

  function importBackupJSON(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('备份文件格式不正确');
    }
    return save(parsed);
  }

  function resetProgress() {
    var state = load();
    state.xp = 0;
    state.dailyReviewedCount = 0;
    state.progress = {};
    state.memorizedCards = [];
    state.reviewMastered = {};
    state.reviewChecklist = {};
    return save(state);
  }

  function toggleReviewMastered(reviewId, itemId, val) {
    var state = load();
    if (!state.reviewMastered[reviewId]) state.reviewMastered[reviewId] = {};
    state.reviewMastered[reviewId][itemId] = !!val;
    return save(state);
  }

  function toggleReviewPlan(reviewId, itemId, val) {
    var state = load();
    if (!state.reviewChecklist[reviewId]) state.reviewChecklist[reviewId] = {};
    state.reviewChecklist[reviewId][itemId] = !!val;
    return save(state);
  }

  function toggleCorrectReviewed(reviewId, itemId, val) {
    var state = load();
    if (!state.correctReviewed || typeof state.correctReviewed !== 'object') {
      state.correctReviewed = {};
    }
    if (!state.correctReviewed[reviewId]) state.correctReviewed[reviewId] = {};
    var prev = !!state.correctReviewed[reviewId][itemId];
    var next = typeof val === 'boolean' ? val : !prev;
    state.correctReviewed[reviewId][itemId] = next;
    if (!prev && next) {
      state.xp += 15;
      state.dailyReviewedCount += 1;
    }
    return save(state);
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    LEVELS: LEVELS,
    setBackend: setBackend,
    load: load,
    save: save,
    getLevelInfo: getLevelInfo,
    getProgress: getProgress,
    recordResult: recordResult,
    setSelfNote: setSelfNote,
    toggleChecklist: toggleChecklist,
    toggleCardMemorized: toggleCardMemorized,
    toggleReviewMastered: toggleReviewMastered,
    toggleReviewPlan: toggleReviewPlan,
    toggleCorrectReviewed: toggleCorrectReviewed,
    saveCustomPack: saveCustomPack,
    addQuestionToCustomPack: addQuestionToCustomPack,
    removeCustomPack: removeCustomPack,
    exportBackupJSON: exportBackupJSON,
    importBackupJSON: importBackupJSON,
    resetProgress: resetProgress
  };

  if (root) {
    root.MistakeStorage = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
