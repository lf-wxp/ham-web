/* S9 CONSOLE · s9/src/pages/pg_rbn.js · RBN 信标网络（/rbn）页面级板
   功能基线：crates/app/src/pages/rbn.rs
   + crates/app/src/components/spot_coverage.rs（8 扇区表 + 波段胶囊 + 粗方位提示）
   + crates/core/src/spot_coverage.rs::{aggregate, sector_of_bearing, SECTORS}
   + crates/server/src/rbn.rs（GET /api/rbn · telnet 4 s · 30 s 缓存 · ≤ 100 条）
   版面：页头（身份 + 服务端口径）→ 01 查询台（呼号 / 查询 / 本次查询 / 监听窗）
        → 02 方位覆盖（8 扇区盘 + 波段胶囊 + 扇区表 + 粗方位提示）
        → 03 信标报告（到达顺序表）→ 04 口径与来源 → 页尾位置
        → 状态 / 版式 / 契约 / 族级。

   12 条报告是示意样本：呼号按 DXCC 前缀指向真实实体，坐标取 dxcc.txt 的实体中心，
   因此「实体中心 → 4 位网格 → 网心 → 起始方位 → 扇区」与 rbn.rs 的推导链一致；
   频率 / SNR / WPM 是样本读数，不是实时值。设计板冻结在一次「已查询」快照，
   板内所有读数都来自这一份样本，并在页头与本台块可见标注「示意样本」。
   真实口径与差异见 docs/design/modern/s9-rbn-page-redesign.md。 */

/* 本台（示意样本）：呼号预填自设台信息；网格是 02 的方位原点。
   产品页在设计板冻结时读 localStorage 的 station-info，两值都可能为空。 */
S9.RBN_HOME = { call: 'BG1ABC', grid: 'OM89' };

/* 设计板只冻结这一份快照：调用方是用户，不是时钟。 */
S9.RBN_SPOTS = [
  { spotter: 'K1TTT', band: '20m', mode: 'CW', freq: 14025.0, snr: 18, wpm: 28, lat: 37.60, lon: -91.87 },
  { spotter: 'JA1XUY', band: '20m', mode: 'CW', freq: 14004.0, snr: 24, wpm: 25, lat: 36.40, lon: 138.38 },
  { spotter: 'OH6BG', band: '20m', mode: 'CW', freq: 14011.2, snr: 3, wpm: 29, lat: 61.38, lon: 24.82 },
  { spotter: 'DL1AA', band: '15m', mode: 'CW', freq: 21014.8, snr: -4, wpm: 28, lat: 51.00, lon: 10.00 },
  { spotter: 'VK6ANC', band: '15m', mode: 'CW', freq: 21005.0, snr: -8, wpm: 26, lat: -23.70, lon: 132.33 },
  { spotter: 'W3LPL', band: '15m', mode: 'CW', freq: 21032.0, snr: 6, wpm: 30, lat: 37.60, lon: -91.87 },
  { spotter: 'I2XAV', band: '10m', mode: 'CW', freq: 28012.5, snr: -2, wpm: 30, lat: 42.82, lon: 12.58 },
  { spotter: 'ZL1BBO', band: '10m', mode: 'CW', freq: 28020.0, snr: 1, wpm: 27, lat: -39.03, lon: 174.47 },
  { spotter: 'F6ABC', band: '20m', mode: 'CW', freq: 14008.4, snr: -9, wpm: 27, lat: 46.00, lon: 2.00 },
  { spotter: 'UA9ZZ', band: '20m', mode: 'RTTY', freq: 14082.5, snr: 5, wpm: 45, lat: 55.88, lon: 84.08 },
  { spotter: 'JR1YY', band: '15m', mode: 'RTTY', freq: 21082.5, snr: 11, wpm: 45, lat: 36.40, lon: 138.38 },
  { spotter: 'PY2AA', band: '10m', mode: 'CW', freq: 28030.0, snr: -12, wpm: 25, lat: -10.00, lon: -53.00 },
];

/* 8 个扇区的顺序与文案照 coverage.json：0 = 北，顺时针。 */
S9.RBN_SECTOR_LABELS = ['北（N）', '东北（NE）', '东（E）', '东南（SE）', '南（S）', '西南（SW）', '西（W）', '西北（NW）'];
S9.RBN_SECTOR_SHORT = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/* 与 core::grid::grid_from_lat_lon 同式：只取前 4 位（2° × 1°）。 */
S9.rbnGrid4 = (lat, lon) => {
  const field = (i) => String.fromCharCode(65 + i);
  const x = Math.min(lon + 180, 360 - 1e-9);
  const y = Math.min(lat + 90, 180 - 1e-9);
  return `${field(Math.floor(x / 20))}${field(Math.floor(y / 10))}${Math.floor((x % 20) / 2)}${Math.floor(y % 10)}`;
};

/* 与 core::grid::lat_lon_from_grid 的 4 位分支同式：返回网心。 */
S9.rbnGridCenter = (grid) => {
  const g = String(grid || '').trim().toUpperCase();
  if (!/^[A-R]{2}\d{2}$/.test(g)) return null;
  const lon = (g.charCodeAt(0) - 65) * 20 + Number(g[2]) * 2;
  const lat = (g.charCodeAt(1) - 65) * 10 + Number(g[3]);
  return [lat - 90 + 0.5, lon - 180 + 1];
};

/* 与 core::grid::distance_bearing 同式：只要起始方位（大圆）。 */
S9.rbnBearing = (lat1, lon1, lat2, lon2) => {
  const rad = Math.PI / 180;
  const p1 = lat1 * rad;
  const p2 = lat2 * rad;
  const dLon = (lon2 - lon1) * rad;
  const y = Math.sin(dLon) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLon);
  return (Math.atan2(y, x) / rad + 360) % 360;
};

/* 与 core::spot_coverage::sector_of_bearing 同式。 */
S9.rbnSector = (bearing) => Math.floor(((bearing % 360) + 22.5) / 45) % 8;

/* 与 core::spot_coverage::aggregate 同口径：扇区计数 + dB 算术平均。
   本页不传 hour_utc，也不生成 by_band 表 —— 产品只渲染 8 扇区与总条数。 */
S9.rbnAggregate = (spots) => {
  const home = S9.rbnGridCenter(S9.RBN_HOME.grid);
  const sectors = S9.RBN_SECTOR_LABELS.map(() => ({ count: 0, mean: 0 }));
  let total = 0;
  spots.forEach((s) => {
    const center = S9.rbnGridCenter(S9.rbnGrid4(s.lat, s.lon));
    if (!home || !center) return;
    const sector = S9.rbnSector(S9.rbnBearing(home[0], home[1], center[0], center[1]));
    const stat = sectors[sector];
    stat.mean = (stat.mean * stat.count + s.snr) / (stat.count + 1);
    stat.count += 1;
    total += 1;
  });
  return { total, sectors };
};

S9.RBN_BANDS = ['20m', '15m', '10m'];
S9.RBN_COUNT = {
  spots: S9.RBN_SPOTS.length,
  bands: S9.RBN_BANDS.length,
  window: 4,
  ttl: 30,
  max: 100,
  modes: new Set(S9.RBN_SPOTS.map((s) => s.mode)).size,
};

/* 一条报告的时间轴只有「到达顺序」：RBN 不给时间戳，序號不是排名、不是时刻。 */
S9.rbnSnrCell = (snr) => `<span class="s9-rbn-snr" data-sign="${snr >= 0 ? 'pos' : 'neg'}">${snr} dB</span>`;

/* 8 扇区盘：一圈 45°/扇区，柱长只按本扇区报告数 / 峰值线性缩放；
   点位按实际报告落扇区，正 SNR 用 win 色、负 SNR 用弱色。 */
S9.rbnRose = (agg, spots) => {
  const peak = Math.max(1, ...agg.sectors.map((s) => s.count));
  const covered = agg.sectors.filter((s) => s.count > 0).length;
  const C = 120;
  const rad = Math.PI / 180;
  const pt = (angle, r) => [C + Math.cos(angle * rad) * r, C + Math.sin(angle * rad) * r];
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = -90 + 22.5 + i * 45;
    const [x1, y1] = pt(a, 58);
    const [x2, y2] = pt(a, 104);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="s9-rbn-rose-spoke"></line>`;
  }).join('');
  const bars = Array.from({ length: 8 }, (_, i) => {
    const count = agg.sectors[i].count;
    if (!count) return '';
    const a = -90 + i * 45;
    const len = 4 + 18 * (count / peak);
    const [x1, y1] = pt(a, 80);
    const [x2, y2] = pt(a, 80 + len);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="s9-rbn-rose-bar"></line>`;
  }).join('');
  const labels = S9.RBN_SECTOR_SHORT.map((label, i) => {
    const [x, y] = pt(-90 + i * 45, 112);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="s9-rbn-rose-label${label === 'N' ? ' s9-rbn-rose-label--north' : ''}" text-anchor="middle" dominant-baseline="middle">${label}</text>`;
  }).join('');
  const bySector = Array.from({ length: 8 }, () => []);
  spots.forEach((s) => {
    const center = S9.rbnGridCenter(S9.rbnGrid4(s.lat, s.lon));
    const home = S9.rbnGridCenter(S9.RBN_HOME.grid);
    if (!center || !home) return;
    bySector[S9.rbnSector(S9.rbnBearing(home[0], home[1], center[0], center[1]))].push(s);
  });
  const pips = bySector.map((list, i) => list.map((s, j) => {
    const spread = (j - (list.length - 1) / 2) * 9;
    const [x, y] = pt(-90 + i * 45 + spread, 66 + (j % 2) * 8);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" class="s9-rbn-rose-pip" data-sign="${s.snr >= 0 ? 'pos' : 'neg'}"></circle>`;
  }).join('')).join('');
  const summary = S9.RBN_SECTOR_LABELS.map((label, i) => `${label} ${agg.sectors[i].count} 条`).join('；');
  return `<svg class="s9-rbn-rose-svg" viewBox="0 0 240 240" role="img" aria-label="八扇区方位覆盖：${summary}。共 ${agg.total} 条报告，覆盖 ${covered} 个扇区。">
    <circle cx="120" cy="120" r="104" class="s9-rbn-rose-ring"></circle>
    <circle cx="120" cy="120" r="58" class="s9-rbn-rose-ring s9-rbn-rose-ring--inner"></circle>
    ${spokes}
    ${bars}
    ${pips}
    ${labels}
    <text x="120" y="112" class="s9-rbn-rose-grid" text-anchor="middle">${escText(S9.RBN_HOME.grid)}</text>
    <text x="120" y="132" class="s9-rbn-rose-total" text-anchor="middle">${agg.total} 条</text>
    <text x="120" y="147" class="s9-rbn-rose-foot" text-anchor="middle">${covered} / 8 扇区</text>
  </svg>`;
};

S9.B.pg_rbn = () => {
  const P = S9.RBN_COUNT;
  const agg = S9.rbnAggregate(S9.RBN_SPOTS);
  const covered = agg.sectors.filter((s) => s.count > 0).length;
  const peak = Math.max(1, ...agg.sectors.map((s) => s.count));
  const contract = S9.routeDataContract('/rbn', 'toolLive');
  const no = (n) => String(n).padStart(2, '0');

  /* ---------- 页头 ---------- */
  const profile = [
    [`${P.window} s`, '监听窗'],
    [`${P.ttl} s`, '结果缓存'],
    [`≤ ${P.max}`, '条 / 次'],
  ];
  const head = `<div class="s9-rbn-head" ${S9.attrI(1)}>
    <div class="s9-rbn-head-main">
      <span class="s9-rbn-kicker s9-mono">LIVE / REVERSE BEACON NETWORK</span>
      <div class="s9-rbn-title-row">
        <h2 class="s9-h s9-rbn-title">RBN 信标网络</h2>
        <span class="s9-rbn-title-en s9-mono">REVERSE BEACON NETWORK</span>
      </div>
      <p class="s9-rbn-sub">CW / RTTY 信标台实时报告 · 谁收到了我</p>
      <p class="s9-rbn-scope">只回答「此刻谁收到了我的 CW / RTTY」：一次查询就是一次实时监听，结果分两种读法 —— 8 个扇区的方位覆盖，与逐条信标报告。传播预测、国际信标轮询与 PSK Reporter 各有其页，本页不重复。</p>
    </div>
    <div class="s9-rbn-head-side">
      <div class="s9-rbn-tags">${F.tag('LIVE STREAM · 实时流')}${F.tag('COARSE BEARING · 粗方位', { tone: 'blue' })}${F.tag('STATIC SNAPSHOT · 示意样本', { tone: 'gold' })}</div>
      <div class="s9-rbn-profile">
        <div class="s9-rbn-profile-head"><span>服务端口径 / LISTEN PROFILE</span><span class="s9-mono">常量</span></div>
        <div class="s9-rbn-profile-grid">
          ${profile.map(([n, label]) => `<div class="s9-rbn-profile-cell"><b class="s9-mono">${n}</b><span>${label}</span></div>`).join('')}
        </div>
        <p class="s9-rbn-profile-note">一次查询只连 4 秒并缓存 30 秒；上限 100 条。三项都是服务端常量，不是本页读数。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 查询台 ---------- */
  const query = `${F.panel('', '', `
    <div class="s9-rbn-query-body">
      <div class="s9-rbn-form">
        <h3 class="s9-rbn-h" id="rbn-query-h">查询接收报告</h3>
        <label class="s9-rbn-label" for="rbn-call">呼号</label>
        <div class="s9-rbn-form-row">
          ${F.input({ id: 'rbn-call', className: 's9-rbn-input s9-mono', value: escText(S9.RBN_HOME.call), extra: 'autocomplete="off" spellcheck="false" aria-describedby="rbn-call-hint" aria-label="呼号"' })}
          ${F.btn('查询', { className: 's9-rbn-btn' })}
        </div>
        <p class="s9-rbn-hint" id="rbn-call-hint">预填自设台信息（${escText(S9.RBN_HOME.call)}）；也可改成任意呼号，只查这台被谁收到。</p>
        <div class="s9-rbn-window">
          <span class="s9-rbn-window-key s9-mono">LISTEN WINDOW</span>
          <span class="s9-rbn-window-cells" aria-hidden="true">${Array.from({ length: P.window }, () => '<i data-on="1"></i>').join('')}</span>
          <span class="s9-rbn-window-text"><b class="s9-mono">${P.window} s</b> 抓取 · 之后 <b class="s9-mono">${P.ttl} s</b> 内同呼号命中缓存</span>
        </div>
        <p class="s9-rbn-form-note">连续点击不会「刷出」更多报告：RBN 只在发报时才有数据。</p>
      </div>
      <div class="s9-rbn-last">
        <span class="s9-rbn-last-kicker s9-mono">本次查询 / LAST QUERY</span>
        <div class="s9-rbn-last-call s9-mono">${escText(S9.RBN_HOME.call)}</div>
        <div class="s9-rbn-last-meta">
          <span class="s9-rbn-last-state">已查询</span>
          <span class="s9-rbn-last-band">${P.bands} 个波段</span>
        </div>
        <div class="s9-rbn-last-grid">
          <div><b class="s9-mono">${agg.total}</b><span>报告（条）</span></div>
          <div><b class="s9-mono">${covered}</b><span>覆盖扇区 / 8</span></div>
        </div>
        <p class="s9-rbn-last-note">读数来自本页快照；监听中不遮旧结果，返回后整体替换。</p>
      </div>
    </div>
    <div class="s9-rbn-query-foot">${F.note('呼号输入与「查询」是唯一的用户动作；没有筛选、排序或分页。板上冻结在已查询态，按钮「监听中…」与失败 / 空态见「状态」块。')}</div>
  `, { className: 's9-rbn-query', attrs: `aria-labelledby="rbn-query-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 查询台 / LISTEN', '一次查询 = 一次实时监听') })}`;

  /* ---------- 02 方位覆盖 ---------- */
  const rows = agg.sectors.map((stat, i) => {
    const pct = peak ? (stat.count / peak) * 100 : 0;
    const mean = stat.count ? `${stat.mean.toFixed(1)} dB` : '—';
    return `<tr>
      <td>${S9.RBN_SECTOR_LABELS[i]}</td>
      <td data-num="1">${stat.count}</td>
      <td data-num="1">${mean}</td>
      <td><span class="s9-rbn-dist" aria-hidden="true" data-zero="${stat.count ? '0' : '1'}"><i style="--w:${pct.toFixed(0)}%"></i></span></td>
    </tr>`;
  }).join('');
  const cover = `${F.panel('', '', `
    <div class="s9-rbn-cover-body">
      <h3 class="s9-rbn-h" id="rbn-cover-h">接收方向分布</h3>
      <p class="s9-rbn-lede">把接收台按相对本台的方向分成 8 个 45° 扇区，看哪个方向、哪个波段收到我的报告最多。</p>
      <div class="s9-rbn-chips" role="group" aria-label="覆盖波段筛选：当前为全部波段（合计）">
        <span class="s9-rbn-chip" data-on="1">全部波段（合计）</span>
        ${S9.RBN_BANDS.map((b) => `<span class="s9-rbn-chip">${b}</span>`).join('')}
      </div>
      <div class="s9-rbn-cover-grid">
        <div class="s9-rbn-scope">
          ${S9.rbnRose(agg, S9.RBN_SPOTS)}
          <p class="s9-rbn-scope-foot">本台 ${escText(S9.RBN_HOME.grid)} 为原点<br>柱长 = 扇区报告数 · 点位只表落扇区</p>
          <p class="s9-rbn-legend"><span><i data-sign="pos"></i>SNR ≥ 0</span><span><i data-sign="neg"></i>SNR &lt; 0</span></p>
        </div>
        <div class="s9-rbn-cover-side">
          <p class="s9-rbn-total">参与统计 <b class="s9-mono">${agg.total}</b> 条（网格无效的已跳过）</p>
          <div class="s9-rbn-tw" tabindex="0" role="region" aria-label="扇区统计表（可横向滚动）">
            <table class="s9-tbl s9-rbn-tbl" data-density="compact">
              <caption class="s9-sr-only">8 个扇区的报告数、平均 SNR 与分布</caption>
              <thead><tr><th scope="col">方向</th><th scope="col" data-num="1">报告数</th><th scope="col" data-num="1">平均 SNR</th><th scope="col">分布</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <p class="s9-rbn-hint">这批数据只有接收台呼号：方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位，不能当真实站点方位。</p>
        </div>
      </div>
    </div>
    <div class="s9-rbn-cover-foot">${F.note('波段胶囊只在结果里出现 2 个以上波段时显示（产品同款条件）；选中波段在新结果里消失时回落「全部」。平均 SNR 是 dB 的算术平均，只作相对强弱参考。RBN 报告无时间戳：本页不画时段分布，也不把报告堆到 0 点。')}</div>
  `, { className: 's9-rbn-cover', attrs: `aria-labelledby="rbn-cover-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 方位覆盖 / SECTOR SCOPE', '8 × 45° · 全部波段 · 粗方位') })}`;

  /* ---------- 03 信标报告 ---------- */
  const reports = `${F.panel('', '', `
    <div class="s9-rbn-reports-body">
      <div class="s9-rbn-reports-head">
        <h3 class="s9-rbn-h" id="rbn-reports-h">信标报告（${P.spots} 条）</h3>
        <span class="s9-rbn-reports-meta s9-mono">${P.modes} 种模式 · ${P.bands} 个波段</span>
      </div>
      <div class="s9-rbn-tw s9-rbn-reports-desktop" tabindex="0" role="region" aria-label="信标报告表（可横向滚动）">
        <table class="s9-tbl s9-rbn-tbl s9-rbn-reports-tbl" data-density="compact">
          <caption class="s9-sr-only">信标报告：到达序号、信标台、频率、波段、模式、SNR 与 WPM</caption>
          <thead><tr>
            <th scope="col">序</th><th scope="col">信标台</th><th scope="col" data-num="1">频率</th>
            <th scope="col">波段</th><th scope="col">模式</th><th scope="col" data-num="1">SNR</th><th scope="col" data-num="1">WPM</th>
          </tr></thead>
          <tbody>
            ${S9.RBN_SPOTS.map((s, i) => `<tr>
              <td class="s9-mono s9-rbn-seq">${no(i + 1)}</td>
              <td class="s9-mono">${escText(s.spotter)}</td>
              <td data-num="1">${s.freq.toFixed(1)} kHz</td>
              <td>${s.band}</td>
              <td><span class="s9-rbn-mode" data-mode="${s.mode.toLowerCase()}">${s.mode}</span></td>
              <td data-num="1">${S9.rbnSnrCell(s.snr)}</td>
              <td data-num="1">${s.wpm}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <ol class="s9-rbn-report-list" aria-label="信标报告 ${P.spots} 条">
        ${S9.RBN_SPOTS.map((s, i) => `<li class="s9-rbn-report">
          <span class="s9-rbn-report-top">
            <span class="s9-rbn-report-no s9-mono">${no(i + 1)}</span>
            <b class="s9-rbn-report-call s9-mono">${escText(s.spotter)}</b>
            <span class="s9-rbn-report-freq s9-mono">${s.freq.toFixed(1)} kHz</span>
          </span>
          <span class="s9-rbn-report-meta">
            <span class="s9-rbn-report-band">${s.band}</span>
            <span class="s9-rbn-mode" data-mode="${s.mode.toLowerCase()}">${s.mode}</span>
            <span class="s9-rbn-report-read">SNR ${S9.rbnSnrCell(s.snr)}</span>
            <span class="s9-rbn-report-read">WPM <b>${s.wpm}</b></span>
          </span>
        </li>`).join('')}
      </ol>
    </div>
    <div class="s9-rbn-reports-foot">${F.note('01–12 是 telnet 到达顺序，不是时间戳、不是排名；同一信标台重复上报时照实保留（一条 = 一次报告），不做去重。表格 / 列表都不排序、不分页，也没有详情层。')}</div>
  `, { className: 's9-rbn-reports', attrs: `aria-labelledby="rbn-reports-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 信标报告 / REPORTS', `${P.spots} 条 · 按到达顺序 · 最多 ${P.max} 条`) })}`;

  /* ---------- 04 口径与来源 ---------- */
  const notes = [
    { key: 'STREAM / 实时流', text: '数据是实时流：只在发报（CW / RTTY）时才会被各地信标台记录并推送，本页不做历史查询。' },
    { key: 'COARSE / 粗方位', text: '这批数据只有接收台呼号：方位由 DXCC 实体中心换算成 4 位网格得到，属粗定位，不能当真实站点方位。' },
    { key: 'GRID / 本台网格', text: '还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。' },
    { key: 'TIME / 无时间戳', text: 'RBN 报告不带时间：本页不画时段分布，也不把报告堆到 0 点。' },
  ];
  const notePanel = `${F.panel('', '', `
    <div class="s9-rbn-notes-body">
      <h3 class="s9-rbn-h" id="rbn-notes-h">怎么读这批报告</h3>
      <div class="s9-rbn-notes-grid">
        ${notes.map((n, i) => `<div class="s9-rbn-note" data-i="${i + 1}">
          <span class="s9-rbn-note-key s9-mono">${escText(n.key)}</span>
          <p>${escText(n.text)}</p>
        </div>`).join('')}
      </div>
      <div class="s9-rbn-source">
        <div class="s9-rbn-source-head"><span>数据来源 / SOURCE</span><span class="s9-mono">GET /api/rbn?callsign=</span></div>
        <p>数据来自 Reverse Beacon Network（telnet.reversebeacon.net:7000），为实时流：仅在发报（CW / RTTY）时才会被各地信标台记录并推送。</p>
        <p class="s9-rbn-source-meta">需要后端（dev-full / serve）；查询失败只给固定句，不隐藏上方查询台。</p>
      </div>
    </div>
    <div class="s9-rbn-after">
      <span class="s9-rbn-after-key s9-mono">页尾 / AFTER</span>
      <p>本路由未登记 <b class="s9-mono">topic_quiz::TOPIC_TOPS</b> 与 <b class="s9-mono">related::RELATED</b>：页尾既没有「自测 3 题」也没有「相关主题」。PSK Reporter 把 RBN 列为相关，反向不成立。</p>
    </div>
  `, { className: 's9-rbn-notes', attrs: `aria-labelledby="rbn-notes-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 口径与来源 / NOTES', '4 条口径 · 1 个端点') })}`;

  /* ---------- 状态矩阵 ---------- */
  const stateRows = [
    ['未查询', '首次进入', '只有 01 与来源脚注；02 / 03 不出现', '—'],
    ['监听中', '点查询、等响应', '按钮变「监听中…」；旧结果保留不遮', '监听中…'],
    ['已查询 · 有报告', '返回 ≥ 1 条', '02 与 03 出现；按钮回「查询」', '—'],
    ['已查询 · 无报告', '返回 0 条', '02 / 03 不出现，固定空态', '监听期间没有收到该呼号的信标报告（RBN 为实时流，仅在你发报时才会被记录）。'],
    ['查询不可用', '请求失败', '固定空态；查询台保留', '查询暂不可用，请确认已通过后端（dev-full / serve）访问，或稍后重试。'],
    ['呼号为空', '空输入点查询', '不发请求；同一句放在输入框下（旧页是 Toast）', '请输入呼号'],
    ['本台网格缺失', '设台信息没有合法网格', '02 只显示提示；03 照常', '还没有本台网格：先在通联日志的本台信息里填 Maidenhead 网格，才能算方位。'],
    ['接收台网格无效', '全部接收台换算失败', '02 显示固定句，参与统计 0 条', '这批报告里没有可用的接收台网格。'],
  ];
  const states = `${F.panel('', '', `
    <div class="s9-rbn-tw" tabindex="0" role="region" aria-label="状态矩阵表（可横向滚动）">
      ${F.table(
        ['状态', '触发', '画面', '固定文案'],
        stateRows.map(([s, t, ui, copy]) => [F.mono(s), t, ui, copy === '—' ? '—' : `「${copy}」`]),
        { density: 'compact', monoFirstCol: true },
      )}
    </div>
    <div class="s9-rbn-panel-foot">${F.note('本页没有本地存储、没有历史、没有第二次请求；「监听中」不清空旧结果，是产品现状，本方案保留。')}</div>
  `, { className: 's9-rbn-states', rawBody: true, head: F.panelHead('状态矩阵 / STATES', '8 态 · 文案逐字照录') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-rbn-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rbn-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rbn-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rbn-layouts">
      ${layoutCard('桌面', '', '≥ 1101px', '页头左文右口径；01 表单与本次查询 2 : 1；02 盘 320px + 扇区表；03 全宽 7 列表；04 四口径 2 × 2 + 来源条。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1100px', '页头纵排，口径三格整宽；01 纵排；02 盘在上、表在下；03 保持 7 列表，最窄时横向滚动；04 2 × 2。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '单列；02 盘 240px；波段胶囊换行；扇区表 4 列压缩；03 改双行报告卡（序号 / 呼号 / 频率 + 波段 / 模式 / SNR / WPM）；04 单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '无外壳块', '本路由不在 TOPIC_TOPS / RELATED 的键里：页尾只有来源条与口径，不画自测与相关主题，也不画假按钮。', 'after')}
    </div>
    <div class="s9-rbn-layouts-foot">${F.note('本页只有两种版式输入：呼号与结果。没有加载骨架、没有详情抽屉、没有收藏 / 分享 / 导出 / 打印；状态只剩上表 8 态与三档重排。')}</div>
  `, { className: 's9-rbn-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个无外壳页尾') })}`;

  /* ---------- 数据契约 ---------- */
  const contractRows = [
    [F.mono('查询参数'), 'callsign（trim + 大写；空 → 固定错误句）', 'pages/rbn.rs · server/rbn.rs', F.badge('用户输入')],
    [F.mono('报告字段'), 'spotter / freq_khz / band / mode / snr / wpm', 'server::rbn::RbnSpot', F.badge('接口字段', 'accent')],
    [F.mono('监听窗口与上限'), `${P.window} s telnet 抓取 · ${P.ttl} s 缓存 · ≤ ${P.max} 条`, 'server::rbn 常量', F.badge('常量')],
    [F.mono('方位聚合'), '实体中心 → 4 位网格 → 网心 → 起始方位 → 8 扇区', 'core::spot_coverage::aggregate', F.badge('派生')],
    [F.mono('平均 SNR'), 'dB 的算术平均；0 条显示「—」', 'core::spot_coverage::SectorStat', F.badge('派生')],
    [F.mono('波段筛选'), '仅 >1 个波段时出现；选中波段消失时回落全部', 'SpotCoverage · effective', F.badge('产品逻辑')],
    [F.mono('时段分布'), '不适用：RBN 无时间戳，页面传 show_hourly=false', 'pages/rbn.rs · SpotCoverage', F.badge('不出现')],
    [F.mono('本台网格'), 'station-info.gridsquare；查询时重读，不用挂载旧值', 'pages/rbn.rs · storage', F.badge('本地数据')],
    [F.mono('空态 / 失败态'), '固定句；不隐藏页头、查询台与来源脚注', '页面文案 · radio / coverage', F.badge('固定文案')],
    [F.mono('页尾自测'), '未登记 /rbn，整块不出现', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
    [F.mono('相关主题'), '未登记 /rbn，整块不出现', 'core::related::RELATED', F.badge('不出现')],
    [F.mono('站内搜索'), '页面入口 1 条；报告与信标台不入索引', 'core::search', F.badge('外壳能力')],
    [F.mono('写入边界'), '不写 URL / 不落盘 / 不发第二个请求', '页面只读输入与接口', F.badge('只读')],
  ];
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rbn-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    <div class="s9-rbn-panel-foot">
      ${F.note(contract.note)}
      ${F.note('方位盘、序号、分布条、覆盖扇区读数与「本次查询」读数都是版式层：core 只有 8 扇区计数 / 均值与总条数；派生层不改写任何报告字段。')}
    </div>
  `, { className: 's9-rbn-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rbn-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 查询 / 读数 → 02 主数据 → 03 明细 → 04 口径与来源 → 页尾位置'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = 呼号查询 + 8 扇区 + ${P.spots} 条报告 + ${P.window} s 窗口 + ${P.bands} 波段；无排序 / 分页 / 详情 / 导出 / 存储 / 页尾外壳。`],
          ['相邻页面', '/psk-reporter 同为「谁收到我」，面向数字模式且有历史；/beacons 讲 NCDXF 信标轮询；/propagation 讲电离层；/dx-spots 是别人被谁收到。本页只做 CW / RTTY 实时反向信标。'],
          ['覆盖路由', '/rbn · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    <div class="s9-rbn-panel-foot">${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}</div>
  `, { className: 's9-rbn-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · 实时数据', 'toolLive 族 · 需后端 · 可降级') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rbn-page">
    ${head}
    ${query}
    ${cover}
    ${reports}
    ${notePanel}
    ${states}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
