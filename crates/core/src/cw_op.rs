//! CW 操作规范与常用缩语：CW 通联中的专用缩语与礼仪。

/// 常用 CW 缩语（区别于 Q 简语）。
pub const CW_ABBREVIATIONS: &[(&str, &str)] = &[
  ("DE", "from，来自（分隔双方呼号，如 BG4XYZ DE JA1ABC）"),
  ("K", "over，请讲（邀请对方发射）"),
  ("BK", "break，打断/快速切换收发"),
  ("R", "收到，Roger"),
  ("73", "祝福，best regards"),
  ("88", "祝福（对女士，love and kisses）"),
  ("SK", "结束通联，silent key（也指已故台友）"),
  ("CQ", "普遍呼叫"),
  ("RST", "信号报告（可懂度/强度/音调）"),
  ("QRL?", "频率是否被占用（Q 简语）"),
];

/// 操作要点。
pub const CW_TIPS: &[&str] = &[
  "发送前先听，确认频率空闲再呼叫。",
  "报呼号至少两遍，速度以对方能抄收为准。",
  "对方发送时耐心等待，使用 K/BK 正确交接。",
  "结束用 73 或 SK，简洁清晰。",
];

/// 按完整缩语查原文释义，保留 `QRL?` 等代码中的标点。
#[must_use]
pub fn meaning_of(code: &str) -> Option<&'static str> {
  CW_ABBREVIATIONS
    .iter()
    .find_map(|&(abbr, meaning)| (abbr == code).then_some(meaning))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn meaning_of_returns_each_original_definition() {
    for &(code, meaning) in CW_ABBREVIATIONS {
      assert_eq!(meaning_of(code), Some(meaning), "{code}");
    }
  }

  #[test]
  fn meaning_of_rejects_unknown_or_incomplete_codes() {
    for code in ["", "QRL", "UNKNOWN"] {
      assert_eq!(meaning_of(code), None, "{code}");
    }
  }

  #[test]
  fn cw_op_data_populated() {
    assert!(CW_ABBREVIATIONS.len() >= 6);
    assert!(!CW_TIPS.is_empty());
  }
}
