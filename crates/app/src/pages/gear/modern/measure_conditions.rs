//! 测量条件：四项本地实测各自的「怎么量」（字段顺序与名称照 `UserField::ALL`）。
//!
//! 文案与像素风输入框下方的提示同一组词条（`knowledge.measure-*-how`），只在这里
//! 汇总成一块，省得读者猜测量条件。

use ham_web_core::gear_user::UserField;
use leptos::prelude::*;

use super::super::shared::{field_hint, field_label};
use crate::i18n::t;

#[component]
pub(super) fn GearMeasureConditions() -> impl IntoView {
  let items = UserField::ALL
    .iter()
    .map(|field| {
      let field = *field;
      view! {
        <li>
          <b>{move || field_label(field)}</b>
          <span>{move || field_hint(field)}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-gear-conditions">
      <span class="md-gear-conditions-label md-mono" aria-hidden="true">
        {move || t("knowledge.gear-conditions-label")}
      </span>
      <ul>{items}</ul>
    </div>
  }
}
