//! [`Table`]：表格根（滚动容器 + `<table>`）。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

use super::ScrollRegion;
use super::shared::{TableDensity, table_class};

/// 用卡片取代横滚的现代风表格。列的语义和数据不随断点改变。
#[derive(Clone, Copy)]
pub enum TableReflow {
  /// 每项一行标签、一行数值，两项并排（<900px）。
  Pairs,
  /// 行标题在左，同一组多项读数在右（<480px）。
  Grouped,
}

/// 表格根：外层 `overflow-x-auto` 滚动容器（移动端列宽保不住的兜底），内层 `<table>`。
///
/// - 列多了就在 `class` 里写 `min-w-[…]`（作用在 `<table>` 上，与滚动容器配套）；
///   列放得下就不写，滚动容器没有溢出时就是普通块。
/// - `aria_label` 必填：给表格和溢出时的滚动区命名。有可见标题时复用标题词条。
/// - `borderless=true` 去掉单元格网格线（极简行列表，如训练记录）。
/// - 需要限制表格区域高度（如 `max-h-[28rem]`）时写在 `wrapper_class`（作用在滚动容器上；
///   `overflow-x-auto` 会让纵向溢出自动变为可滚动，无需再写 `overflow-auto`）。
/// - **键盘可达是默认行为**：横向或纵向溢出时自动加 `tabindex="0"` 与 `role="region"`，
///   使用 `aria_label` 命名；筛选后行数减少、内容放得下时自动退出 Tab 序。
#[component]
pub fn Table(
  #[prop(into)] aria_label: TextValue,
  #[prop(optional)] borderless: bool,
  #[prop(optional, into)] class: String,
  #[prop(optional, into)] wrapper_class: String,
  /// 密度：默认标准；行数 ≥ 15 的表用 [`TableDensity::Compact`]（判据与例外见
  /// `docs/ui/modern.md` §4.3）。
  #[prop(optional)]
  density: TableDensity,
  /// 卡片表由行布局定义单元格密度，不叠加通用表格或旧工具表的层外内距。
  #[prop(optional)]
  reflow: Option<TableReflow>,
  children: Children,
) -> impl IntoView {
  let cards = reflow
    .filter(|_| crate::kit::is_modern_at_mount())
    .map(|layout| match layout {
      TableReflow::Pairs => "pairs",
      TableReflow::Grouped => "grouped",
    });
  let (wrapper, table) = if cards.is_some() {
    // 仪器卡片表可有外边距，容器用块级自动宽度，不能叠加 w-full。
    (wrapper_class, cn(&["md-table-reflow", &class]))
  } else {
    (
      cn(&["relative w-full overflow-x-auto", &wrapper_class]),
      table_class(borderless, density, &class),
    )
  };
  view! {
    <ScrollRegion
      class=wrapper
      attr:data-slot="table-container"
      aria_label=aria_label.clone()
    >
      <table
        data-slot="table"
        data-reflow=cards
        role=cards.map(|_| "table")
        aria-label=move || aria_label.get()
        class=table
      >
        {children()}
      </table>
    </ScrollRegion>
  }
}
