//! 读数行：标签在左、等宽数值在右，行间一条虚线分隔。
//!
//! 「今日战绩」与结算右栏的「今日打卡」共用这一份行样式，避免两处各写一遍
//! 标签 / 数值对齐与分隔线。

use leptos::prelude::*;

/// 一组读数行（标签 + 数值）。数值已在调用方翻译 / 拼接完毕。
#[component]
pub(super) fn StatRows(#[prop(into)] rows: Signal<Vec<(String, String)>>) -> impl IntoView {
  view! {
    <div class="md-daily-record">
      {move || {
        rows
          .get()
          .into_iter()
          .map(|(label, value)| {
            view! {
              <div class="md-daily-record-row">
                <span class="md-label">{label}</span>
                <b>{value}</b>
              </div>
            }
          })
          .collect_view()
      }}
    </div>
  }
}
