//! 预设结构按钮：`ChipGroup` 里的一项。
//!
//! 只是一个视图构造器：选中态由 [`ChipGroup`](crate::ui::ChipGroup) 按 `Preset::key()` 比对，
//! 不需要本地状态。显示名走 [`super::names::preset_label`]，与现代风求解条共用一份。

use leptos::prelude::*;

use crate::ui::Chip;

use super::Preset;
use super::names::preset_label;

/// 预设按钮。
pub(super) fn chip(value: Preset) -> impl IntoView {
  view! {
    <Chip value=value.key().to_owned()>{move || preset_label(value)}</Chip>
  }
}
