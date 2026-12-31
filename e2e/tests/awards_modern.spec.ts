import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风 DX 奖状体系（`/awards`，S9 奖状认证墙 AWARD REGISTRY WALL）。
 *
 * 覆盖：页头派生计数 / 导语 / 三步读法 / 范围说明 / 380px 证书样本（role=img + 72px 钢印）/
 * 4 项读数 / 01 奖状墙（7 张证书四字段 + 门槛读数 + 登记卡 3/2/1/1）/ 02 计数对象索引
 * （7 格对象 × 门槛）；三语 × 13 档宽度零溢出与版式断言；Deferred 分批挂载与占位
 * （49rem / 16.5rem）；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 与 `ham_web_core::awards::AWARDS` / `AWARD_META` 同序的 7 条奖状。 */
const AWARDS = [
  {
    no: "01",
    abbr: "DXCC",
    issuer: "ARRL",
    tone: "accent",
    full: "DX 世纪俱乐部（DX Century Club）",
    rule: "与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。",
    object: "DXCC 实体",
    value: "100",
    unit: "个以上",
    note: "按波段 / 模式细分",
  },
  {
    no: "02",
    abbr: "WAZ",
    issuer: "CQ 杂志",
    tone: "blue",
    full: "全部 CQ 分区（Worked All Zones）",
    rule: "通联全部 40 个 CQ 分区。",
    object: "CQ 分区",
    value: "40",
    unit: "个",
    note: "数字门槛",
  },
  {
    no: "03",
    abbr: "WAS",
    issuer: "ARRL",
    tone: "accent",
    full: "全部美国州（Worked All States）",
    rule: "通联美国全部 50 个州。",
    object: "美国州",
    value: "50",
    unit: "个",
    note: "数字门槛",
  },
  {
    no: "04",
    abbr: "WAC",
    issuer: "IARU",
    tone: "gold",
    full: "全部大洲（Worked All Continents）",
    rule: "通联全部 6 大洲。",
    object: "大洲",
    value: "6",
    unit: "",
    note: "数字门槛",
  },
  {
    no: "05",
    abbr: "IOTA",
    issuer: "RSGB",
    tone: "green",
    full: "空中岛屿（Islands On The Air）",
    rule: "通联规定数量的海岛组。",
    object: "海岛组",
    value: "规定",
    unit: "数量",
    note: "按机构规定",
  },
  {
    no: "06",
    abbr: "VUCC",
    issuer: "ARRL",
    tone: "accent",
    full: "VHF/UHF 世纪俱乐部（VHF/UHF Century Club）",
    rule: "VHF/UHF 通联 100 个网格定位方块。",
    object: "网格定位方块",
    value: "100",
    unit: "个",
    note: "数字门槛",
  },
  {
    no: "07",
    abbr: "WPX",
    issuer: "CQ 杂志",
    tone: "blue",
    full: "全部呼号前缀（Worked All Prefixes）",
    rule: "通联规定数量的不同呼号前缀。",
    object: "呼号前缀",
    value: "规定",
    unit: "数量",
    note: "按机构规定",
  },
] as const;

/** 与 `issuer_groups()` 同序的 4 家颁发机构（条数降序、同数按首次出现）。 */
const ISSUERS = [
  { name: "ARRL", count: 3, tone: "accent", awards: "DXCC · WAS · VUCC" },
  { name: "CQ 杂志", count: 2, tone: "blue", awards: "WAZ · WPX" },
  { name: "IARU", count: 1, tone: "gold", awards: "WAC" },
  { name: "RSGB", count: 1, tone: "green", awards: "IOTA" },
] as const;

const OBJECT_KEYS: Record<string, string> = {
  "DXCC 实体": "log.dxcc-entities",
  "CQ 分区": "contest.cq-zone",
  "美国州": "knowledge.aw-object-was",
  "大洲": "radio.continent",
  "海岛组": "knowledge.aw-object-iota",
  "网格定位方块": "knowledge.aw-object-vucc",
  "呼号前缀": "shell.callsign-prefixes",
};

const NOTE_KEYS: Record<string, string> = {
  "按波段 / 模式细分": "knowledge.aw-note-split",
  "数字门槛": "knowledge.aw-note-numeric",
  "按机构规定": "knowledge.aw-note-quota",
};

function objectText(locale: Locale, award: (typeof AWARDS)[number]): string {
  return ui(locale, OBJECT_KEYS[award.object]);
}

function noteText(locale: Locale, award: (typeof AWARDS)[number]): string {
  return ui(locale, NOTE_KEYS[award.note]);
}

function valueText(locale: Locale, award: (typeof AWARDS)[number]): string {
  return award.value === "规定" ? ui(locale, "knowledge.aw-value-quota") : award.value;
}

function unitText(locale: Locale, award: (typeof AWARDS)[number]): string {
  switch (award.unit) {
    case "个以上":
      return ui(locale, "knowledge.aw-unit-plus");
    case "个":
      return ui(locale, "rpg.dex-unit");
    case "数量":
      return ui(locale, "tools.table-count");
    default:
      return "";
  }
}

function thresholdAria(locale: Locale, award: (typeof AWARDS)[number]): string {
  const object = objectText(locale, award);
  const note = noteText(locale, award);
  if (award.value === "规定") {
    return uiF(locale, "knowledge.aw-threshold-quota-aria", [object, note]);
  }
  const value = valueText(locale, award);
  const unit = unitText(locale, award);
  if (!unit) {
    return uiF(locale, "knowledge.aw-threshold-aria-nounit", [value, object]);
  }
  // 与 labels.rs 的 unit_arg_text 同规则：汉字对象前量词直接贴住，其余留一格。
  const cjkObject = !/^[\x00-\x7f]/.test(object);
  const unitArg = cjkObject ? unit : `${unit} `;
  if (award.note !== "数字门槛") {
    return uiF(locale, "knowledge.aw-threshold-aria-note", [value, unitArg, object, note]);
  }
  return uiF(locale, "knowledge.aw-threshold-aria", [value, unitArg, object]);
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

async function openAwards(
  page: Page,
  options: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const locale = options.locale ?? "zh";
  const theme = options.theme ?? "dark";
  await routeKnowledge(page);
  await page.addInitScript(({ locale, theme }) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", locale);
    localStorage.setItem("theme", theme);
  }, { locale, theme });
  await page.goto("/awards");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-aw-index")).toHaveCount(1, { timeout: 10_000 });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo(0, 0);
  });
  await settleFrames(page);
  await waitSettled(page);
}

test("现代风 DX 奖状体系：页头证书样本、4 项读数、01 奖状墙与 02 计数对象索引", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAwards(page);

  await expect(page.getByRole("heading", { level: 1, name: "DX 奖状体系" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("DX AWARDS / REGISTRY");
  await expect(page.locator(".md-aw-title-en")).toHaveText("DX AWARDS");
  await expect(page.locator(".md-aw-count")).toHaveText("7 张奖状 · 4 家机构 · 7 类对象 · 28 段文字");
  await expect(page.locator(".md-lede")).toHaveText(
    "DXCC · WAZ 全部 CQ 分区 · WAS 全部美国州 · IOTA 海岛",
  );
  await expect(page.locator(".md-aw-intro")).toHaveText(
    "只读速查：先读一张奖状的四个字段（简称 / 全称 / 颁发机构 / 基本规则），再按钢印认机构，最后按计数对象与门槛横向对照；本页不读日志，也不算个人进度。",
  );
  await expect(page.locator(".md-aw-readpath-label")).toHaveText("READ PATH");
  await expect(page.locator(".md-page-head [role='listitem']")).toHaveText([
    /^01\s*读奖状$/,
    /^02\s*认机构$/,
    /^03\s*数对象$/,
  ]);
  await expect(page.locator(".md-aw-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-aw-scope-text")).toContainText("/log");
  await expect(page.locator(".md-aw-scope-text")).toContainText("/most-wanted");

  // 页头证书样本：role=img + 完整 aria-label；72px 钢印与示意标签。
  const specimen = page.locator(".md-aw-specimen");
  await expect(specimen).toHaveAttribute("role", "img");
  await expect(specimen).toHaveAttribute(
    "aria-label",
    "奖状样本示意：DXCC，颁发机构 ARRL；基本规则为与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。",
  );
  await expect(specimen.locator(".md-aw-specimen-abbr")).toHaveText("DXCC");
  await expect(specimen.locator(".md-aw-specimen-name")).toHaveText(
    "DX 世纪俱乐部（DX Century Club）",
  );
  await expect(specimen.locator(".md-aw-specimen-rule")).toHaveText(
    "与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。",
  );
  await expect(specimen.locator(".md-aw-specimen-chips span")).toHaveText([
    "100 个以上实体",
    "按波段 / 模式细分",
  ]);
  await expect(specimen.locator(".md-aw-specimen-foot span")).toHaveText([
    "ISSUER · ARRL",
    "SCHEMATIC · 示意",
  ]);
  await expect(specimen.locator(".md-aw-specimen-seal svg")).toHaveAttribute("viewBox", "0 0 72 72");

  // 4 项读数。
  await expect(page.locator(".md-aw-readout-cell b")).toHaveText(["07", "04", "07", "28"]);
  await expect(page.locator(".md-aw-readout-value span")).toHaveText(["张奖状", "家", "类", "段文字"]);
  await expect(page.locator(".md-aw-readout-label")).toHaveText([
    "奖状",
    "颁发机构",
    "计数对象",
    "原文",
  ]);
  await expect(page.locator(".md-aw-readout-note")).toHaveText([
    "DXCC → WPX",
    "ARRL / CQ / IARU / RSGB",
    "实体 → 前缀",
    "7 × 4 字段",
  ]);

  await revealAll(page);

  // 01 奖状墙：7 张证书 + 登记卡。
  await expect(page.locator("#md-aw-wall .md-panel-head-title")).toHaveText(
    "01 主要国际奖状 / AWARD WALL",
  );
  await expect(page.locator("#md-aw-wall .md-panel-head-meta")).toHaveText("7 张奖状 · 4 家机构");
  await expect(page.locator("#md-aw-wall .md-aw-panel-intro")).toHaveText(
    "每一张奖状是一份证书：左侧是简称、全称与基本规则，右侧读数给出计数对象与门槛。颜色与钢印只标颁发机构，不表示难度或先后。",
  );
  await expect(page.locator(".md-aw-card")).toHaveCount(7);
  await expect(page.locator(".md-aw-card .md-aw-no")).toHaveText(
    AWARDS.map((award) => `NO. ${award.no} / 07`),
  );
  await expect(page.locator(".md-aw-card .md-aw-issuer")).toHaveText([
    "ISSUER · ARRL",
    "ISSUER · CQ 杂志",
    "ISSUER · ARRL",
    "ISSUER · IARU",
    "ISSUER · RSGB",
    "ISSUER · ARRL",
    "ISSUER · CQ 杂志",
  ]);
  await expect(page.locator(".md-aw-card .md-aw-abbr")).toHaveText(AWARDS.map((award) => award.abbr));
  await expect(page.locator(".md-aw-card .md-aw-name")).toHaveText(AWARDS.map((award) => award.full));
  await expect(page.locator(".md-aw-card .md-aw-rule")).toHaveText(AWARDS.map((award) => award.rule));
  await expect(page.locator(".md-aw-card .md-aw-threshold-label")).toHaveText(
    Array(7).fill("COUNT · 门槛"),
  );
  await expect(page.locator(".md-aw-card .md-aw-threshold-obj")).toHaveText(
    AWARDS.map((award) => award.object),
  );
  await expect(page.locator(".md-aw-card .md-aw-threshold-sub")).toHaveText(
    AWARDS.map((award) => award.note),
  );
  const thresholdRoles = await page
    .locator(".md-aw-card .md-aw-threshold")
    .evaluateAll((els) => els.map((el) => el.getAttribute("role")));
  expect(thresholdRoles).toEqual(Array(7).fill("group"));
  const thresholdArias = await page
    .locator(".md-aw-card .md-aw-threshold")
    .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
  expect(thresholdArias).toEqual(AWARDS.map((award) => thresholdAria("zh", award)));
  await expect(page.locator(".md-aw-card .md-aw-threshold")).toHaveCount(7);
  await expect(
    page.locator(".md-aw-card .md-aw-threshold").first(),
  ).toHaveAttribute("aria-label", "门槛：100 个以上 DXCC 实体，按波段 / 模式细分");
  await expect(
    page.locator(".md-aw-card .md-aw-threshold").nth(4),
  ).toHaveAttribute("aria-label", "门槛：规定数量的海岛组，按机构规定");
  await expect(page.locator(".md-aw-card .md-aw-threshold-value b")).toHaveText([
    "100",
    "40",
    "50",
    "6",
    "规定",
    "100",
    "规定",
  ]);
  await expect(page.locator(".md-aw-card .md-aw-threshold-value[data-quota='true']")).toHaveCount(2);
  await expect(page.locator(".md-aw-card .md-aw-sealwrap svg")).toHaveCount(7);
  const cardSeals = await page
    .locator(".md-aw-card .md-aw-sealwrap svg")
    .evaluateAll((els) =>
      els.map((el) => ({
        hidden: el.getAttribute("aria-hidden"),
        focusable: el.getAttribute("focusable"),
      })),
    );
  expect(cardSeals).toEqual(Array(7).fill({ hidden: "true", focusable: "false" }));

  // 登记卡：ARRL 3 / CQ 杂志 2 / IARU 1 / RSGB 1，2×2 排布。
  await expect(page.locator(".md-aw-placard-head span")).toHaveText(["REGISTRY · 登记卡", "4 家机构"]);
  await expect(page.locator(".md-aw-placard h3")).toHaveText("谁颁发 / WHO ISSUES");
  await expect(page.locator(".md-aw-issuer-row")).toHaveCount(4);
  await expect(page.locator(".md-aw-issuer-name")).toHaveText(ISSUERS.map((issuer) => issuer.name));
  await expect(page.locator(".md-aw-issuer-row > b")).toHaveText(
    ISSUERS.map((issuer) => String(issuer.count)),
  );
  await expect(page.locator(".md-aw-issuer-list")).toHaveText(
    ISSUERS.map((issuer) => issuer.awards),
  );
  const issuerTones = await page
    .locator(".md-aw-issuer-row")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")));
  expect(issuerTones).toEqual(["accent", "blue", "gold", "green"]);
  const barCounts = await page
    .locator(".md-aw-issuer-bar")
    .evaluateAll((els) => els.map((el) => el.querySelectorAll("i").length));
  expect(barCounts).toEqual([3, 2, 1, 1]);
  await expect(page.locator(".md-aw-placard-note")).toContainText("不表示难度或先后");
  await expect(page.locator("#md-aw-wall .md-panel-foot")).toHaveText(
    "「规定数量」按机构规定，不补具体数字；不同对象的门槛不可直接比大小。",
  );

  // 02 计数对象索引：7 格对象 × 门槛。
  await expect(page.locator("#md-aw-index .md-panel-head-title")).toHaveText(
    "02 计数对象 / COUNT INDEX",
  );
  await expect(page.locator("#md-aw-index .md-panel-head-meta")).toHaveText(
    "7 类对象 · 5 张写明数字 · 2 张按机构规定",
  );
  await expect(page.locator(".md-aw-obj")).toHaveCount(7);
  await expect(page.locator(".md-aw-obj-name")).toHaveText(
    AWARDS.map((award) => award.object),
  );
  await expect(page.locator(".md-aw-obj-award")).toHaveText([
    "DXCC · ARRL",
    "WAZ · CQ 杂志",
    "WAS · ARRL",
    "WAC · IARU",
    "IOTA · RSGB",
    "VUCC · ARRL",
    "WPX · CQ 杂志",
  ]);
  await expect(page.locator(".md-aw-obj-target b")).toHaveText([
    "100",
    "40",
    "50",
    "6",
    "规定",
    "100",
    "规定",
  ]);
  await expect(page.locator(".md-aw-obj-note")).toHaveText(AWARDS.map((award) => award.note));
  const objArias = await page
    .locator(".md-aw-obj-target")
    .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
  expect(objArias).toEqual(AWARDS.map((award) => thresholdAria("zh", award)));
  const glyphs = await page
    .locator(".md-aw-obj-glyph")
    .evaluateAll((els) =>
      els.map((el) => ({
        viewBox: el.getAttribute("viewBox"),
        hidden: el.getAttribute("aria-hidden"),
        focusable: el.getAttribute("focusable"),
      })),
    );
  expect(glyphs).toEqual(
    Array(7).fill({ viewBox: "0 0 32 32", hidden: "true", focusable: "false" }),
  );
  await expect(page.locator("#md-aw-index .md-panel-foot")).toContainText("不记录进度");

  // 钢印 defs id 全页唯一，textPath 引用都能命中。
  const sealIds = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll(".md-aw-seal defs path")).map((el) => el.id);
    const hrefs = Array.from(document.querySelectorAll(".md-aw-seal textPath")).map(
      (el) => el.getAttribute("href") ?? "",
    );
    return {
      ids,
      unique: new Set(ids).size === ids.length,
      resolved: hrefs.every((href) => href.startsWith("#") && ids.includes(href.slice(1))),
    };
  });
  expect(sealIds.ids).toHaveLength(8);
  expect(sealIds.unique).toBe(true);
  expect(sealIds.resolved).toBe(true);

  // 只读速查页：没有输入、假按钮、链接或旧版表格。
  await expect(page.locator(".md-aw-page input, .md-aw-page select, .md-aw-page textarea")).toHaveCount(0);
  await expect(page.locator(".md-aw-page button, .md-aw-page a, .md-aw-page table")).toHaveCount(0);

  // 设计期说明文字不进产品页。
  const pageText = await page.locator(".md-aw-page").innerText();
  for (const forbidden of [
    "逐字照录",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "STATIC",
    "SIG ·",
    "NO INPUT",
    "数据契约",
    "版式状态",
    "族级参考",
    "路由外壳",
    "外壳追加",
    "原文顺序",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-aw-page")).not.toContainText("{}");
  await expect(page.locator(".md-aw-page")).not.toContainText("undefined");
});

test("现代风 DX 奖状体系：首帧挂页头与读数，奖状墙与索引分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 1000 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/countdown");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const { batches, placeholders } = await page.evaluate(() => {
    const root = document.getElementById("route-content")!;
    const markers = [
      ".md-aw-page .md-page-head",
      ".md-aw-page .md-aw-readout",
      "#md-aw-wall .md-aw-card",
      "#md-aw-index .md-aw-obj",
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
            root.querySelectorAll<HTMLElement>(".md-aw-page > [aria-hidden='true']"),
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
      link.href = "/awards";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、读数与两块面板都应挂载").not.toContain(0);
  expect(batches.slice(0, 2), "页头与 4 项读数应同步出现在首帧").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[2], "01 奖状墙不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[3], "02 计数对象索引不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([784, 264]);
  // 占位取三语全宽度实测最低实高下限（49rem = 784px ≤ 800px；16.5rem = 264px ≤ 275px）。
  await expect(page.locator("#md-aw-index")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      ["#md-aw-wall", "#md-aw-index"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().height,
      ),
    );
    expect(heights[0], `@ ${width} 奖状墙挂载后不应收缩`).toBeGreaterThanOrEqual(784);
    expect(heights[1], `@ ${width} 计数索引挂载后不应收缩`).toBeGreaterThanOrEqual(264);
  }
});

for (const locale of LOCALES) {
  test(`现代风 DX 奖状体系：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAwards(page, { locale });

    await expect(page.getByRole("heading", { level: 1, name: ui(locale, "shell.dx-awards-title") })).toBeVisible();
    await expect(page.locator(".md-aw-title-en")).toHaveText(ui(locale, "knowledge.aw-title-en"));
    await expect(page.locator(".md-aw-count")).toHaveText(
      [
        uiCount(locale, "knowledge.aw-count-awards", 7),
        uiCount(locale, "knowledge.aw-count-issuers", 4),
        uiCount(locale, "knowledge.aw-count-objects", 7),
        uiCount(locale, "knowledge.wspr-segment-count", 28),
      ].join(" · "),
    );
    await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.aw-sub"));
    await expect(page.locator(".md-aw-intro")).toHaveText(ui(locale, "knowledge.aw-intro"));
    await expect(page.locator(".md-aw-readpath-item")).toHaveText([
      `01${ui(locale, "knowledge.aw-readpath-1")}`,
      `02${ui(locale, "knowledge.aw-readpath-2")}`,
      `03${ui(locale, "knowledge.aw-readpath-3")}`,
    ]);
    await expect(page.locator(".md-aw-scope-text")).toHaveText(
      uiF(locale, "knowledge.aw-scope", ["7"]),
    );
    const specimen = page.locator(".md-aw-specimen");
    await expect(specimen).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.aw-specimen-aria", [
        "DXCC",
        body(locale, "ARRL"),
        body(locale, AWARDS[0].rule),
      ]),
    );
    await expect(specimen.locator(".md-aw-specimen-head span")).toHaveText([
      ui(locale, "knowledge.aw-specimen-head"),
      uiF(locale, "knowledge.aw-card-no", ["01", "07"]),
    ]);
    await expect(specimen.locator(".md-aw-specimen-name")).toHaveText(body(locale, AWARDS[0].full));
    await expect(specimen.locator(".md-aw-specimen-rule")).toHaveText(body(locale, AWARDS[0].rule));
    await expect(specimen.locator(".md-aw-specimen-chips span")).toHaveText([
      uiF(locale, "knowledge.aw-specimen-chip", [
        valueText(locale, AWARDS[0]),
        unitText(locale, AWARDS[0]),
      ]),
      noteText(locale, AWARDS[0]),
    ]);
    await expect(specimen.locator(".md-aw-specimen-foot span")).toHaveText([
      uiF(locale, "knowledge.aw-issuer-line", [body(locale, AWARDS[0].issuer)]),
      ui(locale, "knowledge.aw-specimen-schematic"),
    ]);

    await expect(page.locator(".md-aw-readout-cell b")).toHaveText(["07", "04", "07", "28"]);
    await expect(page.locator(".md-aw-readout-value span")).toHaveText([
      ui(locale, "knowledge.aw-readout-unit-awards"),
      ui(locale, "knowledge.aw-readout-unit-issuers"),
      ui(locale, "knowledge.aw-readout-unit-objects"),
      ui(locale, "knowledge.bn-readout-segments"),
    ]);
    await expect(page.locator(".md-aw-readout-label")).toHaveText([
      ui(locale, "log.col-award"),
      ui(locale, "knowledge.aw-readout-label-issuers"),
      ui(locale, "knowledge.aw-readout-label-objects"),
      ui(locale, "knowledge.el-origin-label"),
    ]);
    await expect(page.locator(".md-aw-readout-note")).toHaveText([
      "DXCC → WPX",
      "ARRL / CQ / IARU / RSGB",
      ui(locale, "knowledge.aw-readout-objects-note"),
      uiF(locale, "knowledge.aw-readout-segments-note", ["7", "4"]),
    ]);

    await revealAll(page);
    await expect(page.locator("#md-aw-wall .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.aw-wall-title"),
    );
    await expect(page.locator("#md-aw-wall .md-panel-head-meta")).toHaveText(
      [
        uiCount(locale, "knowledge.aw-count-awards", 7),
        uiCount(locale, "knowledge.aw-count-issuers", 4),
      ].join(" · "),
    );
    await expect(page.locator("#md-aw-wall .md-aw-panel-intro")).toHaveText(
      ui(locale, "knowledge.aw-wall-intro"),
    );
    await expect(page.locator(".md-aw-card .md-aw-no")).toHaveText(
      AWARDS.map((award) => uiF(locale, "knowledge.aw-card-no", [award.no, "07"])),
    );
    await expect(page.locator(".md-aw-card .md-aw-issuer")).toHaveText(
      AWARDS.map((award) =>
        uiF(locale, "knowledge.aw-issuer-line", [body(locale, award.issuer)]),
      ),
    );
    await expect(page.locator(".md-aw-card .md-aw-abbr")).toHaveText(AWARDS.map((award) => award.abbr));
    await expect(page.locator(".md-aw-card .md-aw-name")).toHaveText(
      AWARDS.map((award) => body(locale, award.full)),
    );
    await expect(page.locator(".md-aw-card .md-aw-rule")).toHaveText(
      AWARDS.map((award) => body(locale, award.rule)),
    );
    await expect(page.locator(".md-aw-card .md-aw-threshold-label")).toHaveText(
      Array(7).fill(ui(locale, "knowledge.aw-count-label")),
    );
    await expect(page.locator(".md-aw-card .md-aw-threshold-value b")).toHaveText(
      AWARDS.map((award) => valueText(locale, award)),
    );
    await expect(page.locator(".md-aw-card .md-aw-threshold-obj")).toHaveText(
      AWARDS.map((award) => objectText(locale, award)),
    );
    await expect(page.locator(".md-aw-card .md-aw-threshold-sub")).toHaveText(
      AWARDS.map((award) => noteText(locale, award)),
    );
    const cardUnits = await page
      .locator(".md-aw-card .md-aw-threshold")
      .evaluateAll((els) =>
        els.map((el) => el.querySelector(".md-aw-threshold-unit")?.textContent ?? ""),
      );
    expect(cardUnits).toEqual(AWARDS.map((award) => unitText(locale, award)));
    const cardArias = await page
      .locator(".md-aw-card .md-aw-threshold")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(cardArias).toEqual(AWARDS.map((award) => thresholdAria(locale, award)));

    await expect(page.locator(".md-aw-placard-head span")).toHaveText([
      ui(locale, "knowledge.aw-placard-kicker"),
      uiCount(locale, "knowledge.aw-count-issuers", 4),
    ]);
    await expect(page.locator(".md-aw-placard h3")).toHaveText(
      ui(locale, "knowledge.aw-placard-title"),
    );
    await expect(page.locator(".md-aw-placard")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.aw-placard-aria"),
    );
    await expect(page.locator(".md-aw-issuer-name")).toHaveText(
      ISSUERS.map((issuer) => body(locale, issuer.name)),
    );
    await expect(page.locator(".md-aw-issuer-list")).toHaveText(
      ISSUERS.map((issuer) => issuer.awards),
    );
    await expect(page.locator(".md-aw-placard-note")).toHaveText(
      ui(locale, "knowledge.aw-placard-note"),
    );
    await expect(page.locator("#md-aw-wall .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.aw-wall-foot"),
    );

    await expect(page.locator("#md-aw-index .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.aw-index-title"),
    );
    await expect(page.locator("#md-aw-index .md-panel-head-meta")).toHaveText(
      [
        uiCount(locale, "knowledge.aw-count-objects", 7),
        uiCount(locale, "knowledge.aw-count-numeric", 5),
        uiCount(locale, "knowledge.aw-count-quota", 2),
      ].join(" · "),
    );
    await expect(page.locator("#md-aw-index .md-aw-panel-intro")).toHaveText(
      uiF(locale, "knowledge.aw-index-intro", ["7"]),
    );
    await expect(page.locator(".md-aw-obj-name")).toHaveText(
      AWARDS.map((award) => objectText(locale, award)),
    );
    await expect(page.locator(".md-aw-obj-award")).toHaveText(
      AWARDS.map((award) => `${award.abbr} · ${body(locale, award.issuer)}`),
    );
    await expect(page.locator(".md-aw-obj-target b")).toHaveText(
      AWARDS.map((award) => valueText(locale, award)),
    );
    await expect(page.locator(".md-aw-obj-note")).toHaveText(
      AWARDS.map((award) => noteText(locale, award)),
    );
    const objArias = await page
      .locator(".md-aw-obj-target")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(objArias).toEqual(AWARDS.map((award) => thresholdAria(locale, award)));
    await expect(page.locator("#md-aw-index .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.aw-index-foot"),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-aw-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-aw-page [aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));
      for (const label of labels) {
        expect(label, `${locale} aria-label 不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(document.querySelectorAll(".md-aw-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const seal = q(".md-aw-card .md-aw-sealwrap svg") as unknown as SVGSVGElement;
        const sealRect = seal.getBoundingClientRect();
        const glyph = q(".md-aw-obj-glyph") as unknown as SVGSVGElement;
        const glyphRect = glyph.getBoundingClientRect();
        const headSide = q(".md-aw-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const specimenRect = q(".md-aw-specimen").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-aw-readout"),
          wallCols: cols(".md-aw-wall"),
          indexCols: cols(".md-aw-index"),
          headSideW: headSide.width,
          headW,
          specimenW: specimenRect.width,
          titleSize: cs(".md-aw-page .md-article-title").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-aw-wall .md-panel-head-title"),
            "::before",
          ).content,
          metaPosition: cs("#md-aw-wall .md-panel-head-meta").position,
          sealViewBox: seal.getAttribute("viewBox"),
          sealFocusable: seal.getAttribute("focusable"),
          sealHidden: seal.getAttribute("aria-hidden"),
          sealW: sealRect.width,
          sealH: sealRect.height,
          glyphViewBox: glyph.getAttribute("viewBox"),
          glyphW: glyphRect.width,
          glyphH: glyphRect.height,
          hanCount: labels.length,
          minHanSize: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
          wallH: q("#md-aw-wall").getBoundingClientRect().height,
          indexH: q("#md-aw-index").getBoundingClientRect().height,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数分列`).toBe(width >= 720 ? 4 : 2);
      expect(layout.wallCols, `${tag} 奖状墙分列`).toBe(width >= 900 ? 2 : 1);
      expect(layout.indexCols, `${tag} 索引导列`).toBe(
        width >= 1024 ? 7 : width >= 900 ? 4 : width >= 720 ? 3 : 2,
      );
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.metaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.sealViewBox, `${tag} 钢印 viewBox`).toBe("0 0 72 72");
      expect(layout.sealFocusable, `${tag} 钢印不可聚焦`).toBe("false");
      expect(layout.sealHidden, `${tag} 钢印装饰隐藏`).toBe("true");
      expect(Math.abs(layout.sealW - layout.sealH), `${tag} 钢印保持方形`).toBeLessThan(1.5);
      expect(layout.glyphViewBox, `${tag} 对象字形 viewBox`).toBe("0 0 32 32");
      expect(Math.abs(layout.glyphW - layout.glyphH), `${tag} 对象字形保持方形`).toBeLessThan(1.5);
      expect(layout.wallH, `${tag} 奖状墙实高不低于占位`).toBeGreaterThanOrEqual(784);
      expect(layout.indexH, `${tag} 索引实高不低于占位`).toBeGreaterThanOrEqual(264);
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(380, 0);
        expect(layout.specimenW, `${tag} 证书样本定宽`).toBeCloseTo(380, 0);
      } else {
        expect(layout.headSideW, `${tag} 证书样本整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.specimenW, `${tag} 证书样本铺满右栏`).toBeGreaterThan(layout.headW - 4);
      }
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字文本`).toBeGreaterThan(0);
        expect(layout.minHanSize, `${tag} 汉字最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
  ["dark", 390, "en"],
] as const) {
  test(`现代风 DX 奖状体系：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAwards(page, { locale, theme });
    await revealAll(page);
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

test("像素风 DX 奖状体系：保留旧版页头与主要国际奖状表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/awards");
  await expect(page.locator(".md-aw-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("DX 奖状体系");
  expect(mainText).toContain("主要国际奖状");
  expect(mainText).toContain("DX 世纪俱乐部（DX Century Club）");
  expect(mainText).toContain("与 100 个以上 DXCC 实体通联并确认，按波段/模式细分。");
  const table = page.getByRole("table", { name: "主要国际奖状", exact: true });
  await expect(table).toBeVisible();
  expect(mainText).toContain("自测 3 题");
});
