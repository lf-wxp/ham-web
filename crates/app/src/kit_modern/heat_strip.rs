//! 活动热力图（按列分档的色块矩阵）：每列一个时间单位，行是强度。
//!
//! 首页的学习记录用它画「最近 28 天 × 5 档」的信号瀑布：列高 = 当天强度，
//! 同一列的格子共用当天的档位色。设计稿（`docs/design/modern/s9` 的 `F.waterfall`）
//! 是 28 列 × 5 行的小格矩阵，这里保留那个视觉，但每一列都来自真实的每日作答量。
//!
//! 纯 CSS 着色，不上 Canvas：一组静态快照不值得开渲染循环。

use leptos::prelude::*;

/// 一列一档的色块矩阵。
#[component]
pub fn ModernHeatStrip(
  /// 每一列的强度（0 表示这一列全灭，1..=rows 表示从底部亮起几格）。
  levels: Vec<u8>,
  /// 行数，也是强度的上限。
  #[prop(default = 5)]
  rows: u8,
  /// 整图的无障碍名称（读屏不逐格念）。
  #[prop(into)]
  aria_label: Signal<String>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  // 超过行数的强度按上限算：否则会输出样式里没有对应档位的 `data-level`。
  // 先把矩阵算成「行 → 每列是否点亮」的普通数据：视图里不再借用外部 Vec，
  // 也避免在嵌套闭包里重复读同一个信号。
  let grid: Vec<Vec<u8>> = (1..=rows)
    .rev()
    .map(|row| {
      levels
        .iter()
        .map(|lv| if *lv >= row { (*lv).min(rows) } else { 0 })
        .collect()
    })
    .collect();

  view! {
    <div
      class=crate::cn::cn(&["md-heat-strip", &class])
      role="img"
      aria-label=move || aria_label.get()
    >
      {grid
        .into_iter()
        .map(|row| {
          view! {
            <div class="md-heat-strip-row">
              {row
                .into_iter()
                .map(|lv| {
                  view! {
                    <span class="md-heat-strip-cell" data-level=lv.to_string()></span>
                  }
                })
                .collect_view()}
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
