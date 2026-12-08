//! 通联列表的筛选 / 排序 / 分页状态（像素风与现代风共用）。
//!
//! 两套皮肤此前各写一份 `query` / `band` / `mode` / `qsl` / `page` 与三个 Memo，
//! 连注释都一样；改一处漏一处的风险已经实际发生过（呼号查询竞态）。这里只保留
//! 与皮肤无关的状态与派生结果，DOM 仍由各自的列表组件渲染。
//!
//! 排序下标来自 [`LogStore::derived`](super::LogStore) 的会话级缓存：日志不变时
//! 切页、改主题、翻页都不会重排整本日志。

use std::sync::Arc;

use ham_web_core::qsl_status::{QslStatus, QslTone};
use leptos::prelude::*;

use super::LogStore;
use super::log_helpers::PAGE_SIZE;

/// 列表筛选状态与派生结果。
#[derive(Clone, Copy)]
pub(super) struct QsoFilter {
  /// 搜索框绑定的原文（立即上屏）。
  pub(super) query: RwSignal<String>,
  pub(super) band: RwSignal<String>,
  pub(super) mode: RwSignal<String>,
  /// QSL 四色档位的短键（`QslTone::key`）；空串 = 全部。
  pub(super) qsl: RwSignal<String>,
  /// 当前页（0 起）。
  pub(super) page: RwSignal<usize>,
  /// 命中记录在 `logbook.entries` 里的下标，已按展示顺序排好。
  pub(super) filtered: Memo<Arc<Vec<usize>>>,
  pub(super) page_count: Memo<usize>,
  /// 夹取后的当前页：删光末页后，标题 / 表格 / 页脚 / 分页条都读这一份。
  pub(super) page_now: Memo<usize>,
}

/// 在组件体里调用一次，返回筛选状态与派生结果。
pub(super) fn use_qso_filter(store: LogStore, initial_query: String) -> QsoFilter {
  let logbook = store.logbook;
  let query = RwSignal::new(initial_query);
  let band = RwSignal::new(String::new());
  let mode = RwSignal::new(String::new());
  let qsl = RwSignal::new(String::new());
  let page = RwSignal::new(0usize);
  // 搜索框绑 `query`（字立刻上屏），筛选按防抖后的副本算：连续输入只重算一次表格。
  let query_settled = crate::debounced::use_debounced(query, crate::debounced::SEARCH_DEBOUNCE);
  // 筛选条件变了回到第一页；已经在第一页就不写（`set` 不比较新旧值、照样通知）。
  Effect::new(move |_| {
    query_settled.track();
    band.track();
    mode.track();
    qsl.track();
    crate::debounced::set_if_changed(page, 0);
  });

  let filtered = Memo::new(move |_| {
    let q = query_settled.with(|q| q.trim().to_uppercase());
    let (bf, mf, qf) = (band.get(), mode.get(), qsl.get());
    let tone = QslTone::from_key(&qf);
    let all = store.derived.order.get();
    if q.is_empty() && bf.is_empty() && mf.is_empty() && tone.is_none() {
      return all;
    }
    logbook.with(|lb| {
      let es = &lb.entries;
      Arc::new(
        all
          .iter()
          .copied()
          .filter(|&i| {
            let e = &es[i];
            (bf.is_empty() || e.band_label() == bf)
              && (mf.is_empty() || e.mode == mf)
              && tone.is_none_or(|tone| QslStatus::of(e).tone() == tone)
              && e.matches_query(&q)
          })
          .collect::<Vec<usize>>(),
      )
    })
  });
  let page_count = Memo::new(move |_| filtered.with(|v| v.len()).div_ceil(PAGE_SIZE).max(1));
  // 删光末页的记录后 `page` 会越过页数：标题、表格、页脚与分页条都读夹取后的这一份，
  // 不然表格已经退回最后一页，文案还写着「第 3 / 2 页」。
  let page_now = Memo::new(move |_| page.get().min(page_count.get() - 1));

  QsoFilter {
    query,
    band,
    mode,
    qsl,
    page,
    filtered,
    page_count,
    page_now,
  }
}
