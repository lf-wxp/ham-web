/* S9 CONSOLE · s9/src/pages/pg_report.js · 学习报告（/report）页面级板
   数据源：study-stats（累计作答 / 正确率）+ daily-checkin（连续打卡）+
   mistake-book（当前错题）+ bookmarks（收藏）+ achievements-unlocked（成就）+
   logbook / log-stats-scope（通联记录、DXCC 实体与统计口径）。
   版面：封面 → 01 学习读数 → 02 通联统计 / 03 签发 → 零值示例 → 数据契约。
   板内数字为结构示意（合成数据），不是业务读数；真实口径见 s9-report-page-redesign.md。 */

S9.B.pg_report = () => {
  const contract = S9.routeDataContract('/report', 'examData');

  // 示意读数：与 /progress 板保持同一组量级，便于对照。
  const answered = '1 284';
  const accuracy = 82;
  const streak = '18';
  const mistakes = '32';
  const bookmarks = '12';
  const achievements = '12';
  const qsos = '146';
  const dxcc = '38';

  const kpi = (label, value, unit, source, dataContract, primary = true) => `
    <div class="s9-report-kpi" data-primary="${primary ? '1' : '0'}" data-source="${source}" data-contract="${dataContract}">
      <span class="s9-report-kpi-label s9-label">${label}</span>
      <span class="s9-report-kpi-value">
        <span class="s9-report-kpi-num" data-count="${value}">${value}</span>
        ${unit ? `<span class="s9-report-kpi-unit">${unit}</span>` : ''}
      </span>
    </div>`;

  return `
  ${F.frame('数据')}
  <div class="s9-page s9-report-page">
    <div class="s9-report-head" ${S9.attrI(1)}>
      <div class="s9-report-head-top">
        <span class="s9-report-kicker">LEARNING / STATION DOSSIER</span>
        <span class="s9-report-head-tags">
          ${F.tag('累计至今')}
          ${F.tag('LOCAL DATA')}
          ${F.tag('示意样本')}
        </span>
      </div>
      <h2 class="s9-h s9-report-title">学习报告</h2>
      <span class="s9-report-sub">本地数据汇总 · 可导出 PNG</span>
      <p class="s9-report-lead">累计作答 <b class="s9-mono">${answered}</b> 题，正确率 <b class="s9-mono">${accuracy}%</b>，连续打卡 <b class="s9-mono">${streak}</b> 天；通联记录 <b class="s9-mono">${qsos}</b> 条，DXCC 实体 <b class="s9-mono">${dxcc}</b> 个。</p>
    </div>

    ${F.panel('', '', `
      <div class="s9-panel-head">
        <span class="s9-panel-title">01 / 学习读数 / STUDY READINGS</span>
        <span class="s9-panel-meta s9-label">累计口径 · 不受通联口径影响</span>
      </div>
      <div class="s9-report-kpi-grid" data-primary="1">
        ${kpi('累计作答', answered, '题', 'study-stats', 'StudyStats.total.answered')}
        <div class="s9-report-kpi s9-report-kpi--accuracy" data-primary="1" data-source="study-stats" data-contract="correct / answered">
          <span class="s9-report-kpi-label s9-label">正确率</span>
          <span class="s9-report-kpi-value">
            <span class="s9-report-kpi-num" data-count="${accuracy}">${accuracy}</span>
            <span class="s9-report-kpi-unit">%</span>
          </span>
          <span class="s9-report-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${accuracy}" aria-label="正确率">
            <i style="width:${accuracy}%"></i>
          </span>
          <span class="s9-report-meter-scale" aria-hidden="true"><span>0</span><span>50%</span><span>100%</span></span>
        </div>
        ${kpi('连续打卡', streak, '天', 'daily-checkin', 'CheckinState.streak')}
      </div>
      <div class="s9-report-kpi-grid" data-primary="0">
        ${kpi('当前错题', mistakes, '', 'mistake-book', 'MistakeBook.records.len()', false)}
        ${kpi('收藏题目', bookmarks, '', 'bookmarks', 'bookmarks.len()', false)}
        ${kpi('解锁成就', achievements, '', 'achievements-unlocked', 'unlocked_count()', false)}
      </div>
      <div class="s9-report-study-note">
        ${F.note('累计口径；正确率 = 答对 ÷ 作答；连续打卡来自每日一题打卡，不是有作答的天数；当前错题 / 收藏 / 成就为当前累计。')}
      </div>
    `, { className: 's9-report-study', rawBody: true, attrs: `${S9.attrI(2)}` })}

    <div class="s9-cols s9-report-lower" style="--cols: minmax(0, 7fr) minmax(0, 5fr)">
      <div class="s9-report-col" ${S9.attrI(3)}>
        ${F.panel('', '', `
          <div class="s9-panel-head">
            <span class="s9-panel-title">02 / 通联统计 / LOGBOOK</span>
            <div class="s9-report-scope">
              ${F.label('统计口径')}
              ${F.select({
                id: 'report-scope',
                label: '统计口径',
                value: '全部',
                options: ['全部', '台站 · 固定台', '台站 · 野外台', '操作员 · BG4XXX'],
              })}
            </div>
          </div>
          <div class="s9-panel-body s9-report-log-body">
            <div class="s9-report-log-grid">
              ${kpi('通联记录', qsos, '', 'logbook · log-stats-scope', 'scoped_log_entries(scope).len()')}
              ${kpi('DXCC 实体', dxcc, '', 'logbook · log-stats-scope', 'AwardProgress.dxcc.worked.len()')}
            </div>
            <div class="s9-report-note">
              ${F.note('学习读数不受口径影响；通联两项与日志页 / 统计页 / DXCC 地图共用同一口径。')}
            </div>
          </div>
        `, { className: 's9-report-log s9-has-pop', rawBody: true })}
      </div>

      <div class="s9-report-col" ${S9.attrI(4)}>
        ${F.panel('', '', `
          <div class="s9-panel-head">
            <span class="s9-panel-title">03 / 签发 / ISSUE</span>
            <span class="s9-panel-meta s9-label">PNG · 本地生成</span>
          </div>
          <div class="s9-panel-body s9-report-issue-body">
            <dl class="s9-report-spec">
              <div><dt>卡片内容</dt><dd>6 项学习 + 2 项通联</dd></div>
              <div><dt>范围</dt><dd>累计至今</dd></div>
              <div><dt>文件</dt><dd class="s9-report-file">study-report.png</dd></div>
            </dl>
            <div class="s9-report-issue-actions">
              ${F.btn('导出报告 PNG', { variant: 'accent', block: true, noArrow: true })}
              ${F.note('通联两项按当前统计口径导出。')}
              ${F.note('报告基于本地数据生成，仅保存在浏览器中，不上传任何信息。')}
            </div>
          </div>
        `, { className: 's9-report-issue', rawBody: true })}
      </div>
    </div>

    ${F.panel('零值 / EMPTY STATE', '正确率 — · 无通联 · 空报告可导出', `
      <div class="s9-report-empty-grid">
        <div class="s9-report-empty">
          <span class="s9-report-kicker">NO ANSWERS</span>
          <span class="s9-report-empty-value">—</span>
          <span class="s9-report-empty-title">还没有作答记录</span>
          ${F.note('正确率在首次作答后出现；累计作答与打卡仍照常显示。')}
        </div>
        <div class="s9-report-empty">
          <span class="s9-report-kicker">NO QSO</span>
          <span class="s9-report-empty-value">0</span>
          <span class="s9-report-empty-title">还没有通联记录</span>
          ${F.note('通联两项显示 0；学习读数不受影响。')}
        </div>
        <div class="s9-report-empty">
          <span class="s9-report-kicker">EMPTY EXPORT</span>
          <span class="s9-report-empty-value">PNG</span>
          <span class="s9-report-empty-title">空报告仍可导出</span>
          ${F.note('数值显示为 0，不伪造读数，也不禁用导出。')}
        </div>
      </div>
      ${F.note('以上为状态示意，不是业务读数；三种空态分别对应正确率 / 通联 / 导出。')}
    `, { attrs: S9.attrI(5) })}

    ${F.panel('', '', `
        ${F.table(['模块', '读数 / 能力', '工程来源'], [
          ['学习读数', '累计作答 / 正确率 / 连续打卡', 'study-stats · daily-checkin'],
          ['存量读数', '当前错题 / 收藏 / 成就', 'mistake-book · bookmarks · achievements-unlocked'],
          ['通联统计', 'QSO / DXCC · 统计口径', 'logbook · log-stats-scope'],
          ['签发', '600×800 PNG', 'render_report_card · 本地 canvas'],
        ], { density: 'compact' })}
        ${F.note('示意样本 · 非业务读数；产品页仍为旧版，本板只表达版式与状态。')}
      `, { className: 's9-report-contract', attrs: `${S9.attrI(6)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}

    <div class="s9-report-foot">
      ${F.note('数据来自本地学习记录（练习 / 考试 / 错题 / 收藏 / 日志），仅保存在浏览器中。')}
      ${F.tag('示意样本 · 非业务读数')}
    </div>
  </div>`;
};
