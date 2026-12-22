//! 一张台站卡（04 KISS / 05 TNC / 06 Digipeater）：序号 + 角色词 + 英文小标 /
//! 名称 / 原文 / 两条标签 / 接口读数。
//!
//! 名称与说明取自 `PACKET_CONCEPTS[station.concept]`（经知识库词典）；角色、英文小标、
//! 身份色、读数与标签来自 `PACKET_STATIONS[index]`（呈现派生）。序号装饰（`aria-hidden`），
//! 名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_STATIONS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn StationCard(index: usize) -> impl IntoView {
  let station = PACKET_STATIONS[index];
  let (name, text) = PACKET_CONCEPTS[station.concept];
  let no = format_ordinal(station.concept);
  let label_id = format!("md-pkt-station-{}", index + 1);
  let labelled_by = label_id.clone();
  let role = translated(station.role);
  let readout = translated(station.readout);
  let tags = station
    .tags
    .iter()
    .map(|tag| {
      let tag = translated(tag);
      view! { <span class="md-pkt-chip md-mono">{tag}</span> }
    })
    .collect_view();

  view! {
    <article
      class="md-pkt-station"
      data-tone=station.tone.as_str()
      role="listitem"
      aria-labelledby=labelled_by
    >
      <header class="md-pkt-station-head">
        <span class="md-pkt-station-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-pkt-station-role">{role}</span>
        <span class="md-pkt-station-en md-mono">{station.en}</span>
      </header>
      <h3 class="md-pkt-station-name" id=label_id>{translated(name)}</h3>
      <p class="md-pkt-station-text">{translated(text)}</p>
      <div class="md-pkt-station-tags">{tags}</div>
      <span class="md-pkt-station-readout md-mono">{readout}</span>
    </article>
  }
}
