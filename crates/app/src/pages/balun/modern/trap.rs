//! 02 的 4:1 易混对照：两条 4:1 的馈电点阻抗不同，并排复述原文数字与 4:1 后的结果。

use ham_web_core::balun::{BALUN_RATIO_ROWS, BALUN_TRAP_ROWS};
use leptos::prelude::*;

use super::labels::{op_text, reading_text};
use crate::i18n::t;

#[component]
pub(super) fn BnTrap() -> impl IntoView {
  // 典型用途是完整译句，不能假定各语言都把天线名放在箭头左侧。
  let [windom, folded] = BALUN_TRAP_ROWS;
  let cells = [
    (windom, "knowledge.bn-trap-windom"),
    (folded, "knowledge.bn-trap-folded"),
  ]
  .into_iter()
  .map(|(index, name_key)| {
    let row = BALUN_RATIO_ROWS[index];
    view! {
      <div class="md-bn-trap-cell">
        <span>{move || t(name_key)}</span>
        <b class="md-mono">{move || reading_text(row.zin)}</b>
        <i class="md-mono">
          {move || format!("{} → {}", op_text(row.group), reading_text(row.zout))}
        </i>
      </div>
    }
  })
  .collect_view();

  view! {
    <div class="md-bn-trap" data-tone="gold">
      <div class="md-bn-trap-head">
        <span class="md-bn-trap-tag md-mono">{move || t("knowledge.bn-trap-tag")}</span>
        <b>{move || t("knowledge.bn-trap-title")}</b>
      </div>
      <div class="md-bn-trap-pair">{cells}</div>
      <p class="md-bn-trap-note">{move || t("knowledge.bn-trap-note")}</p>
    </div>
  }
}
