//! 页头右栏「剖面 / SOUNDING」：四层条带仪，按高度自上而下 F2 → D。
//!
//! 条带高度只是示意（不是等比高度轴）；昼夜旗标只取原文明确写出的层，E 层显示 `—`。

use ham_web_core::propagation::{LAYER_META, LAYER_ORDER_TOP_DOWN, LAYERS};
use leptos::prelude::*;

use super::{layer_count_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn PrSounding() -> impl IntoView {
  let rows = LAYER_ORDER_TOP_DOWN
    .iter()
    .map(|&index| {
      let (name, range, _) = LAYERS[index];
      let meta = LAYER_META[index];
      let state = meta.state;
      let state_node = match state.label() {
        Some(label) => view! {
          <span class="md-pr-snd-state" data-state=state.key()>{translated(label)}</span>
        }
        .into_any(),
        None => view! { <span class="md-pr-snd-state" data-state="none">"—"</span> }.into_any(),
      };
      view! {
        <li
          class="md-pr-snd-row"
          data-tone=meta.tone.as_str()
          style=format!("--band:{}px", meta.band)
        >
          <span class="md-pr-snd-code md-mono">{meta.key}</span>
          <span class="md-pr-snd-read">
            <span class="md-pr-snd-name">{translated(name)}</span>
            <span class="md-pr-snd-range md-mono">{translated(range)}</span>
          </span>
          {state_node}
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-pr-snd">
      <div class="md-pr-snd-head">
        <span>{move || t("knowledge.prp-sounding-title")}</span>
        <span class="md-mono">{move || layer_count_text(LAYERS.len())}</span>
      </div>
      <ol class="md-pr-snd-list" aria-label=move || t("knowledge.prp-sounding-aria")>{rows}</ol>
      <p class="md-pr-snd-note">{move || t("knowledge.prp-sounding-note")}</p>
    </div>
  }
}
