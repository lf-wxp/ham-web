import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  seedLog,
  settleFrames,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风 DXCC 稀有度榜单（`/most-wanted`，S9 稀有度判读台 RARITY BOARD）。
 *
 * 覆盖：页头（眉标 / 标题 + 等宽后缀 RARITY BOARD + 三组派生计数 / 副标题 / 导语 /
 * 三步读法 / 领域标签 / SCOPE 范围说明 + 360px 阶梯样本：三档横条 + 20 格刻度）/
 * 4 项读数 / 01 实时稀有榜（状态条 + 图例 + 两列名次台，加载 / 失败 / 空三态）/
 * 02 猎取清单（搜索防抖、20 格进度、手动 ∪ 日志、三档分组、空态）/ 03 读法与策略；
 * 三语 × 15 档宽度零溢出与版式断言；Deferred 分批挂载与占位（45rem / 21rem）；
 * 深浅色 axe 扫描；像素风旧版冒烟。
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

function uiCount(locale: Locale, key: string, count: number): string {
  const value = rawEntry(locale, key);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, [String(count)]);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 `ham_web_core::most_wanted::WANTED_CONCEPTS` 同序的 4 条概念。 */
const CONCEPTS = [
  ["Most Wanted", "按全球需求排行的稀有 DXCC 实体榜单，反映稀有程度。"],
  ["稀有度来源", "由 Club Log 等平台根据全球通联日志统计活跃度。"],
  ["实体数量", "DXCC 实体约 340 个，其中部分常年无人设台。"],
  ["追台价值", "稀有实体一旦有远征队出现，会吸引全球 pileup。"],
] as const;

/** 与 `ham_web_core::most_wanted::WANTED_TIPS` 同序的 4 条策略。 */
const TIPS = [
  "把最想要的实体加入守候列表，关注其远征动态。",
  "稀有台出现时按分区耐心等待，不要反复无序呼叫。",
  "利用传播预测选择最佳时间与波段冲击稀有实体。",
  "通联成功后及时确认（LoTW / QSL），避免错失奖状进度。",
] as const;

/** 与 `ham_web_core::most_wanted::WANTED_ENTITIES` 同序的 20 条实体。 */
const ENTITIES = [
  ["P5", "朝鲜", "极稀有"],
  ["3Y/B", "布韦岛", "极稀有"],
  ["FT5/W", "克罗泽岛", "极稀有"],
  ["KH1", "贝克岛 / 豪兰岛", "极稀有"],
  ["7O", "也门", "极稀有"],
  ["BV9P", "东沙群岛", "稀有"],
  ["VK0H", "赫德岛", "稀有"],
  ["FT5/X", "凯尔盖朗岛", "稀有"],
  ["ZS8", "爱德华王子 / 马里昂岛", "稀有"],
  ["T33", "巴纳巴岛", "稀有"],
  ["9N", "尼泊尔", "稀有"],
  ["XZ", "缅甸", "稀有"],
  ["3C", "赤道几内亚", "稀有"],
  ["FT5/Z", "阿姆斯特丹岛", "稀有"],
  ["3Y/P", "彼得一世岛", "稀有"],
  ["VP8S", "南桑威奇群岛", "稀有"],
  ["4W", "东帝汶", "较稀有"],
  ["E4", "巴勒斯坦", "较稀有"],
  ["A5", "不丹", "较稀有"],
  ["9U", "布隆迪", "较稀有"],
] as const;

const LEVELS = ["极稀有", "稀有", "较稀有"] as const;
const LEVEL_TONES = ["gold", "violet", "blue"] as const;
const LEVEL_COUNTS = [5, 11, 4] as const;

const LIVE_ADIF = [
  344, 24, 41, 20, 492, 505, 111, 131, 201, 490, 369, 309, 49, 10, 199, 240, 511, 510, 306, 404,
  7, 15, 21, 33, 60, 75, 80, 110, 140, 150,
] as const;

const LIVE_BODY = JSON.stringify({
  entries: LIVE_ADIF.map((adif, index) => ({ rank: index + 1, adif })),
});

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

async function stubWanted(page: Page, body = LIVE_BODY, status = 200) {
  await page.route("**/api/most-wanted", (route) => {
    void route.fulfill({ status, contentType: "application/json", body });
  });
}

async function openMostWanted(
  page: Page,
  options: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const locale = options.locale ?? "zh";
  const theme = options.theme ?? "dark";
  await routeKnowledge(page);
  await stubWanted(page);
  await page.addInitScript(
    ({ locale, theme }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", locale);
      localStorage.setItem("theme", theme);
    },
    { locale, theme },
  );
  await page.goto("/most-wanted");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-rare-notes")).toHaveCount(1, { timeout: 10_000 });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await expect(page.locator("#md-rare-watch")).toBeVisible();
  await page.locator("#md-rare-watch").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await waitSettled(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风 DXCC 稀有度榜单：页头、读数、实时榜、猎取清单与读法", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openMostWanted(page);

  // 页头：身份 + 派生计数 + 副标题 + 导语 + 三步读法 + 领域标签 + 范围说明。
  await expect(
    page.getByRole("heading", { level: 1, name: "DXCC 稀有度榜单" }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("DXCC / MOST WANTED");
  await expect(page.locator(".md-rare-title-en")).toHaveText("RARITY BOARD");
  await expect(page.locator(".md-rare-count")).toHaveText(
    "20 个内置实体 · 3 档稀有度 · 实时榜最多 30 条",
  );
  await expect(page.locator(".md-lede")).toHaveText("DXCC 世纪俱乐部最稀有榜 · 稀有实体追台");
  await expect(page.locator(".md-rare-intro")).toContainText("两份名单分开读");
  await expect(page.locator(".md-rare-readpath-item")).toHaveText([
    "01看实时榜",
    "02对猎取清单",
    "03读概念与策略",
  ]);
  await expect(page.locator(".md-rare-readpath-item b")).toHaveText(["01", "02", "03"]);
  await expect(page.locator(".md-rare-tag")).toHaveText(["实时榜 · 只读", "猎取清单 · 本地保存"]);
  await expect(page.locator(".md-rare-bound-label")).toHaveText("SCOPE");
  await expect(page.locator(".md-rare-bound-text")).toContainText("/log 与 /progress");
  await expect(page.locator(".md-rare-bound-text")).toContainText("/dx");
  await expect(page.locator(".md-rare-bound-text")).toContainText("/dxpedition");

  // 阶梯样本：三档横条 + 20 格刻度 + 底注。
  const specimen = page.locator(".md-rare-specimen");
  await expect(specimen).toHaveAttribute("role", "img");
  await expect(specimen).toHaveAttribute(
    "aria-label",
    "结构示意：20 个内置稀有实体按 极稀有 5、稀有 11、较稀有 4 三档分组；这是结构示意，不是实时榜单，也不含个人进度。",
  );
  await expect(page.locator(".md-rare-specimen-head span")).toHaveText([
    "稀有度阶梯 · 结构示意",
    "非实时",
  ]);
  await expect(page.locator(".md-rare-ladder-label")).toHaveText([...LEVELS]);
  await expect(page.locator(".md-rare-ladder-band b")).toHaveText(["05", "11", "04"]);
  expect(
    await page.locator(".md-rare-ladder-band").evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-tone")),
    ),
  ).toEqual([...LEVEL_TONES]);
  await expect(page.locator(".md-rare-specimen-ticks i")).toHaveCount(20);
  await expect(page.locator(".md-rare-specimen-note")).toHaveText(
    "三档合计 5 + 11 + 4：结构示意，不含个人进度。",
  );
  await expect(page.locator(".md-rare-specimen-foot span")).toHaveText([
    "内置稀有实体",
    "20 · 3 档",
  ]);

  // 4 项读数。
  await expect(page.locator(".md-rare-readout")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-rare-readout-cell")).toHaveCount(4);
  expect(
    await page
      .locator(".md-rare-readout-cell")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual(["accent", "gold", "blue", "violet"]);
  await expect(page.locator(".md-rare-readout-value b")).toHaveText(["20", "03", "30", "08"]);
  await expect(page.locator(".md-rare-readout-value span")).toHaveText(["个", "档", "条目", "条目"]);
  await expect(page.locator(".md-rare-readout-label")).toHaveText([
    "内置实体",
    "稀有度",
    "实时上限",
    "概念与策略",
  ]);
  await expect(page.locator(".md-rare-readout-note")).toHaveText([
    "常追前缀 20 条",
    "5 · 11 · 4 三档",
    "Club Log · 缓存 6 小时",
    "概念 4 · 策略 4",
  ]);

  // 01 实时稀有榜。
  const live = page.locator("#md-rare-live");
  await expect(live.locator(".md-panel-head-title")).toHaveText("01 实时稀有榜 / LIVE");
  await expect(live.locator(".md-panel-head-meta")).toContainText(
    "Club Log · 最多 30 条 · 服务端缓存 6 小时",
  );
  await expect(live.locator(".md-rare-panel-intro")).toContainText("整块是远端数据");
  await expect(page.locator(".md-rare-live-status")).toHaveAttribute("data-state", "ready");
  await expect(page.locator(".md-rare-live-state")).toHaveText("已就绪");
  await expect(page.locator(".md-rare-live-count")).toHaveText("30 / 30");
  await expect(page.locator(".md-rare-live-source")).toHaveText("SOURCE · CLUB LOG / api=1");
  await expect(page.locator(".md-rare-live-legend span")).toHaveText([
    "RANK",
    "ADIF 实体编号",
    "名次条 · 只按名次递减，不表示通联量",
  ]);
  await expect(page.locator(".md-rare-live-grid")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-rare-live-grid")).toHaveAttribute(
    "aria-label",
    "实时最稀有榜：30 条，分两列按名次连续排列",
  );
  await expect(page.locator(".md-rare-live-col")).toHaveCount(2);
  await expect(page.locator(".md-rare-live-col").nth(0).locator(".md-rare-live-row")).toHaveCount(15);
  await expect(page.locator(".md-rare-live-col").nth(1).locator(".md-rare-live-row")).toHaveCount(15);
  await expect(page.locator(".md-rare-live-row")).toHaveCount(30);
  await expect(page.locator(".md-rare-live-row").nth(0)).toHaveAttribute(
    "aria-label",
    "第 1 名，ADIF 编号 344",
  );
  await expect(page.locator(".md-rare-live-row").nth(29)).toHaveAttribute(
    "aria-label",
    "第 30 名，ADIF 编号 150",
  );
  await expect(page.locator(".md-rare-live-rank").nth(0)).toHaveText("01");
  await expect(page.locator(".md-rare-live-rank").nth(29)).toHaveText("30");
  await expect(page.locator(".md-rare-live-row").nth(0).locator(".md-rare-live-adif b")).toHaveText(
    "344",
  );
  expect(
    await page
      .locator(".md-rare-live-row")
      .evaluateAll((els, count) => els.slice(0, 4).concat(els.slice(count - 1)).map((el) => el.getAttribute("data-tone")), 30),
  ).toEqual(["gold", "gold", "gold", "blue", "muted"]);
  expect(
    await page
      .locator(".md-rare-live-row .md-rare-live-bar i")
      .evaluateAll((els) => [0, 1, 2, 3, 9, 14, 29].map((i) => (els[i] as HTMLElement).style.width)),
  ).toEqual(["100%", "97%", "94%", "91%", "72%", "57%", "10%"]);
  await expect(live.locator(".md-panel-foot")).toContainText("数据来自 Club Log，编号为 ADIF DXCC 实体编号");
  await expect(live.locator(".md-panel-foot")).toContainText("最多返回 30 条，服务端缓存 6 小时");

  await revealAll(page);

  // 02 猎取清单。
  const watch = page.locator("#md-rare-watch");
  await expect(watch.locator(".md-panel-head-title")).toHaveText("02 猎取清单 / WATCHLIST");
  await expect(watch.locator(".md-panel-head-meta")).toContainText("20 个内置实体");
  await expect(watch.locator(".md-rare-panel-intro")).toContainText("勾选状态 = 手动勾选 ∪ 通联日志自动识别");
  await expect(page.locator("label[for='md-rare-q']")).toHaveText("搜索前缀或实体名");
  await expect(page.locator("#md-rare-q")).toHaveAttribute("placeholder", "搜索前缀或实体名…");
  await expect(page.locator(".md-rare-search-hint")).toHaveText("20 / 20 条 · 不区分大小写");
  await expect(page.locator(".md-rare-progress-head")).toContainText("已通联");
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("00 / 20");
  await expect(page.locator(".md-rare-progress-cells")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-rare-progress-cells .md-bar-cell")).toHaveCount(20);
  await expect(page.locator(".md-rare-progress-sub span")).toHaveText(["手动 00", "日志 00"]);
  await expect(page.locator(".md-rare-progress-sub b")).toHaveText(["00", "00"]);
  await expect(page.locator(".md-rare-group")).toHaveCount(3);
  await expect(page.locator(".md-rare-group-head h3")).toHaveText([...LEVELS]);
  await expect(page.locator(".md-rare-group-count")).toHaveText(["05", "11", "04"]);
  await expect(page.locator(".md-rare-group-done")).toHaveText([
    "已通联 00 / 05",
    "已通联 00 / 11",
    "已通联 00 / 04",
  ]);
  await expect(page.locator(".md-rare-group-done b")).toHaveText([
    "00 / 05",
    "00 / 11",
    "00 / 04",
  ]);
  expect(
    await page
      .locator(".md-rare-group")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-tone"))),
  ).toEqual([...LEVEL_TONES]);
  await expect(page.locator(".md-rare-row")).toHaveCount(20);
  await expect(page.locator(".md-rare-prefix")).toHaveText(
    ENTITIES.slice().sort((a, b) => LEVELS.indexOf(a[2]) - LEVELS.indexOf(b[2])).map(([p]) => p),
  );
  await expect(page.locator(".md-rare-row").nth(0).locator(".md-rare-name")).toHaveText("朝鲜");
  await expect(page.locator(".md-rare-row").nth(19).locator(".md-rare-name")).toHaveText("布隆迪");
  await expect(page.locator(".md-rare-row").nth(0).getByRole("checkbox")).toHaveAttribute(
    "aria-label",
    "朝鲜（P5），未通联",
  );
  await expect(page.locator(".md-rare-logflag")).toHaveCount(20);
  await expect(page.locator(".md-rare-logflag").nth(0)).toHaveAttribute("aria-hidden", "true");
  await expect(watch.locator(".md-panel-foot")).toContainText("勾选保存在本机浏览器");
  await expect(watch.locator(".md-panel-foot")).toContainText("搜索按前缀与实体名做不区分大小写的包含匹配");

  // 03 读法与策略。
  const notes = page.locator("#md-rare-notes");
  await expect(notes.locator(".md-panel-head-title")).toHaveText("03 读法与策略 / FIELD NOTES");
  await expect(notes.locator(".md-panel-head-meta")).toContainText("4 条概念 · 4 条策略");
  await expect(page.locator(".md-rare-subhead h3")).toHaveText(["稀有度概念", "追台策略"]);
  await expect(page.locator(".md-rare-subhead span")).toHaveText(["CONCEPTS · 4", "FIELD NOTES · 4"]);
  await expect(page.locator(".md-rare-concept h4")).toHaveText(CONCEPTS.map(([term]) => term));
  await expect(page.locator(".md-rare-concept p")).toHaveText(CONCEPTS.map(([, desc]) => desc));
  await expect(page.locator(".md-rare-tip p")).toHaveText([...TIPS]);
  await expect(page.locator(".md-rare-note-no")).toHaveText(["01", "02", "03", "04", "01", "02", "03", "04"]);
  await expect(notes.locator(".md-panel-foot")).toContainText("编号只表示阅读顺序");

  // 结构：页头 h1 → 3 个面板 h2 → 组头 / 子列 h3 → 概念 h4；无设计期说明与签名徽标。
  await expect(page.locator(".md-rare-page h1")).toHaveCount(1);
  await expect(page.locator(".md-rare-page h2")).toHaveCount(3);
  await expect(page.locator(".md-rare-page h3")).toHaveCount(5);
  await expect(page.locator(".md-rare-page h4")).toHaveCount(4);
  await expect(page.locator(".md-rare-page input")).toHaveCount(1);
  await expect(page.locator(".md-rare-page table")).toHaveCount(0);
  const pageText = await page.locator(".md-rare-page").innerText();
  for (const forbidden of [
    "逐字照录",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "STATIC",
    "SIG ·",
    "CORE ORDER",
    "示例状态",
    "固定行动色",
    "数据契约",
    "版式状态",
    "族级参考",
    "路由外壳",
    "外壳追加",
    "页尾",
    "原文",
    "示意样本",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-rare-page")).not.toContainText("{}");
  await expect(page.locator(".md-rare-page")).not.toContainText("undefined");
});

test("现代风 DXCC 稀有度榜单：首帧挂页头、读数与 01，02/03 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1023, height: 1000 });
  await routeKnowledge(page);
  await stubWanted(page);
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
      ".md-rare-page .md-page-head",
      "#md-rare-live",
      "#md-rare-watch",
      "#md-rare-notes",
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
            root.querySelectorAll<HTMLElement>(".md-rare-page > [aria-hidden='true']"),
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
      link.href = "/most-wanted";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01、02 与 03 都应挂载").not.toContain(0);
  expect(batches.slice(0, 2), "页头与 01 实时榜应同步出现在首帧").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[2], "02 猎取清单不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(batches[3], "03 读法与策略不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([720, 336]);
  // 占位取三语全宽度实测最低实高下限（45rem = 720px ≤ 742px、21rem = 336px ≤ 354px）。
  await expect(page.locator("#md-rare-watch")).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator("#md-rare-notes")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1200, 1100, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() => [
      document.querySelector("#md-rare-watch")!.getBoundingClientRect().height,
      document.querySelector("#md-rare-notes")!.getBoundingClientRect().height,
    ]);
    expect(heights[0], `@ ${width} 猎取清单挂载后不应收缩`).toBeGreaterThanOrEqual(720);
    expect(heights[1], `@ ${width} 读法与策略挂载后不应收缩`).toBeGreaterThanOrEqual(336);
  }
});

test("现代风 DXCC 稀有度榜单：实时榜加载态、失败态与空态", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  let release: (() => void) | null = null;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let mode: "slow" | "fail" | "empty" = "slow";
  await page.route("**/api/most-wanted", async (route) => {
    if (mode === "slow") {
      await gate;
      await route.fulfill({ status: 200, contentType: "application/json", body: LIVE_BODY });
    } else if (mode === "fail") {
      await route.fulfill({ status: 503, contentType: "application/json", body: "{}" });
    } else {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ entries: [] }) });
    }
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.goto("/most-wanted");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".md-rare-live-status")).toHaveAttribute("data-state", "loading");
  await expect(page.locator(".md-rare-live-state")).toHaveText("获取中");
  await expect(page.locator(".md-rare-live-state")).toHaveAttribute("role", "status");
  await expect(page.locator(".md-rare-live-state")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator(".md-rare-live-count")).toHaveText("— / 30");
  await expect(page.locator(".md-rare-live-loading")).toContainText("正在获取实时榜单…");
  await expect(page.locator(".md-rare-live-row")).toHaveCount(0);
  release?.();
  await expect(page.locator(".md-rare-live-status")).toHaveAttribute("data-state", "ready");
  await expect(page.locator(".md-rare-live-row")).toHaveCount(30);
  await expect(page.locator(".md-rare-live-count")).toHaveText("30 / 30");

  mode = "fail";
  await page.evaluate(() => localStorage.removeItem("api-cache:/api/most-wanted"));
  await page.reload();
  await expect(page.locator(".md-rare-live-status")).toHaveAttribute("data-state", "fail");
  await expect(page.locator(".md-rare-live-state")).toHaveText("暂不可用");
  await expect(page.locator(".md-rare-live-count")).toHaveText("— / 30");
  await expect(page.locator(".md-rare-live-fallback")).toContainText(
    "实时榜单暂不可用，以下为内置参考清单（按稀有度排序）。",
  );
  await expect(page.locator(".md-rare-live-fallback-link")).toHaveAttribute("href", "#md-rare-watch");
  await expect(page.locator(".md-rare-live-row")).toHaveCount(0);
  await expect(page.locator(".md-rare-live-panel .md-rare-live-fallback")).toBeVisible();

  mode = "empty";
  await page.evaluate(() => localStorage.removeItem("api-cache:/api/most-wanted"));
  await page.reload();
  await expect(page.locator(".md-rare-live-status")).toHaveAttribute("data-state", "fail");
  await expect(page.locator(".md-rare-live-fallback")).toContainText(
    "实时榜单暂不可用，以下为内置参考清单（按稀有度排序）。",
  );
  await revealAll(page);
  await expect(page.locator(".md-rare-row")).toHaveCount(20);
});

test("现代风 DXCC 稀有度榜单：搜索过滤、勾选存档与日志识别", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  await stubWanted(page);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("dxcc_wanted_done", JSON.stringify(["BV9P", "ZS8", "4W", "P5"]));
  });
  await seedLog(page, [{ callsign: "P5DX" }]);
  await page.goto("/most-wanted");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await revealAll(page);

  // 初始：手动 4 条（P5 与日志重叠）+ 日志 1 条 = 并集 4 / 20；日志行自动勾选并带「日志」标记。
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("04 / 20");
  await expect(page.locator(".md-rare-progress-sub span")).toHaveText(["手动 04", "日志 01"]);
  await expect(page.locator(".md-rare-row[data-done='1']")).toHaveCount(4);
  await expect(page.locator(".md-rare-row[data-log='1']")).toHaveCount(1);
  const p5 = page.locator(".md-rare-row", { hasText: "P5" });
  await expect(p5.locator(".md-rare-logflag")).toHaveText("日志");
  await expect(p5.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  await expect(p5.getByRole("checkbox")).toBeEnabled();
  await expect(p5.getByRole("checkbox")).toHaveAttribute("aria-label", "朝鲜（P5），已通联；来源：通联日志");
  await expect(page.locator(".md-rare-progress-cells .md-bar-cell[data-state='done']")).toHaveCount(4);

  // 手动 + 日志重叠行：取消只清手动记录，日志来源仍在（勾选保持，此后该行变为不可取消）。
  await p5.getByRole("checkbox").click();
  await expect(p5.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  await expect(p5.getByRole("checkbox")).toBeDisabled();
  await expect(p5.getByRole("checkbox")).toHaveAttribute("aria-label", "朝鲜（P5），已通联；来源：通联日志");
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("04 / 20");
  await expect(page.locator(".md-rare-progress-sub span")).toHaveText(["手动 03", "日志 01"]);
  expect(await page.evaluate(() => localStorage.getItem("dxcc_wanted_done"))).toBe(
    JSON.stringify(["BV9P", "ZS8", "4W"]),
  );

  // 取消手动勾选：进度与存档同步减少。
  const timor = page.locator(".md-rare-row", { hasText: "4W" });
  await timor.getByRole("checkbox").click();
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("03 / 20");
  await expect(page.locator(".md-rare-progress-sub span")).toHaveText(["手动 02", "日志 01"]);
  expect(await page.evaluate(() => localStorage.getItem("dxcc_wanted_done"))).toBe(
    JSON.stringify(["BV9P", "ZS8"]),
  );

  // 勾选新实体：写入存档并点亮进度格。
  const bhutan = page.locator(".md-rare-row", { hasText: "不丹" });
  await bhutan.getByRole("checkbox").click();
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("04 / 20");
  await expect(page.locator(".md-rare-progress-sub span")).toHaveText(["手动 03", "日志 01"]);
  expect(await page.evaluate(() => localStorage.getItem("dxcc_wanted_done"))).toBe(
    JSON.stringify(["BV9P", "ZS8", "A5"]),
  );

  // 搜索：防抖后只过滤行，进度与勾选不变；无命中显示空态，清空恢复 20 条。
  const input = page.locator("#md-rare-q");
  await input.fill("P5");
  await expect(page.locator(".md-rare-row")).toHaveCount(1, { timeout: 1000 });
  await expect(page.locator(".md-rare-search-hint")).toHaveText("1 / 20 条 · 不区分大小写");
  await expect(page.locator(".md-rare-row").locator(".md-rare-prefix")).toHaveText("P5");
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("04 / 20");
  await expect(page.locator(".md-rare-group")).toHaveCount(3);

  await input.fill("zz");
  await expect(page.locator(".md-rare-row")).toHaveCount(0, { timeout: 1000 });
  await expect(page.locator(".md-rare-search-hint")).toHaveText("0 / 20 条 · 不区分大小写");
  await expect(page.locator(".md-rare-empty")).toBeVisible();
  await expect(page.locator(".md-rare-empty-query")).toHaveText("zz · 0 / 20");
  await expect(page.locator(".md-rare-empty")).toContainText("没有匹配的前缀或实体；清空关键词恢复 20 条。");
  await expect(page.locator(".md-rare-progress-head b")).toHaveText("04 / 20");

  await input.fill("");
  await expect(page.locator(".md-rare-row")).toHaveCount(20, { timeout: 1000 });
  await expect(page.locator(".md-rare-empty")).toHaveCount(0);
});

for (const locale of LOCALES) {
  test(`现代风 DXCC 稀有度榜单：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openMostWanted(page, { locale });

    await expect(
      page.getByRole("heading", { level: 1, name: ui(locale, "shell.dxcc-most-wanted") }),
    ).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(
      ui(locale, "knowledge.rare-kicker"),
    );
    await expect(page.locator(".md-rare-title-en")).toHaveText(
      ui(locale, "knowledge.rare-title-en"),
    );
    await expect(page.locator(".md-rare-count")).toHaveText(
      [
        uiF(locale, "knowledge.rare-count-entities", ["20"]),
        uiF(locale, "knowledge.rare-count-levels", ["3"]),
        uiF(locale, "knowledge.rare-count-live", ["30"]),
      ].join(" · "),
    );
    await expect(page.locator(".md-lede")).toHaveText(ui(locale, "log.dxcc-most-wanted-list"));
    await expect(page.locator(".md-rare-intro")).toHaveText(ui(locale, "knowledge.rare-intro"));
    await expect(page.locator(".md-rare-readpath-label")).toHaveText(
      ui(locale, "knowledge.aw-readpath-label"),
    );
    await expect(page.locator(".md-rare-readpath-item")).toHaveText([
      `01${ui(locale, "knowledge.rare-readpath-1")}`,
      `02${ui(locale, "knowledge.rare-readpath-2")}`,
      `03${ui(locale, "knowledge.rare-readpath-3")}`,
    ]);
    await expect(page.locator(".md-rare-tag")).toHaveText([
      ui(locale, "knowledge.rare-tag-live"),
      ui(locale, "knowledge.rare-tag-watch"),
    ]);
    await expect(page.locator(".md-rare-bound-label")).toHaveText(
      ui(locale, "knowledge.anz-scope-label"),
    );
    await expect(page.locator(".md-rare-bound-text")).toHaveText(
      uiF(locale, "knowledge.rare-scope", ["20"]),
    );

    const levelLabels = LEVELS.map((level) => body(locale, level));
    await expect(page.locator(".md-rare-specimen")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-specimen-aria", [
        "20",
        levelLabels[0],
        "5",
        levelLabels[1],
        "11",
        levelLabels[2],
        "4",
      ]),
    );
    await expect(page.locator(".md-rare-specimen-head span")).toHaveText([
      ui(locale, "knowledge.rare-specimen-head"),
      ui(locale, "knowledge.rare-specimen-tag"),
    ]);
    await expect(page.locator(".md-rare-ladder-label")).toHaveText(levelLabels);
    await expect(page.locator(".md-rare-ladder-band b")).toHaveText(["05", "11", "04"]);
    await expect(page.locator(".md-rare-specimen-note")).toHaveText(
      uiF(locale, "knowledge.rare-specimen-note", ["5", "11", "4"]),
    );
    await expect(page.locator(".md-rare-specimen-foot span")).toHaveText([
      ui(locale, "knowledge.rare-specimen-foot"),
      uiF(locale, "knowledge.rare-specimen-foot-right", ["20", "3"]),
    ]);

    await expect(page.locator(".md-rare-readout-value b")).toHaveText(["20", "03", "30", "08"]);
    await expect(page.locator(".md-rare-readout-value span")).toHaveText([
      uiCount(locale, "rpg.dex-unit", 20),
      ui(locale, "knowledge.rare-readout-unit-levels"),
      ui(locale, "knowledge.rare-readout-unit-count"),
      ui(locale, "knowledge.rare-readout-unit-count"),
    ]);
    await expect(page.locator(".md-rare-readout-label")).toHaveText([
      ui(locale, "knowledge.rare-readout-entities"),
      ui(locale, "radio.rarity"),
      ui(locale, "knowledge.rare-readout-live"),
      ui(locale, "knowledge.rare-readout-notes"),
    ]);
    await expect(page.locator(".md-rare-readout-note")).toHaveText([
      uiF(locale, "knowledge.rare-readout-entities-note", ["20"]),
      uiF(locale, "knowledge.rare-readout-levels-note", ["5", "11", "4"]),
      ui(locale, "knowledge.rare-readout-live-note"),
      uiF(locale, "knowledge.rare-readout-notes-note", ["4", "4"]),
    ]);

    const live = page.locator("#md-rare-live");
    await expect(live.locator(".md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.rare-live-title"),
    );
    await expect(live.locator(".md-panel-head-meta")).toHaveText(
      uiF(locale, "knowledge.rare-live-meta", ["30"]),
    );
    await expect(live.locator(".md-rare-panel-intro")).toHaveText(
      ui(locale, "knowledge.rare-live-intro"),
    );
    await expect(page.locator(".md-rare-live-state")).toHaveText(
      ui(locale, "knowledge.rare-live-state-ready"),
    );
    await expect(page.locator(".md-rare-live-count")).toHaveText("30 / 30");
    await expect(page.locator(".md-rare-live-source")).toHaveText(
      ui(locale, "knowledge.rare-live-source"),
    );
    await expect(page.locator(".md-rare-live-legend span")).toHaveText([
      "RANK",
      ui(locale, "knowledge.rare-live-legend-adif"),
      ui(locale, "knowledge.rare-live-legend-bar"),
    ]);
    await expect(page.locator(".md-rare-live-grid")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-live-grid-aria", ["30"]),
    );
    await expect(page.locator(".md-rare-live-row")).toHaveCount(30);
    await expect(page.locator(".md-rare-live-row").nth(0)).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-live-row-aria", ["1", "344"]),
    );
    await expect(page.locator(".md-rare-live-row").nth(29)).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-live-row-aria", ["30", "150"]),
    );
    await expect(live.locator(".md-panel-foot .md-rare-foot-line").nth(0)).toHaveText(
      ui(locale, "log.data-from-club-log"),
    );
    await expect(live.locator(".md-panel-foot .md-rare-foot-line").nth(1)).toHaveText(
      uiF(locale, "knowledge.rare-live-foot-2", ["30"]),
    );

    await revealAll(page);

    const watch = page.locator("#md-rare-watch");
    await expect(watch.locator(".md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.rare-watch-title"),
    );
    await expect(watch.locator(".md-panel-head-meta")).toHaveText(
      uiF(locale, "knowledge.rare-watch-meta", ["20"]),
    );
    await expect(watch.locator(".md-rare-panel-intro")).toHaveText(
      ui(locale, "knowledge.rare-watch-intro"),
    );
    await expect(page.locator("label[for='md-rare-q']")).toHaveText(
      ui(locale, "knowledge.rare-search-label"),
    );
    await expect(page.locator("#md-rare-q")).toHaveAttribute(
      "placeholder",
      ui(locale, "log.search-prefix-or-entity"),
    );
    await expect(page.locator(".md-rare-search-hint")).toHaveText(
      uiF(locale, "knowledge.rare-search-hint", ["20", "20"]),
    );
    await expect(page.locator(".md-rare-progress-head span")).toHaveText(ui(locale, "log.worked"));
    await expect(page.locator(".md-rare-progress-head b")).toHaveText("00 / 20");
    await expect(page.locator(".md-rare-progress-sub span")).toHaveText([
      `${ui(locale, "knowledge.rare-progress-manual")} 00`,
      `${ui(locale, "radio.log")} 00`,
    ]);
    await expect(page.locator(".md-rare-progress-sub b")).toHaveText(["00", "00"]);
    await expect(page.locator(".md-rare-group-head h3")).toHaveText(levelLabels);
    await expect(page.locator(".md-rare-group-count")).toHaveText(["05", "11", "04"]);
    await expect(page.locator(".md-rare-group-done")).toHaveText([
      `${ui(locale, "log.worked")} 00 / 05`,
      `${ui(locale, "log.worked")} 00 / 11`,
      `${ui(locale, "log.worked")} 00 / 04`,
    ]);
    await expect(page.locator(".md-rare-group-done b")).toHaveText([
      "00 / 05",
      "00 / 11",
      "00 / 04",
    ]);
    await expect(page.locator(".md-rare-row")).toHaveCount(20);
    await expect(page.locator(".md-rare-row").nth(0).locator(".md-rare-prefix")).toHaveText("P5");
    await expect(page.locator(".md-rare-row").nth(0).locator(".md-rare-name")).toHaveText(
      body(locale, "朝鲜"),
    );
    await expect(page.locator(".md-rare-row").nth(0).locator(".md-rare-level > span:last-child")).toHaveText(
      levelLabels[0],
    );
    await expect(page.locator(".md-rare-row").nth(0).getByRole("checkbox")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-checkbox-aria", [
        body(locale, "朝鲜"),
        "P5",
        ui(locale, "radio.not-worked-label"),
      ]),
    );
    await expect(watch.locator(".md-panel-foot .md-rare-foot-line").nth(0)).toHaveText(
      ui(locale, "knowledge.rare-watch-foot-1"),
    );
    await expect(watch.locator(".md-panel-foot .md-rare-foot-line").nth(1)).toHaveText(
      ui(locale, "knowledge.rare-watch-foot-2"),
    );

    const notes = page.locator("#md-rare-notes");
    await expect(notes.locator(".md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.rare-notes-title"),
    );
    await expect(notes.locator(".md-panel-head-meta")).toHaveText(
      uiF(locale, "knowledge.rare-notes-meta", ["4", "4"]),
    );
    await expect(page.locator(".md-rare-subhead h3")).toHaveText([
      ui(locale, "log.rarity-concepts"),
      ui(locale, "log.chasing-strategy"),
    ]);
    await expect(page.locator(".md-rare-subhead span")).toHaveText([
      uiF(locale, "knowledge.rare-concepts-meta", ["4"]),
      uiF(locale, "knowledge.rare-tips-meta", ["4"]),
    ]);
    await expect(page.locator(".md-rare-concept h4")).toHaveText(
      CONCEPTS.map(([term]) => body(locale, term)),
    );
    await expect(page.locator(".md-rare-concept p")).toHaveText(
      CONCEPTS.map(([, desc]) => body(locale, desc)),
    );
    await expect(page.locator(".md-rare-tip p")).toHaveText(TIPS.map((tip) => body(locale, tip)));
    await expect(notes.locator(".md-panel-foot")).toHaveText(
      ui(locale, "knowledge.rare-notes-foot"),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-rare-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-rare-page [aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));
      for (const label of labels) {
        expect(label, `${locale} aria-label 不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [
      1440, 1200, 1100, 1024, 1023, 900, 899, 720, 719, 640, 480, 479, 390, 360, 320,
    ];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const labels = Array.from(document.querySelectorAll(".md-rare-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const headSide = q(".md-rare-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const meta = q("#md-rare-watch .md-panel-head-meta");
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          readoutCols: cols(".md-rare-readout"),
          notesCols: cols(".md-rare-notes-grid"),
          rowsCols: cols(".md-rare-rows"),
          toolbarCols: cols(".md-rare-watch-toolbar"),
          liveCols: cols(".md-rare-live-grid"),
          headSideW: headSide.width,
          headW,
          titleSize: cs(".md-rare-page .md-article-title").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-rare-watch .md-panel-head-title"),
            "::before",
          ).content,
          metaPosition: getComputedStyle(meta).position,
          levelDisplay: cs(".md-rare-level").display,
          ticks: document.querySelectorAll(".md-rare-specimen-ticks i").length,
          watchH: q("#md-rare-watch").getBoundingClientRect().height,
          notesH: q("#md-rare-notes").getBoundingClientRect().height,
          hanCount: labels.length,
          minHanSize: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数分列`).toBe(width < 720 ? 2 : 4);
      expect(layout.notesCols, `${tag} 读法分栏`).toBe(width < 900 ? 1 : 2);
      expect(layout.rowsCols, `${tag} 清单分列`).toBe(width < 720 ? 1 : 2);
      expect(layout.toolbarCols, `${tag} 工具栏分列`).toBe(width < 720 ? 1 : 2);
      expect(layout.liveCols, `${tag} 实时榜两列`).toBe(2);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.metaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.levelDisplay, `${tag} 档位文字显隐`).toBe(width < 480 ? "none" : "flex");
      expect(layout.ticks, `${tag} 阶梯刻度格数`).toBe(20);
      expect(layout.watchH, `${tag} 猎取清单实高不低于占位`).toBeGreaterThanOrEqual(720);
      expect(layout.notesH, `${tag} 读法与策略实高不低于占位`).toBeGreaterThanOrEqual(336);
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(360, 0);
      } else {
        expect(layout.headSideW, `${tag} 阶梯样本整宽`).toBeCloseTo(layout.headW, 0);
      }
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字文本`).toBeGreaterThan(0);
        expect(layout.minHanSize, `${tag} 汉字最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

test("现代风 DXCC 稀有度榜单：原地切换语言时读数、实时榜、清单与读法同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openMostWanted(page, { locale: "zh" });
  await revealAll(page);
  const expectCopy = async (locale: Locale) => {
    const levelLabels = LEVELS.map((level) => body(locale, level));
    await expect(page.locator(".md-article-title")).toHaveText(
      ui(locale, "shell.dxcc-most-wanted"),
    );
    await expect(page.locator(".md-rare-specimen")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-specimen-aria", [
        "20",
        levelLabels[0],
        "5",
        levelLabels[1],
        "11",
        levelLabels[2],
        "4",
      ]),
    );
    await expect(page.locator(".md-rare-head-side")).toContainText(
      ui(locale, "knowledge.rare-specimen-head"),
    );
    await expect(page.locator(".md-rare-live-grid")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-live-grid-aria", ["30"]),
    );
    await expect(page.locator(".md-rare-live-source")).toHaveText(
      ui(locale, "knowledge.rare-live-source"),
    );
    await expect(page.locator(".md-rare-progress-head span")).toHaveText(ui(locale, "log.worked"));
    await expect(page.locator(".md-rare-progress-sub span")).toHaveText([
      `${ui(locale, "knowledge.rare-progress-manual")} 00`,
      `${ui(locale, "radio.log")} 00`,
    ]);
    await expect(page.locator(".md-rare-group-done").nth(0)).toHaveText(
      `${ui(locale, "log.worked")} 00 / 05`,
    );
    await expect(page.locator(".md-rare-row").nth(0).locator(".md-rare-name")).toHaveText(
      body(locale, "朝鲜"),
    );
    await expect(
      page.locator(".md-rare-row").nth(0).locator("[role='checkbox']"),
    ).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.rare-checkbox-aria", [
        body(locale, "朝鲜"),
        "P5",
        ui(locale, "radio.not-worked-label"),
      ]),
    );
  };
  await expectCopy("zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(locale);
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
  test(`现代风 DXCC 稀有度榜单：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openMostWanted(page, { locale, theme });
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

test("像素风 DXCC 稀有度榜单：保留旧版实时榜、概念、进度追踪与策略", async ({ page }) => {
  await stubWanted(page);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/most-wanted");
  await expect(page.locator(".md-rare-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("DXCC 稀有度榜单");
  expect(mainText).toContain("实时最稀有榜");
  expect(mainText).toMatch(/DXCC 344/);
  expect(mainText).toContain("稀有度概念");
  expect(mainText).toContain("通联进度追踪");
  expect(mainText).toContain("追台策略");
  expect(mainText).toContain(CONCEPTS[0][1]);
  expect(mainText).toContain(TIPS[0]);
  expect(mainText).toContain("自测 3 题");
});
