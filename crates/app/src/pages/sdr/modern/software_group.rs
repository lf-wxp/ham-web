//! 一组软件：组头（名称 / 英文小标 / 速记）+ 卡片网格；组名作区域的无障碍名。

use ham_web_core::sdr::SdrSoftwareGroup;
use leptos::prelude::*;

use super::group_meta;
use super::software_card::SoftwareCard;
use crate::i18n::t;

#[component]
pub(super) fn SoftwareGroup(group: SdrSoftwareGroup) -> impl IntoView {
  let meta = group_meta(group);
  let name_key = meta.name_key;
  let note_key = meta.note_key;
  let aria_key = meta.aria_key;
  let cards = group
    .rows()
    .iter()
    .map(|&row| view! { <SoftwareCard index=row /> })
    .collect_view();

  view! {
    <section class="md-sdr-soft-group" data-group=group.as_str() aria-label=move || t(aria_key)>
      <header class="md-sdr-soft-group-head">
        <span class="md-sdr-soft-group-name">{move || t(name_key)}</span>
        <span class="md-sdr-soft-group-en md-mono">{meta.en}</span>
        <span class="md-sdr-soft-group-note">{move || t(note_key)}</span>
      </header>
      <div class="md-sdr-soft-grid">{cards}</div>
    </section>
  }
}
