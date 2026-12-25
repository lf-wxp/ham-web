//! 窄屏四形态速览：≤720px 波前仪收起后，用 2 × 2 读数条保留四种形态的名字与读法。

use leptos::prelude::*;

use super::{LEGEND_KEYS, LITE_KEYS, TYPE_TONES};
use crate::i18n::t;

#[component]
pub(super) fn PolWaveLite() -> impl IntoView {
  let items = LEGEND_KEYS
    .iter()
    .zip(LITE_KEYS)
    .zip(TYPE_TONES)
    .map(|((&name_key, lite_key), tone)| {
      view! {
        <span data-tone=tone>
          <b>{move || t(name_key)}</b>
          <i>{move || t(lite_key)}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-pol-wave-lite" role="group" aria-label=move || t("knowledge.pol-lite-aria")>
      {items}
    </div>
  }
}
