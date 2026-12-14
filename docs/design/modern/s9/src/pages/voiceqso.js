/* S9 CONSOLE · s9/src/pages/voiceqso.js · 话音通联（/voice-qso）页面级板
   功能基线：crates/app/src/pages/voice_qso/{voice_qso_page,texts}.rs
   + crates/core/src/voice_qso.rs（剧本 / 60 秒窗口 / 七项 / review）
   + crates/app/src/{mic_recorder,speech}.rs
   + data/i18n/zh/radio.json（radio.voice-*）+ shell.json（shell.voice-qso）。
   版面：页头（身份 + 60 秒表盘）→ 台站条（说明 / 呼号 / 语言 / 换对手）
        → 4 格规格 → 常驻收发条（TX 键 / 计时 / 连续 60 秒窗 / 七项进度）
        → 01 对方来电 → 02 七项报话单 → 03 评判
        → 04 状态与边界 → 05 页尾 → 数据契约 / 改版对照 / 族级参考。
   板内呼号、剧本、录音与评判都是示意样本，不是业务读数；不新增语音识别、评分、存档、
   历史、分享或第二个朗读引擎。真实口径见 docs/design/modern/s9-voice-qso-page-redesign.md。 */

/* 七项与顺序：与 core/voice_qso.rs 的 ITEMS 逐字一致（含括号里的说明）。 */
S9.VQ_ITEMS = [
  { id: 'callsigns', label: '双方呼号（用字母解释法拼读）' },
  { id: 'report', label: '给对方的信号报告（如「五九」）' },
  { id: 'name', label: '你的名字' },
  { id: 'qth', label: '你的 QTH（所在地）' },
  { id: 'rig', label: '你的设备' },
  { id: 'antenna', label: '你的天线' },
  { id: 'signoff', label: '以 73 收尾，再报双方呼号' },
];

/* 两套脚本是同一场：BG6XYZ ↔ JA3ABC / 弘 / 大阪 / FT-710 / 三单元八木，
   只换语言；句子按 voice_qso.rs 的 partner_speech / model_reply 逐句拼。 */
S9.VQ_SCRIPTS = {
  zh: {
    tag: 'zh-CN',
    partner: 'Bravo Golf 六 X-ray Yankee Zulu，这里是Juliett Alfa 三 Alfa Bravo Charlie。你的信号报告是五九。我叫弘，弘。我的 QTH 在大阪。我用的设备是 FT-710，天线是三单元八木。Bravo Golf 六 X-ray Yankee Zulu，这里是Juliett Alfa 三 Alfa Bravo Charlie，请回答。',
    model: 'Juliett Alfa 三 Alfa Bravo Charlie，这里是Bravo Golf 六 X-ray Yankee Zulu。谢谢你的呼叫。你的信号报告是五七。我叫老王，我的 QTH 在武汉。我用的设备是 IC-7300，天线是偶极子天线。七三，Juliett Alfa 三 Alfa Bravo Charlie，这里是Bravo Golf 六 X-ray Yankee Zulu。',
  },
  en: {
    tag: 'en-US',
    partner: 'Bravo Golf Six X-ray Yankee Zulu, this is Juliett Alfa Three Alfa Bravo Charlie. You are five nine. My name is Hiro, Hiro. My QTH is Osaka. I am running a FT-710 and a three-element Yagi. Bravo Golf Six X-ray Yankee Zulu, this is Juliett Alfa Three Alfa Bravo Charlie, over.',
    model: 'Juliett Alfa Three Alfa Bravo Charlie, this is Bravo Golf Six X-ray Yankee Zulu. Thank you for the call. Your report is five seven. My name is Wang, my QTH is Wuhan. I am running a IC-7300 and a dipole. Seventy-three, Juliett Alfa Three Alfa Bravo Charlie, this is Bravo Golf Six X-ray Yankee Zulu.',
  },
};

/* 板内固定样本：已结束的一轮（47 秒、七项里漏了第 5 项「你的设备」）。 */
S9.VQ_SAMPLE = { me: 'BG6XYZ', partner: 'JA3ABC', elapsed: 47, limit: 60, checked: [0, 1, 2, 3, 5, 6] };
S9.VQ_COUNT = { limit: 60, items: 7, langs: 2, upload: 0, quiz: 0, related: 0, provenance: 0 };

/* 七项自评：板内与产品同一口径——未勾的就是漏项，顺序即台账顺序。 */
S9.vqChecked = (i) => S9.VQ_SAMPLE.checked.includes(i);
S9.vqMissing = () => S9.VQ_ITEMS.filter((_, i) => !S9.vqChecked(i)).map(x => x.label);

/* 板内自评同步：只改 n / 7、评判里的漏项行与印章，不碰计时；
   口径与产品的 `review()` + `Memo` 一致：未勾的就是漏项，顺序即台账顺序。 */
S9.vqSync = () => {
  const rows = $$('#board [data-vq-row]');
  if (!rows.length) return;
  const missing = [];
  rows.forEach((row) => {
    const box = $('.s9-choice', row);
    if (!box || box.dataset.state !== 'on') missing.push(row.dataset.vqLabel);
  });
  const done = rows.length - missing.length;
  $$('#board [data-vq-count]').forEach((el) => { el.textContent = String(done); });
  $$('#board [data-vq-done]').forEach((el) => { el.textContent = `${done} / ${rows.length}`; });
  const miss = $('#board [data-vq-missing]');
  const ok = $('#board [data-vq-ok]');
  const verdict = $('#board .s9-vq-verdict');
  if (miss) {
    miss.textContent = missing.length ? `漏了：${missing.join(' · ')}` : '';
    miss.hidden = missing.length === 0;
  }
  if (ok) ok.hidden = missing.length > 0;
  if (verdict) verdict.dataset.state = missing.length ? 'missing' : 'complete';
  const stamp = $('#board [data-vq-stamp]');
  if (stamp) stamp.textContent = missing.length ? '漏项' : '齐全';
  const stampSub = $('#board .s9-vq-stamp-sub');
  if (stampSub) stampSub.textContent = missing.length ? 'MISSING' : 'COMPLETE';
};

/* ---------- 页头：60 秒表盘（一轮结束样本） ---------- */
S9.vqDial = (done = S9.VQ_SAMPLE.elapsed, limit = S9.VQ_SAMPLE.limit) => {
  const r = 66;
  const circ = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, done / limit));
  const angle = (t) => (t / limit) * Math.PI * 2 - Math.PI / 2;
  const tick = (t, len) => {
    const a = angle(t);
    const x1 = 100 + Math.cos(a) * (84 - len);
    const y1 = 100 + Math.sin(a) * (84 - len);
    const x2 = 100 + Math.cos(a) * 84;
    const y2 = 100 + Math.sin(a) * 84;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"></line>`;
  };
  const num = (t) => {
    const a = angle(t);
    const x = 100 + Math.cos(a) * 90;
    const y = 100 + Math.sin(a) * 90;
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${t}</text>`;
  };
  const endA = angle(done > limit ? limit : done);
  const endX = 100 + Math.cos(endA) * r;
  const endY = 100 + Math.sin(endA) * r;
  return `<figure class="s9-vq-dial">
    <svg viewBox="0 0 200 200" role="img" aria-label="一轮回复的 60 秒窗口示意：已用 ${done} 秒，共 ${limit} 秒；这是结束样本，不是实时计时。">
      <circle class="s9-vq-dial-ring" cx="100" cy="100" r="${r}"></circle>
      <circle class="s9-vq-dial-arc" cx="100" cy="100" r="${r}" stroke-dasharray="${(circ * ratio).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 100 100)"></circle>
      <circle class="s9-vq-dial-dot" cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="5"></circle>
      <g class="s9-vq-dial-ticks">${[0, 15, 30, 45].map(t => tick(t, 0)).join('')}${[5, 10, 20, 25, 35, 40, 50, 55].map(t => tick(t, 3)).join('')}</g>
      <g class="s9-vq-dial-nums">${[0, 15, 30, 45].map(num).join('')}</g>
      <text class="s9-vq-dial-center" x="100" y="96">${done}</text>
      <text class="s9-vq-dial-center-sub" x="100" y="116">/ ${limit} 秒</text>
    </svg>
    <figcaption class="s9-vq-dial-cap">
      <i>一轮回复的 60 秒窗口 · 结束样本</i>
    </figcaption>
  </figure>`;
};

/* ---------- 4 格规格：固定口径，不是实时读数 ---------- */
S9.vqSpec = (value, unit, label, sub, tone) => `<div class="s9-vq-spec-cell" data-tone="${tone}" role="listitem">
  <div class="s9-vq-spec-num"><b class="s9-mono">${value}</b><span class="s9-mono">${unit}</span></div>
  <span class="s9-vq-spec-label">${label}</span>
  <i>${sub}</i>
</div>`;

/* ---------- 台站条：说明 + 本台呼号 + 脚本语言 + 换对手 ---------- */
S9.vqStation = () => {
  const S = S9.VQ_SAMPLE;
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-station-h">会话设置：本台呼号、通话脚本语言与更换对手</h3>
    <div class="s9-vq-station-grid">
      <div class="s9-vq-cell">
        <span class="s9-vq-cell-label s9-mono">你的呼号</span>
        <b class="s9-vq-me s9-mono">${S.me}</b>
        <span class="s9-vq-cell-hint">取自日志的台站信息，没填就用示例</span>
      </div>
      <div class="s9-vq-cell">
        <span class="s9-vq-cell-label s9-mono">通话语言</span>
        <div class="s9-vq-langs" role="group" aria-label="通话脚本语言">
          ${F.chip('中文通话', { act: 'vq-lang', data: { lang: 'zh' }, on: true, extra: 'aria-pressed="true"' })}
          ${F.chip('英文通话', { act: 'vq-lang', data: { lang: 'en' }, on: false, extra: 'aria-pressed="false"' })}
        </div>
        <span class="s9-vq-cell-hint">脚本独立于界面语言；切脚本不换对手</span>
      </div>
      <div class="s9-vq-cell">
        <span class="s9-vq-cell-label s9-mono">对手</span>
        <div class="s9-vq-cell-action">
          ${F.btn('换个对手', { variant: 'outline', small: true })}
        </div>
        <span class="s9-vq-cell-hint">重置计时、自评与文字，并丢掉这次录音</span>
      </div>
    </div>
  `, { className: 's9-vq-station', attrs: `aria-labelledby="vq-station-h" ${S9.attrI(1)}`, rawBody: true, tag: 'section', head: F.panelHead('会话设置 / SESSION', '本台呼号 · 脚本语言 · 换对手') })}`;
};

/* ---------- 常驻收发条：一档的完整内容 ---------- */
S9.vqPhase = (key) => {
  const S = S9.VQ_SAMPLE;
  const cfg = {
    idle: {
      state: '待发', lamp: 0, mic: 'MIC · OFF', clock: '01:00', label: '限时 60 秒',
      note: 'LIMIT 01:00 · ELAPSED 00 s', done: 0, ptt: '开始回复', tone: 'accent',
      pttNote: '先听 01 的来电；按主键才开始计时，麦克风权限也在那一刻申请。',
      micline: '麦克风未开启 · 录音只在本机，结束后在 03 回放。', micState: 'off',
      timerLabel: '限时 60 秒',
    },
    run: {
      state: '发射中', lamp: 1, mic: 'MIC · REC', clock: '00:18', label: '还剩 18 秒',
      note: 'LIMIT 01:00 · ELAPSED 00:42', done: 42, ptt: '回复完毕', tone: 'accent',
      pttNote: '同一枚键兼作 TX 灯：回复期间常亮，结束后回到「开始回复」。',
      micline: '正在录音：只在本机，只用来回放你的声音，不识别、不上传。', micState: 'rec',
      timerLabel: '还剩 18 秒',
    },
    ended: {
      state: '已结束', lamp: 0, mic: 'MIC · OFF', clock: '00:47', label: '用时 47 秒',
      note: 'LIMIT 01:00 · OVER 00 s', done: S.elapsed, ptt: '开始回复', tone: 'accent',
      pttNote: '评判在 03：漏项、用时与参考答案同屏；再按一次开始下一轮。',
      micline: '本轮录音已留在本机 · 回放见 03；换对手即丢弃。', micState: 'off',
      timerLabel: '用时 47 秒',
    },
  }[key];
  const pips = S9.VQ_ITEMS.map((item, i) => `<button class="s9-vq-pip" type="button" data-act="vq-item" data-vq-index="${i}" data-state="${S9.vqChecked(i) ? 'on' : 'off'}" role="checkbox" aria-checked="${S9.vqChecked(i)}" aria-label="${escText(item.label)}" title="${escText(item.label)}"><span class="s9-mono" aria-hidden="true">${i + 1}</span></button>`).join('');
  const pct = Math.min(100, (cfg.done / S.limit) * 100);
  return `<div class="s9-vq-state" data-vq-phase="${key}">
    <div class="s9-vq-bar">
      <span class="s9-vq-lamp" data-on="${cfg.lamp}" aria-hidden="true"></span>
      <span class="s9-mono">TX · ${cfg.state}</span>
      <span class="s9-vq-bar-mic s9-mono">${cfg.mic}</span>
    </div>
    <div class="s9-vq-control">
      <div class="s9-vq-clock">
        ${F.seven(cfg.clock, { valueAttrs: `role="timer" aria-label="${cfg.timerLabel}"` })}
        <div class="s9-vq-clock-side">
          <b>${cfg.label}</b>
          <span class="s9-mono">${cfg.note}</span>
        </div>
      </div>
      <div class="s9-vq-ptt-row">
        ${F.btn(cfg.ptt, { tx: true, variant: cfg.tone, className: 's9-vq-ptt' })}
        <p class="s9-vq-ptt-note">${cfg.pttNote}</p>
      </div>
    </div>
    <div class="s9-vq-window-row">
      <div class="s9-vq-window" role="img" aria-label="60 秒发射窗：已用 ${cfg.done} 秒，共 ${S.limit} 秒；这是计时窗，不是录音波形。">
        <span class="s9-vq-window-track">
          <i class="s9-vq-window-fill" style="width:${pct.toFixed(1)}%"></i>
          ${cfg.done > 0 ? `<i class="s9-vq-window-now" style="left:${pct.toFixed(1)}%"></i>` : ''}
          <i class="s9-vq-window-tick" style="left:25%"></i>
          <i class="s9-vq-window-tick" style="left:50%"></i>
          <i class="s9-vq-window-tick" style="left:75%"></i>
        </span>
        <span class="s9-vq-window-scale s9-mono" aria-hidden="true"><span>0</span><span>15</span><span>30</span><span>45</span><span>60 s</span></span>
      </div>
      <div class="s9-vq-pips" role="group" aria-label="七项自评进度（可勾选）">${pips}</div>
      <div class="s9-vq-pip-count"><b class="s9-mono" data-vq-count>6</b><span class="s9-mono">/ ${S9.VQ_ITEMS.length}</span></div>
    </div>
    ${cfg.micState === 'rec' ? `<p class="s9-vq-mic" data-state="rec" role="status"><i aria-hidden="true"></i>${cfg.micline}</p>` : ''}
  </div>`;
};

/* ---------- 常驻收发条：外壳 + 三档预览 ---------- */
S9.vqDeck = () => `<section class="s9-vq-deck" data-vq-mode="ended" aria-labelledby="vq-deck-h" ${S9.attrI(4)}>
  <div class="s9-vq-deck-head">
    <div class="s9-vq-deck-title">
      <span class="s9-vq-kicker s9-mono">TX CONSOLE · 常驻收发条</span>
      <h3 id="vq-deck-h">发射台：计时、发射键、60 秒窗与七项进度</h3>
    </div>
    <div class="s9-vq-preview">
      <span class="s9-vq-preview-label s9-mono">板内预览</span>
      <div class="s9-vq-phases" role="group" aria-label="板内预览：回复阶段">
        ${F.chip('待开始', { act: 'vq-phase', data: { phase: 'idle' }, on: false, sm: true, extra: 'aria-pressed="false"' })}
        ${F.chip('回复中', { act: 'vq-phase', data: { phase: 'run' }, on: false, sm: true, extra: 'aria-pressed="false"' })}
        ${F.chip('已结束', { act: 'vq-phase', data: { phase: 'ended' }, on: true, sm: true, extra: 'aria-pressed="true"' })}
      </div>
      <span class="s9-vq-preview-note">只切呈现，不改计时、录音与评判口径。</span>
    </div>
  </div>
  ${S9.vqPhase('idle')}
  ${S9.vqPhase('run')}
  ${S9.vqPhase('ended')}
  <div class="s9-vq-deck-foot">
    <span class="s9-mono">LOCAL · 不识别 · 不上传 · 不存盘</span>
    <span class="s9-vq-deck-foot-note">结束即停表；恰好 60 秒不算超时。滚动时本条吸顶，计时与主键始终可见。</span>
  </div>
</section>`;

/* ---------- 01 对方来电 ---------- */
S9.vqRx = () => {
  const script = (key) => `<p class="s9-vq-transcript-text" data-vq-script="${key}" lang="${S9.VQ_SCRIPTS[key].tag}"${key === 'en' ? ' hidden' : ''}>${escText(S9.VQ_SCRIPTS[key].partner)}</p>`;
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-rx-h">对方来电：播放整段语音合成，可看或收起与朗读逐字一致的原文</h3>
    <div class="s9-vq-rx-toolbar">
      ${F.btn(F.iconSvg('volume', { className: 's9-ico-inline' }) + '播放来电', { variant: 'outline', small: true, noArrow: true })}
      ${F.btn('收起文字', { small: true, noArrow: true, extra: 'aria-expanded="true" title="产品里再点一次即收起，结束后自动亮出"' })}
      <span class="s9-vq-tts s9-mono" data-vq-tts>TTS · zh-CN</span>
    </div>
    <p class="s9-vq-rx-lead">先听，抄下对方的呼号、名字、QTH、设备和天线；听不清可以重放，需要时再看文字。</p>
    <p class="s9-vq-rx-hint">声音与断句因浏览器而异；没有对应语音包时退回默认语音，不报错。</p>
    <div class="s9-vq-transcript">
      <div class="s9-vq-transcript-bar">
        <span class="s9-mono">RX TEXT · 与朗读逐字一致</span>
        <span class="s9-mono">结束自动亮出</span>
      </div>
      ${script('zh')}
      ${script('en')}
      <p class="s9-vq-transcript-foot">结束后自动亮出原文，便于对照；在此之前由你决定看不看。</p>
    </div>
  `, { className: 's9-vq-rx', attrs: `aria-labelledby="vq-rx-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('01 对方来电 / RECEIVE', 'RX · 可重放 · 文字可隐藏') })}`;
};

/* ---------- 02 七项报话单 ---------- */
S9.vqSheet = () => {
  const rows = S9.VQ_ITEMS.map((item, i) => `<li data-vq-row data-vq-label="${escText(item.label)}">
    <span class="s9-vq-idx s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    ${F.choice(item.label, { act: 'vq-item', state: S9.vqChecked(i) ? 'on' : 'off', extra: `data-vq-index="${i}"` })}
  </li>`).join('');
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-sheet-h">七项自评：按建议顺序勾选这一轮说到的内容</h3>
    <div class="s9-vq-sheet-body">
      <div class="s9-vq-sheet-lead">
        <p>你说到了哪几项？<span class="s9-vq-sheet-lead-note">自评：这里不识别语音</span></p>
        <div class="s9-vq-sheet-count"><b class="s9-mono" data-vq-count>6</b><span class="s9-mono">/ 7</span></div>
      </div>
      <ol class="s9-vq-list">${rows}</ol>
      <p class="s9-vq-sheet-foot">顺序即建议的说话顺序；结束后补勾或取消，03 的完整度与漏项行会跟着变。</p>
    </div>
  `, { className: 's9-vq-sheet', attrs: `aria-labelledby="vq-sheet-h" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('02 七项报话单 / SCRIPT', '01–07 · 顺序即建议的说话顺序') })}`;
};

/* ---------- 03 评判 ---------- */
S9.vqDebrief = () => {
  const S = S9.VQ_SAMPLE;
  const missing = S9.vqMissing();
  const wave = Array.from({ length: 34 }, (_, i) => `<i style="--h:${Math.round(16 + rnd(i, 5) * 84)}%"></i>`).join('');
  return `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-debrief-h">评判：完整度、用时、超时、漏项、参考答案与本机录音回放</h3>
    <div class="s9-vq-verdict" data-state="${missing.length ? 'missing' : 'complete'}">
      <div class="s9-vq-stamp" aria-hidden="true">
        <span class="s9-vq-stamp-word" data-vq-stamp>${missing.length ? '漏项' : '齐全'}</span>
        <span class="s9-vq-stamp-sub s9-mono">${missing.length ? 'MISSING' : 'COMPLETE'}</span>
      </div>
      <div class="s9-vq-verdict-cell" data-tone="green">
        <span class="s9-label">完整度</span>
        <b class="s9-mono" data-vq-done>${S9.VQ_ITEMS.length - missing.length} / ${S9.VQ_ITEMS.length}</b>
        <i>按七项自评计</i>
      </div>
      <div class="s9-vq-verdict-cell" data-tone="blue">
        <span class="s9-label">用时</span>
        <b class="s9-mono">00:${S.elapsed}</b>
        <i>限时 01:00</i>
      </div>
      <div class="s9-vq-verdict-cell">
        <span class="s9-label">超时</span>
        <b class="s9-mono">00 秒</b>
        <i>恰好 60 秒不算超时</i>
      </div>
    </div>
    <div class="s9-vq-verdict-lines" role="status">
      <p class="s9-vq-verdict-miss" data-vq-missing>漏了：${missing.map(escText).join(' · ')}</p>
      <p class="s9-vq-verdict-ok" data-vq-ok${missing.length ? ' hidden' : ''}>七项都说到了，也没有超时。</p>
    </div>
    <div class="s9-vq-debrief-grid">
      <div class="s9-vq-model">
        <div class="s9-vq-subhead"><h4>参考答案</h4><span class="s9-mono">MODEL REPLY</span></div>
        <p class="s9-vq-model-note">名字、QTH、设备与天线是示例，不是你的资料。</p>
        <div class="s9-vq-model-text">
          <p data-vq-script="zh" lang="zh-CN">${escText(S9.VQ_SCRIPTS.zh.model)}</p>
          <p data-vq-script="en" lang="en-US" hidden>${escText(S9.VQ_SCRIPTS.en.model)}</p>
        </div>
      </div>
      <div class="s9-vq-audio">
        <div class="s9-vq-subhead"><h4>回放你的声音</h4><span class="s9-mono">LOCAL</span></div>
        <div class="s9-vq-player" role="group" aria-label="本机录音回放示意：47 秒">
          <button class="s9-vq-play" type="button" aria-label="回放本机录音（示意，不播音）">${F.iconSvg('play', { className: 's9-ico-inline' })}</button>
          <span class="s9-vq-wave" aria-hidden="true">${wave}</span>
          <span class="s9-mono">00:47</span>
        </div>
        <p class="s9-vq-audio-note">本机录音 · 不识别、不上传；换对手即丢弃。</p>
      </div>
    </div>
  `, { className: 's9-vq-debrief', attrs: `aria-labelledby="vq-debrief-h" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('03 评判 / DEBRIEF', '结束后出现 · 漏项 / 超时 / 参考答案') })}`;
};

/* ---------- 状态样本 / 版式卡 ---------- */
S9.vqStateCard = (label, tone, title, body, foot) => `<div class="s9-vq-state-card" data-tone="${tone}">
  <span class="s9-vq-state-label s9-mono">${label}</span>
  <b class="s9-vq-state-title">${title}</b>
  <p>${body}</p>
  <span class="s9-vq-state-foot s9-mono">${foot}</span>
</div>`;

S9.vqLayoutCard = (label, tone, range, body) => `<div class="s9-vq-layout" data-tone="${tone}">
  ${F.tag(label, { tone })}
  <b class="s9-mono">${range}</b>
  <p>${body}</p>
</div>`;


/* 设计板里 #board 默认 overflow:hidden，常驻条无法相对 .s9-canvas 吸顶；
   本页板放开溢出后，用滚动位置给常驻条一个 stuck 标记，用来盖住
   画布 24px 内距里露出的上一块尾部。产品侧直接用 position: sticky，不需要这段。 */
S9.vqMount = () => {
  const canvas = $('.s9-canvas');
  const deck = $('#board .s9-vq-deck');
  if (!canvas || !deck) return;
  if (S9.vqScroll) canvas.removeEventListener('scroll', S9.vqScroll);
  const apply = () => {
    if (!deck.isConnected) {
      canvas.removeEventListener('scroll', S9.vqScroll);
      return;
    }
    const c = canvas.getBoundingClientRect();
    const d = deck.getBoundingClientRect();
    deck.dataset.stuck = d.top <= c.top + 25 && d.top > c.top - 4 ? '1' : '0';
  };
  S9.vqScroll = apply;
  canvas.addEventListener('scroll', apply, { passive: true });
  apply();
};

/* ---------- 页面板 ---------- */
S9.B.voiceqso = () => {
  const C = S9.VQ_COUNT;
  const S = S9.VQ_SAMPLE;
  const contract = S9.routeDataContract('/voice-qso', 'toolTrain');
  const missing = S9.vqMissing();

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-vq-head" ${S9.attrI(1)}>
    <div class="s9-vq-head-main">
      <span class="s9-vq-kicker s9-mono">VOICE / HF PHONE</span>
      <div class="s9-vq-title-row">
        <h2 class="s9-h s9-vq-title">话音通联</h2>
        <span class="s9-vq-title-en s9-mono">VOICE QSO DRILL</span>
      </div>
      <p class="s9-vq-sub">HF 话音：对方叫过来，你限时回呼号、报告、名字、QTH、设备与天线，再说 73</p>
      <p class="s9-vq-scope"><span class="s9-mono">SCOPE</span>不做语音识别：本机录音只用来回放，说到了哪几项由你自评打勾；对方来电用浏览器自带的语音合成朗读。</p>
      <p class="s9-vq-intro">对方（语音合成）会报上呼号、给你信号报告，再说他的名字、QTH、设备与天线，最后说 over。轮到你时，在限定时间里回一整段：双方呼号、给对方的报告、你的名字、QTH、设备、天线，再以 73 收尾。</p>
      <details class="s9-vq-intro-details">
        <summary>练习说明 · HOW IT WORKS</summary>
        <p>对方（语音合成）会报上呼号、给你信号报告，再说他的名字、QTH、设备与天线，最后说 over。轮到你时，在限定时间里回一整段：双方呼号、给对方的报告、你的名字、QTH、设备、天线，再以 73 收尾。</p>
      </details>
      <div class="s9-vq-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-vq-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>听来电</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">02</b>说一段</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>自评与评判</span>
      </div>
      <div class="s9-vq-tags">
        ${F.tag('LOCAL · 录音不上传', { tone: 'accent' })}
        ${F.tag('TTS · 浏览器朗读', { tone: 'blue' })}
        ${F.tag('SELF-ASSESS · 自评')}
        ${F.tag('SIG · PRACTICE')}
      </div>
    </div>
    <div class="s9-vq-head-side">
      ${S9.vqDial()}
      <p class="s9-vq-dial-note">先听 01，再用 60 秒回一整段；计时与主键在下方常驻条，滚动时吸顶。</p>
    </div>
  </div>`;

  /* ---------- 4 格规格 ---------- */
  const spec = `<div class="s9-vq-spec" role="list" aria-label="本页固定规格" ${S9.attrI(2)}>
    ${S9.vqSpec('60', '秒', '发射窗', '恰好 60 秒不算超时', 'accent')}
    ${S9.vqSpec('07', '项', '自评', '顺序即建议的说话顺序', 'gold')}
    ${S9.vqSpec('02', '套', '脚本', '中文 / 英文 · 切换不换对手', 'blue')}
    ${S9.vqSpec('00', '次', '上传', '只在本机回放，不识别', 'green')}
  </div>`;

  /* ---------- 04 状态与边界 ---------- */
  const demos = `<div class="s9-vq-states">
    ${S9.vqStateCard('IDLE · 待发', 'blue', '限时 60 秒', '还没计时，也没有录音；按主键才开始本轮。', 'phase=Idle · mic=Off')}
    ${S9.vqStateCard('RUN · 发射中', 'accent', '还剩 18 秒', 'TX 键常亮、麦克风录音中；到 0 后继续显示「已超时 N 秒」，不清零。', 'phase=Running · mic=Recording')}
    ${S9.vqStateCard('MIC · 不可用', 'gold', '没有可用的麦克风或没有授权：这一轮只计时，不录音。', '授权被拒、没有设备或浏览器不支持 MediaRecorder 都走这条；结束后也没有回放。', 'phase=Running · mic=Unavailable')}
    ${S9.vqStateCard('END · 七项齐全', 'green', '七项都说到了，也没有超时。', '漏项为空、超时为 0 才给这句；缺一项或超一秒都不算。', 'review().complete() === true')}
    ${S9.vqStateCard('END · 漏项', 'red', '漏了：你的设备', '漏项按建议顺序列出，用「 · 」连接；结束后再改自评，这一行实时变长或变短。', 'Review.missing')}
    ${S9.vqStateCard('END · 超时', 'red', '超时 3 秒（限时 60 秒）。', '恰好 60 秒仍算未超时；61 秒起每秒都报，漏项行可以同时出现。', 'Review.overtime_secs')}
  </div>`;

  const states = [
    ['待开始', '显示「限时 60 秒」，主键「开始回复」，没有录音', 'phase=Idle · mic=Off'],
    ['点开始', '立刻进入计时并申请麦克风；显示「还剩 60 秒」', '计时 200 ms 刷新'],
    ['回复中', '「还剩 N 秒」→ 0 后「已超时 N 秒」；TX 键常亮', 'Clock::Left / Over 向上取整'],
    ['麦克风不可用', '「没有可用的麦克风或没有授权…」；照常计时', 'Mic::Unavailable · 无回放'],
    ['结束 · 齐全', '「七项都说到了，也没有超时。」', 'missing 空且 overtime=0'],
    ['结束 · 漏项', '「漏了：A · B」，按建议顺序', 'review().missing'],
    ['结束 · 超时', '「超时 N 秒（限时 60 秒）。」', '恰好 60 秒不算超时'],
    ['结束后改自评', '完整度、漏项行与常驻条的 n / 7 实时变化', 'Memo 依赖 ticks'],
    ['换个对手', '计时、自评、文字、录音与回放全部清空', '吊销 blob URL'],
    ['离开页面', '录音器取消，blob URL 吊销', 'on_cleanup · 代数防竞态'],
    ['切换脚本语言', '只换来电、参考答案与朗读标签；对手不换', 'lang 信号'],
    ['浏览器无语音包', '朗读退回默认语音，不报错', 'Web Speech API'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('必须') ? 'accent' : '')]);
  const layouts = `<div class="s9-vq-layout-block">
    <div class="s9-vq-subhead"><h4>版式档位</h4><span class="s9-mono">LAYOUT · 360–1440</span></div>
    <div class="s9-vq-layouts">
      ${S9.vqLayoutCard('桌面', 'accent', '≥ 1025px', '页头左文右 248px 表盘；台站条 3 列；常驻条两栏（计时 / 窗与七格）；03 两栏。')}
      ${S9.vqLayoutCard('中桌面', 'blue', '901–1024px', '页头纵排、表盘整宽并左对齐；常驻条仍两栏，正文变窄。')}
      ${S9.vqLayoutCard('平板', 'violet', '≤ 900px', '台站条两列、对手行整宽；常驻条改单栏（计时在上、窗与七格在下）；03 单栏。')}
      ${S9.vqLayoutCard('窄屏 / 手机', 'gold', '≤ 720 / 480px', '规格 2×2；常驻条取消吸顶；计时与发射键同排；七格 30px；评判 2×2；宽表独立滚动。')}
    </div>
  </div>`;
  const statesPanel = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-states-h">状态、边界与版式档位：待发、回复中、麦克风不可用、齐全、漏项与超时</h3>
    ${F.alert('录音只回放，评判只来自七项勾选与用时；不做语音识别，也不给分数。', { tone: 'info' })}
    ${demos}
    <div class="s9-vq-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
      ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
    </div>
    ${layouts}
  `, { className: 's9-vq-states-panel', attrs: `aria-labelledby="vq-states-h" ${S9.attrI(8)}`, rawBody: true, tag: 'section', head: F.panelHead('04 状态与边界 / STATES & SCOPE', `${states.length} 条状态 · 4 档版式`) })}`;

  /* ---------- 05 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="vq-after-h">页尾：不做语音识别的说明与未登记的外壳块</h3>
    <p class="s9-vq-source">不做语音识别：本机录音只用来回放，说到了哪几项由你自评打勾。对方来电用浏览器自带的语音合成朗读，声音与断句因浏览器而异；脚本是通用的 HF 话音套路，各国的习惯用语略有不同。</p>
    <p class="s9-vq-after-label s9-mono">板内交代 · 不进入产品页</p>
    <div class="s9-vq-after-grid">
      <div><span class="s9-mono">自测 · 0 题</span><p>topic_quiz::TOPIC_TOPS 未登记 /voice-qso，外壳不追加题目；本板不画假按钮。</p></div>
      <div><span class="s9-mono">相关主题 · 0 条</span><p>related::RELATED 未登记 /voice-qso；导航里出现本页只是其它页面的相关项。</p></div>
      <div><span class="s9-mono">溯源 · 未挂载</span><p>页面未挂 ProvenanceNote；数据与录音口径写在台站条、常驻条与 03 评判。</p></div>
    </div>
  `, { className: 's9-vq-after', attrs: `aria-labelledby="vq-after-h" ${S9.attrI(9)}`, rawBody: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', `自测 ${C.quiz} 题 · 相关 ${C.related} 条 · 溯源 ${C.provenance}`) })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-vq-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /voice-qso · 标题「话音通联」· 分组 训练 · 辅助 · 签名 practice', 'registry.rs · interaction.rs · shell.json', F.badge('已登记', 'accent')],
          [F.mono('剧本'), 'Scenario::generate(seed, me)：对方呼号 / 名字 / QTH / 设备 / 天线 / 双方 RS', 'core/src/voice_qso.rs', F.badge('本地生成')],
          [F.mono('候选取值'), '14 个人物 × 6 台设备 × 6 副天线；呼号前缀与 QTH 对应', 'PERSONAS / RIGS / ANTENNAS', F.badge('静态表', 'accent')],
          [F.mono('本台呼号'), `日志台站信息的 callsign；不像呼号时回退 BG1AAA（板内样本 ${S.me}）`, 'pages/log · looks_like_call', F.badge('本地存档')],
          [F.mono('台站条'), '说明原文 / 本台呼号 / 脚本语言 / 换对手；语言与换对手都是即时生效，无确认弹层', 'radio.voice-* · 页面信号', F.badge('本地交互')],
          [F.mono('七项与顺序'), '7 项，顺序即建议的说话顺序；幂等去重', 'ITEMS · review(done)', F.badge('静态常量', 'accent')],
          [F.mono('限时'), '60 秒；剩余 / 超时都用 div_ceil 向上取整；恰好 60 秒不算超时', 'LIMIT_SECS · clock()', F.badge('静态常量', 'accent')],
          [F.mono('评判'), 'review(done, elapsed) → 用时 / 超时 / 漏项；complete() = 漏项空且未超时', 'core/src/voice_qso.rs', F.badge('本地派生')],
          [F.mono('计时刷新'), '每 200 ms 读一次用时；停表后不再更新；常驻条与 03 共用同一读数', 'set_interval_with_handle', F.badge('页面内')],
          [F.mono('录音'), 'getUserMedia + MediaRecorder；blob URL 只在本机回放', 'app/src/mic_recorder.rs', F.badge('本地媒体')],
          [F.mono('录音释放'), '换对手 / 离开页面 / 新一轮时 cancel + revoke；授权回调按代数丢弃过期录音', 'generation 代数', F.badge('必须保持', 'accent')],
          [F.mono('语音合成'), 'speechSynthesis；zh-CN / en-US；没有语音包退回默认语音', 'app/src/speech.rs', F.badge('浏览器能力')],
          [F.mono('脚本语言'), '初始值由界面语言决定（zh → 中文，其余 → 英文）；切换只改 lang', 'voice_qso_page.rs', F.badge('本地交互')],
          [F.mono('自评'), '7 个 checkbox；结束后仍可改，结果由 Memo 跟随 ticks 重算；常驻条七格与 02 同一状态', 'ui::Checkbox · Memo', F.badge('本地交互')],
          [F.mono('状态'), 'Idle / Running / Ended × Mic Off / Recording / Unavailable', 'voice_qso_page.rs', F.badge('必须保持', 'accent')],
          [F.mono('词条'), 'radio.voice-* 35 条 + shell.voice-qso；zh / en / es 三份齐全', 'data/i18n · check-i18n', F.badge('三语')],
          [F.mono('页尾'), '自测 0 / 相关 0 / 溯源 0；只有一段说明', 'topic_quiz · related · 页面组件', F.badge('缺席如实')],
          [F.mono('边界'), '不加语音识别、评分、存档、历史、分享、语速 / 音量控制或第二个朗读引擎', '本页范围', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('板内呼号、剧本、录音与评判都是示意样本；真实取值只来自上表登记的数据源，缺数据保持空态。')}
  `, { className: 's9-vq-contract', attrs: `${S9.attrI(10)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '页头 + 说明卡 + 来电卡 + 回复卡依次堆叠', '页头（表盘）+ 台站条 + 4 格规格 + 常驻收发条；主键在第一屏'],
    ['主操作', '第三张卡里的「开始回复」，滚过两块才看到', '常驻收发条：TX 键、计时、60 秒窗与七项进度同屏并吸顶'],
    ['设置', '独立的大设置卡，占 157–214px', '压成台站条：呼号 / 语言 / 换对手三列，说明保留在条首'],
    ['计时', '一行文字在「限时 / 还剩 / 已超时 / 用时」之间换字', '连续 60 秒窗 + 15 秒刻度 + 计时读数与口径小字，超时不清零'],
    ['七项自评', '两列无序号勾选，缺项只在结果里出现', '02 单列 01–07 台账 + 常驻条七格快捷键 + n / 7 计数'],
    ['来电', '低权重卡片，播放与文字开关混在正文', 'RX 工具条（朗读语言、可重放）+ 与朗读逐字一致的原文块'],
    ['评判', '一段文字 + 参考答案挤在同一张卡', '漏项 / 齐全印章 + 完整度 / 用时 / 超时三格 + 漏项行 + 参考答案 + 回放'],
    ['录音', '状态文字 + 原生播放器叠在回复卡里', '录音态留在常驻条；回放移到 03，与用时、漏项同屏'],
    ['状态', '只有文字变化，没有状态样本', '04 六张样本 + 12 条状态表 + 4 档版式'],
    ['页尾', '一段说明，没有边界交代', '说明原文 + 板内交代（自测 0 / 相关 0 / 溯源 0，不进入产品页）'],
    ['能力', '一次剧本 + 录音 + 七项 + 评判', '一条不多：无语音识别、评分、存档、历史、分享、第二个朗读引擎'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-vq-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('逐项口径见 docs/design/modern/s9-voice-qso-page-redesign.md §3、§7；本页只改呈现，不改计时、录音与评判行为。')}
  `, { className: 's9-vq-changed', attrs: `${S9.attrI(11)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 11 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-vq-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 表盘 + SCOPE）→ 台站条 → 4 格规格 → 常驻收发条 → 01 来电 → 02 报话单 → 03 评判 → 04 状态与边界 → 05 页尾 → 数据契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.btn · F.chip · F.choice · F.seven · F.tag · F.badge · F.table · F.note · F.alert · F.iconSvg · F.panelHead'],
          ['差异清单', '本页 = 一次剧本（14 × 6 × 6 组合）+ 60 秒计时 + 七项自评 + 本机录音与回放 + 语音合成；没有列表、筛选、分页、搜索、详情或第二路请求。'],
          ['相邻页面', '/phonetic 字母解释法 · /rst 信号报告 · /callsign-copy 呼号抄收 · /morse 电键台 · /operating 通联实务 · /cw-operating CW 操作。本页只做整段话音演练。'],
          ['覆盖路由', '/voice-qso · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-vq-family', attrs: `${S9.attrI(12)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · VOICE QSO', 'toolTrain 族 · 本地交互 + 浏览器媒体') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-vq-page">
    ${head}
    ${S9.vqDeck()}
    ${S9.vqStation()}
    ${spec}
    ${S9.vqRx()}
    ${S9.vqSheet()}
    ${S9.vqDebrief()}
    ${statesPanel}
    ${after}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
