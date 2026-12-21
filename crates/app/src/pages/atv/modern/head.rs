//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 三形态索引；右侧静态标签与测试卡监视器。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，监视器进右栏，
//! 范围说明与三形态索引作子节点；视觉取值由 `46-atv.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::index::AtvIndex;
use super::monitor::AtvMonitor;
use super::scope_text;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AtvHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <AtvMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-atv-count md-mono",
        side: "md-atv-head-side",
      }
      kicker=TextValue::i18n("knowledge.atv-kicker")
      title=Signal::derive(move || t("shell.amateur-tv"))
      subtitle=Signal::derive(move || t("knowledge.atv-amateur-television-datv"))
      suffix=InstrumentSuffix {
        class: "md-atv-title-en md-mono",
        text: Signal::derive(move || t("knowledge.atv-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-atv-scope">{move || scope_text()}</p>
      <AtvIndex />
    </ModernInstrumentHead>
  }
}
