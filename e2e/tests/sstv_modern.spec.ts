import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 SSTV 慢扫描电视（`/sstv`，S9 显影台 SCAN BENCH）。
 *
 * 覆盖：页头派生计数 / 四概念索引 / 296px 接收屏与读图提示 / 扫描解剖 4 张图示卡 /
 * 0–270 秒共用时间轴与 8 条模式行（族标签、读数、时间条位置、aria-labelledby）/
 * 波段梯 5 个频率与侧带 chip / 接收条 4 条与操作域关键词 chip / 模式行悬停 /
 * 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧四块版式，只做冒烟。
 */

const CONCEPTS = [
  {
    glyph: "frame",
    no: "01",
    term: "SSTV",
    tag: "整帧 / FRAME",
    desc: "Slow-Scan Television，在话音带宽内逐行传送静止图像。",
  },
  {
    glyph: "tone",
    no: "02",
    term: "频率调制",
    tag: "像素 / PIXEL",
    desc: "像素亮度用音频频率高低表示，经 SSB/FM 信道发射。",
  },
  {
    glyph: "sync",
    no: "03",
    term: "同步脉冲",
    tag: "每行 / LINE",
    desc: "每行与每帧之间的同步信号，用于对齐图像位置。",
  },
  {
    glyph: "vis",
    no: "04",
    term: "VIS 码",
    tag: "模式 / MODE",
    desc: "图像开始前的数字标识，接收端据此自动识别模式。",
  },
] as const;

const MODES = [
  ["robot", "ROBOT", "Robot 36", "320×240 · 约 36 秒", "13.33%", "快速彩色，入门首选。"],
  ["robot", "ROBOT", "Robot 72", "320×240 · 约 72 秒", "26.67%", "比 Robot 36 更抗噪声。"],
  ["martin", "MARTIN", "Martin 1", "320×256 · 约 114 秒", "42.22%", "欧洲常用彩色模式。"],
  ["martin", "MARTIN", "Martin 2", "320×256 · 约 58 秒", "21.48%", "Martin 1 的快速版。"],
  ["scottie", "SCOTTIE", "Scottie 1", "320×256 · 约 110 秒", "40.74%", "经典彩色模式，色彩还原好。"],
  ["scottie", "SCOTTIE", "Scottie 2", "320×256 · 约 71 秒", "26.30%", "Scottie 1 的快速版。"],
  [
    "scottie",
    "SCOTTIE",
    "Scottie DX",
    "320×256 · 约 269 秒",
    "99.63%",
    "慢速高抗噪：分辨率与 Scottie 1 同为 320×256，但每像素时长约 2.5 倍（行时间约 1076ms vs 428ms，总时长约 269s vs 110s），换来的是弱信号可靠性而非更高分辨率。",
  ],
  ["pd", "PD", "PD120", "640×496 · 约 126 秒", "46.67%", "现代高分辨率模式。"],
] as const;

const FREQS = [
  ["80m", "lsb", "3.845 MHz（LSB）", "LSB"],
  ["40m", "lsb", "7.171 MHz（LSB）", "LSB"],
  ["20m", "usb", "14.230 MHz（USB）", "USB"],
  ["15m", "usb", "21.340 MHz（USB）", "USB"],
  ["10m", "usb", "28.680 MHz（USB）", "USB"],
] as const;

const TIPS = [
  [
    "rx",
    "01",
    "接收",
    "SSB + 声卡",
    "接收只需普通 SSB 接收机 + 电脑/手机声卡，配合 MMSSTV、QSSTV 或手机 SSTV 应用。",
  ],
  ["audio", "02", "接口", "线路输入", "把电台音频接到电脑麦克风或线路输入即可解码，无需特殊接口。"],
  [
    "space",
    "03",
    "空间",
    "145.800 FM",
    "国际空间站不定期开展 SSTV 活动，用 145.800MHz FM 接收（437.800MHz 是其跨段 FM 中继下行，非 SSTV）。",
  ],
  ["etiquette", "04", "礼仪", "先听后发", "发射前确认频率未被占用，图像内容遵守业余无线电礼仪。"],
] as const;

const COPY = {
  zh: {
    title: "SSTV 慢扫描电视",
    subtitle: "话音带宽内传输静止图像 · 模式 · 频率",
    kicker: "MODES / IMAGE",
    suffix: "SLOW-SCAN TELEVISION",
    count: "4 概念 · 8 模式 · 5 频率 · 4 条要点",
    scope:
      "只做 SSTV 的概念、模式与频率速查：扫描概念、模式的分辨率 / 时长 / 说明、常用呼叫频率与操作要点；不展开解码器、软件配置或卫星过境预报。",
    monitorLabel: "接收屏 / RX FRAME",
    monitorTag: "逐行显影 · 示意",
    monitorNote: "屏内为示意：一帧静止图像被逐行扫出，不代表真实接收画面、分辨率或帧结构。",
    ribbon: ["VIS", "SYNC", "PIXELS"],
    indexNames: ["SSTV", "频率调制", "同步脉冲", "VIS 码"],
    conceptsTitle: "扫描解剖 / SCAN ANATOMY",
    conceptsMeta: "4 概念",
    tags: ["整帧 / FRAME", "像素 / PIXEL", "每行 / LINE", "模式 / MODE"],
    conceptsFoot: "图示只表达概念形态，不表示真实频率、比特值或帧结构。",
    modesTitle: "模式尺 / MODE RULER",
    modesMeta: "8 模式 · 0–270 秒",
    axisTitle: "一帧时长 / FRAME TIME",
    axisNote: "线性轴 · 0–270 秒",
    readoutLabel: "分辨率 · 时长 / RES · TIME",
    modesFoot:
      "时间尺按秒线性排布，条长是「约 N 秒」的比例呈现，不是扫描波形；行序按族排列，不是按时长排序。",
    bandsTitle: "波段梯 / BAND STACK",
    bandsMeta: "5 个波段 · 3.845 → 28.680 MHz",
    bandsFoot: "行序只表示常用频点，不是频谱实测。",
    notesTitle: "接收条 / RX NOTES",
    notesMeta: "4 条 · 4 个操作域",
    notesFoot: "操作域与关键词标签仅用于扫读。",
    tipTags: ["接收", "接口", "空间", "礼仪"],
    tipKeys: ["SSB + 声卡", "线路输入", "145.800 FM", "先听后发"],
    families: ["ROBOT", "ROBOT", "MARTIN", "MARTIN", "SCOTTIE", "SCOTTIE", "SCOTTIE", "PD"],
  },
  en: {
    title: "SSTV",
    subtitle: "Still images within a voice bandwidth · modes · frequencies",
    kicker: "MODES / IMAGE",
    suffix: "SLOW-SCAN TELEVISION",
    count: "4 concepts · 8 modes · 5 frequencies · 4 tips",
    scope:
      "Quick reference for SSTV only: scanning concepts, modes with resolution / duration / notes, common calling frequencies and operating tips; no decoder, software setup or satellite pass predictions.",
    monitorLabel: "RX FRAME",
    monitorTag: "Line-by-line · illustrative",
    monitorNote:
      "The screen is illustrative: a still image is scanned out line by line and does not represent a real received picture, resolution or frame structure.",
    ribbon: ["VIS", "SYNC", "PIXELS"],
    conceptsTitle: "SCAN ANATOMY",
    conceptsMeta: "4 concepts",
    tags: ["FRAME", "PIXEL", "LINE", "MODE"],
    conceptsFoot:
      "The glyphs only convey the shape of each concept and do not represent real frequencies, bit values or frame structure.",
    modesTitle: "MODE RULER",
    modesMeta: "8 modes · 0–270 s",
    axisTitle: "FRAME TIME",
    axisNote: "Linear scale · 0–270 s",
    readoutLabel: "RES · TIME",
    modesFoot:
      "The scale is linear in seconds: each bar shows the proportion of its approximate duration, not a scan waveform. Rows are grouped by family, not sorted by duration.",
    bandsTitle: "BAND STACK",
    bandsMeta: "5 bands · 3.845 → 28.680 MHz",
    bandsFoot: "The order only lists common frequencies; it is not a measured spectrum.",
    notesTitle: "RX NOTES",
    notesMeta: "4 items · 4 domains",
    notesFoot: "Domain and keyword tags are for quick reference only.",
    tipTags: ["Reception", "Interface", "Space", "Etiquette"],
    tipKeys: ["SSB + sound card", "Line input", "145.800 FM", "Listen first"],
    families: ["ROBOT", "ROBOT", "MARTIN", "MARTIN", "SCOTTIE", "SCOTTIE", "SCOTTIE", "PD"],
  },
  es: {
    title: "SSTV",
    subtitle: "Imágenes fijas dentro del ancho de banda de voz · modos · frecuencias",
    kicker: "MODOS / IMAGEN",
    suffix: "TELEVISIÓN DE BARRIDO LENTO",
    count: "4 conceptos · 8 modos · 5 frecuencias · 4 consejos",
    scope:
      "Solo consulta rápida de SSTV: conceptos de barrido, modos con resolución / duración / notas, frecuencias habituales de llamada y consejos de operación; sin decodificador, configuración de software ni predicción de pasos de satélite.",
    monitorLabel: "PANTALLA RX",
    monitorTag: "Línea a línea · ilustrativo",
    monitorNote:
      "La pantalla es ilustrativa: una imagen fija se barre línea a línea y no representa una imagen recibida real, su resolución ni la estructura de trama.",
    ribbon: ["VIS", "SYNC", "PÍXELES"],
    conceptsTitle: "ANATOMÍA DEL BARRIDO",
    conceptsMeta: "4 conceptos",
    tags: ["TRAMA", "PÍXEL", "LÍNEA", "MODO"],
    conceptsFoot:
      "Los esquemas solo expresan la forma del concepto y no representan frecuencias reales, valores de bits ni la estructura de trama.",
    modesTitle: "REGLA DE MODOS",
    modesMeta: "8 modos · 0–270 s",
    axisTitle: "DURACIÓN DE TRAMA",
    axisNote: "Escala lineal · 0–270 s",
    readoutLabel: "RES · TIEMPO",
    modesFoot:
      "La escala es lineal en segundos: cada barra muestra la proporción de su duración aproximada, no una onda de barrido. Las filas se agrupan por familia, no se ordenan por duración.",
    bandsTitle: "ESCALERA DE BANDAS",
    bandsMeta: "5 bandas · 3,845 → 28,680 MHz",
    bandsFoot: "El orden solo enumera frecuencias habituales; no es un espectro medido.",
    notesTitle: "NOTAS DE RECEPCIÓN",
    notesMeta: "4 entradas · 4 dominios",
    notesFoot: "Las etiquetas de dominio y las palabras clave solo sirven de referencia rápida.",
    tipTags: ["Recepción", "Interfaz", "Espacio", "Etiqueta"],
    tipKeys: ["SSB + tarjeta de sonido", "Entrada de línea", "145,800 FM", "Escuchar primero"],
    families: ["ROBOT", "ROBOT", "MARTIN", "MARTIN", "SCOTTIE", "SCOTTIE", "SCOTTIE", "PD"],
  },
} as const;

const PANELS = [".md-sv-anatomy", ".md-sv-ruler", ".md-sv-bands", ".md-sv-notes-panel"];

async function openSstv(
  page: Page,
  opts: { locale?: "zh" | "en" | "es"; theme?: "dark" | "light" } = {},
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
  await page.goto("/sstv");
  await expect(page.locator(".md-sv-page")).toBeVisible();
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-sv-count")).toHaveText(COPY[locale].count);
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

test("现代风 SSTV：页头接收屏、四概念索引与派生计数", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSstv(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  // 章节号由 CSS 生成，核对标题文字捕获不到。
  const titles = page.locator(".md-sv-page h2.md-panel-head-title");
  await expect(titles).toHaveCount(PANELS.length);
  expect(
    await titles.evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(PANELS.map(() => "none"));

  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-sv-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-sv-title-en")).toHaveCSS("color", await tokenColor(page, "--md-accent-ink"));
  await expect(page.locator(".md-sv-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-sv-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-sv-scope")).not.toContainText("页尾");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 四概念索引：整块 aria-hidden，只做总览。
  const index = page.locator(".md-sv-index");
  await expect(index).toHaveAttribute("aria-hidden", "true");
  await expect(index.locator(".md-sv-index-item")).toHaveCount(4);
  await expect(index.locator(".md-sv-index-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(index.locator(".md-sv-index-name")).toHaveText([...COPY.zh.indexNames]);
  // 索引紧接范围说明（原型 margin-top: 14px）；页头行轨道不得把它推到页头底边。
  const headGap = await page.evaluate(() => {
    const scope = document.querySelector(".md-sv-scope")!.getBoundingClientRect();
    const index = document.querySelector(".md-sv-index")!.getBoundingClientRect();
    return Math.round(index.top - scope.bottom);
  });
  expect(headGap, "范围说明与四概念索引间距").toBeGreaterThanOrEqual(10);
  expect(headGap, "范围说明与四概念索引间距").toBeLessThanOrEqual(20);

  // 接收屏：整块装饰，读屏跳过，不表示在线状态或真实接收画面。
  const monitor = page.locator(".md-sv-monitor");
  await expect(monitor).toHaveAttribute("aria-hidden", "true");
  expect(Math.round((await monitor.boundingBox())!.width)).toBe(296);
  await expect(monitor.locator(".md-sv-monitor-head span")).toHaveText([
    COPY.zh.monitorLabel,
    COPY.zh.monitorTag,
  ]);
  const screen = monitor.locator(".md-sv-screen-svg");
  await expect(screen).toHaveAttribute("viewBox", "0 0 240 135");
  await expect(screen).toHaveAttribute("aria-hidden", "true");
  await expect(monitor.locator(".md-sv-ribbon-cell")).toHaveText([...COPY.zh.ribbon]);
  await expect(page.locator(".md-sv-monitor-note")).toHaveText(COPY.zh.monitorNote);

  // 设计板专用面板不进产品页；页面没有新增可聚焦控件。
  const pageText = await page.locator(".md-sv-page").innerText();
  for (const forbidden of ["版式状态 / LAYOUT", "数据契约 / DATA CONTRACT", "族级参考", "页尾 / AFTER"]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-sv-page").locator("a, button, input, select, textarea")).toHaveCount(0);
});

test("现代风 SSTV：扫描解剖 4 张图示卡与 4 个概念", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSstv(page);

  const panel = page.locator(".md-sv-anatomy");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText(COPY.zh.conceptsTitle);
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.conceptsMeta);
  await expect(panel.locator(".md-panel-head-meta")).not.toContainText("逐字照录");

  const cards = panel.locator(".md-sv-concept");
  await expect(cards).toHaveCount(4);
  for (const [i, concept] of CONCEPTS.entries()) {
    const card = cards.nth(i);
    await expect(card).toHaveAttribute("data-glyph", concept.glyph);
    await expect(card.locator(".md-sv-concept-frame")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-sv-glyph")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-sv-glyph")).toHaveAttribute("viewBox", "0 0 120 64");
    await expect(card.locator(".md-sv-concept-no")).toHaveText(concept.no);
    await expect(card.locator(".md-sv-concept-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-sv-concept-term")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-sv-concept-term")).toHaveText(concept.term);
    await expect(card.locator(".md-sv-concept-tag")).toHaveText(concept.tag);
    await expect(card.locator(".md-sv-concept-desc")).toHaveText(concept.desc);
  }
  // VIS 位格：8 格，点亮序列 1 0 1 1 0 1 0 1。
  const visCells = cards.nth(3).locator(".md-sv-glyph rect");
  await expect(visCells).toHaveCount(8);
  expect(
    await visCells.evaluateAll((els) => els.map((el) => el.getAttribute("fill-opacity"))),
  ).toEqual(["0.55", "0", "0.55", "0.55", "0", "0.55", "0", "0.55"]);
  await expect(panel.locator(".md-sv-panel-foot")).toHaveText(COPY.zh.conceptsFoot);

  const accent = await tokenColor(page, "--md-accent");
  await expect(cards.nth(0).locator(".md-sv-glyph")).toHaveCSS("color", accent);
  await expect(cards.nth(3).locator(".md-sv-glyph")).toHaveCSS("color", accent);

  // 几何：桌面 4 列等宽。
  const widths = await cards.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths.every((w) => Math.abs(w - widths[0]) <= 1)).toBe(true);
});

test("现代风 SSTV：模式尺 0–270 秒时间轴与 8 条模式行", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSstv(page);

  const panel = page.locator(".md-sv-ruler");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText(COPY.zh.modesTitle);
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.modesMeta);

  // 时间轴：0 / 60 / 120 / 180 / 240 / 270，与模式条共用位置函数。
  await expect(panel.locator(".md-sv-axis-title")).toHaveText(COPY.zh.axisTitle);
  await expect(panel.locator(".md-sv-axis-note")).toHaveText(COPY.zh.axisNote);
  const track = panel.locator(".md-sv-axis-track");
  await expect(track).toHaveAttribute("aria-hidden", "true");
  const ticks = track.locator(".md-sv-axis-tick");
  await expect(ticks).toHaveCount(6);
  await expect(ticks.locator("span")).toHaveText(["0", "60", "120", "180", "240", "270"]);
  expect(await ticks.evaluateAll((els) => els.map((el) => el.getAttribute("data-major")))).toEqual([
    "0",
    "1",
    "1",
    "1",
    "1",
    "0",
  ]);
  expect(await ticks.evaluateAll((els) => els.map((el) => el.getAttribute("style")))).toEqual([
    "left:0.00%",
    "left:22.22%",
    "left:44.44%",
    "left:66.67%",
    "left:88.89%",
    "left:100.00%",
  ]);

  const rows = panel.locator(".md-sv-mode");
  await expect(rows).toHaveCount(MODES.length);
  for (const [i, mode] of MODES.entries()) {
    const [family, label, name, readout, width, desc] = mode;
    const row = rows.nth(i);
    await expect(row).toHaveAttribute("data-family", family);
    await expect(row).toHaveAttribute("aria-labelledby", `md-sv-mode-${i + 1}`);
    await expect(row.locator(".md-sv-mode-no")).toHaveText(`0${i + 1}`);
    await expect(row.locator(".md-sv-mode-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-sv-mode-name")).toHaveText(name);
    await expect(row.locator(".md-sv-mode-name")).toHaveAttribute("id", `md-sv-mode-${i + 1}`);
    await expect(row.locator(".md-sv-mode-family")).toHaveText(label);
    await expect(row.locator(".md-sv-readout-label")).toHaveText(COPY.zh.readoutLabel);
    await expect(row.locator(".md-sv-readout-value")).toHaveText(readout);
    await expect(row.locator(".md-sv-track")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-sv-grid")).toHaveCount(6);
    await expect(row.locator(".md-sv-bar")).toHaveAttribute("style", `width:${width}`);
    await expect(row.locator(".md-sv-desc")).toHaveText(desc);
  }
  await expect(panel.locator(".md-sv-panel-foot")).toHaveText(COPY.zh.modesFoot);
  await expect(panel.locator(".md-sv-panel-foot")).not.toContainText("逐字照录");

  // 几何：桌面 44 / 1fr / 196；按族四色；Scottie DX 的条几乎满格、行高最大。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const rows = [...document.querySelectorAll(".md-sv-mode")] as HTMLElement[];
    const cols = getComputedStyle(rows[0]).gridTemplateColumns.split(" ").map(parseFloat);
    const firstTrack = rect(rows[0].querySelector(".md-sv-track")!);
    const firstBar = rect(rows[0].querySelector(".md-sv-bar")!);
    const lastTrack = rect(rows[6].querySelector(".md-sv-track")!);
    const lastBar = rect(rows[6].querySelector(".md-sv-bar")!);
    return {
      rows: rows.length,
      cols,
      trackHeight: firstTrack.height,
      barHeight: firstBar.height,
      smallRatio: firstBar.width / firstTrack.width,
      largeRatio: lastBar.width / lastTrack.width,
      heights: rows.map((row) => rect(row).height),
      families: rows.map((row) => row.getAttribute("data-family")),
      barColors: rows.map((row) => getComputedStyle(row.querySelector(".md-sv-bar")!).backgroundColor),
      readoutWidth: rect(rows[0].querySelector(".md-sv-readout-value")!).width,
      noWidth: rect(q(".md-sv-mode-no")).width,
    };
  });
  expect(geometry.rows).toBe(8);
  expect(geometry.cols).toHaveLength(3);
  expect(geometry.cols[0]).toBeCloseTo(44, 0);
  expect(geometry.cols[2]).toBeCloseTo(196, 0);
  expect(geometry.trackHeight).toBe(12);
  expect(geometry.barHeight).toBe(8);
  expect(geometry.smallRatio).toBeGreaterThan(0.12);
  expect(geometry.smallRatio).toBeLessThan(0.15);
  expect(geometry.largeRatio).toBeGreaterThan(0.98);
  expect(geometry.heights[6]).toBeGreaterThan(geometry.heights[0]);
  expect(new Set(geometry.families).size).toBe(4);
  expect(geometry.barColors[0]).not.toBe(geometry.barColors[2]);
  expect(geometry.barColors[2]).not.toBe(geometry.barColors[4]);
  expect(geometry.barColors[4]).not.toBe(geometry.barColors[7]);
  expect(geometry.readoutWidth).toBeGreaterThan(0);
});

test("现代风 SSTV：波段梯 5 个频率与接收条 4 条要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSstv(page);

  const bands = page.locator(".md-sv-bands");
  const bandsTitle = bands.locator(".md-panel-head-title");
  await expect(bandsTitle).toHaveText(COPY.zh.bandsTitle);
  await expect(bandsTitle).toHaveJSProperty("tagName", "H2");
  await expect(bands.locator(".md-panel-head-meta")).toHaveText(COPY.zh.bandsMeta);
  const bandRows = bands.locator(".md-sv-band");
  await expect(bandRows).toHaveCount(FREQS.length);
  for (const [i, [band, sideband, freq, chip]] of FREQS.entries()) {
    const row = bandRows.nth(i);
    await expect(row).toHaveAttribute("data-band", band);
    await expect(row).toHaveAttribute("data-sideband", sideband);
    await expect(row.locator(".md-sv-band-dot")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-sv-band-badge")).toHaveText(band);
    await expect(row.locator(".md-sv-band-freq")).toHaveText(freq);
    await expect(row.locator(".md-sv-band-sb")).toHaveText(chip);
  }
  await expect(bands.locator(".md-sv-panel-foot")).toHaveText(COPY.zh.bandsFoot);

  const accent = await tokenColor(page, "--md-accent");
  const blue = await tokenColor(page, "--md-blue");
  await expect(bandRows.nth(0).locator(".md-sv-band-dot")).toHaveCSS("background-color", accent);
  await expect(bandRows.nth(2).locator(".md-sv-band-dot")).toHaveCSS("background-color", blue);

  const notes = page.locator(".md-sv-notes-panel");
  const notesTitle = notes.locator(".md-panel-head-title");
  await expect(notesTitle).toHaveText(COPY.zh.notesTitle);
  await expect(notesTitle).toHaveJSProperty("tagName", "H2");
  await expect(notes.locator(".md-panel-head-meta")).toHaveText(COPY.zh.notesMeta);
  const tipRows = notes.locator(".md-sv-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  for (const [i, [domain, no, tag, key, text]] of TIPS.entries()) {
    const row = tipRows.nth(i);
    await expect(row).toHaveAttribute("data-domain", domain);
    await expect(row.locator(".md-sv-tip-no")).toHaveText(no);
    await expect(row.locator(".md-sv-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-sv-tip-tag")).toHaveText(tag);
    await expect(row.locator(".md-sv-tip-text")).toHaveText(text);
    await expect(row.locator(".md-sv-tip-key")).toHaveText(key);
  }
  await expect(notes.locator(".md-sv-panel-foot")).toHaveText(COPY.zh.notesFoot);
  await expect(notes.locator("input, [role='checkbox']")).toHaveCount(0);

  // 几何：下半版 1 : 1.08；接收条左边缘 2px 域色（rx 中性 / 蓝 / 紫 / 绿）。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const deckCols = getComputedStyle(q(".md-sv-deck")).gridTemplateColumns.split(" ").map(parseFloat);
    const leftBorders = [...document.querySelectorAll(".md-sv-tip")].map(
      (row) => getComputedStyle(row).borderLeftWidth,
    );
    return {
      deckCols,
      leftBorders,
      bandsTop: rect(q(".md-sv-bands")).top,
      notesTop: rect(q(".md-sv-notes-panel")).top,
      bandListLeft: getComputedStyle(q(".md-sv-band-list"), "::before").left,
      bandListPosition: getComputedStyle(q(".md-sv-band-list"), "::before").position,
    };
  });
  expect(geometry.deckCols).toHaveLength(2);
  expect(geometry.deckCols[1] / geometry.deckCols[0]).toBeGreaterThan(1.0);
  expect(geometry.deckCols[1] / geometry.deckCols[0]).toBeLessThan(1.16);
  expect(Math.round(geometry.bandsTop)).toBe(Math.round(geometry.notesTop));
  expect(geometry.leftBorders).toEqual(["2px", "2px", "2px", "2px"]);
  expect(geometry.bandListPosition).toBe("absolute");
  expect(geometry.bandListLeft).toBe("28px");
});

for (const theme of ["dark", "light"] as const) {
  test(`现代风 SSTV：模式行悬停只换底色（${theme}），不改布局与指针`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openSstv(page, { theme });
    const row = page.locator(".md-sv-mode").first();
    await expect(row).toHaveCSS("transition-property", "background-color");
    const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
    const expected = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = "color-mix(in srgb, var(--md-accent) 3%, transparent)";
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    expect(expected, `${theme} 悬停为 3% 行动色洗底`).not.toBe(before);
    const height = await row.evaluate((el) => getComputedStyle(el).height);
    await row.hover();
    await expect(row).toHaveCSS("background-color", expected);
    expect(await row.evaluate((el) => getComputedStyle(el).height)).toBe(height);
    expect(await row.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
  });
}

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 SSTV：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openSstv(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-sv-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-sv-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-sv-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-sv-monitor-head span")).toHaveText([
      copy.monitorLabel,
      copy.monitorTag,
    ]);
    await expect(page.locator(".md-sv-ribbon-cell")).toHaveText([...copy.ribbon]);
    await expect(page.locator(".md-sv-monitor-note")).toHaveText(copy.monitorNote);
    await expect(page.locator(".md-sv-anatomy .md-panel-head-title")).toHaveText(copy.conceptsTitle);
    await expect(page.locator(".md-sv-anatomy .md-panel-head-meta")).toHaveText(copy.conceptsMeta);
    await expect(page.locator(".md-sv-concept-tag")).toHaveText([...copy.tags]);
    await expect(page.locator(".md-sv-anatomy .md-sv-panel-foot")).toHaveText(copy.conceptsFoot);
    await expect(page.locator(".md-sv-ruler .md-panel-head-title")).toHaveText(copy.modesTitle);
    await expect(page.locator(".md-sv-ruler .md-panel-head-meta")).toHaveText(copy.modesMeta);
    await expect(page.locator(".md-sv-axis-title")).toHaveText(copy.axisTitle);
    await expect(page.locator(".md-sv-axis-note")).toHaveText(copy.axisNote);
    await expect(page.locator(".md-sv-readout-label").first()).toHaveText(copy.readoutLabel);
    await expect(page.locator(".md-sv-mode-family")).toHaveText([...copy.families]);
    await expect(page.locator(".md-sv-ruler .md-sv-panel-foot")).toHaveText(copy.modesFoot);
    await expect(page.locator(".md-sv-bands .md-panel-head-title")).toHaveText(copy.bandsTitle);
    await expect(page.locator(".md-sv-bands .md-panel-head-meta")).toHaveText(copy.bandsMeta);
    await expect(page.locator(".md-sv-bands .md-sv-panel-foot")).toHaveText(copy.bandsFoot);
    await expect(page.locator(".md-sv-notes-panel .md-panel-head-title")).toHaveText(copy.notesTitle);
    await expect(page.locator(".md-sv-notes-panel .md-panel-head-meta")).toHaveText(copy.notesMeta);
    await expect(page.locator(".md-sv-tip-tag")).toHaveText([...copy.tipTags]);
    await expect(page.locator(".md-sv-tip-key")).toHaveText([...copy.tipKeys]);
    await expect(page.locator(".md-sv-notes-panel .md-sv-panel-foot")).toHaveText(copy.notesFoot);
    await expect(page.locator(".md-sv-scope")).not.toContainText("{}");

    if (locale === "zh") {
      await expect(page.locator(".md-sv-concept-term")).toHaveText(CONCEPTS.map((c) => c.term));
      await expect(page.locator(".md-sv-mode-name")).toHaveText(MODES.map((m) => m[2]));
      await expect(page.locator(".md-sv-band-freq")).toHaveText(FREQS.map((f) => f[2]));
      await expect(page.locator(".md-sv-tip-tag")).toHaveText(TIPS.map((t) => t[2]));
    } else {
      if (locale === "es") {
        await expect(page.locator(".md-sv-index-name").nth(1)).toHaveText("Modulación de frecuencia");
        const freqs = page.locator(".md-sv-band-freq");
        await expect(freqs.first()).toHaveText("3,845 MHz (LSB)");
        await expect(freqs.last()).toHaveText("28,680 MHz (USB)");
        await expect(page.locator(".md-sv-tip[data-domain='space'] .md-sv-tip-text"))
          .toContainText("145,800 MHz FM");
      }
      // 中文原文经知识库词典翻译；外语界面不应残留中文正文。
      await expect
        .poll(
          () =>
            page
              .locator(".md-sv-concept-desc")
              .first()
              .evaluate((el) => el.textContent || ""),
          { message: `${locale} 概念说明译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      await expect
        .poll(
          () =>
            page
              .locator(".md-sv-desc")
              .first()
              .evaluate((el) => el.textContent || ""),
          { message: `${locale} 模式说明译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      await expect
        .poll(
          () =>
            page
              .locator(".md-sv-tip-text")
              .first()
              .evaluate((el) => el.textContent || ""),
          { message: `${locale} 要点译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-sv-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1080, 1024, 1023, 900, 720, 719, 640, 480, 390, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const metaInfo = (panel: string) => {
          const title = q(`${panel} .md-panel-head-title`).getBoundingClientRect();
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          const wrapped = rect.top >= title.bottom;
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
            wrapped,
            gap: Math.round(rect.left - (wrapped ? title.left : title.right)),
          };
        };
        const monitor = q(".md-sv-monitor");
        const concept = q(".md-sv-concept");
        const mode = q(".md-sv-mode");
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          monitorWidth: monitor.getBoundingClientRect().width,
          monitorDisplay: getComputedStyle(monitor).display,
          headSideWidth: q(".md-sv-head-side").getBoundingClientRect().width,
          monitorSvgViewWidth: Number(
            (document.querySelector(".md-sv-screen-svg")?.getAttribute("viewBox") ?? "0 0 240 135")
              .split(" ")[2],
          ),
          monitorSvgHeight: (document.querySelector(".md-sv-screen-svg") as SVGElement | null)
            ?.getBoundingClientRect().height ?? 0,
          indexCols: cs(".md-sv-index").gridTemplateColumns.split(" ").length,
          indexGap: Math.round(
            q(".md-sv-index").getBoundingClientRect().top
              - q(".md-sv-scope").getBoundingClientRect().bottom,
          ),
          // 相邻列被长术语覆盖时，整页仍可能没有横向滚动条。
          indexOverflow: Array.from(document.querySelectorAll(".md-sv-index-item"), (item) =>
            item.scrollWidth - item.clientWidth,
          ),
          bodySizes: [".md-sv-concept-desc", ".md-sv-desc", ".md-sv-tip-text"].map(
            (sel) => cs(sel).fontSize,
          ),
          conceptsCols: cs(".md-sv-concepts").gridTemplateColumns.split(" ").length,
          conceptDisplay: getComputedStyle(concept).display,
          conceptCols: getComputedStyle(concept).gridTemplateColumns,
          frameBorderRight: cs(".md-sv-concept-frame").borderRightWidth,
          frameBorderBottom: cs(".md-sv-concept-frame").borderBottomWidth,
          modeCols: getComputedStyle(mode).gridTemplateColumns.split(" ").map(parseFloat),
          modeColCount: getComputedStyle(mode).gridTemplateColumns.split(" ").length,
          readoutAlign: cs(".md-sv-mode-readout").alignItems,
          deckCols: cs(".md-sv-deck").gridTemplateColumns.split(" ").length,
          axisLastDisplay: getComputedStyle(
            q(".md-sv-axis-tick:last-child span"),
          ).display,
          bandSbDisplay: getComputedStyle(q(".md-sv-band-sb")).display,
          tipCols: cs(".md-sv-tip").gridTemplateColumns.split(" ").length,
          heads: [
            metaInfo(".md-sv-anatomy"),
            metaInfo(".md-sv-ruler"),
            metaInfo(".md-sv-bands"),
            metaInfo(".md-sv-notes-panel"),
          ],
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-sv-scope, .md-sv-monitor-head span, .md-sv-monitor-note, .md-sv-index-no, .md-sv-index-name, .md-sv-concept-no, .md-sv-concept-tag, .md-sv-concept-desc, .md-sv-axis-note, .md-sv-axis-tick span, .md-sv-mode-family, .md-sv-readout-label, .md-sv-desc, .md-sv-panel-foot, .md-sv-band-sb, .md-sv-tip-tag, .md-sv-tip-text, .md-sv-tip-key",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.indexOverflow, `${tag} 四概念索引`).toHaveLength(4);
      for (const [i, overflow] of layout.indexOverflow.entries()) {
        expect.soft(overflow, `${tag} 索引 ${i + 1} 越界`).toBeLessThanOrEqual(1);
      }
      expect(layout.indexGap, `${tag} 范围说明与四概念索引间距`).toBeGreaterThanOrEqual(10);
      expect(layout.indexGap, `${tag} 范围说明与四概念索引间距`).toBeLessThanOrEqual(20);
      expect.soft(layout.bodySizes, `${tag} 概念、模式、接收条字号`).toEqual([
        "12.5px", "13.5px", "12.5px",
      ]);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.monitorDisplay, tag).not.toBe("none");
      expect(layout.monitorSvgViewWidth, `${tag} 接收屏 viewBox 宽度`).toBeGreaterThanOrEqual(240);
      expect(layout.monitorSvgHeight, `${tag} 接收屏高度不超过紧凑上限`).toBeLessThanOrEqual(168);
      for (const head of layout.heads) {
        expect(head.visible, `${tag} ${head.panel} 口径可见`).toBe(true);
        if (width < 720) {
          expect.soft(head.gap, `${tag} ${head.panel} 同行相隔 10px，换行左对齐`).toBe(
            head.wrapped ? 0 : 10,
          );
        }
      }
      if (locale === "zh") {
        expect(layout.labelSizes.length, `${tag} 中文标签已渲染`).toBeGreaterThan(0);
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.monitorWidth, tag).toBeCloseTo(296, 0);
        expect(layout.headSideWidth, tag).toBeCloseTo(296, 0);
        expect(layout.monitorSvgViewWidth, `${tag} 桌面保持原比例`).toBe(240);
        expect(layout.indexCols, tag).toBe(4);
        expect(layout.conceptsCols, tag).toBe(4);
        expect(layout.conceptDisplay, tag).toBe("flex");
        expect(layout.frameBorderRight, tag).toBe("0px");
        expect(layout.modeColCount, tag).toBe(3);
        expect(layout.modeCols[0], tag).toBeCloseTo(44, 0);
        expect(layout.modeCols[2], tag).toBeCloseTo(196, 0);
        expect(layout.readoutAlign, tag).toBe("flex-end");
        expect(layout.deckCols, tag).toBe(2);
        expect(layout.axisLastDisplay, tag).not.toBe("none");
        expect(layout.bandSbDisplay, tag).not.toBe("none");
        expect(layout.tipCols, tag).toBe(4);
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect(layout.monitorWidth, `${tag} 接收屏铺满页头`).toBeCloseTo(layout.headSideWidth, 0);
        expect(layout.monitorSvgViewWidth, `${tag} 接收屏按宽度重绘`).toBeGreaterThan(240);
        expect(layout.indexCols, tag).toBe(4);
        expect(layout.conceptsCols, tag).toBe(2);
        expect(layout.conceptDisplay, tag).toBe("flex");
        expect(layout.frameBorderRight, tag).toBe("0px");
        expect(layout.modeColCount, tag).toBe(3);
        expect(layout.modeCols[0], tag).toBeCloseTo(38, 0);
        expect(layout.modeCols[2], tag).toBeCloseTo(170, 0);
        expect(layout.readoutAlign, tag).toBe("flex-end");
        expect(layout.deckCols, tag).toBe(1);
        expect(layout.axisLastDisplay, tag).not.toBe("none");
        expect(layout.bandSbDisplay, tag).not.toBe("none");
        expect(layout.tipCols, tag).toBe(4);
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect(layout.monitorWidth, `${tag} 接收屏铺满页头`).toBeCloseTo(layout.headSideWidth, 0);
        expect(layout.indexCols, tag).toBe(2);
        expect(layout.conceptsCols, tag).toBe(1);
        expect(layout.conceptDisplay, tag).toBe("grid");
        expect(layout.conceptCols.split(" ")[0], tag).toBe("96px");
        expect(layout.frameBorderRight, tag).toBe("1px");
        expect(layout.frameBorderBottom, tag).toBe("0px");
        expect(layout.modeColCount, tag).toBe(2);
        expect(layout.readoutAlign, tag).toBe("flex-start");
        expect(layout.deckCols, tag).toBe(1);
        expect(layout.axisLastDisplay, tag).toBe("none");
        expect(layout.bandSbDisplay, tag).toBe("none");
        expect(layout.tipCols, tag).toBe(2);
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-sv-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风 SSTV：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openSstv(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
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

test("像素风 SSTV：保留旧四块版式与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/sstv");
  await expect(page.getByRole("heading", { name: "SSTV 慢扫描电视" })).toBeVisible();
  await expect(page.locator(".md-sv-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("常用频率");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("Slow-Scan Television，在话音带宽内逐行传送静止图像。");
  expect(mainText).toContain("慢速高抗噪：分辨率与 Scottie 1 同为 320×256");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText(
    "Slow-Scan Television: transmite imágenes fijas línea a línea dentro del ancho de banda de voz.",
  );
  await expect(page.locator(".md-sv-page")).toHaveCount(0);
});
