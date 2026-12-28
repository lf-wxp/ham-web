//! 仪表台的一个槽位：只画仪表外形的小字形 + 短名。
//!
//! 字形只表达仪器轮廓与面板布局，是装饰（`aria-hidden`）；语义由短名文本承担。
//! 路径取值沿用设计板 `pg_meters.js` 的 `S9.mtrGlyph`。

use ham_web_core::meters::METER_META;
use leptos::prelude::*;

use super::labels::short_label;

/// 小字形的内部标记（`viewBox` 24×20，只画仪表外形）。
pub(super) fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "dmm" => concat!(
      r#"<rect x="5" y="2" width="14" height="16" rx="2"></rect>"#,
      r#"<path d="M8 5h8v4H8z"></path>"#,
      r#"<circle cx="12" cy="13" r="2.2"></circle>"#,
      r#"<path d="M9 17h6"></path>"#,
    ),
    "swr" => concat!(
      r#"<rect x="2" y="4" width="20" height="12" rx="2"></rect>"#,
      r#"<circle cx="10" cy="10" r="4.5"></circle>"#,
      r#"<path d="M10 10l-2-2.4M10 10l2-3.4M17 9h2M17 12h2"></path>"#,
    ),
    "power" => concat!(
      r#"<rect x="3" y="4" width="18" height="12" rx="2"></rect>"#,
      r#"<path d="M6 13h12M9 13v-3M12 13v-4M15 13v-2"></path>"#,
    ),
    "analyzer" => concat!(
      r#"<rect x="3" y="3" width="18" height="14" rx="2"></rect>"#,
      r#"<path d="M6 6h9v8H6zM7 12c2 0 2.4-5 3.8-5s1.8 5 3.6 5"></path>"#,
      r#"<circle cx="18" cy="8" r="1.6"></circle>"#,
    ),
    "field" => concat!(
      r#"<path d="M7 7L3 3M5 5l2 2"></path>"#,
      r#"<rect x="7" y="6" width="14" height="11" rx="2"></rect>"#,
      r#"<path d="M10 14v-2M12.5 14v-3.4M15 14v-4.6M17.5 14v-3"></path>"#,
    ),
    "counter" => concat!(
      r#"<rect x="2" y="5" width="20" height="10" rx="2"></rect>"#,
      r#"<path d="M5 9h3M9.5 9h3M14 9h3M18.5 9h1.5"></path>"#,
    ),
    "scope" => concat!(
      r#"<rect x="2" y="3" width="20" height="14" rx="2"></rect>"#,
      r#"<path d="M5 10c1.4-3 2.6-3 4 0s2.6 3 4 0 2.6-3 4 0"></path>"#,
      r#"<circle cx="19" cy="14" r="1.4"></circle>"#,
    ),
    "load" => concat!(
      r#"<rect x="4" y="6" width="12" height="8" rx="4"></rect>"#,
      r#"<path d="M8 6v8M11 6v8M14 6v8M18 10h4"></path>"#,
    ),
    "spectrum" => concat!(
      r#"<rect x="2" y="3" width="20" height="14" rx="2"></rect>"#,
      r#"<path d="M5 14V9M8 14V6.5M11 14V8M14 14V5M17 14V8.5M20 14v-2"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn MtrRackSlot(unit: usize) -> impl IntoView {
  let meta = METER_META[unit];
  let tone = meta.tone;
  let kind = meta.kind;

  view! {
    <span class="md-mtr-slot" data-tone=tone>
      <svg
        class="md-mtr-glyph"
        viewBox="0 0 24 20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
        inner_html=glyph_markup(kind)
      ></svg>
      <em>{move || short_label(unit)}</em>
    </span>
  }
}
