//! 卡组面板（卡面下方）：题库 / 题量 / 顺序 / 本轮四块范围说明 + 不落盘提示。
//!
//! 题量取加载后的真实题库长度；`A / B / C` 由 `Bank::ALL` 派生，不写死演示值。

use leptos::prelude::*;

use super::FlashState;
use super::labels::{bank_list_text, deck_meta_text};
use crate::i18n::{bank_class, t};
use crate::kit_modern::{ModernPanel, ModernTile};
use crate::ui::TextValue;

#[component]
pub(super) fn FlashDeck(state: FlashState, total: usize) -> impl IntoView {
  view! {
    <ModernPanel
      class="md-flash-deck"
      title=TextValue::i18n("exam.flashcards-deck")
      meta=TextValue::from(Signal::derive(move || deck_meta_text(state.bank.get().as_str())))
    >
      <div class="md-flash-deck-body">
        <div class="md-flash-deck-grid">
          <ModernTile
            label=Signal::derive(move || t("exam.bank"))
            value=Signal::derive(move || bank_class(state.bank.get().as_str()))
            note=Signal::derive(bank_list_text)
          />
          <ModernTile
            label=Signal::derive(move || t("learning.daily-metric-count"))
            value=Signal::stored(total.to_string())
            note=Signal::derive(move || t("exam.flashcards-deck-total-note"))
          />
          <ModernTile
            label=Signal::derive(move || t("exam.flashcards-deck-order"))
            value=Signal::derive(move || t("exam.flashcards-shuffled"))
            note=Signal::derive(move || t("exam.flashcards-deck-order-note"))
          />
          <ModernTile
            label=Signal::derive(move || t("exam.flashcards-deck-round"))
            value=Signal::derive(move || t("exam.flashcards-not-saved"))
            note=Signal::derive(move || t("exam.flashcards-deck-round-note"))
          />
        </div>
        <p class="md-flash-note">{move || t("exam.flashcards-deck-note")}</p>
      </div>
    </ModernPanel>
  }
}
