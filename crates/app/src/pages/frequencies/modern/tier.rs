//! 频道台的一层：组头（组号 / 组名 / 频点数 / 族标签 / 组跨度）+ 双列频道行。
//!
//! 组名与用途来自 `FREQ_GROUPS[index]`（经知识库词典）；英文小标、语义色与族标签来自
//! `FREQ_GROUP_META[index]`；组跨度由 `group_span` 从本组频点派生。带 `note` 的层挂保护带，
//! 末层（数字模式）挂读法。

use ham_web_core::frequencies::{FREQ_GROUP_META, FREQ_GROUPS, group_span};
use leptos::prelude::*;

use super::guard::Guard;
use super::read_note::ReadNote;
use super::tier_row::TierRow;
use super::{freq_count_text, translated};
use crate::data::kt_tracked;

#[component]
pub(super) fn Tier(index: usize) -> impl IntoView {
  let group = &FREQ_GROUPS[index];
  let meta = FREQ_GROUP_META[index];
  let no = format!("{:02}", index + 1);
  let label_id = format!("md-fr-g-{}", index + 1);
  let labelled_by = label_id.clone();
  let span =
    group_span(group).map(|span| view! { <span class="md-fr-tier-span md-mono">{span}</span> });
  let rows = (0..group.freqs.len())
    .map(|row| view! { <TierRow group=index row=row /> })
    .collect_view();
  let guard = group.note.map(|note| view! { <Guard note=note /> });
  let read = (index + 1 == FREQ_GROUPS.len()).then(|| view! { <ReadNote /> });
  let family = move || format!("{} / {}", kt_tracked(meta.family), meta.en);

  view! {
    <section
      class="md-fr-tier"
      data-tone=meta.tone.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-fr-tier-head">
        <span class="md-fr-tier-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-fr-tier-name" id=label_id>{translated(group.category)}</h3>
        <span class="md-fr-tier-count md-mono">{move || freq_count_text(group.freqs.len())}</span>
        <span class="md-fr-tier-family">{family}</span>
        {span}
      </header>
      <div class="md-fr-rows">{rows}</div>
      {guard}
      {read}
    </section>
  }
}
