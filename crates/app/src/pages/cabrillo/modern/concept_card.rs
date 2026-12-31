//! 一张概念卡：编号 + 概念名 + 原文说明 + 跳转箭头。
//!
//! 整张卡是 `<button>`（会跳到对应区段），可读名即卡内文字；顶边 2px 语气条按
//! `CONCEPT_TONES` 着色（Cabrillo accent / 头信息 blue / QSO 行 gold / 记分 green）。

use ham_web_core::cabrillo::CABRILLO_CONCEPTS;
use leptos::prelude::*;

use super::labels::{CONCEPT_TARGETS, CONCEPT_TONES, pad2};
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn CbConceptCard(index: usize, on_jump: Callback<&'static str>) -> impl IntoView {
  let (name, desc) = CABRILLO_CONCEPTS[index];
  let target = CONCEPT_TARGETS[index];
  let tone = CONCEPT_TONES[index];
  view! {
    <button
      type="button"
      class="md-cb-concept"
      data-tone=tone
      aria-controls=target
      on:click=move |_| on_jump.run(target)
    >
      <span class="md-cb-concept-top">
        <span class="md-cb-concept-no md-mono">{pad2(index + 1)}</span>
        <span class="md-cb-concept-name">
          {move || crate::data::core_text_tracked(name)}
        </span>
        <span class="md-cb-concept-jump" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight />
        </span>
      </span>
      <span class="md-cb-concept-desc">
        {move || crate::data::core_text_tracked(desc)}
      </span>
    </button>
  }
}
