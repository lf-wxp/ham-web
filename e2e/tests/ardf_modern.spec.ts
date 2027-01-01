import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风 无线电测向 ARDF（`/ardf`，S9 方位台 BEARING DESK）。
 *
 * 覆盖：页头（眉标 / 猎狐后缀 / 3 组派生计数 / 范围说明三内链 / 300px 方位盘与两枚
 * 频段键）/ 01 测向链路（定义条 + 三节点 + 输出轴 + 脚注）/ 02 竞赛频段（两张
 * 频段牌）/ 03 交汇定位（方位账本 4 × 4 + 规则标签 + 读法四行 + 结果台六态 +
 * 几何示意）；三语 × 多档宽度零溢出与版式断言；原地切换语言；首帧分批挂载与占位；
 * 深浅色 axe；像素风旧版冒烟。
 */

const LOCALES = ["zh", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

type Entry = string | { one?: string; other: string };

function loadLocale(dir: string): Record<string, Entry> {
  const merged: Record<string, Entry> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

function loadBody(dir: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    Object.assign(merged, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return merged;
}

const UI: Record<Locale, Record<string, Entry>> = {
  zh: loadLocale(join(__dirname, "../../data/i18n/zh")),
  en: loadLocale(join(__dirname, "../../data/i18n/en")),
  es: loadLocale(join(__dirname, "../../data/i18n/es")),
};

const BODY: Record<Locale, Record<string, string>> = {
  zh: {},
  en: loadBody(join(__dirname, "../../data/knowledge-i18n/en")),
  es: loadBody(join(__dirname, "../../data/knowledge-i18n/es")),
};

function fill(text: string, args: string[]): string {
  let index = 0;
  return text.replace(/\{\}/g, () => args[index++] ?? "{}");
}

function rawEntry(locale: Locale, key: string): Entry {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return value;
}

function ui(locale: Locale, key: string): string {
  const value = rawEntry(locale, key);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

/** 单占位词条的骨架正则：数值部分用 `\d+` 匹配，不把解算结果写死进断言。 */
function uiRe(locale: Locale, key: string): RegExp {
  const skeleton = ui(locale, key)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\{\\\}/g, "\\d+");
  return new RegExp(`^${skeleton}$`);
}

function uiCount(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  if (typeof value === "string") return fill(value, [String(count)]);
  return fill((count === 1 ? value.one : undefined) ?? value.other, [String(count)]);
}

/** 知识库正文译文；未译的英文 / 缩写原样返回，残留汉字直接报错。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 页头分工链接的显示名（沿用壳层词条：射频安全 / 应急通信）。 */
function relatedName(locale: Locale, zh: string): string {
  if (zh === "SOTA / POTA") return "SOTA / POTA";
  if (zh === "射频安全") return ui(locale, "shell.rf-safety");
  return ui(locale, "shell.emergency-comms");
}

/** 三条围绕目标 (39.9, 116.4) 的方位线：各距目标 5 km、间隔 120°，无噪声时交回目标。 */
const BEARINGS = [
  { lat: "39.944969", lon: "116.400000", az: "180" },
  { lat: "39.877520", lon: "116.450750", az: "300" },
  { lat: "39.877520", lon: "116.349250", az: "60" },
];

const FIX_PLACEHOLDER = 480;

/** 让本地 / 发布环境都拿到同一份合并后的知识库词典（dev 产物没有它）。 */
async function routeKnowledge(page: Page) {
  await page.route("**/data/knowledge-i18n/*.json", (route) => {
    const lang = route.request().url().endsWith("/es.json") ? "es" : "en";
    void route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(BODY[lang]),
    });
  });
}

async function openArdf(
  page: Page,
  options: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const locale = options.locale ?? "zh";
  const theme = options.theme ?? "dark";
  await routeKnowledge(page);
  await page.addInitScript(({ locale, theme }) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", locale);
    localStorage.setItem("theme", theme);
  }, { locale, theme });
  await page.goto("/ardf");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-ardf-fix .md-ardf-line").first()).toBeVisible({
    timeout: 10_000,
  });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await settleFrames(page);
  await waitSettled(page);
}

/** 用控件 id 写入四行（与语言无关；空行清空三项，误差保留默认 2°）。 */
async function setRows(
  page: Page,
  rows: { lat: string; lon: string; az: string; sigma?: string }[],
) {
  for (let i = 0; i < 4; i++) {
    const n = i + 1;
    const row = rows[i] ?? { lat: "", lon: "", az: "" };
    await page.locator(`#ardf-${n}-lat`).fill(row.lat);
    await page.locator(`#ardf-${n}-lon`).fill(row.lon);
    await page.locator(`#ardf-${n}-az`).fill(row.az);
    if (row.sigma !== undefined) {
      await page.locator(`#ardf-${n}-sigma`).fill(row.sigma);
    }
  }
}

test("现代风 无线电测向 ARDF：页头方位盘、测向链路、竞赛频段与交汇定位", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openArdf(page);

  // 页头：身份、猎狐后缀、派生计数、副标题、范围说明与三内链、方位盘。
  await expect(page.getByRole("heading", { level: 1, name: "无线电测向 ARDF" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / DIRECTION FINDING");
  await expect(page.locator(".md-ardf-title-en")).toHaveText("猎狐 / FOX HUNTING");
  await expect(page.locator(".md-ardf-count")).toContainText("4 个概念");
  await expect(page.locator(".md-ardf-count")).toContainText("2 个频段");
  await expect(page.locator(".md-ardf-count")).toContainText("4 条方位线");
  await expect(page.locator(".md-lede")).toHaveText("业余无线电测向（ARDF）· 竞赛频段");
  const scope = page.locator(".md-ardf-scope");
  await expect(scope).toContainText("先听信号、再定方向、最后交汇");
  await expect(scope.locator("a")).toHaveText(["SOTA / POTA", "射频安全", "应急通信"]);
  expect(
    await scope.locator("a").evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
  ).toEqual(["/portable", "/safety", "/emcomm"]);

  const dial = page.locator(".md-ardf-dial");
  await expect(dial).toHaveAttribute("role", "group");
  await expect(dial).toHaveAttribute("aria-label", "方位盘与竞赛频段");
  await expect(page.locator(".md-ardf-dial-head")).toContainText("BEARING / 方位盘");
  const dialSvg = page.locator(".md-ardf-dial-svg");
  await expect(dialSvg).toHaveAttribute("role", "img");
  await expect(dialSvg).toHaveAttribute(
    "aria-label",
    "方位盘示意：外圈是 0 到 360 度刻度，0 度为正北、顺时针；三条方位线在盘中交汇，交汇点周围是放大的示意误差椭圆",
  );
  await expect(dialSvg).toHaveAttribute("viewBox", "0 0 260 212");
  await expect(dialSvg.locator(".md-ardf-dial-tick")).toHaveCount(12);
  await expect(dialSvg.locator(".md-ardf-dial-tick[data-major='1']")).toHaveCount(4);
  await expect(page.locator(".md-ardf-dial-bands b")).toHaveText(["2m", "80m"]);
  await expect(page.locator(".md-ardf-dial-bands i")).toHaveText(["144 MHz", "3.5 MHz"]);
  await expect(page.locator(".md-ardf-dial-note")).toHaveText(
    "方位盘示意 · 非实时读数 · 正北 0° 顺时针",
  );

  // 01 测向链路：定义条 + 三节点 + 输出轴 + 脚注。
  await expect(page.locator("#md-ardf-chain .md-panel-head-title")).toHaveText(
    "01 测向链路 / DF CHAIN",
  );
  await expect(page.locator("#md-ardf-chain .md-panel-head-meta")).toHaveText("4 个概念");
  await expect(page.locator(".md-ardf-chain-no")).toHaveText("01");
  await expect(page.locator(".md-ardf-chain-en")).toHaveText("THE SPORT");
  await expect(page.locator(".md-ardf-chain-main h3")).toHaveText("ARDF");
  await expect(page.locator(".md-ardf-chain-main p")).toHaveText(
    "Amateur Radio Direction Finding，业余无线电测向，俗称「猎狐」。",
  );
  await expect(page.locator(".md-ardf-fox b")).toHaveText("猎狐");
  await expect(page.locator(".md-ardf-fox span")).toHaveText("FOX HUNTING");
  await expect(page.locator(".md-ardf-node")).toHaveCount(3);
  expect(
    await page.locator(".md-ardf-node").evaluateAll((els) => els.map((el) => el.getAttribute("data-key"))),
  ).toEqual(["beacon", "antenna", "principle"]);
  await expect(page.locator(".md-ardf-node-no")).toHaveText(["02", "03", "04"]);
  await expect(page.locator(".md-ardf-node-en")).toHaveText([
    "HIDDEN TRANSMITTER",
    "DF ANTENNA",
    "TRIANGULATION",
  ]);
  await expect(page.locator(".md-ardf-node h3")).toHaveText(["隐蔽电台", "测向天线", "测向原理"]);
  await expect(page.locator(".md-ardf-node p")).toHaveText([
    "竞赛中隐藏发射信标的电台，选手依据信号找到它们。",
    "环形天线双向性、加垂直振子合成心形方向图，可辨单向。",
    "利用指向性天线（如环形天线、八木）判断信号来向，用三角定位确定位置。",
  ]);
  const beacon = page.locator('.md-ardf-node[data-key="beacon"]');
  await expect(beacon.locator(".md-ardf-read i")).toHaveText(["角色", "线索"]);
  await expect(beacon.locator(".md-ardf-read b")).toHaveText(["信号源", "信标"]);
  const antennaNode = page.locator('.md-ardf-node[data-key="antenna"]');
  await expect(antennaNode.locator(".md-ardf-read i")).toHaveText(["环形", "加垂直振子"]);
  await expect(antennaNode.locator(".md-ardf-read b")).toHaveText([
    "双向性",
    "心形 · 可辨单向",
  ]);
  const principle = page.locator('.md-ardf-node[data-key="principle"]');
  await expect(principle.locator(".md-ardf-read i")).toHaveText(["定向", "定位法"]);
  await expect(principle.locator(".md-ardf-read b")).toHaveText(["环形 / 八木", "三角交汇"]);
  // 节点字形固定比例；测向天线的两枚图例是字形下方的 HTML 行（不在 92 宽的 viewBox 内）。
  await expect(page.locator(".md-ardf-glyph-svg")).toHaveCount(3);
  for (const box of await page.locator(".md-ardf-glyph-svg").evaluateAll((els) =>
    els.map((el) => ({ viewBox: el.getAttribute("viewBox"), hidden: el.getAttribute("aria-hidden") }))
  )) {
    expect(box).toEqual({ viewBox: "0 0 92 56", hidden: "true" });
  }
  await expect(antennaNode.locator("svg text")).toHaveCount(0);
  const glyphLegend = antennaNode.locator(".md-ardf-glyph-legend");
  await expect(glyphLegend).toHaveAttribute("aria-hidden", "true");
  await expect(glyphLegend.locator("span")).toHaveText(["双向", "心形"]);
  const glyphLabels = await glyphLegend.locator("span").evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect();
      const nodeBox = el.closest(".md-ardf-node")!.getBoundingClientRect();
      return {
        text: el.textContent,
        size: parseFloat(getComputedStyle(el).fontSize),
        left: box.left,
        right: box.right,
        nodeLeft: nodeBox.left,
        nodeRight: nodeBox.right,
      };
    })
  );
  expect(glyphLabels.map((l) => l.text)).toEqual(["双向", "心形"]);
  for (const label of glyphLabels) {
    expect(label.size, "字形图例汉字字号不小于 12px").toBeGreaterThanOrEqual(12);
    expect(label.left, "字形图例不出节点左缘").toBeGreaterThanOrEqual(label.nodeLeft - 0.5);
    expect(label.right, "字形图例不出节点右缘").toBeLessThanOrEqual(label.nodeRight + 0.5);
  }
  expect(glyphLabels[0].right + 0.5, "两枚图例不互相叠压").toBeLessThanOrEqual(glyphLabels[1].left);
  const antennaArrow = await antennaNode.locator("svg").evaluate((svg) => {
    const paths = Array.from(svg.querySelectorAll("path"));
    const loop = paths[0].getBoundingClientRect();
    const cardioid = paths[2].getBoundingClientRect();
    const arrow = paths[3].getBoundingClientRect();
    return {
      gapCenter: (loop.right + cardioid.left) / 2,
      arrowCenter: (arrow.left + arrow.right) / 2,
      gapLeft: loop.right,
      gapRight: cardioid.left,
      arrowLeft: arrow.left,
      arrowRight: arrow.right,
    };
  });
  expect(
    Math.abs(antennaArrow.arrowCenter - antennaArrow.gapCenter),
    "测向天线两图例之间的箭头应居中",
  ).toBeLessThan(1.5);
  expect(antennaArrow.arrowLeft - antennaArrow.gapLeft, "箭头不压住 8 字图").toBeGreaterThan(1);
  expect(antennaArrow.gapRight - antennaArrow.arrowRight, "箭头不压住心形图").toBeGreaterThan(1);
  await expect(page.locator(".md-ardf-out b")).toHaveText("交汇点");
  await expect(page.locator(".md-ardf-out .md-badge")).toHaveText([
    "≥ 2 条方位线",
    "到 03 交汇定位",
  ]);
  await expect(page.locator("#md-ardf-chain .md-panel-foot")).toHaveText(
    "编号 01–04 按信号链排列，只表示阅读顺序，不表示操作步骤。",
  );

  // 02 竞赛频段：两张牌 + 脚注。
  await expect(page.locator("#md-ardf-bands .md-panel-head-title")).toHaveText(
    "02 竞赛频段 / CONTEST BANDS",
  );
  await expect(page.locator("#md-ardf-bands .md-panel-head-meta")).toHaveText("2 个频段");
  await expect(page.locator(".md-ardf-band")).toHaveCount(2);
  await expect(page.locator(".md-ardf-band").first()).toHaveAttribute("aria-label", "2m（144MHz）");
  await expect(page.locator(".md-ardf-band").nth(1)).toHaveAttribute("aria-label", "80m（3.5MHz）");
  await expect(page.locator(".md-ardf-band-name b")).toHaveText(["2m", "80m"]);
  await expect(page.locator(".md-ardf-band-name span")).toHaveText(["144 MHz", "3.5 MHz"]);
  await expect(page.locator(".md-ardf-band-top .md-badge")).toHaveText(["常用", "长波"]);
  await expect(page.locator(".md-ardf-loop")).toHaveCount(2);
  await expect(page.locator(".md-ardf-loop").first()).toHaveAttribute("data-size", "sm");
  await expect(page.locator(".md-ardf-loop").nth(1)).toHaveAttribute("data-size", "lg");
  await expect(page.locator(".md-ardf-loop").first()).toHaveAttribute("role", "img");
  await expect(page.locator(".md-ardf-loop").first()).toHaveAttribute("aria-label", "较小的环形天线示意");
  await expect(page.locator(".md-ardf-loop").nth(1)).toHaveAttribute(
    "aria-label",
    "较大的环形天线示意",
  );
  const loopSizes = await page.locator(".md-ardf-loop svg").evaluateAll((els) =>
    els.map((el) => ({
      w: el.getBoundingClientRect().width,
      h: el.getBoundingClientRect().height,
    }))
  );
  expect(loopSizes[0].h).toBeCloseTo(28, 0);
  expect(loopSizes[1].h).toBeCloseTo(48, 0);
  expect(loopSizes[1].w).toBeGreaterThan(loopSizes[0].w);
  await expect(page.locator(".md-ardf-band p")).toHaveText([
    "常用测向频段，天线尺寸小、方向性好。",
    "长波测向，需较大环形天线。",
  ]);
  await expect(page.locator(".md-ardf-band-src")).toHaveText(["2m（144MHz）", "80m（3.5MHz）"]);
  await expect(page.locator("#md-ardf-bands .md-panel-foot")).toHaveText(
    "环形字形只表达「较小 / 较大」的尺寸差异，不按波长比例，也不表示增益或方向图。",
  );

  // 03 交汇定位（首帧后挂载）：账本 + 规则 + 读法 + 结果台初始态。
  await revealAll(page);
  await expect(page.locator("#md-ardf-fix .md-panel-head-title")).toHaveText(
    "03 交汇定位 / CROSS FIX",
  );
  await expect(page.locator("#md-ardf-fix .md-panel-head-meta")).toHaveText(
    "4 条方位线 · ≥ 2 条可解 · 本地计算",
  );
  await expect(page.locator(".md-ardf-fix-desc")).toHaveText(
    "填几次测向的坐标与指向目标的方位角（正北 0°，顺时针），并给一个角度误差；整行留空会被忽略，误差留空按 2° 计。",
  );
  await expect(page.locator(".md-ardf-ledger")).toHaveAttribute("role", "group");
  await expect(page.locator(".md-ardf-ledger")).toHaveAttribute("aria-label", "方位线列表");
  await expect(page.locator(".md-ardf-ledger-head span")).toHaveText([
    "#",
    "纬度 LAT",
    "经度 LON",
    "方位角 AZ°",
    "误差 σ°",
    "",
  ]);
  await expect(page.locator(".md-ardf-line")).toHaveCount(4);
  await expect(page.locator(".md-ardf-line").first()).toHaveAttribute("data-empty", "1");
  await expect(page.locator(".md-ardf-line-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(page.locator(".md-ardf-celllabel").first()).toHaveText("纬度");
  await expect(page.locator(".md-ardf-celllabel").nth(2)).toHaveText("方位角 °");
  await expect(page.locator("#ardf-1-lat")).toHaveAttribute("aria-label", "第 1 次测向的纬度");
  await expect(page.locator("#ardf-1-lon")).toHaveAttribute("aria-label", "第 1 次测向的经度");
  await expect(page.locator("#ardf-1-az")).toHaveAttribute("aria-label", "第 1 次测向的方位角");
  await expect(page.locator("#ardf-1-sigma")).toHaveAttribute("aria-label", "第 1 次测向的误差");
  // 每个短标签的 for 与控件 id 配对。
  for (const field of ["lat", "lon", "az", "sigma"]) {
    const box = page.locator(`.md-ardf-cellbox--${field}`).first();
    const forId = await box.getAttribute("for");
    await expect(page.locator(`#${forId}`)).toHaveCount(1);
    expect(forId).toBe(`ardf-1-${field}`);
  }
  await expect(page.locator(".md-ardf-line .md-ardf-cell")).toHaveCount(16);
  const sigmaValues = await page
    .locator(".md-ardf-line .md-ardf-cellbox--sigma input")
    .evaluateAll((els) => els.map((el) => (el as HTMLInputElement).value));
  expect(sigmaValues).toEqual(["2", "2", "2", "2"]);
  await expect(page.locator(".md-ardf-rules .md-badge")).toHaveText([
    "纬度 -90～90",
    "经度 -180～180",
    "误差 0–45°",
    "误差留空 = 2°",
    "整行留空忽略",
  ]);
  await expect(page.locator(".md-ardf-readguide")).toHaveAttribute("aria-label", "结果读法");
  await expect(page.locator(".md-ardf-readguide-row b")).toHaveText([
    "网格",
    "95% 椭圆",
    "残差",
    "身后",
  ]);
  await expect(page.locator(".md-ardf-readguide-row span")).toHaveText([
    "交汇点换算成 6 位 Maidenhead 网格。",
    "长半轴 × 短半轴与长轴方位；长半轴超过 50 km 时，换一个位置重测。",
    "各方位线到交点的角度偏差；只有两条方位线时恒为 0。",
    "交点落在测向点身后的方位线条数；非 0 时核对方位角是否差 180°。",
  ]);

  const result = page.locator(".md-ardf-result");
  await expect(result).toHaveAttribute("aria-live", "polite");
  await expect(result.locator(".md-ardf-state")).toHaveAttribute("data-state", "waiting");
  await expect(result.locator(".md-ardf-state b")).toHaveText("WAITING");
  await expect(result.locator(".md-ardf-state span")).toHaveText("待输入");
  await expect(result.locator(".md-ardf-result-msg")).toHaveText("至少填两条方位线才能交汇。");
  await expect(page.locator(".md-ardf-plot-svg")).toHaveCount(0);
  await expect(result.locator(".md-ardf-result-note")).toHaveText(
    "结果由本地公式现算 · 不上传，也不保存。",
  );

  // 填三条方位线：实时解出交汇点、网格、椭圆、残差与几何示意。
  await setRows(page, BEARINGS);
  await expect(result.locator(".md-ardf-state")).toHaveAttribute("data-state", "fix");
  await expect(result.locator(".md-ardf-state b")).toHaveText("FIX");
  await expect(result.locator(".md-ardf-state span")).toHaveText("已解");
  await expect(result.locator(".md-ardf-used")).toHaveText("3 / 4 条参与");
  await expect(page.locator(".md-ardf-line").first()).toHaveAttribute("data-empty", "0");
  await expect(page.locator(".md-ardf-line").nth(3)).toHaveAttribute("data-empty", "1");
  expect(
    await page.locator(".md-ardf-line .md-ardf-cell").evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).borderStyle)
    ),
  ).toEqual([
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "solid",
    "dashed",
    "dashed",
    "dashed",
    "dashed",
  ]);
  await expect(page.locator(".md-ardf-cell[aria-invalid='true']")).toHaveCount(0);

  const coords = result.locator(".md-ardf-coord b");
  await expect(coords.nth(0)).toHaveText(/^39\.89\d{3}$/);
  await expect(coords.nth(1)).toHaveText(/^116\.40\d{3}$/);
  await expect(result.locator(".md-ardf-coord span")).toHaveText(["纬度 LAT", "经度 LON"]);
  const readoutValues = result.locator(".md-ardf-readout b");
  await expect(readoutValues.nth(0)).toHaveText(/^OM89[A-Z]{2}$/);
  await expect(readoutValues.nth(1)).toHaveText(/^\d+ m × \d+ m$/);
  await expect(readoutValues.nth(2)).toHaveText(/^\d+\.\d{2}°$/);
  await expect(result.locator(".md-ardf-readout span")).toHaveText([
    "Maidenhead 网格",
    "95% 误差椭圆",
    "残差",
  ]);
  const readoutSubs = result.locator(".md-ardf-readout i");
  await expect(readoutSubs.nth(0)).toHaveText("6 位");
  await expect(readoutSubs.nth(1)).toHaveText(/^长轴 \d+°$/);
  await expect(readoutSubs.nth(2)).toHaveText("3 条方位线");

  const plot = page.locator(".md-ardf-plot-svg");
  await expect(plot).toHaveAttribute("role", "img");
  await expect(plot).toHaveAttribute(
    "aria-label",
    "几何示意：3 条方位线从测向点指向同一个交点，交点周围是放大的 95% 误差椭圆",
  );
  await expect(plot.locator(".md-ardf-plot-bearing")).toHaveCount(3);
  await expect(plot.locator(".md-ardf-plot-station")).toHaveCount(3);
  await expect(plot.locator(".md-ardf-plot-fix-label")).toHaveText("交汇点");
  const ellipse = await plot.locator(".md-ardf-plot-ellipse").evaluate((el) => ({
    rx: parseFloat(el.getAttribute("rx") ?? "0"),
    ry: parseFloat(el.getAttribute("ry") ?? "0"),
    transform: el.getAttribute("transform") ?? "",
  }));
  expect(ellipse.rx).toBeGreaterThanOrEqual(16);
  expect(ellipse.ry).toBeGreaterThan(0);
  expect(ellipse.transform).toMatch(/^rotate\(/);
  await expect(page.locator(".md-ardf-plot-note")).toHaveText("几何示意 · 椭圆已放大");
  await expect(plot.locator(".md-ardf-plot-fix-label")).toHaveCSS("font-size", "12px");
  // 几何示意铺满父容器并按盒子比例重绘：viewBox 高度恒 220，宽度随盒子展开。
  await expect
    .poll(async () =>
      plot.evaluate((el) => {
        const svg = el as unknown as SVGSVGElement;
        const box = svg.getBoundingClientRect();
        const vb = (svg.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
        return Math.abs(vb[2] / vb[3] - box.width / box.height);
      }),
    )
    .toBeLessThan(0.005);
  const plotBox = await plot.evaluate((el) => {
    const svg = el as unknown as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const parent = svg.parentElement!;
    const ps = getComputedStyle(parent);
    const contentW =
      parent.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    const vb = (svg.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
    const ctm = svg.getScreenCTM()!;
    return {
      w: box.width,
      h: box.height,
      contentW,
      vbW: vb[2],
      vbH: vb[3],
      sx: ctm.a,
      sy: ctm.d,
    };
  });
  expect(plotBox.h, "几何示意高度固定 300px").toBeCloseTo(300, 0);
  expect(plotBox.w, "几何示意铺满父容器宽").toBeCloseTo(plotBox.contentW, 0);
  expect(plotBox.vbH, "viewBox 高度保持 220").toBeCloseTo(220, 0);
  expect(plotBox.vbW / plotBox.vbH).toBeCloseTo(plotBox.w / plotBox.h, 2);
  expect(Math.abs(plotBox.sx - plotBox.sy), "横纵缩放一致").toBeLessThan(0.01);

  // 补第 4 行（未填完）不顶掉已算出的结果。
  await page.locator("#ardf-4-lat").fill("39.9");
  await expect(result.locator(".md-ardf-state")).toHaveAttribute("data-state", "fix");
  await expect(coords.nth(0)).toHaveText(/^39\.89\d{3}$/);
});

test("现代风 无线电测向 ARDF：六种结果态、越界提示与身后方向告警", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openArdf(page);
  await revealAll(page);
  const result = page.locator(".md-ardf-result");
  const state = result.locator(".md-ardf-state");

  // 待输入。
  await expect(state).toHaveAttribute("data-state", "waiting");
  await expect(result.locator(".md-ardf-result-msg")).toHaveText("至少填两条方位线才能交汇。");

  // 只填一条：仍待输入。
  await setRows(page, [BEARINGS[0]]);
  await expect(state).toHaveAttribute("data-state", "waiting");

  // 非法输入：越界纬度只给错误字段挂 aria-invalid（需两条完整行才进入解算）。
  await setRows(page, [
    { lat: "100", lon: "116.4", az: "180" },
    BEARINGS[1],
  ]);
  await expect(state).toHaveAttribute("data-state", "invalid");
  await expect(state.locator("b")).toHaveText("INVALID");
  await expect(state.locator("span")).toHaveText("输入不合法");
  await expect(result.locator(".md-ardf-result-msg")).toContainText("纬度 -90～90");
  await expect(page.locator("#ardf-1-lat")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#ardf-1-lon")).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#ardf-1-az")).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#ardf-1-sigma")).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(".md-ardf-plot-svg")).toHaveCount(0);

  // 误差越界：只标误差字段。
  await setRows(page, [
    { lat: "39.9", lon: "116.4", az: "180", sigma: "50" },
    BEARINGS[1],
  ]);
  await expect(state).toHaveAttribute("data-state", "invalid");
  await expect(page.locator("#ardf-1-sigma")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#ardf-1-lat")).not.toHaveAttribute("aria-invalid", "true");
  await page.locator("#ardf-1-sigma").fill("2");

  // 平行方位：无唯一交点，不给几何。
  await setRows(page, [
    { lat: "39.9", lon: "116.4", az: "45" },
    { lat: "39.91", lon: "116.4", az: "45" },
  ]);
  await expect(state).toHaveAttribute("data-state", "parallel");
  await expect(state.locator("b")).toHaveText("PARALLEL");
  await expect(state.locator("span")).toHaveText("无唯一交点");
  await expect(result.locator(".md-ardf-result-msg")).toContainText("没有唯一交点");
  await expect(page.locator(".md-ardf-plot-svg")).toHaveCount(0);

  // 椭圆过大：有解但长半轴超过 50 km，状态芯片转 WIDE 并追加金色提示。
  await setRows(page, [
    { lat: "39.9", lon: "116.4", az: "45" },
    { lat: "39.91", lon: "116.4", az: "45.2" },
  ]);
  await expect(state).toHaveAttribute("data-state", "wide");
  await expect(state.locator("b")).toHaveText("WIDE");
  await expect(state.locator("span")).toHaveText("椭圆过大");
  await expect(result.locator(".md-ardf-warning")).toHaveCount(1);
  await expect(result.locator(".md-ardf-warning")).toContainText("误差椭圆很大");
  await expect(result.locator(".md-ardf-used")).toHaveText("2 / 4 条参与");
  await expect(page.locator(".md-ardf-plot-svg")).toHaveCount(1);
  const wideEllipse = await result.locator(".md-ardf-readout b").nth(1).innerText();
  const wideMajor = Number(wideEllipse.split(" ")[0]);
  expect(wideMajor, "长半轴应超过 50 km").toBeGreaterThan(50_000);

  // 方位线朝后：反向的方位角只改方向，不改变交点，状态转 BEHIND 并核对 180°。
  await setRows(page, [
    { lat: BEARINGS[0].lat, lon: BEARINGS[0].lon, az: "0" },
    BEARINGS[1],
    BEARINGS[2],
  ]);
  await expect(state).toHaveAttribute("data-state", "behind");
  await expect(state.locator("b")).toHaveText("BEHIND");
  await expect(state.locator("span")).toHaveText("方位线朝后");
  await expect(result.locator(".md-ardf-warning")).toHaveCount(1);
  await expect(result.locator(".md-ardf-warning")).toContainText(
    "有 1 条方位线的交点落在测向点身后",
  );
  await expect(result.locator(".md-ardf-used")).toHaveText("3 / 4 条参与");
  await expect(result.locator(".md-ardf-coord b").nth(0)).toHaveText(/^39\.89\d{3}$/);

  // 回到正常有解：状态转 FIX，告警清空。
  await setRows(page, BEARINGS);
  await expect(state).toHaveAttribute("data-state", "fix");
  await expect(result.locator(".md-ardf-warning")).toHaveCount(0);
});

test("现代风 无线电测向 ARDF：原地切换语言时页头、方位盘与结果台同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openArdf(page);
  await revealAll(page);
  await setRows(page, BEARINGS);
  const result = page.locator(".md-ardf-result");
  await expect(result.locator(".md-ardf-state")).toHaveAttribute("data-state", "fix");

  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expect(page.locator(".md-ardf-title-en")).toHaveText(ui(locale, "knowledge.ardf-title-en"));
    await expect(page.locator("#md-ardf-chain .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ardf-chain-title"),
    );
    await expect(page.locator("#md-ardf-fix .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ardf-fix-title"),
    );
    await expect(page.locator(".md-ardf-node h3").first()).toHaveText(body(locale, "隐蔽电台"));
    await expect(result.locator(".md-ardf-state span")).toHaveText(
      ui(locale, "knowledge.ardf-state-fix"),
    );
    await expect(result.locator(".md-ardf-used")).toHaveText(
      uiF(locale, "knowledge.ardf-used", ["3", "4"]),
    );
    await expect(result.locator(".md-ardf-readout span").nth(2)).toHaveText(
      ui(locale, "knowledge.ardf-readguide-rms"),
    );
    await expect(page.locator(".md-ardf-plot-svg")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.ardf-plot-aria", ["3"]),
    );
  }
});

for (const locale of LOCALES) {
  test(`现代风 无线电测向 ARDF：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openArdf(page, { locale });

    await expect(page.getByRole("heading", { level: 1, name: ui(locale, "shell.ardf-title") })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.ardf-kicker"));
    await expect(page.locator(".md-ardf-title-en")).toHaveText(ui(locale, "knowledge.ardf-title-en"));
    const count = page.locator(".md-ardf-count");
    await expect(count).toContainText(uiCount(locale, "exam.confusables-concepts-count", 4));
    await expect(count).toContainText(uiCount(locale, "knowledge.ws-band-count", 2));
    await expect(count).toContainText(uiF(locale, "knowledge.ardf-count-rows", ["4"]));
    await expect(page.locator(".md-lede")).toHaveText(
      ui(locale, "knowledge.amateur-radio-direction-finding"),
    );
    await expect(page.locator(".md-ardf-scope")).toContainText(ui(locale, "knowledge.ardf-scope"));
    await expect(page.locator(".md-ardf-scope a")).toHaveText([
      relatedName(locale, "SOTA / POTA"),
      relatedName(locale, "射频安全"),
      relatedName(locale, "应急通信"),
    ]);
    const dial = page.locator(".md-ardf-dial");
    await expect(dial).toHaveAttribute("aria-label", ui(locale, "knowledge.ardf-dial-group"));
    await expect(page.locator(".md-ardf-dial-svg")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-dial-aria"),
    );
    await expect(page.locator(".md-ardf-dial-head")).toContainText(
      ui(locale, "knowledge.ardf-dial-title"),
    );
    await expect(page.locator(".md-ardf-dial-bands")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-dial-bands-aria"),
    );
    await expect(page.locator(".md-ardf-dial-note")).toHaveText(
      ui(locale, "knowledge.ardf-dial-note"),
    );

    // 01 测向链路。
    await expect(page.locator("#md-ardf-chain .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ardf-chain-title"),
    );
    await expect(page.locator("#md-ardf-chain .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.confusables-concepts-count", 4),
    );
    await expect(page.locator(".md-ardf-chain-main h3")).toHaveText(body(locale, "ARDF"));
    await expect(page.locator(".md-ardf-chain-main p")).toHaveText(
      body(locale, "Amateur Radio Direction Finding，业余无线电测向，俗称「猎狐」。"),
    );
    await expect(page.locator(".md-ardf-fox b")).toHaveText(ui(locale, "knowledge.ardf-alias"));
    if (locale === "en") {
      // 英文界面的猎狐章不再重复英文行（与上行同义）。
      await expect(page.locator(".md-ardf-fox span")).toHaveCount(0);
    } else {
      await expect(page.locator(".md-ardf-fox span")).toHaveText("FOX HUNTING");
    }
    await expect(page.locator(".md-ardf-node h3")).toHaveText([
      body(locale, "隐蔽电台"),
      body(locale, "测向天线"),
      body(locale, "测向原理"),
    ]);
    await expect(page.locator(".md-ardf-node p")).toHaveText([
      body(locale, "竞赛中隐藏发射信标的电台，选手依据信号找到它们。"),
      body(locale, "环形天线双向性、加垂直振子合成心形方向图，可辨单向。"),
      body(locale, "利用指向性天线（如环形天线、八木）判断信号来向，用三角定位确定位置。"),
    ]);
    await expect(beaconRead(page, "i")).toHaveText([
      ui(locale, "knowledge.ardf-read-role"),
      ui(locale, "knowledge.ardf-read-clue"),
    ]);
    await expect(beaconRead(page, "b")).toHaveText([
      ui(locale, "knowledge.ardf-read-source"),
      ui(locale, "knowledge.mw-chip-beacon"),
    ]);
    await expect(antennaNode(page).locator(".md-ardf-read b")).toHaveText([
      ui(locale, "knowledge.ardf-read-bidirectional"),
      ui(locale, "knowledge.ardf-read-cardioid"),
    ]);
    await expect(antennaNode(page).locator(".md-ardf-glyph-legend span")).toHaveText([
      ui(locale, "knowledge.ardf-glyph-bidirectional"),
      ui(locale, "knowledge.ardf-glyph-cardioid"),
    ]);
    await expect(page.locator(".md-ardf-out b")).toHaveText(ui(locale, "knowledge.ardf-out-fix"));
    await expect(page.locator(".md-ardf-out .md-badge")).toHaveText([
      ui(locale, "knowledge.ardf-out-rule"),
      ui(locale, "knowledge.ardf-out-go"),
    ]);
    await expect(page.locator("#md-ardf-chain .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.ardf-chain-foot"),
    );

    // 02 竞赛频段。
    await expect(page.locator("#md-ardf-bands .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ardf-bands-title"),
    );
    await expect(page.locator("#md-ardf-bands .md-panel-head-meta")).toHaveText(
      uiCount(locale, "knowledge.ws-band-count", 2),
    );
    await expect(page.locator(".md-ardf-band").first()).toHaveAttribute(
      "aria-label",
      body(locale, "2m（144MHz）"),
    );
    await expect(page.locator(".md-ardf-band").nth(1)).toHaveAttribute(
      "aria-label",
      body(locale, "80m（3.5MHz）"),
    );
    await expect(page.locator(".md-ardf-band-top .md-badge")).toHaveText([
      ui(locale, "knowledge.common"),
      ui(locale, "knowledge.ardf-band-tag-longwave"),
    ]);
    await expect(page.locator(".md-ardf-band p")).toHaveText([
      body(locale, "常用测向频段，天线尺寸小、方向性好。"),
      body(locale, "长波测向，需较大环形天线。"),
    ]);
    await expect(page.locator(".md-ardf-band-src")).toHaveText([
      body(locale, "2m（144MHz）"),
      body(locale, "80m（3.5MHz）"),
    ]);
    await expect(page.locator(".md-ardf-loop").first()).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-loop-sm-aria"),
    );
    await expect(page.locator(".md-ardf-loop").nth(1)).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-loop-lg-aria"),
    );
    await expect(page.locator("#md-ardf-bands .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.ardf-bands-foot"),
    );

    // 03 交汇定位。
    await revealAll(page);
    await expect(page.locator("#md-ardf-fix .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ardf-fix-title"),
    );
    await expect(page.locator("#md-ardf-fix .md-panel-head-meta")).toHaveText(
      uiF(locale, "knowledge.ardf-fix-meta", ["4"]),
    );
    await expect(page.locator(".md-ardf-fix-desc")).toHaveText(ui(locale, "ardf.df-desc"));
    await expect(page.locator(".md-ardf-ledger")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-ledger-aria"),
    );
    await expect(page.locator(".md-ardf-ledger-head span")).toHaveText([
      "#",
      ui(locale, "knowledge.ardf-col-lat"),
      ui(locale, "knowledge.ardf-col-lon"),
      ui(locale, "knowledge.ardf-col-az"),
      ui(locale, "knowledge.ardf-col-sigma"),
      "",
    ]);
    await expect(page.locator(".md-ardf-celllabel").first()).toHaveText(
      ui(locale, "radio.latitude"),
    );
    await expect(page.locator(".md-ardf-celllabel").nth(2)).toHaveText(
      ui(locale, "knowledge.ardf-short-az"),
    );
    await expect(page.locator(".md-ardf-rules .md-badge")).toHaveText([
      ui(locale, "knowledge.ardf-rule-lat"),
      ui(locale, "knowledge.ardf-rule-lon"),
      ui(locale, "knowledge.ardf-rule-sigma"),
      ui(locale, "knowledge.ardf-rule-sigma-default"),
      ui(locale, "knowledge.ardf-rule-empty-row"),
    ]);
    await expect(page.locator(".md-ardf-readguide")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.ardf-readguide-label"),
    );
    await expect(page.locator(".md-ardf-readguide-row b")).toHaveText([
      ui(locale, "log.grid"),
      ui(locale, "knowledge.ardf-readguide-ellipse"),
      ui(locale, "knowledge.ardf-readguide-rms"),
      ui(locale, "knowledge.ardf-readguide-behind"),
    ]);
    await expect(page.locator(".md-ardf-readguide-row span")).toHaveText([
      ui(locale, "knowledge.ardf-readguide-grid-text"),
      ui(locale, "knowledge.ardf-readguide-ellipse-text"),
      ui(locale, "knowledge.ardf-readguide-rms-text"),
      ui(locale, "knowledge.ardf-readguide-behind-text"),
    ]);
    const result = page.locator(".md-ardf-result");
    await expect(result.locator(".md-ardf-state span")).toHaveText(
      ui(locale, "knowledge.ardf-state-waiting"),
    );
    await expect(result.locator(".md-ardf-result-msg")).toHaveText(
      ui(locale, "ardf.df-need-more"),
    );
    await expect(result.locator(".md-ardf-result-note")).toHaveText(
      ui(locale, "knowledge.ardf-result-note"),
    );

    await setRows(page, BEARINGS);
    await expect(result.locator(".md-ardf-state")).toHaveAttribute("data-state", "fix");
    await expect(result.locator(".md-ardf-state span")).toHaveText(
      ui(locale, "knowledge.ardf-state-fix"),
    );
    await expect(result.locator(".md-ardf-used")).toHaveText(
      uiF(locale, "knowledge.ardf-used", ["3", "4"]),
    );
    await expect(result.locator(".md-ardf-coord span")).toHaveText([
      ui(locale, "knowledge.ardf-col-lat"),
      ui(locale, "knowledge.ardf-col-lon"),
    ]);
    await expect(result.locator(".md-ardf-readout span")).toHaveText([
      ui(locale, "knowledge.ardf-grid-label"),
      ui(locale, "knowledge.ardf-ellipse-label"),
      ui(locale, "knowledge.ardf-readguide-rms"),
    ]);
    await expect(result.locator(".md-ardf-readout i").nth(0)).toHaveText(
      ui(locale, "knowledge.ardf-grid-unit"),
    );
    await expect(result.locator(".md-ardf-readout i").nth(1)).toHaveText(
      uiRe(locale, "knowledge.ardf-ellipse-axis"),
    );
    await expect(result.locator(".md-ardf-readout i").nth(2)).toHaveText(
      uiF(locale, "knowledge.ardf-count-rows", ["3"]),
    );
    await expect(page.locator(".md-ardf-plot-note")).toHaveText(
      ui(locale, "knowledge.ardf-plot-note"),
    );
    await expect(page.locator(".md-ardf-plot-svg")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.ardf-plot-aria", ["3"]),
    );
    await expect(page.locator(".md-ardf-plot-fix-label")).toHaveText(
      ui(locale, "knowledge.ardf-out-fix"),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-ardf-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-ardf-page [aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));
      for (const label of labels) {
        expect(label, `${locale} aria-label 不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(document.querySelectorAll(".md-ardf-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const headSide = q(".md-ardf-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const dialSvg = q(".md-ardf-dial-svg") as unknown as SVGSVGElement;
        const glyphSvg = q(".md-ardf-glyph-svg") as unknown as SVGSVGElement;
        const plotSvg = q(".md-ardf-plot-svg") as unknown as SVGSVGElement;
        const plotBox = plotSvg.getBoundingClientRect();
        const plotParent = plotSvg.parentElement!;
        const plotPs = getComputedStyle(plotParent);
        const plotContentW =
          plotParent.clientWidth - parseFloat(plotPs.paddingLeft) - parseFloat(plotPs.paddingRight);
        const plotVb = (plotSvg.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
        const plotCtm = plotSvg.getScreenCTM()!;
        const legend = Array.from(
          document.querySelectorAll(
            '.md-ardf-node[data-key="antenna"] .md-ardf-glyph-legend span',
          ),
        ) as HTMLElement[];
        const legendNode = q('.md-ardf-node[data-key="antenna"]').getBoundingClientRect();
        const legendRects = legend.map((span) => span.getBoundingClientRect());
        const legendFits = legendRects.every(
          (r) => r.left >= legendNode.left - 0.5 && r.right <= legendNode.right + 0.5,
        );
        const legendOverlap =
          legendRects.length === 2 && Math.abs(legendRects[0].top - legendRects[1].top) < 1
            ? Math.max(0, legendRects[0].right - legendRects[1].left)
            : 0;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          legendFits,
          legendOverlap,
          title: cs(".md-ardf-page .md-article-title").fontSize,
          sideDisplay: cs(".md-ardf-head-side").display,
          headSideW: headSide.width,
          headW,
          nodesCols: cols(".md-ardf-nodes"),
          bandCols: cols(".md-ardf-band-grid"),
          fixCols: cols(".md-ardf-fix-grid"),
          lineCols: cols(".md-ardf-line"),
          readguide: cs(".md-ardf-readguide").display,
          cellH: q(".md-ardf-cell").getBoundingClientRect().height,
          fixPad: cs("#md-ardf-fix .md-panel-body").padding,
          fixH: q("#md-ardf-fix").getBoundingClientRect().height,
          dialRatio: dialSvg.getBoundingClientRect().width / dialSvg.getBoundingClientRect().height,
          glyphRatio:
            glyphSvg.getBoundingClientRect().width / glyphSvg.getBoundingClientRect().height,
          glyphH: glyphSvg.getBoundingClientRect().height,
          plotH: plotBox.height,
          plotFill: Math.abs(plotBox.width - plotContentW),
          plotVbH: plotVb[3],
          plotVbRatio: plotVb[2] / plotVb[3],
          plotBoxRatio: plotBox.width / plotBox.height,
          plotScale: Math.abs(plotCtm.a - plotCtm.d),
          hanCount: labels.length,
          minHan: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.title, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.sideDisplay, `${tag} 方位盘显隐`).toBe(width < 720 ? "none" : "flex");
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(300, 0);
      } else if (width >= 720) {
        expect(layout.headSideW, `${tag} 方位盘整宽`).toBeCloseTo(layout.headW, 0);
      }
      expect(layout.nodesCols, `${tag} 三节点列数`).toBe(width >= 900 ? 3 : 1);
      expect(layout.bandCols, `${tag} 频段牌列数`).toBe(width >= 720 ? 2 : 1);
      expect(layout.fixCols, `${tag} 账本与结果台列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.lineCols, `${tag} 方位线列数`).toBe(width >= 720 ? 6 : 3);
      expect(layout.readguide, `${tag} 读法显隐`).toBe(width >= 1024 ? "block" : "none");
      expect(layout.cellH, `${tag} 输入高度`).toBe(width >= 720 ? 32 : 40);
      expect(layout.fixPad, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.fixH, `${tag} 交汇定位实高不低于占位`).toBeGreaterThanOrEqual(FIX_PLACEHOLDER);
      if (width >= 720) {
        expect(layout.dialRatio, `${tag} 方位盘比例不拉伸`).toBeCloseTo(260 / 212, 2);
      }
      expect(layout.glyphRatio, `${tag} 节点字形比例不拉伸`).toBeCloseTo(92 / 56, 2);
      expect(layout.glyphH, `${tag} 节点字形高度`).toBeCloseTo(width < 900 ? 48 : 56, 0);
      expect(layout.legendFits, `${tag} 字形图例不出节点`).toBe(true);
      expect(layout.legendOverlap, `${tag} 字形图例不叠压`).toBeLessThanOrEqual(0.5);
      expect(layout.plotH, `${tag} 几何示意高度`).toBeCloseTo(width < 720 ? 200 : 300, 0);
      expect(layout.plotFill, `${tag} 几何示意铺满父容器`).toBeLessThan(1.5);
      expect(layout.plotVbH, `${tag} 几何示意 viewBox 高度`).toBeCloseTo(220, 0);
      expect(layout.plotVbRatio, `${tag} 几何示意按盒子比例重绘`).toBeCloseTo(layout.plotBoxRatio, 2);
      expect(layout.plotScale, `${tag} 几何示意等比缩放`).toBeLessThan(0.01);
      if (locale === "zh") {
        expect(layout.minHan, `${tag} 汉字最小字号不应小于 12px`).toBeGreaterThanOrEqual(12);
      } else {
        expect(layout.hanCount, `${tag} 不应含汉字`).toBe(0);
      }
    }
  });
}

function beaconRead(page: Page, tag: "i" | "b") {
  return page.locator(`.md-ardf-node[data-key="beacon"] .md-ardf-read ${tag}`);
}

const antennaNode = (page: Page) => page.locator('.md-ardf-node[data-key="antenna"]');

test("现代风 无线电测向 ARDF：首帧挂页头与 01 / 02，03 交汇定位分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /ardf 观察首帧。
    await page.goto("/countdown");
    await page.evaluate((loc) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", "dark");
    }, locale);
    await page.goto("/countdown");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const { batches, placeholders } = await page.evaluate(() => {
      const root = document.getElementById("route-content")!;
      const markers = [
        ".md-ardf-page .md-page-head",
        ".md-ardf-chain-lead",
        ".md-ardf-band",
        "#md-ardf-fix .md-ardf-line",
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
              root.querySelectorAll<HTMLElement>(".md-ardf-page > [aria-hidden='true']"),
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
        link.href = "/ardf";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01、02 与 03 都应挂载`).not.toContain(0);
    expect(
      batches.slice(0, 3),
      `${locale}：页头、01 测向链路与 02 竞赛频段应同步出现在首帧`,
    ).toEqual([batches[0], batches[0], batches[0]]);
    expect(batches[3], `${locale}：03 交汇定位不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual([FIX_PLACEHOLDER]);
    await expect(page.locator("#md-ardf-fix")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const height = await page.evaluate(
        () => document.querySelector("#md-ardf-fix")!.getBoundingClientRect().height,
      );
      expect(height, `${locale} @ ${width} 交汇定位挂载后不应低于占位`).toBeGreaterThanOrEqual(
        FIX_PLACEHOLDER,
      );
    }
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
  ["dark", 390, "en"],
] as const) {
  test(`现代风 无线电测向 ARDF：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openArdf(page, { locale, theme });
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

test("像素风 无线电测向 ARDF：保留旧版核心概念、常用频段与测向交汇定位", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ardf");
  await expect(page.locator(".md-ardf-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("无线电测向 ARDF");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("常用频段");
  expect(mainText).toContain("测向交汇定位");
  expect(mainText).toContain("Amateur Radio Direction Finding，业余无线电测向，俗称「猎狐」。");
  // 三条方位线交回目标点。
  for (const [index, bearing] of BEARINGS.entries()) {
    const n = index + 1;
    await page.getByLabel(`第 ${n} 次测向的纬度`).fill(bearing.lat);
    await page.getByLabel(`第 ${n} 次测向的经度`).fill(bearing.lon);
    await page.getByLabel(`第 ${n} 次测向的方位角`).fill(bearing.az);
  }
  await expect(page.getByText(/纬度 39\.89/)).toBeVisible();
  await expect(page.getByText(/OM89/)).toBeVisible();
});
