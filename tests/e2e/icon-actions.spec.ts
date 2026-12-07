import { test, expect, type Locator, type Page } from "@playwright/test";

async function expectIconFeedback(
  page: Page,
  action: Locator,
  muted: string,
  highlighted: string,
  hoverBg: string,
  expectedSize: string,
) {
  await page.mouse.move(1, 1);
  await action.evaluate((element) => (element as HTMLElement).blur());
  await expect(action).toHaveCSS("color", muted);
  await expect(action).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(action).toHaveCSS("border-radius", "9999px");
  await expect(action).toHaveCSS("width", expectedSize);
  await expect(action).toHaveCSS("height", expectedSize);
  await expect(action.locator("svg")).toHaveCSS("width", "18px");
  await expect(action.locator("svg")).toHaveCSS("height", "18px");

  await action.hover();
  await expect(action).toHaveCSS("color", highlighted);
  await expect(action).toHaveCSS("background-color", hoverBg);
}

for (const theme of ["light", "dark"] as const) {
  test(`${theme} icon controls highlight with circular tonal surface`, async ({
    page,
    isMobile,
  }, testInfo) => {
    await page.addInitScript((preference) => {
      localStorage.setItem("radar-theme", preference);
    }, theme);
    await page.goto("./");
    await expect(page.locator(".radar-ui")).toHaveAttribute(
      "data-preference",
      theme,
    );
    const muted =
      theme === "light" ? "rgb(95, 99, 104)" : "rgb(154, 160, 166)";
    const highlighted =
      theme === "light" ? "rgb(31, 31, 31)" : "rgb(227, 227, 227)";
    const hoverBg =
      theme === "light" ? "rgb(241, 243, 244)" : "rgb(42, 43, 46)";
    const size = isMobile ? "36px" : "40px";

    const appearance = page.getByRole("button", {
      name: theme === "light" ? "切换到深色外观" : "切换到浅色外观",
      exact: true,
    });
    const feed = page.getByRole("button", { name: "ATOM/RSS", exact: true });
    const github = page.getByRole("link", { name: "GitHub 项目", exact: true });

    for (const action of [appearance, feed, github]) {
      await expectIconFeedback(page, action, muted, highlighted, hoverBg, size);
    }
    await page.locator("header").screenshot({
      path: testInfo.outputPath("toolbar.png"),
    });

    await page.mouse.move(1, 1);
    await appearance.focus();
    await page.keyboard.press("Tab");
    await expect(feed).toBeFocused();
    await expect(feed).toHaveCSS("color", highlighted);
    await expect(feed).toHaveCSS("outline-style", "solid");
    await expect(feed).toHaveCSS("outline-width", "2px");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "订阅整个项目" });
    await expect(dialog).toBeVisible();
    const close = dialog.getByRole("button", { name: "关闭订阅窗口" });
    await expectIconFeedback(page, close, muted, highlighted, hoverBg, size);
    await close.click();
    await expect(dialog).toHaveCount(0);

    const search = page.getByRole("button", { name: "搜索文章", exact: true });
    await expectIconFeedback(page, search, muted, highlighted, hoverBg, size);
    await search.click();
    const closeSearch = page.getByRole("button", { name: "关闭搜索", exact: true });
    await page.mouse.move(1, 1);
    await expect(closeSearch).toHaveCSS("color", muted);
    await closeSearch.hover();
    await expect(closeSearch).toHaveCSS("color", highlighted);
    await expect(closeSearch).toHaveCSS("background-color", hoverBg);
    await closeSearch.click();
    await expect(search).toBeVisible();
  });
}
