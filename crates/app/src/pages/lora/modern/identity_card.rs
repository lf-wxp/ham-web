//! 一张技术身份卡：序号 + 角色标签 + 身份标签 → 图形 / 技术名 / 英文全称 / 原文 →
//! 事实标签。三条技术条目与说明逐字照录 `LORA_CONCEPTS` 前三条。

use ham_web_core::lora_knowledge::LoraIdentity;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::IDENTITY_META;
use super::identity_glyph::IdentityGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn IdentityCard(identity: LoraIdentity) -> impl IntoView {
  let index = identity.concept_index();
  let meta = &IDENTITY_META[index];
  let (name, text) = identity.concept();
  let role_key = meta.role_key;
  let identity_key = meta.identity_key;
  let facts = meta
    .facts
    .map(|key| view! { <span>{move || t(key)}</span> })
    .collect_view();

  view! {
    <article class="md-lor-identity" data-tone=meta.tone>
      <header class="md-lor-identity-head">
        <span class="md-lor-identity-no md-mono" aria-hidden="true">
          {format_ordinal(index)}
        </span>
        <span class="md-lor-identity-role">{move || t(role_key)}</span>
        <span class="md-lor-identity-id">{move || t(identity_key)}</span>
      </header>
      <div class="md-lor-identity-main">
        <div class="md-lor-glyph" data-glyph=meta.glyph.as_str()>
          <IdentityGlyph kind=meta.glyph />
        </div>
        <div class="md-lor-identity-text">
          <h3 class="md-lor-identity-name">
            {name}
            {" "}
            <i class="md-mono">{meta.latin}</i>
          </h3>
          <p>{move || kt_tracked(text)}</p>
        </div>
      </div>
      <footer class="md-lor-identity-facts">{facts}</footer>
    </article>
  }
}
