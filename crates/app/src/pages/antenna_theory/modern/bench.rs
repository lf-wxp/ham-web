//! 页头理论台：四种量各一行（微字形 / 01–04 / 读法名 / 符号关系），
//! 窄屏换成 2 × 2 读数；底部读图注说明「示意，不是计算器或读数」。
//!
//! 理论台只做索引，四种量的公式与说明在 01–04；符号关系取自
//! `ham_web_core::antenna_theory::THEORY_SECTION_META`。

use ham_web_core::antenna_theory::THEORY_SECTION_META;
use leptos::prelude::*;

use super::bench_glyph::AthBenchGlyph;
use super::labels::{
  bench_flag_text, bench_lite_aria_text, bench_note_text, bench_title_text, read_label_text,
};

#[component]
pub(super) fn AthBench() -> impl IntoView {
  let rows = THEORY_SECTION_META
    .iter()
    .map(|meta| {
      let key = meta.key;
      view! {
        <span class="md-ath-bench-row" data-tone=meta.tone>
          <span class="md-ath-bench-glyph">
            <AthBenchGlyph kind=key />
          </span>
          <span class="md-ath-bench-no md-mono">{meta.no}</span>
          <span class="md-ath-bench-name">{move || read_label_text(key)}</span>
          <span class="md-ath-bench-val md-mono">{meta.bench}</span>
        </span>
      }
    })
    .collect_view();
  let lite = THEORY_SECTION_META
    .iter()
    .map(|meta| {
      let key = meta.key;
      view! {
        <span data-tone=meta.tone>
          <b>{move || read_label_text(key)}</b>
          <i class="md-mono">{meta.bench}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-ath-bench">
      <div class="md-ath-bench-head">
        <span>{move || bench_title_text()}</span>
        <span class="md-mono">{move || bench_flag_text()}</span>
      </div>
      <div class="md-ath-bench-rows">{rows}</div>
      <div
        class="md-ath-bench-lite"
        role="group"
        aria-label=bench_lite_aria_text
      >
        {lite}
      </div>
      <p class="md-ath-bench-note">{move || bench_note_text()}</p>
    </div>
  }
}
