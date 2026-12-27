import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线调试（`/antenna-tuning`，S9 调谐台 TUNING BENCH）。
 *
 * 覆盖：页头派生计数、四步读法索引、`SCOPE` 范围说明与 360px 扫频示意（谐振点 / 目标频率 /
 * 1.5 · 2.0 阈值线 / 偏低偏长与偏高偏短方向；`<1024` 落到导语 / 读法 / 范围说明之后铺满整宽
 * 并按自身宽度重绘，高度封顶 228px）/ 4 项读数 / 01 调试流程（闭环条 + 回路说明 +
 * 四步行：序号 / 词名 / 动作标签 / 短句 / 原文 / 读法 + 168×88 小图）/ 02 调试要点
 * （2 × 2 四张测量条件卡 T1–T4）；三语 × 多档宽度与不溢出、Deferred 分批挂载与占位、
 * 深浅色 axe 扫描；像素风保留旧版页面。
 */

const COPY = {
  "zh": {
    title: "天线调试",
    kicker: "ANTENNAS / TUNING",
    suffix: "ANTENNA TUNING",
    count: "4 步 · 4 条要点 · 12 段文字 · 自测 3 题",
    subtitle: "天线分析仪 · 修剪流程",
    intro:
      "四步是一圈闭环：先扫频找谐振点，再按谐振偏哪边判断振子长短，逐次少量修剪并复扫，最后用驻波比与带宽验收；四条要点是让读数可信的测量条件。",
    readpathLabel: "读法索引",
    readpathAria: "本页读法顺序",
    readpathItems: ["初测", "判断", "修剪", "验证"],
    scope:
      "只读速查 · 不含分析仪型号、扫频参数与修剪尺寸计算；扫频图是示意，不是测量结果。",
    sweepTitle: "扫频 / SWEEP",
    sweepFlag: "示意 · 非测量",
    sweepAria:
      "扫频示意图：横轴频率、纵轴驻波比；目标频率处谐振点最低。谐振偏低表示天线偏长，偏高表示天线偏短；1.5 与 2.0 是第 04 步给出的驻波参考线。示意图不标频率与驻波读数，不是测量结果。",
    sweepLegendAria: "扫频示意图例",
    sweepLegend: ["扫频曲线", "谐振点 / 目标频率", "SWR 1.5 · 2.0"],
    sweepNote: "只画「谐振点最低、偏低偏长、偏高偏短」的关系；不标频率与驻波读数。",
    sweepFreq: "频率",
    sweepTarget: "目标频率",
    sweepResonance: "谐振点",
    sweepLow: "偏低 · 偏长",
    sweepHigh: "偏高 · 偏短",
    readoutValues: ["4", "4", "12", "3"],
    readoutUnits: ["步", "条", "段文字", "题"],
    readoutLabels: ["调试流程", "调试要点", "原文条目", "自测"],
    readoutSubs: [
      "初测 / 判断 / 修剪 / 验证",
      "留余量 / 原位测 / 测天线端 / 边测边记",
      "4 步 + 4 条 · 全部列出",
      "从「天线」题库抽题 · 无题时不出现",
    ],
    loopTitle: "01 调试流程 / TUNING LOOP",
    loopMeta: "4 步 · 一圈闭环",
    loopIntro:
      "四步按顺序读，但不是一个一次性清单：每次动过振子，都回到 01 复扫。小图只画本步的关系，整句说明在每一步里。",
    loopAria: "调试闭环的四步",
    loopNodes: ["01初测", "02判断", "03修剪", "04验证"],
    loopReturn: "修剪 / 加长之后回到 01 复扫，直到 04 的驻波与带宽满足需要。",
    stepsAria: "四条调试步骤",
    readLabel: "读法",
    steps: [
      {
        name: "初测",
        ariaName: "1 初测",
        short: "扫频 · 找谐振点",
        read: "谐振点 / 最低驻波",
        text: "用天线分析仪扫频，找到谐振点与驻波最低频率。",
        fig: ["找最低点", "扫频"],
      },
      {
        name: "判断",
        ariaName: "2 判断",
        short: "偏高 = 偏短 · 偏低 = 偏长",
        read: "先看谐振偏向哪边",
        text: "谐振频率偏高说明天线偏短，偏低说明偏长。",
        fig: ["谐振", "偏低", "偏长", "偏高", "偏短"],
      },
      {
        name: "修剪",
        ariaName: "3 修剪",
        short: "少量修剪 / 加长 · 每次复扫",
        read: "小步走 · 不一次剪到底",
        text: "逐次少量修剪或加长振子，每次后重新扫频。",
        fig: ["留余量", "少量", "每次后复扫"],
      },
      {
        name: "验证",
        ariaName: "4 验证",
        short: "SWR < 2（理想 < 1.5）· 带宽",
        read: "目标频率 / 带宽",
        text: "确认目标频率驻波比 < 2（理想 < 1.5），带宽满足需要。",
        fig: ["SWR 2.0", "SWR 1.5", "带宽"],
      },
    ],
    tipsTitle: "02 调试要点 / FIELD NOTES",
    tipsMeta: "4 条 · 测量条件",
    tipsIntro:
      "四条都是让读数可信的条件：修剪留余量、天线在原位、尽量测天线端、边测边记。整句说明在卡内。",
    tipsAria: "四条调试要点",
    tips: [
      {
        name: "留余量",
        short: "宁长勿短",
        text: "修剪留有余量，宁长勿短（加长比截短容易）。",
      },
      {
        name: "原位测",
        short: "最终高度与位置",
        text: "测量时天线置于最终架设高度与位置，避免环境影响误判。",
      },
      {
        name: "测天线端",
        short: "馈线会影响读数",
        text: "馈线长度也会影响测量，尽量用分析仪直接测天线端。",
      },
      {
        name: "边测边记",
        short: "记录 · 少往返",
        text: "边测边记，避免来回反复。",
      },
    ],
  },
  "en": {
    title: "Antenna Tuning",
    kicker: "ANTENNAS / TUNING",
    suffix: "ANTENNA TUNING",
    count: "4 steps · 4 tips · 12 text blocks · 3 quiz questions",
    subtitle: "Antenna analysers · trimming workflow",
    intro:
      "The four steps form one loop: sweep to find the resonant point, judge whether the element is too long or too short from which way resonance leans, trim a little at a time and re-sweep, then verify with SWR and bandwidth; the four notes are the measurement conditions that make readings trustworthy.",
    readpathLabel: "READ PATH",
    readpathAria: "Reading order for this page",
    readpathItems: ["Initial measurement", "Judge", "Trim", "Verify"],
    scope:
      "Read-only quick reference · no analyser models, sweep parameters or trim-length calculations; the sweep diagram is schematic, not a measurement result.",
    sweepTitle: "Sweep / SWEEP",
    sweepFlag: "Schematic · not a measurement",
    sweepAria:
      "Sweep diagram: frequency on the horizontal axis and SWR on the vertical axis; resonance is lowest at the target frequency. Resonance too low means the antenna is too long, too high means too short; 1.5 and 2.0 are the SWR reference lines from step 04. The diagram marks no frequency or SWR readings and is not a measurement result.",
    sweepLegendAria: "Sweep diagram legend",
    sweepLegend: ["Sweep curve", "Resonance / target frequency", "SWR 1.5 · 2.0"],
    sweepNote:
      "Shows only the relationship: resonance lowest, low means too long, high means too short; no frequency or SWR readings.",
    sweepFreq: "Freq",
    sweepTarget: "Target frequency",
    sweepResonance: "Resonance",
    sweepLow: "Low · Too long",
    sweepHigh: "High · Too short",
    readoutValues: ["4", "4", "12", "3"],
    readoutUnits: ["steps", "items", "text blocks", "questions"],
    readoutLabels: ["Tuning flow", "Tuning notes", "Source entries", "Self-test"],
    readoutSubs: [
      "Initial measurement / Judge / Trim / Verify",
      "Leave margin / Measure in place / Measure at antenna / Note as you measure",
      "4 steps + 4 items · all listed",
      "Drawn from the Antenna question bank · hidden when empty",
    ],
    loopTitle: "01 TUNING LOOP",
    loopMeta: "4 steps · one loop",
    loopIntro:
      "Read the four steps in order, but not as a one-off list: every time you change the element, go back to 01 and re-sweep. Each small diagram only shows that step's relationship; the full sentence sits in the step.",
    loopAria: "The four tuning steps as a loop",
    loopNodes: ["01Initial measurement", "02Judge", "03Trim", "04Verify"],
    loopReturn:
      "After trimming or lengthening, go back to 01 and re-sweep until the SWR and bandwidth in 04 meet your needs.",
    stepsAria: "Four tuning steps",
    readLabel: "How to read",
    steps: [
      {
        name: "Initial measurement",
        ariaName: "1. Initial measurement",
        short: "Sweep · find resonance",
        read: "Resonance / lowest SWR",
        text: "Sweep with an antenna analyser to find the resonance and the frequency of lowest SWR.",
        fig: ["Find the minimum", "Sweep"],
      },
      {
        name: "Judge",
        ariaName: "2. Judge",
        short: "High = too short · low = too long",
        read: "See which way resonance leans",
        text: "A resonant frequency that is too high means the antenna is too short; too low means it is too long.",
        fig: ["Resonance", "Low", "Too long", "High", "Too short"],
      },
      {
        name: "Trim",
        ariaName: "3. Trim",
        short: "Trim / lengthen a little · re-sweep each time",
        read: "Small steps · don't cut to length at once",
        text: "Trim or lengthen the element a little at a time, re-sweeping after each change.",
        fig: ["Leave margin", "A little", "Re-sweep each time"],
      },
      {
        name: "Verify",
        ariaName: "4. Verify",
        short: "SWR < 2 (ideally < 1.5) · bandwidth",
        read: "Target frequency / bandwidth",
        text: "Confirm SWR < 2 on the target frequency (ideally < 1.5) and that the bandwidth is adequate.",
        fig: ["SWR 2.0", "SWR 1.5", "Bandwidth"],
      },
    ],
    tipsTitle: "02 FIELD NOTES",
    tipsMeta: "4 items · measurement conditions",
    tipsIntro:
      "All four are conditions that make readings trustworthy: leave margin when trimming, measure in place, measure at the antenna end where possible, and note as you measure. The full sentence sits in each card.",
    tipsAria: "Four tuning notes",
    tips: [
      {
        name: "Leave margin",
        short: "Too long beats too short",
        text: "Leave margin when trimming: better too long than too short (lengthening is easier than cutting).",
      },
      {
        name: "Measure in place",
        short: "Final height and position",
        text: "Measure with the antenna at its final height and position, so the environment does not mislead you.",
      },
      {
        name: "Measure at antenna",
        short: "Feedline affects readings",
        text: "Feedline length also affects the measurement, so measure at the antenna end with the analyser where possible.",
      },
      {
        name: "Note as you measure",
        short: "Log · fewer trips",
        text: "Record as you measure, to avoid going back and forth.",
      },
    ],
  },
  "es": {
    title: "Ajuste de antena",
    kicker: "ANTENAS / AJUSTE",
    suffix: "AJUSTE DE ANTENA",
    count: "4 pasos · 4 consejos · 12 bloques de texto · 3 preguntas de autotest",
    subtitle: "Analizadores de antena · proceso de ajuste",
    intro:
      "Los cuatro pasos forman un ciclo: barra para hallar la resonancia, decida si el elemento es demasiado largo o corto según hacia dónde se desvía la resonancia, recorte poco a poco y vuelva a barrer y, por último, verifique con la ROE y el ancho de banda; las cuatro notas son las condiciones de medición que hacen fiable la lectura.",
    readpathLabel: "RUTA DE LECTURA",
    readpathAria: "Orden de lectura de la página",
    readpathItems: ["Medición inicial", "Diagnosticar", "Ajustar longitud", "Verificar"],
    scope:
      "Consulta de solo lectura · sin modelos de analizador, parámetros de barrido ni cálculos de longitud de recorte; el diagrama de barrido es esquemático y no es un resultado de medición.",
    sweepTitle: "Barrido / SWEEP",
    sweepFlag: "Esquema · no es una medición",
    sweepAria:
      "Diagrama de barrido: frecuencia en el eje horizontal y ROE en el vertical; la resonancia es mínima en la frecuencia objetivo. Una resonancia baja indica antena larga; alta, antena corta; 1,5 y 2,0 son las líneas de referencia de ROE del paso 04. El diagrama no marca frecuencias ni lecturas de ROE y no es un resultado de medición.",
    sweepLegendAria: "Leyenda del diagrama de barrido",
    sweepLegend: ["Curva de barrido", "Resonancia / frecuencia objetivo", "SWR 1.5 · 2.0"],
    sweepNote:
      "Solo muestra la relación: resonancia mínima, baja significa larga, alta significa corta; sin lecturas de frecuencia ni ROE.",
    sweepFreq: "Frec.",
    sweepTarget: "Frecuencia objetivo",
    sweepResonance: "Resonancia",
    sweepLow: "Baja · Larga",
    sweepHigh: "Alta · Corta",
    readoutValues: ["4", "4", "12", "3"],
    readoutUnits: ["pasos", "entradas", "bloques de texto", "preguntas"],
    readoutLabels: ["Flujo de ajuste", "Notas de ajuste", "Entradas de origen", "Autotest"],
    readoutSubs: [
      "Medición inicial / Diagnosticar / Ajustar longitud / Verificar",
      "Dejar margen / Medir en su sitio / Medir en la antena / Anotar mientras mide",
      "4 pasos + 4 entradas · todo listado",
      "Se extraen del banco de preguntas de Antenas · no aparece si no hay preguntas",
    ],
    loopTitle: "01 BUCLE DE AJUSTE",
    loopMeta: "4 pasos · un bucle",
    loopIntro:
      "Lea los cuatro pasos en orden, pero no como una lista de una sola vez: cada vez que toque el elemento, vuelva al 01 y vuelva a barrer. Cada esquema solo muestra la relación de ese paso; la frase completa está en el paso.",
    loopAria: "Los cuatro pasos de ajuste en bucle",
    loopNodes: [
      "01Medición inicial",
      "02Diagnosticar",
      "03Ajustar longitud",
      "04Verificar",
    ],
    loopReturn:
      "Tras recortar o alargar, vuelva al 01 y vuelva a barrer hasta que la ROE y el ancho de banda del 04 cumplan lo necesario.",
    stepsAria: "Cuatro pasos de ajuste",
    readLabel: "Lectura",
    steps: [
      {
        name: "Medición inicial",
        ariaName: "1. Medición inicial",
        short: "Barrido · hallar la resonancia",
        read: "Resonancia / ROE mínima",
        text: "Barra con un analizador de antenas para hallar la resonancia y la frecuencia de ROE mínima.",
        fig: ["Hallar el mínimo", "Barrido"],
      },
      {
        name: "Diagnosticar",
        ariaName: "2. Diagnosticar",
        short: "Alta = corta · baja = larga",
        read: "Mire hacia dónde se desvía la resonancia",
        text: "Una resonancia demasiado alta indica antena corta; demasiado baja, antena larga.",
        fig: ["Resonancia", "Baja", "Larga", "Alta", "Corta"],
      },
      {
        name: "Ajustar longitud",
        ariaName: "3. Ajustar longitud",
        short: "Recorte / alargue poco a poco · vuelva a barrer cada vez",
        read: "Paso a paso · no corte hasta el final de una vez",
        text: "Recorte o alargue el elemento poco a poco, volviendo a barrer tras cada cambio.",
        fig: ["Dejar margen", "Poco", "Barrer cada vez"],
      },
      {
        name: "Verificar",
        ariaName: "4. Verificar",
        short: "ROE < 2 (ideal < 1,5) · ancho de banda",
        read: "Frecuencia objetivo / ancho de banda",
        text: "Confirme ROE < 2 en la frecuencia deseada (idealmente < 1,5) y que el ancho de banda sea suficiente.",
        fig: ["SWR 2.0", "SWR 1.5", "Ancho de banda"],
      },
    ],
    tipsTitle: "02 NOTAS DE CAMPO",
    tipsMeta: "4 entradas · condiciones de medición",
    tipsIntro:
      "Las cuatro son condiciones que hacen fiable la lectura: dejar margen al recortar, medir en su sitio, medir en el extremo de la antena cuando se pueda y anotar mientras mide. La frase completa está en cada tarjeta.",
    tipsAria: "Cuatro notas de ajuste",
    tips: [
      {
        name: "Dejar margen",
        short: "Mejor larga que corta",
        text: "Deje margen al recortar: mejor largo que corto (alargar es más fácil que cortar).",
      },
      {
        name: "Medir en su sitio",
        short: "Altura y posición finales",
        text: "Mida con la antena en su altura y posición definitivas para que el entorno no engañe.",
      },
      {
        name: "Medir en la antena",
        short: "La línea afecta la lectura",
        text: "La longitud de la línea también afecta: mida directamente en el extremo de la antena con el analizador.",
      },
      {
        name: "Anotar mientras mide",
        short: "Registro · menos viajes",
        text: "Anote mientras mide para no ir y volver.",
      },
    ],
  },
} as const;

type Locale = keyof typeof COPY;

const STEPS = [
  { key: "sweep", no: "01", tone: "blue", tag: "SWEEP" },
  { key: "judge", no: "02", tone: "accent", tag: "JUDGE" },
  { key: "trim", no: "03", tone: "gold", tag: "TRIM" },
  { key: "verify", no: "04", tone: "green", tag: "VERIFY" },
];

const TIPS = [
  { key: "margin", no: "T1", tone: "gold" },
  { key: "inplace", no: "T2", tone: "blue" },
  { key: "at-antenna", no: "T3", tone: "accent" },
  { key: "record", no: "T4", tone: "green" },
];

async function openTuning(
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
  await page.goto("/antenna-tuning");
  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "tools");
  await expect(page.locator(".md-at-page")).toBeVisible();
  await expect(page.locator(".md-at-step").first()).toBeVisible();
  await expect(page.locator(".md-at-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-at-step-text").first().textContent(), {
        message: `${locale} 步骤说明译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const panel = page.locator("#md-at-tips");
  await expect(panel).toHaveCount(1, { timeout: 10_000 });
  await panel.scrollIntoViewIfNeeded();
  await settleFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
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

const INK_TOKENS: Record<string, string> = {
  accent: "--md-accent-ink",
  blue: "--md-blue-ink",
  green: "--md-green-ink",
  gold: "--md-gold-ink",
};

const TONE_TOKENS: Record<string, string> = {
  accent: "--md-accent",
  blue: "--md-blue",
  green: "--md-green",
  gold: "--md-gold",
};

test("现代风天线调试：页头扫频、读数、四步闭环与四张测量条件卡", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTuning(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 导语 / 四步读法 / 范围说明 / 扫频示意。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-at-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-at-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-at-intro")).toHaveText(copy.intro);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
    `04${copy.readpathItems[3]}`,
  ]);
  for (const [index, item] of copy.readpathItems.entries()) {
    expect(item, `读法第 ${index + 1} 步与步骤词名同词`).toBe(copy.steps[index].name);
  }
  await expect(page.locator(".md-at-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-at-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
    const intro = box(".md-at-intro");
    const readpath = box(".md-readpath");
    const scope = box(".md-at-scope");
    const side = box(".md-at-head-side");
    return {
      introBottom: Math.round(intro.bottom),
      readpathTop: Math.round(readpath.top),
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
    };
  });
  expect(headOrder.readpathTop, "导语排在读法索引之前").toBeGreaterThanOrEqual(
    headOrder.introBottom,
  );
  expect(headOrder.scopeTop, "读法索引排在范围说明之前").toBeGreaterThanOrEqual(
    headOrder.readpathBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（扫频图）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );

  // 扫频示意：只有 SVG 区是 role="img"；图例与读图注在它外面。
  await expect(page.locator(".md-at-sweep")).not.toHaveAttribute("role", "img");
  await expect(page.locator(".md-at-sweep-body")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-at-sweep-body")).toHaveAttribute("aria-label", copy.sweepAria);
  await expect(page.locator(".md-at-sweep-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-at-sweep-svg")).toHaveAttribute("viewBox", "0 0 360 240");
  await expect(page.locator(".md-at-sweep-head span")).toHaveText([
    copy.sweepTitle,
    copy.sweepFlag,
  ]);
  await expect(page.locator(".md-at-sweep-legend")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-at-sweep-legend")).toHaveAttribute(
    "aria-label",
    copy.sweepLegendAria,
  );
  await expect(page.locator(".md-at-sweep-legend span")).toHaveText([...copy.sweepLegend]);
  await expect(page.locator(".md-at-sweep-note")).toHaveText(copy.sweepNote);
  await expect(page.locator(".md-at-sweep-body .md-at-sweep-legend")).toHaveCount(0);
  await expect(page.locator(".md-at-sweep-body .md-at-sweep-note")).toHaveCount(0);
  await expect(page.locator(".md-at-sweep-grid path")).toHaveCount(2);
  await expect(page.locator(".md-at-sweep-band")).toHaveCount(1);
  await expect(page.locator(".md-at-sweep-threshold")).toHaveCount(2);
  await expect(page.locator(".md-at-sweep-target")).toHaveAttribute("d", "M180 46V204");
  await expect(page.locator(".md-at-sweep-curve")).toHaveAttribute(
    "d",
    "M32 66C86 74 128 136 180 192C232 136 274 74 328 66",
  );
  await expect(page.locator(".md-at-sweep-dot")).toHaveCount(1);
  await expect(page.locator(".md-at-sweep-dot")).toHaveAttribute("cx", "180");
  await expect(page.locator(".md-at-sweep-dot")).toHaveAttribute("cy", "192");
  await expect(page.locator(".md-at-sweep-dot")).toHaveAttribute("r", "3.4");
  await expect(page.locator(".md-at-sweep-ring")).toHaveAttribute("r", "7.4");
  await expect(page.locator(".md-at-sweep-axis-label")).toHaveText(["SWR", copy.sweepFreq]);
  await expect(page.locator(".md-at-sweep-th-label")).toHaveText(["2.0", "1.5"]);
  await expect(page.locator(".md-at-sweep-target-label")).toHaveText(copy.sweepTarget);
  await expect(page.locator(".md-at-sweep-dot-label")).toHaveText(copy.sweepResonance);
  await expect(page.locator(".md-at-sweep-dir")).toHaveText([copy.sweepLow, copy.sweepHigh]);
  await expect(page.locator(".md-at-sweep-arrow")).toHaveCount(2);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 调试流程：闭环条 + 回路说明 + 四条步骤（原文整句 + 读法 + 小图）。
  const loop = page.locator("#md-at-loop");
  await expect(loop.locator(".md-panel-head-title")).toHaveText(copy.loopTitle);
  await expect(loop.locator(".md-panel-head-meta")).toHaveText(copy.loopMeta);
  await expect(loop.locator(".md-at-panel-intro")).toHaveText(copy.loopIntro);
  await expect(loop.locator("ol.md-at-loop")).toHaveAttribute("aria-label", copy.loopAria);
  await expect(loop.locator(".md-at-loop-node")).toHaveCount(4);
  await expect(loop.locator(".md-at-loop-node")).toHaveText([...copy.loopNodes]);
  await expect(loop.locator(".md-at-loop-return")).toContainText(copy.loopReturn);
  await expect(loop.locator(".md-at-loop-return > span")).toHaveAttribute("aria-hidden", "true");
  await expect(loop.locator("ol.md-at-steps")).toHaveAttribute("aria-label", copy.stepsAria);
  await expect(loop.locator(".md-at-step")).toHaveCount(4);
  for (const [index, step] of STEPS.entries()) {
    const stepCopy = copy.steps[index];
    const node = loop.locator(".md-at-loop-node").nth(index);
    await expect(node).toHaveAttribute("data-tone", step.tone);
    await expect(node.locator(".md-at-loop-no")).toHaveText(step.no);
    const row = page.locator(`#md-at-step-${step.key}`);
    await expect(row).toHaveAttribute("data-tone", step.tone);
    await expect(row.locator(".md-at-step-no")).toHaveText(step.no);
    await expect(row.locator(".md-at-step-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-at-step-name")).toHaveText(stepCopy.name);
    await expect(row.locator(".md-at-step-name")).toHaveAttribute("aria-label", stepCopy.ariaName);
    await expect(row.locator(".md-at-step-tag")).toHaveText(step.tag);
    await expect(row.locator(".md-at-step-short")).toHaveText(stepCopy.short);
    await expect(row.locator(".md-at-step-text")).toHaveText(stepCopy.text);
    await expect(row.locator(".md-at-step-read i")).toHaveText(copy.readLabel);
    await expect(row.locator(".md-at-step-read")).toContainText(stepCopy.read);
    const fig = row.locator(".md-at-fig");
    await expect(fig).toHaveAttribute("aria-hidden", "true");
    await expect(fig).toHaveAttribute("viewBox", "0 0 168 88");
    await expect(fig.locator("text")).toHaveText([...stepCopy.fig]);
    const ink = await tokenColor(page, INK_TOKENS[step.tone]);
    await expect(row.locator(".md-at-step-no")).toHaveCSS("color", ink);
    await expect(row.locator(".md-at-step-no")).toHaveCSS(
      "border-top-color",
      await tokenColor(page, TONE_TOKENS[step.tone]),
    );
    await expect(row.locator(".md-at-step-tag")).toHaveCSS("color", ink);
    await expect(row.locator(".md-at-step-read i")).toHaveCSS("color", ink);
    await expect(row.locator(".md-at-step-name")).toHaveCSS("font-family", /sans/i);
  }

  // 02 调试要点：T1–T4 四张测量条件卡（编号 + 短标签 + 条件名 + 原文整句）。
  await revealAll(page);
  const tips = page.locator("#md-at-tips");
  await expect(tips.locator(".md-panel-head-title")).toHaveText(copy.tipsTitle);
  await expect(tips.locator(".md-panel-head-meta")).toHaveText(copy.tipsMeta);
  await expect(tips.locator(".md-at-panel-intro")).toHaveText(copy.tipsIntro);
  await expect(tips.locator(".md-at-tips")).toHaveAttribute("aria-label", copy.tipsAria);
  await expect(tips.locator(".md-at-tip")).toHaveCount(4);
  for (const [index, tip] of TIPS.entries()) {
    const tipCopy = copy.tips[index];
    const card = page.locator(`#md-at-tip-${tip.key}`);
    await expect(card).toHaveAttribute("data-tone", tip.tone);
    await expect(card.locator(".md-at-tip-no")).toHaveText(tip.no);
    await expect(card.locator(".md-at-tip-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-at-tip-short")).toHaveText(tipCopy.short);
    await expect(card.locator("h3")).toHaveText(tipCopy.name);
    await expect(card.locator(".md-at-tip-text")).toHaveText(tipCopy.text);
    const ink = await tokenColor(page, INK_TOKENS[tip.tone]);
    await expect(card.locator(".md-at-tip-no")).toHaveCSS("color", ink);
    await expect(card.locator(".md-at-tip-short")).toHaveCSS("color", ink);
    await expect(card).toHaveCSS(
      "border-top-color",
      await tokenColor(page, TONE_TOKENS[tip.tone]),
    );
  }

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-at-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "页尾",
    "STATIC",
    "SIG ·",
    "NO INPUT",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "路由外壳",
    "不写 URL",
    "外壳追加",
    "全量上页",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-at-page")).not.toContainText("{}");
  await expect(page.locator(".md-at-page")).not.toContainText("undefined");
  await expect(page.locator(".md-at-page h1")).toHaveCount(1);
  await expect(page.locator(".md-at-page h2")).toHaveCount(2);
  await expect(page.locator(".md-at-page h3")).toHaveCount(8);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线调试：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTuning(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-at-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-at-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-at-intro")).toHaveText(copy.intro);
    await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
    await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
    await expect(page.locator(".md-at-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-at-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
      `04${copy.readpathItems[3]}`,
    ]);
    for (const [index, item] of copy.readpathItems.entries()) {
      expect(item, `${locale} 读法第 ${index + 1} 步与步骤词名同词`).toBe(copy.steps[index].name);
    }
    await expect(page.locator(".md-at-sweep-head span")).toHaveText([
      copy.sweepTitle,
      copy.sweepFlag,
    ]);
    await expect(page.locator(".md-at-sweep-body")).toHaveAttribute("aria-label", copy.sweepAria);
    await expect(page.locator(".md-at-sweep-legend")).toHaveAttribute(
      "aria-label",
      copy.sweepLegendAria,
    );
    await expect(page.locator(".md-at-sweep-legend span")).toHaveText([...copy.sweepLegend]);
    await expect(page.locator(".md-at-sweep-note")).toHaveText(copy.sweepNote);
    await expect(page.locator(".md-at-sweep-axis-label")).toHaveText(["SWR", copy.sweepFreq]);
    await expect(page.locator(".md-at-sweep-target-label")).toHaveText(copy.sweepTarget);
    await expect(page.locator(".md-at-sweep-dot-label")).toHaveText(copy.sweepResonance);
    await expect(page.locator(".md-at-sweep-dir")).toHaveText([copy.sweepLow, copy.sweepHigh]);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-at-loop .md-panel-head-title")).toHaveText(copy.loopTitle);
    await expect(page.locator("#md-at-loop .md-panel-head-meta")).toHaveText(copy.loopMeta);
    await expect(page.locator("#md-at-loop .md-at-panel-intro")).toHaveText(copy.loopIntro);
    await expect(page.locator("#md-at-loop ol.md-at-loop")).toHaveAttribute(
      "aria-label",
      copy.loopAria,
    );
    await expect(page.locator(".md-at-loop-node")).toHaveText([...copy.loopNodes]);
    await expect(page.locator(".md-at-loop-return")).toContainText(copy.loopReturn);
    await expect(page.locator("#md-at-loop ol.md-at-steps")).toHaveAttribute(
      "aria-label",
      copy.stepsAria,
    );
    await expect(page.locator(".md-at-step-name")).toHaveText(
      copy.steps.map((step) => step.name),
    );
    for (const [index, step] of STEPS.entries()) {
      const row = page.locator(`#md-at-step-${step.key}`);
      await expect(row.locator(".md-at-step-name")).toHaveAttribute(
        "aria-label",
        copy.steps[index].ariaName,
      );
      await expect(row.locator(".md-at-step-tag")).toHaveText(step.tag);
      await expect(row.locator(".md-at-step-short")).toHaveText(copy.steps[index].short);
      await expect(row.locator(".md-at-step-text")).toHaveText(copy.steps[index].text);
      await expect(row.locator(".md-at-step-read i")).toHaveText(copy.readLabel);
      await expect(row.locator(".md-at-step-read")).toContainText(copy.steps[index].read);
      await expect(row.locator(".md-at-fig text")).toHaveText([...copy.steps[index].fig]);
    }

    // 图内文字三语实测：文字落在画布内、互不重叠、不压圆点（en / es 长译文曾把「修剪」小图文字裁掉）。
    type TextBox = { text: string; x: number; right: number; y: number; bottom: number };
    type ShapeBox = { x: number; right: number; y: number; bottom: number };
    const glyphFrames = await page.evaluate(() => {
      const boxOf = (el: SVGGraphicsElement) => {
        const b = el.getBBox();
        return { x: b.x, right: b.x + b.width, y: b.y, bottom: b.y + b.height };
      };
      const frameOf = (svg: Element, withCircles: boolean) => {
        const vb = (svg as SVGGraphicsElement).viewBox.baseVal;
        return {
          width: vb.width,
          height: vb.height,
          texts: Array.from(svg.querySelectorAll("text"), (t) => ({
            text: t.textContent ?? "",
            ...boxOf(t as SVGGraphicsElement),
          })),
          circles: withCircles
            ? Array.from(svg.querySelectorAll("circle"), (c) => boxOf(c as SVGGraphicsElement))
            : [],
        };
      };
      return {
        figs: Array.from(document.querySelectorAll(".md-at-fig"), (svg) => ({
          id: svg.closest("li")?.id ?? "",
          ...frameOf(svg, true),
        })),
        sweep: frameOf(document.querySelector(".md-at-sweep-svg")!, false),
      };
    });
    const intersects = (a: ShapeBox, b: ShapeBox) =>
      a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
    const assertGlyphsFit = (
      tag: string,
      frame: { width: number; height: number; texts: TextBox[]; circles: ShapeBox[] },
    ) => {
      for (const t of frame.texts) {
        expect(t.x, `${tag} 「${t.text}」左缘不出画布`).toBeGreaterThanOrEqual(-0.5);
        expect(t.right, `${tag} 「${t.text}」右缘不出画布`).toBeLessThanOrEqual(
          frame.width + 0.5,
        );
        expect(t.y, `${tag} 「${t.text}」上缘不出画布`).toBeGreaterThanOrEqual(-0.5);
        expect(t.bottom, `${tag} 「${t.text}」下缘不出画布`).toBeLessThanOrEqual(
          frame.height + 0.5,
        );
        for (const circle of frame.circles) {
          expect(intersects(t, circle), `${tag} 「${t.text}」不应压到圆点`).toBe(false);
        }
      }
      for (let i = 0; i < frame.texts.length; i++) {
        for (let j = i + 1; j < frame.texts.length; j++) {
          const a = frame.texts[i]!;
          const b = frame.texts[j]!;
          expect(intersects(a, b), `${tag} 「${a.text}」与「${b.text}」不应重叠`).toBe(false);
        }
      }
    };
    for (const fig of glyphFrames.figs) {
      assertGlyphsFit(`${locale} ${fig.id}`, fig);
    }
    assertGlyphsFit(`${locale} 扫频图`, glyphFrames.sweep);

    await revealAll(page);
    await expect(page.locator("#md-at-tips .md-panel-head-title")).toHaveText(copy.tipsTitle);
    await expect(page.locator("#md-at-tips .md-panel-head-meta")).toHaveText(copy.tipsMeta);
    await expect(page.locator("#md-at-tips .md-at-panel-intro")).toHaveText(copy.tipsIntro);
    await expect(page.locator("#md-at-tips .md-at-tips")).toHaveAttribute(
      "aria-label",
      copy.tipsAria,
    );
    await expect(page.locator("#md-at-tips .md-at-tip-short")).toHaveText(
      copy.tips.map((tip) => tip.short),
    );
    await expect(page.locator("#md-at-tips .md-at-tip h3")).toHaveText(
      copy.tips.map((tip) => tip.name),
    );
    await expect(page.locator("#md-at-tips .md-at-tip-text")).toHaveText(
      copy.tips.map((tip) => tip.text),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-at-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(
          document.querySelectorAll(
            ".md-at-intro, .md-at-scope-text, .md-at-sweep-head span, .md-at-sweep-legend span, .md-at-sweep-note, .md-readout-band-value span, .md-readout-band-label, .md-readout-band i, .md-at-panel-intro, .md-at-loop-node span, .md-at-loop-return, .md-at-step-name, .md-at-step-short, .md-at-step-text, .md-at-step-read, .md-at-step-read i, .md-at-tip-short, .md-at-tip-name, .md-at-tip-text",
          ),
        ).filter((el) => el.children.length === 0 && !el.closest("svg"));
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-at-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = q(".md-readpath").getBoundingClientRect();
        const intro = q(".md-at-intro").getBoundingClientRect();
        const scope = q(".md-at-scope").getBoundingClientRect();
        const sweep = q(".md-at-sweep").getBoundingClientRect();
        const svg = q(".md-at-sweep-svg") as unknown as SVGGraphicsElement;
        const svgRect = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM();
        const dot = svg.querySelector(".md-at-sweep-dot");
        const step = q(".md-at-step");
        const stepMain = step.querySelector(".md-at-step-main")!.getBoundingClientRect();
        const stepFig = step.querySelector(".md-at-step-fig")!.getBoundingClientRect();
        const legendStyle = cs(".md-at-sweep-legend");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-readout-band"),
          loopCols: cols(".md-at-loop"),
          loopLineDisplay: getComputedStyle(q(".md-at-loop"), "::before").display,
          tipsCols: cols(".md-at-tips"),
          stepCols: cols(".md-at-step"),
          legendDisplay: legendStyle.display,
          legendCols: legendStyle.display === "grid" ? legendStyle.gridTemplateColumns.split(" ").length : 0,
          readpathDisplay: cs(".md-readpath").display,
          readpathCols: cs(".md-readpath").display === "grid" ? cols(".md-readpath") : 0,
          readpathLabel: cs(".md-readpath-label").display,
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          headSideLeft: Math.round(headSide.left),
          introBottom: Math.round(intro.bottom),
          readpathTop: Math.round(readpath.top),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          scopeBottom: Math.round(scope.bottom),
          scopeRight: Math.round(scope.right),
          sweepW: sweep.width,
          svgViewBox: svg.getAttribute("viewBox") ?? "",
          svgViewBoxW: parseFloat((svg.getAttribute("viewBox") ?? "").split(" ")[2] ?? "0"),
          dotCx: parseFloat(dot?.getAttribute("cx") ?? "0"),
          dotR: dot?.getAttribute("r"),
          svgH: svgRect.height,
          svgScaleX: ctm ? Math.hypot(ctm.a, ctm.b) : 1,
          svgScaleY: ctm ? Math.hypot(ctm.c, ctm.d) : 1,
          stepFigBelow: stepFig.top >= stepMain.bottom - 2,
          stepFigRight: stepFig.left >= stepMain.right - 2,
          titleSize: cs(".md-at-page .md-article-title").fontSize,
          scopeLabelSize: cs(".md-at-scope-label").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-at-loop .md-panel-head-title"), "::before")
            .content,
          hanLabelCount: hanLabels.length,
          minHanLabel: hanLabels.length
            ? Math.min(...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : null,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.loopCols, `${tag} 闭环条列数`).toBe(width >= 720 ? 4 : 2);
      expect(layout.loopLineDisplay, `${tag} 闭环轨道`).toBe(width >= 720 ? "block" : "none");
      expect(layout.tipsCols, `${tag} 要点卡列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.stepCols, `${tag} 步骤行列数`).toBe(width >= 900 ? 3 : 2);
      expect(layout.legendDisplay, `${tag} 图例排法`).toBe(width >= 1024 ? "flex" : "grid");
      if (width < 1024) {
        expect(layout.legendCols, `${tag} 图例三列`).toBe(3);
      }
      expect(layout.readpathDisplay, `${tag} 读法索引`).toBe(width >= 720 ? "flex" : "grid");
      if (width < 720) {
        expect(layout.readpathCols, `${tag} 读法索引两列`).toBe(2);
        expect(layout.readpathLabel, `${tag} 读法索引标签收起`).toBe("none");
      } else {
        expect(layout.readpathLabel, `${tag} 读法索引标签`).not.toBe("none");
      }
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.scopeLabelSize, `${tag} SCOPE 标签字号`).toBe("10px");
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.introBottom, `${tag} 导语排在读法索引之前`).toBeLessThanOrEqual(
        layout.readpathTop,
      );
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      if (width < 900) {
        expect(layout.stepFigBelow, `${tag} 小图落在主文下方`).toBe(true);
      } else {
        expect(layout.stepFigRight, `${tag} 小图在步骤行右侧`).toBe(true);
      }
      // 扫频图按自身宽度重绘：高度封顶 228px，横纵缩放一致（不拉伸），谐振点随加宽右移。
      expect(layout.svgViewBox.startsWith("0 0 "), `${tag} viewBox 起点`).toBe(true);
      expect(layout.svgViewBox.endsWith(" 240"), `${tag} viewBox 高度保持 240`).toBe(true);
      expect(layout.svgH, `${tag} 扫频图渲染高度`).toBeLessThanOrEqual(228.5);
      expect(Math.abs(layout.svgScaleX - layout.svgScaleY), `${tag} 扫频图不拉伸`).toBeLessThan(
        0.02,
      );
      expect(layout.svgViewBoxW, `${tag} viewBox 宽`).toBeGreaterThanOrEqual(360);
      expect(layout.dotCx, `${tag} 谐振点位置`).toBeGreaterThanOrEqual(180);
      expect(layout.dotR, `${tag} 谐振点半径`).toBe("3.4");
      if (width >= 479 && width < 1024) {
        expect(layout.svgViewBoxW, `${tag} viewBox 应随宽度加宽`).toBeGreaterThan(360);
        expect(layout.dotCx, `${tag} 谐振点应随宽度右移`).toBeGreaterThan(180);
      }
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(360);
        expect(layout.sweepW, `${tag} 扫频卡片宽`).toBeCloseTo(360, 0);
        expect(layout.svgViewBox, `${tag} 桌面保持原稿 viewBox`).toBe("0 0 360 240");
        expect(layout.dotCx, `${tag} 桌面谐振点位置`).toBe(180);
        expect(layout.svgH, `${tag} 桌面扫频图高`).toBeCloseTo(228, 0);
        expect(layout.headSideLeft, `${tag} 桌面右栏在范围说明右侧`).toBeGreaterThan(
          layout.scopeRight,
        );
      } else {
        expect(layout.sweepW, `${tag} 扫频图整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(
          layout.headSideTop,
          `${tag} 扫频图排在导语 / 读法 / 范围说明之后`,
        ).toBeGreaterThanOrEqual(layout.scopeBottom);
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线调试：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-at-page .md-page-head",
      "#md-at-loop .md-at-step",
      "#md-at-tips .md-at-tip",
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
            root.querySelectorAll<HTMLElement>(".md-at-page > [aria-hidden='true']"),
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
      link.href = "/antenna-tuning";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、调试流程与调试要点都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "调试流程应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "调试要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toHaveLength(1);
  expect(placeholders[0], "调试要点首帧应有占位").toBe(288);
  // 占位取三语全宽度最低实高下限：18rem = 288px ≤ 298px（中文 1440 / 1024 / 900）。
  await expect(page.locator("#md-at-tips")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.getElementById("md-at-tips")!.offsetHeight,
    );
    expect(height, `@ ${width} 调试要点挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线调试：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openTuning(page, { theme, locale });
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

test("像素风天线调试：保留旧版页头、调试步骤与调试要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-tuning");
  await expect(page.locator(".md-at-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("天线调试");
  expect(mainText).toContain("调试步骤");
  expect(mainText).toContain("初测");
  expect(mainText).toContain("用天线分析仪扫频，找到谐振点与驻波最低频率。");
  expect(mainText).toContain("调试要点");
  expect(mainText).toContain("修剪留有余量，宁长勿短（加长比截短容易）。");
});
