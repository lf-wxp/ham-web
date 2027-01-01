import { expect, settleFrames, test, waitSettled } from "./fixtures";

for (const style of ["pixel", "modern"] as const) {
  test(`知识库正文：${style} 多国对照页与溯源行共用一次词典请求`, async ({ page }) => {
    await page.addInitScript((skin) => {
      if (window !== window.top) return;
      localStorage.setItem("ui:uiStyle", skin);
      localStorage.setItem("locale", "en");
    }, style);
    // 拦截会禁用 HTTP 缓存，避免浏览器替应用合并请求，让重复拉取漏检。
    let requests = 0;
    await page.route("**/data/knowledge-i18n/en.json", (route) => {
      requests += 1;
      return route.continue();
    });
    await page.goto("/exam-comparison");
    await expect(page.locator("html")).toHaveAttribute("data-ui-style", style);
    const main = page.locator("main");
    await expect(main.getByText("Class A", { exact: true })).toBeVisible();
    await expect(main.getByText(/Official syllabi and exam rules/)).toBeVisible();
    await settleFrames(page);
    expect(requests, "正文与溯源均已翻译，同一地址只拉取一次").toBe(1);
  });
}

test("知识库正文：多国对照切到西语不等英文词典，英文晚到也不覆盖西语", async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top) return;
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "en");
  });
  const english = "**/data/knowledge-i18n/en.json";
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(english, async (route) => {
    await gate;
    await route.continue();
  });
  const requested = page.waitForRequest(english);
  await page.goto("/exam-comparison");
  await requested;
  const level = page.locator(".md-ec-cell-name").first();
  const source = page.locator(".md-provenance-source");
  await expect(level).toHaveText("A 类");
  await page.getByRole("button", { name: "Settings", exact: true }).first().click();
  await page.getByRole("dialog").getByRole("radio", { name: "Español" }).click();
  await page.keyboard.press("Escape");
  await expect(level).toHaveText("Clase A");
  await expect(source).toContainText("Sílabos y reglas de examen oficiales");

  const late = page.waitForResponse(english);
  release();
  const response = await late;
  expect(response.ok()).toBe(true);
  await response.finished();
  await settleFrames(page);
  await expect(level).toHaveText("Clase A");
  await expect(source).toContainText("Sílabos y reglas de examen oficiales");
});

test("知识库正文：英文词典失败后的退避不阻塞西语，切回英文不沿用西语", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ui:uiStyle", "modern");
    localStorage.setItem("locale", "en");
  });
  const english = "**/data/knowledge-i18n/en.json";
  let attempts = 0;
  await page.route(english, (route) => {
    attempts++;
    return route.fulfill({ status: 503 });
  });
  const failed = page.waitForResponse(english);
  await page.goto("/exam-comparison");
  expect((await failed).status()).toBe(503);
  const level = page.locator(".md-ec-cell-name").first();
  await expect(level).toHaveText("A 类");
  for (const [settings, name, lang, text] of [
    ["Settings", "Español", "es", "Clase A"],
    ["Ajustes", "English", "en", "A 类"],
  ]) {
    await page.getByRole("button", { name: settings, exact: true }).first().click();
    await page.getByRole("dialog").getByRole("radio", { name }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(level).toHaveText(text);
    await settleFrames(page);
  }
  expect(attempts, "同一语言仍遵守失败退避").toBe(1);
});

// 已翻译模块（`data/knowledge-i18n/en/*.json`：wspr / antennas / bandplan / connectors 等）随界面语言切换；
// 像素风卡片（`ConceptsSection` / `BulletSection` 直接渲染中文原文，不走 `kt_tracked`）不接词典，
// 在英文界面下回退中文，不能因为词典缺失而变成空白。
test("知识库正文：已翻译模块随界面语言切换", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("locale", "en"));
  await page.goto("/wspr");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // WSPR_CONCEPTS 首条说明已译为英文
  await expect(page.getByText(/milliwatt levels/)).toBeVisible();
  // WSPR_NOTES 首条也已翻译
  await expect(page.getByText(/Transmit power as low as/)).toBeVisible();
});

test("知识库正文：未翻译模块回退中文", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("locale", "en");
    // 固定像素风：现代风 `/qrp` 已走 kt_tracked 字典翻译（见 qrp_modern.spec.ts），
    // 这里的回退场景由像素风卡片（不接词典）代表。
    localStorage.setItem("ui:uiStyle", "pixel");
  });
  await page.goto("/qrp");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const text = await page.locator("main").innerText();
  expect(text.length).toBeGreaterThan(50);
  expect(/[一-鿿]/.test(text)).toBe(true);
});

test("知识库正文：中文界面不触发译文加载", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("knowledge-i18n")) requests.push(r.url());
  });
  await page.addInitScript(() => localStorage.setItem("locale", "zh"));
  await page.goto("/wspr");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // 负向断言：中文是默认语言，不该拉译文。等页面稳定且网络空闲后再确认。
  await waitSettled(page);
  await page.waitForLoadState("networkidle");
  await settleFrames(page);
  expect(requests).toEqual([]);
});
