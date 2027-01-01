//! 04 边界与说明面板：A 栏 5 条 LoTW 边界 + B 栏 3 条说明要点（双栏编号账本）。
//!
//! 面板走 `ModernPanel` 默认正文；原文顺序与措辞全部来自 core，序号 01–08 只表示阅读
//! 顺序；`<720` 两栏折成上下单列。

use ham_web_core::eqsl::{EQSL_NOTES, LOTW_UPLOAD_NOTES};
use leptos::prelude::*;

use super::labels::ledger_meta_text;
use super::ledger_col::EqslLedgerCol;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EqslLedgerPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-eqsl-ledger-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-eqsl-ledger-title"
      aria_labelledby="md-eqsl-ledger-title"
      id="md-eqsl-ledger"
      title=TextValue::i18n("knowledge.eqsl-ledger-title")
      meta=TextValue::from(Signal::derive(ledger_meta_text))
    >
      <div class="md-eqsl-ledger">
        <EqslLedgerCol
          title_key="knowledge.eqsl-ledger-a"
          items=LOTW_UPLOAD_NOTES
          start=0
        />
        <EqslLedgerCol
          title_key="knowledge.eqsl-ledger-b"
          items=EQSL_NOTES
          start=LOTW_UPLOAD_NOTES.len()
        />
      </div>
      <ModernPanelFoot>{move || t("knowledge.eqsl-ledger-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
