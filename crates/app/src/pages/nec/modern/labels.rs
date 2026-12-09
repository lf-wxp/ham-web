//! 现代风工作台的求解状态词与读数标签。
//!
//! 预设 / 地面 / 材质的显示名在 [`super::super::names`]（像素风也读同一份）；
//! 这里只放现代风状态徽标与读数格专用的少量文案。
//!
//! 每个 `t(...)` 的 key 都必须写成**字面量实参**：`check-i18n` 只扫描
//! `t("…")` 的直接实参，转成变量后词条会被判成死条目。

use crate::i18n::t;
use crate::kit_modern::StateTone;

use super::super::nec_page::SolvePhase;

/// 状态语气。
pub(super) fn state_tone(phase: SolvePhase) -> StateTone {
  match phase {
    SolvePhase::Solved => StateTone::Ok,
    SolvePhase::Stale => StateTone::Warn,
    SolvePhase::Solving => StateTone::Info,
    SolvePhase::Unsolved => StateTone::Danger,
  }
}

/// 状态词（「已求解」等四态）。
pub(super) fn state_label(phase: SolvePhase) -> String {
  match phase {
    SolvePhase::Solved => t("tools.nec-state-solved"),
    SolvePhase::Stale => t("tools.nec-state-stale"),
    SolvePhase::Solving => t("tools.nec-state-solving"),
    SolvePhase::Unsolved => t("tools.nec-state-unsolved"),
  }
}

/// 读数标签：阻抗。
pub(super) fn label_z() -> String {
  t("tools.nec-r-z")
}

/// 读数标签：驻波比。
pub(super) fn label_swr() -> String {
  t("tools.nec-r-swr")
}

/// 读数标签：最大增益。
pub(super) fn label_gain() -> String {
  t("tools.nec-compare-gain-label")
}

/// 读数标签：前后比。
pub(super) fn label_fb() -> String {
  t("tools.nec-compare-f2b-label")
}

/// 读数标签：辐射效率。
pub(super) fn label_eff() -> String {
  t("tools.nec-compare-eff-label")
}

/// 读数标签：最大增益仰角。
pub(super) fn label_elev() -> String {
  t("tools.nec-compare-elev-label")
}

/// 读数标签：损耗。
pub(super) fn label_loss() -> String {
  t("tools.nec-r-loss")
}

/// 读数标签：方向性系数。
pub(super) fn label_directivity() -> String {
  t("tools.nec-r-directivity")
}

/// 读数标签：波长。
pub(super) fn label_wavelength() -> String {
  t("tools.nec-r-wavelength")
}

/// 读数标签：电长度。
pub(super) fn label_electrical() -> String {
  t("tools.nec-r-electrical")
}

/// 读数标签：分段。
pub(super) fn label_segments() -> String {
  t("tools.nec-segments-count")
}

/// 读数标签：未知量。
pub(super) fn label_unknowns() -> String {
  t("tools.nec-r-unknowns")
}
