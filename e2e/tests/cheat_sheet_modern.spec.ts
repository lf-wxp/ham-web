import AxeBuilder from "@axe-core/playwright";
import { expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风考点速查手册（`/cheat-sheet`，S9 手册版式）。
 *
 * 覆盖封面 / 目录 / 章节定义行 / 手册完、由真实 `sections()` 派生的计数、
 * 原生锚点跳转与 `:target`、A4 打印隐藏与两栏、三语窄屏布局，以及深浅色 axe 扫描。
 * 像素风保留旧卡片布局，本文件不覆盖其契约。
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
});

test("现代风考点速查手册：封面、目录、章节与条目全部由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cheat-sheet");
  await page.waitForSelector(".md-cheat");
  await waitSettled(page);

  // 封面：眉标 + 标题 + 规模徽标 + 副标题 + 唯一打印 CTA 与打印说明。
  await expect(page.getByRole("heading", { level: 1, name: "考点速查手册" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / CHEAT SHEET");
  await expect(page.locator(".md-lede")).toHaveText("按分类整理的高频考点，考前可打印速查。");
  await expect(page.locator("header[data-page-head]")).toBeVisible();
  const cta = page.getByRole("button", { name: "打印 / 存为 PDF" });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute("aria-describedby", "cheat-print-note");
  await expect(page.locator(".md-cheat-print-note")).toHaveText("A4 · 整册打印");
  await expect(page.locator(".md-cheat-print-head")).toBeHidden();

  // 总数与章数从 DOM 实际条目派生：徽标 / 目录 / 每章计数彼此一致。
  const chapters = page.locator(".md-cheat-chapter");
  const chapterCount = await chapters.count();
  expect(chapterCount).toBeGreaterThanOrEqual(2);
  const totalItems = await page.locator(".md-cheat-item").count();
  expect(totalItems).toBeGreaterThan(0);

  await expect(page.locator(".md-cheat-badge")).toHaveText(
    `${chapterCount} 章 / ${totalItems} 个考点`,
  );
  await expect(page.locator(".md-cheat-toc-row")).toHaveCount(chapterCount);
  await expect(page.locator(".md-cheat-toc-row .md-cheat-toc-num")).toHaveText(
    Array.from({ length: chapterCount }, (_, i) => String(i + 1).padStart(2, "0")),
  );

  const chapterIds = await chapters.evaluateAll((els) => els.map((el) => el.id));
  expect(chapterIds[0]).toBe("ch-01");
  expect(chapterIds[chapterIds.length - 1]).toBe(`ch-${String(chapterCount).padStart(2, "0")}`);
  expect(chapterIds).toEqual(
    Array.from({ length: chapterCount }, (_, i) => `ch-${String(i + 1).padStart(2, "0")}`),
  );

  const chapterNames = await page.locator(".md-cheat-chapter-name").allTextContents();
  expect(chapterNames[0]).toBe("无线电法规与管理");
  expect(chapterNames[chapterNames.length - 1]).toBe("安全与电磁防护");

  // 每章计数 = 实际条目数；目录行计数与章头计数一致。
  const perChapter = await page.evaluate(() =>
    [...document.querySelectorAll(".md-cheat-chapter")].map((chapter) => ({
      id: chapter.id,
      count: chapter.querySelector(".md-cheat-chapter-count")?.textContent?.trim() ?? "",
      items: chapter.querySelectorAll(".md-cheat-item").length,
    })),
  );
  for (const chapter of perChapter) {
    expect(chapter.count.startsWith(`${chapter.items} `)).toBe(true);
  }
  const tocCounts = await page.locator(".md-cheat-toc-count").allTextContents();
  expect(tocCounts).toEqual(perChapter.map((chapter) => chapter.count));

  // 条目是只读定义行（dt 名称 + 分类码，dd 说明），不是链接或按钮。
  const firstItem = page.locator(".md-cheat-item").first();
  await expect(firstItem.locator("dt .md-cheat-item-name")).not.toBeEmpty();
  await expect(firstItem.locator("dt .md-cheat-item-code")).toHaveText(/^\d+\.\d+\.\d+$/);
  await expect(firstItem.locator("dd")).not.toBeEmpty();
  await expect(page.locator(".md-cheat-item a, .md-cheat-item button")).toHaveCount(0);

  // 目录是卡面面板 + 两行手册信息；手册完收束在最后一章之后。
  await expect(page.locator(".md-cheat-toc-panel .md-panel-head-title")).toHaveText(
    "目录 / CONTENTS",
  );
  // 目录标题在章 h2 之前：必须是非 heading，避免大纲跳级（ModernPanel title_tag=P）。
  await expect(page.locator(".md-cheat-toc-panel .md-panel-head-title")).toHaveJSProperty(
    "tagName",
    "P",
  );
  await expect(page.getByRole("heading", { name: "目录 / CONTENTS" })).toHaveCount(0);
  await expect(page.locator(".md-cheat-toc-panel .md-panel-head-meta")).toHaveText(
    `${chapterCount} 章 · ${totalItems} 个考点`,
  );
  await expect(page.locator(".md-cheat-toc")).toHaveAttribute("aria-labelledby", "cheat-toc-title");
  await expect(page.locator(".md-cheat-manual-meta")).toContainText("手册信息 / MANUAL");
  await expect(page.locator(".md-cheat-manual-meta")).toContainText("静态数据 · 不写入浏览器");
  await expect(page.locator(".md-cheat-end")).toHaveText("手册完");

  // 设计板内部标签 / 评审区不进产品页；旧说明行与失实副标题也不再渲染。
  const mainText = await page.locator("main").innerText();
  expect(mainText).not.toContain("LOCAL · STATIC");
  expect(mainText).not.toContain("SIG · INDEX");
  expect(mainText).not.toContain("DATA CONTRACT");
  expect(mainText).not.toContain("公式速查 · 可打印");
  expect(mainText).not.toContain("按 10 大分类");

  // 桌面版式：30px 标题、264px 目录、章内两栏、34px 章号；条目字号 14 / 11 / 12.5。
  const layout = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel)!;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const toc = q(".md-cheat-toc-panel").getBoundingClientRect();
    const manual = q(".md-cheat-manual").getBoundingClientRect();
    const grid = q(".md-cheat-grid").getBoundingClientRect();
    return {
      titleSize: cs(".md-article-title").fontSize,
      tocWidth: Math.round(toc.width),
      manualWidth: Math.round(manual.width),
      gridWidth: Math.round(grid.width),
      tocPosition: cs(".md-cheat-index").position,
      itemColumns: cs(".md-cheat-items").gridTemplateColumns.split(" ").length,
      chapterNumSize: cs(".md-cheat-chapter-num").fontSize,
      chapterNameSize: cs(".md-cheat-chapter-name").fontSize,
      itemNameSize: cs(".md-cheat-item-name").fontSize,
      itemCodeSize: cs(".md-cheat-item-code").fontSize,
      itemNoteSize: cs(".md-cheat-item-note").fontSize,
      navH: Math.round(q(".md-nav").getBoundingClientRect().height),
    };
  });
  expect(layout.titleSize).toBe("30px");
  expect(layout.gridWidth).toBe(1136);
  expect(layout.tocWidth).toBe(264);
  expect(layout.manualWidth).toBe(layout.gridWidth - 264 - 24);
  expect(layout.tocPosition).toBe("sticky");
  expect(layout.itemColumns).toBe(2);
  expect(layout.chapterNumSize).toBe("34px");
  expect(layout.chapterNameSize).toBe("17px");
  expect(layout.itemNameSize).toBe("14px");
  expect(layout.itemCodeSize).toBe("11px");
  expect(layout.itemNoteSize).toBe("12.5px");
  expect(layout.navH).toBeGreaterThan(0);

  // 目录锚点：点击第三章 → hash 更新、原生 :target 命中、章头不被顶栏遮挡。
  await page.locator(".md-cheat-toc-row").nth(2).click();
  await expect(page).toHaveURL(/#ch-03$/);
  await expect(page.locator(".md-cheat-chapter:target")).toHaveAttribute("id", "ch-03");
  const jump = await page.evaluate(() => {
    const target = document.querySelector(".md-cheat-chapter:target")!;
    const head = target.querySelector(".md-cheat-chapter-head")!;
    return {
      top: Math.round(target.getBoundingClientRect().top),
      navH: Math.round(document.querySelector(".md-nav")!.getBoundingClientRect().height),
      shadow: getComputedStyle(head).boxShadow,
    };
  });
  expect(jump.top).toBeGreaterThanOrEqual(jump.navH + 12);
  expect(jump.shadow).toContain("inset");
  expect(jump.shadow).not.toBe("none");

  // 同章重复点击：滚离后再点同一条目录，仍应回到目标章（与原生锚点一致）。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator(".md-cheat-toc-row").nth(2).click();
  const rejump = await page.evaluate(() => {
    const target = document.querySelector(".md-cheat-chapter:target")!;
    return {
      top: Math.round(target.getBoundingClientRect().top),
      navH: Math.round(document.querySelector(".md-nav")!.getBoundingClientRect().height),
    };
  });
  expect(rejump.top).toBeGreaterThanOrEqual(rejump.navH + 12);
  expect(Math.abs(rejump.top - jump.top)).toBeLessThanOrEqual(2);

  // 修饰键点击保留浏览器原生行为（新标签 / 新窗口），页面与路由器都不拦截。
  const clickDefaults = await page.evaluate(() => {
    const link = document.querySelectorAll(".md-cheat-toc-row")[0] as HTMLElement;
    const fire = (init: MouseEventInit) => {
      let prevented: boolean | null = null;
      const stop = (e: MouseEvent) => {
        prevented = e.defaultPrevented;
        e.preventDefault();
      };
      window.addEventListener("click", stop);
      link.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }),
      );
      window.removeEventListener("click", stop);
      return prevented;
    };
    return {
      plain: fire({}),
      ctrl: fire({ ctrlKey: true }),
      meta: fire({ metaKey: true }),
      shift: fire({ shiftKey: true }),
      alt: fire({ altKey: true }),
    };
  });
  expect(clickDefaults).toEqual({
    plain: true,
    ctrl: false,
    meta: false,
    shift: false,
    alt: false,
  });
});

test("现代风考点速查手册：打印 A4 两栏并隐藏外壳与页尾交互块", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cheat-sheet");
  await page.waitForSelector(".md-cheat");
  await waitSettled(page);

  // 页尾两块各自都是 md-related：打印时须全部隐藏。
  const relatedBlocks = page.locator(".md-related");
  await expect(relatedBlocks).not.toHaveCount(0);
  await expect(relatedBlocks.filter({ hasText: "相关主题" })).toHaveCount(1);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".md-nav")).toBeHidden();
  await expect(page.locator(".md-dock")).toBeHidden();
  await expect(page.locator(".md-footer")).toBeHidden();
  await expect(page.locator(".md-cheat .md-page-head")).toBeHidden();
  await expect(page.locator(".md-cheat-index")).toBeHidden();
  for (const block of await relatedBlocks.all()) {
    await expect(block).toBeHidden();
  }
  await expect(page.locator(".md-cheat-print-head")).toBeVisible();
  await expect(page.locator(".md-cheat-print-title")).toHaveText("考点速查手册");
  await expect(page.locator(".md-cheat-print-sub")).toHaveText(
    "按分类整理的高频考点，考前可打印速查。",
  );
  await expect(page.locator(".md-cheat-print-meta")).toContainText("章");
  await expect(page.locator(".md-cheat-end")).toBeVisible();

  const print = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel)!;
    return {
      columns: getComputedStyle(q(".md-cheat-manual")).columnCount,
      itemsDisplay: getComputedStyle(q(".md-cheat-items")).display,
      noteColor: getComputedStyle(q(".md-cheat-item-note")).color,
      bg: getComputedStyle(q(".md-cheat")).backgroundColor,
      itemBreak: getComputedStyle(q(".md-cheat-item")).breakInside,
      headBreak: getComputedStyle(q(".md-cheat-chapter-head")).breakAfter,
    };
  });
  expect(print.columns).toBe("2");
  expect(print.itemsDisplay).toBe("block");
  expect(print.noteColor).toBe("rgb(51, 51, 51)");
  expect(print.bg).toBe("rgb(255, 255, 255)");
  expect(print.itemBreak).toBe("avoid");
  expect(print.headBreak).toBe("avoid");
});

test("现代风考点速查手册：三语 × 窄屏折成章节条且不横向溢出", async ({ page }) => {
  const langs = [
    { code: "zh", chapterUnit: "章", pointsUnit: "个考点" },
    { code: "en", chapterUnit: "chapters", pointsUnit: "points" },
    { code: "es", chapterUnit: "capítulos", pointsUnit: "puntos" },
  ];

  await page.goto("/cheat-sheet");
  await page.waitForSelector(".md-cheat");

  for (const { code, chapterUnit, pointsUnit } of langs) {
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    // 每种语言只整页重载一次；各档宽度靠改视口触发断点，不再逐宽度重新导航。
    await page.reload();
    await page.waitForSelector(".md-cheat");

    for (const width of [800, 640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      await expect(page.locator("main h1")).toBeVisible();

      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel)!;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const cta = q(".md-cheat-print-btn").getBoundingClientRect();
        const firstChip = q(".md-cheat-toc-row").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          tocDir: cs(".md-cheat-toc").flexDirection,
          tocOverflowX: cs(".md-cheat-toc").overflowX,
          tocPosition: cs(".md-cheat-index").position,
          gridCols: cs(".md-cheat-grid").gridTemplateColumns.split(" ").length,
          itemCols: cs(".md-cheat-items").gridTemplateColumns.split(" ").length,
          titleSize: cs(".md-article-title").fontSize,
          ctaW: Math.round(cta.width),
          ctaH: Math.round(cta.height),
          chipH: Math.round(firstChip.height),
          chapterNumSize: cs(".md-cheat-chapter-num").fontSize,
          chapterNameSize: cs(".md-cheat-chapter-name").fontSize,
        };
      });

      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(1);
      expect(layout.tocDir).toBe("row");
      expect(layout.tocOverflowX).toBe("auto");
      expect(layout.tocPosition).toBe("static");
      expect(layout.gridCols).toBe(1);
      expect(layout.ctaH).toBe(40);
      expect(layout.chipH).toBeGreaterThanOrEqual(24);

      if (width >= 720) {
        expect(layout.itemCols).toBe(2);
        expect(layout.ctaH).toBe(40);
      } else {
        expect(layout.itemCols).toBe(1);
        expect(layout.titleSize).toBe("26px");
        expect(layout.chapterNumSize).toBe("28px");
        expect(layout.chapterNameSize).toBe("16px");
      }
      if (width === 390) {
        expect(layout.ctaH).toBe(40);
        expect(layout.ctaW).toBeLessThanOrEqual(width - 48);
        expect(layout.ctaW).toBeGreaterThanOrEqual(width - 48 - 2);
      }
    }

    // 三语计数都来自真实数据，且没有未替换的占位符。
    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
    await expect(page.locator(".md-cheat-badge")).toContainText(chapterUnit);
    await expect(page.locator(".md-cheat-badge")).toContainText(pointsUnit);
    await expect(page.locator(".md-cheat-toc-panel .md-panel-head-meta")).toContainText(chapterUnit);
    await expect(page.locator(".md-cheat-toc-panel .md-panel-head-meta")).toContainText(pointsUnit);
  }
});

test("现代风考点速查手册：深浅色静置态零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cheat-sheet");
  await page.waitForSelector(".md-cheat");
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-cheat");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settleFrames(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const summary = results.violations
      .map((v) => `${v.id}(${v.nodes.length}): ${v.help}`)
      .join(" | ");
    expect(summary, theme).toBe("");
  }
});
