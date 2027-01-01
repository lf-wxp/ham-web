//! 页头：眉标 + 30px 标题 + 等宽后缀 `DX TECHNIQUES` + 三组派生计数 + 副标题 + 范围说明 +
//! 三读数；右栏是 360px 分裂台（`<1024` 落到下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_main::DxHeadMain;
use super::labels::{concept_count_text, segment_count_text, tip_count_text};
use super::split_console::DxSplitConsole;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn DxHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <DxSplitConsole /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dx-count md-mono",
        side: "md-dx-head-side",
      }
      kicker=TextValue::i18n("knowledge.dx-kicker")
      title=Signal::derive(move || t("shell.dx-techniques"))
      subtitle=Signal::derive(move || t("radio.split-operation-dx-window"))
      suffix=InstrumentSuffix {
        class: "md-dx-title-en",
        text: Signal::derive(move || t("knowledge.dx-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <DxHeadMain />
    </ModernInstrumentHead>
  }
}
