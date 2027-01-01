//! 02 / 05 岛组编号：`AS – xxx` 44px 等宽解剖 + 两条示例 + 边界注。
//!
//! 术语与定义逐字取自 `IOTA_CONCEPTS[1]`；解剖的洲代码 / 组号占位与示例（AS / OC
//! 两个前缀及对应大洲）由 core 的 `group_code_examples` / `group_code_parts` 从原文摘出，
//! 不推断其它大洲前缀，也不补具体岛组。

use ham_web_core::iota::{IOTA_CONCEPTS, group_code_examples};
use leptos::prelude::*;

use super::labels::{
  code_aria_text, code_flag_text, code_note_text, code_part_continent_text, code_parts,
  concept_no_text, example_no_text, region_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn IotaCodeBlock() -> impl IntoView {
  let (term, desc) = IOTA_CONCEPTS[1];
  let (continent, group) = code_parts();
  let examples = group_code_examples();

  view! {
    <div class="md-iota-code">
      <div class="md-iota-code-head">
        <span class="md-iota-concept-no md-mono">{concept_no_text(1)}</span>
        <span class="md-iota-code-flag md-mono">{move || code_flag_text()}</span>
      </div>
      <h3 class="md-iota-code-title">{move || kt_tracked(term)}</h3>
      <div class="md-iota-code-anatomy" role="img" aria-label=code_aria_text>
        <span class="md-iota-code-part" data-part="continent">
          <b class="md-mono">{continent}</b>
          <i>{move || code_part_continent_text()}</i>
        </span>
        <span class="md-iota-code-sep" aria-hidden="true">
          "–"
        </span>
        <span class="md-iota-code-part" data-part="group">
          <b class="md-mono">{group}</b>
          <i>{move || t("knowledge.iota-code-part-group")}</i>
        </span>
      </div>
      <p class="md-iota-code-desc">{move || kt_tracked(desc)}</p>
      <ol
        class="md-iota-code-examples"
        aria-label=move || t("knowledge.iota-code-examples-aria")
      >
        {examples
          .into_iter()
          .enumerate()
          .map(|(index, (code, region))| {
            view! {
              <li class="md-iota-code-example">
                <span class="md-iota-code-example-no md-mono">
                  {move || example_no_text(index)}
                </span>
                <span class="md-iota-code-example-row">
                  <b class="md-mono">{code}</b>
                  <span>{move || region_text(region)}</span>
                </span>
              </li>
            }
          })
          .collect_view()}
      </ol>
      <p class="md-iota-code-note">{move || code_note_text()}</p>
    </div>
  }
}
