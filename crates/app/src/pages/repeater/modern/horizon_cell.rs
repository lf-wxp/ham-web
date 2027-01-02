//! 结果行最后一格：有坐标时是「画出 / 已选中」按钮，缺坐标时是「没有坐标」文字。
//!
//! 按钮的无障碍名带呼号与频率（`radio.horizon-draw-aria`），表格与条目卡片共用；
//! `aria-current` 标出当前已选中的那一台。`has_coordinates` 把 0 / 0 当作没有坐标。

use ham_web_core::repeater_horizon::has_coordinates;
use leptos::prelude::*;

use super::super::horizon::HorizonTarget;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn RptHorizonCell(
  callsign: String,
  frequency_mhz: String,
  lat: f64,
  lon: f64,
  horizon_target: RwSignal<Option<HorizonTarget>>,
) -> impl IntoView {
  if !has_coordinates(lat, lon) {
    return view! {
      <span class="md-rpt-nocell">{move || t("radio.horizon-no-coords")}</span>
    }
    .into_any();
  }
  let aria_callsign = callsign.clone();
  let aria_frequency = frequency_mhz.clone();
  let target = HorizonTarget {
    callsign,
    frequency_mhz,
    lat,
    lon,
  };
  let mine = target.clone();
  let is_selected = Signal::derive(move || horizon_target.with(|s| s.as_ref() == Some(&mine)));

  view! {
    <Button
      variant=Variant::Outline
      size=Size::Sm
      aria_label=Signal::derive(move || {
        tf(
          "radio.horizon-draw-aria",
          &[&aria_callsign, &aria_frequency],
        )
      })
      aria_current=is_selected
      on_click=Callback::new(move |_| horizon_target.set(Some(target.clone())))
    >
      {move || {
        if is_selected.get() {
          t("radio.horizon-drawn")
        } else {
          t("radio.horizon-draw")
        }
      }}
    </Button>
  }
  .into_any()
}
