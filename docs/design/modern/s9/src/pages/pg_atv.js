/* S9 CONSOLE · s9/src/pages/pg_atv.js · 业余电视（/atv）页面级板
   功能基线：crates/app/src/pages/atv.rs
   + crates/core/src/atv.rs::{ATV_CONCEPTS, ATV_TIPS}
   + 路由外壳追加的「自测 3 题」（/atv → 调制）与「相关主题」。
   版面：页头（监视器 + 三形态索引）→ 三种形态（ATV / SSTV / DATV）
        → 带宽 · 码率 + 频率梯 → 开台清单 4 条 → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   5 条概念与 4 条要点是 crates/core 的逐字快照：3 条形态进「三种形态」卡，
   2 条维度（带宽 / 频段）进两张尺形面板，4 条要点进开台清单。
   形态标签、占宽条、压缩三步与频率梯只是呈现派生：原文整句仍在卡里与面板底部。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-atv-page-redesign.md。 */

/* crates/core/src/atv.rs::ATV_CONCEPTS（前 3 条，术语与说明逐字照录）。
   tag / kind 只为版式命名形态：运动 / 静止 / 数字，取自各自说明。 */
S9.ATV_FORMS = [
  {
    key: 'atv',
    term: 'ATV',
    tag: '运动',
    kind: 'motion',
    desc: 'Amateur Television，业余电视，快速扫描传送运动图像。',
  },
  {
    key: 'sstv',
    term: 'SSTV',
    tag: '静止',
    kind: 'still',
    desc: 'Slow-Scan Television，慢扫描静止图像（话音带宽内）。',
  },
  {
    key: 'datv',
    term: 'DATV',
    tag: '数字',
    kind: 'digital',
    desc: 'Digital Amateur Television，基于 DVB-S / DVB-T 的数字电视。',
  },
];

/* crates/core/src/atv.rs::ATV_CONCEPTS（后 2 条，整句照录）。 */
S9.ATV_DIMENSIONS = [
  ['带宽', 'ATV 占用数 MHz 宽带，DATV 用压缩编码大幅降低码率。'],
  ['频段', '常用 UHF（如 430 / 1200MHz）及以上微波频段。'],
];

/* crates/core/src/atv.rs::ATV_TIPS（4 条，顺序照录）。 */
S9.ATV_TIPS = [
  'ATV 带宽大，需确认操作证允许的频段与发射类别。',
  'DATV 常用软件（如 DATV Express）配合 SDR 或专用调制器。',
  '电视信号对失真与干扰敏感，注意功放线性与馈线质量。',
  '国际空间站不定期开展 SSTV 活动，是入门图像接收的好机会。',
];

/* 要点标签是呈现分组，不新增字段，也不是可点筛选。 */
S9.ATV_TIP_TAGS = ['合规', '设备', '信号', '接收'];

/* 频段梯的四站：UHF / 430 / 1200MHz / 微波及以上，全部取自「频段」说明。 */
S9.ATV_BAND_STOPS = [
  { label: 'UHF', note: '常用', kind: 'start' },
  { label: '430', unit: 'MHz', note: '示例', kind: 'mark' },
  { label: '1200', unit: 'MHz', note: '示例', kind: 'mark' },
  { label: '微波', note: '及以上', kind: 'open' },
];

/* 形态示意图：三张屏共用 160×90 画布，只用 currentColor，不写死色值。
   图只表达「运动 / 静止 / 数字」，不表示分辨率、帧率或调制参数。 */
S9.atvGlyph = (kind) => {
  if (kind === 'still') {
    return `<svg class="s9-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
      <path d="M10 18h140M10 30h140M10 42h140M10 54h140M10 66h140M10 78h140" stroke="currentColor" stroke-opacity=".1"></path>
      <path d="M12 46h136v32H12z" fill="currentColor" fill-opacity=".06"></path>
      <circle cx="56" cy="34" r="11" stroke="currentColor" stroke-opacity=".7"></circle>
      <path d="M12 58c18-9 34-9 52 0s38 9 84 0" stroke="currentColor" stroke-opacity=".4"></path>
      <path d="M12 46h136" stroke="currentColor" stroke-width="2"></path>
      <circle cx="15" cy="46" r="2.4" fill="currentColor"></circle>
      <path d="M10 8v6M10 8h6M150 82v-6M150 82h-6" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  if (kind === 'digital') {
    const cols = 9;
    const rows = 5;
    const x0 = 18;
    const y0 = 16;
    const w = 14;
    const h = 11;
    const on = new Set([0, 1, 2, 3, 4, 9, 10, 11, 12, 13, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 36, 37, 38, 39, 40, 5, 14, 23, 32, 41]);
    const blocks = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c;
        const active = on.has(i);
        blocks.push(`<rect x="${x0 + c * (w + 2)}" y="${y0 + r * (h + 2)}" width="${w}" height="${h}" rx="1" fill="currentColor" fill-opacity="${active ? (0.18 + (c / cols) * 0.5).toFixed(2) : 0}" stroke="currentColor" stroke-opacity="${active ? 0.55 : 0.16}"></rect>`);
      }
    }
    return `<svg class="s9-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
      ${blocks.join('')}
      <path d="M10 8v6M10 8h6M150 82v-6M150 82h-6" stroke="currentColor" stroke-opacity=".55"></path>
    </svg>`;
  }
  return `<svg class="s9-atv-glyph" viewBox="0 0 160 90" fill="none" aria-hidden="true">
    <path d="M10 18h140M10 30h140M10 42h140M10 54h140M10 66h140M10 78h140" stroke="currentColor" stroke-opacity=".1"></path>
    <rect x="22" y="30" width="32" height="32" rx="2" stroke="currentColor" stroke-opacity=".2"></rect>
    <rect x="46" y="27" width="32" height="32" rx="2" stroke="currentColor" stroke-opacity=".45"></rect>
    <rect x="70" y="24" width="32" height="32" rx="2" stroke="currentColor"></rect>
    <path d="M24 74h62" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
    <path d="M80 70l8 4-8 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
    <path d="M10 8v6M10 8h6M150 82v-6M150 82h-6" stroke="currentColor" stroke-opacity=".55"></path>
  </svg>`;
};

/* 页头监视器：静态测试卡，只做身份与总览，不表示在线状态或接收画面。 */
S9.atvTestCard = () => `<svg class="s9-atv-testcard" viewBox="0 0 240 150" fill="none" aria-hidden="true">
  <path d="M10 22h220M10 38h220M10 54h220M10 70h220M10 86h220M10 102h220" stroke="currentColor" stroke-opacity=".12"></path>
  <ellipse cx="120" cy="68" rx="54" ry="42" stroke="currentColor" stroke-opacity=".5"></ellipse>
  <path d="M120 26v42M66 68h108" stroke="currentColor" stroke-opacity=".24"></path>
  <path d="M12 116h216" stroke="currentColor" stroke-opacity=".5"></path>
  <g fill="currentColor">
    <rect x="18" y="122" width="48" height="9" opacity=".5"></rect>
    <rect x="70" y="122" width="28" height="9" opacity=".32"></rect>
    <rect x="102" y="122" width="36" height="9" opacity=".42"></rect>
    <rect x="142" y="122" width="22" height="9" opacity=".22"></rect>
    <rect x="168" y="122" width="48" height="9" opacity=".14"></rect>
  </g>
  <path d="M12 12v6M12 12h6M228 138v-6M228 138h-6" stroke="currentColor" stroke-opacity=".6"></path>
</svg>`;

S9.B.pg_atv = () => {
  const forms = S9.ATV_FORMS;
  const dimensions = S9.ATV_DIMENSIONS;
  const tips = S9.ATV_TIPS;
  const contract = S9.routeDataContract('/atv', 'modes');
  const count = `${forms.length} 形态 · ${dimensions.length} 维度 · ${tips.length} 条要点`;
  const bandwidth = dimensions[0][1];
  const band = dimensions[1][1];

  const indexItem = (f, i) => `<div class="s9-atv-index-item" data-kind="${f.kind}">
    <span class="s9-atv-index-no s9-mono">${pad(i + 1)}</span>
    <span class="s9-atv-index-name s9-mono">${escText(f.term)}</span>
    <span class="s9-atv-index-tag">${f.tag}</span>
  </div>`;

  const head = `<div class="s9-atv-head" ${S9.attrI(1)}>
    <div class="s9-atv-head-main">
      <span class="s9-atv-kicker s9-mono">MODES / ATV</span>
      <div class="s9-atv-title-row">
        <h2 class="s9-h s9-atv-title">业余电视</h2>
        <span class="s9-atv-title-en s9-mono">ATV / DATV</span>
        <span class="s9-atv-count s9-mono">${count}</span>
      </div>
      <p class="s9-atv-sub">ATV 业余电视 · DATV 数字业余电视</p>
      <p class="s9-atv-scope">只做 ATV / SSTV / DATV 三种电视形态的概念速查：术语、带宽与频段、4 条操作要点；不展开设备搭建、软件配置或通联流程。页尾「自测 3 题」与「相关主题」由路由外壳追加，不属于本页内容。</p>
      <div class="s9-atv-index" aria-hidden="true">${forms.map(indexItem).join('')}</div>
    </div>
    <div class="s9-atv-head-side">
      <div class="s9-atv-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-atv-monitor">
        <div class="s9-atv-monitor-head"><span>监视器 / MONITOR</span><span class="s9-mono">TEST CARD</span></div>
        <div class="s9-atv-screen">${S9.atvTestCard()}</div>
      </div>
    </div>
  </div>`;

  const formCard = (f, i) => `<article class="s9-atv-form" data-kind="${f.kind}">
    <div class="s9-atv-frame">${S9.atvGlyph(f.kind)}</div>
    <div class="s9-atv-form-body">
      <div class="s9-atv-form-top">
        <span class="s9-atv-form-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-atv-form-term s9-mono">${escText(f.term)}</h3>
        <span class="s9-atv-form-tag">${f.tag}</span>
      </div>
      <p class="s9-atv-form-desc">${escText(f.desc)}</p>
    </div>
  </article>`;

  const formsBlock = `${F.panel('', '', `
    <div class="s9-atv-forms-grid">${forms.map(formCard).join('')}</div>
    <div class="s9-atv-panel-foot">${F.note('三张卡的说明逐字照录 ATV_CONCEPTS 前 3 条；编号与「运动 / 静止 / 数字」是从说明取出的呈现标签，不新增字段；屏内示意只表达形态，不表示分辨率、帧率或调制参数。')}</div>
  `, { className: 's9-atv-forms', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('三种形态 / THREE FORMS', `${forms.length} 形态 · 术语与说明逐字照录`) })}`;

  const bwRows = `<div class="s9-atv-bw-list">
    <div class="s9-atv-bw-row" data-kind="width">
      <span class="s9-atv-bw-id s9-mono">ATV</span>
      <span class="s9-atv-bw-track" aria-hidden="true"><i class="s9-atv-bw-bar" data-size="wide"></i></span>
      <span class="s9-atv-bw-value">数 MHz 宽带</span>
    </div>
    <div class="s9-atv-bw-row" data-kind="width">
      <span class="s9-atv-bw-id s9-mono">SSTV</span>
      <span class="s9-atv-bw-track" aria-hidden="true"><i class="s9-atv-bw-bar" data-size="narrow"></i></span>
      <span class="s9-atv-bw-value">话音带宽内</span>
    </div>
    <div class="s9-atv-bw-row" data-kind="code">
      <span class="s9-atv-bw-id s9-mono">DATV</span>
      <span class="s9-atv-bw-track" aria-hidden="true">
        <i class="s9-atv-bw-step" data-step="1"></i>
        <i class="s9-atv-bw-step" data-step="2"></i>
        <i class="s9-atv-bw-step" data-step="3"></i>
      </span>
      <span class="s9-atv-bw-value">压缩编码 · 降码率</span>
    </div>
  </div>`;

  const bwPanel = `${F.panel('', '', `
    ${bwRows}
    <p class="s9-atv-dim-source"><span class="s9-atv-dim-label">原文 / SOURCE</span>${escText(bandwidth)}</p>
    <div class="s9-atv-panel-foot">${F.note('占宽条只表达「宽带 / 话音带宽」的定性差别，条长是版面比例，不是实测带宽；第三行的三步只表示压缩编码在降码率，不表示带宽读数。')}</div>
  `, { className: 's9-atv-dim s9-atv-bw', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('带宽 / 码率', '定性占宽 · 不给实测值') })}`;

  const bandStops = S9.ATV_BAND_STOPS.map((s) => `<div class="s9-atv-band-stop" data-kind="${s.kind}">
    <span class="s9-atv-band-label s9-mono">${s.label}</span>
    ${s.unit ? `<span class="s9-atv-band-unit s9-mono">${s.unit}</span>` : ''}
    <span class="s9-atv-band-note">${s.note}</span>
  </div>`).join('');

  const bandPanel = `${F.panel('', '', `
    <div class="s9-atv-band-ladder" aria-hidden="true">${bandStops}</div>
    <p class="s9-atv-dim-source"><span class="s9-atv-dim-label">原文 / SOURCE</span>${escText(band)}</p>
    <div class="s9-atv-panel-foot">${F.note('频率梯只把说明里的 UHF / 430 / 1200MHz / 微波及以上按顺序排开；430 / 1200 是原文给出的示例频点，不是全站频率表。')}</div>
  `, { className: 's9-atv-dim s9-atv-band', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('频段 / BAND', 'UHF → 微波') })}`;

  const dims = `<div class="s9-atv-dims">${bwPanel}${bandPanel}</div>`;

  const checkRow = (text, i) => `<div class="s9-atv-check">
    <span class="s9-atv-check-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-atv-check-tag">${S9.ATV_TIP_TAGS[i]}</span>
    <p class="s9-atv-check-text">${escText(text)}</p>
  </div>`;

  const checklist = `${F.panel('', '', `
    <div class="s9-atv-checklist">${tips.map(checkRow).join('')}</div>
    <div class="s9-atv-panel-foot">${F.note('标签是呈现分组（合规 / 设备 / 信号 / 接收），不是可点筛选，也不新增数据；清单不是待办，不保存勾选状态。')}</div>
  `, { className: 's9-atv-checklist-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('开台清单 / PRE-FLIGHT', `${tips.length} 条 · 原文顺序`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-atv-after-body">
      <div class="s9-atv-after-cell">
        <span class="s9-atv-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /atv → 调制 从 A 类题库抽 3 题；单选 / 多选，作答即判分，计数行给已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-atv-after-cell">
        <span class="s9-atv-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">SSTV 慢扫描电视 / 数字模式 / 数字语音组网；跳转后离开本页。</p>
      </div>
    </div>
    <div class="s9-atv-panel-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-atv-after', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-atv-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-atv-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-atv-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-atv-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右监视器；三形态 3 列；带宽 / 码率与频率梯并排（1.4 : 1）；清单 3 列行；页尾 2 列。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '监视器收起（页头只留标签）；三形态改横排卡（图左文右）；两张尺面板纵排；清单仍三列行。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '三形态纵排（图在上）；占宽条与频率梯整宽；频率梯转纵向；清单改「序号 + 标签 / 正文」两行。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-atv-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-atv-layouts-panel', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-atv-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('形态表'), `${forms.length} 条：ATV / SSTV / DATV 的术语 + 说明`, 'ham_web_core::atv::ATV_CONCEPTS[0..3]', F.badge('静态数据', 'accent')],
          [F.mono('维度'), `${dimensions.length} 条：带宽 / 频段`, 'ham_web_core::atv::ATV_CONCEPTS[3..5]', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${tips.length} 条：合规 / 设备 / 信号 / 接收`, 'ham_web_core::atv::ATV_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('形态标签'), '运动 / 静止 / 数字', '设计板派生 · 取自各自说明', F.badge('派生')],
          [F.mono('占宽 / 码率'), '宽带 / 话音带宽的定性条 + 压缩编码三步', '设计板派生 · 不写实测值', F.badge('派生')],
          [F.mono('频率梯'), 'UHF · 430 · 1200MHz · 微波及以上', '取自「频段」说明', F.badge('派生')],
          [F.mono('页尾自测'), '/atv → 调制，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可空')],
          [F.mono('相关主题'), 'SSTV 慢扫描电视 / 数字模式 / 数字语音组网', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'atv.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（atv_data_populated 断言）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
  `, { className: 's9-atv-contract', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-atv-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（监视器 + 三形态索引）→ 三种形态 → 带宽 / 码率 + 频率梯 → 开台清单 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · 页内 SVG 示意'],
          ['差异清单', `本页 = ${forms.length} 形态 × 1 条说明 + ${dimensions.length} 条维度 + ${tips.length} 条要点；无搜索 / 筛选 / 详情 / 判分 / 存储。`],
          ['相邻页面', '/sstv 慢扫描电视；/modes 数字模式；/dv-network 数字语音组网；/frequencies 常用频率。本页只做三种电视形态速查。'],
          ['覆盖路由', '/atv · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-atv-family', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-MD', 'modes 族 · 模式知识') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-atv-page">
    ${head}
    ${formsBlock}
    ${dims}
    ${checklist}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
