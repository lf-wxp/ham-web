/* S9 CONSOLE · s9/src/pages/pg_rst.js · RST 信号报告（/rst），数据源 core::reference::RST_SCALES */
S9.B.pg_rst = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">RST 信号报告 / RST</h2>
      <div class="s9-note">R 可懂度 1–5 · S 强度 1–9 · T 音调 1–9；话音常用 RS，CW 用 RST。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-cols" style="--cols: 5fr 7fr" ${S9.attrI(2)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('三段读数 / READOUT', '可试听')}
          <div class="s9-panel-body s9-stack">
            <div class="s9-row" style="gap: 6px">${[['R', '1–5', '可懂度'], ['S', '1–9', '强度'], ['T', '1–9', '音调']].map(([a, b, c]) => F.tile(a, b, c)).join('')}</div>
            ${F.chip(F.iconSvg('play', { className: 's9-ico-inline' }) + '试听 599', { sm: true, act: 'ix-play', data: { v: 599 } })}
            ${F.note('示例读数：599 表示完全可懂、极强、纯音。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('分级来自 core::reference::RST_SCALES；页面不写第二份表。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('离线可用', 'green')}</div>
          </div>
        </div>
      </div>
      <div class="s9-panel">${F.panelHead('分级表 / SCALES', 'R / S / T')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['段', '级', '含义'], [
          ['R', '1–2', '无法理解 / 偶尔听懂个别词'], ['R', '3–4', '相当困难 / 基本无困难'], ['R', '5', '完全可懂'],
          ['S', '1–3', '极微弱 / 很弱 / 弱'], ['S', '4–6', '尚可 / 中等 / 良好'], ['S', '7–9', '较强 / 强 / 极强'],
          ['T', '1–3', '粗糙 / 有交流声 / 音调不稳'], ['T', '4–6', '尚可 / 较纯 / 纯'], ['T', '7–9', '很纯 / 接近纯音 / 纯音'],
        ], { density: 'compact' })}</div>
      </div>
    </div>
  </div>`;
