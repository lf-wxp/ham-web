/* S9 CONSOLE · s9/src/pages/pg_photo_processor.js · 报名照片处理（/photo-processor）页面级板
   功能基线：crates/app/src/pages/photo/* 与 crates/app/src/photo.rs —— 证件照 / 人像照两个拖放位；
   非图片拦截；PNG/JPEG → JPEG、等比缩放、JPEG 白底；证件照 1024×768…4096×3072，
   人像照 300×400…3375×4500；处理结果四项读数 + 预览 + 下载 + 再处理；本地 Canvas 2D，不上传。
   版面：页头（LOCAL / CANVAS 2D / PRACTICE）→ 双输入闸门 + 规格尺 → 01 输入 → 02 结果
        → 03 会话状态五样张 → 口径 → 数据契约。
   板内 file:photo.png / 1024×768 / 88.42 KB 是状态读法示意，不是预置图片；产品结果由用户动作生成。
   本板不新增裁剪、美颜、背景替换、参数滑杆、服务端上传、历史记录或第二个题库。 */

S9.B.pg_photo_processor = () => {
  const contract = S9.routeDataContract('/photo-processor', 'toolTrain');
  const drop = (kind, title, spec) => F.dropZone({
    act: kind,
    text: title,
    note: spec,
    ariaLabel: `选择或拖入${title}`,
  });

  const inputs = [
    { no: '01', title: '证件照', code: 'ID PHOTO', spec: '推荐 1024×768 … 4096×3072', act: 'pp-pick-id' },
    { no: '02', title: '人像照', code: 'PORTRAIT', spec: '推荐 300×400 … 3375×4500', act: 'pp-pick-profile' },
  ];

  const states = [
    { no: 'A', name: '空态', tone: 'info', text: '两块拖放区可点可拖；右侧规格尺常驻，结果面板不出现。' },
    { no: 'B', name: '处理中', tone: 'warn', text: '拖放区禁用但不卸载；显示「正在处理照片，请稍候…」，不画假的阶段进度。' },
    { no: 'C', name: '成功', tone: 'success', text: '预览 + 文件大小 / 格式 / 宽 / 高四项读数；下载是唯一主行动。' },
    { no: 'D', name: '格式错误', tone: 'error', text: '非图片文件走全局 Toast「请选择有效的图片文件」，不进入处理态。' },
    { no: 'E', name: '解码失败', tone: 'error', text: '失败原因 +「处理其他照片」回到选择态；解码错误保留设备给出的细节。' },
  ];

  const stateRow = (s) => `<li class="s9-row">
    ${F.tag(s.no, { tone: s.tone === 'error' ? 'red' : s.tone === 'success' ? 'green' : s.tone === 'warn' ? 'gold' : 'blue' })}
    <span class="s9-label">${s.name}</span>
    <span>${s.text}</span>
  </li>`;

  const resultReadouts = `<div class="s9-cols" style="--cols: repeat(4, minmax(0, 1fr)); margin-top: 10px">
    ${F.readout('文件大小', '88.42', 'KB')}
    ${F.readout('格式', 'image/jpeg', '')}
    ${F.readout('宽度', '1024', 'px')}
    ${F.readout('高度', '768', 'px')}
  </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page">
    <div class="s9-exs-head" ${S9.attrI(1)}>
      <div>
        ${F.label('TOOL / PHOTO')}
        <h2 class="s9-h">业余无线电报名照片处理</h2>
        <p class="s9-exs-sub">把原图压到报名系统接受的尺寸；处理只在设备本地完成，不保存到服务器。</p>
      </div>
      <div class="s9-exs-head-tags">
        ${F.tag('LOCAL', { tone: 'green' })}
        ${F.tag('CANVAS 2D')}
        ${F.tag('PRACTICE', { tone: 'blue' })}
      </div>
    </div>

    <div class="s9-cols" style="--cols: repeat(3, minmax(0, 1fr))" ${S9.attrI(2)}>
      ${F.tile('INPUTS', '02', '证件照 / 人像照')}
      ${F.tile('PIPELINE', 'READ → RESIZE → ENCODE', 'PNG / JPEG → JPEG')}
      ${F.tile('UPLOAD', 'NONE', '图片不离开设备')}
    </div>

    <div class="s9-cols" style="--cols: minmax(0, 7fr) minmax(0, 5fr)" ${S9.attrI(3)}>
      ${F.panel('', '', `
          <div class="s9-cols" style="--cols: 1fr 1fr">
            ${inputs.map((i) => `<div class="s9-field">
              <div class="s9-field-head"><span class="s9-label">${i.no} · ${i.code}</span><span class="s9-label">${i.title}</span></div>
              ${drop(i.act, `选取${i.title}`, i.spec)}
            </div>`).join('')}
          </div>
          ${F.note('非图片文件在入口被拦下，给出 Toast 后回到空态；选中的文件只进入一次处理流程。')}
        `, { bodyClassName: '', head: F.panelHead('01 / 选择原图', '两块拖放区 · 点击或拖入') })}

      ${F.panel('', '', `
          ${F.readout('证件照下限', '1024 × 768', 'px')}
          ${F.readout('证件照上限', '4096 × 3072', 'px')}
          ${F.readout('人像照下限', '300 × 400', 'px')}
          ${F.readout('人像照上限', '3375 × 4500', 'px')}
          ${F.note('数值照录 PhotoKind::params；超过上限等比缩，不足下限等比放，输出统一 JPEG 白底。')}
        `, { bodyClassName: '', head: F.panelHead('规格闸门 / SPEC', '两条尺寸口径 · 常驻对照') })}
    </div>

    ${F.panel('', '', `
        ${F.alert('处理完成！请右键或长按保存下方处理后的图片。', { tone: 'success' })}
        <div class="s9-cols" style="--cols: minmax(0, 5fr) minmax(0, 7fr); margin-top: 12px">
          ${F.panel('', '', `
            <div class="s9-panel-body" style="min-height: 180px; display: grid; place-items: center">
              <span class="s9-label">PREVIEW · file:photo.png</span>
            </div>
          `, { className: 's9-panel--inset', rawBody: true })}
          <div>
            ${resultReadouts}
            <div class="s9-btn-group" style="margin-top: 12px">
              ${F.btn('下载处理后的照片', { act: 'pp-download', variant: 'accent' })}
              ${F.btn('处理其他照片', { act: 'pp-reset', variant: 'ghost' })}
            </div>
          </div>
        </div>
      `, { attrs: `${S9.attrI(4)}`, bodyClassName: '', head: F.panelHead('02 / 输出结果', '示例读数 · 由用户上传后生成') })}

    ${F.panel('', '', `
        <ul class="s9-stack">${states.map(stateRow).join('')}</ul>
      `, { attrs: `${S9.attrI(5)}`, bodyClassName: '', head: F.panelHead('03 / 会话状态', '五态 · 空 / 处理 / 成功 / 格式错 / 解码失败') })}

    ${F.panel('', '', `
        <div class="s9-cols" style="--cols: 1fr 1fr">
          <div>${F.alert('本工具旨在处理照片，使之符合业余无线电台操作技术能力验证及信息管理系统（CRAC）的要求。', { tone: 'info' })}</div>
          <div>${F.alert('本工具提供的照片处理标准基于开发时的无线电考试报名要求制作；政策可能调整，使用者应自行核实最新官方标准。', { tone: 'warn' })}</div>
        </div>
        ${F.note('不提供裁剪 / 美颜 / 背景替换 / 参数滑杆 / 云端上传 / 历史记录；页尾无自测、无相关主题、无溯源。')}
      `, { attrs: `${S9.attrI(6)}`, bodyClassName: '', head: F.panelHead('口径与边界', '本地处理 · 不预置图片 · 不写存储') })}

    ${F.panel('', '', `
        <div tabindex="0" role="region" aria-label="数据契约表">
          ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contract.rows.concat([
            ['输入', '证件照 / 人像照两个图片文件', '用户在本机选择或拖入；非图片被拦截', '本地'],
            ['参数', '1024×768…4096×3072 / 300×400…3375×4500', 'PhotoKind::params 编译期常量', '已登记'],
            ['输出', 'JPEG 数据 URL + 宽 / 高 / 字节数', 'Canvas 2D 本地编码后派生', '本地'],
          ]).map((r) => [
            F.mono(r[0]), r[1], r[2], F.badge(r[3], r[3] === '已登记' ? 'green' : ''),
          ]), { density: 'compact' })}
        </div>
        ${F.note(contract.note)}
        ${F.note('两块拖放区与四项结果读数是功能契约；板内示例文件与 88.42 KB 只演示结果面板读法，不是产品预置数据。')}
      `, { attrs: `${S9.attrI(7)}`, bodyClassName: 's9-stack', head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}
  </div>`;
};
