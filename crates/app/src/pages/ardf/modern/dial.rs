//! 页头右栏：方位盘卡片（`BEARING / 方位盘` + `0–360°` + 方位盘 SVG + 两枚频段键 +
//! 示意注）。方位盘是示意图，不是实时罗盘读数；频段读数由 core 元数据派生。

use ham_web_core::ardf::ARDF_BAND_META;
use leptos::prelude::*;

use super::dial_svg::ArdfDialSvg;
use crate::i18n::t;

#[component]
pub(super) fn ArdfDial() -> impl IntoView {
  view! {
    <div
      class="md-ardf-dial"
      role="group"
      aria-label=move || t("knowledge.ardf-dial-group")
    >
      <div class="md-ardf-dial-head">
        <span class="md-mono">{move || t("knowledge.ardf-dial-title")}</span>
        <span class="md-mono">"0–360°"</span>
      </div>
      <ArdfDialSvg />
      <div
        class="md-ardf-dial-bands"
        role="list"
        aria-label=move || t("knowledge.ardf-dial-bands-aria")
      >
        {ARDF_BAND_META
          .iter()
          .map(|meta| {
            let tone = meta.tone;
            view! {
              <span role="listitem" data-tone=tone>
                <b class="md-mono">{meta.band}</b>
                <i class="md-mono">{meta.freq}</i>
              </span>
            }
          })
          .collect_view()}
      </div>
      <p class="md-ardf-dial-note">{move || t("knowledge.ardf-dial-note")}</p>
    </div>
  }
}
