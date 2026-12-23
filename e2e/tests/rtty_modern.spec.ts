import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 RTTY / PSK31（`/rtty`，S9 电传台 TELETYPE BENCH）。
 *
 * 覆盖：页头派生计数与 300px 双通道监看（RTTY 双音方波 / PSK31 相移正弦）/ 0–70 波特
 * 共用速度尺与三条键盘模式定位（45.45 / 31.25 / 62.5）/ 5 条模式行（身份 / 读数 / 轨道 /
 * 说明）+ WEAK SIGNAL 分隔与 JT65 周期轨道、JS8Call 12 格帧条 / 波段梯 5 个频率与 40m
 * 中国标注 / 操作纸条 4 条与操作域关键词 chip / 中文页尾自测与相关主题 / 三语 × 多档宽度
 * 版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版表格，只做冒烟。
 */

const MODES = [
  ["rtty", "RTTY", "无线电传", "RTTY", "速率 / RATE", "45.45 波特", "170Hz 频移", "45.45 波特、170Hz 频移，竞赛主力模式。"],
  ["psk31", "PSK31", "相移键控", "PSK", "速率 / RATE", "31.25 波特", "窄带", "31.25 波特窄带，适合弱信号键盘聊天。"],
  ["psk63", "PSK63", "高速相移键控", "PSK", "速率 / RATE", "62.5 波特", "速度翻倍", "62.5 波特，竞赛时速度翻倍。"],
  ["jt65", "JT65", "弱信号", "弱信号", "周期 / CYCLE", "1 分钟周期", "EME · 小功率", "1 分钟一个周期，用于 EME 与小功率远距离。"],
  ["js8call", "JS8Call", "弱信号聊天", "弱信号", "帧 / FRAME", "FT8 结构", "实时文字", "基于 FT8 信号结构，支持实时文字对话。"],
] as const;

const FREQS = [
  ["80m", "0", "3.580 MHz", "80m RTTY。"],
  ["40m", "1", "7.043 MHz", "40m RTTY（中国）。"],
  ["20m", "0", "14.080 MHz", "20m RTTY。"],
  ["15m", "0", "21.080 MHz", "15m RTTY。"],
  ["10m", "0", "28.080 MHz", "10m RTTY。"],
] as const;

const TIPS = [
  ["contest", "01", "竞赛", "CQ TEST", "竞赛中 RTTY 常用「CQ TEST」加呼号，交换序号。"],
  ["level", "02", "电平", "音频驱动", "控制音频驱动电平，避免过载导致信号失真。"],
  ["select", "03", "选通", "FSK / AFSK", "RTTY 用 FSK 或 AFSK，注意与收发信机选通配合。"],
  ["power", "04", "功率", "5–30W", "PSK31 功率无需太大，5–30W 足以稳定通联。"],
] as const;

const COPY = {
  zh: {
    title: "RTTY / PSK31",
    subtitle: "无线电传 · 相移键控 · 传统数据模式",
    kicker: "MODES / LEGACY DATA",
    suffix: "RADIOTELETYPE / PSK31",
    count: "5 模式 · 5 频率 · 4 条要点",
    scope:
      "只做传统数据模式的速查：模式 / 别名 / 说明、常用频率、操作要点。PSK31 解码与数字模式总览属于相邻页面。",
    monitorTitle: "双通道监看 / DUAL TRACE",
    monitorScope: "波形示意",
    monitorNote: "波形只表示 FSK 双音与 PSK 相移，不表示实测频谱。",
    modesPanel: "模式带 / MODE STRIP",
    modesMeta: "5 模式 · 键盘流 3 + 弱信号 2",
    axisTitle: "键盘模式速度 / KEYBOARD SPEED",
    axisNote: "线性轴 · 0–70 波特",
    divider: "弱信号 / 不走波特轴 · 周期与帧结构",
    modesFoot:
      "速度尺只表示 0–70 波特范围内的相对位置；JT65 / JS8Call 的周期与帧结构只做定性轨道，不是波特读数。",
    bandsPanel: "波段梯 / BAND STACK",
    bandsMeta: "5 个波段 · 3.580 → 28.080 MHz",
    china: "中国",
    bandsFoot: "行序只表示常用频点，不是频谱实测。",
    tipsPanel: "操作纸条 / OPERATING TAPE",
    tipsMeta: "4 条 · 4 个操作域",
    tipsFoot: "操作域与关键词标签仅用于扫读，不是额外参数。",
    selectTag: TIPS[2][2],
    selectText: TIPS[2][4],
  },
  en: {
    title: "RTTY / PSK31",
    subtitle: "Radioteletype · phase-shift keying · legacy data modes",
    kicker: "MODES / LEGACY DATA",
    suffix: "RADIOTELETYPE / PSK31",
    count: "5 modes · 5 frequencies · 4 tips",
    scope:
      "A quick reference for legacy data modes: mode / alias / notes, common frequencies and operating tips. The PSK31 decoder and the digital-mode overview live on neighbouring pages.",
    monitorTitle: "DUAL TRACE",
    monitorScope: "Illustrative waveform",
    monitorNote:
      "The traces only illustrate the two FSK tones and the PSK phase shift, not a measured spectrum.",
    modesPanel: "MODE STRIP",
    modesMeta: "5 modes · keyboard 3 + weak-signal 2",
    axisTitle: "KEYBOARD SPEED",
    axisNote: "Linear scale · 0–70 baud",
    divider: "Weak signal · off the baud scale · cycle and frame structure",
    modesFoot:
      "The speed scale only shows relative positions across 0–70 baud; the cycle and frame tracks for JT65 / JS8Call are qualitative, not baud readings.",
    bandsPanel: "BAND STACK",
    bandsMeta: "5 bands · 3.580 → 28.080 MHz",
    china: "China",
    bandsFoot: "The order only lists common frequencies; it is not a measured spectrum.",
    tipsPanel: "OPERATING TAPE",
    tipsMeta: "4 items · 4 domains",
    tipsFoot: "Domain and keyword tags are for scanning only, not extra parameters.",
    selectTag: "Keying",
    selectText: "RTTY uses FSK or AFSK. Match the transceiver settings to the keying method.",
  },
  es: {
    title: "RTTY / PSK31",
    subtitle: "Radioteletipo · modulación por desplazamiento de fase · modos de datos clásicos",
    kicker: "MODES / LEGACY DATA",
    suffix: "RADIOTELETYPE / PSK31",
    count: "5 modos · 5 frecuencias · 4 consejos",
    scope:
      "Referencia rápida de los modos de datos clásicos: modo / alias / notas, frecuencias habituales y consejos de operación. El decodificador PSK31 y el resumen de modos digitales están en páginas vecinas.",
    monitorTitle: "DOBLE TRAZA",
    monitorScope: "Forma de onda ilustrativa",
    monitorNote:
      "Las trazas solo ilustran los dos tonos FSK y el desplazamiento de fase PSK; no son un espectro medido.",
    modesPanel: "FRANJA DE MODOS",
    modesMeta: "5 modos · teclado 3 + señal débil 2",
    axisTitle: "VELOCIDAD DE TECLADO",
    axisNote: "Escala lineal · 0–70 baudios",
    divider: "Señal débil · fuera de la escala de baudios · ciclo y estructura de trama",
    modesFoot:
      "La escala de velocidad solo muestra posiciones relativas entre 0 y 70 baudios; las pistas de ciclo y trama de JT65 / JS8Call son cualitativas, no lecturas en baudios.",
    bandsPanel: "ESCALERA DE BANDAS",
    bandsMeta: "5 bandas · 3.580 → 28.080 MHz",
    china: "China",
    bandsFoot: "El orden solo enumera frecuencias habituales; no es un espectro medido.",
    tipsPanel: "CINTA DE OPERACIÓN",
    tipsMeta: "4 entradas · 4 dominios",
    tipsFoot:
      "Las etiquetas de dominio y palabra clave solo sirven para hojear; no son parámetros adicionales.",
    selectTag: "Manipulación",
    selectText: "El RTTY usa FSK o AFSK. Ajuste el transceptor al método de manipulación elegido.",
  },
} as const;

const PANELS = [".md-rt-rack", ".md-rt-bands", ".md-rt-tips"];

async function openRtty(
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
  await page.goto("/rtty");
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".md-rt-count")).toHaveText(COPY[locale].count);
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

test("现代风 RTTY / PSK31：页头双通道监看与派生计数", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRtty(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "RTTY / PSK31" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-rt-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-rt-title-en")).toHaveCSS("color", "rgb(255, 138, 99)");
  await expect(page.locator(".md-rt-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-rt-count i")).toHaveText(["·", "·"]);
  await expect(page.locator(".md-rt-count i").first()).toHaveAttribute("aria-hidden", "true");
  expect(await page.locator(".md-rt-count").evaluate((el) => getComputedStyle(el).columnGap)).toBe(
    "6px",
  );
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-rt-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-rt-scope")).not.toContainText("页尾");
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 双通道监看：300px 纵排，两行通道 + 示意波形 + 读数 + 脚注。
  const monitor = page.locator(".md-rt-monitor");
  await expect(monitor).toHaveCSS("width", "300px");
  await expect(monitor.locator(".md-rt-monitor-head span")).toHaveText([
    COPY.zh.monitorTitle,
    COPY.zh.monitorScope,
  ]);
  const rows = monitor.locator(".md-rt-monitor-row");
  await expect(rows).toHaveCount(2);
  await expect(rows.locator(".md-rt-monitor-name")).toHaveText(["RTTY", "PSK31"]);
  await expect(rows.nth(0)).toHaveAttribute("data-family", "rtty");
  await expect(rows.nth(1)).toHaveAttribute("data-family", "psk");
  await expect(rows.locator(".md-rt-monitor-baud")).toHaveText(["45.45 波特", "31.25 波特"]);
  await expect(rows.locator(".md-rt-monitor-sub")).toHaveText(["170Hz 频移", "窄带"]);
  await expect(rows.locator(".md-rt-monitor-trace svg")).toHaveCount(2);
  await expect(rows.locator(".md-rt-monitor-trace svg").first()).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  const traceColors = await rows
    .locator(".md-rt-monitor-trace")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).color));
  expect(traceColors[0]).toBe("rgb(255, 106, 61)");
  expect(traceColors[1]).toBe("rgb(111, 140, 255)");
  // 八个等长半波：只有相移标记两侧的半波在中线同侧，不能只画一条竖线。
  const psk = rows.nth(1).locator("svg");
  const viewWidth = Number(
    ((await psk.getAttribute("viewBox")) ?? "").trim().split(/[\s,]+/)[2],
  );
  const wave = await psk.locator("path[stroke-width]").evaluate((path) => {
    const el = path as SVGPathElement;
    const length = el.getTotalLength();
    const point = (fraction: number) => el.getPointAtLength(length * fraction);
    const mid = point(0.5);
    return {
      x: mid.x,
      y: mid.y,
      signs: Array.from({ length: 8 }, (_, i) => Math.sign(point((i + 0.5) / 8).y - 14)),
    };
  });
  const marker = await psk.locator("path").last().getAttribute("d");
  const markerX = Number((/^M([\d.]+) 2v24$/.exec(marker ?? "") ?? [])[1]);
  expect(markerX).toBeCloseTo(viewWidth / 2, 1);
  expect(wave.x).toBeCloseTo(viewWidth / 2, 0);
  expect(wave.y).toBeCloseTo(14, 1);
  expect(wave.signs).toEqual([-1, 1, -1, 1, 1, -1, 1, -1]);
  await expect(page.locator(".md-rt-monitor-note")).toHaveText(COPY.zh.monitorNote);
});

test("现代风 RTTY / PSK31：共用速度尺、五条模式与弱信号轨道", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRtty(page);

  const panel = page.locator(".md-rt-rack");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText(COPY.zh.modesPanel);
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  expect(await panelTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.modesMeta);

  // 速度尺：0 / 31.25 / 45.45 / 62.5 / 70 五个刻度，位置由 0–70 线性轴派生。
  await expect(panel.locator(".md-rt-axis-title")).toHaveText(COPY.zh.axisTitle);
  await expect(panel.locator(".md-rt-axis-note")).toHaveText(COPY.zh.axisNote);
  const ticks = panel.locator(".md-rt-axis-tick");
  await expect(ticks).toHaveCount(5);
  await expect(ticks.locator("span")).toHaveText(["0", "31.25", "45.45", "62.5", "70"]);
  expect(await ticks.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.left))).toEqual(
    ["0%", "44.64%", "64.93%", "89.29%", "100%"],
  );
  expect(await ticks.evaluateAll((els) => els.map((el) => el.getAttribute("data-major")))).toEqual(
    ["0", "1", "1", "1", "0"],
  );
  await expect(panel.locator(".md-rt-axis-track")).toHaveAttribute("aria-hidden", "true");

  // 5 条模式：身份 / 读数 / 轨道 / 说明原文。
  const modes = panel.locator(".md-rt-mode");
  await expect(modes).toHaveCount(MODES.length);
  expect(await modes.evaluateAll((els) => els.map((el) => el.getAttribute("data-mode")))).toEqual(
    MODES.map((mode) => mode[0]),
  );
  expect(await modes.evaluateAll((els) => els.map((el) => el.getAttribute("data-family")))).toEqual(
    ["rtty", "psk", "psk", "weak", "weak"],
  );
  for (const [index, [key, name, alias, family, label, value, sub, desc]] of MODES.entries()) {
    const row = modes.nth(index);
    await expect(row).toHaveAttribute("data-mode", key);
    await expect(row.locator(".md-rt-mode-no")).toHaveText(`0${index + 1}`);
    await expect(row.locator(".md-rt-mode-no")).toHaveAttribute("aria-hidden", "true");
    const heading = row.locator(".md-rt-mode-name");
    await expect(heading).toHaveText(name);
    await expect(heading).toHaveJSProperty("tagName", "H3");
    const headingId = await heading.getAttribute("id");
    expect(headingId).toBe(`md-rt-mode-${index + 1}`);
    await expect(row).toHaveAttribute("aria-labelledby", headingId!);
    await expect(row.locator(".md-rt-mode-alias")).toHaveText(alias);
    await expect(row.locator(".md-rt-mode-family")).toHaveText(family);
    await expect(row.locator(".md-rt-readout-label")).toHaveText(label);
    await expect(row.locator(".md-rt-readout-value")).toHaveText(value);
    await expect(row.locator(".md-rt-readout-sub")).toHaveText(sub);
    await expect(row.locator(".md-rt-desc")).toHaveText(desc);
    expect(await row.evaluate((el) => getComputedStyle(el).cursor)).toBe("auto");
  }
  // 键盘模式的轨道定位块：45.45 → 64.93%，31.25 → 44.64%，62.50 → 89.29%。
  const bars = panel.locator(".md-rt-bar");
  await expect(bars).toHaveCount(3);
  expect(await bars.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.left))).toEqual(
    ["64.93%", "44.64%", "89.29%"],
  );
  await expect(panel.locator(".md-rt-track")).toHaveCount(3);
  await expect(panel.locator(".md-rt-track").first()).toHaveAttribute("aria-hidden", "true");
  await expect(panel.locator(".md-rt-track .md-rt-grid")).toHaveCount(15);

  // 弱信号分隔行在 JT65 之前（第 3 条之后），不进入语义结构。
  const divider = panel.locator(".md-rt-divider");
  await expect(divider).toHaveCount(1);
  await expect(divider).toHaveAttribute("role", "presentation");
  await expect(divider.locator(".md-rt-divider-label")).toHaveText("WEAK SIGNAL");
  await expect(divider.locator(".md-rt-divider-text")).toHaveText(COPY.zh.divider);
  const order = await panel
    .locator(".md-rt-modes > *")
    .evaluateAll((els) => els.map((el) => el.className));
  expect(order).toEqual([
    "md-rt-mode",
    "md-rt-mode",
    "md-rt-mode",
    "md-rt-divider",
    "md-rt-mode",
    "md-rt-mode",
  ]);
  const weak = panel.locator('.md-rt-mode[data-family="weak"]');
  await expect(weak.locator(".md-rt-cycle")).toHaveCount(1);
  await expect(weak.locator(".md-rt-cycle")).toHaveAttribute("aria-hidden", "true");
  await expect(weak.locator(".md-rt-cycle-label")).toHaveText("1 分钟周期");
  await expect(weak.locator(".md-rt-frame-wrap")).toHaveCount(1);
  await expect(weak.locator(".md-rt-frame-wrap")).toHaveAttribute("aria-hidden", "true");
  await expect(weak.locator(".md-rt-frame i")).toHaveCount(12);
  expect(
    await weak.locator(".md-rt-frame i").evaluateAll((els) => els.map((el) => el.getAttribute("data-hit"))),
  ).toEqual(["0", "0", "0", "0", "1", "1", "0", "0", "0", "0", "0", "0"]);
  await expect(weak.locator(".md-rt-frame-label")).toHaveText("FT8 信号结构");

  await expect(panel.locator(".md-rt-panel-foot")).toHaveText(COPY.zh.modesFoot);
  await expect(panel.locator(".md-rt-panel-foot")).toHaveJSProperty("tagName", "P");
});

test("现代风 RTTY / PSK31：波段梯与操作纸条", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRtty(page);

  const bands = page.locator(".md-rt-bands");
  await expect(bands.locator(".md-panel-head-title")).toHaveText(COPY.zh.bandsPanel);
  await expect(bands.locator(".md-panel-head-meta")).toHaveText(COPY.zh.bandsMeta);
  const bandRows = bands.locator(".md-rt-band");
  await expect(bandRows).toHaveCount(FREQS.length);
  expect(await bandRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-band")))).toEqual(
    FREQS.map((freq) => freq[0]),
  );
  expect(await bandRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-cn")))).toEqual(
    FREQS.map((freq) => freq[1]),
  );
  for (const [index, [, , freq, usage]] of FREQS.entries()) {
    const row = bandRows.nth(index);
    await expect(row.locator(".md-rt-band-badge")).toHaveText(FREQS[index][0]);
    await expect(row.locator(".md-rt-band-freq")).toHaveText(freq);
    await expect(row.locator(".md-rt-band-text")).toHaveText(usage);
    await expect(row.locator(".md-rt-band-dot")).toHaveCount(1);
    await expect(row.locator(".md-rt-band-dot")).toHaveAttribute("aria-hidden", "true");
  }
  await expect(bands.locator(".md-rt-band-flag")).toHaveCount(1);
  await expect(bands.locator(".md-rt-band-flag")).toHaveText(COPY.zh.china);
  const dots = bandRows.locator(".md-rt-band-dot");
  const dotColors = await dots.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(dotColors[1]).toBe("rgb(255, 106, 61)");
  expect(dotColors[0]).not.toBe(dotColors[1]);
  await expect(bands.locator(".md-rt-panel-foot")).toHaveText(COPY.zh.bandsFoot);

  const tips = page.locator(".md-rt-tips");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(COPY.zh.tipsPanel);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(COPY.zh.tipsMeta);
  const tipRows = tips.locator(".md-rt-tip");
  await expect(tipRows).toHaveCount(TIPS.length);
  expect(await tipRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-domain")))).toEqual(
    TIPS.map((tip) => tip[0]),
  );
  for (const [index, [, no, tag, key, text]] of TIPS.entries()) {
    const row = tipRows.nth(index);
    await expect(row.locator(".md-rt-tip-no")).toHaveText(no);
    await expect(row.locator(".md-rt-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-rt-tip-tag")).toHaveText(tag);
    await expect(row.locator(".md-rt-tip-text")).toHaveText(text);
    await expect(row.locator(".md-rt-tip-key")).toHaveText(key);
    expect(await row.evaluate((el) => getComputedStyle(el).cursor)).toBe("auto");
  }
  await expect(tipRows.nth(1).locator(".md-rt-tip-tag")).toHaveCSS("color", "rgb(111, 140, 255)");
  await expect(tipRows.nth(2).locator(".md-rt-tip-tag")).toHaveCSS("color", "rgb(169, 123, 255)");
  await expect(tipRows.nth(3).locator(".md-rt-tip-tag")).toHaveCSS("color", "rgb(53, 227, 159)");
  await expect(tips.locator(".md-rt-panel-foot")).toHaveText(COPY.zh.tipsFoot);
});

test("现代风 RTTY / PSK31：中文页尾外壳提供三题自测和四条相关主题", async ({ page }) => {
  await openRtty(page);
  const section = (name: string) =>
    page.locator("main .md-related section", {
      has: page.getByRole("heading", { level: 2, name, exact: true }),
    });
  const quiz = section("自测 3 题");
  const questions = quiz.locator(".md-quiz");
  await expect(questions).toHaveCount(3);
  await expect(questions.locator(".md-quiz-q")).toHaveText([/\S/, /\S/, /\S/]);
  await expect(quiz.locator(".md-quiz-score .md-mono")).toHaveText(["0/3", "0"]);
  const retry = quiz.getByRole("button", { name: "换一组", exact: true });
  await expect(retry).toBeVisible();

  const first = questions.first();
  await first.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await settleReveal(page);
  await first.getByRole("button").first().click();
  await expect(first.locator(".md-quiz-verdict")).toBeVisible();
  await retry.click();
  await expect(quiz.locator('.md-quiz[data-answered="false"]')).toHaveCount(3);

  const related = section("相关主题");
  await expect(related.getByRole("link")).toHaveCount(4);
  for (const [name, href] of [
    ["数字模式", "/modes"],
    ["PSK31 解码", "/psk-decode"],
    ["FT8 / FT4", "/ft8"],
    ["常用频率", "/frequencies"],
  ]) {
    await expect(related.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
});

// 读数容器铺满所在网格列；同时检查字形和元素盒，避免定宽盒掩盖文字越界。
function measureRtty() {
  const visible = (el: Element) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden"
    );
  };
  const page = document.querySelector(".md-rt-page") as HTMLElement;
  const pageRect = page.getBoundingClientRect();
  const right = pageRect.right - parseFloat(getComputedStyle(page).paddingRight);
  const left = pageRect.left + parseFloat(getComputedStyle(page).paddingLeft);
  const textRects = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
  };
  // 分隔点有自己的行内盒，同一行的各片段在垂直方向仍会相交。
  const wraps = (rects: DOMRect[]) =>
    rects.length > 1 && Math.max(...rects.map((r) => r.top)) >= Math.min(...rects.map((r) => r.bottom));
  const outside = (r: DOMRect, bounds: { left: number; right: number }) =>
    r.left < bounds.left - 0.5 || r.right > bounds.right + 0.5;
  const nodes = Array.from(
    document.querySelectorAll(
      ".md-rt-readout-value, .md-rt-readout-sub, .md-rt-monitor-baud, .md-rt-monitor-sub, .md-rt-tip-tag, .md-rt-tip-key, .md-rt-mode-family, .md-rt-band-flag, .md-rt-frame-label, .md-rt-cycle-label",
    ),
  ).filter(visible);
  const primary = ".md-rt-monitor-baud, .md-rt-readout-value";
  const clipped = nodes
    .filter((el) => {
      const column = el.closest(".md-rt-monitor-read, .md-rt-mode-readout")?.getBoundingClientRect();
      const text = textRects(el);
      if (el.matches(primary) && (!column || !text.length || wraps(text))) return true;
      return [el.getBoundingClientRect(), ...text].some(
        (r) => outside(r, { left, right }) || (column && outside(r, column)),
      );
    })
    .map((el) => el.textContent ?? "");
  const counts = Array.from(document.querySelectorAll(".md-rt-count > span")).filter(visible);
  const broken = counts.filter((el) => {
    const text = textRects(el);
    const group = el.parentElement!.getBoundingClientRect();
    return wraps(text) || [el.getBoundingClientRect(), ...text].some((r) => outside(r, group));
  }).length;
  return { readings: nodes.filter((el) => el.matches(primary)).length, clipped, visibleCounts: counts.length, broken };
}

test("RTTY / PSK31 溢出检测器：区分正常、超宽与隐藏节点", async ({ page }) => {
  await page.setContent(`
    <style>
      .md-rt-page { width: 200px; padding: 0 10px; }
      .md-rt-mode-readout { display: flex; width: 100px; margin-left: 50px; }
      .md-rt-readout-value, .md-rt-count > span { display: block; width: 100px; flex: none; }
      .md-rt-count { display: flex; flex-wrap: wrap; }
    </style>
    <div class="md-rt-page">
      <div class="md-rt-mode-readout"><span class="md-rt-readout-value">45.45 波特</span></div>
      <span class="md-rt-count"><span>5 模式 <i>·</i></span><span>5 频率</span></span>
    </div>
  `);
  expect(await page.evaluate(measureRtty)).toEqual({
    readings: 1,
    clipped: [],
    visibleCounts: 2,
    broken: 0,
  });
  // 隔离每次变异，不能让前一条越界遮住下一条漏报。
  for (const content of [
    ".md-rt-readout-value { margin-left: -2px }", // 只侵入列间距
    ".md-rt-readout-value { white-space: nowrap; text-indent: 70px }", // 仅文字越界
    ".md-rt-readout-value { width: 48px }", // 主读数折行
    ".md-rt-mode-readout { margin-left: 140px }", // 整列越出页面
  ]) {
    const style = await page.addStyleTag({ content });
    expect((await page.evaluate(measureRtty)).clipped, content).toEqual(["45.45 波特"]);
    await style.evaluate((el) => el.remove());
  }
  await page.addStyleTag({ content: ".md-rt-count > span { width: 26px }" });
  expect((await page.evaluate(measureRtty)).broken).toBe(2);
  await page.addStyleTag({ content: ".md-rt-count > span { width: 210px }" });
  expect((await page.evaluate(measureRtty)).broken).toBe(2);
  await page.addStyleTag({ content: ".md-rt-count { display: none }" });
  expect((await page.evaluate(measureRtty)).visibleCounts).toBe(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 RTTY / PSK31：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openRtty(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-rt-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-rt-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-rt-monitor-head span").first()).toHaveText(copy.monitorTitle);
    await expect(page.locator(".md-rt-monitor-head span").last()).toHaveText(copy.monitorScope);
    await expect(page.locator(".md-rt-monitor-note")).toHaveText(copy.monitorNote);
    await expect(page.locator(".md-rt-rack .md-panel-head-title")).toHaveText(copy.modesPanel);
    await expect(page.locator(".md-rt-rack .md-panel-head-meta")).toHaveText(copy.modesMeta);
    await expect(page.locator(".md-rt-axis-title")).toHaveText(copy.axisTitle);
    await expect(page.locator(".md-rt-axis-note")).toHaveText(copy.axisNote);
    // 刻度标签跟随语言：西语用逗号小数，整数刻度不补小数位。
    await expect(page.locator(".md-rt-axis-tick span")).toHaveText(
      locale === "es"
        ? ["0", "31,25", "45,45", "62,5", "70"]
        : ["0", "31.25", "45.45", "62.5", "70"],
    );
    await expect(page.locator(".md-rt-divider-text")).toHaveText(copy.divider);
    await expect(page.locator(".md-rt-rack .md-rt-panel-foot")).toHaveText(copy.modesFoot);
    await expect(page.locator(".md-rt-bands .md-panel-head-title")).toHaveText(copy.bandsPanel);
    await expect(page.locator(".md-rt-bands .md-panel-head-meta")).toHaveText(copy.bandsMeta);
    await expect(page.locator(".md-rt-band-flag")).toHaveText(copy.china);
    await expect(page.locator(".md-rt-bands .md-rt-panel-foot")).toHaveText(copy.bandsFoot);
    await expect(page.locator(".md-rt-tips .md-panel-head-title")).toHaveText(copy.tipsPanel);
    await expect(page.locator(".md-rt-tips .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator(".md-rt-tips .md-rt-panel-foot")).toHaveText(copy.tipsFoot);
    const select = page.locator('.md-rt-tip[data-domain="select"]');
    await expect(select.locator(".md-rt-tip-tag")).toHaveText(copy.selectTag);
    await expect(select.locator(".md-rt-tip-text")).toHaveText(copy.selectText);
    await expect(select.locator(".md-rt-tip-key")).toHaveText("FSK / AFSK");
    if (locale === "es") {
      await expect(page.locator(".md-rt-monitor-baud")).toHaveText(["45,45 Bd", "31,25 Bd"]);
      await expect(page.locator(".md-rt-readout-value")).toHaveText([
        "45,45 Bd", "31,25 Bd", "62,5 Bd", "Ciclo de 1 min", "Estructura FT8",
      ]);
    }
    if (locale === "en") {
      await expect(page.locator(".md-rt-monitor-baud")).toHaveText(["45.45 baud", "31.25 baud"]);
      await expect(page.locator(".md-rt-readout-value")).toHaveText([
        "45.45 baud", "31.25 baud", "62.5 baud", "1-minute cycle", "FT8 structure",
      ]);
    }
    await expect(page.locator(".md-rt-count > span")).toHaveText(
      copy.count.split(" · ").map((text, i, all) => (i + 1 < all.length ? `${text} ·` : text)),
    );
    // 全页守卫：设计期说明措辞与签名徽标不得回流（三语共用一份词表）。
    expect(await page.locator(".md-rt-page").innerText()).not.toMatch(
      /原文|逐字照录|照录|呈现派生|数据契约|版式状态|族级参考|设计板|编译期|不新增数据|\b(?:STATIC|SIG|LOCAL)\s*·|verbatim|data contract|layout states|family reference|compiled-in|contrato de datos/i,
    );
    const footTexts = await page.locator(".md-rt-panel-foot").allTextContents();
    expect(footTexts).toHaveLength(3);
    expect(footTexts.join("\n")).not.toMatch(/取自|照录|core|derived|taken from|desprend|tomad/i);
    if (locale !== "zh") {
      // 西语 `Desvío 170 Hz`、英语 `170 Hz shift` 是读数摘要；中文原文不得残留。
      await expect(page.locator(".md-rt-page")).not.toContainText(/\p{Script=Han}/u);
    }

    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 340, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate((panels) => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const labels: number[] = [];
        for (const el of Array.from(document.querySelectorAll(".md-rt-page *"))) {
          const own = Array.from(el.childNodes)
            .filter((node) => node.nodeType === Node.TEXT_NODE)
            .map((node) => node.textContent ?? "")
            .join("");
          if (!/[\u4e00-\u9fff]/.test(own)) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          labels.push(parseFloat(style.fontSize));
        }
        const panelMetaVisible = panels.map((panel) => {
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
          };
        });
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          headSideDir: cs(".md-rt-head-side").flexDirection,
          headWidth: Math.round(q(".md-page-head").getBoundingClientRect().width),
          monitorWidth: Math.round(q(".md-rt-monitor").getBoundingClientRect().width),
          modeCols: cs(".md-rt-mode").gridTemplateColumns.split(" ").length,
          modeAreas: cs(".md-rt-mode").gridTemplateAreas,
          deckCols: cs(".md-rt-deck").gridTemplateColumns.split(" ").length,
          lastTickLabel: cs(".md-rt-axis-tick:last-child span").display,
          scopeSize: cs(".md-rt-scope").fontSize,
          descSize: cs(".md-rt-desc").fontSize,
          tipSize: cs(".md-rt-tip-text").fontSize,
          countGap: cs(".md-rt-count").columnGap,
          panelMetaVisible,
          minLabelFont: labels.length ? Math.min(...labels) : 0,
          labelCount: labels.length,
          selectorCount: document.querySelectorAll(
            ".md-rt-page input, .md-rt-page select, .md-rt-page button, .md-rt-page textarea",
          ).length,
        };
      }, PANELS);
      const tag = `${locale} @ ${width}`;
      const measured = await page.evaluate(measureRtty);
      expect(measured.readings, `${tag} 两条监看和五条模式主读数可见`).toBe(2 + MODES.length);
      expect(measured.clipped, `${tag} 读数或标签越界、主读数折行`).toEqual([]);
      expect(measured.visibleCounts, `${tag} 三个计数词块可见`).toBe(3);
      expect(measured.broken, `${tag} 计数词块溢出或内部折行`).toBe(0);
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.scopeSize, `${tag} 范围说明字号`).toBe("12px");
      expect(layout.descSize, `${tag} 模式说明字号`).toBe("13px");
      expect(layout.tipSize, `${tag} 要点正文字号`).toBe("13px");
      expect(layout.countGap, `${tag} 计数分隔符组间间距`).toBe("6px");
      expect(layout.selectorCount, `${tag} 无新增控件`).toBe(0);
      for (const meta of layout.panelMetaVisible) {
        expect(meta.visible, `${tag} ${meta.panel} 口径可见`).toBe(true);
      }
      if (locale === "zh") {
        expect(layout.labelCount, `${tag} 中文字号样本`).toBeGreaterThan(0);
        expect(layout.minLabelFont, `${tag} 中文字最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.actionsRow, tag).toBe("1");
        expect(layout.headSideDir, tag).toBe("column");
        expect(layout.monitorWidth, `${tag} 监看宽 300`).toBe(300);
        expect(layout.modeCols, tag).toBe(3);
        expect(layout.modeAreas, tag).toContain('"no id readout"');
        expect(layout.deckCols, `${tag} 下半版两栏`).toBe(2);
        expect(layout.lastTickLabel, tag).not.toBe("none");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("row");
        expect(layout.monitorWidth, `${tag} 监看整宽`).toBe(layout.headWidth);
        expect(layout.modeCols, tag).toBe(3);
        expect(layout.modeAreas, tag).toContain('"no id readout"');
        expect(layout.deckCols, `${tag} 下半版单列`).toBe(1);
        expect(layout.lastTickLabel, tag).not.toBe("none");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("5");
        expect(layout.headSideDir, tag).toBe("row");
        expect(layout.monitorWidth, `${tag} 监看整宽`).toBe(layout.headWidth);
        expect(layout.modeCols, tag).toBe(2);
        expect(layout.modeAreas, tag).toContain('"no id"');
        expect(layout.modeAreas, tag).toContain('"no readout"');
        expect(layout.deckCols, tag).toBe(1);
        expect(layout.lastTickLabel, `${tag} 窄屏隐藏 70 刻度文字`).toBe("none");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-rt-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 390, "es"],
] as const) {
  test(`现代风 RTTY / PSK31：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openRtty(page, { theme, locale });
    await revealAll(page);
    await settleFrames(page);
    const count = page.locator(".md-rt-count");
    const color = await count.evaluate((el) => getComputedStyle(el).color);
    expect(
      await count.locator("i").evaluateAll((els) => els.map((el) => getComputedStyle(el).color)),
    ).toEqual([color, color]);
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

test("像素风 RTTY / PSK31：保留旧版模式要点表与两列要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/rtty");
  await expect(page.getByRole("heading", { name: "RTTY / PSK31" })).toBeVisible();
  await expect(page.locator(".md-rt-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("模式要点");
  expect(mainText).toContain("常用频率");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("45.45 波特、170Hz 频移，竞赛主力模式。");
  expect(mainText).toContain("7.043 MHz");
  expect(mainText).toContain("40m RTTY（中国）。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Notas de modos");
  await expect(page.locator("main")).toContainText("RTTY en 40 m (China).");
  await expect(page.locator("main")).toContainText(COPY.es.selectText);
  await expect(page.locator("main")).toContainText("7.043 MHz");
  await expect(page.locator(".md-rt-page")).toHaveCount(0);
});
