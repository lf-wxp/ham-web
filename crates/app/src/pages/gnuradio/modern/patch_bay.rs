//! 页头右侧接线板：三档计数（RIG / BLOCK / RUN）+ 四个无名方块组成的接收链示意。
//!
//! 计数全部由 core 数组长度派生；方块不写模块名，只表达「一条接收链」的形态。
//! 整块 `aria-hidden`（计数已在页头文本里），不标任何频率、dBm 或采样率。

use ham_web_core::gnuradio::GNU_FLOW_NODES;
use leptos::prelude::*;

use super::{CountKind, SUMMARY};
use crate::i18n::{t, tp_around};

#[component]
pub(super) fn PatchBay() -> impl IntoView {
  let stages = SUMMARY
    .into_iter()
    .enumerate()
    .map(|(index, (kind, count))| {
      let (key, tone) = match kind {
        CountKind::Rig => ("01 RIG", "blue"),
        CountKind::Concept => ("02 BLOCK", "violet"),
        CountKind::Step => ("03 RUN", "green"),
      };
      // 三语的单位都在数字后；数字单独排版，词形仍按页头的实际计数选取。
      let unit = move || match kind {
        CountKind::Rig => tp_around("knowledge.gnu-rig-count", count).1,
        CountKind::Concept => tp_around("knowledge.mdm-concept-count", count).1,
        CountKind::Step => tp_around("knowledge.dcm-step-count", count).1,
      };
      let wire = (index > 0).then(|| view! { <span class="md-gnu-patch-wire"></span> });
      view! {
        {wire}
        <div class="md-gnu-patch-stage" data-tone=tone>
          <span class="md-gnu-patch-key md-mono">{key}</span>
          <b class="md-gnu-patch-num md-mono">{count.to_string()}</b>
          <i class="md-gnu-patch-unit">{unit}</i>
        </div>
      }
    })
    .collect_view();

  let blocks = GNU_FLOW_NODES
    .iter()
    .enumerate()
    .map(|(index, node)| {
      let line = (index > 0).then(|| view! { <span class="md-gnu-patch-line"></span> });
      view! {
        {line}
        <span class="md-gnu-patch-block" data-kind=node.kind.as_str()><i></i></span>
      }
    })
    .collect_view();

  view! {
    <div class="md-gnu-patch" aria-hidden="true">
      <div class="md-gnu-patch-head">
        <span>{move || t("knowledge.gnu-patch-title")}</span>
        <span class="md-mono">"PATCH BAY"</span>
      </div>
      <div class="md-gnu-patch-stages">{stages}</div>
      <div class="md-gnu-patch-flow">{blocks}</div>
      <span class="md-gnu-patch-note md-mono">{move || t("knowledge.gnu-patch-note")}</span>
    </div>
  }
}
