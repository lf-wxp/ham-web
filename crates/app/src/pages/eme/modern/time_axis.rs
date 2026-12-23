use leptos::prelude::*;

/// 剖面与窗口条均从查询时刻起算，用相对小时区分今天和次日的同一时刻。
#[component]
pub(super) fn TimeAxis(class: &'static str) -> impl IntoView {
  view! {
    <div class=class aria-hidden="true">
      <span>"+0h"</span>
      <span>"+6h"</span>
      <span>"+12h"</span>
      <span>"+18h"</span>
      <span>"+24h"</span>
    </div>
  }
}
