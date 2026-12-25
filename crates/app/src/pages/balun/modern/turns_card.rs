//! 03 匝数卡（绕法）：标题 + 匝数尺 + 原文整段。

use ham_web_core::balun::BALUN_TIPS;
use leptos::prelude::*;

use super::turns::BnTurns;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BnTurnsCard() -> impl IntoView {
  view! {
    <article class="md-bn-build-card" data-tone="green">
      <div class="md-bn-card-head">
        <span class="md-mono">"02 · TURNS"</span>
        <span class="md-bn-card-tag">{move || t("knowledge.bn-card-tag-turns")}</span>
      </div>
      <h3>{move || t("knowledge.bn-card-title-turns")}</h3>
      <BnTurns />
      <p class="md-bn-card-text">{move || kt_tracked(BALUN_TIPS[1])}</p>
    </article>
  }
}
