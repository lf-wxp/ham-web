//! 通用元件符号：电阻 / 电容 / 电感 / 二极管 / LED / BJT / FET / 变压器 / 晶振 / 保险丝。
//!
//! 全部是通用电气符号，只表达接线与极性；不标型号、阻容值或封装。路径取值沿用设计板
//! `pg_electronics.js` 的 `S9.EL_SYMBOLS`；颜色由外层 `data-tone` 的 `--el-tone` 决定，
//! 符号自身纯装饰 `aria-hidden`（名称由所在格 / 卡片的文本承载）。

use leptos::prelude::*;

pub(super) fn symbol_markup(symbol: &str) -> &'static str {
  match symbol {
    "r" => r#"<path class="md-el-sym-line" d="M2 20h8l4-8 6 16 6-16 6 16 6-16 4 8h12"></path>"#,
    "c" => r#"<path class="md-el-sym-line" d="M2 20h23M27 8v24M37 8v24M39 20h23"></path>"#,
    "l" => {
      r#"<path class="md-el-sym-line" d="M2 20h6a5 5 0 0 1 10 0 5 5 0 0 1 10 0 5 5 0 0 1 10 0 5 5 0 0 1 10 0h14"></path>"#
    }
    "d" => r#"<path class="md-el-sym-line" d="M2 20h20M22 10v20l18-10zM40 10v20M40 20h22"></path>"#,
    "led" => concat!(
      r#"<path class="md-el-sym-line" d="M2 20h20M22 10v20l18-10zM40 10v20M40 20h18"></path>"#,
      r#"<path class="md-el-sym-arrow" d="M46 13l7-6M50 18l7-6"></path>"#,
      r#"<path class="md-el-sym-arrow" d="M53 7l4-1-1 4M57 12l4-1-1 4"></path>"#,
    ),
    "bjt" => concat!(
      r#"<circle class="md-el-sym-ring" cx="27" cy="20" r="13"></circle>"#,
      r#"<path class="md-el-sym-line" d="M6 20h13M19 10v20M19 15l16-8h9M19 25l16 8h9"></path>"#,
      r#"<path class="md-el-sym-arrow" d="M29 28l7 2-6 3"></path>"#,
    ),
    "fet" => concat!(
      r#"<path class="md-el-sym-line" d="M4 20h8M12 10v20M18 10v6M18 17v6M18 24v6M18 13h16V2M18 27h16v11"></path>"#,
      r#"<path class="md-el-sym-arrow" d="M30 20l-7-3v6z"></path>"#,
    ),
    "tr" => {
      r#"<path class="md-el-sym-line" d="M2 20h14M20 8a4 4 0 0 0 0 8a4 4 0 0 0 0 8a4 4 0 0 0 0 8M44 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8M48 20h14M30 6v28M34 6v28"></path>"#
    }
    "xtal" => concat!(
      r#"<path class="md-el-sym-line" d="M2 20h18M20 8v24M44 8v24M44 20h18"></path>"#,
      r#"<rect class="md-el-sym-box" x="26" y="12" width="12" height="16" rx="2"></rect>"#,
    ),
    "fuse" => concat!(
      r#"<path class="md-el-sym-line" d="M2 20h12M50 20h12M18 20c4-8 8 8 12 0s8 8 12 0"></path>"#,
      r#"<rect class="md-el-sym-box" x="14" y="12" width="36" height="16" rx="2"></rect>"#,
    ),
    _ => "",
  }
}

/// 一枚通用元件符号（`viewBox` 64×40，按 `viewBox` 比例锁盒居中）。
#[component]
pub(super) fn PartSymbol(symbol: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-el-sym"
      viewBox="0 0 64 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=symbol_markup(symbol)
    ></svg>
  }
}
