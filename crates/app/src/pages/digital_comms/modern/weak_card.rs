//! 一张弱信号协议卡：序号 + 协议名 + 「调制与周期」徽标 + 机理原文。

use ham_web_core::digital_comms::{WEAK_SIGNAL_PROTOCOLS, WeakGroup};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn WeakCard(index: usize) -> impl IntoView {
  let (name, modulation, desc) = WEAK_SIGNAL_PROTOCOLS[index];
  let group = WeakGroup::of_index(index).expect("each weak-signal row belongs to a group");

  view! {
    <article class="md-dcm-weak-card" data-group=group.as_str()>
      <header class="md-dcm-weak-head">
        <span class="md-dcm-weak-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <h3 class="md-dcm-weak-name md-mono">{move || kt_tracked(name)}</h3>
      </header>
      <span class="md-dcm-weak-mod md-mono">{move || kt_tracked(modulation)}</span>
      <p class="md-dcm-weak-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
