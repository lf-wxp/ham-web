//! 02 维护四则的一张卡：M1–M4 + 短标签 + 英文小标 + 正文 + 对象摘词 + 54px 小图。
//!
//! 正文逐字取自 `REPEATER_MAINT`（经 `kt_tracked` 挂词典）；短标签、英文小标、色相与摘词
//! 来自 `REPEATER_MAINT_META`。卡片是静态说明：没有勾选框、进度、负责人或日期。

use ham_web_core::repeater_build::{REPEATER_MAINT, REPEATER_MAINT_META};
use leptos::prelude::*;

use super::labels::{tag_text, word_text};
use super::maint_glyph::MaintGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn MaintCard(index: usize) -> impl IntoView {
  let meta = REPEATER_MAINT_META[index];
  let text = REPEATER_MAINT[index];
  let tag = meta.tag;
  let objects = meta
    .objects
    .iter()
    .map(|&object| view! { <span class="md-rpb-key">{move || word_text(object)}</span> })
    .collect_view();

  view! {
    <article
      class="md-rpb-maint"
      id=format!("md-rpb-maint-{}", meta.key)
      data-tone=meta.tone
      role="listitem"
    >
      <div class="md-rpb-maint-head">
        <span class="md-rpb-maint-no md-mono">{meta.no}</span>
        <h3 class="md-rpb-maint-tag">{move || tag_text(tag)}</h3>
        <span class="md-rpb-maint-en md-mono">{meta.en}</span>
      </div>
      <div class="md-rpb-maint-body">
        <div class="md-rpb-maint-text">
          <p>{move || kt_tracked(text)}</p>
          <div class="md-rpb-keys">{objects}</div>
        </div>
        <span class="md-rpb-maint-fig" aria-hidden="true">
          <MaintGlyph kind=meta.key />
        </span>
      </div>
    </article>
  }
}
