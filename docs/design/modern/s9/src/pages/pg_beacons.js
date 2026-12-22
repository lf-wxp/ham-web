/* S9 CONSOLE · s9/src/pages/pg_beacons.js · 国际信标网络（/beacons）页面级板
   功能基线：crates/app/src/pages/beacons/pixel.rs（原 beacons.rs）
   + crates/core/src/beacons.rs::{BEACONS, BEACON_BANDS, DASH_POWERS, SLOT_SECS, CYCLE_SECS, beacon_slot}
   + 路由外壳：本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加自测与相关主题。
   版面：页头（身份 + 轮询结构）→ 01 当前时隙（轮转盘 + 时隙进度）
        → 02 轮询表（18 台）→ 03 五波段 → 04 信号格式（功率阶梯）
        → 05 怎么看（3 条）→ 06 精度说明
        → 版式状态 / 数据契约 / 族级参考。

   18 台信标、5 个波段与 4 级递减功率都是 crates/core 的逐字快照；轮转盘、时隙进度、
   序号、结构读数与功率阶梯只服务扫读，原文整句仍在每条里。
   设计板冻结在 06:24:13 UTC（第 02 时隙第 3 秒）：产品页每秒刷新本机 UTC 时钟与时隙高亮，
   板内所有实时读数都来自这一个快照，并可见标注「静态快照 · 非实时」。
   真实口径与差异见 docs/design/modern/s9-beacons-page-redesign.md。 */

/* crates/core/src/beacons.rs::BEACONS（18 台，呼号 / 位置 / 洲逐字照录，顺序即轮询顺序）。 */
S9.BC_BEACONS = [
  ['4U1UN', '联合国 · 美国纽约', '北美洲'],
  ['VE8AT', '加拿大', '北美洲'],
  ['W6WX', '美国', '北美洲'],
  ['KH6WO', '夏威夷', '太平洋'],
  ['ZL6B', '新西兰', '大洋洲'],
  ['VK6RBP', '澳大利亚', '大洋洲'],
  ['JA2IGY', '日本', '亚洲'],
  ['RR9O', '俄罗斯 · 亚洲', '亚洲'],
  ['VR2B', '香港', '亚洲'],
  ['4S7B', '斯里兰卡', '亚洲'],
  ['ZS6DN', '南非', '非洲'],
  ['5Z4B', '肯尼亚', '非洲'],
  ['4X6TU', '以色列', '亚洲'],
  ['OH2B', '芬兰', '欧洲'],
  ['CS3B', '马德拉', '欧洲'],
  ['LU4AA', '阿根廷', '南美洲'],
  ['OA4B', '秘鲁', '南美洲'],
  ['YV5B', '委内瑞拉', '南美洲'],
];

/* crates/core/src/beacons.rs::BEACON_BANDS（5 条，波段名 + MHz 照录）。 */
S9.BC_BANDS = [
  ['20m', 14.100],
  ['17m', 18.110],
  ['15m', 21.150],
  ['12m', 24.930],
  ['10m', 28.200],
];

/* crates/core/src/beacons.rs::DASH_POWERS（4 条，标签 + 功率照录）。 */
S9.BC_DASHES = [
  ['第 1 划', 100],
  ['第 2 划', 10],
  ['第 3 划', 1],
  ['第 4 划', 0.1],
];

/* 时隙常量：SLOT_SECS 10 / CYCLE_SECS 180（18 × 10）与 core 一致。
   CYCLE_SECS 在产品页只经 beacon_slot 参与取模，板上用它写「一轮 180 秒」的结构读数。 */
S9.BC_SLOT_SECS = 10;
S9.BC_CYCLE_SECS = 180;

/* 设计板快照：06:24:13 UTC = 23,053 s；mod 180 = 13 → 第 02 台（VE8AT）、进入 3 s、剩余 7 s。
   只作为版式样本；产品页读的是当刻本机 UTC，不是这个数字。 */
S9.BC_SNAPSHOT = {
  clock: '06:24:13',
  epoch: 6 * 3600 + 24 * 60 + 13,
};

/* 与 core::beacon_slot 同式：cycle → (下标, 进入秒数)。 */
S9.bcSlot = (epoch) => {
  const cycle = ((epoch % S9.BC_CYCLE_SECS) + S9.BC_CYCLE_SECS) % S9.BC_CYCLE_SECS;
  return [Math.floor(cycle / S9.BC_SLOT_SECS), cycle % S9.BC_SLOT_SECS];
};

/* 「怎么看」3 条：正文逐字照录 i18n；tag 只摘正文里的词，不是新步骤。 */
S9.BC_HOW = [
  { tag: '调谐', text: '把电台调谐到某个信标频率，按上表对照此刻是哪台在发射。' },
  { tag: '判读', text: '听到某台信标，说明「你 ↔ 该台」这条传播路径当前开通，可据此推断该方向 DX 的可行性。' },
  { tag: '时机', text: '傍晚 / 清晨与灰线时段效果最佳；换不同波段轮流听，可判断各波段开通顺序。' },
];

S9.BC_COUNT = {
  beacons: S9.BC_BEACONS.length,
  bands: S9.BC_BANDS.length,
  dashes: S9.BC_DASHES.length,
  how: S9.BC_HOW.length,
};

/* 轮转盘：18 根刻度对应 18 个时隙，一圈 = 180 秒；当前时隙加长加色并带指针。
   只表达「第几台」，不表示频率、方向或信号强度。 */
S9.bcDial = (active) => {
  const ticks = Array.from({ length: S9.BC_COUNT.beacons }, (_, i) => {
    const a = (-90 + i * (360 / S9.BC_COUNT.beacons)) * Math.PI / 180;
    const on = i === active;
    const r1 = on ? 50 : 62;
    const r2 = on ? 80 : 73;
    const x1 = (100 + Math.cos(a) * r1).toFixed(1);
    const y1 = (100 + Math.sin(a) * r1).toFixed(1);
    const x2 = (100 + Math.cos(a) * r2).toFixed(1);
    const y2 = (100 + Math.sin(a) * r2).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="s9-bc-tick${on ? ' s9-bc-tick--on' : ''}"></line>`;
  }).join('');
  const ha = (-90 + active * (360 / S9.BC_COUNT.beacons)) * Math.PI / 180;
  const hx = (100 + Math.cos(ha) * 46).toFixed(1);
  const hy = (100 + Math.sin(ha) * 46).toFixed(1);
  return `<svg class="s9-bc-dial-svg" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="86" class="s9-bc-dial-ring"></circle>
    <circle cx="100" cy="100" r="54" class="s9-bc-dial-inner"></circle>
    ${ticks}
    <line x1="100" y1="100" x2="${hx}" y2="${hy}" class="s9-bc-dial-hand"></line>
    <circle cx="100" cy="100" r="3.2" class="s9-bc-dial-hub"></circle>
  </svg>`;
};

S9.B.pg_beacons = () => {
  const P = S9.BC_COUNT;
  const [slotIdx, into] = S9.bcSlot(S9.BC_SNAPSHOT.epoch);
  const [call, loc, region] = S9.BC_BEACONS[slotIdx];
  const left = S9.BC_SLOT_SECS - into;
  const contract = S9.routeDataContract('/beacons', 'propagation');
  const no = (n) => String(n).padStart(2, '0');

  /* ---------- 页头 ---------- */
  const structure = [
    ['18', '台信标'],
    ['5', '个波段'],
    ['10', '秒 / 台'],
    ['4', '级功率'],
  ];
  const head = `<div class="s9-bc-head" ${S9.attrI(1)}>
    <div class="s9-bc-head-main">
      <span class="s9-bc-kicker s9-mono">PROPAGATION / BEACON NETWORK</span>
      <div class="s9-bc-title-row">
        <h2 class="s9-h s9-bc-title">国际信标网络</h2>
        <span class="s9-bc-title-en s9-mono">INTERNATIONAL BEACON NETWORK</span>
      </div>
      <p class="s9-bc-sub">NCDXF/IARU · 18 台 5 波段 · 判断传播开通</p>
      <p class="s9-bc-scope">只做收听速查：现在由哪台发射、5 个波段各在哪一频率、信号怎么读。时隙按本机 UTC 时钟估算；波段表、传播预测与频率协调分别属于 /bands、/muf、/coordination。</p>
    </div>
    <div class="s9-bc-head-side">
      <div class="s9-bc-tags">${F.tag('LOCAL CLOCK · 本机时钟')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-bc-struct">
        <div class="s9-bc-struct-head"><span>轮询结构 / STRUCTURE</span><span class="s9-mono">非实时</span></div>
        <div class="s9-bc-struct-grid">
          ${structure.map(([n, label]) => `<div class="s9-bc-struct-cell"><b class="s9-mono">${n}</b><span>${label}</span></div>`).join('')}
        </div>
        <p class="s9-bc-struct-note">${P.beacons} × ${S9.BC_SLOT_SECS} 秒 = ${S9.BC_CYCLE_SECS} 秒一轮；计数取 core 常量与集合长度。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 当前时隙 ---------- */
  const live = F.panel('', '', `
    <div class="s9-bc-live-head">
      <span class="s9-bc-no s9-mono">01</span>
      <h3 class="s9-bc-h" id="bc-live-h">当前时隙</h3>
      <span class="s9-bc-en s9-mono">LIVE SLOT</span>
      <span class="s9-bc-snapshot">静态快照 · 非实时</span>
      <span class="s9-bc-clock"><b class="s9-mono">${S9.BC_SNAPSHOT.clock}</b><i class="s9-mono">UTC</i></span>
    </div>
    <div class="s9-bc-live-body">
      <div class="s9-bc-dial">
        ${S9.bcDial(slotIdx)}
        <div class="s9-bc-dial-core">
          <span class="s9-bc-dial-no s9-mono">${no(slotIdx + 1)}<i>/ ${P.beacons}</i></span>
          <span class="s9-bc-dial-left">剩余 ${left} s</span>
        </div>
        <span class="s9-bc-dial-foot s9-mono">${S9.BC_CYCLE_SECS} 秒 · ${P.beacons} 时隙</span>
      </div>
      <div class="s9-bc-now">
        <span class="s9-bc-now-kicker s9-mono">正在发射 / TRANSMITTING NOW</span>
        <div class="s9-bc-now-call s9-mono">${escText(call)}</div>
        <div class="s9-bc-now-meta">
          <span class="s9-bc-now-loc">${escText(loc)}</span>
          <span class="s9-bc-now-region">${escText(region)}</span>
          <span class="s9-bc-now-slot s9-mono">时隙 ${no(slotIdx + 1)} / ${P.beacons}</span>
        </div>
        <div class="s9-bc-now-bar" role="img" aria-label="本台时隙已过约 ${into} 秒，共 ${S9.BC_SLOT_SECS} 秒">
          ${Array.from({ length: S9.BC_SLOT_SECS }, (_, i) => `<span data-on="${i < into ? '1' : '0'}"></span>`).join('')}
        </div>
        <div class="s9-bc-now-foot">
          <span>时隙进度 ${into} / ${S9.BC_SLOT_SECS} 秒</span>
          <span>本台剩余约 ${left} 秒</span>
        </div>
      </div>
    </div>
    <div class="s9-bc-live-foot">${F.note(`设计板冻结在 ${S9.BC_SNAPSHOT.clock} UTC（第 ${no(slotIdx + 1)} 时隙第 ${into} 秒）；产品页每秒刷新本机 UTC 时钟与时隙高亮。呼号、位置与洲逐字取 BEACONS，时隙由 beacon_slot 取模；秒级精度见 06。`)}</div>
  `, { className: 's9-bc-live', rawBody: true, tag: 'section', attrs: `aria-labelledby="bc-live-h" ${S9.attrI(2)}` });

  /* ---------- 02 轮询表 ---------- */
  const roster = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bc-rot-h">轮询表：18 台信标</h3>
    <ol class="s9-bc-list" aria-labelledby="bc-rot-h">
      ${S9.BC_BEACONS.map(([c, l, r], i) => {
        const on = i === slotIdx;
        return `<li class="s9-bc-item" data-on="${on ? '1' : '0'}"${on ? ' aria-current="true"' : ''}>
          <span class="s9-bc-item-no s9-mono">${no(i + 1)}</span>
          <span class="s9-bc-item-call s9-mono">${escText(c)}</span>
          <span class="s9-bc-item-loc">${escText(l)}</span>
          <span class="s9-bc-item-region">${escText(r)}</span>
          <span class="s9-bc-item-now">${on ? '现在' : ''}</span>
        </li>`;
      }).join('')}
    </ol>
    <div class="s9-bc-rot-foot">${F.note('序号 01 → 18 就是 10 秒时隙顺序：每列自上而下，再右移一列；按洲分组会打乱收听顺序，所以一台一行。当前行由 beacon_slot 命中，不是按位置排序。')}</div>
  `, { className: 's9-bc-rot', attrs: `aria-labelledby="bc-rot-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 轮询表 / ROTATION', `${P.beacons} 台 · 序号即时隙顺序 · 每台 ${S9.BC_SLOT_SECS} 秒`) })}`;

  /* ---------- 03 波段与频率 ---------- */
  const bands = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bc-band-h">信标频率：5 个波段</h3>
    <ol class="s9-bc-band-list" aria-labelledby="bc-band-h">
      ${S9.BC_BANDS.map(([band, freq], i) => `<li class="s9-bc-band">
        <span class="s9-bc-band-no s9-mono">${no(i + 1)}</span>
        <span class="s9-bc-band-name s9-mono">${escText(band)}</span>
        <span class="s9-bc-band-freq"><b class="s9-mono">${freq.toFixed(3)}</b><i class="s9-mono">MHz</i></span>
      </li>`).join('')}
    </ol>
    <div class="s9-bc-bands-foot">${F.note('频率取 BEACON_BANDS，保留 core 的 3 位小数；顺序即原文顺序（20m → 10m）。本页不判定当前所在波段，实际以现场收讯为准。')}</div>
  `, { className: 's9-bc-bands', attrs: `aria-labelledby="bc-band-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 波段与频率 / BANDS', `${P.bands} 个频率 · 20m → 10m · 原文照录`) })}`;

  /* ---------- 04 信号格式 ---------- */
  const widths = ['100%', '76%', '52%', '28%'];
  const signal = `${F.panel('', '', `
    <div class="s9-bc-sig-body">
      <div class="s9-bc-sig-main">
        <h3 class="s9-sr-only" id="bc-sig-h">信号格式：10 秒时隙与 4 级递减功率</h3>
        <p class="s9-bc-sig-lede">每台发射 10 秒：先以 CW（约 20 WPM）发送呼号，再发 4 个各约 1 秒的长划，功率逐级下降 10 dB。</p>
        <ol class="s9-bc-dash-list">
          ${S9.BC_DASHES.map(([label, power], i) => `<li class="s9-bc-dash" data-step="${i + 1}">
            <span class="s9-bc-dash-name">${escText(label)}</span>
            <span class="s9-bc-dash-read"><b class="s9-mono">${power}</b><i class="s9-mono">W</i></span>
            <span class="s9-bc-dash-bar" aria-hidden="true"><i style="--w:${widths[i]}"></i></span>
          </li>`).join('')}
        </ol>
        <p class="s9-bc-sig-note">条形按 −10 dB 等距排布，只表达级差，不是线性功率比例。</p>
      </div>
      <div class="s9-bc-last">
        <span class="s9-bc-last-kicker s9-mono">末划判读 / LAST DASH</span>
        <p>能听到第几个长划，就能估算这条路径的损耗余量：听到 0.1W 的一划说明路径极佳。</p>
      </div>
    </div>
    <div class="s9-bc-sig-foot">${F.note('本段与末划判读逐字取产品文案；功率阶梯只把 4 级读数按 −10 dB 的顺序摆开，不新增功率、距离或信噪比读数。')}</div>
  `, { className: 's9-bc-sig', attrs: `aria-labelledby="bc-sig-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('04 信号格式 / SIGNAL FORMAT', `每台 ${S9.BC_SLOT_SECS} 秒 · 4 个约 1 秒长划 · 每级 −10 dB`) })}`;

  /* ---------- 05 怎么看 ---------- */
  const how = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="bc-how-h">怎么看：调谐、判读、时机</h3>
    <ol class="s9-bc-how-list">
      ${S9.BC_HOW.map((s, i) => `<li class="s9-bc-step">
        <span class="s9-bc-step-no s9-mono">${no(i + 1)}</span>
        <span class="s9-bc-step-tag">${escText(s.tag)}</span>
        <p>${escText(s.text)}</p>
      </li>`).join('')}
    </ol>
    <div class="s9-bc-how-foot">${F.note('三条正文逐字取产品文案；「调谐 / 判读 / 时机」只摘正文里的词，不是新步骤，也不改变收听顺序。')}</div>
  `, { className: 's9-bc-how', attrs: `aria-labelledby="bc-how-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('05 怎么看 / HOW TO LISTEN', `${P.how} 条 · 原文照录`) })}`;

  /* ---------- 06 精度说明 ---------- */
  const accuracy = F.panel('', '', `
    <div class="s9-bc-acc-key">
      <span class="s9-bc-acc-el s9-mono">CLOCK / 估算</span>
      <h3 class="s9-bc-acc-title" id="bc-acc-h">精度说明</h3>
    </div>
    <p class="s9-bc-acc-text">时隙按本地时钟估算并向下取整，实际相位可能存在秒级偏差；信标实际是否在线以现场收讯为准。</p>
  `, { rawBody: true, tag: 'section', className: 's9-bc-acc', attrs: `aria-labelledby="bc-acc-h" ${S9.attrI(7)}` });

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-bc-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-bc-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-bc-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-bc-layouts">
      ${layoutCard('桌面', '', '≥ 1100px', '页头左文右结构读数；01 轮转盘 + 当前台；02 轮询表 3 列 × 6 行；03 波段 5 列；04 左功率阶梯右末划判读；05 三步一行。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，结构读数四格整宽；01 盘与当前台仍左右；02 轮询表 2 列 × 9 行；03 波段 5 列；04 仍左右分栏；05 三步一行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；01 盘在上、当前台在下；02 单列 18 行；03 波段 2 列；04 纵排；05 三步纵排；06 精度说明键值在上。', 'mobile')}
      ${layoutCard('页尾', 'gold', '无外壳块', '本路由未登记 topic_quiz::TOPIC_TOPS 与 related::RELATED：页尾既没有「自测 3 题」，也没有「相关主题」，板内不画假按钮。', 'after')}
    </div>
    <div class="s9-bc-layouts-foot">${F.note('本页只有 UTC 时钟一个实时输入；设计板用静态快照，产品页每秒刷新。没有加载 / 错误 / 空态，也没有筛选、详情、收藏或本地存储 —— 「状态」只剩版式重排与当前时隙高亮。')}</div>
  `, { className: 's9-bc-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个无页尾状态') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-bc-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('信标台'), `${P.beacons} 条：呼号 / 位置 / 洲`, 'ham_web_core::beacons::BEACONS', F.badge('静态数据', 'accent')],
          [F.mono('信标波段'), `${P.bands} 条：波段名 / MHz`, 'BEACON_BANDS', F.badge('静态数据', 'accent')],
          [F.mono('时隙与轮转'), `${S9.BC_SLOT_SECS} 秒 / 台 · ${S9.BC_CYCLE_SECS} 秒一轮`, 'SLOT_SECS / CYCLE_SECS', F.badge('常量')],
          [F.mono('当前时隙'), 'UTC epoch → 下标 + 进入秒数', 'beacon_slot()', F.badge('本机时钟')],
          [F.mono('递减功率'), `${P.dashes} 级：第 1–4 划`, 'DASH_POWERS', F.badge('静态数据', 'accent')],
          [F.mono('轮转盘 / 进度条'), '18 根刻度 + 10 格时隙进度', '设计板派生 · 只表顺序', F.badge('派生')],
          [F.mono('结构读数'), `${P.beacons} 台 / ${P.bands} 波段 / ${S9.BC_SLOT_SECS} 秒 / ${P.dashes} 级`, '集合长度 + core 常量', F.badge('派生')],
          [F.mono('页尾自测'), '未登记 /beacons，整块不出现', 'topic_quiz::TOPIC_TOPS', F.badge('不出现')],
          [F.mono('相关主题'), '未登记 /beacons，整块不出现', 'core::related::RELATED', F.badge('不出现')],
          [F.mono('站内搜索'), '页面入口 1 条；18 台信标未单独入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'beacons.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 18 台 / 5 波段 / 4 级功率）', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读本机时钟', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('轮转盘、时隙进度条、序号、结构读数与功率阶梯都是版式层：core 只有 18 + 5 + 4 条原文与两个时长常量；派生层不改写任何读数。')}
    ${F.note('本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED 中，页尾不追加外壳块；板内不画搜索框、筛选、详情或假按钮。')}
  `, { className: 's9-bc-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-bc-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 当前时隙 → 02 轮询表 → 03 波段 → 04 信号格式 → 05 怎么看 → 06 精度 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.beacons} 台 + ${P.bands} 波段 + ${S9.BC_SLOT_SECS} 秒时隙 + ${P.dashes} 级功率 + ${P.how} 条读法；无筛选 / 详情 / 输入 / 判分 / 存储 / 页尾外壳。`],
          ['相邻页面', '/frequencies 常用频率只列 5 个信标频点与 ±500Hz 保护带；/propagation 讲电离层；/rbn 是反向信标网络。本页只做 NCDXF/IARU 信标轮询速查。'],
          ['覆盖路由', '/beacons · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-bc-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 实时时钟速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-bc-page">
    ${head}
    ${live}
    ${roster}
    ${bands}
    ${signal}
    ${how}
    ${accuracy}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
