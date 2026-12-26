/* S9 CONSOLE · s9/src/pages/pg_backup.js · 数据备份（/backup）页面级板
   数据源：localStorage 全部 key（占用量）· 导出 / 导入 JSON · 在线账号 /api/account/* · 自定义远端 GET / PUT。
   版面：页头 → 01 本地容量 → 02 备份口（文件口 + 账号口）→ 03 自定义远端 → 04 页尾 → 05 状态矩阵 → 06 数据契约。
   板内容量 / 云端摘要 / 账号名是结构示意，不是业务读数；产品实现与口径见
   docs/design/modern/s9-backup-page-redesign.md。 */

S9.B.pg_backup = () => {
  const contract = S9.routeDataContract('/backup', 'direct');

  /* 容量示意：产品用 format_units(合计) / format_units(QUOTA_UNITS) + 百分比，
     配额是 5 * 1024 * 1024 个 UTF-16 字符（localStorage key + value）。 */
  const capacity = {
    used: '1.7 M',
    quota: '5.0 M',
    pct: '33.3',
    groups: [
      ['通联日志', '1.10 M'],
      ['练习进度 / 偏好', '212.4 K'],
      ['错题本', '96.8 K'],
      ['考试成绩历史', '41.2 K'],
      ['收藏题目', '18.6 K'],
      ['累计答题统计', '12.9 K'],
      ['台站档案', '6.4 K'],
      ['摩尔斯练习', '4.1 K'],
      ['界面状态', '2.8 K'],
      ['其他', '1.2 K'],
    ],
  };

  /* 导出四个模块：录音只在本机、不参与同步，默认不勾。 */
  const modules = [
    { key: 'log', text: '通联数据（日志、台站档案、QSL 影像索引）', on: true, note: '日志 · 台站' },
    { key: 'qsl', text: 'QSL 影像（扫描件原图，体积较大）', on: true, note: '扫描件' },
    { key: 'audio', text: '通联录音（本机录音原文件，体积较大；只在本机，默认不带）', on: false, note: '默认不带' },
    { key: 'other', text: '其他本地数据（设置、练习进度、考试历史等）', on: true, note: '设置 · 进度' },
  ];
  const moduleCount = modules.filter((m) => m.on).length;

  const status = (label, tone = 'muted', extra = '') => `<span class="s9-bk-status" data-tone="${tone}"${extra}><i class="s9-bk-lamp" aria-hidden="true"></i><b>${label}</b></span>`;

  const statusLine = (channel, text, tone = 'ok') => `<p class="s9-bk-status-line" data-bk-status="${channel}" data-tone="${tone}" role="status">${text}</p>`;

  const cell = (no, figure, unit, title, text) => `<div class="s9-bk-after-cell">
    <span class="s9-bk-after-no s9-mono">${no}</span>
    <div class="s9-bk-after-figure"><b>${figure}</b><span>${unit}</span></div>
    <h3>${title}</h3>
    <p class="s9-note">${text}</p>
  </div>`;

  const accountState = (label, tone, title, body, note) => `<div class="s9-bk-state">
    <div class="s9-bk-state-pill">${status(label, tone)}</div>
    <b>${title}</b>
    <p class="s9-note">${body}</p>
    <span class="s9-note">${note}</span>
  </div>`;

  const guard = (title, text) => `<div><b>${title}</b><span>${text}</span></div>`;

  return `
  ${F.frame()}
  <div class="s9-page s9-bk-page">
    <div class="s9-bk-head" ${S9.attrI(1)}>
      <div class="s9-bk-head-main">
        <span class="s9-bk-kicker">TOOLS / BACKUP PATCHBAY</span>
        <div class="s9-bk-title-row">
          <h2 class="s9-h s9-bk-title">数据备份</h2>
          <span class="s9-bk-head-count">2 个方向 · 4 个导出模块</span>
        </div>
        <p class="s9-bk-sub">导出全部本地数据（进度、错题、收藏、日志等）为 JSON；可在其他设备恢复，或合并导入多台设备的数据。</p>
        <p class="s9-bk-scope"><span class="s9-mono">SCOPE</span>本页只搬数据、不读内容：本地 JSON 出 / 入、两条同步通道、容量读数；主题、语言与 CAT 设置属于本设备，不会上传。</p>
      </div>
      <div class="s9-bk-head-side">
        <div class="s9-bk-head-tags">
          ${F.tag('LOCAL FIRST', { tone: 'blue' })}
          ${F.tag('2 通道互斥')}
          ${F.tag('示意容量')}
        </div>
        <p class="s9-bk-head-note">本机是唯一副本：容量到 80% 前先导出一份；账号与远端都只是副本，不是同步盘。</p>
      </div>
    </div>

    ${F.panel('', '', `
      <div class="s9-bk-cap-body">
        <div class="s9-bk-cap-gauge">
          ${F.label('本地存储占用（约） · USED')}
          <div class="s9-bk-cap-readout">
            <b class="s9-mono">${capacity.used}</b>
            <span class="s9-bk-cap-slash s9-mono">/</span>
            <span class="s9-mono">${capacity.quota}</span>
            <span class="s9-bk-cap-unit">字符</span>
            <span class="s9-bk-cap-pct s9-mono">${capacity.pct}%</span>
          </div>
          <div class="s9-bk-cap-bar" role="img" aria-label="本地存储占用 ${capacity.pct}%，未达 50% 档">
            <i class="s9-bk-cap-fill" style="width: ${capacity.pct}%"></i>
            <i class="s9-bk-cap-tick" style="left: 50%"></i>
            <i class="s9-bk-cap-tick" style="left: 80%"></i>
          </div>
          <div class="s9-bk-cap-ruler" aria-hidden="true">
            <span style="left: 0">0</span>
            <span style="left: 50%">50%</span>
            <span style="left: 80%">80%</span>
            <span style="right: 0">${capacity.quota}</span>
          </div>
          ${F.note('占用 = 每个 key + value 的 UTF-16 字符数；不含 IndexedDB 里的 QSL 原图与通联录音。')}
          ${F.note('≥ 50% 进度转金色，≥ 80% 转红色并追加「存储空间即将用满，建议先导出备份；日志可在通联日志页导出 ADIF 后清理。」')}
        </div>
        <div class="s9-bk-cap-groups">
          <div class="s9-bk-cap-groups-head">
            ${F.label('分组 / GROUPS')}
            ${F.label('前 10 组 · 降序')}
          </div>
          <div class="s9-bk-cap-tables">
            ${[capacity.groups.slice(0, 5), capacity.groups.slice(5)].map((rows, i) => `<div class="s9-bk-cap-table">
              ${F.table(['分组 / GROUP', '占用 / SIZE'], rows.map(([name, size]) => [name, F.mono(size)]), {
                ariaLabel: `分组占用（第 ${i * 5 + 1}–${i * 5 + rows.length} 位）`,
                density: 'compact',
                monoFirstCol: false,
                numCols: [1],
              })}
            </div>`).join('')}
          </div>
          ${F.note('按 key 的中文说明归组后求和；与容量合计一样取前 10 组，其余仍计入总量。')}
        </div>
      </div>
    `, { className: 's9-bk-cap', attrs: `${S9.attrI(2)}`, flush: true, head: F.panelHead('01 本地容量 / LOCAL CAPACITY', 'localStorage · 配额 5.0 M 字符 · 前 10 组') })}

    ${F.panel('', '', `
      <div class="s9-bk-lanes">
        <div class="s9-bk-lane">
          <div class="s9-bk-lane-head">
            <span class="s9-bk-lane-no s9-mono">01</span>
            <div class="s9-bk-lane-title">
              <h2>文件口 <span>本地 JSON</span></h2>
              <span class="s9-label">LOCAL FILE · 手动</span>
            </div>
            ${status('不联网', 'muted')}
          </div>
          <p class="s9-bk-lane-rule">导出把本机数据写成一份 JSON；导入把 JSON 写回本机。文件不上传，留在本机。</p>

          <div class="s9-bk-lane-section">
            <div class="s9-bk-mod-head">
              <span class="s9-label">导出模块（按需勾选，减小备份体积）</span>
              <span class="s9-mono" data-bk-mod-count>${moduleCount} / ${modules.length}</span>
            </div>
            <ul class="s9-bk-mods">
              ${modules.map((m) => `<li class="s9-bk-mod">
                ${F.choice(m.text, {
                  state: m.on ? 'on' : 'off',
                  act: 'bk-mod',
                  extra: `data-module="${m.key}" aria-label="${m.text}"`,
                })}
                <span class="s9-bk-mod-note">${m.note}</span>
              </li>`).join('')}
            </ul>
            ${F.btn('导出备份', { act: 'bk-export', variant: 'accent', extra: 'data-bk-export' })}
            ${F.note('全不选时按钮禁用：空的 JSON 恢复不出任何东西。导出超过 64 MiB 会整次取消，并提示分模块导出。')}
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">导入 / IMPORT</span>
            <div class="s9-bk-actions">
              ${F.btn('导入备份', { act: 'bk-import', variant: 'outline' })}
              ${F.btn('合并导入', { act: 'bk-merge', variant: 'outline' })}
            </div>
            <p class="s9-bk-lane-note">导入 = 覆盖同名数据；合并导入 = 尽量保留两边。两者都选 <span class="s9-mono">.json</span> 文件，读完立刻写本机并刷新容量。</p>
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">回执 / FEEDBACK</span>
            <ul class="s9-bk-protocol-list">
              <li><b>导出</b> 已导出 N 项（Toast，不弹窗）</li>
              <li><b>导入</b> 已恢复 N 条数据 / 已合并 N 条数据</li>
              <li><b>失败</b> 导入失败：原因；文件读不出来也只走这一条回执</li>
              <li><b>进行中</b> 导出按钮变「导出中…」；导入 / 合并与同步动作一并禁用</li>
            </ul>
          </div>
        </div>

        <div class="s9-bk-lane">
          <div class="s9-bk-lane-head">
            <span class="s9-bk-lane-no s9-mono">02</span>
            <div class="s9-bk-lane-title">
              <h2>在线账号 <span>零配置</span></h2>
              <span class="s9-label">ACCOUNT · 云端备份</span>
            </div>
            ${status('已登录', 'granted')}
          </div>
          <p class="s9-bk-lane-rule"><b>已登录为 ba4st</b>　用账号把备份存在本站服务器上，换设备登录后即可取回，无需自己搭服务。与下面的「自定义远端同步」并列，可以同时配置；自动同步一次只用其中一个。账号名与口令只用于登录，主题、语言等本设备偏好不会上传。</p>
          <p class="s9-bk-lane-note">云端备份 <span class="s9-mono">1.4 M</span> · 更新于 <span class="s9-mono">2026-12-14 09:12</span>；还没上传过时写「云端还没有备份。」</p>

          <div class="s9-bk-lane-section">
            <span class="s9-label">自动同步 / AUTO</span>
            <div class="s9-bk-toggle-row">
              ${F.switchButton({ act: 'bk-switch', on: true, ariaLabel: '用在线账号自动同步', extra: 'data-channel="account"' })}
              <span>用在线账号自动同步</span>
            </div>
            <span class="s9-bk-toggle-hint">在线账号与自定义远端同一时间只有一个自动同步，打开这个会关掉另一个；另一个仍可手动上传 / 恢复 / 合并。</span>
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">同步范围 / SCOPE</span>
            <div class="s9-bk-toggle-row">
              ${F.choice('同步时不含 QSL 影像', { act: 'kit-check', state: 'off' })}
            </div>
            <span class="s9-bk-toggle-hint">账号按项同步。扫描件很多或流量紧张时，可以只同步日志和其他数据；无法安全调整影像编号时会暂缓日志合并。</span>
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">状态 / STATUS</span>
            ${statusLine('account', '已自动同步（2026-12-14 09:12）')}
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">手动 / MANUAL</span>
            <div class="s9-bk-actions">
              ${F.btn('从云端恢复（覆盖）', { act: 'bk-sync', variant: 'outline', data: { channel: 'account', do: 'overwrite' } })}
              ${F.btn('从云端合并', { act: 'bk-sync', variant: 'outline', data: { channel: 'account', do: 'merge' } })}
              ${F.btn('上传到云端', { act: 'bk-sync', variant: 'accent', data: { channel: 'account', do: 'push' } })}
            </div>
            <p class="s9-bk-lane-note">覆盖会先弹危险确认；合并与覆盖都会把日志 Store 对齐到存储。上传写出的总是完整快照。</p>
          </div>

          <div class="s9-bk-lane-section">
            <span class="s9-label">账号 / ACCOUNT</span>
            <div class="s9-bk-actions">
              ${F.btn('退出登录', { act: 'bk-account', variant: 'outline', data: { do: 'logout' } })}
              ${F.btn('修改口令', { act: 'bk-account', variant: 'outline', data: { do: 'password' } })}
              ${F.btn('注销账号', { act: 'bk-account', variant: 'danger', data: { do: 'delete' } })}
            </div>
            <p class="s9-bk-lane-note">修改口令后其他设备失效，当前设备保持登录；注销要再输一次口令，账号与云端备份一起删除，本机数据不动。</p>
          </div>
        </div>
      </div>
      <div class="s9-bk-pair-note">${F.note('两条通道共用同一个自动同步状态机：绿色状态行只出现在正在跑的那条通道下面，另一条不显示，避免把「账号冲突」读成「远端冲突」。')}</div>
    `, { className: 's9-bk-pair', attrs: `${S9.attrI(3)}`, flush: true, head: F.panelHead('02 备份口 / PATCHBAY', '2 个出口 · 手动或自动 · 自动同一时间只跑一条') })}

    ${F.panel('', '', `
      <div class="s9-bk-custom-head">
        <div class="s9-bk-lane-title">
          <h2>03 自定义远端同步 <span>自备接口</span></h2>
          <span class="s9-label">CUSTOM REMOTE · 手动或自动</span>
        </div>
        ${status('已配置 · 自动关', 'info', ' data-bk-custom-pill')}
      </div>
      <p class="s9-bk-custom-rule">配置一个「获取」接口和一个「写入」接口，由你自己的服务保存和管理备份 JSON。接口地址与请求头只保存在本机，不会进入备份文件。</p>

      <div class="s9-bk-config">
        <div class="s9-bk-config-col">
          <span class="s9-label">获取 / GET</span>
          ${F.field({
            id: 'bk-get-url',
            label: '获取接口地址（GET）',
            control: F.input({ id: 'bk-get-url', value: 'https://example.com/ham-backup.json', extra: 'autocomplete="off" spellcheck="false"' }),
          })}
          ${F.field({
            id: 'bk-get-headers',
            label: '获取请求头',
            hint: '每行一个，格式 名称: 值；只在获取时发送。',
            control: F.textarea({ id: 'bk-get-headers', value: 'Authorization: Bearer <read-token>' }),
          })}
        </div>
        <div class="s9-bk-config-col">
          <span class="s9-label">写入 / PUT</span>
          <div class="s9-bk-method-row">
            ${F.field({
              id: 'bk-put-url',
              label: '写入接口地址',
              control: F.input({ id: 'bk-put-url', value: 'https://example.com/ham-backup', extra: 'autocomplete="off" spellcheck="false"' }),
            })}
            <div class="s9-bk-method">
              ${F.field({
                id: 'bk-method',
                label: '写入方法',
                control: F.select({
                  id: 'bk-method',
                  label: '写入方法',
                  options: [{ text: 'PUT', selected: true }, { text: 'POST' }],
                }),
              })}
            </div>
          </div>
          ${F.field({
            id: 'bk-put-headers',
            label: '写入请求头',
            hint: '每行一个，格式 名称: 值；只在写入时发送，与获取互不影响。',
            control: F.textarea({ id: 'bk-put-headers', value: 'Authorization: Bearer <write-token>' }),
          })}
        </div>
      </div>

      <div class="s9-bk-custom-meta">
        <div class="s9-bk-toggle-row">
          ${F.choice('同步时不含 QSL 影像', { act: 'kit-check', state: 'off' })}
        </div>
        <div class="s9-bk-toggle-row">
          ${F.switchButton({ act: 'bk-switch', on: false, ariaLabel: '用自定义远端自动同步', extra: 'data-channel="custom"' })}
          <span>用自定义远端自动同步</span>
        </div>
        ${statusLine('custom', '手动同步 · 自动关（现由在线账号自动同步占用）', 'muted')}
      </div>
      <div class="s9-bk-custom-hints">
        <p class="s9-bk-lane-note">自动同步每次写出整份快照，QSL 影像（卡片扫描件）是其中最大的一块。扫描件很多、或流量 / 内存紧张的设备可以打开它，只同步日志和其他数据；本机已有的影像不受影响。</p>
        <p class="s9-bk-lane-note">已开启自动同步：打开页面时自动获取远端（只有本机没有未同步的改动时才会覆盖本机），数据变化约 5 秒后自动写入远端，写入的总是完整数据（QSL 影像可用下面的开关去掉）。主题、语言、界面提示、电台 CAT 设置和接口缓存属于本设备，不会同步。</p>
      </div>

      <div class="s9-bk-custom-bottom">
        <div class="s9-bk-custom-actions">
          <span class="s9-label">动作 / ACTIONS</span>
          <div class="s9-bk-actions">
            ${F.btn('从远端恢复（覆盖）', { act: 'bk-sync', variant: 'outline', data: { channel: 'custom', do: 'overwrite' } })}
            ${F.btn('从远端合并', { act: 'bk-sync', variant: 'outline', data: { channel: 'custom', do: 'merge' } })}
            ${F.btn('写入远端', { act: 'bk-sync', variant: 'accent', data: { channel: 'custom', do: 'push' } })}
          </div>
          <p class="s9-bk-lane-note">写出的范围永远是完整数据，不跟「导出模块」的勾选走；地址没填齐或格式不对时三个动作都不可用，原因写在字段下面。</p>
        </div>
        <div class="s9-bk-custom-protocol">
          <span class="s9-label">协议 / PROTOCOL</span>
          <ul class="s9-bk-protocol-list">
            <li><b>GET</b> 返回与「导出备份」相同格式的 JSON；<b>404</b> 或空内容视为远端还没有数据。</li>
            <li><b>PUT / POST</b> 提交 <b>multipart/form-data</b>，字段名固定 <b>file</b>（文件名 backup.json，内容是同样的 JSON），任何 2xx 都算成功。</li>
            <li>写入请求头里的 <b>Content-Type</b> 会被忽略，由浏览器生成。</li>
            <li>服务需允许本站跨域（<b>CORS</b>），并放行自定义请求头；请求头只保存在本机。</li>
          </ul>
          ${F.note('示例地址与令牌仅用于版式评审，不是真实接口。')}
        </div>
      </div>
    `, { className: 's9-bk-custom', flush: true, attrs: `${S9.attrI(4)}` })}

    ${F.panel('', '', `
      <div class="s9-bk-after-body">
        ${cell('00', '0', '题', '自测', '/backup 不在 topic_quiz::TOPIC_TOPS，TopicQuiz 整块不出现。')}
        ${cell('00', '0', '条', '相关主题', 'related::RELATED 没有 /backup 条目，RelatedTopics 不渲染。')}
        ${cell('00', '0', '行', '溯源', 'BackupPage 未挂 ProvenanceNote，不画「依据 / 核对日期」。')}
      </div>
      <div class="s9-bk-after-foot">${F.note('页尾是板内说明，不属于产品正文；备份页没有任何知识型内容，因此三块都缺席。')}</div>
    `, { className: 's9-bk-after', attrs: `${S9.attrI(5)}`, flush: true, head: F.panelHead('04 页尾 / AFTER', '产品页以容量条结束 · 本块只标位置') })}

    ${F.panel('', '', `
      <div class="s9-bk-state-body">
        <div class="s9-bk-state-group">
          <span class="s9-label">在线账号 / ACCOUNT STATE</span>
          <div class="s9-bk-states s9-bk-states--4">
            ${accountState('检查中', 'muted', 'CHECKING', '正在连接账号服务…', '每次打开页面问一次；失败时给「重试」。')}
            ${accountState('不可用', 'warn', 'UNAVAILABLE', '此服务器没有启用在线账号，或暂时连不上。', '重试只能重问状态；本地导出 / 导入照常可用。')}
            ${accountState('未登录', 'info', 'SIGNED OUT', '账号名 + 口令 → 登录；开放注册时多一枚「注册新账号」。', '关闭注册时写「只能用已有账号登录」。')}
            ${accountState('已登录', 'granted', 'SIGNED IN', '已登录为 ba4st · 云端备份 1.4 M。', '云端摘要 / 自动同步 / 范围 / 三个动作 / 账号管理。')}
          </div>
          <div class="s9-bk-signed-out">
            <div class="s9-bk-signed-out-head">
              ${F.label('未登录 / SIGNED OUT')}
              ${F.note('一份表单两个按钮；开放注册时才有「注册新账号」，回车 = 登录。')}
            </div>
            <div class="s9-bk-signed-out-form">
              ${F.field({
                id: 'bk-account-username',
                label: '账号名',
                control: F.input({ id: 'bk-account-username', extra: 'autocomplete="username" autocapitalize="off" spellcheck="false"' }),
              })}
              ${F.field({
                id: 'bk-account-password',
                label: '口令',
                hint: '账号名 3–32 位，只能用字母、数字、下划线、连字符和点（不分大小写）；口令至少 8 位，建议用一句好记的长话。本站不发邮件，没有「找回口令」，请务必记牢。',
                control: F.input({ id: 'bk-account-password', type: 'password', extra: 'autocomplete="current-password"' }),
              })}
              <div class="s9-bk-actions">
                ${F.btn('登录', { variant: 'outline' })}
                ${F.btn('注册新账号', { variant: 'outline' })}
              </div>
              <p class="s9-bk-lane-note">这个服务器暂不开放注册，只能用已有账号登录。</p>
            </div>
          </div>
        </div>

        <div class="s9-bk-state-group">
          <span class="s9-label">同步状态 / SYNC STATE</span>
          <div class="s9-bk-sync-states">
            ${F.badge('正在自动同步…', 'blue')}
            ${F.badge('已自动同步（时间）')}
            ${F.badge('部分待同步 · 下次打开继续', 'gold')}
            ${F.badge('无法安全合并 · 保留两端', 'red')}
            ${F.badge('首次写入待确认', 'gold')}
            ${F.badge('获取失败 · 暂停', 'red')}
            ${F.badge('写入失败 · 自动重试', 'gold')}
            ${F.badge('上传失败 · 暂停', 'red')}
            ${F.badge('未登录 · 暂停', 'red')}
            ${F.badge('本机大量删除 · 暂停', 'red')}
          </div>
          ${F.note('以上是 tools.remote-auto-* / tools.account-auto-* / tools.sync-unresolved 的短名；完整句只在产品里出现，按通道措辞（远端 / 云端）。')}
        </div>

        <div class="s9-bk-state-group">
          <span class="s9-label">进行中 / BUSY</span>
          <div class="s9-bk-states s9-bk-states--2">
            ${accountState('导出中', 'info', 'EXPORTING', '导出按钮文字变「导出中…」；导入 / 合并 / 三个同步动作一并禁用。', '回执「已导出 N 项」到达后恢复。')}
            ${accountState('同步中', 'info', 'SYNCING', '状态行「正在自动同步…」；本地导出 / 导入同时禁用。', '自动同步与手动动作共用同一个 busy。')}
          </div>
        </div>

        <div class="s9-bk-state-group">
          <span class="s9-label">已登录视图 / SIGNED IN ANATOMY</span>
          <div class="s9-bk-signed">
            <div class="s9-bk-signed-id"><b>已登录为 ba4st</b><span>账号名与口令只用于登录；主题、语言等本机偏好不会上传。</span></div>
            <div class="s9-bk-signed-row"><span class="s9-label">云端</span><span class="s9-mono">1.4 M · 2026-12-14 09:12</span><span class="s9-bk-signed-note">无备份时写「云端还没有备份。」</span></div>
            <div class="s9-bk-signed-row"><span class="s9-label">自动</span><span>${F.switchButton({ act: 'bk-switch', on: true, ariaLabel: '示意：用在线账号自动同步', extra: 'data-channel="account" data-demo="1"' })}</span><span class="s9-bk-signed-note">与自定义远端互斥，同一时间只跑一条。</span></div>
            <div class="s9-bk-signed-row"><span class="s9-label">范围</span><span>${F.choice('不含 QSL 影像', { act: 'kit-check', state: 'off' })}</span><span class="s9-bk-signed-note">快照变小，本机影像不动。</span></div>
            <div class="s9-bk-signed-row"><span class="s9-label">动作</span><span class="s9-mono">覆盖 / 合并 / 上传</span><span class="s9-bk-signed-note">覆盖先确认；上传写完整快照。</span></div>
            <div class="s9-bk-signed-row"><span class="s9-label">管理</span><span class="s9-mono">退出 / 改口令 / 注销</span><span class="s9-bk-signed-note">注销需再输一次口令，本机数据不动。</span></div>
            ${F.note('修改口令对话框：当前口令 / 新口令 / 再输一次新口令；两次不一致就地报错。')}
          </div>
        </div>

        <div class="s9-bk-state-group">
          <span class="s9-label">守卫 / GUARDS</span>
          <div class="s9-bk-guards">
            ${guard('覆盖先确认', '「恢复（覆盖）」弹危险确认，合并不弹。')}
            ${guard('一次只跑一条', '自动同步按通道互斥，另一个开关自然关掉。')}
            ${guard('配置不进备份', '地址 / 请求头 / 账号状态不写进 JSON。')}
            ${guard('录音默认不带', 'QSO 录音只在本机，导出默认不勾。')}
            ${guard('动作后重算', '导入 / 合并 / 同步结束都重新读一次容量。')}
          </div>
        </div>
      </div>
    `, { attrs: `${S9.attrI(6)}`, flush: true, head: F.panelHead('05 状态矩阵 / STATES', '4 个账号态 · 10 个同步态 · 4 条守卫') })}

    ${F.panel('', '', `
      <div class="s9-bk-contract-body">
        <div class="s9-bk-contract" tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['模块', '读数 / 能力', '工程来源', '状态'], [
            [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名 Board', 'crates/core/src/registry.rs · core/interaction.rs', F.badge('已登记', 'accent')],
            [F.mono('本地容量'), '全部 key 的 key + value 字符数求和 → 1.7 M / 5.0 M · 33.3%', 'localStorage · util::storage::usage() · QUOTA_UNITS', F.badge('本机可得', 'accent')],
            [F.mono('分组表'), '按 key_label 归组，按占用降序取前 10', 'pages/backup/backup_tool.rs::key_label · core usage::sum_by_group', F.badge('呈现派生')],
            [F.mono('导出模块'), '通联 / QSL 影像 / 通联录音 / 其他；录音默认关', 'util::BackupModules · tools.backup-module-*', F.badge('本地写操作', 'accent')],
            [F.mono('导出'), '写出 JSON；全不选时按钮禁用；> 64 MiB 整次取消', 'util::export_backup', F.badge('用户动作')],
            [F.mono('导入'), '导入 = 覆盖；合并导入 = 两边保留', 'util::import_backup / import_backup_merge', F.badge('本地写操作', 'accent')],
            [F.mono('在线账号'), '登录 / 注册 / 改口令 / 注销 / 会话 / 云端摘要', 'GET /api/account/* · account_sync', F.badge('需后端')],
            [F.mono('自动同步'), '两条通道互斥，一次只跑一条', 'auto_sync::active_channel / set_pref', F.badge('本机设置')],
            [F.mono('同步范围'), '不含 QSL 影像（账号 / 自定义远端各一份）', 'account_sync::options · remote_sync::config', F.badge('本机设置')],
            [F.mono('自定义远端'), '获取 URL + 请求头 / 写入 URL + 方法 + 请求头', 'localStorage remote-sync · remote_sync::config', F.badge('本机设置')],
            [F.mono('手动动作'), '覆盖 / 合并 / 写入，按通道分派', 'sync_io::pull / push', F.badge('用户动作')],
            [F.mono('页尾'), '0 题 · 0 条 · 0 行', 'topic_quiz::TOPIC_TOPS / related::RELATED / ProvenanceNote', F.badge('外壳缺席')],
            [F.mono('多语言'), '标题 / 按钮 / 说明 / 词条', 'data/i18n/{zh,en,es}/{tools,settings}.json', F.badge('译文层')],
            [F.mono('空态'), '无备份 / 无云端数据 / 未登录 / 未配置远端', 'tools.account-cloud-empty 等', F.badge('必须保持空态')],
          ], { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('本页会写 localStorage 与远端接口，但不写 URL、不读日志内容；板内容量 / 云端摘要 / 账号名都是示意，不写本机、不发请求。')}
      </div>
    `, { attrs: `${S9.attrI(7)}`, flush: true, head: F.panelHead('06 数据契约 / DATA CONTRACT', contract.availability) })}

    <div class="s9-bk-foot">
      ${F.note('备份口径：本机 localStorage 是唯一事实源；账号 / 自定义远端都只是副本，配置与界面偏好不进备份。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>
  </div>`;
};
