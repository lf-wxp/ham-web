import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";

/**
 * 现代风业余电视（`/atv`，S9 图像台 VIDEO BENCH）。
 *
 * 覆盖：页头派生计数 / 三形态索引 / 测试卡监视器 / 三种形态 3 张 16:9 屏卡与
 * 装饰示意 / 带宽·码率与频段两把尺 / 开台清单 4 条 / 形态卡悬停 /
 * 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；像素风保留旧两张清单卡，只做冒烟。
 */

const FORMS = [
  {
    kind: "motion",
    no: "01",
    term: "ATV",
    tag: "运动",
    desc: "Amateur Television，业余电视，快速扫描传送运动图像。",
  },
  {
    kind: "still",
    no: "02",
    term: "SSTV",
    tag: "静止",
    desc: "Slow-Scan Television，慢扫描静止图像（话音带宽内）。",
  },
  {
    kind: "digital",
    no: "03",
    term: "DATV",
    tag: "数字式",
    desc: "Digital Amateur Television，基于 DVB-S / DVB-T 的数字电视。",
  },
] as const;

const TIPS = [
  {
    tag: "合规",
    text: "ATV 带宽大，需确认操作证允许的频段与发射类别。",
  },
  {
    tag: "设备",
    text: "DATV 常用软件（如 DATV Express）配合 SDR 或专用调制器。",
  },
  {
    tag: "信号",
    text: "电视信号对失真与干扰敏感，注意功放线性与馈线质量。",
  },
  {
    tag: "接收",
    text: "国际空间站不定期开展 SSTV 活动，是入门图像接收的好机会。",
  },
] as const;

const COPY = {
  zh: {
    title: "业余电视",
    suffix: "ATV / DATV",
    count: "3 形态 · 2 维度 · 4 条要点",
    subtitle: "ATV 业余电视 · DATV 数字业余电视",
    scope:
      "只做 ATV / SSTV / DATV 三种电视形态的概念速查：术语、带宽与频段、4 条操作要点；不展开设备搭建、软件配置或通联流程。",
    monitorLabel: "监视器 / MONITOR",
    monitorTag: "TEST CARD",
    formsTitle: "三种形态 / THREE FORMS",
    formsMeta: "3 形态 · 术语与说明逐字照录",
    bwTitle: "带宽 / 码率",
    bwMeta: "定性占宽 · 不给实测值",
    bandTitle: "频段 / BAND",
    bandMeta: "UHF → 微波",
    checkTitle: "开台清单 / PRE-FLIGHT",
    checkMeta: "4 条 · 原文顺序",
    sourceLabel: "原文 / SOURCE",
  },
  en: {
    title: "Amateur TV",
    suffix: "ATV / DATV",
    count: "3 forms · 2 dimensions · 4 tips",
    subtitle: "ATV amateur television · DATV digital ATV",
    scope:
      "Quick reference for the three TV forms ATV / SSTV / DATV only: terms, bandwidth and bands, and 4 operating tips; no equipment setup, software configuration or QSO procedures.",
    monitorLabel: "MONITOR",
    monitorTag: "TEST CARD",
    formsTitle: "THREE FORMS",
    formsMeta: "3 forms · terms and descriptions quoted verbatim",
    bwTitle: "BANDWIDTH / BIT RATE",
    bwMeta: "qualitative width · no measured values",
    bandTitle: "BAND",
    bandMeta: "UHF → microwave",
    checkTitle: "PRE-FLIGHT",
    checkMeta: "4 items · source order",
    sourceLabel: "SOURCE",
  },
  es: {
    title: "TV amateur",
    suffix: "ATV / DATV",
    count: "3 formas · 2 dimensiones · 4 consejos",
    subtitle: "ATV televisión amateur · DATV ATV digital",
    scope:
      "Solo consulta rápida de las tres formas de TV ATV / SSTV / DATV: términos, ancho de banda y bandas, y 4 consejos operativos; sin montaje de equipos, configuración de software ni procedimientos de QSO.",
    monitorLabel: "MONITOR",
    monitorTag: "TARJETA DE PRUEBA",
    formsTitle: "TRES FORMAS / THREE FORMS",
    formsMeta: "3 formas · términos y descripciones citados literalmente",
    bwTitle: "ANCHO DE BANDA / TASA DE BITS",
    bwMeta: "ancho cualitativo · sin valores medidos",
    bandTitle: "BANDA / BAND",
    bandMeta: "UHF → microondas",
    checkTitle: "LISTA PREVIA / PRE-FLIGHT",
    checkMeta: "4 entradas · orden original",
    sourceLabel: "FUENTE / SOURCE",
  },
} as const;

async function openAtv(
  page: Page,
  opts: { locale?: "zh" | "en" | "es"; theme?: "dark" | "light" } = {},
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
  await page.goto("/atv");
  await page.waitForSelector(".md-atv-page");
  await waitSettled(page);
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

test("现代风业余电视：页头、三形态索引与测试卡由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAtv(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  const title = page.getByRole("heading", { level: 1, name: "业余电视" });
  await expect(title).toBeVisible();
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("MODES / ATV");
  await expect(page.locator(".md-atv-title-en")).toHaveText("ATV / DATV");
  await expect(page.locator(".md-atv-count")).toHaveText("3 形态 · 2 维度 · 4 条要点");
  await expect(page.locator(".md-lede")).toHaveText("ATV 业余电视 · DATV 数字业余电视");
  await expect(page.locator(".md-atv-scope")).toHaveText(COPY.zh.scope);
  await expect(page.locator(".md-atv-scope")).not.toContainText("页尾");
  await expect(page.locator(".md-atv-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · READ",
  ]);

  // 三形态索引：整块 aria-hidden，只做总览。
  const index = page.locator(".md-atv-index");
  await expect(index).toHaveAttribute("aria-hidden", "true");
  await expect(index.locator(".md-atv-index-item")).toHaveCount(3);
  await expect(index.locator(".md-atv-index-no")).toHaveText(["01", "02", "03"]);
  await expect(index.locator(".md-atv-index-name")).toHaveText(["ATV", "SSTV", "DATV"]);
  await expect(index.locator(".md-atv-index-tag")).toHaveText(["运动", "静止", "数字式"]);
  const kinds = await index
    .locator(".md-atv-index-item")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")));
  expect(kinds).toEqual(["motion", "still", "digital"]);

  // 页头监视器：整块装饰，读屏跳过，不表示在线状态。
  const monitor = page.locator(".md-atv-monitor");
  await expect(monitor).toBeVisible();
  await expect(monitor).toHaveAttribute("aria-hidden", "true");
  expect(Math.round((await monitor.boundingBox())!.width)).toBe(280);
  await expect(monitor.locator(".md-atv-monitor-head span")).toHaveText([
    "监视器 / MONITOR",
    "TEST CARD",
  ]);
  const testCard = monitor.locator(".md-atv-testcard");
  await expect(testCard).toHaveAttribute("viewBox", "0 0 240 150");
  await expect(monitor.locator(".md-atv-screen")).toBeVisible();

  // 设计板专用面板不进产品页；页面没有新增可聚焦控件。
  const pageText = await page.locator(".md-atv-page").innerText();
  for (const forbidden of ["版式状态 / LAYOUT", "数据契约 / DATA CONTRACT", "族级参考", "页尾 / AFTER"]) {
    expect(pageText).not.toContain(forbidden);
  }
  await expect(page.locator(".md-atv-page").locator("a, button, input, select, textarea")).toHaveCount(0);
});

test("现代风业余电视：三种形态一卡一屏，带宽与频段两把尺由原文派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAtv(page);

  const forms = page.locator(".md-atv-forms");
  const formsTitle = forms.locator(".md-panel-head-title");
  await expect(formsTitle).toHaveText("三种形态 / THREE FORMS");
  await expect(formsTitle).toHaveJSProperty("tagName", "H2");
  expect(await formsTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(forms.locator(".md-panel-head-meta")).toHaveText(
    "3 形态 · 术语与说明逐字照录",
  );
  await expect(forms.locator(".md-atv-forms-grid")).toBeVisible();
  const cards = forms.locator(".md-atv-form");
  await expect(cards).toHaveCount(3);
  for (const [i, form] of FORMS.entries()) {
    const card = cards.nth(i);
    await expect(card).toHaveAttribute("data-kind", form.kind);
    await expect(card.locator(".md-atv-glyph")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-atv-glyph")).toHaveAttribute("viewBox", "0 0 160 90");
    await expect(card.locator(".md-atv-form-no")).toHaveText(form.no);
    await expect(card.locator(".md-atv-form-no")).toHaveAttribute("aria-hidden", "true");
    await expect(card.locator(".md-atv-form-term")).toHaveJSProperty("tagName", "H3");
    await expect(card.locator(".md-atv-form-term")).toHaveText(form.term);
    await expect(card.locator(".md-atv-form-tag")).toHaveText(form.tag);
    await expect(card.locator(".md-atv-form-desc")).toHaveText(form.desc);
  }
  // DATV 屏：9×5 压缩块阵，左 6 列点亮。
  await expect(cards.nth(2).locator(".md-atv-glyph rect")).toHaveCount(45);
  const digitalFills = await cards
    .nth(2)
    .locator(".md-atv-glyph rect")
    .evaluateAll((els) => els.map((el) => el.getAttribute("fill-opacity")));
  expect(digitalFills.slice(0, 9)).toEqual(["0.18", "0.24", "0.29", "0.35", "0.40", "0.46", "0", "0", "0"]);
  await expect(forms.locator(".md-atv-panel-foot")).toHaveText(
    "三张卡的说明逐字照录原文；编号与「运动 / 静止 / 数字式」是从说明取出的呈现标签；屏内示意只表达形态，不表示分辨率、帧率或调制参数。",
  );

  const accent = await tokenColor(page, "--md-accent");
  const fg = await tokenColor(page, "--md-fg");
  const blue = await tokenColor(page, "--md-blue");
  await expect(cards.nth(0).locator(".md-atv-glyph")).toHaveCSS("color", accent);
  await expect(cards.nth(1).locator(".md-atv-glyph")).toHaveCSS("color", fg);
  await expect(cards.nth(2).locator(".md-atv-glyph")).toHaveCSS("color", blue);

  // 带宽 / 码率尺：ATV 宽条 / SSTV 窄条 / DATV 三步 + 原文。
  const bw = page.locator(".md-atv-bw");
  const bwTitle = bw.locator(".md-panel-head-title");
  await expect(bwTitle).toHaveText("带宽 / 码率");
  await expect(bwTitle).toHaveJSProperty("tagName", "H2");
  await expect(bw.locator(".md-panel-head-meta")).toHaveText("定性占宽 · 不给实测值");
  const bwRows = bw.locator(".md-atv-bw-row");
  await expect(bwRows).toHaveCount(3);
  await expect(bw.locator(".md-atv-bw-id")).toHaveText(["ATV", "SSTV", "DATV"]);
  await expect(bw.locator(".md-atv-bw-value")).toHaveText([
    "数 MHz 宽带",
    "话音带宽内",
    "压缩编码 · 降码率",
  ]);
  await expect(bwRows.nth(0)).toHaveAttribute("data-kind", "width");
  await expect(bwRows.nth(1)).toHaveAttribute("data-kind", "width");
  await expect(bwRows.nth(2)).toHaveAttribute("data-kind", "code");
  await expect(bw.locator(".md-atv-bw-bar")).toHaveCount(2);
  await expect(bw.locator(".md-atv-bw-bar").nth(0)).toHaveAttribute("data-size", "wide");
  await expect(bw.locator(".md-atv-bw-bar").nth(1)).toHaveAttribute("data-size", "narrow");
  await expect(bw.locator(".md-atv-bw-step")).toHaveCount(3);
  await expect(bw.locator(".md-atv-bw-track").first()).toHaveAttribute("aria-hidden", "true");
  await expect(bw.locator(".md-atv-dim-source .md-atv-dim-label")).toHaveText("原文 / SOURCE");
  await expect(bw.locator(".md-atv-dim-source")).toContainText(
    "ATV 占用数 MHz 宽带，DATV 用压缩编码大幅降低码率。",
  );
  await expect(bw.locator(".md-atv-panel-foot")).toHaveText(
    "占宽条只表达「宽带 / 话音带宽」的定性差别，条长是版面比例，不是实测带宽；第三行的三步只表示压缩编码在降码率，不表示带宽读数。",
  );

  // 频段尺：四站梯 + 原文。
  const band = page.locator(".md-atv-band");
  const bandTitle = band.locator(".md-panel-head-title");
  await expect(bandTitle).toHaveText("频段 / BAND");
  await expect(bandTitle).toHaveJSProperty("tagName", "H2");
  await expect(band.locator(".md-panel-head-meta")).toHaveText("UHF → 微波");
  const ladder = band.locator(".md-atv-band-ladder");
  await expect(ladder).toHaveAttribute("aria-hidden", "true");
  await expect(ladder.locator(".md-atv-band-stop")).toHaveCount(4);
  const bandKinds = await ladder
    .locator(".md-atv-band-stop")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-kind")));
  expect(bandKinds).toEqual(["start", "mark", "mark", "open"]);
  await expect(ladder.locator(".md-atv-band-label")).toHaveText(["UHF", "430", "1200", "微波"]);
  await expect(ladder.locator(".md-atv-band-unit")).toHaveText(["MHz", "MHz"]);
  await expect(ladder.locator(".md-atv-band-note")).toHaveText(["常用", "示例", "示例", "及以上"]);
  await expect(band.locator(".md-atv-dim-source")).toContainText(
    "常用 UHF（如 430 / 1200MHz）及以上微波频段。",
  );
  await expect(band.locator(".md-atv-panel-foot")).toHaveText(
    "频率梯只把说明里的 UHF / 430 / 1200MHz / 微波及以上按顺序排开；430 / 1200 是原文给出的示例频点，不是全站频率表。",
  );

  // 几何：三卡等宽 + 两把尺 1.4:1 + 占宽条比例。
  const geometry = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const qa = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[];
    const cardRects = qa(".md-atv-form").map((card) => rect(card));
    const dimsCols = getComputedStyle(q(".md-atv-dims")).gridTemplateColumns.split(" ").map(parseFloat);
    const wideTrack = rect(q('.md-atv-bw-bar[data-size="wide"]').parentElement!);
    const wideBar = rect(q('.md-atv-bw-bar[data-size="wide"]'));
    const narrowTrack = rect(q('.md-atv-bw-bar[data-size="narrow"]').parentElement!);
    const narrowBar = rect(q('.md-atv-bw-bar[data-size="narrow"]'));
    const steps = qa(".md-atv-bw-step").map((step) => Math.round(rect(step).height));
    const checkNo = rect(q(".md-atv-check-no"));
    const checkTag = rect(q(".md-atv-check-tag"));
    const checkText = rect(q(".md-atv-check-text"));
    return {
      cardTop: cardRects.map((r) => Math.round(r.top)),
      cardWidths: cardRects.map((r) => Math.round(r.width)),
      cardHeights: cardRects.map((r) => Math.round(r.height)),
      dimsCols,
      wideRatio: wideBar.width / wideTrack.width,
      narrowRatio: narrowBar.width / narrowTrack.width,
      steps,
      formDisplay: getComputedStyle(q(".md-atv-form")).display,
      noWidth: checkNo.width,
      tagColumn: checkText.left - checkTag.left,
      headGap: parseFloat(getComputedStyle(q(".md-page-head")).columnGap),
    };
  });
  expect(geometry.headGap, "页头列距取共享 --md-page-head-gap = 20px").toBe(20);
  expect(geometry.cardTop[0]).toBe(geometry.cardTop[1]);
  expect(geometry.cardTop[1]).toBe(geometry.cardTop[2]);
  expect(geometry.cardWidths[0]).toBe(geometry.cardWidths[1]);
  expect(geometry.cardWidths[1]).toBe(geometry.cardWidths[2]);
  expect(geometry.cardHeights[0]).toBe(geometry.cardHeights[1]);
  expect(geometry.cardHeights[1]).toBe(geometry.cardHeights[2]);
  expect(geometry.dimsCols).toHaveLength(2);
  expect(geometry.dimsCols[0] / geometry.dimsCols[1]).toBeGreaterThan(1.35);
  expect(geometry.dimsCols[0] / geometry.dimsCols[1]).toBeLessThan(1.45);
  expect(geometry.wideRatio).toBeGreaterThan(0.84);
  expect(geometry.wideRatio).toBeLessThan(0.88);
  expect(geometry.narrowRatio).toBeGreaterThan(0.16);
  expect(geometry.narrowRatio).toBeLessThan(0.2);
  expect(geometry.steps).toEqual([12, 8, 5]);
  expect(geometry.formDisplay).toBe("flex");
  expect(geometry.noWidth).toBe(40);
  expect(geometry.tagColumn, "中文短标签保留 64px 列宽和 14px 列距").toBe(64 + 14);
});

test("现代风业余电视：开台清单逐字照录 4 条要点", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openAtv(page);

  const panel = page.locator(".md-atv-checklist-panel");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText("开台清单 / PRE-FLIGHT");
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText("4 条 · 原文顺序");
  const rows = panel.locator(".md-atv-check");
  await expect(rows).toHaveCount(4);
  for (const [i, tip] of TIPS.entries()) {
    const row = rows.nth(i);
    await expect(row.locator(".md-atv-check-no")).toHaveText(`0${i + 1}`);
    await expect(row.locator(".md-atv-check-no")).toHaveAttribute("aria-hidden", "true");
    await expect(row.locator(".md-atv-check-tag")).toHaveText(tip.tag);
    await expect(row.locator(".md-atv-check-text")).toHaveText(tip.text);
  }
  await expect(panel.locator(".md-atv-panel-foot")).toHaveText(
    "标签是呈现分组（合规 / 设备 / 信号 / 接收），不是可点筛选；清单不是待办，不保存勾选状态。",
  );
  await expect(panel.locator("input, [role='checkbox']")).toHaveCount(0);
});

for (const theme of ["dark", "light"] as const) {
  test(`现代风业余电视：形态卡悬停只换底色（${theme}），不改布局与指针`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openAtv(page, { theme });
    const card = page.locator(".md-atv-form").first();
    await expect(card).toHaveCSS("transition-property", "background-color");
    const before = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
    const expected = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.backgroundColor =
        "color-mix(in srgb, var(--md-accent) 3%, var(--md-surface-2))";
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    expect(expected, `${theme} 悬停为卡面底色叠 3% 行动色`).not.toBe(before);
    const height = await card.evaluate((el) => getComputedStyle(el).height);
    await card.hover();
    await expect(card).toHaveCSS("background-color", expected);
    expect(await card.evaluate((el) => getComputedStyle(el).height)).toBe(height);
    expect(await card.evaluate((el) => getComputedStyle(el).cursor)).not.toBe("pointer");
  });
}

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风业余电视：${locale} 派生计数、译文边界与各档版式`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openAtv(page, { locale });
    const copy = COPY[locale];
    await expect(page.getByRole("heading", { level: 1, name: copy.title })).toBeVisible();
    await expect(page.locator(".md-atv-title-en")).toHaveText(copy.suffix);
    await expect(page.locator(".md-atv-count")).toHaveText(copy.count);
    await expect(page.locator(".md-lede")).toHaveText(copy.subtitle);
    await expect(page.locator(".md-atv-scope")).toHaveText(copy.scope);
    await expect(page.locator(".md-atv-monitor-head span")).toHaveText([
      copy.monitorLabel,
      copy.monitorTag,
    ]);
    await expect(page.locator(".md-atv-forms .md-panel-head-title")).toHaveText(copy.formsTitle);
    await expect(page.locator(".md-atv-forms .md-panel-head-meta")).toHaveText(copy.formsMeta);
    await expect(page.locator(".md-atv-bw .md-panel-head-title")).toHaveText(copy.bwTitle);
    await expect(page.locator(".md-atv-bw .md-panel-head-meta")).toHaveText(copy.bwMeta);
    await expect(page.locator(".md-atv-band .md-panel-head-title")).toHaveText(copy.bandTitle);
    await expect(page.locator(".md-atv-band .md-panel-head-meta")).toHaveText(copy.bandMeta);
    await expect(page.locator(".md-atv-checklist-panel .md-panel-head-title")).toHaveText(
      copy.checkTitle,
    );
    await expect(page.locator(".md-atv-checklist-panel .md-panel-head-meta")).toHaveText(
      copy.checkMeta,
    );
    await expect(page.locator(".md-atv-dim-label")).toHaveText([copy.sourceLabel, copy.sourceLabel]);
    await expect(page.locator(".md-atv-scope")).not.toContainText("{}");
    const tags = page.locator(".md-atv-check-tag");
    await expect(tags).toHaveCount(TIPS.length);
    const labels = await tags.allTextContents();
    expect(labels.every((label) => label.trim().length > 0)).toBe(true);
    expect(await page.locator(".md-atv-checklist-panel .md-atv-panel-foot").innerText()).toContain(
      labels.join(" / "),
    );

    if (locale === "zh") {
      await expect(page.locator(".md-atv-form-term")).toHaveText(FORMS.map((f) => f.term));
      await expect(page.locator(".md-atv-form-tag")).toHaveText(FORMS.map((f) => f.tag));
      await expect(page.locator(".md-atv-check-tag")).toHaveText(TIPS.map((t) => t.tag));
    } else {
      // 中文原文经知识库词典翻译；外语界面不应残留中文正文。
      await expect
        .poll(
          () =>
            page
              .locator(".md-atv-form-desc")
              .first()
              .evaluate((el) => el.textContent || ""),
          { message: `${locale} 形态说明译文` },
        )
        .not.toMatch(/\p{Script=Han}/u);
      for (const text of await page.locator(".md-atv-page").allInnerTexts()) {
        expect(text, `${locale} 页面不应残留中文`).not.toMatch(/\p{Script=Han}/u);
      }
    }

    await page.evaluate(() => document.fonts.ready);
    await settleFrames(page);
    for (const width of [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 320] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const metaInfo = (panel: string) => {
          const title = q(`${panel} .md-panel-head-title`).getBoundingClientRect();
          const meta = q(`${panel} .md-panel-head-meta`);
          const rect = meta.getBoundingClientRect();
          const wrapped = rect.top >= title.bottom;
          return {
            panel,
            visible: getComputedStyle(meta).position === "static" && rect.width > 0,
            wrapped,
            gap: Math.round(rect.left - (wrapped ? title.left : title.right)),
          };
        };
        // 整页没有滚动条时，固定列仍可能压住相邻正文，flex 也可能把三步图压成细线。
        const checks = Array.from(document.querySelectorAll(".md-atv-check"), (row) => {
          const tag = row.querySelector(".md-atv-check-tag")!;
          const label = tag.getBoundingClientRect();
          const text = row.querySelector(".md-atv-check-text")!.getBoundingClientRect();
          return {
            textLeft: text.left,
            wraps: tag.clientHeight > parseFloat(getComputedStyle(tag).lineHeight),
            sameLine: text.top < label.bottom,
            gap: innerWidth >= 720 ? text.left - label.right : text.top - label.bottom,
          };
        });
        const steps = Array.from(document.querySelectorAll(".md-atv-bw-step"), (step) =>
          step.getBoundingClientRect(),
        );
        const value = q('.md-atv-bw-row[data-kind="code"] .md-atv-bw-value').getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - innerWidth,
          checks,
          subgrid: CSS.supports("grid-template-columns", "subgrid"),
          stepWidths: steps.map((step) => step.width),
          stepGap: value.left - steps[2].right,
          titleSize: cs(".md-article-title").fontSize,
          headCols: cs(".md-page-head").gridTemplateColumns.split(" ").length,
          actionsRow: cs(".md-page-head-actions").gridRowStart,
          tagGap: Math.round(
            q(".md-atv-head-tags").getBoundingClientRect().top -
              q(".md-atv-index").getBoundingClientRect().bottom,
          ),
          monitorDisplay: cs(".md-atv-monitor").display,
          formsCols: cs(".md-atv-forms-grid").gridTemplateColumns.split(" ").length,
          formDisplay: cs(".md-atv-form").display,
          formCols: cs(".md-atv-form").gridTemplateColumns,
          frameBorderRight: cs(".md-atv-frame").borderRightWidth,
          frameBorderBottom: cs(".md-atv-frame").borderBottomWidth,
          dimsCols: cs(".md-atv-dims").gridTemplateColumns.split(" ").length,
          ladderDir: cs(".md-atv-band-ladder").flexDirection,
          stopDir: cs(".md-atv-band-stop").flexDirection,
          indexItems: [...document.querySelectorAll(".md-atv-index-item")].map(
            (el) => el.getBoundingClientRect().top,
          ),
          heads: [
            metaInfo(".md-atv-forms"),
            metaInfo(".md-atv-bw"),
            metaInfo(".md-atv-band"),
            metaInfo(".md-atv-checklist-panel"),
          ],
          labelSizes: Array.from(
            document.querySelectorAll(
              ".md-atv-scope, .md-atv-index-tag, .md-atv-form-tag, .md-atv-panel-foot, .md-atv-bw-value, .md-atv-dim-source, .md-atv-dim-label, .md-atv-band-label, .md-atv-band-note, .md-atv-check-tag, .md-atv-check-text, .md-atv-monitor-head span",
            ),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      expect(layout.checks, tag).toHaveLength(TIPS.length);
      for (const [i, row] of layout.checks.entries()) {
        const id = `${tag} 清单第 ${i + 1} 行`;
        if (layout.subgrid) expect.soft(row.wraps, `${id} 长标签完整展示`).toBe(false);
        expect.soft(row.sameLine, id).toBe(width >= 720);
        expect.soft(row.gap, `${id} 标签与正文间距`).toBeGreaterThanOrEqual(width >= 720 ? 14 : 4);
        expect.soft(row.textLeft, `${id} 正文左端对齐`).toBe(layout.checks[0].textLeft);
      }
      expect.soft(layout.stepWidths, `${tag} DATV 三步图宽度`).toEqual([9, 9, 9]);
      expect.soft(layout.stepGap, `${tag} DATV 末步与说明间距`).toBeGreaterThanOrEqual(10);
      expect(layout.titleSize, tag).toBe(width < 480 ? "24px" : width < 720 ? "26px" : "30px");
      for (const head of layout.heads) {
        expect(head.visible, `${tag} ${head.panel} 口径可见`).toBe(true);
        if (width < 720) {
          expect.soft(head.gap, `${tag} ${head.panel} 同行相隔 10px，换行左对齐`).toBe(
            head.wrapped ? 0 : 10,
          );
        }
      }
      if (locale === "zh") {
        expect(layout.labelSizes.length, `${tag} 中文标签已渲染`).toBeGreaterThan(0);
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      if (width >= 1024) {
        expect(layout.headCols, tag).toBe(2);
        expect(layout.monitorDisplay, tag).not.toBe("none");
        expect(layout.formsCols, tag).toBe(3);
        expect(layout.dimsCols, tag).toBe(2);
        expect(layout.formDisplay, tag).toBe("flex");
        expect(layout.ladderDir, tag).toBe("row");
        expect(layout.stopDir, tag).toBe("column");
      } else if (width >= 720) {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect.soft(layout.tagGap, `${tag} 索引与标签行间距`).toBe(10);
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.formsCols, tag).toBe(1);
        expect(layout.formDisplay, tag).toBe("grid");
        expect(layout.formCols.split(" ")[0], tag).toBe("200px");
        expect(layout.frameBorderRight, tag).toBe("1px");
        expect(layout.frameBorderBottom, tag).toBe("0px");
        expect(layout.dimsCols, tag).toBe(1);
        expect(layout.ladderDir, tag).toBe("row");
        expect(layout.stopDir, tag).toBe("column");
      } else {
        expect(layout.headCols, tag).toBe(1);
        expect(layout.actionsRow, tag).toBe("6");
        expect.soft(layout.tagGap, `${tag} 索引与标签行间距`).toBe(8);
        expect(layout.monitorDisplay, tag).toBe("none");
        expect(layout.formsCols, tag).toBe(1);
        expect(layout.formDisplay, tag).toBe("flex");
        expect(layout.frameBorderRight, tag).toBe("0px");
        expect(layout.frameBorderBottom, tag).toBe("1px");
        expect(layout.dimsCols, tag).toBe(1);
        expect(layout.ladderDir, tag).toBe("column");
        expect(layout.stopDir, tag).toBe("row");
      }
    }

    await page.setViewportSize({ width: 1440, height: 1000 });
    await settleFrames(page);
    const pageText = await page.locator(".md-atv-page").innerText();
    expect(pageText).not.toContain("{}");
    expect(pageText).not.toContain("undefined");
  });
}

for (const [theme, width, locale] of [
  ["dark", 1440, "zh"],
  ["light", 1440, "zh"],
  ["dark", 390, "zh"],
  ["light", 390, "zh"],
  ["light", 390, "es"],
] as const) {
  test(`现代风业余电视：${theme} ${width}px ${locale} 无 axe 违规`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await openAtv(page, { theme, locale });
    await page.evaluate(() => document.fonts.ready);
    // 一次跳到底可能越过整块面板，axe 会漏掉仍透明的正文。
    for (const selector of [
      ".md-atv-forms",
      ".md-atv-bw",
      ".md-atv-band",
      ".md-atv-checklist-panel",
    ]) {
      const panel = page.locator(selector);
      await expect(panel).toBeVisible();
      await panel.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(panel).toBeInViewport();
      await settleReveal(page);
      await expect(panel).toHaveCSS("opacity", "1");
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await settleReveal(page);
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

test("像素风业余电视：保留旧概念与要点两张清单卡", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/atv");
  await expect(page.getByRole("heading", { name: "业余电视 ATV / DATV" })).toBeVisible();
  await expect(page.locator(".md-atv-page")).toHaveCount(0);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("概念与类型");
  expect(mainText).toContain("操作要点");
  expect(mainText).toContain("Amateur Television，业余电视，快速扫描传送运动图像。");
  expect(mainText).toContain("电视信号对失真与干扰敏感，注意功放线性与馈线质量。");

  // 像素风只靠 KnowledgePage 挂载正文词典，直接重载也要能拿到外语译文。
  await page.evaluate(() => localStorage.setItem("locale", "es"));
  await page.reload();
  await expect(page.locator("main")).toContainText(
    "Amateur Television: transmisión de imágenes en movimiento por barrido rápido.",
  );
  await expect(page.locator(".md-atv-page")).toHaveCount(0);
});
