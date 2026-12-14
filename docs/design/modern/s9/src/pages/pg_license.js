/* S9 CONSOLE · s9/src/pages/pg_license.js · 执照 / 操作证申办（/license）页面级板
   功能基线：crates/app/src/pages/license.rs + components/license_checklist/*
   + crates/core/src/license_checklist.rs（6 组 23 项：id / group / audience / cites / tool）
   + data/i18n/zh/{knowledge,common,settings}.json（页面文案逐字照录）
   + 路由外壳 main_content.rs 追加的「自测 3 题」「相关主题」。
   版面：页头 → 申办流程 → 核对清单 + 右侧栏（进度 / 到期 / 类别）→ 关键须知
        → 版式状态 / 数据契约 / 族级参考 → 页尾位置。

   本页是少数有真实输入与本地写入的静态知识页：
   - 勾选写 localStorage `ui:license-checklist`（设备专属、不同步；只认现有 id）；
   - 到期提醒按发照日期 + 5 年计算，写 countdowns（标题「执照到期」）。
   设计板只演示勾选、重置、组跳转、到期日计算与成功态，不写真实存储。
   真实口径与差异见 docs/design/modern/s9-license-page-redesign.md。 */

/* crates/app/src/pages/license.rs::STEPS（4 步，标题与说明逐字照录） */
S9.LI_STEPS = [
  {
    no: '01',
    short: '报名',
    name: '报名验证',
    desc: '通过当地无线电管理机构或其指定平台报名操作技术能力验证（A / B / C 类）。',
  },
  {
    no: '02',
    short: '考试',
    name: '参加考试',
    desc: '参加理论考试，合格后取得《业余无线电台操作证书》（对应 A / B / C 类）。',
  },
  {
    no: '03',
    short: '设台',
    name: '申请设台',
    desc: '凭操作证书提交设台申请：个人需申请表、身份证明复印件、设备说明材料等。',
  },
  {
    no: '04',
    short: '领证',
    name: '核发执照与呼号',
    desc: '批准后颁发《业余无线电台执照》并同时核发呼号，即可依法使用。',
  },
];

/* crates/core/src/license_checklist.rs::GROUPS（6 组，顺序照录） */
S9.LI_GROUPS = [
  { id: 'conditions', label: '设台条件', short: '设台条件' },
  { id: 'authority', label: '向谁申请', short: '向谁申请' },
  { id: 'materials', label: '提交的材料', short: '提交材料' },
  { id: 'parameters', label: '频率、功率与执照载明事项', short: '频率与功率' },
  { id: 'review', label: '受理与审批', short: '受理审批' },
  { id: 'after', label: '领证之后', short: '领证之后' },
];

/* crates/core/src/license_checklist.rs::ITEMS（23 项，顺序照录）。
   说明来自 knowledge.checklist-* 词条；articles 为 cites 去重后的条号；
   tool 对应 Item::tool（None 不画）；audience 对应 Audience::{Minor, Unit}。 */
S9.LI_ITEMS = [
  {
    id: 'know-rules',
    group: 'conditions',
    text: '熟悉无线电管理规定。',
    articles: [7],
    tool: { label: '法规与管理', board: 'pg_regulations' },
    audience: '',
  },
  {
    id: 'passed-verification',
    group: 'conditions',
    text: '已通过与所申请权限相应的操作技术能力验证（A / B / C 类）。',
    articles: [7, 25],
    tool: { label: '操作证权限', board: 'pg_license_classes' },
    audience: '',
  },
  {
    id: 'device-qualifies',
    group: 'conditions',
    text: '发射设备合规：已取得型号核准（证载频率范围包含业余业务频段）；自制、改装、拼装而未取得型号核准的，须符合国家标准和国家无线电管理规定，且发射频率范围仅限业余业务频段。',
    articles: [7],
    tool: null,
    audience: '',
  },
  {
    id: 'province-authority',
    group: 'authority',
    text: '有固定台址的，向电台所在地的省、自治区、直辖市无线电管理机构申请；没有固定台址的，向申请人住所地的省、自治区、直辖市无线电管理机构申请。',
    articles: [10],
    tool: null,
    audience: '',
  },
  {
    id: 'national-authority',
    group: 'authority',
    text: '15 瓦以上的短波业余无线电台，以及涉及国家主权、安全的其他重要业余无线电台，向国家无线电管理机构申请；许可前可能委托省级机构现场核查使用方式、技术条件、安装环境。',
    articles: [10, 16],
    tool: null,
    audience: '',
  },
  {
    id: 'form',
    group: 'materials',
    text: '申请表（样式见办法附件 1）。',
    articles: [11],
    tool: null,
    audience: '',
  },
  {
    id: 'identity',
    group: 'materials',
    text: '身份证明复印件。',
    articles: [11],
    tool: null,
    audience: '',
  },
  {
    id: 'device-photo',
    group: 'materials',
    text: '使用已取得型号核准的发射设备：含型号核准代码、出厂序列号等信息的设备照片。',
    articles: [11],
    tool: null,
    audience: '',
  },
  {
    id: 'device-statement',
    group: 'materials',
    text: '使用自制、改装、拼装等未取得型号核准的发射设备：该设备符合办法第七条第三项条件的说明材料。',
    articles: [11],
    tool: null,
    audience: '',
  },
  {
    id: 'guardian',
    group: 'materials',
    text: '申请人是未成年人：另交监护人身份证明复印件，以及申请人与监护人关系的说明材料。',
    articles: [11],
    tool: null,
    audience: 'minor',
  },
  {
    id: 'unit-documents',
    group: 'materials',
    text: '单位申请：除申请表与设备材料外，另交单位营业执照等复印件，以及业余无线电台技术负责人为本单位工作人员的说明材料。',
    articles: [12],
    tool: null,
    audience: 'unit',
  },
  {
    id: 'class-limits',
    group: 'parameters',
    text: '拟用的频率范围与发射功率在所持类别的权限内：A 类 30–3000 MHz 且不大于 25 W；B 类 30 MHz 以下小于 15 W、30 MHz 以上不大于 25 W；C 类 30 MHz 以下不大于 1000 W、30 MHz 以上不大于 25 W。',
    articles: [30],
    tool: { label: '频率功率合规', board: 'pg_compliance' },
    audience: '',
  },
  {
    id: 'minor-limits',
    group: 'parameters',
    text: '申请人是未成年人：只能设置、使用工作在 30–3000 MHz 且最大发射功率不大于 25 W 的电台。',
    articles: [8],
    tool: { label: '频率功率合规', board: 'pg_compliance' },
    audience: 'minor',
  },
  {
    id: 'frequency-coordination',
    group: 'parameters',
    text: '拟用的频段若在《无线电频率划分规定》中是次要业务，或与其他业务共同划分为主要业务：管理机构会根据当地情况开展必要的频率协调。',
    articles: [15],
    tool: null,
    audience: '',
  },
  {
    id: 'licence-fields',
    group: 'parameters',
    text: '执照载明电台设置、使用人，操作技术能力类别、编号，呼号，台址 / 设置区域，使用频率，发射功率，有效期等；设台后须按执照载明的事项使用。',
    articles: [19, 31],
    tool: null,
    audience: '',
  },
  {
    id: 'radiation',
    group: 'parameters',
    text: '遵守国家环境保护规定，采取必要措施防止无线电波发射产生的电磁辐射污染环境。',
    articles: [34],
    tool: { label: '射频暴露评估', board: 'tools' },
    audience: '',
  },
  {
    id: 'supplements',
    group: 'review',
    text: '材料不齐全或不符合法定形式：管理机构应在 5 个工作日内一次性告知需补正的全部内容；逾期不告知的，自收到材料之日起即为受理。',
    articles: [13],
    tool: null,
    audience: '',
  },
  {
    id: 'decision-time',
    group: 'review',
    text: '自受理申请之日起 30 个工作日内作出许可或不予许可的决定；技术检测、频率协调的时间不计入，但应告知申请人所需时间。',
    articles: [13, 17],
    tool: null,
    audience: '',
  },
  {
    id: 'technical-test',
    group: 'review',
    text: '使用自制、改装、拼装的未取得型号核准的设备：管理机构会进行技术检测，不得收取任何费用。',
    articles: [14],
    tool: null,
    audience: '',
  },
  {
    id: 'callsign-issued',
    group: 'after',
    text: '批准后颁发执照并同时核发呼号；已取得业余中继台、业余信标台呼号以外的其他业余无线电台呼号的，不再核发新的。',
    articles: [18],
    tool: null,
    audience: '',
  },
  {
    id: 'renewal',
    group: 'after',
    text: '执照有效期不超过 5 年；届满 30 个工作日前向作出许可决定的管理机构申请更换。',
    articles: [20],
    tool: { label: '执照到期提醒', board: 'pg_license', target: 'li-expiry' },
    audience: '',
  },
  {
    id: 'changes',
    group: 'after',
    text: '变更执照载明事项的，向作出许可决定的管理机构申请办理变更手续。',
    articles: [21],
    tool: null,
    audience: '',
  },
  {
    id: 'closing',
    group: 'after',
    text: '终止使用的，及时办理执照注销手续、交回执照，并自注销之日起 60 个工作日内拆除电台及天线等附属设备并妥善处理。',
    articles: [22],
    tool: null,
    audience: '',
  },
];

/* crates/app/src/pages/license.rs::CLASSES（3 类，说明逐字照录） */
S9.LI_CLASSES = [
  { class: 'A', desc: '30–3000 MHz，发射功率 ≤ 25W。' },
  { class: 'B', desc: '30 MHz 以下 ≤15W 或 30 MHz 以上 ≤25W。' },
  { class: 'C', desc: '30 MHz 以下 ≤1000W 或 30 MHz 以上 ≤25W。' },
];

/* crates/app/src/pages/license.rs::NOTES（5 条，顺序照录）。
   label 只是扫读用的 2 字标签，正文不改写。 */
S9.LI_NOTES = [
  { label: '期限', text: '执照有效期不超过 5 年，届满 30 个工作日前申请更换。' },
  { label: '实习', text: '取得操作证书前，可在他人现场监督指导下实习操作。' },
  { label: '呼号', text: '呼号停止使用应办理注销，注销 1 年后可重新投入分配。' },
  { label: '通联', text: '通信建立及结束时应发送呼号，过程中间隔不超过 10 分钟。' },
  { label: '条件', text: '设台须满足三个条件：熟悉无线电管理规定、通过操作技术能力验证、使用符合规定的设备。' },
];

/* knowledge.checklist-note 原文。 */
S9.LI_CHECK_NOTE = '按《业余无线电台管理办法》（工信部令第 67 号）整理：只列办法里写明的要求，不代填各省的申请表，也不添办法里没有的材料项。每一项都是条文的摘要，以原文为准——点条号看原文。各地可能另有办理指引，以所在地无线电管理机构公布的为准。';

/* related::RELATED["/license"]（3 条，顺序照录） */
S9.LI_RELATED = [
  { label: '法规与管理', board: 'pg_regulations' },
  { label: '操作证权限', board: 'pg_license_classes' },
  { label: '考试速查', board: 'reference' },
];

S9.LI_AUD = { minor: '仅未成年人', unit: '仅单位申请' };

/* 组内条目：顺序即显示顺序。 */
S9.liItemsIn = (group) => S9.LI_ITEMS.filter((item) => item.group === group);

/* 勾选状态只改 DOM：进度文字、23 格米尺、组计数、重置按钮四处同步。 */
S9.liProgress = () => {
  const checks = [...document.querySelectorAll('#board [data-act="li-check"]')];
  const total = checks.length || S9.LI_ITEMS.length;
  const done = checks.filter((el) => el.dataset.state === 'on').length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const text = `已核对 ${done} / ${total} 项`;
  document.querySelectorAll('#board [data-li-progress]').forEach((el) => { el.textContent = text; });
  document.querySelectorAll('#board [data-li-pct]').forEach((el) => { el.textContent = `${pct}%`; });
  document.querySelectorAll('#board [data-li-reset]').forEach((el) => { el.disabled = done === 0; });
  S9.LI_GROUPS.forEach((group) => {
    const groupChecks = checks.filter((el) => el.dataset.liGroup === group.id);
    const groupDone = groupChecks.filter((el) => el.dataset.state === 'on').length;
    const groupTotal = groupChecks.length || S9.liItemsIn(group.id).length;
    document.querySelectorAll(`#board [data-li-group-count="${group.id}"]`).forEach((el) => {
      el.textContent = `${groupDone} / ${groupTotal}`;
    });
    document.querySelectorAll(`#board [data-li-group-meter="${group.id}"]`).forEach((el) => {
      el.textContent = `${groupDone} / ${groupTotal}`;
    });
  });
};

S9.liCheck = (el) => {
  const on = el.dataset.state !== 'on';
  el.dataset.state = on ? 'on' : 'off';
  el.setAttribute('aria-checked', String(on));
  const id = el.dataset.liId;
  document.querySelectorAll(`#board [data-li-tick="${id}"]`).forEach((tick) => {
    tick.dataset.on = on ? '1' : '0';
  });
  const row = el.closest('[data-li-item]');
  if (row) row.dataset.on = on ? '1' : '0';
  S9.liProgress();
};

S9.liReset = () => {
  document.querySelectorAll('#board [data-act="li-check"]').forEach((el) => {
    el.dataset.state = 'off';
    el.setAttribute('aria-checked', 'false');
  });
  document.querySelectorAll('#board [data-li-item]').forEach((el) => { el.dataset.on = '0'; });
  document.querySelectorAll('#board [data-li-tick]').forEach((el) => { el.dataset.on = '0'; });
  S9.liProgress();
  const first = document.querySelector('#board [data-act="li-check"]');
  if (first) first.focus({ preventScroll: true });
};

S9.liJump = (el, ev) => {
  if (ev) ev.preventDefault();
  const target = document.getElementById(el.dataset.target || '');
  if (!target) return;
  target.scrollIntoView({ behavior: S9.isReduced() ? 'auto' : 'smooth', block: 'start' });
  const heading = target.querySelector('h2, h3');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    return;
  }
  const control = target.querySelector('input, button, a');
  if (control) control.focus({ preventScroll: true });
};

/* 发照日期 → 到期日：按公历加 5 年。产品用 js_sys::Date::parse + set_full_year；
   板内按本地年月日解析，避免 date-only 字符串被当成 UTC 后跨日。 */
S9.liIssueChanged = (input) => {
  const value = input.value;
  const expiry = document.querySelector('#board [data-li-expiry]');
  const add = document.querySelector('#board [data-li-add]');
  const added = document.querySelector('#board [data-li-added]');
  if (added) added.hidden = true;
  if (add) add.disabled = true;
  if (expiry) expiry.textContent = '—';
  if (!value) return;
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return;
  date.setFullYear(year + 5);
  const text = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  if (expiry) expiry.textContent = text;
  if (add) add.disabled = false;
};

S9.liAddReminder = (el) => {
  const value = document.querySelector('#board [data-li-expiry]')?.textContent.trim();
  if (!value || value === '—') return;
  const added = document.querySelector('#board [data-li-added]');
  if (added) added.hidden = false;
  S9.toast(`已加入倒计时 · ${value} · 板内演示`);
  if (el) {
    el.dataset.state = 'done';
    window.setTimeout(() => {
      if (el.isConnected) delete el.dataset.state;
    }, S9.motion.toastDwell);
  }
};

S9.B.pg_license = () => {
  const items = S9.LI_ITEMS;
  const groups = S9.LI_GROUPS;
  const steps = S9.LI_STEPS;
  const articleCount = new Set(items.flatMap((item) => item.articles)).size;
  const contract = S9.routeDataContract('/license', 'advanced');

  const articleLink = (n) => `<a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law" data-law-article="${n}" aria-label="法规原文库 · 第${n}条">第${n}条</a>`;

  const toolLink = (tool) => {
    if (!tool) return '';
    const attrs = tool.target
      ? `href="#${tool.target}" data-act="li-jump" data-target="${tool.target}"`
      : `href="#/${tool.board}" data-act="go" data-board="${tool.board}"`;
    return `<span class="s9-li-item-tool"><span class="s9-li-meta-sep" aria-hidden="true"></span>${F.iconSvg('clipboard', { className: 's9-ico-inline' })}<a ${attrs} aria-label="核对工具：${escText(tool.label)}">${escText(tool.label)}</a></span>`;
  };

  const audienceTag = (item) => item.audience
    ? `<span class="s9-li-aud" data-aud="${item.audience}">${S9.LI_AUD[item.audience]}</span>`
    : '';

  const itemRow = (item) => `<li class="s9-li-item" data-li-item="${item.id}" data-li-group="${item.group}" data-on="0">
    <span class="s9-li-checkbox">${F.choice('', {
      act: 'li-check',
      state: 'off',
      extra: `data-li-id="${item.id}" data-li-group="${item.group}" aria-labelledby="li-text-${item.id}"`,
    })}</span>
    <div class="s9-li-item-body">
      <p class="s9-li-item-text" id="li-text-${item.id}">${escText(item.text)}${audienceTag(item)}</p>
      <p class="s9-li-item-meta">
        ${F.iconSvg('book', { className: 's9-ico-inline' })}
        ${item.articles.map(articleLink).join('<span class="s9-li-dot" aria-hidden="true">·</span>')}
        ${toolLink(item.tool)}
      </p>
    </div>
  </li>`;

  const meter = groups
    .map((group) => {
      const ticks = S9.liItemsIn(group.id)
        .map((item) => `<i class="s9-li-meter-tick" data-li-tick="${item.id}" data-on="0"></i>`)
        .join('');
      return `<span class="s9-li-meter-group" data-li-meter-group="${group.id}">${ticks}</span>`;
    })
    .join('');

  const head = `<div class="s9-li-head" ${S9.attrI(1)}>
    <div class="s9-li-head-main">
      <span class="s9-li-kicker s9-mono">ADVANCED / LICENSING</span>
      <div class="s9-li-title-row">
        <h2 class="s9-h s9-li-title">执照 / 操作证申办</h2>
        <span class="s9-li-title-mod s9-mono">CN · 设台</span>
        <span class="s9-li-count s9-mono">${steps.length} 步 · ${groups.length} 组 ${items.length} 项 · ${S9.LI_CLASSES.length} 类操作证</span>
      </div>
      <p class="s9-li-sub">报名 → 考试 → 设台 → 领证</p>
      <p class="s9-li-scope">先考证、再设台：操作证是操作技术能力证明，电台执照与呼号需另行申请。清单只列《办法》写明的要求；勾选只存本机。法规原文见 <a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law">法规原文库</a>，A/B/C 权限见 <a href="#/pg_license_classes" data-act="go" data-board="pg_license_classes">操作证权限</a>。</p>
    </div>
    <div class="s9-li-head-side">
      <div class="s9-row">${F.tag('LOCAL · 勾选存本机')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-li-stamp" aria-hidden="true">
        <div class="s9-li-stamp-head"><span>APPLICATION</span><span>04 GATES</span></div>
        <div class="s9-li-stamp-rows">
          ${steps.map((step) => `<div class="s9-li-stamp-row"><span class="s9-li-stamp-no">${step.no}</span><span class="s9-li-stamp-name">${escText(step.short)}</span><span class="s9-li-stamp-dot"></span></div>`).join('')}
        </div>
        <div class="s9-li-stamp-foot">报名 → 考试 → 设台 → 领证</div>
      </div>
      <p class="s9-sr-only">申办四步：报名验证、参加考试、申请设台、核发执照与呼号。</p>
    </div>
  </div>`;

  const flow = `${F.panel('', '', `
    <ol class="s9-li-steps" aria-label="申办流程四步">
      ${steps.map((step) => `<li class="s9-li-step">
        <div class="s9-li-step-rail" aria-hidden="true">
          <span class="s9-li-step-node s9-mono">${step.no}</span>
          <span class="s9-li-step-line" aria-hidden="true"></span>
          <span class="s9-li-step-label s9-mono">STEP ${step.no}</span>
        </div>
        <h3>${escText(step.name)}</h3>
        <p>${escText(step.desc)}</p>
      </li>`).join('')}
    </ol>
    <div class="s9-li-panel-foot">${F.note('四步是流程说明，不记录办理进度；本页只记录下方清单的勾选。')}</div>
  `, { className: 's9-li-flow', attrs: `${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('申办流程 / APPLICATION FLOW', `${steps.length} 步 · 顺序固定`) })}`;

  const checklist = F.panel('', '', `
    <header class="s9-li-check-head">
      <div class="s9-li-check-title">
        <h2 class="s9-panel-title" id="li-check-title">设台申请核对清单</h2>
        <span class="s9-li-check-sub">${groups.length} 组 ${items.length} 项 · 勾选只存本机</span>
      </div>
      <div class="s9-li-check-progressbox">
        <span class="s9-li-check-progress s9-mono" role="status" aria-live="polite" data-li-progress>已核对 0 / ${items.length} 项</span>
        <span class="s9-li-meter" aria-hidden="true">${meter}</span>
        <span class="s9-li-check-pct s9-mono" data-li-pct>0%</span>
      </div>
      ${F.btn('清除勾选', {
        variant: 'outline',
        small: true,
        act: 'li-reset',
        disabled: true,
        extra: 'data-li-reset',
      })}
    </header>
    <div class="s9-li-group-index" aria-label="按组跳转">
      <span class="s9-li-group-index-label s9-mono">组索引 / JUMP</span>
      ${groups.map((group) => F.btn(
        `${escText(group.short)}<span class="s9-li-group-jump-count s9-mono" data-li-group-count="${group.id}">0 / ${S9.liItemsIn(group.id).length}</span>`,
        {
          act: 'li-jump',
          noArrow: true,
          className: 's9-li-group-jump',
          data: { target: `li-group-${group.id}` },
          extra: `aria-label="跳到${escText(group.label)}组"`,
        },
      )).join('')}
    </div>
    <p class="s9-li-source">${F.iconSvg('book', { className: 's9-ico-inline' })}<span>${escText(S9.LI_CHECK_NOTE)} <a href="#/pg_radio_law" data-act="go" data-board="pg_radio_law">法规原文库</a></span></p>
    <div class="s9-li-groups">
      ${groups.map((group) => {
        const groupItems = S9.liItemsIn(group.id);
        return `<section class="s9-li-group" id="li-group-${group.id}" data-li-group="${group.id}" aria-labelledby="li-group-h-${group.id}">
          <header class="s9-li-group-head">
            <h3 id="li-group-h-${group.id}">${escText(group.label)}</h3>
            <span class="s9-li-group-meter s9-mono" data-li-group-meter="${group.id}">0 / ${groupItems.length}</span>
          </header>
          <ul class="s9-li-items">
            ${groupItems.map(itemRow).join('')}
          </ul>
        </section>`;
      }).join('')}
    </div>
    <div class="s9-li-check-foot">${F.iconSvg('info', { className: 's9-ico-inline' })}<span>勾选只存本机（<span class="s9-mono">ui:license-checklist</span>），不同步；清单项改版后旧 id 自动丢弃。</span></div>
  `, { className: 's9-li-check', rawBody: true, tag: 'section', attrs: `id="li-checklist" aria-labelledby="li-check-title"` });

  const expiry = `${F.panel('', '', `
      ${F.note('填写发照日期，自动按 5 年有效期计算到期日，并加入倒计时提醒（届满前请提前办理更换）。')}
      ${F.field({
        id: 'li-issue',
        label: '发照日期',
        control: F.input({
          id: 'li-issue',
          type: 'date',
          ariaLabel: '发照日期',
          data: { liIssue: '1' },
        }),
      })}
      <div class="s9-li-expiry-readout">
        <span class="s9-li-label">到期日期</span>
        <span class="s9-li-expiry-value s9-mono" data-li-expiry>—</span>
      </div>
      ${F.btn('添加到期提醒', {
        variant: 'accent',
        block: true,
        act: 'li-add-reminder',
        disabled: true,
        extra: 'data-li-add',
      })}
      <p class="s9-li-expiry-done" data-li-added role="status" hidden>已加入倒计时，到期时浏览器会弹出通知。<a href="#/pg_countdown" data-act="go" data-board="pg_countdown">去倒计时查看 →</a></p>
      <p class="s9-li-demo-note">设计板只演示状态，不写 countdowns；产品写入「执照到期」条目。</p>
    `, { className: 's9-li-expiry', attrs: `id="li-expiry" ${S9.attrI(4)}`, bodyClassName: 's9-li-expiry-body', head: F.panelHead('到期闸门 / EXPIRY', '5 年 · 届满前 30 个工作日') })}`;

  const classes = `${F.panel('', '', `
    <div class="s9-li-classes-body">
      ${S9.LI_CLASSES.map((row) => `<div class="s9-li-class" data-class="${row.class}">
        <span class="s9-li-class-letter s9-mono" aria-hidden="true">${row.class}</span>
        <div class="s9-li-class-copy">
          <h3>${row.class} 类</h3>
          <p>${escText(row.desc)}</p>
        </div>
      </div>`).join('')}
    </div>
    <div class="s9-li-panel-foot">
      <a href="#/pg_license_classes" data-act="go" data-board="pg_license_classes">操作证权限</a>
      <span aria-hidden="true">·</span>
      <a href="#/pg_compliance" data-act="go" data-board="pg_compliance">频率功率合规</a>
    </div>
  `, { className: 's9-li-classes', attrs: `${S9.attrI(5)}`, rawBody: true, head: F.panelHead('操作能力类别与权限 / CLASSES', `${S9.LI_CLASSES.length} 类 · A / B / C`) })}`;

  const notes = `${F.panel('', '', `
    <div class="s9-li-notes-body">
      ${S9.LI_NOTES.map((note, i) => `<div class="s9-li-note">
        <span class="s9-li-note-no s9-mono">${pad(i + 1)}</span>
        <span class="s9-li-note-label s9-mono">${note.label}</span>
        <p>${escText(note.text)}</p>
      </div>`).join('')}
    </div>
  `, { className: 's9-li-notes', attrs: `${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead('关键须知 / NOTES', `${S9.LI_NOTES.length} 条 · 原文`) })}`;

  const after = `${F.panel('', '', `
    <div class="s9-li-after-body">
      <div class="s9-li-after-cell">
        <span class="s9-li-after-no s9-mono">01</span>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 <span class="s9-mono">/license → 法规</span> 从 A 类题库抽 3 题；即时判分 / 换一组。题库无候选时整块不出现。</p>
        <div class="s9-li-after-tags">${F.tag('法规 · A 类题库', { tone: 'blue' })}${F.tag('可为空')}</div>
      </div>
      <div class="s9-li-after-cell">
        <span class="s9-li-after-no s9-mono">02</span>
        <h3>相关主题</h3>
        <p class="s9-note">跳转后离开本页；三条去向来自 <span class="s9-mono">related::RELATED</span>。</p>
        <div class="s9-li-after-topics">
          ${S9.LI_RELATED.map((x) => `<a href="#/${x.board}" data-act="go" data-board="${x.board}">${escText(x.label)}</a>`).join('')}
        </div>
      </div>
    </div>
    <div class="s9-li-after-foot">${F.note('页尾块由 main_content.rs 追加，不属于本页数据契约；页面未挂 ProvenanceNote。')}</div>
  `, { className: 's9-li-after', attrs: `${S9.attrI(7)}`, rawBody: true, head: F.panelHead('页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  const wire = (kind) => `<div class="s9-li-wire" data-layout="${kind}" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;

  const layoutCard = (label, tone, title, text, kind) => `<div class="s9-li-layout" data-tone="${tone || 'plain'}">
    ${F.tag(label, tone ? { tone } : {})}
    <h3>${title}</h3>
    ${wire(kind)}
    <p class="s9-li-layout-note">${text}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-li-layouts">
      ${layoutCard('桌面', '', '≥ 1024px', '双栏：左 8fr 清单（6 组 23 项），右 4fr 进度 / 到期 / 类别；流程 4 列横排。', 'desktop')}
      ${layoutCard('平板', 'blue', '721–1023px', '单列重排：进度 → 清单 → 到期 → 类别；流程 2×2；组索引留在进度卡里。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵向、流程单列、清单整宽；23 格米尺与组索引仍可用，页面无横向滚动。', 'mobile')}
      ${layoutCard('页尾', 'gold', '题库驱动', '自测 3 题与相关主题由路由外壳追加；题库无候选时自测整块不出现。', 'after')}
    </div>
    <div class="s9-li-layouts-foot">${F.note('本页有输入与两类本地写入，因此画了空态（未勾选 / 未填日期）、选中态与成功态；没有加载 / 错误态。')}</div>
  `, { className: 's9-li-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  const contractRows = [
    [F.mono('申办流程'), `${steps.length} 步：报名验证 / 参加考试 / 申请设台 / 核发执照与呼号`, 'common.json（页面 title / desc 词条）', F.badge('静态数据', 'accent')],
    [F.mono('清单结构'), `${groups.length} 组 ${items.length} 项：id / group / audience / cites / tool`, 'ham_web_core::license_checklist::ITEMS', F.badge('单一来源', 'accent')],
    [F.mono('条文出处'), `${items.length} 项共 ${articleCount} 个条号；每条 cite 带原话，单测逐条核对原文`, 'license_checklist.rs + radio_law::article', F.badge('已校验', 'accent')],
    [F.mono('勾选状态'), 'ui:license-checklist：只存现有项 id；不迁移、不同步；重置为清空', 'crates/app storage::get_json / set_json', F.badge('本地写入')],
    [F.mono('进度'), `已核对 = 勾选 ∩ ${items.length} 项；23 格米尺与组计数为派生`, 'checked BTreeSet + ITEMS', F.badge('派生呈现')],
    [F.mono('到期提醒'), '发照日期 + 5 年 → 到期日；写入 countdowns（标题「执照到期」）', 'license.rs::expiry_from_issue + countdown::add_countdown', F.badge('本地写操作')],
    [F.mono('类别权限'), `${S9.LI_CLASSES.length} 类：A / B / C 频率与功率说明`, 'knowledge.json + license.rs::CLASSES', F.badge('静态数据', 'accent')],
    [F.mono('关键须知'), `${S9.LI_NOTES.length} 条：期限 / 实习 / 呼号 / 通联 / 条件`, 'common.json + license.rs::NOTES', F.badge('静态数据', 'accent')],
    [F.mono('页尾自测'), '/license → 法规，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('本地题库 · 可为空')],
    [F.mono('相关主题'), '法规与管理 / 操作证权限 / 考试速查', 'core::related::RELATED["/license"]', F.badge('静态数据', 'accent')],
    [F.mono('多语言'), '页面文案走 t()；知识库词条经 en / es 词典', 'data::use_knowledge_i18n()', F.badge('译文层')],
    [F.mono('空态策略'), '清单恒非空；勾选默认为空；发照日期为空 → — 且按钮禁用；题库无候选时自测不出现', '常量 + 本地存储', F.badge('不补 0')],
    [F.mono('写入边界'), '不写 URL / 不发请求；两处 localStorage：勾选与 countdowns', '页面无参数、无网络调用', F.badge('边界')],
  ];

  const contractPanel = `${F.panel('', '', `
    <div class="s9-li-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(['契约项', '内容', '来源 / 判定', '状态'], contractRows, { density: 'compact' })}
    </div>
    ${F.note(contract.note)}
    ${F.note('页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；设计板不写真实存储。')}
  `, { className: 's9-li-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  const family = `${F.panel('', '', `
    <div class="s9-li-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头 → 流程 / 主任务 → 参考栏 → 要点 → 页尾位置 → 版式 / 契约 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.choice · F.btn · F.field · F.input · F.table · F.tag · F.badge · F.note · F.iconSvg'],
          ['差异清单', '本页 = 4 步 + 6 组 23 项清单（条文 / 工具 / 人群）+ 3 类 + 5 须知 + 到期提醒；有输入与两处本地写入。'],
          ['相邻页面', '/license-classes 权限速查；/radio-law 原文；/compliance 频率功率；/countdown 倒计时；/regulations 法规管理。'],
          ['覆盖路由', '/license · 页面级板 · sig read · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-li-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-ADV', 'advanced 族 · 进阶专题') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-li-page">
    ${head}
    ${flow}
    ${checklist}
    <div class="s9-li-after-band">
      ${expiry}
      ${classes}
    </div>
    ${notes}
    ${after}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
