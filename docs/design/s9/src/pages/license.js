/* S9 CONSOLE · s9/src/pages/license.js · 许可与对应源码（/license.html），静态文档 */
S9.B.license = () => `
  ${F.frame('关于')}
  <div class="s9-page">
    <div class="s9-spread" ${S9.attrI(1)}>
      <div><h2 class="s9-h" style="font-size: 26px">许可与对应源码 / LICENSES</h2>
      <div class="s9-note">本页是 postbuild 生成的静态许可文档：软件许可、第三方组件、字体、图标与题库来源。</div></div>
      <span class="s9-tag s9-tag--accent">/license.html</span>
    </div>

    <div class="s9-cols" style="--cols: 3fr 9fr" ${S9.attrI(2)}>
      <div class="s9-panel">${F.panelHead('章节', 'ANCHORS')}
        <div class="s9-panel-body" style="padding: 0">
          ${['软件许可', '第三方组件', '字体', '图标', '题库与数据', '源码对应'].map((x, i) => `<div class="s9-list-row" style="${i === 0 ? 'box-shadow: inset 3px 0 0 var(--accent)' : ''}"><span class="s9-mono" style="color: var(--accent-ink)">${pad(i + 1)}</span>${x}</div>`).join('')}
        </div>
      </div>

      <div class="s9-stack">
        <div class="s9-panel"><div class="s9-panel-body s9-stack">
          <span class="s9-article-index">§ 01 / 软件许可</span>
          <h2 class="s9-article-h" style="margin-top: 8px">本站代码的许可与分发边界</h2>
          <div class="s9-article">
            <p class="s9-article-p">本站以开源许可发布；具体许可文本、版权声明与「对应源码」的获取方式以本页生成的正文为准。页面不展示在线状态、调用量或任何业务读数。</p>
            <p class="s9-article-p">第三方组件、字体、图标与题库数据各自保留原许可；分发时随附各自的许可文本，不把不同许可的组件合并成一条。涉及 GPL 例外的部分按仓库的许可说明执行。</p>
          </div>
          ${F.rule()}
          <div class="s9-row" style="margin-top: 14px">${F.badge('静态文档', 'info')}${F.badge('无业务读数')}${F.badge('可离线阅读', 'green')}</div>
        </div></div>

        <div class="s9-panel">${F.panelHead('组件与落点 / COMPONENTS', '许可 · 来源')}
          <div class="s9-panel-body" style="padding: 0">${F.table(['组件', '许可', '落点'], [
            ['本站代码', '见 LICENSE', '仓库根目录'],
            ['字体', 'OFL', '/LICENSES'],
            ['图标', 'CC0', 'icons/'],
            ['题库与解析', 'CC BY-SA', 'data/'],
            ['第三方 Rust crates', '各自许可', 'Cargo.lock / 许可清单'],
          ], { density: 'compact' })}</div>
        </div>

        <div class="s9-panel">${F.panelHead('源码对应 / SOURCE', '如何获取')}
          <div class="s9-panel-body s9-stack">
            ${F.note('对应源码的获取地址与版本以本页正文为准；部署方分发二进制时按许可要求随附源码或获取方式。')}
            ${F.btn('复制本页链接', { act: 'copy', variant: 'outline', small: true })}
          </div>
        </div>
      </div>
    </div>

    <div class="s9-note" ${S9.attrI(3)}>本页不使用题库、日志或 /api/* 数据；不展示统计与状态读数。设台申请核对清单在 /license，与本页分开。</div>
  </div>`;
