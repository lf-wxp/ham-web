//! 对比台右栏：加权得分卡片（小标题 + 得分清单 + 公式脚注）。
//!
//! 每台一行由 `gear_score::score` 现场计算（缺轴跳过、按有数据轴重新归一化；有数据的轴
//! 少于两条判依据不足）。行序与雷达、表头一致（对比顺序）。

use ham_web_core::gear_score;
use leptos::prelude::*;

use super::super::shared::preset_label;
use super::score_row::GearScoreRow;
use super::state::GearState;
use crate::i18n::t;

#[component]
pub(super) fn GearScoreCard() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <div class="md-gear-scores">
      <div class="md-gear-subhead">
        <b>{move || t("knowledge.weighted-score")}</b>
        <span>
          {move || {
            let name = preset_label(state.preset.get());
            format!("{name} · 0–100")
          }}
        </span>
      </div>
      <div
        class="md-gear-score-list"
        role="list"
        aria-label=move || t("knowledge.gear-score-list-aria")
      >
        {move || {
          let preset = state.preset.get();
          let ms = state.measurements.get();
          state
            .models
            .get()
            .into_iter()
            .enumerate()
            .map(|(i, gear)| {
              let score =
                gear_score::score(gear, &gear_score::rx_values(gear.id, ms.get(gear.id)), preset);
              let user_based = ms.get(gear.id).is_some_and(|m| m.plottable_count() > 0);
              view! {
                <GearScoreRow gear=gear color=i score=score user_based=user_based />
              }
            })
            .collect_view()
        }}
      </div>
      <p class="md-gear-score-foot">{move || t("knowledge.gear-score-formula")}</p>
    </div>
  }
}
