/* S9 CONSOLE · s9/src/pages/pg_notifications.js · 通知中心（/notifications）页面级板
   功能基线：crates/app/src/pages/notifications.rs（权限 / 倒计时条数 / DX 两开关 / 卫星两开关 /
   后台推送订阅）+ crates/app/src/push.rs + crates/app/src/study.rs + crates/app/src/sat_alert.rs
   + crates/app/src/pages/countdown.rs + crates/app/src/pages/dx_spots.rs。
   版面：页头 → 01 投递通道（页面打开 / 页面关闭）→ 02 提醒路由（DX 热点 / 卫星过境 / 倒计时）
        → 03 页尾（仅设计板）→ 状态矩阵 → 数据契约。
   板内是示意状态：权限「未请求」、推送「未订阅」、4 个开关中 2 个开启、3 条倒计时、2 个关注呼号；
   产品状态来自浏览器权限、本机设置与订阅记录；设计板不写存储、不发请求。
   真实口径、实测与差异见 docs/design/modern/s9-notifications-page-redesign.md。 */

S9.B.pg_notifications = () => {
  const contract = S9.routeDataContract('/notifications', 'toolTrain');
  const sample = {
    countdowns: 3,
    watchedCalls: 2,
    switches: { dxcc: true, band: false, sat: true, apt: false },
  };
  const onCount = Object.values(sample.switches).filter(Boolean).length;

  const status = (text, tone, attrs = '') => `<span class="s9-nt-status" data-tone="${tone}"${attrs ? ` ${attrs}` : ''}><i class="s9-nt-lamp" aria-hidden="true"></i><b>${text}</b></span>`;

  const switchRow = (id, name, on) => `<div class="s9-nt-switch-row" data-on="${on ? 1 : 0}">
    <span class="s9-nt-switch-name">${name}</span>
    <span class="s9-nt-switch-state" data-nt-switch-state>${on ? '已开启' : '已关闭'}</span>
    ${F.switchButton({
      act: 'nt-toggle',
      on,
      ariaLabel: name,
      extra: `data-nt-switch="${id}"`,
    })}
  </div>`;

  const rowLink = (board, href, text) => `<a class="s9-nt-row-link" href="${href}" data-act="go" data-board="${board}">${text} <span aria-hidden="true">→</span></a>`;

  const stateCard = (group, label, tone, text, note) => `<div class="s9-nt-state">
    <span class="s9-label">${group} / ${label}</span>
    <div class="s9-nt-state-pill">${status(text, tone)}</div>
    <p class="s9-note">${note}</p>
  </div>`;

  const head = `<div class="s9-nt-head" ${S9.attrI(1)}>
    <div class="s9-nt-head-main">
      <span class="s9-nt-kicker s9-mono">TOOLS / NOTIFICATIONS</span>
      <div class="s9-nt-title-row">
        <h2 class="s9-h s9-nt-title">通知中心</h2>
        <span class="s9-nt-head-count s9-mono">3 源 · 2 通道 · 4 开关</span>
      </div>
      <p class="s9-nt-sub">集中管理浏览器通知权限与提醒开关</p>
      <p class="s9-nt-scope"><span class="s9-mono">SCOPE</span>本页是提醒路由，不是通知收件箱：只管理权限与开关，不保存通知历史。</p>
    </div>
    <div class="s9-nt-head-side">
      <div class="s9-nt-head-tags">
        ${F.tag('LOCAL SETTINGS', { tone: 'blue' })}
        ${F.tag('2 条通道')}
        ${F.tag('示意样本')}
      </div>
      <p class="s9-nt-head-note">设置只存本机；推送订阅需浏览器与后端同时可用。</p>
    </div>
  </div>`;

  const pageLane = `<div class="s9-nt-lane" data-nt-lane="page">
    <div class="s9-nt-lane-head">
      <span class="s9-nt-lane-no s9-mono" aria-hidden="true">01</span>
      <div class="s9-nt-lane-title">
        <h2>页面打开期间 <span>浏览器通知权限</span></h2>
        <span class="s9-label">IN-PAGE / 浏览器通知</span>
      </div>
      ${status('未请求', 'warn', 'data-nt-perm-status')}
    </div>
    <p class="s9-nt-lane-rule">由站内 watcher 判定并投递；未授权时静默跳过。</p>
    <div class="s9-nt-lane-meta" aria-label="页内提醒的检查间隔">
      <span><b class="s9-mono">1 s</b> 倒计时</span>
      <span><b class="s9-mono">30 s</b> 卫星 / 每日</span>
      <span><b class="s9-mono">DX</b> 仅该页</span>
    </div>
    <div class="s9-nt-lane-actions">
      ${F.btn('请求权限', { act: 'nt-permission', variant: 'accent', className: 's9-nt-perm-btn' })}
    </div>
    <p class="s9-nt-lane-note" data-nt-perm-note>提醒仅在页面打开期间生效；被系统拒绝后需在浏览器设置里手动开启。</p>
  </div>`;

  const pushLane = `<div class="s9-nt-lane" data-nt-lane="push">
    <div class="s9-nt-lane-head">
      <span class="s9-nt-lane-no s9-mono" aria-hidden="true">02</span>
      <div class="s9-nt-lane-title">
        <h2>页面关闭期间 <span>后台推送</span></h2>
        <span class="s9-label">BACKGROUND / 后台推送</span>
      </div>
      ${status('未订阅', 'muted', 'data-nt-push-status')}
    </div>
    <p class="s9-nt-lane-rule">订阅后即使页面关闭也能收到每日学习提醒（由后端推送服务定时发送）。</p>
    <div class="s9-nt-lane-meta" aria-label="后台推送的覆盖范围">
      <span>仅每日学习提醒</span>
      <span>需服务端 VAPID</span>
      <span>状态存本机</span>
    </div>
    <div class="s9-nt-lane-actions">
      ${F.btn('订阅后台推送', { act: 'nt-subscribe', variant: 'default', className: 's9-nt-sub-btn' })}
      ${F.btn('退订', { act: 'nt-unsubscribe', variant: 'outline', disabled: true, className: 's9-nt-unsub-btn' })}
    </div>
    <p class="s9-nt-lane-note" data-tone="warn">页面打开期间的每日提醒仍然生效，时间设在备考计划里。</p>
    <div class="s9-nt-feedback" data-nt-push-feedback hidden>
      <span class="s9-label">STATUS</span>
      <span class="s9-nt-feedback-text" data-nt-push-feedback-text>—</span>
    </div>
  </div>`;

  const delivery = `${F.panel('', '', `
    <div class="s9-nt-lanes">${pageLane}${pushLane}</div>
    <div class="s9-nt-delivery-note">${F.note('两条通道互不替代：浏览器通知只在页面打开时生效；后台推送只覆盖每日学习提醒。')}</div>
  `, { className: 's9-nt-delivery', attrs: `${S9.attrI(2)} aria-label="投递通道"`, rawBody: true, tag: 'section', head: F.panelHead('01 投递通道 / DELIVERY', '页面打开 · 页面关闭') })}`;

  const dxRow = `<li class="s9-nt-row" data-nt-row="dx">
    <div class="s9-nt-row-src">
      <span class="s9-nt-row-no s9-mono" aria-hidden="true">01</span>
      <div class="s9-nt-row-title"><h2 class="s9-nt-row-name">DX 热点提醒</h2><span class="s9-mono">DX SPOTS</span></div>
    </div>
    <div class="s9-nt-row-trigger">
      <p>打开 DX 热点页时判定新 DXCC、新波段与关注呼号，命中即通知。</p>
      <span>仅 /dx-spots 打开时 · 本次打开期间同一呼号同一波段只提醒一次</span>
    </div>
    <div class="s9-nt-row-control">
      <div class="s9-nt-switches">
        ${switchRow('dx-new-dxcc', '新 DXCC 实体', sample.switches.dxcc)}
        ${switchRow('dx-new-band', '已通联实体的新波段', sample.switches.band)}
      </div>
      <span class="s9-nt-control-note">关注呼号 <b class="s9-mono">${sample.watchedCalls}</b> 个</span>
    </div>
    <div class="s9-nt-row-link-cell">${rowLink('pg_dx_spots', '#/pg_dx_spots', '到 DX 热点页设置')}</div>
  </li>`;

  const satRow = `<li class="s9-nt-row" data-nt-row="sat">
    <div class="s9-nt-row-src">
      <span class="s9-nt-row-no s9-mono" aria-hidden="true">02</span>
      <div class="s9-nt-row-title"><h2 class="s9-nt-row-name">卫星过境提醒</h2><span class="s9-mono">SATELLITE</span></div>
    </div>
    <div class="s9-nt-row-trigger">
      <p>收藏卫星过境前按提前量通知；APT 气象卫星过境前提醒录制。</p>
      <span>应用打开期间 · 30 秒轮询 · 提前量在卫星页设置</span>
    </div>
    <div class="s9-nt-row-control">
      <div class="s9-nt-switches">
        ${switchRow('sat-alerts', '收藏卫星过境提醒', sample.switches.sat)}
        ${switchRow('sat-apt', 'APT 气象卫星录制提醒', sample.switches.apt)}
      </div>
      <span class="s9-nt-control-note">收藏卫星与提前量在卫星页设置；收藏过境提醒需先收藏卫星，APT 不需要。</span>
    </div>
    <div class="s9-nt-row-link-cell">${rowLink('satpass', '#/satpass', '到卫星页设置')}</div>
  </li>`;

  const countdownRow = `<li class="s9-nt-row" data-nt-row="countdown">
    <div class="s9-nt-row-src">
      <span class="s9-nt-row-no s9-mono" aria-hidden="true">03</span>
      <div class="s9-nt-row-title"><h2 class="s9-nt-row-name">倒计时提醒</h2><span class="s9-mono">COUNTDOWN</span></div>
    </div>
    <div class="s9-nt-row-trigger">
      <p>在倒计时页添加考试日、执照到期等目标，到期时浏览器会弹出通知。</p>
      <span>全局 watcher · 每秒检查 · 每条只通知一次 · 本页没有开关</span>
    </div>
    <div class="s9-nt-row-control">
      <div class="s9-nt-readout"><b class="s9-mono">${sample.countdowns}</b><span> 个倒计时</span></div>
      <span class="s9-nt-control-note">到期通知由应用级 watcher 发送</span>
    </div>
    <div class="s9-nt-row-link-cell">${rowLink('pg_countdown', '#/pg_countdown', '管理倒计时')}</div>
  </li>`;

  const routes = `${F.panel('', '', `
    <div class="s9-nt-thead" role="presentation">
      <span>来源</span><span>触发条件</span><span>开关 / 读数</span><span>去设置</span>
    </div>
    <ul class="s9-nt-rows" aria-label="提醒来源">
      ${dxRow}
      ${satRow}
      ${countdownRow}
    </ul>
    <div class="s9-nt-routes-note">${F.note('四个开关即时写入本机；未授权时不会弹出系统通知。开关只决定「要不要提醒」，不改变来源页的数据与设置。')}</div>
  `, { className: 's9-nt-routes', attrs: `${S9.attrI(3)} aria-label="提醒路由"`, rawBody: true, tag: 'section', head: F.panelHead('02 提醒路由 / ROUTES', `3 源 · 4 开关 / <b class="s9-mono" data-nt-switch-count>${onCount}</b> 开`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-nt-after-body">
      <div class="s9-nt-after-cell">
        <span class="s9-nt-after-no s9-mono">01</span>
        <div class="s9-nt-after-figure"><b class="s9-mono">0</b><span>题</span></div>
        <h3>自测</h3>
        <p class="s9-note">/notifications 不在 topic_quiz::TOPIC_TOPS，题卡块不出现。</p>
      </div>
      <div class="s9-nt-after-cell">
        <span class="s9-nt-after-no s9-mono">02</span>
        <div class="s9-nt-after-figure"><b class="s9-mono">0</b><span>条</span></div>
        <h3>相关主题</h3>
        <p class="s9-note">core::related::RELATED 没有 /notifications，内链块不出现。</p>
      </div>
      <div class="s9-nt-after-cell">
        <span class="s9-nt-after-no s9-mono">03</span>
        <div class="s9-nt-after-figure"><b class="s9-mono">—</b><span>溯源</span></div>
        <h3>溯源</h3>
        <p class="s9-note">NotificationsPage 未挂 ProvenanceNote；本页没有依据 / 核对日期脚注。</p>
      </div>
    </div>
    <div class="s9-nt-after-foot">${F.note('页尾块由 main_content.rs 追加；本页没有可显示的自测、相关主题或溯源。')}</div>
  `, { className: 's9-nt-after', attrs: `${S9.attrI(4)} aria-label="页尾位置"`, rawBody: true, tag: 'section', head: F.panelHead('03 页尾 / AFTER', '自测 0 · 相关 0 · 溯源 0') })}`;

  const states = `<div class="s9-nt-states">
    ${stateCard('权限', '未请求', 'warn', '未请求', '请求按钮可见；点击后由浏览器弹出授权框。')}
    ${stateCard('权限', '已授权', 'granted', '已授权', '请求按钮隐藏；页内提醒可以送达。')}
    ${stateCard('权限', '已拒绝', 'danger', '已拒绝', '请求按钮仍保留；需在浏览器设置里手动开启。')}
    ${stateCard('权限', '不支持', 'muted', '不支持', '文案「当前浏览器不支持通知（iOS 需先添加到主屏幕）」；无请求按钮。')}
    ${stateCard('推送', '未订阅', 'muted', '未订阅', '订阅按钮可用，退订按钮禁用。')}
    ${stateCard('推送', '已订阅', 'info', '已订阅', '订阅按钮禁用，退订按钮可用；状态来自本机记录。')}
    ${stateCard('推送', '不支持', 'muted', '不支持', '文案「当前浏览器不支持 Web Push。」；两个按钮都不出现。')}
    ${stateCard('推送', '服务不可达', 'warn', '服务不可达', '公钥探测失败；页内每日提醒仍然生效。')}
    ${stateCard('推送', '未配置', 'warn', '未配置', '订阅时返回「未配置推送服务：页面关闭后的提醒不可用…」。')}
    ${stateCard('推送', '订阅失败', 'danger', '订阅失败', '订阅调用返回错误；页面显示「订阅失败：{错误}」。')}
  </div>
  ${F.note('权限 4 态与推送 6 态不是同一维度：推送状态可叠加；服务不可达时即使已订阅，页面关闭后的提醒也不可用，页面打开期间的每日提醒仍生效。')}`;

  const statesPanel = `${F.panel('', '', `
    <div class="s9-nt-state-body">${states}</div>
  `, { className: 's9-nt-state-panel', attrs: `${S9.attrI(5)} aria-label="状态矩阵"`, rawBody: true, tag: 'section', head: F.panelHead('状态矩阵 / STATES', '权限 4 态 · 推送 6 态') })}`;

  const contractTable = F.table(
    ['契约项', '内容', '来源 / 判定', '状态'],
    [
      [F.mono('通知权限'), 'granted / denied / default / 不支持', 'Notification.permission · util::notification_permission', F.badge('浏览器读取')],
      [F.mono('请求权限'), '点击调用 Notification.requestPermission()', 'pages/notifications.rs · request()', F.badge('浏览器能力')],
      [F.mono('倒计时条数'), 'countdowns.events.length；0 是正常空态', 'localStorage countdowns · CountdownList', F.badge('本地数据')],
      [F.mono('DX 开关'), 'new_dxcc / new_band / calls[]', 'localStorage dx-alerts · AlertSettings', F.badge('本地设置')],
      [F.mono('卫星开关'), 'alerts / apt_alert；favorites / lead_min 在卫星页', 'localStorage sat-watch · SatWatch', F.badge('本地设置')],
      [F.mono('后台推送订阅'), '已订阅 / 未订阅；本机记录，不校验服务端在线', 'localStorage push-subscription · push.rs', F.badge('本地记录')],
      [F.mono('推送服务探测'), 'VAPID 公钥：/api/push/vapid-public-key → /push-config.json', 'push.rs · fetch_public_key', F.badge('需后端 · 可降级')],
      [F.mono('订阅 / 退订'), 'POST /api/push/subscribe · /api/push/unsubscribe', 'push.rs · report_subscription · unsubscribe', F.badge('需后端')],
      [F.mono('每日学习提醒'), '页面打开：study watcher 30 s；页面关闭：后端推送', 'study.rs · start_study_reminder_watcher · push.rs', F.badge('既有能力')],
      [F.mono('页尾块'), '自测 0 · 相关 0 · 溯源 0', 'main_content.rs · topic_quiz · related · ProvenanceNote', F.badge('外壳缺席')],
      ...contract.rows
        .filter((r) => r[0] === '页面元数据')
        .map((r) => [F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'accent' : '')]),
    ],
    { density: 'compact' },
  );

  const contractPanel = `${F.panel('', '', `
    <div class="s9-nt-contract-body">
      <div class="s9-nt-contract" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">${contractTable}</div>
      ${F.note(contract.note)}
      ${F.note('设计板不写 localStorage、不发请求；权限 / 开关 / 订阅只改板内状态。')}
    </div>
  `, { className: 's9-nt-contract-panel', attrs: `${S9.attrI(6)} aria-label="数据契约"`, rawBody: true, tag: 'section', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const foot = `<div class="s9-nt-foot">
    ${F.note('本页不保存通知历史；状态只来自浏览器权限、本地设置与订阅记录。')}
    ${F.tag('示意样本 · 非业务读数')}
  </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-nt-page" data-route-board="pg_notifications" data-sig="board">
    ${head}
    ${delivery}
    ${routes}
    ${after}
    ${statesPanel}
    ${contractPanel}
    ${foot}
  </div>`;
};
