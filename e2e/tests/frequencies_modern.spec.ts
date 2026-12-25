import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风常用频率（`/frequencies`，S9 频率台 FREQUENCY DECK）。
 *
 * 覆盖：页头派生计数（6 组 · 28 个频点 · 1 条提醒）与 340px 频点分布 / 01 应急频带
 * 4 个读数单元（红上沿 + 波段徽标 + 旗标 + 自适应读数 + 用途）/ 02–06 频道台 5 层 24 条
 * （组号 / 组名 / 频点数 / 族标签 / 组跨度 + 两列频道行）/ 信标 ±500 Hz 保护带 /
 * 数字模式读法 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版
 * 六张同构列表卡，只做冒烟。
 */

const VALUES = [
  ["2182", "kHz"],
  ["121.5", "MHz"],
  ["243.0", "MHz"],
  ["406.0–406.1", "MHz"],
];

const GROUP_VALUES = [
  ["14.100", "18.110", "21.150", "24.930", "28.200"],
  ["50.110", "144.200", "432.100", "29.600"],
  ["145.000", "435.000", "145.500", "438.500"],
  ["144.390", "144.640"],
  ["7.074", "14.074", "21.074", "28.074", "50.313", "144.174", "14.080", "14.070", "14.230"],
];

const BANDS = [
  ["MF", "VHF", "VHF", "UHF"],
  ["20m", "17m", "15m", "12m", "10m"],
  ["6m", "2m", "70cm", "10m"],
  ["2m", "70cm", "2m", "70cm"],
  ["2m", "2m"],
  ["40m", "20m", "15m", "10m", "6m", "2m", "20m", "20m", "20m"],
];

const FLAGS_ZH = [
  ["海上", "航空", "军用", "EPIRB"],
  ["信标", "信标", "信标", "信标", "信标"],
  ["SSB/CW", "SSB", "SSB", "FM"],
  ["中国", "中国", "部分地区", "部分地区"],
  ["北美", "中国"],
  ["FT8", "FT8", "FT8", "FT8", "FT8", "FT8", "RTTY", "PSK31", "SSTV"],
];

const USAGES = [
  "海上遇险与呼叫（话音）",
  "航空遇险（VHF）",
  "航空遇险（军用）",
  "卫星应急示位信标 EPIRB（COSPAS-SARSAT）",
  "20m 信标",
  "17m 信标",
  "15m 信标",
  "12m 信标",
  "10m 信标",
  "6m DX 呼叫（SSB/CW）",
  "2m SSB 呼叫",
  "70cm SSB 呼叫",
  "10m FM 呼叫",
  "2m FM 呼叫（中国常用）",
  "70cm FM 呼叫（中国常用）",
  "2m FM 呼叫（部分地区 / 国际惯例，与 145.000 择一约定）",
  "70cm FM 呼叫（部分地区约定）",
  "北美 APRS 常用频率",
  "中国 APRS 常用频率",
  "40m FT8",
  "20m FT8",
  "15m FT8",
  "10m FT8",
  "6m FT8",
  "2m FT8",
  "20m RTTY",
  "20m PSK31",
  "20m SSTV",
];

const CATEGORIES = [
  "遇险与应急",
  "国际信标网络（NCDXF/IARU）",
  "DX / SSB 呼叫",
  "FM 呼叫（中国常用）",
  "APRS",
  "数字模式常用（FT8 / RTTY / SSTV / PSK）",
];

const SHORTS = ["遇险与应急", "国际信标", "DX / SSB 呼叫", "FM 呼叫", "APRS", "数字模式"];

const FAMILIES = ["信标", "呼叫", "呼叫", "数据", "数据"];

const GUARD_NOTE = "短波业余电台应避免在 IARU 信标工作频率 ±500Hz 范围内发射。";

const SPANS = [
  "14.100 – 28.200 MHz",
  "29.600 – 432.100 MHz",
  "145.000 – 438.500 MHz",
  "144.390 / 144.640 MHz",
  "7.074 – 144.174 MHz",
];

const TONES = ["red", "gold", "blue", "blue", "violet", "green"];

const COPY = {
  zh: {
    title: "常用频率",
    kicker: "PROPAGATION / COMMON FREQUENCIES",
    suffix: "COMMON FREQUENCIES",
    count: "6 组 · 28 个频点 · 1 条提醒",
    subtitle: "遇险应急 · 信标 · 呼叫 · APRS · 数字模式",
    scope:
      "只做频点速查：每组给出频率、波段与用途，不展开波段范围、权限与频率协调（属于 /bands、/bandplan、/coordination）。",
    distTitle: "频点分布 / INVENTORY",
    distTotal: "28 点",
    distNote: "条形只表条数，不是频率轴。",
    watchCount: "4 频点",
    watchSpan: "MF · VHF · UHF",
    tierCounts: ["5 频点", "4 频点", "4 频点", "2 频点", "9 频点"],
    watchFoot: "速查不代替波段规划与当地规定。",
    deckTitle: "频道台 / CHANNEL DECK",
    deckMeta: "02–06 · 5 组 24 频点",
    deckFoot: "波段徽标与用途旗标只用于扫读；组跨度只描述本组列出的频点，不是波段边界。",
    guardLabel: "保护带 / GUARD",
    readLabel: "读法 / READ",
    read:
      "4 条 HF FT8 频点（40m / 20m / 15m / 10m）尾号都是 .074；6m 与 2m 分别用 50.313 与 144.174。RTTY / PSK31 / SSTV 各一条，都在 20m。",
  },
  en: {
    title: "Common Frequencies",
    kicker: "PROPAGATION / COMMON FREQUENCIES",
    suffix: "COMMON FREQUENCIES",
    count: "6 groups · 28 frequency points · 1 reminder",
    subtitle: "Distress and emergency · beacons · calling · APRS · digital modes",
    scope:
      "Quick reference for common frequencies only: each group lists frequency, band and usage. It does not cover band ranges, privileges or frequency coordination (see /bands, /bandplan, /coordination).",
    distTitle: "INVENTORY",
    distTotal: "28 total",
    distNote: "Bars show item counts only; they are not a frequency axis.",
    watchCount: "4 frequencies",
    watchSpan: "MF · VHF · UHF",
    tierCounts: ["5 frequencies", "4 frequencies", "4 frequencies", "2 frequencies", "9 frequencies"],
    watchFoot: "This quick reference does not replace band plans or local regulations.",
    deckTitle: "CHANNEL DECK",
    deckMeta: "02–06 · 5 groups · 24 frequencies",
    deckFoot:
      "Band badges and usage flags are for quick scanning only; a group span covers only the frequencies listed in that group and is not a band boundary.",
    guardLabel: "GUARD",
    readLabel: "READ",
    read:
      "The four HF FT8 frequencies (40m / 20m / 15m / 10m) all end in .074; 6m and 2m use 50.313 and 144.174 respectively. RTTY / PSK31 / SSTV each have one frequency, all on 20m.",
  },
  es: {
    title: "Frecuencias comunes",
    kicker: "PROPAGACIÓN / FRECUENCIAS COMUNES",
    suffix: "FRECUENCIAS COMUNES",
    count: "6 grupos · 28 puntos de frecuencia · 1 aviso",
    subtitle: "Socorro y emergencia · balizas · llamada · APRS · modos digitales",
    scope:
      "Consulta rápida solo de frecuencias habituales: cada grupo muestra frecuencia, banda y uso. No cubre rangos de banda, privilegios ni coordinación de frecuencias (véase /bands, /bandplan, /coordination).",
    distTitle: "INVENTARIO DE FRECUENCIAS / INVENTORY",
    distTotal: "28 en total",
    distNote: "Las barras solo muestran el número de entradas; no son un eje de frecuencia.",
    watchCount: "4 frecuencias",
    watchSpan: "MF · VHF · UHF",
    tierCounts: ["5 frecuencias", "4 frecuencias", "4 frecuencias", "2 frecuencias", "9 frecuencias"],
    watchFoot: "Esta consulta no sustituye los planes de banda ni la normativa local.",
    deckTitle: "BANCO DE CANALES / CHANNEL DECK",
    deckMeta: "02–06 · 5 grupos · 24 frecuencias",
    deckFoot:
      "Las insignias de banda y las etiquetas de uso solo facilitan la lectura rápida; el intervalo de un grupo solo describe las frecuencias listadas en él y no es un límite de banda.",
    guardLabel: "BANDA DE PROTECCIÓN / GUARD",
    readLabel: "LECTURA / READ",
    read:
      "Las cuatro frecuencias de FT8 en HF (40m / 20m / 15m / 10m) terminan en .074; 6m y 2m usan 50.313 y 144.174 respectivamente. RTTY / PSK31 / SSTV tienen una frecuencia cada uno, todas ellas en 20m.",
  },
} as const;

type Locale = keyof typeof COPY;

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data: Record<string, string> = JSON.parse(
    readFileSync(join(__dirname, `../../data/knowledge-i18n/${locale}/frequencies.json`), "utf8"),
  );
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

const PANELS = [".md-fr-watch", ".md-fr-deck"];

async function openFrequencies(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/frequencies");
  await expect(page.locator(".md-fr-page")).toBeVisible();
  await expect(page.locator(".md-fr-deck")).toBeVisible();
  await expect(page.locator(".md-fr-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(() => page.locator(".md-fr-watch-use").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 应急频带译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of PANELS) {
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

test("现代风常用频率：页头、频点分布、应急频带与频道台", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openFrequencies(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-fr-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-fr-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-fr-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);

  const scope = page.locator(".md-fr-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "FREQ_GROUPS"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 频点分布：340px、6 行、条宽按最大组 9 归一；条形是装饰。
  const dist = page.locator(".md-fr-dist");
  expect(Math.round((await dist.boundingBox())!.width)).toBe(340);
  await expect(dist.locator(".md-fr-dist-head span")).toHaveText([
    COPY.zh.distTitle,
    COPY.zh.distTotal,
  ]);
  const distRows = dist.locator(".md-fr-dist-row");
  await expect(distRows).toHaveCount(6);
  expect(
    await distRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(TONES);
  await expect(dist.locator(".md-fr-dist-no")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  await expect(dist.locator(".md-fr-dist-name")).toHaveText([...SHORTS]);
  await expect(dist.locator(".md-fr-dist-n")).toHaveText(["4", "5", "4", "4", "2", "9"]);
  expect(
    await dist.locator(".md-fr-dist-bar i").evaluateAll((els) =>
      els.map((el) => (el as HTMLElement).style.width),
    ),
  ).toEqual(["44.4%", "55.6%", "44.4%", "44.4%", "22.2%", "100%"]);
  await expect(dist.locator(".md-fr-dist-bar")).toHaveCount(6);
  expect(
    await dist.locator(".md-fr-dist-bar").evaluateAll((els) =>
      els.map((el) => el.getAttribute("aria-hidden")),
    ),
  ).toEqual(["true", "true", "true", "true", "true", "true"]);
  await expect(dist.locator(".md-fr-dist-note")).toHaveText(COPY.zh.distNote);

  // 01 应急频带：唯一红色区、4 个读数单元、脚注。
  const watch = page.locator(".md-fr-watch");
  await expect(watch).toHaveAttribute("data-tone", "red");
  await expect(watch).toHaveAttribute("aria-labelledby", "md-fr-watch-title");
  await expect(watch).toHaveCSS("border-top-color", await tokenColor(page, "--md-danger"));
  const watchTitle = page.locator("#md-fr-watch-title");
  await expect(watchTitle).toHaveJSProperty("tagName", "H2");
  await expect(watchTitle).toHaveText(CATEGORIES[0]);
  await expect(watch.locator(".md-fr-watch-no")).toHaveText("01");
  await expect(watch.locator(".md-fr-watch-no")).toHaveAttribute("aria-hidden", "true");
  await expect(watch.locator(".md-fr-watch-en")).toHaveText("DISTRESS & EMERGENCY");
  await expect(watch.locator(".md-fr-watch-count")).toHaveText(COPY.zh.watchCount);
  await expect(watch.locator(".md-fr-watch-span")).toHaveText(COPY.zh.watchSpan);
  const cells = watch.locator(".md-fr-watch-cell");
  await expect(cells).toHaveCount(4);
  await expect(watch.locator(".md-fr-watch-cell .md-fr-band")).toHaveText([...BANDS[0]]);
  await expect(watch.locator(".md-fr-watch-cell .md-fr-flag")).toHaveText([...FLAGS_ZH[0]]);
  await expect(watch.locator(".md-fr-watch-read b")).toHaveText(VALUES.map(([value]) => value));
  await expect(watch.locator(".md-fr-watch-read i")).toHaveText(VALUES.map(([, unit]) => unit));
  await expect(watch.locator(".md-fr-watch-use")).toHaveText(USAGES.slice(0, 4));
  expect(
    await watch
      .locator(".md-fr-watch-read b")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBe(25);
  await expect(watch.locator(".md-panel-foot")).toHaveText(COPY.zh.watchFoot);

  // 02–06 频道台：五层 24 条 + 保护带 + 读法。
  const deck = page.locator(".md-fr-deck");
  const deckTitle = deck.locator(".md-panel-head-title");
  await expect(deckTitle).toHaveText(COPY.zh.deckTitle);
  await expect(deckTitle).toHaveJSProperty("tagName", "H2");
  await expect(deck.locator(".md-panel-head-meta")).toHaveText(COPY.zh.deckMeta);
  const tiers = deck.locator(".md-fr-tier");
  await expect(tiers).toHaveCount(5);
  expect(
    await tiers.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(TONES.slice(1));
  await expect(deck.locator(".md-fr-tier-no")).toHaveText(["02", "03", "04", "05", "06"]);
  expect(
    await deck.locator(".md-fr-tier-no").evaluateAll((els) =>
      els.map((el) => el.getAttribute("aria-hidden")),
    ),
  ).toEqual(["true", "true", "true", "true", "true"]);
  await expect(deck.locator(".md-fr-tier-name")).toHaveText(CATEGORIES.slice(1));
  expect(
    await deck
      .locator(".md-fr-tier-name")
      .evaluateAll((els) => els.map((el) => el.getAttribute("id"))),
  ).toEqual(["md-fr-g-2", "md-fr-g-3", "md-fr-g-4", "md-fr-g-5", "md-fr-g-6"]);
  expect(
    await tiers.evaluateAll((els) => els.map((el) => el.getAttribute("aria-labelledby"))),
  ).toEqual(["md-fr-g-2", "md-fr-g-3", "md-fr-g-4", "md-fr-g-5", "md-fr-g-6"]);
  await expect(deck.locator(".md-fr-tier-count")).toHaveText([
    "5 频点",
    "4 频点",
    "4 频点",
    "2 频点",
    "9 频点",
  ]);
  await expect(deck.locator(".md-fr-tier-family")).toHaveText(
    FAMILIES.map(
      (family, index) =>
        `${family} / ${["NCDXF / IARU BEACONS", "DX / SSB CALLING", "FM CALLING", "APRS", "DIGITAL MODES"][index]}`,
    ),
  );
  await expect(deck.locator(".md-fr-tier-span")).toHaveText([...SPANS]);

  const rows = deck.locator(".md-fr-row");
  await expect(rows).toHaveCount(24);
  const expectedBands = BANDS.slice(1).flat();
  const expectedFlags = FLAGS_ZH.slice(1).flat();
  const expectedValues = GROUP_VALUES.flat();
  const expectedUnits = expectedValues.map(() => "MHz");
  const expectedUsages = USAGES.slice(4);
  expect(await rows.evaluateAll((els) => els.length)).toBe(24);
  await expect(deck.locator(".md-fr-row .md-fr-band")).toHaveText(expectedBands);
  await expect(deck.locator(".md-fr-row .md-fr-freq b")).toHaveText(expectedValues);
  await expect(deck.locator(".md-fr-row .md-fr-freq i")).toHaveText(expectedUnits);
  await expect(deck.locator(".md-fr-row .md-fr-use")).toHaveText(expectedUsages);
  await expect(deck.locator(".md-fr-row .md-fr-flag")).toHaveText(expectedFlags);
  expect(
    await deck
      .locator(".md-fr-row .md-fr-freq")
      .first()
      .locator("b")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBe(17);
  await expect(deck.locator(".md-fr-flag").first()).toHaveCSS(
    "border-top-color",
    await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.borderColor = "color-mix(in srgb, var(--md-gold) 26%, transparent)";
      document.body.append(probe);
      const color = getComputedStyle(probe).borderTopColor;
      probe.remove();
      return color;
    }),
  );

  // 信标保护带（02 层）与数字模式读法（06 层）。
  const guard = deck.locator(".md-fr-guard");
  await expect(guard).toHaveCount(1);
  await expect(guard.locator(".md-fr-guard-key .md-mono")).toHaveText("±500 Hz");
  await expect(guard.locator(".md-fr-guard-label")).toHaveText(COPY.zh.guardLabel);
  await expect(guard.locator("p")).toHaveText(GUARD_NOTE);
  await expect(guard).toHaveCSS("border-left-color", await tokenColor(page, "--md-gold"));
  await expect(tiers.nth(0).locator(".md-fr-guard")).toHaveCount(1);
  const read = deck.locator(".md-fr-read");
  await expect(read).toHaveCount(1);
  await expect(read.locator(".md-fr-read-label")).toHaveText(COPY.zh.readLabel);
  await expect(read.locator("p")).toHaveText(COPY.zh.read);
  await expect(tiers.nth(4).locator(".md-fr-read")).toHaveCount(1);
  await expect(deck.locator(".md-panel-foot")).toHaveText(COPY.zh.deckFoot);

  // 28 条用途与保护带原文各出现一次；6 组名与分布短名可能同文（如「遇险与应急」），只查存在。
  const pageText = await page.locator(".md-fr-page").innerText();
  for (const text of CATEGORIES) {
    expect(pageText, `缺少组名 ${text}`).toContain(text);
  }
  for (const text of [...USAGES, GUARD_NOTE]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  // 设计板专用面板与说明不进产品页；页面没有控件与链接。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · INDEX",
    "逐字照录",
    "原文顺序",
    "保持原顺序",
    "FREQ_GROUPS",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-fr-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-fr-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 2 个 h2（01 应急频带 + 频道台面板）→ 5 个层 h3。
  await expect(page.locator(".md-fr-page h1")).toHaveCount(1);
  await expect(page.locator(".md-fr-page h2")).toHaveCount(2);
  await expect(page.locator(".md-fr-page h3")).toHaveCount(5);
  expect(
    await deck
      .locator("h2.md-panel-head-title")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none"]);
  expect(
    await watchTitle.evaluate((el) => getComputedStyle(el, "::before").content),
  ).toBe("none");
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风常用频率：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openFrequencies(page, { locale });
    const copy = COPY[locale];
    const tr = dict(locale);
    const usages = USAGES.map(tr);
    const categories = CATEGORIES.map(tr);
    const shorts = SHORTS.map(tr);
    const families = FAMILIES.map(tr);
    const flags = FLAGS_ZH.map((group) => group.map(tr));
    const expectedSpans = SPANS;

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-fr-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-fr-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-fr-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-fr-dist-head span")).toHaveText([copy.distTitle, copy.distTotal]);
    await expect(page.locator(".md-fr-dist-name")).toHaveText(shorts);
    await expect(page.locator(".md-fr-dist-note")).toHaveText(copy.distNote);
    await expect(page.locator(".md-fr-watch-title")).toHaveText(categories[0]);
    await expect(page.locator(".md-fr-watch-en")).toHaveText("DISTRESS & EMERGENCY");
    await expect(page.locator(".md-fr-watch-count")).toHaveText(copy.watchCount);
    await expect(page.locator(".md-fr-watch-span")).toHaveText(copy.watchSpan);
    await expect(page.locator(".md-fr-watch-cell .md-fr-band")).toHaveText([...BANDS[0]]);
    await expect(page.locator(".md-fr-watch-cell .md-fr-flag")).toHaveText([...flags[0]]);
    await expect(page.locator(".md-fr-watch-read b")).toHaveText(VALUES.map(([value]) => value));
    await expect(page.locator(".md-fr-watch-read i")).toHaveText(VALUES.map(([, unit]) => unit));
    await expect(page.locator(".md-fr-watch-use")).toHaveText(usages.slice(0, 4));
    await expect(page.locator(".md-fr-watch .md-panel-foot")).toHaveText(copy.watchFoot);

    await expect(page.locator(".md-fr-deck .md-panel-head-title")).toHaveText(copy.deckTitle);
    await expect(page.locator(".md-fr-deck .md-panel-head-meta")).toHaveText(copy.deckMeta);
    await expect(page.locator(".md-fr-tier-name")).toHaveText(categories.slice(1));
    await expect(page.locator(".md-fr-tier-count")).toHaveText([...copy.tierCounts]);
    await expect(page.locator(".md-fr-tier-family")).toHaveText(
      families.map(
        (family, index) =>
          `${family} / ${["NCDXF / IARU BEACONS", "DX / SSB CALLING", "FM CALLING", "APRS", "DIGITAL MODES"][index]}`,
      ),
    );
    await expect(page.locator(".md-fr-tier-span")).toHaveText(expectedSpans);
    await expect(page.locator(".md-fr-row .md-fr-band")).toHaveText(BANDS.slice(1).flat());
    await expect(page.locator(".md-fr-row .md-fr-freq b")).toHaveText(GROUP_VALUES.flat());
    await expect(page.locator(".md-fr-row .md-fr-freq i")).toHaveText(
      GROUP_VALUES.flat().map(() => "MHz"),
    );
    await expect(page.locator(".md-fr-row .md-fr-use")).toHaveText(usages.slice(4));
    await expect(page.locator(".md-fr-row .md-fr-flag")).toHaveText(flags.slice(1).flat());
    await expect(page.locator(".md-fr-guard-key .md-mono")).toHaveText("±500 Hz");
    await expect(page.locator(".md-fr-guard-label")).toHaveText(copy.guardLabel);
    await expect(page.locator(".md-fr-guard p")).toHaveText(tr(GUARD_NOTE));
    await expect(page.locator(".md-fr-read-label")).toHaveText(copy.readLabel);
    await expect(page.locator(".md-fr-read p")).toHaveText(copy.read);
    await expect(page.locator(".md-fr-deck .md-panel-foot")).toHaveText(copy.deckFoot);

    await expect(page.locator(".md-fr-page")).not.toContainText("{}");
    await expect(page.locator(".md-fr-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-fr-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 540, 481, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const firstRow = q(".md-fr-row");
        const firstRowStyle = getComputedStyle(firstRow);
        const band = firstRow.querySelector(".md-fr-band") as HTMLElement;
        const use = firstRow.querySelector(".md-fr-use") as HTMLElement;
        // 整页不滚动时，单位仍可能越过卡片或贴住旗标。量实际字块，不用网格列宽代替。
        const rect = (el: Element, sel: string) => el.querySelector(sel)!.getBoundingClientRect();
        const rows = Array.from(document.querySelectorAll(".md-fr-row"), (row) => {
          const flag = rect(row, ".md-fr-flag");
          return {
            bandGap: rect(row, ".md-fr-freq b").left - rect(row, ".md-fr-band").right,
            flagGap: flag.left - rect(row, ".md-fr-freq i").right,
            flagOverhang: flag.right - row.getBoundingClientRect().right,
          };
        });
        const reads = Array.from(document.querySelectorAll(".md-fr-watch-cell"), (cell) => {
          const box = cell.getBoundingClientRect();
          const style = getComputedStyle(cell);
          const value = rect(cell, ".md-fr-watch-read b");
          const unit = rect(cell, ".md-fr-watch-read i");
          return {
            overhang: Math.max(
              box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft) - value.left,
              unit.right - box.right + parseFloat(style.borderRightWidth) + parseFloat(style.paddingRight),
            ),
            overlapY: Math.min(value.bottom, unit.bottom) - Math.max(value.top, unit.top),
          };
        });
        const names = Array.from(document.querySelectorAll(".md-fr-dist-name"), (name) =>
          Math.max(name.scrollWidth - name.clientWidth, name.scrollHeight - name.clientHeight),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          readOverhang: Math.max(...reads.map((r) => r.overhang)),
          readOverlapY: Math.min(...reads.map((r) => r.overlapY)),
          nameOverflow: Math.max(...names),
          groupWeights: Array.from(
            document.querySelectorAll(".md-fr-watch-title, .md-fr-tier-name"),
            (el) => getComputedStyle(el).fontWeight,
          ),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headSideWidth: q(".md-fr-head-side").getBoundingClientRect().width,
          distWidth: q(".md-fr-dist").getBoundingClientRect().width,
          distDisplay: cs(".md-fr-dist-list").display,
          distCols: cs(".md-fr-dist-list").gridTemplateColumns === "none"
            ? 1
            : cols(".md-fr-dist-list"),
          watchCols: cols(".md-fr-watch-grid"),
          watchEn: cs(".md-fr-watch-en").display,
          tierFamily: cs(".md-fr-tier-family").display,
          rowsCols: cols(".md-fr-rows"),
          rowCols: firstRowStyle.gridTemplateColumns.split(" ").length,
          rowUseRow: use.getBoundingClientRect().top - band.getBoundingClientRect().top,
          rowUseSpan: Math.round(use.getBoundingClientRect().width),
          rowWidth: Math.round(firstRow.getBoundingClientRect().width),
          bandGap: Math.min(...rows.map((r) => r.bandGap)),
          flagGap: Math.min(...rows.map((r) => r.flagGap)),
          flagOverhang: Math.max(...rows.map((r) => r.flagOverhang)),
          guardCols: cols(".md-fr-guard"),
          readCols: cols(".md-fr-read"),
          watchFootPadding: cs(".md-fr-watch .md-panel-foot").paddingLeft,
          deckFootPadding: cs(".md-fr-deck .md-panel-foot").paddingLeft,
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-fr-scope, .md-fr-dist-name, .md-fr-dist-note, .md-fr-dist-head span:first-child, .md-fr-watch-title, .md-fr-watch-count, .md-fr-watch-use, .md-fr-flag, .md-fr-tier-name, .md-fr-tier-count, .md-fr-tier-family, .md-fr-use, .md-fr-guard-label, .md-fr-guard-key span:last-child, .md-fr-guard p, .md-fr-read-label, .md-fr-read p, .md-fr-watch .md-panel-foot, .md-fr-deck .md-panel-foot",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect.soft(layout.readOverhang, `${tag} 应急读数超出内容区`).toBeLessThanOrEqual(1);
      expect.soft(layout.readOverlapY, `${tag} 应急单位须与数值同排`).toBeGreaterThan(0);
      expect.soft(layout.nameOverflow, `${tag} 分布短名被截断`).toBeLessThanOrEqual(1);
      expect.soft(layout.groupWeights, `${tag} 六组标题字重`).toEqual(CATEGORIES.map(() => "700"));
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.distWidth, tag).toBeCloseTo(340, 0);
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
        expect(layout.distDisplay, tag).toBe("flex");
        expect(layout.watchCols, tag).toBe(4);
        expect(layout.rowsCols, tag).toBe(2);
        expect(layout.rowCols, tag).toBe(4);
        expect(layout.watchEn, tag).not.toBe("none");
        expect(layout.tierFamily, tag).not.toBe("none");
        expect(layout.guardCols, tag).toBe(2);
        expect(layout.readCols, tag).toBe(2);
        expect(layout.watchFootPadding, tag).toBe("14px");
        expect(layout.deckFootPadding, tag).toBe("14px");
      } else if (width >= 720) {
        expect(layout.headSideWidth, tag).toBeGreaterThan(width * 0.5);
        expect(layout.distWidth, tag).toBeGreaterThan(width * 0.5);
        expect(layout.distDisplay, tag).toBe("grid");
        expect(layout.distCols, tag).toBe(2);
        expect(layout.watchCols, tag).toBe(2);
        expect(layout.rowsCols, tag).toBe(1);
        expect(layout.rowCols, tag).toBe(4);
        expect(layout.watchEn, tag).not.toBe("none");
        expect(layout.tierFamily, tag).not.toBe("none");
        expect(layout.guardCols, tag).toBe(2);
        expect(layout.readCols, tag).toBe(2);
        expect(layout.watchFootPadding, tag).toBe("14px");
        expect(layout.deckFootPadding, tag).toBe("14px");
      } else {
        expect(layout.distDisplay, tag).toBe("grid");
        expect(layout.distCols, tag).toBe(width >= 480 ? 2 : 1);
        expect(layout.watchCols, tag).toBe(width >= 480 ? 2 : 1);
        expect(layout.rowsCols, tag).toBe(1);
        expect(layout.rowCols, tag).toBe(3);
        expect(layout.rowUseRow, tag).toBeGreaterThan(4);
        expect(layout.watchEn, tag).toBe("none");
        expect(layout.tierFamily, tag).toBe("none");
        expect(layout.guardCols, tag).toBe(1);
        expect(layout.readCols, tag).toBe(1);
        expect(layout.watchFootPadding, tag).toBe("14px");
        expect(layout.deckFootPadding, tag).toBe("14px");
      }
      expect(layout.bandGap, `${tag} 波段与频率间距`).toBeGreaterThan(2);
      expect.soft(layout.flagGap, `${tag} 单位与旗标间距`).toBeGreaterThanOrEqual(6);
      expect(layout.flagOverhang, `${tag} 旗标超出频道行`).toBeLessThanOrEqual(1);
      if (width < 720) {
        expect(layout.rowUseSpan, tag).toBeCloseTo(layout.rowWidth, 0);
      }
      if (locale === "zh") {
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风常用频率：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openFrequencies(page, { theme, locale });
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

test("像素风常用频率：保留旧版六张列表卡与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/frequencies");
  await expect(page.getByRole("heading", { name: "常用频率" })).toBeVisible();
  await expect(page.locator(".md-fr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("2182 kHz");
  expect(mainText).toContain("海上遇险与呼叫（话音）");
  expect(mainText).toContain("短波业余电台应避免在 IARU 信标工作频率 ±500Hz 范围内发射。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Socorro y llamada marítimos (fonía)");
  await expect(page.locator(".md-fr-page")).toHaveCount(0);
});
