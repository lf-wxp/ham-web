/* S9 CONSOLE · s9/src/pages/pg_open_source.js · 开源项目与 DIY 索引（/open-source）页面级板
   功能基线：crates/app/src/pages/open_source.rs
   ——页头标题 / 副标题；精选开源项目按 6 类用途分组（24 个外链卡）；
   DIY 与自制教程 12 条站内路由；页尾由路由外壳追加相关主题 4 条，本路由无自测。
   数据基线：crates/core/src/open_source.rs::{OSS_CATEGORIES, OSS_PROJECTS, DIY_GUIDES}。
   版面：页头（身份 + 目录索引）→ 4 项读数 → 01 外链仓（6 层 / 24 卡）
        → 02 站内工位（12 单）→ 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。
   层号、项目编号、来源域名、工位编号与 EXT / SITE 标签只服务扫读；
   原文整句仍在每张卡与每条工单里。产品页未改。 */

/* crates/core/src/open_source.rs::OSS_CATEGORIES（6 类，原序照录）。
   en 是设计板微标签；产品可用分类译文代替。 */
S9.OSW_CATEGORIES = [
  { no: 'C1', name: 'SDR 与信号处理', en: 'SDR & SIGNAL PROCESSING', tone: 'accent' },
  { no: 'C2', name: '数字模式', en: 'DIGITAL MODES', tone: 'blue' },
  { no: 'C3', name: '日志与竞赛', en: 'LOGGING & CONTEST', tone: 'violet' },
  { no: 'C4', name: '卫星与空间', en: 'SATELLITES & SPACE', tone: 'gold' },
  { no: 'C5', name: '网络与网关', en: 'NETWORK & GATEWAYS', tone: 'green' },
  { no: 'C6', name: '硬件与工具', en: 'HARDWARE & TOOLS', tone: 'steel' },
];

/* crates/core/src/open_source.rs::OSS_PROJECTS（24 条，逐字照录；cat 指向上面的分类）。
   url 是 core 原文里的外部链接；host 由 url 派生，只复述落点域名。 */
S9.OSW_PROJECTS = [
  {
    no: 'P01',
    cat: 'C1',
    name: 'GNU Radio',
    desc: '开源 SDR 信号处理框架，用流程图搭建自己的收发链路。',
    url: 'https://www.gnuradio.org/',
  },
  {
    no: 'P02',
    cat: 'C1',
    name: 'SDR++',
    desc: '跨平台、界面现代的 SDR 接收软件，支持多种硬件。',
    url: 'https://www.sdrpp.org/',
  },
  {
    no: 'P03',
    cat: 'C1',
    name: 'SDRangel',
    desc: '收发一体的 SDR 软件，集成了多种数字模式解调。',
    url: 'https://github.com/f4exb/sdrangel',
  },
  {
    no: 'P04',
    cat: 'C1',
    name: 'Gqrx',
    desc: 'Linux / macOS 常用 SDR 接收软件，基于 GNU Radio。',
    url: 'https://gqrx.dk/',
  },
  {
    no: 'P05',
    cat: 'C1',
    name: 'CubicSDR',
    desc: '跨平台 SDR 接收与解调软件，界面简洁。',
    url: 'https://cubicsdr.com/',
  },
  {
    no: 'P06',
    cat: 'C1',
    name: 'rtl-sdr',
    desc: '廉价 RTL-SDR 硬件的驱动与入门百科，新手首选。',
    url: 'https://www.rtl-sdr.com/',
  },
  {
    no: 'P07',
    cat: 'C1',
    name: 'OpenWebRX',
    desc: '可自建的开源 Web SDR 软件，支持多用户远程收听与解码。',
    url: 'https://www.openwebrx.org/',
  },
  {
    no: 'P08',
    cat: 'C2',
    name: 'WSJT-X',
    desc: 'FT8 / FT4 / JT65 等弱信号数字模式的事实标准，开源跨平台。',
    url: 'https://wsjt.sourceforge.io/',
  },
  {
    no: 'P09',
    cat: 'C2',
    name: 'JTDX',
    desc: '基于 WSJT-X 改进的 FT8 / FT4 解码器，弱信号解码表现强。',
    url: 'https://www.jtdx.tech/',
  },
  {
    no: 'P10',
    cat: 'C2',
    name: 'JS8Call',
    desc: '基于 FT8 波形改造的弱信号键盘聊天，适合应急与低功率通联。',
    url: 'http://js8call.com/',
  },
  {
    no: 'P11',
    cat: 'C2',
    name: 'fldigi',
    desc: '跨平台声卡数字模式套件，覆盖 RTTY、PSK、CW、Olivia 等。',
    url: 'https://www.w1hkj.com/',
  },
  {
    no: 'P12',
    cat: 'C3',
    name: 'Cloudlog',
    desc: '自托管的 Web 通联日志，支持 LoTW、Club Log 等集成。',
    url: 'https://github.com/magicbug/Cloudlog',
  },
  {
    no: 'P13',
    cat: 'C3',
    name: 'GridTracker',
    desc: 'WSJT-X 伴侣软件，在网格地图上实时显示 FT8 通联。',
    url: 'https://gridtracker.org/',
  },
  {
    no: 'P14',
    cat: 'C3',
    name: 'Log4OM',
    desc: 'Windows 平台的通联日志与竞赛 / 奖状管理软件。',
    url: 'https://www.log4om.com/',
  },
  {
    no: 'P15',
    cat: 'C3',
    name: 'QLog',
    desc: '跨平台桌面通联日志，支持 ADIF 与数据库存储。',
    url: 'https://github.com/foldynl/QLog',
  },
  {
    no: 'P16',
    cat: 'C4',
    name: 'GPredict',
    desc: '卫星轨道跟踪与过境预测，支持多颗卫星与电台联动。',
    url: 'https://gpredict.oz9aec.net/',
  },
  {
    no: 'P17',
    cat: 'C4',
    name: 'SatDump',
    desc: '气象与业余卫星解码套件，支持 NOAA、Meteor 等。',
    url: 'https://github.com/satdump/satdump',
  },
  {
    no: 'P18',
    cat: 'C5',
    name: 'Dire Wolf',
    desc: '软件 APRS / AX.25 终端节点控制器，可配合声卡使用。',
    url: 'https://github.com/wb2osz/direwolf',
  },
  {
    no: 'P19',
    cat: 'C5',
    name: 'Pat',
    desc: '跨平台 Winlink 客户端，支持多种传输后端。',
    url: 'https://getpat.io/',
  },
  {
    no: 'P20',
    cat: 'C5',
    name: 'M17 Project',
    desc: '开源数字语音协议与实现，面向开放的语音通信生态。',
    url: 'https://m17project.org/',
  },
  {
    no: 'P21',
    cat: 'C5',
    name: 'Pi-Star',
    desc: '数字语音热点系统，支持 DMR、D-Star、YSF、P25 等。',
    url: 'https://pistar.uk/',
  },
  {
    no: 'P22',
    cat: 'C6',
    name: 'Hamlib',
    desc: '电台 CAT 控制库，被大量日志与数字模式软件复用。',
    url: 'https://hamlib.github.io/',
  },
  {
    no: 'P23',
    cat: 'C6',
    name: 'CHIRP',
    desc: '手台与车台的频率、信道管理软件，支持大量机型。',
    url: 'https://chirpmyradio.com/',
  },
  {
    no: 'P24',
    cat: 'C6',
    name: 'KiCad',
    desc: '开源 EDA 套件，用于自制收发信机与电路板设计。',
    url: 'https://www.kicad.org/',
  },
];

/* crates/core/src/open_source.rs::DIY_GUIDES（12 条，逐字照录；route 是站内路由）。 */
S9.OSW_GUIDES = [
  { no: 'D01', name: '偶极与简易天线制作', route: '/antenna-diy', desc: '从半波偶极到倒 V、垂直天线的 DIY 步骤与尺寸计算。' },
  { no: 'D02', name: '巴伦与不平衡变压器绕制', route: '/balun', desc: '1:1 / 4:1 / 9:1 巴伦与共模扼流圈的绕制参数。' },
  { no: 'D03', name: '馈线与匹配', route: '/feedline', desc: '同轴电缆损耗、驻波与匹配网络的选择与计算。' },
  { no: 'D04', name: '天线建模入门', route: '/antenna-modeling', desc: '用建模软件仿真方向图与阻抗，动手前先算一算。' },
  { no: 'D05', name: '天线调试与分析', route: '/antenna-tuning', desc: '用分析仪测量谐振点、带宽与驻波曲线。' },
  { no: 'D06', name: '滤波器与双工器设计', route: '/filters', desc: '低通 / 高通 / 带通 / 陷波的元件计算与制作。' },
  { no: 'D07', name: '电子电路基础', route: '/electronics', desc: '电阻、电容、晶体管与常用电路，动手前的必备知识。' },
  { no: 'D08', name: 'QRP 低功率收发信机', route: '/qrp', desc: '低功率自制与套件路线，小功率也能通 DX。' },
  { no: 'D09', name: 'SDR 软件定义无线电', route: '/sdr', desc: '从 RTL-SDR 到 GNU Radio，搭建自己的接收链路。' },
  { no: 'D10', name: 'GNU Radio 入门', route: '/gnuradio', desc: '用流程图搭建自己的调制解调与解码。' },
  { no: 'D11', name: 'Packet 分组无线电与 TNC', route: '/packet', desc: '用声卡与软件 TNC 搭建分组数据链路。' },
  { no: 'D12', name: '中继台建设与维护', route: '/repeater-build', desc: '中继台的选型、链路与供电搭建要点。' },
];

/* 页尾相关主题：core::related::RELATED 的 /open-source 四条（逐字）。 */
S9.OSW_RELATED = [
  { label: 'SDR 软件定义无线电', path: '/sdr' },
  { label: '日志与竞赛软件', path: '/logging-software' },
  { label: '天线 DIY', path: '/antenna-diy' },
  { label: '开放 API', path: '/developers' },
];

S9.OSW_TEXT = {
  kicker: 'ADVANCED / OPEN-SOURCE & DIY INDEX',
  title: '开源项目与 DIY 索引',
  en: 'OPEN-SOURCE & DIY INDEX',
  sub: '社区开源软件与自制教程 · 一站直达',
  shelf: '01 外链仓 / PROJECT SHELF',
  bench: '02 站内工位 / BUILD BENCH',
  after: '03 页尾 / AFTER',
};

S9.OSW_COUNT = {
  projects: S9.OSW_PROJECTS.length,
  categories: S9.OSW_CATEGORIES.length,
  guides: S9.OSW_GUIDES.length,
  strings: S9.OSW_PROJECTS.length * 2 + S9.OSW_GUIDES.length * 2 + S9.OSW_CATEGORIES.length,
  translated: S9.OSW_CATEGORIES.length + S9.OSW_PROJECTS.length + S9.OSW_GUIDES.length * 2,
  search: S9.OSW_PROJECTS.length + S9.OSW_GUIDES.length,
  quiz: 0,
  related: S9.OSW_RELATED.length,
};

/* ---------- 渲染辅助 ---------- */
S9.oswCat = (no) => S9.OSW_CATEGORIES.find(c => c.no === no);

S9.oswCatCount = (no) => S9.OSW_PROJECTS.filter(p => p.cat === no).length;

/* 来源域名只复述 URL 落点：去掉协议与 www，保留 GitHub 的 owner/repo。 */
S9.oswHost = (url) => {
  const bare = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const [host, ...rest] = bare.split('/');
  const clean = host.replace(/^www\./, '');
  return clean === 'github.com' && rest.length >= 2 ? `github.com/${rest[0]}/${rest[1]}` : clean;
};


S9.oswCatRow = (c) => `<div class="s9-osw-cat-row" data-tone="${c.tone}" role="listitem">
  <span class="s9-osw-cat-no s9-mono">${c.no}</span>
  <span class="s9-osw-cat-name" title="${escText(c.name)}">${escText(c.name)}</span>
  <span class="s9-osw-cat-count s9-mono">${String(S9.oswCatCount(c.no)).padStart(2, '0')}</span>
  <i class="s9-osw-cat-bar" aria-hidden="true"><b style="width:${Math.round(S9.oswCatCount(c.no) / 7 * 100)}%"></b></i>
</div>`;

S9.oswProject = (p) => {
  const cat = S9.oswCat(p.cat);
  const host = S9.oswHost(p.url);
  const key = p.no.replace('P', '');
  return `<article class="s9-osw-card" data-tone="${cat.tone}" aria-labelledby="osw-p-${key}">
    <div class="s9-osw-card-top">
      <span class="s9-osw-card-no s9-mono">${p.no}</span>
      <i class="s9-osw-card-tab" aria-hidden="true"></i>
    </div>
    <h5 class="s9-osw-card-name" id="osw-p-${key}">${escText(p.name)}</h5>
    <p class="s9-osw-card-desc">${escText(p.desc)}</p>
    <div class="s9-osw-card-foot">
      <span class="s9-osw-card-host s9-mono" title="${escText(p.url)}">${escText(host)}</span>
      <span class="s9-osw-ext s9-mono" aria-label="外部链接">EXT ↗</span>
    </div>
  </article>`;
};

S9.oswLayer = (c) => {
  const items = S9.OSW_PROJECTS.filter(p => p.cat === c.no);
  const id = `osw-layer-${c.no.toLowerCase()}`;
  return `<section class="s9-osw-layer" data-tone="${c.tone}" aria-labelledby="${id}">
    <div class="s9-osw-layer-head">
      <span class="s9-osw-layer-no s9-mono">${c.no}</span>
      <h4 class="s9-osw-layer-name" id="${id}">${escText(c.name)}</h4>
      <span class="s9-osw-layer-en s9-mono">${escText(c.en)}</span>
      <span class="s9-osw-layer-count s9-mono">${String(items.length).padStart(2, '0')} 个项目</span>
    </div>
    <div class="s9-osw-cards">${items.map(S9.oswProject).join('')}</div>
  </section>`;
};

S9.oswOrder = (g) => `<article class="s9-osw-order" aria-labelledby="osw-d-${g.no.replace('D', '')}">
  <span class="s9-osw-order-no s9-mono" aria-hidden="true">${g.no}</span>
  <div class="s9-osw-order-main">
    <div class="s9-osw-order-head">
      <h4 class="s9-osw-order-name" id="osw-d-${g.no.replace('D', '')}">${escText(g.name)}</h4>
      <span class="s9-osw-order-route s9-mono">SITE <b>${escText(g.route)}</b></span>
    </div>
    <p class="s9-osw-order-desc">${escText(g.desc)}</p>
  </div>
</article>`;

/* ---------- 页面板 ---------- */
S9.B.pg_open_source = () => {
  const C = S9.OSW_COUNT;
  const T = S9.OSW_TEXT;
  const contract = S9.routeDataContract('/open-source', 'advanced');

  /* ---------- 页头：身份 + 目录索引 ---------- */
  const catalog = `<aside class="s9-osw-cat" aria-label="目录索引：六类用途与两种落点">
    <div class="s9-osw-cat-head"><span class="s9-mono">CATALOG · 目录</span><b class="s9-mono">${String(C.categories).padStart(2, '0')} SHELVES</b></div>
    <div class="s9-osw-cat-body" role="list">${S9.OSW_CATEGORIES.map(S9.oswCatRow).join('')}</div>
    <div class="s9-osw-cat-foot">
      <div class="s9-osw-cat-split" aria-hidden="true">
        <i style="width:${Math.round(C.projects / (C.projects + C.guides) * 100)}%"></i>
      </div>
      <div class="s9-osw-cat-legend">
        <span><b class="s9-mono">EXT ${String(C.projects).padStart(2, '0')}</b>外链</span>
        <span><b class="s9-mono">SITE ${String(C.guides).padStart(2, '0')}</b>站内</span>
      </div>
      <span class="s9-osw-cat-note">柱长只表示每类项目数；外链打开项目官网或代码仓库，站内卡在本站打开。</span>
    </div>
  </aside>`;

  const head = `<div class="s9-osw-head" ${S9.attrI(1)}>
    <div class="s9-osw-head-main">
      <span class="s9-osw-kicker s9-mono">${T.kicker}</span>
      <div class="s9-osw-title-row">
        <h2 class="s9-h s9-osw-title">${T.title}</h2>
        <span class="s9-osw-title-en s9-mono">${T.en}</span>
        <span class="s9-osw-count s9-mono">${C.projects} 个项目 · ${C.categories} 类用途 · ${C.guides} 条教程 · ${C.strings} 段原文</span>
      </div>
      <p class="s9-osw-sub">${T.sub}</p>
      <p class="s9-osw-intro">这是一张静态索引台：二十四款社区开源软件按六类用途挂在外链仓，十二条自制教程按 core 原序排进站内工位。名称与说明逐字照录，编号只表示顺序；不排名、不评分，也不代表项目仍在维护。</p>
      <div class="s9-osw-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-osw-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">01</b>认用途</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">02</b>进项目</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>动手做</span>
      </div>
      <div class="s9-osw-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag(`EXT ${C.projects} · SITE ${C.guides}`, { tone: 'green' })}${F.tag('6 SHELVES', { tone: 'gold' })}</div>
      <p class="s9-osw-bound"><span class="s9-mono">SCOPE</span>项目卡是外部链接，点击即离开本站；教程卡是站内路由。不提供下载、安装、版本或兼容性说明，链接可用性由外部站点决定。想把 SDR 用起来去 /sdr，日志软件去 /logging-software，动手做天线去 /antenna-diy。</p>
    </div>
    <div class="s9-osw-head-side">${catalog}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-osw-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('osw', String(C.projects).padStart(2, '0'), '个', '开源项目', 'P01 → P24 · 外链', 'accent')}
    ${F.readoutCard('osw', String(C.categories).padStart(2, '0'), '类', '用途', 'SDR → 硬件与工具', 'blue')}
    ${F.readoutCard('osw', String(C.guides).padStart(2, '0'), '条', '站内教程', 'D01 → D12 · 路由', 'green')}
    ${F.readoutCard('osw', String(C.strings).padStart(2, '0'), '段', '原文', '24×2 + 12×2 + 6', 'violet')}
  </div>`;

  /* ---------- 01 外链仓 ---------- */
  const shelf = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="osw-shelf-h">外链仓：二十四款社区开源软件</h3>
    <p class="s9-osw-intro-p">六层按 core 的分类顺序排列，层内项目照原序；不按流行度、评分或推荐排序。每张卡给出编号、名称、说明与来源域名——域名只复述链接落点，不代表项目质量或活跃度。</p>
    <div class="s9-osw-shelf">${S9.OSW_CATEGORIES.map(S9.oswLayer).join('')}</div>
    <div class="s9-osw-foot">${F.note('24 条项目与 6 个分类逐字照录 ham_web_core::open_source::{OSS_CATEGORIES, OSS_PROJECTS}；层号、项目编号、来源域名与 EXT 标签是呈现派生。颜色只区分用途层，不表示难度、排名或推荐。')}</div>
  `, { className: 's9-osw-shelf-panel', attrs: `aria-labelledby="osw-shelf-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.shelf, `${C.projects} 个项目 · ${C.categories} 层 · 官网或代码仓库`) })}`;

  /* ---------- 02 站内工位 ---------- */
  const bench = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="osw-bench-h">站内工位：十二条自制教程</h3>
    <p class="s9-osw-intro-p">十二条教程照 core 原序排列；编号只表示顺序，不是学习先后要求。每条右侧给出站内路由，点击后在本站内打开。</p>
    <div class="s9-osw-orders">${S9.OSW_GUIDES.map(S9.oswOrder).join('')}</div>
    <div class="s9-osw-foot">${F.note('12 条教程（名称 + 说明 + 路由）逐字照录 DIY_GUIDES；工位编号与 SITE 标签是呈现派生。路由都是站内页面，本板只画位置与顺序，不复制各页内容。')}</div>
  `, { className: 's9-osw-bench-panel', attrs: `aria-labelledby="osw-bench-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.bench, `${C.guides} 条 · core 原序 · 站内路由`) })}`;

  /* ---------- 03 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="osw-after-h">页尾：自测缺席、相关主题四条与溯源缺席</h3>
    <div class="s9-osw-after-body">
      <div class="s9-osw-after-cell">
        <div class="s9-osw-after-head"><span class="s9-osw-after-no s9-mono" aria-hidden="true">01</span><span class="s9-osw-after-flag s9-mono">未登记</span></div>
        <div class="s9-osw-after-figure"><span class="s9-osw-after-num s9-mono">0</span><span class="s9-osw-after-unit s9-mono">题</span></div>
        <h4>自测</h4>
        <p class="s9-note">/open-source 不在 topic_quiz::TOPIC_TOPS，产品页不追加 TopicQuiz 块；本板不画假题目、不留空壳。</p>
      </div>
      <div class="s9-osw-after-cell">
        <div class="s9-osw-after-head"><span class="s9-osw-after-no s9-mono" aria-hidden="true">02</span><span class="s9-osw-after-flag s9-mono">静态登记</span></div>
        <div class="s9-osw-after-figure"><span class="s9-osw-after-num s9-mono">${C.related}</span><span class="s9-osw-after-unit s9-mono">条</span></div>
        <h4>相关主题</h4>
        <div class="s9-osw-after-topics">${S9.OSW_RELATED.map(x => F.tag(escText(x.label))).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记：SDR 软件定义无线电 / 日志与竞赛软件 / 天线 DIY / 开放 API。跳转后离开本页，本板只标位置与顺序。</p>
      </div>
      <div class="s9-osw-after-cell">
        <div class="s9-osw-after-head"><span class="s9-osw-after-no s9-mono" aria-hidden="true">03</span><span class="s9-osw-after-flag s9-mono">未挂载</span></div>
        <div class="s9-osw-after-figure"><span class="s9-osw-after-num s9-mono">—</span><span class="s9-osw-after-unit s9-mono">无</span></div>
        <h4>溯源</h4>
        <p class="s9-note">OpenSourcePage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。</p>
      </div>
    </div>
    <div class="s9-osw-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-osw-after', attrs: `aria-labelledby="osw-after-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 0 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['24 个项目', '名称 / 分类 / 说明逐字显示', '单测钉住'],
    ['6 类用途', 'SDR / 数字 / 日志 / 卫星 / 网络 / 硬件', '数据事实'],
    ['12 条教程', '名称 / 说明 / 路由逐字显示', '原文照录'],
    ['78 段原文', '24×2 + 12×2 + 6；78 个唯一字符串', '原文照录'],
    ['54 个译键', '分类 6 + 项目说明 24 + 教程 12×2', '译文层'],
    ['24 个专名', '项目名按原文显示，不译', '原文'],
    ['36 条站内搜索', '24 个项目 + 12 条教程；另有路由入口 1 条', '外壳能力'],
    ['EXT 24 / SITE 12', '两种落点：外链官网或仓库 / 站内路由', '数据事实'],
    ['目录索引 6 行', '每类项目数 + 柱长 + 两段落点比例', '呈现派生'],
    ['项目卡编号', 'P01–P24，按 core 原序', '呈现派生'],
    ['来源域名 24 个', '从 url 派生：去协议与 www，保留 GitHub owner/repo', '呈现派生'],
    ['工位编号与路由', 'D01–D12 + SITE /route', '呈现派生'],
    ['页尾自测', '/open-source 不在 TOPIC_TOPS，整块不出现', '缺席'],
    ['相关主题', '4 条，静态登记', '静态数据'],
    ['溯源', '未挂 ProvenanceNote', '缺席'],
    ['窄屏', '货架单列、工位单列，编号横置，不横向溢出', '版式状态'],
    ['加载 / 错误', '常量恒非空，页面不发请求', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('缺席') || n.includes('译文') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：24 个项目、6 个分类与 12 条教程都是编译期常量，页面不发请求。页尾自测因未登记而整块不出现；相关主题稳定为 4 条。', { tone: 'info' })}
      <div class="s9-osw-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：自测未登记、相关主题已登记；页面主体不补 0、不补示例读数、不补链接。')}
    `, { className: 's9-osw-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态索引只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-osw-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-osw-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-osw-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左侧文字 + 右侧 360px 目录索引；4 项读数一行；01 每层两列项目卡；02 工位两列；03 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，目录索引整宽且 ≤ 480px；读数 2×2；01 每层仍两列、卡内收；02 工位单列；03 页尾单列。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；读数 2×2；01 每层单列，层头折成两行；02 工位单列，路由移到说明下；03 页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 24 个项目、6 类与 12 条教程；名称、域名与长句换行不截断，页面与卡片内都不横向滚。')}
    </div>
    <div class="s9-osw-layouts-foot">${F.note('本页无输入、筛选、排序、收藏、详情、下载、评分或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-osw-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 一条阅读顺序') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-osw-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 图标 workflow / 签名 read', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('项目条目'), `${C.projects} 条 × 4 字段：名称 / 分类 / 说明 / url（逐字）`, 'ham_web_core::open_source::OSS_PROJECTS', F.badge('静态数据', 'accent')],
          [F.mono('教程条目'), `${C.guides} 条 × 3 字段：路由 / 名称 / 说明（逐字）`, 'ham_web_core::open_source::DIY_GUIDES', F.badge('静态数据', 'accent')],
          [F.mono('分类顺序'), `${C.categories} 类：SDR / 数字 / 日志 / 卫星 / 网络 / 硬件`, 'ham_web_core::open_source::OSS_CATEGORIES', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${C.projects} 个项目 · ${C.categories} 类 · ${C.guides} 条教程 · ${C.strings} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('项目编号与域名'), 'P01–P24 · 24 个来源域名', '编号按 core 原序；域名由 url 主机名派生', F.badge('呈现派生')],
          [F.mono('目录索引'), '6 行分类 + 每类柱长 + EXT / SITE 比例条', '只复述项目数与两类落点，不是推荐度', F.badge('呈现派生')],
          [F.mono('页尾自测'), '0 题：/open-source 不在 TOPIC_TOPS', 'topic_quiz::TOPIC_TOPS 未登记', F.badge('缺席')],
          [F.mono('相关主题'), `${C.related} 条：SDR · 日志与竞赛软件 · 天线 DIY · 开放 API`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：${C.projects} 个项目（名称 + 分类 · 说明）+ ${C.guides} 条教程`, 'core::search::triples（另有路由入口 1 条）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.translated} 个译键：分类 6 + 项目说明 24 + 教程 12×2；24 个项目名不译`, 'data/knowledge-i18n/{en,es}/open_source.json', F.badge('译文层')],
          [F.mono('溯源'), '无', 'OpenSourcePage 未挂 ProvenanceNote', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空（open_source 单测：项目 ≥ 15 / 分类全覆盖 / 教程 ≥ 8）', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求 / 不代理外链', '页面只读；外链离开本站', F.badge('只读')],
          [F.mono('工具边界'), 'SDR /sdr；GNU Radio /gnuradio；天线 DIY /antenna-diy；日志软件 /logging-software', '本页不引用这些页面的读数', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.strings} 段 = ${C.projects} × 2 + ${C.guides} × 2 + ${C.categories}；其中 ${C.translated} 段有 en / es 译文，24 个项目名按原文显示。层号、项目编号、来源域名、工位编号、EXT / SITE 标签与目录柱长都是版式层，不改写任何原文。`)}
    ${F.note('页尾相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档、不写 URL，也不检查外链是否可用。')}
  `, { className: 's9-osw-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 两张卡片；读者先看到 6 个分类标题', '页头 + **360px 目录索引** + 4 项读数 + 三步读法；先看到 6 层用途与 EXT / SITE 两种落点'],
    ['结构', '「精选开源项目」卡 + 「DIY 与自制教程」卡，两块等权平铺', '**页头 → 01 外链仓 → 02 站内工位 → 03 页尾**；站外与站内不再同权'],
    ['项目呈现', '6 个分类标题下 24 条双列链接行；说明只是次行小字', '**6 层货架 + 24 张项目卡**：层号 / 项目编号 / 名称 / 说明 / 来源域名 / EXT'],
    ['教程呈现', '12 行 divide-y 列表，标题与说明挤在一行', '**12 张工位单**：D## / 名称 / 说明 / SITE 站内路由；编号建立顺序'],
    ['站外 / 站内边界', '只靠外链图标与「站内列表」区分', '**实线货架 vs 虚线工位** + EXT / SITE 双计数与比例条 + 域名 / 路由逐条标注'],
    ['页尾', '相关主题 4 条直接接在教程卡后，没有自测', '**03 页尾三格**：自测 0 题（缺席）/ 相关 4 / 溯源缺席，位置与行为不变'],
    ['手机', '两张长卡单列，项目 2,257px + 教程 804px；编号与落点不可见', '货架单列、工位单列；编号横置，域名 / 路由不丢，不横向滚'],
    ['视觉', '文档式分类标题与链接行，缺少「索引台」感', '**外链仓 / 货架 / 工位 / 来源域名 / 路由**；六色只区分用途层'],
    ['能力', '24 个外链 + 12 条站内路由的静态索引', '**一条不多**：无搜索框 / 筛选 / 排序 / 收藏 / 详情 / 下载 / 评分 / 进度 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-osw-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页尺寸与逐项对照见 docs/design/modern/s9-open-source-page-redesign.md §1.2、§6；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-osw-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 9 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-osw-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 目录索引 + 读法）→ 4 项读数 → 01 外链仓 → 02 站内工位 → 03 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note'],
          ['差异清单', `本页 = ${C.projects} 个项目 × 3 字段 + ${C.guides} 条教程 + ${C.categories} 类用途；无输入 / 筛选 / 排序 / 详情 / 收藏 / 下载 / 评分 / 进度 / 存储。`],
          ['相邻页面', '/sdr 软件定义无线电；/logging-software 日志与竞赛软件；/antenna-diy 天线 DIY；/developers 开放 API。本页只做静态索引。'],
          ['覆盖路由', '/open-source · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-osw-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · DUAL CATALOG', 'advanced 族 · 静态索引') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-osw-page">
    ${head}
    ${readout}
    ${shelf}
    ${bench}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
