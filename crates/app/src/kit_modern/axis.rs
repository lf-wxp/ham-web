//! 对数频率轴刻度在轴与行轨道上的共享样式辅助。
//!
//! 模拟模式、数字模式与现代数字模式三页都用「百分比 `left` + `data-major` 等标记」
//! 把同一把对数尺画到轴和轨道上；小数位与标记取值只保留这一份实现。

/// 布尔标记在 `data-major` / `data-minor` 等属性上的取值（`"1"` / `"0"`）。
#[must_use]
pub fn flag_attr(on: bool) -> &'static str {
  if on { "1" } else { "0" }
}

/// 对数轴上百分比位置的 `left` 内联样式（两位小数）。
#[must_use]
pub fn left_style(percent: f64) -> String {
  format!("left:{percent:.2}%")
}

/// 进度填充条百分比宽度的内联样式（一位小数，与设计板 `53.3%` / `6.7%` 同口径）。
#[must_use]
pub fn width_style(percent: f64) -> String {
  format!("width:{percent:.1}%")
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn flag_and_left_style_match_the_axis_format() {
    assert_eq!(flag_attr(true), "1");
    assert_eq!(flag_attr(false), "0");
    assert_eq!(left_style(8.361_1), "left:8.36%");
    assert_eq!(left_style(0.0), "left:0.00%");
    assert_eq!(width_style(53.333_3), "width:53.3%");
    assert_eq!(width_style(6.666_7), "width:6.7%");
    assert_eq!(width_style(0.0), "width:0.0%");
  }
}
