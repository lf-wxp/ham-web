import type { Page } from "@playwright/test";
import { expect, settleFrames, test } from "./fixtures";

// 布局一致性回归：结构页头、现代风页头不吸顶、尺度收敛、首屏入口。
// 判据写在各用例里；现行的页头 / 尺度规则见 `docs/ui/modern.md`。

async function seed(page: Page) {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
  });
}

test("迁移页都有结构页头（标题 + 副标题 + data-page-head）", async ({ page }) => {
  await seed(page);
  // 全站同一种页头（`ModernPageHead` 的紧凑版式）：迁移页与桥接页都走它，
  // 标题 / 说明 / 操作区的结构契约一致。
  for (const url of ["/glossary", "/rst", "/log", "/tools", "/reference", "/bookmarks", "/browse"]) {
    await page.goto(url);
    const head = page.locator("header[data-page-head]").first();
    await expect(head, `${url} 缺少结构页头`).toBeVisible();
    await expect(head.locator("h1"), `${url} 页头缺 h1`).not.toBeEmpty();
    await expect(head.locator("p.md-lede"), `${url} 页头缺副标题`).toHaveCount(1);
  }
});

test("桥接页与迁移页用同一个页头组件，且不吸顶", async ({ page }) => {
  await seed(page);
  // `PageHeader` 在现代风下直接派发到 `ModernPageHead`：桥接页也长这样。
  for (const url of ["/regulations", "/radio-law"]) {
    await page.goto(url);
    const header = page.locator("header[data-page-head]");
    await expect(header, `${url} 缺少结构页头`).toBeVisible();
    await expect(header).toHaveCSS("position", "static");
  }
});

test("同层级页面的首块内容起点一致（差值 ≤ 8px）", async ({ page }) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  const top = async (url: string) => {
    await page.goto(url);
    await page.waitForTimeout(400);
    return page.evaluate(() => {
      const main = document.querySelector("#main-content") as HTMLElement;
      const first = main.querySelector(
        ".md-page > *:not(header), .max-w-5xl.space-y-6 > *",
      ) as HTMLElement | null;
      return first ? Math.round(first.getBoundingClientRect().top + window.scrollY) : -1;
    });
  };
  // 题库浏览页头还在，只是版式更紧凑（首块是「页头 + 筛选面板」的组合，起点口径与其它页不可比）；
  // 用没有眉标 / 范围说明的迁移页（`/reference`）与桥接页（`/regulations`）作代表 —— 带眉标的
  // 设计板页头（如 `/glossary` 的 115px、`/radio-law` 的书脊页头）按设计稿更高，不参与这条同高对照。
  const migrated = await top("/reference");
  const bridged = await top("/regulations");
  // 取不到首块时两页都返回 -1，差值为 0 会「通过」：先证明两页都真的量到了。
  expect(migrated, "/reference 没找到首块内容").toBeGreaterThan(0);
  expect(bridged, "/regulations 没找到首块内容").toBeGreaterThan(0);
  expect(Math.abs(migrated - bridged), `${migrated} vs ${bridged}`).toBeLessThanOrEqual(8);

  // 带眉标 / 范围说明的术语表页头更高，但固定顶栏下沿到页头的起点仍与全站同源（`--md-page-top`）。
  await page.addInitScript(() => {
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });
  const topOf = async (url: string, selector: string) => {
    await page.goto(url);
    await page.waitForTimeout(400);
    return page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1;
    }, selector);
  };
  const referenceHead = await topOf("/reference", "header[data-page-head]");
  expect(referenceHead, "/reference 没找到页头").toBeGreaterThan(0);
  for (const [label, url, selector] of [
    ["/glossary 页头", "/glossary", "header[data-page-head]"],
    ["/prefixes 页头", "/prefixes", "header[data-page-head]"],
    ["/rst 页头", "/rst", "header[data-page-head]"],
    ["/radio-law 页头", "/radio-law", "header[data-page-head]"],
    ["/practice 首块", "/practice?bank=A", ".md-practice > .max-w-5xl"],
    ["/exam 首块", "/exam", ".md-exam > .max-w-5xl"],
  ] as const) {
    const top = await topOf(url, selector);
    expect(top, `${label} 没找到目标`).toBeGreaterThan(0);
    expect(Math.abs(top - referenceHead), `${label} 顶部起点应同源：${top} vs ${referenceHead}`).toBeLessThanOrEqual(2);
  }
});

test("字号与卡片层次落在收敛后的尺度内", async ({ page }) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.goto("/");
  let size = await page.locator("h1").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size, "display-1 上限 72px").toBeLessThanOrEqual(72);

  await page.goto("/browse");
  size = await page.locator("h1").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size, "页标题上限 52px").toBeLessThanOrEqual(52);

  // 卡片的层次由「1px 描边 + 表面明度」承担：设计板的面板刻意**无投影**（见
  // `06-polish.css` 的 `.md-panel`）。`/log` 已迁到现代组件（卡片是 `.md-panel`），
  // 判据是那张卡的描边，而不是旧设计的阴影。
  await page.goto("/log");
  await page.waitForTimeout(600);
  const border = await page
    .locator(".md-panel")
    .first()
    .evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(border, "面板靠 1px 描边区分层次").toBe("1px");

  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  const h1 = page.locator("h1").first();
  size = await h1.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size, "320 宽下标题字号上限 44px").toBeLessThanOrEqual(44);
  // 标题写的是「不超过 3 行」，就量行数：高度 ÷ 行高。
  const lines = await h1.evaluate((el) => {
    const cs = getComputedStyle(el);
    const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    return Math.round(el.getBoundingClientRect().height / lineHeight);
  });
  expect(lines, "320 宽下标题不超过 3 行").toBeLessThanOrEqual(3);
});

test("术语表左栏吸在顶栏下沿，窄屏收起让位给分类横滑条", async ({ page }) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });

  // 桌面：236px 分类索引随词条册滚动吸顶（`StickyPanel` + 14px 间距 = 顶栏下沿 75px）。
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/glossary");
  await expect(page.locator(".md-gloss-entry").first()).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await page.waitForFunction(() => window.scrollY >= 800);
  await settleFrames(page);
  const rail = page.locator(".md-gloss-rail-sticky");
  await expect(rail).toHaveCSS("position", "sticky");
  const geom = await page.evaluate(() => {
    const sticky = document.querySelector(".md-gloss-rail-sticky") as HTMLElement;
    const panel = document.querySelector(".md-gloss-rail-panel") as HTMLElement;
    const list = document.querySelector(".md-gloss-list-panel") as HTMLElement;
    const nav = document.querySelector(".md-nav") as HTMLElement;
    const sr = sticky.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    const lr = list.getBoundingClientRect();
    return {
      top: Math.round(sr.top),
      navBottom: Math.round(nav.getBoundingClientRect().bottom),
      railRight: Math.round(pr.right),
      listLeft: Math.round(lr.left),
    };
  });
  expect(geom.top, "左栏应吸在顶栏下沿以下").toBeGreaterThanOrEqual(geom.navBottom);
  expect(geom.top, "左栏吸顶位置不应超过顶栏下方 80px").toBeLessThanOrEqual(80);
  expect(geom.listLeft - geom.railRight, "左栏与词条册之间保留 14px 间距").toBeGreaterThanOrEqual(10);

  // 窄屏：左栏隐藏，同一份分类变成检索条下的横滑条；页面不横向溢出。
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/glossary");
  await expect(page.locator(".md-gloss-entry").first()).toBeVisible();
  await expect(page.locator(".md-gloss-rail")).toBeHidden();
  await expect(page.locator(".md-gloss-cat-chips")).toBeVisible();
  await expect(page.locator(".md-gloss-query")).toBeVisible();
});

test("页内菜单：题库 / 工具共用抽屉；术语表改为分类横滑条", async ({ page }) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });

  // <768：题库与工具页都有同一颗悬浮按钮，点开是同一个抽屉（`.md-sheet` + `.md-dir` 行）。
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/browse", "/tools"]) {
    await page.goto(route);
    const fab = page.locator(".md-drawer-fab");
    await expect(fab, `${route} 没有页内菜单按钮`).toBeVisible();
    // 按钮抬在底部 dock 之上（dock 约 84px），否则会被 dock 盖住一半。
    const box = (await fab.boundingBox())!;
    expect(box.y + box.height, `${route} 的按钮被 dock 盖住了`).toBeLessThanOrEqual(844 - 84);
    // 触屏可点目标：圆形按钮自身就是 56。
    expect(Math.round(box.width), `${route} 的按钮宽度`).toBe(56);

    await fab.click();
    const panel = page.locator(".md-sheet-panel");
    await expect(panel, `${route} 点按钮没有打开抽屉`).toBeVisible();
    await expect(panel.locator(".md-dir button").first(), `${route} 抽屉里没有菜单行`).toBeVisible();
    // 行高 ≥44（触屏下限）。
    const row = (await panel.locator(".md-dir button").first().boundingBox())!;
    expect(row.height, `${route} 的菜单行低于 44`).toBeGreaterThanOrEqual(44);

    if (route === "/browse") {
      // 子类必须缩进挂在**被选中那一类**下面，而不是另起一段（那是「和主类脱节」的旧样子）。
      const types = panel.locator(".md-dir-item");
      await types.first().click();
      const sub = panel.locator(".md-dir-sub").first();
      await expect(sub, "选题型后子类没有挂在它下面").toBeVisible();
      const subBox = (await sub.locator(".md-dir-sub-item").first().boundingBox())!;
      const typeBox = (await types.first().boundingBox())!;
      expect(subBox.y, "子类应在主类下方").toBeGreaterThan(typeBox.y + typeBox.height - 2);
      // 子类行也要能选中并收起抽屉。
      await sub.locator(".md-dir-sub-item").first().click();
      await expect(panel, `${route} 选中子类后抽屉没有收起`).toBeHidden();
      continue;
    }

    // 点一行要能关掉抽屉（否则页面停在遮罩下面）。
    await panel.locator(".md-dir button").first().click();
    await expect(panel, `${route} 选中后抽屉没有收起`).toBeHidden();
  }

  // 窄屏不留桌面版胶囊行：同一屏两份菜单会让人不知道点哪个才是「当前分类」。
  await page.goto("/browse");
  await expect(page.locator(".md-menu-chips"), "/browse 窄屏还留着胶囊行").toBeHidden();

  // 术语表不再有分类抽屉：窄屏直接常驻在检索条下方的横滑条里。
  await page.goto("/glossary");
  await expect(page.locator(".md-drawer-fab"), "术语表不该再有页内菜单按钮").toHaveCount(0);
  await expect(page.locator(".md-gloss-cat-chips"), "术语表窄屏应有分类横滑条").toBeVisible();

  // >=768：按钮退场，桌面侧栏 / 胶囊行接管。
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/browse");
  await expect(page.locator(".md-drawer-fab"), "/browse 在 >=768 应隐藏按钮").toBeHidden();
  await expect(page.locator(".md-menu-chips"), "/browse 在 >=768 应显示胶囊行").toBeVisible();
  await page.goto("/glossary");
  await expect(page.locator(".md-drawer-fab"), "术语表不该再有页内菜单按钮").toHaveCount(0);
  await expect(page.locator(".md-gloss-cat-chips"), "术语表 800px 仍是分类横滑条").toBeVisible();
  await expect(page.locator(".md-gloss-rail"), "术语表 800px 尚未到桌面左栏断点").toBeHidden();
  await page.goto("/tools");
  await expect(page.locator(".md-drawer-fab"), "工具页在 >=768 应隐藏按钮").toBeHidden();
  await expect(page.locator(".md-tools-deck"), "工具页在 768–899 默认收起目录").toBeHidden();
  await page.locator(".md-tools-catbtn").click();
  await expect(page.locator("[data-tools-deck]"), "工具页的移动条应能展开同一份目录").toBeVisible();
});

// `kit.css` 两套皮肤都会加载：现代风给站点页脚（`body > footer`）的 84px 让位若漏了
// `html[data-ui-style="modern"]` 门禁，层序更靠后，会把像素风在 `pixel/surfaces.css` 里的 4rem 盖掉。
test("站点页脚的底部让位按皮肤各算各的：像素风 4rem，现代风 84px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const footer = page.locator("body > footer");
  const readPadding = () =>
    footer.evaluate((el) => ({
      pad: parseFloat(getComputedStyle(el).paddingBottom),
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    }));

  // 像素风是默认皮肤：不种风格键。
  await page.goto("/");
  await expect(footer, "像素风下没找到站点页脚，用例失去意义").toHaveCount(1);
  const pixel = await readPadding();
  expect(pixel.pad, "像素风页脚的底部让位被现代风规则盖掉了").toBeCloseTo(4 * pixel.rem, 1);

  await page.evaluate(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.reload();
  await expect(footer, "现代风下没找到站点页脚，用例失去意义").toHaveCount(1);
  expect((await readPadding()).pad, "现代风页脚要给底部 dock 让出 84px").toBeCloseTo(84, 1);
});

test("390 首页：保留 170px 主视觉与新首屏内容，主行动可见", async ({ page }) => {
  await seed(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  // 设计稿在手机上保留一座小塔：不是整块退场，但也不能再占掉一整屏。
  const art = page.locator(".md-hero-art.md-home-art");
  await expect(art).toBeVisible();
  const artHeight = await art.evaluate((el) => Math.round(el.getBoundingClientRect().height));
  expect(artHeight, "手机上的主视觉高度应压在 170px").toBeLessThanOrEqual(180);

  await expect(page.getByRole("link", { name: /开始练习/ }).first()).toBeVisible();
  await expect(page.locator(".md-home-operator")).toBeVisible();
  await expect(page.locator(".md-home-legend")).toBeVisible();
  await expect(page.locator(".md-home-band .md-home-picker")).toBeVisible();

  // 手机首屏 = 左栏文案区（标签 / 主张 / 导语 / 双按钮 / 状态灯 / 操作员 / 图例 / BAND 行）+ 传播模拟，
  // 与设计板 S9 同构，第一个内容入口因此落在第二屏（实测 1057px，844 视口 = 一屏半）。
  // 这是接受的设计结果，不是「放宽」：阈值取实测值上浮 ~4%，首屏再长一截（新增一行、间距变大）就会红，
  // 别把它再往上调来迁就新内容 —— 先问那一行值不值得占手机首屏。
  const top = await page
    .locator("#main-content .md-home-panels-top section")
    .first()
    .locator("h2")
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(top, "第一个内容入口的标题位置（实测 1057，随首屏高度变化）").toBeLessThanOrEqual(1100);
});

test("390 首页的快速入口是两列网格（不横向溢出）", async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const grid = page.locator(".md-bento");
  await grid.scrollIntoViewIfNeeded();
  const overflow = await grid.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  const columns = await grid.evaluate(
    (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
  );
  expect(columns, "手机上应是两列").toBe(2);
  // 两列：前两块同一行，第三块换行。
  const tops = await grid.locator(".md-quick-cell").evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top)),
  );
  expect(tops.length).toBe(5);
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBeGreaterThan(tops[0]);
});
