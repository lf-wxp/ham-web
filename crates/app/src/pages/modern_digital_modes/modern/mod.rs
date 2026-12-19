//! 现代数字模式（现代风）：按设计板 `pg_modern_digital_modes` 落成 S9「数字链路台」（DIGITAL LINK BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签、用途分流）→ 模式台（50Hz–20kHz 共用对数带宽尺 + 数据 / 邮件 3 条与
//! 数字语音 2 条两路模式卡）→ 共用底座（Codec2 / ARQ）→ 要点。
//!
//! 数据口径：7 条概念、5 行模式对比与 5 条要点全部来自
//! `ham_web_core::modern_digital_modes`（编译期常量）；中文原文经 `kt_tracked`
//! 走知识库词典。用途分路、类型 / 许可徽标、带宽刻度、底座供给关系与要点标签
//! 都由原文派生，整句原文仍完整显示；所有计数由数组长度派生。页面无输入 /
//! 判分 / 筛选 / 存储 / 请求；本路由未登记自测与相关主题，页尾不追加外壳块；
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾说明不进产品页。

mod band_axis;
mod bay;
mod foundation_card;
mod foundations_panel;
mod head;
mod lane;
mod mode_row;
mod mode_track;
mod page;
mod routes_panel;
mod rules_panel;

use ham_web_core::modern_digital_modes::{
  BANDWIDTH_MIN_HZ, BandwidthTick, LANE_ORDER, LicenseKind, MODERN_DIGITAL_CONCEPTS,
  MODERN_DIGITAL_TABLE, MODERN_DIGITAL_TIPS, ModeGroup, ModeKind, bandwidth_pos, fed_mode_count,
  foundations,
};
use ham_web_core::text::format_ordinal as ordinal;

use crate::i18n::{pair, t, tp};
use crate::kit_modern::MIcon;

pub(crate) use page::ModernDigitalModesPage;

/// 泳道的呈现定义，顺序由领域层统一决定。
pub(super) struct LaneDef {
  pub id: &'static str,
  /// 泳道标题与 `<section aria-label>` 的 i18n key。
  pub title_key: &'static str,
  /// 英文仪表后缀（与设计板一致，不随语言变化）。
  pub en: &'static str,
  pub icon: MIcon,
}

pub(super) fn lane_def(group: ModeGroup) -> LaneDef {
  match group {
    ModeGroup::Data => LaneDef {
      id: "data",
      title_key: "knowledge.mdm-lane-data",
      en: "DATA / MAIL",
      icon: MIcon::Grid,
    },
    ModeGroup::Voice => LaneDef {
      id: "voice",
      title_key: "knowledge.mdm-lane-voice",
      en: "DIGITAL VOICE",
      icon: MIcon::Volume,
    },
  }
}

/// 共用底座的呈现定义：下标与 `foundations()` 一一对应。
pub(super) struct FoundationMeta {
  pub tone: &'static str,
  pub tag_key: &'static str,
  pub tag_tone: &'static str,
  pub kind_key: &'static str,
}

pub(super) const FOUNDATION_META: [FoundationMeta; 2] = [
  FoundationMeta {
    tone: "accent",
    tag_key: "knowledge.mdm-license-open",
    tag_tone: "green",
    kind_key: "knowledge.mdm-found-kind-vocoder",
  },
  FoundationMeta {
    tone: "blue",
    tag_key: "knowledge.mdm-found-tag-mechanism",
    tag_tone: "blue",
    kind_key: "common.protocol",
  },
];

/// 要点的派生标签 i18n key（呈现派生，不新增数据字段，也不是筛选）。
pub(super) const RULE_TAG_KEYS: [&str; 5] = [
  "knowledge.mdm-tag-interop",
  "shell.license",
  "knowledge.mdm-tag-emergency",
  "knowledge.band",
  "knowledge.mdm-tag-peer",
];

/// 「N 模式」复数文案。
///
/// 计数词条保留字面量 key 直接调 `tp()`：`check-i18n` 靠源码里的字面量识别复数变体。
pub(super) fn mode_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.am-mode-count", count, &[&n])
}

/// 「N 概念」复数文案。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 「N 条要点」复数文案（复用 CW 操作页的通用要点计数词条）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 「N 路」复数文案。
fn lane_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-lane-count", count, &[&n])
}

/// 「{} 模式共用」复数文案。
fn fed_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-fed-count", count, &[&n])
}

/// 页头读数：`5 模式 · 7 概念 · 5 条要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &mode_count_text(MODERN_DIGITAL_TABLE.len()),
      &concept_count_text(MODERN_DIGITAL_CONCEPTS.len()),
    ),
    &tip_count_text(MODERN_DIGITAL_TIPS.len()),
  )
}

/// 模式台面板头口径：`5 模式 · 2 路 · 同一把对数尺`。
pub(super) fn rack_meta_text() -> String {
  pair(
    &pair(
      &mode_count_text(MODERN_DIGITAL_TABLE.len()),
      &lane_count_text(LANE_ORDER.len()),
    ),
    &t("knowledge.mdm-rack-tail"),
  )
}

/// 共用底座面板头口径：`2 概念 · 4 模式共用`。
pub(super) fn found_meta_text() -> String {
  let found = foundations();
  pair(
    &concept_count_text(found.len()),
    &fed_count_text(fed_mode_count(&found)),
  )
}

/// 一条泳道的口径：`3 模式 · 01–03`（计数 + 页面序号区间）。
pub(super) fn lane_meta_text(len: usize, offset: usize) -> String {
  let count = mode_count_text(len);
  if len == 0 {
    return count;
  }
  let range = format!("{}–{}", ordinal(offset), ordinal(offset + len - 1));
  pair(&count, &range)
}

/// 模式行的 `data-mode` 标识：模式名小写（`js8call` / `freedv` / `m17`）。
pub(super) fn mode_key(name: &str) -> String {
  name.to_ascii_lowercase()
}

/// 类型徽标的 i18n key。
pub(super) fn type_key(kind: ModeKind) -> &'static str {
  match kind {
    ModeKind::Data => "radio.watch-mode-data",
    ModeKind::Voice => "knowledge.mdm-lane-voice",
    ModeKind::Mixed => "knowledge.mdm-type-mixed",
  }
}

/// 类型徽标的 `data-type` 值（同时驱动描边配色）。
pub(super) fn type_tone(kind: ModeKind) -> &'static str {
  match kind {
    ModeKind::Data => "data",
    ModeKind::Voice => "voice",
    ModeKind::Mixed => "mixed",
  }
}

/// 许可徽标的 i18n key。
pub(super) fn license_key(kind: LicenseKind) -> &'static str {
  match kind {
    LicenseKind::Open => "knowledge.mdm-license-open",
    LicenseKind::ClosedFree => "knowledge.mdm-license-closed",
  }
}

/// 许可徽标的 `data-tone` 值。
pub(super) fn license_tone(kind: LicenseKind) -> &'static str {
  match kind {
    LicenseKind::Open => "green",
    LicenseKind::ClosedFree => "gold",
  }
}

/// 刻度在 50Hz–20kHz 对数轴上的 `data-major` / `data-minor` 与 `left` 样式。
pub(super) fn tick_placement(tick: &BandwidthTick) -> (&'static str, &'static str, String) {
  let major = if tick.major { "1" } else { "0" };
  let minor = if tick.minor { "1" } else { "0" };
  (major, minor, format!("left:{:.2}%", bandwidth_pos(tick.hz)))
}

/// 带宽标记的贴左 `data-edge` 与 `left` 样式。
pub(super) fn mark_placement(hz: u32) -> (Option<&'static str>, String) {
  let edge = (hz == BANDWIDTH_MIN_HZ).then_some("low");
  (edge, format!("left:{:.2}%", bandwidth_pos(hz)))
}

#[cfg(test)]
mod tests {
  use ham_web_core::modern_digital_modes::{BANDWIDTH_TICKS, foundation_short};

  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(summary_text(), "5 模式 · 7 概念 · 5 条要点");
    assert_eq!(rack_meta_text(), "5 模式 · 2 路 · 同一把对数尺");
    assert_eq!(found_meta_text(), "2 概念 · 4 模式共用");
  }

  #[test]
  fn lane_labels_show_counts_and_ordinal_ranges() {
    assert_eq!(lane_meta_text(3, 0), "3 模式 · 01–03");
    assert_eq!(lane_meta_text(2, 3), "2 模式 · 04–05");
    assert_eq!(lane_meta_text(0, 0), "0 模式");
    let names: Vec<_> = MODERN_DIGITAL_TABLE.iter().map(|row| row.0).collect();
    let keys: Vec<_> = names.iter().map(|name| mode_key(name)).collect();
    assert_eq!(keys, vec!["js8call", "freedv", "vara", "ardop", "m17"]);
  }

  #[test]
  fn badges_follow_the_derived_kinds() {
    assert_eq!(type_key(ModeKind::Data), "radio.watch-mode-data");
    assert_eq!(type_key(ModeKind::Voice), "knowledge.mdm-lane-voice");
    assert_eq!(type_key(ModeKind::Mixed), "knowledge.mdm-type-mixed");
    assert_eq!(type_tone(ModeKind::Data), "data");
    assert_eq!(type_tone(ModeKind::Voice), "voice");
    assert_eq!(type_tone(ModeKind::Mixed), "mixed");
    assert_eq!(license_key(LicenseKind::Open), "knowledge.mdm-license-open");
    assert_eq!(
      license_key(LicenseKind::ClosedFree),
      "knowledge.mdm-license-closed"
    );
    assert_eq!(license_tone(LicenseKind::Open), "green");
    assert_eq!(license_tone(LicenseKind::ClosedFree), "gold");
  }

  #[test]
  fn foundations_align_with_their_presentation_meta() {
    let found = foundations();
    assert_eq!(found.len(), FOUNDATION_META.len());
    assert_eq!(found[0].name, "Codec2 声码器");
    assert_eq!(found[1].name, "ARQ");
    assert_eq!(FOUNDATION_META[0].tone, "accent");
    assert_eq!(FOUNDATION_META[0].tag_tone, "green");
    assert_eq!(FOUNDATION_META[1].tone, "blue");
    assert_eq!(FOUNDATION_META[1].tag_tone, "blue");
  }

  #[test]
  fn rule_tags_cover_every_tip() {
    assert_eq!(RULE_TAG_KEYS.len(), MODERN_DIGITAL_TIPS.len());
    assert_eq!(ordinal(0), "01");
    assert_eq!(ordinal(4), "05");
  }

  #[test]
  fn foundation_foot_matches_the_derived_relations() {
    let foot = t("knowledge.mdm-found-foot");
    let found = foundations();
    for foundation in &found {
      assert!(
        foot.contains(foundation_short(foundation.name)),
        "脚注缺底座 {}",
        foundation.name
      );
      for feed in &foundation.feeds {
        assert!(foot.contains(feed), "脚注缺供给模式 {feed}");
      }
    }
    for (index, (name, _, _)) in MODERN_DIGITAL_TABLE.iter().enumerate() {
      if found
        .iter()
        .any(|foundation| foundation.feeds.contains(name))
      {
        continue;
      }
      assert!(foot.contains(name), "脚注缺未归属模式 {name}");
      let no = ordinal(index);
      assert!(foot.contains(&no), "脚注缺未归属模式的序号 {no}");
    }
  }

  #[test]
  fn tick_and_mark_placement_match_the_log_axis() {
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[0]),
      ("1", "0", "left:0.00%".to_owned())
    );
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[1]),
      ("0", "1", "left:11.57%".to_owned())
    );
    assert_eq!(
      tick_placement(&BANDWIDTH_TICKS[8]),
      ("1", "0", "left:100.00%".to_owned())
    );
    assert_eq!(
      mark_placement(BANDWIDTH_MIN_HZ),
      (Some("low"), "left:0.00%".to_owned())
    );
    assert_eq!(mark_placement(2_300), (None, "left:63.90%".to_owned()));
  }
}
