//! 页头：眉标 + 30px 标题 + 等宽后缀 + 5 组派生计数 + 副标题 + 导语 + 四档读法索引 + 范围说明；
//! 右栏是 360px 史密斯盘。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `94-antenna-analyzer.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · TOOLS` /
//! `NO INPUT · 只读` 签名徽标按「设计期说明文字不进产品页」的口径不进产品。顺序与设计板一致：
//! 导语 → 读法索引 → 范围说明（`<1024` 史密斯盘落到三者之后）。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{
  concept_count_text, segment_count_text, tip_count_text, tool_count_text, use_count_text,
};
use super::plate::AnzPlate;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(tool_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(use_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <AnzPlate /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-anz-count md-mono",
        side: "md-anz-head-side",
      }
      kicker=TextValue::i18n("knowledge.anz-kicker")
      title=Signal::derive(move || t("shell.antenna-analyzers-title"))
      subtitle=Signal::derive(move || t("knowledge.nanovna-impedance-measurement-swr"))
      suffix=InstrumentSuffix {
        class: "md-anz-title-en",
        text: Signal::derive(move || t("knowledge.anz-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-anz-head-main">
        <p class="md-anz-intro">{move || t("knowledge.anz-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
        <p class="md-anz-scope">
          <span class="md-mono md-anz-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-anz-scope-text">{move || t("knowledge.anz-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
