//! 一条追台规程：编号 / 代号 / 阶段 / 短名 + 点题句 + 原句 + 摘词标签。
//!
//! 编号与代号取自 `DXPED_TIP_META`；阶段、短名与摘词标签只从原句截词（含汉字的摘词走
//! 三语词条）；正文经 `kt_tracked` 挂知识库词典，顺序与 `DXPED_TIPS` 一致。

use ham_web_core::dxpedition::{DXPED_TIP_META, DXPED_TIPS};
use leptos::prelude::*;

use super::labels::{chip_text, phase_text, short_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn DxpStepRow(index: usize) -> impl IntoView {
  let meta = DXPED_TIP_META
    .get(index)
    .copied()
    .unwrap_or(DXPED_TIP_META[0]);
  let text = DXPED_TIPS.get(index).copied().unwrap_or("");

  view! {
    <li class="md-dxp-step" data-tone=meta.tone>
      <span class="md-dxp-step-no md-mono" aria-hidden="true">
        {meta.no}
      </span>
      <div class="md-dxp-step-main">
        <div class="md-dxp-step-head">
          <span class="md-dxp-step-code md-mono">{meta.code}</span>
          <span class="md-dxp-step-phase">{move || phase_text(meta.phase)}</span>
          <h3 class="md-dxp-step-short">
            {move || short_text(meta.short)}
          </h3>
        </div>
        <p class="md-dxp-step-text">{move || kt_tracked(text)}</p>
        <div class="md-dxp-step-chips">
          {meta
            .chips
            .iter()
            .map(|chip| {
              let chip = *chip;
              view! { <span>{move || chip_text(chip)}</span> }
            })
            .collect_view()}
        </div>
      </div>
    </li>
  }
}
