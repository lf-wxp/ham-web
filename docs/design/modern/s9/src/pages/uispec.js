/* S9 CONSOLE · s9/src/pages/uispec.js · /ui-spec 现代分支页面级板（原位重画）
   数据源：crates/app/src/pages/ui_spec/modern/data.rs 的静态表 + style/modern/tokens.css。
   版面：页头 → 读数带 → 左侧章节脊柱 + 00 总则 / 01 组件 / 02 图标 / 03 色彩 /
        04 排版 / 05 动效 / 06 状态 → 页脚与数据契约。
   本板只画现代风分支；像素风仍在同一路由的另一分支，产品页未改。 */
S9.B.uispec = () => {
  const chapters = [
    { no: '00', title: '总则', en: 'PRINCIPLES', count: '8 原则 · 10 行', purpose: '先定取值，再谈部件：八条原则与十行规格速查。' },
    { no: '01', title: '组件', en: 'COMPONENTS', count: '6 族 · 96 导出', purpose: '同一套控件，十种看法：索引、样张与分组台。' },
    { no: '02', title: '图标', en: 'ICONS', count: '84 图标 · 10 徽记', purpose: '按形状命名的 24×24 网格，三档倍率与选中详情。' },
    { no: '03', title: '色彩', en: 'COLOR', count: '6 组 · 45 tokens', purpose: '五个角色，明暗两档；每个 token 都能被选中与复制。' },
    { no: '04', title: '排版', en: 'TYPE', count: '6 阶 · 4 字族', purpose: '三个声部，一条流体阶梯；示例文本即改即看。' },
    { no: '05', title: '动效', en: 'MOTION', count: '4 token · 5 段', purpose: '时长与缓动只走 token；五段动作可重播。' },
    { no: '06', title: '状态', en: 'STATES', count: '8 档 · 8 行 ARIA', purpose: '视觉、文字、ARIA 三通道；错误态只认 aria-invalid。' },
  ];

  const filters = ['全部维度', '几何', '配色', '动效', '排版', '无障碍'];

  const principles = [
    { code: 'P-01', icon: 'grid', title: '圆角阶梯', desc: '面板、控件、胶囊各有一档，组件里不写裸 px。', value: 'var(--md-r-xs) … var(--md-r-pill)', group: '几何', on: true },
    { code: 'P-02', icon: 'book', title: '版心唯一', desc: '页头、正文、顶栏共用同一个宽度，切页不跳。', value: 'var(--md-page-max)', group: '几何' },
    { code: 'P-03', icon: 'gear', title: '控件同高', desc: '输入、下拉、按钮同一行只允许 40 / 30px 两档。', value: 'var(--md-control-h-sm) / var(--md-control-h)', group: '几何' },
    { code: 'P-04', icon: 'grid', title: '阴影三档', desc: '静止、悬浮、弹层；卡片不叠第二层内描边。', value: 'var(--md-shadow-1) … var(--md-shadow-3)', group: '几何' },
    { code: 'P-05', icon: 'book', title: '流体字阶', desc: '正文按视口连续变化，行宽按字数恒定。', value: 'clamp(var(--md-text-*))', group: '排版' },
    { code: 'P-06', icon: 'scan', title: '时长 token', desc: '按压 120ms、状态 180ms、弹层 320ms，不写裸毫秒。', value: 'var(--md-dur-fast) / var(--md-dur-slow)', group: '动效' },
    { code: 'P-07', icon: 'record', title: '状态按面取色', desc: '文字、描边、实心面各取自己的红 / 琥珀 token。', value: 'var(--md-danger) / var(--md-warn-ink)', group: '配色' },
    { code: 'P-08', icon: 'check', title: 'ARIA 唯一入口', desc: '错误态只认 aria-invalid；焦点环 2px 虚线蓝。', value: 'var(--md-ring) · aria-invalid', group: '无障碍' },
  ];

  const specs = [
    ['版心宽度', 'var(--md-page-max) = var(--page-max)'],
    ['视口断点', '480 / 640 / 720 / 900 / 1024 (+768 / 360)'],
    ['圆角阶梯', 'var(--md-r-xs) … var(--md-r-pill)'],
    ['控件高度', 'var(--md-control-h-sm) / var(--md-control-h)'],
    ['阴影三档', 'var(--md-shadow-1) … var(--md-shadow-3)'],
    ['描边', '1px solid var(--md-border)'],
    ['字号阶梯', 'var(--md-text-3xs) … var(--md-text-3xl)'],
    ['动效时长', 'var(--md-dur-fast) / var(--md-dur) / var(--md-dur-slow)'],
    ['层级阶梯', 'var(--md-z-dock) / var(--md-z-bar) / var(--md-z-modal)'],
    ['配色方案', 'light / dark'],
  ];

  const families = [
    { name: '动作与链接', items: [
      'Button', 'ButtonLink', 'ButtonKind', 'Chip', 'ChipGroup', 'ChipTag', 'ChipToggle',
      'Directory', 'DirectoryGroup', 'DirectoryItem', 'DirectorySubItem', 'Variant', 'Size',
      'Separator',
    ] },
    { name: '表单与选择', items: [
      'Input', 'InputType', 'Textarea', 'NumberField', 'NumberKind', 'Checkbox', 'Switch',
      'RadioGroup', 'RadioGroupItem', 'Slider', 'Knob', 'SimpleSelect', 'SelectOption', 'Select',
      'SelectGroup', 'SelectItem', 'DatePicker', 'TimePicker', 'FileInput', 'FileDropZone',
      'FileRow', 'FileRowState', 'Field', 'Label', 'ValidateOn', 'ControlSize', 'TextValue',
    ] },
    { name: '弹层与浮层', items: [
      'Dialog', 'DialogHeader', 'DialogTitle', 'DialogDescription', 'DialogFooter', 'Sheet',
      'Popover', 'Tooltip', 'ToastRoot', 'ToastKind', 'ConfirmRoot', 'ConfirmTone',
      'MessageDialog', 'MobileNavDrawer',
    ] },
    { name: '数据与导航', items: [
      'Badge', 'BadgeTone', 'Table', 'TableHead', 'TableBody', 'TableRow', 'TableHeader',
      'TableCell', 'TableEmpty', 'ScrollRegion', 'ScrollBar', 'SortOrder', 'TableDensity',
      'Pagination', 'Progress', 'ProgressTone', 'BarMeter', 'BarSize', 'Stat', 'Tabs',
      'TabsList', 'TabsTrigger', 'TabsPanel',
    ] },
    { name: '占位与状态', items: [
      'EmptyState', 'ErrorState', 'Loading', 'LoadingBlock', 'Skeleton', 'ResultCount',
      'LoadMore',
    ] },
    { name: '电台组合件', items: [
      'Readout', 'ReadoutTone', 'Led', 'LedTone', 'LedState', 'SignalMeter', 'SignalBars',
      'Battery', 'QrmSignature', 'TuningScale', 'PixelSprite',
    ] },
  ];

  const groups = [
    { no: '00', name: '基础组件', en: 'BASICS', sets: 'Button · Form · Selection', count: '3 集', on: true },
    { no: '01', name: '输入补全', en: 'ADVANCED', sets: 'AdvancedInput · Action', count: '2 集' },
    { no: '02', name: '表格布局', en: 'DATA', sets: 'Data · Layout', count: '2 集' },
    { no: '03', name: '侧边导航', en: 'NAV', sets: 'Navigation', count: '1 集' },
    { no: '04', name: '只读展示', en: 'DISPLAY', sets: 'Display', count: '1 集' },
    { no: '05', name: '弹层反馈', en: 'OVERLAYS', sets: 'Overlay · Feedback', count: '2 集' },
    { no: '06', name: '状态矩阵', en: 'MATRIX', sets: 'Matrix', count: '1 集' },
    { no: '07', name: '外壳调谐', en: 'SHELL', sets: 'Shell', count: '1 集' },
    { no: '08', name: '电台面板', en: 'RADIO', sets: 'Radio · 5 滑杆', count: '1 集' },
    { no: '09', name: '占位状态', en: 'PLACEHOLDERS', sets: 'Placeholders', count: '1 集' },
  ];

  const colorGroups = [
    {
      name: '表面 / SURFACE', tokens: [
        ['--md-bg', '#04050a'], ['--md-surface', '#0b0d13'], ['--md-surface-2', '#12151f'],
        ['--md-surface-3', '#1a1f2b'], ['--md-border', '#222839'], ['--md-border-strong', '#3a4460'],
        ['--md-rule', 'color-mix(in srgb, #f2f4fa 18%, transparent)'], ['--md-contrast-bg', '#121724'],
      ],
    },
    {
      name: '文字 / TEXT', tokens: [
        ['--md-fg', '#f2f4fa'], ['--md-fg-muted', '#8a92a6'], ['--md-ink', '#f2f4fa'],
        ['--md-contrast-fg', '#eef1f8'],
      ],
    },
    {
      name: '品牌 / BRAND', tokens: [
        ['--md-primary', '#ff6a3d'], ['--md-primary-soft', '#2a1610'], ['--md-accent', '#ff6a3d'],
        ['--md-accent-soft', '#2a1610'], ['--md-accent-ink', '#ff8a63'], ['--md-accent-fg', '#100604'],
        ['--md-orange', '#ff6a3d'], ['--md-orange-soft', '#2a1610'],
      ],
    },
    {
      name: '状态 / STATUS', tokens: [
        ['--md-danger', '#ff5d5d'], ['--md-danger-ink', '#ff7a7a'], ['--md-danger-fill', '#c0362c'],
        ['--md-danger-fill-hover', '#a32c23'], ['--md-danger-fill-fg', '#ffffff'],
        ['--md-danger-face', '#ff5d5d'], ['--md-danger-face-fg', '#1a0808'],
        ['--md-warn-ink', '#ffb02e'], ['--md-warn-fill', '#ffb02e'], ['--md-warn-fill-fg', '#241a00'],
      ],
    },
    {
      name: '色相 / HUE', tokens: [
        ['--md-blue', '#6f8cff'], ['--md-blue-soft', '#141c33'], ['--md-blue-ink', '#8fb4ff'],
        ['--md-blue-fg', '#05060a'], ['--md-green', '#35e39f'], ['--md-green-soft', '#0b2a22'],
        ['--md-green-ink', '#7fe3a8'], ['--md-green-fg', '#08130c'], ['--md-gold', '#ffcf6b'],
        ['--md-gold-ink', '#ffcf6b'], ['--md-violet', '#a97bff'], ['--md-violet-ink', '#b79dff'],
      ],
    },
    {
      name: '光晕 / GLOW', tokens: [
        ['--md-accent-line', 'color-mix(in srgb, #ff6a3d 46%, transparent)'],
        ['--md-accent-wash', 'color-mix(in srgb, #ff6a3d 12%, transparent)'],
        ['--md-glow-1', 'color-mix(in srgb, #ff6a3d 42%, transparent)'],
      ],
    },
  ];

  const totalTokens = colorGroups.reduce((n, g) => n + g.tokens.length, 0);
  const totalExports = families.reduce((n, f) => n + f.items.length, 0);

  const typeSteps = [
    ['display-1', '--md-display-1', '1.05', 'clamp(34px, 5vw, 48px)'],
    ['display-2', '--md-display-2', '1.1', 'clamp(28px, 4vw, 38px)'],
    ['display-3', '--md-display-3', '1.15', 'clamp(24px, 3vw, 30px)'],
    ['display-4', '--md-display-4', '1.2', 'clamp(22px, 2.4vw, 26px)'],
    ['text-prose', '--md-text-prose', '1.65', '17px'],
    ['text-base', '--md-text-base', '1.55', '16px'],
  ];

  const typeFamilies = [
    ['--md-font', 'body', '从第一道题，到你的操作证。', 'var(--font)', 'font-size:15px;line-height:1.6;'],
    ['--md-font-display', 'display', '现代规范 / MODERN SPEC', 'var(--font-display)', 'font-size:22px;font-weight:600;line-height:1.2;'],
    ['--md-font-mono', 'mono', '14.200 MHz · Q 024/040', 'var(--font-mono)', 'font-size:13px;'],
    ['md-mono', 'mono class', 'S9 PASS · 73% · 45 tokens', 'var(--font-mono)', 'font-size:13px;color:var(--accent-ink);'],
  ];

  const typeClasses = [
    ['md-h2', '先定取值，再谈部件', 'font-family:var(--font-display);font-size:22px;font-weight:600;line-height:1.25;'],
    ['md-lede', '现代风的取值、部件与状态。', 'font-size:15px;line-height:1.6;'],
    ['md-mono', 'var(--md-accent) · #ff6a3d', 'font-family:var(--font-mono);font-size:13px;color:var(--accent-ink);'],
    ['md-muted', '次要文字的对比度仍 ≥ 4.5:1。', 'color:var(--muted);font-size:14px;'],
    ['md-sm', '控件内文字固定 13px。', 'font-size:12px;'],
  ];

  const motionTokens = [
    ['--md-dur-fast', '120ms', '0.12s'],
    ['--md-dur', '180ms', '0.18s'],
    ['--md-dur-slow', '320ms', '0.32s'],
    ['--md-ease', 'var(--md-ease-out)', 'cubic-bezier(0.2, 0.7, 0.3, 1)'],
  ];

  const motionDemos = [
    ['ping', '按压扩散', '按下去的那一下，一圈蓝环从 12px 扩散到 120px。'],
    ['wave', '波形流动', '虚线沿正弦路径流动，表示信号仍在继续。'],
    ['ring-wave', '同心电波', '三圈依次向外，像一次呼叫后的余波。'],
    ['spotlight', '指针高光', '光斑跟随指针，给平面一点仪器感。'],
    ['skeleton', '骨架扫光', '内容未到时，占位条自己扫过一遍。'],
  ];

  const states = ['normal', 'hover', 'focus', 'active', 'disabled', 'loading', 'error', 'readonly'];
  const ariaRows = [
    ['hover', ':hover:not(:disabled)'],
    ['focus', ':focus-visible'],
    ['active', ':active'],
    ['disabled', ':disabled + aria-disabled'],
    ['loading', "aria-busy='true'"],
    ['error', "aria-invalid='true'"],
    ['readonly', 'readonly'],
    ['normal', 'aria-pressed / aria-checked'],
  ];

  const iconSample = [
    ['Antenna', 'antenna'], ['Radio', 'radio'], ['Tower', 'tower'], ['Waves', 'waves'],
    ['Ionosphere', 'ionosphere'], ['Waterfall', 'waterfall'], ['Activity', 'activity'], ['Binary', 'binary'],
    ['Audio', 'audio'], ['Headphones', 'headphones'], ['Mic', 'mic'], ['MorseKey', 'morseKey'],
    ['Qsl', 'qsl'], ['Logbook', 'logbook'], ['Globe', 'globe'], ['Compass', 'compass'],
    ['Orbit', 'orbit'], ['Scale', 'scale'], ['Siren', 'siren'], ['Grid', 'grid'],
    ['Play', 'play'], ['Book', 'book'], ['Search', 'search'], ['Settings', 'gear'],
  ];



  const emblems = [
    ['hero', 'satellite'], ['boss', 'star'], ['mon_static', 'record'], ['mon_swr', 'scan'],
    ['mon_noise', 'volume'], ['badge_star', 'star'], ['badge_trophy', 'star'],
    ['node_flag', 'bookmark'], ['node_heart', 'plus'], ['node_coin', 'grid'],
  ];

  const chapterHead = (c) => `
    <div class="s9-us-ch-head">
      <span class="s9-us-ch-no s9-mono">${c.no}</span>
      <div class="s9-us-ch-main">
        <span class="s9-us-ch-kicker">${c.en}</span>
        <h3 class="s9-us-ch-title">${c.title}</h3>
      </div>
      <span class="s9-us-ch-count s9-mono">${c.count}</span>
    </div>
    <p class="s9-us-ch-purpose">${c.purpose}</p>`;

  const block = (title, meta, body) => `
    <section class="s9-us-block">
      <div class="s9-us-block-head">
        ${F.label(title)}
        <span class="s9-us-block-meta s9-mono">${meta}</span>
      </div>
      ${body}
    </section>`;

  const well = (title, meta, body) => `
    <div class="s9-us-well">
      <div class="s9-us-well-head">
        ${F.label(title)}
        <span class="s9-us-well-meta s9-mono">${meta}</span>
      </div>
      <div class="s9-us-well-body">${body}</div>
    </div>`;

  const principleCard = (p) => `
    <button class="s9-us-principle"${p.on ? ' data-on="1" aria-pressed="true"' : ' aria-pressed="false"'}>
      <span class="s9-us-principle-top">
        <span class="s9-us-principle-code s9-mono">${p.code}</span>
        <span class="s9-us-principle-ico" aria-hidden="true">${F.iconSvg(p.icon)}</span>
        <span class="s9-us-principle-group">${p.group}</span>
      </span>
      <span class="s9-us-principle-title">${p.title}</span>
      <span class="s9-us-principle-desc">${p.desc}</span>
      <code class="s9-us-principle-value">${p.value}</code>
    </button>`;

  const specRow = (row, i) => `
    <div class="s9-us-spec-row"${i === 2 ? ' data-on="1"' : ''}>
      <span class="s9-us-spec-name">${row[0]}</span>
      <code class="s9-us-spec-value">${row[1]}</code>
    </div>`;

  const familyBlock = (f) => `
    <section class="s9-us-family">
      <div class="s9-us-family-head">
        <span class="s9-us-family-name">${f.name}</span>
        <span class="s9-us-family-count s9-mono">${f.items.length}</span>
      </div>
      <div class="s9-us-family-items">${f.items.map((n) => `<code>${n}</code>`).join('')}</div>
    </section>`;

  const groupRow = (g) => `
    <div class="s9-us-group"${g.on ? ' data-on="1"' : ''}>
      <span class="s9-us-group-no s9-mono">${g.no}</span>
      <span class="s9-us-group-main">
        <b>${g.name}</b>
        <span class="s9-us-group-sub">${g.en} · ${g.sets}</span>
      </span>
      <span class="s9-us-group-count s9-mono">${g.count}</span>
    </div>`;

  const tokenRow = (token, on) => `
    <button class="s9-us-token"${on ? ' data-on="1" aria-pressed="true"' : ' aria-pressed="false"'}>
      <span class="s9-us-token-swatch" style="background:${token[1]}" aria-hidden="true"></span>
      <code class="s9-us-token-name" title="${token[0]}">${token[0]}</code>
      <span class="s9-us-token-value s9-mono" title="${token[1]}">${token[1]}</span>
    </button>`;

  const typeRow = (step) => `
    <div class="s9-us-type-row">
      <div class="s9-us-type-meta">
        <code class="s9-us-type-name">${step[0]}</code>
        <span class="s9-us-type-var s9-mono">${step[1]} · ${step[2]}</span>
      </div>
      <span class="s9-us-type-text" style="font-size:${step[3]};line-height:${step[2]}">从第一道题，到你的操作证</span>
    </div>`;

  const iconCell = (item) => `
    <button class="s9-us-icon-cell"${item[0] === 'Grid' ? ' data-on="1" aria-pressed="true"' : ' aria-pressed="false"'}>
      ${F.iconSvg(item[1], { className: 's9-us-icon-glyph' })}
      <code>${item[0]}</code>
    </button>`;

  const motionCard = (demo) => `
    <article class="s9-us-demo s9-us-demo--${demo[0]}" data-anim-root>
      <div class="s9-us-demo-head">
        <span class="s9-us-demo-slug s9-mono">${demo[0]}</span>
        <span class="s9-us-demo-name">${demo[1]}</span>
        ${F.btn(`REPLAY`, { small: true, className: 's9-us-demo-replay', act: 'anim-replay', extra: `aria-label="重播 ${demo[0]} 动效"` })}
      </div>
      <div class="s9-us-demo-stage">
        ${demo[0] === 'ping' ? '<span class="s9-us-anim s9-us-ping-dot"></span><span class="s9-us-anim s9-us-ping-ring" data-anim-play></span>' : ''}
        ${demo[0] === 'wave' ? '<svg width="160" height="40" viewBox="0 0 160 40" aria-hidden="true"><path class="s9-us-anim s9-us-wave-path" data-anim-play d="M0 20 Q 20 2 40 20 T 80 20 T 120 20 T 160 20"></path></svg>' : ''}
        ${demo[0] === 'ring-wave' ? '<span class="s9-us-anim s9-us-ring-dot"></span><span class="s9-us-anim s9-us-ring-wave" data-anim-play></span><span class="s9-us-anim s9-us-ring-wave" data-anim-play style="animation-delay:120ms"></span><span class="s9-us-anim s9-us-ring-wave" data-anim-play style="animation-delay:240ms"></span>' : ''}
        ${demo[0] === 'spotlight' ? '<span class="s9-us-anim s9-us-spot" data-anim-play></span>' : ''}
        ${demo[0] === 'skeleton' ? '<span class="s9-us-anim s9-us-skel s9-us-skel--a" data-anim-play></span><span class="s9-us-anim s9-us-skel s9-us-skel--b" data-anim-play></span>' : ''}
      </div>
      <p class="s9-us-demo-note">${demo[2]}</p>
    </article>`;

  return `
  ${F.frame()}
  <div class="s9-page s9-us-page">
    <header class="s9-us-head" ${S9.attrI(1)}>
      <div class="s9-us-head-main">
        ${F.label('MODERN / SPEC')}
        <h2 class="s9-h s9-us-title">Modern UI 设计规范 <em>SPEC SHEET</em></h2>
        <p class="s9-us-sub">现代风的取值、部件与状态：一页校准，不另立一套视觉。</p>
        <p class="s9-us-scope">本页只读现代风分支（<code>--md-*</code> / <code>md-*</code>）。像素风在 <code>/ui-spec</code> 的另一分支；两套 token 不混用。本板是静态设计稿：筛选 / 搜索 / 选中 / 复制 / 状态切换只画形态，产品页保留原交互。</p>
      </div>
      <div class="s9-us-head-side">
        <div class="s9-us-head-tags">
          ${F.tag('READ ONLY')}
          ${F.tag('SIG · READ', { tone: 'blue' })}
          ${F.tag('REV 2026-12')}
        </div>
        <div class="s9-us-legend">
          ${F.label('LEGEND')}
          <span><i class="s9-us-dot s9-us-dot--blue"></i>选中</span>
          <span><i class="s9-us-dot s9-us-dot--accent"></i>行动</span>
        </div>
      </div>
    </header>

    <div class="s9-us-band" ${S9.attrI(2)}>
      ${[
        ['08', '原则 / PRINCIPLES'], ['96', '导出 / EXPORTS'], ['84', '图标 / ICONS'],
        ['45', 'TOKENS'], ['06', '字阶 / STEPS'], ['08', '状态 / STATES'], ['05', '动效 / DEMOS'],
      ].map(([n, label]) => `<div class="s9-us-band-cell"><b>${n}</b><span>${label}</span></div>`).join('')}
    </div>

    <div class="s9-us-page-body">
      <aside class="s9-us-spine" aria-label="章节索引">
        <span class="s9-us-spine-kicker">${F.label('CHAPTERS')}</span>
        ${chapters.map((c, i) => `
          <div class="s9-us-spine-row"${i === 0 ? ' data-on="1"' : ''}>
            <span class="s9-us-spine-no s9-mono">${c.no}</span>
            <span class="s9-us-spine-name">${c.title}</span>
            <span class="s9-us-spine-count s9-mono">${c.count}</span>
          </div>`).join('')}
        <div class="s9-us-spine-foot">
          ${F.label('SOURCE')}
          <span>style/modern/tokens.css</span>
          <span>kit_modern/icons.rs</span>
          <span>ui/ · 共享控件</span>
        </div>
      </aside>

      <div class="s9-us-chapters">
        <section class="s9-us-chapter" id="us-ch-00" ${S9.attrI(3)}>
          ${chapterHead(chapters[0])}
          <div class="s9-us-scope-strip">
            <div class="s9-us-scope-text">
              ${F.label('READ FIRST')}
              <p>先看取值，再看部件。总则的八张原则卡与十行速查是同一份事实：点卡片，速查表里对应的那一行会亮起。</p>
            </div>
            <div class="s9-us-scope-route" role="list" aria-label="阅读顺序">
              ${[['01', '选维度', '6 档筛选'], ['02', '点原则', '8 张卡'], ['03', '读速查', '10 行取值']].map(([no, name, meta]) => `
                <div class="s9-us-scope-step" role="listitem">
                  <span class="s9-us-scope-no s9-mono">${no}</span>
                  <span class="s9-us-scope-name">${name}</span>
                  <span class="s9-us-scope-meta s9-mono">${meta}</span>
                </div>`).join('')}
            </div>
          </div>
          ${block('PRINCIPLES / 设计原则', '8 张 · 选中态示意', `
            <div class="s9-us-filter">
              <span class="s9-us-filter-label">${F.label('FILTER')}</span>
              ${F.chips(filters, { sm: true, active: 0 })}
            </div>
            <div class="s9-us-principles">${principles.map(principleCard).join('')}</div>
          `)}
          ${block('SPEC / 规格速查', '10 行 · 当前高亮：圆角阶梯', `
            <div class="s9-us-specs">${specs.map(specRow).join('')}</div>
            <p class="s9-us-block-note">${F.note('取值来自 tokens.css；运行时的计算值在「色彩 / 动效」两章现场读取。')}</p>
          `)}
        </section>

        <section class="s9-us-chapter" id="us-ch-01" ${S9.attrI(4)}>
          ${chapterHead(chapters[1])}
          ${block('INDEX / 组件索引', '6 族 · 96 个导出', `
            <div class="s9-us-catalog">${families.map(familyBlock).join('')}</div>
          `)}
          ${block('KIT / 一页看全', '8 格 · 每族一个实样', `
            <div class="s9-us-kit-grid">
              <div class="s9-us-kit">
                ${F.label('ACTIONS')}
                <div class="s9-us-kit-row">${F.btn('Action', { small: true })}${F.chip('Toggle', { sm: true, on: true })}</div>
              </div>
              <div class="s9-us-kit">
                ${F.label('SELECTION')}
                <div class="s9-us-kit-row">${F.choice('Checkbox', { state: 'on' })}${F.choice('Radio', { kind: 'radio', state: 'on' })}</div>
              </div>
              <div class="s9-us-kit">
                ${F.label('FORMS')}
                ${F.input({ id: 'us-kit-input', placeholder: '呼号 / CALLSIGN', ariaLabel: '呼号示例' })}
              </div>
              <div class="s9-us-kit">
                ${F.label('DATA')}
                <div class="s9-us-kit-row">${F.badge('S9 PASS', 'accent')}${F.badge('REG')}<span class="s9-us-kit-stat s9-mono">42</span></div>
              </div>
              <div class="s9-us-kit">
                ${F.label('NAVIGATION')}
                <div class="s9-us-kit-row">${F.iconSvg('grid')}${F.iconSvg('search')}${F.iconSvg('chevron')}<span class="s9-us-kit-hint">目录 / 悬浮入口</span></div>
              </div>
              <div class="s9-us-kit">
                ${F.label('OVERLAYS')}
                <div class="s9-us-kit-row">${F.btn('Tooltip', { variant: 'ghost', small: true })}<span class="s9-us-kit-bubble">${F.note('气泡')}</span></div>
              </div>
              <div class="s9-us-kit">
                ${F.label('STATES')}
                ${F.progress(28, 32, 40)}
              </div>
              <div class="s9-us-kit">
                ${F.label('CHIPS')}
                <div class="s9-us-kit-row">${F.chip('A', { sm: true, on: true })}${F.chip('B', { sm: true, dot: true })}${F.chip('C', { sm: true, count: 12 })}</div>
              </div>
            </div>
          `)}
          ${block('GROUPS / 样张分组', '10 组 · 15 个样张集', `
            <div class="s9-us-groups">${groups.map(groupRow).join('')}</div>
            <p class="s9-us-block-note">${F.note('组索引可见全部 10 组；当前为 00 基础组件。产品页点组名切换下方样张，其余九组沿用原页控件与状态。')}</p>
          `)}
          ${well('BENCH / 基础组件', '3 个样张集 · Button / Form / Selection', `
            <div class="s9-us-bench-grid">
              <div class="s9-us-bench-item">
                <div class="s9-us-bench-head"><span class="s9-us-bench-name">Button</span><span class="s9-us-bench-meta s9-mono">6 变体 · 4 尺寸</span></div>
                <div class="s9-us-bench-row">
                  ${F.btn('主行动', { variant: 'accent', small: true })}
                  ${F.btn('描边', { variant: 'outline', small: true })}
                  ${F.btn('安静', { variant: 'ghost', small: true })}
                  ${F.btn('文字', { variant: 'text', small: true })}
                  ${F.btn('危险', { variant: 'danger', small: true })}
                </div>
                <div class="s9-us-bench-row">
                  ${F.btn('SM', { small: true })}${F.btn('MD')}${F.btn('LG')}
                  ${F.btn('LOADING', { small: true, loading: true })}
                  ${F.btn('DISABLED', { small: true, disabled: true })}
                </div>
                <div class="s9-us-bench-row">
                  ${F.chip('CHIP', { sm: true })}${F.chip('ON', { sm: true, on: true })}${F.chip('COUNT', { sm: true, count: 12 })}
                </div>
              </div>
              <div class="s9-us-bench-item">
                <div class="s9-us-bench-head"><span class="s9-us-bench-name">Form</span><span class="s9-us-bench-meta s9-mono">输入 · 搜索 · 多行</span></div>
                <div class="s9-us-form-grid">
                  ${F.field({ id: 'us-form-call', label: '呼号', control: F.input({ id: 'us-form-call', placeholder: 'BG7XXX' }) })}
                  ${F.field({ id: 'us-form-search', label: '搜索', control: F.input({ id: 'us-form-search', placeholder: '搜图标 / token' }) })}
                  ${F.field({ id: 'us-form-note', label: '备注', control: F.textarea({ id: 'us-form-note', placeholder: '多行文本' }) })}
                </div>
              </div>
              <div class="s9-us-bench-item">
                <div class="s9-us-bench-head"><span class="s9-us-bench-name">Selection</span><span class="s9-us-bench-meta s9-mono">复选 · 单选 · 开关</span></div>
                <div class="s9-us-bench-row">
                  ${F.choice('未选', { state: 'off' })}${F.choice('已选', { state: 'on' })}${F.choice('半选', { state: 'mixed' })}
                </div>
                <div class="s9-us-bench-row">
                  ${F.choice('选项 A', { kind: 'radio', state: 'on' })}${F.choice('选项 B', { kind: 'radio', state: 'off' })}
                  ${F.choice('禁用', { state: 'off', disabled: true })}${F.choice('错误', { state: 'off', invalid: true })}
                </div>
                <div class="s9-us-bench-row">
                  ${F.switchButton({ on: true, act: 'kit-switch', ariaLabel: '开关示例' })}${F.label('ON')}
                  ${F.switchButton({ on: false, act: 'kit-switch', ariaLabel: '开关示例' })}${F.label('OFF')}
                </div>
              </div>
            </div>
          `)}
        </section>

        <section class="s9-us-chapter" id="us-ch-02" ${S9.attrI(5)}>
          ${chapterHead(chapters[2])}
          ${block('QUERY / 查询条', '搜索 · 三档倍率 · 首批 24 / 84', `
            <div class="s9-us-icon-query">
              ${F.input({ id: 'us-icon-search', placeholder: '搜索图标', ariaLabel: '搜索图标' })}
              ${F.chips(['1x', '2x', '3x'], { sm: true, active: 0 })}
              <span class="s9-us-icon-count s9-mono">84 个图标 · 10 个徽记</span>
            </div>
          `)}
          <div class="s9-us-icon-bench">
            ${well('ICON GRID / 图标格', '24 / 84 · 滚动分批补齐', `<div class="s9-us-icon-grid">${iconSample.map(iconCell).join('')}</div>`)}
            ${well('DETAIL / 选中详情', 'Grid', `
              <div class="s9-us-icon-detail">
                ${F.iconSvg('grid', { className: 's9-us-icon-large' })}
                <div class="s9-us-icon-detail-main">
                  <code class="s9-us-icon-name">Grid</code>
                  <span class="s9-us-icon-meta">24×24 视框 · 1.8px 描边 · 当前倍率 1x</span>
                  <code class="s9-us-icon-code">&lt;ModernIcon kind=MIcon::Grid /&gt;</code>
                </div>
                ${F.btn('复制代码', { variant: 'outline', small: true })}
              </div>
              <p class="s9-us-block-note">${F.note('设计板字形仅示意排布，真实 84 个 MIcon 见产品页。产品页点击任意图标更新详情；复制按钮把代码片段写入剪贴板。')}</p>
            `)}
          </div>
          ${block('EMBLEMS / 徽记', '10 个 · 与图标同一网格', `
            <div class="s9-us-emblems">${emblems.map((e) => `<div class="s9-us-emblem">${F.iconSvg(e[1], { className: 's9-us-icon-glyph' })}<code>${e[0]}</code></div>`).join('')}</div>
          `)}
        </section>

        <section class="s9-us-chapter" id="us-ch-03" ${S9.attrI(6)}>
          ${chapterHead(chapters[3])}
          ${block('THEME / 明暗两档', '同一组 token 名 · 只换值', `
            <div class="s9-us-theme-strip">
              ${[
                ['dark', 'DARK', '#04050a', '#0b0d13', '#12151f', '#f2f4fa', '#8a92a6', '#ff6a3d'],
                ['light', 'LIGHT', '#e8ecf3', '#f7f9fc', '#edf1f7', '#141922', '#5b6573', '#c2410c'],
              ].map(([slug, name, ...colors]) => `
                <div class="s9-us-theme" data-theme="${slug}">
                  <div class="s9-us-theme-head"><span>${name}</span><span class="s9-mono">bg / surface / 2 / fg / muted / accent</span></div>
                  <div class="s9-us-theme-swatches">${colors.map((c) => `<span class="s9-us-theme-swatch" style="background:${c}" title="${c}"></span>`).join('')}</div>
                </div>`).join('')}
            </div>
          `)}
          ${well('TOKEN / 选中读数', '--md-bg · 深色', `
            <div class="s9-us-token-readout">
              <span class="s9-us-token-big" style="background:#04050a" aria-hidden="true"></span>
              <div class="s9-us-token-readout-main">
                <span class="s9-us-token-readout-label">${F.label('SELECTED TOKEN')}</span>
                <code class="s9-us-token-readout-name">--md-bg</code>
                <span class="s9-us-token-readout-value s9-mono">#04050a · 页面底</span>
              </div>
              ${F.btn('复制 token', { variant: 'outline', small: true })}
            </div>
          `)}
          ${colorGroups.map((g) => block(g.name, `${g.tokens.length} 个`, `
            <div class="s9-us-token-grid">${g.tokens.map((t) => tokenRow(t, t[0] === '--md-bg')).join('')}</div>
          `)).join('')}
          <p class="s9-us-block-note">${F.note(`共 ${totalTokens} 个 token；上表是深色主题取值，浅色在 html[data-ui-style="modern"] 块里同名覆盖。`)}</p>
        </section>

        <section class="s9-us-chapter" id="us-ch-04" ${S9.attrI(7)}>
          ${chapterHead(chapters[4])}
          ${block('SAMPLE / 示例文本', '示例文本 · 三档字族', `
            <div class="s9-us-type-sample-grid">
              <div class="s9-us-type-sample-field">
                ${F.field({ id: 'us-type-sample', label: '示例文本', control: F.input({ id: 'us-type-sample', placeholder: '输入示例文本…' }) })}
                <div class="s9-us-type-family-chips">${F.chips(['body', 'display', 'mono'], { sm: true, active: 0 })}</div>
              </div>
              <div class="s9-us-type-preview">从第一道题，到你的操作证</div>
            </div>
          `)}
          ${block('SCALE / 字号阶梯', '6 阶 · 流体正文', `<div class="s9-us-type-scale">${typeSteps.map(typeRow).join('')}</div>`)}
          ${block('FAMILIES / 字族', '4 档', `
            <div class="s9-us-type-families">
              ${typeFamilies.map(([name, role, sample, family, style]) => `
                <div class="s9-us-type-family">
                  <span class="s9-us-type-family-meta"><code>${name}</code><span>${role}</span></span>
                  <span style="font-family:${family};${style}">${sample}</span>
                </div>`).join('')}
            </div>
          `)}
          ${block('CLASSES / 排版类', '5 个 · 已登记 md-*', `
            <div class="s9-us-type-classes">
              ${typeClasses.map(([name, sample, style]) => `
                <div class="s9-us-type-class">
                  <code class="s9-us-type-class-name">${name}</code>
                  <span style="${style}">${sample}</span>
                </div>`).join('')}
            </div>
          `)}
        </section>

        <section class="s9-us-chapter" id="us-ch-05" ${S9.attrI(8)}>
          ${chapterHead(chapters[5])}
          ${block('TOKENS / 时长与缓动', '4 项 · 计算值现场读取', `
            <div class="s9-us-motion-tokens">
              ${motionTokens.map(([name, value, computed]) => `
                <div class="s9-us-motion-token">
                  <code>${name}</code>
                  <span class="s9-mono">${value}</span>
                  <span class="s9-us-motion-computed s9-mono">${computed}</span>
                </div>`).join('')}
            </div>
            <div class="s9-us-motion-reduce">
              ${F.switch('reduce', S9.state.reduce === 1, 'MOTION', 'REDUCE')}
              <span class="s9-us-motion-reduce-note">${F.note('减少动态效果：所有演示停在第一帧，状态差异仍由文字承担。')}</span>
            </div>
          `)}
          ${block('DEMOS / 动作分镜', '5 段 · 可重播', `
            <div class="s9-us-demos">${motionDemos.map(motionCard).join('')}</div>
          `)}
        </section>

        <section class="s9-us-chapter" id="us-ch-06" ${S9.attrI(9)}>
          ${chapterHead(chapters[6])}
          ${block('LAB / 状态试验台', '8 档 · 三态样张', `
            <div class="s9-us-state-chips">${F.chips(states, { sm: true, active: 0 })}</div>
            <p class="s9-us-block-note">${F.note('产品页选中一档，整组控件切到该状态；设计板并列 NORMAL / FOCUS / ERROR 三态。')}</p>
          `)}
          ${block('MATRIX / 三态样张', 'normal · focus · error', `
            <div class="s9-us-state-grid">
              <div class="s9-us-state-card">
                <span class="s9-us-state-name s9-mono">NORMAL</span>
                <div class="s9-us-bench-row">${F.btn('提交', { small: true })}${F.btn('取消', { variant: 'outline', small: true })}</div>
                ${F.input({ id: 'us-state-normal', placeholder: '正常输入', ariaLabel: '正常输入' })}
                <div class="s9-us-bench-row">${F.choice('复选', { state: 'on' })}${F.switchButton({ on: true, ariaLabel: '开关示例' })}</div>
              </div>
              <div class="s9-us-state-card">
                <span class="s9-us-state-name s9-mono">FOCUS</span>
                <div class="s9-us-bench-row">${F.btn('提交', { small: true, extra: 'data-demo="focus"' })}${F.btn('取消', { variant: 'outline', small: true })}</div>
                ${F.input({ id: 'us-state-focus', className: 's9-input s9-us-focus', placeholder: '聚焦输入', ariaLabel: '聚焦输入' })}
                <div class="s9-us-bench-row">${F.choice('复选', { state: 'on' })}${F.switchButton({ on: true, ariaLabel: '开关示例' })}</div>
              </div>
              <div class="s9-us-state-card">
                <span class="s9-us-state-name s9-mono">ERROR</span>
                <div class="s9-us-bench-row">${F.btn('提交', { variant: 'danger', small: true })}${F.btn('取消', { variant: 'outline', small: true })}</div>
                ${F.field({ id: 'us-state-error', label: '呼号', error: '请输入有效呼号', control: F.input({ id: 'us-state-error', placeholder: 'BG7XXX' }) })}
                <div class="s9-us-bench-row">${F.choice('复选', { state: 'off', invalid: true })}${F.switchButton({ on: false, ariaLabel: '开关示例', extra: 'aria-invalid="true"' })}</div>
              </div>
            </div>
          `)}
          ${block('ARIA / 属性对照', '8 行 · 错误态只认 aria-invalid', `
            ${F.table(['状态', '选择器 / 属性'], ariaRows.map(([state, attr]) => [F.mono(state), F.mono(attr)]), { ariaLabel: 'ARIA 属性对照', density: 'compact' })}
          `)}
        </section>
      </div>
    </div>

    <div class="s9-us-foot" ${S9.attrI(10)}>
      ${F.note('设计板展示静态取值；产品页在运行时读取颜色与动效计算值。')}
      ${F.tag('STATIC')}
      ${F.tag('NO STORAGE', { tone: 'blue' })}
      ${F.tag('NO REQUEST')}
    </div>

    ${F.panel('', '', `
        <div class="s9-us-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['契约项', '内容', '来源 / 判定', '状态'], [
            [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名', 'crates/core/src/registry.rs · S9.ROUTES', F.badge('已登记', 'accent')],
            [F.mono('规范数据'), `8 原则 · 10 行 · ${totalTokens} tokens · 6 字阶 · 5 动效 · 84 图标 · 10 徽记`, 'pages/ui_spec/modern/data.rs · style/modern/tokens.css · kit_modern/icons.rs', F.badge('静态数据', 'accent')],
            [F.mono('组件实样'), `6 族 · ${totalExports} 个导出 · 10 个样张组`, 'crates/app/src/ui/ + 共享 gallery', F.badge('共享控件', 'accent')],
            [F.mono('运行时读数'), '颜色 / 动效的计算样式；图标的当前倍率与选中项', 'getComputedStyle · 页面内状态', F.badge('只读')],
            [F.mono('空态策略'), '图标搜索无结果时显示空态；其余常量恒非空', '不补 0 / 不补哈希值', F.badge('按现有空态')],
            [F.mono('写入边界'), '不写 URL · 不落盘 · 不发请求', '页面无存储调用', F.badge('只读')],
          ], { density: 'compact' })}
        </div>
        ${F.note('本板只改设计板的呈现；产品页 /ui-spec 的现代风实现、像素风分支与 e2e 均未改动。')}
      `, { attrs: `${S9.attrI(11)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', '设计板专用 · 产品页没有这一块') })}
  </div>`;
};
