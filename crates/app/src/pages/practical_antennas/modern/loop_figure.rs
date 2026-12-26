//! N2 磁环示意：圆环 + 顶部电容极板 + 底部馈线；旁边的两行文字承担命名。
//!
//! SVG 只是形态示意、不写字，避免小字号英文标签成为噪声；整组 `role="img"`。

use leptos::prelude::*;

use crate::i18n::t;

const LOOP_SVG: &str = concat!(
  r#"<circle class="md-pt-loop-ring" cx="44" cy="32" r="22"></circle>"#,
  r#"<path class="md-pt-loop-cap" d="M48 10v5M40 10v5M38 7h12M42 15h8M44 15v9"></path>"#,
  r#"<path class="md-pt-loop-feed" d="M44 54v6M36 60h16"></path>"#,
);

#[component]
pub(super) fn PtLoopFigure() -> impl IntoView {
  view! {
    <div class="md-pt-loopfig" role="img" aria-label=move || t("knowledge.pt-loop-aria")>
      <svg
        class="md-pt-loop-svg"
        viewBox="0 0 96 64"
        fill="none"
        aria-hidden="true"
        focusable="false"
        inner_html=LOOP_SVG
      ></svg>
      <div class="md-pt-loop-text">
        <b>{move || t("knowledge.pt-loop-ring")}</b>
        <i>{move || t("knowledge.pt-loop-cap")}</i>
      </div>
    </div>
  }
}
