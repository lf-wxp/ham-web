import { expect, focusRingSlack, test } from "./fixtures";

/**
 * 全局搜索命令面板（`/` 唤起）：领域前缀语法 + 页面入口 + 本地日志 QSO。
 */

const SEARCH = "搜索术语、频率、呼号、天线、元件……";

test("全局搜索：领域前缀（dxcc: / band:）与页面入口", async ({ page }) => {
  await page.goto("/");
  // 等应用挂载完成再按快捷键：wasm 未就绪时按 `/` 不会有任何响应（同 search.spec.ts）。
  await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
  await page.keyboard.press("/");
  const input = page.locator(`input[placeholder="${SEARCH}"]`);
  await expect(input).toBeVisible();

  // dxcc: 前缀 → DXCC 实体条目
  await input.fill("dxcc:by");
  await expect(page.getByText(/DXCC 实体：中国/).first()).toBeVisible();

  // band: 前缀 → 业余波段规划条目
  await input.fill("band:20m");
  await expect(page.getByText("20m 波段").first()).toBeVisible();

  // 普通关键词 → 页面入口（导航注册表入索引）。导航菜单里也有同名链接但处于
  // 折叠状态（hidden）—— 断言限定为可见的那条（对话框里的结果）。
  await input.fill("RTTY 解码器");
  await expect(
    page.getByText("RTTY 解码器").filter({ visible: true }).first(),
  ).toBeVisible();
});

test("全局搜索：公式速查与单位换算按条目命中", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
  await page.keyboard.press("/");
  const input = page.locator(`input[placeholder="${SEARCH}"]`);
  await expect(input).toBeVisible();

  // 公式：按公式名搜（core 索引）。此前整页都不在索引里，只能靠页面名「公式速查」命中。
  await input.fill("欧姆定律");
  await expect(page.getByText("U = I · R").first()).toBeVisible();

  // 单位换算：条目名是 i18n key，由前端按当前语言取译文后匹配。
  await input.fill("dBm");
  await expect(page.getByText("dBm = 10·lg(P/mW)").first()).toBeVisible();

  // dBc（相对载波电平）：单位换算与术语表两条来源都要能命中。
  // 术语表是运行时拉取的 JSON，回归「补了词条却在全局搜索里查不到」。
  await input.fill("dBc");
  await expect(page.getByText("dBc = 10·lg(P/Pc)").first()).toBeVisible();
  await expect(
    page.getByText(/以载波功率为 0dB 基准的相对电平/).first(),
  ).toBeVisible();
});

// 用户级回归：「切换界面风格后顶栏搜索点了没反应」。
//
// 成因是两套顶栏用 `expect_context::<RwSignal<bool>>()` 取站内搜索的状态，而现代风顶栏
// 自己也 provide 过一个同类型的 `RwSignal<bool>`（设置面板开关）；风格一换，像素风顶栏
// 拿到的是前者留下的、已随组件销毁的信号，`set(true)` 落在死信号上。现在前者换成
// `SearchOpen` 包装类型、后者改成显式 prop —— 这条用例按「像素 → 现代 → 像素」走一遍，
// 每一步都点顶栏的按钮（`/` 是同一信号的另一条入口，覆盖不到按钮本身）。
test("全局搜索：切换界面风格后顶栏入口仍可用", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "全站搜索" });

  await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
  await page.getByRole("button", { name: "搜索" }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // 像素 → 现代
  await page.getByRole("button", { name: "通用设置" }).first().click();
  await page.getByRole("radio", { name: "现代风" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui-style", "modern");
  await page.locator(".md-frame-search").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // 现代 → 像素：这一步是原来的失败点
  await page.locator(".md-frame-gear").click();
  await page.getByRole("radio", { name: "像素风" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui-style", "pixel");
  await page.getByRole("button", { name: "搜索" }).click();
  await expect(dialog).toBeVisible();
});

test("全局搜索：本地日志 QSO 命中且排在最前", async ({ page }) => {
  // 预置一条本地日志（localStorage 快照，与日志页同一存储格式）
  await page.addInitScript(() => {
    localStorage.setItem(
      "logbook",
      JSON.stringify({
        entries: [
          {
            id: 1,
            operator: "",
            station_id: 0,
            date: "2026-10-01",
            time: "08:30",
            time_off: "08:31",
            freq: "14.200",
            band: "20m",
            mode: "FT8",
            callsign: "BA1AAA",
            rst: "",
            rst_sent: "599",
            rst_rcvd: "599",
            tx_pwr: "5",
            gridsquare: "OM89",
            name: "Test",
            qth: "Beijing",
            remark: "",
          },
        ],
      }),
    );
  });
  await page.goto("/");
  // 等应用挂载完成再按快捷键：wasm 未就绪时按 `/` 不会有任何响应（同 search.spec.ts）。
  await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
  await page.keyboard.press("/");
  const input = page.locator(`input[placeholder="${SEARCH}"]`);
  await input.fill("BA1AAA");
  // QSO 结果排在最前：验证**排序**本身，而不只是「日志这两个字出现过」
  // （导航里也有「日志」链接，只断言可见性的话排到后面也照样绿）。
  const dialog = page.getByRole("dialog", { name: "全站搜索" });
  const firstGroupTitle = dialog.locator("div.mb-1.flex.items-center.gap-2 > span").first();
  await expect(firstGroupTitle).toHaveText("日志");
  await expect(page.getByText(/BA1AAA · 2026-10-01 08:30/).first()).toBeVisible();

  // dxcc: 前缀同样作用于日志：按呼号推断实体（BA → 中国，主前缀 BY），
  // 换成别的实体则日志分组不出现。
  await input.fill("dxcc:by");
  await expect(firstGroupTitle).toHaveText("日志");
  await expect(page.getByText(/BA1AAA · 2026-10-01 08:30/).first()).toBeVisible();
  await input.fill("dxcc:ja");
  await expect(page.getByText(/BA1AAA · 2026-10-01 08:30/)).toHaveCount(0);
});

// 回归：结果行是整宽链接，焦点环（2px 虚线 + 2px 偏移）会画出盒子外 4px；
// 结果列表是 `overflow-y-auto`（两个方向都裁剪），此前把环的左右外沿切掉了。
// 修法是 `-m-1.5 p-1.5` 把裁剪边界往外让 6px（与 `ui::DialogBody` 同一手法）。
test("全局搜索：结果行的焦点环不被滚动容器裁掉", async ({ page }) => {
  // 复现手机竖屏：弹层贴顶（`top-4`），结果列表带 `max-h-[60svh]` 滚动。
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
  await page.keyboard.press("/");
  const input = page.locator(`input[placeholder="${SEARCH}"]`);
  await expect(input).toBeVisible();

  // 文本输入框的脚本聚焦同样命中 `:focus-visible`，焦点环会画出来。
  await input.focus();
  await expect(input).toBeFocused();
  const inputRing = await focusRingSlack(input);
  expect(inputRing.ring).toBeGreaterThan(0);
  expect(inputRing.slack).toBeGreaterThanOrEqual(1);

  await input.fill("天线");
  await expect(page.locator('[data-slot="search-results"] a').first()).toBeVisible();

  // Tab 到第一条结果链接（清空按钮是 `tabindex="-1"`，不在 Tab 序列里）。
  let tag = "";
  for (let i = 0; i < 6 && tag !== "A"; i++) {
    await page.keyboard.press("Tab");
    tag = await page.evaluate(() => document.activeElement?.tagName ?? "");
  }
  expect(tag).toBe("A");

  const rowRing = await focusRingSlack(page.locator('[data-slot="search-results"] a').first());
  // 环宽必须是实际画出来的（`outline-style: none` 时不应误判为 0）。
  expect(rowRing.ring).toBeGreaterThan(0);
  expect(rowRing.slack).toBeGreaterThanOrEqual(1);
});

// 回归：弹层水平居中若用 `left-1/2 -translate-x-1/2`，奇数宽度的面板（375px 视口 → 343px）
// 平移量是 -171.5px，落在半个 CSS 像素上；iOS Safari 对这种合成层会漏画输入框焦点虚线环的
// 整条左边（iPhone 12 mini / iOS 18 实测，去掉水平 `translate` 即恢复）。桌面浏览器画得出来，
// 所以不能靠截图判，只能守住三件事：面板不带水平平移、左沿是整数像素、且确实居中。
// 两套皮肤共用 `ui::Dialog`，同一份定位类名，必须一起守住。
test("全局搜索：弹层不靠水平平移居中（避免半像素合成层）", async ({ page }) => {
  for (const style of ["pixel", "modern"]) {
    // 同一页面重复注册时按注册顺序执行，后注册的皮肤覆盖先注册的。
    await page.addInitScript((s) => localStorage.setItem("ui:uiStyle", s), style);
    for (const width of [375, 393]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto("/");
      if (style === "modern") {
        // 先证明皮肤真的切过来了，否则这条循环会静默地测两遍像素风。
        await expect(page.locator("html")).toHaveAttribute("data-ui-style", "modern");
        await page.locator(".md-frame-search").click();
      } else {
        await expect(page.locator("html")).toHaveAttribute("data-ui-style", "pixel");
        await expect(page.getByRole("button", { name: "搜索" })).toBeVisible();
        await page.keyboard.press("/");
      }
      // 两套皮肤的输入框共用同一个可访问名；现代风与调谐台共壳后占位文字不同，
      // 不能再按 placeholder 找（像素风是「搜索术语、频率…」，现代风是「搜术语 / 题号…」）。
      await expect(page.getByRole("searchbox", { name: "搜索关键词" })).toBeVisible();
      // 现代风与调谐台共用一个 `.md-palette` 壳（不再走通用 Dialog）；像素风仍是 Dialog。
      const panel =
        style === "modern" ? page.locator(".md-palette") : page.locator('[data-slot="dialog-content"]');
      // 等入场动画播完：动画中的 `transform` 位移不属于这里要查的 `translate`，但左沿要取落位后的。
      await expect(panel).toHaveCSS("opacity", "1");
      const geo = await panel.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const t = getComputedStyle(el).translate;
        return { left: r.left, width: r.width, translate: t };
      });
      const tag = `${style} / ${width}px`;
      // `translate` 为 `none` 或水平分量为 0。
      const tx = geo.translate === "none" ? "0px" : geo.translate.split(" ")[0];
      expect(parseFloat(tx), `${tag}：面板不应带水平平移（${geo.translate}）`).toBe(0);
      expect(Number.isInteger(geo.left), `${tag}：面板左沿应是整数像素（${geo.left}）`).toBe(true);
      // 只守住「整数」不够：贴左（left: 0）同样是整数。这里直接对居中结果下断言。
      expect(
        Math.abs(geo.left - (width - geo.width) / 2),
        `${tag}：面板应水平居中（left ${geo.left} / width ${geo.width}）`,
      ).toBeLessThanOrEqual(0.5);
      await page.keyboard.press("Escape");
    }
  }
});
