//! 关系链：`登岛设台 → 激活岛组 → 通联收集 → 获得奖状与奖牌`，右侧标「非官方流程」。
//!
//! 四步顺序照 `IOTA_FLOW`（只把原文动作按顺序摆开），步骤名走三语词条；
//! 不是官方流程，也不补积分规则。

use ham_web_core::iota::IOTA_FLOW;
use leptos::prelude::*;

use super::labels::{flow_aria_text, flow_step_text};
use crate::i18n::t;

#[component]
pub(super) fn IotaFlowChain() -> impl IntoView {
  view! {
    <div class="md-iota-chain" role="group" aria-label=flow_aria_text>
      <span class="md-iota-chain-label md-mono">
        {move || t("knowledge.iota-flow-label")}
      </span>
      {IOTA_FLOW
        .iter()
        .enumerate()
        .map(|(index, &step)| {
          let arrow = (index > 0).then(|| view! { <i aria-hidden="true">"→"</i> });
          view! {
            <>
              {arrow}
              <span class="md-iota-chain-step">{move || flow_step_text(step)}</span>
            </>
          }
        })
        .collect_view()}
      <span class="md-iota-chain-flag md-mono">{move || t("knowledge.iota-flow-flag")}</span>
    </div>
  }
}
