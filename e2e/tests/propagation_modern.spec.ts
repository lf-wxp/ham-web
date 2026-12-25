import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风传播与电离层（`/propagation`，S9 电离层剖面台 IONOSPHERE DECK）。
 *
 * 覆盖：页头派生计数（共 4 层 · 4 种传播方式 · 10 概念 · 4 要点 · 22 条）与 340px 剖面仪
 * （F2 → D 四层、条带高度示意、E 层昼夜 `—`）/ 01 电离层剖面（F2 → D 四层，层色与
 * 昼夜 / 作用旗标）/ 02 传播方式（2×2 路径卡 + 形态示意 + 频段 / 距离旗标）/
 * 03 关键概念（两列 10 条）/ 04 低频段（160 / 80 读数 + 四条要点）/ 三语 × 多档宽度
 * 版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版四张列表卡，只做冒烟。
 */

type Layer = {
  key: string;
  en: string;
  name: string;
  range: string;
  desc: string;
  state: string;
  role: string;
  note: string;
  tone: string;
};

const LAYERS_TOP_DOWN: Layer[] = [
  {
    key: "F2",
    en: "F2 LAYER",
    name: "F2 层",
    range: "约 200–400 km",
    desc: "HF 远距离通信的主要反射层，昼夜都存在。",
    state: "昼夜",
    role: "主力反射",
    note: "HF 远距离",
    tone: "accent",
  },
  {
    key: "F1",
    en: "F1 LAYER",
    name: "F1 层",
    range: "约 150–200 km",
    desc: "仅白天存在，夜间与 F2 层合并。",
    state: "仅白天",
    role: "夜间合并",
    note: "并入 F2",
    tone: "gold",
  },
  {
    key: "E",
    en: "E LAYER",
    name: "E 层",
    range: "约 90–150 km",
    desc: "约 90–150 km（峰值约 110 km），可反射较低频 HF；偶发 Es 层能反射 VHF 信号。",
    state: "—",
    role: "反射低 HF",
    note: "Es → VHF",
    tone: "blue",
  },
  {
    key: "D",
    en: "D LAYER",
    name: "D 层",
    range: "约 60–90 km",
    desc: "仅白天存在，强烈吸收中波与短波低频段信号，日落消失。",
    state: "仅白天",
    role: "吸收",
    note: "中波 · 短波低段",
    tone: "red",
  },
];

const MODES = [
  {
    no: "P1",
    key: "ground",
    en: "GROUND WAVE",
    name: "地波（表面波）",
    desc: "沿地表传播，用于 LF/MF 及近距离通信。",
    band: "LF / MF",
    reach: "近距",
    scan: "沿地表",
    tone: "green",
  },
  {
    no: "P2",
    key: "sky",
    en: "SKY WAVE",
    name: "天波",
    desc: "经电离层反射，是 HF 远距离通信的主要方式。",
    band: "HF",
    reach: "远距",
    scan: "电离层反射",
    tone: "blue",
  },
  {
    no: "P3",
    key: "space",
    en: "SPACE WAVE",
    name: "空间波（直射 + 地面反射）",
    desc: "视距传播，用于 VHF/UHF 及以上频段。",
    band: "VHF / UHF",
    reach: "视距",
    scan: "直射 + 地面反射",
    tone: "gold",
  },
  {
    no: "P4",
    key: "scatter",
    en: "SCATTER",
    name: "散射传播",
    desc: "对流层/电离层散射、流星余迹等特殊方式。",
    band: "特殊",
    reach: "散射",
    scan: "流星余迹",
    tone: "violet",
  },
] as const;

const CONCEPTS = [
  {
    no: "01",
    cat: "太阳",
    key: "黑子多 → 高波段改善",
    term: "太阳黑子数 SSN",
    desc: "反映太阳活动，黑子多时 HF 高波段传播条件改善。",
    tone: "gold",
  },
  {
    no: "02",
    cat: "频率",
    key: "两点间 · 最高",
    term: "MUF 最高可用频率",
    desc: "某时刻两点间能被电离层反射的最高频率。",
    tone: "blue",
  },
  {
    no: "03",
    cat: "频率",
    key: "D 层吸收 + 噪声",
    term: "LUF 最低可用频率",
    desc: "受 D 层吸收与噪声限制、仍能保证接收质量的最低频率。",
    tone: "blue",
  },
  {
    no: "04",
    cat: "路径",
    key: "地波尽 · 天波未落",
    term: "静区（跳越区）",
    desc: "地波已衰减殆尽、天波第一跳尚未落地的环形区域。",
    tone: "green",
  },
  {
    no: "05",
    cat: "频率",
    key: "MUF = foF2 × sec(i)",
    term: "临界频率 foF2",
    desc: "垂直入射时能被 F2 层反射的最高频率；MUF = foF2 × sec(i)，是全部传播计算的基准量。",
    tone: "blue",
  },
  {
    no: "06",
    cat: "路径",
    key: "F2 4000 km · E 2000 km",
    term: "跳距",
    desc: "天波第一跳落地处与发射点之间的地面距离；F2 层单跳最远约 4000 km，E 层约 2000 km。",
    tone: "green",
  },
  {
    no: "07",
    cat: "路径",
    key: "多径干涉",
    term: "衰落",
    desc: "信号因多径干涉等因素出现的强弱起伏。",
    tone: "green",
  },
  {
    no: "08",
    cat: "扰动",
    key: "跨极 · 数小时–数天",
    term: "极冠吸收 PCA",
    desc: "太阳质子事件后高纬极区电离层强烈吸收，跨极 HF 路径数小时至数天中断。",
    tone: "red",
  },
  {
    no: "09",
    cat: "扰动",
    key: "CME · G1–G5",
    term: "地磁暴",
    desc: "日冕物质抛射（CME）抵达后地磁剧烈扰动，按 NOAA G1–G5 分级；G3 以上高纬与极区 HF 严重恶化。",
    tone: "red",
  },
  {
    no: "10",
    cat: "异常",
    key: "5–8 月 · 50/144 MHz",
    term: "Es 突发 E 层",
    desc: "位于 E 区高度（约 90–130 km）的、电子密度异常高的薄电离团 —— 「高」指电离强度而非高度。北半球夏季（5–8 月）为高峰，昼夜均可出现，可反常反射 50MHz 甚至 144MHz。",
    tone: "violet",
  },
];

const LOW_TIPS = [
  "160m/80m 冬季大气噪声低，是远距离 DX 的黄金季节。",
  "灰线（日出日落）时刻是低频 DX 的最佳通联窗口。",
  "低波段受地波与电离层吸收影响大，需要好天线并耐心守听。",
  "使用窄带接收、降低本底噪声，弱信号更容易分辨。",
];

const LOW_TIP_TAGS = ["季节", "灰线", "吸收", "窄带接收"];
const LOW_WINDOW_TAGS = ["冬季", "灰线", "吸收", "窄带接收"];

const COPY = {
  zh: {
    title: "传播与电离层",
    kicker: "PROPAGATION / IONOSPHERE",
    suffix: "IONOSPHERE & PROPAGATION",
    count: "共 4 层 · 4 种传播方式 · 10 概念 · 4 要点 · 22 条",
    subtitle: "电离层分层 · 传播方式 · 关键概念",
    scope:
      "只做速查：先看高度分层，再看信号走哪条路、哪些概念决定「能不能通」。传播预测、特殊传播与太阳活动分别属于 /muf、/special-prop、/solar。",
    sndTitle: "剖面 / SOUNDING",
    sndAria: "电离层剖面：F2 到 D",
    sndCount: "共 4 层",
    sndNote: "自上而下 F2 → D，条带高度不按比例绘制。E 层未注明昼夜变化。",
    layersTitle: "01 电离层剖面 / LAYER PROFILE",
    layersMeta: "共 4 层 · 自高到低",
    layersFoot: "条带高度为示意，不是等比高度轴；四层按高度自上而下排列（F2 → D）。",
    pathsTitle: "02 传播方式 / PATHS",
    pathsMeta: "4 种传播方式 · 频段与距离",
    pathsFoot:
      "示意图只表达「沿地 / 反射 / 视距 / 散射」四种路径形态，不表示频率、距离、仰角或链路预算。",
    conceptsTitle: "03 关键概念 / CONCEPT INDEX",
    conceptsMeta: "10 条",
    conceptsFoot:
      "分类与术语键只用于扫读：前三条回答「能不能反射」，中三条回答「落到哪里、稳不稳」，后四条回答「为什么变化、哪里有例外」。",
    lowTitle: "04 低频段 / LOW BAND",
    lowMeta: "160m / 80m · 4 条 DX 要点",
    lowKicker: "DX / LOW BAND",
    lowCaption: "冬季 · 灰线 · 吸收 · 弱信号",
    lowFoot: "本页不提供噪声模型、传播预测或天线建议。",
  },
  en: {
    title: "Propagation",
    kicker: "PROPAGATION / IONOSPHERE",
    suffix: "IONOSPHERE & PROPAGATION",
    count: "4 layers · 4 propagation modes · 10 concepts · 4 notes · 22 items",
    subtitle: "Ionospheric layers · propagation modes · key concepts",
    scope:
      "Quick reference only: start with the layers by height, then how signals travel and which concepts decide whether a path works. Propagation forecast, special propagation and solar activity belong to /muf, /special-prop and /solar.",
    sndTitle: "SOUNDING",
    sndAria: "Ionospheric sounding: F2 to D",
    sndCount: "4 layers",
    sndNote:
      "Top to bottom: F2 → D. Band heights are not to scale. Day and night conditions are not specified for the E layer.",
    layersTitle: "01 LAYER PROFILE",
    layersMeta: "4 layers · top to bottom",
    layersFoot:
      "Band heights are illustrative, not a proportional height axis; the four layers run top to bottom by height (F2 → D).",
    pathsTitle: "02 PATHS",
    pathsMeta: "4 propagation modes · bands and reach",
    pathsFoot:
      "The diagrams show only the four path shapes — along the ground, reflection, line of sight and scatter — and do not represent frequency, distance, elevation or link budget.",
    conceptsTitle: "03 CONCEPT INDEX",
    conceptsMeta: "10 items",
    conceptsFoot:
      "Categories and keys are for scanning only: the first three answer “can it reflect?”, the middle three where it lands and how stable it is, and the last four why it changes and where exceptions occur.",
    lowTitle: "04 LOW BAND",
    lowMeta: "160m / 80m · 4 DX notes",
    lowKicker: "DX / LOW BAND",
    lowCaption: "Winter · greyline · absorption · weak signals",
    lowFoot: "This page does not provide noise models, propagation forecasts or antenna advice.",
  },
  es: {
    title: "Propagación",
    kicker: "PROPAGACIÓN / IONOSFERA",
    suffix: "IONOSFERA Y PROPAGACIÓN",
    count: "4 capas · 4 modos de propagación · 10 conceptos · 4 notas · 22 entradas",
    subtitle: "Capas ionosféricas · modos de propagación · conceptos clave",
    scope:
      "Solo consulta rápida: primero las capas por altura, después cómo viaja la señal y qué conceptos deciden si un enlace puede funcionar. El pronóstico de propagación, la propagación especial y la actividad solar corresponden a /muf, /special-prop y /solar.",
    sndTitle: "SONDEO",
    sndAria: "Sondeo ionosférico: F2 a D",
    sndCount: "4 capas",
    sndNote:
      "De arriba abajo: F2 → D. Las alturas de las franjas no están a escala. No se especifican las condiciones diurnas ni nocturnas de la capa E.",
    layersTitle: "01 PERFIL DE CAPAS",
    layersMeta: "4 capas · de arriba abajo",
    layersFoot:
      "La altura de las bandas es ilustrativa y no es un eje de altura proporcional; las cuatro capas van de arriba abajo por altura (F2 → D).",
    pathsTitle: "02 RUTAS",
    pathsMeta: "4 modos de propagación · bandas y alcance",
    pathsFoot:
      "Los esquemas solo muestran las cuatro formas de trayectoria — por el suelo, reflexión, línea de vista y dispersión — y no representan frecuencia, distancia, elevación ni presupuesto de enlace.",
    conceptsTitle: "03 ÍNDICE DE CONCEPTOS",
    conceptsMeta: "10 entradas",
    conceptsFoot:
      "Las categorías y claves solo ayudan a leer: las tres primeras responden «¿puede reflejar?», las tres intermedias dónde cae y cuánto se mantiene, y las cuatro últimas por qué cambia y dónde hay excepciones.",
    lowTitle: "04 BANDA BAJA",
    lowMeta: "160m / 80m · 4 notas de DX",
    lowKicker: "DX / BANDA BAJA",
    lowCaption: "Invierno · línea gris · absorción · señales débiles",
    lowFoot:
      "Esta página no ofrece modelos de ruido, pronósticos de propagación ni recomendaciones de antena.",
  },
} as const;

type Locale = keyof typeof COPY;

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data: Record<string, string> = JSON.parse(
    readFileSync(join(__dirname, `../../data/knowledge-i18n/${locale}/propagation.json`), "utf8"),
  );
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

const PANELS = [".md-pr-paths", ".md-pr-concepts", ".md-pr-low"];

async function openPropagation(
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
  await page.goto("/propagation");
  await expect(page.locator(".md-pr-page")).toBeVisible();
  for (const selector of ["#md-pr-paths-title", "#md-pr-concepts-title", "#md-pr-low-title"]) {
    await expect(page.locator(selector)).toBeAttached();
  }
  await expect(page.locator(".md-pr-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(() => page.locator(".md-pr-layer-main p").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 电离层说明译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  for (const selector of [".md-pr-layers", ...PANELS]) {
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

test("现代风传播与电离层：页头剖面仪、01 剖面、02 路径、03 概念与 04 低频段", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPropagation(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: COPY.zh.title });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(COPY.zh.kicker);
  await expect(page.locator(".md-pr-title-en")).toHaveText(COPY.zh.suffix);
  await expect(page.locator(".md-pr-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-pr-count")).toHaveText(COPY.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(COPY.zh.subtitle);

  const scope = page.locator(".md-pr-scope");
  await expect(scope).toHaveText(COPY.zh.scope);
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "原文", "静态", "派生"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头剖面仪：340px、四层 F2 → D、条带高度只做示意、E 层昼夜 `—`。
  const sideWidth = (await page.locator(".md-pr-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  const sounding = page.locator(".md-pr-snd");
  await expect(sounding.locator(".md-pr-snd-head > span")).toHaveText([
    COPY.zh.sndTitle,
    COPY.zh.sndCount,
  ]);
  const sndList = sounding.locator(".md-pr-snd-list");
  await expect(sndList).toHaveAttribute("aria-label", COPY.zh.sndAria);
  await expect(sndList.locator(".md-pr-snd-row")).toHaveCount(4);
  await expect(sndList.locator(".md-pr-snd-code")).toHaveText(LAYERS_TOP_DOWN.map((l) => l.key));
  await expect(sndList.locator(".md-pr-snd-name")).toHaveText(LAYERS_TOP_DOWN.map((l) => l.name));
  await expect(sndList.locator(".md-pr-snd-range")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.range),
  );
  await expect(sndList.locator(".md-pr-snd-state")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.state),
  );
  expect(
    await sndList
      .locator(".md-pr-snd-state")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-state") ?? "")),
  ).toEqual(["both", "day", "none", "day"]);
  expect(
    await sndList
      .locator(".md-pr-snd-row")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).minHeight)),
  ).toEqual(["36px", "22px", "26px", "20px"]);
  await expect(sounding.locator(".md-pr-snd-note")).toHaveText(COPY.zh.sndNote);

  // 01 电离层剖面：四层 F2 → D，层码 + 高度 / 层名 + 昼夜 / 作用旗标 + 说明 + 派生键。
  const layers = page.locator(".md-pr-layers");
  await expect(layers).toHaveAttribute("aria-labelledby", "md-pr-layers-title");
  const layersTitle = layers.locator(".md-panel-head-title");
  await expect(layersTitle).toHaveText(COPY.zh.layersTitle);
  await expect(layersTitle).toHaveJSProperty("tagName", "H2");
  await expect(layers.locator(".md-panel-head-meta")).toHaveText(COPY.zh.layersMeta);
  const layerRows = layers.locator(".md-pr-layer");
  await expect(layerRows).toHaveCount(4);
  expect(
    await layerRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-layer"))),
  ).toEqual(["f2", "f1", "e", "d"]);
  expect(
    await layerRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(LAYERS_TOP_DOWN.map((l) => l.tone));
  await expect(layers.locator(".md-pr-layer-code")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.key),
  );
  await expect(layers.locator(".md-pr-layer-alt")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.range),
  );
  await expect(layers.locator(".md-pr-layer-head h3")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.name),
  );
  await expect(layers.locator(".md-pr-layer-en")).toHaveText(LAYERS_TOP_DOWN.map((l) => l.en));
  await expect(layers.locator(".md-pr-layer-flag")).toHaveText(["昼夜", "仅白天", "仅白天"]);
  await expect(layers.locator(".md-pr-layer-role")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.role),
  );
  await expect(layers.locator(".md-pr-layer-main > p")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.desc),
  );
  await expect(layers.locator(".md-pr-layer-keys span")).toHaveText(
    LAYERS_TOP_DOWN.map((l) => l.note),
  );
  await expect(layers.locator(".md-panel-foot")).toHaveText(COPY.zh.layersFoot);

  // 02 传播方式：2×2 路径卡 + 形态示意 + 频段 / 距离旗标。
  const paths = page.locator(".md-pr-paths");
  await expect(paths).toHaveAttribute("aria-labelledby", "md-pr-paths-title");
  await expect(paths.locator(".md-panel-head-title")).toHaveText(COPY.zh.pathsTitle);
  await expect(paths.locator(".md-panel-head-meta")).toHaveText(COPY.zh.pathsMeta);
  const cards = paths.locator(".md-pr-path");
  await expect(cards).toHaveCount(4);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-mode")))).toEqual(
    MODES.map((m) => m.key),
  );
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    MODES.map((m) => m.tone),
  );
  await expect(paths.locator(".md-pr-path-no")).toHaveText(MODES.map((m) => m.no));
  await expect(paths.locator(".md-pr-path-en")).toHaveText(MODES.map((m) => m.en));
  await expect(paths.locator(".md-pr-path-band")).toHaveText(MODES.map((m) => m.band));
  await expect(paths.locator(".md-pr-path h3")).toHaveText(MODES.map((m) => m.name));
  await expect(paths.locator(".md-pr-path > p")).toHaveText(MODES.map((m) => m.desc));
  await expect(paths.locator(".md-pr-path-tags .md-pr-tag")).toHaveText(
    MODES.flatMap((m) => [m.reach, m.scan]),
  );
  await expect(paths.locator(".md-pr-glyph")).toHaveCount(4);
  expect(
    await paths
      .locator(".md-pr-glyph")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(["true", "true", "true", "true"]);
  const glyphBoxes = await paths
    .locator(".md-pr-glyph")
    .evaluateAll((els) =>
      els.map((el) => {
        const box = el.getBoundingClientRect();
        const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        return {
          preserve: el.getAttribute("preserveAspectRatio"),
          vw: vb[2],
          vh: vb[3],
          boxW: box.width,
          boxH: box.height,
        };
      }),
    );
  expect(glyphBoxes).toHaveLength(4);
  for (const box of glyphBoxes) {
    expect(box.preserve, "传播形态图不再用 preserveAspectRatio=none").toBeNull();
    expect(box.vh, "传播形态图 viewBox 高度保持 96").toBe(96);
    expect(box.vw / box.vh, "传播形态图宽高比跟随卡片").toBeCloseTo(box.boxW / box.boxH, 1);
  }
  await expect(paths.locator(".md-panel-foot")).toHaveText(COPY.zh.pathsFoot);

  // 03 关键概念：两列 10 条，序号 + 分类 + 术语键 + 术语 + 定义。
  const concepts = page.locator(".md-pr-concepts");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-pr-concepts-title");
  await expect(concepts.locator(".md-panel-head-title")).toHaveText(COPY.zh.conceptsTitle);
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText(COPY.zh.conceptsMeta);
  const conceptRows = concepts.locator(".md-pr-concept");
  await expect(conceptRows).toHaveCount(10);
  await expect(concepts.locator(".md-pr-concept-no")).toHaveText(CONCEPTS.map((c) => c.no));
  expect(
    await concepts
      .locator(".md-pr-concept-no")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(CONCEPTS.map(() => "true"));
  await expect(concepts.locator(".md-pr-concept-cat")).toHaveText(CONCEPTS.map((c) => c.cat));
  await expect(concepts.locator(".md-pr-concept-key")).toHaveText(CONCEPTS.map((c) => c.key));
  await expect(concepts.locator(".md-pr-concept h3")).toHaveText(CONCEPTS.map((c) => c.term));
  await expect(concepts.locator(".md-pr-concept p")).toHaveText(CONCEPTS.map((c) => c.desc));
  expect(
    await conceptRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(CONCEPTS.map((c) => c.tone));
  await expect(concepts.locator(".md-panel-foot")).toHaveText(COPY.zh.conceptsFoot);

  // 04 低频段：160 / 80 读数 + 窗口旗标 + 四条编号要点。
  const low = page.locator(".md-pr-low");
  await expect(low).toHaveAttribute("aria-labelledby", "md-pr-low-title");
  await expect(low.locator(".md-panel-head-title")).toHaveText(COPY.zh.lowTitle);
  await expect(low.locator(".md-panel-head-meta")).toHaveText(COPY.zh.lowMeta);
  await expect(low.locator(".md-pr-low-kicker")).toHaveText(COPY.zh.lowKicker);
  await expect(low.locator(".md-pr-low-read span")).toHaveText(["160", "80"]);
  await expect(low.locator(".md-pr-low-read i")).toHaveText(["m", "m"]);
  await expect(low.locator(".md-pr-low-read b")).toHaveText("/");
  await expect(low.locator(".md-pr-low-caption")).toHaveText(COPY.zh.lowCaption);
  await expect(low.locator(".md-pr-low-tags .md-pr-tag")).toHaveText(LOW_WINDOW_TAGS);
  const lowItems = low.locator(".md-pr-low-item");
  await expect(lowItems).toHaveCount(4);
  await expect(low.locator(".md-pr-low-no")).toHaveText(["01", "02", "03", "04"]);
  expect(
    await low
      .locator(".md-pr-low-no")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(["true", "true", "true", "true"]);
  await expect(low.locator(".md-pr-low-tag")).toHaveText(LOW_TIP_TAGS);
  await expect(low.locator(".md-pr-low-main p")).toHaveText(LOW_TIPS);
  await expect(low.locator(".md-panel-foot")).toHaveText(COPY.zh.lowFoot);

  // 22 条原文各出现一次。
  const pageText = await page.locator(".md-pr-page").innerText();
  const originals = [
    ...LAYERS_TOP_DOWN.map((l) => l.desc),
    ...MODES.map((m) => m.desc),
    ...CONCEPTS.map((c) => c.desc),
    ...LOW_TIPS,
  ];
  for (const text of originals) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  // 设计板专用面板与设计期说明不进产品页；页面没有控件与链接。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "本板",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-pr-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-pr-page").locator("button, input, select, textarea")).toHaveCount(
    0,
  );
  // 大纲层级：h1 → 4 个 h2（四块面板）→ 18 个 h3（4 层 + 4 路径 + 10 概念）。
  await expect(page.locator(".md-pr-page h1")).toHaveCount(1);
  await expect(page.locator(".md-pr-page h2")).toHaveCount(4);
  await expect(page.locator(".md-pr-page h3")).toHaveCount(18);
  expect(
    await page
      .locator(".md-pr-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none", "none"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风传播与电离层：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openPropagation(page, { locale });
    const copy = COPY[locale];
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-pr-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-pr-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-pr-scope")).toHaveText(copy.scope);

    await expect(page.locator(".md-pr-snd-head > span")).toHaveText([copy.sndTitle, copy.sndCount]);
    await expect(page.locator(".md-pr-snd-list")).toHaveAttribute("aria-label", copy.sndAria);
    await expect(page.locator(".md-pr-snd-code")).toHaveText(LAYERS_TOP_DOWN.map((l) => l.key));
    await expect(page.locator(".md-pr-snd-name")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.name)),
    );
    await expect(page.locator(".md-pr-snd-range")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.range)),
    );
    await expect(page.locator(".md-pr-snd-state")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.state)),
    );
    await expect(page.locator(".md-pr-snd-note")).toHaveText(copy.sndNote);

    await expect(page.locator(".md-pr-layers .md-panel-head-title")).toHaveText(copy.layersTitle);
    await expect(page.locator(".md-pr-layers .md-panel-head-meta")).toHaveText(copy.layersMeta);
    await expect(page.locator(".md-pr-layer-head h3")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.name)),
    );
    await expect(page.locator(".md-pr-layer-alt")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.range)),
    );
    await expect(page.locator(".md-pr-layer-flag")).toHaveText(
      LAYERS_TOP_DOWN.filter((l) => l.state !== "—").map((l) => tr(l.state)),
    );
    await expect(page.locator(".md-pr-layer-role")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.role)),
    );
    await expect(page.locator(".md-pr-layer-main > p")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.desc)),
    );
    await expect(page.locator(".md-pr-layer-keys span")).toHaveText(
      LAYERS_TOP_DOWN.map((l) => tr(l.note)),
    );
    await expect(page.locator(".md-pr-layers .md-panel-foot")).toHaveText(copy.layersFoot);

    await expect(page.locator(".md-pr-paths .md-panel-head-title")).toHaveText(copy.pathsTitle);
    await expect(page.locator(".md-pr-paths .md-panel-head-meta")).toHaveText(copy.pathsMeta);
    await expect(page.locator(".md-pr-path-en")).toHaveText(MODES.map((m) => m.en));
    await expect(page.locator(".md-pr-path-band")).toHaveText(MODES.map((m) => tr(m.band)));
    await expect(page.locator(".md-pr-path h3")).toHaveText(MODES.map((m) => tr(m.name)));
    await expect(page.locator(".md-pr-path > p")).toHaveText(MODES.map((m) => tr(m.desc)));
    await expect(page.locator(".md-pr-path-tags .md-pr-tag")).toHaveText(
      MODES.flatMap((m) => [tr(m.reach), tr(m.scan)]),
    );
    await expect(page.locator(".md-pr-paths .md-panel-foot")).toHaveText(copy.pathsFoot);

    await expect(page.locator(".md-pr-concepts .md-panel-head-title")).toHaveText(
      copy.conceptsTitle,
    );
    await expect(page.locator(".md-pr-concepts .md-panel-head-meta")).toHaveText(copy.conceptsMeta);
    await expect(page.locator(".md-pr-concept-cat")).toHaveText(CONCEPTS.map((c) => tr(c.cat)));
    await expect(page.locator(".md-pr-concept-key")).toHaveText(CONCEPTS.map((c) => tr(c.key)));
    await expect(page.locator(".md-pr-concept h3")).toHaveText(CONCEPTS.map((c) => tr(c.term)));
    await expect(page.locator(".md-pr-concept p")).toHaveText(CONCEPTS.map((c) => tr(c.desc)));
    await expect(page.locator(".md-pr-concepts .md-panel-foot")).toHaveText(copy.conceptsFoot);

    await expect(page.locator(".md-pr-low .md-panel-head-title")).toHaveText(copy.lowTitle);
    await expect(page.locator(".md-pr-low .md-panel-head-meta")).toHaveText(copy.lowMeta);
    await expect(page.locator(".md-pr-low-kicker")).toHaveText(copy.lowKicker);
    await expect(page.locator(".md-pr-low-caption")).toHaveText(copy.lowCaption);
    await expect(page.locator(".md-pr-low-tags .md-pr-tag")).toHaveText(
      LOW_WINDOW_TAGS.map(tr),
    );
    await expect(page.locator(".md-pr-low-tag")).toHaveText(LOW_TIP_TAGS.map(tr));
    await expect(page.locator(".md-pr-low-main p")).toHaveText(LOW_TIPS.map(tr));
    await expect(page.locator(".md-pr-low .md-panel-foot")).toHaveText(copy.lowFoot);

    await expect(page.locator(".md-pr-page")).not.toContainText("{}");
    await expect(page.locator(".md-pr-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-pr-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 540, 481, 480, 479, 390, 360, 320];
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
        const pathCards = Array.from(document.querySelectorAll(".md-pr-path"), (card) => {
          const style = getComputedStyle(card);
          const box = card.getBoundingClientRect();
          const innerLeft = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
          const innerRight = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          const tags = Array.from(card.querySelectorAll(".md-pr-tag"), (tag) =>
            tag.getBoundingClientRect(),
          );
          return {
            overhang: Math.max(
              0,
              ...tags.map((r) => Math.max(innerLeft - r.left, r.right - innerRight)),
            ),
            tagOverflow: Math.max(
              0,
              ...Array.from(card.querySelectorAll(".md-pr-tag"), (tag) =>
                Math.max(tag.scrollWidth - tag.clientWidth, tag.scrollHeight - tag.clientHeight),
              ),
            ),
          };
        });
        const conceptKeys = Array.from(
          document.querySelectorAll(".md-pr-concept-key"),
          (el) => Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        );
        const firstPath = q(".md-pr-path");
        const firstPathStyle = getComputedStyle(firstPath);
        const firstPathBox = firstPath.getBoundingClientRect();
        const glyph = firstPath.querySelector(".md-pr-glyph")!.getBoundingClientRect();
        const pathTitle = firstPath.querySelector("h3")!.getBoundingClientRect();
        const root = q(".md-pr-page");
        // 分开取样，避免拼错的选择器被同组其他标签掩盖。
        const fontSizes = (selector: string) => {
          const nodes = root.querySelectorAll(selector);
          if (!nodes.length) throw new Error(`字号检查未命中 ${selector}`);
          return Array.from(nodes, (el) => parseFloat(getComputedStyle(el).fontSize));
        };
        const panelTitles = fontSizes(".md-panel-head-title");
        const panelMeta = fontSizes(".md-panel-head-meta");
        const labels = [
          ".md-pr-scope", ".md-pr-count", ".md-pr-snd-head", ".md-pr-snd-name",
          ".md-pr-snd-range", ".md-pr-snd-note", ".md-pr-layer-alt", ".md-pr-layer-head h3",
          ".md-pr-layer-flag", ".md-pr-layer-role", ".md-pr-layer-main > p", ".md-pr-layer-keys span",
          ".md-pr-path-no", ".md-pr-path h3", ".md-pr-path p", ".md-pr-tag",
          ".md-pr-concept-no", ".md-pr-concept-cat", ".md-pr-concept-key", ".md-pr-concept h3",
          ".md-pr-concept p", ".md-pr-low-caption", ".md-pr-low-tags .md-pr-tag",
          ".md-pr-low-no", ".md-pr-low-tag", ".md-pr-low-main p",
        ].flatMap(fontSizes);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headSideWidth: q(".md-pr-head-side").getBoundingClientRect().width,
          soundingStates: Array.from(root.querySelectorAll(".md-pr-snd-state"), (el) =>
            el.getBoundingClientRect().width > 0 ? el.textContent : null,
          ),
          soundingNote: q(".md-pr-snd-note").innerText,
          layerCols: cols(".md-pr-layer"),
          layerCodeSize: cs(".md-pr-layer-code").fontSize,
          layerEn: cs(".md-pr-layer-en").display,
          pathGridCols: cols(".md-pr-path-grid"),
          pathDisplay: firstPathStyle.display,
          pathCols: firstPathStyle.display === "grid"
            ? firstPathStyle.gridTemplateColumns.split(" ").length
            : 1,
          glyphAbove: glyph.bottom <= pathTitle.top + 1,
          glyphLeft: glyph.right <= pathTitle.left + 1,
          pathWidth: firstPathBox.width,
          tagOverhang: Math.max(...pathCards.map((c) => c.overhang)),
          tagOverflow: Math.max(...pathCards.map((c) => c.tagOverflow)),
          conceptCols: cols(".md-pr-concept-grid"),
          conceptKeyOverflow: Math.max(...conceptKeys),
          lowCols: cols(".md-pr-low-body"),
          footPadding: cs(".md-pr-layers .md-panel-foot").paddingLeft,
          panelTitles,
          panelMeta,
          minLabel: Math.min(...labels),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      expect(layout.soundingStates, tag).toEqual(
        LAYERS_TOP_DOWN.map((l) => (width < 480 ? null : tr(l.state))),
      );
      expect(layout.soundingNote, tag).toBe(copy.sndNote);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else if (width >= 720) {
        expect(layout.headSideWidth, tag).toBeGreaterThan(width * 0.5);
      }
      if (width >= 720) {
        expect(layout.layerCols, tag).toBe(2);
        expect(layout.layerCodeSize, tag).toBe("32px");
        expect(layout.pathGridCols, tag).toBe(2);
        expect(layout.pathDisplay, tag).toBe("flex");
        expect(layout.glyphAbove, tag).toBe(true);
        expect(layout.conceptCols, tag).toBe(2);
        expect(layout.lowCols, tag).toBe(2);
        expect(layout.footPadding, tag).toBe("14px");
      } else {
        expect(layout.layerCols, tag).toBe(1);
        expect(layout.layerCodeSize, tag).toBe("26px");
        expect(layout.pathGridCols, tag).toBe(1);
        if (layout.pathWidth < 300) {
          expect(layout.pathDisplay, tag).toBe("flex");
          expect(layout.glyphAbove, tag).toBe(true);
        } else {
          expect(layout.pathDisplay, tag).toBe("grid");
          expect(layout.pathCols, tag).toBe(2);
          expect(layout.glyphLeft, tag).toBe(true);
        }
        expect(layout.conceptCols, tag).toBe(1);
        expect(layout.lowCols, tag).toBe(1);
        expect(layout.footPadding, tag).toBe("14px");
      }
      expect(layout.layerEn, tag).toBe(width < 480 ? "none" : "block");
      expect(layout.tagOverhang, `${tag} 路径旗标超出卡片`).toBeLessThanOrEqual(1);
      expect(layout.tagOverflow, `${tag} 路径旗标文字溢出`).toBeLessThanOrEqual(1);
      if (width >= 1440) {
        expect(layout.conceptKeyOverflow, `${tag} 术语键截断`).toBeLessThanOrEqual(1);
      }
      expect(layout.panelTitles, `${tag} 面板标题`).toHaveLength(4);
      expect(layout.panelMeta, `${tag} 面板计数`).toHaveLength(4);
      if (locale === "zh") {
        expect(Math.min(...layout.panelTitles), `${tag} 面板标题字号`).toBeGreaterThanOrEqual(12);
        expect(Math.min(...layout.panelMeta), `${tag} 面板计数字号`).toBeGreaterThanOrEqual(12);
        expect(layout.minLabel, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }

    // 固定视口，只改变单列网格内容宽度，避免用视口断点也能通过。
    await page.setViewportSize({ width: 390, height: 1000 });
    const grid = page.locator(".md-pr-path-grid");
    for (const width of [299, 300]) {
      await grid.evaluate((el, w) => {
        el.style.boxSizing = "content-box";
        el.style.width = `${w}px`;
      }, width);
      const cards = await grid.locator(".md-pr-path").evaluateAll((nodes) =>
        nodes.map((el) => getComputedStyle(el).display),
      );
      expect(cards, `${locale} 路径容器 ${width}px`).toEqual(
        Array(4).fill(width < 300 ? "flex" : "grid"),
      );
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
  test(`现代风传播与电离层：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPropagation(page, { theme, locale });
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

test("像素风传播与电离层：保留旧版四张列表卡与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/propagation");
  await expect(page.getByRole("heading", { name: "传播与电离层" })).toBeVisible();
  await expect(page.locator(".md-pr-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("D 层");
  expect(mainText).toContain("仅白天存在，强烈吸收中波与短波低频段信号，日落消失。");
  expect(mainText).toContain("地波（表面波）");
  expect(mainText).toContain("160m/80m 冬季大气噪声低，是远距离 DX 的黄金季节。");

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Capa D");
  await expect(page.locator(".md-pr-page")).toHaveCount(0);
});
