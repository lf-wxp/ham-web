//! 对比顺序托盘：已选机型按对比顺序列出（系列色点 + 品牌型号 + `S1`–`S4`），
//! 右侧显示 `n / 4`。顺序就是雷达多边形、得分行与表头的列序。

use ham_web_core::gear::MAX_COMPARE;
use leptos::prelude::*;

use super::full_name;
use super::state::GearState;
use crate::i18n::t;

#[component]
pub(super) fn GearCompareTray() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <div
      class="md-gear-tray"
      role="list"
      aria-label=move || t("knowledge.gear-tray-aria")
    >
      <span class="md-gear-tray-label md-mono" aria-hidden="true">
        {move || t("knowledge.gear-tray-label")}
      </span>
      {move || {
        state
          .models
          .get()
          .into_iter()
          .enumerate()
          .map(|(i, gear)| {
            view! {
              <span class="md-gear-tray-slot" data-series=i.to_string() role="listitem">
                <i class="md-gear-dot" aria-hidden="true"></i>
                <b>{full_name(gear)}</b>
                <i class="md-mono">{format!("S{}", i + 1)}</i>
              </span>
            }
          })
          .collect_view()
      }}
      <span class="md-gear-tray-count md-mono">
        {move || format!("{} / {}", state.models.get().len(), MAX_COMPARE)}
      </span>
    </div>
  }
}
