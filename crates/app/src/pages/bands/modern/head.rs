//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 范围说明 + 340px 十进制谱。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 四组派生计数」，
//! 十进制谱进右栏，范围说明作子节点；视觉取值由 `73-bands.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use ham_web_core::bands::{BANDS, FOOTNOTES, allocation_count, satellite_count};
use leptos::prelude::*;

use super::decimal_ruler::DecimalRuler;
use super::{alloc_total_text, band_count_text, note_total_text, sat_total_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn BdHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| band_count_text(BANDS.len())),
    Signal::derive(|| alloc_total_text(allocation_count())),
    Signal::derive(|| sat_total_text(satellite_count())),
    Signal::derive(|| note_total_text(FOOTNOTES.len())),
  ];
  let side = ViewFn::from(|| view! { <DecimalRuler /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-bd-count md-mono",
        side: "md-bd-head-side",
      }
      kicker=TextValue::i18n("knowledge.bd-kicker")
      title=Signal::derive(move || t("shell.band-chart-title"))
      subtitle=Signal::derive(move || t("radio.upper-limits-included-lower"))
      suffix=InstrumentSuffix {
        class: "md-bd-title-en",
        text: Signal::derive(move || t("knowledge.bd-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-bd-scope">{move || t("knowledge.bd-scope")}</p>
    </ModernInstrumentHead>
  }
}
