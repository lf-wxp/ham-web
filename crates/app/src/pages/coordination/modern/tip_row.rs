//! 要点与边界面板的一条操作提醒：两位序号 + 正文。
//!
//! 第 `index` 条正文来自 `COORDINATION_TIPS[index]`（经知识库词典）；边界条不在此列。

use ham_web_core::coordination::COORDINATION_TIPS;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn TipRow(index: usize) -> impl IntoView {
  let text = COORDINATION_TIPS[index];
  let no = format!("{:02}", index + 1);

  view! {
    <li class="md-co-tip">
      <span class="md-co-tip-no md-mono">{no}</span>
      <p>{translated(text)}</p>
    </li>
  }
}
