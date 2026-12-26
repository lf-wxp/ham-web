import type { Page } from "@playwright/test";
import { expect, settleFrames } from "./fixtures";

// 只登记跨端有相同语义的网格；不靠 CSS 相似度猜测哪些内容应该相同。
// 每个值是断点和需要比较的部件。列数以真实页面为准，不在用例里再写一份布局规则。
export const boundaries: Record<string, Record<number, string>> = {
  formulas: { 720: "form-pair" },
  morse: {
    480: "morse-letter-row morse-drill-opts",
    720: "morse-play morse-prosign-grid",
    900: "morse-bench-body morse-config-ranges morse-sheet-side morse-aux-grid morse-decoder-body",
    1024: "morse-sheet-grid morse-prosign-grid",
  },
  eme: {
    480: "eme-band-chips eme-fields", 720: "eme-band-strip eme-req",
    1024: "eme-band-chips eme-planner-body",
  },
  "cheat-sheet": { 720: "cheat-items" },
  confusables: { 720: "conf-row", 1024: "conf-grid" },
  prefixes: { 720: "pfx-rows pfx-options" },
  phonetic: { 900: "phon-usage-body", 1024: "phon-grid" },
  rst: { 640: "rst-skeys", 720: "rst-anatomy-body rst-r-grid rst-st-grid rst-drills-body rst-options" },
  "exam-comparison": { 720: "ec-grid-row" },
  "license-classes": { 720: "lc-class lc-note" },
  "analog-modes": { 720: "am-mode am-side-grid am-compare-grid" },
  "modern-digital-modes": { 720: "mdm-mode mdm-found-grid" },
  modulation: { 720: "mdt-scheme mdt-bw-row mdt-fm-grid mdt-demod-row" },
  "digital-comms": { 720: "dcm-pair-body dcm-scheme dcm-formulas dcm-code dcm-weak-grid dcm-chain-row" },
  lora: { 720: "lor-bench lor-bands" },
  dsp: { 480: "dsp-specs", 720: "dsp-concepts dsp-formula dsp-window dsp-filter-grid dsp-chain" },
  "dv-network": { 720: "dvn-net-grid dvn-mech dvn-tier dvn-gw-grid" },
  rtty: { 720: "rt-mode" },
  ft8: { 720: "ft8-lane ft8-scenario ft8-plates ft8-band-cols" },
  sdr: { 720: "sdr-chain sdr-soft-grid sdr-web-fields" },
  gnuradio: { 720: "gnu-rig gnu-flow gnu-tip" },
  aprs: { 720: "apr-chain apr-freqs apr-uses" },
  frequencies: { 480: "fr-dist-list fr-watch-grid", 720: "fr-row fr-guard fr-read" },
  coordination: { 480: "co-concepts-grid co-matrix-read", 720: "co-boundary" },
  beacons: { 480: "bc-list bc-how-list", 720: "bc-struct-grid bc-band-list bc-sig-body bc-acc" },
  "special-prop": { 720: "sp-sect-row" },
  "meteor-scatter": { 720: "ms-exit-body" },
  aurora: { 480: "au-band", 720: "au-fc-grid" },
  wspr: { 900: "wp-op-body wp-note", 1024: "wp-concept-grid wp-path" },
  sstv: { 720: "sv-index sv-concepts sv-mode sv-tip" },
  "weather-sat": { 720: "ws-sat ws-term-grid" },
  packet: { 720: "pkt-proto pkt-apps pkt-tip", 900: "pkt-tip pkt-frame-band pkt-ladder pkt-rung pkt-modems" },
  antennas: { 720: "an-readouts an-grid an-tgrid", 900: "an-pickrow" },
  "antenna-array": { 720: "aa-readouts aa-chain aa-type", 900: "aa-tips" },
  polarization: {
    480: "pol-type-grid pol-chain", 640: "pol-tip",
    1024: "pol-type-grid pol-chain pol-tips-body",
  },
  balun: {
    640: "bn-directions bn-pick bn-trap-pair", 720: "bn-row",
    900: "bn-pick bn-impls bn-build-cards", 1024: "bn-impls",
  },
  bands: { 480: "bd-options", 720: "bd-readouts bd-erow bd-drill-body", 900: "bd-alloc" },
  bandplan: { 720: "bp-rack-rows bp-window bp-avoid bp-band-head bp-segrow", 900: "bp-readouts" },
  muf: { 480: "muf-form muf-adv", 720: "muf-adv muf-side muf-p2p-form muf-concept-grid" },
  feedline: {
    480: "fl-ladder-legend", 640: "fl-readings", 720: "fl-line fl-chain-notes fl-step",
    900: "fl-devices", 1024: "fl-step",
  },
  "radio-law": { 720: "rl-ch-head rl-art rl-cite" },
};

// 设计板保留各页的领域前缀，产品的四项读数已统一为同一组件。
export function gridSelector(key: string, product: boolean) {
  if (!product) return `#board .s9-page .s9-${key}`;
  const name = /^(an|aa|bd|bp)-readouts$/.test(key) ? "readout-band" : key;
  return `#route-content .md-${name}`;
}

export async function gridColumns(page: Page, width: number, names: string[], product = false) {
  await page.setViewportSize({ width, height: 960 });
  await settleFrames(page);
  const values = await page.evaluate(selectors => selectors.map((selector) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el?.offsetWidth) return null;
    const style = getComputedStyle(el);
    if (style.display !== "grid") return null;
    const tracks = style.gridTemplateColumns;
    // Chromium 的 subgrid 序列化包含方括号包住的线名，不是列宽。
    return tracks.startsWith("subgrid")
      ? (tracks.match(/\[/g)?.length ?? 1) - 1
      : tracks.split(" ").length;
  }), names.map(key => gridSelector(key, product)));
  expect(values, `${page.url()} @${width} ${names.join(" ")} 应有实际布局`).not.toContain(null);
  return Object.fromEntries(names.map((name, i) => [name, values[i]]));
}

// 比较真实分列，排除隐藏子项和契约说明。先按类名去重，避免同一长表逐行回报。
export function phoneGrids() {
  const grids: Record<string, number[]> = {};
  const root = document.querySelector<HTMLElement>("#board .s9-page")!;
  for (const el of root.querySelectorAll<HTMLElement>("[class]")) {
    const key = [...el.classList].find(c => /^s9-[\w-]+-/.test(c));
    if (!key || key in grids || el.children.length < 2 || !el.offsetWidth) continue;
    if (el.closest('[class*="-contract"],[class*="-states"],[class*="-after"],[class*="-layouts"]')) continue;
    const style = getComputedStyle(el);
    if (style.display !== "grid" || style.gridTemplateColumns.startsWith("subgrid")) continue;
    const cells = [...el.children].filter(c => {
      const rect = c.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && getComputedStyle(c).position !== "absolute";
    });
    if (cells.length < 2) continue;
    const starts = new Set(cells.map(c => Math.round(c.getBoundingClientRect().left)));
    grids[key] = [cells.length, style.gridTemplateColumns.split(" ").length, starts.size];
  }
  const screen = document.querySelector<HTMLElement>(".s9-mobile-screen");
  return {
    grids,
    overflow: screen ? screen.scrollWidth - screen.clientWidth : document.documentElement.scrollWidth - innerWidth,
  };
}

export function changedColumns(real: number[], simulated: number[]) {
  const [items, tracks, starts] = real;
  // 部分示意图用跨格的首尾刻度，列定义不同但可见排列相同；不能把这种实现差别当布局错误。
  return items === simulated[0] && tracks !== simulated[1] && starts !== simulated[2];
}
