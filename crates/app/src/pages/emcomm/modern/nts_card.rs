//! NTS 报文卡（通栏）：左说明 + 读法条，右报头八段表 + 尾部三段。
//!
//! 术语与原文经 `kt_tracked` 走知识库词典；八段与三段只从 `EMCOMM_NTS_META` 拆出，
//! 顺序照原文；「报文格式与读法」是跨页链接（`/radiogram`），本卡没有表单或输入。

use ham_web_core::emcomm::{EMCOMM_CONCEPTS, EMCOMM_NTS_INDEX, EMCOMM_NTS_META};
use leptos::prelude::*;

use super::glyph::EmcommGlyph;
use super::labels::{nts_field_text, nts_tail_text, sheet_count_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn EmcommNtsCard() -> impl IntoView {
  let meta = EMCOMM_NTS_META;
  let (term, text) = EMCOMM_CONCEPTS[EMCOMM_NTS_INDEX];

  let fields = meta
    .fields
    .iter()
    .enumerate()
    .map(|(index, &field)| {
      let no = format!("{:02}", index + 1);
      view! {
        <li>
          <span class="md-mono">{no}</span>
          {move || nts_field_text(field)}
        </li>
      }
    })
    .collect_view();

  let tail = meta
    .tail
    .iter()
    .map(|&part| view! { <span>{move || nts_tail_text(part)}</span> })
    .collect_view();

  view! {
    <article class="md-ew-nts">
      <div class="md-ew-nts-main">
        <div class="md-ew-nts-head">
          <span class="md-ew-node-glyph">
            <EmcommGlyph kind=meta.glyph />
          </span>
          <div class="md-ew-nts-name">
            <span class="md-ew-node-en md-mono">{meta.en}</span>
            <h4>{move || kt_tracked(term)}</h4>
          </div>
        </div>
        <p>{move || kt_tracked(text)}</p>
        <a class="md-ew-link" href="/radiogram">
          {move || t("knowledge.emcomm-nts-link")}
          <ModernIcon kind=MIcon::ArrowRight />
        </a>
        <div
          class="md-ew-nts-path"
          role="group"
          aria-label=Signal::derive(move || t("knowledge.emcomm-nts-path-label"))
        >
          <b aria-hidden="true">{move || t("knowledge.emcomm-nts-path-label")}</b>
          <span>{move || t("knowledge.rg-zone-preamble")}</span>
          <i aria-hidden="true">"→"</i>
          <span>{move || t("knowledge.emcomm-tail-address")}</span>
          <i aria-hidden="true">"→"</i>
          <span>{move || t("tools.radiogram-body")}</span>
          <i aria-hidden="true">"→"</i>
          <span>{move || t("knowledge.emcomm-tail-signature")}</span>
        </div>
      </div>
      <div
        class="md-ew-sheet"
        role="group"
        aria-label=Signal::derive(move || t("knowledge.emcomm-sheet-aria"))
      >
        <div class="md-ew-sheet-head">
          <span>{move || t("knowledge.emcomm-sheet-head")}</span>
          <span class="md-mono">{move || sheet_count_text()}</span>
        </div>
        <ol class="md-ew-sheet-fields">{fields}</ol>
        <div class="md-ew-sheet-tail">{tail}</div>
        <p class="md-ew-sheet-note">{move || t("knowledge.emcomm-sheet-note")}</p>
      </div>
    </article>
  }
}
