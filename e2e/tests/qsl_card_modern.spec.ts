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
 * 现代风 QSL 卡片设计速查（`/qsl-card`，S9 卡面校样单 CARD BRIEF）。
 *
 * 覆盖：页头派生计数 / 读法与跳转链接 / 校样章 / 3 项校样目录 / 01 卡面剖面
 * （刻度、裁切线、140:89 纸面四区 + 填写位）/ 02 必备信息 4 行 / 03 设计四关
 * （05–08 竖轨 + 读法栏）；锚点跳转（不写 URL、2s 高亮、焦点）；三语原地切换；
 * 三语 × 多档宽度零溢出与版式断言；Deferred 首帧分批与占位；深浅色 axe；
 * 像素风旧版冒烟。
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

/** 知识库正文译文；未译的英文原样返回。 */
function body(locale: Locale, zh: string): string {
  if (locale === "zh") return zh;
  const hit = BODY[locale][zh];
  if (hit !== undefined) return hit;
  if (/\p{Script=Han}/u.test(zh)) throw new Error(`缺少 ${locale} 知识库译文：${zh}`);
  return zh;
}

/** 与 core `QSL_ZONE_META` / `QSL_REQUIRED` 同序的 4 个卡面区。 */
const ZONES = [
  {
    key: "call",
    no: "01",
    en: "CALLSIGNS",
    place: "TOP",
    term: "双方呼号",
    desc: "本台呼号与对方呼号（正反面均可）。",
    fields: [
      { zh: "本台", key: "log.home" },
      { zh: "对方", key: "morse.their-call" },
    ],
  },
  {
    key: "qso",
    no: "02",
    en: "QSO",
    place: "MID-L",
    term: "通联确认",
    desc: "日期、时间、频率、模式、信号报告。",
    fields: [
      { zh: "日期", key: "log.date" },
      { zh: "时间", key: "log.time" },
      { zh: "频率", key: "contest.freq" },
      { zh: "模式", key: "log.mode" },
      { zh: "信号报告", key: "exam.signal-report" },
    ],
  },
  {
    key: "operator",
    no: "03",
    en: "OPERATOR",
    place: "MID-R",
    term: "操作员信息",
    desc: "操作员姓名、QTH、设备。",
    fields: [
      { zh: "姓名", key: "radio.name" },
      { zh: "QTH", key: "radio.qth" },
      { zh: "设备", key: "log.rig" },
    ],
  },
  {
    key: "sign",
    no: "04",
    en: "SIGNATURE",
    place: "BOTTOM",
    term: "签名",
    desc: "操作员签名确认。",
    fields: [{ zh: "签名确认", key: "knowledge.qslc-field-sign" }],
  },
] as const;

/** 与 core `QSL_PASS_META` / `QSL_DESIGN_TIPS` 同序的 4 条设计建议。 */
const TIPS = [
  {
    no: "05",
    label: { zh: "读", key: "knowledge.qslc-pass-read" },
    en: "READ",
    text: "突出呼号，正反面信息清晰、易读。",
  },
  {
    no: "06",
    label: { zh: "画", key: "knowledge.qslc-pass-art" },
    en: "ART",
    text: "正面可用本地风光、设备照片或个性化设计。",
  },
  {
    no: "07",
    label: { zh: "写", key: "knowledge.qslc-pass-fill" },
    en: "FILL",
    text: "留出填写区域与贴邮票/回邮位置。",
  },
  {
    no: "08",
    label: { zh: "印", key: "knowledge.qslc-pass-print" },
    en: "PRINT",
    text: "批量打印或在线定制（如 Gennady/UX5UO 等专业打印服务）。",
  },
] as const;

/** 12 段并列原文：4 必备 × 2 + 4 建议。 */
const ALL_STRINGS: string[] = [
  ...ZONES.flatMap((z) => [z.term, z.desc]),
  ...TIPS.map((t) => t.text),
];

/** Deferred 占位：`16.5rem` = 264px。 */
const PASSES_PLACEHOLDER = 264;

/** 读者文案里不应出现的设计期说明片段。 */
const LEAK_PHRASES = [
  "逐字照录",
  "原文照录",
  "呈现派生",
  "设计标注",
  "STATIC ·",
  "SIG ·",
  "TOPIC_TOPS",
  "RELATED",
  "crates/",
  "s9-qslc-",
  "数据契约",
  "版式状态",
  "版式矩阵",
  "族级参考",
  "页尾位置",
  "路由外壳",
  "不写 URL",
  "不落盘",
  "译键",
];

const WIDTHS = [1440, 1280, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320];

function countText(locale: Locale): string {
  return [
    uiF(locale, "knowledge.qslc-count-required", ["4"]),
    uiF(locale, "knowledge.qslc-count-tips", ["4"]),
    uiF(locale, "knowledge.qslc-count-total", ["8"]),
  ].join(" · ");
}

function scopeText(locale: Locale): string {
  return uiF(locale, "knowledge.qslc-scope", ["01", "04", "05", "08"]);
}

function captionText(locale: Locale): string {
  return uiF(locale, "knowledge.qslc-caption", ["01", "04", "07"]);
}

function passesMeta(locale: Locale): string {
  return uiF(locale, "knowledge.qslc-passes-meta", ["05", "08", "4"]);
}

function fieldText(locale: Locale, field: { zh: string; key: string }): string {
  return locale === "zh" ? field.zh : ui(locale, field.key);
}

function passLabel(locale: Locale, label: { zh: string; key: string }): string {
  return locale === "zh" ? label.zh : ui(locale, label.key);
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

async function openQslCard(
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
  await page.goto("/qsl-card");
  await expect(page.locator(".md-qslc-page")).toBeVisible();
  await expect(page.locator(".md-qslc-page .md-page-head")).toBeVisible();
  await expect(page.locator("#md-qslc-passes")).toHaveCount(1, { timeout: 15_000 });
  await expect(page.locator(".md-qslc-count")).toHaveText(countText(locale));
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function expectHead(page: Page, locale: Locale) {
  await expect(
    page.getByRole("heading", { level: 1, name: ui(locale, "shell.qsl-card-design-reference") }),
  ).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText(
    ui(locale, "knowledge.qslc-kicker"),
  );
  await expect(page.locator(".md-qslc-count")).toHaveText(countText(locale));
  await expect(page.locator(".md-lede")).toHaveText(
    ui(locale, "log.essential-information-design-advice"),
  );

  const scope = page.locator(".md-qslc-scope");
  await expect(scope.locator("span")).toHaveText(scopeText(locale));
  const link = scope.locator(".md-qslc-jump-link");
  await expect(link).toHaveAttribute("href", "#md-qslc-passes");
  await expect(link).toHaveAttribute("aria-controls", "md-qslc-passes");
  await expect(link).toContainText(ui(locale, "knowledge.qslc-jump"));
  const icon = link.locator("svg.md-qslc-jump-ico");
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveAttribute("aria-hidden", "true");

  const stamp = page.locator(".md-qslc-stamp");
  await expect(stamp).toHaveAttribute("aria-hidden", "true");
  await expect(stamp.locator(".md-qslc-stamp-top")).toHaveText("QSL");
  await expect(stamp.locator(".md-qslc-stamp-mid")).toContainText("CARD");
  await expect(stamp.locator(".md-qslc-stamp-mid")).toContainText("BRIEF");
  await expect(stamp.locator(".md-qslc-stamp-bottom")).toHaveText("04 + 04");
}

async function expectIndex(page: Page, locale: Locale) {
  const nav = page.locator("nav.md-qslc-index");
  await expect(nav).toHaveAttribute("aria-label", ui(locale, "knowledge.qslc-index-aria"));
  await expect(nav.locator(".md-qslc-index-label")).toHaveText(
    ui(locale, "knowledge.qslc-index-label"),
  );
  const rows = nav.locator(".md-qslc-index-row");
  await expect(rows).toHaveCount(3);
  const expected = [
    {
      href: "#md-qslc-card",
      no: "01",
      name: ui(locale, "knowledge.qslc-index-card"),
      count: uiF(locale, "knowledge.qslc-zone-count", ["4"]),
    },
    {
      href: "#md-qslc-required",
      no: "02",
      name: ui(locale, "common.essential-information"),
      count: uiF(locale, "learning.exam-schedule-count-checks", ["4"]),
    },
    {
      href: "#md-qslc-passes",
      no: "03",
      name: ui(locale, "knowledge.qslc-index-passes"),
      count: uiF(locale, "exam.formula-item-count", ["4"]),
    },
  ];
  for (const [index, row] of expected.entries()) {
    const node = rows.nth(index);
    await expect(node).toHaveAttribute("href", row.href);
    await expect(node).toHaveAttribute("aria-controls", row.href.slice(1));
    await expect(node.locator(".md-qslc-index-no")).toHaveText(row.no);
    await expect(node.locator(".md-qslc-index-name")).toHaveText(row.name);
    await expect(node.locator(".md-qslc-index-count")).toHaveText(row.count);
    await expect(node).not.toHaveAttribute("data-on", "1");
    await expect(node).not.toHaveAttribute("aria-current", "location");
  }
  // 设计板的 04「页尾位置」不进产品页：只有 3 个锚点、3 个条目（不出现第 4 行）。
  await expect(nav.locator("a")).toHaveCount(3);
  await expect(nav.locator(".md-qslc-index-row")).toHaveCount(3);
}

async function expectCardPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qslc-card");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qslc-card-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    ui(locale, "knowledge.qslc-card-meta"),
  );
  await expect(panel).toHaveAttribute("tabindex", "-1");

  const ruler = panel.locator(".md-qslc-ruler");
  await expect(ruler).toHaveAttribute("aria-hidden", "true");
  await expect(ruler.locator(".md-qslc-ruler-label")).toHaveText(["TRIM", "FRONT"]);
  await expect(ruler.locator(".md-qslc-ruler-ticks i")).toHaveCount(21);
  await expect(ruler.locator(".md-qslc-ruler-ticks i[data-major='1']")).toHaveCount(5);

  await expect(panel.locator(".md-qslc-trim-mark")).toHaveCount(4);
  for (const corner of ["tl", "tr", "bl", "br"]) {
    const mark = panel.locator(`.md-qslc-trim-mark[data-corner='${corner}']`);
    await expect(mark).toHaveCount(1);
    await expect(mark).toHaveAttribute("aria-hidden", "true");
  }

  const paper = panel.locator(".md-qslc-paper");
  await expect(paper).toHaveAttribute("role", "group");
  await expect(paper).toHaveAttribute("aria-label", ui(locale, "knowledge.qslc-card-aria"));
  const ghost = paper.locator(".md-qslc-ghost");
  await expect(ghost).toHaveAttribute("aria-hidden", "true");
  await expect(ghost).toHaveText("QSL");

  const zones = paper.locator(".md-qslc-zone");
  await expect(zones).toHaveCount(ZONES.length);
  for (const [index, zone] of ZONES.entries()) {
    const node = zones.nth(index);
    await expect(node).toHaveAttribute("data-zone", zone.key);
    await expect(node.locator(".md-qslc-zone-no")).toHaveText(zone.no);
    await expect(node.locator(".md-qslc-zone-name")).toHaveText(body(locale, zone.term));
    await expect(node.locator(".md-qslc-zone-en")).toHaveText(zone.en);
    if (zone.key === "sign") {
      await expect(node.locator(".md-qslc-sign-line")).toHaveCount(1);
      await expect(node.locator(".md-qslc-sign-note")).toHaveText(
        fieldText(locale, zone.fields[0]),
      );
      await expect(node.locator(".md-qslc-cell")).toHaveCount(0);
    } else {
      const cells = node.locator(".md-qslc-cell");
      await expect(cells).toHaveCount(zone.fields.length);
      for (const [fieldIndex, field] of zone.fields.entries()) {
        await expect(cells.nth(fieldIndex)).toHaveText(fieldText(locale, field));
      }
    }
  }

  await expect(panel.locator(".md-qslc-caption")).toHaveText(captionText(locale));
  await expect(panel.locator(".md-panel-foot")).toHaveCount(0);
}

async function expectRequiredPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qslc-required");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qslc-required-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(
    uiF(locale, "learning.exam-schedule-count-checks", ["4"]),
  );
  await expect(panel).toHaveAttribute("tabindex", "-1");

  const rows = panel.locator(".md-qslc-req");
  await expect(rows).toHaveCount(ZONES.length);
  for (const [index, zone] of ZONES.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-zone", zone.key);
    await expect(row.locator(".md-qslc-req-no")).toHaveText(zone.no);
    await expect(row.locator(".md-qslc-req-head h3")).toHaveText(body(locale, zone.term));
    await expect(row.locator(".md-qslc-req-en")).toHaveText(zone.en);
    await expect(row.locator("p")).toHaveText(body(locale, zone.desc));
    await expect(row.locator(".md-qslc-req-where")).toHaveText(zone.place);
  }
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.qslc-required-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectPassesPanel(page: Page, locale: Locale) {
  const panel = page.locator("#md-qslc-passes");
  await expect(panel.locator(".md-panel-head-title")).toHaveText(
    ui(locale, "knowledge.qslc-passes-title"),
  );
  await expect(panel.locator(".md-panel-head-meta")).toHaveText(passesMeta(locale));
  await expect(panel).toHaveAttribute("tabindex", "-1");

  const rows = panel.locator(".md-qslc-pass");
  await expect(rows).toHaveCount(TIPS.length);
  for (const [index, tip] of TIPS.entries()) {
    const row = rows.nth(index);
    await expect(row.locator(".md-qslc-pass-no")).toHaveText(tip.no);
    await expect(row.locator(".md-qslc-pass-label b")).toHaveText(passLabel(locale, tip.label));
    await expect(row.locator(".md-qslc-pass-label span")).toHaveText(tip.en);
    await expect(row.locator("p")).toHaveText(body(locale, tip.text));
  }

  const side = panel.locator(".md-qslc-passes-side");
  const notes = side.locator(".md-qslc-side-note");
  await expect(notes).toHaveCount(2);
  await expect(notes.nth(0)).toHaveText(ui(locale, "knowledge.qslc-passes-note"));
  await expect(notes.nth(1)).toHaveText("READ → ART → FILL → PRINT");
  await expect(side.locator(".md-qslc-side-rule")).toHaveCount(1);
  await expect(panel.locator(".md-panel-foot")).toHaveText(
    ui(locale, "knowledge.qslc-passes-foot"),
  );
  await expect(panel.locator("input, select, textarea, button")).toHaveCount(0);
}

async function expectCopy(page: Page, locale: Locale) {
  await expectHead(page, locale);
  await expectIndex(page, locale);
  await expectCardPanel(page, locale);
  await expectRequiredPanel(page, locale);
  await expectPassesPanel(page, locale);

  const pageLocator = page.locator(".md-qslc-page");
  const text = await pageLocator.innerText();
  for (const phrase of ALL_STRINGS) {
    expect(text, `${locale}：原文段「${phrase}」`).toContain(body(locale, phrase));
  }
  for (const leak of LEAK_PHRASES) {
    expect(text, `${locale}：不应出现设计期说明「${leak}」`).not.toContain(leak);
  }
  await expect(pageLocator.locator("button, input, select, textarea")).toHaveCount(0);
  const s9Classes = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".md-qslc-page *"))
      .flatMap((el) => Array.from(el.classList))
      .filter((name) => name.startsWith("s9-")),
  );
  expect(s9Classes, "产品页不应出现设计板 s9- 类名").toEqual([]);
  await expect(page.locator(".md-qslc-page .md-panel-head-title")).toHaveCount(3);
  await expect(page.locator(".md-qslc-page .md-panel-foot")).toHaveCount(2);
}

test("现代风 QSL 卡片设计速查：页头、卡面四区、必备清单与四道设计关", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openQslCard(page);
  await expectCopy(page, "zh");

  // 卡面是横版，纸面不跟主题反转：暗色下仍为暖米白纸。
  const paper = await page.evaluate(() => {
    const el = document.querySelector(".md-qslc-paper") as HTMLElement;
    const rect = el.getBoundingClientRect();
    return {
      w: rect.width,
      h: rect.height,
      bg: getComputedStyle(el).backgroundColor,
      ratio: rect.width / rect.height,
    };
  });
  expect(paper.w).toBeGreaterThan(paper.h);
  expect(paper.ratio).toBeCloseTo(140 / 89, 1);
  expect(paper.bg).toBe("rgb(242, 236, 221)");
});

test("现代风 QSL 卡片设计速查：校样目录与页头链接只做锚点跳转，2 秒高亮后清除", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openQslCard(page);
  await waitSettled(page);

  const rows = page.locator(".md-qslc-index-row");
  const targets = ["#md-qslc-card", "#md-qslc-required", "#md-qslc-passes"];
  for (const [index, selector] of targets.entries()) {
    const row = rows.nth(index);
    await row.scrollIntoViewIfNeeded();
    await row.click();
    const target = page.locator(selector);
    await expect(target).toHaveAttribute("data-on", "1");
    await expect(row).toHaveAttribute("data-on", "1");
    await expect(row).toHaveAttribute("aria-current", "location");
    await expect(target).toBeInViewport();
    const state = await page.evaluate((sel) => {
      const el = document.querySelector(sel) as HTMLElement;
      const rect = el.getBoundingClientRect();
      const nav = document.querySelector(".md-nav") as HTMLElement | null;
      return {
        hash: location.hash,
        focused: document.activeElement === el,
        topBelowNav: nav ? rect.top >= nav.getBoundingClientRect().bottom - 2 : true,
      };
    }, selector);
    expect(state.hash, "跳转不写 URL hash").toBe("");
    expect(state.focused, "焦点交给目标面板").toBe(true);
    expect(state.topBelowNav, "目标落在顶栏下方").toBe(true);
    // 2 秒后高亮清除。
    await expect(target).not.toHaveAttribute("data-on", "1", { timeout: 4000 });
    await expect(row).not.toHaveAttribute("data-on", "1");
    await expect(row).not.toHaveAttribute("aria-current", "location");
  }

  // 页头「看设计四关」同样跳到 03，并点亮索引第 3 行。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const jump = page.locator(".md-qslc-jump-link");
  await jump.click();
  await expect(page.locator("#md-qslc-passes")).toHaveAttribute("data-on", "1");
  await expect(rows.nth(2)).toHaveAttribute("data-on", "1");
  await expect(rows.nth(2)).toHaveAttribute("aria-current", "location");
  expect(await page.evaluate(() => location.hash)).toBe("");
  await expect(page.locator("#md-qslc-passes")).not.toHaveAttribute("data-on", "1", {
    timeout: 4000,
  });
});

test("现代风 QSL 卡片设计速查：各档宽度版式、卡面横版与目录重排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openQslCard(page);

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    await settleFrames(page);
    const layout = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement;
      const cs = (sel: string) => getComputedStyle(q(sel));
      const rect = (sel: string) => q(sel).getBoundingClientRect();
      const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
      const leaves = Array.from(
        document.querySelectorAll(
          [
            ".md-qslc-count span",
            ".md-qslc-scope",
            ".md-qslc-jump-link",
            ".md-qslc-index-name",
            ".md-qslc-caption",
            ".md-qslc-zone-name",
            ".md-qslc-cell",
            ".md-qslc-sign-note",
            ".md-qslc-req-no",
            ".md-qslc-req-head h3",
            ".md-qslc-req p",
            ".md-qslc-pass-no",
            ".md-qslc-pass-label b",
            ".md-qslc-pass p",
            ".md-qslc-side-note",
            ".md-panel-head-title",
            ".md-panel-head-meta",
            ".md-panel-foot",
          ].join(", "),
        ),
      ).filter((el) => getComputedStyle(el).display !== "none");
      const han = leaves.filter((el) => /\p{Script=Han}/u.test(el.textContent ?? ""));
      const boxes = Array.from(
        document.querySelectorAll(
          [
            ".md-qslc-scope",
            ".md-qslc-index",
            ".md-qslc-index-row",
            ".md-qslc-zone",
            ".md-qslc-zone-head",
            ".md-qslc-zone-name",
            ".md-qslc-req",
            ".md-qslc-req-main",
            ".md-qslc-req p",
            ".md-qslc-pass",
            ".md-qslc-pass-label",
            ".md-qslc-pass p",
            ".md-qslc-passes-side",
            ".md-qslc-caption",
            ".md-panel-head",
            ".md-panel-head-title",
            ".md-panel-head-meta",
          ].join(", "),
        ),
        (el) => ({
          cls: String((el as HTMLElement).className),
          overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        }),
      );
      const paper = rect(".md-qslc-paper");
      const trimMark = rect(".md-qslc-trim-mark[data-corner='tl']");
      const actions = q(".md-page-head-actions");
      const stamp = q(".md-qslc-stamp");
      const reqFoot = q(".md-qslc-required .md-panel-foot");
      const passFoot = q(".md-qslc-passes .md-panel-foot");
      const indexNo = q(".md-qslc-index-no");
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        // 校样章轻转 -2° 会让页头的 scrollHeight 多出约 2px（装饰越出布局盒、不裁剪），
        // 页头只核对横向：不能把页头撑出横向滚动。
        headOverflowX: q(".md-page-head").scrollWidth - q(".md-page-head").clientWidth,
        clipped: boxes.filter((b) => b.overflow > 1),
        titleSize: cs(".md-article-title").fontSize,
        mapCols: cols(".md-qslc-map"),
        indexCols: cols(".md-qslc-index-list"),
        paperW: paper.width,
        paperH: paper.height,
        stageInnerW: rect(".md-qslc-stage").width
          - parseFloat(cs(".md-qslc-stage").paddingLeft)
          - parseFloat(cs(".md-qslc-stage").paddingRight),
        zoneBody: cs(".md-qslc-zone-body").display,
        // 四个区逐一核对（签名区的基础规则权重更高，只看第一个区会漏掉它）。
        zoneBodies: Array.from(
          document.querySelectorAll(".md-qslc-zone-body"),
          (el) => getComputedStyle(el).display,
        ),
        // 裁切线在纸面上沿之外（设计板 stage 上内距 8px）。
        trimTopGap: paper.top - trimMark.top,
        // 目录名称可折行后不再被省略号截断。
        indexNameOverflow: Math.max(
          0,
          ...Array.from(
            document.querySelectorAll<HTMLElement>(".md-qslc-index-name"),
            (el) => el.scrollWidth - el.clientWidth,
          ),
        ),
        zoneNameSize: parseFloat(cs(".md-qslc-zone-name").fontSize),
        actionsDisplay: getComputedStyle(actions).display,
        stampDisplay: getComputedStyle(stamp).display,
        actionsTop: actions.getBoundingClientRect().top,
        actionsLeft: actions.getBoundingClientRect().left,
        scopeBottom: rect(".md-qslc-scope").bottom,
        scopeLeft: rect(".md-qslc-scope").left,
        headLeft: rect(".md-page-head").left,
        reqFootDisplay: getComputedStyle(reqFoot).display,
        passFootDisplay: getComputedStyle(passFoot).display,
        sideDisplay: cs(".md-qslc-passes-side").display,
        passCols: cs(".md-qslc-pass").gridTemplateColumns.split(" ").length,
        passFirstCol: parseFloat(cs(".md-qslc-pass").gridTemplateColumns.split(" ")[0]),
        indexNoDisplay: getComputedStyle(indexNo).display,
        metaPos: Array.from(
          document.querySelectorAll(".md-qslc-page .md-panel-head-meta"),
          (el) => getComputedStyle(el).position,
        ),
        metaVisible: Array.from(
          document.querySelectorAll(".md-qslc-page .md-panel-head-meta"),
          (el) => {
            const style = getComputedStyle(el);
            return style.display !== "none" && style.visibility !== "hidden";
          },
        ),
        hanCount: han.length,
        minHan: han.length
          ? Math.min(...han.map((el) => parseFloat(getComputedStyle(el).fontSize)))
          : null,
      };
    });
    const tag = `@ ${width}`;
    expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.headOverflowX, `${tag} 页头横向溢出`).toBeLessThanOrEqual(1);
    expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
    expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
    expect(layout.mapCols, `${tag} 卡面 / 清单列数`).toBe(width >= 1024 ? 2 : 1);
    expect(layout.indexCols, `${tag} 目录列数`).toBe(3);
    // 卡面在所有宽度保持横版（140:89），不改成竖版四段。
    expect(layout.paperW, `${tag} 卡面宽于高`).toBeGreaterThan(layout.paperH);
    expect(layout.paperW / layout.paperH, `${tag} 卡面横版比例`).toBeGreaterThan(1.35);
    // 卡面随面板铺满整宽（不同宽度下重新按比例铺开，不居中留白）。
    expect(
      layout.paperW / layout.stageInnerW,
      `${tag} 卡面占满父元素宽度`,
    ).toBeGreaterThan(0.99);
    expect(layout.zoneBody, `${tag} 填写位显隐`).toBe(width < 720 ? "none" : "block");
    expect(layout.zoneBodies, `${tag} 卡面四区内容显隐`).toEqual(
      width < 720 ? ["none", "none", "none", "none"] : ["block", "block", "block", "flex"],
    );
    expect(layout.trimTopGap, `${tag} 裁切线在纸面上沿之外`).toBeGreaterThanOrEqual(6);
    expect(layout.indexNameOverflow, `${tag} 目录名称不被截断`).toBeLessThanOrEqual(1);
    expect(layout.zoneNameSize, `${tag} 区名字号`).toBeGreaterThanOrEqual(12);
    expect(layout.actionsDisplay, `${tag} 校样章容器显隐`).toBe(width < 720 ? "none" : "flex");
    if (width >= 720) {
      expect(layout.stampDisplay, `${tag} 校样章显示`).toBe("flex");
    }
    if (width >= 720 && width < 1024) {
      expect(layout.actionsTop, `${tag} 校样章落在读法之后`).toBeGreaterThan(layout.scopeBottom);
      expect(Math.abs(layout.actionsLeft - layout.scopeLeft), `${tag} 校样章左对齐`).toBeLessThan(2);
    }
    if (width >= 1024) {
      expect(layout.actionsLeft, `${tag} 桌面校样章在右栏`).toBeGreaterThan(layout.scopeLeft);
    }
    expect(layout.reqFootDisplay, `${tag} 必备脚注显隐`).toBe(width < 720 ? "none" : "block");
    expect(layout.passFootDisplay, `${tag} 四关脚注显隐`).toBe(width < 720 ? "none" : "block");
    expect(layout.sideDisplay, `${tag} 读法栏显隐`).toBe(width < 720 ? "none" : "flex");
    expect(layout.passCols, `${tag} 四关行三列`).toBe(3);
    expect(layout.passFirstCol, `${tag} 四关编号列`).toBeCloseTo(width < 720 ? 28 : 36, 0);
    expect(layout.indexNoDisplay, `${tag} 目录编号显隐`).toBe(width < 720 ? "none" : "block");
    expect(layout.metaPos, `${tag} 面板口径不隐藏`).toEqual(["static", "static", "static"]);
    expect(layout.metaVisible, `${tag} 面板口径可见`).toEqual([true, true, true]);
    expect(layout.hanCount, `${tag} 应有含汉字的标签`).toBeGreaterThan(0);
    expect(layout.minHan, `${tag} 汉字标签最小字号`).toBeGreaterThanOrEqual(12);
  }
});

test("现代风 QSL 卡片设计速查：原地切换语言时页头、卡面与 12 段原文同步更新", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openQslCard(page);
  await expectCopy(page, "zh");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  const settings = page.getByRole("dialog");
  for (const [locale, language] of [
    ["en", "English"],
    ["es", "Español"],
    ["zh", "中文"],
  ] as const) {
    await settings.getByRole("radio", { name: language, exact: true }).click();
    await expectCopy(page, locale);
  }
});

test("现代风 QSL 卡片设计速查：首帧挂页头与 01 / 02，03 设计四关分批挂载且占位不高于实高", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await routeKnowledge(page);
  for (const locale of LOCALES) {
    // 每语种用同源 localStorage 落定语言后重新进站，再站内跳到 /qsl-card 观察首帧。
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
        ".md-qslc-page .md-page-head",
        "#md-qslc-card .md-qslc-paper",
        "#md-qslc-required .md-qslc-req",
        "#md-qslc-passes .md-qslc-pass",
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
              root.querySelectorAll<HTMLElement>(".md-qslc-page > [aria-hidden='true']"),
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
        link.href = "/qsl-card";
        document.body.append(link);
        link.click();
        link.remove();
      });
    });
    expect(batches, `${locale}：页头、01 / 02 与 03 都应挂载`).not.toContain(0);
    expect(batches[1], `${locale}：01 卡面应与页头同步出现`).toBe(batches[0]);
    expect(batches[2], `${locale}：02 必备信息不晚于首帧（先于 03）`).toBeLessThan(batches[3]);
    expect(batches[3], `${locale}：03 设计四关不得挤进首帧`).toBeGreaterThan(batches[0]);
    expect(placeholders, `${locale}：首帧占位高度`).toEqual([PASSES_PLACEHOLDER]);
    await expect(page.locator("#md-qslc-passes")).toHaveCount(1, { timeout: 10_000 });
    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const height = await page.evaluate(() =>
        Math.round(
          (document.querySelector("#md-qslc-passes") as HTMLElement).getBoundingClientRect().height,
        ),
      );
      expect(
        height,
        `${locale} @ ${width} 挂载后不应低于占位`,
      ).toBeGreaterThanOrEqual(PASSES_PLACEHOLDER);
    }
  }
});

for (const locale of LOCALES) {
  test(`现代风 QSL 卡片设计速查：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openQslCard(page, { locale });
    await expectCopy(page, locale);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 1023, 900, 720, 640, 480, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cols = (sel: string) => cs(sel).gridTemplateColumns.split(" ").length;
        const boxes = Array.from(
          document.querySelectorAll(
            [
              ".md-qslc-scope",
              ".md-qslc-index",
              ".md-qslc-index-row",
              ".md-qslc-zone",
              ".md-qslc-zone-head",
              ".md-qslc-zone-name",
              ".md-qslc-req",
              ".md-qslc-req-main",
              ".md-qslc-req p",
              ".md-qslc-pass",
              ".md-qslc-pass-label",
              ".md-qslc-pass-label b",
              ".md-qslc-pass p",
              ".md-qslc-passes-side",
              ".md-qslc-caption",
              ".md-panel-head",
              ".md-panel-head-title",
              ".md-panel-head-meta",
            ].join(", "),
          ),
          (el) => ({
            cls: String((el as HTMLElement).className),
            overflow: Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
          }),
        );
        const paper = q(".md-qslc-paper");
        const paperRect = paper.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          headOverflowX: q(".md-page-head").scrollWidth - q(".md-page-head").clientWidth,
          clipped: boxes.filter((b) => b.overflow > 1),
          paperW: paperRect.width,
          paperH: paperRect.height,
          paperScrollW: paper.scrollWidth - paper.clientWidth,
          mapCols: cols(".md-qslc-map"),
          indexCols: cols(".md-qslc-index-list"),
          passCols: cols(".md-qslc-pass"),
          actionsDisplay: getComputedStyle(q(".md-page-head-actions")).display,
          zoneBody: cs(".md-qslc-zone-body").display,
          zoneBodies: Array.from(
            document.querySelectorAll(".md-qslc-zone-body"),
            (el) => getComputedStyle(el).display,
          ),
          indexNameOverflow: Math.max(
            0,
            ...Array.from(
              document.querySelectorAll<HTMLElement>(".md-qslc-index-name"),
              (el) => el.scrollWidth - el.clientWidth,
            ),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.headOverflowX, `${tag} 页头横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.clipped, `${tag} 标签或内容裁切`).toEqual([]);
      expect(layout.paperScrollW, `${tag} 纸面内容不横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.paperW, `${tag} 卡面横版`).toBeGreaterThan(layout.paperH);
      expect(layout.mapCols, `${tag} 卡面 / 清单列数`).toBe(width >= 1024 ? 2 : 1);
      expect(layout.indexCols, `${tag} 目录列数`).toBe(3);
      expect(layout.passCols, `${tag} 四关三列`).toBe(3);
      expect(layout.actionsDisplay, `${tag} 校样章显隐`).toBe(width < 720 ? "none" : "flex");
      expect(layout.zoneBody, `${tag} 填写位显隐`).toBe(width < 720 ? "none" : "block");
      expect(layout.zoneBodies, `${tag} 卡面四区内容显隐`).toEqual(
        width < 720 ? ["none", "none", "none", "none"] : ["block", "block", "block", "flex"],
      );
      expect(layout.indexNameOverflow, `${tag} 目录名称不被截断`).toBeLessThanOrEqual(1);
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
  test(`现代风 QSL 卡片设计速查：${theme} ${width}px ${locale} 无 axe 违规`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openQslCard(page, { theme, locale });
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

test("像素风 QSL 卡片设计速查：保留旧版必备信息与设计建议两个区块", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/qsl-card");
  await expect(
    page.getByRole("heading", { name: ui("zh", "shell.qsl-card-design-reference") }),
  ).toBeVisible();
  await expect(page.locator(".md-qslc-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("必备信息");
  expect(mainText).toContain("设计建议");
  expect(mainText).toContain("本台呼号与对方呼号（正反面均可）。");
  expect(mainText).toContain("突出呼号，正反面信息清晰、易读。");
});
