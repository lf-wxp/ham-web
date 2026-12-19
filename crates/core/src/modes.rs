//! 业余无线电数字语音与数据模式速查。

/// 一种数字模式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DigitalMode {
  pub name: &'static str,
  pub abbr: &'static str,
  /// 类型：数字语音 / 数据。
  pub kind: &'static str,
  pub bandwidth: &'static str,
  pub desc: &'static str,
}

const fn mode(
  name: &'static str,
  abbr: &'static str,
  kind: &'static str,
  bandwidth: &'static str,
  desc: &'static str,
) -> DigitalMode {
  DigitalMode {
    name,
    abbr,
    kind,
    bandwidth,
    desc,
  }
}

/// 常见数字语音与数据模式。
pub const DIGITAL_MODES: &[DigitalMode] = &[
  mode(
    "D-STAR",
    "D-STAR",
    "数字语音 / 数据",
    "6.25 kHz",
    "日本业余无线电联盟制定的数字语音与数据标准，支持中继台联网。",
  ),
  mode(
    "数字对讲",
    "DMR",
    "数字语音 / 数据",
    "12.5 kHz（TDMA 两路）",
    "欧洲电信标准协会标准，采用时分多址，一个信道可同时传两路语音。",
  ),
  mode(
    "融合数字语音",
    "YSF / C4FM",
    "数字语音 / 数据",
    "12.5 kHz",
    "八重洲 System Fusion，采用 C4FM 调制，可与模拟调频兼容。",
  ),
  mode(
    "开源数字语音",
    "FreeDV",
    "数字语音",
    "约 1.1 kHz",
    "基于开源 Codec2 声码器，可在 HF 窄带中传输数字话音。",
  ),
  mode(
    "开源数字语音协议",
    "M17",
    "数字语音 / 数据",
    "约 9 kHz（4FSK，4800 符号/秒）",
    "完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，面向开放生态。",
  ),
  mode(
    "FT8",
    "FT8",
    "数据",
    "约 50 Hz",
    "15 秒一个周期的弱信号数字模式，能在很弱的信号下完成简短通联。",
  ),
  mode(
    "FT4",
    "FT4",
    "数据",
    "约 90 Hz",
    "7.5 秒一个周期，适合竞赛等快速交换的弱信号模式。",
  ),
  mode(
    "JT65",
    "JT65",
    "数据",
    "约 180 Hz",
    "1 分钟一个周期，曾用于 EME 月面反射与 HF 小功率；现已淘汰，EME 改用 Q65（两者不兼容）。",
  ),
  mode(
    "PSK31",
    "PSK31",
    "数据",
    "约 31 Hz",
    "31.25 波特的窄带相移键控文字聊天模式。",
  ),
  mode(
    "无线电传",
    "RTTY",
    "数据",
    "约 270 Hz",
    "用频移键控传送文字，业余常用 45.45 波特、频移 170Hz。",
  ),
  mode(
    "慢扫描电视",
    "SSTV",
    "数据（图像）",
    "话音带宽内",
    "在话音带宽内逐行传送静止图像，国际空间站常开展 SSTV 活动。",
  ),
  mode(
    "位置报告",
    "APRS",
    "数据（AX.25）",
    "分组信道",
    "通过分组数据自动上报位置和短信息，国内常用 144.640MHz。",
  ),
  mode(
    "分组无线电",
    "Packet",
    "数据（AX.25）",
    "分组信道",
    "把数据分成带地址的数据包传输，常用 AX.25 协议。",
  ),
  mode(
    "弱信号报告",
    "WSPR",
    "数据",
    "约 6 Hz",
    "超窄带弱信号信标模式，用于探测与报告电波传播。",
  ),
  mode(
    "弱信号聊天",
    "JS8Call",
    "数据",
    "约 50 Hz",
    "基于 FT8 的信号结构，支持键盘实时文字聊天。",
  ),
  mode(
    "硬件 ARQ 数据",
    "PACTOR",
    "数据（邮件）",
    "约 500 Hz",
    "硬件 TNC 的 HF ARQ 协议，PACTOR 4 传输能力强，需专用调制解调器。",
  ),
  mode(
    "开源 ARQ 数据",
    "ARDOP",
    "数据（邮件）",
    "约 500 Hz / 1.6 kHz",
    "开源声卡 ARQ 调制，可作为 PACTOR 的替代用于 Winlink。",
  ),
  mode(
    "弱信号 Q65",
    "Q65",
    "数据",
    "可变（窄至数十 Hz）",
    "面向 EME 与极弱信号的现代模式，子模式可调；取代 JT65（两者不兼容）。",
  ),
  mode(
    "高速 ARQ 声卡调制",
    "VARA",
    "数据（邮件 / 文件）",
    "约 500 Hz / 2.3 kHz",
    "VARA HF / VARA FM 自适应速率 ARQ 调制，Winlink 无线邮件常用。",
  ),
];

/// 按用途选择数字模式。
pub const DIGITAL_USAGE: &[(&str, &str)] = &[
  ("弱信号远距离", "FT8 / FT4 / Q65 —— 极低信噪比下可靠解码。"),
  ("键盘实时聊天", "JS8Call / PSK31 / RTTY —— 逐字实时交流。"),
  ("竞赛快速交换", "FT4 / RTTY —— 周期短、交换快。"),
  (
    "EME 月面反射",
    "Q65 —— 对极弱信号与多普勒优化（JT65 已淘汰，与 Q65 不兼容）。",
  ),
  ("图像传输", "SSTV / 数字 SSTV —— 静止图像。"),
  ("位置与信标", "APRS / WSPR —— 广播位置或探测传播。"),
  (
    "应急邮件",
    "Winlink（Pactor / ARDOP / VARA）—— 收发电子邮件。",
  ),
];

/// 数字模式的两种呈现分族：类型原文含「数字语音」为语音，其余为数据。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModeFamily {
  Voice,
  Data,
}

impl ModeFamily {
  /// 页面上的呈现顺序：语音在前，数据在后。
  pub const ALL: [Self; 2] = [Self::Voice, Self::Data];
}

/// 按类型原文判定所属族（不重排、不改写类型原文）。
#[must_use]
pub fn mode_family(mode: &DigitalMode) -> ModeFamily {
  if mode.kind.contains("数字语音") {
    ModeFamily::Voice
  } else {
    ModeFamily::Data
  }
}

/// 某个族在 [`DIGITAL_MODES`] 中的下标与条目，顺序与原文一致。
#[must_use]
pub fn family_rows(family: ModeFamily) -> Vec<(usize, &'static DigitalMode)> {
  DIGITAL_MODES
    .iter()
    .enumerate()
    .filter(|(_, mode)| mode_family(mode) == family)
    .collect()
}

/// 一种类型原文及其模式数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct KindCount {
  pub kind: &'static str,
  pub count: usize,
  pub family: ModeFamily,
}

/// 按类型原文统计模式数，顺序为在 [`DIGITAL_MODES`] 中首次出现的顺序。
#[must_use]
pub fn kind_counts() -> Vec<KindCount> {
  let mut counts: Vec<KindCount> = Vec::new();
  for mode in DIGITAL_MODES {
    let family = mode_family(mode);
    if let Some(entry) = counts.iter_mut().find(|entry| entry.kind == mode.kind) {
      entry.count += 1;
    } else {
      counts.push(KindCount {
        kind: mode.kind,
        count: 1,
        family,
      });
    }
  }
  counts
}

/// 用途说明「——」之前提到的模式缩写（按出现位置排序，大小写不敏感）。
///
/// 缩写里的 ` / ` 分段分别匹配（如 `YSF / C4FM`）；整句原文不改写，chips 只做索引。
#[must_use]
pub fn usage_modes(text: &str) -> Vec<&'static str> {
  let head = text.split("——").next().unwrap_or(text).to_ascii_lowercase();
  let mut hits: Vec<(usize, &'static str)> = Vec::new();
  for mode in DIGITAL_MODES {
    let mut first: Option<usize> = None;
    for part in mode.abbr.split(" / ") {
      if let Some(at) = head.find(&part.to_ascii_lowercase()) {
        first = Some(first.map_or(at, |old| old.min(at)));
      }
    }
    if let Some(at) = first {
      hits.push((at, mode.abbr));
    }
  }
  hits.sort_by_key(|&(at, _)| at);
  hits.into_iter().map(|(_, abbr)| abbr).collect()
}

/// 带宽共用对数轴的最小频率（Hz）。
pub const BANDWIDTH_MIN_HZ: u32 = 5;

/// 带宽共用对数轴的最大频率（Hz）。
pub const BANDWIDTH_MAX_HZ: u32 = 20_000;

/// 带宽轴上的一个刻度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandwidthTick {
  pub hz: u32,
  pub label: &'static str,
  pub major: bool,
}

/// 带宽轴刻度（5Hz–20kHz 对数轴）；标签只放数字与单位缩写。
pub const BANDWIDTH_TICKS: &[BandwidthTick] = &[
  BandwidthTick {
    hz: 10,
    label: "10Hz",
    major: true,
  },
  BandwidthTick {
    hz: 100,
    label: "100",
    major: true,
  },
  BandwidthTick {
    hz: 1_000,
    label: "1k",
    major: true,
  },
  BandwidthTick {
    hz: 10_000,
    label: "10k",
    major: true,
  },
];

/// 频率在 5Hz–20kHz 对数轴上的百分比位置（0–100）；轴外频率取最近的端点。
#[must_use]
pub fn bandwidth_pos(hz: u32) -> f64 {
  crate::bandwidth::log_position(hz, BANDWIDTH_MIN_HZ, BANDWIDTH_MAX_HZ)
}

/// 把 `bandwidth` 原文解析成轴上的频率标记（Hz）。
///
/// 只为呈现派生：从原文里按出现顺序提取 `数字 + Hz / kHz` 读数，双档返回两个点；
/// 没有任何可落尺的数值（`话音带宽内` / `分组信道` / `可变（窄至数十 Hz）`）返回空表。
/// 任一部分无效或越界时也返回空表，只显示原文，不把残缺读数误画成刻度。
#[must_use]
pub fn bandwidth_marks(bandwidth: &str) -> Vec<u32> {
  // M17 末尾的调制说明含数字和「符号/秒」，不能按带宽分档。
  let text = bandwidth.trim();
  let readings = match text.split_once('（') {
    Some((head, note))
      if note
        .strip_suffix('）')
        .is_some_and(|s| !s.contains(['（', '）'])) =>
    {
      head
    }
    Some(_) => return Vec::new(),
    None => text,
  };
  crate::bandwidth::digital_marks(readings, BANDWIDTH_MIN_HZ, BANDWIDTH_MAX_HZ)
}

/// 把 Hz 格式化为范围总览读数（如 `6 Hz` / `12.5 kHz`）；最多保留两位小数并去掉尾零。
#[must_use]
pub fn format_hz(hz: u32) -> String {
  if hz < 1_000 {
    return format!("{hz} Hz");
  }
  let value = format!("{:.2}", f64::from(hz) / 1_000.0);
  format!("{} kHz", value.trim_end_matches('0').trim_end_matches('.'))
}

/// 全部可解析数值带宽的最小 / 最大读数（Hz）及对应模式缩写。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct BandwidthRange {
  pub min_hz: u32,
  pub max_hz: u32,
  pub narrowest: Vec<&'static str>,
  pub widest: Vec<&'static str>,
}

/// 从 [`DIGITAL_MODES`] 的带宽原文派生数值范围；没有任何可解析读数时返回 `None`。
#[must_use]
pub fn bandwidth_range() -> Option<BandwidthRange> {
  let parsed: Vec<(&'static str, u32, u32)> = DIGITAL_MODES
    .iter()
    .filter_map(|mode| {
      let marks = bandwidth_marks(mode.bandwidth);
      let low = *marks.iter().min()?;
      let high = *marks.iter().max()?;
      Some((mode.abbr, low, high))
    })
    .collect();
  let min_hz = parsed.iter().map(|&(_, low, _)| low).min()?;
  let max_hz = parsed.iter().map(|&(_, _, high)| high).max()?;
  let narrowest = parsed
    .iter()
    .filter(|&&(_, low, _)| low == min_hz)
    .map(|&(abbr, _, _)| abbr)
    .collect();
  let widest = parsed
    .iter()
    .filter(|&&(_, _, high)| high == max_hz)
    .map(|&(abbr, _, _)| abbr)
    .collect();
  Some(BandwidthRange {
    min_hz,
    max_hz,
    narrowest,
    widest,
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn modes_are_populated() {
    assert!(DIGITAL_MODES.len() >= 10);
    for m in DIGITAL_MODES {
      assert!(!m.name.is_empty());
      assert!(!m.abbr.is_empty());
      assert!(!m.bandwidth.is_empty());
    }
    assert!(DIGITAL_USAGE.len() >= 5);
  }

  #[test]
  fn families_split_voice_then_data_in_source_order() {
    let voice = family_rows(ModeFamily::Voice);
    let data = family_rows(ModeFamily::Data);
    assert_eq!(voice.len(), 5);
    assert_eq!(data.len(), 14);
    assert_eq!(
      voice.iter().map(|&(i, _)| i).collect::<Vec<_>>(),
      vec![0, 1, 2, 3, 4]
    );
    assert_eq!(
      data.iter().map(|&(i, _)| i).collect::<Vec<_>>(),
      (5..19).collect::<Vec<_>>()
    );
    assert_eq!(voice[0].1.abbr, "D-STAR");
    assert_eq!(voice[4].1.abbr, "M17");
    assert_eq!(data[0].1.abbr, "FT8");
    assert_eq!(data[13].1.abbr, "VARA");
    for &(_, mode) in &voice {
      assert!(mode.kind.contains("数字语音"));
    }
    for &(_, mode) in &data {
      assert!(!mode.kind.contains("数字语音"));
      assert!(mode.kind.starts_with("数据"));
    }
  }

  #[test]
  fn kind_counts_follow_first_appearance() {
    let kinds = kind_counts();
    let pairs: Vec<(&str, usize)> = kinds.iter().map(|k| (k.kind, k.count)).collect();
    assert_eq!(
      pairs,
      vec![
        ("数字语音 / 数据", 4),
        ("数字语音", 1),
        ("数据", 8),
        ("数据（图像）", 1),
        ("数据（AX.25）", 2),
        ("数据（邮件）", 2),
        ("数据（邮件 / 文件）", 1),
      ]
    );
    assert_eq!(kinds.iter().map(|k| k.count).sum::<usize>(), 19);
    assert_eq!(kinds[0].family, ModeFamily::Voice);
    assert_eq!(kinds[1].family, ModeFamily::Voice);
    assert_eq!(kinds[2].family, ModeFamily::Data);
  }

  #[test]
  fn bandwidth_marks_match_the_source_strings() {
    for mode in DIGITAL_MODES {
      let marks = bandwidth_marks(mode.bandwidth);
      match mode.abbr {
        "D-STAR" => assert_eq!(marks, vec![6_250]),
        "DMR" | "YSF / C4FM" => assert_eq!(marks, vec![12_500]),
        "FreeDV" => assert_eq!(marks, vec![1_100]),
        "M17" => assert_eq!(marks, vec![9_000]),
        "FT8" | "JS8Call" => assert_eq!(marks, vec![50]),
        "FT4" => assert_eq!(marks, vec![90]),
        "JT65" => assert_eq!(marks, vec![180]),
        "PSK31" => assert_eq!(marks, vec![31]),
        "RTTY" => assert_eq!(marks, vec![270]),
        "WSPR" => assert_eq!(marks, vec![6]),
        "PACTOR" => assert_eq!(marks, vec![500]),
        "ARDOP" => assert_eq!(marks, vec![500, 1_600]),
        "VARA" => assert_eq!(marks, vec![500, 2_300]),
        "SSTV" | "APRS" | "Packet" | "Q65" => assert!(marks.is_empty()),
        other => panic!("未覆盖的模式 {other}"),
      }
    }
  }

  #[test]
  fn bandwidth_marks_require_complete_readings_outside_the_note() {
    assert_eq!(bandwidth_marks("约 5Hz / 20 kHz"), [5, 20_000]);
    for invalid in [
      "",
      "话音带宽内",
      "约 4 Hz",
      "25 kHz",
      "1..5 kHz",
      "100 Hz / 25 kHz",
      "约 -50 Hz",
      ".5 kHz",
      "1e10 Hz",
      "100 Hz / 2.2 MHz",
      "500 / 1.6 kHz",
      "500 Hz / 1.6",
      "500 Hz /",
      "500 Hz（注）/ 1.6 MHz（注）",
      "500 Hz（注",
      "500 HzX",
    ] {
      assert!(bandwidth_marks(invalid).is_empty(), "{invalid}");
    }
  }

  #[test]
  fn format_hz_preserves_integer_zeros() {
    for hz in [0, 10, 50, 180, 500, 900, 999] {
      assert_eq!(format_hz(hz), format!("{hz} Hz"));
    }
    assert_eq!(format_hz(10_000), "10 kHz");
  }

  #[test]
  fn bandwidth_range_and_format_match_the_design_board() {
    let range = bandwidth_range().expect("模式带宽可解析");
    assert_eq!(range.min_hz, 6);
    assert_eq!(range.max_hz, 12_500);
    assert_eq!(range.narrowest, vec!["WSPR"]);
    assert_eq!(range.widest, vec!["DMR", "YSF / C4FM"]);
    assert_eq!(format_hz(range.min_hz), "6 Hz");
    assert_eq!(format_hz(range.max_hz), "12.5 kHz");
    assert_eq!(format_hz(6_250), "6.25 kHz");
    assert_eq!(format_hz(1_000), "1 kHz");
    assert_eq!(format_hz(9_000), "9 kHz");
  }

  #[test]
  fn axis_ticks_match_the_design_board_positions() {
    let labels: Vec<&str> = BANDWIDTH_TICKS.iter().map(|t| t.label).collect();
    assert_eq!(labels, vec!["10Hz", "100", "1k", "10k"]);
    let positions: Vec<String> = BANDWIDTH_TICKS
      .iter()
      .map(|tick| format!("{:.2}", bandwidth_pos(tick.hz)))
      .collect();
    assert_eq!(positions, vec!["8.36", "36.12", "63.88", "91.64"]);
    assert_eq!(format!("{:.2}", bandwidth_pos(BANDWIDTH_MIN_HZ)), "0.00");
    assert_eq!(format!("{:.2}", bandwidth_pos(BANDWIDTH_MAX_HZ)), "100.00");
  }

  #[test]
  fn usage_modes_follow_the_source_text() {
    let hits: Vec<Vec<&str>> = DIGITAL_USAGE
      .iter()
      .map(|&(_, text)| usage_modes(text))
      .collect();
    assert_eq!(
      hits,
      vec![
        vec!["FT8", "FT4", "Q65"],
        vec!["JS8Call", "PSK31", "RTTY"],
        vec!["FT4", "RTTY"],
        vec!["Q65"],
        vec!["SSTV"],
        vec!["APRS", "WSPR"],
        vec!["PACTOR", "ARDOP", "VARA"],
      ]
    );
    assert!(usage_modes("没有任何模式 —— 空").is_empty());
  }
}
