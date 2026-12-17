import AxeBuilder from "@axe-core/playwright";
import { expect, settleFrames, test, waitSettled } from "./fixtures";

/**
 * 现代风公式速查（`/formulas`，S9 公式台）。
 *
 * 覆盖：页头读数 / 7 章吸顶章节条 / 连续公式台（6 组 35 条 + 4 组 14 项换算）、
 * 真实数据派生的计数、常驻「计算 →」与「仅展示」、KaTeX / Unicode、章节跳转
 * （焦点 / 2s 标记清除 / 不写 URL）、三语窄屏布局与深浅色 axe 扫描。
 * 像素风保留旧卡片布局，本文件不覆盖其契约。
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
});

test("现代风公式速查：页头、章节条与连续公式台由真实数据派生", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/formulas");
  await page.waitForSelector(".md-form-page");
  await page.waitForSelector(".md-form-end");
  await waitSettled(page);
  await page.waitForSelector(".md-form-expr .katex", { timeout: 15_000 });

  // 页头：眉标 / 标题 / 派生计数 / 副标题 / 计算入口读数 / 静态标签。
  await expect(page.getByRole("heading", { level: 1, name: "公式速查" })).toBeVisible();
  await expect(page.locator(".md-page-head-kicker")).toHaveText("REFERENCE / FORMULAS");
  await expect(page.locator(".md-form-count")).toHaveText("49 条 · 7 章");
  await expect(page.locator(".md-lede")).toHaveText(
    "高频必背公式与单位换算；可代入的条目右侧常驻「计算 →」，直达对应计算器。",
  );
  await expect(page.locator(".md-form-readout b")).toHaveText("43");
  await expect(page.locator(".md-form-readout span")).toHaveText("个计算入口");
  await expect(page.locator(".md-form-head-side .md-badge")).toHaveText("STATIC · 编译期");

  // 章节条：7 个原生锚点、编号 01–07、条目数派生；第 07 章前有分隔线。
  const indexNav = page.getByRole("navigation", { name: "公式章节目录" });
  const rows = indexNav.locator("a.md-form-index-row");
  await expect(rows).toHaveCount(7);
  await expect(rows.locator(".md-form-index-num")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
  ]);
  await expect(rows.locator(".md-form-index-name")).toHaveText([
    "基础电路",
    "频率与谐振",
    "天线与传输线",
    "增益与功率",
    "链路与传播",
    "接收与调制",
    "单位换算",
  ]);
  await expect(rows.locator(".md-form-index-count")).toHaveText([
    "10",
    "5",
    "6",
    "8",
    "3",
    "3",
    "14",
  ]);
  for (let i = 0; i < 7; i += 1) {
    const no = String(i + 1).padStart(2, "0");
    await expect(rows.nth(i)).toHaveAttribute("href", `#ch-${no}`);
    await expect(rows.nth(i)).toHaveAttribute("aria-controls", `ch-${no}`);
  }
  await expect(rows.nth(0)).toHaveAttribute("aria-label", "跳到第 1 章：基础电路，10 条");
  await expect(rows.nth(6)).toHaveAttribute("aria-label", "跳到第 7 章：单位换算，14 项");
  await expect(indexNav.locator(".md-form-index-sep")).toHaveCount(1);
  const sepBeforeLast = await indexNav.evaluate((nav) => {
    const sep = nav.querySelector(".md-form-index-sep")!;
    return sep.nextElementSibling?.getAttribute("href") ?? null;
  });
  expect(sepBeforeLast).toBe("#ch-07");

  await expect(page.locator(".md-form-index-kicker")).toHaveText("章节 / CHAPTERS");
  const foot = page.locator(".md-form-index-foot");
  await expect(foot).toContainText("49 条");
  await expect(foot).toContainText("43 可代入");
  await expect(foot).toContainText("6 仅展示");
  await expect(page.locator(".md-form-index-note")).toHaveText("静态 · 顺序固定");

  // 公式台：面板头非 heading（避免大纲跳级）；meta 由组数 / 条目数派生。
  const bench = page.locator(".md-form-bench");
  await expect(bench.locator(".md-panel-head-title")).toHaveText("公式台 / BENCH");
  await expect(bench.locator(".md-panel-head-title")).toHaveJSProperty("tagName", "P");
  await expect(bench.locator(".md-panel-head-meta")).toHaveText("6 组公式 + 4 组换算 · 49 条");

  // 7 章（01–06 公式 + 07 单位换算）：章号 / 名称 / 派生计数 / 锚点与无障碍关联。
  const chapters = page.locator(".md-form-chapter");
  await expect(chapters).toHaveCount(7);
  await expect(page.locator(".md-form-chapter-no")).toHaveText([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
  ]);
  await expect(page.locator(".md-form-chapter-name")).toHaveText([
    "基础电路",
    "频率与谐振",
    "天线与传输线",
    "增益与功率",
    "链路与传播",
    "接收与调制",
    "单位换算",
  ]);
  await expect(page.locator(".md-form-chapter-meta")).toHaveText([
    "10 条 · 6 可算",
    "5 条 · 5 可算",
    "6 条 · 6 可算",
    "8 条 · 8 可算",
    "3 条 · 3 可算",
    "3 条 · 1 可算",
    "14 项 · 4 组 · 全可算",
  ]);
  for (let i = 0; i < 7; i += 1) {
    const no = String(i + 1).padStart(2, "0");
    const chapter = chapters.nth(i);
    await expect(chapter).toHaveAttribute("id", `ch-${no}`);
    await expect(chapter).toHaveAttribute("tabindex", "-1");
    await expect(chapter).toHaveAttribute("aria-labelledby", `ch-${no}-title`);
    await expect(chapter.locator("h2")).toHaveAttribute("id", `ch-${no}-title`);
  }

  // 49 条读数行：43 条链接（20 个不同 /tools 锚点）+ 6 条仅展示（不是链接，不带禁用语义）。
  const allRows = page.locator(".md-form-row");
  await expect(allRows).toHaveCount(49);
  const links = page.locator("a.md-form-row");
  const readonly = page.locator("div.md-form-row");
  await expect(links).toHaveCount(43);
  await expect(readonly).toHaveCount(6);
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
  expect(hrefs.every((href) => href.startsWith("/tools#"))).toBe(true);
  expect(new Set(hrefs).size).toBe(20);
  expect(hrefs[0]).toBe("/tools#ohms-law");

  const firstRow = links.first();
  await expect(firstRow.locator(".md-form-row-no")).toHaveText("01");
  await expect(firstRow.locator(".md-form-row-name")).toHaveText("欧姆定律");
  await expect(firstRow.locator(".md-form-expr")).toHaveAttribute("data-tex", "U = I \\cdot R");
  await expect(firstRow.locator(".md-form-desc")).toHaveText("电压 = 电流 × 电阻");
  await expect(firstRow.locator(".md-form-action")).toHaveText("计算 →");
  await expect(firstRow.locator(".md-form-action span[aria-hidden='true']")).toHaveText("→");

  const readonlyRow = readonly.first();
  await expect(readonlyRow.locator(".md-form-row-name")).toHaveText("波形有效值");
  await expect(readonlyRow.locator(".md-form-action")).toHaveText("仅展示");
  await expect(readonlyRow).not.toHaveAttribute("role");
  await expect(readonlyRow).not.toHaveAttribute("aria-disabled");
  await expect(readonlyRow.locator("a, button")).toHaveCount(0);
  await expect(page.locator(".md-form-action[data-readonly='1'] span[aria-hidden='true']")).toHaveCount(0);

  // KaTeX：35 条公式都有 TeX 源且已渲染；Unicode 表达式仍在 DOM 中作回退。
  await expect(page.locator(".md-form-expr[data-tex]")).toHaveCount(35);
  await expect(page.locator(".md-form-expr.katex-done")).toHaveCount(35);
  await expect(page.locator(".md-form-expr .katex")).toHaveCount(35);

  // 第 07 章：4 个子组 / 14 项 / 例标记 / 章尾同式说明（9 项由数据派生）。
  const unitGroups = page.locator(".md-form-unit");
  await expect(unitGroups).toHaveCount(4);
  await expect(page.locator(".md-form-unit-name")).toHaveText([
    "功率单位换算",
    "频率换算",
    "分贝与电压换算",
    "天线与传输换算",
  ]);
  await expect(page.locator(".md-form-unit-count")).toHaveText(["2 项", "2 项", "6 项", "4 项"]);
  await expect(page.locator(".md-form-unit .md-form-row")).toHaveCount(14);
  await expect(page.locator(".md-form-example b").first()).toHaveText("例");
  await expect(page.locator(".md-form-example").first()).toContainText(
    "0 dBm = 1 mW，30 dBm = 1000 mW = 1 W",
  );
  await expect(page.locator(".md-form-chapter-note")).toContainText(
    "14 项里 9 项与第 02–04 章同式",
  );
  await expect(page.locator(".md-form-end")).toHaveText("公式台完 · 49 条");

  // 设计板的评审区不进产品页；旧卡片墙已退场。
  const mainText = await page.locator("main").innerText();
  for (const banned of ["状态矩阵", "数据契约", "族级参考", "页尾 / AFTER", "DATA CONTRACT"]) {
    expect(mainText).not.toContain(banned);
  }
  await expect(page.locator(".md-tile")).toHaveCount(0);

  // 桌面版式：30px 标题、80px 吸顶章节条、1136 面板、两列成对、18px 公式 / 13px 名称 / 12.5px 说明。
  const layout = await page.evaluate(() => {
    const q = (sel: string) => document.querySelector(sel)!;
    const cs = (sel: string) => getComputedStyle(q(sel));
    const box = (sel: string) => q(sel).getBoundingClientRect();
    return {
      pageWidth: Math.round(box(".md-page").width),
      titleSize: cs(".md-article-title").fontSize,
      indexPos: cs(".md-form-index").position,
      indexH: Math.round(box(".md-form-index").height),
      benchW: Math.round(box(".md-form-bench").width),
      pairCols: cs(".md-form-pair").gridTemplateColumns.split(" ").length,
      pairGap: cs(".md-form-pair").columnGap,
      chapterNoSize: cs(".md-form-chapter-no").fontSize,
      chapterNameSize: cs(".md-form-chapter-name").fontSize,
      nameSize: cs(".md-form-row-name").fontSize,
      exprSize: cs(".md-form-expr").fontSize,
      descSize: cs(".md-form-desc").fontSize,
      actionSize: cs(".md-form-action").fontSize,
      rowMinH: Math.min(...[...document.querySelectorAll(".md-form-row")].map((el) => el.getBoundingClientRect().height)),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(layout.pageWidth).toBe(1200);
  expect(layout.titleSize).toBe("30px");
  expect(layout.indexPos).toBe("sticky");
  expect(layout.indexH).toBeGreaterThanOrEqual(78);
  expect(layout.indexH).toBeLessThanOrEqual(82);
  expect(layout.benchW).toBe(1136);
  expect(layout.pairCols).toBe(2);
  expect(layout.pairGap).toBe("20px");
  expect(layout.chapterNoSize).toBe("32px");
  expect(layout.chapterNameSize).toBe("17px");
  expect(layout.nameSize).toBe("13px");
  expect(layout.exprSize).toBe("18px");
  expect(layout.descSize).toBe("12.5px");
  expect(layout.actionSize).toBe("12px");
  expect(layout.rowMinH).toBeGreaterThanOrEqual(88);
  expect(layout.overflow).toBeLessThanOrEqual(1);
});

test("现代风公式速查：首帧点未挂载章仍能跳到目标", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // 拦住 rAF，让逐帧挂载停在首帧（2 章），保证第 07 章确实还没挂上；
  // 放行后由挂载进度驱动待跳转目标完成滚动、聚焦与标记。
  await page.addInitScript(() => {
    const nativeRaf = window.requestAnimationFrame.bind(window);
    const queue: FrameRequestCallback[] = [];
    let held = true;
    (window as unknown as { __releaseFormulaRaf: () => void }).__releaseFormulaRaf = () => {
      held = false;
      window.requestAnimationFrame = nativeRaf;
      for (const cb of queue.splice(0)) nativeRaf(cb);
    };
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      if (held) {
        queue.push(cb);
        return 0;
      }
      return nativeRaf(cb);
    }) as typeof window.requestAnimationFrame;
  });
  await page.goto("/formulas");
  // 用 setInterval 轮询，不走被闸门拦住的 rAF。
  await page.waitForFunction(() => !!document.querySelector(".md-form-index-row"), undefined, {
    polling: 50,
  });
  const before = await page.evaluate(() => ({
    chapters: document.querySelectorAll(".md-form-chapter").length,
    hasTarget: document.querySelector("#ch-07") !== null,
  }));
  expect(before).toEqual({ chapters: 2, hasTarget: false });
  // 直接派发 click，避免 Playwright 的可操作性等待依赖 rAF。
  await page.evaluate(() => {
    (document.querySelectorAll(".md-form-index-row")[6] as HTMLElement).click();
  });
  expect(await page.locator("#ch-07").count()).toBe(0);
  await page.evaluate(() => {
    (window as unknown as { __releaseFormulaRaf: () => void }).__releaseFormulaRaf();
  });
  await page.waitForFunction(() => document.querySelector("#ch-07") !== null, undefined, {
    polling: 50,
  });
  await expect
    .poll(async () =>
      page.evaluate(() => ({
        activeId: document.activeElement?.id ?? "",
        current: document
          .querySelector(".md-form-index-row[aria-current]")
          ?.getAttribute("aria-controls"),
        on: document.querySelector("#ch-07")?.getAttribute("data-on"),
      })),
    )
    .toEqual({ activeId: "ch-07", current: "ch-07", on: "1" });
});

test("现代风公式速查：章节条跳转、焦点移交与 2s 标记清除，不写 URL", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/formulas");
  await page.waitForSelector(".md-form-end");
  await waitSettled(page);

  // 跳转第 3 章：焦点交给章、章节条与章头亮起、URL 不写 hash、章头落在吸顶条下方。
  const urlBefore = page.url();
  await page.locator(".md-form-index-row").nth(2).click();
  await page.waitForTimeout(200);
  const jump = await page.evaluate(() => {
    const bar = document.querySelector(".md-form-index")!;
    const target = document.querySelector("#ch-03")!;
    const link = document.querySelectorAll(".md-form-index-row")[2]!;
    const head = target.querySelector(".md-form-chapter-head")!;
    return {
      targetTop: Math.round(target.getBoundingClientRect().top),
      barBottom: Math.round(bar.getBoundingClientRect().bottom),
      activeId: document.activeElement?.id ?? "",
      targetOn: target.getAttribute("data-on"),
      linkOn: link.getAttribute("data-on"),
      current: link.getAttribute("aria-current"),
      headShadow: getComputedStyle(head).boxShadow,
      linkBg: getComputedStyle(link).backgroundColor,
      linkBorder: getComputedStyle(link).borderBottomColor,
    };
  });
  expect(page.url()).toBe(urlBefore);
  expect(page.url()).not.toContain("#");
  expect(jump.activeId).toBe("ch-03");
  expect(jump.targetTop).toBeGreaterThanOrEqual(jump.barBottom + 8);
  expect(jump.targetOn).toBe("1");
  expect(jump.linkOn).toBe("1");
  expect(jump.current).toBe("location");
  expect(jump.headShadow).not.toBe("none");
  expect(jump.headShadow).toContain("inset");
  expect(jump.linkBg).not.toBe("rgba(0, 0, 0, 0)");
  expect(jump.linkBorder).not.toBe("rgba(0, 0, 0, 0)");

  // 2s 后章节项 / 章头标记与 aria-current 自动清除。
  await page.waitForTimeout(2200);
  const cleared = await page.evaluate(() => {
    const target = document.querySelector("#ch-03")!;
    const link = document.querySelectorAll(".md-form-index-row")[2]!;
    return {
      targetOn: target.getAttribute("data-on"),
      linkOn: link.getAttribute("data-on"),
      current: link.getAttribute("aria-current"),
      headShadow: getComputedStyle(target.querySelector(".md-form-chapter-head")!).boxShadow,
    };
  });
  expect(cleared).toEqual({ targetOn: null, linkOn: null, current: null, headShadow: "none" });

  // 快速连点两章：旧标记不残留，只有最后一次高亮。
  await page.locator(".md-form-index-row").nth(1).click();
  await page.locator(".md-form-index-row").nth(4).click();
  await page.waitForTimeout(150);
  const rapid = await page.evaluate(() => ({
    on: [...document.querySelectorAll(".md-form-chapter[data-on]")].map((el) => el.id),
    current: [...document.querySelectorAll(".md-form-index-row[aria-current]")].map((el) =>
      el.getAttribute("aria-controls"),
    ),
  }));
  expect(rapid.on).toEqual(["ch-05"]);
  expect(rapid.current).toEqual(["ch-05"]);

  // 键盘 Enter 同样触发跳转（原生锚点语义）。
  await page.locator(".md-form-index-row").nth(0).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const afterKey = await page.evaluate(() => ({
    activeId: document.activeElement?.id ?? "",
    current: document.querySelector(".md-form-index-row[aria-current]")?.getAttribute("aria-controls"),
  }));
  expect(afterKey).toEqual({ activeId: "ch-01", current: "ch-01" });

  // 修饰键点击保留浏览器原生行为（新标签 / 复制地址），只拦截普通左键。
  const defaults = await page.evaluate(() => {
    const link = document.querySelectorAll(".md-form-index-row")[0] as HTMLElement;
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
  expect(defaults).toEqual({ plain: true, ctrl: false, meta: false, shift: false, alt: false });
});

test("现代风公式速查：三语 × 窄屏单列、章节条横滑且不横向溢出", async ({ page }) => {
  const langs = [
    { code: "zh", title: "公式速查", count: "49 条 · 7 章" },
    { code: "en", title: "Formula reference", count: "49 items · 7 chapters" },
    { code: "es", title: "Formulario", count: "49 entradas · 7 capítulos" },
  ];

  await page.goto("/formulas");
  await page.waitForSelector(".md-form-end");

  for (const { code, title, count } of langs) {
    await page.evaluate((l) => localStorage.setItem("locale", l), code);
    await page.reload();
    await page.waitForSelector(".md-form-end");
    await expect(page.locator("main h1")).toHaveText(title);
    await expect(page.locator(".md-form-count")).toHaveText(count);

    for (const width of [768, 640, 480, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const layout = await page.evaluate(() => {
        const q = (sel: string) => document.querySelector(sel)!;
        const cs = (sel: string) => getComputedStyle(q(sel));
        const list = q(".md-form-index-list");
        const meta = q(".md-form-bench .md-panel-head-meta");
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          headDir: cs(".md-page-head-row").flexDirection,
          headSideDir: cs(".md-form-head-side").flexDirection,
          indexH: Math.round(q(".md-form-index").getBoundingClientRect().height),
          indexOverflowX: cs(".md-form-index-list").overflowX,
          indexScrollable: list.scrollWidth > list.clientWidth,
          pairCols: cs(".md-form-pair").gridTemplateColumns.split(" ").length,
          chapterHeadDisplay: cs(".md-form-chapter-head").display,
          chapterNoSize: cs(".md-form-chapter-no").fontSize,
          titleSize: cs(".md-article-title").fontSize,
          exprSize: cs(".md-form-expr").fontSize,
          descSize: cs(".md-form-desc").fontSize,
          rowPad: cs(".md-form-row").padding,
          actionSize: cs(".md-form-action").fontSize,
          noteDisplay: cs(".md-form-index-note").display,
          metaPos: getComputedStyle(meta).position,
          metaClip: getComputedStyle(meta).clipPath,
          metaWidth: Math.round(meta.getBoundingClientRect().width),
        };
      });

      expect(layout.overflow, `${code} @ ${width}`).toBeLessThanOrEqual(1);
      expect(layout.indexOverflowX, `${code} @ ${width}`).toBe("auto");
      expect(layout.indexScrollable, `${code} @ ${width}`).toBe(true);
      expect(layout.indexH, `${code} @ ${width}`).toBeLessThanOrEqual(120);
      expect(layout.noteDisplay).toBe("none");
      expect(layout.actionSize).toBe("12px");
      // 面板头 meta 在窄屏（含 <480 的全局视觉收起规则）必须保持可见。
      expect(layout.metaPos, `${code} @ ${width}`).toBe("static");
      expect(layout.metaClip, `${code} @ ${width}`).toBe("none");
      expect(layout.metaWidth, `${code} @ ${width}`).toBeGreaterThan(1);
      if (width >= 720) {
        expect(layout.headDir, `${code} @ ${width}`).toBe("row");
        expect(layout.pairCols, `${code} @ ${width}`).toBe(2);
        expect(layout.chapterHeadDisplay, `${code} @ ${width}`).toBe("flex");
        expect(layout.titleSize, `${code} @ ${width}`).toBe("30px");
      } else {
        expect(layout.headDir, `${code} @ ${width}`).toBe("column");
        expect(layout.headSideDir, `${code} @ ${width}`).toBe("row");
        expect(layout.pairCols, `${code} @ ${width}`).toBe(1);
        expect(layout.chapterHeadDisplay, `${code} @ ${width}`).toBe("grid");
        expect(layout.exprSize, `${code} @ ${width}`).toBe("16px");
        expect(layout.titleSize, `${code} @ ${width}`).toBe(width < 480 ? "24px" : "26px");
        expect(layout.chapterNoSize, `${code} @ ${width}`).toBe(width < 480 ? "24px" : "26px");
      }
      if (width < 480) {
        expect(layout.descSize, `${code} @ ${width}`).toBe("12px");
        expect(layout.rowPad, `${code} @ ${width}`).toBe("10px 4px");
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await settleFrames(page);
    const mainText = await page.locator("main").innerText();
    expect(mainText).not.toContain("{}");
  }
});

test("现代风公式速查：深浅色静置态零 axe 违规", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/formulas");
  await page.waitForSelector(".md-form-end");
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => localStorage.setItem("theme", t), theme);
    await page.reload();
    await page.waitForSelector(".md-form-end");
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

test("像素风公式速查：保留旧卡片版式与 43 个计算入口", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/formulas");
  await expect(page.locator("main h1")).toHaveText("公式速查");
  await expect(page.locator("main .md-form-page")).toHaveCount(0);
  await expect(page.locator('main a[href^="/tools#"]')).toHaveCount(43);
});
