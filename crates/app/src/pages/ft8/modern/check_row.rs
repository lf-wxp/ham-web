//! 开台四检一行：编号 + 操作域 + 条文原文 + 关键词 chip。

use ham_web_core::ft8::{FT8_TIP_DOMAINS, FT8_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::tip_meta;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CheckRow(index: usize) -> impl IntoView {
  let tip = FT8_TIPS[index];
  let domain = FT8_TIP_DOMAINS[index];
  let meta = tip_meta(domain);
  let no = format_ordinal(index);

  view! {
    <div class="md-ft8-check" data-domain=domain.key()>
      <span class="md-ft8-check-no md-mono" aria-hidden="true">{no}</span>
      <span class="md-ft8-check-domain">{move || t(meta.label_key)}</span>
      <p class="md-ft8-check-text">{move || kt_tracked(tip)}</p>
      <span class="md-ft8-check-key md-mono">{move || t(meta.key_key)}</span>
    </div>
  }
}
