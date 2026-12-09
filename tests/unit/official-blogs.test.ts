import { describe, expect, it } from "vitest";
import { articleParser } from "../../packages/article-parser/index.js";
import {
  nextEmqxPage,
  nextJuicefsPage,
  parseEmqxBlog,
  parseJuicefsBlog,
  parseZillizBlog,
} from "../../packages/crawler/platforms/official-blogs.js";
import { loadRegistry } from "../../packages/source-registry/index.js";

describe("Zilliz, JuiceFS, and EMQX official blog adapters", () => {
  it("registers all three verified sources in the registry", async () => {
    const registry = await loadRegistry();
    for (const id of ["zilliz-blog", "juicefs-blog", "emqx-blog"]) {
      const source = registry.sources.find((s) => s.id === id);
      expect(source).toBeDefined();
      expect(source!.crawl.enabled).toBe(true);
      expect(source!.verification.status).toBe("verified");
    }
  });

  it("parses Zilliz __NEXT_DATA__ blog entries and drops non-blog learn items", async () => {
    const registry = await loadRegistry();
    const source = registry.sources.find((s) => s.id === "zilliz-blog")!;
    const payload = {
      props: {
        pageProps: {
          blogs: [
            {
              id: "blog-812",
              title: "做 Embedding 用 GPU 能快多少",
              url: "gpu-embedding-benchmark-dgx-spark",
              belong: "blog",
              display_time: "2026-12-1",
              meta_description: "GPU 离线入库与在线查询实测",
            },
            {
              id: "learn-1",
              title: "什么是重排器",
              url: "what-are-rerankers",
              belong: "learn",
              display_time: "2024-11-12",
            },
          ],
        },
      },
    };
    const html = `<html><head><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(payload)}</script></head></html>`;
    const items = parseZillizBlog(html, source);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      title: "做 Embedding 用 GPU 能快多少",
      url: "https://zilliz.com.cn/blog/gpu-embedding-benchmark-dgx-spark",
      externalId: "gpu-embedding-benchmark-dgx-spark",
      author: "Zilliz",
      description: "GPU 离线入库与在线查询实测",
      publishedAt: "2026-11-30T16:00:00.000Z",
      language: "zh-CN",
    });
    expect(() =>
      parseZillizBlog(html, {
        ...source,
        url: "https://zilliz.com.cn/learn",
        entryUrl: "https://zilliz.com.cn/learn",
      }),
    ).toThrow();
  });

  it("parses JuiceFS blog cards, skips feed links, and detects pagination", async () => {
    const registry = await loadRegistry();
    const source = registry.sources.find((s) => s.id === "juicefs-blog")!;
    const html = `
      <nav><a href="/zh-cn/blog/latest/feed/">RSS</a></nav>
      <div class="card">
        <a href="/zh-cn/blog/solutions/agent-sandbox-storage-architectures">
          <h2>“短命”沙箱与“长命”数据：规模化 Agent 架构实践</h2>
        </a>
        <div class="extra-info">
          <div class="info-tab"><div>2026-12-03</div></div>
          <div class="info-tab"><div>蔡敏</div></div>
        </div>
        <div>百万级 Agent Sandbox 并发挂载与缓存复用的工程实践。</div>
      </div>
      <div class="pagination"><a href="?page=2">下一页</a></div>
    `;
    const items = parseJuicefsBlog(html, source);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      title: "“短命”沙箱与“长命”数据：规模化 Agent 架构实践",
      url: "https://juicefs.com/zh-cn/blog/solutions/agent-sandbox-storage-architectures",
      externalId: "solutions/agent-sandbox-storage-architectures",
      author: "蔡敏",
      description: "百万级 Agent Sandbox 并发挂载与缓存复用的工程实践。",
      publishedAt: "2026-12-02T16:00:00.000Z",
      language: "zh-CN",
    });
    expect(nextJuicefsPage(html, source)).toBe(
      "https://juicefs.com/zh-cn/blog?page=2",
    );
  });

  it("parses EMQX blog cards, author attribution, and pagination", async () => {
    const registry = await loadRegistry();
    const source = registry.sources.find((s) => s.id === "emqx-blog")!;
    const html = `
      <main>
        <a href="/zh/blog/category/ai"><h2>分类页忽略</h2></a>
        <a href="/zh/blog/device-agent-industrial-equipment-operations">
          <h3>Device Agent 如何重构工业设备运维和管理</h3>
          <p>介绍 EMQ Device Agent 在工业现场的架构与故障处理闭环。</p>
          <span>2026-12-3 · EMQX Team</span>
        </a>
        <a href="/zh/blog/pages/2">2</a>
      </main>
    `;
    const items = parseEmqxBlog(html, source);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      title: "Device Agent 如何重构工业设备运维和管理",
      url: "https://www.emqx.com/zh/blog/device-agent-industrial-equipment-operations",
      externalId: "device-agent-industrial-equipment-operations",
      author: "EMQX Team",
      description: "介绍 EMQ Device Agent 在工业现场的架构与故障处理闭环。",
      publishedAt: "2026-12-02T16:00:00.000Z",
      language: "zh-CN",
    });
    expect(nextEmqxPage(html, source)).toBe(
      "https://www.emqx.com/zh/blog/pages/2",
    );
  });

  it("extracts clean article bodies with site-specific parser rules", () => {
    const cases = [
      {
        url: "https://zilliz.com.cn/blog/gpu-embedding-benchmark-dgx-spark",
        ruleId: "zilliz",
        html: `<html><head><title>Zilliz</title></head><body><main><div class="toc">目录</div><h1>GPU Embedding 实测</h1><div class="blogArticleContainer"><h2>基准测试</h2><p>通过动态组批在 DGX Spark 上显著降低推理延迟。</p></div><footer>版权</footer></main></body></html>`,
      },
      {
        url: "https://juicefs.com/zh-cn/blog/solutions/agent-sandbox-storage-architectures",
        ruleId: "juicefs",
        html: `<html><head><title>JuiceFS</title></head><body><main><h1>沙箱与数据</h1><div class="entry"><h2>架构演进</h2><p>对比 MicroVM、virtio-fs 与 Sidecar 挂载。</p></div></main></body></html>`,
      },
      {
        url: "https://www.emqx.com/zh/blog/device-agent-industrial-equipment-operations",
        ruleId: "emqx",
        html: `<html><head><title>EMQX</title></head><body><article><nav>目录</nav><h2>设备智能体</h2><p>Device Agent 通过统一工具协议打通工业诊断闭环。</p><footer>反馈</footer></article></body></html>`,
      },
    ];
    for (const item of cases) {
      const parsed = articleParser.parse({
        url: item.url,
        content: item.html,
        format: "html",
      });
      expect(parsed.ruleId).toBe(item.ruleId);
      expect(parsed.status).toBe("ready");
      expect(parsed.html).not.toContain("版权");
      expect(parsed.html).not.toContain("反馈");
    }
  });
});
