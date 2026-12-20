//! 数字信号处理小图点串：采样监看的连续 / 采样 / 量化三条迹线、接收链六站迹线与五种窗形包络。
//!
//! 采样沿用设计板 `pg_dsp.js` 的 `S9.dspLine` / `S9.dspTrace` / `S9.dspStageTrace` /
//! `S9.dspWindowShape`（每 2 个单位取一点、纵坐标保留一位小数），只在首次取用时生成。
//! 只表达形态与方向，不是实测曲线；页面里的装饰图形整体 `aria-hidden`，语义由文字承担。

use std::fmt::Write;
use std::sync::LazyLock;

use super::WindowKind;

/// 一条竖线（stem）的横坐标与纵坐标字符串（一位小数）。
pub struct GlyphStem {
  pub x: u32,
  pub y: String,
}

/// 每 2 个单位取一点的折线点串：`x,y y x,y …`。
fn polyline(x0: u32, x1: u32, step: u32, y: impl Fn(f64) -> f64) -> String {
  let count = ((x1 - x0) / step + 1) as usize;
  let mut out = String::with_capacity(count * 8);
  let mut x = x0;
  while x <= x1 {
    if x != x0 {
      out.push(' ');
    }
    let _ = write!(out, "{x},{:.1}", y(f64::from(x)));
    x += step;
  }
  out
}

/// 沿 `x0..=x1` 按 `step` 生成竖线（`x` 为原坐标，不带平移；第 1 站的平移在 [`trace_shifted`]）。
fn stems(x0: u32, x1: u32, step: u32, y: impl Fn(f64) -> f64) -> Vec<GlyphStem> {
  let mut out = Vec::new();
  let mut x = x0;
  while x <= x1 {
    out.push(GlyphStem {
      x,
      y: format!("{:.1}", y(f64::from(x))),
    });
    x += step;
  }
  out
}

/// 接收链第 1 站左段：弱信号（`0..=54` 右移 4）。
fn trace_shifted(x0: u32, x1: u32, shift: u32, y: impl Fn(f64) -> f64) -> String {
  let mut out = String::new();
  let mut x = x0;
  while x <= x1 {
    if x != x0 {
      out.push(' ');
    }
    let _ = write!(out, "{},{:.1}", x + shift, y(f64::from(x)));
    x += 2;
  }
  out
}

/// 采样监看：连续正弦迹线（也作「采样」的虚线底稿）。
pub static MONITOR_WAVE: LazyLock<String> =
  LazyLock::new(|| polyline(0, 132, 2, |x| 18.0 - 10.0 * (x * 0.1).sin()));

/// 采样监看：「采样」等间隔竖线（`6..=126`，步长 12）。
pub static MONITOR_STEMS: LazyLock<Vec<GlyphStem>> =
  LazyLock::new(|| stems(6, 126, 12, |x| 18.0 - 10.0 * (x * 0.1).sin()));

/// 采样监看：「量化」把正弦吸到 4 个电平后的阶梯路径。
///
/// 4 个电平只表示「幅度被离散成有限档」，与原文的 8 / 12 / 16 位无关。
pub static MONITOR_QUANTIZED_STEP: LazyLock<String> = LazyLock::new(|| {
  const LEVELS: [f64; 4] = [-7.0, -2.3, 2.3, 7.0];
  let mut d = String::with_capacity(16 * 16);
  let mut x = 6u32;
  while x <= 126 {
    let raw = (f64::from(x) * 0.1).sin() * 10.0;
    let level = LEVELS
      .into_iter()
      .reduce(|a, b| {
        if (b - raw).abs() < (a - raw).abs() {
          b
        } else {
          a
        }
      })
      .unwrap_or(0.0);
    let y = 18.0 - level;
    if x == 6 {
      let _ = write!(d, "M{x} {y:.1}");
    } else {
      let _ = write!(d, "H{x} V{y:.1}");
    }
    x += 8;
  }
  d
});

/// 接收链第 1 站左段：弱正弦。
pub static STAGE1_WEAK: LazyLock<String> =
  LazyLock::new(|| trace_shifted(0, 54, 4, |x| 22.0 - 4.0 * (x * 0.32).sin()));
/// 接收链第 1 站右段：放大后的同相正弦。
pub static STAGE1_STRONG: LazyLock<String> =
  LazyLock::new(|| trace_shifted(0, 54, 74, |x| 22.0 - 12.0 * (x * 0.32).sin()));

/// 接收链第 3 站：抽样前的连续底稿。
pub static STAGE3_WAVE: LazyLock<String> =
  LazyLock::new(|| polyline(0, 132, 2, |x| 22.0 - 10.0 * (x * 0.13).sin()));
/// 接收链第 3 站：等间隔抽样竖线。
pub static STAGE3_STEMS: LazyLock<Vec<GlyphStem>> =
  LazyLock::new(|| stems(8, 124, 10, |x| 22.0 - 10.0 * (x * 0.13).sin()));

/// 接收链第 4 站：抽取前的密抽样竖线。
pub static STAGE4_DENSE: LazyLock<Vec<GlyphStem>> =
  LazyLock::new(|| stems(6, 62, 6, |x| 22.0 - 9.0 * (x * 0.18).sin()));
/// 接收链第 4 站：抽取后保留的稀疏竖线。
pub static STAGE4_SPARSE: LazyLock<Vec<GlyphStem>> =
  LazyLock::new(|| stems(82, 124, 14, |x| 22.0 - 9.0 * (x * 0.18).sin()));

/// 接收链第 6 站：输出正弦。
pub static STAGE6_WAVE: LazyLock<String> =
  LazyLock::new(|| polyline(0, 108, 2, |x| 24.0 - 8.0 * (x * 0.26).sin()));

fn window_trace(envelope: impl Fn(f64) -> f64) -> String {
  let mut out = String::with_capacity(51 * 9);
  let mut x = 0u32;
  while x <= 100 {
    if x != 0 {
      out.push(' ');
    }
    let t = f64::from(x) / 100.0;
    let a = envelope(t);
    let y = 25.0 - a * 16.0;
    let _ = write!(out, "{x},{y:.1}");
    x += 2;
  }
  out
}

static WINDOW_HANN: LazyLock<String> =
  LazyLock::new(|| window_trace(|t| 0.5 - 0.5 * (std::f64::consts::TAU * t).cos()));
static WINDOW_HAMMING: LazyLock<String> =
  LazyLock::new(|| window_trace(|t| 0.54 - 0.46 * (std::f64::consts::TAU * t).cos()));
static WINDOW_BLACKMAN: LazyLock<String> = LazyLock::new(|| {
  window_trace(|t| {
    0.42 - 0.5 * (std::f64::consts::TAU * t).cos() + 0.08 * (2.0 * std::f64::consts::TAU * t).cos()
  })
});
static WINDOW_FLATTOP: LazyLock<String> = LazyLock::new(|| {
  window_trace(|t| {
    let tau = std::f64::consts::TAU * t;
    0.215_578_95 - 0.416_631_58 * tau.cos() + 0.277_263_158 * (2.0 * tau).cos()
      - 0.083_578_947 * (3.0 * tau).cos()
      + 0.006_947_368 * (4.0 * tau).cos()
  })
});

/// 窗形包络折线；矩形窗由页面直接画直角路径，返回 `None`。
#[must_use]
pub fn window_points(kind: WindowKind) -> Option<&'static str> {
  match kind {
    WindowKind::Rect => None,
    WindowKind::Hann => Some(WINDOW_HANN.as_str()),
    WindowKind::Hamming => Some(WINDOW_HAMMING.as_str()),
    WindowKind::Blackman => Some(WINDOW_BLACKMAN.as_str()),
    WindowKind::Flattop => Some(WINDOW_FLATTOP.as_str()),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  fn count_points(points: &str) -> usize {
    points.split(' ').count()
  }

  fn first_point(points: &str) -> &str {
    points.split(' ').next().expect("非空点串")
  }

  fn last_point(points: &str) -> &str {
    points.split(' ').next_back().expect("非空点串")
  }

  #[test]
  fn monitor_traces_keep_sampling_and_precision() {
    assert_eq!(count_points(&MONITOR_WAVE), 67);
    assert_eq!(first_point(&MONITOR_WAVE), "0,18.0");
    assert_eq!(last_point(&MONITOR_WAVE), "132,12.1");
    assert_eq!(MONITOR_STEMS.len(), 11);
    assert_eq!(MONITOR_STEMS[0].x, 6);
    assert_eq!(MONITOR_STEMS[10].x, 126);
    assert_eq!(MONITOR_STEMS[0].y, "12.4");
    assert_eq!(MONITOR_STEMS[10].y, "17.7");
    let step = &*MONITOR_QUANTIZED_STEP;
    assert!(step.starts_with("M6 11.0"));
    assert!(step.ends_with("H126 V15.7"));
    assert_eq!(step.matches('H').count(), 15);
  }

  #[test]
  fn stage_traces_match_the_design_board_sampling() {
    assert_eq!(count_points(&STAGE1_WEAK), 28);
    assert_eq!(count_points(&STAGE1_STRONG), 28);
    assert!(first_point(&STAGE1_WEAK).starts_with("4,"));
    assert!(first_point(&STAGE1_STRONG).starts_with("74,"));
    assert_eq!(count_points(&STAGE3_WAVE), 67);
    assert_eq!(STAGE3_STEMS.len(), 12);
    assert_eq!(STAGE3_STEMS[0].x, 8);
    assert_eq!(STAGE3_STEMS[11].x, 118);
    assert_eq!(STAGE4_DENSE.len(), 10);
    assert_eq!(STAGE4_DENSE[0].x, 6);
    assert_eq!(STAGE4_DENSE[9].x, 60);
    assert_eq!(STAGE4_SPARSE.len(), 4);
    assert_eq!(STAGE4_SPARSE[3].x, 124);
    assert_eq!(count_points(&STAGE6_WAVE), 55);
    assert_eq!(
      last_point(&STAGE6_WAVE).split_once(',').map(|(x, _)| x),
      Some("108")
    );
  }

  #[test]
  fn window_envelopes_stay_within_the_view_box() {
    assert_eq!(window_points(WindowKind::Rect), None);
    for (kind, first, middle, last) in [
      (WindowKind::Hann, "0,25.0", "50,9.0", "100,25.0"),
      (WindowKind::Hamming, "0,23.7", "50,9.0", "100,23.7"),
      (WindowKind::Blackman, "0,25.0", "50,9.0", "100,25.0"),
      (WindowKind::Flattop, "0,25.0", "50,9.0", "100,25.0"),
    ] {
      let points = window_points(kind).expect("非矩形窗应有包络");
      assert_eq!(count_points(points), 51);
      assert_eq!(first_point(points), first, "{kind:?} 起点");
      assert_eq!(points.split(' ').nth(25), Some(middle), "{kind:?} 中点");
      assert_eq!(last_point(points), last, "{kind:?} 终点");
      for point in points.split(' ') {
        let (x, y) = point.split_once(',').expect("点应含逗号");
        assert!(x.parse::<u32>().is_ok());
        assert_eq!(y.split_once('.').map(|(_, d)| d.len()), Some(1));
        let y: f64 = y.parse().expect("y 应为数字");
        assert!((8.0..=26.2).contains(&y), "{kind:?} y={y} 越界");
      }
    }
  }
}
