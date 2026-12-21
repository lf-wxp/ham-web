//! 页头：眉标 + 30px 标题 + 派生计数 + 副标题 + 范围说明 + 静态标签与「训练台 / 码表」跳转。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（本页不显示等宽后缀，只渲染计数区）：右栏放标签 /
//! 数据注 / 跳转（`SignalBars` 保留在标签行），范围说明作子节点；视觉取值由 `39-morse.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::super::signal_bars::SignalBars;
use super::{BENCH_ID, SHEET_ID, head_note_text, jump_to_section, scope_text, summary_text};
use crate::after_paint::is_plain_click;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, MIcon, ModernIcon, ModernInstrumentHead,
};
use crate::ui::{ButtonLink, Size, TextValue, Variant};

#[component]
pub(super) fn MorseHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <div class="md-morse-head-tags">
        <SignalBars />
      </div>
      <span class="md-morse-head-note">{move || head_note_text()}</span>
      <nav class="md-morse-jumps" aria-label=move || t("morse.jump-nav-label")>
        <ButtonLink
          href=format!("#{BENCH_ID}")
          variant=Variant::Outline
          size=Size::Xs
          class="md-morse-jump"
          on_click=Callback::new(move |ev: web_sys::MouseEvent| {
            if !is_plain_click(&ev) {
              return;
            }
            ev.prevent_default();
            jump_to_section(BENCH_ID);
          })
        >
          {move || t("morse.jump-bench")}
          <ModernIcon kind=MIcon::ChevronDown />
        </ButtonLink>
        <ButtonLink
          href=format!("#{SHEET_ID}")
          variant=Variant::Outline
          size=Size::Xs
          class="md-morse-jump"
          on_click=Callback::new(move |ev: web_sys::MouseEvent| {
            if !is_plain_click(&ev) {
              return;
            }
            ev.prevent_default();
            jump_to_section(SHEET_ID);
          })
        >
          {move || t("morse.jump-sheet")}
          <ModernIcon kind=MIcon::ChevronDown />
        </ButtonLink>
      </nav>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-morse-count md-mono",
        side: "md-morse-head-side",
      }
      kicker=TextValue::i18n("morse.kicker")
      title=Signal::derive(move || t("shell.morse-code"))
      subtitle=Signal::derive(move || t("morse.head-subtitle"))
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-morse-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
