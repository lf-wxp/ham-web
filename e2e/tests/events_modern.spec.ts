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
 * 现代风活动日历（`/events`，S9 年度活动年鉴 ANNUAL ALMANAC）。
 *
 * 覆盖：页头（眉标 / 后缀 / 5 组派生计数 / 范围说明 / 读法四步 / 两枚站内动作）+ 360px
 * 下一场闸门 → 01 年度轨道（12 个月份格）→ 02 活动账本（Q1–Q4 十行）→ 03 流星窗口
 * （30 天夜窗 + 七行 ZHR）→ 04 追踪入口（六张编号卡）；快照（2026-12-12 12:00 UTC）与
 * 活动当天 / 次日的下一场滚动；流星空窗口与峰值当天；加入提醒写入 countdowns 与 1.8s 描边反馈
 * （含英译名）；三语原地切换；三语 × 多档宽度零溢出与版式断言；Deferred 分批挂载与占位；
 * 深浅色 axe 扫描；像素风旧版冒烟与英文提醒译名。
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

const ZH_REVERSE: Record<string, string> = {};
for (const [key, value] of Object.entries(UI.zh)) {
  if (typeof value === "string") ZH_REVERSE[value] = key;
}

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

function entryText(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return value;
  return count === 1 ? (value.one ?? value.other) : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function uiCount(locale: Locale, key: string, count: number, args: string[]): string {
  return fill(entryText(locale, key, count), args);
}

/** `crates/core` 原文经界面词典反查、再回退知识库词典（与 `core_text_tracked` 同口径）。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const key = ZH_REVERSE[zh];
  if (key !== undefined) return ui(locale, key);
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 译文：${zh}`);
  return zh;
}

/** `ham_web_core::events::HAM_EVENTS` 十场（顺序同 core）。 */
const EVENTS = [
  {
    name: "冬季野外设台日",
    kind: "通联活动",
    month: 1,
    day: 25,
    duration: 1,
    location: "全球",
    source: "",
    desc: "冬季户外架台与应急通信演练（Winter Field Day）。",
    short: { key: "knowledge.ev-short-winter", zh: "冬季" },
  },
  {
    name: "POTA 支持公园日",
    kind: "通联活动",
    month: 4,
    day: 18,
    duration: 2,
    location: "全球",
    source: "",
    desc: "在公园设台通联的全球性活动，详见「SOTA / POTA」。",
    short: { key: "knowledge.ev-short-pota", zh: "POTA" },
  },
  {
    name: "Dayton Hamvention",
    kind: "展会 · 火腿节",
    month: 5,
    day: 21,
    duration: 3,
    location: "美国 · 俄亥俄州 Xenia",
    source: "https://hamvention.org/",
    desc: "全球规模最大的业余无线电展销会，每年 5 月第 3 个周末。",
    short: { key: "knowledge.ev-short-dayton", zh: "Dayton" },
  },
  {
    name: "博物馆舰船周末",
    kind: "通联活动",
    month: 6,
    day: 6,
    duration: 2,
    location: "全球",
    source: "",
    desc: "在退役军舰、潜艇上设台通联的年度活动。",
    short: { key: "knowledge.ev-short-ships", zh: "舰船" },
  },
  {
    name: "HAM RADIO Friedrichshafen",
    kind: "展会 · 火腿节",
    month: 6,
    day: 25,
    duration: 3,
    location: "德国 · 腓特烈港",
    source: "https://www.hamradio-friedrichshafen.de/",
    desc: "欧洲最大的业余无线电展会。",
    short: { key: "knowledge.ev-short-ham", zh: "HAM" },
  },
  {
    name: "ARRL Field Day",
    kind: "通联活动",
    month: 6,
    day: 26,
    duration: 1,
    location: "全球",
    source: "",
    desc: "北美最大的野外应急设台演练，连续 24 小时通联。",
    short: { key: "knowledge.ev-short-field", zh: "Field" },
  },
  {
    name: "IOTA 海岛通联活动",
    kind: "通联活动",
    month: 7,
    day: 25,
    duration: 1,
    location: "全球海岛",
    source: "",
    desc: "海岛通联（Islands on the Air）年度活动，详见「IOTA」。",
    short: { key: "knowledge.ev-short-iota", zh: "IOTA" },
  },
  {
    name: "灯塔与灯船周末",
    kind: "通联活动",
    month: 8,
    day: 15,
    duration: 2,
    location: "全球",
    source: "",
    desc: "在世界各地灯塔、灯船设台通联的年度活动。",
    short: { key: "knowledge.ev-short-lighthouse", zh: "灯塔" },
  },
  {
    name: "东京 Ham Fair",
    kind: "展会 · 火腿节",
    month: 8,
    day: 22,
    duration: 2,
    location: "日本 · 东京",
    source: "https://www.jarl.org/",
    desc: "日本 JARL 主办，亚洲最具规模的业余无线电展。",
    short: { key: "common.tokyo", zh: "东京" },
  },
  {
    name: "JOTA 空中大露营",
    kind: "通联活动",
    month: 10,
    day: 17,
    duration: 1,
    location: "全球",
    source: "",
    desc: "童子军与业余无线电爱好者通过电台交流的年度活动。",
    short: { key: "knowledge.ev-short-jota", zh: "JOTA" },
  },
] as const;

const MONTH_ABBR = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

/** 快照（2026-12-12 12:00 UTC）的 7 行流星窗口（顺序同 `timetable`：(days, code)）。 */
const METEORS = [
  { name: "双子座流星雨", en: "Geminids", md: "12/14", zhr: 150, active: true, passed: false, days: 2 },
  { name: "小熊座流星雨", en: "Ursids", md: "12/22", zhr: 10, active: false, passed: false, days: 10 },
  { name: "后发座贝伦尼斯流星雨", en: "Comae Berenicids", md: "12/23", zhr: 3, active: true, passed: false, days: 11 },
  { name: "象限仪座流星雨", en: "Quadrantids", md: "1/3", zhr: 80, active: false, passed: false, days: 22 },
  { name: "船尾座–船帆座流星雨", en: "Puppid-Velids", md: "12/7", zhr: 10, active: true, passed: true, days: 360 },
  { name: "长蛇座 σ 流星雨", en: "Sigma-Hydrids", md: "12/9", zhr: 7, active: true, passed: true, days: 362 },
  { name: "麒麟座流星雨", en: "Monocerotids", md: "12/9", zhr: 3, active: true, passed: true, days: 362 },
] as const;

/** 页面常量 `TRACKING_LINKS` 的六条入口（顺序即原页顺序）。 */
const FOLLOW = [
  { href: "/contest-calendar", name: "竞赛日历", desc: "全球主要竞赛的开赛时间，可一键加入提醒。" },
  { href: "/dxpedition", name: "DX 远征", desc: "远征的玩法、波段与追逐技巧。" },
  { href: "/dx-spots", name: "DX 实时热点", desc: "实时查看当前正在呼叫的远征电台。" },
  { href: "/iota", name: "IOTA 海岛通联", desc: "海岛编号与海岛通联活动。" },
  { href: "/portable", name: "SOTA / POTA", desc: "山顶与公园活动，含编号查询。" },
  { href: "/most-wanted", name: "DXCC 稀有度榜单", desc: "最稀有的实体，远征多奔这些目标。" },
] as const;

const SNAPSHOT = new Date("2026-12-12T12:00:00Z");
const ON_NEXT_DAY = new Date("2027-01-25T03:00:00Z");
const AFTER_NEXT = new Date("2027-01-26T03:00:00Z");

/** Deferred 占位（`76rem` / `47rem` / `14rem`，root 16px 下的高度）。 */
const PLACEHOLDERS = [1216, 752, 224];

/** 读者文案不得出现的设计期说明片段。 */
const DESIGN_PHRASES = [
  "STATIC",
  "SIG ·",
  "LOCAL REMINDER",
  "NO FILTER",
  "READ PATH",
  "SCOPE",
  "逐字照录",
  "原文照录",
  "呈现派生",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "s9-",
  "crates/",
];

function kindTone(kind: string) {
  return kind === "展会 · 火腿节" ? "accent" : "blue";
}

function durationText(locale: Locale, days: number) {
  return days <= 1 ? ui(locale, "knowledge.1-day") : uiCount(locale, "common.days", days, [String(days)]);
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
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

/** 等核心原文（活动名等经知识库词典）切到当前语言。 */
async function waitCoreText(page: Page, locale: Locale) {
  if (locale === "zh") return;
  await expect(page.locator(".md-ev-gate-name")).toHaveText(body(locale, EVENTS[0].name), {
    timeout: 15_000,
  });
}

async function openEvents(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    time?: Date;
    width?: number;
    height?: number;
  } = {},
) {
  const { locale = "zh", theme = "dark", time = SNAPSHOT, width = 1440, height = 1000 } = opts;
  await routeKnowledge(page);
  await page.setViewportSize({ width, height });
  await page.clock.setFixedTime(time);
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/events");
  await expect(page.locator(".md-ev-page")).toBeVisible();
  await expect(page.locator("#md-ev-ledger .md-ev-entry")).toHaveCount(10, { timeout: 15_000 });
  await waitSettled(page);
  await waitCoreText(page, locale);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-ev-ledger", "#md-ev-meteor", "#md-ev-follow"]) {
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
  await expect(page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.event-calendar") })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.ev-kicker"));
  await expect(page.locator(".md-ev-title-en")).toHaveText(ui(locale, "knowledge.ev-title-en"));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.conventions-ham-fests-annual"));
  await expect(page.locator(".md-ev-scope")).toHaveText(uiF(locale, "knowledge.ev-scope", ["30"]));
  await expect(page.locator(".md-ev-count")).toHaveText(
    [
      uiCount(locale, "knowledge.ev-count-events", 10, ["10"]),
      uiCount(locale, "knowledge.ev-count-kinds", 2, ["2"]),
      uiCount(locale, "knowledge.ev-count-months", 7, ["7"]),
      uiCount(locale, "knowledge.ms-shower-count", 7, ["7"]),
      uiCount(locale, "knowledge.ev-count-follow", 6, ["6"]),
    ].join(" · "),
  );
}

async function expectGate(page: Page, locale: Locale) {
  const gate = page.locator(".md-ev-gate");
  const name = body(locale, EVENTS[0].name);
  await expect(gate).toHaveAttribute("role", "group");
  await expect(gate).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.ev-gate-aria", ["2027", "1", "25", name, "44"]),
  );
  await expect(gate.locator(".md-ev-gate-kicker")).toHaveText(ui(locale, "knowledge.ev-gate-kicker"));
  await expect(gate.locator(".md-ev-gate-dday")).toHaveText("D-44");
  await expect(gate.locator(".md-ev-gate-year")).toHaveText(
    uiF(locale, "knowledge.ev-year-month", ["2027", "1"]),
  );
  await expect(gate.locator(".md-ev-gate-date b")).toHaveText(["01", "25"]);
  await expect(gate.locator(".md-ev-gate-name")).toHaveText(name);
  await expect(gate.locator(".md-ev-gate-kind")).toHaveText(body(locale, EVENTS[0].kind));
  await expect(gate.locator(".md-ev-gate-kind")).toHaveAttribute("data-tone", "blue");
  await expect(gate.locator(".md-ev-gate-meta > span")).toHaveText([
    body(locale, EVENTS[0].kind),
    body(locale, EVENTS[0].location),
    durationText(locale, 1),
  ]);
  const ticks = gate.locator(".md-ev-gate-tick");
  await expect(ticks).toHaveCount(12);
  await expect(gate.locator(".md-ev-gate-tick[data-now='1']")).toHaveCount(1);
  await expect(gate.locator(".md-ev-gate-tick[data-next='1']")).toHaveCount(1);
  await expect(ticks.nth(0)).toHaveAttribute("data-now", "1");
  await expect(ticks.nth(1)).toHaveAttribute("data-next", "1");
  await expect(gate.locator(".md-ev-gate-foot span")).toHaveText([
    "2026-12 → 2027-01",
    ui(locale, "knowledge.ev-gate-utc"),
  ]);
  await expect(gate.locator(".md-ev-gate-note")).toHaveText(
    uiF(locale, "knowledge.ev-gate-note", ["10"]),
  );
}

async function expectReadPathAndActions(page: Page, locale: Locale) {
  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator(".md-readpath-label")).toHaveText(ui(locale, "knowledge.aa-label-read"));
  const items = readpath.locator("[role='listitem']");
  await expect(items).toHaveCount(4);
  for (const [index, key] of [
    "knowledge.ev-read-1",
    "knowledge.ev-read-2",
    "knowledge.ev-read-3",
    "knowledge.ev-read-4",
  ].entries()) {
    await expect(items.nth(index)).toContainText(ui(locale, key));
    await expect(items.nth(index)).toContainText(pad2(index + 1));
  }
  await expect(items.nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(items.nth(1)).toHaveAttribute("data-tone", "blue");
  await expect(items.nth(2)).toHaveAttribute("data-tone", "gold");
  await expect(items.nth(3)).toHaveAttribute("data-tone", "green");

  const actions = page.locator(".md-ev-actions a");
  await expect(actions).toHaveCount(2);
  await expect(actions.nth(0)).toHaveAttribute("href", "/contest-calendar");
  await expect(actions.nth(0)).toContainText(ui(locale, "shell.contest-calendar"));
  await expect(actions.nth(1)).toHaveAttribute("href", "/countdown");
  await expect(actions.nth(1)).toContainText(ui(locale, "contest.my-countdowns"));
}

async function expectRail(page: Page, locale: Locale) {
  const panel = page.locator("#md-ev-rail");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(ui(locale, "knowledge.ev-rail-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "log.labels-qsos-pages", [
      ui(locale, "knowledge.ev-rail-window"),
      uiCount(locale, "knowledge.ev-count-months", 7, ["7"]),
      uiCount(locale, "knowledge.ev-count-blank-months", 5, ["5"]),
    ]),
  );
  const kinds = panel.locator(".md-ev-kindbar > span");
  await expect(kinds).toHaveCount(2);
  await expect(kinds.nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(kinds.nth(0)).toContainText(body(locale, "展会 · 火腿节"));
  await expect(kinds.nth(0).locator("b")).toHaveText("3");
  await expect(kinds.nth(1)).toHaveAttribute("data-tone", "blue");
  await expect(kinds.nth(1)).toContainText(body(locale, "通联活动"));
  await expect(kinds.nth(1).locator("b")).toHaveText("7");
  await expect(panel.locator(".md-ev-rail-now")).toHaveText(
    uiF(locale, "knowledge.ev-rail-now", ["2026-12-12", "2027-01-25"]),
  );

  const months = panel.locator(".md-ev-month");
  await expect(months).toHaveCount(12);
  await expect(panel.locator(".md-ev-month[data-has='0']")).toHaveCount(5);
  await expect(panel.locator(".md-ev-month[data-now='1']")).toHaveCount(1);
  await expect(panel.locator(".md-ev-month[data-next='1']")).toHaveCount(1);
  await expect(months.nth(0)).toHaveAttribute(
    "aria-label",
    `${uiF(locale, "knowledge.ev-month-aria", [
      "2026",
      "12",
      ui(locale, "knowledge.ev-month-no-events"),
    ])}${ui(locale, "knowledge.ev-month-now-suffix")}`,
  );
  await expect(months.nth(1)).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.ev-month-aria", ["2027", "1", body(locale, EVENTS[0].name)]),
  );
  const juneNames = [EVENTS[3], EVENTS[4], EVENTS[5]]
    .map((e) => body(locale, e.name))
    .join(ui(locale, "knowledge.qcode-alias-sep"));
  await expect(months.nth(6)).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.ev-month-aria", ["2027", "6", juneNames]),
  );
  const juneChips = months.nth(6).locator(".md-ev-chip");
  await expect(juneChips).toHaveCount(3);
  for (const [index, e] of [EVENTS[3], EVENTS[4], EVENTS[5]].entries()) {
    await expect(juneChips.nth(index)).toContainText(ui(locale, e.short.key));
    await expect(juneChips.nth(index)).toHaveAttribute("data-tone", kindTone(e.kind));
  }
  await expect(months.nth(6).locator(".md-ev-month-count")).toHaveText(
    uiCount(locale, "knowledge.ev-event-count", 3, ["3"]),
  );
  // 下一场（1 月）带 NEXT 小标与金色边；chip 短名「冬季」。
  const nextMonth = months.nth(1);
  await expect(nextMonth.locator(".md-ev-chip")).toContainText(ui(locale, EVENTS[0].short.key));
  await expect(nextMonth.locator(".md-ev-chip")).toContainText("NEXT");
  await expect(months.nth(0).locator(".md-ev-month-flag")).toHaveText(ui(locale, "radio.now"));
  await expect(months.nth(0).locator(".md-ev-month-empty")).toHaveText("—");

  const legend = panel.locator(".md-ev-rail-legend > span");
  await expect(legend).toHaveCount(4);
  await expect(legend.nth(0)).toContainText(body(locale, "展会 · 火腿节"));
  await expect(legend.nth(1)).toContainText(body(locale, "通联活动"));
  await expect(legend.nth(2)).toContainText(
    `${ui(locale, "radio.now")} / ${ui(locale, "knowledge.ct-next-flag")}`,
  );
  await expect(legend.nth(3)).toHaveText(ui(locale, "knowledge.ev-rail-legend-note"));
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.ev-rail-foot"));
}

async function expectLedger(page: Page, locale: Locale) {
  const panel = page.locator("#md-ev-ledger");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(ui(locale, "knowledge.ev-ledger-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "log.labels-qsos-pages", [
      uiCount(locale, "knowledge.ev-event-count", 10, ["10"]),
      uiCount(locale, "knowledge.ev-source-count", 3, ["3"]),
      uiCount(locale, "knowledge.ev-remind-count", 10, ["10"]),
    ]),
  );
  await expect(panel.locator(".md-ev-ledger-kicker")).toHaveText(ui(locale, "knowledge.events-all-year-sorted"));
  await expect(panel.locator(".md-ev-ledger-intro")).toHaveText(ui(locale, "knowledge.ev-ledger-intro"));

  const quarters = panel.locator(".md-ev-quarter");
  await expect(quarters).toHaveCount(4);
  await expect(panel.locator(".md-ev-quarter-q")).toHaveText(["Q1", "Q2", "Q3", "Q4"]);
  await expect(panel.locator(".md-ev-quarter-range")).toHaveText([
    uiF(locale, "knowledge.ev-quarter-range", ["2027", "1", "3"]),
    uiF(locale, "knowledge.ev-quarter-range", ["2027", "4", "6"]),
    uiF(locale, "knowledge.ev-quarter-range", ["2027", "7", "9"]),
    uiF(locale, "knowledge.ev-quarter-range", ["2027", "10", "12"]),
  ]);
  await expect(panel.locator(".md-ev-quarter-count")).toHaveText([1, 5, 3, 1].map((n) => uiCount(locale, "knowledge.ev-event-count", n, [String(n)])));

  const rows = panel.locator(".md-ev-entry");
  await expect(rows).toHaveCount(10);
  for (const [index, e] of EVENTS.entries()) {
    const row = rows.nth(index);
    const name = body(locale, e.name);
    await expect(row).toHaveAttribute("data-tone", kindTone(e.kind));
    await expect(row).toHaveAttribute("data-next", index === 0 ? "1" : "0");
    await expect(row.locator(".md-ev-date .sr-only")).toHaveText(uiF(locale, "common.entry", ["2027", String(e.month), String(e.day)]));
    await expect(row.locator(".md-ev-date-year")).toHaveText("2027");
    await expect(row.locator(".md-ev-date-main b")).toHaveText([pad2(e.month), pad2(e.day)]);
    await expect(row.locator(".md-ev-date-month")).toHaveText(MONTH_ABBR[e.month - 1]);
    await expect(row.locator("h3")).toHaveText(name);
    await expect(row.locator(".md-ev-kind")).toHaveText(body(locale, e.kind));
    await expect(row.locator(".md-ev-entry-meta b")).toHaveText([
      ui(locale, "knowledge.ev-meta-duration"),
      ui(locale, "knowledge.ev-meta-location"),
    ]);
    await expect(row.locator(".md-ev-entry-meta > span").nth(0)).toContainText(durationText(locale, e.duration));
    await expect(row.locator(".md-ev-entry-meta > span").nth(1)).toContainText(body(locale, e.location));
    await expect(row.locator(".md-ev-entry-desc")).toHaveText(body(locale, e.desc));
    const remind = row.locator(".md-ev-act-remind");
    await expect(remind).toHaveAttribute("aria-label", uiF(locale, "knowledge.ev-remind-aria", [name]));
    await expect(remind).toContainText(ui(locale, "contest.add-reminder"));
  }
  await expect(panel.locator(".md-ev-date-flag")).toHaveCount(1);
  await expect(panel.locator(".md-ev-date-flag")).toHaveText("D-44");
  await expect(panel.locator(".md-ev-nextflag")).toHaveCount(1);
  await expect(panel.locator(".md-ev-nextflag")).toHaveText(ui(locale, "knowledge.ct-next-flag"));
  const sites = panel.locator(".md-ev-act-link");
  await expect(sites).toHaveCount(3);
  const siteEvents = EVENTS.filter((e) => e.source);
  for (const [index, e] of siteEvents.entries()) {
    await expect(sites.nth(index)).toHaveAttribute("href", e.source);
    await expect(sites.nth(index)).toHaveAttribute("target", "_blank");
    await expect(sites.nth(index)).toHaveAttribute("rel", "noopener noreferrer");
    await expect(sites.nth(index)).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.ev-website-aria", [body(locale, e.name)]),
    );
    await expect(sites.nth(index)).toContainText(ui(locale, "knowledge.website"));
  }
  await expect(panel.locator(".md-ev-act-remind")).toHaveCount(10);
  await expect(panel.locator(".md-ev-ledger-foot .md-panel-foot")).toHaveText([
    ui(locale, "knowledge.dates-follow-the-usual"),
    ui(locale, "knowledge.ev-ledger-foot"),
  ]);
}

async function expectMeteor(page: Page, locale: Locale) {
  const panel = page.locator("#md-ev-meteor");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(ui(locale, "knowledge.ev-meteor-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "log.labels-qsos-pages", [
      uiCount(locale, "knowledge.ms-shower-count", 7, ["7"]),
      uiF(locale, "knowledge.ev-window", ["30"]),
      ui(locale, "knowledge.imo-source"),
    ]),
  );
  await expect(panel.locator(".md-ev-meteor-kicker")).toHaveText(ui(locale, "knowledge.meteor-showers-title"));
  await expect(panel.locator(".md-ev-meteor-intro")).toHaveText(uiF(locale, "knowledge.ev-meteor-intro", ["30"]));

  const sky = panel.locator(".md-ev-sky");
  await expect(sky.locator(".md-ev-sky-head span")).toHaveText([
    uiF(locale, "knowledge.ev-sky-window", ["30"]),
    "2026-12-12 → 2027-01-11",
  ]);
  await expect(sky.locator(".md-ev-sky-dot")).toHaveCount(4);
  await expect(sky.locator(".md-ev-sky-now")).toHaveText(ui(locale, "radio.now"));
  await expect(sky.locator(".md-ev-sky-end")).toHaveText("+30");
  const legend = sky.locator(".md-ev-sky-legend [role='listitem']");
  await expect(legend).toHaveCount(4);
  for (const [index, m] of METEORS.slice(0, 4).entries()) {
    await expect(legend.nth(index)).toContainText(m.md);
    await expect(legend.nth(index)).toContainText(body(locale, m.name));
    await expect(legend.nth(index)).toContainText(uiCount(locale, "exam.in-days", m.days, [String(m.days)]));
  }
  const passed = sky.locator(".md-ev-passed-item");
  await expect(passed).toHaveCount(3);
  await expect(sky.locator(".md-ev-passed-title")).toHaveText(ui(locale, "knowledge.ev-passed-title"));
  for (const [index, m] of METEORS.slice(4).entries()) {
    await expect(passed.nth(index)).toContainText(m.md);
    await expect(passed.nth(index)).toContainText(body(locale, m.name));
  }

  await expect(panel.locator(".md-ev-meteor-cols span")).toHaveText([
    "#",
    ui(locale, "knowledge.ev-col-shower"),
    ui(locale, "knowledge.ev-col-peak"),
    uiF(locale, "knowledge.ev-col-zhr", ["150"]),
  ]);

  const rows = panel.locator(".md-ev-meteor");
  await expect(rows).toHaveCount(7);
  const max = 150;
  for (const [index, m] of METEORS.entries()) {
    const row = rows.nth(index);
    const name = body(locale, m.name);
    await expect(row).toHaveAttribute("data-state", m.passed ? "passed" : "upcoming");
    await expect(row).toHaveAttribute("data-active", m.active ? "1" : "0");
    await expect(row.locator(".md-ev-meteor-no")).toHaveText(pad2(index + 1));
    await expect(row.locator("h3")).toHaveText(name);
    if (m.active) {
      await expect(row.locator(".md-ev-meteor-active")).toHaveText(ui(locale, "knowledge.active-now"));
    } else {
      await expect(row.locator(".md-ev-meteor-active")).toHaveCount(0);
    }
    const peakAria = m.passed
      ? uiF(locale, "knowledge.peak-passed", [m.md])
      : uiF(locale, "knowledge.peak-in-days", [m.md, String(m.days)]);
    await expect(row.locator(".md-ev-meteor-peak")).toHaveAttribute("aria-label", peakAria);
    await expect(row.locator(".md-ev-meteor-peak .sr-only")).toHaveText(peakAria);
    await expect(row.locator(".md-ev-meteor-peak b")).toHaveText(m.md);
    await expect(row.locator(".md-ev-meteor-peak > span:not(.sr-only)")).toHaveText(
      m.passed
        ? ui(locale, "knowledge.ev-peak-passed")
        : uiCount(locale, "exam.in-days", m.days, [String(m.days)]),
    );
    await expect(row.locator(".md-ev-meteor-zhr-head")).toContainText(
      uiF(locale, "knowledge.zhr-value", [String(m.zhr)]),
    );
    const width = ((m.zhr / max) * 100).toFixed(2);
    await expect(row.locator(".md-ev-meteor-zhr-bar i")).toHaveAttribute("style", `width:${width}%`);
  }
  // 英文界面：Geminids 的译名与 IMO 英文名相同，不重复显示英文名。
  const firstEn = rows.nth(0).locator(".md-ev-meteor-en");
  if (locale === "en") {
    await expect(firstEn).toHaveCount(0);
  } else {
    await expect(firstEn).toHaveText("Geminids");
  }
  await expect(panel.locator(".md-ev-meteor-foot .md-panel-foot")).toHaveText([
    ui(locale, "knowledge.peak-dates-are-accurate-only"),
    uiF(locale, "knowledge.ev-meteor-foot-window", ["30", "150"]),
  ]);
}

async function expectFollow(page: Page, locale: Locale) {
  const panel = page.locator("#md-ev-follow");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(ui(locale, "knowledge.ev-follow-title"));
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "learning.exam-schedule-count-next", 6, ["6"]),
  );
  await expect(panel.locator(".md-ev-follow-intro")).toHaveText(
    uiF(locale, "knowledge.ev-follow-intro", ["6"]),
  );
  const cards = panel.locator(".md-ev-follow");
  await expect(cards).toHaveCount(6);
  for (const [index, item] of FOLLOW.entries()) {
    const card = cards.nth(index);
    const name = body(locale, item.name);
    await expect(card).toHaveAttribute("href", item.href);
    await expect(card).toHaveAttribute("aria-label", uiF(locale, "knowledge.ev-follow-aria", [name]));
    await expect(card.locator(".md-ev-follow-no")).toHaveText(pad2(index + 1));
    await expect(card.locator(".md-ev-follow-name")).toHaveText(name);
    await expect(card.locator(".md-ev-follow-desc")).toHaveText(body(locale, item.desc));
  }
}

async function expectAbsence(page: Page) {
  const report = await page.evaluate(() => {
    const root = document.querySelector(".md-ev-page")!;
    const text = root.textContent ?? "";
    return {
      text,
      s9: document.querySelectorAll('[class*="s9-"]').length,
      controls: root.querySelectorAll("input, select, textarea, form").length,
      headings: {
        h1: root.querySelectorAll("h1").length,
        h2: root.querySelectorAll("h2").length,
        h3: root.querySelectorAll("h3").length,
        h4: root.querySelectorAll("h4").length,
      },
    };
  });
  for (const phrase of DESIGN_PHRASES) {
    expect(report.text, `页面不应包含设计期说明「${phrase}」`).not.toContain(phrase);
  }
  expect(report.s9, "页面不应出现 s9- 类名").toBe(0);
  expect(report.controls, "页面不应渲染输入控件").toBe(0);
  expect(report.headings).toEqual({ h1: 1, h2: 4, h3: 17, h4: 0 });
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectReadPathAndActions(page, locale);
  await expectGate(page, locale);
  await expectRail(page, locale);
  await expectLedger(page, locale);
  await expectMeteor(page, locale);
  await expectFollow(page, locale);
  await expectAbsence(page);
}

test("现代风活动日历：页头、下一场闸门与四块面板（快照 2026-12-12）", async ({ page }) => {
  await openEvents(page);
  await revealPanels(page);
  await expectCopy(page, "zh");
});

test("现代风活动日历：下一场活动当天写「就是今天」，次日滚到下一场", async ({ page }) => {
  await openEvents(page, { time: ON_NEXT_DAY });
  const gate = page.locator(".md-ev-gate");
  await expect(gate.locator(".md-ev-gate-dday")).toHaveText("D-0");
  await expect(gate).toHaveAttribute(
    "aria-label",
    "下一场活动：2027 年 1 月 25 日，冬季野外设台日，就是今天",
  );
  await expect(gate.locator(".md-ev-gate-note")).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.clock.setFixedTime(AFTER_NEXT);
  await page.reload();
  await expect(page.locator(".md-ev-page")).toBeVisible();
  const gateAfter = page.locator(".md-ev-gate");
  await expect(gateAfter.locator(".md-ev-gate-name")).toHaveText("POTA 支持公园日");
  await expect(gateAfter.locator(".md-ev-gate-dday")).toHaveText("D-82");
  await expect(gateAfter.locator(".md-ev-gate-year")).toHaveText("2027 年 4 月");
  await expect(gateAfter.locator(".md-ev-gate-date b")).toHaveText(["04", "18"]);
  await expect(gateAfter).toHaveAttribute(
    "aria-label",
    "下一场活动：2027 年 4 月 18 日，POTA 支持公园日，82 天后",
  );
  await expect(page.locator("#md-ev-ledger .md-ev-entry")).toHaveCount(10, { timeout: 15_000 });
  await expect(page.locator("#md-ev-ledger .md-ev-entry[data-next='1'] h3")).toHaveText("POTA 支持公园日");
  // 跨年季度段必须保持日期顺序：Q2 2027 → Q3 2027 → Q4 2027 → Q1 2028，
  // 下一场（POTA）就是账本第一行，不能把 2028 年的冬季场次排到最前。
  const ledgerRows = page.locator("#md-ev-ledger .md-ev-entry");
  await expect(ledgerRows.first().locator("h3")).toHaveText("POTA 支持公园日");
  await expect(ledgerRows.first()).toHaveAttribute("data-next", "1");
  await expect(page.locator("#md-ev-ledger .md-ev-quarter-q")).toHaveText(["Q2", "Q3", "Q4", "Q1"]);
  await expect(ledgerRows.first().locator(".md-ev-date .sr-only")).toHaveText("2027 年 4 月 18 日");
  await expect(ledgerRows.last().locator(".md-ev-date .sr-only")).toHaveText("2028 年 1 月 25 日");
  // 1 月 25 日已过：本月没有下一届（下一届在 2028-01），轨道第一格写「无活动」；
  // 2027-04 这一格是下一场（POTA）。
  await expect(page.locator("#md-ev-rail .md-ev-month").nth(0)).toHaveAttribute(
    "aria-label",
    "2027 年 1 月：无活动；现在",
  );
  await expect(page.locator("#md-ev-rail .md-ev-month").nth(3)).toHaveAttribute(
    "aria-label",
    "2027 年 4 月：POTA 支持公园日",
  );
  await expect(page.locator("#md-ev-rail .md-ev-month[data-has='0']")).toHaveCount(6);
  await expect(page.locator(".md-ev-count")).toContainText("6 个月有活动");
  await expect(gateAfter.locator(".md-ev-gate-tick[data-next='1']")).toHaveCount(1);
  await expect(gateAfter.locator(".md-ev-gate-tick").nth(3)).toHaveAttribute("data-next", "1");
});

test("现代风活动日历：流星窗口为空时显示固定空句", async ({ page }) => {
  await openEvents(page, { time: new Date("2026-03-01T12:00:00Z") });
  await revealPanels(page);
  const panel = page.locator("#md-ev-meteor");
  await expect(panel.locator(".md-ev-meteor-empty")).toHaveText(
    uiF("zh", "knowledge.no-meteor-showers-in-window", ["30"]),
  );
  await expect(panel.locator(".md-ev-meteor")).toHaveCount(0);
  await expect(panel.locator(".md-ev-sky")).toHaveCount(0);
});

test("现代风活动日历：峰值当天写「峰值今天」", async ({ page }) => {
  await openEvents(page, { time: new Date("2026-12-14T03:00:00Z") });
  await revealPanels(page);
  const first = page.locator("#md-ev-meteor .md-ev-meteor").first();
  await expect(first.locator(".md-ev-meteor-peak")).toContainText("峰值今天（12/14）");
  await expect(first.locator(".md-ev-meteor-peak > span:not(.sr-only)")).toHaveText("峰值今天");
});

test("现代风活动日历：活动期峰值在 30 天窗口外时不落到标尺", async ({ page }) => {
  await openEvents(page, { time: new Date("2026-09-20T12:00:00Z") });
  await revealPanels(page);
  const sky = page.locator("#md-ev-meteor .md-ev-sky");
  await expect(sky.locator(".md-ev-sky-head")).toContainText("2026-09-20 → 2026-10-20");
  await expect(sky.locator(".md-ev-sky-dot")).toHaveCount(4);
  await expect(sky.locator(".md-ev-sky-legend [role='listitem']")).toHaveCount(4);
  await expect(sky.locator(".md-ev-sky-legend")).not.toContainText("南金牛座流星雨");
  const sta = page.locator("#md-ev-meteor .md-ev-meteor").filter({ hasText: "南金牛座流星雨" });
  await expect(sta).toHaveCount(1);
  await expect(sta.locator(".md-ev-meteor-peak")).toContainText("11/5");
  await expect(sta.locator(".md-ev-meteor-peak")).toContainText("46 天后");
  await expect(sky.locator(".md-ev-sky-dot[style='left:100.00%']")).toHaveCount(0);
});

test("现代风活动日历：加入提醒写入 countdowns 并给 1.8s 描边反馈", async ({ page }) => {
  await openEvents(page);
  const remind = page.locator("#md-ev-ledger .md-ev-entry").first().locator(".md-ev-act-remind");
  await expect(remind).toHaveAttribute("data-state", "idle");
  await remind.click();
  await expect(
    page.locator('[data-slot="toast-text"]').filter({ hasText: "已把「冬季野外设台日」加入倒计时提醒" }),
  ).toBeVisible();
  await expect(remind).toHaveAttribute("data-state", "done");
  const stored = await page.evaluate(() => localStorage.getItem("countdowns") ?? "");
  expect(stored).toContain("活动：冬季野外设台日");
  // 下一届开始日 UTC 零点（2027-01-25T00:00:00Z）。
  expect(stored).toContain(String(Date.UTC(2027, 0, 25)));
  await expect(remind).toHaveAttribute("data-state", "idle", { timeout: 6_000 });
});

test("现代风活动日历：英文界面加入提醒写入译名", async ({ page }) => {
  await openEvents(page, { locale: "en" });
  const remind = page.locator("#md-ev-ledger .md-ev-entry").first().locator(".md-ev-act-remind");
  await remind.click();
  const name = body("en", EVENTS[0].name);
  await expect(
    page.locator('[data-slot="toast-text"]').filter({
      hasText: uiF("en", "contest.added-to-countdown-reminders", [name]),
    }),
  ).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem("countdowns") ?? "");
  expect(stored).toContain(uiF("en", "knowledge.event", [name]));
  expect(stored).not.toContain("冬季野外设台日");
});

test("现代风活动日历：原地切换语言时页头、闸门、四块面板同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openEvents(page, { width: 390, height: 844 });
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

for (const locale of LOCALES) {
  test(`现代风活动日历：${locale} 译文与各档版式`, async ({ page }) => {
    await openEvents(page, { locale });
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
        const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const boxes = Array.from(
          document.querySelectorAll(
            ".md-ev-count, .md-readpath [role='listitem'], .md-ev-btn, .md-ev-gate, .md-ev-gate-date, .md-ev-gate-meta > span, .md-ev-rail-now, .md-ev-kindbar > span, .md-ev-month, .md-ev-chip, .md-ev-rail-legend > span, .md-ev-quarter-head, .md-ev-entry, .md-ev-entry-main, .md-ev-entry-actions, .md-ev-date, .md-ev-sky, .md-ev-sky-head, .md-ev-sky-legend > span, .md-ev-passed-item, .md-ev-meteor, .md-ev-follow, .md-panel-head, .md-panel-head-meta",
          ),
          (el) => {
            // 日期章（`28px` 等宽日号 `line-height: 1`）的字体度量会多出 2–4px 的
            // scrollable overflow，不是裁切；水平溢出仍按 1px 判，纵向放宽到 4px。
            const x = el.scrollWidth - el.clientWidth;
            const y = el.scrollHeight - el.clientHeight;
            return {
              cls: (el as HTMLElement).className,
              overflow: x > 1 || y > 4 ? Math.max(x, y) : 0,
            };
          },
        );
        const hanLeaves = Array.from(
          document.querySelectorAll(
            ".md-ev-scope, .md-readpath [role='listitem'], .md-ev-btn, .md-ev-count, .md-ev-gate-kicker, .md-ev-gate-dday, .md-ev-gate-year, .md-ev-gate-name, .md-ev-gate-kind, .md-ev-gate-meta > span, .md-ev-gate-foot span, .md-ev-gate-note, .md-ev-kindbar > span, .md-ev-rail-now, .md-ev-month-flag, .md-ev-month-count, .md-ev-chip, .md-ev-rail-legend > span, .md-ev-ledger-kicker, .md-ev-ledger-intro, .md-ev-quarter-q, .md-ev-quarter-range, .md-ev-quarter-count, .md-ev-date-flag, .md-ev-entry-title h3, .md-ev-kind, .md-ev-nextflag, .md-ev-entry-meta > span, .md-ev-entry-desc, .md-ev-act, .md-ev-ledger-foot .md-panel-foot, .md-ev-meteor-kicker, .md-ev-meteor-intro, .md-ev-sky-head span, .md-ev-sky-now, .md-ev-sky-legend > span, .md-ev-passed-title, .md-ev-passed-item, .md-ev-meteor-cols span, .md-ev-meteor-name h3, .md-ev-meteor-active, .md-ev-meteor-peak > span:not(.sr-only), .md-ev-meteor-foot .md-panel-foot, .md-ev-follow-intro, .md-ev-follow-name, .md-ev-follow-desc, .md-panel-head-title, .md-panel-head-meta",
          ),
        ).filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headW: rect(".md-page-head").width,
          sideW: rect(".md-ev-head-side").width,
          railCols: cols(".md-ev-rail"),
          entryCols: cols(".md-ev-entry"),
          meteorCols: cols(".md-ev-meteor"),
          meteorHead: cs(".md-ev-meteor-cols").display,
          followCols: cols(".md-ev-follow-grid"),
          skyLegendCols: cols(".md-ev-sky-legend"),
          metaPosition: cs(".md-ev-page .md-panel-head-meta").position,
          railBodyPad: cs(".md-ev-rail-panel .md-panel-body").paddingTop,
          ledgerBodyPad: cs(".md-ev-ledger-panel .md-panel-body").paddingTop,
          followBodyPad: cs(".md-ev-follow-panel .md-panel-body").paddingLeft,
          followIntroPad: cs(".md-ev-follow-intro").paddingLeft,
          hanCount: hanLeaves.length,
          minHan: hanLeaves.length
            ? Math.min(...hanLeaves.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.sideW, `${tag} 闸门 360px`).toBeCloseTo(360, 0);
      } else {
        expect(layout.sideW, `${tag} 闸门铺满整宽`).toBeCloseTo(layout.headW, 0);
      }
      expect(layout.railCols, `${tag} 年度轨道列数`).toBe(
        width >= 1024 ? 12 : width >= 900 ? 6 : width >= 480 ? 4 : 2,
      );
      expect(layout.entryCols, `${tag} 账本行三 / 两 / 一列`).toBe(
        width >= 900 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.meteorCols, `${tag} 流星行四 / 三 / 两列`).toBe(
        width >= 900 ? 4 : width >= 720 ? 3 : 2,
      );
      expect(layout.meteorHead, `${tag} 流星列头`).toBe(width >= 900 ? "grid" : "none");
      expect(layout.followCols, `${tag} 追踪入口列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.skyLegendCols, `${tag} 夜窗图例列数`).toBe(
        width >= 900 ? 4 : width >= 480 ? 2 : 1,
      );
      expect(layout.metaPosition, `${tag} 面板 meta 始终可见`).toBe("static");
      expect(layout.railBodyPad, `${tag} 轨道面板默认正文内距`).toBe("14px");
      expect(layout.ledgerBodyPad, `${tag} 账本面板贴边正文`).toBe("0px");
      expect(layout.followBodyPad, `${tag} 追踪面板默认正文内距`).toBe("14px");
      expect(layout.followIntroPad, `${tag} 追踪导语不再另加左右内距`).toBe("0px");
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风活动日历：首帧挂页头与 01，02–04 分批挂载且占位不高于实高", async ({ page }) => {
  await routeKnowledge(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.clock.setFixedTime(SNAPSHOT);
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
        ".md-ev-page .md-page-head",
        "#md-ev-rail .md-ev-month",
        "#md-ev-ledger .md-ev-entry",
        "#md-ev-meteor .md-ev-meteor",
        "#md-ev-follow .md-ev-follow",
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
              root.querySelectorAll<HTMLElement>(".md-ev-page > [aria-hidden='true']"),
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
        link.href = "/events";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03 与 04 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 年度轨道应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 活动账本不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[3], `${locale}：03 流星窗口不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 追踪入口不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-ev-ledger .md-ev-entry")).toHaveCount(10, { timeout: 10_000 });
    await waitCoreText(page, locale);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-ev-ledger", "#md-ev-meteor", "#md-ev-follow"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 2} 块挂载后不应低于占位`,
        ).toBeGreaterThanOrEqual(placeholder);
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
  test(`现代风活动日历：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await openEvents(page, { theme, locale, width, height: 1000 });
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

test("像素风活动日历：英文界面加入提醒写入译名", async ({ page }) => {
  await routeKnowledge(page);
  await page.clock.setFixedTime(SNAPSHOT);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("locale", "en");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/events");
  await expect(page.getByRole("heading", { name: "Event Calendar" })).toBeVisible();
  await expect(page.getByText(body("en", EVENTS[0].name)).first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: ui("en", "contest.add-reminder") }).first().click();
  const name = body("en", EVENTS[0].name);
  const stored = await page.evaluate(() => localStorage.getItem("countdowns") ?? "");
  expect(stored).toContain(uiF("en", "knowledge.event", [name]));
  expect(stored).not.toContain("冬季野外设台日");
});

test("像素风活动日历：保留旧版三张卡片", async ({ page }) => {
  await page.clock.setFixedTime(SNAPSHOT);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/events");
  await expect(page.getByRole("heading", { name: "活动日历" })).toBeVisible();
  await expect(page.locator(".md-ev-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("全年活动（按下一届开始时间排序）");
  expect(mainText).toContain("流星雨时刻表");
  expect(mainText).toContain("追踪 DX 远征与竞赛");
  expect(mainText).toContain("冬季野外设台日");
  expect(mainText).toContain("双子座流星雨");
  expect(await page.locator("main").locator("a[href='/dxpedition']").count()).toBeGreaterThan(0);
});
