//! 04 一条使用要点：编号圆 / 短标签 + 短名 + 说明原文 + 一张只画本行关系的小图。
//!
//! 说明原文经 `kt_tracked` 走知识库词典；短名与标签从 core 元数据映射到界面词条
//! （`SOL` 为校准件缩写，三语同形）。小图只画本行关系，对读屏隐藏，整句在行内。

use ham_web_core::antenna_analyzer::{ANALYZER_TIP_META, ANALYZER_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::fig::{AnzFig, AnzFigKind};
use super::labels::{tip_name_key, tip_tag_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzTipRow(index: usize) -> impl IntoView {
  let Some(&text) = ANALYZER_TIPS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = ANALYZER_TIP_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let name_key = tip_name_key(meta.name);
  let tag = meta.tag;
  let fig = AnzFigKind::tip(meta.key);

  view! {
    <li class="md-anz-tip" data-tone=tone>
      <span class="md-anz-tip-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-anz-tip-main">
        <div class="md-anz-tip-top">
          <h3>{move || t(name_key)}</h3>
          <span class="md-anz-tip-tag md-mono">{move || tip_tag_text(tag)}</span>
        </div>
        <p>{move || kt_tracked(text)}</p>
      </div>
      <div class="md-anz-tip-figure">
        <AnzFig kind=fig />
      </div>
    </li>
  }
  .into_any()
}
