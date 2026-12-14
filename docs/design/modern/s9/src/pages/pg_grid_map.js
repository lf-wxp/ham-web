/* S9 CONSOLE · s9/src/pages/pg_grid_map.js · 网格地图（/grid-map）页面级板
   功能基线：crates/app/src/pages/grid_map.rs + pages/log/grid_map/{mod,state,toolbar,stats_bar,overlay,panels,details}.rs
   + pages/map/map_view.rs + ham_web_core::grid / grid_filter / log_stats；页尾无相关主题与自测。
   页面能力：网格码查询（中心经纬度 + 反查地名）、统计口径、呼号 / 波段 / 模式 / DXCC / 年份 / QSL 筛选、
   field / square 两级热力、灰线 / 通联路径图层、缩放 / 平移 / 重置、点击反查、field 列表与 square 明细、
   本台 field 猎取 / 全球 square 猎取 / 通联最多 square / 邻近未通联、导出 SVG / 复制摘要。
   版面：页头 → 网格台（查询 / 筛选 / 图层 / 读数条 / 地图 + 选中读数 / 图例 / 猎取条 / 脚注）
        → 页尾 0 块 → 状态矩阵 / 数据契约 / 族级参考。
   数据：板上是一组示例日志快照（非真实用户数据），所有计数、网格、QSL、路径与猎取进度都由快照派生；
   底图复用 pg_zone_map 的简化 DXCC 边界（S9.ZONE_SHAPE_DATA），缺失时只画经纬网。
   设计板不读 URL、不落盘、不发请求；交互只改本板 DOM。真实口径见
   docs/design/modern/s9-grid-map-page-redesign.md。 */

/* 波段身份色只有一份：与 core 的 BAND_ORDER / zone_color 同序同函数（13 个槽位）。 */
S9.GM_BAND_ORDER = ['160m', '80m', '60m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m', '70cm'];
S9.GM_BAND_COLOR = (band) => {
  const i = S9.GM_BAND_ORDER.indexOf(band);
  return i < 0 ? 'var(--muted)' : S9.zoneColor(i + 1, S9.GM_BAND_ORDER.length);
};
/* 设计板默认本台：OM89（与示例日志里的 BY1AA 同格，方便核对距离 = 0 的一档）。 */
S9.GM_HOME = { grid: 'OM89', call: 'BG4XXX', name: '示例台站' };
/* 示例日志快照：呼号 | 网格 | 波段 | 模式 | 日期 | QSL | RST 发 | RST 收 | 姓名 | QTH | DXCC | 时间 | 备注 */
S9.GM_SAMPLE_ROWS = [
  ['JA1AA', 'PM95', '20m', 'FT8', '2026-02-03', 'confirmed', '-12', '-09', '佐藤', '东京', '日本', '12:04', ''],
  ['JE1AA', 'PM95', '15m', 'SSB', '2026-02-20', 'none', '59', '57', '铃木', '横滨', '日本', '08:21', ''],
  ['JA2AA', 'PM86', '6m', 'CW', '2025-11-20', 'none', '599', '579', '高桥', '大阪', '日本', '10:12', ''],
  ['JR1AA', 'PM96', '10m', 'CW', '2026-02-22', 'none', '599', '579', '田中', '千叶', '日本', '07:40', ''],
  ['DL1AA', 'JO62', '40m', 'CW', '2026-01-11', 'none', '599', '579', 'Hans', '柏林', '德国', '22:40', ''],
  ['DL2AA', 'JO62', '20m', 'SSB', '2026-01-12', 'sent', '59', '55', 'Petra', '柏林', '德国', '16:05', ''],
  ['K1JT', 'FN20', '17m', 'FT8', '2025-12-25', 'confirmed', '-05', '-11', 'Joe', '普林斯顿', '美国', '21:30', ''],
  ['VK2AA', 'QF56', '15m', 'FT8', '2026-03-02', 'none', '-08', '-15', 'Bruce', '悉尼', '澳大利亚', '06:45', ''],
  ['BY1AA', 'OM89', '20m', 'FT8', '2026-03-05', 'confirmed', '-03', '-07', '李明', '北京', '中国', '11:20', ''],
  ['BY1AC', 'OM89EX', '15m', 'FT8', '2026-03-06', 'confirmed', '-05', '-10', '周涛', '天津', '中国', '10:48', ''],
  ['BY4AA', 'OM86', '40m', 'CW', '2026-03-08', 'none', '579', '559', '王强', '济南', '中国', '23:10', ''],
  ['BV2AA', 'PL07', '20m', 'SSB', '2026-02-14', 'sent', '59', '53', '陈伟', '台北', '台湾', '09:15', ''],
  ['HL1AA', 'PM37', '20m', 'FT8', '2026-02-16', 'none', '-10', '-12', 'Kim', '首尔', '韩国', '13:02', ''],
  ['UA9AA', 'MO06', '20m', 'FT8', '2026-01-30', 'confirmed', '-07', '-14', 'Ivan', '叶卡捷琳堡', '俄罗斯', '04:18', ''],
];
S9.GM_SAMPLE = S9.GM_SAMPLE_ROWS.map((r, i) => ({
  id: i + 1,
  callsign: r[0],
  grid: r[1],
  band: r[2],
  mode: r[3],
  date: r[4],
  qsl: r[5],
  rstSent: r[6],
  rstRcvd: r[7],
  name: r[8],
  qth: r[9],
  entity: r[10],
  time: r[11],
  remark: r[12],
}));
/* 板上只演示「地名」这一段需要后端的读数；真实地名由 /api/geocode 返回，板上三处都标「示例地名」。 */
S9.GM_PLACES = {
  OM: '中国 · 华东',
  PM: '日本 · 本州',
  JO: '德国 · 柏林',
  FN: '美国 · 新泽西',
  QF: '澳大利亚 · 新南威尔士',
  PL: '台湾 · 台北',
  MO: '俄罗斯 · 乌拉尔',
};
S9.GM_QSL_TEXT = { confirmed: '已确认', sent: '已寄出', none: '未寄出' };
S9.GM_QSL_TONE = { confirmed: 'green', sent: 'gold', none: '' };

/* ---------- 网格几何：与 ham_web_core::grid 同口径 ---------- */
S9.gmFieldChars = (grid) => {
  const g = String(grid || '').trim().toUpperCase();
  return /^[A-R]{2}/.test(g) ? [g.charCodeAt(0) - 65, g.charCodeAt(1) - 65] : null;
};
S9.gmFieldKey = (grid) => {
  const f = S9.gmFieldChars(grid);
  return f ? `${f[0]}-${f[1]}` : '';
};
S9.gmFieldLabel = (key) => {
  const [fl, fa] = String(key).split('-').map(Number);
  return `${String.fromCharCode(65 + fl)}${String.fromCharCode(65 + fa)}`;
};
S9.gmSquareIndex = (grid) => {
  const g = String(grid || '').trim().toUpperCase();
  const f = S9.gmFieldChars(g);
  if (!f || !/^\d{2}$/.test(g.slice(2, 4))) return null;
  return [f[0] * 10 + Number(g[2]), f[1] * 10 + Number(g[3])];
};
S9.gmSquareLabel = ([sl, sa]) => `${String.fromCharCode(65 + Math.floor(sl / 10))}${String.fromCharCode(65 + Math.floor(sa / 10))}${sl % 10}${sa % 10}`;
/* square 中心 (纬度, 经度)：sl / sa 已是全局 2°×1° 索引，北起、西起。
   与地图上 `(179 - sa) * 2` 的 y 坐标同口径；纬度不能用 90 - sa（会镜像到南半球）。 */
S9.gmSquareCenter = ([sl, sa]) => [sa - 89.5, sl * 2 - 179];
S9.gmFieldCenter = (key) => {
  const [fl, fa] = String(key).split('-').map(Number);
  return [90 - (fa + 0.5) * 10, -180 + (fl + 0.5) * 20];
};
S9.gmGridCenter = (grid) => {
  const g = String(grid || '').trim().toUpperCase();
  if (!/^[A-R]{2}\d{2}([A-X]{2})?$/.test(g)) return null;
  const fl = g.charCodeAt(0) - 65;
  const fa = g.charCodeAt(1) - 65;
  const sl = Number(g[2]);
  const sa = Number(g[3]);
  const sub = g.length === 6;
  const lonSub = sub ? (g.charCodeAt(4) - 65) * (2 / 24) : 0;
  const latSub = sub ? (g.charCodeAt(5) - 65) * (1 / 24) : 0;
  const w = sub ? 2 / 24 : 2;
  const h = sub ? 1 / 24 : 1;
  return {
    lat: -90 + fa * 10 + sa + latSub + h / 2,
    lon: -180 + fl * 20 + sl * 2 + lonSub + w / 2,
    square: `${String.fromCharCode(65 + fl)}${String.fromCharCode(65 + fa)}${sl}${sa}`,
  };
};
S9.gmGridFromLatLon = (lat, lon) => {
  const lonN = Math.min(lon + 180, 360 - 1e-9);
  const latN = Math.min(lat + 90, 180 - 1e-9);
  const fl = Math.floor(lonN / 20);
  const fa = Math.floor(latN / 10);
  const sl = Math.floor((lonN % 20) / 2);
  const sa = Math.floor(latN % 10);
  const subLon = Math.floor((lonN % 2) / (2 / 24));
  const subLat = Math.floor((latN % 1) / (1 / 24));
  return `${String.fromCharCode(65 + fl)}${String.fromCharCode(65 + fa)}${sl}${sa}${String.fromCharCode(65 + subLon)}${String.fromCharCode(65 + subLat)}`;
};
/* 大圆距离与初始方位（km / 度）：与 core 的 distance_bearing 同口径。 */
S9.gmDistanceBearing = (lat1, lon1, lat2, lon2) => {
  const rad = (d) => d * Math.PI / 180;
  const [p1, p2] = [rad(lat1), rad(lat2)];
  const dp = p2 - p1;
  const dl = rad(lon2 - lon1);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  const d = 2 * 6371 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return [d, (Math.atan2(y, x) * 180 / Math.PI + 360) % 360];
};
/* 大圆采样：先按球面插值取经纬度，再把经度连续展开，跨反子午线时不会拉成横贯全图的折线。 */
S9.gmGreatCircle = (from, to, n = 48) => {
  const rad = (d) => d * Math.PI / 180;
  const deg = (r) => r * 180 / Math.PI;
  const v = ([lat, lon]) => [Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat))];
  const a = v(from);
  const b = v(to);
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const out = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    let p;
    if (omega < 1e-6) p = a;
    else {
      const s1 = Math.sin((1 - t) * omega) / Math.sin(omega);
      const s2 = Math.sin(t * omega) / Math.sin(omega);
      p = [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
    }
    out.push([deg(Math.atan2(p[2], Math.hypot(p[0], p[1]))), deg(Math.atan2(p[1], p[0]))]);
  }
  let prev = null;
  return out.map(([lat, lon]) => {
    let lo = lon;
    if (prev !== null) {
      while (lo - prev > 180) lo -= 360;
      while (prev - lo > 180) lo += 360;
    }
    prev = lo;
    return [lat, lo];
  });
};
S9.gmProject = (lon, lat) => [(lon + 180) * 2, (90 - lat) * 2];
/* 晨昏线近似：返回每隔 2° 经度的晨昏纬度和太阳直射点。只服务板上图层，不写回产品。 */
S9.gmTerminator = (now = new Date()) => {
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - start) / 86400000);
  const hours = now.getUTCHours() + now.getUTCMinutes() / 60;
  const rad = (d) => d * Math.PI / 180;
  const dec = -23.44 * Math.cos(rad(360 / 365 * (day + 10)));
  const b = rad(360 / 365 * (day - 81));
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const sunLon = ((12 - hours - eot / 60) * 15 + 540) % 360 - 180;
  const points = [];
  for (let lon = -180; lon <= 180; lon += 2) {
    const lat = Math.atan(-Math.cos(rad(lon - sunLon)) / Math.tan(rad(dec))) * 180 / Math.PI;
    points.push([lon, Math.max(-89.5, Math.min(89.5, lat))]);
  }
  return { dec, sunLon, points };
};

/* ---------- 筛选与派生 ---------- */
S9.GM_FILTER_KEYS = {
  band: 'gmBand', mode: 'gmMode', dxcc: 'gmDxcc', year: 'gmYear', qsl: 'gmQsl', call: 'gmCall',
};
S9.gmValueOf = (root, kind) => root.dataset[S9.GM_FILTER_KEYS[kind]] || '';
S9.gmOptionValue = (text) => String(text).split(' · ')[0];
S9.gmFilterOf = (root) => ({
  band: S9.gmValueOf(root, 'band'),
  mode: S9.gmValueOf(root, 'mode'),
  dxcc: S9.gmValueOf(root, 'dxcc'),
  year: S9.gmValueOf(root, 'year'),
  qsl: S9.gmValueOf(root, 'qsl'),
  call: S9.gmValueOf(root, 'call'),
});
S9.gmMatches = (e, f) => (!f.band || e.band === f.band)
  && (!f.mode || e.mode === f.mode)
  && (!f.dxcc || e.entity === f.dxcc)
  && (!f.year || e.date.slice(0, 4) === f.year)
  && (!f.qsl || e.qsl === f.qsl)
  && (!f.call || e.callsign.includes(f.call));
S9.gmActiveCount = (f) => Object.values(f).filter(Boolean).length;
S9.gmOptions = () => {
  const all = S9.GM_SAMPLE;
  const countBy = (key) => {
    const m = new Map();
    all.forEach((e) => {
      const v = String(e[key] || '');
      if (v) m.set(v, (m.get(v) || 0) + 1);
    });
    return m;
  };
  const bands = countBy('band');
  const modes = countBy('mode');
  const dxcc = countBy('entity');
  const years = countBy('date');
  const bandOptions = ['全部波段', ...S9.GM_BAND_ORDER.filter((b) => bands.has(b)).map((b) => `${b} · ${bands.get(b)}`)];
  const modeOptions = ['全部模式', ...[...modes.keys()].sort().map((m) => `${m} · ${modes.get(m)}`)];
  const dxccOptions = ['全部实体', ...[...dxcc.keys()].sort((a, b) => a.localeCompare(b, 'zh')).map((n) => `${n} · ${dxcc.get(n)}`)];
  const yearMap = new Map();
  all.forEach((e) => {
    const y = e.date.slice(0, 4);
    yearMap.set(y, (yearMap.get(y) || 0) + 1);
  });
  const yearOptions = ['全部年份', ...[...yearMap.keys()].sort().map((y) => `${y} · ${yearMap.get(y)}`)];
  const qslOptions = [
    '全部 QSL',
    `已确认 · ${all.filter((e) => e.qsl === 'confirmed').length}`,
    `已寄出未确认 · ${all.filter((e) => e.qsl === 'sent').length}`,
    `未寄出 · ${all.filter((e) => e.qsl === 'none').length}`,
  ];
  return { bandOptions, modeOptions, dxccOptions, yearOptions, qslOptions };
};
/* 派生：筛选后的行 / field / square / 统计 / 全量猎取。 */
S9.gmDerive = (root) => {
  const f = S9.gmFilterOf(root);
  const rows = S9.GM_SAMPLE.filter((e) => S9.gmMatches(e, f));
  const all = S9.GM_SAMPLE;
  const fields = new Map();
  const squares = new Map();
  rows.forEach((e) => {
    const fk = S9.gmFieldKey(e.grid);
    if (fk) {
      if (!fields.has(fk)) fields.set(fk, { key: fk, label: S9.gmFieldLabel(fk), grids: new Map(), rows: [] });
      const field = fields.get(fk);
      field.grids.set(e.grid, (field.grids.get(e.grid) || 0) + 1);
      field.rows.push(e);
    }
    const sk = S9.gmSquareIndex(e.grid);
    if (sk) {
      const key = sk.join('-');
      if (!squares.has(key)) squares.set(key, { key, index: sk, label: S9.gmSquareLabel(sk), rows: [] });
      squares.get(key).rows.push(e);
    }
  });
  const gridCount = new Set(rows.map((e) => e.grid)).size;
  const dxccCount = new Set(rows.map((e) => e.entity)).size;
  const confirmed = rows.filter((e) => e.qsl === 'confirmed').length;
  const maxField = Math.max(1, ...[...fields.values()].map((x) => x.grids.size));
  const maxSquare = Math.max(1, ...[...squares.values()].map((x) => x.rows.length));

  // 猎取与推荐按全量日志算，和产品一致：面板不随筛选变化。
  const workedSquares = new Set();
  const topMap = new Map();
  all.forEach((e) => {
    const idx = S9.gmSquareIndex(e.grid);
    if (!idx) return;
    const key = idx.join('-');
    workedSquares.add(key);
    topMap.set(key, (topMap.get(key) || 0) + 1);
  });
  const home = S9.gmGridCenter(S9.GM_HOME.grid);
  const homeField = S9.gmFieldKey(S9.GM_HOME.grid);
  const huntDone = [...workedSquares].filter((key) => {
    const [sl, sa] = key.split('-').map(Number);
    return `${Math.floor(sl / 10)}-${Math.floor(sa / 10)}` === homeField;
  }).length;
  const topSquares = [...topMap.entries()].sort((a, b) => {
    const [asl, asa] = a[0].split('-').map(Number);
    const [bsl, bsa] = b[0].split('-').map(Number);
    return b[1] - a[1] || asl - bsl || asa - bsa;
  }).slice(0, 5)
    .map(([key, n]) => ({ key, label: S9.gmSquareLabel(key.split('-').map(Number)), n }));
  const homeSquare = S9.gmSquareIndex(S9.GM_HOME.grid);
  const neighbors = [];
  if (homeSquare) {
    for (let dl = -1; dl <= 1; dl += 1) {
      for (let da = -1; da <= 1; da += 1) {
        if (dl === 0 && da === 0) continue;
        const sl = homeSquare[0] + dl;
        const sa = homeSquare[1] + da;
        if (sl < 0 || sa < 0 || sl >= 180 || sa >= 180) continue;
        const key = `${sl}-${sa}`;
        if (workedSquares.has(key)) continue;
        const [lat, lon] = S9.gmSquareCenter([sl, sa]);
        const [d, b] = S9.gmDistanceBearing(home.lat, home.lon, lat, lon);
        neighbors.push({ key, label: S9.gmSquareLabel([sl, sa]), d, b });
      }
    }
    neighbors.sort((a, b) => a.d - b.d);
  }

  // 通联路径：本台 → 每个通联网格（按网格 + 波段去重），按波段着色；最多 600 条。
  const paths = [];
  const seen = new Set();
  let skipped = 0;
  rows.forEach((e) => {
    const target = S9.gmGridCenter(e.grid);
    if (!target) return;
    const k = `${e.grid}-${e.band}`;
    if (seen.has(k)) return;
    seen.add(k);
    if (paths.length >= 600) { skipped += 1; return; }
    paths.push({
      band: e.band,
      color: S9.GM_BAND_COLOR(e.band),
      title: `${e.callsign} · ${e.grid} · ${e.band}`,
      points: S9.gmGreatCircle([home.lat, home.lon], [target.lat, target.lon], 48),
    });
  });
  const pathBands = [...new Set(paths.map((p) => p.band))].sort((a, b) => S9.GM_BAND_ORDER.indexOf(a) - S9.GM_BAND_ORDER.indexOf(b));
  return {
    f, rows, fields, squares, gridCount, dxccCount, confirmed, maxField, maxSquare,
    allCount: all.length, allGrids: new Set(all.map((e) => e.grid)).size,
    home, homeField, huntDone, worldDone: workedSquares.size, topSquares, neighbors, paths, pathBands, skipped,
  };
};

/* ---------- 地图绘制 ---------- */
S9.gmLevel = (root) => {
  const svg = $('[data-gm-svg]', root);
  const [x, y, w] = (svg ? svg.getAttribute('viewBox') : '0 0 720 360').split(/\s+/).map(Number);
  return w <= 180 ? 'square' : 'field';
};
S9.gmApplyView = (root, svg, x, y, w, h) => {
  const before = S9.gmLevel(root);
  const view = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  root.dataset.gmView = view;
  svg.setAttribute('viewBox', view);
  // 跨过 4× 的阈值时切换热力层级；同一层级内的平移 / 缩放只改 viewBox。
  if (S9.gmLevel(root) !== before) S9.gmDraw(root);
};
S9.gmZoom = (root, dir) => {
  const svg = $('[data-gm-svg]', root);
  if (!svg) return;
  if (dir === 'reset') {
    S9.gmApplyView(root, svg, 0, 0, 720, 360);
    S9.gmDraw(root);
    return;
  }
  const [x, y, w, h] = (svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/).map(Number);
  // 与产品 MapView 的 zoom_in / zoom_out 同档（0.7），4 次进入 4× 阈值。
  const factor = dir === 'out' ? 1 / 0.7 : 0.7;
  const nw = Math.min(720, Math.max(45, w * factor));
  const nh = nw / 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const nx = Math.min(Math.max(0, cx - nw / 2), 720 - nw);
  const ny = Math.min(Math.max(0, cy - nh / 2), 360 - nh);
  S9.gmApplyView(root, svg, nx, ny, nw, nh);
  S9.gmDraw(root);
};
S9.gmPathD = (points) => points.map(([lat, lon], i) => {
  const [x, y] = S9.gmProject(lon, lat);
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ');
S9.gmFieldFill = (n, max) => {
  const r = n / Math.max(1, max);
  if (r <= 0.25) return 0.15;
  if (r <= 0.5) return 0.25;
  if (r <= 0.75) return 0.4;
  return 0.6;
};
S9.gmSquareFill = (rows, max) => {
  const n = rows.length;
  const r = n / Math.max(1, max);
  const confirmed = rows.filter((e) => e.qsl === 'confirmed').length;
  const sent = rows.filter((e) => e.qsl === 'sent').length;
  let color = 'var(--accent)';
  if (confirmed === n) color = 'var(--green)';
  else if (confirmed > 0 || sent > 0) color = 'var(--gold)';
  const opacity = r <= 0.2 ? 0.3 : r <= 0.4 ? 0.5 : r <= 0.6 ? 0.7 : r <= 0.8 ? 0.85 : 1;
  return { color, opacity };
};
S9.gmViewZ = (root) => {
  const svg = $('[data-gm-svg]', root);
  const w = svg ? Number((svg.getAttribute('viewBox') || '0 0 720 360').split(/\s+/)[2]) : 720;
  return Math.min(1, Math.max(0.05, w / 720));
};
S9.gmMapMarkup = (d, root, z) => {
  const fieldLayer = [...d.fields.values()].map((field) => {
    const [fl, fa] = field.key.split('-').map(Number);
    return `<rect class="s9-gm-cell" x="${fl * 40}" y="${(17 - fa) * 20}" width="40" height="20" fill="var(--accent)" fill-opacity="${S9.gmFieldFill(field.grids.size, d.maxField)}"></rect>`;
  }).join('');
  const fieldLabels = [...d.fields.values()].map((field) => {
    const [fl, fa] = field.key.split('-').map(Number);
    return `<text class="s9-gm-field-label s9-mono" x="${fl * 40 + 20}" y="${(17 - fa) * 20 + 10}" text-anchor="middle" dominant-baseline="middle" style="font-size:${(8 * z).toFixed(2)}px">${field.label}</text>`;
  }).join('');
  const squareLayer = [...d.squares.values()].map((square) => {
    const [sl, sa] = square.index;
    const { color, opacity } = S9.gmSquareFill(square.rows, d.maxSquare);
    const confirmed = square.rows.filter((e) => e.qsl === 'confirmed').length;
    const title = `${square.label} · ${square.rows.length} QSO · ${confirmed} 已确认`;
    return `<rect class="s9-gm-cell" x="${sl * 4}" y="${(179 - sa) * 2}" width="4" height="2" fill="${color}" fill-opacity="${opacity}"><title>${escText(title)}</title></rect>`;
  }).join('');
  const hits = S9.gmLevel(root) === 'square'
    ? [...d.squares.values()].map((square) => {
      const [sl, sa] = square.index;
      return `<rect class="s9-gm-hit" data-act="gm-square" data-key="${square.key}" x="${sl * 4}" y="${(179 - sa) * 2}" width="4" height="2" aria-label="${square.label} · ${square.rows.length} 条通联"></rect>`;
    }).join('')
    : [...d.fields.values()].map((field) => {
      const [fl, fa] = field.key.split('-').map(Number);
      return `<rect class="s9-gm-hit" data-act="gm-field" data-key="${field.key}" x="${fl * 40}" y="${(17 - fa) * 20}" width="40" height="20" aria-label="${field.label} · ${field.rows.length} 条通联"></rect>`;
    }).join('');
  return { fieldLayer, fieldLabels, squareLayer, hits };
};
S9.gmQueryDraw = (root) => {
  const input = $('[data-gm-query]', root);
  const out = $('[data-gm-query-out]', root);
  if (!input || !out) return;
  const raw = input.value.trim().toUpperCase();
  const g = S9.gmGridCenter(raw);
  if (!raw) {
    root.dataset.gmQuery = '';
    out.dataset.state = 'empty';
    out.innerHTML = `<b class="s9-mono">—</b><span>输入 4 或 6 位网格码，读出中心经纬度。</span>`;
    input.removeAttribute('aria-invalid');
    return;
  }
  if (!g) {
    root.dataset.gmQuery = '';
    out.dataset.state = 'error';
    out.innerHTML = `<b class="s9-mono">!</b><span class="s9-gm-query-error">无效网格码：需 4 或 6 位（如 OM89 / OM89EW）。</span>`;
    input.setAttribute('aria-invalid', 'true');
    return;
  }
  root.dataset.gmQuery = raw;
  root.dataset.gmQueryLat = g.lat.toFixed(4);
  root.dataset.gmQueryLon = g.lon.toFixed(4);
  const place = S9.GM_PLACES[raw.slice(0, 2)] || '';
  out.dataset.state = 'ok';
  out.innerHTML = `<b class="s9-mono">${raw}</b>
    <span class="s9-gm-query-coord s9-mono">${Math.abs(g.lat).toFixed(4)}°${g.lat >= 0 ? 'N' : 'S'} · ${Math.abs(g.lon).toFixed(4)}°${g.lon >= 0 ? 'E' : 'W'}</span>
    <span class="s9-gm-query-extra">${place
      ? `<span class="s9-gm-query-place">${place}</span><span class="s9-gm-query-sample" data-sample="1">示例地名</span>`
      : '<span class="s9-gm-query-place">地名 —（需 /api/geocode）</span>'}</span>`;
  input.removeAttribute('aria-invalid');
};
S9.gmPointDraw = (root) => {
  const box = $('[data-gm-point]', root);
  if (!box) return;
  const lat = Number(root.dataset.gmPointLat);
  const lon = Number(root.dataset.gmPointLon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || root.dataset.gmPointLat === '') {
    box.dataset.state = 'empty';
    box.innerHTML = `<span class="s9-gm-point-kicker s9-mono">点击反查 / POINT</span><span class="s9-gm-point-copy">点地图任意位置，读出 6 位网格与是否已通联。</span>`;
    return;
  }
  const grid = S9.gmGridFromLatLon(lat, lon);
  const idx = S9.gmSquareIndex(grid);
  const worked = idx ? S9.GM_SAMPLE.some((e) => {
    const other = S9.gmSquareIndex(e.grid);
    return other && other[0] === idx[0] && other[1] === idx[1];
  }) : false;
  box.dataset.state = 'on';
  box.innerHTML = `<span class="s9-gm-point-kicker s9-mono">点击反查 / POINT</span>
    <b class="s9-mono">${grid}</b>
    <span class="s9-gm-point-coord s9-mono">${Math.abs(lat).toFixed(3)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(3)}°${lon >= 0 ? 'E' : 'W'}</span>
    <span class="s9-gm-point-state" data-worked="${worked ? 1 : 0}">${worked ? '已通联' : '未通联'}</span>
    <button type="button" class="s9-gm-point-close" data-act="gm-point-clear" aria-label="收起点击反查">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>`;
};
/* SVG <g> 没有 HTMLElement.hidden 的同名反射，显隐一律走属性，避免「赋值成功但没生效」。 */
S9.gmShow = (el, on) => {
  if (!el) return;
  if (on) el.removeAttribute('hidden');
  else el.setAttribute('hidden', '');
};
/* 一次绘制：读数条 / 地图 / 选中读数 / 猎取条 / 图例 / 页脚提示全部从同一份派生结果来。 */
S9.gmDraw = (root) => {
  if (!root) return;
  const d = S9.gmDerive(root);
  const level = S9.gmLevel(root);
  root.dataset.gmLevel = level;

  // 读数条
  const stat = (name, value) => {
    const el = $(`[data-gm-stat="${name}"]`, root);
    if (el) el.textContent = String(value);
  };
  stat('field', d.fields.size);
  stat('square', d.squares.size);
  stat('grid', d.gridCount);
  stat('dxcc', d.dxccCount);
  stat('qsl', d.confirmed);
  const active = S9.gmActiveCount(d.f);
  const result = $('[data-gm-filter-result]', root);
  if (result) {
    result.innerHTML = active
      ? `<b class="s9-mono">${d.rows.length}</b> / ${d.allCount} 条 · <b class="s9-mono">${d.gridCount}</b> 网格 · ${active} 项筛选`
      : `全部 <b class="s9-mono">${d.allCount}</b> 条 · <b class="s9-mono">${d.gridCount}</b> 网格`;
  }
  const scope = $('[data-gm-scope]', root);
  if (scope) scope.textContent = `统计口径 · 全部 · ${d.allCount} 条`;

  // 地图：放大后标记按视图宽度反缩放，屏幕上保持 8–18px；land 在 SQUARE 层级隐藏，
  // 避免 0.65° 简化边界在 4× 以上变成大色块。
  const z = S9.gmViewZ(root);
  const layers = S9.gmMapMarkup(d, root, z);
  const landG = $('.s9-gm-land-layer', root);
  const labelRoot = $('.s9-gm-labels', root);
  S9.gmShow(landG, level === 'field');
  S9.gmShow(labelRoot, level === 'field');
  const fieldG = $('[data-gm-field-layer]', root);
  const labelG = $('[data-gm-field-labels]', root);
  const squareG = $('[data-gm-square-layer]', root);
  const hitG = $('[data-gm-hits]', root);
  if (fieldG) {
    fieldG.innerHTML = level === 'field' ? layers.fieldLayer : '';
    S9.gmShow(fieldG, level === 'field');
  }
  if (labelG) {
    labelG.innerHTML = level === 'field' ? layers.fieldLabels : '';
    S9.gmShow(labelG, level === 'field');
  }
  if (squareG) {
    squareG.innerHTML = level === 'square' ? layers.squareLayer : '';
    S9.gmShow(squareG, level === 'square');
  }
  if (hitG) hitG.innerHTML = layers.hits;

  // 选中轮廓
  const sel = $('[data-gm-select]', root);
  if (sel) {
    const type = root.dataset.gmSelType;
    const key = root.dataset.gmSel;
    if (type === 'field' && key) {
      const [fl, fa] = key.split('-').map(Number);
      sel.innerHTML = `<rect x="${fl * 40}" y="${(17 - fa) * 20}" width="40" height="20" class="s9-gm-selected" vector-effect="non-scaling-stroke"></rect>`;
      S9.gmShow(sel, true);
    } else if (type === 'square' && key) {
      const [sl, sa] = key.split('-').map(Number);
      sel.innerHTML = `<rect x="${sl * 4}" y="${(179 - sa) * 2}" width="4" height="2" class="s9-gm-selected" vector-effect="non-scaling-stroke"></rect>`;
      S9.gmShow(sel, true);
    } else {
      sel.innerHTML = '';
      S9.gmShow(sel, false);
    }
  }

  // 通联路径（三份平铺，跨反子午线时不断线）
  const pathsG = $('[data-gm-paths]', root);
  if (pathsG) {
    S9.gmShow(pathsG, root.dataset.gmPaths === '1');
    pathsG.innerHTML = root.dataset.gmPaths === '1'
      ? [-720, 0, 720].map((dx) => d.paths.map((p) => `<path d="${S9.gmPathD(p.points)}" fill="none" stroke="${p.color}" stroke-width="1.2" opacity=".7" vector-effect="non-scaling-stroke" transform="translate(${dx} 0)"><title>${escText(p.title)}</title></path>`).join('')).join('')
      : '';
  }

  // 查询十字
  const cross = $('[data-gm-cross]', root);
  if (cross) {
    const lat = Number(root.dataset.gmQueryLat);
    const lon = Number(root.dataset.gmQueryLon);
    if (root.dataset.gmQuery && Number.isFinite(lat) && Number.isFinite(lon)) {
      const [x, y] = S9.gmProject(lon, lat);
      cross.innerHTML = `<g class="s9-gm-cross" vector-effect="non-scaling-stroke" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)})">
        <circle r="9" fill="none" stroke-width="2"></circle>
        <line x1="-13" y1="0" x2="13" y2="0" stroke-width="2"></line>
        <line x1="0" y1="-13" x2="0" y2="13" stroke-width="2"></line>
      </g>`;
      S9.gmShow(cross, true);
    } else {
      cross.innerHTML = '';
      S9.gmShow(cross, false);
    }
  }

  // 点击反查标记（与下方读数条同一份坐标）
  const pointSeg = $('[data-gm-point-seg]', root);
  if (pointSeg) {
    const lat = Number(root.dataset.gmPointLat);
    const lon = Number(root.dataset.gmPointLon);
    if (root.dataset.gmPointLat !== '' && Number.isFinite(lat) && Number.isFinite(lon)) {
      const [x, y] = S9.gmProject(lon, lat);
      pointSeg.innerHTML = `<g class="s9-gm-pointmark" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)})" vector-effect="non-scaling-stroke">
        <circle r="3"></circle><circle r="8" fill="none" stroke-width="1.2"></circle></g>`;
      S9.gmShow(pointSeg, true);
    } else {
      pointSeg.innerHTML = '';
      S9.gmShow(pointSeg, false);
    }
  }

  // 本台标记
  const homeG = $('[data-gm-home]', root);
  if (homeG && d.home) {
    const [x, y] = S9.gmProject(d.home.lon, d.home.lat);
    homeG.innerHTML = `<g class="s9-gm-home" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)})" vector-effect="non-scaling-stroke">
      <circle r="6" fill="none" stroke-width="2"></circle><circle r="2" class="s9-gm-home-dot"></circle>
      <title>本台网格 ${S9.GM_HOME.grid}</title></g>`;
  }

  // 灰线
  const grayG = $('[data-gm-grayline]', root);
  if (grayG) {
    S9.gmShow(grayG, root.dataset.gmGrayline === '1');
    if (root.dataset.gmGrayline === '1') {
      const term = S9.gmTerminator(new Date());
      const points = term.points.map(([lon, lat]) => {
        const [x, y] = S9.gmProject(lon, lat);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      const night = term.dec >= 0
        ? `${points} 360,360 0,360`
        : `0,0 360,0 ${points}`;
      const sun = S9.gmProject(term.sunLon, term.dec);
      grayG.innerHTML = `<polygon class="s9-gm-night" points="${night}"></polygon>
        <polyline class="s9-gm-terminator" points="${points}" fill="none" vector-effect="non-scaling-stroke"></polyline>
        <circle class="s9-gm-sun" cx="${sun[0].toFixed(1)}" cy="${sun[1].toFixed(1)}" r="3.2"></circle>
        <title>晨昏线（按当前时刻近似）</title>`;
    }
  }

  // 选中读数
  const rail = $('[data-gm-rail]', root);
  if (rail) {
    const type = root.dataset.gmSelType;
    const key = root.dataset.gmSel;
    let field = null;
    let square = null;
    if (type === 'field' && key) {
      field = d.fields.get(key) || { key, label: S9.gmFieldLabel(key), grids: new Map(), rows: [] };
    }
    if (type === 'square' && key) {
      const idx = key.split('-').map(Number);
      square = d.squares.get(key) || { key, index: idx, label: S9.gmSquareLabel(idx), rows: [] };
    }
    rail.dataset.state = field || square ? 'locked' : 'ready';
    const head = $('[data-gm-rail-head]', rail);
    if (head) {
      head.innerHTML = `<span class="s9-gm-rail-kicker s9-mono">当前读数 / READOUT</span>
        <span class="s9-gm-rail-state s9-mono" data-state="${field || square ? 'locked' : 'ready'}">${field ? 'FIELD' : square ? 'SQUARE' : 'READY'}</span>`;
    }
    const body = $('[data-gm-rail-body]', rail);
    if (body) {
      if (!field && !square) {
        body.innerHTML = `<div class="s9-gm-prompt">
          <span class="s9-gm-prompt-icon" aria-hidden="true">${F.iconSvg('grid', { className: 's9-ico' })}</span>
          <p class="s9-gm-prompt-title">选一格看读数</p>
          <p class="s9-gm-prompt-copy">点地图上的 field（20°×10°）看它包含的网格；放大到 4× 后点 square（2°×1°）看逐条 QSO。</p>
          <span class="s9-gm-prompt-hint s9-mono">FIELD ${d.fields.size} · SQUARE ${d.squares.size} · QSO ${d.rows.length}</span>
        </div>`;
      } else if (field) {
        const grids = [...field.grids.entries()].sort((a, b) => a[0].localeCompare(b[0]));
        body.innerHTML = `<div class="s9-gm-readout">
          <div class="s9-gm-readout-top">
            <span class="s9-gm-big s9-mono">${field.label}</span>
            <div class="s9-gm-readout-meta">
              <span class="s9-gm-readout-label">FIELD · 20°×10°</span>
              <span class="s9-gm-readout-count s9-mono">${grids.length} 个网格 · ${field.rows.length} QSO</span>
            </div>
            <button type="button" class="s9-gm-rail-close" data-act="gm-close-sel" aria-label="收起选中读数">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>
          </div>
          <div class="s9-gm-bar" aria-hidden="true"><i style="width:${Math.max(2, Math.round(grids.length / d.maxField * 100))}%"></i></div>
          <p class="s9-gm-detail">${grids.length
            ? (level === 'square'
              ? '当前视图已在 SQUARE 层级；点地图上的方格看逐条 QSO。'
              : '本 field 内已通联 ' + grids.length + ' 个网格；方格明细需要放大到 square 层级。')
            : '当前筛选下这个 field 没有记录；换一组筛选或清空呼号搜索。'}</p>
          <div class="s9-gm-chip-list">${grids.map(([g, n]) => `<span class="s9-gm-chip s9-mono">${g}<i>${n}</i></span>`).join('')}</div>
          <div class="s9-gm-rail-foot-note"><span>${level === 'square' ? '点地图上的方格' : '点击 + 放大到 4×'}</span><span class="s9-mono">${level === 'square' ? 'L2' : 'L1 → L2'}</span></div>
        </div>`;
      } else if (square) {
        const rows = [...square.rows].sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
        const confirmed = rows.filter((e) => e.qsl === 'confirmed').length;
        const [lat, lon] = S9.gmSquareCenter(square.index);
        const [dist, bearing] = S9.gmDistanceBearing(d.home.lat, d.home.lon, lat, lon);
        const rowsHtml = rows.map((e) => {
          const qsl = S9.GM_QSL_TEXT[e.qsl];
          const tone = S9.GM_QSL_TONE[e.qsl];
          return `<div class="s9-gm-qso" title="${escText(`${e.time || '—'} UTC · ${e.remark || '无备注'}`)}">
            <div class="s9-gm-qso-top">
              <b class="s9-mono">${e.callsign}</b>
              <span class="s9-gm-qso-band s9-mono" style="--bc:${S9.GM_BAND_COLOR(e.band)}">${e.band}</span>
              <span class="s9-gm-qso-mode">${e.mode}</span>
              <span class="s9-gm-qso-qsl" data-tone="${tone}">${qsl}</span>
            </div>
            <div class="s9-gm-qso-sub s9-mono">${e.grid} · RST ${e.rstSent}/${e.rstRcvd} · ${e.date}</div>
            <div class="s9-gm-qso-sub s9-gm-qso-muted">${e.name} · ${e.qth} · ${e.entity} · ${e.time} UTC</div>
          </div>`;
        }).join('');
        body.innerHTML = `<div class="s9-gm-readout">
          <div class="s9-gm-readout-top">
            <span class="s9-gm-big s9-mono">${square.label}</span>
            <div class="s9-gm-readout-meta">
              <span class="s9-gm-readout-label">SQUARE · 2°×1°</span>
              <span class="s9-gm-readout-count s9-mono">${rows.length} QSO · ${confirmed} 已确认</span>
            </div>
            <button type="button" class="s9-gm-rail-close" data-act="gm-close-sel" aria-label="收起选中读数">${F.iconSvg('close', { className: 's9-ico-inline' })}</button>
          </div>
          <div class="s9-gm-bar" aria-hidden="true"><i style="width:${Math.max(2, Math.round(rows.length / d.maxSquare * 100))}%"></i></div>
          <p class="s9-gm-detail s9-mono">距本台 ${dist.toFixed(0)} km · 方位 ${bearing.toFixed(0)}°</p>
          ${rows.length ? `<div class="s9-gm-qso-list">${rowsHtml}</div>` : '<p class="s9-gm-detail">当前筛选下这个 square 没有记录。</p>'}
          <div class="s9-gm-rail-foot-note"><span>QSL 来自日志</span><span class="s9-mono">${S9.GM_HOME.grid} → ${square.label}</span></div>
        </div>`;
      }
    }
  }

  // 猎取条
  const hunt = $('[data-gm-hunt]', root);
  if (hunt) {
    hunt.innerHTML = `<div class="s9-gm-hunt-block">
        <div class="s9-gm-hunt-head"><span>本台 FIELD 猎取</span><b class="s9-mono">${S9.gmFieldLabel(d.homeField)}</b></div>
        <div class="s9-gm-hunt-value s9-mono">${d.huntDone} <i>/ 100</i></div>
        <div class="s9-gm-bar" aria-hidden="true"><i style="width:${Math.max(1, d.huntDone)}%"></i></div>
        <p class="s9-gm-hunt-note">本台格 ${S9.GM_HOME.grid} 所在 field 的 square 覆盖</p>
      </div>
      <div class="s9-gm-hunt-block">
        <div class="s9-gm-hunt-head"><span>全球 SQUARE 猎取</span><b class="s9-mono">32400</b></div>
        <div class="s9-gm-hunt-value s9-mono">${d.worldDone} <i>/ 32400</i></div>
        <div class="s9-gm-bar" aria-hidden="true"><i style="width:${Math.max(1, d.worldDone / 32400 * 100)}%"></i></div>
        <p class="s9-gm-hunt-note">${(d.worldDone / 32400 * 100).toFixed(2)}% · 2°×1° 全球方格</p>
      </div>
      <div class="s9-gm-hunt-block">
        <div class="s9-gm-hunt-head"><span>通联最多 SQUARE</span><b class="s9-mono">TOP 5</b></div>
        <div class="s9-gm-chip-list">${d.topSquares.map((s) => `<span class="s9-gm-chip s9-mono">${s.label}<i>×${s.n}</i></span>`).join('')}</div>
        <p class="s9-gm-hunt-note">全量日志，不随筛选变化</p>
      </div>
      <div class="s9-gm-hunt-block">
        <div class="s9-gm-hunt-head"><span>邻近未通联</span><b class="s9-mono">${d.neighbors.length}</b></div>
        <div class="s9-gm-chip-list">${d.neighbors.map((n) => `<button type="button" class="s9-gm-chip s9-gm-chip-btn s9-mono" data-act="gm-nearby" data-key="${n.key}" title="${n.d.toFixed(0)} km">${n.label} ${n.b.toFixed(0)}°</button>`).join('')}</div>
        <p class="s9-gm-hunt-note">点一格把地图居中到它</p>
      </div>`;
  }

  // 图例
  const legend = $('[data-gm-legend]', root);
  if (legend) {
    legend.innerHTML = `<span class="s9-gm-legend-item"><span>密度</span><span class="s9-gm-density" aria-hidden="true"><i style="--o:.15"></i><i style="--o:.3"></i><i style="--o:.5"></i><i style="--o:.7"></i><i style="--o:1"></i></span><span>低 → 高</span></span>
      <span class="s9-gm-legend-item"><i class="s9-gm-key s9-gm-key--green"></i>QSL 已确认</span>
      <span class="s9-gm-legend-item"><i class="s9-gm-key s9-gm-key--gold"></i>QSL 已寄出</span>
      <span class="s9-gm-legend-item"><i class="s9-gm-key s9-gm-key--home"></i>本台 ${S9.GM_HOME.grid}</span>
      <span class="s9-gm-legend-item"><i class="s9-gm-key s9-gm-key--cross"></i>查询位置</span>
      ${root.dataset.gmGrayline === '1' ? '<span class="s9-gm-legend-item"><i class="s9-gm-key s9-gm-key--gold"></i>晨昏线 · 太阳直射点</span>' : ''}
      ${root.dataset.gmPaths === '1' && d.pathBands.length ? `<span class="s9-gm-legend-item s9-gm-legend-paths"><span>路径</span>${d.pathBands.map((b) => `<span class="s9-gm-legend-band"><i style="--bc:${S9.GM_BAND_COLOR(b)}"></i>${b}</span>`).join('')}${d.skipped ? `<span>${d.skipped} 条未绘制</span>` : ''}</span>` : ''}
      <span class="s9-gm-legend-hint">滚轮 / 双指缩放 · 拖拽平移 · 双击复位</span>`;
  }

  // 脚注
  const foot = $('[data-gm-foot]', root);
  if (foot) {
    if (!S9.GM_SAMPLE.length) {
      foot.textContent = '暂无日志网格记录，地图仅展示查询标记；在「通联日志」添加带网格的记录后展示通联分布。';
    } else if (!d.rows.length) {
      foot.textContent = '当前筛选没有命中：换一个波段 / 模式 / 年份，或清空呼号搜索，再读地图与猎取进度。';
    } else {
      foot.textContent = '点击地图上的 field（大格）展开网格；放大到 4× 后点 square 查看 QSO 明细。色块深浅表示通联密度，绿色 / 金色表示 QSL 状态，红色十字为查询位置。';
    }
  }

  // 图层开关与层级
  $$('[data-act="gm-layer"]', root).forEach((btn) => {
    const on = root.dataset[btn.dataset.stateKey] === '1';
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('aria-checked', String(on));
  });
  const levelLabel = $('[data-gm-level]', root);
  if (levelLabel) {
    const fieldCount = d.fields.size;
    const squareCount = d.squares.size;
    levelLabel.innerHTML = level === 'field'
      ? `<b class="s9-mono">L1 · FIELD</b><span>20°×10° · ${fieldCount} 个 field</span>`
      : `<b class="s9-mono">L2 · SQUARE</b><span>2°×1° · ${squareCount} 个 square</span>`;
  }
  const levelHud = $('[data-gm-level-hud]', root);
  if (levelHud) {
    levelHud.innerHTML = level === 'field'
      ? '<b>L1 · FIELD</b><span>20°×10°</span>'
      : '<b>L2 · SQUARE</b><span>2°×1°</span>';
  }
  const zoomHint = $('[data-gm-zoom-hint]', root);
  if (zoomHint) {
    zoomHint.textContent = level === 'field' ? '再放大到 4× 切到 SQUARE' : '缩小到 4× 以下回到 FIELD';
  }
  S9.gmPointDraw(root);
};
/* 过滤选择：pk 弹层选中后回写本板状态（触发器仍由 pk-opt 更新文案）。 */
S9.gmPick = (root, kind, raw) => {
  const text = S9.gmOptionValue(raw);
  const all = { band: '全部波段', mode: '全部模式', dxcc: '全部实体', year: '全部年份', qsl: '全部 QSL' };
  const value = text === all[kind] ? '' : text;
  if (kind === 'qsl') {
    root.dataset.gmQsl = value === '已确认' ? 'confirmed' : value === '已寄出未确认' ? 'sent' : value === '未寄出' ? 'none' : '';
  } else {
    root.dataset[S9.GM_FILTER_KEYS[kind]] = value;
  }
  S9.gmDraw(root);
};

/* ---------- 页面 ---------- */
S9.B.pg_grid_map = () => {
  const contract = S9.routeDataContract('/grid-map', 'toolMap');
  const opts = S9.gmOptions();
  const d = {
    grids: new Set(S9.GM_SAMPLE.map((e) => e.grid)).size,
    fields: new Set(S9.GM_SAMPLE.map((e) => S9.gmFieldKey(e.grid))).size,
    squares: new Set(S9.GM_SAMPLE.map((e) => S9.gmSquareIndex(e.grid)).filter(Boolean).map((idx) => idx.join('-'))).size,
    dxcc: new Set(S9.GM_SAMPLE.map((e) => e.entity)).size,
    qso: S9.GM_SAMPLE.length,
    qsl: S9.GM_SAMPLE.filter((e) => e.qsl === 'confirmed').length,
  };

  const head = `<div class="s9-gm-head" ${S9.attrI(1)}>
    <div class="s9-gm-head-main">
      <span class="s9-gm-kicker s9-mono">LOGBOOK / GRID CHART</span>
      <div class="s9-gm-title-row">
        <h2 class="s9-h s9-gm-title">网格地图</h2>
        <span class="s9-gm-head-count s9-mono">已通联 ${d.grids} 个网格 · ${d.fields} field · ${d.squares} square</span>
      </div>
      <p class="s9-gm-sub">Maidenhead 网格定位 · 查询与已通联分布：一个输入读出中心与地图位置，点 field / square 看网格与 QSO。</p>
      <p class="s9-gm-scope">本页只读日志里的网格与统计口径；录入、QSL 状态在通联日志里维护。板上为 ${d.qso} 条示例快照，读数全部由快照派生。</p>
    </div>
    <div class="s9-gm-head-side">
      <div class="s9-row">${F.tag('SIG · MAP', { tone: 'blue' })}${F.tag('LOCAL · 日志')}${F.tag('示例快照', { tone: 'gold' })}</div>
      <p class="s9-gm-head-note">${d.qso} 条 QSO · ${d.grids} 网格 · ${d.qsl} QSL 已确认</p>
    </div>
  </div>`;

  const queryRow = `<div class="s9-gm-tools">
    <div class="s9-gm-query">
      <label class="s9-gm-query-label s9-label" for="gm-query">网格查询 / LOCATOR</label>
      <div class="s9-gm-query-line">
        ${F.input({
          id: 'gm-query',
          placeholder: '如 OM89 / OM89EW',
          ariaLabel: '输入 Maidenhead 网格码',
          value: 'PM95',
          extra: 'maxlength="6" autocomplete="off" spellcheck="false" data-gm-query="1" aria-describedby="gm-query-error"',
        })}
        ${F.btn('定位', { variant: 'accent', act: 'gm-query', noArrow: true, className: 's9-gm-locate', data: { focus: '1' }, extra: 'aria-label="把地图定位到输入的网格"' })}
        <div class="s9-gm-query-out" data-gm-query-out data-state="ok" id="gm-query-error" role="status" aria-live="polite"></div>
      </div>
    </div>
  </div>
  <div class="s9-gm-filter">
    <span class="s9-gm-filter-label s9-label">筛选 / FILTER</span>
    ${F.input({
      id: 'gm-callsign',
      placeholder: '呼号搜索',
      ariaLabel: '呼号搜索',
      extra: 'autocomplete="off" spellcheck="false" data-gm-callsign="1"',
    })}
    ${F.select({ id: 'gm-f-band', label: '波段筛选', value: '全部波段', options: opts.bandOptions, extra: 'data-gm-filter="band"' })}
    ${F.select({ id: 'gm-f-mode', label: '模式筛选', value: '全部模式', options: opts.modeOptions, extra: 'data-gm-filter="mode"' })}
    ${F.select({ id: 'gm-f-dxcc', label: 'DXCC 筛选', value: '全部实体', options: opts.dxccOptions, extra: 'data-gm-filter="dxcc"' })}
    ${F.select({ id: 'gm-f-year', label: '年份筛选', value: '全部年份', options: opts.yearOptions, extra: 'data-gm-filter="year"' })}
    ${F.select({ id: 'gm-f-qsl', label: 'QSL 筛选', value: '全部 QSL', options: opts.qslOptions, extra: 'data-gm-filter="qsl"' })}
    <span class="s9-gm-filter-result" data-gm-filter-result></span>
  </div>
  <div class="s9-gm-layers">
    <span class="s9-gm-layers-label s9-label">图层 / LAYERS</span>
    <button type="button" class="s9-gm-layer" data-act="gm-layer" data-state-key="gmGrayline" data-on="0" role="switch" aria-checked="false" aria-label="晨昏线图层">
      <span class="s9-gm-layer-lamp" aria-hidden="true"></span>灰线
    </button>
    <button type="button" class="s9-gm-layer" data-act="gm-layer" data-state-key="gmPaths" data-on="1" role="switch" aria-checked="true" aria-label="通联路径图层">
      <span class="s9-gm-layer-lamp" aria-hidden="true"></span>通联路径
    </button>
    <span class="s9-gm-layers-sep" aria-hidden="true"></span>
    <span class="s9-gm-level" data-gm-level></span>
    <span class="s9-gm-zoom-hint" data-gm-zoom-hint></span>
    <span class="s9-gm-layers-scope" data-gm-scope></span>
  </div>`;

  const stats = `<div class="s9-gm-stats">
    <div class="s9-gm-stat"><span>FIELD</span><b class="s9-mono" data-gm-stat="field">—</b><i>20°×10°</i></div>
    <div class="s9-gm-stat"><span>SQUARE</span><b class="s9-mono" data-gm-stat="square">—</b><i>2°×1°</i></div>
    <div class="s9-gm-stat"><span>网格</span><b class="s9-mono" data-gm-stat="grid">—</b><i>完整网格码</i></div>
    <div class="s9-gm-stat"><span>DXCC</span><b class="s9-mono" data-gm-stat="dxcc">—</b><i>实体</i></div>
    <div class="s9-gm-stat"><span>QSL</span><b class="s9-mono" data-gm-stat="qsl">—</b><i>已确认条数</i></div>
    <div class="s9-gm-stats-actions">
      ${F.btn('导出 SVG', { variant: 'outline', small: true, act: 'gm-export', noArrow: true })}
      ${F.btn('复制摘要', { variant: 'outline', small: true, act: 'gm-copy', noArrow: true })}
    </div>
  </div>`;

  const land = Object.entries(S9.ZONE_SHAPE_DATA || {}).map(([, dPath]) => `<path class="s9-gm-land" d="${dPath}"></path>`).join('');
  const graticule = [];
  for (let lon = -180; lon <= 180; lon += 20) {
    const x = ((lon + 180) * 2).toFixed(1);
    graticule.push(`<line x1="${x}" y1="0" x2="${x}" y2="360" class="s9-gm-gridline"></line>`);
  }
  for (let lat = -80; lat <= 80; lat += 10) {
    const y = ((90 - lat) * 2).toFixed(1);
    graticule.push(`<line x1="0" y1="${y}" x2="720" y2="${y}" class="s9-gm-gridline"></line>`);
  }
  const ticks = [-180, -120, -60, 0, 60, 120, 180].map((lon) => {
    const x = ((lon + 180) * 2).toFixed(1);
    const dir = lon < 0 ? 'W' : lon > 0 ? 'E' : '';
    return `<text x="${x}" y="356" text-anchor="${lon === -180 ? 'start' : lon === 180 ? 'end' : 'middle'}" class="s9-gm-tick s9-mono">${Math.abs(lon)}°${dir}</text>`;
  }).join('');
  const latTicks = [60, 30, 0, -30, -60].map((lat) => {
    const y = ((90 - lat) * 2).toFixed(1);
    const dir = lat < 0 ? 'S' : lat > 0 ? 'N' : '';
    return `<text x="5" y="${y}" text-anchor="start" class="s9-gm-tick s9-mono">${Math.abs(lat)}°${dir}</text>`;
  }).join('');
  const continents = [
    ['亚洲', 95, 48], ['欧洲', 18, 55], ['非洲', 20, 2],
    ['北美洲', -100, 48], ['南美洲', -58, -12], ['大洋洲', 133, -25],
  ].map(([name, lon, lat]) => {
    const [x, y] = S9.gmProject(lon, lat);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" class="s9-gm-continent">${name}</text>`;
  }).join('');

  const map = `<div class="s9-gm-map-panel">
    <div class="s9-gm-map" data-gm-map>
      <svg class="s9-gm-svg" data-gm-svg viewBox="0 0 720 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label="已通联网格地图：等距圆柱投影，field / square 两级热力，可缩放、平移与点选">
        <rect x="0" y="0" width="720" height="360" class="s9-gm-ocean"></rect>
        <g class="s9-gm-land-layer" aria-hidden="true">${land}</g>
        <g class="s9-gm-graticule" aria-hidden="true">${graticule.join('')}
          <line x1="0" y1="180" x2="720" y2="180" class="s9-gm-gridline s9-gm-gridline--strong"></line>
          <line x1="360" y1="0" x2="360" y2="360" class="s9-gm-gridline s9-gm-gridline--strong"></line>
        </g>
        <g data-gm-grayline hidden aria-hidden="true"></g>
        <g data-gm-paths aria-hidden="true"></g>
        <g data-gm-field-layer aria-hidden="true"></g>
        <g data-gm-square-layer aria-hidden="true"></g>
        <g data-gm-field-labels aria-hidden="true"></g>
        <g class="s9-gm-labels" aria-hidden="true">${continents}</g>
        <g class="s9-gm-axis" aria-hidden="true">${ticks}${latTicks}</g>
        <g data-gm-home aria-hidden="true"></g>
        <g data-gm-select aria-hidden="true" hidden></g>
        <g data-gm-cross aria-hidden="true" hidden></g>
        <g data-gm-point-seg aria-hidden="true" hidden></g>
        <g data-gm-hits></g>
      </svg>
      <div class="s9-gm-hud">
        <div class="s9-gm-hud-level"><span class="s9-gm-led" aria-hidden="true"></span><span class="s9-mono" data-gm-level-hud><b>L1 · FIELD</b></span></div>
        <div class="s9-gm-hud-zoom" role="group" aria-label="地图缩放">
          ${F.btn('+', { variant: 'outline', icon: true, xs: true, act: 'gm-zoom', data: { dir: 'in' }, noArrow: true, extra: 'aria-label="放大"' })}
          ${F.btn('−', { variant: 'outline', icon: true, xs: true, act: 'gm-zoom', data: { dir: 'out' }, noArrow: true, extra: 'aria-label="缩小"' })}
          ${F.btn('⤢', { variant: 'outline', icon: true, xs: true, act: 'gm-zoom', data: { dir: 'reset' }, noArrow: true, extra: 'aria-label="重置视图"' })}
        </div>
      </div>
      <div class="s9-gm-coords s9-mono" data-gm-coord><span>光标</span><b>—</b></div>
      <div class="s9-gm-tip" data-gm-tip hidden><b data-gm-tip-name></b><span class="s9-mono" data-gm-tip-meta></span></div>
    </div>
    <div class="s9-gm-point" data-gm-point role="status" aria-live="polite"></div>
  </div>`;

  const rail = `<aside class="s9-gm-rail" data-gm-rail data-state="locked" aria-label="当前读数">
    <div class="s9-gm-rail-head" data-gm-rail-head></div>
    <div class="s9-gm-rail-body" data-gm-rail-body></div>
    <div class="s9-gm-rail-foot"><span>本台 ${S9.GM_HOME.grid}</span><span class="s9-mono">logbook → 网格</span></div>
  </aside>`;

  const consolePanel = `${F.panel('', '', `
    <div class="s9-gm-console-head">
      <div>
        <span class="s9-gm-console-kicker s9-mono">网格台 / GRID PLOTTER</span>
        <h3 class="s9-gm-console-title">一张图，三处读数</h3>
      </div>
      <div class="s9-gm-console-meta">
        ${F.tag(`${d.qso} 条示例 QSO`)}
        ${F.tag(`${d.grids} 网格`, { tone: 'blue' })}
        ${F.tag('示例 · PM95', { tone: 'gold' })}
      </div>
    </div>
    ${queryRow}
    ${stats}
    <div class="s9-gm-work">${map}${rail}</div>
    <div class="s9-gm-legend" data-gm-legend></div>
    <div class="s9-gm-hunt" data-gm-hunt></div>
    <p class="s9-gm-foot" data-gm-foot></p>
  `, { className: 's9-gm-console', rawBody: true, attrs: `${S9.attrI(2)}` })}`;

  const after = `${F.panel('', '', `
    <div class="s9-gm-after-body">
      <p>${F.iconSvg('info', { className: 's9-ico-inline' })} <span>网格地图未登记 <span class="s9-mono">topic_quiz::TOPIC_TOPS</span>，也没有 <span class="s9-mono">related::RELATED</span> 条目：产品页尾没有自测，也没有相关主题。</span></p>
      <p class="s9-gm-after-note">这不是省略：本页的能力全部集中在网格台里，页尾不复制知识条目。相邻专题见「网格定位」（/grid）与「通联日志」（/log），由用户从站内导航进入，不在本页强行追加。</p>
    </div>
  `, { className: 's9-gm-after', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 本页 0 块') })}`;

  const states = `${F.panel('', '', `
    <div class="s9-gm-states-body">
      ${F.table(
        ['状态', '触发', '地图', '选中读数', '文案 / 动作'],
        [
          ['默认', '首次进入', 'field 热力 + 查询十字 + 路径', '提示「选一格看读数」', '不预选 field / square；路径默认读上次筛选'],
          ['查询命中', '输入 4 / 6 位网格', '十字落在网格中心', '保持不变', '中心经纬度 + 地名；地名由 /api/geocode 返回'],
          ['查询无效', '位数 / 字母不合法', '十字隐藏', '保持不变', '输入框 aria-invalid + 内联错误句'],
          ['选中 FIELD', '点 20°×10° 大格', '选中格蓝框，其余热力不变', '大号 field + 网格清单', '清单不可点；提示放大到 square'],
          ['选中 SQUARE', '放大到 4× 后点 2°×1° 格', '选中格蓝框', '大号 square + QSO 行', '含 RST / 日期 / DXCC / QSL 与距本台方位'],
          ['点击反查', '点地图任意位置', '选中与热力不变', '不受影响', '地图下方条：6 位网格 + 已通联 / 未通联'],
          ['空日志', 'logbook 无记录', '只画查询十字与本台', '「暂无日志网格记录」', '不画假热力、不补 0；猎取条保持 0'],
          ['无本台网格', 'station-info 无网格', '不画本台与路径', '正常', '路径开关禁用；提示先填本台网格'],
          ['筛选为空', '筛选组合无命中', '热力清空，field / square 计数 0', '保留上一次选中', '读数条显示 0 / 全部；不弹错误'],
        ],
        { density: 'compact' },
      )}
      ${F.note('状态矩阵是设计板示意；产品由 logbook / station-info / LoadState 进入对应状态，不伪造读数。板上预填 PM95 与 PM field 选中只用于展示，产品首次进入为未选。')}
    </div>
  `, { className: 's9-gm-states-panel', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '默认 · 查询 · 选中 · 反查 · 空日志 · 无本台网格 · 筛选为空') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-gm-contract-body">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          ['主要数据', contract.items.join(' / '), contract.source, '本地日志 · 地名需后端'],
          ['空态策略', contract.empty, '缺数据不补 0 / 不补哈希值', '必须保持空态'],
          ['板上读数', `${d.qso} 条 QSO → ${d.grids} 网格 / ${d.fields} field / ${d.squares} square / ${d.dxcc} DXCC / ${d.qsl} QSL`, '示例日志快照 · 全部派生', '示例样本'],
          ['图形与读数', 'field / square 热力、路径、猎取进度全部由同一份快照算出', '不预置计数', '可复核'],
          ...contract.rows.filter((r) => !['主要数据', '空态策略', '图形与读数'].includes(r[0])).map((r) => [
            F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]),
        ],
        { density: 'compact' },
      )}
      ${F.note(contract.note)}
      ${F.note(`板上 ${d.fields} 个 field / ${d.squares} 个 square / ${d.dxcc} 个 DXCC / ${d.qsl} 条 QSL 已确认全部由 ${d.qso} 条快照派生；查询地名与晨昏线在图内另标「示例地名」/「按当前时刻近似」。`)}
    </div>
  `, { className: 's9-gm-contract', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-gm-family-body">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 网格台（查询 / 筛选 / 图层 / 读数条 / 地图 + 读数 / 猎取）→ 页尾'],
        ['组件规范', 'F.panel · F.panelHead · F.btn · F.select · F.input · F.tag · F.table · F.iconSvg'],
        ['差异清单', '本页 = 已通联网格热力 + 猎取；/grayline 是晨昏线，/dxcc-map 是奖状着色，/zone-map 是分区，/stats 是统计表。'],
        ['覆盖路由', '/grid-map · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-gm-family', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MAP', 'toolMap 族 · 地图与空间') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gm-page" data-gm-root data-gm-level="field" data-gm-sel-type="field" data-gm-sel="15-12"
    data-gm-query="PM95" data-gm-query-lat="35.5" data-gm-query-lon="139"
    data-gm-grayline="0" data-gm-paths="1" data-gm-view="0 0 720 360"
    data-gm-band="" data-gm-mode="" data-gm-dxcc="" data-gm-year="" data-gm-qsl="" data-gm-call="">
    ${head}
    ${consolePanel}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};

/* 页面首次渲染后补一次派生绘制（地图 / 读数 / 猎取都依赖 DOM）。 */
S9.gmMount = (root = $('[data-gm-root]')) => {
  if (!root) return;
  S9.gmQueryDraw(root);
  S9.gmDraw(root);
};
