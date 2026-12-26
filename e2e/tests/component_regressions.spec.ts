import { expect, settleFrames, test } from "./fixtures";

for (const locale of ["zh", "en", "es"]) {
  test(`NEC：${locale} 导线表跨过 640px 时只在面板内横滚`, async ({ page }) => {
    await page.addInitScript((locale) => {
      localStorage.setItem("ui:uiStyle", "modern");
      localStorage.setItem("locale", locale);
    }, locale);
    await page.goto("/nec");
    const wrap = page.locator('[data-slot="nec-wires"] [data-slot="table-container"]');
    await expect(wrap.locator("table")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", new RegExp(`^${locale}`));
    for (const width of [639, 640, 641, 665, 666, 689, 720, 900, 1023, 1024]) {
      await page.setViewportSize({ width, height: 950 });
      await settleFrames(page);
      const layout = await wrap.evaluate((el) => {
        const bench = el.closest(".md-nec-bench")!;
        return {
          page: document.documentElement.scrollWidth - innerWidth,
          panel: el.closest("[data-nec-col]")!.clientWidth - bench.clientWidth,
          extra: el.scrollWidth - el.clientWidth,
          table: getComputedStyle(el.querySelector("table")!).display,
        };
      });
      const tag = `${locale} @ ${width}`;
      expect(layout.page, tag).toBeLessThanOrEqual(0);
      expect(layout.panel, tag).toBeLessThanOrEqual(0);
      expect(layout.table, tag).toBe(width < 640 ? "block" : "table");
      if (width === 640) expect(layout.extra, tag).toBeGreaterThan(0);
      if (layout.extra > 0) {
        await expect(wrap, tag).toHaveAttribute("tabindex", "0");
        await expect(wrap, tag).toHaveAccessibleName(/\S/);
      } else {
        await expect(wrap, tag).not.toHaveAttribute("tabindex");
      }
    }
  });
}

test("像素风 MUF：热图重算不累积悬空提示，也不删外部说明", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "pixel"));
  // 测试期间不能由实时日照数据触发另一轮重算。
  await page.route("**/api/**", (r) => r.fulfill({ status: 503, body: "" }));
  await page.goto("/muf");
  const grid = page.locator("#heatmap");
  const cells = grid.locator("[data-tip] button[aria-pressed]");
  await expect(cells).toHaveCount(240);
  const first = cells.first();
  await expect(first).toHaveAttribute("aria-describedby", /\S/);
  await first.evaluate((el) => {
    const note = document.createElement("p");
    note.id = "other-description";
    note.textContent = "附加说明";
    document.body.append(note);
    el.setAttribute("aria-describedby", `other-description ${el.getAttribute("aria-describedby")}`);
  });
  for (const value of ["OM88", "OM87", "OM86"]) {
    const prev = await first.locator('..').getByRole("tooltip", { includeHidden: true }).getAttribute("id");
    await grid.locator('input[type="text"]').first().fill(value);
    await expect(first.locator('..').getByRole("tooltip", { includeHidden: true })).not.toHaveAttribute("id", prev!);
    await expect(cells).toHaveCount(240);
    await expect.poll(() => cells.evaluateAll((nodes) => nodes.filter((el, i) => {
      const refs = (el.getAttribute("aria-describedby") || "").split(/\s+/);
      const id = el.closest("[data-tip]")?.querySelector('[role="tooltip"]')?.id;
      return !id || !refs.includes(id) || refs.some(ref => !document.getElementById(ref))
        || refs.length !== (i === 0 ? 2 : 1) || (i === 0 && !refs.includes("other-description"));
    }).length)).toBe(0);
  }
});
