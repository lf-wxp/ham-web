//! 台账里的一格：字段短名 + 单位 · 徽标（叠加 / 仅记录）+ 数字输入框 + 错误提示。
//!
//! 复用 `ui::Field`（标签 `for` 配对、错误文案 `role="alert"` 与 `aria-describedby` 下发）
//! 与 `ui::NumberField`（十进制文本框：半截输入 `-` / `1.` 原文透传，越界只提示不保存）。
//! 输入框的值由草稿信号驱动（见 `state.rs`），存储不回写输入框。

use ham_web_core::gear::Gear;
use ham_web_core::gear_user::UserField;
use leptos::prelude::*;

use super::super::shared::field_short;
use super::labels::{field_aria_text, field_badge_text};
use super::state::GearState;
use crate::i18n::tf;
use crate::ui::{Field, NumberField, NumberKind, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn GearLedgerField(gear: &'static Gear, field: UserField) -> impl IntoView {
  let state = GearState::use_state();
  let input_id = unique_id("measure");
  // 草稿（用户敲的原文）驱动回显，不由存储回写。
  let value = state.draft(gear.id, field);
  // 负数上界不能逐键钳上限（见 `NumberField::clamp_typed`）。
  let clamp_typed = field.max > 0.0;
  // 越界 / 半截输入：留在输入框里（草稿），同时明确说「没保存」。
  let error = Signal::derive(move || {
    let text = value.get();
    let text = text.trim();
    if text.is_empty() || text.parse::<f64>().is_ok_and(|v| field.accepts(v)) {
      return String::new();
    }
    tf(
      "knowledge.measure-out-of-range",
      &[&format!("{}", field.min), &format!("{}", field.max)],
    )
  });
  let label = Signal::derive(move || field_short(field));
  let extra = Signal::derive(move || format!("{} · {}", field.unit, field_badge_text(field)));
  let class = if field.has_baseline {
    "md-gear-field md-gear-field-baseline"
  } else {
    "md-gear-field"
  };

  view! {
    // 台账是一张 `role="table"` 的语义网格：每一格自己带 `role="cell"`，
    // 行里的单元格才不会直接混进 `ui::Field` 的普通 `div`。
    <div class=class role="cell">
      <Field label=label r#for=input_id.clone() head_extra=extra error=error>
        <NumberField
          id=input_id
          // 十进制文本框：`-126.5` 的每一步（`-`、`-126.`）都是用户敲的原样，
          // 才会被当成「还没敲完」而不是「清空」。
          kind=NumberKind::Decimal
          controls=false
          value=value
          on_change=Callback::new(move |v: String| {
            value.set(v.clone());
            state.commit_measure(gear.id, field, v);
          })
          step=field.step
          min=field.min
          max=field.max
          clamp_typed=clamp_typed
          placeholder=TextValue::from("—")
          invalid=Signal::derive(move || !error.get().is_empty())
          aria_label=Signal::derive(move || field_aria_text(gear, field))
          class="md-gear-input"
        />
      </Field>
    </div>
  }
}
