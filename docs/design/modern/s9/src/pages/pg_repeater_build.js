/* S9 CONSOLE · s9/src/pages/pg_repeater_build.js · 中继台建设与维护（/repeater-build）页面级板
   功能基线：crates/app/src/pages/repeater_build.rs（KnowledgePage 的两个静态区块）
   + crates/core/src/repeater_build.rs::{REPEATER_BUILD 5 对, REPEATER_MAINT 4 条}
   + 路由外壳追加的「自测 3 题」（/repeater-build → 操作）与「相关主题」3 条。
   版面：页头（身份 + 台站铭牌）→ 01 台站剖面与五要素
        → 02 维护四则 → 03 页尾位置
        → 版式状态 / 数据契约 / 族级参考。

   5 条建设要素（术语 + 说明）与 4 条维护要点共 14 段原文逐字照录；
   剖面、B1–B5 编号、分组标签、摘词、维护小图与铭牌读数都是呈现派生：
   字段只从原文句子与括注中拆出，不新增设备、频点、数值、施工步骤或巡检状态。
   设计板不读题库、不写 URL / 存储、不发请求；页尾块由 main_content.rs 追加，本板只标位置。
   真实口径、实测与差异见 docs/design/modern/s9-repeater-build-page-redesign.md。 */

/* crates/core/src/repeater_build.rs::REPEATER_BUILD（5 条，源顺序照录）。
   en / domain / keys 只从原文摘词或归类，不新增第 6 条，也不表示施工顺序。 */
S9.RPB_BUILD = [
  {
    no: 'B1',
    key: 'site',
    tone: 'accent',
    en: 'SITE',
    term: '选址',
    domain: '台站',
    text: '选高处以扩大覆盖，兼顾电源、天线与馈线条件。',
    keys: ['高处', '扩大覆盖', '电源 / 天线 / 馈线'],
  },
  {
    no: 'B2',
    key: 'duplexer',
    tone: 'blue',
    en: 'DUPLEXER',
    term: '双工器',
    domain: '射频',
    text: '收发共用天线，需足够收发隔离度（通常 ≥ 80dB）。',
    keys: ['收发共用天线', '收发隔离度', '通常 ≥ 80dB'],
  },
  {
    no: 'B3',
    key: 'antenna',
    tone: 'green',
    en: 'ANTENNA',
    term: '天线',
    domain: '射频',
    text: '高增益全向或定向天线，馈线损耗要小。',
    keys: ['高增益', '全向或定向', '馈线损耗要小'],
  },
  {
    no: 'B4',
    key: 'power',
    tone: 'gold',
    en: 'POWER',
    term: '电源',
    domain: '供电',
    text: 'UPS + 电池，保证停电仍能工作。',
    keys: ['UPS + 电池', '停电仍能工作'],
  },
  {
    no: 'B5',
    key: 'offset',
    tone: 'violet',
    en: 'OFFSET',
    term: '频率',
    domain: '频差',
    text: '按当地频率协调结果设定输入 / 输出频差（如 ±5MHz）。',
    keys: ['频率协调', '输入/输出', '如 ±5MHz'],
  },
];

/* crates/core/src/repeater_build.rs::REPEATER_MAINT（4 条，源顺序照录）。
   tag / en / objects 只从正文摘词；不补周期、阈值、检查表状态或负责人。 */
S9.RPB_MAINT = [
  {
    no: 'M1',
    key: 'test',
    tone: 'accent',
    en: 'TEST',
    tag: '检测',
    text: '定期检测输出功率、驻波比与接收灵敏度。',
    objects: ['输出功率', '驻波比', '接收灵敏度'],
  },
  {
    no: 'M2',
    key: 'log',
    tone: 'blue',
    en: 'LOG',
    tag: '记录',
    text: '记录通联日志与故障，便于追溯与排障。',
    objects: ['通联日志', '故障', '追溯与排障'],
  },
  {
    no: 'M3',
    key: 'ground',
    tone: 'green',
    en: 'GROUND',
    tag: '防雷',
    text: '做好防雷接地，雷雨季节前重点检查。',
    objects: ['防雷接地', '雷雨季节前', '重点检查'],
  },
  {
    no: 'M4',
    key: 'comply',
    tone: 'gold',
    en: 'COMPLY',
    tag: '合规',
    text: '遵守频率协调与执照要求，避免干扰其他台站。',
    objects: ['频率协调', '执照要求', '避免干扰其他台站'],
  },
];

/* core::related::RELATED['/repeater-build'] 的三条目标（顺序即外壳展示顺序）。 */
S9.RPB_RELATED = [
  { name: '中继台与网关', route: '/repeater' },
  { name: '天线架设', route: '/antenna-installation' },
  { name: '接地与防雷', route: '/grounding' },
];

S9.RPB_COUNT = {
  build: S9.RPB_BUILD.length,
  maint: S9.RPB_MAINT.length,
  related: S9.RPB_RELATED.length,
  quiz: 3,
  search: S9.RPB_BUILD.length + S9.RPB_MAINT.length,
  segments: S9.RPB_BUILD.length * 2 + S9.RPB_MAINT.length,
  trans: S9.RPB_BUILD.length * 2 + S9.RPB_MAINT.length,
  domains: new Set(S9.RPB_BUILD.map((b) => b.domain)).size,
};

/* ---------- 维护小图：只表达「检测 / 记录 / 防雷 / 合规」的物件形态 ---------- */
S9.rpbMaintFig = (key) => {
  const common = 'class="s9-rpb-maint-svg" viewBox="0 0 56 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  if (key === 'test') {
    return `<svg ${common} aria-hidden="true">
      <path d="M8 42h40"></path>
      <path d="M14 42V26M28 42V16M42 42V32"></path>
      <path d="M28 8v5"></path>
      <path d="M10 48h36" stroke-opacity=".45"></path>
    </svg>`;
  }
  if (key === 'log') {
    return `<svg ${common} aria-hidden="true">
      <rect x="12" y="8" width="32" height="40" rx="2"></rect>
      <path d="M18 18h20M18 26h20M18 34h12"></path>
      <path d="M8 12h4v26" stroke-opacity=".45"></path>
    </svg>`;
  }
  if (key === 'ground') {
    return `<svg ${common} aria-hidden="true">
      <path d="M32 7L22 26h7l-4 12 14-18h-8l6-13z"></path>
      <path d="M18 43h28M22 48h20M27 53h10"></path>
    </svg>`;
  }
  return `<svg ${common} aria-hidden="true">
    <path d="M14 8h24l8 8v32H14z"></path>
    <path d="M38 8v8h8"></path>
    <path d="M20 24h18M20 30h18M20 36h9"></path>
    <circle cx="38" cy="42" r="7"></circle>
    <path d="M34 42l3 3 5-6"></path>
  </svg>`;
};

/* ---------- 页头剖面：五个要素在台站里的示意位置 ----------
   画布 360×300，地面 y=272；只画关系：高处、天线与覆盖、机柜里的双工器与电源、左上角的频差尺。
   不标真实比例、不画接线、不补频点。B1–B5 的对照在下方条目的编号里。 */
S9.rpbHatch = () => Array.from({ length: 30 }, (_, i) => `M${i * 12} 272 l-5 8`).join('');

S9.rpbFigureSvg = () => {
  const label = '台站剖面示意：左侧高处为选址，右侧桅杆顶部是天线，外围弧线表示覆盖；下方机柜上层是双工器，分出发与收两路，中间标注隔离度通常 ≥ 80 dB；下层是电源，标注 UPS + 电池；左上角是频差尺，输入与输出之间是频差，示例 ±5 MHz。示意不按真实比例，不是接线图或施工图。';
  return `<svg class="s9-rpb-figure-svg" viewBox="0 0 360 300" role="img" aria-label="${escText(label)}">
    <g class="s9-rpb-fig-ground" aria-hidden="true">
      <path d="M0 272H360"></path>
      <path d="${S9.rpbHatch()}"></path>
      <path class="s9-rpb-fig-hill" d="M0 272C40 272 64 258 92 244C122 228 150 220 184 220H316C336 220 350 230 360 240V272Z"></path>
    </g>

    <g class="s9-rpb-fig-cover" aria-hidden="true">
      <circle cx="240" cy="64" r="26"></circle>
      <circle cx="240" cy="64" r="42"></circle>
      <circle cx="240" cy="64" r="58"></circle>
    </g>

    <g class="s9-rpb-fig-antenna" aria-hidden="true">
      <path d="M240 204V78"></path>
      <path d="M240 78V46"></path>
      <path d="M228 62H252"></path>
      <path d="M232 54H248"></path>
      <path d="M236 46H244"></path>
    </g>

    <g class="s9-rpb-fig-cab" aria-hidden="true">
      <rect x="150" y="194" width="180" height="74" rx="4"></rect>
      <rect x="162" y="202" width="156" height="36" rx="2"></rect>
      <rect x="162" y="244" width="156" height="20" rx="2"></rect>
      <path d="M240 194V202"></path>
    </g>

    <g class="s9-rpb-fig-freq" aria-hidden="true">
      <rect x="12" y="16" width="138" height="96" rx="4"></rect>
      <path d="M26 72H136"></path>
      <path d="M46 65V79M116 65V79"></path>
      <path d="M50 72H112"></path>
      <path d="M50 72l6-4M50 72l6 4"></path>
      <path d="M112 72l-6-4M112 72l-6 4"></path>
    </g>

    <g class="s9-rpb-fig-labels" aria-hidden="true">
      <text x="24" y="36" class="s9-rpb-fig-label">频差</text>
      <text x="81" y="60" class="s9-rpb-fig-mono" text-anchor="middle">如 ±5 MHz</text>
      <text x="46" y="96" class="s9-rpb-fig-label" text-anchor="middle">输入</text>
      <text x="116" y="96" class="s9-rpb-fig-label" text-anchor="middle">输出</text>
      <text x="58" y="252" class="s9-rpb-fig-label" text-anchor="middle">高处</text>
      <text x="286" y="52" class="s9-rpb-fig-label">天线</text>
      <text x="306" y="84" class="s9-rpb-fig-label">覆盖</text>
      <text x="186" y="225" class="s9-rpb-fig-label" text-anchor="middle">发</text>
      <text x="294" y="225" class="s9-rpb-fig-label" text-anchor="middle">收</text>
      <text x="240" y="219" class="s9-rpb-fig-label" text-anchor="middle">双工器</text>
      <text x="240" y="233" class="s9-rpb-fig-mono" text-anchor="middle">≥ 80 dB</text>
      <text x="186" y="258" class="s9-rpb-fig-label" text-anchor="middle">电源</text>
      <text x="266" y="258" class="s9-rpb-fig-mono" text-anchor="middle">UPS + 电池</text>
    </g>
  </svg>`;
};

S9.rpbFigure = () => `<div class="s9-rpb-figure">
  <div class="s9-rpb-figure-head"><span>台站剖面 / SECTION</span><span class="s9-mono">示意 · 非比例</span></div>
  <div class="s9-rpb-figure-body">${S9.rpbFigureSvg()}</div>
  <div class="s9-rpb-figure-legend" role="list" aria-label="剖面中的五个建设要素">
    ${S9.RPB_BUILD.map((b) => `<span class="s9-rpb-legend" data-tone="${b.tone}" role="listitem"><b class="s9-mono">${b.no}</b>${escText(b.term)}</span>`).join('')}
  </div>
  <p class="s9-rpb-figure-note">剖面只画五要素的示意位置，不表示施工顺序、真实比例或接线。</p>
</div>`;

/* ---------- 建设要素行：原文整句 + 摘词 ---------- */
S9.rpbRow = (b) => `<article class="s9-rpb-row" id="rpb-${b.key}" data-tone="${b.tone}" role="listitem">
  <div class="s9-rpb-row-no">
    <b class="s9-mono">${b.no}</b>
    <i class="s9-rpb-row-rule" aria-hidden="true"></i>
  </div>
  <div class="s9-rpb-row-name">
    <b>${escText(b.term)}</b>
    <i class="s9-mono">${escText(b.en)} · ${escText(b.domain)}</i>
  </div>
  <p>${escText(b.text)}</p>
  <div class="s9-rpb-keys">${b.keys.map((k) => `<span class="s9-rpb-key">${escText(k)}</span>`).join('')}</div>
</article>`;

/* ---------- 维护卡：原文整句 + 对象摘词 + 小图 ---------- */
S9.rpbMaintCard = (m) => `<article class="s9-rpb-maint" data-tone="${m.tone}" role="listitem">
  <div class="s9-rpb-maint-head">
    <span class="s9-rpb-maint-no s9-mono">${m.no}</span>
    <span class="s9-rpb-maint-tag">${escText(m.tag)}</span>
    <span class="s9-rpb-maint-en s9-mono">${escText(m.en)}</span>
  </div>
  <div class="s9-rpb-maint-body">
    <div class="s9-rpb-maint-text">
      <p>${escText(m.text)}</p>
      <div class="s9-rpb-keys">${m.objects.map((o) => `<span class="s9-rpb-key">${escText(o)}</span>`).join('')}</div>
    </div>
    <span class="s9-rpb-maint-fig">${S9.rpbMaintFig(m.key)}</span>
  </div>
</article>`;

S9.B.pg_repeater_build = () => {
  const C = S9.RPB_COUNT;
  const contract = S9.routeDataContract('/repeater-build', 'operating');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-rpb-head" ${S9.attrI(1)}>
    <div class="s9-rpb-head-main">
      <span class="s9-rpb-kicker s9-mono">REFERENCE / REPEATER SITE</span>
      <div class="s9-rpb-title-row">
        <h2 class="s9-h s9-rpb-title">中继台建设与维护</h2>
        <span class="s9-rpb-title-mod s9-mono">建设 / BUILD</span>
        <span class="s9-rpb-count s9-mono">${C.build} 个建设要素 · ${C.maint} 条维护要点 · ${C.related} 条相关主题</span>
      </div>
      <p class="s9-rpb-sub">选址 · 双工器 · 覆盖 · 维护</p>
      <p class="s9-rpb-scope">本页只收选址、双工器、天线、电源与频率的原文要点，以及四条维护纪律；中继查询归中继台与网关，天线施工归天线架设，防雷归接地与防雷。</p>
      <div class="s9-rpb-read" role="group" aria-label="读法：先看剖面定位，再读五条原文，最后记维护四条">
        <b>读法</b>
        <span><i class="s9-mono">01</i>剖面定位</span>
        <span><i class="s9-mono">02</i>原文核对</span>
        <span><i class="s9-mono">03</i>维护四条</span>
      </div>
      <div class="s9-rpb-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('NO INPUT · 只读')}</div>
    </div>
    <div class="s9-rpb-head-side">
      <div class="s9-rpb-plate" role="group" aria-label="中继台台站铭牌：5 个建设要素、4 条维护要点；双工器收发隔离度通常不低于 80 dB，频差示例 ±5 MHz">
        <span class="s9-rpb-rivet s9-rpb-rivet--tl" aria-hidden="true"></span>
        <span class="s9-rpb-rivet s9-rpb-rivet--tr" aria-hidden="true"></span>
        <span class="s9-rpb-rivet s9-rpb-rivet--bl" aria-hidden="true"></span>
        <span class="s9-rpb-rivet s9-rpb-rivet--br" aria-hidden="true"></span>
        <div class="s9-rpb-plate-head"><span>STATION PLATE</span><span class="s9-mono">SIG · READ</span></div>
        <div class="s9-rpb-plate-title"><b>中继台</b><i class="s9-mono">REPEATER SITE</i></div>
        <div class="s9-rpb-plate-specs">
          <div class="s9-rpb-plate-spec">
            <b class="s9-mono">≥ 80 dB</b>
            <span>收发隔离度 · 通常</span>
            <i>双工器</i>
          </div>
          <div class="s9-rpb-plate-spec">
            <b class="s9-mono">±5 MHz</b>
            <span>频差 · 示例</span>
            <i>输入 / 输出</i>
          </div>
        </div>
        <div class="s9-rpb-plate-foot">
          <span><b class="s9-mono">${C.build}</b> 建设要素</span>
          <span><b class="s9-mono">${C.maint}</b> 维护要点</span>
        </div>
        <p class="s9-rpb-plate-note">两个数值摘自原文：「通常 ≥ 80dB」「如 ±5MHz」；不是本台实测。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 台站剖面与五要素 ---------- */
  const sitePanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpb-site-h">台站剖面与五项建设要素：选址、双工器、天线、电源与频率</h3>
    <p class="s9-rpb-lead">五项按 core 源顺序排列：选址、双工器、天线、电源、频率。左侧剖面只画示意位置，右侧每行保留原文整句；编号 B1–B5 只用于对照，不表示施工顺序。</p>
    <div class="s9-rpb-site-body">
      ${S9.rpbFigure()}
      <div class="s9-rpb-rows" role="list" aria-label="五项建设要素">${S9.RPB_BUILD.map(S9.rpbRow).join('')}</div>
    </div>
    <div class="s9-rpb-foot">${F.note('剖面、B1–B5、英文标签与「台站 / 射频 / 供电 / 频差」分组只服务扫读：位置不按真实比例，不是接线图或施工图；摘词只从原文取词，原文整句仍是唯一事实。')}</div>
  `, { className: 's9-rpb-site', attrs: `aria-labelledby="rpb-site-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 台站剖面与五要素 / SITE SECTION', `${C.build} 项 · B1–B5 · 原文照录`) })}`;

  /* ---------- 02 维护四则 ---------- */
  const maintPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rpb-maint-h">维护四则：检测、记录、防雷与合规</h3>
    <p class="s9-rpb-lead">四条并列。原文只在 M1 写「定期」、在 M3 写「雷雨季节前」，M2 / M4 没有周期词 —— 不补排期、不补检查表状态。</p>
    <div class="s9-rpb-maint-grid" role="list" aria-label="四条维护要点">${S9.RPB_MAINT.map(S9.rpbMaintCard).join('')}</div>
    <div class="s9-rpb-foot">${F.note('四条按 core 源顺序；卡片标签（检测 / 记录 / 防雷 / 合规）、对象摘词与小图只从原文取词，不表示优先级、执行顺序、周期或负责人。本页没有勾选、打卡、提醒或记录功能。')}</div>
  `, { className: 's9-rpb-maint-panel', attrs: `aria-labelledby="rpb-maint-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 维护四则 / MAINTENANCE', `${C.maint} 条 · 检测 / 记录 / 防雷 / 合规`) })}`;

  /* ---------- 03 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-rpb-after-body">
      <div class="s9-rpb-after-cell">
        <div class="s9-rpb-after-head">
          <span class="s9-rpb-after-no s9-mono">01</span>
          <span class="s9-rpb-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-rpb-after-figure"><b class="s9-mono">${C.quiz}</b><span class="s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /repeater-build → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。候选不足按实际条数，无候选时整块不出现。</p>
      </div>
      <div class="s9-rpb-after-cell">
        <div class="s9-rpb-after-head">
          <span class="s9-rpb-after-no s9-mono">02</span>
          <span class="s9-rpb-after-flag s9-mono">静态登记 · ${C.related} 条</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-rpb-topics">${S9.RPB_RELATED.map((t) => {
          const board = routeBoardId(t.route);
          return `<a class="s9-rpb-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(t.name)}</a>`;
        }).join('')}</div>
        <p class="s9-note">三条由 core::related::RELATED 登记：中继台与网关、天线架设、接地与防雷。</p>
      </div>
    </div>
    <div class="s9-rpb-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本页没有溯源行，本板不补一条没有来源戳的「依据」。')}</div>
  `, { className: 's9-rpb-after', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('03 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-rpb-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-rpb-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-rpb-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rpb-layouts">
      ${layoutCard('桌面', '', '≥ 1281px', '页头左文右 300px 铭牌；01 左 320px 剖面 + 右五条要素行；02 2 × 2 维护卡；03 页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1280px', '页头纵排、铭牌整宽；01 剖面在上、五条要素行整宽；02 2 × 2；03 页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排；铭牌保留两枚读数；01 / 02 单列；03 页尾单列。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-rpb-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排、译文回退与页尾外壳块的可见性。')}</div>
  `, { className: 's9-rpb-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rpb-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '/repeater-build · 标题「中继台建设与维护」· 副标题「选址 · 双工器 · 覆盖 · 维护」· 分组「通联 · 活动」· 签名 read', 'registry.rs · shell.json · radio.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('建设要素'), `${C.build} 对：术语 + 说明（逐字）`, 'ham_web_core::repeater_build::REPEATER_BUILD', F.badge('静态数据', 'accent')],
          [F.mono('维护要点'), `${C.maint} 条：正文（逐字）`, 'ham_web_core::repeater_build::REPEATER_MAINT', F.badge('静态数据', 'accent')],
          [F.mono('剖面 / 分组 / 摘词'), '台站剖面；B1–B5；台站 / 射频 / 供电 / 频差；每行 2–3 枚摘词', '设计板派生 · 只取原文词与括注', F.badge('派生')],
          [F.mono('铭牌读数'), '≥ 80 dB（原文「通常 ≥ 80dB」）· ±5 MHz（原文「如 ±5MHz」）', '设计板派生 · 只摘原文数值', F.badge('派生')],
          [F.mono('页尾自测'), '/repeater-build → 操作，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), '中继台与网关 · 天线架设 · 接地与防雷 3 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条知识条目 + 页面入口`, 'core::search（5 对 + 4 条）', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）：5 术语 + 5 说明 + 4 条要点`, `data/knowledge-i18n/{en,es}/repeater_build.json（${C.trans} 键）`, F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（repeater_build_data_populated 断言：建设 ≥ 5 / 维护非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('工具边界'), '不含中继查询、频点表、天线施工或防雷指南；/repeater、/frequencies、/antenna-installation、/grounding 各有专页', '本页不引用工具数据', F.badge('边界')],
          [F.mono('数值口径'), '80 dB 是原文的通常隔离度，±5 MHz 是原文的频差示例；都不是本台实测值', '设计板只摘原文数值', F.badge('派生')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`${C.segments} 段 = ${C.build} 个术语 + ${C.build} 段说明 + ${C.maint} 条要点；${C.trans} 个译键覆盖全部 14 段，没有不译的专名。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。`)}
    ${F.note('区块英文小标（SITE SECTION / MAINTENANCE）是设计标注，不是产品译文。')}
  `, { className: 's9-rpb-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rpb-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 台站铭牌）→ 01 台站剖面与五要素 → 02 维护四则 → 03 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.build} 个建设要素 + ${C.maint} 条维护要点；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/repeater 中继台与网关；/antenna-installation 天线架设；/grounding 接地与防雷；/frequencies 常用频率；/bandplan 波段规划。'],
          ['覆盖路由', '/repeater-build · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rpb-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rpb-page">
    ${head}
    ${sitePanel}
    ${maintPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
