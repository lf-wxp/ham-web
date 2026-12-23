//! 02 台账的一行流星雨：`S1`–`S6` 与月份轨 / 名称（`h3`）+ 读法键 chip /
//! 峰值时段 / 说明。
//!
//! 名称、峰值时段与说明取自 `METEOR_SHOWERS[index]`（逐字）；编码、月份、英文缩写、
//! 读法键与金色窗口取自 `MS_SHOWER_META[index]`；`golden` 只给标注「黄金窗口」的场次。

use ham_web_core::meteor_scatter::{METEOR_SHOWERS, MS_SHOWER_META};
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn MsShowerRow(index: usize) -> impl IntoView {
  let (name, peak, note) = METEOR_SHOWERS[index];
  let meta = MS_SHOWER_META[index];
  let month = format!("{:02}", meta.month);
  let tone = meta.golden.then_some("gold");

  view! {
    <li class="md-ms-shower" data-tone=tone>
      <div class="md-ms-sh-rail">
        <span class="md-ms-sh-code md-mono">{meta.code}</span>
        <span class="md-ms-sh-month md-mono">
          {month}
          <i>{meta.month_en}</i>
        </span>
      </div>
      <div class="md-ms-sh-main">
        <div class="md-ms-sh-top">
          <h3>{translated(name)}</h3>
          <span class="md-ms-sh-key md-mono">{translated(meta.read)}</span>
        </div>
        <p class="md-ms-sh-peak md-mono">{translated(peak)}</p>
        <p class="md-ms-sh-note">{translated(note)}</p>
      </div>
    </li>
  }
}
