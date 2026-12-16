//! 当前工位的计算器主体（复用 66 个计算器组件，不改写它们）。
//!
//! 现代风只挂当前工位：切工位时整块主体替换，计算器**回到默认输入**（不保留上一台的
//! 填数；与设计方案「不写存储 / 刷新回默认」同一口径）。Smith 圆图是唯一手写外壳
//! （多一行去 `/smith` 的链接）。

use leptos::prelude::*;

use super::super::smith_chart::SmithChart;
use super::super::tool_registry::{SMITH_ID, entry_of};
use crate::i18n::t;

#[component]
pub(super) fn CalculatorBody(id: &'static str) -> impl IntoView {
  if id == SMITH_ID {
    return view! {
      <div class="md-tools-calc" data-tools-calc=id>
        <SmithChart />
        <p class="md-tools-calc-note">
          {move || t("tools.for-drag-to-position")}
          <a href="/smith" class="md-tools-calc-link">
            {move || t("tools.smith-chart-and-matching")}
          </a>
        </p>
      </div>
    }
    .into_any();
  }

  let Some(entry) = entry_of(id) else {
    leptos::logging::error!("tools page: {id} is not registered in tool_registry");
    return ().into_any();
  };
  let body = (entry.view)();
  view! {
    <div class="md-tools-calc" data-tools-calc=id>
      {body}
    </div>
  }
  .into_any()
}
