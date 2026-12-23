//! 一条可用窗口：编码 chip + 原文整句 + 24 h 位置条 + 截断注记。
//!
//! 只表窗口在 24 小时轴上的位置与原文整句，不表示强度、信噪比或成功率；
//! 起点 / 终点被查询边界截断时逐条保留原文注记。

use ham_web_core::eme_plan::{utc_stamp, window_bar};
use ham_web_core::moon::Window;
use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn EmeWindowItem(kind: &'static str, now: f64, window: Window) -> impl IntoView {
  let Window {
    start_unix,
    end_unix,
    peak_el_deg,
    clipped_start,
    clipped_end,
  } = window;
  let chip = if kind == "mutual" { "A · B" } else { "A" };
  let text = tf(
    "radio.eme-window-item",
    &[
      &utc_stamp(start_unix),
      &utc_stamp(end_unix),
      &format!("{peak_el_deg:.0}"),
    ],
  );
  let bar = window_bar(start_unix, end_unix, now);
  let track = bar.map(|(from, width)| {
    let to = from + width;
    let span_style = format!("--md-eme-from:{from:.2}%;--md-eme-to:{to:.2}%");
    let start_style = format!("--md-eme-at:{from:.2}%");
    let end_style = format!("--md-eme-at:{to:.2}%");
    view! {
      <div class="md-eme-win-track" aria-hidden="true">
        <span class="md-eme-win-span" style=span_style></span>
        <i class="md-eme-win-tick" style=start_style></i>
        <i class="md-eme-win-tick" style=end_style></i>
      </div>
    }
  });

  view! {
    <li class="md-eme-window" data-kind=kind>
      <div class="md-eme-win-top">
        <span class="md-eme-win-kind md-mono">{chip}</span>
        <span class="md-eme-win-text">{text}</span>
      </div>
      {track}
      {clipped_start
        .then(|| {
          view! { <p class="md-eme-win-clip">{move || t("radio.eme-window-clip-start")}</p> }
        })}
      {clipped_end
        .then(|| {
          view! { <p class="md-eme-win-clip">{move || t("radio.eme-window-clip-end")}</p> }
        })}
    </li>
  }
}
