import type { Page } from "@playwright/test";

import { expect, test, waitSettled } from "./fixtures";

// 现代风速查页（`/reference`）的交互回归。
//
// 两条都是「重渲染」类问题，只看最终 DOM 看不出来，要给节点打标记再看它还在不在：
// 1. 点分区矩阵不能重建按钮，否则键盘焦点掉回 `body`；
// 2. 切换筛选胶囊时，仍应显示的面板不能被整块重建（地图会重新挂载、重走加载态）。

async function openReference(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "zh");
  });
  await page.goto("/reference");
  await page.waitForSelector(".md-masonry", { timeout: 15_000 });
  await waitSettled(page);
}

test.describe("现代风速查页", () => {
  test("分区矩阵：点一块只改选中态，不重建按钮，键盘焦点留在原处", async ({ page }) => {
    await openReference(page);
    const cell = page.locator(".md-area-cell", {
      has: page.locator(".md-area-digit", { hasText: /^3$/ }),
    });
    await expect(cell).toHaveAttribute("aria-pressed", "false");
    await cell.evaluate((el) => {
      (el as HTMLElement & { __mark?: number }).__mark = 1;
    });

    // 用键盘触发：焦点是否留住是这条用例要守的东西，鼠标点击看不出来。
    await cell.focus();
    await page.keyboard.press("Enter");
    await expect(cell).toHaveAttribute("aria-pressed", "true");
    await expect(cell).toBeFocused();
    expect(
      await cell.evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark),
      "点击后按钮被重建了（标记丢失）",
    ).toBe(1);
    // 其余九块仍是未选中；再按一次取消。
    await expect(page.locator('.md-area-cell[aria-pressed="true"]')).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(cell).toHaveAttribute("aria-pressed", "false");
    await expect(cell).toBeFocused();
  });

  test("分区矩阵与胶囊：两处选择联动，且「全部」各归各的分组", async ({ page }) => {
    await openReference(page);
    const areaGroup = page.getByRole("radiogroup", { name: "分区号地图", exact: true });
    const tabGroup = page.getByRole("radiogroup", { name: "速查分组", exact: true });
    // 两组各有一个「全部」：按组名限定后各只有一个。
    await expect(areaGroup.getByRole("radio", { name: "全部" })).toHaveCount(1);
    await expect(tabGroup.getByRole("radio", { name: "全部" })).toHaveCount(1);

    const zone3 = areaGroup.getByRole("radio", { name: "3", exact: true });
    const cell3 = page.locator(".md-area-cell", {
      has: page.locator(".md-area-digit", { hasText: /^3$/ }),
    });
    await zone3.click();
    await expect(cell3).toHaveAttribute("aria-pressed", "true");

    // 再点同一颗＝取消：面板底部的说明与设计板都这么承诺，而 `Chip` 默认对已选中项吞掉 click，
    // 少了 `allow_deselect` 这里会静默失败（三个入口里只有胶囊不能取消）。
    await zone3.click();
    await expect(cell3).toHaveAttribute("aria-pressed", "false");
    await expect(areaGroup.getByRole("radio", { name: "全部" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  test("切换筛选胶囊：仍显示的面板节点原样保留，其余面板卸载", async ({ page }) => {
    await openReference(page);
    const tabGroup = page.getByRole("radiogroup", { name: "速查分组", exact: true });
    const grid = page.locator(".md-area-grid");
    await expect(grid).toBeVisible();
    await grid.evaluate((el) => {
      (el as HTMLElement & { __mark?: number }).__mark = 1;
    });

    // 全部 → 只看「分区」：分区面板不能被重建。
    await tabGroup.getByRole("radio", { name: "分区", exact: true }).click();
    await expect(page.locator(".md-masonry")).toHaveAttribute("data-single", "true");
    await expect(page.locator(".md-masonry > *")).toHaveCount(1);
    expect(
      await grid.evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark),
      "筛选后分区面板被重建了（标记丢失）",
    ).toBe(1);

    // 回到「全部」：七块面板齐全，分区面板仍是同一个节点。
    await tabGroup.getByRole("radio", { name: "全部" }).click();
    await expect(page.locator(".md-masonry")).toHaveAttribute("data-single", "false");
    await expect(page.locator(".md-masonry > *")).toHaveCount(7);
    expect(
      await grid.evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark),
      "回到全部后分区面板被重建了（标记丢失）",
    ).toBe(1);
  });
});
