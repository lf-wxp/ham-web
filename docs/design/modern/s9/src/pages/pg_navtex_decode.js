/* S9 CONSOLE · s9/src/pages/pg_navtex_decode.js · NAVTEX 解码器（/navtex-decode）页面级板
   功能基线：crates/app/src/pages/navtex_decoder/{navtex_decoder_page,navtex_worker}.rs
   + crates/app/src/decode_session.rs（读取 / 解码 / 取消 / 超时 / 重置）
   + crates/app/src/ui/file_drop_zone.rs（单文件拖放）
   + data/i18n/{zh,en,es}/tools.json 的 11 条 tools.navtex-* / tools.decode-* 文案
   + 路由外壳：/navtex-decode 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     NavtexDecoderPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（收信条件 + 本机会话）→ 01 收件口（空闲 + 读取 / 解码 / 错误三态）
        → 02 结果（会话条 + 报文卡）/ 03 报文读法 → 04 页尾 0 块
        → 版式 / 数据契约 / 族级参考。

   结果卡的两条报文是设计板示意样本：第一条是用 synthesize 生成的
   「GALE WARNING IN SOUTHERN ADRIATIC 25 KNOTS」解码结果（FA 79 / 44 字符 /
   0 修正 / 0 错误 / 通过）；第二条是构造的未通过分支（4 个 ■ / 4 错误 / 5 修正 /
   错误率 4.1%）。B1 / B2 / B3B4 拆分、错误率与门限条都是呈现派生，不改写 Worker 返回的
   transmitter / category / serial / chars / corrected / errors / accepted。
   真实口径与差异见 docs/design/modern/s9-navtex-decode-page-redesign.md。 */

/* 结果态示意样本（不是产品预置数据）。
   chars 按「正文长度 + 2」构造：第一条 42 + 2 = 44，与真实合成的解码读数一致；
   第二条 95 + 2 = 97，4 / 97 = 4.12%，用于展示 ≥ 4% 的未通过分支。 */
S9.NV_MESSAGES = [
  {
    transmitter: 'F',
    category: 'A',
    serial: 79,
    text: 'GALE WARNING IN SOUTHERN ADRIATIC 25 KNOTS',
    corrected: 0,
    errors: 0,
    chars: 44,
    accepted: true,
  },
  {
    transmitter: 'F',
    category: 'A',
    serial: 80,
    text: 'NAVIGATIONAL WARNING 012/12\nCHART 1234 TEMPORARY BUOY LIGHT ■■■■\nIN POSITION 43 12.5N 015 44.2E',
    corrected: 5,
    errors: 4,
    chars: 97,
    accepted: false,
  },
];

/* 五态是产品的真实分支：空闲 / 读取 / 解码 / 错误 / 结果。
   3 个中间态共用同一条状态区，结果态替换整块输入区。 */
S9.NV_STATES = [
  { key: 'idle', label: '空闲', en: 'IDLE', text: '未选文件；整块输入区可点击、可拖放。' },
  { key: 'reading', label: '读取', en: 'READING', text: '读文件阶段；可取消，取消后回到空闲。' },
  { key: 'decoding', label: '解码', en: 'DECODING', text: 'Worker 后台解码；可取消，取消后回到空闲。' },
  { key: 'error', label: '错误', en: 'ERROR', text: '失败分支；输入区不消失，可重新选择。' },
  { key: 'result', label: '结果', en: 'RESULT', text: '替换输入区：文件名、条数、重置与报文列表。' },
];

/* 报文读法卡的三组字段名逐字来自 tools.navtex-*（工具页的 NAVTEX 发端也复用这三条）。 */
S9.NV_FIELDS = [
  { key: 'B1', label: 'NAVTEX 台站字母', value: 'F' },
  { key: 'B2', label: 'NAVTEX 电报类型', value: 'A' },
  { key: 'B3B4', label: 'NAVTEX 序号', value: '79' },
];

/* 两段 100 波特 FSK 方波只画形态，不标频率；两条 FEC 轨道在末端汇成一条。 */
S9.nvWave = () => `<svg viewBox="0 0 180 30" fill="none" aria-hidden="true">
  <path d="M0 8h180M0 22h180" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="2 3"></path>
  <path d="M0 22h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10v14h10V8h10" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path>
</svg>`;


S9.B.pg_navtex_decode = () => {
  const msgs = S9.NV_MESSAGES;
  const accepted = msgs.filter((m) => m.accepted).length;
  const rejected = msgs.length - accepted;
  const contract = S9.routeDataContract('/navtex-decode', 'toolCalc');

  /* 页头：左文右收信条件；右侧仍是只读读数，不是可调参数。 */
  const head = `<div class="s9-nv-head" ${S9.attrI(1)}>
    <div class="s9-nv-head-main">
      <span class="s9-nv-kicker s9-mono">TOOLS / DECODE · MARITIME TELEX</span>
      <div class="s9-nv-title-row">
        <h2 class="s9-h s9-nv-title">NAVTEX 解码器</h2>
        <span class="s9-nv-title-en s9-mono">NAVTEX DECODER / SITOR-B</span>
        <span class="s9-nv-count s9-mono">1 个上传口 · ${S9.NV_STATES.length} 种状态 · 8 MiB 上限</span>
      </div>
      <p class="s9-nv-sub">上传 NAVTEX 录音（WAV），在浏览器里离线解码出海事安全报文</p>
      <p class="s9-nv-scope">本页只做上传 → 读取 → 解码 → 报文四步：没有频点、增益或阈值参数；文件读取与解码都在本机，音频不出浏览器。</p>
    </div>
    <div class="s9-nv-head-side">
      <div class="s9-nv-head-tools">
        <div class="s9-nv-tags">${F.tag('LOCAL · 本机')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
        ${F.btn(`数字模式知识`, { variant: 'outline', small: true, noArrow: true, href: `#/knowledge`, act: 'go', board: 'knowledge' })}
      </div>
      <div class="s9-nv-rx">
        <div class="s9-nv-rx-head">
          <span>海岸收信 / COASTAL RX</span>
          <span class="s9-mono">SITOR-B</span>
        </div>
        <div class="s9-nv-rx-freq">
          <span class="s9-nv-rx-band"><b class="s9-mono">518</b><i>kHz</i></span>
          <span class="s9-nv-rx-band"><b class="s9-mono">490</b><i>kHz</i></span>
          <span class="s9-nv-rx-lamp" aria-hidden="true"></span>
          <span class="s9-nv-rx-lamp-label s9-mono">RECEIVE</span>
        </div>
        <div class="s9-nv-rx-wave">
          ${S9.nvWave()}
          <span class="s9-nv-rx-wave-label s9-mono">100 波特 FSK · FEC 双副本</span>
        </div>
        <div class="s9-nv-rx-grid">
          <div><span>上传口</span><b class="s9-mono">1</b></div>
          <div><span>状态</span><b class="s9-mono">5</b></div>
          <div><span>上限</span><b class="s9-mono">8 MiB</b></div>
          <div><span>外传</span><b class="s9-mono">0</b></div>
        </div>
      </div>
      ${F.note('518 / 490 kHz 与 SITOR-B 取自页面说明；100 波特 FSK 与 FEC 双副本取自 NAVTEX 发端说明。波形只表示形态，不是实测频谱。')}
    </div>
  </div>`;

  /* 01 收件口：空闲态是真实拖放区；读取 / 解码 / 错误三态是同区的静态快照。 */
  const mini = (state, body) => `<div class="s9-nv-mini" data-kind="${state.key}">
    <div class="s9-nv-mini-head">
      <span class="s9-nv-mini-lamp" aria-hidden="true"></span>
      <span class="s9-nv-mini-name">${state.label} / ${state.en}</span>
    </div>
    <div class="s9-nv-mini-body">${body}</div>
    <p class="s9-nv-mini-note">${state.text}</p>
  </div>`;

  const reading = mini(S9.NV_STATES[1], `<div class="s9-nv-line">
    <i class="s9-nv-spin" aria-hidden="true"></i>
    <span>正在读取文件…</span>
    <b class="s9-mono">0.0 s</b>
  </div>
  <div class="s9-nv-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const decoding = mini(S9.NV_STATES[2], `<div class="s9-nv-line">
    <i class="s9-nv-spin" aria-hidden="true"></i>
    <span>正在后台解码，请稍候…</span>
    <b class="s9-mono">1.4 s</b>
  </div>
  <div class="s9-nv-mini-actions">${F.btn('取消', { variant: 'outline', small: true, noArrow: true })}</div>`);

  const error = mini(S9.NV_STATES[3], `${F.alert('解码失败：未识别出有效的 NAVTEX 信号', { tone: 'error' })}`);

  const intake = `${F.panel('', '', `
    <div class="s9-nv-intake-body">
      <div class="s9-nv-drop">
        ${F.dropZone({
          act: 'nv-drop',
          ariaLabel: '选择一段 NAVTEX 录音',
          text: '选择一段 NAVTEX 录音',
          note: '点击选择或拖拽音频文件到此处',
        })}
        <div class="s9-nv-drop-meta">
          ${F.tag('WAV')}${F.tag('≤ 8 MiB')}${F.tag('本机解码', { tone: 'green' })}
        </div>
        <p class="s9-nv-intake-copy">上传一段 NAVTEX 录音（518/490 kHz 海事安全电传，SITOR-B 前向纠错）。解码在 Web Worker 后台线程完成，不阻塞页面。音频不会上传到服务器。</p>
      </div>
      <div class="s9-nv-minis">
        ${reading}
        ${decoding}
        ${error}
      </div>
    </div>
    <div class="s9-nv-panel-foot">${F.note('空闲态是唯一可操作控件；读取 / 解码 / 错误三态是同一区域的静态快照，产品每次只显示一种。取消后回到空闲，错误态保留输入区。')}</div>
  `, { className: 's9-nv-intake', attrs: `${S9.attrI(2)}`, rawBody: true, head: F.panelHead('01 收件口 / INTAKE', '空闲 · 读取 · 解码 · 错误') })}`;

  /* 02 结果：会话条 + 每条报文一张电传纸条；报头三字段由结果里的
     transmitter / category / serial 拆开显示，条数与统计逐字来自结果。 */
  const msgCard = (m, i) => {
    const rate = (m.errors / Math.max(m.chars, 1)) * 100;
    const op = m.accepted ? '&lt; 4%' : '≥ 4%';
    const body = escText(m.text).replace(/■/g, '<span class="s9-nv-err" title="未纠正字符">■</span>');
    return `<article class="s9-nv-msg" data-accepted="${m.accepted ? '1' : '0'}" aria-labelledby="nv-msg-${i}">
      <span class="s9-nv-msg-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <div class="s9-nv-msg-main">
        <div class="s9-nv-msg-head">
          <h3 class="s9-nv-msg-title" id="nv-msg-${i}">报文 ${pad(i + 1)}</h3>
          <div class="s9-nv-hdr" aria-label="报头字段">
            <span class="s9-nv-hdr-cell">
              <i>${S9.NV_FIELDS[0].label}</i>
              <b class="s9-mono">${escText(m.transmitter)}</b>
            </span>
            <span class="s9-nv-hdr-cell">
              <i>${S9.NV_FIELDS[1].label}</i>
              <b class="s9-mono">${escText(m.category)}</b>
            </span>
            <span class="s9-nv-hdr-cell">
              <i>${S9.NV_FIELDS[2].label}</i>
              <b class="s9-mono">${String(m.serial).padStart(2, '0')}</b>
            </span>
          </div>
          <span class="s9-nv-state">${m.accepted ? '通过' : '未通过'}</span>
        </div>
        <div class="s9-nv-msg-meta">
          <span class="s9-nv-msg-stats s9-mono">${m.chars} 字符 · 修正 ${m.corrected} · 错误 ${m.errors}</span>
          <span class="s9-nv-msg-rate">错误率 <b class="s9-mono">${rate.toFixed(1)}%</b> <span>${op}</span></span>
        </div>
        <div class="s9-nv-tape">
          <pre>${body}</pre>
        </div>
      </div>
    </article>`;
  };

  const result = `${F.panel('', '', `
    ${F.sessionBar({
      prefix: 'nv',
      mark: S9.nvWave(),
      label: '输入文件 / INPUT',
      name: 'navtex.wav',
      meta: [{
        kind: 'count',
        html: `<b>解出 ${msgs.length} 条报文</b><span>${accepted} 通过 · ${rejected} 未通过</span>`,
      }],
      action: F.btn('解码其他文件', { variant: 'outline', small: true, noArrow: true }),
    })}
    <div class="s9-nv-msgs">${msgs.map(msgCard).join('')}</div>
    <div class="s9-nv-panel-foot">${F.note('文件名、条数、通过 / 未通过与每条统计来自解码结果；正文里的 ■ 是 Worker 给出的未纠正字符占位。示例报文只用于画版式，不写入产品。')}</div>
  `, { className: 's9-nv-result', attrs: `${S9.attrI(3)}`, rawBody: true, head: F.panelHead('02 结果 / MESSAGES', `${msgs.length} 条报文 · ${accepted} 通过 / ${rejected} 未通过`) })}`;

  /* 03 报文读法：只解释结果字段，不新增读数；门限条与错误率是呈现派生。 */
  const fieldRow = (f) => `<div class="s9-nv-lg-row">
    <span class="s9-nv-lg-key s9-mono">${f.key}</span>
    <span class="s9-nv-lg-label">${f.label}</span>
    <b class="s9-nv-lg-value s9-mono">${f.value}</b>
  </div>`;

  const legend = `${F.panel('', '', `
    <div class="s9-nv-lg-body">
      <div class="s9-nv-lg-raw">
        <span>报头 / HEADER</span>
        <b class="s9-mono">${S9.NV_FIELDS.map((f) => f.value).join(' ')}</b>
      </div>
      <div class="s9-nv-lg-fields">${S9.NV_FIELDS.map(fieldRow).join('')}</div>
      <div class="s9-nv-lg-gate">
        <div class="s9-nv-lg-gate-head">
          <span>验收 / GATE</span>
          <b class="s9-mono">错误率 &lt; 4% 通过</b>
        </div>
        <div class="s9-nv-gatebar" aria-hidden="true">
          <i class="s9-nv-gatebar-ok"></i>
          <i class="s9-nv-gatebar-no"></i>
          <span class="s9-nv-gatebar-mark"></span>
          <em class="s9-nv-gatebar-label s9-mono" style="left: 0">0%</em>
          <em class="s9-nv-gatebar-label s9-nv-gatebar-label--mid s9-mono">4%</em>
          <em class="s9-nv-gatebar-label s9-mono" style="right: 0">8%</em>
        </div>
        <p>错误率 = 错误 / 字符；每条的「通过 / 未通过」仍取 Worker 的 accepted。</p>
      </div>
      <div class="s9-nv-lg-err">
        <span class="s9-nv-lg-err-mark s9-mono" aria-hidden="true">■</span>
        <p><b>未纠正字符</b>：两个副本都无效时保留，计入「错误」。</p>
      </div>
      <div class="s9-nv-lg-local">
        ${F.tag('Web Worker')}${F.tag('音频不上传', { tone: 'green' })}${F.tag('8 MiB 上限')}
      </div>
    </div>
    <div class="s9-nv-panel-foot">${F.note('字段名逐字来自 tools.navtex-{station,kind,serial}；门限条与 ■ 解释来自解码器规则，不新增数据、不改写 accepted。')}</div>
  `, { className: 's9-nv-legend', attrs: `${S9.attrI(4)}`, rawBody: true, head: F.panelHead('03 报文读法 / HOW TO READ', '只解释结果字段') })}`;

  const deck = `<div class="s9-nv-deck">${result}${legend}</div>`;

  /* 04 页尾：路由外壳没有追加任何块；本板只标「没有」，不补题库或假链接。 */
  const after = `${F.panel('', '', `
    <div class="s9-nv-after-body">
      <div class="s9-nv-after-cell">
        <span class="s9-mono">自测 / QUIZ</span>
        <b>未登记</b>
        <p>/navtex-decode 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-nv-after-cell">
        <span class="s9-mono">相关主题</span>
        <b>未登记</b>
        <p>/navtex-decode 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-nv-after-cell">
        <span class="s9-mono">溯源行</span>
        <b>未挂载</b>
        <p>NavtexDecoderPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-nv-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-nv-after', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* 设计板专用：版式状态 / 数据契约 / 族级参考。 */
  const wire = (kind) => `<div class="s9-nv-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-nv-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-nv-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-nv-layouts">
      ${layoutCard('桌面', '', '≥ 1200px', '页头左文右 320px 收信条件；01 收件口两列（拖放区 + 三态快照）；02 结果与 03 读法 1.55 : 1；04 页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1199px', '页头纵排，收信条件整宽；01 收件口单列；02 结果与 03 读法单列；04 页尾三格收窄为纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '会话条换行、报头三字段换行、纸条字号 12.5px；01 / 02 / 03 / 04 全部单列；读法卡的门限条保留。', 'mobile')}
      ${layoutCard('状态', 'gold', '5 种', '空闲 → 读取 → 解码 → 结果；错误是读取 / 解码 / 结果之外的并列分支。产品每次只显示一种，设计板并置快照。', 'states')}
    </div>
    <div class="s9-nv-layouts-foot">${F.note('本页没有筛选、排序、详情抽屉、历史、收藏或导出；「状态」只有会话状态机与版式重排。')}</div>
  `, { className: 's9-nv-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种状态') })}`;

  const contractPanel = `${F.panel('', '', `
    <div class="s9-nv-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 分组 / 签名；产品 PageSignature 为 Lab', 'crates/core/src/registry.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('上传入口'), '1 个拖放区；accept audio/wav,.wav；上限 8 MiB', 'FileDropZone + MAX_UPLOAD_BYTES', F.badge('本机读取')],
          [F.mono('会话状态'), 'reading / processing / elapsed / cancel / reset', 'DecodeSession（decode_session.rs）', F.badge('本地异步')],
          [F.mono('解码结果'), 'messages[] × 8 字段：transmitter / category / serial / text / corrected / errors / chars / accepted', 'navtex_worker.rs::parse_message', F.badge('随文件可得', 'accent')],
          [F.mono('解码器'), 'public/decode-worker.js + public/navtex-worker/navtex_worker_bg.wasm', 'Web Worker · 音频不上传', F.badge('本机')],
          [F.mono('错误回执'), '文件过大 / 文件读取或发送失败 / 无法创建 Worker / 超时 / 通用失败 / 未识别出有效的 NAVTEX 信号', 'data/i18n/{zh,en,es}/{tools,radio}.json', F.badge('界面词典', 'accent')],
          [F.mono('空态策略'), '未选文件不预置报文；失败显示错误而不是空列表；0 条只显示摘要、不补卡', '页面状态机', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '中文文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/tools.json · data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
          [F.mono('派生层'), 'B1 / B2 / B3B4 拆分、错误率、门限条、■ 高亮、三态快照', '设计板呈现 · 不改写 Worker 结果', F.badge('派生')],
          [F.mono('示例数据'), 'navtex.wav 的 2 条报文：FA 79 通过 / FA 80 未通过', '设计板示意样本 · 非业务读数', F.badge('示意样本')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('报头拆分、错误率与门限条都是版式层：核心返回的是 transmitter / category / serial / chars / corrected / errors / accepted；B1 / B2 / B3B4 是同一组字段的读法，不是新解码。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-nv-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-nv-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 收件口（拖放 + 状态快照）→ 02 结果 / 03 读法 → 04 页尾 → 版式 / 契约'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.dropZone · F.alert · F.btn · F.table · F.note'],
          ['差异清单', `本页 = 1 个上传口 + 5 种状态 + ${msgs.length} 条示例报文；无参数、搜索、筛选、详情、导出、历史或本地存储。`],
          ['相邻页面', '/modes 数字模式；/tools 计算器目录；/apt-decoder APT 云图解码；/sstv-decode SSTV；/wspr-decode WSPR；/rtty-decode RTTY。本页只解 NAVTEX WAV。'],
          ['覆盖路由', '/navtex-decode · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-nv-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 单文件解码') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-nv-page">
    ${head}
    ${intake}
    ${deck}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
