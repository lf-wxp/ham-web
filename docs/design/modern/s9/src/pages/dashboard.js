/* S9 CONSOLE · s9/src/pages/dashboard.js · 实时仪表盘（/dashboard）页面级板
   功能基线：crates/app/src/pages/dashboard/{dashboard_page,solar_card,flux_trend_card,
   alert_card,spots_card,iss_card,watch_card,watch_window_row,psk_card,wanted_card}.rs
   + crates/core/src/{watch_windows,solar,spot_coverage}.rs
   + 路由外壳：/dashboard 未登记 TOPIC_TOPS 与 RELATED，页尾不追加自测 / 相关主题。
   版面：页头（7 路接口 + 2 个本地 key）→ 01 太阳与空间天气 → 02 DX 与空间
        → 03 现在守哪一段 → 04 覆盖与稀有度 → 05 状态 → 06 版式 / 契约 / 族级。

   页面真实能力：30 天太阳通量趋势（/api/solar/history · 600 s）、K 指数 / 通量 / 黑子数
   （/api/solar · 60 s）、首条空间天气警报（/api/alerts）、DX 热点前 5 条（/api/spots）、
   ISS 经纬度（/api/iss）、13 个守听窗口（类别 / 网格 / 灰线 / 路径 / 可靠度）、
   PSKR 8 扇区覆盖（进入时一次）、DXCC 最想要前 5（/api/most-wanted）。
   板上读数、柱状图与窗口可靠度都是「示意样本 · 非业务读数」，产品只显示接口返回的字段。
   真实口径与差异见 docs/design/modern/s9-dashboard-page-redesign.md。 */

/* 30 天通量柱：只表示产品的「按窗口内最大值归一」画法，不是任何一天的实测 SFI。 */
const DASH_FLUX = [
  42, 48, 44, 52, 58, 61, 55, 50, 57, 63, 68, 66, 59, 54, 49,
  46, 52, 60, 65, 69, 72, 70, 64, 58, 53, 49, 45, 50, 56, 62,
];

/* 13 个窗口的示意值：类别 C、本台 OM89、对方 IO91、SSN 98。
   HF 按可靠度降序，6 m / 2 m / 70 cm 没有电离层模型，殿后且没有数字。 */
const DASH_WINDOWS = [
  ['20m', 1000, ['电报', '话音'], false, 84],
  ['17m', 1000, ['电报', '话音'], true, 72],
  ['40m', 1000, ['电报', '数据', '话音'], true, 61],
  ['15m', 1000, ['电报', '话音'], false, 58],
  ['30m', 1000, ['电报', '数据'], true, 47],
  ['12m', 1000, ['电报', '话音'], true, 33],
  ['80m', 1000, ['电报', '数据', '话音'], true, 28],
  ['10m', 1000, ['电报', '话音'], false, 21],
  ['160m', 1000, ['电报', '数据', '话音'], true, 12],
  ['60m', 15, ['数据', '话音'], true, 5],
  ['6m', 25, ['电报', '数据', '话音'], true, null],
  ['2m', 25, ['电报', '数据', '话音'], false, null],
  ['70cm', 25, ['电报', '数据', '话音'], true, null],
];

const dashEsc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

/* 扇区弧：8 个 45° 扇区，留 4° 间隙；填充只表示「有报告扇区数」。 */
const dashArc = (index) => {
  const deg = (d) => (d - 90) * Math.PI / 180;
  const r = 46;
  const start = index * 45 + 4;
  const end = start + 37;
  const x1 = 60 + r * Math.cos(deg(start));
  const y1 = 60 + r * Math.sin(deg(start));
  const x2 = 60 + r * Math.cos(deg(end));
  const y2 = 60 + r * Math.sin(deg(end));
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

S9.B.dashboard = () => {
  const contract = S9.routeDataContract('/dashboard', 'board');
  const sample = () => '<span class="s9-live-sample">示意样本 · 非业务读数</span>';
  const exit = (path) => `<span class="s9-live-exit">${F.icon('arrow')}${F.mono(path)}</span>`;
  const label12 = (text) => `<span class="s9-live-label">${text}</span>`;

  const busRows = [
    ['/api/solar', '60 s', '01 · 03', 'api'],
    ['/api/solar/history', '600 s', '01', 'api'],
    ['/api/alerts', '60 s', '01', 'api'],
    ['/api/spots', '60 s', '02', 'api'],
    ['/api/iss', '60 s', '02', 'api'],
    ['/api/most-wanted', '60 s', '04', 'api'],
    ['/api/psk-reporter', 'ONCE', '04', 'once'],
    ['station-info', 'LOCAL', '03 · 04', 'local'],
    ['cat-settings', 'LOCAL', '03', 'local'],
  ];

  const head = `<header class="s9-live-head" ${S9.attrI(1)}>
    <div class="s9-live-head-main">
      <span class="s9-live-kicker s9-mono">TOOLS / LIVE DASHBOARD</span>
      <div class="s9-live-title-row">
        <h2 class="s9-h s9-live-title">实时仪表盘</h2>
        <span class="s9-live-title-en s9-mono">LIVE DESK</span>
        <span class="s9-live-count s9-mono"><span>7 API</span><span>·</span><span>6 EXITS</span><span>·</span><span>13 WINDOWS</span><span>·</span><span>2 KEYS</span></span>
      </div>
      <p class="s9-live-sub">太阳活动 · 警报 · DX 热点 · ISS · 稀有度</p>
      <p class="s9-live-scope">把七路实时读数并到一张值班台：先看太阳与空间天气，再看 DX 与 ISS，然后把「此刻守哪一段」算出来，最后用 PSKR 覆盖与最想要榜收尾。每张卡各自请求、各自降级；页尾不追加自测与相关主题。</p>
      <div class="s9-live-tags">
        ${F.tag('API · 需后端 · 可降级', { tone: 'accent' })}
        ${F.tag('SIG · BOARD', { tone: 'blue' })}
        ${F.tag('LOCAL · 2 KEYS')}
        ${sample()}
      </div>
      <div class="s9-live-head-foot s9-mono">
        <span>60 s / 600 s / 30 s / ONCE</span><span>7 API · 2 LOCAL · 6 DETAIL EXITS</span>
      </div>
    </div>
    <div class="s9-live-head-side">
      <div class="s9-live-bus" aria-label="仪表盘的数据来源与刷新节奏">
        <div class="s9-live-bus-head"><span>数据总线 / SOURCE BUS</span><span class="s9-mono">7 API + 2 LOCAL</span></div>
        <div class="s9-live-bus-rows">
          ${busRows.map(([src, cadence, target, kind]) => `<div class="s9-live-bus-row" data-kind="${kind}">
            <i class="s9-live-bus-dot" aria-hidden="true"></i>
            <span class="s9-live-bus-src s9-mono">${src}</span>
            <span class="s9-live-bus-cad s9-mono">${cadence}</span>
            <span class="s9-live-bus-to s9-mono">${target}</span>
          </div>`).join('')}
        </div>
        <div class="s9-live-bus-summary">
          <span class="s9-mono">7 API · 60 s / 600 s / ONCE</span>
          <span class="s9-mono">2 LOCAL · station-info / cat-settings</span>
          <span>逐条来源与空态见 06b 数据契约</span>
        </div>
        <div class="s9-live-bus-foot s9-mono">失败各自降级 · 不替换整页</div>
      </div>
    </div>
  </header>`;

  const nowValue = (label, value, unit) => `<div class="s9-live-now-cell" data-source="/api/solar">
    <span>${label}</span>
    <b class="s9-mono">${value}</b>
    <i>${unit}</i>
  </div>`;

  const solar = `${F.panel('', '', `
    <div class="s9-live-solar-body">
      <div class="s9-live-trend">
        <div class="s9-live-block-head">
          <div class="s9-live-block-title">
            <b>太阳通量趋势（近 30 天）</b>
            <span>NOAA SWPC · /api/solar/history</span>
          </div>
          <div class="s9-live-block-meta">${sample()}${F.badge('600 s', 'blue')}</div>
        </div>
        <div class="s9-live-chart" role="img" aria-label="近 30 天太阳通量柱状示意：按窗口内最大值归一，柱高不是绝对 sfu">
          <div class="s9-live-chart-grid" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="s9-live-chart-bars" aria-hidden="true">
            ${DASH_FLUX.map((h, i) => `<i class="s9-live-bar" data-last="${i === DASH_FLUX.length - 1 ? 1 : 0}" style="height:${h}%"></i>`).join('')}
          </div>
          <span class="s9-live-chart-max s9-mono" aria-hidden="true">MAX</span>
        </div>
        <div class="s9-live-chart-x s9-mono">
          <span>2026-11-01</span><span>悬停显示日期与 sfu</span><span>2026-11-30</span>
        </div>
        <div class="s9-live-trend-foot">
          <span>按窗口内最大值归一，不补 0</span>
          <span>空态：暂无日粒度通量数据</span>
        </div>
      </div>

      <div class="s9-live-solar-side">
        <div class="s9-live-now">
          <div class="s9-live-block-head">
            <div class="s9-live-block-title"><b>此刻太阳 / NOW</b><span>/api/solar</span></div>
            <div class="s9-live-block-meta">${sample()}${F.badge('60 s', 'blue')}</div>
          </div>
          <div class="s9-live-now-grid">
            ${nowValue('K 指数', '5', 'Kp')}
            ${nowValue('通量', '152', 'sfu')}
            ${nowValue('黑子', '98', 'SSN')}
          </div>
          <p class="s9-live-hint">三项各自可缺：接口给 null 时显示 —，不回退 0。卡片整体可点。</p>
          ${exit('/solar')}
        </div>

        <div class="s9-live-alert">
          <div class="s9-live-block-head">
            <div class="s9-live-block-title"><b>空间天气警报 / ALERTS</b><span>/api/alerts</span></div>
            <div class="s9-live-block-meta">${sample()}${F.badge('60 s', 'blue')}</div>
          </div>
          <div class="s9-live-alert-live">
            <span class="s9-live-alert-k">有警报</span>
            ${F.badge('WATCH', 'gold')}
            ${F.mono('A20F')}
            <span class="s9-live-hint">只取第一条 · level 为空时显示 product_id</span>
          </div>
          <div class="s9-live-alert-empty">
            <span class="s9-live-alert-k">空态</span>
            <span>当前无有效警报</span>
          </div>
          ${exit('/solar')}
        </div>
      </div>
    </div>
  `, { className: 's9-live-solar', attrs: `data-contract="OVR-/dashboard" data-source="/api/solar · /api/solar/history · /api/alerts" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 太阳与空间天气 / SOLAR &amp; SPACE WEATHER', '通量 600 s · 此刻 / 警报 60 s') })}`;

  const spotRows = [
    ['JA1ABC', '14.025 MHz', '599', '12:34'],
    ['VK3XYZ', '21.074 MHz', '579', '12:30'],
    ['W6ABC', '7.074 MHz', '—', '12:28'],
    ['DL1AA', '10.136 MHz', '559', '12:26'],
    ['ZS6ZZ', '24.915 MHz', '599', '12:24'],
  ];

  const dxSpace = `<div class="s9-live-split" ${S9.attrI(3)}>
    ${F.panel('', '', `
      <div class="s9-live-panel-body">
        <div class="s9-live-block-head">
          <div class="s9-live-block-title"><b>最近 5 条</b><span>/api/spots</span></div>
          <div class="s9-live-block-meta">${sample()}${F.badge('60 s', 'blue')}</div>
        </div>
        <div class="s9-live-table-wrap" role="region" tabindex="0" aria-label="DX 热点前 5 条（示意样本）">
          <div class="s9-live-spot-head s9-mono" aria-hidden="true"><span>DX</span><span>频率</span><span>RST</span><span>UTC</span></div>
          <ul class="s9-live-spot-list">
            ${spotRows.map(([dx, freq, rst, time]) => `<li>
              <span class="s9-mono s9-live-spot-dx">${dx}</span>
              <span class="s9-mono">${freq}</span>
              <span class="s9-mono">${rst}</span>
              <span class="s9-mono">${time}</span>
            </li>`).join('')}
          </ul>
        </div>
        <div class="s9-live-trend-foot">
          <span>RST 由服务端从备注解析，缺省为 —</span>
          <span>空列表 / 失败：暂不可用</span>
        </div>
        ${exit('/dx-spots')}
      </div>
    `, { className: 's9-live-spots', attrs: `data-contract="OVR-/dashboard" data-source="/api/spots"`, rawBody: true, tag: 'section', head: F.panelHead('02a DX 热点 / DX SPOTS', '前 5 条 · 60 s') })}

    ${F.panel('', '', `
      <div class="s9-live-panel-body">
        <div class="s9-live-block-head">
          <div class="s9-live-block-title"><b>国际空间站</b><span>/api/iss</span></div>
          <div class="s9-live-block-meta">${sample()}${F.badge('60 s', 'blue')}</div>
        </div>
        <div class="s9-live-iss-grid">
          <div class="s9-live-iss-lat">
            <span>纬度</span><b class="s9-mono">39.91°</b>
          </div>
          <div class="s9-live-iss-lon">
            <span>经度</span><b class="s9-mono">116.40°</b>
          </div>
        </div>
        <div class="s9-live-iss-scales" role="img" aria-label="ISS 位置刻度示意：纬度 39.91 度，经度 116.40 度">
          <div class="s9-live-iss-scale">
            <span class="s9-mono">−90°</span>
            <div class="s9-live-iss-rail"><i style="left:72.2%"></i></div>
            <span class="s9-mono">90°</span>
          </div>
          <div class="s9-live-iss-scale">
            <span class="s9-mono">−180°</span>
            <div class="s9-live-iss-rail"><i style="left:82.3%"></i></div>
            <span class="s9-mono">180°</span>
          </div>
          <p class="s9-live-hint">刻度只表示当前位置；不画轨迹、不报过境。过境与多普勒去 /satellites。</p>
        </div>
        <div class="s9-live-trend-foot"><span>空态 / 失败：暂不可用</span></div>
        ${exit('/satellites')}
      </div>
    `, { className: 's9-live-iss', attrs: `data-contract="OVR-/dashboard" data-source="/api/iss"`, rawBody: true, tag: 'section', head: F.panelHead('02b ISS 位置 / SPACE STATION', '纬度 / 经度 · 60 s') })}
  </div>`;

  const windowRow = ([band, power, modes, coord, rel]) => `<li class="s9-live-wrow" data-window="${band}" data-reliability="${rel === null ? '' : rel}">
    <span class="s9-live-wband s9-mono">${band}</span>
    <span class="s9-live-wpower s9-mono">≤ ${power} W</span>
    <span class="s9-live-wmodes">${modes.map((m) => `<i>${m}</i>`).join('')}</span>
    <span class="s9-live-wcoord"${coord ? ' data-on="1"' : ''}>${coord ? '需协调' : ''}</span>
    ${rel === null
      ? '<span class="s9-live-wrel" data-empty="1"><span class="s9-live-wrel-none">无电离层模型 · —</span></span>'
      : `<span class="s9-live-wrel"><span class="s9-live-wbar" aria-hidden="true"><i style="width:${rel}%"></i></span><b class="s9-mono">${rel}%</b></span>`}
  </li>`;

  const watch = `${F.panel('', '', `
    <div class="s9-live-watch-intro">
      <p>按你的操作证类别，列出此刻值得守的波段窗口：证不允许的波段不出现。填上本台与对方的网格、且有太阳黑子数时，再附上该小时的可靠度并按它排序。</p>
      <div class="s9-live-watch-tags">
        ${F.tag('13 个窗口 · 10 HF + 3 VHF', { tone: 'blue' })}
        ${F.tag('类别存 cat-settings.class')}
        ${sample()}
      </div>
    </div>
    <div class="s9-live-watch-body">
      <aside class="s9-live-watch-setup">
        <div class="s9-live-setup-head"><span>输入 / SETUP</span><span class="s9-mono">C 类 · OM89 → IO91</span></div>
        <div class="s9-live-class">
          ${label12('操作证类别')}
          <div class="s9-live-class-chips">
            ${F.chip('A 类', { sm: true, on: false, extra: 'type="button" aria-pressed="false"' })}
            ${F.chip('B 类', { sm: true, on: false, extra: 'type="button" aria-pressed="false"' })}
            ${F.chip('C 类', { sm: true, on: true, extra: 'type="button" aria-pressed="true"' })}
          </div>
          <p class="s9-live-hint">再点一次取消；与 CAT 频率护栏共用同一份设置，只改 class。</p>
        </div>
        ${F.field({
          id: 'live-home',
          label: '本台网格',
          headExtra: '默认',
          control: F.input({ id: 'live-home', value: 'OM89', ariaLabel: '本台网格', className: 's9-input s9-live-input' }),
          hint: '默认取当前台站网格；非法网格不算灰线。',
        })}
        ${F.field({
          id: 'live-target',
          label: '对方网格（可选）',
          headExtra: '可选',
          control: F.input({ id: 'live-target', value: 'IO91', ariaLabel: '对方网格（可选）', className: 's9-input s9-live-input' }),
          hint: '填了才算路径与可靠度。',
        })}
        <div class="s9-live-conds">
          <div class="s9-live-cond" data-source="/api/solar" data-contract="live_level(k, ssn, sfi)">
            <span>当前传播等级</span>
            <b>差</b>
            <i>K 5 · K ≥ 4 只看 K</i>
          </div>
          <div class="s9-live-cond" data-source="watch_windows" data-contract="GreyLine">
            <span>本台离晨昏圈</span>
            <b class="s9-mono">1,240 km</b>
            <i>黎明侧</i>
            <em>${F.badge('贴近晨昏圈', 'gold')}</em>
          </div>
          <div class="s9-live-cond" data-source="watch_windows" data-contract="Path">
            <span>到对方</span>
            <b class="s9-mono">方位 312°</b>
            <i>8,840 km</i>
          </div>
        </div>
        <p class="s9-live-setup-foot">未选类别 → 「先选上你的操作证类别，才知道哪些波段能守。」；缺对方网格或太阳黑子数 → 只列窗口、不排序、不给「好 / 差」；缺本台网格 → 没有灰线与路径。</p>
      </aside>

      <div class="s9-live-watch-result">
        <div class="s9-live-watch-result-head">
          <div class="s9-live-block-title"><b>窗口 / WINDOWS</b><span>10 HF 按可靠度降序 · 3 VHF 殿后</span></div>
          <div class="s9-live-block-meta">${sample()}${F.badge('RANKED', 'accent')}</div>
        </div>
        <div class="s9-live-whead s9-mono" aria-hidden="true">
          <span>BAND</span><span>POWER</span><span>MODE</span><span>COORD</span><span>RELIABILITY</span>
        </div>
        <ul class="s9-live-wrows" data-ranked="true" aria-label="守听窗口示意：13 个波段，10 个 HF 按可靠度降序，3 个 VHF 无可靠度">
          ${DASH_WINDOWS.map(windowRow).join('')}
        </ul>
        <div class="s9-live-watch-legend">
          <span>可靠度 = voacap 在该 UTC 小时的相对值（0–100%）</span>
          <span>K ≥ 4 只改传播等级提示，不折减可靠度</span>
          <span>灰线只是几何距离，不是传播结论</span>
        </div>
      </div>
    </div>
    <div class="s9-live-panel-foot">${F.note('功率上限按操作证类别与 ITU 脚注取较小者：C 类 HF 1000 W、60 m 15 W、VHF 25 W；类别 A 只有 6 m / 2 m / 70 cm。窗口、灰线与可靠度都由 ham_web_core::watch_windows 串联现有规划与预测，不另造模型。')}</div>
  `, { className: 's9-live-watch', attrs: `data-contract="watch_windows · voacap" data-source="cat-settings.class · station-info · /api/solar" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 现在守哪一段 / WATCH WINDOWS', 'UTC 16:19 · 时钟 30 s · 太阳 60 s') })}`;

  const wanted = [
    [1, 246], [2, 24], [3, 1], [4, 3], [5, 7],
  ];

  const coverage = `<div class="s9-live-split s9-live-split--cover" ${S9.attrI(5)}>
    ${F.panel('', '', `
      <div class="s9-live-panel-body">
        <div class="s9-live-block-head">
          <div class="s9-live-block-title"><b>谁收到了我</b><span>PSK Reporter · /api/psk-reporter</span></div>
          <div class="s9-live-block-meta">${sample()}${F.badge('ONCE', 'gold')}</div>
        </div>
        <div class="s9-live-pskr-grid">
          <div class="s9-live-ring" role="img" aria-label="8 个方位扇区中 3 个有报告，占 37%">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="46" fill="none" stroke="var(--line)" stroke-width="1"></circle>
              ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="${dashArc(i)}" fill="none" stroke="${i < 3 ? 'var(--blue)' : 'var(--line-strong)'}" stroke-width="7" stroke-linecap="butt" opacity="${i < 3 ? '1' : '.55'}"></path>`).join('')}
            </svg>
            <span class="s9-live-ring-dir s9-mono" data-dir="n">N</span>
            <span class="s9-live-ring-dir s9-mono" data-dir="e">E</span>
            <span class="s9-live-ring-dir s9-mono" data-dir="s">S</span>
            <span class="s9-live-ring-dir s9-mono" data-dir="w">W</span>
            <div class="s9-live-ring-center">
              <b class="s9-mono">3 / 8</b>
              <span class="s9-mono">37%</span>
            </div>
          </div>
          <div class="s9-live-pskr-read">
            <div class="s9-live-pskr-call"><span>呼号</span><b class="s9-mono">BG1AAA</b></div>
            <div class="s9-live-pskr-stats">
              <div><span>平均 SNR</span><b class="s9-mono">−13.2</b><i>dB</i></div>
              <div><span>报告条数</span><b class="s9-mono">4</b><i>条</i></div>
            </div>
            <p class="s9-live-hint">口径 = 有报告的扇区 / 8；平均 SNR 是 dB 的算术平均，只作相对强弱参考。扇区填充只表示覆盖数量，不代表具体方位。</p>
          </div>
        </div>
        <div class="s9-live-gates">
          <div class="s9-live-gate"><span class="s9-mono">NO CALL</span><b>先在本台信息里填写呼号，再查询接收报告。</b></div>
          <div class="s9-live-gate"><span class="s9-mono">NO GRID</span><b>还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。</b></div>
        </div>
        ${exit('/psk-reporter')}
      </div>
    `, { className: 's9-live-pskr', attrs: `data-contract="OVR-/dashboard" data-source="/api/psk-reporter · station-info"`, rawBody: true, tag: 'section', head: F.panelHead('04a PSKR 覆盖率 / COVERAGE', '8 扇区 · 进入时一次') })}

    ${F.panel('', '', `
      <div class="s9-live-panel-body">
        <div class="s9-live-block-head">
          <div class="s9-live-block-title"><b>DXCC 最稀有 Top 5</b><span>Club Log · /api/most-wanted</span></div>
          <div class="s9-live-block-meta">${sample()}${F.badge('60 s', 'blue')}</div>
        </div>
        <ul class="s9-live-wanted-list">
          ${wanted.map(([rank, adif]) => `<li>
            <span class="s9-live-rank s9-mono">#${rank}</span>
            <span class="s9-mono">DXCC ${adif}</span>
            <i>ADIF ${adif}</i>
          </li>`).join('')}
        </ul>
        <p class="s9-live-hint">ADIF 编号不映射实体名；空列表 / 失败显示「暂不可用」。</p>
        ${exit('/most-wanted')}
      </div>
    `, { className: 's9-live-wanted', attrs: `data-contract="OVR-/dashboard" data-source="/api/most-wanted"`, rawBody: true, tag: 'section', head: F.panelHead('04b 最想要 / MOST WANTED', '前 5 · 60 s') })}
  </div>`;

  const stateCard = (no, code, title, tone, visual, rows) => `<article class="s9-live-state" data-tone="${tone}">
    <header class="s9-live-state-head">
      <span class="s9-mono" aria-hidden="true">${no}</span>
      <i class="s9-live-lamp" aria-hidden="true"></i>
      <b class="s9-mono">${code}</b>
      <span>${title}</span>
    </header>
    <div class="s9-live-state-visual" aria-hidden="true">${visual}</div>
    <dl class="s9-live-state-rows">
      ${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
    </dl>
  </article>`;

  const states = `${F.panel('', '', `
    <div class="s9-live-panel-body">
      <div class="s9-live-state-grid">
        ${stateCard('01', 'LOADING', '单卡加载', 'blue',
          '<div class="s9-live-skel"><i></i><i></i><i></i></div>',
          [['页面', '其它卡照常显示'], ['卡片内', 'LoadingBlock 或骨架'], ['布局', '不改整页骨架']])}
        ${stateCard('02', 'PARTIAL', '字段缺失', 'gold',
          '<div class="s9-live-mini-read"><span>K 指数</span><b>5</b><span>通量</span><b>—</b></div>',
          [['太阳', '单项 null → —'], ['警报', '无 → 当前无有效警报'], ['PSKR', '无报告 → — / 8']])}
        ${stateCard('03', 'EMPTY', '空列表', 'muted',
          '<div class="s9-live-mini-empty">暂不可用</div>',
          [['DX / ISS', '暂不可用'], ['最想要', '暂不可用'], ['通量', '暂无日粒度通量数据']])}
        ${stateCard('04', 'DEGRADED', '后端降级', 'red',
          '<div class="s9-live-mini-degraded">API 503<i>·</i>保留其它卡</div>',
          [['失败', '卡片内提示 / 空态'], ['整页', '不出现 #fatal'], ['来源', '仍保留来源与节奏']])}
        ${stateCard('05', 'PSKR GATE', 'PSKR 前置条件', 'blue',
          '<div class="s9-live-mini-gates"><span>呼号</span><span>网格</span></div>',
          [['无呼号', '先填呼号'], ['无网格', '先填本台网格'], ['无报告', '覆盖率 —']])}
        ${stateCard('06', 'WATCH GATE', '守听前置条件', 'gold',
          '<div class="s9-live-mini-gates"><span>类别</span><span>网格 / SSN</span></div>',
          [['未选类别', '只给提示'], ['缺网格 / SSN', '不排序 · 无可靠度'], ['缺本台网格', '无灰线 / 路径']])}
      </div>
      <div class="s9-live-table-wrap s9-live-state-table" role="region" tabindex="0" aria-label="逐卡状态矩阵">
        ${F.table(['数据块', '加载中', '空 / 缺失', '失败 / 降级'], [
          ['太阳通量趋势', 'LoadingBlock', '暂无日粒度通量数据', '保留空态，不补 0'],
          ['此刻太阳', 'LoadingBlock', '单项 —', '其余字段照常'],
          ['空间天气警报', 'LoadingBlock', '当前无有效警报', '当前无有效警报'],
          ['DX 热点', 'LoadingBlock', '暂不可用', '暂不可用'],
          ['ISS 位置', 'LoadingBlock', '暂不可用', '暂不可用'],
          ['最想要', 'LoadingBlock', '暂不可用', '暂不可用'],
          ['PSKR 覆盖率', '无（挂载即查）', '无呼号 / 无网格 / 无报告', '保持 —，不编覆盖率'],
          ['守听窗口', '太阳 60 s 内到', '未选类别 / 缺网格或 SSN', '等级 —，窗口照列'],
        ], { density: 'compact', monoFirstCol: false })}
      </div>
      <div class="s9-live-panel-foot">${F.note('每张卡各自请求、各自轮询：/api/solar、/api/alerts、/api/spots、/api/iss、/api/most-wanted 每 60 s，/api/solar/history 每 600 s，/api/psk-reporter 只在进入时一次；UTC 时钟每 30 s。没有手动刷新，也没有整页失败态。')}</div>
    </div>
  `, { className: 's9-live-states', attrs: `${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 状态 / STATES', '设计板专用 · 产品不渲染') })}`;

  const wires = [
    ['页头', ['HEAD 1fr', 'BUS 360']],
    ['01', ['趋势 1fr', '此刻 / 警报 320']],
    ['02', ['DX 1fr', 'ISS 0.72fr']],
    ['03', ['SETUP 300', 'WINDOWS 1fr']],
    ['04', ['PSKR 1fr', 'WANTED 0.72fr']],
  ];

  const layout = `${F.panel('', '', `
    <div class="s9-live-panel-body">
      <div class="s9-live-wires" role="img" aria-label="版式示意：页头两栏、01 与 04 各两栏、02 七五开、03 左设置右窗口">
        ${wires.map(([no, cols]) => `<div class="s9-live-wire">
          <span class="s9-live-wire-no s9-mono" aria-hidden="true">${no}</span>
          <div class="s9-live-wire-cols">${cols.map((c, i) => `<i data-main="${i === 0 ? 1 : 0}">${c}</i>`).join('')}</div>
        </div>`).join('')}
      </div>
      <div class="s9-live-layout-notes">
        <div><b>≥ 1024</b><span>页头 1fr / 360；01 趋势 + 320 侧栏；02 与 04 七五开；03 300 + 窗口。</span></div>
        <div><b>901 – 1023</b><span>页头仍两栏，数据总线 300；01 趋势 + 280 侧栏；02 / 04 七五开；03 280 + 窗口。</span></div>
        <div><b>≤ 900</b><span>页头数据总线收成来源摘要；01–04 全部单列；窗口行保留五列。</span></div>
        <div><b>640 – 899</b><span>窗口行从五列收成两行式；DX 表进入可横向滚动的区域；页头计数折行。</span></div>
        <div><b>480 – 639</b><span>单列；状态卡一栏；版式线框改为逐行；按钮与输入不增高。</span></div>
        <div><b>&lt; 480 · 手机预览</b><span>全部单列；手机预览 390 容器内无横向滚动，表格区域独立滚动。</span></div>
      </div>
    </div>
  `, { className: 's9-live-layout', attrs: `${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('06a 版式 / LAYOUT', '桌面 12 栏 · 1024 / 900 / 720 / 640 / 480') })}`;

  const contractRows = contract.rows.map((r) => {
    // 「主要数据」的状态原本是整段可得性说明，放进徽标会把一格撑成三行；这里只留摘要，
    // 完整说明仍由下方的面板副标题与 note 承担。
    const status = r[0] === '主要数据' ? '需后端 · 可降级' : r[3];
    const cell = status === '已登记'
      ? F.badge(status, 'accent')
      : `<span class="s9-live-status">${dashEsc(status)}</span>`;
    return [F.mono(r[0]), dashEsc(r[1]), dashEsc(r[2]), cell];
  });
  const contractTable = F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact', monoFirstCol: false });

  const contractPanel = `${F.panel('', '', `
    <div class="s9-live-panel-body">
      <div class="s9-live-table-wrap" role="region" tabindex="0" aria-label="仪表盘数据契约">
        ${contractTable}
      </div>
      ${F.alert(contract.note, { tone: 'warn' })}
      ${F.note(`来源：${dashEsc(contract.source)}`)}
    </div>
  `, { className: 's9-live-contract', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('06b 数据契约 / DATA CONTRACT', '/dashboard · 需后端 · 可降级') })}`;

  const family = `${F.panel('', '', `
    <div class="s9-live-panel-body">
      <div class="s9-live-table-wrap" role="region" tabindex="0" aria-label="实时数据族路由参考">
        ${F.table(['路由', '板', '页面在族里的角色'], [
          ['/dashboard', 'dashboard', '综合值班台：七路读数 + 守听窗口；本板'],
          ['/dx-spots', 'pg_dx_spots', 'DX 热点完整列表；本页只取前 5 条'],
          ['/psk-reporter', 'pg_psk_reporter', 'PSKR 报告与覆盖详情；本页只取 8 扇区覆盖'],
          ['/rbn', 'pg_rbn', 'RBN 信标报告；本页不请求 /api/rbn'],
          ['/solar', 'pg_solar', '太阳活动与警报详情；本页只做摘要'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作页面覆盖口径：本板不代替各详情页的数据形态，也不请求 /api/rbn 或 /api/passes。')}
    </div>
  `, { className: 's9-live-family', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('06c 族级参考 / FAMILY REFERENCE · F-LIVE', '实时数据族 · 5 条') })}`;

  const after = `<div class="s9-live-after" ${S9.attrI(10)}>
    <span class="s9-live-after-label s9-mono">AFTER / 页尾</span>
    <p>本路由不在 topic_quiz::TOPIC_TOPS，也不是 core::related::RELATED 的 key：外壳不追加自测题与相关主题。页尾只有一行来源说明：各卡片点击进入 /solar · /dx-spots · /satellites · /psk-reporter · /most-wanted；数据来自 HamQSL / NOAA SWPC、DXWatch、wheretheiss.at 与 Club Log。</p>
  </div>`;

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-live-page" data-route-contract="OVR-/dashboard">
    ${head}
    ${solar}
    ${dxSpace}
    ${watch}
    ${coverage}
    ${states}
    ${layout}
    ${contractPanel}
    ${family}
    ${after}
  </div>`;
};
