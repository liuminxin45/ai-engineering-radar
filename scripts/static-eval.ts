import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  assessStaticScreen,
  evaluateStaticScreenBatch,
} from "../packages/classifier/static-screen/index.js";
import type { Article } from "../packages/shared/types.js";
import type { ArticleBody } from "../packages/shared/article-body.js";

interface GoldenSample {
  id: string;
  expected: "keep" | "drop";
  category: string;
  title: string;
  description?: string;
  bodyHtml?: string;
}

const liveCacheArg = process.argv
  .find((arg) => arg.startsWith("--live-cache="))
  ?.slice(13);

if (liveCacheArg) {
  const raw = JSON.parse(await readFile(resolve(liveCacheArg), "utf8")) as {
    articles: Article[];
    bodies: Record<string, ArticleBody>;
  };
  const report = evaluateStaticScreenBatch(
    raw.articles,
    Object.values(raw.bodies),
    new Map(),
    "enforce",
    new Date().toISOString(),
  );
  console.log("Live corpus stats:", report.stats);
  console.table(report.byCompany);
  console.table(report.byReason);
  process.exit(0);
}

const goldenPath = resolve("tests/fixtures/static-screen-golden.json");
const samples = JSON.parse(
  await readFile(goldenPath, "utf8"),
) as GoldenSample[];

let tp = 0;
let fp = 0;
let fn = 0;
let tn = 0;
const misses: string[] = [];

for (const sample of samples) {
  const result = assessStaticScreen(
    { title: sample.title, description: sample.description },
    sample.bodyHtml
      ? { status: "ready", html: sample.bodyHtml }
      : undefined,
  );
  const predictedKeep = result.decision === "keep";
  const expectedKeep = sample.expected === "keep";

  if (expectedKeep && predictedKeep) tp++;
  else if (!expectedKeep && predictedKeep) {
    fp++;
    misses.push(
      `FP [${sample.id}] (${sample.category}): ${sample.title} -> ${result.decision} (${result.gate ?? `${result.scores.aiRelevance}/${result.scores.engineeringDepth}/${result.scores.fluffPenalty}`})`,
    );
  } else if (expectedKeep && !predictedKeep) {
    fn++;
    misses.push(
      `FN [${sample.id}] (${sample.category}): ${sample.title} -> ${result.decision} (${result.gate ?? `${result.scores.aiRelevance}/${result.scores.engineeringDepth}/${result.scores.fluffPenalty}`}: ${result.reason})`,
    );
  } else tn++;
}

const precision = tp + fp ? tp / (tp + fp) : 0;
const recall = tp + fn ? tp / (tp + fn) : 0;
const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;

console.log(
  `Golden benchmark (${samples.length} samples): TP=${tp} FP=${fp} FN=${fn} TN=${tn}`,
);
console.log(
  `Precision=${(precision * 100).toFixed(1)}% Recall=${(recall * 100).toFixed(1)}% F1=${(f1 * 100).toFixed(1)}%`,
);

if (misses.length) {
  console.log("Misclassified:");
  for (const miss of misses) console.log(" -", miss);
}

if (precision < 0.92 || recall < 0.85) {
  console.error(
    `Benchmark failed threshold: precision=${precision.toFixed(3)} (<0.92) or recall=${recall.toFixed(3)} (<0.85)`,
  );
  process.exitCode = 1;
}
