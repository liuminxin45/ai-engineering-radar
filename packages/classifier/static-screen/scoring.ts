import type { ArticleBody } from "../../shared/article-body.js";
import type { Article } from "../../shared/types.js";
import { extractArticleZones } from "./features.js";
import {
  AI_CAMEL_PATTERN,
  AI_TIER1,
  AI_TIER2,
  APPLIED_MODEL_RELEASE_OVERRIDE,
  AWARD_PR_TITLE,
  ENGINEERING_PRACTICE_CUES,
  ENGINEERING_TITLE_OVERRIDE,
  EVENT_TITLE,
  EXPLAINER_TITLE,
  FLUFF_TITLE_CUES,
  HYPE_WORDS,
  INTERVIEW_PR_TITLE,
  INTERVIEW_QA,
  PROMO_BENEFITS,
  PROMO_CONVERSION,
  PURE_MODEL_RELEASE_TITLE,
  QUANT_METRIC,
  RELEASE_INSTALL_CUES,
  TRADITIONAL_NON_AI_TITLE,
} from "./lexicon.js";
import {
  STATIC_SCREEN_VERSION,
  type StaticScreenDecision,
  type StaticScreenEvidence,
  type StaticScreenResult,
} from "./types.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countTermHits(
  text: string,
  terms: readonly string[],
  includeCamelAgent = false,
): { hits: number; matched: string[] } {
  let hits = 0;
  const matched: string[] = [];
  const matchedLower = new Set<string>();

  for (const term of terms) {
    const isAscii = /^[A-Za-z0-9\s\-./]+$/.test(term);
    const pattern = isAscii
      ? new RegExp(`(?<![A-Za-z0-9])${escapeRegex(term)}(?![A-Za-z0-9])`, "i")
      : new RegExp(escapeRegex(term), "i");
    if (pattern.test(text)) {
      hits++;
      matched.push(term);
      matchedLower.add(term.toLowerCase());
    }
  }

  if (includeCamelAgent) {
    const camelHits = text.match(AI_CAMEL_PATTERN) ?? [];
    for (const token of camelHits) {
      const lower = token.toLowerCase();
      if (!matchedLower.has(lower)) {
        matchedLower.add(lower);
        hits++;
        matched.push(token);
      }
    }
  }

  return { hits, matched };
}

/** Deterministically evaluate AI engineering relevance, engineering depth, and fluff penalty. */
export function assessStaticScreen(
  article: Pick<Article, "title" | "description">,
  body?: Pick<ArticleBody, "status" | "html">,
): StaticScreenResult {
  const z = extractArticleZones(article, body);
  const evidence: StaticScreenEvidence[] = [];
  const addEvidence = (zone: string, text: string) => {
    const clean = text.replace(/\s+/g, " ").trim().slice(0, 140);
    if (clean && evidence.length < 6) evidence.push({ zone, text: clean });
  };

  const metrics = {
    textLength: z.textLength,
    headingCount: z.headingCount,
    preCount: z.preCount,
    codeChars: z.codeChars,
    tableCount: z.tableCount,
    imgCount: z.imgCount,
    bodyStatus: z.bodyStatus,
  };
  const basis: StaticScreenResult["basis"] = z.hasBody
    ? "full-body"
    : "title-description";

  // --- Stage 1: Hard Gates ---
  if (PROMO_BENEFITS.test(z.title) || PROMO_CONVERSION.test(z.title)) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-promo",
      reason: "标题命中福利促销或购买/注册引流",
      basis,
      scores: { aiRelevance: 0, engineeringDepth: 0, fluffPenalty: 100 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (EVENT_TITLE.test(z.title)) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-event",
      reason: "标题为直播预告、沙龙或活动报名通告",
      basis,
      scores: { aiRelevance: 0, engineeringDepth: 0, fluffPenalty: 95 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (AWARD_PR_TITLE.test(z.title)) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-award-pr",
      reason: "标题为获奖喜报或厂商公关宣传",
      basis,
      scores: { aiRelevance: 15, engineeringDepth: 10, fluffPenalty: 90 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (
    INTERVIEW_PR_TITLE.test(z.title) &&
    !ENGINEERING_TITLE_OVERRIDE.test(z.title)
  ) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-interview-pr",
      reason: "标题为专访对话、人物报道或联合方案/产品上线通稿",
      basis,
      scores: { aiRelevance: 10, engineeringDepth: 10, fluffPenalty: 85 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (
    PURE_MODEL_RELEASE_TITLE.test(z.title) &&
    !APPLIED_MODEL_RELEASE_OVERRIDE.test(z.title)
  ) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-model-release",
      reason: "标题为纯模型/开源项目发布或跑分宣传，非 AI 工程落地实践",
      basis,
      scores: { aiRelevance: 30, engineeringDepth: 15, fluffPenalty: 70 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (
    EXPLAINER_TITLE.test(z.title) &&
    !/(?:实践|实战|架构|重构|调优|源码|评测)/.test(z.title)
  ) {
    addEvidence("title", z.title);
    return {
      decision: "drop",
      gate: "hard-explainer",
      reason: "标题为入门科普或概念速览型文章，非工程落地实践",
      basis,
      scores: { aiRelevance: 40, engineeringDepth: 20, fluffPenalty: 65 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  if (z.hasBody && z.textLength < 450 && z.preCount === 0) {
    addEvidence("body", z.coreBody || z.title);
    return {
      decision: "drop",
      gate: "hard-thin-body",
      reason: `正文过短（${z.textLength} 字）且无代码块，缺乏工程实现细节`,
      basis,
      scores: { aiRelevance: 0, engineeringDepth: 10, fluffPenalty: 75 },
      metrics,
      evidence,
      version: STATIC_SCREEN_VERSION,
    };
  }

  // --- Stage 2: 3-Axis Orthogonal Scoring ---
  const t1Title = countTermHits(z.title, AI_TIER1, true);
  const t2Title = countTermHits(z.title, AI_TIER2);
  const t1Head = countTermHits(z.headings, AI_TIER1, true);
  const t2Head = countTermHits(z.headings, AI_TIER2);
  const t1Lead = countTermHits(z.lead, AI_TIER1, true);
  const t1Body = countTermHits(z.coreBody, AI_TIER1, true);
  const t2Body = countTermHits(z.coreBody, AI_TIER2);

  let aiRelevance = 0;
  aiRelevance += Math.min(40, t1Title.hits * 28 + t2Title.hits * 16);
  aiRelevance += Math.min(25, t1Head.hits * 12 + t2Head.hits * 6);
  aiRelevance += Math.min(20, t1Lead.hits * 9);
  aiRelevance += Math.min(
    25,
    t1Body.hits * 5 + Math.min(8, t2Body.hits * 2),
  );

  const hasTradTitle = TRADITIONAL_NON_AI_TITLE.test(z.title);
  if (
    hasTradTitle &&
    t1Title.hits === 0 &&
    t2Title.hits === 0 &&
    t1Head.hits === 0
  ) {
    aiRelevance = Math.min(aiRelevance, 22);
    addEvidence(
      "title",
      `传统工程主题（无标题/小标题 AI 核心信号）：${z.title}`,
    );
  } else if (t1Title.matched.length || t1Body.matched.length) {
    addEvidence(
      "ai",
      `AI 工程信号: ${[...new Set([...t1Title.matched, ...t1Body.matched])].slice(0, 5).join(", ")}`,
    );
  }
  aiRelevance = Math.max(0, Math.min(100, aiRelevance));

  let engineeringDepth = 0;
  const quantMatches = z.coreBody.match(QUANT_METRIC) ?? [];
  if (z.hasBody) {
    if (z.textLength >= 3500) engineeringDepth += 18;
    else if (z.textLength >= 1800) engineeringDepth += 14;
    else if (z.textLength >= 900) engineeringDepth += 9;
    else if (z.textLength >= 450) engineeringDepth += 4;

    engineeringDepth += Math.min(10, z.headingCount * 2.5);
    if (z.preCount >= 3 || z.codeChars >= 600) engineeringDepth += 14;
    else if (z.preCount >= 1 || z.codeChars >= 120) engineeringDepth += 9;
    if (z.tableCount >= 1) engineeringDepth += 4;
    if (z.imgCount >= 2 && z.textLength >= 1200) engineeringDepth += 4;

    let cueHits = 0;
    for (const rule of ENGINEERING_PRACTICE_CUES) {
      const match = rule.exec(z.coreBody);
      if (match) {
        cueHits++;
        addEvidence("depth", match[0]);
      }
    }
    engineeringDepth += Math.min(28, cueHits * 9);
    engineeringDepth += Math.min(20, quantMatches.length * 6);
    if (quantMatches[0]) addEvidence("metric", quantMatches[0]);
  } else {
    if (ENGINEERING_TITLE_OVERRIDE.test(z.title)) engineeringDepth += 45;
    if (/(?:从|由).{0,20}(?:到|至)|架构|实践|实战|重构|调优|评测/.test(z.title)) {
      engineeringDepth += 15;
    }
  }
  engineeringDepth = Math.max(0, Math.min(100, Math.round(engineeringDepth)));

  let fluffPenalty = 0;
  if (FLUFF_TITLE_CUES.test(z.title)) {
    fluffPenalty += 28;
    addEvidence("fluff", `科普/水文标题信号: ${z.title}`);
  }

  const hypeMatches = `${z.title}\n${z.coreBody}`.match(HYPE_WORDS) ?? [];
  const wordK = Math.max(1, z.textLength / 1000);
  const hypePerK = hypeMatches.length / wordK;
  if (hypeMatches.length >= 3 || hypePerK >= 1.5) {
    fluffPenalty += Math.min(
      35,
      Math.round(hypePerK * 14 + hypeMatches.length * 3),
    );
    addEvidence(
      "hype",
      `空泛宣传词(${hypeMatches.length}次): ${hypeMatches.slice(0, 3).join("、")}`,
    );
  }

  const corePromoMatches =
    z.coreBody.match(new RegExp(PROMO_CONVERSION.source, "gi")) ?? [];
  const coreBenefitMatches =
    z.coreBody.match(new RegExp(PROMO_BENEFITS.source, "gi")) ?? [];
  const firstHalfBody = z.coreBody.slice(0, Math.floor(z.coreBody.length * 0.5));
  if (
    corePromoMatches.length + coreBenefitMatches.length >= 2 ||
    PROMO_CONVERSION.test(firstHalfBody) ||
    PROMO_BENEFITS.test(firstHalfBody)
  ) {
    fluffPenalty += 30;
    addEvidence("promo", "正文核心区包含转化引流或优惠促销文案");
  }

  const qaMatches = z.coreBody.match(INTERVIEW_QA) ?? [];
  if (qaMatches.length >= 4 && z.preCount === 0) {
    fluffPenalty += 35;
    addEvidence("interview", `访谈问答体(${qaMatches.length}段)且无代码`);
  }

  if (z.hasBody && z.imgCount >= 4 && z.textLength < 900 && z.preCount === 0) {
    fluffPenalty += 30;
    addEvidence("poster", `多图少字(${z.imgCount}图 / ${z.textLength}字)`);
  }

  const releaseCues = z.coreBody.match(RELEASE_INSTALL_CUES) ?? [];
  if (
    releaseCues.length >= 2 &&
    quantMatches.length === 0 &&
    !/权衡|取舍|踩坑|线上|生产环境|故障|压测/.test(z.coreBody)
  ) {
    fluffPenalty += 25;
    addEvidence(
      "release",
      `偏安装/发布介绍(${releaseCues.slice(0, 2).join(", ")})`,
    );
  }

  if (z.preCount >= 2 && quantMatches.length >= 2) {
    fluffPenalty = Math.max(0, fluffPenalty - 12);
  }
  fluffPenalty = Math.max(0, Math.min(100, Math.round(fluffPenalty)));

  // --- Stage 3: Precision-First Decision Matrix ---
  let decision: StaticScreenDecision = "borderline";
  let reason = "处于边界区间，建议人工或增量复核";

  if (z.hasBody) {
    if (aiRelevance < 35) {
      decision = "drop";
      reason = `AI 工程相关性不足（ai=${aiRelevance} < 35）`;
    } else if (fluffPenalty >= 45) {
      decision = "drop";
      reason = `水文/营销宣传惩罚过高（fluff=${fluffPenalty} >= 45）`;
    } else if (engineeringDepth < 35) {
      decision = "drop";
      reason = `工程实操深度不足（depth=${engineeringDepth} < 35）`;
    } else if (
      aiRelevance >= 50 &&
      engineeringDepth >= 50 &&
      fluffPenalty <= 25
    ) {
      decision = "keep";
      reason = "符合 AI 工程落地实践（高相关 + 有工程深度 + 低水文）";
    }
  } else if (hasTradTitle && t1Title.hits === 0 && t2Title.hits === 0) {
    decision = "drop";
    reason = "缺少正文且标题属于传统非 AI 工程主题";
  } else if (
    t1Title.hits >= 1 &&
    ENGINEERING_TITLE_OVERRIDE.test(z.title) &&
    fluffPenalty === 0
  ) {
    decision = "keep";
    reason = "缺少正文但标题含明确 AI 工程实操信号";
  } else {
    decision = "borderline";
    reason = "缺少正文且标题证据不足，暂待补抓后重评";
  }

  return {
    decision,
    gate: null,
    reason,
    basis,
    scores: { aiRelevance, engineeringDepth, fluffPenalty },
    metrics,
    evidence,
    version: STATIC_SCREEN_VERSION,
  };
}
