import { notFound } from "next/navigation";
import { site, companyName } from "../../../lib";
import { LocalTime } from "../../../components/local-time";
import { loadArticleBody } from "../../../article-body";
import { ArticleReading } from "../../../components/article-reading";
import { ReaderActions } from "../../../components/reader-actions";
import { ExternalLinkIcon } from "../../../components/icons";
import "./reader.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return site.articles.length
    ? site.articles.map((a) => ({ id: a.id }))
    : [{ id: "unavailable" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const a = site.articles.find((a) => a.id === id);
  return {
    title: a?.title ?? "文章未找到",
    description: a?.description,
    alternates: { canonical: a?.canonicalUrl ?? `articles/${id}/` },
  };
}

export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const a = site.articles.find((a) => a.id === id);
  if (!a) notFound();
  if (a.contentType !== "paper") {
    const body = await loadArticleBody(id);
    const readable = body && body.status !== "unavailable" && body.html;
    const publisher = site.publishers.find(
      (publisher) => publisher.id === a.publisherId,
    );
    return (
      <main id="main" className="record-article-page">
        <ReaderActions originalUrl={a.canonicalUrl} />
        <div className="reader-shell">
          <article className="record-article">
            <header className="reader-heading">
              <h1>{a.title}</h1>
              <p className="article-meta">
                <span>{publisher?.name || companyName(a.companyId)}</span>
                {a.author && <span>{a.author}</span>}
                <span>
                  <LocalTime value={a.publishedAt ?? a.discoveredAt} dateOnly />
                  {!a.publishedAt && "（发现日期）"}
                </span>
                {readable && <span>约 {body.readingMinutes} 分钟阅读</span>}
              </p>
            </header>
            {a.advertorial?.status === "suspected" && (
              <section className="advertorial-callout" id="advertorial-review">
                <h2>疑似软文 · 试运行</h2>
                <p>{a.advertorial.reason}</p>
                <ul>
                  {a.advertorial.evidence.map((e, index) => (
                    <li key={index}>
                      {e.field === "title" ? "标题" : "摘要"}：<q>{e.text}</q>
                    </li>
                  ))}
                </ul>
                <p className="small muted">
                  此标记仅供人工复核，文章继续展示并保留在搜索和订阅中。
                  如需更正，请在 GitHub Issue 中提供原文地址和说明。
                </p>
              </section>
            )}
            {readable ? (
              <ArticleReading headings={body.headings}>
                {body.status === "partial" && (
                  <p className="reader-notice" role="status">
                    正文可能不完整，可通过右上角原文链接查看完整内容。
                  </p>
                )}
                <div
                  className="markdown-body"
                  dangerouslySetInnerHTML={{ __html: body.html }}
                />
              </ArticleReading>
            ) : (
              <div className="reader-unavailable">
                {a.description && <p>{a.description}</p>}
                <p>正文暂时不可用，请阅读原文。</p>
                <a
                  className="radar-btn radar-btn--primary"
                  href={a.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>阅读原文</span>
                  <ExternalLinkIcon size={15} />
                </a>
              </div>
            )}
            <div className="reader-source">
              <p>
                原文来自{" "}
                <a
                  href={a.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {publisher?.name || "原发布网站"}
                </a>
                ，版权归原作者。
              </p>
              {body?.fetchedAt && (
                <p>
                  正文采集于 <LocalTime value={body.fetchedAt} />
                  ，内容更新以原文为准。
                </p>
              )}
              {a.locations.length > 1 && (
                <details>
                  <summary>其他发布位置</summary>
                  <ul>
                    {a.locations.map((location) => (
                      <li key={location.sourceId + location.url}>
                        <a
                          href={location.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {site.sources.find(
                            (source) => source.id === location.sourceId,
                          )?.name || "原发布网站"}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </article>
        </div>
      </main>
    );
  }
  notFound();
}
