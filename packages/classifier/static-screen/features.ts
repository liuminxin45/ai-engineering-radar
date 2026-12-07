import { load } from "cheerio";
import type { ArticleBody } from "../../shared/article-body.js";
import type { Article } from "../../shared/types.js";
import { FOOTER_MARKERS } from "./lexicon.js";

export interface ExtractedZones {
  hasBody: boolean;
  bodyStatus: string;
  title: string;
  description: string;
  headings: string;
  lead: string;
  coreBody: string;
  tail: string;
  textLength: number;
  headingCount: number;
  preCount: number;
  codeChars: number;
  tableCount: number;
  imgCount: number;
  linkCount: number;
}

/** Isolate article regions and strip trailing blog footer boilerplate before scoring. */
export function extractArticleZones(
  article: Pick<Article, "title" | "description">,
  body?: Pick<ArticleBody, "status" | "html">,
): ExtractedZones {
  const title = article.title || "";
  const description = article.description || "";
  if (!body || body.status === "unavailable" || !body.html) {
    return {
      hasBody: false,
      bodyStatus: body?.status ?? "missing",
      title,
      description,
      headings: "",
      lead: "",
      coreBody: "",
      tail: "",
      textLength: 0,
      headingCount: 0,
      preCount: 0,
      codeChars: 0,
      tableCount: 0,
      imgCount: 0,
      linkCount: 0,
    };
  }

  const $ = load(body.html);
  $("script, style, template, noscript").remove();

  const headings = $("h1, h2, h3, h4")
    .map((_, el) => $(el).text().trim())
    .get()
    .join("\n");

  const preNodes = $("pre");
  const preCount = preNodes.length;
  let codeChars = 0;
  preNodes.each((_, el) => {
    codeChars += $(el).text().trim().length;
  });

  const tableCount = $("table").length;
  const imgCount = $("img").length;
  const linkCount = $("a").length;

  const blocks: string[] = [];
  $("p, li, h1, h2, h3, h4, blockquote, pre, td, th").each((_, el) => {
    const text = $(el).text().replace(/\s+/g, " ").trim();
    if (text) blocks.push(text);
  });

  const fullText = blocks.length
    ? blocks.join("\n")
    : $("body").text().replace(/\s+/g, " ").trim();

  const totalLen = fullText.length;
  let cutIndex = totalLen;
  const tailStartSearch = Math.floor(totalLen * 0.65);
  const tailSlice = fullText.slice(tailStartSearch);
  const footerMatch = FOOTER_MARKERS.exec(tailSlice);
  if (footerMatch) {
    cutIndex = tailStartSearch + footerMatch.index;
  }

  const coreBody = fullText.slice(0, cutIndex);
  const tail = fullText.slice(cutIndex);
  const lead = coreBody.slice(0, 600);

  return {
    hasBody: coreBody.length >= 250 || body.status === "ready",
    bodyStatus: body.status,
    title,
    description,
    headings,
    lead,
    coreBody,
    tail,
    textLength: coreBody.length,
    headingCount: $("h2, h3").length,
    preCount,
    codeChars,
    tableCount,
    imgCount,
    linkCount,
  };
}
