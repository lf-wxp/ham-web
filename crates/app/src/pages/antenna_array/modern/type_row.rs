//! 02 五型图谱的一行：排布图 + 名称 / 原文 / 扫读标签 + 波束图。
//!
//! 名称经 `kt_tracked` 走知识库词典；中文界面把核心名称后的英文小字单独排印成等宽小字，
//! 英 / 西语本地化整名原样显示。排布图与波束图只画原文点名的几何关系。

use ham_web_core::antenna_array::{ARRAY_TYPES, split_array_type_name};
use leptos::prelude::*;

use super::art::{AaArt, TYPE_BEAM_ART, TYPE_LAYOUT_ART};
use super::{
  TYPE_BEAM_TAG, TYPE_KINDS, TYPE_LAYOUT_TAG, beam_aria, beam_tag_text, layout_aria,
  layout_tag_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn TypeRow(index: usize) -> impl IntoView {
  let Some(&(full_name, desc)) = ARRAY_TYPES.get(index) else {
    return ().into_any();
  };
  let Some(kind) = TYPE_KINDS.get(index).copied() else {
    return ().into_any();
  };
  let Some(&layout_art) = TYPE_LAYOUT_ART.get(index) else {
    return ().into_any();
  };
  let Some(&beam_art) = TYPE_BEAM_ART.get(index) else {
    return ().into_any();
  };
  if TYPE_LAYOUT_TAG.get(index).is_none() || TYPE_BEAM_TAG.get(index).is_none() {
    return ().into_any();
  }
  let no = format!("A{}", index + 1);

  view! {
    <article class="md-aa-type" data-kind=kind>
      <div class="md-aa-type-id">
        <span class="md-aa-type-no md-mono">{no}</span>
        <div class="md-aa-type-art">
          <AaArt
            inner=layout_art
            view_box="0 0 140 86"
            label=Signal::derive(move || layout_aria(&super::localized_type_name(full_name)))
          />
        </div>
        <span class="md-aa-artcap">{move || t("knowledge.aa-label-layout")}</span>
      </div>
      <div class="md-aa-type-main">
        <h3 aria-label=move || kt_tracked(full_name)>
          {move || {
            let localized = kt_tracked(full_name);
            let (base, suffix) = split_array_type_name(&localized);
            match suffix {
              Some(suffix) => {
                let base = base.to_owned();
                let suffix = suffix.to_owned();
                view! {
                  <span>{base}</span>
                  " "
                  <span class="md-aa-type-en md-mono">{suffix}</span>
                }
                  .into_any()
              }
              None => view! { <span>{localized}</span> }.into_any(),
            }
          }}
        </h3>
        <p>{move || kt_tracked(desc)}</p>
        <div class="md-aa-type-tags">
          <span class="md-aa-tag" data-tone="accent">
            {move || layout_tag_text(index)}
          </span>
          <span class="md-aa-tag" data-tone="blue">
            {move || beam_tag_text(index)}
          </span>
        </div>
      </div>
      <div class="md-aa-type-beam">
        <div class="md-aa-type-art">
          <AaArt
            inner=beam_art
            view_box="0 0 120 76"
            label=Signal::derive(move || beam_aria(&super::localized_type_name(full_name)))
          />
        </div>
        <span class="md-aa-artcap">{move || t("knowledge.aa-label-beam")}</span>
      </div>
    </article>
  }
  .into_any()
}
