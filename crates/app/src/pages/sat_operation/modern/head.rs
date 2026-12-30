//! 页头：眉标 + 30px 标题 + 等宽后缀 `SAT OPERATION` + 5 组派生计数
//! （`6 步 · 5 条 · 4 条 · 4 条 · 30 段文字`）+ 副标题 + 导语 + 四拍读法索引 +
//! 带 `SCOPE` 标签的范围说明；右栏是 360px 过境窗。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `LINK · /satellites`）按「设计期说明文字不进产品页」的口径不进产品
//! （唯一外链在下方航前条，范围说明已点明 /satellites）。

use ham_web_core::sat_operation::{DOPPLER_TIPS, INVERT_RULES, SAT_ETIQUETTE};
use leptos::prelude::*;

use super::labels::{count_items_text, count_segments_text, count_steps_text};
use super::pass_card::SoPassCard;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

/// 四拍读法索引：进场 → 捕获 → 通联 → 让台（颜色只作扫读）。
const READ_PATH_ITEMS: [ReadPathItem; 4] = [
  ("01", "knowledge.so-phase-pre", "gold"),
  ("02", "knowledge.so-phase-aos", "blue"),
  ("03", "contest.analysis-qsos", "accent"),
  ("04", "knowledge.so-readpath-final", "green"),
];

#[component]
pub(super) fn SoHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(count_steps_text),
    Signal::derive(move || count_items_text(INVERT_RULES.len())),
    Signal::derive(move || count_items_text(DOPPLER_TIPS.len())),
    Signal::derive(move || count_items_text(SAT_ETIQUETTE.len())),
    Signal::derive(count_segments_text),
  ];
  let side = ViewFn::from(|| view! { <SoPassCard /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-so-count md-mono",
        side: "md-so-head-side",
      }
      kicker=TextValue::i18n("knowledge.so-kicker")
      title=Signal::derive(move || t("knowledge.satellite-operating"))
      subtitle=Signal::derive(move || t("knowledge.the-complete-qso-procedure"))
      suffix=InstrumentSuffix {
        class: "md-so-title-en md-mono",
        text: Signal::derive(move || t("knowledge.so-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-so-head-main">
        <p class="md-so-intro">{move || t("knowledge.so-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READ_PATH_ITEMS) />
        <p class="md-so-bound">
          <span class="md-mono md-so-bound-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-so-bound-text">{move || t("knowledge.so-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
