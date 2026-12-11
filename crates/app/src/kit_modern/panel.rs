//! 仪器面板（设计板 `F.panel` / `.s9-panel`）：标题行 + 正文。
//!
//! 与 `SectionCard` 的分工：`SectionCard` 是内容页的通用卡片（标题 17px、无副标题槽位）；
//! 这里是**工作台里的仪器分区** —— 13px 标题、右侧 meta（口径 / 数量）、右侧动作槽，
//! 标题行下方一条分隔线。读数面板、图表面板、表格面板都用它，
//! 免得每种面板各写一套「标题 + 说明 + 按钮」的排版。
//!
//! 面板本身不自带内距（`md-panel-flush`），标题行与正文各自 10/14 与 14 的内距：
//! 这样正文里的表格 / 图表可以贴住面板内沿，而标题行保持一条完整的横向分隔线。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

/// 仪器面板：标题 + 右侧 meta + 可选动作 + 正文。
#[component]
pub fn ModernPanel(
  /// 面板标题（13px / 600）。
  #[prop(into)]
  title: TextValue,
  /// 标题右侧的小字（数量、口径、数据来源）。
  #[prop(optional, into)]
  meta: Option<TextValue>,
  /// 标题行右侧的动作区（添加、展开、收起）。
  #[prop(optional)]
  actions: Option<ViewFn>,
  /// 页内锚点（求解条的跳转 Chip 用它定位）。
  #[prop(optional, into)]
  id: Option<String>,
  /// 正文贴边（列表 / 表格自己带内距）：只去掉 `.md-panel-body` 的 14px 内距。
  #[prop(optional)]
  flush: bool,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  view! {
    <section id=id class=cn(&["md-panel md-panel-flush", &class])>
      <div class="md-panel-head">
        <h3 class="md-panel-head-title">{move || title.get()}</h3>
        {meta
          .map(|m| {
            view! { <span class="md-label md-panel-head-meta">{move || m.get()}</span> }
          })}
        {actions
          .map(|a| {
            view! { <div class="md-panel-head-actions">{a.run()}</div> }
          })}
      </div>
      <div class="md-panel-body" data-flush=flush.then_some("true")>{children()}</div>
    </section>
  }
}
