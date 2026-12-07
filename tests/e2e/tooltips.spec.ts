import { test, expect, type Locator, type Page } from "@playwright/test";

function nativeAppTitles(page: Page) {
  return page.locator("[title]:not(.markdown-body, .markdown-body *)");
}

async function expectTooltipVisible(
  page: Page,
  control: Locator,
  expectedText: string | RegExp,
) {
  await control.hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText(expectedText);
  const box = (await tooltip.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(4);
  expect(box.y).toBeGreaterThanOrEqual(4);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - 4);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height - 4);
  await page.mouse.move(1, 1);
  await expect(tooltip).toHaveCount(0);
}

test("all icon controls use custom accessible tooltips with zero native title hints", async ({
  page,
  isMobile,
}) => {
  await page.goto("./");
  await expect(nativeAppTitles(page)).toHaveCount(0);

  const search = page.getByRole("button", { name: "搜索文章", exact: true });
  const appearance = page.getByRole("button", { name: /切换到.*外观/ });
  const feed = page.getByRole("button", { name: "ATOM/RSS", exact: true });
  const sync = page.getByRole("button", { name: /数据更新于/ });
  const about = page.getByRole("link", { name: "关于本项目", exact: true });
  const github = page.getByRole("link", { name: "GitHub 项目", exact: true });

  if (!isMobile) {
    // Cold hover delays tooltip reveal instead of flashing immediately.
    await page.mouse.move(1, 1);
    await page.waitForTimeout(320);
    await search.hover();
    await page.waitForTimeout(120);
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(page.getByRole("tooltip")).toBeVisible();
    await page.mouse.move(1, 1);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // Panel vertical scrollbar fades in smoothly on hover and fades out at rest.
    const firstPanel = page.locator("#panel-latest");
    const firstList = firstPanel.locator("[data-board-list]");
    await expect(firstList).toBeVisible();
    await expect(firstList).toHaveCSS("transition-property", "--panel-scrollbar-color");
    const restAlpha = await firstList.evaluate((el) => {
      const color = getComputedStyle(el).getPropertyValue("--panel-scrollbar-color").trim();
      const match = color.match(/rgba?\([^)]+,\s*([0-9.]+)\)|\/\s*([0-9.]+)\)/);
      return Number(match?.[1] ?? match?.[2] ?? 1);
    });
    expect(restAlpha).toBeCloseTo(0, 1);
    await firstPanel.hover();
    await expect
      .poll(async () =>
        firstList.evaluate((el) => {
          const color = getComputedStyle(el).getPropertyValue("--panel-scrollbar-color").trim();
          const match = color.match(/rgba?\([^)]+,\s*([0-9.]+)\)|\/\s*([0-9.]+)\)/);
          return Number(match?.[1] ?? match?.[2] ?? 0);
        }),
      )
      .toBeGreaterThan(0.2);
    await page.mouse.move(1, 1);

    await expectTooltipVisible(page, search, "搜索文章");
    await expectTooltipVisible(page, appearance, /切换到.*外观/);
    await expectTooltipVisible(page, feed, "订阅 RSS / Atom");
    await expectTooltipVisible(page, sync, /数据更新于/);
    await expectTooltipVisible(page, about, "关于");
    await expectTooltipVisible(page, github, "GitHub 仓库");
  }

  // Keyboard focus-visible also reveals tooltip and Escape dismisses it.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await search.focus();
  if (
    await search.evaluate((el) => {
      try {
        return el.matches(":focus-visible");
      } catch {
        return false;
      }
    })
  ) {
    await expect(page.getByRole("tooltip")).toContainText("搜索文章");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
  }

  await feed.click();
  const dialog = page.getByRole("dialog", { name: "订阅整个项目" });
  await expect(dialog).toBeVisible();
  if (!isMobile) {
    await expectTooltipVisible(
      page,
      dialog.getByRole("button", { name: "复制 RSS 链接", exact: true }),
      "复制 RSS 链接",
    );
    await expectTooltipVisible(
      page,
      dialog.getByRole("button", { name: "关闭订阅窗口", exact: true }),
      "关闭",
    );
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await search.click();
  const closeSearch = page.getByRole("button", { name: "关闭搜索", exact: true });
  if (!isMobile) {
    await expectTooltipVisible(page, closeSearch, "关闭搜索");
  }
  await closeSearch.click();

  const data = await (await page.request.get("data/articles.json")).json();
  await page.goto(`./articles/${data.articles[0].id}/`);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(nativeAppTitles(page)).toHaveCount(0);
  if (!isMobile) {
    await expectTooltipVisible(
      page,
      page.locator(".reader-actions").getByRole("link", { name: "阅读原文" }),
      "阅读原文",
    );
  }

  await page.goto("./about/");
  await expect(
    page.getByRole("heading", { name: "About this project", exact: true }),
  ).toBeVisible();
  await expect(nativeAppTitles(page)).toHaveCount(0);
});
