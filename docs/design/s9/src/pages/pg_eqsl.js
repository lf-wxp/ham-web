/* S9 CONSOLE · s9/src/pages/pg_eqsl.js · 电子 QSL（/eqsl）
   功能基线：crates/core/src/eqsl.rs 的 4 家服务 / 6 步 LoTW 上传 / 5 条 Station Location 字段 /
   5 条 LoTW 边界 / 3 条说明要点；台站字段由 logbook::StationInfo + dxcc 派生，未填全时给空态。
   本板按「确认链路台」重画；静态设计稿，不修改产品页面，不代签、不上传、不导出。 */
S9.B.pg_eqsl = () => {
  const contract = S9.routeDataContract('/eqsl', 'operating');

  const services = [
    { n: '01', name: 'LoTW', type: 'ARRL 维护，数字签名日志', body: 'DXCC 等奖状的主要确认方式，需 TQSL 证书签名上传。', tag: '奖状主通道', tone: 'accent' },
    { n: '02', name: 'eQSL', type: '电子 QSL 卡片', body: '电子卡片交换，与纸质 QSL 类似。', tag: '卡片交换' },
    { n: '03', name: 'QRZ Logbook', type: 'QRZ.com 日志', body: '在线日志与 QSL 管理，社区广泛使用。', tag: '在线日志' },
    { n: '04', name: 'Club Log', type: '日志分析平台', body: '传播分析、稀有台需求匹配与 OQRS 卡片请求。', tag: '分析与 OQRS' },
  ];

  const steps = [
    { n: '01', lane: 'ARRL · TQSL', title: '申请呼号证书', body: '在 ARRL 的 LoTW 网站用呼号登录、申请 Callsign Certificate，收到 .tq6 邮件后导入 TQSL。证书有有效期，换呼号或到期都要重新申请。' },
    { n: '02', lane: 'TQSL', title: '在 TQSL 里建立 Station Location', body: '填写呼号、DXCC 实体、CQ / ITU 分区与网格。这里填错不会报错，但会让 QSO 在 LoTW 判为「不匹配」—— 报给 LoTW 的分区以它为准。' },
    { n: '03', lane: '本站 · 导出', title: '从本站导出 ADIF', body: '通联日志页点「导出 ADIF」，得到整库的 .adi 文件。LoTW 按「呼号 + 日期 + 时间 + 波段 + 模式」匹配，所以本地时间差几分钟也会对不上，导出前值得核对一遍。' },
    { n: '04', lane: 'TQSL · 本机', title: '用 TQSL 签名', body: '在 TQSL 里选 Sign and upload（或 Sign a log file）→ 选中刚导出的 .adi 与对应的 Station Location，生成签名后的 .tq8 文件。签名在你自己电脑上完成，私钥不出本机。' },
    { n: '05', lane: 'TQSL · LoTW', title: '上传 .tq8', body: 'TQSL 可以直接上传；也可以到 LoTW 网站的 Upload File 手动传 .tq8。上传成功后 LoTW 端记录的是「已上传」，真正的确认要等双方日志都在 LoTW 上。' },
    { n: '06', lane: '本站 · 回写', title: '把状态回写进日志', body: '上传成功后回到本站，点「标记已上传 LoTW」把这一批标成已上传。等 LoTW 处理完（通常几分钟到一天），在 LoTW 网站下载确认报告（ADIF），回到通联日志页点「同步 QSL」：先看差异、逐条裁决，再应用。' },
  ];

  // 示意样本取自 crates/core/src/eqsl.rs 的单测夹具，不是本机台站读数。
  const station = [
    ['本台呼号', 'BG4XXX', '本台信息'],
    ['DXCC 实体', '中国 · 318', '按呼号前缀推断'],
    ['CQ 分区', '24', '按实体推断'],
    ['ITU 分区', '44', '按实体推断'],
    ['网格', 'OM89EW', '本台信息'],
  ];
  const copyValue = '本台呼号: BG4XXX\nDXCC 实体: 中国 (318)\nCQ 分区: 24\nITU 分区: 44\n网格: OM89EW\n';

  const notes = [
    '本站不做代签：证书与私钥只存在你自己的电脑上，签名与上传都由 TQSL 完成。本站只负责导出待签名的 ADIF，以及把你手动回写的状态（已上传 / 已确认）合并进日志。',
    '「已上传」与「已确认」是两件事：上传只表示 LoTW 收到了你的日志，确认要等对方也上传、且两边关键字段一致。',
    '对不上的 QSO 会出现在「同步 QSL」的「本地缺失」里：多半是时间差了几分钟、波段或模式的写法不同，或者本地那条呼号抄错了。',
    '证书有有效期，到期后上传会被拒；换呼号（例如从 B 类升到 C 类）要为新呼号单独申请证书并新建 Station Location。',
    'QSL 卡片与 LoTW 是两条独立的确认渠道：同一批通联可以既寄纸卡又走 LoTW，日志里的两位标志位互不影响。',
  ];
  const takeaways = [
    '电子确认通常比纸质 QSL 更快捷，是现代奖状申请的主流方式。',
    'LoTW 需要 TQSL 证书并签名上传，可复用通联日志导出的 ADIF 文件。',
    '纸质 QSL 仍有纪念意义，可通过 OQRS 或直邮 + 回邮券交换。',
  ];

  const serviceRow = (s) => `<div class="s9-eqsl-service" data-tone="${s.tone || 'plain'}">
    <span class="s9-eqsl-service-no">${s.n}</span>
    <div class="s9-eqsl-service-main">
      <div class="s9-eqsl-service-head">
        <b class="s9-eqsl-service-name">${s.name}</b>
        <span class="s9-eqsl-service-type">${s.type}</span>
        ${F.tag(s.tag, { tone: s.tone || 'blue' })}
      </div>
      <p class="s9-eqsl-service-body">${s.body}</p>
    </div>
  </div>`;

  const stepCard = (s) => `<article class="s9-eqsl-step">
    <div class="s9-eqsl-step-top">
      <span class="s9-eqsl-step-no">${s.n}</span>
      <span class="s9-eqsl-step-lane">${s.lane}</span>
    </div>
    <h4 class="s9-eqsl-step-title">${s.title}</h4>
    <p class="s9-eqsl-step-body">${s.body}</p>
    <div class="s9-eqsl-step-foot"><span class="s9-label">${s.n} / 06</span><i aria-hidden="true"></i></div>
  </article>`;

  const fieldRow = (f) => `<div class="s9-eqsl-field">
    <span class="s9-eqsl-field-label">${f[0]}</span>
    <b class="s9-eqsl-field-value">${f[1]}</b>
    <span class="s9-eqsl-field-source">${f[2]}</span>
  </div>`;

  const ledgerItem = (text, i) => `<div class="s9-eqsl-ledger-item">
    <span class="s9-eqsl-ledger-no">${pad(i + 1)}</span>
    <p>${text}</p>
  </div>`;

  const contractRows = [
    ['来源', contract.source],
    ['可得', contract.availability],
    ['空态', contract.empty],
    ['条目', contract.items.join(' / ')],
  ];

  return `
  ${F.frame('通联')}
  <div class="s9-page s9-eqsl">
    <div class="s9-eqsl-head" ${S9.attrI(1)}>
      <div class="s9-eqsl-head-main">
        <div class="s9-label">OPERATING / QSL CONFIRMATION</div>
        <h2 class="s9-h s9-eqsl-title">电子 QSL</h2>
        <div class="s9-eqsl-sub">CONFIRMATION DESK · 把确认渠道、LoTW 上传闭环与 Station Location 读数放到同一张台面上。</div>
        <p class="s9-eqsl-scope">SCOPE：本页只讲确认渠道与 LoTW 闭环；不代签、不上传、不在此处导出。导出 / 回写发生在通联日志页，签名与上传发生在你本机的 TQSL。</p>
      </div>
      <div class="s9-eqsl-head-side">
        ${F.tag('4 服务', { accent: true })}
        ${F.tag('6 步链路', { tone: 'blue' })}
        ${F.tag('5 字段', { tone: 'green' })}
        ${F.tag('8 条说明', { tone: 'gold' })}
      </div>
    </div>

    <div class="s9-eqsl-readouts" ${S9.attrI(2)}>
      ${F.readout('确认服务', '04', '家 · LoTW / eQSL / QRZ / Club Log')}
      ${F.readout('LoTW 上传', '06', '步 · 证书 → 回写')}
      ${F.readout('Station Location', '05', '项 · 与 MY_* 一致')}
      ${F.readout('边界与说明', '08', '条 · 5 + 3')}
    </div>

    ${F.panel('01 服务分诊 / SERVICE ROUTER', '4 家平台 · 类型 / 说明 / 本页角色', `
      <div class="s9-eqsl-services">${services.map(serviceRow).join('')}</div>
      <div class="s9-eqsl-service-foot">${F.note('四行只说明渠道身份，不排名、不比较确认速度；纸质卡片与 OQRS 归 /qsl-card 与 /awards。')}</div>
    `, { attrs: S9.attrI(3) })}

    ${F.panel('02 LoTW 六拍链路 / UPLOAD CHAIN', '01–06 · ARRL / TQSL / 本站 / LoTW 接力', `
      <div class="s9-eqsl-steps">${steps.map(stepCard).join('')}</div>
      <div class="s9-eqsl-chain-key">
        ${F.note('链路顺序来自 core 原文；「归属」标签只是把原文里出现的操作方显性化，不是新流程。')}
        ${F.tag('本机签名 · 私钥不出本机', { tone: 'green' })}
        ${F.tag('已上传 ≠ 已确认', { tone: 'accent' })}
      </div>
    `, { attrs: S9.attrI(4) })}

    <div class="s9-eqsl-mid" ${S9.attrI(5)}>
      ${F.panel('03 Station Location / FILL-IN SLIP', 'TQSL 要填什么 · 算得准，但不代填', `
        <div class="s9-eqsl-field-head">
          <span class="s9-label">示意样本 · 来自 core 单测夹具，非本机读数</span>
          ${F.copyButton('复制这几项', { value: copyValue, ariaLabel: '复制 TQSL Station Location 五项' })}
        </div>
        <div class="s9-eqsl-fields">${station.map(fieldRow).join('')}</div>
        <p class="s9-eqsl-field-warn">${F.iconSvg('info', { className: 's9-ico-inline' })} 要与导出 ADIF 里的 <b>MY_*</b> 一致；TQSL 对话框不会交叉校验，填错只会到达 LoTW 端才被判「不匹配」。</p>
        <div class="s9-eqsl-empty">
          <span class="s9-label">未填全态</span>
          <p>台站信息还没填全：呼号与网格缺任一项，或前缀查不出实体，分区就留空，不猜值。</p>
          ${F.btn('本台信息 →', { variant: 'outline', small: true, noArrow: true, act: 'go', board: 'log' })}
        </div>
      `)}

      ${F.panel('04 边界与说明 / LEDGER', '5 条 LoTW 边界 + 3 条说明要点', `
        <div class="s9-eqsl-ledger">
          <div class="s9-eqsl-ledger-col">
            <div class="s9-eqsl-ledger-title"><span class="s9-label">A · LoTW 的边界与常见坑</span><b>05</b></div>
            ${notes.map(ledgerItem).join('')}
          </div>
          <div class="s9-eqsl-ledger-col">
            <div class="s9-eqsl-ledger-title"><span class="s9-label">B · 说明要点</span><b>03</b></div>
            ${takeaways.map((t, i) => ledgerItem(t, i + notes.length)).join('')}
          </div>
        </div>
      `)}
    </div>

    ${F.panel('05 页尾位置 / SHELL FOOTER', '由 main_content.rs 追加 · 本板只标位置', `
      <div class="s9-eqsl-foot">
        <div class="s9-eqsl-foot-cell"><span class="s9-label">01 / 自测 3 题</span><b>操作 · A 类题库</b><p>单选 / 多选、作答即判分、可换一组；无候选整块不出现。本板不复制题干。</p></div>
        <div class="s9-eqsl-foot-cell"><span class="s9-label">02 / 相关主题 3 条</span><b>QSL 卡片设计 · 通联日志 · DX 奖状</b><p>由 related::RELATED['/eqsl'] 提供，三条均是可跳转路由。</p></div>
        <div class="s9-eqsl-foot-cell"><span class="s9-label">03 / 溯源缺席</span><b>— · 不画依据行</b><p>本页组件没有 ProvenanceNote；页尾不补「依据 / 核对日期」。</p></div>
      </div>
    `, { attrs: S9.attrI(6) })}

    ${F.panel('状态矩阵 / STATES', '台站两态 · 复制两态 · 页尾三格', `
      <div class="s9-eqsl-states">
        <div class="s9-eqsl-state" data-state="complete">
          <span class="s9-label">01 / 台站齐全</span>
          <b>05 项算准</b>
          <p>呼号 + 网格 + 前缀可查实体 → 五项照 TQSL 字段顺序排列，可一键复制；样本为单测夹具。</p>
        </div>
        <div class="s9-eqsl-state" data-state="empty">
          <span class="s9-label">02 / 台站未填全</span>
          <b>空态 · 不猜分区</b>
          <p>只给一句提示与「本台信息」入口；DXCC / CQ / ITU 留空，不写 0、不写示例值。</p>
        </div>
        <div class="s9-eqsl-state" data-state="idle">
          <span class="s9-label">03 / 复制前</span>
          <b>COPY · IDLE</b>
          <p>按钮描边态，文案「复制这几项」；点击后走全局 Toast 与 done 图标，不写盘。</p>
        </div>
        <div class="s9-eqsl-state" data-state="done">
          <span class="s9-label">04 / 复制后</span>
          <b>COPY · DONE</b>
          <p>按钮换对勾 + Toast「已复制 · …」，短暂停留后回 IDLE；复制不走剪贴板权限查询。</p>
        </div>
      </div>
    `, { attrs: S9.attrI(7) })}

    ${F.panel('数据契约 / DATA CONTRACT', 'crates/core · 静态常量 + 本机派生', `
      <div class="s9-eqsl-contract">${contractRows.map(([k, v]) => `<div class="s9-eqsl-contract-row"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
      ${F.note(contract.note)}
      ${F.note('核心事实：4 服务 / 6 步 / 5 字段 / 5 + 3 条说明均为 core 原文；台站读数由 logbook::StationInfo + dxcc 计算，并与 export_adif 的 MY_* 对齐。页尾自测 / 相关主题属于路由外壳。')}
    `, { attrs: S9.attrI(8) })}

    ${F.panel('版式与改版 / LAYOUT & DELTA', '旧 5 卡 → 新 5 轨 · 同一批文字重排', `
      <div class="s9-eqsl-layouts">
        <div class="s9-eqsl-layout"><span class="s9-label">桌面 ≥ 1024</span><div class="s9-eqsl-layout-bar" data-cols="4"></div><p>读数 4 格；服务 4 行；六拍 3×2；Station / Ledger 7:5。</p></div>
        <div class="s9-eqsl-layout"><span class="s9-label">平板 720–1023</span><div class="s9-eqsl-layout-bar" data-cols="2"></div><p>六拍 2×3；Station / Ledger 上下堆叠；读数 2×2。</p></div>
        <div class="s9-eqsl-layout"><span class="s9-label">窄屏 &lt; 720</span><div class="s9-eqsl-layout-bar" data-cols="1"></div><p>全部单列；服务卡内标签换行，六拍纵向接力；360px 零横向溢出。</p></div>
      </div>
      <div class="s9-eqsl-delta">
        <div><span class="s9-label">旧 → 新</span><b>5 块普通卡 → 5 段有顺序的台账</b></div>
        <div><span class="s9-label">流程</span><b>6 步长列表 → 3×2 链路卡 + 归属标签</b></div>
        <div><span class="s9-label">站址</span><b>单张窄表 → 对照条 + 未填全态 + 复制</b></div>
        <div><span class="s9-label">说明</span><b>两张同权 Bullet → A/B 两栏账本</b></div>
      </div>
    `, { attrs: S9.attrI(9) })}
  </div>`;
};
