//! 01 方向图台的左轨道：方位 7 型 + 仰角 4 型两组。
//!
//! 每项是一枚 `RadioGroupItem`（`aria-checked` 由 `RadioGroup` 驱动，方向键在组内移动）
//! 加一条 `<label>` 整行可点；mini 字形只表达形状，选中态由 `aria-checked` 相邻选择器切换。

use ham_web_core::antenna_modeling::MODELING_PATTERN_META;
use leptos::prelude::*;

use super::labels::{rail_az_meta_text, rail_el_meta_text};
use super::pattern_mini::AmtPatternMini;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::RadioGroupItem;

#[component]
pub(super) fn AmtPatternRail() -> impl IntoView {
  let tabs = |elevation: bool| {
    MODELING_PATTERN_META
      .iter()
      .filter(move |meta| meta.kind.is_elevation() == elevation)
      .map(|meta| {
        let kind = meta.kind;
        let id = format!("md-amt-p-{}", meta.key);
        let tone = if elevation { "blue" } else { "accent" };
        view! {
          <div class="md-amt-tab-wrap">
            <RadioGroupItem id=id.clone() value=meta.key.to_owned() class="md-amt-tab-radio" />
            <label class="md-amt-tab" for=id data-tone=tone>
              <AmtPatternMini kind=kind />
              <span class="md-amt-tab-name">{move || kt_tracked(kind.label())}</span>
            </label>
          </div>
        }
      })
      .collect_view()
  };

  view! {
    <div class="md-amt-rail-group" data-group="az">
      <div class="md-amt-rail-head">
        <span>{move || t("knowledge.amt-rail-az")}</span>
        <span class="md-mono">{move || rail_az_meta_text()}</span>
      </div>
      {tabs(false)}
    </div>
    <div class="md-amt-rail-group" data-group="el">
      <div class="md-amt-rail-head">
        <span>{move || t("knowledge.amt-rail-el")}</span>
        <span class="md-mono">{move || rail_el_meta_text()}</span>
      </div>
      {tabs(true)}
    </div>
  }
}
