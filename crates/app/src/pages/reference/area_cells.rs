//! 分区矩阵（设计板 `.s9-ref-areas`）：十块，一块 = 地图上的一个分区。
//!
//! 产品页画的是按省着色的中国地图（几何来自 `cn-provinces.bin`），这里用十块代替地图形状：
//! 底色与描边取该区色相（`core::reference::call_area_color`，与地图同源），点一块 = 在地图上
//! 点中该省的任一省份；选中态由 `aria-pressed` 表达，再点一次由调用方取消。
//!
//! 列宽在 CSS 里按设计板降档（≥720 五列 / <720 三列 / <480 两列），这里不写断点。

use ham_web_core::reference::{CALL_AREAS, call_area_color};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AreaCells(
  /// 当前选中的分区号；`None` 表示不分分区（全部同色）。
  #[prop(into)]
  selected: Signal<Option<String>>,
  /// 点一块回传它的分区号（选中 / 取消由调用方决定）。
  #[prop(into)]
  on_select: Callback<String>,
) -> impl IntoView {
  // 十块只渲染一次：选中态只改 `aria-pressed`。若把 `selected` 读在外层闭包里，每点一下都会
  // 销毁重建整排按钮，键盘焦点掉回 `body`、读屏把整组重读一遍。
  view! {
    <div
      class="md-area-grid"
      role="group"
      aria-label=move || t("exam.reference-areas-cells")
    >
      {CALL_AREAS
        .iter()
        .map(|area| {
          let digit = area.digit;
          // 色相与地图、胶囊里的色点同源；只画描边与浅底，文字仍用正文色。
          let color = call_area_color(digit);
          view! {
            <button
              type="button"
              class="md-area-cell"
              aria-pressed=move || selected.with(|s| s.as_deref() == Some(digit)).to_string()
              style=format!("--area-color: {color}")
              on:click=move |_| on_select.run(digit.to_owned())
            >
              <span class="md-area-digit">{digit}</span>
              <span class="md-area-name">{move || kt_tracked(area.regions)}</span>
            </button>
          }
        })
        .collect_view()}
    </div>
  }
}
