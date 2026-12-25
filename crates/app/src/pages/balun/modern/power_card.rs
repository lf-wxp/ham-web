//! 03 功率 / 优先卡：03 POWER（大磁环 + 散热）与 04 PICK（1:1 电流巴伦优先）。

use ham_web_core::balun::BALUN_TIPS;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BnPowerCard() -> impl IntoView {
  view! {
    <article class="md-bn-build-card" data-tone="gold">
      <div class="md-bn-card-head">
        <span class="md-mono">"03 · POWER"</span>
        <span class="md-bn-card-tag">{move || t("contest.power")}</span>
      </div>
      <h3>{move || t("knowledge.bn-card-title-power")}</h3>
      <p class="md-bn-card-text">{move || kt_tracked(BALUN_TIPS[2])}</p>
      <div class="md-bn-card-rule" aria-hidden="true"></div>
      <div class="md-bn-card-head">
        <span class="md-mono">"04 · PICK"</span>
        <span class="md-bn-card-tag">{move || t("knowledge.bn-card-tag-pick")}</span>
      </div>
      <h3>{move || t("knowledge.bn-card-title-pick")}</h3>
      <p class="md-bn-card-text">{move || kt_tracked(BALUN_TIPS[3])}</p>
    </article>
  }
}
