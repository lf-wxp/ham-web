/* S9 CONSOLE · s9/src/pages/pg_prefixes.js · 呼号前缀（/prefixes）页面级板
   功能基线：crates/app/src/pages/prefixes/prefixes_page.rs + call_area_quiz.rs；
   6 大洲 83 条呼号前缀、10 个中国分区号 4 选 1、正确 / 错误计数、下一题；
   页尾「自测 3 题」「相关主题」由路由外壳追加，本板只标位置，行为不变。
   版面：页头 → 6 项大洲索引（吸顶）→ 连续前缀登记册 → 分区测验
        → 页尾位置 → 状态矩阵 / 数据契约 / 族级参考。

   数据是 crates/core 的内容快照（编译期常量）：PREFIX_GROUPS 逐条照录，CALL_AREAS 取 10 条；
   计数由数组长度派生。设计板不读题库、不写 URL / 存储、不发请求。
   索引只做锚点跳转，不是筛选；测验选项的判分 / 计数 / 下一题是板内演示，产品行为见
   docs/design/modern/s9-prefixes-page-redesign.md。 */

/* [大洲, [[前缀, 实体], …]] · crates/core/src/prefixes.rs */
S9.PFX_GROUPS = [
  ['亚洲', [
    ['B', '中国（BA–BH 个人、BR 中继、BJ 信标/空间）'],
    ['BV', '台湾地区'],
    ['VR2', '香港地区'],
    ['XX9', '澳门地区'],
    ['JA–JS', '日本'],
    ['HL', '韩国'],
    ['VU', '印度'],
    ['HS', '泰国'],
    ['9M', '马来西亚'],
    ['9V', '新加坡'],
    ['YB', '印度尼西亚'],
    ['DU', '菲律宾'],
  ]],
  ['欧洲', [
    ['G / M', '英国'],
    ['F', '法国'],
    ['DA–DR / DL', '德国'],
    ['I', '意大利'],
    ['EA', '西班牙'],
    ['CT', '葡萄牙'],
    ['ON', '比利时'],
    ['PA', '荷兰'],
    ['LX', '卢森堡'],
    ['HB', '瑞士'],
    ['OE', '奥地利'],
    ['OH', '芬兰'],
    ['SM', '瑞典'],
    ['LA', '挪威'],
    ['OZ', '丹麦'],
    ['SP', '波兰'],
    ['OK', '捷克'],
    ['OM', '斯洛伐克'],
    ['HA', '匈牙利'],
    ['YO', '罗马尼亚'],
    ['LZ', '保加利亚'],
    ['9A', '克罗地亚'],
    ['S5', '斯洛文尼亚'],
    ['E7', '波黑'],
    ['Z3', '北马其顿'],
    ['4O', '黑山'],
    ['RA–RZ / UA–UZ', '俄罗斯'],
    ['UR–UZ', '乌克兰'],
    ['EW', '白俄罗斯'],
    ['LY', '立陶宛'],
    ['YL', '拉脱维亚'],
    ['ES', '爱沙尼亚'],
    ['YT', '塞尔维亚'],
    ['ER', '摩尔多瓦'],
  ]],
  ['美洲', [
    ['K / N / W', '美国'],
    ['VE', '加拿大'],
    ['XE', '墨西哥'],
    ['TG', '危地马拉'],
    ['HR', '洪都拉斯'],
    ['YS', '萨尔瓦多'],
    ['TI', '哥斯达黎加'],
    ['HP', '巴拿马'],
    ['HI', '多米尼加'],
    ['CO', '古巴'],
    ['LU', '阿根廷'],
    ['PY', '巴西'],
    ['CX', '乌拉圭'],
    ['CE', '智利'],
    ['HC', '厄瓜多尔'],
    ['HK', '哥伦比亚'],
    ['YV', '委内瑞拉'],
    ['OA', '秘鲁'],
    ['CP', '玻利维亚'],
  ]],
  ['非洲', [
    ['ZS', '南非'],
    ['3V', '突尼斯'],
    ['7X', '阿尔及利亚'],
    ['CN', '摩洛哥'],
    ['SU', '埃及'],
    ['C9', '莫桑比克'],
    ['ET', '埃塞俄比亚'],
    ['9G', '加纳'],
    ['5H', '坦桑尼亚'],
  ]],
  ['大洋洲', [
    ['VK', '澳大利亚'],
    ['ZL', '新西兰'],
    ['3D2', '斐济'],
    ['KH6', '夏威夷（美国）'],
  ]],
  ['中东', [
    ['4X / 4Z', '以色列'],
    ['EK', '亚美尼亚'],
    ['4L', '格鲁吉亚'],
    ['HZ', '沙特阿拉伯'],
    ['A6', '阿联酋'],
  ]],
];

/* [分区号, 地区] · crates/core/src/reference.rs · CALL_AREAS（1–9、0） */
S9.PFX_AREAS = [
  ['1', '北京'],
  ['2', '黑龙江 · 吉林 · 辽宁'],
  ['3', '天津 · 河北 · 内蒙古 · 山西'],
  ['4', '上海 · 山东 · 江苏'],
  ['5', '浙江 · 江西 · 福建'],
  ['6', '安徽 · 河南 · 湖北'],
  ['7', '湖南 · 广东 · 广西 · 海南'],
  ['8', '四川 · 重庆 · 贵州 · 云南'],
  ['9', '陕西 · 甘肃 · 宁夏 · 青海'],
  ['0', '新疆 · 西藏'],
];

S9.B.pg_prefixes = () => {
  const pad = (n) => String(n).padStart(2, '0');
  const groups = S9.PFX_GROUPS.map(([region, prefixes]) => ({ region, prefixes }));
  const total = groups.reduce((sum, g) => sum + g.prefixes.length, 0);
  const areas = S9.PFX_AREAS;
  const contract = S9.routeDataContract('/prefixes', 'reference');
  const callsignBoard = routeBoardId('/callsign');
  const letters = ['A', 'B', 'C', 'D'];

  // 板内固定样本：5 区 → 浙江 · 江西 · 福建；选项顺序与产品一致（正确项 B）。
  const sample = {
    zone: '5',
    answer: 1,
    region: '浙江 · 江西 · 福建',
    options: [
      '湖南 · 广东 · 广西 · 海南',
      '浙江 · 江西 · 福建',
      '天津 · 河北 · 内蒙古 · 山西',
      '黑龙江 · 吉林 · 辽宁',
    ],
  };

  const indexRow = (group, i) => {
    const id = `pfx-region-${pad(i + 1)}`;
    return `<a class="s9-pfx-index-row" href="#${id}" data-act="pfx-jump" data-target="${id}" aria-label="跳到${escText(group.region)}，${group.prefixes.length} 条前缀">
      <span class="s9-pfx-index-num s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <span class="s9-pfx-index-name">${escText(group.region)}</span>
      <span class="s9-pfx-index-count s9-mono" aria-hidden="true">${group.prefixes.length}</span>
    </a>`;
  };

  const index = `${F.panel('', '', `
    <span class="s9-pfx-index-label s9-mono">大洲 / REGIONS</span>
    <nav class="s9-pfx-index-list" aria-label="大洲索引">${groups.map(indexRow).join('')}</nav>
    <a class="s9-pfx-index-jump" href="#pfx-drill" data-act="pfx-jump" data-target="pfx-drill">分区测验 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
  `, { className: 's9-pfx-index', rawBody: true, attrs: `${S9.attrI(2)}` })}`;

  const region = (group, i) => {
    const id = `pfx-region-${pad(i + 1)}`;
    const rows = group.prefixes.map(([prefix, entity]) => `<div class="s9-pfx-row">
      <dt class="s9-pfx-prefix s9-mono">${escText(prefix)}</dt>
      <dd class="s9-pfx-entity">${escText(entity)}</dd>
    </div>`).join('');
    return `<section class="s9-pfx-region" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
      <div class="s9-pfx-region-head">
        <span class="s9-pfx-region-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="s9-pfx-region-title" id="${id}-title">${escText(group.region)}</h3>
        <span class="s9-pfx-region-count s9-mono">${group.prefixes.length} 条</span>
      </div>
      <dl class="s9-pfx-rows" aria-labelledby="${id}-title">${rows}</dl>
    </section>`;
  };

  const register = `${F.panel('', '', `
    <div class="s9-pfx-register-body">
      ${groups.map(region).join('')}
      <div class="s9-pfx-end" aria-hidden="true"><span>登记册完 · ${groups.length} 大洲 · ${total} 条</span></div>
    </div>
  `, { className: 's9-pfx-register', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('前缀登记册 / PREFIX REGISTER', `${groups.length} 大洲 · ${total} 条 · ITU 分配`) })}`;

  const option = (text, i) => F.btn(
    `<span class="s9-pfx-option-letter s9-mono" aria-hidden="true">${letters[i]}</span><span class="s9-pfx-option-text">${escText(text)}</span><span class="s9-pfx-option-flag" data-flag hidden></span>`,
    { block: true, noArrow: true, act: 'pfx-option', data: { i }, className: 's9-pfx-option', extra: 'data-state=""' },
  );

  const drill = `${F.panel('', '', `
      <div class="s9-pfx-zone" tabindex="-1" aria-label="分区号 ${Number(sample.zone)}">
        <span class="s9-pfx-zone-label s9-mono">分区号 / ZONE</span>
        <div class="s9-pfx-zone-readout">
          <span class="s9-pfx-zone-no s9-mono">${pad(sample.zone)}</span><span class="s9-pfx-zone-unit s9-mono">区</span>
        </div>
        <p class="s9-pfx-prompt" id="pfx-prompt">这个分区号对应的地区是？</p>
        <div class="s9-pfx-score">
          <span class="s9-pfx-score-item" data-tone="right" data-zero="1"><i></i>正确 <b class="s9-mono" data-pfx-right>0</b></span>
          <span class="s9-pfx-score-item" data-tone="wrong" data-zero="1"><i></i>错误 <b class="s9-mono" data-pfx-wrong>0</b></span>
        </div>
      </div>
      <div class="s9-pfx-drill-main">
        <div class="s9-pfx-options" role="group" aria-labelledby="pfx-prompt">
          ${sample.options.map(option).join('')}
        </div>
        <div class="s9-pfx-feedback" data-pfx-feedback data-tone="idle" role="status" aria-live="polite">
          <span class="s9-pfx-verdict">
            <span class="s9-pfx-verdict-icon" data-icon="right" aria-hidden="true">${F.iconSvg('check', { className: 's9-ico-inline' })}</span>
            <span class="s9-pfx-verdict-icon" data-icon="wrong" aria-hidden="true">${F.iconSvg('close', { className: 's9-ico-inline' })}</span>
            <b data-pfx-verdict>—</b>
          </span>
          <span class="s9-pfx-answer" data-pfx-answer-text></span>
          <span class="s9-pfx-next-wrap">${F.btn(`下一题 ${F.iconSvg('arrow', { className: 's9-ico-inline' })}`, { variant: 'ghost', act: 'pfx-next', noArrow: true })}</span>
        </div>
        <p class="s9-pfx-footnote">4 选 1 · 未答可跳过 · 本轮只在内存，刷新清零。</p>
      </div>
  `, {
    className: 's9-pfx-drill',
    attrs: `id="pfx-drill" tabindex="-1" ${S9.attrI(4)}`,
    bodyClassName: 's9-pfx-drill-body',
    bodyAttrs: `data-pfx-drill data-pfx-answered="0" data-pfx-correct="${sample.answer}" data-pfx-zone="${sample.zone}" data-pfx-region="${escText(sample.region)}"`,
    head: F.panelHead('分区测验 / ZONE DRILL', `${areas.length} 个分区号 · 随机抽题`),
  })}`;

  const after = `${F.panel('', '', `
    <div class="s9-pfx-after-body">
      <div class="s9-pfx-after-cell">
        <span class="s9-pfx-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /prefixes → 法规 抽 3 题；即时判分 / 换一组。本板不改。</p>
      </div>
      <div class="s9-pfx-after-cell">
        <span class="s9-pfx-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">考试速查 / 术语表 / DXCC 稀有度 / 呼号知识；本板不改。</p>
      </div>
    </div>
    <div class="s9-pfx-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；本板只标位置。')}</div>
  `, { className: 's9-pfx-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const stateOption = (text, i, state, flag = '') => `<span class="s9-pfx-option" data-state="${state}" data-demo="1">
    <span class="s9-pfx-option-letter s9-mono" aria-hidden="true">${letters[i]}</span>
    <span class="s9-pfx-option-text">${escText(text)}</span>
    ${flag ? `<span class="s9-pfx-option-flag">${escText(flag)}</span>` : ''}
  </span>`;

  const stateCard = (tone, label, title, note, opts, verdict, cta) => `<div class="s9-pfx-state" data-tone="${tone}">
    ${F.tag(label, { tone: tone === 'right' ? 'green' : tone === 'wrong' ? 'red' : tone === 'skip' ? 'blue' : '' })}
    <h3>${title}</h3>
    <div class="s9-pfx-state-opts">${opts.join('')}</div>
    <div class="s9-pfx-state-feedback" data-tone="${tone}">${verdict}</div>
    <div class="s9-pfx-state-cta" data-variant="${cta}">下一题</div>
    <p class="s9-pfx-state-note">${note}</p>
  </div>`;

  const blank = [
    stateOption('湖南 · 广东…', 0, ''),
    stateOption('浙江 · 江西…', 1, ''),
    stateOption('天津 · 河北…', 2, ''),
    stateOption('黑龙江 · 吉林…', 3, ''),
  ];
  const states = `${F.panel('', '', `
    <div class="s9-pfx-states">
      ${stateCard('idle', '未答', '等待作答', '四枚等权；未答也可下一题。', blank, '—', 'ghost')}
      ${stateCard('right', '答对', '回答正确', '正确 +1；下一题升为唯一实心。', [
        stateOption('湖南 · 广东…', 0, 'muted'),
        stateOption('浙江 · 江西…', 1, 'right', '你的选择 · 正确'),
        stateOption('天津 · 河北…', 2, 'muted'),
        stateOption('黑龙江 · 吉林…', 3, 'muted'),
      ], '✓ 05 区 → 浙江 · 江西 · 福建', 'accent')}
      ${stateCard('wrong', '答错', '回答错误', '错误 +1；两个选项同时标出。', [
        stateOption('湖南 · 广东…', 0, 'wrong', '你的选择'),
        stateOption('浙江 · 江西…', 1, 'right', '正确答案'),
        stateOption('天津 · 河北…', 2, 'muted'),
        stateOption('黑龙江 · 吉林…', 3, 'muted'),
      ], '✗ 正确答案 05 区 → 浙江 · 江西 · 福建', 'accent')}
      ${stateCard('skip', '跳过', '未答下一题', '计数不变；产品随机抽下一题。', blank, '—', 'ghost')}
    </div>
    <div class="s9-pfx-states-foot">${F.note('状态矩阵是设计板示意；产品按 choice / answered / correct / wrong 进入对应状态。')}</div>
  `, { className: 's9-pfx-states-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '未答 · 答对 · 答错 · 跳过') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-pfx-contract-body">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          ['主要数据', '呼号前缀 / 分区号', 'crates/core/src/prefixes.rs · reference.rs CALL_AREAS', '静态数据 · 本地可得'],
          ['空态策略', '本页没有空态：常量恒非空', 'crates/core 静态常量 · 测试断言非空', '不写空态'],
          ...contract.rows.filter((r) => r[0] !== '主要数据' && r[0] !== '空态策略').map((r) => [
            F.mono(r[0]),
            r[1],
            r[2],
            F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]),
        ],
        { density: 'compact' },
      )}
      ${F.note(contract.note)}
      ${F.note('本页没有空态：常量恒非空；「必须保持空态」在这里等价于「不得伪造条目 / 读数」。')}
      ${F.note('6 组 83 条来自 crates/core/src/prefixes.rs；10 个分区号来自 reference.rs 的 CALL_AREAS。')}
      ${F.note('测验随机、可跳过、刷新清零；计数只在内存。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。')}
    </div>
  `, { className: 's9-pfx-contract', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-pfx-family-body">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 大洲索引 + 连续登记册 → 分区测验 → 页尾'],
        ['组件规范', 'F.panel · F.panelHead · F.btn · F.tag · F.table · F.iconSvg'],
        ['差异清单', '本页 = 静态前缀登记 + 10 分区号判读；无搜索 / 筛选 / 详情 / 存储。'],
        ['覆盖路由', '/prefixes · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact' })}
      ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
    </div>
  `, { className: 's9-pfx-family', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 备考速查') })}`;

  const head = `<div class="s9-pfx-head" ${S9.attrI(1)}>
    <div class="s9-pfx-head-main">
      <span class="s9-pfx-kicker s9-mono">REFERENCE / PREFIXES</span>
      <div class="s9-pfx-title-row">
        <h2 class="s9-h s9-pfx-title">呼号前缀</h2>
        <span class="s9-pfx-count s9-mono">${groups.length} 大洲 · ${total} 条前缀 · ${areas.length} 个分区号</span>
      </div>
      <div class="s9-pfx-sub-row">
        <p class="s9-pfx-sub">ITU 前缀分配 · 中国分区小测</p>
        <a class="s9-pfx-jump" href="#pfx-drill" data-act="pfx-jump" data-target="pfx-drill">分区测验 ${F.iconSvg('chevron', { className: 's9-ico-inline' })}</a>
      </div>
      <p class="s9-pfx-scope">呼号结构图解、台站类别与斜杠后缀已归到 <a href="#/${escText(callsignBoard)}" data-act="go" data-board="${escText(callsignBoard)}">呼号知识</a></p>
    </div>
    <div class="s9-pfx-head-side">
      <div class="s9-row">${F.tag('STATIC · 编译期')}${F.tag('SIG · INDEX', { tone: 'blue' })}</div>
    </div>
  </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-pfx-page">
    ${head}
    ${index}
    ${register}
    ${drill}
    ${after}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
