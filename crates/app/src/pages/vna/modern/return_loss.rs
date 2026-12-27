//! 01 回波损耗条：编号 / 术语 / 英文微标签 + 行内放大的公式句。
//!
//! 整句仍是 `VNA_CONCEPTS` 的第 4 条，翻译以整句为 key；显示时把公式与紧随标点放进粗体
//! `<b>`（21px 紫色等宽）、后半句放 `<span>`（12.5px 正文），窄屏公式与逗号留在第一行、
//! 后半句整体换行（`word-break: keep-all`）。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_CONCEPT_META, VNA_CONCEPTS, split_vna_return_loss};
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn VnaReturnLoss(index: usize) -> impl IntoView {
  let Some(&(term, desc)) = VNA_CONCEPTS.get(index) else {
    return ().into_any();
  };
  let Some(meta) = VNA_CONCEPT_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let en = meta.en;

  view! {
    <div class="md-vna-rl" data-tone=tone>
      <div class="md-vna-rl-head">
        <span class="md-vna-rl-no md-mono" aria-hidden="true">
          {no}
        </span>
        <h3 class="md-vna-rl-term">{move || kt_tracked(term)}</h3>
        <span class="md-vna-rl-en md-mono">{en}</span>
      </div>
      <p class="md-vna-rl-line">
        {move || {
          let text = kt_tracked(desc);
          let (formula, tail) = split_vna_return_loss(&text);
          view! {
            <b class="md-mono">{formula.to_owned()}</b>
            <span>{tail.to_owned()}</span>
          }
        }}
      </p>
    </div>
  }
  .into_any()
}
