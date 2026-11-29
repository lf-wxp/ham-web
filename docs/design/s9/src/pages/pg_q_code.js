/* S9 CONSOLE · s9/src/pages/pg_q_code.js · 简语（/q-code），数据源 data/glossary */
S9.B.pg_q_code = () => {
  const qcodes = [['QRA', '台站名称'], ['QRB', '两地距离'], ['QRD', '前往方向'], ['QRG', '准确频率'], ['QRH', '频率是否漂移'], ['QRI', '音调变化'], ['QRK', '信号可读性'], ['QRL', '是否繁忙'], ['QRM', '人为干扰'], ['QRN', '天电噪声'], ['QRO', '增加功率'], ['QRP', '降低功率'], ['QRQ', '加快发报'], ['QRS', '放慢发报'], ['QRT', '停止发信'], ['QRU', '有无信息'], ['QRV', '是否准备好'], ['QRW', '请转告'], ['QRX', '等候时间'], ['QRZ', '谁在呼叫']];
  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">Q 简语 / Q-CODE</h2>
      <div class="s9-note">20 条常用简语 · 按字母索引 · 可点行试听</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-panel" ${S9.attrI(2)}><div class="s9-panel-body s9-stack">
      ${F.input({ placeholder: '按简语或释义过滤…', ariaLabel: '速查过滤', extra: 'data-ix-query="1"' })}
      <div class="s9-row" style="gap: 4px">${F.chips(['全部', 'A–F', 'G–L', 'M–R', 'S–Z'].map((x, i) => ({ text: x, data: { k: ['all', 'af', 'gl', 'mr', 'sz'][i] }, on: i === 0 })), { act: 'ix-letter', sm: true })}</div>
    </div></div>
    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('Q 简语对照', '20 条 · 按简语排序')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['简语', '释义', ''], qcodes.map(([a, b]) => [a, b, F.chip(F.iconSvg('play', { className: 's9-ico-inline' }), { act: 'ix-play', data: { v: a }, sm: true, extra: 'aria-label="试听"' })]), { density: 'compact', rowData: qcodes.map(([a]) => ({ k: a[2] <= 'F' ? 'af' : a[2] <= 'L' ? 'gl' : a[2] <= 'R' ? 'mr' : 'sz' })) })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('怎么用 / USAGE', 'CW 与话务')}
          <div class="s9-panel-body s9-stack">
            ${F.note('Q 简语是国际通用的缩语；CW 直接用，话务里常与 RST、呼号一起出现。')}
            ${F.note('QRL? 问频率是否占用；QRZ? 问谁在呼叫；QSY 改频；QRT 停止发信。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('条目来自 data/glossary 的简语表；本板不预置通联对象。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('可试听', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
};
