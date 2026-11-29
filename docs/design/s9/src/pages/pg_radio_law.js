/* S9 CONSOLE · s9/src/pages/pg_radio_law.js · 法规原文库（/radio-law），数据源 core::radio_law */
S9.B.pg_radio_law = () => `
  ${F.frame('')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">法规原文库 / RADIO LAW</h2>
      <div class="s9-note">条文原文照录 · 条款 ↔ 题目双向关联 · 出处与核对日期由 core::radio_law / provenance 提供。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · READ</span>
    </div>
    <div class="s9-cols" style="--cols: 3fr 9fr" ${S9.attrI(2)}>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('章节', 'READ / 36EM')}
          <div class="s9-panel-body" style="padding: 0">
            ${['01 总则', '02 频率划分', '03 操作规范', '04 设备与测量', '05 天线与传播', '06 应急通信'].map((x, i) => `<div class="s9-list-row" style="${i === 1 ? 'box-shadow: inset 3px 0 0 var(--accent)' : ''}"><span class="s9-mono" style="color: var(--accent-ink)">${x.slice(0, 2)}</span>${x.slice(3)}</div>`).join('')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('本章条款', '§ 02')}
          <div class="s9-panel-body" style="padding: 0">
            ${['02.1 划分总则', '02.2 专用与共用', '02.3 14 MHz 边界', '02.4 功率限值'].map((x, i) => `<div class="s9-list-row" data-row="1" style="${i === 2 ? 'box-shadow: inset 3px 0 0 var(--accent)' : ''}"><span class="s9-mono">${x.slice(0, 4)}</span>${x.slice(5)}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel"><div class="s9-panel-body">
          <span class="s9-article-index">§ 02.3 / 频率划分</span>
          <h2 class="s9-article-h" style="margin-top: 8px">14 MHz 频段的使用边界</h2>
          <div class="s9-article">
            <p class="s9-article-p">业余业务在 14.000–14.250 MHz 为专用频段，14.250–14.350 MHz 为与其它业务共用。操作证书等级决定可用频率范围与最大发射功率；在任何频点上工作，都不得对其他业务造成有害干扰。</p>
            <p class="s9-article-p">14 MHz 属 30 MHz 以下短波频段：A 类操作证书不能在此频段发射；B 类可在 30 MHz 以下以不超过 15 W 工作；C 类可在 30 MHz 以下以不超过 1000 W 工作。具体可用频率还受执照等级与当地主管部门公告限制，跨出划分边界前应先核对。</p>
          </div>
          ${F.rule()}
          <div class="s9-row" style="margin-top: 14px">${F.badge('14.000–14.250 专用')}${F.badge('14.250–14.350 共用', 'accent')}${F.badge('A 类可用', 'green')}</div>
        </div></div>
        <div class="s9-cols" style="--cols: 1fr 1fr">
          <div class="s9-panel">${F.panelHead('相关条款', 'INTERNAL LINKS')}<div class="s9-panel-body s9-stack">
            ${['§ 02.2 专用与共用频段', '§ 01.4 操作证书等级', '§ 03.1 有害干扰的判定'].map(x => `<div class="s9-list-row" data-row="1"><span style="color: var(--accent-ink)">${x}</span><span class="s9-task-arrow" style="margin-left: auto">${F.iconSvg('chevronRight', { className: 's9-ico-inline' })}</span></div>`).join('')}
          </div></div>
          <div class="s9-panel">${F.panelHead('依据与核对', 'SOURCE')}<div class="s9-panel-body s9-stack">
            ${F.note('《业余无线电台管理办法》频率划分表')}
            <div class="s9-row">${F.badge('原文照录', 'green')}${F.badge('A 类适用')}</div>
            ${F.note('核对日期由 core::provenance 提供（YYYY-MM）；本板不写死日期。')}
          </div></div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-KNOW', '进阶与法规族 · 19 条')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '章节目录 → 条文锚点 → 引用题目 → 来源核对'], ['组件规范', 'F.table · F.rule · F.badge'], ['差异清单', '考试速查在 /reference；本板只做法规原文与条款关联。'], ['覆盖路由', '19 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
      </div>
    </div>
  </div>`;
