//! 04 排查顺序块：`DIAGNOSE ORDER` + 排查顺序 + 四站（外观 → 万用表 → 驻波表 / 分析仪 →
//! 逐段定位）+ 第 5 条原文整句。
//!
//! 四站由第 5 条原文的先后顺序拆出，只表达顺序，不是新增的诊断流程。

use ham_web_core::connectors::{FAULT_ORDER, FAULTS};
use leptos::prelude::*;

use super::labels::{order_name_key, order_sub_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnOrderBlock() -> impl IntoView {
  let Some(&order_text) = FAULTS.last() else {
    return ().into_any();
  };
  let nodes = FAULT_ORDER
    .iter()
    .enumerate()
    .map(|(index, station)| {
      let no = station.no;
      let key = station.key;
      let link = (index > 0).then(|| {
        view! {
          <span class="md-cn-order-link" aria-hidden="true"></span>
        }
      });
      view! {
        {link}
        <div class="md-cn-order-node" role="listitem">
          <span class="md-mono">{no}</span>
          <b>{move || t(order_name_key(key))}</b>
          <i>{move || t(order_sub_key(key))}</i>
        </div>
      }
    })
    .collect_view();

  view! {
    <div class="md-cn-order">
      <div class="md-cn-order-head">
        <span class="md-mono">{move || t("knowledge.cn-order-flag")}</span>
        <b>{move || t("knowledge.cn-order-title")}</b>
      </div>
      <div
        class="md-cn-order-track"
        role="list"
        aria-label=move || t("knowledge.cn-order-aria")
      >
        {nodes}
      </div>
      <p>{move || kt_tracked(order_text)}</p>
    </div>
  }
  .into_any()
}
