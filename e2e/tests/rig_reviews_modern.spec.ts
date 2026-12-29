import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import {
  AXE_DISABLED_RULES,
  expect,
  settleFrames,
  settleReveal,
  test,
  waitSettled,
} from "./fixtures";

/**
 * 现代风设备评测文章（`/rig-reviews`，S9 评测档案台 REVIEW DOSSIER）。
 *
 * 覆盖：页头派生计数 / 立场句 / 三条口径 / 三步读法索引 / 范围说明 / 360px 实测覆盖盘 /
 * 4 项读数 / 00 评测索引（5 行，页内定位）/ 01 五份档案（条件在前、三格读数、SOURCE /
 * NO DATA、主观印章、04–05 判定条）/ 02 指标名词表（3 条，保留 glossary-N 锚点）；
 * 索引与指标名跳转不改 URL、高亮 2s；三语 × 11 档宽度零溢出与版式断言；
 * Deferred 分批挂载与占位；深浅色 axe 扫描；像素风旧版冒烟。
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

function ui(locale: Locale, key: string): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  return typeof value === "string" ? value : value.other;
}

function uiF(locale: Locale, key: string, args: string[]): string {
  return fill(ui(locale, key), args);
}

function uiCount(locale: Locale, key: string, count: number): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, [String(count)]);
}

function uiCountF(locale: Locale, key: string, count: number, args: string[]): string {
  const value = UI[locale][key];
  if (value === undefined) throw new Error(`缺少 ${locale} 词条：${key}`);
  const text =
    typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
  return fill(text, args);
}

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

const CHECKED_ON = "2026-10-08";
const COUNTS = { reviews: 5, measured: 4, unmeasured: 1, metrics: 3, glossary: 3 };

function countText(locale: Locale): string {
  return [
    uiCount(locale, "knowledge.rvw-count-reviews", COUNTS.reviews),
    uiCount(locale, "knowledge.rvw-count-measured", COUNTS.measured),
    uiCount(locale, "knowledge.rvw-count-unmeasured", COUNTS.unmeasured),
    uiCount(locale, "knowledge.rcv-count-metrics", COUNTS.metrics),
  ].join(" · ");
}

function scopeText(locale: Locale): string {
  return uiF(locale, "knowledge.rvw-scope", [
    String(COUNTS.reviews),
    String(COUNTS.measured),
    String(COUNTS.unmeasured),
  ]);
}

function indexMetaText(locale: Locale): string {
  return uiF(locale, "knowledge.rvw-index-meta", [
    String(COUNTS.reviews),
    String(COUNTS.measured),
    String(COUNTS.unmeasured),
  ]);
}

function dossiersMetaText(locale: Locale): string {
  return uiF(locale, "knowledge.rvw-dossiers-meta", [
    String(COUNTS.reviews),
    String(COUNTS.measured),
    String(COUNTS.unmeasured),
  ]);
}

function glossMetaText(locale: Locale): string {
  return uiCountF(locale, "knowledge.rvw-gloss-meta", COUNTS.glossary, [
    String(COUNTS.glossary),
  ]);
}

function glossIntroText(locale: Locale): string {
  return uiCountF(locale, "knowledge.rvw-gloss-intro", COUNTS.glossary, [
    String(COUNTS.glossary),
  ]);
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

async function openRigReviews(
  page: Page,
  opts: { locale?: Locale; theme?: "dark" | "light" } = {},
) {
  const { locale = "zh", theme = "dark" } = opts;
  await routeKnowledge(page);
  await page.addInitScript(
    ({ loc, th }) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", loc);
      localStorage.setItem("theme", th);
    },
    { loc: locale, th: theme },
  );
  await page.goto("/rig-reviews");
  await expect(page.locator(".md-rvw-page")).toBeVisible();
  await expect(page.locator(".md-rvw-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-rvw-gloss")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-rvw-file")).toHaveCount(5, { timeout: 15_000 });
  await expect(page.locator(".md-rvw-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function settlePage(page: Page) {
  await page.locator("#md-rvw-gloss").scrollIntoViewIfNeeded();
  await settleReveal(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleReveal(page);
}

const READPATHS = [
  "knowledge.rvw-readpath-index",
  "knowledge.rvw-readpath-dossier",
  "knowledge.rvw-readpath-glossary",
] as const;
const RULE_NAMES = [
  "knowledge.rvw-rule-conditions",
  "knowledge.rvw-rule-source",
  "knowledge.rvw-rule-subject",
] as const;
const RULE_NOTES = [
  "knowledge.rvw-rule-conditions-note",
  "knowledge.rvw-rule-source-note",
  "knowledge.rvw-rule-subject-note",
] as const;

const FIRST_SUBJECTIVE =
  "107 dB 的窄间隔动态范围在中端价位里是第一梯队：竞赛环境里邻频大台不易压住弱台。";
const FIRST_CONCLUSION = "动态范围的性价比标杆；操作学习成本稍高。";
const GLOSS_NAME = "窄间隔三阶互调动态范围（RMDR）";

async function expectHeadCopy(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "knowledge.rig-reviews") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.rvw-kicker"));
  await expect(page.locator(".md-rvw-title-en")).toHaveText(ui(locale, "knowledge.rvw-title-en"));
  await expect(page.locator(".md-rvw-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(ui(locale, "knowledge.rig-reviews-subtitle"));
  await expect(page.locator(".md-rvw-stance")).toHaveText(ui(locale, "knowledge.rig-reviews-stance"));

  const rules = page.locator(".md-rvw-rule");
  await expect(rules).toHaveCount(3);
  await expect(rules.locator("strong")).toHaveText(RULE_NAMES.map((key) => ui(locale, key)));
  for (const [i, key] of RULE_NOTES.entries()) {
    await expect(rules.nth(i)).toContainText(ui(locale, key));
  }

  const readpath = page.locator(".md-readpath");
  await expect(readpath).toHaveAttribute("role", "list");
  await expect(readpath).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readpath-aria"));
  await expect(readpath.locator("[role='listitem']")).toHaveText([
    `00${ui(locale, READPATHS[0])}`,
    `01${ui(locale, READPATHS[1])}`,
    `02${ui(locale, READPATHS[2])}`,
  ]);

  const scope = page.locator(".md-rvw-scope");
  await expect(scope.locator(".md-rvw-scope-label")).toHaveText(
    ui(locale, "knowledge.anz-scope-label"),
  );
  await expect(scope.locator(".md-rvw-scope-text")).toHaveText(scopeText(locale));

  const gear = page.locator(".md-rvw-gear");
  await expect(gear).toHaveAttribute("href", "/gear");
  await expect(gear).toContainText(ui(locale, "knowledge.rvw-gear-en"));
  await expect(gear).toContainText(ui(locale, "knowledge.rig-reviews-back-to-gear"));

  const coverage = page.locator(".md-rvw-coverage");
  await expect(coverage).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.rvw-coverage-aria", [
      String(COUNTS.reviews),
      String(COUNTS.measured),
      String(COUNTS.unmeasured),
    ]),
  );
  await expect(coverage.locator(".md-rvw-cov-head span")).toHaveText(
    ui(locale, "knowledge.rvw-coverage-title"),
  );
  await expect(coverage.locator(".md-rvw-cov-head b")).toHaveText("4 / 5");
  await expect(coverage.locator(".md-rvw-cov-slots")).toHaveAttribute(
    "aria-label",
    ui(locale, "knowledge.rvw-slots-aria"),
  );
  await expect(coverage.locator(".md-rvw-slot b")).toHaveText([
    "FT-710",
    "IC-7300",
    "G90",
    "KX2",
    "UV-5R",
  ]);
  await expect(coverage.locator(".md-rvw-slot em")).toHaveText([
    ui(locale, "radio.kp-kind-observed"),
    ui(locale, "radio.kp-kind-observed"),
    ui(locale, "radio.kp-kind-observed"),
    ui(locale, "radio.kp-kind-observed"),
    ui(locale, "knowledge.not-listed"),
  ]);
  await expect(coverage.locator(".md-rvw-slot[data-on='0']")).toHaveCount(1);
  await expect(coverage).toContainText("Rob Sherwood (NC0B), Receiver Test Data");
  await expect(coverage.locator(".md-rvw-cov-source i")).toHaveText(
    uiF(locale, "knowledge.rvw-checked", [CHECKED_ON]),
  );
  await expect(coverage.locator(".md-rvw-cov-note")).toHaveText(
    ui(locale, "knowledge.rvw-coverage-note"),
  );

  const band = page.locator(".md-rvw-page > .md-readout-band");
  await expect(band).toHaveAttribute("role", "list");
  await expect(band).toHaveAttribute("aria-label", ui(locale, "knowledge.fl-readout-aria"));
  const cells = band.locator("[role='listitem']");
  await expect(cells).toHaveCount(4);
  await expect(cells.nth(0)).toContainText(String(COUNTS.reviews));
  await expect(cells.nth(0)).toContainText(ui(locale, "knowledge.rvw-readout-reviews"));
  await expect(cells.nth(0)).toContainText(
    uiF(locale, "knowledge.rvw-readout-reviews-sub", ["4", "1"]),
  );
  await expect(cells.nth(1)).toContainText(String(COUNTS.measured));
  await expect(cells.nth(1)).toContainText(ui(locale, "knowledge.rvw-state-measured"));
  await expect(cells.nth(1)).toContainText(ui(locale, "knowledge.rvw-readout-measured-sub"));
  await expect(cells.nth(2)).toContainText(ui(locale, "knowledge.metrics"));
  await expect(cells.nth(2)).toContainText(ui(locale, "knowledge.rvw-readout-metrics-sub"));
  await expect(cells.nth(3)).toContainText(ui(locale, "knowledge.rvw-readout-glossary"));
  await expect(cells.nth(3)).toContainText(ui(locale, "knowledge.rvw-readout-glossary-sub"));

  const index = page.locator("#md-rvw-index");
  await expect(index.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rvw-index-title"),
  );
  await expect(index.locator(".md-panel-head-meta")).toHaveText(indexMetaText(locale));
  await expect(index.locator(".md-rvw-intro-p")).toHaveText(ui(locale, "knowledge.rvw-index-intro"));
  await expect(index.locator(".md-rvw-idx-row")).toHaveCount(5);
  await expect(index.locator(".md-rvw-idx-state")).toHaveText([
    uiF(locale, "knowledge.rvw-index-state-measured", ["3"]),
    uiF(locale, "knowledge.rvw-index-state-measured", ["3"]),
    uiF(locale, "knowledge.rvw-index-state-measured", ["3"]),
    uiF(locale, "knowledge.rvw-index-state-measured", ["3"]),
    uiF(locale, "knowledge.rvw-index-state-unmeasured", ["3"]),
  ]);
  await expect(index.locator(".md-rvw-jump")).toHaveCount(5);
  await expect(index.locator(".md-rvw-jump").first()).toHaveText(ui(locale, "log.locate"));
  await expect(index.locator(".md-rvw-jump").first()).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.rvw-jump-dossier-aria", ["Yaesu", "FT-710"]),
  );
  await expect(index.locator(".md-rvw-idx-concl").first()).toHaveText(
    body(locale, FIRST_CONCLUSION),
  );

  const bandTitle = page.locator(".md-rvw-band-title");
  await expect(bandTitle).toHaveText(ui(locale, "knowledge.rvw-dossiers-title"));
  // read 签名的章节计数器不得给档案带标题再加一个 01（截图上会出现「01 01」）。
  const bandBefore = await bandTitle.evaluate(
    (el) => getComputedStyle(el, "::before").content,
  );
  expect(bandBefore, "档案带标题不得被章节计数器重复编号").toBe("none");
  await expect(page.locator(".md-rvw-band-meta")).toHaveText(dossiersMetaText(locale));
  await expect(page.locator(".md-rvw-band-note")).toHaveText(
    ui(locale, "knowledge.rvw-dossiers-note"),
  );

  const first = page.locator("#rvw-ft-710");
  await expect(first.locator(".md-rvw-file-brand")).toHaveText("Yaesu");
  await expect(first.locator(".md-rvw-file-name")).toHaveText("FT-710");
  await expect(first.locator(".md-rvw-file-meta")).toHaveText(
    `${body(locale, "中端")} · ${body(locale, "HF + 50MHz")}`,
  );
  await expect(first.locator(".md-rvw-state")).toHaveText(ui(locale, "knowledge.rvw-state-measured"));
  await expect(first.locator(".md-rvw-cond-cell .md-rvw-label")).toHaveText([
    ui(locale, "log.antenna"),
    ui(locale, "knowledge.review-environment"),
    ui(locale, "common.meters"),
    ui(locale, "knowledge.review-when"),
  ]);
  await expect(first.locator(".md-rvw-hint")).toHaveText(
    ui(locale, "knowledge.review-conditions-hint"),
  );
  await expect(first.locator(".md-rvw-sec-title")).toHaveText([
    ui(locale, "knowledge.review-conditions"),
    ui(locale, "knowledge.review-measured"),
    ui(locale, "knowledge.review-subjective"),
  ]);
  await expect(first.locator(".md-rvw-metric-name").first()).toHaveText(body(locale, GLOSS_NAME));
  await expect(first.locator(".md-rvw-metric-name").first()).toHaveAttribute(
    "aria-label",
    uiF(locale, "knowledge.rvw-jump-gloss-aria", [body(locale, GLOSS_NAME)]),
  );
  await expect(first.locator(".md-rvw-source")).toContainText("Rob Sherwood (NC0B)");
  await expect(first.locator(".md-rvw-source a")).toHaveAttribute(
    "href",
    "http://sherweng.com/table.html",
  );
  await expect(first.locator(".md-rvw-stamp")).toHaveText(ui(locale, "knowledge.rvw-stamp"));
  await expect(first.locator(".md-rvw-subj-list p").first()).toHaveText(
    body(locale, FIRST_SUBJECTIVE),
  );
  await expect(first.locator(".md-rvw-verdict-cell .md-rvw-label")).toHaveText([
    ui(locale, "knowledge.review-for-whom"),
    ui(locale, "knowledge.review-conclusion"),
  ]);
  await expect(first.locator(".md-rvw-verdict-cell.is-conclusion p")).toHaveText(
    body(locale, FIRST_CONCLUSION),
  );

  const uv = page.locator("#rvw-uv-5r");
  await expect(uv.locator(".md-rvw-state")).toHaveText(ui(locale, "knowledge.not-listed"));
  await expect(uv.locator(".md-rvw-cond-cell[data-empty='1']")).toHaveCount(3);
  await expect(uv.locator(".md-rvw-metric[data-on='0']")).toHaveCount(3);
  await expect(uv.locator(".md-rvw-readout.is-empty")).toHaveCount(3);
  await expect(uv.locator(".md-rvw-readout.is-empty")).toHaveText([
    ui(locale, "knowledge.not-listed"),
    ui(locale, "knowledge.not-listed"),
    ui(locale, "knowledge.not-listed"),
  ]);
  await expect(uv.locator(".md-rvw-nodata")).toContainText(
    ui(locale, "knowledge.review-measure-yourself"),
  );
  await expect(uv.locator(".md-rvw-nodata a")).toHaveAttribute("href", "/gear");
  await expect(uv.locator(".md-rvw-nodata a")).toHaveText(
    ui(locale, "knowledge.review-go-to-gear"),
  );

  const gloss = page.locator("#md-rvw-gloss");
  await expect(gloss.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.rvw-gloss-title"),
  );
  await expect(gloss.locator(".md-panel-head-meta")).toHaveText(glossMetaText(locale));
  await expect(gloss.locator(".md-rvw-intro-p")).toHaveText(glossIntroText(locale));
  await expect(gloss.locator(".md-rvw-gloss-card")).toHaveCount(3);
  await expect(page.locator("#glossary-0 .md-rvw-gloss-name")).toHaveText(body(locale, GLOSS_NAME));
  await expect(gloss.locator(".md-rvw-gloss-no")).toHaveText(["G-01", "G-02", "G-03"]);
}

test("现代风设备评测文章：页头覆盖盘、4 项读数、00 索引、01 五份档案与 02 名词表", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRigReviews(page, { locale: "zh" });
  await settlePage(page);
  await expectHeadCopy(page, "zh");

  // 读数与指标值来自 Sherwood 表；KX2 的间隔是 3 kHz，不统一成 2 kHz。
  const ft710 = page.locator("#rvw-ft-710");
  await expect(ft710.locator(".md-rvw-readout b")).toHaveText(["107", "107", "−127"]);
  await expect(ft710.locator(".md-rvw-readout span")).toHaveText(["dB", "dB", "dBm"]);
  await expect(ft710.locator(".md-rvw-readout i")).toHaveCount(1);
  await expect(ft710.locator(".md-rvw-readout i")).toHaveText("（2 kHz）");
  const kx2 = page.locator("#rvw-kx2");
  await expect(kx2.locator(".md-rvw-readout i")).toHaveText("（3 kHz）");
  await expect(kx2.locator(".md-rvw-readout b")).toHaveText(["86", "93", "−123"]);

  // 规格与结构：5 篇档案、4 份有来源、1 份 NO DATA；名词 3 张卡保留锚点。
  const files = page.locator(".md-rvw-file");
  await expect(files).toHaveCount(5);
  await expect(page.locator(".md-rvw-source")).toHaveCount(4);
  await expect(page.locator(".md-rvw-nodata")).toHaveCount(1);
  await expect(page.locator(".md-rvw-metric")).toHaveCount(15);
  await expect(page.locator(".md-rvw-gloss-card")).toHaveCount(3);
  for (let i = 0; i < 3; i += 1) {
    await expect(page.locator(`#glossary-${i}`)).toHaveAttribute("tabindex", "-1");
  }
  await expect(page.locator("#rvw-ft-710")).toHaveAttribute("aria-labelledby", "rvw-ft-710-h");
  await expect(page.locator("#rvw-ft-710-h")).toHaveText("FT-710");
  await expect(page.locator(".md-rvw-rail-no")).toHaveText(["01", "02", "03", "04", "05"]);

  // 设计期说明文字不进产品页。
  const text = await page.locator(".md-rvw-page").innerText();
  for (const forbidden of [
    "STATIC · 编译期",
    "SIG · READ",
    "NO INPUT",
    "逐字照录",
    "原文顺序",
    "取自 core",
    "段上页",
    "唯一串",
    "按器材 id",
    "数据契约",
    "版式状态",
    "族级参考",
    "不新增",
  ]) {
    expect(text, `设计期说明「${forbidden}」不应出现在产品页`).not.toContain(forbidden);
  }
});

test("现代风设备评测文章：索引定位与指标名只滚动 / 聚焦 / 高亮，不改 URL，2s 后清除", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRigReviews(page, { locale: "zh" });
  await settlePage(page);

  const url = page.url();
  const locate = page.locator(".md-rvw-idx-row").nth(1).locator("button.md-rvw-jump");
  await expect(locate).toHaveAttribute("data-act", "rvw-jump");
  await expect(locate).toHaveAttribute("data-target", "rvw-ic-7300");
  await locate.click();
  const target = page.locator("#rvw-ic-7300");
  await expect(target).toHaveAttribute("data-hit", "1");
  await expect(locate).toHaveAttribute("data-hit", "1");
  await expect(target).toBeFocused();
  expect(page.url()).toBe(url);
  expect(await page.evaluate(() => location.hash)).toBe("");
  await page.waitForTimeout(2400);
  await expect(target).not.toHaveAttribute("data-hit", "1");
  await expect(locate).not.toHaveAttribute("data-hit", "1");

  const metric = page.locator("#rvw-ft-710 .md-rvw-metric-name").first();
  await expect(metric).toHaveAttribute("title", /相位噪声/);
  await metric.click();
  const gloss = page.locator("#glossary-0");
  await expect(gloss).toHaveAttribute("data-hit", "1");
  await expect(metric).toHaveAttribute("data-hit", "1");
  await expect(gloss).toBeFocused();
  expect(page.url()).toBe(url);
  expect(await page.evaluate(() => location.hash)).toBe("");
  await page.waitForTimeout(2400);
  await expect(gloss).not.toHaveAttribute("data-hit", "1");
  await expect(metric).not.toHaveAttribute("data-hit", "1");

  // 未收录档案的 NO DATA 入口指向机型库。
  await expect(page.locator("#rvw-uv-5r .md-rvw-nodata a")).toHaveAttribute("href", "/gear");
});

test("现代风设备评测文章：原地切换语言时页头、覆盖盘、索引、档案与名词表同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openRigReviews(page, { locale: "zh" });
  await settlePage(page);
  await expectHeadCopy(page, "zh");

  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectHeadCopy(page, locale);
    await expect(page.locator("#rvw-ft-710 .md-rvw-subj-list p").first()).toHaveText(
      body(locale, FIRST_SUBJECTIVE),
    );
    await expect(page.locator("#rvw-ft-710 .md-rvw-verdict-cell.is-conclusion p")).toHaveText(
      body(locale, FIRST_CONCLUSION),
    );
    await expect(page.locator("#glossary-0 .md-rvw-gloss-name")).toHaveText(
      body(locale, GLOSS_NAME),
    );
  }
});

test("现代风设备评测文章：首帧挂页头 / 读数 / 00 索引，01 与 02 分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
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
      ".md-rvw-page .md-page-head",
      ".md-rvw-page .md-readout-band",
      "#md-rvw-index",
      ".md-rvw-file",
      "#md-rvw-gloss",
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
            root.querySelectorAll<HTMLElement>(".md-rvw-page > [aria-hidden='true']"),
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
      link.href = "/rig-reviews";
      document.body.append(link);
      link.click();
      link.remove();
    });
  });
  // 首帧占位：01 208rem = 3328px，02 15rem = 240px（三语 × 13 档实测下限 3398 / 251px）。
  expect(placeholders).toEqual([3328, 240]);
  expect(batches).not.toContain(0);
  expect(batches.slice(1, 3), "读数与 00 索引应与页头同步出现").toEqual([
    batches[0],
    batches[0],
  ]);
  for (const index of [3, 4]) {
    expect(batches[index], `第 ${index} 块不得挤进首帧`).toBeGreaterThan(batches[0]);
  }
  await expect(page.locator("#md-rvw-gloss")).toHaveCount(1, { timeout: 10_000 });
  for (const width of [1440, 1024, 1023, 900, 720, 480, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const heights = await page.evaluate(() =>
      [".md-rvw-dossiers", "#md-rvw-gloss"].map((selector) =>
        Math.round(document.querySelector(selector)!.getBoundingClientRect().height),
      ),
    );
    for (const [index, height] of heights.entries()) {
      expect(height, `@ ${width} 第 ${index + 1} 块挂载后不应低于占位`).toBeGreaterThanOrEqual(
        placeholders[index],
      );
    }
  }
});

const WIDTHS = [1440, 1280, 1024, 1023, 900, 899, 720, 719, 640, 480, 390, 360, 320];

for (const locale of LOCALES) {
  test(`现代风设备评测文章：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openRigReviews(page, { locale });
    await settlePage(page);
    await expectHeadCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const rect = (sel: string) => q(sel).getBoundingClientRect();
        const header = rect(".md-rvw-page .md-page-head");
        const side = rect(".md-rvw-head-side");
        const hanLeaves = Array.from(
          document.querySelectorAll<HTMLElement>(".md-rvw-page *"),
          (el) => {
            if (el.children.length > 0) return null;
            const own = [...el.childNodes]
              .filter((n) => n.nodeType === Node.TEXT_NODE)
              .map((n) => n.textContent ?? "")
              .join("")
              .trim();
            if (!own || !/\p{Script=Han}/u.test(own)) return null;
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") return null;
            return Number.parseFloat(style.fontSize);
          },
        ).filter((size): size is number => size !== null);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          readoutCols: cols(".md-rvw-page > .md-readout-band"),
          readoutSize: cs(".md-rvw-page .md-readout-band[data-layout='measured'] b").fontSize,
          indexCols: cols(".md-rvw-idx-row"),
          condCols: cols(".md-rvw-cond-grid"),
          metricCols: cols(".md-rvw-metric-grid"),
          glossCols: cols(".md-rvw-gloss-grid"),
          verdictCols: cols(".md-rvw-verdict"),
          sideWidth: Math.round(side.width),
          headerWidth: Math.round(header.width),
          sideTop: Math.round(side.top),
          fileCols: cols(".md-rvw-file"),
          titleEnBasis: cs(".md-rvw-title-en").flexBasis,
          bodyPad: [
            cs(".md-rvw-index .md-panel-body").padding,
            cs(".md-rvw-gloss .md-panel-body").padding,
          ],
          internalPad: [
            cs(".md-rvw-intro-p").padding,
            cs(".md-rvw-idx").padding,
            cs(".md-rvw-gloss-grid").padding,
          ],
          minHanLeaf: hanLeaves.length ? Math.min(...hanLeaves) : 0,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 无横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 读数带列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.readoutSize, `${tag} 读数数字`).toBe(width < 480 ? "21px" : "24px");
      expect(layout.indexCols, `${tag} 索引行网格列数`).toBe(
        width >= 1024 ? 6 : width >= 720 ? 5 : 3,
      );
      expect(layout.condCols, `${tag} 条件格列数`).toBe(width >= 1024 ? 4 : 2);
      expect(layout.metricCols, `${tag} 指标格列数`).toBe(width >= 720 ? 3 : 1);
      expect(layout.glossCols, `${tag} 名词卡列数`).toBe(
        width >= 1024 ? 3 : width >= 720 ? 2 : 1,
      );
      expect(layout.verdictCols, `${tag} 判定条列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.fileCols, `${tag} 档案列数`).toBe(width >= 720 ? 2 : 1);
      if (width < 480) {
        expect(layout.titleEnBasis, `${tag} 英文后缀独占一行`).toBe("100%");
      }
      if (width >= 1024) {
        expect(layout.sideWidth, `${tag} 覆盖盘 360px`).toBe(360);
      } else {
        expect(layout.sideWidth, `${tag} 覆盖盘铺满整宽`).toBeGreaterThanOrEqual(260);
        expect(Math.abs(layout.sideWidth - layout.headerWidth), `${tag} 覆盖盘与页头同宽`).toBeLessThanOrEqual(2);
        expect(layout.sideTop, `${tag} 覆盖盘落到页头下方`).toBeGreaterThan(100);
      }
      for (const pad of layout.bodyPad) {
        expect(pad, `${tag} 面板正文默认内距 14px`).toBe("14px");
      }
      for (const pad of layout.internalPad) {
        expect(pad, `${tag} 面板内部容器不再自带内距`).toBe("0px");
      }
      if (locale === "zh") {
        expect(layout.minHanLeaf, `${tag} 汉字叶子最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["dark", 390, "en"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风设备评测文章：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openRigReviews(page, { theme, locale });
    await settlePage(page);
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

test("像素风设备评测文章：保留旧版页头、五张长卡与名词表", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("locale", "zh");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/rig-reviews");
  await expect(page.getByRole("heading", { level: 1, name: "设备评测文章" })).toBeVisible();
  await expect(page.locator(".md-rvw-page")).toHaveCount(0);
  await expect(page.getByText(/条件在前/).first()).toBeVisible();
  const ft710 = page.locator("article").filter({ hasText: "Yaesu FT-710" }).first();
  await expect(ft710).toBeVisible();
  await expect(ft710.getByRole("table", { name: "Yaesu FT-710 · 指标实测", exact: true })).toBeVisible();
  await expect(ft710).toContainText("107 dB（2 kHz）");
  await expect(page.locator("#glossary-0")).toContainText("窄间隔三阶互调动态范围（RMDR）");
});
