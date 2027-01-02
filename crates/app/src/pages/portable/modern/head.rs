//! 页头：眉标 + 30px 标题 + 等宽后缀 `PORTABLE OPERATION` + 4 组派生计数
//! （`3 个项目 · 4 条要点 · 2 种编号 · 13 段文字`）+ 副标题 + 导语 + 三步读法 +
//! 范围说明；右栏是 380px 野外设台图。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `128-portable.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `API · SOTA / POTA` / `SIG · READ`）与 `READ PATH` 英文小标按「设计期说明文字不进产品页」
//! 的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::field_map::PortableMap;
use super::labels::{mode_count_text, program_count_text, segment_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PortableHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(program_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(mode_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <PortableMap /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-por-count md-mono",
        side: "md-por-head-side",
      }
      kicker=TextValue::i18n("knowledge.por-kicker")
      title=Signal::derive(move || t("shell.portable-operation"))
      subtitle=Signal::derive(move || t("radio.sota-summits-pota-parks"))
      suffix=InstrumentSuffix {
        class: "md-por-title-en md-mono",
        text: Signal::derive(move || t("knowledge.por-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-por-head-main">
        <p class="md-por-intro">{move || t("knowledge.por-intro")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-por-scope">
          <span class="md-mono md-por-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-por-scope-text">{move || t("knowledge.por-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
