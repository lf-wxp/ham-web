//! 赛历结构牌：四个计数（站竞赛 / 开赛日 / 有赛月份 / 要点）与分组无障碍名。
//!
//! 计数全部由 `ham_web_core::contest_almanac` 的源表长度与 `start` 并集派生；
//! 设计板结构牌底部的来源说明属于设计期说明，不进产品页。

use leptos::prelude::*;

use super::labels::{STRUCT_LABEL_KEYS, struct_aria_text, structure_numbers};
use crate::i18n::t;

#[component]
pub(super) fn CtStructure() -> impl IntoView {
  let numbers = structure_numbers();
  let cells = numbers
    .into_iter()
    .zip(STRUCT_LABEL_KEYS)
    .map(|(number, key)| {
      view! {
        <div class="md-ct-struct-cell">
          <b class="md-mono">{number}</b>
          <span>{move || t(key)}</span>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-ct-struct" role="group" aria-label=struct_aria_text>
      <div class="md-ct-struct-head">
        <span>{move || t("knowledge.ct-struct-title")}</span>
      </div>
      <div class="md-ct-struct-grid">{cells}</div>
    </div>
  }
}
