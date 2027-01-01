import { expect, test, type Page } from "./fixtures";

// 现代风动态背景（静默频段）：偏好写入 / 生效档位 / 减少动效 / 皮肤切换清理 /
// 西语窄屏设置行布局。档位解析规则在 core::live_bg 有单测，这里验证真实 DOM 契约。

async function seedModern(page: Page, theme: "dark" | "light" = "dark") {
  await page.addInitScript((t) => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("theme", t);
  }, theme);
}

async function openSettings(page: Page) {
  await page.locator(".md-frame-gear").click();
  const panel = page.locator(".md-settings-panel");
  await expect(panel).toBeVisible();
  return panel;
}

test("动态背景：默认完整档，切换静默写入存储并在刷新后保留", async ({ page }) => {
  await seedModern(page);
  await page.goto("/");
  const html = page.locator("html");
  const layer = page.locator(".md-live-bg");
  await expect(layer).toHaveCount(1);
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-stars")).toBeVisible();
  await expect(page.locator(".md-live-earth")).toBeVisible();
  await expect(page.locator(".md-live-orbit")).toBeVisible();
  await expect(page.locator(".md-live-ping")).toHaveCount(2);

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

test("动态背景：系统减少动态效果时默认静默", async ({ page }) => {
  await seedModern(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "static");
  await expect(page.locator(".md-live-bg")).toBeHidden();
});

test("动态背景：浅色只留地球地平线，星空、弧线、轨道、扫描与脉冲不画", async ({ page }) => {
  await seedModern(page, "light");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "full");
  await expect(page.locator(".md-live-bg")).toBeVisible();
  await expect(page.locator(".md-live-earth")).toBeVisible();
  const display = await page.evaluate(() => {
    const pick = (selector: string) =>
      [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el).display);
    const earth = document.querySelector(".md-live-earth");
    return {
      stars: pick(".md-live-stars"),
      traces: pick(".md-live-trace"),
      orbit: pick(".md-live-orbit"),
      sweep: pick(".md-live-sweep"),
      pings: pick(".md-live-ping"),
      earthBefore: earth ? getComputedStyle(earth, "::before").display : null,
      earthAfter: earth ? getComputedStyle(earth, "::after").display : null,
      earthShadow: earth ? getComputedStyle(earth).boxShadow : null,
      earthOpacity: earth ? getComputedStyle(earth).opacity : null,
    };
  });
  expect(display).toEqual({
    stars: ["none"],
    traces: ["none", "none", "none"],
    orbit: ["none"],
    sweep: ["none"],
    pings: ["none", "none"],
    earthBefore: "none",
    earthAfter: "none",
    earthShadow: "none",
    earthOpacity: "0.6",
  });
});

test("动态背景：轻动档留静层与前两条弧线，隐藏第三条弧线、轨道、扫描与脉冲", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedModern(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-live-bg", "lite");
  const display = await page.evaluate(() => {
    const pick = (selector: string) =>
      [...document.querySelectorAll(selector)].map((el) => getComputedStyle(el).display);
    return {
      layer: pick(".md-live-bg"),
      stars: pick(".md-live-stars"),
      earth: pick(".md-live-earth"),
      traces: pick(".md-live-trace"),
      orbit: pick(".md-live-orbit"),
      sweep: pick(".md-live-sweep"),
      pings: pick(".md-live-ping"),
    };
  });
  expect(display).toEqual({
    layer: ["block"],
    stars: ["block"],
    earth: ["block"],
    traces: ["block", "block", "none"],
    orbit: ["none"],
    sweep: ["none"],
    pings: ["none", "none"],
  });
});

test("动态背景：超宽矮视口下第三条弧线仍落在视口内", async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await seedModern(page);
  await page.goto("/");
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
  state: { liveBg: string };
};

test("动态背景：S9 设计板与产品同口径（偏好 / 生效档位 / 做题板 / 移动预览）", async ({ page }) => {
  const designOrigin =
    process.env.E2E_DESIGN_URL ?? `http://127.0.0.1:${process.env.E2E_DESIGN_PORT ?? "4174"}`;
  await page.goto(`${designOrigin}/docs/design/modern/s9-console-design.html#/home`);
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
  await expect(page.locator(".s9-live-orbit")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-ping")).toHaveCount(2);

  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setBoard("practice");
  });
  await expect(html).toHaveAttribute("data-live-bg", "static");
  await expect(layer).toHaveCSS("display", "none");

  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setBoard("home");
  });
  await expect(html).toHaveAttribute("data-live-bg", "full");
  await page.evaluate(() => {
    (window as unknown as { S9: S9Runtime }).S9.setPreviewWidth(390, { commit: true });
  });
  await expect(html).toHaveAttribute("data-live-bg", "lite");
  await expect(layer).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-stars")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-earth")).toHaveCSS("display", "block");
  await expect(page.locator(".s9-live-orbit")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-sweep")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-trace[data-trace='c']")).toHaveCSS("display", "none");
  await expect(page.locator(".s9-live-trace[data-trace='b']")).toHaveCSS(
    "animation-duration",
    "180s",
  );

  await page.evaluate(() => {
    const s9 = (window as unknown as { S9: S9Runtime }).S9;
    s9.state.liveBg = "off";
    s9.syncChrome();
  });
  await expect(html).toHaveAttribute("data-live-bg-pref", "off");
  await expect(html).toHaveAttribute("data-live-bg", "static");
  await page.evaluate(() => {
    const s9 = (window as unknown as { S9: S9Runtime }).S9;
    s9.state.liveBg = "full";
    s9.syncChrome();
  });
  await expect(html).toHaveAttribute("data-live-bg", "full");
});
