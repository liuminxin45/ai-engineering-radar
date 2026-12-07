import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import {
  assessStaticScreen,
  evaluateStaticScreenBatch,
  formatStaticScreenSummaryMarkdown,
  staticScreenMode,
} from "../../packages/classifier/static-screen/index.js";
import { upsert } from "../../packages/crawler/deduplicate.js";
import { exportSite } from "../../packages/publisher/export.js";
import type { Article, Snapshot } from "../../packages/shared/types.js";
import type { ArticleBody } from "../../packages/shared/article-body.js";
import { loadRegistry } from "../../packages/source-registry/index.js";

const registry = await loadRegistry();
const source = registry.sources.find((item) => item.id === "meituan")!;

function makeArticle(
  title: string,
  index: number,
  description?: string,
): Article {
  const articles: Article[] = [];
  upsert(
    articles,
    {
      title,
      description,
      url: new URL(`/static-test-${index}`, source.entryUrl).href,
    },
    source,
    registry,
  );
  return articles[0];
}

it("strips trailing blog footer boilerplate before penalizing promo language", () => {
  const article = makeArticle(
    "AgentKit 生产环境调度与沙箱隔离实践",
    1,
    "长程智能体调度与安全隔离架构落地。",
  );
  const body = `
    <h2>架构与隔离设计</h2>
    <p>我们在生产环境基于异步消息队列和独立沙箱构建了 Agent 执行管线，并在上下文裁剪与缓存命中率之间做了工程权衡。</p>
    <pre><code>const res = await sandbox.exec(task, { timeoutMs: 5000 });</code></pre>
    <h2>压测结果</h2>
    <p>线上灰度验证后，p99 延迟从 420ms 降至 95ms，并发吞吐提升 2.8 倍，任务成功率达到 99.6%。</p>
    <h2>关于我们</h2>
    <p>扫码关注公众号即可免费领取新人专属福利礼包，点击立即注册开通，诚聘英才加入我们！</p>
  `;
  const result = assessStaticScreen(article, { status: "ready", html: body });
  expect(result.decision).toBe("keep");
  expect(result.scores.fluffPenalty).toBe(0);
});

it("blocks award PR titles even when they mention engineering words", () => {
  const result = assessStaticScreen({
    title: "阿里云云原生四项 AI 应用工程化实践荣获“鼎新杯”优秀案例",
    description: "多项应用工程化案例获奖。",
  });
  expect(result.decision).toBe("drop");
  expect(result.gate).toBe("hard-award-pr");
});

it("recognizes camelCase Agent tokens and avoids blocking open-source performance benchmarks", () => {
  const benchmark = assessStaticScreen(
    {
      title:
        "网关处理时延降低 97.1%：开源 Higress 与阿里云 AI 网关 Serverless 企业版性能对比",
      description: "针对大模型流量转发与 Token 限流场景的性能对比测试。",
    },
    {
      status: "ready",
      html: `
        <h2>压测环境与路由重构</h2>
        <p>我们在线上生产环境针对 LLM AI Gateway 场景进行了对比实验，采用无锁环形队列重构流式响应解析。</p>
        <pre><code>wrk -t12 -c400 -d60s https://gateway.example.internal/v1/chat</code></pre>
        <p>实测 p99 处理时延从 42ms 降至 1.2ms，QPS 提升 3.4 倍。</p>
      `,
    },
  );
  expect(benchmark.gate).toBeNull();
  expect(benchmark.decision).toBe("keep");

  const camel = assessStaticScreen(
    {
      title: "经验自进化：消融实验验证真实收益丨AgentLoop 数据飞轮实践",
    },
    {
      status: "ready",
      html: `
        <h2>数据飞轮与检索增强</h2>
        <p>在生产环境长程轨迹中，我们通过 AgentLoop 轨迹挖掘与向量检索重排构建了自动经验资产流水线，并在评测集上完成了多组对照消融实验，重点权衡了索引内存开销与误检经验污染的回退机制。</p>
        <pre><code>select step_id, success_rate, avg_tokens from eval_runs where experiment = 'ablation';</code></pre>
        <h2>实验指标</h2>
        <p>灰度验证显示任务成功率提升 14.6%，Token 消耗减少 21%，p99 检索耗时稳定在 45ms 以内。</p>
      `,
    },
  );
  expect(camel.decision).toBe("keep");
});

it("caps AI relevance on traditional non-AI topics and drops thin articles", () => {
  const traditional = assessStaticScreen(
    {
      title: "商城订单系统 Elasticsearch 堆内存 91% 告警重构之路",
    },
    {
      status: "ready",
      html: `
        <h2>索引重构与分片调优</h2>
        <p>大促期间 JVM 堆内存达到 91%，我们重构了分片路由并采用 search_after 替代深分页。</p>
        <pre><code>GET /orders/_search { "size": 20 }</code></pre>
        <p>堆内存降至 46%，p99 延迟稳定在 28ms。AI 时代基础设施同样关键。</p>
      `,
    },
  );
  expect(traditional.decision).toBe("drop");
  expect(traditional.scores.aiRelevance).toBeLessThanOrEqual(22);

  const thin = assessStaticScreen(
    { title: "AI 产品 9 月功能动态" },
    { status: "ready", html: "<p>本月控制台新增多项配置优化，欢迎体验。</p>" },
  );
  expect(thin.decision).toBe("drop");
  expect(thin.gate).toBe("hard-thin-body");
});

it("falls back safely when article bodies are unavailable", () => {
  const clearAiPractice = assessStaticScreen({
    title: "基于 RAG 与 KV Cache 调优的企业知识库推理加速实战",
  });
  expect(clearAiPractice.decision).toBe("keep");
  expect(clearAiPractice.basis).toBe("title-description");

  const ambiguous = assessStaticScreen({
    title: "我并网了，我变强了？",
  });
  expect(ambiguous.decision).toBe("borderline");

  const traditionalMissing = assessStaticScreen({
    title: "MySQL 与 Redis 缓存一致性排查实录",
  });
  expect(traditionalMissing.decision).toBe("drop");
});

it("achieves high precision and recall on the curated golden benchmark", async () => {
  const golden = JSON.parse(
    await readFile("tests/fixtures/static-screen-golden.json", "utf8"),
  ) as Array<{
    id: string;
    expected: "keep" | "drop";
    title: string;
    description?: string;
    bodyHtml?: string;
  }>;

  let tp = 0;
  let fp = 0;
  let fn = 0;
  for (const sample of golden) {
    const res = assessStaticScreen(
      { title: sample.title, description: sample.description },
      sample.bodyHtml
        ? { status: "ready", html: sample.bodyHtml }
        : undefined,
    );
    const predictedKeep = res.decision === "keep";
    if (sample.expected === "keep" && predictedKeep) tp++;
    if (sample.expected === "drop" && predictedKeep) fp++;
    if (sample.expected === "keep" && !predictedKeep) fn++;
  }
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  expect(precision).toBeGreaterThanOrEqual(0.92);
  expect(recall).toBeGreaterThanOrEqual(0.85);
});

it("exports work reports in shadow/enforce modes, enforces keep-only, and honors manual overrides", async () => {
  const root = await mkdtemp(join(tmpdir(), "radar-static-test-"));
  const keepArticle = makeArticle(
    "企业 Agent 推理服务 KVCache 优化实践",
    10,
  );
  const dropArticle = makeArticle(
    "直播预告｜研发技术沙龙免费报名",
    11,
  );
  const borderlineArticle = makeArticle("探索下一代研发体系思考", 12);

  const bodies: ArticleBody[] = [
    {
      articleId: keepArticle.id,
      status: "ready",
      html: `<h2>架构与调度设计</h2><p>针对长上下文高并发推理显存瓶颈，我们在生产环境基于异步卸载队列与分级缓存实现了 KVCache 多级调度架构，在网络传输带宽与显存命中率之间做了严格工程权衡与回退保护。同时我们实现了前缀路由感知调度与冷热块淘汰策略，避免长尾请求阻塞热节点显存分配，并通过隔离队列保证高优先级在线推理任务稳定运行。</p><pre><code>const cache = new KVCacheTier({ levels: ['hbm', 'dram', 'nvme'], asyncOffload: true, maxPendingMb: 4096 });</code></pre><h2>线上压测结果</h2><p>经过线上灰度与全量压测对比实验，推理吞吐提升 2.4 倍，p99 首字延迟降低 48%，单卡并发上限提升至 3.2 倍，系统稳定性显著提升。</p>`,
      headings: [
        { id: "h1", level: 2, text: "架构与调度设计" },
        { id: "h2", level: 2, text: "线上压测结果" },
      ],
      textLength: 520,
      readingMinutes: 2,
      sourceId: source.id,
      sourceUrl: keepArticle.canonicalUrl,
      engineVersion: "test-1",
      contentHash: "a".repeat(64),
      fetchedAt: new Date().toISOString(),
      checkedAt: new Date().toISOString(),
      warnings: [],
    },
  ];

  const snapshot: Snapshot = {
    manifest: {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      articleCount: 3,
      sourceCount: 0,
      files: {},
    },
    articles: [keepArticle, dropArticle, borderlineArticle],
    states: [],
    bodies,
  };

  const file = (rel: string) => readFile(join(root, rel), "utf8");
  try {
    expect(staticScreenMode(undefined)).toBe("off");
    expect(() => staticScreenMode("invalid")).toThrow();

    vi.stubEnv("RADAR_STATIC_SCREEN_MODE", "shadow");
    await exportSite(snapshot, registry, root, "https://example.org/radar");
    const shadowArticles = await file("apps/web/public/data/articles.json");
    expect(shadowArticles).toContain(keepArticle.id);
    expect(shadowArticles).toContain(dropArticle.id);
    expect(shadowArticles).toContain(borderlineArticle.id);

    const reportJson = JSON.parse(await file("work/static-screen-report.json"));
    expect(reportJson.stats).toMatchObject({
      total: 3,
      keep: 1,
      borderline: 1,
      drop: 1,
    });
    const summaryMd = await file("work/static-screen-summary.md");
    expect(summaryMd).toContain("已拦截文章");
    expect(summaryMd).toContain("边界待复核文章");

    vi.stubEnv("RADAR_STATIC_SCREEN_MODE", "enforce");
    await exportSite(snapshot, registry, root, "https://example.org/radar");
    const enforcedArticles = await file("apps/web/public/data/articles.json");
    expect(enforcedArticles).toContain(keepArticle.id);
    expect(enforcedArticles).not.toContain(dropArticle.id);
    expect(enforcedArticles).not.toContain(borderlineArticle.id);
    expect(enforcedArticles).not.toContain("fluffPenalty");

    // Manual override restores borderline or dropped article cleanly.
    await exportSite(
      snapshot,
      registry,
      root,
      "https://example.org/radar",
      new Map(),
      new Map([[borderlineArticle.id, "keep"]]),
    );
    const overriddenArticles = await file("apps/web/public/data/articles.json");
    expect(overriddenArticles).toContain(borderlineArticle.id);

    const batch = evaluateStaticScreenBatch(
      snapshot.articles,
      bodies,
      new Map([[borderlineArticle.id, "keep"]]),
      "enforce",
    );
    expect(batch.stats.overridden).toBe(1);
    expect(formatStaticScreenSummaryMarkdown(batch)).toContain("人工覆盖 **1**");
  } finally {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  }
});
