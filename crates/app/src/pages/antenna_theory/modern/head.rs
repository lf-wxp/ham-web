//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 导语 + 四步读法索引；
//! 右栏是 340px 理论台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `90-antenna-theory.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的
//! `STATIC · 编译期` / `SIG · READ` / `KATEX · 按需` 签名徽标按
//! 「设计期说明文字不进产品页」的口径不进产品。
//! 顺序与设计板一致：导语 → 读法索引（`<1024` 理论台落到两者之后）。

use leptos::prelude::*;

use super::bench::AthBench;
use super::labels::{
  example_count_text, formula_count_text, intro_text, read_label_at, section_count_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathTextItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathTextItem; 4] = [
  ("01", || read_label_at(0), "accent"),
  ("02", || read_label_at(1), "blue"),
  ("03", || read_label_at(2), "green"),
  ("04", || read_label_at(3), "gold"),
];

#[component]
pub(super) fn AthHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(section_count_text),
    Signal::derive(formula_count_text),
    Signal::derive(example_count_text),
  ];
  let side = ViewFn::from(|| view! { <AthBench /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ath-count md-mono",
        side: "md-ath-head-side",
      }
      kicker=TextValue::i18n("knowledge.ath-kicker")
      title=Signal::derive(move || t("knowledge.antenna-theory"))
      subtitle=Signal::derive(move || t("knowledge.antenna-theory-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-ath-title-en",
        text: Signal::derive(move || t("knowledge.ath-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-ath-head-main">
        <p class="md-ath-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::FourStepsText(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
