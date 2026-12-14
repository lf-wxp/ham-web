/* S9 CONSOLE · s9/src/pages/pg_meteor_scatter.js · 流星散射（/meteor-scatter）页面级板
   功能基线：crates/app/src/pages/meteor_scatter.rs
   + crates/core/src/meteor_scatter.rs::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS}
   + 产品页「下一批流星雨峰值」卡片：一句时刻表说明 + 站内链接 /events。
   路由外壳：本路由未登记 topic_quiz::TOPIC_TOPS / related::RELATED，页尾不追加自测与相关主题。
   版面：页头（身份 + 余迹剖面 + 15 s burst）→ 01 四概念 → 02 流星雨年历（12 月标尺 + 6 行）
        → 03 操作要点（4 条）→ 04 活动日历出口
        → 版式状态 / 数据契约 / 族级参考。

   四条概念、六场流星雨、四条要点与出口说明都是 crates/core / i18n 的逐字快照；
   年历落点、S1–S6 编码、95 km 剖面、E0 出口与读法键只服务扫读，原文整句仍在每条里。
   真实口径与差异见 docs/design/modern/s9-meteor-scatter-page-redesign.md。 */

/* crates/core/src/meteor_scatter.rs::MS_CONCEPTS（4 条：术语 / 说明逐字照录）。
   en / read / readLabel 是版式派生：en 只做英文扫读，read 只摘原文里的数字与词。 */
S9.MS_CONCEPTS = [
  {
    key: 'scatter',
    no: '01',
    en: 'METEOR SCATTER',
    term: '流星散射',
    text: '流星进入大气层留下的电离余迹可反射 VHF 电波，形成数秒到数十秒的短时传播窗口。',
    readLabel: '窗口',
    read: '数秒到数十秒',
  },
  {
    key: 'msk144',
    no: '02',
    en: 'MSK144',
    term: 'MSK144',
    text: '专为流星散射设计的弱信号模式，15 秒周期，可在极短余迹内完成一次交换。',
    readLabel: '周期',
    read: '15 秒',
  },
  {
    key: 'bands',
    no: '03',
    en: 'BANDS',
    term: '适用波段',
    text: '6m（50 MHz）与 2m（144 MHz）为主，偶见 4m；远距离需借助余迹反射。',
    readLabel: '波段',
    read: '50 / 144 MHz',
  },
  {
    key: 'burst',
    no: '04',
    en: 'BURST TRAIL',
    term: '突发余迹',
    text: '大流星产生的强余迹可持续十几秒，足够完成一次完整 QSO。',
    readLabel: '余迹',
    read: '十几秒',
  },
];

/* crates/core/src/meteor_scatter.rs::METEOR_SHOWERS（6 场，名称 / 峰值时段 / 说明逐字照录）。
   month / monthEn / code / read 是版式派生：month 从「峰值时段」取月份落点，
   read 只摘原文里的 ZHR 与短语；golden 只用于把「黄金窗口」标成金线。 */
S9.MS_SHOWERS = [
  {
    code: 'S1',
    month: 1,
    monthEn: 'JAN',
    name: '象限仪座流星雨',
    peak: '1 月初（约 1 月 3–4 日）',
    note: '年初最稳定的流星雨之一，ZHR 可达 120。',
    read: 'ZHR 120',
  },
  {
    code: 'S2',
    month: 4,
    monthEn: 'APR',
    name: '天琴座流星雨',
    peak: '4 月下旬（约 4 月 22 日）',
    note: '中等流量，适合北半球 6m 试通。',
    read: '北半球 6m',
  },
  {
    code: 'S3',
    month: 5,
    monthEn: 'MAY',
    name: '宝瓶座 η 流星雨',
    peak: '5 月上旬（约 5 月 5–6 日）',
    note: '哈雷彗星相关，南半球更佳。',
    read: '南半球更佳',
  },
  {
    code: 'S4',
    month: 8,
    monthEn: 'AUG',
    name: '英仙座流星雨',
    peak: '8 月中旬（约 8 月 12–13 日）',
    note: '北半球最壮观的流星雨，流星散射黄金窗口。',
    read: '黄金窗口',
    tone: 'gold',
  },
  {
    code: 'S5',
    month: 10,
    monthEn: 'OCT',
    name: '猎户座流星雨',
    peak: '10 月下旬（约 10 月 21 日）',
    note: '哈雷彗星相关，中等流量。',
    read: '哈雷彗星',
  },
  {
    code: 'S6',
    month: 12,
    monthEn: 'DEC',
    name: '双子座流星雨',
    peak: '12 月中旬（约 12 月 13–14 日）',
    note: '全年最强流星雨之一，ZHR 可达 150。',
    read: 'ZHR 150',
  },
];

/* crates/core/src/meteor_scatter.rs::MS_TIPS（4 条逐字照录）。
   tag 只摘每条正文里的词，不新增步骤或顺序含义。 */
S9.MS_TIPS = [
  {
    no: '01',
    tag: '时机',
    text: '最佳时段在流星雨峰值前后的清晨（当地 2–6 点），此时地球迎向流星群。',
  },
  {
    no: '02',
    tag: '频点',
    text: '用 6m（50.260 MHz 等约定频点）配合 MSK144 序列化交换呼号与信号报告。',
  },
  {
    no: '03',
    tag: '交换',
    text: '余迹短暂，交换要极简：呼号 + 网格 + 报告，一次 burst 完成。',
  },
  {
    no: '04',
    tag: '几何',
    text: '配合路径中点上方约 95km（90–105km）的电离余迹区判断双方共同可见窗口 —— 灰线是 HF 天波的概念，不适用于流星散射。',
  },
];

/* 出口：产品页「下一批流星雨峰值」卡片的标题 / 正文 / 链接逐字照录（i18n）。 */
S9.MS_EXIT = {
  title: '下一批流星雨峰值',
  text: '全部流星雨的峰值日期、辐射点与 ZHR 见活动日历里的「流星雨时刻表」，按距离下次峰值的天数排列；正在活动的场次会标出来。',
  link: '打开活动日历 →',
  route: '/events',
};

S9.MS_COUNT = {
  concepts: S9.MS_CONCEPTS.length,
  showers: S9.MS_SHOWERS.length,
  tips: S9.MS_TIPS.length,
  segments: S9.MS_CONCEPTS.length * 2 + S9.MS_SHOWERS.length * 3 + S9.MS_TIPS.length,
  months: 12,
  search: 1,
};

/* 余迹剖面：两端地面站 → 90–105 km 电离余迹区相交，流星划痕穿过共同可见区。
   只表达形态；不表示频率、距离、仰角、路径损耗或链路预算。
   所有图形用 S9 token，不写死色值，不用渐变 id。 */
S9.msTrace = () => `<svg class="s9-ms-trace-svg" viewBox="0 0 340 138" aria-hidden="true">
  <rect class="s9-ms-trace-band" x="0" y="30" width="340" height="48" rx="2"></rect>
  <path class="s9-ms-trace-guide" d="M0 30h340"></path>
  <path class="s9-ms-trace-guide" d="M0 78h340"></path>
  <path class="s9-ms-trace-mid" d="M0 54h340"></path>
  <path class="s9-ms-trace-ground" d="M0 118h340"></path>
  <path class="s9-ms-trace-beam" d="M34 114 166 54"></path>
  <path class="s9-ms-trace-beam" d="M306 114 174 54"></path>
  <path class="s9-ms-trace-mast" d="M34 118v-8 M306 118v-8"></path>
  <path class="s9-ms-trace-streak" d="M146 34l44 34"></path>
  <circle class="s9-ms-trace-dot" cx="170" cy="54" r="2.6"></circle>
  <circle class="s9-ms-trace-dot" cx="190" cy="68" r="1.8"></circle>
  <circle class="s9-ms-trace-dot" cx="180" cy="61" r="1.2"></circle>
  <circle class="s9-ms-trace-dot" cx="199" cy="52" r="1"></circle>
  <text class="s9-ms-trace-t" x="8" y="26">105 km</text>
  <text class="s9-ms-trace-t" x="8" y="92">90 km</text>
  <text class="s9-ms-trace-t s9-ms-trace-t--mid" x="244" y="50">95 km</text>
  <text class="s9-ms-trace-t" x="34" y="132" text-anchor="middle">A</text>
  <text class="s9-ms-trace-t" x="306" y="132" text-anchor="middle">B</text>
</svg>`;

S9.msBurst = () => `<div class="s9-ms-burst">
  <div class="s9-ms-burst-head">
    <span class="s9-mono">MSK144 · 15 s 周期</span>
    <span class="s9-ms-burst-key">一次 burst</span>
  </div>
  <div class="s9-ms-burst-track" aria-hidden="true">
    ${Array.from({ length: 15 }, (_, i) => `<i data-on="${i < 2 ? '1' : '0'}"></i>`).join('')}
  </div>
  <div class="s9-ms-burst-foot"><span class="s9-mono">0 s</span><span class="s9-mono">15 s</span></div>
</div>`;

S9.msConceptCard = (c) => `<article class="s9-ms-concept">
  <div class="s9-ms-c-top">
    <span class="s9-ms-c-no s9-mono">${escText(c.no)}</span>
    <span class="s9-ms-c-en s9-mono">${escText(c.en)}</span>
  </div>
  <h4>${escText(c.term)}</h4>
  <p>${escText(c.text)}</p>
  <div class="s9-ms-c-read">
    <span class="s9-ms-c-read-k s9-mono">${escText(c.readLabel)}</span>
    <b>${escText(c.read)}</b>
  </div>
</article>`;

/* 年历：12 个月格 + 6 个峰值落点。落点按峰值时段的月份取中点，
   交替两档高度避免 4 / 5 月两个相邻标号重叠；不表示具体日期与 ZHR 高低。 */
S9.msYearBand = () => `<div class="s9-ms-year-band" aria-hidden="true">
  <div class="s9-ms-year-marks">
    ${S9.MS_SHOWERS.map((s, i) => `<span class="s9-ms-year-mark" data-row="${i % 2}"${s.tone ? ` data-tone="${s.tone}"` : ''} style="--m:${s.month}">
      <b class="s9-mono">${escText(s.code)}</b>
      <i></i>
    </span>`).join('')}
  </div>
  <div class="s9-ms-year-axis">${Array.from({ length: S9.MS_COUNT.months }, () => '<span></span>').join('')}</div>
  <div class="s9-ms-year-months">${Array.from({ length: S9.MS_COUNT.months }, (_, i) => `<span class="s9-mono">${i + 1}</span>`).join('')}</div>
</div>`;

S9.msShowerRow = (s) => `<li class="s9-ms-shower"${s.tone ? ` data-tone="${s.tone}"` : ''}>
  <div class="s9-ms-sh-rail">
    <span class="s9-ms-sh-code s9-mono">${escText(s.code)}</span>
    <span class="s9-ms-sh-month s9-mono">${String(s.month).padStart(2, '0')}<i>${escText(s.monthEn)}</i></span>
  </div>
  <div class="s9-ms-sh-main">
    <div class="s9-ms-sh-top">
      <h4>${escText(s.name)}</h4>
      <span class="s9-ms-sh-key s9-mono">${escText(s.read)}</span>
    </div>
    <p class="s9-ms-sh-peak s9-mono">${escText(s.peak)}</p>
    <p class="s9-ms-sh-note">${escText(s.note)}</p>
  </div>
</li>`;

S9.msTipRow = (t) => `<li class="s9-ms-op">
  <span class="s9-ms-op-no s9-mono">${escText(t.no)}</span>
  <span class="s9-ms-op-tag">${escText(t.tag)}</span>
  <p>${escText(t.text)}</p>
</li>`;

S9.B.pg_meteor_scatter = () => {
  const P = S9.MS_COUNT;
  const contract = S9.routeDataContract('/meteor-scatter', 'propagation');

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-ms-head" ${S9.attrI(1)}>
    <div class="s9-ms-head-main">
      <span class="s9-ms-kicker s9-mono">PROPAGATION / METEOR SCATTER</span>
      <div class="s9-ms-title-row">
        <h2 class="s9-h s9-ms-title">流星散射</h2>
        <span class="s9-ms-title-en s9-mono">METEOR SCATTER</span>
        <span class="s9-ms-count s9-mono">${P.concepts} 概念 · ${P.showers} 场流星雨 · ${P.tips} 条要点</span>
      </div>
      <p class="s9-ms-sub">6m / 2m 弱信号 DX 的主力手段</p>
      <p class="s9-ms-scope">只做静态速查：为什么流星余迹能反射 VHF、用哪个模式与波段、六场主要流星雨何时峰值、操作上注意什么。完整的流星雨时刻表在活动日历；传播预测 / 特殊传播 / EME 分别属于 /muf、/special-prop、/eme。</p>
    </div>
    <div class="s9-ms-head-side">
      <div class="s9-ms-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}</div>
      <div class="s9-ms-inst">
        <div class="s9-ms-inst-head"><span>余迹剖面 / TRAIL</span><span class="s9-mono">90–105 km</span></div>
        <div class="s9-ms-inst-full" aria-hidden="true">
          ${S9.msTrace()}
          ${S9.msBurst()}
        </div>
        <div class="s9-ms-inst-lite" aria-hidden="true">
          <span><b class="s9-mono">90–105</b><i>km 余迹</i></span>
          <span><b class="s9-mono">15</b><i>秒周期</i></span>
          <span><b class="s9-mono">burst</b><i>一次交换</i></span>
        </div>
        <p class="s9-ms-inst-note">剖面只表两端波束在 90–105 km 余迹区相交；burst 只表一次交换落在 15 秒周期里 —— 都不是链路预算。</p>
      </div>
    </div>
  </div>`;

  /* ---------- 01 核心概念 ---------- */
  const concepts = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ms-c-h">核心概念：4 条</h3>
    <div class="s9-ms-concept-grid">${S9.MS_CONCEPTS.map(S9.msConceptCard).join('')}</div>
    <div class="s9-ms-concepts-foot">${F.note('四条按 core 源顺序：机制 → 模式 → 波段 → 余迹；右侧读法键只摘原文里的数字与词（数秒到数十秒 / 15 秒 / 50 与 144 MHz / 十几秒）。')}</div>
  `, { className: 's9-ms-concepts', attrs: `aria-labelledby="ms-c-h" ${S9.attrI(2)}`, rawBody: true, tag: 'section', head: F.panelHead('01 核心概念 / CONCEPTS', `${P.concepts} 条 · 术语 + 说明 · 原文照录`) })}`;

  /* ---------- 02 流星雨年历 ---------- */
  const year = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ms-y-h">六场主要流星雨：全年按峰值月份</h3>
    ${S9.msYearBand()}
    <p class="s9-ms-year-caption">六场按峰值月份落点，S1–S6 与下方条目对应；标尺只表示月份，不表示具体日期与 ZHR 高低。</p>
    <div class="s9-ms-sh-head s9-mono" aria-hidden="true"><span>S</span><span>流星雨 / 峰值时段 / 说明</span></div>
    <ol class="s9-ms-showers">${S9.MS_SHOWERS.map(S9.msShowerRow).join('')}</ol>
    <div class="s9-ms-year-foot">${F.note('源顺序即月份顺序（1 → 12 月）；「峰值时段」与「说明」逐字照录 core，S1–S6 与读法键只摘原文里的编码、ZHR 与短语。')}</div>
  `, { className: 's9-ms-year', attrs: `aria-labelledby="ms-y-h" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('02 流星雨年历 / SHOWER YEAR', `主要流星雨 · ${P.showers} 场 · 按峰值月份`) })}`;

  /* ---------- 03 操作要点 ---------- */
  const ops = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ms-o-h">操作要点：4 条</h3>
    <ol class="s9-ms-ops-list">${S9.MS_TIPS.map(S9.msTipRow).join('')}</ol>
    <div class="s9-ms-ops-foot">${F.note('四条按 core 源顺序；标签「时机 / 频点 / 交换 / 几何」只摘每条正文里的词，不新增步骤。末条已写明 95km 余迹区不适用灰线概念。')}</div>
  `, { className: 's9-ms-ops', attrs: `aria-labelledby="ms-o-h" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('03 操作要点 / OPERATING', `${P.tips} 条 · 原文照录`) })}`;

  /* ---------- 04 活动日历出口 ---------- */
  const exit = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="ms-x-h">${escText(S9.MS_EXIT.title)}：跳转活动日历</h3>
    <div class="s9-ms-exit-body">
      <div class="s9-ms-exit-ico" aria-hidden="true">${F.icon('calendar')}</div>
      <div class="s9-ms-exit-main">
        <p class="s9-ms-exit-text">${escText(S9.MS_EXIT.text)}</p>
        <p class="s9-ms-exit-note">本页只列 ${P.showers} 场主要流星雨；完整时刻表在活动日历，按距下次峰值的天数排序。</p>
        <a class="s9-ms-exit-link" href="#/pg_events" data-act="go" data-board="pg_events">打开活动日历 <span aria-hidden="true">→</span></a>
      </div>
      <div class="s9-ms-exit-route s9-mono"><b>${escText(S9.MS_EXIT.route)}</b><span>活动日历</span></div>
    </div>
    <div class="s9-ms-exit-foot">${F.note('出口是产品页现有的唯一操作（一个指向 /events 的站内链接）；本板把它呈现为 44px 高的跳转，不新增第二个入口。')}</div>
  `, { className: 's9-ms-exit', attrs: `aria-labelledby="ms-x-h" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead(`04 ${S9.MS_EXIT.title} / NEXT PEAKS`, '活动日历 · 站内跳转') })}`;

  /* ---------- 版式状态 ---------- */
  const wire = (kind) => `<div class="s9-ms-wire" data-layout="${kind}" aria-hidden="true">
    <span></span><span></span><span></span><span></span>
  </div>`;

  const layoutCard = (label, tone, title, note, kind = '') => `<div class="s9-ms-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    ${kind ? wire(kind) : ''}
    <p class="s9-ms-layout-note">${note}</p>
  </div>`;

  const layouts = `${F.panel('', '', `
    <div class="s9-ms-layouts">
      ${layoutCard('桌面', '', '≥ 1025px', '页头左文右剖面；01 两列四卡；02 年历标尺 + 六行；03 四行；04 单条出口。', 'desktop')}
      ${layoutCard('平板', 'blue', '901–1024px', '页头纵排，剖面整宽；01 两列；年历标尺保留 12 格；02 / 03 行式不变；04 出口纵排。', 'tablet')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '剖面收成 46px 三段小尺；01 单列；年历标尺压到 12 个数字；02 / 03 / 04 全部单列。', 'mobile')}
      ${layoutCard('页尾', 'blue', '无外壳块', '本路由未登记 TOPIC_TOPS / RELATED；页尾只有 04 活动日历出口，不画自测与相关主题。', 'after')}
    </div>
    <div class="s9-ms-layouts-foot">${F.note('本页无输入、判分、筛选、详情、排序或本地存储，因此没有加载 / 错误 / 空态可画；「状态」只有版式重排与年历标尺的显隐。')}</div>
  `, { className: 's9-ms-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾出口') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-ms-table-wrap" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('核心概念'), `${P.concepts} 条：术语 / 说明`, 'ham_web_core::meteor_scatter::MS_CONCEPTS', F.badge('静态数据', 'accent')],
          [F.mono('主要流星雨'), `${P.showers} 场：名称 / 峰值时段 / 说明`, 'ham_web_core::meteor_scatter::METEOR_SHOWERS', F.badge('静态数据', 'accent')],
          [F.mono('操作要点'), `${P.tips} 条：正文`, 'ham_web_core::meteor_scatter::MS_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('年历标尺'), `${P.months} 个月 + ${P.showers} 个峰值落点`, '设计板派生 · 从峰值时段取月份', F.badge('派生')],
          [F.mono('余迹剖面'), '90–105 km 余迹区 + 15 s 周期 + 一次 burst', '设计板绘制 · 非链路预算', F.badge('示意样本')],
          [F.mono('读法键'), '数秒到数十秒 / 15 秒 / 50 与 144 MHz / 十几秒；ZHR 120 / 黄金窗口 / ZHR 150', '设计板派生 · 原文词与数字', F.badge('派生')],
          [F.mono('活动日历出口'), '一句时刻表说明 + 一个 /events 站内链接', 'meteor_scatter.rs 卡片 · i18n', F.badge('站内链接', 'accent')],
          [F.mono('站内搜索'), `${P.search} 条：注册表页面入口（标题 + 页面入口）`, 'core::search 的 registry::MODULES 循环', F.badge('外壳能力')],
          [F.mono('多语言'), `${P.segments} 段原文经 kt_tracked 挂知识库词典（en / es）`, 'data/knowledge-i18n/{en,es}/meteor_scatter.json', F.badge('译文层')],
          [F.mono('页尾自测 / 相关主题'), '无：TOPIC_TOPS / RELATED 均未登记 /meteor-scatter', 'crates/core 映射表', F.badge('不出现')],
          [F.mono('空态策略'), '常量恒非空（单测断言 ≥3 概念 / ≥5 流星雨 / 要点非空）；不画空态', 'crates/core 常量 + 单元测试', F.badge('不适用')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面无参数、无存储调用', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`年历落点、S1–S6 编码、剖面与读法键都是版式层：core 只有 4 条概念、6 场流星雨与 4 条要点（${P.segments} 段原文）；派生层不改写任何读数。`)}
    ${F.note('页尾自测 / 相关主题未登记，因此本页不追加外壳块；活动日历出口属于本页原有内容，不是外壳能力。')}
  `, { className: 's9-ms-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-ms-table-wrap" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 剖面）→ 01 概念 → 02 年历 → 03 要点 → 04 出口 → 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note · F.icon'],
          ['差异清单', `本页 = ${P.concepts} 概念 + ${P.showers} 场流星雨 + ${P.tips} 条要点 + 1 个站内出口；无搜索 / 筛选 / 详情 / 输入 / 判分 / 存储。`],
          ['相邻页面', '/propagation 传播与电离层；/special-prop 特殊传播；/aurora 极光通信；/eme EME 月面反射；/events 活动日历（流星雨时刻表）。'],
          ['覆盖路由', '/meteor-scatter · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-ms-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-ms-page">
    ${head}
    ${concepts}
    ${year}
    ${ops}
    ${exit}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
