/* S9 CONSOLE · s9/src/pages/pg_special_prop.js · 特殊传播方式（/special-prop）页面级板
   功能基线：crates/app/src/pages/special_prop.rs
   + crates/core/src/special_prop.rs::SPECIAL_MODES（6 条：方式 / 原理 / 特点）
   + 路由外壳追加的「自测 3 题」（/special-prop → 传播）与「相关主题」4 条。
   版面：页头（身份 + 三层分层仪）→ 01 三层六卡（每卡一条路径剖面）
        → 页尾位置 → 版式状态 / 数据契约 / 族级参考。

   六条方式、原理与特点都是 crates/core 的逐字快照；A/B/C 分层、A1–C2 编码、
   峰值标签、路径剖面与读法键只服务扫读，原文整句仍在每一条里。
   源顺序为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发；
   本板按路径所在层重排为 A 地外、B 电离层、C 对流层，内容未改写。
   页面本身没有输入、判分、筛选、详情、存储或请求；页尾两个外壳块只标位置。
   真实口径与差异见 docs/design/modern/s9-special-propagation-page-redesign.md。 */

/* crates/core/src/special_prop.rs::SPECIAL_MODES（6 条，名称 / 原理 / 特点逐字照录）。
   group / code / en / klass / keys / trace 是版式派生：分层按原文机制归类，
   编码只标展示顺序，读法键只摘原文里的词与数字。 */
S9.SP_MODES = [
  {
    key: 'eme',
    group: 'A',
    code: 'A1',
    name: 'EME 月面反射',
    en: 'EARTH–MOON–EARTH',
    klass: '月球反射',
    principle: '利用月球反射电波，实现地球任意两地通联',
    feature: '路径损耗极大（约 250dB+），需高增益天线阵列与大功率。',
    keys: ['250dB+', '高增益天线阵列', '大功率'],
    trace: 'eme',
  },
  {
    key: 'sat',
    group: 'A',
    code: 'A2',
    name: '卫星转发',
    en: 'SATELLITE RELAY',
    klass: '卫星中继',
    principle: '经业余卫星中继转发',
    feature: '见「业余卫星」专题。',
    keys: ['业余卫星'],
    trace: 'sat',
    pointer: true,
  },
  {
    key: 'ms',
    group: 'B',
    code: 'B1',
    name: '流星余迹散射 MS',
    en: 'METEOR SCATTER',
    klass: '电离余迹',
    principle: '利用流星电离余迹反射 VHF 电波',
    feature: '短暂增强，常配合高速数字模式（如 MSK144）完成交换。',
    keys: ['VHF', '短暂增强', 'MSK144'],
    trace: 'ms',
  },
  {
    key: 'aurora',
    group: 'B',
    code: 'B2',
    name: '极光传播',
    en: 'AURORAL PROPAGATION',
    klass: '高纬极光区',
    principle: '高纬极光区电离增强反射电波',
    feature: '信号有独特的「嘶嘶」声，用于 VHF/UHF。',
    keys: ['「嘶嘶」声', 'VHF/UHF'],
    trace: 'aurora',
  },
  {
    key: 'tropo',
    group: 'C',
    code: 'C1',
    name: '对流层散射',
    en: 'TROPOSPHERIC SCATTER',
    klass: '对流层不均匀体',
    principle: '对流层不均匀体散射电波',
    feature: '可实现数百公里 VHF/UHF 稳定通信。',
    keys: ['VHF/UHF', '数百公里', '稳定'],
    trace: 'tropo',
  },
  {
    key: 'duct',
    group: 'C',
    code: 'C2',
    name: '波导传播',
    en: 'DUCTING',
    klass: '大气波导',
    principle: '逆温层形成大气波导，超视距传播',
    feature: 'UHF 可远达上千公里，多出现在海上与沿海。',
    keys: ['UHF', '上千公里', '海上与沿海'],
    trace: 'duct',
  },
];

/* 三层路径：层名直接取原文机制所在的大气层；desc 只摘原文里的词。
   源顺序不按层排，本板为了「同一视线上比较峰值」重排，原文顺序写在面板脚注。 */
S9.SP_GROUPS = [
  {
    key: 'A',
    name: '地外',
    en: 'CIS-LUNAR',
    peak: '地外',
    desc: '月球反射 · 卫星中继',
    tone: 'gold',
    modes: ['eme', 'sat'],
  },
  {
    key: 'B',
    name: '电离层',
    en: 'IONOSPHERE',
    peak: '电离层',
    desc: '流星余迹 · 极光区电离',
    tone: 'blue',
    modes: ['ms', 'aurora'],
  },
  {
    key: 'C',
    name: '对流层',
    en: 'TROPOSPHERE',
    peak: '对流层',
    desc: '对流层不均匀体 · 逆温层波导',
    tone: 'green',
    modes: ['tropo', 'duct'],
  },
];

S9.SP_MODE_BY = Object.fromEntries(S9.SP_MODES.map(m => [m.key, m]));

/* core::related::RELATED['/special-prop']（4 条，顺序照录）。 */
S9.SP_RELATED = ['传播与电离层', 'EME 月面反射', 'WSPR', '极光通信'];

S9.SP_COUNT = {
  modes: S9.SP_MODES.length,
  groups: S9.SP_GROUPS.length,
  strings: S9.SP_MODES.length * 3,
  search: S9.SP_MODES.length,
  related: S9.SP_RELATED.length,
  quiz: 3,
};

/* 路径剖面：一张 420×120 的共享层线图，三条虚线自上而下是地外 / 电离层 / 对流层，
   实线为地面。六条路径只表达形态，不表示频率、距离、仰角或链路预算。
   所有图形用 currentColor，颜色由卡片的 --sp-ink 提供。 */
S9.spTrace = (kind) => {
  const guides = `<path class="s9-sp-guide" d="M0 24h420"></path>
    <path class="s9-sp-guide" d="M0 52h420"></path>
    <path class="s9-sp-guide" d="M0 80h420"></path>
    <path class="s9-sp-ground" d="M0 108h420"></path>
    <path class="s9-sp-station" d="M26 108v-7 M394 108v-7"></path>`;
  let path = '';
  if (kind === 'eme') {
    path = `<path class="s9-sp-line" d="M26 108C90 102 154 34 210 26 266 34 330 102 394 108"></path>
      <path class="s9-sp-body" d="M211 15a7 7 0 1 0 5 11.8 5.4 5.4 0 1 1-5-11.8Z"></path>
      <circle class="s9-sp-dot" cx="210" cy="26" r="1.5"></circle>`;
  } else if (kind === 'sat') {
    path = `<path class="s9-sp-line s9-sp-line--dash" d="M26 108 191 37"></path>
      <path class="s9-sp-line s9-sp-line--dash" d="M229 37 394 108"></path>
      <rect class="s9-sp-body" x="202" y="28" width="16" height="16" rx="2"></rect>
      <path class="s9-sp-body" d="M202 36h-13 M218 36h13 M210 28V18 M210 44v5"></path>
      <circle class="s9-sp-dot" cx="210" cy="36" r="1.6"></circle>`;
  } else if (kind === 'ms') {
    path = `<path class="s9-sp-line s9-sp-line--dash" d="M26 108C92 100 152 66 210 54"></path>
      <path class="s9-sp-line s9-sp-line--dash" d="M210 54C268 66 328 100 394 108"></path>
      <path class="s9-sp-streak" d="M178 44l36 13"></path>
      <circle class="s9-sp-dot" cx="210" cy="54" r="2.2"></circle>
      <circle class="s9-sp-dot" cx="190" cy="47" r="1.2"></circle>
      <circle class="s9-sp-dot" cx="226" cy="60" r="1.1"></circle>
      <circle class="s9-sp-dot" cx="238" cy="53" r=".9"></circle>`;
  } else if (kind === 'aurora') {
    path = `<path class="s9-sp-line" d="M26 108C96 100 184 66 300 50 336 58 364 82 394 108"></path>
      <path class="s9-sp-aurora" d="M280 36c7 13 3 24 9 36 M300 30c8 15 3 29 10 42 M320 38c7 13 3 24 9 36 M340 46c6 11 2 20 8 30"></path>
      <circle class="s9-sp-dot" cx="300" cy="50" r="1.8"></circle>`;
  } else if (kind === 'tropo') {
    path = `<path class="s9-sp-line s9-sp-line--dash" d="M26 108C92 94 152 80 210 80 268 80 328 94 394 108"></path>
      <circle class="s9-sp-dot" cx="142" cy="78" r="1.2"></circle>
      <circle class="s9-sp-dot" cx="160" cy="88" r="1.4"></circle>
      <circle class="s9-sp-dot" cx="180" cy="74" r="1"></circle>
      <circle class="s9-sp-dot" cx="198" cy="90" r="1.3"></circle>
      <circle class="s9-sp-dot" cx="218" cy="78" r="1.5"></circle>
      <circle class="s9-sp-dot" cx="238" cy="88" r="1.1"></circle>
      <circle class="s9-sp-dot" cx="258" cy="76" r="1.3"></circle>
      <circle class="s9-sp-dot" cx="278" cy="88" r="1"></circle>
      <circle class="s9-sp-dot" cx="292" cy="80" r="1.2"></circle>`;
  } else {
    path = `<path class="s9-sp-line" d="M26 108C60 102 76 84 110 86S168 92 206 82S272 90 310 80S366 88 394 108"></path>
      <path class="s9-sp-bound" d="M70 74h310 M70 96h310"></path>
      <circle class="s9-sp-dot" cx="206" cy="82" r="1.6"></circle>`;
  }
  return `<svg class="s9-sp-trace-svg" viewBox="0 0 420 120" preserveAspectRatio="none" aria-hidden="true">${guides}${path}</svg>`;
};

S9.spModeCard = (m) => {
  const g = S9.SP_GROUPS.find(x => x.key === m.group);
  return `<article class="s9-sp-card" data-mode="${m.key}" data-tone="${g.tone}">
    <div class="s9-sp-card-top">
      <span class="s9-sp-card-code s9-mono">${escText(m.code)}</span>
      <span class="s9-sp-card-class">${escText(m.klass)}</span>
      <span class="s9-sp-card-peak s9-mono">峰值 · ${escText(g.peak)}</span>
    </div>
    <div class="s9-sp-trace" aria-hidden="true">${S9.spTrace(m.trace)}</div>
    <div class="s9-sp-card-body">
      <div class="s9-sp-card-title-row">
        <h4>${escText(m.name)}</h4>
        <span class="s9-sp-card-en s9-mono">${escText(m.en)}</span>
      </div>
      <p class="s9-sp-principle"><span class="s9-sp-k s9-mono">原理</span><span>${escText(m.principle)}</span></p>
      <div class="s9-sp-feature"${m.pointer ? ' data-pointer="1"' : ''}>
        <span class="s9-sp-k s9-mono">特点</span>
        <p>${escText(m.feature)}</p>
        <div class="s9-sp-keys">${m.keys.map(k => `<span class="s9-sp-key">${escText(k)}</span>`).join('')}</div>
      </div>
    </div>
  </article>`;
};

S9.spGroup = (g) => `<div class="s9-sp-group" data-group="${g.key}" data-tone="${g.tone}">
  <div class="s9-sp-group-head">
    <span class="s9-sp-group-code s9-mono">${escText(g.key)}</span>
    <h3 class="s9-sp-group-name">${escText(g.name)}</h3>
    <span class="s9-sp-group-en s9-mono">${escText(g.en)}</span>
    <span class="s9-sp-group-count s9-mono">${g.modes.length} 条</span>
    <span class="s9-sp-group-desc">${escText(g.desc)}</span>
  </div>
  <div class="s9-sp-grid">${g.modes.map(k => S9.spModeCard(S9.SP_MODE_BY[k])).join('')}</div>
</div>`;

S9.B.pg_special_prop = () => {
  const P = S9.SP_COUNT;
  const contract = S9.routeDataContract('/special-prop', 'propagation');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-sp-head" ${S9.attrI(1)}>
    <div class="s9-sp-head-main">
      <span class="s9-sp-kicker s9-mono">PROPAGATION / SPECIAL PATHS</span>
      <div class="s9-sp-title-row">
        <h2 class="s9-h s9-sp-title">特殊传播方式</h2>
        <span class="s9-sp-title-en s9-mono">SPECIAL PROPAGATION</span>
        <span class="s9-sp-count s9-mono">${P.modes} 方式 · ${P.groups} 层 · ${P.strings} 段原文</span>
      </div>
      <p class="s9-sp-sub">EME · 流星余迹 · 极光 · 对流层散射</p>
      <p class="s9-sp-scope">只做静态速查：六种非常规路径的名字、原理与判读特点。传播预测 / 极光 / EME 分别属于 /muf、/aurora、/eme；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
    </div>
    <div class="s9-sp-head-side">
      <div class="s9-sp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-sp-sect">
        <div class="s9-sp-sect-head"><span>路径分层 / SECTION</span><span class="s9-mono">${P.groups} 层</span></div>
        <ol class="s9-sp-sect-list" aria-label="六种特殊传播方式按路径分层">
          ${S9.SP_GROUPS.map(g => `<li class="s9-sp-sect-row" data-tone="${g.tone}">
            <span class="s9-sp-sect-code s9-mono">${escText(g.key)}</span>
            <span class="s9-sp-sect-name">${escText(g.name)}</span>
            <span class="s9-sp-sect-meta s9-mono">${g.modes.length} · ${g.modes.map(k => S9.SP_MODE_BY[k].code).join(' ')}</span>
          </li>`).join('')}
        </ol>
        <p class="s9-sp-sect-note">自上而下 A → C；层序只表示意，不是高度读数。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 三层六卡 ---------- */
  const paths = `${F.panel('', '', `
    <div class="s9-sp-groups">${S9.SP_GROUPS.map(S9.spGroup).join('')}</div>
    <div class="s9-sp-paths-foot">${F.note('按路径所在层重排：A 地外（EME / 卫星转发）、B 电离层（流星余迹 / 极光）、C 对流层（对流层散射 / 波导）。原文顺序为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发，内容逐字照录。分层、编码、峰值标签与剖面是呈现派生，不是高度、频率或链路预算读数。')}</div>
  `, { className: 's9-sp-paths', attrs: `aria-label="01 六条路径" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 六条路径 / SIX PATHS', `${P.modes} 方式 · ${P.groups} 层 · 原文照录`) })}`;

  /* ---------- 页尾位置 ---------- */
  const after = `${F.panel('', '', `
    <div class="s9-sp-after-body">
      <div class="s9-sp-after-cell">
        <div class="s9-sp-after-head">
          <span class="s9-sp-after-no s9-mono">01</span>
          <span class="s9-sp-after-flag s9-mono">题库驱动 · 可空</span>
        </div>
        <div class="s9-sp-after-figure"><span class="s9-sp-after-num">${P.quiz}</span><span class="s9-sp-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /special-prop → 传播 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道时按实际条数显示；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-sp-after-cell">
        <div class="s9-sp-after-head">
          <span class="s9-sp-after-no s9-mono">02</span>
          <span class="s9-sp-after-flag s9-mono">静态登记</span>
        </div>
        <h3>相关主题</h3>
        <div class="s9-sp-topics">${S9.SP_RELATED.map(t => F.tag(t)).join('')}</div>
        <p class="s9-note">四条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
    </div>
    <div class="s9-sp-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。')}</div>
  `, { className: 's9-sp-after', attrs: `aria-label="页尾位置" ${S9.attrI(3)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-sp-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sp-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-sp-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '页头左文右分层仪；每层两卡并排；卡内剖面保持 420×112 的共享层线；页尾两格。', 'desktop')}
      ${layoutCard('平板', 'blue', '901–1023px', '页头纵排；每层两卡改单列两行；剖面仍是同一张 420×120 坐标系，按卡片宽度重绘展开；页尾两格。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 900px', '页头纵排；每层单列两卡；剖面高度收至 96px；页尾两格纵排。', 'mobile')}
      ${layoutCard('页尾', 'blue', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-sp-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与页尾外壳块的可见性。')}</div>
  `, { className: 's9-sp-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sp-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('特殊传播方式'), `${P.modes} 条：名称 / 原理 / 特点`, 'ham_web_core::special_prop::SPECIAL_MODES', F.badge('静态数据', 'accent')],
          [F.mono('路径分层'), `${P.groups} 层 × 2 条：地外 / 电离层 / 对流层`, '设计板派生 · 按原文机制归类', F.badge('派生')],
          [F.mono('路径剖面'), '月面反射 / 卫星中继 / 流星余迹 / 极光 / 对流层散射 / 波导', '设计板绘制 · 非链路预算', F.badge('示意样本')],
          [F.mono('读法键'), '250dB+ / 业余卫星 / MSK144 / 数百公里 / 上千公里', '设计板派生 · 原文词与数字', F.badge('派生')],
          [F.mono('页尾自测'), '/special-prop → 传播，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
          [F.mono('相关主题'), `${P.related} 条：传播与电离层 / EME 月面反射 / WSPR / 极光通信`, 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条：每条方式一条（标题 + 原理 · 特点）`, 'core::search::triples', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.strings} 段原文经 kt_tracked 挂知识库词典（en / es）`, 'special_prop.rs · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥5 条）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('分层、编码、峰值标签、路径剖面与读法键都是版式层：core 只有 6 条原文（18 段字符串）；派生层不改写任何读数。')}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-sp-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sp-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 三层六卡 → 页尾位置 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${P.modes} 种方式 + ${P.groups} 层 + ${P.strings} 段原文；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/propagation 传播与电离层；/eme 月面反射；/aurora 极光通信；/meteor-scatter 流星散射；/muf 传播预测；/wspr WSPR。本页只做静态速查。'],
          ['覆盖路由', '/special-prop · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sp-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sp-page">
    ${head}
    ${paths}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
