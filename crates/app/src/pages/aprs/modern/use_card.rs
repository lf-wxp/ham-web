//! 一张用法卡：序号 + 名称 + 形态小图 + 原文说明。
//!
//! 名称与说明取自 `APRS_USES[index]`（经知识库词典）；形态小图与身份色来自
//! `APR_USE_META[index]`（呈现派生，图标只表示形态）。序号装饰（`aria-hidden`），
//! 名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::aprs::{APR_USE_META, APRS_USES};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;
use super::use_glyph::UseGlyph;

#[component]
pub(super) fn UseCard(index: usize) -> impl IntoView {
  let (name, text) = APRS_USES[index];
  let meta = APR_USE_META[index];
  let no = format_ordinal(index);
  let label_id = format!("md-apr-use-{}", index + 1);
  let labelled_by = label_id.clone();

  view! {
    <article
      class="md-apr-use"
      data-tone=meta.tone.as_str()
      data-glyph=meta.glyph.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-apr-use-head">
        <span class="md-apr-use-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-apr-use-name" id=label_id>{translated(name)}</h3>
      </header>
      <div class="md-apr-use-glyph-box">
        <UseGlyph glyph=meta.glyph />
      </div>
      <p class="md-apr-use-text">{translated(text)}</p>
    </article>
  }
}
