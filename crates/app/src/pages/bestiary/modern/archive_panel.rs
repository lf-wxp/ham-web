//! 右栏「干扰档案 / ENTRIES」面板：单列档案行 + 页码分页。
//!
//! 一页 24 条（[`PAGE`]）：切页只换这一页的行，面板高度有上限 —— 追加式（首次 24 条、
//! 点「显示更多」继续加）在几百条错题时会把页面越拖越长。列表按错题 key 键控（`<For>`），
//! 切页后把档案面板滚回吸顶工具条下沿，用户不会停在上一页的深处。
//!
//! 筛选变化时页码回到第 1 页：由 `BestiaryState::select_topic` 在写入专题处统一复位
//! （与像素风「显示更多」重置批次同一处），这里不再用 `Effect` 追踪；页码越界
//! （筛选后页数变少）时渲染一律用夹住后的当前页。
//!
//! 一页 24 行里每行都带一块纹章与强度条，一次建完是首帧的长任务：首批只画 [`ROW_FIRST`] 行
//! （刚好盖住首屏），其余用 `after_paint::each_frame` 每帧补 [`ROW_STEP`] 行，换页 / 换专题后重排一轮。

use ham_web_core::list_grow::{GrowStep, next_cap};
use leptos::prelude::*;

use crate::debounced::set_if_changed;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanel;
use crate::ui::Pagination;

use super::super::bestiary_state::{BestiaryState, PAGE};
use super::entry_of;
use super::entry_row::EntryRow;
use super::filter_empty::DexFilterEmpty;

/// 首批渲染的行数：桌面首屏约能放下 6–7 行，取 8 行留一点余量。
const ROW_FIRST: usize = 8;
/// 之后每帧补的行数。
const ROW_STEP: usize = 8;

/// 档案列表面板。
#[component]
pub(super) fn ArchivePanel(state: BestiaryState) -> impl IntoView {
  let filter = state.filter;
  let page = state.page;
  let total = state.total;
  let page_count = Memo::new(move |_| total.get().div_ceil(PAGE).max(1));
  // 页码可能因为筛选变少而越界：渲染与取数都用夹住后的当前页。
  let current = Signal::derive(move || page.get().clamp(1, page_count.get()));

  let entries = Memo::new({
    let state = state.clone();
    move |_| {
      state
        .matched_page(&filter.get(), current.get(), PAGE)
        .iter()
        .map(|r| entry_of(r, state.now))
        .collect::<Vec<_>>()
    }
  });

  // 分批补行：换页 / 换专题后 `entries` 变了，上限复位到首批并重新排一轮。
  //
  // `growing` 是重入守卫：`each_frame` 的链无法取消，若每次 `entries` 变化都再排一条，
  // 旧链的下一帧会把刚复位的上限直接推满（两条链互相覆盖 `cap`），整页 24 行又回到
  // 一次建完 —— 正是分批要避免的长任务。已有链在跑时只复位 `cap` 就返回，它下一帧
  // 读到的是新上限与新目标，会接着补齐。
  let cap = RwSignal::new(ROW_FIRST);
  let growing = StoredValue::new(false);
  Effect::new(move |_| {
    entries.track();
    set_if_changed(cap, ROW_FIRST);
    if growing.get_value() {
      return;
    }
    growing.set_value(true);
    crate::after_paint::each_frame(move || {
      let Some(cur) = cap.try_get_untracked() else {
        growing.set_value(false);
        return false;
      };
      match next_cap(cur, ROW_STEP, entries.with_untracked(Vec::len)) {
        GrowStep::Done => {
          let _ = cap.try_set(usize::MAX);
          growing.set_value(false);
          false
        }
        // `try_set` 成功返回 `None`；返回 `Some` 是信号已释放（页面被换走了），循环就此结束。
        GrowStep::Next(next) => cap.try_set(next).is_none(),
      }
    });
  });

  let meta = Signal::derive(move || {
    tf(
      "rpg.dex-entries-meta",
      &[
        &current.get().to_string(),
        &page_count.get().to_string(),
        &total.get().to_string(),
      ],
    )
  });
  let status = Signal::derive(move || {
    tf(
      "rpg.dex-page-status",
      &[
        &current.get().to_string(),
        &page_count.get().to_string(),
        &total.get().to_string(),
      ],
    )
  });

  // 切页后回到列表开头：分页条在面板底部，不回滚的话新一页只会露出最后几行。
  // 滚到「档案列」的顶端（工具条所在处）而不是面板本身 —— 工具条是吸顶的，
  // 把面板顶对齐到顶栏下沿会让它的标题被工具条盖住。
  let on_page = Callback::new(move |next: u32| {
    set_if_changed(page, next as usize);
    if let Some(el) = crate::util::document().get_element_by_id("dex-archive") {
      // 切页换内容：立即回到列表头，不播平滑滚动。
      crate::util::scroll_to_element_instant(&el);
    }
  });
  // 筛选空态的出口：回到「全部专题」（页码由上面的 Effect 重置）。
  let reset = Callback::new({
    let state = state.clone();
    move |()| state.select_topic(String::new())
  });

  view! {
    <ModernPanel
      title=Signal::derive(|| t("rpg.dex-entries"))
      meta=meta
      id="dex-entries"
      flush=true
    >
      {move || {
        if total.get() == 0 {
          // 筛选空态：保留面板骨架，不伪造档案（设计板「状态矩阵」的第三格）。
          view! { <DexFilterEmpty on_reset=reset /> }.into_any()
        } else {
          view! {
            <ul class="md-dex-list">
              <For
                each=move || {
                  let limit = cap.get();
                  entries.with(|all| all.iter().take(limit).cloned().collect::<Vec<_>>())
                }
                key=|entry| entry.key.clone()
                children=|entry| view! { <EntryRow entry=entry /> }
              />
            </ul>
            // 只有一页时不画分页条（`Pagination` 自身也会在 total_pages <= 1 时返回空）。
            {(page_count.get() > 1)
              .then(|| {
                view! {
                  <div class="md-dex-more">
                    <Pagination
                      page=Signal::derive(move || current.get() as u32)
                      total_pages=Signal::derive(move || page_count.get() as u32)
                      on_change=on_page
                    />
                  </div>
                }
              })}
          }
            .into_any()
        }
      }}
      <p class="sr-only" role="status">{move || status.get()}</p>
    </ModernPanel>
  }
}
