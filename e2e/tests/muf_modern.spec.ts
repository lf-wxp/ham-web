import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page, Route } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风传播预测（`/muf`，S9 传播预测台 FORECAST DESK）。
 *
 * 覆盖：页头派生计数（10 波段 × 24 时刻 · 4 概念 · 4 条建议）与 340px 频率闸门（窄屏三段尺）/
 * 01 开窗矩阵（太阳活动状态带、4 项参数、10 × 24 矩阵、路径 / 选中格 / 推荐侧栏、逐时曲线）/
 * 02 点对点（按需请求、失败态、10 条波段）/ 03 核心概念 / 04 波段选择建议 /
 * 三语与各档宽度不溢出 / 深浅色 axe 与标题顺序；像素风保留旧版热力卡。
 */

type Locale = "zh" | "en" | "es";

const NOW = new Date("2026-11-10T12:00:00Z");
const WIDTHS = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 360, 320];

const CONCEPTS = [
  {
    no: "01",
    en: "MAXIMUM USABLE FREQUENCY",
    term: "MUF 最高可用频率",
    text: "电离层能反射回地面的最高频率，高于它信号穿透电离层。",
    key: "高于它 → 穿透",
    tone: "blue",
  },
  {
    no: "02",
    en: "LOWEST USABLE FREQUENCY",
    term: "LUF 最低可用频率",
    text: "能被接收的最低频率，低于它信号被吸收或噪声淹没。",
    key: "低于它 → 吸收 / 噪声",
    tone: "gold",
  },
  {
    no: "03",
    en: "OPTIMUM WORKING FREQUENCY",
    term: "OWF 最佳工作频率",
    text: "约为 MUF 的 85%，最可靠的通信频率。",
    key: "MUF × 85%",
    tone: "accent",
  },
  {
    no: "04",
    en: "PREDICTION ENGINE",
    term: "VOACAP",
    text: "业界常用的传播预测软件，输入两端位置与时间预测可用波段。",
    key: "两端位置 + 时间",
    tone: "green",
  },
] as const;

const ADVICE = [
  {
    no: "01",
    cond: "白天 · 高太阳活动",
    en: "DAY / HIGH SFI",
    bands: ["15m", "10m"],
    text: "15m、10m 等高波段开放良好。",
    tone: "gold",
  },
  {
    no: "02",
    cond: "夜间",
    en: "NIGHT",
    bands: ["40m", "80m"],
    text: "40m、80m 等低波段更适合远距离。",
    tone: "blue",
  },
  {
    no: "03",
    cond: "日出日落",
    en: "GRAY LINE",
    bands: ["各波段"],
    text: "各波段的黄金时间，传播变化快。",
    tone: "accent",
  },
  {
    no: "04",
    cond: "太阳活动低年",
    en: "LOW SFI YEAR",
    bands: ["160m", "80m", "40m"],
    text: "低波段（160m/80m/40m）更可靠，高波段受限。",
    tone: "green",
  },
] as const;

/** `/api/voacap` 样本响应（服务端按 `HF_BANDS` 自低到高返回，页面展示自高到低）。 */
const VOACAP_BANDS = [
  { band: "160m", freq_mhz: 1.8, usable: false, reliability: 0 },
  { band: "80m", freq_mhz: 3.6, usable: true, reliability: 0.18 },
  { band: "60m", freq_mhz: 5.3, usable: true, reliability: 0.44 },
  { band: "40m", freq_mhz: 7.1, usable: true, reliability: 0.68 },
  { band: "30m", freq_mhz: 10.1, usable: true, reliability: 0.82 },
  { band: "20m", freq_mhz: 14.1, usable: true, reliability: 0.93 },
  { band: "17m", freq_mhz: 18.1, usable: true, reliability: 0.77 },
  { band: "15m", freq_mhz: 21.1, usable: true, reliability: 0.61 },
  { band: "12m", freq_mhz: 24.9, usable: true, reliability: 0.47 },
  { band: "10m", freq_mhz: 28.4, usable: true, reliability: 0.89 },
] as const;

function voacapBody(localHour: number | null) {
  return {
    distance_km: 8147,
    bearing_deg: 320,
    fo_f2: 11.4,
    muf: 36.5,
    bands: VOACAP_BANDS,
    hour_utc: localHour === null ? null : 10,
    mid_lon: 58,
    local_hour: localHour,
    diurnal: localHour === null ? 1 : 0.94,
  };
}

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "../..", path), "utf8"));
}

const KNOWLEDGE: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/knowledge.json"),
  en: readJson("data/i18n/en/knowledge.json"),
  es: readJson("data/i18n/es/knowledge.json"),
};
const RADIO: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/radio.json"),
  en: readJson("data/i18n/en/radio.json"),
  es: readJson("data/i18n/es/radio.json"),
};
const TOOLS: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/tools.json"),
  en: readJson("data/i18n/en/tools.json"),
  es: readJson("data/i18n/es/tools.json"),
};
const LOG: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/log.json"),
  en: readJson("data/i18n/en/log.json"),
  es: readJson("data/i18n/es/log.json"),
};
const SHELL: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/shell.json"),
  en: readJson("data/i18n/en/shell.json"),
  es: readJson("data/i18n/es/shell.json"),
};
const COMMON: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/common.json"),
  en: readJson("data/i18n/en/common.json"),
  es: readJson("data/i18n/es/common.json"),
};
const EXAM: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/exam.json"),
  en: readJson("data/i18n/en/exam.json"),
  es: readJson("data/i18n/es/exam.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/muf.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/muf.json") as Record<string, string>,
};

function fill(template: string, args: string[]): string {
  let i = 0;
  return template.replace(/\{\}/g, () => args[i++] ?? "{}");
}

function pluralText(entry: unknown, count: number): string {
  if (typeof entry === "string") return entry;
  return (entry as Record<string, string>)[count === 1 ? "one" : "other"] ?? "";
}

function copy(locale: Locale) {
  const k = KNOWLEDGE[locale];
  const r = RADIO[locale];
  const t = TOOLS[locale];
  const c = COMMON[locale];
  const count = (key: string, n: number, args = [`${n}`]) =>
    fill(pluralText(k[key], n), args);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [`${n}`]);
  const pair = (l: string, r_: string) => fill(String(c["common.pair"]), [l, r_]);
  const bandCount = (n: number) => count("knowledge.au-band-count", n);
  const hourCount = (n: number) => count("knowledge.muf-hour-count", n);
  const bandHour = `${bandCount(10)} × ${hourCount(24)}`;
  return {
    title: String(SHELL[locale]["shell.propagation-forecast"]),
    subtitle: String(t["tools.muf-luf-optimum-working"]),
    kicker: String(k["knowledge.muf-kicker"]),
    suffix: String(k["knowledge.muf-title-en"]),
    headCount: [
      bandHour,
      count("knowledge.mdm-concept-count", 4),
      count("knowledge.muf-advice-count", 4),
    ].join(" · "),
    scope: String(k["knowledge.muf-scope"]),
    tagLocal: String(k["knowledge.muf-tag-local"]),
    tagApi: String(k["knowledge.muf-tag-api"]),
    gateTitle: String(k["knowledge.muf-gate-title"]),
    gateMeta: bandCount(10),
    legend: [
      String(k["knowledge.muf-gate-legend-luf"]),
      String(k["knowledge.muf-gate-legend-owf"]),
      String(k["knowledge.muf-gate-legend-muf"]),
    ],
    gateNote: count("knowledge.muf-gate-note", 10),
    liteAria: String(k["knowledge.muf-lite-aria"]),
    lite: [
      String(k["knowledge.muf-lite-luf"]),
      String(k["knowledge.muf-lite-owf"]),
      String(k["knowledge.muf-lite-muf"]),
    ],
    matrixTitle: String(k["knowledge.muf-matrix-title"]),
    matrixMeta: pair(bandHour, String(k["knowledge.muf-local-calc"])),
    intro: String(t["tools.running-the-prediction-for"]),
    fetching: String(t["tools.fetching-live-solar-activity"]),
    unavailable: String(t["tools.live-solar-data-unavailable"]),
    updateSsn: String(t["tools.update-ssn-from-live"]),
    solarLine: (sfi: string, ssn: string, a: string, kv: string) =>
      fill(String(c["common.live-solar-activity-source"]), [sfi, ssn, a, kv]),
    geomag: (kv: string) =>
      fill(String(c["common.geomagnetically-active-k-high"]), [kv]),
    matrixAria: count("knowledge.muf-matrix-aria", 10),
    scrollAria: String(k["knowledge.muf-scroll-aria"]),
    matrixFoot: count("knowledge.muf-matrix-foot", 24),
    p2pTitle: String(k["knowledge.muf-p2p-title"]),
    p2pMeta: String(k["knowledge.muf-p2p-meta"]),
    p2pIntro: String(t["tools.enter-both-grids-month"]),
    p2pFoot: String(k["knowledge.muf-p2p-foot"]),
    pathTitle: String(k["knowledge.muf-path-title"]),
    cellTitle: String(k["knowledge.muf-cell-title"]),
    recoTitle: String(k["knowledge.muf-reco-title"]),
    recoMeta: String(k["knowledge.muf-reco-meta"]),
    viewingLabel: String(k["knowledge.muf-viewing-label"]),
    readDistance: String(k["knowledge.muf-read-distance"]),
    readLocal: String(k["knowledge.muf-read-local"]),
    readBearing: String(k["knowledge.eme-read-az"]),
    conceptsTitle: String(k["knowledge.muf-concepts-title"]),
    conceptsMeta: itemCount(4),
    conceptsFoot: String(k["knowledge.muf-concepts-foot"]),
    adviceTitle: String(k["knowledge.muf-advice-title"]),
    adviceMeta: pair(itemCount(4), String(k["knowledge.muf-advice-meta-tail"])),
    adviceFoot: String(k["knowledge.muf-advice-foot"]),
    p2pBandsAria: count("knowledge.muf-p2p-bands-aria", 10),
    stationGrid: String(LOG[locale]["log.station-grid"]),
    theirGrid: String(LOG[locale]["log.their-grid"]),
    txGrid: String(r["radio.transmit-grid"]),
    rxGrid: String(r["radio.receive-grid"]),
    month: String(r["radio.month"]),
    ssn: String(r["radio.sunspot-number"]),
    bestWindow: String(t["tools.best-window"]),
    forecast: String(r["radio.forecast"]),
    forecasting: String(r["radio.forecasting"]),
    forecastUnavailable: String(r["radio.forecast-unavailable-make-sure"]),
    gridError: String(r["radio.enter-maidenhead-grids-of"]),
    tooShort: String(t["tools.enter-at-least-a"]),
    badGrid: String(t["tools.unrecognised-grid-format-check"]),
    clickCell: String(t["tools.click-a-cell-in"]),
    outOfWindow: String(t["tools.this-band-is-outside"]),
    noUsable: String(t["tools.no-usable-band-at"]),
    jump: (hh: string) => fill(String(t["tools.jump-to-the-best"]), [hh]),
    hourAria: String(t["tools.hour-to-view-utc"]),
    curveLabel: String(t["tools.hourly-muf-luf-blue"]),
    curveAria: String(t["tools.hourly-muf-and-luf"]),
    usable: (pct: string) => fill(String(r["radio.usable"]), [pct]),
    unusable: String(r["radio.unusable"]),
    localTime: (hh: string, mm: string, pct: string) =>
      fill(String(t["tools.local-time-at-the"]), [hh, mm, pct]),
    noTime: String(t["tools.no-time-specified-estimated"]),
    pair,
    increase: String(c["common.increase"]),
    decrease: String(c["common.decrease"]),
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

type SolarMode = "live" | "offline" | "geomag" | "delayed";

async function openMuf(
  page: Page,
  opts: {
    locale?: Locale;
    theme?: "dark" | "light";
    solar?: SolarMode;
    voacap?: (route: Route) => Promise<void>;
    at?: Date;
  } = {},
) {
  const { locale = "zh", theme = "dark", solar = "live", voacap, at = NOW } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  let releaseSolar: (() => void) | undefined;
  const solarGate = solar === "delayed"
    ? new Promise<void>((resolve) => {
        releaseSolar = resolve;
      })
    : Promise.resolve();
  await page.route("**/api/solar*", async (route) => {
    if (solar === "offline") {
      await route.fulfill({ status: 503, body: "unavailable" });
      return;
    }
    await solarGate;
    const payload = solar === "geomag" || solar === "delayed"
      ? { solar_flux: 180, a_index: 12, k_index: 5, sunspots: 150 }
      : { solar_flux: 141, a_index: 8, k_index: 2, sunspots: 100 };
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  });
  if (voacap) await page.route("**/api/voacap*", voacap);
  await page.clock.setFixedTime(at);
  await page.goto("/muf");
  await expect(page.locator(".md-muf-page")).toBeVisible();
  await expect(page.locator(".md-muf-matrix")).toBeVisible();
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
  return { releaseSolar: () => releaseSolar?.() };
}

async function revealAll(page: Page) {
  for (const selector of [".md-muf-p2p", ".md-muf-concepts", ".md-muf-advice"]) {
    const panel = page.locator(selector);
    await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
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

test("现代风传播预测：页头闸门与 01 开窗矩阵", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMuf(page);
  const c = copy("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: c.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
  await expect(page.locator(".md-muf-title-en")).toHaveText(c.suffix);
  await expect(page.locator(".md-muf-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-muf-count")).toHaveText(c.headCount);
  await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
  await expect(page.locator(".md-muf-scope")).toHaveText(c.scope);
  // 设计签名徽标不进产品页；页头只保留读者向的数据路径标签。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);
  await expect(page.locator(".md-muf-tag")).toHaveText([c.tagLocal, c.tagApi]);

  // 页头右栏：340px 频率闸门 + 三段图例 + 读图注；窄屏三段尺此时隐藏。
  const sideWidth = (await page.locator(".md-muf-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  await expect(page.locator(".md-muf-gate")).toBeVisible();
  await expect(page.locator(".md-muf-gate-lite")).toHaveCSS("display", "none");
  await expect(page.locator(".md-muf-gate-head > span")).toHaveText([c.gateTitle, c.gateMeta]);
  const gateSvg = page.locator(".md-muf-gate-svg");
  expect(await gateSvg.getAttribute("aria-hidden")).toBe("true");
  expect(await gateSvg.getAttribute("preserveAspectRatio")).toBeNull();
  await expect(gateSvg).toHaveAttribute("viewBox", "0 0 340 150");
  const gateBox = await gateSvg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const m = (el as SVGGraphicsElement).getScreenCTM();
    return { h: box.height, sx: m ? Math.abs(m.a) : 0, sy: m ? Math.abs(m.d) : 0 };
  });
  expect(gateBox.h).toBeLessThanOrEqual(144.5);
  expect(gateBox.sx).toBeCloseTo(gateBox.sy, 2);
  await expect(gateSvg.locator(".md-muf-gate-band")).toHaveCount(3);
  await expect(gateSvg.locator(".md-muf-gate-dot")).toHaveCount(10);
  await expect(gateSvg.locator(".md-muf-gate-dot--low")).toHaveCount(4);
  await expect(gateSvg.locator(".md-muf-gate-line")).toHaveCount(3);
  // 由两端波段刻点反推频率，避免把 LUF 当成 0 MHz。
  const gateMHz = await gateSvg.evaluate((svg) => {
    const dots = Array.from(svg.querySelectorAll("circle.md-muf-gate-dot"), (dot) =>
      Number(dot.getAttribute("cx")),
    );
    const left = Math.min(...dots);
    const span = Math.max(...dots) - left;
    return Array.from(svg.querySelectorAll<SVGPathElement>(".md-muf-gate-line"), (line) =>
      1.8 + (line.getBBox().x - left) * (28.4 - 1.8) / span,
    );
  });
  expect(gateMHz[2]).toBeCloseTo(26.8, 1);
  expect(gateMHz[1]).toBeCloseTo(0.85 * gateMHz[2], 1);
  await expect(gateSvg.locator(".md-muf-gate-label")).toHaveText(["LUF", "OWF", "MUF"]);
  await expect(gateSvg.locator(".md-muf-gate-scale")).toHaveText(["1.8", "28.4 MHz"]);
  await expect(page.locator(".md-muf-gate-legend span")).toHaveText(c.legend);
  await expect(page.locator(".md-muf-gate-note")).toHaveText(c.gateNote);
  const lite = page.locator(".md-muf-gate-lite");
  await expect(lite).toHaveAttribute("role", "group");
  await expect(lite).toHaveAttribute("aria-label", c.liteAria);
  await expect(lite.locator("i")).toHaveText(["LUF", "OWF", "MUF"]);
  await expect(lite.locator("b")).toHaveText(c.lite);

  // 01 面板：口径 / 说明 / 太阳活动状态带 / 四列参数。
  const matrix = page.locator(".md-muf-matrix");
  await expect(matrix).toHaveAttribute("aria-labelledby", "md-muf-matrix-title");
  const matrixTitle = matrix.locator(".md-panel-head-title");
  await expect(matrixTitle).toHaveText(c.matrixTitle);
  await expect(matrixTitle).toHaveJSProperty("tagName", "H2");
  await expect(matrix.locator(".md-panel-head-meta")).toHaveText(c.matrixMeta);
  await expect(matrix.locator(".md-muf-intro")).toHaveText(c.intro);
  await expect(matrix.locator(".md-muf-solar-line")).toHaveText(c.solarLine("141", "100", "8", "2"));
  await expect(matrix.locator(".md-muf-solar-warn")).toHaveCount(0);
  await expect(matrix.getByRole("button", { name: c.updateSsn })).toBeVisible();
  await expect(page.locator(".md-muf-form .md-field-label")).toHaveText([
    c.stationGrid,
    c.theirGrid,
    c.month,
    c.ssn,
  ]);
  const heatInputs = page.locator(".md-muf-form input");
  await expect(heatInputs).toHaveCount(4);
  await expect(heatInputs.nth(0)).toHaveValue("OM89");
  await expect(heatInputs.nth(1)).toHaveValue("IO91");
  await expect(heatInputs.nth(2)).toHaveValue("10");
  await expect(heatInputs.nth(3)).toHaveValue("100");

  // 10 波段 × 24 时刻：10m 在最上、160m 在最下；每格 24px 高，可点击。
  const heat = page.locator(".md-muf-heat");
  await expect(heat).toHaveAttribute("role", "group");
  await expect(heat).toHaveAttribute("aria-label", c.matrixAria);
  const scroll = heat.locator(".md-muf-heat-scroll");
  await expect(scroll).toHaveAttribute("role", "region");
  await expect(scroll).toHaveAttribute("tabindex", "0");
  await expect(scroll).toHaveAttribute("aria-label", c.scrollAria);
  await expect(page.locator(".md-muf-cell")).toHaveCount(240);
  await expect(page.locator('button[aria-label^="20m · "]')).toHaveCount(24);
  await expect(page.locator('button[aria-label^="10m · "]')).toHaveCount(24);
  await expect(page.locator(".md-muf-hlabel")).toHaveCount(10);
  await expect(page.locator(".md-muf-hlabel").first()).toHaveText("10m");
  await expect(page.locator(".md-muf-hlabel").last()).toHaveText("160m");
  const hourHeads = await page.locator(".md-muf-hhead .md-muf-hcells span").allTextContents();
  expect(hourHeads).toHaveLength(24);
  expect(hourHeads.filter(Boolean)).toEqual(["00", "03", "06", "09", "12", "15", "18", "21"]);
  const cellBox = await page.locator(".md-muf-cell").first().boundingBox();
  expect(Math.round(cellBox!.height)).toBe(24);
  expect(cellBox!.width).toBeGreaterThanOrEqual(24);
  const levels = await page
    .locator(".md-muf-cell")
    .evaluateAll((els) => Array.from(new Set(els.map((el) => el.getAttribute("data-level")))).sort());
  for (const level of levels) expect(["none", "l1", "l2", "l3", "l4"]).toContain(level);
  expect(levels).toContain("l4");
  await expect(page.locator(".md-muf-cell[data-on='1']")).toHaveCount(0);
  // 160m 参考频率 1.8 MHz 等于 LUF 夜间下限，整行恒为 0（模型真实结果，不伪造绿格）。
  await expect(page.locator('button[aria-label^="160m · "][data-level="none"]')).toHaveCount(24);

  // 时刻控制：跳到最佳时刻 + 查看时刻 + 0–23 滑杆。
  await expect(matrix.getByRole("button", { name: /跳到最佳时刻/ })).toBeVisible();
  await expect(page.locator(".md-muf-time-label")).toHaveText("查看时刻 12:00 UTC");
  const slider = page.locator('input[aria-label="查看时刻 UTC"]');
  await expect(slider).toHaveValue("12");
  await expect(slider).toHaveAttribute("aria-valuetext", "12:00 UTC");

  // 侧栏：路径 5 项 + 未选格提示 + 推荐前 4。
  const side = page.locator(".md-muf-side");
  await expect(side.locator(".md-muf-block-head").first().locator("span")).toHaveText([
    c.pathTitle,
    "12:00 UTC",
  ]);
  await expect(side.locator(".md-muf-side-block").first().locator(".md-muf-path-read i")).toHaveText([
    c.readDistance,
    c.readBearing,
    c.readLocal,
    "MUF",
    "LUF",
  ]);
  const reads = side.locator(".md-muf-side-block").first().locator(".md-muf-path-read b");
  await expect(reads.nth(0)).toHaveText("8251");
  await expect(reads.nth(1)).toHaveText("325");
  await expect(reads.nth(2)).toHaveText(/^\d{1,2}\.\d$/);
  await expect(reads.nth(3)).toHaveText(/^\d{1,2}\.\d$/);
  await expect(reads.nth(4)).toHaveText(/^\d{1,2}\.\d$/);
  await expect(side.locator('[data-slot="muf-cell"] .md-muf-cellread-note')).toHaveText(c.clickCell);
  await expect(side.locator(".md-muf-reco .md-muf-block-head > span")).toHaveText([
    c.recoTitle,
    c.recoMeta,
  ]);
  const recoBars = side.locator(".md-muf-reco .md-muf-bar");
  await expect(recoBars).toHaveCount(4);
  await expect(recoBars.locator(".md-muf-bar-band")).toHaveText(["15m", "17m", "20m", "12m"]);
  const recoPct = (await recoBars.locator(".md-muf-bar-read").allTextContents()).map((text) =>
    Number(text.match(/(\d+)%/)?.[1]),
  );
  expect(recoPct).toEqual([...recoPct].sort((a, b) => b - a));
  for (const bar of await recoBars.all()) {
    await expect(bar.locator(".md-muf-bar-read")).toHaveText(/^可用 · \d+%$/);
  }

  // 逐时曲线与脚注。
  const curve = page.locator(".md-muf-curve");
  await expect(curve.locator(".md-muf-curve-head > span")).toHaveText([c.curveLabel, "MHz"]);
  const curveSvg = curve.getByRole("img", { name: c.curveAria });
  expect(await curveSvg.getAttribute("preserveAspectRatio")).toBeNull();
  const curveCheck = await curve.evaluate((el) => {
    const svg = el.querySelector<SVGGraphicsElement>(".md-muf-curve-svg")!;
    const box = svg.getBoundingClientRect();
    const vb = (svg.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
    const m = svg.getScreenCTM();
    return {
      height: box.height,
      width: box.width,
      left: box.left,
      vb,
      sx: m ? Math.abs(m.a) : 0,
      sy: m ? Math.abs(m.d) : 0,
    };
  });
  expect(Math.round(curveCheck.height)).toBe(132);
  expect(curveCheck.vb[3]).toBe(132);
  expect(curveCheck.vb[2]).toBeCloseTo(curveCheck.width, 1);
  expect(curveCheck.sx).toBeCloseTo(curveCheck.sy, 1);
  const mufD = (await curveSvg.locator(".md-muf-curve-muf").getAttribute("d"))!;
  const lufD = (await curveSvg.locator(".md-muf-curve-luf").getAttribute("d"))!;
  expect(mufD).toMatch(/^M 20\.0 /);
  expect(lufD).toMatch(/^M 20\.0 /);
  // 24 个小时间隔，次日 00:00 回到首个采样值。日落后相邻整点可能都在夜间下限。
  const mufPoints = mufD.slice(2).split(" L ").map((pair) => pair.split(" ").map(Number));
  expect(mufPoints).toHaveLength(25);
  expect(mufPoints[24][1]).toBeCloseTo(mufPoints[0][1], 1);
  const lufPoints = lufD.slice(2).split(" L ").map((pair) => pair.split(" ").map(Number));
  expect(lufPoints).toHaveLength(25);
  expect(lufPoints[24][1]).toBeCloseTo(lufPoints[0][1], 1);
  const curveWidth = curveCheck.vb[2];
  for (const [hour, point] of mufPoints.entries()) {
    expect(point[0]).toBeCloseTo(20 + ((curveWidth - 40) * hour) / 24, 0);
    expect(point[1]).toBeGreaterThanOrEqual(18);
    expect(point[1]).toBeLessThanOrEqual(114);
  }
  const keep = (await curveSvg.locator(".md-muf-curve-mark").getAttribute("d"))!;
  const keepX = Number(keep.match(/^M(\d+(?:\.\d+)?) /)?.[1]);
  expect(keepX).toBeCloseTo(20 + ((curveWidth - 40) * 12) / 24, 0);
  await expect(curve.locator(".md-muf-curve-axis span")).toHaveText([
    "00:00", "06:00", "12:00", "18:00", "24:00",
  ]);
  // 刻度中心与曲线整点横坐标对齐（00 / 06 / 12 / 18 / 24 时）。
  const tickOffsets = await curve.evaluate((el) => {
    const svg = el.querySelector(".md-muf-curve-svg")!;
    const box = svg.getBoundingClientRect();
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".md-muf-curve-axis span"));
    return spans.map((span, index) => {
      const range = document.createRange();
      range.selectNodeContents(span);
      const rect = range.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      return Math.abs(center - (box.left + 20 + ((box.width - 40) * index) / 4));
    });
  });
  for (const offset of tickOffsets) expect(offset).toBeLessThanOrEqual(1);
  await expect(matrix.locator(".md-muf-panel-foot")).toHaveText(c.matrixFoot);
  await expect(page.locator(".md-muf-page")).not.toContainText("{}");
  await expect(page.locator(".md-muf-page")).not.toContainText("undefined");
});

test("现代风传播预测：矩阵选格、时刻滑杆与非法网格", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMuf(page);
  const c = copy("zh");

  // 点选 20m × 12:00 UTC：选中格读数与侧栏同步。
  await page.locator('button[aria-label^="20m · 12:00 UTC"]').click();
  const chosen = page.locator('button[aria-label^="20m · 12:00 UTC"]');
  await expect(chosen).toHaveAttribute("aria-pressed", "true");
  await expect(chosen).toHaveAttribute("data-on", "1");
  await expect(page.locator(".md-muf-cell[data-on='1']")).toHaveCount(1);
  const cell = page.locator('[data-slot="muf-cell"]');
  await expect(cell.locator(".md-muf-block-head > span")).toHaveText([c.cellTitle, "20m · 12:00"]);
  await expect(cell.locator(".md-muf-cellread-main b")).toHaveText("14.100");
  await expect(cell.locator(".md-muf-cellread-main i")).toHaveText("MHz");
  await expect(cell.locator(".md-muf-cellread-rel")).toHaveText(/^\d+%$/);
  const kv = cell.locator(".md-muf-cellread-kv span");
  await expect(kv).toHaveCount(3);
  const kvText = await kv.allTextContents();
  expect(kvText[0]).toMatch(/^MUF \d+\.\d$/);
  expect(kvText[1]).toMatch(/^LUF \d+\.\d$/);
  expect(kvText[2]).toMatch(/^OWF \d+\.\d$/);
  const muf = Number(kvText[0].slice(4));
  const luf = Number(kvText[1].slice(4));
  const owf = Number(kvText[2].slice(4));
  expect(owf).toBeCloseTo(muf * 0.85, 1);
  expect(owf).toBeLessThanOrEqual(muf);
  expect(luf).toBeLessThan(muf);
  await expect(cell.locator(".md-muf-cellread-note").first()).toHaveText(
    /路径中点地方时 \d+\.\d　｜　跳数 3　｜　单跳 \d+ km　｜　仰角 \d+\.\d°/,
  );
  await expect(cell.locator(".md-muf-cellread-out")).toHaveCount(0);

  // 不可用格（160m）追加提示，可靠度 0%。
  await page.locator('button[aria-label^="160m · 12:00 UTC"]').click();
  await expect(cell.locator(".md-muf-cellread-main b")).toHaveText("1.800");
  await expect(cell.locator(".md-muf-cellread-rel")).toHaveText("0%");
  await expect(cell.locator(".md-muf-cellread-out")).toHaveText(c.outOfWindow);
  await expect(page.locator('button[aria-label^="160m · 12:00 UTC"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // 点选 10m × 03:00 UTC：查看时刻与曲线标记一起移动。
  await page.locator('button[aria-label^="10m · 03:00 UTC"]').click();
  await expect(page.locator(".md-muf-time-label")).toHaveText("查看时刻 03:00 UTC");
  await expect(page.locator(".md-muf-time-label b")).toHaveText("03:00 UTC");
  await expect(cell.locator(".md-muf-block-head > span").nth(1)).toHaveText("10m · 03:00");
  await expect(cell.locator(".md-muf-cellread-main b")).toHaveText("28.400");
  await expect(page.locator(".md-muf-side .md-muf-block-head").first().locator("span").nth(1)).toHaveText(
    "03:00 UTC",
  );
  await expect(page.locator('input[aria-label="查看时刻 UTC"]')).toHaveValue("3");

  // 滑杆拨到 00:00 UTC：选中波段保持，读数与曲线标记跟随。
  const slider = page.locator('input[aria-label="查看时刻 UTC"]');
  await slider.fill("0");
  await expect(page.locator(".md-muf-time-label")).toHaveText("查看时刻 00:00 UTC");
  await expect(cell.locator(".md-muf-block-head > span").nth(1)).toHaveText("10m · 00:00");
  await expect(page.locator(".md-muf-curve-mark")).toHaveAttribute("d", "M20.0 18V114");

  // 跳到最佳时刻：按钮文案、滑杆与曲线标记一致。
  const jump = page.getByRole("button", { name: /跳到最佳时刻/ });
  const bestHour = Number((await jump.innerText()).match(/（(\d{2}):00 UTC）/)?.[1]);
  expect(Number.isInteger(bestHour) && bestHour >= 0 && bestHour <= 23).toBe(true);
  await jump.click();
  await expect(page.locator(".md-muf-time-label")).toHaveText(
    `查看时刻 ${String(bestHour).padStart(2, "0")}:00 UTC`,
  );
  await expect(slider).toHaveValue(String(bestHour));
  const curveSvg = page.locator(".md-muf-curve-svg");
  const curveBox = (await curveSvg.boundingBox())!;
  const marker = (await page.locator(".md-muf-curve-mark").getAttribute("d"))!;
  const markerX = Number(marker.match(/^M(\d+(?:\.\d+)?) /)?.[1]);
  expect(markerX).toBeCloseTo(20 + ((curveBox.width - 40) * bestHour) / 24, 0);

  // 切换查看时刻只更新虚线游标，不重绘预测曲线。
  const mufPath = await page.locator(".md-muf-curve-muf").evaluateHandle((el) => el);
  const mufPathBefore = await mufPath.evaluate((el) => el.getAttribute("d"));
  await slider.fill("23");
  const endX = await page.locator(".md-muf-curve-mark").evaluate((el) =>
    (el as SVGPathElement).getBBox().x,
  );
  expect(endX).toBeCloseTo(20 + (curveBox.width - 40) * 23 / 24, 0);
  await page.locator('button[aria-label^="20m · 06:00 UTC"]').click();
  await expect(slider).toHaveValue("6");
  expect(await mufPath.evaluate((el) => el.isConnected)).toBe(true);
  expect(await page.locator(".md-muf-curve-muf").getAttribute("d")).toBe(mufPathBefore);
  await mufPath.dispose();

  // 矩阵参数的触屏步进：月份 ±1、太阳黑子数 ±10，并在上下限夹紧。
  const heat = page.locator(".md-muf-matrix");
  const monthGroup = heat.locator(".md-muf-form .md-step-group").nth(0);
  const ssnGroup = heat.locator(".md-muf-form .md-step-group").nth(1);
  const monthInput = monthGroup.locator("input");
  const ssnStepperInput = ssnGroup.locator("input");
  await expect(monthGroup.getByRole("button")).toHaveCount(2);
  await expect(ssnGroup.getByRole("button")).toHaveCount(2);
  const mufRead = heat.locator(".md-muf-path-read b").nth(3);
  const beforeStep = await mufRead.innerText();
  await monthGroup.getByRole("button", { name: c.increase }).click();
  await expect(monthInput).toHaveValue("11");
  await expect(mufRead).not.toHaveText(beforeStep);
  await monthGroup.getByRole("button", { name: c.decrease }).click();
  await expect(monthInput).toHaveValue("10");
  await monthInput.fill("12");
  await monthGroup.getByRole("button", { name: c.increase }).click();
  await expect(monthInput).toHaveValue("12");
  await monthInput.fill("1");
  await monthGroup.getByRole("button", { name: c.decrease }).click();
  await expect(monthInput).toHaveValue("1");
  await monthInput.fill("10");
  await ssnStepperInput.fill("390");
  await ssnGroup.getByRole("button", { name: c.increase }).click();
  await expect(ssnStepperInput).toHaveValue("400");
  await ssnGroup.getByRole("button", { name: c.increase }).click();
  await expect(ssnStepperInput).toHaveValue("400");
  await ssnStepperInput.fill("5");
  await ssnGroup.getByRole("button", { name: c.decrease }).click();
  await expect(ssnStepperInput).toHaveValue("0");
  await ssnStepperInput.fill("100");
  await ssnGroup.getByRole("button", { name: c.increase }).click();
  await expect(ssnStepperInput).toHaveValue("110");
  await expect(mufRead).not.toHaveText(beforeStep);
  await ssnGroup.getByRole("button", { name: c.decrease }).click();
  await expect(ssnStepperInput).toHaveValue("100");
  await expect(mufRead).toHaveText(beforeStep);
  await heat.getByLabel(c.month).fill("1");
  await expect(mufRead).not.toHaveText(beforeStep);
  await heat.getByLabel(c.ssn).fill("200");
  await expect(heat.getByLabel(c.month)).toHaveValue("1");
  await expect(heat.getByLabel(c.ssn)).toHaveValue("200");
  await heat.getByLabel(c.month).fill("10");
  await heat.getByLabel(c.ssn).fill("100");

  // 合法网格被改坏：先提示至少 4 位，再提示格式无法识别；矩阵与侧栏不画。
  const rx = heat.getByLabel(c.theirGrid);
  await rx.fill("XX");
  await expect(rx).toHaveAttribute("aria-invalid", "true");
  await expect(heat.getByRole("status")).toHaveText(c.tooShort);
  await expect(page.locator(".md-muf-cell")).toHaveCount(0);
  await expect(page.locator(".md-muf-body")).toHaveCount(0);
  await expect(page.locator(".md-muf-curve")).toHaveCount(0);
  await rx.fill("ZZZZ");
  await expect(rx).toHaveAttribute("aria-invalid", "true");
  await expect(heat.getByRole("status")).toHaveText(c.badGrid);
  await rx.fill("IO91");
  await expect(rx).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(".md-muf-cell")).toHaveCount(240);
  await expect(heat.getByRole("status")).toHaveCount(0);
});

test("现代风传播预测：取不到实时太阳活动时按手动值计算", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const c = copy("zh");
  await openMuf(page, { solar: "offline" });
  const matrix = page.locator(".md-muf-matrix");
  await expect(matrix.locator(".md-muf-solar-note")).toHaveText(c.unavailable);
  await expect(matrix.getByRole("button", { name: c.updateSsn })).toHaveCount(0);
  await expect(page.locator(".md-muf-cell")).toHaveCount(240);
  await expect(matrix.locator(".md-muf-form input").nth(3)).toHaveValue("100");
});

test("现代风传播预测：实时太阳活动、地磁警示与更新 SSN", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const c = copy("zh");
  const opened = await openMuf(page, { solar: "delayed" });
  const matrix = page.locator(".md-muf-matrix");
  await expect(matrix.locator(".md-muf-solar-note")).toHaveText(c.fetching);
  opened.releaseSolar!();
  await expect(matrix.locator(".md-muf-solar-line")).toHaveText(c.solarLine("180", "150", "12", "5"));
  await expect(matrix.locator(".md-muf-solar-warn")).toHaveText(c.geomag("5"));
  const update = matrix.getByRole("button", { name: c.updateSsn });
  await expect(update).toBeVisible();
  const ssnInput = matrix.getByLabel(c.ssn);
  await expect(ssnInput).toHaveValue("150");
  await ssnInput.fill("60");
  await expect(ssnInput).toHaveValue("60");
  await update.click();
  await expect(ssnInput).toHaveValue("150");
  await expect(matrix.locator(".md-muf-solar-note")).toHaveCount(0);
});

test("现代风传播预测：02 点对点按需请求与结果", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const c = copy("zh");
  const seen: URL[] = [];
  const pending: { route: Route; url: URL }[] = [];
  let mode: "fail" | "hold" | "ok" = "fail";
  await openMuf(page, {
    solar: "live",
    voacap: async (route) => {
      const url = new URL(route.request().url());
      seen.push(url);
      if (mode === "fail") {
        await route.fulfill({ status: 503, body: "unavailable" });
        return;
      }
      if (mode === "hold") {
        pending.push({ route, url });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(voacapBody(url.searchParams.get("hour") === null ? null : 13 + 52 / 60)),
      });
    },
  });
  const fulfillPending = async (index: number, body: unknown) => {
    await pending[index].route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  };
  await revealAll(page);
  const panel = page.locator(".md-muf-p2p");
  await expect(panel).toHaveAttribute("aria-labelledby", "md-muf-p2p-title");
  const pTitle = panel.locator(".md-panel-head-title");
  await expect(pTitle).toHaveText(c.p2pTitle);
  await expect(pTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(c.p2pMeta);
  await expect(panel.locator(".md-muf-intro")).toHaveText(c.p2pIntro);
  await expect(panel.locator(".md-muf-p2p-form .md-field-label")).toHaveText([
    c.txGrid,
    c.rxGrid,
    c.month,
    c.ssn,
    c.bestWindow,
  ]);
  const tx = panel.getByLabel(c.txGrid, { exact: true });
  const rx = panel.getByLabel(c.rxGrid, { exact: true });
  const forecast = panel.getByRole("button", { name: c.forecast });
  await expect(forecast).toBeVisible();
  await expect(panel.locator(".md-muf-panel-foot")).toHaveText(c.p2pFoot);
  await expect(panel.locator(".md-muf-p2p-result")).toHaveCount(0);
  // 读者向文案不展示接口路径。
  expect(await page.locator(".md-muf-page").innerText()).not.toContain("/api/");
  expect(await page.locator(".md-muf-scope").innerText()).not.toContain("/api/");

  // 网格不足 4 位：本地拦截，只弹提示，不发请求。
  await forecast.click();
  await expect(page.getByText(c.gridError).first()).toBeVisible();
  expect(seen).toHaveLength(0);

  // 网格格式非法：同样本地拦截，不带进请求；输入框标 aria-invalid。
  await tx.fill("BADX");
  await rx.fill("IO91");
  await expect(tx).toHaveAttribute("aria-invalid", "true");
  await forecast.click();
  await expect(page.getByText(c.gridError).last()).toBeVisible();
  expect(seen).toHaveLength(0);
  await expect(panel.locator(".md-muf-p2p-result")).toHaveCount(0);

  // 合法网格 + 服务不可用：失败只在结果区提示，参数保留，与网格错误不是同一句。
  await tx.fill(" om89 ");
  await rx.fill("io91 ");
  await expect(tx).not.toHaveAttribute("aria-invalid", "true");
  for (const [label, value] of [[c.month, "10"], [c.ssn, "100"]]) {
    const input = panel.getByLabel(label, { exact: true });
    await input.fill("");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(forecast).toBeDisabled();
    await input.fill(value);
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
    await expect(forecast).toBeEnabled();
  }
  await forecast.click();
  await expect(panel.locator(".md-muf-p2p-result")).toContainText(c.forecastUnavailable);
  await expect(panel.locator(".md-muf-p2p-error")).toHaveText(c.forecastUnavailable);
  expect(c.forecastUnavailable).not.toBe(c.gridError);
  await expect(tx).toHaveValue(" om89 ");
  await expect(rx).toHaveValue("io91 ");
  await expect(forecast).toBeEnabled();
  expect(seen).toHaveLength(1);
  expect(seen[0].searchParams.get("tx")).toBe("OM89");
  expect(seen[0].searchParams.get("rx")).toBe("IO91");
  expect(seen[0].searchParams.get("month")).toBe("10");
  expect(seen[0].searchParams.get("ssn")).toBe("100");
  expect(seen[0].searchParams.get("hour")).toBeNull();

  // 请求途中改参：加载中的请求作废，旧响应迟到也不能复活结果。
  const combo = panel.getByRole("combobox", { name: c.bestWindow });
  await combo.click();
  await page.getByRole("option", { name: "10:00 UTC", exact: true }).click();
  await expect(panel.locator(".md-muf-p2p-result")).toHaveCount(0);
  mode = "hold";
  await forecast.click();
  await expect(forecast).toHaveAttribute("aria-busy", "true");
  await expect(forecast).toBeDisabled();
  await expect(forecast).toContainText(c.forecasting);
  await expect.poll(() => pending.length).toBe(1);
  expect(seen).toHaveLength(2);
  await rx.fill("IO92");
  await expect(forecast).toBeEnabled();
  await expect(forecast).toHaveText(c.forecast);
  await expect(forecast).not.toHaveAttribute("aria-busy", "true");
  await expect(panel.locator(".md-muf-p2p-result")).toHaveCount(0);
  await fulfillPending(0, voacapBody(13 + 52 / 60));
  await settleFrames(page);
  await expect(panel.locator(".md-muf-p2p-result")).toHaveCount(0);
  await expect(forecast).toBeEnabled();

  // 改回合法网格重新预测：加载中 → 4 读数 + 地方时句 + 10 条（10m → 160m）。
  await rx.fill("io91 ");
  await forecast.click();
  await expect(forecast).toHaveAttribute("aria-busy", "true");
  await expect(forecast).toBeDisabled();
  await expect.poll(() => pending.length).toBe(2);
  const request = pending[1].url;
  expect(request.searchParams.get("tx")).toBe("OM89");
  expect(request.searchParams.get("rx")).toBe("IO91");
  expect(request.searchParams.get("month")).toBe("10");
  expect(request.searchParams.get("ssn")).toBe("100");
  expect(request.searchParams.get("hour")).toBe("10");
  await fulfillPending(1, voacapBody(13 + 52 / 60));
  const result = panel.locator(".md-muf-p2p-result");
  await expect(result).toBeVisible();
  await expect(forecast).toBeEnabled();
  await expect(forecast).toHaveText(c.forecast);
  await expect(forecast).not.toHaveAttribute("aria-busy", "true");

  await expect(result.locator(".md-muf-p2p-read i")).toHaveText([
    c.readDistance,
    c.readBearing,
    "foF2",
    "MUF",
  ]);
  await expect(result.locator(".md-muf-p2p-read b")).toHaveText(["8147", "320", "11.4", "36.5"]);
  await expect(result.locator(".md-muf-p2p-read em")).toHaveText(["km", "°", "MHz", "MHz"]);
  await expect(result.locator(".md-muf-p2p-local")).toHaveText(c.localTime("13", "52", "94"));
  const bands = result.locator(".md-muf-p2p-bands");
  await expect(bands).toHaveAttribute("role", "group");
  await expect(bands).toHaveAttribute("aria-label", c.p2pBandsAria);
  const bars = bands.locator(".md-muf-bar");
  await expect(bars).toHaveCount(10);
  await expect(bars.locator(".md-muf-bar-band")).toHaveText([
    "10m", "12m", "15m", "17m", "20m", "30m", "40m", "60m", "80m", "160m",
  ]);
  await expect(bars.locator(".md-muf-bar-read")).toHaveText([
    c.usable("89"), c.usable("47"), c.usable("61"), c.usable("77"), c.usable("93"),
    c.usable("82"), c.usable("68"), c.usable("44"), c.usable("18"), c.unusable,
  ]);
  await expect(bars.last()).toHaveAttribute("data-unusable", "1");
  await expect(bars.first()).toHaveAttribute("data-unusable", "0");
  // 条长 = 可靠度：10m 89% 比 12m 47% 长。
  const rails = await bars.locator(".md-muf-bar-rail i").evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().width),
  );
  expect(rails[0]).toBeGreaterThan(rails[1]);
  expect(rails[0]).toBeGreaterThan(0);

  // 修改任一参数后，旧预测立即隐藏（不留与当前参数不符的读数）。
  await tx.fill("OM91");
  await expect(result).toHaveCount(0);
  await tx.fill("OM89");
  await expect(result).toHaveCount(0);

  // 清空最佳时段：请求不带 hour，结果按最佳时段估算句显示。
  await combo.click();
  await page.getByRole("option", { name: c.bestWindow, exact: true }).click();
  mode = "ok";
  await forecast.click();
  await expect.poll(() => seen.length).toBe(4);
  expect(seen.at(-1)!.searchParams.get("hour")).toBeNull();
  await expect(panel.locator(".md-muf-p2p-result")).toBeVisible();
  await expect(panel.locator(".md-muf-p2p-local")).toHaveText(c.noTime);
});

test("现代风传播预测：03 核心概念与 04 波段建议", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMuf(page);
  await revealAll(page);

  const concepts = page.locator(".md-muf-concepts");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-muf-concepts-title");
  await expect(concepts.locator(".md-panel-head-title")).toHaveText("03 核心概念 / CONCEPTS");
  await expect(concepts.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("4 条");
  await expect(concepts.locator(".md-muf-concept")).toHaveCount(4);
  await expect(concepts.locator(".md-muf-concept-no")).toHaveText(CONCEPTS.map((x) => x.no));
  await expect(concepts.locator(".md-muf-concept-en")).toHaveText(CONCEPTS.map((x) => x.en));
  await expect(concepts.locator(".md-muf-concept h3")).toHaveText(CONCEPTS.map((x) => x.term));
  await expect(concepts.locator(".md-muf-concept p")).toHaveText(CONCEPTS.map((x) => x.text));
  await expect(concepts.locator(".md-muf-concept-key")).toHaveText(CONCEPTS.map((x) => x.key));
  expect(
    await concepts.locator(".md-muf-concept").evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONCEPTS.map((x) => x.tone));
  await expect(concepts.locator(".md-muf-concept").first()).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(concepts.locator(".md-muf-owf")).toHaveCount(1);
  const owfCard = concepts.locator(".md-muf-concept").nth(2);
  await expect(owfCard.locator(".md-muf-owf")).toHaveAttribute("aria-hidden", "true");
  await expect(owfCard.locator(".md-muf-owf-axis i")).toHaveText(["MUF 100%", "OWF 85%"]);
  await expect(concepts.locator(".md-muf-panel-foot")).toHaveText(copy("zh").conceptsFoot);

  const advice = page.locator(".md-muf-advice");
  await expect(advice).toHaveAttribute("aria-labelledby", "md-muf-advice-title");
  await expect(advice.locator(".md-panel-head-title")).toHaveText("04 波段选择建议 / BAND ADVICE");
  await expect(advice.locator(".md-panel-head-meta")).toHaveText("4 条 · 条件 → 波段");
  const rows = advice.locator(".md-muf-adv");
  await expect(rows).toHaveCount(4);
  expect(
    await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(ADVICE.map((x) => x.tone));
  await expect(advice.locator(".md-muf-adv-no")).toHaveText(ADVICE.map((x) => x.no));
  await expect(advice.locator(".md-muf-adv-cond")).toHaveText(ADVICE.map((x) => x.cond));
  await expect(advice.locator(".md-muf-adv-en")).toHaveText(ADVICE.map((x) => x.en));
  for (const [index, row] of (await rows.all()).entries()) {
    await expect(row.locator(".md-muf-adv-bands b")).toHaveText([...ADVICE[index].bands]);
    await expect(row.locator("p")).toHaveText(ADVICE[index].text);
  }
  await expect(advice.locator(".md-muf-panel-foot")).toHaveText(copy("zh").adviceFoot);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风传播预测：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const c = copy(locale);
    const tr = dict(locale);
    await openMuf(page, {
      locale,
      solar: "live",
      voacap: async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(voacapBody(13 + 52 / 60)),
        });
      },
    });
    await revealAll(page);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-muf-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-muf-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-muf-scope")).toHaveText(c.scope);
    await expect(page.locator(".md-muf-page")).not.toContainText(/\/api\/|dev-full|backend/i);
    await expect(page.locator(".md-muf-tag")).toHaveText([c.tagLocal, c.tagApi]);
    await expect(page.locator(".md-muf-gate-head > span")).toHaveText([c.gateTitle, c.gateMeta]);
    await expect(page.locator(".md-muf-gate-legend span")).toHaveText(c.legend);
    await expect(page.locator(".md-muf-gate-note")).toHaveText(c.gateNote);
    await expect(page.locator(".md-muf-gate-lite b")).toHaveText(c.lite);
    await expect(page.locator(".md-muf-gate-lite")).toHaveAttribute("aria-label", c.liteAria);

    const matrix = page.locator(".md-muf-matrix");
    await expect(matrix.locator(".md-panel-head-title")).toHaveText(c.matrixTitle);
    await expect(matrix.locator(".md-panel-head-meta")).toHaveText(c.matrixMeta);
    await expect(matrix.locator(".md-muf-intro")).toHaveText(c.intro);
    await expect(matrix.locator(".md-muf-solar-line")).toHaveText(c.solarLine("141", "100", "8", "2"));
    await expect(matrix.getByRole("button", { name: c.updateSsn })).toBeVisible();
    await expect(page.locator(".md-muf-form .md-field-label")).toHaveText([
      c.stationGrid,
      c.theirGrid,
      c.month,
      c.ssn,
    ]);
    await expect(page.locator(".md-muf-side .md-muf-block-head").first().locator("span")).toHaveText([
      c.pathTitle,
      "12:00 UTC",
    ]);
    await expect(page.locator('[data-slot="muf-cell"] .md-muf-cellread-note')).toHaveText(c.clickCell);
    await expect(page.locator(".md-muf-reco .md-muf-block-head > span")).toHaveText([
      c.recoTitle,
      c.recoMeta,
    ]);
    await expect(page.locator(".md-muf-reco .md-muf-bar")).toHaveCount(4);
    await expect(page.locator(".md-muf-curve-head > span")).toHaveText([c.curveLabel, "MHz"]);
    await expect(page.locator(".md-muf-curve-svg")).toHaveAttribute("aria-label", c.curveAria);
    await expect(matrix.locator(".md-muf-panel-foot")).toHaveText(c.matrixFoot);

    // 02 点对点：发一次样本请求把结果区展开，顺带核对译文与 10 条波段。
    const p2p = page.locator(".md-muf-p2p");
    await expect(p2p.locator(".md-panel-head-title")).toHaveText(c.p2pTitle);
    await expect(p2p.locator(".md-panel-head-meta")).toHaveText(c.p2pMeta);
    await expect(p2p.locator(".md-muf-intro")).toHaveText(c.p2pIntro);
    await expect(p2p.locator(".md-muf-p2p-form .md-field-label")).toHaveText([
      c.txGrid,
      c.rxGrid,
      c.month,
      c.ssn,
      c.bestWindow,
    ]);
    await p2p.getByLabel(c.txGrid, { exact: true }).fill("OM89");
    await p2p.getByLabel(c.rxGrid, { exact: true }).fill("IO91");
    await p2p.getByRole("button", { name: c.forecast }).click();
    await expect(p2p.locator(".md-muf-p2p-result")).toBeVisible();
    await expect(p2p.locator(".md-muf-p2p-read i")).toHaveText([
      c.readDistance,
      c.readBearing,
      "foF2",
      "MUF",
    ]);
    await expect(p2p.locator(".md-muf-p2p-local")).toHaveText(c.localTime("13", "52", "94"));
    await expect(p2p.locator(".md-muf-p2p-bands")).toHaveAttribute("aria-label", c.p2pBandsAria);
    await expect(p2p.locator(".md-muf-bar-read")).toHaveText([
      c.usable("89"), c.usable("47"), c.usable("61"), c.usable("77"), c.usable("93"),
      c.usable("82"), c.usable("68"), c.usable("44"), c.usable("18"), c.unusable,
    ]);
    await expect(p2p.locator(".md-muf-panel-foot")).toHaveText(c.p2pFoot);

    const concepts = page.locator(".md-muf-concepts");
    await expect(concepts.locator(".md-panel-head-title")).toHaveText(c.conceptsTitle);
    await expect(concepts.locator(".md-panel-head-meta")).toHaveText(c.conceptsMeta);
    await expect(concepts.locator(".md-muf-concept h3")).toHaveText(
      CONCEPTS.map((x) => tr(x.term)),
    );
    await expect(concepts.locator(".md-muf-concept p")).toHaveText(CONCEPTS.map((x) => tr(x.text)));
    await expect(concepts.locator(".md-muf-concept-key")).toHaveText(
      CONCEPTS.map((x) => tr(x.key)),
    );
    await expect(concepts.locator(".md-muf-panel-foot")).toHaveText(c.conceptsFoot);

    const advice = page.locator(".md-muf-advice");
    await expect(advice.locator(".md-panel-head-title")).toHaveText(c.adviceTitle);
    await expect(advice.locator(".md-panel-head-meta")).toHaveText(c.adviceMeta);
    await expect(advice.locator(".md-muf-adv-cond")).toHaveText(ADVICE.map((x) => tr(x.cond)));
    for (const [index, row] of (await advice.locator(".md-muf-adv").all()).entries()) {
      await expect(row.locator(".md-muf-adv-bands b")).toHaveText(
        ADVICE[index].bands.map((b) => tr(b)),
      );
      await expect(row.locator("p")).toHaveText(tr(ADVICE[index].text));
    }
    await expect(advice.locator(".md-muf-panel-foot")).toHaveText(c.adviceFoot);

    await expect(page.locator(".md-muf-page")).not.toContainText("{}");
    await expect(page.locator(".md-muf-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      expect(await page.locator(".md-muf-page").innerText()).not.toMatch(/\p{Script=Han}/u);
    }

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => {
          const value = cs(sel).gridTemplateColumns;
          return value === "none" ? 1 : value.split(" ").length;
        };
        const root = q(".md-muf-page");
        const head = q(".md-muf-page > .md-page-head");
        const svg = root.querySelector<SVGGraphicsElement>(".md-muf-gate-svg")!;
        const svgBox = svg.getBoundingClientRect();
        const svgVb = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const svgM = svg.getScreenCTM();
        const curveSvg = root.querySelector<SVGGraphicsElement>(".md-muf-curve-svg")!;
        const curveBox = curveSvg.getBoundingClientRect();
        const curveVb = (curveSvg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const curveM = curveSvg.getScreenCTM();
        const zhLeaves = Array.from(root.querySelectorAll<HTMLElement>("*")).filter(
          (el) => el.children.length === 0 && /\p{Script=Han}/u.test(el.textContent || ""),
        );
        const grid = root.querySelector(".md-muf-heat-scroll")!;
        const cell = root.querySelector(".md-muf-cell") as HTMLElement;
        const cardOverhang = (selector: string, childSelector: string) =>
          Array.from(root.querySelectorAll<HTMLElement>(selector)).some((card) => {
            const box = card.getBoundingClientRect();
            return Array.from(card.querySelectorAll<HTMLElement>(childSelector)).some((child) => {
              const r = child.getBoundingClientRect();
              return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1);
            });
          });
        // 隐藏图例的 repeat() 不会展开，按空格数列会把两列和四列也读成三列。
        const legend = q(innerWidth < 720 ? ".md-muf-gate-lite" : ".md-muf-gate-legend");
        const style = getComputedStyle(legend);
        const box = legend.getBoundingClientRect();
        const left = box.left + parseFloat(style.paddingLeft);
        const right = box.right - parseFloat(style.paddingRight);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headWidth: head.getBoundingClientRect().width,
          headSideWidth: q(".md-muf-head-side").getBoundingClientRect().width,
          gateDisplay: cs(".md-muf-gate").display,
          liteDisplay: cs(".md-muf-gate-lite").display,
          legendDisplay: style.display,
          legendWidth: right - left,
          legendGap: parseFloat(style.columnGap),
          legendItems: Array.from(legend.querySelectorAll(":scope > span"), (item) => {
            const rect = item.getBoundingClientRect();
            return { x: rect.left - left, width: rect.width };
          }),
          liteOverflow: q(".md-muf-gate-lite").scrollHeight - q(".md-muf-gate-lite").clientHeight,
          svgHeight: svgBox.height,
          svgWidth: svgBox.width,
          svgVbWidth: svgVb[2],
          svgPreserve: svg.getAttribute("preserveAspectRatio"),
          svgSx: svgM ? Math.abs(svgM.a) : 0,
          svgSy: svgM ? Math.abs(svgM.d) : 0,
          curveHeight: curveBox.height,
          curveWidth: curveBox.width,
          curveVbWidth: curveVb[2],
          curveRatio: curveBox.width / curveBox.height,
          curveSx: curveM ? Math.abs(curveM.a) : 0,
          curveSy: curveM ? Math.abs(curveM.d) : 0,
          bodyCols: cols(".md-muf-body"),
          sideCols: cs(".md-muf-side").display === "none" ? 1 : cols(".md-muf-side"),
          sideDisplay: cs(".md-muf-side").display,
          formCols: cols(".md-muf-form"),
          p2pCols: cols(".md-muf-p2p-form"),
          p2pReadsCols: cols(".md-muf-p2p-reads"),
          conceptCols: cols(".md-muf-concept-grid"),
          advCols: cols(".md-muf-adv"),
          matrixScroll: grid.scrollWidth - grid.clientWidth,
          cellW: cell.getBoundingClientRect().width,
          cellH: cell.getBoundingClientRect().height,
          advOverhang: cardOverhang(".md-muf-adv", ".md-muf-adv-bands b, .md-muf-adv-cond, .md-muf-adv p"),
          conceptOverhang: cardOverhang(".md-muf-concept", "h3, p, .md-muf-concept-key, .md-muf-owf-axis i"),
          sideOverhang: cardOverhang(".md-muf-side-block", ".md-muf-path-read, .md-muf-bar, .md-muf-cellread-kv, .md-muf-cellread-main"),
          p2pOverhang: cardOverhang(".md-muf-p2p-result", ".md-muf-p2p-read, .md-muf-bar, .md-muf-p2p-local"),
          p2pH: q(".md-muf-p2p").offsetHeight,
          conceptsH: q(".md-muf-concepts").offsetHeight,
          adviceH: q(".md-muf-advice").offsetHeight,
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
          panelTitleMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-title"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          panelMetaMin: Math.min(
            ...Array.from(root.querySelectorAll<HTMLElement>(".md-panel-head-meta"), (el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ),
          zhLeafMin: zhLeaves.length
            ? Math.min(...zhLeaves.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 99,
          hanInText: /\p{Script=Han}/u.test(root.innerText),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headWidth, 0);
      }
      if (width < 1024) {
        expect(layout.legendDisplay, tag).toBe("grid");
        expect(layout.legendWidth, `${tag} 当前图例可见`).toBeGreaterThan(0);
        expect(layout.legendItems, tag).toHaveLength(3);
        const cell = (layout.legendWidth - 2 * layout.legendGap) / 3;
        for (const [i, item] of layout.legendItems.entries()) {
          expect(item.width, `${tag} 第 ${i + 1} 项等宽`).toBeCloseTo(cell, 0);
          expect(item.x, `${tag} 第 ${i + 1} 项位置`).toBeCloseTo(i * (cell + layout.legendGap), 0);
        }
      } else {
        expect(layout.legendDisplay, tag).toBe("flex");
      }
      if (width < 720) {
        expect(layout.gateDisplay, `${tag} 窄屏收起闸门`).toBe("none");
        expect(layout.liteDisplay, `${tag} 窄屏显示三段尺`).toBe("grid");
        expect(layout.liteOverflow, `${tag} 三段尺容纳全部译文`).toBeLessThanOrEqual(1);
      } else {
        expect(layout.gateDisplay, `${tag} 闸门可见`).not.toBe("none");
        expect(layout.liteDisplay, `${tag} 三段尺隐藏`).toBe("none");
        expect(layout.svgPreserve, `${tag} 不用 preserveAspectRatio=none`).toBeNull();
        expect(layout.svgHeight, `${tag} 闸门高度上限`).toBeLessThanOrEqual(144.5);
        expect(layout.svgSx, `${tag} 闸门不横向拉伸`).toBeCloseTo(layout.svgSy, 2);
        expect(layout.svgVbWidth, `${tag} 闸门 viewBox 随宽度展开`).toBeGreaterThanOrEqual(340);
        if (width < 1024) {
          expect(layout.svgVbWidth, `${tag} 页头纵排时闸门随整宽展开`).toBeGreaterThan(340);
        }
      }
      expect(Math.round(layout.curveHeight), `${tag} 曲线固定高度 132`).toBe(132);
      expect(layout.curveVbWidth, `${tag} 曲线按实际宽度重绘`).toBeGreaterThan(100);
      expect(layout.curveVbWidth / 132, `${tag} 曲线 viewBox 跟随盒子比例`).toBeCloseTo(
        layout.curveRatio,
        1,
      );
      expect(layout.curveSx, `${tag} 曲线不横向拉伸`).toBeCloseTo(layout.curveSy, 1);
      expect(layout.bodyCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.sideCols, tag).toBe(width < 720 ? 1 : width < 1024 ? 2 : 1);
      expect(layout.formCols, tag).toBe(width < 480 ? 1 : width < 1024 ? 2 : 4);
      expect(layout.p2pCols, tag).toBe(width < 720 ? 1 : width < 1024 ? 3 : 6);
      expect(layout.p2pReadsCols, tag).toBe(width < 720 ? 2 : 4);
      expect(layout.conceptCols, tag).toBe(width < 720 ? 1 : 2);
      expect(layout.advCols, tag).toBe(width < 480 ? 1 : width < 720 ? 2 : 4);
      expect(Math.round(layout.cellH), `${tag} 格高 24`).toBe(24);
      expect(layout.cellW, `${tag} 格宽不小于 24`).toBeGreaterThanOrEqual(23.5);
      if (width === 1440) {
        expect(layout.matrixScroll, `${tag} 宽屏矩阵不横滑`).toBeLessThanOrEqual(1);
      }
      if (width === 390) {
        expect(layout.matrixScroll, `${tag} 窄屏矩阵横滑而不压格`).toBeGreaterThan(0);
      }
      expect(layout.advOverhang, `${tag} 建议行越界`).toBe(false);
      expect(layout.conceptOverhang, `${tag} 概念卡越界`).toBe(false);
      expect(layout.sideOverhang, `${tag} 侧栏读数越界`).toBe(false);
      expect(layout.p2pOverhang, `${tag} 点对点结果越界`).toBe(false);
      expect(layout.p2pH, `${tag} 点对点不矮于占位`).toBeGreaterThanOrEqual(13 * layout.rem);
      expect(layout.conceptsH, `${tag} 概念不矮于占位`).toBeGreaterThanOrEqual(21 * layout.rem);
      expect(layout.adviceH, `${tag} 建议不矮于占位`).toBeGreaterThanOrEqual(19 * layout.rem);
      if (locale === "zh") {
        expect(layout.panelTitleMin, `${tag} 面板标题字号`).toBeGreaterThanOrEqual(12);
        expect(layout.panelMetaMin, `${tag} 面板计数字号`).toBeGreaterThanOrEqual(12);
        expect(layout.zhLeafMin, `${tag} 中文最小字号`).toBeGreaterThanOrEqual(12);
      } else {
        expect(layout.hanInText, `${tag} 不应残留中文`).toBe(false);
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
  test(`现代风传播预测：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMuf(page, {
      theme,
      locale,
      voacap: async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(voacapBody(13 + 52 / 60)),
        });
      },
    });
    await page.locator('button[aria-label^="20m · 12:00 UTC"]').click();
    await revealAll(page);
    const p2p = page.locator(".md-muf-p2p");
    const c = copy(locale);
    await p2p.getByLabel(c.txGrid, { exact: true }).fill("OM89");
    await p2p.getByLabel(c.rxGrid, { exact: true }).fill("IO91");
    await p2p.getByRole("button", { name: c.forecast }).click();
    await expect(p2p.locator(".md-muf-p2p-result")).toBeVisible();
    // 滚回页头再扫：底栏贴在视口底部，压在结果块上时半透明底会把对比度拉低。
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await settleReveal(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary).toBe("");
    // heading-order 属于最佳实践，不在上面的 WCAG 标签内。
    const outline = await new AxeBuilder({ page }).withRules(["heading-order"]).analyze();
    expect(outline.violations).toEqual([]);
    expect(outline.passes.map((rule) => rule.id)).toContain("heading-order");
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(
      theme === "dark",
    );
  });
}

test("像素风传播预测：保留旧版热力卡与点对点卡", async ({ page }) => {
  const requests: URL[] = [];
  await page.route("**/api/solar*", (route) => route.fulfill({ status: 503 }));
  await page.route("**/api/voacap*", async (route) => {
    requests.push(new URL(route.request().url()));
    await route.fulfill({ json: voacapBody(null) });
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/muf");
  await expect(page.getByRole("heading", { level: 1, name: "传播预测" })).toBeVisible();
  await expect(page.locator(".md-muf-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of ["24 小时开通窗口", "点对点传播预测", "核心概念", "波段选择建议"]) {
    expect(mainText).toContain(text);
  }
  await expect(page.locator('button[aria-label^="20m · "]')).toHaveCount(24);
  const c = copy("zh");
  const panel = page.locator("section").filter({
    has: page.getByRole("heading", { name: "点对点传播预测", exact: true }),
  }).last();
  const tx = panel.getByLabel(c.txGrid, { exact: true });
  const rx = panel.getByLabel(c.rxGrid, { exact: true });
  const forecast = panel.getByRole("button", { name: c.forecast, exact: true });
  await tx.fill("OM89");
  await rx.fill("BADX");
  await forecast.click();
  await expect(page.getByText(c.gridError)).toBeVisible();
  await expect(rx).toHaveAttribute("aria-invalid", "true");
  expect(requests).toHaveLength(0);
  await rx.fill("io91wm");
  await forecast.click();
  await expect(panel.getByText(c.noTime)).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0].searchParams.get("rx")).toBe("IO91WM");
  await panel.getByLabel(c.ssn, { exact: true }).fill("120");
  await expect(panel.getByText(c.noTime)).toHaveCount(0);
});
