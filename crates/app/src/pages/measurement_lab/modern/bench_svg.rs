//! 页头实验台小图：360×188，按 SVG 自身宽度重绘（显示高度封顶 187px）。
//!
//! 几何在 `ham_web_core::page_head_svg::mlab_bench_geometry`：TX 与驻波表固定，
//! 天线锚右，表到天线之间接线 / 线圈 / 标签随宽度展开；方框、表盘、天线杆、箭头与
//! 文字保持原尺寸。图内两处读数（表头 `SWR`、线圈 `L … dB`）由本组件从 core 常量按
//! 当前语言格式化（西语逗号小数），不在 core 里写死。

use ham_web_core::meters::{MEASUREMENT_LAB_LOSS_DEFAULT_DB, MEASUREMENT_LAB_METER_SWR};
use ham_web_core::page_head_svg::{MlabBenchLabels, mlab_bench_geometry};
use leptos::prelude::*;
use leptos::svg;

use super::labels::{bench_aria_text, dec};
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn MlabBenchSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| {
    let meter = dec(MEASUREMENT_LAB_METER_SWR);
    let loss = dec(MEASUREMENT_LAB_LOSS_DEFAULT_DB);
    mlab_bench_geometry(
      width.get(),
      &MlabBenchLabels {
        meter: &meter,
        loss: &loss,
      },
    )
  });

  view! {
    <svg
      class="md-mlab-bench-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      fill="none"
      role="img"
      aria-label=bench_aria_text
      focusable="false"
      inner_html=move || geo.with(|g| g.markup.clone())
    ></svg>
  }
}
