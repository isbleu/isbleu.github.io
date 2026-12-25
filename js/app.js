(function () {
    'use strict';

    const TYPE_ORDER = [
        'spelling',
        'phrase_translation',
        'multiple_choice',
        'sentence_translation',
        'paragraph_translation'
    ];

    const SEGMENTS = {
        en4: {
            id: 'en4',
            name: '英语 4 段',
            badge: 'Book 1 U9–10 · Book 2 U1–6',
            desc: '402 道精选题目 · 含中译英拼写模糊纠错、短语与段落翻译',
            jsonPath: 'data/en4.json',
            unitOrder: ['Unit 9', 'Unit 10', 'Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5', 'Unit 6'],
            typeLabels: {
                spelling: '单词拼写(中译英)',
                phrase_translation: '短语英译中',
                multiple_choice: '选择填空',
                sentence_translation: '句子汉译英',
                paragraph_translation: '段落英译汉'
            }
        },
        en5: {
            id: 'en5',
            name: '英语 5 段',
            badge: 'Book 2 U7–10 · Book 3 U1–3',
            desc: '366 道全量题库 · 含单词/词组英译中模糊判分、单选与翻译',
            jsonPath: 'data/en5.json',
            unitOrder: ['Unit 7', 'Unit 8', 'Unit 9', 'Unit 10', 'Unit 1', 'Unit 2', 'Unit 3'],
            typeLabels: {
                spelling: '单词英译中',
                phrase_translation: '词组英译中',
                multiple_choice: '选择填空',
                sentence_translation: '句子汉译英',
                paragraph_translation: '段落英译汉'
            }
        },
        en6: {
            id: 'en6',
            name: '英语 6 段',
            badge: 'Book 3 · Units 4–10',
            desc: '372 道全量精编题库 · 英译中模糊判分 · 错题斩题 · 薄弱再训练',
            jsonPath: 'data/en6.json?v=20261225',
            unitOrder: ['Unit 4', 'Unit 5', 'Unit 6', 'Unit 7', 'Unit 8', 'Unit 9', 'Unit 10'],
            typeLabels: {
                spelling: '单词英译中',
                phrase_translation: '词组英译中',
                multiple_choice: '选择填空',
                sentence_translation: '句子汉译英',
                paragraph_translation: '精选段译'
            }
        }
    };

    const Matcher = window.AnswerMatcher;
    const StorageLib = window.LearningStorage;

    const app = {
        segmentId: 'en6',
        store: null,
        datasetsCache: {},
        allQuestions: [],
        byId: {},
        orderedUnits: [],
        selectedUnit: 'all',
        selectedType: 'all',
        currentView: 'hub',
        session: null,
        timerHandle: null,
        autoNextHandle: null,
        wbExpandedAll: false,
        reportFilter: 'all',
        useAllCount: true
    };

    function $(id) {
        return document.getElementById(id);
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getUnitName(q) {
        return StorageLib.getUnitFromTags(q && q.tags);
    }

    function getSegmentConfig() {
        return SEGMENTS[app.segmentId] || SEGMENTS.en6;
    }

    function getTypeLabel(type) {
        const cfg = getSegmentConfig();
        return (cfg.typeLabels && cfg.typeLabels[type]) || type;
    }

    function showToast(msg) {
        const box = $('toastBox');
        if (!box) return;
        box.textContent = msg;
        box.classList.remove('hidden');
        clearTimeout(showToast._tid);
        showToast._tid = setTimeout(function () {
            box.classList.add('hidden');
        }, 2200);
    }

    /**
     * 柔和自定义弹窗，替代浏览器原生 alert / confirm
     */
    function showSoftModal(opts) {
        const backdrop = $('softModalBackdrop');
        const iconEl = $('softModalIcon');
        const titleEl = $('softModalTitle');
        const bodyEl = $('softModalBody');
        const actionsEl = $('softModalActions');
        if (!backdrop || !actionsEl) return Promise.resolve(null);

        const options = opts || {};
        iconEl.textContent = options.icon || '💡';
        titleEl.textContent = options.title || '提示';
        bodyEl.innerHTML = escapeHtml(options.message || '').replace(/\n/g, '<br>');

        const buttons = options.buttons || [{ label: '我知道了', value: true, cls: 'btn-primary' }];
        actionsEl.innerHTML = buttons.map((b, idx) =>
            `<button type="button" class="btn ${b.cls || 'btn-secondary'}" data-modal-idx="${idx}">${escapeHtml(b.label)}</button>`
        ).join('');

        backdrop.classList.remove('hidden');

        return new Promise(function (resolve) {
            function cleanup(result) {
                backdrop.classList.add('hidden');
                actionsEl.removeEventListener('click', onActionClick);
                backdrop.removeEventListener('click', onBackdropClick);
                document.removeEventListener('keydown', onKeyDown);
                resolve(result);
            }
            function onActionClick(e) {
                const btn = e.target.closest('[data-modal-idx]');
                if (!btn) return;
                const idx = parseInt(btn.dataset.modalIdx, 10);
                cleanup(buttons[idx] ? buttons[idx].value : null);
            }
            function onBackdropClick(e) {
                if (e.target === backdrop) cleanup(options.cancelValue !== undefined ? options.cancelValue : null);
            }
            function onKeyDown(e) {
                if (e.key === 'Escape') cleanup(options.cancelValue !== undefined ? options.cancelValue : null);
            }
            actionsEl.addEventListener('click', onActionClick);
            backdrop.addEventListener('click', onBackdropClick);
            document.addEventListener('keydown', onKeyDown);
        });
    }

    function formatDuration(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const mm = String(Math.floor(s / 60)).padStart(2, '0');
        const ss = String(s % 60).padStart(2, '0');
        return mm + ':' + ss;
    }

    function speakText(text) {
        if (!text || typeof window.speechSynthesis === 'undefined') {
            showToast('当前浏览器不支持语音朗读');
            return;
        }
        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            utter.lang = 'en-US';
            utter.rate = (app.store && app.store.getState().preferences.speechRate) || 0.95;
            window.speechSynthesis.speak(utter);
        } catch (e) {
            showToast('语音朗读不可用');
        }
    }

    function getSpeakableEnglish(q, allowAnswer) {
        if (!q) return '';
        const includeAnswer = allowAnswer !== false;
        if (q.type === 'spelling') {
            if (Matcher.isEnglishSpellingQuestion(q)) {
                return includeAnswer ? ((q.answers && q.answers[0]) || '') : '';
            }
            return q.content.original || '';
        }
        if (q.type === 'phrase_translation') {
            return q.content.original || '';
        }
        if (q.type === 'multiple_choice') {
            const evalRes = Matcher.evaluateMultipleChoice(q, '');
            const fill = includeAnswer ? (evalRes.correctOption || 'blank') : 'blank';
            return (q.content.question || '').replace(/_{2,}/g, fill);
        }
        if (q.type === 'sentence_translation') {
            return includeAnswer ? ((q.answers && q.answers[0]) || '') : '';
        }
        if (q.type === 'paragraph_translation') {
            return q.content.original || '';
        }
        return '';
    }

    /* ================= 外观系统：浅色 / 护眼 / 深色 + 5色主题点 ================= */
    function initAppearanceControls() {
        const ui = StorageLib.loadUiPrefs();

        function applyAppearance(mode, accent) {
            const validMode = ['light', 'eyecare', 'dark'].includes(mode) ? mode : 'light';
            const validAccent = ['indigo', 'emerald', 'rose', 'amber', 'sage'].includes(accent) ? accent : 'indigo';
            document.documentElement.setAttribute('data-mode', validMode);
            document.documentElement.setAttribute('data-accent', validAccent);

            document.querySelectorAll('#modeSwitcher .mode-btn').forEach(btn => {
                const isActive = btn.dataset.mode === validMode;
                btn.classList.toggle('is-active', isActive);
                btn.setAttribute('aria-checked', String(isActive));
            });

            document.querySelectorAll('#accentDots .accent-dot').forEach(dot => {
                dot.classList.toggle('is-active', dot.dataset.accent === validAccent);
            });
            StorageLib.saveUiPrefs({ mode: validMode, accent: validAccent });
        }

        $('modeSwitcher').addEventListener('click', function (e) {
            const btn = e.target.closest('.mode-btn');
            if (!btn) return;
            const nextMode = btn.dataset.mode || 'light';
            const curAccent = document.documentElement.getAttribute('data-accent') || 'indigo';
            applyAppearance(nextMode, curAccent);
            const labelMap = {
                light: '已切换为浅色模式',
                eyecare: '已切换为护眼模式',
                dark: '已切换为深色模式'
            };
            showToast(labelMap[nextMode] || '已切换显示模式');
        });

        $('accentDots').addEventListener('click', function (e) {
            const dot = e.target.closest('.accent-dot');
            if (!dot) return;
            const curMode = document.documentElement.getAttribute('data-mode') || 'light';
            applyAppearance(curMode, dot.dataset.accent);
        });

        applyAppearance(ui.mode, ui.accent);
    }

    /* ================= 数据加载与多段归一化 ================= */
    function cleanLineBreaks(text) {
        return String(text == null ? '' : text).replace(/<br\s*\/?>/gi, '\n');
    }

    function normalizeDataset(segId, rawPayload) {
        const cfg = SEGMENTS[segId] || SEGMENTS.en6;
        const rawList = Array.isArray(rawPayload && rawPayload.data) ? rawPayload.data : [];
        const counters = {};
        const unitSet = new Set();

        const normalized = rawList.map((item, idx) => {
            const copy = JSON.parse(JSON.stringify(item));
            const u = getUnitName(copy);
            unitSet.add(u);

            if (!copy.id) {
                const key = `${segId}-${copy.type}-${u.replace(/\s+/g, '').toLowerCase()}`;
                counters[key] = (counters[key] || 0) + 1;
                copy.id = `${key}-${String(counters[key]).padStart(3, '0')}`;
            }

            if (copy.content && typeof copy.content.original === 'string') {
                copy.content.original = cleanLineBreaks(copy.content.original);
            }
            if (Array.isArray(copy.answers)) {
                copy.answers = copy.answers.map(a => cleanLineBreaks(a));
            }
            if (typeof copy.analysis === 'string') {
                copy.analysis = cleanLineBreaks(copy.analysis);
            }
            if (copy._idx === undefined) copy._idx = idx;
            return copy;
        });

        const orderedUnits = cfg.unitOrder.filter(u => unitSet.has(u));
        unitSet.forEach(u => {
            if (!orderedUnits.includes(u)) orderedUnits.push(u);
        });

        return {
            questions: normalized,
            orderedUnits: orderedUnits
        };
    }

    async function loadSegmentData(segId) {
        if (app.datasetsCache[segId]) {
            return app.datasetsCache[segId];
        }
        const cfg = SEGMENTS[segId] || SEGMENTS.en6;
        let raw = null;
        try {
            const res = await fetch(cfg.jsonPath);
            if (res.ok) raw = await res.json();
        } catch (e) {
            // file:// 时走离线 JS 回退
        }
        if (!raw && window.EN_DATA_FALLBACK && window.EN_DATA_FALLBACK[segId]) {
            raw = window.EN_DATA_FALLBACK[segId];
        }
        if (!raw && segId === 'en6' && window.EN6_DATA) {
            raw = window.EN6_DATA;
        }
        if (!raw) {
            throw new Error(`无法加载 ${cfg.jsonPath}`);
        }
        const norm = normalizeDataset(segId, raw);
        app.datasetsCache[segId] = norm;
        return norm;
    }

    async function switchSegment(segId, opts) {
        const targetId = SEGMENTS[segId] ? segId : 'en6';
        const options = opts || {};

        // 若当前在答题中切换段位，自动保存当前段进度（但不破坏输入）
        if (app.session && !options.skipPersist) {
            persistActiveSession();
            clearInterval(app.timerHandle);
            clearTimeout(app.autoNextHandle);
            app.session = null;
        }

        const norm = await loadSegmentData(targetId);
        app.segmentId = targetId;
        app.store = StorageLib.createStore(null, targetId);
        app.allQuestions = norm.questions;
        app.byId = Object.fromEntries(norm.questions.map(q => [q.id, q]));
        app.orderedUnits = norm.orderedUnits;
        app.selectedUnit = 'all';
        app.selectedType = 'all';
        app.wbExpandedAll = false;
        app.useAllCount = true;

        StorageLib.saveUiPrefs({ lastSegment: targetId });

        // 更新顶部段位分段控件高亮
        document.querySelectorAll('#segmentSwitcher .seg-btn').forEach(btn => {
            const active = btn.dataset.seg === targetId;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
        });

        // 同步偏好表单控件
        syncPreferenceControls();
        initSelectFilters();
        renderHubFilters();
        switchView('hub');
    }

    function syncPreferenceControls() {
        const prefs = app.store.getState().preferences;
        $('optShowTranslation').checked = prefs.showTranslation;
        $('optRandomOrder').checked = prefs.randomOrder;
        $('optAutoNext').checked = prefs.autoNextChoice;
        $('optMasterStreak').value = String(prefs.masterStreakThreshold || 2);
        document.querySelectorAll('#practiceModeSeg button').forEach(b => {
            b.classList.toggle('is-active', b.dataset.mode === prefs.practiceMode);
        });
    }

    /* ================= 视图切换 ================= */
    function switchView(viewName) {
        app.currentView = viewName;
        const map = {
            hub: 'viewHub',
            practice: 'viewPractice',
            report: 'viewReport',
            wrong: 'viewWrong',
            stats: 'viewStats',
            browse: 'viewBrowse'
        };
        Object.keys(map).forEach(k => {
            const el = $(map[k]);
            if (el) el.classList.toggle('hidden', k !== viewName);
        });

        const isPracticeOrReport = viewName === 'practice' || viewName === 'report';
        const mobNav = $('mobileBottomNav');
        const deskNav = $('desktopNav');
        if (mobNav) mobNav.classList.toggle('hidden', isPracticeOrReport);
        if (deskNav) deskNav.classList.toggle('hidden', viewName === 'practice');

        document.querySelectorAll('.nav-pill, .dock-btn').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.view === viewName);
        });

        if (viewName === 'hub') refreshHubMeta();
        if (viewName === 'wrong') renderWrongBook();
        if (viewName === 'stats') renderStatsView();
        if (viewName === 'browse') renderBrowseView();
    }

    /* ================= 练习中心渲染与严格排他单选 ================= */
    function getBasePoolQuestions() {
        const st = app.store.getState();
        const wrongOnly = $('optWrongOnly') && $('optWrongOnly').checked;
        if (!wrongOnly) return app.allQuestions;
        return app.allQuestions.filter(q => {
            const wb = st.wrongBook[q.id];
            return Boolean(wb && !wb.mastered);
        });
    }

    function getFilteredCustomQuestions() {
        return getBasePoolQuestions().filter(q => {
            if (app.selectedUnit !== 'all' && getUnitName(q) !== app.selectedUnit) return false;
            if (app.selectedType !== 'all' && q.type !== app.selectedType) return false;
            return true;
        });
    }

    function renderScopeFilter(masterOpt, subOptions, attrName, selectedKey) {
        const masterActive = selectedKey === 'all';
        const masterHtml = `
            <button type="button" class="pill-btn pill-master ${masterActive ? 'is-active' : ''}" data-${attrName}="all" role="radio" aria-checked="${masterActive}">
                <span class="pill-master-text">
                    <svg class="icon-svg pill-master-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                        <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                        <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                        <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
                    </svg>
                    <span>${escapeHtml(masterOpt.label)}</span>
                </span>
                <span class="pill-count">${masterOpt.count}</span>
            </button>
        `;
        const subHtml = subOptions.map(opt => {
            const active = selectedKey === opt.key;
            return `
                <button type="button" class="pill-btn pill-sub ${active ? 'is-active' : ''} ${opt.count === 0 ? 'is-empty' : ''}" data-${attrName}="${escapeHtml(opt.key)}" role="radio" aria-checked="${active}">
                    <span class="pill-label">${escapeHtml(opt.label)}</span>
                    <span class="pill-count">${opt.count}</span>
                </button>
            `;
        }).join('');
        return `
            ${masterHtml}
            <span class="filter-scope-divider" aria-hidden="true"></span>
            <div class="filter-sub-tray">
                <div class="filter-sub-grid">${subHtml}</div>
            </div>
        `;
    }

    function renderHubFilters() {
        const basePool = getBasePoolQuestions();

        const unitPool = app.selectedType === 'all'
            ? basePool
            : basePool.filter(q => q.type === app.selectedType);
        const unitCounts = {};
        unitPool.forEach(q => {
            const u = getUnitName(q);
            unitCounts[u] = (unitCounts[u] || 0) + 1;
        });

        const unitMaster = { key: 'all', label: '全部单元', count: unitPool.length };
        const unitSubs = app.orderedUnits.map(u => ({ key: u, label: u, count: unitCounts[u] || 0 }));
        $('unitPills').innerHTML = renderScopeFilter(unitMaster, unitSubs, 'unit', app.selectedUnit);

        const typePool = app.selectedUnit === 'all'
            ? basePool
            : basePool.filter(q => getUnitName(q) === app.selectedUnit);
        const typeCounts = {};
        typePool.forEach(q => {
            typeCounts[q.type] = (typeCounts[q.type] || 0) + 1;
        });

        const typeMaster = { key: 'all', label: '全部题型', count: typePool.length };
        const typeSubs = TYPE_ORDER.map(t => ({ key: t, label: getTypeLabel(t), count: typeCounts[t] || 0 }));
        $('typePills').innerHTML = renderScopeFilter(typeMaster, typeSubs, 'type', app.selectedType);

        updateMatchedCount();
    }

    function updateMatchedCount() {
        const matched = getFilteredCustomQuestions();
        const total = matched.length;
        $('matchedCountBadge').textContent = `已匹配 ${total} 题`;

        const countInput = $('optQuestionCount');
        const maxHint = $('maxCountHint');
        const allBtn = $('countAllBtn');

        if (countInput) {
            countInput.max = String(Math.max(1, total));
            if (app.useAllCount) {
                countInput.value = String(total);
            } else {
                const cur = parseInt(countInput.value, 10);
                if (!cur || cur < 1 || cur >= total) {
                    countInput.value = String(total);
                    app.useAllCount = true;
                }
            }
        }
        if (maxHint) maxHint.textContent = `/ ${total} 题`;
        if (allBtn) allBtn.classList.toggle('is-active', app.useAllCount);
    }

    function getValidSavedSession() {
        if (!app.store) return null;
        const saved = app.store.getActiveSession();
        if (!saved || !Array.isArray(saved.questionIds) || saved.questionIds.length === 0) {
            return null;
        }
        const validCount = saved.questionIds.filter(id => Boolean(app.byId[id])).length;
        if (validCount === 0) {
            app.store.clearActiveSession();
            return null;
        }
        const answeredCount = (saved.userAnswers || []).filter(a => String(a || '').trim().length > 0).length;
        const currentNo = Math.min((saved.index || 0) + 1, validCount);
        return {
            saved: saved,
            validCount: validCount,
            answeredCount: answeredCount,
            currentNo: currentNo
        };
    }

    function renderResumeBanner() {
        const banner = $('resumeSessionBanner');
        if (!banner) return;
        const info = getValidSavedSession();
        if (!info) {
            banner.classList.add('hidden');
            return;
        }
        $('resumeTitle').textContent = `📌 继续上次未完成：${info.saved.title || '专项练习'}`;
        $('resumeMeta').textContent = `停留在第 ${info.currentNo}/${info.validCount} 题 · 已作答 ${info.answeredCount} 题 · 已用时 ${formatDuration(info.saved.elapsedSec || 0)}`;
        banner.classList.remove('hidden');
    }

    function refreshHubMeta() {
        if (!app.store) return;
        const cfg = getSegmentConfig();
        const overview = app.store.getOverviewStats(app.allQuestions);
        const unseenCount = Math.max(0, overview.totalQuestions - overview.attemptedCount);

        $('topbarSegmentSub').textContent = `${cfg.name} · ${cfg.badge}`;
        $('heroSegmentBadge').textContent = cfg.badge;
        $('heroSegmentTitle').textContent = `${cfg.name}精练`;
        $('heroSegmentDesc').textContent = cfg.desc;
        $('heroTotalVal').textContent = overview.totalQuestions;
        $('heroPendingVal').textContent = overview.pendingWrongCount;
        $('heroStreakVal').textContent = `${overview.streakDays} 天`;

        // 更新环形进度环
        const circumference = 2 * Math.PI * 46; // 289.03
        const pct = overview.accuracy || 0;
        const offset = circumference * (1 - pct / 100);
        $('heroRingCircle').style.strokeDasharray = circumference.toFixed(2);
        $('heroRingCircle').style.strokeDashoffset = offset.toFixed(2);
        $('heroRingPct').textContent = `${pct}%`;

        $('tagWrongCount').textContent = `${overview.pendingWrongCount} 题`;
        $('tagUnseenCount').textContent = `${unseenCount} 题`;
        $('desktopWrongBadge').textContent = overview.pendingWrongCount;
        $('desktopWrongBadge').classList.toggle('hidden', overview.pendingWrongCount === 0);
        $('mobileWrongBadge').textContent = overview.pendingWrongCount;
        $('mobileWrongBadge').classList.toggle('hidden', overview.pendingWrongCount === 0);

        renderResumeBanner();
        renderHubFilters();
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    /* ================= 开始练习 / 暂存续做（根治串题 Bug） ================= */
    /**
     * 重要：persistActiveSession 只负责序列化内存中 app.session，
     * 绝不反向读取 DOM 输入框，防止切题时把上一题输入框的内容写入下一题！
     */
    function persistActiveSession() {
        const s = app.session;
        if (!s || !app.store || !Array.isArray(s.questions) || s.questions.length === 0) return;
        s.elapsedSec = Math.floor((Date.now() - s.startTime) / 1000);
        app.store.saveActiveSession({
            segmentId: app.segmentId,
            title: s.title,
            mode: s.mode,
            questionIds: s.questions.map(q => q.id),
            index: s.index,
            userAnswers: s.userAnswers.slice(),
            evaluations: s.evaluations.slice(),
            revealed: s.revealed.slice(),
            recorded: s.recorded.slice(),
            elapsedSec: s.elapsedSec,
            savedAt: new Date().toISOString()
        });
    }

    function schedulePersistSession() {
        clearTimeout(schedulePersistSession._tid);
        schedulePersistSession._tid = setTimeout(persistActiveSession, 250);
    }

    /**
     * 仅在输入框 data-q-index 与当前 app.session.index 一致时写入，杜绝跨题串值
     */
    function saveCurrentInputToSession() {
        if (!app.session) return;
        const idx = app.session.index;
        const q = app.session.questions[idx];
        if (!q || q.type === 'multiple_choice') return;
        const input = $('activeAnswerInput');
        if (input && Number(input.dataset.qIndex) === idx) {
            app.session.userAnswers[idx] = input.value;
        }
    }

    async function startSession(questions, opts) {
        if (!questions || questions.length === 0) {
            showToast('没有找到符合条件的题目');
            return;
        }
        const options = opts || {};
        if (!options.resumeSnapshot) {
            const savedInfo = getValidSavedSession();
            if (savedInfo) {
                const choice = await showSoftModal({
                    icon: '📌',
                    title: '发现上次未完成的练习',
                    message: `「${savedInfo.saved.title || '专项练习'}」停留在第 ${savedInfo.currentNo}/${savedInfo.validCount} 题（已作答 ${savedInfo.answeredCount} 题，已用时 ${formatDuration(savedInfo.saved.elapsedSec || 0)}）。\n是否继续上次作答？选择“重开新一轮”将覆盖旧进度。`,
                    cancelValue: 'cancel',
                    buttons: [
                        { label: '取消', value: 'cancel', cls: 'btn-ghost' },
                        { label: '重开新一轮', value: 'new', cls: 'btn-secondary' },
                        { label: '继续上次作答', value: 'resume', cls: 'btn-primary' }
                    ]
                });
                if (!choice || choice === 'cancel') return;
                if (choice === 'resume') {
                    resumeSavedSession();
                    return;
                }
            }
        }
        const prefs = app.store.getState().preferences;
        const mode = options.mode || prefs.practiceMode || 'study';
        const resume = options.resumeSnapshot || null;

        clearInterval(app.timerHandle);
        clearTimeout(app.autoNextHandle);
        clearTimeout(schedulePersistSession._tid);

        const initialElapsed = resume ? (resume.elapsedSec || 0) : 0;

        app.session = {
            title: options.title || (resume && resume.title) || '专项练习',
            mode: mode,
            questions: questions,
            index: resume ? Math.min(Math.max(0, resume.index || 0), questions.length - 1) : 0,
            userAnswers: resume && Array.isArray(resume.userAnswers) && resume.userAnswers.length === questions.length
                ? resume.userAnswers.slice()
                : new Array(questions.length).fill(''),
            evaluations: resume && Array.isArray(resume.evaluations) && resume.evaluations.length === questions.length
                ? resume.evaluations.slice()
                : new Array(questions.length).fill(null),
            revealed: resume && Array.isArray(resume.revealed) && resume.revealed.length === questions.length
                ? resume.revealed.slice()
                : new Array(questions.length).fill(false),
            recorded: resume && Array.isArray(resume.recorded) && resume.recorded.length === questions.length
                ? resume.recorded.slice()
                : new Array(questions.length).fill(false),
            startTime: Date.now() - initialElapsed * 1000,
            elapsedSec: initialElapsed
        };

        $('practiceTimer').textContent = formatDuration(initialElapsed);
        app.timerHandle = setInterval(function () {
            if (!app.session) return;
            app.session.elapsedSec = Math.floor((Date.now() - app.session.startTime) / 1000);
            $('practiceTimer').textContent = formatDuration(app.session.elapsedSec);
        }, 1000);

        switchView('practice');
        renderCurrentQuestion();
        persistActiveSession();
    }

    function resumeSavedSession() {
        const saved = app.store.getActiveSession();
        if (!saved || !Array.isArray(saved.questionIds)) {
            showToast('没有可继续的练习记录');
            return;
        }
        const questions = saved.questionIds.map(id => app.byId[id]).filter(Boolean);
        if (questions.length === 0) {
            app.store.clearActiveSession();
            renderResumeBanner();
            showToast('暂存题目已失效');
            return;
        }
        startSession(questions, {
            title: saved.title,
            mode: saved.mode,
            resumeSnapshot: saved
        });
        showToast('已恢复上次答题进度');
    }

    function updateSessionTopbar() {
        const s = app.session;
        if (!s) return;
        const idx = s.index;
        $('progressCounter').textContent = `${idx + 1}/${s.questions.length}`;
        $('practiceProgressFill').style.width = `${((idx + 1) / s.questions.length) * 100}%`;

        let c = 0;
        let w = 0;
        s.evaluations.forEach(ev => {
            if (!ev) return;
            if (ev.status === 'correct') c++;
            else if (ev.status === 'incorrect') w++;
        });
        $('sessionScorePill').textContent = s.mode === 'exam' ? '模拟考试中' : `对 ${c} · 错 ${w}`;

        const isFirst = idx === 0;
        const isLast = idx === s.questions.length - 1;
        $('deskPrevBtn').disabled = isFirst;
        $('mobPrevBtn').disabled = isFirst;
        $('deskNextBtn').disabled = isLast;
        $('mobNextBtn').disabled = isLast;
    }

    function updateBookmarkButton(q) {
        const btn = $('bookmarkWrongBtn');
        if (!btn || !q) return;
        const st = app.store.getState();
        const inWb = st.wrongBook[q.id] && !st.wrongBook[q.id].mastered;
        btn.textContent = inWb ? '★ 已在错题本' : '☆ 收藏错题';
        btn.style.color = inWb ? 'var(--danger-fg)' : '';
    }

    function renderCurrentQuestion() {
        const s = app.session;
        if (!s) return;
        const idx = s.index;
        const q = s.questions[idx];
        const prefs = app.store.getState().preferences;

        updateSessionTopbar();
        updateBookmarkButton(q);

        const answerVisible = s.mode !== 'exam' && Boolean(s.evaluations[idx] || s.revealed[idx]);
        const badges = [
            `<span class="badge badge-accent">${escapeHtml(getTypeLabel(q.type))}</span>`,
            `<span class="badge badge-neutral">${escapeHtml(getUnitName(q))}</span>`
        ];
        $('qBadgesLeft').innerHTML = badges.join('');

        const speakBtn = $('speakStemBtn');
        speakBtn.classList.toggle('hidden', !getSpeakableEnglish(q, answerVisible));

        const isEnSpelling = Matcher.isEnglishSpellingQuestion(q);
        const hintMap = {
            spelling: isEnSpelling ? '请根据中文释义拼写对应的英文单词：' : '请写出以下英文单词的中文释义：',
            phrase_translation: '请写出以下英文词组的中文释义：',
            multiple_choice: '请选择最佳答案补全句子：',
            sentence_translation: '请将下列中文句子翻译为英文：',
            paragraph_translation: '请将下列英文段落翻译为中文（可对照逐句精讲）：'
        };
        $('qPromptHint').textContent = hintMap[q.type] || '';

        if (q.type === 'multiple_choice') {
            $('qStem').innerHTML = escapeHtml(q.content.question || '');
        } else if (q.type === 'paragraph_translation') {
            $('qStem').innerHTML = escapeHtml(q.content.original || '').replace(/\n/g, '<br><br>');
        } else {
            $('qStem').textContent = q.content.original || '';
        }

        const phonRow = $('qPhoneticRow');
        if (q.type === 'spelling' && !isEnSpelling && (q.content.phonetic || q.content.pos)) {
            phonRow.classList.remove('hidden');
            phonRow.innerHTML = `
                ${q.content.pos ? `<span class="q-pos-tag">${escapeHtml(q.content.pos)}</span>` : ''}
                ${q.content.phonetic ? `<span>${escapeHtml(q.content.phonetic)}</span>` : ''}
            `;
        } else {
            phonRow.classList.add('hidden');
            phonRow.innerHTML = '';
        }

        const transHint = $('qTransHint');
        const shouldShowTrans = q.type === 'multiple_choice' && q.content.translated &&
            (prefs.showTranslation || s.evaluations[idx] || s.revealed[idx]);
        if (shouldShowTrans) {
            transHint.classList.remove('hidden');
            transHint.textContent = q.content.translated;
        } else {
            transHint.classList.add('hidden');
        }

        const choiceList = $('choiceList');
        const textArea = $('textAnswerArea');
        const userAns = s.userAnswers[idx] || '';
        const evalRes = s.evaluations[idx];

        if (q.type === 'multiple_choice') {
            choiceList.classList.remove('hidden');
            textArea.classList.add('hidden');
            textArea.innerHTML = '';

            const opts = q.content.options || [];
            const optsTr = q.content.options_translated || [];
            const showOptTrans = prefs.showTranslation || Boolean(evalRes) || s.revealed[idx];

            choiceList.innerHTML = opts.map((opt, optIdx) => {
                const letter = String.fromCharCode(65 + optIdx);
                let cls = 'choice-item';
                if (userAns && (userAns.toUpperCase() === letter || userAns.toLowerCase() === opt.toLowerCase())) {
                    cls += ' is-selected';
                }
                if (evalRes && s.mode === 'study') {
                    if (optIdx === evalRes.correctIndex) cls += ' is-correct';
                    else if (userAns.toUpperCase() === letter && evalRes.status === 'incorrect') cls += ' is-incorrect';
                } else if (s.revealed[idx]) {
                    const ansLetter = (q.answers[0] || '').toUpperCase();
                    if (letter === ansLetter) cls += ' is-correct';
                }
                const trText = showOptTrans && optsTr[optIdx] ? `<span class="choice-trans">${escapeHtml(optsTr[optIdx])}</span>` : '';
                return `
                    <button type="button" class="${cls}" data-letter="${letter}">
                        <span class="choice-letter">${letter}</span>
                        <span class="choice-body">
                            <span class="choice-text">${escapeHtml(opt)}</span>
                            ${trText}
                        </span>
                    </button>
                `;
            }).join('');
        } else {
            choiceList.classList.add('hidden');
            choiceList.innerHTML = '';
            textArea.classList.remove('hidden');
            const isLong = q.type === 'sentence_translation' || q.type === 'paragraph_translation';
            const placeholder = isEnSpelling
                ? '请输入对应的英文单词...'
                : q.type === 'sentence_translation'
                    ? '请输入英文译文（支持 Ctrl+Enter 提交检查）...'
                    : q.type === 'paragraph_translation'
                        ? '请输入中文译文（支持要点与相似度模糊匹配）...'
                        : '请输入中文释义（答出核心义项即可，支持模糊匹配）...';

            if (isLong) {
                textArea.innerHTML = `<textarea id="activeAnswerInput" data-q-index="${idx}" data-qid="${escapeHtml(q.id)}" class="answer-input-box" rows="${q.type === 'paragraph_translation' ? 5 : 3}" placeholder="${placeholder}"></textarea>`;
            } else {
                textArea.innerHTML = `<input type="text" id="activeAnswerInput" data-q-index="${idx}" data-qid="${escapeHtml(q.id)}" class="answer-input-box" placeholder="${placeholder}" autocomplete="off">`;
            }

            const inputEl = $('activeAnswerInput');
            // 显式赋值给 DOM .value，确保每个题号完全独立
            inputEl.value = userAns;
            inputEl.addEventListener('input', function () {
                if (!app.session) return;
                const boundIdx = Number(inputEl.dataset.qIndex);
                if (boundIdx === app.session.index) {
                    app.session.userAnswers[boundIdx] = inputEl.value;
                    schedulePersistSession();
                }
            });
            inputEl.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && (!isLong || e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    handleCheckCurrentAnswer();
                }
            });
        }

        const checkVisible = q.type !== 'multiple_choice' || s.mode === 'study';
        $('deskCheckBtn').classList.toggle('hidden', s.mode === 'exam' || !checkVisible);
        $('mobCheckBtn').classList.toggle('hidden', s.mode === 'exam' || !checkVisible);
        $('deskToggleAnsBtn').classList.toggle('hidden', s.mode === 'exam');
        $('mobToggleAnsBtn').classList.toggle('hidden', s.mode === 'exam');

        renderFeedbackPanel();
    }

    function buildDetailAnalysisHtml(q) {
        const parts = [];

        if (q.knowledge_point) {
            parts.push(`<div style="margin-bottom:4px;"><span class="badge badge-warn">考点：${escapeHtml(q.knowledge_point)}</span></div>`);
        }

        if (q.type === 'sentence_translation' && q.alt_answers && q.alt_answers.length > 0) {
            parts.push(`
                <div class="detail-card">
                    <div class="std-label">其他可接受表达</div>
                    ${q.alt_answers.map(a => `<div>• ${escapeHtml(a)}</div>`).join('')}
                </div>
            `);
        }

        if (q.type === 'multiple_choice' && q.content.options_translated) {
            const opts = q.content.options || [];
            const optsTr = q.content.options_translated || [];
            parts.push(`
                <div class="detail-card">
                    <div class="std-label">选项释义速览</div>
                    ${opts.map((o, i) => `<div><strong>${String.fromCharCode(65 + i)}. ${escapeHtml(o)}</strong>：${escapeHtml(optsTr[i] || '')}</div>`).join('')}
                </div>
            `);
        }

        if (q.analysis) {
            parts.push(`
                <div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.65;">
                    <strong>详细解析：</strong>${escapeHtml(q.analysis)}
                </div>
            `);
        }

        if (q.detail) {
            const d = q.detail;
            const rows = [];
            if (d.usage) rows.push(`<div><strong>用法结构：</strong><code>${escapeHtml(d.usage)}</code></div>`);
            if (d.example_en) {
                rows.push(`
                    <div>
                        <strong>双语例句：</strong>${escapeHtml(d.example_en)}
                        <button type="button" class="btn btn-secondary btn-sm speak-example-btn" data-speak="${escapeHtml(d.example_en)}" style="margin-left:6px;min-height:26px;padding:2px 8px;">朗读</button>
                        <div style="color:var(--text-muted);margin-top:2px;">${escapeHtml(d.example_zh || '')}</div>
                    </div>
                `);
            }
            if (d.collocations && d.collocations.length) {
                rows.push(`<div class="sense-chips">${d.collocations.map(c => `<span class="sense-chip">${escapeHtml(c)}</span>`).join('')}</div>`);
            }
            if (d.synonyms && d.synonyms.length) {
                rows.push(`<div class="sense-chips">${d.synonyms.map(c => `<span class="sense-chip">${escapeHtml(c)}</span>`).join('')}</div>`);
            }
            if (rows.length) parts.push(`<div class="detail-card">${rows.join('')}</div>`);
        }

        if (q.type === 'paragraph_translation' && Array.isArray(q.sentence_pairs)) {
            parts.push(`
                <div class="detail-card">
                    <div class="std-label">逐句双语精讲</div>
                    ${q.sentence_pairs.map(sp => `
                        <div class="sentence-pair">
                            <div style="font-weight:600;">${escapeHtml(sp.en)}
                                <button type="button" class="btn btn-secondary btn-sm speak-example-btn" data-speak="${escapeHtml(sp.en)}" style="margin-left:6px;min-height:24px;padding:2px 8px;">朗读</button>
                            </div>
                            <div style="color:var(--text-secondary);margin-top:4px;">${escapeHtml(sp.zh)}</div>
                        </div>
                    `).join('')}
                </div>
            `);
        }

        return parts.join('');
    }

    function renderFeedbackPanel() {
        const panel = $('feedbackPanel');
        const s = app.session;
        if (!panel || !s) return;
        const idx = s.index;
        const q = s.questions[idx];
        const ev = s.evaluations[idx];
        const revealed = s.revealed[idx];

        if (s.mode === 'exam' || (!ev && !revealed)) {
            panel.classList.add('hidden');
            panel.innerHTML = '';
            return;
        }

        panel.classList.remove('hidden');

        let bannerCls = 'is-revealed';
        let bannerTitle = '参考答案与解析';
        let scoreBadge = '';

        if (ev) {
            if (ev.status === 'correct') {
                bannerCls = 'is-correct';
                bannerTitle = '✓ 回答正确';
            } else if (ev.status === 'fuzzy') {
                bannerCls = 'is-fuzzy';
                bannerTitle = '● 近义 / 部分命中（待确认）';
            } else {
                bannerCls = 'is-incorrect';
                bannerTitle = '✗ 回答有误（已加入错题本）';
            }
            if (q.type !== 'multiple_choice') {
                scoreBadge = `<span class="score-pill">匹配度 ${ev.score}%</span>`;
            }
        }

        const stdAnswerText = q.type === 'multiple_choice'
            ? (function () {
                const mc = Matcher.evaluateMultipleChoice(q, '');
                return `${mc.correctLetter}. ${mc.correctOption}`;
            })()
            : (q.answers || []).join('；');

        let specificHtml = '';
        if (ev) {
            if (ev.reason) {
                specificHtml += `<div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(ev.reason)}</div>`;
            }
            if ((q.type === 'spelling' || q.type === 'phrase_translation') && (ev.matchedSenses.length || ev.missedSenses.length)) {
                const chips = ev.matchedSenses.map(m => `<span class="sense-chip hit">✓ ${escapeHtml(m)}</span>`)
                    .concat(ev.missedSenses.map(m => `<span class="sense-chip miss">○ ${escapeHtml(m)}</span>`));
                specificHtml += `<div class="sense-chips">${chips.join('')}</div>`;
            }
            if (q.type === 'sentence_translation' && ev.diffTokens && ev.diffTokens.length) {
                const diffHtml = ev.diffTokens.map(tok => {
                    if (tok.type === 'same') return `<span class="diff-same">${escapeHtml(tok.text)}</span>`;
                    if (tok.type === 'missing') return `<span class="diff-missing">${escapeHtml(tok.text)}</span>`;
                    return `<span class="diff-extra">${escapeHtml(tok.text)}</span>`;
                }).join('');
                specificHtml += `
                    <div>
                        <div class="std-label">词级对比（绿=参考词/漏词，红划线=多余词）</div>
                        <div class="diff-box">${diffHtml}</div>
                    </div>
                `;
                if (ev.hitExpressions.length || ev.missedExpressions.length) {
                    const exprChips = ev.hitExpressions.map(x => `<span class="sense-chip hit">✓ ${escapeHtml(x)}</span>`)
                        .concat(ev.missedExpressions.map(x => `<span class="sense-chip miss">○ ${escapeHtml(x)}</span>`));
                    specificHtml += `<div class="sense-chips">${exprChips.join('')}</div>`;
                }
            }
            if (q.type === 'paragraph_translation' && (ev.hitPoints.length || ev.missedPoints.length)) {
                const ptChips = ev.hitPoints.map(x => `<span class="sense-chip hit">✓ ${escapeHtml(x)}</span>`)
                    .concat(ev.missedPoints.map(x => `<span class="sense-chip miss">○ ${escapeHtml(x)}</span>`));
                specificHtml += `<div class="sense-chips">${ptChips.join('')}</div>`;
            }
        }

        let overrideBar = '';
        if (ev && q.type !== 'multiple_choice') {
            overrideBar = `
                <div class="judge-override-bar">
                    <span>判分不合预期？（近义词或合理表达差异可一键改判）</span>
                    <div class="action-group">
                        ${ev.status !== 'correct' ? `<button type="button" class="btn btn-success btn-sm" id="overrideCorrectBtn">✓ 算我答对</button>` : ''}
                        ${ev.status !== 'incorrect' ? `<button type="button" class="btn btn-danger btn-sm" id="overrideWrongBtn">✗ 判错入错题</button>` : ''}
                    </div>
                </div>
            `;
        }

        const existingNote = (app.store.getState().wrongBook[q.id] && app.store.getState().wrongBook[q.id].note) || '';
        const noteHtml = `
            <div class="note-inline">
                <input type="text" id="inlineNoteInput" value="${escapeHtml(existingNote)}" placeholder="添加个人错题笔记或助记...">
                <button type="button" class="btn btn-secondary btn-sm" id="saveInlineNoteBtn">保存笔记</button>
            </div>
        `;

        panel.innerHTML = `
            <div class="feedback-banner ${bannerCls}">
                <span>${bannerTitle}</span>
                ${scoreBadge}
            </div>
            <div class="feedback-body">
                ${overrideBar}
                <div class="std-answer-box">
                    <div class="std-label">标准答案</div>
                    <div class="std-text">${escapeHtml(stdAnswerText).replace(/\n/g, '<br>')}</div>
                </div>
                ${specificHtml}
                ${buildDetailAnalysisHtml(q)}
                ${noteHtml}
            </div>
        `;
    }

    function handleCheckCurrentAnswer() {
        const s = app.session;
        if (!s) return;
        clearTimeout(schedulePersistSession._tid);
        saveCurrentInputToSession();
        const idx = s.index;
        const q = s.questions[idx];
        const userAns = s.userAnswers[idx] || '';

        const prevEv = s.evaluations[idx];
        const ev = Matcher.evaluateAnswer(q, userAns);
        s.evaluations[idx] = ev;

        if (!s.recorded[idx]) {
            app.store.recordAttempt(q, ev.status, userAns);
            s.recorded[idx] = true;
        } else if (prevEv && prevEv.status !== ev.status) {
            app.store.overrideAttempt(q, prevEv.status, ev.status, userAns);
        }

        renderCurrentQuestion();
        refreshHubMeta();
        persistActiveSession();

        const prefs = app.store.getState().preferences;
        if (s.mode === 'study' && q.type === 'multiple_choice' && ev.status === 'correct' && prefs.autoNextChoice) {
            clearTimeout(app.autoNextHandle);
            app.autoNextHandle = setTimeout(function () {
                if (app.session && app.session.index === idx && idx < app.session.questions.length - 1) {
                    moveQuestion(1);
                }
            }, 850);
        }
    }

    function handleOverrideStatus(newStatus) {
        const s = app.session;
        if (!s) return;
        const idx = s.index;
        const q = s.questions[idx];
        const ev = s.evaluations[idx];
        if (!ev) return;

        const prevStatus = ev.status;
        ev.status = newStatus;
        ev.reason = newStatus === 'correct' ? '已手动确认为答对！' : '已手动标记为错题并加入错题本。';

        if (s.recorded[idx]) {
            app.store.overrideAttempt(q, prevStatus, newStatus, s.userAnswers[idx]);
        } else {
            app.store.recordAttempt(q, newStatus, s.userAnswers[idx]);
            s.recorded[idx] = true;
        }

        renderCurrentQuestion();
        refreshHubMeta();
        persistActiveSession();
        showToast(newStatus === 'correct' ? '已改判为正确 ✓' : '已记入错题本');
    }

    function moveQuestion(delta) {
        const s = app.session;
        if (!s) return;
        clearTimeout(app.autoNextHandle);
        clearTimeout(schedulePersistSession._tid);
        saveCurrentInputToSession();
        const nextIdx = s.index + delta;
        if (nextIdx < 0 || nextIdx >= s.questions.length) return;
        s.index = nextIdx;
        renderCurrentQuestion();
        persistActiveSession();
    }

    function toggleRevealAnswer() {
        const s = app.session;
        if (!s) return;
        const idx = s.index;
        s.revealed[idx] = !s.revealed[idx];
        renderCurrentQuestion();
        persistActiveSession();
    }

    function openAnswerCardDrawer() {
        const s = app.session;
        if (!s) return;
        clearTimeout(schedulePersistSession._tid);
        saveCurrentInputToSession();
        $('drawerGrid').innerHTML = s.questions.map((q, idx) => {
            let cls = 'grid-num';
            if (idx === s.index) cls += ' is-current';
            const ev = s.evaluations[idx];
            if (s.mode === 'exam') {
                if (s.userAnswers[idx] && s.userAnswers[idx].trim()) cls += ' is-answered';
            } else if (ev) {
                cls += ' is-' + ev.status;
            }
            return `<button type="button" class="${cls}" data-jump="${idx}">${idx + 1}</button>`;
        }).join('');
        $('answerCardDrawer').classList.remove('hidden');
    }

    async function submitPracticeSession() {
        const s = app.session;
        if (!s) return;
        clearTimeout(schedulePersistSession._tid);
        saveCurrentInputToSession();

        if (s.mode === 'exam') {
            const unanswered = s.userAnswers.filter(a => !String(a || '').trim()).length;
            if (unanswered > 0) {
                const ok = await showSoftModal({
                    icon: '📝',
                    title: '确认交卷？',
                    message: `当前还有 ${unanswered} 道题未作答，确定现在交卷并生成报告吗？`,
                    cancelValue: false,
                    buttons: [
                        { label: '继续答题', value: false, cls: 'btn-secondary' },
                        { label: '确认交卷', value: true, cls: 'btn-danger' }
                    ]
                });
                if (!ok) return;
            }
            s.questions.forEach((q, idx) => {
                const ua = s.userAnswers[idx] || '';
                const ev = Matcher.evaluateAnswer(q, ua);
                s.evaluations[idx] = ev;
                if (!s.recorded[idx]) {
                    app.store.recordAttempt(q, ev.status, ua);
                    s.recorded[idx] = true;
                }
            });
        } else {
            s.questions.forEach((q, idx) => {
                const ua = (s.userAnswers[idx] || '').trim();
                if (!s.evaluations[idx] && ua) {
                    const ev = Matcher.evaluateAnswer(q, ua);
                    s.evaluations[idx] = ev;
                    if (!s.recorded[idx]) {
                        app.store.recordAttempt(q, ev.status, ua);
                        s.recorded[idx] = true;
                    }
                }
            });
        }

        clearInterval(app.timerHandle);
        const durationSec = Math.floor((Date.now() - s.startTime) / 1000);
        let correct = 0;
        let fuzzy = 0;
        let incorrect = 0;
        s.evaluations.forEach(ev => {
            if (!ev) return;
            if (ev.status === 'correct') correct++;
            else if (ev.status === 'fuzzy') fuzzy++;
            else incorrect++;
        });
        const answered = correct + fuzzy + incorrect;
        const accuracy = s.questions.length > 0 ? Math.round((correct / s.questions.length) * 100) : 0;

        app.store.saveSession({
            title: s.title,
            mode: s.mode,
            total: s.questions.length,
            answered: answered,
            correct: correct,
            fuzzy: fuzzy,
            wrong: incorrect,
            durationSec: durationSec,
            accuracy: accuracy
        });
        app.store.clearActiveSession();

        app.reportFilter = 'all';
        renderReportView(durationSec);
        switchView('report');
        refreshHubMeta();
    }

    function renderReportView(durationSec) {
        const s = app.session;
        if (!s) return;
        let correct = 0;
        let fuzzy = 0;
        let incorrect = 0;
        let skipped = 0;
        s.evaluations.forEach(ev => {
            if (!ev) skipped++;
            else if (ev.status === 'correct') correct++;
            else if (ev.status === 'fuzzy') fuzzy++;
            else incorrect++;
        });

        const pct = s.questions.length ? Math.round((correct / s.questions.length) * 100) : 0;
        $('reportScoreHero').textContent = `${pct}% (${correct}/${s.questions.length})`;
        $('reportSummaryLine').textContent = `用时 ${formatDuration(durationSec)} · 正确 ${correct} · 待确认 ${fuzzy} · 错误 ${incorrect} · 未答 ${skipped}`;
        $('retryWrongFromReportBtn').classList.toggle('hidden', incorrect + fuzzy === 0);
        renderReportDetailList();
    }

    function renderReportDetailList() {
        const s = app.session;
        if (!s) return;
        const container = $('reportDetailList');
        const items = s.questions.map((q, idx) => ({ q: q, idx: idx, ua: s.userAnswers[idx] || '', ev: s.evaluations[idx] }))
            .filter(item => {
                if (app.reportFilter === 'all') return true;
                if (!item.ev) return app.reportFilter === 'incorrect';
                return item.ev.status === app.reportFilter;
            });

        if (items.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:24px;">该筛选分类下暂无题目</p>';
            return;
        }

        container.innerHTML = items.map(({ q, idx, ua, ev }) => {
            const st = ev ? ev.status : 'skipped';
            const badgeText = st === 'correct' ? '✓ 正确' : st === 'fuzzy' ? '● 待确认' : st === 'incorrect' ? '✗ 错误' : '○ 未作答';
            const badgeCls = st === 'correct' ? 'badge-success' : st === 'fuzzy' ? 'badge-warn' : st === 'incorrect' ? 'badge-danger' : 'badge-neutral';
            const stem = q.type === 'multiple_choice' ? q.content.question : q.content.original;
            const stdAns = q.type === 'multiple_choice'
                ? (function () { const m = Matcher.evaluateMultipleChoice(q, ''); return `${m.correctLetter}. ${m.correctOption}`; })()
                : (q.answers || []).join('；');

            const overrideBtns = (q.type !== 'multiple_choice' && ev) ? `
                <div class="action-group" style="margin-top:8px;">
                    ${ev.status !== 'correct' ? `<button type="button" class="btn btn-success btn-sm report-override-btn" data-idx="${idx}" data-new="correct">✓ 改判正确</button>` : ''}
                    ${ev.status !== 'incorrect' ? `<button type="button" class="btn btn-danger btn-sm report-override-btn" data-idx="${idx}" data-new="incorrect">✗ 记入错题</button>` : ''}
                </div>
            ` : '';

            return `
                <div class="wrong-card">
                    <div class="q-badges" style="margin-bottom:8px;">
                        <span class="badge badge-neutral">#${idx + 1} · ${escapeHtml(getUnitName(q))}</span>
                        <span class="badge badge-accent">${escapeHtml(getTypeLabel(q.type))}</span>
                        <span class="badge ${badgeCls}">${badgeText}</span>
                    </div>
                    <div style="font-weight:600;margin-bottom:8px;">${escapeHtml(stem)}</div>
                    <div style="font-size:0.86rem;margin-bottom:4px;"><strong>你的答案：</strong>${escapeHtml(ua || '未作答')}</div>
                    <div style="font-size:0.86rem;color:var(--success-fg);margin-bottom:8px;"><strong>标准答案：</strong>${escapeHtml(stdAns).replace(/\n/g, '<br>')}</div>
                    <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(q.analysis || '')}</div>
                    ${overrideBtns}
                </div>
            `;
        }).join('');
    }

    /* ================= 错题本 ================= */
    function initSelectFilters() {
        const unitOpts = '<option value="all">全部单元</option>' + app.orderedUnits.map(u => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
        const typeOpts = '<option value="all">全部题型</option>' + TYPE_ORDER.map(t => `<option value="${t}">${escapeHtml(getTypeLabel(t))}</option>`).join('');
        $('wbUnitFilter').innerHTML = unitOpts;
        $('wbTypeFilter').innerHTML = typeOpts;
        $('brUnitFilter').innerHTML = unitOpts;
        $('brTypeFilter').innerHTML = typeOpts;
    }

    function getFilteredWrongItems() {
        const st = app.store.getState();
        const kw = ($('wbSearchInput').value || '').trim().toLowerCase();
        const unit = $('wbUnitFilter').value;
        const type = $('wbTypeFilter').value;
        const status = $('wbStatusFilter').value;
        const sortBy = $('wbSortSelect').value;

        let list = Object.values(st.wrongBook)
            .map(wb => ({ wb: wb, q: app.byId[wb.id] }))
            .filter(item => Boolean(item.q));

        list = list.filter(({ wb, q }) => {
            if (status === 'pending' && wb.mastered) return false;
            if (status === 'mastered' && !wb.mastered) return false;
            if (unit !== 'all' && getUnitName(q) !== unit) return false;
            if (type !== 'all' && q.type !== type) return false;
            if (kw) {
                const hay = [
                    q.content.original || '',
                    q.content.question || '',
                    (q.answers || []).join(' '),
                    q.analysis || '',
                    wb.note || ''
                ].join(' ').toLowerCase();
                if (!hay.includes(kw)) return false;
            }
            return true;
        });

        list.sort((a, b) => {
            if (sortBy === 'wrongCount') return (b.wb.wrongCount || 0) - (a.wb.wrongCount || 0);
            if (sortBy === 'recent') return new Date(b.wb.lastWrongAt || 0) - new Date(a.wb.lastWrongAt || 0);
            return a.q._idx - b.q._idx;
        });

        return list;
    }

    function renderWrongBook() {
        const st = app.store.getState();
        const allEntries = Object.values(st.wrongBook).filter(w => app.byId[w.id]);
        const pending = allEntries.filter(w => !w.mastered).length;
        const mastered = allEntries.filter(w => w.mastered).length;
        const threshold = st.preferences.masterStreakThreshold || 2;

        $('wbPendingNum').textContent = pending;
        $('wbMasteredNum').textContent = mastered;
        $('wbTotalNum').textContent = allEntries.length;

        const filtered = getFilteredWrongItems();
        const container = $('wbListContainer');

        if (filtered.length === 0) {
            container.innerHTML = `<div class="surface-card" style="text-align:center;color:var(--text-muted);padding:38px;">暂无符合条件的错题记录</div>`;
            return;
        }

        container.innerHTML = filtered.map(({ wb, q }) => {
            const stem = q.type === 'multiple_choice' ? q.content.question : q.content.original;
            const stdAns = q.type === 'multiple_choice'
                ? (function () { const m = Matcher.evaluateMultipleChoice(q, ''); return `${m.correctLetter}. ${m.correctOption}`; })()
                : (q.answers || []).join('；');

            const dots = Array.from({ length: threshold }, (_, i) =>
                `<span class="streak-dot ${i < (wb.streakCorrect || 0) ? 'is-lit' : ''}"></span>`
            ).join('');

            const speakable = getSpeakableEnglish(q);

            return `
                <div class="wrong-card ${wb.mastered ? 'is-mastered' : ''}" data-qid="${escapeHtml(q.id)}">
                    <div class="q-meta-row" style="margin-bottom:8px;">
                        <div class="q-badges">
                            <span class="badge badge-accent">${escapeHtml(getTypeLabel(q.type))}</span>
                            <span class="badge badge-neutral">${escapeHtml(getUnitName(q))}</span>
                            <span class="badge ${wb.mastered ? 'badge-success' : 'badge-danger'}">
                                ${wb.mastered ? '✓ 已斩题' : `错 ${wb.wrongCount || 1} 次`}
                            </span>
                            <span class="streak-dots" title="连对斩题进度">${dots}</span>
                        </div>
                        <div class="action-group">
                            ${speakable ? `<button type="button" class="btn btn-secondary btn-sm speak-example-btn" data-speak="${escapeHtml(speakable)}">朗读</button>` : ''}
                            <button type="button" class="btn btn-secondary btn-sm wb-toggle-master-btn" data-qid="${escapeHtml(q.id)}" data-mastered="${wb.mastered ? '1' : '0'}">
                                ${wb.mastered ? '移回待攻克' : '手动斩题'}
                            </button>
                            <button type="button" class="btn btn-ghost btn-sm wb-delete-btn" data-qid="${escapeHtml(q.id)}" style="color:var(--danger-fg);">移除</button>
                        </div>
                    </div>

                    <div style="font-weight:600;font-size:0.98rem;margin-bottom:8px;">${escapeHtml(stem)}</div>
                    ${wb.lastUserAnswer ? `<div style="font-size:0.84rem;color:var(--danger-fg);margin-bottom:8px;">上次作答：${escapeHtml(wb.lastUserAnswer)}</div>` : ''}

                    <button type="button" class="btn btn-secondary btn-sm wb-expand-btn">
                        ${app.wbExpandedAll ? '收起答案与解析' : '查看答案与解析'}
                    </button>

                    <div class="wb-detail-panel ${app.wbExpandedAll ? '' : 'hidden'}" style="margin-top:10px;">
                        <div class="std-answer-box" style="margin-bottom:10px;">
                            <div class="std-label">标准答案</div>
                            <div class="std-text">${escapeHtml(stdAns).replace(/\n/g, '<br>')}</div>
                        </div>
                        ${buildDetailAnalysisHtml(q)}
                        <div class="note-inline" style="margin-top:10px;">
                            <input type="text" class="wb-note-input" data-qid="${escapeHtml(q.id)}" value="${escapeHtml(wb.note || '')}" placeholder="添加个人错题笔记...">
                            <button type="button" class="btn btn-secondary btn-sm wb-save-note-btn" data-qid="${escapeHtml(q.id)}">保存</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    /* ================= 统计与诊断视图 ================= */
    function renderStatsView() {
        const overview = app.store.getOverviewStats(app.allQuestions);
        $('stAttempted').textContent = `${overview.attemptedCount}/${overview.totalQuestions}`;
        $('stAccuracy').textContent = `${overview.accuracy}%`;
        $('stCoverage').textContent = `${overview.coverage}%`;
        $('stStreak').textContent = `${overview.streakDays} 天`;
        $('stPending').textContent = overview.pendingWrongCount;

        const unitStatsMap = Object.fromEntries(app.store.getUnitStats(app.allQuestions).map(u => [u.key, u]));
        $('stUnitBars').innerHTML = app.orderedUnits.map(unitName => {
            const u = unitStatsMap[unitName] || { key: unitName, attempts: 0, correct: 0, accuracy: null };
            const pct = u.accuracy !== null ? u.accuracy : 0;
            const isWeak = u.accuracy !== null && u.accuracy < 70;
            const isStrong = u.accuracy !== null && u.accuracy >= 85;
            const labelText = u.accuracy !== null ? `${u.accuracy}% (${u.correct}/${u.attempts})` : '未练习';
            return `
                <div class="bar-row">
                    <span style="font-weight:600;font-size:0.86rem;">${escapeHtml(u.key)}</span>
                    <div class="bar-track">
                        <div class="bar-fill ${isWeak ? 'is-weak' : isStrong ? 'is-strong' : ''}" style="width:${pct}%"></div>
                    </div>
                    <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">${labelText}</span>
                    <button type="button" class="btn btn-secondary btn-sm attack-unit-btn" data-unit="${escapeHtml(u.key)}">专项练</button>
                </div>
            `;
        }).join('');

        const typeStats = app.store.getTypeStats(app.allQuestions);
        $('stTypeBars').innerHTML = typeStats.map(t => {
            const pct = t.accuracy !== null ? t.accuracy : 0;
            const labelText = t.accuracy !== null ? `${t.accuracy}% (${t.correct}/${t.attempts})` : '未练习';
            return `
                <div class="bar-row" style="grid-template-columns: 120px 1fr 100px;">
                    <span style="font-weight:600;font-size:0.84rem;">${escapeHtml(getTypeLabel(t.key))}</span>
                    <div class="bar-track">
                        <div class="bar-fill ${pct < 70 && t.accuracy !== null ? 'is-weak' : pct >= 85 ? 'is-strong' : ''}" style="width:${pct}%"></div>
                    </div>
                    <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);text-align:right;">${labelText}</span>
                </div>
            `;
        }).join('');

        const st = app.store.getState();
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = app.store.getTodayKey(d);
            const count = (st.dailyLog[key] && st.dailyLog[key].answered) || 0;
            days.push({ label: key.slice(5), count: count });
        }
        const maxDay = Math.max(10, ...days.map(d => d.count));
        $('stChart7d').innerHTML = days.map(d => {
            const hPct = Math.round((d.count / maxDay) * 100);
            return `
                <div class="chart-col">
                    <span class="chart-val">${d.count}</span>
                    <div class="chart-bar-wrap">
                        <div class="chart-bar" style="height:${hPct}%"></div>
                    </div>
                    <span class="chart-day">${d.label}</span>
                </div>
            `;
        }).join('');

        const top10 = app.store.rankWeakQuestions(app.allQuestions, 'wrong_high_freq', 10);
        const topWrap = $('stTopWrongList');
        if (top10.length === 0) {
            topWrap.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem;margin:0;">暂无高频错题，继续保持！</p>';
        } else {
            topWrap.innerHTML = top10.map((q, i) => {
                const wb = st.wrongBook[q.id];
                const stem = q.type === 'multiple_choice' ? q.content.question : q.content.original;
                return `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-hairline);">
                        <div style="min-width:0;flex:1;">
                            <span class="badge badge-neutral">${i + 1} · ${escapeHtml(getUnitName(q))}</span>
                            <span style="font-size:0.86rem;margin-left:6px;">${escapeHtml(stem.slice(0, 70))}${stem.length > 70 ? '...' : ''}</span>
                        </div>
                        <span class="badge badge-danger">错 ${wb.wrongCount} 次</span>
                    </div>
                `;
            }).join('');
        }
    }

    /* ================= 题库速览 ================= */
    function renderBrowseView() {
        const kw = ($('brSearchInput').value || '').trim().toLowerCase();
        const unit = $('brUnitFilter').value;
        const type = $('brTypeFilter').value;
        const maskMode = $('brMaskToggle').checked;

        const filtered = app.allQuestions.filter(q => {
            if (unit !== 'all' && getUnitName(q) !== unit) return false;
            if (type !== 'all' && q.type !== type) return false;
            if (kw) {
                const hay = [
                    q.content.original || '',
                    q.content.question || '',
                    (q.answers || []).join(' '),
                    q.analysis || ''
                ].join(' ').toLowerCase();
                if (!hay.includes(kw)) return false;
            }
            return true;
        });

        $('brCountBadge').textContent = `共 ${filtered.length} 题`;
        const st = app.store.getState();

        $('brListContainer').innerHTML = filtered.map(q => {
            const stem = q.type === 'multiple_choice' ? q.content.question : q.content.original;
            const stdAns = q.type === 'multiple_choice'
                ? (function () { const m = Matcher.evaluateMultipleChoice(q, ''); return `${m.correctLetter}. ${m.correctOption}`; })()
                : (q.answers || []).join('；');
            const speakable = getSpeakableEnglish(q);
            const inWb = st.wrongBook[q.id] && !st.wrongBook[q.id].mastered;

            return `
                <div class="browse-card" data-qid="${escapeHtml(q.id)}">
                    <div class="q-meta-row" style="margin-bottom:8px;">
                        <div class="q-badges">
                            <span class="badge badge-accent">${escapeHtml(getTypeLabel(q.type))}</span>
                            <span class="badge badge-neutral">${escapeHtml(getUnitName(q))}</span>
                            ${q.content.phonetic ? `<span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);">${escapeHtml(q.content.pos || '')} ${escapeHtml(q.content.phonetic)}</span>` : ''}
                        </div>
                        <div class="action-group">
                            ${speakable ? `<button type="button" class="btn btn-secondary btn-sm speak-example-btn" data-speak="${escapeHtml(speakable)}">朗读</button>` : ''}
                            <button type="button" class="btn btn-ghost btn-sm br-bookmark-btn" data-qid="${escapeHtml(q.id)}">${inWb ? '★ 已收藏' : '☆ 错题本'}</button>
                        </div>
                    </div>
                    <div style="font-weight:600;font-size:0.98rem;margin-bottom:8px;">${escapeHtml(stem)}</div>
                    ${q.type === 'multiple_choice' && q.content.options ? `
                        <div style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:8px;">
                            ${q.content.options.map((o, i) => `<span style="margin-right:12px;">${String.fromCharCode(65 + i)}. ${escapeHtml(o)}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="br-reveal-area ${maskMode ? 'hidden' : ''}">
                        <div class="std-answer-box" style="margin-bottom:8px;">
                            <div class="std-text" style="font-size:0.94rem;">${escapeHtml(stdAns).replace(/\n/g, '<br>')}</div>
                        </div>
                        <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(q.analysis || '')}</div>
                    </div>
                    ${maskMode ? `<button type="button" class="btn btn-secondary btn-sm br-flip-btn">点击揭晓答案与解析</button>` : ''}
                </div>
            `;
        }).join('');
    }

    /* ================= 事件绑定 ================= */
    function setupEvents() {
        // 段位切换
        $('segmentSwitcher').addEventListener('click', async function (e) {
            const btn = e.target.closest('.seg-btn');
            if (!btn || btn.dataset.seg === app.segmentId) return;
            try {
                await switchSegment(btn.dataset.seg);
                showToast(`已切换至 ${getSegmentConfig().name}`);
            } catch (err) {
                await showSoftModal({ icon: '❌', title: '切换段位失败', message: err.message });
            }
        });

        // 续练横幅
        $('resumeSessionBtn').addEventListener('click', resumeSavedSession);
        $('discardSessionBtn').addEventListener('click', async function () {
            const ok = await showSoftModal({
                icon: '🗑️',
                title: '丢弃未完成的练习进度？',
                message: '丢弃后将清空上次暂存的作答内容（已检查过的错题本与统计仍会保留）。',
                cancelValue: false,
                buttons: [
                    { label: '先保留', value: false, cls: 'btn-secondary' },
                    { label: '确认丢弃', value: true, cls: 'btn-danger' }
                ]
            });
            if (!ok) return;
            app.store.clearActiveSession();
            renderResumeBanner();
            showToast('已清除暂存进度');
        });

        // 导航切换
        document.querySelectorAll('.nav-pill, .dock-btn').forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });

        // Hero 主按钮 + 右侧 Bento 快捷卡片
        $('heroSmartBtn').addEventListener('click', function () {
            const list = app.store.rankWeakQuestions(app.allQuestions, 'weak_smart', 20);
            startSession(list, { title: `${getSegmentConfig().name} · 智能薄弱攻坚`, mode: 'study' });
        });

        $('quickStartStack').addEventListener('click', function (e) {
            const tile = e.target.closest('.bento-tile');
            if (!tile) return;
            const strat = tile.dataset.strategy;
            if (strat === 'random20') {
                const picked = shuffleArray(app.allQuestions).slice(0, 20);
                startSession(picked, { title: `${getSegmentConfig().name} · 随机综合 20 题`, mode: 'study' });
                return;
            }
            const list = app.store.rankWeakQuestions(app.allQuestions, strat, strat === 'unseen' ? 25 : 20);
            if (list.length === 0) {
                showToast(strat === 'wrong_high_freq' ? '当前段位没有待攻克的错题！' : '暂无符合该策略的题目');
                return;
            }
            const labelMap = {
                wrong_high_freq: '待攻克错题重练',
                unseen: '未做新题扫盲'
            };
            startSession(list, { title: `${getSegmentConfig().name} · ${labelMap[strat]}`, mode: 'study' });
        });

        // 严格排他单选 Pill
        $('unitPills').addEventListener('click', function (e) {
            const btn = e.target.closest('.pill-btn');
            if (!btn) return;
            app.selectedUnit = btn.dataset.unit || 'all';
            renderHubFilters();
        });

        $('typePills').addEventListener('click', function (e) {
            const btn = e.target.closest('.pill-btn');
            if (!btn) return;
            app.selectedType = btn.dataset.type || 'all';
            renderHubFilters();
        });

        $('practiceModeSeg').addEventListener('click', function (e) {
            const btn = e.target.closest('button');
            if (!btn) return;
            app.store.updatePreferences({ practiceMode: btn.dataset.mode });
            document.querySelectorAll('#practiceModeSeg button').forEach(b => {
                b.classList.toggle('is-active', b === btn);
            });
        });

        ['optShowTranslation', 'optRandomOrder', 'optAutoNext'].forEach(id => {
            $(id).addEventListener('change', function () {
                app.store.updatePreferences({
                    showTranslation: $('optShowTranslation').checked,
                    randomOrder: $('optRandomOrder').checked,
                    autoNextChoice: $('optAutoNext').checked
                });
            });
        });

        $('optWrongOnly').addEventListener('change', renderHubFilters);
        $('optMasterStreak').addEventListener('change', function () {
            app.store.updatePreferences({ masterStreakThreshold: parseInt(this.value, 10) || 2 });
        });

        $('countAllBtn').addEventListener('click', function () {
            app.useAllCount = true;
            updateMatchedCount();
        });

        $('optQuestionCount').addEventListener('input', function () {
            const total = getFilteredCustomQuestions().length;
            const val = parseInt(this.value, 10);
            app.useAllCount = Boolean(!isNaN(val) && val >= total);
            $('countAllBtn').classList.toggle('is-active', app.useAllCount);
        });

        $('startCustomBtn').addEventListener('click', function () {
            let list = getFilteredCustomQuestions();
            if ($('optRandomOrder').checked) list = shuffleArray(list);
            const maxCnt = list.length;
            const rawCnt = parseInt($('optQuestionCount').value, 10);
            const cnt = app.useAllCount || !rawCnt ? maxCnt : Math.min(maxCnt, Math.max(1, rawCnt));
            list = list.slice(0, cnt);
            const uLabel = app.selectedUnit === 'all' ? '全部单元' : app.selectedUnit;
            const tLabel = app.selectedType === 'all' ? '全部题型' : getTypeLabel(app.selectedType);
            startSession(list, { title: `${getSegmentConfig().name} · ${uLabel} · ${tLabel}` });
        });

        // 答题区交互
        $('choiceList').addEventListener('click', function (e) {
            const item = e.target.closest('.choice-item');
            if (!item || !app.session) return;
            app.session.userAnswers[app.session.index] = item.dataset.letter;
            if (app.session.mode === 'study') {
                handleCheckCurrentAnswer();
            } else {
                persistActiveSession();
                renderCurrentQuestion();
            }
        });

        $('speakStemBtn').addEventListener('click', function () {
            if (!app.session) return;
            const s = app.session;
            const answerVisible = s.mode !== 'exam' && Boolean(s.evaluations[s.index] || s.revealed[s.index]);
            speakText(getSpeakableEnglish(s.questions[s.index], answerVisible));
        });

        $('bookmarkWrongBtn').addEventListener('click', function () {
            if (!app.session) return;
            const q = app.session.questions[app.session.index];
            const st = app.store.getState();
            if (st.wrongBook[q.id] && !st.wrongBook[q.id].mastered) {
                app.store.removeWrongItem(q.id);
                showToast('已从错题本移除');
            } else {
                app.store.addToWrongBook(q, app.session.userAnswers[app.session.index]);
                showToast('已加入错题本 ★');
            }
            updateBookmarkButton(q);
            refreshHubMeta();
        });

        $('deskPrevBtn').addEventListener('click', () => moveQuestion(-1));
        $('mobPrevBtn').addEventListener('click', () => moveQuestion(-1));
        $('deskNextBtn').addEventListener('click', () => moveQuestion(1));
        $('mobNextBtn').addEventListener('click', () => moveQuestion(1));
        $('deskCheckBtn').addEventListener('click', handleCheckCurrentAnswer);
        $('mobCheckBtn').addEventListener('click', handleCheckCurrentAnswer);
        $('deskToggleAnsBtn').addEventListener('click', toggleRevealAnswer);
        $('mobToggleAnsBtn').addEventListener('click', toggleRevealAnswer);
        $('submitExamBtn').addEventListener('click', submitPracticeSession);

        $('exitPracticeBtn').addEventListener('click', async function () {
            if (!app.session) {
                switchView('hub');
                return;
            }
            clearTimeout(schedulePersistSession._tid);
            saveCurrentInputToSession();
            const s = app.session;
            const answeredCnt = s.userAnswers.filter(a => String(a || '').trim().length > 0).length;
            const choice = await showSoftModal({
                icon: '⏸️',
                title: '暂停并保存当前练习？',
                message: `当前停留在第 ${s.index + 1}/${s.questions.length} 题（已作答 ${answeredCnt} 题，用时 ${formatDuration(s.elapsedSec)}）。\n选择“暂存并返回”后，可在首页随时接着当前题目和输入继续作答。`,
                cancelValue: 'stay',
                buttons: [
                    { label: '放弃进度', value: 'discard', cls: 'btn-ghost' },
                    { label: '继续答题', value: 'stay', cls: 'btn-secondary' },
                    { label: '暂存并返回', value: 'save', cls: 'btn-primary' }
                ]
            });

            if (choice === 'stay' || !choice) return;
            if (choice === 'save') {
                persistActiveSession();
                showToast('进度已暂存，可随时继续作答');
            } else if (choice === 'discard') {
                app.store.clearActiveSession();
            }
            clearInterval(app.timerHandle);
            clearTimeout(app.autoNextHandle);
            app.session = null;
            switchView('hub');
        });

        $('feedbackPanel').addEventListener('click', function (e) {
            if (e.target.id === 'overrideCorrectBtn') handleOverrideStatus('correct');
            else if (e.target.id === 'overrideWrongBtn') handleOverrideStatus('incorrect');
            else if (e.target.id === 'saveInlineNoteBtn') {
                const q = app.session && app.session.questions[app.session.index];
                const note = ($('inlineNoteInput') && $('inlineNoteInput').value) || '';
                if (q) {
                    app.store.setNote(q.id, note);
                    showToast('笔记已保存');
                }
            } else {
                const sp = e.target.closest('.speak-example-btn');
                if (sp) speakText(sp.dataset.speak);
            }
        });

        // 答题卡抽屉（先存当前题输入 -> 切题号 -> 渲染 -> 再持久化）
        $('openDrawerBtn').addEventListener('click', openAnswerCardDrawer);
        $('closeDrawerBtn').addEventListener('click', () => $('answerCardDrawer').classList.add('hidden'));
        $('answerCardDrawer').addEventListener('click', function (e) {
            if (e.target.id === 'answerCardDrawer') {
                $('answerCardDrawer').classList.add('hidden');
                return;
            }
            const btn = e.target.closest('[data-jump]');
            if (btn && app.session) {
                clearTimeout(schedulePersistSession._tid);
                saveCurrentInputToSession();
                app.session.index = parseInt(btn.dataset.jump, 10);
                $('answerCardDrawer').classList.add('hidden');
                renderCurrentQuestion();
                persistActiveSession();
            }
        });

        // 移动端滑动切题
        let touchStartX = 0;
        let touchStartY = 0;
        $('questionSwipeCard').addEventListener('touchstart', function (e) {
            if (e.target.closest('input, textarea, select')) {
                touchStartX = 0;
                return;
            }
            const t = e.changedTouches[0];
            touchStartX = t.clientX;
            touchStartY = t.clientY;
        }, { passive: true });

        $('questionSwipeCard').addEventListener('touchend', function (e) {
            if (!touchStartX || !app.session) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - touchStartX;
            const dy = t.clientY - touchStartY;
            touchStartX = 0;
            if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
                if (dx < 0) moveQuestion(1);
                else moveQuestion(-1);
            }
        }, { passive: true });

        // 桌面快捷键
        document.addEventListener('keydown', function (e) {
            if (app.currentView !== 'practice' || !app.session) return;
            if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
            if (e.key === 'ArrowLeft') moveQuestion(-1);
            else if (e.key === 'ArrowRight') moveQuestion(1);
            else if (/^[1-4a-dA-D]$/.test(e.key) && app.session.questions[app.session.index].type === 'multiple_choice') {
                const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
                const letter = map[e.key] || e.key.toUpperCase();
                app.session.userAnswers[app.session.index] = letter;
                if (app.session.mode === 'study') handleCheckCurrentAnswer();
                else {
                    persistActiveSession();
                    renderCurrentQuestion();
                }
            }
        });

        // 报告页
        $('reportFilterTabs').addEventListener('click', function (e) {
            const btn = e.target.closest('[data-rfilter]');
            if (!btn) return;
            app.reportFilter = btn.dataset.rfilter;
            document.querySelectorAll('#reportFilterTabs .pill-btn').forEach(b => b.classList.toggle('is-active', b === btn));
            renderReportDetailList();
        });

        $('reportDetailList').addEventListener('click', function (e) {
            const btn = e.target.closest('.report-override-btn');
            if (!btn || !app.session) return;
            const idx = parseInt(btn.dataset.idx, 10);
            const newSt = btn.dataset.new;
            const q = app.session.questions[idx];
            const ev = app.session.evaluations[idx];
            if (!q || !ev) return;
            app.store.overrideAttempt(q, ev.status, newSt, app.session.userAnswers[idx]);
            ev.status = newSt;
            renderReportView(app.session.elapsedSec);
            refreshHubMeta();
            showToast('已更新评分与错题记录');
        });

        $('retryWrongFromReportBtn').addEventListener('click', function () {
            if (!app.session) return;
            const wrongQs = app.session.questions.filter((q, idx) => {
                const ev = app.session.evaluations[idx];
                return !ev || ev.status !== 'correct';
            });
            startSession(wrongQs, { title: `${getSegmentConfig().name} · 本卷错题重练`, mode: 'study' });
        });

        $('reportBackHubBtn').addEventListener('click', function () {
            app.session = null;
            switchView('hub');
        });

        // 错题本
        ['wbSearchInput', 'wbUnitFilter', 'wbTypeFilter', 'wbStatusFilter', 'wbSortSelect'].forEach(id => {
            $(id).addEventListener(id === 'wbSearchInput' ? 'input' : 'change', renderWrongBook);
        });

        $('wbPracticeFilteredBtn').addEventListener('click', function () {
            const list = getFilteredWrongItems().map(item => item.q);
            if (list.length === 0) {
                showToast('当前筛选下没有可练错题');
                return;
            }
            startSession(list, { title: `${getSegmentConfig().name} · 错题专项重练`, mode: 'study' });
        });

        $('wbToggleAllBtn').addEventListener('click', function () {
            app.wbExpandedAll = !app.wbExpandedAll;
            this.textContent = app.wbExpandedAll ? '收起全部解析' : '展开全部解析';
            renderWrongBook();
        });

        $('wbClearAllBtn').addEventListener('click', async function () {
            const ok = await showSoftModal({
                icon: '⚠️',
                title: `清空${getSegmentConfig().name}错题本？`,
                message: '确定要清空当前段位的所有错题记录与笔记吗？此操作不可撤销。',
                cancelValue: false,
                buttons: [
                    { label: '取消', value: false, cls: 'btn-secondary' },
                    { label: '确认清空', value: true, cls: 'btn-danger' }
                ]
            });
            if (!ok) return;
            app.store.clearWrongBook();
            renderWrongBook();
            refreshHubMeta();
            showToast('错题本已清空');
        });

        $('wbListContainer').addEventListener('click', function (e) {
            const sp = e.target.closest('.speak-example-btn');
            if (sp) { speakText(sp.dataset.speak); return; }

            const expandBtn = e.target.closest('.wb-expand-btn');
            if (expandBtn) {
                const card = expandBtn.closest('.wrong-card');
                const panel = card.querySelector('.wb-detail-panel');
                const willShow = panel.classList.contains('hidden');
                panel.classList.toggle('hidden', !willShow);
                expandBtn.textContent = willShow ? '收起答案与解析' : '查看答案与解析';
                return;
            }

            const masterBtn = e.target.closest('.wb-toggle-master-btn');
            if (masterBtn) {
                const cur = masterBtn.dataset.mastered === '1';
                app.store.setWrongMastered(masterBtn.dataset.qid, !cur);
                renderWrongBook();
                refreshHubMeta();
                return;
            }

            const delBtn = e.target.closest('.wb-delete-btn');
            if (delBtn) {
                app.store.removeWrongItem(delBtn.dataset.qid);
                renderWrongBook();
                refreshHubMeta();
                showToast('已移除该错题');
                return;
            }

            const saveNoteBtn = e.target.closest('.wb-save-note-btn');
            if (saveNoteBtn) {
                const qid = saveNoteBtn.dataset.qid;
                const input = saveNoteBtn.closest('.note-inline').querySelector('.wb-note-input');
                app.store.setNote(qid, input.value);
                showToast('笔记已保存');
            }
        });

        // 统计页
        $('stAttackWeakestBtn').addEventListener('click', function () {
            const list = app.store.rankWeakQuestions(app.allQuestions, 'weakest_unit', 20);
            startSession(list, { title: `${getSegmentConfig().name} · 最弱单元突击`, mode: 'study' });
        });

        $('stUnitBars').addEventListener('click', function (e) {
            const btn = e.target.closest('.attack-unit-btn');
            if (!btn) return;
            const unit = btn.dataset.unit;
            const unitQs = app.allQuestions.filter(q => getUnitName(q) === unit);
            const ranked = app.store.rankWeakQuestions(unitQs, 'weak_smart', 25);
            startSession(ranked, { title: `${getSegmentConfig().name} · ${unit} 专练`, mode: 'study' });
        });

        $('stPracticeTop10Btn').addEventListener('click', function () {
            const list = app.store.rankWeakQuestions(app.allQuestions, 'wrong_high_freq', 10);
            if (list.length === 0) { showToast('当前没有待攻克错题'); return; }
            startSession(list, { title: `${getSegmentConfig().name} · 高频错题 Top 10`, mode: 'study' });
        });

        $('exportDataBtn').addEventListener('click', function () {
            const blob = new Blob([app.store.exportPayload()], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${app.segmentId}-backup-${app.store.getTodayKey()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('备份 JSON 已下载');
        });

        $('importDataInput').addEventListener('change', function (e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async function () {
                try {
                    const mode = await showSoftModal({
                        icon: '📥',
                        title: '选择备份导入方式',
                        message: `当前正在导入到「${getSegmentConfig().name}」，请选择合并或覆盖：`,
                        cancelValue: 'cancel',
                        buttons: [
                            { label: '取消', value: 'cancel', cls: 'btn-ghost' },
                            { label: '合并导入', value: 'merge', cls: 'btn-secondary' },
                            { label: '覆盖当前段数据', value: 'replace', cls: 'btn-primary' }
                        ]
                    });
                    if (mode !== 'merge' && mode !== 'replace') return;
                    app.store.importPayload(reader.result, mode);
                    renderStatsView();
                    refreshHubMeta();
                    showToast('备份导入成功！');
                } catch (err) {
                    await showSoftModal({
                        icon: '❌',
                        title: '备份导入失败',
                        message: err.message || 'JSON 格式异常，请检查文件。',
                        buttons: [{ label: '知道了', value: true, cls: 'btn-primary' }]
                    });
                }
            };
            reader.readAsText(file, 'utf-8');
            e.target.value = '';
        });

        $('resetAllStatsBtn').addEventListener('click', async function () {
            const ok = await showSoftModal({
                icon: '⚠️',
                title: `重置${getSegmentConfig().name}全部记录？`,
                message: '将清空当前段位的做题统计、错题本、打卡记录与暂存进度（不影响其他段位）。',
                cancelValue: false,
                buttons: [
                    { label: '取消', value: false, cls: 'btn-secondary' },
                    { label: '确认重置', value: true, cls: 'btn-danger' }
                ]
            });
            if (!ok) return;
            app.store.resetAllStats();
            renderStatsView();
            refreshHubMeta();
            showToast('已重置当前段学习记录');
        });

        // 题库速览
        ['brSearchInput', 'brUnitFilter', 'brTypeFilter', 'brMaskToggle'].forEach(id => {
            $(id).addEventListener(id === 'brSearchInput' ? 'input' : 'change', renderBrowseView);
        });

        $('brListContainer').addEventListener('click', function (e) {
            const sp = e.target.closest('.speak-example-btn');
            if (sp) { speakText(sp.dataset.speak); return; }

            const flipBtn = e.target.closest('.br-flip-btn');
            if (flipBtn) {
                const card = flipBtn.closest('.browse-card');
                card.querySelector('.br-reveal-area').classList.remove('hidden');
                flipBtn.classList.add('hidden');
                return;
            }

            const bm = e.target.closest('.br-bookmark-btn');
            if (bm) {
                const qid = bm.dataset.qid;
                const q = app.byId[qid];
                const st = app.store.getState();
                if (st.wrongBook[qid] && !st.wrongBook[qid].mastered) {
                    app.store.removeWrongItem(qid);
                    bm.textContent = '☆ 错题本';
                } else {
                    app.store.addToWrongBook(q, '');
                    bm.textContent = '★ 已收藏';
                }
                refreshHubMeta();
            }
        });
    }

    async function bootstrap() {
        initAppearanceControls();
        try {
            const ui = StorageLib.loadUiPrefs();
            const initialSeg = SEGMENTS[ui.lastSegment] ? ui.lastSegment : 'en6';
            await switchSegment(initialSeg, { skipPersist: true });
            setupEvents();
        } catch (err) {
            await showSoftModal({
                icon: '❌',
                title: '题库加载失败',
                message: err.message || '请确认 data/en4.json、en5.json、en6.json 文件存在。',
                buttons: [{ label: '知道了', value: true, cls: 'btn-primary' }]
            });
        }
    }

    window.addEventListener('beforeunload', function () {
        if (app.session) {
            clearTimeout(schedulePersistSession._tid);
            saveCurrentInputToSession();
            persistActiveSession();
        }
    });

    window.addEventListener('DOMContentLoaded', bootstrap);
})();
