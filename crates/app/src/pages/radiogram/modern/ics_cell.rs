//! 一格 ICS-213 字段：英文微标签 + 中文名（+ 可选徽标）+ 说明。
//!
//! 版面属性（整行 / 半行、加高、可选）来自 `ICS213_FIELD_META`；名称与说明来自
//! `ICS213_FIELDS`，经 `kt_tracked` 走知识库词典。字段格不可点。

use ham_web_core::radiogram_knowledge::{ICS213_FIELD_META, ICS213_FIELDS};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::Badge;

#[component]
pub(super) fn RgIcsCell(index: usize) -> impl IntoView {
  let (name, desc) = ICS213_FIELDS[index];
  let meta = ICS213_FIELD_META[index];

  view! {
    <article
      class="md-rg-ics-cell"
      data-span=meta.full_width.then_some("2")
      data-tall=meta.tall.then_some("1")
      data-opt=meta.optional.then_some("1")
    >
      <div class="md-rg-ics-label">
        <span class="md-rg-ics-en md-mono">{meta.en}</span>
        <span class="md-rg-ics-name">{move || kt_tracked(name)}</span>
        {meta
          .optional
          .then(|| {
            view! {
              <Badge class="md-rg-badge">
                {move || t("common.optional")}
              </Badge>
            }
          })}
      </div>
      <p class="md-rg-ics-desc">{move || kt_tracked(desc)}</p>
    </article>
  }
}
