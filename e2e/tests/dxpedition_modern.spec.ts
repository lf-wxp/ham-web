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
 * 现代风 DX 远征（`/dxpedition`，S9 远征任务书 EXPEDITION DOSSIER）。
 *
 * 覆盖：页头（眉标 / 标题 + 等宽后缀 / 三组派生计数 / 副标题 / 导语 / 三步读法 /
 * 范围说明 + 380px 远征条：虚线航迹 + WHY / CREW / FUND / LOG 四行 + 边界注）/
 * 4 项读数 / 01 五张档案卡（D1 宽卡 + D2–D5 2×2，五张关系图）/ 02 五步规程 + split
 * 两车道示意；三语 × 13 档宽度零溢出与版式断言；Deferred 分批挂载与占位（34rem）；
 * 深浅色 axe 扫描；像素风旧版冒烟。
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

function uiCount(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, [String(count)]);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 `ham_web_core::dxpedition::DXPED_CONCEPTS` 同序的 5 条概念（术语 / 说明）。 */
const CONCEPTS = [
  ["DXpedition", "组织团队前往稀有或无人 DXCC 实体临时设台，满足全球通联需求。"],
  ["稀有度", "按每年活跃台数量划分 Most Wanted，越稀有追台越热烈。"],
  ["团队配置", "多名操作员、多台设备、多个波段/模式同时工作，昼夜轮班。"],
  ["经费来源", "基金会赞助、个人募捐，以及 OQRS 通联确认费用。"],
  ["日志上传", "远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。"],
] as const;

const CONCEPT_NO = ["D1", "D2", "D3", "D4", "D5"] as const;
const CONCEPT_CODE = ["MISSION", "RARITY", "CREW", "FUNDING", "LOG"] as const;
const CONCEPT_EN = ["DXPEDITION", "MOST WANTED", "TEAM SETUP", "FUNDING", "LOG UPLOAD"] as const;
const CONCEPT_STAMP = ["BRIEF", "FILE", "FILE", "FILE", "FILE"] as const;
const CONCEPT_TONES = ["accent", "gold", "blue", "green", "violet"] as const;
const CONCEPT_WIDE = ["1", "0", "0", "0", "0"] as const;
const CONCEPT_KEYS = [
  "临时设台 · 满足全球需求",
  "按活跃台数量 · 越稀有越热",
  "多人 · 多机 · 多波段 · 轮班",
  "赞助 · 募捐 · OQRS",
  "Club Log · LoTW · 全球核对",
] as const;

const CONCEPT_KEY_KEYS: Record<string, string> = {
  "临时设台 · 满足全球需求": "knowledge.dxp-key-mission",
  "按活跃台数量 · 越稀有越热": "knowledge.dxp-key-rarity",
  "多人 · 多机 · 多波段 · 轮班": "knowledge.dxp-key-crew",
  "赞助 · 募捐 · OQRS": "knowledge.dxp-key-fund",
  "Club Log · LoTW · 全球核对": "knowledge.dxp-key-log",
};

const STRIP_ROWS = [
  ["WHY", "Most Wanted · 越稀有越热", "gold", "knowledge.dxp-strip-why"],
  ["CREW", "多操作员 · 多设备 · 多波段 · 轮班", "blue", "knowledge.dxp-strip-crew"],
  ["FUND", "赞助 · 募捐 · OQRS", "green", "knowledge.dxp-key-fund"],
  ["LOG", "Club Log · LoTW", "violet", "knowledge.dxp-strip-log"],
] as const;

/** 与 `ham_web_core::dxpedition::DXPED_TIPS` 同序的 5 条要点。 */
const TIPS = [
  "提前在 DX Cluster 与公告板了解远征时间与频率计划。",
  "严格遵守 split 规则，只在其指定收听频率呼叫。",
  "远征台常按分区、前缀或大洲点名，耐心等待轮到你。",
  "通过 OQRS 直接请求 QSL 卡，或等待 LoTW 上传确认。",
  "不制造干扰：重复呼叫、在错误频率发射只会拖慢全场。",
] as const;

const STEP_NO = ["01", "02", "03", "04", "05"] as const;
const STEP_CODE = ["INTEL", "SPLIT", "QUEUE", "CONFIRM", "SILENCE"] as const;
const STEP_SHORT = ["先读情报", "守住 split", "等点名", "走确认", "不制造干扰"] as const;
const STEP_TONES = ["blue", "accent", "gold", "green", "violet"] as const;
const STEP_PHASES = [
  ["出发前", "knowledge.dxp-phase-before"],
  ["呼叫时", "knowledge.dxp-phase-calling"],
  ["轮候", "knowledge.dxp-phase-queue"],
  ["收尾", "knowledge.cw-phase-close-title"],
  ["全程", "knowledge.dxp-phase-always"],
] as const;

const SHORT_KEYS: Record<string, string> = {
  先读情报: "knowledge.dxp-short-intel",
  "守住 split": "knowledge.dxp-short-split",
  等点名: "knowledge.dxp-short-queue",
  走确认: "knowledge.dxp-short-confirm",
  不制造干扰: "knowledge.dxp-short-silence",
};

const CHIP_KEYS: Record<string, string> = {
  公告板: "knowledge.dxp-chip-board",
  时间: "log.time",
  频率: "contest.freq",
  指定收听: "knowledge.dxp-chip-listening",
  不占用发射频: "knowledge.dxp-chip-tx",
  分区: "radio.zone-label",
  前缀: "radio.prefix",
  大洲: "radio.continent",
  耐心: "knowledge.dxp-chip-patience",
  "QSL 卡": "knowledge.dxp-chip-qsl",
  重复呼叫: "knowledge.dxp-chip-repeat",
  错误频率: "knowledge.dxp-chip-wrong-freq",
  干扰: "knowledge.anz-tag-noise",
};

const STEP_CHIPS = [
  ["DX Cluster", "公告板", "时间", "频率"],
  ["split", "指定收听", "不占用发射频"],
  ["分区", "前缀", "大洲", "耐心"],
  ["OQRS", "QSL 卡", "LoTW"],
  ["重复呼叫", "错误频率", "干扰"],
] as const;

function conceptKey(locale: Locale, zh: string): string {
  const key = CONCEPT_KEY_KEYS[zh];
  return key ? ui(locale, key) : zh;
}

function stepShort(locale: Locale, zh: string): string {
  return ui(locale, SHORT_KEYS[zh]);
}

function chip(locale: Locale, zh: string): string {
  const key = CHIP_KEYS[zh];
  return key ? ui(locale, key) : zh;
}

async function attrList(page: Page, selector: string, name: string): Promise<(string | null)[]> {
  return page
    .locator(selector)
    .evaluateAll((els, attr) => els.map((el) => el.getAttribute(attr)), name);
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

async function openDxpedition(
  page: Page,
  options: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const locale = options.locale ?? "zh";
  const theme = options.theme ?? "dark";
  await routeKnowledge(page);
  await page.addInitScript(
    ({ locale, theme }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", locale);
      localStorage.setItem("theme", theme);
    },
    { locale, theme },
  );
  await page.goto("/dxpedition");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-dxp-protocol")).toHaveCount(1, { timeout: 10_000 });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await expect(page.locator("#md-dxp-protocol")).toBeVisible();
  await page.locator("#md-dxp-protocol").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await waitSettled(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风 DX 远征：页头远征条、4 项读数、01 五张档案卡与 02 五步规程", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDxpedition(page);

  // 页头：身份 + 派生计数 + 副标题 + 导语 + 三步读法 + 范围说明。
  await expect(
    page.getByRole("heading", { level: 1, name: "DX 远征（DXpedition）" }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("OPERATING / DXPEDITION");
  await expect(page.locator(".md-dxp-title-en")).toHaveText("DXPEDITION");
  await expect(page.locator(".md-dxp-count")).toHaveText("5 概念 · 5 要点 · 15 段文字");
  await expect(page.locator(".md-lede")).toHaveText("稀有 DXCC 实体的远征队与追台");
  await expect(page.locator(".md-dxp-intro")).toHaveText(
    "只做速查：远征是什么、为什么稀有、谁在值班、经费从哪来、日志去哪，再按五步规程了解什么时候听、在哪里呼叫、怎么排队与确认。本页不列出具体远征队、呼号、日期、频率或实时状态；追台技巧在 /dx，稀有实体清单在 /most-wanted，海岛通联在 /iota，个人日志与进度在 /log。",
  );
  await expect(page.locator(".md-dxp-readpath-label")).toHaveText("READ PATH");
  await expect(page.locator(".md-dxp-readpath-item")).toHaveText([
    "01读任务书",
    "02守呼叫规程",
    "03自测与相关",
  ]);
  await expect(page.locator(".md-dxp-readpath-item")).toHaveCount(3);
  await expect(page.locator(".md-dxp-readpath-item b")).toHaveText(["01", "02", "03"]);
  await expect(page.locator(".md-dxp-bound-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-dxp-bound-text")).toHaveText(
    "本页只解释远征组织与追台规则；具体远征公告、呼号与频率以 DX Cluster / 官方公告为准。",
  );

  // 右栏远征条：虚线航迹 + 四行摘要 + 边界注。
  const strip = page.locator(".md-dxp-strip");
  await expect(strip).toHaveAttribute(
    "aria-label",
    "远征条示意：从出发点到稀有或无人 DXCC 实体，列出为什么追、谁值班、经费与日志去向；不标呼号、日期或频率。",
  );
  await expect(page.locator(".md-dxp-strip-head span")).toHaveText([
    "远征条 / MISSION STRIP",
    "示意图",
  ]);
  await expect(page.locator(".md-dxp-strip-node b")).toHaveText(["出发点", "稀有 / 无人实体"]);
  await expect(page.locator(".md-dxp-strip-node em")).toHaveText(["ORIGIN", "TARGET"]);
  await expect(page.locator(".md-dxp-strip-row .md-mono")).toHaveText(["WHY", "CREW", "FUND", "LOG"]);
  expect(await attrList(page, ".md-dxp-strip-row", "data-tone")).toEqual([
    "gold",
    "blue",
    "green",
    "violet",
  ]);
  await expect(page.locator(".md-dxp-strip-row b")).toHaveText(STRIP_ROWS.map((row) => row[1]));
  await expect(page.locator(".md-dxp-strip-foot span")).toHaveText([
    "TEMP STATION",
    "示意：不标呼号、日期与频率。",
  ]);

  // 4 项读数。
  await expect(page.locator(".md-dxp-readout")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-dxp-readout-cell")).toHaveCount(4);
  expect(await attrList(page, ".md-dxp-readout-cell", "data-tone")).toEqual([
    "accent",
    "blue",
    "gold",
    "violet",
  ]);
  await expect(page.locator(".md-dxp-readout-value b")).toHaveText(["05", "05", "15", "10"]);
  await expect(page.locator(".md-dxp-readout-value span")).toHaveText([
    "个",
    "步",
    "段文字",
    "条命中",
  ]);
  await expect(page.locator(".md-dxp-readout-label")).toHaveText([
    "核心概念",
    "追台规程",
    "正文段",
    "站内搜索",
  ]);
  await expect(page.locator(".md-dxp-readout-note")).toHaveText([
    "D1–D5 · 五张档案卡",
    "情报 → 纪律 → 轮候 → 确认 → 禁则",
    "5 × 2 + 5 段",
    "5 概念 + 5 要点",
  ]);

  // 01 远征任务书：D1 宽卡 + D2–D5 2×2。
  const dossier = page.locator("#md-dxp-dossier");
  await expect(dossier.locator(".md-panel-head-title")).toHaveText(
    "01 远征任务书 / MISSION DOSSIER",
  );
  await expect(dossier.locator(".md-panel-head-meta")).toHaveText("5 条");
  await expect(dossier.locator(".md-dxp-panel-intro")).toHaveText(
    "五张档案卡按「是什么 → 为什么追 → 谁在做 → 谁出钱 → 怎么确认」排列。颜色只标档案分区，不表示稀有度或先后。",
  );
  await expect(page.locator(".md-dxp-card")).toHaveCount(5);
  expect(await attrList(page, ".md-dxp-card", "data-tone")).toEqual([...CONCEPT_TONES]);
  expect(await attrList(page, ".md-dxp-card", "data-wide")).toEqual([...CONCEPT_WIDE]);
  await expect(page.locator(".md-dxp-c-no")).toHaveText([...CONCEPT_NO]);
  await expect(page.locator(".md-dxp-c-code")).toHaveText([...CONCEPT_CODE]);
  await expect(page.locator(".md-dxp-c-stamp")).toHaveText([...CONCEPT_STAMP]);
  await expect(page.locator(".md-dxp-c-heading")).toHaveText(
    CONCEPTS.map(([term], index) => `${term}${CONCEPT_EN[index]}`),
  );
  await expect(page.locator(".md-dxp-c-desc")).toHaveText(CONCEPTS.map(([, desc]) => desc));
  await expect(page.locator(".md-dxp-key-label")).toHaveText(Array(5).fill("摘词"));
  await expect(page.locator(".md-dxp-c-key span:last-child")).toHaveText([...CONCEPT_KEYS]);

  // 五张关系图各自带读图口径。
  await expect(page.locator(".md-dxp-route")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-dxp-route")).toHaveAttribute(
    "aria-label",
    "远征路线示意：团队从出发点前往稀有或无人 DXCC 实体，临时设台；不标呼号、日期、频率或具体地点。",
  );
  await expect(page.locator(".md-dxp-route-node b")).toHaveText(["出发点", "稀有 / 无人实体"]);
  await expect(page.locator(".md-dxp-route-tags span")).toHaveText(["TEMP STATION", "GLOBAL DEMAND"]);

  await expect(page.locator(".md-dxp-rarity")).toHaveAttribute(
    "aria-label",
    "稀有度示意：按每年活跃台数量排列，活跃台越少越稀有，Most Wanted 越稀有追台越热烈；不标具体实体或数量。",
  );
  await expect(page.locator(".md-dxp-rarity-ends span")).toHaveText(["活跃台多", "活跃台少"]);
  await expect(page.locator(".md-dxp-rarity-tag")).toHaveText("MOST WANTED · 越稀有越热");

  await expect(page.locator(".md-dxp-crew")).toHaveAttribute(
    "aria-label",
    "团队配置示意：操作员、设备、波段与模式、轮班四个维度；只列维度，不标人数、型号或频段。",
  );
  await expect(page.locator(".md-dxp-crew-cell b")).toHaveText(["操作员", "设备", "波段 · 模式", "轮班"]);
  await expect(page.locator(".md-dxp-crew-cell span")).toHaveText(["多名", "多台", "多个", "昼夜"]);

  await expect(page.locator(".md-dxp-fund")).toHaveAttribute(
    "aria-label",
    "经费来源示意：基金会赞助、个人募捐、OQRS 通联确认费用三条来源；不标金额。",
  );
  await expect(page.locator(".md-dxp-fund-item b")).toHaveText([
    "基金会赞助",
    "个人募捐",
    "OQRS 确认费用",
  ]);

  await expect(page.locator(".md-dxp-log")).toHaveAttribute(
    "aria-label",
    "日志上传示意：远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。",
  );
  await expect(page.locator(".md-dxp-log-step b")).toHaveText([
    "远征期间 / 结束",
    "Club Log · LoTW",
    "全球核对确认",
  ]);
  await expect(page.locator(".md-dxp-log-arrow")).toHaveText(["→", "→"]);
  const glyphs = await page
    .locator(".md-dxp-glyph")
    .evaluateAll((els) =>
      els.map((el) => ({
        viewBox: el.getAttribute("viewBox"),
        hidden: el.getAttribute("aria-hidden"),
        focusable: el.getAttribute("focusable"),
      })),
    );
  expect(glyphs).toEqual(
    Array(8).fill({ viewBox: "0 0 24 24", hidden: "true", focusable: "false" }),
  );

  await revealAll(page);

  // 02 追台规程：五步 + split 两条车道。
  const protocol = page.locator("#md-dxp-protocol");
  await expect(protocol.locator(".md-panel-head-title")).toHaveText(
    "02 追台规程 / CHASE PROTOCOL",
  );
  await expect(protocol.locator(".md-panel-head-meta")).toHaveText("5 步");
  await expect(protocol.locator(".md-dxp-panel-intro")).toHaveText(
    "追台不是先按发射键，而是先读情报、守 split、等点名、走确认、全程不制造干扰。split 示意只区分「远征台发射」与「指定收听」两条车道，不标具体频率。",
  );
  await expect(page.locator(".md-dxp-step")).toHaveCount(5);
  expect(await attrList(page, ".md-dxp-step", "data-tone")).toEqual([...STEP_TONES]);
  await expect(page.locator(".md-dxp-step-no")).toHaveText([...STEP_NO]);
  await expect(page.locator(".md-dxp-step-code")).toHaveText([...STEP_CODE]);
  await expect(page.locator(".md-dxp-step-phase")).toHaveText(STEP_PHASES.map(([zh]) => zh));
  await expect(page.locator(".md-dxp-step-short")).toHaveText([...STEP_SHORT]);
  await expect(page.locator(".md-dxp-step-text")).toHaveText([...TIPS]);
  await expect(page.locator(".md-dxp-step-chips")).toHaveText(STEP_CHIPS.map((list) => list.join("")));

  const split = page.locator(".md-dxp-split");
  await expect(split).toHaveAttribute(
    "aria-label",
    "split 示意：远征台发射与指定收听两条车道；只在这里呼叫，不标具体频率或偏移。",
  );
  await expect(page.locator(".md-dxp-split-head span")).toHaveText(["SPLIT WINDOW", "示意图"]);
  await expect(page.locator(".md-dxp-split-title")).toHaveText("两条车道 / TWO LANES");
  await expect(page.locator(".md-dxp-split-lane")).toHaveCount(2);
  expect(await attrList(page, ".md-dxp-split-lane", "data-kind")).toEqual(["tx", "rx"]);
  await expect(page.locator(".md-dxp-split-tag")).toHaveText(["远征台 TX", "指定 RX"]);
  await expect(page.locator(".md-dxp-split-mark")).toHaveText([
    "✕ 不在这里呼叫",
    "✓ 只在这里呼叫",
  ]);
  await expect(page.locator(".md-dxp-split-note")).toHaveText(
    "只画「远征台发射」与「指定收听」两条车道；具体频率、偏移与模式以远征台公告为准。",
  );

  // 结构：页头 h1 → 2 个面板 h2 → 5 张卡 + 5 步 + split 共 11 个 h3；只读速查页没有输入、按钮、链接或表格。
  await expect(page.locator(".md-dxp-page h1")).toHaveCount(1);
  await expect(page.locator(".md-dxp-page h2")).toHaveCount(2);
  await expect(page.locator(".md-dxp-page h3")).toHaveCount(11);
  await expect(
    page.locator(".md-dxp-page input, .md-dxp-page select, .md-dxp-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-dxp-page button, .md-dxp-page a, .md-dxp-page table")).toHaveCount(0);

  // 设计期说明文字不进产品页。
  const pageText = await page.locator(".md-dxp-page").innerText();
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
    "页尾",
    "原文",
    "示意样本",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-dxp-page")).not.toContainText("{}");
  await expect(page.locator(".md-dxp-page")).not.toContainText("undefined");
});

test("现代风 DX 远征：首帧挂页头、读数与 01，02 追台规程分批挂载且占位不高于实高", async ({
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
      ".md-dxp-page .md-page-head",
      "#md-dxp-dossier .md-dxp-card",
      "#md-dxp-protocol .md-dxp-step",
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
            root.querySelectorAll<HTMLElement>(".md-dxp-page > [aria-hidden='true']"),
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
      link.href = "/dxpedition";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02 都应挂载").not.toContain(0);
  expect(batches.slice(0, 2), "页头与 01 远征任务书应同步出现在首帧").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[2], "02 追台规程不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([544]);
  // 占位取三语全宽度实测最低实高下限（34rem = 544px ≤ 554.67px）。
  await expect(page.locator("#md-dxp-protocol")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1200, 1100, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.querySelector("#md-dxp-protocol")!.getBoundingClientRect().height,
    );
    expect(height, `@ ${width} 追台规程挂载后不应收缩`).toBeGreaterThanOrEqual(544);
  }
});

for (const locale of LOCALES) {
  test(`现代风 DX 远征：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDxpedition(page, { locale });

    await expect(
      page.getByRole("heading", { level: 1, name: ui(locale, "radio.dxpeditions") }),
    ).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(
      ui(locale, "knowledge.dxp-kicker"),
    );
    await expect(page.locator(".md-dxp-title-en")).toHaveText(ui(locale, "knowledge.dxp-title-en"));
    await expect(page.locator(".md-dxp-count")).toHaveText(
      [
        uiCount(locale, "knowledge.mdm-concept-count", 5),
        uiCount(locale, "knowledge.lc-tip-count", 5),
        uiCount(locale, "knowledge.wspr-segment-count", 15),
      ].join(" · "),
    );
    await expect(page.locator(".md-lede")).toHaveText(
      ui(locale, "radio.dxpeditions-and-chasing-rare"),
    );
    await expect(page.locator(".md-dxp-intro")).toHaveText(ui(locale, "knowledge.dxp-intro"));
    await expect(page.locator(".md-dxp-readpath-label")).toHaveText(
      ui(locale, "knowledge.aw-readpath-label"),
    );
    await expect(page.locator(".md-dxp-readpath-item")).toHaveText([
      `01${ui(locale, "knowledge.dxp-readpath-1")}`,
      `02${ui(locale, "knowledge.dxp-readpath-2")}`,
      `03${ui(locale, "knowledge.af-readout-after")}`,
    ]);
    await expect(page.locator(".md-dxp-bound-label")).toHaveText(
      ui(locale, "knowledge.anz-scope-label"),
    );
    await expect(page.locator(".md-dxp-bound-text")).toHaveText(ui(locale, "knowledge.dxp-bound"));

    const strip = page.locator(".md-dxp-strip");
    await expect(strip).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-strip-aria"));
    await expect(page.locator(".md-dxp-strip-head span")).toHaveText([
      ui(locale, "knowledge.dxp-strip-title"),
      ui(locale, "knowledge.dxp-schematic"),
    ]);
    await expect(page.locator(".md-dxp-strip-node b")).toHaveText([
      ui(locale, "knowledge.dxp-origin"),
      ui(locale, "knowledge.dxp-target"),
    ]);
    await expect(page.locator(".md-dxp-strip-row b")).toHaveText(
      STRIP_ROWS.map(([, zh, , key]) => ui(locale, key)),
    );
    await expect(page.locator(".md-dxp-strip-foot span")).toHaveText([
      "TEMP STATION",
      ui(locale, "knowledge.dxp-strip-foot-note"),
    ]);

    await expect(page.locator(".md-dxp-readout-value b")).toHaveText(["05", "05", "15", "10"]);
    await expect(page.locator(".md-dxp-readout-value span")).toHaveText([
      uiCount(locale, "rpg.dex-unit", 5),
      uiCount(locale, "knowledge.dxp-readout-unit-tips", 5),
      ui(locale, "knowledge.bn-readout-segments"),
      uiCount(locale, "knowledge.dxp-readout-unit-search", 10),
    ]);
    await expect(page.locator(".md-dxp-readout-label")).toHaveText([
      ui(locale, "radio.key-concepts-heading"),
      ui(locale, "knowledge.dxp-readout-protocol"),
      ui(locale, "knowledge.dxp-readout-text"),
      ui(locale, "knowledge.dxp-readout-search"),
    ]);
    await expect(page.locator(".md-dxp-readout-note")).toHaveText([
      ui(locale, "knowledge.dxp-readout-concepts-note"),
      ui(locale, "knowledge.dxp-readout-protocol-note"),
      uiF(locale, "knowledge.dxp-readout-text-note", ["5", "5"]),
      uiF(locale, "knowledge.dxp-readout-search-note", ["5", "5"]),
    ]);

    await expect(page.locator("#md-dxp-dossier .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.dxp-dossier-title"),
    );
    await expect(page.locator("#md-dxp-dossier .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 5),
    );
    await expect(page.locator("#md-dxp-dossier .md-dxp-panel-intro")).toHaveText(
      ui(locale, "knowledge.dxp-dossier-intro"),
    );
    await expect(page.locator(".md-dxp-c-heading")).toHaveText(
      CONCEPTS.map(([term], index) => `${body(locale, term)}${CONCEPT_EN[index]}`),
    );
    await expect(page.locator(".md-dxp-c-desc")).toHaveText(
      CONCEPTS.map(([, desc]) => body(locale, desc)),
    );
    await expect(page.locator(".md-dxp-key-label")).toHaveText(
      Array(5).fill(ui(locale, "knowledge.dxp-key-label")),
    );
    await expect(page.locator(".md-dxp-c-key span:last-child")).toHaveText(
      CONCEPT_KEYS.map((key) => conceptKey(locale, key)),
    );
    // 远征条与 split 是示意组合（设计板 role="group"），不做互补地标。
    await expect(page.locator(".md-dxp-strip")).toHaveAttribute("role", "group");
    await expect(page.locator(".md-dxp-split")).toHaveAttribute("role", "group");
    await expect(page.locator(".md-dxp-page aside")).toHaveCount(1);
    await expect(page.locator(".md-dxp-route")).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-route-aria"));
    await expect(page.locator(".md-dxp-rarity")).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-rarity-aria"));
    await expect(page.locator(".md-dxp-crew")).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-crew-aria"));
    await expect(page.locator(".md-dxp-fund")).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-fund-aria"));
    await expect(page.locator(".md-dxp-log")).toHaveAttribute("aria-label", ui(locale, "knowledge.dxp-log-aria"));
    await expect(page.locator(".md-dxp-rarity-ends span")).toHaveText([
      ui(locale, "knowledge.dxp-rarity-more"),
      ui(locale, "knowledge.dxp-rarity-less"),
    ]);
    await expect(page.locator(".md-dxp-rarity-tag")).toHaveText(ui(locale, "knowledge.dxp-rarity-tag"));
    await expect(page.locator(".md-dxp-crew-cell b")).toHaveText([
      ui(locale, "log.operator"),
      ui(locale, "log.rig"),
      ui(locale, "knowledge.dxp-crew-bands"),
      ui(locale, "knowledge.dxp-crew-shift"),
    ]);
    await expect(page.locator(".md-dxp-crew-cell span")).toHaveText([
      ui(locale, "knowledge.dxp-crew-operator-value"),
      ui(locale, "knowledge.dxp-crew-radio-value"),
      ui(locale, "knowledge.dxp-crew-bands-value"),
      ui(locale, "knowledge.dxp-crew-shift-value"),
    ]);
    await expect(page.locator(".md-dxp-fund-item b")).toHaveText([
      ui(locale, "knowledge.dxp-fund-foundation"),
      ui(locale, "knowledge.dxp-fund-donation"),
      ui(locale, "knowledge.dxp-fund-oqrs"),
    ]);
    await expect(page.locator(".md-dxp-log-step b")).toHaveText([
      ui(locale, "knowledge.dxp-log-when"),
      ui(locale, "knowledge.dxp-strip-log"),
      ui(locale, "knowledge.dxp-log-check"),
    ]);

    await revealAll(page);

    await expect(page.locator("#md-dxp-protocol .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.dxp-protocol-title"),
    );
    await expect(page.locator("#md-dxp-protocol .md-panel-head-meta")).toHaveText(
      uiCount(locale, "knowledge.dcm-step-count", 5),
    );
    await expect(page.locator("#md-dxp-protocol .md-dxp-panel-intro")).toHaveText(
      ui(locale, "knowledge.dxp-protocol-intro"),
    );
    await expect(page.locator(".md-dxp-step-phase")).toHaveText(
      STEP_PHASES.map(([, key]) => ui(locale, key)),
    );
    await expect(page.locator(".md-dxp-step-short")).toHaveText(
      STEP_SHORT.map((zh) => stepShort(locale, zh)),
    );
    await expect(page.locator(".md-dxp-step-text")).toHaveText(TIPS.map((tip) => body(locale, tip)));
    await expect(page.locator(".md-dxp-step-chips span")).toHaveText(
      STEP_CHIPS.flat().map((zh) => chip(locale, zh)),
    );
    await expect(page.locator(".md-dxp-split")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.dxp-split-aria"),
    );
    await expect(page.locator(".md-dxp-split-title")).toHaveText(
      ui(locale, "knowledge.dxp-split-lanes"),
    );
    await expect(page.locator(".md-dxp-split-tag")).toHaveText([
      ui(locale, "knowledge.dxp-split-tx"),
      ui(locale, "knowledge.dxp-split-rx"),
    ]);
    await expect(page.locator(".md-dxp-split-mark")).toHaveText([
      ui(locale, "knowledge.dxp-split-mark-no"),
      ui(locale, "knowledge.dxp-split-mark-yes"),
    ]);
    await expect(page.locator(".md-dxp-split-note")).toHaveText(ui(locale, "knowledge.dxp-split-note"));

    if (locale !== "zh") {
      const text = await page.locator(".md-dxp-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-dxp-page [aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));
      for (const label of labels) {
        expect(label, `${locale} aria-label 不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [
      1440, 1200, 1100, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320,
    ];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(document.querySelectorAll(".md-dxp-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const stripSvg = q(".md-dxp-strip-line .md-dxp-track-svg") as unknown as SVGSVGElement;
        const routeSvg = q(".md-dxp-route-line .md-dxp-track-svg") as unknown as SVGSVGElement;
        const svgInfo = (el: SVGSVGElement) => {
          const box = el.getBoundingClientRect();
          const vb = (el.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
          const ctm = el.getScreenCTM();
          const plane = el.querySelector(".md-dxp-track-plane");
          const end = el.querySelector(".md-dxp-track-end");
          return {
            vbW: vb[2],
            vbH: vb[3],
            w: box.width,
            h: box.height,
            ratioError: Math.abs(vb[2] / vb[3] - box.width / box.height),
            ctmUniform: ctm ? Math.abs(ctm.a / ctm.d - 1) : 9,
            plane: plane?.getAttribute("transform") ?? "",
            planePath: el.querySelector(".md-dxp-track-plane path")?.getAttribute("d") ?? "",
            endCx: end?.getAttribute("cx") ?? "",
            endR: end?.getAttribute("r") ?? "",
          };
        };
        const crewGlyph = q(".md-dxp-crew-cell .md-dxp-glyph").getBoundingClientRect();
        const fundGlyph = q(".md-dxp-fund-item .md-dxp-glyph").getBoundingClientRect();
        const logGlyph = q(".md-dxp-log-step .md-dxp-glyph").getBoundingClientRect();
        const headSide = q(".md-dxp-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const wideFig = q(".md-dxp-card[data-wide='1'] .md-dxp-c-fig").getBoundingClientRect();
        const wideCopy = q(".md-dxp-card[data-wide='1'] .md-dxp-c-copy").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-dxp-readout"),
          gridCols: cols(".md-dxp-grid"),
          protocolCols: cols(".md-dxp-protocol-grid"),
          fundCols: cols(".md-dxp-fund"),
          crewCols: cols(".md-dxp-crew"),
          stepCols: cs(".md-dxp-step").gridTemplateColumns.split(" ")[0],
          headSideW: headSide.width,
          headW,
          wideFigW: wideFig.width,
          wideCopyW: wideCopy.width,
          titleSize: cs(".md-dxp-page .md-article-title").fontSize,
          headingSize: cs(".md-dxp-c-heading").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-dxp-dossier .md-panel-head-title"),
            "::before",
          ).content,
          metaPosition: cs("#md-dxp-dossier .md-panel-head-meta").position,
          stripSvg: svgInfo(stripSvg),
          routeSvg: svgInfo(routeSvg),
          crewGlyphW: crewGlyph.width,
          crewGlyphH: crewGlyph.height,
          fundGlyphW: fundGlyph.width,
          logGlyphW: logGlyph.width,
          logGlyphH: logGlyph.height,
          hanCount: labels.length,
          minHanSize: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
          protocolH: q("#md-dxp-protocol").getBoundingClientRect().height,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数分列`).toBe(width < 720 ? 2 : 4);
      expect(layout.gridCols, `${tag} 档案卡分列`).toBe(width < 900 ? 1 : 2);
      expect(layout.protocolCols, `${tag} 规程分栏`).toBe(width < 1024 ? 1 : 2);
      expect(layout.fundCols, `${tag} 经费分列`).toBe(width < 720 ? 1 : 3);
      expect(layout.crewCols, `${tag} 团队矩阵分列`).toBe(width < 480 ? 1 : 2);
      expect(layout.stepCols, `${tag} 规程号列宽`).toBe(
        width < 360 ? "38px" : width < 720 ? "40px" : "46px",
      );
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.headingSize, `${tag} 档案卡标题字号`).toBe(
        width < 360 ? "15px" : width < 480 ? "16px" : "17px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.metaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.crewGlyphW, `${tag} 团队字形锁盒`).toBeCloseTo(18, 0);
      expect(layout.crewGlyphH, `${tag} 团队字形锁盒高`).toBeCloseTo(18, 0);
      expect(layout.fundGlyphW, `${tag} 经费字形锁盒`).toBeCloseTo(16, 0);
      expect(layout.logGlyphW, `${tag} 日志字形锁盒`).toBeCloseTo(15, 0);
      expect(layout.logGlyphH, `${tag} 日志字形锁盒高`).toBeCloseTo(15, 0);
      expect(layout.protocolH, `${tag} 追台规程实高不低于占位`).toBeGreaterThanOrEqual(544);
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(380, 0);
      } else {
        expect(layout.headSideW, `${tag} 远征条整宽`).toBeCloseTo(layout.headW, 0);
      }
      if (width >= 900) {
        expect(layout.wideFigW, `${tag} D1 路线图宽`).toBeCloseTo(300, 0);
      } else {
        expect(layout.wideFigW, `${tag} D1 路线图铺满卡宽`).toBeCloseTo(layout.wideCopyW, 0);
      }
      // 航线 SVG 按元素宽高比重绘，不拉伸；飞机与终点圆点保持原尺寸比例。
      for (const [name, svg, cap, endR, margin] of [
        ["远征条航线", layout.stripSvg, 22, "2.4", 2],
        ["D1 航线", layout.routeSvg, 28, "2.6", 4],
      ] as const) {
        expect(svg.ratioError, `${tag} ${name} viewBox 跟随盒子比例`).toBeLessThan(0.02);
        expect(svg.h, `${tag} ${name} 高度`).toBeCloseTo(cap, 0);
        expect(svg.ctmUniform, `${tag} ${name} 横纵等比`).toBeLessThan(0.02);
        expect(svg.endR, `${tag} ${name} 圆点半径不变`).toBe(endR);
        expect(Number(svg.endCx), `${tag} ${name} 圆点贴住终点`).toBeCloseTo(
          svg.vbW - margin,
          1,
        );
      }
      expect(layout.stripSvg.plane, `${tag} 远征条飞机比例`).toContain("scale(0.8)");
      expect(layout.routeSvg.plane, `${tag} D1 飞机比例`).toContain("scale(0.9)");
      expect(layout.routeSvg.planePath, `${tag} 飞机字形不变`).toBe("M3 10l18-7-5 7 5 7z");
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
  test(`现代风 DX 远征：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDxpedition(page, { locale, theme });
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

test("像素风 DX 远征：保留旧版页头、核心概念与追远征台要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dxpedition");
  await expect(page.locator(".md-dxp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("DX 远征（DXpedition）");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("追远征台要点");
  expect(mainText).toContain(CONCEPTS[0][1]);
  expect(mainText).toContain(TIPS[0]);
  expect(mainText).toContain("自测 3 题");
});
