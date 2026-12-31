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
 * 现代风通联竞赛（`/contest`，S9 竞赛发令台 CONTEST START DESK）。
 *
 * 覆盖：页头（眉标 / 后缀 / 副标题 / 范围说明 / 348px 赛历结构牌）→ 01 下一个竞赛 + 最近开赛日 →
 * 02 赛季轨道（12 个月份格）→ 03 发令表（10 行）→ 04 全年竞赛（Q1–Q4 四列）→ 05 参赛要点；
 * 快照时点（2026-01-05 08:00 UTC）下的双口径下一站与倒计时、12 月本月态与全量已开赛态；
 * 三语原地切换；三语 × 多档宽度零溢出与版式断言；Deferred 分批挂载与占位；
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

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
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

function uiCount(locale: Locale, key: string, count: number): string {
  return fill(entryText(locale, key, count), [String(count)]);
}

/** core 原文经界面词典反查译文（与 `core_text_tracked` 同口径）。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const key = ZH_REVERSE[zh];
  if (key === undefined) {
    if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少中文词条：${zh}`);
    return zh;
  }
  return ui(locale, key);
}

/** 与 core `contest_almanac::CONTESTS` 同序的 7 站竞赛。 */
const CONTESTS = [
  {
    name: "CQ WW",
    months: "11 月（SSB）/ 12 月（CW）",
    start: [11, 12],
    desc: "全球最大竞赛之一，交换 CQ 分区与序号。",
  },
  {
    name: "CQ WPX",
    months: "3 月（SSB）/ 5 月（CW）",
    start: [3, 5],
    desc: "按不同呼号前缀数量计分，交换序号。",
  },
  {
    name: "IARU HF 锦标赛",
    months: "7 月",
    start: [7],
    desc: "交换 ITU 分区号与参赛协会缩写。",
  },
  {
    name: "ARRL DX",
    months: "2 月（CW）/ 3 月（SSB）",
    start: [2, 3],
    desc: "仅与 DXCC 实体通联计分。",
  },
  {
    name: "ARRL 十米竞赛",
    months: "12 月",
    start: [12],
    desc: "仅限 10 米波段，交换州 / 省 / 序号。",
  },
  {
    name: "CQ WW RTTY",
    months: "9 月",
    start: [9],
    desc: "RTTY 模式的全球大赛，交换 CQ 分区与序号。",
  },
  {
    name: "ARRL Field Day",
    months: "6 月第四个周末",
    start: [6],
    desc: "野外应急设台 24 小时，北美最大型活动。",
  },
] as const;

const RAIL = ["CQ WW", "CQ WPX", "IARU", "ARRL DX", "10m", "RTTY", "FIELD DAY"] as const;

const TIPS = [
  { tag: "TEST", text: "竞赛中「TEST」表示比赛，呼叫用「CQ CONTEST」或「CQ TEST」。" },
  { tag: "UP 5", text: "「UP 5」表示在发射频率上方 5kHz 守听，回答前先听清对方守听频率。" },
  { tag: "CABRILLO", text: "参加竞赛应及时提交日志（常用 Cabrillo 格式），以便对方确认通联有效性。" },
  { tag: "EXCHANGE", text: "交换内容常见：信号报告 + 序号 / 分区 / 年龄等，须遵守竞赛规则。" },
  { tag: "B4 / WKD", text: "「B4」或「WKD」表示该台之前已通过，避免重复通联。" },
] as const;

const UPCOMING = [
  { name: "CQ WPX RTTY", month: 2, day: 14, desc: "RTTY 模式，交换序号" },
  { name: "ARRL DX CW", month: 2, day: 21, desc: "仅与 DXCC 实体通联" },
  { name: "CQ WPX SSB", month: 3, day: 28, desc: "按前缀数量计分" },
  { name: "CQ WPX CW", month: 5, day: 30, desc: "CW 模式，按前缀计分" },
  { name: "ARRL Field Day", month: 6, day: 27, desc: "野外应急设台 24 小时" },
  { name: "IARU HF", month: 7, day: 11, desc: "交换 ITU 分区" },
  { name: "CQ WW RTTY", month: 9, day: 26, desc: "RTTY 全球大赛" },
  { name: "CQ WW SSB", month: 10, day: 24, desc: "全球最大 SSB 竞赛" },
  { name: "CQ WW CW", month: 11, day: 28, desc: "全球最大 CW 竞赛" },
  { name: "ARRL 十米", month: 12, day: 12, desc: "仅限 10 米波段" },
] as const;

const MONTH_KEYS = [
  "knowledge.ct-month-1",
  "knowledge.ct-month-2",
  "knowledge.ct-month-3",
  "knowledge.ct-month-4",
  "knowledge.ct-month-5",
  "knowledge.ct-month-6",
  "contest.july",
  "knowledge.ct-month-8",
  "contest.september",
  "knowledge.ct-month-10",
  "knowledge.ct-month-11",
  "contest.december",
] as const;

const MONTH_ABBR = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

const STRUCT_KEYS = [
  "knowledge.ct-struct-contests",
  "knowledge.ct-struct-starts",
  "knowledge.ct-struct-months",
  "knowledge.bn-readout-tips",
] as const;

const STRUCT_NUMBERS = ["7", "10", "8", "5"] as const;

/** 设计板快照：2026-01-05 08:00 UTC（东八区 1 月 5 日 16:00 → 本机 1 月）。 */
const SNAPSHOT = new Date("2026-01-05T08:00:00Z");
/** 12 月态：本月 CQ WW，10 个开赛日全部已开赛。 */
const PAST = new Date("2026-12-30T12:00:00Z");

const pad2 = (n: number) => String(n).padStart(2, "0");

function monthsUntil(start: readonly number[], current: number): [number, number] {
  for (const m of start) if (m >= current) return [m - current, m];
  return [12 - current + start[0], start[0]];
}

function schedule(current: number) {
  return CONTESTS.map((contest, index) => {
    const [wait, month] = monthsUntil(contest.start, current);
    return { index, wait, month };
  })
    .sort((a, b) => a.wait - b.wait || a.month - b.month)
    .map((item, order) => ({ ...item, order }));
}

function countdown(year: number, month: number, day: number, now: number) {
  const left = Date.UTC(year, month - 1, day) - now;
  if (left <= 0) return { past: true, days: 0, hours: 0 };
  return {
    past: false,
    days: Math.floor(left / 86_400_000),
    hours: Math.floor((left % 86_400_000) / 3_600_000),
  };
}

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自",
  "静态快照",
  "STATIC",
  "SIG ·",
  "LOCAL MONTH",
  "路由外壳",
  "数据契约",
  "版式状态",
  "族级参考",
  "页尾",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-ct-",
  "取 CONTESTS",
  "CONTEST_TIPS",
];

/** Deferred 占位（`40rem` / `24rem` / `15rem`，root 16px 下的高度，见 performance.md §2）。 */
const PLACEHOLDERS = [640, 384, 240];

async function openContest(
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
  await page.goto("/contest");
  await expect(page.locator(".md-ct-page")).toBeVisible();
  await expect(page.locator("#md-ct-notes .md-ct-note")).toHaveCount(5, { timeout: 15_000 });
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealPanels(page: Page) {
  for (const selector of ["#md-ct-list", "#md-ct-roster", "#md-ct-notes"]) {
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
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.contesting") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.ct-kicker"));
  await expect(page.locator(".md-ct-title-en")).toHaveText(ui(locale, "knowledge.ct-title-en"));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.ct-subtitle"));
  await expect(page.locator(".md-ct-scope")).toHaveText(
    uiF(locale, "knowledge.ct-scope", ["7"]),
  );

  const structure = page.locator(".md-ct-struct");
  await expect(structure).toHaveAttribute("role", "group");
  await expect(structure).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.ct-struct-aria", [...STRUCT_NUMBERS]),
  );
  await expect(structure.locator(".md-ct-struct-head span")).toHaveText(
    ui(locale, "knowledge.ct-struct-title"),
  );
  await expect(structure.locator(".md-ct-struct-cell b")).toHaveText([...STRUCT_NUMBERS]);
  await expect(structure.locator(".md-ct-struct-cell span")).toHaveText(
    STRUCT_KEYS.map((key) => ui(locale, key)),
  );
}

async function expectNextPanel(page: Page, locale: Locale, time: Date, currentMonth: number) {
  const panel = page.locator("#md-ct-next");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ct-next-title"),
  );
  const hhmm = `${pad2(time.getUTCHours())}:${pad2(time.getUTCMinutes())}`;
  await expect(panel.locator(".md-ct-clock b")).toHaveText(hhmm);
  await expect(panel.locator(".md-ct-clock i")).toHaveText("UTC");

  const next = schedule(currentMonth)[0];
  const contest = CONTESTS[next.index];
  const nextName = body(locale, contest.name);
  await expect(panel.locator(".md-ct-next-kicker")).toHaveText(
    ui(locale, "knowledge.ct-next-kicker"),
  );
  await expect(panel.locator(".md-ct-next-name")).toHaveText(nextName);
  await expect(panel.locator(".md-ct-next-month")).toHaveText(`${pad2(next.month)} / 12`);
  await expect(panel.locator(".md-ct-next-copy")).toHaveText(
    next.wait === 0
      ? uiF(locale, "contest.this-month-with-name", [nextName, String(next.month)])
      : uiF(locale, "contest.next", [nextName, String(next.month)]),
  );
  await expect(panel.locator(".md-ct-next-wait")).toHaveText(
    next.wait === 0
      ? ui(locale, "contest.get-ready-and-remember")
      : uiCount(locale, "contest.held-in-about-months", next.wait),
  );
  await expect(panel.locator(".md-ct-next-desc")).toHaveText(body(locale, contest.desc));
  await expect(panel.locator(".md-ct-next-tags .md-badge")).toHaveText([
    uiF(locale, "knowledge.ct-tag-next-edition", [String(next.month)]),
    next.wait === 0
      ? ui(locale, "contest.this-month")
      : uiCount(locale, "contest.in-about-months", next.wait),
    uiF(locale, "knowledge.ct-tag-order", ["01", pad2(CONTESTS.length)]),
  ]);
  await expect(panel.locator(".md-ct-next-note")).toHaveText(ui(locale, "knowledge.ct-next-note"));
  await expect(panel.locator(".md-panel-foot")).toHaveText(ui(locale, "knowledge.ct-next-foot"));

  // 最近开赛日（UPCOMING 首条）
  const first = UPCOMING[0];
  const cd = countdown(2026, first.month, first.day, time.getTime());
  const gate = panel.locator(".md-ct-gate");
  await expect(gate.locator(".md-ct-gate-head span")).toHaveText([
    ui(locale, "knowledge.ct-gate-title"),
    cd.past
      ? ui(locale, "knowledge.ct-gate-past-tag")
      : uiF(locale, "knowledge.ct-gate-d-minus", [String(cd.days)]),
  ]);
  await expect(gate.locator(".md-ct-gate-name")).toHaveText(body(locale, first.name));
  await expect(gate.locator(".md-ct-gate-date")).toHaveText(
    uiF(locale, "contest.entry", [
      String(first.month),
      String(first.day),
      body(locale, first.desc),
    ]),
  );
  const gateAria = cd.past
    ? uiF(locale, "knowledge.ct-gate-aria-past", [
        String(first.month),
        String(first.day),
        body(locale, first.name),
      ])
    : uiF(locale, "knowledge.ct-gate-aria-future", [
        String(first.month),
        String(first.day),
        body(locale, first.name),
        String(cd.days),
        String(cd.hours),
      ]);
  await expect(gate.locator(".md-ct-gate-read .sr-only")).toHaveText(gateAria);
  const gateVis = gate.locator(".md-ct-gate-read-vis");
  if (cd.past) {
    await expect(gateVis.locator("b")).toHaveText(ui(locale, "contest.started"));
    await expect(gateVis.locator("b")).toHaveClass(/md-ct-gate-past/);
  } else {
    await expect(gateVis.locator("b")).toHaveText([pad2(cd.days), pad2(cd.hours)]);
    await expect(gateVis.locator("i")).toHaveText([
      ui(locale, "knowledge.ct-unit-days"),
      ui(locale, "knowledge.ct-unit-hours"),
    ]);
  }
  const track = gate.locator(".md-ct-gate-track span");
  await expect(track).toHaveCount(12);
  for (let m = 1; m <= 12; m++) {
    const cell = track.nth(m - 1);
    await expect(cell).toHaveAttribute("data-on", !cd.past && m === first.month ? "1" : "0");
    await expect(cell).toHaveAttribute("data-past", cd.past || m < first.month ? "1" : "0");
  }
  await expect(gate.locator(".md-ct-gate-note")).toHaveText(
    ui(locale, "knowledge.ct-gate-note"),
  );
}

async function expectRailPanel(page: Page, locale: Locale, currentMonth: number) {
  const panel = page.locator("#md-ct-rail");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ct-rail-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.ct-rail-meta", ["12", "8", "10"]),
  );
  await expect(panel.locator(".md-ct-rail")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.ct-rail-aria"),
  );
  const next = schedule(currentMonth)[0];
  const months = panel.locator(".md-ct-month");
  await expect(months).toHaveCount(12);
  for (let m = 1; m <= 12; m++) {
    const cell = months.nth(m - 1);
    const isCurrent = m === currentMonth;
    const isNext = m === next.month;
    await expect(cell).toHaveAttribute("data-current", isCurrent ? "1" : "0");
    await expect(cell).toHaveAttribute("data-next", isNext ? "1" : "0");
    await expect(cell.locator(".md-ct-month-no")).toHaveText(pad2(m));
    await expect(cell.locator(".md-ct-month-name")).toHaveText(ui(locale, MONTH_KEYS[m - 1]));

    const flags = [
      ...(isCurrent ? [ui(locale, "contest.this-month")] : []),
      ...(isNext ? [ui(locale, "knowledge.ct-next-flag")] : []),
    ];
    if (flags.length) await expect(cell.locator(".md-ct-month-flag")).toHaveText(flags);

    const items = CONTESTS.map((c, i) => ({ c, i })).filter(({ c }) => c.start.includes(m));
    if (items.length === 0) {
      await expect(cell.locator(".md-ct-month-empty")).toHaveText("—");
    } else {
      const chips = cell.locator(".md-ct-rail-chip");
      await expect(chips).toHaveText(items.map(({ i }) => RAIL[i]));
      for (const [k, { c }] of items.entries()) {
        const on = isNext && c.name === CONTESTS[next.index].name;
        await expect(chips.nth(k)).toHaveAttribute("data-next", on ? "1" : "0");
      }
    }

    const sep = ui(locale, "knowledge.qcode-alias-sep");
    const names = items.map(({ c }) => body(locale, c.name)).join(sep);
    const suffix = [
      ...(isCurrent ? [ui(locale, "knowledge.ct-month-current-suffix")] : []),
      ...(isNext ? [ui(locale, "knowledge.ct-month-next-suffix")] : []),
    ].join("");
    await expect(cell).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.ct-month-aria", [
        String(m),
        suffix,
        names || ui(locale, "knowledge.ct-month-no-events"),
      ]),
    );
  }

  await expect(panel.locator(".md-ct-rail-legend > span").first()).toContainText(
    ui(locale, "knowledge.ct-legend-event"),
  );
  await expect(panel.locator(".md-ct-rail-legend > span").nth(1)).toContainText(
    ui(locale, "contest.this-month"),
  );
  await expect(panel.locator(".md-ct-rail-legend > span").nth(2)).toContainText(
    ui(locale, "knowledge.ct-next-flag"),
  );
  await expect(panel.locator(".md-ct-rail-legend-note")).toHaveText(
    uiCount(locale, "knowledge.ct-rail-legend-note", 4),
  );
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.ct-rail-foot"),
  );
}

async function expectStartList(page: Page, locale: Locale, time: Date) {
  const panel = page.locator("#md-ct-list");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ct-list-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.ct-list-meta", ["10"]),
  );
  await expect(panel.locator(".md-ct-list-head span")).toHaveText([
    "#",
    ui(locale, "knowledge.ct-col-date"),
    ui(locale, "knowledge.ct-col-event"),
    ui(locale, "knowledge.ct-col-read"),
    "",
  ]);

  const rows = panel.locator(".md-ct-start");
  await expect(rows).toHaveCount(10);
  for (const [i, entry] of UPCOMING.entries()) {
    const row = rows.nth(i);
    const cd = countdown(2026, entry.month, entry.day, time.getTime());
    const isFirst = i === 0 && !cd.past;
    const name = body(locale, entry.name);
    await expect(row, `第 ${i + 1} 行`).toHaveAttribute("data-first", isFirst ? "1" : "0");
    await expect(row).toHaveAttribute("data-past", cd.past ? "1" : "0");
    await expect(row.locator(".md-ct-start-no")).toHaveText(pad2(i + 1));
    await expect(row.locator(".md-ct-start-date b")).toHaveText([
      pad2(entry.month),
      pad2(entry.day),
    ]);
    await expect(row.locator(".md-ct-start-date em")).toHaveText(MONTH_ABBR[entry.month - 1]);
    await expect(row.locator(".md-ct-start-flag")).toHaveCount(isFirst ? 1 : 0);
    if (isFirst) {
      await expect(row.locator(".md-ct-start-flag")).toHaveText(
        ui(locale, "knowledge.ct-first-flag-short"),
      );
    }
    await expect(row.locator(".md-ct-start-name")).toHaveText(name);
    await expect(row.locator(".md-ct-start-desc")).toHaveText(body(locale, entry.desc));

    const aria = cd.past
      ? uiF(locale, "knowledge.ct-row-aria-past", [name])
      : uiF(locale, "knowledge.ct-row-aria-future", [
          name,
          String(cd.days),
          String(cd.hours),
        ]);
    await expect(row.locator(".md-ct-start-read .sr-only")).toHaveText(aria);
    const vis = row.locator(".md-ct-start-read-vis");
    if (cd.past) {
      await expect(vis.locator("b")).toHaveText(ui(locale, "contest.started"));
    } else {
      await expect(vis.locator("b")).toHaveText([pad2(cd.days), pad2(cd.hours)]);
      await expect(vis.locator("i")).toHaveText([
        ui(locale, "knowledge.ct-unit-days"),
        ui(locale, "knowledge.ct-unit-hours"),
      ]);
    }
    await expect(row.locator(".md-ct-start-mark")).toHaveText(
      isFirst ? ui(locale, "knowledge.ct-first-flag") : "",
    );
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "contest.dates-are-estimated-from"),
  );
}

async function expectRosterPanel(page: Page, locale: Locale, currentMonth: number) {
  const panel = page.locator("#md-ct-roster");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ct-roster-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "knowledge.ct-roster-meta", ["7"]),
  );
  const scheduled = schedule(currentMonth);
  const quarters = panel.locator(".md-ct-quarter");
  await expect(quarters).toHaveCount(4);
  for (let q = 0; q < 4; q++) {
    const items = scheduled.filter((item) => Math.floor((item.month - 1) / 3) === q);
    const col = quarters.nth(q);
    await expect(col.locator(".md-ct-quarter-q")).toHaveText(`Q${q + 1}`);
    await expect(col.locator(".md-ct-quarter-months")).toHaveText(
      uiF(locale, "knowledge.ct-quarter-months", [String(q * 3 + 1), String(q * 3 + 3)]),
    );
    await expect(col.locator(".md-ct-quarter-count")).toHaveText(
      uiCount(locale, "knowledge.ct-quarter-count", items.length),
    );
    await expect(col.locator(".md-ct-card")).toHaveCount(items.length);
  }

  const ordered = [0, 1, 2, 3].flatMap((q) =>
    scheduled.filter((item) => Math.floor((item.month - 1) / 3) === q),
  );
  const cards = panel.locator(".md-ct-card");
  await expect(cards).toHaveCount(CONTESTS.length);
  for (const [position, item] of ordered.entries()) {
    const contest = CONTESTS[item.index];
    const card = cards.nth(position);
    const isNext = item.order === 0;
    await expect(card).toHaveAttribute("data-next", isNext ? "1" : "0");
    await expect(card.locator(".md-ct-card-no")).toHaveText(pad2(item.order + 1));
    await expect(card.locator(".md-ct-card-month")).toHaveText(
      uiF(locale, "knowledge.ct-card-month", [String(item.month)]),
    );
    await expect(card.locator(".md-ct-card-wait")).toHaveText(
      item.wait === 0
        ? ui(locale, "contest.this-month")
        : uiCount(locale, "contest.in-about-months", item.wait),
    );
    await expect(card.locator(".md-ct-card-name")).toHaveText(body(locale, contest.name));
    await expect(card.locator(".md-ct-card-months")).toHaveText(body(locale, contest.months));
    await expect(card.locator(".md-ct-card-desc")).toHaveText(body(locale, contest.desc));

    const bars = card.locator(".md-ct-card-starts i");
    await expect(bars).toHaveCount(12);
    for (let m = 1; m <= 12; m++) {
      const on = contest.start.includes(m);
      const nextOn = isNext && on && m === item.month;
      await expect(bars.nth(m - 1)).toHaveAttribute("data-on", on ? "1" : "0");
      await expect(bars.nth(m - 1)).toHaveAttribute("data-next", nextOn ? "1" : "0");
    }
    await expect(card.locator(".md-ct-card-start-months")).toHaveText(
      contest.start
        .map((m) => uiF(locale, "knowledge.ct-card-month", [String(m)]))
        .join(" / "),
    );
    await expect(card.locator(".md-ct-card-flag")).toHaveCount(isNext ? 1 : 0);
    if (isNext) {
      await expect(card.locator(".md-ct-card-flag")).toHaveText(
        ui(locale, "knowledge.ct-next-flag"),
      );
    }
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.ct-roster-foot"),
  );
}

async function expectNotesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-ct-notes");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.ct-notes-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiCount(locale, "exam.formula-item-count", TIPS.length),
  );
  const notes = panel.locator(".md-ct-note");
  await expect(notes).toHaveCount(TIPS.length);
  for (const [i, tip] of TIPS.entries()) {
    const row = notes.nth(i);
    await expect(row.locator(".md-ct-note-no")).toHaveText(pad2(i + 1));
    await expect(row.locator(".md-ct-note-tag")).toHaveText(tip.tag);
    await expect(row.locator("p")).toHaveText(body(locale, tip.text));
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.ct-notes-foot"),
  );
}

async function expectCopy(page: Page, locale: Locale, currentMonth: number, time: Date) {
  await expectHead(page, locale);
  await expectNextPanel(page, locale, time, currentMonth);
  await expectRailPanel(page, locale, currentMonth);
  await expectStartList(page, locale, time);
  await expectRosterPanel(page, locale, currentMonth);
  await expectNotesPanel(page, locale);

  const text = await page.locator(".md-ct-page").innerText();
  for (const phrase of LEAK_PHRASES) {
    expect(text, `设计期说明「${phrase}」不应出现在产品页`).not.toContain(phrase);
  }
}

test("现代风通联竞赛：页头赛历结构、五块面板与快照读数", async ({ page }) => {
  await openContest(page);
  await revealPanels(page);
  await expectCopy(page, "zh", 1, SNAPSHOT);
});

test("现代风通联竞赛：12 月本月态与 10 个开赛日全部已开赛", async ({ page }) => {
  await openContest(page, { time: PAST });
  await revealPanels(page);
  await expectCopy(page, "zh", 12, PAST);

  // 本月态：下一站是 CQ WW（12 月），等待文案改为及时提交 Cabrillo 日志。
  const next = page.locator("#md-ct-next");
  await expect(next.locator(".md-ct-next-name")).toHaveText("CQ WW");
  await expect(next.locator(".md-ct-next-month")).toHaveText("12 / 12");
  await expect(next.locator(".md-ct-next-copy")).toHaveText("本月：CQ WW（12 月）");
  await expect(next.locator(".md-ct-next-wait")).toHaveText("准备参赛，记得及时提交 Cabrillo 日志。");
  await expect(next.locator(".md-ct-next-tags .md-badge").nth(1)).toHaveText("本月");
  await expect(page.locator(".md-ct-start[data-past='1']")).toHaveCount(10);
  await expect(page.locator(".md-ct-start[data-first='1']")).toHaveCount(0);
  await expect(page.locator(".md-ct-start .md-ct-start-flag")).toHaveCount(0);
  await expect(page.locator(".md-ct-month[data-current='1']")).toHaveCount(1);
  await expect(page.locator(".md-ct-month[data-current='1']")).toHaveAttribute(
    "data-next",
    "1",
  );
  await expect(page.locator(".md-ct-card[data-next='1']")).toHaveCount(1);
  await expect(page.locator(".md-ct-card[data-next='1'] .md-ct-card-name")).toHaveText(
    "CQ WW",
  );
});

test("现代风通联竞赛：原地切换语言时页头、面板与读数同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openContest(page, { width: 390, height: 844 });
  await revealPanels(page);
  await expectCopy(page, "zh", 1, SNAPSHOT);
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(page, locale, 1, SNAPSHOT);
  }
});

for (const locale of LOCALES) {
  test(`现代风通联竞赛：${locale} 译文与各档版式`, async ({ page }) => {
    await openContest(page, { locale });
    await revealPanels(page);
    await expectCopy(page, locale, 1, SNAPSHOT);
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
            ".md-ct-struct-cell, .md-ct-next-main, .md-ct-gate, .md-ct-month, .md-ct-rail-chip, .md-ct-start, .md-ct-start-main, .md-ct-quarter, .md-ct-card, .md-ct-note, .md-panel-head",
          ),
          (el) => ({
            cls: (el as HTMLElement).className,
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        const hanLeaves = Array.from(
          document.querySelectorAll(
            ".md-ct-scope, .md-ct-struct-head span, .md-ct-struct-cell span, .md-ct-next-kicker, .md-ct-next-copy, .md-ct-next-wait, .md-ct-next-desc, .md-ct-next-note, .md-ct-next-tags .md-badge, .md-ct-gate-head span, .md-ct-gate-date, .md-ct-gate-read i, .md-ct-gate-note, .md-ct-month-name, .md-ct-month-flag, .md-ct-rail-legend > span, .md-ct-list-head span, .md-ct-start-desc, .md-ct-start-flag, .md-ct-start-read i, .md-ct-start-mark, .md-ct-quarter-months, .md-ct-quarter-count, .md-ct-card-month, .md-ct-card-wait, .md-ct-card-months, .md-ct-card-desc, .md-ct-card-start-months, .md-ct-card-flag, .md-ct-note p, .md-panel-head-title, .md-panel-head-meta, .md-panel-foot",
          ),
        ).filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headW: rect(".md-page-head").width,
          sideW: rect(".md-ct-head-side").width,
          nextCols: cols(".md-ct-next-body"),
          railCols: cols(".md-ct-rail"),
          listHeadDisplay: cs(".md-ct-list-head").display,
          startCols: cols(".md-ct-start"),
          quartersCols: cols(".md-ct-quarters"),
          notesCols: cols(".md-ct-note-list"),
          metaBasis: cs(".md-ct-page .md-panel-head-meta").flexBasis,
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
        expect(layout.sideW, `${tag} 结构牌 348px`).toBeCloseTo(348, 0);
      } else {
        expect(layout.sideW, `${tag} 结构牌铺满整宽`).toBeCloseTo(layout.headW, 0);
      }
      expect(layout.nextCols, `${tag} 01 双栏`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.railCols, `${tag} 年份轨道列数`).toBe(
        width >= 1024 ? 12 : width >= 720 ? 6 : 3,
      );
      expect(layout.listHeadDisplay, `${tag} 发令表表头`).toBe(
        width >= 720 ? "grid" : "none",
      );
      expect(layout.startCols, `${tag} 发令表列数`).toBe(width >= 720 ? 5 : 3);
      expect(layout.quartersCols, `${tag} 季度列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 2 : 1,
      );
      expect(layout.notesCols, `${tag} 要点列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.metaBasis, `${tag} 面板 meta 折行`).toBe(width < 720 ? "100%" : "auto");
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
        expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风通联竞赛：首帧挂页头与 01 / 02，03–05 分批挂载且占位不高于实高", async ({
  page,
}) => {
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
        ".md-ct-page .md-page-head",
        "#md-ct-next .md-ct-next-body",
        "#md-ct-rail .md-ct-month",
        "#md-ct-list .md-ct-start",
        "#md-ct-roster .md-ct-card",
        "#md-ct-notes .md-ct-note",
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
              root.querySelectorAll<HTMLElement>(".md-ct-page > [aria-hidden='true']"),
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
        link.href = "/contest";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02、03、04 与 05 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 下一个竞赛应与页头同帧`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 赛季轨道应与页头同帧`).toBe(batches[0]);
    expect(batches[3], `${locale}：03 发令表不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[4], `${locale}：04 全年竞赛不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(batches[5], `${locale}：05 参赛要点不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual(PLACEHOLDERS);
    await expect(page.locator("#md-ct-notes .md-ct-note")).toHaveCount(5, { timeout: 10_000 });
    for (const width of [1440, 1024, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const heights = await page.evaluate(() =>
        ["#md-ct-list", "#md-ct-roster", "#md-ct-notes"].map((sel) =>
          Math.round(document.querySelector(sel)!.getBoundingClientRect().height),
        ),
      );
      expect(heights, `${locale} @ ${width} 三块面板`).toHaveLength(3);
      for (const [index, placeholder] of PLACEHOLDERS.entries()) {
        expect(
          heights[index],
          `${locale} @ ${width} 第 ${index + 3} 块挂载后不应低于占位`,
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
] as const) {
  test(`现代风通联竞赛：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await openContest(page, { theme, locale, width, height: 1000 });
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

test("像素风通联竞赛：保留旧版四张卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/contest");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.contesting") }),
  ).toBeVisible();
  await expect(page.locator(".md-ct-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain(ui("zh", "contest.next-contest"));
  expect(mainText).toContain(ui("zh", "contest.upcoming-contest-countdown-utc"));
  expect(mainText).toContain(ui("zh", "contest.full-year-contest-calendar"));
  expect(mainText).toContain(ui("zh", "contest.contest-tips-heading"));
  expect(mainText).toContain("全球最大竞赛之一，交换 CQ 分区与序号。");
  expect(mainText).toContain("「B4」或「WKD」表示该台之前已通过，避免重复通联。");
});
