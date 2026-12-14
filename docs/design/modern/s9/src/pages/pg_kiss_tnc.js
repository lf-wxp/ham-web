/* S9 CONSOLE · s9/src/pages/pg_kiss_tnc.js · KISS TNC（/kiss-tnc）页面级板
   功能基线：crates/app/src/pages/kiss_tnc/{kiss_tnc_page.rs, position_map.rs}
   + crates/core/src/kiss.rs（KissDecoder / ax25_ui_frame / encode_frame）
   + crates/core/src/aprs_position.rs（classify / StationBook）
   + crates/app/src/web_serial.rs（Web Serial 胶水）。
   版面：页头（链路状态）→ 01 链路（波特率 / 状态 / 连接）
        → 02 收信（帧控制台）+ 03 发信（AX.25 / KISS 预览）
        → 04 台站（计数 + 地图 + 台站簿）→ 页尾 → 版式与状态 / 数据契约 / 族级参考。

   本板按「已连接」状态展示：串口、帧、台站与预览都是示意样本，非本机读数。
   实际取值只来自 Web Serial 与 core；断开后帧列表与台站簿保留。
   真实口径与差异见 docs/design/modern/s9-kiss-tnc-page-redesign.md。 */

/* 波特率 6 档（kiss_tnc_page.rs 的 baud_options）；默认 9600。 */
S9.KISS_BAUD = [1200, 9600, 19200, 38400, 57600, 115200];

/* 收到的帧样本：最新在上。len = KISS 帧字节数（旧页 hex.len() / 2）。
   UI 行显示 source_label()（含 SSID）> 目的呼号 : 信息；RAW 行显示原始载荷。 */
S9.KISS_RX = [
  {
    no: '08',
    len: 6,
    kind: 'RAW',
    text: '010203',
    hex: '010203',
    note: '未解析为 AX.25 UI',
  },
  {
    no: '07',
    len: 39,
    kind: 'UI',
    text: 'BG1EEE>APRS:!9959.99N/07201.75W-',
    hex: 'C00082A0A4A6404060848E628A8A8A6103F021393935392E39394E2F30373230312E3735572DC0',
  },
  {
    no: '06',
    len: 28,
    kind: 'UI',
    text: 'BG1DDD>APRS:`(_fn"Oj/',
    hex: 'C00082A0A4A6404060848E628888886103F060285F666E224F6A2FC0',
  },
  {
    no: '05',
    len: 33,
    kind: 'UI',
    text: 'BG1CCC>APRS:=/5L!!<*e7>7P[',
    hex: 'C00082A0A4A6404060848E628686866103F03D2F354C21213C2A65373E37505BC0',
  },
  {
    no: '04',
    len: 46,
    kind: 'UI',
    text: 'BG1TTT>APRS:/092345z4903.50N/07201.75W>',
    hex: 'C00082A0A4A6404060848E62A8A8A86103F02F3039323334357A343930332E35304E2F30373230312E3735573EC0',
  },
  {
    no: '03',
    len: 39,
    kind: 'UI',
    text: 'BG1BBB>APRS:=3114.50S\\12128.50E#',
    hex: 'C00082A0A4A6404060848E628484846103F03D333131342E3530535C31323132382E35304523C0',
  },
  {
    no: '02',
    len: 39,
    kind: 'UI',
    text: 'BG1AAA-9>APRS:!3000.00N/12000.00E>',
    hex: 'C00082A0A4A6404060848E628282827303F021333030302E30304E2F31323030302E3030453EC0',
  },
  {
    no: '01',
    len: 39,
    kind: 'UI',
    text: 'BG1AAA-7>APRS:!3954.00N/11624.00E-',
    hex: 'C00082A0A4A6404060848E628282826F03F021333935342E30304E2F31313632342E3030452DC0',
  },
];

/* 四类位置计数（aprs_position::Tally）：样本与 7 条 UI 帧一一对应。 */
S9.KISS_TALLY = [
  { key: 'positioned', label: '已解出位置', value: 4, unit: '帧', tone: 'accent', note: '未压缩 ! = / @' },
  { key: 'compressed', label: '压缩位置', value: 1, unit: '帧', tone: 'gold', note: '未解码 · 只计数' },
  { key: 'mic_e', label: 'Mic-E', value: 1, unit: '帧', tone: 'blue', note: '未解码 · 只计数' },
  { key: 'malformed', label: '格式不合', value: 1, unit: '帧', tone: 'red', note: '模糊空格 / 越界' },
];

/* 台站簿样本：同一呼号不同 SSID 是两个站；每站只留最近一次位置。 */
S9.KISS_STATIONS = [
  { name: 'BG1TTT', coord: '49.0583°N 72.0292°W', reports: 1, lat: 49.0583, lon: -72.0292 },
  { name: 'BG1BBB', coord: '31.2417°S 121.4750°E', reports: 1, lat: -31.2417, lon: 121.475 },
  { name: 'BG1AAA-9', coord: '30.0000°N 120.0000°E', reports: 1, lat: 30, lon: 120 },
  { name: 'BG1AAA-7', coord: '39.9000°N 116.4000°E', reports: 1, lat: 39.9, lon: 116.4 },
];

/* 发送样本：默认目的 APRS、信息 >hello；AX.25 22 B，KISS 25 B。 */
S9.KISS_TX = {
  src: 'BG1AAA-7',
  dest: 'APRS',
  info: '>hello',
  ax25: 22,
  kiss: 25,
  hex: 'C00082A0A4A6404060848E628282826F03F03E68656C6C6FC0',
};

S9.kissHex = (hex) => hex.replace(/(..)/g, '$1 ').trim();

/* 地图：沿用 zone map 的 720×360 世界轮廓，只读呈现，不画分区色。
   `S9.ZONE_SHAPE_DATA` 由 pg_zone_map.js 提供；缺失时只画经纬网。 */
S9.kissMap = () => {
  const shapes = Object.values(S9.ZONE_SHAPE_DATA || {})
    .map((d) => `<path class="s9-kiss-land" d="${d}"></path>`)
    .join('');
  const graticule = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) * 2).toFixed(1);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="360"></line>`);
  }
  for (let lat = -80; lat <= 80; lat += 20) {
    const y = ((90 - lat) * 2).toFixed(1);
    graticule.push(`<line x1="0" y1="${y}" x2="720" y2="${y}"></line>`);
  }
  const lonTicks = [-180, -120, -60, 0, 60, 120, 180].map((lon) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const dir = lon < 0 ? 'W' : lon > 0 ? 'E' : '';
    return `<text x="${x}" y="354" text-anchor="${lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle'}" class="s9-kiss-map-tick">${Math.abs(lon)}°${dir}</text>`;
  }).join('');
  const latTicks = [60, 30, 0, -30, -60].map((lat) => {
    const y = ((90 - lat) * 2).toFixed(1);
    const dir = lat < 0 ? 'S' : lat > 0 ? 'N' : '';
    return `<text x="6" y="${y}" text-anchor="start" class="s9-kiss-map-tick">${Math.abs(lat)}°${dir}</text>`;
  }).join('');
  const labels = [
    ['亚洲', 95, 48], ['欧洲', 18, 55], ['非洲', 20, 2],
    ['北美洲', -100, 48], ['南美洲', -58, -12], ['大洋洲', 133, -25],
  ].map(([name, lon, lat]) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const y = ((90 - lat) * 2).toFixed(1);
    return `<text x="${x}" y="${y}" text-anchor="middle" class="s9-kiss-map-continent">${name}</text>`;
  }).join('');
  const dots = S9.KISS_STATIONS.map((s) => {
    const x = ((s.lon + 180) * 2).toFixed(1);
    const y = ((90 - s.lat) * 2).toFixed(1);
    return `<g class="s9-kiss-station-dot" data-station="${escText(s.name)}">
      <circle class="s9-kiss-dot-ring" cx="${x}" cy="${y}" r="7"></circle>
      <circle class="s9-kiss-dot" cx="${x}" cy="${y}" r="3"></circle>
      <title>${escText(s.name)} · ${escText(s.coord)}</title>
    </g>`;
  }).join('');
  return `<div class="s9-kiss-map" data-map="world">
    <svg class="s9-kiss-map-svg" viewBox="0 0 720 360" role="img" aria-label="APRS 台站位置地图：${S9.KISS_STATIONS.length} 个台站，等距圆柱投影，示意样本">
      <rect x="0" y="0" width="720" height="360" class="s9-kiss-map-ocean"></rect>
      <g class="s9-kiss-map-grid" aria-hidden="true">${graticule.join('')}
        <line x1="0" y1="180" x2="720" y2="180" class="s9-kiss-map-axis"></line>
        <line x1="360" y1="0" x2="360" y2="360" class="s9-kiss-map-axis"></line>
      </g>
      <g class="s9-kiss-map-land" aria-hidden="true">${shapes}</g>
      <g class="s9-kiss-map-labels" aria-hidden="true">${labels}</g>
      <g class="s9-kiss-map-ticks" aria-hidden="true">${lonTicks}${latTicks}</g>
      <g class="s9-kiss-map-dots">${dots}</g>
    </svg>
    <div class="s9-kiss-map-hud">
      <span class="s9-kiss-map-mode s9-mono">WORLD · 等距圆柱</span>
      <div class="s9-kiss-map-zoom" role="group" aria-label="地图缩放">
        ${F.btn('+', { variant: 'outline', icon: true, xs: true, noArrow: true, extra: 'aria-label="放大" data-kiss-zoom="in"' })}
        ${F.btn('−', { variant: 'outline', icon: true, xs: true, noArrow: true, extra: 'aria-label="缩小" data-kiss-zoom="out"' })}
        ${F.btn('⤢', { variant: 'outline', icon: true, xs: true, noArrow: true, extra: 'aria-label="重置视图" data-kiss-zoom="reset"' })}
      </div>
    </div>
    <p class="s9-kiss-map-hint s9-mono">拖动平移 · 滚轮 / 双指缩放 · 双击复位</p>
  </div>`;
};

S9.kissFrameRow = (r) => `<li class="s9-kiss-frame" data-kind="${r.kind.toLowerCase()}">
  <span class="s9-kiss-frame-no s9-mono" aria-hidden="true">${r.no}</span>
  <span class="s9-kiss-frame-len s9-mono">${r.len} B</span>
  <span class="s9-kiss-frame-kind" data-kind="${r.kind.toLowerCase()}">${r.kind}</span>
  <div class="s9-kiss-frame-main">
    <code class="s9-kiss-frame-text">${escText(r.text)}</code>
    <span class="s9-kiss-frame-hex s9-mono">${S9.kissHex(r.hex)}</span>
  </div>
</li>`;

S9.kissTallyCell = (c) => `<div class="s9-kiss-tally-cell" data-tone="${c.tone}" role="listitem">
  <span class="s9-kiss-tally-label">${c.label}</span>
  <span class="s9-kiss-tally-value s9-mono">${c.value}<i>${c.unit}</i></span>
  <span class="s9-kiss-tally-note">${c.note}</span>
</div>`;

S9.kissStationRow = (s) => `<li class="s9-kiss-station-row">
  <span class="s9-kiss-station-name s9-mono">${escText(s.name)}</span>
  <span class="s9-kiss-station-coord s9-mono">${escText(s.coord)}</span>
  <span class="s9-kiss-station-reports s9-mono">${s.reports} 帧</span>
</li>`;

S9.kissLayoutCard = (label, tone, title, note, kind) => `<div class="s9-kiss-layout" data-tone="${tone || ''}">
  ${F.tag(label, tone ? { tone } : {})}
  <h3>${title}</h3>
  <div class="s9-kiss-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>
  <p class="s9-kiss-layout-note">${note}</p>
</div>`;

S9.B.pg_kiss_tnc = () => {
  const rx = S9.KISS_RX;
  const tally = S9.KISS_TALLY;
  const stations = S9.KISS_STATIONS;
  const tx = S9.KISS_TX;
  const contract = S9.routeDataContract('/kiss-tnc', 'toolCalc');

  const head = `<div class="s9-kiss-head" ${S9.attrI(1)}>
    <div class="s9-kiss-head-main">
      <span class="s9-kiss-kicker s9-mono">TOOLS / KISS TNC</span>
      <div class="s9-kiss-title-row">
        <h2 class="s9-h s9-kiss-title">KISS TNC</h2>
        <span class="s9-kiss-title-en s9-mono">HOST ↔ TNC</span>
        <span class="s9-kiss-count s9-mono">WEB SERIAL · AX.25 UI · APRS</span>
      </div>
      <p class="s9-kiss-sub">Web Serial 连接 TNC / Direwolf，收发 AX.25 帧</p>
      <p class="s9-kiss-scope">需要 Chromium 系桌面浏览器与支持 KISS 串口的 TNC（如 Direwolf 的 KISS 模式）。帧编解码在浏览器本地完成，收发数据只经串口。</p>
      <div class="s9-kiss-tags">${F.tag('WEB SERIAL · 本地')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('示意样本 · 非业务读数', { tone: 'gold' })}</div>
    </div>
    <aside class="s9-kiss-head-side">
      <div class="s9-kiss-status-card" data-state="linked">
        <div class="s9-kiss-status-head">
          <span class="s9-kiss-status-kicker">LINK / 链路</span>
          <span class="s9-mono">WEB SERIAL</span>
        </div>
        <div class="s9-kiss-status-main">
          <span class="s9-kiss-lamp" aria-hidden="true"></span>
          <b>已连接</b>
          <span class="s9-mono">9600 baud</span>
        </div>
        <div class="s9-kiss-status-meta">
          <span class="s9-mono">50 帧缓存</span>
          <span class="s9-mono">${stations.length} 台站</span>
          <span class="s9-mono">${tally[0].value + tally[1].value + tally[2].value + tally[3].value} 位置帧</span>
        </div>
        <a class="s9-kiss-ref" href="#/pg_packet" data-act="go" data-board="pg_packet">
          Packet 知识 <span aria-hidden="true">→</span>
        </a>
      </div>
      <p class="s9-kiss-head-note">连接状态、帧与台站只在本页内存；离开页面会关闭串口。</p>
    </aside>
  </div>`;

  const link = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-link-h">链路 / LINK</span>
      <span class="s9-panel-meta s9-label">01 · Web Serial · 连接 TNC / Direwolf</span>
    </div>
    <div class="s9-kiss-link-body">
      <div class="s9-kiss-link-cell">
        <span class="s9-kiss-cell-label s9-label">INTERFACE / 接口</span>
        <strong class="s9-kiss-cell-main">Web Serial</strong>
        <span class="s9-kiss-cell-note">Chromium 桌面</span>
      </div>
      <div class="s9-kiss-link-cell">
        <label class="s9-kiss-cell-label s9-label" for="kiss-baud">BAUD / 波特率</label>
        ${F.selectPop({
          id: 'kiss-baud',
          label: '波特率',
          value: '9600',
          options: S9.KISS_BAUD.map((b) => ({ text: String(b), selected: b === 9600 })),
          extra: 'aria-label="波特率"',
        })}
        <span class="s9-kiss-cell-note">1200–115200 · 连接锁定</span>
      </div>
      <div class="s9-kiss-link-cell s9-kiss-link-state" data-state="linked">
        <span class="s9-kiss-cell-label s9-label">STATUS / 状态</span>
        <strong class="s9-kiss-cell-main"><i class="s9-kiss-lamp" aria-hidden="true"></i>已连接</strong>
        <span class="s9-kiss-cell-note">端口已打开</span>
      </div>
      <div class="s9-kiss-link-cell s9-kiss-link-action">
        <span class="s9-kiss-cell-label s9-label">ACTION / 动作</span>
        ${F.btn('断开', { variant: 'outline', noArrow: true, extra: 'data-kiss-act="disconnect"' })}
        <span class="s9-kiss-cell-note">主动断开不报丢失</span>
      </div>
    </div>
    <div class="s9-kiss-link-foot">${F.note('接口、波特率、状态与动作四格同屏；连接按钮打开浏览器端口选择框，取消选择不报错。浏览器不支持 Web Serial 时只保留说明，不渲染连接按钮。')}</div>
  `, { className: 's9-kiss-link', rawBody: true, attrs: `aria-labelledby="kiss-link-h" ${S9.attrI(2)}`, tag: 'section' })}`;

  const rxPanel = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-rx-h">收信 / RX CONSOLE</span>
      <span class="s9-panel-meta s9-label">02 · 最多 50 帧 · 最新在上</span>
    </div>
    <div class="s9-kiss-rx-bar">
      <span class="s9-kiss-live"><i aria-hidden="true"></i>LISTENING</span>
      <span class="s9-mono">${rx.length} / 50 FRAME</span>
      <span class="s9-kiss-legend"><b>UI</b> 已解析 <b>RAW</b> 原始载荷</span>
    </div>
    <ol class="s9-kiss-log" aria-label="收到的帧，最新在上">
      ${rx.map(S9.kissFrameRow).join('')}
    </ol>
    <div class="s9-kiss-rx-foot">${F.note('每行给出 KISS 字节数、UI / RAW 归类与完整字节；hex 不再只藏在悬停提示里。列表最多保留 50 帧，断开后保留；本轮为示意样本。')}</div>
  `, { className: 's9-kiss-rx', rawBody: true, attrs: `aria-labelledby="kiss-rx-h" ${S9.attrI(3)}`, tag: 'section' })}`;

  const txPanel = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-tx-h">发信 / TX COMPOSER</span>
      <span class="s9-panel-meta s9-label">03 · AX.25 UI · KISS 0xC0</span>
    </div>
    <div class="s9-kiss-tx-form">
      ${F.field({
        id: 'kiss-tx-src',
        label: '源呼号',
        control: F.input({
          id: 'kiss-tx-src',
          value: tx.src,
          placeholder: 'BG1AAA-7',
          ariaLabel: '源呼号',
          extra: 'autocomplete="off" spellcheck="false"',
        }),
      })}
      ${F.field({
        id: 'kiss-tx-dest',
        label: '目的呼号',
        control: F.input({
          id: 'kiss-tx-dest',
          value: tx.dest,
          ariaLabel: '目的呼号',
          extra: 'autocomplete="off" spellcheck="false"',
        }),
      })}
      ${F.field({
        id: 'kiss-tx-info',
        label: '信息',
        control: F.input({
          id: 'kiss-tx-info',
          value: tx.info,
          placeholder: '>hello',
          ariaLabel: '信息',
          extra: 'autocomplete="off" spellcheck="false"',
        }),
      })}
    </div>
    <div class="s9-kiss-preview" data-state="valid">
      <div class="s9-kiss-preview-head">
        <span>帧预览 / FRAME PREVIEW</span>
        <span class="s9-mono">AX.25 ${tx.ax25} B · KISS ${tx.kiss} B</span>
      </div>
      <code class="s9-kiss-preview-hex s9-mono">${S9.kissHex(tx.hex)}</code>
      <div class="s9-kiss-envelope s9-mono">
        <span data-tone="accent">FEND C0</span>
        <i aria-hidden="true">·</i>
        <span>CMD 00</span>
        <i aria-hidden="true">·</i>
        <span>AX.25 ${tx.ax25} B</span>
        <i aria-hidden="true">·</i>
        <span data-tone="accent">FEND C0</span>
      </div>
    </div>
    <div class="s9-kiss-tx-actions">
      <span class="s9-kiss-tx-hint">离线可预览；发送需要串口</span>
      ${F.btn('发送', { variant: 'accent', noArrow: true, extra: 'data-kiss-act="send"' })}
    </div>
    <div class="s9-kiss-tx-foot">${F.note('预览与发送共用同一份 KISS 字节；呼号非法或信息域超过 2032 字节时预览为空、发送不可用，原因就地显示，不再只把按钮置灰。')}</div>
  `, { className: 's9-kiss-tx', rawBody: true, attrs: `aria-labelledby="kiss-tx-h" ${S9.attrI(4)}`, tag: 'section' })}`;

  const stationPanel = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-station-h">台站 / STATION PLOT</span>
      <span class="s9-panel-meta s9-label">04 · APRS 未压缩位置 · 只解 ! = / @</span>
    </div>
    <div class="s9-kiss-tally" role="list" aria-label="APRS 位置分类计数">
      ${tally.map(S9.kissTallyCell).join('')}
    </div>
    <div class="s9-kiss-station-body">
      ${S9.kissMap()}
      <div class="s9-kiss-station-list">
        <div class="s9-kiss-station-head">
          <span class="s9-label">STATION / 台站</span>
          <span class="s9-label">COORD / 坐标</span>
          <span class="s9-label">REPORTS</span>
        </div>
        <ul class="s9-kiss-station-rows" aria-label="解出位置的台站，最近更新在上">
          ${stations.map(S9.kissStationRow).join('')}
        </ul>
        <div class="s9-kiss-station-list-foot s9-mono">
          <span>STATION BOOK · ${stations.length} 站</span>
          <span>最新在上</span>
        </div>
      </div>
    </div>
    <div class="s9-kiss-station-foot">${F.note('只解未压缩位置。压缩位置与 Mic-E 没有解码器，只计数、不猜坐标；位置带模糊空格或数值越界的算「格式不合」。同一呼号的不同 SSID 按不同台站处理，每个台站只画最近一次位置。')}</div>
  `, { className: 's9-kiss-stations', rawBody: true, attrs: `aria-labelledby="kiss-station-h" ${S9.attrI(5)}`, tag: 'section' })}`;

  const after = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-after-h">页尾 / AFTER</span>
      <span class="s9-panel-meta s9-label">外壳块 · 本页无自测 / 无相关主题</span>
    </div>
    <div class="s9-kiss-after-body">
      <div class="s9-kiss-after-cell">
        <span class="s9-kiss-after-no s9-mono">01</span>
        <div class="s9-kiss-after-main"><h3>自测 3 题</h3><span class="s9-kiss-after-state">不出现</span></div>
        <p class="s9-note">/kiss-tnc 不在 topic_quiz::TOPIC_TOPS，TopicQuiz 整块不渲染；不是题库候选不足。</p>
      </div>
      <div class="s9-kiss-after-cell">
        <span class="s9-kiss-after-no s9-mono">02</span>
        <div class="s9-kiss-after-main"><h3>相关主题</h3><span class="s9-kiss-after-state">不出现</span></div>
        <p class="s9-note">/kiss-tnc 不在 core::related::RELATED，RelatedTopics 整块不渲染；页面只在页头保留「Packet 知识」入口。</p>
      </div>
      <div class="s9-kiss-after-cell">
        <span class="s9-kiss-after-no s9-mono">03</span>
        <div class="s9-kiss-after-main"><h3>站点页脚</h3><span class="s9-kiss-after-state">外壳承担</span></div>
        <p class="s9-note">页面未调用 use_no_site_footer，页脚由站点外壳承担；本页没有溯源行，设计板不画页脚。</p>
      </div>
    </div>
    <div class="s9-kiss-after-foot">${F.note('页尾块由 main_content.rs 追加；本页两个外壳块都因路由未登记而不出现，设计板只标位置，不复制题目、不画假入口。')}</div>
  `, { className: 's9-kiss-after', rawBody: true, attrs: `aria-labelledby="kiss-after-h" ${S9.attrI(6)}`, tag: 'section' })}`;

  const states = [
    ['浏览器无 Web Serial', '接口格显示「当前浏览器不支持 Web Serial」；灯灰；不渲染连接按钮', 'role=status'],
    ['未连接', '灯灰 · 未连接 · 9600 baud；按钮「连接 TNC」；帧与台站簿保留历史', 'aria-live=polite'],
    ['正在选择端口', '灯金 · 正在选择端口；波特率锁定；按钮 disabled', 'aria-busy=true'],
    ['已连接', '灯绿 · 已连接；按钮「断开」；收发可用；波特率锁定', 'aria-live=polite'],
    ['主动断开', '灯灰 · 未连接；不报「连接已断开」；帧与台站簿保留', '—'],
    ['连接丢失', '灯红 · 串口连接已断开（设备拔出或 TNC 关闭）；按钮回到「连接 TNC」', 'role=alert'],
    ['收帧空态', '列表虚线框 +「还没有收到帧 —— 连接后 TNC 收到的分组会出现在这里。」', 'role=status'],
    ['位置空态', '地图虚线框 +「还没有收到带位置的报文 —— 解出位置的台站会画在这张地图上。」；仅压缩 / Mic-E 时计数非零、地图无点', 'role=status'],
    ['预览空态', '不显示 hex；发送 disabled；就地给出呼号非法 / 信息过长的既有文案', 'aria-invalid=true'],
  ];

  const layouts = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-layout-h">版式与状态 / LAYOUT &amp; STATES</span>
      <span class="s9-panel-meta s9-label">3 档重排 · 9 个真实状态</span>
    </div>
    <div class="s9-kiss-layout-grid">
      ${S9.kissLayoutCard('桌面', '', '≥ 1100px', '页头左文右状态卡；链路四格横排；收信 7 / 发信 5 并排；台站地图 7 / 台站簿 5。', 'desktop')}
      ${S9.kissLayoutCard('平板', 'blue', '721–1099px', '页头纵排；链路 2×2；收信与发信单列；台站地图在上、台站簿在下。', 'tablet')}
      ${S9.kissLayoutCard('窄屏', 'blue', '≤ 720px', '全部单列；链路四格纵排；收信日志固定高度可滚；地图 2:1 通栏；台站行两行网格。', 'mobile')}
      ${S9.kissLayoutCard('页尾', 'gold', '两个外壳块都不出现', '自测与相关主题因路由未登记整块不渲染；站点页脚由外壳承担；本页没有溯源行。', 'after')}
    </div>
    <div class="s9-kiss-states-table">
      ${F.table(['状态', '画面与文字', 'ARIA'], states, { density: 'compact' })}
    </div>
    <div class="s9-kiss-layout-foot">${F.note('本页状态全部来自真实分支（Web Serial 可用性、opening、connected、error、RxRow 空、StationBook 空、preview 空）；设计板只画版式重排，不画假加载。')}</div>
  `, { className: 's9-kiss-layouts', rawBody: true, attrs: `aria-labelledby="kiss-layout-h"`, tag: 'section' })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-contract-h">数据契约 / DATA CONTRACT</span>
      <span class="s9-panel-meta s9-label">${contract.availability}</span>
    </div>
    <div class="s9-kiss-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面身份'), '标题 KISS TNC / 副标题 Web Serial 连接 TNC / Direwolf，收发 AX.25 帧', 'tools.kiss-tnc · tools.kiss-tnc-subtitle', F.badge('界面词典', 'accent')],
          [F.mono('串口能力'), 'navigator.serial；不支持时只显示「当前浏览器不支持 Web Serial」', 'crates/app/src/web_serial.rs · 浏览器能力', F.badge('硬件相关')],
          [F.mono('波特率'), '1200 / 9600 / 19200 / 38400 / 57600 / 115200；默认 9600；连接 / 选择端口期间锁定', 'kiss_tnc_page.rs baud_options', F.badge('界面常量', 'accent')],
          [F.mono('连接'), 'requestPort → open({ baudRate })；断开关闭端口；取消选择不报错；读写失败 → disconnect + 连接丢失', 'web_serial.rs · kiss_tnc_page.rs', F.badge('真实串口')],
          [F.mono('收帧'), 'KissDecoder 流式解码；最多 50 帧；每行 KISS 字节数 + 文本 + 完整 hex；UI / RAW 来自 parse_ui_frame', 'core::kiss · 页面内存 VecDeque', F.badge('本地内存')],
          [F.mono('收帧空态'), '还没有收到帧 —— 连接后 TNC 收到的分组会出现在这里。', 'tools.kiss-rx-empty', F.badge('空态')],
          [F.mono('位置计数'), '已解出位置 4 帧 / 压缩位置 1 帧 / Mic-E 1 帧 / 格式不合 1 帧（样本）', 'core::aprs_position::classify + Tally', F.badge('示意样本')],
          [F.mono('台站簿'), '未压缩 ! = / @ 才解；压缩与 Mic-E 只计数；同呼号不同 SSID 分站；每站只留最近位置', 'core::aprs_position::StationBook', F.badge('本地内存')],
          [F.mono('地图'), '720×360 等距圆柱；可拖动 / 缩放 / 复位；点来自 StationBook；样本 4 站', 'crates/app/src/pages/map · 示意样本', F.badge('示意样本')],
          [F.mono('发送字段'), '源呼号 / 目的呼号 / 信息；默认 APRS + 空源 + 空信息；源与目的可带 -SSID（≤ 15）', 'tools.kiss-src · dest · info', F.badge('界面词典', 'accent')],
          [F.mono('帧预览'), 'ax25_ui_frame + encode_frame(0, …)；AX.25 22 B / KISS 25 B（>hello）；离线可用', 'core::kiss · 同一份字节用于发送', F.badge('本地计算', 'accent')],
          [F.mono('发送'), '仅在已连接且预览有效时可用；写失败断开并提示连接丢失；未连接只可预览', 'kiss_tnc_page.rs send / writer', F.badge('真实串口')],
          [F.mono('校验提示'), '呼号非法 / 信息域超过 2032 字节：预览为空、发送禁用、原因就地显示', 'tools.kiss-invalid-call · tools.kiss-info-too-long', F.badge('界面词典')],
          [F.mono('外壳块'), '自测 0：路由不在 TOPIC_TOPS；相关主题 0：路由不在 RELATED；页脚外壳', 'topic_quiz · related · main_content.rs', F.badge('不出现')],
          [F.mono('多语言'), '标题 / 副标题 / 字段 / 空态 / 错误走 t() / tf()；zh / en / es 三份', 'data/i18n/{zh,en,es}/tools.json', F.badge('译文层')],
          [F.mono('URL / 存储'), '不写 URL、不落盘、不发请求；串口是唯一 I/O；离开页面关闭端口', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('未上页常量'), '无：KISS / AX.25 / 位置分类三组能力全部上页；不新增 TNC 命令、SSID 规划、日志导出', '不属于本页基线 · 本次不扩页', F.badge('不出现')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-kiss-contract', rawBody: true, attrs: `aria-labelledby="kiss-contract-h"`, tag: 'section' })}`;

  const family = `${F.panel('', '', `
    <div class="s9-panel-head">
      <span class="s9-panel-title" id="kiss-family-h">族级参考 / FAMILY REFERENCE · toolCalc</span>
      <span class="s9-panel-meta s9-label">计算与解码族 · 工具工作台</span>
    </div>
    <div class="s9-kiss-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（链路状态）→ 01 链路（四格）→ 02 收信 + 03 发信（7/5）→ 04 台站（计数 + 地图 + 台站簿）→ 页尾 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.selectPop · F.btn · F.tag · F.badge · F.table · F.note'],
          ['差异清单', '本页 = 真实 Web Serial + 流式收帧 + 地图台站簿 + AX.25 / KISS 预览；不是静态速查，也没有自测 / 相关主题。'],
          ['相邻页面', '/packet AX.25 / KISS 概念；/aprs 位置报文与频率；/tools 软 TNC（WAV 调制 / 解调）；/vna-reader 串口读数。本页只做 KISS 串口收发与位置汇总。'],
          ['覆盖路由', '/kiss-tnc · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-kiss-family', rawBody: true, attrs: `aria-labelledby="kiss-family-h"`, tag: 'section' })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-kiss-page">
    ${head}
    ${link}
    <div class="s9-kiss-console">
      ${rxPanel}
      ${txPanel}
    </div>
    ${stationPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
