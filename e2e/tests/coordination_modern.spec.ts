import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风频率协调（`/coordination`，S9 协调台 COORDINATION DESK）。
 *
 * 覆盖：页头派生计数（9 概念 · 5 层级 · 6 波段 × 3 区 · 3 条流程 13 步 · 5 条要点）与
 * 340px 协调链 L0–L4 / 01 概念台 C01–C09 / 02 层级梯 L0–L4（scope 与职责）/
 * 03 区际矩阵 6 波段 × 3 区（≤480 转波段卡）/ 04 三条流程 A / B / C 与交接条 /
 * 05 要点与边界（4 + 1）/ 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留
 * 旧版七张内容卡，只做冒烟。
 */

type Locale = "zh" | "en" | "es";

const LOCALES: readonly Locale[] = ["zh", "en", "es"];

const CONCEPTS: ReadonlyArray<readonly [string, string]> = [
  [
    "频率协调",
    "在多个用户共用同一频段（尤其是 VHF/UHF 中继与信标）时，协商分配频率、亚音与覆盖，避免相互干扰的过程。",
  ],
  [
    "ITU 三区",
    "ITU《无线电规则》把全球划分为三个区域，各国的频率划分与业余波段规划随之不同，操作时以所在区为准。",
  ],
  ["波段规划", "官方或 IARU 对每一波段内各模式 / 带宽可用频段的规定；我国属 IARU 第三区。"],
  [
    "干扰协调",
    "出现同频或邻频干扰时，通过协商调整频率、亚音、功率或天线方向来化解，而非单方面加大功率。",
  ],
  [
    "中继频率协调",
    "为中继台统筹分配收发频率对与亚音，是 VHF/UHF 频率协调中最常见的场景。",
  ],
  [
    "频谱管理三环节",
    "划分（把频段列入频率划分表）→ 分配（规定给一个或多个部门在指定区域使用）→ 指配（批准给具体电台使用），是频谱管理的通用流程。",
  ],
  [
    "ITU《无线电规则》",
    "全球频谱管理的根本文件，含频率划分表与编号脚注（如 5.282 卫星业余业务）；各国在此基础上制定国内划分。",
  ],
  [
    "频谱监测",
    "主管部门用固定 / 移动监测站测定频率占用、带宽、场强与调制特征，是查处非法设台与有害干扰的技术手段。",
  ],
  [
    "有害干扰判定",
    "判断干扰是否危及无线电导航、遇险通信等安全业务，以及是否超出 ITU 规定的保护比，据此决定处置优先级。",
  ],
];

const TIERS: ReadonlyArray<readonly [string, string]> = [
  ["ITU 国际电信联盟", "制定《无线电规则》，划分三大区域并分配全球频谱，是各层规则的源头。"],
  [
    "IARU 国际业余无线电联盟",
    "在 ITU 框架内制定各区业余波段规划，代表爱好者协调国际事务。",
  ],
  [
    "国家主管部门",
    "各国政府无线电管理机构（我国为工业和信息化部及其无线电管理机构），负责频率划分、执照与执法。",
  ],
  [
    "全国性业余组织",
    "中国无线电协会业余无线电分会（CRAC）等，协助考试、题库与频率协调工作。",
  ],
  [
    "地方 / 中继协调组织",
    "协调本地区 VHF/UHF 中继频率、亚音与覆盖，受理邻频与互调干扰投诉。",
  ],
];

const TIER_META: ReadonlyArray<readonly [string, string, string, string]> = [
  ["L0", "ITU", "国际", "规则源头"],
  ["L1", "IARU", "国际", "区划"],
  ["L2", "主管部门", "国家", "划分 · 执照 · 执法"],
  ["L3", "全国性组织", "国家", "考试 · 协调"],
  ["L4", "地方 / 中继", "地方", "频点 · 亚音 · 投诉"],
];

const SCOPES = ["intl", "intl", "nation", "nation", "local"];

const HEADERS = ["波段", "IARU 一区", "IARU 二区 / 三区"];

const BANDS: ReadonlyArray<readonly [string, string, string]> = [
  ["160m", "1.810–2.000（部分国家 1.810–1.850）", "二区 1.800–2.000；三区多为 1.800–2.000"],
  ["80m", "3.500–3.800", "二区 3.500–4.000；三区 3.500–3.900"],
  ["40m", "7.000–7.200", "二区 7.000–7.300；三区 7.000–7.200"],
  ["6m", "50–52（多数国家受限或需协调）", "二区 50–54；三区各国不同"],
  ["2m", "144–146", "一区 144–146；二区、三区 144–148"],
  ["70cm", "430–440", "二区 420–450；三区 430–440"],
];

const APPLY: ReadonlyArray<readonly [string, string]> = [
  ["提出申请", "向当地频率协调组织或主管部门说明用途、拟用频率、功率、台址与预计覆盖范围。"],
  ["冲突排查", "比对该频段已有的中继、信标与相邻频道，评估同频、邻频与互调干扰风险。"],
  ["试运行", "按指定频率与亚音试运行，记录实际覆盖与干扰情况；必要时调整频率、功率或天线。"],
  ["备案与公示", "通过后登记备案并向协调组织公示，便于其他台站避让，避免重复占用。"],
];

const INTERFERENCE: ReadonlyArray<readonly [string, string]> = [
  ["判断性质", "先区分是自身设备或天线问题，还是外来干扰；自查方法见「射频干扰排查」页。"],
  ["记录证据", "记录起止时间（UTC）、频率、干扰样式、来向与音调特征，尽量录音留证。"],
  ["自查电台", "检查本台发射是否超标、是否产生谐波与互调，排除「自己干扰自己」的可能。"],
  ["联系协调方", "向受影响方或当地中继协调组织反映，协商调整频率、亚音或功率。"],
  ["报主管部门", "协调无效或属非法占用时，向无线电管理部门投诉举报，并附上完整证据。"],
];

const ENFORCEMENT: ReadonlyArray<readonly [string, string]> = [
  ["受理与登记", "受理投诉或由监测发现异常，登记频率、时间、地点与干扰样式。"],
  ["监测测向", "用监测站测定频率、带宽与调制特征，必要时交叉测向定位发射源。"],
  ["核实比对", "与频率数据库比对，判断是否合法设台、是否超标发射或占用无许可频段。"],
  ["处理", "对合法台站责令整改或协调避让，对非法台站依法查处；危及安全业务时优先处置。"],
];

const TIPS = [
  "波段规划会随国际与国内规定更新，操作前以主管部门与 IARU 最新版本为准。",
  "跨区操作时以所持执照与当地规定为准，不要照搬其他区域的波段规划。",
  "中继台频率应预留足够的收发频差与亚音，避免与相邻中继产生互调。",
  "受干扰时先自查设备与天线，再走协调流程；完整的时间与录音证据是申诉的关键。",
  "本页为通识整理，不构成法律意见；具体流程请咨询当地无线电管理机构或业余组织。",
];

const LANE_STEPS = [APPLY, INTERFERENCE, ENFORCEMENT];

type Copy = {
  count: string;
  chainCount: string;
  conceptsMeta: string;
  tiersMeta: string;
  matrixMeta: string;
  flowsMeta: string;
  laneCounts: string[];
  guardMeta: string;
  boundaryNth: string;
  handoffFrom: string;
  handoffTo: string;
};

const NUMBERS: Record<Locale, Copy> = {
  zh: {
    count: "9 概念 · 5 层级 · 6 波段 × 3 区 · 3 条流程 13 步 · 5 条要点",
    chainCount: "5 层",
    conceptsMeta: "9 概念",
    tiersMeta: "5 层",
    matrixMeta: "6 波段 × 3 区",
    flowsMeta: "13 步 · A 4 / B 5 / C 4",
    laneCounts: ["4 步", "5 步", "4 步"],
    guardMeta: "4 条操作 · 1 条边界",
    boundaryNth: "第 5 项",
    handoffFrom: "B 05 报主管部门",
    handoffTo: "C 01 受理与登记",
  },
  en: {
    count: "9 concepts · 5 levels · 6 bands × 3 IARU regions · 3 flows, 13 steps · 5 tips",
    chainCount: "5 levels",
    conceptsMeta: "9 concepts",
    tiersMeta: "5 levels",
    matrixMeta: "6 bands × 3 IARU regions",
    flowsMeta: "13 steps · A 4 / B 5 / C 4",
    laneCounts: ["4 steps", "5 steps", "4 steps"],
    guardMeta: "4 tips · 1 boundary",
    boundaryNth: "Item 5",
    handoffFrom: "B 05 Report to the administration",
    handoffTo: "C 01 Acceptance and logging",
  },
  es: {
    count: "9 conceptos · 5 niveles · 6 bandas × 3 regiones · 3 flujos, 13 pasos · 5 consejos",
    chainCount: "5 niveles",
    conceptsMeta: "9 conceptos",
    tiersMeta: "5 niveles",
    matrixMeta: "6 bandas × 3 regiones",
    flowsMeta: "13 pasos · A 4 / B 5 / C 4",
    laneCounts: ["4 pasos", "5 pasos", "4 pasos"],
    guardMeta: "4 consejos · 1 límite",
    boundaryNth: "Punto 5",
    handoffFrom: "B 05 Informar a la administración",
    handoffTo: "C 01 Admisión y registro",
  },
};

const hasHan = /\p{Script=Han}/u;

/** 按顺序把词条里的 `{}` 换成实参（与 `tf` 同一口径）。 */
function fill(template: string, args: Array<string | number>): string {
  let i = 0;
  return template.replace(/\{\}/g, () => String(args[i++] ?? "{}"));
}

/** 界面词条：直接读三语 knowledge.json，避免把同一段文案抄两遍。 */
function ui(locale: Locale): (key: string) => string {
  const data: Record<string, string> = JSON.parse(
    readFileSync(join(__dirname, `../../data/i18n/${locale}/knowledge.json`), "utf8"),
  );
  return (key) => {
    const value = data[key];
    if (typeof value !== "string") throw new Error(`缺少词条：${key}（${locale}）`);
    return value;
  };
}

/** 知识库译文：中文原文 → 译文（与运行时同一份 coordination.json）。 */
function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data: Record<string, string> = JSON.parse(
    readFileSync(join(__dirname, `../../data/knowledge-i18n/${locale}/coordination.json`), "utf8"),
  );
  return (zh) => {
    if (!hasHan.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

const PANELS = ["#md-co-concepts", "#md-co-tiers", "#md-co-matrix", "#md-co-flows", "#md-co-guard"];

async function openCoordination(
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
  await page.goto("/coordination");
  await expect(page.locator(".md-co-page")).toBeVisible();
  await expect(page.locator(".md-co-count")).toHaveText(NUMBERS[locale].count);
  for (const selector of PANELS) {
    await expect(page.locator(selector)).toBeVisible();
  }
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(() => page.locator(".md-co-tier-scope").first().evaluate((el) => el.textContent || ""), {
        message: `${locale} 层级 scope 译文`,
      })
      .not.toMatch(hasHan);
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

test("现代风频率协调：页头协调链、概念台、层级梯、区际矩阵、三条流程与要点边界", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCoordination(page);

  const zh = ui("zh");
  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "tools");
  const title = page.getByRole("heading", { level: 1, name: zh("knowledge.frequency-coordination") });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText(zh("knowledge.co-kicker"));
  await expect(page.locator(".md-co-title-en")).toHaveText(zh("knowledge.co-title-en"));
  await expect(page.locator(".md-co-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-co-count")).toHaveText(NUMBERS.zh.count);
  await expect(page.locator(".md-lede")).toHaveText(zh("knowledge.iaru-regions-coordination-levels"));
  const scope = page.locator(".md-co-scope");
  await expect(scope).toHaveText(zh("knowledge.co-scope"));
  for (const forbidden of ["页尾", "路由外壳", "照录", "core", "派生", "本板"]) {
    await expect(scope).not.toContainText(forbidden);
  }
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头右栏：340px 协调链 L0–L4。
  const chain = page.locator(".md-co-chain");
  expect(Math.round((await page.locator(".md-co-head-side").boundingBox())!.width)).toBe(340);
  await expect(chain.locator(".md-co-chain-head span")).toHaveText([
    zh("knowledge.co-chain-title"),
    NUMBERS.zh.chainCount,
  ]);
  const chainRows = chain.locator(".md-co-chain-row");
  await expect(chainRows).toHaveCount(5);
  expect(await chainRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-scope")))).toEqual(
    SCOPES,
  );
  await expect(chain.locator(".md-co-chain-no")).toHaveText(TIER_META.map((m) => m[0]));
  await expect(chain.locator(".md-co-chain-name")).toHaveText(TIER_META.map((m) => m[1]));
  await expect(chain.locator(".md-co-chain-role")).toHaveText(TIER_META.map((m) => m[3]));
  await expect(chain.locator(".md-co-chain-note")).toHaveText(zh("knowledge.co-chain-note"));
  await expect(chain.locator(".md-co-chain-no").first()).toHaveCSS(
    "color",
    await tokenColor(page, "--md-blue-ink"),
  );

  // 01 概念台：C01–C09 的 3×3 定义表。
  const concepts = page.locator("#md-co-concepts");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText(NUMBERS.zh.conceptsMeta);
  const cells = concepts.locator(".md-co-concept");
  await expect(cells).toHaveCount(9);
  await expect(concepts.locator(".md-co-concept-no")).toHaveText(
    CONCEPTS.map((_, i) => `C${String(i + 1).padStart(2, "0")}`),
  );
  await expect(concepts.locator(".md-co-concept-term")).toHaveText(CONCEPTS.map(([term]) => term));
  await expect(concepts.locator(".md-co-concept-def")).toHaveText(CONCEPTS.map(([, def]) => def));
  await expect(concepts.locator(".md-panel-foot")).toHaveText(zh("knowledge.co-concepts-foot"));
  expect(
    await concepts
      .locator(".md-co-concepts-grid")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length),
  ).toBe(3);

  // 02 层级梯：L0–L4 纵梯 + scope + 职责。
  const tiers = page.locator("#md-co-tiers");
  await expect(tiers.locator(".md-panel-head-meta")).toHaveText(NUMBERS.zh.tiersMeta);
  const tierRows = tiers.locator(".md-co-tier");
  await expect(tierRows).toHaveCount(5);
  expect(await tierRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-scope")))).toEqual(
    SCOPES,
  );
  await expect(tiers.locator(".md-co-tier-no")).toHaveText(TIER_META.map((m) => m[0]));
  await expect(tiers.locator(".md-co-tier-head h3")).toHaveText(TIERS.map(([name]) => name));
  await expect(tiers.locator(".md-co-tier-scope")).toHaveText(TIER_META.map((m) => m[2]));
  await expect(tiers.locator(".md-co-tier-role")).toHaveText(TIER_META.map((m) => m[3]));
  await expect(tiers.locator(".md-co-tier-body p")).toHaveText(TIERS.map(([, desc]) => desc));
  await expect(tiers.locator(".md-panel-foot")).toHaveText(zh("knowledge.co-tiers-foot"));

  // 03 区际矩阵：6 波段 × 3 区 + 读法。
  const matrixPanel = page.locator("#md-co-matrix");
  await expect(matrixPanel.locator(".md-panel-head-meta")).toHaveText(NUMBERS.zh.matrixMeta);
  const matrix = matrixPanel.locator(".md-co-matrix");
  await expect(matrix).toHaveAttribute("data-slot", "table");
  await expect(matrix).toHaveAttribute("data-reflow", "grouped");
  await expect(matrix).toHaveAttribute("role", "table");
  await expect(matrix).toHaveAttribute("aria-label", zh("knowledge.co-matrix-panel"));
  await expect(matrix.locator("thead th")).toHaveText(HEADERS);
  const rows = matrix.locator("tbody tr");
  await expect(rows).toHaveCount(6);
  expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("role")))).toEqual(
    Array(6).fill("row"),
  );
  expect(
    await matrix.locator("tbody th").evaluateAll((els) => els.map((el) => el.getAttribute("role"))),
  ).toEqual(Array(6).fill("rowheader"));
  expect(
    await matrix.locator("tbody td").evaluateAll((els) => els.map((el) => el.getAttribute("role"))),
  ).toEqual(Array(12).fill("cell"));
  await expect(matrixPanel.locator(".md-co-band-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
  ]);
  await expect(matrixPanel.locator(".md-co-band")).toHaveText(BANDS.map(([band]) => band));
  expect(
    await matrixPanel
      .locator(".md-co-band")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBe(17);
  await expect(matrixPanel.locator("tbody td .md-co-region-text")).toHaveText(
    BANDS.flatMap(([, r1, r23]) => [r1, r23]),
  );
  const labels = await matrixPanel
    .locator("tbody td[role='cell']")
    .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute("data-label")))]);
  expect(labels).toEqual([HEADERS[1], HEADERS[2]]);
  await expect(matrixPanel.locator(".md-co-read-label")).toHaveText(zh("knowledge.frq-read-label"));
  await expect(matrixPanel.locator(".md-co-read-body p")).toHaveText([
    zh("knowledge.co-read-6m"),
    zh("knowledge.co-read-2m"),
  ]);
  await expect(matrixPanel.locator(".md-panel-foot")).toHaveText(zh("knowledge.co-matrix-foot"));

  // 04 三条流程：A / B / C 泳道 + 交接条。
  const flows = page.locator("#md-co-flows");
  await expect(flows.locator(".md-panel-head-meta")).toHaveText(NUMBERS.zh.flowsMeta);
  const lanes = flows.locator(".md-co-lane");
  await expect(lanes).toHaveCount(3);
  await expect(flows.locator(".md-co-lane-id")).toHaveText(["A", "B", "C"]);
  expect(
    await flows.locator(".md-co-lane-id").evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(["true", "true", "true"]);
  expect(await lanes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "green",
    "gold",
    "red",
  ]);
  await expect(flows.locator(".md-co-lane-title h3")).toHaveText([
    zh("knowledge.frequency-coordination-application-process"),
    zh("knowledge.interference-handling-process"),
    zh("knowledge.interference-enforcement-regulator"),
  ]);
  await expect(flows.locator(".md-co-lane-en")).toHaveText([
    "APPLICATION",
    "INTERFERENCE",
    "ENFORCEMENT",
  ]);
  await expect(flows.locator(".md-co-lane-count")).toHaveText(NUMBERS.zh.laneCounts);
  await expect(flows.locator(".md-co-lane-who")).toHaveText(["设台方", "受扰方", "主管部门"]);
  await expect(flows.locator(".md-co-lane-stage")).toHaveText(["设台前", "遇扰时", "监管视角"]);
  const stepCounts = await lanes.evaluateAll((els) =>
    els.map((el) => el.querySelectorAll(".md-co-step").length),
  );
  expect(stepCounts).toEqual([4, 5, 4]);
  await expect(flows.locator(".md-co-step")).toHaveCount(13);
  await expect(flows.locator(".md-co-step-body b")).toHaveText(
    LANE_STEPS.flatMap((steps) => steps.map(([name]) => name)),
  );
  await expect(flows.locator(".md-co-step-body p")).toHaveText(
    LANE_STEPS.flatMap((steps) => steps.map(([, desc]) => desc)),
  );
  await expect(flows.locator(".md-co-step-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "01",
    "02",
    "03",
    "04",
    "05",
    "01",
    "02",
    "03",
    "04",
  ]);
  const handoffStep = flows.locator(".md-co-step--handoff");
  await expect(handoffStep).toHaveCount(1);
  await expect(handoffStep.locator(".md-co-step-body b")).toHaveText("报主管部门");
  await expect(lanes.nth(1).locator(".md-co-step--handoff")).toHaveCount(1);
  await expect(flows.locator(".md-co-lane-foot")).toHaveText([
    zh("knowledge.co-lane-a-foot"),
    zh("knowledge.co-lane-b-foot"),
    zh("knowledge.co-lane-c-foot"),
  ]);
  const handoff = flows.locator(".md-co-handoff");
  await expect(handoff.locator(".md-co-handoff-label")).toHaveText(zh("knowledge.co-handoff-label"));
  await expect(handoff.locator(".md-co-handoff-chip")).toHaveText([
    NUMBERS.zh.handoffFrom,
    NUMBERS.zh.handoffTo,
  ]);
  expect(
    await handoff
      .locator(".md-co-handoff-chip")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["gold", "red"]);
  await expect(handoff.locator(".md-co-handoff-arrow")).toHaveText("→");
  await expect(handoff.locator(".md-co-handoff-arrow")).toHaveAttribute("aria-hidden", "true");
  await expect(handoff.locator("p")).toHaveText(fill(zh("knowledge.co-handoff-note"), [5, 6]));
  await expect(flows.locator(".md-panel-foot")).toHaveText(zh("knowledge.co-flows-foot"));
  expect(
    await flows
      .locator(".md-co-lanes")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length),
  ).toBe(3);

  // 05 要点与边界：4 条编号操作 + 金边边界块。
  const guard = page.locator("#md-co-guard");
  await expect(guard.locator(".md-panel-head-meta")).toHaveText(NUMBERS.zh.guardMeta);
  const tips = guard.locator(".md-co-tip");
  await expect(tips).toHaveCount(4);
  await expect(guard.locator(".md-co-tip-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(guard.locator(".md-co-tip p")).toHaveText(TIPS.slice(0, 4));
  const boundary = guard.locator(".md-co-boundary");
  await expect(boundary.locator(".md-co-boundary-key span")).toHaveText([
    zh("knowledge.co-boundary-label"),
    NUMBERS.zh.boundaryNth,
  ]);
  await expect(boundary.locator("p")).toHaveText(TIPS[4]);
  await expect(boundary).toHaveCSS("border-left-color", await tokenColor(page, "--md-gold"));
  await expect(guard.locator(".md-panel-foot")).toHaveText(
    fill(zh("knowledge.co-guard-foot"), [4, 5]),
  );

  // 38 条记录原文各出现一次；页面没有控件与链接。
  const pageText = await page.locator(".md-co-page").innerText();
  for (const text of [
    ...CONCEPTS.map(([, def]) => def),
    ...TIERS.map(([, desc]) => desc),
    ...BANDS.map(([, r1, r23]) => r23),
    ...LANE_STEPS.flatMap((steps) => steps.map(([, desc]) => desc)),
    ...TIPS,
  ]) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  // 设计板专用面板、页尾板注与签名徽标不进产品页。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · TOOLS",
    "逐字照录",
    "原文顺序",
    "顺序照录",
    "区间照录",
    "板注",
    "行为不变",
    "本板",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-co-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-co-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 5 个面板 h2 → 9 概念 / 5 层级 / 3 泳道 h3。
  await expect(page.locator(".md-co-page h1")).toHaveCount(1);
  await expect(page.locator(".md-co-page h2")).toHaveCount(5);
  await expect(page.locator(".md-co-page h3")).toHaveCount(17);
});

test("现代风频率协调：原地切换语言时章节、边界条号与译文内容同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCoordination(page);
  const key = page.locator(".md-co-boundary-key span");
  await expect(key).toHaveText([ui("zh")("knowledge.co-boundary-label"), NUMBERS.zh.boundaryNth]);
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [["en", "English"], ["es", "Español"]] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    const t = ui(locale);
    const tr = dict(locale);
    await expect(key).toHaveText([t("knowledge.co-boundary-label"), NUMBERS[locale].boundaryNth]);
    await expect(page.locator("#md-co-guard h2")).toHaveText(`05 ${t("knowledge.co-guard-panel")}`);
    // kt_tracked 正文在语言包到达后重算：概念定义、表头 / data-label 与交接条都换到新语言。
    await expect(page.locator(".md-co-concept-def").first()).toHaveText(tr(CONCEPTS[0][1]));
    await expect(page.locator(".md-co-matrix thead th")).toHaveText(HEADERS.map(tr));
    await expect(page.locator(".md-co-matrix tbody td[role='cell']").first()).toHaveAttribute(
      "data-label",
      tr(HEADERS[1]),
    );
    await expect(page.locator(".md-co-handoff-chip").first()).toHaveText(
      `B 05 ${tr("报主管部门")}`,
    );
  }
});

for (const locale of LOCALES) {
  test(`现代风频率协调：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openCoordination(page, { locale });
    const t = ui(locale);
    const tr = dict(locale);
    const copy = NUMBERS[locale];
    const expected = {
      chainTitle: t("knowledge.co-chain-title"),
      chainNote: t("knowledge.co-chain-note"),
      conceptsFoot: t("knowledge.co-concepts-foot"),
      tiersFoot: t("knowledge.co-tiers-foot"),
      readLabel: t("knowledge.frq-read-label"),
      read6m: t("knowledge.co-read-6m"),
      read2m: t("knowledge.co-read-2m"),
      matrixFoot: t("knowledge.co-matrix-foot"),
      handoffLabel: t("knowledge.co-handoff-label"),
      handoffNote: fill(t("knowledge.co-handoff-note"), [5, 6]),
      flowsFoot: t("knowledge.co-flows-foot"),
      guardFoot: fill(t("knowledge.co-guard-foot"), [4, 5]),
      boundaryLabel: t("knowledge.co-boundary-label"),
      laneTitles: [
        t("knowledge.frequency-coordination-application-process"),
        t("knowledge.interference-handling-process"),
        t("knowledge.interference-enforcement-regulator"),
      ],
      laneFoots: [
        t("knowledge.co-lane-a-foot"),
        t("knowledge.co-lane-b-foot"),
        t("knowledge.co-lane-c-foot"),
      ],
    };

    await expect(
      page.getByRole("heading", { level: 1, name: t("knowledge.frequency-coordination") }),
    ).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(t("knowledge.co-kicker"));
    await expect(page.locator(".md-co-title-en")).toHaveText(t("knowledge.co-title-en"));
    await expect(page.locator(".md-co-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(t("knowledge.iaru-regions-coordination-levels"));
    await expect(page.locator(".md-co-scope")).toHaveText(t("knowledge.co-scope"));

    await expect(page.locator(".md-co-chain-head span")).toHaveText([expected.chainTitle, copy.chainCount]);
    expect(
      await page
        .locator(".md-co-chain-name")
        .evaluateAll((els) => els.map((el) => el.textContent || "")),
    ).toEqual(TIER_META.map((m) => tr(m[1])));
    expect(
      await page
        .locator(".md-co-chain-role")
        .evaluateAll((els) => els.map((el) => el.textContent || "")),
    ).toEqual(TIER_META.map((m) => tr(m[3])));
    await expect(page.locator(".md-co-chain-note")).toHaveText(expected.chainNote);

    // 章节号是正文引用的定位依据，必须同时出现在标题和区域名中。
    const titles = [
      `01 ${t("knowledge.co-concepts-panel")}`,
      `02 ${t("knowledge.co-tiers-panel")}`,
      `03 ${t("knowledge.co-matrix-panel")}`,
      `04 ${t("knowledge.co-flows-panel")}`,
      `05 ${t("knowledge.co-guard-panel")}`,
    ];
    await expect(page.locator(".md-co-page h2.md-panel-head-title")).toHaveText(titles);
    for (const [index, selector] of PANELS.entries()) {
      await expect(page.locator(selector)).toHaveAccessibleName(titles[index]);
    }
    await expect(page.locator("#md-co-concepts .md-panel-head-meta")).toHaveText(copy.conceptsMeta);
    await expect(page.locator(".md-co-concept-term")).toHaveText(CONCEPTS.map(([term]) => tr(term)));
    await expect(page.locator(".md-co-concept-def")).toHaveText(CONCEPTS.map(([, def]) => tr(def)));
    await expect(page.locator("#md-co-concepts .md-panel-foot")).toHaveText(expected.conceptsFoot);

    await expect(page.locator("#md-co-tiers .md-panel-head-meta")).toHaveText(copy.tiersMeta);
    await expect(page.locator(".md-co-tier-head h3")).toHaveText(TIERS.map(([name]) => tr(name)));
    expect(
      await page
        .locator(".md-co-tier-scope")
        .evaluateAll((els) => els.map((el) => el.textContent || "")),
    ).toEqual(TIER_META.map((m) => tr(m[2])));
    expect(
      await page
        .locator(".md-co-tier-role")
        .evaluateAll((els) => els.map((el) => el.textContent || "")),
    ).toEqual(TIER_META.map((m) => tr(m[3])));
    await expect(page.locator(".md-co-tier-body p")).toHaveText(TIERS.map(([, desc]) => tr(desc)));
    await expect(page.locator("#md-co-tiers .md-panel-foot")).toHaveText(expected.tiersFoot);

    await expect(page.locator("#md-co-matrix .md-panel-head-meta")).toHaveText(copy.matrixMeta);
    await expect(page.locator(".md-co-matrix thead th")).toHaveText(HEADERS.map(tr));
    await expect(page.locator(".md-co-region-text")).toHaveText(
      BANDS.flatMap(([, r1, r23]) => [tr(r1), tr(r23)]),
    );
    expect(
      await page
        .locator(".md-co-matrix tbody td[role='cell']")
        .evaluateAll((els) => [...new Set(els.map((el) => el.getAttribute("data-label")))]),
    ).toEqual([tr(HEADERS[1]), tr(HEADERS[2])]);
    await expect(page.locator(".md-co-read-label")).toHaveText(expected.readLabel);
    await expect(page.locator(".md-co-read-body p")).toHaveText([expected.read6m, expected.read2m]);
    await expect(page.locator("#md-co-matrix .md-panel-foot")).toHaveText(expected.matrixFoot);
    expect(expected.read2m).toMatch(/144–146 MHz.*144–148 MHz/);
    expect(`${expected.read2m} ${expected.matrixFoot}`).not.toMatch(
      /窄屏|表头|拆成|narrow screens|splitting into|pantallas estrechas|dividirla/i,
    );

    await expect(page.locator("#md-co-flows .md-panel-head-meta")).toHaveText(copy.flowsMeta);
    await expect(page.locator(".md-co-lane-title h3")).toHaveText(expected.laneTitles);
    await expect(page.locator(".md-co-lane-count")).toHaveText(copy.laneCounts);
    expect(
      await page
        .locator(".md-co-lane-who")
        .evaluateAll((els) => els.map((el) => el.textContent || "")),
    ).toEqual(["设台方", "受扰方", "主管部门"].map(tr));
    // A01 已经是提出申请，不能把「设台前」译为「申请前」。
    await expect(page.locator(".md-co-lane-stage")).toHaveText([
      { zh: "设台前", en: "Before setting up a station", es: "Antes de instalar la estación" }[locale],
      tr("遇扰时"),
      tr("监管视角"),
    ]);
    await expect(page.locator(".md-co-step-body b")).toHaveText(
      LANE_STEPS.flatMap((steps) => steps.map(([name]) => tr(name))),
    );
    await expect(page.locator(".md-co-step-body p")).toHaveText(
      LANE_STEPS.flatMap((steps) => steps.map(([, desc]) => tr(desc))),
    );
    await expect(page.locator(".md-co-lane-foot")).toHaveText(expected.laneFoots);
    await expect(page.locator(".md-co-handoff-label")).toHaveText(expected.handoffLabel);
    await expect(page.locator(".md-co-handoff-chip")).toHaveText([
      copy.handoffFrom,
      copy.handoffTo,
    ]);
    await expect(page.locator(".md-co-handoff p")).toHaveText(expected.handoffNote);
    await expect(page.locator("#md-co-flows .md-panel-foot")).toHaveText(expected.flowsFoot);

    await expect(page.locator("#md-co-guard .md-panel-head-meta")).toHaveText(copy.guardMeta);
    await expect(page.locator(".md-co-tip p")).toHaveText(TIPS.slice(0, 4).map(tr));
    await expect(page.locator(".md-co-boundary-key span")).toHaveText([
      expected.boundaryLabel,
      copy.boundaryNth,
    ]);
    await expect(page.locator(".md-co-boundary p")).toHaveText(tr(TIPS[4]));
    await expect(page.locator("#md-co-guard .md-panel-foot")).toHaveText(expected.guardFoot);

    await expect(page.locator(".md-co-page")).not.toContainText("{}");
    await expect(page.locator(".md-co-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-co-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(hasHan);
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
        const table = q(".md-co-matrix");
        const thead = q(".md-co-matrix thead");
        const theadStyle = getComputedStyle(thead);
        const matrixPanel = q("#md-co-matrix");
        const matrixFoot = getComputedStyle(q(".md-panel-foot"));
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          // 面板会裁切溢出内容，整页 scrollWidth 看不到标签越界。
          labels: Array.from(
            document.querySelectorAll<HTMLElement>(".md-co-tier-role, .md-co-lane-stage"),
            (label) => {
              const box = label.getBoundingClientRect();
              const row = label.parentElement!.getBoundingClientRect();
              return {
                text: label.textContent,
                width: box.width,
                overflow: Math.max(
                  row.left - box.left,
                  box.right - row.right,
                  label.scrollWidth - label.clientWidth,
                ),
              };
            },
          ),
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headSideWidth: q(".md-co-head-side").getBoundingClientRect().width,
          chainDisplay: cs(".md-co-chain-list").display,
          chainCols: cs(".md-co-chain-list").gridTemplateColumns === "none"
            ? 1
            : cols(".md-co-chain-list"),
          chainRole: cs(".md-co-chain-role").display,
          conceptCols: cols(".md-co-concepts-grid"),
          lanesCols: cols(".md-co-lanes"),
          matrixDisplay: getComputedStyle(table).display,
          matrixCellPadding: cs(".md-co-matrix tbody td").padding,
          matrixRowHeaderPadding: cs(".md-co-matrix tbody th").padding,
          theadPosition: theadStyle.position,
          theadWidth: thead.getBoundingClientRect().width,
          matrixWidth: table.getBoundingClientRect().width,
          matrixPanelWidth: matrixPanel.getBoundingClientRect().width,
          readCols: cols(".md-co-matrix-read"),
          boundaryCols: cols(".md-co-boundary"),
          footPadding: matrixFoot.paddingLeft,
          handoffLabel: cs(".md-co-handoff-label").display,
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-co-chain-name, .md-co-chain-role, .md-co-chain-note, .md-co-concept-def, .md-co-tier-scope, .md-co-tier-role, .md-co-tier-body p, .md-co-region-text, .md-co-read-label, .md-co-read-body p, .md-co-lane-who, .md-co-lane-stage, .md-co-lane-count, .md-co-step-body p, .md-co-lane-foot, .md-co-handoff p, .md-co-tip p, .md-co-boundary p, .md-panel-foot",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.labels, tag).toHaveLength(TIERS.length + LANE_STEPS.length);
      for (const label of layout.labels) {
        expect(label.width, `${tag} 标签隐藏：${label.text}`).toBeGreaterThan(0);
        expect(label.overflow, `${tag} 标签越界：${label.text}`).toBeLessThanOrEqual(1);
      }
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
        expect(layout.chainDisplay, tag).toBe("flex");
        expect(layout.conceptCols, tag).toBe(3);
        expect(layout.lanesCols, tag).toBe(3);
        expect(layout.footPadding, tag).toBe("14px");
      } else if (width >= 720) {
        expect(layout.headSideWidth, tag).toBeGreaterThan(width * 0.5);
        expect(layout.chainDisplay, tag).toBe("grid");
        expect(layout.chainCols, tag).toBe(5);
        expect(layout.conceptCols, tag).toBe(2);
        expect(layout.lanesCols, tag).toBe(1);
        expect(layout.footPadding, tag).toBe("14px");
      } else {
        expect(layout.chainDisplay, tag).toBe("flex");
        expect(layout.chainRole, tag).toBe("none");
        expect(layout.conceptCols, tag).toBe(width >= 480 ? 2 : 1);
        expect(layout.lanesCols, tag).toBe(1);
        expect(layout.footPadding, tag).toBe("14px");
      }
      expect(layout.chainRole === "none", `${tag} 协调链职责可见性`).toBe(width < 720);
      expect(layout.matrixDisplay, `${tag} 区际矩阵形态`).toBe(width < 480 ? "block" : "table");
      expect(layout.matrixCellPadding, `${tag} 矩阵正文内距`).toBe(width < 480 ? "6px 0px 0px" : "10px 16px 12px");
      expect(layout.matrixRowHeaderPadding, `${tag} 波段标签内距`).toBe(width < 480 ? "0px" : "10px 16px 12px 14px");
      await expect(page.locator(".md-co-matrix").getByRole("columnheader")).toHaveCount(3);
      if (width < 480) {
        expect(layout.theadPosition, `${tag} 表头视觉隐藏`).toBe("absolute");
        expect(layout.theadWidth, `${tag} 表头视觉隐藏`).toBeLessThanOrEqual(1);
        expect(layout.readCols, tag).toBe(1);
        expect(layout.matrixWidth, `${tag} 波段卡不横向滚动`).toBeLessThanOrEqual(
          layout.matrixPanelWidth + 1,
        );
      } else {
        expect(layout.theadPosition, tag).not.toBe("absolute");
        expect(layout.readCols, tag).toBe(2);
      }
      expect(layout.boundaryCols, `${tag} 边界块列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.handoffLabel, tag).not.toBe("none");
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
  test(`现代风频率协调：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openCoordination(page, { theme, locale });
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

test("像素风频率协调：保留旧版七张内容卡与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/coordination");
  await expect(page.getByRole("heading", { level: 1, name: "频率协调" })).toBeVisible();
  await expect(page.locator(".md-co-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("频率协调");
  expect(mainText).toContain("IARU 分区 · 协调层级 · 申请与干扰处理");
  expect(mainText).toContain(CONCEPTS[0][1]);
  expect(mainText).toContain(BANDS[0][1]);

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Coordinación de frecuencias");
  await expect(page.locator("main")).toContainText(dict("es")(CONCEPTS[1][0]));
  await expect(page.locator(".md-co-page")).toHaveCount(0);
});
