import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风术语表（`/glossary`，S9 词条检索台）。
 *
 * 覆盖：页头派生计数 / 44px 检索条 / 236px 吸顶分类索引 / 连续词条册（编号、术语、
 * 英文全称、解释、别名与参见、题库读数三列）、搜索防抖与清空、分类与只看英文缩写、
 * 空态与清空筛选、参见跳转（关闭缩写并滚到词条册）、加载更多、三档响应式与 axe 扫描。
 * 像素风保留旧卡片版式，本文件只做冒烟。
 */

async function openGlossary(page: Page, url = "/glossary") {
  await page.goto(url);
  await page.waitForSelector(".md-gloss-entry");
  await waitSettled(page);
}

async function statusText(page: Page) {
  return (await page.locator(".md-gloss-result-count").innerText()).trim();
}

async function statusCount(page: Page) {
  return Number((await statusText(page)).replace(/\D/g, ""));
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "zh");
  });
});

test("现代风术语表：页头、检索条、分类索引与连续词条册按真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGlossary(page);

  // 页头：眉标 / 30px 标题 / 派生总量 / 副标题 / 范围说明 + 静态标签。
  await expect(page.getByRole("heading", { level: 1, name: "术语表" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / GLOSSARY");
  await expect(page.locator(".md-gloss-count")).toHaveText("359 条术语 · 170 条英文缩写 · 9 个分类");
  await expect(page.locator(".md-lede")).toHaveText("业余无线电常用术语 · 英文缩写 · 通俗解释");
  await expect(page.locator(".md-gloss-scope-line")).toContainText("按分类浏览，或用关键词检索");
  await expect(page.locator(".md-gloss-head-side .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · INDEX",
  ]);
  expect(
    await page.locator(".md-page-head h1").evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "标题 30px",
  ).toBe(30);

  // 检索条：44px 搜索框 + 只看英文缩写（170）+ 口径注。
  const search = page.locator(".md-gloss-search");
  await expect(search.locator("input")).toHaveAttribute("type", "search");
  await expect(search.locator("input")).toHaveAttribute("placeholder", "搜索术语 / 缩写 / 解释…");
  await expect(search.locator("input")).toHaveAttribute("aria-label", "搜索术语");
  expect(Math.round((await search.boundingBox())!.height), "搜索框 44px").toBe(44);
  const abbrChip = page.locator(".md-gloss-abbr-desktop button");
  await expect(abbrChip).toContainText("只看英文缩写");
  await expect(abbrChip.locator(".md-chip-count")).toHaveText("170");
  await expect(abbrChip).toHaveAttribute("aria-pressed", "false");
  // 聚焦只换外框描边，输入本身不另画一层虚线焦点框（设计板 `.s9-gloss-search-input` 的 outline: 0）。
  await search.locator("input").focus();
  expect(
    await search.locator("input").evaluate((el) => getComputedStyle(el).outlineStyle),
    "搜索框聚焦不出现内层焦点框",
  ).toBe("none");
  await expect(page.locator(".md-gloss-query-note")).toHaveText("输入即筛 · 本地静态数据");
  await expect(page.locator(".md-gloss-cat-chips")).toBeHidden();
  await expect(page.locator(".md-gloss-query")).toHaveJSProperty("tagName", "DIV");

  // 分类索引：236px 吸顶左栏，10 行（00 + 9 类）含真实计数，底部三行总量与口径注。
  const rail = page.locator(".md-gloss-rail");
  await expect(rail.locator(".md-panel-head-title")).toHaveText("分类 / CATEGORIES");
  await expect(rail.locator(".md-panel-head-meta")).toHaveText("筛选");
  expect(Math.round((await rail.boundingBox())!.width), "左栏 236px").toBe(236);
  const rows = rail.locator(".md-gloss-cat-row");
  await expect(rows).toHaveCount(10);
  await expect(rows.locator(".md-gloss-cat-no")).toHaveText([
    "00",
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
    "09",
  ]);
  await expect(rows.locator(".md-gloss-cat-name")).toHaveText([
    "全部术语",
    "无线电法规与管理",
    "频率与波段",
    "通联程序与规范",
    "调制方式与数字通信",
    "收发设备与技术指标",
    "天线与馈线",
    "电波传播与卫星",
    "电子电工基础",
    "安全与电磁防护",
  ]);
  await expect(rows.locator(".md-gloss-cat-count")).toHaveText([
    "359",
    "20",
    "21",
    "18",
    "51",
    "68",
    "47",
    "49",
    "66",
    "19",
  ]);
  await expect(rows.first()).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(1)).toHaveAttribute("aria-pressed", "false");
  expect(Math.round((await rows.first().boundingBox())!.height), "分类行高 34px").toBe(34);
  await expect(rail.locator(".md-gloss-rail-stat")).toHaveText([
    "术语总数359",
    "英文缩写170",
    "分类9",
  ]);
  await expect(rail.locator(".md-gloss-note")).toHaveText("分类只筛选当前词条，不改变搜索词。");

  // 词条册：面板头 / 结果条 / 60 行三列词条。
  const panel = page.locator(".md-gloss-list-panel");
  await expect(panel.locator(".md-panel-head-title")).toHaveText("词条 / ENTRIES");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText("359 条 · 9 类 · 相关度优先");
  await expect(page.locator(".md-gloss-result-count")).toHaveText("匹配 359 条");
  await expect(page.locator(".md-gloss-result-count")).toHaveAttribute("role", "status");
  await expect(page.locator(".md-gloss-result-den")).toHaveText("/ 359");
  await expect(page.locator(".md-gloss-scope")).toHaveText("全部术语");
  await expect(page.locator(".md-gloss-result-sort")).toHaveText("相关度优先 · 同分按分类");
  expect(Math.round((await page.locator(".md-gloss-result").boundingBox())!.height), "结果条 39px").toBe(39);

  const entries = page.locator(".md-gloss-entry");
  await expect(entries).toHaveCount(60);
  const first = entries.first();
  await expect(first).toHaveJSProperty("tagName", "ARTICLE");
  await expect(first.locator(".md-gloss-no")).toHaveText("01");
  await expect(first.locator(".md-gloss-term")).toHaveText("业余业务");
  await expect(first.locator(".md-gloss-cat")).toContainText("无线电法规与管理");
  await expect(first.locator(".md-gloss-en")).toHaveText(/^amateur service$/i);
  await expect(first.locator(".md-gloss-en")).toHaveCSS("text-transform", "uppercase");
  await expect(first.locator(".md-gloss-desc")).toContainText("国际电联定义的一种无线电业务");
  await expect(first.locator(".md-gloss-hits-label")).toHaveText("题库出现");
  const hits = first.locator(".md-gloss-hit");
  await expect(hits).toHaveCount(3);
  await expect(hits.locator(".md-gloss-hit-key")).toHaveText(["A 类", "B 类", "C 类"]);
  await expect(hits.locator(".md-gloss-hit-n")).toHaveText(["61", "66", "65"]);
  await expect(hits.first()).toHaveAttribute("href", /\/browse\?bank=A&q=/);
  // 读屏名与 title 同口径（common.view-questions-containing-in）。
  await expect(hits.first()).toHaveAttribute(
    "aria-label",
    "查看 A 类题库中包含「业余业务」的 61 道题",
  );
  await expect(hits.first()).toHaveAttribute(
    "title",
    "查看 A 类题库中包含「业余业务」的 61 道题",
  );

  // 行内三列：40px 编号 / 自适应主列 / 172px 题库读数；术语 18px、解释 13.5px 正文色。
  const metrics = await first.evaluate((el) => {
    const cs = getComputedStyle(el);
    const desc = getComputedStyle(el.querySelector(".md-gloss-desc")!);
    const pageEl = getComputedStyle(document.querySelector(".md-gloss-page")!);
    return {
      columns: cs.gridTemplateColumns.split(" ").map((v) => Math.round(parseFloat(v))),
      term: parseFloat(getComputedStyle(el.querySelector(".md-gloss-term")!).fontSize),
      desc: parseFloat(desc.fontSize),
      descLine: desc.lineHeight,
      descColor: desc.color,
      fg: pageEl.color,
      en: parseFloat(getComputedStyle(el.querySelector(".md-gloss-en")!).fontSize),
      no: parseFloat(getComputedStyle(el.querySelector(".md-gloss-no")!).fontSize),
    };
  });
  expect(metrics.columns[0], "编号列 40px").toBe(40);
  expect(metrics.columns[2], "题库读数 172px").toBe(172);
  expect(metrics.term, "术语 18px").toBe(18);
  expect(metrics.desc, "解释 13.5px").toBe(13.5);
  expect(metrics.descColor, "解释用正文色，不是 muted").toBe(metrics.fg);
  expect(metrics.en, "英文全称 10.5px").toBe(10.5);
  expect(metrics.no, "编号 11px").toBe(11);

  await expect(page.locator(".md-gloss-list-foot")).toHaveText(
    "静态词条 · 每批 60 条 · 题库题数在首帧后分批统计；不写 URL / 存储。",
  );

  // 条目带缩写与别名时都展示出来（国际电信联盟 / ITU / 国际电联）。
  const itU = page.locator(".md-gloss-entry").filter({ hasText: "国际电信联盟" }).first();
  await expect(itU.locator(".md-gloss-abbr")).toHaveText("ITU");
  await expect(itU.locator(".md-gloss-meta")).toContainText("又称");
  await expect(itU.locator(".md-gloss-alias")).toContainText("国际电联");
  // 搜索 PEP 后看「参见」行（PEP → 峰包功率）。
  await page.getByPlaceholder("搜索术语 / 缩写 / 解释…").fill("PEP");
  await expect(page.locator(".md-gloss-entry")).toHaveCount(2);
  const pep = page
    .locator(".md-gloss-entry")
    .filter({ has: page.locator("h3.md-gloss-term", { hasText: /^PEP$/ }) });
  await expect(pep.locator(".md-gloss-see")).toContainText("参见");
  await expect(pep.locator(".md-gloss-jump")).toContainText("峰包功率");
});

test("现代风术语表：搜索防抖、分类、只看英文缩写与计数同步", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGlossary(page);
  const input = page.locator(".md-gloss-search input");

  // 搜索：输入后有清空按钮，结果按相关度排序（完全匹配在前）。
  await input.fill("驻波比");
  await expect(page.locator(".md-gloss-result-count")).not.toHaveText("匹配 359 条");
  await expect.poll(() => statusCount(page)).toBeLessThan(359);
  await expect(page.locator(".md-gloss-term").first()).toHaveText("驻波比");
  const clear = page.locator(".md-gloss-search .md-input-clear");
  await expect(clear).toBeVisible();
  await expect(clear).toHaveAttribute("aria-label", "清空搜索");
  await clear.click();
  await expect(input).toHaveValue("");
  await expect.poll(() => statusCount(page)).toBe(359);
  await expect.poll(() => input.evaluate((el) => document.activeElement === el)).toBe(true);

  // 分类筛选只改集合、不清搜索词。
  await input.fill("天线");
  await expect.poll(() => statusCount(page)).toBeLessThan(359);
  const withQuery = await statusCount(page);
  await page.locator(".md-gloss-rail .md-gloss-cat-row", { hasText: "天线与馈线" }).click();
  await expect(page.locator(".md-gloss-scope")).toHaveText("天线与馈线");
  await expect(page.locator("#glossary-q")).toHaveValue("天线");
  await expect.poll(() => statusCount(page)).toBeLessThanOrEqual(withQuery);
  await expect(page.locator(".md-gloss-cat-row[aria-pressed=\"true\"]")).toContainText("天线与馈线");
  await expect(page.locator(".md-gloss-rail .md-gloss-cat-row").nth(6)).toHaveAttribute("aria-pressed", "true");

  // 清空搜索后，分类仍保留（47 条）。
  await page.locator(".md-gloss-search .md-input-clear").click();
  await expect(page.locator(".md-gloss-scope")).toHaveText("天线与馈线");
  await expect.poll(() => statusCount(page)).toBe(47);
  // 筛选换了集合后编号必须按当前结果位置重排（01..47），不能停用筛选前的行号。
  await expect
    .poll(async () => {
      const nums = await page.locator(".md-gloss-no").allInnerTexts();
      return nums.length === 47 && nums.every((v, i) => v === String(i + 1).padStart(2, "0"));
    })
    .toBe(true);
  await page.locator(".md-gloss-rail .md-gloss-cat-row", { hasText: "全部术语" }).click();

  // 只看英文缩写：170 条，分类计数同步变成 4/10/7/34/34/19/17/37/8。
  const abbrChip = page.locator(".md-gloss-abbr-desktop button");
  await abbrChip.click();
  await expect(abbrChip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => statusCount(page)).toBe(170);
  await expect(page.locator(".md-gloss-result-den")).toHaveText("/ 170");
  await expect(page.locator(".md-gloss-rail .md-gloss-cat-count")).toHaveText([
    "170",
    "4",
    "10",
    "7",
    "34",
    "34",
    "19",
    "17",
    "37",
    "8",
  ]);
  await expect(page.locator(".md-gloss-entry").first().locator(".md-gloss-abbr")).toBeVisible();
  await abbrChip.click();
  await expect(abbrChip).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => statusCount(page)).toBe(359);
});

test("现代风术语表：空态清空筛选、参见跳转关闭缩写并滚到词条册、加载更多", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGlossary(page);
  const input = page.locator(".md-gloss-search input");

  // 空态：匹配 0、红灯、标题 + 解释 + 清空筛选；清空筛选复位三个状态并把焦点还给搜索框。
  await page.locator(".md-gloss-rail .md-gloss-cat-row", { hasText: "无线电法规与管理" }).click();
  await page.locator(".md-gloss-abbr-desktop button").click();
  await input.fill("这个词肯定不存在");
  await expect(page.locator(".md-gloss-result-count")).toHaveText("匹配 0 条");
  await expect(page.locator(".md-gloss-result-lamp")).toHaveAttribute("data-tone", "empty");
  await expect(page.locator(".md-gloss-entry")).toHaveCount(0);
  await expect(page.locator(".md-gloss-empty h3")).toHaveText("没有匹配的术语");
  await expect(page.locator(".md-gloss-empty p")).toContainText("试试更短的词");
  await page.locator(".md-gloss-empty button", { hasText: "清空筛选" }).click();
  await expect.poll(() => statusCount(page)).toBe(359);
  await expect(input).toHaveValue("");
  await expect(page.locator(".md-gloss-scope")).toHaveText("全部术语");
  await expect(page.locator(".md-gloss-abbr-desktop button")).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => input.evaluate((el) => document.activeElement === el)).toBe(true);
  await expect(page.locator(".md-gloss-result-lamp")).toHaveAttribute("data-tone", "live");

  // 参见跳转：只看英文缩写下搜 PEP，点「参见 峰包功率」→ 关闭缩写、分类回全部、滚到词条册。
  await page.locator(".md-gloss-abbr-desktop button").click();
  await input.fill("PEP");
  await expect.poll(() => statusCount(page)).toBe(2);
  await page.locator(".md-gloss-jump").click();
  await expect(input).toHaveValue("峰包功率");
  await expect(page.locator(".md-gloss-abbr-desktop button")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".md-gloss-scope")).toHaveText("全部术语");
  await expect(page.locator(".md-gloss-term").first()).toHaveText("峰包功率");
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.classList.contains("md-gloss-list-panel")))
    .toBe(true);
  const panelTop = await page.locator(".md-gloss-list-panel").evaluate((el) => el.getBoundingClientRect().top);
  expect(panelTop, "跳转后词条册落在视口内").toBeGreaterThanOrEqual(0);
  expect(panelTop).toBeLessThan(300);

  // 加载更多：每批 60；按钮文案带已显示 / 总数；全部显示后隐藏。
  await input.fill("");
  await expect.poll(() => statusCount(page)).toBe(359);
  await expect(page.locator(".md-gloss-more button")).toHaveText("加载更多（已显示 60 / 359）");
  await page.locator(".md-gloss-more button").click();
  await expect(page.locator(".md-gloss-entry")).toHaveCount(120);
  await expect(page.locator(".md-gloss-more button")).toHaveText("加载更多（已显示 120 / 359）");
  for (let i = 0; i < 4; i += 1) {
    await page.locator(".md-gloss-more button").click();
  }
  await expect(page.locator(".md-gloss-entry")).toHaveCount(359);
  await expect(page.locator(".md-gloss-more")).toHaveCount(0);
});

test("现代风术语表：?q= 定位、窄屏分类横滑条与多语言无溢出", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGlossary(page, "/glossary?q=%E9%A9%BB%E6%B3%A2%E6%AF%94");
  await expect(page.locator(".md-gloss-search input")).toHaveValue("驻波比");
  await expect.poll(() => statusCount(page)).toBeLessThan(359);
  await expect(page.locator(".md-gloss-term").first()).toHaveText("驻波比");

  // 清空后看窄屏结构：左栏收起、分类横滑条常驻、词条行两列堆叠、题库读数横排。
  await page.locator(".md-gloss-search .md-input-clear").click();
  await expect.poll(() => statusCount(page)).toBe(359);
  await expect(page.locator(".md-gloss-rail")).toBeHidden();
  const chips = page.locator(".md-gloss-cat-chips");
  await expect(chips).toBeVisible();
  const mobileAbbr = chips.locator(".md-gloss-mobile-abbr button");
  await expect(mobileAbbr).toHaveText(/只看缩写\s*170/);
  await expect(mobileAbbr).toHaveAttribute("aria-label", "只看英文缩写");
  expect(await chips.locator(".md-gloss-cat-chips-scroll").evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const first = page.locator(".md-gloss-entry").first();
  await expect(first).toBeVisible();
  const mobile = await first.evaluate((el) => {
    const cs = getComputedStyle(el);
    const hits = el.querySelector(".md-gloss-hits")!;
    return {
      cols: cs.gridTemplateColumns.split(" ").length,
      hitsDir: getComputedStyle(hits).flexDirection,
      hitsBorder: getComputedStyle(hits).borderTopStyle,
    };
  });
  expect(mobile.cols, "窄屏词条行两列").toBe(2);
  expect(mobile.hitsDir, "题库读数横排在释义下方").toBe("row");
  expect(mobile.hitsBorder, "题库读数上方虚线分隔").toBe("dashed");
  await expect(page.locator(".md-gloss-scope-line")).toBeHidden();
  await expect(page.locator(".md-gloss-page .md-page-head-actions")).toBeHidden();
  expect(
    Math.round((await page.locator(".md-gloss-search").boundingBox())!.height),
    "窄屏搜索框 42px",
  ).toBe(42);
  const firstTop = (await first.boundingBox())!.y;
  expect(firstTop, "390 首屏能看到第一条词条").toBeLessThan(844);

  // 分类横滑条在窄屏可选：点「无线电法规与管理」只筛集合，横向滚动不撑宽整页。
  await chips.getByRole("radio", { name: /无线电法规与管理/ }).click();
  await expect.poll(() => statusCount(page)).toBe(20);
  await expect(page.locator(".md-gloss-result-sort")).toBeHidden();

  // 360 / 390 / 480 / 720 / 1024 / 1440 各档无整页横向溢出；1024 才出现桌面左栏。
  await chips.getByRole("radio", { name: /全部术语/ }).click();
  await expect.poll(() => statusCount(page)).toBe(359);
  for (const width of [360, 390, 480, 720, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await settleFrames(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `@${width} 横向溢出`).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 1023, height: 900 });
  await expect(page.locator(".md-gloss-rail")).toBeHidden();
  await expect(page.locator(".md-gloss-cat-chips")).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.locator(".md-gloss-rail")).toBeVisible();
  await expect(page.locator(".md-gloss-cat-chips")).toBeHidden();

  // 英文 / 西文：派生总量与面板头走词典，不残留语义 key。
  await page.setViewportSize({ width: 390, height: 900 });
  for (const [code, summary] of [
    ["en", "359 terms · 170 English abbreviations · 9 categories"],
    ["es", "359 términos · 170 abreviaturas en inglés · 9 categorías"],
  ] as const) {
    await page.addInitScript((c) => localStorage.setItem("locale", c), code);
    await page.reload();
    await page.waitForSelector(".md-gloss-entry");
    await waitSettled(page);
    await expect(page.locator(".md-gloss-count")).toHaveText(summary);
    await expect(page.locator("body")).not.toContainText("knowledge.glossary");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${code} 横向溢出`).toBeLessThanOrEqual(1);
  }
});

test("现代风术语表：空态与移动端无 axe 违规（深色）", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openGlossary(page);
  await page.locator(".md-gloss-search input").fill("这个词肯定不存在");
  await expect.poll(() => statusCount(page)).toBe(0);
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

test("现代风术语表：题库加载失败显示不可用而不是全零", async ({ page }) => {
  await page.route("**/questions/**", (route) => route.abort());
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openGlossary(page);
  await expect
    .poll(async () => (await page.locator(".md-gloss-hits-empty").first().innerText()).trim())
    .toBe("题库暂不可用");
});

test("像素风术语表：保留旧卡片版式，不渲染现代词条册", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "pixel");
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/glossary");
  await expect(page.locator("main h1")).toHaveText("术语表");
  await expect(page.locator("main article").first()).toBeVisible();
  await expect(page.locator(".md-gloss-page")).toHaveCount(0);
  await expect(page.locator(".md-gloss-entry")).toHaveCount(0);
  const modern = await page.evaluate(() =>
    [...document.querySelectorAll("[class]")].flatMap((el) =>
      [...el.classList].filter((c) => c.startsWith("md-")),
    ),
  );
  expect(modern).toEqual([]);
});
