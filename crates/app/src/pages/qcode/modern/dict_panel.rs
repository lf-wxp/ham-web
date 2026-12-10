//! 一组词典面板：组头（序号 / 组名 / 提示 / 本组当前条数）+ 双栏行式词条。
//!
//! `data-all` 挂在列表根上（一个信号），「全部」视图里常用项画 6px 橙点；
//! 「常用」视图里整列都是常用项，逐行画点只是噪声，由 CSS 一并收起。

use ham_web_core::glossary::GlossaryEntry;
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{t, tp};

use super::entry_row::SlangRow;

/// 一组简语词条。
#[component]
pub(super) fn DictPanel(
  /// 页内锚点（查询条的跳转胶囊指向它）。
  id: &'static str,
  /// 组序号（`01` / `02` / `03`）。
  index: &'static str,
  /// 组名与提示的界面词条 key。
  title_key: &'static str,
  hint_key: &'static str,
  entries: &'static [GlossaryEntry],
  /// 本组当前筛选结果（词条下标，保持词表顺序）。
  list: Memo<Vec<usize>>,
  common_only: RwSignal<bool>,
) -> impl IntoView {
  let count = Signal::derive(move || list.with(Vec::len));
  let empty = Memo::new(move |_| list.with(Vec::is_empty));
  // 组标题的 id 同时给 `<section>` 做无障碍名（设计板 §6.2 的 aria-labelledby 契约）。
  let title_id = format!("{id}-title");
  view! {
    // `tabindex="-1"`：页内跳转（`QueryBar::jump`）在滚动后把焦点交给这一组，
    // 读屏与键盘用户才知道已经跳到哪一组；它不进 Tab 序。
    <section class="md-qcode-group" id=id aria-labelledby=title_id.clone() tabindex="-1">
      <div class="md-panel md-panel-flush md-qcode-group-panel">
        <div class="md-qcode-group-head">
          <span class="md-qcode-group-index">{index}</span>
          <div class="md-qcode-group-title">
            <h2 id=title_id.clone()>{move || t(title_key)}</h2>
            <p>{move || t(hint_key)}</p>
          </div>
          <span class="md-qcode-group-count">
            <b>{move || count.get()}</b>
            <span>{move || tp("knowledge.qcode-entry-unit", count.get(), &[])}</span>
          </span>
        </div>

        {move || {
          if empty.get() {
            view! {
              <EmptyState
                plain=true
                title=Signal::derive(move || t("knowledge.no-matching-codes"))
              />
            }
              .into_any()
          } else {
            view! {
              <dl class="md-qcode-list" data-all=move || (!common_only.get()).to_string()>
                <For
                  each=move || list.with(|v| v.clone())
                  key=|i| *i
                  children=move |i| view! { <SlangRow entry=&entries[i] /> }
                />
              </dl>
            }
              .into_any()
          }
        }}
      </div>
    </section>
  }
}
