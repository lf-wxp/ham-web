//! 页内示意微图的统一外壳：`role="img"` + 无障碍名称，内部 SVG 装饰性隐藏。
//!
//! 图形只用 `md-aa-*` 线性符号类（stroke / dim / dash / beam / ps / feed / vec / sum /
//! lobe / bar / sym），颜色全部走页面 token；各微图的标记是编译期常量。

use leptos::prelude::*;

/// 4 条概念卡的微图（顺序与 `ARRAY_CONCEPTS` 一致，viewBox 0 0 120 76）。
pub(super) const CONCEPT_ART: [&str; 4] = [
  // C1 天线阵：4 个单元、间距 d、虚线法线、上方主瓣箭头
  concat!(
    r#"<path class="md-aa-stroke" d="M24 18V52M44 18V52M64 18V52M84 18V52"></path>"#,
    r#"<path class="md-aa-dim" d="M18 58H92M24 62v-8M44 62v-8"></path>"#,
    r#"<path class="md-aa-dash" d="M54 56V20"></path>"#,
    r#"<path class="md-aa-beam" d="M50 24l4-8 4 8"></path>"#,
  ),
  // C2 阵列因子：4 支短矢量、合成矢量 Σ、旁瓣曲线
  concat!(
    r#"<path class="md-aa-vec" d="M18 58L44 34M18 58L54 42M18 58L48 50M18 58L38 54"></path>"#,
    r#"<path class="md-aa-sum" d="M18 58L98 22"></path>"#,
    r#"<path class="md-aa-lobe" d="M18 58q30 18 68-4"></path>"#,
    r#"<text class="md-aa-sym" x="92" y="18">Σ</text>"#,
  ),
  // C3 增益叠加：1 / 2 / 4 / 8 四根柱状阶梯
  concat!(
    r#"<rect class="md-aa-bar" x="20" y="48" width="14" height="12" rx="1"></rect>"#,
    r#"<rect class="md-aa-bar" x="42" y="38" width="14" height="22" rx="1"></rect>"#,
    r#"<rect class="md-aa-bar" x="64" y="26" width="14" height="34" rx="1"></rect>"#,
    r#"<rect class="md-aa-bar" x="86" y="12" width="14" height="48" rx="1"></rect>"#,
    r#"<text class="md-aa-sym" x="20" y="70">1</text>"#,
    r#"<text class="md-aa-sym" x="42" y="70">2</text>"#,
    r#"<text class="md-aa-sym" x="64" y="70">4</text>"#,
    r#"<text class="md-aa-sym" x="86" y="70">8</text>"#,
  ),
  // C4 波束成形：4 个移相器、相位差 Δφ、偏转主瓣
  concat!(
    r#"<path class="md-aa-dim" d="M16 58H104"></path>"#,
    r#"<rect class="md-aa-ps" x="22" y="40" width="10" height="10" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="46" y="40" width="10" height="10" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="70" y="40" width="10" height="10" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="94" y="40" width="10" height="10" rx="2"></rect>"#,
    r#"<path class="md-aa-feed" d="M27 50v8M51 50v8M75 50v8M99 50v8"></path>"#,
    r#"<path class="md-aa-beam" d="M60 58L100 16"></path>"#,
    r#"<path class="md-aa-beam-head" d="M100 16l-9 1 4 8z"></path>"#,
    r#"<text class="md-aa-sym" x="74" y="70">Δφ</text>"#,
  ),
];

/// 5 种型式的排布图（顺序与 `ARRAY_TYPES` 一致，viewBox 0 0 140 86）。
pub(super) const TYPE_LAYOUT_ART: [&str; 5] = [
  // A1 八木堆叠：三层八木叠放 + ×3 括号
  concat!(
    r#"<g class="md-aa-stroke">"#,
    r#"<path d="M26 16H112M26 42H112M26 68H112"></path>"#,
    r#"<path d="M38 6V26M58 6V26M76 10V22M94 12V20"></path>"#,
    r#"<path d="M38 32V52M58 32V52M76 36V48M94 38V46"></path>"#,
    r#"<path d="M38 58V78M58 58V78M76 62V74M94 64V72"></path>"#,
    r#"</g>"#,
    r#"<path class="md-aa-dim" d="M120 16V68"></path>"#,
    r#"<text class="md-aa-sym" x="124" y="46">×3</text>"#,
  ),
  // A2 共线阵：垂直串联半波单元 + λ/2
  concat!(
    r#"<path class="md-aa-stroke" d="M70 10V72"></path>"#,
    r#"<path class="md-aa-stroke" d="M62 18h16M62 30h16M62 42h16M62 54h16"></path>"#,
    r#"<circle class="md-aa-ps" cx="70" cy="36" r="3"></circle>"#,
    r#"<path class="md-aa-feed" d="M70 72v8"></path>"#,
    r#"<text class="md-aa-sym" x="84" y="20">λ/2</text>"#,
  ),
  // A3 相控阵：4 × 2 单元 + 四个移相器 + Δφ
  concat!(
    r#"<g class="md-aa-stroke">"#,
    r#"<rect x="28" y="14" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="56" y="14" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="84" y="14" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="112" y="14" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="28" y="38" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="56" y="38" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="84" y="38" width="14" height="14" rx="2"></rect>"#,
    r#"<rect x="112" y="38" width="14" height="14" rx="2"></rect>"#,
    r#"</g>"#,
    r#"<path class="md-aa-dim" d="M20 62H134"></path>"#,
    r#"<path class="md-aa-feed" d="M35 52v10M63 52v10M91 52v10M119 52v10"></path>"#,
    r#"<rect class="md-aa-ps" x="28" y="64" width="14" height="12" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="56" y="64" width="14" height="12" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="84" y="64" width="14" height="12" rx="2"></rect>"#,
    r#"<rect class="md-aa-ps" x="112" y="64" width="14" height="12" rx="2"></rect>"#,
    r#"<text class="md-aa-sym" x="58" y="82">Δφ</text>"#,
  ),
  // A4 宽边阵：四个并排单元 + 阵列轴虚线 + 垂直主瓣
  concat!(
    r#"<g class="md-aa-stroke">"#,
    r#"<path d="M28 28V56M56 28V56M84 28V56M112 28V56"></path>"#,
    r#"</g>"#,
    r#"<path class="md-aa-dash" d="M18 58H126"></path>"#,
    r#"<path class="md-aa-beam" d="M70 26V8"></path>"#,
    r#"<path class="md-aa-beam-head" d="M70 8l-5 8h10z"></path>"#,
  ),
  // A5 端射阵：四个轴向单元 + 沿轴向右的主瓣
  concat!(
    r#"<g class="md-aa-stroke">"#,
    r#"<path d="M28 32V52M50 32V52M72 32V52M94 32V52"></path>"#,
    r#"</g>"#,
    r#"<path class="md-aa-dash" d="M18 42H128"></path>"#,
    r#"<path class="md-aa-beam" d="M70 42H124"></path>"#,
    r#"<path class="md-aa-beam-head" d="M124 42l-9-5v10z"></path>"#,
  ),
];

/// 5 种型式的波束图（顺序与 `ARRAY_TYPES` 一致，viewBox 0 0 120 76）。
pub(super) const TYPE_BEAM_ART: [&str; 5] = [
  // A1 八木堆叠：前向窄主瓣 + 小后瓣
  concat!(
    r#"<path class="md-aa-beam" d="M18 43Q60 18 104 32Q66 43 104 54Q60 68 18 43"></path>"#,
    r#"<path class="md-aa-lobe" d="M18 43Q6 34 6 43Q6 52 18 43"></path>"#,
    r#"<path class="md-aa-dash" d="M18 12V74"></path>"#,
  ),
  // A2 共线阵：左俯视全向圆 + 右侧视压缩椭圆
  concat!(
    r#"<circle class="md-aa-stroke" cx="30" cy="31" r="18"></circle>"#,
    r#"<path class="md-aa-beam" d="M30 8V3M30 54V59M7 31H2M53 31H58M14 15l-4-4M46 47l4 4M46 15l4-4M14 47l-4 4"></path>"#,
    r#"<ellipse class="md-aa-beam" cx="89" cy="31" rx="26" ry="10"></ellipse>"#,
    r#"<text class="md-aa-sym" x="30" y="70" text-anchor="middle">AZ</text>"#,
    r#"<text class="md-aa-sym" x="89" y="70" text-anchor="middle">EL</text>"#,
  ),
  // A3 相控阵：三条扫描波束 + 弧形扫描范围
  concat!(
    r#"<path class="md-aa-stroke" d="M22 14V68"></path>"#,
    r#"<path class="md-aa-beam" data-off="1" d="M26 41L102 18"></path>"#,
    r#"<path class="md-aa-beam" d="M26 41L106 41"></path>"#,
    r#"<path class="md-aa-beam" data-off="1" d="M26 41L102 64"></path>"#,
    r#"<path class="md-aa-dash" d="M96 12Q118 41 96 70"></path>"#,
    r#"<path class="md-aa-beam-head" d="M106 41l-9-5v10z"></path>"#,
  ),
  // A4 宽边阵：上下两个垂直于阵列轴的波束
  concat!(
    r#"<path class="md-aa-stroke" d="M20 38H100"></path>"#,
    r#"<path class="md-aa-dash" d="M60 4V72"></path>"#,
    r#"<path class="md-aa-beam" d="M60 38Q36 22 60 4Q84 22 60 38"></path>"#,
    r#"<path class="md-aa-beam" d="M60 38Q36 54 60 72Q84 54 60 38"></path>"#,
  ),
  // A5 端射阵：沿轴向右的主瓣
  concat!(
    r#"<path class="md-aa-stroke" d="M20 41H56"></path>"#,
    r#"<path class="md-aa-beam" d="M56 41Q78 16 112 41Q78 66 56 41"></path>"#,
    r#"<path class="md-aa-beam-head" d="M112 41l-10-5v10z"></path>"#,
    r#"<path class="md-aa-dash" d="M16 41H118"></path>"#,
  ),
];

/// 03 馈电要点图（viewBox 0 0 220 90）：TX → 功分器 → 四路等长馈线 → 四个单元。
pub(super) const FEED_ART: &str = concat!(
  r#"<text class="md-aa-sym" x="6" y="48">TX</text>"#,
  r#"<path class="md-aa-feed" d="M26 45H54"></path>"#,
  r#"<circle class="md-aa-ps" cx="58" cy="45" r="4"></circle>"#,
  r#"<path class="md-aa-feed" d="M62 45H102M102 12V78M102 12H132M102 34H132M102 56H132M102 78H132"></path>"#,
  r#"<rect class="md-aa-stroke" x="140" y="4" width="10" height="16" rx="2"></rect>"#,
  r#"<rect class="md-aa-stroke" x="140" y="26" width="10" height="16" rx="2"></rect>"#,
  r#"<rect class="md-aa-stroke" x="140" y="48" width="10" height="16" rx="2"></rect>"#,
  r#"<rect class="md-aa-stroke" x="140" y="70" width="10" height="16" rx="2"></rect>"#,
  r#"<text class="md-aa-sym" x="112" y="10">=</text>"#,
  r#"<text class="md-aa-sym" x="112" y="32">=</text>"#,
  r#"<text class="md-aa-sym" x="112" y="54">=</text>"#,
  r#"<text class="md-aa-sym" x="112" y="76">=</text>"#,
  r#"<text class="md-aa-sym" x="160" y="48">0°</text>"#,
);

/// 03 移相要点图（viewBox 0 0 220 96）：四路移相器 φ0–φ3 依次递增，主瓣偏转。
pub(super) const PHASE_ART: &str = concat!(
  r#"<path class="md-aa-feed" d="M34 10V80"></path>"#,
  r#"<path class="md-aa-feed" d="M34 14H94M34 36H94M34 58H94M34 80H94"></path>"#,
  r#"<rect class="md-aa-ps" x="94" y="8" width="16" height="12" rx="2"></rect>"#,
  r#"<rect class="md-aa-ps" x="94" y="30" width="16" height="12" rx="2"></rect>"#,
  r#"<rect class="md-aa-ps" x="94" y="52" width="16" height="12" rx="2"></rect>"#,
  r#"<rect class="md-aa-ps" x="94" y="74" width="16" height="12" rx="2"></rect>"#,
  r#"<text class="md-aa-sym" x="98" y="18">φ0</text>"#,
  r#"<text class="md-aa-sym" x="98" y="40">φ1</text>"#,
  r#"<text class="md-aa-sym" x="98" y="62">φ2</text>"#,
  r#"<text class="md-aa-sym" x="98" y="84">φ3</text>"#,
  r#"<path class="md-aa-feed" d="M110 14H150M110 36H150M110 58H150M110 80H150"></path>"#,
  r#"<path class="md-aa-stroke" d="M160 6V88"></path>"#,
  r#"<path class="md-aa-beam" d="M150 46L206 18"></path>"#,
  r#"<path class="md-aa-beam-head" d="M206 18l-10 1 4 8z"></path>"#,
);

/// 示意微图外壳：外层 `role="img"` + 无障碍名称，内层 SVG 只负责图形。
#[component]
pub(super) fn AaArt(
  inner: &'static str,
  view_box: &'static str,
  #[prop(into)] label: Signal<String>,
) -> impl IntoView {
  view! {
    <div class="md-aa-art" role="img" aria-label=move || label.get()>
      <svg
        viewBox=view_box
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        inner_html=inner
      ></svg>
    </div>
  }
}
