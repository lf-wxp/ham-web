//! 选型盘的一条场景车道：场景（标题 + 副行）→ 短引线 → 候选胶囊。

use ham_web_core::practical_antennas::PracticalLane;
use leptos::prelude::*;

use super::labels::{lane_label_key, lane_note_key};
use super::pick::PtPick;
use crate::i18n::t;

#[component]
pub(super) fn PtLane(lane: &'static PracticalLane) -> impl IntoView {
  let Some(label) = lane_label_key(lane.key) else {
    return ().into_any();
  };
  let Some(note) = lane_note_key(lane.key) else {
    return ().into_any();
  };
  let picks = lane
    .picks
    .iter()
    .map(|&index| view! { <PtPick index=index /> })
    .collect_view();

  view! {
    <div class="md-pt-lane" data-tone=lane.tone role="listitem">
      <span class="md-pt-lane-scene">
        <b>{move || t(label)}</b>
        <i>{move || t(note)}</i>
      </span>
      <span class="md-pt-lane-link" aria-hidden="true"></span>
      <span class="md-pt-lane-picks">{picks}</span>
    </div>
  }
  .into_any()
}
