//! 九张仪表表面示意（`viewBox` 160×96）：只画控件布局，不标量程与读数。
//!
//! 表面形态键与 `METER_META.kind` 一一对应：表盘、屏幕、频谱条、散热片各画各的
//! 控件布局。字形在 `ResponsiveGlyph` 之外按 `viewBox` 比例锁盒居中（`width: 100%`、
//! `max-width` 限宽、`height: auto`），不做几何重绘；整张图是语义图（`role="img"` +
//! 本地化 `aria-label`）。图内左上角的英文小标（`DMM` / `SWR` / `PWR` …）是固定的
//! 仪器微标，不随语言翻译。

use ham_web_core::meters::METER_META;
use leptos::prelude::*;

use super::labels::face_aria_text;

/// 表面示意的原始 `viewBox` 宽高（与设计板 `S9.MTR_FACES` 一致）。
pub(super) const FACE_VIEW_WIDTH: f64 = 160.0;
pub(super) const FACE_VIEW_HEIGHT: f64 = 96.0;

/// 一张表面的内部标记（不含左上角英文小标）。
pub(super) fn face_markup(kind: &str) -> &'static str {
  match kind {
    "dmm" => concat!(
      r#"<rect class="md-mtr-face-body" x="42" y="6" width="76" height="84" rx="6"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="50" y="14" width="60" height="26" rx="2"></rect>"#,
      r#"<path class="md-mtr-face-seg" d="M56 24h7M68 24h7M80 24h7M92 24h7M100 24h4"></path>"#,
      r#"<circle class="md-mtr-face-dial" cx="80" cy="58" r="14"></circle>"#,
      r#"<path class="md-mtr-face-ticks" d="M80 44v3M94 58h-3M80 72v-3M66 58h3M89.9 48.1l-2.1 2.1M70.1 48.1l2.1 2.1M89.9 67.9l-2.1-2.1M70.1 67.9l2.1-2.1"></path>"#,
      r#"<path class="md-mtr-face-needle" d="M80 58l8-8"></path>"#,
      r#"<circle class="md-mtr-face-hub" cx="80" cy="58" r="2.2"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="64" cy="82" r="3"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="80" cy="82" r="3"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="96" cy="82" r="3"></circle>"#,
    ),
    "swr" => concat!(
      r#"<rect class="md-mtr-face-body" x="12" y="14" width="136" height="72" rx="5"></rect>"#,
      r#"<circle class="md-mtr-face-dial" cx="66" cy="52" r="30"></circle>"#,
      r#"<path class="md-mtr-face-ticks" d="M42 38l4 3M50 30l3 4M60 27v5M72 30l-3 4M82 38l-4 3M58 74v-5M70 74v-5M80 70l-3-4M52 70l3-4"></path>"#,
      r#"<path class="md-mtr-face-needle" d="M66 52L49 34"></path>"#,
      r#"<path class="md-mtr-face-needle md-mtr-face-needle--alt" d="M66 52l3-26"></path>"#,
      r#"<circle class="md-mtr-face-hub" cx="66" cy="52" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="116" cy="38" r="8"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M116 32v3"></path>"#,
      r#"<circle class="md-mtr-face-knob" cx="116" cy="62" r="8"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M116 56v3"></path>"#,
      r#"<circle class="md-mtr-face-jack" cx="20" cy="78" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="30" cy="78" r="2.4"></circle>"#,
    ),
    "power" => concat!(
      r#"<rect class="md-mtr-face-body" x="20" y="18" width="120" height="66" rx="4"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="28" y="26" width="66" height="20" rx="2"></rect>"#,
      r#"<path class="md-mtr-face-seg" d="M34 36h8M46 36h8M58 36h8M70 36h8M82 36h4"></path>"#,
      r#"<g class="md-mtr-face-bargraph">"#,
      r#"<rect x="28" y="54" width="104" height="10" rx="2"></rect>"#,
      r#"<path d="M52 54v10M76 54v10M100 54v10M124 54v10"></path></g>"#,
      r#"<circle class="md-mtr-face-knob" cx="116" cy="36" r="7"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M116 30v3"></path>"#,
      r#"<circle class="md-mtr-face-jack" cx="24" cy="78" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="34" cy="78" r="2.4"></circle>"#,
    ),
    "analyzer" => concat!(
      r#"<rect class="md-mtr-face-body" x="16" y="12" width="128" height="76" rx="5"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="24" y="20" width="74" height="50" rx="2"></rect>"#,
      r#"<g class="md-mtr-face-grid"><path d="M24 32h74M24 44h74M24 56h74M42 20v50M60 20v50M78 20v50"></path></g>"#,
      r#"<path class="md-mtr-face-curve" d="M28 30C44 32 48 64 61 66C74 64 78 32 94 30"></path>"#,
      r#"<circle class="md-mtr-face-mark" cx="61" cy="66" r="3.2"></circle>"#,
      r#"<path class="md-mtr-face-mark-line" d="M61 66V70"></path>"#,
      r#"<circle class="md-mtr-face-knob" cx="116" cy="34" r="9"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M116 27v3"></path>"#,
      r#"<circle class="md-mtr-face-knob" cx="116" cy="60" r="6"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="22" cy="82" r="2.4"></circle>"#,
    ),
    "field" => concat!(
      r#"<path class="md-mtr-face-antenna" d="M96 28L120 8M112 16l4 4M104 24l4 4"></path>"#,
      r#"<rect class="md-mtr-face-body" x="36" y="28" width="96" height="58" rx="5"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="44" y="36" width="50" height="22" rx="2"></rect>"#,
      r#"<g class="md-mtr-face-bars">"#,
      r#"<rect x="50" y="40" width="5" height="14" rx="1"></rect>"#,
      r#"<rect x="59" y="40" width="5" height="14" rx="1"></rect>"#,
      r#"<rect x="68" y="40" width="5" height="14" rx="1"></rect>"#,
      r#"<rect x="77" y="40" width="5" height="14" rx="1"></rect>"#,
      r#"<rect x="86" y="40" width="5" height="14" rx="1"></rect></g>"#,
      r#"<circle class="md-mtr-face-knob" cx="112" cy="46" r="8"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M112 40v3"></path>"#,
      r#"<circle class="md-mtr-face-jack" cx="52" cy="74" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="62" cy="74" r="2.4"></circle>"#,
    ),
    "counter" => concat!(
      r#"<rect class="md-mtr-face-body" x="14" y="18" width="132" height="66" rx="5"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="22" y="26" width="92" height="30" rx="2"></rect>"#,
      r#"<path class="md-mtr-face-seg" d="M28 34h7M39 34h7M50 34h7M61 34h7M72 34h7M83 34h7M94 34h7"></path>"#,
      r#"<text class="md-mtr-face-label" x="108" y="68" text-anchor="end">Hz</text>"#,
      r#"<circle class="md-mtr-face-jack" cx="22" cy="76" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-jack" cx="32" cy="76" r="2.4"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="128" cy="38" r="7"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M128 32v3"></path>"#,
      r#"<rect class="md-mtr-face-button" x="116" y="58" width="24" height="9" rx="2"></rect>"#,
    ),
    "scope" => concat!(
      r#"<rect class="md-mtr-face-body" x="8" y="14" width="144" height="76" rx="5"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="16" y="22" width="92" height="60" rx="2"></rect>"#,
      r#"<g class="md-mtr-face-grid"><path d="M16 42h92M16 62h92M39 22v60M62 22v60M85 22v60"></path></g>"#,
      r#"<path class="md-mtr-face-sine" d="M20 52C25 34 31 34 36 52S47 70 52 52 63 34 68 52 79 70 84 52 95 34 100 52"></path>"#,
      r#"<circle class="md-mtr-face-knob" cx="122" cy="34" r="7"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="122" cy="54" r="7"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="122" cy="74" r="7"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M122 28v3M122 48v3M122 68v3"></path>"#,
    ),
    "load" => concat!(
      r#"<path class="md-mtr-face-heat" d="M52 18l-6-6M72 16l-4-6M92 18l6-6"></path>"#,
      r#"<rect class="md-mtr-face-body" x="38" y="24" width="76" height="52" rx="10"></rect>"#,
      r#"<path class="md-mtr-face-fins" d="M52 24v52M64 24v52M76 24v52M88 24v52M100 24v52"></path>"#,
      r#"<rect class="md-mtr-face-flange" x="26" y="28" width="12" height="44" rx="2"></rect>"#,
      r#"<circle class="md-mtr-face-connector" cx="122" cy="50" r="8"></circle>"#,
      r#"<circle class="md-mtr-face-connector" cx="122" cy="50" r="2.4"></circle>"#,
    ),
    "spectrum" => concat!(
      r#"<rect class="md-mtr-face-body" x="6" y="14" width="148" height="76" rx="5"></rect>"#,
      r#"<rect class="md-mtr-face-screen" x="14" y="22" width="102" height="60" rx="2"></rect>"#,
      r#"<g class="md-mtr-face-grid"><path d="M14 42h102M14 62h102M34 22v60M54 22v60M74 22v60M94 22v60"></path></g>"#,
      r#"<g class="md-mtr-face-bars md-mtr-face-bars--lit">"#,
      r#"<rect x="19" y="66" width="5" height="12" rx="1"></rect>"#,
      r#"<rect x="27" y="58" width="5" height="20" rx="1"></rect>"#,
      r#"<rect x="35" y="50" width="5" height="28" rx="1"></rect>"#,
      r#"<rect x="43" y="42" width="5" height="36" rx="1"></rect>"#,
      r#"<rect x="51" y="54" width="5" height="24" rx="1"></rect>"#,
      r#"<rect x="59" y="46" width="5" height="32" rx="1"></rect>"#,
      r#"<rect x="67" y="62" width="5" height="16" rx="1"></rect>"#,
      r#"<rect x="75" y="52" width="5" height="26" rx="1"></rect>"#,
      r#"<rect x="83" y="68" width="5" height="10" rx="1"></rect>"#,
      r#"<rect x="91" y="60" width="5" height="18" rx="1"></rect>"#,
      r#"<rect x="99" y="72" width="5" height="6" rx="1"></rect></g>"#,
      r#"<path class="md-mtr-face-marker" d="M61.5 22v60"></path>"#,
      r#"<circle class="md-mtr-face-knob" cx="130" cy="34" r="7"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="130" cy="54" r="7"></circle>"#,
      r#"<circle class="md-mtr-face-knob" cx="130" cy="74" r="7"></circle>"#,
      r#"<path class="md-mtr-face-knob-dot" d="M130 28v3M130 48v3M130 68v3"></path>"#,
    ),
    _ => "",
  }
}

/// 一张仪表表面示意（`role="img"` + 本地化 `aria-label`）。
#[component]
pub(super) fn MtrFace(unit: usize) -> impl IntoView {
  let meta = METER_META[unit];
  let view_box = format!("0 0 {FACE_VIEW_WIDTH:.0} {FACE_VIEW_HEIGHT:.0}");
  let markup = format!(
    r#"<text class="md-mtr-face-label" x="4" y="12">{}</text>{}"#,
    meta.face_en,
    face_markup(meta.kind)
  );

  view! {
    <svg
      class="md-mtr-face-svg"
      viewBox=view_box
      fill="none"
      role="img"
      aria-label=move || face_aria_text(unit)
      focusable="false"
      inner_html=markup
    ></svg>
  }
}
