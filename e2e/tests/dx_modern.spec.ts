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
 * 现代风 DX 远距离通信技巧（`/dx`，S9 分裂台 SPLIT CONSOLE）。
 *
 * 覆盖：页头（眉标 / 标题 + 等宽后缀 / 三组派生计数 / 副标题 / 范围说明 / 三读数 +
 * 360px 分裂台：A/B 双轨 + UP 连线 + DX 窗口条 + 三格读数）/ 01 四张通道卡 /
 * 02 追台四拍（呼叫堆 + 四条「原文 + 要做 + 禁止 / 条件」）；三语 × 13 档宽度零溢出与
 * 版式断言；Deferred 分批挂载与占位（30rem）；深浅色 axe 扫描；像素风旧版冒烟。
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

/** 与 `ham_web_core::dx::DX_CONCEPTS` 同序的 4 条概念（术语 / 说明）。 */
const CONCEPTS = [
  ["分裂操作 Split", "DX 电台在 A 频率收听、B 频率发射，避免互相干扰，是追 DX 的基本功。"],
  [
    "收听间隙 Listening up",
    "DX 台指定在发射频率上方 1–10 kHz 收听，需把发射频率设到其收听频率。",
  ],
  ["DX 窗口", "各波段专供 DX 台发射、本地台守听的约定频段（如 20m 14.190–14.200）。"],
  ["Pileup", "大量电台同时呼叫稀有台形成的堆积，需遵守礼仪、耐心守听。"],
] as const;

const CONCEPT_EN = ["SPLIT OPERATION", "LISTENING UP", "DX WINDOW", "PILEUP"] as const;
const CONCEPT_TAGS = ["A / B", "UP", "20m", "PILE"] as const;
const CONCEPT_TONES = ["blue", "gold", "accent", "green"] as const;
const CONCEPT_KEYS = [
  "A 听 · B 发",
  "UP 1–10 kHz",
  "20m 14.190–14.200",
  "同时呼叫 · 耐心守听",
] as const;

/** 与 `ham_web_core::dx::DX_TIPS` 同序的 4 条要点。 */
const TIPS = [
  "先守听，弄清 DX 台的收听频率（split 方向）再呼叫，不要在其发射频率上呼叫。",
  "只报自己呼号，简洁重复 1–2 次即可，避免冗长。",
  "被点到才发射，未点到勿反复呼叫，避免制造干扰。",
  "稀有台按分区/前缀点名时，耐心等待轮到你的分区。",
] as const;

const TIP_TAGS = ["守听", "呼叫", "发射", "排队"] as const;
const TIP_EN = ["LISTEN", "CALL", "TRANSMIT", "WAIT"] as const;
const TIP_KEYS = [
  "守听 · split 方向",
  "只报呼号 · 1–2 次",
  "被点才发射",
  "按分区 / 前缀等待",
] as const;
const TIP_ACTIONS = [
  "先守听，弄清 DX 台的收听频率（split 方向）再呼叫",
  "只报自己呼号，简洁重复 1–2 次",
  "被点到才发射",
  "耐心等待轮到你的分区",
] as const;
const TIP_BOUNDARY_LABELS = ["禁止", "禁止", "禁止", "条件"] as const;
const TIP_BOUNDARIES = [
  "不要在其发射频率上呼叫",
  "避免冗长",
  "未点到勿反复呼叫",
  "稀有台按分区/前缀点名时",
] as const;
const TIP_TONES = ["blue", "gold", "accent", "green"] as const;
const CALLER_NOS = ["CALL 01", "CALL 02", "CALL 03", "CALL 04", "CALL 05", "CALL 06"] as const;

const CONCEPT_KEY_KEYS: Record<string, string> = {
  "A 听 · B 发": "knowledge.dx-split-listen",
  "同时呼叫 · 耐心守听": "knowledge.dx-pileup-key",
};

const TIP_TAG_KEYS: Record<string, string> = {
  守听: "knowledge.so-k-listen",
  呼叫: "knowledge.cw-phase-call-title",
  发射: "rpg.attack",
  排队: "knowledge.dx-tip-tag-wait",
};

const TIP_KEY_KEYS: Record<string, string> = {
  "守听 · split 方向": "knowledge.dx-tip-key-listen",
  "只报呼号 · 1–2 次": "knowledge.dx-tip-key-call",
  "被点才发射": "knowledge.dx-tip-key-transmit",
  "按分区 / 前缀等待": "knowledge.dx-tip-key-wait",
};

const TIP_ACTION_KEYS: Record<string, string> = {
  "先守听，弄清 DX 台的收听频率（split 方向）再呼叫": "knowledge.dx-tip-do-listen",
  "只报自己呼号，简洁重复 1–2 次": "knowledge.dx-tip-do-call",
  被点到才发射: "knowledge.dx-tip-do-transmit",
  耐心等待轮到你的分区: "knowledge.dx-tip-do-wait",
};

const BOUNDARY_LABEL_KEYS: Record<string, string> = {
  禁止: "knowledge.dx-boundary-ban",
  条件: "knowledge.dsp-role-condition",
};

const TIP_BOUNDARY_KEYS: Record<string, string> = {
  不要在其发射频率上呼叫: "knowledge.dx-tip-ban-listen",
  避免冗长: "knowledge.dx-tip-ban-call",
  未点到勿反复呼叫: "knowledge.dx-tip-ban-transmit",
  "稀有台按分区/前缀点名时": "knowledge.dx-tip-cond-wait",
};

function conceptKey(locale: Locale, zh: string): string {
  const key = CONCEPT_KEY_KEYS[zh];
  return key ? ui(locale, key) : zh;
}

function tipTag(locale: Locale, zh: string): string {
  return ui(locale, TIP_TAG_KEYS[zh]);
}

function tipKey(locale: Locale, zh: string): string {
  return ui(locale, TIP_KEY_KEYS[zh]);
}

function tipAction(locale: Locale, zh: string): string {
  return ui(locale, TIP_ACTION_KEYS[zh]);
}

function boundaryLabel(locale: Locale, zh: string): string {
  return ui(locale, BOUNDARY_LABEL_KEYS[zh]);
}

function tipBoundary(locale: Locale, zh: string): string {
  return ui(locale, TIP_BOUNDARY_KEYS[zh]);
}

async function attrList(page: Page, selector: string, name: string): Promise<(string | null)[]> {
  return page
    .locator(selector)
    .evaluateAll((els, attr) => els.map((el) => el.getAttribute(attr)), name);
}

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

async function openDx(
  page: Page,
  options: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const locale = options.locale ?? "zh";
  const theme = options.theme ?? "dark";
  await routeKnowledge(page);
  await page.addInitScript(
    ({ locale, theme }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", locale);
      localStorage.setItem("theme", theme);
    },
    { locale, theme },
  );
  await page.goto("/dx");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-dx-sequence")).toHaveCount(1, { timeout: 10_000 });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await expect(page.locator("#md-dx-sequence")).toBeVisible();
  await page.locator("#md-dx-sequence").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await waitSettled(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风 DX 远距离通信技巧：页头三读数、分裂台、01 核心概念与 02 追台四拍", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openDx(page);

  // 页头：身份 + 派生计数 + 副标题 + 范围说明。
  await expect(page.getByRole("heading", { level: 1, name: "DX 远距离通信技巧" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("OPERATING / DX CHASING");
  await expect(page.locator(".md-dx-title-en")).toHaveText("DX TECHNIQUES");
  await expect(page.locator(".md-dx-count")).toHaveText("4 概念 · 4 要点 · 12 段文字");
  await expect(page.locator(".md-lede")).toHaveText("分裂操作 · DX 窗口 · Pileup 礼仪");
  await expect(page.locator(".md-dx-scope")).toHaveText(
    "只做速查：split 怎么听、up 多宽、DX 窗口在哪、pileup 怎么排队。实时热点 / DX 远征 / 稀有度分别属于 /dx-spots、/dxpedition、/most-wanted。",
  );

  // 页头三读数。
  await expect(page.locator(".md-dx-fact dt")).toHaveText(["听 / 发", "UP", "20m 窗口"]);
  await expect(page.locator(".md-dx-fact-value")).toHaveText([
    "A 听 · B 发",
    "1–10",
    "14.190–14.200",
  ]);
  await expect(page.locator(".md-dx-fact-unit")).toHaveText(["kHz"]);
  await expect(page.locator(".md-dx-fact-value")).toHaveClass([
    "md-dx-fact-value",
    "md-dx-fact-value md-mono",
    "md-dx-fact-value md-mono",
  ]);

  // 右栏分裂台：A/B 双轨 + UP 连线 + 窗口条 + 三格读数 + 示意注。
  const console = page.locator(".md-dx-console");
  await expect(console).toHaveAttribute("role", "img");
  await expect(console).toHaveAttribute(
    "aria-label",
    "分裂台示意：A 听 · B 发，UP 1–10 kHz，DX 窗口 20m 14.190–14.200（专供 DX 发射 · 本地守听）；不是电台实时频率。",
  );
  await expect(page.locator(".md-dx-console-head span")).toHaveText([
    "分裂台 / SPLIT CONSOLE",
    "A / B",
  ]);
  await expect(page.locator(".md-dx-vfo-label")).toHaveText([
    "ADX 收听 · RX",
    "BDX 发射 · TX",
  ]);
  await expect(page.locator(".md-dx-vfo")).toHaveCount(2);
  await expect(page.locator(".md-dx-vfo").nth(0)).toHaveAttribute("data-vfo", "a");
  await expect(page.locator(".md-dx-vfo").nth(1)).toHaveAttribute("data-vfo", "b");
  await expect(page.locator(".md-dx-pair")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-dx-split-up")).toHaveText("UP 1–10 kHz");
  await expect(page.locator(".md-dx-window-head")).toHaveText(
    "DX WINDOW / 20m 示例14.190–14.200",
  );
  await expect(page.locator(".md-dx-window-bar")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-dx-window-scale span")).toHaveText([
    "14.190",
    "专供 DX 发射 · 本地守听",
    "14.200",
  ]);
  await expect(page.locator(".md-dx-console-read > div")).toHaveCount(3);
  await expect(page.locator(".md-dx-console-read > div > span")).toHaveText(["A 听", "B 发", "UP"]);
  await expect(page.locator(".md-dx-console-read b")).toHaveText(["DX RX", "DX TX", "1–10"]);
  await expect(page.locator(".md-dx-console-read i")).toHaveText(["kHz"]);
  await expect(page.locator(".md-dx-console-note")).toHaveText(
    "示意：A/B 分工、up 幅度与窗口刻度只用于读图，不是电台实时频率。",
  );

  // 01 核心概念：4 张通道卡。
  const concepts = page.locator("#md-dx-concepts");
  await expect(concepts.locator(".md-panel-head-title")).toHaveText("01 核心概念 / CONCEPTS");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("4 条");
  await expect(page.locator(".md-dx-concept")).toHaveCount(4);
  expect(await attrList(page, ".md-dx-concept", "data-tone")).toEqual([...CONCEPT_TONES]);
  await expect(page.locator(".md-dx-c-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(page.locator(".md-dx-c-en")).toHaveText([...CONCEPT_EN]);
  await expect(page.locator(".md-dx-c-tag")).toHaveText([...CONCEPT_TAGS]);
  await expect(page.locator(".md-dx-c-title")).toHaveText(CONCEPTS.map(([term]) => term));
  await expect(page.locator(".md-dx-c-desc")).toHaveText(CONCEPTS.map(([, desc]) => desc));
  await expect(page.locator(".md-dx-c-key")).toHaveText([...CONCEPT_KEYS]);
  const glyphs = await page
    .locator(".md-dx-glyph-svg")
    .evaluateAll((els) =>
      els.map((el) => ({
        viewBox: el.getAttribute("viewBox"),
        hidden: el.getAttribute("aria-hidden"),
        focusable: el.getAttribute("focusable"),
      })),
    );
  expect(glyphs).toEqual(
    Array(4).fill({ viewBox: "0 0 96 48", hidden: "true", focusable: "false" }),
  );

  await revealAll(page);

  // 02 追台四拍：呼叫堆。
  const sequence = page.locator("#md-dx-sequence");
  await expect(sequence.locator(".md-panel-head-title")).toHaveText("02 追台四拍 / PILEUP SEQUENCE");
  await expect(sequence.locator(".md-panel-head-meta")).toHaveText("4 条");
  const stack = page.locator(".md-dx-stack");
  await expect(stack).toHaveAttribute("role", "img");
  await expect(stack).toHaveAttribute(
    "aria-label",
    "Pileup 堆叠示意：多台同时呼叫，被点到的一台发射，其余守听；条数、宽度与选中项不代表实时呼叫、概率或真实呼号。",
  );
  await expect(page.locator(".md-dx-stack-head span")).toHaveText(["呼叫堆 / PILEUP", "6 CALL"]);
  await expect(page.locator(".md-dx-stack-dx span")).toHaveText("DX");
  await expect(page.locator(".md-dx-stack-dx b")).toHaveText("A 听 · B 发");
  await expect(page.locator(".md-dx-callers li")).toHaveCount(6);
  await expect(page.locator(".md-dx-callers li > span")).toHaveText([...CALLER_NOS]);
  await expect(page.locator(".md-dx-callers li[data-state='hit']")).toHaveCount(1);
  await expect(page.locator(".md-dx-callers li").nth(3)).toHaveAttribute("data-state", "hit");
  await expect(page.locator(".md-dx-callers li").nth(3).locator("i")).toHaveAttribute(
    "style",
    /--w:\s*88%/,
  );
  await expect(page.locator(".md-dx-callers li > b")).toHaveText("被点到");
  await expect(page.locator(".md-dx-callers li[data-state='hit'] > b")).toHaveText("被点到");
  await expect(page.locator(".md-dx-stack-legend span")).toHaveText([
    "被点到 → 发射",
    "未点到 → 守听",
  ]);
  await expect(page.locator(".md-dx-stack-note")).toHaveText(
    "堆叠示意：条数、宽度与选中项不代表实时呼叫、概率或真实呼号。",
  );

  // 02 追台四拍：四条要点。
  await expect(page.locator(".md-dx-step")).toHaveCount(4);
  expect(await attrList(page, ".md-dx-step", "data-tone")).toEqual([...TIP_TONES]);
  expect(await attrList(page, ".md-dx-step", "data-boundary")).toEqual([
    "ban",
    "ban",
    "ban",
    "cond",
  ]);
  await expect(page.locator(".md-dx-step-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(page.locator(".md-dx-step-tag")).toHaveText([...TIP_TAGS]);
  await expect(page.locator(".md-dx-step-en")).toHaveText([...TIP_EN]);
  await expect(page.locator(".md-dx-step-key")).toHaveText([...TIP_KEYS]);
  await expect(page.locator(".md-dx-step-text")).toHaveText([...TIPS]);
  await expect(page.locator(".md-dx-step-do i")).toHaveText(Array(4).fill("要做"));
  await expect(page.locator(".md-dx-step-do")).toHaveText(
    TIP_ACTIONS.map((action) => `要做${action}`),
  );
  await expect(page.locator(".md-dx-step-boundary i")).toHaveText([...TIP_BOUNDARY_LABELS]);
  await expect(page.locator(".md-dx-step-boundary")).toHaveText(
    TIP_BOUNDARIES.map((boundary, index) => `${TIP_BOUNDARY_LABELS[index]}${boundary}`),
  );

  // 结构：页头 h1 → 2 个面板 h2 → 4 个概念 h3；只读速查页没有输入、按钮、链接或表格。
  await expect(page.locator(".md-dx-page h1")).toHaveCount(1);
  await expect(page.locator(".md-dx-page h2")).toHaveCount(2);
  await expect(page.locator(".md-dx-page h3")).toHaveCount(4);
  await expect(page.locator(".md-dx-page input, .md-dx-page select, .md-dx-page textarea")).toHaveCount(0);
  await expect(page.locator(".md-dx-page button, .md-dx-page a, .md-dx-page table")).toHaveCount(0);

  // 设计期说明文字不进产品页。
  const pageText = await page.locator(".md-dx-page").innerText();
  for (const forbidden of [
    "逐字照录",
    "原文照录",
    "呈现派生",
    "取自 core",
    "crates/",
    "STATIC",
    "SIG ·",
    "数据契约",
    "版式状态",
    "族级参考",
    "路由外壳",
    "外壳追加",
    "原文顺序",
    "原文",
    "示意样本",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-dx-page")).not.toContainText("{}");
  await expect(page.locator(".md-dx-page")).not.toContainText("undefined");
});

test("现代风 DX 远距离通信技巧：首帧挂页头与 01，02 追台四拍分批挂载且占位不高于实高", async ({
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
      ".md-dx-page .md-page-head",
      "#md-dx-concepts .md-dx-concept",
      "#md-dx-sequence .md-dx-step",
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
            root.querySelectorAll<HTMLElement>(".md-dx-page > [aria-hidden='true']"),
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
      link.href = "/dx";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  expect(batches, "页头、01 与 02 都应挂载").not.toContain(0);
  expect(batches.slice(0, 2), "页头与 01 核心概念应同步出现在首帧").toEqual([
    batches[0],
    batches[0],
  ]);
  expect(batches[2], "02 追台四拍不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([480]);
  // 占位取三语全宽度实测最低实高下限（30rem = 480px ≤ 482px）。
  await expect(page.locator("#md-dx-sequence")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.querySelector("#md-dx-sequence")!.getBoundingClientRect().height,
    );
    expect(height, `@ ${width} 追台四拍挂载后不应收缩`).toBeGreaterThanOrEqual(480);
  }
});

for (const locale of LOCALES) {
  test(`现代风 DX 远距离通信技巧：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openDx(page, { locale });

    const split = ui(locale, "knowledge.dx-split-listen");
    const upFull = "UP 1–10 kHz";
    const windowFull = "20m 14.190–14.200";
    const windowUse = ui(locale, "knowledge.dx-window-use");

    await expect(
      page.getByRole("heading", { level: 1, name: ui(locale, "shell.dx-techniques") }),
    ).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(
      ui(locale, "knowledge.dx-kicker"),
    );
    await expect(page.locator(".md-dx-title-en")).toHaveText(ui(locale, "knowledge.dx-title-en"));
    await expect(page.locator(".md-dx-count")).toHaveText(
      [
        uiCount(locale, "knowledge.mdm-concept-count", 4),
        uiCount(locale, "knowledge.lc-tip-count", 4),
        uiCount(locale, "knowledge.wspr-segment-count", 12),
      ].join(" · "),
    );
    await expect(page.locator(".md-lede")).toHaveText(
      ui(locale, "radio.split-operation-dx-window"),
    );
    await expect(page.locator(".md-dx-scope")).toHaveText(ui(locale, "knowledge.dx-intro"));

    await expect(page.locator(".md-dx-fact dt")).toHaveText([
      ui(locale, "knowledge.dx-fact-listen"),
      "UP",
      uiF(locale, "knowledge.dx-fact-window", ["20m"]),
    ]);
    await expect(page.locator(".md-dx-fact-value")).toHaveText([split, "1–10", "14.190–14.200"]);

    const console = page.locator(".md-dx-console");
    await expect(console).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.dx-console-aria", [split, upFull, windowFull, windowUse]),
    );
    await expect(page.locator(".md-dx-console-head span")).toHaveText([
      ui(locale, "knowledge.dx-console-title"),
      "A / B",
    ]);
    await expect(page.locator(".md-dx-vfo-label")).toHaveText([
      `A${ui(locale, "knowledge.dx-console-rx")}`,
      `B${ui(locale, "knowledge.dx-console-tx")}`,
    ]);
    await expect(page.locator(".md-dx-split-up")).toHaveText(upFull);
    await expect(page.locator(".md-dx-window-head")).toHaveText(
      `${uiF(locale, "knowledge.dx-window-title", ["20m"])}14.190–14.200`,
    );
    await expect(page.locator(".md-dx-window-scale span")).toHaveText([
      "14.190",
      windowUse,
      "14.200",
    ]);
    await expect(page.locator(".md-dx-console-read > div > span")).toHaveText([
      ui(locale, "knowledge.dx-read-rx"),
      ui(locale, "knowledge.dx-read-tx"),
      "UP",
    ]);
    await expect(page.locator(".md-dx-console-read b")).toHaveText(["DX RX", "DX TX", "1–10"]);
    await expect(page.locator(".md-dx-console-note")).toHaveText(
      ui(locale, "knowledge.dx-console-note"),
    );

    await revealAll(page);

    await expect(page.locator("#md-dx-concepts .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.ms-concepts-title"),
    );
    await expect(page.locator("#md-dx-concepts .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 4),
    );
    await expect(page.locator(".md-dx-c-title")).toHaveText(
      CONCEPTS.map(([term]) => body(locale, term)),
    );
    await expect(page.locator(".md-dx-c-desc")).toHaveText(
      CONCEPTS.map(([, desc]) => body(locale, desc)),
    );
    await expect(page.locator(".md-dx-c-key")).toHaveText(
      CONCEPT_KEYS.map((key) => conceptKey(locale, key)),
    );

    await expect(page.locator("#md-dx-sequence .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.dx-sequence-title"),
    );
    await expect(page.locator("#md-dx-sequence .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 4),
    );
    const stack = page.locator(".md-dx-stack");
    await expect(stack).toHaveAttribute("aria-label", ui(locale, "knowledge.dx-stack-aria"));
    await expect(page.locator(".md-dx-stack-head span")).toHaveText([
      ui(locale, "knowledge.dx-stack-title"),
      uiF(locale, "knowledge.dx-stack-count", ["6"]),
    ]);
    await expect(page.locator(".md-dx-stack-dx b")).toHaveText(split);
    await expect(page.locator(".md-dx-callers li > b")).toHaveText(ui(locale, "knowledge.dx-stack-hit"));
    await expect(page.locator(".md-dx-stack-legend span")).toHaveText([
      ui(locale, "knowledge.dx-stack-legend-hit"),
      ui(locale, "knowledge.dx-stack-legend-wait"),
    ]);
    await expect(page.locator(".md-dx-stack-note")).toHaveText(
      ui(locale, "knowledge.dx-stack-note"),
    );

    await expect(page.locator(".md-dx-step-tag")).toHaveText(
      TIP_TAGS.map((tag) => tipTag(locale, tag)),
    );
    await expect(page.locator(".md-dx-step-key")).toHaveText(
      TIP_KEYS.map((key) => tipKey(locale, key)),
    );
    await expect(page.locator(".md-dx-step-text")).toHaveText(TIPS.map((tip) => body(locale, tip)));
    await expect(page.locator(".md-dx-step-do")).toHaveText(
      TIP_ACTIONS.map(
        (action) => `${ui(locale, "knowledge.dx-do-label")}${tipAction(locale, action)}`,
      ),
    );
    await expect(page.locator(".md-dx-step-boundary")).toHaveText(
      TIP_BOUNDARIES.map(
        (boundary, index) =>
          `${boundaryLabel(locale, TIP_BOUNDARY_LABELS[index])}${tipBoundary(locale, boundary)}`,
      ),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-dx-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-dx-page [aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));
      for (const label of labels) {
        expect(label, `${locale} aria-label 不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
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
        const labels = Array.from(document.querySelectorAll(".md-dx-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const glyph = q(".md-dx-glyph-svg") as unknown as SVGSVGElement;
        const glyphBox = glyph.getBoundingClientRect();
        const headSide = q(".md-dx-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const consoleW = q(".md-dx-console").getBoundingClientRect().width;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          factsCols: cols(".md-dx-facts"),
          conceptCols: cols(".md-dx-concept-grid"),
          seqCols: cols(".md-dx-seq-body"),
          ruleCols: cols(".md-dx-step-rule"),
          readCols: cols(".md-dx-console-read"),
          headSideW: headSide.width,
          headW,
          consoleW,
          titleSize: cs(".md-dx-page .md-article-title").fontSize,
          titleEnSize: cs(".md-dx-title-en").fontSize,
          factValueSize: cs(".md-dx-fact-value").fontSize,
          callerFirstCol: cs(".md-dx-callers li").gridTemplateColumns.split(" ")[0],
          stepKeyBasis: cs(".md-dx-step-key").flexBasis,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-dx-concepts .md-panel-head-title"),
            "::before",
          ).content,
          metaPosition: cs("#md-dx-concepts .md-panel-head-meta").position,
          glyphViewBox: glyph.getAttribute("viewBox"),
          glyphHidden: glyph.getAttribute("aria-hidden"),
          glyphFocusable: glyph.getAttribute("focusable"),
          glyphW: glyphBox.width,
          glyphH: glyphBox.height,
          hanCount: labels.length,
          minHanSize: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
          sequenceH: q("#md-dx-sequence").getBoundingClientRect().height,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.factsCols, `${tag} 三读数分列`).toBe(width < 480 ? 2 : 3);
      expect(layout.conceptCols, `${tag} 概念分列`).toBe(width < 720 ? 1 : 2);
      expect(layout.seqCols, `${tag} 四拍分栏`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.ruleCols, `${tag} 动作 / 边界分列`).toBe(width < 480 ? 1 : 2);
      expect(layout.readCols, `${tag} 分裂台读数分格`).toBe(width < 480 ? 2 : 3);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width < 360 ? "22px" : width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.titleEnSize, `${tag} 等宽后缀字号`).toBe(width < 360 ? "10px" : "11px");
      expect(layout.factValueSize, `${tag} 三读数值字号`).toBe(width < 360 ? "12px" : "13px");
      expect(layout.callerFirstCol, `${tag} 呼叫条编号列宽`).toBe(width < 360 ? "50px" : "58px");
      expect(layout.stepKeyBasis, `${tag} 要点读法键独占一行`).toBe(
        width < 360 ? "100%" : "auto",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.metaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.glyphViewBox, `${tag} 字形 viewBox`).toBe("0 0 96 48");
      expect(layout.glyphHidden, `${tag} 字形装饰隐藏`).toBe("true");
      expect(layout.glyphFocusable, `${tag} 字形不可聚焦`).toBe("false");
      expect(layout.glyphW, `${tag} 字形按 viewBox 锁盒`).toBeCloseTo(
        width < 360 ? 64 : 78,
        0,
      );
      expect(layout.glyphW / layout.glyphH, `${tag} 字形比例保持 2:1`).toBeCloseTo(2, 1);
      expect(layout.sequenceH, `${tag} 追台四拍实高不低于占位`).toBeGreaterThanOrEqual(480);
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(360, 0);
        expect(layout.consoleW, `${tag} 分裂台填满右栏`).toBeCloseTo(360, 0);
      } else {
        expect(layout.headSideW, `${tag} 分裂台整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.consoleW, `${tag} 分裂台铺满`).toBeCloseTo(layout.headW, 0);
      }
      if (locale === "zh") {
        expect(layout.hanCount, `${tag} 应有含汉字文本`).toBeGreaterThan(0);
        expect(layout.minHanSize, `${tag} 汉字最小字号`).toBeGreaterThanOrEqual(12);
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
  ["dark", 390, "en"],
] as const) {
  test(`现代风 DX 远距离通信技巧：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openDx(page, { locale, theme });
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

test("像素风 DX 远距离通信技巧：保留旧版页头、核心概念与追台要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dx");
  await expect(page.locator(".md-dx-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("DX 远距离通信技巧");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("追台要点");
  expect(mainText).toContain(CONCEPTS[0][1]);
  expect(mainText).toContain(TIPS[0]);
  expect(mainText).toContain("自测 3 题");
});
