/* S9 CONSOLE · s9/src/pages/mobile.js · 逻辑模块见 docs/design/s9-console-design-structure.md */
S9.B.mobile = () => `
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}><div><h2 class="s9-h" style="font-size: 26px">移动端 390 × 844</h2><div class="s9-note">同一套语言，几何不变：版心收拢、顶栏品牌折叠、页内菜单按钮接管导航。现在任意板都可点顶栏 MOBILE（或按 M）切进真实宽度手机视口逐页查看；本板只留断点与外壳规范。</div></div><span class="s9-tag s9-tag--blue">RESPONSIVE</span></div>
    <div class="s9-phone-row" ${S9.attrI(2)}>
      <div class="s9-phone">
        <div class="s9-phone-notch"></div>
        <div class="s9-phone-screen">
          <div class="s9-spread">${F.label('RX·9 / S9')}<span class="s9-key">⌘K</span></div>
          <div class="s9-phone-title">从第一道题，<br>到你的操作证</div>
          ${F.note('无需注册 · 进度只存在本机')}
          ${F.btn('开始练习', { act: 'go', board: 'practice', variant: 'accent', small: true, tx: 1, extra: 'style="align-self: flex-start"' })}
          <div class="s9-tower" style="height: 110px">${F.tower()}</div>
          ${F.panel('', '', `${F.label('备考信号 / S7')}${F.waterfall(3, 14, 2)}${F.progress(23, 23, 28)}`, { className: 's9-panel--inset', rawBody: true, attrs: `style="padding: 8px"` })}
          ${F.panel('', '', `${F.label('今日开台')}<div class="s9-task-row" style="padding: 6px 0">${F.led('tx', '待发射')}<span>今日挑战</span></div><div class="s9-task-row" style="padding: 6px 0">${F.led('rx', '已完成')}<span>分类练题</span></div>`, { rawBody: true, attrs: `style="padding: 8px"` })}
        </div>
        ${F.phoneDock()}
      </div>
      <div class="s9-phone">
        <div class="s9-phone-notch"></div>
        <div class="s9-phone-screen">
          <div class="s9-spread">${F.label('Q 024 / 040')}<span class="s9-mono" style="font-size: 10px">28:36</span></div>
          ${F.progress(23, 23, 28)}
          ${F.panel('', '', `${F.label('CH.03 · 频率划分')}<p class="s9-question" style="font-size: 13px; margin: 8px 0">关于 14.200 MHz 附近通信，下列说法正确的是？</p>
            <div class="s9-stack" style="gap: 5px">${['A · 在指定业余频段内工作', 'B · 任意频率均可发射', 'C · 只需取得操作证书', 'D · 仅应急时可用'].map((x, i) => `<div class="s9-option" data-state="${i === 0 ? 'on' : ''}" style="padding: 7px 9px; font-size: 12px"><span class="s9-option-key">${x[0]}</span><span>${x.slice(4)}</span></div>`).join('')}</div>
          `, { rawBody: true, attrs: `style="padding: 10px"` })}
          ${F.panel('', '', `${F.label('PRACTICE RIG')}<div class="s9-row" style="justify-content: space-between; margin-top: 6px">${F.seven('14.200', { small: true })}${F.led('rx', 'RX')}</div>${F.spectrum({ lock: 3 })}`, { className: 's9-panel--inset', rawBody: true, attrs: `style="padding: 8px"` })}
          ${F.btn('提交答案', { variant: 'accent', small: true, tx: 1, extra: 'style="justify-content: center"' })}
        </div>
        <div class="s9-phone-dock"><span>← 上一题</span><span>笔记</span><span>${F.iconSvg('star', { className: 's9-ico-inline' })}</span><span>下一题 →</span></div>
      </div>
    </div>
    <div class="s9-cols" style="--cols: repeat(3, 1fr)" ${S9.attrI(3)}>
      <div class="s9-card">${F.label('五档视口断点')}<p class="s9-note" style="margin-top: 8px">480 / 640 / 720 / 900 / 1024；外壳另两档：dock 与菜单按钮 768、顶栏品牌文字 360。窄屏写 640 不写 639。</p></div>
      <div class="s9-card">${F.label('同一底边一层固定层')}<p class="s9-note" style="margin-top: 8px">底部 dock 与练习底栏不叠加；长文案下拉不撑破 40px 控件，标签与控件成对不换行溢出。</p></div>
      <div class="s9-card">${F.label('浅色档与降级')}<p class="s9-note" style="margin-top: 8px">浅冷灰底 #e8ecf3（非纯白）、去辉光、扫描线 4%；prefers-reduced-motion 压到 1ms，内容始终可见。</p></div>
    </div>
  </div>`;
