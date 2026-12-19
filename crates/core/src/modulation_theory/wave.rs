//! 调制波形示意，取点公式沿用设计板 `S9.mdtWave`，不是实测数据。
//! 页头与方式行共用同一组点串，只有首次取用某条曲线时才计算。

use std::fmt::Write;
use std::sync::LazyLock;

fn trace(y: impl Fn(f64) -> f64) -> String {
  // 每个点含分隔空格最多占 ` 132,35.0` 九个字节。
  let mut points = String::with_capacity(67 * 9);
  for x in (0..=132).step_by(2) {
    if x != 0 {
      points.push(' ');
    }
    let _ = write!(points, "{x},{:.1}", y(f64::from(x)));
  }
  points
}

fn envelope(x: f64) -> f64 {
  4.0 + 11.0 * (0.5 + 0.5 * (x * 0.055 - 1.57).sin())
}

/// AM 上包络。
pub static AM_UPPER: LazyLock<String> = LazyLock::new(|| trace(|x| 20.0 - envelope(x)));
/// AM 下包络。
pub static AM_LOWER: LazyLock<String> = LazyLock::new(|| trace(|x| 20.0 + envelope(x)));
/// AM 已调波。
pub static AM: LazyLock<String> =
  LazyLock::new(|| trace(|x| 20.0 - envelope(x) * (x * 0.45).sin()));
/// FM 已调波。
pub static FM: LazyLock<String> =
  LazyLock::new(|| trace(|x| 20.0 - 9.0 * (0.16 * x + 1.8 * (x * 0.04).sin()).sin()));
/// PM 的未调制参考载波。
pub static PM_BASE: LazyLock<String> = LazyLock::new(|| trace(|x| 20.0 - 9.0 * (0.32 * x).sin()));
/// PM 已调波。
pub static PM: LazyLock<String> =
  LazyLock::new(|| trace(|x| 20.0 - 9.0 * (0.32 * x + 1.1 * (x * 0.04).sin()).sin()));

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn traces_keep_the_original_sampling_and_precision() {
    for (trace, start, middle, end) in [
      (&AM_UPPER, "0,16.0 2,16.0", "66,5.6", "132,13.6"),
      (&AM_LOWER, "0,24.0 2,24.0", "66,34.4", "132,26.4"),
      (&AM, "0,20.0 2,16.8", "66,34.2", "132,18.2"),
      (&FM, "0,20.0 2,16.0", "66,28.2", "132,13.8"),
      (&PM_BASE, "0,20.0 2,14.6", "66,13.1", "132,28.9"),
      (&PM, "0,20.0 2,14.0", "66,17.0", "132,24.1"),
    ] {
      let points = trace.as_str();
      assert!(points.starts_with(start));
      assert_eq!(points.split(' ').nth(33), Some(middle));
      assert!(points.ends_with(end));
      assert_eq!(points.split(' ').count(), 67);
      for (step, point) in points.split(' ').enumerate() {
        let (x, y) = point.split_once(',').unwrap();
        assert_eq!(x.parse::<usize>().unwrap(), step * 2);
        assert_eq!(y.split_once('.').unwrap().1.len(), 1);
        assert!((5.0..=35.0).contains(&y.parse::<f64>().unwrap()));
      }
    }
  }
}
