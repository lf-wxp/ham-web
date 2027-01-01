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
 * 现代风 应急通信 EmComm（`/emcomm`，S9 应急通信值班台 EMCOMM WATCH DESK）。
 *
 * 覆盖：页头派生计数 / 范围说明两内链 / 300px 值班台卡 / 01 三张组织证章卡 /
 * 02 两张节点卡 + NTS 报文卡（报头八段 + 尾部三段 + 读法条）/ 03 金色警示条 +
 * 三个波段 + 四张频点牌 / 04 总则 + 印章 + 四张平行纪律卡；三语原地切换；三语 × 多档
 * 宽度零溢出与版式断言；Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

/** `tp()` 的测试镜像：en / es 在 count = 1 时取 `one`，其余取 `other`。 */
function tpv(locale: Locale, key: string, count: number, args: string[]): string {
  const raw = rawEntry(locale, key);
  const text = typeof raw === "string" ? raw : count === 1 ? (raw.one ?? raw.other) : raw.other;
  return fill(text, args);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `EMCOMM_ORG_META` / `EMCOMM_CONCEPTS` 前 3 条同序。 */
const ORGS = [
  {
    key: "ares",
    no: "01",
    en: "AMATEUR RADIO EMERGENCY SERVICE",
    tone: "accent",
    scope: { zh: "美国 · 应急服务", key: "knowledge.emcomm-scope-ares" },
    term: "ARES",
    text: "Amateur Radio Emergency Service，美国业余无线电应急服务组织。",
  },
  {
    key: "races",
    no: "02",
    en: "RADIO AMATEUR CIVIL EMERGENCY SERVICE",
    tone: "blue",
    scope: { zh: "美国 · 民间应急", key: "knowledge.emcomm-scope-races" },
    term: "RACES",
    text: "Radio Amateur Civil Emergency Service，美国业余无线电民间应急服务。",
  },
  {
    key: "emcomm",
    no: "03",
    en: "EMERGENCY COMMUNICATIONS",
    tone: "gold",
    scope: { zh: "通用术语", key: "knowledge.emcomm-scope-generic" },
    term: "EmComm",
    text: "Emergency Communications，泛指利用业余无线电在灾害中提供通信保障。",
  },
] as const;

/** 与 core `EMCOMM_NODE_META` / `EMCOMM_CONCEPTS` 第 5、6 条同序。 */
const NODES = [
  {
    key: "station",
    en: "EMERGENCY STATION",
    tone: "accent",
    term: "应急台站",
    text: "灾害现场与指挥中心之间的通信节点，通常电池供电、便携架设。",
    keys: [
      { zh: "灾害现场 ↔ 指挥中心", key: "knowledge.emcomm-key-sitelink" },
      { zh: "电池供电", key: "knowledge.emcomm-key-battery" },
      { zh: "便携架设", key: "knowledge.emcomm-key-portable" },
    ],
  },
  {
    key: "repeater",
    en: "REPEATER SUPPORT",
    tone: "blue",
    term: "中继保障",
    text: "应急中继台提供大范围覆盖，是现场指挥的关键。",
    keys: [
      { zh: "大范围覆盖", key: "knowledge.emcomm-key-coverage" },
      { zh: "现场指挥关键", key: "knowledge.emcomm-key-command" },
    ],
  },
] as const;

/** 与 core `EMCOMM_NTS_META` 同序。 */
const NTS = {
  key: "nts",
  en: "NTS RADIOGRAM",
  term: "NTS 报文 Radiogram",
  text: "北美国家交通系统的标准报文格式：报头（序号 / 优先级 / 处理指示 / 发起台 / 校验 / 地点 / 时间 / 日期）、收件人地址、正文、署名，用于结构化转发应急信息。",
  fields: [
    { zh: "序号", key: "contest.serial" },
    { zh: "优先级", key: "tools.radiogram-precedence" },
    { zh: "处理指示", key: "knowledge.emcomm-field-handling" },
    { zh: "发起台", key: "knowledge.emcomm-field-origin" },
    { zh: "校验", key: "knowledge.emcomm-field-check" },
    { zh: "地点", key: "tools.radiogram-place" },
    { zh: "时间", key: "log.time" },
    { zh: "日期", key: "log.date" },
  ],
  tail: [
    { zh: "收件人地址", key: "knowledge.emcomm-tail-address" },
    { zh: "正文", key: "tools.radiogram-body" },
    { zh: "署名", key: "knowledge.emcomm-tail-signature" },
  ],
} as const;

/** 与 core `EMCOMM_FREQ_META` / `EMCOMM_FREQS` 同序。 */
const FREQS = [
  {
    key: "vhf",
    band: "VHF",
    value: "145.000",
    unit: "MHz",
    name: "145.000 MHz",
    text: "VHF 应急呼叫常用（中国，具体以主管部门公布为准）。",
    usage: { zh: "应急呼叫常用", key: "knowledge.emcomm-use-calling" },
    mode: null,
    long: false,
  },
  {
    key: "uhf",
    band: "UHF",
    value: "435.000",
    unit: "MHz",
    name: "435.000 MHz",
    text: "UHF 应急呼叫常用（中国，具体以主管部门公布为准）。",
    usage: { zh: "应急呼叫常用", key: "knowledge.emcomm-use-calling" },
    mode: null,
    long: false,
  },
  {
    key: "hf-7",
    band: "HF",
    value: "7.050 / 7.060",
    unit: "MHz",
    name: "7.050 MHz / 7.060 MHz",
    text: "HF 应急通信常用（中国 LSB，具体以主管部门公布为准）。",
    usage: { zh: "应急通信常用", key: "knowledge.emcomm-use-traffic" },
    mode: "LSB",
    long: true,
  },
  {
    key: "hf-3",
    band: "HF",
    value: "3.760",
    unit: "MHz",
    name: "3.760 MHz",
    text: "HF 应急通信常用（中国 LSB，具体以主管部门公布为准）。",
    usage: { zh: "应急通信常用", key: "knowledge.emcomm-use-traffic" },
    mode: "LSB",
    long: false,
  },
] as const;

const BANDS = ["VHF", "UHF", "HF"] as const;

/** 与 core `EMCOMM_RULE_META` / `EMCOMM_TIPS` 同序。 */
const RULES = [
  {
    key: "command",
    no: "01",
    en: "COMMAND",
    tag: { zh: "总则", key: "knowledge.emcomm-tag-command" },
    text: "应急通信必须服从统一指挥，先听后发，避免占用与干扰。",
    lead: true,
  },
  {
    key: "priority",
    no: "02",
    en: "PRIORITY",
    tag: { zh: "优先级", key: "tools.radiogram-precedence" },
    text: "优先保障生命财产安全相关的信息传递，用语简明准确。",
    lead: false,
  },
  {
    key: "power",
    no: "03",
    en: "POWER",
    tag: { zh: "电源", key: "knowledge.pw-node-source" },
    text: "准备独立于市电的电源：电池、发电机、太阳能。",
    lead: false,
  },
  {
    key: "drill",
    no: "04",
    en: "DRILL",
    tag: { zh: "演练", key: "knowledge.emcomm-tag-drill" },
    text: "平时多参加应急演练，熟悉预案与频点。",
    lead: false,
  },
  {
    key: "log",
    no: "05",
    en: "LOG",
    tag: { zh: "日志", key: "radio.log" },
    text: "记录完整通信日志，重要信息复诵确认。",
    lead: false,
  },
] as const;

/** 25 段并列原文里的逐字段落：6 概念 × 2 + 5 要点；4 条频率的频值与用途在下面单列核对。 */
const ALL_STRINGS: string[] = [
  ...ORGS.flatMap((o) => [o.term, o.text]),
  ...NODES.flatMap((n) => [n.term, n.text]),
  NTS.term,
  NTS.text,
  ...RULES.map((r) => r.text),
];

/** Deferred 占位：`31.5rem` / `28rem` / `27.5rem`。 */
const PLACEHOLDERS = [504, 448, 440];

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "NO INPUT",
  "译键",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-ew-",
];

const WIDTHS = [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

function countText(locale: Locale): string {
  return [
    uiF(locale, "exam.confusables-concepts-count", ["6"]),
    uiF(locale, "knowledge.emcomm-count-freqs", ["4"]),
    uiF(locale, "knowledge.emcomm-count-rules", ["5"]),
  ].join(" · ");
}

function scopeText(locale: Locale): string {
  return uiF(locale, "knowledge.emcomm-scope", [
    ui(locale, "knowledge.emcomm-link-nts"),
    ui(locale, "knowledge.emcomm-link-portable"),
  ]);
}

/** 让本地 / 发布环境都拿到同一份合并后的知识库词典（dev 产物没有它）。 */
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

async function openEmcomm(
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
  await page.goto("/emcomm");
  await expect(page.locator(".md-ew-page")).toBeVisible();
  await expect(page.locator(".md-ew-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-ew-rules")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-ew-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-ew-orgs", "#md-ew-field", "#md-ew-freq", "#md-ew-rules"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(panel).toBeInViewport();
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.emergency-comms-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.emcomm-kicker"),
  );
  await expect(page.locator(".md-ew-title-mod")).toHaveText(
    ui(locale, "knowledge.emcomm-title-mod"),
  );
  await expect(page.locator(".md-ew-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.ares-amateur-emergency-service"),
  );

  const scope = page.locator(".md-ew-scope");
  await expect(scope).toHaveText(scopeText(locale));
  const links = scope.locator("a");
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute("href", "/radiogram");
  await expect(links.nth(0)).toHaveText(ui(locale, "knowledge.emcomm-link-nts"));
  await expect(links.nth(1)).toHaveAttribute("href", "/portable");
  await expect(links.nth(1)).toHaveText(ui(locale, "knowledge.emcomm-link-portable"));

  const crest = page.locator(".md-ew-crest");
  await expect(crest).toHaveCount(1);
  await expect(crest).toHaveAttribute("role", "group");
  await expect(crest).toHaveAttribute("aria-label", ui(locale, "knowledge.emcomm-crest-aria"));
  await expect(crest.locator(".md-ew-crest-hazard")).toHaveAttribute("aria-hidden", "true");
  await expect(crest.locator(".md-ew-crest-head span")).toHaveText([
    ui(locale, "knowledge.emcomm-crest-head"),
    "REFERENCE",
  ]);
  await expect(crest.locator(".md-ew-crest-main b")).toHaveText(
    ui(locale, "knowledge.sv-tip-key-listen"),
  );
  await expect(crest.locator(".md-ew-crest-main i")).toHaveText("LISTEN FIRST");
  const crestRows = crest.locator(".md-ew-crest-list li");
  await expect(crestRows).toHaveCount(3);
  await expect(crestRows.nth(0).locator("b")).toHaveText("3");
  await expect(crestRows.nth(0).locator("span")).toHaveText(
    ui(locale, "knowledge.emcomm-crest-orgs"),
  );
  await expect(crestRows.nth(1).locator("b")).toHaveText("3");
  await expect(crestRows.nth(1).locator("span")).toHaveText(
    tpv(locale, "knowledge.emcomm-crest-band-freqs", 4, ["4"]),
  );
  await expect(crestRows.nth(2).locator("b")).toHaveText("5");
  await expect(crestRows.nth(2).locator("span")).toHaveText(
    ui(locale, "knowledge.emcomm-crest-rules"),
  );
  await expect(crest.locator(".md-ew-crest-note")).toHaveText(
    ui(locale, "knowledge.emcomm-crest-note"),
  );
}

async function expectOrgsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-ew-orgs");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.emcomm-orgs-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    tpv(locale, "knowledge.emcomm-orgs-meta", 3, ["3"]),
  );
  await expect(panel.locator(".md-ew-lead")).toHaveText(ui(locale, "knowledge.emcomm-orgs-lead"));

  const list = panel.locator(".md-ew-org-list");
  await expect(list).toHaveAttribute("role", "list");
  await expect(list).toHaveAttribute("aria-label", ui(locale, "knowledge.emcomm-orgs-aria"));
  const cards = list.locator(".md-ew-org");
  await expect(cards).toHaveCount(ORGS.length);
  for (const [index, org] of ORGS.entries()) {
    const node = cards.nth(index);
    await expect(node).toHaveAttribute("role", "listitem");
    await expect(node).toHaveAttribute("data-key", org.key);
    await expect(node).toHaveAttribute("data-tone", org.tone);
    await expect(node.locator(".md-ew-org-no")).toHaveText(org.no);
    await expect(node.locator(".md-ew-org-scope")).toHaveText(
      locale === "zh" ? org.scope.zh : ui(locale, org.scope.key),
    );
    await expect(node.locator(".md-ew-org-en")).toHaveText(org.en);
    await expect(node.locator(".md-ew-org-name h4")).toHaveText(body(locale, org.term));
    await expect(node.locator("p")).toHaveText(body(locale, org.text));
    const glyph = node.locator("svg.md-ew-glyph-svg");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.emcomm-orgs-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectFieldPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-ew-field");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.emcomm-field-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "knowledge.ft8-modes-meta"), [
      tpv(locale, "knowledge.emcomm-count-nodes", 2, ["2"]),
      tpv(locale, "knowledge.emcomm-count-traffic", 1, ["1"]),
    ]),
  );
  await expect(panel.locator(".md-ew-lead")).toHaveText(ui(locale, "knowledge.emcomm-field-lead"));

  const nodes = panel.locator(".md-ew-node");
  await expect(nodes).toHaveCount(NODES.length);
  for (const [index, node] of NODES.entries()) {
    const card = nodes.nth(index);
    await expect(card).toHaveAttribute("data-key", node.key);
    await expect(card).toHaveAttribute("data-tone", node.tone);
    await expect(card.locator(".md-ew-node-en")).toHaveText(node.en);
    await expect(card.locator(".md-ew-node-name h4")).toHaveText(body(locale, node.term));
    await expect(card.locator("p")).toHaveText(body(locale, node.text));
    await expect(card.locator("svg.md-ew-glyph-svg")).toHaveAttribute("aria-hidden", "true");
    const keys = card.locator(".md-ew-key");
    await expect(keys).toHaveCount(node.keys.length);
    for (const [keyIndex, key] of node.keys.entries()) {
      await expect(keys.nth(keyIndex)).toHaveText(
        locale === "zh" ? key.zh : ui(locale, key.key),
      );
    }
  }

  const nts = panel.locator(".md-ew-nts");
  await expect(nts).toHaveCount(1);
  await expect(nts.locator(".md-ew-nts-head .md-ew-node-en")).toHaveText(NTS.en);
  await expect(nts.locator(".md-ew-nts-name h4")).toHaveText(body(locale, NTS.term));
  await expect(nts.locator(".md-ew-nts-main > p")).toHaveText(body(locale, NTS.text));
  const link = nts.locator(".md-ew-link");
  await expect(link).toHaveAttribute("href", "/radiogram");
  await expect(link).toHaveText(ui(locale, "knowledge.emcomm-nts-link"));
  await expect(link.locator("svg")).toHaveCount(1);

  const path = nts.locator(".md-ew-nts-path");
  await expect(path).toHaveAttribute("role", "group");
  await expect(path).toHaveAttribute("aria-label", ui(locale, "knowledge.emcomm-nts-path-label"));
  await expect(path.locator("b")).toHaveText(ui(locale, "knowledge.emcomm-nts-path-label"));
  // 分组名已由 aria-label 播报，可见前缀不再重复读一遍。
  await expect(path.locator("b")).toHaveAttribute("aria-hidden", "true");
  await expect(path.locator("span")).toHaveText([
    ui(locale, "knowledge.rg-zone-preamble"),
    ui(locale, "knowledge.emcomm-tail-address"),
    ui(locale, "tools.radiogram-body"),
    ui(locale, "knowledge.emcomm-tail-signature"),
  ]);
  await expect(path.locator("i[aria-hidden='true']")).toHaveCount(3);

  const sheet = nts.locator(".md-ew-sheet");
  await expect(sheet).toHaveAttribute("role", "group");
  await expect(sheet).toHaveAttribute("aria-label", ui(locale, "knowledge.emcomm-sheet-aria"));
  await expect(sheet.locator(".md-ew-sheet-head span")).toHaveText([
    ui(locale, "knowledge.emcomm-sheet-head"),
    tpv(locale, "knowledge.rg-index-fields", 8, ["8"]),
  ]);
  const fields = sheet.locator(".md-ew-sheet-fields li");
  await expect(fields).toHaveCount(NTS.fields.length);
  for (const [index, field] of NTS.fields.entries()) {
    const item = fields.nth(index);
    await expect(item.locator("span")).toHaveText(String(index + 1).padStart(2, "0"));
    await expect(item).toHaveText(
      `${String(index + 1).padStart(2, "0")}${locale === "zh" ? field.zh : ui(locale, field.key)}`,
    );
  }
  const tail = sheet.locator(".md-ew-sheet-tail span");
  await expect(tail).toHaveCount(NTS.tail.length);
  for (const [index, part] of NTS.tail.entries()) {
    await expect(tail.nth(index)).toHaveText(
      locale === "zh" ? part.zh : ui(locale, part.key),
    );
  }
  await expect(sheet.locator(".md-ew-sheet-note")).toHaveText(
    ui(locale, "knowledge.emcomm-sheet-note"),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.emcomm-field-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectFreqPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-ew-freq");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.emcomm-freq-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    fill(ui(locale, "log.labels-qsos-pages"), [
      tpv(locale, "exam.formula-item-count", 4, ["4"]),
      tpv(locale, "knowledge.rt-band-count", 3, ["3"]),
      ui(locale, "knowledge.emcomm-freq-scope"),
    ]),
  );

  const caveat = panel.locator(".md-ew-caveat");
  await expect(caveat).toHaveAttribute("role", "note");
  await expect(caveat.locator(".md-ew-caveat-ico svg")).toHaveCount(1);
  await expect(caveat.locator(".md-ew-caveat-text b")).toHaveText(
    ui(locale, "knowledge.emcomm-caveat-title"),
  );
  await expect(caveat.locator(".md-ew-caveat-text span")).toHaveText(
    ui(locale, "knowledge.emcomm-caveat-text"),
  );
  const caveatLink = caveat.locator(".md-ew-caveat-link");
  await expect(caveatLink).toHaveAttribute("href", "/bandplan");
  await expect(caveatLink).toHaveText(ui(locale, "shell.band-plan"));

  const bands = panel.locator(".md-ew-band");
  await expect(bands).toHaveCount(BANDS.length);
  for (const [bandIndex, band] of BANDS.entries()) {
    const section = bands.nth(bandIndex);
    const items = FREQS.filter((f) => f.band === band);
    const labelCount = items.length;
    await expect(section).toHaveAttribute("data-band", band);
    await expect(section).toHaveAttribute(
      "aria-label",
      tpv(locale, "knowledge.emcomm-band-aria", labelCount, [band]),
    );
    await expect(section.locator(".md-ew-band-id")).toHaveText(band);
    const useText =
      band === "HF"
        ? fill(ui(locale, "common.pair"), [ui(locale, "knowledge.emcomm-use-traffic"), "LSB"])
        : ui(locale, "knowledge.emcomm-use-calling");
    await expect(section.locator(".md-ew-band-use")).toHaveText(useText);
    await expect(section.locator(".md-ew-band-count")).toHaveText(
      tpv(locale, "exam.formula-item-count", items.length, [String(items.length)]),
    );
    const plates = section.locator(".md-ew-plates");
    await expect(plates).toHaveAttribute("role", "list");
    await expect(plates).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.emcomm-plates-aria", [band]),
    );
    const cards = plates.locator(".md-ew-plate");
    await expect(cards).toHaveCount(items.length);
    for (const [itemIndex, freq] of items.entries()) {
      const card = cards.nth(itemIndex);
      await expect(card).toHaveAttribute("role", "listitem");
      await expect(card).toHaveAttribute("data-key", freq.key);
      await expect(card.locator(".md-ew-plate-use")).toHaveText(
        locale === "zh" ? freq.usage.zh : ui(locale, freq.usage.key),
      );
      await expect(card.locator(".md-ew-plate-val b")).toHaveText(freq.value);
      await expect(card.locator(".md-ew-plate-val i")).toHaveText(freq.unit);
      if (freq.long) {
        await expect(card.locator(".md-ew-plate-val")).toHaveAttribute("data-long", "1");
      } else {
        await expect(card.locator(".md-ew-plate-val")).not.toHaveAttribute("data-long", "1");
      }
      await expect(card.locator(".md-ew-plate-band")).toHaveText(freq.band);
      if (freq.mode) {
        await expect(card.locator(".md-ew-plate-mode")).toHaveText(freq.mode);
      } else {
        await expect(card.locator(".md-ew-plate-mode")).toHaveCount(0);
      }
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    fill(ui(locale, "knowledge.emcomm-freq-foot"), [
      tpv(locale, "knowledge.emcomm-count-freqs", 4, ["4"]),
      tpv(locale, "knowledge.emcomm-count-values", 5, ["5"]),
    ]),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectRulesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-ew-rules");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.emcomm-rules-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    tpv(locale, "knowledge.emcomm-rules-meta", 5, ["5"]),
  );
  const lead = RULES.find((r) => r.lead)!;
  const leadCard = panel.locator(".md-ew-rule-lead");
  await expect(leadCard).toHaveCount(1);
  await expect(leadCard).toHaveAttribute("data-key", lead.key);
  await expect(leadCard.locator(".md-ew-rule-no")).toHaveText(lead.no);
  await expect(leadCard.locator(".md-ew-rule-tag")).toHaveText(
    locale === "zh" ? lead.tag.zh : ui(locale, lead.tag.key),
  );
  await expect(leadCard.locator(".md-ew-rule-en")).toHaveText(lead.en);
  await expect(leadCard.locator(".md-ew-rule-title")).toHaveText(
    ui(locale, "knowledge.emcomm-rule-lead-title"),
  );
  await expect(leadCard.locator("p")).toHaveText(body(locale, lead.text));
  const stamp = leadCard.locator(".md-ew-stamp");
  await expect(stamp).toHaveAttribute("aria-hidden", "true");
  await expect(stamp.locator("b")).toHaveText([
    ui(locale, "knowledge.emcomm-stamp-listen"),
    ui(locale, "knowledge.emcomm-stamp-send"),
  ]);
  await expect(stamp.locator("i")).toHaveText("LISTEN FIRST");

  const rest = RULES.filter((r) => !r.lead);
  const cards = panel.locator(".md-ew-rule");
  await expect(cards).toHaveCount(rest.length);
  for (const [index, rule] of rest.entries()) {
    const node = cards.nth(index);
    await expect(node).toHaveAttribute("data-key", rule.key);
    await expect(node.locator(".md-ew-rule-no")).toHaveText(rule.no);
    await expect(node.locator(".md-ew-rule-tag")).toHaveText(
      locale === "zh" ? rule.tag.zh : ui(locale, rule.tag.key),
    );
    await expect(node.locator(".md-ew-rule-en")).toHaveText(rule.en);
    await expect(node.locator("p")).toHaveText(body(locale, rule.text));
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.emcomm-rules-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectOrgsPanel(page, locale);
  await expectFieldPanel(page, locale);
  await expectFreqPanel(page, locale);
  await expectRulesPanel(page, locale);

  const pageLocator = page.locator(".md-ew-page");
  // 频值被拆成 `145.000` + `MHz` 两块排版，按空白归一后再核对原文段。
  const text = (await pageLocator.innerText()).replace(/\s+/g, " ");
  for (const phrase of ALL_STRINGS) {
    const expected = body(locale, phrase).replace(/\s+/g, " ");
    expect(text, `${locale}：原文段「${phrase}」`).toContain(expected);
  }
  for (const freq of FREQS) {
    expect(text, `${locale}：频值「${freq.name}」`).toContain(`${freq.value} ${freq.unit}`);
    expect(text, `${locale}：用途「${freq.usage.zh}」`).toContain(
      locale === "zh" ? freq.usage.zh : ui(locale, freq.usage.key),
    );
  }
  for (const leak of LEAK_PHRASES) {
    expect(text, `${locale}：不应出现设计期说明「${leak}」`).not.toContain(leak);
  }
  await expect(pageLocator.locator("button, input, select, textarea")).toHaveCount(0);
  const s9Classes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".md-ew-page *"))
      .flatMap((el) => Array.from(el.classList))
      .filter((name) => name.startsWith("s9-")),
  );
  expect(s9Classes, "产品页不应出现设计板 s9- 类名").toEqual([]);
  await expect(page.locator(".md-ew-page .md-panel-head-title")).toHaveCount(4);
  await expect(page.locator(".md-ew-page .md-panel-foot")).toHaveCount(4);
}

test("现代风应急通信 EmComm：页头值班台卡、四块面板与 25 段原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEmcomm(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  const before = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-ew-page .md-panel-head-title"),
      (el) => getComputedStyle(el, "::before").content,
    ),
  );
  expect(before, "read 签名不在带编号的面板标题前再加计数").toEqual([
    "none",
    "none",
    "none",
    "none",
  ]);
});

test("现代风应急通信 EmComm：各档宽度版式、证章卡与频率板重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEmcomm(page);
  await revealPanels(page);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const leaves = Array.from(
        document.querySelectorAll(
          [
            ".md-ew-count span",
            ".md-ew-title-mod",
            ".md-ew-scope",
            ".md-ew-crest-head span",
            ".md-ew-crest-main b",
            ".md-ew-crest-list span",
            ".md-ew-crest-note",
            ".md-ew-lead",
            ".md-ew-org-scope",
            ".md-ew-org-name h4",
            ".md-ew-org p",
            ".md-ew-node-name h4",
            ".md-ew-node p",
            ".md-ew-key",
            ".md-ew-nts-name h4",
            ".md-ew-nts-main > p",
            ".md-ew-link",
            ".md-ew-nts-path b",
            ".md-ew-nts-path span",
            ".md-ew-sheet-head span",
            ".md-ew-sheet-fields li",
            ".md-ew-sheet-tail span",
            ".md-ew-sheet-note",
            ".md-ew-caveat-text b",
            ".md-ew-caveat-text span",
            ".md-ew-caveat-link",
            ".md-ew-band-id",
            ".md-ew-band-use",
            ".md-ew-band-count",
            ".md-ew-plate-use",
            ".md-ew-plate-val b",
            ".md-ew-rule-no",
            ".md-ew-rule-tag",
            ".md-ew-rule-title",
            ".md-ew-rule-lead p",
            ".md-ew-rule p",
            ".md-ew-stamp b",
            ".md-panel-head-title",
            ".md-panel-head-meta",
            ".md-panel-foot",
          ].join(", "),
        ),
      );
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-ew-scope, .md-ew-crest, .md-ew-crest-list, .md-ew-org, .md-ew-org-top, .md-ew-org-name, .md-ew-node, .md-ew-keys, .md-ew-key, .md-ew-nts, .md-ew-sheet, .md-ew-sheet-fields li, .md-ew-sheet-tail span, .md-ew-caveat, .md-ew-band, .md-ew-plate, .md-ew-rule-lead, .md-ew-rule, .md-panel-head",
        ),
        (el) => ({
          cls: (el as HTMLElement).className,
          overflow: Math.max(
            el.scrollWidth - el.clientWidth,
          ),
        }),
      );
      const side = q(".md-ew-head-side");
      const sideShown = getComputedStyle(side).display !== "none";
      const hfPlates = q(".md-ew-band[data-band='HF'] .md-ew-plates");
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        titleModSize: cs(".md-ew-title-mod").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        headBottom: rect(".md-page-head").bottom,
        headActionsDisplay: getComputedStyle(q(".md-page-head-actions")).display,
        sideShown,
        sideW: rect(".md-ew-head-side").width,
        sideTop: rect(".md-ew-head-side").top,
        scopeBottom: rect(".md-ew-scope").bottom,
        crestDir: cs(".md-ew-crest-list").flexDirection,
        orgCols: cols(".md-ew-org-list"),
        orgH4: cs(".md-ew-org-name h4").fontSize,
        nodesCols: cols(".md-ew-nodes"),
        ntsCols: cols(".md-ew-nts"),
        sheetCols: cols(".md-ew-sheet-fields"),
        tailCols: cols(".md-ew-sheet-tail"),
        bandsCols: cols(".md-ew-bands"),
        hfPlatesDir: getComputedStyle(hfPlates).display === "grid" ? "grid" : "flex",
        plateSize: cs(".md-ew-plate[data-key='vhf'] .md-ew-plate-val b").fontSize,
        longSize: cs(".md-ew-plate[data-key='hf-7'] .md-ew-plate-val b").fontSize,
        ruleLeadCols: cs(".md-ew-rule-lead").gridTemplateColumns.split(" ").length,
        ruleTitleSize: cs(".md-ew-rule-title").fontSize,
        stampDir: cs(".md-ew-stamp").flexDirection,
        stampSize: cs(".md-ew-stamp b").fontSize,
        ruleGridCols: cols(".md-ew-rule-grid"),
        bodyPad: Array.from(
          document.querySelectorAll(".md-ew-page .md-panel-body"),
          (el) => getComputedStyle(el).padding,
        ),
        flushPanels: Array.from(
          document.querySelectorAll(".md-ew-page .md-panel-body[data-flush='true']"),
          (el) => el.closest(".md-panel")?.id ?? "",
        ),
        footBorder: Array.from(
          document.querySelectorAll(".md-ew-page .md-panel-foot"),
          (el) => getComputedStyle(el).borderTopWidth,
        ),
        leadPad: cs(".md-ew-lead").padding,
        leadBorder: cs(".md-ew-lead").borderBottomWidth,
        bandsPad: cs(".md-ew-bands").padding,
        ruleGridPad: cs(".md-ew-rule-grid").padding,
        metaPos: cs(".md-ew-page .md-panel-head-meta").position,
        metaVisible: Array.from(
          document.querySelectorAll(".md-ew-page .md-panel-head-meta"),
          (el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden";
          },
        ),
        hanCount: han.length,
        minHan: han.length
          ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
          : null,
      };
    });
    const tag = `@ ${width}`;
    expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
    expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
    expect(layout.titleModSize, `${tag} 等宽后缀字号`).toBe("12px");
    expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
    if (width >= 1024) {
      expect(layout.sideShown, `${tag} 值班台卡显示`).toBe(true);
      expect(layout.sideW, `${tag} 值班台卡 300px`).toBeCloseTo(300, 0);
      expect(layout.crestDir, `${tag} 台卡读数纵向`).toBe("column");
    } else if (width >= 720) {
      expect(layout.sideShown, `${tag} 平板台卡显示`).toBe(true);
      expect(layout.headActionsDisplay, `${tag} 页头动作区显示`).toBe("flex");
      expect(layout.sideW, `${tag} 台卡铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.sideTop, `${tag} 台卡落在范围说明之后`).toBeGreaterThan(
        layout.scopeBottom,
      );
      expect(layout.sideTop - layout.scopeBottom, `${tag} 台卡上间距 12px`).toBeCloseTo(12, 0);
      expect(layout.crestDir, `${tag} 台卡读数横排`).toBe("row");
    } else {
      expect(layout.sideShown, `${tag} 窄屏台卡隐藏`).toBe(false);
      expect(layout.headActionsDisplay, `${tag} 页头动作区随台卡收起`).toBe("none");
      expect(layout.headBottom - layout.scopeBottom, `${tag} 页头底部不留空行`).toBeLessThanOrEqual(
        1,
      );
    }
    expect(layout.orgCols, `${tag} 证章卡列数`).toBe(
      width >= 1024 ? 3 : width >= 720 ? 2 : 1,
    );
    expect(layout.orgH4, `${tag} 组织缩写字号`).toBe(width < 480 ? "20px" : "22px");
    expect(layout.nodesCols, `${tag} 节点卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.ntsCols, `${tag} NTS 卡列数`).toBe(width >= 1024 ? 2 : 1);
    expect(layout.sheetCols, `${tag} 报头表列数`).toBe(width >= 720 ? 4 : 2);
    expect(layout.tailCols, `${tag} 报尾列数`).toBe(3);
    expect(layout.bandsCols, `${tag} 波段列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.hfPlatesDir, `${tag} HF 频点排列`).toBe(width >= 720 ? "grid" : "flex");
    expect(layout.plateSize, `${tag} 频值字号`).toBe(width < 480 ? "20px" : "24px");
    expect(layout.longSize, `${tag} 长频值字号`).toBe(width < 480 ? "17px" : "19px");
    expect(layout.ruleLeadCols, `${tag} 总则卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.ruleTitleSize, `${tag} 总则标题字号`).toBe(width < 480 ? "19px" : "22px");
    expect(layout.stampDir, `${tag} 印章方向`).toBe(width >= 720 ? "column" : "row");
    expect(layout.stampSize, `${tag} 印章字号`).toBe(width >= 720 ? "26px" : "18px");
    expect(layout.ruleGridCols, `${tag} 纪律卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.bodyPad, `${tag} 四块面板正文内距`).toEqual([
      "14px",
      "14px",
      "14px",
      "14px",
    ]);
    // 四块面板都走默认正文（不写 flush）；导语下沿与四块脚注上沿是正文内缩进 14px 的分隔线。
    expect(layout.flushPanels, `${tag} flush 面板`).toEqual([]);
    expect(layout.footBorder, `${tag} 四块脚注上沿分隔线`).toEqual([
      "1px",
      "1px",
      "1px",
      "1px",
    ]);
    expect(layout.leadPad, `${tag} 导语内距`).toBe("0px 0px 12px");
    expect(layout.leadBorder, `${tag} 导语下沿分隔线`).toBe("1px");
    expect(layout.bandsPad, `${tag} 波段网格内距`).toBe(
      width >= 720 ? "12px 0px 14px" : "12px 0px",
    );
    expect(layout.ruleGridPad, `${tag} 纪律卡网格内距`).toBe(
      width >= 720 ? "12px 0px 14px" : "8px 0px 14px",
    );
    expect(layout.metaPos, `${tag} 面板 meta 不隐藏`).toBe("static");
    expect(layout.metaVisible, `${tag} 面板 meta 可见`).toEqual([true, true, true, true]);
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风应急通信 EmComm：原地切换语言时值班台卡、面板与 25 段原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openEmcomm(page);
  await revealPanels(page);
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

test("现代风应急通信 EmComm：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({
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
        ".md-ew-page .md-page-head",
        "#md-ew-orgs .md-ew-org",
        "#md-ew-field .md-ew-node",
        "#md-ew-freq .md-ew-band",
        "#md-ew-rules .md-ew-rule-lead",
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
              root.querySelectorAll<HTMLElement>(".md-ew-page > [aria-hidden='true']"),
              (el) => el.offsetHeight,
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
        link.href = "/emcomm";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 组织与概念应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 现场节点与报文不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 应急频率不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 值班五律不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-ew-rules")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#md-ew-field, #md-ew-freq, #md-ew-rules"),
          (panel) => Math.round(panel.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块延迟面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 2} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(placeholder);
      }
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风应急通信 EmComm：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openEmcomm(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-ew-page .md-page-head, .md-ew-scope, .md-ew-crest, .md-ew-org, .md-ew-node, .md-ew-nts, .md-ew-sheet, .md-ew-caveat, .md-ew-band, .md-ew-plate, .md-ew-rule-lead, .md-ew-rule, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          orgCols: cols(".md-ew-org-list"),
          nodesCols: cols(".md-ew-nodes"),
          ntsCols: cols(".md-ew-nts"),
          bandsCols: cols(".md-ew-bands"),
          ruleGridCols: cols(".md-ew-rule-grid"),
          sideDisplay: cs(".md-ew-head-side").display,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.orgCols, `${tag} 证章卡列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.nodesCols, `${tag} 节点卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.ntsCols, `${tag} NTS 卡列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.bandsCols, `${tag} 波段列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.ruleGridCols, `${tag} 纪律卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.sideDisplay, `${tag} 台卡显隐`).toBe(width >= 720 ? "flex" : "none");
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风应急通信 EmComm：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openEmcomm(page, { theme, locale });
    await revealPanels(page);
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

test("像素风应急通信 EmComm：保留旧版三张卡片（组织与概念 + 应急常用频率 + 操作要点）", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/emcomm");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.emergency-comms-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-ew-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("组织与概念");
  expect(mainText).toContain("应急常用频率");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("Amateur Radio Emergency Service，美国业余无线电应急服务组织。");
  expect(mainText).toContain("记录完整通信日志，重要信息复诵确认。");
});
