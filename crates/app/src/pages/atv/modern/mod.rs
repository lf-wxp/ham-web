//! 业余电视（现代风）：按设计板 `pg_atv` 落成 S9「图像台」（VIDEO BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 三形态索引，右侧静态标签与 258×162 测试卡监视器）→ 三种形态（3 张
//! 16:9 形态屏卡：运动 / 静止 / 数字）→ 两把尺（带宽 / 码率的定性占宽与
//! 降码率三步、频段四站梯）→ 开台清单（4 行序号 + 派生标签 + 原文）。
//!
//! 数据口径：5 条概念与 4 条要点来自 `ham_web_core::atv`（编译期常量）；
//! 形态标签、占宽条、压缩三步与频率梯只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾
//! 「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的版式状态 /
//! 数据契约 / 族级参考 / 页尾位置面板不进产品页。

mod band;
mod bandwidth;
mod checklist;
mod dims;
mod form_card;
mod form_glyph;
mod forms;
mod head;
mod index;
mod monitor;
mod page;

use ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS};
use ham_web_core::text::format_ordinal;

use crate::i18n::{pair, t, tf, tp};

pub(crate) use page::ModernAtvPage;

/// 三种形态的呈现定义：下标与 `ATV_CONCEPTS[..3]` 一一对应（ATV / SSTV / DATV）。
pub(super) struct AtvFormDef {
  /// 屏的配色与形态标识（`data-kind`），同时决定形态示意屏画法。
  pub kind: &'static str,
  /// 形态标签（运动 / 静止 / 数字）的 i18n key，取自对应说明。
  pub tag_key: &'static str,
}

pub(super) const ATV_FORMS: [AtvFormDef; 3] = [
  AtvFormDef {
    kind: "motion",
    tag_key: "knowledge.atv-form-tag-motion",
  },
  AtvFormDef {
    kind: "still",
    tag_key: "knowledge.atv-form-tag-still",
  },
  AtvFormDef {
    kind: "digital",
    tag_key: "knowledge.atv-form-tag-digital",
  },
];

/// `ATV_CONCEPTS` 中「带宽」条目的下标（前三条是形态，后两条是维度）。
pub(super) const BANDWIDTH_INDEX: usize = ATV_FORMS.len();
/// `ATV_CONCEPTS` 中「频段」条目的下标。
pub(super) const BAND_INDEX: usize = BANDWIDTH_INDEX + 1;

/// 频段梯站点的标签：固定英文 / 数字，或需要翻译的词条。
pub(super) enum BandLabel {
  Literal(&'static str),
  Key(&'static str),
}

/// 频段梯的一站（`data-kind` 决定圆点配色：中性 / 行动橙 / 蓝）。
pub(super) struct AtvBandStopDef {
  pub kind: &'static str,
  pub label: BandLabel,
  pub unit: Option<&'static str>,
  pub note_key: &'static str,
}

/// 四站梯：UHF → 430MHz → 1200MHz → 微波及以上，全部取自「频段」说明。
pub(super) const BAND_STOPS: [AtvBandStopDef; 4] = [
  AtvBandStopDef {
    kind: "start",
    label: BandLabel::Literal("UHF"),
    unit: None,
    note_key: "knowledge.common",
  },
  AtvBandStopDef {
    kind: "mark",
    label: BandLabel::Literal("430"),
    unit: Some("MHz"),
    note_key: "knowledge.example",
  },
  AtvBandStopDef {
    kind: "mark",
    label: BandLabel::Literal("1200"),
    unit: Some("MHz"),
    note_key: "knowledge.example",
  },
  AtvBandStopDef {
    kind: "open",
    label: BandLabel::Key("knowledge.microwave"),
    unit: None,
    note_key: "knowledge.atv-band-note-above",
  },
];

/// 开台清单的派生标签（呈现分组，不新增数据字段，也不是筛选）。
/// 「设备」「信号」直接复用词典里等义的单字词条，避免中文释义重复。
pub(super) const TIP_TAG_KEYS: [&str; 4] = [
  "knowledge.atv-tip-tag-1",
  "log.rig",
  "radio.signal",
  "knowledge.atv-tip-tag-4",
];

/// 「N 形态」复数文案。
///
/// 计数词条保留字面量 key 直接调 `tp()`：`check-i18n` 靠源码里的字面量识别复数变体。
pub(super) fn form_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.atv-form-count", count, &[&n])
}

/// 「N 维度」复数文案。
fn dimension_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.atv-dim-count", count, &[&n])
}

/// 「N 条」复数文案（复用通用的条目计数词条，清单面板头口径用）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 「N 条要点」复数文案（复用 CW 操作页的通用要点计数词条）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 「N 条操作要点」复数文案（范围说明里用）。
fn op_tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.atv-op-tip-count", count, &[&n])
}

/// 维度集合长度：`ATV_CONCEPTS` 去掉前三条形态后剩下的两条。
pub(super) fn dimension_count() -> usize {
  ATV_CONCEPTS.len() - ATV_FORMS.len()
}

/// 页头读数：`3 形态 · 2 维度 · 4 条要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &form_count_text(ATV_FORMS.len()),
      &dimension_count_text(dimension_count()),
    ),
    &tip_count_text(ATV_TIPS.len()),
  )
}

/// 三种形态面板头口径：`3 形态 · 术语与说明逐字照录`。
pub(super) fn forms_meta_text() -> String {
  pair(
    &form_count_text(ATV_FORMS.len()),
    &t("knowledge.atv-forms-meta-tail"),
  )
}

/// 开台清单面板头口径：`4 条 · 原文顺序`。
pub(super) fn check_meta_text() -> String {
  pair(
    &item_count_text(ATV_TIPS.len()),
    &t("knowledge.atv-check-meta-tail"),
  )
}

/// 页头范围说明：只保留本页功能边界一句，条数由 `ATV_TIPS` 长度派生。
pub(super) fn scope_text() -> String {
  let tips = op_tip_count_text(ATV_TIPS.len());
  tf("knowledge.atv-scope", &[&tips])
}

/// 两位序号（`01`–`04` / `01`–`03`）。
pub(super) fn ordinal(index: usize) -> String {
  format_ordinal(index)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(ATV_FORMS.len(), 3);
    assert_eq!(dimension_count(), 2);
    assert_eq!(ATV_TIPS.len(), TIP_TAG_KEYS.len());
    assert_eq!(summary_text(), "3 形态 · 2 维度 · 4 条要点");
    assert_eq!(forms_meta_text(), "3 形态 · 术语与说明逐字照录");
    assert_eq!(check_meta_text(), "4 条 · 原文顺序");
    assert_eq!(
      scope_text(),
      "只做 ATV / SSTV / DATV 三种电视形态的概念速查：术语、带宽与频段、4 条操作要点；不展开设备搭建、软件配置或通联流程。"
    );
  }

  #[test]
  fn forms_align_with_the_first_three_concepts() {
    assert_eq!(ATV_CONCEPTS.len(), 5);
    let terms: Vec<&str> = ATV_CONCEPTS[..3].iter().map(|(term, _)| *term).collect();
    assert_eq!(terms, vec!["ATV", "SSTV", "DATV"]);
    // 形态标签取自各自说明：运动 / 静止 / 数字。
    assert!(ATV_CONCEPTS[0].1.contains("运动"));
    assert!(ATV_CONCEPTS[1].1.contains("静止"));
    assert!(ATV_CONCEPTS[2].1.contains("数字"));
    let kinds: Vec<&str> = ATV_FORMS.iter().map(|form| form.kind).collect();
    assert_eq!(kinds, vec!["motion", "still", "digital"]);
    for form in &ATV_FORMS {
      assert!(form.tag_key.starts_with("knowledge.atv-form-tag-"));
    }
  }

  #[test]
  fn dimensions_keep_bandwidth_then_band_order() {
    assert_eq!(ATV_CONCEPTS[BANDWIDTH_INDEX].0, "带宽");
    assert_eq!(ATV_CONCEPTS[BAND_INDEX].0, "频段");
    let bandwidth = ATV_CONCEPTS[BANDWIDTH_INDEX].1;
    assert!(bandwidth.contains("数 MHz 宽带"));
    assert!(bandwidth.contains("压缩编码"));
    assert!(ATV_CONCEPTS[1].1.contains("话音带宽内"));

    let band = ATV_CONCEPTS[BAND_INDEX].1;
    assert!(band.contains("UHF"));
    assert!(band.contains("430"));
    assert!(band.contains("1200MHz"));
    assert!(band.contains("微波"));
    assert!(band.contains("及以上"));
  }

  #[test]
  fn band_ladder_and_tip_tags_stay_in_order() {
    let kinds: Vec<&str> = BAND_STOPS.iter().map(|stop| stop.kind).collect();
    assert_eq!(kinds, vec!["start", "mark", "mark", "open"]);
    assert_eq!(BAND_STOPS[1].unit, Some("MHz"));
    assert_eq!(BAND_STOPS[2].unit, Some("MHz"));
    assert_eq!(BAND_STOPS[0].note_key, "knowledge.common");
    assert_eq!(BAND_STOPS[1].note_key, "knowledge.example");
    assert!(matches!(
      BAND_STOPS[3].label,
      BandLabel::Key("knowledge.microwave")
    ));
    assert_eq!(TIP_TAG_KEYS[0], "knowledge.atv-tip-tag-1");
    assert_eq!(TIP_TAG_KEYS[1], "log.rig");
    assert_eq!(TIP_TAG_KEYS[2], "radio.signal");
    assert_eq!(TIP_TAG_KEYS[3], "knowledge.atv-tip-tag-4");
    assert_eq!(ordinal(0), "01");
    assert_eq!(ordinal(3), "04");
  }
}
