# 汪汪队宽基ETF跟踪器 (国家队上班监控看板)

> 反向工程复刻项目：宽基 ETF 成交额与资金动向 · 实时研判今日国家队是否上班。

---

## 一、 系统架构与运行机制

本项目采用 **“离线基准计算引擎 + 纯静态前端 + 盘中无服务端直接穿透实时行情”** 的解耦架构：

```mermaid
flowchart TD
    subgraph 数据源层
        TX_LIVE["腾讯行情接口 qt.gtimg.cn<br>(盘中实时买卖五档/内外盘/成交额/份额)"]
        SINA_K["新浪日K接口 quotes.sina.cn<br>(近45日日K量价计算20日基准均额)"]
        SINA_5M["新浪5分钟K quotes.sina.cn<br>(近20完整交易日48时点日内成交进度分布)"]
        TX_MIN["腾讯分时接口 web.ifzq.gtimg.cn<br>(14:30-15:00尾盘成交额占比)"]
        NEO_DATA["历史份额序列 shares_history.json<br>(近1年每日场内总份额)"]
    end

    subgraph 离线基准引擎 [update_data.py]
        SINA_K --> B1["计算剔除今日的前20日均额 avg20_yi"]
        SINA_5M --> B2["拟合日内累计进度曲线 shapeAt"]
        TX_MIN --> B3["计算尾盘占比与基准 tail_ratio"]
        NEO_DATA --> B4["更新 shares_history.json"]
        B1 & B2 & B3 & B4 --> SNAP["生成 data/snapshot.js 与 data/snapshot.json"]
    end

    subgraph 前端看板 [index.html]
        SNAP --> UI_INIT["页面初始化 (加载基准数据与图表)"]
        TX_LIVE -->|浏览器 JSONP 无跨域轮询 20s| LIVE_UPDATE["实时更新成交额/内外盘/现价/涨跌幅"]
        LIVE_UPDATE --> ALGO1["盘中历史同时点对齐成交额倍数"]
        LIVE_UPDATE --> ALGO2["外盘-内盘逐笔主动买卖推算"]
        ALGO1 & ALGO2 --> VERDICT["国家队今日是否上班研判决策树"]
        VERDICT --> RENDER["动态渲染仪表盘与核心列表"]
    end
```

---

## 二、 核心算法与计算模型详解

### 1. 盘中同时点成交额对齐算法 (Time-Aligned Volume Normalization)
- **痛点**：若盘中（例如 11:30）直接将已产生成交额除以「全天20日均额」，会导致倍数失真（半天成交除以全天基准，即使放量也显得缩量）。
- **算法设计**：
  1. 通过新浪 5 分钟 K 线抓取前 20 个完整交易日数据，统计每个 5 分钟时点（如 `10:00`, `11:30`, `14:00`）累计成交额占全天成交额的历史平均百分比 $P(t)$（例如 11:30 历史上平均走完全天的 $47\% \sim 55\%$）。
  2. 盘中计算时，对分母同比例折算：
     $$\text{Base}_{\text{adj}} = \text{avg20\_yi} \times P(t)$$
  3. 同时点对齐放量倍数：
     $$\text{Ratio} = \frac{\text{Amount}_{\text{current}}}{\text{Base}_{\text{adj}}}$$
  4. 当时点处于非交易时间或收盘后，自动退化为全天与全天对比（$P(t) = 1.0$）。

### 2. 主动净买入推算算法 (Active Net Buying)
- 利用腾讯行情逐笔撮合内外盘数据推算二级市场主动买卖力量（单位：亿元）：
  $$\text{Net} = \frac{\text{OuterLots} - \text{InnerLots}}{\text{OuterLots} + \text{InnerLots}} \times \text{Amount}_{\text{yi}}$$
- **注**：外盘（主动买，成交在卖价），内盘（主动卖，成交在买价）。该指标为二级市场主动方向特征，非一级市场基金申赎净额。

### 3. 国家队上班研判决策树 (Verdict Logic)
对池内 20 只 `core`（汪汪队重点标的）聚合计算合计放量倍数与主动买入：
- $\text{Ratio} \ge 1.8$ 且 $\text{Net} > 0$ $\rightarrow$ **「大概率上班了」**（放量 + 净买入同向，极强护盘特征）；
- $\text{Ratio} \ge 1.3$ 且 $\text{Net} > 0$ $\rightarrow$ **「有护盘迹象」**；
- $\text{Ratio} \ge 1.8$ 且 $\text{Net} \le 0$ $\rightarrow$ **「放量了，方向不对」**（大额换手或出货，不直接算上班）；
- $\text{Ratio} \ge 1.3$ 且 $\text{Net} \le 0$ $\rightarrow$ **「成交活跃，证据不够」**；
- 其余情况 $\rightarrow$ **「没看出上班迹象」**（量价平静）。
- **附加异动修正**：若尾盘 14:30~15:00 占比明显超过历史均值（$> 1.25 \times$），且池内规模加权涨跌幅 $<-0.5\%$ 时追加下挫护盘标签。

### 4. 份额申赎与数据源自检 (Subscr & Quality Guard)
- 单日申赎估算：$(\text{今日份额} - \text{上一快照日份额}) \times \text{现价} \div 10^8$。
- **自检机制**：当同市场（沪市/深市）超过 $70\%$ 标的两日份额绝对变化 $<0.005$ 亿份时，自动识别为“行情商份额字段未按日更新”，界面标明「份额源未日更」，防止将数据源延迟误判为无申赎。

### 5. 历史图表算法
- **每日份额变化**：核心 20 只标的池总份额差值 $\Delta = \sum \text{Shares}_t - \sum \text{Shares}_{t-1}$。
- **加仓指数**：以所选区间首日为基期（$= 100$）：
  $$\text{Index}_t = 100 \times \frac{\sum \text{Shares}_t}{\sum \text{Shares}_{\text{base}}}$$

---

## 三、 标的池清单 (24只)

- **汪汪队重点关注 (Core 20只)**：依据 2025 年报中央汇金进入前十大持有人口径排序：
  `510300`、`510310`、`510050`、`510330`、`159919`、`512100`、`588080`、`159915`、`510500`、`159845`、`560010`、`510180`、`159629`、`510230`、`159922`、`512500`、`515800`、`159952`、`588050`、`159901`。
- **扩展观察 (Watch 4只)**：`588000`、`512050`、`159338`、`159339`（仅作对照，不计入上班研判）。

---

## 四、 本地运行与使用指南

### 1. 本地启动预览
双击 `index.html` 或在终端执行：
```bash
python server.py 8080
```
浏览器访问 `http://localhost:8080/`。

### 2. 每日盘后刷新基准
每日收盘后（15:05 后）执行：
```bash
python update_data.py
```
脚本将自动重算 20 日均额、5分钟日内进度曲线、尾盘占比，并归档当日份额到 `data/shares_history.json` 及更新 `data/snapshot.js`。

### 3. 执行测试套件
```bash
python test_verify.py
```
