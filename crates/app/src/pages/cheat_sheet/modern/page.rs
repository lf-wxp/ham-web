//! 现代风考点速查手册页：封面 + 目录 + 10 章定义行 + 手册完 + 打印封面。
//!
//! 全部读数由 `sections()` 派生：章数 / 总数 / 每章计数不写死。页面只有两个交互：
//! 目录锚点跳转（原生 hash）与「打印 / 存为 PDF」（`window.print()`）；空数据时
//! 打印按钮禁用并说明原因，目录不渲染。

use ham_web_core::cheat_sheet::{CheatSheetSection, sections};
use leptos::prelude::*;

use super::chapter::CheatSheetChapter;
use super::toc::CheatSheetToc;
use super::{TocEntry, scale_text};
use crate::components::common::EmptyState;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Button, TextValue, Variant};
use crate::util::window;

#[component]
pub(crate) fn ModernCheatSheet() -> impl IntoView {
  let all_sections: Vec<CheatSheetSection> = sections();
  let chapter_count = all_sections.len();
  let total: usize = all_sections.iter().map(|section| section.items.len()).sum();
  let is_empty = all_sections.is_empty();
  let described_by = if is_empty {
    "cheat-empty-note"
  } else {
    "cheat-print-note"
  };

  let badge = ViewFn::from(move || {
    view! {
      <span class="md-cheat-badge md-mono">
        {move || scale_text(chapter_count, total)}
      </span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <Button
        variant=Variant::Default
        class="md-cheat-print-btn"
        disabled=Signal::derive(move || is_empty)
        aria_describedby=described_by
        on_click=Callback::new(move |_| {
          let _ = window().print();
        })
      >
        {move || t("radio.print-save-as-pdf")}
      </Button>
      <span id="cheat-print-note" class="md-cheat-print-note">
        {move || t("exam.cheat-sheet-print-note")}
      </span>
    }
  });

  let body = if is_empty {
    view! {
      <div id="cheat-empty-note" class="md-cheat-empty">
        <EmptyState
          title=TextValue::i18n("exam.cheat-sheet-empty")
          description=TextValue::i18n("exam.cheat-sheet-empty-hint")
        />
      </div>
    }
    .into_any()
  } else {
    let toc_entries: Vec<TocEntry> = all_sections
      .iter()
      .map(|section| TocEntry {
        name: section.name,
        count: section.items.len(),
      })
      .collect();
    view! {
      <div class="md-cheat-grid">
        <CheatSheetToc entries=toc_entries />
        <div class="md-cheat-manual">
          {all_sections
            .into_iter()
            .enumerate()
            .map(|(index, section)| {
              view! { <CheatSheetChapter index=index section=section /> }
            })
            .collect_view()}
          <div class="md-cheat-end" aria-hidden="true">
            <span>{move || t("exam.cheat-sheet-end")}</span>
          </div>
        </div>
      </div>
    }
    .into_any()
  };

  view! {
    <div class="md-root">
      <div class="md-page md-cheat">
        <ModernPageHead
          kicker=TextValue::i18n("exam.cheat-sheet-kicker")
          title=Signal::derive(move || t("exam.exam-points-handbook"))
          subtitle=Signal::derive(move || t("exam.high-frequency-exam-points"))
          badge=badge
          actions=actions
        />
        <div class="md-cheat-print-head">
          <div class="md-cheat-print-head-row">
            <strong class="md-cheat-print-title">
              {move || t("exam.exam-points-handbook")}
            </strong>
            <span class="md-cheat-print-meta md-mono">
              {move || scale_text(chapter_count, total)}
            </span>
          </div>
          <p class="md-cheat-print-sub">
            {move || t("exam.high-frequency-exam-points")}
          </p>
        </div>
        {body}
      </div>
    </div>
  }
}
