//! 03 区际矩阵面板：IARU 三区波段差异表（6 波段 × 3 区）+ 读法 + 脚注。
//!
//! 表头来自 `IARU_HEADERS`，行来自 `IARU_BAND_DIFFS`（<480 转按波段堆叠的波段卡：
//! 表头视觉隐藏但保留在无障碍树，`td` 的 `data-label` 作行内标签）。

use ham_web_core::coordination::{IARU_HEADERS, band_count};
use leptos::prelude::*;

use super::matrix_row::MatrixRow;
use super::{band_region_count_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::{Table, TableBody, TableHead, TableHeader, TableReflow, TableRow, TextValue};

/// 区际矩阵面板标题 id（`aria-labelledby` 指向它）。
pub(super) const MATRIX_TITLE_ID: &str = "md-co-matrix-title";

/// 面板滚动锚点与测试定位 id。
pub(super) const MATRIX_ID: &str = "md-co-matrix";

#[component]
pub(super) fn MatrixPanel() -> impl IntoView {
  let head_cells = IARU_HEADERS
    .iter()
    .map(|header| {
      view! {
        <TableHeader scope="col" attr:role="columnheader">{translated(header)}</TableHeader>
      }
    })
    .collect_view();
  let rows = (0..band_count())
    .map(|index| view! { <MatrixRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-co-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=MATRIX_TITLE_ID
      id=MATRIX_ID
      aria_labelledby=MATRIX_TITLE_ID
      title=Signal::derive(|| format!("03 {}", t("knowledge.co-matrix-panel")))
      meta=TextValue::from(Signal::derive(band_region_count_text))
    >
      <Table
        wrapper_class="md-co-matrix-wrap"
        class="md-co-matrix"
        reflow=TableReflow::Grouped
        aria_label=TextValue::i18n("knowledge.co-matrix-panel")
      >
        <TableHead attr:role="rowgroup">
          <TableRow attr:role="row">{head_cells}</TableRow>
        </TableHead>
        <TableBody attr:role="rowgroup">{rows}</TableBody>
      </Table>
      <div class="md-co-matrix-read">
        <span class="md-co-read-label md-mono">{move || t("knowledge.frq-read-label")}</span>
        <div class="md-co-read-body">
          <p>{move || t("knowledge.co-read-6m")}</p>
          <p>{move || t("knowledge.co-read-2m")}</p>
        </div>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.co-matrix-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
