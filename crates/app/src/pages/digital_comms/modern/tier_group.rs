//! 调制阶梯的一档：每符号比特数组头 + 组内方式行。

use ham_web_core::digital_comms::SCHEME_TIERS;
use leptos::prelude::*;

use super::scheme_row::SchemeRow;
use super::{CountKind, TIER_META, count_text};
use crate::i18n::{t, tp};

#[component]
pub(super) fn TierGroup(index: usize) -> impl IntoView {
  let tier = &SCHEME_TIERS[index];
  let meta = &TIER_META[index];
  let bits = tier.bits;
  let count = tier.schemes.len();
  let rows = tier
    .schemes
    .iter()
    .map(|&scheme| view! { <SchemeRow scheme=scheme /> })
    .collect_view();

  view! {
    <section
      class="md-dcm-tier"
      data-tone=meta.tone
      aria-label=move || tp("knowledge.dcm-tier-aria", bits, &[&bits.to_string()])
    >
      <header class="md-dcm-tier-head">
        <span class="md-dcm-tier-bits md-mono">{bits}<i>" bit"</i></span>
        <span class="md-dcm-tier-name">{move || t("knowledge.dcm-per-symbol")}</span>
        <span class="md-dcm-tier-note">{move || t(meta.note_key)}</span>
        <span class="md-dcm-tier-count md-mono">
          {move || count_text(CountKind::Scheme, count)}
        </span>
      </header>
      {rows}
    </section>
  }
}
