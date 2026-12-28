//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 导语 + 四档读法索引；
//! 右栏是 340px 的 13.8V 母线屏与读图注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `100-power.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · TOOLS` / `13.8V 母线`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::head_side::PwHeadSide;
use super::labels::{battery_count_text, intro_text, segment_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PwHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(battery_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <PwHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pw-count md-mono",
        side: "md-pw-head-side",
      }
      kicker=TextValue::i18n("knowledge.pw-kicker")
      title=Signal::derive(move || t("shell.power-batteries"))
      subtitle=Signal::derive(move || t("tools.battery-types-dc-power"))
      suffix=InstrumentSuffix {
        class: "md-pw-title-en",
        text: Signal::derive(move || t("knowledge.pw-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-pw-head-main">
        <p class="md-pw-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
