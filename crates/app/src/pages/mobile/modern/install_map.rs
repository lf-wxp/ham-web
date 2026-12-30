//! 页头整车安装图：标题行 + 车侧视 + P/C 标记 + 四格图例 + 读图注。
//!
//! 车与线路按自身宽度重绘（`mob_map_geometry` + `use_svg_width`）：原稿 380 × 210，
//! 显示高度封顶 201px，宽容器下车辆保持原尺寸居中、公路向两侧延长；标记位置按
//! `mob_pin_percent` 与车辆同一平移换算。图只画安装位置与线路走向，不标线径、
//! 保险丝安培数、功率、频率或机型；装饰 SVG 与标记 `aria-hidden`，同一信息在
//! `role="group"` 的无障碍名、四格图例与 01 / 02 卡片中以文字重复。

use ham_web_core::mobile::{MOB_INSTALL_META, MOB_PINS, MOBILE_INSTALL};
use ham_web_core::page_head_svg::{mob_map_geometry, mob_pin_percent};
use leptos::prelude::*;
use leptos::svg;

use super::labels::{map_aria_text, map_range_text};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::use_svg_width;

/// 标记的内联定位：按重绘后的 viewBox 宽高把 380 × 210 坐标换算成百分比。
fn pin_style(x: f64, y: f64, view_width: f64) -> String {
  let (left, top) = mob_pin_percent(x, y, view_width);
  format!("left:{left:.2}%;top:{top:.2}%")
}

#[component]
pub(super) fn MobMap() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| mob_map_geometry(width.get()));

  let pins = (0..MOB_PINS.len())
    .map(|index| {
      let pin = MOB_PINS[index];
      let style = move || geo.with(|g| pin_style(pin.x, pin.y, g.view_width));
      view! {
        <span class="md-mob-pin" data-tone=pin.tone style=style aria-hidden="true">
          <b class="md-mono">{pin.p}</b>
          {pin.c.map(|c| view! { <i class="md-mono">{c}</i> })}
        </span>
      }
    })
    .collect_view();

  let legend = (0..MOB_INSTALL_META.len())
    .map(|index| {
      let meta = MOB_INSTALL_META[index];
      let name = MOBILE_INSTALL[index].0;
      view! {
        <span class="md-mob-legend-cell" data-tone=meta.tone role="listitem">
          <b class="md-mono">{meta.no}</b>
          {move || kt_tracked(name)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-mob-map" role="group" aria-label=Signal::derive(map_aria_text)>
      <div class="md-mob-map-head">
        <span>{move || t("knowledge.mob-map-title")}</span>
        <span class="md-mono">{move || map_range_text()}</span>
      </div>
      <div class="md-mob-map-body">
        <div class="md-mob-map-stage">
          <svg
            node_ref=glyph
            class="md-mob-car"
            viewBox=move || geo.with(|g| g.view_box.clone())
            fill="none"
            aria-hidden="true"
            focusable="false"
            inner_html=move || geo.with(|g| g.markup.clone())
          ></svg>
          {pins}
        </div>
      </div>
      <div
        class="md-mob-legend"
        role="list"
        aria-label=move || t("knowledge.mob-legend-aria")
      >
        {legend}
      </div>
      <p class="md-mob-map-note">{move || t("knowledge.mob-map-note")}</p>
    </div>
  }
}
