import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风莫尔斯电码（`/morse`，S9 电键台 MORSE KEY BENCH）。
 *
 * 覆盖：页头派生读数与静态标签 / 台面（音调、音量、试听、播放回执、一行统计）/
 * 四路信道列与单舞台（键盘切换、状态保留）/ Koch / 呼号 / 解码 / 发报四路训练 /
 * 码表（26 行字母 + 10 数字 + 18 标点 + 6 专用符号 + 5 时值）与页内跳转 /
 * 三项听抄（缩语、单词、麦克风解码状态）/ 三语多档宽度无横向溢出 / 深浅色 axe。
 * 像素风保留原 Tabs 与卡片版式（`morse.spec.ts` 守旧契约，本文件只做冒烟）。
 */

async function openMorse(page: Page, style: "modern" | "pixel" = "modern") {
  await page.addInitScript((s) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", s);
    localStorage.setItem("theme", "dark");
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  }, style);
  await page.goto("/morse");
  await expect(page.locator("html")).toHaveAttribute("data-ui-style", style);
  await page.waitForSelector(style === "modern" ? ".md-morse-page" : '[data-slot="input"]');
  await waitSettled(page);
}

async function switchChannel(page: Page, index: number) {
  const tab = page.getByRole("tablist", { name: "训练器" }).getByRole("tab").nth(index);
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await settleFrames(page);
}

test("现代风莫尔斯：页头、台面、四路信道、码表与三项听抄由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMorse(page);

  // 页头：眉标 / 30px 标题 / 派生计数 / 副标题 / 范围说明 / 静态标签 / 页内跳转。
  await expect(page.getByRole("heading", { level: 1, name: "莫尔斯电码" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / MORSE · KEY BENCH");
  await expect(page.locator(".md-morse-count")).toHaveText(
    "54 字符 · 6 专用符号 · 4 路训练 · 3 项听抄",
  );
  expect(
    await page.locator(".md-page-head h1").evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "标题 30px",
  ).toBe(30);
  await expect(page.locator(".md-lede")).toHaveText("国际摩尔斯电码（ITU）· 点划 · 时值 · 点击试听");
  await expect(page.locator(".md-morse-scope")).toContainText("先选一路训练；音调与音量全场共用");
  await expect(page.locator(".md-morse-head-note")).toHaveText("26 字母 · 10 数字 · 18 标点 · 6 专用");
  await expect(page.locator(".md-morse-head-tags .md-badge")).toHaveCount(0);
  await expect(page.locator(".md-morse-jumps .md-morse-jump")).toHaveText([
    "训练台",
    "码表",
  ]);

  // 台面：两个参数滑杆 + 试听 CQ + 待播放回执 + 一行统计。
  const bench = page.locator(".md-morse-console");
  await expect(bench.locator(".md-panel-head-title")).toHaveText("台面 / BENCH CONTROLS");
  await expect(bench.locator(".md-panel-head-meta")).toHaveText("音调 · 音量 · 试听 · 全场共用");
  const tones = bench.getByRole("slider", { name: "音调" });
  const volumes = bench.getByRole("slider", { name: "音量" });
  await expect(tones).toHaveValue("700");
  await expect(tones).toHaveAttribute("aria-valuetext", "700 Hz");
  await expect(volumes).toHaveValue("100");
  await expect(volumes).toHaveAttribute("aria-valuetext", "100 %");
  await expect(bench.getByRole("button", { name: "试听 CQ，20 WPM" })).toBeVisible();
  await expect(bench.locator(".md-morse-playback")).toContainText("待播放");
  await expect(bench.locator(".md-morse-playback")).toContainText("点击码表或训练键播放");
  await expect(bench.locator(".md-morse-statsline-item")).toHaveText([
    "26字母",
    "10数字",
    "18标点",
    "54字符总计",
  ]);
  await expect(bench.locator(".md-morse-statsline-note")).toContainText("Web Audio 合成");

  // 四块外壳常驻，未打开的训练器不能只靠 hidden 藏起来。
  const tabs = page.getByRole("tablist", { name: "训练器" });
  const channels = tabs.getByRole("tab");
  await expect(tabs).toHaveAttribute("aria-orientation", "vertical");
  await expect(tabs).toHaveAttribute("data-slot", "tabs-list");
  await expect(channels).toHaveCount(4);
  await expect(channels.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(channels.nth(0)).toContainText("01");
  await expect(channels.nth(0)).toContainText("Koch 抄收");
  await expect(channels.nth(0)).toContainText("第 2 / 41 级 · 正确率 0%");
  await expect(channels.nth(1)).toContainText("呼号抄收");
  await expect(channels.nth(1)).toContainText("最佳 0 分 · 0 WPM");
  await expect(channels.nth(2)).toContainText("解码练习");
  await expect(channels.nth(2)).toContainText("正确率 0% · 0 题");
  await expect(channels.nth(3)).toContainText("发报练习");
  await expect(channels.nth(3)).toContainText("正确率 0% · 连对 0");
  const stages = page.locator(".md-morse-stage");
  await expect(stages).toHaveCount(4);
  for (const [i, slug] of ["koch", "callsign", "decode", "send"].entries()) {
    const tab = channels.nth(i);
    const stage = stages.nth(i);
    await expect(tab).toHaveAttribute("id", new RegExp(`-tab-${slug}$`));
    await expect(stage).toHaveAttribute("id", new RegExp(`-panel-${slug}$`));
    await expect(tab).toHaveAttribute("aria-controls", (await stage.getAttribute("id"))!);
    await expect(stage).toHaveAttribute("aria-labelledby", (await tab.getAttribute("id"))!);
    await expect(stage).toHaveAttribute("role", "tabpanel");
  }
  await expect(page.locator(".md-morse-channel-foot .md-mono")).toHaveText("700 Hz · 20 WPM");
  await expect(stages.nth(0)).toBeVisible();
  await expect(stages.nth(1)).toBeHidden();
  await expect(stages.nth(2)).toBeHidden();
  await expect(stages.nth(3)).toBeHidden();
  expect(await stages.evaluateAll((els) => els.map((el) => el.childElementCount > 0)))
    .toEqual([true, false, false, false]);
  expect(
    await page.locator(".md-morse-channels").evaluate((el) => Math.round(el.getBoundingClientRect().width)),
    "桌面信道列 232px",
  ).toBe(232);

  // 码表索引与码表：数据全由 core 常量派生。
  const index = page.locator(".md-morse-sheet-index");
  await expect(index.locator(".md-morse-sheet-index-label")).toHaveText("码表 / CODE SHEET");
  const links = index.getByRole("link");
  await expect(links).toHaveText(["A–Z 26", "数字 10", "标点 18", "专用 6", "时值 5"]);
  for (const [i, href] of ["#morse-sheet", "#morse-digits", "#morse-punct", "#morse-prosigns", "#morse-timing"].entries()) {
    await expect(links.nth(i)).toHaveAttribute("href", href);
  }
  await expect(index.locator(".md-morse-note")).toHaveText("54 条一点即听");

  const letters = page.locator("#morse-sheet");
  await expect(letters.locator(".md-panel-head-title")).toHaveText("字母 / LETTERS");
  await expect(letters.locator(".md-panel-head-meta")).toHaveText("26 条 · 点击试听 · 附 ITU 语音字母");
  const rows = letters.locator(".md-morse-letter-row");
  await expect(rows).toHaveCount(26);
  await expect(rows.nth(0)).toHaveAttribute("aria-label", "字母 A，点划 .-，代表单词 Alfa；点击播放");
  await expect(rows.nth(25)).toHaveAttribute("aria-label", "字母 Z，点划 --..，代表单词 Zulu；点击播放");
  await expect(rows.nth(0).locator(".md-morse-tape i")).toHaveCount(2);
  await expect(page.locator(".md-morse-digits .md-morse-cell")).toHaveCount(10);
  await expect(page.locator(".md-morse-punct .md-morse-cell")).toHaveCount(18);
  await expect(page.locator(".md-morse-prosign")).toHaveCount(6);
  await expect(page.locator(".md-morse-prosign").first()).toContainText("AR");
  await expect(page.locator(".md-morse-prosign").first()).toContainText("报文结束");
  await expect(page.locator(".md-morse-time")).toHaveCount(5);
  await expect(page.locator(".md-morse-time b")).toHaveText(["1", "3", "1", "3", "7"]);

  // 三项听抄：缩语 / 单词并排 + 解码通栏。
  await expect(page.locator(".md-morse-aux .md-workbench-title")).toHaveText("三项听抄");
  await expect(page.locator(".md-morse-aux-panel .md-panel-head-title")).toHaveText([
    "缩语速答",
    "单词抄收",
    "麦克风解码 / CW DECODER",
  ]);
  await expect(page.locator(".md-morse-aux-grid .md-morse-drill-opts .md-morse-drill-opt")).toHaveCount(4);
  await expect(page.locator(".md-morse-aux-grid .md-morse-drill").nth(1).getByRole("textbox")).toBeVisible();
  await expect(page.locator(".md-morse-decoder-state")).toContainText("待启动");
  await expect(page.locator(".md-morse-decoder-state")).toContainText("点击开始后请求麦克风权限");
  await expect(page.locator("main .pxl-window, main .pxl-tab")).toHaveCount(0);
});

test("现代风莫尔斯：信道方向键 / Home / End 切换且四路各自保留输入", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMorse(page);
  const list = page.getByRole("tablist", { name: "训练器" });
  const tabs = list.getByRole("tab");
  const stages = page.locator(".md-morse-stage");
  await expect(list).toHaveAttribute("aria-orientation", "vertical");
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toHaveAttribute("tabindex", "0");
  await expect(tabs.nth(0)).toHaveAttribute("tabindex", "-1");
  await expect(page.getByRole("tabpanel", { name: /呼号抄收/ })).toBeVisible();
  await expect(stages.nth(0)).toHaveAttribute("hidden");

  // 在 Koch 输入后切走再切回，输入不丢。
  await page.keyboard.press("Home");
  await expect(tabs.nth(0)).toBeFocused();
  const kochInput = stages.nth(0).getByRole("textbox", { name: "抄到的文本" });
  await kochInput.fill("KEEP");
  await switchChannel(page, 2);
  await expect(stages.nth(2).locator("form")).toHaveCount(1);
  await page.keyboard.press("End");
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(list).toHaveAttribute("aria-orientation", "horizontal");
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute("data-state", "active");
  await expect(list).toHaveCSS("grid-template-columns", /^\S+ \S+ \S+ \S+$/);
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(kochInput).toHaveValue("KEEP");
  await expect(stages.nth(2).locator("form")).toHaveCount(1);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(list).toHaveAttribute("aria-orientation", "vertical");
  await expect(kochInput).toHaveValue("KEEP");
});

test("现代风莫尔斯：台面试听与码表播放给回执并按时间线高亮", async ({ page }) => {
  await openMorse(page);
  const playback = page.locator(".md-morse-playback");
  const preview = page.getByRole("button", { name: "试听 CQ，20 WPM" });
  await preview.click();
  await expect(playback).toContainText("播放中 · CQ");
  await expect(playback).toHaveAttribute("data-tone", "playing");
  await expect(playback).toContainText("20 WPM · 700 Hz");

  const rowA = page.locator(".md-morse-letter-row").first();
  await rowA.click();
  await expect(playback).toContainText("播放中 · A");
  await expect(playback).toContainText(".- · 20 WPM");
  await expect(rowA).toHaveAttribute("data-playing", "1");
  await expect.poll(async () => rowA.locator(".md-morse-tape i[data-active='1']").count()).toBeGreaterThan(0);
  await expect.poll(async () => page.locator(".md-morse-letter-row[data-playing='1']").count(), { timeout: 3000 }).toBe(0);
  await expect(playback).toContainText("待播放", { timeout: 3000 });

  const digit = page.locator(".md-morse-digits .md-morse-cell").first();
  await digit.click();
  await expect(playback).toContainText("播放中 · 0");
  await expect(digit).toHaveAttribute("data-playing", "1");

  const prosign = page.locator(".md-morse-prosign").first();
  await prosign.click();
  await expect(playback).toContainText("播放中 · AR");
  await expect(playback).toContainText(".-.-. · 20 WPM");
  await expect(digit).not.toHaveAttribute("data-playing", "1");
  await expect(digit.locator("i[data-active='1']")).toHaveCount(0);
  await expect(prosign).toHaveAttribute("data-playing", "1");
  await expect(playback).toHaveAttribute("data-tone", "idle");
  await expect(page.locator(".md-morse-page [data-playing='1']")).toHaveCount(0);
});

test("现代风莫尔斯：悬停不能覆盖信道选择色、电键和码表的播放色", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openMorse(page);
  for (const [selector, property, token] of [
    ['.md-morse-channel[aria-selected="true"]', "backgroundColor", "--md-accent-wash"],
    ['.md-morse-stage[data-state="active"] .md-morse-key', "borderTopColor", "--md-blue"],
    [".md-morse-digits .md-morse-cell", "backgroundColor", "--md-blue-wash"],
  ] as const) {
    const target = page.locator(selector).first();
    await target.click();
    await target.hover();
    await expect.poll(() => target.evaluate((el, { property, token }) => {
      if (!el.matches(':hover:is([aria-selected="true"], [data-playing="1"])')) return false;
      // token 可能是 color-mix，交给同一主题下的浏览器解析后比较。
      const probe = document.createElement("span");
      probe.style.color = `var(${token})`;
      el.append(probe);
      const expected = getComputedStyle(probe).color;
      probe.remove();
      return getComputedStyle(el)[property] === expected;
    }, { property, token }), { intervals: [30, 60, 100], timeout: 1500 }).toBe(true);
  }
});

test("现代风莫尔斯：Koch 提交判错、下一轮与级别重置写入存档", async ({ page }) => {
  await openMorse(page);
  const koch = page.getByRole("tabpanel", { name: /Koch/ });
  const input = koch.getByRole("textbox", { name: "抄到的文本" });
  await input.fill("ZZZZZZZZZZ");
  await input.press("Enter");
  await expect(koch.locator(".md-morse-verdict")).toHaveAttribute("data-tone", "wrong");
  await expect(koch.locator(".md-morse-verdict")).toContainText("未达 90% 通过线");
  await expect(koch.locator(".md-morse-result")).toBeVisible();
  await expect(koch.locator(".md-morse-result .md-morse-mark-groups")).toHaveCount(2);
  await expect(koch.locator(".md-morse-result-score")).toContainText("0 / 10 · 正确率 0%");
  await expect(koch.locator(".md-morse-meter-head")).toContainText("本级 10 / 50 字符 · 正确率 0%");
  // K/M 按 1:3 有放回抽样；合法题面可以全是 M 或全是 K。
  const letters = await koch.locator(".md-morse-mark-groups b").allTextContents();
  expect(letters.join("")).toMatch(/^[KM]{10}$/);
  const errors = koch.locator(".md-morse-errors .md-morse-error");
  await expect(errors).toHaveCount(new Set(letters).size);
  expect((await errors.locator("b").allTextContents()).sort()).toEqual([...new Set(letters)].sort());
  await expect(koch.locator(".md-morse-result .sr-only")).toHaveText(
    letters.map((ch, i) => `第 ${i + 1} 位，应为 ${ch}，错误。`).join(" "),
  );
  await expect(koch.getByRole("button", { name: "下一轮" })).toBeVisible();

  await input.fill("ZZZZZZZZZZ");
  await input.press("Enter");
  await expect(koch.locator(".md-morse-result")).toHaveCount(0);
  await expect(koch.getByRole("button", { name: "提交" })).toBeVisible();

  await koch.getByRole("button", { name: "跳过本级，直接加入下一个字符" }).click();
  await expect(page.locator(".md-morse-channel").first()).toContainText("第 3 / 41 级");
  await koch.getByRole("button", { name: "重置", exact: true }).click();
  await expect(page.locator(".md-morse-channel").first()).toContainText("第 2 / 41 级");

  // 落盘：读回 localStorage 确认重置后仍是默认进度。
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("morse-koch") || "{}"));
  expect(saved.level).toBe(2);
});

test("现代风莫尔斯：呼号抄收开始、Enter 跳字段、记录与结束本轮", async ({ page }) => {
  await openMorse(page);
  await switchChannel(page, 1);
  const stage = page.getByRole("tabpanel", { name: /呼号/ });
  await stage.getByRole("button", { name: "开始一轮（10 个通联）" }).click();
  const call = stage.getByRole("textbox", { name: "抄到的呼号" });
  const serial = stage.getByRole("textbox", { name: "抄到的序号" });
  await expect(call).toBeEnabled();
  await expect(serial).toBeEnabled();
  await call.fill("BG4XYZ");
  await call.press("Enter");
  await expect(serial).toBeFocused();
  await expect(serial).toHaveValue("");
  await serial.fill("023");
  await serial.press("Enter");
  await expect(stage.locator("tbody tr")).toHaveCount(1);
  await expect(stage.locator(".md-morse-verdict")).toHaveAttribute("data-tone", /right|wrong/);
  await expect(stage.locator(".md-morse-log")).toContainText("BG4XYZ 023");
  await expect(stage.locator(".md-morse-session")).toContainText("QSO 2 / 10");

  await stage.getByRole("button", { name: "看答案" }).click();
  await expect(stage.locator(".md-morse-verdict")).toHaveAttribute("data-tone", "blue");
  await expect(stage.locator(".md-morse-verdict")).toContainText("答案 ·");
  await stage.getByRole("button", { name: "跳过" }).click();
  await expect(stage.locator("tbody tr")).toHaveCount(1);

  await stage.getByRole("button", { name: "立即结束" }).click();
  await expect(stage.locator(".md-morse-runner-result")).toContainText("本轮得分");
  await expect(stage.getByRole("button", { name: "再来一轮" })).toBeVisible();
  await expect(stage.locator(".md-morse-runner-summary")).toContainText("累计 1 轮");
  await stage.getByRole("button", { name: "重置得分" }).click();
  await expect(stage.locator(".md-morse-runner-summary")).toHaveCount(0);
  await expect(page.locator(".md-morse-channel").nth(1)).toContainText("最佳 0 分 · 0 WPM");
});

test("现代风莫尔斯：解码选择判分、看码预览、看答案不计入统计与快捷键", async ({ page }) => {
  await openMorse(page);
  await switchChannel(page, 2);
  const stage = page.getByRole("tabpanel", { name: /解码/ });
  await expect(stage.locator("form.md-morse-input-row")).toHaveCount(1);
  await expect(stage.locator(".md-morse-read-preview")).toHaveCount(0);

  await stage.getByRole("radio", { name: "选择", exact: true }).click();
  const keys = stage.locator(".md-morse-choice-key");
  await expect(keys).toHaveCount(4);
  await expect(stage.locator(".md-morse-copy-head .md-morse-note")).toHaveText("4 选 1");
  await expect(stage.locator(".md-morse-verdict")).toContainText("选择模式");
  await keys.first().click();
  await expect(keys.first()).toBeDisabled();
  await expect(stage.locator(".md-morse-verdict")).toHaveAttribute("data-tone", /right|wrong/);
  const scores = stage.locator(".md-morse-stat b");
  const attempts = async () => (await scores.allTextContents()).slice(0, 2).map(Number).reduce((a, b) => a + b);
  await expect.poll(attempts).toBe(1);
  await stage.getByRole("button", { name: "下一题" }).click();
  await expect(keys.first()).toBeEnabled();
  await expect(stage.locator(".md-morse-verdict")).toContainText("选择模式");

  // 选择模式 1–4 快捷键（先让焦点离开按钮，避免被输入类控件拦截）。
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("1");
  await expect(keys.first()).toBeDisabled();
  await expect.poll(attempts).toBe(2);

  // 看码模式：出现冲孔带预览 + 看答案不计入统计。
  await stage.getByRole("radio", { name: "看码", exact: true }).click();
  await expect(stage.locator(".md-morse-read-preview .md-morse-tape")).toHaveCount(1);
  const before = await attempts();
  await stage.getByRole("button", { name: "看答案" }).click();
  await expect(stage.locator(".md-morse-verdict")).toHaveAttribute("data-tone", "blue");
  await expect(stage.locator(".md-morse-verdict")).toContainText("看答案不计入统计");
  expect(await attempts()).toBe(before);

  // 解码练习的面板常驻；切到别的信道时，窗口快捷键不能把它偷偷换题。
  await switchChannel(page, 3);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("ArrowRight");
  await switchChannel(page, 2);
  await expect(stage.locator(".md-morse-verdict")).toContainText("看答案不计入统计");

  // 回到解码信道后恢复快捷键。
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("ArrowRight");
  await expect(stage.locator(".md-morse-verdict")).toContainText("等待播放");
});

test("现代风莫尔斯：发报按住电键写点划、判定与重拍", async ({ page }) => {
  await openMorse(page);
  await switchChannel(page, 3);
  const stage = page.getByRole("tabpanel", { name: /发报/ });
  const marks = stage.locator('[data-testid="send-marks"]');
  await expect(marks).toContainText("— 按住电键开始");
  const key = stage.locator(".md-morse-key--send");
  // 判速只统计 0–200ms 之间的点。用两次实际事件和固定时钟，避免繁忙时 60ms 等待变成长划。
  const start = Date.UTC(2026, 0, 1);
  await page.clock.setFixedTime(start);
  await key.dispatchEvent("pointerdown");
  await page.clock.setFixedTime(start + 60);
  await key.dispatchEvent("pointerup");
  await expect(marks.locator(".md-morse-tape i")).toHaveCount(1);
  await expect(stage.locator(".md-morse-send-readout-row")).toContainText(/≈\s*20\s*WPM/);
  await expect(stage.locator(".md-morse-send-readout-row")).toContainText("节奏");
  await stage.getByRole("button", { name: "判定", exact: true }).click();
  await expect(stage.getByRole("button", { name: "判定", exact: true })).toBeDisabled();
  await expect(stage.locator(".md-morse-verdict")).toHaveAttribute("data-tone", /right|wrong/);
  await expect(stage.locator(".md-morse-send-stats")).toContainText("1");
  await stage.getByRole("button", { name: "重拍" }).click();
  await expect(marks).toContainText("— 按住电键开始");
  await expect(stage.locator(".md-morse-verdict")).toContainText("等待拍发");
  await stage.getByRole("button", { name: "重置" }).click();
  await expect(stage.locator(".md-morse-score").first()).toContainText("0");
});

test("现代风莫尔斯：缩语速答与单词抄收判分、下一题与重播", async ({ page }) => {
  await openMorse(page);
  const grid = page.locator(".md-morse-aux-grid .md-morse-drill");
  const abbrev = grid.nth(0);
  const opts = abbrev.locator(".md-morse-drill-opt");
  await expect(opts).toHaveCount(4);
  for (const [index, letter] of ["A", "B", "C", "D"].entries()) {
    const meaning = await opts.nth(index).locator("span").last().innerText();
    await expect(opts.nth(index)).toHaveAccessibleName(`${letter}：${meaning}`);
  }
  await opts.first().click();
  await expect(opts.first()).toBeDisabled();
  await expect(abbrev.locator(".md-morse-verdict")).toHaveAttribute("data-tone", /right|wrong/);
  const counts = await abbrev.locator(".md-judge-score b").allTextContents();
  expect(counts.sort()).toEqual(["0", "1"]);
  await expect.poll(async () => opts.first().isEnabled(), { timeout: 2500 }).toBe(true);

  const word = grid.nth(1);
  await expect(word.getByRole("button", { name: "播放单词，18 WPM", exact: true })).toBeVisible();
  const wInput = word.getByRole("textbox", { name: "抄收输入" });
  await wInput.fill("ZZZ");
  await wInput.press("Enter");
  await expect(word.locator(".md-morse-verdict")).toHaveAttribute("data-tone", "wrong");
  await expect(word.locator(".md-morse-verdict")).toContainText("正确答案");
  await expect(word.locator(".md-judge-score b")).toHaveText(["0", "1"]);
  await word.getByRole("button", { name: "下一题" }).click();
  await expect(wInput).toHaveValue("");
  await expect(word.locator(".md-judge-score b")).toHaveText(["0", "1"]);
  await expect(word.locator(".md-morse-verdict")).toContainText("播放后输入");
  await word.getByRole("button", { name: "播放单词" }).click();
  await expect(page.locator(".md-morse-playback")).toContainText("播放中 · 单词抄收");
  await expect(page.locator(".md-morse-playback")).toContainText("18 WPM");
});

test("现代风莫尔斯：页内跳转滚到区块并移交焦点、不写 URL", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMorse(page);
  await page.locator(".md-morse-jumps .md-morse-jump").nth(1).click();
  await expect.poll(async () => page.evaluate(() => document.activeElement?.id)).toBe("morse-sheet");
  expect(await page.evaluate(() => location.hash)).toBe("");
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);

  await page.locator(".md-morse-sheet-index .md-morse-jump").nth(2).click();
  await expect.poll(async () => page.evaluate(() => document.activeElement?.id)).toBe("morse-punct");
  expect(await page.evaluate(() => location.hash)).toBe("");
});

for (const style of ["modern", "pixel"] as const) {
  test(`莫尔斯 ${style}：站内离页解绑快捷键，晚到的麦克风授权释放所有轨道`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      if (window !== window.top) return;
      // 用真实的本地音轨模拟延迟授权，不访问设备。整页重载会丢失事件和标记，不能假通过。
      navigator.mediaDevices.getUserMedia = () => new Promise<MediaStream>((resolve) => {
        const ctx = new AudioContext();
        const stream = ctx.createMediaStreamDestination().stream;
        stream.addTrack(ctx.createMediaStreamDestination().stream.getAudioTracks()[0]);
        document.documentElement.dataset.mic = "pending";
        window.addEventListener("grant-mic", () => {
          resolve(stream);
          const check = () => {
            if (stream.getTracks().every((track) => track.readyState === "ended")) {
              document.documentElement.dataset.mic = "stopped";
              void ctx.close();
            } else {
              requestAnimationFrame(check);
            }
          };
          requestAnimationFrame(check);
        }, { once: true });
      });
    });
    await openMorse(page, style);
    await page.getByRole("tab", { name: /解码练习/ }).click();
    await expect(page.getByRole("tabpanel").getByRole("textbox")).toBeVisible();
    await page.getByRole("button", { name: "开始监听" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-mic", "pending");
    await page.locator('a[href="/"]:visible').first().click();
    await expect(page.getByRole("heading", { name: "莫尔斯电码", exact: true })).toHaveCount(0);
    await page.evaluate(() => {
      (document.activeElement as HTMLElement)?.blur();
      window.dispatchEvent(new Event("grant-mic"));
    });
    await expect(page.locator("html")).toHaveAttribute("data-mic", "stopped");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("a");
    await page.goBack();
    await expect(page.getByRole("heading", { name: "莫尔斯电码", exact: true })).toBeVisible();
    await page.getByRole("tab", { name: /解码练习/ }).click();
    await page.keyboard.press("Tab");
    expect(errors).toEqual([]);
  });
}

test("现代风莫尔斯：Koch 恢复与调速遵守字符速度上限，解码保留历史最佳", async ({ page }) => {
  await page.addInitScript(() => {
    // 子帧也会执行初始化脚本，不能把应用刚修正的进度重新覆盖成旧值。
    if (window !== window.top || localStorage.getItem("morse-koch") !== null) return;
    localStorage.setItem("morse-koch", JSON.stringify({ level: 2, char_wpm: 20, effective_wpm: 35 }));
    localStorage.setItem("morse-stats", JSON.stringify({
      correct: 9, wrong: 1, best_streak: 9, top_wpm: 24, mistakes: {},
    }));
  });
  await openMorse(page);
  const koch = page.getByRole("tabpanel", { name: /Koch/ });
  const effective = koch.getByRole("slider", { name: "有效速度" });
  const speed = koch.getByRole("slider", { name: "字符速度" });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("morse-koch")!).effective_wpm);
  await expect(effective).toHaveValue("20");
  await expect.poll(saved).toBe(20);
  await speed.press("Home");
  await expect(effective).toHaveValue("12");
  await effective.press("End");
  await expect(effective).toHaveValue("12");
  await expect(effective).toHaveAttribute("aria-valuetext", "12 WPM");
  await expect.poll(saved).toBe(12);
  await page.reload();
  await expect(effective).toHaveValue("12");
  await switchChannel(page, 2);
  const stats = page.getByRole("tabpanel", { name: /解码/ }).locator(".md-morse-stat");
  await expect(stats.nth(3).locator("b")).toHaveText("0");
  await expect(stats.nth(3)).toContainText("最佳连对 9");
  await expect(stats.nth(5).locator("b")).toHaveText("24");
});

test("现代风莫尔斯：320px 整句看码按字符换行，抢播熄灭旧高亮且不泄答", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openMorse(page);
  await switchChannel(page, 2);
  const stage = page.getByRole("tabpanel", { name: /解码/ });
  await stage.getByRole("radio", { name: "看码", exact: true }).click();
  await stage.getByRole("radio", { name: "单词", exact: true }).click();
  await expect(stage.locator(".md-morse-copy-head")).toContainText("最多输入 6 个字符");
  await stage.getByRole("radio", { name: "整句", exact: true }).click();
  const tape = stage.locator(".md-morse-read-preview .md-morse-tape");
  await expect(tape).toBeVisible();
  const layout = await tape.evaluate((el) => {
    const bounds = el.getBoundingClientRect();
    const chars = [...el.querySelectorAll("[data-char]")];
    return {
      rows: new Set(chars.map((c) => c.getBoundingClientRect().top)).size,
      intact: chars.every((c) => {
        const r = c.getBoundingClientRect();
        const marks = [...c.querySelectorAll("i")];
        return r.left >= bounds.left - 1 && r.right <= bounds.right + 1
          && marks.length > 0 && marks.every((m) => {
            const box = m.getBoundingClientRect();
            return box.top === r.top && box.width === (m.dataset.sym === "dot" ? 7 : 24);
          });
      }),
      visible: bounds.left >= 0 && bounds.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1,
    };
  });
  expect(layout.rows).toBeGreaterThan(1);
  expect(layout.intact && layout.visible).toBe(true);
  await stage.getByRole("button", { name: /播放本题/ }).click();
  const playback = page.locator(".md-morse-playback");
  await expect(playback.locator("b")).toHaveText("播放中 · 解码练习");
  await expect(tape.locator("i[data-active='1']").first()).toBeVisible();
  await page.getByRole("button", { name: "试听 CQ，20 WPM" }).click();
  await expect(playback.locator("b")).toHaveText("播放中 · CQ");
  await expect(tape.locator("i[data-active='1']")).toHaveCount(0);
});

test("现代风莫尔斯：记录后立即结束，延迟任务不会重播", async ({ page }) => {
  await page.clock.install();
  await openMorse(page);
  await switchChannel(page, 1);
  const stage = page.getByRole("tabpanel", { name: /呼号/ });
  await stage.getByRole("button", { name: /开始一轮/ }).click();
  const playback = page.locator(".md-morse-playback");
  await expect(playback).toHaveAttribute("data-tone", "playing");
  await stage.getByRole("textbox", { name: "抄到的呼号" }).fill("BG4XYZ");
  // 同一任务内提交和结束，确保在 500ms 的自动播放窗口内，避免受 CI 调度影响。
  await stage.evaluate((el) => {
    el.querySelector("form")!.requestSubmit();
    [...el.querySelectorAll("button")].find((b) => b.textContent?.includes("立即结束"))!.click();
  });
  await expect(stage.locator(".md-morse-runner-result")).toBeVisible();
  await expect(playback).toHaveAttribute("data-tone", "idle");
  await page.clock.fastForward(600);
  await expect(playback).toHaveAttribute("data-tone", "idle");
  await expect(stage.locator(".md-morse-runner-summary")).toContainText("累计 1 轮");
});

test.describe("莫尔斯触屏开关", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("点击文字和轨道外沿都切换一次，空格仍可操作", async ({ page }) => {
    await openMorse(page);
    await switchChannel(page, 2);
    const row = page.getByRole("tabpanel", { name: /解码/ }).locator(".md-switch-row");
    const toggle = row.getByRole("switch", { name: "自适应速度" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await row.locator(".md-switch-row-label").tap();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    const rect = (await row.boundingBox())!;
    expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(44);
    const track = (await toggle.boundingBox())!;
    await page.touchscreen.tap(track.x + track.width / 2, track.y - 10);
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.press("Space");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

for (const lang of [
  { code: "zh", title: "莫尔斯电码", count: "54 字符 · 6 专用符号 · 4 路训练 · 3 项听抄" },
  { code: "en", title: "Morse Code", count: "Morse chars 54 · prosigns 6 · trainer channels 4 · copy drills 3" },
  { code: "es", title: "Código Morse", count: "Caracteres Morse 54 · prosignos 6 · canales 4 · ejercicios de copia 3" },
] as const) {
  test(`现代风莫尔斯：${lang.code} 三档宽度无横向溢出且文案不裁剪`, async ({ page }) => {
    await page.addInitScript((code) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", "dark");
      localStorage.setItem("locale", code);
    }, lang.code);
    await page.goto("/morse");
    await expect(page.getByRole("heading", { level: 1, name: lang.title })).toBeVisible();
    await expect(page.locator(".md-morse-count")).toHaveText(lang.count);
    for (const width of [320, 390, 720]) {
      await page.setViewportSize({ width, height: 844 });
      await settleFrames(page);
      const r = await page.evaluate(() => {
        const clipped: string[] = [];
        for (const el of document.querySelectorAll(".md-morse-page *")) {
          const cs = getComputedStyle(el);
          const box = el.getBoundingClientRect();
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          if (box.width <= 2 || box.height <= 2) continue;
          if (
            cs.textOverflow !== "ellipsis"
            && el.scrollWidth > el.clientWidth + 1
            && cs.overflowX === "hidden"
          ) {
            clipped.push((el.className || "").toString().slice(0, 40));
          }
        }
        return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, clipped };
      });
      expect(r.sw, `${width}px 横向滚动`).toBeLessThanOrEqual(r.iw + 1);
      expect(r.clipped, `${width}px 文本裁剪`).toEqual([]);
    }
  });
}

for (const theme of ["dark", "light"] as const) {
  test(`现代风莫尔斯：${theme === "dark" ? "深色" : "亮色"}零 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.addInitScript((t) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", t);
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
      localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
    }, theme);
    await page.goto("/morse");
    await page.waitForSelector(".md-morse-page");
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风莫尔斯：保留 Tabs 与卡片版式", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openMorse(page, "pixel");
  await expect(page.locator(".md-morse-page")).toHaveCount(0);
  const tabs = page.getByRole("tablist", { name: "训练" });
  await expect(tabs.getByRole("tab")).toHaveCount(4);
  await expect(page.locator(".pxl-window").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "莫尔斯电码" })).toBeVisible();
});
