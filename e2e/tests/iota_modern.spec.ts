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
 * 现代风 IOTA 海岛通联（`/iota`，S9 岛组档案台 ISLAND DOSSIER）。
 *
 * 覆盖：页头（眉标 / 标题 + 等宽后缀 / 副标题 / 两段范围说明 / 主办标签 / 380px 岛组档案卡：
 * 112px 示意印记 + 1 / 5 / 2 / 4 四格读数）/ 01 核心概念（IOTA 字标、AS–xxx 编号解剖 +
 * 2 示例、两张角色卡、金边奖状条、关系链）/ 02 参与要点（4 行编号批注）；三语 × 13 档
 * 宽度零溢出与版式断言；Deferred 分批挂载与占位（22rem）；深浅色 axe 扫描；像素风旧版冒烟。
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
  const text = typeof value === "string" ? value : count === 1 ? (value.one ?? value.other) : value.other;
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

/** 与 `ham_web_core::iota::IOTA_CONCEPTS` 同序的 5 条概念（术语 / 说明）。 */
const CONCEPTS = [
  ["IOTA", "Islands On The Air，英国 RSGB 主办的海岛通联奖状计划。"],
  ["岛组编号", "全球海岛按地理分组编号，如 AS-xxx（亚洲）、OC-xxx（大洋洲）。"],
  ["激活者", "登岛设台的电台，可激活岛组并积累积分。"],
  ["追逐者", "与海岛台通联以收集岛组，满足奖状要求。"],
  ["奖状", "通联规定数量的岛组可获得 IOTA 奖状与奖牌。"],
] as const;

const CONCEPT_EN = ["THE PROGRAM", "GROUP CODE", "ACTIVATOR", "CHASER", "AWARD"] as const;

/** 与 `ham_web_core::iota::IOTA_TIPS` 同序的 4 条要点。 */
const TIPS = [
  "海岛台呼号常带 /P（便携/登岛）；/MM 表示海上移动，不属海岛设台。通联前确认其所在岛组编号。",
  "岛组编号与 DXCC 实体不同，同一实体可能有多个岛组。",
  "稀有岛组远征同样会形成 pileup，遵守分裂操作礼仪。",
  "记录岛组编号，配合日志软件与奖状追踪工具。",
] as const;

const TIP_TAGS = ["呼号", "编号", "礼仪", "记录"] as const;
const TIP_MARKS = ["/P · /MM", "≠ DXCC", "PILE-UP", "日志"] as const;

const ROLE_TAGS = ["登岛设台", "积累积分", "通联收集", "满足奖状要求"] as const;
const FLOW_STEPS = ["登岛设台", "激活岛组", "通联收集", "获得奖状与奖牌"] as const;

const TIP_TAG_KEYS: Record<string, string> = {
  呼号: "log.callsign",
  编号: "radio.reference-label",
  礼仪: "knowledge.dvn-tip-tag-etiquette",
  记录: "contest.log-it",
};

const ROLE_TAG_KEYS: Record<string, string> = {
  登岛设台: "knowledge.iota-role-tag-activate",
  积累积分: "knowledge.iota-role-tag-points",
  通联收集: "knowledge.iota-role-tag-collect",
  满足奖状要求: "knowledge.iota-role-tag-award",
};

const FLOW_KEYS: Record<string, string> = {
  登岛设台: "knowledge.iota-role-tag-activate",
  激活岛组: "knowledge.iota-flow-activate",
  通联收集: "knowledge.iota-role-tag-collect",
  获得奖状与奖牌: "knowledge.iota-flow-award",
};

const REGION_KEYS: Record<string, string> = {
  亚洲: "log.asia",
  大洋洲: "log.oceania",
};

function tipTag(locale: Locale, zh: string): string {
  return ui(locale, TIP_TAG_KEYS[zh]);
}

function tipMark(locale: Locale, zh: string): string {
  return zh === "日志" ? ui(locale, "radio.log") : zh;
}

function roleTag(locale: Locale, zh: string): string {
  return ui(locale, ROLE_TAG_KEYS[zh]);
}

function flowStep(locale: Locale, zh: string): string {
  return ui(locale, FLOW_KEYS[zh]);
}

function region(locale: Locale, zh: string): string {
  return ui(locale, REGION_KEYS[zh]);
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

async function openIota(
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
  await page.goto("/iota");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function revealAll(page: Page) {
  await expect(page.locator("#md-iota-notes")).toHaveCount(1, { timeout: 10_000 });
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await expect(page.locator("#md-iota-notes")).toBeVisible();
  await page.locator("#md-iota-notes").scrollIntoViewIfNeeded();
  await settleFrames(page);
  await waitSettled(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settleFrames(page);
}

test("现代风 IOTA 海岛通联：岛组档案、01 核心概念与 02 参与要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openIota(page);

  // 页头：身份 + 范围说明 + 主办标签。
  await expect(page.getByRole("heading", { level: 1, name: "IOTA 海岛通联" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("OPERATING / ISLAND AWARD");
  await expect(page.locator(".md-iota-title-en")).toHaveText("ISLANDS ON THE AIR");
  await expect(page.locator(".md-lede")).toHaveText("Islands On The Air · 岛组奖状");
  await expect(page.locator(".md-iota-scope").first()).toHaveText(
    "只做奖状速查：IOTA 是什么、岛组编号怎么读、两种角色与奖状条件、参与时的 4 条要点。",
  );
  await expect(page.locator(".md-iota-bound")).toHaveText(
    "DX 技巧 / DX 远征 / 奖状总览分别属于 /dx、/dxpedition、/awards。",
  );
  await expect(page.locator(".md-iota-head-main .md-iota-tag")).toHaveText(["RSGB · 主办"]);

  // 页头右栏：岛组档案卡（四格派生读数 + 示意印记 + 非凭证说明）。
  const dossier = page.locator(".md-iota-dossier");
  await expect(dossier).toHaveAttribute("aria-label", "岛组档案");
  const stamp = page.locator(".md-iota-stamp");
  await expect(stamp).toHaveAttribute("role", "img");
  await expect(stamp).toHaveAttribute(
    "aria-label",
    "岛组档案印记示意：ISLANDS ON THE AIR，RSGB 主办，岛组编号 AS-xxx；这是版式印记，不是奖状或凭证。",
  );
  await expect(stamp.locator("svg")).toHaveAttribute("viewBox", "0 0 120 120");
  await expect(stamp.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await expect(stamp.locator(".md-iota-stamp-text--code")).toHaveText("AS-xxx");
  await expect(stamp.locator(".md-iota-stamp-text--tiny")).toHaveText("RSGB");
  await expect(page.locator(".md-iota-stamp-note")).toHaveText("示意印记 · 非凭证");
  await expect(page.locator(".md-iota-readout-cell b")).toHaveText(["1", "5", "2", "4"]);
  await expect(page.locator(".md-iota-readout-label")).toHaveText([
    "奖状计划",
    "核心概念",
    "通联角色",
    "参与要点",
  ]);
  await expect(page.locator(".md-iota-readout")).toHaveAttribute("role", "list");
  await expect(page.locator(".md-iota-readout")).toHaveAttribute("aria-label", "本页规模读数");
  await expect(page.locator(".md-iota-dossier-note")).toHaveText(
    "本页不显示个人奖状进度，也不读取日志。",
  );
  await expect(dossier.locator("svg.md-iota-contour")).toHaveAttribute("aria-hidden", "true");

  // 01 核心概念。
  await expect(page.locator("#md-iota-concepts .md-panel-head-title")).toHaveText(
    "01 核心概念 / CORE CONCEPTS",
  );
  await expect(page.locator("#md-iota-concepts .md-panel-head-meta")).toHaveText("5 条");
  await expect(page.locator(".md-iota-concept-no")).toHaveText([
    `01 / 05 · ${CONCEPT_EN[0]}`,
    `02 / 05 · ${CONCEPT_EN[1]}`,
    `03 / 05 · ${CONCEPT_EN[2]}`,
    `04 / 05 · ${CONCEPT_EN[3]}`,
    `05 / 05 · ${CONCEPT_EN[4]}`,
  ]);
  await expect(page.locator(".md-iota-wordmark")).toHaveText("IOTA");
  await expect(page.locator(".md-iota-wordmark-en")).toHaveText("ISLANDS ON THE AIR");
  await expect(page.locator(".md-iota-def")).toHaveText(CONCEPTS[0][1]);
  await expect(page.locator(".md-iota-issuer-seal")).toHaveText("RSGB");
  await expect(page.locator(".md-iota-issuer-label")).toHaveText("主办 / ISSUER");

  // 岛组编号解剖 + 两条示例 + 边界注。
  await expect(page.locator(".md-iota-code-flag")).toHaveText("2 EXAMPLES");
  await expect(page.locator(".md-iota-code-title")).toHaveText("岛组编号");
  const anatomy = page.locator(".md-iota-code-anatomy");
  await expect(anatomy).toHaveAttribute("role", "img");
  await expect(anatomy).toHaveAttribute(
    "aria-label",
    "岛组编号结构：洲代码 AS，连字符，组号占位 xxx",
  );
  await expect(anatomy.locator(".md-iota-code-part b")).toHaveText(["AS", "xxx"]);
  await expect(anatomy.locator(".md-iota-code-part i")).toHaveText(["洲 / 亚洲", "组号 / 占位"]);
  await expect(page.locator(".md-iota-code-desc")).toHaveText(CONCEPTS[1][1]);
  await expect(page.locator(".md-iota-code-examples")).toHaveAttribute("aria-label", "岛组编号示例");
  await expect(page.locator(".md-iota-code-example")).toHaveCount(2);
  await expect(page.locator(".md-iota-code-example-no")).toHaveText(["例 01", "例 02"]);
  await expect(page.locator(".md-iota-code-example-row b")).toHaveText(["AS-xxx", "OC-xxx"]);
  await expect(page.locator(".md-iota-code-example-row span")).toHaveText(["亚洲", "大洋洲"]);
  await expect(page.locator(".md-iota-code-note")).toHaveText(
    "示例只列 AS / OC 两个前缀与对应大洲；其它大洲前缀与具体岛组不在本页展开。",
  );

  // 两张角色卡。
  await expect(page.locator(".md-iota-role")).toHaveCount(2);
  const roles = page.locator(".md-iota-role");
  await expect(roles.nth(0)).toHaveAttribute("data-tone", "accent");
  await expect(roles.nth(1)).toHaveAttribute("data-tone", "blue");
  await expect(page.locator(".md-iota-role-title")).toHaveText(["激活者", "追逐者"]);
  await expect(page.locator(".md-iota-role-desc")).toHaveText([CONCEPTS[2][1], CONCEPTS[3][1]]);
  await expect(page.locator(".md-iota-role-tags .md-iota-tag")).toHaveText([
    "登岛设台",
    "积累积分",
    "通联收集",
    "满足奖状要求",
  ]);
  const roleGlyphs = await page
    .locator(".md-iota-role-glyph")
    .evaluateAll((els) =>
      els.map((el) => ({
        viewBox: el.getAttribute("viewBox"),
        hidden: el.getAttribute("aria-hidden"),
        focusable: el.getAttribute("focusable"),
      })),
    );
  expect(roleGlyphs).toEqual(
    Array(2).fill({ viewBox: "0 0 72 72", hidden: "true", focusable: "false" }),
  );

  // 金边奖状条。
  await expect(page.locator(".md-iota-award")).toHaveAttribute("data-tone", "gold");
  await expect(page.locator(".md-iota-award-seal")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".md-iota-award-main h3")).toHaveText("奖状");
  await expect(page.locator(".md-iota-award-main p")).toHaveText(CONCEPTS[4][1]);
  await expect(page.locator(".md-iota-award-read dt")).toHaveText(["门槛", "结果"]);
  await expect(page.locator(".md-iota-award-read dd")).toHaveText(["规定数量", "奖状 + 奖牌"]);

  // 关系链。
  const chain = page.locator(".md-iota-chain");
  await expect(chain).toHaveAttribute("role", "group");
  await expect(chain).toHaveAttribute(
    "aria-label",
    "角色关系示意：登岛设台 → 激活岛组 → 通联收集 → 获得奖状与奖牌",
  );
  await expect(page.locator(".md-iota-chain-label")).toHaveText("FLOW / 关系示意");
  await expect(page.locator(".md-iota-chain-step")).toHaveText([
    "登岛设台",
    "激活岛组",
    "通联收集",
    "获得奖状与奖牌",
  ]);
  await expect(page.locator(".md-iota-chain-flag")).toHaveText("非官方流程");
  await expect(page.locator("#md-iota-concepts .md-panel-foot")).toHaveText(
    "不给出具体门槛数字或积分规则；关系链只表示阅读顺序，不是官方流程。",
  );

  await revealAll(page);

  // 02 参与要点。
  await expect(page.locator("#md-iota-notes .md-panel-head-title")).toHaveText(
    "02 参与要点 / FIELD NOTES",
  );
  await expect(page.locator("#md-iota-notes .md-panel-head-meta")).toHaveText("4 条");
  await expect(page.locator(".md-iota-note")).toHaveCount(4);
  await expect(page.locator(".md-iota-note-no")).toHaveText(["01", "02", "03", "04"]);
  await expect(page.locator(".md-iota-note-tag")).toHaveText([...TIP_TAGS]);
  await expect(page.locator(".md-iota-note-mark")).toHaveText([...TIP_MARKS]);
  await expect(page.locator(".md-iota-note-text")).toHaveText([...TIPS]);
  await expect(page.locator("#md-iota-notes .md-panel-foot")).toHaveText(
    "标签与标记只从正文摘词，用于扫读；顺序与正文一致。",
  );

  // 结构：页头 h1 → 2 个面板 h2 → 5 个块 h3；只读速查页没有输入、按钮、链接或表格。
  await expect(page.locator(".md-iota-page h1")).toHaveCount(1);
  await expect(page.locator(".md-iota-page h2")).toHaveCount(2);
  await expect(page.locator(".md-iota-page h3")).toHaveCount(5);
  await expect(
    page.locator(".md-iota-page input, .md-iota-page select, .md-iota-page textarea"),
  ).toHaveCount(0);
  await expect(page.locator(".md-iota-page button, .md-iota-page a, .md-iota-page table")).toHaveCount(0);

  // 设计期说明文字不进产品页。
  const pageText = await page.locator(".md-iota-page").innerText();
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
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-iota-page")).not.toContainText("{}");
  await expect(page.locator(".md-iota-page")).not.toContainText("undefined");
});

test("现代风 IOTA 海岛通联：首帧挂页头与 01，02 参与要点分批挂载且占位不高于实高", async ({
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
      ".md-iota-page .md-page-head",
      "#md-iota-concepts .md-iota-program",
      "#md-iota-notes .md-iota-note",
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
            root.querySelectorAll<HTMLElement>(".md-iota-page > [aria-hidden='true']"),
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
      link.href = "/iota";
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
  expect(batches[2], "02 参与要点不得挤进首帧").toBeGreaterThan(batches[0]);
  expect(placeholders).toEqual([352]);
  // 占位取三语全宽度实测最低实高下限（22rem = 352px ≤ 373px）。
  await expect(page.locator("#md-iota-notes")).toHaveCount(1, { timeout: 10_000 });
  const widths = [1440, 1024, 1023, 900, 720, 480, 390, 360, 320];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const height = await page.evaluate(
      () => document.querySelector("#md-iota-notes")!.getBoundingClientRect().height,
    );
    expect(height, `@ ${width} 参与要点挂载后不应收缩`).toBeGreaterThanOrEqual(352);
  }
});

for (const locale of LOCALES) {
  test(`现代风 IOTA 海岛通联：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openIota(page, { locale });

    await expect(page.getByRole("heading", { level: 1, name: ui(locale, "shell.iota") })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(ui(locale, "knowledge.iota-kicker"));
    await expect(page.locator(".md-iota-title-en")).toHaveText(ui(locale, "knowledge.iota-title-en"));
    await expect(page.locator(".md-lede")).toHaveText(ui(locale, "radio.islands-on-the-air"));
    await expect(page.locator(".md-iota-scope").first()).toHaveText(
      uiF(locale, "knowledge.iota-intro", ["4"]),
    );
    await expect(page.locator(".md-iota-bound")).toHaveText(ui(locale, "knowledge.iota-bound"));
    await expect(page.locator(".md-iota-head-main .md-iota-tag")).toHaveText(
      ui(locale, "knowledge.iota-tag-issuer"),
    );

    await expect(page.locator(".md-iota-dossier")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.iota-dossier-aria"),
    );
    const stamp = page.locator(".md-iota-stamp");
    await expect(stamp).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.iota-stamp-aria", ["AS-xxx"]),
    );
    await expect(page.locator(".md-iota-stamp-note")).toHaveText(
      ui(locale, "knowledge.iota-stamp-note"),
    );
    await expect(page.locator(".md-iota-readout-cell b")).toHaveText(["1", "5", "2", "4"]);
    await expect(page.locator(".md-iota-readout-label")).toHaveText([
      ui(locale, "knowledge.iota-readout-programs"),
      ui(locale, "radio.key-concepts-heading"),
      ui(locale, "knowledge.iota-readout-roles"),
      ui(locale, "common.taking-part"),
    ]);
    await expect(page.locator(".md-iota-dossier-note")).toHaveText(
      ui(locale, "knowledge.iota-dossier-note"),
    );

    await revealAll(page);

    await expect(page.locator("#md-iota-concepts .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.iota-concepts-title"),
    );
    await expect(page.locator("#md-iota-concepts .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 5),
    );
    await expect(page.locator(".md-iota-concept-no")).toHaveText(
      CONCEPT_EN.map((en, index) => `${String(index + 1).padStart(2, "0")} / 05 · ${en}`),
    );
    await expect(page.locator(".md-iota-wordmark")).toHaveText(body(locale, CONCEPTS[0][0]));
    await expect(page.locator(".md-iota-wordmark-en")).toHaveText(ui(locale, "knowledge.iota-title-en"));
    await expect(page.locator(".md-iota-def")).toHaveText(body(locale, CONCEPTS[0][1]));
    await expect(page.locator(".md-iota-issuer-seal")).toHaveText("RSGB");
    await expect(page.locator(".md-iota-issuer-label")).toHaveText(
      ui(locale, "knowledge.iota-issuer-label"),
    );

    await expect(page.locator(".md-iota-code-flag")).toHaveText(
      uiF(locale, "knowledge.iota-code-flag", ["2"]),
    );
    await expect(page.locator(".md-iota-code-title")).toHaveText(body(locale, CONCEPTS[1][0]));
    await expect(page.locator(".md-iota-code-anatomy")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.iota-code-aria", ["AS", "xxx"]),
    );
    await expect(page.locator(".md-iota-code-part b")).toHaveText(["AS", "xxx"]);
    await expect(page.locator(".md-iota-code-part i")).toHaveText([
      uiF(locale, "knowledge.iota-code-part-continent", [region(locale, "亚洲")]),
      ui(locale, "knowledge.iota-code-part-group"),
    ]);
    await expect(page.locator(".md-iota-code-desc")).toHaveText(body(locale, CONCEPTS[1][1]));
    await expect(page.locator(".md-iota-code-examples")).toHaveAttribute(
      "aria-label",
      ui(locale, "knowledge.iota-code-examples-aria"),
    );
    await expect(page.locator(".md-iota-code-example-no")).toHaveText([
      uiF(locale, "knowledge.iota-example-no", ["01"]),
      uiF(locale, "knowledge.iota-example-no", ["02"]),
    ]);
    await expect(page.locator(".md-iota-code-example-row b")).toHaveText(["AS-xxx", "OC-xxx"]);
    await expect(page.locator(".md-iota-code-example-row span")).toHaveText([
      region(locale, "亚洲"),
      region(locale, "大洋洲"),
    ]);
    await expect(page.locator(".md-iota-code-note")).toHaveText(
      uiF(locale, "knowledge.iota-code-note", ["AS / OC"]),
    );

    await expect(page.locator(".md-iota-role-title")).toHaveText([
      body(locale, CONCEPTS[2][0]),
      body(locale, CONCEPTS[3][0]),
    ]);
    await expect(page.locator(".md-iota-role-desc")).toHaveText([
      body(locale, CONCEPTS[2][1]),
      body(locale, CONCEPTS[3][1]),
    ]);
    const roleTags = page.locator(".md-iota-role-tags .md-iota-tag");
    await expect(roleTags).toHaveText([
      roleTag(locale, "登岛设台"),
      roleTag(locale, "积累积分"),
      roleTag(locale, "通联收集"),
      roleTag(locale, "满足奖状要求"),
    ]);
    await expect(roleTags.nth(0)).not.toHaveAttribute("data-tone", "blue");
    await expect(roleTags.nth(1)).not.toHaveAttribute("data-tone", "blue");
    await expect(roleTags.nth(2)).toHaveAttribute("data-tone", "blue");
    await expect(roleTags.nth(3)).toHaveAttribute("data-tone", "blue");

    await expect(page.locator(".md-iota-award-main h3")).toHaveText(body(locale, CONCEPTS[4][0]));
    await expect(page.locator(".md-iota-award-main p")).toHaveText(body(locale, CONCEPTS[4][1]));
    await expect(page.locator(".md-iota-award-read dt")).toHaveText([
      ui(locale, "knowledge.iota-award-threshold-label"),
      ui(locale, "rpg.rule-result"),
    ]);
    await expect(page.locator(".md-iota-award-read dd")).toHaveText([
      ui(locale, "knowledge.iota-award-threshold-value"),
      ui(locale, "knowledge.iota-award-result-value"),
    ]);

    const flowSteps = FLOW_STEPS.map((step) => flowStep(locale, step));
    await expect(page.locator(".md-iota-chain")).toHaveAttribute(
      "aria-label",
      uiF(locale, "knowledge.iota-flow-aria", flowSteps),
    );
    await expect(page.locator(".md-iota-chain-label")).toHaveText(ui(locale, "knowledge.iota-flow-label"));
    await expect(page.locator(".md-iota-chain-step")).toHaveText(flowSteps);
    await expect(page.locator(".md-iota-chain-flag")).toHaveText(ui(locale, "knowledge.iota-flow-flag"));
    await expect(page.locator("#md-iota-concepts .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.iota-concepts-foot"),
    );

    await expect(page.locator("#md-iota-notes .md-panel-head-title")).toHaveText(
      ui(locale, "knowledge.iota-notes-title"),
    );
    await expect(page.locator("#md-iota-notes .md-panel-head-meta")).toHaveText(
      uiCount(locale, "exam.formula-item-count", 4),
    );
    await expect(page.locator(".md-iota-note-no")).toHaveText(["01", "02", "03", "04"]);
    await expect(page.locator(".md-iota-note-tag")).toHaveText(
      TIP_TAGS.map((tag) => tipTag(locale, tag)),
    );
    await expect(page.locator(".md-iota-note-mark")).toHaveText(
      TIP_MARKS.map((mark) => tipMark(locale, mark)),
    );
    await expect(page.locator(".md-iota-note-text")).toHaveText(TIPS.map((tip) => body(locale, tip)));
    await expect(page.locator("#md-iota-notes .md-panel-foot")).toHaveText(
      ui(locale, "knowledge.iota-notes-foot"),
    );

    if (locale !== "zh") {
      const text = await page.locator(".md-iota-page").innerText();
      expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      const labels = await page
        .locator(".md-iota-page [aria-label]")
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
        const labels = Array.from(document.querySelectorAll(".md-iota-page *")).filter((el) =>
          Array.from(el.childNodes).some(
            (node) => node.nodeType === 3 && /\p{Script=Han}/u.test(node.textContent ?? ""),
          ),
        );
        const stamp = q(".md-iota-stamp");
        const stampSvg = q(".md-iota-stamp svg") as unknown as SVGSVGElement;
        const glyph = q(".md-iota-role-glyph") as unknown as SVGSVGElement;
        const headSide = q(".md-iota-head-side").getBoundingClientRect();
        const headW = q(".md-page-head").getBoundingClientRect().width;
        const dossierW = q(".md-iota-dossier").getBoundingClientRect().width;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          conceptsCols: cols(".md-iota-concepts-body"),
          rolesCols: cols(".md-iota-roles"),
          examplesCols: cols(".md-iota-code-examples"),
          readoutCols: cols(".md-iota-readout"),
          headSideW: headSide.width,
          headW,
          dossierW,
          titleSize: cs(".md-iota-page .md-article-title").fontSize,
          panelPadding: cs(".md-panel-body").padding,
          panelTitleBefore: getComputedStyle(
            q("#md-iota-concepts .md-panel-head-title"),
            "::before",
          ).content,
          metaPosition: cs("#md-iota-concepts .md-panel-head-meta").position,
          stampW: stamp.offsetWidth,
          stampH: stamp.offsetHeight,
          stampViewBox: stampSvg.getAttribute("viewBox"),
          stampHidden: stampSvg.getAttribute("aria-hidden"),
          stampFocusable: stampSvg.getAttribute("focusable"),
          glyphViewBox: glyph.getAttribute("viewBox"),
          glyphHidden: glyph.getAttribute("aria-hidden"),
          glyphFocusable: glyph.getAttribute("focusable"),
          glyphW: glyph.getBoundingClientRect().width,
          glyphH: glyph.getBoundingClientRect().height,
          hanCount: labels.length,
          minHanSize: labels.length
            ? Math.min(...labels.map((el) => parseFloat(getComputedStyle(el).fontSize)))
            : 12,
          notesH: q("#md-iota-notes").getBoundingClientRect().height,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBe(0);
      expect(layout.readoutCols, `${tag} 档案读数 2×2`).toBe(2);
      expect(layout.conceptsCols, `${tag} 概念双列`).toBe(width >= 720 ? 2 : 1);
      expect(layout.rolesCols, `${tag} 角色双列`).toBe(width >= 480 ? 2 : 1);
      expect(layout.examplesCols, `${tag} 示例双列`).toBe(width >= 480 ? 2 : 1);
      expect(layout.titleSize, `${tag} 标题字号`).toBe(
        width >= 720 ? "30px" : width >= 480 ? "26px" : "24px",
      );
      expect(layout.panelPadding, `${tag} 面板四向外距`).toBe("14px");
      expect(layout.panelTitleBefore, `${tag} 面板标题不应自动编号`).toBe("none");
      expect(layout.metaPosition, `${tag} 面板口径应可见`).toBe("static");
      expect(layout.stampViewBox, `${tag} 印记 viewBox`).toBe("0 0 120 120");
      expect(layout.stampHidden, `${tag} 印记装饰隐藏`).toBe("true");
      expect(layout.stampFocusable, `${tag} 印记不可聚焦`).toBe("false");
      expect(layout.stampW, `${tag} 印记宽度`).toBe(width < 360 ? 84 : width < 480 ? 96 : 112);
      expect(layout.stampH, `${tag} 印记高度`).toBe(layout.stampW);
      expect(layout.glyphViewBox, `${tag} 角色线稿 viewBox`).toBe("0 0 72 72");
      expect(layout.glyphHidden, `${tag} 角色线稿隐藏`).toBe("true");
      expect(layout.glyphFocusable, `${tag} 角色线稿不可聚焦`).toBe("false");
      expect(Math.abs(layout.glyphW - layout.glyphH), `${tag} 角色线稿保持方形`).toBeLessThan(1.5);
      expect(layout.notesH, `${tag} 参与要点实高不低于占位`).toBeGreaterThanOrEqual(352);
      if (width >= 1024) {
        expect(layout.headSideW, `${tag} 页头右栏定宽`).toBeCloseTo(380, 0);
        expect(layout.dossierW, `${tag} 档案卡填满右栏`).toBeCloseTo(380, 0);
      } else {
        expect(layout.headSideW, `${tag} 档案卡整宽`).toBeCloseTo(layout.headW, 0);
        expect(layout.dossierW, `${tag} 档案卡铺满`).toBeCloseTo(layout.headW, 0);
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
  test(`现代风 IOTA 海岛通联：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openIota(page, { locale, theme });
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

test("像素风 IOTA 海岛通联：保留旧版页头、核心概念与参与要点", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/iota");
  await expect(page.locator(".md-iota-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("IOTA 海岛通联");
  expect(mainText).toContain("核心概念");
  expect(mainText).toContain("参与要点");
  expect(mainText).toContain(CONCEPTS[0][1]);
  expect(mainText).toContain(TIPS[0]);
  expect(mainText).toContain("自测 3 题");
});
