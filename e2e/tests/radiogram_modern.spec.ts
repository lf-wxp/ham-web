import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风 NTS Radiogram / ICS-213 报文（`/radiogram`，S9 报文台 MESSAGE DESK）。
 *
 * 覆盖：页头派生计数 / 样例报头 / 6 项吸顶索引 / 两种格式 / NTS 样板与检查读数 /
 * 8 个报头字段三态 / 4 档优先级 / 7 条 HX / 8 格 ICS-213 表单；索引与格式卡跳转
 * （焦点移交、2s 高亮清除、不写 URL）；三语原地切换；三语 × 13 档宽度版式与零溢出；
 * Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other: string };

function loadLocale(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

function loadBody(dir: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadBody(join(__dirname, "../../data/knowledge-i18n/en")),
  es: loadBody(join(__dirname, "../../data/knowledge-i18n/es")),
};

function fill(text: string, args: string[]): string {
  let index = 0;
  return text.replace(/\{\}/g, () => args[index++] ?? "{}");
}

function rawEntry(locale: Locale, key: string): Entry {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return value;
}

function ui(locale: Locale, key: string): string {
  const value = rawEntry(locale, key);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function entryText(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return value;
  return count === 1 ? (value.one ?? value.other) : value.other;
}

function uiCount(locale: Locale, key: string, count: number): string {
  return fill(entryText(locale, key, count), [String(count)]);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const WIDTHS = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
/** Deferred 占位高度（px）：03 报头字段 18rem、04 优先级 23rem、05 HX 11.5rem、06 ICS-213 43rem。 */
const PLACEHOLDERS = [288, 368, 184, 688];

const DESIGN_LEAKS = [
  "STATIC ·",
  "SIG ·",
  "原文照录",
  "逐字照录",
  "呈现派生",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "尾 / AFTER",
  "不写 URL",
  "不落盘",
  "crates/",
  // 英文 / 西班牙语同口径（来源 / 派生 / 数据契约类的读者不应看到的措辞）。
  "verbatim",
  "as recorded",
  "source order",
  "data contract",
  "layout states",
  "family reference",
  "static data",
  "static page",
  "tal cual",
  "orden original",
  "contrato de datos",
  "datos estáticos",
  "página estática",
  "solo lectura",
];

const NTS_HEADER = "12 R W1AW 7 NEWINGTON CT JAN 15";

async function routeKnowledge(page: Page) {
  await page.route("**/data/knowledge-i18n/*.json", (route) => {
    const lang = route.request().url().endsWith("/es.json") ? "es" : "en";
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(BODY[lang]),
    });
  });
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#rg-formats",
    "#rg-nts",
    "#rg-preamble",
    "#rg-precedence",
    "#rg-hx",
    "#rg-ics",
  ]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function openRadiogram(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await routeKnowledge(page);
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/radiogram", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".md-rg-page")).toBeVisible();
  await expect(page.locator("#rg-ics")).toHaveCount(1, { timeout: 15_000 });
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
  await revealPanels(page);
}

function countParts(locale: Locale): string[] {
  return [
    uiCount(locale, "knowledge.rg-count-formats", 2),
    uiCount(locale, "knowledge.rg-count-preamble", 8),
    uiCount(locale, "knowledge.rg-count-precedence", 4),
    uiF(locale, "knowledge.rg-count-hx", ["7"]),
    uiCount(locale, "knowledge.rg-count-ics", 8),
    uiCount(locale, "knowledge.rg-count-tips", 4),
  ];
}

async function expectCopy(page: Page, locale: Locale) {
  // 页头：标题 / 眉标 / 后缀 / 六组计数 / 副标题 / 范围说明 / 样例报头。
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    ui(locale, "knowledge.radiogram"),
  );
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.rg-kicker"),
  );
  await expect(page.locator(".md-rg-title-en")).toHaveText(
    ui(locale, "knowledge.rg-title-en"),
  );
  const count = page.locator(".md-rg-count");
  for (const part of countParts(locale)) {
    await expect(count).toContainText(part);
  }
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.radiogram-subtitle"),
  );
  await expect(page.locator(".md-rg-scope")).toContainText(
    ui(locale, "knowledge.rg-scope-lead"),
  );
  await expect(page.locator(".md-rg-scope a")).toHaveText(
    ui(locale, "knowledge.rg-scope-link"),
  );
  await expect(page.locator(".md-rg-scope a")).toHaveAttribute(
    "href",
    "/tools#radiogram",
  );
  await expect(page.locator(".md-rg-scope")).toContainText(
    ui(locale, "knowledge.rg-scope-tail"),
  );
  await expect(page.locator(".md-rg-head-sample")).toHaveText(NTS_HEADER);
  await expect(page.locator(".md-rg-head-sample-note")).toHaveText(
    uiF(locale, "knowledge.rg-head-sample-note", [
      uiCount(locale, "knowledge.rg-groups-count", 7),
    ]),
  );
  await expect(page.locator(".md-rg-head-side .md-badge")).toHaveCount(0);

  // 索引：6 项锚点与派生计数。
  const index = page.locator(".md-rg-index");
  await expect(index).toHaveCSS("position", "sticky");
  await expect(index.locator(".md-rg-index-label")).toHaveText(
    ui(locale, "knowledge.rg-index-label"),
  );
  const nav = page.getByRole("navigation", {
    name: ui(locale, "knowledge.rg-index-nav"),
  });
  const rows = nav.locator("a.md-rg-index-row");
  await expect(rows).toHaveCount(6);
  await expect(rows.locator(".md-rg-index-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
  ]);
  const indexTexts = await rows.allInnerTexts();
  const expectedCounts = [
    uiCount(locale, "knowledge.rg-count-formats", 2),
    uiCount(locale, "knowledge.rg-index-sections", 4),
    uiCount(locale, "knowledge.rg-index-fields", 8),
    uiCount(locale, "knowledge.rg-count-precedence", 4),
    uiF(locale, "knowledge.rg-count-hx", ["7"]),
    uiCount(locale, "knowledge.rg-count-ics", 8),
  ];
  const expectedNames = [
    ui(locale, "knowledge.rg-index-formats"),
    ui(locale, "knowledge.rg-index-nts"),
    ui(locale, "knowledge.rg-index-preamble"),
    ui(locale, "tools.radiogram-precedence"),
    ui(locale, "tools.radiogram-hx"),
    ui(locale, "knowledge.rg-index-ics"),
  ];
  for (let i = 0; i < 6; i += 1) {
    expect(indexTexts[i], `${locale} 索引第 ${i + 1} 项`).toContain(expectedNames[i]);
    expect(indexTexts[i], `${locale} 索引第 ${i + 1} 项计数`).toContain(
      expectedCounts[i],
    );
    await expect(rows.nth(i)).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rst-jump-aria", [expectedNames[i], expectedCounts[i]]),
    );
    await expect(rows.nth(i)).not.toHaveAttribute("aria-current");
  }
  const targets = ["rg-formats", "rg-nts", "rg-preamble", "rg-precedence", "rg-hx", "rg-ics"];
  for (let i = 0; i < 6; i += 1) {
    await expect(rows.nth(i)).toHaveAttribute("href", `#${targets[i]}`);
    await expect(rows.nth(i)).toHaveAttribute("aria-controls", targets[i]);
  }

  // 两种格式：两卡 + 不互通轴 + 第 4 条要点脚注。
  const formats = page.locator("#rg-formats");
  await expect(formats.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-formats-title"),
  );
  await expect(formats.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.rg-formats-meta", 2),
  );
  const cards = formats.locator(".md-rg-format");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).locator(".md-rg-format-tag")).toHaveText(
    ui(locale, "knowledge.rg-format-nts-tag"),
  );
  await expect(cards.nth(1).locator(".md-rg-format-tag")).toHaveText(
    ui(locale, "knowledge.rg-format-ics-tag"),
  );
  await expect(cards.nth(0).locator(".md-rg-format-title")).toHaveText(
    body(locale, "NTS Radiogram"),
  );
  await expect(cards.nth(1).locator(".md-rg-format-title")).toHaveText(
    body(locale, "ICS-213"),
  );
  await expect(cards.nth(0).locator(".md-rg-format-link")).toHaveAttribute(
    "href",
    "#rg-nts",
  );
  await expect(cards.nth(1).locator(".md-rg-format-link")).toHaveAttribute(
    "href",
    "#rg-ics",
  );
  await expect(formats.getByRole("separator", { name: ui(locale, "knowledge.rg-axis-aria") }))
    .toHaveCount(1);
  await expect(formats.locator(".md-rg-axis-tag")).toHaveText(
    ui(locale, "knowledge.rg-axis-tag"),
  );
  await expect(formats.locator(".md-panel-foot")).toHaveText(
    body(
      locale,
      "ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。",
    ),
  );

  // 02 NTS 报文结构：8 槽 / 地址 / 两个 BT / 7 组正文 / 签名 + 检查读数。
  const nts = page.locator("#rg-nts");
  await expect(nts.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-nts-title"),
  );
  await expect(nts.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "common.pair", [
      uiCount(locale, "knowledge.rg-index-sections", 4),
      uiCount(locale, "knowledge.rg-sample-groups", 7),
    ]),
  );
  await expect(nts.locator(".md-rg-nts-bar-label")).toHaveText(
    ui(locale, "knowledge.rg-nts-bar"),
  );
  await expect(nts.locator(".md-rg-nts-bar .md-badge")).toHaveText(
    ui(locale, "knowledge.rg-sample-tag"),
  );
  const sheet = nts.locator(".md-rg-sheet");
  await expect(sheet).toHaveAttribute("role", "group");
  await expect(sheet).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.rg-sheet-aria", [
      NTS_HEADER,
      uiCount(locale, "knowledge.rg-groups-count", 7),
    ]),
  );
  await expect(sheet.locator(".md-rg-zone")).toHaveCount(6);
  await expect(sheet.locator(".md-rg-zone-en")).toHaveText([
    "PREAMBLE",
    "ADDRESS",
    "BT",
    "TEXT",
    "BT",
    "SIGNATURE",
  ]);
  const slots = sheet.locator(".md-rg-slot");
  await expect(slots).toHaveCount(8);
  await expect(slots.locator(".md-rg-slot-value")).toHaveText([
    "12",
    "R",
    "—",
    "W1AW",
    "7",
    "NEWINGTON CT",
    "—",
    "JAN 15",
  ]);
  await expect(slots.locator(".md-rg-slot-state")).toHaveText([
    ui(locale, "common.required"),
    ui(locale, "common.required"),
    ui(locale, "knowledge.rg-slot-unused"),
    ui(locale, "common.required"),
    ui(locale, "shell.settings-live-bg-auto"),
    ui(locale, "common.required"),
    ui(locale, "knowledge.rg-slot-unused"),
    ui(locale, "common.required"),
  ]);
  await expect(slots.nth(2)).toHaveAttribute("data-status", "opt");
  await expect(slots.nth(4)).toHaveAttribute("data-status", "auto");
  await expect(slots.nth(0)).toHaveAttribute("data-status", "req");
  await expect(sheet.locator(".md-rg-address")).toContainText("JOHN SMITH");
  await expect(sheet.locator(".md-rg-address")).toContainText("123 MAIN ST");
  await expect(sheet.locator(".md-rg-bt")).toHaveCount(2);
  await expect(sheet.locator(".md-rg-bt")).toHaveText(["BT", "BT"]);
  await expect(sheet.locator(".md-rg-bt-note").first()).toHaveText(
    ui(locale, "knowledge.rg-bt-note"),
  );
  const groups = sheet.locator(".md-rg-groups");
  await expect(groups).toHaveAttribute(
    "aria-label",
    uiCount(locale, "knowledge.rg-groups-count", 7),
  );
  await expect(groups.locator(".md-rg-group")).toHaveCount(7);
  await expect(groups.locator(".md-rg-group-token")).toHaveText([
    "HAVE",
    "FUN",
    "AT",
    "THE",
    "MEETING",
    "X",
    "73",
  ]);
  await expect(groups.locator(".md-rg-group").nth(5)).toHaveAttribute("data-kind", "punct");
  await expect(groups.locator(".md-rg-group").nth(6)).toHaveAttribute("data-kind", "num");
  await expect(sheet.locator(".md-rg-group-kind")).toHaveText([
    ui(locale, "knowledge.rg-group-word"),
    ui(locale, "knowledge.rg-group-word"),
    ui(locale, "knowledge.rg-group-word"),
    ui(locale, "knowledge.rg-group-word"),
    ui(locale, "knowledge.rg-group-word"),
    ui(locale, "morse.stat-punctuation"),
    ui(locale, "knowledge.rg-group-num"),
  ]);
  await expect(sheet.locator(".md-rg-signature")).toHaveText("ARRL HEADQUARTERS");
  const check = nts.locator(".md-rg-check");
  await expect(check.locator(".md-rg-check-kicker")).toHaveText(
    ui(locale, "knowledge.rg-check-kicker"),
  );
  await expect(check.locator(".md-rg-check-no")).toHaveText("7");
  await expect(check.locator(".md-rg-check-eq")).toHaveText(
    fill(ui(locale, "knowledge.rg-check-eq"), [
      uiCount(locale, "knowledge.rg-check-eq-words", 5),
      uiF(locale, "knowledge.rg-check-eq-punct", ["1"]),
      uiCount(locale, "knowledge.rg-check-eq-num", 1),
    ]),
  );
  await expect(check.locator(".md-rg-check-rules li")).toHaveCount(3);
  await expect(check.locator(".md-rg-check-foot")).toHaveText(
    body(
      locale,
      "「检查」是 NTS 报文的核心：正文写好后点数填进报头，收报站抄完再点一遍，不同即知道抄漏了。",
    ),
  );
  await expect(check.locator(".md-rg-check-source")).toHaveText(
    body(
      locale,
      "正文每个「组」（词 / 数字 / 混合 / 拼出的标点词）算 1；句号写成字母 X，X 本身也算 1 组，且不能做正文的最后一组；正文前后的 BT（语音里的 BREAK）不算。",
    ),
  );
  await expect(nts.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.rg-nts-foot"),
  );

  // 03 报头字段：三态图例与 8 张字段卡。
  const preamble = page.locator("#rg-preamble");
  await expect(preamble.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-preamble-title"),
  );
  await expect(preamble.locator(".md-panel-head-meta")).toContainText(
    uiCount(locale, "knowledge.rg-index-fields", 8),
  );
  await expect(preamble.locator(".md-rg-legend-item")).toHaveText([
    uiF(locale, "knowledge.rg-legend-required", ["5"]),
    uiF(locale, "knowledge.rg-legend-auto", ["1"]),
    uiF(locale, "knowledge.rg-legend-optional", ["2"]),
  ]);
  await expect(preamble.locator(".md-rg-legend")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.rg-legend-aria"),
  );
  const fields = preamble.locator(".md-rg-field");
  await expect(fields).toHaveCount(8);
  await expect(fields.locator(".md-rg-badge")).toHaveText([
    ui(locale, "common.required"),
    ui(locale, "common.required"),
    ui(locale, "common.optional"),
    ui(locale, "common.required"),
    ui(locale, "knowledge.rg-badge-auto"),
    ui(locale, "common.required"),
    ui(locale, "common.optional"),
    ui(locale, "common.required"),
  ]);
  await expect(preamble.locator(".md-rg-field[data-status='auto']")).toHaveCount(1);
  await expect(preamble.locator(".md-rg-field[data-status='opt']")).toHaveCount(2);
  await expect(preamble.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.rg-preamble-foot"),
  );

  // 04 优先级：4 档阶梯 + 4 格尺 + 第 3 条要点。
  const precedence = page.locator("#rg-precedence");
  await expect(precedence.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-precedence-title"),
  );
  await expect(precedence.locator(".md-panel-head-meta")).toContainText(
    uiCount(locale, "knowledge.rg-count-precedence", 4),
  );
  const prioRows = precedence.locator(".md-rg-prio-row");
  await expect(prioRows).toHaveCount(4);
  await expect(prioRows.locator(".md-rg-prio-code")).toHaveText(["E", "P", "W", "R"]);
  await expect(prioRows.locator(".md-rg-prio-note")).toHaveText([
    ui(locale, "knowledge.rg-prio-emergency-note"),
    ui(locale, "knowledge.rg-prio-rank-p"),
    ui(locale, "knowledge.rg-prio-rank-w"),
    ui(locale, "knowledge.rg-prio-rank-r"),
  ]);
  for (let i = 0; i < 4; i += 1) {
    await expect(prioRows.nth(i).locator(".md-rg-prio-meter i[data-on='1']")).toHaveCount(
      4 - i,
    );
  }
  await expect(precedence.locator(".md-panel-foot")).toHaveText(
    body(
      locale,
      "优先级按实际紧急程度填，不要滥用「紧急」——应急网络靠这四档分配资源。",
    ),
  );

  // 05 处理指令 HX：7 张投递条。
  const hx = page.locator("#rg-hx");
  await expect(hx.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-hx-title"),
  );
  await expect(hx.locator(".md-rg-hx-card")).toHaveCount(7);
  await expect(hx.locator(".md-rg-hx-code")).toHaveText([
    "HXA",
    "HXB",
    "HXC",
    "HXD",
    "HXE",
    "HXF",
    "HXG",
  ]);
  await expect(hx.locator(".md-panel-foot")).toHaveCount(0);

  // 06 ICS-213 字段：纸面表单 8 格 + 生成器出口。
  const ics = page.locator("#rg-ics");
  await expect(ics.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rg-ics-title"),
  );
  await expect(ics.locator(".md-rg-ics-kicker")).toHaveText(
    ui(locale, "knowledge.rg-ics-sheet-kicker"),
  );
  await expect(ics.locator(".md-rg-ics-sheet-title")).toHaveText(
    ui(locale, "knowledge.rg-ics-sheet-title"),
  );
  await expect(ics.locator(".md-rg-ics-count")).toHaveText(
    uiF(locale, "knowledge.rg-ics-sheet-count", ["8"]),
  );
  const cells = ics.locator(".md-rg-ics-cell");
  await expect(cells).toHaveCount(8);
  await expect(ics.locator(".md-rg-ics-grid")).toHaveAttribute(
    "aria-label",
    uiCount(locale, "knowledge.rg-ics-grid-aria", 8),
  );
  await expect(cells.locator(".md-rg-ics-en")).toHaveText([
    "INCIDENT NAME",
    "TO",
    "FROM",
    "SUBJECT",
    "DATE / TIME",
    "MESSAGE",
    "APPROVED BY",
    "REPLY",
  ]);
  await expect(ics.locator(".md-rg-ics-cell[data-span='2']")).toHaveCount(6);
  await expect(ics.locator(".md-rg-ics-cell[data-tall='1']")).toHaveCount(1);
  await expect(ics.locator(".md-rg-ics-cell[data-opt='1']")).toHaveCount(1);
  await expect(cells.nth(0).locator(".md-rg-badge")).toHaveText(
    ui(locale, "common.optional"),
  );
  await expect(ics.locator(".md-rg-ics-exit a")).toHaveAttribute(
    "href",
    "/tools#radiogram",
  );
  await expect(ics.locator(".md-rg-ics-exit a")).toContainText(
    ui(locale, "knowledge.rg-ics-exit-link"),
  );
  await expect(ics.locator(".md-rg-ics-foot-text")).toHaveText(
    body(
      locale,
      "ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。",
    ),
  );
  await expect(ics.locator(".md-rg-ics-exit-note")).toHaveText(
    ui(locale, "knowledge.rg-ics-exit-note"),
  );

  // 页面维度：无设计期说明、无按钮、无 s9- 类名。
  const mainText = await page.locator("main").innerText();
  for (const leak of DESIGN_LEAKS) {
    expect(mainText, `${locale} 设计期文案 ${leak}`).not.toContain(leak);
  }
  expect(mainText).not.toContain("{}");
  expect(await page.locator(".md-rg-page [data-slot='button']").count()).toBe(0);
  expect(await page.locator(".md-rg-page [class*='s9-']").count()).toBe(0);
}

test("现代风 NTS Radiogram：页头、索引、两种格式、样板、检查与字段由真实数据派生", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRadiogram(page);
  await expectCopy(page, "zh");

  // 样板上的检查读数与源数据一致：7 组 = 5 词 + 1 X + 1 数字组。
  await expect(page.locator(".md-rg-check-no")).toHaveText("7");
  await expect(page.locator(".md-rg-check-eq")).toHaveText("5 词 + 1 X + 1 数字组");
  await expect(page.locator(".md-rg-slot").nth(4).locator(".md-rg-slot-value")).toHaveText(
    "7",
  );

  // 桌面版式：版心 1200 / 内容 1136 / 15px 行盒 / 面板正文默认 14px。
  const layout = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const box = (sel: string) => q(sel).getBoundingClientRect();
    return {
      pageW: Math.round(box(".md-rg-page").width),
      panelW: Math.round(box(".md-rg-formats").width),
      titleSize: cs(".md-rg-page .md-page-head h1").fontSize,
      titleEnSize: cs(".md-rg-title-en").fontSize,
      countDisplay: cs(".md-rg-count").display,
      countGroups: document.querySelectorAll(".md-rg-count > span").length,
      indexPos: cs(".md-rg-index").position,
      formatCols: cs(".md-rg-formats-body").gridTemplateColumns.split(" ").length,
      sheetCols: cs(".md-rg-sheet").gridTemplateColumns.split(" ").length,
      preCols: cs(".md-rg-pre-grid").gridTemplateColumns.split(" ").length,
      prioCols: cs(".md-rg-prio-row").gridTemplateColumns.split(" ").length,
      bodyPad: [
        "#rg-formats .md-panel-body",
        "#rg-nts .md-panel-body",
        "#rg-preamble .md-panel-body",
        "#rg-precedence .md-panel-body",
        "#rg-hx .md-panel-body",
        "#rg-ics .md-panel-body",
      ].map((sel) => cs(sel).padding),
      hxTop: Array.from(document.querySelectorAll(".md-rg-hx-card"), (el) =>
        Math.round(el.getBoundingClientRect().top),
      ),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(layout.pageW).toBe(1200);
  expect(layout.panelW).toBe(1136);
  expect(layout.titleSize).toBe("30px");
  expect(layout.titleEnSize).toBe("12px");
  expect(layout.countDisplay).toBe("flex");
  expect(layout.countGroups).toBe(6);
  expect(layout.indexPos).toBe("sticky");
  expect(layout.formatCols).toBe(3);
  expect(layout.sheetCols).toBe(2);
  expect(layout.preCols).toBe(4);
  expect(layout.prioCols).toBe(4);
  for (const pad of layout.bodyPad) expect(pad).toBe("14px");
  expect(new Set(layout.hxTop).size).toBe(1);
  expect(layout.overflow).toBeLessThanOrEqual(1);

  // R 常规档（muted）：与设计板一致 —— 代码框不铺底、4 格尺走文字色（不是弱化过的强描边灰）。
  const mutedLook = await page.evaluate(() => {
    const row = document.querySelector(".md-rg-prio-row[data-tone='muted']")!;
    const code = row.querySelector(".md-rg-prio-code")!;
    const meter = row.querySelector(".md-rg-prio-meter")!;
    const codeStyle = getComputedStyle(code);
    return {
      bg: codeStyle.backgroundColor,
      codeColor: codeStyle.color,
      borderColor: codeStyle.borderTopColor,
      meterColor: getComputedStyle(meter).color,
    };
  });
  expect(mutedLook.bg).toBe("rgba(0, 0, 0, 0)");
  expect(mutedLook.borderColor).toBe(mutedLook.codeColor);
  expect(mutedLook.meterColor).toBe(mutedLook.codeColor);
});

test("现代风 NTS Radiogram：索引与格式卡跳转亮 2s、清除旧标记且不写 URL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRadiogram(page);
  const rows = page.locator(".md-rg-index-row");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await rows.nth(3).click();
  const precedence = page.locator("#rg-precedence");
  await expect(precedence).toBeFocused();
  await expect(precedence).toHaveAttribute("data-on", "1");
  await expect(precedence).toHaveCSS("box-shadow", /(?=.*inset)(?=.*2px 0px)/);
  await expect(rows.nth(3)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(3)).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => window.location.hash)).toBe("");
  await expect
    .poll(async () => precedence.getAttribute("data-on"), { timeout: 5000 })
    .toBeNull();
  await expect(rows.nth(3)).not.toHaveAttribute("aria-current");
  await expect(rows.nth(3)).not.toHaveAttribute("data-on");

  // 格式卡底部链接走同一套跳转：读报文结构 → 02，读字段表 → 06。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator(".md-rg-format-link").nth(0).click();
  const nts = page.locator("#rg-nts");
  await expect(nts).toBeFocused();
  await expect(nts).toHaveAttribute("data-on", "1");
  await expect(rows.nth(1)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(1)).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => window.location.hash)).toBe("");

  // 连续跳转清掉上一处高亮，只留当前目标。
  await page.locator(".md-rg-format-link").nth(1).click();
  const ics = page.locator("#rg-ics");
  await expect(ics).toBeFocused();
  await expect(ics).toHaveAttribute("data-on", "1");
  await expect(nts).not.toHaveAttribute("data-on");
  await expect(rows.nth(5)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(5)).toHaveAttribute("aria-current", "location");
  await expect(rows.nth(1)).not.toHaveAttribute("aria-current");
  expect(await page.evaluate(() => window.location.hash)).toBe("");
});

test("现代风 NTS Radiogram：原地切换语言时页头、索引、样板与字段同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openRadiogram(page);
  await expectCopy(page, "zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(page, locale);
  }
});

for (const locale of LOCALES) {
  test(`现代风 NTS Radiogram：${locale} 13 档宽度零溢出与版式规则`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openRadiogram(page, { locale });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) =>
          cs(sel)
            .gridTemplateColumns.split(" ")
            .filter((part) => parseFloat(part) > 0).length;
        const hanLabels = Array.from(
          document.querySelectorAll<HTMLElement>(".md-rg-page *"),
          (el) => el,
        ).filter(
          (el) =>
            el.children.length === 0 &&
            /\p{Script=Han}/u.test(el.textContent ?? "") &&
            el.textContent!.trim().length > 0,
        );
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          titleSize: cs(".md-page-head h1").fontSize,
          titleEnSize: cs(".md-rg-title-en").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headSample: cs(".md-rg-head-sample").display,
          indexLabel: cs(".md-rg-index-label").display,
          indexPos: cs(".md-rg-index").position,
          formatCols: cs(".md-rg-formats-body").gridTemplateColumns
            .split(" ")
            .filter((p) => parseFloat(p) > 0).length,
          sheetCols: cs(".md-rg-sheet").gridTemplateColumns
            .split(" ")
            .filter((p) => parseFloat(p) > 0).length,
          preCols: cols(".md-rg-pre-grid"),
          hxCols: cols(".md-rg-hx-strip"),
          prioAreas: cs(".md-rg-prio-row").gridTemplateAreas,
          bodyPad: [
            "#rg-preamble .md-panel-body",
            "#rg-precedence .md-panel-body",
            "#rg-hx .md-panel-body",
            "#rg-ics .md-panel-body",
          ].map((sel) => cs(sel).padding),
          icsCols: cs(".md-rg-ics-grid").gridTemplateColumns
            .split(" ")
            .filter((p) => parseFloat(p) > 0).length,
          hanCount: hanLabels.length,
          minHan: hanLabels.length
            ? Math.min(
                ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
              )
            : null,
          overflowBoxes: Array.from(
            document.querySelectorAll<HTMLElement>(".md-rg-page .md-panel-head"),
            (el) => el.scrollWidth - el.clientWidth,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, `${tag} 标题`).toBe(
        width < 480 ? "24px" : width < 720 ? "26px" : "30px",
      );
      expect(layout.titleEnSize, `${tag} 等宽后缀`).toBe(
        locale === "zh" ? "12px" : width < 480 ? "10px" : "11px",
      );
      expect(layout.headCols, `${tag} 页头列数`).toBe(width < 720 ? 1 : 2);
      expect(layout.headSample, `${tag} 样例报头`).toBe(width < 720 ? "none" : "block");
      expect(layout.indexLabel, `${tag} 索引标签`).toBe(width < 720 ? "none" : "block");
      expect(layout.indexPos, `${tag} 索引吸顶`).toBe("sticky");
      expect(layout.formatCols, `${tag} 两种格式列数`).toBe(width < 1024 ? 1 : 3);
      expect(layout.sheetCols, `${tag} 样板列数`).toBe(width < 720 ? 1 : 2);
      if (width < 720) {
        expect(layout.preCols, `${tag} 报头字段 2 列`).toBe(2);
        expect(layout.hxCols, `${tag} HX 2 列`).toBe(2);
        expect(layout.prioAreas, `${tag} 优先级两行网格`).toContain("code name meter");
        expect(layout.icsCols, `${tag} ICS 表单 2 列`).toBe(2);
      } else {
        expect(layout.preCols, `${tag} 报头字段列数`).toBeGreaterThanOrEqual(2);
        expect(layout.hxCols, `${tag} HX 列数`).toBeGreaterThanOrEqual(4);
        expect(layout.prioAreas, `${tag} 优先级四列`).toBe("none");
      }
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      for (const diff of layout.overflowBoxes) {
        expect(diff, `${tag} 面板头不横向溢出`).toBeLessThanOrEqual(1);
      }
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有汉字标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    expect(mainText).not.toContain("undefined");
  });
}

test("现代风 NTS Radiogram：首帧挂页头 / 索引 / 两种格式 / NTS 样板，03–06 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    await page.goto("/countdown");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-rg-page .md-page-head",
        ".md-rg-page .md-rg-index",
        "#rg-formats .md-rg-format",
        "#rg-nts .md-rg-sheet",
        "#rg-preamble .md-rg-field",
        "#rg-precedence .md-rg-prio-row",
        "#rg-hx .md-rg-hx-card",
        "#rg-ics .md-rg-ics-cell",
      ];
      return new Promise<{ batches: number[]; placeholders: number[] }>((resolve) => {
        const seen = markers.map(() => 0);
        let placeholders: number[] = [];
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen[0] === batch) {
            placeholders = Array.from(
              root.querySelectorAll<HTMLElement>(".md-rg-page > [aria-hidden='true']"),
              (el) => Math.round(el.getBoundingClientRect().height),
            );
          }
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve({ batches: seen, placeholders });
        }
        const timer = setTimeout(finish, 15_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/radiogram";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches[0], `${locale}：页头首帧`).toBeGreaterThan(0);
    expect(batches[1], `${locale}：索引同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：两种格式同帧`).toBe(batches[0]);
    expect(batches[3], `${locale}：NTS 样板同帧`).toBe(batches[0]);
    for (let i = 4; i < 8; i += 1) {
      expect(batches[i], `${locale}：第 ${i - 1} 块不得挤进首帧`).toBeGreaterThan(
        batches[0],
      );
    }
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#rg-ics")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 900, 720, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#rg-preamble", "#rg-precedence", "#rg-hx", "#rg-ics"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      for (let i = 0; i < heights.length; i += 1) {
        expect(
          heights[i],
          `${locale} @ ${width} 第 ${i + 1} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(PLACEHOLDERS[i]);
      }
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风 NTS Radiogram：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openRadiogram(page, { theme, locale });
    await waitSettled(page);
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

test("像素风 NTS Radiogram：保留旧版核心概念、报头表、优先级、HX 与 ICS-213", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/radiogram");
  await expect(
    page.getByRole("heading", { name: "NTS Radiogram / ICS-213 报文" }),
  ).toBeVisible();
  await expect(page.locator(".md-rg-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "核心概念",
    "报头 Preamble",
    "检查 Check",
    "紧急 EMERGENCY",
    "HXA",
    "HXG",
    "ICS-213 字段",
  ]) {
    expect(mainText).toContain(text);
  }
});
