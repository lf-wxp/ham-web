//! 01 时刻控制：跳到最佳时刻（次按钮）+ 查看时刻读数 + 0–23 UTC 整点滑杆。
//!
//! 最佳时刻取 `Heatmap::best_hour_utc`（24 个时刻可靠度之和最大、并列取较早）；
//! 滑杆走共享 `ui::Slider`，可访问名与 `aria-valuetext` 保留 UTC 读法。

use leptos::prelude::*;

use super::HeatState;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Slider, Variant};

/// 滑杆轴刻度（与 0–23 的范围一致）。
fn marks() -> Vec<(f64, String)> {
  [0.0, 6.0, 12.0, 18.0, 23.0]
    .into_iter()
    .map(|v| (v, format!("{v:.0}")))
    .collect()
}

#[component]
pub(super) fn TimeBar(state: HeatState) -> impl IntoView {
  view! {
    {move || {
      let Some(best) = state.map.with(|opt| opt.as_ref().map(|m| m.best_hour_utc)) else {
        return ().into_any();
      };
      view! {
        <div class="md-muf-time">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| state.hour.set(best))
          >
            {move || tf("tools.jump-to-the-best", &[&format!("{best:02}")])}
          </Button>
          <span class="md-muf-time-label">
            {move || t("knowledge.muf-viewing-label")}
            " "
            <b class="md-mono">{move || format!("{:02}:00 UTC", state.hour.get())}</b>
          </span>
          <div class="md-muf-scrub">
            <Slider
              value=Signal::derive(move || f64::from(state.hour.get()))
              on_change=Callback::new(move |v: f64| {
                state.hour.set(v.round().clamp(0.0, 23.0) as u32);
              })
              min=0.0
              max=23.0
              step=1.0
              aria_label=Signal::derive(move || t("tools.hour-to-view-utc"))
              aria_valuetext=Signal::derive(move || format!("{:02}:00 UTC", state.hour.get()))
              marks=marks()
            />
          </div>
        </div>
      }
      .into_any()
    }}
  }
}
