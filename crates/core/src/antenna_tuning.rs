//! 天线调试实操：天线分析仪与修剪流程。

/// 调试步骤。
pub const TUNING_STEPS: &[(&str, &str)] = &[
  ("1 初测", "用天线分析仪扫频，找到谐振点与驻波最低频率。"),
  ("2 判断", "谐振频率偏高说明天线偏短，偏低说明偏长。"),
  ("3 修剪", "逐次少量修剪或加长振子，每次后重新扫频。"),
  (
    "4 验证",
    "确认目标频率驻波比 < 2（理想 < 1.5），带宽满足需要。",
  ),
];

/// 调试要点。
pub const TUNING_TIPS: &[&str] = &[
  "修剪留有余量，宁长勿短（加长比截短容易）。",
  "测量时天线置于最终架设高度与位置，避免环境影响误判。",
  "馈线长度也会影响测量，尽量用分析仪直接测天线端。",
  "边测边记，避免来回反复。",
];

/// 一步调试流程的呈现元数据：`01`–`04` 编号、键与色相。
///
/// 词名与说明仍以 [`TUNING_STEPS`] 为唯一事实；这里的编号由词名前的 `1 `–`4 ` 提出，
/// 不再和词名一起重复显示。
pub struct TuningStepMeta {
  /// 两位序号（`01`–`04`）。
  pub no: &'static str,
  /// 步骤键（`sweep` / `judge` / `trim` / `verify`），供页面定位与小图选择。
  pub key: &'static str,
  /// 色相名（`blue` / `accent` / `gold` / `green`），由界面层映射到主题 token。
  pub tone: &'static str,
  /// 动作标签（`SWEEP` / `JUDGE` / `TRIM` / `VERIFY`），只服务扫读、不翻译。
  pub tag: &'static str,
}

/// 4 步调试流程的编号、键、色相与动作标签，顺序与 [`TUNING_STEPS`] 一致。
pub const TUNING_STEP_META: [TuningStepMeta; 4] = [
  TuningStepMeta {
    no: "01",
    key: "sweep",
    tone: "blue",
    tag: "SWEEP",
  },
  TuningStepMeta {
    no: "02",
    key: "judge",
    tone: "accent",
    tag: "JUDGE",
  },
  TuningStepMeta {
    no: "03",
    key: "trim",
    tone: "gold",
    tag: "TRIM",
  },
  TuningStepMeta {
    no: "04",
    key: "verify",
    tone: "green",
    tag: "VERIFY",
  },
];

/// 一条调试要点的呈现元数据：`T1`–`T4` 编号、键与色相。
pub struct TuningTipMeta {
  /// 要点编号（`T1`–`T4`）。
  pub no: &'static str,
  /// 要点键（`margin` / `inplace` / `at-antenna` / `record`）。
  pub key: &'static str,
  /// 色相名（`gold` / `blue` / `accent` / `green`），由界面层映射到主题 token。
  pub tone: &'static str,
}

/// 4 条调试要点的编号、键与色相，顺序与 [`TUNING_TIPS`] 一致。
pub const TUNING_TIP_META: [TuningTipMeta; 4] = [
  TuningTipMeta {
    no: "T1",
    key: "margin",
    tone: "gold",
  },
  TuningTipMeta {
    no: "T2",
    key: "inplace",
    tone: "blue",
  },
  TuningTipMeta {
    no: "T3",
    key: "at-antenna",
    tone: "accent",
  },
  TuningTipMeta {
    no: "T4",
    key: "record",
    tone: "green",
  },
];

/// 原文条目总数：4 个步骤词名 + 4 段说明 + 4 条要点。
pub fn tuning_record_count() -> usize {
  TUNING_STEPS.len() * 2 + TUNING_TIPS.len()
}

/// 去掉步骤名前的序号（`1 初测` / `1. Initial measurement` / `1. Medición inicial`）。
///
/// 序号由页面统一渲染成 `01`–`04`；没有序号前缀时原样返回（去掉首尾空白）。
pub fn strip_step_ordinal(text: &str) -> &str {
  let trimmed = text.trim();
  let rest = trimmed.trim_start_matches(|ch: char| ch.is_ascii_digit());
  if rest.len() == trimmed.len() {
    return trimmed;
  }
  let rest =
    rest.trim_start_matches(|ch: char| ch == '.' || ch == ')' || ch == '、' || ch.is_whitespace());
  if rest.is_empty() { trimmed } else { rest }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn antenna_tuning_data_populated() {
    assert!(TUNING_STEPS.len() >= 3);
    assert!(!TUNING_TIPS.is_empty());
  }

  #[test]
  fn step_and_tip_meta_align_with_the_source_rows() {
    assert_eq!(TUNING_STEP_META.len(), TUNING_STEPS.len());
    assert_eq!(TUNING_TIP_META.len(), TUNING_TIPS.len());
    assert_eq!(tuning_record_count(), 12);
    let tones = ["blue", "accent", "gold", "green"];
    for (index, meta) in TUNING_STEP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(tones.contains(&meta.tone), "未知色相：{}", meta.tone);
    }
    for (index, meta) in TUNING_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("T{}", index + 1));
      assert!(tones.contains(&meta.tone), "未知色相：{}", meta.tone);
    }
    let keys: Vec<&str> = TUNING_STEP_META.iter().map(|meta| meta.key).collect();
    assert_eq!(keys, ["sweep", "judge", "trim", "verify"]);
    let tags: Vec<&str> = TUNING_STEP_META.iter().map(|meta| meta.tag).collect();
    assert_eq!(tags, ["SWEEP", "JUDGE", "TRIM", "VERIFY"]);
    let tip_keys: Vec<&str> = TUNING_TIP_META.iter().map(|meta| meta.key).collect();
    assert_eq!(tip_keys, ["margin", "inplace", "at-antenna", "record"]);
  }

  #[test]
  fn strip_step_ordinal_removes_the_leading_number() {
    let names: Vec<&str> = TUNING_STEPS
      .iter()
      .map(|&(name, _)| strip_step_ordinal(name))
      .collect();
    assert_eq!(names, ["初测", "判断", "修剪", "验证"]);
    assert_eq!(
      strip_step_ordinal("1. Initial measurement"),
      "Initial measurement"
    );
    assert_eq!(
      strip_step_ordinal("1. Medición inicial"),
      "Medición inicial"
    );
    assert_eq!(strip_step_ordinal("2) Judge"), "Judge");
    assert_eq!(strip_step_ordinal("3、修剪"), "修剪");
    assert_eq!(strip_step_ordinal("初测"), "初测");
    assert_eq!(strip_step_ordinal(" 4 验证 "), "验证");
    assert_eq!(strip_step_ordinal("7"), "7");
  }
}
