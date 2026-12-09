//! 工作台分区头（设计板 `.s9-nec-sec`）：`A / GEOMETRY` + 中文标题 + 右侧口径。
//!
//! 一个页面被拆成「建模 / 结果 / 分析 / 存档」几段时，段与段之间靠这一行分隔：
//! 眉标走行动色（唯一的章节编号），标题是 17px 展示体，右侧是这一段的阅读提示。
//! 与 `ModernPanel` 的标题行不同：那是面板内部的一层，这是页面层级的段落标记。
//!
//! 窄屏把右侧提示折到第二行左对齐 —— 长译文（西语的「Preset → parámetros → …」）
//! 在 320px 上无法与标题并排。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 分区头：眉标 + 标题 + 右侧提示。
#[component]
pub fn ModernSectionHead(
  /// 英文眉标（`A / GEOMETRY`），行动色等宽小字。
  #[prop(into)]
  kicker: TextValue,
  /// 中文标题。
  #[prop(into)]
  title: TextValue,
  /// 右侧的阅读提示（这一段里有什么）。
  #[prop(optional, into)]
  note: Option<TextValue>,
) -> impl IntoView {
  view! {
    <div class="md-workbench-sec">
      <span class="md-label md-accent-label">{move || kicker.get()}</span>
      <h2 class="md-workbench-title">{move || title.get()}</h2>
      {note
        .map(|n| {
          view! { <span class="md-label md-workbench-sec-note">{move || n.get()}</span> }
        })}
    </div>
  }
}
