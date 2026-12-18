import AxeBuilder from "@axe-core/playwright";
import { expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风易混淆概念辨析（`/confusables`，S9 辨析对照台）。
 *
 * 覆盖：索引 + 连续辨析册（10 组 / 35 个概念 / A–D 行 / 一句话记住）、锚点跳转与
 * `data-target`、19 题判断台（等权判断键 / 判定带 / 本轮读数）、回看定位与 2s 高亮、
 * 切模式保留本轮进度、完成态与再来一轮、三语窄屏布局，以及深浅色 axe 扫描。
 * 像素风保留旧卡片版式，本文件不覆盖其契约。
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
});

const ROUTE = "/confusables";

test("现代风易混淆辨析：速查对照台、连续辨析册与索引锚点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROUTE);
  await page.waitForSelector(".md-conf");
  await waitSettled(page);

  // 页头：眉标 / 30px 标题 / 派生计数 / 副标题 / 静态标签 / 两段模式切换。
  await expect(page.getByRole("heading", { level: 1, name: "易混淆概念辨析" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / CONFUSABLES");
  await expect(page.locator(".md-conf-count")).toHaveText("10 组 · 35 个概念 · 19 道判断");
  await expect(page.locator(".md-lede")).toHaveText("考试里最容易记混的概念，一表看清差别");
  await expect(page.locator(".md-conf-static")).toHaveText("STATIC · 编译期");
  const tablist = page.getByRole("tablist", { name: "页面模式" });
  await expect(tablist).toBeVisible();
  await expect(tablist.locator('[role="tab"]')).toHaveText(["速查", "辨析练习"]);
  await expect(tablist.locator('[role="tab"][data-state="active"]')).toHaveText("速查");

  // 真实数据：组数 / 概念数 / 条目行全部从 DOM 数出来，与页头、索引、面板头一致。
  const entries = page.locator(".md-conf-entry");
  const groupCount = await entries.count();
  expect(groupCount).toBe(10);
  const rowCount = await page.locator(".md-conf-row").count();
  expect(rowCount).toBe(35);
  await expect(page.locator(".md-conf-count")).toHaveText(
    `${groupCount} 组 · ${rowCount} 个概念 · 19 道判断`,
  );

  // 索引：10 个链接、编号 01–10、概念数；第一行默认当前，面板头 meta 为 10 组。
  const indexPanel = page.locator(".md-conf-index-panel");
  await expect(indexPanel.locator(".md-panel-head-title")).toHaveText("索引 / INDEX");
  await expect(indexPanel.locator(".md-panel-head-meta")).toHaveText("10 组");
  await expect(indexPanel.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "P");
  const nav = page.getByRole("navigation", { name: "辨析条目索引" });
  await expect(nav.locator("ol > li > a.md-conf-index-row")).toHaveCount(groupCount);
  await expect(indexPanel.locator(".md-conf-index-num")).toHaveText(
    Array.from({ length: groupCount }, (_, i) => String(i + 1).padStart(2, "0")),
  );
  const rows = page.locator(".md-conf-index-row");
  await expect(rows.first()).toHaveAttribute("href", "#conf-01");
  await expect(rows.first()).toHaveAttribute("aria-label", "跳到第 1 组：dB 家族");
  await expect(rows.first()).toHaveAttribute("aria-current", "location");
  await expect(rows.nth(3)).toHaveAttribute("href", "#conf-04");
  await expect(rows.nth(3)).toHaveAttribute("aria-label", "跳到第 4 组：频率与波长");
  await expect(rows.nth(3)).not.toHaveAttribute("aria-current");
  const indexFoot = page.locator(".md-conf-index-foot");
  await expect(indexFoot).toContainText("10 组");
  await expect(indexFoot).toContainText("35 个概念");
  await expect(indexFoot).toContainText("19 道判断");
  await expect(page.locator(".md-conf-index-note")).toHaveText("静态数据 · 顺序固定");

  // 连续辨析册：一块面板、10 个 h2 组、组号 / 计数 / 常见混淆 / A–D 行 / 一句话记住。
  await expect(page.locator(".md-conf-manual .md-panel-head-title")).toHaveText(
    "辨析条目 / ENTRIES",
  );
  await expect(page.locator(".md-conf-manual .md-panel-head-meta")).toHaveText(
    "35 个概念 · 固定顺序",
  );
  await expect(entries.locator("h2.md-conf-entry-title")).toHaveCount(groupCount);
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(groupCount);
  const entryTitles = await page.locator(".md-conf-entry-title").allTextContents();
  expect(entryTitles[0]).toBe("dB 家族");
  expect(entryTitles[9]).toBe("功率 / 电压 / 电流单位");

  const entryIds = await entries.evaluateAll((els) => els.map((el) => el.id));
  expect(entryIds).toEqual(
    Array.from({ length: groupCount }, (_, i) => `conf-${String(i + 1).padStart(2, "0")}`),
  );
  for (const [i, entry] of (await entries.all()).entries()) {
    await expect(entry).toHaveAttribute("aria-labelledby", `conf-${String(i + 1).padStart(2, "0")}-title`);
    await expect(entry.locator(".md-conf-entry-back")).toBeHidden();
  }

  const firstEntry = entries.first();
  await expect(firstEntry.locator(".md-conf-entry-num")).toHaveText("01");
  await expect(firstEntry.locator(".md-conf-entry-count")).toHaveText("4 个概念");
  await expect(firstEntry.locator(".md-conf-confusion-label")).toHaveText("常见混淆");
  await expect(firstEntry.locator(".md-conf-confusion")).toContainText(
    "分不清哪个是「相对比值」、哪个是「绝对电平」、哪个是「天线增益」。",
  );
  await expect(firstEntry.locator(".md-conf-row")).toHaveCount(4);
  await expect(firstEntry.locator(".md-conf-row-key")).toHaveText(["A", "B", "C", "D"]);
  await expect(firstEntry.locator(".md-conf-row-name")).toHaveText(["dB", "dBm", "dBi", "dBd"]);
  await expect(firstEntry.locator(".md-conf-row-desc").first()).toContainText(
    "两个功率比值的对数单位，无量纲，只表示倍率关系。",
  );
  const firstTip = firstEntry.getByRole("note", { name: "一句话记住" });
  await expect(firstTip).toBeVisible();
  await expect(firstTip.locator(".md-takeaway-label")).toHaveText("一句话记住");
  await expect(firstTip).toContainText("dBi = dBd + 2.15 dB；dBm 是绝对值，dB/dBi/dBd 是比值。");

  // 设计板内部区不进产品页；速查页没有实心主按钮、没有筛选 / 折叠 / 二级详情。
  const mainText = await page.locator("main").innerText();
  for (const banned of ["DATA CONTRACT", "数据契约", "状态矩阵", "回看链路", "状态示例", "索引只做锚点跳转"]) {
    expect(mainText).not.toContain(banned);
  }
  await expect(page.locator(".md-conf-reference .md-btn-accent")).toHaveCount(0);
  await expect(page.locator(".md-conf-entry details, .md-conf-entry summary")).toHaveCount(0);
  await expect(page.locator(".md-conf-entry a, .md-conf-entry button")).toHaveCount(0);

  // 桌面版式：30px 标题、248px 索引 + 874px 辨析册、吸顶索引、三列概念行。
  const layout = await page.evaluate(() => {
    const q = (s: string) => document.querySelector(s)!;
    const cs = (s: string) => getComputedStyle(q(s));
    const rect = (s: string) => q(s).getBoundingClientRect();
    return {
      titleSize: cs(".md-article-title").fontSize,
      gridWidth: Math.round(rect(".md-conf-grid").width),
      indexWidth: Math.round(rect(".md-conf-index-panel").width),
      manualWidth: Math.round(rect(".md-conf-manual").width),
      indexPosition: cs(".md-conf-index").position,
      gridCols: cs(".md-conf-grid").gridTemplateColumns.split(" ").length,
      rowCols: cs(".md-conf-row").gridTemplateColumns.split(" ").length,
      entryTitleSize: cs(".md-conf-entry-title").fontSize,
      rowNameSize: cs(".md-conf-row-name").fontSize,
      rowDescSize: cs(".md-conf-row-desc").fontSize,
      tipBorder: cs(".md-takeaway").borderLeftWidth,
      tabH: Math.round(rect(".md-conf-mode .md-tab").height),
      tabW: Math.round(rect(".md-conf-mode .md-tab").width),
    };
  });
  expect(layout).toEqual({
    titleSize: "30px",
    gridWidth: 1136,
    indexWidth: 248,
    manualWidth: 874,
    indexPosition: "sticky",
    gridCols: 2,
    rowCols: 3,
    entryTitleSize: "20px",
    rowNameSize: "14px",
    rowDescSize: "14px",
    tipBorder: "2px",
    tabH: 30,
    tabW: 86,
  });

  // 索引只做锚点跳转：点第 4 组 → hash / data-target 左轨；当前行更新，但不显示「当前回看」。
  await rows.nth(3).click();
  await expect(page).toHaveURL(/#conf-04$/);
  await expect(rows.nth(3)).toHaveAttribute("aria-current", "location");
  await expect(rows.first()).not.toHaveAttribute("aria-current");
  const target = page.locator('.md-conf-entry[data-target="1"]');
  await expect(target).toHaveAttribute("id", "conf-04");
  await expect(target.locator(".md-conf-entry-back")).toBeHidden();
  await expect(target).not.toHaveAttribute("data-highlight", "1");
  const jump = await page.evaluate(() => {
    const el = document.querySelector('.md-conf-entry[data-target="1"]')!;
    return {
      top: Math.round(el.getBoundingClientRect().top),
      navH: Math.round(document.querySelector(".md-nav")!.getBoundingClientRect().height),
      shadow: getComputedStyle(el).boxShadow,
    };
  });
  expect(jump.top).toBeGreaterThanOrEqual(jump.navH + 12);
  expect(jump.shadow).toContain("inset");
  expect(jump.shadow).not.toBe("none");

  // 同组重复点击：滚离后再点同一条，仍回到目标组（原生锚点行为）。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await rows.nth(3).click();
  const rejump = await page.evaluate(() => {
    const el = document.querySelector('.md-conf-entry[data-target="1"]')!;
    return Math.round(el.getBoundingClientRect().top);
  });
  expect(Math.abs(rejump - jump.top)).toBeLessThanOrEqual(2);
});

test("现代风易混淆辨析：判断台作答、回看高亮、保留进度与完成态", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROUTE);
  await page.waitForSelector(".md-conf");
  await page.getByRole("tab", { name: "辨析练习" }).click();
  await page.waitForSelector(".md-conf-answer");

  // 模式切换：副标题更新；速查面板隐藏但仍在 DOM 里；练习页只有一个实心 CTA（答后才出现）。
  await expect(page.locator(".md-lede")).toHaveText("主动回忆：判断正误，答错回看辨析表");
  await expect(page.locator(".md-conf-reference")).toBeHidden();
  await expect(page.locator(".md-conf-quiz")).toBeVisible();

  // 答前：题号 / 进度轨 19 段 / 题干 / 两枚等权描边判断键；无关联组、无下一题。
  await expect(page.locator(".md-conf-drill .md-panel-head-title")).toHaveText(
    "判断训练 / RECALL DRILL",
  );
  // 判断台是本页顶级分区：标题进大纲为 h2，不再另挂一份 sr-only 副本。
  await expect(page.locator(".md-conf-drill .md-panel-head-title")).toHaveJSProperty(
    "tagName",
    "H2",
  );
  await expect(page.locator(".md-conf-drill .md-panel-head-meta")).toHaveText("第 1 / 19 题");
  await expect(page.locator(".md-conf-qcode")).toHaveText("Q 01");
  await expect(page.locator(".md-conf-statement")).toHaveText("dBi 比 dBd 大 2.15 dB。");
  await expect(page.locator(".md-conf-topic")).toHaveCount(0);
  await expect(page.locator(".md-conf-feedback")).toHaveCount(0);
  await expect(page.locator(".md-conf-next")).toHaveCount(0);
  const rail = page.locator(".md-conf-drill .md-rail");
  await expect(rail.locator(".md-rail-seg")).toHaveCount(19);
  await expect(rail).toHaveAttribute("role", "img");
  await expect(rail).toHaveAttribute("aria-label", "19 道判断：0 道正确、0 道错误、19 道未答");
  await expect(rail.locator(".md-rail-seg").first()).toHaveAttribute("data-state", "now");
  await expect(rail.locator('.md-rail-seg[data-state="todo"]')).toHaveCount(18);
  const answerButtons = page.locator(".md-conf-answer");
  await expect(answerButtons).toHaveCount(2);
  await expect(answerButtons).toHaveText(["正确", "错误"]);
  await expect(page.locator(".md-conf-answers .md-btn-line")).toHaveCount(2);
  await expect(page.locator(".md-conf-answers .md-btn-accent")).toHaveCount(0);
  await expect(page.locator(".md-conf-quiz .md-btn-accent")).toHaveCount(0);
  const session = page.locator(".md-conf-session");
  await expect(session.locator(".md-panel-head-title")).toHaveText("本轮读数 / SESSION");
  await expect(session.locator(".md-panel-head-meta")).toHaveText("固定顺序 · 19 题");
  await expect(session.locator(".md-conf-session-score")).toContainText("01");
  await expect(session.locator(".md-conf-session-score")).toContainText("/ 19");
  await expect(session.locator(".md-conf-session-counts")).toContainText("正确 0");
  await expect(session.locator(".md-conf-session-counts")).toContainText("错误 0");
  await expect(session.locator(".md-conf-session-counts")).toContainText("未答 19");
  await expect(session.locator(".md-conf-legend span")).toHaveCount(4);

  // 答错 Q1：标出「你选的 / 正确答案」，焦点到判定带，下一题成为唯一实心 CTA。
  await answerButtons.nth(1).click();
  const verdict = page.locator(".md-conf-verdict");
  await expect(verdict).toHaveAttribute("role", "status");
  await expect(verdict).toBeFocused();
  await expect(verdict).toContainText("回答错误。");
  await expect(verdict).toContainText("你的选择：错误 · 正确答案：正确");
  await expect(page.locator(".md-conf-answer")).toHaveCount(2);
  const rightKey = page.locator(".md-conf-answer--right");
  const wrongKey = page.locator(".md-conf-answer--wrong");
  await expect(rightKey).toContainText("正确");
  await expect(rightKey).toContainText("正确答案");
  await expect(rightKey).toBeDisabled();
  await expect(wrongKey).toContainText("错误");
  await expect(wrongKey).toContainText("你选的");
  await expect(wrongKey).toBeDisabled();
  await expect(page.locator(".md-conf-explain")).toHaveText(
    "dBi 以理想点源为基准，dBd 以半波振子为基准，两者相差 2.15 dB。",
  );
  await expect(page.locator(".md-conf-related")).toContainText("关联易混点：01 dB 家族");
  await expect(page.locator(".md-conf-next .md-btn")).toHaveClass(/md-btn-accent/);
  await expect(page.locator(".md-conf-next .md-btn")).toContainText("下一题");
  await expect(rail.locator(".md-rail-seg").first()).toHaveAttribute("data-state", "wrong");
  await expect(rail).toHaveAttribute("aria-label", "19 道判断：0 道正确、1 道错误、18 道未答");
  await expect(session.locator(".md-conf-session-counts")).toContainText("错误 1");
  await expect(session.locator(".md-conf-session-counts")).toContainText("未答 18");
  await expect(page.locator(".md-conf-topic")).toContainText("关联易混点：01 · dB 家族");

  // 下一题：焦点回到新题干；进度轨第 2 段为当前，题头不提前提示关联组。
  await page.locator(".md-conf-next .md-btn").click();
  await expect(page.locator(".md-conf-statement")).toBeFocused();
  await expect(page.locator(".md-conf-qcode")).toHaveText("Q 02");
  await expect(page.locator(".md-conf-drill .md-panel-head-meta")).toHaveText("第 2 / 19 题");
  await expect(page.locator(".md-conf-statement")).toHaveText("dBm 是一个无量纲的比值单位。");
  await expect(rail.locator(".md-rail-seg").nth(0)).toHaveAttribute("data-state", "wrong");
  await expect(rail.locator(".md-rail-seg").nth(1)).toHaveAttribute("data-state", "now");
  await expect(page.locator(".md-conf-topic")).toHaveCount(0);
  await expect(page.locator(".md-conf-feedback")).toHaveCount(0);

  // 答对 Q2：正确键标绿并写「你选的 · 正确答案」；计数 1 / 1 / 17。
  await page.locator(".md-conf-answer").nth(1).click();
  await expect(page.locator(".md-conf-verdict")).toContainText("回答正确！");
  await expect(page.locator(".md-conf-verdict")).toContainText(
    "你的选择：错误 · 正确答案：错误",
  );
  await expect(page.locator(".md-conf-answer--right")).toContainText("你选的");
  await expect(page.locator(".md-conf-answer--right")).toContainText("正确答案");
  await expect(page.locator(".md-conf-answer--wrong")).toHaveCount(0);
  await expect(session.locator(".md-conf-session-counts")).toContainText("正确 1");
  await expect(session.locator(".md-conf-session-counts")).toContainText("错误 1");
  await expect(session.locator(".md-conf-session-counts")).toContainText("未答 17");
  await expect(rail.locator(".md-rail-seg").nth(0)).toHaveAttribute("data-state", "wrong");
  await expect(rail.locator(".md-rail-seg").nth(1)).toHaveAttribute("data-state", "right");

  // 回看：切速查 → 滚到第 1 组 → 高亮 + 「当前回看」2s 后清除（不写 URL）。
  await page.locator(".md-conf-review").click();
  await expect(tablistActive(page)).toHaveText("速查");
  await expect(page.locator(".md-conf-reference")).toBeVisible();
  await expect(page.locator(".md-conf-quiz")).toBeHidden();
  const reviewed = page.locator("#conf-01");
  await expect(reviewed).toHaveAttribute("data-highlight", "1");
  await expect(reviewed.locator(".md-conf-entry-back")).toBeVisible();
  await expect(reviewed.locator(".md-conf-entry-back")).toHaveText("当前回看");
  await expect(reviewed).toBeFocused();
  await expect(page.locator(".md-conf-index-row").first()).toHaveAttribute(
    "aria-current",
    "location",
  );
  // 回看后滚动到目标组（scroll-margin-top: 90px），不是只改高亮不滚。
  await expect
    .poll(async () => Math.round(await reviewed.evaluate((el) => el.getBoundingClientRect().top)))
    .toBeGreaterThanOrEqual(70);
  await expect
    .poll(async () => Math.round(await reviewed.evaluate((el) => el.getBoundingClientRect().top)))
    .toBeLessThanOrEqual(110);
  // 高亮约 2s 后清除：轮询属性消失，不用裸 sleep。
  await expect(reviewed).not.toHaveAttribute("data-highlight", "1", { timeout: 4000 });
  await expect(reviewed.locator(".md-conf-entry-back")).toBeHidden();

  // 切回练习：原题、原判定、原计数都在；本轮状态不因看速查而清零。
  await page.getByRole("tab", { name: "辨析练习" }).click();
  await expect(page.locator(".md-lede")).toHaveText("主动回忆：判断正误，答错回看辨析表");
  await expect(page.locator(".md-conf-qcode")).toHaveText("Q 02");
  await expect(page.locator(".md-conf-statement")).toHaveText("dBm 是一个无量纲的比值单位。");
  await expect(page.locator(".md-conf-verdict")).toContainText("回答正确！");
  await expect(session.locator(".md-conf-session-counts")).toContainText("正确 1");
  await expect(session.locator(".md-conf-session-counts")).toContainText("错误 1");
  await expect(page.locator(".md-conf-next .md-btn")).toBeVisible();

  // 完成一轮：Q3–Q19 依次作答；最后一题按钮改为「查看结果」→ 完成面板 + 本轮读数保留进度轨。
  await page.locator(".md-conf-next .md-btn").click();
  for (let q = 3; q <= 19; q += 1) {
    await expect(page.locator(".md-conf-qcode")).toHaveText(`Q ${String(q).padStart(2, "0")}`);
    await page.locator(".md-conf-answer").first().click();
    if (q < 19) {
      await page.locator(".md-conf-next .md-btn").click();
    }
  }
  await expect(page.locator(".md-conf-next .md-btn")).toHaveText("查看结果");
  await page.locator(".md-conf-next .md-btn").click();
  await expect(page.locator(".md-conf-drill")).toHaveCount(0);
  const result = page.locator(".md-conf-result");
  await expect(result).toBeVisible();
  const resultTitle = result.locator("#conf-result-title");
  await expect(resultTitle).toHaveText("练习完成");
  await expect(resultTitle).toHaveJSProperty("tagName", "H2");
  await expect(resultTitle).toBeFocused();
  await expect(result.locator(".md-conf-result-score")).toContainText("/ 19");
  await expect(result.locator(".md-conf-result-counts")).toContainText("共 19 题");
  await expect(result.locator(".md-conf-result-counts")).not.toContainText("未答");
  await expect(session.locator(".md-conf-session-score")).toContainText("19");
  await expect(session.locator(".md-conf-session-record .md-rail-seg")).toHaveCount(19);
  await expect(session.locator(".md-conf-session-counts")).toContainText("未答 0");
  await expect(result.locator(".md-btn-accent")).toHaveCount(1);
  await expect(page.locator(".md-conf-quiz .md-btn-accent")).toHaveCount(1);

  // 再来一轮：清零回到第 1 题，焦点回到新题干。
  await result.getByRole("button", { name: "再来一轮" }).click();
  await expect(page.locator(".md-conf-qcode")).toHaveText("Q 01");
  await expect(page.locator(".md-conf-statement")).toHaveText("dBi 比 dBd 大 2.15 dB。");
  await expect(page.locator(".md-conf-statement")).toBeFocused();
  await expect(page.locator(".md-conf-drill .md-rail-seg").first()).toHaveAttribute(
    "data-state",
    "now",
  );
  await expect(session.locator(".md-conf-session-score")).toContainText("01");
  await expect(session.locator(".md-conf-session-counts")).toContainText("未答 19");
  await expect(page.locator(".md-conf-result")).toHaveCount(0);
});

test("现代风易混淆辨析：索引 hash、深链与跨组回看只保留一份高亮", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // 深链：初始就把第 4 组标为当前行并滚到该组。
  await page.goto(`${ROUTE}#conf-04`);
  await page.waitForSelector(".md-conf");
  await settleFrames(page);
  const rows = page.locator(".md-conf-index-row");
  await expect(rows.nth(3)).toHaveAttribute("aria-current", "location");
  await expect(rows.first()).not.toHaveAttribute("aria-current");
  await expect(page.locator("#conf-04")).toHaveAttribute("data-target", "1");
  await expect(page.locator('.md-conf-entry[data-target="1"]')).toHaveCount(1);
  await expect.poll(async () => Math.round(await targetTop(page, "#conf-04"))).toBeGreaterThanOrEqual(70);
  await expect.poll(async () => Math.round(await targetTop(page, "#conf-04"))).toBeLessThanOrEqual(110);

  // 前进 / 后退：当前行与目标组高亮跟着 hash 同步。
  await rows.first().click();
  await expect(page).toHaveURL(/#conf-01$/);
  await expect(rows.first()).toHaveAttribute("aria-current", "location");
  await expect(page.locator('.md-conf-entry[data-target="1"]')).toHaveAttribute("id", "conf-01");
  await page.goBack();
  await expect(page).toHaveURL(/#conf-04$/);
  await expect(rows.nth(3)).toHaveAttribute("aria-current", "location");
  await expect(rows.first()).not.toHaveAttribute("aria-current");
  await expect(page.locator('.md-conf-entry[data-target="1"]')).toHaveAttribute("id", "conf-04");

  // 索引跳到第 4 组后去练习，答错 Q1（属第 1 组）再回看：旧 hash 被清掉，
  // 只高亮第 1 组；2s 后彻底清除（不残留目标高亮）。
  await page.getByRole("tab", { name: "辨析练习" }).click();
  await page.waitForSelector(".md-conf-answer");
  await page.locator(".md-conf-answer").nth(1).click();
  await page.locator(".md-conf-review").click();
  await expect(page).not.toHaveURL(/#conf-/);
  const first = page.locator("#conf-01");
  await expect(first).toHaveAttribute("data-highlight", "1");
  await expect(first.locator(".md-conf-entry-back")).toBeVisible();
  await expect(first).toBeFocused();
  await expect(page.locator('.md-conf-entry[data-target="1"]')).toHaveCount(0);
  await expect(rows.first()).toHaveAttribute("aria-current", "location");
  await expect(rows.nth(3)).not.toHaveAttribute("aria-current");
  await expect(first).not.toHaveAttribute("data-highlight", "1", { timeout: 4000 });
  await expect(first.locator(".md-conf-entry-back")).toBeHidden();
});

test("现代风易混淆辨析：三语 × 窄屏折叠且不横向溢出", async ({ page }) => {
  const langs = [
    { code: "zh", count: "10 组 · 35 个概念 · 19 道判断" },
    { code: "en", count: "10 groups · 35 concepts · 19 true/false questions" },
    { code: "es", count: "10 grupos · 35 conceptos · 19 preguntas V/F" },
  ];

  await page.goto(ROUTE);
  await page.waitForSelector(".md-conf");

  for (const { code, count } of langs) {
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.reload();
    await page.waitForSelector(".md-conf");

    for (const width of [800, 600, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      await expect(page.locator("main h1")).toBeVisible();

      const layout = await page.evaluate(() => {
        const q = (s: string) => document.querySelector(s)!;
        const cs = (s: string) => getComputedStyle(q(s));
        const rect = (s: string) => q(s).getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          headDir: cs(".md-conf .md-page-head-row").flexDirection,
          gridCols: cs(".md-conf-grid").gridTemplateColumns.split(" ").length,
          indexPosition: cs(".md-conf-index").position,
          indexListDir: cs(".md-conf-index-list").flexDirection,
          indexOverflowX: cs(".md-conf-index-list").overflowX,
          rowCols: cs(".md-conf-row").gridTemplateColumns.split(" ").length,
          rowKeyRow: cs(".md-conf-row-key").gridRow,
          titleSize: cs(".md-article-title").fontSize,
          tipDir: cs(".md-takeaway").flexDirection,
          modeW: Math.round(rect(".md-conf-mode").width),
          modeRight: Math.round(rect(".md-conf-mode").right),
          viewport: window.innerWidth,
          tabW: Math.round(rect(".md-conf-mode .md-tab").width),
          metaPos: cs(".md-conf-index-panel .md-panel-head-meta").position,
        };
      });

      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(0);
      expect(layout.gridCols).toBe(1);
      expect(layout.indexPosition).toBe("static");
      expect(layout.indexListDir).toBe("row");
      expect(layout.indexOverflowX).toBe("auto");
      expect(layout.metaPos).toBe("static");
      expect(layout.modeRight).toBeLessThanOrEqual(layout.viewport);
      expect(layout.tabW).toBeGreaterThanOrEqual(80);
      expect(layout.headDir).toBe("column");

      if (width >= 720) {
        expect(layout.rowCols).toBe(3);
        expect(layout.titleSize).toBe("30px");
        expect(layout.tipDir).toBe("row");
      } else {
        expect(layout.rowCols).toBe(2);
        expect(layout.rowKeyRow).toBe("1 / span 2");
        expect(layout.tipDir).toBe("column");
        expect(layout.titleSize).toBe(width < 480 ? "24px" : "26px");
      }
      if (width < 640) {
        // 模式切换整行两等分，宽度吃满版心（两侧 24px 页边距）。
        expect(Math.abs(layout.modeW - (width - 48))).toBeLessThanOrEqual(2);
        expect(Math.abs(layout.tabW * 2 + 10 - layout.modeW)).toBeLessThanOrEqual(3);
      }
    }

    // 三语总计来自真实数据，无未替换占位符 / key 泄漏。
    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    await expect(page.locator(".md-conf-count")).toHaveText(count);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    expect(mainText).not.toContain("exam.confusables");

    // 390 下进入练习：本轮读数在上、判断键仍并排两列、19 段进度轨一行不溢出。
    await page.setViewportSize({ width: 390, height: 900 });
    await page.locator(".md-conf-mode .md-tab").nth(1).click();
    await page.waitForSelector(".md-conf-drill");
    await settleFrames(page);
    const quiz = await page.evaluate(() => {
      const q = (s: string) => document.querySelector(s)!;
      const cs = (s: string) => getComputedStyle(q(s));
      const rect = (s: string) => q(s).getBoundingClientRect();
      const segs = [...document.querySelectorAll(".md-conf-drill .md-rail-seg")];
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        gridDir: cs(".md-conf-quiz-grid").flexDirection,
        sessionTop: Math.round(rect(".md-conf-session").top),
        drillTop: Math.round(rect(".md-conf-drill").top),
        answerCols: cs(".md-conf-answers").gridTemplateColumns.split(" ").length,
        answerH: Math.round(rect(".md-conf-answer").height),
        statementSize: cs(".md-conf-statement").fontSize,
        segCount: segs.length,
        segRows: new Set(segs.map((s) => Math.round(s.getBoundingClientRect().top))).size,
        railOverflow: Math.round(rect(".md-rail").right - rect(".md-conf-drill").right),
        sessionCols: cs(".md-conf-session-body").gridTemplateColumns.split(" ").length,
      };
    });
    expect(quiz.overflow, `${code} quiz @ 390`).toBeLessThanOrEqual(0);
    expect(quiz.gridDir).toBe("column");
    expect(quiz.sessionTop).toBeLessThan(quiz.drillTop);
    expect(quiz.answerCols).toBe(2);
    expect(quiz.answerH).toBe(40);
    expect(quiz.statementSize).toBe("18px");
    expect(quiz.segCount).toBe(19);
    expect(quiz.segRows).toBe(1);
    expect(quiz.railOverflow).toBeLessThanOrEqual(0);
    expect(quiz.sessionCols).toBe(2);
    await page.locator(".md-conf-mode .md-tab").nth(0).click();
    await settleFrames(page);
  }
});

test("现代风易混淆辨析：深浅色静置态零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROUTE);
  await page.waitForSelector(".md-conf");
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-conf");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const reference = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const referenceSummary = reference.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(referenceSummary, `${theme} reference`).toBe("");

    await page.getByRole("tab", { name: "辨析练习" }).click();
    await page.waitForSelector(".md-conf-answer");
    await page.locator(".md-conf-answer").nth(1).click();
    await expect(page.locator(".md-conf-verdict")).toBeVisible();
    await settleFrames(page);
    const quiz = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const quizSummary = quiz.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(quizSummary, `${theme} quiz answered`).toBe("");

    // 完成态（结果面板 + 本轮读数保留进度轨）也做 axe 扫描。
    for (let q = 2; q <= 19; q += 1) {
      await page.locator(".md-conf-next .md-btn").click();
      await expect(page.locator(".md-conf-qcode")).toHaveText(`Q ${String(q).padStart(2, "0")}`);
      await page.locator(".md-conf-answer").first().click();
    }
    await page.locator(".md-conf-next .md-btn").click();
    await expect(page.locator(".md-conf-result")).toBeVisible();
    await settleFrames(page);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const resultSummary = result.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(resultSummary, `${theme} result`).toBe("");
  }
});

test("现代风易混淆辨析：减少动态偏好下动效降级", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(ROUTE);
  await page.waitForSelector(".md-conf");
  await page.getByRole("tab", { name: "辨析练习" }).click();
  await page.locator(".md-conf-answer").nth(1).click();
  await expect(page.locator(".md-conf-feedback")).toBeVisible();
  const styles = await page.evaluate(() => {
    const cs = (s: string) => getComputedStyle(document.querySelector(s)!);
    return {
      feedbackAnimMs: parseFloat(cs(".md-conf-feedback").animationDuration) * 1000,
      feedbackIter: cs(".md-conf-feedback").animationIterationCount,
      railTransMs: parseFloat(cs(".md-rail-seg").transitionDuration) * 1000,
    };
  });
  expect(styles.feedbackAnimMs).toBeLessThanOrEqual(1.5);
  expect(styles.feedbackIter).toBe("1");
  expect(styles.railTransMs).toBeLessThanOrEqual(1.5);
});

function tablistActive(page: import("@playwright/test").Page) {
  return page.locator('.md-conf-mode [role="tab"][data-state="active"]');
}

function targetTop(page: import("@playwright/test").Page, selector: string) {
  return page.locator(selector).evaluate((el) => el.getBoundingClientRect().top);
}
