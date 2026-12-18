import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风字母解释法（`/phonetic`，S9 拼读台 PHONETIC BENCH）。
 *
 * 覆盖：页头派生读数与静态标签 / 用法条（规则、呼号示例、脚注）/ A–M · N–Z 连续拼读册
 * （26 行、列范围与条数、点击朗读代表单词）/ 360px 吸顶听辨台（状态行、播放键朗读代表
 * 单词、2×2 字母键、答对答错三态、判定带、计数、下一题与焦点）/ 「听辨台」锚点跳转
 * （不写 URL）/ 三语 × 多档宽度版式与 axe 扫描。像素风保留旧版式，本文件只做冒烟。
 */

const WORDS: Record<string, string> = {
  Alfa: "A",
  Bravo: "B",
  Charlie: "C",
  Delta: "D",
  Echo: "E",
  Foxtrot: "F",
  Golf: "G",
  Hotel: "H",
  India: "I",
  Juliett: "J",
  Kilo: "K",
  Lima: "L",
  Mike: "M",
  November: "N",
  Oscar: "O",
  Papa: "P",
  Quebec: "Q",
  Romeo: "R",
  Sierra: "S",
  Tango: "T",
  Uniform: "U",
  Victor: "V",
  Whiskey: "W",
  "X-ray": "X",
  Yankee: "Y",
  Zulu: "Z",
};

async function stubSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    (window as unknown as { __spoken: string[] }).__spoken = spoken;
    const synth = {
      speak(u: SpeechSynthesisUtterance) {
        spoken.push(u.text);
      },
      cancel() {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  });
}

async function spoken(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
}

async function openPhonetic(page: Page, url = "/phonetic") {
  await page.goto(url);
  await page.waitForSelector(".md-phon-page");
  await waitSettled(page);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
  await stubSpeech(page);
});

test("现代风字母解释法：页头、用法条、连续拼读册与听辨台由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPhonetic(page);

  // 页头：眉标 / 30px 标题 / 派生读数 / 副标题 / 锚点 / 范围说明 / 静态标签与数据注。
  await expect(page.getByRole("heading", { level: 1, name: "字母解释法" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / PHONETIC");
  await expect(page.locator(".md-phon-count")).toHaveText("26 个字母 · 26 个拼读词 · 听辨 4 选 1");
  await expect(page.locator(".md-lede")).toHaveText("ITU 语音字母表 · 话音通联拼读呼号");
  expect(
    await page.locator(".md-page-head h1").evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "标题 30px",
  ).toBe(30);
  const jump = page.locator(".md-phon-jump");
  await expect(jump).toHaveText("听辨台");
  await expect(jump).toHaveAttribute("href", "#phon-listen");
  await expect(jump, "桌面听辨台常驻右栏，不显示页头锚点").toBeHidden();
  await expect(page.locator(".md-phon-scope")).toHaveText(
    "26 个字母各配一个固定单词；点击任意行朗读，听辨台用 4 选 1 验证。",
  );
  await expect(page.locator(".md-phon-head-side .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · INDEX",
  ]);
  await expect(page.locator(".md-phon-head-note")).toHaveText("ITU 字母表 · 26 条静态数据");

  // 用法条：一块面板合并规则、呼号示例与读音脚注。
  const usage = page.locator(".md-phon-usage");
  await expect(usage).toHaveJSProperty("tagName", "DIV");
  await expect(usage.locator(".md-phon-usage-label")).toHaveText("用法 / HOW TO SPELL");
  await expect(usage.locator(".md-phon-usage-main p")).toContainText(
    "用固定单词代表每个字母，话音通联拼读呼号时使用",
  );
  await expect(usage.locator(".md-phon-usage-kicker")).toHaveText("CALLSIGN / 示例");
  await expect(usage.locator(".md-phon-callsign")).toHaveText("BG4XXX");
  await expect(usage.locator(".md-phon-spelled")).toHaveText("Bravo Golf Four X-ray X-ray X-ray");
  await expect(usage.locator(".md-phon-usage-note")).toContainText("读音按音节分段（AL · FAH）");
  await expect(usage.locator(".md-phon-usage-note")).toContainText("点击字母行即可朗读");

  // 连续拼读册：一块面板、A–M / N–Z 两列各 13 行、26 行编号与音节化读音。
  const manual = page.locator(".md-phon-manual");
  await expect(manual.locator(".md-panel-head-title")).toHaveText("字母表 / ALPHABET");
  await expect(manual.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(manual.locator(".md-panel-head-meta")).toHaveText("26 个拼读词 · 点击任意行朗读");
  const cols = page.locator(".md-phon-col");
  await expect(cols).toHaveCount(2);
  await expect(page.locator(".md-phon-col-range")).toHaveText(["A – M", "N – Z"]);
  await expect(page.locator(".md-phon-col-count")).toHaveText(["13 个", "13 个"]);
  await expect(page.locator(".md-phon-rows")).toHaveCount(2);
  await expect(page.locator(".md-phon-rows").nth(0)).toHaveAttribute("aria-label", "A – M 拼读词");
  await expect(page.locator(".md-phon-rows").nth(1)).toHaveAttribute("aria-label", "N – Z 拼读词");

  const rows = page.locator(".md-phon-row");
  await expect(rows).toHaveCount(26);
  await expect(page.locator(".md-phon-no")).toHaveText(
    Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(page.locator(".md-phon-letter")).toHaveText(
    Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)),
  );
  const rowWords = await page.locator(".md-phon-word").allTextContents();
  expect(rowWords[0]).toBe("Alfa");
  expect(rowWords[1]).toBe("Bravo");
  expect(rowWords[13]).toBe("November");
  expect(rowWords[25]).toBe("Zulu");
  const prons = page.locator(".md-phon-pron");
  await expect(prons.nth(0)).toHaveText("AL · FAH");
  await expect(prons.nth(1)).toHaveText("BRAH · VOH");
  await expect(prons.nth(13)).toHaveText("NO · VEM · BER");
  await expect(prons.nth(23)).toHaveText("ECKS · RAY");
  await expect(prons.nth(25)).toHaveText("ZOO · LOO");
  await expect(page.locator(".md-phon-play svg")).toHaveCount(26);
  await expect(rows.nth(0)).toHaveAttribute(
    "aria-label",
    "字母 A，代表单词 Alfa，读音 AL FAH；按下朗读 Alfa",
  );

  // 点击整行朗读代表单词（不是字母）。
  await rows.nth(1).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe("Bravo");
  expect((await spoken(page)).at(-1)).not.toBe("B");

  // 桌面两栏：右侧 360px 吸顶听辨台、左栏拼读册。
  const grid = await page.evaluate(() => {
    const gridEl = document.querySelector(".md-phon-grid") as HTMLElement;
    const manualEl = document.querySelector(".md-phon-manual") as HTMLElement;
    const sticky = document.querySelector(".md-phon-side-sticky") as HTMLElement;
    const listenEl = document.querySelector(".md-phon-listen") as HTMLElement;
    const side = document.querySelector(".md-phon-side") as HTMLElement;
    const cs = getComputedStyle(gridEl);
    return {
      cols: cs.gridTemplateColumns.split(" "),
      manualW: Math.round(manualEl.getBoundingClientRect().width),
      listenW: Math.round(listenEl.getBoundingClientRect().width),
      manualH: Math.round(manualEl.getBoundingClientRect().height),
      sideH: Math.round(side.getBoundingClientRect().height),
      stickyPos: getComputedStyle(sticky).position,
    };
  });
  expect(grid.cols.length, "桌面两栏").toBe(2);
  expect(grid.listenW, "听辨台 360px").toBe(360);
  expect(grid.manualW).toBeGreaterThan(grid.listenW);
  expect(grid.stickyPos, "听辨台吸顶").toBe("sticky");
  expect(grid.sideH).toBeGreaterThanOrEqual(grid.manualH);

  // 听辨台：标题 / 状态 / 播放键 / 计数 / 2×2 字母键 / 判定带 / 脚注。
  const listen = page.locator(".md-phon-listen");
  await expect(listen).toHaveAttribute("id", "phon-listen");
  await expect(listen).toHaveAttribute("tabindex", "-1");
  await expect(listen).toHaveAttribute("aria-labelledby", "phon-listen-title");
  await expect(listen.locator(".md-panel-head-title")).toHaveText("听辨台 / LISTEN");
  await expect(listen.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(listen.locator(".md-panel-head-title")).toHaveAttribute("id", "phon-listen-title");
  await expect(listen.locator(".md-panel-head-meta")).toHaveText("26 个词 · 4 选 1");
  const status = page.locator(".md-phon-status");
  await expect(status).toHaveAttribute("data-tone", "idle");
  await expect(status.locator(".md-phon-status-label")).toHaveText("状态");
  await expect(status.locator(".md-phon-status-text")).toHaveText("待播放");
  await expect(status.locator(".md-phon-status-note")).toHaveText("点击下方播放一个拼读词");

  const audio = page.locator(".md-phon-audio");
  expect(Math.round((await audio.boundingBox())!.height), "播放键高度由内容与 12px 内距撑起（设计板桌面 64px）").toBe(64);
  await expect(audio.locator(".md-phon-audio-label")).toHaveText("播放拼读单词");
  await expect(audio.locator(".md-phon-audio-sub")).toHaveText("点击后从 4 个字母中选出它代表的字母");
  await expect(page.locator(".md-phon-score-item").nth(0)).toContainText("正确");
  await expect(page.locator(".md-phon-score-item").nth(1)).toContainText("错误");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["0", "0"]);
  await expect(page.locator(".md-phon-score-note")).toHaveText("本轮只在内存 · 刷新清零");

  const options = page.locator(".md-phon-key");
  await expect(options).toHaveCount(4);
  const optionLetters = await options.locator(".md-phon-key-letter").allTextContents();
  expect(new Set(optionLetters).size, "4 个不同字母").toBe(4);
  for (const letter of optionLetters) {
    await expect(page.getByRole("button", { name: `选择字母 ${letter}` })).toBeVisible();
  }
  for (const key of await options.all()) {
    expect(Math.round((await key.boundingBox())!.height), "字母键 56px").toBe(56);
    await expect(key).toBeEnabled();
  }
  const optionsBox = await page.locator(".md-phon-options").evaluate((el) => {
    return getComputedStyle(el).gridTemplateColumns.split(" ").length;
  });
  expect(optionsBox, "字母键 2×2").toBe(2);

  const feedback = page.locator(".md-phon-feedback");
  await expect(feedback).toHaveAttribute("data-tone", "idle");
  await expect(feedback).not.toHaveAttribute("role");
  const live = feedback.locator(".md-phon-feedback-live");
  await expect(live).toHaveAttribute("role", "status");
  await expect(live).toHaveAttribute("aria-live", "polite");
  await expect(live.locator(".md-phon-verdict")).toHaveCount(0);
  await expect(live.locator(".md-phon-answer")).toHaveText("听不清可以重播；选择后立即判分。");
  const nextBtn = feedback.getByRole("button", { name: "下一题" });
  await expect(nextBtn).toBeVisible();
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-ghost");
  await expect(live.getByRole("button")).toHaveCount(0);
  await expect(page.locator(".md-phon-listen-note")).toHaveText(
    "朗读依赖浏览器语音合成；无语音包时只有文字回执。",
  );

  // 页头「听辨台」锚点只在窄屏（听辨台排到拼读册之后）显示：
  // 滚到目标并把焦点交给面板，不写 URL hash。
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(jump).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await jump.click();
  await expect(listen).toBeFocused();
  expect(await page.evaluate(() => window.location.hash)).toBe("");
});

test("现代风字母解释法：听辨台朗读代表单词、判分三态、计数与下一题", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPhonetic(page);

  const audio = page.locator(".md-phon-audio");
  const status = page.locator(".md-phon-status");
  const feedback = page.locator(".md-phon-feedback");
  const live = feedback.locator(".md-phon-feedback-live");
  const options = page.locator(".md-phon-key");
  const nextBtn = feedback.getByRole("button", { name: "下一题" });

  async function playAndReadAnswer() {
    await audio.click();
    let word = "";
    await expect
      .poll(async () => {
        word = (await spoken(page)).at(-1) ?? "";
        return word;
      })
      .not.toBe("");
    const letter = WORDS[word];
    expect(letter, `朗读内容应是代表单词而不是字母：${word}`).toBeTruthy();
    expect(word.length, "朗读内容不能是单个字母").toBeGreaterThan(1);
    return { word, letter };
  }

  // 第一次播放：状态切「已播放」、播放次数 +1，播放键仍未揭示答案。
  const first = await playAndReadAnswer();
  await expect(status).toHaveAttribute("data-tone", "played");
  await expect(status.locator(".md-phon-status-text")).toHaveText("已播放 · 等待选择");
  await expect(status.locator(".md-phon-status-note")).toHaveText("第 1 次播放");
  await expect(audio.locator(".md-phon-audio-label")).toHaveText("播放拼读单词");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["0", "0"]);

  // 再播一次：计数文案变「第 2 次播放」；答对。
  await audio.click();
  await expect(status.locator(".md-phon-status-note")).toHaveText("第 2 次播放");
  await page.getByRole("button", { name: `选择字母 ${first.letter}` }).click();

  await expect(status).toHaveAttribute("data-tone", "right");
  await expect(status.locator(".md-phon-status-text")).toHaveText("回答正确");
  await expect(status.locator(".md-phon-status-note")).toHaveText("继续下一题，或再听一次");
  await expect(feedback).toHaveAttribute("data-tone", "right");
  await expect(live.locator(".md-phon-verdict")).toHaveText("回答正确");
  await expect(live.locator(".md-phon-answer")).toHaveText(
    `${first.word} 代表 ${first.letter}`,
  );
  for (const key of await options.all()) {
    await expect(key).toBeDisabled();
  }
  const rightKey = page.getByRole("button", { name: `选择字母 ${first.letter}` });
  expect(await rightKey.getAttribute("class")).toContain("md-phon-key--right");
  for (const letter of await options.locator(".md-phon-key-letter").allTextContents()) {
    if (letter === first.letter) continue;
    const key = page.getByRole("button", { name: `选择字母 ${letter}` });
    expect(await key.getAttribute("class")).toContain("md-phon-key--muted");
  }
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["1", "0"]);
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-accent");
  await expect(nextBtn).toBeFocused();
  await expect(audio.locator(".md-phon-audio-label")).toHaveText("再听一次");

  // 下一题：复位状态与选项，计数保留，焦点回到播放键。
  await nextBtn.click();
  await expect(status).toHaveAttribute("data-tone", "idle");
  await expect(status.locator(".md-phon-status-text")).toHaveText("待播放");
  await expect(status.locator(".md-phon-status-note")).toHaveText("点击下方播放一个拼读词");
  await expect(feedback).toHaveAttribute("data-tone", "idle");
  await expect(live.locator(".md-phon-verdict")).toHaveCount(0);
  await expect(live.locator(".md-phon-answer")).toHaveText("听不清可以重播；选择后立即判分。");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["1", "0"]);
  await expect(audio.locator(".md-phon-audio-label")).toHaveText("播放拼读单词");
  await expect(audio).toBeFocused();
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-ghost");
  for (const letter of await options.locator(".md-phon-key-letter").allTextContents()) {
    const key = page.getByRole("button", { name: `选择字母 ${letter}` });
    await expect(key).toBeEnabled();
    const cls = (await key.getAttribute("class")) ?? "";
    expect(cls).not.toContain("md-phon-key--");
  }

  // 答错：选中键红、正确键绿、其余退为次要色；判定带写「你的选择 / 正确答案 / 单词」。
  const second = await playAndReadAnswer();
  const chosen = (
    await options.locator(".md-phon-key-letter").allTextContents()
  ).find((l) => l !== second.letter);
  expect(chosen).toBeTruthy();
  await page.getByRole("button", { name: `选择字母 ${chosen}` }).click();

  await expect(status).toHaveAttribute("data-tone", "wrong");
  await expect(status.locator(".md-phon-status-text")).toHaveText("回答错误");
  await expect(status.locator(".md-phon-status-note")).toHaveText("正确答案已标绿，可再听一次");
  await expect(feedback).toHaveAttribute("data-tone", "wrong");
  await expect(live.locator(".md-phon-verdict")).toHaveText("回答错误");
  await expect(live.locator(".md-phon-answer")).toHaveText(
    `你的选择 ${chosen} · 正确答案 ${second.letter} · ${second.word}`,
  );
  const chosenKey = page.getByRole("button", { name: `选择字母 ${chosen}` });
  const correctKey = page.getByRole("button", { name: `选择字母 ${second.letter}` });
  expect(await chosenKey.getAttribute("class")).toContain("md-phon-key--wrong");
  expect(await correctKey.getAttribute("class")).toContain("md-phon-key--right");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["1", "1"]);
  expect(await nextBtn.getAttribute("class")).toContain("md-btn-accent");
  await expect(nextBtn).toBeFocused();

  // 键盘 Enter 走「下一题 → 焦点回播放键」。
  await page.keyboard.press("Enter");
  await expect(audio).toBeFocused();
  await expect(status).toHaveAttribute("data-tone", "idle");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["1", "1"]);

  // 刷新清零（本轮只在内存）。
  await page.reload();
  await page.waitForSelector(".md-phon-page");
  await expect(page.locator(".md-phon-score-item b")).toHaveText(["0", "0"]);
  await expect(page.locator(".md-phon-status")).toHaveAttribute("data-tone", "idle");
});

test("现代风字母解释法：三语 × 多档宽度版式与不溢出", async ({ page }) => {
  const langs = [
    {
      code: "zh",
      title: "字母解释法",
      count: "26 个字母 · 26 个拼读词 · 听辨 4 选 1",
      listenMeta: "26 个词 · 4 选 1",
      manualMeta: "26 个拼读词 · 点击任意行朗读",
      jump: "听辨台",
    },
    {
      code: "en",
      title: "Phonetic Alphabet",
      count: "26 letters · 26 spelling words · listening · 4 choices",
      listenMeta: "26 words · 4 choices",
      manualMeta: "26 spelling words · click any row to hear it",
      jump: "Listening bench",
    },
    {
      code: "es",
      title: "Alfabeto fonético",
      count: "26 letras · 26 palabras de deletreo · escucha · 1 de 4",
      listenMeta: "26 palabras · 1 de 4",
      manualMeta: "26 palabras de deletreo · pulsa cualquier fila para oírla",
      jump: "Mesa de escucha",
    },
  ];

  const widths = [1440, 1024, 1023, 800, 720, 640, 390, 320] as const;

  for (const { code, title, count, listenMeta, manualMeta, jump } of langs) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/phonetic");
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.reload();
    await page.waitForSelector(".md-phon-page");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe(code === "zh" ? "zh-CN" : code);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator(".md-phon-count")).toHaveText(count);
    await expect(page.locator(".md-phon-listen .md-panel-head-meta")).toHaveText(listenMeta);
    await expect(page.locator(".md-phon-manual .md-panel-head-meta")).toHaveText(manualMeta);
    await expect(page.locator(".md-phon-jump")).toHaveText(jump);
    await expect(page.locator(".md-phon-scope")).not.toContainText("{}");

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const listenMetaEl = q(".md-phon-listen .md-panel-head-meta");
        const manualMetaEl = q(".md-phon-manual .md-panel-head-meta");
        const ledeEl = q(".md-lede");
        const jumpEl = q(".md-phon-jump");
        const jumpRect = jumpEl.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(ledeEl);
        const ledeJumpOverlap = [...range.getClientRects()].some(
          (r) =>
            r.right > jumpRect.left
            && r.left < jumpRect.right
            && r.bottom > jumpRect.top
            && r.top < jumpRect.bottom,
        );
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          gridCols: cs(".md-phon-grid").gridTemplateColumns.split(" ").length,
          listenW: Math.round(q(".md-phon-listen").getBoundingClientRect().width),
          sidePos: cs(".md-phon-side-sticky").position,
          listenBody: cs(".md-phon-listen-body").display,
          listenBodyCols: cs(".md-phon-listen-body").gridTemplateColumns.split(" ").length,
          listenPadLeft: cs(".md-phon-listen").paddingLeft,
          listenBodyPadTop: cs(".md-phon-listen > .md-panel-body").paddingTop,
          usageBodyCols: cs(".md-phon-usage-body").gridTemplateColumns.split(" ").length,
          rowCols: cs(".md-phon-row").gridTemplateColumns.split(" ").length,
          rowNoDisplay: cs(".md-phon-no").display,
          rowH: Math.round(q(".md-phon-row").getBoundingClientRect().height),
          headActionsDisplay: cs(".md-page-head-actions").display,
          jumpDisplay: cs(".md-phon-jump").display,
          ledeJumpOverlap,
          scopeDisplay: cs(".md-phon-scope").display,
          footDisplay: cs(".md-phon-usage-foot").display,
          manualMetaDisplay: getComputedStyle(manualMetaEl).display,
          listenMetaDisplay: getComputedStyle(listenMetaEl).display,
          listenMetaPos: getComputedStyle(listenMetaEl).position,
        };
      });

      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(1);
      // 网格项会把 inline-flex 块化，计算值显示为 flex。
      expect(layout.jumpDisplay, `${code} @ ${width}`).toBe(width >= 1024 ? "none" : "flex");
      expect(layout.ledeJumpOverlap, `${code} @ ${width} 副标题不能伸到「听辨台」锚点下面`).toBe(false);
      if (width >= 1024) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
        expect(layout.gridCols, `${code} @ ${width}`).toBe(2);
        expect(layout.listenW, `${code} @ ${width}`).toBe(360);
        expect(layout.sidePos, `${code} @ ${width}`).toBe("sticky");
        expect(layout.usageBodyCols, `${code} @ ${width}`).toBe(2);
      } else if (width >= 900) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
        expect(layout.gridCols, `${code} @ ${width}`).toBe(1);
        expect(layout.sidePos, `${code} @ ${width}`).toBe("static");
        expect(layout.listenBody, `${code} @ ${width}`).toBe("grid");
        expect(layout.listenBodyCols, `${code} @ ${width}`).toBe(2);
        expect(layout.usageBodyCols, `${code} @ ${width}`).toBe(2);
      } else if (width >= 720) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
        expect(layout.gridCols, `${code} @ ${width}`).toBe(1);
        expect(layout.listenBody, `${code} @ ${width}`).toBe("grid");
        expect(layout.listenBodyCols, `${code} @ ${width}`).toBe(2);
        expect(layout.rowNoDisplay, `${code} @ ${width}`).not.toBe("none");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(5);
        expect(layout.usageBodyCols, `${code} @ ${width}`).toBe(1);
      } else if (width >= 640) {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("26px");
        expect(layout.rowNoDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(3);
        expect(layout.rowH, `${code} @ ${width}`).toBeGreaterThanOrEqual(54);
        expect(layout.listenBody, `${code} @ ${width}`).toBe("flex");
        expect(layout.listenPadLeft, `${code} @ ${width}`).toBe("14px");
        expect(layout.listenBodyPadTop, `${code} @ ${width}`).toBe("14px");
        expect(layout.headActionsDisplay, `${code} @ ${width}`).not.toBe("none");
        expect(layout.scopeDisplay, `${code} @ ${width}`).not.toBe("none");
        expect(layout.footDisplay, `${code} @ ${width}`).not.toBe("none");
        expect(layout.manualMetaDisplay, `${code} @ ${width}`).not.toBe("none");
      } else {
        expect(layout.titleSize, `${code} @ ${width}`).toBe("24px");
        expect(layout.rowNoDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.rowCols, `${code} @ ${width}`).toBe(3);
        expect(layout.rowH, `${code} @ ${width}`).toBeGreaterThanOrEqual(54);
        expect(layout.listenBody, `${code} @ ${width}`).toBe("flex");
        expect(layout.listenPadLeft, `${code} @ ${width}`).toBe("12px");
        expect(layout.listenBodyPadTop, `${code} @ ${width}`).toBe("12px");
        expect(layout.headActionsDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.scopeDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.footDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.manualMetaDisplay, `${code} @ ${width}`).toBe("none");
        expect(layout.listenMetaDisplay, `${code} @ ${width}`).not.toBe("none");
        expect(layout.listenMetaPos, `${code} @ ${width}`).toBe("static");
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    expect(mainText).not.toContain("undefined");
  }
});

test("现代风字母解释法：深浅色静置与作答后零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPhonetic(page);
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-phon-page");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const idle = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const idleSummary = idle.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(idleSummary, `${theme} idle`).toBe("");

    await page.locator(".md-phon-key").first().click();
    await expect(page.locator(".md-phon-feedback")).not.toHaveAttribute("data-tone", "idle");
    await settleFrames(page);
    const answered = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const answeredSummary = answered.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(answeredSummary, `${theme} answered`).toBe("");
  }
});

test("像素风字母解释法：保留旧卡片版式，听辨朗读代表单词", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/phonetic");
  await expect(page.locator("main h1")).toHaveText("字母解释法");
  await expect(page.locator(".md-phon-page")).toHaveCount(0);
  await expect(page.locator(".md-phon-listen")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("语音字母表");
  expect(mainText).toContain("Alfa");
  expect(mainText).toContain("读音按音节分段展示");
  expect(mainText).not.toContain("重读音节");
  await expect(page.locator('[data-slot="quiz-option"]')).toHaveCount(4);

  await page.getByRole("button", { name: "播放单词" }).click();
  const last = (await spoken(page)).at(-1) ?? "";
  expect(Object.keys(WORDS), `像素风听辨应朗读代表单词：${last}`).toContain(last);
});
