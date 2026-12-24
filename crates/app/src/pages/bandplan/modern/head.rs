//! 页头：眉标 + 30px 标题 + 等宽后缀 + 四组派生计数 + 副标题 + 范围说明 + 360px 波段架。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，波段架进右栏，
//! 范围说明作子节点；视觉取值由 `74-bandplan.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::bandplan::{AVOID_RANGES, BAND_PLANS, MODE_WINDOWS, segment_count};
use leptos::prelude::*;

use super::band_rack::BandRack;
use super::{avoid_count_text, band_count_text, scope_text, seg_count_text, window_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn BpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| band_count_text(BAND_PLANS.len())),
    Signal::derive(|| seg_count_text(segment_count())),
    Signal::derive(|| window_count_text(MODE_WINDOWS.len())),
    Signal::derive(|| avoid_count_text(AVOID_RANGES.len())),
  ];
  let side = ViewFn::from(|| view! { <BandRack /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-bp-count md-mono",
        side: "md-bp-head-side",
      }
      kicker=TextValue::i18n("knowledge.bp-kicker")
      title=Signal::derive(move || t("shell.band-plan"))
      subtitle=Signal::derive(move || t("knowledge.iaru-region-3-band"))
      suffix=InstrumentSuffix {
        class: "md-bp-title-en",
        text: Signal::derive(move || t("knowledge.bp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-bp-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
