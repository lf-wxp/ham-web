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

use super::ModernPanelBody;
use crate::cn::cn;
use crate::components::common::HeadingTag;
use crate::ui::TextValue;

/// 面板标题用的标签（兼容别名，定义在 [`HeadingTag`]）。
///
/// 默认 `H3`；本页顶级分区（判断台 / 完成态）用 `H2`；标题会排在章 / 组 `h2` **之前**时用 `P`，
/// 避免目录 / 索引把大纲跳级。
pub type PanelTitleTag = HeadingTag;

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
  /// 可被脚本聚焦（页内锚点跳转的目标面板）：通常传 `"-1"`。
  #[prop(optional, into)]
  tabindex: Option<&'static str>,
  /// 以面板标题作为区域名的 `aria-labelledby` 引用（传「标题的 id」）。
  #[prop(optional, into)]
  aria_labelledby: Option<String>,
  /// 区域名与可见标题不同时传入（听题页题面沿用「当前题目」）。空串不渲染。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  /// 标题元素的 id（`<nav aria-labelledby="…">` 这类跨元素引用用）。
  #[prop(optional, into)]
  title_id: Option<String>,
  /// 标题标签。见 [`PanelTitleTag`]。
  #[prop(optional, default = PanelTitleTag::H3)]
  title_tag: PanelTitleTag,
  /// 标题是否可被脚本聚焦（完成态把焦点送到标题时传 `"-1"`）。
  #[prop(optional, into)]
  title_tabindex: Option<&'static str>,
  /// 正文默认四向等距。仅全宽列表、表格等自带内距的内容用 `flush` 去掉四边留白；
  /// 它们的读图提示用 `ModernPanelFoot`，不依靠末块或脚注是否存在调整面板。
  #[prop(optional)]
  flush: bool,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let title_node = match title_tag {
    PanelTitleTag::H2 => view! {
      <h2 id=title_id.clone() class="md-panel-head-title" tabindex=title_tabindex>
        {move || title.get()}
      </h2>
    }
    .into_any(),
    PanelTitleTag::H3 => view! {
      <h3 id=title_id.clone() class="md-panel-head-title" tabindex=title_tabindex>
        {move || title.get()}
      </h3>
    }
    .into_any(),
    PanelTitleTag::P => view! {
      <p id=title_id class="md-panel-head-title" tabindex=title_tabindex>
        {move || title.get()}
      </p>
    }
    .into_any(),
  };

  let aria_name = aria_label;
  view! {
    <section
      id=id
      class=cn(&["md-panel md-panel-flush", &class])
      tabindex=tabindex
      aria-labelledby=aria_labelledby
      aria-label=move || {
        aria_name.as_ref().and_then(|name| {
          let text = name.get();
          (!text.is_empty()).then_some(text)
        })
      }
    >
      <div class="md-panel-head">
        {title_node}
        {meta
          .map(|m| {
            view! { <span class="md-label md-panel-head-meta">{move || m.get()}</span> }
          })}
        {actions
          .map(|a| {
            view! { <div class="md-panel-head-actions">{a.run()}</div> }
          })}
      </div>
      <ModernPanelBody flush=flush children=children />
    </section>
  }
}
