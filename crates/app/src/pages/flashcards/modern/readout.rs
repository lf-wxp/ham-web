//! 右栏「本轮读数」面板：三计数格 + 分段条 + 已过 / 剩余 + 仅内存提示。
//!
//! 分段条只表示本轮已处理的会 / 不会 / 跳过构成（分母是三计数之和，不是题库总量）；
//! 已过 = `current`（结算态 = 总题数），剩余 = `total - current - 1`（结算态 = 0）。

use ham_web_core::flashcards;
use leptos::prelude::*;

use super::FlashState;
use super::labels::{count_text, rail_meta_text};
use super::trio::FlashTrio;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernSplitBar, SplitPart, SplitTone};
use crate::ui::TextValue;

#[component]
pub(super) fn FlashReadout(state: FlashState, total: usize) -> impl IntoView {
  view! {
    <ModernPanel
      title=TextValue::i18n("exam.confusables-session-panel")
      meta=TextValue::from(Signal::derive(move || rail_meta_text(state.bank.get().as_str())))
    >
      <div class="md-flash-rail-body">
        <FlashTrio
          known=Signal::derive(move || state.known.get())
          unknown=Signal::derive(move || state.unknown.get())
          skipped=Signal::derive(move || state.skipped.get())
        />
        {move || {
          let known = state.known.get();
          let unknown = state.unknown.get();
          let skipped = state.skipped.get();
          view! {
            <ModernSplitBar
              class="md-flash-split"
              parts=vec![
                SplitPart::new(known as f64, SplitTone::Green),
                SplitPart::new(unknown as f64, SplitTone::Danger),
                SplitPart::new(skipped as f64, SplitTone::Muted),
              ]
            />
          }
        }}
        <div class="md-flash-rail-line">
          <span>{move || t("exam.flashcards-seen")}</span>
          <b>
            {move || {
              let processed =
                flashcards::processed(state.current.get(), total, state.finished.get());
              count_text(processed)
            }}
          </b>
        </div>
        <div class="md-flash-rail-line">
          <span>{move || t("exam.flashcards-remaining")}</span>
          <b>
            {move || {
              let remaining =
                flashcards::remaining(state.current.get(), total, state.finished.get());
              count_text(remaining)
            }}
          </b>
        </div>
        <p class="md-flash-note">{move || t("exam.flashcards-rail-note")}</p>
      </div>
    </ModernPanel>
  }
}
