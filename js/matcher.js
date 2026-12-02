(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.AnswerMatcher = factory();
    }
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // 常见英文缩略词展开表（用于汉译英标准化比对）
    const CONTRACTION_MAP = {
        "can't": "cannot",
        "won't": "will not",
        "shan't": "shall not",
        "don't": "do not",
        "doesn't": "does not",
        "didn't": "did not",
        "isn't": "is not",
        "aren't": "are not",
        "wasn't": "was not",
        "weren't": "were not",
        "haven't": "have not",
        "hasn't": "has not",
        "hadn't": "had not",
        "couldn't": "could not",
        "wouldn't": "would not",
        "shouldn't": "should not",
        "mustn't": "must not",
        "needn't": "need not",
        "i'm": "i am",
        "you're": "you are",
        "we're": "we are",
        "they're": "they are",
        "he's": "he is",
        "she's": "she is",
        "it's": "it is",
        "that's": "that is",
        "there's": "there is",
        "what's": "what is",
        "i've": "i have",
        "you've": "you have",
        "we've": "we have",
        "they've": "they have",
        "i'd": "i would",
        "you'd": "you would",
        "he'd": "he would",
        "she'd": "she would",
        "we'd": "we would",
        "they'd": "they would",
        "i'll": "i will",
        "you'll": "you will",
        "he'll": "he will",
        "she'll": "she will",
        "we'll": "we will",
        "they'll": "they will",
        "let's": "let us"
    };

    function toHalfWidth(str) {
        return String(str || '').replace(/[\uFF01-\uFF5E]/g, function (ch) {
            return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
        });
    }

    /**
     * 规范化中文文本：
     * @param {string} str 原始中文字符串
     * @param {object} opts { keepParenInner: boolean }
     */
    function normalizeZh(str, opts) {
        const options = opts || {};
        let s = toHalfWidth(str).toLowerCase().trim();
        // 统一并去除占位符与英文缩写提示
        s = s.replace(/sb\.'?s?|sth\.?|某人|某事|某物/g, '');
        if (options.keepParenInner) {
            s = s.replace(/[()（）\[\]【】]/g, '');
        } else {
            s = s.replace(/\([^)]*\)|（[^）]*）/g, '');
        }
        // 去除标点、省略号、空白
        s = s.replace(/[…~.,!?;:'"“”‘’/\\|·、，。！？；：\-\s]/g, '');
        return s;
    }

    /**
     * 去掉中文常见修饰虚词后缀（如“的/地/得/了”），仅用于降噪对比
     */
    function stripZhParticles(str) {
        if (!str || str.length <= 1) return str;
        return str.replace(/[的地得了着过]/g, '');
    }

    function getBigrams(str) {
        if (!str) return [];
        if (str.length === 1) return [str];
        const res = [];
        for (let i = 0; i < str.length - 1; i++) {
            res.push(str.slice(i, i + 2));
        }
        return res;
    }

    function bigramDice(a, b) {
        if (!a || !b) return 0;
        if (a === b) return 1;
        const bgA = getBigrams(a);
        const bgB = getBigrams(b);
        if (bgA.length === 0 || bgB.length === 0) return 0;

        const counts = new Map();
        for (const g of bgA) {
            counts.set(g, (counts.get(g) || 0) + 1);
        }
        let overlap = 0;
        for (const g of bgB) {
            const c = counts.get(g) || 0;
            if (c > 0) {
                overlap++;
                counts.set(g, c - 1);
            }
        }
        return (2 * overlap) / (bgA.length + bgB.length);
    }

    function lcsLength(seqA, seqB) {
        const m = seqA.length;
        const n = seqB.length;
        if (m === 0 || n === 0) return 0;
        let prev = new Array(n + 1).fill(0);
        let curr = new Array(n + 1).fill(0);
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (seqA[i - 1] === seqB[j - 1]) {
                    curr[j] = prev[j - 1] + 1;
                } else {
                    curr[j] = prev[j] >= curr[j - 1] ? prev[j] : curr[j - 1];
                }
            }
            const tmp = prev;
            prev = curr;
            curr = tmp;
        }
        return prev[n];
    }

    function charLcsScore(a, b) {
        if (!a || !b) return 0;
        const lcs = lcsLength(a.split(''), b.split(''));
        return (2 * lcs) / (a.length + b.length);
    }

    function charUnigramF1(a, b) {
        if (!a || !b) return 0;
        const counts = new Map();
        for (const ch of a) {
            counts.set(ch, (counts.get(ch) || 0) + 1);
        }
        let overlap = 0;
        for (const ch of b) {
            const c = counts.get(ch) || 0;
            if (c > 0) {
                overlap++;
                counts.set(ch, c - 1);
            }
        }
        return (2 * overlap) / (a.length + b.length);
    }

    /**
     * 计算两个中文候选词的相似度 (0..100)
     */
    function scoreZhPair(userRaw, targetRaw) {
        const u1 = normalizeZh(userRaw, { keepParenInner: false });
        const u2 = normalizeZh(userRaw, { keepParenInner: true });
        const t1 = normalizeZh(targetRaw, { keepParenInner: false });
        const t2 = normalizeZh(targetRaw, { keepParenInner: true });

        const userForms = [u1, u2].filter(Boolean);
        const targetForms = [t1, t2].filter(Boolean);
        if (userForms.length === 0 || targetForms.length === 0) return 0;

        let best = 0;
        for (const u of userForms) {
            for (const t of targetForms) {
                if (u === t) return 100;

                const uCore = stripZhParticles(u);
                const tCore = stripZhParticles(t);
                if (uCore && tCore && uCore === tCore) {
                    best = Math.max(best, 96);
                    continue;
                }

                // 防止单字乱猜骗分：若目标词 >=2 字而用户仅输 1 字，封顶 35 分
                if (u.length === 1 && t.length >= 2) {
                    const hitChar = t.indexOf(u) !== -1 ? 35 : 0;
                    best = Math.max(best, hitChar);
                    continue;
                }
                if (t.length === 1 && u.length >= 2) {
                    const hitChar = u.indexOf(t) !== -1 ? 55 : 0;
                    best = Math.max(best, hitChar);
                    continue;
                }

                // 合理包含匹配（双方核心词长度均 >= 2）
                if (uCore.length >= 2 && tCore.length >= 2) {
                    if (tCore.includes(uCore) || uCore.includes(tCore)) {
                        const shorter = Math.min(uCore.length, tCore.length);
                        const longer = Math.max(uCore.length, tCore.length);
                        const ratio = shorter / longer;
                        // 覆盖度 >= 0.70 直接算高分命中；0.45~0.70 算模糊近义提示（如“打字”vs“打字机”、“心理”vs“心理学家”）
                        const containScore = ratio >= 0.7
                            ? Math.round(78 + 20 * ratio)
                            : Math.round(48 + 38 * ratio);
                        best = Math.max(best, containScore);
                        continue;
                    }
                }

                const aStr = uCore || u;
                const bStr = tCore || t;
                const lcs = charLcsScore(aStr, bStr);
                const uni = charUnigramF1(aStr, bStr);

                // 短词（2~3字）bigram 极其稀疏，改用字符 F1 + LCS 混合衡量
                let combined;
                if (Math.max(aStr.length, bStr.length) <= 3) {
                    combined = Math.round((0.6 * uni + 0.4 * lcs) * 100);
                } else {
                    const dice = bigramDice(aStr, bStr);
                    combined = Math.round((0.55 * dice + 0.45 * lcs) * 100);
                }
                best = Math.max(best, combined);
            }
        }
        return best;
    }

    /**
     * 提取单词或词组的义项分组列表
     */
    function buildSenseGroups(question) {
        const groups = [];
        if (Array.isArray(question.sense_groups) && question.sense_groups.length > 0) {
            for (const g of question.sense_groups) {
                if (Array.isArray(g) && g.length > 0) {
                    groups.push(g.slice());
                }
            }
        }
        // 同时将原始 answers 按分号/逗号/顿号拆分兜底
        const rawAnswers = Array.isArray(question.answers) ? question.answers : [];
        for (const ans of rawAnswers) {
            const parts = String(ans)
                .split(/[;；]/)
                .map(s => s.trim())
                .filter(Boolean);
            for (const part of parts) {
                const subAliases = part
                    .split(/[,，、/]/)
                    .map(s => s.trim())
                    .filter(Boolean);
                const hasMatchInExisting = groups.some(g =>
                    g.some(item => normalizeZh(item, { keepParenInner: true }) === normalizeZh(part, { keepParenInner: true }))
                );
                if (!hasMatchInExisting && subAliases.length > 0) {
                    groups.push([part].concat(subAliases.length > 1 ? subAliases : []));
                }
            }
        }
        return groups;
    }

    /**
     * 评判单词（英译中）或词组（英译中）
     */
    function evaluateVocabOrPhrase(question, userAnswer) {
        const trimmed = String(userAnswer || '').trim();
        if (!trimmed) {
            return {
                status: 'incorrect',
                score: 0,
                confidence: 'none',
                matchedSenses: [],
                missedSenses: buildSenseGroups(question).map(g => g[0]),
                reason: '未输入答案'
            };
        }

        const groups = buildSenseGroups(question);
        const userSegments = trimmed
            .split(/[;；,，、/\s]+/)
            .map(s => s.trim())
            .filter(Boolean);
        if (userSegments.indexOf(trimmed) === -1) {
            userSegments.unshift(trimmed);
        }

        let maxScore = 0;
        const matchedSenses = [];
        const missedSenses = [];

        groups.forEach(function (group) {
            let groupBest = 0;
            for (const seg of userSegments) {
                for (const alias of group) {
                    const s = scoreZhPair(seg, alias);
                    if (s > groupBest) groupBest = s;
                }
            }
            if (groupBest > maxScore) maxScore = groupBest;
            if (groupBest >= 65) {
                matchedSenses.push(group[0]);
            } else {
                missedSenses.push(group[0]);
            }
        });

        let status = 'incorrect';
        let confidence = 'low';
        let reason = '语义偏差较大，建议对照标准释义与例句记忆。';

        if (maxScore >= 78) {
            status = 'correct';
            confidence = maxScore >= 92 ? 'exact' : 'high';
            if (missedSenses.length > 0) {
                reason = '命中核心释义「' + matchedSenses.join('、') + '」（其他常见义项：' + missedSenses.join('、') + '）。';
            } else {
                reason = '释义准确！';
            }
        } else if (maxScore >= 45) {
            status = 'fuzzy';
            confidence = 'medium';
            reason = '答案与标准释义接近（相似度 ' + maxScore + '%），系统已标记为“待确认”，可自行改判。';
        }

        return {
            status: status,
            score: maxScore,
            confidence: confidence,
            matchedSenses: matchedSenses,
            missedSenses: missedSenses,
            reason: reason
        };
    }

    function normalizeEnglish(str) {
        let s = toHalfWidth(str)
            .toLowerCase()
            .replace(/[’‘]/g, "'")
            .replace(/[“”]/g, '"')
            .trim();

        // 展开缩略词
        s = s.replace(/\b[a-z]+'[a-z]+\b/g, function (token) {
            return CONTRACTION_MAP[token] || token;
        });

        // 去掉标点符号，保留字母数字与空格
        s = s.replace(/[^a-z0-9\s]/g, ' ');
        s = s.replace(/\s+/g, ' ').trim();
        return s;
    }

    function tokenizeEnglish(str) {
        const norm = normalizeEnglish(str);
        return norm ? norm.split(' ') : [];
    }

    /**
     * 计算词级 LCS Diff，用于直观展示汉译英少词/多词对比
     */
    function computeWordDiff(userTokens, refTokens) {
        const m = userTokens.length;
        const n = refTokens.length;
        const dp = Array.from({ length: m + 1 }, function () {
            return new Array(n + 1).fill(0);
        });
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (userTokens[i - 1] === refTokens[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = dp[i - 1][j] >= dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
                }
            }
        }

        const diff = [];
        let i = m;
        let j = n;
        while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && userTokens[i - 1] === refTokens[j - 1]) {
                diff.push({ type: 'same', text: refTokens[j - 1] });
                i--;
                j--;
            } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
                diff.push({ type: 'missing', text: refTokens[j - 1] });
                j--;
            } else {
                diff.push({ type: 'extra', text: userTokens[i - 1] });
                i--;
            }
        }
        return diff.reverse();
    }

    function checkKeyExpressionHit(normUserText, expr) {
        const cleaned = normalizeEnglish(
            String(expr || '')
                .replace(/sb\.'?s?|sth\.?|\.\.\./gi, ' ')
                .replace(/one's/gi, '')
        );
        const exprWords = cleaned.split(' ').filter(Boolean);
        if (exprWords.length === 0) return false;
        const userWords = normUserText ? normUserText.split(' ') : [];
        if (userWords.length === 0) return false;

        // 按顺序查找关键词是否按序出现（允许中间夹杂代词或修饰词，如 tune his radio to）
        let idx = 0;
        for (const uw of userWords) {
            if (uw === exprWords[idx] || (exprWords[idx].length >= 4 && uw.startsWith(exprWords[idx].slice(0, 4)))) {
                idx++;
                if (idx === exprWords.length) return true;
            }
        }
        return false;
    }

    /**
     * 评判句子翻译（汉译英）
     */
    function evaluateSentenceTranslation(question, userAnswer) {
        const trimmed = String(userAnswer || '').trim();
        const refs = [].concat(question.answers || [], question.alt_answers || []).filter(Boolean);
        const keyExprs = Array.isArray(question.key_expressions) ? question.key_expressions : [];

        if (!trimmed) {
            return {
                status: 'incorrect',
                score: 0,
                confidence: 'none',
                bestReference: refs[0] || '',
                diffTokens: [],
                hitExpressions: [],
                missedExpressions: keyExprs.slice(),
                reason: '未输入答案'
            };
        }

        const normUser = normalizeEnglish(trimmed);
        const userTokens = normUser ? normUser.split(' ') : [];

        const hitExpressions = [];
        const missedExpressions = [];
        for (const expr of keyExprs) {
            if (checkKeyExpressionHit(normUser, expr)) {
                hitExpressions.push(expr);
            } else {
                missedExpressions.push(expr);
            }
        }
        const keyRate = keyExprs.length > 0 ? hitExpressions.length / keyExprs.length : 0;

        let bestRef = refs[0] || '';
        let bestRefTokens = tokenizeEnglish(bestRef);
        let bestWordF1 = 0;
        let isExact = false;

        for (const ref of refs) {
            const refTokens = tokenizeEnglish(ref);
            const normRef = refTokens.join(' ');
            if (normUser === normRef) {
                bestRef = ref;
                bestRefTokens = refTokens;
                bestWordF1 = 1;
                isExact = true;
                break;
            }
            const lcs = lcsLength(userTokens, refTokens);
            const f1 = (userTokens.length + refTokens.length) > 0
                ? (2 * lcs) / (userTokens.length + refTokens.length)
                : 0;
            if (f1 > bestWordF1) {
                bestWordF1 = f1;
                bestRef = ref;
                bestRefTokens = refTokens;
            }
        }

        const rawScore = isExact
            ? 100
            : Math.round((keyExprs.length > 0 ? 0.65 * bestWordF1 + 0.35 * keyRate : bestWordF1) * 100);

        const diffTokens = computeWordDiff(userTokens, bestRefTokens);

        let status = 'incorrect';
        let reason = '译文与参考表达差异较大，建议重点核对下方关键词组与词级对比。';
        if (rawScore >= 80) {
            status = 'correct';
            reason = isExact ? '与参考译文完全匹配！' : '表达地道且关键短语命中充分（匹配度 ' + rawScore + '%）。';
        } else if (rawScore >= 45) {
            status = 'fuzzy';
            reason = '部分表达或关键短语已命中（匹配度 ' + rawScore + '%），因英文句式多样，请对照参考译文自评。';
        }

        return {
            status: status,
            score: rawScore,
            confidence: rawScore >= 80 ? 'high' : rawScore >= 45 ? 'medium' : 'low',
            bestReference: bestRef,
            diffTokens: diffTokens,
            hitExpressions: hitExpressions,
            missedExpressions: missedExpressions,
            reason: reason
        };
    }

    /**
     * 提取段落 key_points 中的中文要点文本（例如 "in some respects（在某些方面）" -> ["在某些方面"]）
     */
    function extractKeyPointZh(kp) {
        const str = String(kp || '');
        const match = str.match(/[（(]([^）)]+)[）)]/);
        const inner = match ? match[1] : str;
        return inner
            .split(/[/／、]/)
            .map(s => normalizeZh(s, { keepParenInner: false }))
            .filter(s => s.length >= 2);
    }

    /**
     * 评判段落翻译（英译汉）
     */
    function evaluateParagraphTranslation(question, userAnswer) {
        const trimmed = String(userAnswer || '').trim();
        const keyPoints = Array.isArray(question.key_points) ? question.key_points : [];
        const refText = (question.answers && question.answers[0]) || '';

        if (!trimmed) {
            return {
                status: 'incorrect',
                score: 0,
                confidence: 'none',
                hitPoints: [],
                missedPoints: keyPoints.slice(),
                reason: '未输入答案'
            };
        }

        const normUser = normalizeZh(trimmed, { keepParenInner: true });
        const normRef = normalizeZh(refText, { keepParenInner: true });

        const dice = bigramDice(normUser, normRef);
        const lcs = charLcsScore(normUser, normRef);
        const textSim = 0.6 * dice + 0.4 * lcs;

        const hitPoints = [];
        const missedPoints = [];
        for (const kp of keyPoints) {
            const zhTokens = extractKeyPointZh(kp);
            const hit = zhTokens.some(tok => {
                if (normUser.includes(tok)) return true;
                // 允许 2 字及以上核心片段半匹配
                if (tok.length >= 4) {
                    const bigrams = getBigrams(tok);
                    const hitBg = bigrams.filter(bg => normUser.includes(bg)).length;
                    return bigrams.length > 0 && hitBg / bigrams.length >= 0.5;
                }
                return false;
            });
            if (hit) hitPoints.push(kp);
            else missedPoints.push(kp);
        }

        const kpRate = keyPoints.length > 0 ? hitPoints.length / keyPoints.length : textSim;
        const score = Math.round((0.5 * textSim + 0.5 * kpRate) * 100);

        let status = 'incorrect';
        let reason = '关键采分点遗漏较多，建议对照下方逐句双语精讲复盘。';
        if (score >= 75) {
            status = 'correct';
            reason = '要点完整，行文与参考译文高度一致（匹配度 ' + score + '%）。';
        } else if (score >= 40) {
            status = 'fuzzy';
            reason = '已覆盖部分核心要点（匹配度 ' + score + '%），建议逐句对照参考译文确认评分。';
        }

        return {
            status: status,
            score: score,
            confidence: score >= 75 ? 'high' : score >= 40 ? 'medium' : 'low',
            hitPoints: hitPoints,
            missedPoints: missedPoints,
            reason: reason
        };
    }

    /**
     * 评判选择题
     */
    function evaluateMultipleChoice(question, userAnswer) {
        const trimmed = String(userAnswer || '').trim();
        const options = (question.content && question.content.options) || question.options || [];
        const ans = (question.answers && question.answers[0]) || '';

        let correctIndex = -1;
        if (ans.length === 1 && /^[A-Da-d]$/.test(ans)) {
            correctIndex = ans.toUpperCase().charCodeAt(0) - 65;
        } else {
            correctIndex = options.findIndex(o => o.toLowerCase() === ans.toLowerCase());
        }
        const correctLetter = correctIndex >= 0 ? String.fromCharCode(65 + correctIndex) : ans.toUpperCase();
        const correctOption = correctIndex >= 0 ? options[correctIndex] : ans;

        if (!trimmed) {
            return {
                status: 'incorrect',
                score: 0,
                confidence: 'exact',
                correctIndex: correctIndex,
                correctLetter: correctLetter,
                correctOption: correctOption,
                reason: '未选择答案'
            };
        }

        const userLower = trimmed.toLowerCase();
        let isCorrect = false;
        if (userLower.length === 1 && /^[abcd]$/.test(userLower)) {
            isCorrect = userLower.toUpperCase() === correctLetter;
        } else {
            isCorrect = (correctOption && userLower === correctOption.toLowerCase()) ||
                        userLower === ans.toLowerCase();
        }

        return {
            status: isCorrect ? 'correct' : 'incorrect',
            score: isCorrect ? 100 : 0,
            confidence: 'exact',
            correctIndex: correctIndex,
            correctLetter: correctLetter,
            correctOption: correctOption,
            reason: isCorrect ? '选择正确！' : ('正确答案是 ' + correctLetter + '. ' + correctOption)
        };
    }

    function isEnglishSpellingQuestion(question) {
        if (!question || question.type !== 'spelling') return false;
        const firstAns = (question.answers && question.answers[0]) || '';
        return /[A-Za-z]/.test(firstAns) && !/[\u4e00-\u9fff]/.test(firstAns);
    }

    function levenshtein(a, b) {
        const m = a.length;
        const n = b.length;
        if (m === 0) return n;
        if (n === 0) return m;
        let prev = Array.from({ length: n + 1 }, (_, j) => j);
        let curr = new Array(n + 1).fill(0);
        for (let i = 1; i <= m; i++) {
            curr[0] = i;
            for (let j = 1; j <= n; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                curr[j] = Math.min(
                    prev[j] + 1,
                    curr[j - 1] + 1,
                    prev[j - 1] + cost
                );
            }
            const tmp = prev;
            prev = curr;
            curr = tmp;
        }
        return prev[n];
    }

    /**
     * 评判中译英单词拼写（主要用于英语 4 段）
     */
    function evaluateEnglishSpelling(question, userAnswer) {
        const trimmed = String(userAnswer || '').trim().toLowerCase();
        const rawAnswers = Array.isArray(question.answers) ? question.answers : [];
        if (!trimmed) {
            return {
                status: 'incorrect',
                score: 0,
                confidence: 'none',
                matchedSenses: [],
                missedSenses: [],
                reason: '未输入英文拼写'
            };
        }

        const candidates = [];
        rawAnswers.forEach(ans => {
            String(ans || '').split(/[/;；,，]/).forEach(part => {
                const clean = part.trim().toLowerCase();
                if (!clean) return;
                // 支持 dialog(ue) 这类可选后缀写法
                if (/\([a-z]+\)/.test(clean)) {
                    candidates.push(clean.replace(/\([^)]*\)/g, ''));
                    candidates.push(clean.replace(/[()]/g, ''));
                } else {
                    candidates.push(clean);
                }
            });
        });

        let bestDist = Infinity;
        let bestTarget = candidates[0] || '';
        for (const cand of candidates) {
            if (trimmed === cand) {
                return {
                    status: 'correct',
                    score: 100,
                    confidence: 'exact',
                    matchedSenses: [cand],
                    missedSenses: [],
                    reason: '拼写完全正确！'
                };
            }
            const d = levenshtein(trimmed, cand);
            if (d < bestDist) {
                bestDist = d;
                bestTarget = cand;
            }
        }

        const fuzzyLimit = bestTarget.length >= 6 ? 2 : 1;
        const maxLen = Math.max(trimmed.length, bestTarget.length, 1);
        const simScore = Math.max(0, Math.round((1 - bestDist / maxLen) * 100));

        if (bestDist <= fuzzyLimit && bestTarget.length >= 3) {
            return {
                status: 'fuzzy',
                score: Math.max(55, Math.min(76, simScore)),
                confidence: 'medium',
                matchedSenses: [],
                missedSenses: [],
                reason: '拼写与「' + bestTarget + '」仅差 ' + bestDist + ' 个字母，可检查后手动改判。'
            };
        }

        return {
            status: 'incorrect',
            score: Math.min(44, simScore),
            confidence: 'low',
            matchedSenses: [],
            missedSenses: [],
            reason: '拼写有误，正确拼写为「' + (rawAnswers[0] || bestTarget) + '」。'
        };
    }

    /**
     * 统一判分入口
     */
    function evaluateAnswer(question, userAnswer) {
        if (!question) {
            return { status: 'incorrect', score: 0, confidence: 'none', reason: '无效题目' };
        }
        switch (question.type) {
            case 'spelling':
                return isEnglishSpellingQuestion(question)
                    ? evaluateEnglishSpelling(question, userAnswer)
                    : evaluateVocabOrPhrase(question, userAnswer);
            case 'phrase_translation':
                return evaluateVocabOrPhrase(question, userAnswer);
            case 'multiple_choice':
                return evaluateMultipleChoice(question, userAnswer);
            case 'sentence_translation':
                return evaluateSentenceTranslation(question, userAnswer);
            case 'paragraph_translation':
                return evaluateParagraphTranslation(question, userAnswer);
            default:
                return { status: 'incorrect', score: 0, confidence: 'none', reason: '未知题型' };
        }
    }

    return {
        normalizeZh: normalizeZh,
        normalizeEnglish: normalizeEnglish,
        scoreZhPair: scoreZhPair,
        isEnglishSpellingQuestion: isEnglishSpellingQuestion,
        evaluateEnglishSpelling: evaluateEnglishSpelling,
        evaluateVocabOrPhrase: evaluateVocabOrPhrase,
        evaluateSentenceTranslation: evaluateSentenceTranslation,
        evaluateParagraphTranslation: evaluateParagraphTranslation,
        evaluateMultipleChoice: evaluateMultipleChoice,
        evaluateAnswer: evaluateAnswer,
        computeWordDiff: computeWordDiff
    };
});
