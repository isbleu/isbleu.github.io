(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.LearningStorage = factory();
    }
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const LEGACY_EN6_KEY = 'en6_platform_v2';
    const STORAGE_KEY_PREFIX = 'en_platform_v3_';
    const UI_PREFS_KEY = 'en_platform_v3_ui';
    const MAX_SESSIONS = 40;

    function defaultUiPrefs() {
        return {
            mode: 'light',
            accent: 'indigo',
            lastSegment: 'en6'
        };
    }

    function loadUiPrefs(storageAdapter) {
        const storage = storageAdapter || (typeof localStorage !== 'undefined' ? localStorage : null);
        const base = defaultUiPrefs();
        if (!storage) return base;
        try {
            const raw = storage.getItem(UI_PREFS_KEY);
            if (!raw) return base;
            return Object.assign(base, JSON.parse(raw) || {});
        } catch (e) {
            return base;
        }
    }

    function saveUiPrefs(patch, storageAdapter) {
        const storage = storageAdapter || (typeof localStorage !== 'undefined' ? localStorage : null);
        const next = Object.assign(loadUiPrefs(storage), patch || {});
        if (storage) {
            try {
                storage.setItem(UI_PREFS_KEY, JSON.stringify(next));
            } catch (e) {}
        }
        return next;
    }

    function defaultPreferences() {
        return {
            theme: 'classic',
            practiceMode: 'study',
            showTranslation: true,
            randomOrder: false,
            autoNextChoice: true,
            masterStreakThreshold: 2,
            speechRate: 0.95
        };
    }

    function createEmptyState() {
        return {
            version: 3,
            wrongBook: {},
            questionStats: {},
            dailyLog: {},
            sessions: [],
            activeSession: null,
            preferences: defaultPreferences()
        };
    }

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function getTodayKey(dateObj) {
        const d = dateObj ? new Date(dateObj) : new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + day;
    }

    function getUnitFromTags(tags) {
        if (!Array.isArray(tags)) return '未知单元';
        return tags.find(t => /^Unit\s*\d+/i.test(t)) || tags[0] || '未知单元';
    }

    function createStore(storageAdapter, segmentId) {
        const storage = storageAdapter || (typeof localStorage !== 'undefined' ? localStorage : null);
        const seg = segmentId || 'en6';
        const storageKey = STORAGE_KEY_PREFIX + seg;
        let state = loadState();

        function parseRawState(raw) {
            const parsed = JSON.parse(raw);
            return {
                version: 3,
                wrongBook: parsed.wrongBook && typeof parsed.wrongBook === 'object' ? parsed.wrongBook : {},
                questionStats: parsed.questionStats && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
                dailyLog: parsed.dailyLog && typeof parsed.dailyLog === 'object' ? parsed.dailyLog : {},
                sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
                activeSession: parsed.activeSession && typeof parsed.activeSession === 'object' ? parsed.activeSession : null,
                preferences: Object.assign(defaultPreferences(), parsed.preferences || {})
            };
        }

        function loadState() {
            const base = createEmptyState();
            if (!storage) return base;
            try {
                let raw = storage.getItem(storageKey);
                if (!raw && seg === 'en6') {
                    const legacyRaw = storage.getItem(LEGACY_EN6_KEY);
                    if (legacyRaw) {
                        const migrated = parseRawState(legacyRaw);
                        storage.setItem(storageKey, JSON.stringify(migrated));
                        return migrated;
                    }
                }
                if (!raw) return base;
                return parseRawState(raw);
            } catch (e) {
                return base;
            }
        }

        function persist() {
            if (!storage) return;
            try {
                storage.setItem(storageKey, JSON.stringify(state));
            } catch (e) {
                // ignore quota errors
            }
        }

        function ensureQuestionStat(qid) {
            if (!state.questionStats[qid]) {
                state.questionStats[qid] = {
                    attempts: 0,
                    correctCount: 0,
                    wrongCount: 0,
                    fuzzyCount: 0,
                    lastResult: null,
                    lastAt: null
                };
            }
            return state.questionStats[qid];
        }

        function ensureDaily(dateKey) {
            if (!state.dailyLog[dateKey]) {
                state.dailyLog[dateKey] = {
                    answered: 0,
                    correct: 0,
                    fuzzy: 0,
                    wrong: 0,
                    durationSec: 0
                };
            }
            return state.dailyLog[dateKey];
        }

        function updateWrongBookOnResult(qid, status, userAnswer, nowIso) {
            const threshold = state.preferences.masterStreakThreshold || 2;
            const existing = state.wrongBook[qid];

            if (status === 'incorrect') {
                if (!existing) {
                    state.wrongBook[qid] = {
                        id: qid,
                        wrongCount: 1,
                        streakCorrect: 0,
                        mastered: false,
                        addedAt: nowIso,
                        lastWrongAt: nowIso,
                        lastPracticedAt: nowIso,
                        lastUserAnswer: userAnswer || '',
                        note: ''
                    };
                } else {
                    existing.wrongCount = (existing.wrongCount || 0) + 1;
                    existing.streakCorrect = 0;
                    existing.mastered = false;
                    existing.lastWrongAt = nowIso;
                    existing.lastPracticedAt = nowIso;
                    if (userAnswer !== undefined) existing.lastUserAnswer = userAnswer;
                }
            } else if (status === 'correct' && existing) {
                existing.streakCorrect = (existing.streakCorrect || 0) + 1;
                existing.lastPracticedAt = nowIso;
                if (existing.streakCorrect >= threshold) {
                    existing.mastered = true;
                }
            } else if (existing) {
                existing.lastPracticedAt = nowIso;
            }
        }

        /**
         * 记录一次作答结果
         */
        function recordAttempt(question, status, userAnswer, nowDate) {
            if (!question || !question.id) return;
            const qid = question.id;
            const now = nowDate ? new Date(nowDate) : new Date();
            const nowIso = now.toISOString();
            const dayKey = getTodayKey(now);

            const qs = ensureQuestionStat(qid);
            qs.attempts += 1;
            if (status === 'correct') qs.correctCount += 1;
            else if (status === 'fuzzy') qs.fuzzyCount += 1;
            else qs.wrongCount += 1;
            qs.lastResult = status;
            qs.lastAt = nowIso;

            const dl = ensureDaily(dayKey);
            dl.answered += 1;
            if (status === 'correct') dl.correct += 1;
            else if (status === 'fuzzy') dl.fuzzy += 1;
            else dl.wrong += 1;

            updateWrongBookOnResult(qid, status, userAnswer, nowIso);
            persist();
        }

        /**
         * 用户在模糊命中或判错后手动改判（例如 fuzzy -> correct 或 fuzzy -> incorrect）
         */
        function overrideAttempt(question, prevStatus, newStatus, userAnswer, nowDate) {
            if (!question || !question.id || prevStatus === newStatus) return;
            const qid = question.id;
            const now = nowDate ? new Date(nowDate) : new Date();
            const nowIso = now.toISOString();
            const dayKey = getTodayKey(now);

            const qs = ensureQuestionStat(qid);
            if (prevStatus === 'correct' && qs.correctCount > 0) qs.correctCount -= 1;
            else if (prevStatus === 'fuzzy' && qs.fuzzyCount > 0) qs.fuzzyCount -= 1;
            else if (prevStatus === 'incorrect' && qs.wrongCount > 0) qs.wrongCount -= 1;

            if (newStatus === 'correct') qs.correctCount += 1;
            else if (newStatus === 'fuzzy') qs.fuzzyCount += 1;
            else qs.wrongCount += 1;
            qs.lastResult = newStatus;
            qs.lastAt = nowIso;

            const dl = ensureDaily(dayKey);
            if (prevStatus === 'correct' && dl.correct > 0) dl.correct -= 1;
            else if (prevStatus === 'fuzzy' && dl.fuzzy > 0) dl.fuzzy -= 1;
            else if (prevStatus === 'incorrect' && dl.wrong > 0) dl.wrong -= 1;

            if (newStatus === 'correct') dl.correct += 1;
            else if (newStatus === 'fuzzy') dl.fuzzy += 1;
            else dl.wrong += 1;

            // 修正错题本影响：如果之前是误判错导致新加或加1，先回滚
            const existing = state.wrongBook[qid];
            if (prevStatus === 'incorrect' && newStatus === 'correct' && existing) {
                if (existing.wrongCount <= 1 && !existing.note) {
                    delete state.wrongBook[qid];
                } else {
                    existing.wrongCount = Math.max(0, existing.wrongCount - 1);
                    existing.streakCorrect = (existing.streakCorrect || 0) + 1;
                    if (existing.streakCorrect >= (state.preferences.masterStreakThreshold || 2)) {
                        existing.mastered = true;
                    }
                }
            } else {
                updateWrongBookOnResult(qid, newStatus, userAnswer, nowIso);
            }
            persist();
        }

        function addToWrongBook(question, userAnswer) {
            if (!question || !question.id) return false;
            const qid = question.id;
            const nowIso = new Date().toISOString();
            if (!state.wrongBook[qid]) {
                state.wrongBook[qid] = {
                    id: qid,
                    wrongCount: 1,
                    streakCorrect: 0,
                    mastered: false,
                    addedAt: nowIso,
                    lastWrongAt: nowIso,
                    lastPracticedAt: nowIso,
                    lastUserAnswer: userAnswer || '',
                    note: ''
                };
            } else {
                state.wrongBook[qid].mastered = false;
                state.wrongBook[qid].streakCorrect = 0;
                if (userAnswer) state.wrongBook[qid].lastUserAnswer = userAnswer;
            }
            persist();
            return true;
        }

        function setWrongMastered(qid, mastered) {
            if (!state.wrongBook[qid]) return;
            state.wrongBook[qid].mastered = Boolean(mastered);
            if (mastered) {
                state.wrongBook[qid].streakCorrect = state.preferences.masterStreakThreshold || 2;
            } else {
                state.wrongBook[qid].streakCorrect = 0;
            }
            persist();
        }

        function setNote(qid, note) {
            if (!state.wrongBook[qid]) {
                const nowIso = new Date().toISOString();
                state.wrongBook[qid] = {
                    id: qid,
                    wrongCount: 0,
                    streakCorrect: 0,
                    mastered: false,
                    addedAt: nowIso,
                    lastWrongAt: null,
                    lastPracticedAt: nowIso,
                    lastUserAnswer: '',
                    note: ''
                };
            }
            state.wrongBook[qid].note = String(note || '');
            persist();
        }

        function removeWrongItem(qid) {
            if (state.wrongBook[qid]) {
                delete state.wrongBook[qid];
                persist();
                return true;
            }
            return false;
        }

        function clearWrongBook() {
            state.wrongBook = {};
            persist();
        }

        function saveSession(summary) {
            const now = new Date();
            const dayKey = getTodayKey(now);
            const dl = ensureDaily(dayKey);
            dl.durationSec = (dl.durationSec || 0) + (summary.durationSec || 0);

            state.sessions.unshift(Object.assign({
                id: 'sess-' + now.getTime(),
                timestamp: now.toISOString()
            }, summary));
            if (state.sessions.length > MAX_SESSIONS) {
                state.sessions.length = MAX_SESSIONS;
            }
            persist();
        }

        function saveActiveSession(snapshot) {
            state.activeSession = snapshot ? clone(snapshot) : null;
            persist();
        }

        function getActiveSession() {
            return state.activeSession ? clone(state.activeSession) : null;
        }

        function clearActiveSession() {
            if (state.activeSession !== null) {
                state.activeSession = null;
                persist();
            }
        }

        function updatePreferences(patch) {
            state.preferences = Object.assign(defaultPreferences(), state.preferences, patch || {});
            persist();
        }

        function getStreakDays(nowDate) {
            const today = nowDate ? new Date(nowDate) : new Date();
            let streak = 0;
            const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            // 若今天还没做题，允许从昨天开始连续计算
            const todayKey = getTodayKey(cursor);
            if (!state.dailyLog[todayKey] || state.dailyLog[todayKey].answered === 0) {
                cursor.setDate(cursor.getDate() - 1);
            }
            while (true) {
                const key = getTodayKey(cursor);
                if (state.dailyLog[key] && state.dailyLog[key].answered > 0) {
                    streak++;
                    cursor.setDate(cursor.getDate() - 1);
                } else {
                    break;
                }
            }
            return streak;
        }

        function getOverviewStats(allQuestions) {
            const list = allQuestions || [];
            let attemptedCount = 0;
            let totalAttempts = 0;
            let totalCorrect = 0;
            let totalWrong = 0;

            for (const q of list) {
                const qs = state.questionStats[q.id];
                if (qs && qs.attempts > 0) {
                    attemptedCount++;
                    totalAttempts += qs.attempts;
                    totalCorrect += qs.correctCount;
                    totalWrong += qs.wrongCount;
                }
            }

            const wrongEntries = Object.values(state.wrongBook);
            const pendingWrongCount = wrongEntries.filter(w => !w.mastered).length;
            const masteredWrongCount = wrongEntries.filter(w => w.mastered).length;
            const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
            const coverage = list.length > 0 ? Math.round((attemptedCount / list.length) * 100) : 0;

            return {
                totalQuestions: list.length,
                attemptedCount: attemptedCount,
                totalAttempts: totalAttempts,
                totalCorrect: totalCorrect,
                totalWrong: totalWrong,
                accuracy: accuracy,
                coverage: coverage,
                pendingWrongCount: pendingWrongCount,
                masteredWrongCount: masteredWrongCount,
                streakDays: getStreakDays()
            };
        }

        function getGroupedStats(allQuestions, groupFn) {
            const map = new Map();
            for (const q of allQuestions || []) {
                const key = groupFn(q);
                if (!map.has(key)) {
                    map.set(key, {
                        key: key,
                        total: 0,
                        attempted: 0,
                        attempts: 0,
                        correct: 0,
                        wrong: 0,
                        pendingWrong: 0
                    });
                }
                const entry = map.get(key);
                entry.total++;
                const qs = state.questionStats[q.id];
                if (qs && qs.attempts > 0) {
                    entry.attempted++;
                    entry.attempts += qs.attempts;
                    entry.correct += qs.correctCount;
                    entry.wrong += qs.wrongCount;
                }
                const wb = state.wrongBook[q.id];
                if (wb && !wb.mastered) {
                    entry.pendingWrong++;
                }
            }
            return Array.from(map.values()).map(function (item) {
                item.accuracy = item.attempts > 0 ? Math.round((item.correct / item.attempts) * 100) : null;
                item.coverage = item.total > 0 ? Math.round((item.attempted / item.total) * 100) : 0;
                return item;
            });
        }

        function getUnitStats(allQuestions) {
            return getGroupedStats(allQuestions, q => getUnitFromTags(q.tags));
        }

        function getTypeStats(allQuestions) {
            return getGroupedStats(allQuestions, q => q.type);
        }

        /**
         * 计算薄弱权重并推荐训练题目
         * @param {Array} allQuestions 全部题库
         * @param {string} strategy 'weak_smart' | 'weakest_unit' | 'unseen' | 'wrong_high_freq'
         * @param {number} limit 最多返回题数
         * @param {Date} nowDate 可选时间（测试用）
         */
        function rankWeakQuestions(allQuestions, strategy, limit, nowDate) {
            const nowMs = (nowDate ? new Date(nowDate) : new Date()).getTime();
            const cap = limit || 20;
            const list = (allQuestions || []).slice();

            if (strategy === 'unseen') {
                const unseen = list.filter(q => !state.questionStats[q.id] || state.questionStats[q.id].attempts === 0);
                return unseen.slice(0, cap);
            }

            if (strategy === 'wrong_high_freq') {
                const wrongItems = list
                    .filter(q => state.wrongBook[q.id] && !state.wrongBook[q.id].mastered)
                    .sort((a, b) => {
                        const wa = state.wrongBook[a.id];
                        const wb = state.wrongBook[b.id];
                        if ((wb.wrongCount || 0) !== (wa.wrongCount || 0)) {
                            return (wb.wrongCount || 0) - (wa.wrongCount || 0);
                        }
                        return new Date(wb.lastWrongAt || 0) - new Date(wa.lastWrongAt || 0);
                    });
                return wrongItems.slice(0, cap);
            }

            if (strategy === 'weakest_unit') {
                const unitStats = getUnitStats(list).filter(u => u.attempts > 0 || u.pendingWrong > 0);
                if (unitStats.length > 0) {
                    unitStats.sort((a, b) => {
                        const scoreA = (a.accuracy !== null ? a.accuracy : 100) - a.pendingWrong * 8;
                        const scoreB = (b.accuracy !== null ? b.accuracy : 100) - b.pendingWrong * 8;
                        return scoreA - scoreB;
                    });
                    const weakestUnit = unitStats[0].key;
                    const unitQuestions = list.filter(q => getUnitFromTags(q.tags) === weakestUnit);
                    return rankWeakQuestions(unitQuestions, 'weak_smart', cap, nowDate);
                }
            }

            // 默认 weak_smart：综合未掌握错题 + 错误次数 + 错误率 + 遗忘天数衰减 - 连对减权
            const scored = list.map(function (q) {
                const wb = state.wrongBook[q.id];
                const qs = state.questionStats[q.id];
                let score = 0;

                if (wb && !wb.mastered) {
                    score += 55 + Math.min(35, (wb.wrongCount || 1) * 12) - (wb.streakCorrect || 0) * 12;
                }
                if (qs && qs.attempts > 0) {
                    const errRate = qs.wrongCount / qs.attempts;
                    score += errRate * 35;
                    if (qs.lastResult === 'fuzzy') score += 18;
                    if (qs.lastAt) {
                        const daysAgo = Math.max(0, (nowMs - new Date(qs.lastAt).getTime()) / 86400000);
                        score += Math.min(20, daysAgo * 2.5);
                    }
                    if (qs.wrongCount === 0 && qs.correctCount > 0 && (!wb || wb.mastered)) {
                        score -= Math.min(15, qs.correctCount * 4);
                    }
                } else {
                    // 未做新题赋予适中探索分，排在明显错题之后、熟题之前
                    score += 18;
                }

                return { question: q, weight: score };
            });

            scored.sort((a, b) => b.weight - a.weight);
            return scored.slice(0, cap).map(item => item.question);
        }

        function exportPayload() {
            return JSON.stringify(state, null, 2);
        }

        function importPayload(jsonStr, mode) {
            const parsed = JSON.parse(jsonStr);
            if (!parsed || typeof parsed !== 'object' || !parsed.wrongBook || !parsed.questionStats) {
                throw new Error('无效的备份 JSON 格式');
            }
            if (mode === 'replace') {
                state = {
                    version: 3,
                    wrongBook: parsed.wrongBook || {},
                    questionStats: parsed.questionStats || {},
                    dailyLog: parsed.dailyLog || {},
                    sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, MAX_SESSIONS) : [],
                    activeSession: parsed.activeSession && typeof parsed.activeSession === 'object' ? parsed.activeSession : null,
                    preferences: Object.assign(defaultPreferences(), parsed.preferences || {})
                };
            } else {
                // merge
                Object.keys(parsed.wrongBook || {}).forEach(qid => {
                    const inc = parsed.wrongBook[qid];
                    const cur = state.wrongBook[qid];
                    if (!cur) {
                        state.wrongBook[qid] = inc;
                    } else {
                        cur.wrongCount = Math.max(cur.wrongCount || 0, inc.wrongCount || 0);
                        cur.note = cur.note || inc.note || '';
                        cur.mastered = cur.mastered && inc.mastered;
                    }
                });
                Object.keys(parsed.questionStats || {}).forEach(qid => {
                    const inc = parsed.questionStats[qid];
                    const cur = state.questionStats[qid];
                    if (!cur || (inc.attempts || 0) > (cur.attempts || 0)) {
                        state.questionStats[qid] = inc;
                    }
                });
                Object.keys(parsed.dailyLog || {}).forEach(day => {
                    const inc = parsed.dailyLog[day];
                    const cur = state.dailyLog[day];
                    if (!cur) {
                        state.dailyLog[day] = inc;
                    } else {
                        cur.answered = Math.max(cur.answered || 0, inc.answered || 0);
                        cur.correct = Math.max(cur.correct || 0, inc.correct || 0);
                        cur.wrong = Math.max(cur.wrong || 0, inc.wrong || 0);
                    }
                });
            }
            persist();
            return clone(state);
        }

        function resetAllStats() {
            const keepPrefs = clone(state.preferences);
            state = createEmptyState();
            state.preferences = keepPrefs;
            persist();
        }

        return {
            getStorageKey: function () { return storageKey; },
            getSegmentId: function () { return seg; },
            getState: function () { return clone(state); },
            getTodayKey: getTodayKey,
            recordAttempt: recordAttempt,
            overrideAttempt: overrideAttempt,
            addToWrongBook: addToWrongBook,
            setWrongMastered: setWrongMastered,
            setNote: setNote,
            removeWrongItem: removeWrongItem,
            clearWrongBook: clearWrongBook,
            saveSession: saveSession,
            saveActiveSession: saveActiveSession,
            getActiveSession: getActiveSession,
            clearActiveSession: clearActiveSession,
            updatePreferences: updatePreferences,
            getStreakDays: getStreakDays,
            getOverviewStats: getOverviewStats,
            getUnitStats: getUnitStats,
            getTypeStats: getTypeStats,
            rankWeakQuestions: rankWeakQuestions,
            exportPayload: exportPayload,
            importPayload: importPayload,
            resetAllStats: resetAllStats
        };
    }

    return {
        STORAGE_KEY: LEGACY_EN6_KEY,
        STORAGE_KEY_PREFIX: STORAGE_KEY_PREFIX,
        UI_PREFS_KEY: UI_PREFS_KEY,
        loadUiPrefs: loadUiPrefs,
        saveUiPrefs: saveUiPrefs,
        createStore: createStore,
        getUnitFromTags: getUnitFromTags
    };
});
