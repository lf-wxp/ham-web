//! 页头：眉标 + 30px 标题 + 派生计数 + 副标题 + 范围说明 + 静态标签与「训练台 / 码表」跳转。
//!
//! 复用 `ModernPageHead`：计数进 `badge`，右栏标签 / 数据注 / 跳转进 `actions`，范围说明经
//! `children` 落进网格（由 `39-morse.css` 收紧到设计板）；`SignalBars` 保留在标签行。

use leptos::prelude::*;

use super::super::signal_bars::SignalBars;
use super::{BENCH_ID, SHEET_ID, head_note_text, jump_to_section, scope_text, summary_text};
use crate::after_paint::is_plain_click;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPageHead};
use crate::ui::{Badge, BadgeTone, ButtonLink, Size, TextValue, Variant};

#[component]
pub(super) fn MorseHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-morse-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-morse-head-side">
        <div class="md-morse-head-tags">
          <Badge>{move || t("morse.tag-static-itu")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("morse.tag-sig-practice")}</Badge>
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
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("morse.kicker")
      title=Signal::derive(move || t("shell.morse-code"))
      subtitle=Signal::derive(move || t("morse.head-subtitle"))
      badge=badge
      actions=actions
    >
      <p class="md-morse-scope">{move || scope_text()}</p>
    </ModernPageHead>
  }
}
