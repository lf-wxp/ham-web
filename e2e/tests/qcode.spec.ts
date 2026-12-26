import type { Page } from "@playwright/test";
import { expect, settleFrames, test } from "./fixtures";

// 简语速查（/q-code）：现代风的吸顶查询条、三组词典与两组练习，加像素风的派发冒烟。
// 分组与出题口径在 `core::qcode`（单测在 core），这里只验**渲染结果与交互**。
// 计数一律取页面上的读数互相对账，不写死 22 / 35 / 2 / 187：词表会增减，对账关系不会变。
// 像素风的两个测验在 `new_features.spec.ts`，这里不重复。

async function open(page: Page, style: "modern" | "pixel", path = "/q-code") {
  await page.addInitScript((s) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", s);
  }, style);
  await page.goto(path);
}

const hitValue = (page: Page) => page.locator(".md-qcode-hit-value");
const search = (page: Page) => page.getByRole("searchbox", { name: "搜索简语或含义" });
/** 查询条下排的跳转胶囊：前三个是三组（带命中数），第四个是「练习」。 */
const jumps = (page: Page) => page.locator(".md-qcode-query-bottom a.md-chip");

async function num(loc: ReturnType<Page["locator"]>) {
  return Number((await loc.innerText()).replace(/\D/g, ""));
}

async function groupCounts(page: Page) {
  const counts = jumps(page).locator(".md-chip-count");
  await expect(counts).toHaveCount(3);
  return [await num(counts.nth(0)), await num(counts.nth(1)), await num(counts.nth(2))];
}

test.describe("简语速查：现代风", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, "modern");
    await expect(page.locator(".md-qcode-query")).toBeVisible();
    await expect(page.locator(".md-qcode-row").first()).toBeVisible();
  });

  test("当前命中 = 三组命中之和；切到「全部」后等于分母", async ({ page }) => {
    const [q, abbr, phrase] = await groupCounts(page);
    expect(q + abbr + phrase, "默认「常用」视图三组都有词条").toBeGreaterThan(0);
    await expect(hitValue(page)).toHaveText(String(q + abbr + phrase));
    const common = q + abbr + phrase;

    await page.getByRole("radio", { name: /^全部/ }).click();
    const total = await num(page.locator(".md-qcode-hit-den"));
    await expect(hitValue(page)).toHaveText(String(total));
    expect(total, "「全部」比「常用」多").toBeGreaterThan(common);
    // 组头计数与胶囊计数同源。
    const heads = page.locator(".md-qcode-group-count b");
    await expect(heads).toHaveCount(3);
    const [hq, ha, hp] = await groupCounts(page);
    expect(hq + ha + hp).toBe(total);
    await expect(heads.nth(0)).toHaveText(String(hq));
    await expect(heads.nth(1)).toHaveText(String(ha));
    await expect(heads.nth(2)).toHaveText(String(hp));
    // 每组的行数与组头计数一致：计数不是装饰。
    await expect(page.locator("#qcode-group-q .md-qcode-row")).toHaveCount(hq);
  });

  test("搜索：命中收窄，无匹配时三组都给空态，清除后回到原样且焦点留在输入框", async ({
    page,
  }) => {
    const before = await num(hitValue(page));
    const box = search(page);

    await box.fill("QRM");
    await expect(page.locator("#qcode-group-q .md-qcode-row").first()).toContainText("QRM");
    await expect.poll(() => num(hitValue(page))).toBeLessThan(before);
    expect(await num(hitValue(page)), "QRM 至少命中自己").toBeGreaterThan(0);

    await box.fill("zzzzzz-不存在");
    await expect(hitValue(page)).toHaveText("0");
    await expect(page.getByText("没有匹配的简语")).toHaveCount(3);
    await expect(page.locator(".md-qcode-row")).toHaveCount(0);

    await page.getByRole("button", { name: "清除" }).click();
    await expect(box).toHaveValue("");
    // 清除按钮随空值卸载：不回焦的话焦点会落回 body，键盘用户要重新找输入框。
    await expect(box).toBeFocused();
    await expect(hitValue(page)).toHaveText(String(before));
  });

  test("?q= 直达：关键字进输入框并筛选", async ({ page }) => {
    const before = await num(hitValue(page));
    await page.goto("/q-code?q=QRM");
    await expect(search(page)).toHaveValue("QRM");
    await expect.poll(() => num(hitValue(page))).toBeLessThan(before);
  });

  test("跳转胶囊：普通点击滚到目标且不被吸顶查询条盖住，地址不变", async ({ page }) => {
    await page.getByRole("radio", { name: /^全部/ }).click();
    await expect(page.locator("#qcode-group-abbr .md-qcode-row").nth(20)).toBeAttached();
    const url = page.url();

    await jumps(page).nth(1).click();
    // 目标顶部必须落在查询条下沿之下（页面不够长时最多停在更靠下处，不会更靠上）。
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const target = document.getElementById("qcode-group-abbr")!.getBoundingClientRect();
          const bar = document.getElementById("qcode-query")!.getBoundingClientRect();
          return { scrolled: window.scrollY > 0, clear: target.top >= bar.bottom - 1 };
        }),
      )
      .toEqual({ scrolled: true, clear: true });
    // 滚动后焦点交给目标组（`tabindex="-1"`）：读屏 / 键盘用户才知道已经跳到哪一组。
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id ?? ""))
      .toBe("qcode-group-abbr");
    expect(page.url(), "页内跳转不能改地址（路由器会当成换页）").toBe(url);
  });

  test("跳转胶囊：带修饰键的点击放行给浏览器（新开标签页），本页不滚动", async ({
    page,
    context,
  }) => {
    await page.getByRole("radio", { name: /^全部/ }).click();
    await settleFrames(page);
    const popup = context.waitForEvent("page");
    await jumps(page).nth(1).click({ modifiers: ["ControlOrMeta"] });
    const opened = await popup;
    // `page` 事件触发时新标签页可能还停在 `about:blank`：等地址真正落定再断言。
    await expect(opened).toHaveURL(/#qcode-group-abbr/);
    await opened.close();
    expect(await page.evaluate(() => window.scrollY), "本页不该被接管滚动").toBe(0);
  });

  test("练习：判分后选项禁用、焦点移到「下一题」，反馈区常驻并随答案换字，下一题复位", async ({
    page,
  }) => {
    const drill = page.getByRole("region", { name: "Q 简语测验", exact: true });
    const feedback = drill.locator(".md-drill-feedback");
    await expect(feedback).toContainText("选择后立即判分");
    const live = await feedback.elementHandle();

    const options = drill.locator("button.md-drill-option");
    await expect(options).toHaveCount(4);
    await options.first().click();

    await expect(feedback).toHaveText(/^\s*(正确！|正确答案：)/);
    // 同一个节点原地换字（实时区域常驻），不是卸了再建。
    expect(await feedback.evaluate((node, before) => node === before, live)).toBe(true);
    for (let i = 0; i < 4; i++) await expect(options.nth(i)).toBeDisabled();
    await expect(drill.getByRole("button", { name: "下一题" })).toBeFocused();
    // 答对项一定带「正确」文字，不只靠颜色。
    await expect(drill.locator('.md-drill-option[data-state="right"]')).toContainText("正确");
    // 分数只有一份给读屏（面板头）；底栏那份 aria-hidden。
    await expect(drill.locator(".md-drill-foot .md-drill-score")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    const score = drill.locator(".md-drill-head .md-drill-score");
    await expect(score).toHaveText(/^(对 1 · 错 0|对 0 · 错 1)$/);
    const afterAnswer = await score.innerText();

    await drill.getByRole("button", { name: "下一题" }).click();
    await expect(feedback).toContainText("选择后立即判分");
    expect(await feedback.evaluate((node, before) => node === before, live)).toBe(true);
    await expect(score).toHaveText(afterAnswer);
    for (let i = 0; i < 4; i++) await expect(options.nth(i)).toBeEnabled();
  });

  test("反向练习：选项是 Q 码，且与正向练习各记各的分", async ({ page }) => {
    const forward = page.getByRole("region", { name: "Q 简语测验", exact: true });
    const reverse = page.getByRole("region", { name: "Q 简语反向测验", exact: true });

    const options = reverse.locator("button.md-drill-option");
    await expect(options).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(options.nth(i)).toHaveText(/^Q[A-Z]{2}$/);
    await options.first().click();
    await expect(reverse.locator(".md-drill-feedback")).toHaveText(/^\s*(正确！|正确答案：)/);
    await expect(reverse.locator(".md-drill-head .md-drill-score")).toHaveText(/^(对 1 · 错 0|对 0 · 错 1)$/);
    await expect(forward.locator(".md-drill-head .md-drill-score")).toHaveText("对 0 · 错 0");
  });

  test("「又称」文案随语言切换，不停在旧语言", async ({ page }) => {
    // 有别名的词条在「全部」里更多；取第一条带 `.md-qcode-alias` 的行。
    await page.getByRole("radio", { name: /^全部/ }).click();
    const alias = page.locator(".md-qcode-alias").first();
    await expect(alias).toBeVisible();
    await expect(alias).toContainText("又称");

    await page.evaluate(() => localStorage.setItem("locale", "en"));
    await page.reload();
    await expect(page.locator(".md-qcode-row").first()).toBeVisible();
    await page.getByRole("radio", { name: /^All/ }).click();
    const en = page.locator(".md-qcode-alias").first();
    await expect(en).toBeVisible();
    await expect(en).not.toContainText("又称");
    await expect(en).not.toContainText("、");
  });
});

test("简语速查：像素风仍走原布局，不带现代风的查询条", async ({ page }) => {
  await open(page, "pixel");
  await expect(page.getByRole("heading", { level: 1, name: "简语" })).toBeVisible();
  await expect(page.locator(".md-qcode")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Q 简语测验/ })).toBeVisible();
});
