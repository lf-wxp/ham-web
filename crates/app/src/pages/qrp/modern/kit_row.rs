//! 一行装台设备：编号 / 字形 / 类别 + 名称 / 原文 / 摘词 chip。
//!
//! 名称与原文经 `kt_tracked` 走知识库词典；摘词来自 `QRP_RIG_META`，经词条映射；
//! 天线一行按元数据抬高并带行动色摘词。字形 `aria-hidden`，只表达物件形态。

use ham_web_core::qrp::{QRP_RIG_META, QRP_RIGS};
use leptos::prelude::*;

use super::labels::rig_key_text;
use super::rig_glyph::QrpRigGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn QrpKitRow(index: usize) -> impl IntoView {
  let meta = QRP_RIG_META[index];
  let (name, text) = QRP_RIGS[index];
  let key = meta.glyph;
  let no = meta.no;
  let en = meta.en;
  let elevated = meta.elevated;

  let lead = meta.lead.map(|lead| {
    view! { <span class="md-qrp-key" data-lead="1">{move || rig_key_text(lead)}</span> }
  });
  let keys = meta
    .keys
    .iter()
    .map(|&chip| view! { <span class="md-qrp-key">{move || rig_key_text(chip)}</span> })
    .collect_view();

  view! {
    <article
      class="md-qrp-kit-row"
      role="listitem"
      data-key=key
      data-elevated=elevated.then_some("1")
    >
      <span class="md-qrp-kit-no md-mono">{no}</span>
      <span class="md-qrp-kit-glyph">
        <QrpRigGlyph kind=key />
      </span>
      <div class="md-qrp-kit-name">
        <span class="md-qrp-kit-en md-mono">{en}</span>
        <h4>{move || kt_tracked(name)}</h4>
      </div>
      <p class="md-qrp-kit-text">{move || kt_tracked(text)}</p>
      <div class="md-qrp-kit-keys">
        {lead}
        {keys}
      </div>
    </article>
  }
}
