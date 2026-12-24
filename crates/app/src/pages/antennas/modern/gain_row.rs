//! 增益量级尺里的一行族轨：族短名 + 该族各型式的增益条与零线 + 条数。

use ham_web_core::antennas::{ANTENNA_FAMILIES, antenna_by_abbr, gain_bands};
use leptos::prelude::*;

use super::family_short_text;
use super::gain_bars::GainBars;

#[component]
pub(super) fn GainRow(index: usize) -> impl IntoView {
  let Some(family) = ANTENNA_FAMILIES.get(index) else {
    return ().into_any();
  };
  let count = family.abbrs.len();
  let bars = family
    .abbrs
    .iter()
    .filter_map(|abbr| antenna_by_abbr(abbr))
    .map(|entry| view! { <GainBars scale=gain_bands(entry.gain) /> })
    .collect_view();

  view! {
    <div class="md-an-rrow" data-fam=family.key>
      <span class="md-an-rlabel">{move || family_short_text(index)}</span>
      <span class="md-an-rtrack" aria-hidden="true">
        {bars}
        <i class="md-an-zero" aria-hidden="true"></i>
      </span>
      <span class="md-an-rcount md-mono">{format!("×{count}")}</span>
    </div>
  }
  .into_any()
}
