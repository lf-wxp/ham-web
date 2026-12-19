//! 边带惯例面板：10MHz 分界两侧各一条泳道（LSB / USB）、特殊波段整行、
//! 适用范围注块。
//!
//! 4 条条文逐字照录 `ham_web_core::analog_modes::SIDEBAND_RULES`（经知识库词典）；
//! 泳道头的波段 chips 从条文括注提取（`aria-hidden`），分界是呈现派生。

use ham_web_core::analog_modes::SIDEBAND_RULES;
use leptos::prelude::*;

use super::lane::{LaneKind, SidebandLane};
use super::{RULE_SCOPE, side_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SidebandPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(side_meta_text));

  view! {
    <ModernPanel
      class="md-am-side"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.am-side-panel")
      meta=meta
    >
      <div class="md-am-side-grid">
        <SidebandLane kind=LaneKind::Lsb />
        <div class="md-am-hinge" aria-hidden="true">
          <span class="md-am-hinge-label md-mono">
            {move || t("knowledge.am-hinge-label")}
          </span>
          <span class="md-am-hinge-line"></span>
          <span class="md-am-hinge-cap">{move || t("knowledge.am-hinge-cap")}</span>
        </div>
        <SidebandLane kind=LaneKind::Usb />
        <SidebandLane kind=LaneKind::Special />
      </div>
      <div class="md-am-side-note">
        <span class="md-am-note-badge md-mono">
          {move || t("knowledge.am-note-badge")}
        </span>
        <div class="md-am-note-main">
          <span class="md-am-note-label">
            {move || t("knowledge.am-note-label")}
          </span>
          <p class="md-am-note-text">{move || kt_tracked(SIDEBAND_RULES[RULE_SCOPE])}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
