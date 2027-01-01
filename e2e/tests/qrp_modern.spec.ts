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
 * 现代风 QRP 低功率操作（`/qrp`，S9 低功率值机台 LOW-POWER DESK）。
 *
 * 覆盖：页头派生计数 / 范围说明三内链 / 300px 功率读数卡 / 01 四档限值条与三条概念 /
 * 02 两张传播卡（模式 tag + 频点牌）/ 03 装台四件（四枚字形、天线行抬高）/ 04 上台四条
 * （总则 + 三张平行卡）；三语原地切换；三语 × 多档宽度零溢出与版式断言；Deferred 分批
 * 挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `QRP_TIER_META` 同序的四档功率口径。 */
const TIERS = [
  { limit: "< 1 W", name: "QRPp", nameKey: "knowledge.qrp-tier-qrpp-name", noteKey: "knowledge.qrp-tier-qrpp-note", tone: "accent" },
  { limit: "≤ 5 W", name: "QRP · CW", nameKey: "knowledge.qrp-tier-cw-name", noteKey: "knowledge.qrp-tier-trad-note", tone: "blue" },
  { limit: "≤ 10 W", name: "QRP · SSB", nameKey: "knowledge.qrp-tier-ssb-name", noteKey: "knowledge.qrp-tier-trad-note", tone: "blue" },
  { limit: "20 W", name: "机型降功率", nameKey: "knowledge.qrp-tier-derate-name", noteKey: "knowledge.qrp-tier-derate-note", tone: "" },
] as const;

/** 与 core `QRP_CONCEPT_META` / `QRP_CONCEPTS` 同序的 5 条概念。 */
const CONCEPTS = [
  {
    key: "qrp",
    no: "01",
    en: "STANDARD QRP",
    group: "power",
    term: "QRP",
    text: "低功率操作；传统口径为 CW 不超过 5W、SSB 不超过 10W，口语中也常泛指 5W 以下。",
    read: [
      { label: "CW", labelLocale: false, value: "≤ 5 W" },
      { label: "SSB", labelLocale: false, value: "≤ 10 W" },
    ],
  },
  {
    key: "qrpp",
    no: "02",
    en: "ULTRA-LOW",
    group: "power",
    term: "QRPp",
    text: "极小功率操作，通常 1W 以下，挑战传播极限。",
    read: [{ label: "功率", labelLocale: true, value: "< 1 W" }],
  },
  {
    key: "spirit",
    no: "03",
    en: "THE SPIRIT",
    group: "power",
    term: "QRP 精神",
    text: "以最小功率完成最远通联，重技巧与传播而非堆功率。",
    creed: true,
    read: [],
  },
  {
    key: "weak",
    no: "04",
    en: "WEAK SIGNAL",
    group: "prop",
    term: "弱信号模式",
    text: "FT8 / WSPR / JS8 等弱信号模式让 QRP 也能完成远距离通联。",
    modes: ["FT8", "WSPR", "JS8"],
    read: [],
  },
  {
    key: "calling",
    no: "05",
    en: "CALLING SPOTS",
    group: "prop",
    term: "QRP 聚集频率",
    text: "各波段低端为 QRP 聚集区，如 40m 7.030、20m 14.060。",
    spots: [
      ["40m", "7.030"],
      ["20m", "14.060"],
    ],
    read: [],
  },
] as const;

/** 与 core `QRP_RIG_META` / `QRP_RIGS` 同序的 4 件装台设备。 */
const RIGS = [
  {
    key: "rig",
    no: "01",
    en: "TRANSCEIVER",
    term: "QRP 收发信机",
    text: "Yaesu FT-818、ICOM IC-705 等内置电池的便携机（Xiegu G90 等 20W 机型可降功率当 QRP 使用）。",
    keys: [
      { zh: "内置电池", key: "knowledge.qrp-key-battery" },
      { zh: "可降功率", key: "knowledge.qrp-key-derate" },
    ],
    lead: null,
    elevated: false,
  },
  {
    key: "kit",
    no: "02",
    en: "DIY KIT",
    term: "DIY 套件",
    text: "QRP Labs QCX 等低成本 CW 套件，焊接入门首选。",
    keys: [
      { zh: "低成本", key: "knowledge.qrp-key-low-cost" },
      { zh: "焊接入门", key: "knowledge.qrp-key-soldering" },
    ],
    lead: null,
    elevated: false,
  },
  {
    key: "antenna",
    no: "03",
    en: "ANTENNA",
    term: "天线",
    text: "高效谐振天线比功率更重要：全尺寸偶极、垂直或便携线天线。",
    keys: [
      { zh: "谐振", key: "knowledge.at-fig-resonance" },
      { zh: "全尺寸", key: "knowledge.qrp-key-full-size" },
    ],
    lead: { zh: "效率 > 功率", key: "knowledge.qrp-key-efficiency" },
    elevated: true,
  },
  {
    key: "power",
    no: "04",
    en: "POWER",
    term: "电源",
    text: "磷酸铁锂 / 聚合物电池，轻便且放电特性好。",
    keys: [
      { zh: "轻便", key: "knowledge.qrp-key-light" },
      { zh: "放电好", key: "knowledge.qrp-key-discharge" },
    ],
    lead: null,
    elevated: false,
  },
] as const;

/** 与 core `QRP_TIP_META` / `QRP_TIPS` 同序的 4 条上台要点。 */
const TIPS = [
  {
    key: "prop",
    no: "01",
    en: "CONDITIONS",
    tag: { zh: "传播", key: "rpg.station-propagation" },
    text: "QRP 靠天吃饭，选对传播时间与波段比盲目发射更重要。",
    lead: true,
  },
  {
    key: "mode",
    no: "02",
    en: "MODE",
    tag: { zh: "模式", key: "log.mode" },
    text: "优先 CW 与弱信号数字模式，SSB 小功率很难被抄收。",
    lead: false,
  },
  {
    key: "report",
    no: "03",
    en: "REPORT",
    tag: { zh: "报功率", key: "knowledge.qrp-tag-report" },
    text: "主动报告 QRP 功率，许多电台会特别关照小功率信号。",
    lead: false,
  },
  {
    key: "award",
    no: "04",
    en: "AWARDS",
    tag: { zh: "赛事", key: "knowledge.qrp-tag-awards" },
    text: "参加 QRP 竞赛与奖状（如 QRP DXCC、QRP ARCI），累积成就感。",
    lead: false,
  },
] as const;

/** 22 段并列原文：5 概念 × 2 + 4 设备 × 2 + 4 要点。 */
const ALL_STRINGS: string[] = [
  ...CONCEPTS.flatMap((c) => [c.term, c.text]),
  ...RIGS.flatMap((r) => [r.term, r.text]),
  ...TIPS.map((t) => t.text),
];

/** Deferred 占位：`21rem` / `20rem` / `20rem`。 */
const PLACEHOLDERS = [336, 320, 320];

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
  "s9-qrp-",
];

const SCOPE_LINKS = [
  { href: "/operating", key: "shell.operating-practice" },
  { href: "/portable", key: "shell.sota-pota" },
  { href: "/transceiver", key: "shell.transceivers" },
] as const;

const WIDTHS = [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

function countText(locale: Locale): string {
  return [
    uiF(locale, "exam.confusables-concepts-count", ["5"]),
    uiF(locale, "knowledge.qrp-count-rigs", ["4"]),
    uiF(locale, "knowledge.cw-tip-count", ["4"]),
  ].join(" · ");
}

function scopeText(locale: Locale): string {
  return uiF(
    locale,
    "knowledge.qrp-scope",
    SCOPE_LINKS.map((link) => ui(locale, link.key)),
  );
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

async function openQrp(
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
  await page.goto("/qrp");
  await expect(page.locator(".md-qrp-page")).toBeVisible();
  await expect(page.locator(".md-qrp-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-qrp-tips")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-qrp-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of [
    "#md-qrp-power",
    "#md-qrp-prop",
    "#md-qrp-kit",
    "#md-qrp-tips",
  ]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.qrp-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.qrp-kicker"),
  );
  await expect(page.locator(".md-qrp-title-mod")).toHaveText(
    ui(locale, "knowledge.qrp-title-mod"),
  );
  await expect(page.locator(".md-qrp-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "knowledge.the-qrp-mindset-operating"),
  );

  const scope = page.locator(".md-qrp-scope");
  await expect(scope).toHaveText(scopeText(locale));
  const links = scope.locator("a");
  await expect(links).toHaveCount(SCOPE_LINKS.length);
  for (const [index, link] of SCOPE_LINKS.entries()) {
    await expect(links.nth(index)).toHaveAttribute("href", link.href);
    await expect(links.nth(index)).toHaveText(ui(locale, link.key));
  }

  const crest = page.locator(".md-qrp-crest");
  await expect(crest).toHaveCount(1);
  await expect(crest).toHaveAttribute("role", "group");
  await expect(crest).toHaveAttribute("aria-label", ui(locale, "knowledge.qrp-crest-aria"));
  await expect(crest.locator(".md-qrp-crest-head span")).toHaveText([
    ui(locale, "knowledge.qrp-crest-head"),
    "W",
  ]);
  await expect(crest.locator(".md-qrp-crest-main b")).toHaveText("5");
  await expect(crest.locator(".md-qrp-crest-unit")).toHaveText("W");
  await expect(crest.locator(".md-qrp-crest-main i")).toHaveText(
    ui(locale, "knowledge.qrp-crest-cw"),
  );
  const crestRows = crest.locator(".md-qrp-crest-list li");
  await expect(crestRows).toHaveCount(3);
  await expect(crestRows.nth(0).locator("b")).toHaveText("10 W");
  await expect(crestRows.nth(0).locator("span")).toHaveText(
    ui(locale, "knowledge.qrp-crest-ssb"),
  );
  await expect(crestRows.nth(1).locator("b")).toHaveText("1 W");
  await expect(crestRows.nth(1).locator("span")).toHaveText(
    ui(locale, "knowledge.qrp-crest-qrpp"),
  );
  await expect(crestRows.nth(2).locator("b")).toHaveText("20 W");
  await expect(crestRows.nth(2).locator("span")).toHaveText(
    ui(locale, "knowledge.qrp-crest-derate"),
  );
  await expect(crest.locator(".md-qrp-crest-note")).toHaveText(
    ui(locale, "knowledge.qrp-crest-note"),
  );
}

async function expectPowerPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qrp-power");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qrp-power-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.qrp-power-meta", ["4", "3"]),
  );

  const ladder = panel.locator(".md-qrp-ladder");
  await expect(ladder).toHaveAttribute("role", "list");
  await expect(ladder).toHaveAttribute("aria-label", ui(locale, "knowledge.qrp-ladder-aria"));
  const tiers = ladder.locator(".md-qrp-tier");
  await expect(tiers).toHaveCount(TIERS.length);
  for (const [index, tier] of TIERS.entries()) {
    const node = tiers.nth(index);
    await expect(node).toHaveAttribute("role", "listitem");
    await expect(node).toHaveAttribute("data-tone", tier.tone);
    await expect(node.locator(".md-qrp-tier-limit")).toHaveText(tier.limit);
    await expect(node.locator(".md-qrp-tier-name")).toHaveText(ui(locale, tier.nameKey));
    await expect(node.locator(".md-qrp-tier-note")).toHaveText(ui(locale, tier.noteKey));
  }

  const rows = panel.locator(".md-qrp-row");
  const power = CONCEPTS.filter((c) => c.group === "power");
  await expect(rows).toHaveCount(power.length);
  for (const [index, concept] of power.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-key", concept.key);
    await expect(row.locator(".md-qrp-row-no")).toHaveText(concept.no);
    await expect(row.locator(".md-qrp-row-en")).toHaveText(concept.en);
    await expect(row.locator(".md-qrp-row-term h4")).toHaveText(body(locale, concept.term));
    await expect(row.locator(".md-qrp-row-text")).toHaveText(body(locale, concept.text));
    const chips = row.locator(".md-qrp-row-read span");
    await expect(chips).toHaveCount(concept.read.length);
    for (const [chipIndex, chip] of concept.read.entries()) {
      const node = chips.nth(chipIndex);
      await expect(node.locator("i")).toHaveText(
        chip.labelLocale ? ui(locale, "contest.power") : chip.label,
      );
      await expect(node.locator("b")).toHaveText(chip.value);
    }
    if ("creed" in concept && concept.creed) {
      await expect(row).toHaveAttribute("data-creed", "1");
      await expect(row.locator(".md-qrp-row-read")).not.toBeVisible();
    } else {
      await expect(row).not.toHaveAttribute("data-creed", "1");
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.qrp-power-foot"));
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectPropPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qrp-prop");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qrp-prop-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.qrp-prop-meta", ["2"]),
  );
  await expect(panel.locator(".md-qrp-lead")).toHaveText(ui(locale, "knowledge.qrp-prop-lead"));

  const cards = panel.locator(".md-qrp-prop-card");
  const prop = CONCEPTS.filter((c) => c.group === "prop");
  await expect(cards).toHaveCount(prop.length);
  for (const [index, card] of prop.entries()) {
    const node = cards.nth(index);
    await expect(node).toHaveAttribute("data-key", card.key);
    await expect(node.locator(".md-qrp-prop-no")).toHaveText(card.no);
    await expect(node.locator(".md-qrp-prop-en")).toHaveText(card.en);
    await expect(node.locator("h4")).toHaveText(body(locale, card.term));
    await expect(node.locator("p")).toHaveText(body(locale, card.text));
    if ("modes" in card && card.modes) {
      const modes = node.locator(".md-qrp-modes");
      await expect(modes).toHaveAttribute("role", "list");
      await expect(modes).toHaveAttribute("aria-label", ui(locale, "knowledge.qrp-modes-aria"));
      await expect(modes.locator(".md-qrp-mode")).toHaveText([...card.modes]);
    } else {
      await expect(node.locator(".md-qrp-modes")).toHaveCount(0);
    }
    if ("spots" in card && card.spots) {
      const plates = node.locator(".md-qrp-plates");
      await expect(plates).toHaveAttribute("role", "list");
      await expect(plates).toHaveAttribute("aria-label", ui(locale, "knowledge.qrp-spots-aria"));
      const items = plates.locator(".md-qrp-plate");
      await expect(items).toHaveCount(card.spots.length);
      for (const [plateIndex, [band, freq]] of card.spots.entries()) {
        const plate = items.nth(plateIndex);
        await expect(plate).toHaveAttribute("role", "listitem");
        await expect(plate.locator(".md-qrp-plate-band")).toHaveText(band);
        await expect(plate.locator(".md-qrp-plate-freq")).toHaveText(freq);
        await expect(plate.locator(".md-qrp-plate-label")).toHaveText(
          ui(locale, "knowledge.qrp-plate-label"),
        );
      }
    } else {
      await expect(node.locator(".md-qrp-plates")).toHaveCount(0);
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.qrp-prop-foot"));
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectKitPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qrp-kit");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qrp-kit-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.qrp-kit-meta", ["4"]),
  );
  const list = panel.locator(".md-qrp-kit-list");
  await expect(list).toHaveAttribute("role", "list");
  await expect(list).toHaveAttribute("aria-label", ui(locale, "knowledge.qrp-kit-aria"));

  const rows = list.locator(".md-qrp-kit-row");
  await expect(rows).toHaveCount(RIGS.length);
  for (const [index, rig] of RIGS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("role", "listitem");
    await expect(row).toHaveAttribute("data-key", rig.key);
    if (rig.elevated) {
      await expect(row).toHaveAttribute("data-elevated", "1");
    } else {
      await expect(row).not.toHaveAttribute("data-elevated", "1");
    }
    await expect(row.locator(".md-qrp-kit-no")).toHaveText(rig.no);
    await expect(row.locator(".md-qrp-kit-en")).toHaveText(rig.en);
    await expect(row.locator(".md-qrp-kit-name h4")).toHaveText(body(locale, rig.term));
    await expect(row.locator(".md-qrp-kit-text")).toHaveText(body(locale, rig.text));
    const glyph = row.locator("svg.md-qrp-glyph-svg");
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute("aria-hidden", "true");
    const keys = row.locator(".md-qrp-key");
    const expected = [
      ...(rig.lead ? [{ key: rig.lead.key, zh: rig.lead.zh }] : []),
      ...rig.keys.map((k) => ({ key: k.key, zh: k.zh })),
    ];
    await expect(keys).toHaveCount(expected.length);
    for (const [keyIndex, item] of expected.entries()) {
      const chip = keys.nth(keyIndex);
      // 中文界面下词条值必须与 core 摘词逐字一致（复用词条也一样）。
      const text = locale === "zh" ? item.zh : ui(locale, item.key);
      await expect(chip).toHaveText(text);
      if (index === 2 && keyIndex === 0) {
        await expect(chip).toHaveAttribute("data-lead", "1");
      } else {
        await expect(chip).not.toHaveAttribute("data-lead", "1");
      }
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.qrp-kit-foot"));
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectTipsPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qrp-tips");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qrp-tips-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.qrp-tips-meta", ["4"]),
  );
  const lead = TIPS.find((t) => t.lead)!;
  const leadCard = panel.locator(".md-qrp-rule-lead");
  await expect(leadCard).toHaveCount(1);
  await expect(leadCard).toHaveAttribute("data-key", lead.key);
  await expect(leadCard.locator(".md-qrp-rule-no")).toHaveText(lead.no);
  await expect(leadCard.locator(".md-qrp-rule-tag")).toHaveText(
    locale === "zh" ? lead.tag.zh : ui(locale, lead.tag.key),
  );
  await expect(leadCard.locator(".md-qrp-rule-en")).toHaveText(lead.en);
  await expect(leadCard.locator("p")).toHaveText(body(locale, lead.text));

  const rest = TIPS.filter((t) => !t.lead);
  const cards = panel.locator(".md-qrp-rule");
  await expect(cards).toHaveCount(rest.length);
  for (const [index, tip] of rest.entries()) {
    const node = cards.nth(index);
    await expect(node).toHaveAttribute("data-key", tip.key);
    await expect(node.locator(".md-qrp-rule-no")).toHaveText(tip.no);
    await expect(node.locator(".md-qrp-rule-tag")).toHaveText(
      locale === "zh" ? tip.tag.zh : ui(locale, tip.tag.key),
    );
    await expect(node.locator(".md-qrp-rule-en")).toHaveText(tip.en);
    await expect(node.locator("p")).toHaveText(body(locale, tip.text));
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.qrp-tips-foot"));
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectPowerPanel(page, locale);
  await expectPropPanel(page, locale);
  await expectKitPanel(page, locale);
  await expectTipsPanel(page, locale);

  const pageLocator = page.locator(".md-qrp-page");
  const text = await pageLocator.innerText();
  for (const phrase of ALL_STRINGS) {
    expect(text, `${locale}：原文段「${phrase}」`).toContain(body(locale, phrase));
  }
  for (const leak of LEAK_PHRASES) {
    expect(text, `${locale}：不应出现设计期说明「${leak}」`).not.toContain(leak);
  }
  await expect(pageLocator.locator("button, input, select, textarea")).toHaveCount(0);
  const s9Classes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".md-qrp-page *"))
      .flatMap((el) => Array.from(el.classList))
      .filter((name) => name.startsWith("s9-")),
  );
  expect(s9Classes, "产品页不应出现设计板 s9- 类名").toEqual([]);
  await expect(page.locator(".md-qrp-page .md-panel-head-title")).toHaveCount(4);
  await expect(page.locator(".md-qrp-page .md-panel-foot")).toHaveCount(4);
}

test("现代风 QRP 低功率操作：页头功率读数、四块面板与 22 段原文", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openQrp(page);
  await revealPanels(page);
  await expectCopy(page, "zh");

  const before = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(".md-qrp-page .md-panel-head-title"),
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

test("现代风 QRP 低功率操作：各档宽度版式、限值条与清单重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openQrp(page);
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
            ".md-qrp-count span",
            ".md-qrp-title-mod",
            ".md-qrp-scope",
            ".md-qrp-crest-head span",
            ".md-qrp-crest-main i",
            ".md-qrp-crest-list span",
            ".md-qrp-crest-note",
            ".md-qrp-tier-name",
            ".md-qrp-tier-note",
            ".md-qrp-row-no",
            ".md-qrp-row-en",
            ".md-qrp-row-term h4",
            ".md-qrp-row-text",
            ".md-qrp-row-read i",
            ".md-qrp-row-read b",
            ".md-qrp-lead",
            ".md-qrp-prop-no",
            ".md-qrp-prop-en",
            ".md-qrp-prop-card h4",
            ".md-qrp-prop-card p",
            ".md-qrp-mode",
            ".md-qrp-plate-band",
            ".md-qrp-plate-freq",
            ".md-qrp-plate-label",
            ".md-qrp-kit-no",
            ".md-qrp-kit-en",
            ".md-qrp-kit-name h4",
            ".md-qrp-kit-text",
            ".md-qrp-key",
            ".md-qrp-rule-no",
            ".md-qrp-rule-tag",
            ".md-qrp-rule-en",
            ".md-qrp-rule-lead p",
            ".md-qrp-rule p",
            ".md-panel-head-title",
            ".md-panel-head-meta",
            ".md-panel-foot",
          ].join(", "),
        ),
      );
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          ".md-qrp-scope, .md-qrp-crest, .md-qrp-crest-list, .md-qrp-tier, .md-qrp-row, .md-qrp-row-read span, .md-qrp-prop-card, .md-qrp-plate, .md-qrp-kit-row, .md-qrp-kit-name, .md-qrp-kit-keys, .md-qrp-key, .md-qrp-rule-lead, .md-qrp-rule, .md-panel-head",
        ),
        (el) => ({
          cls: (el as HTMLElement).className,
          overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        }),
      );
      const side = q(".md-qrp-head-side");
      const sideShown = getComputedStyle(side).display !== "none";
      const tierRects = Array.from(document.querySelectorAll(".md-qrp-tier"), (el) =>
        el.getBoundingClientRect(),
      );
      const ruleRects = Array.from(document.querySelectorAll(".md-qrp-rule"), (el) =>
        el.getBoundingClientRect(),
      );
      const row = q(".md-qrp-row");
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        titleModSize: cs(".md-qrp-title-mod").fontSize,
        headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
        headW: rect(".md-page-head").width,
        headBottom: rect(".md-page-head").bottom,
        headActionsDisplay: getComputedStyle(q(".md-page-head-actions")).display,
        sideShown,
        sideW: rect(".md-qrp-head-side").width,
        sideTop: rect(".md-qrp-head-side").top,
        scopeBottom: rect(".md-qrp-scope").bottom,
        ladderCols: cols(".md-qrp-ladder"),
        tierRows: new Set(Array.from(tierRects, (r) => Math.round(r.top))).size,
        rowCols: cs(".md-qrp-row").gridTemplateColumns.split(" ").length,
        rowReadTop: rect(".md-qrp-row .md-qrp-row-read").top,
        rowTextTop: rect(".md-qrp-row .md-qrp-row-text").top,
        rowTermW: rect(".md-qrp-row-term").width,
        propsCols: cols(".md-qrp-props"),
        kitCols: cols(".md-qrp-kit-row"),
        kitKeysTop: rect(".md-qrp-kit-row .md-qrp-kit-keys").top,
        kitNameBottom: rect(".md-qrp-kit-row .md-qrp-kit-name").bottom,
        rulesDisplay: cs(".md-qrp-rules").display,
        rulesCols: cs(".md-qrp-rules").gridTemplateColumns,
        rulesSameRow: Math.abs(ruleRects[0].top - ruleRects[1].top) < 2,
        rulesSameCol: Math.abs(ruleRects[0].left - ruleRects[1].left) < 2,
        bodyPad: Array.from(
          document.querySelectorAll(".md-qrp-page .md-panel-body"),
          (el) => getComputedStyle(el).padding,
        ),
        metaPos: cs(".md-qrp-page .md-panel-head-meta").position,
        metaVisible: Array.from(
          document.querySelectorAll(".md-qrp-page .md-panel-head-meta"),
          (el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden";
          },
        ),
        legacyRowGrid: row ? cs(".md-qrp-row").gridTemplateAreas : "",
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
      expect(layout.sideShown, `${tag} 读数卡显示`).toBe(true);
      expect(layout.sideW, `${tag} 功率读数卡 300px`).toBeCloseTo(300, 0);
    } else if (width >= 720) {
      expect(layout.sideShown, `${tag} 平板读数卡显示`).toBe(true);
      expect(layout.headActionsDisplay, `${tag} 页头动作区显示`).toBe("flex");
      expect(layout.sideW, `${tag} 读数卡铺满整宽`).toBeCloseTo(layout.headW, 0);
      expect(layout.sideTop, `${tag} 读数卡落在范围说明之后`).toBeGreaterThan(
        layout.scopeBottom,
      );
      // 设计板 ≤1023 页头纵排列距 12px：读数卡上间距与之一致。
      expect(layout.sideTop - layout.scopeBottom, `${tag} 读数卡上间距 12px`).toBeCloseTo(12, 0);
    } else {
      expect(layout.sideShown, `${tag} 窄屏读数卡隐藏`).toBe(false);
      expect(layout.headActionsDisplay, `${tag} 页头动作区随读数卡收起`).toBe("none");
      // 读数卡隐藏后页头不留空行（旧 bug：空动作区的 margin-top 在页头底部多出 16px）。
      expect(layout.headBottom - layout.scopeBottom, `${tag} 页头底部不留空行`).toBeLessThanOrEqual(1);
    }
    expect(layout.ladderCols, `${tag} 四档列数`).toBe(width >= 720 ? 4 : 2);
    expect(layout.tierRows, `${tag} 四档行数`).toBe(width >= 720 ? 1 : 2);
    expect(layout.rowCols, `${tag} 概念行列数`).toBe(
      width >= 1024 ? 3 : width >= 720 ? 2 : 1,
    );
    expect(layout.propsCols, `${tag} 传播卡列数`).toBe(width >= 720 ? 2 : 1);
    expect(layout.kitCols, `${tag} 清单列数`).toBe(
      width >= 1024 ? 5 : width >= 720 ? 4 : 3,
    );
    if (width >= 1024) {
      // 桌面：摘词在行尾右对齐，与原文同列。
      expect(layout.kitKeysTop, `${tag} 摘词与原文同列`).toBeLessThan(
        layout.kitNameBottom,
      );
      expect(layout.rulesSameRow, `${tag} 三条平行卡同一行`).toBe(true);
      expect(layout.rulesCols.split(" ").length, `${tag} 平行卡列数`).toBe(3);
    } else {
      expect(layout.rulesSameRow, `${tag} 平行卡纵向排列`).toBe(false);
      expect(layout.rulesSameCol, `${tag} 平行卡单列`).toBe(true);
      if (width < 720) {
        expect(layout.rulesDisplay, `${tag} 窄屏连续清单`).toBe("flex");
      }
    }
    // 四块面板都是 flush 正文：左右与底部由页面 / 脚注给唯一一份内距。
    expect(layout.bodyPad, `${tag} 四块面板贴边正文`).toEqual([
      "0px",
      "0px",
      "0px",
      "0px",
    ]);
    // 面板 meta 在所有宽度都可见（窄屏折行而不是藏起来）。
    expect(layout.metaPos, `${tag} 面板 meta 不隐藏`).toBe("static");
    expect(layout.metaVisible, `${tag} 面板 meta 可见`).toEqual([true, true, true, true]);
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风 QRP 低功率操作：原地切换语言时功率读数、面板与 22 段原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openQrp(page);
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

test("现代风 QRP 低功率操作：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /qrp 观察首帧。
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
        ".md-qrp-page .md-page-head",
        "#md-qrp-power .md-qrp-tier",
        "#md-qrp-prop .md-qrp-prop-card",
        "#md-qrp-kit .md-qrp-kit-row",
        "#md-qrp-tips .md-qrp-rule-lead",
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
              root.querySelectorAll<HTMLElement>(".md-qrp-page > [aria-hidden='true']"),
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
        link.href = "/qrp";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 功率与姿态应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 传播与频率不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 装台四件不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 上台四条不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-qrp-tips")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#md-qrp-prop, #md-qrp-kit, #md-qrp-tips"),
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
  test(`现代风 QRP 低功率操作：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openQrp(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const cs = (sel: string) => getComputedStyle(document.querySelector(sel) as HTMLElement);
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-qrp-page .md-page-head, .md-qrp-scope, .md-qrp-crest, .md-qrp-tier, .md-qrp-row, .md-qrp-prop-card, .md-qrp-plate, .md-qrp-kit-row, .md-qrp-key, .md-qrp-rule-lead, .md-qrp-rule, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          ladderCols: cols(".md-qrp-ladder"),
          rowCols: cols(".md-qrp-row"),
          propsCols: cols(".md-qrp-props"),
          kitCols: cols(".md-qrp-kit-row"),
          sideDisplay: getComputedStyle(
            document.querySelector(".md-qrp-head-side") as HTMLElement,
          ).display,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.ladderCols, `${tag} 四档列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.rowCols, `${tag} 概念行列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.propsCols, `${tag} 传播卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.kitCols, `${tag} 清单列数`).toBe(
        width >= 1024 ? 5 : width >= 720 ? 4 : 3,
      );
      expect(layout.sideDisplay, `${tag} 读数卡显隐`).toBe(width >= 720 ? "flex" : "none");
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
  test(`现代风 QRP 低功率操作：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openQrp(page, { theme, locale });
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

test("像素风 QRP 低功率操作：保留旧版三张卡片（核心概念 + 设备建议 + 操作要点）", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/qrp");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.qrp-title") }),
  ).toBeVisible();
  await expect(page.locator(".md-qrp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("设备建议");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("低功率操作；传统口径为 CW 不超过 5W、SSB 不超过 10W，口语中也常泛指 5W 以下。");
  expect(mainText).toContain("QRP 靠天吃饭，选对传播时间与波段比盲目发射更重要。");
});
