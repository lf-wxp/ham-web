/* S9 CONSOLE · s9/src/pages/pg_stats.js · 通联统计（/stats）页面级板
   功能基线：crates/app/src/pages/stats/{stats_page,bar_chart,calendar,heatmap}.rs
   + crates/app/src/pages/log/stats_scope_select.rs（共享统计范围）
   + crates/core/src/award_progress.rs（DXCC / WAZ / WAC / VUCC / WPX / WAS / IOTA）
   + crates/core/src/log_stats.rs（hour_band_heatmap / daily_qso_counts / BAND_ORDER）。
   版面：HEAD（范围 + 结论）→ 读数带 → 01 奖状（DXCC / QSL / 其他）→ 02 缺口册
        → 03 分布（实体 / 波段 / 模式）→ 04 月度趋势 → 05 时段 × 波段 + 06 日历
        → 零值 / 空态 → 数据契约 → 页脚。
   读数一律是示意样本：logbook 默认为空，本板不预置业务读数。
   真实口径与差异见 docs/design/modern/s9-stats-page-redesign.md。 */

S9.B.pg_stats = () => {
  const contract = S9.routeDataContract('/stats', 'toolLog');

  // 示意样本：与重设计方案 §0 同一组量级，便于和旧页面 128 条示例日志对照。
  const total = 128;
  const dxcc = 42;
  const bands = 6;
  const modes = 6;
  const missing = 298;
  const need = 58;
  const confirmed = 54;
  const sent = 31;

  /* ---------- 读数带：主 2 次 2，每格带来源 ---------- */
  const kpi = (label, value, unit, source, dataContract, primary = true) => `
    <div class="s9-stats-kpi" data-primary="${primary ? '1' : '0'}" data-source="${source}" data-contract="${dataContract}">
      <span class="s9-stats-kpi-label s9-label">${label}</span>
      <span class="s9-stats-kpi-value">
        <span class="s9-stats-kpi-num" data-count="${value}">${value}</span>
        <span class="s9-stats-kpi-unit">${unit}</span>
      </span>
    </div>`;

  /* ---------- 100 格刻度尺：10 格一组，组间 4px ---------- */
  const ruler = Array.from({ length: 100 }, (_, i) =>
    `<i class="s9-stats-ruler-cell"${i < dxcc ? ' data-on="1"' : ''}></i>`).join('');

  /* ---------- 按波段的 DXCC 实体数：BAND_ORDER 低频 → 高频 ---------- */
  const bandDxcc = [['80m', 7], ['40m', 21], ['20m', 28], ['15m', 16], ['10m', 11], ['6m', 4]];
  const bandTags = bandDxcc.map(([band, n]) => `
    <span class="s9-stats-bandtag">
      <span class="s9-stats-bandtag-name">${band}</span>
      <b class="s9-mono">${n}</b>
    </span>`).join('');

  /* ---------- 通用轨道行：奖状 / 分布 / QSL 共用一条尺 ---------- */
  const trackRow = (label, done, target, opt = {}) => {
    const pct = target > 0 ? Math.min(100, Math.round(done / target * 100)) : 0;
    const met = target > 0 && done >= target;
    return `
      <div class="s9-stats-track-row"${opt.tone ? ` data-tone="${opt.tone}"` : ''}>
        <span class="s9-stats-track-label">${label}</span>
        <span class="s9-stats-track" aria-hidden="true"><i style="width:${pct}%"></i></span>
        <span class="s9-stats-track-value s9-mono">${done}<i>/${target}</i>${met ? ' <span class="s9-stats-met">✓</span>' : ''}</span>
      </div>`;
  };

  const qslRow = (label, done, target, tone) => {
    const pct = Math.round(done / target * 100);
    return `
      <div class="s9-stats-qsl-row" data-tone="${tone}">
        <div class="s9-spread">
          <span class="s9-stats-qsl-label">${label}</span>
          <span class="s9-mono s9-stats-qsl-value">${done} <i>/ ${target} 条</i></span>
        </div>
        <span class="s9-stats-track" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </div>`;
  };

  const awards = [
    ['WAZ CQ 分区', 26, 40],
    ['WAC 大洲', 5, 6],
    ['WPX 前缀', 158, 400],
    ['WAS 美国州', 31, 50],
    ['IOTA 海岛组', 12, 100],
  ].map(([label, done, target]) => trackRow(label, done, target)).join('');

  const vucc = [['6m', 64, 100], ['2m', 38, 100], ['70cm', 12, 50]].map(([band, done, target]) => `
    <span class="s9-stats-vucc">
      <span class="s9-stats-vucc-band s9-mono">${band}</span>
      <b class="s9-mono">${done}</b><i class="s9-mono">/${target}</i>
    </span>`).join('');

  /* ---------- 02 缺口册：洲顺序与 dxcc_missing 一致（NA / SA / EU / AF / AS / OC） ----------
     每组只放 3 个示意实体 + 「+N」；真实页面在最多 367px 高的视窗内渲染全部。 */
  const gapGroups = [
    ['北美洲', 45, [['KL7', '阿拉斯加'], ['VP9', '百慕大'], ['OX', '格陵兰']]],
    ['南美洲', 39, [['VP8', '福克兰'], ['CE0', '复活节岛'], ['HC8', '加拉帕戈斯']]],
    ['欧洲', 61, [['C3', '安道尔'], ['9H', '马耳他'], ['3A', '摩纳哥']]],
    ['非洲', 48, [['ZD8', '阿森松'], ['S7', '塞舌尔'], ['3B8', '毛里求斯']]],
    ['亚洲', 72, [['A4', '阿曼'], ['A5', '不丹'], ['A9', '巴林']]],
    ['大洋洲', 33, [['VK9N', '诺福克'], ['ZL7', '查塔姆'], ['3D2', '斐济']]],
  ];
  const gapSummary = gapGroups.map(([name, count]) => `
    <span class="s9-stats-gap-sum" role="listitem">
      <span class="s9-stats-gap-sum-name">${name}</span>
      <span class="s9-mono">${count}</span>
    </span>`).join('');
  const gapList = gapGroups.map(([name, count, ents]) => `
    <div class="s9-stats-gap-group">
      <div class="s9-spread s9-stats-gap-group-head">
        <span class="s9-stats-gap-group-name">${name}</span>
        <span class="s9-mono s9-stats-gap-group-count">${count}</span>
      </div>
      <ul class="s9-stats-gap-ents" aria-label="${name}未通联实体，示意 ${ents.length} 个">
        ${ents.map(([prefix, entity]) => `
          <li class="s9-stats-entity">
            <span class="s9-stats-entity-prefix s9-mono">${prefix}</span>
            <span class="s9-stats-entity-name">${entity}</span>
          </li>`).join('')}
        <li class="s9-stats-entity s9-stats-entity--more">
          <span class="s9-mono">+${count - ents.length}</span>
          <span>其余在滚动区</span>
        </li>
      </ul>
    </div>`).join('');

  /* ---------- 03 分布：三列共用一把读数尺 ---------- */
  const distRows = (rows, max) => rows.map(([label, count]) => `
    <div class="s9-stats-dist-row">
      <span class="s9-stats-dist-label" title="${label}">${label}</span>
      <span class="s9-stats-track" aria-hidden="true"><i style="width:${Math.round(count / max * 100)}%"></i></span>
      <span class="s9-stats-dist-count s9-mono">${count}</span>
    </div>`).join('');

  const dxccTop = [['美国', 22], ['日本', 14], ['德国', 9], ['俄罗斯', 8], ['澳大利亚', 6], ['加拿大', 5], ['巴西', 4], ['英国', 4], ['法国', 3], ['意大利', 3]];
  const bandTop = [['20m', 38], ['40m', 30], ['15m', 22], ['10m', 18], ['80m', 12], ['6m', 8]];
  const modeTop = [['SSB', 42], ['FT8', 31], ['CW', 28], ['FM', 15], ['RTTY', 8], ['PSK31', 4]];

  /* ---------- 04 月度趋势：12 柱，柱高按本时间轴最大值归一 ---------- */
  const months = [6, 8, 10, 7, 12, 14, 18, 13, 11, 9, 10, 10];
  const monthMax = Math.max(...months);
  const monthBars = months.map((count, i) => {
    const label = String(i + 1).padStart(2, '0');
    const h = Math.max(2, Math.round(count / monthMax * 100));
    return `
      <div class="s9-stats-month" title="2026-${label}：${count} 条">
        <span class="s9-stats-month-plot"><i class="s9-stats-month-bar" style="height:${h}%" role="img" aria-label="2026-${label}：${count} 条"></i></span>
        <span class="s9-stats-month-label s9-mono">${label}</span>
      </div>`;
  }).join('');

  /* ---------- 05 时段 × 波段：蓝热力，行和与《波段》分布对齐 ---------- */
  const heatRows = [
    ['20m', [0, 0, 0, 0, 0, 1, 2, 3, 5, 5, 4, 3, 2, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 0]],
    ['40m', [2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 4, 3, 2, 2, 1]],
    ['15m', [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2, 1, 1, 0, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0]],
    ['10m', [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 3, 2, 1, 0, 0, 0, 0, 1, 2, 2, 0, 0]],
    ['80m', [3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0]],
    ['6m', [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]],
  ];
  const heatMax = Math.max(...heatRows.flatMap(([, values]) => values));
  const heatLevel = (n) => (n === 0 ? 0 : n >= heatMax * 0.8 ? 5 : n >= heatMax * 0.6 ? 4 : n >= heatMax * 0.4 ? 3 : n >= heatMax * 0.2 ? 2 : 1);
  const heatHead = `
    <div class="s9-stats-heat-row s9-stats-heat-row--head" aria-hidden="true">
      <span class="s9-stats-heat-band">UTC</span>
      <div class="s9-stats-heat-cells">
        ${Array.from({ length: 24 }, (_, h) => `<span class="s9-stats-heat-tick">${h % 3 === 0 ? h : ''}</span>`).join('')}
      </div>
      <span class="s9-stats-heat-total"></span>
    </div>`;
  const heatBody = heatRows.map(([band, values]) => {
    const totalOfBand = values.reduce((a, b) => a + b, 0);
    return `
      <div class="s9-stats-heat-row">
        <span class="s9-stats-heat-band s9-mono">${band}</span>
        <div class="s9-stats-heat-cells">
          ${values.map((n, h) => `
            <span class="s9-stats-heat-cell" data-lv="${heatLevel(n)}" role="img" aria-label="${band} · ${String(h).padStart(2, '0')} UTC · ${n} 条" title="${band} · ${String(h).padStart(2, '0')} UTC · ${n} 条"></span>`).join('')}
        </div>
        <span class="s9-stats-heat-total s9-mono">${totalOfBand}</span>
      </div>`;
  }).join('');

  /* ---------- 06 通联日历：26 周 × 7 天，绿热力 ---------- */
  const calLevel = (w, d) => {
    const raw = Math.floor(rnd(w * 7 + d, 9) * 4);
    return Math.min(5, raw + (d === 0 || d === 6 ? 1 : 0));
  };
  const calWeeks = Array.from({ length: 26 }, (_, w) => `
    <div class="s9-stats-cal-week">
      ${Array.from({ length: 7 }, (_, d) => `<span class="s9-stats-cal-cell" data-lv="${calLevel(w, d)}"></span>`).join('')}
    </div>`).join('');
  const calLegend = [0, 1, 2, 3, 4, 5].map(lv => `<i class="s9-stats-cal-cell" data-lv="${lv}"></i>`).join('');

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-stats-page">
    <div class="s9-stats-head" ${S9.attrI(1)}>
      <div class="s9-stats-head-top">
        <span class="s9-stats-kicker">LOGBOOK / STATION READOUT</span>
        <span class="s9-stats-head-tags">${F.tag('本地存档')}${F.tag('示意样本')}</span>
      </div>
      <h2 class="s9-h s9-stats-title">通联统计</h2>
      <span class="s9-stats-sub">日志可视化 · DXCC / 波段 / 模式 / 趋势</span>
      <p class="s9-stats-lead">共 <b class="s9-mono">${total}</b> 条通联，覆盖 <b class="s9-mono">${dxcc}</b> 个 DXCC 实体、<b class="s9-mono">${bands}</b> 个波段、<b class="s9-mono">${modes}</b> 种模式；距 DXCC 100 还差 <b class="s9-mono">${need}</b> 个实体。</p>
      <div class="s9-stats-scope">
        ${F.label('统计范围')}
        ${F.select({
          id: 'stats-scope',
          label: '统计范围',
          value: '全部',
          options: ['全部', '台站 · 固定台', '台站 · 野外台', '操作员 · BG4XXX'],
          extra: 'aria-label="统计范围"',
        })}
        ${F.tag('该范围 128 条')}
        ${F.note('全站共用 · 与日志页 / DXCC 地图 / 报告同口径；只读时显示「统计范围 · 全部」。')}
      </div>
    </div>

    ${F.panel('', '', `
      <div class="s9-stats-kpis">
        ${kpi('总 QSO', total, '条', 'logbook · stats-scope', 'scoped_log_entries(scope).len()')}
        ${kpi('DXCC 实体', dxcc, '个', 'award_progress', 'dxcc.worked.len()')}
        ${kpi('波段', bands, '个', 'logbook', 'band_label() 非空集合', false)}
        ${kpi('模式', modes, '种', 'logbook', 'mode 非空集合', false)}
      </div>
      <div class="s9-stats-readout-note">
        ${F.note('统计范围 = 全部；QSO / DXCC / 缺口 / 分布 / 趋势 / 两张热力图都按同一份过滤后的日志现算。')}
      </div>
    `, { className: 's9-stats-readout', rawBody: true, attrs: `${S9.attrI(2)}` })}

    <div class="s9-cols s9-stats-award-cols" ${S9.attrI(3)}>
      ${F.panel('', '', `
        <div class="s9-panel-head">
          <span class="s9-panel-title">01 / DXCC 进度 / DXCC · 目标 100</span>
          <span class="s9-panel-meta">${F.tag(`还差 ${need} 个`, { tone: 'accent' })}</span>
        </div>
        <div class="s9-panel-body s9-stats-award-body">
          <div class="s9-stats-award-hero">
            <span class="s9-stats-award-num s9-mono">${dxcc}<i>/ 100</i></span>
            <span class="s9-stats-award-caption">已通联实体 · 目标 100 · 已确认 ${confirmed} 条（QSL）</span>
          </div>
          <div class="s9-stats-ruler" role="img" aria-label="DXCC 实体 ${dxcc} / 100，还差 ${need} 个">${ruler}</div>
          <div class="s9-stats-band-head">
            <span class="s9-label">按波段的 DXCC 实体数</span>
            <span class="s9-note">同一实体在不同波段各计一次</span>
          </div>
          <div class="s9-stats-bandstrip">${bandTags}</div>
          ${F.note('按 BAND_ORDER 从低频到高频；没有波段的通联不计入这里，也不计入波段数。')}
          <div class="s9-stats-award-qsl">
            <div class="s9-spread">
              <span class="s9-label">QSL 确认状态 / QSL</span>
              <span class="s9-label">按通联条数计</span>
            </div>
            ${qslRow('已确认收到 QSL', confirmed, total, 'green')}
            ${qslRow('已寄出（待确认）', sent, total, 'gold')}
            ${F.note('分母是通联条数，不是实体数；一条 QSO 可以既已寄出又已确认，两行不互斥。')}
          </div>
        </div>
      `, { className: 's9-stats-award', rawBody: true, attrs: `data-hero="1"` })}

      ${F.panel('', '', `
        <div class="s9-panel-head">
          <span class="s9-panel-title">其他奖状 / AWARDS</span>
          <span class="s9-panel-meta s9-label">6 项 + VUCC</span>
        </div>
        <div class="s9-panel-body s9-stack">
          ${awards}
          <div class="s9-stats-award-plain">
            <span class="s9-stats-track-label">DXCC Challenge</span>
            <span class="s9-stats-award-plain-note">分波段积分</span>
            <span class="s9-stats-track-value s9-mono">78</span>
          </div>
          <div class="s9-stats-vucc-row">
            <span class="s9-label">VUCC 网格</span>
            <div class="s9-stats-vucc-tags">${vucc}</div>
          </div>
          ${F.note('VUCC 只显示日志里出现过的波段；目标按波段取；没有 VUCC 记录时整行不渲染。')}
        </div>
      `, { className: 's9-stats-other', rawBody: true })}
    </div>

    ${F.panel('', '', `
      <div class="s9-panel-head s9-stats-gap-head">
        <span class="s9-panel-title">02 / 缺口册 / GAP LIST</span>
        <span class="s9-panel-meta s9-stats-gap-meta">
          <span class="s9-label">未通联 <b class="s9-mono">${missing}</b></span>
          ${F.tag(`距 100 还差 ${need} 个`, { tone: 'gold' })}
        </span>
      </div>
      <div class="s9-panel-body s9-stats-gap-body">
        <div class="s9-stats-gap-sums" role="list" aria-label="按大洲的缺口数">${gapSummary}</div>
        <div class="s9-stats-gap-scroll" tabindex="0" role="region" aria-label="DXCC 缺口册，未通联 ${missing} 个实体">
          ${gapList}
        </div>
        ${F.note('示意样本：每洲只列 3 个；真实页面在最多 367px 高的视窗内滚动查看全部实体，不截断。实体名按当前语言本地化。')}
      </div>
    `, { className: 's9-stats-gap', rawBody: true, attrs: `${S9.attrI(4)}` })}

    ${F.panel('', '', `
      <div class="s9-panel-head">
        <span class="s9-panel-title">03 / 分布 / DISTRIBUTION</span>
        <span class="s9-panel-meta s9-label">三列共用一把读数尺 · 各列按本列最大值归一</span>
      </div>
      <div class="s9-panel-body s9-stats-dist-body">
        <div class="s9-stats-dist-col">
          <div class="s9-stats-dist-head">
            <span class="s9-label">DXCC 实体 Top 10</span>
            <span class="s9-note">覆盖 78 / 128 条</span>
          </div>
          ${distRows(dxccTop, dxccTop[0][1])}
        </div>
        <div class="s9-stats-dist-col">
          <div class="s9-stats-dist-head">
            <span class="s9-label">波段</span>
            <span class="s9-note">共 ${bands} 个波段</span>
          </div>
          ${distRows(bandTop, bandTop[0][1])}
        </div>
        <div class="s9-stats-dist-col">
          <div class="s9-stats-dist-head">
            <span class="s9-label">模式</span>
            <span class="s9-note">共 ${modes} 种模式</span>
          </div>
          ${distRows(modeTop, modeTop[0][1])}
        </div>
      </div>
    `, { className: 's9-stats-dist', rawBody: true, attrs: `${S9.attrI(5)}` })}

    ${F.panel('', '', `
      <div class="s9-panel-head">
        <span class="s9-panel-title">04 / 月度趋势 / MONTHLY QSO</span>
        <span class="s9-panel-meta s9-label">单位：条 · 柱高按本时间轴最大值归一</span>
      </div>
      <div class="s9-panel-body">
        <div class="s9-stats-months" role="group" aria-label="月度 QSO 趋势，最高 ${monthMax} 条">${monthBars}</div>
        <div class="s9-spread s9-stats-month-foot">
          ${F.note('悬停 / 聚焦读「YYYY-MM：N 条」；没有数据的月份不补 0 柱。')}
          ${F.label('2026-01 → 2026-12')}
        </div>
      </div>
    `, { className: 's9-stats-month-panel', rawBody: true, attrs: `${S9.attrI(6)}` })}

    <div class="s9-cols s9-stats-time-cols" ${S9.attrI(7)}>
      ${F.panel('', '', `
        <div class="s9-panel-head">
          <span class="s9-panel-title">05 / 时段 × 波段 / UTC × BAND</span>
          <span class="s9-panel-meta s9-label">蓝越深越密 · 行尾为波段总数</span>
        </div>
        <div class="s9-panel-body s9-stats-heat-body">
          ${heatHead}
          ${heatBody}
          <div class="s9-spread s9-stats-heat-foot">
            ${F.note('横轴 UTC 小时，纵轴波段；可据此判断各波段的开通窗口。')}
            <span class="s9-stats-heat-legend">${F.label('少')}${[0, 1, 2, 3, 4, 5].map(lv => `<i data-lv="${lv}"></i>`).join('')}${F.label('多')}</span>
          </div>
        </div>
      `, { className: 's9-stats-heat', rawBody: true })}

      ${F.panel('', '', `
        <div class="s9-panel-head">
          <span class="s9-panel-title">06 / 通联日历 / CALENDAR</span>
          <span class="s9-panel-meta s9-label">最近 26 周 · 周日 → 周六</span>
        </div>
        <div class="s9-panel-body s9-stats-cal-body">
          <div class="s9-stats-cal-weeks" role="img" aria-label="最近 26 周每日通联热力图，示意样本">${calWeeks}</div>
          <div class="s9-spread s9-stats-cal-foot">
            <span class="s9-stats-cal-legend">${F.label('少')}${calLegend}${F.label('多')}</span>
            ${F.note('绿色越深表示当天越活跃；未来格为空。')}
          </div>
          <div class="s9-stats-cal-axis s9-mono" aria-hidden="true">
            <span>06</span><span>07</span><span>08</span><span>09</span><span>10</span><span>11</span><span>12</span>
          </div>
        </div>
      `, { className: 's9-stats-cal', rawBody: true })}
    </div>

    ${F.panel('零值 / 空态 / EMPTY STATES', '没有日志 · 已全部通联 · 没有活跃数据', `
      <div class="s9-stats-empty-grid">
        <div class="s9-stats-empty" data-state="empty">
          <span class="s9-stats-kicker">NO QSO</span>
          <span class="s9-stats-empty-value">—</span>
          <span class="s9-stats-empty-title">还没有通联日志</span>
          ${F.note('记录第一通后，这里会出现总 QSO、DXCC、波段、模式、缺口与热力图。')}
          ${F.btn('去添加通联日志', { act: 'go', board: 'log', variant: 'outline', small: true })}
        </div>
        <div class="s9-stats-empty" data-state="clear">
          <span class="s9-stats-kicker">ALL WORKED</span>
          <span class="s9-stats-empty-value">100</span>
          <span class="s9-stats-empty-title">全部实体已通联</span>
          ${F.note('缺口册显示「已达标」；DXCC 100 标记完成，不画空分组。')}
          ${F.badge('已达标', 'green')}
        </div>
        <div class="s9-stats-empty" data-state="flat">
          <span class="s9-stats-kicker">NO ACTIVITY</span>
          <span class="s9-stats-empty-value">—</span>
          <span class="s9-stats-empty-title">没有活跃数据</span>
          ${F.note('月度 / 时段 / 日历会显示空态说明，不补 0、不造色块。')}
          ${F.label('等待第一通 QSO')}
        </div>
      </div>
      ${F.note('以上为状态示意，不是业务读数；空日志时整页不显示 4 项 0 值读数。')}
    `, { attrs: S9.attrI(8) })}

    ${F.panel('', '', `
        ${F.table(['模块', '读数 / 能力', '工程来源'], [
          ['读数带', '总 QSO / DXCC / 波段 / 模式', 'logbook · log-stats-scope · AwardProgress'],
          ['01 奖状', 'DXCC 42/100 · 分波段 · QSL · WAZ / WAC / VUCC / WPX / WAS / IOTA', 'award_progress · logbook.confirmed()'],
          ['02 缺口', '按大洲分组的未通联实体', 'dxcc_missing · dxcc::entities'],
          ['03 分布', '实体 Top 10 / 波段 / 模式', 'logbook 聚合 · BAND_ORDER'],
          ['04 月度', '逐月条数', 'logbook.date[..7]'],
          ['05 时段', '24 × 波段矩阵', 'hour_band_heatmap'],
          ['06 日历', '26 周每日条数', 'daily_qso_counts'],
          ['范围', '全部 / 台站 / 操作员', 'log-stats-scope · StatsScope'],
        ], { density: 'compact' })}
        ${F.note('示意样本 · 非业务读数；真实值只来自本地日志与派生集合。范围失效按「全部」，不补 0、不伪造实体。')}
        ${F.note(`来源：${contract.source}`)}
      `, { className: 's9-stats-contract', attrs: `${S9.attrI(9)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}

    <div class="s9-stats-foot" ${S9.attrI(10)}>
      ${F.note('统计基于本地通联日志；DXCC 实体由呼号前缀识别，波段按频率归并。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>
  </div>`;
};
