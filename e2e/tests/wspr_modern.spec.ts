import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风 WSPR 弱信号传播报告（`/wspr`，S9 mW 链路台 MILLIWATT LINK）。
 *
 * 覆盖：页头派生计数（3 概念 · 4 要点 · 10 段）与 340px 1 mW 链路仪（按自身宽度重绘、
 * 窄屏收成三段读数）/ 01 三概念链（编号、英文、字形、术语、说明、读法键，桌面三卡成链、
 * <1024 纵向成链）/ 02 报告链四站（桌面四列 → 2×2 → 容不下两站时单列）/ 03 功率下限刻度与
 * 四行台账（第 4 行使用边界单独着色）/ 10 段原文 / 三语 × 多档宽度版式与不溢出 /
 * 深浅色 axe 扫描；像素风保留旧版概念 + 要点，只做冒烟。
 */

type Locale = "zh" | "en" | "es";

type Concept = {
  no: string;
  en: string;
  term: string;
  text: string;
  readLabel: string;
  read: string;
  tone: string;
};

type Note = {
  no: string;
  tag: string;
  text: string;
  key: string;
  tone: string;
  boundary: boolean;
};

type PathStep = {
  no: string;
  title: string;
  en: string;
  text: string;
  src: string;
  tone: string;
};

const CONCEPTS: Concept[] = [
  {
    no: "01",
    en: "WEAK-SIGNAL MODE",
    term: "WSPR",
    text: "Weak Signal Propagation Reporter，用极低功率（mW 级）测试传播的弱信号模式。",
    readLabel: "功率",
    read: "mW 级",
    tone: "accent",
  },
  {
    no: "02",
    en: "BEACON",
    term: "信标",
    text: "周期发送呼号、网格、功率等信息，接收站解码并上传到 WSPRnet 数据库。",
    readLabel: "发送",
    read: "呼号 · 网格 · 功率",
    tone: "blue",
  },
  {
    no: "03",
    en: "PROPAGATION STUDY",
    term: "传播研究",
    text: "全球接收站汇总数据，可查看各波段实时传播图。",
    readLabel: "成果",
    read: "全球 · 分波段",
    tone: "green",
  },
];

const NOTES: Note[] = [
  {
    no: "01",
    tag: "功率",
    text: "发射功率可低至 mW 级（WSPR 编码下限 0 dBm = 1mW），传播良好时即可被全球接收站解码。",
    key: "0 dBm = 1 mW",
    tone: "accent",
    boundary: false,
  },
  {
    no: "02",
    tag: "时间",
    text: "与 FT8 同样需要严格时间同步。",
    key: "严格同步",
    tone: "blue",
    boundary: false,
  },
  {
    no: "03",
    tag: "核验",
    text: "发射后到 wsprnet.org 查看自己的信号被哪些台站接收。",
    key: "wsprnet.org",
    tone: "blue",
    boundary: false,
  },
  {
    no: "04",
    tag: "边界",
    text: "遵守功率限制，WSPR 是信标模式，不应占用话音通联频率。",
    key: "信标 · 不占话音",
    tone: "gold",
    boundary: true,
  },
];

const PATH: PathStep[] = [
  {
    no: "01",
    title: "发射",
    en: "TX",
    text: "mW 级信标周期发送呼号、网格、功率。",
    src: "信标 · 功率",
    tone: "accent",
  },
  {
    no: "02",
    title: "解码",
    en: "RX",
    text: "接收站解码并上传到 WSPRnet 数据库。",
    src: "信标",
    tone: "blue",
  },
  {
    no: "03",
    title: "查看",
    en: "CHECK",
    text: "到 wsprnet.org 查看自己的信号被哪些台站接收。",
    src: "核验",
    tone: "blue",
  },
  {
    no: "04",
    title: "读图",
    en: "MAP",
    text: "全球接收站汇总数据，可查看各波段实时传播图。",
    src: "传播研究",
    tone: "green",
  },
];

const READS: [string, string][] = [
  ["0 dBm", "编码下限"],
  ["1 mW", "最低功率"],
  ["全球", "接收站汇总"],
];

const POWER = {
  zero: "0 dBm",
  eq: "1 mW",
  label: "编码下限",
  sub: "可低至 mW 级",
  note: "传播良好时即可被全球接收站解码。",
};

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "../..", path), "utf8"));
}

const I18N: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/knowledge.json"),
  en: readJson("data/i18n/en/knowledge.json"),
  es: readJson("data/i18n/es/knowledge.json"),
};
const COMMON: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/common.json"),
  en: readJson("data/i18n/en/common.json"),
  es: readJson("data/i18n/es/common.json"),
};
const EXAM: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/exam.json"),
  en: readJson("data/i18n/en/exam.json"),
  es: readJson("data/i18n/es/exam.json"),
};
const RPG: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/rpg.json"),
  en: readJson("data/i18n/en/rpg.json"),
  es: readJson("data/i18n/es/rpg.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/wspr.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/wspr.json") as Record<string, string>,
};

function fill(template: string, args: string[]): string {
  let i = 0;
  return template.replace(/\{\}/g, () => args[i++] ?? "{}");
}

function pluralText(entry: unknown, count: number): string {
  if (typeof entry === "string") return entry;
  return (entry as Record<string, string>)[count === 1 ? "one" : "other"] ?? "";
}

function copy(locale: Locale) {
  const d = I18N[locale];
  const c = COMMON[locale];
  const conceptCount = (n: number) =>
    fill(pluralText(d["knowledge.mdm-concept-count"], n), [String(n)]);
  const noteCount = (n: number) => fill(pluralText(d["knowledge.lc-tip-count"], n), [String(n)]);
  const segmentCount = (n: number) =>
    fill(pluralText(d["knowledge.wspr-segment-count"], n), [String(n)]);
  const stationCount = (n: number) =>
    fill(pluralText(RPG[locale]["rpg.unit-stations"], n), [String(n)]);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [String(n)]);
  const pair = (l: string, r: string) => fill(String(c["common.pair"]), [l, r]);
  const text = (key: string) => String(d[key] ?? "");
  return {
    title: text("knowledge.wspr-weak-signal-propagation"),
    subtitle: text("knowledge.weak-signal-propagation-reports"),
    kicker: text("knowledge.wspr-kicker"),
    suffix: text("knowledge.wspr-title-en"),
    headCount: [conceptCount(3), noteCount(4), segmentCount(10)].join(" · "),
    scope: text("knowledge.wspr-scope"),
    linkTitle: text("knowledge.wspr-link-title"),
    linkWorld: text("knowledge.wspr-link-world"),
    linkNote: text("knowledge.wspr-link-note"),
    readsAria: text("knowledge.wspr-lite-aria"),
    conceptsTitle: text("knowledge.ms-concepts-title"),
    conceptsFoot: text("knowledge.wspr-concepts-foot"),
    pathTitle: text("knowledge.wspr-path-title"),
    pathFoot: text("knowledge.wspr-path-foot"),
    notesTitle: text("knowledge.wspr-notes-title"),
    notesMeta: () => pair(itemCount(4), text("knowledge.wspr-notes-meta-tags")),
    opsFoot: text("knowledge.wspr-ops-foot"),
    powerTitle: text("knowledge.wspr-power-title"),
    itemCount,
    stationCount,
  };
}

function dict(locale: Locale): (zh: string) => string {
  if (locale === "zh") return (zh) => zh;
  const data = KNOWLEDGE_I18N[locale];
  return (zh) => {
    if (!/\p{Script=Han}/u.test(zh)) return zh;
    const hit = data[zh];
    if (hit === undefined) throw new Error(`缺少 ${locale} 译文：${zh}`);
    return hit;
  };
}

async function openWspr(page: Page, opts: { locale?: Locale; theme?: "dark" | "light" } = {}) {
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
  await page.goto("/wspr");
  await expect(page.locator(".md-wp-page")).toBeVisible();
  await expect(page.locator("#md-wp-concepts-title")).toBeAttached();
  await expect(page.locator(".md-wp-ops .md-wp-note")).toHaveCount(4);
  await expect(page.locator(".md-wp-count")).toHaveText(copy(locale).headCount);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等第二条概念（「信标」→ Beacon，首条 WSPR 无汉字）译文到位后再断言。
    await expect
      .poll(
        () =>
          page
            .locator(".md-wp-concept h3")
            .nth(1)
            .evaluate((el) => el.textContent || ""),
        { message: `${locale} 概念标题译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const bottom = page.locator(".md-wp-ops");
  await bottom.evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await settleReveal(page);
  await expect(bottom).toBeVisible();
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

test("现代风 WSPR：页头链路仪与 01–03 三块面板", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openWspr(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "WSPR 弱信号传播报告" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / WSPR REPORT");
  await expect(page.locator(".md-wp-title-en")).toHaveText("WEAK-SIGNAL PROPAGATION REPORTS");
  await expect(page.locator(".md-wp-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-wp-count")).toHaveText("3 概念 · 4 要点 · 10 段文字");
  await expect(page.locator(".md-lede")).toHaveText("弱信号传播报告 · 传播研究");

  const scope = page.locator(".md-wp-scope");
  await expect(scope).toHaveText(
    "只做速查：WSPR 是什么、信标发送什么、一张全球传播图从哪里来，以及使用上的四条要点。FT8 / FT4、传播与电离层、特殊传播分别属于 /ft8、/propagation、/special-prop。",
  );
  for (const forbidden of [
    "页尾",
    "路由外壳",
    "照录",
    "core",
    "原文",
    "静态",
    "派生",
    "逐字",
    "数据契约",
  ]) {
    await expect(scope).not.toContainText(forbidden);
  }

  // 设计签名徽标不进产品页；只保留单位标签 1 mW，且 m 不变成大写。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(1);
  const mw = page.locator(".md-wp-mw");
  await expect(mw).toHaveText("1 mW");
  await expect(mw).toHaveCSS("text-transform", "none");
  await expect(mw).toHaveCSS("border-color", await tokenColor(page, "--md-accent"));

  // 页头右栏：340px 链路仪，320–1440 下等比，不拉伸。
  const sideWidth = (await page.locator(".md-wp-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  const link = page.locator(".md-wp-link");
  await expect(link).toBeVisible();
  await expect(link.locator(".md-wp-link-figure")).toBeVisible();
  await expect(link.locator(".md-wp-link-head > span")).toHaveText(["链路 / LINK", "1 mW → WORLD"]);
  await expect(link.locator(".md-wp-link-read span")).toHaveCount(3);
  await expect(link.locator(".md-wp-link-read b")).toHaveText(READS.map(([v]) => v));
  await expect(link.locator(".md-wp-link-read i")).toHaveText(READS.map(([, label]) => label));
  await expect(link.locator(".md-wp-link-note")).toHaveText(
    "示意：接收站解码 mW 级信标信号，并将接收报告上传到 WSPRnet；不是覆盖预测或链路预算。",
  );
  const svg = link.locator(".md-wp-globe-svg");
  await expect(svg).toHaveAttribute("aria-hidden", "true");
  const globe = await svg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
    const m = el.getScreenCTM()!;
    return {
      preserve: el.getAttribute("preserveAspectRatio"),
      vb,
      box: [box.width, box.height],
      scaleX: Math.abs(m.a),
      scaleY: Math.abs(m.d),
    };
  });
  expect(globe.preserve, "链路仪不用 preserveAspectRatio 拉伸").toBeNull();
  expect(globe.vb).toEqual([0, 0, 340, 150]);
  expect(globe.box[1]).toBeLessThanOrEqual(150.5);
  expect(globe.box[0] / globe.box[1]).toBeCloseTo(340 / 150, 1);
  expect(globe.scaleX / globe.scaleY).toBeCloseTo(1, 2);
  await expect(svg.locator(".md-wp-globe-grid")).toHaveCount(1);
  await expect(svg.locator(".md-wp-globe-ball")).toHaveCount(1);
  await expect(svg.locator(".md-wp-globe-line")).toHaveCount(4);
  await expect(svg.locator(".md-wp-globe-path")).toHaveCount(3);
  await expect(svg.locator(".md-wp-globe-rx")).toHaveCount(3);
  await expect(svg.locator(".md-wp-globe-tx")).toHaveCount(1);
  await expect(svg.locator(".md-wp-globe-node")).toHaveCount(1);
  await expect(svg.locator(".md-wp-globe-t")).toHaveText(["TX", "RX", "WSPRnet"]);

  // 01 核心概念：三卡成链。
  const concepts = page.locator(".md-wp-concepts");
  await expect(concepts).toHaveAttribute("aria-labelledby", "md-wp-concepts-title");
  await expect(concepts.locator(".md-panel-head-title")).toHaveText("01 核心概念 / CONCEPTS");
  await expect(concepts.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(concepts.locator(".md-panel-head-meta")).toHaveText("3 条");
  const cards = concepts.locator(".md-wp-concept");
  await expect(cards).toHaveCount(3);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    CONCEPTS.map((c) => c.tone),
  );
  await expect(concepts.locator(".md-wp-c-no")).toHaveText(CONCEPTS.map((c) => c.no));
  await expect(concepts.locator(".md-wp-c-en")).toHaveText(CONCEPTS.map((c) => c.en));
  await expect(concepts.locator(".md-wp-concept h3")).toHaveText(CONCEPTS.map((c) => c.term));
  await expect(concepts.locator(".md-wp-concept p")).toHaveText(CONCEPTS.map((c) => c.text));
  await expect(concepts.locator(".md-wp-c-read-k")).toHaveText(CONCEPTS.map((c) => c.readLabel));
  await expect(concepts.locator(".md-wp-c-read b")).toHaveText(CONCEPTS.map((c) => c.read));
  await expect(concepts.locator(".md-wp-glyph-svg")).toHaveCount(3);
  expect(
    await concepts
      .locator(".md-wp-c-glyph")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden"))),
  ).toEqual(Array(3).fill("true"));
  expect(
    await cards.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el, "::before").content !== "none"),
    ),
  ).toEqual([false, true, true]);
  await expect(concepts.locator(".md-wp-concepts-foot")).toHaveText(
    "连线只表示阅读顺序，不是流程或依赖；字形只表示形态，不代表读数。",
  );

  // 02 报告链：四站。
  const path = page.locator(".md-wp-path-panel");
  await expect(path).toHaveAttribute("aria-labelledby", "md-wp-path-title");
  await expect(path.locator(".md-panel-head-title")).toHaveText("02 报告链 / REPORT PATH");
  await expect(path.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(path.locator(".md-panel-head-meta")).toHaveText("4 站");
  const steps = path.locator(".md-wp-step");
  await expect(steps).toHaveCount(4);
  expect(await steps.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    PATH.map((p) => p.tone),
  );
  await expect(path.locator(".md-wp-step-no")).toHaveText(PATH.map((p) => p.no));
  await expect(path.locator(".md-wp-step-en")).toHaveText(PATH.map((p) => p.en));
  await expect(path.locator(".md-wp-step h3")).toHaveText(PATH.map((p) => p.title));
  await expect(path.locator(".md-wp-step p")).toHaveText(PATH.map((p) => p.text));
  await expect(path.locator(".md-wp-step-src")).toHaveText(PATH.map((p) => p.src));
  await expect(path.locator(".md-wp-path-svg")).toHaveCount(4);
  await expect(path.locator(".md-wp-path-foot")).toHaveText(
    "四站只表示阅读顺序，不表示时间、频率、台站数量或链路预算。",
  );

  // 03 使用要点：功率下限 + 四行台账。
  const ops = page.locator(".md-wp-ops");
  await expect(ops).toHaveAttribute("aria-labelledby", "md-wp-ops-title");
  await expect(ops.locator(".md-panel-head-title")).toHaveText("03 使用要点 / NOTES");
  await expect(ops.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "H2");
  await expect(ops.locator(".md-panel-head-meta")).toHaveText("4 条 · 功率 / 时间 / 核验 / 边界");
  const power = ops.locator(".md-wp-power");
  await expect(power.locator(".md-wp-power-head > span")).toHaveText(["POWER FLOOR / 功率下限", "dBm"]);
  await expect(power.locator(".md-wp-power-zero")).toHaveText(POWER.zero);
  await expect(power.locator(".md-wp-power-eq")).toHaveText(`= ${POWER.eq}`);
  await expect(power.locator(".md-wp-power-foot > span")).toHaveText([POWER.label, POWER.sub]);
  await expect(power.locator(".md-wp-power-note")).toHaveText(POWER.note);
  await expect(power.locator(".md-wp-power-scale")).toHaveAttribute("aria-hidden", "true");

  const notes = ops.locator(".md-wp-note");
  await expect(notes).toHaveCount(4);
  expect(await notes.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    NOTES.map((n) => n.tone),
  );
  await expect(ops.locator(".md-wp-note-no")).toHaveText(NOTES.map((n) => n.no));
  await expect(ops.locator(".md-wp-note-tag")).toHaveText(NOTES.map((n) => n.tag));
  await expect(ops.locator(".md-wp-note p")).toHaveText(NOTES.map((n) => n.text));
  await expect(ops.locator(".md-wp-note-key")).toHaveText(NOTES.map((n) => n.key));
  await expect(ops.locator(".md-wp-note-flag")).toHaveCount(1);
  await expect(ops.locator(".md-wp-note-flag")).toHaveText("BOUNDARY");
  expect(
    await notes.evaluateAll((els) => els.map((el) => el.getAttribute("data-boundary"))),
  ).toEqual([null, null, null, "1"]);
  const boundaryBg = await notes.nth(3).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(boundaryBg, "边界行有浅金底").not.toBe("rgba(0, 0, 0, 0)");
  expect(await notes.nth(0).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    "rgba(0, 0, 0, 0)",
  );
  await expect(ops.locator(".md-wp-ops-foot")).toHaveText("第 4 条是使用边界，不是操作步骤。");

  // 10 段原文都在页面里：第 4 站短句与第 3 条概念同名（原文合成），因此按出现至少一次断言。
  const pageText = await page.locator(".md-wp-page").innerText();
  for (const text of [...CONCEPTS.map((c) => c.text), ...NOTES.map((n) => n.text)]) {
    expect(pageText, `应包含 ${text}`).toContain(text);
  }
  expect(pageText.split(PATH[3].text).length - 1, "第 3 条概念与第 4 站共用同一句").toBe(2);
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "本板",
    "路由外壳",
    "新数据",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-wp-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-wp-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 3 个 h2（面板）→ 3 概念 + 4 站 = 7 个 h3。
  await expect(page.locator(".md-wp-page h1")).toHaveCount(1);
  await expect(page.locator(".md-wp-page h2")).toHaveCount(3);
  await expect(page.locator(".md-wp-page h3")).toHaveCount(7);
  await expect(page.locator(".md-wp-page h4")).toHaveCount(0);
  expect(
    await page
      .locator(".md-wp-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none", "none", "none"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风 WSPR：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openWspr(page, { locale });
    const c = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-wp-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-wp-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-wp-scope")).toHaveText(c.scope);

    await expect(page.locator(".md-wp-link-head > span")).toHaveText([c.linkTitle, c.linkWorld]);
    await expect(page.locator(".md-wp-link-read b")).toHaveText(READS.map(([v]) => tr(v)));
    await expect(page.locator(".md-wp-link-read i")).toHaveText(READS.map(([, l]) => tr(l)));
    const linkNote = page.locator(".md-wp-link-note");
    await expect(linkNote).toHaveText(c.linkNote);
    // 词典本身也可能写错上报方，不能只用同一条译文作期望值。
    const receiverReport = {
      zh: /接收站解码.*上传到 WSPRnet/,
      en: /receiving stations decode.*and upload their reports to WSPRnet/i,
      es: /las estaciones receptoras decodifican.*y suben sus informes a WSPRnet/i,
    };
    await expect(linkNote).toHaveText(receiverReport[locale]);
    const readings = page.getByRole("group", { name: c.readsAria, exact: true });
    await expect(readings).toBeVisible();

    await expect(page.locator(".md-wp-concepts .md-panel-head-title")).toHaveText(c.conceptsTitle);
    await expect(page.locator(".md-wp-concepts .md-panel-head-meta")).toHaveText(c.itemCount(3));
    await expect(page.locator(".md-wp-concept h3")).toHaveText(CONCEPTS.map((x) => tr(x.term)));
    await expect(page.locator(".md-wp-concept p")).toHaveText(CONCEPTS.map((x) => tr(x.text)));
    await expect(page.locator(".md-wp-c-read-k")).toHaveText(
      CONCEPTS.map((x) => tr(x.readLabel)),
    );
    await expect(page.locator(".md-wp-c-read b")).toHaveText(CONCEPTS.map((x) => tr(x.read)));
    await expect(page.locator(".md-wp-concepts-foot")).toHaveText(c.conceptsFoot);

    await expect(page.locator(".md-wp-path-panel .md-panel-head-title")).toHaveText(c.pathTitle);
    await expect(page.locator(".md-wp-path-panel .md-panel-head-meta")).toHaveText(c.stationCount(4));
    await expect(page.locator(".md-wp-step h3")).toHaveText(PATH.map((x) => tr(x.title)));
    await expect(page.locator(".md-wp-step p")).toHaveText(PATH.map((x) => tr(x.text)));
    await expect(page.locator(".md-wp-step-src")).toHaveText(PATH.map((x) => tr(x.src)));
    await expect(page.locator(".md-wp-path-foot")).toHaveText(c.pathFoot);

    await expect(page.locator(".md-wp-ops .md-panel-head-title")).toHaveText(c.notesTitle);
    await expect(page.locator(".md-wp-ops .md-panel-head-meta")).toHaveText(c.notesMeta());
    // 口径分组名必须与四行标签同一词形（如 en Verification、es Hora），防止三语词条各译一套。
    expect(
      c.notesMeta(),
      `${locale} 03 口径分组名应与行标签一致`,
    ).toBe(
      fill(String(COMMON[locale]["common.pair"]), [
        c.itemCount(4),
        NOTES.map((x) => tr(x.tag)).join(" / "),
      ]),
    );
    await expect(page.locator(".md-wp-power-head > span")).toHaveText([c.powerTitle, "dBm"]);
    await expect(page.locator(".md-wp-power-zero")).toHaveText(POWER.zero);
    await expect(page.locator(".md-wp-power-eq")).toHaveText(`= ${POWER.eq}`);
    await expect(page.locator(".md-wp-power-foot > span")).toHaveText([
      tr(POWER.label),
      tr(POWER.sub),
    ]);
    await expect(page.locator(".md-wp-power-note")).toHaveText(tr(POWER.note));
    await expect(page.locator(".md-wp-note-tag")).toHaveText(NOTES.map((x) => tr(x.tag)));
    await expect(page.locator(".md-wp-note p")).toHaveText(NOTES.map((x) => tr(x.text)));
    await expect(page.locator(".md-wp-note-key")).toHaveText(NOTES.map((x) => tr(x.key)));
    await expect(page.locator(".md-wp-ops-foot")).toHaveText(c.opsFoot);

    await expect(page.locator(".md-wp-page")).not.toContainText("{}");
    await expect(page.locator(".md-wp-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-wp-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 375, 361, 360, 320];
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
        const root = q(".md-wp-page");
        const svg = q(".md-wp-globe-svg");
        const svgBox = svg.getBoundingClientRect();
        const vb = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
        const m = svg.getScreenCTM();
        const clip = Math.max(
          0,
          ...Array.from(
            root.querySelectorAll<HTMLElement>(
              ".md-wp-step, .md-wp-note, .md-wp-power, .md-wp-link-read span, .md-panel-head-meta",
            ),
            (el) => Math.max(el.scrollWidth - el.clientWidth, 0),
          ),
        );
        const fontSizes = (selector: string) => {
          const nodes = root.querySelectorAll(selector);
          if (!nodes.length) throw new Error(`字号检查未命中 ${selector}`);
          return Array.from(nodes, (el) => parseFloat(getComputedStyle(el).fontSize));
        };
        const zhLabels = [
          ".md-wp-scope",
          ".md-wp-count",
          ".md-wp-link-head",
          ".md-wp-link-read i",
          ".md-wp-link-read span:nth-child(3) b",
          ".md-wp-link-note",
          ".md-panel-head-title",
          ".md-panel-head-meta",
          ".md-wp-concept h3",
          ".md-wp-concept p",
          ".md-wp-c-read-k",
          ".md-wp-c-read b",
          ".md-wp-step h3",
          ".md-wp-step p",
          ".md-wp-step-src",
          ".md-wp-power-head",
          ".md-wp-power-zero",
          ".md-wp-power-eq",
          ".md-wp-power-foot",
          ".md-wp-power-note",
          ".md-wp-note-tag",
          ".md-wp-note p",
          ".md-wp-note-key",
          ".md-wp-panel-foot",
        ].flatMap(fontSizes);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headTrackWidth: parseFloat(cs(".md-page-head").gridTemplateColumns),
          headSideWidth: q(".md-wp-head-side").getBoundingClientRect().width,
          linkParts: [".md-wp-link-head", ".md-wp-link-figure", ".md-wp-link-note"].map(
            (sel) => q(sel).getBoundingClientRect().height > 0,
          ),
          visibleReads: Array.from(
            root.querySelectorAll(".md-wp-link-read span"),
            (el) => el.getBoundingClientRect().width > 0,
          ),
          svgPreserve: svg.getAttribute("preserveAspectRatio"),
          svgVbW: vb[2],
          svgVbH: vb[3],
          svgBoxW: svgBox.width,
          svgBoxH: svgBox.height,
          svgScale: m ? Math.abs(m.a) / Math.abs(m.d) : 0,
          conceptCols: cols(".md-wp-concept-grid"),
          pathCols: cols(".md-wp-path"),
          pathWidth: q(".md-wp-path").clientWidth,
          opCols: cols(".md-wp-op-body"),
          powerDisplay: cs(".md-wp-power").display,
          noteCols: cols(".md-wp-note"),
          conceptWidth: q(".md-wp-concepts").getBoundingClientRect().width,
          conceptTitleSize: parseFloat(cs(".md-wp-concept h3").fontSize),
          footPadding: cs(".md-wp-panel-foot").paddingLeft,
          metaVisible: q(".md-panel-head-meta").getBoundingClientRect().width > 0,
          clip,
          minZhLabel: Math.min(...zhLabels),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      expect(layout.headCols, tag).toBe(width >= 1024 ? 2 : 1);
      if (width >= 1024) {
        expect(layout.headSideWidth, tag).toBeCloseTo(340, 0);
      } else {
        expect(layout.headSideWidth, tag).toBeCloseTo(layout.headTrackWidth, 0);
      }
      expect(layout.linkParts, `${tag} 链路仪标题、图和图注`).toEqual(Array(3).fill(width >= 720));
      expect(layout.visibleReads, `${tag} 三段读数始终可见`).toEqual([true, true, true]);
      if (width >= 720) {
        expect(layout.svgPreserve, `${tag} 链路仪不得拉伸`).toBeNull();
        expect(layout.svgVbH, `${tag} 链路仪 viewBox 高度`).toBe(150);
        expect(layout.svgBoxH, `${tag} 链路仪高度封顶`).toBeLessThanOrEqual(150.5);
        if (width >= 1024) {
          expect(layout.svgVbW, `${tag} 桌面 viewBox 宽度`).toBe(340);
        } else {
          expect(layout.svgVbW, `${tag} 窄屏按自身宽度重绘`).toBeCloseTo(layout.svgBoxW, 0);
        }
        expect(layout.svgVbW / 150, `${tag} 链路仪 viewBox 比例`).toBeCloseTo(
          layout.svgBoxW / layout.svgBoxH,
          1,
        );
        expect(layout.svgScale, `${tag} 链路仪横纵缩放一致`).toBeCloseTo(1, 2);
      }
      expect(layout.conceptCols, tag).toBe(width >= 1024 ? 3 : 1);
      expect(layout.pathCols, tag).toBe(width >= 1024 ? 4 : layout.pathWidth < 311 ? 1 : 2);
      expect(layout.opCols, tag).toBe(width >= 900 ? 2 : 1);
      expect(layout.powerDisplay, tag).toBe(width >= 900 ? "flex" : "grid");
      expect(layout.noteCols, tag).toBe(width >= 900 ? 3 : 2);
      const titleSize = width >= 480 ? 18 : Math.min(17, Math.max(16, layout.conceptWidth * 0.05));
      expect(layout.conceptTitleSize, tag).toBeCloseTo(titleSize, 1);
      expect(layout.footPadding, tag).toBe(width < 720 ? "13px" : "16px");
      expect(layout.metaVisible, `${tag} 面板口径保持可见`).toBe(true);
      expect(layout.clip, `${tag} 容器内容溢出`).toBeLessThanOrEqual(1);
      if (locale === "zh") {
        expect(layout.minZhLabel, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
    }
    await expect(readings).toBeVisible();
    await expect(readings.locator("b")).toHaveText(READS.map(([v]) => tr(v)));
    await expect(readings.locator("i")).toHaveText(READS.map(([, label]) => tr(label)));
  });
}

test("现代风 WSPR：视口不变时报告链随面板宽度换列", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1000 });
  await openWspr(page);
  const path = page.locator(".md-wp-path");
  await expect(path.locator(".md-wp-step")).toHaveCount(4);
  // 两站各 155px，中间 1px。用实际位置判定，避免把空轨道算成一列。
  for (const [width, columns] of [[311, 2], [310, 1], [311, 2]]) {
    const actual = await path.evaluate((el, w) => {
      el.style.width = `${w}px`;
      return new Set(Array.from(el.children, (child) => child.getBoundingClientRect().left)).size;
    }, width);
    expect(actual, `报告链宽 ${width}px`).toBe(columns);
  }
});

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 1440, "es"],
] as const) {
  test(`现代风 WSPR：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openWspr(page, { theme, locale });
    await revealAll(page);
    await expect(page.locator(".md-wp-note[data-boundary='1']")).toBeVisible();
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

test("像素风 WSPR：保留旧版概念与要点并挂知识库词典", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/wspr");
  await expect(page.getByRole("heading", { level: 1, name: "WSPR 弱信号传播报告" })).toBeVisible();
  await expect(page.locator(".md-wp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "核心概念",
    "使用要点",
    "Weak Signal Propagation Reporter，用极低功率（mW 级）测试传播的弱信号模式。",
    "与 FT8 同样需要严格时间同步。",
    "遵守功率限制，WSPR 是信标模式，不应占用话音通联频率。",
  ]) {
    expect(mainText).toContain(text);
  }

  // 标题只依赖界面语言包，必须另验运行时知识库提供的术语、概念和要点。
  for (const locale of ["es", "en"] as const) {
    await page.evaluate((loc) => localStorage.setItem("locale", loc), locale);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: copy(locale).title })).toBeVisible();
    await expect(page.locator(".md-wp-page")).toHaveCount(0);
    const tr = dict(locale);
    for (const text of [CONCEPTS[1].term, CONCEPTS[1].text, NOTES[1].text]) {
      await expect(page.locator("main").getByText(tr(text), { exact: true })).toBeVisible();
    }
  }
});
