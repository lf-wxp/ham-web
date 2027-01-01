//! 方位盘 SVG：外圈 0–360°、0° 正北顺时针；三条方位线在盘中交汇，交点周围是放大的
//! 示意误差椭圆；橘色指针指向正北。固定比例示意图（`viewBox` 260 × 212），不按容器
//! 横向重绘；刻度与线条都是示意，不是实时读数。

use leptos::prelude::*;

use crate::i18n::t;

const CX: f64 = 130.0;
const CY: f64 = 105.0;

fn point(deg: f64, radius: f64) -> (String, String) {
  let rad = (deg - 90.0).to_radians();
  (
    format!("{:.1}", CX + rad.cos() * radius),
    format!("{:.1}", CY + rad.sin() * radius),
  )
}

#[component]
pub(super) fn ArdfDialSvg() -> impl IntoView {
  let mut ticks: Vec<AnyView> = Vec::with_capacity(12);
  for index in 0..12 {
    let deg = f64::from(index * 30);
    let major = index % 3 == 0;
    let (x1, y1) = point(deg, 82.0);
    let (x2, y2) = point(deg, if major { 72.0 } else { 77.0 });
    ticks.push(
      view! {
        <line
          class="md-ardf-dial-tick"
          data-major=if major { "1" } else { "0" }
          x1=x1
          y1=y1
          x2=x2
          y2=y2
        ></line>
      }
      .into_any(),
    );
  }
  let (ax, ay) = point(0.0, 76.0);
  let (bx, by) = point(150.0, 76.0);
  let (dx, dy) = point(210.0, 76.0);

  view! {
    <svg
      class="md-ardf-dial-svg"
      viewBox="0 0 260 212"
      role="img"
      aria-label=move || t("knowledge.ardf-dial-aria")
    >
      <circle class="md-ardf-dial-ring" cx="130" cy="105" r="82"></circle>
      <circle class="md-ardf-dial-ring-soft" cx="130" cy="105" r="64"></circle>
      {ticks}
      <text class="md-ardf-dial-text" x="130" y="10" text-anchor="middle">"N"</text>
      <text class="md-ardf-dial-text" x="228" y="108" text-anchor="middle">"E"</text>
      <text class="md-ardf-dial-text" x="130" y="207" text-anchor="middle">"S"</text>
      <text class="md-ardf-dial-text" x="32" y="108" text-anchor="middle">"W"</text>
      <line class="md-ardf-dial-line" x1=ax.clone() y1=ay.clone() x2="130" y2="105"></line>
      <line class="md-ardf-dial-line" x1=bx.clone() y1=by.clone() x2="130" y2="105"></line>
      <line class="md-ardf-dial-line" x1=dx.clone() y1=dy.clone() x2="130" y2="105"></line>
      <ellipse
        class="md-ardf-dial-ellipse"
        cx="130"
        cy="105"
        rx="23"
        ry="8"
        transform="rotate(-19 130 105)"
      ></ellipse>
      <circle class="md-ardf-dial-station" cx=ax cy=ay r="2.4"></circle>
      <circle class="md-ardf-dial-station" cx=bx cy=by r="2.4"></circle>
      <circle class="md-ardf-dial-station" cx=dx cy=dy r="2.4"></circle>
      <circle class="md-ardf-dial-fix" cx="130" cy="105" r="3.6"></circle>
      <path class="md-ardf-dial-needle" d="M130 105L130 44"></path>
      <path class="md-ardf-dial-needle-soft" d="M130 105L175 132"></path>
    </svg>
  }
}
