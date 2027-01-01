//! 一张组织证章卡：编号 / 地域类型标签 / 字形 / 英文全称 / 缩写 / 原文。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、英文全称、标签与色相来自
//! `EMCOMM_ORG_META`。卡片本身不是链接，只有 hover 无交互。

use ham_web_core::emcomm::{EMCOMM_CONCEPTS, EMCOMM_ORG_META};
use leptos::prelude::*;

use super::glyph::EmcommGlyph;
use super::labels::org_scope_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn EmcommOrgCard(index: usize) -> impl IntoView {
  let meta = EMCOMM_ORG_META[index];
  let (term, text) = EMCOMM_CONCEPTS[index];
  let key = meta.key;
  let no = meta.no;
  let en = meta.en;
  let scope = meta.scope;
  let tone = meta.tone;

  view! {
    <article class="md-ew-org" data-key=key data-tone=tone role="listitem">
      <div class="md-ew-org-top">
        <span class="md-ew-org-no md-mono">{no}</span>
        <span class="md-ew-org-scope">{move || org_scope_text(scope)}</span>
      </div>
      <div class="md-ew-org-id">
        <span class="md-ew-org-glyph">
          <EmcommGlyph kind=key />
        </span>
        <div class="md-ew-org-name">
          <span class="md-ew-org-en md-mono">{en}</span>
          <h4>{move || kt_tracked(term)}</h4>
        </div>
      </div>
      <p>{move || kt_tracked(text)}</p>
    </article>
  }
}
