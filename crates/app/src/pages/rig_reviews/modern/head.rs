//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 立场句 + 三条口径 +
//! 三步读法索引 + 范围说明 + 机型库入口；右栏是 360px 实测覆盖盘。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `104-rig-reviews.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::coverage::RvwCoverage;
use super::labels::{
  measured_count_text, metric_count_text, review_count_text, scope_text, unmeasured_count_text,
};
use super::rule_chip::RvwRuleChip;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, MIcon, ModernIcon,
  ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RvwHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(review_count_text),
    Signal::derive(measured_count_text),
    Signal::derive(unmeasured_count_text),
    Signal::derive(metric_count_text),
  ];
  let side = ViewFn::from(|| view! { <RvwCoverage /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rvw-count md-mono",
        side: "md-rvw-head-side",
      }
      kicker=TextValue::i18n("knowledge.rvw-kicker")
      title=Signal::derive(move || t("knowledge.rig-reviews"))
      subtitle=Signal::derive(move || t("knowledge.rig-reviews-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-rvw-title-en",
        text: Signal::derive(move || t("knowledge.rvw-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-rvw-head-main">
        <p class="md-rvw-stance">{move || t("knowledge.rig-reviews-stance")}</p>
        <div
          class="md-rvw-rules"
          role="list"
          aria-label=move || t("knowledge.rvw-rules-aria")
        >
          <RvwRuleChip
            no="01"
            name_key="knowledge.rvw-rule-conditions"
            note_key="knowledge.rvw-rule-conditions-note"
            tone="gold"
          />
          <RvwRuleChip
            no="02"
            name_key="knowledge.rvw-rule-source"
            note_key="knowledge.rvw-rule-source-note"
            tone="blue"
          />
          <RvwRuleChip
            no="03"
            name_key="knowledge.rvw-rule-subject"
            note_key="knowledge.rvw-rule-subject-note"
            tone="accent"
          />
        </div>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-rvw-scope">
          <span class="md-mono md-rvw-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-rvw-scope-text">{move || scope_text()}</span>
        </p>
        <a class="md-rvw-gear" href="/gear">
          <span class="md-mono">{move || t("knowledge.rvw-gear-en")}</span>
          {move || t("knowledge.rig-reviews-back-to-gear")}
          <ModernIcon
            kind=MIcon::ArrowRight
            class=Signal::derive(move || String::from("md-rvw-gear-ico"))
          />
        </a>
      </div>
    </ModernInstrumentHead>
  }
}
