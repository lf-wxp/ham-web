/* S9 CONSOLE · s9/src/pages/knowledge.js · 数字模式（/modes），数据源 core::modes */
S9.B.knowledge = () => {
  const modes = [
    ['D-STAR', 'D-STAR', '数字语音 / 数据', '6.25 kHz'],
    ['数字对讲', 'DMR', '数字语音 / 数据', '12.5 kHz（TDMA 两路）'],
    ['融合数字语音', 'YSF / C4FM', '数字语音 / 数据', '12.5 kHz'],
    ['开源数字语音', 'FreeDV', '数字语音', '约 1.1 kHz'],
    ['开源数字语音协议', 'M17', '数字语音 / 数据', '约 9 kHz（4FSK）'],
    ['FT8', 'FT8', '数据', '约 50 Hz'],
    ['FT4', 'FT4', '数据', '约 90 Hz'],
    ['JT65', 'JT65', '数据', '约 180 Hz'],
    ['PSK31', 'PSK31', '数据', '约 31 Hz'],
    ['无线电传', 'RTTY', '数据', '约 270 Hz'],
    ['慢扫描电视', 'SSTV', '数据（图像）', '话音带宽内'],
    ['位置报告', 'APRS', '数据（AX.25）', '分组信道'],
    ['分组无线电', 'Packet', '数据（AX.25）', '分组信道'],
    ['弱信号报告', 'WSPR', '数据', '约 6 Hz'],
    ['弱信号聊天', 'JS8Call', '数据', '约 50 Hz'],
    ['硬件 ARQ 数据', 'PACTOR', '数据（邮件）', '约 500 Hz'],
    ['开源 ARQ 数据', 'ARDOP', '数据（邮件）', '约 500 Hz / 1.6 kHz'],
    ['弱信号 Q65', 'Q65', '数据', '可变（窄至数十 Hz）'],
    ['高速 ARQ 声卡调制', 'VARA', '数据（邮件 / 文件）', '约 500 Hz / 2.3 kHz'],
  ];
  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">数字模式 / MODES</h2>
      <div class="s9-note">业余无线电数字语音与数据模式速查 · 共 19 行 · 按用途分组</div></div>
      <span class="s9-tag s9-tag--blue">SIG · READ</span>
    </div>
    <div class="s9-row" ${S9.attrI(2)}>${F.chips(['全部', '数字语音', '数据', '图像', '邮件 / ARQ'], { act: 'kn-tab', sm: true, active: 0 })}</div>

    <div class="s9-cols" style="--cols: 8fr 4fr" ${S9.attrI(3)}>
      <div class="s9-panel">${F.panelHead('模式对比 / MODE TABLE', '19 行 · 带宽单位见列头')}
        <div class="s9-panel-body" style="padding: 0">${F.table(['模式', '标识', '类型', '占用带宽'], modes, { density: 'compact' })}</div>
      </div>
      <div class="s9-stack">
        <div class="s9-panel">${F.panelHead('怎么选 / CHOOSE', '先看带宽与信噪比')}
          <div class="s9-panel-body s9-stack">
            ${F.note('话音优先看兼容性：D-STAR / DMR / YSF 需要中继或热点，FreeDV / M17 可本地直通。')}
            ${F.note('弱信号数据优先看带宽：FT8 / FT4 / WSPR 占用几十 Hz，适合低信噪比；RTTY / PSK31 适合键盘通联。')}
            ${F.note('邮件与文件走 ARQ：PACTOR / ARDOP / VARA，需要对应的 modem 或声卡软件。')}
          </div>
        </div>
        <div class="s9-panel">${F.panelHead('数据来源', 'STATIC')}
          <div class="s9-panel-body s9-stack">
            ${F.note('条目来自 core::modes::DIGITAL_MODES；用途分组来自 DIGITAL_USAGE。')}
            <div class="s9-row">${F.badge('静态数据', 'info')}${F.badge('离线可用', 'green')}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="s9-panel s9-family-matrix" ${S9.attrI(9)}>
      ${F.panelHead('族级参考 / FAMILY REFERENCE · F-KNOW', '知识长文族 · 17 条模式')}
      <div class="s9-panel-body s9-stack">
        ${F.table(['维度', '内容'], [['共享骨架', '分组 chips → 模式表 → 选型说明'], ['组件规范', 'F.table · F.chip · F.note'], ['差异清单', '频段划分、设备对照、天线示意各有独立路由，不在本板。'], ['覆盖路由', '17 条 · 逐项见 s9-console-page-coverage.md §6']], { density: 'compact' })}
        ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；158 张模板板只作路由骨架，见 s9-console-page-coverage.md §6。')}
      </div>
    </div>
  </div>`;
};
