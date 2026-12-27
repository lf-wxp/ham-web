//! 页头右栏的符号墙：4 × 3 格放十枚通用符号（符号 + 元件名），最后一格是图例
//! （跨 2 列：「通用画法 / 不标型号与数值」）。
//!
//! 符号只按元件名画通用画法，不读测量值，也不代表某种具体封装；整块是语义图
//! （`role="img"` + 完整 `aria-label` 列出十种元件），内层网格 `aria-hidden`。

use ham_web_core::electronics::{COMPONENTS, ELECTRONIC_PART_META};
use leptos::prelude::*;

use super::labels::{part_group, wall_aria_text, wall_symbols_text};
use super::part_symbol::PartSymbol;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn ElSymbolWall() -> impl IntoView {
  let cells = COMPONENTS
    .iter()
    .enumerate()
    .map(|(index, &(name, _, _))| {
      let tone = part_group(index).map_or("blue", |group| group.tone);
      let symbol = ELECTRONIC_PART_META[index].symbol;
      view! {
        <span class="md-el-wall-cell" data-tone=tone>
          <PartSymbol symbol=symbol />
          <i>{move || kt_tracked(name)}</i>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-el-wall" role="img" aria-label=wall_aria_text>
      <div class="md-el-wall-head">
        <span>{move || t("knowledge.el-wall-title")}</span>
        <span class="md-mono">{move || wall_symbols_text()}</span>
      </div>
      <div class="md-el-wall-grid" aria-hidden="true">
        {cells}
        <span class="md-el-wall-note">{move || t("knowledge.el-wall-note")}</span>
      </div>
    </div>
  }
}
