//! 拼读册的一列：列头（范围 + 条数）与 13 行按钮。

use ham_web_core::phonetic::PhoneticEntry;
use leptos::prelude::*;

use super::row::PhoneticRow;
use crate::i18n::tf;

#[component]
pub(super) fn PhoneticColumn(entries: &'static [PhoneticEntry], start: usize) -> impl IntoView {
  let count = entries.len();
  let range = match (entries.first(), entries.last()) {
    (Some(first), Some(last)) => format!("{} – {}", first.letter, last.letter),
    _ => String::new(),
  };

  view! {
    <div class="md-phon-col">
      <div class="md-phon-col-head">
        <span class="md-phon-col-range md-mono">{range.clone()}</span>
        <span class="md-phon-col-count">
          {move || tf("log.entry", &[&count.to_string()])}
        </span>
      </div>
      <ol
        class="md-phon-rows"
        aria-label=move || tf("morse.phonetic-column-aria", &[&range])
      >
        {entries
          .iter()
          .enumerate()
          .map(|(i, entry)| view! { <PhoneticRow entry=entry index=start + i /> })
          .collect_view()}
      </ol>
    </div>
  }
}
