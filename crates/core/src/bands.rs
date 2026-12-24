//! 频谱波段划分表：各波段的波长/频率范围，以及其中的业余业务、卫星业余业务频段划分与脚注。
//!
//! 约定：频率范围均含下限、不含上限（半开区间 `[下, 上)`，如 `7-7.1MHz` 含 7.000 不含 7.100）；
//! C = λf = 3×10⁸ m/s。

/// 业余业务在该频段的使用状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Usage {
  /// 专用
  Exclusive,
  /// 唯一主要
  SolePrimary,
  /// 主要
  Primary,
  /// 次要
  Secondary,
}

impl Usage {
  pub const ALL: [Self; 4] = [
    Self::Exclusive,
    Self::SolePrimary,
    Self::Primary,
    Self::Secondary,
  ];

  /// 界面词条 key（`data/i18n/{zh,en,es}/knowledge.json`）。
  ///
  /// 界面必须走这条：使用状态要在 en / es 界面上显示，硬编码中文是 i18n 检查器扫不到的漏网。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Exclusive => "knowledge.usage-exclusive",
      Self::SolePrimary => "knowledge.usage-sole-primary",
      Self::Primary => "knowledge.usage-primary",
      Self::Secondary => "knowledge.usage-secondary",
    }
  }

  /// 中文口径的使用状态。
  ///
  /// 只给**非界面**用途：`/api/v1/bands` 的 JSON 字段与日志。界面请用 [`Self::key`]。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::Exclusive => "专用",
      Self::SolePrimary => "唯一主要",
      Self::Primary => "主要",
      Self::Secondary => "次要",
    }
  }

  /// 页面 `data-usage` 用的机器标识（与 [`Self::ALL`] 顺序一致）。
  #[must_use]
  pub const fn slug(self) -> &'static str {
    match self {
      Self::Exclusive => "exclusive",
      Self::SolePrimary => "sole",
      Self::Primary => "primary",
      Self::Secondary => "secondary",
    }
  }
}

/// 备注中的一段：普通文本或脚注编号（见 [`FOOTNOTES`]）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Note {
  Text(&'static str),
  Ref(&'static str),
}

/// 备注单元格。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Remark {
  Empty,
  Notes(&'static [Note]),
  /// 与上一行的备注合并（表格中为纵向合并单元格）。
  MergedAbove,
}

/// 一条业余业务 / 卫星业余业务频段划分。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Allocation {
  pub range: &'static str,
  pub usage: Usage,
  pub remark: Remark,
}

impl Allocation {
  /// 该频段是否也供卫星业余业务使用。
  ///
  /// 由 [`is_satellite_range`] 依据 ITU 表内划分与脚注 5.282 的**唯一频率来源**
  /// [`AMATEUR_SATELLITE_RANGES_MHZ`] 派生，不再逐条手工标注，避免维护出错。
  #[must_use]
  pub fn is_satellite(&self) -> bool {
    is_satellite_range(self.range)
  }
}

/// 一个波段（带号）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Band {
  pub number: i8,
  pub name: &'static str,
  pub wavelength: &'static str,
  pub freq_name: &'static str,
  pub freq_abbr: &'static str,
  pub freq_range: &'static str,
  /// 属于「微波」范围（分米波 ~ 丝米波）。
  pub microwave: bool,
  pub allocations: &'static [Allocation],
}

impl Band {
  /// 表格中占用的行数（无划分时占 1 行）。
  #[must_use]
  pub fn rows(&self) -> usize {
    self.allocations.len().max(1)
  }

  /// 第 `i` 条划分的备注单元格需要纵向合并的行数；被上一行合并时返回 `None`。
  #[must_use]
  pub fn remark_span(&self, i: usize) -> Option<usize> {
    let list = self.allocations;
    if list.get(i)?.remark == Remark::MergedAbove {
      return None;
    }
    let merged = list[i + 1..]
      .iter()
      .take_while(|a| a.remark == Remark::MergedAbove)
      .count();
    Some(1 + merged)
  }

  /// 第 `i` 条划分实际对应的备注（合并单元格会向上查找）。
  #[must_use]
  pub fn remark_for(&self, i: usize) -> &'static [Note] {
    self.allocations[..=i.min(self.allocations.len().saturating_sub(1))]
      .iter()
      .rev()
      .find_map(|a| match a.remark {
        Remark::MergedAbove => None,
        Remark::Empty => Some(&[][..]),
        Remark::Notes(n) => Some(n),
      })
      .unwrap_or(&[])
  }

  /// 本带内带卫星业余业务标记的划分条数（零条表示该带没有卫星业余划分）。
  #[must_use]
  pub fn satellite_allocation_count(&self) -> usize {
    self.allocations.iter().filter(|a| a.is_satellite()).count()
  }
}

/// 脚注。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Footnote {
  pub code: &'static str,
  pub text: &'static str,
}

use Note::{Ref, Text};
use Usage::{Exclusive, Primary, Secondary, SolePrimary};

const fn a(range: &'static str, usage: Usage, remark: Remark) -> Allocation {
  Allocation {
    range,
    usage,
    remark,
  }
}

const fn n(notes: &'static [Note]) -> Remark {
  Remark::Notes(notes)
}

const E: Remark = Remark::Empty;
const MERGED: Remark = Remark::MergedAbove;

const fn band(
  number: i8,
  name: &'static str,
  wavelength: &'static str,
  (freq_name, freq_abbr): (&'static str, &'static str),
  freq_range: &'static str,
  allocations: &'static [Allocation],
) -> Band {
  Band {
    number,
    name,
    wavelength,
    freq_name,
    freq_abbr,
    freq_range,
    microwave: false,
    allocations,
  }
}

const fn microwave(b: Band) -> Band {
  Band {
    microwave: true,
    ..b
  }
}

pub const BANDS: &[Band] = &[
  band(
    -1,
    "至长波/千兆米波",
    "10000-1000Mm",
    ("至低频", "TLF"),
    "0.03-0.3Hz",
    &[],
  ),
  band(
    0,
    "至长波/百兆米波",
    "1000-100Mm",
    ("至低频", "TLF"),
    "0.3-3Hz",
    &[],
  ),
  band(1, "极长波", "100-10Mm", ("极低频", "ELF"), "3-30 Hz", &[]),
  band(2, "超长波", "10-1Mm", ("超低频", "SLF"), "30-300 Hz", &[]),
  band(
    3,
    "特长波",
    "1000-100km",
    ("特低频", "ULF"),
    "300-3000 Hz",
    &[],
  ),
  band(4, "甚长波", "100-10km", ("甚低频", "VLF"), "3-30 kHz", &[]),
  band(
    5,
    "长波",
    "10km-1km",
    ("低频", "LF"),
    "30-300 kHz",
    &[a(
      "135.7-137.8kHz",
      Secondary,
      n(&[Ref("5.64"), Ref("5.67A"), Ref("5.67B")]),
    )],
  ),
  band(
    6,
    "中波",
    "1000-100m",
    ("中频", "MF"),
    "300-3000 kHz",
    &[a(
      "1800-2000kHz",
      Primary,
      n(&[Ref("5.97"), Text("160米业余波段")]),
    )],
  ),
  band(
    7,
    "短波",
    "100-10m",
    ("高频", "HF"),
    "3-30 MHz",
    &[
      a(
        "3.5-3.9MHz",
        Primary,
        n(&[Ref("CHN4"), Text("80米业余波段")]),
      ),
      a(
        "5.3515-5.3665MHz",
        Secondary,
        n(&[Ref("5.133B"), Ref("CHN4")]),
      ),
      a("7-7.1MHz", Exclusive, n(&[Text("40米业余波段")])),
      a(
        "7.1-7.2MHz",
        Primary,
        n(&[Ref("5.141B"), Text("40米业余波段")]),
      ),
      a(
        "10.1-10.15MHz",
        Secondary,
        n(&[Ref("CHN4"), Text("WARC频段；不能用于通话")]),
      ),
      a("14-14.25MHz", Exclusive, n(&[Text("20米业余波段")])),
      a(
        "14.25-14.35MHz",
        Primary,
        n(&[Ref("5.152"), Ref("CHN4"), Text("20米业余波段")]),
      ),
      a(
        "18.068-18.168MHz",
        Primary,
        n(&[Ref("CHN4"), Text("WARC频段")]),
      ),
      a("21-21.45MHz", Exclusive, n(&[Text("15米业余波段")])),
      a(
        "24.89-24.99MHz",
        Primary,
        n(&[Ref("CHN4"), Text("WARC频段")]),
      ),
      a(
        "28-29.7MHz",
        Exclusive,
        n(&[Ref("CHN7"), Text("10米业余波段")]),
      ),
    ],
  ),
  band(
    8,
    "米波/超短波",
    "10-1m",
    ("甚高频", "VHF"),
    "30-300 MHz",
    &[
      a(
        "50-54MHz",
        Primary,
        n(&[Ref("5.162A"), Ref("CHN4"), Ref("CHN8"), Text("6米业余波段")]),
      ),
      a(
        "144-146MHz",
        SolePrimary,
        n(&[Ref("CHN42"), Text("2米业余波段")]),
      ),
      a("146-148MHz", Primary, MERGED),
    ],
  ),
  microwave(band(
    9,
    "分米波",
    "10-1dm",
    ("特高频", "UHF"),
    "300-3000 MHz",
    &[
      a(
        "430-440MHz",
        Secondary,
        n(&[Ref("5.282"), Text("0.7米业余波段")]),
      ),
      a("1240-1260MHz", Secondary, n(&[Ref("5.332")])),
      a("1260-1300MHz", Secondary, n(&[Ref("5.282"), Ref("5.335A")])),
      a(
        "2300-2450MHz",
        Secondary,
        n(&[Ref("5.150"), Ref("5.282"), Ref("CHN28")]),
      ),
    ],
  )),
  microwave(band(
    10,
    "厘米波",
    "10-1cm",
    ("超高频", "SHF"),
    "3-30 GHz",
    &[
      a("3.3-3.4GHz", Secondary, n(&[Ref("5.149"), Ref("CHN12")])),
      a("3.4-3.5GHz", Secondary, n(&[Ref("5.282"), Ref("CHN18")])),
      a("5.65-5.725GHz", Secondary, n(&[Ref("5.282")])),
      a("5.725-5.83GHz", Secondary, n(&[Ref("5.150")])),
      a(
        "5.83-5.85GHz",
        Secondary,
        n(&[Ref("5.150"), Text("空对地")]),
      ),
      a("10-10.4GHz", Secondary, n(&[Ref("5.479"), Ref("5.474D")])),
      a("10.4-10.45GHz", Secondary, E),
      a("10.45-10.5GHz", Secondary, E),
      a("24-24.05GHz", Primary, n(&[Ref("5.150")])),
      a("24.05-24.25GHz", Secondary, n(&[Ref("5.150")])),
    ],
  )),
  microwave(band(
    11,
    "毫米波",
    "10-1mm",
    ("极高频", "EHF"),
    "30-300 GHz",
    &[
      a("47-47.2GHz", Exclusive, E),
      a("76-77.5GHz", Secondary, n(&[Ref("5.149")])),
      a("77.5-78GHz", Primary, n(&[Ref("5.149")])),
      a("78-79GHz", Secondary, n(&[Ref("5.149"), Ref("5.560")])),
      a("79-81GHz", Secondary, n(&[Ref("5.149")])),
      a("122.25-123GHz", Secondary, n(&[Ref("5.138")])),
      a("134-136GHz", SolePrimary, E),
      a("136-141GHz", Secondary, n(&[Ref("5.149")])),
      a("241-248GHz", Secondary, n(&[Ref("5.138"), Ref("5.149")])),
      a("248-250GHz", SolePrimary, n(&[Ref("5.149"), Ref("CHN12")])),
    ],
  )),
  microwave(band(
    12,
    "丝米波/亚毫米波",
    "10-1dmm",
    ("至高频", "THF"),
    "300-3000 GHz",
    &[],
  )),
];

/// 脚注原文摘自《中华人民共和国无线电频率划分规定》（2023-07-01 施行）中国内地一栏。
pub const FOOTNOTES: &[Footnote] = &[
  Footnote {
    code: "5.64",
    text: "固定业务电台在划分给该业务的90kHz与160kHz（在1区为148.5kHz）之间频段内和水上移动业务电台在划分给该业务的110kHz与160kHz（在1区为148.5kHz）之间频段内，只准使用A1A或F1B、A2C、A3C、F1C或F3C类发射。水上移动业务电台在110kHz与160kHz（1区为148.5kHz）之间频段内，例外地也可准予使用J2B或J7B类发射。",
  },
  Footnote {
    code: "5.67A",
    text: "使用135.7-137.8kHz频段内频率的业余业务台站，其最大辐射功率不得超过1瓦（e.i.r.p.），且不应对在第5.67款所列国家内运行的无线电导航业务台站造成有害干扰。（WRC-07）",
  },
  Footnote {
    code: "5.67B",
    text: "在阿尔及利亚、埃及、伊拉克、黎巴嫩、阿拉伯叙利亚共和国、苏丹、南苏丹和突尼斯，135.7-137.8kHz频段的使用限于固定和水上移动业务。在上述国家，业余业务不得使用135.7-137.8kHz频段，授权此类使用的国家应将此考虑在内。（WRC-19）",
  },
  Footnote {
    code: "5.97",
    text: "在3区，罗兰系统工作在1850kHz或1950kHz上，其分别占用1825-1875kHz和1925-1975kHz频段。划分在1800-2000kHz频段内的其他业务，在不对工作在1850kHz和1950kHz的罗兰系统造成有害干扰的条件下，可以使用该频段内的任一频率。",
  },
  Footnote {
    code: "CHN4",
    text: "该频段可有限制地用于无线电定位业务，不得对其他业务产生有害干扰。（2001年）",
  },
  Footnote {
    code: "5.133B",
    text: "使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过15W（e.i.r.p.）。但是，在2区的墨西哥，使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过20W（e.i.r.p.）。在以下2区国家：安提瓜和巴布达、阿根廷、巴哈马、巴巴多斯、伯利兹、玻利维亚、巴西、智利、哥伦比亚、哥斯达黎加、古巴、多米尼加共和国、多米尼克、萨尔瓦多、厄瓜多尔、格林纳达、危地马拉、圭亚那、海地、洪都拉斯、牙买加、尼加拉瓜、巴拿马、巴拉圭、秘鲁、圣卢西亚、圣基茨和尼维斯、圣文森特和格林纳丁斯、苏里南、特立尼达和多巴哥、乌拉圭、委内瑞拉以及荷兰王国在2区的海外特别行政区和海外属地，使用5351.5-5366.5kHz频段的业余业务电台的最大辐射功率不得超过25W（e.i.r.p.）。（WRC-19）",
  },
  Footnote {
    code: "5.141B",
    text: "附加划分：在阿尔及利亚、沙特阿拉伯、澳大利亚、巴林、博茨瓦纳、文莱达鲁萨兰国、中国、科摩罗、韩国、迪戈加西亚岛、吉布提、埃及、阿拉伯联合国酋长国、厄立特里亚、几内亚、印度尼西亚、伊朗（伊斯兰共和国）、日本、约旦、科威特、利比亚、马里、摩洛哥、毛里塔尼亚、尼日尔、新西兰、阿曼、巴布亚新几内亚、卡塔尔、阿拉伯叙利亚共和国、朝鲜民主主义人民共和国、新加坡、苏丹、南苏丹、突尼斯、越南和也门，7100-7200kHz频段亦划分给作为主要业务的固定和除航空移动（R）以外的移动业务。（WRC-19）",
  },
  Footnote {
    code: "5.152",
    text: "附加划分：在亚美尼亚、阿塞拜疆、中国、科特迪瓦、俄罗斯、格鲁吉亚、伊朗、哈萨克斯坦、乌兹别克斯坦、吉尔吉斯斯坦、塔吉克斯坦、土库曼斯坦和乌克兰，14250-14350kHz频段以主要使用条件也划分给固定业务。固定业务电台的辐射功率不得超过24dBW。（WRC-03）",
  },
  Footnote {
    code: "CHN7",
    text: "31-35MHz频段可用于水上移动业务，为主要业务。其中33.0MHz可用于近海安全救助通信，其他业务不得对其产生有害干扰。27.5-29.7MHz频段内现有渔业电台可用至报废为止。29.7-39.5MHz频段内的其他频率可用于水上移动业务，在沿海各省、直辖市和自治区为主要业务，在其他地区为次要业务。（2010年）",
  },
  Footnote {
    code: "5.162A",
    text: "附加划分：在德国、奥地利、比利时、波斯尼亚和黑塞哥维那、中国、梵蒂冈、丹麦、西班牙、爱沙尼亚、俄罗斯联邦、芬兰、法国、爱尔兰、冰岛、意大利、拉托维亚、列支敦士登、立陶宛、卢森堡、北马其顿、摩纳哥、黑山、挪威、荷兰、波兰、葡萄牙、捷克共和国、英国、塞尔维亚、斯洛文尼亚、瑞典和瑞士，46-68MHz频段亦划分给作为次要业务的无线电定位业务。这项使用限定用于按照第217号决议（WRC-97）运行的风廓线雷达。（WRC-19）",
  },
  Footnote {
    code: "CHN8",
    text: "在不干扰广播业务条件下，48.5-72.5MHz、76-84MHz可用于固定、移动业务。（2001年）",
  },
  Footnote {
    code: "CHN42",
    text: "用于承担短期任务的空间操作业务（空对地）非对地静止系统使用137-148MHz频段前需征得相关部门同意。（2023年）",
  },
  Footnote {
    code: "5.282",
    text: "在435-438MHz，1260-1270MHz，2400-2450MHz，3400-3410MHz（仅限于2区和3区）和5650-5670MHz频段，卫星业余业务在对按频率划分表工作的其他业务不造成有害干扰的条件下可以使用（见5.43款）。主管部门在批准这种使用时，应确保一旦卫星业余业务电台的发射造成有害干扰时，立即根据25.11款的规定予以消除。卫星业余业务使用1260-1270MHz和5650-5670MHz频段仅限于地对空方向。",
  },
  Footnote {
    code: "5.332",
    text: "在1215-1260MHz频段，卫星地球探测业务和空间研究业务中的星载有源传感器不得对处于主要使用条件的无线电定位业务、卫星无线电导航业务和其他业务造成有害干扰。不能提出保护要求，或限制这些业务的操作或发展。（WRC-2000）",
  },
  Footnote {
    code: "5.335A",
    text: "在1260-1300MHz频段，卫星地球探测业务和空间研究业务中的星载有源传感器不得对脚注中处于主要使用条件的无线电定位业务和其他业务造成有害干扰，要求得到其保护，或限制其操作与发展。（WRC-2000）",
  },
  Footnote {
    code: "5.150",
    text: "下列频段：13553-13567kHz（中心频率为13560kHz），26957-27283kHz（中心频率为27120kHz），40.66-40.70MHz（中心频率为40.68MHz），902-928MHz（中心频率为915MHz）在2区，2400-2500MHz（中心频率为2450MHz），5725-5875MHz（中心频率为5800MHz），和24-24.25GHz（中心频率为24.125GHz），也指定给工业、科学和医疗（ISM）使用。在这些频段内工作的无线电通信业务必须承受由于这些应用可能产生的有害干扰。在这些频段内操作的ISM设备应遵守15.13款的规定。",
  },
  Footnote {
    code: "CHN28",
    text: "该频段引入的有关IMT应用的国际注脚，不改变移动业务在划分表中现有业务主次地位。同时，应尽快研究该频段已划分业务的应用模式、频率使用规划、业务间的兼容共存条件及协调程序。在此之前，IMT应用不投入实际部署使用，但在2300-2400MHz频段，IMT可在室内使用。（2010年）",
  },
  Footnote {
    code: "5.149",
    text: "在向已划分到下列频段的其它业务的电台进行指配时：13360-13410kHz，4950-4990MHz，102-109.5GHz，25550-25670kHz，4990-5000MHz，111.8-114.25GHz，37.5-38.25MHz，6650-6675.2MHz，128.33-128.59GHz，1区和3区的73-74.6MHz，10.6-10.68GHz，129.23-129.49GHz，1区的150.05-153MHz，14.47-14.5GHz，130-134GHz，322-328.6MHz，22.01-22.21GHz，136-148.5GHz，406.1-410MHz，22.21-22.5GHz，151.5-158.5GHz，1区和3区的608-614MHz，22.81-22.86GHz，168.59-168.93GHz，1330-1400MHz，23.07-23.12GHz，171.11-171.45GHz，1610.6-1613.8MHz，31.2-31.3GHz，172.31-172.65GHz，1660-1670MHz，1区和3区的31.5-31.8GHz，173.52-173.85GHz，1718.8-1722.2MHz，36.43-36.5GHz，195.75-196.15GHz，2655-2690MHz，42.5-43.5GHz，209-226GHz，3260-3267MHz，48.94-49.04GHz，241-250GHz，3332-3339MHz，76-86GHz，252-275GHz，3345.8-3352.5MHz，92-94GHz，4825-4835MHz，94.1-100GHz，敦促主管部门采用一切实际可行的措施保护射电天文业务免受有害干扰。星载电台或机载电台的发射对射电天文业务可能是特别严重的干扰源（见4.5和4.6款以及第29条）。（WRC-07）",
  },
  Footnote {
    code: "CHN12",
    text: "608-614MHz频段射电天文为主要业务，现用于北京密云区不老屯镇、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查；1330-1400MHz频段射电天文为主要业务，现用于北京怀柔区和密云区不老屯镇、上海佘山、云南昆明凤凰山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、新疆巴里坤县、云南普洱市景东县；1718.8-1722.2MHz频段射电天文为主要业务，现用于北京怀柔区和密云区不老屯镇，上海佘山、云南昆明凤凰山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；2655-2690MHz频段射电天文为主要业务，现用于北京怀柔区、江苏淮阴、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；3260-3267MHz、3332-3339MHz、3345.8-3352.5MHz频段射电天文为主要业务，现用于贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；4825-4835MHz、4950-4990MHz、4990-5000MHz频段射电天文为主要业务，现用于新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；6650-6675.2MHz频段射电天文为主要业务，现用于北京怀柔区、江苏南京紫金山、新疆乌鲁木齐南山地区、贵州省黔南州、内蒙古正镶白旗陶林宝拉格嘎查、新疆奇台县、云南普洱市景东县；14.47-14.50GHz频段射电天文为主要业务，现用于北京密云区不老屯镇、内蒙古正镶白旗陶林宝拉格嘎、新疆奇台县；22.01-22.21GHz、22.81-22.86GHz、23.07-23.12GHz频段射电天文为主要业务，现用于青海德令哈市、上海佘山、新疆乌鲁木齐南山地区、北京密云区不老屯镇、新疆奇台县；248-250GHz频段射电天文为主要业务，现用于青海德令哈市、西藏拉萨市当雄市羊八井镇、新疆奇台县。其他业务台站不得对上述射电天文业务台站产生有害干扰。（2023年修订）",
  },
  Footnote {
    code: "CHN18",
    text: "现有无线电定位业务应尽早移出1535-1544MHz、1545-1645.5MHz、1645.5-1660MHz、1850-1880MHz、2085-2120MHz、3400-3800MHz、5925-6425MHz、7500-8185MHz、14-15.35GHz频段，从2005年底起不能启用新设备，但现有设备可用至设备报废为止。（2001年）",
  },
  Footnote {
    code: "5.474D",
    text: "卫星地球探测业务（有源）台站不得对9200-9300MHz频段的水上无线电导航和无线电定位业务台站、9900-10000MHz频段内的无线电导航和无线电定位业务台站以及10.0-10.4GHz频段内的无线电定位业务台站产生有害干扰，亦不得要求这些台站提供保护。（WRC-15）",
  },
  Footnote {
    code: "5.479",
    text: "9975-10025MHz频段以次要使用条件也划分给卫星气象业务，供气象雷达使用。",
  },
  Footnote {
    code: "5.560",
    text: "在卫星地球探测业务和空间研究业务中，空间站雷达可按主要使用条件在78-79GHz频段内工作。",
  },
  Footnote {
    code: "5.138",
    text: "下列频段：6765-6795kHz（中心频率为6780kHz），433.05-434.79MHz（中心频率为433.92MHz），除5.280款所列国家以外的1区61-61.5GHz（中心频率为61.25GHz），122-123GHz（中心频率为122.5GHz），和244-246GHz（中心频率为245GHz）。指定给工业、科学和医疗（ISM）使用，但须经有关部门与那些无线电通信业务可能受到影响的主管部门达成协议后给予特别批准。援用本规定时，主管部门应考虑有关的ITU-R最新建议书。",
  },
];

/// 全部业余业务频段划分条数。
#[must_use]
pub fn allocation_count() -> usize {
  BANDS.iter().map(|b| b.allocations.len()).sum()
}

/// 四档使用状态在全部划分里的条数，顺序与 [`Usage::ALL`] 一致。
#[must_use]
pub fn usage_counts() -> [usize; 4] {
  let mut counts = [0_usize; 4];
  for band in BANDS {
    for allocation in band.allocations {
      let index = match allocation.usage {
        Usage::Exclusive => 0,
        Usage::SolePrimary => 1,
        Usage::Primary => 2,
        Usage::Secondary => 3,
      };
      counts[index] += 1;
    }
  }
  counts
}

/// 有业余业务划分的带数。
#[must_use]
pub fn active_band_count() -> usize {
  active_bands().count()
}

/// 有业余业务划分的带（保持 [`BANDS`] 顺序）。
pub fn active_bands() -> impl Iterator<Item = &'static Band> {
  BANDS.iter().filter(|b| !b.allocations.is_empty())
}

/// 没有业余业务划分的带（保持 [`BANDS`] 顺序）。
pub fn empty_bands() -> impl Iterator<Item = &'static Band> {
  BANDS.iter().filter(|b| b.allocations.is_empty())
}

/// 至少有一条卫星业余业务划分的带数。
#[must_use]
pub fn satellite_band_count() -> usize {
  BANDS
    .iter()
    .filter(|b| b.allocations.iter().any(Allocation::is_satellite))
    .count()
}

/// 微波带的带号范围（首尾带号）。
#[must_use]
pub fn microwave_band_span() -> Option<(i8, i8)> {
  let first = BANDS.iter().find(|b| b.microwave)?.number;
  let last = BANDS.iter().rev().find(|b| b.microwave)?.number;
  Some((first, last))
}

/// 脚注在正册里的首次出现位置。
///
/// 带序取 [`BANDS`] 顺序，带内按划分顺序；合并备注按 [`Band::remark_for`] 继承上一行，
/// 与「同上」单元格读到的编号一致。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FootnoteFirst {
  /// 在 [`BANDS`] 里的下标。
  pub band_index: usize,
  /// 带号（如 `7`）。
  pub band_number: i8,
  /// 在该带 `allocations` 里的下标。
  pub allocation_index: usize,
  /// 首次引用它的划分范围原文。
  pub range: &'static str,
}

/// 某条脚注首次被引用的带与划分。
#[must_use]
pub fn footnote_first(code: &str) -> Option<FootnoteFirst> {
  for (band_index, band) in BANDS.iter().enumerate() {
    for allocation_index in 0..band.allocations.len() {
      let hit = band
        .remark_for(allocation_index)
        .iter()
        .any(|note| matches!(note, Note::Ref(c) if *c == code));
      if hit {
        return Some(FootnoteFirst {
          band_index,
          band_number: band.number,
          allocation_index,
          range: band.allocations[allocation_index].range,
        });
      }
    }
  }
  None
}

/// 某条脚注在全部有效备注里被引用的次数（合并备注计入继承它的行）。
#[must_use]
pub fn footnote_ref_count(code: &str) -> usize {
  BANDS
    .iter()
    .map(|band| {
      (0..band.allocations.len())
        .map(|i| {
          band
            .remark_for(i)
            .iter()
            .filter(|note| matches!(note, Note::Ref(c) if *c == code))
            .count()
        })
        .sum::<usize>()
    })
    .sum()
}

/// 可供卫星业余业务使用的频段条数。
#[must_use]
pub fn satellite_count() -> usize {
  BANDS
    .iter()
    .flat_map(|b| b.allocations)
    .filter(|a| a.is_satellite())
    .count()
}

/// 解析划分条目里的频率范围为 MHz 区间（半开 `[低, 高)`）。
///
/// 支持 `kHz` / `MHz` / `GHz` 后缀，如 `135.7-137.8kHz`、`18.068-18.168MHz`、`47-47.2GHz`。
#[must_use]
pub fn parse_range_mhz(range: &str) -> Option<(f64, f64)> {
  let (body, scale) = if let Some(s) = range.strip_suffix("kHz") {
    (s, 1e-3)
  } else if let Some(s) = range.strip_suffix("MHz") {
    (s, 1.0)
  } else {
    (range.strip_suffix("GHz")?, 1e3)
  };
  let (lo, hi) = body.split_once('-')?;
  let lo = lo.trim().parse::<f64>().ok()? * scale;
  let hi = hi.trim().parse::<f64>().ok()? * scale;
  Some((lo, hi))
}

/// 卫星业余业务可用的频率范围（MHz，半开区间）——ITU 表内划分与脚注 5.282。
///
/// 这是「某频段能否用于卫星业余业务」的**唯一事实来源**：[`Allocation::is_satellite`]
/// 与 [`satellite_count`] 都由它派生，不再逐条手工标注。
pub const AMATEUR_SATELLITE_RANGES_MHZ: &[(f64, f64)] = &[
  // 短波（表内业余卫星业务划分）
  (7.0, 7.1),
  (14.0, 14.25),
  (18.068, 18.168),
  (21.0, 21.45),
  (24.89, 24.99),
  (28.0, 29.7),
  // 2m
  (144.0, 146.0),
  // 脚注 5.282：435-438 / 1260-1270 / 2400-2450 / 3400-3410 / 5650-5670
  (435.0, 438.0),
  (1260.0, 1270.0),
  (2400.0, 2450.0),
  (3400.0, 3410.0),
  (5650.0, 5670.0),
  // 厘米波 / 毫米波（表内划分）
  (5830.0, 5850.0),
  (10450.0, 10500.0),
  (24000.0, 24050.0),
  (47000.0, 47200.0),
  (76000.0, 81000.0),
  (134000.0, 141000.0),
  (241000.0, 250000.0),
];

/// 判断某划分频率范围是否与卫星业余业务频段重叠。
#[must_use]
pub fn is_satellite_range(range: &str) -> bool {
  parse_range_mhz(range).is_some_and(|r| {
    AMATEUR_SATELLITE_RANGES_MHZ
      .iter()
      .any(|&s| r.0 < s.1 && s.0 < r.1)
  })
}

/// 带范围原文拆出的上下限标签（保留原单位，不换算）。
///
/// 如 `30-300 kHz` → (`30 kHz`, `300 kHz`)，`30-3000 GHz` → (`30 GHz`, `3000 GHz`)；
/// 用于页头十进制谱的说明，不是数值计算。
#[must_use]
pub fn band_range_labels(range: &str) -> Option<(String, String)> {
  let (lo, hi) = range.trim().split_once('-')?;
  let lo = lo.trim();
  let hi = hi.trim();
  let digits: String = hi
    .chars()
    .take_while(|c| c.is_ascii_digit() || *c == '.')
    .collect();
  let unit = hi[digits.len()..].trim();
  if lo.is_empty() || digits.is_empty() || unit.is_empty() {
    return None;
  }
  Some((format!("{lo} {unit}"), format!("{digits} {unit}")))
}

/// 解析带范围 / 划分范围原文为 MHz 区间（半开 `[低, 高)`）。
///
/// 与 [`parse_range_mhz`] 的区别：接受 `Hz` 与数字、单位之间的空格（带范围原文如
/// `30-300 kHz`、`0.03-0.3Hz`），供十进制谱与带内位置轨共用。
#[must_use]
pub fn parse_band_span_mhz(text: &str) -> Option<(f64, f64)> {
  let text = text.trim();
  let (body, scale) = if let Some(s) = text.strip_suffix("GHz") {
    (s, 1e3)
  } else if let Some(s) = text.strip_suffix("MHz") {
    (s, 1.0)
  } else if let Some(s) = text.strip_suffix("kHz") {
    (s, 1e-3)
  } else {
    (text.strip_suffix("Hz")?, 1e-6)
  };
  let (lo, hi) = body.split_once('-')?;
  let lo = lo.trim().parse::<f64>().ok()? * scale;
  let hi = hi.trim().parse::<f64>().ok()? * scale;
  (hi > lo).then_some((lo, hi))
}

/// 划分在所属带内的对数刻度中点百分比（1–99，只做扫读）。
///
/// 带范围与划分范围都先经 [`parse_band_span_mhz`] 统一换算成 MHz 再比较；无法解析时退回 50。
#[must_use]
pub fn band_position_pct(band: &Band, range: &str) -> f64 {
  let Some((blo, bhi)) = parse_band_span_mhz(band.freq_range) else {
    return 50.0;
  };
  let Some((ilo, ihi)) = parse_band_span_mhz(range) else {
    return 50.0;
  };
  if blo <= 0.0 || ilo <= 0.0 {
    return 50.0;
  }
  let lo = blo.log10();
  let hi = bhi.log10();
  if hi <= lo {
    return 50.0;
  }
  let mid = (ilo.log10() + ihi.log10()) / 2.0;
  let pct = (mid - lo) / (hi - lo) * 100.0;
  pct.clamp(1.0, 99.0)
}

/// 页头十进制谱的起点频率（Hz）。
pub const DECADE_RULER_LO_HZ: f64 = 0.03;

/// 页头十进制谱的终点频率（Hz，3 THz）。
pub const DECADE_RULER_HI_HZ: f64 = 3.0e12;

/// 十进制谱的五个刻度（标签, 频率 Hz），按频率升序。
pub const DECADE_TICKS: &[(&str, f64)] = &[
  ("0.03 Hz", DECADE_RULER_LO_HZ),
  ("1 kHz", 1e3),
  ("1 MHz", 1e6),
  ("1 GHz", 1e9),
  ("3 THz", DECADE_RULER_HI_HZ),
];

/// 某个频率在页头十进制谱上的百分比位置（对数刻度）。
#[must_use]
pub fn decade_tick_pct(hz: f64) -> f64 {
  if hz <= 0.0 {
    return 0.0;
  }
  let lo = DECADE_RULER_LO_HZ.log10();
  let hi = DECADE_RULER_HI_HZ.log10();
  let pct = (hz.log10() - lo) / (hi - lo) * 100.0;
  pct.clamp(0.0, 100.0)
}

/// 频率 ↔ 波段换算练习的 12 个常用波段（波段名, 参考频率 MHz）。
///
/// 两套皮肤共用：像素风小测与现代风 04 换算台都从这里抽题，避免两处各自维护名单。
pub const BAND_QUIZ_POOL: &[(&str, f64)] = &[
  ("160m", 1.8),
  ("80m", 3.6),
  ("40m", 7.1),
  ("30m", 10.1),
  ("20m", 14.1),
  ("17m", 18.1),
  ("15m", 21.1),
  ("12m", 24.9),
  ("10m", 28.4),
  ("6m", 50.1),
  ("2m", 144.1),
  ("70cm", 432.0),
];

/// 微波波段在表格中占用的总行数。
#[must_use]
pub fn microwave_rows() -> usize {
  BANDS.iter().filter(|b| b.microwave).map(Band::rows).sum()
}

/// 常用业余波段的数字边界（MHz，半开区间 `[下, 上)`），供
/// [`crate::frequencies::band_of`] 等复用。
///
/// 边界按中国（ITU 三区）口径：80m 到 3.9、40m 到 7.2、17m 从 18.068 起。
/// 这是这些边界在**全站的唯一事实来源**——`band_of`、波段规划、日志体检与 CHIRP 导出
/// 都据此判断，避免历史上「一处写二区值、另一处写三区值」造成的漂移（见
/// `knowledge_consistency::amateur_band_edges_are_single_source`）。
///
/// 另含 2023 年后开放的 LF / MF 段：2200 m（135.7–137.8 kHz）与 630 m（472–479 kHz）。
/// 本表只回答「这个频率属于哪个业余波段」，**不回答「本地能不能发射」**：这两段并非
/// 所有国家都可操作，可用的 e.i.r.p. 另有 ITU 脚注限制（5.67A ≤1 W，见 `/compliance`
/// 与 `license_compliance`）。日志体检因此只把它们当「业余波段内」而不是「本地合法」。
pub const AMATEUR_BAND_EDGES: &[(&str, f64, f64)] = &[
  ("2200m", 0.1357, 0.1378),
  ("630m", 0.472, 0.479),
  ("160m", 1.8, 2.0),
  ("80m", 3.5, 3.9),
  ("60m", 5.3515, 5.3665),
  ("40m", 7.0, 7.2),
  ("30m", 10.1, 10.15),
  ("20m", 14.0, 14.35),
  ("17m", 18.068, 18.168),
  ("15m", 21.0, 21.45),
  ("12m", 24.89, 24.99),
  ("10m", 28.0, 29.7),
  ("6m", 50.0, 54.0),
  ("2m", 144.0, 148.0),
  ("70cm", 430.0, 440.0),
];

/// 波段排序键：按 [`AMATEUR_BAND_EDGES`] 的顺序（频率由低到高），未知波段排在最后。
///
/// 界面里列波段（筛选 chip、统计表）要用它而不是字符串字典序：字典序会把 `10m` 排在
/// `160m` 前面，而 `band_of` 出来的波段名正是这些短串。
#[must_use]
pub fn band_rank(name: &str) -> usize {
  AMATEUR_BAND_EDGES
    .iter()
    .position(|(band, _, _)| *band == name)
    .unwrap_or(usize::MAX)
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::*;

  fn refs() -> impl Iterator<Item = &'static str> {
    BANDS
      .iter()
      .flat_map(|b| b.allocations)
      .filter_map(|a| match a.remark {
        Remark::Notes(n) => Some(n),
        _ => None,
      })
      .flatten()
      .filter_map(|n| match n {
        Ref(code) => Some(*code),
        Text(_) => None,
      })
  }

  #[test]
  fn band_numbers_are_consecutive() {
    let nums: Vec<i8> = BANDS.iter().map(|b| b.number).collect();
    assert_eq!(nums, (-1..=12).collect::<Vec<_>>());
  }

  #[test]
  fn microwave_bands_are_contiguous() {
    let first = BANDS.iter().position(|b| b.microwave).unwrap();
    let last = BANDS.iter().rposition(|b| b.microwave).unwrap();
    assert!(BANDS[first..=last].iter().all(|b| b.microwave));
    assert_eq!(microwave_rows(), 4 + 10 + 10 + 1);
  }

  #[test]
  fn footnote_refs_resolve_and_all_used() {
    let codes: HashSet<_> = FOOTNOTES.iter().map(|f| f.code).collect();
    let used: HashSet<_> = refs().collect();
    assert_eq!(codes.len(), FOOTNOTES.len(), "duplicate footnote code");
    assert_eq!(used, codes);
  }

  #[test]
  fn merged_remarks_have_a_head() {
    for b in BANDS {
      if let Some(first) = b.allocations.first() {
        assert_ne!(first.remark, Remark::MergedAbove, "band {}", b.number);
      }
    }
  }

  #[test]
  fn remark_span_and_resolution() {
    let vhf = BANDS.iter().find(|b| b.number == 8).unwrap();
    assert_eq!(vhf.remark_span(0), Some(1));
    assert_eq!(vhf.remark_span(1), Some(2));
    assert_eq!(vhf.remark_span(2), None);
    assert_eq!(vhf.remark_for(2), &[Ref("CHN42"), Text("2米业余波段")]);
    let shf = BANDS.iter().find(|b| b.number == 10).unwrap();
    assert!(shf.remark_for(6).is_empty());
  }

  #[test]
  fn counts() {
    assert_eq!(allocation_count(), 1 + 1 + 11 + 3 + 4 + 10 + 10);
    // 按波段分组统计卫星业余业务划分：HF 6、VHF 1、UHF 3、SHF 5、EHF 9（合计 24）。
    // 该结果由 AMATEUR_SATELLITE_RANGES_MHZ 派生（含脚注 5.282 的 435-438 等）。
    assert_eq!(satellite_count(), 6 + 1 + 3 + 5 + 9);
  }

  #[test]
  fn satellite_derivation_matches_expected() {
    // 半开区间端点不误判：430-440 含 435-438，故为卫星业务。
    assert!(is_satellite_range("430-440MHz"));
    assert!(!is_satellite_range("1240-1260MHz"));
    assert!(is_satellite_range("1260-1300MHz"));
    assert!(!is_satellite_range("146-148MHz"));
    assert!(is_satellite_range("144-146MHz"));
    // 单位解析：GHz / kHz 都要正确折算到 MHz。
    assert_eq!(parse_range_mhz("47-47.2GHz"), Some((47000.0, 47200.0)));
    assert_eq!(parse_range_mhz("135.7-137.8kHz"), Some((0.1357, 0.1378)));
    assert_eq!(parse_range_mhz("18.068-18.168MHz"), Some((18.068, 18.168)));
    assert_eq!(parse_range_mhz("0.03-0.3Hz"), None);
  }

  #[test]
  fn band_rank_follows_frequency_not_the_string() {
    // 字典序会把 10m 排在 160m 前面；界面列波段要按频率升序。
    assert!(band_rank("160m") < band_rank("80m"));
    assert!(band_rank("20m") < band_rank("10m"));
    assert!(band_rank("2m") < band_rank("70cm"));
    assert!(band_rank("2200m") < band_rank("630m"));
    // 未知波段（如用户手填的 "其他"）排到最后，且不 panic。
    assert_eq!(band_rank("其他"), usize::MAX);
    assert_eq!(band_rank(""), usize::MAX);
  }

  #[test]
  fn amateur_allocations_do_not_overlap() {
    // `license_compliance::find_allocation` 按遍历顺序取「首个命中」，其正确性建立在
    // 「各业余划分互不重叠」这一前提上（相邻划分共享端点但不重叠，如 7-7.1 与 7.1-7.2）。
    // 这里把所有划分区间两两对拍：谁新增一条与既有区间重叠 / 嵌套的划分，或写出无法解析的
    // 区间（`find_allocation` 会静默跳过），这条测试当场红。
    let mut ranges: Vec<(&str, f64, f64)> = Vec::new();
    for b in BANDS {
      for a in b.allocations {
        let (lo, hi) = parse_range_mhz(a.range).expect("划分区间应可解析");
        assert!(lo < hi, "划分区间非法：{}", a.range);
        for (other, olo, ohi) in &ranges {
          assert!(
            !(lo < *ohi && *olo < hi),
            "划分区间重叠：{} 与 {}",
            a.range,
            other
          );
        }
        ranges.push((a.range, lo, hi));
      }
    }
  }

  #[test]
  fn derived_page_counts_and_slugs_follow_the_tables() {
    assert_eq!(usage_counts(), [5, 3, 10, 22]);
    assert_eq!(
      Usage::ALL.map(Usage::slug),
      ["exclusive", "sole", "primary", "secondary"]
    );
    assert_eq!(active_band_count(), 7);
    assert_eq!(satellite_band_count(), 5);
    assert_eq!(empty_bands().count(), 7);
    let active: Vec<i8> = active_bands().map(|b| b.number).collect();
    assert_eq!(active, vec![5, 6, 7, 8, 9, 10, 11]);
    assert_eq!(microwave_band_span(), Some((9, 12)));
    let vhf = BANDS.iter().find(|b| b.number == 8).unwrap();
    assert_eq!(vhf.satellite_allocation_count(), 1);
  }

  #[test]
  fn footnote_first_and_ref_counts_follow_band_order() {
    let first = footnote_first("5.64").expect("5.64 应有首次引用");
    assert_eq!((first.band_number, first.allocation_index), (5, 0));
    assert_eq!(first.range, "135.7-137.8kHz");
    let chn42 = footnote_first("CHN42").expect("CHN42 应有首次引用");
    assert_eq!((chn42.band_number, chn42.allocation_index), (8, 1));
    assert_eq!(chn42.range, "144-146MHz");
    // 146–148MHz 的「同上」继承 CHN42，因此引用 2 处。
    assert_eq!(footnote_ref_count("CHN42"), 2);
    assert_eq!(footnote_ref_count("CHN4"), 7);
    assert_eq!(footnote_ref_count("5.64"), 1);
    let total: usize = FOOTNOTES.iter().map(|f| footnote_ref_count(f.code)).sum();
    assert_eq!(total, 48);
    for footnote in FOOTNOTES {
      assert!(
        footnote_first(footnote.code).is_some(),
        "脚注 {} 应至少被引用一次",
        footnote.code
      );
      assert!(footnote_ref_count(footnote.code) >= 1);
    }
    assert!(footnote_first("NOPE").is_none());
    assert_eq!(footnote_ref_count("NOPE"), 0);
  }

  #[test]
  fn band_positions_use_log_midpoint_inside_each_band() {
    let long = BANDS.iter().find(|b| b.number == 5).unwrap();
    let pct = band_position_pct(long, "135.7-137.8kHz");
    assert!((pct - 65.88).abs() < 0.02, "{pct}");
    let vhf = BANDS.iter().find(|b| b.number == 8).unwrap();
    let pct = band_position_pct(vhf, "50-54MHz");
    assert!((pct - 23.86).abs() < 0.02, "pct = {pct}");
    assert!((band_position_pct(long, "30-300kHz") - 50.0).abs() < 0.001);
    assert_eq!(band_position_pct(long, "bogus"), 50.0);
    assert_eq!(band_position_pct(long, "135.7-137.8MHz"), 99.0);
  }

  #[test]
  fn decade_ruler_ticks_span_the_spectrum() {
    assert!((decade_tick_pct(0.03)).abs() < 0.001);
    assert!((decade_tick_pct(3.0e12) - 100.0).abs() < 0.001);
    assert!((decade_tick_pct(1e6) - 53.734_848).abs() < 0.01);
    assert!(decade_tick_pct(1e3) < decade_tick_pct(1e6));
    assert!(decade_tick_pct(1e6) < decade_tick_pct(1e9));
    assert_eq!(DECADE_TICKS.len(), 5);
    assert_eq!(decade_tick_pct(0.0), 0.0);
  }

  #[test]
  fn band_range_labels_keep_the_source_unit() {
    assert_eq!(
      band_range_labels("30-300 kHz"),
      Some(("30 kHz".to_owned(), "300 kHz".to_owned()))
    );
    assert_eq!(
      band_range_labels("30-3000 GHz"),
      Some(("30 GHz".to_owned(), "3000 GHz".to_owned()))
    );
    assert_eq!(band_range_labels("bogus"), None);
    assert_eq!(parse_band_span_mhz("0.03-0.3Hz"), Some((0.03e-6, 0.3e-6)));
    assert_eq!(parse_band_span_mhz("30-300 kHz"), Some((0.03, 0.3)));
    assert_eq!(parse_band_span_mhz("3-30 MHz"), Some((3.0, 30.0)));
    assert_eq!(parse_band_span_mhz("bogus"), None);
  }

  #[test]
  fn quiz_pool_has_twelve_unique_bands_and_four_choice_picks() {
    assert_eq!(BAND_QUIZ_POOL.len(), 12);
    let unique: HashSet<&str> = BAND_QUIZ_POOL.iter().map(|(band, _)| *band).collect();
    assert_eq!(unique.len(), 12);
    let mut values = [0.37_f64, 0.11, 0.73, 0.52, 0.29, 0.91, 0.63, 0.05];
    let mut next = || {
      let v = values[0];
      values.rotate_left(1);
      v
    };
    let pick = crate::exam::pick_four_choices(BAND_QUIZ_POOL, |entry| entry.0, &mut next)
      .expect("12 个常用波段应能抽出 4 选 1");
    assert!(pick.options.contains(&pick.answer));
    let picked: HashSet<&str> = pick.options.iter().map(|&i| BAND_QUIZ_POOL[i].0).collect();
    assert_eq!(picked.len(), 4);
  }
}
