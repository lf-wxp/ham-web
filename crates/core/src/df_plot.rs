//! 交汇几何示意：把测向点、交点与 95% 误差椭圆投影到 320 × 220 的小画布。
//!
//! 纯几何（不依赖浏览器与方向）：交点固定在画布中心，测向点按局部切平面等距投影、
//! 两轴同一比例缩放进绘图区（北在上、东在右）；误差椭圆按真实长短轴比例绘制，过小时
//! 等比放大到可读下限、过大时等比收进绘图区上限。方位线上的箭头停在椭圆外缘，不压住
//! 交点。整幅图只是示意，不标坐标刻度或距离读数。

use crate::df_fix::{DfBearing, DfFix, EARTH_R};

/// 逻辑画布尺寸（产品 SVG 的 `viewBox`）。
pub const DF_PLOT_W: f64 = 320.0;
pub const DF_PLOT_H: f64 = 220.0;

/// 绘图区（留出四周给站点标签、交汇点注与指北针）。
const PLOT_LEFT: f64 = 34.0;
const PLOT_TOP: f64 = 26.0;
const PLOT_BOTTOM: f64 = 184.0;
/// 测向点全重合时的最小半跨度（米），避免缩放分母为 0。
const MIN_HALF_SPAN_M: f64 = 50.0;
/// 椭圆可读性下限与上限（半轴像素）：太小的椭圆放大到下限，太大的收回到上限。
const MIN_ELLIPSE_PX: f64 = 16.0;
const MAX_ELLIPSE_PX: f64 = 60.0;
/// 方位线箭头停在椭圆外缘之外这一点距离，不压住交点与椭圆。
const LINE_STOP_EXTRA: f64 = 6.0;
/// 长轴线相对椭圆长半轴的伸展倍数。
const AXIS_REACH: f64 = 1.45;

/// 画布坐标（像素）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PlotPoint {
  pub x: f64,
  pub y: f64,
}

/// 一个测向站及其指向交点的方位线（线段终点是箭头尖）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PlotStation {
  /// 站点字母（A / B / C / D…，按参与解算的方位线顺序）。
  pub label: char,
  pub x: f64,
  pub y: f64,
  pub tip_x: f64,
  pub tip_y: f64,
}

/// 95% 误差椭圆与长轴线。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PlotEllipse {
  pub cx: f64,
  pub cy: f64,
  /// 长半轴 / 短半轴（像素），保持真实长短轴比例。
  pub rx: f64,
  pub ry: f64,
  /// SVG `rotate()` 角度（顺时针、从 +x 起算）：长轴方位角 − 90°。
  pub rotation_deg: f64,
  pub axis_start: PlotPoint,
  pub axis_end: PlotPoint,
  /// 半轴是否为了可读性放大或收小过。
  pub scaled: bool,
}

/// 交汇几何示意的全部绘制数据。
#[derive(Debug, Clone, PartialEq)]
pub struct DfPlot {
  /// 逻辑画布宽度（`viewBox` 宽；高度恒为 [`DF_PLOT_H`]）。
  pub width: f64,
  pub stations: Vec<PlotStation>,
  pub fix: PlotPoint,
  pub ellipse: PlotEllipse,
}

/// 由参与解算的方位线与交汇结果生成几何示意（设计基准宽度 320 × 220）。
#[must_use]
pub fn df_plot(bearings: &[DfBearing], fix: &DfFix) -> DfPlot {
  df_plot_for_width(bearings, fix, DF_PLOT_W)
}

/// 按目标逻辑宽度重绘几何示意（高度恒为 [`DF_PLOT_H`]）。
///
/// 页内示意按 SVG 盒子的宽高比重算 `viewBox` 宽度后调用它：测向点、交点、椭圆与
/// 方位线在横向展开的绘图区里保持同一比例尺（方位角不变形），圆点半径、文字字号与
/// 描边保持原单位。宽度无效或过窄时回退到基准宽度 320。
#[must_use]
pub fn df_plot_for_width(bearings: &[DfBearing], fix: &DfFix, view_width: f64) -> DfPlot {
  let view_width = if view_width.is_finite() && view_width >= 160.0 {
    view_width
  } else {
    DF_PLOT_W
  };
  // 以交点为原点做局部切平面投影（x 东、y 北，单位米），与 `solve` 同一套近似。
  let lat0 = fix.lat.to_radians();
  let lon0 = fix.lon;
  let local = |bearing: &DfBearing| -> (f64, f64) {
    let lat = bearing.lat.to_radians();
    let dlon = (bearing.lon - lon0 + 180.0).rem_euclid(360.0) - 180.0;
    let x = dlon.to_radians() * ((lat0 + lat) / 2.0).cos() * EARTH_R;
    let y = (lat - lat0) * EARTH_R;
    (x, y)
  };
  let points: Vec<(f64, f64)> = bearings.iter().map(local).collect();

  // 以交点为中心取对称跨度，两轴同一比例，保证不拉伸且交点居中。
  let max_x = points
    .iter()
    .map(|point| point.0.abs())
    .fold(MIN_HALF_SPAN_M, f64::max);
  let max_y = points
    .iter()
    .map(|point| point.1.abs())
    .fold(MIN_HALF_SPAN_M, f64::max);
  let half_w = (view_width - 2.0 * PLOT_LEFT) / 2.0;
  let half_h = (PLOT_BOTTOM - PLOT_TOP) / 2.0;
  let scale = (half_w / max_x).min(half_h / max_y);
  let cx = view_width / 2.0;
  let cy = (PLOT_TOP + PLOT_BOTTOM) / 2.0;

  // 椭圆：长短轴同乘一个系数（放大到可读下限或收进上限），比例与朝向不变。
  let raw_rx = fix.semi_major_m.max(0.0) * scale;
  let raw_ry = fix.semi_minor_m.clamp(0.0, fix.semi_major_m.max(0.0)) * scale;
  let (rx, ry, scaled) = if raw_rx <= f64::EPSILON {
    (0.0, 0.0, false)
  } else {
    let target_rx = raw_rx.clamp(MIN_ELLIPSE_PX, MAX_ELLIPSE_PX);
    let factor = target_rx / raw_rx;
    (target_rx, raw_ry * factor, (factor - 1.0).abs() > 1e-6)
  };
  let rotation_deg = (fix.major_bearing_deg - 90.0).rem_euclid(360.0);
  let bearing_rad = fix.major_bearing_deg.to_radians();
  let axis_reach = rx * AXIS_REACH;
  let (dx, dy) = (bearing_rad.sin(), -bearing_rad.cos());
  let ellipse = PlotEllipse {
    cx,
    cy,
    rx,
    ry,
    rotation_deg,
    axis_start: PlotPoint {
      x: cx - dx * axis_reach,
      y: cy - dy * axis_reach,
    },
    axis_end: PlotPoint {
      x: cx + dx * axis_reach,
      y: cy + dy * axis_reach,
    },
    scaled,
  };

  let stop_dist = rx.max(ry) + LINE_STOP_EXTRA;
  let stations = points
    .iter()
    .enumerate()
    .map(|(index, &(x_m, y_m))| {
      let sx = cx + x_m * scale;
      let sy = cy - y_m * scale;
      let (vx, vy) = (cx - sx, cy - sy);
      let dist = (vx * vx + vy * vy).sqrt();
      let (ux, uy) = if dist > 1e-6 {
        (vx / dist, vy / dist)
      } else {
        (0.0, -1.0)
      };
      let stop = stop_dist.min(dist * 0.8);
      PlotStation {
        label: char::from(b'A' + u8::try_from(index % 26).unwrap_or(0)),
        x: sx,
        y: sy,
        tip_x: cx - ux * stop,
        tip_y: cy - uy * stop,
      }
    })
    .collect();

  DfPlot {
    width: view_width,
    stations,
    fix: PlotPoint { x: cx, y: cy },
    ellipse,
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  fn offset(lat: f64, lon: f64, bearing_deg: f64, dist_m: f64) -> (f64, f64) {
    let d = dist_m / EARTH_R;
    let br = bearing_deg.to_radians();
    let lat_rad = lat.to_radians();
    let lat2 = lat_rad + d * br.cos();
    let lon2 = lon.to_radians() + d * br.sin() / lat_rad.cos();
    (lat2.to_degrees(), lon2.to_degrees())
  }

  fn bearings_around(lat: f64, lon: f64) -> Vec<DfBearing> {
    [0.0, 120.0, 240.0]
      .iter()
      .map(|&brg| {
        let (b_lat, b_lon) = offset(lat, lon, brg, 5000.0);
        DfBearing {
          lat: b_lat,
          lon: b_lon,
          azimuth_deg: (brg + 180.0).rem_euclid(360.0),
          sigma_deg: 2.0,
        }
      })
      .collect()
  }

  fn fix_with(major_m: f64, minor_m: f64, bearing_deg: f64) -> DfFix {
    DfFix {
      lat: 39.9,
      lon: 116.4,
      semi_major_m: major_m,
      semi_minor_m: minor_m,
      major_bearing_deg: bearing_deg,
      rms_deg: 0.0,
      used: 3,
      behind: 0,
    }
  }

  #[test]
  fn plot_keeps_stations_and_fix_inside_the_drawing_area() {
    let bearings = bearings_around(39.9, 116.4);
    let plot = df_plot(&bearings, &fix_with(350.0, 340.0, 71.0));
    assert_eq!(plot.stations.len(), 3);
    assert_eq!(
      plot.stations.iter().map(|s| s.label).collect::<Vec<_>>(),
      ['A', 'B', 'C']
    );
    assert_eq!(plot.fix, PlotPoint { x: 160.0, y: 105.0 });
    for station in &plot.stations {
      assert!(station.x >= PLOT_LEFT - 0.01 && station.x <= DF_PLOT_W - PLOT_LEFT + 0.01);
      assert!(station.y >= PLOT_TOP - 0.01 && station.y <= PLOT_BOTTOM + 0.01);
      // 箭头尖停在交点附近，但不在交点上。
      let dist =
        ((station.tip_x - plot.fix.x).powi(2) + (station.tip_y - plot.fix.y).powi(2)).sqrt();
      assert!(dist > 0.5, "箭头尖压住了交点：{dist}");
      // 箭头方向从站点指向交点。
      let along = (plot.fix.x - station.x) * (station.tip_x - station.x)
        + (plot.fix.y - station.y) * (station.tip_y - station.y);
      assert!(along > 0.0);
    }
    // 三点均匀分布在交点周围。
    let centered = plot
      .stations
      .iter()
      .map(|s| (s.x - plot.fix.x, s.y - plot.fix.y))
      .fold((0.0, 0.0), |acc, p| (acc.0 + p.0, acc.1 + p.1));
    assert!(centered.0.abs() < 1e-6 && centered.1.abs() < 1e-6);
  }

  #[test]
  fn plot_preserves_ellipse_aspect_and_bearing() {
    let bearings = bearings_around(39.9, 116.4);
    let fix = fix_with(500.0, 100.0, 30.0);
    let plot = df_plot(&bearings, &fix);
    let ellipse = plot.ellipse;
    // 实际 500 m 在 5 km 跨度下约 12 px（小于可读下限 16 px），等比放大后比例仍是 5:1。
    assert!(ellipse.rx >= MIN_ELLIPSE_PX - 1e-6);
    assert!((ellipse.rx / ellipse.ry - 5.0).abs() < 1e-6);
    // 长轴方位 30°（北偏东 30°）→ SVG rotate(30 - 90) = 300°。
    assert!((ellipse.rotation_deg - 300.0).abs() < 1e-6);
    // 长轴线沿方位 30°：dx = sin30 = 0.5, dy = -cos30。
    let vx = ellipse.axis_end.x - ellipse.axis_start.x;
    let vy = ellipse.axis_end.y - ellipse.axis_start.y;
    let len = (vx * vx + vy * vy).sqrt();
    assert!((vx / len - 0.5).abs() < 1e-6);
    assert!((vy / len + 30f64.to_radians().cos()).abs() < 1e-6);
  }

  #[test]
  fn plot_scales_tiny_up_and_huge_down_without_changing_ratio() {
    let bearings = bearings_around(39.9, 116.4);
    let tiny = df_plot(&bearings, &fix_with(10.0, 4.0, 0.0)).ellipse;
    assert!((tiny.rx - MIN_ELLIPSE_PX).abs() < 1e-6);
    assert!((tiny.rx / tiny.ry - 2.5).abs() < 1e-6);
    assert!(tiny.scaled);
    let huge = df_plot(&bearings, &fix_with(5_000_000.0, 1_000_000.0, 0.0)).ellipse;
    assert!((huge.rx - MAX_ELLIPSE_PX).abs() < 1e-6);
    assert!((huge.rx / huge.ry - 5.0).abs() < 1e-6);
    assert!(huge.scaled);
    // 正好落在可读区间的椭圆不缩放。
    let natural = df_plot(&bearings, &fix_with(2_000.0, 1_200.0, 0.0)).ellipse;
    assert!(!natural.scaled);
    assert!((natural.rx / natural.ry - 2000.0 / 1200.0).abs() < 1e-6);
  }

  #[test]
  fn plot_survives_degenerate_geometry() {
    // 两个站点与交点重合：跨度兜底到最小半跨度，坐标仍有限。
    let same = DfBearing {
      lat: 39.9,
      lon: 116.4,
      azimuth_deg: 0.0,
      sigma_deg: 2.0,
    };
    let fix = DfFix {
      lat: 39.9,
      lon: 116.4,
      semi_major_m: 0.0,
      semi_minor_m: 0.0,
      major_bearing_deg: 0.0,
      rms_deg: 0.0,
      used: 2,
      behind: 0,
    };
    let plot = df_plot(&[same, same], &fix);
    assert_eq!(plot.ellipse.rx, 0.0);
    assert_eq!(plot.ellipse.ry, 0.0);
    for station in &plot.stations {
      assert!(station.x.is_finite() && station.y.is_finite());
      assert!(station.x >= PLOT_LEFT && station.x <= DF_PLOT_W - PLOT_LEFT);
      assert!(station.y >= PLOT_TOP && station.y <= PLOT_BOTTOM);
    }
    assert_eq!(plot.stations[1].label, 'B');
  }

  #[test]
  fn wide_box_keeps_uniform_scale_and_centres_the_fix() {
    let bearings = bearings_around(39.9, 116.4);
    let fix = fix_with(500.0, 100.0, 30.0);
    let base = df_plot(&bearings, &fix);
    let wide = df_plot_for_width(&bearings, &fix, 520.0);
    assert_eq!(wide.width, 520.0);
    assert_eq!(wide.fix, PlotPoint { x: 260.0, y: 105.0 });
    for (narrow_station, wide_station) in base.stations.iter().zip(&wide.stations) {
      assert_eq!(narrow_station.label, wide_station.label);
      // 画布变宽只多出两侧留白：站点相对交点的像素偏移两档完全相同（同一比例尺，
      // 方位角与正形图元都不变形）。
      assert!((wide_station.x - wide.fix.x - (narrow_station.x - base.fix.x)).abs() < 1e-9);
      assert!((wide_station.y - wide.fix.y - (narrow_station.y - base.fix.y)).abs() < 1e-9);
      assert!(wide_station.x >= PLOT_LEFT - 0.01 && wide_station.x <= 520.0 - PLOT_LEFT + 0.01);
      assert!(wide_station.y >= PLOT_TOP - 0.01 && wide_station.y <= PLOT_BOTTOM + 0.01);
    }
    assert!((wide.ellipse.rx / wide.ellipse.ry - base.ellipse.rx / base.ellipse.ry).abs() < 1e-6);
    assert!((wide.ellipse.rotation_deg - base.ellipse.rotation_deg).abs() < 1e-6);
    // 无效宽度回退到基准宽度。
    assert_eq!(df_plot_for_width(&bearings, &fix, 0.0).width, DF_PLOT_W);
  }

  #[test]
  fn width_limited_geometry_spreads_with_the_box() {
    // 两个站点分居目标东西两侧、南北偏移很小：横向跨度远大于纵向，比例尺由宽度项决定，
    // 画布变宽时站点间距按同一比例尺线性拉开，而不是只在两侧多出留白。
    let target = (39.9, 116.4);
    let bearings: Vec<DfBearing> = [75.0, 255.0]
      .iter()
      .map(|&brg| {
        let (lat, lon) = offset(target.0, target.1, brg, 5000.0);
        DfBearing {
          lat,
          lon,
          azimuth_deg: (brg + 180.0).rem_euclid(360.0),
          sigma_deg: 2.0,
        }
      })
      .collect();
    let fix = fix_with(500.0, 100.0, 90.0);
    let base = df_plot(&bearings, &fix);
    let wide = df_plot_for_width(&bearings, &fix, 520.0);
    let spread = |plot: &DfPlot| {
      let xs: Vec<f64> = plot.stations.iter().map(|station| station.x).collect();
      xs.iter().cloned().fold(f64::MIN, f64::max) - xs.iter().cloned().fold(f64::MAX, f64::min)
    };
    // 两档都由宽度项定尺：站点横向占满绘图区（画布宽减两侧留白；两站点纬度略有差异，
    // 横向偏移不完全对称，容差取 0.1 px）。
    let base_half_w = (DF_PLOT_W - 2.0 * PLOT_LEFT) / 2.0;
    let wide_half_w = (520.0 - 2.0 * PLOT_LEFT) / 2.0;
    assert!((spread(&base) - 2.0 * base_half_w).abs() < 0.1);
    assert!((spread(&wide) - 2.0 * wide_half_w).abs() < 0.1);
    // 间距随画布宽度同比例放大（不是只有留白变多）。
    assert!(
      (spread(&wide) / spread(&base) - wide_half_w / base_half_w).abs() < 1e-9,
      "wide/base = {}, expected {}",
      spread(&wide) / spread(&base),
      wide_half_w / base_half_w
    );
    assert!(spread(&wide) - spread(&base) > 150.0);
    for station in &wide.stations {
      assert!(station.y >= PLOT_TOP - 0.01 && station.y <= PLOT_BOTTOM + 0.01);
    }
    // 椭圆仍是等比放大，比例与朝向不变。
    assert!((wide.ellipse.rx / wide.ellipse.ry - base.ellipse.rx / base.ellipse.ry).abs() < 1e-6);
    assert!((wide.ellipse.rotation_deg - base.ellipse.rotation_deg).abs() < 1e-6);
  }
}
