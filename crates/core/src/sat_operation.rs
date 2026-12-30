//! 业余卫星通联（SAT operation）操作指南：FM 中继与线性转发器的完整 QSO 流程。
//!
//! 与 [`crate::satellites`]（频率表 / 过境预报）互补：本模块聚焦「怎么做一次完整通联」。

/// FM 卫星通联步骤。
pub const FM_STEPS: &[(&str, &str)] = &[
  (
    "1. 查过境",
    "先在「业余卫星」页查下次过境时间与最大仰角，提前 5 分钟到场准备。",
  ),
  (
    "2. 守听下行",
    "把电台调在下行频率守听，确认卫星已过境、转发器有人使用。",
  ),
  (
    "3. 设上行亚音",
    "FM 卫星上行需亚音：多数 67.0 Hz；SO-50 需先发 74.4 Hz 激活、再转 67.0 Hz。",
  ),
  (
    "4. 报呼号",
    "趁空隙只报自己的呼号（如「BG1ABC」），等待别人点你。",
  ),
  (
    "5. 交换报告",
    "报信号报告（59）与 Maidenhead 网格坐标，确认对方收到。",
  ),
  (
    "6. 结束让台",
    "通联务必简短，结束报 73 并让出信道给其他人。",
  ),
];

/// 线性转发器边带倒置（最容易混淆的核心规则）。
pub const INVERT_RULES: &[(&str, &str)] = &[
  (
    "模式 V/u",
    "上行 VHF、下行 UHF（如 FO-29）：上行 USB、下行 LSB。",
  ),
  (
    "模式 U/v",
    "上行 UHF、下行 VHF（如 AO-73）：上行 USB、下行 LSB。",
  ),
  (
    "边带倒置",
    "线性转发器固定「上行 USB → 下行 LSB」，收发边带相反；记不住就用 CW 最省心。",
  ),
  (
    "频率倒置",
    "倒置转发器：上行频率高的一端对应下行频率低的一端，调谐方向相反。",
  ),
  (
    "透明管道",
    "线性转发器是透明转发，你的上行会立刻从下行转发出来，能听到自己。",
  ),
];

/// 多普勒补偿策略。
pub const DOPPLER_TIPS: &[&str] = &[
  "过境接近（AOS）时卫星靠近，接收到的下行频率偏高，需把接收频率向上微调（约 +3～5 kHz）。",
  "过境最高点（TCA）多普勒归零，使用标称频率。",
  "过境远离（LOS）时卫星远离，接收到的下行频率偏低，需把接收频率向下微调。",
  "补偿方向对上行与下行相反：跟踪下行时按上述方向调整，若固定下行于标称（调上行）则方向相反；FM 卫星只需 ±3～5 kHz，线性转发器需全程跟踪上下行。",
];

/// 通联格式与礼仪。
pub const SAT_ETIQUETTE: &[&str] = &[
  "只报呼号、信号报告（59 / 599）与网格坐标，不做长篇闲聊。",
  "多人抢用同一转发器时，让信号弱、仰角低（即将出窗）的台优先。",
  "尽量用能同时收发的电台（全双工），否则边发边收会漏听。",
  "手持八木天线指向卫星，线性卫星需旋转天线匹配极化方向。",
];

/// 一次过境的四个相位（6 拍按 1 / 2 / 2 / 1 分组）。
///
/// `range` 是相位条 / 过境窗里的步骤范围，`en` 是相位条微标签、`short` 是过境窗短码
/// （相位条与过境窗用 `short`，步骤卡用 `step_short`——「通联」写作 `PASS`）；
/// `zh` 只用于与三语词条对照，`span` 是组内步骤数，合计等于 6 拍。
/// 相位只表示阅读顺序，不表示真实时刻。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SatPhaseMeta {
  pub range: &'static str,
  pub en: &'static str,
  pub short: &'static str,
  pub step_short: &'static str,
  pub zh: &'static str,
  pub tone: &'static str,
  pub span: usize,
}

/// 4 个过境相位（进场 / 捕获 / 通联 / 收尾）。
pub const SAT_PHASES: [SatPhaseMeta; 4] = [
  SatPhaseMeta {
    range: "01",
    en: "PRE-FLIGHT",
    short: "PRE",
    step_short: "PRE",
    zh: "进场",
    tone: "time",
    span: 1,
  },
  SatPhaseMeta {
    range: "02–03",
    en: "AOS",
    short: "AOS",
    step_short: "AOS",
    zh: "捕获",
    tone: "rx",
    span: 2,
  },
  SatPhaseMeta {
    range: "04–05",
    en: "TCA",
    short: "TCA",
    step_short: "PASS",
    zh: "通联",
    tone: "tx",
    span: 2,
  },
  SatPhaseMeta {
    range: "06",
    en: "LOS",
    short: "LOS",
    step_short: "LOS",
    zh: "收尾",
    tone: "ok",
    span: 1,
  },
];

/// 一条 FM 通联步骤的呈现元数据（与 [`FM_STEPS`] 源顺序一一对应）。
///
/// `phase` 是 [`SAT_PHASES`] 的下标；`keys` 是从原句里摘出的扫读词，不补新的操作。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SatStepMeta {
  pub no: &'static str,
  pub phase: usize,
  pub keys: &'static [&'static str],
}

/// 6 拍通联步骤的编号、相位与摘词（顺序同 [`FM_STEPS`]）。
pub const SAT_STEP_META: [SatStepMeta; 6] = [
  SatStepMeta {
    no: "01",
    phase: 0,
    keys: &["过境时间", "最大仰角", "提前 5 分钟"],
  },
  SatStepMeta {
    no: "02",
    phase: 1,
    keys: &["下行频率", "守听", "确认有人使用"],
  },
  SatStepMeta {
    no: "03",
    phase: 1,
    keys: &["67.0 Hz", "SO-50", "74.4 Hz"],
  },
  SatStepMeta {
    no: "04",
    phase: 2,
    keys: &["只报呼号", "BG1ABC", "等别人点你"],
  },
  SatStepMeta {
    no: "05",
    phase: 2,
    keys: &["59", "Maidenhead", "确认收到"],
  },
  SatStepMeta {
    no: "06",
    phase: 3,
    keys: &["简短", "73", "让出信道"],
  },
];

/// 一条线性转发器倒置规则的呈现元数据（与 [`INVERT_RULES`] 源顺序一一对应）。
///
/// 前两条是模式（`group == "mode"`，带 `tag` / `up` / `down` 频段块），后三条是同一条铁律的
/// 三个面（`group == "rule"`，带 `glyph` 小字形）；`tone` 决定卡片色条。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SatInvertMeta {
  pub group: &'static str,
  pub tag: &'static str,
  pub up: &'static str,
  pub down: &'static str,
  pub glyph: &'static str,
  pub tone: &'static str,
  pub keys: &'static [&'static str],
}

/// 5 条倒置规则的呈现元数据（顺序同 [`INVERT_RULES`]）。
pub const SAT_INVERT_META: [SatInvertMeta; 5] = [
  SatInvertMeta {
    group: "mode",
    tag: "V/u",
    up: "VHF",
    down: "UHF",
    glyph: "",
    tone: "tx",
    keys: &["VHF · 上行", "UHF · 下行", "FO-29"],
  },
  SatInvertMeta {
    group: "mode",
    tag: "U/v",
    up: "UHF",
    down: "VHF",
    glyph: "",
    tone: "tx",
    keys: &["UHF · 上行", "VHF · 下行", "AO-73"],
  },
  SatInvertMeta {
    group: "rule",
    tag: "",
    up: "",
    down: "",
    glyph: "sideband",
    tone: "mirror",
    keys: &["USB → LSB", "收发边带相反", "CW 最省心"],
  },
  SatInvertMeta {
    group: "rule",
    tag: "",
    up: "",
    down: "",
    glyph: "frequency",
    tone: "mirror",
    keys: &["高 ↔ 低", "调谐方向相反"],
  },
  SatInvertMeta {
    group: "rule",
    tag: "",
    up: "",
    down: "",
    glyph: "loop",
    tone: "mirror",
    keys: &["透明转发", "听到自己"],
  },
];

/// 一条多普勒要点的呈现元数据（与 [`DOPPLER_TIPS`] 源顺序一一对应）。
///
/// `station` 与 `dir` 是方向屏上的站点 / 方向标记，`title` 是从原文摘词的短标题。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SatDopplerMeta {
  pub no: &'static str,
  pub station: &'static str,
  pub dir: &'static str,
  pub tone: &'static str,
  pub keys: &'static [&'static str],
}

/// 4 条多普勒要点的编号、站点、方向与色相（顺序同 [`DOPPLER_TIPS`]）。
pub const SAT_DOPPLER_META: [SatDopplerMeta; 4] = [
  SatDopplerMeta {
    no: "01",
    station: "AOS",
    dir: "↑",
    tone: "tx",
    keys: &["下行偏高", "向上微调", "+3～5 kHz"],
  },
  SatDopplerMeta {
    no: "02",
    station: "TCA",
    dir: "0",
    tone: "time",
    keys: &["归零", "标称频率"],
  },
  SatDopplerMeta {
    no: "03",
    station: "LOS",
    dir: "↓",
    tone: "rx",
    keys: &["下行偏低", "向下微调"],
  },
  SatDopplerMeta {
    no: "04",
    station: "BOTH",
    dir: "⇄",
    tone: "mirror",
    keys: &["FM ±3～5 kHz", "线性全程跟踪", "方向相反"],
  },
];

/// 一条通联纪律卡的呈现元数据（与 [`SAT_ETIQUETTE`] 源顺序一一对应）。
///
/// `glyph` 是 44 × 40 线性小字形的种类，`en` 是等宽微标签，标题与摘词只从原句摘出。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SatEtiquetteMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub en: &'static str,
  pub keys: &'static [&'static str],
}

/// 4 条通联礼仪的编号、色相、字形与摘词（顺序同 [`SAT_ETIQUETTE`]）。
pub const SAT_ETIQUETTE_META: [SatEtiquetteMeta; 4] = [
  SatEtiquetteMeta {
    no: "01",
    tone: "accent",
    glyph: "three",
    en: "THREE ITEMS",
    keys: &["呼号", "59 / 599", "网格坐标"],
  },
  SatEtiquetteMeta {
    no: "02",
    tone: "blue",
    glyph: "priority",
    en: "PRIORITY",
    keys: &["信号弱", "仰角低", "即将出窗"],
  },
  SatEtiquetteMeta {
    no: "03",
    tone: "green",
    glyph: "duplex",
    en: "FULL DUPLEX",
    keys: &["同时收发", "避免漏听"],
  },
  SatEtiquetteMeta {
    no: "04",
    tone: "gold",
    glyph: "yagi",
    en: "AIM & POLARITY",
    keys: &["八木指向", "旋转天线", "匹配极化"],
  },
];

/// 去掉 core 标题前的 `1. ` 序号，返回步骤名；没有序号时原样返回。
#[must_use]
pub fn sat_step_name(title: &str) -> &str {
  let trimmed = title.trim_start();
  let bytes = trimmed.as_bytes();
  let digits = bytes.iter().take_while(|b| b.is_ascii_digit()).count();
  if digits == 0 {
    return trimmed;
  }
  let rest = &trimmed[digits..];
  match rest.strip_prefix(". ") {
    Some(name) => name.trim_start(),
    None => trimmed,
  }
}

/// 本页原文段数：6 × 2 + 5 × 2 + 4 + 4 = 30。
#[must_use]
pub fn sat_segment_count() -> usize {
  FM_STEPS.len() * 2 + INVERT_RULES.len() * 2 + DOPPLER_TIPS.len() + SAT_ETIQUETTE.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn sat_operation_data_populated() {
    assert!(FM_STEPS.len() >= 5);
    assert!(INVERT_RULES.len() >= 4);
    assert!(!DOPPLER_TIPS.is_empty());
    assert!(!SAT_ETIQUETTE.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(SAT_PHASES.len(), 4);
    assert_eq!(SAT_STEP_META.len(), FM_STEPS.len());
    assert_eq!(SAT_INVERT_META.len(), INVERT_RULES.len());
    assert_eq!(SAT_DOPPLER_META.len(), DOPPLER_TIPS.len());
    assert_eq!(SAT_ETIQUETTE_META.len(), SAT_ETIQUETTE.len());
    assert_eq!(
      SAT_STEP_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05", "06"]
    );
    assert_eq!(
      SAT_PHASES.map(|meta| meta.zh),
      ["进场", "捕获", "通联", "收尾"]
    );
    assert_eq!(
      SAT_PHASES.map(|meta| meta.range),
      ["01", "02–03", "04–05", "06"]
    );
    assert_eq!(
      SAT_PHASES.map(|meta| meta.en),
      ["PRE-FLIGHT", "AOS", "TCA", "LOS"]
    );
    assert_eq!(
      SAT_PHASES.map(|meta| meta.short),
      ["PRE", "AOS", "TCA", "LOS"]
    );
    assert_eq!(
      SAT_PHASES.map(|meta| meta.step_short),
      ["PRE", "AOS", "PASS", "LOS"]
    );
    assert_eq!(SAT_PHASES.map(|meta| meta.tone), ["time", "rx", "tx", "ok"]);
    assert_eq!(
      SAT_INVERT_META.map(|meta| meta.group),
      ["mode", "mode", "rule", "rule", "rule"]
    );
    assert_eq!(
      SAT_INVERT_META.map(|meta| meta.tag),
      ["V/u", "U/v", "", "", ""]
    );
    assert_eq!(
      SAT_INVERT_META.map(|meta| meta.glyph),
      ["", "", "sideband", "frequency", "loop"]
    );
    assert_eq!(
      SAT_INVERT_META.map(|meta| meta.tone),
      ["tx", "tx", "mirror", "mirror", "mirror"]
    );
    assert_eq!(
      SAT_DOPPLER_META.map(|meta| meta.station),
      ["AOS", "TCA", "LOS", "BOTH"]
    );
    assert_eq!(SAT_DOPPLER_META.map(|meta| meta.dir), ["↑", "0", "↓", "⇄"]);
    assert_eq!(
      SAT_DOPPLER_META.map(|meta| meta.tone),
      ["tx", "time", "rx", "mirror"]
    );
    assert_eq!(
      SAT_ETIQUETTE_META.map(|meta| meta.tone),
      ["accent", "blue", "green", "gold"]
    );
    assert_eq!(
      SAT_ETIQUETTE_META.map(|meta| meta.glyph),
      ["three", "priority", "duplex", "yagi"]
    );
    assert_eq!(
      SAT_ETIQUETTE_META.map(|meta| meta.en),
      ["THREE ITEMS", "PRIORITY", "FULL DUPLEX", "AIM & POLARITY"]
    );
  }

  #[test]
  fn phase_spans_cover_every_step_in_order() {
    let total: usize = SAT_PHASES.iter().map(|meta| meta.span).sum();
    assert_eq!(total, FM_STEPS.len());
    let mut index = 0;
    for (phase, meta) in SAT_PHASES.iter().enumerate() {
      for step in &SAT_STEP_META[index..index + meta.span] {
        assert_eq!(step.phase, phase);
      }
      let first = SAT_STEP_META[index].no;
      let last = SAT_STEP_META[index + meta.span - 1].no;
      let expected = if meta.span == 1 {
        first.to_owned()
      } else {
        format!("{first}–{last}")
      };
      assert_eq!(meta.range, expected);
      index += meta.span;
    }
  }

  #[test]
  fn step_names_drop_the_numeric_prefix() {
    let names: Vec<&str> = FM_STEPS
      .iter()
      .map(|(title, _)| sat_step_name(title))
      .collect();
    assert_eq!(
      names,
      [
        "查过境",
        "守听下行",
        "设上行亚音",
        "报呼号",
        "交换报告",
        "结束让台"
      ]
    );
    for (index, (title, _)) in FM_STEPS.iter().enumerate() {
      let prefix = format!("{}. ", index + 1);
      assert!(title.starts_with(&prefix), "{title}");
      assert_eq!(sat_step_name(title), &title[prefix.len()..]);
    }
    assert_eq!(sat_step_name("无名步骤"), "无名步骤");
    assert_eq!(sat_step_name("2.5 步"), "2.5 步");
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in SAT_PHASES {
      assert!(
        !meta.range.is_empty()
          && !meta.en.is_empty()
          && !meta.short.is_empty()
          && !meta.step_short.is_empty()
          && !meta.zh.is_empty()
          && !meta.tone.is_empty()
      );
      assert!(meta.span >= 1);
    }
    for meta in SAT_STEP_META {
      assert!(!meta.no.is_empty());
      assert!(meta.phase < SAT_PHASES.len());
      assert!(!meta.keys.is_empty());
      assert!(meta.keys.iter().all(|key| !key.is_empty()));
    }
    for meta in SAT_INVERT_META {
      assert!(!meta.group.is_empty() && !meta.tone.is_empty());
      assert!(matches!(meta.group, "mode" | "rule"));
      assert!(!meta.keys.is_empty() && meta.keys.iter().all(|key| !key.is_empty()));
      if meta.group == "mode" {
        assert!(!meta.tag.is_empty() && !meta.up.is_empty() && !meta.down.is_empty());
        assert!(meta.glyph.is_empty());
      } else {
        assert!(meta.tag.is_empty() && meta.up.is_empty() && meta.down.is_empty());
        assert!(!meta.glyph.is_empty());
      }
    }
    for meta in SAT_DOPPLER_META {
      assert!(!meta.no.is_empty() && !meta.station.is_empty() && !meta.dir.is_empty());
      assert!(!meta.tone.is_empty() && !meta.keys.is_empty());
      assert!(meta.keys.iter().all(|key| !key.is_empty()));
    }
    for meta in SAT_ETIQUETTE_META {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty() && !meta.glyph.is_empty());
      assert!(!meta.en.is_empty() && !meta.keys.is_empty());
      assert!(meta.keys.iter().all(|key| !key.is_empty()));
    }
  }

  #[test]
  fn segment_count_matches_the_four_source_tables() {
    assert_eq!(sat_segment_count(), 30);
    assert_eq!(
      sat_segment_count(),
      FM_STEPS.len() * 2 + INVERT_RULES.len() * 2 + DOPPLER_TIPS.len() + SAT_ETIQUETTE.len()
    );
  }
}
