//! 02 通联日志：日志张（`QSO LOG` / 7 FIELDS），7 个字段按 01–07 排在 2 列里，
//! 第 7 项跨两列；桌面 2 列，`<720` 单列。
//!
//! 七个字段顺序照 `LOG_FIELDS`；字段名与记录内容逐字经 `kt_tracked` 走知识库词典。
//! UTC 提示来自原文括注，不额外加「必填 / 选填」或输入控件。

use ham_web_core::operating::LOG_FIELDS;
use leptos::prelude::*;

use super::labels::{log_meta_text, log_sheet_count_text};
use super::log_row::OpLogRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpLogPanel() -> impl IntoView {
  let rows = (0..LOG_FIELDS.len())
    .map(|index| view! { <OpLogRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-op-log-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-op-log-title"
      aria_labelledby="md-op-log-title"
      id="md-op-log"
      title=TextValue::i18n("knowledge.op-log-title")
      meta=TextValue::from(Signal::derive(log_meta_text))
    >
      <p class="md-op-lead">{move || t("knowledge.op-log-intro")}</p>
      <div class="md-op-sheet">
        <div class="md-op-sheet-head">
          <span>{move || t("knowledge.op-log-sheet-title")}</span>
          <span>{move || log_sheet_count_text()}</span>
        </div>
        <ol class="md-op-log-list">{rows}</ol>
      </div>
    </ModernPanel>
  }
}
