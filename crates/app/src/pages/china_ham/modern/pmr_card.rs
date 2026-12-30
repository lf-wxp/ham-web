//! 03 公众对讲机（409 MHz）身份证卡：编号 / 名称 / 「免执照」标签 / 20 格信道尺 / 脚注。
//!
//! 信道格是呈现派生：格数取 `pmr_channel_count()`（来自「20 个信道」原文），首末两格加深；
//! 只示意个数与 12.5 kHz 间隔，不列每个信道的中心频率。频段端点由 `pmr_band_range()` 取。

use ham_web_core::china_ham::{pmr_band_range, pmr_channel_count};
use leptos::prelude::*;

use super::labels::{ch_last_label, ch20_aria_text, ch20_mid_text, localize_number, pmr_note_text};
use crate::i18n::t;

#[component]
pub(super) fn ChmPmrCard() -> impl IntoView {
  let cells = (0..pmr_channel_count())
    .map(|_| view! { <i></i> })
    .collect_view();

  view! {
    <article class="md-chm-id" data-tone="green">
      <header class="md-chm-id-head">
        <span class="md-chm-id-no md-mono" aria-hidden="true">"01"</span>
        <h4 class="md-chm-id-title">{move || t("knowledge.china-ham-pmr")}</h4>
        <span class="md-chm-id-stamp">
          {move || t("knowledge.lor-band-license-exempt")}
        </span>
      </header>
      <div class="md-chm-ch20" role="img" aria-label=ch20_aria_text>
        <div class="md-chm-ch20-head">
          <span class="md-mono">{move || localize_number(pmr_band_range().0)}</span>
          <span>{move || ch20_mid_text()}</span>
          <span class="md-mono">{move || localize_number(pmr_band_range().1)}</span>
        </div>
        <div class="md-chm-ch20-grid" aria-hidden="true">{cells}</div>
        <div class="md-chm-ch20-foot">
          <span class="md-mono">"CH 01"</span>
          <span>{move || t("knowledge.chm-ch20-foot")}</span>
          <span class="md-mono">{move || ch_last_label()}</span>
        </div>
      </div>
      <p class="md-chm-id-note">{move || pmr_note_text()}</p>
    </article>
  }
}
