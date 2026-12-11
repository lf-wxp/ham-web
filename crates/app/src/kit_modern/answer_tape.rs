//! 全卷判读带（设计板 `.s9-review-tape`）：按题序把每一题画成一格状态色块。
//!
//! 与 `ModernVerdictStrip` 的分工：那个是一排带符号（✓ / ✗ / —）的结论格，用于结算与
//! 复盘索引；这里是一块**只读的状态矩阵**，格子更小、不带符号，用于「错题在整卷上的
//! 分布」这种一眼扫过去的读数。它是数据图形，不可点、不进 Tab 链，整块用一句
//! `aria-label` 汇总（颜色不单独承载语义）。
//!
//! 格子随容器宽度自动换行（`auto-fill`），窄屏多几行、不出现横向滚动；不挂每帧计算，
//! 也没有扫描 / 闪烁这类循环动画。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

use super::Verdict;

/// 全卷判读带。
#[component]
pub fn ModernAnswerTape(
  /// 按题序的逐题结论。
  verdicts: Vec<Verdict>,
  /// 整块的无障碍名（含题数与三态计数的一句话汇总）。
  #[prop(into)]
  label: TextValue,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  // 列数上限按断点取设计板的三档（45 / 30 / 18）；格子最大 26px，宽屏多出来的
  // 空间留在右侧，不把 24 题拉成一排 40px 的大方块（S9 `.s9-review-tape` 同法）。
  let count = verdicts.len().max(1);
  let cols_lg = count.min(45);
  let cols_md = count.min(30);
  let cols_sm = count.min(18);
  let style = format!("--tape-cols-lg:{cols_lg};--tape-cols-md:{cols_md};--tape-cols-sm:{cols_sm}");
  view! {
    <div
      class=cn(&["md-tape", &class])
      style=style
      role="img"
      aria-label=move || label.get()
    >
      {verdicts
        .into_iter()
        .map(|v| {
          view! { <i class="md-tape-cell" data-state=v.slug() aria-hidden="true"></i> }
        })
        .collect_view()}
    </div>
  }
}
