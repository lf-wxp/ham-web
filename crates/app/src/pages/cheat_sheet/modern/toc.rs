//! 章节目录：桌面左侧 264px 吸顶，窄屏折成可横滑的章节条。
//!
//! 目录只做原生 hash 锚点跳转，不是筛选：不写查询参数、不落盘、没有选中态。

use leptos::prelude::*;

use super::super::points_text;
use super::{TocEntry, chapter_id, chapter_no, chapters_text};
use crate::components::common::StickyPanel;
use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;
use crate::util::{document, window};

/// 同 hash 重复点击或 `set_hash` 不可用时，直接把目标章滚进视口（`scroll-margin-top` 仍生效）。
fn scroll_to_chapter(id: &str) {
  if let Some(el) = document().get_element_by_id(id) {
    el.scroll_into_view();
  }
}

#[component]
pub(super) fn CheatSheetToc(entries: Vec<TocEntry>) -> impl IntoView {
  let chapter_count = entries.len();
  let total: usize = entries.iter().map(|entry| entry.count).sum();

  let meta = move || format!("{} · {}", chapters_text(chapter_count), points_text(total));

  view! {
    <StickyPanel class="md-cheat-index">
      <ModernPanel
        class="md-cheat-toc-panel"
        title_id="cheat-toc-title"
        title_heading=false
        title=TextValue::i18n("exam.cheat-sheet-toc")
        meta=TextValue::from(Signal::derive(meta))
      >
        <nav class="md-cheat-toc" aria-labelledby="cheat-toc-title">
          {entries
            .into_iter()
            .enumerate()
            .map(|(index, entry)| {
              let section_id = chapter_id(index);
              let href = format!("#{section_id}");
              let no = chapter_no(index);
              let name = entry.name;
              let count = entry.count;
              // Leptos Router 会拦截同源 `<a>` 做 pushState，不会更新 `:target` /
              // 触发原生锚点滚动。这里拦下点击、改写 `location.hash`，走同文档 hash 导航；
              // 修饰键（新标签打开等）不拦，保留浏览器原生行为。
              let hash = section_id.clone();
              view! {
                <a
                  class="md-cheat-toc-row"
                  href=href
                  aria-controls=section_id
                  title=move || {
                    format!("{} · {}", crate::data::core_text_tracked(name), points_text(count))
                  }
                  on:click=move |ev| {
                    if ev.button() != 0
                      || ev.meta_key()
                      || ev.ctrl_key()
                      || ev.shift_key()
                      || ev.alt_key()
                    {
                      return;
                    }
                    ev.prevent_default();
                    let target = format!("#{hash}");
                    let same_hash =
                      window().location().hash().is_ok_and(|current| current == target);
                    if same_hash || window().location().set_hash(&hash).is_err() {
                      scroll_to_chapter(&hash);
                    }
                  }
                >
                  <span class="md-cheat-toc-num md-mono">{no}</span>
                  <span class="md-cheat-toc-name">
                    {move || crate::data::core_text_tracked(name)}
                  </span>
                  <span class="md-cheat-toc-count md-mono">
                    {move || points_text(count)}
                  </span>
                </a>
              }
            })
            .collect_view()}
        </nav>
        <div class="md-cheat-manual-meta">
          <span class="md-label">{move || t("exam.cheat-sheet-manual")}</span>
          <span class="md-cheat-manual-note">
            {move || t("exam.cheat-sheet-manual-note")}
          </span>
        </div>
      </ModernPanel>
    </StickyPanel>
  }
}
