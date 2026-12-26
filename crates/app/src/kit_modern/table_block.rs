//! 面板内的表格块（设计板 `tableBlock()`）：小标题行（右侧 meta）+ 紧凑表。
//!
//! 速查页里「换算 / 功率 / 发射类别构成」这类**同一张面板里的第二张表**都用它：
//! 小标题与面板标题同族但小一档（`.md-label`），表格本身走 `ui::Table` 的紧凑档，
//! 因此表头字形、行高与全站其他表完全一致。
//!
//! 表头传词条 key 而不是成品文案：`t()` 读语言信号，得在渲染闭包里调用。
//! 滚动容器带 `.md-table-fit`：表格宽度贴合面板，长词在单元格内折行，不设 520px 列宽下限 ——
//! 速查页宁可折行也不要横向滚动条（`overflow-x: auto` 只给极长的公式串兜底）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Table, TableBody, TableDensity, TableHead, TableHeader, TableRow};

#[component]
pub fn ModernTableBlock(
  /// 表格的可见标题，同时是它的无障碍名。
  #[prop(into)]
  label: Signal<String>,
  /// 标题行右侧的 meta（行数 / 口径）。
  #[prop(optional, into)]
  meta: Option<Signal<String>>,
  /// 表头的词条 key（调用方给 `"exam.…"` 这类键）。
  #[prop(into)]
  headers: Vec<&'static str>,
  /// 单元格垂直居中：读数 / 进度类表格（每一格都是单行）传 `true`；带长备注的表格保持默认顶对齐。
  #[prop(optional)]
  middle: bool,
  /// 并排双表 / 卡片内小表：留在正文内距里，不按面板主表贴到左右内沿。
  #[prop(optional)]
  inset: bool,
  /// `<tbody>` 里的行。
  children: Children,
) -> impl IntoView {
  // 标题同时要进表格的无障碍名，复制一份 `Signal`（`Signal` 是 Copy）。
  let table_name = label;
  view! {
    <div class="md-table-block" data-inset=inset.then_some("true")>
      <div class="md-table-block-head">
        <span class="md-label">{move || label.get()}</span>
        {meta.map(|m| view! { <span class="md-label md-card-meta">{move || m.get()}</span> })}
      </div>
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        class=if middle { "md-table-middle" } else { "" }
        aria_label=Signal::derive(move || table_name.get())
      >
        <TableHead>
          <TableRow>
            {headers
              .into_iter()
              .map(|h| view! { <TableHeader>{move || t(h)}</TableHeader> })
              .collect_view()}
          </TableRow>
        </TableHead>
        <TableBody>{children()}</TableBody>
      </Table>
    </div>
  }
}
