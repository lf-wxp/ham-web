import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, stubApi, test, waitSettled } from "./fixtures";

/**
 * 现代风中继台与数字网关（`/repeater`，S9 中继台值班台 REPEATER DESK）。
 *
 * 覆盖：页头派生计数 / 数据管线卡、四格读数带、01 原理四卡与语义形状、02 数字族链路与
 * 四张卡、03 查询台（流程条 / 查询条 / CHIRP 导出 / 8 列结果表与条目卡片 / 无线电地平线）、
 * 04 三张互联网网关卡；三语 × 多档宽度版式与溢出、原地切换语言、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版知识页。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other: string };

function loadJsonDir(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadJsonDir(join(__dirname, "../../data/i18n/zh")),
  en: loadJsonDir(join(__dirname, "../../data/i18n/en")),
  es: loadJsonDir(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<"en" | "es", Record<string, string>> = {
  en: loadJsonDir(join(__dirname, "../../data/knowledge-i18n/en")) as Record<string, string>,
  es: loadJsonDir(join(__dirname, "../../data/knowledge-i18n/es")) as Record<string, string>,
};

const REPEATERS = [
  { callsign: "BR1BJ", frequency_mhz: "145.6500", offset_mhz: "-0.6000", pl: "88.5", city: "Beijing", use: "OPEN", status: "On-air", lat: 39.9042, lon: 116.4074 },
  { callsign: "BR3SH", frequency_mhz: "439.4000", offset_mhz: "-5.0000", pl: "", city: "Shanghai, CN", use: "OPEN", status: "On-air", lat: 31.2304, lon: 121.4737 },
  { callsign: "BR9OFF", frequency_mhz: "145.7000", offset_mhz: "-0.6000", pl: "", city: "Xian", use: "OPEN", status: "Off-air", lat: 0, lon: 0 },
  { callsign: "W6US", frequency_mhz: "442.0000", offset_mhz: "+5.0000", pl: "100.0", city: "San Jose", use: "OPEN", status: "On-air", lat: 37.3382, lon: -121.8863 },
  { callsign: "BR5DCS", frequency_mhz: "145.5500", offset_mhz: "-0.6000", pl: "DCS 023", city: "Wuhan", use: "OPEN", status: "On-air", lat: 0, lon: 0 },
  { callsign: "BR0BAD", frequency_mhz: "", offset_mhz: "", pl: "", city: "Nowhere", use: "OPEN", status: "On-air", lat: 0, lon: 0 },
];

const CONCEPTS = [
  ["异频中继", "中继台用上行频率接收、下行频率发射，同时转发，扩大覆盖。"],
  ["频差", "上下行频率之差：VHF 通常 0.6MHz，UHF 通常 5MHz。"],
  ["亚音 CTCSS", "发射时叠加亚音频，只有带匹配亚音的台才能打开中继，避免误触发。"],
  ["回波", "中继台发射时会回传自身信号，用于确认是否打开中继。"],
] as const;
const SHAPES = ["duplex", "offset", "tone", "echo"];
const DIGITAL = [
  ["D-STAR", "DV 数字语音", "日本 ICOM 主导，支持互联网网关全球互联。"],
  ["DMR", "TDMA 数字语音", "双时隙、色码与通话组，商业与业余广泛使用。"],
  ["C4FM", "Fusion 数字语音", "日本八重洲主导，兼容模拟 FM。"],
  ["Hotspot", "MMDVM/Pi-Star 热点", "连接互联网网关的小型个人接入点，无需本地中继。"],
] as const;
const DIGITAL_KINDS = ["DV 数字语音", "TDMA 数字语音", "Fusion 数字语音", "MMDVM/Pi-Star 热点"];
const VOIP = [
  ["EchoLink", "把电台经互联网互联，可用电脑/手机接入远地中继或会议。"],
  ["IRLP", "互联网无线电连接项目，连接各地中继台，需先听再发。"],
  ["AllStar", "开源 Asterisk 语音网关，支持自建节点与链路互联。"],
] as const;
const VOIP_TAGS = [
  "电脑 / 手机接入",
  "远地中继或会议",
  "先听再发",
  "开源 Asterisk",
  "自建节点",
  "链路互联",
];
const CHAIN_HOPS = ["电台", "数字中继 / 热点", "互联网网关", "远端台站"];

/** 设计板专用的说明文字 / 签名徽标：产品页正文都不应出现。 */
const DESIGN_LEAKS = [
  "LIVE · RepeaterBook",
  "LOCAL · CHIRP",
  "SIG · READ",
  "示例状态",
  "版式状态",
  "数据契约",
  "族级参考",
  "逐字照录",
  "呈现派生",
  "路由外壳",
  "REPEATER_CONCEPTS",
  "DIGITAL_GATEWAYS",
  "INTERNET_GATEWAYS",
  "不写 URL",
  "会发请求与写文件",
];

const WIDTHS = [1440, 1280, 1024, 1023, 900, 720, 640, 480, 390, 360, 320];
const PLACEHOLDERS = [384, 256, 192];

function fmt(template: string, args: string[]): string {
  let index = 0;
  return template.replace(/\{\}/g, () => args[index++] ?? "{}");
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
  return fmt(ui(locale, key), args);
}

function uiCount(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return fmt(value, [String(count)]);
  const template = count === 1 ? (value.one ?? value.other) : value.other;
  return fmt(template, [String(count)]);
}

function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit === undefined) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return hit;
}

function headCountText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.mdm-concept-count", 4),
    uiCount(locale, "knowledge.rpt-count-digital", 4),
    uiCount(locale, "knowledge.rpt-count-gateways", 3),
    uiCount(locale, "knowledge.rpt-count-desk", 1),
  ].join(" · ");
}

function pathCacheText(locale: Locale): string {
  return uiF(locale, "knowledge.rpt-path-02-note", ["7", "500"]);
}

async function routeKnowledge(page: Page) {
  for (const lang of ["en", "es"]) {
    const files = readdirSync(join(__dirname, "../../data/knowledge-i18n", lang));
    await page.route(`**/data/knowledge-i18n/${lang}.json`, async (route) => {
      const merged: Record<string, string> = {};
      for (const file of files) {
        if (!file.endsWith(".json")) continue;
        Object.assign(
          merged,
          JSON.parse(
            readFileSync(join(__dirname, "../../data/knowledge-i18n", lang, file), "utf8"),
          ),
        );
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(merged),
      });
    });
  }
}

async function openRepeater(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light"; width?: number; height?: number } = {},
) {
  const { locale = "zh", theme = "dark", width = 1440, height = 1000 } = opts;
  await page.setViewportSize({ width, height });
  await page.addInitScript(
    ([loc, th]) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    [locale, theme],
  );
  await page.goto("/repeater");
  await expect(page.locator(".md-rpt-page")).toBeVisible();
  await waitSettled(page);
}

async function revealAll(page: Page) {
  for (const selector of ["#rpt-basics", "#rpt-net", "#rpt-desk", "#rpt-voip"]) {
    await expect(page.locator(selector)).toHaveCount(1, { timeout: 10_000 });
  }
  await page.locator("#rpt-voip").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
  await waitSettled(page);
}

async function lookup(page: Page) {
  await stubApi(page, {
    "/api/repeaters": { country: "China", count: REPEATERS.length, results: REPEATERS },
  });
  await openRepeater(page);
  await revealAll(page);
  await page.locator("#rpt-desk").getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator(".md-rpt-query-count")).toHaveText("China · 共 6 条");
}

async function checkCopy(page: Page, locale: Locale) {
  // 页头
  await expect(page.locator(".md-article-title")).toHaveText(ui(locale, "shell.repeaters-gateways"));
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.rpt-kicker"));
  await expect(page.locator(".md-rpt-title-en")).toHaveText(ui(locale, "knowledge.rpt-title-en"));
  await expect(page.locator(".md-rpt-head-count")).toHaveText(headCountText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "radio.repeater-principles-digital-repeaters"),
  );
  await expect(page.locator(".md-rpt-scope")).toHaveText(ui(locale, "knowledge.rpt-scope"));
  // 数据管线卡
  await expect(page.locator(".md-rpt-path-row")).toHaveCount(4);
  await expect(page.locator(".md-rpt-path-row span")).toHaveText([
    "RepeaterBook",
    ui(locale, "knowledge.rpt-path-02-name"),
    ui(locale, "knowledge.rpt-path-03-name"),
    ui(locale, "knowledge.rpt-path-04-name"),
  ]);
  await expect(page.locator(".md-rpt-path-row em")).toHaveText([
    ui(locale, "knowledge.rpt-path-01-note"),
    pathCacheText(locale),
    ui(locale, "knowledge.cb-flow-who-local"),
    ui(locale, "knowledge.rpt-local-file"),
  ]);
  await expect(page.locator(".md-rpt-path-foot")).toHaveText(ui(locale, "knowledge.rpt-path-foot"));
  // 四格读数
  expect(await page.locator(".md-readout-band b").allTextContents()).toEqual(["04", "04", "03", "01"]);
  const unitSuffix = (key: string) => ui(locale, key).split("{}")[1]?.trim() ?? "";
  await expect(page.locator(".md-readout-band .md-readout-band-value span")).toHaveText([
    unitSuffix("exam.formula-item-count"),
    unitSuffix("knowledge.dm-kind-count"),
    unitSuffix("knowledge.rpt-count-sets"),
    ui(locale, "knowledge.rpt-unit-desk"),
  ]);
  await expect(page.locator(".md-readout-band .md-readout-band-label")).toHaveText([
    ui(locale, "knowledge.rpt-readout-principles"),
    ui(locale, "knowledge.rpt-readout-digital"),
    ui(locale, "knowledge.rpt-readout-gateways"),
    ui(locale, "knowledge.rpt-readout-desk"),
  ]);
  const principlesNote = ui(locale, "knowledge.rpt-readout-principles-note");
  const digitalNote = `${uiCount(locale, "knowledge.dcm-protocol-count", 3)} + ${uiCount(locale, "knowledge.rpt-count-hotspots", 1)}`;
  await expect(page.locator(".md-readout-band [role='listitem'] > i")).toHaveText([
    principlesNote,
    digitalNote,
    "EchoLink · IRLP · AllStar",
    uiF(locale, "knowledge.rpt-readout-desk-note", ["7"]),
  ]);
  // 01 中继原理
  await expect(page.locator("#rpt-basics .md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rpt-basics-title"),
  );
  await expect(page.locator("#rpt-basics .md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.aa-primer-meta", 4),
  );
  await expect(page.locator(".md-rpt-intro").first()).toHaveText(
    ui(locale, "knowledge.rpt-basics-intro"),
  );
  await expect(page.locator(".md-rpt-base")).toHaveCount(4);
  await expect(page.locator(".md-rpt-base-term")).toHaveText(
    CONCEPTS.map(([term]) => body(locale, term)),
  );
  await expect(page.locator(".md-rpt-base-text")).toHaveText(
    CONCEPTS.map(([, text]) => body(locale, text)),
  );
  expect(
    await page.locator(".md-rpt-base").evaluateAll((els) => els.map((el) => el.getAttribute("data-viz"))),
  ).toEqual(SHAPES);
  await expect(page.locator("#rpt-basics .md-panel-foot")).toHaveText(
    ui(locale, "knowledge.rpt-basics-note"),
  );
  // 02 数字中继与网关
  await expect(page.locator("#rpt-net .md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rpt-net-title"),
  );
  await expect(page.locator("#rpt-net .md-panel-head-meta")).toHaveText(
    [
      uiCount(locale, "knowledge.dm-kind-count", 4),
      `${uiCount(locale, "knowledge.dcm-protocol-count", 3)} + ${uiCount(locale, "knowledge.rpt-count-hotspots", 1)}`,
    ].join(" · "),
  );
  await expect(page.locator(".md-rpt-hop-name")).toHaveText(CHAIN_HOPS.map((name) => body(locale, name)));
  await expect(page.locator(".md-rpt-chain-label")).toHaveText(ui(locale, "knowledge.dvn-chain-payload-label"));
  await expect(page.locator(".md-rpt-chain-value")).toHaveText(body(locale, "数字语音 · 协议要匹配"));
  await expect(page.locator(".md-rpt-net")).toHaveCount(4);
  await expect(page.locator(".md-rpt-net-name")).toHaveText(DIGITAL.map(([name]) => name));
  await expect(page.locator(".md-rpt-kind")).toHaveText(
    DIGITAL_KINDS.map((kind) => body(locale, kind)),
  );
  await expect(page.locator(".md-rpt-net-desc")).toHaveText(
    DIGITAL.map(([, , desc]) => body(locale, desc)),
  );
  // 03 查询台（未查询）
  await expect(page.locator("#rpt-desk .md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rpt-desk-title"),
  );
  await expect(page.locator("#rpt-desk .md-panel-head-meta")).toHaveText(
    ui(locale, "knowledge.rpt-desk-state-idle"),
  );
  await expect(page.locator("#rpt-desk .md-rpt-intro")).toHaveText(
    ui(locale, "knowledge.rpt-desk-intro"),
  );
  await expect(page.locator(".md-rpt-step")).toHaveCount(4);
  await expect(page.locator(".md-rpt-step span")).toHaveText([
    ui(locale, "knowledge.rpt-step-1"),
    ui(locale, "log.look-up"),
    ui(locale, "radio.filter-callsign-city"),
    ui(locale, "knowledge.rpt-step-4"),
  ]);
  await expect(page.locator(".md-rpt-step em")).toHaveText(["China", "—", "—", "—"]);
  await expect(page.locator("#rpt-desk .md-field-label")).toHaveText([ui(locale, "radio.country-region")]);
  await expect(page.locator("#rpt-desk input")).toHaveValue("China");
  // 04 互联网语音网关
  await expect(page.locator("#rpt-voip .md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rpt-voip-title"),
  );
  await expect(page.locator("#rpt-voip .md-panel-head-meta")).toHaveText(
    uiCount(locale, "knowledge.rpt-count-sets", 3),
  );
  await expect(page.locator("#rpt-voip .md-rpt-intro")).toHaveText(
    ui(locale, "knowledge.rpt-voip-intro"),
  );
  await expect(page.locator(".md-rpt-gw")).toHaveCount(3);
  await expect(page.locator(".md-rpt-gw-name")).toHaveText(VOIP.map(([name]) => name));
  await expect(page.locator(".md-rpt-gw-desc")).toHaveText(VOIP.map(([, desc]) => body(locale, desc)));
  await expect(page.locator(".md-rpt-gw-foot .md-rpt-chip")).toHaveText(
    VOIP_TAGS.map((tag) => body(locale, tag)),
  );
}

test("现代风中继台：页头、读数、01 / 02 / 03 / 04 结构与三语派生计数", async ({ page }) => {
  await routeKnowledge(page);
  await openRepeater(page);
  await revealAll(page);
  await checkCopy(page, "zh");
  const text = (await page.locator(".md-rpt-page").innerText()).replace(/\s+/g, " ");
  for (const leak of DESIGN_LEAKS) {
    expect(text, `设计期说明不应出现：${leak}`).not.toContain(leak);
  }
  // 面板标题自带 01–04 编号，不再由阅读型页面签名的 CSS 计数器补 `::before` 数字。
  expect(
    await page
      .locator(".md-panel-head-title")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none"]);
  // 静态三块与查询台都在页面上，且未查询前不出现筛选 / CHIRP / 结果。
  await expect(page.locator(".md-rpt-basics .md-rpt-base")).toHaveCount(4);
  await expect(page.locator("#rpt-desk .md-rpt-chirp")).toHaveCount(0);
  await expect(page.locator("#rpt-desk .md-rpt-table")).toHaveCount(0);
  await expect(page.locator("#rpt-desk .md-rpt-cards")).toHaveCount(0);
  await expect(page.locator("#rpt-desk input")).toHaveCount(1);
});

test("现代风中继台：查询、筛选、导出与结果表 8 列", async ({ page }) => {
  await lookup(page);
  const desk = page.locator("#rpt-desk");
  await expect(desk.locator(".md-panel-head-meta")).toHaveText("China · 共 6 条");
  await expect(desk.locator(".md-rpt-step em")).toHaveText(["China", "6 条", "6 / 6", "—"]);
  await expect(page.getByRole("textbox", { name: "筛选" })).toBeVisible();
  await expect(page.locator(".md-rpt-chirp")).toBeVisible();
  const table = page.locator(".md-rpt-table");
  expect(await table.locator("thead th").allTextContents()).toEqual([
    "呼号",
    "频率",
    "频差",
    "亚音",
    "城市",
    "使用",
    "状态",
    "无线电地平线",
  ]);
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await expect(table.getByRole("rowheader", { name: "BR1BJ", exact: true })).toBeVisible();
  await expect(table.getByRole("row", { name: /BR0BAD/ })).toContainText("没有坐标");
  await expect(table.getByRole("row", { name: /BR5DCS/ })).toContainText("DCS 023");
  await expect(page.locator(".md-rpt-cards")).toHaveCount(0);

  // 筛选：命中 1 条，计数与步骤值同步。
  await page.getByRole("textbox", { name: "筛选" }).fill("shanghai");
  await expect(desk.locator(".md-rpt-query-count")).toHaveText("China · 共 1 条");
  await expect(desk.locator(".md-rpt-step em").nth(2)).toHaveText("1 / 6");
  await expect(table.locator("tbody tr")).toHaveCount(1);

  // 筛选 0 条：计数为 0，给出提示行。
  await page.getByRole("textbox", { name: "筛选" }).fill("no-such-city");
  await expect(desk.locator(".md-rpt-query-count")).toHaveText("China · 共 0 条");
  await expect(page.locator(".md-rpt-no-match")).toHaveText("没有匹配的呼号或城市");
  await expect(table).toHaveCount(0);

  // 清空筛选后导出：默认两个开关都开 → 导出 2 条 + 四类跳过 + 文件名。
  await page.getByRole("textbox", { name: "筛选" }).fill("");
  await expect(table.locator("tbody tr")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 CHIRP CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("chirp-china.csv");
  const status = page.getByRole("status").filter({ hasText: "已导出" });
  await expect(status).toContainText("已导出 2 条");
  await expect(status).toContainText("chirp-china.csv");
  await expect(status).toContainText("1 条因频率缺失或无效被跳过");
  await expect(status).toContainText("1 条因已停用被跳过");
  await expect(status).toContainText("1 条因接收或发射频率在业余波段之外被跳过");
  await expect(status).toContainText("1 条因亚音不是标准 CTCSS 被跳过");
  await expect(status).toContainText("0 条时不下载空文件");
  await expect(desk.locator(".md-rpt-step em").nth(3)).toHaveText("2 条");

  // 窄屏：结果表换成条目卡片，8 个字段一个不少。
  await page.setViewportSize({ width: 720, height: 900 });
  await settleFrames(page);
  await expect(page.locator(".md-rpt-table")).toHaveCount(0);
  await expect(page.locator(".md-rpt-card")).toHaveCount(6);
  const card = page.locator(".md-rpt-card").first();
  await expect(card).toContainText("BR1BJ");
  await expect(card).toContainText("145.6500");
  await expect(card).toContainText("频差");
  await expect(card).toContainText("-0.6000");
  await expect(card).toContainText("亚音");
  await expect(card).toContainText("88.5");
  await expect(card).toContainText("城市");
  await expect(card).toContainText("Beijing");
  await expect(card).toContainText("使用");
  await expect(card).toContainText("OPEN");
  await expect(card).toContainText("状态");
  await expect(page.locator(".md-rpt-card-status[data-off='1']")).toHaveCount(1);
});

test("现代风中继台：失败与无数据给固定空态，失败重查不残留旧计数", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/repeaters*", async (route) => {
    requests++;
    const country = new URL(route.request().url()).searchParams.get("country") ?? "";
    if (country === "Fail") {
      await route.fulfill({ status: 503, contentType: "text/plain", body: "unavailable" });
      return;
    }
    if (country === "Antarctica") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ country: "Antarctica", count: 0, results: [] }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ country: "China", count: REPEATERS.length, results: REPEATERS }),
    });
  });
  await openRepeater(page);
  await revealAll(page);
  const desk = page.locator("#rpt-desk");
  const country = desk.getByRole("textbox", { name: "国家 / 地区", exact: true });
  await desk.getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator(".md-rpt-query-count")).toHaveText("China · 共 6 条");
  await expect(desk.locator(".md-rpt-table tbody tr")).toHaveCount(6);

  // 失败重查：固定空态 + meta「查询失败」；旧计数、步骤与表格不再残留。
  await country.fill("Fail");
  await desk.getByRole("button", { name: "查询", exact: true }).click();
  await expect(desk.locator(".md-panel-head-meta")).toHaveText("查询失败");
  await expect(page.locator(".md-rpt-results")).toContainText("查询失败或该地区暂无数据");
  await expect(desk.locator(".md-rpt-query-count")).toHaveCount(0);
  await expect(desk.locator(".md-rpt-step em")).toHaveText(["Fail", "—", "—", "—"]);
  await expect(page.locator(".md-rpt-table, .md-rpt-cards, .md-rpt-no-match")).toHaveCount(0);

  // 无数据国家（查询成功但 0 条）同样给固定空态，不套用「筛选无命中」文案。
  await country.fill("Antarctica");
  await desk.getByRole("button", { name: "查询", exact: true }).click();
  await expect(desk.locator(".md-panel-head-meta")).toHaveText("Antarctica · 共 0 条");
  await expect(page.locator(".md-rpt-results")).toContainText("查询失败或该地区暂无数据");
  await expect(page.locator(".md-rpt-no-match")).toHaveCount(0);
  await expect(desk.locator(".md-rpt-step em")).toHaveText(["Antarctica", "0 条", "0 / 0", "—"]);
  // 筛选 0 条（原结果非空）才写「没有匹配的呼号或城市」。
  expect(requests).toBe(3);
});

test("现代风中继台：空国家只提示不发请求，导出 0 条不下载文件", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/repeaters*", async (route) => {
    requests++;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ country: "China", count: REPEATERS.length, results: REPEATERS }),
    });
  });
  await openRepeater(page);
  await revealAll(page);
  const desk = page.locator("#rpt-desk");
  const country = desk.getByRole("textbox", { name: "国家 / 地区", exact: true });
  await country.fill("");
  await desk.getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator('[data-slot="toast-text"]').first()).toContainText(
    "请输入国家 / 地区名称",
  );
  expect(requests).toBe(0);

  await country.fill("China");
  await desk.getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator(".md-rpt-query-count")).toHaveText("China · 共 6 条");
  expect(requests).toBe(1);

  // 筛选无命中 → 导出 0 条：不触发下载，摘要写 0 条且不列文件名。
  await page.getByRole("textbox", { name: "筛选" }).fill("no-such-city");
  await expect(page.locator(".md-rpt-no-match")).toBeVisible();
  let downloads = 0;
  page.on("download", () => {
    downloads++;
  });
  await page.getByRole("button", { name: "导出 CHIRP CSV" }).click();
  const status = page.getByRole("status").filter({ hasText: "已导出 0 条" });
  await expect(status).toContainText("已导出 0 条");
  await expect(status).not.toContainText("chirp-china.csv");
  await settleFrames(page);
  expect(downloads).toBe(0);
});

test("现代风中继台：无线电地平线选台、高度记忆、错误态与关闭", async ({ page }) => {
  await lookup(page);
  const panel = page.getByTestId("repeater-horizon");
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: /画出 BR1BJ/ }).click();
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("BR1BJ 145.6500 MHz 的无线电地平线");
  const height = panel.getByRole("textbox", { name: /天线离地高度/ });
  await expect(height).toHaveValue("");
  await expect(page.getByTestId("horizon-status")).toContainText("填入这台中继的天线离地高度");
  await expect(panel.getByTestId("horizon-ring")).toHaveCount(0);

  await height.fill("30");
  await expect(page.getByTestId("horizon-status")).toContainText("约 22.6 km");
  await expect(panel.getByTestId("horizon-ring").first()).toBeAttached();
  await expect(panel.getByTestId("horizon-centre").first()).toBeAttached();
  await expect(panel.locator(".md-rpt-map-tag")).toHaveText("示意底图 · 不是覆盖保证");
  // 地平线两栏：桌面 2 列，窄屏 1 列且不横向溢出。
  const horizonCols = () =>
    page.evaluate(
      () =>
        getComputedStyle(document.querySelector(".md-rpt-horizon-body")!).gridTemplateColumns.split(
          " ",
        ).length,
    );
  expect(await horizonCols()).toBe(2);
  await page.setViewportSize({ width: 720, height: 900 });
  await settleFrames(page);
  expect(await horizonCols()).toBe(1);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        innerWidth +
        (document.querySelector('[data-testid="repeater-horizon"]') as HTMLElement).scrollWidth -
        (document.querySelector('[data-testid="repeater-horizon"]') as HTMLElement).clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await settleFrames(page);

  for (const bad of ["abc", "0", "9000.5"]) {
    await height.fill(bad);
    await expect(page.getByTestId("horizon-status")).toContainText("大于 0、不超过 9000");
    await expect(height).toHaveAttribute("aria-invalid", "true");
  }
  await height.fill("30");
  await expect(height).not.toHaveAttribute("aria-invalid", "true");
  await expect(panel.getByTestId("horizon-ring").first()).toBeAttached();

  // 换一台：标题跟着换、填过的高度保留、上一台恢复「画出」。
  await page.getByRole("button", { name: /画出 BR3SH/ }).click();
  await expect(panel).toContainText("BR3SH 439.4000 MHz 的无线电地平线");
  await expect(height).toHaveValue("30");
  await expect(page.getByTestId("horizon-status")).toContainText("约 22.6 km");
  await expect(page.getByRole("button", { name: /画出 BR3SH/ })).toContainText("已选中");
  await expect(page.getByRole("button", { name: /画出 BR1BJ/ })).toContainText("画出");

  // 关闭与重新查询都会清掉选中。
  await panel.getByRole("button", { name: "关闭" }).click();
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: /画出 BR1BJ/ }).click();
  await expect(panel).toBeVisible();
  await page.locator("#rpt-desk").getByRole("button", { name: "查询", exact: true }).click();
  await expect(panel).toHaveCount(0);
});

for (const locale of LOCALES) {
  test(`现代风中继台：${locale} 译文与派生计数`, async ({ page }) => {
    await routeKnowledge(page);
    await stubApi(page, {
      "/api/repeaters": { country: "China", count: REPEATERS.length, results: REPEATERS },
    });
    await openRepeater(page, { locale });
    await revealAll(page);
    await checkCopy(page, locale);
    if (locale !== "zh") {
      const text = (await page.locator(".md-rpt-page").textContent()) ?? "";
      expect(/\p{Script=Han}/u.test(text), `${locale} 页面残留中文`).toBe(false);
    }
  });

  test(`现代风中继台：${locale} 各档版式与溢出`, async ({ page }) => {
    await routeKnowledge(page);
    await openRepeater(page, { locale });
    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (selector: string) => document.querySelector(selector) as HTMLElement;
        const cs = (selector: string) => getComputedStyle(q(selector));
        const cols = (selector: string) => cs(selector).gridTemplateColumns.split(" ").length;
        const rect = (selector: string) => q(selector).getBoundingClientRect();
        const leafSelectors = [
          ".md-rpt-head-count",
          ".md-rpt-scope",
          ".md-rpt-path-row span",
          ".md-rpt-path-row em",
          ".md-rpt-path-foot",
          ".md-readout-band-label",
          ".md-readout-band i",
          ".md-rpt-base-term",
          ".md-rpt-base-text",
          ".md-rpt-viz-cap",
          ".md-rpt-hop-name",
          ".md-rpt-net-name",
          ".md-rpt-net-desc",
          ".md-rpt-chip",
          ".md-rpt-step span",
          ".md-rpt-step em",
          ".md-rpt-chirp-hint",
          ".md-rpt-summary-foot",
          ".md-rpt-meta",
          ".md-rpt-gw-desc",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-panel-foot",
        ];
        const leaves = Array.from(document.querySelectorAll(leafSelectors.join(", "))).filter(
          (el) => el.children.length === 0,
        );
        const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-rpt-path, .md-rpt-base, .md-rpt-chain, .md-rpt-hop, .md-rpt-net, .md-rpt-step, .md-rpt-query, .md-rpt-gw",
          ),
          (el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return {
              cls: el.className,
              overflow: Math.max(
                parent.left - box.left - 1,
                box.right - parent.right - 1,
                el.scrollWidth - el.clientWidth,
              ),
            };
          },
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          boxes,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headW: rect(".md-page-head").width,
          headRight: rect(".md-page-head").right,
          sideW: rect(".md-rpt-head-side").width,
          sideRight: rect(".md-rpt-head-side").right,
          main: rect(".md-rpt-scope"),
          actions: rect(".md-page-head-actions"),
          readoutCols: cols(".md-readout-band"),
          basicsCols: cols(".md-rpt-basics"),
          netCols: cols(".md-rpt-net-grid"),
          gwCols: cols(".md-rpt-gw-grid"),
          hanCount: han.length,
          minHan: han.length
            ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.boxes.filter((b) => b.overflow > 1), `${tag} 盒内裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width >= 720 ? "30px" : width >= 480 ? "26px" : "24px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideRight, `${tag} 管线卡靠右`).toBeCloseTo(layout.headRight, 0);
        expect(layout.sideW, `${tag} 管线卡 300px`).toBeCloseTo(300, 0);
      } else {
        expect(layout.sideW, `${tag} 管线卡铺满整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.actions.top, `${tag} 管线卡在范围说明下方`).toBeGreaterThan(layout.main.bottom);
      }
      expect(layout.readoutCols, `${tag} 读数格列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.basicsCols, `${tag} 原理卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.netCols, `${tag} 数字中继卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.gwCols, `${tag} 网关卡列数`).toBe(width >= 900 ? 3 : 1);
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风中继台：原地切换语言时页头、面板与原文同步更新", async ({ page }) => {
  await routeKnowledge(page);
  await stubApi(page, {
    "/api/repeaters": { country: "China", count: REPEATERS.length, results: REPEATERS },
  });
  await openRepeater(page, { locale: "zh", width: 390, height: 844 });
  await revealAll(page);
  await page.locator("#rpt-desk").getByRole("button", { name: "查询", exact: true }).click();
  await expect(page.locator(".md-rpt-card")).toHaveCount(6);
  const check = async (locale: Locale) => {
    await expect(page.locator(".md-article-title")).toHaveText(ui(locale, "shell.repeaters-gateways"));
    await expect(page.locator(".md-rpt-head-count")).toHaveText(headCountText(locale));
    await expect(page.locator(".md-rpt-scope")).toHaveText(ui(locale, "knowledge.rpt-scope"));
    await expect(page.locator("#rpt-basics .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.rpt-basics-title"),
    );
    await expect(page.locator(".md-rpt-base-term")).toHaveText(
      CONCEPTS.map(([term]) => body(locale, term)),
    );
    await expect(page.locator(".md-readout-band .md-readout-band-label")).toHaveText([
      ui(locale, "knowledge.rpt-readout-principles"),
      ui(locale, "knowledge.rpt-readout-digital"),
      ui(locale, "knowledge.rpt-readout-gateways"),
      ui(locale, "knowledge.rpt-readout-desk"),
    ]);
    await expect(page.locator(".md-rpt-step span")).toHaveText([
      ui(locale, "knowledge.rpt-step-1"),
      ui(locale, "log.look-up"),
      ui(locale, "radio.filter-callsign-city"),
      ui(locale, "knowledge.rpt-step-4"),
    ]);
    // 结果行的地平线按钮无障碍名随语言更新（不能停在切换前的译文）。
    await expect(
      page
        .locator(".md-rpt-card")
        .first()
        .getByRole("button", {
          name: uiF(locale, "radio.horizon-draw-aria", ["BR1BJ", "145.6500"]),
          exact: true,
        }),
    ).toBeVisible();
  };
  await check("zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await check(locale);
  }
});

test("现代风中继台：首帧挂页头 / 读数 / 01，02–04 分批挂载且占位不高于实高", async ({ page }) => {
  await routeKnowledge(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const locale of LOCALES) {
    await page.goto("/");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-rpt-page .md-page-head",
        ".md-rpt-page .md-readout-band",
        "#rpt-basics .md-rpt-base",
        "#rpt-net .md-rpt-net",
        "#rpt-desk .md-rpt-query",
        "#rpt-voip .md-rpt-gw",
      ];
      return new Promise<{ batches: number[]; placeholders: number[] }>((resolve) => {
        const seen = markers.map(() => 0);
        let placeholderHeights: number[] = [];
        let batch = 0;
        const observer = new MutationObserver(() => {
          batch++;
          markers.forEach((selector, i) => {
            if (!seen[i] && root.querySelector(selector)) seen[i] = batch;
          });
          if (seen[0] === batch) {
            placeholderHeights = Array.from(
              root.querySelectorAll<HTMLElement>(".md-rpt-page > [aria-hidden='true']"),
              (el) => el.offsetHeight,
            );
          }
          if (seen.every(Boolean)) finish();
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timer);
          resolve({ batches: seen, placeholders: placeholderHeights });
        }
        const timer = setTimeout(finish, 20_000);
        observer.observe(root, { childList: true, subtree: true });
        const link = document.createElement("a");
        link.href = "/repeater";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、读数、01 与 02–04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：读数应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：01 中继原理应与页头同帧`).toBe(batches[0]);
    for (const index of [3, 4, 5]) {
      expect(batches[index], `${locale}：第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
    }
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#rpt-voip")).toHaveCount(1, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#rpt-net", "#rpt-desk", "#rpt-voip"].map((selector) =>
          Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
        ),
      );
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(heights[index], `${locale} @ ${width} 第 ${index + 3} 块不应低于占位`).toBeGreaterThanOrEqual(
          placeholder,
        );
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
  ["dark", 390, "en"],
] as const) {
  test(`现代风中继台：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await routeKnowledge(page);
    await stubApi(page, {
      "/api/repeaters": { country: "China", count: REPEATERS.length, results: REPEATERS },
    });
    await openRepeater(page, { locale, theme, width, height: 1000 });
    await revealAll(page);
    // 查询后把 CHIRP 摘要、结果与地平线都展开，确保这些块也过一遍 axe。
    await page.locator("#rpt-desk").getByRole("button", { name: ui(locale, "log.look-up"), exact: true }).click();
    await expect(page.locator(".md-rpt-query-count")).toBeVisible();
    await page
      .getByRole("button", { name: new RegExp("BR1BJ") })
      .first()
      .evaluate((el) => (el as HTMLElement).click());
    await page.getByRole("textbox", { name: /天线离地高度|Antenna height|Altura de la antena/ }).fill("30");
    await expect(page.getByTestId("horizon-ring").first()).toBeAttached();
    await waitSettled(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations.map((v) => `${v.id}(${v.nodes.length}): ${v.help}`).join(" | ");
    expect(summary).toBe("");
  });
}

test("像素风中继台：保留旧版知识页", async ({ page }) => {
  await stubApi(page, {
    "/api/repeaters": { country: "China", count: REPEATERS.length, results: REPEATERS },
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "zh");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/repeater");
  await expect(page.getByRole("heading", { name: "中继台与数字网关" })).toBeVisible();
  await expect(page.locator(".md-rpt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("中继台概念");
  expect(mainText).toContain("数字中继与网关");
  expect(mainText).toContain("中继台数据库查询");
  expect(mainText).toContain("互联网网关");
});
