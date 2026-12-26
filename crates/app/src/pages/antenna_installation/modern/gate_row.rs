//! 02 架设四关的一关：H/G/F/S 方框 + C1–C4 + 关名 + 摘录 → 原文整句 → 位置小图。
//!
//! 要点原文逐字取自 `INSTALL_TIPS`（经 `kt_tracked` 挂词典）；关名、缩写、摘录与
//! 小图只服务扫读，不替代原文，也不给距离、电阻或数量。

use ham_web_core::antenna_installation::{INSTALL_GATES, INSTALL_TIPS};
use leptos::prelude::*;

use super::gate_figure::AiGateFigure;
use super::labels::{gate_name_text, gate_short_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn AiGateRow(index: usize) -> impl IntoView {
  let gate = &INSTALL_GATES[index];
  let tip = INSTALL_TIPS[index];

  view! {
    <div
      class="md-ai-gate"
      id=format!("md-ai-gate-{}", gate.key)
      data-tone=gate.tone
      data-gate=gate.no
      role="listitem"
    >
      <div class="md-ai-gate-id">
        <div class="md-ai-gate-idline">
          <span class="md-ai-gate-key md-mono">{gate.mark}</span>
          <span class="md-ai-gate-no md-mono">{gate.no}</span>
          <h3 class="md-ai-gate-name">{move || gate_name_text(gate.key)}</h3>
        </div>
        <i class="md-ai-gate-short">{move || gate_short_text(gate.key)}</i>
      </div>
      <p class="md-ai-gate-tip">{move || kt_tracked(tip)}</p>
      <div class="md-ai-gate-fig">
        <AiGateFigure kind=gate.key />
      </div>
    </div>
  }
}
