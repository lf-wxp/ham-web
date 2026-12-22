//! 01 应急频带的一个读数单元：波段徽标 + 用途旗标 / 25px 数值 + 单位 / 用途整句。
//!
//! 数值与单位由 `freq_split` 从 `FREQ_GROUPS[WATCH_INDEX]` 原文拆出（不改单位）；
//! 波段与旗标来自 `FREQ_ROW_META[WATCH_INDEX]`，旗标经知识库词典翻译。

use ham_web_core::frequencies::{FREQ_GROUPS, FREQ_ROW_META, freq_split};
use leptos::prelude::*;

use super::{WATCH_INDEX, translated};

#[component]
pub(super) fn WatchCell(index: usize) -> impl IntoView {
  let (freq, usage) = FREQ_GROUPS[WATCH_INDEX].freqs[index];
  let meta = FREQ_ROW_META[WATCH_INDEX][index];
  let (value, unit) = freq_split(freq);

  view! {
    <article class="md-fr-watch-cell">
      <div class="md-fr-watch-cell-head">
        <span class="md-fr-band">{meta.band}</span>
        <span class="md-fr-flag">{translated(meta.flag)}</span>
      </div>
      <div class="md-fr-watch-read">
        <b>{value}</b>
        <i class="md-mono">{unit}</i>
      </div>
      <p class="md-fr-watch-use">{translated(usage)}</p>
    </article>
  }
}
