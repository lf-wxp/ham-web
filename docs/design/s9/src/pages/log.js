/* S9 CONSOLE · s9/src/pages/log.js · 逻辑模块见 docs/design/s9-console-design-structure.md
   通联日志 /log：QSO 录入 → 通联表 → QSL 状态 / 日志体检 / 野外激活 → 分布 / 奖状 / 实体 / 待回卡 / 网格。
   主表独占整行：ADIF 字段多，八列塞进 8fr 主栏时 QSL 与操作会被挤成两行。
   数据一律是示意样本：logbook 默认为空，本板不预置业务读数。 */
S9.B.log = () => {
  // 四色 QSL 档位：未寄出 / 已寄出 / 电子确认 / 纸质已收（与产品 qsl_status 同口径）。
  const qslOf = (kind) => ({
    none: F.tag('未寄出'),
    sent: F.tag('已寄出·卡片局', { tone: 'accent' }),
    lotw: F.tag('LoTW 已确认', { tone: 'blue' }),
    paper: F.tag('QSL 已收到', { tone: 'green' }),
  }[kind]);
  const rowAct = `${F.btn('编辑', { xs: true, variant: 'ghost', noArrow: true })}${F.btn('删除', { xs: true, variant: 'ghost', noArrow: true })}`;
  // 八列：日期与时间同格、网格挂呼号、波段跟频率。
  const rows = [
    ['12-07 08:42', 'JA1ABC<span class="s9-note s9-mono"> PM95</span>', '14.200<span class="s9-note"> 20m</span>', 'SSB', '59/59', '20m OPEN', qslOf('paper'), rowAct],
    ['12-07 08:31', 'K3XYZ<span class="s9-note s9-mono"> FM18</span>', '21.050<span class="s9-note"> 15m</span>', 'CW', '579/559', 'DX · NA', qslOf('sent'), rowAct],
    ['12-07 08:17', 'DL9HQ<span class="s9-note s9-mono"> JO31</span>', '7.074<span class="s9-note"> 40m</span>', 'FT8', '+02/−11', 'PSKR REPORT', qslOf('lotw'), rowAct],
    ['12-06 07:58', 'BA4ST<span class="s9-note s9-mono"> PM01</span>', '14.180<span class="s9-note"> 20m</span>', 'SSB', '59+20/59', '本地中继', qslOf('none'), rowAct],
    ['12-05 22:10', 'VK2DX<span class="s9-note s9-mono"> QF56</span>', '3.573<span class="s9-note"> 80m</span>', 'FT8', '−05/−12', '—', qslOf('none'), rowAct],
    ['12-04 13:20', 'PY2ZZ<span class="s9-note s9-mono"> GG66</span>', '28.500<span class="s9-note"> 10m</span>', 'SSB', '59/57', 'SPORADIC E', qslOf('paper'), rowAct],
  ];
  // 分布 / 奖状共用「轨道 + 读数」几何；放进 F.table 的单元格，静态读数不假装可点。
  // 分布条的宽度是「占本表合计」（不是组内最大值），右侧给百分数；与产品实现同口径。
  const bar = (n, total) => {
    const pct = total ? Math.round(Number(n) / total * 100) : 0;
    return `<span style="display:flex;align-items:center;gap:8px"><span class="s9-cat-track" style="display:block;flex:1;min-width:120px"><i class="s9-cat-fill" style="width:${pct}%"></i></span><span class="s9-mono s9-note" style="min-width:32px;text-align:right">${pct}%</span></span>`;
  };
  const awardBar = (n, target) => `<span class="s9-cat-track" style="display: block; min-width: 120px"><i class="s9-cat-fill" style="width: ${Math.round(n / target * 100)}%"></i></span>`;
  const pendingRow = (call, detail, channel) => `<li style="display: grid; grid-template-columns: 96px 1fr auto; align-items: center; gap: 10px; padding: 5px 0; border-bottom: 1px solid var(--line)">
    <span class="s9-mono">${call}</span>
    <span class="s9-note">${detail}</span>
    ${F.label(channel)}
  </li>`;
  const qslRow = (label, value, note) => `<div class="s9-spread" style="padding: 5px 0; border-bottom: 1px solid var(--line)">
    <span>${label}</span><span class="s9-mono" style="font-size: 15px">${value}</span><span class="s9-note">${note}</span>
  </div>`;

  return `
  ${F.frame('')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)} style="flex-wrap: wrap">
      <div>
        <div class="s9-spread" style="gap: 10px; justify-content: flex-start">
          <h2 class="s9-h" style="font-size: 26px">通联日志 / QSO LOG</h2>
          ${F.tag('LOGBOOK', { tone: 'accent' })}
          ${F.tag('LOCAL')}
        </div>
        <div class="s9-note">在线记录 · 本地保存 · ADIF / CSV 导入导出 · 按 UTC 倒序；logbook 默认为空，不预置 QSO。</div>
      </div>
      <div class="s9-row" style="gap: 6px">
        ${F.btn('导出 ADIF', { act: 'print', variant: 'accent', tx: 1 })}
        ${F.btn('导出 CSV', { act: 'print', small: true, noArrow: true })}
      </div>
    </div>

    <div class="s9-row" ${S9.attrI(2)} style="gap: 6px; flex-wrap: wrap">
      ${F.btn('打印 QSL 标签', { act: 'go', board: 'pg_qsl_labels', small: true })}
      ${F.btn('导入 ADIF', { small: true, noArrow: true })}
      ${F.btn('同步 QSL', { small: true, noArrow: true })}
      ${F.btn('标记已上传 LoTW（2）', { small: true, noArrow: true })}
      ${F.note('导入会按呼号 + 日期 + 时间 + 波段 + 模式去重；LoTW 确认由「同步 QSL」回写。')}
    </div>

    <div class="s9-panel" ${S9.attrI(3)}>
      ${F.panelHead('概览 / OVERVIEW', '统计范围 · 全部台站 · 128 条')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-spread" style="flex-wrap: wrap">
          <div class="s9-row" style="gap: 8px">
            ${F.label('统计范围')}
            ${F.select({ id: 'log-scope', label: '统计范围', value: '全部', options: ['全部', '按台站 · 固定台', '按台站 · 车载', '按操作员 · BG4XXX'] })}
          </div>
          ${F.note('口径与 /stats · /dxcc-map · /report 共享；换台站只影响之后的统计与新通联。')}
        </div>
        <div class="s9-log-stats">
          ${F.stat(128, '通联总数', 'QSO')}
          ${F.stat(96, '不同呼号', 'CALL')}
          ${F.stat(42, 'DXCC 实体', 'DXCC')}
          ${F.stat(54, 'QSL 已确认', 'QSL')}
        </div>
      </div>
    </div>

    <div class="s9-panel" ${S9.attrI(4)}>
      <div class="s9-panel-head">
        <span class="s9-panel-title">QSO LOG / 通联记录</span>
        <span class="s9-panel-meta s9-label" style="display: flex; align-items: center; gap: 8px">
          按 UTC 倒序 · 第 1 / 3 页
          ${F.btn('清空', { xs: true, variant: 'ghost', noArrow: true })}
        </span>
      </div>
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="gap: 6px; flex-wrap: wrap">
          <div style="flex: 1 1 260px; min-width: 220px">${F.input({ id: 'log-q', placeholder: '搜索呼号 / 姓名 / QTH / 网格 / 备注', ariaLabel: '搜索通联' })}</div>
          ${F.select({ id: 'log-band-f', label: '波段筛选', value: '全部波段', options: ['全部波段', '20m', '40m', '15m', '10m', '80m'] })}
          ${F.select({ id: 'log-mode-f', label: '模式筛选', value: '全部模式', options: ['全部模式', 'SSB', 'CW', 'FT8', 'FM'] })}
          ${F.select({ id: 'log-qsl-f', label: 'QSL 筛选', value: '全部 QSL', options: ['全部 QSL', '未寄出', '已寄出', '电子已确认', 'QSL 已收到'] })}
        </div>
        ${F.table([
          { text: 'UTC', attrs: 'style="width: 92px; white-space: nowrap"' },
          { text: '呼号', attrs: 'style="width: 120px; white-space: nowrap"' },
          { text: '频率', attrs: 'style="width: 96px; white-space: nowrap"' },
          { text: '模式', attrs: 'style="width: 60px; white-space: nowrap"' },
          { text: 'RST', attrs: 'style="width: 76px; white-space: nowrap"' },
          { text: '备注', attrs: 'style="white-space: nowrap"' },
          { text: 'QSL', attrs: 'style="width: 124px; white-space: nowrap"' },
          { text: '操作', attrs: 'style="width: 112px; white-space: nowrap"' },
        ], rows, { density: 'compact', monoCols: [2, 4] })}
        <div class="s9-spread">
          <span class="s9-mono s9-note">共 128 条 · 第 1 / 3 页 · 每页 50 行</span>
          ${F.pager(1, 3)}
        </div>
        ${F.note('示意样本 · 非业务读数；QSL 四色 = 未寄出 / 已寄出 / 电子确认 / 纸质已收；窄屏表格可左右滑动。')}
      </div>
    </div>

    <div class="s9-cols" style="--cols: repeat(3, 1fr)" ${S9.attrI(5)}>
      <div class="s9-panel">${F.panelHead('本台信息 / STATION', '多台站 · ADIF MY_*')}
        <div class="s9-panel-body s9-stack">
          <div class="s9-row" style="gap: 6px">
            ${F.tabs(['固定台', '车载', 'POTA'], { act: 'kit-tab', active: 0, ariaLabel: '当前台站' })}
            <span class="s9-row" style="gap: 6px; margin-left: auto">
              ${F.btn('新增台站', { xs: true, noArrow: true })}
              ${F.btn('删除', { xs: true, variant: 'danger', noArrow: true })}
            </span>
          </div>
          <div class="s9-cols" style="--cols: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px">
            ${F.field({ id: 'log-st-label', label: '档案名', value: '固定台' })}
            ${F.field({ id: 'log-st-call', label: '本台呼号', value: 'BG4XXX' })}
            ${F.field({ id: 'log-st-op', label: '操作员', value: 'BG4XXX' })}
            ${F.field({ id: 'log-st-grid', label: '本台网格', value: 'OM89EW' })}
            ${F.field({ id: 'log-st-rig', label: '设备', value: 'FT-710' })}
            ${F.field({ id: 'log-st-ant', label: '天线', value: 'DP 20m' })}
          </div>
          <div class="s9-spread" style="flex-wrap: wrap">
            ${F.note('当前台站名下 96 条通联')}
            ${F.btn('保存台站档案', { variant: 'accent', small: true })}
          </div>
          ${F.note('按每条记录自己的台站写入 STATION_CALLSIGN / OPERATOR / MY_GRIDSQUARE；切换台站不影响历史记录。')}
        </div>
      </div>

      <div class="s9-panel">${F.panelHead('QSL 状态 / QSL', '待回卡 · 同步 · 标签')}
        <div class="s9-panel-body s9-stack">
          ${qslRow('待回卡', '12', '已寄未确认')}
          ${qslRow('已寄出', '31', '卡片局 / 直寄')}
          ${qslRow('已确认', '54', '纸卡 / LoTW / eQSL / QRZ')}
          <div class="s9-qsl" data-earned="1" style="padding: 12px">
            <div class="s9-spread"><span class="s9-qsl-call" style="font-size: 17px">TO JA1ABC</span>${F.label('2026-11-02')}</div>
            <div class="s9-qsl-mark" style="height: 28px"></div>
            <div class="s9-row" style="justify-content: space-between">${F.label('14.200 MHz · SSB')}${F.label('599 · PM95')}</div>
          </div>
          <div class="s9-row">
            ${F.btn('同步 QSL', { variant: 'outline', small: true })}
            ${F.btn('打印 QSL 标签', { act: 'go', board: 'pg_qsl_labels', small: true, noArrow: true })}
          </div>
          ${F.note('报告来源：LoTW / eQSL / Club Log / QRZ / 手抄清单；只采纳所选渠道的确认字段，不点「应用确认」不改日志。')}
        </div>
      </div>

      ${F.panel('日志体检 / HEALTH', '2 处问题 · 可修 1', `
        <ul style="list-style: none; padding: 0; margin: 0; display: grid; gap: 8px">
          <li class="s9-spread" style="flex-wrap: wrap"><span>波段与频率不符（1）</span><span class="s9-mono s9-note" style="white-space: nowrap">14.000 → 20m</span>${F.btn('修正（1）', { xs: true, variant: 'outline', noArrow: true })}</li>
          <li class="s9-spread" style="flex-wrap: wrap"><span>缺对方网格（1）</span><span class="s9-note">不自动修 · 不拿实体中心猜网格</span></li>
        </ul>
        <div class="s9-spread" style="flex-wrap: wrap">
          ${F.note('每类最多列 5 条明细，其余只报总数。')}
          ${F.btn('一键修正 1 处', { variant: 'outline', small: true })}
        </div>
        ${F.badge('通过时显示「体检通过」', 'green')}
      `)}
    </div>

    <div class="s9-panel" ${S9.attrI(6)}>
      ${F.panelHead('QSO ENTRY / 添加通联记录', 'UTC · ADIF 字段 · 保存后挂影像 / 录音')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-ds-tile" style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
          ${F.label('电台 CAT')}
          <div style="flex: 1 1 200px; min-width: 0">${F.select({ id: 'log-cat', label: '电台型号', value: 'Kenwood / Elecraft / 新款 Yaesu', options: ['Kenwood / Elecraft / 新款 Yaesu', 'Yaesu 旧款', 'Icom CI-V', '不限 / 手动输入'] })}</div>
          <div style="flex: 0 0 auto">${F.select({ id: 'log-baud', label: '波特率', value: '9600 bps', options: ['4800 bps', '9600 bps', '19200 bps', '38400 bps'] })}</div>
          ${F.btn('连接电台', { variant: 'outline', small: true })}
        </div>
        ${F.note('连接后自动回填频率与模式（Web Serial）；不支持的浏览器隐藏这一行，手动填写不受影响。')}

        <div class="s9-cols" style="--cols: repeat(4, minmax(0, 1fr)); gap: 10px">
          ${F.field({ id: 'log-date', label: '日期（UTC）', type: 'date', value: '2026-12-07' })}
          ${F.field({ id: 'log-time', label: '时间（UTC）', value: '08:42' })}
          ${F.field({ id: 'log-freq', label: '频率（MHz）', value: '14.200' })}
          ${F.field({ id: 'log-mode', label: '模式', control: F.select({ id: 'log-mode', label: '模式', value: 'SSB', options: ['SSB', 'CW', 'FT8', 'FT4', 'FM', 'RTTY', 'PSK31', 'DMR', '其他'] }) })}
          ${F.field({ id: 'log-call-in', label: '对方呼号 *', headExtra: '必填', control: `<div class="s9-row" style="gap: 6px; flex-wrap: nowrap">${F.input({ id: 'log-call-in', value: 'JA1ABC', ariaLabel: '对方呼号', extra: 'style="flex: 1 1 auto; min-width: 0"' })}${F.btn('查询', { variant: 'outline', small: true, noArrow: true })}</div>` })}
          ${F.field({ id: 'log-rst-s', label: '信号报告（发 RST_SENT）', value: '59' })}
          ${F.field({ id: 'log-rst-r', label: '信号报告（收 RST_RCVD）', value: '59' })}
          ${F.field({ id: 'log-grid', label: '对方网格', value: 'PM95' })}
          ${F.field({ id: 'log-name', label: '对方姓名', value: 'Taro' })}
          ${F.field({ id: 'log-qth', label: '对方 QTH', value: 'Tokyo' })}
          ${F.field({ id: 'log-remark', label: '备注', value: '20m OPEN' })}
          ${F.field({ id: 'log-via', label: 'QSL 寄出方式', control: F.select({ id: 'log-via', label: 'QSL 寄出方式', value: '直寄', options: ['未寄出', '卡片局', '直寄'] }) })}
        </div>

        <div class="s9-ds-tile" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px">
          ${F.label('呼号提示')}
          <span class="s9-mono" style="flex: 1 1 160px; min-width: 0">日本（AS · CQ 25 · ITU 45）· 约 1,850 km · 方位 96°（东）</span>
          <span class="s9-row" style="gap: 6px; flex: 0 0 auto">${F.badge('新 DXCC', 'accent')}${F.badge('该实体新波段', 'green')}</span>
        </div>
        ${F.note('已通联 3 次，最近 2026-11-28；重复 = 同波段同模式已联过。')}

        <div class="s9-row" style="gap: 14px; flex-wrap: wrap">
          ${F.choice('QSL 已收到', { state: 'on' })}
          ${F.choice('LoTW 已上传')}
          ${F.choice('LoTW 已确认')}
          ${F.choice('QRZ 已确认')}
          ${F.choice('eQSL 已寄出')}
          ${F.choice('eQSL 已确认')}
        </div>

        <div class="s9-cols" style="--cols: 1fr 1fr; gap: 10px">
          ${F.tile('卡片影像', '—', '保存这条通联后即可上传扫描件 · 只存本机')}
          ${F.tile('通联录音', '—', '保存后挂录音 · 站内录音或选文件 · 不上传不同步')}
        </div>

        ${F.btn('更多字段：功率、结束时间、卫星 / 传播方式、SOTA / POTA、CQ / ITU 分区', { act: 'fold-toggle', data: { target: 'log-more' }, small: true, extra: 'aria-expanded="false" style="width: 100%; height: auto; min-height: 30px; padding-block: 6px; justify-content: space-between; text-align: left; white-space: normal"' })}
        <div id="log-more" hidden>
        <div class="s9-cols" style="--cols: repeat(4, minmax(0, 1fr)); gap: 10px">
          ${F.field({ id: 'log-pwr', label: '功率（W，TX_PWR）', value: '100' })}
          ${F.field({ id: 'log-op', label: '操作员', value: 'BG4XXX' })}
          ${F.field({ id: 'log-station', label: '归属台站（多台站时）', control: F.select({ id: 'log-station', label: '归属台站', value: '固定台', options: ['固定台', '车载', 'POTA'] }) })}
          ${F.field({ id: 'log-off', label: '结束时间（UTC）', value: '08:45' })}
          ${F.field({ id: 'log-prop', label: '传播方式（PROP_MODE）', control: F.select({ id: 'log-prop', label: '传播方式', value: '无', options: ['无', 'ES', 'TR', 'SAT', 'EME', 'MS', 'AUR', 'ION'] }) })}
          ${F.field({ id: 'log-sat', label: '卫星（SAT_NAME）', value: 'SO-50' })}
          ${F.field({ id: 'log-sota', label: '我的 SOTA 山峰（MY_SOTA_REF）', value: 'BY/BJ-001' })}
          ${F.field({ id: 'log-pota', label: '我的 POTA 公园（MY_POTA_REF）', value: 'CN-0001' })}
          ${F.field({ id: 'log-csota', label: '对方的 SOTA 山峰（SOTA_REF）', value: '—' })}
          ${F.field({ id: 'log-cpota', label: '对方的 POTA 公园（POTA_REF）', value: '—' })}
          ${F.field({ id: 'log-cqz', label: 'CQ 分区（留空自动）', value: '25' })}
          ${F.field({ id: 'log-ituz', label: 'ITU 分区（留空自动）', value: '45' })}
        </div>
        </div>

        <div class="s9-spread" style="justify-content: flex-start">
          ${F.btn('添加记录', { variant: 'accent', tx: 1 })}
          ${F.btn('取消', { variant: 'ghost', small: true })}
          ${F.note('编辑时按钮变为「保存修改」；影像与录音按记录 id 关联，新记录保存后才可上传。')}
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(7)}>
      <div class="s9-panel">${F.panelHead('分布 / DISTRIBUTION', '按模式 · 按波段 · 与概览同口径')}
        <div class="s9-panel-body">
          <div class="s9-cols" style="--cols: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px">
            <div class="s9-stack" style="gap: 6px">
              ${F.label('按模式 / MODE')}
              ${F.table(['模式', '条数', '占比'], [['SSB', '42', bar('42', 124)], ['FT8', '31', bar('31', 124)], ['CW', '28', bar('28', 124)], ['FM', '15', bar('15', 124)], ['RTTY', '8', bar('8', 124)]], { density: 'compact', numCols: [1] })}
            </div>
            <div class="s9-stack" style="gap: 6px">
              ${F.label('按波段 / BAND')}
              ${F.table(['波段', '条数', '占比'], [['20m', '38', bar('38', 120)], ['40m', '30', bar('30', 120)], ['15m', '22', bar('22', 120)], ['10m', '18', bar('18', 120)], ['80m', '12', bar('12', 120)]], { density: 'compact', numCols: [1] })}
            </div>
          </div>
        </div>
      </div>

      ${F.panel('野外激活导出 / SOTA · POTA', '按 UTC 日各一个文件', `
        <div class="s9-row">${F.chips(['POTA', 'SOTA'], { act: 'kit-chip', sm: true, active: 0 })}</div>
        ${F.field({ id: 'log-act-ref', label: '我的公园编号（POTA）', value: 'CN-0123' })}
        <div class="s9-spread">
          ${F.note('日志里出现过：CN-0123 · 4 条')}
          ${F.btn('生成提交文件', { variant: 'outline', small: true })}
        </div>
        ${F.note('SOTA 出 CSV V2、POTA 出 ADIF；不足 10 个通联通常不计为有效激活；编号只校验格式，不查是否真实存在。')}
      `)}
    </div>

    <div class="s9-panel" ${S9.attrI(8)}>
      ${F.panelHead('奖状进度 / AWARDS', 'DXCC / WAZ / WAC / VUCC / WPX / WAS / IOTA')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-spread" style="flex-wrap: wrap">
          <div class="s9-row" role="radiogroup" aria-label="奖状统计口径" style="gap: 14px">
            ${F.choice('已通联', { kind: 'radio', state: 'on' })}
            ${F.choice('已确认（QSL）', { kind: 'radio' })}
          </div>
          ${F.label('口径跟随统计范围')}
        </div>
        ${F.table(['奖状', '进度', '通联 / 目标'], [['DXCC', awardBar(42, 100), '42 / 100'], ['WAZ', awardBar(26, 40), '26 / 40'], ['WAC', awardBar(5, 6), '5 / 6'], ['VUCC 6m', awardBar(64, 100), '64 / 100'], ['WPX', awardBar(158, 400), '158 / 400'], ['WAS', awardBar(31, 50), '31 / 50'], ['IOTA', awardBar(12, 100), '12 / 100']], { density: 'compact', numCols: [2] })}
        <div class="s9-ds-tile">
          ${F.label('冲刺建议')}
          <div>距 DXCC 还差 <b class="s9-mono">58</b> 个实体 · 20m 上还有 31 个未通联 · WAZ 还差 14 区；越靠前越接近达标，优先冲刺。</div>
        </div>
        <div class="s9-spread">
          ${F.note('未填 CQ / ITU 的记录按实体主分区估算，跨分区国家可能不准；VUCC 按 6m 及以上的 4 位网格统计。')}
          ${F.btn('DXCC 申请记录表（42 条）', { act: 'fold-toggle', data: { target: 'log-apply' }, small: true, extra: 'aria-expanded="false"' })}
        </div>
        <div id="log-apply" hidden>
          <div class="s9-stack" style="gap: 8px">
            ${F.table(['实体', '代表通联', '确认'], [['日本', 'JA1ABC · 2026-12-07 · 20m', 'LoTW'], ['美国', 'K3XYZ · 2026-12-07 · 15m', '尚未确认'], ['德国', 'DL9HQ · 2026-12-07 · 40m', 'eQSL']], { density: 'compact' })}
            ${F.note('每个实体取一条代表通联（已确认优先）；ARRL 在线申请没有公开的上传格式，本站不编造。')}
          </div>
        </div>
      </div>
    </div>

    <div class="s9-cols" style="--cols: 1fr 1fr" ${S9.attrI(9)}>
      ${F.panel('DXCC 实体 / ENTITIES', '已通联 42 个', `
        <div class="s9-row" style="gap: 6px">
          ${F.chips(['日本 14', '美国 22', '德国 9', '俄罗斯 8', '澳大利亚 6', '加拿大 5', '巴西 4', '英国 4', '法国 3', '意大利 3'], { tag: 'span', sm: true, active: -1 })}
        </div>
        ${F.note('按呼号前缀识别；日志里没有识别出的实体不猜。')}
      `)}
      ${F.panel('待确认 QSL / PENDING', '12 张待回', `
        <ul style="list-style: none; padding: 0; margin: 0">
          ${pendingRow('JA1XYZ', '12-07 · 15m · CW', 'LoTW')}
          ${pendingRow('DL2ABC', '12-06 · 20m · SSB', '卡片局')}
          ${pendingRow('K1TTT', '12-04 · 40m · FT8', 'eQSL')}
          ${pendingRow('VK3XX', '12-02 · 10m · SSB', '直寄')}
        </ul>
        ${F.btn('显示全部 12 条', { xs: true, variant: 'ghost', noArrow: true })}
      `)}
    </div>

    <div class="s9-panel" ${S9.attrI(10)}>
      ${F.panelHead('网格地图 / GRID MAP', 'MAIDENHEAD · 已通联 18 个网格 · 28 条未绘制')}
      <div class="s9-panel-body s9-stack">
        <div class="s9-row" style="gap: 6px; flex-wrap: wrap">
          ${F.select({ id: 'log-map-band', label: '地图波段', value: '全部波段', options: ['全部波段', '20m', '40m', '15m', '10m'] })}
          ${F.select({ id: 'log-map-mode', label: '地图模式', value: '全部模式', options: ['全部模式', 'SSB', 'CW', 'FT8'] })}
          ${F.switch('log-grayline', 1, '灰线关', '灰线开')}
          ${F.btn('复位视图', { xs: true, variant: 'ghost', noArrow: true })}
        </div>
        <div class="s9-map">
          <svg viewBox="0 0 640 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <path d="M0 170 C 90 120, 150 190, 240 140 S 380 80, 470 130 S 580 170, 640 110" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".6" vector-effect="non-scaling-stroke"></path>
            <path d="M0 190 C 110 150, 170 210, 260 160 S 400 100, 490 150 S 590 190, 640 130" fill="none" stroke="var(--line-strong)" stroke-width="1" vector-effect="non-scaling-stroke"></path>
            <path d="M0 60 H640 M0 115 H640 M80 0 V230 M240 0 V230 M400 0 V230 M560 0 V230" stroke="var(--line)" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"></path>
            <ellipse cx="300" cy="120" rx="230" ry="78" fill="var(--blue-grid-soft)" stroke="var(--line-strong)" stroke-width="1" vector-effect="non-scaling-stroke"></ellipse>
            <circle class="s9-map-pin" cx="470" cy="98" r="3.5"><title>本台网格 OM89EW</title></circle>
            <circle class="s9-map-pin" cx="486" cy="88" r="2.5"></circle>
            <circle class="s9-map-pin" cx="120" cy="72" r="2.5"></circle>
            <circle class="s9-map-pin" cx="330" cy="96" r="2.5"></circle>
            <circle class="s9-map-pin" cx="540" cy="140" r="2.5"></circle>
            <circle class="s9-map-pin" cx="200" cy="150" r="2.5"></circle>
            <circle class="s9-map-pin" cx="418" cy="60" r="2.5"></circle>
            <text x="480" y="92" font-size="5.5" fill="var(--muted)" font-family="var(--font-mono)">本台网格</text>
            <text x="12" y="20" font-size="5.5" fill="var(--muted)" font-family="var(--font-mono)">GRID / MAIDENHEAD · 等距投影 · 6 个示意点</text>
          </svg>
        </div>
        <div class="s9-spread">
          ${F.label('通联最多 square：PM95（12 条）')}
          ${F.label('点击 field / square 展开明细 · 滚轮缩放 · 拖拽平移')}
        </div>
      </div>
    </div>

    <div class="s9-note" ${S9.attrI(11)}>字段口径：QSO = logbook（ADIF 字段）；本台信息 = 台站档案，每条通联按自己的台站写入 STATION_CALLSIGN / OPERATOR / MY_GRIDSQUARE；概览 / 分布 / 奖状由日志现算；网格读 GRIDSQUARE；野外激活导出为本地生成文件；QSL 同步只采纳所选渠道的确认字段，不点「应用确认」不改日志。本板为示意样本，不预置业务读数。</div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(12)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-OPS', '通联记录族 · 30 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '读数概览 → 通联表 → 身份 / QSL / 体检三件套 → 录入表单 → 派生统计'], ['组件规范', 'F.stat · F.table · F.field · F.tile · F.tag · F.pager · F.choice'], ['差异清单', 'QSL 四色状态、ADIF 字段集、奖状申请；`/log` 覆盖通联记录的代表页。'], ['覆盖路由', '30 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；28 张页面级 + 158 张路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
