//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 四档读法索引；
//! 右栏是 340px 符号墙与读图注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `96-electronics.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标按「设计期说明文字不进产品页」
//! 的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::head_side::ElHeadSide;
use super::labels::{circuit_count_text, formula_count_text, part_count_text, segment_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ElHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(part_count_text),
    Signal::derive(circuit_count_text),
    Signal::derive(formula_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <ElHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-el-count md-mono",
        side: "md-el-head-side",
      }
      kicker=TextValue::i18n("knowledge.el-kicker")
      title=Signal::derive(move || t("shell.electronics-basics"))
      subtitle=Signal::derive(move || t("knowledge.common-components-basic-circuits"))
      suffix=InstrumentSuffix {
        class: "md-el-title-en",
        text: Signal::derive(move || t("knowledge.el-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-el-head-main">
        <p class="md-el-intro">{move || t("knowledge.el-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
