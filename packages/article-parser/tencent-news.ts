import type { CheerioAPI } from "cheerio";

// Tencent News can store one visual code line per sibling <code>. Normalize
// only that structure; leave ordinary pre/code and unrelated lists alone.
export function normalizeTencentNewsCode($: CheerioAPI): boolean {
  let changed = false;
  $("pre").each((_, pre) => {
    const node = $(pre);
    const lines = node.children("code");
    if (lines.length < 2 || node.children().length !== lines.length) return;
    if (
      node
        .contents()
        .toArray()
        .some((child) => child.type === "text" && child.data.trim().length > 0)
    )
      return;
    const list = node.prev();
    const items = list.children();
    if (
      list.is("ul") &&
      items.length === lines.length &&
      items
        .toArray()
        .every(
          (item) =>
            item.tagName === "li" &&
            !$(item).text().trim() &&
            !$(item).find("img,video,audio,iframe,svg,canvas").length,
        )
    )
      list.remove();
    const text = lines
      .toArray()
      .map((line) => {
        const copy = $(line).clone();
        copy.find("br").replaceWith("\n");
        return copy.text().replaceAll("\u00a0", " ");
      })
      .join("\n");
    node.empty().append($("<code></code>").text(text));
    changed = true;
  });
  return changed;
}
