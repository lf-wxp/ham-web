import { expect, settleFrames, test, waitSettled } from "./fixtures";

// 以已知末块定位，避免脚注被删、面板没挂载时对空集合断言通过。
const cases = [
  { path: "/glossary", panel: ".md-gloss-list-panel", feet: 1 },
  { path: "/morse", panel: ".md-morse-sheet", feet: 1 },
  { path: "/feedline", panel: "#md-fl-lines", feet: 1 },
  { path: "/eme", panel: ".md-eme-windows", feet: 2 },
  { path: "/report", panel: ".md-report-log", feet: 1 },
  { path: "/study-calendar", panel: ".md-scal-roster-panel", feet: 1 },
  { path: "/exam-schedule", panel: ".md-exs-panel", feet: 1 },
  { path: "/radio-law", panel: ".md-rl-index-panel", feet: 1 },
  { path: "/antennas", panel: "#md-an-picker", feet: 0, end: ".md-an-pickrow:last-child", flush: true },
  { path: "/antennas", panel: "#md-an-theory", feet: 0, end: ".md-an-tgrid" },
  { path: "/phonetic", panel: ".md-phon-listen", feet: 0, end: ".md-phon-listen-body" },
  { path: "/prefixes", panel: ".md-pfx-drill", feet: 0, end: ".md-pfx-drill-body" },
  { path: "/confusables", panel: ".md-conf-session", feet: 0, end: ".md-conf-session-body" },
  { path: "/meteor-scatter", panel: ".md-ms-concepts", feet: 0, end: ".md-knowledge-grid" },
  { path: "/meteor-scatter", panel: ".md-ms-exit", feet: 0, end: ".md-ms-exit-body" },
  { path: "/aurora", panel: ".md-au-concepts", feet: 0, end: ".md-knowledge-grid" },
  { path: "/aurora", panel: ".md-au-ops", feet: 0, end: ".md-au-op:last-child" },
  { path: "/eme", panel: ".md-eme-concepts-panel", feet: 0, end: ".md-knowledge-grid" },
  { path: "/eme", panel: ".md-eme-planner", feet: 0, end: ".md-eme-planner-body" },
  { path: "/eme", panel: ".md-eme-reqs", feet: 0, end: ".md-eme-req-list" },
  { path: "/eme", panel: ".md-eme-tips-panel", feet: 0, end: ".md-eme-op:last-child" },
  { path: "/eme", panel: ".md-eme-horizon", feet: 0, end: ".md-eme-empty", flush: true },
  { path: "/digital-comms", panel: ".md-dcm-chain-panel", feet: 0, end: ".md-dcm-chain" },
  { path: "/digital-comms", panel: ".md-dcm-pairs-panel", feet: 0, end: ".md-dcm-pairs" },
  { path: "/analog-modes", panel: ".md-am-side", feet: 0, end: ".md-am-side-note" },
  { path: "/aprs", panel: ".md-apr-freq-panel", feet: 0, end: ".md-apr-freqs" },
  { path: "/lora", panel: ".md-lor-bands-panel", feet: 0, end: ".md-lor-bands" },
  { path: "/gnuradio", panel: ".md-gnu-flow-panel", feet: 0, end: ".md-gnu-flow" },
  { path: "/sdr", panel: ".md-sdr-chain-panel", feet: 0, end: ".md-sdr-chain-legend" },
  { path: "/weather-sat", panel: ".md-ws-sequence", feet: 0, end: ".md-ws-steps" },
  { path: "/beacons", panel: ".md-bc-sig", feet: 0, end: ".md-bc-sig-body" },
  { path: "/beacons", panel: ".md-bc-how", feet: 0, end: ".md-bc-how-list" },
  { path: "/bands", panel: ".md-bd-empty", feet: 0, end: ".md-bd-etable" },
  { path: "/bands", panel: ".md-bd-fnpanel", feet: 0, end: ".md-bd-fnindex" },
  { path: "/bands", panel: ".md-bd-drill", feet: 0, end: ".md-bd-drill-body" },
  { path: "/modern-digital-modes", panel: ".md-mdm-rules-panel", feet: 0, end: ".md-mdm-rule:last-child", flush: true },
  { path: "/dsp", panel: ".md-dsp-tips-panel", feet: 0, end: ".md-dsp-tip:last-child", flush: true },
  { path: "/dv-network", panel: ".md-dvn-tips-panel", feet: 1 },
];

for (const { path, panel, feet, end, flush = feet > 0 } of cases) {
  test(`现代风仪器面板：${path} ${panel} 正文只留一层内距，末块底距与两侧相等`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ui:uiStyle", "modern"));
    await page.goto(path);
    await waitSettled(page);
    if (panel === ".md-eme-windows") await page.getByLabel("本台网格").fill("OM89");
    if (path === "/confusables") await page.getByRole("tab", { name: "辨析练习" }).click();
    const body = page.locator(`${panel} > .md-panel-body`).first();
    const notes = body.locator(".md-panel-foot");
    const last = end ? body.locator(end) : notes.last();
    await expect(last).toBeVisible();
    await expect(notes).toHaveCount(feet);

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await settleFrames(page);
      const tag = `${path} @ ${width}`;
      await expect(last).toBeVisible();
      await expect(body, tag).toHaveCSS("padding", flush ? "0px" : "14px");
      // 既检查容器，又量到内容的实际距离，避免父级补底距、子级负 margin 相抵。
      const edges = await last.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const panel = el.closest(".md-panel-body")!.getBoundingClientRect();
        const css = getComputedStyle(el);
        return [
          box.left - panel.left + parseFloat(css.paddingLeft),
          panel.right - box.right + parseFloat(css.paddingRight),
          panel.bottom - box.bottom + parseFloat(css.paddingBottom),
        ].map(Math.round);
      });
      expect(edges, tag).toEqual([14, 14, 14]);
      for (const note of await notes.all()) {
        await expect(note, tag).toHaveCSS("margin-bottom", "0px");
        await expect(note, tag).toHaveCSS("padding-bottom", "14px");
      }
      if (feet === 2) {
        const first = (await notes.first().boundingBox())!;
        const second = (await notes.last().boundingBox())!;
        expect(second.y, tag).toBeGreaterThanOrEqual(first.y + first.height - 0.5);
      }
    }
  });
}
