import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风天线架设（`/antenna-installation`，S9 架设单 RIGGING PLAN）。
 *
 * 覆盖：页头派生计数、两档读法索引、`SCOPE` 范围说明与 340px 架设剖面（S1–S3 +
 * H/G/F/S 四关键；`<1024` 落到读法 / 范围说明之后铺满整宽并按自身宽度重绘）/ 4 项读数 /
 * 01 支撑方式（S1–S3 三级阶梯 + 层叠竖条 + 标签 + 规模 / 用途）/ 02 架设要点
 * （C1–C4 四关 + 关名 / 摘录 / 原文 / 56×56 位置小图）；三语 × 多档宽度与不溢出、
 * Deferred 分批挂载与占位、深浅色 axe 扫描；像素风保留旧版表格与圆点列表。
 */

const COPY = {
  "zh": {
    title: "天线架设",
    kicker: "ANTENNAS / RIGGING",
    suffix: "ANTENNA INSTALLATION",
    count: "3 种支撑 · 4 条要点 · 3 条相关主题",
    subtitle: "高度 · 拉线 · 桅杆/塔 · 安全",
    scope:
      "只做速查：先按 S1–S3 选支撑（便携撑杆 / 桅杆 / 铁塔），再沿剖面过 H/G/F/S 四关（高度 / 拉线 / 进线 / 作业安全）。不含风载 / 载荷校核、施工许可与法规判定；剖面示意不按米数比例。",
    readpathLabel: "读法索引",
    readpathAria: "本页读法顺序",
    readpathItems: ["选支撑", "过四关"],
    figTitle: "架设剖面 / SECTION",
    figScaleNote: "示意 · 非比例",
    figAria:
      "架设剖面示意：从左到右是便携撑杆（数米）、桅杆（10–20m，带拉线）、铁塔（20m+）；H 标高度方向，G 标拉线，F 标馈线进线与接地，S 标电力线与雷雨风险。示意不按米数比例，原文见下方四关。",
    figScale: ["S1便携撑杆 · 数米", "S2桅杆 · 10–20m", "S3铁塔 · 20m+"],
    figKeys: ["H高度", "G拉线", "F进线", "S作业安全"],
    figNote: "示意 · 非比例；H/G/F/S 对应下方四关。",
    readoutValues: ["3", "4", "7", "3"],
    readoutUnits: ["种", "条", "条", "条"],
    readoutLabels: ["支撑方式", "架设要点", "原文条目", "相关主题"],
    readoutSubs: [
      "便携撑杆 / 桅杆 / 铁塔",
      "高度 / 拉线 / 进线 / 安全",
      "3 行 + 4 条 · 全部列出",
      "射频安全 · 接地与防雷 · 天线型式",
    ],
    ladderTitle: "01 支撑方式 / SUPPORT LADDER",
    ladderMeta: "3 级 · 方式 / 规模 / 用途",
    ladderIntro:
      "三种支撑按由低到高的顺序排成阶梯。左侧竖条只表示由低到高的层级，不是米数比例；标签只用于扫读。",
    ladderAria: "三种支撑方式，由低到高",
    names: ["便携撑杆", "桅杆", "铁塔"],
    tags: ["临时", "基地", "大型定向"],
    fieldLabels: ["规模", "用途"],
    scales: ["数米，玻璃钢/铝管", "10–20m，拉线固定", "20m+，需基础与拉线"],
    uses: [
      "临时架设，SOTA/POTA 常用。",
      "基地台常用，倒 V、偶极天线。",
      "大型八木、高增益定向天线。",
    ],
    gatesTitle: "02 架设要点 / FOUR GATES",
    gatesMeta: "4 条 · H/G/F/S",
    gatesIntro:
      "四条要点按「高度 → 拉线 → 进线 → 作业安全」排成四关，与页头剖面的 H/G/F/S 一一对应。关名、缩写与摘录只服务扫读；小图只标位置，不表示尺寸、安全距离或数量。",
    gatesAria: "四条架设要点",
    gateNames: ["高度", "拉线", "进线", "作业安全"],
    gateShorts: [
      "VHF/UHF 越高越远 · HF 按波段",
      "绝缘子分段",
      "避雷器 + 就近接地",
      "远离电力线 · 雷雨停止",
    ],
    gateTips: [
      "高度决定覆盖：VHF/UHF 天线越高越远，HF 则按波段选择合适高度。",
      "拉线用绝缘子分段，避免拉线感应电流影响天线方向图。",
      "馈线进入室内前加装避雷器并就近接地。",
      "架设远离电力线，雷雨天气停止操作并断开天线。",
    ],
  },
  "en": {
    title: "Antenna Installation",
    kicker: "ANTENNAS / RIGGING",
    suffix: "ANTENNA INSTALLATION",
    count: "3 supports · 4 tips · 3 related topics",
    subtitle: "Height · guys · masts/towers · safety",
    scope:
      "Quick reference only: pick a support in order S1–S3 (portable mast / mast / tower), then go through the four gates H/G/F/S on the section (height / guys / feedline / work safety). No wind or load checks, construction permits or regulatory rulings; the section is schematic and not to a metre scale.",
    readpathLabel: "READ PATH",
    readpathAria: "Reading order for this page",
    readpathItems: ["Pick support", "Pass four gates"],
    figTitle: "Erection section / SECTION",
    figScaleNote: "Schematic · not to scale",
    figAria:
      "Erection section schematic: from left to right are a portable mast (a few metres), a guyed mast (10–20 m) and a tower (20 m and up); H marks height, G marks guys, F marks the feedline entry and ground, S marks the power lines and thunderstorm risk. The schematic is not to a metre scale; the source text is in the four gates below.",
    figScale: ["S1Portable mast · A few metres", "S2Mast · 10–20 m", "S3Tower · 20 m and up"],
    figKeys: ["HAltitude", "GGuy wires", "FFeedline entry", "SWork safety"],
    figNote: "Schematic, not to scale; H/G/F/S match the four gates below.",
    readoutValues: ["3", "4", "7", "3"],
    readoutUnits: ["kinds", "items", "items", "items"],
    readoutLabels: ["Support methods", "Erection notes", "Source entries", "Related topics"],
    readoutSubs: [
      "Portable mast / Mast / Tower",
      "Height / Guys / Feedline / Safety",
      "3 lines + 4 items · all listed",
      "RF Safety · Grounding & Lightning · Antenna Types",
    ],
    ladderTitle: "01 SUPPORT LADDER",
    ladderMeta: "3 levels · Method / Scale / Uses",
    ladderIntro:
      "The three supports form a ladder from low to high. The bars on the left show only the low-to-high order, not a metre scale; the tags are for scanning only.",
    ladderAria: "Three support methods, low to high",
    names: ["Portable mast", "Mast", "Tower"],
    tags: ["Temporary", "Base", "Large directional"],
    fieldLabels: ["Scale", "Uses"],
    scales: [
      "A few metres, fibreglass / aluminium tubing",
      "10–20 m, guyed",
      "20 m and up, needing a foundation and guys",
    ],
    uses: [
      "Temporary installation, commonly used for SOTA/POTA.",
      "Common at base stations, for inverted V and dipole antennas.",
      "Large Yagis and high-gain directional antennas.",
    ],
    gatesTitle: "02 FOUR GATES",
    gatesMeta: "4 items · H/G/F/S",
    gatesIntro:
      "The four tips form four gates in the order height → guys → feedline → work safety, matching H/G/F/S on the section above. Gate names, abbreviations and excerpts are for scanning only; the small figures only mark positions, not dimensions, safe distances or quantities.",
    gatesAria: "Four erection tips",
    gateNames: ["Altitude", "Guy wires", "Feedline entry", "Work safety"],
    gateShorts: [
      "Higher is farther on VHF/UHF · HF by band",
      "Broken up with insulators",
      "Arrester + nearby ground",
      "Away from power lines · stop in storms",
    ],
    gateTips: [
      "Height determines coverage: on VHF/UHF higher means farther, while on HF the right height depends on the band.",
      "Break guys up with insulators, so induced currents in them do not distort the antenna pattern.",
      "Fit an arrester before the feedline enters the building and ground it nearby.",
      "Keep away from power lines when erecting, and in thunderstorms stop operating and disconnect the antenna.",
    ],
  },
  "es": {
    title: "Instalación de antena",
    kicker: "ANTENAS / MONTAJE",
    suffix: "INSTALACIÓN DE ANTENAS",
    count: "3 soportes · 4 consejos · 3 temas relacionados",
    subtitle: "Altura · vientos · mástiles/torres · seguridad",
    scope:
      "Solo consulta rápida: elige el soporte en orden S1–S3 (mástil portátil / mástil / torre) y luego recorre las cuatro puertas H/G/F/S en la sección (altura / vientos / entrada de línea / seguridad en obra). No incluye comprobaciones de viento o carga, permisos de obra ni dictámenes reglamentarios; la sección es esquemática y no está a escala en metros.",
    readpathLabel: "RUTA DE LECTURA",
    readpathAria: "Orden de lectura de la página",
    readpathItems: ["Elegir soporte", "Pasar cuatro puertas"],
    figTitle: "Sección de montaje / SECTION",
    figScaleNote: "Esquema · no a escala",
    figAria:
      "Sección de montaje esquemática: de izquierda a derecha hay un mástil portátil (pocos metros), un mástil con vientos (10–20 m) y una torre (más de 20 m); H marca la altura, G los vientos, F la entrada de la línea y la puesta a tierra, S las líneas eléctricas y el riesgo de tormenta. El esquema no está a escala en metros; el texto original está en las cuatro puertas de abajo.",
    figScale: [
      "S1Mástil portátil · Pocos metros",
      "S2Mástil · 10–20 m",
      "S3Torre · Más de 20 m",
    ],
    figKeys: ["HAltitud", "GVientos", "FEntrada de línea", "SSeguridad en obra"],
    figNote: "Esquema · no a escala; H/G/F/S corresponden a las cuatro puertas de abajo.",
    readoutValues: ["3", "4", "7", "3"],
    readoutUnits: ["clases", "entradas", "entradas", "entradas"],
    readoutLabels: ["Métodos de soporte", "Notas de izado", "Entradas de origen", "Temas relacionados"],
    readoutSubs: [
      "Mástil portátil / Mástil / Torre",
      "Altura / Vientos / Línea / Seguridad",
      "3 líneas + 4 entradas · todo listado",
      "Seguridad RF · Puesta a tierra y pararrayos · Tipos de antena",
    ],
    ladderTitle: "01 MÉTODOS DE SOPORTE",
    ladderMeta: "3 niveles · Método / Escala / Usos",
    ladderIntro:
      "Los tres soportes forman una escalera de menor a mayor altura. Las barras de la izquierda solo indican el orden de menor a mayor, no una escala en metros; las etiquetas son solo para ojear.",
    ladderAria: "Tres métodos de soporte, de menor a mayor",
    names: ["Mástil portátil", "Mástil", "Torre"],
    tags: ["Temporal", "Base", "Gran direccional"],
    fieldLabels: ["Escala", "Usos"],
    scales: [
      "Pocos metros, fibra de vidrio o tubo de aluminio",
      "10–20 m, con vientos",
      "Más de 20 m, con cimentación y vientos",
    ],
    uses: [
      "Instalación temporal, habitual en SOTA/POTA.",
      "Habitual en estaciones base para V invertida y dipolos.",
      "Yagis grandes y antenas direccionales de alta ganancia.",
    ],
    gatesTitle: "02 CUATRO PUERTAS",
    gatesMeta: "4 entradas · H/G/F/S",
    gatesIntro:
      "Los cuatro puntos forman cuatro puertas en el orden altura → vientos → entrada de línea → seguridad en obra, que corresponden a H/G/F/S de la sección de arriba. Los nombres, abreviaturas y extractos solo sirven para ojear; los iconos solo marcan posiciones, no dimensiones, distancias de seguridad ni cantidades.",
    gatesAria: "Cuatro puntos de izado",
    gateNames: ["Altitud", "Vientos", "Entrada de línea", "Seguridad en obra"],
    gateShorts: [
      "En VHF/UHF más alto es más lejos · HF según banda",
      "Segmentados con aisladores",
      "Descargador + toma de tierra cercana",
      "Lejos de líneas eléctricas · parar con tormenta",
    ],
    gateTips: [
      "La altura determina la cobertura: en VHF/UHF, cuanto más alto más lejos; en HF, la altura adecuada depende de la banda.",
      "Segmente los vientos con aisladores para que la corriente inducida no distorsione el diagrama.",
      "Instale un descargador antes de que la línea entre en el edificio y conéctelo a tierra cerca.",
      "Aléjese de las líneas eléctricas al instalar; con tormenta deje de operar y desconecte la antena.",
    ],
  },
} as const;

type Locale = keyof typeof COPY;

const SUPPORTS = [
  { no: "S1", key: "portable", tone: "blue", level: 1 },
  { no: "S2", key: "mast", tone: "accent", level: 2 },
  { no: "S3", key: "tower", tone: "gold", level: 3 },
];

const GATES = [
  { no: "C1", key: "height", mark: "H", tone: "accent" },
  { no: "C2", key: "guy", mark: "G", tone: "blue" },
  { no: "C3", key: "feedline", mark: "F", tone: "green" },
  { no: "C4", key: "safety", mark: "S", tone: "gold" },
];

async function openInstall(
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
  await page.goto("/antenna-installation");
  await expect(page.locator(".md-ai-page")).toBeVisible();
  await expect(page.locator(".md-ai-rung").first()).toBeVisible();
  await expect(page.locator(".md-ai-count")).toHaveText(COPY[locale].count);
  if (locale !== "zh") {
    await expect
      .poll(() => page.locator(".md-ai-rung-name").first().textContent(), {
        message: `${locale} 支撑名译文`,
      })
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const panel = page.locator("#md-ai-gates");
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

test("现代风天线架设：页头剖面、读数、支撑阶梯与架设四关", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openInstall(page);
  const copy = COPY.zh;

  // 页头：身份 / 计数 / 读法 / 范围说明 / 架设剖面。
  await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
  await expect(page.locator(".md-ai-title-en")).toHaveText(copy.suffix);
  await expect(page.locator(".md-ai-count")).toHaveText(copy.count);
  await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
  await expect(page.locator(".md-readpath-label")).toHaveText(copy.readpathLabel);
  await expect(page.locator(".md-readpath")).toHaveAttribute("aria-label", copy.readpathAria);
  await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
    `01${copy.readpathItems[0]}`,
    `02${copy.readpathItems[1]}`,
  ]);
  await expect(page.locator(".md-ai-scope-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-ai-scope-text")).toHaveText(copy.scope);
  const headOrder = await page.evaluate(() => {
    const readpath = document.querySelector(".md-readpath")!.getBoundingClientRect();
    const scope = document.querySelector(".md-ai-scope")!.getBoundingClientRect();
    const side = document.querySelector(".md-ai-head-side")!.getBoundingClientRect();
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
  expect(headOrder.sideLeft, "桌面右栏（剖面）在范围说明右侧").toBeGreaterThan(
    headOrder.scopeRight,
  );

  // 架设剖面：只有 SVG 区是 role="img"；标注、图例与读图注在它外面。
  await expect(page.locator(".md-ai-figure")).not.toHaveAttribute("role", "img");
  await expect(page.locator(".md-ai-figure-body")).toHaveAttribute("role", "img");
  await expect(page.locator(".md-ai-figure-body")).toHaveAttribute("aria-label", copy.figAria);
  await expect(page.locator(".md-ai-figure-svg")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-ai-figure-svg")).toHaveAttribute("viewBox", "0 24 320 172");
  await expect(page.locator(".md-ai-figure-head span")).toHaveText([
    copy.figTitle,
    copy.figScaleNote,
  ]);
  await expect(page.locator(".md-ai-figure-scale > span")).toHaveText([...copy.figScale]);
  await expect(page.locator(".md-ai-figure-keys span")).toHaveText([...copy.figKeys]);
  await expect(page.locator(".md-ai-figure-note")).toHaveText(copy.figNote);
  await expect(page.locator(".md-ai-figure-scale")).not.toHaveAttribute("role", "img");
  await expect(page.locator(".md-ai-figure-body .md-ai-figure-scale")).toHaveCount(0);
  await expect(page.locator(".md-ai-figure-body .md-ai-figure-note")).toHaveCount(0);

  // 4 项读数：数字 / 单位 / 标签 / 小注全部由数据派生。
  await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
  await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
  await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
  await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);

  // 01 支撑方式：S1–S3 三级阶梯、竖条层级、标签与规模 / 用途。
  const ladder = page.locator("#md-ai-ladder");
  await expect(ladder.locator(".md-panel-head-title")).toHaveText(copy.ladderTitle);
  await expect(ladder.locator(".md-panel-head-meta")).toHaveText(copy.ladderMeta);
  await expect(ladder.locator(".md-ai-intro")).toHaveText(copy.ladderIntro);
  await expect(ladder.locator(".md-ai-rungs")).toHaveAttribute("role", "list");
  await expect(ladder.locator(".md-ai-rungs")).toHaveAttribute("aria-label", copy.ladderAria);
  await expect(ladder.locator(".md-ai-rung")).toHaveCount(3);
  for (const [index, support] of SUPPORTS.entries()) {
    const rung = page.locator(`.md-ai-rung[data-support='${support.no}']`);
    await expect(rung).toHaveAttribute("id", `md-ai-${support.key}`);
    await expect(rung).toHaveAttribute("data-tone", support.tone);
    await expect(rung).toHaveAttribute("role", "listitem");
    await expect(rung.locator(".md-ai-rung-no")).toHaveText(support.no);
    await expect(rung.locator(".md-ai-rung-name")).toHaveText(copy.names[index]);
    await expect(rung.locator(".md-ai-rung-tag")).toHaveText(copy.tags[index]);
    await expect(rung.locator(".md-ai-bars")).toHaveAttribute("aria-hidden", "true");
    await expect(rung.locator(".md-ai-bars i")).toHaveCount(3);
    await expect(rung.locator(".md-ai-bars i[data-on='1']")).toHaveCount(support.level);
    await expect(rung.locator(".md-ai-rung-field dt")).toHaveText([...copy.fieldLabels]);
    await expect(rung.locator(".md-ai-rung-field dd")).toHaveText([
      copy.scales[index],
      copy.uses[index],
    ]);
    await expect(rung.locator(".md-ai-rung-field dd").first()).toHaveCSS(
      "font-family",
      /mono/i,
    );
  }
  const inkTokens: Record<string, string> = {
    accent: "--md-accent-ink",
    blue: "--md-blue-ink",
    green: "--md-green-ink",
    gold: "--md-gold-ink",
  };
  for (const support of SUPPORTS) {
    const rung = page.locator(`.md-ai-rung[data-support='${support.no}']`);
    const ink = await tokenColor(page, inkTokens[support.tone]);
    await expect(rung.locator(".md-ai-rung-no")).toHaveCSS("color", ink);
    await expect(rung.locator(".md-ai-rung-field dd").first()).toHaveCSS("color", ink);
  }

  // 02 架设要点：C1–C4 四关 + 关名 / 摘录 / 原文 / 位置小图。
  await revealAll(page);
  const gates = page.locator("#md-ai-gates");
  await expect(gates.locator(".md-panel-head-title")).toHaveText(copy.gatesTitle);
  await expect(gates.locator(".md-panel-head-meta")).toHaveText(copy.gatesMeta);
  await expect(gates.locator(".md-ai-intro")).toHaveText(copy.gatesIntro);
  await expect(gates.locator(".md-ai-gate-list")).toHaveAttribute("role", "list");
  await expect(gates.locator(".md-ai-gate-list")).toHaveAttribute("aria-label", copy.gatesAria);
  await expect(gates.locator(".md-ai-gate")).toHaveCount(4);
  for (const [index, gate] of GATES.entries()) {
    const row = page.locator(`.md-ai-gate[data-gate='${gate.no}']`);
    await expect(row).toHaveAttribute("id", `md-ai-gate-${gate.key}`);
    await expect(row).toHaveAttribute("data-tone", gate.tone);
    await expect(row).toHaveAttribute("role", "listitem");
    await expect(row.locator(".md-ai-gate-key")).toHaveText(gate.mark);
    await expect(row.locator(".md-ai-gate-no")).toHaveText(gate.no);
    await expect(row.locator(".md-ai-gate-name")).toHaveText(copy.gateNames[index]);
    await expect(row.locator(".md-ai-gate-short")).toHaveText(copy.gateShorts[index]);
    await expect(row.locator(".md-ai-gate-tip")).toHaveText(copy.gateTips[index]);
    await expect(row.locator(".md-ai-gate-key")).toHaveCSS(
      "color",
      await tokenColor(page, inkTokens[gate.tone]),
    );
    const mini = row.locator(".md-ai-gmini");
    await expect(mini).toHaveAttribute("aria-hidden", "true");
    await expect(mini).toHaveAttribute("viewBox", "0 0 56 56");
    await expect(row.locator(".md-ai-gate-fig")).toHaveCSS("color", await tokenColor(page, `--md-${
      gate.tone === "accent" ? "accent" : gate.tone
    }`));
  }

  // 设计期说明清理与结构：签名徽标 / 契约面板 / 来源脚注都不出现。
  const pageText = await page.locator(".md-ai-page").innerText();
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC ·",
    "SIG ·",
    "NO CALC",
    "逐字照录",
    "原文顺序",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/core",
    "路由外壳",
    "不写 URL",
    "外壳追加",
    "全量上页",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-ai-page")).not.toContainText("{}");
  await expect(page.locator(".md-ai-page")).not.toContainText("undefined");
  await expect(page.locator(".md-ai-page h1")).toHaveCount(1);
  await expect(page.locator(".md-ai-page h2")).toHaveCount(2);
  await expect(page.locator(".md-ai-page h3")).toHaveCount(7);
  await expect(page.locator(".md-provenance")).toHaveCount(0);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风天线架设：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openInstall(page, { locale });
    const copy = COPY[locale];

    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(copy.kicker);
    await expect(page.locator(".md-ai-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-ai-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-ai-scope-label")).toHaveText("SCOPE");
    await expect(page.locator(".md-ai-scope-text")).toHaveText(copy.scope);
    await expect(page.locator(".md-readpath > [role='listitem']")).toHaveText([
      `01${copy.readpathItems[0]}`,
      `02${copy.readpathItems[1]}`,
    ]);
    await expect(page.locator(".md-ai-figure-body")).toHaveAttribute("aria-label", copy.figAria);
    await expect(page.locator(".md-ai-figure-scale > span")).toHaveText([...copy.figScale]);
    await expect(page.locator(".md-ai-figure-keys span")).toHaveText([...copy.figKeys]);
    await expect(page.locator(".md-ai-figure-note")).toHaveText(copy.figNote);
    await expect(page.locator(".md-readout-band-value b")).toHaveText([...copy.readoutValues]);
    await expect(page.locator(".md-readout-band-value span")).toHaveText([...copy.readoutUnits]);
    await expect(page.locator(".md-readout-band-label")).toHaveText([...copy.readoutLabels]);
    await expect(page.locator(".md-readout-band i")).toHaveText([...copy.readoutSubs]);
    await expect(page.locator("#md-ai-ladder .md-panel-head-title")).toHaveText(copy.ladderTitle);
    await expect(page.locator("#md-ai-ladder .md-panel-head-meta")).toHaveText(copy.ladderMeta);
    await expect(page.locator("#md-ai-ladder .md-ai-intro")).toHaveText(copy.ladderIntro);
    await expect(page.locator("#md-ai-ladder .md-ai-rung-name")).toHaveText([...copy.names]);
    await expect(page.locator("#md-ai-ladder .md-ai-rung-tag")).toHaveText([...copy.tags]);
    await expect(page.locator("#md-ai-ladder .md-ai-rung-field dd")).toHaveText(
      copy.scales.flatMap((scale, index) => [scale, copy.uses[index]]),
    );

    await revealAll(page);
    await expect(page.locator("#md-ai-gates .md-panel-head-title")).toHaveText(copy.gatesTitle);
    await expect(page.locator("#md-ai-gates .md-panel-head-meta")).toHaveText(copy.gatesMeta);
    await expect(page.locator("#md-ai-gates .md-ai-intro")).toHaveText(copy.gatesIntro);
    await expect(page.locator("#md-ai-gates .md-ai-gate-name")).toHaveText([...copy.gateNames]);
    await expect(page.locator("#md-ai-gates .md-ai-gate-short")).toHaveText([...copy.gateShorts]);
    await expect(page.locator("#md-ai-gates .md-ai-gate-tip")).toHaveText([...copy.gateTips]);

    if (locale !== "zh") {
      const text = await page.locator(".md-ai-page").innerText();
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
            ".md-ai-scope, .md-ai-scope-text, .md-ai-figure-head span, .md-ai-figure-scale > span, .md-ai-figure-keys span, .md-ai-figure-note, .md-readout-band-label, .md-readout-band i, .md-ai-intro, .md-panel-head-meta, .md-panel-head-title, .md-ai-rung-no, .md-ai-rung-name, .md-ai-rung-tag, .md-ai-rung-field dt, .md-ai-rung-field dd, .md-ai-gate-key, .md-ai-gate-no, .md-ai-gate-name, .md-ai-gate-short, .md-ai-gate-tip",
          ),
        );
        const hanLabels = labels.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
        const headSide = q(".md-ai-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const readpath = q(".md-readpath").getBoundingClientRect();
        const scope = q(".md-ai-scope").getBoundingClientRect();
        const figure = q(".md-ai-figure").getBoundingClientRect();
        const svg = q(".md-ai-figure-svg");
        const svgRect = svg.getBoundingClientRect();
        const ctm = (svg as unknown as SVGGraphicsElement).getScreenCTM();
        const gateFig = q(".md-ai-gate-fig").getBoundingClientRect();
        const firstRungCols = getComputedStyle(q(".md-ai-rung")).gridTemplateColumns.split(" ");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-readout-band"),
          gateCols: cols(".md-ai-gate"),
          rungCols: firstRungCols.length,
          rungTierW: Math.round(parseFloat(firstRungCols[0] ?? "0")),
          headSideW: headSide.width,
          headW,
          headSideTop: Math.round(headSide.top),
          readpathBottom: Math.round(readpath.bottom),
          scopeTop: Math.round(scope.top),
          scopeBottom: Math.round(scope.bottom),
          figureW: figure.width,
          figureKeysDisplay: cs(".md-ai-figure-keys").display,
          svgViewBox: svg.getAttribute("viewBox") ?? "",
          svgViewBoxW: parseFloat((svg.getAttribute("viewBox") ?? "").split(" ")[2] ?? "0"),
          svgTagSpread: (() => {
            const xs = Array.from(
              svg.querySelectorAll<SVGTextElement>(".md-ai-svg-tag"),
              (text) => parseFloat(text.getAttribute("x") ?? "0"),
            );
            return xs.length >= 3 ? xs[2] - xs[0] : 0;
          })(),
          svgH: svgRect.height,
          svgScaleX: ctm ? Math.hypot(ctm.a, ctm.b) : 1,
          svgScaleY: ctm ? Math.hypot(ctm.c, ctm.d) : 1,
          gateFigW: Math.round(gateFig.width),
          titleSize: cs(".md-ai-page .md-article-title").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(q("#md-ai-ladder .md-panel-head-title"), "::before")
            .content,
          hanLabelCount: hanLabels.length,
          minHanLabel: Math.min(
            ...hanLabels.map((el) => parseFloat(getComputedStyle(el).fontSize)),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.gateCols, `${tag} 四关列数`).toBe(width >= 900 ? 3 : 2);
      expect(layout.rungCols, `${tag} 阶梯列数`).toBe(2);
      expect(layout.rungTierW, `${tag} 阶梯左列宽`).toBe(width < 480 ? 42 : 50);
      expect(layout.gateFigW, `${tag} 小图宽`).toBe(
        width < 480 ? 48 : width < 1024 ? 56 : 64,
      );
      expect(layout.figureKeysDisplay, `${tag} 四关键排法`).toBe(width >= 1024 ? "flex" : "grid");
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.scopeTop, `${tag} 读法索引在范围说明之前`).toBeGreaterThanOrEqual(
        layout.readpathBottom,
      );
      // 剖面按自身宽度重绘：高度封顶 174px，横纵缩放一致（不拉伸），viewBox 起点 y = 24。
      expect(layout.svgViewBox.startsWith("0 24 "), `${tag} viewBox 起点`).toBe(true);
      expect(layout.svgH, `${tag} 剖面渲染高度`).toBeLessThanOrEqual(175);
      expect(Math.abs(layout.svgScaleX - layout.svgScaleY), `${tag} 剖面不拉伸`).toBeLessThan(
        0.02,
      );
      expect(layout.svgViewBoxW, `${tag} viewBox 宽`).toBeGreaterThanOrEqual(320);
      expect(layout.svgTagSpread, `${tag} S1–S3 间距`).toBeGreaterThanOrEqual(174);
      if (width >= 390 && width < 1024) {
        // 剖面铺满页头整宽后按自身宽度重绘：viewBox 加宽、三种支撑间距拉开。
        expect(layout.svgViewBoxW, `${tag} viewBox 应随宽度加宽`).toBeGreaterThan(320);
        expect(layout.svgTagSpread, `${tag} 支撑间距应随宽度拉开`).toBeGreaterThan(174);
      }
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBe(340);
        expect(layout.figureW, `${tag} 剖面宽`).toBeCloseTo(340, 0);
      } else {
        expect(layout.figureW, `${tag} 剖面整宽`).toBeCloseTo(layout.headSideW, 0);
        expect(layout.headSideW, `${tag} 右栏与页头同宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.headSideTop, `${tag} 剖面排在范围说明之后`).toBeGreaterThanOrEqual(
          layout.scopeBottom,
        );
      }
      if (locale === "zh") {
        expect(layout.hanLabelCount, `${tag} 应有含汉字标签`).toBeGreaterThan(0);
        expect(layout.minHanLabel, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风天线架设：首帧挂页头 / 读数 / 01，02 分批挂载且占位不高于实高", async ({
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
      ".md-ai-page .md-page-head",
      "#md-ai-ladder .md-ai-rung",
      "#md-ai-gates .md-ai-gate",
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
            root.querySelectorAll<HTMLElement>(".md-ai-page > [aria-hidden='true']"),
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
      link.href = "/antenna-installation";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、支撑阶梯与架设四关都应挂载").not.toContain(0);
  expect(batches.slice(1, 2), "支撑阶梯应与页头同步出现").toEqual([batches[0]]);
  expect(batches[2], "架设四关不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toHaveLength(1);
  expect(placeholders[0], "架设四关首帧应有占位").toBe(416);
  // 占位取三语全宽度最低实高下限：26rem ≤ 430px。
  await expect(page.locator("#md-ai-gates")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.getElementById("md-ai-gates")!.offsetHeight,
    );
    expect(height, `@ ${width} 架设四关挂载后不应收缩`).toBeGreaterThanOrEqual(placeholders[0]);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风天线架设：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openInstall(page, { theme, locale });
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

test("像素风天线架设：保留旧版页头、支撑方式表格与架设要点列表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/antenna-installation");
  const table = page.getByRole("table", { name: "支撑方式", exact: true });
  await expect(table).toBeVisible();
  await expect(table.getByRole("row")).toHaveCount(4);
  await expect(page.locator(".md-ai-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("便携撑杆");
  expect(mainText).toContain("高度决定覆盖：VHF/UHF 天线越高越远");
  expect(mainText).toContain("架设要点");
});
