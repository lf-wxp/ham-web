//! IARU 业余波段规划（三区，中国大陆口径）：各波段内的模式子段分配。
//!
//! 每个子段带两样东西：给人看的文字（[`BandSegment::text`]）与**机读**的模式类别
//! （[`SegmentModes`]）。日志体检的「模式与频率不匹配」就是据此判断的
//! （见 [`phone_out_of_segment`]）—— 数据只有这一份，文字与标志位的一致性由单测**双向**
//! 钉住（文字里提到话务 ⇔ 允许话务），免得改了文案却忘了改标志位。

use std::sync::LazyLock;

/// 一个子段允许的模式类别。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SegmentModes {
  /// 电报。
  pub cw: bool,
  /// 窄带数据（RTTY / PSK / FT8 / JT65 等）。
  pub narrow: bool,
  /// 话务（SSB / AM / FM / 数字语音）。
  ///
  /// 体检只用到这一位 —— 但它单独看没有意义（「这个子段是干什么的」要看三位），
  /// 所以另外两位一并留着，作为文字一致性的依据。
  pub phone: bool,
}

impl SegmentModes {
  /// 仅电报（如 1.800–1.830）。
  pub const CW: Self = Self {
    cw: true,
    narrow: false,
    phone: false,
  };
  /// 仅窄带数据（如 1.830–1.840）。
  pub const NARROW: Self = Self {
    cw: false,
    narrow: true,
    phone: false,
  };
  /// 电报 + 窄带数据（如 7.000–7.100）。
  pub const CW_NARROW: Self = Self {
    cw: true,
    narrow: true,
    phone: false,
  };
  /// 仅话务（如 3.700–3.900）。
  pub const PHONE: Self = Self {
    cw: false,
    narrow: false,
    phone: true,
  };
  /// 电报 + 话务（如 70cm 的弱信号 / 卫星段：CW 与 SSB 各占一半）。
  pub const CW_PHONE: Self = Self {
    cw: true,
    narrow: false,
    phone: true,
  };
  /// 话务 + 窄带数据（如 60m 那一段）。
  pub const PHONE_NARROW: Self = Self {
    cw: false,
    narrow: true,
    phone: true,
  };
  /// 各种模式。
  pub const ALL: Self = Self {
    cw: true,
    narrow: true,
    phone: true,
  };

  /// 该子段是否允许话务。
  #[must_use]
  pub const fn phone_allowed(self) -> bool {
    self.phone
  }
}

/// 一个模式子段。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandSegment {
  /// 频率子段，如 `14.000–14.150`（MHz）。
  pub range: &'static str,
  /// 模式说明（给人看）。
  pub text: &'static str,
  /// 模式类别（机读）。
  pub modes: SegmentModes,
}

/// 一个波段规划。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandPlan {
  pub band: &'static str,
  pub freq_range: &'static str,
  /// 频率子段列表（按频率升序，互不重叠）。
  pub segments: &'static [BandSegment],
}

/// 主要业余波段的模式子段分配。
pub const BAND_PLANS: &[BandPlan] = &[
  // LF / MF 新开放段：ITU 三区只安排 CW 与窄带数据，话务不进这两段。
  BandPlan {
    band: "2200m",
    freq_range: "135.7–137.8 kHz",
    segments: &[BandSegment {
      range: "135.7–137.8 kHz",
      text: "仅 CW / 窄带数据（LF，e.i.r.p. ≤1W）",
      modes: SegmentModes::CW_NARROW,
    }],
  },
  BandPlan {
    band: "630m",
    freq_range: "472–479 kHz",
    segments: &[BandSegment {
      range: "472–479 kHz",
      text: "仅 CW / 窄带数据（MF）",
      modes: SegmentModes::CW_NARROW,
    }],
  },
  BandPlan {
    band: "160m",
    freq_range: "1.8–2.0 MHz",
    segments: &[
      BandSegment {
        range: "1.800–1.830",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "1.830–1.840",
        text: "窄带数据",
        modes: SegmentModes::NARROW,
      },
      BandSegment {
        range: "1.840–2.000",
        text: "话音（SSB）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "80m",
    freq_range: "3.5–3.9 MHz",
    segments: &[
      BandSegment {
        range: "3.500–3.600",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "3.600–3.700",
        text: "数据",
        modes: SegmentModes::NARROW,
      },
      BandSegment {
        range: "3.700–3.900",
        text: "话音（SSB）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "40m",
    freq_range: "7.0–7.2 MHz",
    segments: &[
      BandSegment {
        range: "7.000–7.100",
        text: "CW / 数据",
        modes: SegmentModes::CW_NARROW,
      },
      BandSegment {
        range: "7.100–7.200",
        text: "话音（SSB）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "60m",
    freq_range: "5.3515–5.3665 MHz",
    segments: &[BandSegment {
      range: "5.3515–5.3665",
      text: "USB 话音 / 窄带数据（WARC，e.i.r.p. ≤15W）",
      modes: SegmentModes::PHONE_NARROW,
    }],
  },
  BandPlan {
    band: "30m",
    freq_range: "10.10–10.15 MHz",
    segments: &[BandSegment {
      range: "10.100–10.150",
      text: "仅 CW / 窄带数据（WARC）",
      modes: SegmentModes::CW_NARROW,
    }],
  },
  BandPlan {
    band: "20m",
    freq_range: "14.0–14.35 MHz",
    segments: &[
      BandSegment {
        range: "14.000–14.150",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "14.150–14.350",
        text: "话音（SSB）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "17m",
    freq_range: "18.068–18.168 MHz",
    segments: &[
      BandSegment {
        range: "18.068–18.110",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "18.110–18.168",
        text: "话音（WARC）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "15m",
    freq_range: "21.0–21.45 MHz",
    segments: &[
      BandSegment {
        range: "21.000–21.150",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "21.150–21.450",
        text: "话音（SSB）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "12m",
    freq_range: "24.89–24.99 MHz",
    segments: &[
      BandSegment {
        range: "24.890–24.930",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "24.930–24.990",
        text: "话音（WARC）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "10m",
    freq_range: "28.0–29.7 MHz",
    segments: &[
      BandSegment {
        range: "28.000–28.200",
        text: "CW",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "28.200–29.700",
        text: "话音 / 信标",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "6m",
    freq_range: "50–54 MHz",
    segments: &[
      BandSegment {
        range: "50.0–50.1",
        text: "CW / 信标",
        modes: SegmentModes::CW,
      },
      BandSegment {
        range: "50.1–50.3",
        text: "SSB",
        modes: SegmentModes::PHONE,
      },
      BandSegment {
        range: "50.3–54.0",
        text: "FM / 数据",
        modes: SegmentModes::PHONE_NARROW,
      },
    ],
  },
  BandPlan {
    band: "2m",
    freq_range: "144–148 MHz",
    segments: &[
      BandSegment {
        range: "144.000–144.100",
        text: "CW / 数据",
        modes: SegmentModes::CW_NARROW,
      },
      BandSegment {
        range: "144.100–144.400",
        text: "SSB",
        modes: SegmentModes::PHONE,
      },
      BandSegment {
        range: "144.400–145.800",
        text: "FM / 中继",
        modes: SegmentModes::PHONE,
      },
      BandSegment {
        range: "145.800–146.000",
        text: "业余卫星（FM / SSB）",
        modes: SegmentModes::PHONE,
      },
      BandSegment {
        range: "146.000–148.000",
        text: "FM / 中继（扩展段）",
        modes: SegmentModes::PHONE,
      },
    ],
  },
  BandPlan {
    band: "70cm",
    freq_range: "430–440 MHz",
    segments: &[
      BandSegment {
        range: "430.000–432.000",
        text: "各种模式（CW / 数据 / 话音）",
        modes: SegmentModes::ALL,
      },
      BandSegment {
        range: "432.000–438.000",
        text: "弱信号 / 卫星（CW / SSB）",
        modes: SegmentModes::CW_PHONE,
      },
      BandSegment {
        range: "438.000–440.000",
        text: "FM / 中继",
        modes: SegmentModes::PHONE,
      },
    ],
  },
];

/// 频谱徽标与 [`crate::bands::BANDS`] 同口径。160m 虽与低端短波一起阅读，仍属 MF。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BandCategory {
  Lf,
  Mf,
  Hf,
  Vhf,
  Uhf,
}

impl BandCategory {
  /// 徽标上的频段缩写。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::Lf => "LF",
      Self::Mf => "MF",
      Self::Hf => "HF",
      Self::Vhf => "VHF",
      Self::Uhf => "UHF",
    }
  }

  fn of_low_mhz(low: f64) -> Self {
    if low < 0.3 {
      Self::Lf
    } else if low < 3.0 {
      Self::Mf
    } else if low < 30.0 {
      Self::Hf
    } else if low < 300.0 {
      Self::Vhf
    } else {
      Self::Uhf
    }
  }
}

/// 子段模式类别的展示键（与 [`SegmentModes`] 三位一一对应）。
///
/// 页面构成轨、色条与图例按这个键着色；它读的仍是 `cw / narrow / phone` 标志位，
/// 与日志体检 [`phone_out_of_segment`] 同源。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModeClass {
  Unspecified,
  Cw,
  Narrow,
  Phone,
  CwNarrow,
  CwPhone,
  PhoneNarrow,
  All,
}

impl ModeClass {
  /// 由 [`SegmentModes`] 三位得出展示类别。
  #[must_use]
  pub const fn of(modes: SegmentModes) -> Self {
    match (modes.cw, modes.narrow, modes.phone) {
      (false, false, false) => Self::Unspecified,
      (true, false, false) => Self::Cw,
      (false, true, false) => Self::Narrow,
      (false, false, true) => Self::Phone,
      (true, true, false) => Self::CwNarrow,
      (true, false, true) => Self::CwPhone,
      (false, true, true) => Self::PhoneNarrow,
      (true, true, true) => Self::All,
    }
  }

  /// 页面 `data-modes` 的取值。
  #[must_use]
  pub const fn slug(self) -> &'static str {
    match self {
      Self::Unspecified => "none",
      Self::Cw => "cw",
      Self::Narrow => "narrow",
      Self::Phone => "phone",
      Self::CwNarrow => "cw-narrow",
      Self::CwPhone => "cw-phone",
      Self::PhoneNarrow => "phone-narrow",
      Self::All => "all",
    }
  }
}

/// 一个波段从原文里派生出的展示标记。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlanFlags {
  /// 至少有一条子段允许话务。
  pub phone: bool,
  /// 正文提到 WARC（部分波段的限制说明）。
  pub warc: bool,
}

/// 按波段名找规划表行（表只有 15 行，线性查找足够）。
#[must_use]
pub fn plan_for(band: &str) -> Option<&'static BandPlan> {
  BAND_PLANS.iter().find(|plan| plan.band == band)
}

/// 全部波段的子段总数。
#[must_use]
pub fn segment_count() -> usize {
  BAND_PLANS.iter().map(|plan| plan.segments.len()).sum()
}

/// 波段原文使用的频率单位：`kHz`（2200m / 630m）或 `MHz`。
#[must_use]
pub fn band_unit(plan: &BandPlan) -> &'static str {
  if plan.freq_range.trim_end().ends_with("kHz") {
    "kHz"
  } else {
    "MHz"
  }
}

/// 波段类别（按波段下限频率归类）。
#[must_use]
pub fn band_category(plan: &BandPlan) -> BandCategory {
  parse_range(plan.freq_range)
    .map(|(lo, _)| BandCategory::of_low_mhz(lo))
    .unwrap_or(BandCategory::Hf)
}

/// 波段的话务 / WARC 展示标记。
#[must_use]
pub fn plan_flags(plan: &BandPlan) -> PlanFlags {
  PlanFlags {
    phone: plan.segments.iter().any(|seg| seg.modes.phone),
    warc: plan.segments.iter().any(|seg| seg.text.contains("WARC")),
  }
}

/// 一个范围在所属波段里的横向位置（百分比）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct RailSpan {
  pub left: f64,
  pub width: f64,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum FrequencyUnit {
  Khz,
  Mhz,
}

// 展示用原单位做包含关系检查，避免把误标的 kHz 数值直接投影到 MHz 轨道上。
#[derive(Clone, Copy)]
struct FrequencyRange {
  lo: f64,
  hi: f64,
  unit: FrequencyUnit,
}

impl FrequencyRange {
  fn contains(self, part: Self) -> bool {
    self.unit == part.unit && self.lo <= part.lo && part.hi <= self.hi
  }

  fn project(self, part: Self, min_width: f64) -> Option<RailSpan> {
    if !self.contains(part) {
      return None;
    }
    let pct = |value: f64| (value - self.lo) / (self.hi - self.lo) * 100.0;
    let left = pct(part.lo);
    let width = (pct(part.hi) - left).max(min_width);
    // 贴着最右端的极窄区段向左补足可见宽度，不越过波段上限。
    Some(RailSpan {
      left: left.min(100.0 - width),
      width,
    })
  }
}

// 单位只能出现在整段末尾；其余文字必须留给数值解析拒绝，不能静默当作 MHz。
fn range_parts(text: &str) -> Option<FrequencyRange> {
  let text = text.trim();
  let (body, unit) = match text.strip_suffix("kHz") {
    Some(body) => (body, FrequencyUnit::Khz),
    None => (text.strip_suffix("MHz").unwrap_or(text), FrequencyUnit::Mhz),
  };
  let (lo, hi) = body.split_once(['–', '-'])?;
  let number = |s: &str| {
    let s = s.trim();
    if !s.bytes().all(|b| b.is_ascii_digit() || b == b'.') {
      return None;
    }
    s.parse::<f64>().ok().filter(|n| n.is_finite())
  };
  let (lo, hi) = (number(lo)?, number(hi)?);
  (lo < hi).then_some(FrequencyRange { lo, hi, unit })
}

// 仅题库窗口有保护带附注，不能让这种展示语法进入护栏、日志或守听的频率判定。
fn split_guard(text: &str) -> Option<(&str, &str)> {
  text.trim_end().strip_suffix('）')?.split_once("（除去")
}

/// 从「29.3–29.51 MHz」「135.7–137.8 kHz」「21.125–21.450 MHz（除去 21.1495–21.1505）」
/// 里取**原单位**数值区间（不换算 kHz / MHz；同一波段内只与同单位的范围比较）。
#[must_use]
pub fn parse_span(text: &str) -> Option<(f64, f64)> {
  span_parts(text).map(|range| (range.lo, range.hi))
}

fn span_parts(text: &str) -> Option<FrequencyRange> {
  let main = split_guard(text).map_or(text, |(main, _)| main);
  range_parts(main)
}

/// 频率文本（`14.000–14.150`、`1.8–2.0 MHz`、`136–141kHz`）→ MHz 区间（半开 `[低, 高)`）。
///
/// 兼容连接号与单位后缀：规划表里两种写法都有；`kHz` 后缀会**换算成 MHz** ——
/// 不换算的话，将来加一条 kHz 子段会拿 MHz 频率去比 kHz 数值，判定全错。
#[must_use]
pub fn parse_range(text: &str) -> Option<(f64, f64)> {
  let FrequencyRange { lo, hi, unit } = range_parts(text)?;
  Some(match unit {
    FrequencyUnit::Khz => (lo / 1000.0, hi / 1000.0),
    FrequencyUnit::Mhz => (lo, hi),
  })
}

/// 子段在波段构成轨上的宽度百分比（按频率跨度等比，不设最小可见宽度 ——
/// 极窄子段的最小像素由页面 CSS 兜底）。单位不符或越界时返回 0.0。
#[must_use]
pub fn segment_width_pct(plan: &BandPlan, range: &str) -> f64 {
  range_parts(plan.freq_range)
    .and_then(|band| band.project(range_parts(range)?, 0.0))
    .map_or(0.0, |span| span.width)
}

/// 窗口 / 避让段在所属波段内轨上的位置（最小可见宽度 0.5%）。
/// 单位不符或越界时返回 `None`。
#[must_use]
pub fn rail_span(plan: &BandPlan, range: &str) -> Option<RailSpan> {
  range_parts(plan.freq_range)?.project(span_parts(range)?, 0.5)
}

/// 窗口里「（除去 21.1495–21.1505）」这类信标保护带的轨上位置（最小可见宽度 0.4%）。
/// 波段、主窗口、保护带必须同单位且逐层包含；无单位按 MHz 计。
#[must_use]
pub fn guard_span(plan: &BandPlan, window: &str) -> Option<RailSpan> {
  let (main, rest) = split_guard(window)?;
  let band = range_parts(plan.freq_range)?;
  let window = range_parts(main)?;
  let guard = range_parts(rest)?;
  if !band.contains(window) || !window.contains(guard) {
    return None;
  }
  band.project(guard, 0.4)
}

/// 波段范围的上下限（原单位数值，给轨道的两端刻度用）。
#[must_use]
pub fn band_bounds(plan: &BandPlan) -> Option<(f64, f64)> {
  parse_span(plan.freq_range)
}

/// 频率刻度写法：保留到 3 位小数并去掉末尾的 0（`2.0` → `2`，`14.350` → `14.35`）。
#[must_use]
pub fn format_bound(value: f64) -> String {
  let text = format!("{value:.3}");
  text.trim_end_matches('0').trim_end_matches('.').to_owned()
}

/// 全表频率跨度：首个波段的下限（原单位）与最后一个波段的上限（原单位）。
#[must_use]
pub fn overall_span() -> Option<(f64, &'static str, f64, &'static str)> {
  let first = BAND_PLANS.first()?;
  let last = BAND_PLANS.last()?;
  let (lo, _) = parse_span(first.freq_range)?;
  let (_, hi) = parse_span(last.freq_range)?;
  Some((lo, band_unit(first), hi, band_unit(last)))
}

/// 全表波长跨度：首个与最后一个波段名（`2200m` / `70cm`）。
#[must_use]
pub fn overall_band_names() -> Option<(&'static str, &'static str)> {
  Some((BAND_PLANS.first()?.band, BAND_PLANS.last()?.band))
}

/// 正册的阅读分组（只给波段名分组，不改 `BAND_PLANS` 顺序与内容）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandGroupSpec {
  pub bands: &'static [&'static str],
}

/// 正册 4 组：LF / MF、160m 与 HF 低段、HF 高段、VHF / UHF。
pub const BAND_GROUPS: &[BandGroupSpec] = &[
  BandGroupSpec {
    bands: &["2200m", "630m"],
  },
  BandGroupSpec {
    bands: &["160m", "80m", "40m", "60m", "30m"],
  },
  BandGroupSpec {
    bands: &["20m", "17m", "15m", "12m", "10m"],
  },
  BandGroupSpec {
    bands: &["6m", "2m", "70cm"],
  },
];

/// 某一组的子段总数（组内波段缺失时不补，按实际可查到的行累加）。
#[must_use]
pub fn group_segment_count(group: usize) -> usize {
  BAND_GROUPS
    .get(group)
    .map(|spec| {
      spec
        .bands
        .iter()
        .filter_map(|band| plan_for(band))
        .map(|plan| plan.segments.len())
        .sum()
    })
    .unwrap_or(0)
}

/// 预解析的子段边界（表是静态的，[`segment_at`] 每条通联都会调用，每次现解析字符串是纯浪费）。
///
/// 解析失败的子段在这里被丢掉 —— 数据正确性由
/// [`tests::segment_ranges_parse_and_sit_inside_the_band`] 钉住，解析不出来的表行会让单测红。
static SEGMENT_RANGES: LazyLock<Vec<(&'static BandPlan, &'static BandSegment, f64, f64)>> =
  LazyLock::new(|| {
    BAND_PLANS
      .iter()
      .flat_map(|plan| {
        plan
          .segments
          .iter()
          .filter_map(move |seg| parse_range(seg.range).map(|(lo, hi)| (plan, seg, lo, hi)))
      })
      .collect()
  });

/// 某个频率落在哪条规划的子段里（含波段与子段）。
#[must_use]
pub fn segment_at(mhz: f64) -> Option<(&'static BandPlan, &'static BandSegment)> {
  SEGMENT_RANGES
    .iter()
    .find(|(_, _, lo, hi)| mhz >= *lo && mhz < *hi)
    .map(|(plan, seg, _, _)| (*plan, *seg))
}

/// 该模式是否属于话务。
///
/// 复用奖状统计的模式分类（[`crate::award_progress::mode_class`]），不另立一套映射 ——
/// 新增模式时两处一起生效。
#[must_use]
pub fn is_phone_mode(mode: &str) -> bool {
  crate::award_progress::mode_class(mode) == "Phone"
}

/// 话务落在**不允许话务**的子段里 → 返回该子段的（波段, 子段）。
///
/// 返回 `None` 的情形一并说明，因为它们都是「不该报」的：
/// - 记录里的模式不是话务（CW / 数据在话务段是常见且各区域规划并未普遍禁止的，
///   报了就是误报 —— 宁可漏报也不误报）；
/// - 频率不在已收录的子段里（微波、越界频率等）。
#[must_use]
pub fn phone_out_of_segment(
  mode: &str,
  mhz: f64,
) -> Option<(&'static BandPlan, &'static BandSegment)> {
  if !is_phone_mode(mode) {
    return None;
  }
  let (plan, seg) = segment_at(mhz)?;
  (!seg.modes.phone_allowed()).then_some((plan, seg))
}

/// 题库给出的某种调制方式在某个波段里的频率窗口。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ModeWindow {
  /// 波段名，与 [`BandPlan::band`] 一致。
  pub band: &'static str,
  /// 调制方式（LSB / USB / FM）。
  pub mode: &'static str,
  /// 题库频率窗口（MHz），含题目明确排除的区间说明。
  pub window: &'static str,
  /// 边界为什么这么划（给人看的正文）。
  pub note: &'static str,
}

/// 各波段按调制方式给出的题库窗口（LK0164–LK0170）。
///
/// 题库有 `29.510` 等正册推不出的边界，40m、20m、15m 窗口还与正册的非话务段重叠。
/// 不据此放宽电台护栏或日志体检：两者仍按 [`BAND_PLANS`] 判断话务所在子段。
pub const MODE_WINDOWS: &[ModeWindow] = &[
  ModeWindow {
    band: "40m",
    mode: "LSB",
    window: "7.030–7.200 MHz",
    note: "7.030 以下留给 CW 与数字模式",
  },
  ModeWindow {
    band: "20m",
    mode: "USB",
    window: "14.100–14.350 MHz",
    note: "起点让开 14.100 的 IARU 信标频率",
  },
  ModeWindow {
    band: "17m",
    mode: "USB",
    window: "18.1105–18.168 MHz",
    note: "让开 18.110 信标 ±500Hz，上限到波段顶端",
  },
  ModeWindow {
    band: "15m",
    mode: "USB",
    window: "21.125–21.450 MHz（除去 21.1495–21.1505）",
    note: "中间扣掉 21.150 信标 ±500Hz 的保护带",
  },
  ModeWindow {
    band: "12m",
    mode: "USB",
    window: "24.9305–24.990 MHz",
    note: "让开 24.930 信标，上限到 24.990",
  },
  ModeWindow {
    band: "10m",
    mode: "USB",
    window: "28.300–29.300 MHz",
    note: "避开下端的 CW / 数字段与上端的专用段",
  },
  ModeWindow {
    band: "10m",
    mode: "FM",
    window: "29.510–29.700 MHz",
    note: "10 米波段顶部专门给 FM 的一段",
  },
];

/// 「应避免占用」的一个区段。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AvoidRange {
  /// 波段名，与 [`BandPlan::band`] 一致。
  pub band: &'static str,
  /// 应避开的区段（一段一行，同一波段有多段就多列一行）。
  pub range: &'static str,
  /// 这一段留给什么用。
  pub note: &'static str,
}

/// 应避免占用的区段：卫星业余业务专用段 + 本地联络要让开的弱信号段。
///
/// 与 [`MODE_WINDOWS`] 相反：那张表说「能占哪」，这张表说「别占哪」。两条来源口径：
/// - 卫星专用段（题库 LK1031–LK1033）：10m 29.3–29.51、2m 145.8–146、70cm 435–438，
///   话音及其他通信方式不应占用 —— 这也解释了 10m 的 SSB 上限 29.3 与 FM 下限 29.51；
/// - 本地联络避让（题库 LK0171–LK0172）：2m 另让开低端 144–144.035（弱信号 / EME），
///   70cm 另让开 431.9–432.240（弱信号 / EME）。
pub const AVOID_RANGES: &[AvoidRange] = &[
  AvoidRange {
    band: "10m",
    range: "29.3–29.51 MHz",
    note: "卫星业余业务专用，话音及其他通信方式不应占用",
  },
  AvoidRange {
    band: "2m",
    range: "144–144.035 MHz",
    note: "弱信号优先段（EME / 流星散射等）",
  },
  AvoidRange {
    band: "2m",
    range: "145.8–146 MHz",
    note: "卫星业余业务专用，本地通联与话音不应占用",
  },
  AvoidRange {
    band: "70cm",
    range: "431.9–432.240 MHz",
    note: "弱信号 / EME 优先段",
  },
  AvoidRange {
    band: "70cm",
    range: "435–438 MHz",
    note: "卫星业余业务专用，地面通信应主动避让",
  },
];

#[cfg(test)]
mod tests {
  use super::*;
  use crate::bands::AMATEUR_BAND_EDGES;
  use crate::logbook::MODES;

  #[test]
  fn band_plans_are_populated() {
    assert!(BAND_PLANS.len() >= 10);
    for b in BAND_PLANS {
      assert!(!b.band.is_empty());
      assert!(!b.segments.is_empty());
    }
  }

  #[test]
  fn segment_ranges_parse_and_sit_inside_the_band() {
    for plan in BAND_PLANS {
      let (band_lo, band_hi) = parse_range(plan.freq_range)
        .unwrap_or_else(|| panic!("{} 的频段范围解析不了：{}", plan.band, plan.freq_range));
      // 与 ITU 边界（唯一事实来源）对得上：规划的频段范围必须落在该波段内。
      if let Some(&(_, edge_lo, edge_hi)) = AMATEUR_BAND_EDGES
        .iter()
        .find(|&&(name, _, _)| name == plan.band)
      {
        assert!(
          band_lo >= edge_lo - 1e-9 && band_hi <= edge_hi + 1e-9,
          "{} 的规划范围 {band_lo}–{band_hi} 超出 ITU 边界 {edge_lo}–{edge_hi}",
          plan.band
        );
      }
      let mut prev: Option<(f64, f64)> = None;
      for seg in plan.segments {
        let (lo, hi) = parse_range(seg.range)
          .unwrap_or_else(|| panic!("{} 的子段解析不了：{}", plan.band, seg.range));
        assert!(
          lo >= band_lo - 1e-9 && hi <= band_hi + 1e-9,
          "{} 的子段 {} 超出该波段范围 {band_lo}–{band_hi}",
          plan.band,
          seg.range
        );
        if let Some((_, prev_hi)) = prev {
          assert!(
            lo >= prev_hi - 1e-9,
            "{} 的子段 {} 与前一段重叠或乱序",
            plan.band,
            seg.range
          );
        }
        prev = Some((lo, hi));
      }
    }
  }

  #[test]
  fn segment_text_and_mode_flags_agree_both_ways() {
    // 双向检查：改了文案忘了改标志位（或反过来）都会红。
    let has = |text: &str, needles: &[&str]| needles.iter().any(|n| text.contains(n));
    for plan in BAND_PLANS {
      for seg in plan.segments {
        let t = seg.text;
        let m = seg.modes;
        if has(t, &["话音", "SSB", "USB", "FM", "LSB"]) {
          assert!(
            m.phone,
            "{} {}：文字说了话务，标志位却没允许",
            plan.band, seg.range
          );
        }
        if m.phone {
          assert!(
            has(t, &["话音", "SSB", "USB", "FM", "LSB"]),
            "{} {}：标志位允许话务，文字里却没写",
            plan.band,
            seg.range
          );
        }
        let says_cw = t.contains("CW");
        assert_eq!(
          says_cw, m.cw,
          "{} {}：CW 与文字不一致",
          plan.band, seg.range
        );
        let says_narrow = has(t, &["数据", "窄带"]);
        assert_eq!(
          says_narrow, m.narrow,
          "{} {}：窄带数据与文字不一致",
          plan.band, seg.range
        );
      }
    }
  }

  #[test]
  fn phone_is_flagged_only_in_segments_that_forbid_it() {
    // 规划里明确不放话务的地方（含文档里举的两个例子）。
    for (mode, mhz) in [
      ("SSB", 14.050),  // 20m 的 CW 段
      ("AM", 3.550),    // 80m 的 CW 段
      ("SSB", 10.130),  // 30m 整段（WARC：只允许 CW / 窄带数据）
      ("SSB", 144.050), // 2m 的 CW / 数据段
      ("FM", 28.100),   // 10m 的 CW 段
      ("SSB", 18.090),  // 17m 的 CW 段
    ] {
      let (plan, seg) =
        phone_out_of_segment(mode, mhz).unwrap_or_else(|| panic!("{mode}@{mhz} 应被报出"));
      assert!(!seg.modes.phone_allowed());
      assert!(!plan.band.is_empty());
    }

    // 正常用法一律不报。
    for (mode, mhz) in [
      ("SSB", 14.200),
      ("SSB", 7.150),
      ("CW", 7.030),
      ("CW", 14.050),  // CW 在自己的段里
      ("FT8", 14.074), // 数据落在 CW 段（本模块只判话务，见函数文档）
      ("FT8", 10.136), // 30m 的数据用法
      ("FM", 29.600),  // 10m 的话务段
      ("FM", 145.500), // 2m 的 FM / 中继段
      ("SSB", 144.200),
      ("SSB", 432.200), // 70cm 弱信号段
      ("SSB", 5.360),   // 60m 的 USB 话音段
    ] {
      assert!(
        phone_out_of_segment(mode, mhz).is_none(),
        "{mode}@{mhz} 不该被报出"
      );
    }
  }

  #[test]
  fn nothing_is_flagged_off_plan_or_without_a_mode() {
    // 微波 / 业余频段之外：没有子段可判。
    assert!(segment_at(2400.0).is_none());
    assert!(segment_at(27.555).is_none());
    assert!(phone_out_of_segment("SSB", 2400.0).is_none());
    // 模式认不出（或本就不是话务）时不动嘴。
    for mode in ["", "OTHER", "DATA", "RTTY", "JT65", "SSTV", "DMR  "] {
      let _ = phone_out_of_segment(mode, 14.050);
      if !is_phone_mode(mode) {
        assert!(phone_out_of_segment(mode, 14.050).is_none(), "{mode}");
      }
    }
  }

  #[test]
  fn voice_modes_are_recognised_and_cw_data_are_not() {
    for mode in [
      "SSB", "ssb", "USB", "LSB", "AM", "FM", "DMR", "C4FM", "DSTAR",
    ] {
      assert!(is_phone_mode(mode), "{mode} 应是话务");
    }
    for mode in [
      "CW", "RTTY", "FT8", "FT4", "JS8", "Q65", "JT65", "MSK144", "PSK31", "DATA",
    ] {
      assert!(!is_phone_mode(mode), "{mode} 不是话务");
    }
    // 界面里的可选模式必须都能归类（新增模式时这条会提醒你决定它算不算话务）。
    for mode in MODES {
      let classified = is_phone_mode(mode)
        || matches!(
          crate::award_progress::mode_class(mode),
          "CW" | "Digital" | "Phone"
        );
      assert!(classified, "模式 {mode} 没有归类");
    }
  }

  #[test]
  fn range_parsing_accepts_both_dashes_and_units() {
    assert_eq!(parse_range("14.000–14.150"), Some((14.0, 14.15)));
    assert_eq!(parse_range("1.8–2.0 MHz"), Some((1.8, 2.0)));
    assert_eq!(parse_range(" 50 – 54 MHz "), Some((50.0, 54.0)));
    // kHz 后缀要换算成 MHz，否则与 MHz 频率比较时量纲不对。
    assert_eq!(parse_range("136–141kHz"), Some((0.136, 0.141)));
    assert_eq!(parse_range("18.068"), None);
    assert_eq!(parse_range("14.150–14.000"), None, "反着写不算");
    assert_eq!(parse_range(""), None);
  }

  #[test]
  fn range_parsing_rejects_malformed_bounds_and_units() {
    for invalid in [
      "14–15 GHz",
      "14–-15 MHz",
      "-14–15",
      "14–+15",
      "约14–15",
      "14–15 MHz 备注",
      "14 MHz–15 MHz",
      "14–inf",
      "14–15–16",
    ] {
      assert_eq!(parse_range(invalid), None, "{invalid}");
      assert_eq!(parse_span(invalid), None, "{invalid}");
    }
    let annotated = "21.125–21.450 MHz（除去 21.1495–21.1505）";
    assert_eq!(parse_range(annotated), None);
    assert_eq!(parse_span(annotated), Some((21.125, 21.45)));
  }

  #[test]
  fn exam_window_starts_do_not_override_phone_segments() {
    let mut overlaps = Vec::new();
    for window in MODE_WINDOWS {
      let (start, _) = parse_span(window.window).expect("题库窗口以 MHz 表示");
      if let Some((plan, segment)) = phone_out_of_segment(window.mode, start) {
        overlaps.push((plan.band, window.mode, start, segment.range));
      }
    }
    // 页面点名了这三个波段。任一来源改动后，都要重新核对提示而非直接放宽护栏。
    assert_eq!(
      overlaps,
      [
        ("40m", "LSB", 7.030, "7.000–7.100"),
        ("20m", "USB", 14.100, "14.000–14.150"),
        ("15m", "USB", 21.125, "21.000–21.150"),
      ]
    );
  }

  /// 题库窗口必须落回同名波段内，且边界要与题库答案一致 —— 抄错一位都是错的速查表。
  #[test]
  fn mode_windows_sit_inside_their_bands() {
    // 题库 LK0164–LK0170 的 7 条口径必须都在；以后补充别的口径不该被条数卡住。
    for (band, mode) in [
      ("40m", "LSB"),
      ("20m", "USB"),
      ("17m", "USB"),
      ("15m", "USB"),
      ("12m", "USB"),
      ("10m", "USB"),
      ("10m", "FM"),
    ] {
      assert!(
        MODE_WINDOWS
          .iter()
          .any(|w| w.band == band && w.mode == mode),
        "缺少 {band} {mode} 的可占用窗口"
      );
    }
    for w in MODE_WINDOWS {
      assert!(
        !w.mode.is_empty() && !w.note.is_empty(),
        "{} 缺字段",
        w.band
      );
      let plan = BAND_PLANS
        .iter()
        .find(|p| p.band == w.band)
        .unwrap_or_else(|| panic!("波段 {} 不在 BAND_PLANS 里", w.band));
      let (band_lo, band_hi) =
        parse_range(plan.freq_range).unwrap_or_else(|| panic!("波段 {} 的范围解析失败", w.band));
      // 15m 那条带「（除去 …）」字样，比较范围时只看括号之前的主窗口。
      let head = split_guard(w.window).map_or(w.window, |(main, _)| main);
      let (lo, hi) = parse_range(head)
        .unwrap_or_else(|| panic!("{} {} 的窗口解析失败：{}", w.band, w.mode, w.window));
      assert!(
        lo >= band_lo && hi <= band_hi,
        "{} {} 的窗口 {lo}–{hi} 越出波段 {band_lo}–{band_hi}",
        w.band,
        w.mode
      );
    }
    // 用户最容易记错的就是 10 米：SSB 与 FM 各占一段，FM 只在 29.51 以上。
    let fm = MODE_WINDOWS
      .iter()
      .find(|w| w.band == "10m" && w.mode == "FM")
      .expect("10m 应有 FM 窗口");
    assert_eq!(fm.window, "29.510–29.700 MHz");
    let ssb = MODE_WINDOWS
      .iter()
      .find(|w| w.band == "10m" && w.mode == "USB")
      .expect("10m 应有 USB 窗口");
    assert_eq!(ssb.window, "28.300–29.300 MHz");
  }

  /// 避让表必须与题库口径一致（LK1031–LK1033 卫星段 + LK0171–LK0172 本地避让），
  /// 且每段都落在该波段内、彼此不重叠。
  #[test]
  fn avoid_ranges_match_the_question_bank() {
    let mut seen: Vec<(f64, f64)> = Vec::new();
    for a in AVOID_RANGES {
      let plan = BAND_PLANS
        .iter()
        .find(|p| p.band == a.band)
        .unwrap_or_else(|| panic!("波段 {} 不在 BAND_PLANS 里", a.band));
      let (band_lo, band_hi) =
        parse_range(plan.freq_range).unwrap_or_else(|| panic!("波段 {} 的范围解析失败", a.band));
      let (lo, hi) =
        parse_range(a.range).unwrap_or_else(|| panic!("{} 的避让段解析失败：{}", a.band, a.range));
      assert!(
        lo >= band_lo && hi <= band_hi,
        "{} 的避让段 {lo}–{hi} 越出波段 {band_lo}–{band_hi}",
        a.band
      );
      assert!(!a.note.is_empty(), "{} 缺原因", a.band);
      assert!(
        !seen.iter().any(|(s, e)| lo < *e && hi > *s),
        "避让段 {} 与其他行重叠",
        a.range
      );
      seen.push((lo, hi));
    }
    let rows: Vec<(&str, &str)> = AVOID_RANGES.iter().map(|a| (a.band, a.range)).collect();
    assert!(rows.contains(&("10m", "29.3–29.51 MHz")));
    assert!(rows.contains(&("2m", "144–144.035 MHz")));
    assert!(rows.contains(&("2m", "145.8–146 MHz")));
    assert!(rows.contains(&("70cm", "431.9–432.240 MHz")));
    assert!(rows.contains(&("70cm", "435–438 MHz")));
  }

  #[test]
  fn derived_counts_categories_and_bounds_match_the_plan() {
    assert_eq!(BAND_PLANS.len(), 15);
    assert_eq!(segment_count(), 33);
    assert_eq!(MODE_WINDOWS.len(), 7);
    assert_eq!(AVOID_RANGES.len(), 5);
    let (lo, lo_unit, hi, hi_unit) = overall_span().expect("overall span");
    assert_eq!(format_bound(lo), "135.7");
    assert_eq!(lo_unit, "kHz");
    assert_eq!(format_bound(hi), "440");
    assert_eq!(hi_unit, "MHz");
    assert_eq!(overall_band_names(), Some(("2200m", "70cm")));
    let lf = plan_for("2200m").expect("2200m");
    assert_eq!(band_unit(lf), "kHz");
    assert_eq!(band_category(lf).label(), "LF");
    assert_eq!(band_category(plan_for("630m").expect("630m")).label(), "MF");
    assert_eq!(band_category(plan_for("160m").expect("160m")).label(), "MF");
    assert_eq!(band_category(plan_for("10m").expect("10m")).label(), "HF");
    assert_eq!(band_category(plan_for("6m").expect("6m")).label(), "VHF");
    assert_eq!(band_category(plan_for("2m").expect("2m")).label(), "VHF");
    assert_eq!(
      band_category(plan_for("70cm").expect("70cm")).label(),
      "UHF"
    );
    assert_eq!(band_unit(plan_for("40m").expect("40m")), "MHz");
    assert!(plan_for("NOPE").is_none());
    assert_eq!(format_bound(2.0), "2");
    assert_eq!(format_bound(29.7), "29.7");
    assert_eq!(format_bound(14.35), "14.35");
    assert_eq!(format_bound(135.7), "135.7");
    assert_eq!(
      plan_flags(lf),
      PlanFlags {
        phone: false,
        warc: false
      }
    );
    let f60 = plan_flags(plan_for("60m").expect("60m"));
    assert!(f60.phone && f60.warc);
    let f30 = plan_flags(plan_for("30m").expect("30m"));
    assert!(f30.warc && !f30.phone);
    let f10 = plan_flags(plan_for("10m").expect("10m"));
    assert!(f10.phone && !f10.warc);
  }

  #[test]
  fn derived_track_widths_and_rail_positions_follow_the_plan() {
    assert_eq!(
      segment_width_pct(plan_for("2200m").expect("2200m"), "135.7–137.8 kHz"),
      100.0
    );
    assert!((segment_width_pct(plan_for("160m").expect("160m"), "1.830–1.840") - 5.0).abs() < 1e-9);
    assert!((segment_width_pct(plan_for("40m").expect("40m"), "7.000–7.100") - 50.0).abs() < 1e-9);
    // 40m LSB 7.030–7.200：占 7.0–7.2 的左 15%、宽 85%。
    let rail = rail_span(plan_for("40m").expect("40m"), MODE_WINDOWS[0].window).expect("rail");
    assert!((rail.left - 15.0).abs() < 1e-9);
    assert!((rail.width - 85.0).abs() < 1e-9);
    // 15m 窗口带「（除去 …）」：主范围仍取第一对数值，保护带单独定位。
    let plan15 = plan_for("15m").expect("15m");
    let w15 = MODE_WINDOWS
      .iter()
      .find(|w| w.band == "15m")
      .expect("15m window");
    let rail15 = rail_span(plan15, w15.window).expect("15m rail");
    assert!((rail15.left - ((21.125 - 21.0) / 0.45 * 100.0)).abs() < 1e-9);
    assert!((rail15.left + rail15.width - 100.0).abs() < 1e-9);
    let guard = guard_span(plan15, w15.window).expect("15m guard");
    assert!((guard.left - ((21.1495 - 21.0) / 0.45 * 100.0)).abs() < 1e-9);
    assert!((guard.width - 0.4).abs() < 1e-9);
    // 2m 144–144.035（0.875%）按真实宽度画，不缩到最小档。
    let narrow = rail_span(plan_for("2m").expect("2m"), AVOID_RANGES[1].range).expect("avoid");
    assert_eq!(narrow.left, 0.0);
    assert!((narrow.width - 0.875).abs() < 1e-9);
    // 没有「除去」的窗口没有保护带。
    assert!(guard_span(plan_for("40m").expect("40m"), MODE_WINDOWS[0].window).is_none());
    assert_eq!(parse_span("29.3–29.51 MHz"), Some((29.3, 29.51)));
    assert_eq!(parse_span("135.7–137.8 kHz"), Some((135.7, 137.8)));
    assert_eq!(parse_span("18.068"), None);
    assert_eq!(parse_span("14.150–14.000"), None);
    assert_eq!(band_bounds(plan15), Some((21.0, 21.45)));
  }

  #[test]
  fn category_badges_match_the_spectrum_table_independently_of_reading_groups() {
    use crate::bands::{BANDS, parse_band_span_mhz};

    for plan in BAND_PLANS {
      let (lo, hi) = parse_range(plan.freq_range).expect("规划表范围");
      let spectrum = BANDS
        .iter()
        .find(|band| parse_band_span_mhz(band.freq_range).is_some_and(|(a, b)| a <= lo && hi <= b))
        .expect("规划表波段应完整落在一条频谱带内");
      assert_eq!(
        band_category(plan).label(),
        spectrum.freq_abbr,
        "{}",
        plan.band
      );
    }
    assert_eq!(BandCategory::of_low_mhz(3.0), BandCategory::Hf);
  }

  #[test]
  fn guard_requires_a_valid_window_and_nested_ranges_in_the_same_unit() {
    let plan = plan_for("15m").expect("15m");
    for invalid in [
      "21.125–21.450 kHz（除去 21.1495–21.1505 MHz）",
      "错误窗口（除去 21.1495–21.1505）",
      "21.450–21.125 MHz（除去 21.1495–21.1505）",
      "20.900–21.450 MHz（除去 21.1495–21.1505）",
      "21.125–21.460 MHz（除去 21.1495–21.1505）",
      "21.150–21.450 MHz（除去 21.1495–21.1505）",
      "21.125–21.150 MHz（除去 21.1495–21.1505）",
    ] {
      assert_eq!(guard_span(plan, invalid), None, "{invalid}");
    }
    let lf = plan_for("2200m").expect("2200m");
    assert!(guard_span(lf, "136–137 kHz（除去 136.1–136.2 kHz）").is_some());
    assert!(guard_span(lf, "136–137（除去 136.1–136.2 kHz）").is_none());
  }

  #[test]
  fn cross_unit_ranges_never_draw_tracks() {
    let plan10 = plan_for("10m").expect("10m");
    assert!(rail_span(plan10, "29.3–29.51 kHz").is_none());
    assert_eq!(segment_width_pct(plan10, "28.0–28.2 kHz"), 0.0);
    assert!(rail_span(plan10, "29.7–29.8 MHz").is_none());
    assert_eq!(segment_width_pct(plan10, "27.9–28.2"), 0.0);
    let edge = rail_span(plan10, "29.699–29.700 MHz").expect("贴近上沿的窄段");
    assert_eq!((edge.left, edge.width), (99.5, 0.5));
    let plan15 = plan_for("15m").expect("15m");
    // 附注与波段同单位（带或不带单位）仍定位；换成 kHz 就拒绝，不画错位缺口。
    assert!(guard_span(plan15, "21.125–21.450 MHz（除去 21.1495–21.1505 MHz）").is_some());
    assert!(guard_span(plan15, "21.125–21.450 MHz（除去 21.1495–21.1505 kHz）").is_none());
    // 无单位按 MHz 计：kHz 波段的无单位范围与 kHz 范围一样判为跨单位。
    let lf = plan_for("2200m").expect("2200m");
    assert!(rail_span(lf, "135.7–137.8").is_none());
    assert!(rail_span(lf, "135.7–137.8 kHz").is_some());
  }

  #[test]
  fn mode_classes_cover_every_segment_modes_combination() {
    assert_eq!(ModeClass::of(SegmentModes::CW).slug(), "cw");
    assert_eq!(ModeClass::of(SegmentModes::NARROW).slug(), "narrow");
    assert_eq!(ModeClass::of(SegmentModes::PHONE).slug(), "phone");
    assert_eq!(ModeClass::of(SegmentModes::CW_NARROW).slug(), "cw-narrow");
    assert_eq!(ModeClass::of(SegmentModes::CW_PHONE).slug(), "cw-phone");
    assert_eq!(
      ModeClass::of(SegmentModes::PHONE_NARROW).slug(),
      "phone-narrow"
    );
    assert_eq!(ModeClass::of(SegmentModes::ALL).slug(), "all");
    let none = SegmentModes {
      cw: false,
      narrow: false,
      phone: false,
    };
    assert_eq!(ModeClass::of(none).slug(), "none");
    for plan in BAND_PLANS {
      for segment in plan.segments {
        assert_ne!(
          ModeClass::of(segment.modes),
          ModeClass::Unspecified,
          "{} {} 未指定模式",
          plan.band,
          segment.range
        );
      }
    }
  }

  #[test]
  fn reading_groups_cover_every_band_in_core_order() {
    let grouped: Vec<&str> = BAND_GROUPS
      .iter()
      .flat_map(|group| group.bands.iter().copied())
      .collect();
    let ordered: Vec<&str> = BAND_PLANS.iter().map(|plan| plan.band).collect();
    assert_eq!(grouped, ordered);
    assert_eq!(
      BAND_GROUPS
        .iter()
        .map(|group| group.bands.len())
        .collect::<Vec<_>>(),
      vec![2, 5, 5, 3]
    );
    assert_eq!(
      (0..BAND_GROUPS.len())
        .map(group_segment_count)
        .collect::<Vec<_>>(),
      vec![2, 10, 10, 11]
    );
    assert_eq!(group_segment_count(99), 0);
    assert!(grouped.iter().all(|band| plan_for(band).is_some()));
  }
}
