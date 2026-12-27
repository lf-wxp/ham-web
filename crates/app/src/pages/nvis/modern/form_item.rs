//! 一种低架形态（偶极 / 倒 V / 环形）：88 × 56 固定比例线形 + 形态名。
//!
//! 线形只区分线的形状，不标振子长度、馈电点或增益；SVG 为纯装饰 `aria-hidden`，
//! 读屏由下方形态名承担。

use leptos::prelude::*;

use super::labels::{form_at, form_label_text};

fn form_markup(kind: &str) -> &'static str {
  match kind {
    "dipole" => concat!(
      r#"<path class="md-nvis-form-ground" d="M6 48h76"></path>"#,
      r#"<path class="md-nvis-form-wire" d="M14 24h60"></path>"#,
      r#"<path class="md-nvis-form-feed" d="M44 24v22"></path>"#,
    ),
    "vee" => concat!(
      r#"<path class="md-nvis-form-ground" d="M6 48h76"></path>"#,
      r#"<path class="md-nvis-form-wire" d="M16 38l28-18 28 18"></path>"#,
      r#"<path class="md-nvis-form-feed" d="M44 20v26"></path>"#,
    ),
    "loop" => concat!(
      r#"<path class="md-nvis-form-ground" d="M6 48h76"></path>"#,
      r#"<rect class="md-nvis-form-wire" x="28" y="14" width="32" height="26" rx="6"></rect>"#,
      r#"<path class="md-nvis-form-feed" d="M44 40v6"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn NvisFormItem(index: usize) -> impl IntoView {
  let kind = form_at(index);

  view! {
    <div class="md-nvis-form" data-form=kind>
      <svg
        class="md-nvis-form-svg"
        viewBox="0 0 88 56"
        fill="none"
        aria-hidden="true"
        focusable="false"
        inner_html=form_markup(kind)
      ></svg>
      <span>{move || form_label_text(kind)}</span>
    </div>
  }
}
