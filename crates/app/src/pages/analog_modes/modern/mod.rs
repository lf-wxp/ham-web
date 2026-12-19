//! 模拟模式（现代风）：按设计板 `pg_analog_modes` 落成 S9「模式台」（MODE BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签、5 行带宽谱）→ 模式机架（共用 100Hz–30kHz 对数带宽尺的 5 条模式 ×
//! 7 字段）→ 边带惯例（10MHz 分界双泳道 + 特殊波段整行 + 适用范围）→
//! 模拟 vs 数字波形卡。
//!
//! 数据口径：5 条模式、4 条边带惯例、2 组对比全部来自 `ham_web_core::analog_modes`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。带宽条的位置由 core 的
//! `bandwidth_marks` / `bandwidth_pos` 从带宽原文派生，泳道波段 chips 从条文括注提取；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考不进产品页。

mod band_track;
mod compare;
mod compare_card;
mod compare_glyph;
mod head;
mod lane;
mod mode_row;
mod page;
mod rack;
mod sideband;
mod spectrum;

use ham_web_core::analog_modes::{ANALOG_MODES, ANALOG_VS_DIGITAL, SIDEBAND_RULES, bandwidth_pos};
use ham_web_core::text::format_ordinal as mode_no;

use crate::i18n::{pair, t, tp};

pub(crate) use page::ModernAnalogModesPage;

/// 边带惯例条文在 `SIDEBAND_RULES` 中的分组下标：前三条是三条泳道，最后一条是适用范围。
pub(super) const RULE_LSB: usize = 0;
pub(super) const RULE_USB: usize = 1;
pub(super) const RULE_SPECIAL: usize = 2;
pub(super) const RULE_SCOPE: usize = 3;

/// 对比组的波形语义：`ANALOG_VS_DIGITAL` 里标题是「数字模式」的那组才是离散编码。
/// 按原文标题判定而不认序号，数据表重排时不会把波形画反。
pub(super) fn is_digital_compare(title: &str) -> bool {
  title == "数字模式"
}

/// 刻度在 100Hz–30kHz 对数轴上的 `data-major` 值与 `left` 样式（轴与行轨道共用）。
pub(super) fn tick_placement(hz: u32, major: bool) -> (&'static str, String) {
  let major = if major { "1" } else { "0" };
  (major, format!("left:{:.2}%", bandwidth_pos(hz)))
}

/// 「N 模式」复数文案。
fn mode_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.am-mode-count", count, &[&n])
}

/// 「N 条惯例」复数文案。
fn rule_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.am-rule-count", count, &[&n])
}

/// 「N 组对比」复数文案。
fn compare_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.am-compare-count", count, &[&n])
}

/// 页头读数：`5 模式 · 4 条惯例 · 2 组对比`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &mode_count_text(ANALOG_MODES.len()),
      &rule_count_text(SIDEBAND_RULES.len()),
    ),
    &compare_count_text(ANALOG_VS_DIGITAL.len()),
  )
}

/// 模式机架面板头口径：`5 模式 · 7 字段 · 同一把对数尺`。
pub(super) fn rack_meta_text() -> String {
  pair(
    &mode_count_text(ANALOG_MODES.len()),
    &t("knowledge.am-rack-fields"),
  )
}

/// 边带惯例面板头口径：`4 条 · 按 10MHz 分界`。
pub(super) fn side_meta_text() -> String {
  let n = SIDEBAND_RULES.len().to_string();
  tp("knowledge.am-side-meta", SIDEBAND_RULES.len(), &[&n])
}

/// 对比面板头口径：`2 组 · 一句话对比`。
pub(super) fn compare_meta_text() -> String {
  let n = ANALOG_VS_DIGITAL.len().to_string();
  tp("knowledge.am-compare-meta", ANALOG_VS_DIGITAL.len(), &[&n])
}

/// 模式行的 `data-mode` 标识：缩写小写（`cw` / `ssb` / `am` / `fm` / `sstv`）。
pub(super) fn mode_key(abbr: &str) -> String {
  abbr.to_ascii_lowercase()
}

#[cfg(test)]
mod tests {
  use ham_web_core::analog_modes::BANDWIDTH_TICKS;

  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(summary_text(), "5 模式 · 4 条惯例 · 2 组对比");
    assert_eq!(rack_meta_text(), "5 模式 · 7 字段 · 同一把对数尺");
    assert_eq!(side_meta_text(), "4 条 · 按 10MHz 分界");
    assert_eq!(compare_meta_text(), "2 组 · 一句话对比");
  }

  #[test]
  fn sideband_rules_keep_the_three_lanes_and_scope_layout() {
    // lane / 特殊波段 / 适用范围按固定下标取用；数据表增删时必须先更新页面分组。
    assert_eq!(SIDEBAND_RULES.len(), 4);
    assert!(SIDEBAND_RULES[RULE_LSB].contains("LSB"));
    assert!(SIDEBAND_RULES[RULE_USB].contains("USB"));
    assert!(SIDEBAND_RULES[RULE_SPECIAL].contains("USB"));
    assert!(SIDEBAND_RULES[RULE_SCOPE].contains("边带约定"));
  }

  #[test]
  fn compare_pairs_stay_in_analog_then_digital_order() {
    assert_eq!(ANALOG_VS_DIGITAL.len(), 2);
    assert_eq!(ANALOG_VS_DIGITAL[0].0, "模拟模式");
    assert_eq!(ANALOG_VS_DIGITAL[1].0, "数字模式");
    assert!(!is_digital_compare(ANALOG_VS_DIGITAL[0].0));
    assert!(is_digital_compare(ANALOG_VS_DIGITAL[1].0));
  }

  #[test]
  fn tick_placement_matches_the_log_axis() {
    assert_eq!(
      tick_placement(BANDWIDTH_TICKS[0].hz, true),
      ("1", "left:0.00%".to_owned())
    );
    assert_eq!(
      tick_placement(BANDWIDTH_TICKS[1].hz, false),
      ("0", "left:19.26%".to_owned())
    );
    assert_eq!(
      tick_placement(BANDWIDTH_TICKS[5].hz, true),
      ("1", "left:100.00%".to_owned())
    );
  }

  #[test]
  fn mode_numbers_and_keys_follow_the_source_order() {
    let keys: Vec<String> = ANALOG_MODES
      .iter()
      .map(|mode| mode_key(mode.abbr))
      .collect();
    assert_eq!(keys, vec!["cw", "ssb", "am", "fm", "sstv"]);
    assert_eq!(mode_no(0), "01");
    assert_eq!(mode_no(4), "05");
  }
}
