//! 极光椭圆示意：240×150 地磁极俯视图 —— 三层纬圈、65°–70° 环带与 Kp ≥ 5 南扩虚线。
//!
//! 只表达「环带在哪、暴时往哪扩」，不表示真实地理位置、可见范围或实时强度。
//! 固定 `viewBox="0 0 240 150"`，由 CSS 锁成 240:150 等比居中盒（宽上限 211.2px、高 132px），
//! 不随容器横向拉伸网格与粒子注入射线；装饰图形 `aria-hidden`。

use leptos::prelude::*;

const AU_OVAL_MARKUP: &str = concat!(
  r#"<path class="md-au-grid" d="M112 12v128 M48 76h128 M67 31l90 90 M157 31l-90 90"></path>"#,
  r#"<circle cx="112" cy="76" r="62" class="md-au-ring"></circle>"#,
  r#"<circle cx="112" cy="76" r="22" class="md-au-ring"></circle>"#,
  r#"<circle cx="112" cy="76" r="42" class="md-au-oval-band"></circle>"#,
  r#"<circle cx="112" cy="76" r="42" class="md-au-oval-edge"></circle>"#,
  r#"<circle cx="112" cy="76" r="55" class="md-au-storm-ring"></circle>"#,
  r#"<path class="md-au-jet" d="M156 26l-12 14 M166 38l-12 14 M172 52l-11 12"></path>"#,
  r#"<circle cx="112" cy="76" r="2.2" class="md-au-pole"></circle>"#,
  r#"<text class="md-au-svg-t md-au-svg-t--oval" x="112" y="27" text-anchor="middle">65°–70°</text>"#,
  r#"<text class="md-au-svg-t" x="112" y="143" text-anchor="middle">GEO POLE</text>"#,
);

#[component]
pub(super) fn AuOval() -> impl IntoView {
  view! {
    <svg
      class="md-au-oval-svg"
      viewBox="0 0 240 150"
      aria-hidden="true"
      inner_html=AU_OVAL_MARKUP
    ></svg>
  }
}
