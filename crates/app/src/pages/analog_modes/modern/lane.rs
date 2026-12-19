//! 一条边带泳道：LSB（10MHz 以下）/ USB（10MHz 以上）/ 特殊波段（统一使用 USB）。
//!
//! 第 1、2 条泳道的波段 chips 从条文括注提取（`aria-hidden`），条文整句仍显示；
//! 特殊波段整行明确表达 60m / 30m 不受 10MHz 分界的一般规则约束。

use ham_web_core::analog_modes::{SIDEBAND_RULES, sideband_bands};
use leptos::prelude::*;

use super::{RULE_LSB, RULE_SPECIAL, RULE_USB};
use crate::data::kt_tracked;
use crate::i18n::t;

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum LaneKind {
  Lsb,
  Usb,
  Special,
}

#[component]
pub(super) fn SidebandLane(kind: LaneKind) -> impl IntoView {
  let (id, side, rule_index, freq_key) = match kind {
    LaneKind::Lsb => ("lsb", "LSB", RULE_LSB, "knowledge.am-lane-lsb-freq"),
    LaneKind::Usb => ("usb", "USB", RULE_USB, "knowledge.am-lane-usb-freq"),
    LaneKind::Special => ("special", "USB", RULE_SPECIAL, "knowledge.am-lane-special"),
  };
  let rule = SIDEBAND_RULES[rule_index];
  let bands = if kind == LaneKind::Special {
    Vec::new()
  } else {
    sideband_bands(rule)
  };

  view! {
    <article class="md-am-lane" data-lane=id>
      <header class="md-am-lane-head">
        <span class="md-am-lane-side md-mono">{side}</span>
        <span class="md-am-lane-freq">{move || t(freq_key)}</span>
        {(!bands.is_empty())
          .then(|| {
            view! {
              <span class="md-am-lane-bands md-mono" aria-hidden="true">
                {bands.iter().map(|band| view! { <i>{*band}</i> }).collect_view()}
              </span>
            }
          })}
        {(kind == LaneKind::Special)
          .then(|| {
            view! {
              <span class="md-am-lane-flag">
                {move || t("knowledge.am-lane-flag")}
              </span>
            }
          })}
      </header>
      <p class="md-am-lane-text">{move || kt_tracked(rule)}</p>
    </article>
  }
}
