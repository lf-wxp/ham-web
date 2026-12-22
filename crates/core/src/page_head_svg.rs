//! 页头示意 SVG 的响应式重绘几何。
//!
//! 窄屏页头右栏落到页头下方并铺满宽度时，图形不能横向拉伸、也不能把卡片等比拉高：
//! 保持图形自身高度上限不变，把 viewBox 宽度按当前显示宽度重算，再按新坐标系排布
//! 网格、曲线、节点与标签。这里只做纯计算，DOM 观察与渲染在 `crates/app`。

/// 过境窗原始 viewBox 宽高与窄屏高度上限（与 `60-weather-sat.css` / 设计板一致）。
pub const PASS_VIEW_WIDTH: f64 = 280.0;
pub const PASS_VIEW_HEIGHT: f64 = 156.0;
pub const PASS_MAX_HEIGHT: f64 = 165.0;

/// SSTV 接收屏原始 viewBox 宽高与窄屏高度上限。
pub const SSTV_VIEW_WIDTH: f64 = 240.0;
pub const SSTV_VIEW_HEIGHT: f64 = 135.0;
pub const SSTV_MAX_HEIGHT: f64 = 167.0;

fn num(value: f64) -> String {
  let rounded = (value * 100.0).round() / 100.0;
  let value = if rounded == 0.0 { 0.0 } else { rounded };
  if value.fract() == 0.0 {
    format!("{value:.0}")
  } else {
    let mut text = format!("{value:.2}");
    while text.ends_with('0') {
      text.pop();
    }
    text
  }
}

/// 按当前显示宽度算出新的 viewBox 宽度：显示高度不超过 `max_height`，
/// 宽度未超过原始比例时保持原 viewBox 宽度。
pub fn redraw_view_width(
  display_width: f64,
  base_width: f64,
  view_height: f64,
  max_height: f64,
) -> f64 {
  if !display_width.is_finite() || display_width <= 0.0 || base_width <= 0.0 || view_height <= 0.0 {
    return base_width;
  }
  let natural_height = display_width * view_height / base_width;
  let display_height = natural_height.min(max_height);
  if display_height <= 0.0 {
    return base_width;
  }
  (view_height * display_width / display_height).max(base_width)
}

/// 过境窗在美国气象卫星页头的重绘几何（viewBox 坐标系）。
pub struct WeatherPassGeometry {
  pub view_box: String,
  pub h_grid: String,
  pub v_grid: String,
  pub horizon: String,
  pub arc: String,
  pub center_line: String,
  pub satellite_rect_x: String,
  pub satellite_marks: String,
  pub window_bar: String,
  pub tca_x: String,
  pub los_x: String,
  pub pass_x: String,
}

/// 气象卫星接收页头过境窗几何：横向展开弧线与时间窗，图标 / 字号保持不变。
pub fn weather_pass_geometry(display_width: f64) -> WeatherPassGeometry {
  let vw = redraw_view_width(
    display_width,
    PASS_VIEW_WIDTH,
    PASS_VIEW_HEIGHT,
    PASS_MAX_HEIGHT,
  );
  let right = vw - 8.0;
  let cx = vw / 2.0;
  let h_grid = [26.0, 56.0, 86.0, 116.0]
    .iter()
    .map(|y| format!("M8 {y}H{}", num(right)))
    .collect::<Vec<_>>()
    .join("");
  let v_grid = [0.2, 0.4, 0.6, 0.8]
    .iter()
    .map(|t| format!("M{} 20v108", num(vw * t)))
    .collect::<Vec<_>>()
    .join("");
  WeatherPassGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(PASS_VIEW_HEIGHT)),
    h_grid,
    v_grid,
    horizon: format!("M8 124H{}", num(right)),
    arc: format!("M10 124Q{} -6 {} 124", num(cx), num(vw - 10.0)),
    center_line: format!("M{} 124v-64", num(cx)),
    satellite_rect_x: num(cx - 5.0),
    satellite_marks: format!(
      "M{} 59h-7M{} 59h7M{} 54v-3M{} 54v-3",
      num(cx - 5.0),
      num(cx + 5.0),
      num(cx - 3.0),
      num(cx + 3.0)
    ),
    window_bar: format!(
      "M10 134H{}M10 134v5M{} 134v5",
      num(vw - 10.0),
      num(vw - 10.0)
    ),
    tca_x: num(cx),
    los_x: num(vw - 10.0),
    pass_x: num(cx),
  }
}

/// SSTV 接收屏在美国气象卫星页头的重绘几何（viewBox 坐标系）。
pub struct SstvScreenGeometry {
  pub view_box: String,
  pub frame_width: String,
  pub scan_lines: String,
  pub sun_x: String,
  pub wave: String,
  pub baseline: String,
  pub corners: String,
  pub dashed: String,
}

fn rel_path(start_x: f64, start_y: f64, segments: &[(&str, &[f64])], sx: f64) -> String {
  let mut d = format!("M{} {}", num(start_x), num(start_y));
  for (cmd, vals) in segments {
    d.push(' ');
    d.push_str(cmd);
    d.push(' ');
    let parts: Vec<String> = vals
      .iter()
      .enumerate()
      .map(|(i, v)| if i % 2 == 0 { num(v * sx) } else { num(*v) })
      .collect();
    d.push_str(&parts.join(" "));
  }
  d
}

/// SSTV 慢扫描电视页头接收屏几何：横向拉长波形与扫描线，太阳 / 光标保持正圆。
pub fn sstv_screen_geometry(display_width: f64) -> SstvScreenGeometry {
  let vw = redraw_view_width(
    display_width,
    SSTV_VIEW_WIDTH,
    SSTV_VIEW_HEIGHT,
    SSTV_MAX_HEIGHT,
  );
  let right = vw - 8.0;
  let sun_x = 8.0 + (vw - 16.0) * (148.0 / 224.0);
  let sx = (vw - 64.0) / 176.0;
  let wave = rel_path(
    8.0,
    88.0,
    &[
      ("c", &[20.0, -10.0, 34.0, -26.0, 54.0, -22.0]),
      ("s", &[26.0, 14.0, 44.0, 10.0]),
      ("s", &[30.0, -16.0, 48.0, -14.0]),
      ("s", &[22.0, 6.0, 30.0, 8.0]),
    ],
    sx,
  );
  let scan_lines = [21.0, 34.0, 47.0, 60.0, 73.0, 86.0, 99.0, 112.0]
    .iter()
    .map(|y| format!("M8 {y}H{}", num(right)))
    .collect::<Vec<_>>()
    .join("");
  SstvScreenGeometry {
    view_box: format!("0 0 {} {}", num(vw), num(SSTV_VIEW_HEIGHT)),
    frame_width: num(vw - 16.0),
    scan_lines,
    sun_x: num(sun_x),
    wave,
    baseline: format!("M8 94H{}", num(right)),
    corners: format!("M8 12v-3M8 12H5M{} 123v3M{} 123h3", num(right), num(right)),
    dashed: format!("M8 123H{}", num(right)),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  fn approx(a: f64, b: f64) {
    assert!((a - b).abs() < 1e-6, "{a} != {b}");
  }

  #[test]
  fn view_width_keeps_original_until_height_cap() {
    assert_eq!(redraw_view_width(0.0, 280.0, 156.0, 165.0), 280.0);
    approx(redraw_view_width(296.0, 280.0, 156.0, 165.0), 280.0);
    let vw = redraw_view_width(720.0, 280.0, 156.0, 165.0);
    approx(720.0 * 156.0 / vw, 165.0);
    assert!(vw > 280.0);
  }

  #[test]
  fn weather_pass_redraw_keeps_geometry_at_natural_width() {
    let g = weather_pass_geometry(296.0);
    assert_eq!(g.view_box, "0 0 280 156");
    assert_eq!(g.h_grid, "M8 26H272M8 56H272M8 86H272M8 116H272");
    assert_eq!(g.arc, "M10 124Q140 -6 270 124");
    assert_eq!(g.satellite_rect_x, "135");
    assert_eq!(g.tca_x, "140");
    assert_eq!(g.los_x, "270");
    assert_eq!(g.pass_x, "140");

    let wide = weather_pass_geometry(720.0);
    assert!(wide.view_box.starts_with("0 0 "));
    assert_ne!(wide.los_x, g.los_x);
    assert_eq!(wide.tca_x, wide.pass_x);
  }

  #[test]
  fn sstv_redraw_keeps_geometry_at_natural_width() {
    let g = sstv_screen_geometry(296.0);
    assert_eq!(g.view_box, "0 0 240 135");
    assert_eq!(g.frame_width, "224");
    assert_eq!(g.sun_x, "156");
    assert_eq!(g.baseline, "M8 94H232");
    assert_eq!(g.dashed, "M8 123H232");
    assert_eq!(
      g.wave,
      "M8 88 c 20 -10 34 -26 54 -22 s 26 14 44 10 s 30 -16 48 -14 s 22 6 30 8"
    );

    let wide = sstv_screen_geometry(720.0);
    assert_eq!(wide.frame_width, "566.04");
    assert_eq!(wide.sun_x, "381.99");
    assert_ne!(wide.wave, g.wave);
  }
}
