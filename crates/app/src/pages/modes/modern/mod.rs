//! 数字模式（现代风）：按设计板 `knowledge` 落成 S9「模式图谱」（DIGITAL MODE ATLAS）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签与 286px 类型分族面板）→ 模式图谱（共用 5Hz–20kHz 对数带宽轴 +
//! 语音 5 / 数据 14 两条族带下 19 条模式行）→ 按用途选模式（7 张带派生模式
//! chips 的索引卡）。
//!
//! 数据口径：19 条模式 × 5 字段与 7 组用途全部来自 `ham_web_core::modes`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。分族、类型计数、
//! 数值带宽范围、每行刻度与用途 chips 都由 core 原文派生，整段原文仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾
//! 「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的版式状态 /
//! 数据契约 / 族级参考 / 页尾说明不进产品页。

mod atlas;
mod band_axis;
mod cover;
mod family;
mod head;
mod mode_row;
mod mode_track;
mod page;
mod usage_card;
mod usage_panel;

use ham_web_core::modes::{
  BandwidthTick, DIGITAL_MODES, DIGITAL_USAGE, ModeFamily, bandwidth_pos, family_rows, kind_counts,
};
use ham_web_core::text::format_ordinal as ordinal;

use crate::i18n::{mode_count_text, pair, t, tf, tp};
use crate::kit_modern::{flag_attr, left_style};

pub(crate) use page::ModernModesPage;

/// 「N 用途」复数文案。
fn usage_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.dm-usage-count", count, &[&n])
}

/// 「N 类型」复数文案。
fn type_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.dm-type-count", count, &[&n])
}

/// 「N 类」复数文案（类型分族面板头）。
pub(super) fn kind_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.dm-kind-count", count, &[&n])
}

/// 页头读数：`19 模式 · 7 用途 · 7 类型`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &mode_count_text(DIGITAL_MODES.len()),
      &usage_count_text(DIGITAL_USAGE.len()),
    ),
    &type_count_text(kind_counts().len()),
  )
}

/// 范围说明：`7 条按用途选模式的索引` 由用途条数派生。
pub(super) fn scope_text() -> String {
  let n = DIGITAL_USAGE.len().to_string();
  tf("knowledge.dm-scope", &[&n])
}

/// 类型分族面板头读数：`7 类`。
pub(super) fn cover_meta_text() -> String {
  kind_count_text(kind_counts().len())
}

/// 模式图谱面板头：`19 模式 · 5 语音 / 14 数据 · 共用对数尺`。
pub(super) fn atlas_meta_text() -> String {
  let voice = family_rows(ModeFamily::Voice).len().to_string();
  let data = family_rows(ModeFamily::Data).len().to_string();
  pair(
    &pair(
      &mode_count_text(DIGITAL_MODES.len()),
      &tf("knowledge.dm-atlas-split", &[&voice, &data]),
    ),
    &t("knowledge.dm-atlas-tail"),
  )
}

/// 族带读数：`5 模式 · 01–05`（空族只给计数）。
pub(super) fn family_meta_text(len: usize, first: Option<usize>, last: Option<usize>) -> String {
  let count = mode_count_text(len);
  match (first, last) {
    (Some(first), Some(last)) => pair(&count, &format!("{}–{}", ordinal(first), ordinal(last))),
    _ => count,
  }
}

/// 按用途选模式面板头：`7 用途 · 原文顺序`。
pub(super) fn uses_meta_text() -> String {
  let n = DIGITAL_USAGE.len().to_string();
  tp("knowledge.dm-uses-meta", DIGITAL_USAGE.len(), &[&n])
}

/// 用途面板脚注：`7 组` 由用途条数派生。
pub(super) fn uses_foot_text() -> String {
  let n = DIGITAL_USAGE.len().to_string();
  tf("knowledge.dm-uses-foot", &[&n])
}

/// 族的 `data-family` 标识。
pub(super) fn family_id(family: ModeFamily) -> &'static str {
  match family {
    ModeFamily::Voice => "voice",
    ModeFamily::Data => "data",
  }
}

/// 族带标题的 i18n key。
pub(super) fn family_label_key(family: ModeFamily) -> &'static str {
  match family {
    ModeFamily::Voice => "knowledge.dm-family-voice",
    // 复用既有「数据」词条，避免与 radio.watch-mode-data 的中文释义重复。
    ModeFamily::Data => "radio.watch-mode-data",
  }
}

/// 族带的英文仪表后缀（与设计板一致，不随语言变化）。
pub(super) fn family_en(family: ModeFamily) -> &'static str {
  match family {
    ModeFamily::Voice => "VOICE",
    ModeFamily::Data => "DATA",
  }
}

/// 族带派生规则说明的 i18n key。
pub(super) fn family_rule_key(family: ModeFamily) -> &'static str {
  match family {
    ModeFamily::Voice => "knowledge.dm-family-voice-rule",
    ModeFamily::Data => "knowledge.dm-family-data-rule",
  }
}

/// 模式行的 `data-mode` 标识：缩写小写（`dmr` / `ysf / c4fm`）。
pub(super) fn mode_key(abbr: &str) -> String {
  abbr.to_ascii_lowercase()
}

/// 刻度在 5Hz–20kHz 对数轴上的 `data-major` 与 `left` 样式（轴用；行轨道只取 `left`）。
pub(super) fn tick_placement(tick: &BandwidthTick) -> (&'static str, String) {
  (flag_attr(tick.major), mark_left(tick.hz))
}

/// 数值刻度在 5Hz–20kHz 对数轴上的 `left` 样式。
pub(super) fn mark_left(hz: u32) -> String {
  left_style(bandwidth_pos(hz))
}

#[cfg(test)]
mod tests {
  use ham_web_core::modes::BANDWIDTH_TICKS;

  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(summary_text(), "19 模式 · 7 用途 · 7 类型");
    assert_eq!(cover_meta_text(), "7 种");
    assert_eq!(atlas_meta_text(), "19 模式 · 5 语音 / 14 数据 · 共用对数尺");
    assert_eq!(uses_meta_text(), "7 用途 · 原文顺序");
    assert!(scope_text().contains("7 条按用途选模式的索引"));
    assert!(uses_foot_text().contains("7 组"));
  }

  #[test]
  fn family_labels_show_ordinal_ranges() {
    assert_eq!(family_meta_text(5, Some(0), Some(4)), "5 模式 · 01–05");
    assert_eq!(family_meta_text(14, Some(5), Some(18)), "14 模式 · 06–19");
    assert_eq!(family_meta_text(0, None, None), "0 模式");
    assert_eq!(ordinal(0), "01");
    assert_eq!(ordinal(18), "19");
  }

  #[test]
  fn family_metadata_maps_to_the_design_board() {
    assert_eq!(family_id(ModeFamily::Voice), "voice");
    assert_eq!(family_id(ModeFamily::Data), "data");
    assert_eq!(
      family_label_key(ModeFamily::Voice),
      "knowledge.dm-family-voice"
    );
    assert_eq!(family_label_key(ModeFamily::Data), "radio.watch-mode-data");
    assert_eq!(family_en(ModeFamily::Voice), "VOICE");
    assert_eq!(family_en(ModeFamily::Data), "DATA");
    assert_eq!(
      family_rule_key(ModeFamily::Voice),
      "knowledge.dm-family-voice-rule"
    );
    assert_eq!(
      family_rule_key(ModeFamily::Data),
      "knowledge.dm-family-data-rule"
    );
  }

  #[test]
  fn tick_and_mark_placement_match_the_log_axis() {
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[0]),
      ("1", "left:8.36%".to_owned())
    );
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[1]),
      ("1", "left:36.12%".to_owned())
    );
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[2]),
      ("1", "left:63.88%".to_owned())
    );
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[3]),
      ("1", "left:91.64%".to_owned())
    );
    assert_eq!(mark_left(6), "left:2.20%");
    assert_eq!(mark_left(12_500), "left:94.33%");
  }

  #[test]
  fn mode_keys_follow_the_abbreviations() {
    assert_eq!(mode_key("DMR"), "dmr");
    assert_eq!(mode_key("YSF / C4FM"), "ysf / c4fm");
  }
}
