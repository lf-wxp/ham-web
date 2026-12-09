//! 图表舞台（设计板 `.s9-nec-chart` / `.s9-nec-stage`）：内凹屏底 + 24px 工程网格。
//!
//! 方向图、扫频、NVIS、几何画布、三维图共用这一层外壳：描边、圆角、
//! `--md-screen-bg` 底色与 24px 网格只在 `.md-chart-stage` 里写一次，
//! 图内只关心坐标与曲线。
//!
//! `scroll` 给宽图（扫频 640、NVIS 560）：窄屏保留绘制宽度、允许横向滚动，
//! 不把刻度缩到读不出来；滚动容器在有溢出时由 `ui::Table` 同款口径变成可聚焦区域，
//! 这里直接给 `role="region"` + `tabindex="0"` + 名称，键盘用户始终能滚。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

/// 图表舞台。
#[component]
pub fn ModernChartStage(
  /// 舞台的无障碍名称（只在 `scroll` 时挂到外层区域上；图本身另有 `role="img"` 名称）。
  #[prop(into)]
  aria_label: TextValue,
  /// 宽图：允许横向滚动并让外层可聚焦。
  #[prop(optional)]
  scroll: bool,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  view! {
    <div
      class=cn(&["md-chart-stage", &class])
      data-scroll=scroll.to_string()
      role=scroll.then_some("region")
      tabindex=scroll.then_some("0")
      aria-label=move || scroll.then(|| aria_label.get())
    >
      {children()}
    </div>
  }
}
