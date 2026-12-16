//! 最近 14 天作答柱图的共用文案：逐柱 tooltip（首页计划卡与现代备考日历共用）。

use leptos::prelude::*;

use crate::i18n::tp;

/// 单根柱的 tooltip 文案（`MM-DD：N 题（新题 M）`）；日期取 `YYYY-MM-DD` 的 `MM-DD`。
pub(crate) fn bar_tooltip(day: &str, answered: u32, new: u32) -> Signal<String> {
  let mmdd = day.get(5..).unwrap_or(day).to_owned();
  Signal::derive(move || {
    tp(
      "common.questions-new",
      answered,
      &[&mmdd, &answered.to_string(), &new.to_string()],
    )
  })
}
