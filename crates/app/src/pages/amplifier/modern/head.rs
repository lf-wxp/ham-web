//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 导语 +
//! 三步读法索引 + 范围说明；右栏是 380px 末级功放台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `107-amplifier.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · TOOLS` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::bench::AmpBench;
use super::labels::{concept_count_text, segment_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AmpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <AmpBench /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-amp-count md-mono",
        side: "md-amp-head-side",
      }
      kicker=TextValue::i18n("knowledge.amp-kicker")
      title=Signal::derive(move || t("shell.amplifiers"))
      subtitle=Signal::derive(move || t("knowledge.power-amplification-linearity-imd"))
      suffix=InstrumentSuffix {
        class: "md-amp-title-en",
        text: Signal::derive(move || t("knowledge.amp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-amp-head-main">
        <p class="md-amp-intro">{move || t("knowledge.amp-intro")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-amp-scope">
          <span class="md-mono md-amp-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-amp-scope-text">{move || t("knowledge.amp-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
