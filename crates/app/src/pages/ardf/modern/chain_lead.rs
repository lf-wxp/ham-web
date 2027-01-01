//! 测向链路的定义条：编号 + 英文微标签 + `ARDF` 术语 + 原文整句 + 右侧「猎狐」章。
//!
//! 术语与说明逐字取自 `ARDF_CONCEPTS[0]`（经 `kt_tracked`）；编号由信号链位置派生。

use ham_web_core::ardf::ArdfChainConcept;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{ALIAS_EN, alias_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn ChainLead(index: usize, concept: ArdfChainConcept) -> impl IntoView {
  let meta = concept.meta;
  let term = concept.term;
  let text = concept.text;
  let no = format_ordinal(index);
  view! {
    <article class="md-ardf-chain-lead">
      <span class="md-ardf-chain-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-ardf-chain-main">
        <span class="md-ardf-chain-en md-mono">{meta.en}</span>
        <h3>{move || kt_tracked(term)}</h3>
        <p>{move || kt_tracked(text)}</p>
      </div>
      <div class="md-ardf-fox">
        <b>{move || alias_text()}</b>
        // 英文界面下英文行与上行同义（`Fox hunting` / `FOX HUNTING`），只在中文与西文
        // 界面保留这行双语章。
        {move || {
          (crate::i18n::locale().get() != crate::i18n::Locale::En)
            .then(|| view! { <span class="md-mono">{ALIAS_EN}</span> })
        }}
      </div>
    </article>
  }
}
