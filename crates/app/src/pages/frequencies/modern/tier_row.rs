//! 频道台的一条频点行：波段徽标 + 等宽数值 / 单位 + 用途整句 + 用途旗标。
//!
//! 频率与用途取自 `FREQ_GROUPS[group].freqs[row]`；数值与单位由 `freq_split` 拆出；
//! 波段与旗标来自 `FREQ_ROW_META[group][row]`（旗标经知识库词典翻译）。

use ham_web_core::frequencies::{FREQ_GROUPS, FREQ_ROW_META, freq_split};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn TierRow(group: usize, row: usize) -> impl IntoView {
  let (freq, usage) = FREQ_GROUPS[group].freqs[row];
  let meta = FREQ_ROW_META[group][row];
  let (value, unit) = freq_split(freq);

  view! {
    <div class="md-fr-row">
      <span class="md-fr-band">{meta.band}</span>
      <span class="md-fr-freq">
        <b>{value}</b>
        <i class="md-mono">{unit}</i>
      </span>
      <span class="md-fr-use">{translated(usage)}</span>
      <span class="md-fr-flag">{translated(meta.flag)}</span>
    </div>
  }
}
