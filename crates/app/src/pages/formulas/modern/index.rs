//! 7 章章节条：桌面吸顶、窄屏横向滚动，只做锚点跳转，不是筛选。
//!
//! 跳转后把焦点交给目标章节、章节项与章头亮 2s 后淡出（`aria-current="location"`
//! 只在这 2s 内存在）；不写 URL、不做滚动监听，也不假装「当前章」。

use std::time::Duration;

use leptos::prelude::*;

use super::{
  HIGHLIGHT_MS, IndexEntry, chapter_id, chapter_name, chapter_no, clear_chapter_marks, jump_label,
  jump_to_chapter, readonly_rows, tool_rows, total_rows,
};
use crate::after_paint::is_plain_click;
use crate::components::common::StickyPanel;
use crate::i18n::{t, tp_around};

#[component]
pub(super) fn FormulaIndex(entries: Vec<IndexEntry>, built: RwSignal<usize>) -> impl IntoView {
  let total_entries = entries.len();
  let timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);
  // 点尚未挂载的章时暂存目标；`Effect` 订阅 `built`，目标章挂上后自动跳转。
  // Effect 随组件卸载自动清理，不需要跨帧轮询或访问卸载后的响应式存储。
  let pending: RwSignal<Option<usize>> = RwSignal::new(None);

  let clear_timer = move || {
    if let Some(Some(handle)) = timer.try_get_value() {
      handle.clear();
    }
    let _ = timer.try_set_value(None);
  };
  let arm_timer =
    move || match set_timeout_with_handle(clear_chapter_marks, Duration::from_millis(HIGHLIGHT_MS))
    {
      Ok(handle) => {
        let _ = timer.try_set_value(Some(handle));
      }
      Err(_) => {
        let _ = timer.try_set_value(None);
        clear_chapter_marks();
      }
    };

  let on_jump = Callback::new(move |index: usize| {
    clear_timer();
    clear_chapter_marks();
    let _ = pending.try_set(None);
    if jump_to_chapter(index) {
      arm_timer();
    } else {
      let _ = pending.try_set(Some(index));
    }
  });

  let finish_pending = move || -> bool {
    let Some(index) = pending.try_with(|p| *p).flatten() else {
      return false;
    };
    if jump_to_chapter(index) {
      let _ = pending.try_set(None);
      arm_timer();
      true
    } else {
      false
    }
  };

  Effect::new(move |_| {
    if pending.try_with(|p| p.is_none()).unwrap_or(true) {
      return;
    }
    // 订阅挂载进度：目标章随 built 增加挂载后本 Effect 自动重跑。
    let _ = built.get();
    if finish_pending() {
      return;
    }
    // 同一批 flush 里目标章的 DOM 更新可能晚于本 Effect：下一帧再试一次；
    // 页面卸载后 `try_with` / `try_set` 直接返回 `None`，不会访问已释放的状态。
    crate::after_paint::after_next_paint(move || {
      let _ = finish_pending();
    });
  });

  on_cleanup(move || {
    clear_timer();
  });

  view! {
    <StickyPanel class="md-form-index">
      <div class="md-form-index-head">
        <span class="md-form-index-kicker md-mono">{move || t("exam.formula-chapters")}</span>
        <div class="md-form-index-foot">
          <span>
            {move || {
              let (before, after) = tp_around("exam.formula-item-count", total_rows());
              view! {
                {before}
                <b class="md-mono">{total_rows()}</b>
                {after}
              }
            }}
          </span>
          <span>
            {move || {
              let (before, after) = tp_around("exam.formula-calc-rows", tool_rows());
              view! {
                {before}
                <b class="md-mono">{tool_rows()}</b>
                {after}
              }
            }}
          </span>
          <span>
            {move || {
              let (before, after) = tp_around("exam.formula-readonly-rows", readonly_rows());
              view! {
                {before}
                <b class="md-mono">{readonly_rows()}</b>
                {after}
              }
            }}
          </span>
          <span class="md-form-index-note">{move || t("exam.formula-static-note")}</span>
        </div>
      </div>
      <nav class="md-form-index-list" aria-label=move || t("exam.formula-index-nav")>
        {entries
          .into_iter()
          .enumerate()
          .map(|(position, entry)| {
            let is_last = position + 1 == total_entries;
            let index = entry.index;
            let id = chapter_id(index);
            let href = format!("#{id}");
            let no = chapter_no(index);
            let count = entry.count;
            let label_entry = entry.clone();
            let name_entry = entry;
            let sep = is_last
              .then(|| view! { <span class="md-form-index-sep" aria-hidden="true"></span> });
            view! {
              {sep}
              <a
                class="md-form-index-row"
                href=href
                aria-controls=id
                aria-label=move || jump_label(&label_entry)
                on:click=move |ev| {
                  if !is_plain_click(&ev) {
                    return;
                  }
                  ev.prevent_default();
                  on_jump.run(index);
                }
              >
                <span class="md-form-index-num md-mono" aria-hidden="true">{no}</span>
                <span class="md-form-index-name">{move || chapter_name(&name_entry)}</span>
                <span class="md-form-index-count md-mono" aria-hidden="true">{count}</span>
              </a>
            }
          })
          .collect_view()}
      </nav>
    </StickyPanel>
  }
}
