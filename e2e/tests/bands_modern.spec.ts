import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风频谱波段划分表（`/bands`，S9 频谱总账 SPECTRUM LEDGER）。
 *
 * 覆盖：页头派生计数（14 带 · 40 条业余划分 · 24 条卫星划分 · 24 条脚注）与 340px 十进制谱 /
 * 4 项读数 / 01 划分正册（7 带 40 条 + 24 条脚注随首次引用 + 合并备注 + 空备注）/
 * 02 空带 7 带 / 03 脚注索引 24 条 / 04 频率 ↔ 波段换算（4 选 1 + 判分 + 下一题）/
 * 溯源行对齐；脚注跳转与高亮；三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧版表格与卡片，只做冒烟。
 */

const BAND_NUMBERS = ["5", "6", "7", "8", "9", "10", "11"];
const BAND_NAMES = ["长波", "中波", "短波", "米波/超短波", "分米波", "厘米波", "毫米波"];
const ALLOC_COUNTS = ["1", "1", "11", "3", "4", "10", "10"];
const FOOTNOTE_CODES = [
  "5.64",
  "5.67A",
  "5.67B",
  "5.97",
  "CHN4",
  "5.133B",
  "5.141B",
  "5.152",
  "CHN7",
  "5.162A",
  "CHN8",
  "CHN42",
  "5.282",
  "5.332",
  "5.335A",
  "5.150",
  "CHN28",
  "5.149",
  "CHN12",
  "CHN18",
  "5.474D",
  "5.479",
  "5.560",
  "5.138",
];
const EMPTY_NUMBERS = ["-1", "0", "1", "2", "3", "4", "12"];
const QUIZ_BANDS: Record<string, string> = {
  "1.8": "160m",
  "3.6": "80m",
  "7.1": "40m",
  "10.1": "30m",
  "14.1": "20m",
  "18.1": "17m",
  "21.1": "15m",
  "24.9": "12m",
  "28.4": "10m",
  "50.1": "6m",
  "144.1": "2m",
  "432": "70cm",
};

const COPY = {
  zh: {
    title: "频谱波段划分表",
    kicker: "SPECTRUM / ITU BAND LEDGER",
    suffix: "SPECTRUM ALLOCATION",
    count: "14 带 · 40 条业余划分 · 24 条卫星划分 · 24 条脚注",
    subtitle: "均含上限，不含下限 · C = λf = 3×10⁸ m/s",
    scope:
      "只做频谱划分速查：按 ITU 带号列出波长、频率范围、业余业务与卫星业余业务划分及脚注；没有业余划分的带也照常列出。波段规划、常用频点、传播与电离层请分别查阅 /bandplan、/frequencies、/propagation。",
    rulerTitle: "十进制谱 / DECADE MAP",
    rulerMeta: "14 带 × 1 十进位",
    rulerAria:
      "14 个带号按十进位排列：7 带有业余业务划分，5 带有卫星业余业务划分；此图只表带号与十进位位置",
    rulerAmateur: "业余 7 带",
    rulerSat: "卫星 5 带",
    rulerHint: "业余划分全部落在带 5–11（30 kHz–300 GHz）",
    rulerMw: "微波 9–12",
    readoutLabels: ["波段", "业余业务频段", "可供卫星业余业务", "脚注"],
    readoutNotes: ["带号 -1–12", "7 带有划分", "5 带有卫星划分", "首次引用处展开"],
    registerTitle: "01 划分正册 / ALLOCATION REGISTER",
    registerMeta: "7 带 · 40 条划分 · 其中 24 条卫星划分",
    bandHeading: "带号",
    satelliteCounts: ["6 条卫星划分", "1 条卫星划分", "3 条卫星划分", "5 条卫星划分", "9 条卫星划分"],
    registerFoot:
      "划分按带号从小到大排列；脚注原文在该编号首次出现处展开，点后续引用的编号可跳回首次注释。",
    legendSat: "表示该频段也供卫星业余业务使用",
    usageStatus: "使用状态：",
    usageLabels: ["专用", "唯一主要", "主要", "次要"],
    usageCounts: ["5", "3", "10", "22"],
    occLabel: "带内位置",
    occNote: "对数刻度 · 中点",
    satMark: "卫星",
    noRemark: "无备注",
    sameAbove: "同上",
    inlineNotesLabel: "脚注原文",
    emptyTitle: "02 空带 / NO ALLOCATION",
    emptyMeta: "7 带",
    emptyIntro:
      "这 7 个带没有业余业务频段划分；带号、波长与频段字段照常列出，不以空白代替，属于微波的带仍标出徽标。",
    emptyHeaders: ["带号", "波段名称", "波长范围", "频段名称", "频段范围", "业余划分"],
    noAlloc: "无业余业务频段划分",
    fnTitle: "03 脚注索引 / NOTE INDEX",
    fnMeta: "24 条",
    fnIntro:
      "24 条脚注的完整原文已在上方首次引用处展开；下面列出编号、首次出现的带与划分、被引用次数，点编号可跳回原文。",
    fnWhereChn4: "首见 7 · 3.5-3.9MHz",
    fnCountChn4: "引用 7 处",
    fnAriaChn42: "查看脚注 CHN42，首见 8 · 144-146MHz，引用 2 处",
    drillTitle: "频率 ↔ 波段换算 / BAND DRILL",
    drillMeta: "4 选 1 · 12 个常用波段",
    drillIntro:
      "判断这个频率属于哪个波段。给一个参考频率，从 4 个波段里选出它所属的波段；作答即判分，下一题重新抽取。成绩只保留在本次会话，刷新清零。",
    drillLabel: "WHICH BAND?",
    drillQuestion: "这个频率属于哪个波段？",
    drillSub: "12 个常用波段 · 4 选 1",
    feedbackIdle: "作答后显示判读",
    scoreAria: "本次会话成绩",
    correctLabel: "正确",
    wrongLabel: "错误",
    next: "下一题",
    correct: "正确！",
    answerPrefix: "正确答案：",
    choice: "你的选择",
    answer: "正确答案",
    choiceRight: "你的选择 · 正确",
    provenanceSource: "《中华人民共和国无线电频率划分规定》",
    provenanceDate: "2026-10 核对",
  },
  en: {
    title: "Band Chart",
    kicker: "SPECTRUM / ITU BAND LEDGER",
    suffix: "SPECTRUM ALLOCATION",
    count: "14 bands · 40 amateur allocations · 24 satellite allocations · 24 footnotes",
    subtitle: "Upper limits included, lower limits excluded · C = λf = 3×10⁸ m/s",
    scope:
      "Quick reference for spectrum allocations only: lists wavelength, frequency range, amateur and amateur-satellite allocations and footnotes by ITU band number; bands without amateur allocations are still listed. For band plans, common frequencies, and propagation and the ionosphere, see /bandplan, /frequencies and /propagation respectively.",
    rulerTitle: "DECADE MAP",
    rulerMeta: "14 bands × 1 decade",
    rulerAria:
      "Decade chart: 14 in total; amateur allocations on 7 bands and amateur-satellite on 5; only band numbers and decade positions are shown.",
    rulerAmateur: "7 amateur bands",
    rulerSat: "5 satellite bands",
    rulerHint: "All amateur allocations fall within bands 5–11 (30 kHz–300 GHz)",
    rulerMw: "Microwave 9–12",
    readoutLabels: [
      "Band",
      "Amateur bands",
      "Also available to the amateur-satellite service",
      "Footnote",
    ],
    readoutNotes: [
      "Bands -1–12",
      "7 bands allocated",
      "5 bands with satellite allocations",
      "Shown at first reference",
    ],
    registerTitle: "01 ALLOCATION REGISTER",
    registerMeta: "7 bands · 40 allocations · including 24 satellite allocations",
    bandHeading: "Band",
    satelliteCounts: [
      "6 satellite allocations", "1 satellite allocation", "3 satellite allocations",
      "5 satellite allocations", "9 satellite allocations",
    ],
    registerFoot:
      "Allocations are ordered by band number; a footnote's full text opens at its first reference, and later reference codes jump back to that first note.",
    legendSat: "means the band is also used for the amateur-satellite service",
    usageStatus: "Usage status:",
    usageLabels: ["Exclusive", "Sole primary", "Primary", "Secondary"],
    usageCounts: ["5", "3", "10", "22"],
    occLabel: "In-band position",
    occNote: "Log scale · midpoint",
    satMark: "Satellite",
    noRemark: "No remark",
    sameAbove: "Same as above",
    inlineNotesLabel: "Footnote text",
    emptyTitle: "02 NO ALLOCATION",
    emptyMeta: "7 bands",
    emptyIntro:
      "These 7 bands have no amateur allocation; band number, wavelength and frequency fields are still listed rather than left blank, and microwave bands keep their badge.",
    emptyHeaders: [
      "Reference",
      "Band name",
      "Wavelength range",
      "Frequency band name",
      "Band range",
      "Amateur allocation",
    ],
    noAlloc: "No amateur allocation",
    fnTitle: "03 NOTE INDEX",
    fnMeta: "24 items",
    fnIntro:
      "The full text of all 24 footnotes is shown at its first reference above; this index lists each code, the band and allocation where it first appears, and how many times it is referenced. Select a code to jump back to the text.",
    fnWhereChn4: "First in 7 · 3.5-3.9MHz",
    fnCountChn4: "Referenced 7 times",
    fnAriaChn42: "View footnote CHN42, First in 8 · 144-146MHz, Referenced 2 times",
    drillTitle: "FREQUENCY ↔ BAND / BAND DRILL",
    drillMeta: "4 choices · 12 common bands",
    drillIntro:
      "Which band does this frequency belong to? Pick one of four bands for the reference frequency; answers are judged immediately and Next draws a new question. Scores stay in this session and reset on reload.",
    drillLabel: "WHICH BAND?",
    drillQuestion: "Which band does this frequency belong to?",
    drillSub: "12 common bands · 4 choices",
    feedbackIdle: "Pick an answer to see the result",
    scoreAria: "Session score",
    correctLabel: "Correct",
    wrongLabel: "Wrong",
    next: "Next",
    correct: "Correct!",
    answerPrefix: "Correct answer: ",
    choice: "Your choice",
    answer: "Correct answer",
    choiceRight: "Your pick · Correct",
    provenanceSource: "Regulations on the Radio Frequency Allocation of the PRC",
    provenanceDate: "checked 2026-10",
  },
  es: {
    title: "Tabla de bandas",
    kicker: "ESPECTRO / ITU BAND LEDGER",
    suffix: "ASIGNACIÓN DEL ESPECTRO",
    count:
      "14 bandas · 40 asignaciones amateur · 24 asignaciones de satélite · 24 notas al pie",
    subtitle:
      "Se incluye el límite superior y se excluye el inferior · C = λf = 3×10⁸ m/s",
    scope:
      "Consulta rápida solo de asignaciones del espectro: enumera longitud de onda, rango de frecuencias, asignaciones amateur y de aficionados por satélite y notas al pie por número de banda UIT; las bandas sin asignación amateur también se listan. Para planes de banda, frecuencias comunes y propagación e ionosfera, consulta /bandplan, /frequencies y /propagation, respectivamente.",
    rulerTitle: "MAPA DE DÉCADAS / DECADE MAP",
    rulerMeta: "14 bandas × 1 década",
    rulerAria:
      "Mapa de décadas: 14 en total; asignaciones amateur en 7 bandas y de aficionados por satélite en 5; solo se muestran los números de banda y su posición por décadas.",
    rulerAmateur: "7 bandas amateur",
    rulerSat: "5 bandas de satélite",
    rulerHint: "Todas las asignaciones amateur caen en las bandas 5–11 (30 kHz–300 GHz)",
    rulerMw: "Microondas 9–12",
    readoutLabels: [
      "Banda",
      "Bandas de aficionados",
      "También disponible para el servicio de aficionados por satélite",
      "Nota al pie",
    ],
    readoutNotes: [
      "Bandas -1–12",
      "7 bandas con asignación",
      "5 bandas con asignaciones de satélite",
      "Se muestran en la primera cita",
    ],
    registerTitle: "01 REGISTRO DE ASIGNACIONES / ALLOCATION REGISTER",
    registerMeta: "7 bandas · 40 asignaciones · incluidas 24 asignaciones de satélite",
    bandHeading: "Banda",
    satelliteCounts: [
      "6 asignaciones de satélite", "1 asignación de satélite", "3 asignaciones de satélite",
      "5 asignaciones de satélite", "9 asignaciones de satélite",
    ],
    registerFoot:
      "Las asignaciones se ordenan por número de banda; el texto completo de cada nota se abre en su primera referencia y los códigos posteriores vuelven a esa primera nota.",
    legendSat: "indica que la banda también se usa para el servicio de aficionados por satélite",
    usageStatus: "Estado de uso:",
    usageLabels: ["Exclusiva", "Primaria única", "Primaria", "Secundaria"],
    usageCounts: ["5", "3", "10", "22"],
    occLabel: "Posición en la banda",
    occNote: "Escala logarítmica · punto medio",
    satMark: "Satélite",
    noRemark: "Sin nota",
    sameAbove: "Igual que arriba",
    inlineNotesLabel: "Texto de la nota al pie",
    emptyTitle: "02 BANDAS VACÍAS / NO ALLOCATION",
    emptyMeta: "7 bandas",
    emptyIntro:
      "Estas 7 bandas no tienen asignación amateur; el número de banda, la longitud de onda y la frecuencia se siguen mostrando en lugar de quedar en blanco, y las bandas de microondas conservan su insignia.",
    emptyHeaders: [
      "Referencia",
      "Nombre de banda",
      "Rango de longitud de onda",
      "Nombre de la banda de frecuencia",
      "Rango de banda",
      "Asignación amateur",
    ],
    noAlloc: "Sin atribución de aficionados",
    fnTitle: "03 ÍNDICE DE NOTAS / NOTE INDEX",
    fnMeta: "24 entradas",
    fnIntro:
      "El texto completo de las 24 notas al pie aparece en su primera referencia arriba; este índice muestra cada código, la banda y la asignación donde aparece por primera vez y cuántas veces se cita. Seleccione un código para volver al texto.",
    fnWhereChn4: "Primera en 7 · 3.5-3.9MHz",
    fnCountChn4: "Citada 7 veces",
    fnAriaChn42: "Ver nota al pie CHN42, Primera en 8 · 144-146MHz, Citada 2 veces",
    drillTitle: "FRECUENCIA ↔ BANDA / BAND DRILL",
    drillMeta: "4 opciones · 12 bandas comunes",
    drillIntro:
      "¿A qué banda pertenece esta frecuencia? Elija una de cuatro bandas para la frecuencia de referencia; la respuesta se corrige al instante y Siguiente extrae otra pregunta. La puntuación solo dura esta sesión y se reinicia al recargar.",
    drillLabel: "¿QUÉ BANDA?",
    drillQuestion: "¿A qué banda pertenece esta frecuencia?",
    drillSub: "12 bandas comunes · 4 opciones",
    feedbackIdle: "Elija una respuesta para ver el resultado",
    scoreAria: "Puntuación de la sesión",
    correctLabel: "Correcta",
    wrongLabel: "Incorrecta",
    next: "Siguiente",
    correct: "¡Correcto!",
    answerPrefix: "Respuesta correcta: ",
    choice: "Tu elección",
    answer: "Respuesta correcta",
    choiceRight: "Tu elección · Correcta",
    provenanceSource: "Reglamento de atribución de frecuencias de la RPCh",
    provenanceDate: "verificado 2026-10",
  },
} as const;

type Locale = keyof typeof COPY;

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data: Record<string, string> = JSON.parse(
    readFileSync(join(__dirname, `../../data/knowledge-i18n/${locale}/bands.json`), "utf8"),
  );
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

const PANELS = [".md-bd-empty", ".md-bd-fnpanel", ".md-bd-drill"];

async function openBands(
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
  await page.goto("/bands");
  await expect(page.locator(".md-bd-page")).toBeVisible();
  await expect(page.locator(".md-bd-register")).toBeVisible();
  await expect(page.locator(".md-bd-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-bd-group-name h3").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 波段名译文`,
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

test("现代风频谱波段划分表：页头、十进制谱、读数与正册", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBands(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "index");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-bd-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-bd-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-bd-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);
  const scope = page.locator(".md-bd-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "BANDS"]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 十进制谱：340px、两行 14 格、7 带业余 / 5 带卫星、五个刻度、微波括号与图例。
  const ruler = page.locator(".md-bd-ruler");
  expect(Math.round((await ruler.boundingBox())!.width)).toBe(340);
  await expect(ruler.locator(".md-bd-ruler-head span")).toHaveText([
    COPY.zh.rulerTitle,
    COPY.zh.rulerMeta,
  ]);
  await expect(ruler.locator(".md-bd-ruler-row")).toHaveCount(2);
  const cells = ruler.locator(".md-bd-ruler-row[data-row='amateur'] .md-bd-ruler-cell");
  await expect(cells).toHaveCount(14);
  await expect(cells.locator("i")).toHaveText(["-1", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
  expect(
    await ruler
      .locator(".md-bd-ruler-row[data-row='amateur'] .md-bd-ruler-cell")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual(["0", "0", "0", "0", "0", "0", "1", "1", "1", "1", "1", "1", "1", "0"]);
  expect(
    await ruler
      .locator(".md-bd-ruler-row[data-row='sat'] .md-bd-ruler-cell")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-on"))),
  ).toEqual(["0", "0", "0", "0", "0", "0", "0", "0", "1", "1", "1", "1", "1", "0"]);
  await expect(ruler.locator(".md-bd-ruler-rows")).toHaveAttribute("role", "img");
  await expect(ruler.locator(".md-bd-ruler-rows")).toHaveAttribute("aria-label", COPY.zh.rulerAria);
  await expect(ruler.locator(".md-bd-ruler-tick")).toHaveText([
    "0.03 Hz",
    "1 kHz",
    "1 MHz",
    "1 GHz",
    "3 THz",
  ]);
  await expect(ruler.locator(".md-bd-ruler-mw span")).toHaveText(COPY.zh.rulerMw);
  await expect(ruler.locator(".md-bd-ruler-legend > span")).toHaveText([
    COPY.zh.rulerAmateur,
    COPY.zh.rulerSat,
    COPY.zh.rulerHint,
  ]);

  // 4 项读数。
  await expect(page.locator(".md-readout-band b:first-child")).toHaveText(["14", "40", "24", "24"]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...COPY.zh.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...COPY.zh.readoutNotes]);

  // 01 划分正册：7 带 40 条 + 图例 + 组头 + 脚注。
  const register = page.locator(".md-bd-register");
  const registerTitle = register.locator(".md-panel-head-title");
  await expect(registerTitle).toHaveText(COPY.zh.registerTitle);
  await expect(registerTitle).toHaveJSProperty("tagName", "H2");
  await expect(register.locator(".md-panel-head-meta")).toHaveText(COPY.zh.registerMeta);
  await expect(register.locator(".md-bd-legend-sat")).toContainText(COPY.zh.legendSat);
  await expect(register.locator(".md-bd-legend-usage > i")).toHaveText(COPY.zh.usageStatus);
  await expect(register.locator(".md-bd-legend-item .md-bd-usage")).toHaveText([
    ...COPY.zh.usageLabels,
  ]);
  await expect(register.locator(".md-bd-legend-item b")).toHaveText([...COPY.zh.usageCounts]);
  await expect(register.locator(".md-bd-group")).toHaveCount(7);
  await expect(register.locator(".md-bd-group-no")).toHaveText([...BAND_NUMBERS]);
  await expect(register.locator(".md-bd-group-name h3")).toHaveText([...BAND_NAMES]);
  await expect(register.locator(".md-bd-group-count b")).toHaveText([...ALLOC_COUNTS]);
  await expect(register.locator(".md-bd-group-count i")).toHaveText([...COPY.zh.satelliteCounts]);
  expect(
    await register
      .locator(".md-bd-group-en")
      .evaluateAll((els) => els.filter((el) => (el.textContent ?? "").includes("微波")).length),
  ).toBe(3);
  await expect(register.locator(".md-bd-occ")).toHaveCount(7);
  await expect(register.locator(".md-bd-occ-label")).toHaveText(Array(7).fill(COPY.zh.occLabel));
  await expect(register.locator(".md-bd-occ-note")).toHaveText(Array(7).fill(COPY.zh.occNote));
  const ticks = register.locator(".md-bd-occ-tick");
  await expect(ticks).toHaveCount(40);
  expect(await ticks.first().evaluate((el) => (el as HTMLElement).style.left)).toBe("65.88%");

  const rows = register.locator(".md-bd-alloc");
  await expect(rows).toHaveCount(40);
  const usageCounts = await rows.evaluateAll((els) => {
    const counts: Record<string, number> = {};
    for (const el of els) {
      const key = el.getAttribute("data-usage") ?? "";
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  });
  expect(usageCounts).toEqual({ exclusive: 5, primary: 10, secondary: 22, sole: 3 });
  await expect(register.locator(".md-bd-sat")).toHaveCount(24);
  await expect(register.locator(".md-bd-sat").first()).toContainText(COPY.zh.satMark);
  await expect(register.locator(".md-bd-note")).toHaveCount(24);
  await expect(register.locator(".md-bd-notes").first()).toHaveAttribute(
    "aria-label",
    COPY.zh.inlineNotesLabel,
  );
  await expect(register.locator(".md-bd-alloc[data-merged='1']")).toHaveCount(1);
  const merged = register.locator(".md-bd-alloc[data-merged='1']");
  await expect(merged.locator(".md-bd-same")).toHaveText(COPY.zh.sameAbove);
  await expect(merged.locator(".md-bd-ref")).toHaveText("CHN42");
  await expect(register.locator(".md-bd-remark-none")).toHaveCount(4);
  await expect(register.locator(".md-bd-remark-none").first()).toHaveAttribute(
    "aria-label",
    COPY.zh.noRemark,
  );
  await expect(register.locator(".md-bd-ref")).toHaveCount(48);
  await expect(register.locator(".md-panel-foot")).toHaveText(COPY.zh.registerFoot);
  await expect(register.locator("#md-bd-note-CHN42")).toHaveCount(1);
  await expect(register.locator("#md-bd-note-CHN42 .md-bd-note-code")).toHaveText("CHN42");

  // 02 空带、03 脚注索引与 04 换算台（首屏以下，滚动后出现）。
  await revealAll(page);
  const empty = page.locator(".md-bd-empty");
  await expect(empty.locator(".md-panel-head-title")).toHaveText(COPY.zh.emptyTitle);
  await expect(empty.locator(".md-panel-head-meta")).toHaveText(COPY.zh.emptyMeta);
  await expect(empty.locator(".md-bd-section-intro")).toHaveText(COPY.zh.emptyIntro);
  await expect(empty.locator(".md-bd-ehead [role='columnheader']")).toHaveText([
    ...COPY.zh.emptyHeaders,
  ]);
  await expect(empty.locator(".md-bd-erow")).toHaveCount(7);
  await expect(empty.locator(".md-bd-eno")).toHaveText([...EMPTY_NUMBERS]);
  await expect(empty.locator(".md-bd-mw")).toHaveCount(1);
  await expect(empty.locator(".md-bd-mw")).toHaveText("微波");
  await expect(empty.locator(".md-bd-ealloc")).toHaveText(
    Array(7).fill(`— ${COPY.zh.noAlloc}`),
  );

  const fnPanel = page.locator(".md-bd-fnpanel");
  await expect(fnPanel.locator(".md-panel-head-title")).toHaveText(COPY.zh.fnTitle);
  await expect(fnPanel.locator(".md-panel-head-meta")).toHaveText(COPY.zh.fnMeta);
  await expect(fnPanel.locator(".md-bd-section-intro")).toHaveText(COPY.zh.fnIntro);
  await expect(fnPanel.locator(".md-bd-fnrow")).toHaveCount(24);
  await expect(fnPanel.locator(".md-bd-fncode")).toHaveText([...FOOTNOTE_CODES]);
  const chn4 = fnPanel
    .locator(".md-bd-fnrow")
    .filter({ has: page.locator(".md-bd-fncode", { hasText: /^CHN4$/ }) })
    .first();
  await expect(chn4.locator(".md-bd-fnwhere")).toHaveText(COPY.zh.fnWhereChn4);
  await expect(chn4.locator(".md-bd-fncount")).toHaveText(COPY.zh.fnCountChn4);
  const chn42 = fnPanel
    .locator(".md-bd-fnrow")
    .filter({ has: page.locator(".md-bd-fncode", { hasText: /^CHN42$/ }) })
    .first();
  await expect(chn42).toHaveAttribute("aria-label", COPY.zh.fnAriaChn42);

  const drill = page.locator(".md-bd-drill");
  await expect(drill.locator(".md-panel-head-title")).toHaveText(COPY.zh.drillTitle);
  await expect(drill.locator(".md-panel-head-meta")).toHaveText(COPY.zh.drillMeta);
  await expect(drill.locator(".md-bd-section-intro")).toHaveText(COPY.zh.drillIntro);
  await expect(drill.locator(".md-bd-q-label")).toHaveText(COPY.zh.drillLabel);
  await expect(drill.locator(".md-bd-q-text")).toHaveText(COPY.zh.drillQuestion);
  await expect(drill.locator(".md-bd-q-sub")).toHaveText(COPY.zh.drillSub);
  await expect(drill.locator(".md-bd-q-read i")).toHaveText("MHz");
  await expect(drill.locator(".md-bd-option")).toHaveCount(4);
  await expect(drill.locator(".md-bd-options")).toHaveAttribute("aria-label", "选择波段");
  await expect(drill.getByRole("status")).toHaveText(COPY.zh.feedbackIdle);
  const scores = drill.getByRole("group", { name: COPY.zh.scoreAria });
  await expect(scores.locator(".md-judge-score")).toContainText([
    COPY.zh.correctLabel,
    COPY.zh.wrongLabel,
  ]);
  await expect(scores.locator("b")).toHaveText(["0", "0"]);
  await expect(drill.locator(".md-bd-drill-foot .md-btn")).toHaveText(COPY.zh.next);

  // 溯源行：来源与日期，左边缘与版心对齐、图标与文字垂直居中。
  const provenance = page.locator(".md-provenance");
  await expect(provenance.locator(".md-provenance-source")).toHaveText(COPY.zh.provenanceSource);
  await expect(provenance.locator(".md-provenance-date")).toHaveText(COPY.zh.provenanceDate);
  await expect(provenance).toHaveCSS("padding-left", "0px");
  await expect(provenance).toHaveCSS("align-items", "center");

  // 设计板专用面板与说明不进产品页；大纲层级：h1 → 4 个 h2 → 7 个 h3。
  const pageText = await page.locator(".md-bd-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "逐字照录",
    "原文顺序",
    "取自 core",
    "crates/core",
    "BAND_PLANS",
    "路由外壳",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-bd-page a")).toHaveCount(0);
  await expect(page.locator(".md-bd-page h1")).toHaveCount(1);
  await expect(page.locator(".md-bd-page h2")).toHaveCount(4);
  await expect(page.locator(".md-bd-page h3")).toHaveCount(7);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风频谱波段划分表：${locale} 微波括号与文字边界`, async ({ page }) => {
    await openBands(page, { locale });
    await revealAll(page);
    await expect(page.locator(".md-bd-fnrow")).toHaveCount(24);
    await expect(page.locator(".md-bd-alloc > .md-bd-usage")).toHaveCount(40);
    for (const width of [320, 360, 390, 479, 480, 719, 720, 899, 900, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const result = await page.evaluate(() => {
        // 全页 scrollWidth 看不到网格内互相遮挡的文字，也看不到面板裁掉的内容。
        const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
        const ruler = q(".md-bd-ruler-mw span").getBoundingClientRect();
        const cells = Array.from(document.querySelectorAll(".md-bd-ruler-cell i"));
        const cell = (n: string) => cells.find((el) => el.textContent === n)!.parentElement!.getBoundingClientRect();
        const text = (el: Element) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        };
        const collisions: string[] = [];
        for (const row of document.querySelectorAll(".md-bd-fnrow")) {
          const code = text(row.querySelector(".md-bd-fncode")!);
          const count = text(row.querySelector(".md-bd-fncount")!);
          const box = row.getBoundingClientRect();
          if (
            !code.width || !count.width || code.left < box.left || count.right > box.right ||
            (count.left < code.right && count.top < code.bottom && count.bottom > code.top)
          ) collisions.push(row.textContent!);
        }
        const clipped: string[] = [];
        for (const badge of document.querySelectorAll(".md-bd-alloc > .md-bd-usage")) {
          const row = badge.parentElement!;
          const box = row.getBoundingClientRect();
          const label = text(badge);
          const tag = badge.getBoundingClientRect();
          const remark = row.querySelector(".md-bd-remark")!.getBoundingClientRect();
          if (
            !label.width || tag.right > box.right + 0.5 || label.right > tag.right + 0.5 ||
            (remark.top < tag.bottom && remark.left < tag.right)
          ) clipped.push(row.querySelector(".md-bd-range b")!.textContent!);
        }
        return {
          left: Math.abs(ruler.left - cell("9").left),
          right: Math.abs(ruler.right - cell("12").right),
          collisions,
          clipped,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect.soft(result.collisions, `${tag} 脚注编号与次数`).toEqual([]);
      expect.soft(result.clipped, `${tag} 划分状态与备注`).toEqual([]);
      expect.soft(result.left, `${tag} 微波从带 9 开始`).toBeLessThan(1);
      expect.soft(result.right, `${tag} 微波到带 12 结束`).toBeLessThan(1);
      if (test.info().errors.length) break;
    }
  });
}

test("现代风频谱波段划分表：再次激活同一脚注从最后一次计时", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openBands(page);
  await revealAll(page);
  const ref = page.locator(".md-bd-ref").filter({ hasText: /^CHN42$/ });
  await expect(ref).toHaveCount(2);
  const note = page.locator("#md-bd-note-CHN42");
  await ref.first().press("Enter");
  await expect(note).toHaveAttribute("data-hit", "1");
  // 真实浏览器的定时器句柄能装进 WASM i32。记录清除瞬间，不靠轮询恰好采到高亮。
  const elapsed = await ref.last().evaluate(async (button: HTMLElement) => {
    const target = document.getElementById("md-bd-note-CHN42")!;
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (target.dataset.hit !== "1") throw new Error("首次高亮已提前消失");
    return new Promise<number>((resolve, reject) => {
      const observer = new MutationObserver(() => {
        if (target.dataset.hit !== "0") return;
        observer.disconnect();
        clearTimeout(limit);
        resolve(performance.now() - start);
      });
      const limit = setTimeout(() => {
        observer.disconnect();
        reject(new Error("重复激活后高亮没有清除"));
      }, 4000);
      observer.observe(target, { attributes: true, attributeFilter: ["data-hit"] });
      const start = performance.now();
      button.click();
    });
  });
  expect(elapsed, "第二次激活后应重新高亮 1.6s").toBeGreaterThanOrEqual(1550);
  await expect(note).toBeFocused();
});

test("现代风频谱波段划分表：脚注跳转与换算判分", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openBands(page);
  await revealAll(page);

  // 点索引行 CHN42：跳到首次引用块并高亮，1.6s 后复位。
  const note = page.locator("#md-bd-note-CHN42");
  const row = page
    .locator(".md-bd-fnrow")
    .filter({ has: page.locator(".md-bd-fncode", { hasText: /^CHN42$/ }) })
    .first();
  await row.press("Enter");
  await expect(note).toBeFocused();
  await expect(note).toHaveAttribute("data-hit", "1");
  await expect(row).toHaveAttribute("data-hit", "1");
  await expect(note).toBeInViewport();
  await expect(note).toHaveAttribute("data-hit", "0", { timeout: 4000 });

  // 换算：答错 → 反馈正确答案、错计数 +1；下一题清状态保留计数；再答对。
  const drill = page.locator(".md-bd-drill");
  const freq = (await drill.locator(".md-bd-q-read b").innerText()).trim();
  const answer = QUIZ_BANDS[freq];
  expect(answer, `未知频率 ${freq}`).toBeDefined();
  const optionButtons = drill.locator(".md-bd-option");
  const optionTexts = await drill.locator(".md-bd-option .md-bd-opt-band").allInnerTexts();
  const wrongIndex = optionTexts.findIndex((text) => text !== answer);
  expect(wrongIndex).toBeGreaterThanOrEqual(0);
  await optionButtons.nth(wrongIndex).press("Enter");
  await expect(drill.locator(".md-bd-feedback")).toHaveText(`${COPY.zh.answerPrefix}${answer}`);
  await expect(drill.locator(".md-bd-option[data-state='wrong']")).toHaveCount(1);
  await expect(drill.locator(".md-bd-option[data-state='right']")).toHaveCount(1);
  await expect(drill.locator(".md-bd-option[data-state='muted']")).toHaveCount(2);
  await expect(drill.locator(".md-bd-option[data-state='wrong'] .md-bd-opt-flag")).toHaveText(
    COPY.zh.choice,
  );
  await expect(drill.locator(".md-bd-option[data-state='right'] .md-bd-opt-flag")).toHaveText(
    COPY.zh.answer,
  );
  await expect(optionButtons.nth(wrongIndex)).toHaveAttribute("aria-pressed", "true");
  await expect(optionButtons.nth(wrongIndex)).toBeDisabled();
  await expect(drill.locator(".md-judge-score b")).toHaveText(["0", "1"]);
  await expect(drill.locator(".md-bd-drill-foot .md-btn")).toHaveClass(/md-btn-accent/);

  const next = drill.getByRole("button", { name: COPY.zh.next });
  await expect(next).toBeFocused();
  await page.keyboard.press("Enter");
  const prompt = drill.locator(".md-bd-question");
  await expect(prompt).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(optionButtons.first()).toBeFocused();
  await expect(drill.locator(".md-bd-feedback")).toHaveText(COPY.zh.feedbackIdle);
  await expect(drill.locator(".md-bd-option[data-state='']")).toHaveCount(4);
  await expect(drill.locator(".md-bd-option:enabled")).toHaveCount(4);
  await expect(drill.locator(".md-judge-score b")).toHaveText(["0", "1"]);
  await expect(drill.locator(".md-bd-drill-foot .md-btn")).toHaveClass(/md-btn-line/);
  const nextFreq = (await drill.locator(".md-bd-q-read b").innerText()).trim();
  expect(nextFreq).not.toBe(freq);
  await expect(prompt).toHaveAccessibleName(`${COPY.zh.drillQuestion} ${nextFreq} MHz`);
  const nextAnswer = QUIZ_BANDS[nextFreq];
  expect(nextAnswer, `未知频率 ${nextFreq}`).toBeDefined();
  const nextTexts = await drill.locator(".md-bd-option .md-bd-opt-band").allInnerTexts();
  expect(new Set(nextTexts).size).toBe(4);
  const rightIndex = nextTexts.findIndex((text) => text === nextAnswer);
  expect(rightIndex).toBeGreaterThanOrEqual(0);
  await drill.locator(".md-bd-option").nth(rightIndex).click();
  await expect(drill.locator(".md-bd-feedback")).toHaveText(COPY.zh.correct);
  await expect(drill.locator(".md-bd-option[data-state='right']")).toHaveCount(1);
  await expect(drill.locator(".md-bd-option[data-state='muted']")).toHaveCount(3);
  await expect(drill.locator(".md-bd-option[data-state='right'] .md-bd-opt-flag")).toHaveText(
    COPY.zh.choiceRight,
  );
  await expect(drill.locator(".md-judge-score b")).toHaveText(["1", "1"]);
  await expect(next).toBeFocused();
  await next.press("Enter");
  await expect(prompt).toBeFocused();
  const skipped = await prompt.locator("b").innerText();
  await next.press("Enter");
  await expect(prompt).toBeFocused();
  expect(await prompt.locator("b").innerText()).not.toBe(skipped);
  await expect(drill.locator(".md-judge-score b")).toHaveText(["1", "1"]);
  await expect(drill.locator(".md-bd-option:enabled")).toHaveCount(4);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风频谱波段划分表：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openBands(page, { locale });
    const copy = COPY[locale];
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-bd-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-bd-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-bd-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-bd-ruler-head span")).toHaveText([
      copy.rulerTitle,
      copy.rulerMeta,
    ]);
    await expect(page.locator(".md-bd-ruler-rows")).toHaveAttribute("aria-label", copy.rulerAria);
    await expect(page.locator(".md-bd-ruler-legend > span")).toHaveText([
      copy.rulerAmateur,
      copy.rulerSat,
      copy.rulerHint,
    ]);
    await expect(page.locator(".md-bd-ruler-mw span")).toHaveText(copy.rulerMw);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutNotes]);
    await expect(page.locator(".md-bd-register .md-panel-head-title")).toHaveText(copy.registerTitle);
    await expect(page.locator(".md-bd-register .md-panel-head-meta")).toHaveText(copy.registerMeta);
    await expect(page.locator(".md-bd-legend-sat")).toContainText(copy.legendSat);
    await expect(page.locator(".md-bd-legend-usage > i")).toHaveText(copy.usageStatus);
    await expect(page.locator(".md-bd-legend-item .md-bd-usage")).toHaveText([...copy.usageLabels]);
    await expect(page.locator(".md-bd-legend-item b")).toHaveText([...copy.usageCounts]);
    await expect(page.locator(".md-bd-group-name h3")).toHaveText(BAND_NAMES.map(tr));
    for (const [i, number] of BAND_NUMBERS.entries()) {
      const name = `${copy.bandHeading} ${number} · ${tr(BAND_NAMES[i])}`;
      await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
      await expect(page.locator(".md-bd-group").nth(i)).toHaveAccessibleName(name);
    }
    await expect(page.locator(".md-bd-group-count b")).toHaveText([...ALLOC_COUNTS]);
    await expect(page.locator(".md-bd-group-count i")).toHaveText([...copy.satelliteCounts]);
    await expect(page.locator(".md-bd-alloc")).toHaveCount(40);
    // 160m 备注与 10.1MHz 的 WARC 备注走知识库词典。
    const row160 = page.locator(".md-bd-alloc").filter({ hasText: "1800-2000kHz" }).first();
    await expect(row160.locator(".md-bd-remark")).toContainText(tr("160米业余波段"));
    const rowWarc = page.locator(".md-bd-alloc").filter({ hasText: "10.1-10.15MHz" }).first();
    await expect(rowWarc.locator(".md-bd-remark")).toContainText(tr("WARC频段；不能用于通话"));
    // 合并行的多条备注分隔符按语言输出（zh「、」/ en、es ", "），不写死中文顿号。
    const merged = page.locator(".md-bd-alloc[data-merged='1']");
    await expect(merged).toHaveCount(1);
    expect(
      await merged.locator(".md-bd-sep").textContent(),
      `${locale} 备注分隔符`,
    ).toBe(locale === "zh" ? "、" : ", ");

    await revealAll(page);
    await expect(page.locator(".md-bd-empty .md-panel-head-title")).toHaveText(copy.emptyTitle);
    await expect(page.locator(".md-bd-empty .md-panel-head-meta")).toHaveText(copy.emptyMeta);
    await expect(page.locator(".md-bd-empty .md-bd-section-intro")).toHaveText(copy.emptyIntro);
    await expect(page.locator(".md-bd-ehead [role='columnheader']")).toHaveText([
      ...copy.emptyHeaders,
    ]);
    await expect(page.locator(".md-bd-ealloc")).toHaveText(
      Array(7).fill(`— ${copy.noAlloc}`),
    );
    await expect(page.locator(".md-bd-fnpanel .md-panel-head-title")).toHaveText(copy.fnTitle);
    await expect(page.locator(".md-bd-fnpanel .md-panel-head-meta")).toHaveText(copy.fnMeta);
    await expect(page.locator(".md-bd-fnpanel .md-bd-section-intro")).toHaveText(copy.fnIntro);
    await expect(page.locator(".md-bd-fncode")).toHaveText([...FOOTNOTE_CODES]);
    const chn42 = page
      .locator(".md-bd-fnrow")
      .filter({ has: page.locator(".md-bd-fncode", { hasText: /^CHN42$/ }) })
      .first();
    await expect(chn42).toHaveAttribute("aria-label", copy.fnAriaChn42);
    const chn4 = page
      .locator(".md-bd-fnrow")
      .filter({ has: page.locator(".md-bd-fncode", { hasText: /^CHN4$/ }) })
      .first();
    await expect(chn4.locator(".md-bd-fnwhere")).toHaveText(copy.fnWhereChn4);
    await expect(chn4.locator(".md-bd-fncount")).toHaveText(copy.fnCountChn4);
    await expect(page.locator(".md-bd-drill .md-panel-head-title")).toHaveText(copy.drillTitle);
    await expect(page.locator(".md-bd-drill .md-panel-head-meta")).toHaveText(copy.drillMeta);
    await expect(page.locator(".md-bd-q-label")).toHaveText(copy.drillLabel);
    await expect(page.locator(".md-bd-q-text")).toHaveText(copy.drillQuestion);
    await expect(page.locator(".md-bd-q-sub")).toHaveText(copy.drillSub);
    await expect(page.locator(".md-bd-feedback")).toHaveText(copy.feedbackIdle);
    await expect(page.locator(".md-bd-drill-foot .md-btn")).toHaveText(copy.next);
    await expect(page.locator(".md-provenance-source")).toHaveText(copy.provenanceSource);
    await expect(page.locator(".md-provenance-date")).toHaveText(copy.provenanceDate);

    await expect(page.locator(".md-bd-page")).not.toContainText("{}");
    await expect(page.locator(".md-bd-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      await expect
        .poll(() => page.locator(".md-bd-note p").first().evaluate((el) => el.textContent || ""), {
          message: `${locale} 脚注译文`,
        })
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-bd-page").allInnerTexts()) {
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
        const ticks = Array.from(document.querySelectorAll(".md-bd-ruler-tick"));
        const labelEls = Array.from(
          document.querySelectorAll(
            ".md-bd-scope, .md-bd-ruler-head span:first-child, .md-readout-band-label, .md-readout-band i, .md-bd-legend, .md-bd-usage, .md-bd-group-en, .md-bd-facts i, .md-bd-group-count span, .md-bd-occ-label, .md-bd-remark, .md-bd-note p, .md-bd-section-intro, .md-bd-fnwhere, .md-bd-fncount, .md-bd-mw, .md-bd-ealloc, .md-bd-feedback, .md-bd-drill .md-judge-score, .md-bd-opt-letter, .md-bd-opt-flag",
          ),
        );
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headSideWidth: q(".md-bd-head-side").getBoundingClientRect().width,
          rulerWidth: q(".md-bd-ruler").getBoundingClientRect().width,
          readoutCols: cols(".md-readout-band"),
          readoutSize: cs(".md-readout-band b").fontSize,
          registerCols: cols(".md-bd-group-head"),
          allocCols: cols(".md-bd-alloc"),
          factsPadding: cs(".md-bd-facts").paddingLeft,
          occPadding: cs(".md-bd-occ").paddingLeft,
          occNote: cs(".md-bd-occ-note").display,
          rulerHint: cs(".md-bd-ruler-hint").display,
          rulerLegendDisplay: cs(".md-bd-ruler-legend").display,
          rulerLegendCols: cols(".md-bd-ruler-legend"),
          rulerLegendWidth: Math.round(q(".md-bd-ruler-legend").getBoundingClientRect().width),
          rulerLegendSpan: (() => {
            const spans = [...document.querySelectorAll(".md-bd-ruler-legend > span")]
              .filter((el) => getComputedStyle(el).display !== "none")
              .map((el) => el.getBoundingClientRect());
            return Math.round(
              Math.max(...spans.map((r) => r.right)) - Math.min(...spans.map((r) => r.left)),
            );
          })(),
          tick2: ticks[1] ? getComputedStyle(ticks[1]).display : "none",
          emptyHead: cs(".md-bd-ehead").display,
          emptyCols: cols(".md-bd-erow"),
          optionsCols: cols(".md-bd-options"),
          labelMin: Math.min(...labelEls.map((el) => parseFloat(getComputedStyle(el).fontSize))),
          heights: [".md-bd-empty", ".md-bd-fnpanel", ".md-bd-drill", ".md-provenance"].map(
            (sel) => q(sel).getBoundingClientRect().height,
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
        expect(layout.rulerWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeGreaterThan(width * 0.5);
        expect(layout.rulerWidth, tag).toBeGreaterThan(width * 0.5);
      }
      expect(layout.readoutCols, tag).toBe(width >= 720 ? 4 : 2);
      expect(layout.readoutSize, tag).toBe(width >= 720 ? "28px" : width < 480 ? "22px" : "24px");
      expect(layout.registerCols, tag).toBe(2);
      expect(layout.allocCols, tag).toBe(width >= 900 ? 3 : 2);
      expect(layout.factsPadding, tag).toBe(width >= 900 ? "48px" : "0px");
      expect(layout.occPadding, tag).toBe(width >= 900 ? "48px" : "0px");
      expect(layout.occNote, tag).toBe(width >= 720 ? "block" : "none");
      expect(layout.rulerHint, tag).toBe(width >= 720 ? "flex" : "none");
      if (width < 1024) {
        expect(layout.rulerLegendDisplay, `${tag} 十进制谱图例网格`).toBe("grid");
        expect(layout.rulerLegendCols, `${tag} 十进制谱图例两列`).toBe(2);
        expect(layout.rulerLegendSpan, `${tag} 十进制谱图例铺满卡片`).toBeGreaterThanOrEqual(
          layout.rulerLegendWidth - 1,
        );
      } else {
        expect(layout.rulerLegendDisplay, tag).toBe("flex");
      }
      expect(layout.emptyHead, tag).toBe(width >= 720 ? "grid" : "none");
      expect(layout.emptyCols, tag).toBe(width >= 720 ? 6 : 2);
      expect(layout.optionsCols, tag).toBe(width >= 480 ? 2 : 1);
      expect(layout.tick2, tag).toBe(width >= 480 ? "block" : "none");
      for (const h of layout.heights) expect(h, `${tag} 块高度`).toBeGreaterThan(0);
      if (locale === "zh") {
        expect(layout.labelMin, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风频谱波段划分表：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openBands(page, { theme, locale });
    await revealAll(page);
    // 将一处命中态固定到扫描结束，避免慢机器上 1.6s 到期，其他脚注仍覆盖静置态。
    const hit = page.locator("#md-bd-note-CHN42");
    await hit.evaluate((el) => el.setAttribute("data-hit", "1"));
    await expect(hit.locator("p")).toHaveCSS("color", await tokenColor(page, "--md-fg"));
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

test("像素风频谱波段划分表：保留旧版表格与卡片", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/bands");
  await expect(page.getByRole("heading", { name: COPY.zh.title })).toBeVisible();
  await expect(page.locator(".md-bd-page")).toHaveCount(0);
  await expect(page.locator("main table")).toHaveCount(1);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("135.7-137.8kHz");
  expect(mainText).toContain("专用");
});
