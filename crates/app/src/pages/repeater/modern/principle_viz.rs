//! 原理卡的语义形状：双向转发 / 两段频差 / 亚音闸门 / 回传。
//!
//! 全部 `aria-hidden`，只表达关系、不标具体台站参数；频差数值取自概念原文
//! （0.6 MHz / 5 MHz）。形状由 CSS 绘制。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn RptPrincipleViz(kind: &'static str) -> impl IntoView {
  if kind == "offset" {
    return view! {
      <span class="md-rpt-viz" data-viz="offset" aria-hidden="true">
        <span class="md-rpt-meter" data-band="vhf">
          <em>{move || t("knowledge.ft8-vhf-mark")}</em>
          <i></i>
          <b class="md-mono">{move || t("knowledge.rpt-viz-vhf-mhz")}</b>
        </span>
        <span class="md-rpt-meter" data-band="uhf">
          <em>{move || t("knowledge.rpt-viz-uhf")}</em>
          <i></i>
          <b class="md-mono">{move || t("knowledge.rpt-viz-uhf-mhz")}</b>
        </span>
        <span class="md-rpt-viz-cap">{move || t("knowledge.rpt-viz-offset-cap")}</span>
      </span>
    }
    .into_any();
  }
  if kind == "tone" {
    return view! {
      <span class="md-rpt-viz" data-viz="tone" aria-hidden="true">
        <span class="md-rpt-gates">
          <span data-on="1">
            {move || t("morse.match-label")}
            <em>{move || t("knowledge.rpt-viz-open")}</em>
          </span>
          <span data-on="0">
            {move || t("knowledge.rpt-viz-mismatch")}
            <em>{move || t("knowledge.rpt-viz-closed")}</em>
          </span>
        </span>
        <span class="md-rpt-viz-cap">{move || t("knowledge.rpt-viz-tone-cap")}</span>
      </span>
    }
    .into_any();
  }
  if kind == "echo" {
    return view! {
      <span class="md-rpt-viz" data-viz="echo" aria-hidden="true">
        <span class="md-rpt-echo">
          <em>{move || t("knowledge.rpt-viz-send")}</em>
          <i></i>
          <b>{move || t("knowledge.dvn-hop-repeater")}</b>
          <i data-back="1"></i>
          <em>{move || t("knowledge.rpt-viz-return")}</em>
        </span>
        <span class="md-rpt-viz-cap">{move || t("knowledge.rpt-viz-echo-cap")}</span>
      </span>
    }
    .into_any();
  }
  view! {
    <span class="md-rpt-viz" data-viz="duplex" aria-hidden="true">
      <span class="md-rpt-duplex">
        <i data-dir="rx">{move || t("knowledge.rpt-viz-rx")}</i>
        <b>{move || t("knowledge.dvn-hop-repeater")}</b>
        <i data-dir="tx">{move || t("knowledge.rpt-viz-tx")}</i>
      </span>
      <span class="md-rpt-viz-cap">{move || t("knowledge.rpt-viz-duplex-cap")}</span>
    </span>
  }
  .into_any()
}
