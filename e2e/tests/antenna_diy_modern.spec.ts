import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线 DIY（`/antenna-diy`，S9 施工单 BUILD SHEET）。
 *
 * 覆盖：页头派生计数、三档读法索引、`143/f ↔ 71.5/f` 领域标签（小写 f）与 340px
 * 长度关系图（2:1 两行 + J 型 3λ/4 短臂刻度 + 八木三点，`<1024` 铺满整宽）/ 4 项读数 /
 * 01 工单册（B1–B4 四张工单 + 四向内距 14px）/ 02 尺寸同源（`143 ÷ 2 = 71.5` 公式台 +
 * 两张 λ 卡）/ 03 模型交接（四步流程 + 模型台账 + `在求解器中打开` 一次性交接）；
 * 三语 × 多档宽度版式与不溢出、Deferred 分批挂载与占位、深浅色 axe 扫描；
 * 像素风保留旧版五列表格。
 */

const COPY = {
  "zh": {
    title: "天线 DIY",
    kicker: "ANTENNA / BUILD SHEET",
    suffix: "DIY ANTENNAS",
    count: "4 种 · 4 模板 · 16 段文字",
    subtitle: "偶极 · GP · J 型 · 八木 尺寸估算",
    scope:
      "只做速查：先看 143/f 与 71.5/f 的 2:1 关系与 λ 分数，再按 B1–B4 读四张自制天线工单（材料 / 尺寸估算 / 说明 / 求解器模型），最后看模型如何交给求解器。不提供自动计算、采购清单或施工步骤，也不联网取器件参数。",
    readpathLabel: "读法索引",
    readpathAria: "本页读法顺序",
    readpathItems: ["读工单", "对公式", "进求解器"],
    tag: "143/f ↔ 71.5/f",
    figTitle: "长度关系 / LENGTH",
    figAria:
      "长度关系：半波偶极总长 143/f 是四分之一波长 GP 振子 71.5/f 的两倍；J 型总长约 3λ/4、短臂 1λ/4；2m 八木反射器 0.52λ、振子 0.47λ、引向器 0.44λ。条长只示意关系，不是比例尺。",
    figLegendLambda: "λ 分数是 J 型与八木的写法",
    figNote: "八木三点从左到右 = 引向器 0.44λ / 振子 0.47λ / 反射器 0.52λ；条长不表示实际米数。",
    figLabels: ["半波偶极", "λ/4 GP", "J 型", "2m 八木"],
    readoutValues: ["4", "4", "2", "3"],
    readoutUnits: ["种", "个", "个", "条"],
    readoutLabels: ["经典自制天线", "可载入模型", "同源公式", "相关主题"],
    readoutSubs: ["4 张工单 · 全部列出", "4/4 挂 .nec 模板", "143/f 与 71.5/f", "天线型式 · 天线建模 · NVIS"],
    registerTitle: "01 工单册 / BUILD REGISTER",
    registerMeta: "4 种 · 5 字段 · 4/4 挂模型",
    registerIntro:
      "每张工单把「天线 / 材料 / 尺寸估算 / 说明 / 求解器模型」放回同一张纸：名称与尺寸用等宽字，材料与说明用正文；工单号 B1–B4、λ 标签与色轨只用于扫读。尺寸只给公式与 λ 分数，不代入频率、不补米数。",
    registerNote: "尺寸行里的 f 是频率（MHz）；B1–B4 与色轨只用于定位，不表示能力分级。",
    fieldLabels: ["材料", "尺寸估算", "说明"],
    modelLabel: "求解器模型",
    openText: "在求解器中打开",
    openAria: "在求解器中打开：",
    names: ["半波偶极", "四分之一波长 GP", "J 型天线", "2m 八木"],
    materials: ["铜导线 / 振子管", "金属杆 + 地网", "铜管或导线", "铝管"],
    sizes: [
      "总长 143/f(MHz) 米，中点馈电",
      "振子长 71.5/f(MHz) 米（与 143/f 同源），配 3–4 根地网",
      "总长约 3λ/4，短臂 1λ/4",
      "反射器约 0.52λ（须比半波长长 3%–5%）、振子约 0.47λ、引向器约 0.44λ",
    ],
    descs: [
      "最易制作的基础天线，架设水平或倒 V。",
      "VHF/UHF 基地台全向天线。",
      "无需地网，适合 2m/70cm。",
      "定向高增益，卫星与远距离通联。",
    ],
    tags: ["最易制作", "与 143/f 同源", "无需地网", "定向高增益"],
    jTitle: "J 型天线",
    yTitle: "2m 八木",
    jValue: "3λ/4 · 1λ/4",
    yValue: "0.44–0.52λ",
    models: [
      "半波偶极（14 MHz，架高 10 m）",
      "λ/4 垂直地网天线（2 m）",
      "J 型天线（2 m）",
      "三单元八木（2 m）",
    ],
    originTitle: "02 尺寸同源 / ONE ORIGIN",
    originMeta: "2 个公式 · 4 种尺寸",
    originIntro:
      "四条尺寸估算有两种写法：偶极与 GP 给频率除数，J 型与八木给 λ 分数。前者不是两个公式——143 与 71.5 是 2:1；后者不代入频率，本页也不补算。",
    eqTitle: "同源公式 / SAME SOURCE",
    eqRows: ["半波偶极 · 总长", "λ/4 GP · 振子"],
    eqNote:
      "GP 的尺寸行写明「与 143/f 同源」；两行长度是 2:1，不是两套独立公式。频率越高，两种尺寸都按同一比例变短。",
    jNote: "短臂 1λ/4 是总长 3λ/4 中的一段。",
    jText:
      "总长约 3λ/4，短臂 1λ/4；短臂 1λ/4 是总长 3λ/4 中的一段。",
    yNote: "三个单元按 λ 分数给，不代入频率。",
    yText:
      "反射器约 0.52λ（须比半波长长 3%–5%）、振子约 0.47λ、引向器约 0.44λ；三个单元按 λ 分数给，不代入频率。",
    handoffTitle: "03 模型交接 / INTO THE SOLVER",
    handoffMeta: "4 模板 · 一次性交接",
    handoffIntro:
      "四张工单的「在求解器中打开」会把对应的 .nec 模板交给 /nec 求解器；本页不求解，只负责交接。模板名与求解器侧一致，模板 id 只在交接时使用。",
    flowAria: "模型交接四步",
    flowTitles: ["点「在求解器中打开」", "写入模板 id", "跳到 /nec", "挂载时取走并清除"],
    flowNotes: ["工单卡底部", "浏览器本地 · 一次性", "进入矩量法求解器", "刷新不重复加载"],
    modelCols: ["工单", "天线 / 模板 id", "求解器侧名称", "状态"],
    ready: "就绪",
  },
  "en": {
    title: "Antenna DIY",
    kicker: "ANTENNA / BUILD SHEET",
    suffix: "DIY ANTENNAS",
    count: "4 kinds · 4 templates · 16 text blocks",
    subtitle: "Dipole · GP · J-pole · Yagi dimension estimates",
    scope:
      "Quick reference only: first check the 2:1 relation between 143/f and 71.5/f and the λ fractions, then read the four home-built antenna cards (materials / dimension estimates / notes / solver models) in order B1–B4, and finally see how each model is handed to the solver. No automatic calculation, shopping list or construction steps, and no online device data.",
    readpathLabel: "READ PATH",
    readpathAria: "Reading order for this page",
    readpathItems: ["Read cards", "Check formulas", "Into solver"],
    tag: "143/f ↔ 71.5/f",
    figTitle: "Length relations / LENGTH",
    figAria:
      "Length relations: the half-wave dipole total length 143/f is twice the quarter-wave GP element 71.5/f; the J-pole totals about 3λ/4 with a 1λ/4 short arm; the 2 m Yagi has a 0.52λ reflector, a 0.47λ driven element and 0.44λ directors. Bar lengths only show the relation, not a scale.",
    figLegendLambda: "λ fractions are how the J-pole and Yagi are written",
    figNote:
      "The three Yagi dots from left to right = directors 0.44λ / driven element 0.47λ / reflector 0.52λ; bar length is not the actual length in metres.",
    figLabels: ["Dipole", "λ/4 GP", "J-pole", "2 m Yagi"],
    readoutValues: ["4", "4", "2", "3"],
    readoutUnits: ["kinds", "", "", "items"],
    readoutLabels: ["Classic home-built antennas", "Loadable models", "Same-origin formula", "Related topics"],
    readoutSubs: [
      "4 cards · all listed",
      "4/4 with a .nec template",
      "143/f and 71.5/f",
      "Antenna Types · Antenna Modeling · NVIS",
    ],
    registerTitle: "01 BUILD REGISTER",
    registerMeta: "4 types · 5 fields · 4/4 with a model",
    registerIntro:
      "Each card puts antenna / material / dimension estimate / note / solver model back on one sheet: names and sizes use monospace, materials and notes use body text; B1–B4 numbers, λ tags and colour rails are for scanning only. Sizes give only formulas and λ fractions — no frequency substitution, no metre values.",
    registerNote:
      "In the size line, f is frequency (MHz); B1–B4 and the colour rails only locate a card, not a rating.",
    fieldLabels: ["Materials", "Dimension estimates", "Notes"],
    modelLabel: "Solver model",
    openText: "Open in the solver",
    openAria: "Open in the solver: ",
    names: ["Half-wave dipole", "Quarter-wave ground plane", "J-pole antenna", "2 m Yagi"],
    materials: ["Copper wire / element tubing", "Metal rod + radials", "Copper tubing or wire", "Aluminium tubing"],
    sizes: [
      "Total length 143/f(MHz) metres, fed at the centre",
      "Element length 71.5/f(MHz) metres (same origin as 143/f), with 3–4 radials",
      "Total length about 3λ/4, short arm 1λ/4",
      "Reflector about 0.52λ (must be 3%–5% longer than a half wave), driven element about 0.47λ, directors about 0.44λ",
    ],
    descs: [
      "The easiest basic antenna to build; erect it horizontally or as an inverted V.",
      "An omnidirectional antenna for VHF/UHF base stations.",
      "No radials needed; suited to 2 m/70 cm.",
      "Directional and high gain; for satellites and long-distance contacts.",
    ],
    tags: ["Easiest to build", "Same origin as 143/f", "No radials needed", "Directional high gain"],
    jTitle: "J-pole antenna",
    yTitle: "2 m Yagi",
    jValue: "3λ/4 · 1λ/4",
    yValue: "0.44–0.52λ",
    models: [
      "Half-wave dipole (14 MHz, 10 m high)",
      "λ/4 vertical ground plane (2 m)",
      "J-pole antenna (2 m)",
      "3-element Yagi (2 m)",
    ],
    originTitle: "02 ONE ORIGIN",
    originMeta: "2 formulas · 4 sizes",
    originIntro:
      "The four dimension estimates use two notations: the dipole and GP give a frequency divisor, while the J-pole and Yagi give λ fractions. The first pair is not two separate formulas — 143 and 71.5 are 2:1; the second is not substituted with a frequency, and this page does not work it out.",
    eqTitle: "Same source / SAME SOURCE",
    eqRows: ["Half-wave dipole · total", "λ/4 GP · element"],
    eqNote:
      "The GP size line says \"same origin as 143/f\"; the two lengths are 2:1, not two independent formulas. The higher the frequency, the shorter both sizes become in the same proportion.",
    jNote: "The 1λ/4 short arm is a segment of the 3λ/4 total length.",
    jText: "Total length about 3λ/4, short arm 1λ/4; The 1λ/4 short arm is a segment of the 3λ/4 total length.",
    yNote: "All three elements are given as λ fractions, with no frequency substitution.",
    yText:
      "Reflector about 0.52λ (must be 3%–5% longer than a half wave), driven element about 0.47λ, directors about 0.44λ; All three elements are given as λ fractions, with no frequency substitution.",
    handoffTitle: "03 INTO THE SOLVER",
    handoffMeta: "4 templates · one-time hand-off",
    handoffIntro:
      "Open in the solver on each of the four cards hands the matching .nec template to the /nec solver; this page does not solve, it only hands off. Model names match the solver side, and the template id is used only for the hand-off.",
    flowAria: "Four hand-off steps",
    flowTitles: ["Click Open in the solver", "Store the template id", "Go to /nec", "Taken and cleared on mount"],
    flowNotes: ["Bottom of each card", "Browser-local · once", "Opens the method-of-moments solver", "A refresh does not reload it"],
    modelCols: ["Card", "Antenna / template id", "Solver-side name", "Status"],
    ready: "Ready",
  },
  "es": {
    title: "Antena DIY",
    kicker: "ANTENA / HOJA DE MONTAJE",
    suffix: "ANTENAS DIY",
    count: "4 clases · 4 plantillas · 16 bloques de texto",
    subtitle: "Estimación de dimensiones: dipolo · GP · J · Yagi",
    scope:
      "Solo consulta rápida: primero mira la relación 2:1 entre 143/f y 71.5/f y las fracciones de λ, luego lee las cuatro fichas de antenas caseras (materiales / estimación de dimensiones / notas / modelo para el solver) en orden B1–B4 y, por último, cómo se entrega cada modelo al solver. No incluye cálculo automático, lista de compras ni pasos de montaje, ni consulta datos de dispositivos en línea.",
    readpathLabel: "RUTA DE LECTURA",
    readpathAria: "Orden de lectura de la página",
    readpathItems: ["Leer fichas", "Ver fórmulas", "Al solver"],
    tag: "143/f ↔ 71.5/f",
    figTitle: "Relación de longitudes / LENGTH",
    figAria:
      "Relación de longitudes: la longitud total del dipolo de media onda 143/f es el doble del elemento del GP de cuarto de onda 71.5/f; el J-pole mide unos 3λ/4 con un brazo corto de 1λ/4; el Yagi de 2 m tiene reflector de 0,52λ, elemento activo de 0,47λ y directores de 0,44λ. La longitud de las barras solo muestra la relación, no es una escala.",
    figLegendLambda: "Las fracciones de λ son la forma del J-pole y del Yagi",
    figNote:
      "Los tres puntos del Yagi de izquierda a derecha = directores 0,44λ / elemento activo 0,47λ / reflector 0,52λ; la longitud de las barras no es la longitud real en metros.",
    figLabels: ["Dipolo", "GP λ/4", "J-pole", "Yagi 2 m"],
    readoutValues: ["4", "4", "2", "3"],
    readoutUnits: ["clases", "", "", "entradas"],
    readoutLabels: ["Antenas caseras clásicas", "Modelos cargables", "Fórmula de mismo origen", "Temas relacionados"],
    readoutSubs: [
      "4 fichas · todas listadas",
      "4/4 con plantilla .nec",
      "143/f y 71.5/f",
      "Tipos de antena · Modelado de antenas · NVIS",
    ],
    registerTitle: "01 REGISTRO DE FICHAS",
    registerMeta: "4 tipos · 5 campos · 4/4 con modelo",
    registerIntro:
      "Cada ficha reúne antena / material / estimación de dimensiones / nota / modelo del solver en una sola hoja: el nombre y el tamaño usan monoespaciada y el material y la nota usan texto normal; los números B1–B4, las etiquetas λ y los carriles de color solo sirven para ojear. Los tamaños dan solo fórmulas y fracciones de λ, sin sustituir frecuencias ni añadir metros.",
    registerNote:
      "En la línea de tamaño, f es la frecuencia (MHz); B1–B4 y los carriles de color solo ubican la ficha, no indican una clasificación.",
    fieldLabels: ["Materiales", "Estimación de dimensiones", "Notas"],
    modelLabel: "Modelo del solucionador",
    openText: "Abrir en el solucionador",
    openAria: "Abrir en el solucionador: ",
    names: ["Dipolo de media onda", "Plano de tierra de cuarto de onda", "Antena J (J-pole)", "Yagi de 2 m"],
    materials: ["Hilo de cobre / tubo para el elemento", "Varilla metálica + radiales", "Tubo de cobre o hilo", "Tubo de aluminio"],
    sizes: [
      "Longitud total 143/f(MHz) metros, alimentado en el centro",
      "Elemento de 71,5/f(MHz) metros (mismo origen que 143/f), con 3–4 radiales",
      "Longitud total de unos 3λ/4, brazo corto 1λ/4",
      "Reflector de unos 0,52λ (debe ser 3 %–5 % más largo que media onda), elemento excitado unos 0,47λ y directores unos 0,44λ",
    ],
    descs: [
      "La antena básica más fácil de construir; se instala horizontal o en V invertida.",
      "Antena omnidireccional para estaciones base de VHF/UHF.",
      "Sin radiales: adecuada para 2 m/70 cm.",
      "Direccional y de alta ganancia: para satélites y contactos a larga distancia.",
    ],
    tags: ["El más fácil de construir", "Mismo origen que 143/f", "Sin plano de tierra", "Ganancia alta direccional"],
    jTitle: "Antena J (J-pole)",
    yTitle: "Yagi de 2 m",
    jValue: "3λ/4 · 1λ/4",
    yValue: "0.44–0.52λ",
    models: [
      "Dipolo de media onda (14 MHz, 10 m de altura)",
      "Plano de tierra vertical λ/4 (2 m)",
      "Antena J-pole (2 m)",
      "Yagi de 3 elementos (2 m)",
    ],
    originTitle: "02 MISMO ORIGEN",
    originMeta: "2 fórmulas · 4 tamaños",
    originIntro:
      "Las cuatro estimaciones de dimensiones usan dos notaciones: el dipolo y el GP dan un divisor de frecuencia, mientras que el J-pole y el Yagi dan fracciones de λ. El primer par no son dos fórmulas distintas: 143 y 71.5 están en relación 2:1; el segundo no se sustituye por frecuencia y esta página no lo calcula.",
    eqTitle: "Mismo origen / SAME SOURCE",
    eqRows: ["Dipolo de media onda · total", "GP λ/4 · elemento"],
    eqNote:
      "La línea de tamaño del GP dice «mismo origen que 143/f»; las dos longitudes están en relación 2:1, no son dos fórmulas independientes. Cuanto mayor es la frecuencia, ambos tamaños se acortan en la misma proporción.",
    jNote: "El brazo corto de 1λ/4 es un tramo de la longitud total de 3λ/4.",
    jText:
      "Longitud total de unos 3λ/4, brazo corto 1λ/4; El brazo corto de 1λ/4 es un tramo de la longitud total de 3λ/4.",
    yNote: "Los tres elementos se dan como fracciones de λ, sin sustituir la frecuencia.",
    yText:
      "Reflector de unos 0,52λ (debe ser 3 %–5 % más largo que media onda), elemento excitado unos 0,47λ y directores unos 0,44λ; Los tres elementos se dan como fracciones de λ, sin sustituir la frecuencia.",
    handoffTitle: "03 HACIA EL SOLVER",
    handoffMeta: "4 plantillas · entrega única",
    handoffIntro:
      "Abrir en el solucionador en cada una de las cuatro fichas entrega la plantilla .nec correspondiente al solucionador /nec; esta página no resuelve, solo hace la entrega. Los nombres de modelo coinciden con el lado del solucionador y el id de plantilla solo se usa en la entrega.",
    flowAria: "Cuatro pasos de entrega",
    flowTitles: ["Pulsa Abrir en el solucionador", "Guarda el id de plantilla", "Pasar a /nec", "Se toma y borra al montar"],
    flowNotes: ["Al pie de cada ficha", "Local del navegador · una vez", "Abre el solucionador de momentos", "Recargar no lo vuelve a cargar"],
    modelCols: ["Ficha", "Antena / id de plantilla", "Nombre en el solver", "Estado"],
    ready: "Listo",
  },
} as const;

type Locale = keyof typeof COPY;

const BUILDS = [
  { no: "B1", key: "dipole", tone: "accent", lambda: "½λ", template: "dipole-14mhz" },
  { no: "B2", key: "gp", tone: "blue", lambda: "¼λ", template: "vertical-gp-2m" },
  { no: "B3", key: "jpole", tone: "green", lambda: "¾λ", template: "j-pole-2m" },
  { no: "B4", key: "yagi", tone: "gold", lambda: "0.44–0.52λ", template: "yagi3-2m" },
];

async function openDiy(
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
  await page.goto("/antenna-diy");
  await expect(page.locator(".md-ad-page")).toBeVisible();
  await expect(page.locator(".md-ad-card").first()).toBeVisible();
  await expect(page.locator(".md-ad-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-ad-card .md-ad-name").first().textContent(), {
        message: `${locale} 工单名译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of ["#md-ad-origin", "#md-ad-handoff"]) {
    const panel = page.locator(selector);
    await expect(panel).toHaveCount(1, { timeout: 10_000 });
    await panel.scrollIntoViewIfNeeded();
    await settleFrames(page);
  }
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

test("现代风天线 DIY：页头关系图、读数、工单册、同源公式与模型交接", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDiy(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 读法 / 范围说明 / 领域标签 / 长度关系图。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-ad-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-ad-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
    `03${copy.readpathItems[2]}`,
  ]);
  await expect(page.locator(".md-ad-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-ad-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const readpath = document.querySelector(".md-readpath")!.getBoundingClientRect();
    const scope = document.querySelector(".md-ad-scope")!.getBoundingClientRect();
    const side = document.querySelector(".md-ad-head-side")!.getBoundingClientRect();
    return {
      readpathBottom: Math.round(readpath.bottom),
      scopeTop: Math.round(scope.top),
      scopeRight: Math.round(scope.right),
      sideLeft: Math.round(side.left),
    };
  });
  expect(headOrder.scopeTop, "读法索引排在范围说明之前").toBeGreaterThanOrEqual(
    headOrder.readpathBottom,
  );
  expect(headOrder.sideLeft, "桌面右栏（标签 + 关系图）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );
  const tag = page.locator(".md-domain-tag");
  await expect(tag).toHaveText(copy.tag);
  // 公式里的 f 是频率，不能被领域标签转成大写。
  await expect(tag).toHaveCSS("text-transform", "none");
  await expect(page.locator(".md-ad-figure-plot")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-ad-figure-plot")).toHaveAttribute("aria-label", copy.figAria);
  await expect(page.locator(".md-ad-figure")).not.toHaveAttribute("role", "img");
  // 图例与读图注在 `role="img"` 之外，读屏可把它们当普通文字读出。
  await expect(page.locator(".md-ad-figure-plot .md-ad-figure-legend")).toHaveCount(0);
  await expect(page.locator(".md-ad-figure-plot .md-ad-figure-note")).toHaveCount(0);
  await expect(page.locator(".md-ad-figure-head span")).toHaveText([copy.figTitle, "143 ÷ 2 = 71.5"]);
  await expect(page.locator(".md-ad-lname")).toHaveText([...copy.figLabels]);
  await expect(page.locator(".md-ad-lval")).toHaveText([
    "143/f",
    "71.5/f",
    "3λ/4 · 1λ/4",
    "0.52 / 0.47 / 0.44λ",
  ]);
  await expect(page.locator(".md-ad-lrow[data-tone='accent'] .md-ad-lbar")).toHaveAttribute(
    "style",
    "width:100%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='blue'] .md-ad-lbar")).toHaveAttribute(
    "style",
    "width:50%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='green'] .md-ad-lbar")).toHaveAttribute(
    "style",
    "width:75%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='green'] .md-ad-lmark")).toHaveAttribute(
    "style",
    "left:25%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='gold'] .md-ad-ldot")).toHaveCount(3);
  await expect(page.locator(".md-ad-lrow[data-tone='gold'] .md-ad-ldot").nth(0)).toHaveAttribute(
    "style",
    "left:52%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='gold'] .md-ad-ldot").nth(1)).toHaveAttribute(
    "style",
    "left:47%",
  );
  await expect(page.locator(".md-ad-lrow[data-tone='gold'] .md-ad-ldot").nth(2)).toHaveAttribute(
    "style",
    "left:44%",
  );
  const yagiDotXs = await page
    .locator(".md-ad-lrow[data-tone='gold'] .md-ad-ldot")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
  expect(yagiDotXs[2], "八木最左点是 0.44λ").toBeLessThan(yagiDotXs[1]);
  expect(yagiDotXs[1], "八木中间点是 0.47λ").toBeLessThan(yagiDotXs[0]);
  await expect(page.locator(".md-ad-figure-legend span")).toHaveText([
    "143 / 71.5 = 2 : 1",
    copy.figLegendLambda,
  ]);
  await expect(page.locator(".md-ad-figure-note")).toHaveText(copy.figNote);
  await expect(page.locator(".md-ad-figure-rows")).toHaveAttribute("aria-hidden", "true");

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 工单册：四张工单、字段逐字、模型交接入口。
  const register = page.locator("#md-ad-register");
  await expect(register.locator(".md-panel-head-title")).toHaveText(copy.registerTitle);
  await expect(register.locator(".md-panel-head-meta")).toHaveText(copy.registerMeta);
  await expect(register.locator(".md-ad-intro")).toHaveText(copy.registerIntro);
  await expect(register.locator(".md-panel-foot")).toHaveText(copy.registerNote);
  await expect(register.locator(".md-ad-card")).toHaveCount(4);
  for (const [index, build] of BUILDS.entries()) {
    const card = page.locator(`.md-ad-card[data-build='${build.no}']`);
    await expect(card).toHaveAttribute("data-tone", build.tone);
    await expect(card).toHaveAttribute("id", `md-ad-${build.key}`);
    await expect(card).toHaveAttribute("aria-labelledby", `md-ad-${build.key}-name`);
    await expect(card.locator(".md-ad-no")).toHaveText(build.no);
    await expect(card.locator(".md-ad-name")).toHaveText(copy.names[index]);
    await expect(card.locator(".md-ad-name")).toHaveAttribute("id", `md-ad-${build.key}-name`);
    await expect(card.locator(".md-ad-lambda")).toHaveText(build.lambda);
    await expect(card.locator(".md-ad-tag")).toHaveText(copy.tags[index]);
    await expect(card.locator(".md-ad-field dt")).toHaveText([...copy.fieldLabels]);
    await expect(card.locator(".md-ad-field dd")).toHaveText([
      copy.materials[index],
      copy.sizes[index],
      copy.descs[index],
    ]);
    await expect(card.locator(".md-ad-field--size dd")).toHaveCSS("font-family", /mono/i);
    await expect(card.locator(".md-ad-model-tag")).toHaveText(
      `${copy.modelLabel} · ${build.template}`,
    );
    await expect(card.locator(".md-ad-card-model-name")).toHaveText(copy.models[index]);
    const link = card.locator(".md-ad-open");
    await expect(link).toHaveAttribute("href", "/nec");
    await expect(link).toContainText(copy.openText);
    await expect(link).toHaveAttribute(
      "aria-label",
      `${copy.openAria}${copy.models[index]}`,
    );
  }
  // 色轨只染线：四张卡的 λ 标签取各自 `-ink` 档文字色。
  const toneTokens: [string, string][] = [
    ["accent", "--md-accent-ink"],
    ["blue", "--md-blue-ink"],
    ["green", "--md-green-ink"],
    ["gold", "--md-gold-ink"],
  ];
  for (const [tone, token] of toneTokens) {
    await expect(
      page.locator(`.md-ad-card[data-tone='${tone}'] .md-ad-lambda`),
    ).toHaveCSS("color", await tokenColor(page, token));
  }
  // 工单卡底部求解器侧名称：--fg / 12px / 500（台账行的 `.md-ad-model-name` 是另一条规则）。
  const cardModelName = page.locator(".md-ad-card-model-name").first();
  await expect(cardModelName).toHaveCSS("color", await tokenColor(page, "--md-fg"));
  await expect(cardModelName).toHaveCSS("font-size", "12px");
  await expect(cardModelName).toHaveCSS("font-weight", "500");

  // 02 尺寸同源：公式台与两张 λ 卡。
  await revealAll(page);
  const origin = page.locator("#md-ad-origin");
  await expect(origin.locator(".md-panel-head-title")).toHaveText(copy.originTitle);
  await expect(origin.locator(".md-panel-head-meta")).toHaveText(copy.originMeta);
  await expect(origin.locator(".md-ad-intro")).toHaveText(copy.originIntro);
  await expect(origin.locator(".md-ad-eq-head span")).toHaveText([copy.eqTitle, "143 ÷ 2 = 71.5"]);
  await expect(origin.locator(".md-ad-eq-main")).toHaveAttribute("aria-hidden", "true");
  await expect(origin.locator(".md-ad-eq-main")).toHaveText("143 ÷ 2 = 71.5");
  await expect(origin.locator(".md-ad-eq-row > span")).toHaveText([...copy.eqRows]);
  await expect(origin.locator(".md-ad-eq-val")).toHaveText(["143/f", "71.5/f"]);
  await expect(origin.locator(".md-ad-eq-row").nth(0).locator(".md-ad-eq-track b")).toHaveAttribute(
    "style",
    "width:100%",
  );
  await expect(origin.locator(".md-ad-eq-row").nth(1).locator(".md-ad-eq-track b")).toHaveAttribute(
    "style",
    "width:50%",
  );
  await expect(origin.locator(".md-ad-eq p")).toHaveText(copy.eqNote);
  const lcards = origin.locator(".md-ad-lcard");
  await expect(lcards).toHaveCount(2);
  await expect(lcards.nth(0)).toHaveAttribute("data-tone", "green");
  await expect(lcards.nth(0).locator(".md-ad-lcard-head span")).toHaveText(copy.jTitle);
  await expect(lcards.nth(0).locator(".md-ad-lcard-head b")).toHaveText(copy.jValue);
  await expect(lcards.nth(0).locator(".md-ad-lcard-bar")).toHaveAttribute("style", "width:75%");
  await expect(lcards.nth(0).locator(".md-ad-lcard-track em")).toHaveAttribute("style", "left:25%");
  await expect(lcards.nth(0).locator("p")).toHaveText(copy.jText);
  await expect(lcards.nth(1)).toHaveAttribute("data-tone", "gold");
  await expect(lcards.nth(1).locator(".md-ad-lcard-head span")).toHaveText(copy.yTitle);
  await expect(lcards.nth(1).locator(".md-ad-lcard-head b")).toHaveText(copy.yValue);
  await expect(lcards.nth(1).locator(".md-ad-ldot")).toHaveCount(3);
  await expect(lcards.nth(1).locator(".md-ad-ldot").nth(0)).toHaveAttribute("style", "left:52%");
  await expect(lcards.nth(1).locator(".md-ad-ldot").nth(1)).toHaveAttribute("style", "left:47%");
  await expect(lcards.nth(1).locator(".md-ad-ldot").nth(2)).toHaveAttribute("style", "left:44%");
  const yagiCardDotXs = await lcards
    .nth(1)
    .locator(".md-ad-ldot")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
  expect(yagiCardDotXs[2], "λ 卡最左点是 0.44λ").toBeLessThan(yagiCardDotXs[1]);
  expect(yagiCardDotXs[1], "λ 卡中间点是 0.47λ").toBeLessThan(yagiCardDotXs[0]);
  await expect(lcards.nth(1).locator("p")).toHaveText(copy.yText);

  // 03 模型交接：四步流程与 4 行模型台账。
  const handoff = page.locator("#md-ad-handoff");
  await expect(handoff.locator(".md-panel-head-title")).toHaveText(copy.handoffTitle);
  await expect(handoff.locator(".md-panel-head-meta")).toHaveText(copy.handoffMeta);
  await expect(handoff.locator(".md-ad-intro")).toHaveText(copy.handoffIntro);
  await expect(handoff.locator(".md-ad-flow")).toHaveAttribute("role", "list");
  await expect(handoff.locator(".md-ad-flow")).toHaveAttribute("aria-label", copy.flowAria);
  await expect(handoff.locator(".md-ad-flow-step")).toHaveCount(4);
  await expect(handoff.locator(".md-ad-flow-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(handoff.locator(".md-ad-flow-step b")).toHaveText([...copy.flowTitles]);
  await expect(handoff.locator(".md-ad-flow-step i")).toHaveText([...copy.flowNotes]);
  await expect(handoff.locator(".md-ad-flow-arrow")).toHaveCount(3);
  await expect(handoff.locator(".md-ad-models-head span")).toHaveText([...copy.modelCols]);
  await expect(handoff.locator(".md-ad-model-row")).toHaveCount(4);
  for (const [index, build] of BUILDS.entries()) {
    const row = handoff.locator(".md-ad-model-row").nth(index);
    await expect(row).toHaveAttribute("data-tone", build.tone);
    await expect(row.locator(".md-ad-model-no")).toHaveText(build.no);
    await expect(row.locator(".md-ad-model-main b")).toHaveText(copy.names[index]);
    await expect(row.locator(".md-ad-model-main i")).toHaveText(build.template);
    await expect(row.locator(".md-ad-model-name")).toHaveText(copy.models[index]);
    await expect(row.locator(".md-ad-model-state")).toHaveText(copy.ready);
    await expect(row.locator(".md-ad-model-state")).toHaveCSS(
      "color",
      await tokenColor(page, "--md-green-ink"),
    );
  }

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-ad-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "逐字照录",
    "原文顺序",
    "呈现派生",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不写 URL",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-ad-page")).not.toContainText("{}");
  await expect(page.locator(".md-ad-page")).not.toContainText("undefined");
  await expect(page.locator(".md-ad-page h1")).toHaveCount(1);
  await expect(page.locator(".md-ad-page h2")).toHaveCount(3);
  await expect(page.locator(".md-ad-page h3")).toHaveCount(4);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

test("现代风天线 DIY：从工单把 .nec 模板交接进求解器（一次性写入并取走）", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDiy(page);
  const link = page.locator(".md-ad-card[data-build='B4'] .md-ad-open");
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/nec/);
  await expect(page.getByText(/已加载方案库模板：三单元八木（2 m）/)).toBeVisible();
  // 模板 id 挂载时取走并清除：再次刷新不会重复加载同一模板。
  const left = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.toLowerCase().includes("nec")),
  );
  expect(left).toEqual([]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线 DIY：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDiy(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-ad-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-ad-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-ad-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-ad-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
      `03${copy.readpathItems[2]}`,
    ]);
    await expect(page.locator(".md-domain-tag")).toHaveText(copy.tag);
    await expect(page.locator(".md-ad-figure-plot")).toHaveAttribute("aria-label", copy.figAria);
    await expect(page.locator(".md-ad-lname")).toHaveText([...copy.figLabels]);
    await expect(page.locator(".md-ad-figure-legend span")).toHaveText([
      "143 / 71.5 = 2 : 1",
      copy.figLegendLambda,
    ]);
    await expect(page.locator(".md-ad-figure-note")).toHaveText(copy.figNote);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-ad-register .md-panel-head-title")).toHaveText(
      copy.registerTitle,
    );
    await expect(page.locator("#md-ad-register .md-panel-head-meta")).toHaveText(
      copy.registerMeta,
    );
    await expect(page.locator("#md-ad-register .md-panel-head-meta")).toBeVisible();
    await expect(page.locator("#md-ad-register .md-panel-foot")).toHaveText(copy.registerNote);

    await revealAll(page);
    await expect(page.locator("#md-ad-origin .md-panel-head-title")).toHaveText(copy.originTitle);
    await expect(page.locator("#md-ad-origin .md-panel-head-meta")).toHaveText(copy.originMeta);
    await expect(page.locator("#md-ad-origin .md-ad-intro")).toHaveText(copy.originIntro);
    await expect(page.locator("#md-ad-origin .md-ad-eq-head span").first()).toHaveText(copy.eqTitle);
    await expect(page.locator("#md-ad-origin .md-ad-eq-row > span")).toHaveText([...copy.eqRows]);
    await expect(page.locator("#md-ad-origin .md-ad-eq p")).toHaveText(copy.eqNote);
    await expect(page.locator("#md-ad-origin .md-ad-lcard p")).toHaveText([
      copy.jText,
      copy.yText,
    ]);
    await expect(page.locator("#md-ad-handoff .md-panel-head-title")).toHaveText(
      copy.handoffTitle,
    );
    await expect(page.locator("#md-ad-handoff .md-panel-head-meta")).toHaveText(
      copy.handoffMeta,
    );
    await expect(page.locator("#md-ad-handoff .md-ad-intro")).toHaveText(copy.handoffIntro);
    await expect(page.locator("#md-ad-handoff .md-ad-flow-step b")).toHaveText([
      ...copy.flowTitles,
    ]);
    await expect(page.locator("#md-ad-handoff .md-ad-flow-step i")).toHaveText([
      ...copy.flowNotes,
    ]);
    await expect(page.locator("#md-ad-handoff .md-ad-models-head span")).toHaveText([
      ...copy.modelCols,
    ]);

    if (locale !== "zh") {
      const text = await page.locator(".md-ad-page").innerText();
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
            ".md-ad-scope, .md-ad-scope-text, .md-ad-count, .md-ad-figure-head span, .md-ad-lname, .md-ad-figure-legend span, .md-ad-figure-note, .md-readout-band-label, .md-readout-band i, .md-ad-intro, .md-panel-foot, .md-panel-head-meta, .md-panel-head-title, .md-ad-no, .md-ad-name, .md-ad-tag, .md-ad-field dt, .md-ad-field dd, .md-ad-model-tag, .md-ad-card-model-name, .md-ad-open, .md-ad-eq-row > span, .md-ad-eq p, .md-ad-lcard-head span, .md-ad-lcard p, .md-ad-flow-step b, .md-ad-flow-step i, .md-ad-models-head span, .md-ad-model-main b, .md-ad-model-name, .md-ad-model-state",
          ),
        );
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-ad-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = q(".md-readpath").getBoundingClientRect();
        const scope = q(".md-ad-scope").getBoundingClientRect();
        const figure = q(".md-ad-figure").getBoundingClientRect();
        const row = q(".md-ad-model-row");
        const state = row.querySelector(".md-ad-model-state") as HTMLElement;
        const name = row.querySelector(".md-ad-model-name") as HTMLElement;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          gridCols: cols(".md-ad-grid"),
          originCols: cols(".md-ad-origin-body"),
          flowCols: cols(".md-ad-flow"),
          readoutCols: cols(".md-readout-band"),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          scopeBottom: Math.round(scope.bottom),
          figureW: figure.width,
          titleSize: cs(".md-ad-page .md-article-title").fontSize,
          modelsHeadDisplay: cs(".md-ad-models-head").display,
          modelCols: getComputedStyle(row).gridTemplateColumns.split(" ").length,
          stateRow: Math.round(state.getBoundingClientRect().top - row.getBoundingClientRect().top),
          nameRow: Math.round(name.getBoundingClientRect().top - row.getBoundingClientRect().top),
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q(".md-ad-register .md-panel-head-title"), "::before")
            .content,
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.gridCols, `${tag} 工单列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.originCols, `${tag} 同源列数`).toBe(width >= 900 ? 2 : 1);
      expect(layout.flowCols, `${tag} 交接流程列数`).toBe(
        width >= 1024 ? 4 : width >= 720 ? 2 : 1,
      );
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.modelsHeadDisplay, `${tag} 模型列头`).toBe(width >= 720 ? "grid" : "none");
      expect(layout.modelCols, `${tag} 模型行网格`).toBe(width >= 720 ? 4 : 3);
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(340);
        expect(layout.figureW, `${tag} 关系图宽`).toBeCloseTo(340, 0);
      } else {
        // <1024 右栏落到页头下方铺满整宽，关系图随栏宽（不保留 340px 定宽），排在读法 / 范围说明之后。
        expect(layout.figureW, `${tag} 关系图整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 关系图排在范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
      }
      if (width < 720) {
        // 两行式台账：状态在首行右侧、求解器侧名称落第二行。
        expect(layout.stateRow, `${tag} 状态首行`).toBeLessThan(layout.nameRow);
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线 DIY：首帧挂页头 / 读数 / 01，02 与 03 分批挂载且占位不高于实高", async ({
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
      ".md-ad-page .md-page-head",
      "#md-ad-register .md-ad-card",
      "#md-ad-origin .md-ad-eq",
      "#md-ad-handoff .md-ad-flow",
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
            root.querySelectorAll<HTMLElement>(".md-ad-page > [aria-hidden='true']"),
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
      link.href = "/antenna-diy";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、工单册、同源公式与模型交接都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "工单册应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "同源公式不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[3], "模型交接不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[2], "同源公式与模型交接不应合并挂载").not.toBe(batches[3]);
  expect(placeholders).toHaveLength(2);
  expect(placeholders[0], "同源公式首帧应有占位").toBe(288);
  expect(placeholders[1], "模型交接首帧应有占位").toBe(352);
  // 占位取三语全宽度最低实高下限：18rem ≤ 298px、22rem ≤ 366px。
  await expect(page.locator("#md-ad-origin")).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator("#md-ad-handoff")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() => ({
      origin: document.getElementById("md-ad-origin")!.offsetHeight,
      handoff: document.getElementById("md-ad-handoff")!.offsetHeight,
    }));
    expect(heights.origin, `@ ${width} 同源公式挂载后不应收缩`).toBeGreaterThanOrEqual(
      placeholders[0],
    );
    expect(heights.handoff, `@ ${width} 模型交接挂载后不应收缩`).toBeGreaterThanOrEqual(
      placeholders[1],
    );
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线 DIY：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDiy(page, { theme, locale });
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

test("像素风天线 DIY：保留旧版页头与五列表格", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-diy");
  const table = page.getByRole("table", { name: "经典自制天线", exact: true });
  await expect(table).toBeVisible();
  await expect(table.getByRole("row")).toHaveCount(5);
  await expect(page.locator(".md-ad-page")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "在求解器中打开" })).toHaveCount(4);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("总长约 3λ/4，短臂 1λ/4");
  expect(mainText).toContain("反射器约 0.52λ");
});
