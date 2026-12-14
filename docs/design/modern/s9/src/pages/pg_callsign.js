/* S9 CONSOLE · s9/src/pages/pg_callsign.js · 呼号知识（/callsign）页面级板
   功能基线：crates/app/src/pages/callsign/{callsign_structure, callsign_lookup, callsign_reference,
   dx_facts_block}.rs 与 crates/core/src/callsign.rs·callsign_insight.rs·dx_facts.rs：
   ① 结构示例 BG4XYZ + 实时解析 5 项；② 查询台本地解析 12 项 + 在线资料 5 项 + 5 个示例呼号；
   ③ DX 判读 5 项（方位距离 / 可靠度 / 晨昏圈 / 日志 / NEC 增益）；④ 4 张参考表 26 行 + 6 条规则 + 5 条用法；
   ⑤ CQ / ITU 分区地图与当前呼号高亮；⑥ 页尾相关主题 4 条，未登记自测（0 题）。
   本板按「呼号解剖台」重画；静态设计稿，不修改产品页面，不发请求、不写存储、不做假解析。
   示意读数：按 BG4XYZ + 本机网格 OM89 + 2026-12-13 13:00 UTC 快照，非本机真实读数。 */
S9.B.pg_callsign = () => {
  const contract = S9.routeDataContract('/callsign', 'operating');

  // crates/core/src/callsign.rs · CALLSIGN_STRUCTURE（5 行，逐字）
  const structureRows = [
    ['前缀', '国际电联分配的国家 / 地区代号：中国大陆为 B，台湾地区为 BM–BQ、BU–BX，香港为 VR，澳门为 XX9', 'B'],
    ['台站类别', '中国呼号第二位字母：一般业余台按 G、H、I、D、A、B、C、E、F、K、L 的顺序核发，J 为空间台，R 为中继台和信标台', 'G'],
    ['分区号', '中国呼号第三位数字 0–9，对应省区；其他国家的数字多表示国内划分区', '4'],
    ['后缀', '1–4 位字母（或字母与数字）；个人电台常见 2–3 位字母，1 位、4 位及带数字的由国家机构保留', 'XYZ'],
    ['斜杠后缀', '可选，表示操作方式（/P、/M、/QRP）或异地设台（/6）', '/P'],
  ];

  // crates/core/src/callsign.rs · STATION_TYPES（4 行，逐字）
  const stationRows = [
    ['BA–BI、BK、BL', '个人业余电台', '一般业余无线电台，省级机构按 G、H、I、D、A、B、C、E、F、K、L 的顺序依次核发，BG 最常见'],
    ['BJ', '空间电台', '空间业余无线电台使用，分区号固定为 1'],
    ['BR', '中继台 / 信标台', '业余中继台与业余信标台使用'],
    ['BS、BT、BY、BZ', '保留', '国家无线电管理机构保留；BY、BZ 旧时曾指配给集体台，现行规定没有这一用途'],
  ];

  // crates/core/src/callsign.rs · CALL_AREA_TABLE（10 行，逐字）
  const areaRows = [
    ['1', '北京', 'BG1XXX'],
    ['2', '黑龙江 · 吉林 · 辽宁', 'BG2XXX'],
    ['3', '天津 · 河北 · 内蒙古 · 山西', 'BG3XXX'],
    ['4', '上海 · 山东 · 江苏', 'BG4XXX'],
    ['5', '浙江 · 江西 · 福建', 'BG5XXX'],
    ['6', '安徽 · 河南 · 湖北', 'BG6XXX'],
    ['7', '湖南 · 广东 · 广西 · 海南', 'BG7XXX'],
    ['8', '四川 · 重庆 · 贵州 · 云南', 'BG8XXX'],
    ['9', '陕西 · 甘肃 · 宁夏 · 青海', 'BG9XXX'],
    ['0', '新疆 · 西藏', 'BG0XXX'],
  ];

  // crates/core/src/callsign.rs · SLASH_SUFFIXES（7 行，逐字）
  const slashRows = [
    ['/P', '便携操作（Portable，在临时地点设台）', 'BG4XYZ/P'],
    ['/M', '移动操作（Mobile，车载等移动中）', 'BG4XYZ/M'],
    ['/MM', '海上移动（Maritime Mobile）', 'BG4XYZ/MM'],
    ['/AM', '航空移动（Aeronautical Mobile）', 'BG4XYZ/AM'],
    ['/QRP', '低功率（CW ≤5W、SSB ≤10W）', 'BG4XYZ/QRP'],
    ['/QRO', '高功率', 'BG4XYZ/QRO'],
    ['/0–/9', '在其他分区操作（数字表示分区号）', 'BG4XYZ/6'],
  ];

  // crates/core/src/callsign.rs · CALLSIGN_RULES（6 条，逐字）
  const ruleRows = [
    '国际电联《无线电规则》第 19.68 款：业余呼号由前缀、一位数字和不超过 4 个字符的后缀组成，后缀末位必须是字母；前缀为 2 个字符，或 1 个字符（仅限字母 B、F、G、I、K、M、N、R、W）。业余台可以使用数字 0 和 1；特殊场合经主管部门批准，后缀可以更长（第 19.68A 款）。',
    '中国大陆呼号形如「B + 台站类别字母 + 分区数字 + 后缀」，常见 5–6 位，如 BG4XYZ。',
    '台湾地区用 BM–BQ、BU–BX，香港用 VR，澳门用 XX9，都不按中国大陆规则解析第二位字母。',
    '呼号里的数字在中国表示分区；日本 JA1–JA0、美国 W1–W0 等表示各自的国内划分区，含义不同。',
    '斜杠后缀只描述本次操作方式，不改变呼号归属；日志里应同时记录主呼号与后缀。',
    '擅自编制、使用业余无线电台呼号属于禁止行为，要依法承担责任（《业余无线电台管理办法》第四十三条）。',
  ];

  // crates/core/src/callsign.rs · CALLSIGN_TIPS（5 条，逐字）
  const tips = [
    ['离线', '本地解析完全离线：不联网也能查国家 / 地区、DXCC 实体、CQ / ITU 分区与稀有度。'],
    ['在线', '「在线查询」再补全姓名、QTH 与网格，数据来自 Callook（美加）与 HamQTH（国际），纯静态托管时不可用。'],
    ['分享', '在地址后加上 ?call=BA1XX 可分享查询结果，打开页面即自动发起一次在线查询。'],
    ['追台', '解析后可对照「DXCC 稀有度榜单」判断追台价值，或到「通联日志」录入该呼号。'],
    ['速查', '台站类别、分区号与斜杠后缀都能在本页表格里查到；全球前缀速查见「呼号前缀」页。'],
  ];

  const anatomy = [
    { role: 'prefix', label: '前缀 / PREFIX', ch: 'B', note: '国家 / 地区代号' },
    { role: 'class', label: '台站类别 / CLASS', ch: 'G', note: '一般业余台核发序' },
    { role: 'area', label: '分区 / AREA', ch: '4', note: '上海 · 山东 · 江苏' },
    { role: 'suffix', label: '后缀 / SUFFIX', ch: 'XYZ', note: '1–4 位字母' },
    { role: 'slash', label: '斜杠 / SLASH', ch: '—', note: '可选 · 操作方式 / 异地' },
  ];

  const parseRows = [
    ['国家 / 地区', '中国'],
    ['台站类别', '个人业余电台'],
    ['分区', '4 区（上海 · 山东 · 江苏）'],
    ['后缀', 'XYZ'],
    ['斜杠后缀', '—'],
  ];

  const identityRows = [
    ['国家 / 地区', '中国'],
    ['DXCC 实体', '#318 China'],
    ['大洲', '亚洲'],
    ['CQ / ITU 分区', 'CQ 24 / ITU 44'],
    ['稀有度', '常规实体'],
  ];
  const anatomyRows = [
    ['台站类别', '个人业余电台'],
    ['分区', '4 区（上海 · 山东 · 江苏）'],
    ['后缀', 'XYZ'],
    ['斜杠后缀', '—'],
  ];
  const relationRows = [
    ['我的通联记录', '3 次 · 最近 2026-12-01 12:34 UTC · 20m'],
    ['方位（从本台）', '258°'],
    ['距离（从本台）', '1373 km'],
  ];

  const reliability = [
    ['160m', 0], ['80m', 42], ['60m', 83], ['40m', 1], ['30m', 0],
    ['20m', 0], ['17m', 0], ['15m', 0], ['12m', 0], ['10m', 0],
  ];

  const kvRow = (label, value, extra = '') => `<div class="s9-cls-kv">
    <span class="s9-cls-kv-label">${label}</span>
    <span class="s9-cls-kv-value${extra ? ` ${extra}` : ''}">${value}</span>
  </div>`;

  const anatomySeg = (s) => `<div class="s9-cls-seg" data-role="${s.role}"${s.role === 'slash' ? ' data-empty="1"' : ''}>
    <span class="s9-label">${s.label}</span>
    <b class="s9-cls-seg-ch">${s.ch}</b>
    <span class="s9-cls-seg-note">${s.note}</span>
  </div>`;

  const structureRow = (r) => `<div class="s9-cls-structure-row">
    <span class="s9-cls-structure-part">${r[0]}</span>
    <p class="s9-cls-structure-rule">${r[1]}</p>
    <span class="s9-cls-structure-ex s9-mono">${r[2]}</span>
  </div>`;

  const stationRow = (r) => `<div class="s9-cls-station-row">
    <span class="s9-cls-station-letters s9-mono">${r[0]}</span>
    <div class="s9-cls-station-main"><b>${r[1]}</b><p>${r[2]}</p></div>
  </div>`;

  const areaCell = (r) => `<div class="s9-cls-area-cell">
    <span class="s9-cls-area-digit s9-mono">${r[0]}</span>
    <div class="s9-cls-area-main">
      <span class="s9-cls-area-regions">${r[1]}</span>
      <span class="s9-cls-area-ex s9-mono">${r[2]}</span>
    </div>
  </div>`;

  const slashRow = (r) => `<div class="s9-cls-slash-row">
    <span class="s9-cls-slash-token s9-mono">${r[0]}</span>
    <span class="s9-cls-slash-meaning">${r[1]}</span>
    <span class="s9-cls-slash-ex s9-mono">${r[2]}</span>
  </div>`;

  const ruleItem = (text, i) => `<div class="s9-cls-rule-row">
    <span class="s9-cls-rule-no s9-mono">${pad(i + 1)}</span>
    <p>${text}</p>
  </div>`;

  const tipRow = (t, i) => `<div class="s9-cls-tip-row">
    <span class="s9-cls-tip-no s9-mono">${pad(i + 1)}</span>
    <p>${t[1]}</p>
    ${F.tag(t[0], { tone: ['green', 'blue', 'gold', 'accent', 'blue'][i] || 'blue' })}
  </div>`;

  const bandChip = (b) => `<span class="s9-cls-band" data-band="${b[0]}" data-reliability="${b[1]}" data-hit="${b[1] > 0 ? '1' : '0'}">
    <b>${b[0]}</b><span class="s9-cls-band-pct s9-mono">${b[1]}%</span>
  </span>`;

  const stateCell = (n, key, title, body) => `<div class="s9-cls-state" data-state="${key}">
    <span class="s9-label">${n}</span>
    <b>${title}</b>
    <p>${body}</p>
  </div>`;

  const contractRows = [
    ['来源', contract.source],
    ['可得', contract.availability],
    ['空态', contract.empty],
    ['条目', contract.items.join(' / ')],
  ];

  return `
  ${F.frame('通联')}
  <div class="s9-page s9-cls">
    <div class="s9-cls-head" ${S9.attrI(1)}>
      <div class="s9-cls-head-main">
        <div class="s9-label">OPERATING / CALLSIGN ANATOMY</div>
        <h2 class="s9-h s9-cls-title">呼号知识</h2>
        <div class="s9-cls-sub">CALLSIGN LAB · 把一个呼号拆成前缀、类别、分区、后缀与斜杠，再把这次 DX 的判读摆在同一张台面上。结构、台站类别、分区、斜杠后缀与查询，一页看全。</div>
        <p class="s9-cls-scope">SCOPE：结构、查询与四张参考表离线可得；姓名 / QTH / 网格的在线补全要后端；分区地图是速查近似。本页不写日志、不改台站信息，也不替你做通联决定。</p>
      </div>
      <div class="s9-cls-head-side">
        ${F.tag('12 解析字段', { accent: true })}
        ${F.tag('26 表行', { tone: 'blue' })}
        ${F.tag('6 条规则', { tone: 'green' })}
        ${F.tag('5 项 DX 判读', { tone: 'gold' })}
      </div>
    </div>

    <div class="s9-cls-readouts" ${S9.attrI(2)}>
      ${F.readout('本地解析', '12', '项 · 离线可用')}
      ${F.readout('DXCC 前缀库', '340', '实体 · 内置')}
      ${F.readout('参考台账', '26', '行 · 4 张表')}
      ${F.readout('分区制式', '02', '套 · CQ 40 / ITU 90')}
    </div>

    ${F.panel('01 解剖条 / ANATOMY STRIP', '示例呼号 BG4XYZ · 前缀 → 类别 → 分区 → 后缀 → 斜杠', `
      <div class="s9-cls-anatomy">${anatomy.map(anatomySeg).join('')}</div>
      <p class="s9-cls-anatomy-note">${F.note('以「BG4XYZ」为例，中国业余电台呼号由四部分组成：')}<span class="s9-cls-demo">示例呼号 · 产品默认值</span></p>
      <div class="s9-cls-parse">
        <div class="s9-cls-parse-head">
          <label class="s9-field-label" for="cls-parse-input">输入呼号，解析各部分含义</label>
          <span class="s9-label">LIVE PARSE · 本地</span>
        </div>
        ${F.input({ id: 'cls-parse-input', value: 'BG4XYZ', className: 's9-input s9-cls-input s9-mono', extra: 'autocomplete="off" spellcheck="false"', ariaLabel: '输入呼号，解析各部分含义' })}
        <p class="s9-cls-parse-help">${F.note('输入即重算这 5 项，不联网；本板只画静态样本，不实现解析器。')}</p>
        <div class="s9-cls-parse-rows">${parseRows.map((r) => kvRow(r[0], r[1])).join('')}</div>
      </div>
    `, { attrs: S9.attrI(3) })}

    ${F.panel('02 解码台 / DECODE CONSOLE', '本地 12 项 · 在线资料 5 项 · 查询不写日志', `
      <div class="s9-cls-query">
        <div class="s9-cls-query-main">
          <label class="s9-field-label" for="cls-lookup-input">呼号解析与查询</label>
          <div class="s9-cls-query-row">
            ${F.input({ id: 'cls-lookup-input', value: 'BG4XYZ', className: 's9-input s9-cls-input s9-mono', extra: 'autocomplete="off" spellcheck="false"', ariaLabel: '呼号解析与查询' })}
            ${F.btn('在线查询', { variant: 'outline', small: true, noArrow: true })}
          </div>
          <p class="s9-cls-query-help">${F.note('输入呼号即时解析国家 / 地区、DXCC 实体、CQ / ITU 分区与稀有度；「在线查询」再补全姓名、QTH 与网格。')}</p>
        </div>
        <div class="s9-cls-examples">
          <span class="s9-label">示例呼号</span>
          <div class="s9-cls-example-row">${['BG4XYZ', 'JA1ABC', 'K1ZZ/QRP', 'P5ABC', 'BV9PAA'].map((x) => F.chip(x, { tag: 'span', sm: true })).join('')}</div>
        </div>
      </div>

      <div class="s9-cls-sample-bar">
        ${F.tag('示意样本', { tone: 'gold' })}
        <span>BG4XYZ · 本机网格 OM89 · 日志栏为示例状态；非本机真实读数。</span>
      </div>

      <div class="s9-cls-decode">
        <div class="s9-cls-decode-col">
          <div class="s9-cls-decode-title"><span class="s9-label">身份 / IDENTITY</span><b>05</b></div>
          ${identityRows.map((r) => kvRow(r[0], r[1])).join('')}
        </div>
        <div class="s9-cls-decode-col">
          <div class="s9-cls-decode-title"><span class="s9-label">结构 / ANATOMY</span><b>04</b></div>
          ${anatomyRows.map((r) => kvRow(r[0], r[1])).join('')}
        </div>
      </div>
      <div class="s9-cls-relation">
        <div class="s9-cls-decode-title"><span class="s9-label">关系 / RELATION</span><b>03</b></div>
        <div class="s9-cls-relation-grid">${relationRows.map((r) => kvRow(r[0], r[1])).join('')}</div>
      </div>

      <div class="s9-cls-online">
        <div class="s9-cls-online-head">
          <span class="s9-label">在线补全 / ONLINE</span>
          <span class="s9-note">姓名 · QTH · 网格 · 国家 · 数据来源</span>
        </div>
        <div class="s9-cls-online-grid">
          ${kvRow('国家', '中国')}
          ${kvRow('数据来源', 'DXCC')}
        </div>
        <p class="s9-cls-online-note">${F.iconSvg('info', { className: 's9-ico-inline' })} 该呼号暂无公开的操作员资料（上游只覆盖美加，其他国家 / 地区需在服务端配置 HamQTH 账号），此处仅按内置 DXCC 前缀库给出国家 / 地区。</p>
      </div>

      <p class="s9-cls-footnote">${F.note('本地解析依据内置的 340 个 DXCC 实体与前缀库，离线可用；在线资料来自 Callook / HamQTH 公开接口，仅显示电台的公开资料，不涉及隐私。')}</p>
      <p class="s9-cls-footnote">${F.note('未输入时只显示「输入呼号开始查询。」；在线失败只在结果区提示，本地解析不受影响。')}</p>
    `, { attrs: S9.attrI(4) })}

    ${F.panel('03 DX 判读 / VERDICT DESK', '5 项独立事实 · 缺输入就留空 · 不合成总分', `
      <div class="s9-cls-sample-bar">
        ${F.tag('示意读数', { tone: 'gold' })}
        <span>UTC 13:00 · 2026-12-13 · SSN 41 · 方位按实体中心粗定位；NEC 结果栏为示意值，本板不求解。</span>
      </div>
      <div class="s9-cls-dx">
        <div class="s9-cls-dx-row" data-testid="dxf-bearing">
          <span class="s9-cls-dx-label">方位与距离</span>
          <div class="s9-cls-dx-body">
            <b class="s9-cls-dx-value s9-mono">258° · 1373 km</b>
            <span class="s9-cls-dx-source">粗定位：按 DXCC 实体中心（China）</span>
          </div>
        </div>
        <div class="s9-cls-dx-row" data-testid="dxf-reliability">
          <span class="s9-cls-dx-label">这一小时的可靠度</span>
          <div class="s9-cls-dx-body">
            <div class="s9-cls-stamp s9-mono">UTC 13:00 · 2026-12-13 · SSN 41</div>
            <div class="s9-cls-bands">${reliability.map(bandChip).join('')}</div>
            <span class="s9-cls-dx-source">站内简化 foF2 模型 · 只给 HF 波段 · 仅供参考</span>
          </div>
        </div>
        <div class="s9-cls-dx-row" data-testid="dxf-terminator">
          <span class="s9-cls-dx-label">路径与晨昏圈</span>
          <div class="s9-cls-dx-body">
            <div class="s9-cls-dx-line">${F.tag('没有贴着晨昏圈', { tone: 'blue' })}<b>路径上只有 0% 的点离它不到 1500 km（最近 4262 km）</b></div>
            <span class="s9-cls-dx-source">至少一半路径点进入 1500 km 才算「贴着」；横穿一次不算</span>
          </div>
        </div>
        <div class="s9-cls-dx-row" data-testid="dxf-standing">
          <span class="s9-cls-dx-label">我的日志</span>
          <div class="s9-cls-dx-body">
            <b>这个 DXCC 实体联过了。</b>
            <span class="s9-cls-dx-source">这些波段还没联过该实体：20m 15m 10m</span>
            <span class="s9-cls-dx-source">这个呼号本人联过的波段：40m 30m（示例）</span>
          </div>
        </div>
        <div class="s9-cls-dx-row" data-testid="dxf-nec">
          <span class="s9-cls-dx-label">我的天线在该方位</span>
          <div class="s9-cls-dx-body">
            <div class="s9-cls-nec-row">
              <span class="s9-cls-select"><span class="s9-mono">Yagi 3el 20m</span>${F.iconSvg('chevron', { className: 's9-ico-inline' })}</span>
              ${F.btn('算该方位的增益', { variant: 'outline', small: true, noArrow: true })}
            </div>
            <b class="s9-cls-nec-result" data-gain="10.2" data-loss="1.4">Yagi 3el 20m（14.150 MHz）朝 258°：10.2 dBi，比这副天线的峰值低 1.4 dB</b>
            <span class="s9-cls-dx-source">示意结果 · 只算天线本身（含地面模型），取该方位全部仰角最大值；不计传播与功率</span>
          </div>
        </div>
      </div>
      <p class="s9-cls-footnote">${F.note('方位按 DXCC 实体中心算，属粗定位。可靠度是站内简化的 foF2 模型在这一个 UTC 小时的结果，只给 HF 波段，仅供参考。「贴着晨昏圈」指至少一半的路径点离晨昏圈不到 1500 km；横穿一次不算。新实体 / 新波段与 /dx-spots 用同一份判定。天线增益只算天线本身（含求解器的地面模型），取该方位全部仰角里的最大值，不计传播与功率；假设模型里 +X 指东、+Y 指北。')}</p>
    `, { attrs: S9.attrI(5) })}

    ${F.panel('04 参考台账 / REFERENCE ATLAS', '4 张表 26 行 + 6 条规则 · 原文逐字', `
      <div class="s9-cls-atlas-index">
        <span class="s9-label">INDEX</span>
        ${['结构 05', '类别 04', '分区 10', '斜杠 07', '规则 06'].map((x) => F.chip(x, { tag: 'span', sm: true })).join('')}
      </div>

      <div class="s9-cls-atlas-row">
        <div class="s9-cls-atlas-block">
          <div class="s9-cls-atlas-head"><span class="s9-label">A · 呼号结构</span><b class="s9-mono">05</b></div>
          ${structureRows.map(structureRow).join('')}
        </div>
        <div class="s9-cls-atlas-block">
          <div class="s9-cls-atlas-head"><span class="s9-label">B · 中国台站类别（第二位）</span><b class="s9-mono">04</b></div>
          ${stationRows.map(stationRow).join('')}
        </div>
      </div>

      <div class="s9-cls-atlas-row">
        <div class="s9-cls-atlas-block">
          <div class="s9-cls-atlas-head"><span class="s9-label">C · 中国呼号分区</span><b class="s9-mono">10</b></div>
          <div class="s9-cls-area-grid">${areaRows.map(areaCell).join('')}</div>
        </div>
        <div class="s9-cls-atlas-block">
          <div class="s9-cls-atlas-head"><span class="s9-label">D · 斜杠后缀</span><b class="s9-mono">07</b></div>
          ${slashRows.map(slashRow).join('')}
        </div>
      </div>

      <div class="s9-cls-rules">
        <div class="s9-cls-atlas-head"><span class="s9-label">E · 呼号规则</span><b class="s9-mono">06</b></div>
        ${ruleRows.map(ruleItem).join('')}
      </div>

      <div class="s9-cls-atlas-foot">
        ${F.note('全球前缀速查见')}
        ${F.btn('呼号前缀 →', { variant: 'outline', small: true, noArrow: true, act: 'go', board: 'pg_prefixes' })}
        <span class="s9-note">4 张表与 6 条规则均来自 core 原文；编号只表示阅读顺序，不新增规则。</span>
      </div>
    `, { attrs: S9.attrI(6) })}

    ${F.panel('05 分区地图 / ZONE OVERLAY', 'CQ 40 / ITU 90 · 高亮当前呼号所属实体', `
      <div class="s9-cls-map-head">
        <div class="s9-cls-map-modes" role="group" aria-label="分区制式">
          ${F.chip('CQ（40）', { tag: 'span', on: true })}
          ${F.chip('ITU（90）', { tag: 'span', on: false })}
        </div>
        <div class="s9-cls-map-current">
          <span class="s9-label">当前实体</span>
          <b class="s9-mono">中国 · 318</b>
          <span class="s9-cls-map-zones s9-mono">CQ 24 / ITU 44</span>
        </div>
      </div>
      <div class="s9-cls-map-wrap">
        <svg class="s9-cls-map" viewBox="0 0 720 300" role="img" aria-label="分区地图示意：高亮中国，CQ 24 / ITU 44；边界为速查近似">
          <defs>
            <pattern id="cls-map-grid" width="60" height="50" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V50" fill="none" class="s9-cls-map-grid-line"></path>
            </pattern>
          </defs>
          <rect width="720" height="300" class="s9-cls-map-bg"></rect>
          <rect width="720" height="300" fill="url(#cls-map-grid)"></rect>
          <g class="s9-cls-map-land">
            <path d="M70 60 150 45 190 70 170 95 140 100 120 130 95 120 80 90Z"></path>
            <path d="M150 160 185 155 195 185 180 235 160 255 150 220 140 190Z"></path>
            <path d="M330 60 380 50 400 65 385 85 350 90 330 78Z"></path>
            <path d="M340 100 400 95 420 125 405 175 380 205 355 185 345 145Z"></path>
            <path d="M400 55 560 40 620 65 610 95 560 110 520 105 490 130 450 120 420 95Z"></path>
            <path d="M470 120 500 120 490 150 475 160 465 135Z"></path>
            <path d="M585 200 635 195 650 220 625 240 590 232Z"></path>
            <path d="M220 30 260 25 270 50 240 65 220 50Z"></path>
            <path d="M300 45 315 42 318 55 305 58Z"></path>
            <path d="M600 92 612 86 618 98 606 104Z"></path>
          </g>
          <g class="s9-cls-map-highlight">
            <path d="M518 72 570 68 592 92 566 112 522 106Z"></path>
            <circle cx="564" cy="90" r="5"></circle>
            <circle cx="564" cy="90" r="12"></circle>
          </g>
          <g class="s9-cls-map-label">
            <text x="500" y="62">中国 · 318</text>
            <text x="628" y="86">CQ 24</text>
            <text x="20" y="290">90°S</text>
            <text x="20" y="20">90°N</text>
          </g>
          <line x1="0" y1="150" x2="720" y2="150" class="s9-cls-map-equator"></line>
        </svg>
        <div class="s9-cls-map-legend">
          <span><i data-tone="accent"></i>当前呼号所属实体</span>
          <span><i data-tone="land"></i>按每个 DXCC 实体的主分区着色</span>
          <span><i data-tone="line"></i>边界与国界不重合 · 速查近似</span>
        </div>
      </div>
      <p class="s9-cls-footnote">${F.note('按每个 DXCC 实体的主分区着色并高亮当前呼号所属实体；分区边界与国界不重合，此图为速查近似。')}
        ${F.btn('打开完整分区地图 →', { variant: 'outline', small: true, noArrow: true, act: 'go', board: 'pg_zone_map' })}
      </p>
    `, { attrs: S9.attrI(7) })}

    ${F.panel('06 用法与页尾 / PLAYBOOK & SHELL', '5 条用法 · 相关 4 条 · 自测 0 题', `
      <div class="s9-cls-tips">${tips.map(tipRow).join('')}</div>
      <div class="s9-cls-shell">
        <div class="s9-cls-shell-cell">
          <span class="s9-label">01 / 自测</span>
          <b>0 题 · 未登记</b>
          <p>/callsign 不在 topic_quiz::TOPIC_TOPS，页尾不出现自测块；不是加载失败，也不复制题干。</p>
        </div>
        <div class="s9-cls-shell-cell">
          <span class="s9-label">02 / 相关主题</span>
          <b>4 条 · 由外壳追加</b>
          <p>呼号前缀 · DXCC 稀有度 · DXCC 世界地图 · 网格定位；来自 related::RELATED['/callsign']，不新增第五条。</p>
        </div>
        <div class="s9-cls-shell-cell">
          <span class="s9-label">03 / 溯源</span>
          <b>— · 不画依据行</b>
          <p>CallsignPage 没有 ProvenanceNote；页尾不补「依据 / 核对日期」，站点页脚由外壳承担。</p>
        </div>
      </div>
    `, { attrs: S9.attrI(8) })}

    ${F.panel('状态矩阵 / STATES', '空态 · 识别 · 在线 · 缺网格 · 无设计', `
      <div class="s9-cls-states">
        ${stateCell('01 / EMPTY', 'empty', '未输入 · 空态', '02 只显示「输入呼号开始查询。」；03 DX 判读整块不出现；05 地图保持默认着色，不聚焦实体。')}
        ${stateCell('02 / CN', 'cn', '中国呼号 · 全解', 'B / G / 4 / XYZ 五段有值；12 项全部给出，日志 / 方位 / 距离为示例读数。')}
        ${stateCell('03 / INTL', 'intl', '非中国呼号 · 类别留空', 'JA1ABC：台站类别「—（非中国呼号）」，分区「—」，后缀 1ABC；不套用中国第二位字母规则。')}
        ${stateCell('04 / UNKNOWN', 'unknown', '未识别', '实体与 DXCC 显示「未识别」；03 给固定句「认不出这个呼号所属的 DXCC 实体，下面各项都无从判断。」')}
        ${stateCell('05 / ONLINE OK', 'online-ok', '在线补全 · 成功', '姓名 / QTH / 网格 / 国家 / 数据来源 五项按非空过滤显示；无公开资料提示按上游来源出现或消失。')}
        ${stateCell('06 / ONLINE FAIL', 'online-fail', '在线补全 · 失败', '只显示「在线资料暂不可用（呼号不存在，或未通过后端 dev-full / serve 访问）；本地解析结果不受影响。」')}
        ${stateCell('07 / NO GRID', 'no-grid', '缺本台网格', '方位行显示「先在台站信息里填网格」；距离「—」；可靠度、晨昏圈与 NEC 增益留空，不猜值；没取到太阳黑子数时可靠度给固定句。')}
        ${stateCell('08 / NO NEC', 'no-nec', '无已保存设计', '「没有已保存的 NEC 设计。去 NEC 页建一个」；设计解不出时给「这份设计解算不出来，没有结果。」；日志为空时另给「日志里还没有通联」。')}
      </div>
    `, { attrs: S9.attrI(9) })}

    ${F.panel('数据契约 / DATA CONTRACT', 'crates/core 静态表 + 本机日志 / 台站 + 可选 API', `
      <div class="s9-cls-contract">${contractRows.map(([k, v]) => `<div class="s9-cls-contract-row"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
      ${F.note(contract.note)}
      ${F.note('核心事实：12 项本地解析、4 张表 26 行、6 条规则、5 条用法均为 core 原文；DX 判读的方位 / 可靠度 / 晨昏圈 / 日志 / 增益由本机网格、日志与静态表派生，缺输入不补数。页尾自测未登记（0 题）、相关主题 4 条属于路由外壳。')}
    `, { attrs: S9.attrI(10) })}

    ${F.panel('版式与改版 / LAYOUT & DELTA', '旧 10 块卡 → 新 6 轨 · 同一批文字重排', `
      <div class="s9-cls-layouts">
        <div class="s9-cls-layout"><span class="s9-label">桌面 ≥ 1024</span><div class="s9-cls-layout-bar" data-cols="4"></div><p>读数 4 格；解剖条 5 段；解码台 2 栏；台账 7:5；地图横置。</p></div>
        <div class="s9-cls-layout"><span class="s9-label">平板 720–1023</span><div class="s9-cls-layout-bar" data-cols="2"></div><p>解剖条 2 行；解码台单栏；台账上下堆叠；分区格 2 列；页尾 2 格。</p></div>
        <div class="s9-cls-layout"><span class="s9-label">窄屏 &lt; 720</span><div class="s9-cls-layout-bar" data-cols="1"></div><p>全部单列；解剖条 1 段一行；分区格 2 列；360px 零横向溢出。</p></div>
      </div>
      <div class="s9-cls-delta">
        <div><span class="s9-label">旧 → 新</span><b>10 块同权卡 → 6 段有顺序的解剖台</b></div>
        <div><span class="s9-label">结构</span><b>示例 4 格 + 输入框 → 5 段解剖条 + 5 项读数</b></div>
        <div><span class="s9-label">查询</span><b>12 行 + DX 判读挤在一卡 → 解码台 + 独立判读台</b></div>
        <div><span class="s9-label">台账</span><b>4 张宽表 → 结构行 / 类别行 / 10 格分区 / 斜杠 chips</b></div>
        <div><span class="s9-label">地图</span><b>697px 大卡 → 紧凑覆盖图 + CQ/ITU 读数条</b></div>
        <div><span class="s9-label">页尾</span><b>无自测 → 明写 0 题 + 相关 4 条 + 无溯源</b></div>
      </div>
    `, { attrs: S9.attrI(11) })}
  </div>`;
};
