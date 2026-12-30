//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 +
//! 三步读法索引 + 范围说明；右栏是 380px 整车安装图。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `109-mobile.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::install_map::MobMap;
use super::labels::{
  concept_count_text, install_count_text, intro_text, segment_count_text, tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MobHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(install_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <MobMap /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mob-count md-mono",
        side: "md-mob-head-side",
      }
      kicker=TextValue::i18n("knowledge.mob-kicker")
      title=Signal::derive(move || t("shell.mobile-stations"))
      subtitle=Signal::derive(move || t("radio.mobile-installation-power-wiring"))
      suffix=InstrumentSuffix {
        class: "md-mob-title-en",
        text: Signal::derive(move || t("knowledge.mob-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-mob-head-main">
        <p class="md-mob-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-mob-scope">
          <span class="md-mono md-mob-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-mob-scope-text">{move || t("knowledge.mob-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
