/* S9 CONSOLE · s9/src/pages/pg_glossary.js · 术语表（/glossary）页面级板
   功能基线：crates/app/src/pages/glossary/（搜索 / 9 类筛选 / 只看英文缩写 / 加载更多 /
   题库出现次数 / 参见跳转 / 空态）+ 路由外壳追加的「自测 3 题」「相关主题」。
   版面：页头 → 检索条 → 分类索引 + 连续词条册 → 页尾位置 → 状态矩阵 / 数据契约 / 族级参考。

   数据是 data/glossary/*.json 的内容快照：10 个分类文件，页面排除 slang.json 的「用语」，
   余 359 条 / 9 类 / 170 条英文缩写（含 25 条 ASCII 术语）。题库题数由 public/questions/{A,B,C}.json
   按 question + options + explanation 拼成的检索文本逐题统计，与产品 bank_hits 同口径。
   设计板不读网络、不写 URL / 存储；搜索 / 分类 / 只看缩写 / 加载更多是板内演示，
   产品行为与差异见 docs/design/modern/s9-glossary-page-redesign.md。 */

S9.GLOSSARY_CATS = [
  { key: '法规', name: '无线电法规与管理' },
  { key: '频率', name: '频率与波段' },
  { key: '操作', name: '通联程序与规范' },
  { key: '调制', name: '调制方式与数字通信' },
  { key: '设备', name: '收发设备与技术指标' },
  { key: '天线', name: '天线与馈线' },
  { key: '传播', name: '电波传播与卫星' },
  { key: '基础', name: '电子电工基础' },
  { key: '安全', name: '安全与电磁防护' },
];

/* 缩写口径与 GlossaryEntry::abbreviation 一致：优先 abbr，术语本身为 ASCII 时取术语。 */
S9.glossAbbr = (e) => e.a || (/^[\x00-\x7F]+$/.test(e.t) ? e.t : '');

/* 搜索排序与 GlossaryEntry::match_rank + category_pos + 原序一致：
   0 完全相同 / 1 前缀 / 2 包含（术语 / 缩写 / 别名 / 英文全称）/ 3 解释包含。 */
S9.glossRank = (e, q) => {
  if (!q) return 0;
  let best = 9;
  for (const name of [e.t, e.a, ...(e.l || [])]) {
    if (!name) continue;
    const text = name.toLowerCase();
    const rank = text === q ? 0 : text.startsWith(q) ? 1 : text.includes(q) ? 2 : 9;
    if (rank < best) best = rank;
  }
  if (best < 9) return best;
  if (e.e && e.e.toLowerCase().includes(q)) return 2;
  if (e.d.toLowerCase().includes(q)) return 3;
  return -1;
};

/* 当前范围（base）与命中行（list）。分类计数只算 base，所以「只看英文缩写」会同时改变
   分类条上的数字，与产品的 cat_count 口径一致。 */
S9.glossList = () => {
  const s = S9.state;
  const q = s.glossQ.trim().toLowerCase();
  const pos = Object.fromEntries(S9.GLOSSARY_CATS.map((c, i) => [c.key, i]));
  const base = [];
  const ranked = [];
  S9.GLOSSARY.forEach((e, i) => {
    if (s.glossAbbr && !S9.glossAbbr(e)) return;
    base.push(e);
    if (s.glossCat !== '全部' && e.c !== s.glossCat) return;
    const rank = S9.glossRank(e, q);
    if (rank < 0) return;
    ranked.push({ e, i, rank });
  });
  ranked.sort((a, b) =>
    a.rank - b.rank
    || (pos[a.e.c] ?? 99) - (pos[b.e.c] ?? 99)
    || a.i - b.i);
  return { base, list: ranked.map((x) => x.e) };
};

S9.glossCatMeta = (key) => S9.GLOSSARY_CATS.find((c) => c.key === key) || { key, name: key };

/* 词条行：编号 = 当前结果的位置；它是版式索引，不是词条 ID。 */
S9.glossRow = (e, index) => {
  const abbr = e.a && e.a !== e.t ? e.a : '';
  const cat = S9.glossCatMeta(e.c);
  const ascii = /^[\x00-\x7F]+$/.test(e.t);
  const ring = e.c === '基础' || e.c === '安全' ? ' data-ring="1"' : '';
  const aliases = e.l && e.l.length
    ? `<span class="s9-gloss-alias"><b>又称</b> ${e.l.map((x) => escText(x)).join('、')}</span>`
    : '';
  const see = e.s
    ? `<span class="s9-gloss-see"><b>参见</b> <button type="button" class="s9-gloss-jump" data-act="gloss-jump" data-term="${escText(e.s)}">${escText(e.s)}${F.iconSvg('arrow', { className: 's9-ico-inline' })}</button></span>`
    : '';
  const positive = e.h ? e.h.map((n, i) => ({ bank: ['A', 'B', 'C'][i], n })).filter((x) => x.n > 0) : [];
  let hits = '';
  if (!e.h) {
    hits = '<span class="s9-gloss-hits-label">题库出现</span><span class="s9-gloss-hits-empty">不统计</span>';
  } else if (!positive.length) {
    hits = '<span class="s9-gloss-hits-label">题库出现</span><span class="s9-gloss-hits-empty">题库中暂无题目</span>';
  } else {
    hits = `<span class="s9-gloss-hits-label">题库出现</span>
      <div class="s9-gloss-hit-list">
        ${positive.map(({ bank, n }) => `<button type="button" class="s9-gloss-hit" data-act="gloss-browse" data-bank="${bank}" data-term="${escText(e.t)}" title="查看 ${bank} 类题库中包含「${escText(e.t)}」的 ${n} 道题" aria-label="查看 ${bank} 类题库中包含「${escText(e.t)}」的 ${n} 道题">
          <span class="s9-gloss-hit-key s9-mono">${bank} 类</span>
          <b class="s9-gloss-hit-n s9-mono">${n}</b>
        </button>`).join('')}
      </div>`;
  }
  return `<article class="s9-gloss-entry" data-cat="${escText(e.c)}"${ring}>
    <span class="s9-gloss-no s9-mono" aria-hidden="true">${pad(index + 1)}</span>
    <div class="s9-gloss-main">
      <div class="s9-gloss-title-row">
        <h3 class="s9-gloss-term${ascii ? ' s9-gloss-term--ascii' : ''}">${escText(e.t)}</h3>
        ${abbr ? `<span class="s9-gloss-abbr s9-mono" title="英文缩写">${escText(abbr)}</span>` : ''}
        <span class="s9-gloss-cat"><i class="s9-gloss-cat-dot" aria-hidden="true"></i>${escText(cat.name)}</span>
      </div>
      ${e.e ? `<p class="s9-gloss-en">${escText(e.e)}</p>` : ''}
      <p class="s9-gloss-desc">${escText(e.d)}</p>
      ${aliases || see ? `<div class="s9-gloss-meta">${aliases}${see}</div>` : ''}
    </div>
    <div class="s9-gloss-hits">${hits}</div>
  </article>`;
};

S9.glossRows = (list, limit) => list.slice(0, limit).map((e, i) => S9.glossRow(e, i)).join('');

/* 计数 / 分类条 / 空态 / 加载更多的唯一刷新口径：输入、切分类、切缩写、加载更多都走这里。 */
S9.glossUpdate = () => {
  const root = $('#board .s9-gloss-page');
  if (!root) return;
  const s = S9.state;
  const { base, list } = S9.glossList();
  const counts = Object.fromEntries(S9.GLOSSARY_CATS.map((c) => [c.key, 0]));
  base.forEach((e) => {
    if (counts[e.c] !== undefined) counts[e.c] += 1;
  });
  const limit = Math.max(60, Math.min(s.glossLimit, list.length));
  const listEl = $('[data-gloss-list]', root);
  if (listEl) listEl.innerHTML = S9.glossRows(list, limit);
  const emptyEl = $('[data-gloss-empty]', root);
  if (emptyEl) emptyEl.hidden = list.length > 0;
  const more = $('[data-gloss-more]', root);
  const moreWrap = $('.s9-gloss-more', root);
  if (moreWrap) moreWrap.hidden = limit >= list.length;
  if (more) {
    more.hidden = limit >= list.length;
    more.textContent = `加载更多（已显示 ${Math.min(limit, list.length)} / ${list.length}）`;
  }
  const clear = $('[data-gloss-clear]', root);
  if (clear) clear.hidden = !s.glossQ;
  const count = $('[data-gloss-count]', root);
  if (count) count.textContent = String(list.length);
  const den = $('[data-gloss-den]', root);
  if (den) den.textContent = String(base.length);
  const scope = $('[data-gloss-scope]', root);
  if (scope) scope.textContent = s.glossCat === '全部' ? '全部术语' : S9.glossCatMeta(s.glossCat).name;
  const lamp = $('[data-gloss-lamp]', root);
  if (lamp) lamp.dataset.tone = list.length ? 'live' : 'empty';
  $$('[data-act="gloss-abbr"]', root).forEach((chip) => {
    chip.dataset.on = s.glossAbbr ? '1' : '0';
    chip.setAttribute('aria-pressed', String(s.glossAbbr));
  });
  $$('[data-act="gloss-cat"]', root).forEach((row) => {
    const on = row.dataset.cat === s.glossCat;
    row.dataset.on = on ? '1' : '0';
    row.setAttribute('aria-pressed', String(on));
    const key = row.dataset.cat;
    const slot = key === '全部' ? base.length : (counts[key] || 0);
    const num = $('[data-gloss-cat-count="' + key + '"]', row) || $('.s9-chip-count', row);
    if (num) num.textContent = String(slot);
  });
};

S9.B.pg_glossary = () => {
  const s = S9.state;
  const contract = S9.routeDataContract('/glossary', 'reference');
  const { base, list } = S9.glossList();
  const counts = Object.fromEntries(S9.GLOSSARY_CATS.map((c) => [c.key, 0]));
  base.forEach((e) => {
    if (counts[e.c] !== undefined) counts[e.c] += 1;
  });
  const total = S9.GLOSSARY.length;
  const abbrTotal = S9.GLOSSARY.filter((e) => S9.glossAbbr(e)).length;
  const limit = Math.max(60, Math.min(s.glossLimit, list.length));
  const scopeLabel = s.glossCat === '全部' ? '全部术语' : S9.glossCatMeta(s.glossCat).name;

  const catChip = (key, name, count, on) => F.chip('', {
    sm: true,
    act: 'gloss-cat',
    data: { cat: key },
    on,
    html: `<i class="s9-gloss-chip-dot" aria-hidden="true"></i>${escText(name)}`,
    count,
    extra: `aria-pressed="${on}"`,
  });

  const catRow = (key, no, name, count, on) => {
    const ring = key === '基础' || key === '安全' ? ' data-ring="1"' : '';
    return `<button type="button" class="s9-gloss-cat-row" data-act="gloss-cat" data-cat="${escText(key)}"${ring} data-on="${on ? 1 : 0}" aria-pressed="${on}">
      <span class="s9-gloss-cat-no s9-mono" aria-hidden="true">${no}</span>
      <span class="s9-gloss-cat-name"><i class="s9-gloss-cat-dot" aria-hidden="true"></i>${escText(name)}</span>
      <span class="s9-gloss-cat-count s9-mono" data-gloss-cat-count="${escText(key)}">${count}</span>
    </button>`;
  };

  const rail = `<aside class="s9-gloss-rail" aria-label="术语分类">
    ${F.panel('', '', `
      <div class="s9-gloss-rail-body">
        <div class="s9-gloss-cat-list" role="group" aria-label="术语分类">
          ${catRow('全部', '00', '全部术语', base.length, s.glossCat === '全部')}
          ${S9.GLOSSARY_CATS.map((c, i) => catRow(c.key, pad(i + 1), c.name, counts[c.key] || 0, s.glossCat === c.key)).join('')}
        </div>
        <div class="s9-gloss-rail-foot">
          <div class="s9-gloss-rail-stat"><span>术语总数</span><b class="s9-mono">${total}</b></div>
          <div class="s9-gloss-rail-stat"><span>英文缩写</span><b class="s9-mono">${abbrTotal}</b></div>
          <div class="s9-gloss-rail-stat"><span>分类</span><b class="s9-mono">${S9.GLOSSARY_CATS.length}</b></div>
          <p class="s9-note">分类只筛选当前词条，不改变搜索词。</p>
        </div>
      </div>
    `, { rawBody: true, head: F.panelHead('分类 / CATEGORIES', '筛选') })}
  </aside>`;

  const chips = `<div class="s9-gloss-cat-chips">
    <span class="s9-gloss-mobile-abbr">${F.chip('只看缩写', {
      sm: true,
      act: 'gloss-abbr',
      on: s.glossAbbr,
      count: abbrTotal,
      extra: `aria-pressed="${s.glossAbbr}" aria-label="只看英文缩写"`,
    })}</span>
    <span class="s9-gloss-chip-sep" aria-hidden="true"></span>
    <div class="s9-gloss-cat-chips-scroll" role="group" aria-label="术语分类">
      ${catChip('全部', '全部术语', base.length, s.glossCat === '全部')}
      ${S9.GLOSSARY_CATS.map((c) => catChip(c.key, c.name, counts[c.key] || 0, s.glossCat === c.key)).join('')}
    </div>
  </div>`;

  const listPanel = `${F.panel('', '', `
    <div class="s9-gloss-result">
      <span class="s9-gloss-result-lamp" data-gloss-lamp data-tone="${list.length ? 'live' : 'empty'}" aria-hidden="true"></span>
      <span class="s9-gloss-result-count" role="status" aria-live="polite" aria-atomic="true">匹配 <b data-gloss-count>${list.length}</b> 条</span>
      <span class="s9-gloss-result-den">/ <span data-gloss-den>${base.length}</span></span>
      <span class="s9-gloss-scope" data-gloss-scope>${escText(scopeLabel)}</span>
      <span class="s9-gloss-result-sort">相关度优先 · 同分按分类</span>
    </div>
    <div class="s9-gloss-list" data-gloss-list>${S9.glossRows(list, limit)}</div>
    <div class="s9-gloss-empty" data-gloss-empty${list.length ? ' hidden' : ''}>
      <span class="s9-gloss-empty-icon">${F.iconSvg('search', { className: 's9-ico' })}</span>
      <h3>没有匹配的术语</h3>
      <p>试试更短的词，或切回「全部术语」。搜索会匹配术语、缩写、别名、英文全称与解释。</p>
      ${F.btn('清空筛选', { variant: 'outline', small: true, act: 'gloss-reset', noArrow: true })}
    </div>
    <div class="s9-gloss-more"${limit >= list.length ? ' hidden' : ''}>
      ${F.btn(`加载更多（已显示 ${Math.min(limit, list.length)} / ${list.length}）`, {
        variant: 'outline',
        act: 'gloss-more',
        noArrow: true,
        extra: `data-gloss-more${limit >= list.length ? ' hidden' : ''}`,
      })}
    </div>
    <div class="s9-gloss-list-foot">${F.note('静态词条 · 每批 60 条 · 题库题数在首帧后分批统计；不写 URL / 存储。')}</div>
  `, { className: 's9-gloss-list-panel', rawBody: true, head: F.panelHead('词条 / ENTRIES', `${total} 条 · ${S9.GLOSSARY_CATS.length} 类 · 相关度优先`) })}`;

  const states = `${F.panel('', '', `
    <div class="s9-gloss-states">
      <div class="s9-gloss-state">
        ${F.tag('默认')}
        <h3>359 条 · 9 类</h3>
        <p>首屏先给检索条与第一条词条；分类索引吸顶，词条册每批 60 条。</p>
        <span class="s9-gloss-state-code s9-mono">ALL · 170 ABBR</span>
      </div>
      <div class="s9-gloss-state" data-tone="blue">
        ${F.tag('搜索', { tone: 'blue' })}
        <h3>SWR → 2 条</h3>
        <p>输入即筛；结果按完全相同 / 前缀 / 包含 / 解释命中排序，分类与题数照常工作。</p>
        <span class="s9-gloss-state-code s9-mono">MATCH · 2 / 359</span>
      </div>
      <div class="s9-gloss-state" data-tone="gold">
        ${F.tag('只看缩写', { tone: 'gold' })}
        <h3>170 条</h3>
        <p>分类条的数字同时变成 4 / 10 / 7 / 34 / 34 / 19 / 17 / 37 / 8；搜索词保留。</p>
        <span class="s9-gloss-state-code s9-mono">ABBR ONLY · 170</span>
      </div>
      <div class="s9-gloss-state" data-tone="red">
        ${F.tag('无匹配', { tone: 'red' })}
        <h3>0 条</h3>
        <p>列表让位给空态：搜索图标 + 一句解释 + 「清空筛选」；不伪造词条。</p>
        <span class="s9-gloss-state-code s9-mono">NO SIGNAL · 0</span>
      </div>
    </div>
    <div class="s9-gloss-states-foot">${F.note('状态矩阵是设计板示意；产品保留 300ms 防抖与首帧后分批统计题库题数，三种词数状态（统计中 / 暂无题目 / A 类 61）都来自现有实现。')}</div>
  `, { className: 's9-gloss-states-panel', rawBody: true, head: F.panelHead('状态矩阵 / STATES', '默认 · 搜索 · 只看缩写 · 无匹配') })}`;

  const after = `${F.panel('', '', `
    <div class="s9-gloss-after-body">
      <div class="s9-gloss-after-cell">
        <span class="s9-gloss-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /glossary → 用语 从 A 类题库抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-gloss-after-cell">
        <span class="s9-gloss-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">简语 / 考试速查 / 呼号前缀；跳转后离开本页。本板不改。</p>
      </div>
    </div>
    <div class="s9-gloss-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-gloss-after', rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-gloss-contract-body">
      <div class="s9-gloss-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(
          ['契约项', '内容', '来源 / 判定', '状态'],
          [
            ...contract.rows.map((r) => [
              F.mono(r[0]),
              r[1],
              r[2],
              F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
            ]),
            [F.mono('词条数据'), '10 个分类文件，页面排除「用语」后 359 条', 'data/glossary/*.json · crates/core/src/glossary.rs', F.badge('静态数据', 'accent')],
            [F.mono('分类计数'), '9 类：20 / 21 / 18 / 51 / 68 / 47 / 49 / 66 / 19', '由词条集合长度派生，不写死', F.badge('派生')],
            [F.mono('英文缩写'), '170 条（146 条显式 abbr + 25 条 ASCII 术语 − 1 条重复）', 'GlossaryEntry::abbreviation', F.badge('派生')],
            [F.mono('题库题数'), 'A / B / C 逐题子串统计，同一题出现多次只算一次', 'public/questions/{A,B,C}.json · bank_hits', F.badge('本地题库')],
            [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；只读 ?q= 定位', 'glossary_view.rs · debounced::use_debounced', F.badge('只读')],
          ],
          { density: 'compact' },
        )}
      </div>
      ${F.note(contract.note)}
      ${F.note('静态词条没有数据空态；空态只属于搜索 / 分类无匹配。题库题数是首帧后分批统计，未算完时显示「统计中…」，全零显示「题库中暂无题目」。')}
      ${F.note('短 ASCII 术语（如 K / 73）不参与子串统计，避免误匹配；这些词条属于 /q-code，不在本页 9 类中。')}
    </div>
  `, { className: 's9-gloss-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-gloss-family-body">
      <div class="s9-gloss-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
        ${F.table(['维度', '内容'], [
          ['共享骨架', '页头 → 检索条 → 分类索引 + 连续词条册 → 页尾 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.input · F.chip · F.btn · F.tag · F.table · F.iconSvg'],
          ['差异清单', '本页 = 359 条术语检索 / 9 类筛选 / 只看缩写 / 题库题数；无详情层、无收藏、无存档、无打印。'],
          ['覆盖路由', '/glossary · 见 s9-console-page-coverage.md §6'],
        ], { density: 'compact' })}
      </div>
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-gloss-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-gloss-page">
    <div class="s9-gloss-head" ${S9.attrI(1)}>
      <div class="s9-gloss-head-main">
        <span class="s9-gloss-kicker s9-mono">REFERENCE / GLOSSARY</span>
        <div class="s9-gloss-title-row">
          <h2 class="s9-h s9-gloss-title">术语表</h2>
          <span class="s9-gloss-count s9-mono">${total} 条术语 · ${abbrTotal} 条英文缩写 · ${S9.GLOSSARY_CATS.length} 个分类</span>
        </div>
        <p class="s9-gloss-sub">业余无线电常用术语 · 英文缩写 · 通俗解释</p>
        <p class="s9-gloss-scope-line">按分类浏览，或用关键词检索；每条词条标注它在 A / B / C 题库中出现的题数。</p>
      </div>
      <div class="s9-gloss-head-side">
        ${F.tag('STATIC · 编译期')}
        ${F.tag('SIG · INDEX', { tone: 'blue' })}
      </div>
    </div>

    ${F.panel('', '', `
      <div class="s9-gloss-query-top">
        <div class="s9-gloss-search">
          ${F.iconSvg('search', { className: 's9-gloss-search-icon' })}
          ${F.input({
            type: 'text',
            id: 'gloss-q',
            className: 's9-gloss-search-input',
            value: escText(s.glossQ),
            placeholder: '搜索术语 / 缩写 / 解释…',
            ariaLabel: '搜索术语',
            data: { glossSearch: 1 },
            extra: 'autocomplete="off" spellcheck="false"',
          })}
          <button type="button" class="s9-gloss-clear" data-act="gloss-clear" data-gloss-clear aria-label="清空搜索"${s.glossQ ? '' : ' hidden'}>${F.iconSvg('close', { className: 's9-ico' })}</button>
        </div>
        <span class="s9-gloss-abbr-desktop">${F.chip('只看英文缩写', {
          act: 'gloss-abbr',
          on: s.glossAbbr,
          count: abbrTotal,
          extra: `aria-pressed="${s.glossAbbr}"`,
        })}</span>
        <span class="s9-gloss-query-note s9-note">输入即筛 · 本地静态数据</span>
      </div>
      ${chips}
    `, { className: 's9-gloss-query', rawBody: true, attrs: `${S9.attrI(2)}` })}

    <div class="s9-gloss-grid" ${S9.attrI(3)}>
      ${rail}
      ${listPanel}
    </div>

    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};

/* 数据快照：data/glossary/*.json（排除 slang.json 的「用语」）+ public/questions/{A,B,C}.json。
   字段：t 术语 / a 缩写 / c 分类 key / e 英文全称 / d 解释 / l 别名 / s 参见 / h [A,B,C] 题数。
   生成后由脚本注入，改数据请重新生成，不要手改。 */
S9.GLOSSARY = [
  {t:"业余业务",a:null,c:"法规",e:"Amateur Service",d:"国际电联定义的一种无线电业务，供经正式批准、对无线电技术有兴趣的人进行自我训练、相互通信和技术研究，不得用于谋取商业利益",l:null,s:null,h:[61,66,65]},
  {t:"卫星业余业务",a:null,c:"法规",e:"Amateur-Satellite Service",d:"利用地球卫星上的空间电台开展的业余业务，业余卫星通信即属于这一业务",l:null,s:null,h:[35,36,36]},
  {t:"业余无线电台",a:null,c:"法规",e:"Amateur Radio Station",d:"业余业务和卫星业余业务中使用的电台，设置和使用须取得无线电管理机构核发的执照",l:["业余电台"],s:null,h:[136,134,100]},
  {t:"电台执照",a:null,c:"法规",e:"Station License",d:"无线电管理机构核发的准许设置和使用业余无线电台的凭证，有效期不超过 5 年，届满 30 个工作日前申请换发",l:["业余无线电台执照"],s:null,h:[33,33,25]},
  {t:"操作技术能力验证",a:null,c:"法规",e:"Operating Proficiency Verification",d:"取得业余电台操作资格的考核，分 A、B、C 三类，类别越高允许使用的频率范围和发射功率越大",l:["操作证","能力验证"],s:null,h:[19,19,13]},
  {t:"呼号",a:null,c:"法规",e:"Call Sign",d:"业余电台的唯一身份标识，由管理机构随执照一并核发，通联建立和结束时都要发送，通联过程中至少每 10 分钟发送一次",l:null,s:null,h:[59,77,54]},
  {t:"分区号",a:null,c:"法规",e:"Call Area Digit",d:"我国业余电台呼号中的数字，表示电台所在地区，例如 1 代表北京、4 代表上海山东江苏、0 代表新疆西藏",l:null,s:null,h:[12,8,6]},
  {t:"呼号前缀",a:null,c:"法规",e:"Call Sign Prefix",d:"呼号开头的字母数字组合，由国际电联分配给各国家和地区，中国使用 B 开头的前缀，据此可判断电台所属国家",l:null,s:null,h:[12,12,7]},
  {t:"国际电信联盟",a:"ITU",c:"法规",e:"International Telecommunication Union",d:"联合国负责信息通信技术的专门机构，制定《无线电规则》并协调全球频率划分",l:["国际电联"],s:null,h:[4,5,4]},
  {t:"无线电规则",a:"RR",c:"法规",e:"Radio Regulations",d:"国际电联制定、具有国际条约效力的无线电频谱与卫星轨道使用规则，各国频率划分以此为基础",l:null,s:null,h:[3,4,4]},
  {t:"国际业余无线电联盟",a:"IARU",c:"法规",e:"International Amateur Radio Union",d:"各国业余无线电组织的国际联合体，代表业余界参与国际电联事务，并制定各区域的波段规划",l:null,s:null,h:[3,5,5]},
  {t:"中国无线电协会业余无线电分会",a:"CRAC",c:"法规",e:"Chinese Radio Amateurs Club",d:"我国全国性的业余无线电组织，代表我国参加国际业余无线电联盟",l:null,s:null,h:[0,0,0]},
  {t:"无线电管理机构",a:null,c:"法规",e:"Radio Regulatory Authority",d:"依法负责无线电频率、电台和设备管理的政府部门，国家层面为工业和信息化部，地方为省级无线电管理机构",l:null,s:null,h:[62,63,44]},
  {t:"有害干扰",a:null,c:"法规",e:"Harmful Interference",d:"危害无线电导航或安全业务正常运行，或严重损害、阻碍、一再阻断依法开展的无线电业务的干扰",l:null,s:null,h:[16,16,16]},
  {t:"主要业务",a:null,c:"法规",e:"Primary Service",d:"频率划分表中享有优先地位的业务，次要业务不得对其产生有害干扰",l:null,s:null,h:[22,22,22]},
  {t:"次要业务",a:null,c:"法规",e:"Secondary Service",d:"频率划分表中处于从属地位的业务，不得干扰主要业务，也不能要求主要业务给予保护，不少业余频段属于次要业务",l:null,s:null,h:[16,16,16]},
  {t:"频率划分",a:null,c:"法规",e:"Frequency Allocation",d:"把某个频段列入频率划分表，规定由一种或多种业务在指定条件下使用，是频率管理的第一层次",l:null,s:null,h:[28,32,32]},
  {t:"频率分配",a:null,c:"法规",e:"Frequency Allotment",d:"把划分给某种业务的频率进一步规定给一个或多个部门在指定区域内使用",l:null,s:null,h:[2,2,2]},
  {t:"频率指配",a:null,c:"法规",e:"Frequency Assignment",d:"无线电管理机构批准具体电台使用某一频率或频道",l:null,s:null,h:[0,0,0]},
  {t:"应急通信",a:null,c:"法规",e:"Emergency Communication",d:"发生自然灾害等突发事件时开展的通信保障，此时业余电台可以与非业余电台就直接相关的紧急事务进行通信",l:null,s:null,h:[3,3,3]},
  {t:"高频",a:"HF",c:"频率",e:"High Frequency",d:"3–30MHz 的频段，也叫短波，可借助电离层反射实现远距离通信",l:["短波"],s:null,h:[108,196,258]},
  {t:"甚高频",a:"VHF",c:"频率",e:"Very High Frequency",d:"30–300MHz 的频段，以视距传播为主，2 米波段属于这一范围",l:["米波"],s:null,h:[7,7,7]},
  {t:"特高频",a:"UHF",c:"频率",e:"Ultra High Frequency",d:"300–3000MHz 的频段，以视距传播为主，70 厘米波段属于这一范围",l:["分米波"],s:null,h:[6,7,7]},
  {t:"超高频",a:"SHF",c:"频率",e:"Super High Frequency",d:"3–30GHz 的频段，属于厘米波，常用于微波通信和卫星通信",l:["厘米波"],s:null,h:[7,7,7]},
  {t:"极高频",a:"EHF",c:"频率",e:"Extremely High Frequency",d:"30–300GHz 的频段，属于毫米波，受雨雾衰减影响明显",l:["毫米波"],s:null,h:[4,5,5]},
  {t:"至高频",a:"THF",c:"频率",e:"Tremendously High Frequency",d:"300–3000GHz 的频段，也叫太赫兹频段",l:["太赫兹"],s:null,h:[2,2,2]},
  {t:"中频段",a:"MF",c:"频率",e:"Medium Frequency",d:"300kHz–3MHz 的频段，也叫中波，白天主要靠地波传播，夜间可借天波传得更远",l:["中波"],s:null,h:[0,0,0]},
  {t:"低频段",a:"LF",c:"频率",e:"Low Frequency",d:"30–300kHz 的频段，也叫长波，业余业务在 135.7–137.8kHz 有一个很窄的频段",l:["长波"],s:null,h:[4,11,11]},
  {t:"波长",a:"λ",c:"频率",e:"Wavelength",d:"电波在一个振荡周期内传播的距离，波长等于光速除以频率，用 300 除以兆赫数即得米数",l:null,s:null,h:[29,70,70]},
  {t:"频率",a:"f",c:"频率",e:"Frequency",d:"每秒振荡的次数，单位赫兹 Hz，常用 kHz、MHz、GHz",l:null,s:null,h:[214,351,446]},
  {t:"波段",a:null,c:"频率",e:"Band",d:"按波长或频率划分的一段范围，业余无线电常用波长命名，如 20 米波段、2 米波段",l:["频段"],s:null,h:[47,67,70]},
  {t:"2 米波段",a:null,c:"频率",e:"2 Meter Band",d:"144–148MHz 的甚高频业余频段，手台和车台最常用，也是中继台和卫星通信的主要频段",l:null,s:null,h:[5,5,5]},
  {t:"70 厘米波段",a:null,c:"频率",e:"70 Centimeter Band",d:"我国为 430–440MHz 的特高频业余频段，常用于中继台、卫星通信和数字语音",l:null,s:null,h:[2,2,2]},
  {t:"波段规划",a:null,c:"频率",e:"Band Plan",d:"由 IARU 等组织制定的频段内部使用约定，把频段分成 CW、数据、话音、卫星等子段，便于互不干扰",l:["频段规划"],s:null,h:[6,6,6]},
  {t:"ITU 区域",a:null,c:"频率",e:"ITU Region",d:"国际电联把全球分为三个区域分别划分频率，一区为欧洲非洲，二区为美洲，三区为亚洲大部与大洋洲，我国属于第三区",l:null,s:null,h:[0,0,0]},
  {t:"CQ 分区",a:null,c:"频率",e:"CQ Zone",d:"CQ 杂志为 DX 通联和竞赛划分的 40 个地理分区，我国大部分地区位于 23、24 区",l:null,s:null,h:[1,8,8]},
  {t:"ITU 分区",a:null,c:"频率",e:"ITU Zone",d:"国际电联划分的 90 个分区，IARU 竞赛等以此计分，我国大部分地区位于 42–44 区",l:null,s:null,h:[1,7,7]},
  {t:"WARC 频段",a:null,c:"频率",e:"WARC Bands",d:"1979 年世界无线电行政大会新增的 30 米、17 米、12 米业余频段，按惯例不在这些频段举办竞赛",l:null,s:null,h:[1,1,1]},
  {t:"信道间隔",a:null,c:"频率",e:"Channel Spacing",d:"相邻两个信道中心频率之间的差值，业余 VHF/UHF 调频话音常用 12.5kHz 或 25kHz",l:["频道间隔"],s:null,h:[1,3,3]},
  {t:"单工",a:null,c:"频率",e:"Simplex",d:"收发使用同一频率、轮流进行的通信方式，不经过中继台的直接通联就是单工",l:["同频单工"],s:null,h:[3,0,0]},
  {t:"双工",a:null,c:"频率",e:"Duplex",d:"收发使用两个不同频率、可以同时收和发的通信方式，中继台即工作在双工状态",l:["异频双工"],s:null,h:[3,3,4]},
  {t:"频差",a:null,c:"操作",e:"Repeater Offset",d:"中继台接收和发射两个频率之间的差值",l:["收发频差"],s:null,h:[2,2,2]},
  {t:"中继台",a:null,c:"操作",e:"Repeater",d:"架设在高处、用一个频率接收并同时用另一个频率转发信号的电台，可大大扩展手台的通联距离",l:["中继"],s:null,h:[24,26,24]},
  {t:"守听",a:null,c:"操作",e:"Listening Watch",d:"在某一频率上持续收听，发起呼叫前先守听确认频率空闲是基本操作规范",l:null,s:null,h:[10,20,20]},
  {t:"电台日志",a:null,c:"操作",e:"Station Log",d:"记录每次通信时间、频率、模式和对方电台的簿册或文件，按规定至少保存 2 年",l:["通联日志","LOG"],s:null,h:[4,4,5]},
  {t:"QSL 卡片",a:null,c:"操作",e:"QSL Card",d:"通联双方互相寄送的书面确认凭证，印有呼号、时间、频率、模式和信号报告，也可通过网络电子确认",l:null,s:null,h:[15,19,19]},
  {t:"竞赛",a:null,c:"操作",e:"Contest",d:"在规定时间内尽可能多地与其他电台通联的比赛，通常要交换信号报告和序号或分区号",l:["比赛","TEST"],s:null,h:[3,15,15]},
  {t:"堆积",a:null,c:"操作",e:"Pile-up",d:"大量电台同时呼叫同一个稀有或远方电台的情形，应耐心守听、按对方要求有序呼叫",l:null,s:null,h:[0,0,0]},
  {t:"分频操作",a:null,c:"操作",e:"Split Operation",d:"发射和接收使用不同频率的操作方式，稀有电台为避开堆积常要求对方在其发射频率之上呼叫，如 UP 5",l:["SPLIT"],s:null,h:[0,0,0]},
  {t:"网络通联",a:null,c:"操作",e:"Net",d:"由主控电台按约定时间和频率组织多台轮流发言的通联形式，常用于交流和应急演练",l:["点名"],s:null,h:[0,0,0]},
  {t:"梅登海德网格",a:null,c:"操作",e:"Maidenhead Grid Locator",d:"用字母数字组合表示地理位置的编码，如 OM89 表示北京附近区域，常用于 VHF 和卫星通联交换位置",l:["网格定位","Grid"],s:null,h:[0,3,3]},
  {t:"协调世界时",a:"UTC",c:"操作",e:"Coordinated Universal Time",d:"国际通用的标准时间，北京时间比 UTC 早 8 小时，业余电台日志和通联统一使用 UTC",l:["世界时"],s:null,h:[0,0,0]},
  {t:"大圆方位",a:null,c:"操作",e:"Great Circle Bearing",d:"地球表面两点间最短路径的方向，定向天线应按大圆方位对准目标地区",l:["大圆航向"],s:null,h:[0,0,0]},
  {t:"业余无线电测向",a:"ARDF",c:"操作",e:"Amateur Radio Direction Finding",d:"参赛者用测向接收机寻找隐藏发射机的竞技活动，相关技术也可用于查找干扰源",l:["猎狐","无线电测向"],s:null,h:[1,8,8]},
  {t:"便携操作",a:"/P",c:"操作",e:"Portable",d:"在临时地点野外架设电台进行的操作，呼号后缀常加/P",l:["野外通联"],s:null,h:[0,0,0]},
  {t:"移动操作",a:"/M",c:"操作",e:"Mobile",d:"在行驶的车辆等移动载体上操作电台，呼号后缀常加/M",l:null,s:null,h:[0,0,0]},
  {t:"山峰通联",a:"SOTA",c:"操作",e:"Summits On The Air",d:"登上指定山峰架设电台进行通联的活动，结合了户外运动与野外通联技术",l:null,s:null,h:[0,0,0]},
  {t:"DXCC",a:null,c:"操作",e:"DX Century Club",d:"通联并确认 100 个及以上 DXCC 实体即可获得的奖状，是 DX 爱好者最知名的目标",l:["DXCC 实体"],s:null,h:[0,2,2]},
  {t:"WAZ",a:null,c:"操作",e:"Worked All Zones",d:"与全部 40 个 CQ 分区的电台通联并确认后可申请的奖状",l:null,s:null,h:[1,5,5]},
  {t:"单边带",a:"SSB",c:"调制",e:"Single Sideband",d:"只发送调幅信号里上边带或下边带其中一半的省带宽方式，即 SSB",l:null,s:null,h:[15,26,30]},
  {t:"上边带",a:"USB",c:"调制",e:"Upper Sideband",d:"调幅信号里、比载波频率高的那一半信号",l:null,s:null,h:[16,22,25]},
  {t:"下边带",a:"LSB",c:"调制",e:"Lower Sideband",d:"调幅信号里、比载波频率低的那一半信号",l:null,s:null,h:[16,23,27]},
  {t:"边带",a:null,c:"调制",e:"Sideband",d:"调制后，在载波两边多出来的那两段信号",l:null,s:null,h:[25,49,59]},
  {t:"载波",a:null,c:"调制",e:"Carrier",d:"被声音等信息骑在上面的那个高频电波",l:null,s:null,h:[30,67,82]},
  {t:"主载波",a:null,c:"调制",e:"Main Carrier",d:"被声音等信息骑在上面的那个高频电波",l:null,s:"载波",h:[13,18,19]},
  {t:"频偏",a:null,c:"调制",e:"Frequency Deviation",d:"电波频率偏离中心或标称频率的量；调频时特指偏离中心频率的最大值",l:null,s:null,h:[5,13,13]},
  {t:"等幅电报",a:"CW",c:"调制",e:"Continuous Wave",d:"幅度始终不变的连续波，就是莫尔斯电报嘀嗒信号的载体",l:null,s:null,h:[4,9,11]},
  {t:"减幅波",a:null,c:"调制",e:"Damped Wave",d:"幅度越来越小的振荡波，会干扰正常通信",l:null,s:null,h:[1,1,1]},
  {t:"包络",a:null,c:"调制",e:"Envelope",d:"已调信号幅度随时间变化的外轮廓线；调幅信号用它携带信息，调频与调相信号的包络恒定",l:null,s:null,h:[11,12,22]},
  {t:"调制",a:null,c:"调制",e:"Modulation",d:"把声音等信息装载到高频电波上的过程",l:null,s:null,h:[51,105,132]},
  {t:"解调",a:null,c:"调制",e:"Demodulation",d:"把声音等信息从高频电波里还原出来的过程",l:null,s:null,h:[16,21,25]},
  {t:"调频",a:"FM",c:"调制",e:"Frequency Modulation",d:"让电波的频率随声音高低变化的调制方式，即 FM",l:null,s:null,h:[34,53,64]},
  {t:"调幅",a:"AM",c:"调制",e:"Amplitude Modulation",d:"让电波的幅度随声音大小变化的调制方式，即 AM",l:null,s:null,h:[28,45,62]},
  {t:"带宽",a:"BW",c:"调制",e:"Bandwidth",d:"信号占用的频率范围的宽度",l:null,s:null,h:[49,90,105]},
  {t:"发射类别",a:null,c:"调制",e:"Class of Emission",d:"用三个字符标示发射特性，第一个表示主载波调制方式，第二个表示调制信号性质，第三个表示所传信息类型，如 J3E、F3E",l:["发射标识"],s:null,h:[7,11,11]},
  {t:"J3E",a:null,c:"调制",e:"SSB Telephony, Suppressed Carrier",d:"抑制载波的单边带调幅话音，即常说的 SSB 话",l:null,s:null,h:[6,9,9]},
  {t:"A3E",a:null,c:"调制",e:"Double-Sideband AM Telephony",d:"双边带调幅话音，即普通的 AM 调幅话",l:null,s:null,h:[0,1,1]},
  {t:"F3E",a:null,c:"调制",e:"FM Telephony",d:"调频话音，VHF/UHF 手台和中继台最常用",l:null,s:null,h:[4,5,5]},
  {t:"A1A",a:null,c:"调制",e:"CW Telegraphy",d:"等幅电报，靠人耳接收的莫尔斯电报",l:null,s:null,h:[2,4,4]},
  {t:"F1B",a:null,c:"调制",e:"FSK Telegraphy",d:"频移键控电报，由机器自动接收，如 RTTY",l:null,s:null,h:[0,0,0]},
  {t:"G3E",a:null,c:"调制",e:"Phase Modulation Telephony",d:"调相话音，许多所谓调频电台实际采用的就是这种方式",l:null,s:null,h:[0,0,0]},
  {t:"调相",a:"PM",c:"调制",e:"Phase Modulation",d:"让载波相位随调制信号变化的调制方式",l:null,s:null,h:[9,15,26]},
  {t:"双边带",a:"DSB",c:"调制",e:"Double Sideband",d:"保留上下两个边带的调幅信号，占用带宽约为音频最高频率的 2 倍",l:null,s:null,h:[2,4,9]},
  {t:"抑制载波",a:null,c:"调制",e:"Suppressed Carrier",d:"发射时去掉载波成分以节省功率，SSB 即抑制载波并只保留一个边带",l:null,s:null,h:[6,9,15]},
  {t:"过调制",a:null,c:"调制",e:"Overmodulation",d:"调制信号过强、调幅度超过 100%，会产生失真和邻道干扰",l:null,s:null,h:[2,2,3]},
  {t:"调幅度",a:null,c:"调制",e:"Modulation Depth",d:"调幅信号幅度变化的程度，通常用百分比表示，超过 100% 即为过调制",l:["调制度"],s:null,h:[0,2,2]},
  {t:"调制指数",a:null,c:"调制",e:"Modulation Index",d:"调频时频偏与调制信号频率之比，决定调频信号的带宽",l:null,s:null,h:[0,1,1]},
  {t:"必要带宽",a:null,c:"调制",e:"Necessary Bandwidth",d:"在给定发射类别下，恰好保证信息以要求的速率和质量传输所需的带宽",l:["占用带宽"],s:null,h:[6,20,21]},
  {t:"频移键控",a:"FSK",c:"调制",e:"Frequency Shift Keying",d:"让载波频率在两个或多个值之间切换来传送数字信息",l:["频移电报"],s:null,h:[1,5,8]},
  {t:"音频频移键控",a:"AFSK",c:"调制",e:"Audio Frequency Shift Keying",d:"用两个音频音调表示数字 0 和 1，再送入话音发射机发出，APRS 和分组通信常用",l:null,s:null,h:[0,0,0]},
  {t:"相移键控",a:"PSK",c:"调制",e:"Phase Shift Keying",d:"用载波相位变化传送数字信息的调制方式",l:["BPSK","QPSK"],s:null,h:[2,3,6]},
  {t:"正交幅度调制",a:"QAM",c:"调制",e:"Quadrature Amplitude Modulation",d:"同时改变载波幅度和相位来传送更多数据的调制方式",l:null,s:null,h:[0,0,0]},
  {t:"正交频分复用",a:"OFDM",c:"调制",e:"Orthogonal Frequency Division Multiplexing",d:"把数据分散到许多相互正交的子载波上并行传输，抗多径能力强",l:null,s:null,h:[0,0,0]},
  {t:"无线电传",a:"RTTY",c:"调制",e:"Radio Teletype",d:"用频移键控传送文字的数字模式，业余常用 45.45 波特、频移 170Hz",l:["电传"],s:null,h:[1,4,4]},
  {t:"慢扫描电视",a:"SSTV",c:"调制",e:"Slow Scan Television",d:"在话音带宽内逐行传送静止图像的方式，国际空间站常开展 SSTV 活动",l:null,s:null,h:[1,6,6]},
  {t:"数字业余电视",a:"DATV",c:"调制",e:"Digital Amateur Television",d:"把视频压缩后以数字方式发送的业余电视，常用 DVB-S 或 DVB-S2 标准",l:null,s:null,h:[1,1,1]},
  {t:"自动位置报告系统",a:"APRS",c:"调制",e:"Automatic Packet Reporting System",d:"通过分组数据自动上报位置和短信息的系统，国内常用频率为 144.640MHz",l:null,s:null,h:[0,1,1]},
  {t:"分组无线电",a:null,c:"调制",e:"Packet Radio",d:"把数据分成带地址的数据包进行传输的通信方式，常用 AX.25 协议",l:["分组通信"],s:null,h:[0,0,0]},
  {t:"FT8",a:null,c:"调制",e:"Franke-Taylor 8-FSK",d:"15 秒一个周期的弱信号数字模式，占用约 50Hz 带宽，能在很弱的信号下完成简短通联",l:null,s:null,h:[2,17,17]},
  {t:"JT65",a:null,c:"调制",e:"Joe Taylor 65-FSK",d:"1 分钟一个周期的弱信号数字模式，常用于 EME 月面反射和 HF 小功率通联",l:null,s:null,h:[0,3,3]},
  {t:"PSK31",a:null,c:"调制",e:"Phase Shift Keying, 31 Baud",d:"31.25 波特的窄带相移键控文字聊天模式，带宽仅约 31Hz",l:null,s:null,h:[1,19,19]},
  {t:"D-STAR",a:null,c:"调制",e:"Digital Smart Technologies for Amateur Radio",d:"日本业余无线电联盟制定的数字语音与数据标准，支持中继台联网",l:null,s:null,h:[1,1,1]},
  {t:"DMR",a:null,c:"调制",e:"Digital Mobile Radio",d:"欧洲电信标准协会制定的数字对讲标准，采用时分多址，一个 12.5kHz 信道可同时传两路语音",l:null,s:null,h:[0,0,0]},
  {t:"System Fusion",a:"YSF",c:"调制",e:"Yaesu System Fusion",d:"八重洲推出的数字语音系统，采用 C4FM 调制，可与模拟调频兼容",l:["融合"],s:null,h:[1,1,1]},
  {t:"C4FM",a:null,c:"调制",e:"Continuous 4-Level FM",d:"四电平连续调频，一种数字调制方式，System Fusion 即采用此方式",l:null,s:null,h:[1,1,1]},
  {t:"FreeDV",a:null,c:"调制",e:"Free Digital Voice",d:"基于开源 Codec2 声码器的数字语音模式，可在 HF 窄带中传输数字话音",l:null,s:null,h:[1,1,1]},
  {t:"声码器",a:null,c:"调制",e:"Vocoder",d:"把话音压缩成低速率数字数据的编解码器，如 D-STAR 和 DMR 使用的 AMBE",l:["AMBE","Codec2"],s:null,h:[0,0,0]},
  {t:"波特",a:"Bd",c:"调制",e:"Baud",d:"每秒传输的符号数，是数字信号的调制速率单位",l:["波特率"],s:null,h:[0,17,21]},
  {t:"比特率",a:"bps",c:"调制",e:"Bit Rate",d:"每秒传输的二进制位数",l:null,s:null,h:[0,1,1]},
  {t:"预加重",a:null,c:"调制",e:"Pre-emphasis",d:"调频发射时提升音频高音部分，接收时再用去加重恢复，从而改善信噪比",l:["去加重"],s:null,h:[0,0,0]},
  {t:"杂散发射",a:null,c:"设备",e:"Spurious Emission",d:"除了该发的信号之外漏出去的多余信号，会干扰别人",l:null,s:null,h:[6,6,8]},
  {t:"谐波",a:null,c:"设备",e:"Harmonic",d:"一个信号频率的整数倍，比如 100MHz 的 2 倍 200MHz，属于多余的干扰信号",l:null,s:null,h:[6,9,29]},
  {t:"互调",a:"IMD",c:"设备",e:"Intermodulation",d:"两个或多个信号撞在一起，在电路里混合出新的频率，造成干扰",l:["互调失真"],s:null,h:[7,12,18]},
  {t:"鉴频",a:null,c:"设备",e:"Frequency Discrimination",d:"把频率随声音变化的信号还原成声音的过程，是调频接收的关键一步",l:["鉴频器"],s:null,h:[7,6,6]},
  {t:"检波",a:null,c:"设备",e:"Detection",d:"把幅度随声音变化的信号还原成声音的过程，是调幅接收的关键一步",l:["检波器"],s:null,h:[3,6,14]},
  {t:"镜频",a:null,c:"设备",e:"Image Frequency",d:"一个假信号频率，它会和真信号一起混进接收机，造成干扰，又叫镜像频率",l:["镜像频率"],s:null,h:[6,6,6]},
  {t:"镜像抑制比",a:null,c:"设备",e:"Image Rejection Ratio",d:"接收机压掉镜频假信号的能力",l:null,s:null,h:[4,4,4]},
  {t:"灵敏度",a:null,c:"设备",e:"Sensitivity",d:"接收机耳朵有多灵，能收到多弱的信号；数值越小越灵敏",l:null,s:null,h:[20,23,23]},
  {t:"信噪比",a:"SNR",c:"设备",e:"Signal-to-Noise Ratio",d:"有用信号功率与噪声功率之比，越大信号越清楚",l:["S/N"],s:null,h:[14,20,22]},
  {t:"噪声系数",a:"NF",c:"设备",e:"Noise Figure",d:"接收机自己制造噪声的程度，越接近 1 越好",l:null,s:null,h:[5,5,5]},
  {t:"噪声温度",a:null,c:"设备",e:"Noise Temperature",d:"把接收机内部噪声换算成等效电阻温度来表示的大小",l:null,s:null,h:[3,3,3]},
  {t:"选择性",a:null,c:"设备",e:"Selectivity",d:"接收机从一堆信号里挑出想要的、压住不想要的能力",l:null,s:null,h:[7,10,14]},
  {t:"中频",a:"IF",c:"设备",e:"Intermediate Frequency",d:"接收机先把收到的高频信号统一降到一个中间频率再处理，这个中间频率就是中频",l:null,s:null,h:[20,24,28]},
  {t:"衰减器",a:"ATT",c:"设备",e:"Attenuator",d:"把信号调小的开关，防止强信号把接收机震聋",l:null,s:null,h:[4,5,5]},
  {t:"前置放大器",a:null,c:"设备",e:"Preamplifier",d:"紧靠天线的小放大器，先放大弱信号、压低噪声，让信号更清楚",l:["前放"],s:null,h:[8,8,8]},
  {t:"自动增益控制",a:"AGC",c:"设备",e:"Automatic Gain Control",d:"接收机根据信号强弱自动调节放大倍数、防止过载，即 AGC",l:null,s:null,h:[4,6,6]},
  {t:"限幅",a:null,c:"设备",e:"Limiting",d:"把信号幅度削平，去掉幅度上的干扰",l:["限幅器"],s:null,h:[7,6,7]},
  {t:"静噪",a:"SQL",c:"设备",e:"Squelch",d:"没有信号时自动关掉喇叭，避免沙沙的噪声",l:null,s:null,h:[14,7,7]},
  {t:"亚音",a:"CTCSS",c:"设备",e:"Continuous Tone-Coded Squelch System",d:"混在话音里的一小声低频音，用来解锁接收机的静噪",l:["亚音频","亚音频静噪"],s:null,h:[6,2,2]},
  {t:"假负载",a:null,c:"设备",e:"Dummy Load",d:"代替天线、把发射能量变成热量的假天线，调试发射机时用",l:null,s:null,h:[1,4,4]},
  {t:"矩形系数",a:null,c:"设备",e:"Shape Factor",d:"描述滤波器边缘多陡的指标，越小越能干净地压掉旁边频率",l:null,s:null,h:[6,6,6]},
  {t:"峰包功率",a:"PEP",c:"设备",e:"Peak Envelope Power",d:"发射信号在最高点那瞬间的功率",l:null,s:null,h:[3,4,4]},
  {t:"PEP",a:null,c:"设备",e:"Peak Envelope Power",d:"峰包功率，即发射信号在最高点那瞬间的功率",l:null,s:"峰包功率",h:[2,3,3]},
  {t:"频率容限",a:null,c:"设备",e:"Frequency Tolerance",d:"发射频率允许偏离规定频率的最大范围",l:null,s:null,h:[9,9,10]},
  {t:"杂散域",a:null,c:"设备",e:"Spurious Domain",d:"该发信号带宽之外、杂散发射所在的频率范围",l:null,s:null,h:[2,2,2]},
  {t:"本振",a:"LO",c:"设备",e:"Local Oscillator",d:"接收机内部自己产生的一个参考频率，用来和收到的信号混合",l:["本机振荡器"],s:null,h:[8,9,12]},
  {t:"混频",a:null,c:"设备",e:"Mixing",d:"把两个不同频率的信号合在一起，产生新的频率",l:["混频器"],s:null,h:[11,13,21]},
  {t:"收发信机",a:"TRX",c:"设备",e:"Transceiver",d:"把发射机和接收机合为一体的电台设备",l:["电台","收发机"],s:null,h:[39,59,68]},
  {t:"发射机",a:"TX",c:"设备",e:"Transmitter",d:"产生并放大已调射频信号送往天线的设备",l:null,s:null,h:[29,46,48]},
  {t:"接收机",a:"RX",c:"设备",e:"Receiver",d:"从天线接收信号并还原成声音或数据的设备",l:null,s:null,h:[80,107,124]},
  {t:"超外差接收机",a:null,c:"设备",e:"Superheterodyne Receiver",d:"先把接收信号与本振混频变为固定中频，再进行放大和解调的接收机，选择性和灵敏度好",l:["超外差"],s:null,h:[1,1,2]},
  {t:"直接变频接收机",a:null,c:"设备",e:"Direct Conversion Receiver",d:"本振频率与信号频率相同、直接混频得到音频或基带的接收机，结构简单",l:["零中频接收机"],s:null,h:[0,0,0]},
  {t:"软件无线电",a:"SDR",c:"设备",e:"Software Defined Radio",d:"把射频信号尽早数字化，由软件完成滤波、解调等功能的无线电设备",l:["软件定义无线电"],s:null,h:[0,1,1]},
  {t:"功率放大器",a:"PA",c:"设备",e:"Power Amplifier",d:"把信号放大到足够功率送往天线的放大器",l:["功放"],s:null,h:[2,2,19]},
  {t:"线性放大器",a:null,c:"设备",e:"Linear Amplifier",d:"输出与输入成正比、不引入明显失真的功率放大器，放大 SSB 等信号时必须使用",l:["线性功放"],s:null,h:[1,1,8]},
  {t:"按键通话",a:"PTT",c:"设备",e:"Push To Talk",d:"按下即发射、松开即接收的控制开关",l:["发射键"],s:null,h:[0,0,0]},
  {t:"声控发射",a:"VOX",c:"设备",e:"Voice Operated Exchange",d:"检测到话音时自动转入发射、停止说话后自动回到接收的功能",l:null,s:null,h:[3,0,0]},
  {t:"自动电平控制",a:"ALC",c:"设备",e:"Automatic Level Control",d:"自动限制发射机或功放的激励电平，防止过激励造成失真",l:null,s:null,h:[8,7,8]},
  {t:"收信微调",a:"RIT",c:"设备",e:"Receiver Incremental Tuning",d:"只微调接收频率而不改变发射频率，用于补偿对方的频率偏差",l:["CLAR"],s:null,h:[0,0,0]},
  {t:"发信微调",a:"XIT",c:"设备",e:"Transmitter Incremental Tuning",d:"只微调发射频率而不改变接收频率",l:null,s:null,h:[0,0,0]},
  {t:"噪声抑制器",a:"NB",c:"设备",e:"Noise Blanker",d:"检测并消除汽车点火等脉冲干扰的电路",l:["噪声消隐"],s:null,h:[0,0,0]},
  {t:"降噪",a:"NR",c:"设备",e:"Noise Reduction",d:"用数字信号处理降低背景噪声，使话音更清晰",l:null,s:null,h:[0,0,0]},
  {t:"陷波器",a:null,c:"设备",e:"Notch Filter",d:"在某一窄频率处形成深度衰减的滤波器，用于去除单一音调的干扰",l:["NOTCH"],s:null,h:[1,3,5]},
  {t:"数字信号处理",a:"DSP",c:"设备",e:"Digital Signal Processing",d:"用数字运算完成滤波、降噪、解调等处理",l:null,s:null,h:[0,0,4]},
  {t:"压控振荡器",a:"VCO",c:"设备",e:"Voltage-Controlled Oscillator",d:"输出频率随控制电压变化的振荡器，是锁相环的核心部件",l:null,s:null,h:[0,0,4]},
  {t:"锁相环",a:"PLL",c:"设备",e:"Phase-Locked Loop",d:"让振荡器的频率和相位跟踪参考信号的反馈电路，用于频率合成",l:null,s:null,h:[0,0,4]},
  {t:"直接数字频率合成",a:"DDS",c:"设备",e:"Direct Digital Synthesis",d:"用数字方法直接产生所需频率的信号，频率切换快、分辨率高",l:null,s:null,h:[0,0,1]},
  {t:"晶体振荡器",a:"XO",c:"设备",e:"Crystal Oscillator",d:"用石英晶体控制频率的振荡器，频率稳定度高",l:["晶振"],s:null,h:[0,0,7]},
  {t:"温补晶振",a:"TCXO",c:"设备",e:"Temperature Compensated Crystal Oscillator",d:"带温度补偿的晶体振荡器，环境温度变化时频率仍很稳定",l:null,s:null,h:[0,0,0]},
  {t:"频率合成器",a:null,c:"设备",e:"Frequency Synthesizer",d:"由一个稳定参考源产生多个精确频率的电路",l:null,s:null,h:[1,0,3]},
  {t:"双工器",a:null,c:"设备",e:"Duplexer",d:"让发射机和接收机共用一副天线、同时工作而互不干扰的滤波装置，中继台必备",l:["腔体双工器"],s:null,h:[0,3,4]},
  {t:"动态范围",a:null,c:"设备",e:"Dynamic Range",d:"接收机在不失真前提下能同时处理的最弱与最强信号之比",l:null,s:null,h:[2,3,4]},
  {t:"阻塞",a:null,c:"设备",e:"Blocking",d:"附近强信号使接收机灵敏度下降、弱信号听不到的现象",l:["阻塞干扰"],s:null,h:[3,2,3]},
  {t:"交叉调制",a:null,c:"设备",e:"Cross Modulation",d:"强干扰信号的调制内容转移到有用信号上的现象",l:["交调"],s:null,h:[0,0,0]},
  {t:"三阶截点",a:"IP3",c:"设备",e:"Third-Order Intercept Point",d:"衡量接收机抗互调能力的指标，数值越高，强信号环境下越不容易产生互调干扰",l:null,s:null,h:[0,0,0]},
  {t:"相位噪声",a:null,c:"设备",e:"Phase Noise",d:"振荡器输出信号附近的随机相位抖动，会降低接收机在强信号旁接收弱信号的能力",l:null,s:null,h:[0,0,2]},
  {t:"频率稳定度",a:null,c:"设备",e:"Frequency Stability",d:"振荡器频率随时间和温度保持不变的程度",l:null,s:null,h:[1,2,8]},
  {t:"邻道选择性",a:"ACS",c:"设备",e:"Adjacent Channel Selectivity",d:"接收机抑制相邻信道信号的能力",l:["邻道抑制"],s:null,h:[0,0,0]},
  {t:"S 表",a:null,c:"设备",e:"S-Meter",d:"接收机上显示信号强度的表头，HF 上 S9 约对应 50μV，每个 S 单位相差 6dB",l:["信号强度表"],s:null,h:[2,9,9]},
  {t:"手台",a:"HT",c:"设备",e:"Handheld Transceiver",d:"手持式收发信机，功率通常为几瓦，多用于 VHF/UHF",l:["对讲机"],s:null,h:[1,1,1]},
  {t:"车台",a:null,c:"设备",e:"Mobile Transceiver",d:"安装在车辆上的收发信机，功率比手台大",l:null,s:null,h:[0,0,0]},
  {t:"过载",a:null,c:"设备",e:"Overload",d:"输入信号过强使接收机工作于非线性状态，产生失真和虚假信号",l:null,s:null,h:[7,13,15]},
  {t:"寄生振荡",a:null,c:"设备",e:"Parasitic Oscillation",d:"放大器在非预期频率上自行产生的振荡，会造成杂散发射",l:["自激"],s:null,h:[0,2,2]},
  {t:"CAT",a:null,c:"设备",e:"Computer Aided Transceiver",d:"电脑通过串口或 USB 控制电台频率、模式等参数的接口",l:null,s:null,h:[6,11,11]},
  {t:"电键",a:null,c:"设备",e:"Telegraph Key",d:"手动发送莫尔斯电码的开关，有直键、双桨电键等形式",l:["手键","双桨"],s:null,h:[2,4,4]},
  {t:"自动键",a:null,c:"设备",e:"Keyer",d:"配合双桨电键自动产生标准点划和间隔的电子装置",l:null,s:null,h:[0,1,1]},
  {t:"稳压电源",a:"PSU",c:"设备",e:"Power Supply Unit",d:"把市电转换为稳定直流电供电台使用的设备，开关电源可能产生射频干扰",l:["电源"],s:null,h:[0,0,0]},
  {t:"功率计",a:null,c:"设备",e:"Wattmeter",d:"串接在发射机与天线之间，测量前向功率和反射功率的仪表",l:["通过式功率计"],s:null,h:[2,5,5]},
  {t:"驻波比",a:"SWR",c:"天线",e:"Standing Wave Ratio",d:"衡量天线和连接线配合得好不好的指标；配合越好能量浪费越少，数值越接近 1:1 越好",l:["电压驻波比","VSWR"],s:null,h:[23,26,27]},
  {t:"极化",a:null,c:"天线",e:"Polarization",d:"电波里电场振动的方向；水平振动叫水平极化，垂直振动叫垂直极化，转圈叫圆极化",l:["水平极化","垂直极化"],s:null,h:[24,37,37]},
  {t:"天线",a:"ANT",c:"天线",e:"Antenna",d:"把导线中的高频电流转换为空间电磁波或反之的装置，具有互易性，收发性能相同",l:null,s:null,h:[119,211,220]},
  {t:"半波偶极天线",a:"DP",c:"天线",e:"Half-Wave Dipole",d:"总长约半个波长、从中间馈电的天线，自由空间输入阻抗约 73Ω，增益约 2.15dBi",l:["偶极天线","Dipole"],s:null,h:[1,4,4]},
  {t:"地网天线",a:"GP",c:"天线",e:"Ground Plane Antenna",d:"由四分之一波长垂直振子加若干水平或下倾地网组成的垂直天线，全向、低仰角",l:["垂直天线"],s:null,h:[1,1,1]},
  {t:"八木天线",a:"YAGI",c:"天线",e:"Yagi-Uda Antenna",d:"由有源振子、反射器和若干引向器组成的定向天线，增益高、前后比大",l:["八木"],s:null,h:[8,16,16]},
  {t:"有源振子",a:null,c:"天线",e:"Driven Element",d:"天线中直接接馈线的振子",l:["主振子"],s:null,h:[0,0,0]},
  {t:"引向器",a:null,c:"天线",e:"Director",d:"八木天线中比有源振子略短、位于前方的无源振子，使辐射集中到前方",l:null,s:null,h:[1,5,5]},
  {t:"反射器",a:null,c:"天线",e:"Reflector",d:"八木天线中比有源振子略长、位于后方的无源振子，把能量反射向前方",l:null,s:null,h:[1,7,7]},
  {t:"对数周期天线",a:"LPDA",c:"天线",e:"Log-Periodic Dipole Array",d:"振子长度和间距按比例递增的宽频带定向天线",l:null,s:null,h:[1,1,1]},
  {t:"环形天线",a:null,c:"天线",e:"Loop Antenna",d:"导线绕成环状的天线，小环天线方向性明显，常用于测向",l:["环天线"],s:null,h:[1,7,7]},
  {t:"磁环天线",a:null,c:"天线",e:"Magnetic Loop Antenna",d:"周长远小于波长的小型环形天线，带宽很窄、需精细调谐，适合空间受限的场合",l:["小环天线"],s:null,h:[0,1,1]},
  {t:"螺旋天线",a:null,c:"天线",e:"Helical Antenna",d:"导线绕成螺旋状的天线，轴向模式可产生圆极化，常用于卫星通信",l:null,s:null,h:[0,0,0]},
  {t:"抛物面天线",a:null,c:"天线",e:"Parabolic Dish Antenna",d:"用抛物面反射器聚焦电波的高增益天线，用于微波和 EME",l:["碟形天线"],s:null,h:[0,0,0]},
  {t:"鞭状天线",a:null,c:"天线",e:"Whip Antenna",d:"一根垂直的金属杆或弹性导体，常见于手台和车台",l:["拉杆天线"],s:null,h:[0,2,2]},
  {t:"倒 V 天线",a:null,c:"天线",e:"Inverted-V Antenna",d:"中间高、两端向下倾斜的偶极天线，只需一根支撑杆",l:null,s:null,h:[0,0,0]},
  {t:"长线天线",a:null,c:"天线",e:"Long Wire Antenna",d:"长度为多个波长的单根导线天线，架设简单",l:null,s:null,h:[2,2,2]},
  {t:"行波天线",a:null,c:"天线",e:"Traveling-Wave Antenna",d:"末端接匹配负载、电流沿导线单向行进的天线，频带宽且有方向性，如 T2FD、菱形天线",l:["T2FD"],s:null,h:[1,3,3]},
  {t:"各向同性天线",a:null,c:"天线",e:"Isotropic Antenna",d:"向所有方向均匀辐射的理想点源天线，是 dBi 的参考基准",l:["全向点源"],s:null,h:[2,2,2]},
  {t:"dBi",a:null,c:"天线",e:"Decibels Relative to Isotropic",d:"以各向同性天线为参考的天线增益单位",l:null,s:null,h:[11,19,19]},
  {t:"dBd",a:null,c:"天线",e:"Decibels Relative to Dipole",d:"以半波偶极天线为参考的增益单位，dBi 等于 dBd 加 2.15",l:null,s:null,h:[9,13,13]},
  {t:"天线增益",a:null,c:"天线",e:"Antenna Gain",d:"天线在最大辐射方向上相对参考天线的功率密度之比，来自方向性集中而不是能量放大",l:["增益"],s:null,h:[10,15,15]},
  {t:"方向图",a:null,c:"天线",e:"Radiation Pattern",d:"描述天线在各个方向辐射强弱的图形",l:["辐射方向图"],s:null,h:[5,14,14]},
  {t:"前后比",a:"F/B",c:"天线",e:"Front-to-Back Ratio",d:"定向天线前方与后方辐射强度之比，越大抗后方干扰能力越强",l:null,s:null,h:[3,5,5]},
  {t:"波束宽度",a:null,c:"天线",e:"Beamwidth",d:"方向图主瓣中辐射功率下降一半即 -3dB 的两点间夹角",l:["半功率角"],s:null,h:[0,0,0]},
  {t:"辐射仰角",a:null,c:"天线",e:"Take-off Angle",d:"天线最大辐射方向与地面的夹角，低仰角有利于 DX 远距离通信",l:["发射仰角"],s:null,h:[2,4,4]},
  {t:"输入阻抗",a:null,c:"天线",e:"Input Impedance",d:"天线馈电点呈现的阻抗，与馈线特性阻抗一致时匹配最好",l:["馈电阻抗"],s:null,h:[10,18,25]},
  {t:"特性阻抗",a:"Z0",c:"天线",e:"Characteristic Impedance",d:"传输线本身固有的阻抗，由导体尺寸和绝缘介质决定、与长度无关，业余电台常用 50Ω",l:null,s:null,h:[6,15,15]},
  {t:"同轴电缆",a:null,c:"天线",e:"Coaxial Cable",d:"由内导体、绝缘介质、屏蔽层和外护套同轴构成的馈线，屏蔽好、使用方便",l:["COAX"],s:null,h:[13,26,27]},
  {t:"平行馈线",a:null,c:"天线",e:"Open-Wire Line",d:"两根平行导线组成的平衡馈线，损耗低，但容易受周围物体影响",l:["梯形馈线","Ladder Line"],s:null,h:[0,1,1]},
  {t:"巴伦",a:null,c:"天线",e:"Balun",d:"平衡与不平衡转换器，把同轴电缆的不平衡输出接到偶极等平衡天线上，常见 1:1、4:1",l:["平衡不平衡转换器"],s:null,h:[1,6,6]},
  {t:"反射系数",a:"Γ",c:"天线",e:"Reflection Coefficient",d:"反射电压与入射电压之比，等于负载阻抗与特性阻抗之差除以二者之和，为 0 时完全匹配",l:null,s:null,h:[0,0,0]},
  {t:"回波损耗",a:"RL",c:"天线",e:"Return Loss",d:"入射功率与反射功率之比的分贝数，数值越大匹配越好",l:null,s:null,h:[0,0,0]},
  {t:"速度因子",a:"VF",c:"天线",e:"Velocity Factor",d:"电波在馈线中的传播速度与光速之比，实心聚乙烯同轴电缆约为 0.66",l:["缩短系数"],s:null,h:[1,3,3]},
  {t:"电长度",a:null,c:"天线",e:"Electrical Length",d:"以波长为单位衡量的导线或馈线长度，与频率和速度因子有关",l:null,s:null,h:[0,6,6]},
  {t:"加感线圈",a:null,c:"天线",e:"Loading Coil",d:"串入天线中、在缩短物理长度的同时保持谐振的电感线圈，常见于短波车载天线",l:null,s:null,h:[1,3,3]},
  {t:"天线调谐器",a:"ATU",c:"天线",e:"Antenna Tuning Unit",d:"把天线系统阻抗变换为发射机所需的 50Ω，使发射机能满功率工作，但不能提高天线本身效率",l:["天调","ATU","Tuner"],s:null,h:[6,11,10]},
  {t:"驻波表",a:null,c:"天线",e:"SWR Meter",d:"串接在馈线中测量驻波比的仪表",l:["驻波功率计"],s:null,h:[1,1,1]},
  {t:"天线分析仪",a:null,c:"天线",e:"Antenna Analyzer",d:"自带信号源、可扫描测量天线阻抗和驻波比的仪器",l:["矢量网络分析仪"],s:null,h:[0,1,1]},
  {t:"地网",a:null,c:"天线",e:"Radials",d:"垂直天线下方或周围铺设的若干导线，为天线提供镜像地面、降低损耗",l:["辐射地网"],s:null,h:[4,6,6]},
  {t:"圆极化",a:null,c:"天线",e:"Circular Polarization",d:"电场方向随传播不断旋转的极化方式，卫星通信常用来减轻卫星姿态变化带来的衰落",l:null,s:null,h:[21,31,31]},
  {t:"等效全向辐射功率",a:"EIRP",c:"天线",e:"Equivalent Isotropically Radiated Power",d:"送入天线的功率乘以天线相对各向同性天线的增益，表示最大辐射方向上的等效辐射能力",l:null,s:null,h:[1,3,3]},
  {t:"有效辐射功率",a:"ERP",c:"天线",e:"Effective Radiated Power",d:"以半波偶极天线为参考的等效辐射功率，EIRP 比 ERP 大 2.15dB",l:null,s:null,h:[0,2,2]},
  {t:"N 型连接器",a:null,c:"天线",e:"N Connector",d:"螺纹连接、可防水的射频接头，损耗小、适用频率高，常用于 UHF 以上和室外",l:["N 头"],s:null,h:[2,2,2]},
  {t:"BNC 连接器",a:"BNC",c:"天线",e:"Bayonet Neill-Concelman",d:"卡口式快速连接的射频接头，常见于测试仪器和部分手台",l:["BNC 头"],s:null,h:[1,1,1]},
  {t:"SMA 连接器",a:"SMA",c:"天线",e:"SubMiniature version A",d:"小型螺纹射频接头，常见于手台和 SDR 设备",l:["SMA 头"],s:null,h:[0,0,0]},
  {t:"PL-259",a:null,c:"天线",e:"UHF Connector",d:"HF 电台最常见的射频接头，PL-259 为插头、SO-239 为插座，不适合较高频率",l:["SO-239","M 头"],s:null,h:[1,1,1]},
  {t:"多径传播",a:null,c:"传播",e:"Multipath Propagation",d:"电波从发射到接收可能走好几条路，有的直达、有的被墙或地面反射，这些波先后到达，会相互加强或抵消",l:null,s:null,h:[3,3,3]},
  {t:"多径效应",a:null,c:"传播",e:"Multipath Effect",d:"电波走好几条路到达接收点，因先后不同而相互加强或抵消，导致信号忽强忽弱",l:null,s:null,h:[2,1,1]},
  {t:"电离层",a:null,c:"传播",e:"Ionosphere",d:"地球上空几十到几百公里处被太阳晒出的一层带电大气，能把短波信号弹回地面，实现远距离通信",l:null,s:null,h:[10,36,37]},
  {t:"大气波导",a:null,c:"传播",e:"Tropospheric Ducting",d:"特殊天气下电波被夹在近地大气层里来回反射，传得特别远",l:null,s:null,h:[2,3,3]},
  {t:"对流层散射",a:null,c:"传播",e:"Tropospheric Scatter",d:"电波被大气低层的不均匀气团散射，实现几百公里的超视距通信",l:null,s:null,h:[2,3,3]},
  {t:"流星余迹",a:"MS",c:"传播",e:"Meteor Scatter",d:"流星划过留下一条电离尾巴，能短暂反射电波完成通信",l:["流星散射"],s:null,h:[3,6,6]},
  {t:"EME",a:null,c:"传播",e:"Earth-Moon-Earth",d:"把信号打到月亮上、再反射回地球的通信方式，即地-月-地",l:["月面反射通信","地月地通信"],s:null,h:[9,12,12]},
  {t:"视距",a:"LOS",c:"传播",e:"Line of Sight",d:"收发两点之间看得见的直线传播，中间没有遮挡",l:["视距传播"],s:null,h:[6,12,12]},
  {t:"地波",a:null,c:"传播",e:"Ground Wave",d:"沿地球表面传播的电波，频率越低、地面导电性越好，衰减越小",l:["地面波"],s:null,h:[0,2,3]},
  {t:"天波",a:null,c:"传播",e:"Sky Wave",d:"经电离层反射回地面的电波，是短波远距离通信的主要方式",l:null,s:null,h:[2,13,13]},
  {t:"空间波",a:null,c:"传播",e:"Space Wave",d:"在收发天线之间直线传播或经地面反射的电波，是 VHF 以上的主要传播方式",l:["直射波"],s:null,h:[0,2,2]},
  {t:"跳距",a:null,c:"传播",e:"Skip Distance",d:"发射点到天波第一次返回地面处的距离",l:null,s:null,h:[0,0,0]},
  {t:"寂静区",a:null,c:"传播",e:"Skip Zone",d:"地波已到达不了、天波又尚未返回的环形区域，在其中收不到信号",l:["盲区"],s:null,h:[0,0,0]},
  {t:"临界频率",a:null,c:"传播",e:"Critical Frequency",d:"垂直向上发射时能被电离层反射回来的最高频率，常用 F2 层临界频率 foF2 表示",l:["foF2"],s:null,h:[0,0,0]},
  {t:"最高可用频率",a:"MUF",c:"传播",e:"Maximum Usable Frequency",d:"某一时刻在两地之间能经电离层反射通信的最高频率，高于它的信号会穿透电离层",l:null,s:null,h:[0,4,4]},
  {t:"最低可用频率",a:"LUF",c:"传播",e:"Lowest Usable Frequency",d:"受 D 层吸收和噪声限制，仍能保持可用通信的最低频率",l:null,s:null,h:[0,0,0]},
  {t:"最佳工作频率",a:"FOT",c:"传播",e:"Frequency of Optimum Traffic",d:"通常取最高可用频率的 85% 左右，此时通信最稳定",l:["OWF"],s:null,h:[0,1,1]},
  {t:"D 层",a:null,c:"传播",e:"D Layer",d:"离地约 60–90km 的电离层最低层，只在白天存在，会吸收较低频率的短波信号",l:null,s:null,h:[2,4,4]},
  {t:"E 层",a:null,c:"传播",e:"E Layer",d:"离地约 90–150km 的电离层，白天较强、夜间减弱",l:null,s:null,h:[3,5,5]},
  {t:"F 层",a:null,c:"传播",e:"F Layer",d:"离地约 150–500km 的电离层，白天分为 F1、F2 两层，F2 层是短波远距离通信最重要的反射层",l:["F2 层"],s:null,h:[0,3,3]},
  {t:"突发 E 层",a:"Es",c:"传播",e:"Sporadic E",d:"E 层中偶发的高密度电离云，夏季多见，可使 6 米、2 米波段出现意外的远距离通信",l:["偶发 E 层"],s:null,h:[3,4,4]},
  {t:"太阳黑子",a:null,c:"传播",e:"Sunspot",d:"太阳表面温度较低的暗区，数量越多太阳活动越强，高频段传播越好",l:null,s:null,h:[2,7,8]},
  {t:"太阳黑子数",a:"SSN",c:"传播",e:"Sunspot Number",d:"表征太阳活动强弱的指数，常用于预测短波传播",l:null,s:null,h:[1,2,2]},
  {t:"太阳通量",a:"SFI",c:"传播",e:"Solar Flux Index",d:"太阳在 10.7 厘米波长上的射电辐射强度，数值越高，高频段越容易开通",l:["太阳辐射通量"],s:null,h:[0,2,2]},
  {t:"太阳活动周期",a:null,c:"传播",e:"Solar Cycle",d:"太阳黑子数大约以 11 年为周期起伏变化，高峰年短波高频段传播最好",l:["太阳周期"],s:null,h:[0,0,0]},
  {t:"突然电离层骚扰",a:"SID",c:"传播",e:"Sudden Ionospheric Disturbance",d:"太阳耀斑爆发后 D 层电离急剧增强，导致白天短波信号突然大面积中断",l:["短波消逝","Dellinger 效应"],s:null,h:[0,0,0]},
  {t:"地磁暴",a:null,c:"传播",e:"Geomagnetic Storm",d:"太阳活动引起的地球磁场剧烈扰动，会使短波传播变差、极光增强",l:["磁暴"],s:null,h:[0,1,1]},
  {t:"K 指数",a:null,c:"传播",e:"K-index",d:"每 3 小时的地磁扰动指数，范围 0–9，数值越大地磁越不平静",l:null,s:null,h:[0,1,1]},
  {t:"A 指数",a:null,c:"传播",e:"A-index",d:"每日的地磁活动指数，由 K 指数换算得到，数值越大地磁越不平静",l:null,s:null,h:[0,1,1]},
  {t:"极光传播",a:null,c:"传播",e:"Auroral Propagation",d:"借极光区域的电离反射电波，信号带有明显的嘶哑声，多见于高纬度地区",l:null,s:null,h:[0,0,0]},
  {t:"灰线传播",a:null,c:"传播",e:"Grey Line Propagation",d:"沿地球晨昏交界线传播的特殊路径，此时 D 层吸收小，低频段容易实现远距离通信",l:["晨昏线传播"],s:null,h:[1,1,1]},
  {t:"长路径",a:"LP",c:"传播",e:"Long Path",d:"沿大圆另一方向、绕地球较长一侧传播的路径，有时比短路径信号更好",l:["长程"],s:null,h:[0,1,1]},
  {t:"衰落",a:null,c:"传播",e:"Fading",d:"接收信号强度随时间起伏变化的现象，多由多径和电离层变化引起",l:null,s:null,h:[10,17,17]},
  {t:"自由空间损耗",a:"FSPL",c:"传播",e:"Free Space Path Loss",d:"电波在无遮挡空间中传播时因扩散造成的衰减，距离或频率加倍都会增加约 6dB",l:["路径损耗"],s:null,h:[0,0,0]},
  {t:"菲涅尔区",a:null,c:"传播",e:"Fresnel Zone",d:"收发两点连线周围的椭球区域，其中有障碍物会明显削弱视距信号",l:null,s:null,h:[0,0,0]},
  {t:"绕射",a:null,c:"传播",e:"Diffraction",d:"电波绕过障碍物边缘继续传播的现象，频率越低绕射能力越强",l:["衍射"],s:null,h:[0,2,2]},
  {t:"对流层",a:null,c:"传播",e:"Troposphere",d:"离地约 10km 以内的大气层，温度湿度变化会影响 VHF 以上信号的传播",l:null,s:null,h:[3,6,6]},
  {t:"电磁波",a:null,c:"传播",e:"Electromagnetic Wave",d:"由相互垂直的交变电场和磁场组成、以光速传播的横波，无线电波就是一种电磁波",l:["无线电波"],s:null,h:[8,18,18]},
  {t:"近垂直入射天波",a:"NVIS",c:"传播",e:"Near Vertical Incidence Skywave",d:"用高仰角天线把信号几乎垂直射向电离层再反射回来，实现周边数百公里无盲区覆盖",l:null,s:null,h:[0,0,0]},
  {t:"信标台",a:null,c:"传播",e:"Beacon",d:"按固定频率和格式持续发射识别信号的无人值守电台，业余爱好者据此判断电波传播状况",l:["信标"],s:null,h:[6,7,4]},
  {t:"业余卫星",a:"OSCAR",c:"传播",e:"Orbiting Satellite Carrying Amateur Radio",d:"携带业余无线电转发器的卫星，OSCAR 是业余卫星的统一编号名称",l:null,s:null,h:[6,13,13]},
  {t:"AMSAT",a:null,c:"传播",e:"Radio Amateur Satellite Corporation",d:"业余卫星组织，负责业余卫星的研制、发射与运营协调",l:null,s:null,h:[1,1,1]},
  {t:"近地轨道",a:"LEO",c:"传播",e:"Low Earth Orbit",d:"高度约 2000km 以下的卫星轨道，大多数业余卫星位于此轨道，每次过境仅十几分钟",l:["低轨道"],s:null,h:[0,0,0]},
  {t:"线性转发器",a:null,c:"传播",e:"Linear Transponder",d:"把一段频率内的所有信号整体转发的卫星转发器，可同时支持多组 SSB 和 CW 通联",l:null,s:null,h:[0,3,3]},
  {t:"多普勒效应",a:null,c:"传播",e:"Doppler Effect",d:"信号源与接收者相对运动时接收频率发生偏移的现象，卫星通信中需要随时修正频率",l:["多普勒频移"],s:null,h:[1,2,2]},
  {t:"上行",a:null,c:"传播",e:"Uplink",d:"地面电台发往卫星或中继台的方向和频率",l:["上行频率"],s:null,h:[4,13,14]},
  {t:"下行",a:null,c:"传播",e:"Downlink",d:"卫星或中继台发往地面电台的方向和频率",l:["下行频率"],s:null,h:[7,17,18]},
  {t:"立方星",a:null,c:"传播",e:"CubeSat",d:"以 10 厘米立方体为基本单元的小型卫星，许多业余卫星采用这种形式",l:null,s:null,h:[0,0,0]},
  {t:"国际空间站业余无线电",a:"ARISS",c:"传播",e:"Amateur Radio on the International Space Station",d:"国际空间站上的业余无线电项目，常开展航天员与学生通联和 SSTV 活动，下行常用 145.800MHz",l:["ISS"],s:null,h:[1,1,1]},
  {t:"介质损耗",a:null,c:"基础",e:"Dielectric Loss",d:"绝缘材料在交流电下发热而白白浪费的能量",l:null,s:null,h:[6,8,8]},
  {t:"击穿",a:null,c:"基础",e:"Breakdown",d:"绝缘材料电压太高时突然通电了",l:null,s:null,h:[5,10,9]},
  {t:"尖端放电",a:null,c:"基础",e:"Point Discharge",d:"导体尖角处电荷聚集、电场特别强，容易放电",l:null,s:null,h:[1,1,1]},
  {t:"峰-峰值",a:"Vpp",c:"基础",e:"Peak-to-Peak Value",d:"波形最高点到最低点之间的幅度差",l:null,s:null,h:[3,13,15]},
  {t:"有效值",a:"RMS",c:"基础",e:"Root Mean Square",d:"和直流产生同样发热效果的交流等效值",l:["均方根值"],s:null,h:[7,28,28]},
  {t:"射频",a:"RF",c:"基础",e:"Radio Frequency",d:"适合发射到空中的高频电信号",l:null,s:null,h:[67,114,143]},
  {t:"音频",a:"AF",c:"基础",e:"Audio Frequency",d:"人耳能听到的声音对应的电信号",l:null,s:null,h:[39,59,78]},
  {t:"电压",a:"U",c:"基础",e:"Voltage",d:"两点之间的电位差，单位伏特 V，是推动电流流动的原因",l:["电位差"],s:null,h:[76,157,210]},
  {t:"电流",a:"I",c:"基础",e:"Current",d:"单位时间内通过导体截面的电荷量，单位安培 A",l:null,s:null,h:[54,120,179]},
  {t:"电阻",a:"R",c:"基础",e:"Resistance",d:"导体对电流的阻碍作用，单位欧姆 Ω",l:null,s:null,h:[34,116,165]},
  {t:"电功率",a:"P",c:"基础",e:"Power",d:"单位时间内消耗或传输的电能，单位瓦特 W，等于电压乘以电流",l:["功率"],s:null,h:[1,7,7]},
  {t:"欧姆定律",a:null,c:"基础",e:"Ohm's Law",d:"电压等于电流乘以电阻，即 U = I × R",l:null,s:null,h:[1,4,5]},
  {t:"基尔霍夫定律",a:null,c:"基础",e:"Kirchhoff's Laws",d:"电流定律指流入节点的电流之和等于流出之和，电压定律指闭合回路中各段电压的代数和为零",l:["KCL","KVL"],s:null,h:[0,0,0]},
  {t:"电动势",a:"EMF",c:"基础",e:"Electromotive Force",d:"电源内部把其他形式的能量转化为电能的能力，单位伏特",l:null,s:null,h:[15,21,20]},
  {t:"内阻",a:null,c:"基础",e:"Internal Resistance",d:"电源内部存在的电阻，输出电流越大，端电压下降越多",l:null,s:null,h:[7,10,11]},
  {t:"直流",a:"DC",c:"基础",e:"Direct Current",d:"方向不随时间变化的电流",l:["直流电"],s:null,h:[26,56,102]},
  {t:"交流",a:"AC",c:"基础",e:"Alternating Current",d:"大小和方向随时间周期变化的电流，我国市电为 50Hz 正弦交流",l:["交流电"],s:null,h:[36,63,86]},
  {t:"阻抗",a:"Z",c:"基础",e:"Impedance",d:"交流电路中电阻和电抗共同对电流的阻碍作用，单位欧姆",l:null,s:null,h:[38,86,104]},
  {t:"电抗",a:"X",c:"基础",e:"Reactance",d:"电容和电感对交流电的阻碍作用，大小随频率变化",l:null,s:null,h:[3,10,16]},
  {t:"容抗",a:"Xc",c:"基础",e:"Capacitive Reactance",d:"电容对交流电的阻碍，Xc = 1/(2πfC)，频率越高容抗越小",l:null,s:null,h:[0,3,11]},
  {t:"感抗",a:"XL",c:"基础",e:"Inductive Reactance",d:"电感对交流电的阻碍，XL = 2πfL，频率越高感抗越大",l:null,s:null,h:[1,7,16]},
  {t:"电容",a:"C",c:"基础",e:"Capacitance",d:"电容器储存电荷的能力，单位法拉 F，常用 μF、nF、pF",l:["电容器"],s:null,h:[17,53,104]},
  {t:"电感",a:"L",c:"基础",e:"Inductance",d:"线圈阻碍电流变化并以磁场形式储能的能力，单位亨利 H",l:["电感器","线圈"],s:null,h:[9,30,66]},
  {t:"谐振",a:null,c:"基础",e:"Resonance",d:"电路中感抗与容抗相等、相互抵消时的状态，谐振频率 f = 1/(2π√LC)",l:["谐振频率"],s:null,h:[4,30,59]},
  {t:"品质因数",a:"Q",c:"基础",e:"Quality Factor",d:"谐振电路储存能量与损耗能量之比，Q 越高选择性越好、带宽越窄",l:["Q 值"],s:null,h:[0,1,1]},
  {t:"分贝",a:"dB",c:"基础",e:"Decibel",d:"用对数表示两个量之比的单位，功率比取 10lg、电压比取 20lg，3dB 约为功率两倍",l:null,s:null,h:[3,9,9]},
  {t:"dBm",a:null,c:"基础",e:"Decibels Relative to 1 Milliwatt",d:"以 1mW 为参考的功率电平，0dBm 等于 1mW，30dBm 等于 1W",l:null,s:null,h:[12,21,21]},
  {t:"dBc",a:null,c:"基础",e:"Decibels Relative to Carrier",d:"以载波功率为 0dB 基准的相对电平，表示谐波、杂散、互调与边带比载波低多少，-60dBc 即比载波低 60dB",l:["相对载波电平","载波相对电平"],s:"分贝",h:[1,1,1]},
  {t:"趋肤效应",a:null,c:"基础",e:"Skin Effect",d:"频率越高电流越集中在导体表面流动，导致导线的有效电阻增大",l:["集肤效应"],s:null,h:[2,3,3]},
  {t:"半导体",a:null,c:"基础",e:"Semiconductor",d:"导电能力介于导体和绝缘体之间的材料，如硅、锗，是二极管和晶体管的基础",l:null,s:null,h:[5,13,13]},
  {t:"二极管",a:null,c:"基础",e:"Diode",d:"只允许电流单向通过的器件，用于整流、检波等",l:null,s:null,h:[1,28,41]},
  {t:"稳压二极管",a:null,c:"基础",e:"Zener Diode",d:"工作在反向击穿区、两端电压基本恒定的二极管，用于稳压",l:["齐纳二极管"],s:null,h:[0,2,2]},
  {t:"变容二极管",a:null,c:"基础",e:"Varactor Diode",d:"结电容随反向电压变化的二极管，常用于电调谐和调频",l:null,s:null,h:[0,0,1]},
  {t:"发光二极管",a:"LED",c:"基础",e:"Light-Emitting Diode",d:"通电后发光的二极管，常用作指示灯",l:null,s:null,h:[0,5,6]},
  {t:"三极管",a:"BJT",c:"基础",e:"Bipolar Junction Transistor",d:"用较小的基极电流控制较大集电极电流的放大器件",l:["晶体管","双极型晶体管"],s:null,h:[1,12,21]},
  {t:"场效应管",a:"FET",c:"基础",e:"Field-Effect Transistor",d:"用栅极电压控制电流的器件，输入阻抗高，广泛用于放大和开关",l:["MOSFET"],s:null,h:[0,13,18]},
  {t:"集成电路",a:"IC",c:"基础",e:"Integrated Circuit",d:"把大量元件集成在一块芯片上的电路",l:["芯片"],s:null,h:[1,5,5]},
  {t:"运算放大器",a:"Op-Amp",c:"基础",e:"Operational Amplifier",d:"高增益的直接耦合放大器集成电路，配合外部元件可构成放大、滤波等电路",l:["运放"],s:null,h:[0,3,4]},
  {t:"整流",a:null,c:"基础",e:"Rectification",d:"把交流电变为单向脉动直流电的过程，有半波、全波、桥式等形式",l:["整流器"],s:null,h:[4,16,26]},
  {t:"滤波器",a:null,c:"基础",e:"Filter",d:"让某些频率通过、衰减其他频率的电路，有低通、高通、带通、带阻等类型",l:null,s:null,h:[12,24,43]},
  {t:"低通滤波器",a:"LPF",c:"基础",e:"Low-Pass Filter",d:"让低于截止频率的信号通过、衰减高频的滤波器，发射机输出端常用它抑制谐波",l:null,s:null,h:[2,3,10]},
  {t:"高通滤波器",a:"HPF",c:"基础",e:"High-Pass Filter",d:"让高于截止频率的信号通过、衰减低频的滤波器",l:null,s:null,h:[0,0,5]},
  {t:"带通滤波器",a:"BPF",c:"基础",e:"Band-Pass Filter",d:"只让某一频段信号通过的滤波器",l:null,s:null,h:[2,3,10]},
  {t:"截止频率",a:null,c:"基础",e:"Cutoff Frequency",d:"滤波器输出比通带下降 3dB 时对应的频率",l:null,s:null,h:[0,1,5]},
  {t:"变压器",a:null,c:"基础",e:"Transformer",d:"利用电磁感应变换交流电压、电流或阻抗的器件",l:null,s:null,h:[4,23,35]},
  {t:"放大器工作类别",a:null,c:"基础",e:"Amplifier Classes",d:"按导通角划分，甲类全周期导通、失真小效率低，乙类导通半周期，甲乙类介于两者之间，丙类小于半周期、效率高但失真大，丁类工作于开关状态",l:["甲类","乙类","甲乙类","丙类","丁类"],s:null,h:[0,0,0]},
  {t:"振荡器",a:null,c:"基础",e:"Oscillator",d:"不需外加输入就能产生周期信号的电路",l:null,s:null,h:[2,3,22]},
  {t:"模数转换",a:"ADC",c:"基础",e:"Analog-to-Digital Converter",d:"把模拟信号转换为数字信号的器件",l:["模数转换器"],s:null,h:[0,0,3]},
  {t:"数模转换",a:"DAC",c:"基础",e:"Digital-to-Analog Converter",d:"把数字信号转换为模拟信号的器件",l:["数模转换器"],s:null,h:[0,0,2]},
  {t:"奈奎斯特采样定理",a:null,c:"基础",e:"Nyquist Sampling Theorem",d:"采样频率必须大于信号最高频率的 2 倍，才能无失真地恢复原信号",l:["采样定理"],s:null,h:[0,0,1]},
  {t:"I/Q 信号",a:null,c:"基础",e:"In-phase / Quadrature",d:"相位相差 90° 的两路正交信号，软件无线电用它表示复数基带信号",l:["正交信号"],s:null,h:[0,0,1]},
  {t:"快速傅里叶变换",a:"FFT",c:"基础",e:"Fast Fourier Transform",d:"把时域信号快速转换为频谱的算法，SDR 的频谱和瀑布图显示都依赖它",l:null,s:null,h:[0,0,1]},
  {t:"FIR 滤波器",a:"FIR",c:"基础",e:"Finite Impulse Response Filter",d:"有限冲激响应数字滤波器，可以做到线性相位",l:null,s:null,h:[0,0,1]},
  {t:"IIR 滤波器",a:"IIR",c:"基础",e:"Infinite Impulse Response Filter",d:"无限冲激响应数字滤波器，运算量小，但相位是非线性的",l:null,s:null,h:[0,0,0]},
  {t:"逻辑门",a:null,c:"基础",e:"Logic Gate",d:"实现与、或、非等基本逻辑运算的数字电路",l:["与门","或门","非门"],s:null,h:[0,1,1]},
  {t:"触发器",a:null,c:"基础",e:"Flip-Flop",d:"能存储 1 位二进制状态的数字电路，D 触发器可构成分频器",l:["D 触发器"],s:null,h:[0,0,2]},
  {t:"热噪声",a:null,c:"基础",e:"Thermal Noise",d:"导体中电子热运动产生的噪声，与温度和带宽成正比，室温下约为每赫兹 -174dBm",l:["约翰逊噪声"],s:null,h:[3,3,7]},
  {t:"静电放电",a:"ESD",c:"基础",e:"Electrostatic Discharge",d:"积累的静电突然释放，可能击穿半导体器件，操作时宜佩戴防静电手环",l:null,s:null,h:[2,2,3]},
  {t:"相位",a:null,c:"基础",e:"Phase",d:"描述周期信号在某一时刻所处位置的量，单位为度或弧度",l:["相位差"],s:null,h:[8,32,62]},
  {t:"周期",a:"T",c:"基础",e:"Period",d:"周期信号完成一次变化所需的时间，等于频率的倒数",l:null,s:null,h:[8,39,60]},
  {t:"峰值",a:null,c:"基础",e:"Peak Value",d:"交流信号的最大瞬时值，正弦波的有效值等于峰值除以 √2",l:null,s:null,h:[8,32,38]},
  {t:"串联",a:null,c:"基础",e:"Series Connection",d:"元件首尾相连、流过电流相同的连接方式",l:null,s:null,h:[9,30,62]},
  {t:"并联",a:null,c:"基础",e:"Parallel Connection",d:"元件两端分别连在一起、两端电压相同的连接方式",l:null,s:null,h:[6,24,41]},
  {t:"频谱分析仪",a:null,c:"基础",e:"Spectrum Analyzer",d:"显示信号在各频率上幅度分布的仪器，可用于检查谐波和杂散发射",l:["频谱仪"],s:null,h:[0,0,0]},
  {t:"示波器",a:null,c:"基础",e:"Oscilloscope",d:"显示电压随时间变化波形的仪器",l:null,s:null,h:[2,6,7]},
  {t:"万用表",a:"DMM",c:"基础",e:"Multimeter",d:"可测量电压、电流、电阻等的仪表，测电压要并联、测电流要串联",l:["数字万用表"],s:null,h:[8,20,20]},
  {t:"电磁兼容",a:"EMC",c:"安全",e:"Electromagnetic Compatibility",d:"设备在电磁环境中能正常工作、且不对其他设备造成不可接受干扰的能力",l:null,s:null,h:[0,0,0]},
  {t:"电磁干扰",a:"EMI",c:"安全",e:"Electromagnetic Interference",d:"电磁能量对其他设备正常工作造成的影响",l:null,s:null,h:[0,1,2]},
  {t:"射频干扰",a:"RFI",c:"安全",e:"Radio Frequency Interference",d:"射频信号进入音响、电视、电话等设备造成的干扰",l:null,s:null,h:[1,1,3]},
  {t:"电视干扰",a:"TVI",c:"安全",e:"Television Interference",d:"业余电台发射对电视接收造成的干扰，常用低通滤波器或共模扼流圈解决",l:null,s:null,h:[2,2,2]},
  {t:"广播干扰",a:"BCI",c:"安全",e:"Broadcast Interference",d:"业余电台发射对广播收音造成的干扰",l:null,s:null,h:[0,0,0]},
  {t:"共模扼流圈",a:null,c:"安全",e:"Common-Mode Choke",d:"把电缆穿过或绕在磁环上，抑制沿电缆外表面流动的共模射频电流",l:["磁环"],s:null,h:[0,0,0]},
  {t:"比吸收率",a:"SAR",c:"安全",e:"Specific Absorption Rate",d:"人体组织单位质量吸收射频能量的速率，单位 W/kg",l:null,s:null,h:[0,0,0]},
  {t:"功率密度",a:null,c:"安全",e:"Power Density",d:"单位面积上的电磁辐射功率，单位 W/m²，是评价电磁暴露的常用指标",l:null,s:null,h:[4,5,5]},
  {t:"电磁环境控制限值",a:null,c:"安全",e:"Electromagnetic Environment Limits",d:"GB 8702-2014 规定的公众暴露电磁场限值，业余电台的设置使用应满足该标准",l:["GB 8702"],s:null,h:[3,3,3]},
  {t:"接地",a:null,c:"安全",e:"Grounding",d:"把设备外壳或防雷装置与大地可靠连接，用于安全防护和泄放雷电流",l:["地线"],s:null,h:[22,29,34]},
  {t:"接地电阻",a:null,c:"安全",e:"Grounding Resistance",d:"接地装置与大地之间的电阻，越小越能迅速把雷电流和故障电流泄入大地",l:null,s:null,h:[3,3,3]},
  {t:"避雷器",a:null,c:"安全",e:"Lightning Arrester",d:"串接在馈线上，雷击时把过电压泄放入地、保护设备的装置",l:["馈线避雷器"],s:null,h:[1,1,1]},
  {t:"接闪器",a:null,c:"安全",e:"Air Terminal",d:"防雷装置中直接承受雷击的部分，如避雷针、避雷带",l:["避雷针"],s:null,h:[3,3,3]},
  {t:"安全特低电压",a:"SELV",c:"安全",e:"Safety Extra-Low Voltage",d:"正常和单一故障情况下都不会造成危险电击的低电压，潮湿环境下限值更低",l:["特低电压"],s:null,h:[0,0,0]},
  {t:"漏电保护器",a:"RCD",c:"安全",e:"Residual Current Device",d:"检测到漏电电流超过设定值时迅速切断电源的保护装置",l:["漏电开关"],s:null,h:[1,1,1]},
  {t:"射频灼伤",a:null,c:"安全",e:"RF Burn",d:"人体接触或过于靠近大功率发射天线时，射频能量造成的皮肤或组织灼伤",l:null,s:null,h:[1,1,1]},
  {t:"锂电池",a:null,c:"安全",e:"Lithium Battery",d:"能量密度高的可充电电池，过充、短路或受损时可能热失控起火，应使用匹配的充电器",l:["锂离子电池"],s:null,h:[2,1,1]},
  {t:"热失控",a:null,c:"安全",e:"Thermal Runaway",d:"电池内部温度升高引发反应加剧、温度进一步升高的恶性循环，可能导致起火爆炸",l:null,s:null,h:[1,1,1]},
  {t:"铅酸蓄电池",a:null,c:"安全",e:"Lead-Acid Battery",d:"常用作备用电源的蓄电池，短路时电流极大，充电时会产生氢气，需注意通风",l:["蓄电池"],s:null,h:[3,3,3]}
];
