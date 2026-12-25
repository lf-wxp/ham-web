//! 01 四类极化的一张卡：编号 + 英文扫读标签 + 波前字形 + 名称 + 原文说明 + 读法键。
//!
//! 名称与说明经 `kt_tracked` 走知识库词典；字形只画电场在波前平面上的轨迹。

use ham_web_core::polarization::POLARIZATION_TYPES;
use leptos::prelude::*;

use super::type_glyph::PolTypeGlyph;
use super::{TYPE_EN, TYPE_KINDS, TYPE_READ, TYPE_READ_K, TYPE_TONES};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PolTypeCard(index: usize) -> impl IntoView {
  let Some(&(term, desc)) = POLARIZATION_TYPES.get(index) else {
    return ().into_any();
  };
  let Some(&en_key) = TYPE_EN.get(index) else {
    return ().into_any();
  };
  let Some(&read_k_key) = TYPE_READ_K.get(index) else {
    return ().into_any();
  };
  let Some(&read_key) = TYPE_READ.get(index) else {
    return ().into_any();
  };
  let Some(&tone) = TYPE_TONES.get(index) else {
    return ().into_any();
  };
  let Some(&kind) = TYPE_KINDS.get(index) else {
    return ().into_any();
  };
  let no = format!("{:02}", index + 1);

  view! {
    <article class="md-pol-type" data-tone=tone data-kind=kind>
      <div class="md-pol-type-top">
        <span class="md-pol-type-no md-mono">{no}</span>
        <span class="md-pol-type-en md-mono">{move || t(en_key)}</span>
        <PolTypeGlyph index=index />
      </div>
      <h3>{move || kt_tracked(term)}</h3>
      <p>{move || kt_tracked(desc)}</p>
      <div class="md-pol-type-read">
        <span class="md-pol-type-read-k">{move || t(read_k_key)}</span>
        <b class="md-mono">{move || t(read_key)}</b>
      </div>
    </article>
  }
  .into_any()
}
