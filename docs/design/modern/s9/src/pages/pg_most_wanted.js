/* S9 CONSOLE · s9/src/pages/pg_most_wanted.js · DXCC 稀有度榜单（/most-wanted）页面级板
   功能基线：crates/app/src/pages/most_wanted/（most_wanted_page / live_ranking / wanted_tracker）
   + crates/core/src/most_wanted.rs（WANTED_CONCEPTS / WANTED_TIPS / WANTED_ENTITIES / wanted_prefix）
   + server/src/most_wanted.rs（GET /api/most-wanted，Club Log，缓存 6 小时，最多 30 条）。
   版面：页头（身份 + 20 实体阶梯样本）→ 4 项读数
        → 01 实时稀有榜（Club Log，只读）
        → 02 猎取清单（20 条内置实体，手动勾选 ∪ 日志识别）
        → 03 读法与策略（4 条概念 + 4 条策略）
        → 04 页尾（自测 / 相关主题 / 溯源缺席）
        → 状态 / 版式 / 契约 / 改版 / 族级。
   实时榜的名次条只按名次递减，不表示通联量；清单分组只把 core 已有的稀有度第三列显性化，
   组内保持 core 原序；20 条实体、4 条概念、4 条策略逐字照录。
   页面能力不变：一次 /api/most-wanted 请求、localStorage dxcc_wanted_done、日志前缀识别、
   搜索过滤、勾选与 20 格进度；不新增实体、排序、导出或第二个请求。
   真实口径与差异见 docs/design/modern/s9-most-wanted-page-redesign.md。 */

/* crates/core/src/most_wanted.rs::WANTED_CONCEPTS（4 条，逐字）。 */
S9.RARE_CONCEPTS = [
  { term: 'Most Wanted', desc: '按全球需求排行的稀有 DXCC 实体榜单，反映稀有程度。' },
  { term: '稀有度来源', desc: '由 Club Log 等平台根据全球通联日志统计活跃度。' },
  { term: '实体数量', desc: 'DXCC 实体约 340 个，其中部分常年无人设台。' },
  { term: '追台价值', desc: '稀有实体一旦有远征队出现，会吸引全球 pileup。' },
];

/* crates/core/src/most_wanted.rs::WANTED_TIPS（4 条，逐字）。 */
S9.RARE_TIPS = [
  '把最想要的实体加入守候列表，关注其远征动态。',
  '稀有台出现时按分区耐心等待，不要反复无序呼叫。',
  '利用传播预测选择最佳时间与波段冲击稀有实体。',
  '通联成功后及时确认（LoTW / QSL），避免错失奖状进度。',
];

/* crates/core/src/most_wanted.rs::WANTED_ENTITIES（20 条，前缀 / 实体 / 稀有度逐字）。 */
S9.RARE_ENTITIES = [
  { prefix: 'P5', name: '朝鲜', level: '极稀有' },
  { prefix: '3Y/B', name: '布韦岛', level: '极稀有' },
  { prefix: 'FT5/W', name: '克罗泽岛', level: '极稀有' },
  { prefix: 'KH1', name: '贝克岛 / 豪兰岛', level: '极稀有' },
  { prefix: '7O', name: '也门', level: '极稀有' },
  { prefix: 'BV9P', name: '东沙群岛', level: '稀有' },
  { prefix: 'VK0H', name: '赫德岛', level: '稀有' },
  { prefix: 'FT5/X', name: '凯尔盖朗岛', level: '稀有' },
  { prefix: 'ZS8', name: '爱德华王子 / 马里昂岛', level: '稀有' },
  { prefix: 'T33', name: '巴纳巴岛', level: '稀有' },
  { prefix: '9N', name: '尼泊尔', level: '稀有' },
  { prefix: 'XZ', name: '缅甸', level: '稀有' },
  { prefix: '3C', name: '赤道几内亚', level: '稀有' },
  { prefix: 'FT5/Z', name: '阿姆斯特丹岛', level: '稀有' },
  { prefix: '3Y/P', name: '彼得一世岛', level: '稀有' },
  { prefix: 'VP8S', name: '南桑威奇群岛', level: '稀有' },
  { prefix: '4W', name: '东帝汶', level: '较稀有' },
  { prefix: 'E4', name: '巴勒斯坦', level: '较稀有' },
  { prefix: 'A5', name: '不丹', level: '较稀有' },
  { prefix: '9U', name: '布隆迪', level: '较稀有' },
];

/* 稀有度三档：只把 core 第三列映射成色 + 三格热度，不新增档位。
   极稀有 5 / 稀有 11 / 较稀有 4；组内顺序与 core 原序一致。 */
S9.RARE_LEVELS = [
  { label: '极稀有', tone: 'gold', meter: 3 },
  { label: '稀有', tone: 'violet', meter: 2 },
  { label: '较稀有', tone: 'blue', meter: 1 },
];

/* 设计板示例勾选状态：手动 3 条 + 日志识别 3 条，合计 6 / 20。
   只为画清楚「已通联 = 手动 ∪ 日志」这一现有口径，不写真实存储。 */
S9.RARE_SAMPLE_MANUAL = ['BV9P', 'ZS8', '4W'];
S9.RARE_SAMPLE_LOG = ['P5', '3Y/B', 'KH1'];

/* 实时榜示例条目：只画 30 条的上限与名次排布，条数按服务端 TOP_N。
   编号取自真实 ADIF 码段，但名次不是 Club Log 当前榜；板内可见「示意样本」。 */
S9.RARE_LIVE_SAMPLE = [
  344, 24, 41, 20, 492, 505, 111, 131, 201, 490,
  369, 309, 49, 10, 199, 240, 511, 510, 306, 404,
  7, 15, 21, 33, 60, 75, 80, 110, 140, 150,
].map((adif, i) => ({ rank: i + 1, adif }));

S9.RARE_TEXT = {
  kicker: 'DXCC / MOST WANTED',
  title: 'DXCC 稀有度榜单',
  en: 'RARITY BOARD',
  sub: 'DXCC 世纪俱乐部最稀有榜 · 稀有实体追台',
  live: '01 实时稀有榜 / LIVE',
  watch: '02 猎取清单 / WATCHLIST',
  notes: '03 读法与策略 / FIELD NOTES',
  after: '04 页尾 / AFTER',
};

S9.RARE_COUNT = {
  entities: S9.RARE_ENTITIES.length,
  levels: S9.RARE_LEVELS.length,
  liveMax: 30,
  concepts: S9.RARE_CONCEPTS.length,
  tips: S9.RARE_TIPS.length,
  translated: 34,
  search: 8,
  related: 3,
  quiz: 3,
};

/* 页尾相关主题：core::related::RELATED 的 /most-wanted 三条（逐字）。 */
S9.RARE_RELATED = [
  { label: 'DX 技巧', path: '/dx' },
  { label: 'DX 远征', path: '/dxpedition' },
  { label: 'DX 奖状', path: '/awards' },
];

S9.rareLevel = (label) => S9.RARE_LEVELS.find(l => l.label === label) || S9.RARE_LEVELS[2];
S9.rareCountOf = (label) => S9.RARE_ENTITIES.filter(e => e.level === label).length;
S9.rareIsDone = (prefix) =>
  S9.RARE_SAMPLE_MANUAL.includes(prefix) || S9.RARE_SAMPLE_LOG.includes(prefix);
S9.rareIsLog = (prefix) => S9.RARE_SAMPLE_LOG.includes(prefix);

/* 三格热度：只编码 core 已有的「极稀有 / 稀有 / 较稀有」，文字标签始终同屏。 */
S9.rareMeter = (n) => `<span class="s9-rare-meter" aria-hidden="true">${
  [1, 2, 3].map(i => `<i data-on="${i <= n ? '1' : '0'}"></i>`).join('')
}</span>`;


S9.rareLiveRow = (e) => {
  const tone = e.rank <= 3 ? 'gold' : e.rank <= 10 ? 'blue' : 'muted';
  const width = Math.max(8, Math.round(100 - (e.rank - 1) * 3.1));
  return `<div class="s9-rare-live-row" data-tone="${tone}" role="listitem" aria-label="第 ${e.rank} 名，ADIF 编号 ${e.adif}">
    <span class="s9-rare-live-rank s9-mono">${String(e.rank).padStart(2, '0')}</span>
    <span class="s9-rare-live-main">
      <span class="s9-rare-live-adif"><span class="s9-label">ADIF</span><b class="s9-mono">${e.adif}</b></span>
      <span class="s9-rare-live-bar" aria-hidden="true"><i style="width:${width}%"></i></span>
    </span>
  </div>`;
};

S9.rareEntityRow = (e) => {
  const lv = S9.rareLevel(e.level);
  const done = S9.rareIsDone(e.prefix);
  const log = S9.rareIsLog(e.prefix);
  const label = `${e.name}（${e.prefix}），${done ? '已通联' : '未通联'}${log ? '；来源：通联日志' : ''}`;
  return `<div class="s9-rare-row" data-tone="${lv.tone}" data-done="${done ? '1' : '0'}" data-log="${log ? '1' : '0'}">
    ${F.choice('', {
      state: done ? 'on' : 'off',
      extra: `aria-label="${escText(label)}"`,
    })}
    <span class="s9-rare-prefix s9-mono">${escText(e.prefix)}</span>
    <span class="s9-rare-name">${escText(e.name)}</span>
    ${log ? '<span class="s9-rare-logflag s9-mono">日志</span>' : '<span class="s9-rare-logflag" aria-hidden="true"></span>'}
    <span class="s9-rare-level">${S9.rareMeter(lv.meter)}<span>${escText(e.level)}</span></span>
  </div>`;
};

S9.rareGroup = (lv) => {
  const items = S9.RARE_ENTITIES.filter(e => e.level === lv.label);
  const done = items.filter(e => S9.rareIsDone(e.prefix)).length;
  const gid = `rare-group-${lv.meter}`;
  return `<div class="s9-rare-group" data-tone="${lv.tone}">
    <div class="s9-rare-group-head">
      ${S9.rareMeter(lv.meter)}
      <h4 id="${gid}">${escText(lv.label)}</h4>
      <span class="s9-rare-group-count s9-mono">${String(items.length).padStart(2, '0')}</span>
      <span class="s9-rare-group-done">示例 <b class="s9-mono">${String(done).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</b></span>
      <span class="s9-rare-group-src s9-mono">CORE ORDER</span>
    </div>
    <div class="s9-rare-rows" role="group" aria-labelledby="${gid}">
      ${items.map(S9.rareEntityRow).join('')}
    </div>
  </div>`;
};

S9.rareLadderSpecimen = () => {
  const bands = S9.RARE_LEVELS.map((lv) => {
    const count = S9.rareCountOf(lv.label);
    const pct = Math.round((count / S9.RARE_COUNT.entities) * 100);
    return `<div class="s9-rare-ladder-band" data-tone="${lv.tone}">
      ${S9.rareMeter(lv.meter)}
      <span class="s9-rare-ladder-label">${escText(lv.label)}</span>
      <b class="s9-mono">${String(count).padStart(2, '0')}</b>
      <span class="s9-rare-ladder-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    </div>`;
  }).join('');
  return `<aside class="s9-rare-specimen" role="img" aria-label="结构示意：20 个内置稀有实体按极稀有 5、稀有 11、较稀有 4 三档分组；这是结构样本，不是实时榜单，也不含个人进度。">
    <div class="s9-rare-specimen-head"><span class="s9-mono">RARITY LADDER · 结构样本</span><span class="s9-mono">NON-LIVE</span></div>
    <div class="s9-rare-ladder">${bands}</div>
    <div class="s9-rare-specimen-ticks" aria-hidden="true">${Array.from({ length: 20 }, () => '<i></i>').join('')}</div>
    <p class="s9-rare-specimen-note">20 个实体 = 5 + 11 + 4；三档是 core 第三列，不是本页新增分类。</p>
    <div class="s9-rare-specimen-foot"><span class="s9-mono">SOURCE · WANTED_ENTITIES</span><span class="s9-mono">20 · 3 BANDS</span></div>
  </aside>`;
};

S9.rareConcept = (c, i) => `<li class="s9-rare-concept">
  <span class="s9-rare-note-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
  <div>
    <h4>${escText(c.term)}</h4>
    <p>${escText(c.desc)}</p>
  </div>
</li>`;

S9.rareTip = (tip, i) => `<li class="s9-rare-tip">
  <span class="s9-rare-note-no s9-mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
  <p>${escText(tip)}</p>
</li>`;

S9.rareAfterCell = (no, flag, figure, unit, title, body, extra = '') => `<div class="s9-rare-after-cell">
  <div class="s9-rare-after-head"><span class="s9-rare-after-no s9-mono" aria-hidden="true">${no}</span><span class="s9-rare-after-flag s9-mono">${flag}</span></div>
  <div class="s9-rare-after-figure"><span class="s9-rare-after-num s9-mono">${figure}</span><span class="s9-rare-after-unit s9-mono">${unit}</span></div>
  <h4>${title}</h4>
  ${extra}
  <p class="s9-note">${body}</p>
</div>`;

/* ---------- 页面板 ---------- */
S9.B.pg_most_wanted = () => {
  const C = S9.RARE_COUNT;
  const T = S9.RARE_TEXT;
  const contract = S9.routeDataContract('/most-wanted', 'operating');
  const doneTotal = S9.RARE_ENTITIES.filter(e => S9.rareIsDone(e.prefix)).length;
  const doneManual = S9.RARE_SAMPLE_MANUAL.length;
  const doneLog = S9.RARE_SAMPLE_LOG.length;
  const liveLeft = S9.RARE_LIVE_SAMPLE.slice(0, 15);
  const liveRight = S9.RARE_LIVE_SAMPLE.slice(15);

  /* ---------- 页头：身份 + 三档阶梯样本 ---------- */
  const head = `<div class="s9-rare-head" ${S9.attrI(1)}>
    <div class="s9-rare-head-main">
      <span class="s9-rare-kicker s9-mono">${T.kicker}</span>
      <div class="s9-rare-title-row">
        <h2 class="s9-h s9-rare-title">${T.title}</h2>
        <span class="s9-rare-title-en s9-mono">${T.en}</span>
        <span class="s9-rare-head-count s9-mono">${C.entities} 个内置实体 · ${C.levels} 档稀有度 · 实时榜最多 ${C.liveMax} 条</span>
      </div>
      <p class="s9-rare-sub">${escText(T.sub)}</p>
      <p class="s9-rare-intro">两份名单分开读：01 是 Club Log 的全球实时最稀有榜，只给名次与 ADIF 编号；02 是 ${C.entities} 个内置稀有实体的猎取清单，勾选进度存在本地，并自动识别通联日志里的呼号前缀。两份数据不能按名次对齐；03 保留 4 条概念与 4 条策略，页尾由路由外壳追加。</p>
      <div class="s9-rare-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-rare-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>看实时榜</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>对猎取清单</span>
        <span role="listitem" data-tone="violet"><b class="s9-mono">03</b>读概念与策略</span>
      </div>
      <div class="s9-rare-tags">
        ${F.tag('LIVE · 远端只读', { tone: 'blue' })}
        ${F.tag('WATCHLIST · 本地可写', { tone: 'gold' })}
        ${F.tag('SIG · BROWSE')}
      </div>
      <p class="s9-rare-bound"><span class="s9-mono">SCOPE</span>实时榜的 ADIF 编号在本页不映射实体名；内置清单也不含全部 DXCC 实体，只收录 20 个常被追的稀有前缀。个人奖状进度在 /log 与 /progress，DX 技巧在 /dx，远征动态在 /dxpedition。</p>
    </div>
    <div class="s9-rare-head-side">${S9.rareLadderSpecimen()}</div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-rare-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('rare', String(C.entities).padStart(2, '0'), '个', '内置实体', 'core 原序 · 20 条', 'accent')}
    ${F.readoutCard('rare', String(C.levels).padStart(2, '0'), '档', '稀有度', '5 · 11 · 4 三档', 'gold')}
    ${F.readoutCard('rare', String(C.liveMax), '条', '实时上限', 'Club Log · 6h 缓存', 'blue')}
    ${F.readoutCard('rare', String(C.concepts + C.tips).padStart(2, '0'), '条', '概念与策略', '4 条概念 + 4 条策略', 'violet')}
  </div>`;

  /* ---------- 01 实时稀有榜 ---------- */
  const live = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rare-live-h">Club Log 实时最稀有榜：名次与 ADIF 编号</h3>
    <p class="s9-rare-intro-p">整块是远端数据：进入页面时请求 <span class="s9-mono">/api/most-wanted</span>，返回名次与 ADIF 编号。名次是 Club Log 的全球需求序，不是 02 清单的稀有度顺序；本页不把 ADIF 编号猜成实体名。加载中、失败或返回空列表各有独立文案。</p>
    <div class="s9-rare-live-status">
      <span class="s9-rare-live-lamp" data-on="1" aria-hidden="true"></span>
      <span class="s9-rare-live-state s9-mono">READY · 示例</span>
      <span class="s9-rare-live-count s9-mono">${C.liveMax} / ${C.liveMax}</span>
      <span class="s9-rare-live-source s9-mono">SOURCE · CLUB LOG / api=1</span>
      ${F.tag('示意样本 · 非实时', { tone: 'gold' })}
    </div>
    <div class="s9-rare-live-legend">
      <span class="s9-mono">RANK</span>
      <span class="s9-mono">ADIF 实体编号</span>
      <span class="s9-mono">RANK BAR · 只按名次递减，不表示通联量</span>
    </div>
    <div class="s9-rare-live-grid" role="list" aria-label="实时最稀有榜示例：30 条，分两列按名次连续排列">
      <div class="s9-rare-live-col" role="presentation">${liveLeft.map(S9.rareLiveRow).join('')}</div>
      <div class="s9-rare-live-col" role="presentation">${liveRight.map(S9.rareLiveRow).join('')}</div>
    </div>
    <div class="s9-rare-foot">
      ${F.note('数据来自 Club Log，编号为 ADIF DXCC 实体编号（可对照 DXCC 实体表）。')}
      ${F.note(`服务端缓存 6 小时，最多返回 ${C.liveMax} 条；标题与计数取返回条数，不再写死「Top 15」。设计板用示意样本，真实页面以 /api/most-wanted 的 entries 为准。`)}
    </div>
  `, { className: 's9-rare-live-panel', attrs: `aria-labelledby="rare-live-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead(T.live, `Club Log · 最多 ${C.liveMax} 条 · 服务端缓存 6 小时`) })}`;

  /* ---------- 02 猎取清单 ---------- */
  const watch = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rare-watch-h">猎取清单：20 个内置稀有实体，按稀有度分三组，可搜索与勾选</h3>
    <p class="s9-rare-intro-p">第 02 块才是可操作的个人清单：勾选状态 = 手动勾选 ∪ 通联日志自动识别。分组只把 core 已有的第三列显性化，组内保持原序；搜索只过滤，不改勾选、不写入 URL。板内 6 / 20 是示例状态，不写真实存储。</p>
    <div class="s9-rare-watch-toolbar">
      <div class="s9-rare-search">
        <label class="s9-field-label" for="rare-q">搜索前缀或实体名</label>
        <div class="s9-rare-search-field">
          ${F.input({
            id: 'rare-q',
            placeholder: '搜索前缀或实体名…',
            ariaLabel: '搜索前缀或实体名',
            extra: 'autocomplete="off"',
          })}
          <span class="s9-rare-search-clear" aria-hidden="true">${F.icon('close')}</span>
        </div>
        <span class="s9-rare-search-hint s9-mono">20 / 20 条 · 不区分大小写</span>
      </div>
      <div class="s9-rare-progress">
        <div class="s9-rare-progress-head">
          <span>已通联</span>
          <b class="s9-mono">${String(doneTotal).padStart(2, '0')} / ${C.entities}</b>
          <span class="s9-rare-progress-flag s9-mono">示例状态</span>
        </div>
        <div aria-hidden="true">${F.progress(doneTotal, -1, C.entities)}</div>
        <div class="s9-rare-progress-sub">
          <span>手动 <b class="s9-mono">${String(doneManual).padStart(2, '0')}</b></span>
          <span>日志 <b class="s9-mono">${String(doneLog).padStart(2, '0')}</b></span>
          <span>固定行动色 · 不因满格转绿</span>
        </div>
      </div>
    </div>
    <div class="s9-rare-groups">
      ${S9.RARE_LEVELS.map(S9.rareGroup).join('')}
    </div>
    <div class="s9-rare-foot">
      ${F.note('勾选写入 dxcc_wanted_done（前缀数组）；日志识别按呼号 → DXCC 编号 → 这 20 个前缀匹配，命中的行带「日志」标签。日志来源不会因取消勾选而消失：取消只清手动记录。')}
      ${F.note(`搜索按前缀与实体名做不区分大小写的包含匹配；无命中时显示空态，进度与勾选不受影响。清单 ${C.entities} 条与 core 原序逐字照录；三档合计 5 + 11 + 4。`)}
    </div>
  `, { className: 's9-rare-watch', attrs: `aria-labelledby="rare-watch-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead(T.watch, `${C.entities} 个内置实体 · 手动勾选 + 日志识别 · 本地存储`) })}`;

  /* ---------- 03 读法与策略 ---------- */
  const notes = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rare-notes-h">稀有度概念与追台策略</h3>
    <div class="s9-rare-notes-grid">
      <div class="s9-rare-note-col">
        <div class="s9-rare-subhead"><h4>稀有度概念</h4><span class="s9-mono">CONCEPTS · 4</span></div>
        <ol class="s9-rare-concept-list">${S9.RARE_CONCEPTS.map(S9.rareConcept).join('')}</ol>
      </div>
      <div class="s9-rare-note-col">
        <div class="s9-rare-subhead"><h4>追台策略</h4><span class="s9-mono">FIELD NOTES · 4</span></div>
        <ol class="s9-rare-tip-list">${S9.RARE_TIPS.map(S9.rareTip).join('')}</ol>
      </div>
    </div>
    <div class="s9-rare-foot">${F.note('4 条概念与 4 条策略逐字照录 ham_web_core::most_wanted；中文经知识库词典翻译（34 组键）。编号只表示阅读顺序，不表示优先级。')}</div>
  `, { className: 's9-rare-notes', attrs: `aria-labelledby="rare-notes-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(T.notes, `${C.concepts} 条概念 · ${C.tips} 条策略 · 原文照录`) })}`;

  /* ---------- 04 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="rare-after-h">页尾：自测三题、相关主题三条与溯源缺席</h3>
    <div class="s9-rare-after-body">
      ${S9.rareAfterCell('01', '题库驱动 · 可空', String(C.quiz), '题', '自测',
        '按 /most-wanted → 操作 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。')}
      ${S9.rareAfterCell('02', '静态登记', String(C.related), '条', '相关主题',
        '三条相关主题由 core::related::RELATED 登记：DX 技巧 / DX 远征 / DX 奖状。跳转后离开本页，本板只标位置与顺序。',
        `<div class="s9-rare-after-topics">${S9.RARE_RELATED.map(x => F.tag(escText(x.label))).join('')}</div>`)}
      ${S9.rareAfterCell('03', '未挂载', '—', '无', '溯源',
        'MostWantedPage 未挂 ProvenanceNote；本页不画「依据 / 核对日期」。实时榜的来源与缓存口径写在上方 01 面板里。')}
    </div>
    <div class="s9-rare-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-rare-after', attrs: `aria-labelledby="rare-after-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(T.after, `路由外壳 · 自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 无溯源`) })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['实时榜 · 加载中', '显示「正在获取实时榜单…」与三行骨架；其他区块照常可用', '原页 LoadingBlock'],
    ['实时榜 · 失败 / 空', '显示「实时榜单暂不可用，以下为内置参考清单（按稀有度排序）。」；不补 0、不补假条目', '原页文案'],
    ['实时榜 · 少于 30 条', '按返回条数渲染；计数显示 N / 30 中的 N，不补足到 30', '服务端 TOP_N'],
    ['清单 · 0 / 20', '进度 0 / 20，20 格全空；三组行全部未勾选', '本地存档'],
    ['清单 · 20 / 20', '进度 20 / 20，仍保持行动色，不转绿；不弹成就', '固定主色'],
    ['清单 · 日志识别', '命中的行勾选并带「日志」标签；取消勾选只清手动记录，自动识别仍在', 'wanted_prefix'],
    ['搜索 · 命中', '只过滤行，保留分组骨架与进度；命中数显示在搜索框下', '本地过滤'],
    ['搜索 · 无命中', '显示「没有匹配的前缀或实体」空态；清空关键词恢复 20 条', '建议补文案'],
    ['译文缺失', 'en / es 缺译回退中文；前缀与 ADIF 数字不翻译', '译文层'],
    ['窄屏', '实时榜单列 30 行、清单单列三组；长实体名换行不截断，不横向滚', '版式状态'],
    ['页面级加载 / 错误', '没有：除实时榜外全部是本地数据', '必须保持'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('建议') || n.includes('原页') ? '' : 'accent')]);
  const stateDemos = `<div class="s9-rare-demos">
    <div class="s9-rare-demo" data-tone="blue">
      <span class="s9-rare-demo-label s9-mono">LIVE · LOADING</span>
      <div class="s9-rare-demo-skel" aria-hidden="true"><i></i><i></i><i></i></div>
      <p>正在获取实时榜单…</p>
    </div>
    <div class="s9-rare-demo" data-tone="gold">
      <span class="s9-rare-demo-label s9-mono">LIVE · ERROR / EMPTY</span>
      <p>实时榜单暂不可用，以下为内置参考清单（按稀有度排序）。</p>
      <span class="s9-rare-demo-link s9-mono">→ 02 猎取清单仍在下方</span>
    </div>
    <div class="s9-rare-demo" data-tone="violet">
      <span class="s9-rare-demo-label s9-mono">SEARCH · NO HIT</span>
      <p class="s9-mono">ZZ · 0 / 20</p>
      <p>没有匹配的前缀或实体；清空关键词恢复 20 条。</p>
    </div>
  </div>`;
  const statePanel = `${F.panel('', '', `
      ${F.alert('实时榜是唯一远端块；清单、概念与策略是编译期常量，不发请求。失败时保留页面其余内容，不把整页画成不可用。', { tone: 'info' })}
      ${stateDemos}
      <div class="s9-rare-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只覆盖实时榜与搜索结果；页面主体不补 0、不补示例读数。清单 20 条、概念 4 条、策略 4 条始终齐全。')}
    `, { className: 's9-rare-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 只有实时榜有加载 / 错误态`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-rare-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-rare-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-rare-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 360px 阶梯样本；4 项读数一行；01 实时榜两列（1–15 / 16–30）；02 清单三组，每组两列；03 概念与策略两列；04 页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，样本整宽且 ≤ 460px；读数仍 4 格；实时榜两列；清单每组两列；页尾 ≥ 901 三格、≤ 900 单列。')}
      ${layoutCard('窄屏', 'violet', '≤ 720px', '读数 2×2；实时榜单列 30 行；清单单列三组；概念与策略上下排列；页尾单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持 30 条实时榜、20 条清单、4 条概念与 4 条策略；长实体名换行，名次条按容器缩放，不横向滚。')}
    </div>
    <div class="s9-rare-layouts-foot">${F.note('本页无日期、无图表坐标轴、无详情抽屉；「状态」只覆盖实时榜的远端三态、搜索两态、日志识别与版式重排。')}</div>
  `, { className: 's9-rare-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-rare-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /most-wanted · 标题「DXCC 稀有度榜单」· 副标题「DXCC 世纪俱乐部最稀有榜 · 稀有实体追台」· 签名 Browse', 'registry.rs · shell.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('实时榜'), `GET /api/most-wanted → entries[{ rank, adif }]，最多 ${C.liveMax} 条`, 'server/src/most_wanted.rs · Club Log api=1', F.badge('需后端 · 可降级')],
          [F.mono('实时榜缓存'), '服务端 JsonCache 6 小时；客户端只在进入页面时请求一次，无重试按钮', 'server/src/cache.rs', F.badge('远端')],
          [F.mono('内置实体'), `${C.entities} 条 × 3 字段：前缀 / 实体名 / 稀有度（极稀有 5 · 稀有 11 · 较稀有 4）`, 'ham_web_core::most_wanted::WANTED_ENTITIES', F.badge('静态数据', 'accent')],
          [F.mono('前缀 → DXCC'), '20 个前缀 → DXCC 编号映射；wanted_prefix(callsign) 经 dxcc::lookup 命中后返回前缀', 'WANTED_DXCC · core::dxcc', F.badge('静态数据', 'accent')],
          [F.mono('手动进度'), 'localStorage「dxcc_wanted_done」：前缀字符串数组；勾选 / 取消即写回', 'util::storage · backup_merge / delta', F.badge('本地存档')],
          [F.mono('日志识别'), '读取 logbook 全部 QSO 的呼号，命中 20 个前缀即视为已通联；行带「日志」标签', 'pages/log::use_log_store', F.badge('本地派生')],
          [F.mono('搜索'), '前缀或实体名的包含匹配，不区分大小写；只过滤，不写 URL / 存储', 'wanted_tracker.rs', F.badge('本地交互')],
          [F.mono('进度'), `已通联 = 手动 ∪ 日志，范围 0–${C.entities}；固定行动色，不因满格转绿`, 'ProgressTone::Accent', F.badge('固定主色')],
          [F.mono('概念与策略'), `${C.concepts} 条概念（术语 + 说明）+ ${C.tips} 条策略；逐字照录`, 'WANTED_CONCEPTS · WANTED_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页尾自测'), '/most-wanted → 操作，A 类题库抽 3 题（可为空）', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库')],
          [F.mono('相关主题'), '3 条：DX 技巧 · DX 远征 · DX 奖状', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${C.search} 条：4 条概念各一条 + 4 条策略各一条`, 'core::search::quads', F.badge('外壳能力')],
          [F.mono('多语言'), `标题 / 副标题 / 区块标题走 t()；正文经 kt_tracked 挂知识库词典（${C.translated} 组键）`, 'data/knowledge-i18n/{en,es}/most_wanted.json', F.badge('译文层')],
          [F.mono('空态策略'), '实时榜失败 / 空显示固定文案；搜索无命中显示空态；清单与概念常量恒非空', 'crates/core 常量 + 单元测试', F.badge('必须保持')],
          [F.mono('边界'), '实时榜 ADIF 不映射实体名；不新增实体、排序、导出、第二个请求或 URL 参数', '本页范围', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('实时榜与内置清单是两份独立数据：名次是 Club Log 的全球需求序，清单是 core 的 20 条常追前缀；本页不把两者按编号或名次对齐。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-rare-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 30 枚榜单小片', '页头 + **三档阶梯样本** + 4 项读数 + 三步读法；先看懂 20 = 5 + 11 + 4'],
    ['实时榜', '30 枚 `#n DXCC 编号` 小片平铺，标题写死 Top 15', '**两列名次台**：连续 1–30、名次条、ADIF 编号；标题与计数取返回条数，口径写明最多 30 条'],
    ['两份名单', '实时榜与本地清单上下相叠，读者容易当成同一份榜', '**01 远端只读 / 02 本地可写** 分开叙述；页头 SCOPE 明说两份数据不能按名次对齐'],
    ['清单', '20 行平铺 + 一行进度；分组不可见', '**三档分组 + 组头计数 + 20 格进度 + 手动 / 日志分计**；组内保持 core 原序'],
    ['日志来源', '行尾一枚「日志」小标签，勾选口径不解释', '「日志」标签 + 页脚一句口径：勾选 = 手动 ∪ 日志，取消勾选只清手动'],
    ['概念 / 策略', '两张普通卡片，概念两列、策略四条圆点', '**读法与策略** 两栏：概念带编号与术语，策略按 01–04 排列，原文逐字保留'],
    ['状态', '实时榜只有加载 / 失败两段文字；搜索无命中是空白列表', '状态矩阵 + 三张状态样本；搜索无命中补明确空态；失败文案指向 02 清单'],
    ['手机', '30 枚小片换行约 513px；20 行清单约 922px', '实时榜单列、清单三组单列；长实体名换行，不横向滚；进度与搜索始终在清单顶部'],
    ['页尾', '自测 3 题 / 相关主题 3 条直接接在策略后', '**04 页尾三格**：自测 3 / 相关 3 / 溯源缺席，位置与行为不变'],
    ['能力', '1 次实时请求 + 本地勾选 + 搜索 + 日志识别', '**一条不多**：无新增实体、排序按钮、详情、收藏、导出、刷新、第二个请求或 URL 参数'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-rare-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-most-wanted-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-rare-changed', rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-rare-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 阶梯样本 + 读法）→ 4 项读数 → 01 实时榜 → 02 猎取清单 → 03 读法与策略 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.alert · F.table · F.note · F.progress · F.choice · F.input'],
          ['差异清单', `本页 = 实时榜（${C.liveMax} 条上限）+ ${C.entities} 条内置实体分三档 + 搜索 + 手动 / 日志并集进度 + ${C.concepts} 条概念 + ${C.tips} 条策略；无新增实体、排序、详情、导出、刷新。`],
          ['相邻页面', '/dx 与 /dxpedition 的追台策略；/awards 的 DXCC 奖状门槛；/log 与 /progress 的个人奖状进度。本页只做稀有度榜单与猎取清单。'],
          ['覆盖路由', '/most-wanted · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-rare-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · MOST WANTED', 'operating 族 · 远端 + 本地清单') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-rare-page">
    ${head}
    ${readout}
    ${live}
    ${watch}
    ${notes}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
