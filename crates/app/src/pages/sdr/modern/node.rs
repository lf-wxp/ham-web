//! 概念链一站：站号 + 角色 / 术语与英文小标 / 形态小图 / 原文说明 / 分段。
//!
//! 术语与说明来自 `SDR_CONCEPTS[index]`（经知识库词典）；角色、分段、英文小标、
//! 身份色与形态图来自 `SDR_NODES[index]`（呈现派生）。站号是装饰（`aria-hidden`），
//! 节点标题挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::sdr::{SDR_CONCEPTS, SDR_NODES};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::node_glyph::NodeGlyph;
use super::{role_key, segment_key};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn Node(index: usize) -> impl IntoView {
  let (term, text) = SDR_CONCEPTS[index];
  let node = &SDR_NODES[index];
  let no = format_ordinal(index);
  let label_id = format!("md-sdr-node-{}", index + 1);
  let role_label_key = role_key(node.role);
  let seg_key = segment_key(node.segment);
  let seq = no.clone();

  view! {
    <article
      class="md-sdr-node"
      data-role=node.role.as_str()
      data-seg=node.segment.as_str()
      data-tone=node.tone.as_str()
      aria-labelledby=label_id.clone()
    >
      <header class="md-sdr-node-head">
        <span class="md-sdr-node-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-sdr-node-role">{move || t(role_label_key)}</span>
      </header>
      <h3 class="md-sdr-node-term" id=label_id.clone()>
        <span class="sr-only">{move || tf("knowledge.dsp-ref-concept", &[&seq])}" "</span>
        {move || kt_tracked(term)}
        " "
        <i class="md-mono">{node.en}</i>
      </h3>
      <div class="md-sdr-node-figure">
        <NodeGlyph glyph=node.glyph />
      </div>
      <p class="md-sdr-node-text">{move || kt_tracked(text)}</p>
      <span class="md-sdr-node-seg">{move || t(seg_key)}</span>
    </article>
  }
}
