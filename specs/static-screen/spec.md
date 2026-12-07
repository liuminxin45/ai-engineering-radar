# 纯静态文章质量与 AI 工程相关性筛选引擎设计（`static-screen`）

> 状态：设计定稿并推进工程实施（直切 `enforce` + GitHub 三层打分留存）
> 日期：2026-12-07

## 1. 背景与目标

当前仓库已有两套筛查能力：

1. [advertorial.ts](../../packages/classifier/advertorial.ts)：基于**标题和短摘要**的软文标记试运行（`label-only`），只做红色警示标签，不隐藏水文、非 AI 文章或纯模型发布稿。
2. [ai-screen.ts](../../packages/classifier/ai-screen.ts)：调用外部 LLM（读取标题 + 正文前 1000 字符）进行语义过滤，但强依赖外部 API 密钥、配额与网络稳定性。

为在不依赖任何外部 AI 服务的前提下彻底清理「水文、营销/活动通稿、纯模型发布/开源安装指南、与 AI 工程落地无关的传统技术文」，本设计引入一套**100% 确定性、零外部调用、可解释的纯静态筛选引擎（`packages/classifier/static-screen/`）**。

### 1.1 严格收录边界（AI 工程落地实践）

| 类别 | 处置 | 典型特征 |
| --- | --- | --- |
| **AI 工程落地实践** | `keep` | 将大模型 / Agent / RAG / AI Infra / AI Coding / 多模态等技术应用于真实业务或研发流程，含具体架构机制、参数与指标验证、工程取舍或线上踩坑复盘 |
| **营销软文与引流** | `drop` | 福利/代金券/持卡人优惠、注册转化 CTA、产品动态短讯、纯商务合作通稿 |
| **活动与人物专访** | `drop` | 直播预告、沙龙议程与回顾 PPT 下载、征集/获奖喜报、人物专访与圆桌问答体 |
| **纯模型/开源发布** | `drop` | 纯模型发布/刷榜/参数规模通稿、开源项目推荐或 `pip/npm/docker` 安装入门（无生产实践或压测取舍） |
| **浅层科普水文** | `drop` | 标题党（`一文读懂`/`深度揭秘`/`必看`）、正文字数过薄（`< 450` 字且无代码块）、空泛口号密度高而缺少机制细节 |
| **传统非 AI 工程** | `drop` | 纯传统前端/移动端适配、ES/DB 重构、常规 SRE 值班、通用存储/网络优化（正文仅顺带或完全未涉及 AI 工程落地） |
| **证据不足/边界样本** | `borderline` | 处于三轴过渡带、或正文尚未抓取成功且标题不足以确立强 AI 工程实操的条目 |

---

## 2. 整体架构与数据流

```mermaid
flowchart LR
  A["快照文章 + 正文 HTML (snapshot)"] --> B["区域切分与页脚剥离 (features.ts)"]
  B --> C["第一阶段: 硬门控 (Hard Gates)"]
  C -- "命中强噪声" --> D["drop + 原文证据"]
  C -- "未命中" --> E["第二阶段: 三轴正交打分 (scoring.ts)"]
  E --> E1["aiRelevance (0-100)"]
  E --> E2["engineeringDepth (0-100)"]
  E --> E3["fluffPenalty (0-100)"]
  E1 & E2 & E3 --> F["第三阶段: 非补偿决策矩阵"]
  F --> G{"结论 verdict"}
  G --> H["keep / borderline / drop"]
  I["config/overrides.json 人工覆盖"] --> J["exportSite() 导出闸门"]
  H --> J
  J -- "off" --> K["全量公开"]
  J -- "shadow" --> L["全量公开 + 输出 static-screen-review.json"]
  J -- "enforce" --> M["仅公开人工 keep 或静态 keep"]
```

### 2.1 模块划分（`packages/classifier/static-screen/`）

| 文件 | 职责 |
| --- | --- |
| `lexicon.ts` | 分层词典与正则规则：AI 工程 Tier-1 术语、AI 泛化 Tier-2 术语、传统工程锚点词、工程实践机制/指标/权衡模式、水文/营销/活动/模型发布黑名单模式、页脚模板隔离词 |
| `features.ts` | 使用 `cheerio` 解析正文 HTML，提取 `title`、`description`、`headings`、`lead`（前 600 字）、`coreBody`（剥离尾部模板后正文）、`tail`（页脚）及结构特征（字数、小标题数、`<pre>` 数量与代码字符数、`<table>`、`<img>`、链接密度） |
| `scoring.ts` | 两阶段三轴纯静态打分器与缺失正文回退规则，输出 `{ decision, gate, aiRelevance, engineeringDepth, fluffPenalty, reason, evidence, version }` |
| `index.ts` | 公开入口（`assessStaticScreen`、`screenArticlesStatic`、`staticScreenMode`），并向导出层提供统一调用接口 |

### 2.2 与现有模块的关系

- **与 `advertorial.ts` 的关系**：保留 `advertorial.ts` 原有公开契约与 `/data/advertorial-review.json` 兼容；`static-screen` 复用并加强其福利/转化/宣传规则，且仅在 `coreBody` 中计算正文营销惩罚，避免公司博客固定页脚导致误杀。
- **与 `ai-screen.ts` 的关系**：`static-screen` 100% 独立于 LLM 运行，由独立环境变量 `RADAR_STATIC_SCREEN_MODE=off|shadow|enforce` 控制。`ai-screen.ts` 保持解耦可选，未来即使开启也只需针对少数 `borderline` 条目补充语义复核，而不消耗在全部文章上。
- **重算策略**：由于静态引擎确定性极高、单篇耗时在亚毫秒级，**无需在增量采集阶段做复杂缓存失效**；每次 `exportSite()`（或 `pnpm static:eval`）都会按当前最新规则版本与可用正文即时重算（历史文章补抓到正文后自动重评，无需人工清理缓存）。

---

## 3. 两阶段三轴静态引擎详细设计

### 3.1 区域切分与页脚模板隔离（Boilerplate Isolation）

许多公司技术博客会在文章末尾附带固定的「关于我们 / 扫码关注公众号 / 招聘 / 往期推荐 / 联系我们」模板。若直接全文检索营销词或水文词，极易误杀正文极硬核的文章。

处理规则：
1. 按块级节点（`p, li, h1..h4, blockquote, pre, td, th`）抽取规整文本并统计结构指标。
2. 仅在正文最后 **28% 区间**（`floor(totalLen * 0.72)` 之后）检索页脚标记词（`FOOTER_MARKERS`）。
3. 一旦命中，将标记位置之后切入 `tail`（不参与 AI 相关性、工程深度与水文惩罚计算）；标记位置之前保留为 `coreBody`。
4. 取 `coreBody` 前 600 字符作为 `lead`（导语区）。

### 3.2 第一阶段：硬门控（Hard Gates）

只要高置信度命中以下强噪声规则，直接判为 `drop` 并记录原文片段，不进入后续加分补偿：

| Gate ID | 触发条件 | 说明 |
| --- | --- | --- |
| `hard-promo` | 标题命中福利促销（`专属福利`/`代金券`/`持卡人`）或购买/注册引流 | 明确营销转化意图 |
| `hard-event` | 标题命中 `直播预告`/`沙龙`/`开发者大会`/`报名`/`议程`/`精彩回顾`/`PPT 下载` | 活动通告或会后宣传 |
| `hard-interview-pr` | 标题命中 `专访`/`对话`/`联合方案发布`/`正式上线`/`荣获`/`优秀案例`/`喜报` 等，且无强工程实操词覆写（注意：获奖喜报类不应被通用“工程”二字豁免） | 访谈或公关喜报 |
| `hard-model-release` | 标题命中 `正式开源`/`重磅开源`/`草稿模型`/`SOTA`/`登顶`/`登上 GitHub Trending` 等，且标题不包含 `实战/实践/部署/推理加速/重构/量化` 等工程词 | 纯模型或开源发布通稿 |
| `hard-explainer` | 标题命中 `一文读懂`/`彻底搞懂`/`带你入门`/`保姆级`/`手把手教你`，且不含 `实践/实战/架构/调优/评测` | 浅层入门科普 |
| `hard-thin-body` | 已有正文但 `coreBody` 长度 `< 450` 字且 `<pre>` 代码块数为 `0` | 极短动态/通知帖 |

### 3.3 第二阶段：三轴正交打分（每轴 `0–100` 分）

为防止“长篇无 AI 的传统文章”或“堆满关键词但全是口号的水文”靠单轴高分混过筛选，三个维度保持严格正交：

#### 轴 A：`aiRelevance`（AI 工程相关性）
- **分级词典**：
  - **Tier-1（强 AI 工程落地概念）**：`Agent`、`智能体`、`Multi-Agent`、`RAG`、`检索增强`、`向量检索`、`向量库`、`Embedding`、`Rerank`、`MCP`、`Tool Calling`、`Prompt`、`上下文工程`、`记忆系统`、`Workflow`、`LangGraph`、`AIOps`、`AI Coding`、`CodeBuddy`、`Qoder`、`vLLM`、`SGLang`、`KVCache`、`Speculative Decoding`、`推理加速`、`模型量化`、`FP8`、`SFT`、`RLHF`、`DPO`、`LoRA`、`Eval`、`护栏`、`幻觉`、`Sandbox`、`AI Gateway`、`RDMA`、`异构计算` 等。
  - **Tier-2（宽泛 AI 词汇）**：`AI`、`人工智能`、`AIGC`、`大模型`、`Transformer`、`GPU`、`CUDA`、`算力`、`知识库`、主流模型家族名等。
- **分区加权**：
  - 标题命中：`min(40, tier1 * 28 + tier2 * 16)`
  - 小标题（H1–H4）命中：`min(25, tier1 * 12 + tier2 * 6)`
  - 导语（`lead` 前 600 字）命中：`min(20, tier1 * 9)`
  - 正文（`coreBody`）命中去重术语数：`min(25, tier1 * 5 + min(8, tier2 * 2))`
- **传统工程防误入上限（Traditional Anchor Cap）**：若标题命中传统非 AI 主题词（如 `Elasticsearch`、`MySQL`、`Kubernetes`、`Android`、`React`、`SRE`、`SSD`、`折屏适配` 等）且**标题与小标题均无任何 Tier-1/Tier-2 AI 核心信号**，将 `aiRelevance` 强制封顶于 `22`，避免正文顺带提一嘴“AI 时代”就混入首页。

#### 轴 B：`engineeringDepth`（工程实操深度）
- **结构密度（最高 42 分）**：
  - 剥离页脚后正文长度：`>= 3500` 字（+18）、`>= 1800` 字（+14）、`>= 900` 字（+9）、`>= 450` 字（+4）
  - 小标题数量：`min(10, headingCount * 2.5)`
  - 代码块密度：`pre >= 3` 或代码 `>= 600` 字（+14）；`pre >= 1` 或代码 `>= 120` 字（+9）
  - 表格（`+4`）、长文配图（`img >= 2` 且 `>= 1200` 字，`+4`）
- **工程机制与生产实操信号（最高 28 分）**：命中「架构/流水线/缓存/隔离/调度/路由实现」「团队/线上/生产环境/灰度/压测/根因排查」「权衡/取舍/踩坑/消融实验」「代码/配置/Schema/SDK/API」四类模式，每类 `+9` 分。
- **量化指标与对比变化（最高 20 分）**：命中带单位的指标数据（`p99/TTFT/TPOT/QPS/显存/延迟/准确率 + 数字 + %/ms/GB/倍`）或 `从 X 降/提升至 Y` 变化表达式，每处 `+6` 分。

#### 轴 C：`fluffPenalty`（水文与营销惩罚）
- 标题党/科普腔（`深度揭秘`/`大爆发`/`终极指南`/`必看` 等）：`+28`
- 夸张空泛宣传词（`遥遥领先`/`颠覆性`/`重新定义`/`赋能千行百业`/`一站式解决`）：当次数 `>= 3` 或每千字密度 `>= 1.5` 时按密度加罚（最高 `+35`）
- 正文核心区出现引流/促销文案：`+30`
- 访谈问答体（`Q:/A:`、`记者:/受访者:` 出现 `>= 4` 段且无代码块）：`+35`
- 多图少字海报流（`img >= 4` 且正文 `< 900` 字且无代码块）：`+30`
- 纯版本发布/安装教程体（`pip install`/`npm install`/`Quick Start`/`Release Notes` 出现 `>= 2` 次，且无量化指标和权衡复盘）：`+25`
- **硬核文章缓冲**：若同时拥有 `pre >= 2` 且量化指标 `>= 2`，允许抵扣 `12` 分轻微修辞惩罚，防止严谨架构文章因偶发“显著提升”类词被误判。

### 3.4 第三阶段：非补偿决策矩阵（Precision-First）

遵循「宁缺毋滥」原则，必须三轴**同时达标**才允许 `keep`，任一维度掉队即降级或剔除：

1. **有完整正文（`ready` 或 `coreBody >= 250` 字）**：
   - 命中任意 Hard Gate → `drop`
   - `aiRelevance < 35` → `drop`（`AI 工程相关性不足`）
   - `fluffPenalty >= 45` → `drop`（`水文/营销宣传惩罚过高`）
   - `engineeringDepth < 35` → `drop`（`工程实操深度不足`）
   - `aiRelevance >= 50 && engineeringDepth >= 50 && fluffPenalty <= 25` → **`keep`**
   - 其余落入过渡区 → **`borderline`**
2. **正文缺失/抓取失败回退（`unavailable` 或过短）**：
   - 命中标题 Hard Gate → `drop`
   - 标题明确命中传统非 AI 主题且无 AI 词 → `drop`
   - 标题同时包含 AI Tier-1 强信号与明确工程实操词且零水文信号 → `keep`
   - 其余一律暂判 **`borderline`**（严格策略下不提前污染线上首页；待后续调度成功补抓正文后自动重评）。

---

## 4. 线上 364 篇真实文章试跑结果与调校发现

在 `2026-12-07` 拉取线上全部 **364 篇**已发布文章及其正文（`363 ready, 1 partial`），完成原型校准后又使用已落盘的正式生产引擎（`static-screen-1`）实跑复验，结果如下：

### 4.1 整体分布（正式生产引擎 `static-screen-1`）

| 结论 | 篇数 | 占比 | 说明 |
| --- | ---: | ---: | --- |
| `keep` | **240** | **65.9%** | 明确具备 AI 工程相关性与实操深度 |
| `borderline` | **34** | **9.3%** | 过渡带条目（`enforce` 模式拦截；随 report 导出供定期抽检） |
| `drop` | **90** | **24.7%** | 明确非 AI 工程、活动通告、纯模型发布、短讯或促销软文 |
| **合计** | **364** | **100%** | — |

### 4.2 分公司留存分布

| 公司 | 总数 | `keep` | `borderline` | `drop` | 留存率 (`keep/total`) |
| --- | ---: | ---: | ---: | ---: | ---: |
| `alibaba` | 150 | 97 | 11 | 42 | 64.7% |
| `tencent` | 37 | 23 | 5 | 9 | 62.2% |
| `baidu` | 29 | 19 | 2 | 8 | 65.5% |
| `vivo` | 26 | 14 | 4 | 8 | 53.8% |
| `bytedance` | 25 | 10 | 6 | 9 | 40.0% |
| `dewu` | 25 | 23 | 0 | 2 | 92.0% |
| `bilibili` | 20 | 15 | 2 | 3 | 75.0% |
| `ant` | 20 | 15 | 1 | 4 | 75.0% |
| `meituan` | 16 | 13 | 1 | 2 | 81.3% |
| `jd` | 16 | 11 | 2 | 3 | 68.8% |

### 4.3 拦截原因分布

| 原因分类 | 篇数 | 典型案例 |
| --- | ---: | --- |
| `drop: AI 工程相关性不足` | 47 | `[vivo] 从堆内存 91% 告警到高可用搜索：商城订单系统 Elasticsearch 重构之路`、`[bytedance] 让 SSD 读懂业务优先级——NeoHint 的设计与实践`、`[tencent] 从直板到折叠屏：腾讯Kuikly如何适配 iPhone Duo？` |
| `hard-thin-body` | 15 | `[alibaba] 阿里云微服务引擎 MSE 及 API 网关 2026 年 9 月产品动态`（22字）、`[tencent] 码住！WorkBuddy压箱底的7个值得装的Skill`（219字无代码） |
| `hard-event` | 10 | `[bytedance] 直播预告｜字节跳动 ByteKMP 技术沙龙`、`[alibaba] ...沙龙·上海站精彩回顾 & PPT 下载` |
| `hard-model-release` | 6 | `[tencent] 最高提速4.2倍！腾讯混元开源新一代草稿模型DFly2`、`[baidu] 百度正式开源 ERNIE 5.5 Flash Preview`、`[meituan] 美团正式发布 LongCat-2.5`、`[tencent] 登上GitHub Trending｜腾讯开源 LoopForge` |
| `drop: 工程实操深度不足` | 7 | `[jd] 双11囤Token火了：京东搜索量暴涨7倍，AI生产力成新刚需`、`[alibaba] 阿里云可观测 2026 年 9 月产品动态` |
| `hard-interview-pr` | 2 | `[alibaba] 概率、插座与 5000 个爱因斯坦：专访阿里云研发副总裁周琦`、`[bytedance] ...Pages Data SDK 正式上线` |
| `hard-award-pr` | 2 | `[alibaba] 阿里云云原生四项 AI 应用工程化实荣获“鼎新杯”优秀案例` |
| `hard-promo` | 1 | `[baidu] Visa持卡人请查收！你的专属Token福利来了！` |

### 4.4 典型抽检样本与发现的调校点

- **准确保留（`keep`）**：
  - `[baidu] 百度智能云 KV Cache 容量扩展之路：G3.5 技术实践与 PreCache 产品化落地` (`ai=100, depth=79, fluff=0`)
  - `[dewu] AI时代的CI/CD：准入准出Agent的工程实现与演进｜得物技术` (`ai=80, depth=68, fluff=0`)
  - `[meituan] 从代码生成到可信交付：美团 AIDE 数据研发 Agent 实践` (`ai=80, depth=66, fluff=0`)
  - `[alibaba] 切换模型会损失缓存，智能路由还省钱吗？` (`ai=83, depth=53, fluff=0`)
  - `[tencent] 50GB工作区秒级可访问，腾讯EROX破解Agent恢复难题` (`ai=92, depth=80, fluff=0`)
- **在试跑中发现、正式实施时须一并修正的 4 个细节**：
  1. **喜报类标题的工程词误豁免**：`[alibaba] 阿里云云原生四项 AI 应用工程化实荣获“鼎新杯”优秀案例` 命中了 `荣获/优秀案例`，但因同时包含“工程”二字被 `ENGINEERING_TITLE_OVERRIDE` 豁免。正式实现中应将 `荣获|喜报|获奖|优秀案例|鼎新杯|首家` 设为不可豁免的 PR 硬门控。
  2. **驼峰拼接 AI 品牌词匹配**：`[alibaba] 经验自进化：...丨AgentLoop 数据飞轮实践（五）` 中 `AgentLoop` 紧连导致英文整词边界未能命中 `Agent`，使得本来硬核的文章只拿到 `ai=42` 落入 `borderline`。正式词典应对 `Agent[A-Z]\w*`（如 `AgentLoop`、`AgentKit`、`AgentCore`）放行前置边界匹配。
  3. **正文尾部更宽的页脚截断**：`[alibaba] 实时上下文：当模型能力趋于充裕...`（`depth=60`）与 `STAROps 与瑶池 Agent 提升跨层诊断精度`（`depth=80`）因正文后半段出现一次产品体验/活动引导，拿到 `fluff=26~30` 而跌入 `borderline`。正式实现应将页脚隔离起点从 `72%` 提前至 `65%` 并在最后连续 3 个段落内检测营销引导块剥离，或仅在导语+核心正文出现**2 次以上**转化词时重罚。
  4. **基准对比标题保护**：`[alibaba] 网关处理时延降低 97.1%：开源 Higress 与阿里云 AI 网关 Serverless 企业版性能对比` 被 `开源 Higress` 误归入 `hard-model-release`；正式正则应要求「开源」仅作动词发布语境（如 `开源新一代|正式开源|重磅开源|开源了`）才触发模型/开源发布门控，避免误伤「开源 A 与 B 性能对比」类评测文。

---

## 5. 直接 `enforce` 发布、GitHub 三层分数留存与离线评测闭环

### 5.1 环境变量与两段式发布流程

新增 `RADAR_STATIC_SCREEN_MODE=off|shadow|enforce`（线上发布工作流默认 `enforce`）：

| 模式 | 导出行为 | 运行记录产物 |
| --- | --- | --- |
| `off` | 不运行或不影响导出（用于全量回归 E2E 测试） | 无 |
| `shadow` | 保留全部原有文章公开展示 | 产出 `work/static-screen-report.json` 与 `work/static-screen-summary.md` 供抽查 |
| `enforce`（线上正式模式） | 仅公开 `人工 cover === "keep"` 或 `静态 decision === "keep"` 的文章；若候选非空但结果为空则中止发布防事故 | 保留全部候选文章的打分报告并同步留存到 GitHub 三层记录 |

在 [publish.yml](../../.github/workflows/publish.yml) 中采用与现有软文测试兼容的两段式构建：
1. 先以 `RADAR_STATIC_SCREEN_MODE=off`、`RADAR_AI_SCREEN_MODE=off` 构建全量目录，运行 `pnpm test:e2e`（保证软文标签等全量 UI 测试稳定通过）。
2. 再以 `RADAR_STATIC_SCREEN_MODE=enforce`（可通过仓库 Variable 覆写）执行 `pnpm build && pnpm check:public` 生成最终线上产物与全量打分报告。

### 5.2 GitHub 三层运行记录留存

为便于定期查看每次采集与发布的筛选结果并持续迭代规则，每次 `Collect and publish` 运行自动将全量打分记录保存至三处：

1. **Actions 页面直观看板（`$GITHUB_STEP_SUMMARY`）**：输出总体/各公司分布、拦截原因统计，以及本次全部 `borderline` 与 `drop` 文章的标题、三轴分（`ai / depth / fluff`）和命中原因。
2. **Actions Artifact（保留 90 天）**：上传 `work/static-screen-report.json` 与 `work/static-screen-summary.md`（artifact 名称 `static-screen-report-<run_id>-<attempt>`），包含全量文章（含 `keep`）的得分、结构指标与逐字证据，可通过 `gh run download` 直接拉取分析。
3. **`data` 分支持久化报告（永久保留 Git 历史）**：在向 `data` 分支提交 `snapshot/` 的同时，将最新全量报告同步保存至 `reports/static-screen.json` 与 `reports/static-screen-summary.md`（独立于 `snapshot/` 目录，不破坏快照 SHA-256 校验）。

### 5.2 人工覆盖协议（`config/overrides.json`）

在 `config/overrides.json` 的 `articles[id]` 中扩展：

```json
{
  "schemaVersion": 1,
  "articles": {
    "24e1d8d9c26ca44c20a8": {
      "staticScreen": "keep",
      "reason": "人工复核：正文含多 Agent 架构与消融实验对比，覆盖保留。"
    }
  },
  "merges": []
}
```

人工覆盖优先于静态规则结论（支持 `"keep"` / `"drop"`），导出阶段统一读取。

### 5.3 离线黄金样本集与回归门禁（`pnpm static:eval`）

为防止后续新增一条词典规则导致历史文章准确率退化，建立纯离线评测基线：

1. 在 `tests/fixtures/static-screen-golden.json` 维护 60–100 条经人工核对的黄金样本（覆盖 `keep`、`drop` 各类细分场景与典型边界样本），存标题、特征摘要与预期标签。
2. 提供 `pnpm static:eval` 命令，输出 `Precision`、`Recall`、`F1` 与误杀/漏杀清单，并在单元测试中加入「黄金样本集 `keep` 精确率 >= 92%、`drop` 召回率 >= 85%」断言。

---

## 6. 已知边界与局限

1. **纯静态引擎无法理解深层语义伪装**：极少数标题正规、篇幅很长且频繁出现 `Agent` / `架构` 等术语，但正文实质为空洞方法论或软性案例包装的文章，在无 LLM 语义判断时可能进入 `borderline` 甚至 `keep`，需通过定期抽检 `/data/static-screen-review.json` 并补充水文短语黑名单持续收敛。
2. **高度隐喻型标题在缺正文时依赖补抓**：如 `我并网了，我变强了？` 这类不写具体技术词的拟人化标题，若正文抓取失败只能暂判 `borderline`，待正文补抓成功后再依据真实内容打分归位。
