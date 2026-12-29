//! 一张用途预设卡：预设名 / 一句短注 / 计 入轴数；选中卡用行动色边框 + 淡底。

use ham_web_core::gear_score::Preset;
use leptos::prelude::*;

use super::super::shared::{preset_hint, preset_label};
use super::labels::preset_axes_text;
use super::state::GearState;

#[component]
pub(super) fn GearPresetCard(preset: &'static Preset) -> impl IntoView {
  let state = GearState::use_state();
  let key = preset.key;
  let active = Signal::derive(move || state.preset_key.get() == key);
  let axes = preset.axes().len();

  view! {
    <button
      type="button"
      class="md-gear-preset"
      data-on=move || if active.get() { "1" } else { "0" }
      aria-pressed=move || active.get().to_string()
      on:click=move |_| state.set_preset(key)
    >
      <span class="md-gear-preset-name">{move || preset_label(preset)}</span>
      <span class="md-gear-preset-hint">{move || preset_hint(preset)}</span>
      <span class="md-gear-preset-axes md-mono">{move || preset_axes_text(axes)}</span>
    </button>
  }
}
