//! 02 同源公式台：`143 ÷ 2 = 71.5` 大字 + 两条 2:1 轨 + 读法说明。
//!
//! 算式与两条轨的宽度取自 `DIY_DIPOLE_FACTOR` / `DIY_GP_FACTOR` / `DIY_RELATIONS`；
//! 大字只做排印（与卡头重复，`aria-hidden`），读屏读卡头的算式与下方说明。

use ham_web_core::antenna_diy::{
  DIY_DIPOLE_FACTOR, DIY_GP_FACTOR, DIY_RELATIONS, DIY_SAME_ORIGIN_RATIO, DiyTrack,
  diy_same_origin_formula,
};
use leptos::prelude::*;

use crate::i18n::t;

/// 两条比例轨的名称键（与 `DIY_RELATIONS` 前两行顺序一致）。
const ROW_KEYS: [&str; 2] = ["knowledge.ad-eq-dipole", "knowledge.ad-eq-gp"];

#[component]
pub(super) fn AdEqCard() -> impl IntoView {
  let rows = DIY_RELATIONS
    .iter()
    .take(ROW_KEYS.len())
    .zip(ROW_KEYS)
    .map(|(relation, label_key)| {
      let width = match relation.track {
        DiyTrack::Bar { width } => width,
        DiyTrack::Mark { .. } | DiyTrack::Dots(_) => 0,
      };
      view! {
        <div class="md-ad-eq-row" data-tone=relation.tone>
          <span>{move || t(label_key)}</span>
          <i class="md-ad-eq-track" aria-hidden="true">
            <b style=format!("width:{width}%")></b>
          </i>
          <b class="md-ad-eq-val md-mono">{relation.value}</b>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-ad-eq">
      <div class="md-ad-eq-head">
        <span>{move || t("knowledge.ad-eq-title")}</span>
        <span class="md-mono">{diy_same_origin_formula()}</span>
      </div>
      <div class="md-ad-eq-main md-mono" aria-hidden="true">
        {DIY_DIPOLE_FACTOR}
        " "
        <span>"÷"</span>
        " "
        {DIY_SAME_ORIGIN_RATIO}
        " "
        <span>"="</span>
        " "
        {DIY_GP_FACTOR}
      </div>
      <div class="md-ad-eq-rows">{rows}</div>
      <p>{move || t("knowledge.ad-eq-note")}</p>
    </div>
  }
}
