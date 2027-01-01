//! 实时榜一行：两位名次 + ADIF 标识 + 名次条。
//!
//! 名次条只按名次递减（宽度来自 `ham_web_core::most_wanted::wanted_bar_width`），
//! 不表示通联量；前三名金色、4–10 名蓝色、其余中性。

use ham_web_core::most_wanted::wanted_bar_width;
use ham_web_core::text::format_two_digits;
use leptos::prelude::*;

use super::labels::live_row_aria_text;

#[component]
pub(super) fn RareLiveRow(rank: u32, adif: u32) -> impl IntoView {
  let tone = if rank <= 3 {
    "gold"
  } else if rank <= 10 {
    "blue"
  } else {
    "muted"
  };
  let width = wanted_bar_width(rank);
  let rank_text = format_two_digits(rank as usize);
  view! {
    <div
      class="md-rare-live-row"
      data-tone=tone
      role="listitem"
      aria-label=move || live_row_aria_text(rank, adif)
    >
      <span class="md-rare-live-rank md-mono">{rank_text}</span>
      <span class="md-rare-live-main">
        <span class="md-rare-live-adif">
          <span class="md-rare-live-adif-label">"ADIF"</span>
          <b class="md-mono">{adif.to_string()}</b>
        </span>
        <span class="md-rare-live-bar" aria-hidden="true">
          <i style=format!("width:{width}%")></i>
        </span>
      </span>
    </div>
  }
}
