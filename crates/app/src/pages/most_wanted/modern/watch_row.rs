//! 猎取清单一行：勾选框 + 前缀 + 实体名 +「日志」标记 + 三格热度 / 档名。
//!
//! 已通联 = 手动勾选 ∪ 通联日志识别；日志命中的行自动勾选并带「日志」标记。
//! 日志独占行（只有日志命中、没有手动记录）不可取消，勾选框置为 disabled 并保持已勾选的
//! 普通观感；手动 + 日志重叠行可取消，取消只清手动记录，日志来源仍在。

use ham_web_core::most_wanted::{WANTED_ENTITIES, wanted_level};
use leptos::prelude::*;

use super::labels::checkbox_aria_text;
use super::meter::RareMeter;
use super::watch_panel::STORAGE_KEY;
use super::watch_state::WatchState;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::Checkbox;
use crate::util::storage;

#[component]
pub(super) fn RareWatchRow(index: usize, state: WatchState) -> impl IntoView {
  let (prefix, name, level) = WANTED_ENTITIES
    .get(index)
    .copied()
    .unwrap_or(WANTED_ENTITIES[0]);
  let meta = wanted_level(level);
  let is_manual = Signal::derive(move || {
    state
      .manual
      .with(|manual| manual.iter().any(|p| p == prefix))
  });
  let is_log = Signal::derive(move || state.logged.with(|logged| logged.contains(prefix)));
  let is_done = Signal::derive(move || is_manual.get() || is_log.get());
  // 日志独占行无法靠取消勾选清掉日志来源，置为 disabled（样式保持普通已勾选观感）。
  let disabled = Signal::derive(move || is_log.get() && !is_manual.get());
  let aria = Signal::derive(move || {
    checkbox_aria_text(&kt_tracked(name), prefix, is_done.get(), is_log.get())
  });

  let on_toggle = Callback::new(move |_checked: bool| {
    // 兜底：日志独占行不写手动记录（来源不变，手动计数也不该 +1）。
    let manual_now = state
      .manual
      .with_untracked(|manual| manual.iter().any(|p| p == prefix));
    if is_log.get_untracked() && !manual_now {
      return;
    }
    let mut next = state.manual.get_untracked();
    if let Some(pos) = next.iter().position(|p| p == prefix) {
      next.remove(pos);
    } else {
      next.push(prefix.to_owned());
    }
    storage::set_json(STORAGE_KEY, &next);
    state.manual.set(next);
  });

  view! {
    <div
      class="md-rare-row"
      data-tone=meta.tone
      data-done=move || if is_done.get() { "1" } else { "0" }
      data-log=move || if is_log.get() { "1" } else { "0" }
    >
      <Checkbox
        checked=is_done
        on_change=on_toggle
        disabled=disabled
        aria_label=aria
      />
      <span class="md-rare-prefix md-mono">{prefix}</span>
      <span class="md-rare-name">{move || kt_tracked(name)}</span>
      {move || {
        if is_log.get() {
          view! {
            <span class="md-rare-logflag md-mono">{move || t("radio.log")}</span>
          }
            .into_any()
        } else {
          view! { <span class="md-rare-logflag" aria-hidden="true"></span> }.into_any()
        }
      }}
      <span class="md-rare-level">
        <RareMeter meter=meta.meter />
        <span>{move || kt_tracked(level)}</span>
      </span>
    </div>
  }
}
