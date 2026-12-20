//! 机理行的形状：两时隙编号块 / 0–15 十六格色码刻度 / TG 与单呼 chips。
//!
//! 只表达形状与原文写明的读数，不表示实际参数取值；整块 `aria-hidden`，
//! 读数与说明已在右侧原文里。

use leptos::prelude::*;

use super::MechViz;
use crate::i18n::t;

#[component]
pub(super) fn MechVizGlyph(viz: MechViz) -> impl IntoView {
  match viz {
    MechViz::Slots => view! {
      <span class="md-dvn-viz" aria-hidden="true">
        <span class="md-dvn-viz-slots">
          <i class="md-mono">"1"</i>
          <i class="md-mono">"2"</i>
        </span>
        <span class="md-dvn-viz-cap md-mono">
          {move || t("knowledge.dvn-viz-slots-cap")}
        </span>
      </span>
    }
    .into_any(),
    MechViz::ColorCode => {
      let cells = (0..16).map(|_| view! { <i></i> }).collect_view();
      view! {
        <span class="md-dvn-viz" aria-hidden="true">
          <span class="md-dvn-viz-cc">{cells}</span>
          <span class="md-dvn-viz-cap md-mono">
            {move || t("knowledge.dvn-viz-cc-cap")}
          </span>
        </span>
      }
      .into_any()
    }
    MechViz::Talkgroup => view! {
      <span class="md-dvn-viz" aria-hidden="true">
        <span class="md-dvn-viz-tg">
          <i class="md-mono">"TG"</i>
          <i>{move || t("knowledge.dvn-viz-tg-private")}</i>
        </span>
        <span class="md-dvn-viz-cap">
          {move || t("knowledge.dvn-viz-tg-cap")}
        </span>
      </span>
    }
    .into_any(),
  }
}
