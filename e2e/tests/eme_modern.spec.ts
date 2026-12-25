import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 EME 月面反射（`/eme`，S9 地月地链路台 EARTH–MOON–EARTH LINK）。
 *
 * 覆盖：页头派生计数（5 概念 · 3 要求 · 3 要点 · 8 频段）与 340px 地月地链路仪（窄屏三段尺）/
 * 01 计划器（8 频段键 144 默认、参数表单与此刻 6 格读数 + 三句读数说明）/
 * 02 仰角剖面与 6 列 / 行卡时刻表 / 03 本台与共同窗口条与边界态 / 04 五概念 / 05 设备要求 /
 * 06 操作要点 / 三语 × 多档宽度不溢出 / 深浅色 axe 与标题顺序；像素风保留旧版。
 */

type Locale = "zh" | "en" | "es";

const NOW = new Date("2026-11-10T00:00:00Z");
const AXIS = ["+0h", "+6h", "+12h", "+18h", "+24h"];

const BANDS = [50, 144, 432, 1296, 2304, 3400, 5760, 10368] as const;

const CONCEPTS = [
  {
    no: "01",
    en: "EARTH–MOON–EARTH",
    term: "EME",
    text: "Earth-Moon-Earth，利用月球反射电波，实现地球任意两地通联。",
    readLabel: "通联",
    read: "地球任意两地",
  },
  {
    no: "02",
    en: "PATH LOSS",
    term: "路径损耗",
    text: "往返约 250dB+，是业余通信中最苛刻的传播方式。",
    readLabel: "往返",
    read: "250dB+",
  },
  {
    no: "03",
    en: "MOON WINDOW",
    term: "月面窗口",
    text: "按月球位置与多普勒计算最佳通联窗口。",
    readLabel: "依据",
    read: "月球位置 + 多普勒",
  },
  {
    no: "04",
    en: "LIBRATION FADING",
    term: "天平动衰落 libration fading",
    text: "月面各点到地球的径向速度不同，使回波频率展宽并产生约 0.1～数 Hz 的快速衰落。",
    readLabel: "衰落",
    read: "0.1～数 Hz",
  },
  {
    no: "05",
    en: "FARADAY ROTATION",
    term: "法拉第旋转",
    text: "线极化波穿过电离层时极化面旋转，EME 常用圆极化天线以规避其影响。",
    readLabel: "对策",
    read: "圆极化",
  },
] as const;

const REQUIREMENTS = [
  {
    no: "01",
    en: "ANTENNA",
    item: "天线",
    require: "高增益阵列",
    note: "多个八木组成阵列或大型抛物面。",
    tag: "阵列 / 抛物面",
    tone: null,
  },
  {
    no: "02",
    en: "POWER",
    item: "功率",
    require: "数十至数百瓦",
    note: "需大功率功放与低损耗馈线。",
    tag: "功放 + 馈线",
    tone: null,
  },
  {
    no: "03",
    en: "MODE",
    item: "模式",
    require: "Q65 等弱信号模式",
    note: "现以 Q65 为主（JT65 已淘汰，两者是互不兼容的两种协议），大幅降低对功率与天线的要求。",
    tag: "Q65",
    tone: "blue",
  },
] as const;

const TIPS = [
  {
    no: "01",
    tag: "模式",
    text: "现代 EME 以 Q65 为主的弱信号数字模式，小台站也能参与；JT65 已被淘汰且已从新版 WSJT-X 移除，与 Q65 不兼容。",
  },
  { no: "02", tag: "波段", text: "2m EME 用 144MHz，是最热门的 EME 波段。" },
  { no: "03", tag: "对准", text: "精确对准月球并补偿多普勒频率漂移。" },
] as const;

/** Horizons 参照（OM89，2026-11-10 00:00 UTC 起）：[小时, 方位°, 仰角°, 月距 km, 变化率 km/s]。 */
const HORIZONS_OM89: [number, number, number, number, number][] = [
  [0, 123.52, 0.81, 399623, -0.2547],
  [1, 133.6, 9.48, 398776, -0.2133],
  [2, 145.04, 16.7, 398107, -0.156],
  [3, 157.96, 21.97, 397667, -0.0865],
  [4, 172.11, 24.76, 397493, -0.0093],
  [5, 186.74, 24.76, 397603, 0.0705],
  [6, 200.85, 21.95, 397997, 0.1476],
  [7, 213.72, 16.68, 398656, 0.217],
  [8, 225.06, 9.46, 399545, 0.2742],
  [9, 235.0, 0.79, 400611, 0.3155],
];

const C_KM_S = 299792.458;
const echo = (mhz: number, rate: number) => (-2 * mhz * 1e6 * rate) / C_KM_S;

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
const EXAM: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/exam.json"),
  en: readJson("data/i18n/en/exam.json"),
  es: readJson("data/i18n/es/exam.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/eme.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/eme.json") as Record<string, string>,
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
  const count = (key: string, n: number, args: string[]) =>
    fill(pluralText(k[key], n), args);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [String(n)]);
  return {
    title: String(SHELL[locale]["shell.eme-moonbounce"]),
    subtitle: String(r["radio.antenna-arrays-power-weak"]),
    kicker: String(k["knowledge.eme-kicker"]),
    suffix: String(k["knowledge.eme-title-en"]),
    headCount: [
      count("knowledge.mdm-concept-count", 5, ["5"]),
      count("knowledge.eme-req-count", 3, ["3"]),
      count("knowledge.lc-tip-count", 3, ["3"]),
      count("knowledge.lor-band-count", 8, ["8"]),
    ].join(" · "),
    scope: String(k["knowledge.eme-scope"]),
    instTitle: String(k["knowledge.eme-inst-title"]),
    linkSingle: String(k["knowledge.eme-link-single"]),
    linkLoss: String(k["knowledge.eme-link-loss"]),
    linkMode: String(k["knowledge.eme-link-mode"]),
    legendDist: String(k["knowledge.eme-legend-dist"]),
    liteDist: String(k["knowledge.eme-lite-dist"]),
    liteAria: String(k["knowledge.eme-lite-aria"]),
    linkNote: String(k["knowledge.eme-link-note"]),
    plannerTitle: String(k["knowledge.eme-planner-title"]),
    plannerMeta: count("knowledge.eme-planner-meta", 8, ["8", "4"]),
    bandNote: String(k["knowledge.eme-band-note"]),
    formTitle: String(k["knowledge.eme-form-title"]),
    refresh: String(r["radio.eme-refresh"]),
    refreshHint: String(k["knowledge.eme-refresh-hint"]),
    intro: String(r["radio.eme-planner-intro"]),
    myGridLabel: String(LOG[locale]["log.station-grid"]),
    dxGridLabel: String(r["radio.eme-dx-grid"]),
    minElLabel: String(r["radio.eme-min-el"]),
    myGridHint: String(r["radio.eme-my-grid-hint"]),
    dxGridHint: String(r["radio.eme-dx-grid-hint"]),
    needGrid: String(r["radio.eme-need-grid"]),
    invalidEl: String(k["knowledge.eme-invalid-el"]),
    stateUp: String(r["radio.eme-state-up"]),
    stateDown: String(r["radio.eme-state-down"]),
    bandLabel: String(r["radio.eme-band"]),
    readAz: String(k["knowledge.eme-read-az"]),
    readEl: String(k["knowledge.elevation"]),
    readRange: String(k["knowledge.eme-read-range"]),
    readLoss: String(k["knowledge.eme-read-loss"]),
    readDoppler: String(k["knowledge.eme-read-doppler"]),
    readPhase: String(k["knowledge.eme-read-phase"]),
    readIllum: String(k["knowledge.eme-read-illum"]),
    nowReadout: String(k["knowledge.eme-now-readout"]),
    tableTitle: String(r["radio.eme-table"]),
    noRows: String(r["radio.eme-no-rows"]),
    colTime: String(r["radio.eme-col-time"]),
    colAz: String(r["radio.eme-col-az"]),
    colEl: String(r["radio.eme-col-el"]),
    colRange: String(r["radio.eme-col-range"]),
    colLoss: String(r["radio.eme-col-loss"]),
    colDoppler: String(r["radio.eme-col-doppler"]),
    horizonTitle: String(k["knowledge.eme-horizon-title"]),
    horizonMeta: count("knowledge.eme-horizon-meta", 10, ["10"]),
    profileTitle: String(k["knowledge.eme-profile-title"]),
    profileStep: String(k["knowledge.eme-profile-step"]),
    profileFlag: fill(String(k["knowledge.eme-profile-flag"]), ["09:00"]),
    profileCurve: String(k["knowledge.eme-profile-curve"]),
    profileThreshold: fill(String(k["knowledge.eme-profile-threshold"]), ["5"]),
    profileNote: String(k["knowledge.eme-profile-note"]),
    horizonFoot: String(k["knowledge.eme-horizon-foot"]),
    windowsTitle: String(k["knowledge.eme-windows-title"]),
    windowsMeta: count("knowledge.eme-windows-meta", 1, ["1"]),
    windowsMine: String(r["radio.eme-windows-mine"]),
    windowsMutual: String(r["radio.eme-windows-mutual"]),
    windowsNone: String(r["radio.eme-windows-none"]),
    invalidDx: String(r["radio.eme-invalid-dx"]),
    windowsFoot: String(k["knowledge.eme-windows-foot"]),
    note: String(r["radio.eme-note"]),
    clipStart: String(r["radio.eme-window-clip-start"]),
    clipEnd: String(r["radio.eme-window-clip-end"]),
    conceptsTitle: String(k["knowledge.eme-concepts-title"]),
    conceptsMeta: itemCount(5),
    reqsTitle: String(k["knowledge.eme-reqs-title"]),
    reqsMeta: count("knowledge.eme-reqs-meta", 3, ["3"]),
    reqCol: String(k["knowledge.eme-req-col"]),
    reqTagCol: String(k["knowledge.eme-req-tag-col"]),
    opsTitle: String(k["knowledge.eme-ops-title"]),
    opsMeta: itemCount(3),
    template: (key: string, args: string[]) => fill(String(r[key]), args),
    waxing: String(r["radio.eme-waxing"]),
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

async function openEme(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light"; at?: Date } = {},
) {
  const { locale = "zh", theme = "dark", at = NOW } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.clock.setFixedTime(at);
  await page.goto("/eme");
  await expect(page.locator(".md-eme-page")).toBeVisible();
  await expect(page.locator(".md-eme-planner")).toBeVisible();
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function fillPlan(page: Page, dx = "QF56") {
  const inputs = page.locator(".md-eme-fields input");
  await inputs.nth(0).fill("OM89");
  if (dx) await inputs.nth(1).fill(dx);
  await expect(page.locator(".md-eme-now-head")).toBeVisible();
}

async function revealAll(page: Page) {
  for (const selector of [
    ".md-eme-horizon",
    ".md-eme-windows",
    ".md-eme-concepts-panel",
    ".md-eme-reqs",
    ".md-eme-tips-panel",
  ]) {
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

test("现代风 EME：页头链路仪与 01 计划器", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEme(page);
  const c = copy("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "EME 月面反射（地月地）" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / EARTH–MOON–EARTH");
  await expect(page.locator(".md-eme-title-en")).toHaveText("EME");
  await expect(page.locator(".md-eme-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-eme-count")).toHaveText("5 概念 · 3 要求 · 3 要点 · 8 频段");
  await expect(page.locator(".md-lede")).toHaveText("天线阵列 · 功率 · 弱信号模式");
  await expect(page.locator(".md-eme-scope")).toHaveText(c.scope);
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头地月地链路仪：340px、340×152 示意小图 + 三个固定量 + 说明。
  const sideWidth = (await page.locator(".md-eme-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  await expect(page.locator(".md-eme-link-head > span")).toHaveText([c.instTitle, "A → MOON → B"]);
  await expect(page.locator(".md-eme-link")).toBeVisible();
  await expect(page.locator(".md-eme-inst-lite")).toHaveCSS("display", "none");
  const linkSvg = page.locator(".md-eme-link-svg");
  expect(await linkSvg.getAttribute("aria-hidden")).toBe("true");
  expect(await linkSvg.getAttribute("preserveAspectRatio")).toBeNull();
  const linkBox = await linkSvg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    const m = (el as SVGGraphicsElement).getScreenCTM();
    return {
      w: box.width,
      h: box.height,
      vb,
      sx: m ? Math.abs(m.a) : 0,
      sy: m ? Math.abs(m.d) : 0,
    };
  });
  expect(Math.round(linkBox.h)).toBe(146);
  expect(linkBox.vb[2] / linkBox.vb[3]).toBeCloseTo(linkBox.w / linkBox.h, 2);
  expect(linkBox.sx).toBeCloseTo(linkBox.sy, 2);
  await expect(linkSvg.locator(".md-eme-link-ground")).toHaveCount(1);
  await expect(linkSvg.locator(".md-eme-link-mast")).toHaveCount(1);
  await expect(linkSvg.locator(".md-eme-link-beam")).toHaveCount(4);
  await expect(linkSvg.locator(".md-eme-link-beam--back")).toHaveCount(2);
  await expect(linkSvg.locator(".md-eme-link-moon")).toHaveCount(1);
  await expect(linkSvg.locator(".md-eme-link-crater")).toHaveCount(2);
  await expect(linkSvg.locator(".md-eme-link-term")).toHaveCount(1);
  await expect(linkSvg.locator(".md-eme-link-dot")).toHaveCount(2);
  await expect(linkSvg.locator(".md-eme-link-t")).toHaveText([
    "384 400 km",
    c.linkSingle,
    "250 dB+",
    c.linkLoss,
    "A",
    "B",
    "Q65",
  ]);
  await expect(page.locator(".md-eme-link-legend span b")).toHaveText(["384 400", "250 dB+", "Q65"]);
  await expect(page.locator(".md-eme-link-legend span i")).toHaveText([
    c.legendDist,
    c.linkLoss,
    c.linkMode,
  ]);
  await expect(page.locator(".md-eme-link-note")).toHaveText(c.linkNote);
  const lite = page.locator(".md-eme-inst-lite");
  await expect(lite).toHaveAttribute("role", "group");
  await expect(lite).toHaveAttribute("aria-label", c.liteAria);
  await expect(lite.locator("b")).toHaveText(["384 400", "250 dB+", "Q65"]);
  await expect(lite.locator("i")).toHaveText([c.liteDist, c.linkLoss, c.linkMode]);

  // 01 计划器：频段键 + 参数表单 + 此刻读数。
  const planner = page.locator(".md-eme-planner");
  await expect(planner).toHaveAttribute("aria-labelledby", "md-eme-planner-title");
  const plannerTitle = planner.locator(".md-panel-head-title");
  await expect(plannerTitle).toHaveText("01 计划器 / PLANNER");
  await expect(plannerTitle).toHaveJSProperty("tagName", "H2");
  await expect(planner.locator(".md-panel-head-meta")).toHaveText(
    "8 档频段 · 4 项输入 · 此刻读数",
  );
  await expect(planner.locator(".md-eme-intro")).toHaveText(c.intro);
  const group = planner.getByRole("radiogroup", { name: "EME 频段" });
  await expect(group.locator('[role="radio"]')).toHaveText(BANDS.map((m) => `${m} MHz`));
  expect(
    await group.locator('[role="radio"]').evaluateAll((els) =>
      els.map((el) => el.getAttribute("aria-checked")),
    ),
  ).toEqual(["false", "true", ...Array(6).fill("false")]);
  await expect(planner.locator(".md-eme-band-note")).toHaveText(c.bandNote);
  await expect(planner.locator(".md-eme-form-head")).toHaveText("参数 / INPUT");
  await expect(page.getByLabel("本台网格")).toBeVisible();
  await expect(page.getByLabel("对方网格（可选）")).toBeVisible();
  await expect(page.getByLabel("最低仰角 (°)")).toBeVisible();
  await expect(planner.locator(".md-input-addon")).toHaveText("°");
  await expect(planner.getByRole("button", { name: "按此刻刷新" })).toBeVisible();
  await expect(planner.locator(".md-eme-form-hint")).toHaveText("同步重算");

  // 缺本台网格：只显示原因。
  const status = planner.getByRole("status");
  await expect(status).toHaveText(c.needGrid);

  await fillPlan(page);
  await expect(status).toContainText("此刻（UTC 11-10 00:00）");
  await expect(status).toContainText("月球低于最低仰角，现在不是窗口。");
  await expect(page.locator(".md-eme-state i")).toHaveCSS(
    "background-color",
    await tokenColor(page, "--md-gold"),
  );
  await expect(planner.locator(".md-eme-read-k")).toHaveText([
    "方位",
    "仰角",
    "站心月距",
    "路径损耗变化",
    "回波多普勒",
    "月相",
  ]);
  const reads = planner.locator(".md-eme-read b");
  await expect(reads.nth(0)).toHaveText("123.5°");
  await expect(reads.nth(1)).toHaveText("0.8°");
  await expect(reads.nth(2)).toHaveText("399408km");
  await expect(reads.nth(3)).toHaveText("+0.67dB");
  await expect(reads.nth(4)).toHaveText("+245Hz");
  await expect(reads.nth(5)).toHaveText("受照 1%");
  await expect(planner.locator(".md-eme-read-note")).toHaveText("渐盈");
  await expect(status).toContainText("（按 1/d⁴，正数更差）");
  await expect(status).toContainText("（144 MHz）：+245 Hz（月距变化率 -0.255 km/s，正 = 远离）");
  await expect(status).toContainText("月相：受照 1%，渐盈");
  await expect(planner.locator(".md-eme-now-foot-k")).toHaveText("读数说明 / READOUT");

  // 门槛降到 0° → 高于门槛（绿点）。
  const el = page.getByLabel("最低仰角 (°)");
  await el.fill("0");
  await expect(status).toContainText("月球高于最低仰角。");
  await expect(page.locator(".md-eme-state i")).toHaveCSS(
    "background-color",
    await tokenColor(page, "--md-green"),
  );
  // 先清空并刷新，防止沿用上一次能解析的门槛。
  for (const raw of ["", "95", "-91"]) {
    await el.fill(raw);
    await planner.getByRole("button", { name: "按此刻刷新" }).click();
    await expect(el).toHaveValue(raw);
    await expect(status).toHaveText(c.invalidEl);
    await expect(el).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(".md-eme-empty")).toHaveText([c.invalidEl, c.invalidEl]);
    await expect(page.locator(".md-eme-tbl, .md-eme-window")).toHaveCount(0);
  }
  await el.fill("7.5");
  await expect(el).not.toHaveAttribute("aria-invalid", "true");
  expect(await el.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(true);
  await expect(page.locator('.md-eme-profile-legend [data-tone="threshold"]')).toHaveText(
    "最低仰角门槛 7.5°",
  );
  await el.fill("5");
  await expect(status).toContainText("月球低于最低仰角");

  // 频段键切到 1296 MHz：多普勒读数按频率放大 9 倍。
  const before = Number((await reads.nth(4).innerText()).replace(/[^\d+-]/g, ""));
  await group.getByRole("radio", { name: "1296 MHz" }).click();
  await expect(group.getByRole("radio", { name: "1296 MHz" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect
    .poll(async () => Number((await reads.nth(4).innerText()).replace(/[^\d+-]/g, "")))
    .toBeCloseTo(before * 9, -1);
  await expect(status).toContainText("（1296 MHz）");
  await group.getByRole("radio", { name: "144 MHz" }).click();

  // 仅推进时钟不能触发重算，点击后 01–03 必须同时换到新时刻。
  const mineItems = page.locator('[data-slot="eme-windows-mine"] li');
  await expect(mineItems).toHaveCount(1);
  await page.clock.setFixedTime(new Date("2026-11-10T04:00:00Z"));
  await expect(status).toContainText("此刻（UTC 11-10 00:00）");
  await planner.getByRole("button", { name: "按此刻刷新" }).click();
  await expect(planner.getByRole("button", { name: "按此刻刷新" })).not.toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(status).toContainText("此刻（UTC 11-10 04:00）");
  await expect(status).toContainText("月球高于最低仰角");
  await expect(reads.nth(1)).toHaveText(/24\.[78]°/);
  await expect(page.locator(".md-eme-tbl tbody th").first()).toHaveText("11-10 04:00");
  await expect(mineItems).toHaveCount(2);
  await expect(mineItems.first()).toContainText("11-10 04:00");
  for (const axis of [".md-eme-profile-axis", ".md-eme-window-axis"]) {
    const axes = page.locator(axis);
    await expect(axes).toHaveCount(axis.includes("profile") ? 1 : 2);
    for (const scale of await axes.all()) await expect(scale.locator("span")).toHaveText(AXIS);
  }
  expect(await planner.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
});

test("现代风 EME：02 仰角剖面与时刻表、03 可用窗口", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEme(page);
  await fillPlan(page);
  await revealAll(page);
  const c = copy("zh");

  const horizon = page.locator(".md-eme-horizon");
  await expect(horizon).toHaveAttribute("aria-labelledby", "md-eme-horizon-title");
  const horizonTitle = horizon.locator(".md-panel-head-title");
  await expect(horizonTitle).toHaveText("02 未来 24 小时 / HORIZON");
  await expect(horizonTitle).toHaveJSProperty("tagName", "H2");
  await expect(horizon.locator(".md-panel-head-meta")).toHaveText(
    "10 个时刻 · 只列月球在地平线之上",
  );

  const profile = horizon.locator(".md-eme-profile");
  await expect(profile.locator(".md-eme-profile-head > span")).toHaveText([
    "仰角剖面 / ELEVATION",
    "0–90° · 1 h 步长",
  ]);
  const profileSvg = profile.locator(".md-eme-profile-svg");
  expect(await profileSvg.getAttribute("aria-hidden")).toBe("true");
  expect(await profileSvg.getAttribute("preserveAspectRatio")).toBeNull();
  const profileBox = await profileSvg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    const m = (el as SVGGraphicsElement).getScreenCTM();
    return {
      h: box.height,
      vb,
      ratio: box.width / box.height,
      sx: m ? Math.abs(m.a) : 0,
      sy: m ? Math.abs(m.d) : 0,
    };
  });
  expect(Math.round(profileBox.h)).toBe(132);
  expect(profileBox.vb[3]).toBe(132);
  expect(profileBox.vb[2] / 132).toBeCloseTo(profileBox.ratio, 2);
  expect(profileBox.sx).toBeCloseTo(profileBox.sy, 2);
  await expect(profileSvg.locator(".md-eme-profile-window")).toHaveCount(1);
  await expect(profileSvg.locator(".md-eme-profile-line")).toHaveCount(1);
  await expect(profileSvg.locator(".md-eme-profile-threshold")).toHaveCount(1);
  await expect(profileSvg.locator(".md-eme-profile-curve")).toHaveCount(1);
  await expect(profileSvg.locator(".md-eme-profile-stem")).toHaveCount(1);
  await expect(profileSvg.locator(".md-eme-profile-dot")).toHaveCount(1);
  await expect(profile.locator(".md-eme-profile-flag")).toHaveText("09:00 后月球落到地平线以下");
  await expect(profile.locator(".md-eme-profile-axis")).toHaveAttribute("aria-hidden", "true");
  await expect(profile.locator(".md-eme-profile-axis span")).toHaveText(AXIS);
  await expect(profile.locator(".md-eme-profile-legend span")).toHaveCount(3);
  await expect(profile.locator('.md-eme-profile-legend span[data-tone="curve"]')).toHaveText(
    "每小时仰角",
  );
  await expect(profile.locator('.md-eme-profile-legend span[data-tone="threshold"]')).toHaveText(
    "最低仰角门槛 5°",
  );
  await expect(profile.locator('.md-eme-profile-legend span[data-tone="window"]')).toContainText(
    "最高 25°",
  );
  await expect(profile.locator(".md-eme-profile-note")).toHaveText(c.profileNote);

  const table = horizon.getByRole("table", { name: c.tableTitle });
  await expect(table).toHaveAttribute("data-slot", "table");
  await expect(table).toHaveAttribute("data-reflow", "pairs");
  await expect(table.locator("thead th")).toHaveText([
    "UTC 月-日 时:分",
    "方位 (°)",
    "仰角 (°)",
    "月距 (km)",
    "损耗变化 (dB)",
    "回波多普勒 (Hz)",
  ]);
  const rows = table.locator("tbody tr");
  await expect(rows).toHaveCount(10);
  for (const [hour, az, el, range, rate] of HORIZONS_OM89) {
    const row = rows.nth(hour);
    await expect(row.locator("th")).toHaveText(`11-10 ${String(hour).padStart(2, "0")}:00`);
    const cells = await row.locator("td").allTextContents();
    expect(Math.abs(Number(cells[0]) - az), `${hour} 时方位`).toBeLessThan(0.25);
    expect(Math.abs(Number(cells[1]) - el), `${hour} 时仰角`).toBeLessThan(0.25);
    expect(Math.abs(Number(cells[2]) - range) / range, `${hour} 时月距`).toBeLessThan(0.003);
    expect(Math.abs(Number(cells[4]) - echo(144, rate)), `${hour} 时多普勒`).toBeLessThan(6);
  }
  await expect(rows.first().locator("th")).toHaveAttribute("data-label", c.colTime);
  await expect(rows.first().locator("td").first()).toHaveAttribute("data-label", c.colAz);
  await expect(horizon.locator(".md-panel-foot")).toHaveText(c.horizonFoot);
  // 剖面不把文字塞进 SVG：SVG 里没有 <text>。
  await expect(profileSvg.locator("text")).toHaveCount(0);

  const windows = page.locator(".md-eme-windows");
  await expect(windows).toHaveAttribute("aria-labelledby", "md-eme-windows-title");
  const wTitle = windows.locator(".md-panel-head-title");
  await expect(wTitle).toHaveText("03 可用窗口 / WINDOWS");
  await expect(wTitle).toHaveJSProperty("tagName", "H2");
  await expect(windows.locator(".md-panel-head-meta")).toHaveText(
    "本台 1 个窗口 · 1 分钟精度",
  );
  const blocks = windows.locator(".md-eme-window-block");
  await expect(blocks).toHaveCount(2);
  await expect(blocks.nth(0).locator(".md-eme-window-head > span")).toHaveText([c.windowsMine, "A"]);
  await expect(blocks.nth(1).locator(".md-eme-window-head > span").first()).toHaveText(c.windowsMutual);
  await expect(blocks.nth(1).locator(".md-eme-window-head > span").nth(1)).toHaveText("A · B");
  const mine = windows.locator('[data-slot="eme-windows-mine"]');
  await expect(mine.locator("li")).toHaveCount(1);
  const mineItem = mine.locator("li").first();
  await expect(mineItem.locator(".md-eme-win-kind")).toHaveText("A");
  await expect(mineItem.locator(".md-eme-win-text")).toHaveText(
    /^11-10 00:(?:2\d|30) – 11-10 08:31 UTC，最高 2[45]°$/,
  );
  const mutual = windows.locator('[data-slot="eme-windows-mutual"]');
  await expect(mutual.locator("li")).toHaveCount(1);
  await expect(mutual.locator("li").first().locator(".md-eme-win-kind")).toHaveText("A · B");
  await expect(mutual.locator("li").first()).toHaveAttribute("data-kind", "mutual");
  // 窗口条：起止在 24 h 轴内，起点在左、终点在右。
  const bar = mineItem.locator(".md-eme-win-track");
  await expect(bar).toHaveAttribute("aria-hidden", "true");
  const geometry = await mineItem.evaluate((item) => {
    const track = item.querySelector(".md-eme-win-track")!.getBoundingClientRect();
    const span = item.querySelector(".md-eme-win-span")!.getBoundingClientRect();
    const ticks = Array.from(item.querySelectorAll(".md-eme-win-tick"), (t) =>
      t.getBoundingClientRect(),
    );
    return {
      trackLeft: track.left,
      trackRight: track.right,
      spanLeft: span.left,
      spanRight: span.right,
      ticks: ticks.map((t) => t.left),
    };
  });
  expect(geometry.spanLeft).toBeGreaterThanOrEqual(geometry.trackLeft - 1);
  expect(geometry.spanRight).toBeLessThanOrEqual(geometry.trackRight + 1);
  expect(geometry.spanLeft).toBeLessThan(geometry.spanRight);
  expect(geometry.ticks).toHaveLength(2);
  expect(Math.abs(geometry.ticks[0] - geometry.spanLeft)).toBeLessThan(2);
  expect(Math.abs(geometry.ticks[1] - geometry.spanRight)).toBeLessThan(2);
  await expect(windows.locator(".md-eme-win-clip")).toHaveCount(0);
  await expect(windows.locator(".md-eme-window-axis")).toHaveCount(2);
  await expect(windows.locator(".md-panel-foot").first()).toHaveText(c.windowsFoot);
  await expect(windows.locator(".md-panel-foot").last()).toHaveText(c.note);

  // 对方网格不合法：只停共同窗口，本台照常。
  const dx = page.locator(".md-eme-fields input").nth(1);
  await dx.fill("ZZ99");
  await expect(windows.locator('[data-slot="eme-invalid-dx"]')).toContainText(c.invalidDx);
  await expect(windows.locator('[data-slot="eme-windows-mutual"]')).toHaveCount(0);
  await expect(mine.locator("li")).toHaveCount(1);
  await expect(dx).toHaveAttribute("aria-invalid", "true");
  // 清空对方网格：不画共同块。
  await dx.fill("");
  await expect(windows.locator('[data-slot="eme-invalid-dx"]')).toHaveCount(0);
  await expect(windows.locator(".md-eme-window-block")).toHaveCount(1);
  // 门槛抬到 60°：24 小时内没有窗口。
  const el = page.getByLabel("最低仰角 (°)");
  await el.fill("60");
  await expect(windows.locator('[data-slot="eme-windows-mine"]')).toContainText(c.windowsNone);
  await dx.fill("QF56");
  await expect(windows.locator('[data-slot="eme-windows-mutual"]')).toContainText(c.windowsNone);
  await expect(page.getByRole("status")).toContainText("月球低于最低仰角");
});

test("现代风 EME：被查询边界截断的窗口如实标出起点 / 终点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEme(page, { at: new Date("2026-11-10T04:00:00Z") });
  await fillPlan(page, "");
  await revealAll(page);
  const windows = page.locator(".md-eme-windows");
  const items = windows.locator('[data-slot="eme-windows-mine"] li');
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText("11-10 04:00");
  await expect(items.first()).toContainText("窗口开始得更早");
  await expect(items.first()).not.toContainText("窗口结束得更晚");
  await expect(items.last()).toContainText("窗口结束得更晚");
  await expect(items.last()).not.toContainText("窗口开始得更早");
  await expect(items.first().locator(".md-eme-win-clip")).toHaveCount(1);
  await expect(items.last().locator(".md-eme-win-clip")).toHaveCount(1);
  await expect(windows.locator(".md-panel-head-meta")).toHaveText("本台 2 个窗口 · 1 分钟精度");
  const profile = page.locator(".md-eme-profile");
  const spans = profile.locator(".md-eme-profile-window");
  await expect(spans).toHaveCount(2);
  const [first, second] = await spans.evaluateAll((rects) =>
    rects.map((rect) => rect.getBoundingClientRect().toJSON()),
  );
  expect(first.width).toBeGreaterThan(0);
  expect(second.width).toBeGreaterThan(0);
  expect(first.right).toBeLessThan(second.left);
  await expect(profile.locator(".md-eme-profile-curve")).toHaveAttribute("d", /M[^M]+M/);
  await expect(profile.locator('[data-tone="window"]')).toHaveText([
    "可用窗口 11-10 04:00–11-10 08:31 UTC · 最高 25°",
    "可用窗口 11-11 01:32–11-11 04:00 UTC · 最高 20°",
  ]);
});

test("现代风 EME：04 核心概念、05 设备要求与 06 操作要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openEme(page);
  await fillPlan(page);
  await revealAll(page);

  const concepts = page.locator(".md-eme-concepts-panel");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-eme-concepts-title");
  const conceptsTitle = concepts.locator(".md-panel-head-title");
  await expect(conceptsTitle).toHaveText("04 核心概念 / CONCEPTS");
  await expect(conceptsTitle).toHaveJSProperty("tagName", "H2");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("5 条");
  const cards = concepts.locator(".md-knowledge-grid > article.md-knowledge-concept");
  await expect(cards).toHaveCount(5);
  await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
  await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
  await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => x.term));
  await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => x.text));
  const read = cards.locator(".md-knowledge-read");
  await expect(read.locator("span")).toHaveText(CONCEPTS.map((x) => x.readLabel));
  await expect(read.locator("b")).toHaveText(CONCEPTS.map((x) => x.read));
  await expect(read.first()).toHaveCSS("border-top-style", "dashed");
  await expect(read.locator("b").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(cards.first()).toHaveCSS(
    "border-top-color",
    await tokenColor(page, "--md-accent"),
  );

  const reqs = page.locator(".md-eme-reqs");
  await expect(reqs).toHaveAttribute("aria-labelledby", "md-eme-reqs-title");
  const reqsTitle = reqs.locator(".md-panel-head-title");
  await expect(reqsTitle).toHaveText("05 设备要求 / REQUIREMENTS");
  await expect(reqsTitle).toHaveJSProperty("tagName", "H2");
  await expect(reqs.locator(".md-panel-head-meta")).toHaveText("3 项 · 项目 / 要求 / 说明");
  await expect(reqs.locator(".md-eme-req-head > span")).toHaveText(["#", "项目 / 要求 / 说明", "摘录"]);
  await expect(reqs.locator(".md-eme-req-head")).toHaveAttribute("aria-hidden", "true");
  const reqRows = reqs.locator(".md-eme-req");
  await expect(reqRows).toHaveCount(3);
  expect(await reqRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    REQUIREMENTS.map((r) => r.tone),
  );
  await expect(reqs.locator(".md-eme-req-no")).toHaveText(REQUIREMENTS.map((x) => x.no));
  await expect(reqs.locator(".md-eme-req-item")).toHaveText(REQUIREMENTS.map((x) => x.item));
  await expect(reqs.locator(".md-eme-req-en")).toHaveText(REQUIREMENTS.map((x) => x.en));
  await expect(reqs.locator(".md-eme-req-main b")).toHaveText(REQUIREMENTS.map((x) => x.require));
  await expect(reqs.locator(".md-eme-req-main p")).toHaveText(REQUIREMENTS.map((x) => x.note));
  await expect(reqs.locator(".md-eme-req-tag")).toHaveText(REQUIREMENTS.map((x) => x.tag));
  await expect(reqRows.nth(2).locator(".md-eme-req-tag")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue"),
  );
  await expect(reqs.locator(".md-eme-req-main p").nth(2)).toContainText("JT65 已淘汰");

  const ops = page.locator(".md-eme-tips-panel");
  await expect(ops).toHaveAttribute("aria-labelledby", "md-eme-ops-title");
  const opsTitle = ops.locator(".md-panel-head-title");
  await expect(opsTitle).toHaveText("06 操作要点 / OPERATING");
  await expect(opsTitle).toHaveJSProperty("tagName", "H2");
  await expect(ops.locator(".md-panel-head-meta")).toHaveText("3 条");
  const tips = ops.locator("ol.md-knowledge-ops > li.md-eme-op");
  await expect(tips).toHaveCount(3);
  await expect(tips.first()).toHaveCSS("padding-top", "0px");
  await expect(tips.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
  await expect(tips.locator(".md-knowledge-op-no").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(tips.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => x.tag));
  await expect(ops.locator(".md-eme-op p")).toHaveText(TIPS.map((x) => x.text));

  // 原文整句各只出现一次；设计板专用面板与设计期说明不进产品页。
  const pageText = await page.locator(".md-eme-page").innerText();
  for (const text of [
    ...CONCEPTS.map((x) => x.text),
    ...REQUIREMENTS.map((x) => x.note),
    ...TIPS.map((x) => x.text),
  ]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "状态与空态 / STATES",
    "STATIC · 编译期",
    "SIG · READ",
    "LOCAL · 本地计算",
    "逐字照录",
    "原文顺序",
    "crates/core",
    "本板",
    "路由外壳",
    "静态速查",
    "数据契约",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  // 标题层级：1 个 h1、6 个面板 h2、5 张概念卡 + 3 项要求的 h3。
  await expect(page.locator(".md-eme-page h1")).toHaveCount(1);
  await expect(page.locator(".md-eme-page h2")).toHaveCount(6);
  await expect(page.locator(".md-eme-page h3")).toHaveCount(8);
  expect(
    await page
      .locator(".md-eme-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none", "none", "none"]);
  await expect(page.locator(".md-eme-page a")).toHaveCount(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 EME：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openEme(page, { locale });
    await fillPlan(page);
    await revealAll(page);
    const c = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-eme-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-eme-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-eme-scope")).toHaveText(c.scope);
    await expect(page.locator(".md-eme-link-head > span")).toHaveText([c.instTitle, "A → MOON → B"]);
    await expect(page.locator(".md-eme-link-svg .md-eme-link-t")).toHaveText([
      "384 400 km",
      c.linkSingle,
      "250 dB+",
      c.linkLoss,
      "A",
      "B",
      "Q65",
    ]);
    await expect(page.locator(".md-eme-link-legend span i")).toHaveText([
      c.legendDist,
      c.linkLoss,
      c.linkMode,
    ]);
    await expect(page.locator(".md-eme-link-note")).toHaveText(c.linkNote);
    await expect(page.locator(".md-eme-inst-lite i")).toHaveText([c.liteDist, c.linkLoss, c.linkMode]);
    await expect(page.locator(".md-eme-inst-lite")).toHaveAttribute("aria-label", c.liteAria);

    await expect(page.locator(".md-eme-planner .md-panel-head-title")).toHaveText(c.plannerTitle);
    await expect(page.locator(".md-eme-planner .md-panel-head-meta")).toHaveText(c.plannerMeta);
    await expect(page.locator(".md-eme-intro")).toHaveText(c.intro);
    await expect(page.locator(".md-eme-band-label")).toHaveText(c.bandLabel);
    await expect(page.locator(".md-eme-band-note")).toHaveText(c.bandNote);
    await expect(page.locator(".md-eme-form-head")).toHaveText(c.formTitle);
    await expect(page.locator(".md-eme-form-hint")).toHaveText(c.refreshHint);
    await expect(page.locator(".md-eme-planner").getByRole("button", { name: c.refresh })).toBeVisible();
    await expect(page.locator(".md-eme-form .md-field-label")).toHaveText([
      c.myGridLabel,
      c.dxGridLabel,
      c.minElLabel,
    ]);
    await expect(page.locator(".md-eme-form .md-field-hint")).toHaveText([c.myGridHint, c.dxGridHint]);
    await expect(page.locator(".md-eme-read-k")).toHaveText([
      c.readAz,
      c.readEl,
      c.readRange,
      c.readLoss,
      c.readDoppler,
      c.readPhase,
    ]);
    await expect(page.locator(".md-eme-now-foot-k")).toHaveText(c.nowReadout);
    await expect(page.locator(".md-eme-now")).toContainText("11-10 00:00");
    await expect(page.locator(".md-eme-now")).toContainText(c.stateDown);
    await expect(page.locator(".md-eme-now-line").nth(0)).toContainText(c.template("radio.eme-now-loss", ["+0.67"]));
    await expect(page.locator(".md-eme-now-line").nth(1)).toContainText(
      c.template("radio.eme-now-doppler", ["144", "+245", "-0.255"]),
    );
    await expect(page.locator(".md-eme-now-line").nth(2)).toContainText(
      c.template("radio.eme-phase", ["1", c.waxing]),
    );

    await expect(page.locator(".md-eme-horizon .md-panel-head-title")).toHaveText(c.horizonTitle);
    await expect(page.locator(".md-eme-horizon .md-panel-head-meta")).toHaveText(c.horizonMeta);
    await expect(page.locator(".md-eme-profile-head > span")).toHaveText([c.profileTitle, c.profileStep]);
    await expect(page.locator(".md-eme-profile-flag")).toHaveText(c.profileFlag);
    await expect(page.locator(".md-eme-profile-legend span")).toHaveCount(3);
    await expect(page.locator('.md-eme-profile-legend span[data-tone="curve"]')).toHaveText(c.profileCurve);
    await expect(page.locator('.md-eme-profile-legend span[data-tone="threshold"]')).toHaveText(
      c.profileThreshold,
    );
    await expect(page.locator('.md-eme-profile-legend span[data-tone="window"]')).toContainText("25°");
    await expect(page.locator(".md-eme-profile-note")).toHaveText(c.profileNote);
    await expect(page.locator(".md-eme-horizon .md-panel-foot")).toHaveText(c.horizonFoot);
    await expect(page.locator(".md-eme-tbl thead th")).toHaveText([
      c.colTime,
      c.colAz,
      c.colEl,
      c.colRange,
      c.colLoss,
      c.colDoppler,
    ]);
    await expect(page.locator(".md-eme-tbl tbody tr")).toHaveCount(10);

    await expect(page.locator(".md-eme-windows .md-panel-head-title")).toHaveText(c.windowsTitle);
    await expect(page.locator(".md-eme-windows .md-panel-head-meta")).toHaveText(c.windowsMeta);
    await expect(page.locator(".md-eme-window-head").first()).toContainText(c.windowsMine);
    await expect(page.locator(".md-eme-window-head").nth(1)).toContainText(c.windowsMutual);
    await expect(page.locator(".md-eme-windows .md-panel-foot").first()).toHaveText(c.windowsFoot);
    await expect(page.locator(".md-eme-windows .md-panel-foot").last()).toHaveText(c.note);

    await expect(page.locator(".md-eme-concepts-panel .md-panel-head-title")).toHaveText(c.conceptsTitle);
    await expect(page.locator(".md-eme-concepts-panel .md-panel-head-meta")).toHaveText(c.conceptsMeta);
    const cards = page.locator(".md-eme-concepts-panel .md-knowledge-concept");
    await expect(cards.locator(".md-knowledge-no")).toHaveText(CONCEPTS.map((x) => x.no));
    await expect(cards.locator(".md-knowledge-en")).toHaveText(CONCEPTS.map((x) => x.en));
    await expect(cards.locator("h3")).toHaveText(CONCEPTS.map((x) => tr(x.term)));
    await expect(cards.locator("p")).toHaveText(CONCEPTS.map((x) => tr(x.text)));
    await expect(cards.locator(".md-knowledge-read span")).toHaveText(
      CONCEPTS.map((x) => tr(x.readLabel)),
    );
    await expect(cards.locator(".md-knowledge-read b")).toHaveText(CONCEPTS.map((x) => tr(x.read)));

    await expect(page.locator(".md-eme-reqs .md-panel-head-title")).toHaveText(c.reqsTitle);
    await expect(page.locator(".md-eme-reqs .md-panel-head-meta")).toHaveText(c.reqsMeta);
    await expect(page.locator(".md-eme-req-head > span")).toHaveText(["#", c.reqCol, c.reqTagCol]);
    await expect(page.locator(".md-eme-req-item")).toHaveText(REQUIREMENTS.map((x) => tr(x.item)));
    await expect(page.locator(".md-eme-req-main b")).toHaveText(REQUIREMENTS.map((x) => tr(x.require)));
    await expect(page.locator(".md-eme-req-main p")).toHaveText(REQUIREMENTS.map((x) => tr(x.note)));
    await expect(page.locator(".md-eme-req-tag")).toHaveText(REQUIREMENTS.map((x) => tr(x.tag)));

    await expect(page.locator(".md-eme-tips-panel .md-panel-head-title")).toHaveText(c.opsTitle);
    await expect(page.locator(".md-eme-tips-panel .md-panel-head-meta")).toHaveText(c.opsMeta);
    await expect(page.locator(".md-knowledge-op-no")).toHaveText(TIPS.map((x) => x.no));
    await expect(page.locator(".md-knowledge-op-tag")).toHaveText(TIPS.map((x) => tr(x.tag)));
    await expect(page.locator(".md-eme-op p")).toHaveText(TIPS.map((x) => tr(x.text)));

    await expect(page.locator(".md-eme-page")).not.toContainText("{}");
    await expect(page.locator(".md-eme-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      expect(await page.locator(".md-eme-page").innerText()).not.toMatch(/\p{Script=Han}/u);
    } else {
      // 链路仪 SVG 里的中文标注也按 12px 起（--md-text-3xs 在 zh 抬到 12px）。
      expect(
        await page
          .locator(".md-eme-link-t--sub")
          .first()
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
      ).toBeGreaterThanOrEqual(12);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    // 最高频段覆盖带符号的五位数，光检查整页宽度抓不到数字逐字换行。
    await page.getByRole("radio", { name: `${BANDS.at(-1)} MHz` }).click();
    await expect(page.locator(".md-eme-tbl tbody tr").first().locator("td").last()).toHaveText(
      /^[+-]\d{5}$/,
    );
    const widths = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 360, 320];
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
        const root = q(".md-eme-page");
        const head = q(".md-page-head");
        const linkSvg = root.querySelector<SVGGraphicsElement>(".md-eme-link-svg")!;
        const linkBox = linkSvg.getBoundingClientRect();
        const linkVb = (linkSvg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const linkM = linkSvg.getScreenCTM();
        const profileSvg = root.querySelector<SVGGraphicsElement>(".md-eme-profile-svg")!;
        const profileBox = profileSvg.getBoundingClientRect();
        const profileVb = (profileSvg.getAttribute("viewBox") ?? "")
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        const profileM = profileSvg.getScreenCTM();
        const zhLeaves = Array.from(root.querySelectorAll<HTMLElement>("*")).filter(
          (el) => el.children.length === 0 && /\p{Script=Han}/u.test(el.textContent || ""),
        );
        const linkOverhang = (() => {
          const style = getComputedStyle(q(".md-eme-link-figure"));
          const box = q(".md-eme-link-figure").getBoundingClientRect();
          const innerLeft = box.left + parseFloat(style.paddingLeft);
          const innerRight = box.right - parseFloat(style.paddingRight);
          return Math.max(
            innerLeft - linkBox.left,
            linkBox.right - innerRight,
            0,
          );
        })();
        const tags = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-op-tag"));
        const ops = Array.from(root.querySelectorAll<HTMLElement>(".md-eme-op"));
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".md-knowledge-concept"));
        const reqRows = Array.from(root.querySelectorAll<HTMLElement>(".md-eme-req"));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cols(".md-page-head"),
          headTrack: parseFloat(getComputedStyle(head).gridTemplateColumns),
          headSideWidth: q(".md-eme-head-side").getBoundingClientRect().width,
          linkDisplay: cs(".md-eme-link").display,
          liteDisplay: cs(".md-eme-inst-lite").display,
          liteOverflow: q(".md-eme-inst-lite").scrollHeight - q(".md-eme-inst-lite").clientHeight,
          linkHeight: Math.round(linkBox.height),
          linkVbWidth: linkVb[2],
          linkPreserve: linkSvg.getAttribute("preserveAspectRatio"),
          linkSx: linkM ? Math.abs(linkM.a) : 0,
          linkSy: linkM ? Math.abs(linkM.d) : 0,
          linkOverhang,
          plannerBodyCols: cols(".md-eme-planner-body"),
          chipCols: cols(".md-eme-band-chips"),
          readsCols: cols(".md-eme-reads"),
          fieldsCols: cols(".md-eme-fields"),
          tblDisplay: cs(".md-eme-tbl").display,
          tblPadding: cs(".md-eme-tbl tbody td").padding,
          tblAlign: cs(".md-eme-tbl tbody td").textAlign,
          tblRowDisplay: getComputedStyle(q(".md-eme-tbl tbody tr")).display,
          tblRowCols: cols(".md-eme-tbl tbody tr"),
          brokenValues: Array.from(
            root.querySelectorAll(".md-eme-tbl tbody td, .md-eme-tbl tbody th"),
          ).flatMap((cell) => {
            const range = document.createRange();
            range.selectNodeContents(cell);
            const rects = range.getClientRects();
            const box = cell.getBoundingClientRect();
            return rects.length === 1 && rects[0].left >= box.left - 1 && rects[0].right <= box.right + 1
              ? []
              : [cell.textContent];
          }),
          // 6 格此刻读数都不许横向出格；前 5 格数值必须单行，月相是短语（es 的 iluminada 在窄屏允许折行）。
          readoutBroken: Array.from(
            root.querySelectorAll<HTMLElement>(".md-eme-read b"),
          ).flatMap((el) => {
            const box = el.getBoundingClientRect();
            const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
            const isPhase = el.parentElement?.matches(".md-eme-read:last-child") ?? false;
            const wrapped = !isPhase && box.height > lineHeight * 1.4;
            const overflow = Array.from(el.childNodes).some((node) => {
              if (!node.textContent?.trim()) return false;
              const range = document.createRange();
              range.selectNodeContents(node);
              return Array.from(range.getClientRects()).some(
                (r) => r.left < box.left - 1 || r.right > box.right + 1,
              );
            });
            return wrapped || overflow ? [el.textContent] : [];
          }),
          profileHeight: Math.round(profileBox.height),
          profileVbWidth: profileVb[2],
          profileRatio: profileBox.width / profileBox.height,
          profileSx: profileM ? Math.abs(profileM.a) : 0,
          profileSy: profileM ? Math.abs(profileM.d) : 0,
          conceptCols: cols(".md-knowledge-grid"),
          lastCardWidth: cards.at(-1)!.getBoundingClientRect().width,
          gridWidth: q(".md-knowledge-grid").getBoundingClientRect().width,
          reqDisplay: cs(".md-eme-req").display,
          reqCols: cols(".md-eme-req"),
          reqHeadDisplay: cs(".md-eme-req-head").display,
          opCols: cols(".md-eme-op"),
          tagLines: tags.map((tag) => {
            const style = getComputedStyle(tag);
            const height =
              tag.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            return Math.round(height / parseFloat(style.lineHeight));
          }),
          opLeft: ops.map((row) => row.querySelector("p")!.getBoundingClientRect().left),
          cardsOverhang: cards.some((card) => {
            const box = card.getBoundingClientRect();
            return Array.from(card.children).some((child) => {
              const r = child.getBoundingClientRect();
              return r.left < box.left - 1 || r.right > box.right + 1;
            });
          }),
          reqOverhang: reqRows.some((row) => {
            const box = row.getBoundingClientRect();
            return Array.from(row.children).some((child) => {
              const r = child.getBoundingClientRect();
              return r.left < box.left - 1 || r.right > box.right + 1;
            });
          }),
          horizonHeight: q(".md-eme-horizon").offsetHeight,
          windowsHeight: q(".md-eme-windows").offsetHeight,
          conceptsHeight: q(".md-eme-concepts-panel").offsetHeight,
          reqsHeight: q(".md-eme-reqs").offsetHeight,
          opsHeight: q(".md-eme-tips-panel").offsetHeight,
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
      expect(layout.brokenValues, `${tag} 时刻表数值单行且不越界`).toEqual([]);
      expect(layout.readoutBroken, `${tag} 此刻读数单行且不越界`).toEqual([]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headTrack, 0);
      }
      if (width < 720) {
        expect(layout.linkDisplay, `${tag} 窄屏收起链路仪`).toBe("none");
        expect(layout.liteDisplay, `${tag} 窄屏显示三段尺`).toBe("grid");
        expect(layout.liteOverflow, `${tag} 三段尺容纳全部译文`).toBeLessThanOrEqual(1);
      } else {
        expect(layout.linkDisplay, `${tag} 链路仪可见`).not.toBe("none");
        expect(layout.liteDisplay, `${tag} 三段尺隐藏`).toBe("none");
        expect(layout.linkPreserve, `${tag} 不用 preserveAspectRatio=none`).toBeNull();
        expect(layout.linkHeight, `${tag} 链路仪高度上限`).toBe(width >= 1024 ? 146 : 132);
        expect(layout.linkVbWidth, `${tag} 链路仪 viewBox 随宽度展开`).toBeGreaterThan(300);
        expect(layout.linkSx, `${tag} 链路仪不横向拉伸`).toBeCloseTo(layout.linkSy, 1);
        expect(layout.linkOverhang, `${tag} 链路仪不越出容器`).toBeLessThanOrEqual(1);
      }
      expect(layout.plannerBodyCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.chipCols, tag).toBe(width < 480 ? 2 : width < 1024 ? 4 : 8);
      expect(layout.readsCols, tag).toBe(width < 480 ? 2 : 3);
      expect(layout.fieldsCols, tag).toBe(width < 480 ? 1 : 2);
      expect(layout.profileHeight, tag).toBe(132);
      expect(layout.profileVbWidth, `${tag} 剖面 viewBox 随宽度展开`).toBeGreaterThan(200);
      expect(layout.profileVbWidth / 132, `${tag} 剖面 viewBox 跟随盒子比例`).toBeCloseTo(
        layout.profileRatio,
        1,
      );
      expect(layout.profileSx, `${tag} 剖面不横向拉伸`).toBeCloseTo(layout.profileSy, 1);
      if (width < 900) {
        expect(layout.tblDisplay, `${tag} 窄屏表变行卡`).toBe("block");
        expect(layout.tblPadding, `${tag} 读数卡不重复缩进`).toBe("0px");
        expect(layout.tblAlign, `${tag} 卡片标签与数值同侧`).toBe("left");
        expect(layout.tblRowDisplay, tag).toBe("grid");
        expect(layout.tblRowCols, `${tag} 2 × 3 行卡`).toBe(2);
      } else {
        expect(layout.tblDisplay, `${tag} 桌面仍为表格`).toBe("table");
        expect(layout.tblPadding, `${tag} 时刻表密度`).toBe("6px 8px");
        expect(layout.tblAlign, `${tag} 数值右对齐`).toBe("right");
        expect(layout.tblRowDisplay, tag).toBe("table-row");
      }
      await expect(page.locator(".md-eme-tbl").getByRole("columnheader")).toHaveCount(6);
      expect(layout.conceptCols, tag).toBe(width < 900 ? 1 : 2);
      expect(layout.lastCardWidth, `${tag} 末张概念卡通栏`).toBeCloseTo(layout.gridWidth, 0);
      expect(layout.reqDisplay, tag).toBe("grid");
      expect(layout.reqCols, tag).toBe(width < 720 ? 2 : 3);
      expect(layout.reqHeadDisplay, tag).toBe(width < 720 ? "none" : "grid");
      expect(layout.opCols, tag).toBe(width < 720 ? 2 : 3);
      expect(layout.tagLines, `${tag} 操作标签不拆词`).toEqual([1, 1, 1]);
      expect(new Set(layout.opLeft).size, `${tag} 三行操作正文对齐`).toBe(1);
      expect(layout.cardsOverhang, `${tag} 概念卡内容越界`).toBe(false);
      expect(layout.reqOverhang, `${tag} 要求行内容越界`).toBe(false);
      expect(layout.horizonHeight, `${tag} 时刻表不矮于占位`).toBeGreaterThanOrEqual(42 * layout.rem);
      expect(layout.windowsHeight, `${tag} 窗口不矮于占位`).toBeGreaterThanOrEqual(14 * layout.rem);
      expect(layout.conceptsHeight, `${tag} 概念不矮于占位`).toBeGreaterThanOrEqual(30 * layout.rem);
      expect(layout.reqsHeight, `${tag} 要求不矮于占位`).toBeGreaterThanOrEqual(18 * layout.rem);
      expect(layout.opsHeight, `${tag} 要点不矮于占位`).toBeGreaterThanOrEqual(11 * layout.rem);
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
  test(`现代风 EME：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openEme(page, { theme, locale });
    await fillPlan(page);
    await revealAll(page);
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

test("像素风 EME：保留旧版计划器卡与速查块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.clock.setFixedTime(NOW);
  await page.goto("/eme");
  await expect(page.getByRole("heading", { level: 1, name: "EME 月面反射（地月地）" })).toBeVisible();
  await expect(page.locator(".md-eme-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "月球位置与通联窗口",
    "核心概念",
    "设备要求",
    "操作要点",
    "本台网格",
    "EME 频段",
  ]) {
    expect(mainText).toContain(text);
  }
  await page.getByLabel("本台网格").fill("OM89");
  const planner = page.locator("section", { has: page.getByRole("heading", { name: "月球位置与通联窗口" }) });
  await expect(planner.getByRole("status")).toContainText("此刻（UTC 11-10 00:00）");
  await expect(planner.getByRole("status")).toContainText("方位 123.5°");
  await expect(page.locator(".md-eme-page")).toHaveCount(0);
});
