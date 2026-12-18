//! 码表：索引条（五个锚点）+ 字母两列连续行 + 数字 / 标点 / 专用符号 / 时值的分组网格。

use ham_web_core::morse::{DIGITS, LETTERS, PUNCTUATION, TIMING};
use leptos::prelude::*;

use super::super::PROSIGNS;
use super::sheet_cells::{CellKind, MorseSheetCells};
use super::sheet_letters::MorseSheetLetters;
use super::sheet_prosigns::MorseSheetProsigns;
use super::sheet_timing::MorseSheetTiming;
use super::{
  DIGITS_ID, PROSIGNS_ID, PUNCT_ID, SHEET_ID, TIMING_ID, jump_to_section, sheet_index_note_text,
};
use crate::after_paint::is_plain_click;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};

fn link_letters() -> String {
  tf("morse.sheet-link-letters", &[&LETTERS.len().to_string()])
}
fn link_digits() -> String {
  tf("morse.sheet-link-digits", &[&DIGITS.len().to_string()])
}
fn link_punct() -> String {
  tf("morse.sheet-link-punct", &[&PUNCTUATION.len().to_string()])
}
fn link_prosigns() -> String {
  tf("morse.sheet-link-prosigns", &[&PROSIGNS.len().to_string()])
}
fn link_timing() -> String {
  tf("morse.sheet-link-timing", &[&TIMING.len().to_string()])
}

type LinkFn = fn() -> String;

const LINKS: [(&str, LinkFn); 5] = [
  (SHEET_ID, link_letters),
  (DIGITS_ID, link_digits),
  (PUNCT_ID, link_punct),
  (PROSIGNS_ID, link_prosigns),
  (TIMING_ID, link_timing),
];

#[component]
pub(super) fn MorseSheet() -> impl IntoView {
  view! {
    <div class="md-morse-sheet-index">
      <span class="md-morse-sheet-index-label md-mono">
        {move || t("morse.sheet-index-label")}
      </span>
      <nav
        class="md-morse-sheet-index-links"
        aria-label=move || t("morse.sheet-index-nav")
      >
        {LINKS
          .into_iter()
          .map(|(id, label)| {
            view! {
              <a
                class="md-morse-jump"
                href=format!("#{id}")
                on:click=move |ev| {
                  if !is_plain_click(&ev) {
                    return;
                  }
                  ev.prevent_default();
                  jump_to_section(id);
                }
              >
                {move || label()}
                <ModernIcon kind=MIcon::ChevronDown />
              </a>
            }
          })
          .collect_view()}
      </nav>
      <span class="md-morse-note">
        {move || sheet_index_note_text()}
      </span>
    </div>

    <div class="md-morse-sheet-grid">
      <div class="md-morse-sheet-main">
        <MorseSheetLetters />
      </div>
      <div class="md-morse-sheet-side">
        <MorseSheetCells kind=CellKind::Digits />
        <MorseSheetCells kind=CellKind::Punct />
      </div>
      <div class="md-morse-sheet-low">
        <MorseSheetProsigns />
      </div>
      <div class="md-morse-sheet-low">
        <MorseSheetTiming />
      </div>
    </div>
  }
}
