/* S9 CONSOLE · s9/src/pages/pg_license.js · 执照申办（/license），数据源 core::license_checklist */
S9.B.pg_license = () => `
  ${F.frame('关于')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">执照申办 / LICENSE</h2>
      <div class="s9-note">设台申请 6 组 23 项核对清单 · 勾选状态只存本机 · 每项带出处与可用工具。</div></div>
      <span class="s9-tag s9-tag--blue">SIG · READ</span>
    </div>
    <div class="s9-cols" style="--cols: 7fr 5fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('核对清单 / CHECKLIST', '6 组 23 项')}
        <div class="s9-panel-body s9-stack">
          ${F.table(['组', '内容', '项数'], [
            ['设台条件', '操作证书、设备、台址', '—'],
            ['主管部门', '受理机构与流程', '—'],
            ['材料', '申请表、身份与设备材料', '—'],
            ['参数', '频率、功率、天线', '—'],
            ['审核', '验机与领照', '—'],
            ['事后', '变更、注销、拆除', '—'],
          ], { density: 'compact' })}
          ${F.note('示意样本 · 各组项数与勾选状态由 core::license_checklist 与 ui:license-checklist 派生。')}
        </div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('完成度 / PROGRESS', '勾选与进度')}
          <div class="s9-panel-body s9-stack">
            ${F.readout('已完成', '—', '/ 23')}
            ${F.progress(0, 0, 23)}
            ${F.note('清单项 id 变化后，旧 id 读取时丢弃；不迁移勾选。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('依据 / SOURCE', '每项至少一条出处')}
          <div class="s9-panel-body s9-stack">
            ${F.note('清单来自 core::license_checklist；法规原文与核对日期见 /radio-law。')}
            <div class="s9-row">${F.badge('静态清单', 'info')}${F.badge('本地勾选', 'green')}</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
