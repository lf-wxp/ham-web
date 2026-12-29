//! 04 实测台：四项本地实测台账（一行一台、四项并排）+ 测量条件 + 行为说明。
//!
//! 台账是一张 `role="table"` 的语义网格（`<1024` 隐藏表头、行变 2 × 2 卡）；只写本机
//! `gear-measurements`，无导出、无同步、不上传。输入区**刻意不订阅 `measurements`**
//! （见 `ledger_row.rs`），只有日期行自己订阅。一台机型都没选时不画空台账，改为一句
//! 空态提示（与 03 对比台同一形态），测量条件与行为说明仍留在面板里。

use ham_web_core::gear_user::UserField;
use leptos::prelude::*;

use super::super::shared::field_label;
use super::labels::{measure_intro_text, measure_meta_text};
use super::ledger_row::GearLedgerRow;
use super::measure_conditions::GearMeasureConditions;
use super::state::GearState;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GearMeasurePanel() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <ModernPanel
      class="md-gear-measure-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-gear-measure-title"
      aria_labelledby="md-gear-measure-title"
      id="md-gear-measure"
      title=TextValue::i18n("knowledge.gear-measure-title")
      meta=TextValue::from(Signal::derive(move || {
        measure_meta_text(state.models.get().len())
      }))
    >
      <p class="md-gear-intro-p">{move || measure_intro_text()}</p>
      {move || {
        if state.models.get().is_empty() {
          return view! {
            <p class="md-gear-empty">{move || t("knowledge.gear-measure-empty")}</p>
          }
            .into_any();
        }
        view! {
          <div
            class="md-gear-ledger"
            role="table"
            aria-label=move || t("knowledge.gear-ledger-aria")
          >
            <div class="md-gear-ledger-head" role="row">
              <span role="columnheader">{move || t("knowledge.gear-step-models")}</span>
              {UserField::ALL
                .iter()
                .map(|field| {
                  let field = *field;
                  view! { <span role="columnheader">{move || field_label(field)}</span> }
                })
                .collect_view()}
              <span role="columnheader">{move || t("log.actions")}</span>
            </div>
            {move || {
              state
                .models
                .get()
                .into_iter()
                .enumerate()
                .map(|(i, gear)| view! { <GearLedgerRow gear=gear color=i /> })
                .collect_view()
            }}
          </div>
        }
          .into_any()
      }}
      <GearMeasureConditions />
      <ul class="md-gear-measure-notes">
        <li>{move || t("knowledge.gear-measure-note-nodash")}</li>
        <li>{move || t("knowledge.gear-measure-note-typing")}</li>
        <li>{move || t("knowledge.gear-measure-note-clear")}</li>
      </ul>
    </ModernPanel>
  }
}
