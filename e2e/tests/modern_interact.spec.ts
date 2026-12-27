import type { Page } from "@playwright/test";
import { expect, settleFrames, test } from "./fixtures";

// 现代风的**交互面**回归：结构对了不等于能用。
// 覆盖调谐台、下拉、确认弹层、移动端菜单四条主链路。

async function seed(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
}

test("调谐台：⌘K 打开 → 搜索 → ↑↓ 选择 → Enter 跳转 → Esc 关闭", async ({ page }) => {
  await seed(page);
  await page.goto("/");
  await expect(page.locator(".md-nav").first()).toBeVisible();

  await page.keyboard.press("Meta+k");
  await expect(page.locator(".md-palette")).toBeVisible();

  // 键盘事件只会落到**当前焦点**上：调谐台的输入框是在挂载后的 `requestAnimationFrame`
  // 里才拿到焦点的，面板刚可见时焦点可能还在 `body`（机器忙时必然发生过 —— 键入全丢，
  // 面板停在 40 条全量列表）。先等到焦点在输入框上，后面的键入才测得到过滤；
  // 这条等待同时就是「打开即聚焦」的产品断言。
  await expect(page.locator(".md-palette-input")).toBeFocused();
  await page.keyboard.type("工具");
  await expect(page.locator(".md-palette").first()).toContainText("工具");

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tools/);

  await page.keyboard.press("Escape");
  await expect(page.locator(".md-palette")).toHaveCount(0);
});

// 练习页「跳题搜索」的样式来自 `02-question.css` 的 `.md-search-*`：这组规则曾被整段删掉
// 而组件还在用（`check-structure` 只校验 CSS↔文档，不查 Rust 侧类名），弹层一度裸奔成
// 浏览器默认 `<ul>` 圆点。这里断言样式真的落上，而不是只有节点存在。
test("跳题搜索：命中列表带现代风样式（不是浏览器默认 ul）", async ({ page }) => {
  await seed(page);
  await page.goto("/practice");
  // 跳题搜索的入口在右栏仪器面板的 SCAN（设计板把 SCAN 放在仪器面板里）。
  await page.getByRole("button", { name: "SCAN · 重新搜索" }).click();
  // 列表只在有命中时渲染（空输入是「输入以搜索」提示），先输入一个几乎必然命中的字。
  await page.getByRole("searchbox", { name: "搜索题目" }).fill("的");
  await expect(page.locator(".md-search-list")).toBeVisible();
  const style = await page.locator(".md-search-list").evaluate((el) => {
    const ul = getComputedStyle(el);
    const row = el.querySelector(".md-search-row");
    return {
      listStyle: ul.listStyleType,
      maxHeight: ul.maxHeight,
      rowPadding: row ? getComputedStyle(row).padding : "0px",
    };
  });
  expect(style.listStyle, "命中列表不该有浏览器默认圆点").toBe("none");
  expect(style.maxHeight, "列表高度应收进 42svh").not.toBe("none");
  expect(style.rowPadding, "命中行应有内距").not.toBe("0px");
});

test("下拉：可展开、↑↓ 可移动、Enter 选中并收起", async ({ page }) => {
  await seed(page);
  await page.goto("/log");
  const combo = page.locator('main [role="combobox"]').nth(5);
  await combo.scrollIntoViewIfNeeded();
  const before = (await combo.textContent())?.trim() ?? "";

  await combo.click();
  await expect(page.locator('[role="listbox"]')).toBeVisible();

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator('[role="listbox"]')).toHaveCount(0);

  const after = (await combo.textContent())?.trim() ?? "";
  expect(after).not.toBe(before);
});

test("确认弹层：打开后 Esc 关闭，DOM 移除", async ({ page }) => {
  await seed(page);
  await page.goto("/bookmarks");
  await page.getByRole("textbox").first().fill("临时组");
  await page.getByRole("button", { name: "新建分组" }).first().click();
  await page.getByRole("button", { name: "删除该分组" }).first().click();

  const panel = page.locator(".md-dialog-panel");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("移动端菜单：dock 打开 → 点条目跳转 → 面板自动收起", async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator('.md-dock button:has-text("更多")').click();
  await expect(page.locator(".md-menu-panel")).toBeVisible();

  await page.locator('.md-menu-panel a[href="/browse"]').first().click();
  await expect(page).toHaveURL(/\/browse$/);
  await expect(page.locator(".md-menu-panel")).toHaveCount(0);
});

// 目录面板的横向排版是 multicol：分栏必须写在**不被限高**的 `.md-menu-cols` 上，
// 滚动交给外层 `.md-menu-body`。曾经把 `columns` 直接写在滚动容器上，内容一超高就横向长出新列，
// 滚动条变成横向的、头尾也跟着滚走（设计板 §4.7 明确警告过）。
test("目录面板：桌面四列只做纵向滚动，头尾固定", async ({ page }) => {
  await seed(page, "modern");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator('button.md-nav-link:has-text("更多")').click();
  await expect(page.locator(".md-menu-panel")).toBeVisible();
  // 入口按帧补齐；等到 184 条全在，才量得到真正的内容高度。
  // 目录不列首页（顶栏站标返回首页）与只能带 `?stage=` 进入的 `/battle`，比注册表 186 条少 2 条。
  await expect.poll(() => page.locator(".md-menu-panel .md-menu-item").count(), { timeout: 20_000 }).toBe(184);

  const metrics = await page.evaluate(() => {
    const body = document.querySelector(".md-menu-body") as HTMLElement;
    const cols = document.querySelector(".md-menu-cols") as HTMLElement;
    const head = document.querySelector(".md-menu-head") as HTMLElement;
    const before = head.getBoundingClientRect().top;
    body.scrollTop = body.scrollHeight;
    return {
      scrollHeight: body.scrollHeight,
      clientHeight: body.clientHeight,
      scrollWidth: body.scrollWidth,
      clientWidth: body.clientWidth,
      columns: getComputedStyle(cols).columnCount,
      headTopMoved: Math.abs(head.getBoundingClientRect().top - before),
    };
  });

  expect(metrics.scrollHeight, "目录内容应高于可视区，需要纵向滚动").toBeGreaterThan(metrics.clientHeight);
  expect(metrics.scrollWidth, "只应有纵向滚动，不应横向长出新列").toBeLessThanOrEqual(metrics.clientWidth + 1);
  expect(metrics.columns, "1440px 下应为四列").toBe("4");
  expect(metrics.headTopMoved, "滚动目录体时头行不该跟着走").toBe(0);

  // 关闭是动画而不是瞬间消失（设计板 `s9-pop-out` / `md-menu-out`）。
  await page.keyboard.press("Escape");
  const closing = await page.evaluate(() => {
    const panel = document.querySelector(".md-menu-panel");
    return panel ? getComputedStyle(panel).animationName : "gone";
  });
  expect(closing, "关闭时应播 md-float-out").toBe("md-float-out");
});

// 目录面板的入口是分块挂载的（打开后每画完一帧补一块）。补齐途中把过滤收窄、再清空，目录必须补回全部入口。
//
// 回归：补齐循环在「已放行块数 ≥ 总块数」时就结束；过滤把总块数缩到一块，它随即结束，
// 清空过滤后总块数变回来却没人再起循环 —— 目录只剩前几块，要关了重开才补全。
// CPU 降速是为了让「每帧补一块」拖得足够长，过滤才一定落在补齐途中。
test("移动端菜单：补齐途中收窄过滤再清空，目录补回全部入口", async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const panel = page.locator(".md-menu-panel");
  const items = page.locator(".md-menu-panel .md-menu-item");
  const more = page.locator('.md-dock button:has-text("更多")');

  // 基线：不打扰时补齐之后一共有多少入口（数量连续几次不变才算补齐）。
  await more.click();
  await expect(panel).toBeVisible();
  let last = -1;
  let stable = 0;
  await expect
    .poll(
      async () => {
        const n = await items.count();
        stable = n === last ? stable + 1 : 0;
        last = n;
        return stable;
      },
      { intervals: [150], timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(5);
  const full = last;
  expect(full, "入口要多于两块（每块 24 个），才有「补齐途中」可言").toBeGreaterThan(48);

  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await more.click();
  const input = page.locator(".md-menu-input");
  await input.fill("dxcc");
  await expect(items.first()).toBeVisible();
  await input.fill("");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await expect(items).toHaveCount(full);
});

// 目录搜索框是头行里的一个字段：触屏下会换成独占一行，必须完整落在面板头行的内沿之内。
// 回归：`pointer: coarse` 把控件抬到 44 后，头行的上下内距没跟着让，字段会顶出边框。
test.describe("触屏（粗指针）", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("目录搜索框：筛选字段收在面板头行内", async ({ page }) => {
    await seed(page);
    await page.goto("/");
    await page.locator('.md-dock button:has-text("更多")').click();
    await expect(page.locator(".md-menu-panel")).toBeVisible();

    const r = await page.locator(".md-menu-search").evaluate((field) => {
      const head = field.closest(".md-menu-head");
      if (!head) throw new Error("目录搜索框不在头行里");
      const fs = getComputedStyle(field);
      const hs = getComputedStyle(head);
      const fr = field.getBoundingClientRect();
      const hr = head.getBoundingClientRect();
      return {
        coarse: matchMedia("(pointer: coarse)").matches,
        fieldH: fr.height,
        gapTop: fr.top - (hr.top + parseFloat(hs.borderTopWidth)),
        gapBottom: hr.bottom - parseFloat(hs.borderBottomWidth) - fr.bottom,
        insideLeft: fr.left >= hr.left + parseFloat(hs.borderLeftWidth),
        insideRight: fr.right <= hr.right - parseFloat(hs.borderRightWidth),
      };
    });

    // 先证明跑在粗指针下：否则测的是没被抬高的桌面版式，用例恒真、等于没测。
    expect(r.coarse, "用例没在粗指针环境里跑，测不到抬档规则").toBe(true);
    expect(r.fieldH, "字段没量到高度").toBeGreaterThanOrEqual(36);
    expect(r.gapTop, "字段越过了头行上边框").toBeGreaterThanOrEqual(0);
    expect(r.gapBottom, "字段越过了头行下边框").toBeGreaterThanOrEqual(0);
    expect(r.insideLeft, "字段越过了头行左边框").toBe(true);
    expect(r.insideRight, "字段越过了头行右边框").toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
// 练习页在手机上的竖向密度。
//
// 回归对象（`crates/app/style/modern/kit.css` 末尾的「窄屏练习 / 考试：题卡竖向密度」）：
//   ① 题号 / 题型 / 题号徽标必须在**同一行**，朗读按钮另占卡头第二列、与它们**同一行** ——
//      朗读按钮曾挤在标题行里，44px 的触控高度加上比题号还高的徽标，320px 下被挤到第二行，
//      白占一整行 44px；现在它靠 `data-slot="card-action"` 走 `CARD_HEADER` 的 `1fr auto` 两列，
//      标题怎么折行它都钉在右上；
//   ② 选项字不能比题干还大 —— `text-base` 解析的是像素阶梯（18px），题干是 17px，
//      「选项比题干更醒目」既不符合层级，也让长选项更早折行。
//
// 判据都量几何 / 计算样式，不断言「某个 class 存在」：类名换了但排版没坏时不该红，
// 排版坏了但类名还在时必须红。两条都要在 390px 的现代风下量（`hasTouch` 才能走到
// `pointer: coarse` 的 44px 抬档，桌面视口量不到这个缺陷）。
// ---------------------------------------------------------------------------------------------
test.describe("现代风练习页（移动端密度）", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("题卡头部：两件标签同行，无朗读按钮与「显示正确答案」，选项字不大于题干", async ({ page }) => {
    await seed(page);
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.goto("/practice?bank=A");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await settleFrames(page);

    const m = await page.evaluate(() => {
      const title = document.querySelector('[data-slot="card-title"]') as HTMLElement;
      if (!title) throw new Error("题卡标题行不存在");
      // 设计板式样头部只有两件：左「1.1.1 分类名 / Q 01」、右「A 类 · 单选」；
      // 朗读按钮是卡头的另一列（`data-slot="card-action"`）。
      const kids = Array.from(title.children) as HTMLElement[];
      const tops = kids.map((k) => Math.round(k.getBoundingClientRect().top));
      const speaker = document.querySelector('[data-slot="card-action"]') as HTMLElement | null;
      const stem = document.querySelector('[data-slot="card-content"] > div') as HTMLElement;
      const optText = document.querySelector('[data-slot="option-text"], .md-opt > label') as HTMLElement;
      const optRow = document.querySelector(".md-opt") as HTMLElement;
      const card = document.querySelector(".md-q") as HTMLElement;
      return {
        kidCount: kids.length,
        // 同一行的判据：所有子项顶边的极差小于最小子项高度的一半（换行会整行下移 ~24px）。
        topSpread: tops.length ? Math.max(...tops) - Math.min(...tops) : -1,
        rowHeights: kids.map((k) => Math.round(k.getBoundingClientRect().height)),
        // 朗读按钮与标题行首项的顶边差：按钮绝对定位在卡头右上并垂直居中，
      // 与标题行同处一行（差值是负的也可能，取绝对值）。
        speakerTopDelta: speaker ? Math.abs(Math.round(speaker.getBoundingClientRect().top - tops[0])) : null,
        speakerBox: speaker
          ? (() => {
              const r = speaker.getBoundingClientRect();
              return { w: Math.round(r.width), h: Math.round(r.height) };
            })()
          : null,
        // 按钮里那个图标的视觉尺寸（不是命中区）：它曾与题号不成比例地大。
        speakerIcon: speaker
          ? (() => {
              const svg = speaker.querySelector("svg");
              if (!svg) return null;
              const r = svg.getBoundingClientRect();
              return { w: Math.round(r.width), h: Math.round(r.height) };
            })()
          : null,
        stemFont: stem ? parseFloat(getComputedStyle(stem).fontSize) : null,
        optFont: optText ? parseFloat(getComputedStyle(optText).fontSize) : null,
        optRowHeight: optRow ? Math.round(optRow.getBoundingClientRect().height) : null,
        cardPad: card ? getComputedStyle(card).padding : null,
        hasOptionTextHook: !!document.querySelector('[data-slot="option-text"]'),
      };
    });

    expect(m.kidCount, "标题行应有 2 件内容（分类 / Q 标签 + 题库类别 · 题型）").toBe(2);
    expect(
      m.topSpread,
      `标题行的 2 件内容必须在同一行（实际顶边极差 ${m.topSpread}px，换行说明被挤到了第二行）`,
    ).toBeLessThan(12);

    // 设计板式样卡头没有朗读按钮，也没有「显示正确答案」入口（练习只有「提交答案」）。
    expect(m.speakerBox, "设计板式样卡头不应出现朗读按钮").toBeNull();
    expect(
      await page.getByRole("button", { name: "显示正确答案" }).count(),
      "设计板式样题卡不应出现「显示正确答案」",
    ).toBe(0);

    // 选项字不能比题干大：`text-base` 在像素阶梯里是 18，曾让选项比 17 的题干还醒目。
    expect(m.stemFont, "没量到题干字号").toBeGreaterThan(0);
    expect(m.optFont, "没量到选项字号").toBeGreaterThan(0);
    expect(m.optFont, "选项字不应大于题干（层级错位，且长选项更早折行）").toBeLessThanOrEqual(
      m.stemFont,
    );
    // 字号也不该掉出阶梯最小档（`--md-text-3xs`，中文被抬到 11）。
    expect(m.optFont, "选项字不应低于字号阶梯最小档").toBeGreaterThanOrEqual(12);
    // 单行选项仍要 ≥ 44 的触控目标（整行是 label，宽度撑满）。
    expect(m.optRowHeight, "选项行高度低于触控目标").toBeGreaterThanOrEqual(44);
  });

  // 底栏只有一个主行动：主色「提交答案」（点击后判分）。ghost「下一题」是次要出口，
  // 判分后的解析卡不能被任何浮层盖住。判据按「用户看得见、点得到的」数：
  // 隐藏态（`display:none` / `visibility:hidden`）不算。
  test("判分前只有一个主色「提交答案」，提交后解析卡不被遮挡", async ({ page }) => {
    await seed(page);
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.goto("/practice?bank=A");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await settleFrames(page);

    // 现代风：选择不算作答，先确认主色「提交答案」可点，再提交。
    const submit = page.getByRole("button", { name: "提交答案" });
    await expect(submit).toBeDisabled();
    const opts = page.locator("main .md-opt");
    await opts.first().click();
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.locator(".md-opt-right, .md-opt-wrong").first()).toBeVisible();
    await settleFrames(page);

    const r = await page.evaluate(() => {
      const visible = (el: Element) => {
        const cs = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0 && b.width > 0;
      };
      const submits = Array.from(document.querySelectorAll("button.md-btn-accent")).filter(
        (b) => /^提交答案/.test(b.textContent?.trim() ?? "") && visible(b),
      );
      // 判分后的解析卡（设计板 `.s9-explain`）：中心点命中的必须是它自己（没被浮层盖住）。
      const explain = document.querySelector(".md-expl") as HTMLElement | null;
      let covered: string | null = null;
      if (explain) {
        explain.scrollIntoView({ block: "center", behavior: "instant" });
        const b = explain.getBoundingClientRect();
        const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        covered = top && !explain.contains(top) ? (top.closest("[class]")?.className ?? "?").toString() : null;
      }
      return { submitCount: submits.length, covered, hasExplain: !!explain };
    });

    expect(r.submitCount, "同屏只能有一个主色「提交答案」").toBe(1);
    expect(r.hasExplain, "没找到判分后的解析卡，用例失去意义").toBe(true);
    expect(r.covered, `解析卡被 ${r.covered} 盖住`).toBeNull();
  });

  // 考试页：小屏上「顶栏 + 页头 + 固定底栏」不能把题卡挤出视口。
  // 判据是**题卡在顶栏与底栏之间的可视高度占视口的比例**，不是某个像素值，也不依赖随机抽到的题长短：
  // 整改前 320×568 的考试页只剩 24%（138px）；整改后 43%。
  test("320×568 考试页：题卡可视高度不低于视口的 38%", async ({ page }) => {
    await seed(page);
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/exam");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await settleFrames(page);

    const m = await page.evaluate(() => {
      const q = document.querySelector(".md-q") as HTMLElement | null;
      const bars = Array.from(document.querySelectorAll(".md-bar")).filter(
        (b) => getComputedStyle(b).display !== "none" && getComputedStyle(b).position === "fixed",
      );
      const barTop = bars.length ? Math.min(...bars.map((b) => b.getBoundingClientRect().top)) : innerHeight;
      return {
        vh: innerHeight,
        qTop: q ? q.getBoundingClientRect().top : -1,
        barTop,
        bars: bars.length,
      };
    });
    expect(m.bars, "没找到固定底栏，用例失去意义").toBeGreaterThan(0);
    expect(m.qTop, "没找到题卡").toBeGreaterThan(0);
    const visible = m.barTop - m.qTop;
    expect(
      visible / m.vh,
      `题卡在顶栏与底栏之间只剩 ${Math.round(visible)}px（视口 ${m.vh}px）：页头 / 底栏又长高了`,
    ).toBeGreaterThanOrEqual(0.38);
  });

  // 练习页：底栏已改为页内面板（不再 fixed 压住题卡），契约换成「页头不能把题卡挤出首屏」：
  // 题卡顶边落在视口 60% 以内，第一屏至少要能看到题干与首个选项。
  test("320×568 练习页：题卡顶边不晚于视口的 60%", async ({ page }) => {
    await seed(page);
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/practice?bank=A");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await settleFrames(page);

    const m = await page.evaluate(() => {
      const q = document.querySelector(".md-q") as HTMLElement | null;
      return {
        vh: innerHeight,
        qTop: q ? q.getBoundingClientRect().top : -1,
      };
    });
    expect(m.qTop, "没找到题卡").toBeGreaterThan(0);
    expect(
      m.qTop / m.vh,
      `题卡顶边落在视口 ${Math.round((m.qTop / m.vh) * 100)}% 处（视口 ${m.vh}px）：页头又长高了`,
    ).toBeLessThanOrEqual(0.6);
  });

  /** 在练习页作答当前题：选一个选项 + 点底栏主色「提交答案」。 */
  async function answerCurrentQuestion(page: Page) {
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await page.locator("main .md-opt").first().click();
    const submit = page.getByRole("button", { name: "提交答案" });
    await expect(submit).toBeEnabled();
    await submit.click();
  }

  // 底栏是页内面板（所有宽度都在题卡下方）：桌面档确认它可见、且答完题后主色「下一题」可用。
  // （旧版 ≥900 是「底栏隐藏 + 两侧圆钮 + 浮钮」，随 1:1 还原一并移除。）
  for (const width of [1024, 900]) {
    test(`≥900（${width}px）：页内底栏的「下一题」是答完题后的出口`, async ({ page }) => {
      await seed(page);
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript(() => {
        localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
      });
      await page.goto("/practice?bank=A");
      const foot = page.locator(".md-practice-foot");
      await expect(foot).toBeVisible();
      await answerCurrentQuestion(page);
      const next = foot.getByRole("button", { name: "下一题" });
      await next.click();
      // 设计板式样题卡头部：左「分类 / Q 02」。
      await expect(page.getByText(/\/ Q 02$/)).toBeVisible();
    });
  }
});

// ---------------------------------------------------------------------------------------------
// 阅读页的流体正文（`docs/ui/modern.md` §2.3「正文分两档」）。
//
// 回归对象（`crates/app/style/modern/{tokens,kit}.css`）：
//   ① 阅读正文 `--md-text-prose` 随视口**连续**放大：360 → 15、≥1200 → 17.5；
//   ② 行宽 `--md-measure` 用 `em`，所以「每行字数」不随视口变 ——
//      它要是写成 px，宽屏上字号变大、每行字数跟着涨，等于没约束。
//
// 判据只认几何与计算样式：换成别的单位 / 别的断点实现，只要这两个关系成立就不该红。
// ---------------------------------------------------------------------------------------------
test.describe("现代风阅读页（流体正文）", () => {
  test("正文字号随视口放大，每行字数恒定", async ({ page }) => {
    await seed(page);
    await page.goto("/remote");
    await expect(page.locator(".md-article .md-panel").first()).toBeVisible();
    await settleFrames(page);

    const measure = async (width: number) => {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      return page.evaluate(() => {
        const host = document.querySelector(".md-article-page") as HTMLElement | null;
        if (!host) throw new Error("阅读页容器不存在");
        // 列表项是成段文本里最稳定的一类：段落来自知识库正文，条目数不固定。
        const seg = document.querySelector(".md-article .md-bullets li") as HTMLElement | null;
        const segCs = seg ? getComputedStyle(seg) : null;
        const rect = seg?.getBoundingClientRect();
        return {
          font: parseFloat(getComputedStyle(host).fontSize),
          // 每行能放几个汉字：宽度 / 字号（汉字方块的宽就是 1em）。
          charsPerLine: rect && segCs ? Math.round(rect.width / parseFloat(segCs.fontSize)) : null,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
    };

    const phone = await measure(360);
    const desktop = await measure(1440);

    expect(phone.overflowX || desktop.overflowX, "阅读页出现横向滚动").toBe(false);
    // 手机落到下限，桌面接近上限；两端都要在「正文档」的范围内。
    expect(phone.font, "手机上的阅读正文低于 15").toBeGreaterThanOrEqual(15);
    expect(phone.font, "手机上的阅读正文不该超过 16").toBeLessThanOrEqual(16);
    expect(desktop.font, "桌面上的阅读正文没放大").toBeGreaterThan(phone.font);
    expect(desktop.font, "桌面上的阅读正文超过 17.5").toBeLessThanOrEqual(17.6);

    // 行宽上限 36em（约 36 个汉字）。手机上屏幕本来就窄，36em 落不到地，
    // 每行字数由视口决定；桌面上才能量到 measure 本身 —— 这条断言只在桌面上成立。
    expect(phone.charsPerLine, "手机上没量到成段文本").not.toBeNull();
    expect(desktop.charsPerLine, "桌面上没量到成段文本").not.toBeNull();
    expect(
      desktop.charsPerLine!,
      `桌面正文行宽跑出了 32~40 字（实际 ${desktop.charsPerLine}）`,
    ).toBeGreaterThanOrEqual(32);
    expect(
      desktop.charsPerLine!,
      `桌面正文行宽跑出了 32~40 字（实际 ${desktop.charsPerLine}）`,
    ).toBeLessThanOrEqual(40);
    // 手机上没有被 measure 压窄（压窄就成了「窄栏」，屏幕宽度还没用完）。
    expect(
      phone.charsPerLine!,
      `手机正文被行宽上限压窄了（实际 ${phone.charsPerLine} 字/行）`,
    ).toBeLessThanOrEqual(desktop.charsPerLine!);
  });
});
// ---------------------------------------------------------------------------------------------
// 触屏触控目标。
//
// 回归对象：`kit.css` 的 `@media (pointer: coarse)` 段。非按钮目标按「族」抬到 44，
// 而历史上是逐个类列举 —— 新增控件（chip-sm / quiz-opt / link-row / switch / x-toggle）
// 不会自动被覆盖，28~38px 的目标在拇指下只能靠猜。**按钮例外**：Button 保持设计高度，
// 只要求 24×24（`docs/ui/decisions.md` D5）。
//
// 白名单（都不该按 44 要求）：
//   · `.md-btn` / `.md-icon-btn` / 关闭键 / 顶栏图标按钮：按钮保持设计高度，≥24 即可；
//   · `.md-chip` / `.md-chip-sm`：胶囊也**不随触屏抬档**（30 / 密集 28，都 ≥24）——一屏 6–10 颗时
//     抬到 44 会整条筛选行翻倍，挤掉下面的列表（2026-12 全站统一，见 `docs/ui/modern.md`）；
//   · `.md-footer-link`：页脚文字链接同理不抬到 44（44 + 6 的列间距会把手机上的三列入口拉成
//     50px 行距），列内保持 28px 紧凑行高、底栏 ≥24，命中区仍满足 WCAG 2.5.8 的 24×24；
//   · `.md-footnote`：视觉是行内小字，命中区由 `::after` 撑到 44，`getBoundingClientRect` 量不到；
//   · 段落 / 列表里的行内链接：WCAG 2.5.8 的行内例外。
// ---------------------------------------------------------------------------------------------
test.describe("触屏触控目标", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("代表页面的非按钮可点元素最小边不小于 44", async ({ page }) => {
    await seed(page);
    const routes = ["/", "/browse", "/glossary", "/practice", "/exam", "/cards"];
    const offenders: string[] = [];
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
      await settleFrames(page);
      if (route === "/browse") {
        // 窄屏的分类在抽屉里：开抽屉 → 选一个题型，子类行才渲染（默认视图只有题型）。
        await page.locator(".md-drawer-fab").click();
        // 抽屉是「下一个任务」才挂上的（推迟开是为了躲开 pointerup 之后那个 click），
        // 所以这里必须等面板出现再数按钮。
        await expect(page.locator(".md-sheet-panel")).toBeVisible();
        const type = page.locator(".md-sheet .md-dir-item").first();
        if ((await type.count()) > 0) {
          await type.click();
          await settleFrames(page);
        } else {
          throw new Error("题库浏览的分类抽屉没渲染出题型，用例的覆盖面不成立");
        }
      }
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        for (const el of document.querySelectorAll("button, a[href], [role=button], summary")) {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.1) continue;
          if (r.width <= 2 || r.height <= 2) continue;
          // 按钮与胶囊的可见高度只由设计档决定（`docs/ui/decisions.md` D5）：只要求
          // WCAG 2.5.8 的 24×24，不按 44 检查。其余非按钮目标（行 / 页签）仍是 44。
          if (
            el.matches(
              ".md-btn, .md-icon-btn, .md-icon-btn-xs, .md-dialog-close, .md-frame-search, .md-frame-gear, .md-input-clear, .md-chip, .md-chip-x, .md-step-btn, .md-toast-close, .md-footer-link, .md-gloss-hit, .md-gloss-jump",
            )
          ) {
            if (r.width >= 24 && r.height >= 24) continue;
          }
          // `.md-switch` 是 48×26 的 `<button role="switch">`：命中区由 `.md-switch::after`
          // 在边框外补到 44（`10-narrow.css`），所以量伪元素而不是放宽按钮档 ——
          // 伪元素没了或缩水，这里仍会红。
          if (el.matches(".md-switch")) {
            const after = getComputedStyle(el, "::after");
            if (parseFloat(after.width) >= 44 && parseFloat(after.height) >= 44) continue;
          }
          if (r.width >= 44 && r.height >= 44) continue;
          // 首页 BAND 行的控件刻意保持 30px，命中区由伪元素补到 44：
          // 专门的用例「首页 BAND 行的命中区」用 `elementFromPoint` 验。
          if (el.closest(".md-home-picker")) continue;
          const cls = (el.className || "").toString();
          if (cls.includes("md-footnote")) continue;
          if (el.tagName === "A" && el.closest("p, li, dd, .md-x-body, .md-article, .md-bullets")) continue;
          const name = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 20);
          out.push(
            `${cls.split(" ").find((c) => c.startsWith("md-")) || el.tagName.toLowerCase()} ` +
              `${Math.round(r.width)}x${Math.round(r.height)}「${name}」`,
          );
        }
        return out;
      });
      offenders.push(...bad.map((b) => `${route} ${b}`));
    }
    expect(offenders, "触屏上有小于 44×44 的非按钮可点元素").toEqual([]);
  });

  // 规范：输入框与按钮同理，粗指针下也保持桌面高度（现代 40 / 32，像素 32 / 40），
  // 不抬到 44（`docs/ui/decisions.md` D5）。工作台一屏十几组参数，抬档会把面板撑长一倍；
  // 命中区仍满足 WCAG 2.5.8 的 24×24。选 /nec：两套皮肤都有数值输入。
  for (const style of ["modern", "pixel"] as const) {
    test(`输入框不随触屏抬高（${style === "modern" ? "现代风" : "像素风"}）`, async ({ page }) => {
      await page.addInitScript((s) => {
        if (window !== window.top) return;
        localStorage.setItem("ui:uiStyle", s);
        localStorage.setItem("theme", "dark");
      }, style);
      await page.goto("/nec");
      await expect(page.locator("main")).toBeVisible();
      await settleFrames(page);

      const inputs = await page.evaluate((s) => {
        // 多行文本框（textarea）本来就高，只量单行输入。
        const selector = s === "modern" ? "input.md-input" : "input.pxl-field";
        return Array.from(document.querySelectorAll<HTMLElement>(selector))
          .filter((el) => {
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 2 && r.height > 2;
          })
          .map((el) => ({
            height: Math.round(el.getBoundingClientRect().height),
            minHeight: getComputedStyle(el).minHeight,
            cls: el.className,
          }));
      }, style);
      expect(inputs.length, "页面上应有可见的输入框，否则用例测不到任何东西").toBeGreaterThan(0);
      const lifted = inputs.filter((i) => i.height > 40 || i.minHeight === "44px");
      expect(lifted, "触屏上输入框不应被抬到 44").toEqual([]);
    });
  }

  // 规范：按钮高度只由 `Size` 档决定，不随移动端 / 粗指针抬高（`docs/ui/decisions.md` D5）。
  // 两套皮肤各跑一遍：现代 `.md-btn` 30/32/40/48，像素 `.pxl-btn` 24/32/40/48。
  for (const style of ["modern", "pixel"] as const) {
    test(`按钮不随触屏抬高（${style === "modern" ? "现代风" : "像素风"}）`, async ({ page }) => {
      await page.addInitScript((s) => {
        if (window !== window.top) return;
        localStorage.setItem("ui:uiStyle", s);
        localStorage.setItem("theme", "dark");
      }, style);
      await page.goto("/");
      await expect(page.locator("main")).toBeVisible();
      await settleFrames(page);

      const buttons = await page.evaluate((s) => {
        const selector = s === "modern" ? ".md-btn:not(.md-btn-wrap)" : ".pxl-btn";
        return Array.from(document.querySelectorAll<HTMLElement>(selector))
          .filter((el) => {
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 2 && r.height > 2;
          })
          .map((el) => ({
            height: Math.round(el.getBoundingClientRect().height),
            minHeight: getComputedStyle(el).minHeight,
            cls: el.className,
          }));
      }, style);

      expect(buttons.length, "首页没有可测的按钮").toBeGreaterThan(0);
      const allowed = style === "modern" ? [30, 32, 40, 48] : [24, 32, 40, 48];
      for (const b of buttons) {
        expect(b.minHeight, `「${b.cls}」的 min-height 被粗指针抬高了`).not.toBe("44px");
        expect(allowed, `「${b.cls}」高 ${b.height}px，不是设计档位`).toContain(b.height);
      }
    });
  }

  // 首页 BAND 行（类别键 / 版本下拉 / 刷新）可见高度保持紧凑（30）：
  // 抬到 44 会把一行小标签撑成一排表单。命中区靠 `::after` 上下各补 7px 撑到 44，
  // 伪元素量不到 rect，所以用 `elementFromPoint` 在控件上 / 下沿外 6px 取点，命中的必须是控件自己。
  test("首页 BAND 行的命中区：可见高度保持紧凑，上下沿外 6px 仍点得到它", async ({ page }) => {
    await seed(page);
    await page.goto("/");
    const controls = page.locator(
      '.md-home-picker .md-chip, .md-home-picker button[role="combobox"], .md-home-picker-refresh',
    );
    await expect(controls.first()).toBeVisible({ timeout: 30_000 });
    await settleFrames(page);

    const rows = await controls.evaluateAll((els) =>
      els.map((el) => {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        const b = el.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        const hit = (y: number) => {
          const top = document.elementFromPoint(cx, y);
          return !!top && (el === top || el.contains(top));
        };
        return {
          name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 16),
          height: Math.round(b.height),
          above: hit(b.top - 6),
          below: hit(b.bottom + 6),
        };
      }),
    );
    expect(rows.length, "BAND 行没找到控件").toBeGreaterThanOrEqual(3);
    for (const r of rows) {
      expect(r.height, `「${r.name}」可见高度应保持紧凑（30）`).toBeLessThanOrEqual(34);
      expect(r.above, `「${r.name}」上沿外 6px 点不到它：命中区没撑到 44`).toBe(true);
      expect(r.below, `「${r.name}」下沿外 6px 点不到它：命中区没撑到 44`).toBe(true);
    }
  });

  // 第二轮补的几族。上面那条用 `getBoundingClientRect` 量元素本身，
  // 量不到「靠伪元素撑命中区」的勾选框，也不扫勾选行 / 页签 / 页脚链接 / 滑杆 —— 单独点名。
  // 判据：整行 / 整条的**高度** ≥ 44；裸勾选框用 `elementFromPoint` 在框外 10px 处取点，
  // 命中的必须是它自己或包着它的 `label`（两种都能让一次点击切换勾选）。
  for (const style of ["modern", "pixel"] as const) {
    test(`第二轮补的触控目标（${style === "modern" ? "现代风" : "像素风"}）`, async ({ page }) => {
      await page.addInitScript((s) => {
        if (window !== window.top) return;
        localStorage.setItem("ui:uiStyle", s);
        localStorage.setItem("theme", "light");
      }, style);
      const sel = style === "modern"
        ? { check: "button.md-check", row: ".md-check-row", tab: ".md-morse-channel" }
        : { check: "button.pxl-check", row: "label.cursor-pointer", tab: ".pxl-tab" };
      const bad: string[] = [];

      const measure = async (route: string, what: Record<string, string>) => {
        await page.goto(route);
        await expect(page.locator("main")).toBeVisible();
        if (route === "/morse") {
          await expect(page.locator(what.页签)).toHaveCount(4);
          await expect(page.locator(what.滑杆).first()).toBeVisible();
        }
        await settleFrames(page);
        const r = await page.evaluate((w) => {
          const out: string[] = [];
          const tall = (selector: string, label: string) => {
            for (const el of document.querySelectorAll(selector)) {
              const b = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              if (cs.display === "none" || b.width <= 2 || b.height <= 2) continue;
              if (b.height < 43.5) out.push(`${label} 高 ${Math.round(b.height)}`);
            }
          };
          for (const [label, selector] of Object.entries(w)) tall(selector, label);
          // 裸勾选框：框外 14px 的点必须落在它自己或包着它的 label 里。
          return out;
        }, what);
        bad.push(...r.map((x) => `${route} ${x}`));
      };

      await measure("/log", { 勾选行: sel.row });
      await measure("/morse", { 页签: sel.tab, 滑杆: "input[type=range]" });

      // 勾选框命中区
      await page.goto("/log");
      await expect(page.locator("main")).toBeVisible();
      const hit = await page.evaluate((cs) => {
        const c = document.querySelector(cs) as HTMLElement | null;
        if (!c) return { found: false, ok: false };
        c.scrollIntoView({ block: "center", behavior: "instant" });
        const b = c.getBoundingClientRect();
        // 取框外 10px：命中区（16 + 2×14 = 44）的最外缘恰好是 14px，边界上的点不稳定，
        // 10px 是真实拇指会落的位置，且仍在 44×44 之内。
        const pts = [
          [b.left - 10, b.top + b.height / 2],
          [b.right + 10, b.top + b.height / 2],
          [b.left + b.width / 2, b.top - 10],
          [b.left + b.width / 2, b.bottom + 10],
        ];
        const ok = pts.every(([x, y]) => {
          const el = document.elementFromPoint(x, y);
          return !!el && (c.contains(el) || !!el.closest("label")?.contains(c));
        });
        return { found: true, ok };
      }, sel.check);
      expect(hit.found, "没找到勾选框，用例失去意义").toBe(true);
      expect(hit.ok, "勾选框周围 10px 的点没有落在它（或它的 label）里：命中区不到 44×44").toBe(true);

      if (style === "modern") {
        // 胶囊不随触屏抬档：默认 30、密集 28，都 ≥ WCAG 2.5.8 的 24。
        await page.goto("/practice");
        await expect(page.locator("main")).toBeVisible();
        await settleFrames(page);
        const chips = await page.evaluate(() =>
          Array.from(document.querySelectorAll<HTMLElement>(".md-chip")).map((el) => ({
            h: Math.round(el.getBoundingClientRect().height),
            sm: el.classList.contains("md-chip-sm"),
          })),
        );
        expect(chips.length, "练习页没有可测的胶囊").toBeGreaterThan(0);
        for (const c of chips) {
          expect(c.h, `胶囊被触屏抬高了（${c.sm ? "密集档" : "默认档"} ${c.h}px）`).toBeLessThanOrEqual(
            c.sm ? 28 : 30,
          );
          expect(c.h, `胶囊低于 WCAG 2.5.8 的 24（${c.h}px）`).toBeGreaterThanOrEqual(24);
        }

        // 页脚文字链接（列内 + 底栏）：不随触屏抬到 44 —— 44px 一行 + 6px 间距会把
        // 手机上的三列入口拉成 50px 行距、页脚拉长近一倍。保持紧凑节奏（列内 28px、
        // 列距收掉），命中区 ≥ WCAG 2.5.8 的 24×24，相邻行不得重叠。
        await page.goto("/stats");
        await expect(page.locator("footer .md-footer-link").first()).toBeVisible();
        const footerLinks = await page.evaluate(() => {
          const box = (a: Element) => {
            const r = a.getBoundingClientRect();
            return {
              x: Math.round(r.x),
              y: Math.round(r.y),
              w: Math.round(r.width),
              h: Math.round(r.height),
            };
          };
          return {
            cols: Array.from(document.querySelectorAll("footer .md-footer-col")).map((col) =>
              Array.from(col.querySelectorAll(".md-footer-link")).map(box),
            ),
            base: Array.from(document.querySelectorAll("footer .md-footer-base .md-footer-link")).map(box),
          };
        });
        const footerColLinks = footerLinks.cols.flat();
        expect(footerColLinks.length, "页脚没有链接").toBeGreaterThan(0);
        expect(footerLinks.base.length, "页脚底栏没有链接").toBeGreaterThan(0);
        for (const links of footerLinks.cols) {
          for (const [i, l] of links.entries()) {
            if (l.w < 24 || l.h < 24) bad.push(`/stats 页脚列链接 ${l.w}×${l.h}`);
            if (i === 0) continue;
            const prev = links[i - 1];
            const pitch = l.y - prev.y;
            if (pitch < prev.h - 0.5) {
              bad.push(`/stats 页脚列链接上下重叠（行距 ${pitch}，高 ${prev.h}）`);
            }
            if (pitch > 32) bad.push(`/stats 页脚列链接行距被拉大到 ${pitch}px`);
          }
        }
        for (const l of footerLinks.base) {
          if (l.w < 24 || l.h < 24) bad.push(`/stats 页脚底栏链接 ${l.w}×${l.h}`);
        }
      }

      expect(bad, "触屏上有高度不足 44 的可点行 / 页签 / 滑杆 / 胶囊").toEqual([]);
    });
  }
});

// ---------------------------------------------------------------------------------------------
// 页内菜单的悬浮按钮：能拖、位置记得住、轻点仍然开抽屉。
// 拖动判定（阈值 6px、路径累计）在 `ham_web_core::fab`，这里验的是接线。
// ---------------------------------------------------------------------------------------------
test.describe("页内菜单的悬浮按钮", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  // 真机上浏览器在 `pointerup` 之后**稍晚**才补派 click，落点按「派发那一刻指针下方的元素」
  // 重新算（Playwright 的 tap 把它们挤在同一个任务里，复现不出）。所以这里手动按真机时序
  // 建模：先发 pointerdown / pointerup，隔 `delay` 毫秒后对 `elementFromPoint` 发 click。
  // 在 `pointerup` 里就开抽屉的实现，晚到的 click 会打进抽屉行：浏览页是行间空白、
  // 工具页是某个计算器行 —— 后者会直接滚走并收起抽屉（「点悬浮按钮就触发了某个菜单」）。
  for (const route of ["/tools", "/browse"]) {
    for (const delay of [0, 60, 300]) {
      test(`轻点按钮只开抽屉，不触发抽屉里的菜单（${route}，click 晚到 ${delay}ms）`, async ({
        page,
      }) => {
        await seed(page);
        await page.goto(route);
        await expect(page.locator(".md-drawer-fab")).toBeVisible();
        const scrollBefore = await page.evaluate(() => window.scrollY);

        const landed = await page.evaluate(async (wait) => {
          const fab = document.querySelector<HTMLElement>(".md-drawer-fab")!;
          const r = fab.getBoundingClientRect();
          const x = r.left + r.width / 2;
          const y = r.top + r.height / 2;
          const pointer = {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
            pointerId: 7,
            pointerType: "touch",
            isPrimary: true,
          };
          fab.dispatchEvent(new PointerEvent("pointerdown", pointer));
          fab.dispatchEvent(new PointerEvent("pointerup", pointer));
          await new Promise((resolve) => setTimeout(resolve, wait));
          const target = document.elementFromPoint(x, y)!;
          target.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }),
          );
          return target.closest(".md-sheet") ? "in-sheet" : "outside";
        }, delay);

        expect(landed, "补派的 click 落进了抽屉（会触发一个菜单项）").toBe("outside");
        await expect(page.locator(".md-sheet-panel"), "轻点按钮没打开抽屉，或被菜单项顺手收起了").toBeVisible();
        // 没有任何菜单项被触发：页面没有被滚走、地址没有带上锚点，抽屉也没有开始收起。
        // 等有限动画播完 + 两帧，而不是赌一个毫秒数：菜单项一旦被触发，收起的退场动画
        // 会在这段时间里走完并卸载抽屉，下面再断言一次「还开着」才有意义。
        await settleFrames(page);
        await expect(page.locator(".md-sheet-panel"), "抽屉被菜单项顺手收起了").toBeVisible();
        expect(await page.evaluate(() => window.scrollY), "页面被菜单项滚走了").toBe(scrollBefore);
        expect(await page.evaluate(() => location.hash), "地址带上了菜单项的锚点").toBe("");
      });
    }
  }

  test("拖动后晚到的 click 不开抽屉，键盘激活仍然能开", async ({ page }) => {
    await seed(page);
    await page.goto("/tools");
    const fab = page.locator(".md-drawer-fab");
    await expect(fab).toBeVisible();

    await page.evaluate(async () => {
      const el = document.querySelector<HTMLElement>(".md-drawer-fab")!;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const at = (cx: number, cy: number) => ({
        bubbles: true,
        cancelable: true,
        clientX: cx,
        clientY: cy,
        pointerId: 7,
        pointerType: "touch",
        isPrimary: true,
      });
      el.dispatchEvent(new PointerEvent("pointerdown", at(x, y)));
      el.dispatchEvent(new PointerEvent("pointermove", at(x - 60, y - 140)));
      el.dispatchEvent(new PointerEvent("pointerup", at(x - 60, y - 140)));
      // 拖完之后很久才补派的 click（位置已经变了，落点仍是按钮自己）。
      await new Promise((resolve) => setTimeout(resolve, 300));
      const r2 = el.getBoundingClientRect();
      const target = document.elementFromPoint(r2.left + r2.width / 2, r2.top + r2.height / 2)!;
      target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
    });
    // 负向断言：等「该发生的都发生过了」（有限动画 + 两帧）再确认抽屉没开。
    await settleFrames(page);
    await expect(page.locator(".md-sheet-panel"), "拖动后补派的 click 把抽屉带开了").toBeHidden();

    // 键盘 Enter（`detail == 0`）不受「刚拖完」影响，照样能开。
    await fab.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".md-sheet-panel"), "键盘激活没能打开抽屉").toBeVisible();
  });

  test("拖到别处后位置还在，轻点仍能打开抽屉", async ({ page }) => {
    await seed(page);
    await page.goto("/browse");
    const fab = page.locator(".md-drawer-fab");
    await expect(fab).toBeVisible();
    const before = (await fab.boundingBox())!;

    // 按住往上左拖，位移远超 6px 的轻点阈值。
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
    await page.mouse.down();
    await page.mouse.move(before.x + before.width / 2 - 60, before.y + before.height / 2 - 140, {
      steps: 10,
    });
    await page.mouse.up();

    const after = (await fab.boundingBox())!;
    expect(Math.round(before.x - after.x), "按钮没往左移动").toBeGreaterThan(40);
    expect(Math.round(before.y - after.y), "按钮没往上移动").toBeGreaterThan(110);
    // 拖动不是轻点：不该顺手把抽屉打开。
    await expect(page.locator(".md-sheet-panel"), "拖动后不该打开抽屉").toBeHidden();
    // 位置写进了 `localStorage`，且与像素风共用同一个 key。
    const saved = await page.evaluate(() => localStorage.getItem("fab-position"));
    expect(saved, "拖动后没有持久化位置").toMatch(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/);

    // 换页 / 刷新都还在原地（同一个 key，两个皮肤共用）。
    await page.reload();
    const reloaded = (await page.locator(".md-drawer-fab").boundingBox())!;
    expect(Math.abs(reloaded.x - after.x), "刷新后横坐标丢了").toBeLessThanOrEqual(2);
    expect(Math.abs(reloaded.y - after.y), "刷新后纵坐标丢了").toBeLessThanOrEqual(2);

    // 轻点仍然开抽屉。
    await page.locator(".md-drawer-fab").click();
    await expect(page.locator(".md-sheet-panel")).toBeVisible();
  });
});

// ---------------------------------------------------------------------------------------------
// 展开子类要有入场动画：逐帧采 `opacity`，不能只看「元素出现了」。
// 只动 `opacity` / `translate`（`docs/ui/motion.md` §2.1），时长读 token。
// ---------------------------------------------------------------------------------------------
test.describe("抽屉里展开子类", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("子类入场是动画而不是瞬间出现", async ({ page }) => {
    await seed(page);
    await page.goto("/browse");
    await page.locator(".md-drawer-fab").click();
    await expect(page.locator(".md-sheet-panel")).toBeVisible();

    // 点击与采样放进同一次求值：跨一次 `await` 就错过 180ms 的动画了。
    const sampled = await page.evaluate(async () => {
      const rows = document.querySelectorAll<HTMLElement>(
        ".md-sheet .md-dir-item",
      );
      rows[0]!.click();
      // 等 Leptos 把子类节点挂上（下一帧）。
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const sub = document.querySelector<HTMLElement>(".md-dir-sub");
      if (!sub) return null;
      const style = getComputedStyle(sub);
      const opacities: number[] = [];
      for (let i = 0; i < 14; i += 1) {
        opacities.push(Number(getComputedStyle(sub).opacity));
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return {
        opacities,
        name: style.animationName,
        duration: style.animationDuration,
        property: style.transitionProperty,
      };
    });

    expect(sampled, "选了题型后没有渲染子类").not.toBeNull();
    expect(sampled!.name, "子类入场不是动画").toBe("md-float-in");
    // 时长走 token（`--md-dur` = 180ms），不是手写魔法值。
    expect(sampled!.duration, "入场时长没走 `--md-dur`").toBe("0.18s");
    // 逐帧采样：起始帧是半透明的，末帧（180ms 后）完全不透明。
    expect(Math.min(...sampled!.opacities), "起始帧就不是半透明，说明没有动画").toBeLessThan(0.9);
    expect(Math.max(...sampled!.opacities), "末帧没有回到完全不透明").toBeGreaterThan(0.95);
  });

  test("减少动态效果下同一条入场被压到 1ms", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await seed(page);
    await page.goto("/browse");
    await page.locator(".md-drawer-fab").click();
    await expect(page.locator(".md-sheet-panel")).toBeVisible();

    const duration = await page.evaluate(async () => {
      const rows = document.querySelectorAll<HTMLElement>(
        ".md-sheet .md-dir-item",
      );
      rows[0]!.click();
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const sub = document.querySelector<HTMLElement>(".md-dir-sub");
      return sub ? getComputedStyle(sub).animationDuration : null;
    });
    // `.md-sheet *` 在 tokens.css 的 reduce 名单里（像素风 motion.css 的全局兜底会把它
    // 再压到 0.01ms）；漏登记时这里会是 0.18s。
    const ms = Number((duration ?? "").replace("s", "")) * 1000;
    expect(ms, `减少动态效果没有压掉子类入场（${duration}）`).toBeLessThanOrEqual(1);
  });
});

// 现代风练习页的「显式提交」语义：选择不算作答，只有点过「提交答案」的题才判分、才计入统计。
// 第一题是多选（A、C 正确，带解析正文），本组用例都落在它身上。
test.describe("现代风练习页：显式提交", () => {
  async function openPractice(page: Page) {
    await seed(page);
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.goto("/practice?bank=A");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await settleFrames(page);
  }

  test("选了不提交就切题：不计入本场统计；提交后才计入", async ({ page }) => {
    await openPractice(page);
    // S 表下面的「距 S9 还差…」说明只在本场有统计时出现。
    const gap = page.locator(".md-rig-meter .md-practice-rig-note");
    await expect(gap).toHaveCount(0);

    await page.locator("main .md-opt").first().click();
    const foot = page.locator(".md-practice-foot");
    await foot.getByRole("button", { name: "下一题" }).click();
    await expect(page.getByText(/\/ Q 02$/)).toBeVisible();
    await expect(gap, "没提交就离开的题不该计入统计").toHaveCount(0);

    // 回到第一题：选择还在，但仍是未提交；提交后离开才计入。
    await foot.getByRole("button", { name: "上一题" }).click();
    await expect(page.getByText(/\/ Q 01$/)).toBeVisible();
    await expect(page.locator("main .md-opt-sel").first()).toBeVisible();
    await page.getByRole("button", { name: "提交答案" }).click();
    await foot.getByRole("button", { name: "下一题" }).click();
    await expect(page.getByText(/\/ Q 02$/)).toBeVisible();
    await expect(gap, "提交过的题离开后应计入统计").toHaveCount(1);
  });

  test("提交后焦点交给解析卡；改选回到未提交；翻回已提交的题仍是判分态", async ({ page }) => {
    await openPractice(page);
    const opts = page.locator("main .md-opt");
    const submit = page.getByRole("button", { name: "提交答案" });
    const foot = page.locator(".md-practice-foot");

    await opts.first().click();
    await submit.click();
    await expect(page.locator(".md-expl")).toBeVisible();
    // 提交按钮此时已置灰：焦点不能掉到 body，读屏要顺势读到判分结论。
    await expect(page.locator(".md-expl")).toBeFocused();

    // 改选 → 回到未提交：解析卡消失、提交键重新可点。
    await opts.nth(1).click();
    await expect(page.locator(".md-expl")).toHaveCount(0);
    await expect(submit).toBeEnabled();

    // 重新提交 → 切走再翻回来，仍是判分态（按题绑定，不靠切题时清标志）。
    await submit.click();
    await expect(page.locator(".md-expl")).toBeVisible();
    await foot.getByRole("button", { name: "下一题" }).click();
    await expect(page.locator(".md-expl")).toHaveCount(0);
    await foot.getByRole("button", { name: "上一题" }).click();
    await expect(page.locator(".md-expl")).toBeVisible();
  });

  test("关掉「显示答案解析」后仍有判分标题行，只收起解析正文", async ({ page }) => {
    await openPractice(page);
    await page.locator("main .md-opt").first().click();
    await page.getByRole("button", { name: "提交答案" }).click();
    await expect(page.locator(".md-expl .md-label")).toBeVisible();
    await expect(page.locator(".md-expl-note"), "首题带解析正文，用例才有意义").toBeVisible();

    await page.locator(".md-rig-actions .md-icon-btn").click();
    await page.getByRole("switch", { name: "显示答案解析" }).click();
    await page.keyboard.press("Escape");

    await expect(page.locator(".md-expl .md-label"), "判分标题行是唯一的文字版结论").toBeVisible();
    await expect(page.locator(".md-expl-note")).toHaveCount(0);
  });

  test("旋钮：Home / End / PageDown 跳题，滚轮只在旋钮拿着焦点时接管", async ({ page }) => {
    await openPractice(page);
    const knob = page.locator(".md-knob");
    const now = async () => Number(await knob.getAttribute("aria-valuenow"));
    const total = Number(await knob.getAttribute("aria-valuemax"));

    // 没聚焦时滚轮不接管：指针路过旋钮，页面照常滚动，题序不变。
    await knob.hover();
    await page.mouse.wheel(0, 120);
    await expect.poll(now).toBe(1);

    await knob.focus();
    await page.keyboard.press("End");
    await expect.poll(now).toBe(total);
    await page.keyboard.press("PageDown");
    await expect.poll(now).toBe(total - 10);
    await page.keyboard.press("Home");
    await expect.poll(now).toBe(1);
    await expect(knob).toHaveAttribute("aria-valuetext", /^Q 01\/\d{3}$/);
  });
});

// 全站题卡只有一个来源：练习 / 对战 / 每日挑战 / 闪卡 / 听题必须量到同一组几何。
// 曾经 `.md-practice .md-q` / `.md-exam .md-q` 各写一份，对战与每日挑战落在旧卡
// （24px 内距、18px 选项、旧卡头 + 朗读按钮），同一道题在不同路由上长得不一样。
test("现代风：所有做题页共用同一张题卡（卡头、内距、字号一致）", async ({ page }) => {
  await seed(page);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
  });

  const metrics = () =>
    page.evaluate(() => {
      const card = document.querySelector("main .md-q") as HTMLElement | null;
      if (!card) throw new Error("没有题卡");
      const header = card.querySelector('[data-slot="card-header"]') as HTMLElement;
      const content = card.querySelector('[data-slot="card-content"]') as HTMLElement;
      const stem = card.querySelector('[data-slot="question-stem"]') as HTMLElement;
      const opt = card.querySelector(".md-opt") as HTMLElement;
      const optText = card.querySelector(
        '[data-slot="option-text"], .md-opt > label',
      ) as HTMLElement;
      const title = card.querySelector('[data-slot="card-title"]') as HTMLElement;
      const kids = Array.from(title.children) as HTMLElement[];
      const cs = (el: HTMLElement) => getComputedStyle(el);
      const tops = kids.map((k) => Math.round(k.getBoundingClientRect().top));
      return {
        cardPad: cs(card).padding,
        cardGap: cs(card).gap,
        headerPad: cs(header).padding,
        contentPad: cs(content).padding,
        stemFont: cs(stem).fontSize,
        stemWeight: cs(stem).fontWeight,
        optFont: cs(optText).fontSize,
        optRadius: cs(opt).borderRadius,
        headKids: kids.length,
        headInline: tops.length > 0 ? Math.max(...tops) - Math.min(...tops) < 12 : false,
        speaker: !!card.querySelector('[data-slot="card-action"]'),
        headText: kids.map((k) => (k.textContent ?? "").trim()),
      };
    });

  const open = async (url: string, start?: () => Promise<void>) => {
    await page.goto(url);
    if (start) await start();
    await expect(page.locator("main .md-q").first()).toBeVisible();
    await settleFrames(page);
    return metrics();
  };

  const practice = await open("/practice?bank=A");
  const battle = await open("/battle?bank=A&stage=%E6%B3%95%E8%A7%84");
  const daily = await open("/daily-challenge", async () => {
    await page.getByRole("button", { name: "开始挑战" }).click();
  });
  const flashcards = await open("/flashcards");
  const listen = await open("/listen");

  const geometry = (m: Awaited<ReturnType<typeof metrics>>) => ({
    cardPad: m.cardPad,
    cardGap: m.cardGap,
    headerPad: m.headerPad,
    contentPad: m.contentPad,
    stemFont: m.stemFont,
    stemWeight: m.stemWeight,
    optFont: m.optFont,
    optRadius: m.optRadius,
    headKids: m.headKids,
    headInline: m.headInline,
    speaker: m.speaker,
  });
  for (const [name, m] of Object.entries({ battle, daily, flashcards, listen })) {
    expect(geometry(m), `${name} 的题卡几何与练习页不一致`).toEqual(geometry(practice));
  }
  expect(practice.headKids, "卡头应恰好两件：分类 / Q 题号 + 题库类别 · 题型").toBe(2);
  expect(practice.speaker, "现代风卡头不渲染朗读按钮").toBe(false);
  expect(practice.headInline, "卡头两件必须在同一行").toBe(true);
  expect(practice.headText.every((t) => t.length > 0), "卡头两件都不能是空标签").toBe(true);

  // 对战判分后挂的是同一张结果卡（不是旧的折叠解析卡）。
  await open("/battle?bank=A&stage=%E6%B3%95%E8%A7%84");
  await page.locator("main .md-opt").first().click();
  await page.getByRole("button", { name: "发射" }).click();
  await expect(page.locator("main .md-expl")).toBeVisible();
  await expect(page.locator("main .md-expl .md-label")).toHaveText(/判对|判错/);

  // 三个回归点：原生控件必须整颗藏掉、结果卡与题卡之间要有块距、对战页不能再残留 pxl-*（像素字体）。
  const after = await page.evaluate(() => {
    const card = document.querySelector("main .md-q") as HTMLElement;
    const result = document.querySelector("main .md-expl") as HTMLElement;
    const input = document.querySelector("main .md-opt .md-opt-input") as HTMLElement;
    const feedback = document.querySelector("main .md-feedback span") as HTMLElement;
    const cs = (el: Element) => getComputedStyle(el);
    const box = input.getBoundingClientRect();
    return {
      inputOpacity: cs(input).opacity,
      inputSize: Math.max(box.width, box.height),
      resultGap: Math.round(result.getBoundingClientRect().top - card.getBoundingClientRect().bottom),
      pixelNodes: document.querySelectorAll('main [class*="pxl-"]').length,
      feedbackFont: cs(feedback).fontFamily,
    };
  });
  expect(after.inputOpacity, "选项行里隐藏的原生控件不应再画出来").toBe("0");
  expect(after.inputSize, "隐藏控件的盒尺寸应收到 1px 级").toBeLessThanOrEqual(4);
  expect(after.resultGap, "结果卡与题卡之间没有块距").toBeGreaterThanOrEqual(8);
  expect(after.pixelNodes, "现代风对战不应残留 pxl-* 类").toBe(0);
  expect(after.feedbackFont, "对战斗反馈不该用像素字体").not.toMatch(/Press Start|Silkscreen/i);
});

// 专题自测是另一张紧凑题卡（`.md-quiz`），同一类「判分文字贴住选项」的问题也要守住。
test("现代风专题自测：判分文字与选项之间有块距，且不混入像素字体", async ({ page }) => {
  await seed(page);
  await page.goto("/regulations");
  const quiz = page.locator("section", {
    has: page.getByRole("heading", { name: /自测 3 题/ }),
  });
  await expect(quiz).toBeVisible();
  await quiz.getByRole("button").first().click();

  const m = await quiz.evaluate((el) => {
    const first = el.querySelector(".md-quiz");
    const opts = first?.querySelectorAll(".md-quiz-opt") ?? [];
    const verdict = first?.querySelector(".md-quiz-verdict");
    return {
      gap:
        verdict && opts.length > 0
          ? Math.round(
              verdict.getBoundingClientRect().top -
                opts[opts.length - 1].getBoundingClientRect().bottom,
            )
          : null,
      pixelNodes: el.querySelectorAll('[class*="pxl-"]').length,
    };
  });
  expect(m.gap, "没量到判分文字").not.toBeNull();
  expect(m.gap!, "判分文字贴住了最后一个选项").toBeGreaterThanOrEqual(6);
  expect(m.pixelNodes, "现代风专题自测不应混入 pxl-* 类").toBe(0);
});

// 揭晓不能重建题卡：条件若直接读信号写在外层视图闭包里，闪卡点「显示答案」时整张卡连同
// 动画一起重来（键盘焦点也跟着丢）。给题卡节点打个标记，揭晓后标记还在才算没重建。
// 同时量一下结果卡与题卡的块距：父容器 `space-y-3` 与 `.md-q` 自带下边距不能叠成两倍。
test("现代风闪卡：揭晓不重建题卡，结果卡与题卡块距不叠加", async ({ page }) => {
  await seed(page);
  await page.goto("/flashcards");
  const card = page.locator("main .md-q").first();
  await expect(card).toBeVisible();
  await card.evaluate((el) => {
    (el as HTMLElement & { __mark?: number }).__mark = 1;
  });

  await page.getByRole("button", { name: "显示答案" }).click();
  await expect(page.locator("main .md-expl")).toBeVisible();
  // 等入场动画（md-expl-rise 8px 上移）走完再量间距：动画中量 `getBoundingClientRect`
  // 会带着位移，把 12px 的真实块距量成 20px。
  await page.locator("main .md-expl").evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  );

  const after = await page.evaluate(() => {
    const q = document.querySelector("main .md-q") as (HTMLElement & { __mark?: number }) | null;
    const result = document.querySelector("main .md-expl") as HTMLElement;
    return {
      kept: q?.__mark === 1,
      gap: Math.round(result.getBoundingClientRect().top - q!.getBoundingClientRect().bottom),
    };
  });
  expect(after.kept, "揭晓后题卡被销毁重建了").toBe(true);
  expect(after.gap, "结果卡与题卡块距不对（应为 12px，叠加会到 24px）").toBeGreaterThanOrEqual(8);
  expect(after.gap, "结果卡与题卡块距叠加了").toBeLessThanOrEqual(16);
});

// 减弱动效下飘字不能停在可见态：它靠动画终态的 `opacity: 0` 收场，
// 若降级成 `animation: none` 就会一直挂到下一次命中。
test.describe("现代风对战：减弱动效", () => {
  test.use({ reducedMotion: "reduce" });

  test("伤害飘字用原地淡出收场，不残留", async ({ page }) => {
    await seed(page);
    await page.goto("/battle?bank=A&stage=%E6%B3%95%E8%A7%84");
    await page.locator("main .md-opt").first().click();
    await page.getByRole("button", { name: "发射" }).click();

    const float = page.locator("main .md-damage-float").first();
    await expect(float).toBeAttached();
    await expect
      .poll(() => float.evaluate((el) => getComputedStyle(el).animationName))
      .toBe("md-damage-fade");
    await expect
      .poll(() => float.evaluate((el) => getComputedStyle(el).opacity), { timeout: 3000 })
      .toBe("0");
  });
});

// 闪卡与听题没有占住底边的操作条，不进 `quiz` 形态：窄屏要保留底部 dock 才有导航入口。
test("现代风闪卡 / 听题：不收起底部 dock（不是 quiz 形态）", async ({ page }) => {
  await seed(page);
  for (const path of ["/flashcards", "/listen"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    const mode = await page.evaluate(() => document.body.getAttribute("data-page-mode"));
    expect(mode, `${path} 不该声明 data-page-mode`).toBeNull();
  }
});
