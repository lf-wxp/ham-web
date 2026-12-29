//! 一张机型瓦片：对比顺序 / 品牌 + 型号 / 价格档 + RX 标。
//!
//! 选中瓦片显示对比顺序 `1–4` 与系列色，未选显示 `+` 且左边框保持中性（不沿用类别色）；
//! 读屏状态（`已选第 N 台` / `未选`）放在 `sr-only` 里，无障碍名与可见文字一致。

use ham_web_core::gear::Gear;
use ham_web_core::gear_rx;
use leptos::prelude::*;

use super::super::shared::category_tone;
use super::labels::model_state_text;
use super::state::GearState;
use crate::data::kt_tracked;

#[component]
pub(super) fn GearModelTile(gear: &'static Gear) -> impl IntoView {
  let state = GearState::use_state();
  let id = gear.id;
  let position = Signal::derive(move || state.selected.get().iter().position(|x| x == id));
  let selected = Signal::derive(move || position.get().is_some());

  view! {
    <button
      type="button"
      class="md-gear-model"
      data-tone=category_tone(gear.category)
      data-selected=move || if selected.get() { "1" } else { "0" }
      data-series=move || position.get().map(|p| p.to_string())
      aria-pressed=move || selected.get().to_string()
      on:click=move |_| state.toggle(id)
    >
      <span class="md-gear-model-order md-mono" aria-hidden="true">
        {move || match position.get() {
          Some(p) => (p + 1).to_string(),
          None => "+".to_owned(),
        }}
      </span>
      <span class="md-gear-model-body">
        <span class="md-gear-model-brand md-mono">{gear.brand}</span>
        <span class="md-gear-model-name">{gear.model}</span>
      </span>
      <span class="md-gear-model-meta">
        <i>{move || kt_tracked(gear.tier)}</i>
        {gear_rx::for_gear(id)
          .is_some()
          .then(|| {
            view! { <i class="md-gear-model-rx md-mono">"RX"</i> }
          })}
      </span>
      <span class="sr-only">
        {move || format!(" {}", model_state_text(position.get()))}
      </span>
    </button>
  }
}
