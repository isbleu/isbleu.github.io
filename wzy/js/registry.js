(function (root) {
  'use strict';

  var DEFAULT_SUBJECT_PALETTE = [
    { icon: '📘', color: '#0284C7' },
    { icon: '🧪', color: '#0D9488' },
    { icon: '🏛️', color: '#9333EA' },
    { icon: '🌱', color: '#16A34A' }
  ];

  var state = {
    subjects: [],
    subjectMap: {},
    errorTags: [],
    errorTagMap: {},
    methodCards: [],
    methodCardMap: {},
    packs: [],
    packMap: {},
    questions: [],
    questionMap: {},
    reviews: [],
    reviewMap: {}
  };

  function cloneArray(arr) {
    return Array.isArray(arr) ? arr.slice() : [];
  }

  function rebuildQuestions() {
    var list = [];
    var qMap = {};
    for (var i = 0; i < state.packs.length; i++) {
      var pack = state.packs[i];
      var qs = Array.isArray(pack.questions) ? pack.questions : [];
      for (var j = 0; j < qs.length; j++) {
        var q = Object.assign({}, qs[j], {
          packId: pack.id,
          packTitle: pack.title,
          subject: qs[j].subject || pack.subject,
          examDate: pack.examDate || '',
          isCustomPack: !!pack.isCustom
        });
        if (!q.kind) q.kind = 'original';
        if (!Array.isArray(q.errorTags)) q.errorTags = [];
        if (!Array.isArray(q.methodCardIds)) q.methodCardIds = [];
        if (!Array.isArray(q.hints)) q.hints = [];
        list.push(q);
        qMap[q.id] = q;
      }
    }
    state.questions = list;
    state.questionMap = qMap;
  }

  function ensureSubjectForPack(pack) {
    var subId = pack.subject;
    if (!subId) return;
    var existing = state.subjectMap[subId];
    if (existing) {
      if (existing.status !== 'active') {
        existing.status = 'active';
      }
      return;
    }
    var idx = state.subjects.length % DEFAULT_SUBJECT_PALETTE.length;
    var style = DEFAULT_SUBJECT_PALETTE[idx];
    registerSubject({
      id: subId,
      name: pack.subjectName || subId,
      icon: pack.subjectIcon || style.icon,
      color: pack.subjectColor || style.color,
      status: 'active',
      description: '自动激活的扩展学科题包'
    });
  }

  function registerSubject(subject) {
    if (!subject || !subject.id) {
      throw new Error('Subject must have an id');
    }
    var item = Object.assign({
      icon: '📘',
      color: '#2563EB',
      status: 'active',
      description: ''
    }, subject);
    if (state.subjectMap[item.id]) {
      for (var i = 0; i < state.subjects.length; i++) {
        if (state.subjects[i].id === item.id) {
          state.subjects[i] = item;
          break;
        }
      }
    } else {
      state.subjects.push(item);
    }
    state.subjectMap[item.id] = item;
    return item;
  }

  function registerErrorTag(tag) {
    if (!tag || !tag.id) {
      throw new Error('ErrorTag must have an id');
    }
    var item = Object.assign({
      shortName: tag.name || tag.id,
      color: '#E11D48',
      description: '',
      tip: ''
    }, tag);
    if (state.errorTagMap[item.id]) {
      for (var i = 0; i < state.errorTags.length; i++) {
        if (state.errorTags[i].id === item.id) {
          state.errorTags[i] = item;
          break;
        }
      }
    } else {
      state.errorTags.push(item);
    }
    state.errorTagMap[item.id] = item;
    return item;
  }

  function registerMethodCard(card) {
    if (!card || !card.id) {
      throw new Error('MethodCard must have an id');
    }
    var item = Object.assign({
      subject: 'all',
      badge: '方法卡',
      steps: [],
      relatedTags: []
    }, card);
    if (state.methodCardMap[item.id]) {
      for (var i = 0; i < state.methodCards.length; i++) {
        if (state.methodCards[i].id === item.id) {
          state.methodCards[i] = item;
          break;
        }
      }
    } else {
      state.methodCards.push(item);
    }
    state.methodCardMap[item.id] = item;
    return item;
  }

  function registerPack(pack) {
    if (!pack || !pack.id || !pack.subject || !pack.title || !Array.isArray(pack.questions)) {
      throw new Error('Invalid pack: id, subject, title, and questions[] are required');
    }
    ensureSubjectForPack(pack);
    var copy = Object.assign({}, pack, {
      highlights: cloneArray(pack.highlights),
      habitReminders: cloneArray(pack.habitReminders),
      questions: pack.questions.map(function (q) { return Object.assign({}, q); })
    });
    if (state.packMap[copy.id]) {
      for (var i = 0; i < state.packs.length; i++) {
        if (state.packs[i].id === copy.id) {
          state.packs[i] = copy;
          break;
        }
      }
    } else {
      state.packs.push(copy);
    }
    state.packMap[copy.id] = copy;
    rebuildQuestions();
    return copy;
  }

  function removePack(packId) {
    if (!state.packMap[packId]) return false;
    state.packs = state.packs.filter(function (p) { return p.id !== packId; });
    delete state.packMap[packId];
    rebuildQuestions();
    return true;
  }

  function registerReview(review) {
    if (!review || !review.id || !review.subject || !review.title || !Array.isArray(review.items)) {
      throw new Error('Invalid review: id, subject, title, and items[] are required');
    }
    ensureSubjectForPack({
      subject: review.subject,
      subjectName: review.subjectName,
      subjectIcon: review.subjectIcon,
      subjectColor: review.subjectColor
    });
    var copy = Object.assign({}, review, {
      kpis: cloneArray(review.kpis),
      moduleBars: cloneArray(review.moduleBars),
      charts: cloneArray(review.charts),
      extraCharts: cloneArray(review.extraCharts),
      sections: cloneArray(review.sections),
      items: review.items.map(function (it) { return Object.assign({}, it); }),
      trainingPlan: cloneArray(review.trainingPlan)
    });
    if (state.reviewMap[copy.id]) {
      for (var i = 0; i < state.reviews.length; i++) {
        if (state.reviews[i].id === copy.id) {
          state.reviews[i] = copy;
          break;
        }
      }
    } else {
      state.reviews.push(copy);
    }
    state.reviewMap[copy.id] = copy;
    return copy;
  }

  function getReviews(subject) {
    if (!subject || subject === 'all') return state.reviews.slice();
    return state.reviews.filter(function (r) { return r.subject === subject; });
  }

  function getQuestions(filters) {
    var f = filters || {};
    var progressMap = f.progressMap || {};
    var qSearch = (f.search || '').trim().toLowerCase();

    return state.questions.filter(function (q) {
      if (f.subject && f.subject !== 'all' && q.subject !== f.subject) return false;
      if (f.packId && f.packId !== 'all' && q.packId !== f.packId) return false;
      if (f.kind && f.kind !== 'all' && q.kind !== f.kind) return false;
      if (f.errorTag && f.errorTag !== 'all' && q.errorTags.indexOf(f.errorTag) === -1) return false;
      if (f.methodCardId && f.methodCardId !== 'all' && q.methodCardIds.indexOf(f.methodCardId) === -1) return false;
      if (f.status && f.status !== 'all') {
        var st = (progressMap[q.id] && progressMap[q.id].status) || 'new';
        if (f.status === 'unmastered') {
          if (st === 'mastered') return false;
        } else if (st !== f.status) {
          return false;
        }
      }
      if (qSearch) {
        var hay = [q.sourceNo, q.topic, q.stem, q.diagnosis, q.takeaway, q.packTitle].join(' ').toLowerCase();
        if (hay.indexOf(qSearch) === -1) return false;
      }
      return true;
    });
  }

  function getVariantsFor(questionId) {
    return state.questions.filter(function (q) {
      return q.kind === 'variant' && q.parentId === questionId;
    });
  }

  function getOriginalFor(question) {
    if (!question || !question.parentId) return null;
    return state.questionMap[question.parentId] || null;
  }

  function getStats(progressMap, filters) {
    var pMap = progressMap || {};
    var list = filters ? getQuestions(filters) : state.questions;
    var stats = {
      total: list.length,
      originalCount: 0,
      variantCount: 0,
      mastered: 0,
      learning: 0,
      fresh: 0,
      bySubject: {},
      byErrorTag: {}
    };

    for (var sIdx = 0; sIdx < state.subjects.length; sIdx++) {
      var sub = state.subjects[sIdx];
      stats.bySubject[sub.id] = { total: 0, mastered: 0, learning: 0, fresh: 0, originalCount: 0, variantCount: 0 };
    }
    for (var tIdx = 0; tIdx < state.errorTags.length; tIdx++) {
      var tg = state.errorTags[tIdx];
      stats.byErrorTag[tg.id] = { total: 0, originalCount: 0, variantCount: 0, mastered: 0, unmastered: 0 };
    }

    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      var st = (pMap[q.id] && pMap[q.id].status) || 'new';
      if (q.kind === 'variant') stats.variantCount++;
      else stats.originalCount++;

      if (st === 'mastered') stats.mastered++;
      else if (st === 'learning') stats.learning++;
      else stats.fresh++;

      if (!stats.bySubject[q.subject]) {
        stats.bySubject[q.subject] = { total: 0, mastered: 0, learning: 0, fresh: 0, originalCount: 0, variantCount: 0 };
      }
      var sBucket = stats.bySubject[q.subject];
      sBucket.total++;
      if (q.kind === 'variant') sBucket.variantCount++;
      else sBucket.originalCount++;
      if (st === 'mastered') sBucket.mastered++;
      else if (st === 'learning') sBucket.learning++;
      else sBucket.fresh++;

      for (var k = 0; k < q.errorTags.length; k++) {
        var tagId = q.errorTags[k];
        if (!stats.byErrorTag[tagId]) {
          stats.byErrorTag[tagId] = { total: 0, originalCount: 0, variantCount: 0, mastered: 0, unmastered: 0 };
        }
        var tBucket = stats.byErrorTag[tagId];
        tBucket.total++;
        if (q.kind === 'variant') tBucket.variantCount++;
        else tBucket.originalCount++;
        if (st === 'mastered') tBucket.mastered++;
        else tBucket.unmastered++;
      }
    }
    return stats;
  }

  function reset() {
    state.subjects = [];
    state.subjectMap = {};
    state.errorTags = [];
    state.errorTagMap = {};
    state.methodCards = [];
    state.methodCardMap = {};
    state.packs = [];
    state.packMap = {};
    state.questions = [];
    state.questionMap = {};
    state.reviews = [];
    state.reviewMap = {};
  }

  var api = {
    state: state,
    registerSubject: registerSubject,
    registerErrorTag: registerErrorTag,
    registerMethodCard: registerMethodCard,
    registerPack: registerPack,
    removePack: removePack,
    registerReview: registerReview,
    getReviews: getReviews,
    getReview: function (id) { return state.reviewMap[id] || null; },
    getQuestions: getQuestions,
    getVariantsFor: getVariantsFor,
    getOriginalFor: getOriginalFor,
    getStats: getStats,
    getSubject: function (id) { return state.subjectMap[id] || null; },
    getErrorTag: function (id) { return state.errorTagMap[id] || null; },
    getMethodCard: function (id) { return state.methodCardMap[id] || null; },
    getPack: function (id) { return state.packMap[id] || null; },
    getQuestion: function (id) { return state.questionMap[id] || null; },
    reset: reset
  };

  if (root) {
    root.MistakeLab = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
