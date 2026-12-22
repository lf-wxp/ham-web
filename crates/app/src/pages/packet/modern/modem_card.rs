//! 一张调制卡（08 Bell 202 / 09 G3RUH）：序号 + 名称 + 速率 + 角色 /
//! 调制形态屏 / 原文 / 标签。
//!
//! 说明取自 `PACKET_CONCEPTS[modem.concept]`（经知识库词典）；名称、速率、角色、
//! 身份色、标签与形态来自 `PACKET_MODEMS[index]`（呈现派生）。名称挂 `aria-labelledby`。

use ham_web_core::packet::{PACKET_CONCEPTS, PACKET_MODEMS, PKT_WARN_TAG, PktModemScope};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::bell_scope::BellScope;
use super::bit_frame::BitFrame;
use super::g3ruh_scope::G3ruhScope;
use super::translated;

#[component]
pub(super) fn ModemCard(index: usize) -> impl IntoView {
  let modem = PACKET_MODEMS[index];
  let text = PACKET_CONCEPTS[modem.concept].1;
  let no = format_ordinal(modem.concept);
  let label_id = format!("md-pkt-modem-{}", index + 1);
  let labelled_by = label_id.clone();
  let role = translated(modem.role);
  let tags = modem
    .tags
    .iter()
    .map(|tag| {
      let label = translated(tag);
      let class = if *tag == PKT_WARN_TAG {
        "md-pkt-chip md-pkt-chip--warn md-mono"
      } else {
        "md-pkt-chip md-mono"
      };
      view! { <span class=class>{label}</span> }
    })
    .collect_view();
  let scope = match modem.scope {
    PktModemScope::Bell202 => view! {
      <>
        <BellScope />
        <BitFrame />
      </>
    }
    .into_any(),
    PktModemScope::G3ruh => view! { <G3ruhScope /> }.into_any(),
  };

  view! {
    <article
      class="md-pkt-modem"
      data-tone=modem.tone.as_str()
      data-modem=modem.scope.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-pkt-modem-head">
        <span class="md-pkt-modem-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-pkt-modem-name" id=label_id>{modem.name}</h3>
        <span class="md-pkt-modem-rate md-mono">{modem.rate}</span>
        <span class="md-pkt-modem-role">{role}</span>
      </header>
      {scope}
      <p class="md-pkt-modem-text">{translated(text)}</p>
      <div class="md-pkt-modem-tags">{tags}</div>
    </article>
  }
}
