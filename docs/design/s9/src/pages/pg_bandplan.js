/* S9 CONSOLE · s9/src/pages/pg_bandplan.js · 波段规划（/bandplan），数据源 core::bandplan / bands */
S9.B.pg_bandplan = () => `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">波段规划 / BANDPLAN</h2>
      <div class="s9-note">各波段范围与业务划分 · 以 core::bandplan / bands 的编译期表为准。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · INDEX</span>
    </div>
    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('波段表 / BANDS', '单位 MHz')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['波段', '范围 / MHz', '波长', '说明'], [
          ['160 m', '1.800–2.000', '约 160 m', '低频，夜间传播'],
          ['80 m', '3.500–3.900', '约 80 m', '夜间与灰线'],
          ['40 m', '7.000–7.200', '约 40 m', '昼夜均可'],
          ['30 m', '10.100–10.150', '约 30 m', '窄带，仅 CW / 数据'],
          ['20 m', '14.000–14.350', '约 20 m', 'DX 主力'],
          ['17 m', '18.068–18.168', '约 17 m', '白天传播'],
          ['15 m', '21.000–21.450', '约 15 m', '白天传播'],
          ['12 m', '24.890–24.990', '约 12 m', '太阳活动高年'],
          ['10 m', '28.000–29.700', '约 10 m', '高年 DX'],
          ['6 m', '50.000–54.000', '约 6 m', '偶发 E 层'],
          ['2 m', '144.000–148.000', '约 2 m', '本地 / 中继'],
        ], { density: 'compact', numCols: [1] })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('怎么读 / HOW', '范围不是全部可用')}
          <div class="s9-panel-body s9-stack">
            ${F.note('范围是频段边界；具体可用频率还受操作证等级与当地规划限制。')}
            ${F.note('30 m 是窄带波段，通常只用于 CW 与窄带数据；6 m / 2 m 更依赖本地机会。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('波段边界来自 core::bands / bandplan；不在页面里复制第二份常量。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('离线可用', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
