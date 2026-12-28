/* S9 CONSOLE · s9/src/constants.js · 逻辑模块见 docs/design/modern/s9-console-design-structure.md */
/* 顶栏「更多」= 全站路由目录。
   S9.ROUTES 是 crates/core/src/registry.rs::MODULES 的只读快照：每条真实路由逐条在册，不折成 +N。
   路径集合由 spec §9 的一键脚本与注册表比对，注册表改了要同步重生成，设计板不另维护能力清单。 */
S9.ROUTES = [
  ['/map', '通联路线', 'examRpg'],
  ['/battle', '抗干扰', 'direct'],
  ['/bestiary', '干扰图鉴', 'examRpg'],
  ['/practice', '练习', 'examPractice'],
  ['/exam', '模拟考试', 'examMock'],
  ['/daily-challenge', '每日挑战', 'examPractice'],
  ['/browse', '分类浏览', 'examPractice'],
  ['/flashcards', '闪卡刷题', 'examPractice'],
  ['/listen', '听题模式', 'examPractice'],
  ['/cards', '知识卡片', 'examReview'],
  ['/mistakes', '错题集', 'examReview'],
  ['/mistake-topics', '易错知识点', 'examReview'],
  ['/bookmarks', '收藏集', 'examReview'],
  ['/weekly', '学习周报', 'examData'],
  ['/progress', '学习进度', 'examData'],
  ['/study-calendar', '备考日历', 'examData'],
  ['/exam-schedule', '考试日程', 'examData'],
  ['/exam-review', '考后复盘', 'examMock'],
  ['/reference', '考试速查', 'reference'],
  ['/cheat-sheet', '考点速查手册', 'reference'],
  ['/confusables', '易混淆辨析', 'reference'],
  ['/formulas', '公式速查', 'reference'],
  ['/prefixes', '呼号前缀', 'reference'],
  ['/glossary', '术语表', 'reference'],
  ['/q-code', '简语', 'reference'],
  ['/phonetic', '字母解释法', 'reference'],
  ['/rst', 'RST 信号报告', 'reference'],
  ['/morse', '莫尔斯电码', 'reference'],
  ['/cw-operating', 'CW 操作（等幅波）', 'reference'],
  ['/exam-comparison', '多国题库对照', 'reference'],
  ['/license-classes', '操作证权限', 'reference'],
  ['/analog-modes', '模拟模式', 'modes'],
  ['/atv', '业余电视', 'modes'],
  ['/modern-digital-modes', '现代数字模式', 'modes'],
  ['/modes', '数字模式', 'modes'],
  ['/modulation', '调制理论', 'modes'],
  ['/digital-comms', '数字通信原理', 'modes'],
  ['/lora', 'LoRa / Meshtastic / AREDN', 'modes'],
  ['/radiogram', 'NTS Radiogram / ICS-213', 'operating'],
  ['/dsp', '数字信号处理基础', 'modes'],
  ['/dv-network', '数字语音组网', 'modes'],
  ['/kiss-tnc', 'KISS TNC', 'toolCalc'],
  ['/vna-reader', 'VNA 读数', 'toolCalc'],
  ['/navtex-decode', 'NAVTEX 解码器', 'toolCalc'],
  ['/lrpt-decode', 'LRPT 解码器', 'toolCalc'],
  ['/dominoex-decode', 'DominoEX 解码器', 'toolCalc'],
  ['/mfsk-decode', 'MFSK 解码器', 'toolCalc'],
  ['/thor-decode', 'THOR 解码器', 'toolCalc'],
  ['/olivia-decode', 'Olivia 解码器', 'toolCalc'],
  ['/rtty-decode', 'RTTY 解码器', 'toolCalc'],
  ['/hell-decode', 'Feld Hell 解码器', 'toolCalc'],
  ['/wefax-decode', 'WEFAX 解码器', 'toolCalc'],
  ['/ft8-decode', 'FT8 / FT4 解码器', 'toolCalc'],
  ['/rtty', 'RTTY 无线电传 / PSK31', 'modes'],
  ['/ft8', 'FT8 / FT4（数字模式）', 'modes'],
  ['/sdr', 'SDR 软件定义无线电', 'modes'],
  ['/gnuradio', 'GNU Radio', 'modes'],
  ['/aprs', 'APRS 自动位置报告', 'modes'],
  ['/frequencies', '常用频率', 'propagation'],
  ['/coordination', '频率协调', 'propagation'],
  ['/zone-map', 'CQ / ITU 分区地图', 'propagation'],
  ['/propagation', '传播与电离层', 'propagation'],
  ['/beacons', '国际信标网络', 'propagation'],
  ['/special-prop', '特殊传播', 'propagation'],
  ['/meteor-scatter', '流星散射', 'propagation'],
  ['/aurora', '极光通信', 'propagation'],
  ['/eme', 'EME 月面反射（地月地）', 'propagation'],
  ['/muf', '传播预测', 'propagation'],
  ['/wspr', 'WSPR 弱信号传播', 'propagation'],
  ['/sstv', 'SSTV 慢扫描电视', 'modes'],
  ['/weather-sat', '气象卫星接收', 'modes'],
  ['/packet', 'Packet 分组无线电', 'modes'],
  ['/antennas', '天线型式', 'antennas'],
  ['/antenna-array', '天线阵列 / 相控阵', 'antennas'],
  ['/polarization', '天线极化', 'antennas'],
  ['/feedline', '天线匹配与馈线', 'antennas'],
  ['/connectors', '线材与连接器', 'equipment'],
  ['/balun', '巴伦与不平衡变压器', 'antennas'],
  ['/antenna-diy', '天线 DIY', 'antennas'],
  ['/practical-antennas', '实用天线专题', 'antennas'],
  ['/antenna-topics', '天线补充专题', 'antennas'],
  ['/antenna-installation', '天线架设', 'antennas'],
  ['/antenna-farm', '天线农场', 'antennas'],
  ['/antenna-tuning', '天线调试', 'antennas'],
  ['/antenna-analyzer', '天线分析仪', 'equipment'],
  ['/vna', 'VNA 矢量网络分析仪', 'equipment'],
  ['/antenna-theory', '天线理论', 'antennas'],
  ['/antenna-modeling', '天线建模', 'antennas'],
  ['/nvis', 'NVIS 近垂直入射天波', 'antennas'],
  ['/electronics', '电子电路基础', 'equipment'],
  ['/filters', '滤波器与双工器', 'equipment'],
  ['/measurement-lab', '测量实验室', 'equipment'],
  ['/meters', '测量仪表', 'equipment'],
  ['/power', '电源与电池', 'equipment'],
  ['/power-supply', '电源供应', 'equipment'],
  ['/transceiver', '收发信机', 'equipment'],
  ['/receiver', '接收机指标', 'equipment'],
  ['/rig-reviews', '设备评测文章', 'equipment'],
  ['/gear', '设备评测与选购', 'equipment'],
  ['/amplifier', '功率放大器', 'equipment'],
  ['/bands', '波段表', 'propagation'],
  ['/bandplan', '波段规划', 'propagation'],
  ['/microwave', '微波通信', 'equipment'],
  ['/mobile', '车载 / 移动电台', 'equipment'],
  ['/operating', '通联实务', 'operating'],
  ['/sat-operation', '卫星通联操作', 'operating'],
  ['/china-ham', '国内业余卫星与 409 MHz 对讲机', 'operating'],
  ['/contest', '通联竞赛', 'operating'],
  ['/cabrillo', '竞赛日志 Cabrillo', 'operating'],
  ['/awards', 'DX 奖状', 'operating'],
  ['/iota', 'IOTA 海岛通联（空中岛屿）', 'operating'],
  ['/dx', 'DX 远距离通信技巧', 'operating'],
  ['/dxpedition', 'DX 远征', 'operating'],
  ['/most-wanted', 'DXCC 世纪俱乐部', 'operating'],
  ['/qrp', 'QRP 低功率', 'operating'],
  ['/eqsl', '电子 QSL', 'operating'],
  ['/qsl-card', 'QSL 卡片设计速查', 'operating'],
  ['/ardf', '无线电测向', 'operating'],
  ['/emcomm', '应急通信', 'operating'],
  ['/winlink', 'Winlink 无线邮件', 'operating'],
  ['/events', '活动日历', 'operating'],
  ['/portable', 'SOTA 山顶 / POTA 公园', 'operating'],
  ['/grid', '网格定位', 'operating'],
  ['/callsign', '呼号知识', 'operating'],
  ['/repeater', '中继台与网关', 'operating'],
  ['/repeater-build', '中继台建设', 'operating'],
  ['/logging-software', '日志与竞赛软件', 'operating'],
  ['/ui-spec', 'UI 设计规范', 'advanced'],
  ['/organizations', '国际组织与分区', 'advanced'],
  ['/safety', '射频安全', 'advanced'],
  ['/grounding', '接地与防雷', 'advanced'],
  ['/rfi', '射频干扰排查', 'advanced'],
  ['/noise', '接收环境与噪声', 'advanced'],
  ['/beginner', '新手入门', 'advanced'],
  ['/learning-path', '学习路径', 'advanced'],
  ['/learning-resources', '学习资源', 'advanced'],
  ['/swl', 'SWL 短波监听', 'advanced'],
  ['/license.html', '许可与对应源码', 'direct'],
  ['/license', '执照申办', 'advanced'],
  ['/spectrum-admin', '频谱管理', 'advanced'],
  ['/radio-law', '法规原文库', 'reference'],
  ['/regulations', '法规与管理', 'advanced'],
  ['/history', '业余无线电历史', 'advanced'],
  ['/remote', '远程电台', 'advanced'],
  ['/open-source', '开源项目与 DIY', 'advanced'],
  ['/community', '火腿社区', 'advanced'],
  ['/diy-projects', 'DIY 实战项目', 'advanced'],
  ['/developers', '开放 API', 'advanced'],
  ['/tools', '小工具', 'toolCalc'],
  ['/nec', '天线矩量法求解', 'toolCalc'],
  ['/waveform-lab', '波形实验室', 'toolCalc'],
  ['/smith', '史密斯圆图与匹配', 'toolCalc'],
  ['/compliance', '频率功率合规', 'toolCalc'],
  ['/apt-decoder', 'APT 云图解码', 'toolCalc'],
  ['/sstv-decode', 'SSTV 解码器', 'toolCalc'],
  ['/wspr-decode', 'WSPR 解码器', 'toolCalc'],
  ['/signal-id', '信号听辨', 'toolCalc'],
  ['/sdr-waterfall', 'SDR 瀑布图', 'toolCalc'],
  ['/psk-decode', 'PSK31 解码', 'toolCalc'],
  ['/photo-processor', '照片处理', 'toolTrain'],
  ['/log', '通联日志', 'toolLog'],
  ['/qsl-labels', 'QSL 标签打印', 'toolLog'],
  ['/qsl-designer', 'QSL 卡片设计', 'toolLog'],
  ['/contest-log', '竞赛录入', 'toolLog'],
  ['/contest-calendar', '竞赛日历', 'toolLog'],
  ['/stats', '通联统计', 'toolLog'],
  ['/dashboard', '实时仪表盘', 'toolLive'],
  ['/dx-spots', 'DX 实时热点', 'toolLive'],
  ['/psk-reporter', 'PSK Reporter', 'toolLive'],
  ['/rbn', 'RBN 信标网络', 'toolLive'],
  ['/solar', '太阳活动', 'toolLive'],
  ['/grid-map', '网格地图', 'toolMap'],
  ['/grayline', '灰线地图', 'toolMap'],
  ['/dxcc-map', 'DXCC 世界地图', 'toolMap'],
  ['/portable-map', 'SOTA / POTA 地图', 'toolMap'],
  ['/satellites', '业余卫星', 'toolMap'],
  ['/sdr-map', '在线 SDR 接收站', 'toolMap'],
  ['/callsign-copy', '呼号抄收', 'toolTrain'],
  ['/voice-qso', '话音通联', 'toolTrain'],
  ['/countdown', '倒计时', 'toolTrain'],
  ['/notifications', '通知中心', 'toolTrain'],
  ['/print', '打印版', 'toolTrain'],
  ['/', '首页', 'direct'],
  ['/achievements', '成就墙', 'direct'],
  ['/backup', '数据备份', 'direct'],
  ['/report', '学习报告', 'examData'],
];
/* 分组展示口径（顺序即目录顺序）：key 对应 S9.ROUTES 第三列，section 是组名前缀。
   第 4 列是历史代表板，只用于目录展示的兼容读取，不参与 routeBoard() 落板。 */
const MORE_GROUPS = [
  ['examPractice', '练题', '备考闭环', 'practice'],
  ['examMock', '模拟考', '备考闭环', 'exam'],
  ['examReview', '复习', '备考闭环', 'review'],
  ['examData', '学习数据', '备考闭环', 'progress'],
  ['examRpg', '闯关', '备考闭环', 'quest'],
  ['reference', '备考速查', '知识与速查', 'indexref'],
  ['modes', '模式 · 数字', '知识与速查', 'knowledge'],
  ['advanced', '进阶 · 关于', '知识与速查', 'reference'],
  ['propagation', '传播 · 频段', '传播与设备', 'dashboard'],
  ['antennas', '天线系统', '传播与设备', 'knowledge'],
  ['equipment', '设备 · 测量', '传播与设备', 'toolworkbench'],
  ['operating', '通联 · 活动', '传播与设备', 'log'],
  ['toolCalc', '计算 · 解码', '工具与实时', 'tools'],
  ['toolLog', '日志 · 竞赛', '工具与实时', 'aux'],
  ['toolLive', '实时数据', '工具与实时', 'dashboard'],
  ['toolMap', '地图 · 卫星', '工具与实时', 'map'],
  ['toolTrain', '训练 · 辅助', '工具与实时', 'tools'],
  ['direct', '站点直链', '站点直链', 'home'],
];
const MORE_GROUP_MAP = Object.fromEntries(MORE_GROUPS.map(([key, label, section, board]) => [key, { label, section, board }]));
/* 28 张主路径板沿用既有板 ID；其余路由由 routePageSlug(path) 生成 pg_* ID。
   当前每条路由都已登记在 PROMOTED_PAGE_BOARDS 里（S9.SKELETON_COUNT 为 0）；
   只有新增且尚未落页面级板的路由，才会按骨架模板渲染并带「· 骨架」后缀。 */
const ROUTE_BOARD_OVERRIDES = new Map([
  ['/', 'home'], ['/practice', 'practice'], ['/exam', 'exam'], ['/mistakes', 'mistakes'],
  ['/cards', 'review'], ['/progress', 'progress'], ['/map', 'quest'], ['/reference', 'reference'],
  ['/browse', 'browse'], ['/tools', 'tools'], ['/waveform-lab', 'toolworkbench'],
  ['/sdr-waterfall', 'lab'], ['/formulas', 'indexref'], ['/modes', 'knowledge'],
  ['/dashboard', 'dashboard'], ['/grayline', 'map'], ['/log', 'log'], ['/contest-log', 'aux'],
  ['/nec', 'nec'], ['/smith', 'smith'], ['/voice-qso', 'voiceqso'], ['/morse', 'morse'],
  ['/satellites', 'satpass'], ['/dxcc-map', 'choro'], ['/eme', 'eme'],
  ['/achievements', 'achievements'], ['/license.html', 'pg_license_html'], ['/ui-spec', 'uispec'],
]);
/* 已提升的页面级板：保留 pg_* ID 与文件，但不再按骨架模板渲染。 */
const PROMOTED_PAGE_BOARDS = new Set([
  'pg_battle', 'pg_bestiary', 'pg_radio_law', 'pg_q_code', 'pg_rst', 'pg_phonetic',
  'pg_bandplan', 'pg_gear', 'pg_antennas', 'pg_qsl_card', 'pg_qsl_designer', 'pg_qsl_labels', 'pg_countdown', 'pg_notifications', 'pg_backup', 'pg_license', 'pg_license_html',
  'pg_compliance',
  'pg_bookmarks', 'pg_daily_challenge', 'pg_exam_review', 'pg_mistake_topics', 'pg_weekly', 'pg_report',
  'pg_stats',
  'pg_study_calendar', 'pg_exam_schedule', 'pg_listen', 'pg_flashcards', 'pg_cheat_sheet',
  'pg_confusables', 'pg_prefixes', 'pg_glossary', 'pg_cw_operating', 'pg_exam_comparison',
  'pg_license_classes', 'pg_analog_modes', 'pg_modern_digital_modes', 'pg_atv', 'pg_modulation',
  'pg_digital_comms', 'pg_lora', 'pg_dsp', 'pg_dv_network', 'pg_rtty', 'pg_ft8', 'pg_sdr', 'pg_sdr_map',
  'pg_gnuradio', 'pg_aprs', 'pg_sstv', 'pg_weather_sat', 'pg_packet', 'pg_frequencies', 'pg_coordination',
  'pg_zone_map', 'pg_propagation', 'pg_beacons', 'pg_special_prop', 'pg_meteor_scatter', 'pg_aurora', 'pg_solar',
  'pg_muf', 'pg_wspr', 'pg_psk_reporter', 'pg_bands', 'pg_antenna_array', 'pg_polarization', 'pg_feedline',
  'pg_balun', 'pg_antenna_diy', 'pg_practical_antennas', 'pg_antenna_topics',
  'pg_antenna_installation', 'pg_antenna_tuning', 'pg_antenna_farm', 'pg_antenna_theory',
  'pg_antenna_modeling', 'pg_nvis', 'pg_connectors', 'pg_antenna_analyzer', 'pg_vna', 'pg_vna_reader', 'pg_filters',
  'pg_kiss_tnc',
  'pg_electronics', 'pg_measurement_lab', 'pg_meters', 'pg_transceiver', 'pg_receiver', 'pg_power', 'pg_power_supply',
  'pg_amplifier', 'pg_mobile', 'pg_rig_reviews', 'pg_microwave', 'pg_radiogram', 'pg_operating', 'pg_qrp', 'pg_emcomm',
  'pg_ardf', 'pg_sat_operation', 'pg_china_ham', 'pg_contest', 'pg_contest_calendar', 'pg_cabrillo', 'pg_awards', 'pg_dx', 'pg_iota',
  'pg_dxpedition', 'pg_most_wanted', 'pg_dx_spots', 'pg_eqsl', 'pg_winlink', 'pg_repeater_build', 'pg_events', 'pg_portable',
  'pg_logging_software',
  'pg_callsign', 'pg_grid', 'pg_grid_map', 'pg_repeater', 'pg_safety',
  'pg_organizations', 'pg_grounding', 'pg_rfi', 'pg_noise', 'pg_beginner', 'pg_learning_path',
  'pg_history', 'pg_learning_resources', 'pg_swl', 'pg_spectrum_admin', 'pg_regulations',
  'pg_open_source', 'pg_remote', 'pg_community', 'pg_developers', 'pg_diy_projects',
  'pg_navtex_decode', 'pg_dominoex_decode', 'pg_mfsk_decode', 'pg_lrpt_decode', 'pg_olivia_decode',
  'pg_thor_decode', 'pg_wefax_decode', 'pg_sstv_decode', 'pg_rtty_decode', 'pg_psk_decode', 'pg_hell_decode', 'pg_ft8_decode',
  'pg_apt_decoder', 'pg_wspr_decode', 'pg_signal_id',
  'pg_rbn',
  // 最后 4 张补登记：文件早已是页面级板（照片处理 / SOTA·POTA 地图 / 呼号抄收 / 打印版），
  // 漏登记会让侧栏与板头标题退回「· 骨架」。登记齐后 S9.SKELETON_COUNT 为 0。
  'pg_photo_processor', 'pg_portable_map', 'pg_callsign_copy', 'pg_print',
]);
/* 产品 PageSignature 与注册表族不一致的少量页面：板头签名按
   crates/core/src/interaction.rs 的真实签名显示，族名只作版式参考。 */
const PG_SIG_OVERRIDES = { '/print': 'read', '/callsign-copy': 'index', '/backup': 'board', '/kiss-tnc': 'read', '/grid': 'map', '/callsign': 'index', '/radiogram': 'tools', '/china-ham': 'read', '/operating': 'read', '/qrp': 'read', '/repeater': 'read', '/repeater-build': 'read', '/ardf': 'tools', '/emcomm': 'read', '/winlink': 'read', '/sat-operation': 'read', '/dx': 'read', '/iota': 'read', '/qsl-designer': 'tools', '/qsl-card': 'tools', '/frequencies': 'index', '/bands': 'index', '/bandplan': 'index', '/coordination': 'tools', '/spectrum-admin': 'tools', '/zone-map': 'map', '/propagation': 'read', '/beacons': 'read', '/special-prop': 'read', '/meteor-scatter': 'read', '/aurora': 'read', '/muf': 'read', '/wspr': 'read', '/antenna-array': 'tools', '/antenna-farm': 'tools', '/antenna-tuning': 'tools', '/antenna-modeling': 'tools', '/connectors': 'read', '/meters': 'index', '/transceiver': 'read', '/receiver': 'read', '/rig-reviews': 'read', '/gear': 'read', '/mobile': 'read', '/microwave': 'read', '/most-wanted': 'browse', '/dx-spots': 'board', '/portable': 'read', '/organizations': 'index', '/dominoex-decode': 'lab', '/rtty-decode': 'lab', '/psk-decode': 'lab', '/mfsk-decode': 'lab', '/lrpt-decode': 'lab', '/navtex-decode': 'lab', '/olivia-decode': 'lab', '/thor-decode': 'lab', '/hell-decode': 'lab', '/wefax-decode': 'lab', '/sstv-decode': 'lab', '/ft8-decode': 'lab', '/apt-decoder': 'lab', '/wspr-decode': 'lab', '/signal-id': 'lab', '/notifications': 'board' };
/* 路径到文件名的唯一转换：一页一文件，新路由无需手改注册表。 */
const routePageSlug = (path) => {
  const base = path
    .replace(/^\//, '')
    .replace(/\.html$/, '_html')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return `pg_${base || 'root'}`;
};
const routeBoardId = (path) => ROUTE_BOARD_OVERRIDES.get(path) || routePageSlug(path);
/* 注册表快照补齐 186 条路由的板文件；S9.pages = 页面级板 + 12 张规格/组件板，页面级张数以 S9.PAGE_LEVEL_COUNT 为准。 */
S9.pages.push(...S9.ROUTES
  .filter(([path]) => !ROUTE_BOARD_OVERRIDES.has(path))
  .map(([path, title, key]) => {
    const meta = MORE_GROUP_MAP[key];
    const archetype = S9.ROUTE_ARCHETYPES[key];
    const id = routeBoardId(path);
    const promoted = PROMOTED_PAGE_BOARDS.has(id);
    // 分组名与族名相同时（如模拟考 / 模拟考）只写一次，板头不出现重复词。
    const kind = meta.label === archetype.name ? meta.label : `${meta.label} / ${archetype.name}`;
    return {
      id,
      group: meta.section,
      title: promoted ? title : `${title} · 骨架`,
      route: path,
      sig: PG_SIG_OVERRIDES[path] || archetype.sig,
      note: promoted ? `${kind} / 页面级 · ${path}` : `${kind} / 路由骨架 · ${path}`,
      level: promoted ? 'page' : 'skeleton',
      key,
    };
  }));
S9.PAGE_LEVEL_BOARD_IDS = new Set([...ROUTE_BOARD_OVERRIDES.values(), ...PROMOTED_PAGE_BOARDS]);
S9.PAGE_LEVEL_COUNT = S9.PAGE_LEVEL_BOARD_IDS.size;
S9.SKELETON_COUNT = S9.ROUTES.length - S9.PAGE_LEVEL_COUNT;
/* 每条路由只认精确命中的独立板；漏板立即报错，避免分组兜底掩盖缺口。 */
const routeBoard = (path) => {
  const hit = S9.pages.find(p => p.route === path);
  if (!hit) throw new Error(`缺路由板：${path}`);
  return hit.id;
};

/* 移动端固定 dock：五个一级入口，图标与全站语义图标同为 --ico 20px */
const DOCK_ITEMS = [
  ['首页', 'home', 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z'],
  ['练题', 'practice', 'M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z M4 17h14'],
  ['复习', 'review', 'M4 12a8 8 0 0 1 14-5l2 2 M20 4v5h-5 M20 12a8 8 0 0 1-14 5l-2-2 M4 20v-5h5'],
  ['我的', 'progress', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21a8 8 0 0 1 16 0'],
  ['更多', 'palette', 'M4 4h6v6H4z M14 4h6v6h-6z M14 14h6v6h-6z M4 14h6v6H4z'],
];
const dockIcon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"></path></svg>`;
const DLG_CLOSE = '<svg class="s9-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14 M19 5L5 19"></path></svg>';
const DLG_SEARCH = '<svg class="s9-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M16 16l5 5"></path></svg>';
const escText = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hiText = (s, q) => {
  const safe = escText(s);
  if (!q) return safe;
  const needle = escText(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(needle, 'ig'), m => `<mark>${m}</mark>`);
};
/* 四档排序：同名 → 标题前缀 → 标题包含 → 仅正文/路由命中（search_dialog.rs:47-65） */
const searchRank = (title, sub, needle) => {
  if (!needle) return 0;
  const t = title.toLowerCase();
  if (t === needle) return 0;
  if (t.startsWith(needle)) return 1;
  if (t.includes(needle)) return 2;
  const rest = sub.toLowerCase();
  if (rest.includes(needle)) return 3;
  return 9;
};
const GROUP_ORDER = ['术语与简语', '电码与对照表', '公式与频段', '题库与解析', '页面与法规'];
/* ---------- 复合控件工厂：图标 / 顶栏 / 选择器 / 目录 / 抽屉 / 上传 ----------
   组件展示板与页面板共用这一层；原生 button / input / select / textarea 只在工厂里出现。 */
/* 无线电主题图标（与 kit_modern/icons.rs 的 MIcon 同源；2026-12 改版） */
const ICON_PATHS = {
  chevron: 'M6 9l6 6 6-6',
  gear: 'M12 5.2a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6 M12 12l3.8-4 M12 10.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8 M12 2.4v1.6 M7.4 3.6l.8 1.4 M16.6 3.6l-.8 1.4',
  close: 'M18 6 6 18 M6 6l12 12',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16.2 16.2 21 21 M8 11.2c1-.9 2-.9 3 0s2 .9 3 0',
  arrow: 'M4 12h15 M13 6l6 6-6 6',
  star: 'M12 3.2l2.2 6.6 6.6 2.2-6.6 2.2L12 20.8l-2.2-6.6L3.2 12l6.6-2.2z',
  check: 'M20 6 9 17l-5-5',
  book: 'M12 6.6C10.2 5 7.6 4.2 4 4.2v13.2c3.6 0 6.2.8 8 2.4 M12 6.6C13.8 5 16.4 4.2 20 4.2v13.2c-3.6 0-6.2.8-8 2.4 M12 6.6v13.2 M15.4 10.8c.9-.7 1.8-.7 2.7 0 M15.4 13.6c.9-.7 1.8-.7 2.7 0',
  bookmark: 'M7 4h10v17l-5-4-5 4z',
  clipboard: 'M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 11h6 M9 15h5',
  volume: 'M4 9.5h3.5L12 5.5v13L7.5 14.5H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a7.5 7.5 0 0 1 0 11',
  calendar: 'M4 6h16v14H4z M8 3v4 M16 3v4 M4 10h16',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3.2 1.8 M12 4.6v1.1 M19.4 12h-1.1 M12 19.4v-1.1 M4.6 12h1.1',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  external: 'M14 4h6v6 M20 4l-8 8 M19 14v5H5V5h5',
  play: 'M7.6 5.6v12.8L17 12z M19.4 8.8a5 5 0 0 1 0 6.4 M21.6 6.6a8.4 8.4 0 0 1 0 10.8',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  arrowLeft: 'M20 12H5 M11 6l-6 6 6 6',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v6 M12 7h.01',
  arrowUp: 'M12 19V4 M6 10l6-6 6 6',
  refresh: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8 M21 3v5h-5',
  satellite: 'M9.5 9h5v6h-5z M3.5 10h3v4h-3z M17.5 10h3v4h-3z M6.5 12h3 M14.5 12h3 M9.6 6.6a4 4 0 0 1 4.8 0 M7.4 4.5a7.2 7.2 0 0 1 9.2 0',
  scan: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M12 12l6.4-6.4',
  grid: 'M4 4h16v16H4z M4 10h16 M4 16h16 M10 4v16',
  reduce: 'M3 9c3-3 6 3 9 0s6-3 9 0 M3 15c3-3 6 3 9 0s6-3 9 0',
  mobile: 'M7 3h10v18H7z M11 18h2',
  record: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  copy: 'M9 9h10v11H9z M5 15V4h10',
  antenna: 'M12 21V9 M7.5 9h9 M9.6 5.4a5 5 0 0 0-1.6 3.6 M7 4.2a8.6 8.6 0 0 0-2.3 4.8 M14.4 5.4a5 5 0 0 1 1.6 3.6 M17 4.2a8.6 8.6 0 0 1 2.3 4.8 M9.4 21h5.2',
  radio: 'M3.5 9h17v10.5h-17z M6.5 11.5h6.5v4h-6.5z M8.6 13.5c.7-.8 1.4-.8 2.1 0 M16.3 12.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3 M6.5 17.4h4 M15 17.4h3 M17.5 9V4.4 M16.2 5.8l2.6-1.6',
  tower: 'M8.6 20.5 12 6l3.4 14.5 M6.5 20.5h11 M10.4 11.6h3.2 M9.4 16.4h5.2 M8.3 3.9a5 5 0 0 0 0 5.8 M15.7 3.9a5 5 0 0 1 0 5.8',
  waves: 'M3 9c2-2.1 4-2.1 6 0s4 2.1 6 0 4-2.1 6 0 M3 15c2-2.1 4-2.1 6 0s4 2.1 6 0 4-2.1 6 0',
  ionosphere: 'M3 20h18 M3 5.5h18 M7 20c1.2-6.6 3-11 5-13 2 2 3.8 6.4 5 13',
  waterfall: 'M3.5 4.5h17v15h-17z M6.5 9.6l2-2 2.2 2.6 2-3.4 2.2 2 2.4-1.4 M8.4 12.4v2.4 M11.5 12.8v3.2 M14.2 12.2v2.2',
  activity: 'M2.5 12h4l2-6 3.2 12 2.3-8.5 1.8 4.5h5.7',
  binary: 'M3 15h3.5V9H11v6h4.5V9H20v6h1',
  audio: 'M4 9.5v5 M8 6v12 M12 8v8 M16 4.5v15 M20 9v6',
  headphones: 'M5 14.5v-2.5a7 7 0 0 1 14 0v2.5 M4 14h3v5H4z M17 14h3v5h-3z M18.5 19v1a1.8 1.8 0 0 1-1.8 1.8H13.5 M12.5 21.8h1.2',
  mic: 'M12 3.5a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0v-4a3 3 0 0 1 3-3z M6.5 11a5.5 5.5 0 0 0 11 0 M12 16.5V20 M9 20h6',
  morseKey: 'M4 20h16 M7 16.5 17 8 M7 16.5V20 M17.8 5.3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8 M12 20V17.8',
  qsl: 'M3 5.5h18v13H3z M15.4 7.8h3v3h-3z M6.4 9.5h6 M6.4 13h10 M6.4 15.6h6',
  logbook: 'M6 3.5h13v17H6z M4 7h2 M4 12h2 M4 17h2 M9.6 8.6h6 M9.6 12h6 M9.6 15.4h4',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 3c2.8 2.4 2.8 15.6 0 18 M12 3c-2.8 2.4-2.8 15.6 0 18 M3 12h18',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M15.6 8.4l-2.2 5-5 2.2 2.2-5z M12 3v1.4',
  orbit: 'M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z M19.6 8.2c1.4 2.2-1.4 5.4-6.2 7.1s-9.2 1.3-10.6-.9 1.4-5.4 6.2-7.1 9.2-1.3 10.6.9z',
  scale: 'M12 4v15 M8.5 19.5h7 M4.5 7h15 M4.5 7 2.5 12h4z M19.5 7l-2 5h4z',
  siren: 'M7 17v-3.5a5 5 0 0 1 10 0V17z M5 19.5h14 M12 3.2V5 M5.6 5.9l1.3 1.3 M18.4 5.9l-1.3 1.3',
  badge: 'M12 3l7 2.8v5.4c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V5.8z M9 11.8l2.2 2.2 4-4.2',
  building: 'M3 20.5h18 M5.5 20.5V9h9v11.5 M14.5 12.5h4v8 M8 12h1.6 M11 12h1.6 M8 15.4h1.6 M11 15.4h1.6 M15.8 15.4h1.2 M10 9V4.6 M8.3 6.5h3.4',
  filter: 'M3 19.5h18 M4.5 18.2c1.4-3.2 2-10.8 4.2-10.8h6.6c2.2 0 2.8 7.6 4.2 10.8',
  chart: 'M3 19.5h18 M7 19.5v-4.5 M10.5 19.5V8 M14 19.5v-7 M17.5 19.5v-3',
  gauge: 'M4 18a9 9 0 1 1 16 0 M12 15l4.4-4.6 M12 15h.01 M7.8 13.3l1.2.8 M10.2 10.3l.8 1.2 M14.6 10.3l-.8 1.2 M16.2 13.3l-1.2.8',
  waveform: 'M2.5 12h4l2-6 3.2 12 2.3-8.5 1.8 4.5h5.7',
};
/* 首页传播模拟：渐变 id 带序号，主视界与打印栈副本各占一份，固定 id 会互相覆盖。 */
let labSeq = 0;
/* Toast 退场同样走 presence：停留结束先播动画，播完再卸载；卸载延迟不另写一份 */
const dismissToast = (el) => {
  if (el.dataset.state === 'closed') return;
  clearTimeout(el.__dwellTimer);
  S9.presence.close(el, () => el.remove());
};
/* 手机上「更多」面板改挂 .s9-mobile-shell（屏内 Sheet），所以挂载点有两种；
   这条选择器是「所有已挂载面板」的唯一口径，Esc / closeAll / 键盘游标都读它。 */
const PK_MOUNTED = '.s9-pk-layer .s9-pk-panel, .s9-mobile-shell > .s9-pk-panel';
let examTick = null;
let dailyTick = null;

/* 配色方案：与产品 crates/core/src/color_scheme.rs 同一组 id / 标签；
   清单唯一来源为 docs/design/color-schemes.js，S9 与 PIXEL PRESS 共用。 */
S9.SCHEMES = window.HAM_DESIGN_SCHEMES && window.HAM_DESIGN_SCHEMES.length
  ? window.HAM_DESIGN_SCHEMES
  : (console.warn('color-schemes.js 未加载或为空：配色方案只剩 classic'), [['classic', '经典像素']]);
