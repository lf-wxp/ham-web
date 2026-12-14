/* S9 CONSOLE · data-display/scope.js · F.scope · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.scope = (opt = {}) => {
  const h = opt.h || 160;
  const filter = opt.filter === undefined ? S9.state.filter : opt.filter;
  const noSignal = opt.noSignal === undefined ? S9.state.noSignal : opt.noSignal;
  // 峰值与空态文字可被页面覆盖：SDR 瀑布只给相对底噪，不能出现绝对 dBm。
  const peakLabel = opt.peakLabel === undefined ? 'PEAK -42 dBm' : opt.peakLabel;
  const emptyLabel = opt.emptyLabel === undefined ? 'NO SIGNAL · 底噪 -118 dBm' : opt.emptyLabel;
  const caption = opt.caption || '24px GRID · MHz / dB · 噪声底 -118 dBm';
  const pct = (v, total) => `${(v / total * 100).toFixed(2)}%`;
  const peaks = [64, 148, 236, 318, 402];
  const heightAt = (i) => (26 + i * 7) * (filter ? .3 : 1);
  // 波形层按时间轴横向延展（none），但线宽锁定 1px；文字与标签框改走 HTML 覆盖层，
  // 用百分比定位与 SVG 坐标一一对应，这样它们永远不参与非等比缩放。
  const spikes = peaks.map((x, i) => `<line data-spike="${x}" x1="${x}" y1="${h - 26}" x2="${x}" y2="${h - 26 - heightAt(i)}" stroke="var(--red)" stroke-width="1" vector-effect="non-scaling-stroke"></line>`).join('');
  const marks = noSignal ? '' : peaks.map((x, i) => `<span class="s9-scope-mark" style="left:${pct(x + 3, 480)}; top:${pct(h - 30 - heightAt(i), h)}">P${pad(i + 1)}</span>`).join('');
  return `
  <div class="s9-scope" data-scope="1" data-scope-h="${h}" data-scope-filter="${filter ? 1 : 0}" data-scope-nosignal="${noSignal ? 1 : 0}" style="height:${h}px">
    <svg viewBox="0 0 480 ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${F.wave(3, 10, h - 30, filter)}" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".55" vector-effect="non-scaling-stroke"></path>
      <path d="${F.wave(7, 26, h / 2, filter)}" fill="none" stroke="var(--green)" stroke-width="1.5" vector-effect="non-scaling-stroke"></path>
      ${noSignal ? '' : spikes}
      <line data-cursor="236" x1="236" y1="12" x2="236" y2="${h - 12}" stroke="var(--accent)" stroke-width="1" opacity=".8" vector-effect="non-scaling-stroke"></line>
    </svg>
    <div class="s9-scope-marks" aria-hidden="true">
      ${peakLabel ? `<span class="s9-scope-peak" style="left:${pct(242, 480)}; top:${pct(18, h)}">${peakLabel}</span>` : ''}
      ${marks}
    </div>
    <div class="s9-scanline" data-on="${S9.state.run || S9.state.scanning ? '1' : '0'}"></div>
    <div class="s9-scope-caption">${caption}</div>
    ${noSignal ? `<div class="s9-scope-no-signal">${emptyLabel}</div>` : ''}
  </div>`;
};
