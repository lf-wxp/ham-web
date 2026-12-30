//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 +
//! 三步读法索引 + 范围说明；右栏是 360px 点对点链路台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `108-microwave.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{
  band_count_text, concept_count_text, intro_text, segment_count_text, tip_count_text,
};
use super::link_bench::MwLinkBench;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MwHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(band_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <MwLinkBench /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mw-count md-mono",
        side: "md-mw-head-side",
      }
      kicker=TextValue::i18n("knowledge.mw-kicker")
      title=Signal::derive(move || t("shell.microwave"))
      subtitle=Signal::derive(move || t("knowledge.10-ghz-parabolic-dishes"))
      suffix=InstrumentSuffix {
        class: "md-mw-title-en",
        text: Signal::derive(move || t("knowledge.mw-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-mw-head-main">
        <p class="md-mw-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-mw-scope">
          <span class="md-mono md-mw-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-mw-scope-text">{move || t("knowledge.mw-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
