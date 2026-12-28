//! 一张器件曲线卡：编号 / 名称 / 缩写 / 响应曲线屏（带读法键）/ 说明 / 原文摘词。
//!
//! 名称、缩写与说明经 `kt_tracked` 走知识库词典；读法键与摘词映射到界面词条。
//! 卡片不是按钮：没有 hover 位移、没有详情入口或收藏星标。

use ham_web_core::filters::{FILTER_TYPE_META, FILTER_TYPES};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::curve::FltCurve;
use super::labels::{chip_key, curve_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FltTypeCard(index: usize) -> impl IntoView {
  let (name, abbr, desc) = FILTER_TYPES[index];
  let meta = FILTER_TYPE_META[index];
  let kind = meta.kind;
  let tone = meta.tone;
  let no = format_ordinal(index);
  let key = curve_key(kind);
  let chips = (0..meta.chips.len())
    .map(|chip_index| {
      let chip = chip_key(kind, chip_index);
      view! { <span>{move || t(chip)}</span> }
    })
    .collect_view();

  view! {
    <li class="md-flt-type" data-tone=tone>
      <div class="md-flt-type-top">
        <span class="md-flt-type-no md-mono" aria-hidden="true">{no}</span>
        <b class="md-flt-type-name">{move || kt_tracked(name)}</b>
        <span class="md-flt-type-abbr md-mono">{move || kt_tracked(abbr)}</span>
      </div>
      <div class="md-flt-type-fig">
        <FltCurve kind=kind />
        <span class="md-flt-type-key">{move || t(key)}</span>
      </div>
      <p class="md-flt-type-desc">{move || kt_tracked(desc)}</p>
      <div class="md-flt-type-foot">
        <span class="md-flt-type-foot-label">{move || t("knowledge.flt-chip-label")}</span>
        <div class="md-flt-type-chips">{chips}</div>
      </div>
    </li>
  }
}
