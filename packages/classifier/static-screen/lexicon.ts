export const PROMO_BENEFITS =
  /(?:专属|限时|限量|新人|新客|持卡人|注册|充值|购买|订阅|领取|免费).{0,16}(?:福利|优惠|折扣|代金券|礼包|赠送|返现)|(?:福利|优惠|代金券|礼包).{0,12}(?:领取|来了|来袭|放送)/i;

export const PROMO_CONVERSION =
  /立即(?:购买|注册|开通|体验|下载)|点击.{0,8}(?:领取|购买|注册|报名)|扫码.{0,8}(?:领取|购买|注册|报名)|限时免费|充值.{0,8}(?:赠|送|返)|首单.{0,8}(?:优惠|折扣|立减)/i;

export const EVENT_TITLE =
  /(?:直播预告|直播间|线上沙龙|技术沙龙|开发者大会|线下活动|开放报名|免费报名|报名(?:中|开启|进行中|通道)|邀你报名|诚邀参与|议程公布|议程发布|议题征集|获奖名单|大赛启动|挑战赛开启|精彩回顾|沙龙.*回顾|PPT\s*下载|回放上线)/i;

export const AWARD_PR_TITLE =
  /(?:荣获|优秀案例|鼎新杯|获奖|喜报|云厂商首家|首家！)/i;

export const INTERVIEW_PR_TITLE =
  /(?:^|\b|[：:|｜\s])(?:专访|对话|人物|圆桌|联合方案发布|战略合作|签约仪式|正式上线|重磅发布|全新上线|年度盘点|生态大会|开发者日)/i;

export const PURE_MODEL_RELEASE_TITLE =
  /(?:开源新一代|正式开源|重磅开源|宣布开源|发布新一代|开源模型|草稿模型|基础模型|基座模型|权重开源|参数规模|SOTA|刷榜|登顶|登上\s*GitHub\s*Trending|(?:正式发布|重磅发布)\s*[A-Za-z0-9\-_.]+(?:\s|$|：|:))/i;

export const EXPLAINER_TITLE =
  /(?:一文读懂|一文看懂|彻底搞懂|带你入门|保姆级|手把手教你)/i;

export const ENGINEERING_TITLE_OVERRIDE =
  /(?:实践|实战|落地|架构|重构|演进|优化|调优|评测|排查|复盘|设计|剖析|部署|观测|治理|引擎|加速|内存|显存|延迟|吞吐|流水线|CI\/CD|Agent|RAG|KV.?Cache|Quantization|vLLM|SGLang)/i;

export const APPLIED_MODEL_RELEASE_OVERRIDE =
  /(?:实战|实践|部署|推理加速|优化|工程|业务|重构|落地|量化|vLLM|SGLang|PreCache)/i;

export const AI_TIER1 = [
  "Agent",
  "智能体",
  "Multi-Agent",
  "RAG",
  "检索增强",
  "向量检索",
  "向量库",
  "混合检索",
  "知识工程",
  "数据飞轮",
  "VectorDB",
  "VikingDB",
  "Milvus",
  "Embedding",
  "Rerank",
  "MCP",
  "Tool Use",
  "Function Calling",
  "Tool Calling",
  "Prompt",
  "提示词",
  "Context Engineering",
  "上下文工程",
  "记忆系统",
  "Memory",
  "Workflow",
  "工作流",
  "LangGraph",
  "Dify",
  "Coze",
  "AgentKit",
  "AgentLoop",
  "AgentCore",
  "AgentTeams",
  "LoopForge",
  "AIOps",
  "AI Coding",
  "Code Agent",
  "Coding Agent",
  "Vibe Coding",
  "CodeBuddy",
  "WorkBuddy",
  "Qoder",
  "Trae",
  "Copilot",
  "Cursor",
  "Claude Code",
  "Codex",
  "vLLM",
  "SGLang",
  "TensorRT-LLM",
  "Ollama",
  "KV Cache",
  "KV-Cache",
  "KVCache",
  "PreCache",
  "推理服务",
  "Speculative Decoding",
  "投机采样",
  "推理加速",
  "推理优化",
  "推理引擎",
  "模型量化",
  "AWQ",
  "GPTQ",
  "FP8",
  "INT4",
  "INT8",
  "SFT",
  "RLHF",
  "DPO",
  "GRPO",
  "LoRA",
  "微调",
  "Fine-tuning",
  "Eval",
  "评测集",
  "LLM-as-a-Judge",
  "Guardrail",
  "护栏",
  "幻觉",
  "Hallucination",
  "Token",
  "大模型",
  "LLM",
  "多模态",
  "VLM",
  "MLLM",
  "具身智能",
  "Computer Use",
  "Browser Use",
  "Sandbox",
  "沙箱",
  "AI 网关",
  "AI Gateway",
  "Model Router",
  "AI 芯片",
  "NPU",
  "GPU 调度",
  "RDMA",
  "异构计算",
];

export const AI_CAMEL_PATTERN = /\bAgent[A-Z][A-Za-z0-9]*/g;

export const AI_TIER2 = [
  "AI",
  "人工智能",
  "AIGC",
  "GenAI",
  "生成式",
  "模型",
  "Transformer",
  "Attention",
  "GPU",
  "CUDA",
  "算力",
  "算法",
  "深度学习",
  "机器学习",
  "神经网络",
  "智能",
  "自动化",
  "知识库",
  "语义检索",
  "混元",
  "通义",
  "豆包",
  "文心",
  "千问",
  "DeepSeek",
  "Qwen",
];

export const TRADITIONAL_NON_AI_TITLE =
  /(?:Elasticsearch|MySQL|PostgreSQL|Redis|Kafka|ClickHouse|Flink|Spark|HBase|Kubernetes|K8s|Docker|Nginx|Linux|Android|iOS|Flutter|KMP|ByteKMP|React|Vue|TypeScript|JavaScript|CSS|HTML|JVM|GC|Netty|gRPC|Protobuf|SSD|NVMe|TCP|HTTP|DNS|CDN|SRE|运维组织|春节保障|流量洪峰|前端页面|商城订单|支付系统|风控系统|推荐系统|广告引擎|折叠屏|iPhone)/i;

export const ENGINEERING_PRACTICE_CUES = [
  /(?:采用|通过|基于|利用|引入|设计了|实现了|搭建了|重构了|构建了).{0,45}(?:架构|流水线|管线|队列|缓存|索引|分片|分块|切分|隔离|沙箱|调度|路由|重试|降级|回退|熔断|并发|异步|批处理|量化|剪枝|蒸馏|检索|重排)/i,
  /(?:我们|团队|线上|生产环境|业务场景|真实场景|灰度|压测|全量|线上故障|排查|根因|定位|核心原理|整体架构|系统设计|关键技术)/i,
  /(?:取舍|权衡|Trade-?off|局限|不足|踩坑|痛点|瓶颈|挑战|对比实验|实验结果|消融|Ablation)/i,
  /(?:代码|配置|示例|脚本|接口|Schema|YAML|JSON|SQL|Python|TypeScript|Go|Rust|C\+\+|SDK|API)/i,
];

export const QUANT_METRIC =
  /(?:(?:p99|p95|p90|QPS|TPS|TTFT|TPOT|吞吐|延迟|时延|耗时|显存|内存|CPU|GPU|准确率|召回率|成功率|提速|提升|降低|减少|压缩|节省).{0,24}?\d+(?:\.\d+)?\s*(?:%|ms|毫秒|秒|s\b|GB|MB|KB|倍|x\b)|(?:从|由)\s*\d+(?:\.\d+)?\s*(?:%|ms|秒|GB|MB|小时).{0,16}?(?:降|缩|增|提|到|至).{0,12}?\d+)/gi;

export const FLUFF_TITLE_CUES =
  /(?:一文读懂|一文看懂|彻底搞懂|带你入门|保姆级|手把手教你|万字长文带你|深度揭秘|揭秘.{0,12}背后|全面解析|全解析|大爆发|颠覆|重塑未来|终极指南|必看|干货满满|收藏|从入门到精通)/i;

export const HYPE_WORDS =
  /(?:行业领先|全球领先|全面领先|遥遥领先|行业第一|重磅|震撼|颠覆性|划时代|革命性|重新定义|赋能千行百业|全面赋能|一站式解决|全栈赋能|极致体验|最强大脑|无缝衔接|降本增效神器)/gi;

export const FOOTER_MARKERS =
  /(?:关于我们|往期推荐|往期精彩|扫码关注|关注公众号|欢迎加入|加入我们|招聘信息|诚聘英才|联系我们|点击阅读原文|声明：本文|转载须知|推荐阅读|延伸阅读)/i;

export const INTERVIEW_QA =
  /(?:^[QＡ问]\s*[:：]|^[A答]\s*[:：]|记者[:：]|主持人[:：]|受访者[:：])/gm;

export const RELEASE_INSTALL_CUES =
  /(?:pip install|npm install|brew install|docker pull|git clone|快速开始|Quick Start|版本发布|Release Notes|下载体验|开源地址|GitHub 仓库|Star 支持)/gi;
