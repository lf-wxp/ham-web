import { expect, test, type Page } from "./fixtures";

// 现代风动态背景（静默频段）：偏好写入 / 生效档位 / 换页脉冲 / 做题页 / 减少动效 / 皮肤切换清理 /
// 西语窄屏设置行布局。档位解析规则在 core::live_bg 有单测，这里验证真实 DOM 契约。

async function seedModern(page: Page, theme: "dark" | "light" = "dark") {
  await page.addInitScript((t) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", t);
    // 换页脉冲只有约 1.1s：在 animationstart 上计数，慢机上也不会因为
    // 点击后隔了几百毫秒才轮询而错过 running 窗口。
    const w = window as unknown as { __liveBurstStarts?: number };
    w.__liveBurstStarts = 0;
    document.addEventListener(
      "animationstart",
      (ev) => {
        const anim = ev as AnimationEvent;
        if (anim.animationName !== "md-live-burst" || anim.pseudoElement) return;
        const target = ev.target;
        if (target instanceof Element && target.classList.contains("md-live-burst")) {
          w.__liveBurstStarts = (w.__liveBurstStarts ?? 0) + 1;
        }
      },
      true,
    );
  }, theme);
}

async function openSettings(page: Page) {
  await page.locator(".md-frame-gear").click();
  const panel = page.locator(".md-settings-panel");
  await expect(panel).toBeVisible();
  return panel;
}

/** 换页一次性脉冲已触发的次数（只数 `.md-live-burst` 本体，不重复数 `::after`）。 */
async function burstStarts(page: Page) {
  return page.evaluate(
    () => (window as unknown as { __liveBurstStarts?: number }).__liveBurstStarts ?? 0,
  );
}

async function burstAttr(page: Page) {
  return page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"));
}

/** 等 `.md-live-burst` 的动画（含第二圈）播完，用来验证下一次换页能重播。 */
async function waitBurstIdle(page: Page) {
  await page.waitForFunction(
    () => {
      const el = document.querySelector(".md-live-burst");
      return !el || el.getAnimations().every((a) => a.playState !== "running");
    },
    undefined,
    { timeout: 5000 },
  );
}

/** 第二轨道卫星点、主弧亮迹、弧顶反射节点、台站电报灯、调谐游标与波段标尺（伪元素）的动画状态与几何。 */
async function liveBgFx(page: Page) {
  return page.evaluate(() => {
    const style = (selector: string, pseudo: string) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el, pseudo) : null;
    };
    const a = style(".md-live-trace[data-trace='a']", "::before");
    const b = style(".md-live-trace[data-trace='b']", "::before");
    const c = style(".md-live-trace[data-trace='c']", "::before");
    const node = style(".md-live-trace[data-trace='a']", "::after");
    const cw = style(".md-live-station", "::before");
    const beaconEl = document.querySelector(".md-live-beacon");
    const beacon = beaconEl ? getComputedStyle(beaconEl) : null;
    const greylineEl = document.querySelector(".md-live-greyline");
    const greyline = greylineEl ? getComputedStyle(greylineEl) : null;
    const greylineMove = greylineEl ? getComputedStyle(greylineEl, "::before") : null;
    const layer = style(".md-live-bg", "::after");
    const ruler = style(".md-live-bg", "::before");
    const orbitB = style(".md-live-orbit[data-orbit='b']", "::after");
    return {
      signalA: a ? { name: a.animationName, play: a.animationPlayState, path: a.getPropertyValue("offset-path") } : null,
      signalB: b ? { name: b.animationName, play: b.animationPlayState, path: b.getPropertyValue("offset-path") } : null,
      signalC: c ? c.animationName : null,
      nodeA: node ? { name: node.animationName, play: node.animationPlayState } : null,
      cw: cw ? { name: cw.animationName, play: cw.animationPlayState } : null,
      beacon: beacon ? { name: beacon.animationName, play: beacon.animationPlayState } : null,
      greyline: greyline ? { name: greyline.animationName, play: greyline.animationPlayState } : null,
      greylineMove: greylineMove
        ? { name: greylineMove.animationName, play: greylineMove.animationPlayState }
        : null,
      cursor: layer ? { name: layer.animationName, play: layer.animationPlayState, display: layer.display } : null,
      ruler: ruler ? { content: ruler.content, display: ruler.display } : null,
      orbitB: orbitB
        ? { name: orbitB.animationName, play: orbitB.animationPlayState, path: orbitB.getPropertyValue("offset-path") }
        : null,
    };
  });
}

test("动态背景：默认完整档，切换静默写入存储并在刷新后保留", async ({ page }) => {
  await seedModern(page);
  await page.goto("/reference");
  const html = page.locator("html");
  const layer = page.locator(".md-live-bg");
  await expect(layer).toHaveCount(1);
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-stars")).toBeVisible();
  await expect(page.locator(".md-live-twinkle")).toHaveCount(3);
  await expect(page.locator(".md-live-earth")).toBeVisible();
  await expect(page.locator(".md-live-meridian")).toHaveCount(2);
  await expect(page.locator(".md-live-meridian").first()).toBeVisible();
  await expect(page.locator(".md-live-orbit").first()).toBeVisible();
  await expect(page.locator(".md-live-orbit[data-orbit='b']")).toBeVisible();
  await expect(page.locator(".md-live-ping")).toHaveCount(2);
  await expect(page.locator(".md-live-station")).toBeVisible();
  await expect(page.locator(".md-live-meteor")).toBeVisible();
  await expect(page.locator(".md-live-beacon")).toHaveCount(1);
  await expect(page.locator(".md-live-greyline")).toHaveCount(1);
  await expect(page.locator(".md-live-burst")).toHaveCount(1);
  expect(await burstAttr(page)).toBe(false);
  expect(await burstStarts(page)).toBe(0);

  const panel = await openSettings(page);
  const group = panel.getByRole("radiogroup", { name: "动态背景" });
  await group.getByRole("radio", { name: "静默", exact: true }).click();
  await expect(html).toHaveAttribute("data-live-bg", "static");
  await expect(layer).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("ui:liveBg")))
    .toBe("off");

  await page.reload();
  await expect(html).toHaveAttribute("data-live-bg", "static");
  const reopened = await openSettings(page);
  const reopenGroup = reopened.getByRole("radiogroup", { name: "动态背景" });
  await expect(reopenGroup.getByRole("radio", { name: "静默", exact: true })).toBeChecked();
  await reopenGroup.getByRole("radio", { name: "自动", exact: true }).click();
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("ui:liveBg")))
    .toBe("auto");
});

test("动态背景：系统减少动态效果时默认静默且换页不触发脉冲", async ({ page }) => {
  await seedModern(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "static");
  await expect(page.locator(".md-live-bg")).toBeHidden();
  await page.locator('.md-nav a[href="/reference"]').first().click();
  await expect(page).toHaveURL(/\/reference$/);
  expect(await burstAttr(page)).toBe(false);
  expect(await burstStarts(page)).toBe(0);
});

test("动态背景：首页收起与传播模拟同构的层，只留星空、呼吸星点、地球地平线与波段标尺", async ({ page }) => {
  await seedModern(page);
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(html).toHaveAttribute("data-live-bg-quiet", "home");
  await expect(page.locator(".md-live-stars")).toBeVisible();
  await expect(page.locator(".md-live-twinkle").first()).toBeVisible();
  await expect(page.locator(".md-live-earth")).toBeVisible();
  await expect(page.locator(".md-live-meridian")).toHaveCount(2);
  await expect(page.locator(".md-live-meridian").first()).toBeVisible();
  const homePseudo = await page.evaluate(() => {
    const layer = document.querySelector(".md-live-bg");
    if (!layer) throw new Error("找不到动态背景层");
    return {
      ruler: getComputedStyle(layer, "::before").display,
      cursor: getComputedStyle(layer, "::after").display,
    };
  });
  expect(homePseudo).toEqual({ ruler: "block", cursor: "none" });
  for (const sel of [
    ".md-live-trace",
    ".md-live-orbit",
    ".md-live-sweep",
    ".md-live-ping",
    ".md-live-station",
    ".md-live-beacon",
    ".md-live-greyline",
    ".md-live-meteor",
    ".md-live-burst",
  ]) {
    await expect(page.locator(sel).first(), `首页应收起 ${sel}`).toBeHidden();
  }
  // 离开首页：收起属性摘掉、完整背景恢复，换页脉冲照常触发。
  await page.locator('.md-nav a[href="/reference"]').first().click();
  await expect(page).toHaveURL(/\/reference$/);
  await expect(html).not.toHaveAttribute("data-live-bg-quiet", "home");
  await expect(page.locator(".md-live-orbit[data-orbit='b']")).toBeVisible();
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(1);
  // 回到首页：收起属性回来，不写换页脉冲、也不残留上一页的属性。
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(html).toHaveAttribute("data-live-bg-quiet", "home");
  expect(await burstAttr(page)).toBe(false);
  expect(await burstStarts(page)).toBe(1);
});

test("动态背景：浅色保留墨线与小点，只隐藏静态星空底点并照常触发换页脉冲", async ({ page }) => {
  await seedModern(page, "light");
  await page.goto("/reference");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-bg")).toBeVisible();
  await expect(page.locator(".md-live-earth")).toBeVisible();
  const display = await page.evaluate(() => {
    const pick = (selector: string) =>
      [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el).display);
    const layer = document.querySelector(".md-live-bg");
    const earth = document.querySelector(".md-live-earth");
    const traceA = document.querySelector(".md-live-trace[data-trace='a']");
    const orbitB = document.querySelector(".md-live-orbit[data-orbit='b']");
    const station = document.querySelector(".md-live-station");
    return {
      stars: pick(".md-live-stars"),
      twinkles: pick(".md-live-twinkle"),
      traces: pick(".md-live-trace"),
      meridians: pick(".md-live-meridian"),
      orbit: pick(".md-live-orbit"),
      sweep: pick(".md-live-sweep"),
      pings: pick(".md-live-ping"),
      station: pick(".md-live-station"),
      beacon: pick(".md-live-beacon"),
      greyline: pick(".md-live-greyline"),
      meteor: pick(".md-live-meteor"),
      burst: pick(".md-live-burst"),
      signalA: traceA ? getComputedStyle(traceA, "::before").animationName : null,
      nodeA: traceA ? getComputedStyle(traceA, "::after").animationName : null,
      cw: station ? getComputedStyle(station, "::before").animationName : null,
      ruler: layer ? getComputedStyle(layer, "::before").display : null,
      cursor: layer ? getComputedStyle(layer, "::after").animationName : null,
      orbitB: orbitB ? getComputedStyle(orbitB, "::after").animationName : null,
      earthBefore: earth ? getComputedStyle(earth, "::before").display : null,
      earthAfter: earth ? getComputedStyle(earth, "::after").display : null,
      earthShadow: earth ? getComputedStyle(earth).boxShadow : null,
      earthOpacity: earth ? getComputedStyle(earth).opacity : null,
    };
  });
  expect(display).toEqual({
    stars: ["none"],
    twinkles: ["block", "block", "block"],
    traces: ["block", "block", "block"],
    meridians: ["block", "block"],
    orbit: ["block", "block"],
    sweep: ["block"],
    pings: ["block", "block"],
    station: ["block"],
    beacon: ["block"],
    greyline: ["block"],
    meteor: ["block"],
    burst: ["block"],
    signalA: "md-live-signal",
    nodeA: "md-live-node",
    cw: "md-live-cw",
    ruler: "block",
    cursor: "md-live-ruler",
    orbitB: "md-live-orbit-b",
    earthBefore: "block",
    earthAfter: "block",
    earthShadow: "none",
    earthOpacity: "0.72",
  });
  // 浅色下换页同样触发一次性脉冲（墨线提亮后在纸面上可见）。
  await page.locator('.md-nav a[href="/tools"]').first().click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(1);
});

test("动态背景：换页触发一次性信标脉冲，首屏不播，切页可重播", async ({ page }) => {
  await seedModern(page);
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "full");
  expect(await burstAttr(page)).toBe(false);
  expect(await burstStarts(page)).toBe(0);

  await page.locator('.md-nav a[href="/reference"]').first().click();
  await expect(page).toHaveURL(/\/reference$/);
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(1);

  await waitBurstIdle(page);

  await page.locator('.md-nav a[href="/tools"]').first().click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(2);
  // 背景层不随换页重建（脉冲只是属性重播）。
  await expect(page.locator(".md-live-bg")).toHaveCount(1);
});

test("动态背景：做题页路由不写换页脉冲属性，离开后恢复触发", async ({ page }) => {
  await seedModern(page);
  await page.goto("/tools");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "full");

  await page.locator('.md-nav a[href="/practice"]').first().click();
  await expect(page).toHaveURL(/\/practice$/);
  await expect(page.locator("body")).toHaveAttribute("data-page-mode", "practice");
  // 做题页 CSS 隐藏整层，档位属性仍是 full；换页脉冲不写，上一页的残留也不保留。
  await expect(html).toHaveAttribute("data-live-bg", "full");
  expect(await burstAttr(page)).toBe(false);
  expect(await burstStarts(page)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(1);
});

test("动态背景：完整档的轨道、弧亮迹、反射节点、电报灯、灰线与调谐游标运行，切后台暂停", async ({ page }) => {
  await seedModern(page);
  await page.goto("/reference");
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-orbit[data-orbit='b']")).toBeVisible();
  const fx = await liveBgFx(page);
  expect(fx.signalA?.name).toBe("md-live-signal");
  expect(fx.signalA?.play).toBe("running");
  expect(fx.signalA?.path).toContain("ellipse(");
  expect(fx.signalB?.name).toBe("md-live-signal");
  expect(fx.signalB?.path).toContain("ellipse(");
  expect(fx.signalC).toBe("md-live-signal");
  expect(fx.nodeA?.name).toBe("md-live-node");
  expect(fx.nodeA?.play).toBe("running");
  expect(fx.cw?.name).toBe("md-live-cw");
  expect(fx.cw?.play).toBe("running");
  expect(fx.beacon?.name).toBe("md-live-cw");
  expect(fx.beacon?.play).toBe("running");
  expect(fx.greyline?.name).toBe("md-live-greyline");
  expect(fx.greyline?.play).toBe("running");
  expect(fx.greylineMove?.name).toBe("md-live-greyline-move");
  expect(fx.greylineMove?.play).toBe("running");
  expect(fx.ruler?.display).toBe("block");
  expect(fx.cursor?.name).toBe("md-live-ruler");
  expect(fx.cursor?.play).toBe("running");
  expect(fx.orbitB?.name).toBe("md-live-orbit-b");
  expect(fx.orbitB?.play).toBe("running");
  expect(fx.orbitB?.path).toContain("ellipse(");

  await page.evaluate(() => document.documentElement.setAttribute("data-live-bg-paused", "true"));
  const paused = await liveBgFx(page);
  expect(paused.signalA?.play).toBe("paused");
  expect(paused.signalB?.play).toBe("paused");
  expect(paused.nodeA?.play).toBe("paused");
  expect(paused.cw?.play).toBe("paused");
  expect(paused.beacon?.play).toBe("paused");
  expect(paused.greyline?.play).toBe("paused");
  expect(paused.greylineMove?.play).toBe("paused");
  expect(paused.cursor?.play).toBe("paused");
  expect(paused.orbitB?.play).toBe("paused");
  await page.evaluate(() => document.documentElement.removeAttribute("data-live-bg-paused"));
  const resumed = await liveBgFx(page);
  expect(resumed.signalA?.play).toBe("running");
  expect(resumed.nodeA?.play).toBe("running");
  expect(resumed.cw?.play).toBe("running");
  expect(resumed.beacon?.play).toBe("running");
  expect(resumed.greyline?.play).toBe("running");
  expect(resumed.greylineMove?.play).toBe("running");
  expect(resumed.cursor?.play).toBe("running");
  expect(resumed.orbitB?.play).toBe("running");
});

test("动态背景：轻动档留静层（含经线 / 标尺）与前两条弧线、电报灯，隐藏其余动态层", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedModern(page);
  await page.goto("/reference");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "lite");
  const display = await page.evaluate(() => {
    const pick = (selector: string) =>
      [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el).display);
    const layer = document.querySelector(".md-live-bg");
    const station = document.querySelector(".md-live-station");
    const beacon = document.querySelector(".md-live-beacon");
    const pseudo = (selector: string, name: string) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el, name).display : null;
    };
    return {
      layer: pick(".md-live-bg"),
      stars: pick(".md-live-stars"),
      twinkles: pick(".md-live-twinkle"),
      earth: pick(".md-live-earth"),
      meridians: pick(".md-live-meridian"),
      traces: pick(".md-live-trace"),
      traceSignalA: pseudo(".md-live-trace[data-trace='a']", "::before"),
      traceSignalB: pseudo(".md-live-trace[data-trace='b']", "::before"),
      traceNodeA: pseudo(".md-live-trace[data-trace='a']", "::after"),
      traceNodeB: pseudo(".md-live-trace[data-trace='b']", "::after"),
      ruler: layer ? getComputedStyle(layer, "::before").display : null,
      cursor: layer ? getComputedStyle(layer, "::after").display : null,
      orbit: pick(".md-live-orbit"),
      sweep: pick(".md-live-sweep"),
      pings: pick(".md-live-ping"),
      station: pick(".md-live-station"),
      stationBefore: station ? getComputedStyle(station, "::before").display : null,
      stationAfter: station ? getComputedStyle(station, "::after").display : null,
      cwAnim: station ? getComputedStyle(station, "::before").animationName : null,
      beacon: pick(".md-live-beacon"),
      beaconAnim: beacon ? getComputedStyle(beacon).animationName : null,
      greyline: pick(".md-live-greyline"),
      meteor: pick(".md-live-meteor"),
      burst: pick(".md-live-burst"),
    };
  });
  expect(display).toEqual({
    layer: ["block"],
    stars: ["block"],
    twinkles: ["block", "block", "block"],
    earth: ["block"],
    meridians: ["block", "block"],
    traces: ["block", "block", "none"],
    traceSignalA: "block",
    traceSignalB: "block",
    traceNodeA: "none",
    traceNodeB: "none",
    ruler: "block",
    cursor: "none",
    orbit: ["none", "none"],
    sweep: ["none"],
    pings: ["none", "none"],
    station: ["block"],
    stationBefore: "block",
    stationAfter: "none",
    cwAnim: "md-live-cw",
    beacon: ["block"],
    beaconAnim: "md-live-cw",
    greyline: ["none"],
    meteor: ["none"],
    burst: ["block"],
  });
  // 轻动档换页同样播一次性脉冲（窄屏走底部 dock 切页）。
  await page.locator('.md-dock a[href="/tools"]').click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect.poll(() => burstStarts(page)).toBe(1);
});

test("动态背景：超宽矮视口下第三条弧线仍落在视口内", async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await seedModern(page);
  await page.goto("/reference");
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "full");
  const rect = await page.evaluate(() => {
    const trace = document.querySelector(".md-live-trace[data-trace='c']");
    if (!(trace instanceof HTMLElement)) throw new Error("找不到第三条弧线");
    const box = trace.getBoundingClientRect();
    return { top: box.top, bottom: box.bottom, viewport: window.innerHeight };
  });
  expect(rect.top).toBeGreaterThanOrEqual(0);
  expect(rect.bottom).toBeLessThanOrEqual(rect.viewport);
});

test("动态背景：切回像素风摘掉属性与节点，切回现代风恢复", async ({ page }) => {
  await seedModern(page);
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-live-bg", "full");

  const panel = await openSettings(page);
  await panel.getByRole("radio", { name: "像素风", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(() => ({
        style: localStorage.getItem("ui:uiStyle"),
        tier: document.documentElement.getAttribute("data-live-bg"),
        layer: document.querySelectorAll(".md-live-bg").length,
      })),
    )
    .toEqual({ style: "pixel", tier: null, layer: 0 });

  await page.evaluate(() => localStorage.setItem("ui:uiStyle", "modern"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-bg")).toHaveCount(1);
});

test("动态背景：西语 320px 设置抽屉新增行不横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", "dark");
    localStorage.setItem("locale", "es");
  });
  await page.goto("/");
  await expect(page.locator(".md-nav").first()).toBeVisible();

  const panel = await openSettings(page);
  const row = panel.locator(".md-settings-row").filter({ hasText: "Fondo dinámico" });
  await expect(row).toHaveCount(1);
  const group = row.getByRole("radiogroup", { name: "Fondo dinámico" });
  for (const name of ["Automático", "Completo", "Desactivado"]) {
    await expect(group.getByRole("radio", { name, exact: true })).toBeVisible();
  }

  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const sheet = document.querySelector(".md-settings-panel");
    const target = [...document.querySelectorAll(".md-settings-row")].find(
      (el) => el.textContent?.includes("Fondo dinámico"),
    );
    if (!(sheet instanceof HTMLElement) || !(target instanceof HTMLElement)) {
      throw new Error("settings panel / live-bg row not found");
    }
    const right = sheet.getBoundingClientRect().right;
    const overflow = [...target.querySelectorAll("*")]
      .filter((el) => el.getBoundingClientRect().right > right + 1)
      .map((el) => el.textContent?.trim() ?? "");
    return {
      page: root.scrollWidth - root.clientWidth,
      panel: sheet.scrollWidth - sheet.clientWidth,
      row: target.scrollWidth - target.clientWidth,
      overflow,
    };
  });
  expect(metrics.page, "页面不应横向滚动").toBeLessThanOrEqual(1);
  expect(metrics.panel, "设置抽屉不应横向溢出").toBeLessThanOrEqual(1);
  expect(metrics.row, "动态背景设置行不应横向溢出").toBeLessThanOrEqual(1);
  expect(metrics.overflow, "设置行控件不应越出面板").toEqual([]);
});

type S9Runtime = {
  setBoard: (id: string) => void;
  setPreviewWidth: (width: number, opt?: { commit?: boolean }) => void;
  syncChrome: () => void;
  state: { liveBg: string; theme: string };
};

test("动态背景：S9 设计板与产品同口径（偏好 / 生效档位 / 首页收起 / 做题板 / 移动预览）", async ({ page }) => {
  const designOrigin =
    process.env.E2E_DESIGN_URL ?? `http://127.0.0.1:${process.env.E2E_DESIGN_PORT ?? "4174"}`;
  await page.goto(`${designOrigin}/docs/design/modern/s9-console-design.html#/reference`);
  await page.waitForFunction(
    () => {
      const w = window as unknown as { S9?: { setBoard?: unknown } };
      return Boolean(w.S9?.setBoard && document.querySelector("#board .s9-page"));
    },
    undefined,
    { timeout: 30_000 },
  );
  const html = page.locator("html");
  const layer = page.locator(".s9-live-bg");
  await expect(html).toHaveAttribute("data-live-bg-pref", "auto");
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(layer).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-stars")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-earth")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-meridian")).toHaveCount(2);
  await expect(page.locator(".s9-live-meridian").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-orbit").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-orbit[data-orbit='b']")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-ping")).toHaveCount(2);
  await expect(page.locator(".s9-live-twinkle")).toHaveCount(3);
  await expect(page.locator(".s9-live-station")).toHaveCount(1);
  await expect(page.locator(".s9-live-beacon")).toHaveCount(1);
  await expect(page.locator(".s9-live-greyline")).toHaveCount(1);
  await expect(page.locator(".s9-live-meteor")).toHaveCount(1);
  await expect(page.locator(".s9-live-burst")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"))).toBe(false);
  const s9fx = await page.evaluate(() => {
    const a = document.querySelector(".s9-live-trace[data-trace='a']");
    const b = document.querySelector(".s9-live-orbit[data-orbit='b']");
    const layer = document.querySelector(".s9-live-bg");
    const station = document.querySelector(".s9-live-station");
    const beacon = document.querySelector(".s9-live-beacon");
    const greyline = document.querySelector(".s9-live-greyline");
    return {
      signal: a ? getComputedStyle(a, "::before").animationName : null,
      node: a ? getComputedStyle(a, "::after").animationName : null,
      cw: station ? getComputedStyle(station, "::before").animationName : null,
      beacon: beacon ? getComputedStyle(beacon).animationName : null,
      greyline: greyline ? getComputedStyle(greyline).animationName : null,
      ruler: layer ? getComputedStyle(layer, "::before").display : null,
      cursor: layer ? getComputedStyle(layer, "::after").animationName : null,
      orbitB: b ? getComputedStyle(b, "::after").animationName : null,
    };
  });
  expect(s9fx).toEqual({
    signal: "s9-live-signal",
    node: "s9-live-node",
    cw: "s9-live-cw",
    beacon: "s9-live-cw",
    greyline: "s9-live-greyline",
    ruler: "block",
    cursor: "s9-live-ruler",
    orbitB: "s9-live-orbit-b",
  });

  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setBoard("practice");
  });
  await expect(html).toHaveAttribute("data-live-bg", "static");
  await expect(layer).toHaveCSS("display", "none");
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"))).toBe(false);

  // home 板与产品首页同口径：收起与传播模拟同构的层，只留星空、呼吸星点与地球地平线；不写换页脉冲。
  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setBoard("home");
  });
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(html).toHaveAttribute("data-live-bg-quiet", "home");
  await expect(page.locator(".s9-live-stars")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-twinkle").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-earth")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-meridian").first()).toHaveCSS("display", "block");
  const s9HomePseudo = await page.evaluate(() => {
    const layer = document.querySelector(".s9-live-bg");
    if (!layer) throw new Error("找不到 s9 动态背景层");
    return {
      ruler: getComputedStyle(layer, "::before").display,
      cursor: getComputedStyle(layer, "::after").display,
    };
  });
  expect(s9HomePseudo).toEqual({ ruler: "block", cursor: "none" });
  for (const sel of [
    ".s9-live-trace",
    ".s9-live-orbit",
    ".s9-live-sweep",
    ".s9-live-ping",
    ".s9-live-station",
    ".s9-live-beacon",
    ".s9-live-greyline",
    ".s9-live-meteor",
    ".s9-live-burst",
  ]) {
    await expect(page.locator(sel).first(), `home 板收起 ${sel}`).toHaveCSS("display", "none");
  }
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"))).toBe(false);

  // 离开 home 板：收起属性摘掉，真正切板（首屏之后）从台站锚点放一次一次性脉冲，静默板不写。
  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setBoard("tools");
  });
  await expect(html).not.toHaveAttribute("data-live-bg-quiet", "home");
  await expect(html).toHaveAttribute("data-live-bg-burst", "");
  await expect(page.locator(".s9-live-trace").first()).toHaveCSS("display", "block");
  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setPreviewWidth(390, { commit: true });
  });
  await expect(html).toHaveAttribute("data-live-bg", "lite");
  await expect(layer).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-stars")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-twinkle").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-earth")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-station")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-beacon")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-greyline")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-meridian").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-meteor")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-orbit").first()).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-orbit[data-orbit='b']")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-sweep")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-trace[data-trace='c']")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-trace[data-trace='b']")).toHaveCSS(
    "animation-duration",
    "180s",
  );
  const s9Lite = await page.evaluate(() => {
    const layer = document.querySelector(".s9-live-bg");
    const station = document.querySelector(".s9-live-station");
    const trace = document.querySelector(".s9-live-trace[data-trace='a']");
    return {
      ruler: layer ? getComputedStyle(layer, "::before").display : null,
      cursor: layer ? getComputedStyle(layer, "::after").display : null,
      cw: station ? getComputedStyle(station, "::before").display : null,
      node: trace ? getComputedStyle(trace, "::after").display : null,
    };
  });
  expect(s9Lite).toEqual({ ruler: "block", cursor: "none", cw: "block", node: "none" });

  await page.evaluate(() => {
    const s9 = (window as unknown as { S9: S9Runtime }).S9;
    s9.state.liveBg = "off";
    s9.syncChrome();
  });
  await expect(html).toHaveAttribute("data-live-bg-pref", "off");
  await expect(html).toHaveAttribute("data-live-bg", "static");
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"))).toBe(false);
  await page.evaluate(() => {
    const s9 = (window as unknown as { S9: S9Runtime }).S9;
    s9.state.liveBg = "full";
    s9.syncChrome();
  });
  await expect(html).toHaveAttribute("data-live-bg", "full");
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-live-bg-burst"))).toBe(false);

  // 设计板浅色同样隐藏静态星空底点、保留墨线动态层。
  await page.evaluate(() => {
    const s9 = (window as unknown as { S9: S9Runtime }).S9;
    s9.state.theme = "light";
    s9.syncChrome();
  });
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".s9-live-stars")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-trace").first()).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-orbit[data-orbit='b']")).toHaveCSS("display", "block");
  const s9Light = await page.evaluate(() => {
    const layer = document.querySelector(".s9-live-bg");
    const meridian = document.querySelector(".s9-live-meridian[data-meridian='a']");
    const trace = document.querySelector(".s9-live-trace[data-trace='a']");
    const station = document.querySelector(".s9-live-station");
    const beacon = document.querySelector(".s9-live-beacon");
    const greyline = document.querySelector(".s9-live-greyline");
    return {
      ruler: layer ? getComputedStyle(layer, "::before").display : null,
      cursor: layer ? getComputedStyle(layer, "::after").animationName : null,
      meridian: meridian ? getComputedStyle(meridian).display : null,
      node: trace ? getComputedStyle(trace, "::after").animationName : null,
      cw: station ? getComputedStyle(station, "::before").animationName : null,
      beacon: beacon ? getComputedStyle(beacon).animationName : null,
      greyline: greyline ? getComputedStyle(greyline).display : null,
      greylineAnim: greyline ? getComputedStyle(greyline).animationName : null,
    };
  });
  expect(s9Light).toEqual({
    ruler: "block",
    cursor: "s9-live-ruler",
    meridian: "block",
    node: "s9-live-node",
    cw: "s9-live-cw",
    beacon: "s9-live-cw",
    greyline: "block",
    greylineAnim: "s9-live-greyline",
  });
});
