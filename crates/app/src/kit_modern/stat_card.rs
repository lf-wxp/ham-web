//! 统计卡（设计板 `F.stat` / `.s9-stat`）：标签 + kicker + 大号读数 + 一条装饰波形。
//!
//! 与 `ui::Stat`（最小的「大数字 + 标签」统计格）分工：这里是设计板 OVERVIEW 面板里的读数卡，
//! 多一行等宽 kicker（右上角的机器标签）与一条装饰波形。波形是固定的纹理、不是历史序列
//! （`aria-hidden`），数值本身才是读数 —— 题库浏览「题库概览」的四格用它。
//! 波形按 SVG 自身宽高比重绘（几何在 `ham_web_core::page_head_svg::stat_spark_geometry`），
//! 不再用 `preserveAspectRatio="none"` 把折线横向压扁。

use ham_web_core::page_head_svg::stat_spark_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::kit_modern::use_svg_size;
use crate::ui::TextValue;

/// 一张读数卡。`value` 为 `None` 时显示占位符 `—`（数据未到）。
#[component]
pub fn ModernStatCard(
  #[prop(into)] value: Signal<Option<usize>>,
  /// 主标签（「题目总数」这类）。
  #[prop(into)]
  label: Signal<String>,
  /// 右上角的机器标签（设计板的 `extra`，如 `QUESTIONS` / `A·B·C`）。
  #[prop(optional, into)]
  kicker: Option<TextValue>,
  /// 复合读数（如题库分布的 `5·3·1`）：给了就直接显示它，不参与数字滚动。
  /// 与 `value` 二选一 —— 传了 `value_text` 时 `value` 只当占位（可以传 `None`）。
  #[prop(optional, into)]
  value_text: Option<Signal<String>>,
) -> impl IntoView {
  let numeric = Signal::derive(move || value.get().unwrap_or(0));
  let display = crate::motion::use_count_up(numeric, true);
  let spark = NodeRef::<svg::Svg>::new();
  let (spark_width, spark_height) = use_svg_size(spark);
  let spark_geo = Memo::new(move |_| stat_spark_geometry(spark_width.get(), spark_height.get()));
  view! {
    <div class="md-stat-card">
      <div class="md-stat-card-head">
        <span class="md-label">{move || label.get()}</span>
        {kicker
          .map(|k| {
            view! { <span class="md-stat-card-kicker md-label">{move || k.get()}</span> }
          })}
      </div>
      <span class="md-stat-card-value">
        {move || {
          if let Some(text) = value_text.as_ref() {
            return text.get();
          }
          value
            .get()
            .map_or_else(|| "—".to_owned(), |_| display.get().to_string())
        }}
      </span>
      // 设计板的 `.s9-stat-spark`：固定折线，纯装饰（不做「假装有历史数据」的暗示 ——
      // 它是版式纹理，读屏与对比度规则都不参与）。
      <svg
        class="md-stat-card-spark"
        viewBox=move || spark_geo.with(|g| g.view_box.clone())
        aria-hidden="true"
        node_ref=spark
      >
        <path
          d=move || spark_geo.with(|g| g.path.clone())
          fill="none"
          stroke="var(--md-blue)"
          stroke-width="1"
          vector-effect="non-scaling-stroke"
        ></path>
      </svg>
    </div>
  }
}
