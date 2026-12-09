import { load } from "cheerio";
import type { Candidate, Source } from "../../shared/types.js";
import { allowedHost, CrawlError } from "../http.js";

const clean = (value: string, limit: number) =>
  value.replace(/\s+/g, " ").trim().slice(0, limit);

/** Parses YYYY-M-D or YYYY-MM-DD as CST midnight (+08:00) into UTC ISO. */
export function parseCstDate(value: string): string | undefined {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const calendar = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1990 ||
    calendar.getUTCFullYear() !== year ||
    calendar.getUTCMonth() !== month - 1 ||
    calendar.getUTCDate() !== day
  )
    return undefined;
  const utc = +calendar - 8 * 60 * 60 * 1000;
  return utc <= Date.now() + 86400000
    ? new Date(utc).toISOString()
    : undefined;
}

function assertExactUrl(
  raw: string,
  expectedHost: string,
  pathPattern: RegExp,
  allowPageQuery = false,
): URL | undefined {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return undefined;
  }
  if (
    u.protocol !== "https:" ||
    u.hostname !== expectedHost ||
    u.port ||
    u.username ||
    u.password ||
    u.hash ||
    !pathPattern.test(u.pathname)
  )
    return undefined;
  if (!allowPageQuery && u.search) return undefined;
  if (allowPageQuery && u.search) {
    const keys = [...u.searchParams.keys()];
    const page = u.searchParams.get("page") ?? "";
    if (keys.length !== 1 || keys[0] !== "page" || !/^[1-9]\d*$/.test(page))
      return undefined;
  }
  return u;
}

/** Validates Zilliz official blog registry constraints. */
export function validateZillizSource(source: Source) {
  if (
    source.platform !== "zilliz-blog" ||
    source.adapter !== "html" ||
    !source.authorAllowlist?.length ||
    source.authorAllowlist.length !== 1 ||
    source.authorAllowlist[0] !== "zilliz" ||
    source.entryUrl !== source.url ||
    !assertExactUrl(source.url, "zilliz.com.cn", /^\/blog\/?$/)
  )
    throw new CrawlError(
      `Zilliz source must use the reviewed official blog directory: ${source.id}`,
      undefined,
      true,
    );
}

/** Parses Zilliz Next.js __NEXT_DATA__ blog catalog, skipping 404 learn entries. */
export function parseZillizBlog(html: string, source: Source): Candidate[] {
  validateZillizSource(source);
  const $ = load(html);
  let data: { props?: { pageProps?: { blogs?: unknown } } };
  try {
    data = JSON.parse($("#__NEXT_DATA__").text());
  } catch {
    throw new CrawlError("Zilliz Next.js listing payload unavailable");
  }
  const blogs = data?.props?.pageProps?.blogs;
  if (!Array.isArray(blogs))
    throw new CrawlError("Zilliz listing payload missing blogs array");

  const items = new Map<string, Candidate>();
  for (const raw of blogs) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (item.belong !== "blog") continue;
    const slug = String(item.url ?? "").trim();
    const title = clean(String(item.title ?? ""), 600);
    if (!/^[a-zA-Z0-9._-]+$/.test(slug) || !title) continue;
    const url = `https://zilliz.com.cn/blog/${slug}`;
    if (!allowedHost(source, url)) continue;
    const desc = clean(String(item.meta_description ?? ""), 800);
    const publishedAt = parseCstDate(String(item.display_time ?? ""));
    if (!items.has(slug)) {
      items.set(slug, {
        title,
        url,
        externalId: slug,
        author: "Zilliz",
        description: desc && desc !== title ? desc : undefined,
        publishedAt,
        language: "zh-CN",
      });
    }
  }
  if (!items.size)
    throw new CrawlError("Zilliz blog directory has no valid article cards");
  return [...items.values()];
}

/** Validates JuiceFS official blog registry constraints. */
export function validateJuicefsSource(source: Source) {
  if (
    source.platform !== "juicefs-blog" ||
    source.adapter !== "html" ||
    !source.authorAllowlist?.length ||
    source.authorAllowlist.length !== 1 ||
    source.authorAllowlist[0] !== "juicefs" ||
    !assertExactUrl(source.entryUrl, "juicefs.com", /^\/zh-cn\/blog\/?$/) ||
    !assertExactUrl(source.url, "juicefs.com", /^\/zh-cn\/blog\/?$/)
  )
    throw new CrawlError(
      `JuiceFS source must use the reviewed official blog directory: ${source.id}`,
      undefined,
      true,
    );
}

/** Parses JuiceFS Chinese blog listing HTML into verified Candidates. */
export function parseJuicefsBlog(html: string, source: Source): Candidate[] {
  if (
    source.platform !== "juicefs-blog" ||
    source.adapter !== "html" ||
    !source.authorAllowlist?.includes("juicefs") ||
    !assertExactUrl(source.entryUrl, "juicefs.com", /^\/zh-cn\/blog\/?$/) ||
    !assertExactUrl(source.url, "juicefs.com", /^\/zh-cn\/blog\/?$/, true)
  )
    throw new CrawlError(
      `JuiceFS source must use the reviewed official blog directory: ${source.id}`,
      undefined,
      true,
    );

  const $ = load(html);
  const items = new Map<string, Candidate>();
  for (const element of $('a[href^="/zh-cn/blog/"]').toArray()) {
    const anchor = $(element);
    if (anchor.closest("header, nav, footer").length) continue;
    const heading = anchor.find("h2");
    if (!heading.length) continue;

    let parsed: URL;
    try {
      parsed = new URL(anchor.attr("href")!, source.url);
    } catch {
      continue;
    }
    const match = /^\/zh-cn\/blog\/([a-z0-9-]+)\/([a-z0-9._-]+)\/?$/i.exec(
      parsed.pathname,
    );
    if (!match || match[1] === "latest") continue;
    const slug = `${match[1]}/${match[2]}`;
    const url = `https://juicefs.com/zh-cn/blog/${slug}`;
    if (!allowedHost(source, url)) continue;

    const title = clean(heading.first().text(), 600);
    if (!title) continue;

    const container = anchor.parent();
    const tabs = container
      .find(".extra-info .info-tab")
      .toArray()
      .map((tab) => clean($(tab).text(), 120))
      .filter(Boolean);
    const dateTab = tabs.find((tab) => /\d{4}-\d{1,2}-\d{1,2}/.test(tab));
    const dateToken = dateTab?.match(/\d{4}-\d{1,2}-\d{1,2}/)?.[0];
    const authorTab = tabs.find(
      (tab) => tab !== dateTab && !/^\d{4}-\d{1,2}-\d{1,2}$/.test(tab),
    );

    const cloned = container.clone();
    cloned.find("a, h1, h2, h3, .extra-info").remove();
    const rawDesc = clean(
      cloned.find("p").first().text() || cloned.text(),
      800,
    );

    if (!items.has(slug)) {
      items.set(slug, {
        title,
        url,
        externalId: slug,
        author: authorTab || "JuiceFS",
        description: rawDesc && rawDesc !== title ? rawDesc : undefined,
        publishedAt: dateToken ? parseCstDate(dateToken) : undefined,
        language: "zh-CN",
      });
    }
  }
  if (!items.size)
    throw new CrawlError("JuiceFS blog directory has no valid article cards");
  return [...items.values()];
}

/** Resolves the next pagination URL for JuiceFS blog directory. */
export function nextJuicefsPage(
  html: string,
  source: Source,
): string | undefined {
  const current = Number(new URL(source.url).searchParams.get("page") || "1");
  const nextPage = current + 1;
  const $ = load(html);
  for (const element of $('a[href*="page="]').toArray()) {
    try {
      const target = new URL($(element).attr("href")!, source.url);
      if (
        target.origin === "https://juicefs.com" &&
        target.pathname === "/zh-cn/blog" &&
        target.searchParams.get("page") === String(nextPage)
      )
        return `https://juicefs.com/zh-cn/blog?page=${nextPage}`;
    } catch {
      continue;
    }
  }
  return undefined;
}

/** Validates EMQX official blog registry constraints. */
export function validateEmqxSource(source: Source) {
  if (
    source.platform !== "emqx-blog" ||
    source.adapter !== "html" ||
    !source.authorAllowlist?.length ||
    source.authorAllowlist.length !== 1 ||
    source.authorAllowlist[0] !== "emqx" ||
    !assertExactUrl(source.entryUrl, "www.emqx.com", /^\/zh\/blog\/?$/) ||
    !assertExactUrl(source.url, "www.emqx.com", /^\/zh\/blog\/?$/)
  )
    throw new CrawlError(
      `EMQX source must use the reviewed official blog directory: ${source.id}`,
      undefined,
      true,
    );
}

/** Parses EMQX Chinese blog listing HTML into verified Candidates. */
export function parseEmqxBlog(html: string, source: Source): Candidate[] {
  if (
    source.platform !== "emqx-blog" ||
    source.adapter !== "html" ||
    !source.authorAllowlist?.includes("emqx") ||
    !assertExactUrl(source.entryUrl, "www.emqx.com", /^\/zh\/blog\/?$/) ||
    !assertExactUrl(
      source.url,
      "www.emqx.com",
      /^\/zh\/blog(?:\/pages\/[1-9]\d*)?\/?$/,
    )
  )
    throw new CrawlError(
      `EMQX source must use the reviewed official blog directory: ${source.id}`,
      undefined,
      true,
    );

  const $ = load(html);
  const items = new Map<string, Candidate>();
  for (const element of $('a[href^="/zh/blog/"]').toArray()) {
    const anchor = $(element);
    if (anchor.closest("header, nav, footer").length) continue;
    const heading = anchor.find("h2, h3").first();
    if (!heading.length) continue;

    let parsed: URL;
    try {
      parsed = new URL(anchor.attr("href")!, source.url);
    } catch {
      continue;
    }
    const match = /^\/zh\/blog\/([a-zA-Z0-9._-]+)\/?$/.exec(parsed.pathname);
    if (!match || ["category", "pages", "tag"].includes(match[1]!)) continue;
    const slug = match[1]!;
    const url = `https://www.emqx.com/zh/blog/${slug}`;
    if (!allowedHost(source, url)) continue;

    const title = clean(heading.text(), 600);
    if (!title) continue;
    const desc = clean(anchor.find("p").first().text(), 800);

    const metaTokens = anchor
      .find("span, time, div")
      .toArray()
      .map((node) => clean($(node).text(), 120))
      .filter(Boolean);
    const metaHit = metaTokens.find((token) =>
      /\d{4}-\d{1,2}-\d{1,2}/.test(token),
    );
    const metaMatch = metaHit?.match(
      /(\d{4}-\d{1,2}-\d{1,2})(?:\s*·\s*([^\n·]{1,60}))?/,
    );
    const publishedAt = metaMatch?.[1]
      ? parseCstDate(metaMatch[1])
      : undefined;
    const author = clean(metaMatch?.[2] ?? "", 120) || "EMQX Team";

    if (!items.has(slug)) {
      items.set(slug, {
        title,
        url,
        externalId: slug,
        author,
        description: desc && desc !== title ? desc : undefined,
        publishedAt,
        language: "zh-CN",
      });
    }
  }
  if (!items.size)
    throw new CrawlError("EMQX blog directory has no valid article cards");
  return [...items.values()];
}

/** Resolves the next pagination URL for EMQX Chinese blog directory. */
export function nextEmqxPage(html: string, source: Source): string | undefined {
  const currentMatch = /^\/zh\/blog\/pages\/([1-9]\d*)\/?$/.exec(
    new URL(source.url).pathname,
  );
  const current = currentMatch ? Number(currentMatch[1]) : 1;
  const nextPage = current + 1;
  const expectedPath = `/zh/blog/pages/${nextPage}`;
  const $ = load(html);
  for (const element of $(`a[href*="${expectedPath}"]`).toArray()) {
    try {
      const target = new URL($(element).attr("href")!, source.url);
      if (
        target.origin === "https://www.emqx.com" &&
        target.pathname.replace(/\/$/, "") === expectedPath
      )
        return `https://www.emqx.com${expectedPath}`;
    } catch {
      continue;
    }
  }
  return undefined;
}
