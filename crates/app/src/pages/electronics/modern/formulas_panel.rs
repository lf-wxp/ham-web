//! 04 公式台：8 条关键公式，每条拆成「表达式屏 + 说明 + 原文」三层。
//!
//! 主行只放大原句里的表达式（表达式是语言无关的符号串）；说明行映射到界面词条；
//! 整句原文经 `kt_tracked` 保留在「原文」行，便于核对。本页不提供输入框、不代算、
//! 不做单位换算。

use ham_web_core::electronics::{ELECTRONIC_FORMULA_META, FORMULAS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{formula_note_key, formula_tag_text, formulas_meta_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ElFormulasPanel() -> impl IntoView {
  let cards = FORMULAS
    .iter()
    .enumerate()
    .map(|(index, &(name, text))| {
      let meta = ELECTRONIC_FORMULA_META[index];
      let no = format_ordinal(index);
      let key = meta.key;
      let tone = meta.tone;
      let lines = meta
        .lines
        .iter()
        .enumerate()
        .map(|(line_index, line)| {
          let note_key = formula_note_key(key, line_index);
          view! {
            <div class="md-el-expr-line">
              <span class="md-el-expr-text md-mono">{line.expr}</span>
              <span class="md-el-expr-note">{move || t(note_key)}</span>
            </div>
          }
        })
        .collect_view();
      view! {
        <li class="md-el-formula" data-tone=tone>
          <div class="md-el-formula-top">
            <span class="md-el-formula-no md-mono">{no}</span>
            <b class="md-el-formula-name">{move || kt_tracked(name)}</b>
            <span class="md-el-formula-tag md-mono">
              {move || formula_tag_text(key, meta.tag)}
            </span>
          </div>
          <div class="md-el-expr">{lines}</div>
          <p class="md-el-origin">
            <span class="md-mono">{move || t("knowledge.el-origin-label")}</span>
            {move || kt_tracked(text)}
          </p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-el-formulas-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-el-formulas-title"
      aria_labelledby="md-el-formulas-title"
      id="md-el-formulas"
      title=TextValue::i18n("knowledge.el-formulas-title")
      meta=TextValue::from(Signal::derive(formulas_meta_text))
    >
      <ol class="md-el-formulas">{cards}</ol>
    </ModernPanel>
  }
}
