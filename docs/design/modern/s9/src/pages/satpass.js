/* S9 CONSOLE · s9/src/pages/satpass.js · 业余卫星（/satellites）页面级板
   功能基线：crates/app/src/pages/satellites/{satellites_page,pass_predictor,doppler_tracker,
     doppler_rig,linear_tuner,iss_tracker}.rs + crates/app/src/components/rotor_control.rs
   + crates/core/src/satellites.rs::{SATELLITES, SATELLITE_TIPS, TRACKING_SOFTWARE}
   + crates/core/src/sat_doppler.rs::PRESETS + crates/core/src/sat_transponder.rs::{TRANSPONDERS, Transponder}
   + crates/core/src/sat_watch.rs::{SatWatch, LEAD_CHOICES} + crates/core/src/provenance.rs（satellites）
   + 路由外壳：DataStatusNotice（live / snapshot / partial / unavailable）与 ProvenanceNote；
     /satellites 不在 topic_quiz::TOPIC_TOPS、不在 related::RELATED，页尾没有自测与相关主题。
   版面：页头（天际盘 + 3 路 API）→ 01 站址与过境台（表单 / 提醒 / 过境表 / 收藏侧栏）
        → 02 多普勒台（目标 / 固定或线性频率块 / 共用观测量 / 电台 + 旋转器）
        → ISS 实时条 → 卫星架（FM 5 + 线性 4）→ 操作要点 / 软件 → 页尾
        → 状态 / 版式 / 契约 / 改版 / 族级。

   9 颗卫星的 6 个字段、5 条要点、4 款软件、4 个预置与 7 个转发器都是源码逐字快照。
   过境表、多普勒读数、ISS 读数与电台 / 旋转器计数是**示意样本**，每块都有可见标注；
   分组、频段徽标、过境盘、多普勒曲线与倒计时只是呈现派生。页面能力一条不多：
   没有地图、没有录制、没有第二个题库、没有新增 API、没有新的本地存储键。
   真实口径与差异见 docs/design/modern/s9-satellites-page-redesign.md。 */

/* crates/core/src/satellites.rs::SATELLITES（9 条 × 6 字段，逐字照录）。
   group 只决定卫星架的两段排列：kind 含「线性」归 linear，其余归 fm。 */
S9.SAT_SATS = [
  {
    name: '国际空间站', callsign: 'RS0ISS / NA1SS', kind: 'FM 中继 / APRS / SSTV',
    uplink: '145.990 MHz（67Hz 亚音）',
    downlink: '437.800 MHz（FM 中继下行）；SSTV 活动下行 145.800 MHz',
    note: '最常见也最容易收到；SSTV 图像活动使用 145.800 MHz FM，与 437.800 MHz 中继下行不同。',
  },
  {
    name: 'SO-50', callsign: 'SaudiSat-1C', kind: 'FM 中继',
    uplink: '145.850 MHz（先发 74.4Hz 激活，再 67Hz）',
    downlink: '436.795 MHz',
    note: '入门首选 FM 中继卫星，需要掌握亚音设置。',
  },
  {
    name: 'AO-91', callsign: 'RadFxSat (Fox-1B)', kind: 'FM 中继',
    uplink: '435.250 MHz（67Hz 亚音）',
    downlink: '145.960 MHz',
    note: '上行在 UHF、下行在 VHF，适合手持八木天线操作。',
  },
  {
    name: 'AO-92', callsign: 'Fox-1D', kind: 'FM 中继',
    uplink: '435.350 MHz（67Hz 亚音）',
    downlink: '145.880 MHz',
    note: '与 AO-91 同属 Fox 系列，操作方式相近。',
  },
  {
    name: 'AO-123', callsign: 'ASRTU-1', kind: 'FM 中继',
    uplink: '145.850 MHz（67Hz 亚音）',
    downlink: '435.400 MHz',
    note: '俄中两国高校学生研制的 12U 立方星，带 V/U FM 转发器；当前是否开机请看 AMSAT 状态页的近期报告。',
  },
  {
    name: 'AO-7', callsign: 'AO-7', kind: '线性转发器',
    uplink: '432.125–432.175 MHz（模式 B）',
    downlink: '145.975–145.925 MHz',
    note: '1974 年发射的老卫星，至今仍可间歇工作，适合 SSB/CW。',
  },
  {
    name: 'FO-29', callsign: 'JAS-2', kind: '线性转发器',
    uplink: '145.900–146.000 MHz',
    downlink: '435.800–435.900 MHz',
    note: '日本线性转发器卫星，适合做 SSB/CW 双向通联。',
  },
  {
    name: '希望二号系列', callsign: 'XW-2A–2F', kind: '线性转发器',
    uplink: 'VHF / UHF（依卫星）',
    downlink: 'VHF / UHF（依卫星）',
    note: '中国业余卫星系列，多颗在轨，转发器为线性（SSB/CW）。',
  },
  {
    name: 'AO-73', callsign: 'FUNcube-1', kind: '线性转发器 + 遥测',
    uplink: '435.150–435.130 MHz',
    downlink: '145.970–145.950 MHz',
    note: '英国 FUNcube 教育卫星，带遥测下行。',
  },
];

/* 呈现分组：kind 含「线性」→ linear，其余 → fm。分组只影响排列，不新增字段。 */
S9.SAT_GROUPS = [
  { id: 'fm', label: 'FM 中继', en: 'FM REPEATER', hint: '固定频点 + 上行亚音；本页 4 个多普勒预置都在这一段', tone: 'accent' },
  { id: 'linear', label: '线性转发器', en: 'LINEAR TRANSPONDER', hint: 'SSB/CW；通带内上下行联动，反相时调谐方向相反', tone: 'blue' },
];

/* 频段徽标只从频率文字里取值：145 / 146 → V，432–437 → U。原文没有频率时保持 —。 */
S9.satBands = (text) => {
  const set = new Set();
  const src = String(text);
  const re = /(\d{2,3})\.(\d+)/g;
  let m = re.exec(src);
  while (m) {
    const n = Number(`${m[1]}.${m[2]}`);
    if (n >= 144 && n <= 148) set.add('V');
    if (n >= 420 && n <= 450) set.add('U');
    m = re.exec(src);
  }
  if (/VHF/.test(src)) set.add('V');
  if (/UHF/.test(src)) set.add('U');
  return set.size ? [...set].join(' + ') : '—';
};

/* crates/core/src/satellites.rs::SATELLITE_TIPS（5 条，逐字照录）。
   domain / key 取自条文原文，只用于扫读。 */
S9.SAT_TIPS = [
  { domain: '时机', tone: 'gold', key: '~10 min', text: '低轨卫星每次过境约 10 分钟，需提前查过境时间并提前守听。' },
  { domain: '多普勒', tone: 'accent', key: '微调', text: '多普勒效应会使频率漂移，通联中需微调收发频率。' },
  { domain: '模式', tone: 'blue', key: 'FM · SSB/CW', text: 'FM 中继卫星用 FM 并注意上行亚音；线性转发器用 SSB/CW。' },
  { domain: '设备', tone: 'green', key: '八木', text: '使用能同时收发的电台和指向性天线（如手持八木）。' },
  { domain: '纪律', tone: 'gold', key: '呼号 · RST · 网格', text: '通联务必简短，只报呼号、信号报告和网格坐标即可。' },
];

/* crates/core/src/satellites.rs::TRACKING_SOFTWARE（4 条，名称 / 说明逐字照录）。
   kind 只摘原文里的平台词：跨平台 / Windows → 桌面，在线，App → 手机。 */
S9.SAT_SOFTWARE = [
  { name: 'Gpredict', kind: '桌面', desc: '开源跨平台，实时追踪、过境预报与多普勒显示。' },
  { name: 'Orbitron', kind: '桌面', desc: 'Windows 经典卫星追踪软件，配合 SDR 接收。' },
  { name: 'Heavens-Above', kind: '在线', desc: '在线过境预报，适合快速查询。' },
  { name: 'HamSatDroid / ISS Detector', kind: '手机', desc: '手机 App，随时查看过境提醒。' },
];

/* crates/core/src/sat_doppler.rs::PRESETS（4 条：名称 / NORAD / 上行 / 下行）。
   预置只收 Celestrak 业余卫星组里能取到 TLE 的 FM 星；AO-92 不在该组。 */
S9.SAT_PRESETS = [
  { name: 'ISS', norad: 25544, up: 145.99, down: 437.8 },
  { name: 'SO-50', norad: 27607, up: 145.85, down: 436.795 },
  { name: 'AO-91', norad: 43017, up: 435.25, down: 145.96 },
  { name: 'AO-123', norad: 61781, up: 145.85, down: 435.4 },
];

/* crates/core/src/sat_transponder.rs::TRANSPONDERS（7 条）——板上只列名称；
   通带与正反相在选中项与契约面板里出现，避免把 7 组端点铺满版面。 */
S9.SAT_TRANSPONDERS = ['AO-7 · A', 'AO-7 · B', 'FO-29', 'RS-44', 'AO-73', 'JO-97', 'TO-108'];

/* 过境表示意样本：名称 / NORAD / AOS–LOS / 最大仰角 / 入向方位 / 时长 / 收藏。
   产品为 /api/passes 返回的未来 24 小时过境；这里冻结一次「已查询」快照。 */
S9.SAT_PASSES = [
  { name: 'ISS', norad: 25544, aos: '09-14 08:42', los: '09-14 08:49', elev: 38, az: 212, compass: 'SW', dur: 7, fav: true },
  { name: 'SO-50', norad: 27607, aos: '09-14 09:17', los: '09-14 09:28', elev: 64, az: 148, compass: 'SE', dur: 11, fav: true },
  { name: 'AO-91', norad: 43017, aos: '09-14 10:03', los: '09-14 10:09', elev: 27, az: 318, compass: 'NW', dur: 6, fav: false },
  { name: 'AO-123', norad: 61781, aos: '09-14 10:41', los: '09-14 10:50', elev: 51, az: 96, compass: 'E', dur: 9, fav: false },
  { name: 'FO-29', norad: 24278, aos: '09-14 11:26', los: '09-14 11:31', elev: 18, az: 274, compass: 'W', dur: 5, fav: false },
];

/* 页头天际盘：方位 0 / 90 / 180 / 270 / 360 与 30° / 60° 仰角圈。
   只表达 AOS → TCA → LOS 的先后，不编码真实时间、仰角或轨迹。 */
S9.satSkyPlot = () => `<svg class="s9-sat-sky" viewBox="0 0 280 154" fill="none" aria-hidden="true">
  <path d="M14 122h252" stroke="currentColor" stroke-opacity=".45"></path>
  <path d="M28 122a112 96 0 0 1 224 0" stroke="currentColor" stroke-opacity=".35"></path>
  <path d="M58 122a82 62 0 0 1 164 0" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 4"></path>
  <path d="M88 122a52 34 0 0 1 104 0" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 4"></path>
  <path d="M28 122h-7M72 96l-5-4M140 26v-6M208 96l5-4M252 122h7" stroke="currentColor" stroke-opacity=".4"></path>
  <text x="14" y="137" fill="currentColor" fill-opacity=".55" font-size="8" letter-spacing=".06em">0°</text>
  <text x="72" y="112" fill="currentColor" fill-opacity=".42" font-size="8">045</text>
  <text x="136" y="18" fill="currentColor" fill-opacity=".42" font-size="8">090</text>
  <text x="204" y="112" fill="currentColor" fill-opacity=".42" font-size="8">135</text>
  <text x="246" y="137" fill="currentColor" fill-opacity=".55" font-size="8">180</text>
  <text x="60" y="64" fill="currentColor" fill-opacity=".32" font-size="7.5">30°</text>
  <text x="130" y="44" fill="currentColor" fill-opacity=".32" font-size="7.5">60°</text>
  <path d="M60 122C96 40 184 40 220 122" stroke="var(--blue)" stroke-opacity=".7" stroke-dasharray="3 4"></path>
  <rect x="134" y="46" width="12" height="12" rx="1" stroke="var(--accent)" stroke-width="1.4"></rect>
  <path d="M134 52h-6M146 52h6M138 46v-4M142 46v-4" stroke="var(--accent)" stroke-opacity=".8"></path>
  <path d="M22 122v-15M15 112l7-5 7 5M17 122h10" stroke="currentColor" stroke-opacity=".75"></path>
  <text x="60" y="134" text-anchor="middle" fill="currentColor" fill-opacity=".6" font-size="8" letter-spacing=".05em">AOS</text>
  <text x="140" y="40" text-anchor="middle" fill="currentColor" fill-opacity=".72" font-size="8" letter-spacing=".05em">TCA</text>
  <text x="220" y="134" text-anchor="middle" fill="currentColor" fill-opacity=".6" font-size="8" letter-spacing=".05em">LOS</text>
  <path d="M28 141h224M28 141v4M252 141v4" stroke="currentColor" stroke-opacity=".4"></path>
  <text x="140" y="152" text-anchor="middle" fill="currentColor" fill-opacity=".72" font-size="8" letter-spacing=".08em">SKY PLOT · ~10 MIN · 示意</text>
</svg>`;

/* 多普勒曲线：一条过零的 S 曲线 + 当前位置游标。只画方向，不标真实 Hz。 */
S9.satDopplerCurve = () => `<svg class="s9-sat-curve" viewBox="0 0 320 58" fill="none" aria-hidden="true">
  <path d="M4 30h312" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="2 4"></path>
  <path d="M12 48c34-26 54-26 76 0s46 26 76 0 46-26 76 0 44 26 68 0" stroke="var(--accent)" stroke-opacity=".85"></path>
  <circle cx="196" cy="38" r="3" fill="var(--accent)"></circle>
  <path d="M196 38v10" stroke="var(--accent)" stroke-opacity=".45" stroke-dasharray="2 3"></path>
  <text x="12" y="56" fill="currentColor" fill-opacity=".5" font-size="8">AOS</text>
  <text x="154" y="14" text-anchor="middle" fill="currentColor" fill-opacity=".5" font-size="8">TCA</text>
  <text x="308" y="56" text-anchor="end" fill="currentColor" fill-opacity=".5" font-size="8">LOS</text>
  <text x="210" y="52" fill="currentColor" fill-opacity=".55" font-size="8">NOW</text>
</svg>`;

S9.B.satpass = () => {
  const sats = S9.SAT_SATS;
  const groups = S9.SAT_GROUPS;
  const presets = S9.SAT_PRESETS;
  const passes = S9.SAT_PASSES;
  const favs = passes.filter((p) => p.fav);
  const contract = S9.routeDataContract('/satellites', 'toolMap');
  const count = `${sats.length} 颗卫星 · ${presets.length} 个预置 · ${S9.SAT_TRANSPONDERS.length} 个转发器 · 3 路实时`;
  const no = (n) => String(n).padStart(2, '0');
  const boardOf = (path) => {
    const hit = S9.pages.find((p) => p.route === path);
    return hit ? ` data-board="${hit.id}"` : '';
  };
  const pageLink = (path, text) => `<a href="#${path}" data-act="go"${boardOf(path)}>${text}</a>`;

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-sat-head" ${S9.attrI(1)}>
    <div class="s9-sat-head-main">
      <span class="s9-sat-kicker s9-mono">TOOLS / SATELLITES · GROUND STATION</span>
      <div class="s9-sat-title-row">
        <h2 class="s9-h s9-sat-title">业余卫星</h2>
        <span class="s9-sat-title-en s9-mono">GROUND STATION</span>
        <span class="s9-sat-count s9-mono">${count}</span>
      </div>
      <p class="s9-sat-sub">FM 中继与线性转发器 · 上行 / 下行频率 · 过境预报</p>
      <p class="s9-sat-scope">一条链：<b>查过境 → 选卫星 → 修多普勒 → 写电台 / 转天线</b>。站址、收藏与提醒留在本机；过境、轨迹与 ISS 位置按需取，取不到时静态频率表与本地计算照常可用。通联实务归 ${pageLink('/sat-operation', '卫星通联操作')}，气象卫星接收归 ${pageLink('/weather-sat', '气象卫星')}，SDR 设备与软件归 ${pageLink('/sdr', 'SDR')}；本页不复制它们的表，也不发这三路之外的请求。</p>
      <div class="s9-sat-chain" aria-hidden="true">
        <span data-on="1"><b class="s9-mono">01</b> 站址</span><i>→</i>
        <span><b class="s9-mono">02</b> 过境</span><i>→</i>
        <span><b class="s9-mono">03</b> 多普勒</span><i>→</i>
        <span><b class="s9-mono">04</b> 电台 / 天线</span>
      </div>
    </div>
    <div class="s9-sat-head-side">
      <div class="s9-sat-tags">${F.tag('LIVE · 按需')}${F.tag('SIG · MAP', { tone: 'blue' })}${F.tag('3 路 API', { tone: 'gold' })}</div>
      <div class="s9-sat-dial">
        <div class="s9-sat-dial-head"><span>过境盘 / PASS DIAL</span><span class="s9-mono">示意 · 非预报</span></div>
        <div class="s9-sat-screen">${S9.satSkyPlot()}</div>
      </div>
      <div class="s9-sat-src" aria-label="实时数据来源">
        <span class="s9-sat-src-item">${F.led('rx', '/api/passes')}<b class="s9-mono">SGP4 · 24 h</b></span>
        <span class="s9-sat-src-item">${F.led('rx', '/api/sat-track')}<b class="s9-mono">逐秒轨迹</b></span>
        <span class="s9-sat-src-item">${F.led('rx', '/api/iss')}<b class="s9-mono">60 s</b></span>
      </div>
      <p class="s9-sat-head-note">盘面只表达 AOS → TCA → LOS 的先后；不预测真实时间、仰角或轨迹。三路都可降级，降级时本页的静态表仍可读。</p>
    </div>
  </div>`;

  /* ---------- 01 站址与过境台 ---------- */
  const numField = (id, label, value) => F.field({
    id,
    label,
    control: F.input({
      id,
      value,
      className: 's9-input s9-sat-num s9-mono',
      inputMode: 'decimal',
      ariaLabel: label,
    }),
  });
  const station = `${F.panel('', '', `
    <div class="s9-sat-station-body">
      <div class="s9-sat-station-form">
        <h3 class="s9-sat-h" id="sat-station-h">站址 / SITE</h3>
        <div class="s9-sat-fields s9-sat-fields--3">
          ${numField('sat-lat', '纬度（°）', '39.9')}
          ${numField('sat-lon', '经度（°）', '116.4')}
          ${numField('sat-el', '最小仰角（°）', '10')}
        </div>
        <div class="s9-sat-actions">
          ${F.btn('查询过境', { variant: 'accent' })}
          ${F.btn('用本台网格 OM89', { variant: 'ghost' })}
          <span class="s9-sat-inline-note">数据来自 Celestrak / SGP4，展示未来 24 小时过境（本地时间）。</span>
        </div>
        <p class="s9-sat-help">经纬度与最小仰角存在本机；「用本台网格」取自通联日志的活动台站档案，没有网格时不出现。</p>
      </div>
      <div class="s9-sat-alert">
        <div class="s9-sat-alert-head"><span class="s9-mono">提醒 / ALERTS</span><span class="s9-sat-alert-perm">通知权限：已允许</span></div>
        <div class="s9-sat-alert-list">
          ${F.choice('收藏卫星过境前通知我', { state: 'on' })}
          ${F.choice('NOAA 气象卫星过境前提醒我录制 APT', { state: 'off' })}
        </div>
        <div class="s9-sat-alert-lead">
          <span class="s9-label">提前</span>
          ${F.select({
            id: 'sat-lead',
            label: '提前',
            value: '15 分钟',
            options: ['5 分钟', '10 分钟', '15 分钟', '30 分钟'],
          })}
        </div>
        <p class="s9-sat-help">点击下表 ☆ 收藏。提醒只在本应用打开期间生效（任意页面、后台标签页也算），关闭浏览器后不会提醒。</p>
      </div>
    </div>

    <div class="s9-sat-pass-body">
      <div class="s9-sat-pass-main">
        <div class="s9-sat-pass-tools">
          <span class="s9-sat-pass-title">过境列表 / PASSES <span class="s9-mono">${passes.length} 次</span></span>
          ${F.choice(`只看收藏（共 ${passes.length} 次过境）`, { state: 'off', act: 'sat-filter' })}
          <span class="s9-sat-sample s9-mono">示意样本 · 非业务读数</span>
        </div>
        <ham-scroll-region class="s9-sat-pass-scroll" data-scroll-label="过境列表">
        <div class="s9-sat-passes" role="table" aria-label="过境列表（示意样本，非业务读数）">
          <div class="s9-sat-pass-head" role="row">
            <span role="columnheader" aria-label="收藏"></span>
            <span role="columnheader">卫星</span>
            <span role="columnheader">AOS</span>
            <span role="columnheader">最大仰角</span>
            <span role="columnheader">入向方位</span>
            <span role="columnheader">时长</span>
          </div>
          ${passes.map((p) => `<div class="s9-sat-pass-row" role="row" data-fav="${p.fav ? '1' : '0'}">
            <span class="s9-sat-pass-star" role="cell">
              <button type="button" class="s9-sat-star" data-act="sat-fav" data-on="${p.fav ? '1' : '0'}" aria-pressed="${p.fav}" aria-label="${p.fav ? '取消收藏' : '收藏'} ${escText(p.name)}">${p.fav ? '★' : '☆'}</button>
            </span>
            <span class="s9-sat-pass-name" role="cell">${escText(p.name)}<span class="s9-sat-pass-k s9-mono">SAT</span></span>
            <span class="s9-sat-pass-time s9-mono" role="cell"><span class="s9-sat-pass-k">AOS</span>${p.aos}</span>
            <span class="s9-sat-pass-num s9-sat-pass-elev s9-mono" role="cell"><span class="s9-sat-pass-k">最大仰角</span>${p.elev}°</span>
            <span class="s9-sat-pass-num s9-sat-pass-az s9-mono" role="cell"><span class="s9-sat-pass-k">入向方位</span>${p.az}° ${p.compass}</span>
            <span class="s9-sat-pass-num s9-sat-pass-dur s9-mono" role="cell"><span class="s9-sat-pass-k">时长</span>${p.dur} 分钟</span>
          </div>`).join('')}
        </div>
        </ham-scroll-region>
        <p class="s9-sat-pass-foot">过境来自 /api/passes（Celestrak TLE + SGP4），按最小仰角过滤；表内时间 / 仰角 / 方位 / 时长是评审用样本。查询前不展示旧结果；加载中与失败各有固定文案。</p>
      </div>

      <aside class="s9-sat-next" aria-label="收藏与下一次过境">
        <div class="s9-sat-next-head"><span class="s9-mono">已收藏 / SAVED</span><span class="s9-mono">${favs.length} 颗</span></div>
        <div class="s9-sat-next-names">${favs.map((p) => `<span>${escText(p.name)}</span>`).join('')}</div>
        <div class="s9-sat-next-list">
          ${favs.map((p) => `<div class="s9-sat-next-row">
            <span class="s9-sat-next-name">${escText(p.name)}</span>
            <span class="s9-sat-next-time s9-mono">${p.aos}</span>
            <span class="s9-sat-next-meta">最高 ${p.elev}° · ${p.compass} 方入境 · ${p.dur} 分钟</span>
          </div>`).join('')}
        </div>
        <p class="s9-sat-next-note">查询后在这里显示收藏卫星的下一次过境（最多 3 条）；没有收藏时显示固定提示。收藏只存 NORAD 与名称。</p>
        <div class="s9-sat-next-rule" aria-hidden="true"><i></i><span>提前量窗口</span><i></i></div>
        <p class="s9-sat-next-note">${F.led('tx', 'TX')} 提醒是浏览器通知；页面不弹站内 toast，也不写第二个存储键。</p>
      </aside>
    </div>
    <div class="s9-sat-panel-foot">${F.note('站址、提醒与收藏是真实的本地设置（sat-watch）；过境查询是页面唯一的取数动作。设计板冻结在「已查询 · 5 条样本」态；未查询 / 计算中 / 失败 / 仅收藏为空见状态矩阵。')}</div>
  `, { className: 's9-sat-station', attrs: `aria-labelledby="sat-station-h" ${S9.attrI(2)}`, flush: true, tag: 'section', head: F.panelHead('01 站址与过境台 / STATION & PASSES', 'SGP4 · 未来 24 h · 本地时间') })}`;

  /* ---------- 02 多普勒台 ---------- */
  const modeButton = (mode, label, on) => `<button type="button" class="s9-sat-seg" data-act="sat-mode" data-mode="${mode}" data-on="${on ? '1' : '0'}" aria-pressed="${on}">${label}</button>`;
  const lookCell = (label, value, unit, id = '') => `<div class="s9-sat-look-cell">
    <span class="s9-sat-k">${label}</span><b class="s9-sat-look-v s9-mono"${id ? ` id="${id}"` : ''}>${value}</b><span class="s9-sat-look-u s9-mono">${unit}</span>
  </div>`;

  const fixedFreq = `<div class="s9-sat-freq" data-sat-panel="fixed">
    <div class="s9-sat-freq-row">
      <span class="s9-sat-k">接收 / RX · 下行</span>
      <b class="s9-sat-big s9-mono">437.798 120</b><span class="s9-sat-unit s9-mono">MHz</span>
      <span class="s9-sat-shift s9-mono" data-tone="down">−1 880 Hz</span>
    </div>
    <div class="s9-sat-freq-row">
      <span class="s9-sat-k">发射 / TX · 上行</span>
      <b class="s9-sat-big s9-mono">145.989 373</b><span class="s9-sat-unit s9-mono">MHz</span>
      <span class="s9-sat-shift s9-mono" data-tone="down">−627 Hz</span>
    </div>
    <div class="s9-sat-freq-note">固定频点：只修正填写的这组上下行；写电台只写 RX，TX 是单独的开关。</div>
  </div>`;

  const linearFreq = `<div class="s9-sat-freq" data-sat-panel="linear" hidden>
    <div class="s9-sat-linear-head">
      <span class="s9-sat-k">线性转发器 / LINEAR</span>
      <span class="s9-sat-linear-name s9-mono">FO-29 · INVERTING</span>
    </div>
    <div class="s9-sat-passband">
      <span class="s9-sat-passband-k s9-mono">UPLINK 145.900 – 146.000</span>
      <span class="s9-sat-pb"><i class="s9-sat-pb-fill"></i><i class="s9-sat-pb-mark" style="left:50%"></i><i class="s9-sat-pb-mark s9-sat-pb-mark--down" style="left:50%"></i></span>
      <span class="s9-sat-passband-k s9-mono">DOWNLINK 435.800 – 435.900</span>
    </div>
    <div class="s9-sat-freq-row">
      <span class="s9-sat-k">下行调谐点 · 卫星坐标系</span>
      <b class="s9-sat-big s9-mono">435.850 000</b><span class="s9-sat-unit s9-mono">MHz</span>
    </div>
    <div class="s9-sat-mapped">↔ 上行 <b class="s9-mono">145.950 000 MHz</b>（反相：调谐点向高，上行向低）</div>
    <div class="s9-sat-freq-row">
      <span class="s9-sat-k">接收 / RX（含多普勒）</span>
      <b class="s9-sat-big s9-mono">435.848 200</b><span class="s9-sat-unit s9-mono">MHz</span>
      <span class="s9-sat-shift s9-mono" data-tone="down">−1 800 Hz</span>
    </div>
    <div class="s9-sat-freq-row">
      <span class="s9-sat-k">发射 / TX（含多普勒）</span>
      <b class="s9-sat-big s9-mono">145.949 398</b><span class="s9-sat-unit s9-mono">MHz</span>
      <span class="s9-sat-shift s9-mono" data-tone="down">−602 Hz</span>
    </div>
    <div class="s9-sat-steps">
      ${['−1 kHz', '−100 Hz', '+100 Hz', '+1 kHz'].map((x) => F.btn(x, { variant: 'ghost', small: true })).join('')}
      ${F.btn('回到通带中心', { variant: 'ghost', small: true })}
    </div>
    <div class="s9-sat-freq-note">线性模式：调谐在本页做，上下行联动；转电台旋钮会触发「手动改频即停」。下方 RX / TX 已含多普勒修正。</div>
  </div>`;

  const dop = `${F.panel('', '', `
    <div class="s9-sat-dop-body">
      <div class="s9-sat-dop-main">
        <h3 class="s9-sat-h" id="sat-dop-h">目标 / TARGET</h3>
        <div class="s9-sat-fields s9-sat-fields--4">
          ${F.field({ id: 'sat-preset', label: '卫星', control: F.select({ id: 'sat-preset', label: '卫星', value: 'ISS · 25544', options: ['ISS · 25544', 'SO-50 · 27607', 'AO-91 · 43017', 'AO-123 · 61781', '自定义（直接改下面的数）'] }) })}
          ${numField('sat-norad', 'NORAD 编号', '25544')}
          ${numField('sat-down', '下行频率（MHz）', '437.800000')}
          ${numField('sat-up', '上行频率（MHz）', '145.990000')}
        </div>
        <div class="s9-sat-mode-row">
          <div class="s9-sat-seg-group" role="group" aria-label="调谐方式">
            ${modeButton('fixed', '固定频点（FM 卫星等）', true)}
            ${modeButton('linear', '线性转发器（上下行联动）', false)}
          </div>
          ${F.btn('加载下一次过境', { variant: 'ghost' })}
          <span class="s9-sat-inline-note">位置沿用上方站址：39.9°, 116.4°</span>
        </div>

        <div class="s9-sat-ready">
          <div class="s9-sat-ready-head"><span class="s9-mono" id="sat-ready-state">过境中 / IN PASS</span><span class="s9-mono" id="sat-ready-meta">ISS · 本地 08:42 至 08:49（最大仰角 38°）</span></div>
          ${fixedFreq}
          ${linearFreq}
        </div>

        <div class="s9-sat-look">
          ${lookCell('方位 / AZ', '212', '°', 'sat-look-az')}
          ${lookCell('仰角 / EL', '38', '°', 'sat-look-el')}
          ${lookCell('距离 / RANGE', '1 204', 'km', 'sat-look-range')}
          ${lookCell('径向速度 / Ṙ', '5.812', 'km/s', 'sat-look-rate')}
        </div>
        <div class="s9-sat-curve-wrap">
          <div class="s9-sat-curve-head"><span class="s9-mono">多普勒偏移 / SHIFT</span><span class="s9-sat-sample s9-mono">示意 · 非业务读数</span></div>
          ${S9.satDopplerCurve()}
          <p class="s9-sat-help">逐秒插值在本机完成，轨迹加载后过境途中断网也能继续；时钟差 1 秒，过顶时最坏约 175 Hz（437.8 MHz）。</p>
        </div>
      </div>

      <aside class="s9-sat-hw" aria-label="硬件联动">
        <div class="s9-sat-hw-panel" data-kind="rig">
          <div class="s9-sat-hw-head">
            <span class="s9-sat-hw-title">电台 / CAT</span>
            <span class="s9-sat-hw-state">${F.led('rx', '已连接')}</span>
          </div>
          <div class="s9-sat-hw-grid">
            ${F.field({ id: 'sat-proto', label: 'CAT 协议', control: F.select({ id: 'sat-proto', label: 'CAT 协议', value: 'Kenwood / Elecraft / 新款 Yaesu', options: ['Kenwood / Elecraft / 新款 Yaesu', 'Icom CI-V'] }) })}
            ${F.field({ id: 'sat-baud', label: '波特率', control: F.select({ id: 'sat-baud', label: '波特率', value: '9600 bps', options: ['4800 bps', '9600 bps', '19200 bps', '38400 bps'] }) })}
          </div>
          <div class="s9-sat-hw-actions">
            ${F.btn('断开', { variant: 'ghost', small: true })}
            <span class="s9-sat-inline-note">连接后只读；CI-V 地址仅在 Icom 协议时出现。</span>
          </div>
          <div class="s9-sat-hw-checks">
            ${F.choice('自动调谐：把下行修正频率写入电台', { state: 'on' })}
            <div class="s9-sat-hw-tx">
              ${F.choice('同时把上行（发射）频率写进 VFO B', { state: 'off' })}
              <p class="s9-sat-warn">只写 VFO B 的频率：不开分频、不切 VFO、没有任何发射命令。是否真的发射取决于你在电台上的分频设置。</p>
            </div>
          </div>
          <div class="s9-sat-hw-read">
            <div><span>电台当前</span><b class="s9-mono" id="sat-rig-current">437.798 120 MHz</b></div>
            <div><span>已写入</span><b class="s9-mono" id="sat-rig-last">128 次 · 最近 437.798 120 MHz</b></div>
            <div data-tone="muted"><span>上行</span><b class="s9-mono">未写入 · 默认关闭</b></div>
          </div>
          <p class="s9-sat-hw-note">手动改频、断开、换卫星或重连都会立刻关掉自动调谐；上行随下行一起停。</p>
        </div>

        <div class="s9-sat-hw-panel" data-kind="rotor">
          <div class="s9-sat-hw-head">
            <span class="s9-sat-hw-title">旋转器 / GS-232</span>
            <span class="s9-sat-hw-state">${F.led('tx', '跟踪中')}</span>
          </div>
          <div class="s9-sat-hw-az">
            <div><span class="s9-sat-k">方位 AZ</span><b class="s9-sat-az-v s9-mono" id="sat-rotor-az">212°</b></div>
            <div><span class="s9-sat-k">仰角 EL</span><b class="s9-sat-az-v s9-mono" id="sat-rotor-el">38°</b></div>
          </div>
          <div class="s9-sat-hw-target">
            ${F.field({ id: 'sat-target', label: '目标方位（度）', control: F.input({ id: 'sat-target', value: '220', className: 's9-input s9-mono', inputMode: 'numeric', ariaLabel: '目标方位（度）' }) })}
            ${F.btn('转向', { variant: 'accent', small: true })}
            ${F.btn('停止', { variant: 'ghost', small: true })}
          </div>
          <div class="s9-sat-hw-checks">
            ${F.choice('自动跟踪：对准多普勒面板里的卫星', { state: 'on' })}
            <p class="s9-sat-warn">会驱动真实的机械运动。只在卫星高于地平线时转；手动转向、按停止、断开，或连续约 8 秒没在靠近目标，都会立刻关掉。</p>
          </div>
          <div class="s9-sat-hw-read">
            <div><span>已写入</span><b class="s9-mono" id="sat-rotor-last">42 次 · 最近 方位 212° · 仰角 38°</b></div>
            <div><span>当前目标</span><b class="s9-mono" id="sat-rotor-target">AZ 212° / EL 38°（来自多普勒）</b></div>
          </div>
          <p class="s9-sat-hw-note">本站不知道旋转器是 360° 还是 450°，也不处理线缆缠绕与行程限位；过顶时请盯着它。首次使用先手动转一次核对方向。</p>
        </div>
      </aside>
    </div>
    <div class="s9-sat-panel-foot">${F.note('固定 / 线性两种频点块可切换（板上唯一交互）；其余读数为样本。安全口径不变：连接只读、写 RX 需手动勾选、写 TX 与转天线各自独立且默认关闭，任何手动操作都会停。')}</div>
  `, { className: 's9-sat-doppler', attrs: `aria-labelledby="sat-dop-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead('02 多普勒台 / DOPPLER BAY', '卫星坐标系 → 地面修正 → 电台 / 旋转器') })}`;

  /* ---------- ISS 实时条 ---------- */
  const iss = `<section class="s9-sat-iss" aria-labelledby="sat-iss-h" ${S9.attrI(4)}>
    <div class="s9-sat-iss-id">
      <span class="s9-sat-iss-kicker s9-mono">LIVE · 60 s</span>
      <h3 class="s9-sat-iss-title" id="sat-iss-h">ISS 国际空间站</h3>
      <span class="s9-sat-iss-src">wheretheiss.at</span>
    </div>
    <div class="s9-sat-iss-cells">
      <div><span>纬度</span><b class="s9-mono">41.28°</b></div>
      <div><span>经度</span><b class="s9-mono">−87.45°</b></div>
      <div><span>高度</span><b class="s9-mono">420 km</b></div>
      <div><span>速度</span><b class="s9-mono">7.7 km/s</b></div>
    </div>
    <div class="s9-sat-iss-state"><span>当前状态</span><b>日照中</b><span class="s9-sat-sample s9-mono">示意样本</span></div>
    <p class="s9-sat-iss-note">加载 / 失败 / 暂无数据三态各自有固定文案；失败不影响下方频率表与操作要点。</p>
  </section>`;

  /* ---------- 卫星架 ---------- */
  const satRow = (s) => {
    const upBand = S9.satBands(s.uplink);
    const downBand = S9.satBands(s.downlink);
    return `<article class="s9-sat-row" data-group="${s.kind.includes('线性') ? 'linear' : 'fm'}">
      <div class="s9-sat-row-id">
        <h4 class="s9-sat-row-name">${escText(s.name)}</h4>
        <span class="s9-sat-row-call s9-mono">${escText(s.callsign)}</span>
        <span class="s9-sat-row-kind">${escText(s.kind)}</span>
      </div>
      <div class="s9-sat-row-freq">
        <div class="s9-sat-row-line">
          <span class="s9-sat-k">UPLINK · 上行</span>
          <span class="s9-sat-band s9-mono" data-band="${upBand.replace(/\s+/g, '')}">${upBand}</span>
          <span class="s9-sat-row-v">${escText(s.uplink)}</span>
        </div>
        <div class="s9-sat-row-line">
          <span class="s9-sat-k">DOWNLINK · 下行</span>
          <span class="s9-sat-band s9-mono" data-band="${downBand.replace(/\s+/g, '')}">${downBand}</span>
          <span class="s9-sat-row-v">${escText(s.downlink)}</span>
        </div>
      </div>
      <p class="s9-sat-row-note">${escText(s.note)}</p>
    </article>`;
  };
  const groupBlock = (g) => {
    const rows = sats.filter((s) => (s.kind.includes('线性') ? 'linear' : 'fm') === g.id);
    return `<section class="s9-sat-group" data-group="${g.id}" aria-labelledby="sat-group-${g.id}">
      <div class="s9-sat-group-head">
        <span class="s9-sat-group-tag s9-mono">${g.id === 'fm' ? 'FM' : 'LIN'}</span>
        <div class="s9-sat-group-title"><h3 id="sat-group-${g.id}">${g.label}</h3><p>${g.hint}</p></div>
        <span class="s9-sat-group-count s9-mono">${rows.length} 颗</span>
      </div>
      ${rows.map(satRow).join('')}
    </section>`;
  };
  const rack = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sat-rack-h">卫星频率架：FM 中继 5 颗、线性转发器 4 颗</h3>
    <div class="s9-sat-groups">${groups.map(groupBlock).join('')}</div>
    <div class="s9-sat-panel-foot">${F.note('名称 / 呼号 / 类型 / 上行 / 下行 / 说明逐字照录 core；两个分组按类型里的「线性」二字排列，频段徽标只从频率文字里取 V / U。窄屏不再横向拖表，说明整句保持完整。')}</div>
  `, { className: 's9-sat-rack', attrs: `aria-labelledby="sat-rack-h" ${S9.attrI(5)}`, flush: true, tag: 'section', head: F.panelHead('卫星架 / SAT RACK', `${sats.length} 颗 · 5 FM 中继 + 4 线性转发器`) })}`;

  /* ---------- 操作要点 / 软件 ---------- */
  const tipRow = (t, i) => `<article class="s9-sat-tip" data-tone="${t.tone}">
    <span class="s9-sat-tip-no s9-mono" aria-hidden="true">${no(i + 1)}</span>
    <div class="s9-sat-tip-body">
      <div class="s9-sat-tip-top"><span class="s9-sat-tip-domain">${t.domain}</span><span class="s9-sat-tip-key s9-mono">${escText(t.key)}</span></div>
      <p>${escText(t.text)}</p>
    </div>
  </article>`;
  const tips = `${F.panel('', '', `
    <div class="s9-sat-tip-list">${S9.SAT_TIPS.map(tipRow).join('')}</div>
    <div class="s9-sat-panel-foot">${F.note('五条条文逐字照录；域标签与关键词取自条文原文，只用于扫读。要点不是待办，不保存勾选状态。')}</div>
  `, { className: 's9-sat-tips', flush: true, head: F.panelHead('操作要点 / OPERATING TIPS', `${S9.SAT_TIPS.length} 条 · 时机 / 多普勒 / 模式 / 设备 / 纪律`) })}`;

  const softRow = (s) => `<article class="s9-sat-soft">
    <div class="s9-sat-soft-id"><h4>${escText(s.name)}</h4><span class="s9-sat-soft-kind s9-mono">${s.kind}</span></div>
    <p>${escText(s.desc)}</p>
  </article>`;
  const software = `${F.panel('', '', `
    <div class="s9-sat-soft-list">${S9.SAT_SOFTWARE.map(softRow).join('')}</div>
    <div class="s9-sat-panel-foot">${F.note('四款软件的名称与说明逐字照录；平台标签只摘原文里的「跨平台 / Windows / 在线 / App」，原文没写的平台不补。')}</div>
  `, { className: 's9-sat-soft-panel', flush: true, head: F.panelHead('追踪与预报软件 / TRACKING SOFTWARE', `${S9.SAT_SOFTWARE.length} 款 · 桌面 / 在线 / 手机`) })}`;

  const refs = `<div class="s9-sat-refs" ${S9.attrI(6)}>${tips}${software}</div>`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sat-after-h">页尾：自测未登记、相关主题未登记、溯源已挂载</h3>
    <div class="s9-sat-after-body">
      <div class="s9-sat-after-cell">
        <div class="s9-sat-after-head"><span class="s9-sat-after-no s9-mono">01</span><span class="s9-sat-after-flag s9-mono">未登记</span></div>
        <div class="s9-sat-after-figure"><b class="s9-mono">0</b><span class="s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/satellites 不在 topic_quiz::TOPIC_TOPS；路由外壳抽不到分类码，页面底部不出现自测块。</p>
      </div>
      <div class="s9-sat-after-cell">
        <div class="s9-sat-after-head"><span class="s9-sat-after-no s9-mono">02</span><span class="s9-sat-after-flag s9-mono">未登记</span></div>
        <div class="s9-sat-after-figure"><b class="s9-mono">0</b><span class="s9-mono">条</span></div>
        <h4>相关主题</h4>
        <p class="s9-note">/satellites 不在 core::related::RELATED；反向有 /weather-sat、/eme、/sat-operation 指向本页，但本页不追加相关主题块。</p>
      </div>
      <div class="s9-sat-after-cell" data-kind="prov">
        <div class="s9-sat-after-head"><span class="s9-sat-after-no s9-mono">03</span><span class="s9-sat-after-flag s9-mono">已挂载</span></div>
        <div class="s9-sat-after-figure"><b class="s9-mono">2026-10</b><span class="s9-mono">核对</span></div>
        <h4>溯源</h4>
        <p class="s9-note">依据 AMSAT 与各卫星协会公布的最新状态（卫星状态会随在轨情况变化），2026-10 核对。ProvenanceNote 挂在页面内，不属于路由外壳追加块。</p>
      </div>
    </div>
    <div class="s9-sat-panel-foot">${F.note('页尾块由 main_content.rs 追加（自测 / 相关主题），溯源由页面自己挂 ProvenanceNote；本板只标位置与行为，不复制题目，也不画假按钮。')}</div>
  `, { className: 's9-sat-after', attrs: `aria-labelledby="sat-after-h" ${S9.attrI(7)}`, flush: true, tag: 'section', head: F.panelHead('页尾 / AFTER', '自测 0 · 相关 0 · 溯源 1') })}`;

  /* ---------- 状态矩阵 ---------- */
  const stateRows = [
    ['过境 · 未查询', '首次进入 / 清空位置', '只显示站址与提醒；表区给「输入经纬度后查询」虚线空态', '—'],
    ['过境 · 计算中', '点「查询过境」', '表区替换为「正在计算过境预报…」；旧结果不遮', '—'],
    ['过境 · 失败', '/api/passes 失败', '表区固定失败句；站址与提醒保留', '过境数据暂不可用（可能因网络受限），请稍后重试。'],
    ['过境 · 有结果', '返回 ≥ 1 条', '表区与收藏侧栏出现；每行可收藏', '—'],
    ['过境 · 仅收藏为空', '勾选只看收藏且无命中', '空态句；不自动关掉筛选', '没有符合条件的过境，可降低最小仰角或取消「只看收藏」。'],
    ['收藏 · 已保存', '收藏 ≥ 1 颗', '侧栏列出名称与最多 3 条下一次过境', '已收藏：ISS, SO-50'],
    ['权限 · 四种', '通知授权状态', '通知权限：已允许 / 尚未授权 / 已被拒绝 / 浏览器不支持', '四条固定文案'],
    ['多普勒 · 未加载', '刚进入 / 改了目标', '只显示目标与按钮；不保留上一条轨迹', '—'],
    ['多普勒 · 加载中', '点「加载下一次过境」', '按钮变「加载中…」；旧轨迹作废', '—'],
    ['多普勒 · 无过境', '未来 24 h 无过境', '状态句；可把最小仰角调低', '未来 24 小时内没有这颗卫星的过境（把上方的「最小仰角」调低会多一些）。'],
    ['多普勒 · 轨迹失败', '/api/sat-track 失败 / stale', '状态句；不写电台、不转天线', '取不到这次过境的轨迹：卫星不在 Celestrak 业余卫星组里，或服务暂时不可用。'],
    ['多普勒 · 过境中', 'AOS ≤ now ≤ LOS', 'RX / TX 与方位 / 仰角 / 距离 / 径向速度逐秒更新', '过境中'],
    ['多普勒 · 地平线下', 'EL < 0°', '频率块保留最后值；不写电台、不转天线', '卫星在地平线以下，不会向电台写入频率。'],
    ['电台 · 未连接', '初始 / 断开', '只显示协议、波特率与「连接电台」', '连接后只读取'],
    ['电台 · 已连接只读', '连接成功、未勾选自动调谐', '显示电台当前频率；不写', '—'],
    ['电台 · 自动调谐', '勾选「自动调谐」', '写入 RX；节流 + 只在地平线上写', '—'],
    ['电台 · 手动改频', '连续几次回读偏离', '立刻停写；上行同时停', '已暂停：检测到电台频率被手动改动。重新勾选即可恢复。'],
    ['电台 · 护栏拒绝', 'TX 越界 / 离标称太远', '一个字节也不写；原因可见；回到范围自动恢复', '上行频率没有写入：…'],
    ['旋转器 · 未连接', '初始 / 断开', '只显示「连接旋转器」与说明', '连接后读取方位/仰角，可输入目标方位遥控转向'],
    ['旋转器 · 不支持', '浏览器没有 Web Serial', '连接按钮不出现，只给说明', '需要桌面版 Chrome / Edge（Web Serial）才能连接旋转器。'],
    ['旋转器 · 自动跟踪', '勾选自动跟踪', '按多普勒目标写 AZ / EL；死区 2°', '—'],
    ['旋转器 · 无目标', '轨迹未加载 / 地平线下', '保留连接，不转动', '等待卫星升到地平线以上（或先在上方加载过境）；此时不会转动旋转器。'],
    ['旋转器 · 手动接管', '连续约 8 秒没在靠近目标', '立刻关掉自动跟踪', '已停止自动跟踪：旋转器没有在往目标走（可能被手动转走或卡住了）。确认后请重新勾选。'],
    ['ISS · 三态', '加载 / 失败 / 无数据', '加载块 / 失败句 / 空态句；不补 0', 'ISS 数据暂不可用（可能因网络受限）。'],
    ['数据状态条', '四档来源汇总', 'live 不显示；snapshot / partial / unavailable 显示在页头下', '四档固定文案'],
  ];
  const states = `${F.panel('', '', `
    <div class="s9-sat-tw" tabindex="0" role="region" aria-label="状态矩阵表（可横向滚动）">
      ${F.table(['状态', '触发', '画面', '固定文案'], stateRows.map(([s, t, ui, copy]) => [F.mono(s), t, ui, copy === '—' ? '—' : `「${copy}」`]), { density: 'compact', monoFirstCol: true })}
    </div>
    <div class="s9-sat-panel-foot">${F.note('这些状态不是装饰：每个错误态都有固定文案，硬件写频率 / 转天线默认关闭；手动改频与卡住都会立刻停。设计板不画真实错误截图，也不伪造成功。')}</div>
  `, { className: 's9-sat-states', attrs: `${S9.attrI(8)}`, flush: true, head: F.panelHead('状态矩阵 / STATES', `${stateRows.length} 态 · 固定文案逐字照录`) })}`;

  /* ---------- 版式 ---------- */
  const wire = (kind) => `<div class="s9-sat-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sat-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sat-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-sat-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 300px 天际盘；站址 3 列 + 提醒右栏；过境表 + 300px 收藏侧栏；多普勒左 1 fr 右 340px；卫星架两段三列；要点 / 软件并排；页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排，天际盘整宽 ≤ 360px；站址纵排；过境表在上、收藏侧栏在下；多普勒纵排，电台 / 旋转器两列；卫星架行折两段；要点 / 软件纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '全部单列；过境表头隐藏，每行变「星名 + 时间 + 三个读数」；多普勒字段 1 列；硬件单列；卫星架单列；页尾三格纵排。', 'mobile')}
      ${layoutCard('页尾', 'gold', '外壳 / 页面', '自测 0、相关 0 由路由外壳决定；溯源 1 由页面挂 ProvenanceNote。', 'after')}
    </div>
    <div class="s9-sat-layouts-foot">${F.note('断点 1199 / 720 与相邻页面一致；1024 板宽只有 698px，所以过境侧栏与硬件两列从 1199 就开始收。')}</div>
  `, { className: 's9-sat-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sat-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('站址 / 提醒'), '纬度 / 经度 / 最小仰角 / 收藏 / 提醒 / 提前量', 'sat-watch（localStorage）· SatWatch 序列化', F.badge('本地存档 · 可为空', 'accent')],
          [F.mono('过境预报'), 'GET /api/passes：名称 / NORAD / AOS / LOS / 最大仰角 / TLE 时刻 / 方位', 'Celestrak TLE + SGP4 · 未来 24 h · 按最小仰角过滤', F.badge('需后端 · 可降级')],
          [F.mono('轨迹'), 'GET /api/sat-track：samples / stale；逐秒方位、仰角、距离、径向速度', '服务端 SGP4；加载后本机插值，过境途中可离线', F.badge('需后端 · 单次')],
          [F.mono('ISS'), 'GET /api/iss：纬度 / 经度 / 高度 / 速度 / 可见性', 'wheretheiss.at · 60 s', F.badge('需后端 · 可降级')],
          [F.mono('预置'), `${presets.length} 条：名称 / NORAD / 上行 / 下行`, 'sat_doppler::PRESETS；单测逐条对照 SATELLITES', F.badge('静态数据', 'accent')],
          [F.mono('转发器'), `${S9.SAT_TRANSPONDERS.length} 条 + 自定义：通带端点 / 正反相`, 'sat_transponder::TRANSPONDERS · SatNOGS DB（2026-10-16 / 11-10）', F.badge('静态数据', 'accent')],
          [F.mono('电台'), 'CAT 协议 / 波特率 / CI-V 地址；RX 写入；TX 单独开关', 'cat-settings（localStorage）· Web Serial · guard_uplink + OverrideDetector', F.badge('本地 + 硬件')],
          [F.mono('旋转器'), 'GS-232 · 9600 · AZ / EL 回读 · 目标方位 · 自动跟踪', 'rotor-control · StallDetector 2° 死区 · 约 8 拍不靠近即停', F.badge('本地 + 硬件')],
          [F.mono('卫星表'), `${sats.length} 条 × 6 字段：name / callsign / kind / uplink / downlink / note`, 'ham_web_core::satellites::SATELLITES', F.badge('静态数据', 'accent')],
          [F.mono('要点 / 软件'), `${S9.SAT_TIPS.length} 条要点 + ${S9.SAT_SOFTWARE.length} 款软件`, 'SATELLITE_TIPS · TRACKING_SOFTWARE', F.badge('静态数据', 'accent')],
          [F.mono('溯源'), 'AMSAT 与各卫星协会公布的最新状态（随在轨情况变化）· 2026-10', 'core::provenance::PROVENANCES["satellites"] + ProvenanceNote', F.badge('已登记', 'accent')],
          [F.mono('页尾自测'), '0 题：不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('缺席')],
          [F.mono('相关主题'), '0 条：不在 RELATED；反向被 3 页引用', 'core::related::RELATED', F.badge('缺席')],
          [F.mono('多语言'), '界面全部 t()；core 原文经 kt_tracked（en / es）', 'data/i18n/* · data/knowledge-i18n/* · use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态 / 降级'), '块级固定文案 + 页头下四档数据状态条', 'PageDataState::{Live, Snapshot, Partial, Unavailable}', F.badge('必须保持')],
          [F.mono('过境盘 / 曲线'), 'AOS–TCA–LOS 与过零曲线；不编码真实时间 / Hz', '设计板派生 · 只在评审中作示意', F.badge('示意样本')],
          [F.mono('分组 / 频段'), 'FM 5 + 线性 4；V / U 从频率文字派生', '设计板派生 · 不改写字段', F.badge('派生')],
          [F.mono('写入边界'), '不写 URL / 不发第四个请求 / 不上传；只写 sat-watch 与 cat-settings', '页面无参数、无上传、无新存储键', F.badge('只读 + 两个键')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('样本口径：过境表 5 行、多普勒 RX/TX、ISS 四项与两处写入计数都是评审用样本；板内每块都有「示意样本」标注。实际页面从不预置这些读数。')}
    ${F.note('页尾自测 / 相关主题为 0 是未登记，不是空态错误；溯源 1 由页面自己挂载，不属于外壳块。')}
  `, { className: 's9-sat-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 一行副标题 + 默认过境表单', '页头 + **天际盘** + 3 路 API LED + 计数 + 一条链；先看到「查过境 → 修多普勒 → 写电台」'],
    ['结构', '7 张等权卡片纵向堆叠', '**站址与过境 → 多普勒 → ISS → 卫星架 → 要点 / 软件 → 页尾**；按工作流重排'],
    ['过境', '表单 + 嵌套提醒块 + 表格', '**站址条 + 提醒栏 + 过境表 + 收藏侧栏**同处一台；表头 / 空态 / 失败态都在表区'],
    ['多普勒', '字段 → 读数 → 电台条 → 独立旋转器卡', '**目标 / 固定或线性频率块 / 共用观测量 / 硬件侧栏**；旋转器与电台并排'],
    ['旋转器', '独立卡片，与多普勒分开', '与电台同处 **硬件侧栏**，画出「AZ 212° / EL 38° 来自多普勒」的联动'],
    ['卫星表', '5 列 1067px，窄屏隐藏 725px', '**FM 5 + 线性 4 两段**，行内上行 / 下行 / 说明；无横向滚动'],
    ['ISS', '4 格卡片 + 一行状态', '**一条实时条**：4 个读数 + 可见性 + 来源 + 三态说明'],
    ['状态', '散落在各块里', `**${stateRows.length} 行状态矩阵**：过境 / 多普勒 / 电台 / 旋转器 / ISS / 数据状态条`],
    ['安全', 'TX 与旋转器警告埋在说明段', '**红边子块 + 默认关闭 + 写入 / 拒绝 / 暂停可见**；手动操作即停'],
    ['移动', '表格横向拖，说明列在屏外', '全部单列；过境行变卡片，频率与说明完整可见'],
  ];
  const changedPanel = `${F.panel('', '', `
    <div class="s9-sat-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]), { density: 'compact' })}
    </div>
    ${F.note('旧页尺寸与逐项对照见 docs/design/modern/s9-satellites-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据、接口与安全规则。')}
  `, { className: 's9-sat-changed', flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sat-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 天际盘 + 数据源）→ 站址 → 过境 → 多普勒（含硬件）→ ISS → 卫星架 → 要点 / 软件 → 页尾 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.field · F.input · F.select · F.btn · F.choice · F.led · F.table · F.tag · F.badge · F.note · F.mono'],
          ['差异清单', `本页 = ${sats.length} 卫星 × 6 字段 + ${S9.SAT_TIPS.length} 条要点 + ${S9.SAT_SOFTWARE.length} 款软件 + 4 个预置 + 7 个转发器 + 3 路实时 + 硬件联动；无地图、无录制、无第二个题库。`],
          ['相邻页面', '/sat-operation 通联实务；/weather-sat 气象卫星接收；/sdr SDR 设备与软件；/eme 月面反射。本页只做地面站与过境 / 多普勒。'],
          ['覆盖路由', '/satellites · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sat-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', 'toolMap 族 · 地图与空间') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-sat-page" data-route-board="satpass" data-sig="map">
    ${head}
    ${station}
    ${dop}
    ${iss}
    ${rack}
    ${refs}
    ${after}
    ${states}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
