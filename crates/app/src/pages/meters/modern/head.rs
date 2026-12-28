//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 三步读法索引 +
//! 范围说明；右栏是 380px 仪表台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `99-meters.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · INDEX` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{family_count_text, quantity_count_text, segment_count_text, unit_count_text};
use super::rack::MtrRack;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MtrHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(unit_count_text),
    Signal::derive(quantity_count_text),
    Signal::derive(family_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <MtrRack /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mtr-count md-mono",
        side: "md-mtr-head-side",
      }
      kicker=TextValue::i18n("knowledge.mtr-kicker")
      title=Signal::derive(move || t("shell.test-instruments"))
      subtitle=Signal::derive(move || t("tools.multimeters-swr-meters-power"))
      suffix=InstrumentSuffix {
        class: "md-mtr-title-en",
        text: Signal::derive(move || t("knowledge.mtr-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-mtr-head-main">
        <p class="md-mtr-intro">{move || t("knowledge.mtr-intro")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-mtr-scope">
          <span class="md-mono md-mtr-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-mtr-scope-text">{move || t("knowledge.mtr-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
