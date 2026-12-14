/* S9 CONSOLE · s9/src/pages/pg_sdr_map.js · SDR 在线接收站地图（/sdr-map）页面级板
   功能基线：crates/app/src/pages/sdr_map.rs
   + crates/core/src/sdr_map.rs::{SDR_SITES 2 条 × 8 字段, SDR_DIRECTORIES 6 条 × 4 字段, SDR_MAP_TIPS 5 条}
   + pages/map/map_view.rs::MapView（等距圆柱、三点平铺、拖动 / 滚轮 / 双指 / 双击复位 / 悬停读经纬 / 外部 focus）
   + 路由外壳追加的「自测 3 题」（/sdr-map → 设备）与「相关主题」3 条。
   版面：页头（身份 + 波段铭牌）→ 01 监听图（世界地图 + 站点索引）
        → 02 接收机目录与自建平台（按 kind 分三组）→ 03 使用提示（5 条）
        → 04 页尾位置 → 版式状态 / 数据契约 / 改版对照 / 族级参考。

   2 个站点、6 条目录与 5 条提示逐字照录；分组、编号、坐标读数、覆盖条、
   图例与铭牌都是呈现派生：只从 core 的字段与页面 i18n 文案里取词，
   不新增在线状态、频谱读数、信号强度、筛选 / 排序 / 收藏或第二个地图。
   设计板不写 URL 参数、不落盘、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-sdr-map-page-redesign.md。 */

/* crates/core/src/sdr_map.rs::SDR_SITES（2 条，源顺序照录）。
   no / tag / short 是呈现派生；坐标读数由 lat / lon 现算，不引入新字段。 */
S9.SDRM_SITES = [
  {
    no: 'S1',
    key: 'twente',
    short: '特温特',
    name: '特温特大学 WebSDR',
    kind: 'WebSDR',
    location: '荷兰 · 恩斯赫德',
    lat: 52.24,
    lon: 6.85,
    coverage: '0～29 MHz',
    mhz: 29,
    url: 'http://websdr.ewi.utwente.nl:8901/',
    desc: '最经典的公开 WebSDR 站点，覆盖长波到 10 米波段，界面与信号都很稳定。',
    tag: '长波 → 10 米',
  },
  {
    no: 'S2',
    key: 'kfs',
    short: 'KFS',
    name: 'KFS WebSDR',
    kind: 'WebSDR',
    location: '美国 · 加州半月湾',
    lat: 37.40,
    lon: -122.45,
    coverage: '0～30 MHz',
    mhz: 30,
    url: 'https://www.kfsdr.com/',
    desc: '太平洋沿岸的 HF 接收阵列，多副方向天线分集，适合听北美与太平洋信号。',
    tag: '太平洋沿岸 · HF',
  },
];

/* crates/core/src/sdr_map.rs::SDR_DIRECTORIES（6 条，源顺序照录）。
   group / tone 只按 core 的 kind 归类，不新增目录类别。 */
S9.SDRM_DIRS = [
  {
    no: 'D1',
    key: 'websdr-org',
    name: 'WebSDR.org',
    kind: '目录',
    tone: 'blue',
    url: 'http://websdr.org/',
    desc: '全球 WebSDR 站点汇总，按地区列出在线接收机。',
  },
  {
    no: 'D2',
    key: 'kiwisdr',
    name: 'KiwiSDR 公共列表',
    kind: '目录',
    tone: 'blue',
    url: 'http://kiwisdr.com/public/',
    desc: 'KiwiSDR 官方公共接收站列表，点地图上的站点即可收听。',
  },
  {
    no: 'D3',
    key: 'receiverbook',
    name: 'Receiverbook',
    kind: '目录',
    tone: 'blue',
    url: 'https://www.receiverbook.de/',
    desc: '社区维护的在线接收机目录，含地图与在线状态。',
  },
  {
    no: 'D4',
    key: 'rx-tx',
    name: 'rx-tx.info',
    kind: '目录',
    tone: 'blue',
    url: 'https://rx-tx.info/',
    desc: '在线接收机与收发站列表。',
  },
  {
    no: 'D5',
    key: 'globaltuners',
    name: 'GlobalTuners',
    kind: '远程控制',
    tone: 'accent',
    url: 'https://www.globaltuners.com/',
    desc: '远程收听公共接收机，部分站点还可远程控制频率与模式。',
  },
  {
    no: 'D6',
    key: 'openwebrx',
    name: 'OpenWebRX',
    kind: '开源软件',
    tone: 'violet',
    url: 'https://www.openwebrx.org/',
    desc: '可自建的开源 Web SDR 软件，支持多用户与内置解码。',
  },
];

/* 三组目录的顺序按 core 中首次出现的 kind：目录 → 远程控制 → 开源软件。
   组内顺序即 core 顺序，不按字母或笔画重排。 */
S9.SDRM_DIR_GROUPS = [
  { key: 'dir', label: '目录', en: 'DIRECTORY', tone: 'blue' },
  { key: 'remote', label: '远程控制', en: 'REMOTE', tone: 'accent' },
  { key: 'oss', label: '开源软件', en: 'OPEN SOURCE', tone: 'violet' },
];

/* crates/core/src/sdr_map.rs::SDR_MAP_TIPS（5 条，源顺序照录）。
   en / tag / keys 只从正文摘词；不补步骤号、在线状态或使用频率。 */
S9.SDRM_TIPS = [
  {
    no: '01',
    tone: 'blue',
    en: 'SPECTRUM',
    tag: '频谱 · 瀑布',
    text: '在线接收机页面自带实时频谱与瀑布图：打开后拖动频率，即可看到各信号的强度随时间变化。',
    keys: ['实时频谱与瀑布图', '拖动频率', '强度随时间变化'],
    wide: true,
  },
  {
    no: '02',
    tone: 'accent',
    en: 'NEW TAB',
    tag: 'iframe 限制 · 新标签',
    text: '出于安全策略，多数接收站禁止被其它网页以 iframe 内嵌，因此这里以新标签打开，而不是嵌进本页。',
    keys: ['安全策略', 'iframe 内嵌', '新标签打开'],
  },
  {
    no: '03',
    tone: 'green',
    en: 'PICK A SITE',
    tag: '距离 · 波段覆盖',
    text: '选站先看「离发射地近不近」与「波段覆盖」：听本地中继和 FM 用 VHF 站，听 HF DX 用高纬 HF 站。',
    keys: ['离发射地近不近', '波段覆盖', 'VHF 站', '高纬 HF 站'],
  },
  {
    no: '04',
    tone: 'violet',
    en: 'COMPARE',
    tag: '多站对比 · 传播路径',
    text: '可同时打开多个不同地区的接收机，对比同一条传播路径两端的信号强弱。',
    keys: ['多个不同地区', '同一条传播路径', '信号强弱'],
  },
  {
    no: '05',
    tone: 'gold',
    en: 'ETIQUETTE',
    tag: '使用礼节 · 勿长时间占用',
    text: '公开接收机由站主自愿提供，请勿长时间占用单一频道，并遵守各站的使用规则。',
    keys: ['站主自愿提供', '勿长时间占用', '使用规则'],
    wide: true,
  },
];

/* core::related::RELATED['/sdr-map'] 的三条目标（顺序即外壳展示顺序）。 */
S9.SDRM_RELATED = [
  { name: 'SDR 软件定义无线电', route: '/sdr' },
  { name: 'GNU Radio', route: '/gnuradio' },
  { name: '远程电台', route: '/remote' },
];

S9.SDRM_COUNT = {
  sites: S9.SDRM_SITES.length,
  dirs: S9.SDRM_DIRS.length,
  tips: S9.SDRM_TIPS.length,
  related: S9.SDRM_RELATED.length,
  quiz: 3,
  kinds: S9.SDRM_DIR_GROUPS.length,
  search: S9.SDRM_SITES.length + S9.SDRM_DIRS.length + S9.SDRM_TIPS.length,
  visible: 9 + 15 + S9.SDRM_TIPS.length,
  trans: 22,
  urls: S9.SDRM_SITES.length + S9.SDRM_DIRS.length,
};

/* 坐标读数：纬度 / 经度绝对值 + 方位字母，由 core 的数值现算。 */
S9.sdrmLat = (lat) => `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
S9.sdrmLon = (lon) => `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
S9.sdrmCoord = (s) => `${S9.sdrmLat(s.lat)} · ${S9.sdrmLon(s.lon)}`;

/* 覆盖条宽度：0–30 MHz 轴上的原文覆盖；只用于把「0～29 / 0～30」画成两条同轴轨道。 */
S9.sdrmCoveragePct = (s) => `${((s.mhz / 30) * 100).toFixed(2)}%`;

/* ---------- 提示小图：只表达「看频谱 / 新标签 / 选站 / 对比 / 礼节」的形态 ---------- */
S9.sdrmTipGlyph = (key) => {
  const common = 'class="s9-sdrm-tip-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true"';
  if (key === '01') {
    return `<svg ${common} aria-hidden="true">
      <rect class="s9-sdrm-tip-box" x="3" y="8" width="26" height="16" rx="2"></rect>
      <path class="s9-sdrm-tip-bars" d="M6 21v-5M9 21v-8M12 21v-3M15 21v-9M18 21v-6M21 21v-10M24 21v-4M27 21v-7"></path>
      <path class="s9-sdrm-tip-mark" d="M3 27h26"></path>
    </svg>`;
  }
  if (key === '02') {
    return `<svg ${common} aria-hidden="true">
      <rect class="s9-sdrm-tip-box" x="4" y="6" width="19" height="15" rx="2"></rect>
      <path class="s9-sdrm-tip-mark" d="M9 25h9"></path>
      <path class="s9-sdrm-tip-line" d="M13 21v4"></path>
      <path class="s9-sdrm-tip-line" d="M18 14h9M23 10l4 4-4 4"></path>
    </svg>`;
  }
  if (key === '03') {
    return `<svg ${common} aria-hidden="true">
      <path class="s9-sdrm-tip-box" d="M11 13a5 5 0 0 1 10 0c0 4-5 9-5 9s-5-5-5-9z"></path>
      <circle class="s9-sdrm-tip-dot" cx="16" cy="13" r="2"></circle>
      <path class="s9-sdrm-tip-line" d="M5 25h8M19 25h8M9 21c2-2 3-2 4 0M19 21c2 2 3 2 4 0"></path>
    </svg>`;
  }
  if (key === '04') {
    return `<svg ${common} aria-hidden="true">
      <rect class="s9-sdrm-tip-box" x="3" y="11" width="7" height="10" rx="1.5"></rect>
      <rect class="s9-sdrm-tip-box" x="22" y="11" width="7" height="10" rx="1.5"></rect>
      <path class="s9-sdrm-tip-dash" d="M10 16h12"></path>
      <path class="s9-sdrm-tip-mark" d="M12 27h8M16 16v-4"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <circle class="s9-sdrm-tip-box" cx="16" cy="15" r="9"></circle>
    <path class="s9-sdrm-tip-line" d="M16 10v5l3 2"></path>
    <path class="s9-sdrm-tip-line" d="M6 26l20-20"></path>
  </svg>`;
};

/* ---------- 页头波段铭牌：0–30 MHz 同轴轨道，两条覆盖来自原文 ---------- */
S9.sdrmPlate = () => {
  const ticks = [0, 5, 10, 15, 20, 25, 30].map((v) => {
    const left = (v / 30) * 100;
    return `<span class="s9-sdrm-tick" style="left:${left}%"><i aria-hidden="true"></i><b class="s9-mono">${v === 0 || v === 10 || v === 20 || v === 30 ? v : ''}</b></span>`;
  }).join('');
  const rows = S9.SDRM_SITES.map((s) => `<div class="s9-sdrm-plate-row" data-site="${s.no}">
    <b class="s9-mono">${s.no}</b>
    <span>${escText(s.short)} · <em class="s9-mono">${S9.sdrmCoord(s)}</em></span>
    <i class="s9-mono">${escText(s.coverage)}</i>
  </div>`).join('');
  return `<div class="s9-sdrm-plate" role="group" aria-label="波段铭牌：S1 ${escText(S9.SDRM_SITES[0].name)} 覆盖 ${escText(S9.SDRM_SITES[0].coverage)}，坐标 ${S9.sdrmCoord(S9.SDRM_SITES[0])}；S2 ${escText(S9.SDRM_SITES[1].name)} 覆盖 ${escText(S9.SDRM_SITES[1].coverage)}，坐标 ${S9.sdrmCoord(S9.SDRM_SITES[1])}。覆盖为原文照录，不表示在线状态或信号强度。">
    <span class="s9-sdrm-rivet s9-sdrm-rivet--tl" aria-hidden="true"></span>
    <span class="s9-sdrm-rivet s9-sdrm-rivet--tr" aria-hidden="true"></span>
    <span class="s9-sdrm-rivet s9-sdrm-rivet--bl" aria-hidden="true"></span>
    <span class="s9-sdrm-rivet s9-sdrm-rivet--br" aria-hidden="true"></span>
    <div class="s9-sdrm-plate-head"><span class="s9-mono">BAND PLATE</span><span class="s9-mono">HF · 0–30 MHz</span></div>
    <div class="s9-sdrm-scale" aria-hidden="true">
      <div class="s9-sdrm-axis">${ticks}</div>
      ${S9.SDRM_SITES.map((s) => `<div class="s9-sdrm-track" data-site="${s.no}">
        <span class="s9-sdrm-track-bar" style="width:${S9.sdrmCoveragePct(s)}"></span>
        <span class="s9-sdrm-track-label s9-mono">${s.no} · ${escText(s.coverage)}</span>
      </div>`).join('')}
    </div>
    <div class="s9-sdrm-plate-rows">${rows}</div>
    <p class="s9-sdrm-plate-note">覆盖范围按原文照录；两条轨道同轴，不表示在线状态或信号强度。</p>
  </div>`;
};

/* ---------- 地图：等距圆柱 720×360，底图与灰线页同源，只标 2 个站点 ---------- */
S9.sdrmMap = () => {
  const land = S9.glLandPaths();
  const grid = [];
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = (lon + 180) * 2;
    grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" class="s9-sdrm-grid${lon === 0 ? ' is-strong' : ''}"></line>`);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = (90 - lat) * 2;
    grid.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" class="s9-sdrm-grid${lat === 0 ? ' is-strong' : ''}"></line>`);
  }
  const pins = S9.SDRM_SITES.map((s) => {
    const [x, y] = S9.glProject(s.lon, s.lat);
    return `<g class="s9-sdrm-pin" data-site="${s.no}" aria-hidden="true">
      <circle class="s9-sdrm-pin-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14"></circle>
      <circle class="s9-sdrm-pin-ring" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"></circle>
      <circle class="s9-sdrm-pin-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"></circle>
      <path class="s9-sdrm-pin-cross" d="M${(x - 18).toFixed(1)} ${y.toFixed(1)}h36M${x.toFixed(1)} ${(y - 18).toFixed(1)}v36"></path>
    </g>`;
  }).join('');
  const pinTags = S9.SDRM_SITES.map((s) => {
    const [x, y] = S9.glProject(s.lon, s.lat);
    // S2 在北美西岸，标签放左侧落在太平洋上，不压「北美洲」洲名；S1 放右侧。
    const side = s.no === 'S2' ? 'left' : 'right';
    return `<span class="s9-sdrm-pin-tag" data-site="${s.no}" data-side="${side}" style="left:${((x / 720) * 100).toFixed(2)}%;top:${((y / 360) * 100).toFixed(2)}%" aria-hidden="true">
      <b class="s9-mono">${s.no}</b>${escText(s.short)}
    </span>`;
  }).join('');
  const quads = S9.GL_CONTINENTS.map((c) => {
    const [x, y] = S9.glProject(c.lon, c.lat);
    return `<span class="s9-sdrm-quad${c.minor ? ' is-minor' : ''}" style="left:${((x / 720) * 100).toFixed(2)}%;top:${((y / 360) * 100).toFixed(2)}%" aria-hidden="true">${c.name}</span>`;
  }).join('');
  const lonTicks = ['180°W', '120°W', '60°W', '0°', '60°E', '120°E', '180°E']
    .map((label, i) => `<span class="${i === 0 ? 'is-first' : i === 6 ? 'is-last' : ''}" style="left:${((i / 6) * 100).toFixed(2)}%">${label}</span>`)
    .join('');
  const a11y = S9.SDRM_SITES.map((s) => `${s.name}，${s.location}，${S9.sdrmCoord(s)}，覆盖 ${s.coverage}`).join('；');
  return `<div class="s9-sdrm-map-wrap">
    <div class="s9-sdrm-map">
      <svg class="s9-sdrm-svg" viewBox="0 0 720 360" preserveAspectRatio="xMidYMid meet" role="img"
        aria-label="世界地图示意：${a11y}。绿点为长期公开接收站；地图可拖动、滚轮缩放、双击复位，悬停读经纬。">
        <rect x="0" y="0" width="720" height="360" class="s9-sdrm-ocean"></rect>
        <g class="s9-sdrm-grid-layer" aria-hidden="true">${grid.join('')}</g>
        <g class="s9-sdrm-land" aria-hidden="true">${land.map((d) => `<path d="${d}"></path>`).join('')}</g>
        <g class="s9-sdrm-pins" aria-hidden="true">${pins}</g>
      </svg>
      <div class="s9-sdrm-quads" aria-hidden="true">${quads}</div>
      <div class="s9-sdrm-pin-tags" aria-hidden="true">${pinTags}</div>
      <div class="s9-sdrm-map-tag s9-mono" aria-hidden="true">WORLD · EQUIRECTANGULAR</div>
      <div class="s9-sdrm-hud">
        <div class="s9-sdrm-hud-read">
          <span>视图</span>
          <b class="s9-mono">全球 · 1×</b>
          <em>悬停读经纬 · 双击复位</em>
        </div>
        <div class="s9-sdrm-zoom" role="group" aria-label="地图缩放">
          ${F.btn(F.iconSvg('plus'), { xs: true, icon: true, noArrow: true, className: 's9-sdrm-zbtn', extra: 'aria-label="放大"' })}
          ${F.btn(F.iconSvg('minus'), { xs: true, icon: true, noArrow: true, className: 's9-sdrm-zbtn', extra: 'aria-label="缩小"' })}
          ${F.btn(F.iconSvg('scan'), { xs: true, icon: true, noArrow: true, className: 's9-sdrm-zbtn', extra: 'aria-label="重置视图"' })}
        </div>
      </div>
      <div class="s9-sdrm-lon-axis" aria-hidden="true">${lonTicks}</div>
      <div class="s9-sdrm-lat-axis" aria-hidden="true"><span style="top:16.67%">60°N</span><span style="top:50%">0°</span><span style="top:83.33%">60°S</span></div>
    </div>
    <div class="s9-sdrm-map-legend">
      <span data-k="site"><i aria-hidden="true"></i>长期公开接收站</span>
      <span data-k="focus"><i aria-hidden="true"></i>「定位」把视图居中</span>
      <span data-k="tab"><i aria-hidden="true"></i>「打开接收机」新标签</span>
      <span data-k="static" class="s9-mono">STATIC · 非实时</span>
    </div>
    <p class="s9-sdrm-map-note">绿点为长期公开接收站；点击下方「定位」可在图上居中。更多接收站见下方目录。</p>
  </div>`;
};

/* ---------- 站点卡：名字 / 类型 / 位置 / 覆盖 / 说明 / 定位 / 打开 ---------- */
S9.sdrmStation = (s) => `<article class="s9-sdrm-station" data-site="${s.no}" role="listitem">
  <header class="s9-sdrm-station-head">
    <span class="s9-sdrm-station-no s9-mono">${s.no}</span>
    <span class="s9-sdrm-station-kind">${escText(s.kind)}</span>
    <span class="s9-sdrm-station-coord s9-mono">${S9.sdrmCoord(s)}</span>
  </header>
  <h3>${escText(s.name)}</h3>
  <p class="s9-sdrm-station-meta"><span>${escText(s.location)}</span><i aria-hidden="true">·</i><b class="s9-mono">${escText(s.coverage)}</b><span class="s9-sdrm-station-tag">${escText(s.tag)}</span></p>
  <p class="s9-sdrm-station-desc">${escText(s.desc)}</p>
  <div class="s9-sdrm-station-acts">
    ${F.btn('定位', { variant: 'outline', small: true, noArrow: true })}
    ${F.btn(`${F.iconSvg('external', { className: 's9-ico-inline' })}打开接收机`, { variant: 'accent', small: true, noArrow: true, href: `${s.url}`, extra: `target="_blank" rel="noopener noreferrer"` })}
  </div>
</article>`;

/* ---------- 目录行：名称 / 原文说明 / 新标签 ---------- */
S9.sdrmDir = (d) => `<a class="s9-sdrm-dir" href="${d.url}" target="_blank" rel="noopener noreferrer">
  <span class="s9-sdrm-dir-no s9-mono">${d.no}</span>
  <span class="s9-sdrm-dir-main"><b>${escText(d.name)}</b><em>${escText(d.desc)}</em></span>
  <span class="s9-sdrm-dir-kind">${escText(d.kind)}</span>
  ${F.iconSvg('external', { className: 's9-sdrm-dir-ico' })}
</a>`;

/* ---------- 提示卡：原文整句 + 摘词；没有勾选 / 打卡 / 进度 ---------- */
S9.sdrmTip = (t) => `<article class="s9-sdrm-tip" data-tone="${t.tone}" data-wide="${t.wide ? '1' : '0'}" role="listitem">
  <header class="s9-sdrm-tip-head">
    <span class="s9-sdrm-tip-no s9-mono">${t.no}</span>
    <span class="s9-sdrm-tip-tag">${escText(t.tag)}</span>
    <span class="s9-sdrm-tip-en s9-mono">${t.en}</span>
  </header>
  <div class="s9-sdrm-tip-body">
    <span class="s9-sdrm-tip-fig">${S9.sdrmTipGlyph(t.no)}</span>
    <p>${escText(t.text)}</p>
  </div>
  <div class="s9-sdrm-tip-keys">${t.keys.map((k) => `<span>${escText(k)}</span>`).join('')}</div>
</article>`;

S9.B.pg_sdr_map = () => {
  const C = S9.SDRM_COUNT;
  const contract = S9.routeDataContract('/sdr-map', 'toolMap');
  const groups = S9.SDRM_DIR_GROUPS.map((g) => ({
    ...g,
    items: S9.SDRM_DIRS.filter((d) => d.kind === g.label),
  }));

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-sdrm-head" ${S9.attrI(1)}>
    <div class="s9-sdrm-head-main">
      <span class="s9-sdrm-kicker s9-mono">TOOLS / RECEIVER ATLAS</span>
      <div class="s9-sdrm-title-row">
        <h2 class="s9-h s9-sdrm-title">SDR 在线接收站地图</h2>
        <span class="s9-sdrm-title-en s9-mono">RECEIVER ATLAS</span>
        <span class="s9-sdrm-count s9-mono">${C.sites} 站 · ${C.dirs} 目录 · ${C.tips} 提示 · ${C.related} 相关主题</span>
      </div>
      <p class="s9-sdrm-sub">无需本地硬件，浏览器直达公开接收站</p>
      <p class="s9-sdrm-scope">本页只做「用浏览器听远程接收机」：一张世界地图、${C.sites} 个长期公开接收站、${C.dirs} 条目录与 ${C.tips} 条使用提示；不展开 SDR 原理、软件安装、天线与传播预测，也不给在线状态、信号强度或实时频谱。相关页面见页尾「相关主题」。</p>
      <div class="s9-sdrm-read" role="group" aria-label="读法：先看地图与站点，再看目录架，最后读五条提示">
        <b>读法</b>
        <span><i class="s9-mono">01</i>地图与站点</span>
        <span><i class="s9-mono">02</i>目录架</span>
        <span><i class="s9-mono">03</i>五则提示</span>
        <span><i class="s9-mono">04</i>页尾</span>
      </div>
      <div class="s9-sdrm-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · MAP', { tone: 'blue' })}${F.tag('LINK · 新标签')}</div>
    </div>
    <div class="s9-sdrm-head-side">${S9.sdrmPlate()}</div>
  </div>`;

  /* ---------- 01 监听图 ---------- */
  const mapPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sdrm-map-h">世界地图与公开接收站</h3>
    <p class="s9-sdrm-lead">地图只标长期运行、地址稳定的公开接收站；绿点即页面原文的图例。拖动平移、滚轮（或双指）缩放、双击复位；点站卡「定位」把视图居中到该站。</p>
    ${S9.sdrmMap()}
    <div class="s9-sdrm-index-head">
      <span>公开接收站</span>
      <em class="s9-mono">${C.sites} 站 · 坐标 / 覆盖 / 打开</em>
    </div>
    <div class="s9-sdrm-stations" role="list" aria-label="公开接收站">${S9.SDRM_SITES.map(S9.sdrmStation).join('')}</div>
    <div class="s9-sdrm-foot">${F.note('站点坐标与覆盖范围是编译期常量；地图只表示地理位置，不表示在线状态、信号强度或实时频谱。设计板的「全球 · 1×」是视图读数，不是业务读数。')}</div>
  `, { className: 's9-sdrm-map-panel', attrs: `aria-labelledby="sdrm-map-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 监听图 / LISTENING MAP', `${C.sites} 站 · 拖动 / 滚轮 / 双击复位`) })}`;

  /* ---------- 02 目录架 ---------- */
  const dirPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sdrm-dirs-h">接收机目录与自建平台</h3>
    <p class="s9-sdrm-lead">六条按 core 的 kind 归成三组：目录 ${groups[0].items.length}、远程控制 ${groups[1].items.length}、开源软件 ${groups[2].items.length}；分组只是重排，不新增筛选。所有条目都在新标签打开。</p>
    <div class="s9-sdrm-shelf">
      <div class="s9-sdrm-group" data-group="dir" role="group" aria-label="目录：${groups[0].items.length} 条">
        <div class="s9-sdrm-group-head">
          <span class="s9-sdrm-group-en s9-mono">${groups[0].en}</span>
          <b>${groups[0].label}</b>
          <em class="s9-mono">${groups[0].items.length}</em>
        </div>
        <div class="s9-sdrm-group-rows">${groups[0].items.map(S9.sdrmDir).join('')}</div>
      </div>
      <div class="s9-sdrm-shelf-side">
        ${groups.slice(1).map((g) => `<div class="s9-sdrm-group" data-group="${g.key}" role="group" aria-label="${g.label}：${g.items.length} 条">
          <div class="s9-sdrm-group-head">
            <span class="s9-sdrm-group-en s9-mono">${g.en}</span>
            <b>${g.label}</b>
            <em class="s9-mono">${g.items.length}</em>
          </div>
          <div class="s9-sdrm-group-rows">${g.items.map(S9.sdrmDir).join('')}</div>
        </div>`).join('')}
      </div>
    </div>
    <div class="s9-sdrm-foot">${F.note('分组与编号只服务扫读，不表示推荐顺序；六条都是外链，本页不内嵌、不代理、不检测在线状态。')}</div>
  `, { className: 's9-sdrm-dirs', attrs: `aria-labelledby="sdrm-dirs-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 接收机目录与自建平台 / DIRECTORY', `${C.dirs} 条 · ${C.kinds} 类`) })}`;

  /* ---------- 03 使用提示 ---------- */
  const wide = S9.SDRM_TIPS.filter((t) => t.wide);
  const rest = S9.SDRM_TIPS.filter((t) => !t.wide);
  const tipPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sdrm-tips-h">使用提示：频谱与瀑布、新标签、选站、对比与使用礼节</h3>
    <p class="s9-sdrm-lead">五条按 core 源顺序：01 打开后看什么，02 为什么用新标签，03 怎么选站，04 怎么对比，05 使用礼节。编号不表示操作步骤或优先级。</p>
    <div class="s9-sdrm-tip-wide" role="list" aria-label="第一条与最后一条使用提示">
      ${S9.sdrmTip(wide[0])}
    </div>
    <div class="s9-sdrm-tip-grid" role="list" aria-label="其余三条使用提示">${rest.map(S9.sdrmTip).join('')}</div>
    <div class="s9-sdrm-tip-wide s9-sdrm-tip-wide--tail" role="list" aria-label="最后一条使用提示">
      ${S9.sdrmTip(wide[1])}
    </div>
    <div class="s9-sdrm-foot">${F.note('提示是原文整句，摘词只从原句取词；本页没有勾选、打卡、提醒、进度，也不判断哪条更重要。')}</div>
  `, { className: 's9-sdrm-tips', attrs: `aria-labelledby="sdrm-tips-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 使用提示 / NOTES', `${C.tips} 条 · 原文照录`) })}`;

  /* ---------- 04 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-sdrm-after-body">
      <div class="s9-sdrm-after-cell">
        <div class="s9-sdrm-after-head">
          <span class="s9-sdrm-after-no s9-mono">01</span>
          <span class="s9-sdrm-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-sdrm-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /sdr-map → 设备 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-sdrm-after-cell">
        <div class="s9-sdrm-after-head">
          <span class="s9-sdrm-after-no s9-mono">02</span>
          <span class="s9-sdrm-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-sdrm-topics">${S9.SDRM_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-sdrm-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：SDR 软件定义无线电、GNU Radio、远程电台。</p>
      </div>
    </div>
    <div class="s9-sdrm-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-sdrm-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-sdrm-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sdrm-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sdrm-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-sdrm-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 300px 波段铭牌；01 地图整宽 + 2 张站点卡并排；02 目录 4 行 + 右侧两组；03 首尾通栏 + 中间三列；04 页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排、铭牌整宽；01 站点卡纵排；02 目录架纵排（目录组在上）；03 中间三列收为一列；04 页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'green', '≤ 720px', '页头纵排；铭牌保留刻度与两条轨道；地图标签收小；01 站点卡单列；02 目录单列；03 五条单列；04 页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现，相关主题恒为 3 条。', 'after')}
    </div>
    <div class="s9-sdrm-layouts-foot">${F.note('本页没有表单输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退、地图的视图状态与页尾外壳块的可见性。')}</div>
  `, { className: 's9-sdrm-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sdrm-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/sdr-map · 标题「SDR 在线接收站地图」· 副标题「无需本地硬件，浏览器直达公开接收站」· 分组「工具与实时 / 地图与空间」· 签名 map', 'registry.rs · shell.json · tools.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('公开接收站'), `${C.sites} 条 × 8 字段：名称 / 类型 / 位置 / 纬度 / 经度 / 覆盖 / 地址 / 说明（逐字）`, 'ham_web_core::sdr_map::SDR_SITES', F.badge('静态数据', 'accent')],
          [F.mono('接收机目录'), `${C.dirs} 条 × 4 字段：名称 / 类型 / 地址 / 说明（逐字）；${C.kinds} 类`, 'ham_web_core::sdr_map::SDR_DIRECTORIES', F.badge('静态数据', 'accent')],
          [F.mono('使用提示'), `${C.tips} 条：正文（逐字）`, 'ham_web_core::sdr_map::SDR_MAP_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页面图例'), '绿点为长期公开接收站；点击下方「定位」可在图上居中。更多接收站见下方目录。', 'tools.green-dots-are-long（i18n）', F.badge('静态文案')],
          [F.mono('地图'), '等距圆柱 720×360；大陆轮廓 + 经纬网 + 2 个站点针；三点平铺、反子午线可横拖', 'pages/map::{map_view,projection,world_data}', F.badge('编译期几何', 'accent')],
          [F.mono('地图交互'), '拖动平移 · 滚轮 / 双指缩放 · 双击复位 · 悬停读经纬 · 外部 focus 居中到站', 'MapView', F.badge('本地交互')],
          [F.mono('定位'), '站卡「定位」把视图居中到该站（focus_zoom 8）；不改变选中、不写存储、不移动地图外的状态', 'SdrMapPage::focus', F.badge('呈现派生')],
          [F.mono('站点点位'), `S1 ${S9.sdrmCoord(S9.SDRM_SITES[0])} · S2 ${S9.sdrmCoord(S9.SDRM_SITES[1])}；坐标读数与覆盖条由 lat / lon / mhz 现算`, 'SDR_SITES + project(lon, lat)', F.badge('派生')],
          [F.mono('外链'), `${C.urls} 条：${C.sites} 站「打开接收机」+ ${C.dirs} 条目录；全部新标签，不内嵌 / 不代理 / 不检测在线`, 'SDR_SITES.url · SDR_DIRECTORIES.url', F.badge('外链')],
          [F.mono('页尾自测'), '/sdr-map → 设备，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SDR 软件定义无线电 · GNU Radio · 远程电台 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（2 站 + 6 目录 + 5 提示）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.trans} 个译键经 kt_tracked 挂知识库词典（en / es）：站点 7 + 目录 10 + 提示 5（按唯一字符串去重）`, `data/knowledge-i18n/{en,es}/sdr_map.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), `常量恒非空（sdr_map_data_populated 断言站点非空、目录 ≥4、提示非空；当前 ${C.sites} / ${C.dirs} / ${C.tips}）；本页无加载 / 错误 / 空态；题库无候选时自测整块不出现`, 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；地图缩放与定位只在本页内存', '页面无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含在线状态、信号强度、实时频谱、软件安装、天线或传播预测；/sdr、/gnuradio、/remote、/antennas、/propagation 各有专页', '本页不引用这些数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.visible} 段可见原文 = 站点 9（2 名称 + 1 类型 + 2 位置 + 2 覆盖 + 2 说明）+ 目录 15（6 名称 + 3 类型 + 6 说明）+ 提示 ${C.tips}；8 条 URL 只作 href，不显示为正文。${C.trans} 个译键覆盖全部可见原文；专名（WebSDR.org、Receiverbook、rx-tx.info、GlobalTuners、OpenWebRX、KFS WebSDR 等）保持原名，不计入译键。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。`)}
    ${F.note('区块英文小标（LISTENING MAP / DIRECTORY / NOTES）是设计标注，不是产品译文。')}
  `, { className: 's9-sdrm-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 一张通用世界地图', '页头身份 + **波段铭牌** + 规模 / 范围 / 读法'],
    ['结构', '地图 / 公开接收站 / 目录 / 提示四张同构卡片', '**01 监听图（地图 + 站点索引）→ 02 目录架 → 03 五则 → 04 页尾**'],
    ['地图', '通用底图 + 两个小绿点 + 一句提示', '**监听图**：经纬网 / S1·S2 双针 / 标签 / 缩放轨 / 视图读数 / 图例'],
    ['站点', '2 行列表：名称 + 类型 + 位置 + 一句说明 + 两个按钮', '**2 张站点卡**：坐标 / 覆盖 / 类型 / 说明 / 定位 / 打开，卡与地图针同编号'],
    ['目录', '6 行同构外链', '**3 组目录架**：目录 4 + 远程控制 1 + 开源软件 1，分组只按 core 的 kind'],
    ['提示', '5 个圆点，等权排列', '**01 通栏 + 02–04 三列 + 05 通栏**；按原文语义排，不表示优先级'],
    ['页尾', '外壳自测 824px + 相关 149px（现代 1440）', '只标位置与行为，不复制题库题目'],
    ['手机', '四块一路排；地图 232px、目录 506px、自测约 1,179px（现代 390）', '单列；地图与站点卡同一面板；目录三组纵排；**无横向滚动**'],
    ['视觉', '通用知识页卡片 + 地图', '**接收站台语言**：刻度轨 / 坐标针 / 绿色站点 / 等宽读数；全部带「非实时」口径'],
    ['能力', '2 站 + 6 目录 + 5 提示 + 3 题 + 3 相关', '**一条不多**：无搜索 / 筛选 / 排序 / 收藏 / 在线状态 / 频谱读数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-sdrm-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-sdr-map-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-sdrm-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sdrm-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 波段铭牌 + 读法）→ 01 监听图（地图 + 站点索引）→ 02 目录架 → 03 五则 → 04 页尾位置 → 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.btn · F.iconSvg'],
          ['差异清单', `本页 = ${C.sites} 站 + ${C.dirs} 目录 + ${C.tips} 提示 + 1 张世界地图；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储 / 在线状态。`],
          ['相邻页面', '/sdr SDR；/gnuradio GNU Radio；/remote 远程电台；/sdr-waterfall 瀑布图；/grid-map 网格地图；/grayline 灰线地图；/propagation 传播。'],
          ['覆盖路由', '/sdr-map · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sdrm-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', '地图与空间族 · 静态站点 + 地图台') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sdrm-page" data-route-board="pg_sdr_map" data-sig="map">
    ${head}
    ${mapPanel}
    ${dirPanel}
    ${tipPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
