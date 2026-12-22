//! 常用频率速查：遇险应急、国际信标、呼叫频率、APRS 与数字模式常用频率。
//!
//! 页面层用到的派生值也放在这里：组级呈现元数据（英文小标 / 语义色 / 族标签 / 短名）、
//! 组内跨度、逐行波段与用途旗标，以及频点计数。它们都不改写 6 组 28 条原文；
//! 每条频点只在页面出现一次。

/// 一组频率。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FreqGroup {
  pub category: &'static str,
  /// (频率, 用途) 列表。
  pub freqs: &'static [(&'static str, &'static str)],
  /// 分组脚注（操作提醒这类正文），界面用 `data::kt` 翻译后显示；无则 `None`。
  pub note: Option<&'static str>,
}

/// 常用频率分组。
pub const FREQ_GROUPS: &[FreqGroup] = &[
  FreqGroup {
    category: "遇险与应急",
    freqs: &[
      ("2182 kHz", "海上遇险与呼叫（话音）"),
      ("121.5 MHz", "航空遇险（VHF）"),
      ("243.0 MHz", "航空遇险（军用）"),
      ("406.0–406.1 MHz", "卫星应急示位信标 EPIRB（COSPAS-SARSAT）"),
    ],
    note: None,
  },
  FreqGroup {
    category: "国际信标网络（NCDXF/IARU）",
    freqs: &[
      ("14.100 MHz", "20m 信标"),
      ("18.110 MHz", "17m 信标"),
      ("21.150 MHz", "15m 信标"),
      ("24.930 MHz", "12m 信标"),
      ("28.200 MHz", "10m 信标"),
    ],
    // 题库「信标工作频率 ±500Hz 内应避免发射」那条就落在这组频率上，速查页顺手给出来，
    // 免得读者只记住频点、不知道这几 kHz 是留给信标的保护带。
    note: Some("短波业余电台应避免在 IARU 信标工作频率 ±500Hz 范围内发射。"),
  },
  FreqGroup {
    category: "DX / SSB 呼叫",
    freqs: &[
      ("50.110 MHz", "6m DX 呼叫（SSB/CW）"),
      ("144.200 MHz", "2m SSB 呼叫"),
      ("432.100 MHz", "70cm SSB 呼叫"),
      ("29.600 MHz", "10m FM 呼叫"),
    ],
    note: None,
  },
  FreqGroup {
    category: "FM 呼叫（中国常用）",
    freqs: &[
      ("145.000 MHz", "2m FM 呼叫（中国常用）"),
      ("435.000 MHz", "70cm FM 呼叫（中国常用）"),
      (
        "145.500 MHz",
        "2m FM 呼叫（部分地区 / 国际惯例，与 145.000 择一约定）",
      ),
      ("438.500 MHz", "70cm FM 呼叫（部分地区约定）"),
    ],
    note: None,
  },
  FreqGroup {
    category: "APRS",
    freqs: &[
      ("144.390 MHz", "北美 APRS 常用频率"),
      ("144.640 MHz", "中国 APRS 常用频率"),
    ],
    note: None,
  },
  FreqGroup {
    category: "数字模式常用（FT8 / RTTY / SSTV / PSK）",
    freqs: &[
      ("7.074 MHz", "40m FT8"),
      ("14.074 MHz", "20m FT8"),
      ("21.074 MHz", "15m FT8"),
      ("28.074 MHz", "10m FT8"),
      ("50.313 MHz", "6m FT8"),
      ("144.174 MHz", "2m FT8"),
      ("14.080 MHz", "20m RTTY"),
      ("14.070 MHz", "20m PSK31"),
      ("14.230 MHz", "20m SSTV"),
    ],
    note: None,
  },
];

/// 组级语义色：只用于组号、徽标、旗标与分布条，不表示优先级或法规状态。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FreqTone {
  Red,
  Gold,
  Blue,
  Violet,
  Green,
}

impl FreqTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Red => "red",
      Self::Gold => "gold",
      Self::Blue => "blue",
      Self::Violet => "violet",
      Self::Green => "green",
    }
  }
}

/// 组级呈现元数据：英文小标、语义色、族标签与分布条短名。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FreqGroupMeta {
  /// 英文小标（各语言共用，不翻译）。
  pub en: &'static str,
  pub tone: FreqTone,
  /// 族标签（应急 / 信标 / 呼叫 / 数据），经知识库词典翻译。
  pub family: &'static str,
  /// 频点分布面板的短名（340px 窄栏内不截断），经知识库词典翻译。
  pub short: &'static str,
}

/// 6 组的呈现元数据，与 [`FREQ_GROUPS`] 下标一一对应。
pub const FREQ_GROUP_META: [FreqGroupMeta; 6] = [
  FreqGroupMeta {
    en: "DISTRESS & EMERGENCY",
    tone: FreqTone::Red,
    family: "应急",
    short: "遇险与应急",
  },
  FreqGroupMeta {
    en: "NCDXF / IARU BEACONS",
    tone: FreqTone::Gold,
    family: "信标",
    short: "国际信标",
  },
  FreqGroupMeta {
    en: "DX / SSB CALLING",
    tone: FreqTone::Blue,
    family: "呼叫",
    short: "DX / SSB 呼叫",
  },
  FreqGroupMeta {
    en: "FM CALLING",
    tone: FreqTone::Blue,
    family: "呼叫",
    short: "FM 呼叫",
  },
  FreqGroupMeta {
    en: "APRS",
    tone: FreqTone::Violet,
    family: "数据",
    short: "APRS",
  },
  FreqGroupMeta {
    en: "DIGITAL MODES",
    tone: FreqTone::Green,
    family: "数据",
    short: "数字模式",
  },
];

/// 一条频点的扫读元数据：波段徽标与用途旗标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FreqRowMeta {
  /// 波段徽标：`MF` / `VHF` / `UHF` 或 `20m`–`70cm`。
  pub band: &'static str,
  /// 用途旗标：必须是用途原文里的词。
  pub flag: &'static str,
}

/// 6 组逐行元数据，与 [`FREQ_GROUPS`] 每条频点一一对应。
pub const FREQ_ROW_META: [&[FreqRowMeta]; 6] = [
  &[
    FreqRowMeta {
      band: "MF",
      flag: "海上",
    },
    FreqRowMeta {
      band: "VHF",
      flag: "航空",
    },
    FreqRowMeta {
      band: "VHF",
      flag: "军用",
    },
    FreqRowMeta {
      band: "UHF",
      flag: "EPIRB",
    },
  ],
  &[
    FreqRowMeta {
      band: "20m",
      flag: "信标",
    },
    FreqRowMeta {
      band: "17m",
      flag: "信标",
    },
    FreqRowMeta {
      band: "15m",
      flag: "信标",
    },
    FreqRowMeta {
      band: "12m",
      flag: "信标",
    },
    FreqRowMeta {
      band: "10m",
      flag: "信标",
    },
  ],
  &[
    FreqRowMeta {
      band: "6m",
      flag: "SSB/CW",
    },
    FreqRowMeta {
      band: "2m",
      flag: "SSB",
    },
    FreqRowMeta {
      band: "70cm",
      flag: "SSB",
    },
    FreqRowMeta {
      band: "10m",
      flag: "FM",
    },
  ],
  &[
    FreqRowMeta {
      band: "2m",
      flag: "中国",
    },
    FreqRowMeta {
      band: "70cm",
      flag: "中国",
    },
    FreqRowMeta {
      band: "2m",
      flag: "部分地区",
    },
    FreqRowMeta {
      band: "70cm",
      flag: "部分地区",
    },
  ],
  &[
    FreqRowMeta {
      band: "2m",
      flag: "北美",
    },
    FreqRowMeta {
      band: "2m",
      flag: "中国",
    },
  ],
  &[
    FreqRowMeta {
      band: "40m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "20m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "15m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "10m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "6m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "2m",
      flag: "FT8",
    },
    FreqRowMeta {
      band: "20m",
      flag: "RTTY",
    },
    FreqRowMeta {
      band: "20m",
      flag: "PSK31",
    },
    FreqRowMeta {
      band: "20m",
      flag: "SSTV",
    },
  ],
];

/// 遇险组头部右对齐的频段名（组内含 kHz 与 MHz，不折算成 MHz 跨度）。
pub const FREQ_WATCH_SPAN: &str = "MF · VHF · UHF";

/// 信标保护带的键（把脚注原文里的 `±500Hz` 提出来做读数）。
pub const FREQ_GUARD_KEY: &str = "±500 Hz";

/// 频点总数（由各组长度求和派生）。
#[must_use]
pub fn total_freqs() -> usize {
  FREQ_GROUPS.iter().map(|group| group.freqs.len()).sum()
}

/// 最大组的频点数（频点分布条归一化用）。
#[must_use]
pub fn max_group_freqs() -> usize {
  FREQ_GROUPS
    .iter()
    .map(|group| group.freqs.len())
    .max()
    .unwrap_or(0)
}

/// 带脚注的组数（目前只有信标保护带这一条）。
#[must_use]
pub fn note_count() -> usize {
  FREQ_GROUPS
    .iter()
    .filter(|group| group.note.is_some())
    .count()
}

/// 把频率读数拆成数值与单位（只用于排版，不改原文单位）：`"121.5 MHz"` → `("121.5", "MHz")`。
#[must_use]
pub fn freq_split(freq: &str) -> (&str, &str) {
  freq.rsplit_once(' ').unwrap_or((freq, ""))
}

/// 组内 MHz 频点的最小–最大跨度（如 `14.100 – 28.200 MHz`；只有两条时写 `a / b MHz`）。
///
/// 只描述本组列出的频点，不是波段边界；含 kHz 等非 MHz 单位或无法解析时返回 `None`
/// （遇险组由 [`FREQ_WATCH_SPAN`] 给频段名，不做 MHz 折算）。
#[must_use]
pub fn group_span(group: &FreqGroup) -> Option<String> {
  let mut points = Vec::with_capacity(group.freqs.len());
  for &(freq, _) in group.freqs {
    let (value, unit) = freq_split(freq);
    if unit != "MHz" {
      return None;
    }
    let number: f64 = value.parse().ok()?;
    points.push((number, value));
  }
  let min_text = points.iter().min_by(|a, b| a.0.total_cmp(&b.0))?.1;
  let max_text = points.iter().max_by(|a, b| a.0.total_cmp(&b.0))?.1;
  if points.len() == 2 {
    Some(format!("{min_text} / {max_text} MHz"))
  } else {
    Some(format!("{min_text} – {max_text} MHz"))
  }
}

/// 根据频率（MHz）推断业余波段名称，无法归入常用业余波段时返回 `None`。
///
/// 边界来自 [`crate::bands::AMATEUR_BAND_EDGES`]（半开区间 `[下, 上)`），
/// 该常量是这些边界在全站的唯一事实来源，避免多处硬编码造成漂移。
///
/// 需要「未命中」这个信息的地方（界面要把「其他」翻译成当前语言）用这个；
/// 只把结果当数据串（日志、导入导出、按波段分组）的地方用 [`band_of`]。
#[must_use]
pub fn band_of_opt(freq_mhz: f64) -> Option<&'static str> {
  crate::bands::AMATEUR_BAND_EDGES
    .iter()
    .find(|(_, lo, hi)| (*lo..*hi).contains(&freq_mhz))
    .map(|(name, _, _)| *name)
}

/// 根据频率（MHz）推断业余波段名称，无法归入常用业余波段时返回「其他」。
///
/// 「其他」在这里是**数据值**（会写进日志、进导出文件、参与按波段分组），不是界面文案；
/// 界面要显示它时请走 [`band_of_opt`] + 词条，别把中文直接画到 en / es 界面上。
#[must_use]
pub fn band_of(freq_mhz: f64) -> &'static str {
  band_of_opt(freq_mhz).unwrap_or("其他")
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn frequencies_grouped() {
    let total: usize = FREQ_GROUPS.iter().map(|g| g.freqs.len()).sum();
    assert!(total >= 20, "应有足够多的频率条目，实际 {total}");
    for g in FREQ_GROUPS {
      assert!(!g.category.is_empty());
      for (f, u) in g.freqs {
        assert!(!f.is_empty());
        assert!(!u.is_empty());
      }
    }
  }

  #[test]
  fn band_lookup() {
    assert_eq!(band_of(14.074), "20m");
    assert_eq!(band_of(7.074), "40m");
    assert_eq!(band_of(144.5), "2m");
    assert_eq!(band_of(433.0), "70cm");
    assert_eq!(band_of(1.2), "其他");
    // 界面取这一支：未命中是 `None`，由页面翻成当前语言。
    assert_eq!(band_of_opt(433.0), Some("70cm"));
    assert_eq!(band_of_opt(1.2), None);
  }

  /// 信标那组必须带 ±500Hz 避让提醒：频点本身有 `beacons::BEACON_BANDS` 兜着，
  /// 但「别在保护带里发射」这条只在这里陈述，丢了就没有第二个来源。
  #[test]
  fn beacon_group_keeps_500hz_guard_note() {
    let beacon = FREQ_GROUPS
      .iter()
      .find(|g| g.category.contains("NCDXF"))
      .expect("应有国际信标网络分组");
    let note = beacon.note.expect("信标分组应带 ±500Hz 避让说明");
    assert!(note.contains("±500Hz"), "说明应写明保护带宽：{note}");
    assert!(note.contains("IARU"), "说明应点名 IARU：{note}");
    assert_eq!(FREQ_GUARD_KEY, "±500 Hz");
  }

  #[test]
  fn group_meta_matches_the_six_groups() {
    assert_eq!(FREQ_GROUP_META.len(), FREQ_GROUPS.len());
    let tones: Vec<&str> = FREQ_GROUP_META.iter().map(|m| m.tone.as_str()).collect();
    assert_eq!(tones, ["red", "gold", "blue", "blue", "violet", "green"]);
    for (meta, group) in FREQ_GROUP_META.iter().zip(FREQ_GROUPS) {
      assert!(!meta.en.is_empty(), "组 {} 缺英文小标", group.category);
      assert!(!meta.family.is_empty(), "组 {} 缺族标签", group.category);
      assert!(!meta.short.is_empty(), "组 {} 缺分布短名", group.category);
    }
  }

  #[test]
  fn row_meta_flags_come_from_usage_and_bands_follow_the_rule() {
    assert_eq!(FREQ_ROW_META.len(), FREQ_GROUPS.len());
    for (index, (rows, group)) in FREQ_ROW_META.iter().zip(FREQ_GROUPS).enumerate() {
      assert_eq!(
        rows.len(),
        group.freqs.len(),
        "第 {} 组行元数据条数不符",
        index + 1
      );
      for (meta, &(_, usage)) in rows.iter().zip(group.freqs) {
        assert!(
          usage.contains(meta.flag),
          "组 {} 的旗标「{}」不在用途「{usage}」里",
          index + 1,
          meta.flag
        );
        if index == 0 {
          continue;
        }
        if index == 4 {
          // APRS 两行原文没有波段前缀，按 144.x MHz 补业余波段徽标。
          assert_eq!(meta.band, "2m");
        } else {
          assert!(
            usage.starts_with(meta.band),
            "组 {} 的波段徽标「{}」应取自用途前缀「{usage}」",
            index + 1,
            meta.band
          );
        }
      }
    }
    let watch: Vec<&str> = FREQ_ROW_META[0].iter().map(|m| m.band).collect();
    assert_eq!(watch, ["MF", "VHF", "VHF", "UHF"]);
    assert_eq!(FREQ_WATCH_SPAN, "MF · VHF · UHF");
  }

  #[test]
  fn frequencies_counts_and_split_are_derived() {
    assert_eq!(FREQ_GROUPS.len(), 6);
    assert_eq!(total_freqs(), 28);
    assert_eq!(max_group_freqs(), 9);
    assert_eq!(note_count(), 1);
    assert_eq!(freq_split("2182 kHz"), ("2182", "kHz"));
    assert_eq!(freq_split("121.5 MHz"), ("121.5", "MHz"));
    assert_eq!(freq_split("406.0–406.1 MHz"), ("406.0–406.1", "MHz"));
    assert_eq!(freq_split("无单位"), ("无单位", ""));
  }

  #[test]
  fn group_spans_describe_listed_points() {
    assert_eq!(group_span(&FREQ_GROUPS[0]), None);
    let spans: Vec<String> = FREQ_GROUPS[1..]
      .iter()
      .map(|group| group_span(group).expect("其余 5 组都应以 MHz 计"))
      .collect();
    assert_eq!(
      spans,
      [
        "14.100 – 28.200 MHz",
        "29.600 – 432.100 MHz",
        "145.000 – 438.500 MHz",
        "144.390 / 144.640 MHz",
        "7.074 – 144.174 MHz",
      ]
    );
  }

  /// 数字模式层的「读法」是文案，不是新数据；这里锁住它所摘录的频点事实。
  #[test]
  fn digital_read_claims_hold() {
    let digital = &FREQ_GROUPS[5];
    let ft8: Vec<(&str, &str)> = digital
      .freqs
      .iter()
      .copied()
      .filter(|(_, usage)| usage.ends_with("FT8"))
      .collect();
    assert_eq!(ft8.len(), 6);
    let hf: Vec<&str> = ft8
      .iter()
      .filter(|(_, usage)| !usage.starts_with("6m") && !usage.starts_with("2m"))
      .map(|(freq, _)| *freq)
      .collect();
    assert_eq!(hf.len(), 4);
    for freq in &hf {
      assert!(freq.ends_with(".074 MHz"), "HF FT8 尾号应为 .074：{freq}");
    }
    assert!(ft8.contains(&("50.313 MHz", "6m FT8")));
    assert!(ft8.contains(&("144.174 MHz", "2m FT8")));
    for mode in ["RTTY", "PSK31", "SSTV"] {
      let hits: Vec<(&str, &str)> = digital
        .freqs
        .iter()
        .copied()
        .filter(|(_, usage)| usage.ends_with(mode))
        .collect();
      assert_eq!(hits.len(), 1, "{mode} 应只有一条");
      assert!(
        hits[0].1.starts_with("20m "),
        "{mode} 应在 20m：{}",
        hits[0].1
      );
    }
  }
}
