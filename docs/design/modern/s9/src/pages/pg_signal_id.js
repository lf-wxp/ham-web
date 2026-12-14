/* S9 CONSOLE · s9/src/pages/pg_signal_id.js · 信号听辨向导（/signal-id）页面级板
   功能基线：crates/app/src/pages/signal_id.rs（3 组 ChipGroup / 候选列表 / 空态）
   + crates/core/src/signal_id.rs（PROFILES 19 条 / Sound 6 / Rhythm 5 / Bandwidth 4 /
     SignalQuery / narrow / profile / overlaps）
   + data/i18n/{zh,en,es}/{signal,shell}.json
   + 路由外壳：/signal-id 不在 topic_quiz::TOPIC_TOPS、related::RELATED；
     SignalIdPage 未挂 ProvenanceNote，页尾 0 块。
   版面：页头（身份 + 现场三问 + 听感图例）→ 01 收窄台（听感 / 节奏 / 带宽）
        → 02 候选池（计数 + 19 条刻度 + 候选卡 / 空态）→ 03 读法 → 04 页尾
        → 状态 / 版式 / 数据契约 / 改版 / 族级。

   19 条模式特征、6 种听感、5 种节奏、4 档带宽与页面入口都是 crates/core 的逐字快照；
   候选计数由 narrow() 的同一套交集规则现算，不预置业务读数。
   听感记号 / 节奏记号 / 带宽四格与候选刻度是呈现派生，不是实测频谱。
   真实口径与差异见 docs/design/modern/s9-signal-id-page-redesign.md。 */

/* ---------- 条件选项：与 signal.json 的 key 顺序、文案一致 ---------- */
S9.SID_SOUNDS = [
  { key: 'any', label: '不限', en: 'ANY', short: '不限' },
  { key: 'speech', label: '像人说话', en: 'SPEECH', short: '人声' },
  { key: 'single', label: '一个有音高的稳定音', en: 'SINGLE', short: '稳定音' },
  { key: 'dual', label: '两个音来回切换', en: 'DUAL', short: '双音' },
  { key: 'multi', label: '多个音同时或快速跳变', en: 'MULTI', short: '多音' },
  { key: 'noise', label: '没有音高，像噪声', en: 'NOISE', short: '噪声' },
  { key: 'chirp', label: '音高连续滑动', en: 'CHIRP', short: '扫频' },
];

S9.SID_RHYTHMS = [
  { key: 'any', label: '不限', en: 'ANY', short: '不限' },
  { key: 'continuous', label: '连续不断', en: 'CONT', short: '连续' },
  { key: 'keyed', label: '人工键入，长短不齐', en: 'KEYED', short: '键入' },
  { key: 'burst', label: '周期性突发', en: 'BURST', short: '周期突发' },
  { key: 'packet', label: '单次短促突发', en: 'PACKET', short: '单次突发' },
  { key: 'sweep', label: '有规律的慢速扫描', en: 'SWEEP', short: '慢扫描' },
];

S9.SID_BANDS = [
  { key: 'any', label: '不限', en: 'ANY', short: '不限', range: null },
  { key: 'narrow', label: '小于 250 Hz', en: '< 250 Hz', short: '窄', range: [0, 250] },
  { key: 'medium', label: '250 Hz – 1 kHz', en: '250 Hz–1k', short: '中', range: [250, 1000] },
  { key: 'wide', label: '1 kHz – 3 kHz', en: '1k–3k', short: '宽', range: [1000, 3000] },
  { key: 'broad', label: '3 kHz 以上', en: '> 3k', short: '超宽', range: [3000, Infinity] },
];

/* ---------- 19 条模式特征：crates/core/src/signal_id.rs::PROFILES ----------
   name / hint 逐字来自 zh/signal.json；key 是稳定标识，code 只用于板面缩写。 */
S9.SID_PROFILES = [
  {
    key: 'cw', code: 'CW', name: '等幅电报 CW',
    sounds: ['single'], rhythms: ['keyed', 'continuous'], bw: [80, 500], page: '/morse',
    hint: '有音高的嘀嗒声，长短不齐、字间与词间有明显停顿；窄带滤波下几乎只剩一个音。',
  },
  {
    key: 'rtty', code: 'RTTY', name: 'RTTY',
    sounds: ['dual'], rhythms: ['continuous'], bw: [170, 300], page: '/rtty-decode',
    hint: '两个音高交替的啾啾声，节奏机械均匀；频移通常 170 Hz，占带约 250 Hz。',
  },
  {
    key: 'psk31', code: 'PSK31', name: 'PSK31',
    sounds: ['single', 'multi'], rhythms: ['keyed', 'continuous'], bw: [31, 200], page: '/psk-decode',
    hint: '细弱的哨声带轻微颤动，一个人慢慢打字时断时续，几乎没有静默间隔。',
  },
  {
    key: 'ft8', code: 'FT8', name: 'FT8',
    sounds: ['multi'], rhythms: ['burst'], bw: [30, 100], page: '/ft8-decode',
    hint: '每 15 秒一次、持续约 12.6 秒的短促多音，之后完全安静。',
  },
  {
    key: 'ft4', code: 'FT4', name: 'FT4',
    sounds: ['multi'], rhythms: ['burst'], bw: [40, 120], page: '/ft8-decode',
    hint: '每 7.5 秒一次的多音突发，节奏比 FT8 快一倍，占带也略宽。',
  },
  {
    key: 'wspr', code: 'WSPR', name: 'WSPR',
    sounds: ['multi'], rhythms: ['burst'], bw: [4, 20], page: '/wspr-decode',
    hint: '每 2 分钟一次、极窄的四音慢速哨声，音量很低，常常要很窄的滤波才听得见。',
  },
  {
    key: 'olivia', code: 'OLIVIA', name: 'Olivia',
    sounds: ['multi'], rhythms: ['continuous'], bw: [250, 1000], page: '/olivia-decode',
    hint: '连续的多音沙沙声，带宽几百 Hz，像一条稳定的噪声带而不是音调。',
  },
  {
    key: 'dominoex', code: 'DOMINOEX', name: 'DominoEX',
    sounds: ['multi'], rhythms: ['continuous'], bw: [200, 600], page: '/dominoex-decode',
    hint: '连续的多音快速跳变，颗粒感比 Olivia 明显，听感更「碎」。',
  },
  {
    key: 'mfsk', code: 'MFSK', name: 'MFSK',
    sounds: ['multi'], rhythms: ['continuous'], bw: [50, 2000], page: '/mfsk-decode',
    hint: '一串音调在一排等间隔的频点之间跳变，音调之间没有 DominoEX / THOR 那种「每次都换一个音」的规律，同一个音可以连着出现；最常见的 MFSK16 约 235 Hz 宽、每秒 15.6 个符号，信号很稳，缓缓「流」过瀑布图。',
  },
  {
    key: 'thor', code: 'THOR', name: 'THOR',
    sounds: ['multi'], rhythms: ['continuous'], bw: [35, 2500], page: '/thor-decode',
    hint: '听感与 DominoEX 几乎一样（18 个音调、每个符号都换一个音），但全程带纠错，所以同档位比 DominoEX 更宽；每次发射开头有一段连续上升的音阶。',
  },
  {
    key: 'hell', code: 'HELL', name: 'Feld Hell',
    sounds: ['single', 'noise'], rhythms: ['continuous'], bw: [300, 1200], page: '/hell-decode',
    hint: '单音上叠加有节奏的脉冲，像嗡嗡的机器声，速度随发报方而变。',
  },
  {
    key: 'navtex', code: 'NAVTEX', name: 'NAVTEX',
    sounds: ['dual'], rhythms: ['continuous'], bw: [200, 500], page: '/navtex-decode',
    hint: '窄带双音交替，连续播报海事报文，常在中波与短波的气象频率上听到。',
  },
  {
    key: 'packet', code: 'PACKET', name: 'Packet / APRS',
    sounds: ['dual'], rhythms: ['packet'], bw: [1000, 3000], page: '/kiss-tnc',
    hint: '不到一秒的双音突发，之后长时间静默；APRS 常与语音中继同频出现。',
  },
  {
    key: 'sstv', code: 'SSTV', name: 'SSTV（慢扫描电视）',
    sounds: ['multi', 'chirp'], rhythms: ['sweep'], bw: [1000, 2500], page: '/sstv-decode',
    hint: '一分多钟的连续扫频与多音，像老式传真机的啸叫，扫完一张图后重来。',
  },
  {
    key: 'wefax', code: 'WEFAX', name: 'WEFAX 气象传真',
    sounds: ['noise'], rhythms: ['sweep', 'continuous'], bw: [1000, 2400], page: '/wefax-decode',
    hint: '持续数分钟的嘶嘶声夹着周期性同步脉冲，短波气象传真就是这种声音。',
  },
  {
    key: 'apt', code: 'APT', name: 'APT 云图',
    sounds: ['noise'], rhythms: ['sweep'], bw: [30000, 45000], page: '/apt-decoder',
    hint: '宽带的嘶嘶声（约 40 kHz），只在气象卫星过境的那几分钟出现。',
  },
  {
    key: 'ssb', code: 'SSB', name: 'SSB 单边带语音',
    sounds: ['speech'], rhythms: ['continuous'], bw: [1800, 3000], page: '/modes',
    hint: '像人说话但含糊、缺少低频；调偏几百 Hz 时声音会变成鸭叫。',
  },
  {
    key: 'fm', code: 'FM', name: 'FM 调频语音',
    sounds: ['speech'], rhythms: ['continuous'], bw: [8000, 16000], page: '/modes',
    hint: '清楚的人声，静默时是干净的底噪；弱信号时噪声突然变大而不是逐渐变糊。',
  },
  {
    key: 'lora', code: 'LORA', name: 'LoRa',
    sounds: ['chirp', 'noise'], rhythms: ['burst', 'continuous'], bw: [125000, 500000], page: '/lora',
    hint: '宽带扫频啾声，一秒钟内音高从低扫到高；带宽远大于任何话务模式。',
  },
];

/* 页尾外壳口径：三项都未登记。 */
S9.SID_SHELL = { quiz: 0, related: 0, provenance: 0 };

S9.sidDefault = () => ({ sound: 'any', rhythm: 'any', bandwidth: 'any' });
S9.sidState = null;

S9.sidOptions = (kind) => ({
  sound: S9.SID_SOUNDS,
  rhythm: S9.SID_RHYTHMS,
  bandwidth: S9.SID_BANDS,
}[kind] || []);

S9.sidOption = (kind, key) => S9.sidOptions(kind).find((x) => x.key === key) || S9.sidOptions(kind)[0];

S9.sidShort = (kind, key) => S9.sidOption(kind, key).short;

S9.sidCode = (kind, key) => S9.sidOption(kind, key).en;

S9.sidBwText = (bw) => `${Math.round(bw[0])}–${bw[1] === Infinity ? '∞' : Math.round(bw[1])} Hz`;

/* 闭区间交集：250 Hz 同时属于窄 / 中两档，与 core::overlaps 一致。 */
S9.sidBuckets = (p) => S9.SID_BANDS
  .filter((b) => b.key !== 'any' && b.range && p.bw[0] <= b.range[1] && b.range[0] <= p.bw[1])
  .map((b) => b.key);

S9.sidMatches = (p, st) => {
  if (st.sound !== 'any' && !p.sounds.includes(st.sound)) return false;
  if (st.rhythm !== 'any' && !p.rhythms.includes(st.rhythm)) return false;
  if (st.bandwidth !== 'any') {
    const band = S9.sidOption('bandwidth', st.bandwidth).range;
    if (!band || !(p.bw[0] <= band[1] && band[0] <= p.bw[1])) return false;
  }
  return true;
};

S9.sidCandidates = (st = S9.sidState || S9.sidDefault()) => S9.SID_PROFILES.filter((p) => S9.sidMatches(p, st));

S9.sidCount = (st) => S9.sidCandidates(st).length;

/* ---------- 听感 / 节奏 / 带宽记号：只画形态，不是实测频谱 ---------- */
S9.sidSvg = (body, vb = '0 0 28 16') => `<svg class="s9-sid-mark" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

S9.sidSoundMark = (key) => {
  const body = {
    speech: '<path d="M1 13 3 5 5 12 7 8 9 13 11 4 13 12 15 7 17 13 19 5 21 12 23 8 25 13 27 10"></path>',
    single: '<path d="M1 8c2.2-5 4.4-5 6.6 0s4.4 5 6.6 0 4.4-5 6.6 0 4.4 5 6.6 0 2.4-2 3.6-2"></path>',
    dual: '<path d="M1 5c2.2-3 4.4-3 6.6 0s4.4 3 6.6 0 4.4-3 6.6 0 4.4 3 6.6 0" stroke-opacity=".85"></path><path d="M1 11c2.2 3 4.4 3 6.6 0s4.4-3 6.6 0 4.4 3 6.6 0 4.4-3 6.6 0" stroke-opacity=".55"></path>',
    multi: '<path d="M1 14h26" stroke-opacity=".22"></path><path d="M3 14V9 M7 14V4 M11 14V7 M15 14V2 M19 14V6 M23 14V10" stroke-width="2.2"></path>',
    noise: '<path d="M1 13l2-7 1 5 2-8 2 7 2-5 2 8 2-9 2 6 2-7 2 8 2-5 2 6 1-3" stroke-width="1.2"></path>',
    chirp: '<path d="M2 14c7 0 16-9 24-12"></path><path d="M2 11c7 0 15-7 24-9" stroke-opacity=".35"></path>',
  }[key] || '';
  return S9.sidSvg(body);
};

S9.sidRhythmMark = (key) => {
  const body = {
    continuous: '<path d="M1 8c5-3 9 3 14 0s8-3 12 0"></path>',
    keyed: '<path d="M2 8h3 M8 8h7 M18 8h2 M23 8h3" stroke-width="2.6"></path>',
    burst: '<path d="M2 13V4 M5 13V6 M10 13V4 M13 13V6 M20 13V4 M23 13V6" stroke-width="1.8"></path>',
    packet: '<path d="M2 13V4 M5 13V6 M8 13V5" stroke-width="2"></path>',
    sweep: '<path d="M1 13 7 4 8 13 14 4 15 13 21 4 22 13 27 6"></path>',
  }[key] || '';
  return S9.sidSvg(body, '0 0 30 16');
};

S9.sidBandMark = (key) => `<span class="s9-sid-bw-mark" aria-hidden="true">${
  S9.SID_BANDS.filter((b) => b.key !== 'any').map((b) => `<i data-band="${b.key}" data-on="${b.key === key ? '1' : '0'}"></i>`).join('')
}</span>`;

S9.sidBandGauge = (bands) => `<span class="s9-sid-gauge" aria-hidden="true">${
  S9.SID_BANDS.filter((b) => b.key !== 'any').map((b) => `<i data-band="${b.key}" data-on="${bands.includes(b.key) ? '1' : '0'}"></i>`).join('')
}</span>`;

S9.sidBwAxis = () => `<div class="s9-sid-bw-axis" aria-hidden="true">
  <i data-band="narrow"></i><i data-band="medium"></i><i data-band="wide"></i><i data-band="broad"></i>
  <span class="s9-mono">0–250</span><span class="s9-mono">250–1k</span><span class="s9-mono">1k–3k</span><span class="s9-mono">3k+</span>
</div>`;

/* ---------- 候选卡 ---------- */
S9.sidCard = (p, i) => {
  const bands = S9.sidBuckets(p);
  const bandNames = bands.map((b) => S9.sidShort('bandwidth', b)).join('、');
  const soundNames = p.sounds.map((s) => S9.sidShort('sound', s)).join('、');
  const rhythmNames = p.rhythms.map((r) => S9.sidShort('rhythm', r)).join('、');
  const sounds = p.sounds.map((s) => S9.sidSoundMark(s)).join('');
  const rhythms = p.rhythms.map((r) => S9.sidRhythmMark(r)).join('');
  const soundCodes = p.sounds.map((s) => S9.sidCode('sound', s)).join(' · ');
  const rhythmCodes = p.rhythms.map((r) => S9.sidCode('rhythm', r)).join(' · ');
  const link = p.page
    ? `<a class="s9-sid-open" href="${p.page}" aria-label="打开对应页面（${p.name}）">
        <span class="s9-sid-open-path s9-mono">${p.page}</span>
        <span class="s9-sid-open-label">打开对应页面</span>
        <span class="s9-sid-open-arrow" aria-hidden="true">→</span>
      </a>`
    : '<span class="s9-sid-no-page">仅知识页提及</span>';
  return `<article class="s9-sid-card" data-band="${bands[0] || 'none'}" aria-labelledby="sid-card-${i}">
    <header class="s9-sid-card-head">
      <span class="s9-sid-card-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
      <h3 class="s9-sid-card-name" id="sid-card-${i}">${p.name}</h3>
      <span class="s9-sid-card-code s9-mono">${p.code}</span>
      <span class="s9-sid-card-bw s9-mono">${S9.sidBwText(p.bw)}</span>
    </header>
    <div class="s9-sid-card-body">
      <div class="s9-sid-sig" aria-hidden="true">
        <span class="s9-sid-sig-marks"><span class="s9-sid-sig-sound">${sounds}</span><span class="s9-sid-sig-rhythm">${rhythms}</span></span>
        <span class="s9-sid-sig-codes s9-mono"><i>${soundCodes}</i><i>${rhythmCodes}</i></span>
      </div>
      <div class="s9-sid-card-main">
        <p class="s9-sid-card-hint">${p.hint}</p>
        <div class="s9-sid-card-meta">
          ${S9.sidBandGauge(bands)}
          <span class="s9-sid-card-bands">${bandNames}</span>
          <span class="s9-sid-card-tags">听感 · ${soundNames}<i>/</i>节奏 · ${rhythmNames}</span>
        </div>
      </div>
    </div>
    <footer class="s9-sid-card-foot">${link}</footer>
  </article>`;
};

S9.sidEmpty = (st = S9.sidState || S9.sidDefault()) => {
  const conds = ['sound', 'rhythm', 'bandwidth'].map((kind) => {
    const o = S9.sidOption(kind, st[kind]);
    return `<span class="s9-sid-empty-cond"><i>${({ sound: '听感', rhythm: '节奏', bandwidth: '带宽' })[kind]}</i><b>${o.label}</b></span>`;
  }).join('<span class="s9-sid-empty-x" aria-hidden="true">+</span>');
  return `<div class="s9-sid-empty" role="group" aria-label="当前条件没有匹配的模式">
    <div class="s9-sid-empty-mark" aria-hidden="true">0</div>
    <div class="s9-sid-empty-copy">
      <h4>条件互相矛盾 · 没有候选</h4>
      <p>当前条件没有匹配的模式。条件互相矛盾时本来就无解，换掉其中一项再试，本页不给「最接近」的猜测。</p>
      <div class="s9-sid-empty-conds">${conds}</div>
      <p class="s9-sid-empty-example">例：像人说话 + 周期性突发 + 小于 250 Hz 同时成立时无解；换掉其中一项再试。</p>
    </div>
  </div>`;
};

S9.sidMeter = (list) => `<span class="s9-sid-meter" aria-hidden="true">${S9.SID_PROFILES
  .map((p) => `<i data-key="${p.key}" data-on="${list.some((x) => x.key === p.key) ? '1' : '0'}"></i>`)
  .join('')}</span>`;

/* ---------- 状态更新：只改局部 DOM，不重挂整板 ---------- */
S9.sidPaint = () => {
  const st = S9.sidState || S9.sidDefault();
  const list = S9.sidCandidates(st);
  const board = $('#board');
  $$('#board [data-sid-group]', board).forEach((group) => {
    const kind = group.dataset.sidGroup;
    $$('[data-sid-value]', group).forEach((btn) => {
      const on = btn.dataset.sidValue === st[kind];
      btn.dataset.on = on ? '1' : '0';
      btn.setAttribute('aria-checked', String(on));
    });
  });
  ['sound', 'rhythm', 'bandwidth'].forEach((kind) => {
    const slot = $(`#board [data-sid-cond="${kind}"]`, board);
    if (slot) slot.textContent = S9.sidShort(kind, st[kind]);
  });
  const count = $('#board [data-sid-count]', board);
  if (count) count.textContent = String(list.length);
  const meter = $('#board .s9-sid-meter', board);
  if (meter) {
    $$('i', meter).forEach((tick) => {
      tick.dataset.on = list.some((p) => p.key === tick.dataset.key) ? '1' : '0';
    });
  }
  const listBox = $('#board [data-sid-list]', board);
  if (listBox) {
    listBox.innerHTML = list.length ? list.map((p, i) => S9.sidCard(p, i)).join('') : S9.sidEmpty(st);
    listBox.dataset.empty = list.length ? '0' : '1';
  }
};

/* ---------- 页面 ---------- */
S9.B.pg_signal_id = () => {
  if (!S9.sidState || S9.renderedBoard !== 'pg_signal_id') S9.sidState = S9.sidDefault();
  const st = S9.sidState;
  const list = S9.sidCandidates(st);
  const shared = S9.SID_PROFILES.filter((p) => p.page).length;
  const uniquePages = new Set(S9.SID_PROFILES.map((p) => p.page).filter(Boolean)).size;
  const C = {
    profiles: S9.SID_PROFILES.length,
    sounds: S9.SID_SOUNDS.length - 1,
    rhythms: S9.SID_RHYTHMS.length - 1,
    bands: S9.SID_BANDS.length - 1,
    groups: 3,
    links: shared,
    pages: uniquePages,
  };
  const contract = S9.routeDataContract('/signal-id', 'toolCalc');

  /* ---------- 页头：身份 + 现场三问 + 听感图例 ---------- */
  const keyCells = S9.SID_SOUNDS.filter((s) => s.key !== 'any').map((s) => `<span class="s9-sid-key-cell">
    ${S9.sidSoundMark(s.key)}
    <b>${s.short}</b>
  </span>`).join('');
  const head = `<div class="s9-sid-head" ${S9.attrI(1)}>
    <div class="s9-sid-head-main">
      <span class="s9-sid-kicker s9-mono">TOOLS / SIGNAL ID · 听辨向导</span>
      <div class="s9-sid-title-row">
        <h2 class="s9-h s9-sid-title">信号听辨向导</h2>
        <span class="s9-sid-title-en s9-mono">HEAR → NARROW → OPEN</span>
        <span class="s9-sid-countline s9-mono">
          <span>${C.profiles} 种模式<i>·</i></span>
          <span>${C.groups} 组条件<i>·</i></span>
          <span>${C.links} 个页面入口</span>
        </span>
      </div>
      <p class="s9-sid-sub">按听感特征收窄到具体模式，再交给对应解码器</p>
      <p class="s9-sid-scope">本页只做排除法：三组条件各自可「不限」，结果按特征表逐项取交集。同一组特征下并存多个模式是正常的，页面不给唯一答案；协议细节与能否解码交给各模式页。</p>
      <div class="s9-sid-premise">
        <span class="s9-sid-premise-label s9-mono">现场三问 / 3 QUESTIONS</span>
        <span><b class="s9-mono">01</b> 有没有音高？</span>
        <span><b class="s9-mono">02</b> 节奏是什么样？</span>
        <span><b class="s9-mono">03</b> 占多宽？</span>
      </div>
    </div>
    <div class="s9-sid-head-side">
      <div class="s9-sid-head-tools">${F.tag('STATIC · 编译期')}${F.tag('SIG · LAB', { tone: 'blue' })}</div>
      <div class="s9-sid-key" role="group" aria-label="听感形态图例：人声、稳定音、双音、多音、噪声、扫频">
        <div class="s9-sid-key-head"><span>听感图例 / SOUND KEY</span><span class="s9-mono">${C.sounds} 种</span></div>
        <div class="s9-sid-key-grid">${keyCells}</div>
        <div class="s9-sid-key-foot s9-mono">听感示意 · 非实测频谱</div>
      </div>
      <p class="s9-sid-note">${C.profiles} 种模式全部来自编译期特征表；本页没有频率、增益、阈值或音频播放。</p>
    </div>
  </div>`;

  /* ---------- 01 收窄台：三组单选 ---------- */
  const optButton = (kind, o) => {
    const on = st[kind] === o.key;
    const mark = kind === 'bandwidth'
      ? (o.key === 'any' ? '<span class="s9-sid-any-mark s9-mono" aria-hidden="true">∞</span>' : S9.sidBandMark(o.key))
      : (o.key === 'any' ? '<span class="s9-sid-any-mark s9-mono" aria-hidden="true">∞</span>' : (kind === 'sound' ? S9.sidSoundMark(o.key) : S9.sidRhythmMark(o.key)));
    return `<button type="button" class="s9-sid-opt" data-act="sid-filter" data-sid-kind="${kind}" data-sid-value="${o.key}" data-on="${on ? '1' : '0'}" role="radio" aria-checked="${String(on)}">
      <span class="s9-sid-opt-mark" aria-hidden="true">${mark}</span>
      <span class="s9-sid-opt-copy"><b>${o.label}</b><i class="s9-mono">${o.en}</i></span>
    </button>`;
  };

  const group = (kind, no, title, hint, unit) => {
    const opts = S9.sidOptions(kind);
    return `<div class="s9-sid-group" data-sid-group="${kind}">
      <div class="s9-sid-group-head">
        <span class="s9-sid-group-no s9-mono" aria-hidden="true">${no}</span>
        <div class="s9-sid-group-copy">
          <h4>${title}</h4>
          <p>${hint}</p>
        </div>
        <span class="s9-sid-group-count s9-mono">${opts.length - 1} ${unit}</span>
      </div>
      <div class="s9-sid-opts" role="radiogroup" aria-label="${title}">${opts.map((o) => optButton(kind, o)).join('')}</div>
      ${kind === 'bandwidth' ? S9.sidBwAxis() : ''}
    </div>`;
  };

  const narrow = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sid-narrow-h">收窄台：听感、节奏与占用带宽</h3>
    <div class="s9-sid-groups">
      ${group('sound', '01', '听感 / SOUND', '有没有音高？几个音在动？', '种形态')}
      ${group('rhythm', '02', '节奏 / RHYTHM', '声音是连续的，还是一阵一阵？', '种节奏')}
      ${group('bandwidth', '03', '带宽 / BANDWIDTH', '在频谱上占多宽？不确定就不限。', '档带宽')}
    </div>
    <div class="s9-sid-current">
      <span class="s9-sid-current-label s9-mono">当前收窄 / NARROWED TO</span>
      <span class="s9-sid-current-slot"><i>听感</i><b data-sid-cond="sound">${S9.sidShort('sound', st.sound)}</b></span>
      <span class="s9-sid-current-slot"><i>节奏</i><b data-sid-cond="rhythm">${S9.sidShort('rhythm', st.rhythm)}</b></span>
      <span class="s9-sid-current-slot"><i>带宽</i><b data-sid-cond="bandwidth">${S9.sidShort('bandwidth', st.bandwidth)}</b></span>
      <span class="s9-sid-current-note">只选你确定的那一项；不确定就用「不限」，不要猜。</span>
    </div>
    <div class="s9-sid-panel-foot">${F.note('三组条件各自单选，「不限」是默认值；选择即刷新候选，没有「查询」按钮。听感 / 节奏 / 带宽的顺序按现场最容易判断的先后排列。')}</div>
  `, { className: 's9-sid-narrow', attrs: `aria-labelledby="sid-narrow-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 收窄台 / NARROW', '3 组条件 · 各自可「不限」· 听感 → 节奏 → 带宽') })}`;

  /* ---------- 02 候选池：计数 + 刻度 + 卡片 / 空态 ---------- */
  const candidates = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sid-cand-h">候选模式列表</h3>
    <div class="s9-sid-readout">
      <h4 class="s9-sid-readout-count"><span role="status" aria-live="polite" aria-atomic="true">候选模式（<b data-sid-count>${list.length}</b> 个）</span></h4>
      <div class="s9-sid-meter-wrap">
        ${S9.sidMeter(list)}
        <span class="s9-sid-meter-label s9-mono">${C.profiles} 条特征刻度 · 顺序 = 窄 → 宽</span>
      </div>
    </div>
    <div class="s9-sid-list" data-sid-list data-empty="${list.length ? '0' : '1'}">${list.length ? list.map((p, i) => S9.sidCard(p, i)).join('') : S9.sidEmpty(st)}</div>
    <div class="s9-sid-panel-foot">${F.note('候选按 PROFILES 顺序并列，不排序、不分页、不给唯一答案；每张卡都指向对应的模式页或解码器。带宽四格按闭区间交集点亮，边界点算重叠。')}</div>
  `, { className: 's9-sid-candidates', attrs: `aria-labelledby="sid-cand-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 候选池 / CANDIDATES', '按特征表取交集 · 顺序从窄带到宽带 / 图像') })}`;

  /* ---------- 03 读法：三条排除法说明 ---------- */
  const readRow = (no, title, text) => `<div class="s9-sid-read-row">
    <span class="s9-sid-read-no s9-mono" aria-hidden="true">${no}</span>
    <div><b>${title}</b><p>${text}</p></div>
  </div>`;
  const read = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sid-read-h">读法：先选最确定的一项，并存是正常的，空结果不是故障</h3>
    <div class="s9-sid-read-body">
      <div class="s9-sid-order" aria-label="收窄顺序：听感、节奏、带宽">
        <span class="s9-sid-order-node"><b class="s9-mono">01</b><i>听感</i></span>
        <span class="s9-sid-order-arrow" aria-hidden="true">→</span>
        <span class="s9-sid-order-node"><b class="s9-mono">02</b><i>节奏</i></span>
        <span class="s9-sid-order-arrow" aria-hidden="true">→</span>
        <span class="s9-sid-order-node"><b class="s9-mono">03</b><i>带宽</i></span>
        <span class="s9-sid-order-note">按现场最容易判断的先后</span>
      </div>
      <div class="s9-sid-read-rows">
        ${readRow('01', '先选最确定的一项', '三组条件各自可「不限」；不确定就不选，先由听得出的那一项收窄。')}
        ${readRow('02', '并存是正常的', '特征表只做排除法；同一组特征下并列多个模式是正常的，页面不给唯一答案。')}
        ${readRow('03', '空结果不是故障', '条件互相矛盾时无解；换掉其中一项再试，不猜「最接近」。')}
      </div>
      <p class="s9-sid-handoff">本页只到「可能是谁」；能不能解，交给每个模式页与对应解码器。</p>
    </div>
  `, { className: 's9-sid-read', attrs: `aria-labelledby="sid-read-h"`, rawBody: true, tag: 'section', head: F.panelHead('03 读法 / FIELD NOTES', '排除法 · 不是识别器') })}`;

  /* ---------- 04 页尾：路由外壳没有追加任何块 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="sid-after-h">页尾：自测、相关主题与溯源均未登记</h3>
    <div class="s9-sid-after-body">
      <div class="s9-sid-after-cell">
        <span class="s9-mono">自测 / QUIZ</span>
        <b>${S9.SID_SHELL.quiz} · 未登记</b>
        <p>/signal-id 不在 topic_quiz::TOPIC_TOPS，路由外壳不追加自测。</p>
      </div>
      <div class="s9-sid-after-cell">
        <span class="s9-mono">相关主题 / RELATED</span>
        <b>${S9.SID_SHELL.related} · 未登记</b>
        <p>/signal-id 不在 related::RELATED，路由外壳不追加相关主题。</p>
      </div>
      <div class="s9-sid-after-cell">
        <span class="s9-mono">溯源行 / PROVENANCE</span>
        <b>${S9.SID_SHELL.provenance} · 未挂载</b>
        <p>SignalIdPage 没有挂 ProvenanceNote，页尾没有来源行。</p>
      </div>
    </div>
    <div class="s9-sid-panel-foot">${F.note('产品页在这里没有内容；本板不补题库、不画假链接。')}</div>
  `, { className: 's9-sid-after', attrs: `aria-labelledby="sid-after-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('04 页尾 / AFTER', '0 块 · 未登记外壳') })}`;

  /* ---------- 设计板专用：状态矩阵 ---------- */
  const stateCard = (label, tone, title, state, note) => {
    const rows = S9.sidCandidates(state);
    const conds = ['sound', 'rhythm', 'bandwidth'].map((kind) => `<span class="s9-sid-state-cond"><i>${({ sound: '听感', rhythm: '节奏', bandwidth: '带宽' })[kind]}</i><b>${S9.sidOption(kind, state[kind]).short}</b></span>`).join('');
    const names = rows.slice(0, 4).map((p) => p.code).join(' · ');
    return `<div class="s9-sid-state" data-tone="${tone}">
      ${F.tag(label, { tone })}
      <h3>${title}</h3>
      <div class="s9-sid-state-conds">${conds}</div>
      <div class="s9-sid-state-count"><b class="s9-mono">${rows.length}</b><span>个候选</span><i class="s9-mono">/ ${S9.SID_PROFILES.length}</i></div>
      <p class="s9-sid-state-names s9-mono">${names || '—'}${rows.length > 4 ? ' …' : ''}</p>
      <p class="s9-sid-state-note">${note}</p>
    </div>`;
  };
  const states = `${F.panel('', '', `
    <div class="s9-sid-states">
      ${stateCard('初始', '', '不限 / ALL', S9.sidDefault(), '三组都为「不限」；初始 19 条全部并列。')}
      ${stateCard('单项', 'blue', '多音 / MULTI', { sound: 'multi', rhythm: 'any', bandwidth: 'any' }, '只选听感「多个音」；候选收窄到 9 条。')}
      ${stateCard('双项', 'blue', '多音 + 周期突发', { sound: 'multi', rhythm: 'burst', bandwidth: 'any' }, 'FT8 / FT4 / WSPR 三条并存；不猜唯一答案。')}
      ${stateCard('边界', 'gold', '小于 250 Hz', { sound: 'any', rhythm: 'any', bandwidth: 'narrow' }, '闭区间边界算重叠：Olivia 的 250 Hz 同时落在窄 / 中两档。')}
      ${stateCard('空态', 'red', '人声 + 周期突发 + 窄带', { sound: 'speech', rhythm: 'burst', bandwidth: 'narrow' }, '条件互相矛盾；显示固定空态句，不显示「最接近」。')}
    </div>
    <div class="s9-sid-states-foot">${F.note('本页没有加载 / 错误 / 后端状态；五张卡是条件组合带来的候选数变化。产品每次只显示当前一组条件；设计板并置快照，计数由 narrow() 的同一套规则现算。')}</div>
  `, { className: 's9-sid-states-panel', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('状态矩阵 / STATES', '初始 · 单项 · 双项 · 边界 · 空态') })}`;

  /* ---------- 设计板专用：版式 ---------- */
  const wire = (kind) => `<div class="s9-sid-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;
  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-sid-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-sid-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-sid-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右 320px 听感图例；01 收窄台三行；02 候选池两列卡；03 读法三条并排；04 页尾三格。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排，听感图例整宽；01 / 02 / 03 / 04 全部单列；候选卡一列。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '选项两列、候选卡一列；签名条横排；读出条换行；页尾单列。', 'mobile')}
      ${layoutCard('空态', 'gold', '0 个候选', '候选列表整块换成空态卡：条件 + 0 + 固定空态句 + 矛盾例；收窄台与读法仍在。', 'states')}
    </div>
    <div class="s9-sid-layouts-foot">${F.note('本页没有搜索、排序、详情抽屉、历史、收藏、导出或音频播放；「状态」只有条件组合与空态。')}</div>
  `, { className: 's9-sid-layouts-panel', attrs: `${S9.attrI(6)}`, rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档重排 · 5 种候选状态') })}`;

  /* ---------- 设计板专用：数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-sid-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 /signal-id、分组「计算 · 解码」、产品 PageSignature Lab；板签名 lab', 'crates/core/src/registry.rs · interaction.rs · S9.ROUTES', F.badge('已登记', 'accent')],
          [F.mono('模式特征表'), `${C.profiles} 条：key / sounds / rhythms / bandwidth_hz / page`, 'crates/core/src/signal_id.rs::PROFILES（编译期常量）', F.badge('静态数据', 'accent')],
          [F.mono('条件选项'), `听感 ${C.sounds} + 不限 / 节奏 ${C.rhythms} + 不限 / 带宽 ${C.bands} + 不限；每组单选`, 'SignalQuery · Sound / Rhythm / Bandwidth 枚举', F.badge('单选')],
          [F.mono('匹配规则'), '听感 ∈ profile.sounds；节奏 ∈ profile.rhythms；带宽区间闭区间有交集', 'SignalQuery::matches · overlaps（crates/core）', F.badge('本地即时')],
          [F.mono('候选结果'), 'Vec<&SignalProfile>，PROFILES 顺序；无排序 / 分页 / 收藏', 'signal_id::narrow(&query)', F.badge('随条件派生')],
          [F.mono('候选计数'), 'candidates.len()；只在计数行挂 role=status', 'signal_id.rs · aria-live=polite', F.badge('实时')],
          [F.mono('模式文案'), `${C.profiles} × 2：名称 / 听感提示；标题与副标题在 shell.json`, 'data/i18n/{zh,en,es}/{signal,shell}.json', F.badge('界面词典', 'accent')],
          [F.mono('页面入口'), `${C.links} 个 profile.page；${C.pages} 个唯一路径；只跳转，不嵌入`, 'registry.rs · MODULES', F.badge('只跳转')],
          [F.mono('空态策略'), '默认返回全部；条件矛盾返回 0；固定空态句，不猜「最接近」', 'signal_id::narrow · signal.empty', F.badge('必须保持')],
          [F.mono('页尾'), '自测 0 题 / 相关主题 0 条 / 溯源行 0 条', 'topic_quiz / related / ProvenanceNote 均未登记', F.badge('不适用')],
          [F.mono('多语言'), '页面文案经 t() / tf() 取界面词典（en / es）', 'data/i18n/*/{signal,shell}.json', F.badge('译文层')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求；筛选只在组件信号，刷新回到「不限」', 'signal_id.rs 无参数 / 无存储调用', F.badge('只读')],
          [F.mono('派生层'), '听感 / 节奏记号、带宽四格、候选刻度、条件摘要、空态卡', '设计板呈现 · 不改写 PROFILES 与文案', F.badge('派生')],
          [F.mono('示例数据'), '无示例模式：19 条全部来自 PROFILES；记号只是形态示意', 'crates/core/src/signal_id.rs', F.badge('真实静态表', 'accent')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('候选刻度、听感 / 节奏记号、带宽四格与条件摘要都是版式层；核心提供的是 PROFILES、Sound / Rhythm / Bandwidth 与 narrow() 的结果。本页不播放音频、不运行解码器。')}
    ${F.note('页尾自测 / 相关主题 / 溯源行未登记，不属于本页数据契约；本页不请求题库、不读存档。')}
  `, { className: 's9-sid-contract', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 设计板专用：改版对照 ---------- */
  const changed = [
    ['页头', '标题 + 一行副标题；没有规模、边界或现场提示', '身份 + **19 / 3 / 19 计数** + 三句范围 + **现场三问** + **320px 听感图例**'],
    ['筛选', '三行文字 chip；每组前一行 12px 灰色标签', '**三段收窄台**：01 听感 / 02 节奏 / 03 带宽；每组有编号、现场问句、选项数与记号'],
    ['选项', '长短不一的文字胶囊，最长 10 字，手机上折行多', '**选项卡**：听感 / 节奏 / 带宽记号 + 中文标签 + 英文小码；一行或两列自适应'],
    ['带宽', '四个文字档位，没有刻度', '**四格刻度 + 0 / 250 Hz / 1 kHz / 3 kHz / ∞ 轴**；解释闭区间边界'],
    ['当前条件', '只能从选中胶囊回看', '**当前收窄条**：听感 / 节奏 / 带宽三个槽位 + 「不确定就不限」提示'],
    ['结果计数', '一行 17px 标题「候选模式（19 个）」', '**读出条**：live 计数 + **19 条特征刻度**；命中数变化一眼可见'],
    ['列表', '19 张 129px 通用卡：名称 / 带宽 / 提示 / 按钮', '**候选卡**：编号 + 名称 + 缩写 + 带宽；听感 / 节奏签名；提示；四格带宽 + 标签；路径 + 链接'],
    ['空态', '一段 14px 红/灰提示，没有条件回顾', '**空态卡**：0 + 三条当前条件 + 固定空态句 + 矛盾例；不猜「最接近」'],
    ['读法', '没有；用户要知道背景才懂排除法', '**03 读法**：收窄顺序 + 三条说明（先选最确定 / 并存正常 / 空结果不是故障）+ 交接句'],
    ['页尾', '没有内容，读者不知道是结束还是缺失', '**04 页尾**：自测 0 / 相关 0 / 溯源 0，三项都写明未登记'],
    ['手机', '筛选 352px、19 张 147px 卡；选项折行多', '**两列选项 + 一列候选卡**；签名条横排；读出条换行；0 横向滚'],
    ['能力', '3 组条件 + 19 张卡 + 19 个页面入口', '**一条不多**：无搜索 / 排序 / 详情 / 音频 / 自测 / 收藏 / 导出 / 存档'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-sid-table-wrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-signal-id-page-redesign.md §1.2、§7；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-sid-changed', attrs: `${S9.attrI(8)}`, rawBody: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 12 条') })}`;

  /* ---------- 设计板专用：族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-sid-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 01 收窄台 → 02 候选池 → 03 读法 → 04 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.frame · F.panel · F.panelHead · F.tag · F.badge · F.btn · F.table · F.note · F.iconSvg'],
          ['差异清单', `本页 = ${C.groups} 组单选 + ${C.profiles} 条静态特征 + ${C.links} 个页面入口；无参数、搜索、排序、详情、音频、自测、收藏、导出或本地存储。`],
          ['相邻页面', '/listen 收听入门；/rst 信号报告；/modes 数字模式；/morse 与各解码器是候选卡的落点。本页只判断「可能是什么」，不运行解码。'],
          ['覆盖路由', '/signal-id · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-sid-family', attrs: `${S9.attrI(9)}`, rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-TL', 'tools 族 · 听辨 / 路由') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-sid-page" data-route-board="pg_signal_id" data-sig="lab" data-data-source="${escText(contract.source)}" data-availability="${escText(contract.availability)}" data-api="0">
    ${head}
    ${narrow}
    ${candidates}
    ${read}
    ${after}
    ${states}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
