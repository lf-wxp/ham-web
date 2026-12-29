//! 六轴权重条：按固定轴序（窄间隔 / 宽间隔 / 噪声底 / 功率 / 频段上限 / 模式数）排列，
//! 条长按当前预设的最大权重归一化，右侧写真实百分比；未计入的轴显示 `—` 且整行降透明。
//!
//! 权重全部来自 `gear_score::PRESETS`（与打分同一份），界面不另存一份数字。

use ham_web_core::gear_score::Axis;
use leptos::prelude::*;

use super::super::shared::axis_label;
use super::labels::weights_aria_text;
use super::state::GearState;

#[component]
pub(super) fn GearWeightBars() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <div
      class="md-gear-weights"
      role="list"
      aria-label=move || weights_aria_text(state.preset.get())
    >
      {move || {
        let preset = state.preset.get();
        let max = preset.max_weight();
        Axis::ALL
          .into_iter()
          .map(|axis| {
            let weight = preset.weight(axis);
            let on = weight.is_some();
            let width = weight.map_or_else(
              || "0%".to_owned(),
              |w| format!("{:.1}%", (w / max * 100.0).clamp(0.0, 100.0)),
            );
            let value = weight.map_or_else(|| "—".to_owned(), |w| format!("{:.0}%", w * 100.0));
            view! {
              <div
                class="md-gear-weight"
                data-on=if on { "1" } else { "0" }
                role="listitem"
              >
                <span class="md-gear-weight-name">{move || axis_label(axis)}</span>
                <span class="md-gear-weight-bar" aria-hidden="true">
                  <i style=format!("width: {width}")></i>
                </span>
                <span class="md-gear-weight-val md-mono">{value}</span>
              </div>
            }
          })
          .collect_view()
      }}
    </div>
  }
}
