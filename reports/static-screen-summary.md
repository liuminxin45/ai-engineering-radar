## 纯静态筛选报告（enforce · static-screen-1）

总计 **367** 篇：`keep` **243**（66.2%） · `borderline` **34**（9.3%） · `drop` **90**（24.5%）

| 公司 | 总数 | keep | borderline | drop | 留存率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| alibaba | 150 | 97 | 11 | 42 | 64.7% |
| tencent | 39 | 25 | 5 | 9 | 64.1% |
| baidu | 29 | 19 | 2 | 8 | 65.5% |
| bytedance | 26 | 11 | 6 | 9 | 42.3% |
| vivo | 26 | 14 | 4 | 8 | 53.8% |
| dewu | 25 | 23 | 0 | 2 | 92.0% |
| bilibili | 20 | 15 | 2 | 3 | 75.0% |
| ant | 20 | 15 | 1 | 4 | 75.0% |
| meituan | 16 | 13 | 1 | 2 | 81.3% |
| jd | 16 | 11 | 2 | 3 | 68.8% |

### 判定原因分布

| 分类 / 原因 | 数量 |
| --- | ---: |
| keep:符合 AI 工程落地实践 | 243 |
| drop:AI 工程相关性不足 | 47 |
| borderline:处于边界区间，建议人工或增量复核 | 34 |
| hard-thin-body | 15 |
| hard-event | 10 |
| drop:工程实操深度不足 | 7 |
| hard-model-release | 6 |
| hard-interview-pr | 2 |
| hard-award-pr | 2 |
| hard-promo | 1 |

### 边界待复核文章（borderline · 34 篇）

| 公司 | 标题 | ai / depth / fluff | 原因 |
| --- | --- | --- | --- |
| bytedance | [VikingDB：企业知识 Agent 复杂检索实战](https://www.toutiao.com/article/7715055797352350246) | 85 / 40 / 0 | 处于边界区间，建议人工或增量复核 |
| bytedance | [优化器优化优化器：字节 Creative AI 自主研究 Agent 获 Kaggle 金牌](https://www.toutiao.com/article/7714298134829990435) | 76 / 45 / 0 | 处于边界区间，建议人工或增量复核 |
| bytedance | [飞连 × 豆包工作企业 AI 办公安全联合方案发布](https://www.toutiao.com/article/7712458269553459748) | 50 / 40 / 0 | 处于边界区间，建议人工或增量复核 |
| bytedance | [一个向量库，两种检索：VikingDB 关键词检索实践](https://www.toutiao.com/article/7712164480108511778) | 83 / 49 / 0 | 处于边界区间，建议人工或增量复核 |
| tencent | [CubeSandbox v0.8.0 发布：跨机流动再进化，调度可定制，运行可观测](https://news.qq.com/rain/a/20261123A0C77L00) | 36 / 70 / 0 | 处于边界区间，建议人工或增量复核 |
| tencent | [我并网了，我变强了？](https://news.qq.com/rain/a/20261120A0CGCO00) | 39 / 50 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [告别手动补索引：SLS 支持索引自动发现，让数据开箱即用、自由分析](https://developer.aliyun.com/article/1782210) | 40 / 68 / 0 | 处于边界区间，建议人工或增量复核 |
| bytedance | [每两家头部手机厂商就有一家选它：火山引擎如何成为 AI 手机助手的"隐形底座"？](https://www.toutiao.com/article/7704665376298107392) | 61 / 45 / 0 | 处于边界区间，建议人工或增量复核 |
| vivo | [记忆不是存历史，而是治理未来行动｜KDC 系列 04](https://blog.csdn.net/vivo_tech/article/details/168752131) | 40 / 73 / 0 | 处于边界区间，建议人工或增量复核 |
| tencent | [从0到1打造AI电影！基于WorkRally的创作实践](https://news.qq.com/rain/a/20261020A0BVMG00) | 49 / 63 / 0 | 处于边界区间，建议人工或增量复核 |
| jd | [ScoAI：面向供应链的运筹原生决策智能](https://www.cnblogs.com/Jcloud/p/23367542) | 38 / 59 / 0 | 处于边界区间，建议人工或增量复核 |
| tencent | [从 BERT、GPT 到 Jev：一文看懂大模型架构的演进与分化](https://news.qq.com/rain/a/20261019A0AZ0Y00) | 86 / 77 / 28 | 处于边界区间，建议人工或增量复核 |
| bytedance | [基于火山引擎 Managed Agents 搭建你的第一个主动式个人 Agent](https://www.toutiao.com/article/7696857508157899307) | 62 / 49 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [一本 Agent 白皮书，值得连续写两年么？](https://developer.aliyun.com/article/1764753) | 73 / 36 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [剧透丨AI 原生研发组织的探索和实践](https://developer.aliyun.com/article/1764752) | 53 / 46 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [玩家说“充值没到账”，日志只回了一句 BAG_FULL](https://developer.aliyun.com/article/1764747) | 43 / 66 / 30 | 处于边界区间，建议人工或增量复核 |
| tencent | [10个技巧，让你的Workbuddy比别人好用！](https://news.qq.com/rain/a/20260909A0CS6700) | 95 / 41 / 35 | 处于边界区间，建议人工或增量复核 |
| alibaba | [实时上下文：当模型能力趋于充裕，AI 生产化的瓶颈正移向实时数据链路](https://developer.aliyun.com/article/1761350) | 99 / 60 / 26 | 处于边界区间，建议人工或增量复核 |
| alibaba | [从业务告警追到数据库根因：STAROps 与瑶池 Agent 提升跨层诊断精度](https://developer.aliyun.com/article/1761357) | 78 / 80 / 30 | 处于边界区间，建议人工或增量复核 |
| baidu | [百度开放天池超节点参考架构：从少数厂商专属，到行业普遍可用](https://blog.csdn.net/2301_82040283/article/details/164339137) | 43 / 56 / 0 | 处于边界区间，建议人工或增量复核 |
| jd | [SKill测评：谁才是真正的Skill之王？](https://www.cnblogs.com/Jcloud/p/22679409) | 45 / 55 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [迈向生产级 AgenticOps：STAROps 如何构建可泛化的根因定位能力](https://developer.aliyun.com/article/1758148) | 43 / 90 / 0 | 处于边界区间，建议人工或增量复核 |
| baidu | [RLinf 精度对齐 + 百度百舸全链路优化：OpenPI PyTorch 训练吞吐提升 2.37 倍](https://blog.csdn.net/2301_82040283/article/details/163946123) | 49 / 84 / 0 | 处于边界区间，建议人工或增量复核 |
| bilibili | [IndexTTS 2.5 让声音跨越语言](https://blog.csdn.net/bilibili_TC/article/details/163824713) | 43 / 62 / 0 | 处于边界区间，建议人工或增量复核 |
| vivo | [MagicBokeh：单步统一生成式框架实现真实感长焦虚化渲染 ／ CVPR 2026 Oral](https://blog.csdn.net/vivo_tech/article/details/163720779) | 47 / 60 / 0 | 处于边界区间，建议人工或增量复核 |
| vivo | [从一键检测到 AI 修复：我们如何把无障碍检查做进研发流程](https://blog.csdn.net/vivo_tech/article/details/163719331) | 49 / 59 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [一张告警卡片到一键 RCA：塔斯汀万店连锁的智能运维闭环实践](https://developer.aliyun.com/article/1755525) | 48 / 56 / 0 | 处于边界区间，建议人工或增量复核 |
| meituan | [KDD&apos;26美团学术论文精选及KDD Cup&apos;26 DataAgents赛道冠军思路解读](https://tech.meituan.com/2026/08/13/KDD-2026-meituan-papers.html) | 43 / 60 / 0 | 处于边界区间，建议人工或增量复核 |
| vivo | [扩散模型自引导新范式 SSG：直接交换Token就能变强！ ／ CVPR 2026 Oral](https://blog.csdn.net/vivo_tech/article/details/163531909) | 74 / 37 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [免费送 10 张三天通票！邀你共赴 ApacheCon 2026](https://developer.aliyun.com/article/1753207) | 41 / 56 / 0 | 处于边界区间，建议人工或增量复核 |
| alibaba | [STAROps RUM 智能巡检实践：把体验退化提前看清楚](https://developer.aliyun.com/article/1750833) | 40 / 59 / 30 | 处于边界区间，建议人工或增量复核 |
| alibaba | [AgentScope 2.0 生产可用，企业级 Harness 底座全解析！](https://developer.aliyun.com/article/1749475) | 98 / 59 / 28 | 处于边界区间，建议人工或增量复核 |
| bilibili | [GPU隔离技术的分析与改进](https://blog.csdn.net/bilibili_TC/article/details/160596994) | 35 / 66 / 0 | 处于边界区间，建议人工或增量复核 |
| ant | [Deepinsight x ChatBI：个人Agent助手养成计划](https://blog.csdn.net/DB_GPT/article/details/155600888) | 70 / 46 / 0 | 处于边界区间，建议人工或增量复核 |

### 已拦截文章（drop · 90 篇）

| 公司 | 标题 | gate / 分数 | 原因 |
| --- | --- | --- | --- |
| tencent | [最高提速4.2倍！腾讯混元开源新一代草稿模型DFly2](https://news.qq.com/rain/a/20261204A0C0IR00) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| vivo | [从堆内存 91% 告警到高可用搜索：商城订单系统 Elasticsearch 重构之路](https://blog.csdn.net/vivo_tech/article/details/171799948) | 6/86/0 | AI 工程相关性不足（ai=6 < 35） |
| bytedance | [直播预告｜字节跳动 ByteKMP 技术沙龙：从基建优化到业务落地](https://www.toutiao.com/article/7712813768966668810) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| bytedance | [让 SSD 读懂业务优先级——NeoHint 的设计与实践](https://www.toutiao.com/article/7712798327888216576) | 16/70/0 | AI 工程相关性不足（ai=16 < 35） |
| alibaba | [概率、插座与 5000 个爱因斯坦：专访阿里云研发副总裁周琦](https://developer.aliyun.com/article/1790927) | hard-interview-pr | 标题为专访对话、人物报道或联合方案/产品上线通稿 |
| alibaba | [排查提效 50%：淘大集新核心系统的观测护航之路](https://developer.aliyun.com/article/1790928) | 23/74/0 | AI 工程相关性不足（ai=23 < 35） |
| vivo | [春节流量洪峰下的运维组织战：SRE 团队的春节保障实录](https://blog.csdn.net/vivo_tech/article/details/171418054) | 14/75/0 | AI 工程相关性不足（ai=14 < 35） |
| bytedance | [不用自建后端，前端页面也能接入云端数据了：Pages Data SDK 正式上线](https://www.toutiao.com/article/7712164445190947370) | hard-interview-pr | 标题为专访对话、人物报道或联合方案/产品上线通稿 |
| alibaba | [让 Agent 成为企业生产力丨Alibaba Cloud AgentCore 企业智能体构建与治理沙龙·上海站精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1790248) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [阿里云云原生四项 AI 应用工程化实荣获“鼎新杯”优秀案例](https://developer.aliyun.com/article/1790257) | hard-award-pr | 标题为获奖喜报或厂商公关宣传 |
| baidu | [云厂商首家！百度百舸第一时间适配具身智能评测平台 Mind2Act World](https://blog.csdn.net/2301_82040283/article/details/171374039) | hard-award-pr | 标题为获奖喜报或厂商公关宣传 |
| baidu | [百度正式开源 ERNIE 5.5 Flash Preview，同步完成昆仑芯 Day0 适配](https://blog.csdn.net/2301_82040283/article/details/171312391) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| alibaba | [阿里云微服务引擎 MSE 及 API 网关 2026 年 9 月产品动态](https://developer.aliyun.com/article/1785229) | hard-thin-body | 正文过短（22 字）且无代码块，缺乏工程实现细节 |
| bytedance | [让算力说同一种管理语言：共建 XPU 带外管理标准](https://www.toutiao.com/article/7709087489671168522) | 29/32/0 | AI 工程相关性不足（ai=29 < 35） |
| tencent | [登上GitHub Trending｜腾讯开源 LoopForge](https://news.qq.com/rain/a/20261117A0AQ0O00) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| tencent | [码住！WorkBuddy压箱底的7个值得装的Skill](https://news.qq.com/rain/a/20261112A0BJFM00) | hard-thin-body | 正文过短（219 字）且无代码块，缺乏工程实现细节 |
| alibaba | [STAROps 前端排障实战：从 React 报错到源码定位与修复验证](https://developer.aliyun.com/article/1782814) | 2/69/0 | AI 工程相关性不足（ai=2 < 35） |
| jd | [双11囤Token火了：京东搜索量暴涨7倍，AI生产力成新刚需](https://www.cnblogs.com/Jcloud/p/23632506) | 85/28/30 | 工程实操深度不足（depth=28 < 35） |
| alibaba | [阿里云可观测 2026 年 9 月产品动态](https://developer.aliyun.com/article/1782259) | 39/18/0 | 工程实操深度不足（depth=18 < 35） |
| meituan | [美团 LongCat-2.5 正式开源：从看见，到抵达](https://tech.meituan.com/2026/11/10/Meituan-LongCat-2.5-Open-Source.html) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| baidu | [上海交大 × 百度百舸开源 WAVE-0：无需大规模视频预训练，257M 潜空间世界模型让 π₀.₅ 真机平均成功率接近翻倍](https://blog.csdn.net/2301_82040283/article/details/170046037) | 30/79/0 | AI 工程相关性不足（ai=30 < 35） |
| tencent | [腾讯混元发布 Hy4，首次成为最强开源模型之一](https://news.qq.com/rain/a/20261104A07HBZ00) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| tencent | [从直板到折叠屏：腾讯Kuikly如何适配 iPhone Duo？](https://news.qq.com/rain/a/20261102A0AY0M00) | 0/73/0 | AI 工程相关性不足（ai=0 < 35） |
| meituan | [美团正式发布 LongCat-2.5：面向智能体任务的原生多模态模型](https://tech.meituan.com/2026/11/02/Meituan-LongCat-2.5.html) | hard-model-release | 标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践 |
| baidu | [Visa持卡人请查收！你的专属Token福利来了！](https://blog.csdn.net/2301_82040283/article/details/169465827) | hard-promo | 标题命中福利促销或购买/注册引流 |
| alibaba | [云效工作项智能优化：先澄清，再开工](https://developer.aliyun.com/article/1776498) | 25/46/0 | AI 工程相关性不足（ai=25 < 35） |
| bytedance | [一份旅行手册，豆包做完，IGA Pages 一句话就分享出去](https://www.toutiao.com/article/7701418154530849306) | 30/54/0 | AI 工程相关性不足（ai=30 < 35） |
| bytedance | [豆包工作进入企业，安全如何跟上每一步？](https://www.toutiao.com/article/7701309979239727626) | 41/31/0 | 工程实操深度不足（depth=31 < 35） |
| alibaba | [从“治已病”到“治未病”：浩瀚能源与阿里云共建充电补能异地双活高可用体系实践](https://developer.aliyun.com/article/1775335) | 10/60/0 | AI 工程相关性不足（ai=10 < 35） |
| bytedance | [OpenViking 网关：让任意客户端用上 Agentic 记忆](https://www.toutiao.com/article/7699933978874184242) | 25/45/0 | AI 工程相关性不足（ai=25 < 35） |
| tencent | [腾讯员工下班后都在玩这么刺激的？？？](https://news.qq.com/rain/a/20261023A0BDI100) | 11/49/0 | AI 工程相关性不足（ai=11 < 35） |
| alibaba | [云效智能评审：让团队规则持续生效](https://developer.aliyun.com/article/1774221) | 20/58/0 | AI 工程相关性不足（ai=20 < 35） |
| vivo | [域名埋点零侵入实时校验实践：基于代理转发与规则驱动的工具设计](https://blog.csdn.net/vivo_tech/article/details/168746978) | 17/74/0 | AI 工程相关性不足（ai=17 < 35） |
| bytedance | [720P 直升 8K，解密 2026 抖音美好奇妙夜巨幕超分黑科技](https://www.toutiao.com/article/7698774232104305188) | 8/24/0 | AI 工程相关性不足（ai=8 < 35） |
| baidu | [百万小时具身数据，先过数据管线这一关：百度百舸 Egocentric 视频相机轨迹恢复加速实践](https://blog.csdn.net/2301_82040283/article/details/168028257) | 19/80/0 | AI 工程相关性不足（ai=19 < 35） |
| bytedance | [豆包手机、AI音乐、3D数字人......这些技术博士在字节都做了什么？](https://www.toutiao.com/article/7696517105679729192) | hard-thin-body | 正文过短（275 字）且无代码块，缺乏工程实现细节 |
| dewu | [发一张图，它居然"跃"出屏幕了？一文读懂得物 3D 空间图片技术实践](https://developer.cloud.tencent.com/article/2756439) | 20/81/28 | AI 工程相关性不足（ai=20 < 35） |
| baidu | [百度沧海·存储：新一代技术架构体系设计与实践](https://blog.csdn.net/2301_82040283/article/details/166787790) | 4/60/0 | AI 工程相关性不足（ai=4 < 35） |
| tencent | [好看的2026中秋红包封面来抢！！](https://news.qq.com/rain/a/20260924A0CGM800) | hard-thin-body | 正文过短（113 字）且无代码块，缺乏工程实现细节 |
| vivo | [ART：妆容迁移框架，重新定义高保真妆容迁移 ／ ECCV 2026](https://blog.csdn.net/vivo_tech/article/details/166595874) | 25/59/0 | AI 工程相关性不足（ai=25 < 35） |
| baidu | [如何把 HPN 多平面的带宽，真正转化为 AI 任务的通信效率？](https://blog.csdn.net/2301_82040283/article/details/166340799) | 29/79/0 | AI 工程相关性不足（ai=29 < 35） |
| alibaba | [云栖剧透丨四场论坛，看清智能体走进生产的关键路径](https://developer.aliyun.com/article/1764749) | hard-thin-body | 正文过短（0 字）且无代码块，缺乏工程实现细节 |
| baidu | [《百度天池超节点系统架构设计规范》正式开放下载](https://blog.csdn.net/2301_82040283/article/details/165852941) | 22/64/0 | AI 工程相关性不足（ai=22 < 35） |
| tencent | [看完我的AGENTS.md，你将看到我和不说人话且over-engineering的模型搏斗的这一生](https://news.qq.com/rain/a/20260916A0BUHJ00) | 25/40/0 | AI 工程相关性不足（ai=25 < 35） |
| tencent | [iPhone Duo来了，腾讯 Kuikly 助 App 从容适配](https://news.qq.com/rain/a/20260910A060HQ00) | 4/50/0 | AI 工程相关性不足（ai=4 < 35） |
| vivo | [SmartPhotoCrafter: 先思考后修图，统一理解-生成的图像优化新范式](https://blog.csdn.net/vivo_tech/article/details/164818128) | 24/60/0 | AI 工程相关性不足（ai=24 < 35） |
| vivo | [软件不是从数据开始，而是从现实开始 ／ KDC 系列 01](https://blog.csdn.net/vivo_tech/article/details/164814736) | 25/74/0 | AI 工程相关性不足（ai=25 < 35） |
| alibaba | [百万用户，一人一 Topic：百炼资产中心用 RocketMQ LiteTopic 实现隔离与限流](https://developer.aliyun.com/article/1761936) | 9/55/0 | AI 工程相关性不足（ai=9 < 35） |
| alibaba | [论坛剧透丨当企业有 1000 个智能体后怎么跑怎么管？](https://developer.aliyun.com/article/1761911) | 100/23/0 | 工程实操深度不足（depth=23 < 35） |
| alibaba | [Agent 观测与优化三城巡演丨第二站深圳精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1761359) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [阿里云可观测 2026 年 8 月产品动态](https://developer.aliyun.com/article/1761367) | hard-thin-body | 正文过短（424 字）且无代码块，缺乏工程实现细节 |
| alibaba | [从查账单到运营云成本：STAROps 如何把 FinOps 跑成一条闭环](https://developer.aliyun.com/article/1761369) | 7/70/0 | AI 工程相关性不足（ai=7 < 35） |
| alibaba | [阿里云微服务引擎 MSE 及 API 网关 2026 年 8 月产品动态](https://developer.aliyun.com/article/1761346) | hard-thin-body | 正文过短（22 字）且无代码块，缺乏工程实现细节 |
| alibaba | [Ingress NGINX 再爆多项高危漏洞，10 分钟迁移到阿里云 API 网关](https://developer.aliyun.com/article/1761353) | 0/65/0 | AI 工程相关性不足（ai=0 < 35） |
| alibaba | [阿里云亮相开源 AI 三大顶会！我们上海见](https://developer.aliyun.com/article/1761387) | hard-thin-body | 正文过短（344 字）且无代码块，缺乏工程实现细节 |
| vivo | [四年、十次告警、数十个技术决策：一个海外电商平台的高并发治理实录](https://blog.csdn.net/vivo_tech/article/details/164329320) | 5/93/0 | AI 工程相关性不足（ai=5 < 35） |
| alibaba | [来聊聊，怎么让 AI Agent 用实时数据做决策](https://developer.aliyun.com/article/1760411) | hard-thin-body | 正文过短（438 字）且无代码块，缺乏工程实现细节 |
| alibaba | [智能体构建与进化——Agent 开源开发者沙龙·上海站精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1760418) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [存算分离不只是弹性：一份 Kafka 数据如何同时服务当下与未来](https://developer.aliyun.com/article/1760416) | 4/59/0 | AI 工程相关性不足（ai=4 < 35） |
| jd | [上游给空、下游拿到 -1，我把故障一直追到了 commons-beanutils 的构造函数](https://www.cnblogs.com/Jcloud/p/22722919) | 27/78/0 | AI 工程相关性不足（ai=27 < 35） |
| vivo | [VINS-120K: 基于大规模4K数据集的超高清图像编辑 ／ CVPR 2026](https://blog.csdn.net/vivo_tech/article/details/164114672) | 31/55/0 | AI 工程相关性不足（ai=31 < 35） |
| alibaba | [重新思考 Apache RocketMQ 云上高可用：基于协议级 Fencing 的秒级接管实践](https://developer.aliyun.com/article/1758161) | 9/64/0 | AI 工程相关性不足（ai=9 < 35） |
| alibaba | [Agent 评估与优化三城巡演丨北京站精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1758180) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [快上车，Agent 评估和优化开发者沙龙三城联动](https://developer.aliyun.com/article/1758143) | hard-thin-body | 正文过短（232 字）且无代码块，缺乏工程实现细节 |
| alibaba | [还在给 AI “喂冷饭”？8.28 上海沙龙：带你跨越 AI 实时上下文鸿沟](https://developer.aliyun.com/article/1758157) | 42/32/0 | 工程实操深度不足（depth=32 < 35） |
| alibaba | [阿里云联合 Datadog，补齐 Go 可观测性最后短板](https://developer.aliyun.com/article/1756570) | 16/64/0 | AI 工程相关性不足（ai=16 < 35） |
| alibaba | [智能体构建与进化——Agent 开源开发者沙龙·广州站精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1756568) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [8.28 上海见丨AI 实时数据沙龙报名中](https://developer.aliyun.com/article/1756571) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [Flutter RUM 监控实践：还原 AI 应用一次等待的完整现场](https://developer.aliyun.com/article/1755391) | 30/74/0 | AI 工程相关性不足（ai=30 < 35） |
| alibaba | [0 元领 RocketMQ for AI 极客时间公开课，照着搭百炼、Qoder 同款异步通信架构](https://developer.aliyun.com/article/1755378) | hard-thin-body | 正文过短（13 字）且无代码块，缺乏工程实现细节 |
| alibaba | [AI 创新实践论坛·上海站精彩回顾 & PPT 下载](https://developer.aliyun.com/article/1755281) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| alibaba | [多个AI Agent工程化岗位开放！阿里云云原生2027应届生热招中](https://developer.aliyun.com/article/1755286) | hard-thin-body | 正文过短（0 字）且无代码块，缺乏工程实现细节 |
| alibaba | [阿里云微服务引擎 MSE 及 API 网关 2026 年 7 月产品动态](https://developer.aliyun.com/article/1755283) | hard-thin-body | 正文过短（22 字）且无代码块，缺乏工程实现细节 |
| alibaba | [从“自己造轮子”到“OpenAPI 嵌进来”：精臣全栈上云后的智能运维底座之选](https://developer.aliyun.com/article/1755280) | 26/55/0 | AI 工程相关性不足（ai=26 < 35） |
| alibaba | [凌晨告警不再慌！SysOM 巡检 Skill 一键锁定根因](https://developer.aliyun.com/article/1753136) | 34/75/0 | AI 工程相关性不足（ai=34 < 35） |
| alibaba | [RocketMQ 高可用创新论文入选 ACM FSE：无需复制业务数据，实现有状态服务秒级接管](https://developer.aliyun.com/article/1753193) | 9/55/0 | AI 工程相关性不足（ai=9 < 35） |
| alibaba | [国内首批，阿里云 STAROps 通过《智能原生软件工程》系列标准认证](https://developer.aliyun.com/article/1753195) | hard-thin-body | 正文过短（381 字）且无代码块，缺乏工程实现细节 |
| alibaba | [亚太唯一！阿里云跻身 Gartner 可观测魔力象限“挑战者”象限](https://developer.aliyun.com/article/1751531) | 34/40/0 | AI 工程相关性不足（ai=34 < 35） |
| alibaba | [Higress 推出 Serverless 企业版，对比开源成本降低 90%，认证性能提升 30 倍](https://developer.aliyun.com/article/1751516) | 21/83/0 | AI 工程相关性不足（ai=21 < 35） |
| alibaba | [阿里云 AgentTeams 7月第二周产品动态](https://developer.aliyun.com/article/1750826) | hard-thin-body | 正文过短（0 字）且无代码块，缺乏工程实现细节 |
| alibaba | [WAIC 2026 阿里云主题论坛倒计时！](https://developer.aliyun.com/article/1748659) | 55/27/0 | 工程实操深度不足（depth=27 < 35） |
| dewu | [得物 OceanBase 落地实践](https://developer.cloud.tencent.com/article/2705644) | 25/80/0 | AI 工程相关性不足（ai=25 < 35） |
| bilibili | [使用Compose Navigation3进行屏幕适配](https://blog.csdn.net/bilibili_TC/article/details/159769265) | 0/69/0 | AI 工程相关性不足（ai=0 < 35） |
| bilibili | [从“截图大法”到真实交互：B站专栏视频卡的技术革命](https://blog.csdn.net/bilibili_TC/article/details/158929047) | 10/92/0 | AI 工程相关性不足（ai=10 < 35） |
| ant | [DB-GPT 0.7.5 版本更新：基于 Falcon 评测集的Text2SQL评测体系全面升级，支持LLM/Agent两种评测模式和多环境评测](https://blog.csdn.net/DB_GPT/article/details/158068105) | 100/32/0 | 工程实操深度不足（depth=32 < 35） |
| bilibili | [2025年哔哩哔哩技术精选技术干货](https://blog.csdn.net/bilibili_TC/article/details/156462674) | 25/58/0 | AI 工程相关性不足（ai=25 < 35） |
| ant | [官宣：Ray 正式加入 PyTorch 基金会](https://blog.csdn.net/DB_GPT/article/details/154191879) | 27/46/0 | AI 工程相关性不足（ai=27 < 35） |
| ant | [Ray Forward 2025 定档 12 月 20 日北京！议题征集通道已开放](https://blog.csdn.net/DB_GPT/article/details/154189495) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| ant | [活动速递｜VeloxCon China 将于12月13日在北京举办，议题征集已开放！](https://blog.csdn.net/DB_GPT/article/details/154125614) | hard-event | 标题为直播预告、沙龙或活动报名通告 |
| jd | [DDD落地实践-架构师眼中的餐厅 ／ 京东云技术团队](https://www.cnblogs.com/Jcloud/p/17942507) | 9/59/0 | AI 工程相关性不足（ai=9 < 35） |
