import type { Page } from "@playwright/test";
import { expect, ignoredLoadError, settleFrames, settleReveal, test } from "./fixtures";

// 双设计系统的回归：现代风 / 像素风互不串味、切换不刷新、无横向溢出。
// 判据见 `docs/ui/modern.md` §7（门禁与自检）与 `docs/ui/decisions.md` §8（两套皮肤互不串的验证方法）。

/** 预置界面风格与明暗（在页面脚本执行前写入 localStorage）。 */
async function seed(page: Page, style: "modern" | "pixel") {
  await page.addInitScript((s) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", s);
    localStorage.setItem("theme", s === "modern" ? "dark" : "light");
  }, style);
}

/** `main` 里是否出现现代风的类名（`md-` 前缀）。 */
function hasModernClass(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("main *")).some((el) =>
      el.className?.toString().includes("md-"),
    ),
  );
}

test("现代风：首页 / 练习 / 题库浏览都是现代组件（无像素卡外壳）", async ({ page }) => {
  await seed(page, "modern");
  for (const url of ["/", "/practice", "/browse"]) {
    await page.goto(url);
    await expect(page.locator(".md-root").first()).toBeVisible();
    // 迁移过的页面不应再出现像素卡容器（桥接的是未迁移页面，这三页是专属实现）。
    await expect(page.locator("main .pxl-card")).toHaveCount(0);
  }
});

test("像素风：main 里没有任何现代类名（零污染）", async ({ page }) => {
  await seed(page, "pixel");
  for (const url of ["/", "/practice", "/browse"]) {
    await page.goto(url);
    expect(await hasModernClass(page)).toBe(false);
  }
});

test("两种宽度下都没有横向溢出", async ({ page }) => {
  await seed(page, "modern");
  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const url of ["/", "/practice", "/browse", "/glossary"]) {
      await page.goto(url);
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.body.scrollWidth - window.innerWidth);
      expect(overflow, `${url} @${viewport.width}`).toBeLessThanOrEqual(0);
    }
  }
});

test("现代风：入场动画不会把内容永久藏住（工具 / 题库 / 术语）", async ({ page }) => {
  await seed(page, "modern");
  // 浮现的初始态是 `opacity: 0`，一旦观察器漏掉某个元素，内容就永久不可见 ——
  // 这是所有入场动画里唯一「不能靠肉眼一眼看出」的失败模式（工具页整页空白踩过一次）。
  //
  // 第二个值是「这一页真正的内容」的类名：术语表 / 题库要先等本地 JSON 落地，骨架本身也会被
  // 登记（`PageContainer`），停在骨架上量等于什么也没测 —— CI 上就撞见过「骨架有 7 个
  // `data-reveal`、内容换上来后 0 个」。
  for (const [url, content] of [
    ["/tools", ".md-panel"],
    ["/browse", ".md-qcard"],
    ["/glossary", ".md-gloss-entry"],
  ] as const) {
    await page.goto(url);
    await expect(page.locator(`main ${content}`).first()).toBeAttached({ timeout: 60_000 });
    // 登记分三趟（rAF / 220ms / 640ms）：慢机上主线程被题库索引占住时，最后一趟会晚到，
    // 固定等 1200ms 会读到「一个都还没登记」。判据不变（必须有元素被登记），只是给它时间。
    await expect
      .poll(() => page.locator("[data-reveal]").count(), { timeout: 20_000 })
      .toBeGreaterThan(0);
    await settleReveal(page);
    const { total, stuck } = await page.evaluate(() => {
      const vh = window.innerHeight;
      const els = [...document.querySelectorAll("[data-reveal]")];
      return {
        total: els.length,
        stuck: els.filter((el) => {
          const r = el.getBoundingClientRect();
          const inView = r.top < vh * 0.9 && r.bottom > 0 && r.height > 0;
          return inView && getComputedStyle(el).opacity === "0";
        }).length,
      };
    });
    // 正常动效下页面一定有被登记的浮现元素；为 0 说明观察器根本没跑，下面的断言就成了空话。
    expect(total, `${url} 没有任何 data-reveal 元素`).toBeGreaterThan(0);
    expect(stuck, `${url} 有元素停在透明态`).toBe(0);
  }
});

test("顶栏搜索与 `/` 打开站内搜索（内容 + 页面），不是调谐台", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await page.getByRole("button", { name: /^搜索/ }).first().click();
  const dialog = page.locator('[role="dialog"]').first();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-label", "全站搜索");
  // 与 ⌘K 共用同一个命令面板壳（设计板 `F.commandDialog` 的 content 数据源）。
  const shell = page.locator('.md-palette[data-source="content"]');
  await expect(shell).toBeVisible();
  await expect(shell.locator(".md-palette-glyph")).toHaveText("⌕");
  // 调谐台（路由跳转）不该被顺带打开：两者是不同入口。
  await expect(page.locator('.md-palette[data-source="routes"]')).toHaveCount(0);

  await dialog.locator("input").first().fill("术语");
  await expect(dialog.locator(".md-palette-group").first()).toBeVisible();
  await expect(dialog.getByText("术语表", { exact: true }).first()).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.locator('[role="dialog"]')).toHaveCount(0);

  // `/` 与按钮同一个弹层（像素风一直是这个约定，现代风不能再分叉）。
  await page.keyboard.press("/");
  await expect(page.locator('[role="dialog"]').first()).toBeVisible();
});

test("⌘K 打开调谐台，输入后能跳到目标页", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  // 快捷键挂在应用挂载之后：`goto` 在 `load` 就返回，dev 构建（没有 wasm-opt）此时可能还没渲染出外壳，
  // 直接按键会打在空页面上。先等顶栏，再按。
  await page.locator("nav[data-nav]").waitFor();
  await page.keyboard.press("Control+k");
  const input = page.locator(".md-palette-input");
  await expect(input).toBeVisible();
  // 设计板命令面板的路线结果上限是 8 条：调谐台是「键入几个字直接调台」，不是可滚动的全站目录。
  await expect(page.locator(".md-palette-item")).toHaveCount(8);
  await input.fill("术语");
  await page.waitForTimeout(300);
  await expect(page.locator(".md-palette-item").first()).toBeVisible();
  await page.locator(".md-palette-item").first().click();
  await expect(page.locator(".md-palette")).toHaveCount(0);
  expect(new URL(page.url()).pathname).not.toBe("/");
});

// 调谐台跳转曾经套了原生 View Transition，点选后整页冻住数秒
// （VT 拍「旧状态」快照时面板还开着，等于把整屏模糊遮罩 + 181 行结果一起光栅化）。
// 判据不是「快多少」（CI 机器没有性能可比性），而是**这条路径不再触发 VT**：
// 换页只保留 `#route-content` 的淡入，退出动效归 `presence`。
test("调谐台跳转不触发 View Transition（曾因此卡住数秒）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await page.locator("nav[data-nav]").waitFor();
  await page.keyboard.press("Control+k");
  const input = page.locator(".md-palette-input");
  await expect(input).toBeVisible();
  await input.fill("术语");
  await page.waitForTimeout(300);

  // 先确认这个浏览器**有**这个 API：没有的话计数永远是 0，用例就成了空转。
  const hasVT = await page.evaluate(() => typeof document.startViewTransition === "function");
  expect(hasVT, "该浏览器应支持 View Transitions（否则这条用例测不到东西）").toBe(true);
  await page.evaluate(() => {
    window.__vtCalls = 0;
    const orig = document.startViewTransition.bind(document);
    document.startViewTransition = (...a: unknown[]) => {
      window.__vtCalls += 1;
      // @ts-expect-error 透传给原生实现
      return orig(...a);
    };
  });
  await page.locator(".md-palette-item").first().click();
  await expect(page.locator(".md-palette")).toHaveCount(0);
  const calls = await page.evaluate(() => (window as unknown as { __vtCalls: number }).__vtCalls);
  expect(calls, "调谐台跳转不该再包 View Transition").toBe(0);
});

test("Portal 出来的弹层在现代风下也是现代外观（遮罩 / 按钮 / 字体）", async ({ page }) => {
  await seed(page, "modern");
  // 日志页的「同步 QSL」用的是像素风 `ui::Dialog`：它经 Portal 挂在 body 上，
  // 桥接规则如果带上 `.md-root` 限定就会整条落空 —— 表现为「现代页面里弹出像素窗体」。
  await page.goto("/log");
  await page.getByRole("button", { name: "同步 QSL" }).first().click();
  const dialog = page.locator('[role="dialog"]').first();
  await expect(dialog).toBeVisible();

  const look = await page.evaluate(() => {
    const dlg = document.querySelector('[role="dialog"]')!;
    // 遮罩类名按风格分叉（现代 `.md-dialog-veil` / 像素 `.pxl-overlay`），
    // 断言只关心「现代风用的是哪一套」，不再写死像素类名。
    const overlay = document.querySelector(".md-dialog-veil, .pxl-overlay")!;
    const btn = dlg.querySelector("button")!;
    const dcs = getComputedStyle(dlg);
    const ocs = getComputedStyle(overlay);
    const bcs = getComputedStyle(btn);
    return {
      overlayImage: ocs.backgroundImage,
      panelRadius: parseFloat(dcs.borderRadius),
      panelFont: dcs.fontFamily,
      btnRadius: parseFloat(bcs.borderRadius),
      btnShadow: bcs.boxShadow,
    };
  });

  // 遮罩不能还是 4px 抖动网点；窗体与按钮要圆角、不能有 2px 硬投影。
  expect(look.overlayImage).toBe("none");
  expect(look.panelRadius).toBeGreaterThanOrEqual(10);
  expect(look.panelFont).toContain("Geist");
  expect(look.btnRadius).toBeGreaterThanOrEqual(10);
  expect(look.btnShadow).not.toContain("2px 2px");
});

test("现代风抽屉可按 Esc 关闭（设置 / 目录面板）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await page.getByRole("button", { name: "通用设置" }).first().click();
  await expect(page.locator(".md-sheet")).toHaveCount(1);
  // 打开是 180ms 的右移淡入，关闭是 120ms 的右移淡出：不能一按 Esc 就从 DOM 消失。
  // 设置抽屉的入场用设计板 `s9-slide` 的 16px 起手。
  await expect(page.locator(".md-sheet-panel")).toHaveCSS("animation-name", "md-sheet-in");
  await page.keyboard.press("Escape");
  const closing = await page.evaluate(() => {
    const panel = document.querySelector(".md-sheet-panel");
    const sheet = document.querySelector(".md-sheet");
    if (!panel) return null;
    const cs = getComputedStyle(panel);
    return {
      anim: cs.animationName,
      timing: cs.animationTimingFunction,
      state: sheet?.getAttribute("data-state"),
    };
  });
  expect(closing, "关闭后应先留在 DOM 里播退场").not.toBeNull();
  expect(closing?.state).toBe("closed");
  expect(closing?.anim).toBe("md-sheet-out");
  // 设置抽屉跟设计板 `s9-drawer` 同一条缓动；Expo-out 会让 120ms 的退场看起来像闪一下。
  expect(closing?.timing).toBe("cubic-bezier(0.2, 0.7, 0.3, 1)");
  await expect(page.locator(".md-sheet")).toHaveCount(0);

  await page.getByRole("button", { name: "更多" }).first().click();
  await expect(page.locator(".md-sheet")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".md-sheet")).toHaveCount(0);
});

// 目录面板里的 ⌘K 是路由跳转，不是全站搜索 —— 两者是不同信号、不同数据源。
// 曾经它们都经 `expect_context::<RwSignal<bool>>()` 取（同类型 → 拿到同一个），
// 于是点其中一个打开的是另一个。现在设置开关改成 `ModernMenu` 的 prop，这里守住入口的区别。
test("现代风目录面板：⌘K 只开调谐台，不打开全站搜索", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await page.getByRole("button", { name: "更多" }).first().click();

  await page.locator(".md-menu-panel .md-key").click();
  await expect(page.locator(".md-palette")).toBeVisible();
  await expect(page.getByRole("dialog", { name: "全站搜索" })).toHaveCount(0);
  await expect(page.locator(".md-sheet")).toHaveCount(0);
});

test("切换风格不刷新即生效（像素风 → 出现像素卡，页面未重载）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await expect(page.locator(".md-root").first()).toBeVisible();

  // 打一个只在本轮文档生命周期里存在的标记：重载后就没了。
  await page.evaluate(() => {
    (window as unknown as { __styleMark?: number }).__styleMark = 42;
  });

  await page.getByRole("button", { name: "通用设置" }).first().click();
  await page.getByRole("radio", { name: "像素风" }).click();

  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.uiStyle))
    .toBe("pixel");
  await expect.poll(() => page.locator("main .pxl-card").count()).toBeGreaterThan(0);
  expect(
    await page.evaluate(() => (window as unknown as { __styleMark?: number }).__styleMark),
  ).toBe(42);
});

// 回归：像素风的自绘滚动条在切到现代风时被卸载，它挂在 `window` 上的 scroll / resize 监听
// 曾没有随之摘除 —— 卸载后的第一次滚动会读已释放的 `NodeRef`，触发 panic 兜底页。
test("像素风 → 现代风后滚动页面不报错（自绘滚动条卸载干净）", async ({ page, baseURL }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // 第三方脚本在无外网环境里必然加载失败（见 `ignoredLoadError`），与本节要验的滚动条无关。
    if (ignoredLoadError(m.text(), m.location().url, baseURL ?? "")) return;
    errors.push(m.text());
  });

  await seed(page, "pixel");
  await page.goto("/glossary");
  await expect(page.locator("main h1").first()).toBeVisible();

  await page.getByRole("button", { name: "通用设置" }).first().click();
  await page.getByRole("radio", { name: "现代风" }).click();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.uiStyle))
    .toBe("modern");
  // 窗口滚动条两套皮肤共用 `ui::ScrollBar`，只换外观类名：切到现代风后应当只剩 `.md-scrollbar`。
  await expect(page.locator(".md-scrollbar")).toHaveCount(1);
  await expect(page.locator(".pxl-scrollbar")).toHaveCount(0);

  await page.keyboard.press("Escape");
  for (const y of [400, 1200, 0]) {
    await page.evaluate((top) => window.scrollTo({ top: top, behavior: "instant" }), y);
    await page.waitForTimeout(80);
  }
  await page.setViewportSize({ width: 900, height: 700 });
  await page.waitForTimeout(120);

  expect(errors, errors.join("\n")).toEqual([]);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

// 逐页签名（`data-sig`）在像素风下也会写到 `#route-content`，所以 interaction.css 里
// 按签名分支的规则必须自带 `html[data-ui-style="modern"]` 门禁。少了门禁像素页会凭空
// 长出现代蓝描边与平滑过渡 —— 这一类「不是类名、而是计算样式」的串味，
// `main` 里查 `md-` 类名是看不见的（C7.7）。
test("像素风：逐页签名样式不外泄（lab 卡片 / map 标记）", async ({ page }) => {
  await seed(page, "pixel");
  await page.goto("/waveform-lab");
  const card = page.locator("#wave").first();
  await expect(card).toBeVisible();
  const labLook = await card.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { background: cs.backgroundImage, animation: cs.animationName };
  });
  expect(labLook.background, "像素风卡片不该有现代风格渐变").not.toContain("linear-gradient");

  // 地图标记用合成节点判：不依赖 DXCC 数据什么时候取回来，只问「这条规则会不会命中像素 DOM」。
  const mapLook = await page.evaluate(() => {
    const host = document.getElementById("route-content");
    if (!host) return null;
    const previous = host.getAttribute("data-sig");
    host.setAttribute("data-sig", "map");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("r", "2");
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = "marker";
    circle.appendChild(title);
    svg.appendChild(circle);
    host.appendChild(svg);
    const cs = getComputedStyle(circle);
    const look = { cursor: cs.cursor, transition: cs.transitionProperty };
    svg.remove();
    if (previous === null) host.removeAttribute("data-sig");
    else host.setAttribute("data-sig", previous);
    return look;
  });
  expect(mapLook, "#route-content 应存在").not.toBeNull();
  expect(mapLook!.transition).not.toContain("stroke-width");
  expect(mapLook!.cursor).not.toBe("pointer");
});

// `aria-modal="true"` 声明了「背景是 inert」，就必须真的把 Tab 关在面板里（C7.8）。
test("现代风弹层：焦点进面板、Tab 不跑出去、关闭后归还", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "通用设置" }).first();
  await trigger.click();
  const panel = page.locator("[data-modal-root]").first();
  await expect(panel).toBeVisible();

  const focusInside = () =>
    page.evaluate(() => Boolean(document.activeElement?.closest("[data-modal-root]")));
  await expect.poll(focusInside).toBe(true);

  // 连按 Tab：焦点始终留在面板内（面板内可交互元素少于 12 个，必然走到过循环边界）。
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press("Tab");
    expect(await focusInside(), `第 ${i + 1} 次 Tab 跑出了面板`).toBe(true);
  }
  // 反向同理。
  for (let i = 0; i < 3; i += 1) {
    await page.keyboard.press("Shift+Tab");
    expect(await focusInside(), `第 ${i + 1} 次 Shift+Tab 跑出了面板`).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? ""),
    )
    .toBe("通用设置");
});

test("通联日志：所有下拉的尺寸与箭头一致（两个组件同类控件不分裂）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/log");
  await expect(page.locator("main .md-root, .md-root").first()).toBeVisible();
  const boxes = await page.locator('main [role="combobox"]').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      const svg = el.querySelector("svg")?.getBoundingClientRect();
      return {
        h: Math.round(r.height),
        chev: svg ? `${Math.round(svg.width)}x${Math.round(svg.height)}` : null,
      };
    }),
  );
  // 控件高度取 `--md-control-h`（40px），并且**必须等于输入框高度** —— 这才是
  // `Select` 与 `SimpleSelect` 不分裂的真正判据，写死数字会在 token 调整时误报。
  const inputH = await page
    .locator("main .md-input")
    .first()
    .evaluate((el) => Math.round(el.getBoundingClientRect().height));
  const token = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--md-control-h").trim(),
  );
  expect(token).toBe("40px");
  expect(boxes.length).toBeGreaterThan(2);
  for (const box of boxes) {
    expect(box.h).toBe(inputH);
    expect(box.chev).toBe("16x16");
  }
});

test("下拉选项：选中项没有像素对勾（选中态只靠蓝底 + 加粗）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/log");
  const combo = page.locator('main [role="combobox"]').nth(5);
  await combo.click();
  const option = page.locator('[role="option"][aria-selected="true"]').first();
  await expect(option).toBeVisible();
  // 选项行在两套皮肤下都是同一个结构（`SelectItem`），不再渲染单独的对勾元素：
  // 以前数据式下拉多画一枚绝对定位的像素对勾，现代风只能用一条层外 CSS 把它藏起来，像素风里
  // 则和 `.pxl-item` 自带的三角光标叠成一团。这里断言它**根本不存在**，而不是「存在但被隐藏」。
  await expect(option.locator("> span.absolute")).toHaveCount(0);
  // 选中态只靠蓝色左轨：行内除了文字容器没有别的元素。
  await expect(option.locator("> *")).toHaveCount(1);
});

test("确认框：现代风是 md-dialog-panel，Esc 可关闭", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/bookmarks");
  await page.getByRole("textbox").first().fill("临时组");
  await page.getByRole("button", { name: "新建分组" }).first().click();
  await page.getByRole("button", { name: "删除该分组" }).first().click();

  const panel = page.locator(".md-dialog-panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".md-btn-danger")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("主导航菜单跳转是 SPA：不重载、无启动加载、菜单自动收起", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await expect(page.locator(".md-nav").first()).toBeVisible();
  // 在页面上留一个标记：若是整页跳转（`<a href>` 未被路由拦截），标记会消失。
  await page.evaluate(() => {
    (window as unknown as { __spa?: string }).__spa = "alive";
  });

  await page.locator('button.md-nav-link:has-text("更多")').click();
  await expect(page.locator(".md-menu-panel")).toBeVisible();
  await page.locator('.md-menu-panel a[href="/browse"]').first().click();

  await expect(page).toHaveURL(/\/browse$/);
  expect(await page.evaluate(() => (window as unknown as { __spa?: string }).__spa)).toBe(
    "alive",
  );
  // 面板要在跳转后收起，不能浮在新页面上面。
  await expect(page.locator(".md-sheet-panel")).toHaveCount(0);
});

test("共享组件：统计卡与页签在现代风下是专属实现（不是桥接）", async ({ page }) => {
  await seed(page, "modern");
  // 统计卡：/bands 已改为频谱总账；现代风 `ui::Stat` 实样在 /ui-spec 的「通用组件 → 弹层·反馈·图标」。
  await page.goto("/ui-spec");
  await page.getByRole("tab", { name: "通用组件" }).click();
  await page.getByRole("tab", { name: "弹层·反馈·图标" }).click();
  await expect(page.locator(".md-stat").first()).toBeVisible();
  await expect(page.locator(".md-stat .md-stat-value").first()).toBeVisible();
  expect(await page.locator("main .pxl-window").count()).toBe(0);

  // 这里验通用页签外观；同用 Tabs 的莫尔斯信道列另在 morse_modern 中验键盘与状态保留。
  await page.goto("/confusables");
  await expect(page.locator(".md-tablist").first()).toBeVisible();
  await expect(page.locator('.md-tab[data-state="active"]').first()).toBeVisible();
});

test("现代风首页：今日开台清单三行 + 28 日瀑布矩阵", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");

  const rows = page.locator(".md-onair-row");
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toBeVisible();

  // 每行都是一个真链接（不是整块 div + 点击委托），键盘能逐个走到。
  for (const row of await rows.all()) {
    expect(await row.getAttribute("href")).toMatch(/^\//);
  }

  // 瀑布是 28 列 × 5 档的矩阵（设计稿 `F.waterfall(5, 28)`），整图有可访问名。
  await expect(page.locator(".md-heat-strip-cell")).toHaveCount(28 * 5);
  await expect(page.locator(".md-heat-strip-row")).toHaveCount(5);
  await expect(page.locator('.md-heat-strip[role="img"]')).toHaveAttribute("aria-label", /.+/);

  // 备考信号与知识频谱也落在首屏之后的两张面板里。
  await expect(page.locator(".md-smeter")).toBeVisible();
  await expect(page.locator(".md-ks-bar-wrap")).toHaveCount(10);
});

test("现代风首页：主视觉传播模拟可切换方式 / 昼夜 / 频率 / 功率 / 高度", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");

  const lab = page.locator(".md-home-lab");
  const status = lab.locator(".md-lab-live");
  const scene = lab.locator(".md-lab-scene");
  // 读数条里第一个读数是「示意覆盖」：用它判断各个控件真的改了模拟结果，而不只是改了控件自己的文字。
  const coverage = async () =>
    Number((await lab.locator(".md-lab-readout-value").first().innerText()).replace(/\D/g, ""));
  const radio = (name: string) => lab.getByRole("radio", { name, exact: true });
  const active = (cls: string) =>
    lab.locator(`.md-lab-wave-group[data-active="1"] .md-lab-wave.md-lab-wave-${cls}:not(.md-lab-wave-echo)`);

  await expect(lab, "首页主视觉应换成传播模拟").toBeVisible();
  await expect(status).toHaveText(/天波 · 12 MHz/);
  await expect(scene).toHaveAttribute("aria-label", /天波/);
  await expect(scene).toHaveAttribute("data-night", "1");
  // 默认天波：主路径只有天波那一条发光（地面 / 空间只留轮廓）。
  await expect(active("sky")).toHaveCount(1);
  await expect(active("ground")).toHaveCount(0);

  // 三种方式是同一份频率的互斥预设：点「地波」把频率写回 1.20 MHz。
  await radio("地波").click();
  await expect(status).toHaveText(/地波 · 1\.20 MHz/);
  await expect(scene).toHaveAttribute("aria-label", /地波/);
  await expect(active("ground")).toHaveCount(1);
  await expect(active("sky")).toHaveCount(0);

  // 地波：功率越大走得越远。
  const power = lab.getByRole("slider", { name: "发射功率" });
  await power.fill("1");
  await expect(power).toHaveAttribute("aria-valuetext", "1 kW");
  await expect(status).toHaveText(/· 1 kW/);
  const groundLow = await coverage();
  await power.fill("100");
  await expect(power).toHaveAttribute("aria-valuetext", "100 kW");
  await expect(status).toHaveText(/· 100 kW/);
  await expect.poll(coverage, "功率拉到最大，地波覆盖应变大").toBeGreaterThan(groundLow);

  await radio("空间波").click();
  await expect(status).toHaveText(/空间波 · 450 MHz/);
  await expect(active("space")).toHaveCount(1);

  // 空间波：覆盖由天线高度主导。
  const height = lab.getByRole("slider", { name: "天线高度" });
  await height.fill("10");
  await expect(height).toHaveAttribute("aria-valuetext", "10 m");
  const spaceLow = await coverage();
  await height.fill("300");
  await expect(height).toHaveAttribute("aria-valuetext", "300 m");
  await expect.poll(coverage, "天线升到最高，视距覆盖应变大").toBeGreaterThan(spaceLow);

  // 昼夜只换电离层环境：空间波覆盖不变，场景的昼夜标记与选中态互换。
  const spaceKm = await coverage();
  await radio("白天").click();
  await expect(radio("白天")).toHaveAttribute("aria-checked", "true");
  await expect(radio("夜间")).toHaveAttribute("aria-checked", "false");
  await expect(scene).toHaveAttribute("data-night", "0");
  expect(await coverage(), "空间波不受昼夜影响").toBe(spaceKm);

  // 回到天波：白天的覆盖比夜间近。
  await radio("天波").click();
  await expect(status).toHaveText(/天波 · 12 MHz/);
  const skyDay = await coverage();
  await radio("夜间").click();
  await expect(scene).toHaveAttribute("data-night", "1");
  await expect.poll(coverage, "夜间天波应比白天走得更远").toBeGreaterThan(skyDay);

  // 频率滑杆是 0–1000 的对数刻度：900 对应 3.16 GHz，仍在空间波，读数要跟着换。
  const freq = lab.getByRole("slider", { name: "载波频率" });
  await freq.fill("900");
  await expect(status).toHaveText(/空间波 · 3\.16 GHz/);
  await expect(freq).toHaveAttribute("aria-valuetext", "3.16 GHz");
  await expect(active("space")).toHaveCount(1);
});

test("现代风首页：路径损耗读数带参考距离（不会被读成覆盖距离处的损耗）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");

  const loss = page.locator(".md-home-lab .md-lab-readout").nth(1);
  await expect(loss.locator(".md-label")).toHaveText("路径损耗");
  await expect(loss.locator(".md-lab-readout-value")).toHaveText(/^\d+ dB$/);
  const ref = loss.locator(".md-home-note");
  await expect(ref, "dB 下一行必须写出它对应的参考距离").toHaveText(/^@ [\d.]+ ?(km|m)$/);

  // 参考距离随传播方式变化：换成空间波后读数要跟着变，而不是写死的一行文字。
  const before = await ref.innerText();
  await page.locator(".md-home-lab").getByRole("radio", { name: "空间波", exact: true }).click();
  await expect(ref).not.toHaveText(before);
});

test("现代风页脚：题库来源、源码与许可说明常驻（署名 / 合规信息）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/glossary");

  const footer = page.locator("body > footer");
  const crac = footer.locator('a[href*="crac.org.cn"]');
  await expect(crac).toHaveCount(1);
  await expect(crac).toHaveAttribute("rel", /nofollow/);
  await expect(crac).toHaveAccessibleName(/CRAC 题库/);

  const github = footer.locator('a[href="https://github.com/lf-wxp/ham-web"]');
  await expect(github).toHaveCount(1);
  await expect(github).toHaveAttribute("rel", /nofollow/);

  // 可见文字是「许可」，无障碍名展开成完整说明（GPL 解码器 + 源码出处）。
  const license = footer.locator('a[href="/license.html"]');
  await expect(license).toHaveText("许可");
  await expect(license).toHaveAccessibleName(/GPL-3\.0/);
});

test("现代风页脚：西语 CRAC 外链的无障碍名包含可见文本（label-in-name）", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => localStorage.setItem("locale", "es"));
  await page.goto("/glossary");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  const crac = page.locator('body > footer a[href*="crac.org.cn"]');
  const visible = (await crac.innerText()).trim();
  const name = (await crac.getAttribute("aria-label"))?.trim() ?? "";
  expect(visible.length, "西语页脚缺少 CRAC 链接").toBeGreaterThan(0);
  expect(name.toLowerCase(), "aria-label 必须包含可见文本").toContain(visible.toLowerCase());
});

test("现代风首页：手机宽度保留方式 / 昼夜与三列滑杆，读数折两列不横向溢出", async ({ page }) => {
  await seed(page, "modern");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const lab = page.locator(".md-home-lab");
  await expect(lab).toBeVisible();
  await expect(lab.locator(".md-lab-controls")).toBeVisible();
  await expect(lab.locator(".md-lab-readout")).toHaveCount(4);
  // 手机保留三列滑杆：读数折两列，不横向溢出。
  const columns = await lab
    .locator(".md-lab-controls")
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(columns, "手机保留三列滑杆").toBe(3);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, "手机首屏不应横向溢出").toBeLessThanOrEqual(1);

  await lab.getByRole("radio", { name: "地波", exact: true }).click();
  await expect(lab.locator(".md-lab-live")).toHaveText(/地波 · 1\.20 MHz/);
  await lab.getByRole("radio", { name: "白天", exact: true }).click();
  await expect(lab.locator(".md-lab-scene")).toHaveAttribute("data-night", "0");
  const freq = lab.getByRole("slider", { name: "载波频率" });
  await freq.fill("900");
  await expect(lab.locator(".md-lab-live")).toHaveText(/空间波 · 3\.16 GHz/);
});

for (const width of [320, 390]) {
  test(`现代风首页：传播模拟读数在 ${width} 宽的西语界面不溢出`, async ({ page }) => {
    await seed(page, "modern");
    await page.addInitScript(() => localStorage.setItem("locale", "es"));
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.waitForFunction(() => document.documentElement.lang === "es");

    const lab = page.locator(".md-home-lab");
    await expect(lab.locator(".md-lab-title")).toContainText("Propagación");
    // 最长的一档：空间波 + GHz + 满功率（西语方式名最长）。
    await lab.getByRole("radio", { name: "Espacial", exact: true }).click();
    await expect(lab.locator(".md-lab-live")).toContainText("Espacial");

    const m = await page.evaluate(() => {
      const head = document.querySelector(".md-home-lab .md-lab-head") as HTMLElement;
      const readouts = document.querySelector(".md-home-lab .md-lab-readouts") as HTMLElement;
      const art = document.querySelector(".md-home-lab .md-home-art") as HTMLElement;
      const controls = document.querySelector(".md-home-lab .md-lab-controls") as HTMLElement;
      const note = document.querySelector(".md-home-lab .md-lab-note") as HTMLElement;
      const doc = document.documentElement;
      return {
        headOver: head.scrollWidth - head.clientWidth,
        readoutsOver: readouts.scrollWidth - readouts.clientWidth,
        readoutOver: Array.from(
          document.querySelectorAll(".md-home-lab .md-lab-readout"),
          (el) => el.scrollWidth - el.clientWidth,
        ),
        noteOver: note.scrollWidth - note.clientWidth,
        pageOver: doc.scrollWidth - window.innerWidth,
        readoutsAboveArt: art.getBoundingClientRect().top - readouts.getBoundingClientRect().bottom,
        controlsBelowArt: controls.getBoundingClientRect().top - art.getBoundingClientRect().bottom,
      };
    });
    expect(m.headOver, "标题行不应超出自己的盒子").toBeLessThanOrEqual(1);
    expect(m.readoutsOver, "读数区不应超出自己的盒子").toBeLessThanOrEqual(1);
    for (const over of m.readoutOver) {
      expect(over, "单列读数不应溢出").toBeLessThanOrEqual(1);
    }
    expect(m.noteOver, "参考距离说明不应超出自己的盒子").toBeLessThanOrEqual(1);
    expect(m.pageOver, "整页不应出现横向滚动").toBeLessThanOrEqual(1);
    expect(m.readoutsAboveArt, "读数区在场景上方").toBeGreaterThanOrEqual(0);
    expect(m.controlsBelowArt, "滑杆在场景下方").toBeGreaterThanOrEqual(0);
  });
}

test("现代风首页（西语 390）：小塔保持 170px，主行动与首屏内容齐全", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => localStorage.setItem("locale", "es"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(() => document.documentElement.lang === "es");

  const scene = page.locator(".md-lab-scene");
  await expect(scene).toBeVisible();
  const sceneHeight = await scene.evaluate((el) => Math.round(el.getBoundingClientRect().height));
  expect(sceneHeight, "插画本身应压在 170px 内").toBeLessThanOrEqual(175);

  await expect(page.locator(".md-home-operator")).toBeVisible();
  await expect(page.locator(".md-home-legend")).toBeVisible();
  await expect(page.locator(".md-home-band .md-home-picker")).toBeVisible();
  await expect(page.getByRole("link", { name: /Empezar práctica/ }).first()).toBeVisible();

  const top = await page
    .locator("#main-content .md-home-panels-top section")
    .first()
    .locator("h2")
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  // 西语的导语 / 图例 / BAND 行都比中文多折一行：实测 1316px，阈值取上浮 ~4%（理由同 layout_consistency 的 390 用例）。
  expect(top, "第一个内容入口的标题位置（西语实测 1316）").toBeLessThanOrEqual(1370);
});

test("现代风首页（西语 900）：三列滑杆标签不拆词，控制区排在场景下方", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => localStorage.setItem("locale", "es"));
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto("/");
  await page.waitForFunction(() => document.documentElement.lang === "es");

  const lab = page.locator(".md-home-lab");
  await expect(lab).toBeVisible();
  const m = await page.evaluate(() => {
    const heads = [...document.querySelectorAll(".md-lab-control-head")] as HTMLElement[];
    const scene = document.querySelector(".md-home-lab .md-lab-scene") as HTMLElement;
    const controls = document.querySelector(".md-home-lab .md-lab-controls") as HTMLElement;
    return {
      labelHeights: heads.map((h) => Math.round(h.firstElementChild!.getBoundingClientRect().height)),
      headOver: heads.map((h) => h.scrollWidth - h.clientWidth),
      controlsBelowScene: controls.getBoundingClientRect().top - scene.getBoundingClientRect().bottom,
    };
  });
  for (const height of m.labelHeights) {
    expect(height, "滑杆标签应保持单行（不按词内断行）").toBeLessThanOrEqual(24);
  }
  for (const over of m.headOver) {
    expect(over, "标签 + 数值不应超出所在列").toBeLessThanOrEqual(1);
  }
  expect(m.controlsBelowScene, "滑杆应在场景下方，不再压在插画上").toBeGreaterThanOrEqual(-1);
});

test("现代风首页：传播模拟滚出视口后停掉流动动画", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");

  const lab = page.locator(".md-home-lab");
  await expect(lab).toBeVisible();
  const wave = lab.locator('.md-lab-wave-group[data-active="1"] .md-lab-wave').first();
  const state = () =>
    wave.evaluate((el) => {
      const s = getComputedStyle(el);
      return { name: s.animationName, play: s.animationPlayState };
    });
  expect((await state()).name, "前提：当前方式的主路径在流动").toBe("md-lab-flow");

  // 直接打 `motion::pause_offscreen_in` 用的同一个标记，验证的是 CSS 级联：
  // 暂停规则的特异性必须压过 `[data-active]` 下那条 `animation` 简写。
  await page.locator("[data-pause-offscreen]").first().evaluate((el) => el.setAttribute("data-offscreen", ""));
  expect((await state()).play, "滚出视口后流动动画应暂停").toBe("paused");
});

test("现代风首页（浅色）：传播模拟的粗细对比不被全局规则抹平", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/");

  const lab = page.locator(".md-home-lab");
  await expect(lab).toBeVisible();
  // 当前方式（天波）的主路径比另外两条粗：旧的 `.md-hero-art svg path { stroke-width }`
  // 层外规则会把它们都压成同一个值。
  const width = (cls: string) =>
    lab
      .locator(`.md-lab-wave.md-lab-wave-${cls}:not(.md-lab-wave-echo)`)
      .evaluate((el) => parseFloat(getComputedStyle(el).strokeWidth));
  await expect.poll(() => width("sky")).toBeGreaterThan(await width("ground"));
  // 月晕在浅色下要被压暗（深色下保持原样）。
  const halo = await lab
    .locator(".md-lab-halo")
    .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  expect(halo).toBeLessThan(0.5);
});

test("现代风首页：实时传播用假接口渲染读数与波段条件", async ({ page }) => {
  await seed(page, "modern");
  await page.route("**/api/solar", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        source: "N0NBH / HamQSL",
        updated: "31 Oct 2026 1200 GMT",
        solar_flux: 118,
        a_index: 7,
        k_index: 2,
        sunspots: 62,
        xray: "C1.2",
        // 白天 / 夜间各两条：本地小时决定取哪一组，断言不依赖跑测试的时区。
        conditions: [
          { band: "80m-40m", time: "day", condition: "Good" },
          { band: "30m-20m", time: "day", condition: "Fair" },
          { band: "80m-40m", time: "night", condition: "Poor" },
          { band: "30m-20m", time: "night", condition: "Good" },
        ],
      }),
    }),
  );
  await page.goto("/");

  const cards = page.locator(".md-metric-card");
  await expect(cards).toHaveCount(3);
  // 三张卡按 太阳通量 / 地磁 / 最佳波段 排列。
  await expect(cards.nth(0).locator(".md-metric-card-value")).toHaveText("118");
  await expect(cards.nth(1).locator(".md-metric-card-value")).toHaveText("2");
  // 时段与页面同口径（本地 6:00–18:00 算白天）：白天最好的是 80m-40m（Good），夜间是 30m-20m（Good）。
  // 不再接受「两个都行」—— 那样选错了也过得去。同档并列取靠前的规则由 core 的 `best_band` 单测守着。
  const isDay = await page.evaluate(() => {
    const h = new Date().getHours();
    return h >= 6 && h < 18;
  });
  await expect(cards.nth(2).locator(".md-metric-card-value")).toHaveText(
    isDay ? "80m-40m" : "30m-20m",
  );
  // K=2 / SFI=118 按 core 的规则是「良好」；K=2 的地磁标签是「安静」。
  await expect(cards.nth(0).locator("[data-slot=badge]")).toHaveText("良好");
  await expect(cards.nth(1).locator("[data-slot=badge]")).toHaveText("安静");
  await expect(cards.nth(2).locator("[data-slot=badge]")).toHaveText("良好");
  // 整卡可点进详情页。
  await expect(cards.first()).toHaveAttribute("href", "/solar");
  await expect(
    page.locator('.md-home-section[aria-labelledby="home-live-title"] .md-home-sect-note'),
  ).toContainText("更新于");

  // 悬停只盖一层蓝描边，描边轮播不能停：撤掉动画再恢复会从 0 重新计时，
  // 三张卡就不再首尾相接（第二张空等 3 秒、第三张 6 秒）。
  const loops = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll(".md-metric-card")).map((el) => {
        const running = el.getAnimations()[0];
        return {
          name: running?.animationName ?? null,
          time: Number(running?.currentTime ?? 0),
        };
      }),
    );
  await cards.nth(1).scrollIntoViewIfNeeded();
  // 滚进视口后 `data-offscreen` 要等观察器回调才摘掉，动画这时还在暂停。
  await page.waitForFunction(
    () =>
      !document
        .querySelector(".md-home-section[data-pause-offscreen]")
        ?.hasAttribute("data-offscreen"),
  );
  const before = await loops();
  await cards.nth(1).hover();
  await page.waitForTimeout(300);
  const hovered = await loops();
  expect(hovered[1].name).toBe("md-live-peak");
  expect(hovered[1].time).toBeGreaterThan(before[1].time);
  // 蓝描边由 `::after` 画，正在轮播的那条描边留在下面。
  expect(
    await cards.nth(1).evaluate((el) => getComputedStyle(el, "::after").borderTopColor),
  ).not.toBe("rgba(0, 0, 0, 0)");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  const resumed = await loops();
  expect(resumed[1].name).toBe("md-live-peak");
  expect(resumed[1].time).toBeGreaterThan(hovered[1].time);
});

test("现代风首页：/api/solar 失败时降级为可重试提示", async ({ page }) => {
  await seed(page, "modern");
  await page.route("**/api/solar", (route) => route.abort());
  await page.goto("/");

  const failed = page.locator(".md-live-failed");
  await expect(failed).toBeVisible();
  await expect(failed.getByRole("button", { name: "重试" })).toBeVisible();
  await expect(failed.getByRole("link", { name: /查看详情/ })).toBeVisible();
  // 失败时不再渲染半截读数面板，避免「0 / 0 / 0」被当成真实读数。
  await expect(page.locator(".md-metric-grid")).toHaveCount(0);
});

test("现代风首页：瀑布按最近 28 日作答量分档上色", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const pad = (n: number) => String(n).padStart(2, "0");
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const days: Record<string, { answered: number; new: number; duration_ms: number }> = {};
    // 倒数第 3 天做得最多：它应当是满档，其余更浅。
    for (const [back, answered] of [[4, 2], [3, 18], [1, 6]] as const) {
      const d = new Date();
      d.setDate(d.getDate() - back);
      days[fmt(d)] = { answered, new: answered, duration_ms: answered * 9000 };
    }
    localStorage.setItem("study-daily", JSON.stringify({ days }));
  });
  await page.goto("/");

  const cells = page.locator(".md-heat-strip-cell");
  await expect(cells).toHaveCount(28 * 5);
  // 最大值那天是 5 档：它的整列 5 格都亮，其余有作答的日子只亮更少的格。
  await expect(page.locator('.md-heat-strip-cell[data-level="5"]')).toHaveCount(5);
  const levels = await cells.evaluateAll((els) =>
    els.map((el) => Number(el.getAttribute("data-level"))),
  );
  expect(levels.filter((lv) => lv > 0 && lv < 5).length).toBeGreaterThanOrEqual(2);
});

// 回归：清理旧瀑布样式时把 `@keyframes md-landing-lit` 一并删了，而新的热力格仍在引用它。
// `animation-name` 指向不存在的关键帧时浏览器静默忽略，视觉上只是「动画没了」，没有任何报错，
// 所以逐条核对样式表：凡是被 `animation` / `animation-name` 引用的名字，都得有对应的 `@keyframes`。
test("现代风：样式表里引用的每个动画名都有对应的 @keyframes", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await expect(page.locator(".md-root").first()).toBeVisible();

  const report = await page.evaluate(() => {
    const defined = new Set<string>();
    const used = new Map<string, string>();
    const walk = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSKeyframesRule) {
          defined.add(rule.name);
        } else if (rule instanceof CSSStyleRule) {
          for (const name of rule.style.animationName.split(",")) {
            const n = name.trim();
            if (n && n !== "none" && !n.startsWith("var(")) used.set(n, rule.selectorText);
          }
          // 嵌套规则（CSS nesting）也是 CSSStyleRule 的子规则。
          if (rule.cssRules?.length) walk(rule.cssRules);
        } else if ("cssRules" in rule) {
          walk((rule as CSSGroupingRule).cssRules);
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        walk(sheet.cssRules);
      } catch {
        // 跨域样式表读不了，也不是我们的样式。
      }
    }
    return { definedCount: defined.size, missing: [...used].filter(([n]) => !defined.has(n)) };
  });

  expect(report.definedCount, "没读到任何 @keyframes，检测本身失效").toBeGreaterThan(10);
  expect(
    report.missing.map(([name, selector]) => `${name}（${selector}）`),
    "有动画名没有对应的 @keyframes",
  ).toEqual([]);
});

// 现代版答题卡与像素版共用取数（core 的 `answer_card`）。像素版的 e2e 靠 `div.grid button`，
// 那条路径在现代风下摸不到，这里单独守一遍：筛选、跳转、格子名字里带状态。
test("现代风答题卡：筛选、跳转与格子的无障碍名", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });
  await page.goto("/exam");
  await expect(page.locator(".md-root").first()).toBeVisible();

  // 标记第 1 题、作答一题。现代风的单选 / 多选框都视觉隐藏（`pointer-events: none`），可点的是
  // 整行（`fixtures.option` 点的是控件本身，这里用不了）。抽到单选还是多选是随机的：点行的中心，
  // 对两种题型都落在可点区域内（多选题的行就是 label；单选题的行里 label 铺满了整行，见 R19）。
  // 不能点行内的 `strong`：单选题里它被 label 的覆盖层盖住，Playwright 的命中检测会一直重试到超时。
  await page.getByRole("button", { name: "标记", exact: true }).first().click();
  await page.locator("main .md-opt").first().click();
  await expect(page.getByText(/已作答\s*1\s*\/\s*40/).first()).toBeVisible();

  await page.getByRole("button", { name: "答题卡" }).first().click();
  const card = page.getByRole("dialog", { name: "答题卡" });
  await expect(card).toBeVisible();
  const cells = card.locator(".md-cell");
  await expect(cells).toHaveCount(40);

  // 当前题 + 标记：名字里要带状态（以前只有颜色 / 角标，读屏听不到）。
  await expect(cells.first()).toHaveAttribute("aria-current", "true");
  await expect(cells.first()).toHaveAccessibleName(/第 1 题.*已标记/);
  // 可见的题号就是 "1"；角标 `!` 是装饰（`aria-hidden`），状态已经写进上面的名字里。
  await expect(cells.first().locator(".md-cell-no")).toHaveText("1");
  await expect(cells.first().locator(".md-cell-flag")).toHaveAttribute("aria-hidden", "true");

  // 筛选：未答 39 题；标记 1 题；而且筛选不改格子对应的题号。
  // 筛选胶囊是 `ChipGroup` 单选（`role=radio`）；跳转胶囊仍是动作按钮。
  await card.getByRole("radio", { name: "未答", exact: true }).click();
  await expect(cells).toHaveCount(39);
  await card.getByRole("radio", { name: "标记", exact: true }).click();
  await expect(cells).toHaveCount(1);
  await expect(cells.first().locator(".md-cell-no")).toHaveText("1");

  // 「下一个未答」从当前题往后找，落在第 2 题。
  await card.getByRole("radio", { name: "全部" }).click();
  await card.getByRole("button", { name: "下一个未答" }).click();
  await expect(card).toBeHidden();
  // 现代风题卡头部按设计板用等宽 `Q 02 / 040` 读数，不再显示「第 2 / 40 题」。
  await expect(page.getByText(/Q 02 \/ 040/).first()).toBeVisible();

  // 点第 10 格直接跳到第 10 题。
  await page.getByRole("button", { name: "答题卡" }).first().click();
  await card.getByRole("radio", { name: "全部" }).click();
  await cells.nth(9).click();
  await expect(card).toBeHidden();
  await expect(page.getByText(/Q 10 \/ 040/).first()).toBeVisible();
});

// 版式不能依赖 `:has()`（Firefox 120 及以下不支持）：练习 / 考试页的形态由 Rust 写在 <body> 上。
// 判据是标记的生命周期：进入时有、练习 → 考试这类跳转里不被旧页面的清理抹掉、离开后没有。
test("页面形态标记：进入、切换、离开都对（body[data-page-mode]）", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
  });
  const mode = () => page.locator("body").getAttribute("data-page-mode");

  await page.goto("/practice");
  await expect(page.locator(".md-practice")).toBeVisible();
  await expect.poll(mode).toBe("practice");

  // 站内跳到考试页（调谐台，不整页重载）：新页面先写、旧页面后清，必须仍是 exam。
  await page.keyboard.press("Control+k");
  await page.locator(".md-palette-input").fill("模拟考试");
  const item = page.locator(".md-palette-item").filter({ hasText: "/exam" }).first();
  await expect(item).toBeVisible();
  await item.click();
  await expect(page.locator(".md-exam")).toBeVisible();
  await expect.poll(mode).toBe("exam");

  // 回首页：考试仍在进行，站标先过「离开考试？」确认框（站内导航统一契约），
  // 确认离开后两种形态的标记都应已清掉。
  await page.locator('a[href="/"]').first().click();
  const leave = page.getByRole("dialog", { name: "离开考试？" });
  await expect(leave).toBeVisible();
  await leave.getByRole("button", { name: "确认离开" }).click();
  await expect(page.locator(".md-practice, .md-exam")).toHaveCount(0);
  await expect.poll(mode).toBeNull();
});

// 输入框的图标内边距以前靠 `.md-input-wrap:has(.md-adorn-left)`；老浏览器没有它，图标就压在文字上。
// 现代风的搜索框现在都走命令面板 / `ModernInput`，页面里已没有现成的带前缀 `ui::Input` 用例；
// 这里注入一份与 `ui::Input` 相同的标记，守住共享控件那条 CSS 契约。
test("带前缀图标的输入框让出左内边距（属性选择器，不依赖 :has）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<div id="adorn-fixture" class="md-input-wrap" data-adorn-left>' +
        '<span class="md-adorn md-adorn-left"><svg></svg></span>' +
        '<input class="md-input" /></div>',
    );
  });
  const wrap = page.locator("#adorn-fixture");
  await expect(wrap).toBeVisible();
  await expect(wrap.locator(".md-adorn-left")).toBeVisible();
  await expect(wrap).not.toHaveAttribute("data-adorn-right", /.*/);
  const pad = await wrap.locator(".md-input").evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
  expect(pad, "有前缀图标时输入框左内边距应为 30px").toBe(30);
});

// 单选题的整行都要能点：以前只有文字宽度的 `<label>` 可点，行右侧空白与内边距点了没反应，
// 而多选题的行本身就是 `<label>`、点哪都算 —— 两种题型手感不一致。
// 判据是「落点命中 label 且真的选中」，而不只看样式：伪元素被别的规则盖住时样式在、点击却丢。
test("现代风选项行：单选题整行可点，交卷后的只读态不可点", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });

  // 练习页：翻到一道单选题（题型是随机的，翻到才有得测，翻不到就红，不悄悄跳过）。
  await page.goto("/practice");
  await expect(page.locator("main .md-opt").first()).toBeVisible();
  // 只数**选项行内**的单选：页头题库胶囊（ChipGroup）也是 `role=radio`，
  // 宽选择器会把它们算进来、让「还没翻到单选题」的判断失真。
  const radios = page.locator('main .md-opt [role="radio"]');
  for (let i = 0; i < 60 && (await radios.count()) === 0; i++) {
    await page.getByRole("button", { name: /下一题/ }).first().click();
    await settleFrames(page);
  }
  await expect(radios.first(), "60 题内应出现单选题").toBeAttached();

  const rows = page.locator("main .md-opt");
  const checked = () =>
    radios.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked") === "true"));
  // 行内三个落点：中部空白、右侧空白、左内边距。每次点完看选中的是不是这一行。
  for (const [name, at] of [
    ["右侧空白", (r: { x: number; width: number }) => r.x + r.width * 0.9],
    ["中部空白", (r: { x: number; width: number }) => r.x + r.width * 0.6],
    ["左内边距", (r: { x: number; width: number }) => r.x + 6],
  ] as const) {
    const row = 1;
    // 先选别的行，再点目标落点：避免「本来就选着」造成假通过。
    await rows.nth(0).locator("label").click();
    await expect.poll(async () => (await checked())[row]).toBe(false);
    // 坐标必须在「先选别的行」**之后**再量：点选会让页面重排（答案解析等内容插入），
    // 之前量的坐标会过期，点击落到别处 —— 那是用例的竞态，不是功能丢点击。
    await settleFrames(page);
    const box = await rows.nth(row).boundingBox();
    if (!box) throw new Error("选项行不可见");
    const x = at(box);
    const y = box.y + box.height / 2;
    const hit = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.tagName, [x, y]);
    expect(hit, `${name}应命中 label（伪元素铺满了行）`).toBe("LABEL");
    await page.mouse.click(x, y);
    await expect.poll(async () => (await checked())[row], `点${name}应选中这一行`).toBe(true);
  }

  // 考试页：交卷后进入只读回顾，点行内空白不能改答案，光标不是手型。
  await page.goto("/exam");
  await expect(page.locator("main .md-opt").first()).toBeVisible();
  await page.getByRole("button", { name: "交卷", exact: true }).first().click();
  await page
    .getByRole("dialog", { name: "确认交卷？" })
    .getByRole("button", { name: "确认交卷" })
    .click();
  await page.keyboard.press("Escape");
  // 交卷后先落在整页结算（设计板 `结算 / QSO REPORT`），「返回窗口」才回到逐题回顾。
  await page.getByRole("button", { name: "返回窗口" }).click();
  const first = page.locator("main .md-opt").first();
  await expect(first).toBeVisible();
  const readonlyInfo = await first.evaluate((row) => {
    const label = row.querySelector("label");
    return {
      // 多选题的行本身就是 label（`row.tagName === "LABEL"`），没有内层 label 可量。
      cursor: label && row.tagName !== "LABEL" ? getComputedStyle(label, "::before").cursor : null,
      disabled: (row.querySelector('[role="radio"],[role="checkbox"]') as HTMLButtonElement | null)?.disabled,
    };
  });
  expect(readonlyInfo.disabled, "交卷后选项应为只读").toBe(true);
  if (readonlyInfo.cursor !== null) {
    expect(readonlyInfo.cursor, "只读态的整行覆盖层不应显示手型").toBe("default");
  }
  const marks = page.locator('main .md-opt [role="radio"], main .md-opt [role="checkbox"]');
  const before = await marks.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")));
  const box = await first.boundingBox();
  if (!box) throw new Error("选项行不可见");
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
  await settleFrames(page);
  expect(await marks.evaluateAll((els) => els.map((e) => e.getAttribute("aria-checked")))).toEqual(before);
});

// ---------------------------------------------------------------------------------------------
// `.md-link`（行内文字链接）与 `.md-link-row`（首页入口列表的一行）曾共用一个类名：全站 36 个行内链接被一并
// 撑成 `flex` + 36px 高 + `margin-inline: -8px` 的「列表行」（`/radio-law` 一页 22 个，`/developers` 段内链接的
// 盒子比整段还宽 16px）。i18n_layout 的现代风档把它报成「文本裁剪」才被发现 —— 而那一档此前从没人跑过。
// ---------------------------------------------------------------------------------------------

/** 行内链接的几何：高度对比所在行高、外边距、是否比父容器更宽。 */
function inlineLinkGeometry(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("main a.md-link"))
      .filter((a) => !a.closest(".md-link-list"))
      .map((a) => {
        const c = getComputedStyle(a);
        const r = a.getBoundingClientRect();
        const pr = (a.parentElement as Element).getBoundingClientRect();
        const lineH = parseFloat(getComputedStyle(a.parentElement as Element).lineHeight) || parseFloat(c.fontSize) * 1.5;
        return {
          text: (a.textContent ?? "").trim().slice(0, 16),
          h: r.height,
          lineH,
          marginL: c.marginLeft,
          marginR: c.marginRight,
          overflowsParent: r.right - pr.right,
        };
      }),
  );
}

// `/mistake-topics` 不在名单里：改版后页头出口是描边按钮（`md-btn-line`），页面上不再有
// 行内链接；该页的出口与热力格由 `mistake_topics_modern.spec.ts` 覆盖。
for (const route of ["/developers", "/radio-law"]) {
  test(`现代风：${route} 的行内链接是文字，不是 36px 的列表行`, async ({ page }) => {
    await seed(page, "modern");
    await page.goto(route);
    await expect(page.locator("main a.md-link").first()).toBeVisible();
    // 法规卷头的来源链接先出现，等两卷正文中的专项练习链接也全部就绪再测量。
    if (route === "/radio-law") await expect(page.locator(".md-rl-cite-go")).toHaveCount(22);
    const links = await inlineLinkGeometry(page);
    expect(links.length, "页面上应有行内链接（否则这条用例什么也没测）").toBeGreaterThan(0);
    for (const l of links) {
      expect(l.h, `「${l.text}」高 ${l.h}px，比所在行高 ${l.lineH}px 的 1.3 倍还高 —— 被撑成了列表行`).toBeLessThanOrEqual(l.lineH * 1.3);
      expect(l.marginL, `「${l.text}」不该有负外边距`).toBe("0px");
      expect(l.marginR).toBe("0px");
      expect(l.overflowsParent, `「${l.text}」比父容器还宽`).toBeLessThanOrEqual(1);
    }
  });
}

test("现代风首页：快速入口是五块不等大磁贴（第二块占两列）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/");

  const tiles = page.locator(".md-quick-cell");
  await expect(tiles).toHaveCount(5);
  // 五块都是真链接。
  for (const tile of await tiles.all()) {
    expect(await tile.getAttribute("href")).toMatch(/^\//);
  }

  // 只有第一块带橙描边；第二块在桌面占两列。
  await expect(tiles.nth(0)).toHaveClass(/md-quick-accent/);
  await expect(tiles.nth(1)).toHaveClass(/md-quick-wide/);
  await expect(page.locator(".md-quick-accent")).toHaveCount(1);
  const columns = await page
    .locator(".md-bento")
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(columns, "桌面应是三列").toBe(3);
  const wide = await tiles.nth(1).evaluate((el) => getComputedStyle(el).gridColumnStart);
  expect(wide, "第二块应跨两列").toBe("span 2");
});

// 西语长标签 + 320px：`.md-btn` 是固定高度、强制单行的药丸，标签一长就比所在行还宽，把整页撑出横向滚动。
// `mobile_overflow` 的现代风档（`E2E_UI_STYLE=modern`）才扫得到，而那一档此前没人跑过。
// `/nec` 改版后那行长标签（「方向增益」标题）是面板标题而不是按钮，页面上已没有 `md-btn-wrap`；
// 「必须存在可换行按钮」只对 `/backup` 成立，两页都仍要守文档不横向溢出。
for (const route of ["/backup", "/nec"]) {
  test(`现代风 西语 320px：${route} 的长标签按钮不把页面撑出横向滚动`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.addInitScript(() => {
      if (window !== window.top) return;
      localStorage.setItem("locale", "es");
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("theme", "dark");
    });
    await page.goto(route);
    if (route === "/backup") {
      const wrapped = page.locator("main button.md-btn-wrap").first();
      await expect(wrapped, "长标签按钮应带 md-btn-wrap（kit::btn_wrap_class）").toBeVisible();
    }
    await settleFrames(page);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, "文档横向溢出").toBeLessThanOrEqual(0);
    // 标签没有溢出按钮自己的盒子（折行而不是溢出）。
    const spill = await page.locator("main button.md-btn-wrap").evaluateAll((els) =>
      els.map((e) => e.scrollWidth - e.clientWidth).filter((d) => d > 1),
    );
    expect(spill, "标签溢出了按钮的盒子").toEqual([]);
  });
}

test("现代风：短标签的按钮加了 md-btn-wrap 也不变（高度仍是控件高）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/backup");
  const btns = page.locator("main button.md-btn-wrap");
  await expect(btns.first()).toBeVisible();
  const heights = await btns.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  // 中文标签都放得下一行：每个按钮都应是 `--md-control-h`（40px），不因为允许换行而变高或变矮。
  // 不写死数量 —— 备份页每加一个操作就会多一个 `md-btn-wrap`，写死 3 会跟着页面内容变红。
  expect(heights.length, "没量到带 md-btn-wrap 的按钮").toBeGreaterThan(0);
  expect(
    heights.every((h) => h === 40),
    `有按钮不是控件高（实际 ${heights.join(" / ")}）`,
  ).toBe(true);
});

// 分类浏览的题目卡：面板头（题号 · 分类 + 题型）+ 题干 + 盒式选项。
//
// 回归：卡片曾经只有一串胶囊和题干，题干首行被前导胶囊推到右边、换行后回到最左边，
// 左边缘呈锯齿；正确项也只靠颜色标出。现在按设计板 `.s9-qcard-*`：头栏是一行、
// 题干与选项从内沿起排（同一条竖线），正确项的键上带 ✓（文字通道，读屏 / 色觉障碍 /
// 灰度打印都认得出）。
for (const width of [390, 1280] as const) {
  test(`现代风题目卡：${width}px 下头栏带题号与分类、题干左边缘对齐、正确项带 ✓`, async ({ page }) => {
    await seed(page, "modern");
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/browse");
    const card = page.locator(".md-qcard").first();
    await expect(card).toBeVisible();
    await settleFrames(page);

    const m = await card.evaluate((el) => {
      const head = el.querySelector(".md-qcard-head");
      const title = el.querySelector(".md-qcard-title");
      const kind = el.querySelector(".md-qcard-kind");
      const q = el.querySelector(".md-qcard-q");
      if (!head || !title || !kind || !q) return { missing: true };
      // 逐行量题干：Range 的每一块 client rect 就是一行。
      const range = document.createRange();
      range.selectNodeContents(q);
      const lines = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
      const opts = [...el.querySelectorAll(".md-qcard-opt")];
      const keyText = (o: Element) => (o.querySelector(".md-qcard-key")?.textContent ?? "").trim();
      const cs = getComputedStyle(el);
      return {
        missing: false,
        titleText: (title.textContent ?? "").trim(),
        // 分类名不许被省略号截断（分类名是「这是什么题」的答案，截了就读不出来）
        titleTruncated: title.scrollWidth > title.clientWidth + 1,
        kindText: (kind.textContent ?? "").trim(),
        qLines: lines.map((r) => Math.round(r.left)),
        qLeft: Math.round(q.getBoundingClientRect().left),
        titleLeft: Math.round(title.getBoundingClientRect().left),
        // 卡片内容左沿（border box + 1px 描边）：头栏与正文都必须从内沿之后起排
        contentLeft: Math.round(
          el.getBoundingClientRect().left + parseFloat(cs.borderLeftWidth),
        ),
        headBottom: head.getBoundingClientRect().bottom,
        qTop: q.getBoundingClientRect().top,
        rightKeys: opts.filter((o) => o.getAttribute("data-right") === "true").map(keyText),
        otherKeys: opts.filter((o) => o.getAttribute("data-right") !== "true").map(keyText),
        docOverflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });

    expect(m.missing, "题目卡里找不到头栏 / 题干").toBe(false);
    if (m.missing) return;
    // 头栏写出「题号 · 分类」：分类名来自 core 数据（`P` 码 → 一级分类），两套皮肤都要有。
    expect(m.titleText, "卡片头没有题号与分类").toMatch(/\S+ · \S+/);
    expect(m.titleTruncated, "头栏分类名被截断了（英文 / 西语长分类名应折行）").toBe(false);
    expect(["单选", "多选"], "头栏没有题型标签").toContain(m.kindText);

    // 题干每一行的左边缘一致，且与头栏标题同一条竖线、都落在卡片内沿之后。
    expect(new Set(m.qLines).size, `题干各行左边缘不一致：${JSON.stringify(m.qLines)}`).toBe(1);
    expect(m.qLines[0], "题干没有从自己的盒子左沿起排").toBe(m.qLeft);
    expect(m.titleLeft, "头栏标题与题干不在同一条左边缘").toBe(m.qLeft);
    expect(m.qLeft, "题干压到了卡片描边上").toBeGreaterThan(m.contentLeft);

    // 正确项的键上带 ✓（颜色之外的第二条通道）；干扰项不带。
    expect(m.rightKeys.length, "题目卡没有标出正确项").toBeGreaterThan(0);
    expect(m.rightKeys.every((t) => t.startsWith("✓")), `正确项缺少 ✓：${JSON.stringify(m.rightKeys)}`).toBe(true);
    expect(m.otherKeys.every((t) => !t.startsWith("✓")), `干扰项被标成了正确：${JSON.stringify(m.otherKeys)}`).toBe(true);

    // 头栏与题干是上下两个块：头栏底边在题干顶部之上。
    expect(m.headBottom, "头栏与题干挤在同一行").toBeLessThanOrEqual(m.qTop + 1);
    expect(m.docOverflow, "文档横向溢出").toBeLessThanOrEqual(0);
  });
}

// ---------------------------------------------------------------------------------------------
// 知识卡片：设计板 review 板的三块面板（翻卡 / 掌握度 / 滤波与队列）与 7/5 双栏。
// ---------------------------------------------------------------------------------------------
test("现代风知识卡片：翻卡面板、S 表、分格进度与滤波开关", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/cards?deck=phonetic");
  await expect(page.getByRole("heading", { name: "闪卡 / FLIP" })).toBeVisible();

  // 7/5 双栏在桌面并排（窄屏单列另有用例）。
  const cols = page.locator(".md-cols-7-5");
  await expect(cols).toBeVisible();
  expect(
    await cols.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length),
  ).toBe(2);

  // 三块面板共用 `md-section-title` 头栏。
  await expect(page.getByRole("heading", { name: "掌握度 / S-METER" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "滤波与队列分布", exact: true })).toBeVisible();

  // 掌握度是半圆表盘 + 40 格进度，不是像素风的两段色条。
  await expect(page.getByRole("img", { name: /当前卡组/ })).toBeVisible();
  const bar = page.getByTestId("card-mastery-bar");
  await expect(bar).toBeVisible();
  await expect(bar.locator(".md-bar-cells")).toBeVisible();
  await expect(bar.locator(".md-bar-cell")).toHaveCount(40);

  // 滤波与队列：画的是本轮队列的真实 S 级分布（10 根柱，柱顶是张数）。
  // 新卡组本轮 10 张新卡全部记 S0，所以第一根柱的读数是 10、其余为 0
  // （10 = `core::card_review::NEW_PER_DAY`，改了那个常量这里要跟着改）。
  const queueChart = page.getByRole("img", { name: /队列 S 级分布/ });
  await expect(queueChart).toBeVisible();
  await expect(queueChart.locator(".md-dist-bars i")).toHaveCount(10);
  await expect(queueChart.locator(".md-dist-value")).toHaveCount(10);
  await expect(queueChart.locator(".md-dist-value").first()).toHaveText("10");
  await expect(queueChart.locator(".md-dist-value").nth(1)).toHaveText("0");
  // 柱体与读数对读屏隐藏，分布要写进图的名字里（只列非空的几档）。
  await expect(queueChart).toHaveAttribute("aria-label", /S0 10$/);
  // 直方图的标签与柱顶读数、柱体三行同列宽（对齐模式）：标签行与读数行的列中心逐根对齐。
  const centers = await page.evaluate(() => {
    const mid = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    const vals = [...document.querySelectorAll(".md-dist-values .md-dist-value")].map(mid);
    const labels = [...document.querySelectorAll(".md-dist-labels[data-aligned] > *")].map(mid);
    return { vals, labels };
  });
  expect(centers.labels.length).toBe(10);
  centers.vals.forEach((v, i) => expect(Math.abs(v - centers.labels[i])).toBeLessThan(1));

  // 滤波是开关（`aria-checked`），不再是像素风的 ChipToggle（`aria-pressed`）。
  const filter = page.getByRole("switch", { name: "只保留 S5 以下" });
  await expect(filter).toBeVisible();
  await expect(filter).toHaveAttribute("aria-checked", "false");
  await filter.click();
  await expect(filter).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("button", { name: "翻面查看答案" })).toBeVisible();

  // 翻面：卡面本身是按钮，翻开后出现 22px 的释义与「收起释义」。
  await page.getByRole("button", { name: "翻面查看答案" }).click();
  await expect(page.getByTestId("card-back")).toHaveText("Alfa");
  await expect(page.getByRole("button", { name: "收起释义" })).toBeVisible();

  // 现代风里没有像素卡外壳。
  await expect(page.locator("main .pxl-card")).toHaveCount(0);
});

test("现代风知识卡片：评级后分布移动、焦点回到卡面、可收起释义、新卡组切换不留残影", async ({
  page,
}) => {
  await seed(page, "modern");
  await page.goto("/cards?deck=phonetic");
  const queueChart = page.getByRole("img", { name: /队列 S 级分布/ });
  await expect(queueChart.locator(".md-dist-value").first()).toHaveText("10");

  // 翻开 → 收起释义（现代风的卡面是开关，不是只翻开）→ 再翻开。
  const face = page.getByRole("button", { name: "翻面查看答案" });
  await face.click();
  await expect(page.getByTestId("card-back")).toHaveText("Alfa");
  await page.getByRole("button", { name: "收起释义" }).click();
  await expect(page.getByTestId("card-back")).toBeHidden();
  await face.click();
  await expect(page.getByTestId("card-back")).toHaveText("Alfa");

  // 评级「记得」：间隔 2 天 → S1，所以队列分布变成 S0=9、S1=1，总数仍是 10。
  await page.getByRole("button", { name: /^记得/ }).click();
  await expect(queueChart.locator(".md-dist-value").nth(0)).toHaveText("9");
  await expect(queueChart.locator(".md-dist-value").nth(1)).toHaveText("1");
  await expect(page.getByText("本轮剩余 9 张")).toBeVisible();
  // 评级按钮随翻面态变禁用，焦点要由下一张卡面接过，不能掉回 body。
  await expect(page.getByRole("button", { name: "翻面查看答案" })).toBeFocused();

  // 切卡组：加载期间读数面板不显示上一个卡组的队列。
  await page.getByRole("radio", { name: "Q 简语" }).click();
  await expect(page.getByRole("button", { name: "翻面查看答案" })).toBeVisible();
  const sum = await queueChart
    .locator(".md-dist-value")
    .evaluateAll((els) => els.reduce((n, el) => n + Number(el.textContent), 0));
  expect(sum, "新卡组的队列只有它自己的新卡（≤ 每日新卡额度）").toBeLessThanOrEqual(10);
});

// ---------------------------------------------------------------------------------------------
// 手机宽度下的版式与可读性回归。
// 都在 390px、粗指针下量**渲染结果**：类名换了但版式没坏时不该红，版式坏了类名还在时必须红。
// ---------------------------------------------------------------------------------------------
test.describe("手机宽度版式回归", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  // 关卡带上的站名是 `/map` 的主标识，窄屏下不能被截成「Radio regulations and …」。
  for (const [locale, label] of [["en", "英文"], ["es", "西语"]] as const) {
    test(`通联路线：${label}关卡名不被截断`, async ({ page }) => {
      await seed(page, "modern");
      await page.addInitScript((l) => localStorage.setItem("locale", l), locale);
      await page.goto("/map");
      await expect(page.locator(".md-stage-flow-label").first()).toBeVisible();
      await settleFrames(page);
      const r = await page.evaluate(() => {
        const names = Array.from(document.querySelectorAll<HTMLElement>(".md-stage-flow-label"));
        return {
          total: names.length,
          // 两个方向都要量：站名既可能被单行 `text-overflow: ellipsis` 截掉（水平溢出，
          // `scrollHeight` 不变），也可能被 `line-clamp` 截掉（垂直溢出）。
          // 只量一个方向，换成另一种写法时用例照样绿。
          cut: names
            .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
            .map((e) => e.textContent),
        };
      });
      expect(r.total, "没找到关卡").toBeGreaterThan(0);
      expect(r.cut, `这些关卡名被截断了：${r.cut.join(" | ")}`).toEqual([]);
    });
  }

  // 输入框 16px、答案却是 12px，读数层级是倒的。
  test("小工具：计算结果字号不小于输入框的 90%（≤640）", async ({ page }) => {
    await seed(page, "modern");
    await page.goto("/tools#dbm-power");
    await expect(page.locator("main .bg-inset").first()).toBeVisible();
    await settleFrames(page);
    const r = await page.evaluate(() => {
      const result = document.querySelector("main .bg-inset") as HTMLElement;
      const input = document.querySelector("main input.md-input, main input") as HTMLElement;
      return {
        result: parseFloat(getComputedStyle(result).fontSize),
        input: parseFloat(getComputedStyle(input).fontSize),
      };
    });
    expect(r.input, "没量到输入框字号").toBeGreaterThan(0);
    expect(r.result, `结果 ${r.result}px 比输入框 ${r.input}px 小太多：答案的层级比字段还低`).toBeGreaterThanOrEqual(
      r.input * 0.9,
    );
  });

  // 「更多字段」展开钮——现代风下是整行按钮：行高 1.4 以上、不带下划线、有 chevron、高度 ≥ 44。
  test("通联日志：「更多字段」是带 chevron 的整行按钮，不再是下划线粗体字", async ({ page }) => {
    await seed(page, "modern");
    await page.goto("/log");
    const btn = page.getByRole("button", { name: /更多字段/ });
    await expect(btn).toBeVisible();
    await btn.scrollIntoViewIfNeeded();
    const m = await btn.evaluate((el) => {
      const cs = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      return {
        h: b.height,
        underline: cs.textDecorationLine,
        lh: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize),
        hasIcon: !!el.querySelector("svg"),
        expanded: el.getAttribute("aria-expanded"),
      };
    });
    expect(m.h, "按钮高度低于触控目标").toBeGreaterThanOrEqual(44);
    expect(m.underline, "现代风下不该再用下划线当按钮").not.toContain("underline");
    expect(m.lh, "折行后行高太小，第二行会顶着第一行").toBeGreaterThanOrEqual(1.2);
    expect(m.hasIcon, "缺少展开 chevron").toBe(true);
    expect(m.expanded).toBe("false");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
  });

  // 浏览页的筛选面板（设计板 `筛选 / FILTER`）：窄屏操作行折行但不横向溢出，
  // 分类胶囊收进右下角抽屉；桌面搜索框与题库胶囊同处一行。
  test("题库浏览：窄屏筛选行折行不溢出、分类收进抽屉；桌面搜索与题库胶囊同行", async ({ page }) => {
    await seed(page, "modern");
    await page.goto("/browse");
    const search = page.getByPlaceholder("搜索题干 / 答案 / 解析…");
    await expect(search).toBeVisible();
    const phone = await page.evaluate(() => {
      const chips = document.querySelector(".md-menu-chips") as HTMLElement | null;
      return {
        docOverflow: document.documentElement.scrollWidth - innerWidth,
        chipsDisplay: chips ? getComputedStyle(chips).display : "missing",
      };
    });
    expect(phone.docOverflow, "筛选面板不能把整页撑出横向滚动").toBeLessThanOrEqual(1);
    expect(phone.chipsDisplay, "窄屏的分类胶囊应收进抽屉").toBe("none");

    await page.setViewportSize({ width: 1280, height: 900 });
    await settleFrames(page);
    const desktop = await page.evaluate(() => {
      const input = document.querySelector(".md-panel input[type='search']") as HTMLElement;
      const chip = document.querySelector(".md-panel .md-chip") as HTMLElement;
      return {
        sameRow: Math.abs(input.getBoundingClientRect().top - chip.getBoundingClientRect().top) < 30,
      };
    });
    expect(desktop.sameRow, "桌面的题库胶囊应与搜索框同处一行").toBe(true);
  });

  // dock 是常驻导航，不是脚注。
  test("底部 dock 的标签字号不小于 12px（中文）", async ({ page }) => {
    await seed(page, "modern");
    await page.goto("/");
    await expect(page.locator(".md-dock-item").first()).toBeVisible();
    const sizes = await page
      .locator(".md-dock-item span")
      .evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(sizes.length, "dock 里没有文字标签").toBeGreaterThan(0);
    for (const s of sizes) expect(s, `dock 标签 ${s}px 过小`).toBeGreaterThanOrEqual(12);
  });

  // F5-7（原「分组竖线」用例）：题库胶囊搬进顶部仪器条后，竖线类已删除，那条用例成了空洞断言。
  // 换成这次改版真正需要守的版式契约：题库胶囊在顶部仪器条里，筛选胶囊只在设置弹窗里。
  test("练习页：题库胶囊在顶部仪器条，筛选胶囊收进设置弹窗", async ({ page }) => {
    await seed(page, "modern");
    await page.addInitScript(() => {
      localStorage.setItem("ui:shortcutsHelpSeen:practice", "1");
    });
    await page.goto("/practice?bank=A");
    const bar = page.locator(".md-practice-bar");
    await expect(bar).toBeVisible();
    await expect(bar.locator('[data-slot="chip-group"]')).toBeVisible();
    // 页面上没有筛选胶囊（旧版头里那一行已删）；它们在设置弹窗里。
    await expect(page.getByRole("button", { name: "只练多选" })).toHaveCount(0);
    await page.locator(".md-rig-actions .md-icon-btn").click();
    await expect(page.locator(".md-chip-row").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "只练多选" })).toBeVisible();
  });
});

// 现代风考试页：设计板的「TX WINDOW / 通联窗口」——细条 + 9/3 双栏 + 右栏常驻答题卡；
// 交卷后换成整页结算（分类正确率 + 薄弱项），「返回窗口」回到逐题回顾。
test("现代风考试页：TX WINDOW 细条、右栏答题卡与整页结算", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });
  await page.goto("/exam");
  await expect(page.locator(".md-exam-head")).toBeVisible();
  await expect(page.locator(".md-exam-head-label")).toContainText("TX WINDOW");

  // 右栏是常驻格子（不打开抽屉）：40 格 + 分格进度条；题卡头部按设计板用等宽 Q 读数。
  await expect(page.locator(".md-exam-side .md-cell")).toHaveCount(40);
  await expect(page.locator(".md-exam-side [role='progressbar']")).toBeVisible();
  await expect(page.locator(".md-q-lead")).toHaveText(/Q 01 \/ 040/);

  await page.getByRole("button", { name: "交卷", exact: true }).first().click();
  await page
    .getByRole("dialog", { name: "确认交卷？" })
    .getByRole("button", { name: "确认交卷" })
    .click();
  const result = page.getByRole("dialog", { name: "成绩" });
  await expect(result).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(result).toBeHidden();

  // 整页结算：左得分 / S 表，右分类正确率与薄弱项；底栏与题卡都不再渲染。
  await expect(page.locator(".md-exam-report")).toBeVisible();
  await expect(page.getByRole("heading", { name: "分类正确率" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "薄弱项 / 需排查" })).toBeVisible();
  await expect(page.locator(".md-exam-side .md-cell")).toHaveCount(0);
  // 表盘与结论句同一口径（合格线 = S9）：一题没答是 0 / 40，差 30 题，读作 S0。
  await expect(page.locator(".md-exam-report-note", { hasText: "合格线 30 / 40 = S9" })).toContainText("读作 S0");

  await page.getByRole("button", { name: "返回窗口" }).click();
  await expect(page.locator(".md-exam-report")).toHaveCount(0);
  await expect(page.locator("main .md-opt").first()).toBeVisible();
});

// 窄屏（<1024）：右栏的常驻答题卡整列收起，同一组格子不在页面上画两遍；答题卡走底栏的抽屉。
test("现代风考试页：窄屏收起右栏答题卡，抽屉里仍有全部格子", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });
  await page.goto("/exam");
  await expect(page.locator(".md-exam-head")).toBeVisible();
  await expect(page.locator(".md-exam-side")).toBeHidden();

  await page.getByRole("button", { name: "答题卡" }).first().click();
  const card = page.getByRole("dialog", { name: "答题卡" });
  await expect(card).toBeVisible();
  await expect(card.locator(".md-cell")).toHaveCount(40);
});

// 考试进行中的站内跳转：原生 beforeunload 只覆盖刷新 / 关标签页，且浏览器不允许自定义文案；
// 顶栏 / 菜单 / 页脚里的站内链接改走自定义确认框，取消留在考试、确认才离开。
test("现代风考试进行中：站内导航走自定义退出确认", async ({ page }) => {
  await seed(page, "modern");
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:shortcutsHelpSeen:exam", "1");
  });
  await page.goto("/exam");
  await expect(page.locator("main .md-opt").first()).toBeVisible();

  // 顶栏链接行没有「首页」，回首页走左侧站标（与像素风同一口径）。
  await page.locator(".md-brand").click();
  const leave = page.getByRole("dialog", { name: "离开考试？" });
  await expect(leave).toBeVisible();
  await leave.getByRole("button", { name: "取消" }).click();
  await expect(leave).toBeHidden();
  expect(new URL(page.url()).pathname, "取消后应仍留在考试页").toBe("/exam");

  await page.locator(".md-brand").click();
  await expect(leave).toBeVisible();
  await leave.getByRole("button", { name: "确认离开" }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");
});

// ---------------------------------------------------------------------------------------------
// 考试设置里的键位表：触屏上没有键盘可按，整段不占位；鼠标设备照常显示。
// 隐藏规则（`kit.css` 的 `.md-shortcut-list`）必须挂在现代风自己的弹层 DOM 上：
// 曾经把类名写进了像素风弹窗，CSS 却只作用于现代风 —— 两头都成立、却永远对不上。
// ---------------------------------------------------------------------------------------------
test.describe("现代风考试设置的键位表", () => {
  async function openExamSettings(page: Page) {
    await seed(page, "modern");
    await page.goto("/exam");
    await expect(page.locator("main .md-opt").first()).toBeVisible();
    await page.locator("main").getByRole("button", { name: "设置", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "设置" });
    await expect(dialog).toBeVisible();
    return dialog;
  }

  test("鼠标设备：键位表可见", async ({ page }) => {
    const dialog = await openExamSettings(page);
    await expect(dialog.locator(".md-shortcut-list"), "弹层里没有键位表，用例失去意义").toHaveCount(1);
    await expect(dialog.locator(".md-shortcut-list")).toBeVisible();
  });

  test.describe("触屏", () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test("键位表整段不占位", async ({ page }) => {
      const dialog = await openExamSettings(page);
      // 先证明元素在 DOM 里：不在的话 `toBeHidden` 会空洞通过。
      await expect(dialog.locator(".md-shortcut-list"), "弹层里没有键位表，用例失去意义").toHaveCount(1);
      await expect(dialog.locator(".md-shortcut-list")).toBeHidden();
    });
  });
});

// ---------------------------------------------------------------------------------------------
// 窗口滚动条（`ui::ScrollBar`，两套皮肤共用）：只画在吸顶导航下沿与贴底固定层上沿之间。
// 原生窗口滚动条属于视口，会一头扎进顶栏、另一头扎进底栏；这里量真实几何，不只数节点个数。
// 判据见 `docs/ui/modern.md` §3 与 `docs/ui/pixel.md` 的「滚动模型」。
// ---------------------------------------------------------------------------------------------
test.describe("现代风：自绘窗口滚动条", () => {
  /** 滚动条、顶栏与贴底固定层的实测几何（全部是视口坐标）。 */
  async function edges(page: Page) {
    return page.evaluate(() => {
      const bar = document.querySelector<HTMLElement>(".md-scrollbar");
      const r = bar?.getBoundingClientRect();
      const nav = document.querySelector("[data-nav]")?.getBoundingClientRect();
      const layers = [...document.querySelectorAll("[data-fixed-bottom]")]
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.height > 0);
      return {
        shown: !!bar && getComputedStyle(bar).display !== "none",
        top: r?.top ?? -1,
        bottom: r?.bottom ?? -1,
        navBottom: nav?.bottom ?? -1,
        layerTop: layers.length ? Math.min(...layers.map((b) => b.top)) : window.innerHeight,
        layerCount: layers.length,
        vh: window.innerHeight,
      };
    });
  }

  async function openLongPage(page: Page, size: { width: number; height: number }) {
    await seed(page, "modern");
    await page.setViewportSize(size);
    await page.goto("/glossary");
    await expect(page.locator("main h1").first()).toBeVisible();
    await expect.poll(async () => (await edges(page)).shown, "页面不够长或滚动条没出现").toBe(true);
  }

  test("窄屏：上沿贴顶栏下沿，下沿贴 dock 上沿", async ({ page }) => {
    await openLongPage(page, { width: 700, height: 800 });
    // 先证明底部确有固定层，否则「下沿 = 视口底」也会通过，用例就空了。
    await expect.poll(async () => (await edges(page)).layerCount, "窄屏没有贴底固定层").toBeGreaterThan(0);
    await expect
      .poll(async () => {
        const e = await edges(page);
        return Math.abs(e.top - e.navBottom) <= 1 && Math.abs(e.bottom - e.layerTop) <= 1;
      })
      .toBe(true);
    const e = await edges(page);
    expect(e.layerTop, "dock 应当抬高了滚动条下沿").toBeLessThan(e.vh);
  });

  test("宽屏：没有底栏，下沿到视口底", async ({ page }) => {
    await openLongPage(page, { width: 1280, height: 800 });
    const e = await edges(page);
    expect(e.layerCount, "宽屏不该有贴底固定层").toBe(0);
    expect(Math.abs(e.bottom - e.vh)).toBeLessThanOrEqual(1);
    expect(Math.abs(e.top - e.navBottom)).toBeLessThanOrEqual(1);
  });

  // 回归：thumb 只有 10px 宽，拖动时指针稍微横向偏出就脱靶。
  // 不捕获指针的话 `pointermove` 不再送达 thumb（或被 `pointerleave` 直接结束），页面停在原地。
  test("拖动 thumb：指针横向偏出 thumb 之后仍继续滚动", async ({ page }) => {
    await openLongPage(page, { width: 1280, height: 600 });
    const thumb = page.locator(".md-scrollbar-thumb");
    const box = await thumb.boundingBox();
    expect(box, "thumb 没有渲染").not.toBeNull();
    if (!box) return;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const scrollY = () => page.evaluate(() => window.scrollY);
    expect(await scrollY()).toBe(0);

    await page.mouse.move(x, y);
    await page.mouse.down();
    // 一边往下拖，一边往左偏出 300px（远超 thumb 的 10px 宽）。
    await page.mouse.move(x - 300, y + 120, { steps: 8 });
    await expect.poll(scrollY, "偏出 thumb 之后拖拽中断了").toBeGreaterThan(0);
    const mid = await scrollY();
    await page.mouse.move(x - 300, y + 240, { steps: 8 });
    await expect.poll(scrollY).toBeGreaterThan(mid);
    await page.mouse.up();

    // 松手之后不再跟随：再动鼠标，页面不再滚。
    const after = await scrollY();
    await page.mouse.move(x - 300, y + 10, { steps: 4 });
    await page.waitForTimeout(100);
    expect(await scrollY()).toBe(after);
  });

  // 回归：固定层事后才出现（存储告警横幅）时，滚动条下沿要跟着让位。
  // ResizeObserver 只认得已登记的元素，新挂载的横幅靠 MutationObserver 补登记。
  test("横幅晚挂载：滚动条下沿让到横幅上沿，横幅关闭后复位", async ({ page }) => {
    await openLongPage(page, { width: 1280, height: 700 });
    expect((await edges(page)).layerCount).toBe(0);

    await page.evaluate(() =>
      window.dispatchEvent(new CustomEvent("ham-storage-write-failed", { detail: "logbook" })),
    );
    const banner = page.getByRole("alert").filter({ hasText: "本地存储空间已满" });
    await expect(banner).toBeVisible();
    await expect
      .poll(async () => {
        const e = await edges(page);
        return e.layerCount === 1 && Math.abs(e.bottom - e.layerTop) <= 1 && e.layerTop < e.vh;
      }, "滚动条下沿没有让到横幅上沿")
      .toBe(true);

    await banner.getByRole("button", { name: "知道了" }).click();
    await expect(banner).toBeHidden();
    await expect
      .poll(async () => {
        const e = await edges(page);
        return e.layerCount === 0 && Math.abs(e.bottom - e.vh) <= 1;
      }, "横幅关闭后滚动条没有复位")
      .toBe(true);
  });
});

// 怪物插画（`kit_modern::ModernMonster`）：形态由像素精灵名决定，`data-kind` 是定位依据。
// 地图上的「下一关」与战斗舞台共用同一套插画，战斗里玩家是 `hero`、对手是五种怪之一。
test("现代风：地图的下一关与战斗舞台都画矢量怪物（不是纹章、不是点阵）", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/map");
  const next = page.locator(".md-next-panel .md-mon");
  await expect(next).toHaveCount(1);
  await expect(next).toHaveAttribute("data-kind", /^(static|swr|noise|spur|fade)$/);
  await expect(next.locator("svg.md-mon-svg")).toHaveCount(1);
  const kind = await next.getAttribute("data-kind");

  await page.getByRole("link", { name: "开始通联" }).click();
  await expect(page).toHaveURL(/\/battle/);
  const stage = page.locator(".md-battle-stage");
  await expect(stage.locator('.md-mon[data-kind="hero"]')).toHaveCount(1);
  const enemies = stage.locator(".md-mon:not([data-kind='hero'])");
  await expect(enemies).toHaveCount(1);
  // 同一关在地图上和战斗里是同一种怪。
  await expect(enemies).toHaveAttribute("data-kind", kind ?? "");
  // 现代风不该混进像素精灵。
  await expect(stage.locator(".pxl-bob, .pxl-shake, .pxl-flash")).toHaveCount(0);
});

// 现代风通联日志（`pages/log/modern`）。录入面板的呼号框叫「对方呼号」（本台面板里还有一个
// placeholder 同为 BG4XXX 的呼号框，不能按 placeholder 定位）。
async function addQso(page: Page, call: string) {
  await page.getByRole("textbox", { name: "对方呼号" }).fill(call);
  await page.getByRole("button", { name: "添加记录" }).click();
}

test("现代风通联日志：展开的 DXCC 申请表随新增通联刷新", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/log");
  await expect(page.getByRole("heading", { level: 1, name: "通联日志" })).toBeVisible();
  await addQso(page, "JA1AA");

  const awards = page.locator("#awards");
  await awards.getByRole("button", { name: /DXCC 申请记录表/ }).click();
  const table = awards.getByRole("table", { name: "DXCC 申请记录表" });
  await expect(table.locator("tbody tr")).toHaveCount(1);

  // 表格展开着再记一条新实体：表格要自己多一行（以前只有按钮上的条数会变）。
  await addQso(page, "W1AW");
  await expect(table.locator("tbody tr")).toHaveCount(2);
});

test("现代风通联日志：「清空」在标题栏、不夹在筛选控件里，且仍要二次确认", async ({ page }) => {
  await seed(page, "modern");
  await page.goto("/log");
  await expect(page.getByRole("heading", { level: 1, name: "通联日志" })).toBeVisible();
  const panel = page.locator("section", { has: page.getByRole("heading", { name: /QSO LOG/ }) });
  // 没有记录时不画清空按钮。
  await expect(panel.getByRole("button", { name: "清空", exact: true })).toHaveCount(0);

  await addQso(page, "JA1AA");
  const clear = panel.getByRole("button", { name: "清空", exact: true });
  await expect(clear).toBeVisible();
  // 它在标题栏（`.md-section-title`）里，而不是筛选栏里。
  await expect(panel.locator(".md-section-title").getByRole("button", { name: "清空", exact: true })).toHaveCount(1);

  await clear.click();
  await page.getByRole("dialog").getByRole("button", { name: "取消" }).click();
  await expect(panel.getByRole("row", { name: /JA1AA/ })).toHaveCount(1);
});

test("现代风：页内跳转走平滑滚动；像素风、减少动效与关闭动效下即时到位", async ({ page }) => {
  await seed(page, "modern");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/prefixes");
  await page.waitForSelector(".md-pfx-index-row");
  const behavior = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  expect(await behavior(), "现代风根滚动容器应是 smooth").toBe("smooth");

  // 平滑滚动 = 点击后逐帧滚过中间位置，而不是一帧跳到终点。
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.evaluate(() => {
    const w = window as unknown as { __scrollSamples?: number[] };
    w.__scrollSamples = [];
    const started = performance.now();
    const tick = () => {
      w.__scrollSamples!.push(Math.round(window.scrollY));
      if (performance.now() - started < 900) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.locator(".md-pfx-index-row").nth(4).click();
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { message: "点击索引后没有滚动" })
    .toBeGreaterThan(400);
  const samples = await page.evaluate(
    () => (window as unknown as { __scrollSamples: number[] }).__scrollSamples,
  );
  const max = Math.max(...samples);
  const intermediates = new Set(samples.filter((y) => y > 4 && y < max - 4));
  expect(intermediates.size, "应逐帧经过中间位置，而不是一帧到位").toBeGreaterThan(1);

  // prefers-reduced-motion：CSS 全站规则压回 auto。
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await behavior(), "减少动效时不应平滑滚动").toBe("auto");

  // 设置里的「像素动效：关」：现代风半边同样压回 auto。
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => localStorage.setItem("ui:pixelMotion", "off"));
  await page.reload();
  await page.waitForSelector(".md-pfx-index-row");
  expect(await behavior(), "关闭动效时不应平滑滚动").toBe("auto");

  // 像素风一直是 auto（不做平滑滚动）。
  // 新开一页：本页的 `seed` 初始化脚本会在每次 reload 时把风格写回 modern。
  const pixel = await page.context().newPage();
  await seed(pixel, "pixel");
  await pixel.setViewportSize({ width: 1440, height: 900 });
  await pixel.goto("/prefixes");
  await expect(pixel.locator("html")).toHaveAttribute("data-ui-style", "pixel");
  await expect(pixel.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await pixel.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    "像素风不做平滑滚动",
  ).toBe("auto");
  await pixel.close();
});

test("现代风：阅读进度叠在顶栏底边刻度上，滚过的刻度按渐变点亮且只动 transform", async ({ page }) => {
  await seed(page, "modern");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/glossary");
  await expect(page.locator(".md-gloss-entry").first()).toBeVisible();
  // 不再有单独放在页面最上面的一条进度条。
  await expect(page.locator(".md-scroll-progress")).toHaveCount(0);

  const readTickProgress = () =>
    page.evaluate(() => {
      const layer = document.querySelector(".md-nav-progress") as HTMLElement;
      const cover = getComputedStyle(layer, "::after");
      const tx = /matrix\([^)]*,\s*([-\d.]+),\s*[-\d.]+\)/.exec(cover.transform)?.[1];
      return {
        backgroundImage: getComputedStyle(layer).backgroundImage,
        maskImage: getComputedStyle(layer).maskImage,
        coverColor: cover.backgroundColor,
        animationName: cover.animationName,
        animationTimeline: cover.animationTimeline,
        translateX: tx ? Number(tx) : 0,
        navSweepTimeline: getComputedStyle(
          document.querySelector(".md-nav") as HTMLElement,
          "::after",
        ).animationTimeline,
      };
    });

  const start = await readTickProgress();
  expect(start.backgroundImage, "点亮刻度保留橙 → 紫 → 蓝渐变").toContain("linear-gradient");
  expect(start.maskImage, "底色只覆盖刻度线本身").toContain("repeating-linear-gradient");
  expect(start.coverColor).toBe("rgb(58, 68, 96)");
  expect(start.animationName, "滚动进度只做盖片的 transform 动画").toBe("md-nav-tick-cover");
  expect(start.animationTimeline).toBe("scroll(root)");
  expect(start.navSweepTimeline, "顶栏 ::after 只留给时间驱动的换页读条").toBe("auto");
  expect(start.translateX, "页顶时盖片未移开，没有点亮的刻度").toBe(0);

  await page.evaluate(() => window.scrollTo({ top: 800, behavior: "instant" }));
  await page.waitForFunction(() => window.scrollY >= 700);
  await settleFrames(page);
  const mid = await readTickProgress();
  const width = await page.evaluate(() => document.querySelector(".md-nav")!.getBoundingClientRect().width);
  expect(mid.translateX, "滚动后盖片右移、露出左侧已读刻度").toBeGreaterThan(0);
  expect(mid.translateX, "未滚到底时不全部点亮").toBeLessThan(width * 0.9);

  const atBottom = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    return new Promise<number>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const cover = getComputedStyle(
          document.querySelector(".md-nav-progress") as HTMLElement,
          "::after",
        );
        const tx = /matrix\([^)]*,\s*([-\d.]+),\s*[-\d.]+\)/.exec(cover.transform)?.[1];
        resolve(tx ? Number(tx) : 0);
      }));
    });
  });
  expect(atBottom, "滚到底时盖片完全移开").toBeGreaterThan(width * 0.95);

  // 减少动效时不点亮（与原来顶栏进度条的降级口径一致）。
  await page.emulateMedia({ reducedMotion: "reduce" });
  await settleFrames(page);
  const reduced = await readTickProgress();
  expect(reduced.animationName).toBe("none");
  expect(reduced.translateX, "减少动效时保持全灰刻度").toBe(0);
});

test("现代风：首屏与换页读条并入顶栏刻度，不再有视口顶端的 route-sweep", async ({ page }) => {
  await seed(page, "modern");
  // 1024 是原先进度线仍会显示在视口顶端的宽度（≥1280 被像素风规则藏掉）：
  // 并入刻度后不该再露出那条独立的固定进度条。
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/glossary");
  await expect(page.locator(".md-gloss-entry").first()).toBeVisible();
  expect(
    await page.locator(".route-sweep").evaluate((el) => getComputedStyle(el).display),
    "现代风不该再显示视口顶端的独立读条",
  ).toBe("none");

  const readSweep = () =>
    page.evaluate(() => {
      const nav = document.querySelector(".md-nav") as HTMLElement;
      const cs = getComputedStyle(nav, "::after");
      return {
        sweep: nav.getAttribute("data-sweep"),
        backgroundImage: cs.backgroundImage,
        maskImage: cs.maskImage,
        animationName: cs.animationName,
        animationTimeline: cs.animationTimeline,
        opacity: Number(cs.opacity),
      };
    });

  const first = await readSweep();
  expect(first.sweep).toBe("1");
  expect(first.backgroundImage, "读条使用同一橙 → 紫 → 蓝渐变").toContain("linear-gradient");
  expect(first.maskImage, "读条只点亮刻度线本身").toContain("repeating-linear-gradient");
  expect(first.animationName, "首屏从左往右点亮一次").toContain("md-nav-tick-fill");
  expect(first.animationTimeline, "读条是时间驱动，不是滚动进度").toBe("auto");
  // 扫完后淡出，让位给滚动进度层。
  await expect.poll(async () => (await readSweep()).opacity).toBe(0);

  // 路由切换时重播：摘掉 data-sweep → 强制回流 → 加回后，刻度从左侧重新扫起。
  type SweepState = { restarted: boolean; rightInset: number };
  await page.evaluate(() => {
    const nav = document.querySelector(".md-nav") as HTMLElement;
    (window as unknown as { __sweep: SweepState }).__sweep = {
      restarted: false,
      rightInset: Number.NaN,
    };
    const observer = new MutationObserver(() => {
      if (nav.getAttribute("data-sweep") !== "1") return;
      const state = (window as unknown as { __sweep: SweepState }).__sweep;
      state.restarted = true;
      requestAnimationFrame(() => {
        const clip = getComputedStyle(nav, "::after").clipPath;
        state.rightInset = Number(/inset\([^ ]+ ([\d.]+)%/.exec(clip)?.[1] ?? NaN);
      });
    });
    observer.observe(nav, { attributes: true, attributeFilter: ["data-sweep"] });
  });
  await page.locator('.md-nav a[href="/practice"]').first().click();
  await expect(page).toHaveURL(/\/practice$/);
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { __sweep?: SweepState }).__sweep?.rightInset ?? Number.NaN,
      ),
    )
    .not.toBeNaN();
  const restarted = await page.evaluate(
    () => (window as unknown as { __sweep: SweepState }).__sweep,
  );
  expect(restarted.restarted, "换页后应重新挂上 data-sweep").toBe(true);
  expect(restarted.rightInset, "重播时从左侧重新扫起，不直接停在满格").toBeGreaterThan(0);

  // 减少动效时不扫亮（与像素风读条的降级口径一致）。
  await page.emulateMedia({ reducedMotion: "reduce" });
  await settleFrames(page);
  expect(
    await page.evaluate(
      () => getComputedStyle(document.querySelector(".md-nav") as HTMLElement, "::after").animationName,
    ),
  ).toBe("none");
});
