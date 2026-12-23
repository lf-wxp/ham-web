//! 02 年历的 12 月标尺：12 个等宽月份格 + 6 枚峰值标记（`S1`–`S6`）。
//!
//! 标号按 `(month - .5) / 12` 落点，交替两档高度（15 / 26px 竖线）避免 4 / 5 月两个
//! 相邻标号重叠；英仙座（`golden`）的「黄金窗口」用金线，其余用默认灰线。
//! 标尺只表示月份，不表示具体日期与 ZHR 高低；装饰图形 `aria-hidden`。

use ham_web_core::meteor_scatter::MS_SHOWER_META;
use leptos::prelude::*;

const MONTHS: u8 = 12;

#[component]
pub(super) fn MsYearBand() -> impl IntoView {
  let marks = MS_SHOWER_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let row = if index % 2 == 0 { "0" } else { "1" };
      let tone = meta.golden.then_some("gold");
      view! {
        <span
          class="md-ms-year-mark"
          data-row=row
          data-tone=tone
          style=format!("--m:{}", meta.month)
        >
          <b class="md-mono">{meta.code}</b>
          <i></i>
        </span>
      }
    })
    .collect_view();
  let axis = (0..MONTHS).map(|_| view! { <span></span> }).collect_view();
  let months = (1..=MONTHS)
    .map(|month| view! { <span class="md-mono">{month}</span> })
    .collect_view();

  view! {
    <div class="md-ms-year-band" aria-hidden="true">
      <div class="md-ms-year-marks">{marks}</div>
      <div class="md-ms-year-axis">{axis}</div>
      <div class="md-ms-year-months">{months}</div>
    </div>
  }
}
