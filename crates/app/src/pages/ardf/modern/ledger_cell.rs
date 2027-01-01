//! 方位账本的一格：短标签（窄屏可见、`aria-hidden`）+ `ui::NumberField`。
//!
//! 控件本体走共享 `ui::NumberField`（`kind=Decimal`，保留半截输入原文；桌面 32px 紧凑档，
//! 窄屏抬到 40px 触控高度）；完整无障碍名由 `aria_label` 给出（`第 N 次测向的纬度` …），
//! 外层 `<label for>` 与控件 `id` 配对，点击短标签聚焦对应输入框。

use leptos::prelude::*;

use super::labels::DfField;
use crate::ui::{NumberField, NumberKind, TextValue};

#[component]
pub(super) fn DfCell(
  index: usize,
  field: DfField,
  value: Signal<String>,
  on_change: Callback<String>,
  invalid: Signal<bool>,
) -> impl IntoView {
  let number = index + 1;
  let id = format!("ardf-{number}-{}", field.slug());
  let box_class = format!("md-ardf-cellbox md-ardf-cellbox--{}", field.slug());
  let label_signal = Signal::derive(move || field.row_label(number));
  view! {
    <label class=box_class for=id.clone()>
      <span class="md-ardf-celllabel" aria-hidden="true">
        {move || field.short_text()}
      </span>
      <NumberField
        id=id.clone()
        value=value
        on_change=on_change
        kind=NumberKind::Decimal
        controls=false
        class="md-input-sm md-ardf-cell"
        aria_label=TextValue::from(label_signal)
        invalid=invalid
      />
    </label>
  }
}
