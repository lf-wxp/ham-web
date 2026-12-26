//! 读图或要点下方的一排胶囊：每条词条键渲染一枚小胶囊。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn PtChips(keys: &'static [&'static str]) -> impl IntoView {
  let chips = keys
    .iter()
    .map(|&key| view! { <span>{move || t(key)}</span> })
    .collect_view();
  view! { <div class="md-pt-note-chips">{chips}</div> }
}
