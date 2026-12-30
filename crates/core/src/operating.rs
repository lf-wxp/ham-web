//! 通联实务速查：通联流程、日志字段、QSL 卡片、中继台使用、接地与防雷。

/// 一次标准通联的流程。
pub const CONTACT_STEPS: &[(&str, &str)] = &[
  (
    "发起呼叫",
    "CQ CQ CQ, this is BG4XXX calling CQ and standing by.",
  ),
  (
    "应答确认",
    "对方回应后，报双方呼号并给出信号报告（如 59）。",
  ),
  ("交换信息", "简短交换姓名、QTH 位置、设备等信息。"),
  ("通联结束", "致 73，再次报双方呼号，结束并转入守听。"),
];

/// 通联日志应记录的字段。
pub const LOG_FIELDS: &[(&str, &str)] = &[
  ("日期", "通联日期（建议用 UTC）"),
  ("时间", "通联开始时间（UTC）"),
  ("频率", "本次通联所用频率"),
  ("模式", "CW / SSB / FM / FT8 等"),
  ("对方呼号", "通联对象呼号"),
  ("信号报告", "RST 或 RS 报告"),
  ("备注", "对方 QTH、设备、姓名等"),
];

/// QSL 卡片应包含的信息。
pub const QSL_FIELDS: &[(&str, &str)] = &[
  ("双方呼号", "本台呼号与对方呼号"),
  ("确认内容", "日期、时间、频率、模式、信号报告"),
  ("双方信息", "操作员姓名、QTH、设备"),
  ("签名", "操作员签名确认"),
];

/// 中继台使用要点。
pub const REPEATER_TIPS: &[&str] = &[
  "中继台上下行异频：上行是你的发射频率，下行是收听频率，二者之差为频差。",
  "多数中继台发射时需加亚音（CTCSS），否则无法打开中继。",
  "上台先报呼号，通联简短，留出间隔让其他台插入。",
  "VHF 频差通常 0.6 MHz，UHF 通常 5 MHz。",
];

/// 接地与防雷要点。
pub const GROUNDING_TIPS: &[&str] = &[
  "电台、馈线与天线的良好接地是防雷与安全的基础。",
  "馈线进入室内前应加装避雷器并就近接地。",
  "雷电天气应断开天线与电源，切勿操作电台。",
  "天线应远离架空电力线，防止触电与感应雷击。",
];

/// 一条通联流程卡的呈现元数据（与 [`CONTACT_STEPS`] 源顺序一一对应）。
///
/// `no` 与 `en` 只作版面标签；`tone` 决定卡片上沿 2px 色条；`tx` 只决定第 1 条用发信屏
/// 呈现那句英文 CQ 句，不表示时长或进度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpStepMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub tx: bool,
}

/// 4 拍通联流程的编号、英文动作标签、色相与是否用发信屏（顺序同 [`CONTACT_STEPS`]）。
pub const OP_STEP_META: [OpStepMeta; 4] = [
  OpStepMeta {
    no: "01",
    en: "CALL",
    tone: "blue",
    tx: true,
  },
  OpStepMeta {
    no: "02",
    en: "REPLY",
    tone: "blue",
    tx: false,
  },
  OpStepMeta {
    no: "03",
    en: "EXCHANGE",
    tone: "blue",
    tx: false,
  },
  OpStepMeta {
    no: "04",
    en: "CLOSE",
    tone: "accent",
    tx: false,
  },
];

/// 一个 QSL 卡面区块的呈现元数据（与 [`QSL_FIELDS`] 源顺序一一对应）。
///
/// `mark` 是卡面左上角的 A–D 区块标记，只用于定位，不改变区块顺序。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpQslMeta {
  pub mark: &'static str,
}

/// 4 个 QSL 卡面区块的 A–D 标记（顺序同 [`QSL_FIELDS`]）。
pub const OP_QSL_META: [OpQslMeta; 4] = [
  OpQslMeta { mark: "A" },
  OpQslMeta { mark: "B" },
  OpQslMeta { mark: "C" },
  OpQslMeta { mark: "D" },
];

/// 一条中继要点的呈现元数据（与 [`REPEATER_TIPS`] 源顺序一一对应）。
///
/// `short` 全部从对应原文摘词，不补做法；`tone` 只作数据标注。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpRepeaterMeta {
  pub no: &'static str,
  pub short: &'static str,
  pub tone: &'static str,
}

/// 4 条中继要点的编号、短标签与色相（顺序同 [`REPEATER_TIPS`]）。
pub const OP_REPEATER_META: [OpRepeaterMeta; 4] = [
  OpRepeaterMeta {
    no: "01",
    short: "异频",
    tone: "accent",
  },
  OpRepeaterMeta {
    no: "02",
    short: "亚音",
    tone: "blue",
  },
  OpRepeaterMeta {
    no: "03",
    short: "先报呼号",
    tone: "green",
  },
  OpRepeaterMeta {
    no: "04",
    short: "频差",
    tone: "gold",
  },
];

/// 一条接地与防雷检查项的呈现元数据（与 [`GROUNDING_TIPS`] 源顺序一一对应）。
///
/// `name` 与 `tag` 从原文摘词：`tag` 是等宽英文短标，颜色之外还有文字通道，
/// 语义不单独靠颜色承载。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpGroundMeta {
  pub no: &'static str,
  pub name: &'static str,
  pub tag: &'static str,
  pub tone: &'static str,
}

/// 4 条接地与防雷检查项的编号、短名、英文短标与语气色（顺序同 [`GROUNDING_TIPS`]）。
pub const OP_GROUND_META: [OpGroundMeta; 4] = [
  OpGroundMeta {
    no: "01",
    name: "接地",
    tag: "GROUND",
    tone: "green",
  },
  OpGroundMeta {
    no: "02",
    name: "避雷器",
    tag: "ARRESTER",
    tone: "blue",
  },
  OpGroundMeta {
    no: "03",
    name: "雷电",
    tag: "STORM",
    tone: "red",
  },
  OpGroundMeta {
    no: "04",
    name: "电力线",
    tag: "POWER LINE",
    tone: "gold",
  },
];

/// 页头工序单的一行（呈现派生，不是新数据）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct OpRunMeta {
  pub no: &'static str,
  pub en: &'static str,
}

/// 5 道工序的编号与英文小标：流程 / 日志 / QSL / 中继 / 接地
/// （顺序与 [`op_group_len`] 的下标一致）。
pub const OP_RUN_META: [OpRunMeta; 5] = [
  OpRunMeta {
    no: "01",
    en: "SEQUENCE",
  },
  OpRunMeta {
    no: "02",
    en: "LOGBOOK",
  },
  OpRunMeta {
    no: "03",
    en: "QSL CARD",
  },
  OpRunMeta {
    no: "04",
    en: "REPEATER",
  },
  OpRunMeta {
    no: "05",
    en: "GROUNDING",
  },
];

/// 第 `index` 道工序的条目数（0 流程 / 1 日志 / 2 QSL / 3 中继 / 4 接地），
/// 工序单的规模读数由源表长度派生。
#[must_use]
pub fn op_group_len(index: usize) -> usize {
  [
    CONTACT_STEPS.len(),
    LOG_FIELDS.len(),
    QSL_FIELDS.len(),
    REPEATER_TIPS.len(),
    GROUNDING_TIPS.len(),
  ][index]
}

/// 本页条目总数：4 + 7 + 4 + 4 + 4 = 23。
#[must_use]
pub fn op_item_count() -> usize {
  (0..OP_RUN_META.len()).map(op_group_len).sum()
}

/// 本页原文段数：4 对 + 7 对 + 4 对 + 4 条 + 4 条 = 38。
#[must_use]
pub fn op_segment_count() -> usize {
  CONTACT_STEPS.len() * 2
    + LOG_FIELDS.len() * 2
    + QSL_FIELDS.len() * 2
    + REPEATER_TIPS.len()
    + GROUNDING_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  #[test]
  fn operating_data_populated() {
    assert!(!CONTACT_STEPS.is_empty());
    assert!(!LOG_FIELDS.is_empty());
    assert!(!QSL_FIELDS.is_empty());
    assert!(!REPEATER_TIPS.is_empty());
    assert!(!GROUNDING_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(OP_STEP_META.len(), CONTACT_STEPS.len());
    assert_eq!(OP_QSL_META.len(), QSL_FIELDS.len());
    assert_eq!(OP_REPEATER_META.len(), REPEATER_TIPS.len());
    assert_eq!(OP_GROUND_META.len(), GROUNDING_TIPS.len());
    assert_eq!(OP_RUN_META.len(), 5);
    assert_eq!(OP_STEP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    assert_eq!(
      OP_STEP_META.map(|meta| meta.en),
      ["CALL", "REPLY", "EXCHANGE", "CLOSE"]
    );
    assert_eq!(
      OP_STEP_META.map(|meta| meta.tone),
      ["blue", "blue", "blue", "accent"]
    );
    assert_eq!(
      OP_STEP_META.map(|meta| meta.tx),
      [true, false, false, false]
    );
    assert_eq!(OP_QSL_META.map(|meta| meta.mark), ["A", "B", "C", "D"]);
    assert_eq!(
      OP_REPEATER_META.map(|meta| meta.no),
      ["01", "02", "03", "04"]
    );
    assert_eq!(
      OP_REPEATER_META.map(|meta| meta.short),
      ["异频", "亚音", "先报呼号", "频差"]
    );
    assert_eq!(
      OP_REPEATER_META.map(|meta| meta.tone),
      ["accent", "blue", "green", "gold"]
    );
    assert_eq!(OP_GROUND_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    assert_eq!(
      OP_GROUND_META.map(|meta| meta.name),
      ["接地", "避雷器", "雷电", "电力线"]
    );
    assert_eq!(
      OP_GROUND_META.map(|meta| meta.tag),
      ["GROUND", "ARRESTER", "STORM", "POWER LINE"]
    );
    assert_eq!(
      OP_GROUND_META.map(|meta| meta.tone),
      ["green", "blue", "red", "gold"]
    );
    assert_eq!(
      OP_RUN_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05"]
    );
    assert_eq!(
      OP_RUN_META.map(|meta| meta.en),
      ["SEQUENCE", "LOGBOOK", "QSL CARD", "REPEATER", "GROUNDING"]
    );
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in OP_STEP_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty() && !meta.tone.is_empty());
    }
    for meta in OP_QSL_META {
      assert!(!meta.mark.is_empty());
    }
    for meta in OP_REPEATER_META {
      assert!(!meta.no.is_empty() && !meta.short.is_empty() && !meta.tone.is_empty());
    }
    for meta in OP_GROUND_META {
      assert!(!meta.no.is_empty() && !meta.name.is_empty());
      assert!(!meta.tag.is_empty() && !meta.tone.is_empty());
    }
    for meta in OP_RUN_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty());
    }
  }

  #[test]
  fn short_tags_are_quoted_from_their_own_sentence() {
    for (meta, tip) in OP_REPEATER_META.iter().zip(REPEATER_TIPS) {
      assert!(
        tip.contains(meta.short),
        "短标签「{}」不在原文里：{tip}",
        meta.short
      );
    }
    for (meta, tip) in OP_GROUND_META.iter().zip(GROUNDING_TIPS) {
      assert!(
        tip.contains(meta.name),
        "短名「{}」不在原文里：{tip}",
        meta.name
      );
    }
    // 第 1 条与第 4 条共用「频差」两个字：短标签只摘词，不补做法。
    assert!(REPEATER_TIPS[3].contains(OP_REPEATER_META[3].short));
  }

  #[test]
  fn operating_counts_are_derived_from_the_source_tables() {
    assert_eq!(OP_RUN_META.len(), 5);
    assert_eq!(
      (0..OP_RUN_META.len()).map(op_group_len).collect::<Vec<_>>(),
      [4, 7, 4, 4, 4]
    );
    assert_eq!(op_item_count(), 23);
    assert_eq!(op_segment_count(), 38);
    let strings = CONTACT_STEPS.len() * 2
      + LOG_FIELDS.len() * 2
      + QSL_FIELDS.len() * 2
      + REPEATER_TIPS.len()
      + GROUNDING_TIPS.len();
    assert_eq!(op_segment_count(), strings);
  }

  #[test]
  fn operating_strings_are_thirty_eight_distinct_segments() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, text) in CONTACT_STEPS {
      all.extend([name, text]);
    }
    for &(name, text) in LOG_FIELDS {
      all.extend([name, text]);
    }
    for &(name, text) in QSL_FIELDS {
      all.extend([name, text]);
    }
    all.extend(REPEATER_TIPS.iter().copied());
    all.extend(GROUNDING_TIPS.iter().copied());
    assert_eq!(all.len(), op_segment_count());
    let unique: HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
