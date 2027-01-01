//! 页头：眉标 + 30px 标题 + 等宽后缀 `DXPEDITION` + 三组派生计数 + 副标题 + 导语 +
//! 三步读法 + 范围说明；右栏是 380px 远征条（`<1024` 落到下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · LOG` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_main::DxpHeadMain;
use super::labels::{concept_count_text, segment_count_text, tip_count_text};
use super::mission_strip::DxpMissionStrip;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn DxpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <DxpMissionStrip /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dxp-count md-mono",
        side: "md-dxp-head-side",
      }
      kicker=TextValue::i18n("knowledge.dxp-kicker")
      title=Signal::derive(move || t("radio.dxpeditions"))
      subtitle=Signal::derive(move || t("radio.dxpeditions-and-chasing-rare"))
      suffix=InstrumentSuffix {
        class: "md-dxp-title-en",
        text: Signal::derive(move || t("knowledge.dxp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <DxpHeadMain />
    </ModernInstrumentHead>
  }
}
