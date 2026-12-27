//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 +
//! 四步读法索引 + 范围说明；右栏是 360px 扫频示意。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `89-antenna-tuning.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的
//! `STATIC · 编译期` / `SIG · TOOLS` / `NO INPUT · 只读` 签名徽标按
//! 「设计期说明文字不进产品页」的口径不进产品。
//! 顺序与设计板一致：导语 → 读法索引 → 范围说明（`<1024` 扫频图落到三者之后）。
//! 读法标签直接用步骤词名：界面词典里「验证」已被占用，且既有译文与本页步骤名不一致。

use leptos::prelude::*;

use super::labels::{
  intro_text, quiz_count_text, record_count_text, step_count_text, step_name_text, tip_count_text,
};
use super::sweep::AtSweep;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathTextItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathTextItem; 4] = [
  ("01", || step_name_text(0), "blue"),
  ("02", || step_name_text(1), "accent"),
  ("03", || step_name_text(2), "gold"),
  ("04", || step_name_text(3), "green"),
];

#[component]
pub(super) fn AtHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(step_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(record_count_text),
    Signal::derive(quiz_count_text),
  ];
  let side = ViewFn::from(|| view! { <AtSweep /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-at-count md-mono",
        side: "md-at-head-side",
      }
      kicker=TextValue::i18n("knowledge.at-kicker")
      title=Signal::derive(move || t("shell.antenna-tuning"))
      subtitle=Signal::derive(move || t("knowledge.antenna-analysers-trimming-workflow"))
      suffix=InstrumentSuffix {
        class: "md-at-title-en",
        text: Signal::derive(move || t("knowledge.at-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-at-head-main">
        <p class="md-at-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::FourStepsText(&READPATH) />
        <p class="md-at-scope">
          <span class="md-mono md-at-scope-label">"SCOPE"</span>
          <span class="md-at-scope-text">{move || t("knowledge.at-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
