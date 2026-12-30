//! 一张报文格式卡：顶行标签 / 编号、标题、概念原文、结构 / 用于、底部跳转链接。
//!
//! 术语与说明经 `kt_tracked` 走知识库词典；编号、色相与对应概念来自
//! `RADIOGRAM_FORMATS`。卡片本身不是按钮，只有底部链接可点。

use ham_web_core::radiogram_knowledge::{RADIOGRAM_CONCEPTS, RADIOGRAM_FORMATS};
use leptos::prelude::*;

use super::labels::format_copy;
use crate::after_paint::is_plain_click;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn RgFormatCard(index: usize, on_jump: Callback<&'static str>) -> impl IntoView {
  let meta = RADIOGRAM_FORMATS[index];
  let (term, desc) = RADIOGRAM_CONCEPTS[meta.concept];
  let tone = meta.tone;
  let no = meta.no;
  let copy = format_copy(tone);
  let target = copy.target;
  let tag_key = copy.tag;
  let structure_key = copy.structure;
  let use_key = copy.use_to;
  let link_key = copy.link;

  view! {
    <article class="md-rg-format" data-tone=tone>
      <div class="md-rg-format-top">
        <span class="md-rg-format-tag md-mono">{move || t(tag_key)}</span>
        <span class="md-rg-format-no md-mono" aria-hidden="true">{no}</span>
      </div>
      <h3 class="md-rg-format-title">{move || kt_tracked(term)}</h3>
      <p class="md-rg-format-desc">{move || kt_tracked(desc)}</p>
      <dl class="md-rg-format-meta">
        <div>
          <dt>{move || t("knowledge.rg-format-structure")}</dt>
          <dd>{move || t(structure_key)}</dd>
        </div>
        <div>
          <dt>{move || t("knowledge.amt-fact-use")}</dt>
          <dd>{move || t(use_key)}</dd>
        </div>
      </dl>
      <a
        class="md-rg-format-link"
        href=format!("#{target}")
        aria-controls=target
        on:click=move |ev| {
          if !is_plain_click(&ev) {
            return;
          }
          ev.prevent_default();
          on_jump.run(target);
        }
      >
        {move || t(link_key)}
        <ModernIcon kind=MIcon::ArrowRight />
      </a>
    </article>
  }
}
