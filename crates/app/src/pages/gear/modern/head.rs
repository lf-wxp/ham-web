//! 页头：眉标 + 30px 标题 + 等宽后缀 + 5 组派生计数 + 副标题 + 三类数据口径 +
//! 四步读法索引 + 范围说明；右栏是 380px 机型矩阵。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `106-gear.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC LIBRARY · 编译期` /
//! `SIG · READ` / `LOCAL ONLY · 只存本机`）按「设计期说明文字不进产品页」的口径不进产品
//! （「只存本机」已在导语与 04 实测台里用读者语言说明）。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{
  category_count_text, compare_count_text, intro_text, model_count_text, picks_count_text,
  rx_count_text, scope_text,
};
use super::matrix::GearMatrix;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn GearHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(model_count_text),
    Signal::derive(category_count_text),
    Signal::derive(picks_count_text),
    Signal::derive(rx_count_text),
    Signal::derive(compare_count_text),
  ];
  let side = ViewFn::from(|| view! { <GearMatrix /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-gear-count md-mono",
        side: "md-gear-head-side",
      }
      kicker=TextValue::i18n("knowledge.gear-kicker")
      title=Signal::derive(move || t("knowledge.gear-reviews-buying-guide"))
      subtitle=Signal::derive(move || t("knowledge.featured-radios-spec-comparison"))
      suffix=InstrumentSuffix {
        class: "md-gear-title-en",
        text: Signal::derive(move || t("knowledge.gear-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-gear-head-main">
        <p class="md-gear-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
        <p class="md-gear-scope">
          <span class="md-mono md-gear-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-gear-scope-text">{move || scope_text()}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
