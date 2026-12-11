//! 档位 → 热力格的 CSS 变量（格子与图例 swatch 共用）。

use ham_web_core::mistake_book::heat_percent;

/// 档位 → 底色浓度与左轨高度（内联 CSS 变量，颜色表留在核心）。
///
/// `--rail` 是 0–1 的比例：格子按百分比用它，图例 swatch 按 16px × 比例用它。
pub(super) fn heat_style(level: u8) -> String {
  let lv = level.clamp(1, 4);
  format!(
    "--heat:{}%;--rail:{}",
    heat_percent(lv),
    f64::from(lv) * 0.25
  )
}
