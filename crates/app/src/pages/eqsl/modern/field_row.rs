//! 一行 Station Location 填单：字段 / 值 / 值从哪来。
//!
//! 值用等宽，来源列跟在第二列之后（`<480` 落到值下方左对齐）。值全部来自当前台站档案
//! 与 DXCC 表派生，不预置示例值。

use leptos::prelude::*;

#[component]
pub(super) fn EqslFieldRow(
  /// 字段名（已经过三语词条）。
  label: String,
  /// 算出来的值（等宽显示）。
  value: String,
  /// 值从哪来（已经过三语词条）。
  source: String,
) -> impl IntoView {
  view! {
    <div class="md-eqsl-field">
      <span class="md-eqsl-field-label">{label}</span>
      <b class="md-eqsl-field-value md-mono">{value}</b>
      <span class="md-eqsl-field-source">{source}</span>
    </div>
  }
}
