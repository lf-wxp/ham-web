//! 自评口径面板：会 / 不会 / 跳过各自写什么、不写什么；加载与空题库时右栏只保留这一块。
//!
//! 口径与 `study::record_self_assess` 一致：会 / 不会写入本机统计与错题本（含本题耗时），
//! 跳过只计本轮、不写入。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel};
use crate::ui::TextValue;

#[component]
pub(super) fn FlashRules() -> impl IntoView {
  view! {
    <ModernPanel
      title=TextValue::i18n("exam.flashcards-rules-title")
      meta=TextValue::i18n("exam.flashcards-rules-meta")
    >
      <div class="md-flash-rules">
        <div class="md-flash-rule">
          <span class="md-flash-rule-mark" data-tone="known" aria-hidden="true">
            <ModernIcon kind=MIcon::Check />
          </span>
          <div>
            <b>{move || t("learning.know")}</b>
            <p>{move || t("exam.flashcards-known-rule")}</p>
          </div>
        </div>
        <div class="md-flash-rule">
          <span class="md-flash-rule-mark" data-tone="unknown" aria-hidden="true">
            <ModernIcon kind=MIcon::Close />
          </span>
          <div>
            <b>{move || t("learning.don-t-know")}</b>
            <p>{move || t("exam.flashcards-unknown-rule")}</p>
          </div>
        </div>
        <div class="md-flash-rule">
          <span class="md-flash-rule-mark" aria-hidden="true">
            <ModernIcon kind=MIcon::ArrowRight />
          </span>
          <div>
            <b>{move || t("exam.skip")}</b>
            <p>{move || t("exam.flashcards-skip-rule")}</p>
          </div>
        </div>
        <p class="md-flash-note">{move || t("exam.flashcards-rules-note")}</p>
      </div>
    </ModernPanel>
  }
}
