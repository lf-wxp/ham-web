import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风国际信标网络（`/beacons`，S9 信标轮转台 BEACON CAROUSEL）。
 *
 * 覆盖：页头轮询结构（18 / 5 / 10 / 4 与 `18 × 10 秒 = 180 秒一轮`）/ 01 当前时隙
 * （18 刻度轮转盘、`02 / 18`、剩余秒数、当前台呼号 / 位置 / 洲 / 时隙 / 10 格进度、
 * 本机 UTC 时钟按秒刷新与跨时隙切换）/ 02 轮询表（18 台、列优先、当前行 `aria-current`
 * 与「现在」徽标）/ 03 波段尺（5 频点保留 3 位小数）/ 04 信号格式（4 级 −10 dB 阶梯
 * 与末划判读）/ 05 三步收听 / 06 精度说明；三语 × 多档宽度版式与不溢出 / 深浅色 axe
 * 扫描；像素风保留旧版，只做冒烟。
 */

type Locale = "zh" | "en" | "es";

const BEACONS: [string, string, string][] = [
  ["4U1UN", "联合国 · 美国纽约", "北美洲"],
  ["VE8AT", "加拿大", "北美洲"],
  ["W6WX", "美国", "北美洲"],
  ["KH6WO", "夏威夷", "太平洋"],
  ["ZL6B", "新西兰", "大洋洲"],
  ["VK6RBP", "澳大利亚", "大洋洲"],
  ["JA2IGY", "日本", "亚洲"],
  ["RR9O", "俄罗斯 · 亚洲", "亚洲"],
  ["VR2B", "香港", "亚洲"],
  ["4S7B", "斯里兰卡", "亚洲"],
  ["ZS6DN", "南非", "非洲"],
  ["5Z4B", "肯尼亚", "非洲"],
  ["4X6TU", "以色列", "亚洲"],
  ["OH2B", "芬兰", "欧洲"],
  ["CS3B", "马德拉", "欧洲"],
  ["LU4AA", "阿根廷", "南美洲"],
  ["OA4B", "秘鲁", "南美洲"],
  ["YV5B", "委内瑞拉", "南美洲"],
];

const BANDS: [string, string][] = [
  ["20m", "14.100"],
  ["17m", "18.110"],
  ["15m", "21.150"],
  ["12m", "24.930"],
  ["10m", "28.200"],
];

const DASHES: [string, string][] = [
  ["第 1 划", "100"],
  ["第 2 划", "10"],
  ["第 3 划", "1"],
  ["第 4 划", "0.1"],
];

const HOW_TAGS = ["调谐", "判读", "时机"];
const HOW_TEXT_KEYS = [
  "knowledge.tune-the-radio-to",
  "knowledge.hearing-a-beacon-means",
  "knowledge.best-around-dusk-dawn",
];

const SNAPSHOT = new Date(Date.UTC(2026, 11, 22, 6, 24, 13));

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "../..", path), "utf8"));
}

const I18N: Record<Locale, Record<string, string>> = {
  zh: readJson("data/i18n/zh/knowledge.json") as Record<string, string>,
  en: readJson("data/i18n/en/knowledge.json") as Record<string, string>,
  es: readJson("data/i18n/es/knowledge.json") as Record<string, string>,
};
const I18N_EXAM = {
  zh: readJson("data/i18n/zh/exam.json") as Record<string, unknown>,
  en: readJson("data/i18n/en/exam.json") as Record<string, unknown>,
  es: readJson("data/i18n/es/exam.json") as Record<string, unknown>,
};
const I18N_RADIO = {
  zh: readJson("data/i18n/zh/radio.json") as Record<string, string>,
  en: readJson("data/i18n/en/radio.json") as Record<string, string>,
  es: readJson("data/i18n/es/radio.json") as Record<string, string>,
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/beacons.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/beacons.json") as Record<string, string>,
};

function fill(template: string, args: string[]): string {
  let i = 0;
  return template.replace(/\{\}/g, () => args[i++] ?? "{}");
}

function pluralText(entry: unknown, count: number): string {
  if (typeof entry === "string") return entry;
  return (entry as Record<string, string>)[count === 1 ? "one" : "other"] ?? "";
}

function itemCount(locale: Locale, count: number): string {
  const entry = I18N_EXAM[locale]["exam.formula-item-count"];
  return fill(pluralText(entry, count), [String(count)]);
}

function copy(locale: Locale) {
  const d = I18N[locale];
  return {
    title: d["knowledge.international-beacon-network"],
    subtitle: d["knowledge.ncdxf-iaru-18-beacons"],
    kicker: d["knowledge.bc-kicker"],
    suffix: d["knowledge.bc-title-en"],
    scope: d["knowledge.bc-scope"],
    structTitle: d["knowledge.bc-struct-title"],
    structClock: d["knowledge.bc-struct-clock"],
    stats: [
      d["knowledge.bc-stat-beacons"],
      d["knowledge.bc-stat-bands"],
      d["knowledge.bc-stat-slot"],
      d["knowledge.bc-stat-dashes"],
    ],
    structNote: fill(d["knowledge.bc-struct-note"], ["18", "10", "180"]),
    liveTitle: d["knowledge.bc-live-title"],
    liveEn: d["knowledge.bc-live-en"],
    nowKicker: d["knowledge.bc-now-kicker"],
    now: I18N_RADIO[locale]["radio.now"],
    slotOf: (index: number) =>
      fill(d["knowledge.bc-now-slot"], [String(index + 1).padStart(2, "0"), "18"]),
    dialLeft: (left: string) =>
      fill(pluralText(d["knowledge.bc-dial-left"], Number(left)), [left]),
    dialFoot: fill(d["knowledge.bc-dial-foot"], ["180", "18"]),
    slotProgress: (into: string) => fill(d["knowledge.bc-slot-progress"], [into, "10"]),
    slotBarAria: (into: string) => fill(d["knowledge.bc-slot-bar-aria"], [into, "10"]),
    remaining: (left: string) => fill(d["knowledge.about-s-left-for"], [left]),
    rotTitle: d["knowledge.bc-rot-title"],
    rotMeta: fill(d["knowledge.bc-rot-meta"], ["18", "10"]),
    rotFoot: fill(d["knowledge.bc-rot-foot"], ["18", "10"]),
    bandsTitle: d["knowledge.bc-bands-title"],
    bandsMeta: fill(d["knowledge.bc-bands-meta"], ["5", "20m", "10m"]),
    bandsFoot: d["knowledge.bc-bands-foot"],
    sigTitle: d["knowledge.bc-sig-title"],
    sigMeta: fill(d["knowledge.bc-sig-meta"], ["10", "4"]),
    sigLede: d["knowledge.each-station-transmits-for"],
    sigBarNote: d["knowledge.bc-sig-bar-note"],
    lastKicker: d["knowledge.bc-last-kicker"],
    lastBody: d["knowledge.the-last-dash-you"],
    howTitle: d["knowledge.bc-how-title"],
    howMeta: itemCount(locale, 3),
    howTexts: HOW_TEXT_KEYS.map((key) => d[key]),
    accEl: d["knowledge.bc-acc-el"],
    accTitle: d["knowledge.bc-acc-title"],
    accText: d["knowledge.time-slots-are-estimated"],
  };
}

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data = KNOWLEDGE_I18N[locale];
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

async function openBeacons(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light"; time?: Date } = {},
) {
  const { locale = "zh", theme = "dark", time = SNAPSHOT } = opts;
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
  await page.goto("/beacons");
  await expect(page.locator(".md-bc-page")).toBeVisible();
  for (const selector of [
    "#md-bc-live-title",
    "#md-bc-rot-title",
    "#md-bc-bands-title",
    "#md-bc-sig-title",
    "#md-bc-how-title",
    "#md-bc-acc-title",
  ]) {
    await expect(page.locator(selector)).toBeAttached();
  }
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-bc-now-loc").evaluate((el) => el.textContent || ""), {
        message: `${locale} 位置译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

const SECTIONS = [
  ".md-bc-live",
  ".md-bc-rot",
  ".md-bc-bands",
  ".md-bc-sig",
  ".md-bc-how",
  ".md-bc-acc",
];

async function revealAll(page: Page) {
  for (const selector of SECTIONS) {
    const panel = page.locator(selector);
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(panel).toBeInViewport();
    await settleReveal(page);
    await expect(panel).toHaveCSS("opacity", "1");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

// 只比较行内布局；当前台位置换行可能使整个轮询表上下移动。
async function rosterLayout(page: Page) {
  return page.locator(".md-bc-item").evaluateAll((rows) =>
    rows.map((row) => ({
      height: row.getBoundingClientRect().height,
      columns: getComputedStyle(row).gridTemplateColumns,
    })),
  );
}

test("现代风国际信标网络：页头结构、01 当前时隙与 02–06 六块内容", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBeacons(page);
  const zh = copy("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(zh.kicker);
  await expect(page.locator(".md-bc-title-en")).toHaveText(zh.suffix);
  await expect(page.locator(".md-bc-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-lede")).toHaveText(zh.subtitle);
  const scope = page.locator(".md-bc-scope");
  await expect(scope).toHaveText(zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "原文", "派生", "静态"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计板签名徽标不进产品页；标题行也不放计数行（计数在右栏结构面板），badge 里只有等宽后缀。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);
  await expect(page.locator(".md-page-head-badge > *")).toHaveCount(1);
  await expect(page.locator(".md-page-head-badge > *")).toHaveClass("md-bc-title-en");

  // 页头轮询结构：340px 右栏，2×2 四读数与一轮时长。
  const side = page.locator(".md-bc-head-side");
  expect(Math.round((await side.boundingBox())!.width)).toBe(340);
  const struct = page.locator(".md-bc-struct");
  await expect(struct).toHaveCSS("border-radius", "6px");
  await expect(struct.locator(".md-bc-struct-head span")).toHaveText([
    zh.structTitle,
    zh.structClock,
  ]);
  await expect(struct.locator(".md-bc-struct-cell b")).toHaveText(["18", "5", "10", "4"]);
  await expect(struct.locator(".md-bc-struct-cell span")).toHaveText(zh.stats);
  await expect(struct.locator(".md-bc-struct-note")).toHaveText(zh.structNote);
  expect(
    await struct
      .locator(".md-bc-struct-grid")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length),
  ).toBe(2);

  // 01 当前时隙：06:24:13 UTC = 23,053 s → 第 02 台 VE8AT、进入 3 s、剩余 7 s。
  const live = page.locator(".md-bc-live");
  await expect(live).toHaveAttribute("aria-labelledby", "md-bc-live-title");
  await expect(live).toHaveCSS("padding", "0px");
  expect(
    await live.evaluate((panel) => {
      const head = panel.querySelector(".md-bc-live-head")!.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      return [
        head.x - box.x - panel.clientLeft,
        head.y - box.y - panel.clientTop,
        head.width - panel.clientWidth,
      ].map(Math.round);
    }),
  ).toEqual([0, 0, 0]);
  await expect(live.locator(".md-bc-no")).toHaveText("01");
  await expect(live.locator(".md-bc-h")).toHaveText(zh.liveTitle);
  await expect(live.locator(".md-bc-h")).toHaveJSProperty("tagName", "H2");
  await expect(live.locator(".md-bc-en")).toHaveText(zh.liveEn);
  await expect(live.locator(".md-bc-en")).toHaveCSS("font-size", "10px");
  await expect(page.locator('[data-slot="beacon-utc"]')).toHaveText("06:24:13");
  await expect(live.locator(".md-bc-clock i")).toHaveText("UTC");
  const svg = live.locator(".md-bc-dial-svg");
  await expect(svg).toHaveAttribute("aria-hidden", "true");
  await expect(svg).toHaveAttribute("viewBox", "0 0 200 200");
  const ticks = live.locator(".md-bc-tick");
  await expect(ticks).toHaveCount(18);
  await expect(live.locator(".md-bc-tick--on")).toHaveCount(1);
  const activeTick = live.locator(".md-bc-tick--on");
  expect(await activeTick.evaluate((el) => ["x1", "y1", "x2", "y2"].map((a) => el.getAttribute(a)))).toEqual(
    ["117.1", "53.0", "127.4", "24.8"],
  );
  const hand = live.locator(".md-bc-dial-hand");
  expect(await hand.evaluate((el) => ["x1", "y1", "x2", "y2"].map((a) => el.getAttribute(a)))).toEqual(
    ["100", "100", "115.7", "56.8"],
  );
  await expect(live.locator(".md-bc-dial-no")).toContainText("02");
  await expect(live.locator(".md-bc-dial-no i")).toHaveText("/ 18");
  await expect(live.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("7"));
  await expect(live.locator(".md-bc-dial-foot")).toHaveText(zh.dialFoot);
  await expect(live.locator(".md-bc-now-kicker")).toHaveText(zh.nowKicker);
  await expect(live.locator(".md-bc-now-call")).toHaveText("VE8AT");
  await expect(live.locator(".md-bc-now-loc")).toHaveText("加拿大");
  await expect(live.locator(".md-bc-now-region")).toHaveText("北美洲");
  await expect(live.locator(".md-bc-now-slot")).toHaveText(zh.slotOf(1));
  const bar = live.locator(".md-bc-now-bar");
  await expect(bar).toHaveAttribute("role", "img");
  await expect(bar).toHaveAttribute("aria-label", zh.slotBarAria("3"));
  expect(
    await bar.locator("span").evaluateAll((els) => els.map((el) => el.getAttribute("data-on")).join("")),
  ).toBe("1110000000");
  await expect(live.locator(".md-bc-now-foot span")).toHaveText([
    zh.slotProgress("3"),
    zh.remaining("7"),
  ]);

  // 按秒刷新：进入 7 s → 7 格点亮、剩余 3 s。
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 22, 6, 24, 17)));
  await expect
    .poll(() => page.locator('[data-slot="beacon-utc"]').innerText(), { timeout: 4000 })
    .toBe("06:24:17");
  await expect(page.locator(".md-bc-now-bar span[data-on='1']")).toHaveCount(7);
  await expect(ticks.nth(1)).toHaveClass(/md-bc-tick--on/);
  await expect(page.locator(".md-bc-item[aria-current='true'] .md-bc-item-call")).toHaveText(
    "VE8AT",
  );
  await expect(page.locator(".md-bc-now-foot span").first()).toHaveText(zh.slotProgress("7"));
  await expect(page.locator(".md-bc-now-foot span").nth(1)).toHaveText(zh.remaining("3"));
  await expect(page.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("3"));
  // 下一台：06:24:20 → 第 03 台 W6WX、进入 0 s、剩余 10 s。
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 22, 6, 24, 20)));
  await expect
    .poll(() => page.locator(".md-bc-now-call").innerText(), { timeout: 4000 })
    .toBe("W6WX");
  await expect(page.locator('[data-slot="beacon-utc"]')).toHaveText("06:24:20");
  await expect(page.locator(".md-bc-now-loc")).toHaveText("美国");
  await expect(page.locator(".md-bc-now-region")).toHaveText("北美洲");
  await expect(page.locator(".md-bc-now-slot")).toHaveText(zh.slotOf(2));
  await expect(page.locator(".md-bc-dial-no")).toContainText("03");
  await expect(ticks.nth(2)).toHaveClass(/md-bc-tick--on/);
  await expect(activeTick).toHaveCount(1);
  await expect(page.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("10"));
  await expect(page.locator(".md-bc-now-bar span[data-on='1']")).toHaveCount(0);
  await expect(page.locator(".md-bc-now-foot span").first()).toHaveText(zh.slotProgress("0"));
  await expect(page.locator(".md-bc-now-foot span").nth(1)).toHaveText(zh.remaining("10"));
  await expect(page.locator(".md-bc-item[aria-current='true']")).toHaveCount(1);
  await expect(page.locator(".md-bc-item[aria-current='true'] .md-bc-item-call")).toHaveText(
    "W6WX",
  );
  // 回到快照时刻再验 02 列表。
  await page.clock.setFixedTime(SNAPSHOT);
  await expect
    .poll(() => page.locator(".md-bc-now-call").innerText(), { timeout: 4000 })
    .toBe("VE8AT");

  // 02 轮询表：18 台按列优先，DOM 顺序仍是 01 → 18。
  const rot = page.locator(".md-bc-rot");
  await expect(rot).toHaveAttribute("aria-labelledby", "md-bc-rot-title");
  await expect(rot.locator(".md-panel-head-title")).toHaveText(zh.rotTitle);
  await expect(rot.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(rot.locator(".md-panel-head-meta")).toHaveText(zh.rotMeta);
  const items = rot.locator(".md-bc-item");
  await expect(items).toHaveCount(18);
  await expect(items.locator(".md-bc-item-no")).toHaveText(
    BEACONS.map((_, i) => String(i + 1).padStart(2, "0")),
  );
  await expect(items.locator(".md-bc-item-call")).toHaveText(BEACONS.map((b) => b[0]));
  await expect(items.locator(".md-bc-item-loc")).toHaveText(BEACONS.map((b) => b[1]));
  await expect(items.locator(".md-bc-item-region")).toHaveText(BEACONS.map((b) => b[2]));
  await expect(items.locator(".md-bc-item-no").first()).toHaveCSS("font-size", "11px");
  // 徽标列保留原型 38px 基准（中文「现在」36px 仍占 38px），切台时列宽稳定。
  const nowTrack = await items
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).gridTemplateColumns.split(" ").pop() || "0"));
  expect(nowTrack).toBeGreaterThanOrEqual(37.5);
  const current = rot.locator(".md-bc-item[aria-current='true']");
  await expect(current).toHaveCount(1);
  await expect(current.locator(".md-bc-item-call")).toHaveText("VE8AT");
  await expect(current.locator(".md-bc-item-now")).toHaveText(zh.now);
  await expect(current).toHaveAttribute("data-on", "1");
  await expect(rot.locator(".md-bc-item[data-on='1']")).toHaveCount(1);
  expect(
    await items.evaluateAll((els) =>
      els.map((el) => [el.getAttribute("tabindex"), el.getAttribute("role")]),
    ),
  ).toEqual(BEACONS.map(() => [null, null]));
  await expect(rot.locator(".md-bc-panel-foot")).toHaveText(zh.rotFoot);
  // 桌面 3 列 × 6 行：左列 01–06、中列 07–12、右列 13–18。
  const boxes = await items.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y) };
    }),
  );
  expect(boxes[6].y).toBe(boxes[0].y);
  expect(boxes[6].x).toBeGreaterThan(boxes[0].x);
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
  await expect(rot.locator(".md-bc-list")).toHaveCSS("grid-template-columns", /^\d/);

  // 03 波段与频率：5 列波段尺、3 位小数、不判定当前波段。
  const bands = page.locator(".md-bc-bands");
  await expect(bands).toHaveAttribute("aria-labelledby", "md-bc-bands-title");
  await expect(bands.locator(".md-panel-head-title")).toHaveText(zh.bandsTitle);
  await expect(bands.locator(".md-panel-head-meta")).toHaveText(zh.bandsMeta);
  await expect(bands.locator(".md-bc-band")).toHaveCount(5);
  await expect(bands.locator(".md-bc-band-no")).toHaveText(["01", "02", "03", "04", "05"]);
  await expect(bands.locator(".md-bc-band-no").first()).toHaveCSS("font-size", "11px");
  await expect(bands.locator(".md-bc-band-name")).toHaveText(BANDS.map((b) => b[0]));
  await expect(bands.locator(".md-bc-band-freq b")).toHaveText(BANDS.map((b) => b[1]));
  await expect(bands.locator(".md-bc-band-freq i")).toHaveText(BANDS.map(() => "MHz"));
  await expect(bands.locator(".md-bc-panel-foot")).toHaveText(zh.bandsFoot);
  await expect(bands).toHaveCSS("border-top-width", "2px");
  await expect(bands).toHaveCSS("border-top-color", await tokenColor(page, "--md-gold"));

  // 04 信号格式：4 级 −10 dB 阶梯 + 金边末划判读块。
  const sig = page.locator(".md-bc-sig");
  await expect(sig).toHaveAttribute("aria-labelledby", "md-bc-sig-title");
  await expect(sig.locator(".md-panel-head-title")).toHaveText(zh.sigTitle);
  await expect(sig.locator(".md-panel-head-meta")).toHaveText(zh.sigMeta);
  await expect(sig.locator(".md-bc-sig-lede")).toHaveText(zh.sigLede);
  const dashes = sig.locator(".md-bc-dash");
  await expect(dashes).toHaveCount(4);
  await expect(sig.locator(".md-bc-dash-name")).toHaveText(DASHES.map((d) => d[0]));
  await expect(sig.locator(".md-bc-dash-read b")).toHaveText(DASHES.map((d) => d[1]));
  await expect(sig.locator(".md-bc-dash-read i")).toHaveText(DASHES.map(() => "W"));
  expect(
    await dashes.evaluateAll((els) => els.map((el) => el.getAttribute("data-step"))),
  ).toEqual(["1", "2", "3", "4"]);
  expect(
    await sig
      .locator(".md-bc-dash-bar i")
      .evaluateAll((els) => els.map((el) => el.style.getPropertyValue("--w"))),
  ).toEqual(["100%", "76%", "52%", "28%"]);
  expect(
    await sig
      .locator(".md-bc-dash-bar i")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity)),
  ).toEqual(["1", "0.78", "0.58", "0.38"]);
  await expect(sig.locator(".md-bc-sig-note")).toHaveText(zh.sigBarNote);
  await expect(sig.locator(".md-bc-last-kicker")).toHaveText(zh.lastKicker);
  await expect(sig.locator(".md-bc-last p")).toHaveText(zh.lastBody);
  await expect(sig.locator(".md-bc-panel-foot")).toHaveCount(0);

  // 05 怎么看：3 步，标签只摘正文里的词。
  const how = page.locator(".md-bc-how");
  await expect(how).toHaveAttribute("aria-labelledby", "md-bc-how-title");
  await expect(how.locator(".md-panel-head-title")).toHaveText(zh.howTitle);
  await expect(how.locator(".md-panel-head-meta")).toHaveText(zh.howMeta);
  await expect(how.locator(".md-bc-step")).toHaveCount(3);
  await expect(how.locator(".md-bc-step-no")).toHaveText(["01", "02", "03"]);
  await expect(how.locator(".md-bc-step-no").first()).toHaveCSS("font-size", "11px");
  await expect(how.locator(".md-bc-step-tag")).toHaveText(HOW_TAGS);
  await expect(how.locator(".md-bc-step p")).toHaveText(zh.howTexts);

  // 06 精度说明：独立横条。
  const acc = page.locator(".md-bc-acc");
  await expect(acc).toHaveAttribute("aria-labelledby", "md-bc-acc-title");
  await expect(acc.locator(".md-bc-acc-el")).toHaveText(zh.accEl);
  await expect(acc.locator(".md-bc-acc-title")).toHaveText(zh.accTitle);
  await expect(acc.locator(".md-bc-acc-title")).toHaveJSProperty("tagName", "H2");
  await expect(acc.locator(".md-bc-acc-text")).toHaveText(zh.accText);

  // 台站按上面的实时区和列表字段分别精确核对：「美国」也在「联合国 · 美国纽约」中。
  // 正文除核对所属面板外，还要防止别处重复展示。
  const pageText = await page.locator(".md-bc-page").innerText();
  for (const text of [zh.sigLede, zh.lastBody, ...zh.howTexts, zh.accText]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "LOCAL CLOCK",
    "静态快照",
    "非实时",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "核心常量",
    "本板",
    "快照",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-bc-page").locator("a")).toHaveCount(0);
  await expect(
    page.locator(".md-bc-page").locator("button, input, select, textarea"),
  ).toHaveCount(0);
  // 大纲层级：h1 → 6 个 h2（01 当前时隙 + 02–05 面板 + 06 精度说明）。
  await expect(page.locator(".md-bc-page h1")).toHaveCount(1);
  await expect(page.locator(".md-bc-page h2")).toHaveCount(6);
  expect(
    await page.locator(".md-bc-page h2").evaluateAll((titles) =>
      titles.map((title) => getComputedStyle(title, "::before").content),
    ),
    "仪器面板不叠加阅读页章节编号",
  ).toEqual(SECTIONS.map(() => "none"));
  await expect(page.locator(".md-bc-page h3")).toHaveCount(0);
  // 所有 section 都有 aria-labelledby，且页面 id 不重复。
  const aria = await page.evaluate(() => {
    const root = document.querySelector(".md-bc-page")!;
    const ids = Array.from(root.querySelectorAll("[id]"), (el) => el.id);
    const sections = Array.from(root.querySelectorAll("section"), (el) => ({
      labelled: el.getAttribute("aria-labelledby") ?? "",
      exists: !!document.getElementById(el.getAttribute("aria-labelledby") ?? ""),
    }));
    return { ids, sections };
  });
  expect(new Set(aria.ids).size).toBe(aria.ids.length);
  expect(aria.sections.length).toBe(6);
  for (const section of aria.sections) {
    expect(section.labelled).not.toBe("");
    expect(section.exists).toBe(true);
  }
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风国际信标网络：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openBeacons(page, { locale });
    const zh = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: zh.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(zh.kicker);
    await expect(page.locator(".md-bc-title-en")).toHaveText(zh.suffix);
    await expect(page.locator(".md-lede")).toHaveText(zh.subtitle);
    const scope = page.locator(".md-bc-scope");
    await expect(scope).toHaveText(zh.scope);
    expect((await scope.innerText()).match(/\/[a-z-]+/g)).toEqual([
      "/bands",
      "/muf",
      "/coordination",
    ]);

    await expect(page.locator(".md-bc-struct-head span")).toHaveText([
      zh.structTitle,
      zh.structClock,
    ]);
    await expect(page.locator(".md-bc-struct-cell span")).toHaveText(zh.stats);
    await expect(page.locator(".md-bc-struct-note")).toHaveText(zh.structNote);

    await expect(page.locator(".md-bc-h")).toHaveText(zh.liveTitle);
    await expect(page.locator(".md-bc-en")).toHaveText(zh.liveEn);
    await expect(page.locator(".md-bc-now-kicker")).toHaveText(zh.nowKicker);
    await expect(page.locator(".md-bc-now-call")).toHaveText("VE8AT");
    await expect(page.locator(".md-bc-now-loc")).toHaveText(tr("加拿大"));
    await expect(page.locator(".md-bc-now-region")).toHaveText(tr("北美洲"));
    await expect(page.locator(".md-bc-now-slot")).toHaveText(zh.slotOf(1));
    await expect(page.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("7"));
    await expect(page.locator(".md-bc-dial-foot")).toHaveText(zh.dialFoot);
    await expect(page.locator(".md-bc-now-foot span")).toHaveText([
      zh.slotProgress("3"),
      zh.remaining("7"),
    ]);
    // 剩余 1 秒：西语取单数词形（Queda 1 s），逐字核对后再回到快照。
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 22, 6, 24, 19)));
    await expect(page.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("1"));
    await page.clock.setFixedTime(SNAPSHOT);
    await expect(page.locator(".md-bc-dial-left")).toHaveText(zh.dialLeft("7"));

    await expect(page.locator(".md-bc-rot .md-panel-head-title")).toHaveText(zh.rotTitle);
    // textContent 不反映 CSS 强制大写，单位必须按实际显示校验。
    await expect(page.locator(".md-bc-page .md-panel-head-meta")).toHaveText(
      [zh.rotMeta, zh.bandsMeta, zh.sigMeta, zh.howMeta],
      { useInnerText: true },
    );
    await expect(page.locator(".md-bc-item")).toHaveCount(18);
    await expect(page.locator(".md-bc-item-call")).toHaveText(BEACONS.map((b) => b[0]));
    await expect(page.locator(".md-bc-item-loc")).toHaveText(BEACONS.map((b) => tr(b[1])));
    await expect(page.locator(".md-bc-item-region")).toHaveText(BEACONS.map((b) => tr(b[2])));
    await expect(page.locator(".md-bc-item[aria-current='true'] .md-bc-item-now")).toHaveText(
      zh.now,
    );
    await expect(page.locator(".md-bc-rot .md-bc-panel-foot")).toHaveText(zh.rotFoot);

    await expect(page.locator(".md-bc-bands .md-panel-head-title")).toHaveText(zh.bandsTitle);
    await expect(page.locator(".md-bc-band-name")).toHaveText(BANDS.map((b) => b[0]));
    await expect(page.locator(".md-bc-band-freq b")).toHaveText(BANDS.map((b) => b[1]));
    await expect(page.locator(".md-bc-bands .md-bc-panel-foot")).toHaveText(zh.bandsFoot);

    await expect(page.locator(".md-bc-sig .md-panel-head-title")).toHaveText(zh.sigTitle);
    await expect(page.locator(".md-bc-sig-lede")).toHaveText(zh.sigLede);
    await expect(page.locator(".md-bc-dash-name")).toHaveText(DASHES.map((d) => tr(d[0])));
    await expect(page.locator(".md-bc-dash-read b")).toHaveText(DASHES.map((d) => d[1]));
    await expect(page.locator(".md-bc-sig-note")).toHaveText(zh.sigBarNote);
    await expect(page.locator(".md-bc-last-kicker")).toHaveText(zh.lastKicker);
    await expect(page.locator(".md-bc-last p")).toHaveText(zh.lastBody);

    await expect(page.locator(".md-bc-how .md-panel-head-title")).toHaveText(zh.howTitle);
    await expect(page.locator(".md-bc-step-tag")).toHaveText(HOW_TAGS.map(tr));
    await expect(page.locator(".md-bc-step p")).toHaveText(zh.howTexts);

    await expect(page.locator(".md-bc-acc-el")).toHaveText(zh.accEl);
    await expect(page.locator(".md-bc-acc-title")).toHaveText(zh.accTitle);
    await expect(page.locator(".md-bc-acc-text")).toHaveText(zh.accText);

    await expect(page.locator(".md-bc-page")).not.toContainText("{}");
    await expect(page.locator(".md-bc-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-bc-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    // 三列、双列、单列分别切台，覆盖最长位置「联合国 · 美国纽约」与三语徽标。
    const visibleBadge = page.locator(".md-bc-item-now:visible");
    await expect(visibleBadge).toHaveCount(1);
    for (const [width, second] of [[1024, 0], [480, 10], [320, 0]]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const before = await rosterLayout(page);
      await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 22, 6, 24, second)));
      const current = page.locator(".md-bc-item[aria-current='true']");
      await expect(current.locator(".md-bc-item-call")).toHaveText(BEACONS[second / 10][0]);
      await expect(current.locator(".md-bc-item-now")).toBeVisible();
      await expect(visibleBadge).toHaveCount(1);
      expect(await rosterLayout(page), `${locale} @ ${width} 切台重排`).toEqual(before);
    }
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => {
          const value = cs(sel).gridTemplateColumns;
          return value === "none" ? 1 : value.split(" ").length;
        };
        const items = Array.from(document.querySelectorAll(".md-bc-item"), (el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.x,
            y: r.y,
            right: r.right,
            overflow: Math.max(el.scrollWidth - el.clientWidth, 0),
          };
        });
        const listRect = q(".md-bc-list").getBoundingClientRect();
        const listCols = cols(".md-bc-list");
        const step = listCols === 3 ? 6 : listCols === 2 ? 9 : 1;
        const hanFonts: number[] = [];
        const root = q(".md-bc-page");
        for (const el of Array.from(root.querySelectorAll<HTMLElement>("*"))) {
          const own = Array.from(el.childNodes)
            .filter((n) => n.nodeType === Node.TEXT_NODE)
            .map((n) => n.textContent || "")
            .join("");
          if (/\p{Script=Han}/u.test(own) && el.getClientRects().length) {
            hanFonts.push(parseFloat(getComputedStyle(el).fontSize));
          }
        }
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headWidth: q(".md-page-head").getBoundingClientRect().width,
          headActionsWidth: q(".md-page-head-actions").getBoundingClientRect().width,
          headSideWidth: q(".md-bc-head-side").getBoundingClientRect().width,
          structCols: cols(".md-bc-struct-grid"),
          liveCols: cols(".md-bc-live-body"),
          dialWidth: q(".md-bc-dial").getBoundingClientRect().width,
          callSize: cs(".md-bc-now-call").fontSize,
          listCols,
          listStepRight: items[step].x > items[0].x,
          listStepSameTop: Math.abs(items[step].y - items[0].y) <= 1,
          listSecondBelow: items[1].y > items[0].y,
          listItemCols: cs(".md-bc-item").gridTemplateColumns.split(" ").length,
          nowCol: parseFloat(cs(".md-bc-item").gridTemplateColumns.split(" ").pop() || "0"),
          listItemOverflow: Math.max(...items.map((i) => i.overflow)),
          listItemOutside: Math.max(
            0,
            ...items.map((i) => Math.max(listRect.x - i.x, i.right - listRect.right)),
          ),
          bandsCols: cols(".md-bc-band-list"),
          sigCols: cols(".md-bc-sig-body"),
          howCols: cols(".md-bc-how-list"),
          accCols: cols(".md-bc-acc"),
          footPadding: cs(".md-bc-panel-foot").paddingLeft,
          scopeSize: parseFloat(cs(".md-bc-scope").fontSize),
          minHanFont: hanFonts.length ? Math.min(...hanFonts) : 0,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headActionsWidth, 0);
        expect(layout.headActionsWidth, tag).toBeGreaterThan(layout.headWidth * 0.8);
      }
      expect(layout.structCols, tag).toBe(width >= 720 && width < 1024 ? 4 : 2);
      expect(layout.liveCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(Math.round(layout.dialWidth), tag).toBe(width < 480 ? 190 : 220);
      expect(layout.callSize, tag).toBe(
        width < 480 ? "32px" : width < 720 ? "36px" : "44px",
      );
      expect(layout.listCols, tag).toBe(width >= 1024 ? 3 : width >= 480 ? 2 : 1);
      if (width >= 480) {
        expect(layout.listStepRight, tag).toBe(true);
        expect(layout.listStepSameTop, tag).toBe(true);
      }
      expect(layout.listSecondBelow, tag).toBe(true);
      expect(layout.listItemCols, tag).toBe(5);
      expect(layout.nowCol, `${tag} 徽标列最小宽`).toBeGreaterThanOrEqual(
        (width >= 720 ? 38 : width >= 480 ? 36 : 34) - 0.5,
      );
      expect(layout.listItemOverflow, `${tag} 行内文字溢出`).toBeLessThanOrEqual(1);
      expect(layout.listItemOutside, `${tag} 行超出列表`).toBeLessThanOrEqual(1);
      expect(layout.bandsCols, tag).toBe(width >= 720 ? 5 : 2);
      expect(layout.sigCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.howCols, tag).toBe(width >= 480 ? 3 : 1);
      expect(layout.accCols, tag).toBe(width >= 720 ? 2 : 1);
      expect(layout.footPadding, tag).toBe(width >= 720 ? "16px" : "13px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBeGreaterThanOrEqual(12);
      if (locale === "zh") {
        expect(layout.minHanFont, `${tag} 中文最小字号`).toBeGreaterThanOrEqual(12);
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
] as const) {
  test(`现代风国际信标网络：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openBeacons(page, { theme, locale });
    await revealAll(page);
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

test("像素风国际信标网络：保留旧版列表与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/beacons");
  await expect(page.getByRole("heading", { name: "国际信标网络" })).toBeVisible();
  await expect(page.locator(".md-bc-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("4U1UN");
  expect(mainText).toContain("联合国 · 美国纽约");
  expect(mainText).toContain("每台发射 10 秒");
  expect(mainText).toContain("时隙按本地时钟估算并向下取整");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Red internacional de balizas" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Canadá");
  await expect(page.locator(".md-bc-page")).toHaveCount(0);
});
