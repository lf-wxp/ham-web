//! 现代风答题卡的一格：题号 + 状态（已答 / 未答 / 当前 / 标记 / 对错 / 锁定）。
//!
//! 考试抽屉、考试页右栏与每日挑战的答题卡共用这一格。按钮的类名、`aria-current`、
//! `aria-label` 与禁用规则只有这一份 —— 此前每日挑战另抄了一套，格子的无障碍名
//! 与考试答题卡分叉（「已答」对「已作答」）。
//!
//! 可见文本由调用方给：每日挑战补零成两位（`01`），考试页不补（`1`）；
//! 无障碍名统一按题号拼，不跟着可见文本变。

use leptos::prelude::*;

use crate::components::exam::cell_label;
use crate::i18n::tf;

/// 一格答题卡。`on_pick` 的收尾动作（跳题 / 关抽屉）由调用方决定。
#[component]
pub fn ModernAnswerCell(
  /// 题号（从 1 起），用于无障碍名。
  number: usize,
  /// 可见文本（每日挑战补零，考试不补）。
  #[prop(into)]
  text: String,
  #[prop(optional)] answered: bool,
  #[prop(optional)] current: bool,
  #[prop(optional)] flagged: bool,
  /// 交卷后的对错；`None` 表示还在作答中。
  #[prop(optional_no_strip)]
  verdict: Option<bool>,
  #[prop(optional)] locked: bool,
  /// 无障碍名用短词「已答 / 未答」（每日挑战，设计 §6.2）；考试答题卡与图例用长词。
  #[prop(optional)]
  short_state: bool,
  on_pick: Callback<()>,
) -> impl IntoView {
  let mut class = String::from("md-cell");
  if answered {
    class.push_str(" md-cell-answered");
  }
  if current {
    class.push_str(" md-cell-current");
  }
  if flagged {
    class.push_str(" md-cell-flagged");
  }
  match verdict {
    Some(true) => class.push_str(" md-cell-right"),
    Some(false) => class.push_str(" md-cell-wrong"),
    None => {}
  }
  if locked {
    class.push_str(" md-cell-locked");
  }
  // 名字是响应式的：切语言时 `t()` / `tf()` 要跟着重算（组件体本身不订阅 locale）。
  // 名字里带上已答 / 未答 / 标记 / 对错：状态在格子上只有颜色，读屏全靠这个名字。
  let label = move || {
    cell_label(
      tf("exam.question-number", &[&number.to_string()]),
      answered,
      flagged,
      verdict,
      short_state,
    )
  };
  view! {
    <button
      type="button"
      class=class
      // 只有当前题输出 `aria-current`：`aria-current="false"` 虽然合法，但读屏 / 快照工具
      // 会把它当成「声明了当前态」，格子一多全是噪声。
      aria-current=current.then_some("true")
      aria-label=label
      disabled=locked
      on:click=move |_| on_pick.run(())
    >
      <span class="md-cell-no">{text}</span>
      // 角标是装饰：状态已写进按钮的名字，`!` 不能再混进可见文本。
      {flagged.then(|| view! { <span class="md-cell-flag" aria-hidden="true"></span> })}
    </button>
  }
}
