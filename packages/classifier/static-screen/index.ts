import type { ArticleBody } from "../../shared/article-body.js";
import type { Article } from "../../shared/types.js";
import { assessStaticScreen } from "./scoring.js";
import {
  STATIC_SCREEN_VERSION,
  type StaticScreenMode,
  type StaticScreenOverride,
  type StaticScreenReport,
  type StaticScreenReportEntry,
} from "./types.js";

export * from "./types.js";
export { extractArticleZones } from "./features.js";
export { assessStaticScreen } from "./scoring.js";

export function staticScreenMode(
  value = process.env.RADAR_STATIC_SCREEN_MODE,
): StaticScreenMode {
  if (!value || value === "off") return "off";
  if (value === "shadow" || value === "enforce") return value;
  throw new Error("RADAR_STATIC_SCREEN_MODE must be off, shadow, or enforce");
}

export function evaluateStaticScreenBatch(
  articles: Article[],
  bodies: Pick<ArticleBody, "articleId" | "status" | "html">[] = [],
  overrides: ReadonlyMap<string, StaticScreenOverride> = new Map(),
  mode: StaticScreenMode = staticScreenMode(),
  generatedAt = new Date().toISOString(),
): StaticScreenReport {
  const bodyById = new Map(bodies.map((b) => [b.articleId, b]));
  const stats = {
    total: articles.length,
    keep: 0,
    borderline: 0,
    drop: 0,
    overridden: 0,
  };
  const byCompany: StaticScreenReport["byCompany"] = {};
  const byReason: Record<string, number> = {};
  const entries: StaticScreenReportEntry[] = [];

  for (const article of articles) {
    const result = assessStaticScreen(article, bodyById.get(article.id));
    const override = overrides.get(article.id);
    const effectiveDecision = override ?? result.decision;
    if (override) stats.overridden++;
    stats[effectiveDecision]++;

    byCompany[article.companyId] ??= {
      total: 0,
      keep: 0,
      borderline: 0,
      drop: 0,
    };
    byCompany[article.companyId].total++;
    byCompany[article.companyId][effectiveDecision]++;

    const reasonKey = override
      ? `manual:${override}`
      : (result.gate ??
        `${effectiveDecision}:${result.reason.split("（")[0]}`);
    byReason[reasonKey] = (byReason[reasonKey] ?? 0) + 1;

    entries.push({
      id: article.id,
      companyId: article.companyId,
      publisherId: article.publisherId,
      title: article.title,
      canonicalUrl: article.canonicalUrl,
      publishedAt: article.publishedAt,
      effectiveDecision,
      ...(override ? { override } : {}),
      result,
    });
  }

  return {
    schemaVersion: 1,
    version: STATIC_SCREEN_VERSION,
    mode,
    generatedAt,
    stats,
    byCompany,
    byReason,
    entries,
  };
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, "／").replace(/\r?\n/g, " ").trim();
}

export function formatStaticScreenSummaryMarkdown(
  report: StaticScreenReport,
): string {
  const { stats, byCompany, byReason, entries } = report;
  const pct = (n: number) =>
    stats.total ? `${((n / stats.total) * 100).toFixed(1)}%` : "0.0%";

  const lines: string[] = [
    `## 纯静态筛选报告（${report.mode} · ${report.version}）`,
    "",
    `总计 **${stats.total}** 篇：\`keep\` **${stats.keep}**（${pct(stats.keep)}） · \`borderline\` **${stats.borderline}**（${pct(stats.borderline)}） · \`drop\` **${stats.drop}**（${pct(stats.drop)}）${stats.overridden ? ` · 人工覆盖 **${stats.overridden}**` : ""}`,
    "",
    "| 公司 | 总数 | keep | borderline | drop | 留存率 |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
    ...Object.entries(byCompany)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([company, row]) => {
        const rate = row.total
          ? `${((row.keep / row.total) * 100).toFixed(1)}%`
          : "0.0%";
        return `| ${company} | ${row.total} | ${row.keep} | ${row.borderline} | ${row.drop} | ${rate} |`;
      }),
    "",
    "### 判定原因分布",
    "",
    "| 分类 / 原因 | 数量 |",
    "| --- | ---: |",
    ...Object.entries(byReason)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => `| ${escapeCell(key)} | ${count} |`),
  ];

  const borderline = entries.filter(
    (entry) => entry.effectiveDecision === "borderline",
  );
  if (borderline.length) {
    lines.push(
      "",
      `### 边界待复核文章（borderline · ${borderline.length} 篇）`,
      "",
      "| 公司 | 标题 | ai / depth / fluff | 原因 |",
      "| --- | --- | --- | --- |",
      ...borderline.map(
        (e) =>
          `| ${e.companyId} | [${escapeCell(e.title)}](${e.canonicalUrl}) | ${e.result.scores.aiRelevance} / ${e.result.scores.engineeringDepth} / ${e.result.scores.fluffPenalty} | ${escapeCell(e.result.reason)} |`,
      ),
    );
  }

  const dropped = entries.filter(
    (entry) => entry.effectiveDecision === "drop",
  );
  if (dropped.length) {
    lines.push(
      "",
      `### 已拦截文章（drop · ${dropped.length} 篇）`,
      "",
      "| 公司 | 标题 | gate / 分数 | 原因 |",
      "| --- | --- | --- | --- |",
      ...dropped.map(
        (e) =>
          `| ${e.companyId} | [${escapeCell(e.title)}](${e.canonicalUrl}) | ${e.result.gate ?? `${e.result.scores.aiRelevance}/${e.result.scores.engineeringDepth}/${e.result.scores.fluffPenalty}`} | ${escapeCell(e.result.reason)} |`,
      ),
    );
  }

  return lines.join("\n") + "\n";
}
