//! 页头：眉标 + 30px 标题 + 等宽后缀 `建设 / BUILD` + 3 组派生计数
//! （`5 个建设要素 · 4 条维护要点 · 3 条相关主题`）+ 副标题 + 范围说明 +
//! 三步读法；右栏是 300px 台站铭牌。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `132-repeater-build.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的签名徽标
//! （`STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读`）与英文区段小标按
//! 「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::labels::{build_count_text, maint_count_text, related_count_text};
use super::plate::StationPlate;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

/// 三步读法：看剖面 → 读五条 → 记维护（只是阅读顺序，不是交互步骤）。
const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.rpb-readpath-section", "accent"),
  ("02", "knowledge.rpb-readpath-rows", "accent"),
  ("03", "knowledge.rpb-readpath-maint", "accent"),
];

#[component]
pub(super) fn RpbHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(build_count_text),
    Signal::derive(maint_count_text),
    Signal::derive(related_count_text),
  ];
  let side = ViewFn::from(|| view! { <StationPlate /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rpb-count md-mono",
        side: "md-rpb-head-side",
      }
      kicker=TextValue::i18n("knowledge.rpb-kicker")
      title=Signal::derive(move || t("shell.repeater-building-title"))
      subtitle=Signal::derive(move || t("radio.site-selection-duplexers-coverage"))
      suffix=InstrumentSuffix {
        class: "md-rpb-title-en md-mono",
        text: Signal::derive(move || t("knowledge.rpb-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-rpb-head-main">
        <p class="md-rpb-scope">{move || t("knowledge.rpb-scope")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
