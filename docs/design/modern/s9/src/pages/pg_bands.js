/* S9 CONSOLE · s9/src/pages/pg_bands.js · 频谱波段划分表（/bands）页面级板
   功能基线：crates/app/src/pages/bands/{bands_page.rs, band_card.rs, band_quiz.rs,
   table_rows.rs, notes_view.rs, usage_badge.rs}
   + crates/core/src/bands.rs::{BANDS, FOOTNOTES, Usage, allocation_count, satellite_count}
   + 路由外壳追加的「自测 3 题」（/bands → 频率）与「相关主题」3 条。
   版面：页头（身份 + 14 带十进制谱 + 4 项读数）→ 01 划分正册（7 带 40 条 + 24 条脚注随首次引用）
        → 02 空带（-1–4、12）→ 03 脚注索引 → 04 频率 ↔ 波段换算 → 05 页尾位置
        → 状态与空态 / 版式状态 / 数据契约 / 族级参考。

   产品能力一条不多：14 带号 + 40 条业余划分 + 24 条卫星划分 + 24 条脚注
   + 频段换算 4 选 1 + 页尾外壳块。
   带号、波长、频段名称 / 缩写 / 范围、划分范围、使用状态、备注与脚注原文都是
   crates/core 的逐字快照；十进位谱、占用轨、首次引用索引、引用次数与状态计数只是呈现派生。
   真实口径与差异见 docs/design/modern/s9-bands-page-redesign.md。 */

/* ---------- 数据：crates/core/src/bands.rs ---------- */

/* 四档使用状态（key / 界面词条）。 */
S9.BD_USAGE = {
  exclusive: { label: '专用' },
  sole: { label: '唯一主要' },
  primary: { label: '主要' },
  secondary: { label: '次要' },
};
S9.BD_USAGE_ORDER = ['exclusive', 'sole', 'primary', 'secondary'];

/* 14 个带号逐字照录（number / name / wavelength / freq_name / freq_abbr / freq_range /
   microwave / allocations）。remark 保留 core 的 Remark：
   notes: [] = 空备注；merged: true = 与上一条合并；ref = 脚注编号；text = 备注原文。 */
S9.BD_BANDS = [
  { no: -1, name: '至长波/千兆米波', wave: '10000-1000Mm', fname: '至低频', abbr: 'TLF', range: '0.03-0.3Hz', mw: false, alloc: [] },
  { no: 0, name: '至长波/百兆米波', wave: '1000-100Mm', fname: '至低频', abbr: 'TLF', range: '0.3-3Hz', mw: false, alloc: [] },
  { no: 1, name: '极长波', wave: '100-10Mm', fname: '极低频', abbr: 'ELF', range: '3-30 Hz', mw: false, alloc: [] },
  { no: 2, name: '超长波', wave: '10-1Mm', fname: '超低频', abbr: 'SLF', range: '30-300 Hz', mw: false, alloc: [] },
  { no: 3, name: '特长波', wave: '1000-100km', fname: '特低频', abbr: 'ULF', range: '300-3000 Hz', mw: false, alloc: [] },
  { no: 4, name: '甚长波', wave: '100-10km', fname: '甚低频', abbr: 'VLF', range: '3-30 kHz', mw: false, alloc: [] },
  {
    no: 5, name: '长波', wave: '10km-1km', fname: '低频', abbr: 'LF', range: '30-300 kHz', mw: false,
    alloc: [
      { range: '135.7-137.8kHz', usage: 'secondary', sat: false, notes: [{ ref: '5.64' }, { ref: '5.67A' }, { ref: '5.67B' }] },
    ],
  },
  {
    no: 6, name: '中波', wave: '1000-100m', fname: '中频', abbr: 'MF', range: '300-3000 kHz', mw: false,
    alloc: [
      { range: '1800-2000kHz', usage: 'primary', sat: false, notes: [{ ref: '5.97' }, { text: '160米业余波段' }] },
    ],
  },
  {
    no: 7, name: '短波', wave: '100-10m', fname: '高频', abbr: 'HF', range: '3-30 MHz', mw: false,
    alloc: [
      { range: '3.5-3.9MHz', usage: 'primary', sat: false, notes: [{ ref: 'CHN4' }, { text: '80米业余波段' }] },
      { range: '5.3515-5.3665MHz', usage: 'secondary', sat: false, notes: [{ ref: '5.133B' }, { ref: 'CHN4' }] },
      { range: '7-7.1MHz', usage: 'exclusive', sat: true, notes: [{ text: '40米业余波段' }] },
      { range: '7.1-7.2MHz', usage: 'primary', sat: false, notes: [{ ref: '5.141B' }, { text: '40米业余波段' }] },
      { range: '10.1-10.15MHz', usage: 'secondary', sat: false, notes: [{ ref: 'CHN4' }, { text: 'WARC频段；不能用于通话' }] },
      { range: '14-14.25MHz', usage: 'exclusive', sat: true, notes: [{ text: '20米业余波段' }] },
      { range: '14.25-14.35MHz', usage: 'primary', sat: false, notes: [{ ref: '5.152' }, { ref: 'CHN4' }, { text: '20米业余波段' }] },
      { range: '18.068-18.168MHz', usage: 'primary', sat: true, notes: [{ ref: 'CHN4' }, { text: 'WARC频段' }] },
      { range: '21-21.45MHz', usage: 'exclusive', sat: true, notes: [{ text: '15米业余波段' }] },
      { range: '24.89-24.99MHz', usage: 'primary', sat: true, notes: [{ ref: 'CHN4' }, { text: 'WARC频段' }] },
      { range: '28-29.7MHz', usage: 'exclusive', sat: true, notes: [{ ref: 'CHN7' }, { text: '10米业余波段' }] },
    ],
  },
  {
    no: 8, name: '米波/超短波', wave: '10-1m', fname: '甚高频', abbr: 'VHF', range: '30-300 MHz', mw: false,
    alloc: [
      { range: '50-54MHz', usage: 'primary', sat: false, notes: [{ ref: '5.162A' }, { ref: 'CHN4' }, { ref: 'CHN8' }, { text: '6米业余波段' }] },
      { range: '144-146MHz', usage: 'sole', sat: true, notes: [{ ref: 'CHN42' }, { text: '2米业余波段' }] },
      { range: '146-148MHz', usage: 'primary', sat: false, merged: true },
    ],
  },
  {
    no: 9, name: '分米波', wave: '10-1dm', fname: '特高频', abbr: 'UHF', range: '300-3000 MHz', mw: true,
    alloc: [
      { range: '430-440MHz', usage: 'secondary', sat: true, notes: [{ ref: '5.282' }, { text: '0.7米业余波段' }] },
      { range: '1240-1260MHz', usage: 'secondary', sat: false, notes: [{ ref: '5.332' }] },
      { range: '1260-1300MHz', usage: 'secondary', sat: true, notes: [{ ref: '5.282' }, { ref: '5.335A' }] },
      { range: '2300-2450MHz', usage: 'secondary', sat: true, notes: [{ ref: '5.150' }, { ref: '5.282' }, { ref: 'CHN28' }] },
    ],
  },
  {
    no: 10, name: '厘米波', wave: '10-1cm', fname: '超高频', abbr: 'SHF', range: '3-30 GHz', mw: true,
    alloc: [
      { range: '3.3-3.4GHz', usage: 'secondary', sat: false, notes: [{ ref: '5.149' }, { ref: 'CHN12' }] },
      { range: '3.4-3.5GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.282' }, { ref: 'CHN18' }] },
      { range: '5.65-5.725GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.282' }] },
      { range: '5.725-5.83GHz', usage: 'secondary', sat: false, notes: [{ ref: '5.150' }] },
      { range: '5.83-5.85GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.150' }, { text: '空对地' }] },
      { range: '10-10.4GHz', usage: 'secondary', sat: false, notes: [{ ref: '5.479' }, { ref: '5.474D' }] },
      { range: '10.4-10.45GHz', usage: 'secondary', sat: false, notes: [] },
      { range: '10.45-10.5GHz', usage: 'secondary', sat: true, notes: [] },
      { range: '24-24.05GHz', usage: 'primary', sat: true, notes: [{ ref: '5.150' }] },
      { range: '24.05-24.25GHz', usage: 'secondary', sat: false, notes: [{ ref: '5.150' }] },
    ],
  },
  {
    no: 11, name: '毫米波', wave: '10-1mm', fname: '极高频', abbr: 'EHF', range: '30-300 GHz', mw: true,
    alloc: [
      { range: '47-47.2GHz', usage: 'exclusive', sat: true, notes: [] },
      { range: '76-77.5GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.149' }] },
      { range: '77.5-78GHz', usage: 'primary', sat: true, notes: [{ ref: '5.149' }] },
      { range: '78-79GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.149' }, { ref: '5.560' }] },
      { range: '79-81GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.149' }] },
      { range: '122.25-123GHz', usage: 'secondary', sat: false, notes: [{ ref: '5.138' }] },
      { range: '134-136GHz', usage: 'sole', sat: true, notes: [] },
      { range: '136-141GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.149' }] },
      { range: '241-248GHz', usage: 'secondary', sat: true, notes: [{ ref: '5.138' }, { ref: '5.149' }] },
      { range: '248-250GHz', usage: 'sole', sat: true, notes: [{ ref: '5.149' }, { ref: 'CHN12' }] },
    ],
  },
  { no: 12, name: '丝米波/亚毫米波', wave: '10-1dmm', fname: '至高频', abbr: 'THF', range: '300-3000 GHz', mw: true, alloc: [] },
];

/* ---------- 数据：24 条脚注（《中华人民共和国无线电频率划分规定》，2023-07-01 施行） ---------- */
S9.BD_FOOTNOTES = [
  { code: "5.64", text: "固定业务电台在划分给该业务的90kHz与160kHz（在1区为148.5kHz）之间频段内和水上移动业务电台在划分给该业务的110kHz与160kHz（在1区为148.5kHz）之间频段内，只准使用A1A或F1B、A2C、A3C、F1C或F3C类发射。水上移动业务电台在110kHz与160kHz（1区为148.5kHz）之间频段内，例外地也可准予使用J2B或J7B类发射。" },
  { code: "5.67A", text: "使用135.7-137.8kHz频段内频率的业余业务台站，其最大辐射功率不得超过1瓦（e.i.r.p.），且不应对在第5.67款所列国家内运行的无线电导航业务台站造成有害干扰。（WRC-07）" },
  { code: "5.67B", text: "在阿尔及利亚、埃及、伊拉克、黎巴嫩、阿拉伯叙利亚共和国、苏丹、南苏丹和突尼斯，135.7-137.8kHz频段的使用限于固定和水上移动业务。在上述国家，业余业务不得使用135.7-137.8kHz频段，授权此类使用的国家应将此考虑在内。（WRC-19）" },
  { code: "5.97", text: "在3区，罗兰系统工作在1850kHz或1950kHz上，其分别占用1825-1875kHz和1925-1975kHz频段。划分在1800-2000kHz频段内的其他业务，在不对工作在1850kHz和1950kHz的罗兰系统造成有害干扰的条件下，可以使用该频段内的任一频率。" },
  { code: "CHN4", text: "该频段可有限制地用于无线电定位业务，不得对其他业务产生有害干扰。（2001年）" },
  { code: "5.133B", text: "使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过15W（e.i.r.p.）。但是，在2区的墨西哥，使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过20W（e.i.r.p.）。在以下2区国家：安提瓜和巴布达、阿根廷、巴哈马、巴巴多斯、伯利兹、玻利维亚、巴西、智利、哥伦比亚、哥斯达黎加、古巴、多米尼加共和国、多米尼克、萨尔瓦多、厄瓜多尔、格林纳达、危地马拉、圭亚那、海地、洪都拉斯、牙买加、尼加拉瓜、巴拿马、巴拉圭、秘鲁、圣卢西亚、圣基茨和尼维斯、圣文森特和格林纳丁斯、苏里南、特立尼达和多巴哥、乌拉圭、委内瑞拉以及荷兰王国在2区的海外特别行政区和海外属地，使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过25W（e.i.r.p.）。（WRC-19）" },
  { code: "5.141B", text: "附加划分：在阿尔及利亚、沙特阿拉伯、澳大利亚、巴林、博茨瓦纳、文莱达鲁萨兰国、中国、科摩罗、韩国、迪戈加西亚岛、吉布提、埃及、阿拉伯联合国酋长国、厄立特里亚、几内亚、印度尼西亚、伊朗（伊斯兰共和国）、日本、约旦、科威特、利比亚、马里、摩洛哥、毛里塔尼亚、尼日尔、新西兰、阿曼、巴布亚新几内亚、卡塔尔、阿拉伯叙利亚共和国、朝鲜民主主义人民共和国、新加坡、苏丹、南苏丹、突尼斯、越南和也门，7100-7200kHz频段亦划分给作为主要业务的固定和除航空移动（R）以外的移动业务。（WRC-19）" },
  { code: "5.152", text: "附加划分：在亚美尼亚、阿塞拜疆、中国、科特迪瓦、俄罗斯、格鲁吉亚、伊朗、哈萨克斯坦、乌兹别克斯坦、吉尔吉斯斯坦、塔吉克斯坦、土库曼斯坦和乌克兰，14250-14350kHz频段以主要使用条件也划分给固定业务。固定业务电台的辐射功率不得超过24dBW。（WRC-03）" },
  { code: "CHN7", text: "31-35MHz频段可用于水上移动业务，为主要业务。其中33.0MHz可用于近海安全救助通信，其他业务不得对其产生有害干扰。27.5-29.7MHz频段内现有渔业电台可用至报废为止。29.7-39.5MHz频段内的其他频率可用于水上移动业务，在沿海各省、直辖市和自治区为主要业务，在其他地区为次要业务。（2010年）" },
  { code: "5.162A", text: "附加划分：在德国、奥地利、比利时、波斯尼亚和黑塞哥维那、中国、梵蒂冈、丹麦、西班牙、爱沙尼亚、俄罗斯联邦、芬兰、法国、爱尔兰、冰岛、意大利、拉托维亚、列支敦士登、立陶宛、卢森堡、北马其顿、摩纳哥、黑山、挪威、荷兰、波兰、葡萄牙、捷克共和国、英国、塞尔维亚、斯洛文尼亚、瑞典和瑞士，46-68MHz频段亦划分给作为次要业务的无线电定位业务。这项使用限定用于按照第217号决议（WRC-97）运行的风廓线雷达。（WRC-19）" },
  { code: "CHN8", text: "在不干扰广播业务条件下，48.5-72.5MHz、76-84MHz可用于固定、移动业务。（2001年）" },
  { code: "CHN42", text: "用于承担短期任务的空间操作业务（空对地）非对地静止系统使用137-148MHz频段前需征得相关部门同意。（2023年）" },
  { code: "5.282", text: "在435-438MHz，1260-1270MHz，2400-2450MHz，3400-3410MHz（仅限于2区和3区）和5650-5670MHz频段，卫星业余业务在对按频率划分表工作的其他业务不造成有害干扰的条件下可以使用（见5.43款）。主管部门在批准这种使用时，应确保一旦卫星业余业务电台的发射造成有害干扰时，立即根据25.11款的规定予以消除。卫星业余业务使用1260-1270MHz和5650-5670MHz频段仅限于地对空方向。" },
  { code: "5.332", text: "在1215-1260MHz频段，卫星地球探测业务和空间研究业务中的星载有源传感器不得对处于主要使用条件的无线电定位业务、卫星无线电导航业务和其他业务造成有害干扰。不能提出保护要求，或限制这些业务的操作或发展。（WRC-2000）" },
  { code: "5.335A", text: "在1260-1300MHz频段，卫星地球探测业务和空间研究业务中的星载有源传感器不得对脚注中处于主要使用条件的无线电定位业务和其他业务造成有害干扰，要求得到其保护，或限制其操作与发展。（WRC-2000）" },
  { code: "5.150", text: "下列频段：13553-13567kHz（中心频率为13560kHz），26957-27283kHz（中心频率为27120kHz），40.66-40.70MHz（中心频率为40.68MHz），902-928MHz（中心频率为915MHz）在2区，2400-2500MHz（中心频率为2450MHz），5725-5875MHz（中心频率为5800MHz），和24-24.25GHz（中心频率为24.125GHz），也指定给工业、科学和医疗（ISM）使用。在这些频段内工作的无线电通信业务必须承受由于这些应用可能产生的有害干扰。在这些频段内操作的ISM设备应遵守15.13款的规定。" },
  { code: "CHN28", text: "该频段引入的有关IMT应用的国际注脚，不改变移动业务在划分表中现有业务主次地位。同时，应尽快研究该频段已划分业务的应用模式、频率使用规划、业务间的兼容共存条件及协调程序。在此之前，IMT应用不投入实际部署使用，但在2300-2400MHz频段，IMT可在室内使用。（2010年）" },
  { code: "5.149", text: "在向已划分到下列频段的其它业务的电台进行指配时：13360-13410kHz，4950-4990MHz，102-109.5GHz，25550-25670kHz，4990-5000MHz，111.8-114.25GHz，37.5-38.25MHz，6650-6675.2MHz，128.33-128.59GHz，1区和3区的73-74.6MHz，10.6-10.68GHz，129.23-129.49GHz，1区的150.05-153MHz，14.47-14.5GHz，130-134GHz，322-328.6MHz，22.01-22.21GHz，136-148.5GHz，406.1-410MHz，22.21-22.5GHz，151.5-158.5GHz，1区和3区的608-614MHz，22.81-22.86GHz，168.59-168.93GHz，1330-1400MHz，23.07-23.12GHz，171.11-171.45GHz，1610.6-1613.8MHz，31.2-31.3GHz，172.31-172.65GHz，1660-1670MHz，1区和3区的31.5-31.8GHz，173.52-173.85GHz，1718.8-1722.2MHz，36.43-36.5GHz，195.75-196.15GHz，2655-2690MHz，42.5-43.5GHz，209-226GHz，3260-3267MHz，48.94-49.04GHz，241-250GHz，3332-3339MHz，76-86GHz，252-275GHz，3345.8-3352.5MHz，92-94GHz，4825-4835MHz，94.1-100GHz，敦促主管部门采用一切实际可行的措施保护射电天文业务免受有害干扰。星载电台或机载电台的发射对射电天文业务可能是特别严重的干扰源（见4.5和4.6款以及第29条）。（WRC-07）" },
  { code: "CHN12", text: "608-614MHz频段射电天文为主要业务，现用于北京密云区不老屯镇、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查；1330-1400MHz频段射电天文为主要业务，现用于北京怀柔区和密云区不老屯镇、上海佘山、云南昆明凤凰山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、新疆巴里坤县、云南普洱市景东县；1718.8-1722.2MHz频段射电天文为主要业务，现用于北京怀柔区和密云区不老屯镇，上海佘山、云南昆明凤凰山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；2655-2690MHz频段射电天文为主要业务，现用于北京怀柔区、江苏淮阴、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；3260-3267MHz、3332-3339MHz、3345.8-3352.5MHz频段射电天文为主要业务，现用于贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；4825-4835MHz、4950-4990MHz、4990-5000MHz频段射电天文为主要业务，现用于新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；6650-6675.2MHz频段射电天文为主要业务，现用于北京怀柔区、江苏南京紫金山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；14.47-14.50GHz频段射电天文为主要业务，现用于北京密云区不老屯镇、内蒙古正镶白旗陶林宝拉格嘎、新疆奇台县；22.01-22.21GHz、22.81-22.86GHz、23.07-23.12GHz频段射电天文为主要业务，现用于青海德令哈市、上海佘山、新疆乌鲁木齐南山地区、北京密云区不老屯镇、新疆奇台县；248-250GHz频段射电天文为主要业务，现用于青海德令哈市、西藏拉萨市当雄市羊八井镇、新疆奇台县。其他业务台站不得对上述射电天文业务台站产生有害干扰。（2023年修订）" },
  { code: "CHN18", text: "现有无线电定位业务应尽早移出1535-1544MHz、1545-1645.5MHz、1645.5-1660MHz、1850-1880MHz、2085-2120MHz、3400-3800MHz、5925-6425MHz、7500-8185MHz、14-15.35GHz频段，从2005年底起不能启用新设备，但现有设备可用至设备报废为止。（2001年）" },
  { code: "5.474D", text: "卫星地球探测业务（有源）台站不得对9200-9300MHz频段的水上无线电导航和无线电定位业务台站、9900-10000MHz频段内的无线电导航和无线电定位业务台站以及10.0-10.4GHz频段内的无线电定位业务台站产生有害干扰，亦不得要求这些台站提供保护。（WRC-15）" },
  { code: "5.479", text: "9975-10025MHz频段以次要使用条件也划分给卫星气象业务，供气象雷达使用。" },
  { code: "5.560", text: "在卫星地球探测业务和空间研究业务中，空间站雷达可按主要使用条件在78-79GHz频段内工作。" },
  { code: "5.138", text: "下列频段：6765-6795kHz（中心频率为6780kHz），433.05-434.79MHz（中心频率为433.92MHz），除5.280款所列国家以外的1区61-61.5GHz（中心频率为61.25GHz），122-123GHz（中心频率为122.5GHz），和244-246GHz（中心频率为245GHz）。指定给工业、科学和医疗（ISM）使用，但须经有关部门与那些无线电通信业务可能受到影响的主管部门达成协议后给予特别批准。援用本规定时，主管部门应考虑有关的ITU-R最新建议书。" },
];

/* 页面固定文案快照（只摘本页用到的句子，不改产品词典）。 */
S9.BD_TEXT = {
  title: '频谱波段划分表',
  subtitle: '均含上限，不含下限 · C = λf = 3×10⁸ m/s',
  band: '波段',
  amateurBands: '业余业务频段',
  satelliteBands: '可供卫星业余业务',
  footnote: '脚注',
  satelliteLegend: '表示该频段也供卫星业余业务使用',
  usageStatus: '使用状态：',
  ref: '带号',
  bandName: '波段名称',
  wavelength: '波长范围',
  freqName: '频段名称',
  freqRange: '频段范围',
  noAlloc: '无业余业务频段划分',
  microwave: '微波',
  drillTitle: '频率 ↔ 波段换算',
  drillSub: '判断这个频率属于哪个波段',
  drillQuestion: '这个频率属于哪个波段？',
  drillNext: '下一题',
  correct: '正确！',
  wrongPrefix: '正确答案：',
  correctLabel: '正确',
  wrongLabel: '错误',
  viewFootnote: '查看脚注',
};

/* 换算题库：crates/app/src/pages/bands/band_quiz.rs::BAND_POOL（12 个常用波段）。 */
S9.BD_QUIZ_POOL = [
  ['160m', 1.8], ['80m', 3.6], ['40m', 7.1], ['30m', 10.1], ['20m', 14.1],
  ['17m', 18.1], ['15m', 21.1], ['12m', 24.9], ['10m', 28.4], ['6m', 50.1],
  ['2m', 144.1], ['70cm', 432.0],
];

/* ---------- 派生：脚注解析、首次引用、带内位置 ---------- */

function bdNotesFor(band, i) {
  for (let j = Math.min(i, band.alloc.length - 1); j >= 0; j -= 1) {
    const a = band.alloc[j];
    if (a.merged) continue;
    return a.notes || [];
  }
  return [];
}

function bdParseMhz(text) {
  const m = String(text).match(/^([\d.]+)-([\d.]+)\s*(Hz|kHz|MHz|GHz)$/);
  if (!m) return null;
  const scale = { Hz: 1e-6, kHz: 1e-3, MHz: 1, GHz: 1e3 }[m[3]];
  return [Number(m[1]) * scale, Number(m[2]) * scale];
}

/* 带内位置：对数刻度上的划分中点，只做扫读；1%–99% 保证最窄的段也有可点位置。 */
function bdPosInBand(range, band) {
  const outer = bdParseMhz(band.range);
  const inner = bdParseMhz(range);
  if (!outer || !inner || outer[0] <= 0 || inner[0] <= 0) return 50;
  const lo = Math.log10(outer[0]);
  const hi = Math.log10(outer[1]);
  const mid = (Math.log10(inner[0]) + Math.log10(inner[1])) / 2;
  const pct = (mid - lo) / (hi - lo) * 100;
  return Math.max(1, Math.min(99, pct));
}

S9.bdShuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
S9.BD_FN_BY_CODE = Object.fromEntries(S9.BD_FOOTNOTES.map((f) => [f.code, f]));
S9.BD_ACTIVE = S9.BD_BANDS.filter((b) => b.alloc.length > 0);
S9.BD_EMPTY = S9.BD_BANDS.filter((b) => b.alloc.length === 0);
S9.BD_ALLOC_COUNT = S9.BD_BANDS.reduce((sum, b) => sum + b.alloc.length, 0);
S9.BD_SAT_COUNT = S9.BD_BANDS.reduce((sum, b) => sum + b.alloc.filter((a) => a.sat).length, 0);
S9.BD_USAGE_COUNT = Object.fromEntries(S9.BD_USAGE_ORDER.map((u) => [u, 0]));

/* 首次引用：按 5 → 11 的带序、带内行序；引用次数按有效备注统计（合并备注算继承）。 */
S9.BD_FIRST = {};
S9.BD_REFCOUNT = {};
S9.BD_BANDS.forEach((band) => {
  band.alloc.forEach((a, i) => {
    bdNotesFor(band, i).forEach((n) => {
      if (!n.ref) return;
      S9.BD_REFCOUNT[n.ref] = (S9.BD_REFCOUNT[n.ref] || 0) + 1;
      if (!S9.BD_FIRST[n.ref]) S9.BD_FIRST[n.ref] = { band, range: a.range, i };
    });
  });
  band.alloc.forEach((a) => {
    S9.BD_USAGE_COUNT[a.usage] = (S9.BD_USAGE_COUNT[a.usage] || 0) + 1;
  });
});

S9.bdNoteId = (code) => `bd-note-${String(code).replace(/[^a-zA-Z0-9]+/g, '-')}`;

/* 只在首次引用处展开原文；后续引用只给跳回首次注释的按钮。 */
function bdInlineNotes(band, i) {
  return (band.alloc[i].notes || []).filter((n) => {
    if (!n.ref) return false;
    const first = S9.BD_FIRST[n.ref];
    return first && first.band.no === band.no && first.i === i;
  });
}

S9.bdRef = (code) => `<button type="button" class="s9-bd-ref" data-act="bd-fn" data-fn="${escText(code)}" aria-label="${escText(S9.BD_TEXT.viewFootnote)} ${escText(code)}">${escText(code)}</button>`;

S9.bdRemark = (band, i) => {
  const a = band.alloc[i];
  const notes = bdNotesFor(band, i);
  if (!notes.length) return '<span class="s9-bd-remark-none" role="img" aria-label="无备注">—</span>';
  const items = notes.map((n) => (n.ref ? S9.bdRef(n.ref) : `<span>${escText(n.text)}</span>`));
  const same = a.merged ? '<span class="s9-bd-same">同上</span>' : '';
  return `${same}${items.map((x, idx) => `${idx ? '<span class="s9-bd-sep" aria-hidden="true">、</span>' : ''}${x}`).join('')}`;
};

S9.bdInline = (band, i) => {
  const notes = bdInlineNotes(band, i);
  if (!notes.length) return '';
  const blocks = notes.map((n) => {
    const fn = S9.BD_FN_BY_CODE[n.ref];
    if (!fn) return '';
    return `<div class="s9-bd-note" id="${S9.bdNoteId(n.ref)}" data-fn-note="${escText(n.ref)}" tabindex="-1">
      <span class="s9-bd-note-code s9-mono">${escText(fn.code)}</span>
      <p>${escText(fn.text)}</p>
    </div>`;
  }).join('');
  return `<div class="s9-bd-notes" role="group" aria-label="脚注原文">${blocks}</div>`;
};

/* ---------- 页头：14 带十进制谱 ---------- */
S9.BD_LOG_LO = Math.log10(0.03);
S9.BD_LOG_HI = Math.log10(3e12);

S9.bdRuler = () => {
  const cells = (row) => S9.BD_BANDS.map((b) => {
    const on = row === 'amateur' ? b.alloc.length > 0 : b.alloc.some((a) => a.sat);
    const tone = row === 'amateur' ? 'accent' : 'blue';
    return `<span class="s9-bd-ruler-cell" data-row="${row}" data-on="${on ? '1' : '0'}" data-tone="${tone}" aria-hidden="true">${row === 'amateur' ? `<i class="s9-mono">${escText(String(b.no))}</i>` : ''}</span>`;
  }).join('');
  const tick = (hz, label) => {
    const pct = (Math.log10(hz) - S9.BD_LOG_LO) / (S9.BD_LOG_HI - S9.BD_LOG_LO) * 100;
    return `<span class="s9-bd-ruler-tick s9-mono" style="--p:${pct.toFixed(2)}%">${label}</span>`;
  };
  const active = S9.BD_ACTIVE.length;
  const satBands = S9.BD_BANDS.filter((b) => b.alloc.some((a) => a.sat)).length;
  return `<div class="s9-bd-ruler">
    <div class="s9-bd-ruler-head"><span>十进制谱 / DECADE MAP</span><span class="s9-mono">14 带 × 1 十进位</span></div>
    <div class="s9-bd-ruler-rows" role="img" aria-label="14 个带号从 0.03 Hz 到 3000 GHz：${active} 带有业余业务划分，${satBands} 带有卫星业余业务划分；此图只表带号与十进位位置">
      <div class="s9-bd-ruler-row" data-row="amateur" aria-hidden="true">${cells('amateur')}</div>
      <div class="s9-bd-ruler-row" data-row="sat" aria-hidden="true">${cells('sat')}</div>
    </div>
    <div class="s9-bd-ruler-axis" aria-hidden="true">
      ${tick(0.03, '0.03 Hz')}${tick(1e3, '1 kHz')}${tick(1e6, '1 MHz')}${tick(1e9, '1 GHz')}${tick(3e12, '3 THz')}
    </div>
    <div class="s9-bd-ruler-mw" aria-hidden="true"><span>微波 9–12</span></div>
    <div class="s9-bd-ruler-legend">
      <span data-tone="accent"><i></i>业余 ${active} 带</span>
      <span data-tone="blue"><i></i>卫星 ${satBands} 带</span>
      <span class="s9-bd-ruler-hint">业余划分全部落在带 5–11（30 kHz–300 GHz）</span>
    </div>
  </div>`;
};

S9.bdReadout = (value, label, note) => `<div class="s9-bd-readout">
  <b class="s9-mono">${escText(String(value))}</b>
  <span>${escText(label)}</span>
  <i>${escText(note)}</i>
</div>`;

/* ---------- 01 划分正册 ---------- */
S9.bdOcc = (band) => {
  const ticks = band.alloc.map((a) => {
    const pct = bdPosInBand(a.range, band);
    return `<span class="s9-bd-occ-tick" data-usage="${a.usage}" style="left:${pct.toFixed(1)}%" title="${escText(a.range)}"></span>`;
  }).join('');
  return `<div class="s9-bd-occ">
    <span class="s9-bd-occ-label s9-mono">带内位置</span>
    <span class="s9-bd-occ-rail" aria-hidden="true">${ticks}</span>
    <span class="s9-bd-occ-note s9-mono">对数刻度 · 中点</span>
  </div>`;
};

S9.bdGroup = (band) => {
  const sat = band.alloc.filter((a) => a.sat).length;
  const facts = `<div class="s9-bd-facts">
    <span><i>${escText(S9.BD_TEXT.wavelength)}</i><b class="s9-mono">${escText(band.wave)}</b></span>
    <span><i>${escText(S9.BD_TEXT.freqName)}</i><b>${escText(band.fname)}</b><b class="s9-mono">${escText(band.abbr)}</b></span>
    <span><i>${escText(S9.BD_TEXT.freqRange)}</i><b class="s9-mono">${escText(band.range)}</b></span>
  </div>`;
  const allocs = band.alloc.map((a, i) => `<li class="s9-bd-alloc" data-usage="${a.usage}" data-sat="${a.sat ? '1' : '0'}"${a.merged ? ' data-merged="1"' : ''}>
    <div class="s9-bd-range">
      <b class="s9-mono">${escText(a.range)}</b>
      ${a.sat ? `<span class="s9-bd-sat" title="卫星业余业务">${F.iconSvg('satellite', { className: 's9-ico-inline' })}卫星</span>` : ''}
    </div>
    <span class="s9-bd-usage" data-usage="${a.usage}">${escText(S9.BD_USAGE[a.usage].label)}</span>
    <div class="s9-bd-remark">${S9.bdRemark(band, i)}</div>
    ${S9.bdInline(band, i)}
  </li>`).join('');
  return `<section class="s9-bd-group" id="bd-band-${band.no}" aria-labelledby="bd-band-${band.no}-title">
    <header class="s9-bd-group-head">
      <div class="s9-bd-group-id">
        <span class="s9-bd-group-no s9-mono">${escText(String(band.no))}</span>
        <div class="s9-bd-group-name">
          <h3 id="bd-band-${band.no}-title">${escText(band.name)}</h3>
          <span class="s9-bd-group-en s9-mono">${escText(band.abbr)}${band.mw ? ' · 微波' : ''}</span>
        </div>
      </div>
      ${facts}
      <div class="s9-bd-group-count">
        <b class="s9-mono">${band.alloc.length}</b><span>条划分</span>
        ${sat ? `<i class="s9-mono">卫星 ${sat}</i>` : ''}
      </div>
      ${S9.bdOcc(band)}
    </header>
    <ol class="s9-bd-allocs" aria-labelledby="bd-band-${band.no}-title">${allocs}</ol>
  </section>`;
};

/* ---------- 02 空带 ---------- */
S9.bdEmptyRow = (band) => `<div class="s9-bd-erow" role="row">
  <span class="s9-bd-eno s9-mono" role="cell" data-label="${escText(S9.BD_TEXT.ref)}">${escText(String(band.no))}</span>
  <span class="s9-bd-ename" role="cell" data-label="${escText(S9.BD_TEXT.bandName)}">
    <b>${escText(band.name)}</b>${band.mw ? `<i class="s9-bd-mw">${escText(S9.BD_TEXT.microwave)}</i>` : ''}
  </span>
  <span class="s9-mono" role="cell" data-label="${escText(S9.BD_TEXT.wavelength)}">${escText(band.wave)}</span>
  <span role="cell" data-label="${escText(S9.BD_TEXT.freqName)}">${escText(band.fname)} <b class="s9-mono">${escText(band.abbr)}</b></span>
  <span class="s9-mono" role="cell" data-label="${escText(S9.BD_TEXT.freqRange)}">${escText(band.range)}</span>
  <span class="s9-bd-ealloc" role="cell" data-label="业余划分"><i>—</i> ${escText(S9.BD_TEXT.noAlloc)}</span>
</div>`;

/* ---------- 03 脚注索引 ---------- */
S9.bdFnRow = (f) => {
  const first = S9.BD_FIRST[f.code];
  const where = first ? `首见 ${first.band.no} · ${first.range}` : '未引用';
  const count = S9.BD_REFCOUNT[f.code] || 0;
  return `<button type="button" class="s9-bd-fnrow" data-act="bd-fn" data-fn="${escText(f.code)}" data-hit="0" aria-label="${escText(S9.BD_TEXT.viewFootnote)} ${escText(f.code)}，${escText(where)}，引用 ${count} 处">
    <span class="s9-bd-fncode s9-mono">${escText(f.code)}</span>
    <span class="s9-bd-fnwhere">${escText(where)}</span>
    <span class="s9-bd-fncount s9-mono">引用 ${count} 处</span>
  </button>`;
};

/* ---------- 04 频率 ↔ 波段换算 ---------- */
S9.bdQuizOption = (band, i) => F.btn(
  `<span class="s9-bd-opt-letter s9-mono" aria-hidden="true">${'ABCD'[i]}</span><span class="s9-bd-opt-band s9-mono">${escText(band)}</span><span class="s9-bd-opt-flag" data-flag hidden></span>`,
  {
    block: true,
    noArrow: true,
    act: 'bd-quiz-option',
    data: { band },
    className: 's9-bd-option',
    extra: 'data-state="" aria-pressed="false"',
  },
);

S9.bdQuiz = () => {
  const answer = '20m';
  const freq = '14.1';
  const options = ['40m', answer, '15m', '10m'];
  return `<div class="s9-bd-drill-body" data-bd-drill data-bd-answered="0" data-bd-correct="${answer}" data-bd-freq="${freq}">
    <div class="s9-bd-question" tabindex="-1">
      <span class="s9-bd-q-label s9-mono">WHICH BAND?</span>
      <p class="s9-bd-q-text">${escText(S9.BD_TEXT.drillQuestion)}</p>
      <div class="s9-bd-q-read"><b class="s9-mono" data-bd-q>${freq}</b><i>MHz</i></div>
      <span class="s9-bd-q-sub s9-mono">12 个常用波段 · 4 选 1</span>
    </div>
    <div class="s9-bd-drill-side">
      <div class="s9-bd-options" role="group" aria-label="选择波段">${options.map(S9.bdQuizOption).join('')}</div>
      <div class="s9-bd-drill-foot">
        <p class="s9-bd-feedback" data-bd-feedback data-tone="idle" aria-live="polite"><span data-bd-verdict>作答后显示判读</span></p>
        <div class="s9-bd-score" role="group" aria-label="本次会话成绩">
          <span><i>${escText(S9.BD_TEXT.correctLabel)}</i><b class="s9-mono" data-bd-correct-count>0</b></span>
          <span><i>${escText(S9.BD_TEXT.wrongLabel)}</i><b class="s9-mono" data-bd-wrong-count>0</b></span>
        </div>
        ${F.btn(S9.BD_TEXT.drillNext, { variant: 'outline', act: 'bd-quiz-next', noArrow: true })}
      </div>
    </div>
  </div>`;
};

/* ---------- 页面板 ---------- */
S9.B = S9.B || {};
S9.B.pg_bands = () => {
  const contract = S9.routeDataContract('/bands', 'propagation');
  const active = S9.BD_ACTIVE.length;
  const empty = S9.BD_EMPTY.length;
  const allocCount = S9.BD_ALLOC_COUNT;
  const satCount = S9.BD_SAT_COUNT;
  const fnCount = S9.BD_FOOTNOTES.length;
  const usageLegend = S9.BD_USAGE_ORDER.map((u) => `<span class="s9-bd-legend-item"><span class="s9-bd-usage" data-usage="${u}">${escText(S9.BD_USAGE[u].label)}</span><b class="s9-mono">${S9.BD_USAGE_COUNT[u]}</b></span>`).join('');

  const head = `<div class="s9-bd-head" ${S9.attrI(1)}>
    <div class="s9-bd-head-main">
      <span class="s9-bd-kicker s9-mono">SPECTRUM / ITU BAND LEDGER</span>
      <div class="s9-bd-title-row">
        <h2 class="s9-h s9-bd-title">${escText(S9.BD_TEXT.title)}</h2>
        <span class="s9-bd-title-en s9-mono">SPECTRUM ALLOCATION</span>
        <span class="s9-bd-count s9-mono">${S9.BD_BANDS.length} 带 · ${allocCount} 条业余划分 · ${satCount} 条卫星 · ${fnCount} 条脚注</span>
      </div>
      <p class="s9-bd-sub">${escText(S9.BD_TEXT.subtitle)}</p>
      <p class="s9-bd-scope">本页 = ${S9.BD_BANDS.length} 个 ITU 带号的波长与频率范围，加上其中 ${allocCount} 条业余业务 / 卫星业余业务划分与 ${fnCount} 条脚注。带 -1–4 与 12 没有业余划分，业余划分全部落在带 5–11（30 kHz–300 GHz）这 7 个连续带内。频率范围沿用《中华人民共和国无线电频率划分规定》原文；页尾「自测 3 题」与「相关主题」由路由外壳追加。</p>
      <div class="s9-bd-tags">${F.tag('静态 · 离线', { tone: 'accent' })}${F.tag('ITU 带号 -1–12', { tone: 'blue' })}${F.tag('原文照录')}</div>
    </div>
    <div class="s9-bd-head-side">
      ${S9.bdRuler()}
    </div>
  </div>
  <div class="s9-bd-readouts" ${S9.attrI(2)}>
    ${S9.bdReadout(S9.BD_BANDS.length, S9.BD_TEXT.band, '带号 -1–12')}
    ${S9.bdReadout(allocCount, S9.BD_TEXT.amateurBands, `${active} 带有划分`)}
    ${S9.bdReadout(satCount, S9.BD_TEXT.satelliteBands, '5 带有卫星')}
    ${S9.bdReadout(fnCount, S9.BD_TEXT.footnote, '原文照录')}
  </div>`;

  const legend = `<div class="s9-bd-legend">
    <span class="s9-bd-legend-sat">${F.iconSvg('satellite', { className: 's9-ico-inline' })}${escText(S9.BD_TEXT.satelliteLegend)}</span>
    <span class="s9-bd-legend-usage"><i>${escText(S9.BD_TEXT.usageStatus)}</i>${usageLegend}</span>
  </div>`;

  const register = `${F.panel('', '', `
    ${legend}
    <div class="s9-bd-groups">${S9.BD_ACTIVE.map(S9.bdGroup).join('')}</div>
    <div class="s9-bd-panel-foot">${F.note('划分按带号 5 → 11 排列；每条划分的范围、使用状态、备注与脚注编号逐字照录 core。脚注原文只在首次引用处展开，后续引用点编号跳回首次注释。')}</div>
  `, { className: 's9-bd-register', attrs: `aria-label="01 划分正册" ${S9.attrI(3)}`, rawBody: true, tag: 'section', head: F.panelHead('01 划分正册 / ALLOCATION REGISTER', `${active} 带 · ${allocCount} 条 · 卫星 ${satCount} 条`) })}`;

  const emptyPanel = `${F.panel('', '', `
    <p class="s9-bd-section-intro">这 ${empty} 个带没有业余业务频段划分。带号、波长与频段数据照录原文，不以空白代替；带 12 仍属微波。</p>
    <div class="s9-bd-etable" role="table" aria-label="无业余业务划分的 7 个带">
      <div class="s9-bd-ehead" role="row">
        <span role="columnheader">${escText(S9.BD_TEXT.ref)}</span>
        <span role="columnheader">${escText(S9.BD_TEXT.bandName)}</span>
        <span role="columnheader">${escText(S9.BD_TEXT.wavelength)}</span>
        <span role="columnheader">${escText(S9.BD_TEXT.freqName)}</span>
        <span role="columnheader">${escText(S9.BD_TEXT.freqRange)}</span>
        <span role="columnheader">业余划分</span>
      </div>
      ${S9.BD_EMPTY.map(S9.bdEmptyRow).join('')}
    </div>
    <div class="s9-bd-panel-foot">${F.note('空带不是加载失败：core 的 7 个空带 allocations 长度为 0；本页保留其全部带级字段，划分列写「无业余业务频段划分」。')}</div>
  `, { className: 's9-bd-empty', attrs: `aria-label="02 空带" ${S9.attrI(4)}`, rawBody: true, tag: 'section', head: F.panelHead('02 空带 / NO ALLOCATION', `${empty} 带 · 带 -1–4 与 12`) })}`;

  const fnPanel = `${F.panel('', '', `
    <p class="s9-bd-section-intro">完整原文已在上方首次引用处展开；本索引按 core 表顺序列出 ${fnCount} 条编号、首次出现的带与划分、被引用的次数，点编号跳回原文。</p>
    <div class="s9-bd-fnindex">${S9.BD_FOOTNOTES.map(S9.bdFnRow).join('')}</div>
    <div class="s9-bd-panel-foot">${F.note('首次引用按本页 5 → 11 的带序取第一条；引用次数按有效备注统计，合并备注计入继承它的行。24 条脚注全部在正文出现，没有未上页的编号。')}</div>
  `, { className: 's9-bd-fnpanel', attrs: `aria-label="03 脚注索引" ${S9.attrI(5)}`, rawBody: true, tag: 'section', head: F.panelHead('03 脚注索引 / NOTE INDEX', `${fnCount} 条 · 原文随首次引用`) })}`;

  const drill = `${F.panel('', '', `
    <p class="s9-bd-section-intro">${escText(S9.BD_TEXT.drillSub)}。给一个参考频率，从 4 个波段里选出它所属的波段；作答即判分，下一题重新抽取。成绩只保留在本次会话，刷新清零。</p>
    ${S9.bdQuiz()}
    <div class="s9-bd-panel-foot">${F.note('题库取 band_quiz.rs::BAND_POOL 的 12 个常用波段；干扰项为另外 3 个不重复波段，选项顺序每次重排。产品页不写 URL、不落盘。')}</div>
  `, { className: 's9-bd-drill', attrs: `aria-label="04 频率与波段换算" ${S9.attrI(6)}`, rawBody: true, tag: 'section', head: F.panelHead(S9.BD_TEXT.drillTitle + ' / BAND DRILL', '4 选 1 · 12 个常用波段') })}`;

  const after = `${F.panel('', '', `
    <div class="s9-bd-after-body">
      <div class="s9-bd-after-cell">
        <div class="s9-bd-after-head"><span class="s9-bd-after-no s9-mono">01</span><span class="s9-bd-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-bd-after-figure"><span class="s9-bd-after-num">3</span><span class="s9-bd-after-unit s9-mono">题</span></div>
        <h3>自测 3 题</h3>
        <p class="s9-note">按 /bands → 频率 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-bd-after-cell">
        <div class="s9-bd-after-head"><span class="s9-bd-after-no s9-mono">02</span><span class="s9-bd-after-flag s9-mono">静态登记</span></div>
        <div class="s9-bd-after-topics">${['常用频率', '波段规划', '传播与电离层'].map((t) => F.tag(t)).join('')}</div>
        <h3>相关主题</h3>
        <p class="s9-note">三条相关主题由 core::related::RELATED 登记；跳转后离开本页。本板只标位置与顺序，不复制目标页内容。</p>
      </div>
      <div class="s9-bd-after-cell">
        <div class="s9-bd-after-head"><span class="s9-bd-after-no s9-mono">03</span><span class="s9-bd-after-flag s9-mono">页面内</span></div>
        <h3>溯源</h3>
        <p class="s9-bd-source">依据《中华人民共和国无线电频率划分规定》，2026-10 核对。</p>
        <p class="s9-note">溯源行属于本页；上方两块由路由外壳追加。页脚不复制条文，也不画假按钮。</p>
      </div>
    </div>
  `, { className: 's9-bd-after', attrs: `aria-label="05 页尾" ${S9.attrI(7)}`, rawBody: true, tag: 'section', head: F.panelHead('05 页尾 / AFTER', '路由外壳 · 行为不变') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['空带（带 -1–4、12）', '划分列写「— 无业余业务频段划分」；带级字段照常显示', '不补 0 条'],
    ['空备注（47-47.2GHz 等）', '备注格写「—」；不展开脚注块，不伪造说明', '原文为空'],
    ['合并备注（146-148MHz）', '写「同上 · CHN42、2米业余波段」；不再重复展开 CHN42 原文', '继承上一条'],
    ['卫星划分（24 条）', '卫星图标 + 「卫星」文字，aria-label「卫星业余业务」；不只靠图标', '三通道'],
    ['脚注跳转', '点编号滚到首次注释并高亮 1.6s；后续引用跳回同一条', '同一目标'],
    ['多条脚注（5.64 / 5.67A / 5.67B）', '三条原文按 core 顺序堆叠；每条带编号，可单独定位', '不合并原文'],
    ['测验未答', '4 个选项可点；反馈区显示「作答后显示判读」', 'aria-live'],
    ['测验答对', '所选筹码绿色，反馈「正确！」；正确计数 +1', '不可改选'],
    ['测验答错', '所选红色、正确项绿色，反馈「正确答案：xx」；错误计数 +1', '不可改选'],
    ['下一题 / 刷新', '清空选项状态与反馈，保留本次计数；刷新后计数归零', '不落盘'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('不') || n.includes('空') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：14 个带、40 条划分、24 条脚注都是编译期常量，单测钉住脚注引用全部可解析。', { tone: 'info' })}
      <div class="s9-bd-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空带、空备注与空成绩都不补 0、不补示例；测验计数只存在内存。')}
    `, { className: 's9-bd-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-bd-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-bd-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-bd-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1100px', '页头左文右谱；4 项读数一行；01 每条划分三列（范围 / 状态 / 备注），脚注原文在备注下展开；02 六列；03 两列索引；04 左题右选项；05 三格。')}
      ${layoutCard('平板', 'blue', '721–1099px', '页头纵排，谱整宽；读数一行；01 划分三列但右侧备注变窄，长脚注仍整行；02 六列压紧；03 两列；04 左题右选项；05 两格 + 溯源。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、谱整宽；读数 2×2；01 每条划分两行（范围 + 状态，备注整行），脚注原文整行；02 每带两行；03 单列；04 题与选项上下；05 单列。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：14 格谱、40 条划分、24 条索引、4 个选项；不折行、不横向滚，长频段串用等宽字换行。')}
    </div>
    <div class="s9-bd-layouts-foot">${F.note('本页只有一套版式：带级总账 + 划分正册 + 脚注索引；窄屏不另写一套卡片，避免旧页桌面表格与手机卡片两套结构各说一套。')}</div>
  `, { className: 's9-bd-layouts-panel', rawBody: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-bd-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('14 个带号'), '带号 / 名称 / 波长 / 频段名称 / 缩写 / 频段范围 / 微波标记', 'ham_web_core::bands::BANDS', F.badge('静态数据', 'accent')],
          [F.mono('40 条业余划分'), '范围 / 使用状态 / 卫星 / 备注（含合并）', 'BANDS[].allocations', F.badge('静态数据', 'accent')],
          [F.mono('24 条脚注'), '编号 + 原文（2023-07-01 施行版）', 'FOOTNOTES', F.badge('静态数据', 'accent')],
          [F.mono('卫星 24 条'), '由 AMATEUR_SATELLITE_RANGES_MHZ 派生', 'allocation::is_satellite / satellite_count', F.badge('派生')],
          [F.mono('使用状态计数'), `专用 ${S9.BD_USAGE_COUNT.exclusive} / 唯一主要 ${S9.BD_USAGE_COUNT.sole} / 主要 ${S9.BD_USAGE_COUNT.primary} / 次要 ${S9.BD_USAGE_COUNT.secondary}`, '按 40 条划分派生', F.badge('派生')],
          [F.mono('首次引用索引'), '24 条脚注的首见带号 / 划分 / 引用次数', '本页按 5 → 11 带序派生', F.badge('派生')],
          [F.mono('带内位置轨'), '每条划分在带内对数刻度的中点', 'parse_range_mhz 同款解析', F.badge('呈现派生')],
          [F.mono('换算题库'), '12 个常用波段 + 4 选 1 干扰项', 'pages/bands/band_quiz.rs::BAND_POOL', F.badge('页面常量')],
          [F.mono('测验成绩'), '本次会话正确 / 错误计数', '页面内存', F.badge('不落盘')],
          [F.mono('页尾自测'), '/bands → 频率，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可为空')],
          [F.mono('相关主题'), '常用频率 / 波段规划 / 传播与电离层', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '14 个带各 1 条入索引', 'core::search', F.badge('外壳能力')],
          [F.mono('多语言'), '中文原文经 kt_tracked 挂知识库词典（en / es）', 'data::use_knowledge_i18n()', F.badge('译文层')],
          [F.mono('空态策略'), '空带 / 空备注 / 空成绩各有明确文案，不补 0', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '不写 URL / 不落盘 / 不发请求', '页面只读', F.badge('只读')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note('带号、波长、频段与划分是 core 的编译期表；十进位谱、带内位置轨、首次引用与计数是呈现派生，不改写任何读数。')}
  `, { className: 's9-bd-contract', rawBody: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-bd-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 十进位谱 + 读数）→ 01 划分正册 → 02 空带 → 03 脚注索引 → 04 换算 → 05 页尾 → 状态 / 版式 / 契约'],
          ['组件规范', 'F.panel · F.panelHead · F.btn · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${S9.BD_BANDS.length} 带 + ${allocCount} 条划分 + ${fnCount} 条脚注 + 12 个换算波段；无搜索 / 筛选 / 收藏 / 导出 / 历史记录。`],
          ['相邻页面', '/frequencies 常用频率；/bandplan 波段规划；/propagation 传播与电离层。本页只做带号 / 划分账本与换算。'],
          ['覆盖路由', '/bands · 见 s9-console-page-coverage.md'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-bd-family', rawBody: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-INDEX', 'index 族 · 静态速查表 + 4 选 1 练习') })}`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-bd-page">
    ${head}
    ${register}
    ${emptyPanel}
    ${fnPanel}
    ${drill}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${family}
  </div>`;
};
