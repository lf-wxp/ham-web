//! 02 校准台的标准件字形：短路 / 开路 / 负载 / 直通四枚 52×52 连接件示意。
//!
//! 字形只作记忆锚点，不补标准件型号或误差模型；纯装饰 `aria-hidden`，固定比例锁在
//! 52×52 盒内居中（不横向重绘）。路径取值沿用设计板 `pg_measurement_lab.js` 的
//! `S9.mlabGlyph`。

use leptos::prelude::*;

fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "short" => concat!(
      r#"<path d="M8 19h36v14H8z"></path>"#,
      r#"<path d="M16 26h14M30 26v7"></path>"#,
      r#"<path d="M16 33h14"></path>"#,
    ),
    "open" => concat!(
      r#"<path d="M8 19h36v14H8z"></path>"#,
      r#"<path d="M16 26h7M29 26h7"></path>"#,
    ),
    "load" => concat!(
      r#"<path d="M8 19h36v14H8z"></path>"#,
      r#"<path d="M16 26h4l3-6 6 12 3-6h4"></path>"#,
    ),
    _ => concat!(
      r#"<path d="M8 19h36v14H8z"></path>"#,
      r#"<path d="M8 26h36M30 21l5 5-5 5"></path>"#,
    ),
  }
}

#[component]
pub(super) fn MlabSoltGlyph(#[prop(into)] kind: Signal<String>) -> impl IntoView {
  view! {
    <svg
      class="md-mlab-glyph-svg"
      viewBox="0 0 52 52"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=move || glyph_markup(&kind.get()).to_owned()
    ></svg>
  }
}
