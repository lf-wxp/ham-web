import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { AXE_DISABLED_RULES, expect, settleFrames, settleReveal, test, waitSettled } from "./fixtures";
import { expectScrollRegion } from "./scroll_region";

// 最后一列依次是 A / B / C 权限；3 GHz 以上虽在第二组，A 类仍不可用。
const BANDS = [
  ["160m / 80m / 40m / 20m 等短波", "B、C 类（30MHz 以下）", "011"],
  ["10m（28–29.7MHz）", "B、C 类（仍属短波，低于 30MHz）", "011"],
  ["6m 及以上（50MHz 以上）", "A、B、C 类", "111"],
  ["2m / 70cm", "A、B、C 类", "111"],
  ["23cm / 13cm 等 3GHz 以下微波", "A、B、C 类", "111"],
  ["3GHz 以上微波（5cm、3cm 等）", "B、C 类", "011"],
] as const;

const COPY = {
  zh: {
    count: "3 类别 · 6 波段组 · 5 要点",
    scope: "只做操作证权限速查：功率为发射机射频输出（PEP）上限；操作证与电台执照是两回事，设台另需执照。法规原文见 法规原文库，设台清单见 执照申办。",
    bandCol: "波段 / BAND",
    sourceCol: "权限原文 / SOURCE",
    classes: ["A 类", "B 类", "C 类"],
    states: ["不可用", "可用"],
    labels: ["30MHz 以下", "30MHz 以上"],
    hf: ["不可用", /^≤\s*15\s*W（不大于\s*15\s*W）$/, /^≤\s*1000\s*W$/],
    rawPower: /30MHz 以下 ≤\s*15\s*W（不大于\s*15\s*W）；30MHz 以上 ≤\s*25\s*W/,
    permission: BANDS[0][1],
    source: "《业余无线电台管理办法》第三十条及附件（A/B/C 类操作技术能力对应频段与功率）",
    usage: "手台、车台、中继通联",
  },
  en: {
    count: "3 classes · 6 band groups · 5 notes",
    scope: "This page only covers certificate privileges: power is the transmitter RF output (PEP) limit; an operator certificate and a station licence are two different things, and setting up a station additionally requires a licence. See also: Legal texts · Licensing.",
    bandCol: "BAND",
    sourceCol: "SOURCE",
    classes: ["Class A", "Class B", "Class C"],
    states: [" unavailable", " available"],
    labels: ["below 30 MHz", "above 30 MHz"],
    hf: ["Unusable", "≤ 15 W (not more than 15 W)", "≤ 1000 W"],
    rawPower: "≤ 15 W below 30 MHz (not more than 15 W); ≤ 25 W above 30 MHz",
    permission: "Classes B and C (below 30 MHz)",
    source: "Article 30 and annexes of the Measures (bands and power per Class A/B/C operator capability)",
    usage: "Handhelds, mobiles and repeater contacts",
  },
  es: {
    count: "3 clases · 6 grupos de bandas · 5 notas",
    scope: "Esta página solo cubre los privilegios del certificado: la potencia es el límite de salida RF del transmisor (PEP); el certificado de operador y la licencia de estación son dos cosas distintas, y montar una estación requiere además una licencia. Véase también: Textos legales · Licencias.",
    bandCol: "BANDA / BAND",
    sourceCol: "TEXTO ORIGINAL / SOURCE",
    classes: ["Clase A", "Clase B", "Clase C"],
    states: [" no disponible", " disponible"],
    labels: ["por debajo de 30 MHz", "por encima de 30 MHz"],
    hf: ["No usable", "≤ 15 W (no más de 15 W)", "≤ 1000 W"],
    rawPower: "≤ 15 W por debajo de 30 MHz (no más de 15 W); ≤ 25 W por encima de 30 MHz",
    permission: "Clases B y C (por debajo de 30 MHz)",
    source: "Artículo 30 y anexos de las Medidas (bandas y potencia según la capacidad de operador de clase A/B/C)",
    usage: "Portátiles, móviles y contactos por repetidor",
  },
};
type Locale = keyof typeof COPY;
const B_LABELS = '.md-lc-class[data-class="B"] .md-lc-gate-label';

async function openPage(page: Page, locale: Locale = "zh", theme: "dark" | "light" = "dark") {
  await page.addInitScript(({ locale, theme }) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", locale);
    localStorage.setItem("theme", theme);
  }, { locale, theme });
  await page.goto("/license-classes");
  await expect(page.locator(".md-lc-count")).toHaveText(COPY[locale].count);
  await waitSettled(page);
}

// 功率闸门跟随界面包，正文和溯源另等知识库词典，两个到达时刻不能合并断言。
async function expectPower(page: Page, locale: Locale) {
  const vhf = locale === "zh" ? /^≤\s*25\s*W$/ : "≤ 25 W";
  await expect(page.locator(B_LABELS)).toHaveText(COPY[locale].labels);
  await expect(page.locator('[data-band="hf"] .md-lc-gate-value')).toHaveText(COPY[locale].hf);
  await expect(page.locator('[data-band="vhf"] .md-lc-gate-value')).toHaveText([vhf, vhf, vhf]);
}

async function expectBody(page: Page, locale: Locale) {
  const copy = COPY[locale];
  await expect(page.locator('.md-lc-class[data-class="B"] > .sr-only')).toContainText(copy.rawPower);
  await expect(page.locator(".md-lc-class-usage p").first()).toContainText(copy.usage);
  await expect(page.locator(".md-lc-band-src").first()).toHaveText(copy.permission);
  await expect(page.locator(".md-lc-page .md-provenance-source")).toHaveText(copy.source);
}

test("现代风操作证：三类阶梯、六行权限与五条要点保留原文和出处", async ({ page }) => {
  await openPage(page);
  await expect(page.getByRole("heading", { level: 1, name: "A/B/C 类操作证权限" })).toBeVisible();
  const scope = page.locator(".md-lc-scope");
  await expect(scope.getByRole("link", { name: "法规原文库" })).toHaveAttribute("href", "/radio-law");
  await expect(scope.getByRole("link", { name: "执照申办" })).toHaveAttribute("href", "/license");
  await expect(page.locator(".md-lc-page .md-panel-head-meta")).toHaveText([
    "3 类别 · 频率 / 功率 / 场景", "6 波段组 · A / B / C", "5 条",
  ]);
  await expect(page.locator(".md-lc-class")).toHaveCount(3);
  await expect(page.locator(".md-lc-class .md-lc-freq-value")).toHaveText([
    "30–3000MHz", "30MHz 以下", "30MHz 以上", "30MHz 以下", "30MHz 以上",
  ]);
  await expect(page.locator(".md-lc-class > .sr-only")).toHaveText([
    /30–3000MHz.*≤\s*25\s*W/, COPY.zh.rawPower, /≤\s*1000\s*W.*≤\s*25\s*W/,
  ]);
  await expect(page.locator(".md-lc-class-usage p")).toHaveText([
    /手台、车台、中继通联/, /增加短波（HF）/, /适合竞赛与远距离 DX/,
  ]);
  const table = page.getByRole("table", { name: "A/B/C 类波段权限速查" });
  const region = page.locator(".md-lc-band-scroll");
  expect(await expectScrollRegion(region)).toBe(false);
  // 只改变子表宽度，不改变视口，验证长译文引发的溢出也能更新 Tab 序。
  await table.evaluate((el) => el.style.setProperty("min-width", "150%"));
  expect(await expectScrollRegion(region)).toBe(true);
  await table.evaluate((el) => el.style.removeProperty("min-width"));
  expect(await expectScrollRegion(region)).toBe(false);
  await expect(table).toHaveAccessibleName("A/B/C 类波段权限速查");
  await expect(table.getByRole("rowheader")).toHaveText(BANDS.map(([band]) => band));
  await expect(table.locator(".md-lc-band-src")).toHaveText(BANDS.map(([, source]) => source));
  const rows = table.locator(".md-lc-band-row");
  await expect(rows).toHaveCount(6);
  for (const [index, [, , mask]] of BANDS.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-group", index < 2 ? "hf" : "vhf");
    const cells = row.locator(".md-lc-perms").getByRole("cell");
    await expect(cells).toHaveCount(3);
    expect(await cells.evaluateAll((els) => els.map((el) => [
      el.getAttribute("data-class"), el.getAttribute("data-on"),
    ]))).toEqual([["A", mask[0]], ["B", mask[1]], ["C", mask[2]]]);
  }
  const notes = page.locator(".md-lc-notes").getByRole("listitem");
  await expect(notes).toHaveCount(5);
  await expect(notes.locator("p")).toHaveText([
    "A 类为入门类别，通过后方可申请 B 类，依次递进。",
    "各等级可用频段与功率上限不同：A 类限 30MHz 以上且 ≤25W；B 类在 30MHz 以下 ≤15W，是各等级中最严格的功率限值（比 A 类的 25W 更低）；C 类频段与 B 类相同，30MHz 以下可到 ≤1000W。以现行《业余无线电台管理办法》为准。",
    "功率指发射机射频输出（峰包功率 PEP）上限。",
    "实际可用频率以国家无线电管理机构公布的划分表为准。",
    "操作证与电台执照是两回事，设台还需单独申领电台执照。",
  ]);
  await expect(page.locator(".md-lc-page .md-provenance-date")).toHaveText("2026-10 核对");
});

test("现代风操作证：覆盖尺不撑开标题，中文信息标签保持可读，溯源仅窄屏纵排", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPage(page);
  await page.evaluate(() => document.fonts.ready);
  await settleFrames(page);
  const pageRoot = page.locator(".md-lc-page");
  const provenance = pageRoot.locator(".md-provenance");
  await expect(provenance).toHaveCSS("display", "flex");
  const gap = await pageRoot.evaluate((root) => {
    const count = root.querySelector(".md-lc-count")!.getBoundingClientRect();
    return root.querySelector(".md-lede")!.getBoundingClientRect().top - count.bottom;
  });
  expect(gap, "副标题不能被右侧覆盖尺向下推").toBeLessThanOrEqual(10);
  expect(gap).toBeGreaterThanOrEqual(0);
  for (const selector of [".md-lc-cover-axis", ".md-lc-label", ".md-lc-gate-label", ".md-lc-note-label"]) {
    const size = await pageRoot.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size, selector).toBeGreaterThanOrEqual(12);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(provenance).toHaveCSS("display", "grid");
  await expect(provenance.locator("span")).toHaveCount(3);
  const rows = await provenance.locator("span").evaluateAll((els) =>
    els.map((el) => {
      const { left, top, bottom } = el.getBoundingClientRect();
      return { left, top, bottom };
    }));
  expect(rows.map((r) => r.left)).toEqual([rows[0].left, rows[0].left, rows[0].left]);
  expect(rows[0].bottom).toBeLessThanOrEqual(rows[1].top);
  expect(rows[1].bottom).toBeLessThanOrEqual(rows[2].top);
});

for (const locale of ["zh", "en", "es"] as const) {
  test(`现代风操作证：${locale} 各档宽度的列名、权限读屏与标签排版`, async ({ page }) => {
    await openPage(page, locale);
    await expectBody(page, locale);
    await expectPower(page, locale);
    const { classes, states } = COPY[locale];
    await expect(page.locator(".md-lc-scope")).toHaveText(COPY[locale].scope);
    await expect(page.locator(".md-lc-class-h-code")).toHaveText(["A", "B", "C"]);
    expect(
      await page.locator(".md-lc-class-h-code").first().evaluate((el) => getComputedStyle(el).fontSize),
      "类别列头字母 14px",
    ).toBe("14px");
    const columns = [COPY[locale].bandCol, ...classes, COPY[locale].sourceCol];
    await expect(page.locator(".md-lc-class h3")).toHaveText(classes);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1024, 900, 720, 719, 390, 320]) {
      await test.step(`${width}px`, async () => {
        await page.setViewportSize({ width, height: 1000 });
        await settleFrames(page);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, "整页横向溢出").toBeLessThanOrEqual(1);
        const titleSize = await page
          .locator(".md-lc-page .md-article-title")
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(titleSize, `${width}px 标题字号`).toBe(width < 480 ? 24 : width < 720 ? 26 : 30);
        // 分组说明不应冒充列头；窄屏只允许视觉收起这五列。
        const headers = page.locator(".md-lc-band").getByRole("columnheader");
        await expect(headers).toHaveText(columns);
        if (width < 720) {
          await expect(page.locator(".md-lc-band-head")).toHaveCSS("clip-path", "inset(50%)");
          const matrix = page.locator(".md-lc-band-scroll");
          expect(await expectScrollRegion(matrix)).toBe(false);
          for (const [index, name] of columns.entries()) {
            await expect(headers.nth(index)).toHaveAccessibleName(name);
          }
          const cells = page.locator(".md-lc-perms").getByRole("cell");
          await expect(cells).toHaveCount(18);
          for (const [row, [, , mask]] of BANDS.entries()) {
            for (const [col, name] of classes.entries()) {
              await expect(cells.nth(row * 3 + col)).toHaveAccessibleName(name + states[Number(mask[col])]);
            }
          }
        } else if (locale === "es") {
          const axis = page.locator(".md-lc-cover-axis span");
          await expect(axis).toHaveText(["HF · por debajo", "30 MHz", "por encima · VHF+"]);
          // 网格项可能缩进尺内而文字仍在外面，必须量实际字形占据的区域。
          const margins = await axis.evaluateAll((labels) => labels.map((el) => {
            const ruler = el.closest(".md-lc-cover")!.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(el);
            const text = range.getBoundingClientRect();
            return Math.min(text.left - ruler.left, ruler.right - text.right);
          }));
          await expect(page.locator(".md-lc-cover")).toBeVisible();
          expect(Math.min(...margins), "轴标签超出覆盖尺").toBeGreaterThanOrEqual(-1);
        }
        if (width === 320 && locale !== "zh") {
          const gates = page.locator(B_LABELS);
          const widths = await gates.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
          expect(widths).toHaveLength(2);
          expect(Math.min(...widths), "B 类功率标签不能被长括注挤窄").toBeGreaterThanOrEqual(40);
          // 允许在单词之间换行；逐词取 Range，避免整段行数正常却把某个词拆开。
          const labels = gates.or(page.locator(".md-lc-note-label"));
          await expect(labels).toHaveCount(7);
          const words = await labels.evaluateAll((els) => els.flatMap((el) => {
            const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode()!;
            const range = document.createRange();
            return Array.from(text.textContent!.matchAll(/\S+/g), (match) => {
              range.setStart(text, match.index!);
              range.setEnd(text, match.index! + match[0].length);
              return [match[0], range.getClientRects().length];
            });
          }));
          const notes = locale === "en" ? "Steps Limits PEP Bands Licence" : "Pasos Límites PEP Bandas Licencia";
          const expected = [...COPY[locale].labels, notes].join(" ").split(" ");
          expect(words, "功率与要点标签不能断词").toEqual(expected.map((word) => [word, 1]));
        }
      });
    }
  });
}

test("现代风操作证：英文词典失败时功率仍为英文，重载后正文恢复", async ({ page }) => {
  const url = "**/data/knowledge-i18n/en.json";
  await page.route(url, (route) => route.fulfill({ status: 503 }), { times: 1 });
  const failed = page.waitForResponse(url);
  await openPage(page, "en");
  expect((await failed).status()).toBe(503);
  await expectPower(page, "en");
  await expectBody(page, "zh");
  await page.reload();
  await expectBody(page, "en");
  await expectPower(page, "en");
});

test("现代风操作证：西语词典迟到时功率不混语，到达后原地补齐正文", async ({ page }) => {
  const url = "**/data/knowledge-i18n/es.json";
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route(url, (route) => gate.then(() => route.continue()));
  const requested = page.waitForRequest(url);
  try {
    await openPage(page, "es");
    await requested;
    await expectPower(page, "es");
    await expectBody(page, "zh");
  } finally {
    release();
  }
  await expectBody(page, "es");
  await expectPower(page, "es");
});

test("现代风操作证：英文 → 西语 → 中文同步更新功率、权限正文与溯源", async ({ page }) => {
  await openPage(page, "en");
  await expectBody(page, "en");
  await expectPower(page, "en");
  for (const [gear, name, locale] of [["Settings", "Español", "es"], ["Ajustes", "中文", "zh"]] as const) {
    await page.getByRole("button", { name: gear, exact: true }).first().click();
    await page.getByRole("dialog").getByRole("radio", { name, exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".md-settings-sheet")).toHaveCount(0);
    await expect(page.locator(".md-lc-count")).toHaveText(COPY[locale].count);
    await expectPower(page, locale);
    await expectBody(page, locale);
  }
});

for (const theme of ["dark", "light"] as const) {
  for (const width of [320, 1440]) {
    test(`现代风操作证：${theme} ${width}px 静置态零 axe 违规`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await openPage(page, "zh", theme);
      await page.evaluate(() => document.fonts.ready);
      await settleReveal(page);
      const html = page.locator("html");
      await expect(html).toHaveCSS("color-scheme", theme);
      expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(theme === "dark");
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
        .disableRules(AXE_DISABLED_RULES)
        .analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
    });
  }
}
