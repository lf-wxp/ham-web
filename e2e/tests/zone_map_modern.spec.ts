import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 CQ / ITU 分区地图（`/zone-map`，S9 分区台 ZONE PLOTTER）。
 *
 * 覆盖：页头派生总量（340 实体 · 40 CQ / 90 ITU · 5 + 36 空区）与近似标签 / 形状注、分区台
 * 工具条（制式切换、搜索、定位、清除、已定位徽标、内联错误）、地图（共享 MapView +
 * ZoneOverlay：选中提亮 / 其余压暗、定位金边与脉冲、悬停实体气泡、光标经纬度、失败重试）、
 * 右侧读数栏（未选 / 已选 / 空区、实体行）、40 / 90 格标尺（空区斜纹、roving tabindex、
 * 方向键）、常识与要点、三语 × 多档宽度不溢出、深浅色 axe 扫描；像素风保留旧版三张卡，
 * 只做冒烟。
 */

type Locale = "zh" | "en" | "es";

const LOCALES: readonly Locale[] = ["zh", "en", "es"];

const CONCEPTS: ReadonlyArray<readonly [string, string]> = [
  ["CQ 分区", "全世界划分为 40 个 CQ 分区，是 WAZ（通联全部 CQ 分区）奖状与竞赛交换信息的基础。"],
  ["ITU 分区", "全世界划分为 90 个 ITU 分区，源自国际电信联盟的频率与呼号管理划分。"],
  [
    "中国所在分区",
    "中国大陆横跨 CQ 23 / 24 区与 ITU 33、42–44 区（西部含 33 区）；香港、澳门、台湾各有自己的分区。",
  ],
  ["与 DXCC 的区别", "DXCC 实体是奖状单位（政治 / 地理划分），分区是地理带的编号，二者并不一一对应。"],
  [
    "地图的近似性",
    "本图按每个 DXCC 实体的主分区着色；俄罗斯、美国、中国等横跨多个分区的大国会被整体归入一个分区。",
  ],
];

const TIPS = [
  "竞赛中常需交换 CQ 分区号，可在「呼号知识」页输入呼号直接读出。",
  "WAZ 奖状要求通联全部 40 个 CQ 分区；用本图对照日志查看缺口。",
  "跨分区的大国以主分区编号为准，边境操作时以执照与本地约定为准。",
  "ITU 分区常用于频率协调与官方文书，日常通联交换的通常是 CQ 分区。",
];

/** 各语种译文最长的实体（用中文原名检索，断言译文徽标在窄屏不裁切）。 */
const LONG_ENTITY: Record<Locale, { query: string; shown: string }> = {
  zh: { query: "特里斯坦-达库尼亚与戈夫岛", shown: "特里斯坦-达库尼亚与戈夫岛" },
  en: { query: "马耳他骑士团", shown: "Sovereign Military Order of Malta" },
  es: { query: "英属塞浦路斯基地区", shown: "Bases Soberanas del Reino Unido (Chipre)" },
};

const CJK_ONLY = /\p{Script=Han}/u;

type Entry = string | { one?: string; other: string };

function loadJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(__dirname, path), "utf8")) as T;
}

/** 界面词条（按 CLDR 选 one / other，复数词条按 count 取变体）。 */
function ui(locale: Locale): (key: string, count?: number) => string {
  const data = loadJson<Record<string, Entry>>(`../../data/i18n/${locale}/knowledge.json`);
  return (key, count = 2) => {
    const value = data[key];
    if (value === undefined) throw new Error(`缺少词条：${key}（${locale}）`);
    if (typeof value === "string") return value;
    return count === 1 ? (value.one ?? value.other) : value.other;
  };
}

function uiDomain(locale: Locale, domain: string): (key: string, count?: number) => string {
  const data = loadJson<Record<string, Entry>>(`../../data/i18n/${locale}/${domain}.json`);
  return (key, count = 2) => {
    const value = data[key];
    if (value === undefined) throw new Error(`缺少词条：${key}（${locale} / ${domain}）`);
    if (typeof value === "string") return value;
    return count === 1 ? (value.one ?? value.other) : value.other;
  };
}

/** 知识库译文（中文原文 → 译文）；`zone.json` 与 `dxcc.json` 按运行时同一口径。 */
function dict(locale: Locale, file: "zone" | "dxcc"): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data = loadJson<Record<string, string>>(`../../data/knowledge-i18n/${locale}/${file}.json`);
  return (zh) => {
    if (!CJK_ONLY.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale}/${file} 译文：${zh}`);
    return hit;
  };
}

function fill(template: string, args: Array<string | number>): string {
  let i = 0;
  return template.replace(/\{\}/g, () => String(args[i++] ?? "{}"));
}

const PANELS = ["#md-zn-concepts", "#md-zn-tips"];

async function openZoneMap(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light"; path?: string } = {},
) {
  const { locale = "zh", theme = "dark", path = "/zone-map" } = opts;
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto(path);
  await expect(page.locator(".md-zn-page")).toBeVisible();
  const t = ui(locale);
  const counts = fill(t("knowledge.zn-head-count"), [340, 40, 90, 5, 36]);
  await expect(page.locator(".md-zn-count")).toHaveText(counts);
  await expect(page.locator(".md-zn-cell").first()).toBeAttached();
  // 边界二进制的形状计数就绪后才出现（缓存命中也要等首帧后交付）。
  await expect(page.locator(".md-zn-head-note")).toHaveText(
    fill(t("knowledge.zn-shape-note"), [174, 166]),
  );
  await expect(page.locator("svg[data-map-svg]")).toBeVisible();
  await expect(page.locator(".md-zn-panel")).toHaveCount(2);
  if (locale !== "zh") {
    await expect
      .poll(
        () => page.locator(".md-zn-concept-def").first().evaluate((el) => el.textContent || ""),
        { message: `${locale} 知识库词典到达` },
      )
      .not.toMatch(CJK_ONLY);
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

async function selectCell(page: Page, grid: "cq" | "itu", zone: number) {
  await page.locator(`[data-zn-grid="${grid}"] .md-zn-cell[data-zone="${zone}"]`).click();
}

/** 把 token 也交给浏览器解析，避免拿十六进制字面量和计算后的 rgb 字符串比较。 */
async function expectStroke(region: Locator, token: string) {
  const color = await region.evaluate((node, name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    node.closest(".md-zn-map")!.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, token);
  await expect(region).toHaveCSS("stroke", color);
}

function clippedZones(cells: Locator) {
  return cells.evaluateAll((items) =>
    items.filter((cell) => {
      const box = cell.getBoundingClientRect();
      return [".md-zn-cell-no", ".md-zn-cell-count"].some((selector) => {
        const text = cell.querySelector(selector)!.getBoundingClientRect();
        return !text.width || !text.height || text.left < box.left + 1 || text.right > box.right - 1 ||
          text.top < box.top + 1 || text.bottom > box.bottom - 1;
      });
    }).map((cell) => cell.getAttribute("data-zone")),
  );
}

async function expectRulerFits(page: Page, grid: "cq" | "itu") {
  const cells = page.locator(`[data-zn-grid="${grid}"] [data-zn-cell]`);
  await expect(cells).toHaveCount(grid === "cq" ? 40 : 90);
  const clipped = await clippedZones(cells);
  expect(clipped, `${grid} ${page.viewportSize()!.width}px 标尺裁切`).toEqual([]);
}

test("标尺裁切检测：区分正常格、计数右溢和编号上溢", async ({ page }) => {
  await page.setContent(`
    <style>
      div { width: 80px; padding: 5px; overflow: hidden; border: 1px solid }
      span { display: inline-block }
      [data-zone="2"] .md-zn-cell-count { transform: translateX(90px) }
      [data-zone="3"] .md-zn-cell-no { transform: translateY(-10px) }
    </style>
    ${[1, 2, 3].map((zone) => `<div data-zone="${zone}">
      <span class="md-zn-cell-no">0${zone}</span><span class="md-zn-cell-count">29</span>
    </div>`).join("")}
  `);
  expect(await clippedZones(page.locator("[data-zone]"))).toEqual(["2", "3"]);
});

test("现代风分区地图：页头、分区台、地图 + 读数栏与分区标尺", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openZoneMap(page);
  const t = ui("zh");

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "map");
  const title = page.getByRole("heading", { level: 1, name: "CQ / ITU 分区地图" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / ZONE PLOTTER");
  await expect(page.locator(".md-zn-title-en")).toHaveText("ZONE PLOTTER");
  await expect(page.locator(".md-zn-count")).toHaveText("340 实体 · 40 CQ / 90 ITU · 5 + 36 空区");
  await expect(page.locator(".md-lede")).toHaveText(t("knowledge.zn-subtitle"));
  const scope = page.locator(".md-zn-scope");
  await expect(scope.locator("a")).toHaveText(["呼号知识", "DX 奖状"]);
  expect(
    await scope.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
  ).toEqual(["/callsign", "/awards"]);
  await expect(page.locator(".md-zn-head-tags .md-badge")).toHaveText(["近似着色"]);
  await expect(page.locator(".md-zn-head-note")).toHaveText("174 个实体有边界 · 166 个只标中心点");
  // 右栏容器只由 ModernInstrumentHead 包一层，组件根节点不再套同名类。
  await expect(page.locator(".md-zn-head-side")).toHaveCount(1);
  await expect(page.locator(".md-zn-head-side > .md-zn-head-tags")).toHaveCount(1);
  // 设计期签名徽标与示例标签不进产品页。
  for (const forbidden of ["SIG · MAP", "STATIC · 编译期", "示例 · CQ 25"]) {
    await expect(page.locator("#route-content")).not.toContainText(forbidden);
  }

  // 分区台：一块面板装工具条 / 地图 + 读数 / 标尺。
  await expect(page.locator("#md-zn-console")).toBeVisible();
  await expect(page.locator(".md-zn-console-kicker")).toHaveText("分区台 / ZONE PLOTTER");
  await expect(page.getByRole("heading", { level: 2, name: "一张图，两条读数" })).toBeVisible();
  await expect(page.locator(".md-zn-console-meta .md-badge")).toHaveText(["CQ 40 / ITU 90", "340 实体"]);

  const mode = page.getByRole("group", { name: "分区制式" });
  await expect(mode.locator(".md-zn-mode-name")).toHaveText(["CQ 分区", "ITU 分区"]);
  await expect(mode.locator(".md-zn-mode-count")).toHaveText(["40", "90"]);
  await expect(mode.getByRole("button", { name: /CQ 分区/ })).toHaveAttribute("aria-pressed", "true");
  await expect(mode.getByRole("button", { name: /ITU 分区/ })).toHaveAttribute("aria-pressed", "false");
  const input = page.getByRole("searchbox", { name: "呼号或实体名" });
  await expect(input).toHaveAttribute("placeholder", "呼号或实体名（如 BG4XYZ、日本）");
  await expect(page.locator(".md-zn-hint")).toHaveText("支持呼号或中文实体名 · Enter 定位");
  await expect(page.locator(".md-zn-tool-count")).toHaveText("340 实体 · 174 边界 / 166 中心点");
  await expect(page.getByRole("button", { name: "定位", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "清除", exact: true })).toBeVisible();

  const map = page.getByRole("img", { name: /^CQ \/ ITU 分区世界地图/ });
  await expect(map).toBeVisible();
  await expect(page.locator("[data-map-zoom] button").first()).toHaveCSS("width", "24px");
  await expect(page.locator(".md-zn-hud-mode")).toHaveText("CQ · 40 ZONES");
  await expect(page.locator(".md-zn-hud-coords")).toContainText("光标");
  await expect(page.locator(".md-zn-hud-sel")).toHaveCount(0);
  await expect(page.locator(".md-zn-map-caption")).toHaveText(
    uiDomain("zh", "radio")("radio.coloured-by-primary-zone"),
  );

  // 标尺：40 / 90 格全部列出（含空区），只有当前制式显示。
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell')).toHaveCount(40);
  await expect(page.locator('[data-zn-grid="itu"] .md-zn-cell')).toHaveCount(90);
  await expect(page.locator('[data-zn-grid="cq"]')).toBeVisible();
  await expect(page.locator('[data-zn-grid="itu"]')).toBeHidden();
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-empty="1"]')).toHaveCount(5);
  await expect(page.locator('[data-zn-grid="itu"] .md-zn-cell[data-empty="1"]')).toHaveCount(36);
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="25"]')).toHaveAttribute(
    "aria-label",
    "CQ 25 区 · 3 个 DXCC 实体",
  );
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="2"]')).toHaveAttribute(
    "aria-label",
    "CQ 02 区 · 空分区",
  );
  await expect(page.locator(".md-zn-ruler-key")).toContainText("色相 = 分区序号");
  await expect(page.locator(".md-zn-ruler-key")).toContainText("斜纹 = 空分区");
  await expect(page.locator(".md-zn-ruler-meta")).toHaveText("CQ · 40 格 · 35 含实体 / 5 空");
  await expect(page.locator(".md-zn-ruler-foot")).toHaveText(
    "点格子选分区；空区（CQ 02 / 03 / 04 / 18 / 19）照样列出，读数为 0 也不隐藏。",
  );

  // 读数栏：默认未选，读数栏固定在地图右侧（316px）。
  expect(Math.round((await page.locator(".md-zn-rail").boundingBox())!.width)).toBe(316);
  await expect(page.locator(".md-zn-rail-state")).toHaveText("待选择");
  await expect(page.locator(".md-zn-prompt-title")).toHaveText("选择一条分区");
  await expect(page.locator(".md-zn-prompt-copy")).toHaveText(t("knowledge.zn-prompt-copy"));
  await expect(page.locator(".md-zn-prompt-hint")).toHaveText("CQ 40 / ITU 90 · 340 实体");
  await expect(page.locator(".md-zn-live")).toHaveText("未选分区");

  // 点标尺 CQ 25：读数栏、地图、标尺与 HUD 四处同号。
  await selectCell(page, "cq", 25);
  await expect(page.locator(".md-zn-rail-state")).toHaveText("已锁定");
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await expect(page.locator(".md-zn-readout-label")).toHaveText("CQ 分区");
  await expect(page.locator(".md-zn-readout-count")).toHaveText("3 个 DXCC 实体");
  await expect(page.locator(".md-zn-detail")).toHaveText("主分区着色 · 同区 3 个实体");
  await expect(page.locator(".md-zn-ent")).toHaveCount(3);
  await expect(page.locator(".md-zn-ent-name")).toHaveText(["日本", "朝鲜", "韩国"]);
  await expect(page.locator(".md-zn-ent-sub")).toHaveText([
    "CQ 25 · ITU 45",
    "CQ 25 · ITU 44",
    "CQ 25 · ITU 44",
  ]);
  await expect(page.locator(".md-zn-hud-sel")).toHaveText("CQ 25 3 实体");
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="25"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".md-zn-live")).toHaveText("CQ 25 区，3 个 DXCC 实体");
  expect(await page.locator('[data-zn-on="1"]').count()).toBeGreaterThan(0);
  expect(await page.locator('[data-zn-dim="1"]').count()).toBeGreaterThan(0);
  expect(
    await page
      .locator(".md-zn-bar i")
      .evaluate((el) => parseFloat((el as HTMLElement).style.width)),
  ).toBeGreaterThan(0);

  // 切制式：无定位时清空选中（CQ 25 ≠ ITU 25），标尺 / HUD 跟着切。
  await mode.getByRole("button", { name: /ITU 分区/ }).click();
  await expect(mode.getByRole("button", { name: /ITU 分区/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".md-zn-prompt")).toBeVisible();
  await expect(page.locator(".md-zn-hud-mode")).toHaveText("ITU · 90 ZONES");
  await expect(page.locator('[data-zn-grid="itu"]')).toBeVisible();
  await expect(page.locator('[data-zn-grid="cq"]')).toBeHidden();
  await expect(page.locator(".md-zn-ruler-meta")).toHaveText("ITU · 90 格 · 54 含实体 / 36 空");
  await expect(page.locator(".md-zn-ruler-foot")).toHaveText(
    "点格子选分区；36 个 ITU 空区（如 02 / 03 / 04 / 06 / 07）照样列出，读数为 0 也不隐藏。",
  );

  // 空分区：大号 25 + 0 实体 + 空区说明；地图不整图压暗。
  await selectCell(page, "itu", 25);
  await expect(page.locator(".md-zn-rail-state")).toHaveText("空分区");
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await expect(page.locator(".md-zn-readout-count")).toHaveText("0 个 DXCC 实体");
  await expect(page.locator(".md-zn-blank")).toContainText("这个分区没有 DXCC 实体");
  await expect(page.locator(".md-zn-blank")).toContainText(t("knowledge.zn-blank-copy"));
  await expect(page.locator(".md-zn-detail")).toHaveText("该分区在 340 个 DXCC 实体里没有样本");
  await expect(page.locator(".md-zn-ents")).toBeHidden();
  await expect(page.locator('[data-zn-dim="1"]')).toHaveCount(0);
  await expect(page.locator('[data-zn-on="1"]')).toHaveCount(0);
  await expect(page.locator(".md-zn-live")).toHaveText("ITU 25 区，0 个 DXCC 实体");

  // 常识与要点（逐字来自 core，经知识库词典）。
  await revealAll(page);
  await expect(page.locator("#md-zn-concepts .md-panel-head-title")).toHaveText("分区常识 / CONCEPTS");
  await expect(page.locator("#md-zn-concepts .md-panel-head-meta")).toHaveText("5 条");
  await expect(page.locator(".md-zn-concept")).toHaveCount(5);
  await expect(page.locator(".md-zn-concept-term")).toHaveText(
    CONCEPTS.map(([term], index) =>
      index === CONCEPTS.length - 1 ? `${term}${t("knowledge.zn-approx-badge")}` : term,
    ),
  );
  await expect(page.locator(".md-zn-concept-def")).toHaveText(CONCEPTS.map(([, def]) => def));
  await expect(page.locator('.md-zn-concept[data-flag="caution"]')).toHaveCount(1);
  await expect(page.locator('.md-zn-concept[data-flag="caution"] .md-badge')).toHaveText("本图口径");
  await expect(page.locator("#md-zn-tips .md-panel-head-title")).toHaveText("使用要点 / FIELD NOTES");
  await expect(page.locator("#md-zn-tips .md-panel-head-meta")).toHaveText("4 条要点");
  await expect(page.locator(".md-zn-tip-row p")).toHaveText(TIPS);
  await expect(page.locator(".md-zn-caveat")).toContainText(
    "空分区不是错误：CQ 5 个、ITU 36 个分区在 340 个实体里没有样本；标尺照样列出，读数写 0。",
  );
  for (const forbidden of ["照录", "取自 core", "路由外壳", "本板"]) {
    await expect(page.locator(".md-zn-page")).not.toContainText(forbidden);
  }
});

test("现代风分区地图：定位、错误、清除、地图点选、悬停与键盘", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openZoneMap(page);

  // 定位成功：徽标带分区号、地图居中 + 金色脉冲、实体行 aria-pressed。
  await page.locator("#md-zn-q").fill("日本");
  await page.locator("#md-zn-q").press("Enter");
  await expect(page.locator(".md-zn-hit")).toContainText("已定位 · 日本");
  await expect(page.locator(".md-zn-hit")).toContainText("CQ 25");
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await expect(page.locator('[data-zn-cell][tabindex="0"]')).toHaveAttribute("data-zone", "25");
  await expect(page.locator(".md-zn-ent[data-dxcc='339']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-zn-marker]")).toHaveCount(3);
  await expect.poll(() => page.locator("svg[data-map-svg]").first().getAttribute("viewBox")).not.toBe(
    "0.00 0.00 720.00 360.00",
  );

  // 有定位时切制式跟着实体换到 ITU 45。
  await page.getByRole("group", { name: "分区制式" }).getByRole("button", { name: /ITU 分区/ }).click();
  await expect(page.locator(".md-zn-no")).toHaveText("45");
  await expect(page.locator('[data-zn-cell][tabindex="0"]')).toHaveAttribute("data-zone", "45");
  await expect(page.locator(".md-zn-readout-label")).toHaveText("ITU 分区");
  await expect(page.locator(".md-zn-hit")).toContainText("ITU 45");
  await expect(page.locator(".md-zn-ent[data-dxcc='339'] .md-zn-ent-sub")).toHaveText("ITU 45 · CQ 25");

  // 标尺选到别的分区：撤掉旧定位并复位视图。
  await selectCell(page, "itu", 44);
  await expect(page.locator(".md-zn-hit")).toHaveCount(0);
  await expect(page.locator(".md-zn-no")).toHaveText("44");
  await expect(page.locator("svg[data-map-svg]").first()).toHaveAttribute(
    "viewBox",
    "0.00 0.00 720.00 360.00",
  );

  // 未找到：内联 role=alert + aria-invalid，撤掉旧徽标；输入即清除错误。
  await page.getByRole("group", { name: "分区制式" }).getByRole("button", { name: /CQ 分区/ }).click();
  await page.locator("#md-zn-q").fill("日本");
  await page.getByRole("button", { name: "定位", exact: true }).click();
  await expect(page.locator(".md-zn-hit")).toContainText("日本");
  await page.locator("#md-zn-q").fill("QQQQQQ");
  await page.getByRole("button", { name: "定位", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("未找到「QQQQQQ」");
  await expect(page.locator("#md-zn-q")).toHaveAccessibleDescription(/未找到「QQQQQQ」/);
  await expect(page.locator("#md-zn-q")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(".md-zn-hit")).toHaveCount(0);
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await page.locator("#md-zn-q").fill("Q");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("#md-zn-q")).toHaveAccessibleDescription(ui("zh")("knowledge.zn-search-hint"));
  await expect(page.locator("#md-zn-q")).not.toHaveAttribute("aria-invalid", "true");

  // 清除：输入 / 错误 / 定位 / 选中 / 视图一起回到初态。
  await page.locator("#md-zn-q").fill("日本");
  await page.locator("#md-zn-q").press("Enter");
  await expect(page.locator(".md-zn-hit")).toBeVisible();
  await page.getByRole("button", { name: "清除", exact: true }).click();
  await expect(page.locator("#md-zn-q")).toHaveValue("");
  await expect(page.locator(".md-zn-prompt")).toBeVisible();
  await expect(page.locator('[data-zn-cell][tabindex="0"]')).toHaveAttribute("data-zone", "1");
  await expect(page.locator(".md-zn-hit")).toHaveCount(0);
  await expect(page.locator("[data-zn-marker]")).toHaveCount(0);
  await expect(page.locator("svg[data-map-svg]").first()).toHaveAttribute(
    "viewBox",
    "0.00 0.00 720.00 360.00",
  );

  // 地图点选中国（318）：命中实体并选中 CQ 24；再点实体行可居中同一实体。
  const china = page
    .locator('svg[data-map-svg] g[transform="translate(0 0)"] polygon[data-key="318"]')
    .first();
  await expect(china).toBeAttached();
  await china.click();
  await expect(page.locator(".md-zn-hit")).toContainText("已定位 · 中国");
  await expect(page.locator(".md-zn-no")).toHaveText("24");
  await expect(page.locator(".md-zn-readout-count")).toHaveText("5 个 DXCC 实体");
  await expect(page.locator(".md-zn-ent[data-dxcc='318']")).toHaveAttribute("aria-pressed", "true");

  // 悬停：实体气泡 + 光标经纬度；离开地图恢复。
  const box = (await china.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator(".md-zn-tip")).toContainText("中国");
  await expect(page.locator(".md-zn-tip")).toContainText("CQ 24 · ITU 44");
  await expect(page.locator(".md-zn-hud-coords b")).toHaveText(/\d+\.\d°[NS] \d+\.\d°[EW]/);
  await page.mouse.move(4, 4);
  await expect(page.locator(".md-zn-tip")).toHaveCount(0);
  await expect(page.locator(".md-zn-hud-coords b")).toHaveText("—");

  // 实体行：点一下把地图居中到该实体。
  await page.getByRole("button", { name: "清除", exact: true }).click();
  await selectCell(page, "cq", 25);
  await page.locator(".md-zn-ent[data-dxcc='339']").click();
  await expect(page.locator(".md-zn-ent[data-dxcc='339']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".md-zn-hit")).toContainText("已定位 · 日本");
  await expect.poll(() => page.locator("svg[data-map-svg]").first().getAttribute("viewBox")).not.toBe(
    "0.00 0.00 720.00 360.00",
  );

  // 标尺键盘：roving tabindex；方向键按 10 / 15 列移动，Home / End 到首尾，Enter 选中。
  await page.getByRole("button", { name: "清除", exact: true }).click();
  const cqFirst = page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="1"]');
  await expect(page.locator('[data-zn-grid="cq"] [tabindex="0"]')).toHaveCount(1);
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="1"]')).toHaveAttribute(
    "tabindex",
    "0",
  );
  await cqFirst.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="2"]')).toBeFocused();
  await expect(page.locator('[data-zn-grid="cq"] [tabindex="0"]')).toHaveCount(1);
  await expect(page.locator(".md-zn-prompt")).toBeVisible();
  await selectCell(page, "cq", 25);
  await expect(page.locator('[data-zn-cell][tabindex="0"]')).toHaveAttribute("data-zone", "25");
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await page.keyboard.press("End");
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="40"]')).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="11"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".md-zn-no")).toHaveText("11");
  await expect(page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="11"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  // ITU 桌面 15 列：01 向下是 16。
  await page.getByRole("group", { name: "分区制式" }).getByRole("button", { name: /ITU 分区/ }).click();
  await page.locator('[data-zn-grid="itu"] .md-zn-cell[data-zone="1"]').focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-zn-grid="itu"] .md-zn-cell[data-zone="16"]')).toBeFocused();

  // `?q=` 打开时自动定位一次并居中。
  await page.goto("/zone-map?q=JA1AA");
  await expect(page.locator(".md-zn-hit")).toContainText("已定位 · 日本");
  await expect.poll(() => page.locator("svg[data-map-svg]").first().getAttribute("viewBox")).not.toBe(
    "0.00 0.00 720.00 360.00",
  );
});

test("现代风分区地图：指针点选、拖拽、实际描边与脉冲离屏暂停", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 740 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openZoneMap(page);
  const svg = page.locator("svg[data-map-svg]");
  const tile = svg.locator('g[transform="translate(0 0)"]');
  const china = tile.locator('polygon[data-key="318"]').first();
  const dot = tile.locator('circle[data-key="47"]').first();
  await expectStroke(china, "--md-bg");
  await expectStroke(dot, "--md-bg");
  await selectCell(page, "cq", 24);
  await expectStroke(china, "--md-accent");
  await china.hover();
  await expectStroke(china, "--md-fg");
  const box = (await china.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const initial = await svg.getAttribute("viewBox");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 35, y, { steps: 5 });
  await expect(svg).not.toHaveAttribute("viewBox", initial!);
  // 回到按下位置再松开也属于拖拽。用真实点击圆点作后续正向对照。
  await page.mouse.move(x, y, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator(".md-zn-hit")).toHaveCount(0);
  await page.locator("[data-map-zoom] button").last().click();
  await dot.click();
  await expect(page.locator(".md-zn-hit")).toContainText("复活节岛");
  await expect(dot).toHaveAttribute("r", "3");
  await page.mouse.move(4, 4);
  await expectStroke(dot, "--md-gold");
  await china.click();
  await page.mouse.move(4, 4);
  await expectStroke(china, "--md-gold");

  const map = page.locator(".md-zn-map");
  const ring = tile.locator("[data-zn-ring]");
  await expect(ring).toHaveCSS("animation-name", "md-zn-pulse");
  await expect(ring).toHaveCSS("animation-play-state", "running");
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(map).not.toBeInViewport();
  await expect(ring).toHaveCSS("animation-play-state", "paused");
  await map.scrollIntoViewIfNeeded();
  await expect(ring).toHaveCSS("animation-play-state", "running");
});

test.describe("触屏地图", () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 900 } });

  test("现代风分区地图：双指缩放不误选，单指轻触可点选", async ({ page }) => {
    await openZoneMap(page);
    const svg = page.locator("svg[data-map-svg]");
    const china = svg.locator('g[transform="translate(0 0)"] polygon[data-key="318"]').first();
    await svg.scrollIntoViewIfNeeded();
    const box = (await china.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const fingers = (gap: number) => [{ x, y, id: 1 }, { x: x - gap, y, id: 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: fingers(40) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: fingers(100) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach();
    await expect.poll(() => svg.evaluate((el) => (el as SVGSVGElement).viewBox.baseVal.width)).toBeLessThan(720);
    await expect(page.locator(".md-zn-prompt")).toBeVisible();
    await page.locator("[data-map-zoom] button").last().tap();
    await china.tap();
    await expect(page.locator(".md-zn-hit")).toContainText("已定位 · 中国");
  });
});

test("现代风分区地图：加载失败时给出重试且读数 / 标尺仍可用", async ({ page }) => {
  let requests = 0;
  await page.route("**/dxcc-entities.bin", async (route) => {
    requests += 1;
    if (requests === 1) await route.abort();
    else await route.continue();
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/zone-map");
  await expect(page.locator(".md-zn-map--failed")).toContainText("边界数据加载失败");
  await expect(page.locator(".md-zn-head-note")).toHaveText("340 实体");
  // 失败时读数栏与标尺仍可用。
  await selectCell(page, "cq", 25);
  await expect(page.locator(".md-zn-no")).toHaveText("25");
  await expect(page.locator(".md-zn-ent")).toHaveCount(3);
  await page.getByRole("button", { name: "重试", exact: true }).click();
  await expect(page.locator("svg[data-map-svg]")).toBeVisible();
  await expect(page.locator(".md-zn-head-note")).toHaveText("174 个实体有边界 · 166 个只标中心点");
  expect(requests).toBe(2);
});

test("现代风分区地图：原地切换语言时标题、复数与译文内容同步更新", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openZoneMap(page);
  await selectCell(page, "cq", 25);
  await expect(page.locator(".md-zn-no")).toHaveText("25");

  await page.locator("#md-zn-q").fill("QQQQQQ");
  await page.locator("#md-zn-q").press("Enter");
  await expect(page.locator("#md-zn-hint")).toContainText("未找到");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    const t = ui(locale);
    await expect(page.locator("#md-zn-hint")).toHaveText(
      fill(t("knowledge.zn-error-not-found"), ["QQQQQQ"]),
    );
    const zoneDict = dict(locale, "zone");
    const dxccDict = dict(locale, "dxcc");
    await expect(page.locator("h1")).toHaveText(
      locale === "en" ? "CQ / ITU Zone Map" : "Mapa de zonas CQ / ITU",
    );
    await expect(page.locator(".md-zn-count")).toHaveText(
      fill(t("knowledge.zn-head-count"), [340, 40, 90, 5, 36]),
    );
    await expect(page.locator(".md-zn-readout-count")).toHaveText(
      ui(locale)("knowledge.zn-entity-count", 3).replace("{}", "3"),
    );
    // kt_tracked 正文与实体名随语言包更新。
    await expect(page.locator(".md-zn-concept-term").first()).toHaveText(
      zoneDict(CONCEPTS[0][0]),
    );
    await expect(page.locator(".md-zn-ent-name")).toHaveText([
      dxccDict("日本"),
      dxccDict("朝鲜"),
      dxccDict("韩国"),
    ]);
    await expect(page.locator(".md-zn-hud-sel")).toContainText(
      ui(locale)("knowledge.zn-count-entities", 3).replace("{}", "3"),
    );
    await expect
      .poll(() =>
        page
          .locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="25"]')
          .getAttribute("aria-label"),
      )
      .toBe(fill(ui(locale)("knowledge.zn-cell-aria", 3), ["CQ", "25", "3"]));
  }
});

for (const locale of LOCALES) {
  test(`现代风分区地图：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openZoneMap(page, { locale });
    const t = ui(locale);
    const zoneDict = dict(locale, "zone");
    const dxccDict = dict(locale, "dxcc");
    const radio = uiDomain(locale, "radio");
    const common = uiDomain(locale, "common");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: { zh: "CQ / ITU 分区地图", en: "CQ / ITU Zone Map", es: "Mapa de zonas CQ / ITU" }[locale],
      }),
    ).toBeVisible();
    await expect(page.locator(".md-zn-count")).toHaveText(
      fill(t("knowledge.zn-head-count"), [340, 40, 90, 5, 36]),
    );
    await expect(page.locator(".md-zn-head-note")).toHaveText(
      fill(t("knowledge.zn-shape-note"), [174, 166]),
    );
    await expect(page.locator(".md-zn-scope a")).toHaveText([
      uiDomain(locale, "tools")("tools.callsign-knowledge"),
      uiDomain(locale, "shell")("shell.dx-awards"),
    ]);
    await expect(page.locator(".md-lede")).toHaveText(t("knowledge.zn-subtitle"));
    await expect(page.locator(".md-zn-map-caption")).toHaveText(radio("radio.coloured-by-primary-zone"));
    await expect(page.locator(".md-zn-tool-count")).toHaveText(
      fill(t("knowledge.zn-foot-counts"), [340, 174, 166]),
    );
    await expect(page.locator(".md-zn-hit")).toHaveCount(0);
    await expect(page.locator(".md-zn-prompt-hint")).toHaveText(
      fill(t("knowledge.zn-prompt-hint"), [40, 90, 340]),
    );
    // HUD 含中文标签走 3xs token：中文 12px，拉丁界面 10px。
    const hudSize = locale === "zh" ? "12px" : "10px";
    expect(
      await page.locator(".md-zn-hud-coords").evaluate((el) => getComputedStyle(el).fontSize),
    ).toBe(hudSize);

    const search = page.locator("#md-zn-q");
    await search.press("Enter");
    await expect(search).toHaveAccessibleDescription(t("knowledge.zn-error-empty"));
    const examples = locale === "zh" ? [["BG4XYZ", "318"], ["日本", "339"]] : [["JA1AA", "339"]];
    for (const [example, dxcc] of examples) {
      await expect(search).toHaveAttribute("placeholder", new RegExp(example));
      await search.fill(example);
      await search.press("Enter");
      await expect(page.locator(`.md-zn-ent[data-dxcc="${dxcc}"]`)).toHaveAttribute("aria-pressed", "true");
    }
    await page.locator(".md-zn-clear").click();

    // 选 CQ 25：实体名与计数走三语词典 / 复数变体。
    await selectCell(page, "cq", 25);
    await expect(page.locator(".md-zn-ent-name")).toHaveText([
      dxccDict("日本"),
      dxccDict("朝鲜"),
      dxccDict("韩国"),
    ]);
    await expect(page.locator(".md-zn-ent-sub").first()).toHaveText(
      `${common("common.cq")} 25 · ${common("common.itu")} 45`,
    );
    await expect(page.locator(".md-zn-readout-count")).toHaveText(
      ui(locale)("knowledge.zn-entity-count", 3).replace("{}", "3"),
    );
    expect(
      await page.locator(".md-zn-hud-sel span").evaluate((el) => getComputedStyle(el).fontSize),
    ).toBe(hudSize);
    await expect(page.locator(".md-zn-ruler-meta")).toHaveText(
      fill(t("knowledge.zn-ruler-meta"), [
        common("common.cq"),
        40,
        35,
        5,
      ]),
    );
    await expect(page.locator(".md-zn-live")).toHaveText(
      fill(
        ui(locale)("knowledge.zn-live", 3),
        [common("common.cq"), "25", "3"],
      ),
    );
    await expect(page.locator(".md-zn-hud-mode")).toContainText(
      fill(t("knowledge.zn-hud-mode"), [common("common.cq"), 40]),
    );

    // 选 CQ 1（仅阿拉斯加 1 个实体）：单数词条随语言取 one 变体。
    await selectCell(page, "cq", 1);
    await expect(page.locator(".md-zn-readout-count")).toHaveText(
      ui(locale)("knowledge.zn-entity-count", 1).replace("{}", "1"),
    );
    await expect(page.locator(".md-zn-detail")).toHaveText(
      fill(ui(locale)("knowledge.zn-readout-detail", 1), [1]),
    );
    await expect(page.locator(".md-zn-hud-sel")).toHaveText(
      `${common("common.cq")} 01 ${ui(locale)("knowledge.zn-count-entities", 1).replace("{}", "1")}`,
    );
    await expect(page.locator(".md-zn-live")).toHaveText(
      fill(ui(locale)("knowledge.zn-live", 1), [common("common.cq"), "01", "1"]),
    );
    await expect(
      page.locator('[data-zn-grid="cq"] .md-zn-cell[data-zone="1"]'),
    ).toHaveAttribute(
      "aria-label",
      fill(ui(locale)("knowledge.zn-cell-aria", 1), [common("common.cq"), "01", "1"]),
    );

    await revealAll(page);
    await expect(page.locator(".md-zn-concept-term")).toHaveText(
      CONCEPTS.map(([term], index) =>
        index === CONCEPTS.length - 1
          ? `${zoneDict(term)}${t("knowledge.zn-approx-badge")}`
          : zoneDict(term),
      ),
    );
    await expect(page.locator(".md-zn-concept-def")).toHaveText(
      CONCEPTS.map(([, def]) => zoneDict(def)),
    );
    await expect(page.locator(".md-zn-tip-row p")).toHaveText(TIPS.map((tip) => zoneDict(tip)));
    await expect(page.locator(".md-zn-caveat")).toContainText(
      fill(t("knowledge.zn-caveat"), [5, 36, 340]),
    );
    await expect(page.locator(".md-zn-page")).not.toContainText("{}");
    await expect(page.locator(".md-zn-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-zn-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(CJK_ONLY);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      await expectRulerFits(page, "cq");
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (el: Element) => {
          const value = getComputedStyle(el).gridTemplateColumns;
          const repeat = /^repeat\((\d+),/.exec(value);
          return repeat ? Number(repeat[1]) : value.split(" ").filter(Boolean).length;
        };
        const map = q(".md-zn-map").getBoundingClientRect();
        const rail = q(".md-zn-rail").getBoundingClientRect();
        const mode = q(".md-zn-mode").getBoundingClientRect();
        const tools = q(".md-zn-tools").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: parseFloat(cs(".md-article-title").fontSize),
          workCols: cols(q(".md-zn-work")),
          notesCols: cols(q(".md-zn-notes")),
          headSideDir: cs(".md-zn-head-side").flexDirection,
          cqGridCols: cols(q('[data-zn-grid="cq"]')),
          ituGridCols: cols(q('[data-zn-grid="itu"]')),
          noSize: parseFloat(cs(".md-zn-no").fontSize),
          railBelowMap: rail.top >= map.bottom - 1,
          modeFull: mode.width >= tools.width - 30,
          headActionsBelow: q(".md-zn-head-side").getBoundingClientRect().top >
            q(".md-zn-scope").getBoundingClientRect().bottom,
        };
      });
      expect(layout.overflow, `${locale} ${width}px 横向溢出`).toBeLessThanOrEqual(0);
      expect(layout.titleSize, `${locale} ${width}px 标题字号`).toBe(
        width < 480 ? 24 : width < 720 ? 26 : 30,
      );
      expect(layout.workCols, `${locale} ${width}px 地图 / 读数栏列数`).toBe(width < 1024 ? 1 : 2);
      expect(layout.notesCols, `${locale} ${width}px 常识 / 要点列数`).toBe(width < 900 ? 1 : 2);
      expect(layout.headSideDir, `${locale} ${width}px 页头右栏方向`).toBe(
        width < 1024 ? "row" : "column",
      );
      expect(layout.cqGridCols, `${locale} ${width}px CQ 标尺列数`).toBe(10);
      expect(layout.ituGridCols, `${locale} ${width}px ITU 标尺列数`).toBe(width < 720 ? 10 : 15);
      expect(layout.noSize, `${locale} ${width}px 分区号字号`).toBe(
        width < 480 ? 52 : width < 720 ? 54 : 64,
      );
      expect(layout.railBelowMap, `${locale} ${width}px 读数栏位置`).toBe(width < 1024);
      expect(layout.modeFull, `${locale} ${width}px 制式分段占宽`).toBe(width < 720);
      expect(layout.headActionsBelow, `${locale} ${width}px 页头右栏在范围说明下方`).toBe(
        width < 1024,
      );
    }
    await page.locator(".md-zn-mode-btn").last().click();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await expectRulerFits(page, "itu");
    }
  });
}

for (const locale of LOCALES) {
  test(`现代风分区地图：${locale} 长实体名与长查询在窄屏不裁切`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 1000 });
    await openZoneMap(page, { locale });
    const { query, shown } = LONG_ENTITY[locale];
    const search = page.locator("#md-zn-q");
    await search.fill(query);
    await search.press("Enter");
    await expect(page.locator(".md-zn-hit")).toContainText(shown);
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const fit = await page.evaluate(() => {
        const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const hit = box(".md-zn-hit");
        const tools = box(".md-zn-tools");
        return { left: hit.left, right: hit.right, toolsLeft: tools.left, toolsRight: tools.right };
      });
      expect(fit.left, `${locale} ${width}px 徽标左缘`).toBeGreaterThanOrEqual(fit.toolsLeft - 1);
      expect(fit.right, `${locale} ${width}px 徽标右缘`).toBeLessThanOrEqual(fit.toolsRight + 1);
      await expect(page.locator(".md-zn-hit b")).toBeInViewport();
    }

    // 超长无空格查询：错误句折行留在分区台内，不裁切、不撑出页面。
    await search.fill("Q".repeat(80));
    await search.press("Enter");
    await expect(page.locator(".md-zn-error")).toContainText("QQQQ");
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const error = await page.evaluate(() => {
        const node = document.querySelector(".md-zn-error")!;
        const box = node.getBoundingClientRect();
        const panel = document.querySelector(".md-zn-console")!.getBoundingClientRect();
        return {
          right: box.right,
          consoleRight: panel.right,
          scrollWidth: node.scrollWidth,
          clientWidth: node.clientWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(error.right, `${locale} ${width}px 错误句右缘`).toBeLessThanOrEqual(
        error.consoleRight + 1,
      );
      expect(error.scrollWidth, `${locale} ${width}px 错误句自滚动`).toBeLessThanOrEqual(
        error.clientWidth + 1,
      );
      expect(error.overflow, `${locale} ${width}px 横向溢出`).toBeLessThanOrEqual(0);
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
  test(`现代风分区地图：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openZoneMap(page, { locale, theme });
    await selectCell(page, "cq", 25);
    if (width >= 1024) {
      const china = page
        .locator('svg[data-map-svg] g[transform="translate(0 0)"] polygon[data-key="318"]')
        .first();
      await china.click();
      await expect(page.locator(".md-zn-no")).toHaveText("24");
    }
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

test("像素风分区地图：保留旧版三张卡与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/zone-map");
  await expect(page.getByRole("heading", { level: 1, name: "CQ / ITU 分区地图" })).toBeVisible();
  await expect(page.locator(".md-zn-page")).toHaveCount(0);
  await expect(page.locator("main")).toContainText("图例（共 40 个分区，括号内为所含 DXCC 实体数）");
  await expect(page.locator("main")).toContainText("分区构成");
  await expect(page.locator(".pxl-chip").first()).toBeVisible();

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("Mapa de zonas CQ / ITU");
  await expect(page.locator(".md-zn-page")).toHaveCount(0);
});
