/* S9 CONSOLE · s9/src/pages/pg_qsl_card.js · QSL 卡片设计速查（/qsl-card）页面级板
   功能基线：crates/app/src/pages/qsl_card.rs
   + crates/core/src/qsl_card.rs::{QSL_REQUIRED（4 条 × 2 字段）, QSL_DESIGN_TIPS（4 条）}
   + 路由外壳追加的「自测 3 题」（/qsl-card → 操作，A 类题库）与「相关主题」3 条。
   版面：页头（校样章）→ 校样目录 → 01 卡面剖面 + 02 必备信息
        → 03 设计四关 → 04 页尾位置
        → 版式矩阵 / 数据契约 / 族级参考。

   4 条必备与 4 条建议都是 core 的逐字快照；卡面四区、01–08 编号、读 / 画 / 写 / 印
   与留白注只服务扫读，原文整句仍在各条里。页面本身没有输入、筛选、判分、详情、
   存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-qsl-card-page-redesign.md。 */

/* crates/core/src/qsl_card.rs::QSL_REQUIRED（4 条 × 2 字段，逐字照录） */
S9.QSL_REQUIRED = [
  ['双方呼号', '本台呼号与对方呼号（正反面均可）。'],
  ['通联确认', '日期、时间、频率、模式、信号报告。'],
  ['操作员信息', '操作员姓名、QTH、设备。'],
  ['签名', '操作员签名确认。'],
];

/* crates/core/src/qsl_card.rs::QSL_DESIGN_TIPS（4 条，逐字照录） */
S9.QSL_TIPS = [
  '突出呼号，正反面信息清晰、易读。',
  '正面可用本地风光、设备照片或个性化设计。',
  '留出填写区域与贴邮票/回邮位置。',
  '批量打印或在线定制（如 Gennady/UX5UO 等专业打印服务）。',
];

/* 卡面四区：id / 英文微标签 / 说明里摘出的填写位。
   填写位只用来画示意，不新增字段；原文最后仍由 02 的说明行兜住。 */
S9.QSL_ZONES = [
  { id: 'call', en: 'CALLSIGNS', fields: ['本台', '对方'] },
  { id: 'qso', en: 'QSO', fields: ['日期', '时间', '频率', '模式', '信号报告'] },
  { id: 'operator', en: 'OPERATOR', fields: ['姓名', 'QTH', '设备'] },
  { id: 'sign', en: 'SIGNATURE', fields: ['签名确认'] },
];

/* 设计四关：读 / 画 / 写 / 印 是从原句摘出的呈现派生标签，不作为业务分类。 */
S9.QSL_PASSES = [
  { key: 'read', label: '读', en: 'READ' },
  { key: 'art', label: '画', en: 'ART' },
  { key: 'fill', label: '写', en: 'FILL' },
  { key: 'print', label: '印', en: 'PRINT' },
];

/* core::related::RELATED['/qsl-card'] 的三条目标（顺序即外壳展示顺序）。 */
S9.QSL_RELATED = [
  { name: '电子 QSL', route: '/eqsl' },
  { name: '通联日志', route: '/log' },
  { name: 'DX 奖状', route: '/awards' },
];

S9.qslcNo = (i) => String(i + 1).padStart(2, '0');

/* 卡面区：编号 + 名称 + 说明里摘出的填写位。 */
S9.qslcZone = (zone, i) => {
  const term = S9.QSL_REQUIRED[i][0];
  const body = zone.id === 'sign'
    ? `<span class="s9-qslc-sign-line" aria-hidden="true"></span><span class="s9-qslc-sign-note">${escText(zone.fields[0])}</span>`
    : `<span class="s9-qslc-cells">${zone.fields.map((f) => `<span class="s9-qslc-cell">${escText(f)}</span>`).join('')}</span>`;
  return `<div class="s9-qslc-zone" data-zone="${zone.id}">
    <span class="s9-qslc-zone-no s9-mono" aria-hidden="true">${S9.qslcNo(i)}</span>
    <div class="s9-qslc-zone-head">
      <span class="s9-qslc-zone-name">${escText(term)}</span>
      <span class="s9-qslc-zone-en s9-mono" aria-hidden="true">${zone.en}</span>
    </div>
    <div class="s9-qslc-zone-body">${body}</div>
  </div>`;
};

/* 校样目录跳转：只做锚点与短暂高亮，不改任何内容。 */
S9.qslcJump = (target) => {
  const box = document.getElementById(target);
  if (!box) return;
  clearTimeout(S9.__qslcMark);
  $$('#board .s9-qslc-index-row').forEach((row) => {
    row.dataset.on = '0';
    row.removeAttribute('aria-current');
  });
  $$('#board .s9-qslc-card, #board .s9-qslc-required, #board .s9-qslc-passes, #board .s9-qslc-after')
    .forEach((el) => { el.dataset.on = '0'; });
  box.dataset.on = '1';
  const row = $(`#board .s9-qslc-index-row[data-target="${CSS.escape(target)}"]`);
  if (row) {
    row.dataset.on = '1';
    row.setAttribute('aria-current', 'location');
  }
  S9.__qslcMark = setTimeout(() => {
    if (box.isConnected) box.dataset.on = '0';
    if (row && row.isConnected) {
      row.dataset.on = '0';
      row.removeAttribute('aria-current');
    }
  }, S9.motion.bubble);
  box.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  box.focus({ preventScroll: true });
};

S9.B.pg_qsl_card = () => {
  const required = S9.QSL_REQUIRED;
  const tips = S9.QSL_TIPS;
  const zones = S9.QSL_ZONES;
  const passes = S9.QSL_PASSES;
  const total = required.length + tips.length;
  const contract = S9.routeDataContract('/qsl-card', 'operating');

  const head = `<div class="s9-qslc-head" ${S9.attrI(1)}>
    <div class="s9-qslc-head-main">
      <span class="s9-qslc-kicker s9-mono">REFERENCE / QSL CARD</span>
      <div class="s9-qslc-title-row">
        <h2 class="s9-h s9-qslc-title">QSL 卡片设计速查</h2>
        <span class="s9-qslc-count s9-mono">${required.length} 必备 · ${tips.length} 建议 · ${total} 项校样</span>
      </div>
      <div class="s9-qslc-sub-row">
        <p class="s9-qslc-sub">必备信息与设计建议</p>
        <a class="s9-qslc-jump-link" href="#qslc-passes" data-act="qslc-jump" data-target="qslc-passes">看设计四关 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
      </div>
      <p class="s9-qslc-scope">读法：01–04 看卡面四区，05–08 过四道设计关。</p>
    </div>
    <div class="s9-qslc-head-side">
      <div class="s9-qslc-stamp" aria-hidden="true">
        <span class="s9-qslc-stamp-top s9-mono">QSL</span>
        <span class="s9-qslc-stamp-mid">CARD<br />BRIEF</span>
        <span class="s9-qslc-stamp-bottom s9-mono">04 + 04</span>
      </div>
      <div class="s9-qslc-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · TOOLS', { tone: 'blue' })}</div>
    </div>
  </div>`;

  const indexRows = [
    ['qslc-card', '01', '卡面剖面', `${zones.length} 区`],
    ['qslc-required', '02', '必备信息', `${required.length} 项`],
    ['qslc-passes', '03', '设计四关', `${tips.length} 条`],
    ['qslc-after', '04', '页尾位置', '2 块'],
  ];
  const index = `${F.panel('', '', `
    <span class="s9-qslc-index-label s9-label">校样目录 / BRIEF INDEX</span>
    <div class="s9-qslc-index-list">
      ${indexRows.map(([target, no, name, count]) => `<a class="s9-qslc-index-row" href="#${target}" data-act="qslc-jump" data-target="${target}" data-on="0">
        <span class="s9-qslc-index-no s9-mono" aria-hidden="true">${no}</span>
        <span class="s9-qslc-index-name">${name}</span>
        <span class="s9-qslc-index-count s9-mono">${count}</span>
      </a>`).join('')}
    </div>
  `, { className: 's9-qslc-index', rawBody: true, attrs: `aria-label="QSL 卡片设计速查页内目录" ${S9.attrI(2)}`, tag: 'nav' })}`;

  const ticks = Array.from({ length: 21 }, (_, i) => `<i${i % 5 === 0 ? ' data-major="1"' : ''}></i>`).join('');
  const zoneHtml = required.map((_, i) => S9.qslcZone(zones[i], i)).join('');

  const card = `${F.panel('', '', `
    <div class="s9-qslc-card-body">
      <div class="s9-qslc-ruler" aria-hidden="true">
        <span class="s9-qslc-ruler-label s9-mono">TRIM</span>
        <span class="s9-qslc-ruler-ticks">${ticks}</span>
        <span class="s9-qslc-ruler-label s9-mono">FRONT</span>
      </div>
      <div class="s9-qslc-stage">
        <span class="s9-qslc-trim-mark" data-corner="tl" aria-hidden="true"></span>
        <span class="s9-qslc-trim-mark" data-corner="tr" aria-hidden="true"></span>
        <span class="s9-qslc-trim-mark" data-corner="bl" aria-hidden="true"></span>
        <span class="s9-qslc-trim-mark" data-corner="br" aria-hidden="true"></span>
        <figure class="s9-qslc-fig">
          <div class="s9-qslc-paper" role="group" aria-label="QSL 卡面示意：四个必备信息区">
            <span class="s9-qslc-ghost s9-display" aria-hidden="true">QSL</span>
            ${zoneHtml}
          </div>
          <figcaption class="s9-qslc-caption">卡面示意 · 四区对应 01–04；背面另留填写 / 邮票 / 回邮位（见 07）。</figcaption>
        </figure>
      </div>
    </div>
    <div class="s9-qslc-card-foot">${F.note('本页只标位置，不定配色与实际尺寸；卡面是实物，纸色不跟界面主题反转。')}</div>
  `, { className: 's9-qslc-card', attrs: `id="qslc-card" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('01 · 卡面剖面 / CARD FACE', '横版示意 · 非实际尺寸') })}`;

  const where = ['TOP', 'MID-L', 'MID-R', 'BOTTOM'];
  const reqRows = required.map(([term, desc], i) => `<div class="s9-qslc-req" data-zone="${zones[i].id}">
    <span class="s9-qslc-req-no s9-mono" aria-hidden="true">${S9.qslcNo(i)}</span>
    <div class="s9-qslc-req-main">
      <div class="s9-qslc-req-head">
        <h3>${escText(term)}</h3>
        <span class="s9-qslc-req-en s9-mono" aria-hidden="true">${zones[i].en}</span>
      </div>
      <p>${escText(desc)}</p>
    </div>
    <span class="s9-qslc-req-where s9-mono" aria-hidden="true">${where[i]}</span>
  </div>`).join('');

  const requiredPanel = `${F.panel('', '', `
    <div class="s9-qslc-req-list">${reqRows}</div>
    <div class="s9-qslc-req-foot">${F.note('四项都是印刷内容，不是页内操作；指针悬停时卡面对应区会描边呼应。')}</div>
  `, { className: 's9-qslc-required', attrs: `id="qslc-required" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('02 · 必备信息 / REQUIRED', `${required.length} 项 · 逐条照录`) })}`;

  const map = `<div class="s9-qslc-map" ${S9.attrI(3)}>
    ${card}
    ${requiredPanel}
  </div>`;

  const passRows = tips.map((tip, i) => `<div class="s9-qslc-pass">
    <span class="s9-qslc-pass-no s9-mono" aria-hidden="true">${S9.qslcNo(required.length + i)}</span>
    <div class="s9-qslc-pass-label">
      <b>${passes[i].label}</b>
      <span class="s9-mono" aria-hidden="true">${passes[i].en}</span>
    </div>
    <p>${escText(tip)}</p>
  </div>`).join('');

  const passesPanel = `${F.panel('', '', `
    <div class="s9-qslc-passes-body">
      <div class="s9-qslc-passes-list">${passRows}</div>
      <div class="s9-qslc-passes-side">
        ${F.tag('PASS 01', { tone: 'blue' })}
        <p class="s9-qslc-side-note">先能一眼读到，再谈画面；最后才落到纸张与印制。</p>
        <div class="s9-qslc-side-rule" aria-hidden="true"></div>
        <p class="s9-qslc-side-note s9-mono">READ → ART → FILL → PRINT</p>
      </div>
    </div>
    <div class="s9-qslc-passes-foot">${F.note('四条建议按读 → 画 → 写 → 印排列；标签只服务扫读，原句逐字照录。')}</div>
  `, { className: 's9-qslc-passes', attrs: `id="qslc-passes" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('03 · 设计四关 / FOUR PASSES', `${S9.qslcNo(required.length)}–${S9.qslcNo(total - 1)} · ${tips.length} 条建议`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-qslc-after-body">
      <div class="s9-qslc-after-cell">
        <span class="s9-qslc-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /qsl-card → 操作 从 A 类题库抽 3 题；即时判分 / 换一组。本板只标位置。</p>
      </div>
      <div class="s9-qslc-after-cell">
        <span class="s9-qslc-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">${S9.QSL_RELATED.map((x) => x.name).join(' / ')}；跳转后离开本页。本板只标位置。</p>
      </div>
    </div>
    <div class="s9-qslc-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-qslc-after', attrs: `id="qslc-after" tabindex="-1"`, rawBody: true, tag: 'section', head: F.panelHead('04 · 页尾位置 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (tag, title, note, kind) => `<div class="s9-qslc-wire" data-kind="${kind}">
    <div class="s9-qslc-wire-head"><span class="s9-mono">${tag}</span><b>${title}</b></div>
    <div class="s9-qslc-wire-body" aria-hidden="true">
      <span class="s9-qslc-wire-stamp"></span>
      <span class="s9-qslc-wire-title"></span>
      <div class="s9-qslc-wire-row">
        <span class="s9-qslc-wire-card"></span>
        <span class="s9-qslc-wire-list"><i></i><i></i><i></i><i></i></span>
      </div>
      <span class="s9-qslc-wire-pass"><i></i><i></i><i></i></span>
    </div>
    <p class="s9-qslc-wire-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-qslc-layout-grid">
      ${wire('≥1024', '双栏校样', '卡面 7fr / 必备 5fr 并排；设计四关通栏。', 'desktop')}
      ${wire('720–1023', '单栏堆叠', '卡面与必备单栏；目录 4 列，页头印章缩小。', 'tablet')}
      ${wire('<720', '手机校样', '卡面保持横版、只留四区名称；字段行隐藏，详情交给必备清单；目录 4 列。', 'mobile')}
    </div>
    <div class="s9-qslc-layouts-foot">${F.note('三档都保持「先卡面、后清单、再过四关」的阅读顺序；390 档卡面保持横版并隐藏字段行，用必备清单承担细节，避免中文标签小于 12px。')}</div>
  `, { className: 's9-qslc-layouts', rawBody: true, head: F.panelHead('版式矩阵 / LAYOUTS', '桌面 · 720 · 390') })}`;

  const contractRows = [
    ['页面元数据', '路径 / 标题 / 分组 / 签名', 'crates/core/src/registry.rs · S9.ROUTES', F.badge('已登记', 'accent')],
    [F.mono('必备信息'), `${required.length} 条 × 2 字段：名称 + 说明`, F.mono('QSL_REQUIRED'), F.badge('静态数据', 'accent')],
    [F.mono('设计建议'), `${tips.length} 条：可读性 / 正面画面 / 填写回邮 / 印制`, F.mono('QSL_DESIGN_TIPS'), F.badge('静态数据', 'accent')],
    [F.mono('卡面示意'), `${zones.length} 区；01–04 编号；说明摘词只画示意`, '呈现派生 · 原文在各条说明里', F.badge('示意')],
    [F.mono('校样编号'), `01–${S9.qslcNo(total - 1)}；读 / 画 / 写 / 印 为摘词`, '呈现派生 · 不改变原文', F.badge('派生')],
    [F.mono('页尾自测'), '3 题 · 操作 / A 类题库 · 即时判分', 'topic_quiz::TOPIC_TOPS', F.badge('外壳', 'green')],
    [F.mono('相关主题'), `${S9.QSL_RELATED.length} 条：电子 QSL / 通联日志 / DX 奖状`, 'related::RELATED', F.badge('外壳', 'green')],
    [F.mono('空态策略'), contract.empty, '静态常量无数据源；不画骨架 / 空态', F.badge('不适用')],
    [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；只挂知识库词典拉取', 'qsl_card.rs · use_knowledge_i18n()', F.badge('只读')],
  ];
  const contractPanel = `${F.panel('', '', `
    <div class="s9-qslc-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
    ${F.note('4 条必备与 4 条建议恒非空（qsl_card_data_populated 断言）；本页没有可诚实呈现的加载 / 空 / 错误态，方案不画骨架屏。')}
  `, { className: 's9-qslc-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-qslc-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 校样目录 → 卡面 / 必备 → 设计四关 → 页尾 / 契约'],
        ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.note · F.table · F.iconSvg'],
        ['差异清单', '本页 = 4 必备 + 4 建议 + 卡面四区；无搜索 / 筛选 / 详情 / 操作 / 存储 / 请求；页尾只有外壳块。'],
        ['覆盖路由', '/qsl-card · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-qslc-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-qslc-page">
    ${head}
    ${index}
    ${map}
    ${passesPanel}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
