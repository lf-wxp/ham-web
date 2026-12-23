import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风特殊传播方式（`/special-prop`，S9 三层路径图版 PATH PLATE）。
 *
 * 覆盖：页头派生计数（6 种方式 · 3 层路径 · 18 条）与 340px 三层分层仪（A 地外 / B 电离层 /
 * C 对流层，窄屏压成三段小尺）/ 01 六条路径（三组六卡：编码、类别、峰值、420×120 共享层线
 * 剖面、名称、英文、原理、特点、读法键；卫星转发虚线指针）/ 18 段原文各出现一次 /
 * 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧版三列表格，只做冒烟。
 */

type Locale = "zh" | "en" | "es";

type Card = {
  key: string;
  traceFeature: [selector: string, count: number];
  group: string;
  code: string;
  tone: string;
  name: string;
  en: string;
  klass: string;
  principle: string;
  feature: string;
  keys: string[];
  pointer: boolean;
};

const GROUPS = [
  {
    key: "A",
    name: "地外",
    en: "CIS-LUNAR",
    desc: "月球反射 · 卫星中继",
    tone: "gold",
    meta: "2 · A1 A2",
  },
  {
    key: "B",
    name: "电离层",
    en: "IONOSPHERE",
    desc: "流星余迹 · 极光区电离",
    tone: "blue",
    meta: "2 · B1 B2",
  },
  {
    key: "C",
    name: "对流层",
    en: "TROPOSPHERE",
    desc: "对流层不均匀体 · 逆温层波导",
    tone: "green",
    meta: "2 · C1 C2",
  },
] as const;

// 展示顺序：A 地外（EME、卫星转发）→ B 电离层（流星余迹、极光）→ C 对流层（对流层散射、波导）。
const CARDS: Card[] = [
  {
    key: "eme",
    traceFeature: ["path.md-sp-body", 1],
    group: "A",
    code: "A1",
    tone: "gold",
    name: "EME 月面反射",
    en: "EARTH–MOON–EARTH",
    klass: "月球反射",
    principle: "利用月球反射电波，实现地球任意两地通联",
    feature: "路径损耗极大（约 250dB+），需高增益天线阵列与大功率。",
    keys: ["250dB+", "高增益天线阵列", "大功率"],
    pointer: false,
  },
  {
    key: "sat",
    traceFeature: ["rect.md-sp-body", 1],
    group: "A",
    code: "A2",
    tone: "gold",
    name: "卫星转发",
    en: "SATELLITE RELAY",
    klass: "卫星中继",
    principle: "经业余卫星中继转发",
    feature: "见「业余卫星」专题。",
    keys: ["业余卫星"],
    pointer: true,
  },
  {
    key: "ms",
    traceFeature: [".md-sp-streak", 1],
    group: "B",
    code: "B1",
    tone: "blue",
    name: "流星余迹散射 MS",
    en: "METEOR SCATTER",
    klass: "电离余迹",
    principle: "利用流星电离余迹反射 VHF 电波",
    feature: "短暂增强，常配合高速数字模式（如 MSK144）完成交换。",
    keys: ["VHF", "短暂增强", "MSK144"],
    pointer: false,
  },
  {
    key: "aurora",
    traceFeature: [".md-sp-aurora", 1],
    group: "B",
    code: "B2",
    tone: "blue",
    name: "极光传播",
    en: "AURORAL PROPAGATION",
    klass: "高纬极光区",
    principle: "高纬极光区电离增强反射电波",
    feature: "信号有独特的「嘶嘶」声，用于 VHF/UHF。",
    keys: ["「嘶嘶」声", "VHF/UHF"],
    pointer: false,
  },
  {
    key: "tropo",
    traceFeature: [".md-sp-dot", 9],
    group: "C",
    code: "C1",
    tone: "green",
    name: "对流层散射",
    en: "TROPOSPHERIC SCATTER",
    klass: "对流层不均匀体",
    principle: "对流层不均匀体散射电波",
    feature: "可实现数百公里 VHF/UHF 稳定通信。",
    keys: ["VHF/UHF", "数百公里", "稳定"],
    pointer: false,
  },
  {
    key: "duct",
    traceFeature: [".md-sp-bound", 1],
    group: "C",
    code: "C2",
    tone: "green",
    name: "波导传播",
    en: "DUCTING",
    klass: "大气波导",
    principle: "逆温层形成大气波导，超视距传播",
    feature: "UHF 可远达上千公里，多出现在海上与沿海。",
    keys: ["UHF", "上千公里", "海上与沿海"],
    pointer: false,
  },
];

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
const SHELL: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/shell.json"),
  en: readJson("data/i18n/en/shell.json"),
  es: readJson("data/i18n/es/shell.json"),
};
const RADIO: Record<Locale, Record<string, unknown>> = {
  zh: readJson("data/i18n/zh/radio.json"),
  en: readJson("data/i18n/en/radio.json"),
  es: readJson("data/i18n/es/radio.json"),
};
const KNOWLEDGE_I18N: Record<"en" | "es", Record<string, string>> = {
  en: readJson("data/knowledge-i18n/en/special_prop.json") as Record<string, string>,
  es: readJson("data/knowledge-i18n/es/special_prop.json") as Record<string, string>,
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
  const modeCount = (n: number) => fill(pluralText(d["knowledge.sp-mode-count"], n), [String(n)]);
  const layerCount = (n: number) =>
    fill(pluralText(d["knowledge.sp-layer-count"], n), [String(n)]);
  const itemCount = (n: number) =>
    fill(pluralText(EXAM[locale]["exam.formula-item-count"], n), [String(n)]);
  const pair = (l: string, r: string) => fill(String(c["common.pair"]), [l, r]);
  return {
    title: String(SHELL[locale]["shell.special-propagation-title"]),
    subtitle: String(RADIO[locale]["radio.eme-meteor-scatter-aurora"]),
    kicker: String(d["knowledge.sp-kicker"]),
    suffix: String(d["knowledge.sp-title-en"]),
    headCount: [modeCount(6), layerCount(3), itemCount(18)].join(" · "),
    scope: String(d["knowledge.sp-scope"]),
    sectTitle: String(d["knowledge.sp-sect-title"]),
    sectCount: layerCount(3),
    sectAria: String(d["knowledge.sp-sect-aria"]),
    sectNote: String(d["knowledge.sp-sect-note"]),
    pathsTitle: String(d["knowledge.sp-paths-title"]),
    pathsMeta: pair(modeCount(6), layerCount(3)),
    pathsFoot: String(d["knowledge.sp-paths-foot"]),
    principle: String(c["common.principle"]),
    features: String(d["knowledge.features"]),
    peak: (layer: string) => fill(String(d["knowledge.sp-card-peak"]), [layer]),
    groupCount: itemCount(2),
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

async function openSpecialProp(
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
  await page.goto("/special-prop");
  await expect(page.locator(".md-sp-page")).toBeVisible();
  await expect(page.locator("#md-sp-paths-title")).toBeAttached();
  await expect(page.locator(".md-sp-count")).toHaveText(copy(locale).headCount);
  if (locale !== "zh") {
    // 知识库词典是运行时拉取的：等译文到位后再断言。
    await expect
      .poll(
        () =>
          page
            .locator(".md-sp-card-title-row h4")
            .first()
            .evaluate((el) => el.textContent || ""),
        { message: `${locale} 卡片标题译文` },
      )
      .not.toMatch(/\p{Script=Han}/u);
  }
  await waitSettled(page);
  await page.evaluate(() => document.fonts.ready);
}

async function revealAll(page: Page) {
  const panel = page.locator(".md-sp-paths");
  await panel.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await settleReveal(page);
  await expect(panel).toHaveCSS("opacity", "1");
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

test("现代风特殊传播方式：页头分层仪与 01 三组六卡", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSpecialProp(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");
  const title = page.getByRole("heading", { level: 1, name: "特殊传播方式" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("PROPAGATION / SPECIAL PATHS");
  await expect(page.locator(".md-sp-title-en")).toHaveText("SPECIAL PROPAGATION");
  await expect(page.locator(".md-sp-title-en")).toHaveCSS(
    "color",
    await tokenColor(page, "--md-accent-ink"),
  );
  await expect(page.locator(".md-sp-count")).toHaveText("6 种方式 · 3 层路径 · 18 条");
  await expect(page.locator(".md-lede")).toHaveText("EME · 流星余迹 · 极光 · 对流层散射");

  const scope = page.locator(".md-sp-scope");
  await expect(scope).toHaveText(
    "只做速查：六种非常规路径的名字、原理与判读特点。传播预测、极光与 EME 分别属于 /muf、/aurora、/eme。",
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
  // 设计签名徽标不进产品页。
  await expect(page.locator(".md-page-head-actions .md-badge")).toHaveCount(0);

  // 页头分层仪：340px、三行 A → C、条数 · 编码、示意注。
  const sideWidth = (await page.locator(".md-sp-head-side").boundingBox())!.width;
  expect(Math.round(sideWidth)).toBe(340);
  const sect = page.locator(".md-sp-sect");
  await expect(sect.locator(".md-sp-sect-head > span")).toHaveText([
    "路径分层 / SECTION",
    "3 层路径",
  ]);
  const sectList = sect.locator(".md-sp-sect-list");
  await expect(sectList).toHaveAttribute("aria-label", "六种特殊传播方式按路径分层");
  const sectRows = sectList.locator(".md-sp-sect-row");
  await expect(sectRows).toHaveCount(3);
  expect(await sectRows.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    GROUPS.map((g) => g.tone),
  );
  await expect(sectList.locator(".md-sp-sect-code")).toHaveText(GROUPS.map((g) => g.key));
  await expect(sectList.locator(".md-sp-sect-name")).toHaveText(GROUPS.map((g) => g.name));
  await expect(sectList.locator(".md-sp-sect-meta")).toHaveText(GROUPS.map((g) => g.meta));
  await expect(sect.locator(".md-sp-sect-note")).toHaveText(
    "自上而下 A → C；层序只表示意，不是高度读数。",
  );

  // 01 六条路径：面板头 + 三组 + 六卡。
  const paths = page.locator(".md-sp-paths");
  await expect(paths).toHaveAttribute("aria-labelledby", "md-sp-paths-title");
  const pathsTitle = paths.locator(".md-panel-head-title");
  await expect(pathsTitle).toHaveText("01 六条路径 / SIX PATHS");
  await expect(pathsTitle).toHaveJSProperty("tagName", "H2");
  await expect(paths.locator(".md-panel-head-meta")).toHaveText("6 种方式 · 3 层路径");
  await expect(paths.locator(".md-sp-paths-foot")).toHaveText(
    "按路径所在层分三组：A 地外、B 电离层、C 对流层。剖面只表示信号借哪一层往返的形态，不是高度读数，也不表示频率、距离或链路预算。",
  );

  const groups = paths.locator(".md-sp-group");
  await expect(groups).toHaveCount(3);
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-group")))).toEqual(
    GROUPS.map((g) => g.key),
  );
  expect(await groups.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    GROUPS.map((g) => g.tone),
  );
  await expect(paths.locator(".md-sp-group-code")).toHaveText(GROUPS.map((g) => g.key));
  await expect(paths.locator(".md-sp-group-name")).toHaveText(GROUPS.map((g) => g.name));
  await expect(paths.locator(".md-sp-group-en")).toHaveText(GROUPS.map((g) => g.en));
  await expect(paths.locator(".md-sp-group-count")).toHaveText(["2 条", "2 条", "2 条"]);
  await expect(paths.locator(".md-sp-group-desc")).toHaveText(GROUPS.map((g) => g.desc));

  const cards = paths.locator(".md-sp-card");
  await expect(cards).toHaveCount(6);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-mode")))).toEqual(
    CARDS.map((c) => c.key),
  );
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual(
    CARDS.map((c) => c.tone),
  );
  await expect(paths.locator(".md-sp-card-code")).toHaveText(CARDS.map((c) => c.code));
  await expect(paths.locator(".md-sp-card-class")).toHaveText(CARDS.map((c) => c.klass));
  await expect(paths.locator(".md-sp-card-peak")).toHaveText(
    CARDS.map((c) => `峰值 · ${GROUPS.find((g) => g.key === c.group)!.name}`),
  );
  await expect(paths.locator(".md-sp-card-title-row h4")).toHaveText(CARDS.map((c) => c.name));
  await expect(paths.locator(".md-sp-card-en")).toHaveText(CARDS.map((c) => c.en));
  await expect(paths.locator(".md-sp-principle .md-sp-k")).toHaveText(Array(6).fill("原理"));
  await expect(paths.locator(".md-sp-principle > span:last-child")).toHaveText(
    CARDS.map((c) => c.principle),
  );
  await expect(paths.locator(".md-sp-feature .md-sp-k")).toHaveText(Array(6).fill("特点"));
  await expect(paths.locator(".md-sp-feature > p")).toHaveText(CARDS.map((c) => c.feature));
  await expect(paths.locator(".md-sp-key")).toHaveText(CARDS.flatMap((c) => c.keys));
  expect(
    await cards.evaluateAll((els) =>
      els.map((el) => el.querySelector(".md-sp-feature")!.getAttribute("data-pointer")),
    ),
  ).toEqual(CARDS.map((c) => (c.pointer ? "1" : null)));
  const traces = paths.locator(".md-sp-trace");
  await expect(traces).toHaveCount(6);
  expect(await traces.evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden")))).toEqual(
    Array(6).fill("true"),
  );
  const svgs = paths.locator(".md-sp-trace-svg");
  await expect(svgs).toHaveCount(6);
  const traceBoxes = await svgs.evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect();
      const vb = (el.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
      return {
        preserve: el.getAttribute("preserveAspectRatio"),
        vw: vb[2],
        vh: vb[3],
        boxW: box.width,
        boxH: box.height,
      };
    }),
  );
  for (const box of traceBoxes) {
    expect(box.preserve, "路径剖面不再用 preserveAspectRatio=none 拉伸").toBeNull();
    expect(box.vh, "路径剖面 viewBox 高度保持 120").toBe(120);
    expect(box.vw / box.vh, "viewBox 宽高比跟随卡片").toBeCloseTo(box.boxW / box.boxH, 1);
  }
  await expect(svgs.locator(".md-sp-guide")).toHaveCount(18);
  await expect(svgs.locator(".md-sp-ground")).toHaveCount(6);
  await expect(svgs.locator(".md-sp-station")).toHaveCount(6);
  // 基础层线 5 条 + 各卡路径元素（EME 3 / 卫星 5 / 流星 7 / 极光 3 / 对流层 10 / 波导 3）。
  expect(await svgs.evaluateAll((els) => els.map((el) => el.children.length))).toEqual([
    8, 10, 12, 8, 15, 8,
  ]);
  // 月面、极光和波导的图元总数相同，必须检查各自的特征。
  for (const card of CARDS) {
    const trace = paths.locator(`[data-mode="${card.key}"] .md-sp-trace-svg`);
    const [selector, count] = card.traceFeature;
    await expect(trace.locator(selector), `${card.code} 剖面特征`).toHaveCount(count);
  }

  // 18 段原文逐字命中：每条的名称 / 原理 / 特点都在自己的卡片里。
  const cardTexts = await cards.allInnerTexts();
  CARDS.forEach((card, index) => {
    for (const text of [card.name, card.principle, card.feature]) {
      expect(cardTexts[index], `${card.code} 应包含 ${text}`).toContain(text);
    }
  });
  // 原理与特点在页面上各只出现一次（名称「对流层散射」同时出现在副标题里，属预期）。
  const pageText = await page.locator(".md-sp-page").innerText();
  for (const text of CARDS.flatMap((card) => [card.principle, card.feature])) {
    expect(pageText.split(text).length - 1, `${text} 只出现一次`).toBe(1);
  }
  // 设计板专用面板与设计期说明不进产品页；页面没有控件与链接。
  for (const forbidden of [
    "版式状态 / LAYOUT",
    "数据契约 / DATA CONTRACT",
    "族级参考",
    "页尾 / AFTER",
    "STATIC · 编译期",
    "SIG · READ",
    "逐字照录",
    "原文",
    "派生",
    "crates/core",
    "本板",
  ]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-sp-page").locator("a")).toHaveCount(0);
  await expect(page.locator(".md-sp-page").locator("button, input, select, textarea")).toHaveCount(0);
  // 大纲层级：h1 → 1 个 h2（面板）→ 3 个 h3（分组）→ 6 个 h4（卡名）。
  await expect(page.locator(".md-sp-page h1")).toHaveCount(1);
  await expect(page.locator(".md-sp-page h2")).toHaveCount(1);
  await expect(page.locator(".md-sp-page h3")).toHaveCount(3);
  await expect(page.locator(".md-sp-page h4")).toHaveCount(6);
  expect(
    await page
      .locator(".md-sp-page h2")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el, "::before").content)),
  ).toEqual(["none"]);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风特殊传播方式：${locale} 译文与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openSpecialProp(page, { locale });
    const c = copy(locale);
    const tr = dict(locale);

    await expect(page.getByRole("heading", { level: 1, name: c.title })).toBeVisible();
    await expect(page.locator(".md-page-head-kicker")).toHaveText(c.kicker);
    await expect(page.locator(".md-sp-title-en")).toHaveText(c.suffix);
    await expect(page.locator(".md-sp-count")).toHaveText(c.headCount);
    await expect(page.locator(".md-lede")).toHaveText(c.subtitle);
    await expect(page.locator(".md-sp-scope")).toHaveText(c.scope);

    await expect(page.locator(".md-sp-sect-head > span")).toHaveText([c.sectTitle, c.sectCount]);
    await expect(page.locator(".md-sp-sect-list")).toHaveAttribute("aria-label", c.sectAria);
    await expect(page.locator(".md-sp-sect-code")).toHaveText(GROUPS.map((g) => g.key));
    await expect(page.locator(".md-sp-sect-name")).toHaveText(GROUPS.map((g) => tr(g.name)));
    await expect(page.locator(".md-sp-sect-meta")).toHaveText(GROUPS.map((g) => g.meta));
    await expect(page.locator(".md-sp-sect-note")).toHaveText(c.sectNote);

    await expect(page.locator(".md-sp-paths .md-panel-head-title")).toHaveText(c.pathsTitle);
    await expect(page.locator(".md-sp-paths .md-panel-head-meta")).toHaveText(c.pathsMeta);
    await expect(page.locator(".md-sp-group-en")).toHaveText(GROUPS.map((g) => g.en));
    await expect(page.locator(".md-sp-group-count")).toHaveText(Array(3).fill(c.groupCount));
    await expect(page.locator(".md-sp-group-name")).toHaveText(GROUPS.map((g) => tr(g.name)));
    await expect(page.locator(".md-sp-group-desc")).toHaveText(GROUPS.map((g) => tr(g.desc)));
    await expect(page.locator(".md-sp-card-class")).toHaveText(CARDS.map((card) => tr(card.klass)));
    await expect(page.locator(".md-sp-card-peak")).toHaveText(
      CARDS.map((card) => c.peak(tr(GROUPS.find((g) => g.key === card.group)!.name))),
    );
    await expect(page.locator(".md-sp-card-title-row h4")).toHaveText(CARDS.map((card) => tr(card.name)));
    await expect(page.locator(".md-sp-card-en")).toHaveText(CARDS.map((card) => card.en));
    await expect(page.locator(".md-sp-principle .md-sp-k")).toHaveText(Array(6).fill(c.principle));
    await expect(page.locator(".md-sp-principle > span:last-child")).toHaveText(
      CARDS.map((card) => tr(card.principle)),
    );
    await expect(page.locator(".md-sp-feature .md-sp-k")).toHaveText(Array(6).fill(c.features));
    await expect(page.locator(".md-sp-feature > p")).toHaveText(
      CARDS.map((card) => tr(card.feature)),
    );
    await expect(page.locator(".md-sp-key")).toHaveText(CARDS.flatMap((card) => card.keys.map((k) => tr(k))));
    await expect(page.locator(".md-sp-paths-foot")).toHaveText(c.pathsFoot);

    await expect(page.locator(".md-sp-page")).not.toContainText("{}");
    await expect(page.locator(".md-sp-page")).not.toContainText("undefined");
    if (locale !== "zh") {
      for (const text of await page.locator(".md-sp-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await revealAll(page);
    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    const widths = [1440, 1024, 1023, 900, 899, 768, 720, 719, 640, 480, 479, 390, 360, 320];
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
        const root = q(".md-sp-page");
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".md-sp-card"));
        const cardClipping = cards.map((card) => {
          const style = getComputedStyle(card);
          const box = card.getBoundingClientRect();
          const innerLeft = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
          const innerRight = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          const nodes = Array.from(
            card.querySelectorAll<HTMLElement>(
              ".md-sp-card-top > *, .md-sp-key, .md-sp-card-title-row > *, .md-sp-feature p, .md-sp-principle > *",
            ),
          );
          const overhang = Math.max(
            0,
            ...nodes.map((el) => {
              const r = el.getBoundingClientRect();
              return Math.max(innerLeft - r.left, r.right - innerRight, 0);
            }),
          );
          const scroll = Math.max(
            0,
            ...Array.from(
              card.querySelectorAll<HTMLElement>(".md-sp-card-class, .md-sp-card-peak, .md-sp-key"),
              (el) => Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
            ),
          );
          return { overhang, scroll };
        });
        const sect = q(".md-sp-sect");
        const sectOverflow = sect.scrollWidth - sect.clientWidth;
        const sectRowOverflow = Math.max(
          0,
          ...Array.from(sect.querySelectorAll<HTMLElement>(".md-sp-sect-row"), (row) =>
            Math.max(
              row.scrollWidth - row.clientWidth,
              ...[...row.children].map((el) => Math.max(0, el.getBoundingClientRect().right - row.getBoundingClientRect().right)),
            ),
          ),
        );
        const groupHeadOverflow = Math.max(
          0,
          ...Array.from(root.querySelectorAll<HTMLElement>(".md-sp-group-head"), (head) =>
            Math.max(0, head.scrollWidth - head.clientWidth),
          ),
        );
        const fontSizes = (selector: string) => {
          const nodes = root.querySelectorAll(selector);
          if (!nodes.length) throw new Error(`字号检查未命中 ${selector}`);
          return Array.from(nodes, (el) => parseFloat(getComputedStyle(el).fontSize));
        };
        const panelTitles = fontSizes(".md-panel-head-title");
        const panelMeta = fontSizes(".md-panel-head-meta");
        const labels = [
          ".md-sp-scope",
          ".md-sp-count",
          // md-sp-sect-meta 只有拉丁与数字，按设计 11px（小尺 10px）单独断言，不进中文最小字号下限。
          ".md-sp-sect-head",
          ".md-sp-sect-name",
          ".md-sp-sect-note",
          ".md-sp-group-name",
          ".md-sp-group-count",
          ".md-sp-group-desc",
          ".md-sp-card-code",
          ".md-sp-card-class",
          ".md-sp-card-peak",
          ".md-sp-card-title-row h4",
          ".md-sp-principle",
          ".md-sp-k",
          ".md-sp-feature p",
          ".md-sp-key",
        ].flatMap(fontSizes);
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          headTrackWidth: parseFloat(cs(".md-page-head").gridTemplateColumns),
          headSideWidth: q(".md-sp-head-side").getBoundingClientRect().width,
          sectWidth: sect.getBoundingClientRect().width,
          sectDisplay: cs(".md-sp-sect-head").display,
          sectNoteDisplay: cs(".md-sp-sect-note").display,
          sectListCols: cols(".md-sp-sect-list"),
          sectRowCols: cols(".md-sp-sect-row"),
          sectNameSize: cs(".md-sp-sect-name").fontSize,
          sectMetaSize: cs(".md-sp-sect-meta").fontSize,
          sectOverflow,
          sectRowOverflow,
          groupHeadOverflow,
          groupCols: cols(".md-sp-grid"),
          groundRows: Array.from(root.querySelectorAll(".md-sp-grid"), (grid) =>
            Array.from(grid.querySelectorAll(".md-sp-ground"), (line) => line.getBoundingClientRect().top),
          ),
          traceHeights: Array.from(root.querySelectorAll(".md-sp-trace-svg"), (svg) =>
            Math.round(svg.getBoundingClientRect().height),
          ),
          cardTitleSize: cs(".md-sp-card-title-row h4").fontSize,
          footPadding: cs(".md-sp-paths-foot").paddingLeft,
          overhang: Math.max(...cardClipping.map((x) => x.overhang)),
          cardScroll: Math.max(...cardClipping.map((x) => x.scroll)),
          panelTitles,
          panelMeta,
          minLabel: Math.min(...labels),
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
      expect(layout.sectWidth, `${tag} 分层仪铺满右栏`).toBeCloseTo(layout.headSideWidth, 0);
      expect(layout.sectDisplay, tag).toBe(width < 720 ? "none" : "flex");
      expect(layout.sectNoteDisplay, tag).toBe(width < 720 ? "none" : "block");
      expect(layout.sectListCols, tag).toBe(width < 720 ? 3 : 1);
      expect(layout.sectRowCols, tag).toBe(width < 720 ? 2 : 3);
      expect(layout.sectNameSize, tag).toBe(width < 720 ? "13px" : "14px");
      expect(layout.sectMetaSize, tag).toBe(width < 720 ? "10px" : "11px");
      expect(layout.sectOverflow, `${tag} 分层仪溢出`).toBeLessThanOrEqual(1);
      expect(layout.sectRowOverflow, `${tag} 分层仪行溢出`).toBeLessThanOrEqual(1);
      expect(layout.groupHeadOverflow, `${tag} 组头溢出`).toBeLessThanOrEqual(1);
      expect(layout.groupCols, tag).toBe(width >= 720 ? 2 : 1);
      if (width >= 720) {
        expect(layout.groundRows, tag).toHaveLength(GROUPS.length);
        layout.groundRows.forEach((row, i) => {
          const label = `${tag} ${GROUPS[i].key} 组地面线`;
          expect(row, label).toHaveLength(2);
          expect(Math.abs(row[0] - row[1]), label).toBeLessThanOrEqual(1);
        });
      }
      const traceHeight = width < 480 ? 84 : width < 720 ? 96 : 112;
      expect(layout.traceHeights, tag).toEqual(Array(CARDS.length).fill(traceHeight));
      expect(layout.cardTitleSize, tag).toBe(width < 480 ? "17px" : width < 720 ? "18px" : "19px");
      expect(layout.footPadding, tag).toBe(width < 720 ? "13px" : "16px");
      expect(layout.overhang, `${tag} 卡片内容超出卡片`).toBeLessThanOrEqual(1);
      expect(layout.cardScroll, `${tag} 卡片标签文字溢出`).toBeLessThanOrEqual(1);
      expect(layout.panelTitles, `${tag} 面板标题`).toHaveLength(1);
      expect(layout.panelMeta, `${tag} 面板计数`).toHaveLength(1);
      if (locale === "zh") {
        expect(Math.min(...layout.panelTitles), `${tag} 面板标题字号`).toBeGreaterThanOrEqual(12);
        expect(Math.min(...layout.panelMeta), `${tag} 面板计数字号`).toBeGreaterThanOrEqual(12);
        expect(layout.minLabel, `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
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
  test(`现代风特殊传播方式：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openSpecialProp(page, { theme, locale });
    await revealAll(page);
    const paths = page.locator(".md-sp-paths");
    await expect(paths).toHaveCSS("border-top-width", "2px");
    await expect(paths).toHaveCSS("border-top-color", await tokenColor(page, "--md-border-strong"));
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

test("像素风特殊传播方式：保留旧版三列表格与词典挂载", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/special-prop");
  await expect(page.getByRole("heading", { level: 1, name: "特殊传播方式" })).toBeVisible();
  await expect(page.locator(".md-sp-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  for (const text of [
    "方式",
    "原理",
    "特点",
    "EME 月面反射",
    "利用月球反射电波，实现地球任意两地通联",
    "路径损耗极大（约 250dB+），需高增益天线阵列与大功率。",
    "卫星转发",
    "见「业余卫星」专题。",
  ]) {
    expect(mainText).toContain(text);
  }

  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText("EME rebote lunar");
  await expect(page.locator(".md-sp-page")).toHaveCount(0);
});
