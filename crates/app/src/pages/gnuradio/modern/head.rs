//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 318px 接线板（三档计数 + 四个无名方块）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，接线板进右栏，
//! 范围说明作子节点；视觉取值由 `57-gnuradio.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::patch_bay::PatchBay;
use super::{SUMMARY, count_text, scope_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn GnuHead() -> impl IntoView {
  let groups: Vec<Signal<String>> = SUMMARY
    .into_iter()
    .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
    .collect();
  let side = ViewFn::from(|| view! { <PatchBay /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-gnu-count md-mono",
        side: "md-gnu-head-side",
      }
      kicker=TextValue::i18n("knowledge.gnu-kicker")
      title=Signal::derive(move || t("shell.sdr-gnu-radio"))
      subtitle=Signal::derive(move || t("knowledge.choosing-a-receiver-sdr"))
      suffix=InstrumentSuffix {
        class: "md-gnu-title-en",
        text: Signal::derive(move || t("knowledge.gnu-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-gnu-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
