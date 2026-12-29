//! 六张关系小图（`viewBox` 220×88）：只画相对关系，不标频率、电平与读数。
//!
//! `sens` 门限 / `sel` 通带与邻道 / `dr` 动态范围两端之差 / `ip3` 1 : 3 斜率 /
//! `block` 强邻道越过 AGC / `image` 镜像被打叉。全部走共享 `ResponsiveGlyph`，
//! 按元素盒子的宽高比横向重绘（几何在 `ham_web_core::page_head_svg::fit_svg_geometry`），
//! 图形不拉伸；图内文字随界面语言切换（外层视图闭包订阅语言信号）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ResponsiveGlyph;

/// 关系小图的原始 `viewBox` 宽高（与设计板 `.s9-rcv-fig` 一致）。
pub(super) const FIGURE_VIEW_WIDTH: f64 = 220.0;
pub(super) const FIGURE_VIEW_HEIGHT: f64 = 88.0;

/// 写入 SVG 文本节点前的转义（三语词条只含普通文案，这里兜底 `&` / `<` / `>`）。
fn escape_text(text: &str) -> String {
  text
    .replace('&', "&amp;")
    .replace('<', "&lt;")
    .replace('>', "&gt;")
}

/// 一张关系小图的内部标记（网格 / 坐标轴 / 关系图形与标签）；未知键返回空串。
pub(super) fn figure_markup(kind: &str) -> String {
  let body = match kind {
    "sens" => format!(
      concat!(
        r#"<path class="md-rcv-fig-line" d="M52 70V40M92 70V50M132 70V58M172 70V64"></path>"#,
        r#"<path class="md-rcv-fig-mark" d="M20 64H204"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="200" y="59" text-anchor="end">MDS</text>"#,
        r#"<text class="md-rcv-fig-lab" x="172" y="80" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-dim-lab" x="24" y="20">{}</text>"#,
      ),
      escape_text(&t("knowledge.rcv-fig-weakest")),
      escape_text(&t("morse.level")),
    ),
    "sel" => format!(
      concat!(
        r#"<rect class="md-rcv-fig-pass" x="76" y="18" width="50" height="52"></rect>"#,
        r#"<path class="md-rcv-fig-mark" d="M76 18V70M126 18V70"></path>"#,
        r#"<path class="md-rcv-fig-line" d="M101 70V28"></path>"#,
        r#"<path class="md-rcv-fig-dim" d="M150 70V36"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="101" y="14" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="150" y="14" text-anchor="middle">{}</text>"#,
      ),
      escape_text(&t("knowledge.rcv-fig-passband")),
      escape_text(&t("knowledge.rcv-fig-adjacent")),
    ),
    "dr" => format!(
      concat!(
        r#"<path class="md-rcv-fig-mark" d="M28 26H204M28 62H204"></path>"#,
        r#"<path class="md-rcv-fig-line" d="M176 26V62"></path>"#,
        r#"<path class="md-rcv-fig-mark" d="M170 26H182M170 62H182"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="34" y="21">P1dB / IP3</text>"#,
        r#"<text class="md-rcv-fig-lab" x="34" y="57">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="168" y="46" text-anchor="end">{}</text>"#,
      ),
      escape_text(&t("knowledge.trx-fig-range-low-text")),
      escape_text(&t("knowledge.rcv-dr-sub")),
    ),
    "ip3" => format!(
      concat!(
        r#"<path class="md-rcv-fig-dim" d="M32 62L196 52"></path>"#,
        r#"<path class="md-rcv-fig-line" d="M32 62L160 18"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="196" y="48" text-anchor="end">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="160" y="13" text-anchor="end">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="176" y="36" text-anchor="end">1 : 3</text>"#,
      ),
      escape_text(&t("knowledge.mdt-role-input")),
      escape_text(&t("knowledge.trx-fig-slope-product")),
    ),
    "block" => format!(
      concat!(
        r#"<path class="md-rcv-fig-line" d="M60 70V52"></path>"#,
        r#"<path class="md-rcv-fig-line" d="M120 70V22"></path>"#,
        r#"<path class="md-rcv-fig-mark" d="M28 30H204"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="120" y="16" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="60" y="80" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="200" y="26" text-anchor="end">AGC</text>"#,
      ),
      escape_text(&t("knowledge.rcv-fig-strong-adjacent")),
      escape_text(&t("knowledge.rt-family-weak")),
    ),
    "image" => format!(
      concat!(
        r#"<path class="md-rcv-fig-line" d="M70 70V30"></path>"#,
        r#"<path class="md-rcv-fig-dim" d="M155 70V40"></path>"#,
        r#"<path class="md-rcv-fig-mark" d="M147 46l16 12M163 46l-16 12"></path>"#,
        r#"<text class="md-rcv-fig-lab" x="70" y="24" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="155" y="24" text-anchor="middle">{}</text>"#,
        r#"<text class="md-rcv-fig-lab" x="200" y="60" text-anchor="end">{}</text>"#,
      ),
      escape_text(&t("knowledge.rcv-fig-wanted")),
      escape_text(&t("knowledge.trx-node-image")),
      escape_text(&t("knowledge.dsp-spec-suppress")),
    ),
    _ => String::new(),
  };
  if body.is_empty() {
    return String::new();
  }
  format!(
    concat!(
      r#"<path class="md-rcv-fig-grid" d="M20 26H204M20 48H204M20 70H204M75 14V70M130 14V70M185 14V70"></path>"#,
      r#"<path class="md-rcv-fig-axis" d="M20 14V70H204"></path>"#,
      "{}",
    ),
    body
  )
}

/// 六张关系小图的图键（与 core `RCV_METRIC_META.figure` 一致）；未知键不画图。
pub(super) const FIGURE_KINDS: [&str; 6] = ["sens", "sel", "dr", "ip3", "block", "image"];

#[component]
pub(super) fn RcvFigure(kind: &'static str) -> impl IntoView {
  // 图键由 core 元数据约束（6 张关系小图）；未知键不画图，避免静默画成另一种图。
  if !FIGURE_KINDS.contains(&kind) {
    return ().into_any();
  }
  // 图内文字来自三语词条：闭包在视图里读语言信号，切换语言时重建 SVG 标记。
  view! {
    {move || {
      let markup = figure_markup(kind);
      view! {
        <ResponsiveGlyph
          class="md-rcv-fig"
          base_width=FIGURE_VIEW_WIDTH
          base_height=FIGURE_VIEW_HEIGHT
          markup=markup
        />
      }
    }}
  }
  .into_any()
}
