//! A/B/C 类操作证权限（现代风）：按设计板 `pg_license_classes` 落成 S9「操作证阶梯」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签、30MHz 覆盖尺与注）→ 操作证阶梯（3 张类别卡：频率 / 两段功率闸门 /
//! 说明 / 典型场景）→ 波段权限速查（6 条 × A/B/C 圆点矩阵 + 原文列）→ 备考要点
//! （编号 + 短标签 + 原文）→ 溯源行。
//!
//! 数据口径：3 类 × 4 字段来自 `ham_web_core::reference::LICENSE_CLASSES`；
//! 3 条典型场景、6 条波段权限与 5 条备考要点来自 `ham_web_core::license_classes`；
//! 功率 / 30MHz 门槛来自同一模块常量，不写死数字。两段功率闸门、波段圆点与要点短标签
//! 都是呈现派生，原文仍完整显示在卡片与矩阵里。页面无输入 / 判分 / 筛选 / 存储；
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加；设计板专用的版式状态 / 数据契约 /
//! 族级参考 / 页尾位置面板不进产品页。

mod band_row;
mod bands;
mod class_card;
mod coverage;
mod head;
mod ladder;
mod notes;
mod page;
mod perm_cell;
mod rule_row;

use ham_web_core::license_classes::{
  BAND_PERMISSIONS, CLASS_A_MAX_W, CLASS_B_HF_MAX_W, CLASS_C_HF_MAX_W, CLASS_TIPS,
  VHF_THRESHOLD_MHZ,
};
use ham_web_core::reference::LICENSE_CLASSES;

use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernLicenseClassesPage;

/// 备考要点左侧短标签（呈现派生，不改写 `CLASS_TIPS` 正文）。
pub(super) const TIP_LABEL_KEYS: [&str; 5] = [
  "knowledge.lc-tip-label-1",
  "knowledge.lc-tip-label-2",
  "knowledge.lc-tip-label-3",
  "knowledge.lc-tip-label-4",
  "knowledge.lc-tip-label-5",
];

/// 一个波段分组：按索引切分 `BAND_PERMISSIONS`（只影响阅读顺序，不新增数据字段）。
pub(super) struct BandGroupDef {
  pub id: &'static str,
  pub label_key: &'static str,
  pub note_key: &'static str,
  pub start: usize,
  pub end: usize,
}

pub(super) const BAND_GROUPS: [BandGroupDef; 2] = [
  BandGroupDef {
    id: "hf",
    label_key: "knowledge.lc-group-hf",
    note_key: "knowledge.lc-group-hf-note",
    start: 0,
    end: 2,
  },
  BandGroupDef {
    id: "vhf",
    label_key: "knowledge.lc-group-vhf",
    note_key: "knowledge.lc-group-vhf-note",
    start: 2,
    end: 6,
  },
];

fn pair(left: &str, right: &str) -> String {
  tf("common.pair", &[left, right])
}

/// 「N 类别」复数文案。
///
/// 每条计数各自保留字面量 key 直接调 `tp()`：`check-i18n` 靠源码里的字面量识别复数变体。
pub(super) fn class_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-class-count", count, &[&n])
}

/// 「N 波段组」复数文案。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-band-count", count, &[&n])
}

/// 「N 要点」复数文案。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// 页头计数：`3 类别 · 6 波段组 · 5 要点`。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &class_count_text(LICENSE_CLASSES.len()),
      &band_count_text(BAND_PERMISSIONS.len()),
    ),
    &tip_count_text(CLASS_TIPS.len()),
  )
}

/// 操作证阶梯面板头口径：`3 类别 · 频率 / 功率 / 场景`。
pub(super) fn ladder_meta_text() -> String {
  tf(
    "knowledge.lc-ladder-meta",
    &[&class_count_text(LICENSE_CLASSES.len())],
  )
}

/// 波段权限面板头口径：`6 波段组 · A / B / C`。
pub(super) fn bands_meta_text() -> String {
  tf(
    "knowledge.lc-bands-meta",
    &[&band_count_text(BAND_PERMISSIONS.len())],
  )
}

/// 备考要点面板头口径：`5 条 · 原文顺序`。
pub(super) fn notes_meta_text() -> String {
  let count = CLASS_TIPS.len();
  let n = count.to_string();
  tp("knowledge.lc-notes-meta", count, &[&n])
}

/// 30MHz 门槛的展示串（`30MHz` / `30 MHz`）。
pub(super) fn threshold_text() -> String {
  tf("knowledge.lc-mhz", &[&VHF_THRESHOLD_MHZ.to_string()])
}

/// 功率闸门的展示串（中文 `≤ 25W` / 英西 `≤ 25 W`），数值由 core 常量传入。
pub(super) fn watt_limit_text(watts: f64) -> String {
  tf("knowledge.lc-watt-limit", &[&watts.to_string()])
}

/// 规则行的紧凑功率串（中文 `≤25W` / 英西 `≤ 25 W`），与设计板规则行一致。
pub(super) fn compact_watt_limit_text(watts: f64) -> String {
  tf("knowledge.lc-watt-limit-compact", &[&watts.to_string()])
}

/// 30MHz 以下闸门标签。
pub(super) fn gate_below_label() -> String {
  tf("knowledge.lc-gate-below", &[&threshold_text()])
}

/// 30MHz 以上闸门标签。
pub(super) fn gate_above_label() -> String {
  tf("knowledge.lc-gate-above", &[&threshold_text()])
}

/// 波段分组标题（带 30MHz 门槛）。
pub(super) fn group_label(group: &BandGroupDef) -> String {
  tf(group.label_key, &[&threshold_text()])
}

/// 波段分组计数：`短波 · 2 条`（复用公式页的通用「条」词条，不重复新增中文释义）。
pub(super) fn group_count_text(note: &str, count: usize) -> String {
  let n = count.to_string();
  pair(note, &tp("exam.formula-item-count", count, &[&n]))
}

/// 权限圆点的读屏文案：`A 类可用` / `A 类不可用`。
pub(super) fn perm_aria_label(class_name: &str, allowed: bool) -> String {
  if allowed {
    tf("knowledge.lc-perm-available-aria", &[class_name])
  } else {
    tf("knowledge.lc-perm-unavailable-aria", &[class_name])
  }
}

/// 备考要点左侧短标签（数据缺失时返回空串，不静默错位）。
pub(super) fn tip_label(index: usize) -> String {
  TIP_LABEL_KEYS
    .get(index)
    .map_or_else(String::new, |key| t(key))
}

/// 操作证阶梯规则行里的三段功率上限（紧凑串，与 `CLASS_A / B / C` 常量同源）。
pub(super) fn power_limits() -> [String; 3] {
  [
    compact_watt_limit_text(CLASS_A_MAX_W),
    compact_watt_limit_text(CLASS_B_HF_MAX_W),
    compact_watt_limit_text(CLASS_C_HF_MAX_W),
  ]
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn band_groups_cover_every_row_in_order() {
    assert_eq!(BAND_GROUPS[0].start, 0);
    assert_eq!(BAND_GROUPS[0].end, BAND_GROUPS[1].start);
    assert_eq!(BAND_GROUPS[1].end, BAND_PERMISSIONS.len());
    assert_eq!(BAND_GROUPS[0].id, "hf");
    assert_eq!(BAND_GROUPS[1].id, "vhf");
    // 前两行是 30MHz 以下短波（含 10m），其余是 30MHz 以上；与设计板分组一致。
    let hf = &BAND_PERMISSIONS[BAND_GROUPS[0].start..BAND_GROUPS[0].end];
    let vhf = &BAND_PERMISSIONS[BAND_GROUPS[1].start..BAND_GROUPS[1].end];
    assert_eq!(hf.len(), 2);
    assert!(
      hf.iter()
        .all(|&(_, perm)| perm.contains("以下") || perm.contains("短波"))
    );
    assert!(vhf.iter().all(|&(_, perm)| !perm.contains("以下")));
  }

  #[test]
  fn tip_labels_align_with_class_tips() {
    assert_eq!(TIP_LABEL_KEYS.len(), CLASS_TIPS.len());
    for key in TIP_LABEL_KEYS {
      assert!(key.starts_with("knowledge.lc-tip-label-"));
    }
  }
}
