/* S9 CONSOLE · s9/src/pages/tools.js · 「小工具 / 计算台」页面板（/tools）
   功能基线：crates/app/src/pages/tools/{tools_page,tool_groups,tool_registry}.rs
        + 66 个计算器组件 + data/i18n/zh/tools.json
        + 路由外壳（无自测 / 无相关主题）与 4 条 C2 独立路由。
   版面：页头（台面读数）→ 台面（工位目录 + 单工位工作区）→ 工位全图
        → 档位图例 → 专用工作台 → 状态 / 版式 / 契约 / 改版 / 族级。
   数据：tools_data.js 是产品现值的只读快照（标题 / 说明 / 分组 / 档位 /
        默认参数 / 默认读数）；6 个工位在板上可本地试算，其余为静态样本。
   真实口径与差异见 docs/design/modern/s9-tools-page-redesign.md。 */

/* 产品 fmt_num 的同一口径（crates/app/src/pages/tools/mod.rs）。 */
S9.tbFmt = (v) => {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1000) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  if (a >= 0.001) return v.toFixed(4);
  return v.toExponential(2);
};

/* 读数区的大字：比 fmt_num 多一位，避免 2.07 / 2.069 两处来回跳。 */
S9.tbGauge = (v) => {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (v === 0) return '0';
  if (a >= 100) return v.toFixed(1);
  if (a >= 10) return v.toFixed(2);
  if (a >= 1) return v.toFixed(3);
  return v.toPrecision(3);
};

S9.tbGroupName = (id) => (S9.TOOL_GROUPS_DECK.find((g) => g.id === id) || { name: id }).name;

S9.tbTierCounts = () => {
  const counts = { A: 0, B: 0, C1: 0, C2: S9.TOOL_WORKBENCHES.length };
  Object.values(S9.TOOL_DECK).forEach((t) => { counts[t.tier] = (counts[t.tier] || 0) + 1; });
  return counts;
};

S9.tbActive = () => S9.TOOL_DECK[S9.state.tbTool] || S9.TOOL_DECK['freq-wavelength'];

S9.tbMatch = (t) => {
  const q = (S9.state.tbQuery || '').trim().toLowerCase();
  const g = S9.state.tbGroup || 'all';
  if (g !== 'all' && t.group !== g) return false;
  if (!q) return true;
  return `${t.title} ${S9.tbGroupName(t.group)}`.toLowerCase().includes(q);
};

/* 目录 / 全图共用的一行：编号 + 名称 + 档位。 */
S9.tbRow = (t) => `<button class="s9-tb-item" type="button"
  data-act="tb-pick" data-id="${t.id}" data-on="${t.id === S9.tbActive().id ? 1 : 0}"
  data-tb-filterable="1" data-group="${t.group}"
  data-search="${escText(`${t.title} ${S9.tbGroupName(t.group)}`).toLowerCase()}"
  ${t.id === S9.tbActive().id ? 'aria-current="true"' : ''}>
  <span class="s9-tb-item-no s9-mono" aria-hidden="true">${pad(t.index)}</span>
  <span class="s9-tb-item-name">${escText(t.title)}</span>
  <span class="s9-tb-item-tier s9-mono">${t.tier}</span>
</button>`;

S9.tbDeck = () => {
  const counts = S9.tbTierCounts();
  const total = Object.keys(S9.TOOL_DECK).length;
  const chips = [
    F.chip('全部', { sm: true, act: 'tb-group', data: { g: 'all' }, on: (S9.state.tbGroup || 'all') === 'all', count: total }),
    ...S9.TOOL_GROUPS_DECK.map((g) => F.chip(g.name, {
      sm: true, act: 'tb-group', data: { g: g.id }, on: S9.state.tbGroup === g.id, count: g.tools.length,
    })),
  ].join('');
  const blocks = S9.TOOL_GROUPS_DECK.map((g, gi) => {
    const rows = g.tools.map((id) => S9.tbRow(S9.TOOL_DECK[id])).join('');
    return `<div class="s9-tb-group" data-tb-groupblock="1" data-g="${g.id}">
      <div class="s9-tb-group-head">
        <span class="s9-tb-group-no s9-mono" aria-hidden="true">${pad(gi + 1)}</span>
        <span class="s9-tb-group-name">${escText(g.name)}</span>
        <span class="s9-tb-group-count s9-mono">${g.tools.length}</span>
      </div>
      <div class="s9-tb-group-list">${rows}</div>
    </div>`;
  }).join('');
  const c2 = S9.TOOL_WORKBENCHES.map((w) => `<a class="s9-tb-c2" href="#/${w.board}" data-act="go" data-board="${w.board}">
    <span class="s9-tb-c2-title">${escText(w.title)}</span>
    <span class="s9-tb-c2-note">${escText(w.note)}</span>
    <span class="s9-tb-c2-go s9-mono">${w.path} ${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span>
  </a>`).join('');
  return `<aside class="s9-tb-deck" aria-label="工位目录">
    <div class="s9-tb-deck-head">
      <span class="s9-tb-deck-title">工位目录 / TOOL DECK</span>
      <span class="s9-tb-deck-count s9-mono"><b data-tb-hit>${total}</b> / ${total}</span>
    </div>
    <label class="s9-tb-search" for="tb-q">
      <span class="s9-tb-search-ico" aria-hidden="true">${F.iconSvg('search', { className: 's9-ico-inline' })}</span>
      ${F.input({ id: 'tb-q', value: escText(S9.state.tbQuery || ''), placeholder: '按名称 / 分组过滤…', ariaLabel: '过滤工具', data: { tbQ: 1 } })}
    </label>
    <div class="s9-tb-chips" role="group" aria-label="工具分组">${chips}</div>
    <nav class="s9-tb-groups" aria-label="全部工位">
      ${blocks}
      <div class="s9-tb-group s9-tb-group--c2" data-tb-groupblock="1" data-g="c2">
        <div class="s9-tb-group-head">
          <span class="s9-tb-group-no s9-mono" aria-hidden="true">06</span>
          <span class="s9-tb-group-name">专用工作台</span>
          <span class="s9-tb-group-count s9-mono">${S9.TOOL_WORKBENCHES.length}</span>
        </div>
        <div class="s9-tb-group-list">${c2}</div>
      </div>
    </nav>
    <div class="s9-tb-deck-foot">
      <span class="s9-mono">A ${counts.A} · B ${counts.B} · C1 ${counts.C1} · C2 ${counts.C2}</span>
      <span class="s9-note">档位只决定读数区形态</span>
    </div>
    <div class="s9-tb-empty" data-tb-empty="deck" hidden><span role="status">没有匹配的工具。</span><button type="button" class="s9-tb-clear" data-act="tb-clear">清空过滤</button></div>
  </aside>`;
};

/* 6 个可试算工位：默认值来自产品，ohms-law 用一组样例值以便展示一条完整读数。 */
S9.TB_SAMPLE_DEFAULTS = {
  'ohms-law': [['电压 U（V）', '12'], ['电流 I（A）', '2'], ['电阻 R（Ω）', '6']],
};

/* 台面位置尺：66 个刻度里当前工位亮一格，补足参数列底部的空白，也让「第几台」可读。 */
S9.tbRuler = (t) => `<div class="s9-tb-pos">
  <div class="s9-tb-pos-head">
    <span class="s9-mono">DECK POSITION</span>
    <span class="s9-mono">${pad(t.index)} / ${Object.keys(S9.TOOL_DECK).length}</span>
  </div>
  <div class="s9-tb-ruler" aria-hidden="true">${Array.from({ length: Object.keys(S9.TOOL_DECK).length }, (_, i) => `<i data-on="${i === t.index - 1 ? 1 : 0}"></i>`).join('')}</div>
</div>`;

S9.tbParams = (t) => {
  const fields = S9.TB_SAMPLE_DEFAULTS[t.id] || t.fields;
  if (!fields.length) {
    return `<div class="s9-tb-params">
      <div class="s9-tb-bank-head"><span>参数 / INPUT</span><span class="s9-mono">00</span></div>
      <p class="s9-tb-params-empty">该工位不需要输入：打开即读数。</p>
      ${S9.tbRuler(t)}
    </div>`;
  }
  const controls = fields.map(([label, value], i) => {
    const id = `tb-${t.id}-${i}`;
    const multiline = String(value).includes('\n');
    if (multiline) {
      return `<div class="s9-tb-field s9-tb-field--area">
        <span class="s9-field-label">${escText(label)}</span>
        <div class="s9-tb-textarea s9-mono">${escText(value)}</div>
      </div>`;
    }
    const live = t.live ? `data-tb-calc="${t.id}" data-k="${i}"` : '';
    return F.field({ id, label: escText(label), value: escText(value), placeholder: '—', extra: live });
  }).join('');
  return `<div class="s9-tb-params">
    <div class="s9-tb-bank-head"><span>参数 / INPUT</span><span class="s9-mono">${pad(fields.length)}</span></div>
    <div class="s9-tb-fields">${controls}</div>
    ${t.live
      ? '<p class="s9-tb-hint">试算工位：改参数就地重算，不发请求。</p>'
      : '<p class="s9-tb-hint">静态样本：参数为产品默认值；本板只在带「试算」标记的 6 个工位重算。</p>'}
    ${S9.tbRuler(t)}
  </div>`;
};

/* Smith 圆图：Γ = (Z − Z0)/(Z + Z0)，点随 R / X 移动。 */
S9.tbSmithSvg = (r, x) => {
  const z0 = 50;
  const den = (r + z0) * (r + z0) + x * x;
  if (!Number.isFinite(den) || den <= 0) return '';
  const gr = ((r - z0) * (r + z0) + x * x) / den;
  const gi = (2 * z0 * x) / den;
  const dotX = (120 + gr * 100).toFixed(1);
  const dotY = (120 - gi * 100).toFixed(1);
  const circles = [[.5, 66.7, 153.3], [1, 50, 170], [2, 33.3, 186.7], [5, 16.7, 203.3]];
  return `<svg class="s9-tb-smith" viewBox="0 0 240 240" role="img" aria-label="史密斯圆图：Γ 点随 R / X 移动">
    <circle cx="120" cy="120" r="100" fill="none" stroke="var(--line-strong)" stroke-width="1"></circle>
    <line x1="20" y1="120" x2="220" y2="120" stroke="var(--line)" stroke-width="1"></line>
    <line x1="120" y1="20" x2="120" y2="220" stroke="var(--line)" stroke-width="1"></line>
    ${circles.map(([, rr, ccx]) => `<circle cx="${ccx}" cy="120" r="${rr}" fill="none" stroke="var(--line)" stroke-width="1"></circle>`).join('')}
    <path d="M120 20 A100 100 0 0 1 220 120" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".45"></path>
    <path d="M120 220 A100 100 0 0 0 220 120" fill="none" stroke="var(--blue)" stroke-width="1" opacity=".45"></path>
    <circle cx="${dotX}" cy="${dotY}" r="9" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".45"></circle>
    <circle cx="${dotX}" cy="${dotY}" r="4.5" fill="var(--accent)"></circle>
    <text x="16" y="234" fill="var(--muted)" font-size="9" font-family="var(--font-mono)">Γ plane · Z₀ 50 Ω</text>
  </svg>`;
};

S9.tbUtcTime = (offset) => {
  const now = new Date(Date.now() + offset * 3600 * 1000);
  return `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
};

S9.tbSample = (t) => {
  if (t.id === 'freq-wavelength') {
    const f = 145;
    const wl = 300 / f;
    return {
      gauge: { label: '波长 λ', value: S9.tbGauge(wl), unit: 'm' },
      bars: [['频率 f', S9.tbFmt(f), 'MHz']],
      line: `${S9.tbFmt(f)} MHz ≈ ${S9.tbFmt(wl)} m`,
      formula: 'λ = 300 / f（MHz）',
    };
  }
  if (t.id === 'antenna-length') {
    const f = 14.2;
    return {
      gauge: { label: '半波偶极', value: S9.tbGauge(143 / f), unit: 'm' },
      bars: [['1/4 波长', S9.tbFmt(71.5 / f), 'm'], ['5/8 波长', S9.tbFmt(187.5 / f), 'm']],
      line: `半波偶极 ≈ ${S9.tbFmt(143 / f)} m · 1/4 ≈ ${S9.tbFmt(71.5 / f)} m · 5/8 ≈ ${S9.tbFmt(187.5 / f)} m`,
      formula: 'L = 143 / f（MHz）',
    };
  }
  if (t.id === 'swr') {
    const swr = 1.5;
    const gamma = (swr - 1) / (swr + 1);
    const rl = -20 * Math.log10(gamma);
    return {
      gauge: { label: '驻波比 SWR', value: S9.tbGauge(swr), unit: '' },
      bars: [['反射系数 Γ', S9.tbFmt(gamma), ''], ['回波损耗', S9.tbFmt(rl), 'dB']],
      line: `SWR ${S9.tbFmt(swr)} → |Γ| = ${S9.tbFmt(gamma)}，S11 = ${S9.tbFmt(rl)} dB`,
      formula: 'SWR = (1 + |Γ|) / (1 − |Γ|)',
    };
  }
  if (t.id === 'dbm-power') {
    return {
      gauge: { label: '功率', value: S9.tbGauge(1), unit: 'W' },
      bars: [['功率电平', S9.tbFmt(30), 'dBm'], ['功率', S9.tbFmt(1000), 'mW']],
      line: `${S9.tbFmt(30)} dBm = ${S9.tbFmt(1000)} mW = ${S9.tbFmt(1)} W`,
      formula: '0 dBm = 1 mW · 30 dBm = 1 W',
    };
  }
  if (t.id === 'ohms-law') {
    return {
      gauge: { label: '功率 P', value: S9.tbGauge(24), unit: 'W' },
      bars: [['电阻 R', S9.tbFmt(6), 'Ω'], ['电压 U', S9.tbFmt(12), 'V'], ['电流 I', S9.tbFmt(2), 'A']],
      line: 'R = 6.00 Ω · P = 24.00 W',
      formula: 'U = I · R，P = U · I',
    };
  }
  return {
    gauge: { label: '驻波比 SWR', value: '1.00', unit: '' },
    bars: [['反射系数 Γ', '0.0000', ''], ['回波损耗', '180.0', 'dB']],
    line: 'Γ = 0 + j0 ｜ SWR = 1.00 ｜ 回波损耗 180.00 dB',
    formula: 'Γ = (Z − Z₀) / (Z + Z₀)',
    chart: S9.tbSmithSvg(50, 0),
  };
};

S9.tbRead = (t) => {
  if (t.id === 'utc-clock') {
    const rows = (t.table ? t.table.rows : []).map((r) => {
      const off = Number((String(r[1]).match(/UTC([+-]\d+)/) || [])[1] || 0);
      return [r[0], r[1], S9.tbUtcTime(off)];
    });
    return `<div class="s9-tb-read">
      <div class="s9-tb-bank-head"><span>读数 / READOUT</span><span class="s9-mono">UTC</span></div>
      <div class="s9-tb-gauge"><span class="s9-tb-gauge-label">UTC / Zulu</span><b class="s9-mono" data-tb-utc>${S9.tbUtcTime(0)}</b><span class="s9-tb-gauge-unit">UTC</span></div>
      <div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="常用时区对照表">
        ${F.table(['时区', '偏移', '当前时间'], rows, { density: 'compact', monoFirstCol: false, monoCols: [1, 2], numCols: [1, 2] })}
      </div>
      <p class="s9-tb-tablenote">设计板列前 4 个时区；完整表由计算器主体渲染。</p>
      <p class="s9-tb-line">通联日志、竞赛与卫星过境统一用 UTC 记录；跨日期变更线时注意日期 ±1 天。</p>
    </div>`;
  }
  const sample = t.live ? S9.tbSample(t) : null;
  if (sample) {
    const bars = sample.bars.map(([label, value, unit], i) => `<div class="s9-tb-readbar">
      <span class="s9-tb-readbar-label">${escText(label)}</span>
      <b class="s9-mono" data-tb-out="bar-${i}">${value}</b>
      <i class="s9-tb-readbar-unit">${unit}</i>
    </div>`).join('');
    const chart = sample.chart
      ? `<div class="s9-tb-chart" id="tb-smith-chart">${sample.chart}</div>`
      : '';
    return `<div class="s9-tb-read">
      <div class="s9-tb-bank-head"><span>读数 / READOUT</span><span class="s9-mono">${t.tier}</span></div>
      <div class="s9-tb-gauge">
        <span class="s9-tb-gauge-label">${escText(sample.gauge.label)}</span>
        <b class="s9-mono" data-tb-out="main">${sample.gauge.value}</b>
        <span class="s9-tb-gauge-unit">${sample.gauge.unit}</span>
      </div>
      ${bars}
      ${chart}
      <p class="s9-tb-line" data-tb-out="line">${escText(sample.line)}</p>
      ${F.formula(sample.formula)}
      ${t.table ? `<div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="${escText(t.title)}常用对照表">
        ${F.table(t.table.heads, t.table.rows, { density: 'compact', monoFirstCol: false, monoCols: t.table.heads.map((_, i) => i), numCols: t.table.heads.map((_, i) => i) })}
      </div>
      <p class="s9-tb-tablenote">设计板列前 4 行；完整表由计算器主体渲染。</p>` : ''}
    </div>`;
  }
  // 产品把多条读数拼成一段长文本；按全角竖线拆成可扫描的读数行（不改原句、不补数据）。
  const segments = t.results.flatMap((r) => String(r).split(/\s*｜\s*/).filter(Boolean));
  const chart = t.id === 'path-profile'
    ? `<div class="s9-tb-chart">${F.toolChart('profile', 14.2)}</div>`
    : '';
  const lines = segments.length
    ? segments.map((r, i) => `<p class="s9-tb-readline${i === 0 ? ' is-main' : ''}">${escText(r)}</p>`).join('')
    : `<p class="s9-tb-readline is-empty">${t.table
      ? (chart ? '该工位以图与表为主；完整结论句由计算器主体输出。' : '该工位的读数见下表。')
      : '该工位没有默认单行读数；生成 / 操作后在这里显示。'}</p>`;
  return `<div class="s9-tb-read">
    <div class="s9-tb-bank-head"><span>读数 / READOUT</span><span class="s9-mono">${t.tier}</span></div>
    <div class="s9-tb-readlist">${lines}</div>
    ${chart}
    ${t.table ? `<div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="${escText(t.title)}数据表">
      ${F.table(t.table.heads, t.table.rows, { density: 'compact', monoFirstCol: false, monoCols: t.table.heads.map((_, i) => i), numCols: t.table.heads.map((_, i) => i) })}
    </div>
    <p class="s9-tb-tablenote">设计板列前 4 行；完整表由计算器主体渲染。</p>` : ''}
  </div>`;
};

S9.tbWork = () => {
  const t = S9.tbActive();
  const group = S9.TOOL_GROUPS_DECK.find((g) => g.id === t.group);
  const siblings = (group ? group.tools : []).filter((id) => id !== t.id);
  const sib = siblings.slice(0, 5).map((id) => {
    const x = S9.TOOL_DECK[id];
    return `<button class="s9-tb-sib" type="button" data-act="tb-pick" data-id="${x.id}">
      <span class="s9-mono">${pad(x.index)}</span>${escText(x.title)}<i class="s9-mono">${x.tier}</i>
    </button>`;
  }).join('');
  const more = siblings.length > 5 ? `<span class="s9-tb-sib-more s9-note">同组共 ${group.tools.length} 项</span>` : '';
  return `<section class="s9-tb-work" data-tb-work="${t.id}" aria-label="当前工位：${escText(t.title)}" aria-live="polite">
    <header class="s9-tb-work-head">
      <div class="s9-tb-work-top">
        <span class="s9-tb-crumb">${escText(group ? group.name : '')}</span>
        <span class="s9-tb-work-no s9-mono">BAY ${pad(t.index)} / ${Object.keys(S9.TOOL_DECK).length}</span>
        <span class="s9-tb-tier" data-tier="${t.tier}"><b class="s9-tb-tier-code">${t.tier}</b><span class="s9-tb-tier-text"> · ${escText(t.short)}</span></span>
        <span class="s9-tb-live s9-mono">LOCAL · 本地计算</span>
        ${t.live ? '<span class="s9-tb-live s9-tb-live--demo s9-mono">试算</span>' : ''}
      </div>
      <div class="s9-tb-work-title-row">
        <h3 class="s9-tb-work-title">${escText(t.title)}</h3>
        <span class="s9-tb-work-id s9-mono">/tools#${t.id}</span>
      </div>
      <p class="s9-tb-work-desc">${escText(t.desc)}</p>
    </header>
    <div class="s9-tb-work-body">
      ${S9.tbParams(t)}
      ${S9.tbRead(t)}
    </div>
    ${siblings.length ? `<footer class="s9-tb-work-foot">
      <span class="s9-tb-foot-label">同组工位</span>
      <div class="s9-tb-sibs">${sib}${more}</div>
    </footer>` : ''}
  </section>`;
};

S9.tbMap = () => {
  const total = Object.keys(S9.TOOL_DECK).length;
  const groups = S9.TOOL_GROUPS_DECK.map((g, gi) => {
    const cells = g.tools.map((id) => {
      const t = S9.TOOL_DECK[id];
      return `<button class="s9-tb-cell" type="button" data-act="tb-pick" data-id="${t.id}" data-jump="1"
        data-on="${t.id === S9.tbActive().id ? 1 : 0}"
        data-tb-filterable="1" data-tb-mapcell="1" data-group="${t.group}"
        data-search="${escText(`${t.title} ${S9.tbGroupName(t.group)}`).toLowerCase()}"
        title="${escText(t.title)}" ${t.id === S9.tbActive().id ? 'aria-current="true"' : ''}>
        <span class="s9-tb-cell-no s9-mono" aria-hidden="true">${pad(t.index)}</span>
        <span class="s9-tb-cell-name">${escText(t.title)}</span>
        <span class="s9-tb-cell-tier s9-mono">${t.tier}</span>
      </button>`;
    }).join('');
    return `<div class="s9-tb-mapgroup" data-tb-groupblock="1" data-g="${g.id}">
      <div class="s9-tb-mapgroup-head">
        <span class="s9-mono">${pad(gi + 1)}</span>
        <b>${escText(g.name)}</b>
        <span class="s9-mono">${g.tools.length}</span>
      </div>
      <div class="s9-tb-mapgrid">${cells}</div>
    </div>`;
  }).join('');
  return `${F.panel('', '', `
      <button type="button" class="s9-tb-maptoggle" data-act="tb-map" aria-expanded="${S9.state.tbMap ? 'true' : 'false'}" aria-controls="tb-map-groups">${S9.state.tbMap ? '收起' : '展开'}工位全图 · ${total}</button>
      <div class="s9-tb-map-groups" id="tb-map-groups">${groups}</div>
      <p class="s9-tb-empty" data-tb-empty="map" role="status" hidden>没有匹配的工具。换个词，或清空过滤。</p>
      <div class="s9-tb-map-foot">
        <span class="s9-mono">命中 <b data-tb-map-hit>${total}</b> / ${total}</span>
        <button type="button" class="s9-tb-clear" data-act="tb-clear">清空过滤</button>
        <span class="s9-note">编号按页面顺序（分组铺开），与产品 ${F.mono('TOOL_NAV')} 的原始顺序不同。</span>
      </div>
    `, { className: 's9-tb-map', attrs: `aria-label="工位全图" ${S9.attrI(4)}`, bodyClassName: 's9-tb-map-body', tag: 'section', head: F.panelHead('工位全图 / BENCH MAP', `${total} 工位 · 5 组 · 点格上台`) })}`;
};

S9.tbTiers = () => {
  const counts = S9.tbTierCounts();
  const cards = S9.TOOL_TIER_META.map((x) => `<div class="s9-tb-tiercard" data-tier="${x.code}">
    <span class="s9-tb-tiercode s9-mono">${x.code}</span>
    <b class="s9-tb-tiernum s9-mono">${counts[x.code] || 0}</b>
    <span class="s9-tb-tiername">${escText(x.title)}</span>
    <span class="s9-note">${escText(x.note)}</span>
  </div>`).join('');
  return `${F.panel('', '', `
      <div class="s9-tb-tiergrid">${cards}</div>
      <p class="s9-note">简单到复杂分四档：单值、多参数校验、带图联动、多面板工作台；共用同一套参数列与只读结果语言。档位只决定读数区形态，不排功能高低。</p>
    `, { className: 's9-tb-tiers', attrs: `aria-label="档位图例" ${S9.attrI(5)}`, bodyClassName: 's9-tb-tiers-body', tag: 'section', head: F.panelHead('档位图例 / TIER LEGEND', `${counts.A} A · ${counts.B} B · ${counts.C1} C1 · ${counts.C2} C2`) })}`;
};

S9.tbRigs = () => {
  const rigs = S9.TOOL_WORKBENCHES.map((w, i) => `<a class="s9-tb-rig" href="#/${w.board}" data-act="go" data-board="${w.board}">
    <span class="s9-tb-rig-no s9-mono" aria-hidden="true">${pad(i + 1)}</span>
    <span class="s9-tb-rig-title">${escText(w.title)}</span>
    <span class="s9-tb-rig-note">${escText(w.note)}</span>
    <span class="s9-tb-rig-route s9-mono">${w.path} ${F.iconSvg('arrow', { className: 's9-ico-inline' })}</span>
  </a>`).join('');
  return `${F.panel('', '', `
      <p class="s9-note">多面板 / 画布编辑 / 指针拖拽，独立路由；本页只留入口，不重复它们的工作区。</p>
      <div class="s9-tb-riggrid">${rigs}</div>
    `, { className: 's9-tb-rigs', attrs: `aria-label="专用工作台" ${S9.attrI(6)}`, bodyClassName: 's9-tb-rigs-body', tag: 'section', head: F.panelHead('专用工作台 / DEDICATED RIGS', `${S9.TOOL_WORKBENCHES.length} 条独立路由 · 不嵌在本页`) })}`;
};

/* ---------- 设计说明面板（页面板惯例：状态 / 版式 / 契约 / 改版 / 族级） ---------- */

S9.tbStates = () => {
  const rows = [
    ['默认', '进入 /tools', '目录第 1 行「频率 ↔ 波长」选中；工作区显示 A 档样例', F.badge('深链缺省', 'accent')],
    ['搜索命中', '输入「dBm」', '目录与全图同步收窄；工作区保持当前工位，不跟着跳', F.badge('150ms 防抖')],
    ['无匹配', '输入「zzz」', '两处显示「没有匹配的工具」+ 清空过滤；工作区不变', F.badge('空态')],
    ['分组筛选', '点「天线 / 馈线」', '目录 / 全图只剩 12 项；当前工位不在组内时切到组内第 1 项', F.badge('当前组')],
    ['深链', '/tools#ohms-law', '选中 22 号工位；地址只带 hash，不写存储', F.badge('只读 URL')],
    ['无参数工位', 'UTC 时间', '参数列写「该工位不需要输入」；读数区时钟 + 时区表', F.badge('真实缺口')],
    ['表 / 图工位', '路径剖面、dBm 对照', '读数区保留结果条与产品原表；图工位给静态剖面 / 圆图', F.badge('不造数')],
    ['旧锚点', '/tools#backup', '产品把它转到 /backup；本页不重复出现备份工具', F.badge('产品行为不变')],
    ['移动端目录', '≤ 900px（板上）/ 768px（产品）', '目录收进按钮后的列表 / 抽屉；同一份 66 项，选后收起', F.badge('复用现有抽屉')],
  ];
  return `${F.panel('', '', `
      ${F.alert('计算器全部在本地运行：没有加载态，也没有网络错误态；非法输入由各计算器自己判（本页不重画）。', { tone: 'info' })}
      <div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['状态', '触发', '页面表现', '口径'], rows, { density: 'compact', monoFirstCol: false })}
      </div>
    `, { className: 's9-tb-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${rows.length} 条 · 静态数据只有这些分支`) })}`;
};

S9.tbLayouts = () => {
  const card = (label, tone, title, note) => `<div class="s9-tb-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-note">${note}</p>
  </div>`;
  return `${F.panel('', '', `
    <div class="s9-tb-layoutgrid">
      ${card('桌面', 'accent', '≥ 1100px', '页头两栏；台面 300px 目录 + 1fr 工作区；工作区 220px 参数 + 1fr 读数；全图 5 条分组带。')}
      ${card('平板', 'blue', '901–1099px', '页头两栏（右板 280px）；目录 264px；工作区参数 / 读数上下排；全图每组 4–6 格。')}
      ${card('窄屏', 'blue', '721–900px', '目录折成顶部「工位目录」按钮 + 整宽列表；工作区在前；全图每组 3 格。')}
      ${card('手机', 'gold', '≤ 720 / 390', '工位优先：工作区一列，参数在上；目录放抽屉；全图 2 格；rigs 单列；不横向滚。')}
    </div>
    <div class="s9-tb-layoutfoot">${F.note('目录在桌面吸顶且自身滚动（max-height: min(520px, calc(100svh - 24px))）；窄屏取消吸顶，避免和底部 dock 抢高度。')}</div>
  `, { className: 's9-tb-layouts', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '4 档 · 目录 + 工位只有一种主从关系') })}`;
};

S9.tbContract = () => {
  const contract = S9.routeDataContract('/tools', 'toolCalc');
  const counts = S9.tbTierCounts();
  const rows = [
    [F.mono('66 个工位'), '标题 / 说明 / 分组 / 档位', 'crates/app/src/pages/tools/{tools_page,tool_groups}.rs', F.badge('静态数据', 'accent')],
    [F.mono('默认参数'), '字段标签 / 默认值 / 读数', '66 个计算器组件的初始信号（设计板快照）', F.badge('快照')],
    [F.mono('试算样例'), '6 个工位本地重算', '频率波长 / 天线长度 / 驻波比 / dBm / 欧姆定律 / Smith 的纯函数', F.badge('设计板演示')],
    [F.mono('档位计数'), `A ${counts.A} · B ${counts.B} · C1 ${counts.C1} · C2 ${counts.C2}`, 'TOOL_TIERS + TOOL_WORKBENCHES', F.badge('派生')],
    [F.mono('独立路由'), `${S9.ROUTES.filter((r) => r[2] === 'toolCalc').length} 条计算 / 解码路由`, 'registry::MODULES group=toolCalc', F.badge('派生')],
    [F.mono('C2 工作台'), 'NEC / Smith / 波形实验室 / SDR 瀑布', 'TOOL_WORKBENCHES + 注册表标题', F.badge('静态数据', 'accent')],
    [F.mono('三语词典'), '标题与说明按语言切换', 'data/i18n/{zh,en,es}/tools.json', F.badge('译文层')],
    [F.mono('URL'), '/tools#<id>；#backup 转到 /backup', '现有路由与深链行为', F.badge('只读 URL')],
    [F.mono('空态'), '无匹配 / 无参数 / 无单行读数', '本页只有这三种；不画加载态', F.badge('三种')],
    [F.mono('写入边界'), '不落盘、不发请求、不改产品页', '计算器本地计算', F.badge('只读')],
  ];
  return `${F.panel('', '', `
      <div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
        ${F.table(['契约项', '内容', '来源 / 判定', '状态'], rows, { density: 'compact', monoFirstCol: false })}
      </div>
      ${F.note(contract.note)}
    `, { className: 's9-tb-contract', bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;
};

S9.tbDiff = () => `${F.panel('', '', `
    <div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], [
        ['结构', '页头 → 1,080px 索引 → 四档面板 → 5 组 66 节 → 工作台', '页头 → 台面（目录 + 单工位）→ 全图 → 图例 → 工作台'],
        ['页面高度', '桌面 35,715px；642px 窄窗 36,599px', '约 2,090px（页头 → 专用工作台）；390 预览约 2,000px（全图折叠）'],
        ['目录', '搜索 + 胶囊 + 5 行表 + 「全部工具」66 行', '300px 吸顶目录（520px 高，内部滚动）：搜索 + 胶囊 + 5 组 66 行 + C2'],
        ['搜索', '只筛索引，66 个计算器仍全部在页上', '同步筛目录与全图；当前工位不跟着跳'],
        ['计算器', '66 节全部挂载（首屏 3 个、其余每帧 4 个）', '只挂当前工位；换工位即换主体，没有分批'],
        ['结果语言', '37 处 .md-readout + 26 个工位仍用历史结果区', '一套读数区：大字读数 + 读数条 + 结果句 + 公式 / 表'],
        ['档位', '202px 四块面板，A/B/C1/C2 各一块', '目录脚注 + 4 格图例；档位码留在目录行尾'],
        ['C2 工作台', '在 35,135px 处才出现', '目录第 06 组 + 页尾专用工作台两处入口'],
        ['深链', '#id 滚动 + 900ms 闪环', '直接选中该工位；不滚动、不闪'],
        ['移动端', '右下角抽屉 + 66 节长页', '抽屉保留；先看当前工位，再按需展开目录 / 全图'],
      ], { density: 'compact', monoFirstCol: false })}
    </div>
    ${F.note('能力一条不多：66 个计算器、5 个分组、四档说明、搜索 / 分组筛选、C2 四条独立路由、/tools#id 深链都在；新增的编号、全图与读数大字只是呈现派生。')}
  `, { className: 's9-tb-diff', bodyClassName: 's9-stack', head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 10 条') })}`;

S9.tbFamily = () => `${F.panel('', '', `
    <div class="s9-tb-tablewrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(['维度', '内容'], [
        ['共享骨架', '页头 → 台面（目录 + 当前工位）→ 工位全图 → 档位图例 → 专用工作台'],
        ['组件规范', 'F.panel · F.panelHead · F.field · F.readout · F.formula · F.table · F.toolChart + 页内 tb-* 零件'],
        ['族内定位', '/tools = 66 个计算器的索引与单工位工作区；/nec、/smith、/waveform-lab、/sdr-waterfall 是多面板工作台，不嵌在本页。'],
        ['差异清单', '本页 = 单工位 + 静态表 / 图；没有并排对比、没有拖拽画布、没有第二套数据。'],
        ['相邻页面', '天线矩量法求解 / 史密斯圆图与匹配 / 波形实验室 / SDR 瀑布图；四条由 TOOL_WORKBENCHES 登记。'],
        ['覆盖路由', '/tools · 见 s9-console-page-coverage.md §6'],
      ], { density: 'compact', monoFirstCol: false })}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-tb-family', bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-CALC', '计算器族 · 23 条路由 + 训练辅助 6 条') })}`;

/* ---------- 目录筛选（不重建整板，输入焦点不丢） ---------- */

S9.tbApplyFilter = () => {
  const q = (S9.state.tbQuery || '').trim().toLowerCase();
  const g = S9.state.tbGroup || 'all';
  const matches = (el) => {
    if (g !== 'all' && el.dataset.group !== g) return false;
    return !q || (el.dataset.search || '').includes(q);
  };
  let deckHits = 0;
  let mapHits = 0;
  $$('[data-tb-filterable]').forEach((el) => {
    const show = matches(el);
    el.hidden = !show;
    if (!show) return;
    if (el.dataset.tbMapcell) mapHits += 1;
    else deckHits += 1;
  });
  $$('[data-tb-groupblock]').forEach((el) => {
    if (el.dataset.g === 'c2') {
      el.hidden = g !== 'all' || !!q;
      return;
    }
    el.hidden = !el.querySelector('[data-tb-filterable]:not([hidden])');
  });
  $$('[data-tb-hit]').forEach((el) => { el.textContent = String(deckHits); });
  $$('[data-tb-map-hit]').forEach((el) => { el.textContent = String(mapHits); });
  const deckEmpty = $('[data-tb-empty="deck"]');
  const mapEmpty = $('[data-tb-empty="map"]');
  if (deckEmpty) deckEmpty.hidden = deckHits > 0;
  if (mapEmpty) mapEmpty.hidden = mapHits > 0;
  $$('[data-act="tb-group"]').forEach((el) => {
    el.dataset.on = (el.dataset.g || 'all') === g ? '1' : '0';
  });
};

/* ---------- 6 个试算工位（公式与产品计算器一致） ---------- */

S9.tbNum = (v) => String(Number(v.toFixed(4)));

S9.tbCalc = (kind, key) => {
  const work = $('.s9-tb-work');
  if (!work || work.dataset.tbWork !== kind) return;
  const input = (k) => work.querySelector(`[data-tb-calc="${kind}"][data-k="${k}"]`);
  const get = (k) => {
    const el = input(k);
    const v = el ? Number(el.value) : NaN;
    return Number.isFinite(v) ? v : NaN;
  };
  const set = (k, v) => {
    const el = input(k);
    if (el && String(k) !== String(key)) el.value = S9.tbNum(v);
  };
  const out = (name, html) => $$(`[data-tb-out="${name}"]`, work).forEach((el) => {
    el.innerHTML = html;
  });
  const bars = (vals) => vals.forEach((v, i) => out(`bar-${i}`, v));

  if (kind === 'freq-wavelength') {
    let f = get(0);
    let wl = get(1);
    if (String(key) === '0') {
      if (!(f > 0)) return;
      wl = 300 / f;
      set(1, wl);
    } else {
      if (!(wl > 0)) return;
      f = 300 / wl;
      set(0, f);
    }
    out('main', S9.tbGauge(wl));
    bars([S9.tbFmt(f), S9.tbFmt(wl)]);
    out('line', `${S9.tbFmt(f)} MHz ≈ ${S9.tbFmt(wl)} m`);
  } else if (kind === 'antenna-length') {
    const f = get(0);
    if (!(f > 0)) return;
    const half = 143 / f;
    out('main', S9.tbGauge(half));
    bars([S9.tbFmt(71.5 / f), S9.tbFmt(187.5 / f)]);
    out('line', `半波偶极 ≈ ${S9.tbFmt(half)} m · 1/4 ≈ ${S9.tbFmt(71.5 / f)} m · 5/8 ≈ ${S9.tbFmt(187.5 / f)} m`);
  } else if (kind === 'swr') {
    let swr = get(0);
    let rl = get(1);
    if (String(key) === '0') {
      if (!(swr >= 1)) return;
      const gamma = (swr - 1) / (swr + 1);
      rl = -20 * Math.log10(gamma);
      set(1, rl);
    } else {
      if (!(rl < 0)) return;
      const gamma = 10 ** (rl / 20);
      swr = (1 + gamma) / (1 - gamma);
      set(0, swr);
    }
    const gamma = (swr - 1) / (swr + 1);
    out('main', S9.tbGauge(swr));
    bars([S9.tbFmt(gamma), S9.tbFmt(rl)]);
    out('line', `SWR ${S9.tbFmt(swr)} → |Γ| = ${S9.tbFmt(gamma)}，S11 = ${S9.tbFmt(rl)} dB`);
  } else if (kind === 'dbm-power') {
    let dbm = get(0);
    let mw = get(1);
    let w = get(2);
    if (String(key) === '0') {
      if (!Number.isFinite(dbm)) return;
      mw = 10 ** (dbm / 10);
      w = mw / 1000;
    } else if (String(key) === '1') {
      if (!(mw > 0)) return;
      dbm = 10 * Math.log10(mw);
      w = mw / 1000;
    } else {
      if (!(w > 0)) return;
      mw = w * 1000;
      dbm = 10 * Math.log10(mw);
    }
    if (![dbm, mw, w].every((v) => Number.isFinite(v) && v > 0)) return;
    set(1, mw);
    set(2, w);
    out('main', S9.tbGauge(w));
    bars([S9.tbFmt(dbm), S9.tbFmt(mw)]);
    out('line', `${S9.tbFmt(dbm)} dBm = ${S9.tbFmt(mw)} mW = ${S9.tbFmt(w)} W`);
  } else if (kind === 'ohms-law') {
    const u = get(0);
    const i = get(1);
    const r = get(2);
    let U = u;
    let I = i;
    let R = r;
    let P = NaN;
    if (String(key) === '0') {
      if (i > 0) {
        R = u / i;
        P = u * i;
        set(2, R);
      } else if (r > 0) {
        I = u / r;
        P = (u * u) / r;
        set(1, I);
      } else return;
    } else if (String(key) === '1') {
      if (u > 0) {
        R = u / i;
        P = u * i;
        set(2, R);
      } else if (r > 0) {
        U = i * r;
        P = i * i * r;
        set(0, U);
      } else return;
    } else {
      if (u > 0) {
        I = u / r;
        P = (u * u) / r;
        set(1, I);
      } else if (i > 0) {
        U = i * r;
        P = i * i * r;
        set(0, U);
      } else return;
    }
    if (![U, I, R, P].every(Number.isFinite)) return;
    out('main', S9.tbGauge(P));
    bars([S9.tbFmt(R), S9.tbFmt(U), S9.tbFmt(I)]);
    out('line', `R = ${S9.tbFmt(R)} Ω · P = ${S9.tbFmt(P)} W`);
  } else if (kind === 'smith') {
    const r = get(0);
    const x = get(1);
    const z0 = 50;
    const den = (r + z0) * (r + z0) + x * x;
    if (!(den > 0)) return;
    const gr = ((r - z0) * (r + z0) + x * x) / den;
    const gi = (2 * z0 * x) / den;
    const mag = Math.hypot(gr, gi);
    const swr = mag >= 1 ? Infinity : (1 + mag) / (1 - mag);
    const rl = mag === 0 ? 180 : -20 * Math.log10(mag);
    out('main', S9.tbGauge(swr));
    bars([S9.tbFmt(gr) + (gi >= 0 ? ' + j' : ' − j') + S9.tbFmt(Math.abs(gi)), S9.tbFmt(rl)]);
    out('line', `Γ = ${S9.tbFmt(gr)} ${gi >= 0 ? '+' : '−'} j${S9.tbFmt(Math.abs(gi))} ｜ SWR = ${S9.tbFmt(swr)} ｜ 回波损耗 ${S9.tbFmt(rl)} dB`);
    const host = $('#tb-smith-chart');
    if (host) host.innerHTML = S9.tbSmithSvg(r, x);
  }
};

S9.B.tools = () => {
  const total = Object.keys(S9.TOOL_DECK).length;
  const counts = S9.tbTierCounts();
  const routeTotal = S9.ROUTES.filter((r) => r[2] === 'toolCalc').length;
  const t = S9.tbActive();
  return `
  ${F.frame('工具')}
  <div class="s9-page s9-tb-page" data-cat="${S9.state.tbCat ? 1 : 0}" data-map="${S9.state.tbMap ? 1 : 0}">
    <header class="s9-tb-head" ${S9.attrI(1)}>
      <div class="s9-tb-head-main">
        <span class="s9-tb-kicker s9-mono">CONTENT &amp; TOOLS / CALC DECK</span>
        <div class="s9-tb-title-row">
          <h2 class="s9-h s9-tb-title">小工具</h2>
          <span class="s9-tb-title-en s9-mono">CALC DECK</span>
          <span class="s9-tb-count s9-mono">${total} 工位 · ${S9.TOOL_GROUPS_DECK.length} 组</span>
        </div>
        <p class="s9-tb-sub">66 项计算器 · 一台台面 · 一次只摆一台</p>
        <p class="s9-tb-scope">左边选工位，右边读结果；搜索与分组只筛目录与全图，不改当前工位。口算、换算、电路、天线、传播与查表全部在本地完成；复杂工作台另走 <a href="#/toolworkbench" data-act="go" data-board="toolworkbench">波形实验室</a> 这类独立路由。</p>
      </div>
      <aside class="s9-tb-plate" aria-label="台面读数">
        <span class="s9-tb-plate-k s9-mono">DECK / 台面读数</span>
        <div class="s9-tb-plate-grid">
          <div><b class="s9-mono">${total}</b><i>工位</i></div>
          <div><b class="s9-mono">${S9.TOOL_GROUPS_DECK.length}</b><i>分组</i></div>
          <div><b class="s9-mono">${routeTotal}</b><i>独立路由</i></div>
        </div>
        <span class="s9-tb-plate-note">A ${counts.A} · B ${counts.B} · C1 ${counts.C1} · C2 ${counts.C2}</span>
        <span class="s9-tb-plate-foot s9-mono">LOCAL · 无请求 · 无存档</span>
      </aside>
    </header>

    ${F.panel('', '', `
      <div class="s9-tb-grid">
        <div class="s9-tb-mobilebar">
          <button type="button" class="s9-tb-catbtn" data-act="tb-cat" aria-expanded="${S9.state.tbCat ? 'true' : 'false'}" aria-controls="tb-deck">
            ${F.iconSvg('grid', { className: 's9-ico-inline' })} 工位目录 <b class="s9-mono">${total}</b>
          </button>
          <span class="s9-tb-now"><i class="s9-mono">BAY ${pad(t.index)}</i>${escText(t.title)}</span>
        </div>
        <div id="tb-deck" class="s9-tb-deckwrap">${S9.tbDeck()}</div>
        ${S9.tbWork()}
      </div>
    `, { className: 's9-tb-bench', attrs: `aria-label="台面" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('台面 / BENCH', `DECK ${total} · 单工位工作区 · BAY ${pad(t.index)} / ${total}`) })}

    ${S9.tbMap()}
    ${S9.tbTiers()}
    ${S9.tbRigs()}
    ${S9.tbStates()}
    ${S9.tbLayouts()}
    ${S9.tbContract()}
    ${S9.tbDiff()}
    ${S9.tbFamily()}
  </div>`;
};
