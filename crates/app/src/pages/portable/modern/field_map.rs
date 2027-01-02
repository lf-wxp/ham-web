//! 野外设台图：标题行 + 山脊 / 松树 / 保护区 / 帐篷 / 电台桌 / 天线 / 电池场景 +
//! A1–A3 / L 四枚标记 + 四格图例 + 读图注。
//!
//! 场景按自身宽度重绘（`por_map_geometry` + `use_svg_width`）：原稿 380 × 240，
//! 显示高度封顶 229px，宽容器下山脊与地面横向展开、营地在中间、树组贴右缘；标记位置按
//! `por_pin_percent` 用同一组锚点换算。图只画设台场地与查询台位置，不标海拔、积分、频点、
//! 机型或真实坐标；装饰 SVG 与标记 `aria-hidden`，同一信息在 `role="group"` 的无障碍名、
//! 四格图例与 01 / 02 卡片中以文字重复。

use ham_web_core::page_head_svg::{por_map_geometry, por_pin_percent};
use ham_web_core::portable::{PORTABLE_PINS, PORTABLE_PROGRAM_META, PORTABLE_PROGRAMS};
use leptos::prelude::*;
use leptos::svg;

use super::labels::{map_aria_text, map_range_text};
use crate::i18n::t;
use crate::kit_modern::use_svg_width;

/// 标记的内联定位：按重绘后的 viewBox 宽度把 380 × 240 坐标换算成百分比。
fn pin_style(index: usize, view_width: f64) -> String {
  let (left, top) = por_pin_percent(index, view_width);
  format!("left:{left:.2}%;top:{top:.2}%")
}

#[component]
pub(super) fn PortableMap() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| por_map_geometry(width.get()));

  let pins = (0..PORTABLE_PINS.len())
    .map(|index| {
      let pin = PORTABLE_PINS[index];
      let style = move || geo.with(|g| pin_style(index, g.view_width));
      view! {
        <span class="md-por-pin" data-tone=pin.tone style=style aria-hidden="true">
          <b class="md-mono">{pin.p}</b>
        </span>
      }
    })
    .collect_view();

  let program_legend = (0..PORTABLE_PROGRAM_META.len())
    .map(|index| {
      let meta = PORTABLE_PROGRAM_META[index];
      let code = PORTABLE_PROGRAMS[index].0;
      view! {
        <span class="md-por-legend-cell" data-tone=meta.tone role="listitem">
          <b class="md-mono">{meta.no}</b>
          {code}
        </span>
      }
    })
    .collect_view();
  let lookup_pin = PORTABLE_PINS[PORTABLE_PINS.len() - 1].p;

  view! {
    <div class="md-por-map" role="group" aria-label=Signal::derive(map_aria_text)>
      <div class="md-por-map-head">
        <span>{move || t("knowledge.por-map-title")}</span>
        <span class="md-mono">{move || map_range_text()}</span>
      </div>
      <div class="md-por-map-body">
        <div class="md-por-map-stage">
          <svg
            node_ref=glyph
            class="md-por-scene"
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
        class="md-por-legend"
        role="list"
        aria-label=move || t("knowledge.por-map-legend-aria")
      >
        {program_legend}
        <span class="md-por-legend-cell" data-tone="accent" role="listitem">
          <b class="md-mono">{lookup_pin}</b>
          {move || t("knowledge.por-legend-lookup")}
        </span>
      </div>
      <p class="md-por-map-note">{move || t("knowledge.por-map-note")}</p>
    </div>
  }
}
