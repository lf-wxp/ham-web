//! 档位图例里的一格：档位码 + 数量 + 名称 + 形态说明。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn TierCard(
  code: &'static str,
  count: usize,
  title_key: &'static str,
  note_key: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-tools-tiercard" data-tier=code>
      <span class="md-tools-tiercard-code">{code}</span>
      <b class="md-tools-tiercard-num">{count}</b>
      <span class="md-tools-tiercard-name">{move || t(title_key)}</span>
      <span class="md-tools-tiercard-note">{move || t(note_key)}</span>
    </div>
  }
}
