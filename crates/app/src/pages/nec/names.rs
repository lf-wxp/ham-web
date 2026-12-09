//! 预设 / 地面 / 材质的显示名：像素页与现代风共用同一份。
//!
//! 这些函数只做一件事：把「机器值」翻成当前语言的显示名。放在皮肤目录之外，
//! 是因为预设按钮、求解条、地面选择、存档对比都要用同一份名字；两处各写一份必然漂移
//! （例如求解条写「三单元八木」、存档写「Yagi 3」）。
//!
//! 每个 `t(...)` 的 key 都必须写成**字面量实参**：`check-i18n` 只扫描
//! `t("…")` 的直接实参，转成变量后词条会被判成死条目。

use ham_web_core::nec::Ground;

use crate::i18n::t;

use super::{MATERIALS, Preset};

/// 预设名。
pub(super) fn preset_label(preset: Preset) -> String {
  match preset {
    Preset::Dipole => t("tools.nec-horizontal-dipole"),
    Preset::Vertical => t("tools.nec-quarter-wave-vertical"),
    Preset::Yagi2 => t("tools.nec-two-element-yagi"),
    Preset::Yagi3 => t("tools.nec-three-element-yagi"),
    Preset::InvertedV => t("tools.nec-inverted-v"),
  }
}

/// 地面模型名（0 自由空间 / 1 理想导体 / 2 有耗）。
pub(super) fn ground_label(kind: usize) -> String {
  match kind {
    1 => t("tools.nec-ground-perfect"),
    2 => t("tools.nec-ground-lossy"),
    _ => t("tools.nec-ground-free"),
  }
}

/// 由核心的 [`Ground`] 取地面模型名（存档对比用；与界面下标共用同一组词条）。
pub(super) fn ground_model_label(ground: Ground) -> String {
  let kind = match ground {
    Ground::Free => 0,
    Ground::Perfect => 1,
    Ground::Lossy { .. } => 2,
  };
  ground_label(kind)
}

/// 导线材质名（下标与 [`MATERIALS`] 一一对应）。
pub(super) fn material_label(kind: usize) -> String {
  MATERIALS
    .get(kind)
    .map_or_else(|| t("tools.nec-material-ideal"), |(label, _)| label())
}
