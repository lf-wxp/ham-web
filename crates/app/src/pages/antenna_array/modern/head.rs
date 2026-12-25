//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 结构索引 +
//! 读法三行 + 范围说明；右栏是 420px 相控阵孔径面板。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `76-antenna-array.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TIPS, ARRAY_TYPES};
use leptos::prelude::*;

use super::aperture::AaAperture;
use super::{concept_count_text, scope_text, tip_count_text, type_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AaHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| concept_count_text(ARRAY_CONCEPTS.len())),
    Signal::derive(|| type_count_text(ARRAY_TYPES.len())),
    Signal::derive(|| tip_count_text(ARRAY_TIPS.len())),
  ];
  let side = ViewFn::from(|| view! { <AaAperture /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-aa-count md-mono",
        side: "md-aa-head-side",
      }
      kicker=TextValue::i18n("knowledge.aa-kicker")
      title=Signal::derive(move || t("shell.antenna-arrays-title"))
      subtitle=Signal::derive(move || t("knowledge.stacking-gain-beamforming-common"))
      suffix=InstrumentSuffix {
        class: "md-aa-title-en",
        text: Signal::derive(move || t("knowledge.aa-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-aa-head-main">
        <p class="md-aa-scope">{move || scope_text()}</p>
        <div class="md-aa-map">
          <span>
            <b class="md-mono">"01"</b>
            {move || t("knowledge.aa-map-primer")}
          </span>
          <span>
            <b class="md-mono">"02"</b>
            {move || t("knowledge.aa-map-atlas")}
          </span>
          <span>
            <b class="md-mono">"03"</b>
            {move || t("common.design-notes")}
          </span>
        </div>
        <div class="md-aa-hero-notes">
          <span class="md-label">{move || t("knowledge.aa-label-layout")}</span>
          <span>{move || t("knowledge.aa-hero-layout")}</span>
          <span class="md-label">{move || t("knowledge.aa-label-beam")}</span>
          <span>{move || t("knowledge.aa-hero-beam")}</span>
          <span class="md-label">{move || t("knowledge.lor-tip-tag-boundary")}</span>
          <span>{move || t("knowledge.aa-hero-edge")}</span>
        </div>
      </div>
    </ModernInstrumentHead>
  }
}
