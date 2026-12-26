//! 结算卡：本轮完成 / 共 N 题 / 三计数 / 分段条 / 一行读数 / 再来一轮。
//!
//! 不显示正确率或得分（本页没有判分，只有自评），也不提供复盘入口（本轮作答不保存）。

use leptos::prelude::*;

use super::FlashState;
use super::focus;
use super::labels::{deck_meta_text, finish_counts_text};
use super::trio::FlashTrio;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernSplitBar, SplitPart, SplitTone};
use crate::ui::{Badge, Button, Size, TextValue, Variant};

#[component]
pub(super) fn FlashFinish(state: FlashState, total: usize) -> impl IntoView {
  view! {
    <ModernPanel
      class="md-flash-finish"
      title=TextValue::i18n("exam.flashcards-done-title")
      meta=TextValue::from(Signal::derive(move || deck_meta_text(state.bank.get().as_str())))
    >
      <div class="md-flash-finish-body">
        <div class="md-flash-finish-top">
          <div class="md-flash-finish-total-line">
            <span class="md-label">{move || t("exam.total")}</span>
            <b class="md-flash-finish-total">{total}</b>
            <span class="md-label">{move || t("exam.questions")}</span>
          </div>
          <Badge>{move || t("rpg.local-data")}</Badge>
        </div>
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
        <p class="md-flash-finish-counts">
          {move || {
            finish_counts_text(total, state.known.get(), state.unknown.get(), state.skipped.get())
          }}
        </p>
        <div class="md-flash-actions">
          <Button
            variant=Variant::Default
            size=Size::Default
            arrow=true
            on_click=Callback::new(move |_| {
              state.reload.run(());
              focus::focus_primary();
            })
          >
            {move || t("exam.another-round")}
          </Button>
          <span class="md-flash-actions-note">
            {move || t("exam.flashcards-retry-note")}
          </span>
        </div>
      </div>
    </ModernPanel>
  }
}
