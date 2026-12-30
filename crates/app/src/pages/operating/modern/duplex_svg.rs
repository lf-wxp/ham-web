//! 中继台上下行示意：你的电台 → 上行（蓝）→ 中继台 → 下行（绿）→ 你的收听，
//! 中间金色括号标「频差」，底部金色胶囊「亚音（CTCSS）」。
//!
//! 只复述原文第 1 条（上行 / 下行 / 频差）与第 2 条（亚音 CTCSS）的关系：
//! 不标具体频率、不标亚音频率，也不画中继台的设备结构。示意图按自身宽度横向重绘
//! （几何在 `ham_web_core::page_head_svg::op_duplex_geometry`，走 `use_svg_width`）：
//! 原稿 320 × 190，显示高度封顶 203px，两端方框保持 84 × 76 原尺寸贴住两端，箭头、
//! 频差括号与居中标签随容器宽度展开；不拉伸字形与方框。亚音胶囊宽 176 居中（按最长
//! 西语译文留白，见 `OP_DUPLEX_TONE_WIDTH`）。整图 `role="img"` + 三语 `aria-label`；
//! 箭头与括号是装饰。

use ham_web_core::page_head_svg::op_duplex_geometry;
use leptos::prelude::*;
use leptos::svg;

use crate::i18n::t;
use crate::kit_modern::use_svg_width;

#[component]
pub(super) fn OpDuplexSvg() -> impl IntoView {
  let glyph = NodeRef::<svg::Svg>::new();
  let width = use_svg_width(glyph);
  let geo = Memo::new(move |_| op_duplex_geometry(width.get()));

  view! {
    <svg
      class="md-op-svg"
      node_ref=glyph
      viewBox=move || geo.with(|g| g.view_box.clone())
      role="img"
      aria-label=move || t("knowledge.op-duplex-aria")
    >
      <rect class="md-op-svg-box" x="8" y="52" width="84" height="76" rx="6"></rect>
      <rect
        class="md-op-svg-box"
        x=move || geo.with(|g| g.right_box_x.clone())
        y="52"
        width="84"
        height="76"
        rx="6"
      ></rect>
      <text class="md-op-svg-name" x="50" y="94" text-anchor="middle">
        {move || t("knowledge.op-duplex-rig")}
      </text>
      <text
        class="md-op-svg-name"
        x=move || geo.with(|g| g.repeater_x.clone())
        y="94"
        text-anchor="middle"
      >
        {move || t("knowledge.flt-scene-repeater")}
      </text>
      <path
        class="md-op-svg-up"
        d=move || geo.with(|g| g.up_arrow.clone())
        aria-hidden="true"
      ></path>
      <path
        class="md-op-svg-down"
        d=move || geo.with(|g| g.down_arrow.clone())
        aria-hidden="true"
      ></path>
      <text
        class="md-op-svg-label"
        x=move || geo.with(|g| g.up_label_x.clone())
        y="64"
        text-anchor="middle"
      >
        {move || t("knowledge.op-duplex-up")}
      </text>
      <text
        class="md-op-svg-label"
        x=move || geo.with(|g| g.down_label_x.clone())
        y="126"
        text-anchor="middle"
      >
        {move || t("knowledge.op-duplex-down")}
      </text>
      <path
        class="md-op-svg-offset"
        d=move || geo.with(|g| g.offset_line.clone())
        aria-hidden="true"
      ></path>
      <text
        class="md-op-svg-offset-label"
        x=move || geo.with(|g| g.offset_label_x.clone())
        y="96"
        text-anchor="end"
      >
        {move || t("radio.offset")}
      </text>
      <rect
        class="md-op-svg-tone"
        x=move || geo.with(|g| g.tone_x.clone())
        y="146"
        width=move || geo.with(|g| g.tone_width.clone())
        height="24"
        rx="12"
      ></rect>
      <text
        class="md-op-svg-tone-text"
        x=move || geo.with(|g| g.tone_text_x.clone())
        y="162"
        text-anchor="middle"
      >
        {move || t("knowledge.op-duplex-tone")}
      </text>
    </svg>
  }
}
