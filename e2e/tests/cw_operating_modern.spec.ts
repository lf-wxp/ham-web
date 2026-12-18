import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { AXE_DISABLED_RULES, expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风 CW 操作（`/cw-operating`，S9 通联四拍 QSO FOUR BEATS）。
 *
 * 覆盖：页头派生读数 / 标题后缀 / 范围说明双内链 / 静态标签与装饰包络 /
 * 通联四拍面板（提示行、4 个阶段 × 要点与 10 条缩语、边界脚注）/ 阶段与 `CW_TIPS`
 * 顺序对应 / 缩语行悬停 / 三语 × 多档宽度版式与不溢出 / 深浅色 axe 扫描；
 * 像素风保留旧表格版式，只做冒烟。
 */

const PHASES = [
  { id: "before", no: "01", en: "BEFORE", title: "发前检查", codes: ["QRL?"], tip: "发送前先听，确认频率空闲再呼叫。" },
  { id: "call", no: "02", en: "CALL", title: "呼叫", codes: ["CQ", "DE"], tip: "报呼号至少两遍，速度以对方能抄收为准。" },
  { id: "turn", no: "03", en: "TURN", title: "交替与报告", codes: ["K", "BK", "R", "RST"], tip: "对方发送时耐心等待，使用 K/BK 正确交接。" },
  { id: "close", no: "04", en: "CLOSE", title: "收尾", codes: ["73", "88", "SK"], tip: "结束用 73 或 SK，简洁清晰。" },
] as const;

async function openCw(page: Page) {
  await page.goto("/cw-operating");
  await page.waitForSelector(".md-cw-page");
  await waitSettled(page);
}

async function seed(page: Page, theme: "dark" | "light" = "dark") {
  await page.addInitScript((t) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", t);
  }, theme);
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

test("现代风 CW 操作：通联四拍由真实数据派生，布局与设计板一致", async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openCw(page);

  await expect(page.locator("#route-content")).toHaveAttribute("data-sig", "read");

  // 页头：眉标 / 标题 + 等宽后缀 + 派生读数 / 副标题 / 范围说明 / 静态标签与包络注。
  const title = page.getByRole("heading", { level: 1, name: "CW 操作" });
  await expect(title).toBeVisible();
  expect(
    await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    "桌面标题 30px",
  ).toBe(30);
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / CW OPERATING");
  await expect(page.locator(".md-cw-title-mod")).toHaveText("等幅波 / CW");
  await expect(page.locator(".md-cw-count")).toHaveText("10 条缩语 · 4 条要点 · 4 个阶段");
  await expect(page.locator(".md-lede")).toHaveText("常用缩语 · 操作礼仪");
  const scope = page.locator(".md-cw-scope");
  await expect(scope).toContainText("按一次通联的顺序读：发前检查 → 呼叫 → 交替与报告 → 收尾。");
  await expect(scope.locator("a")).toHaveText(["莫尔斯电码", "RST"]);
  await expect(scope.locator("a").nth(0)).toHaveAttribute("href", "/morse");
  await expect(scope.locator("a").nth(1)).toHaveAttribute("href", "/rst");
  await expect(page.locator(".md-cw-head-tags .md-badge")).toHaveText([
    "STATIC · 编译期",
    "SIG · INDEX",
  ]);
  const envelope = page.locator(".md-cw-envelope");
  await expect(envelope).toHaveAttribute("aria-hidden", "true");
  await expect(envelope.locator("i")).toHaveCount(8);
  await expect(page.locator(".md-cw-head-note")).toHaveText("键控包络 · 装饰，不对应字符");

  // 通联四拍面板：标题 H2 / 口径 / 提示行 / 脚注。
  const panel = page.locator(".md-cw-sequence");
  const panelTitle = panel.locator(".md-panel-head-title");
  await expect(panelTitle).toHaveText("通联四拍 / QSO FOUR BEATS");
  await expect(panelTitle).toHaveJSProperty("tagName", "H2");
  await expect(panel.locator(".md-panel-head-meta")).toHaveText("4 个阶段 · 10 条缩语 · 4 条要点");
  expect(await panelTitle.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  await expect(panel.locator(".md-cw-note-row")).toContainText(
    "按常见顺序排列，不是固定脚本；实际节奏以双方抄收为准。",
  );
  await expect(panel.locator(".md-cw-note-tag")).toHaveText("呈现分组 · 非数据字段");
  await expect(panel.locator(".md-cw-note-row svg")).toHaveCount(1);
  await expect(panel.locator(".md-cw-panel-foot")).toHaveText(
    "QRL? 属于 Q 简语；88 仅用于女士；SK 另有 silent key 含义。",
  );

  // 四个阶段：阶段栏 / 要点卡 / 缩语清单；顺序与 CW_TIPS 一一对应。
  const phases = page.locator(".md-cw-phase");
  await expect(phases).toHaveCount(4);
  await expect(page.locator(".md-cw-phase-title").first()).toHaveJSProperty("tagName", "H3");
  for (const [index, phase] of PHASES.entries()) {
    const row = phases.nth(index);
    await expect(row).toHaveAttribute("data-phase", phase.id);
    await expect(row).toHaveAttribute("aria-labelledby", `cw-phase-${phase.id}`);
    await expect(row.locator(".md-cw-phase-no")).toHaveText(phase.no);
    await expect(row.locator(".md-cw-phase-en")).toHaveText(phase.en, { useInnerText: true });
    const heading = row.locator(".md-cw-phase-title");
    await expect(heading).toHaveText(phase.title);
    await expect(heading).toHaveAttribute("id", `cw-phase-${phase.id}`);
    await expect(row.locator(".md-cw-phase-count")).toHaveText(`${phase.codes.length} 条缩语`);
    await expect(row.locator(".md-cw-tip-label")).toHaveText(`操作要点 ${phase.no}`);
    await expect(row.locator(".md-cw-tip p")).toHaveText(phase.tip);
    await expect(row.locator(".md-cw-items")).toHaveAttribute("data-items", String(phase.codes.length));
    await expect(row.locator(".md-cw-items")).toHaveAttribute("role", "list");
    await expect(row.locator(".md-cw-items")).toHaveAttribute("aria-label", `${phase.title}缩语`);
    await expect(row.locator(".md-cw-code")).toHaveText(phase.codes);
  }
  await expect(page.locator(".md-cw-abbr")).toHaveCount(10);
  await expect(page.locator(".md-cw-abbr").nth(2)).toHaveAttribute("data-code", "DE");
  await expect(page.locator('.md-cw-abbr[data-code="DE"] .md-cw-meaning')).toContainText(
    "BG4XYZ DE JA1ABC",
  );
  await expect(page.locator('.md-cw-abbr[data-code="QRL?"] .md-cw-meaning')).toContainText("Q 简语");
  await expect(page.locator('.md-cw-abbr[data-code="88"] .md-cw-meaning')).toContainText("对女士");
  await expect(page.locator('.md-cw-abbr[data-code="SK"] .md-cw-meaning')).toContainText("silent key");

  // 桌面三列：阶段栏 156 / 要点 216 / 缩语 1fr；要点卡宽 216 - 14 外边距。
  const desktop = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel) as HTMLElement;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const cols = cs(".md-cw-phase").gridTemplateColumns.split(" ");
    return {
      cols,
      phaseHeadW: Math.round(q(".md-cw-phase-head").getBoundingClientRect().width),
      tipW: Math.round(q(".md-cw-tip").getBoundingClientRect().width),
      codeSize: cs(".md-cw-code").fontSize,
      meaningSize: cs(".md-cw-meaning").fontSize,
      turnItems: cs('.md-cw-phase[data-phase="turn"] .md-cw-items').gridTemplateColumns.split(" ").length,
      closeLastSpan: getComputedStyle(
        q('.md-cw-phase[data-phase="close"] .md-cw-items > div:last-child'),
      ).gridColumnEnd,
    };
  });
  expect(desktop.cols.length, "桌面三列").toBe(3);
  expect(desktop.cols[0]).toBe("156px");
  expect(desktop.cols[1]).toBe("216px");
  expect(desktop.phaseHeadW).toBe(156);
  expect(desktop.tipW).toBe(202);
  expect(desktop.codeSize).toBe("20px");
  expect(desktop.meaningSize).toBe("12.5px");
  expect(desktop.turnItems, "交替与报告缩语两列").toBe(2);
  expect(desktop.closeLastSpan, "收尾 SK 占满整行").toBe("-1");

  // 缩语行悬停只换左侧竖线与 8% 洗底（不是链接）。
  const firstAbbr = page.locator(".md-cw-abbr").first();
  const accent = await tokenColor(page, "--md-accent");
  const idle = await firstAbbr.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { border: cs.borderLeftColor, bg: cs.backgroundColor };
  });
  await firstAbbr.hover();
  await expect(firstAbbr).toHaveCSS("border-left-color", accent);
  const hovered = await firstAbbr.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { border: cs.borderLeftColor, bg: cs.backgroundColor };
  });
  expect(hovered.border).toBe(accent);
  expect(hovered.bg).not.toBe(idle.bg);
  expect(hovered.bg).not.toBe("rgba(0, 0, 0, 0)");
});

// 面板会裁掉溢出部分，整页无滚动条不能证明缩语可读。还要查每列的边界和释义自身的滚动宽度。
function measurePanel(panel: Element) {
  const bounds = panel.getBoundingClientRect();
  const clipped: string[] = [];
  for (const item of panel.querySelectorAll(".md-cw-abbr")) {
    const cell = item.getBoundingClientRect();
    const meaning = item.querySelector(".md-cw-meaning")!;
    const rect = meaning.getBoundingClientRect();
    if (
      !rect.width || !rect.height ||
      rect.left < Math.max(bounds.left, cell.left) - 1 ||
      rect.right > Math.min(bounds.right, cell.right) + 1 ||
      meaning.scrollWidth > meaning.clientWidth + 1 ||
      meaning.scrollHeight > meaning.clientHeight + 1
    ) {
      clipped.push(item.getAttribute("data-code")!);
    }
  }
  return { overflow: panel.scrollWidth - panel.clientWidth, clipped };
}

test("CW 面板裁剪检测：正常换行放过，面板隐藏的越界与释义自身截断都能检出", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.setContent(`
    <section style="width: 200px; overflow: hidden">
      <article class="md-cw-abbr" data-code="DE">
        <p class="md-cw-meaning">from (separa los dos indicativos, p. ej. BG4XYZ DE JA1ABC)</p>
      </article>
    </section>`);
  const panel = page.locator("section");
  expect(await panel.evaluate(measurePanel)).toEqual({ overflow: 0, clipped: [] });
  await page.addStyleTag({ content: ".md-cw-meaning { min-width: 400px }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await panel.evaluate(measurePanel)).toEqual({ overflow: 200, clipped: ["DE"] });
  await page.addStyleTag({ content: ".md-cw-meaning { min-width: 0; white-space: nowrap; overflow: hidden }" });
  expect(await panel.evaluate(measurePanel)).toEqual({ overflow: 0, clipped: ["DE"] });
});

test("现代风 CW 操作：三语 × 多档宽度版式与不溢出", async ({ page }) => {
  await seed(page);
  const langs = [
    {
      code: "zh",
      title: "CW 操作",
      count: "10 条缩语 · 4 条要点 · 4 个阶段",
      phaseCounts: ["1 条缩语", "2 条缩语", "4 条缩语", "3 条缩语"],
      itemsLabel: "发前检查缩语",
    },
    {
      code: "en",
      title: "CW Operating",
      count: "10 abbreviations · 4 tips · 4 phases",
      phaseCounts: ["1 abbreviation", "2 abbreviations", "4 abbreviations", "3 abbreviations"],
      itemsLabel: "Before calling: abbreviations",
    },
    {
      code: "es",
      title: "Operación CW",
      count: "10 abreviaturas · 4 consejos · 4 fases",
      phaseCounts: ["1 abreviatura", "2 abreviaturas", "4 abreviaturas", "3 abreviaturas"],
      itemsLabel: "Antes de llamar: abreviaturas",
    },
  ] as const;
  const widths = [1440, 1024, 1023, 900, 720, 719, 640, 480, 390, 320] as const;

  await openCw(page);
  const panel = page.locator(".md-cw-sequence");
  const body = panel.locator(".md-cw-meaning, .md-cw-tip p");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(panel.locator(".md-cw-meaning")).toHaveCount(10);
  await expect(panel.locator(".md-cw-tip p")).toHaveCount(4);
  const original = await body.allTextContents();
  for (const { code, title, count, phaseCounts, itemsLabel } of langs) {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (code !== "zh") {
      await page.evaluate((l) => localStorage.setItem("locale", l), code);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", code);
    }
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(panel.locator(".md-cw-abbr")).toHaveCount(10);
    await expect(page.locator(".md-cw-count")).toHaveText(count);
    await expect(page.locator(".md-cw-scope")).not.toContainText("{}");
    await expect(panel.locator(".md-cw-phase-en")).toHaveText(
      code === "es" ? ["ANTES", "LLAMADA", "TURNO", "CIERRE"] : PHASES.map((phase) => phase.en),
      { useInnerText: true },
    );
    await expect(panel.locator(".md-cw-phase-count")).toHaveText(phaseCounts);
    await expect(panel.locator(".md-cw-items").first()).toHaveAttribute("aria-label", itemsLabel);

    // 界面包和知识库词典独立到达。按中文页的实际顺序对照源词典，不能用回退正文量外语版式。
    if (code !== "zh") {
      const path = join(__dirname, "../../data/knowledge-i18n", code, "cw_op.json");
      const dict: Record<string, string> = JSON.parse(readFileSync(path, "utf8"));
      const translated = original.map((text) => dict[text]);
      expect(translated, `${code} 正文词典缺项`).not.toContain(undefined);
      expect(translated.join("")).not.toMatch(/\p{Script=Han}/u);
      await expect(body, `${code} 的 10 条释义和 4 条要点`).toHaveText(translated);
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel) as HTMLElement;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const panelMeta = q(".md-panel-head-meta");
        const phase = q(".md-cw-phase");
        const cols = cs(".md-cw-phase").gridTemplateColumns.split(" ");
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          labelSizes: Array.from(
            document.querySelectorAll(".md-cw-title-mod, .md-cw-count, .md-cw-note-tag, .md-cw-phase-count, .md-cw-tip-label"),
            (el) => parseFloat(getComputedStyle(el).fontSize),
          ),
          titleSize: cs(".md-article-title").fontSize,
          phaseCols: cols.length,
          firstCol: cols[0],
          phaseHeadW: Math.round(q(".md-cw-phase-head").getBoundingClientRect().width),
          turnItemsCols: cs('.md-cw-phase[data-phase="turn"] .md-cw-items').gridTemplateColumns.split(" ").length,
          envDisplay: cs(".md-cw-envelope").display,
          headNoteDisplay: cs(".md-cw-head-note").display,
          noteTagDisplay: cs(".md-cw-note-tag").display,
          headActionsDisplay: cs(".md-page-head-actions").display,
          panelMetaPosition: getComputedStyle(panelMeta).position,
          panelMetaDisplay: getComputedStyle(panelMeta).display,
          panelMetaRight: Math.round(panelMeta.getBoundingClientRect().right),
          panelRight: Math.round(q(".md-cw-sequence").getBoundingClientRect().right),
          phaseTitleDisplay: cs(".md-cw-phase-title").display,
          phaseEnSize: parseFloat(cs(".md-cw-phase-en").fontSize),
          phaseHeight: Math.round(phase.getBoundingClientRect().height),
        };
      });
      const tag = `${code} @ ${width}`;
      expect(layout.overflow, `${tag} 横向溢出`).toBeLessThanOrEqual(1);
      const measured = await panel.evaluate(measurePanel);
      expect(measured.clipped, `${tag} 缩语释义裁剪`).toEqual([]);
      expect(measured.overflow, `${tag} 面板内部溢出`).toBeLessThanOrEqual(1);
      if (code === "zh") {
        expect(layout.labelSizes, tag).toHaveLength(3 + 2 * PHASES.length);
        expect(Math.min(...layout.labelSizes), `${tag} 中文标签最小字号`).toBeGreaterThanOrEqual(12);
      }
      expect(layout.headActionsDisplay, tag).not.toBe("none");
      expect(layout.panelMetaDisplay, tag).not.toBe("none");
      expect(layout.panelMetaPosition, tag).toBe("static");
      expect(layout.panelMetaRight, `${tag} 面板口径不越界`).toBeLessThanOrEqual(
        layout.panelRight - 1,
      );
      // 阶段短标签是拉丁微标签：三语都保留设计板的 10px，不随中文字号阶梯抬到 12px。
      expect(layout.phaseEnSize, `${tag} 阶段短标签字号`).toBe(10);

      // 720 归平板：项目断点规范把窄屏档写成 `(width < 720px)`，与设计板 `max-width: 720px`
      // 在 720px 这一点相差 1px（设计文档 §3.3 / §8.4 已记录）。
      if (width >= 1024) {
        expect(layout.titleSize, tag).toBe("30px");
        expect(layout.phaseCols, tag).toBe(3);
        expect(layout.firstCol, tag).toBe("156px");
        expect(layout.phaseHeadW, tag).toBe(156);
        expect(layout.turnItemsCols, tag).toBe(2);
        expect(layout.envDisplay, tag).not.toBe("none");
        expect(layout.noteTagDisplay, tag).not.toBe("none");
        expect(layout.phaseTitleDisplay, tag).toBe("block");
      } else if (width >= 720) {
        expect(layout.titleSize, tag).toBe("30px");
        expect(layout.phaseCols, tag).toBe(2);
        expect(layout.firstCol, tag).toBe("136px");
        expect(layout.phaseHeadW, tag).toBe(136);
        expect(layout.turnItemsCols, tag).toBe(2);
        expect(layout.envDisplay, tag).not.toBe("none");
        expect(layout.phaseTitleDisplay, tag).toBe("block");
      } else {
        expect(layout.titleSize, tag).toBe(width >= 480 ? "26px" : "24px");
        expect(layout.phaseCols, tag).toBe(1);
        expect(layout.turnItemsCols, tag).toBe(1);
        expect(layout.envDisplay, tag).toBe("none");
        expect(layout.headNoteDisplay, tag).toBe("none");
        expect(layout.noteTagDisplay, tag).toBe("none");
        expect(layout.phaseTitleDisplay, tag).toBe("inline");
        expect(layout.phaseHeight, tag).toBeGreaterThan(0);
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    expect(mainText).not.toContain("undefined");
  }
});

test("现代风 CW 操作：深浅色零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
  });
  await openCw(page);
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-cw-page");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains("dark")))
      .toBe(theme === "dark");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary, `${theme} axe`).toBe("");
  }
});

test("像素风 CW 操作：保留旧表格与要点卡版式", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "pixel");
    localStorage.setItem("theme", "dark");
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cw-operating");
  await expect(page.getByRole("heading", { name: "常用 CW 缩语" })).toBeVisible();
  await expect(page.locator(".md-cw-page")).toHaveCount(0);
  await expect(page.locator("main table tbody tr")).toHaveCount(10);
  const mainText = await page.locator("main").innerText();
  expect(mainText).toContain("常用缩语 · 操作礼仪");
  expect(mainText).toContain("操作要点");
});
