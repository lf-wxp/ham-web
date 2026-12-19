//! LoRa 身份卡示意图形：CSS 线性调频（chirp）曲线点串。
//!
//! 采样沿用设计板 `pg_lora.js` 的 `S9.lorPoints` 与公式
//! `24 - 8 * sin(0.06 * x + 0.0022 * x * x)`（x 从 8 到 72、步长 2，保留一位小数）。
//! 只表示「频率随时间扫过」，不是实测波形；网状与骨干图形是固定的坐标点，不在此生成。

use std::fmt::Write;
use std::sync::LazyLock;

/// CSS 线性调频示意曲线（33 个点）。
pub static CHIRP: LazyLock<String> = LazyLock::new(|| {
  let mut points = String::with_capacity(33 * 8);
  let mut x = 8u32;
  while x <= 72 {
    if x != 8 {
      points.push(' ');
    }
    let xf = f64::from(x);
    let y = 24.0 - 8.0 * (0.06 * xf + 0.0022 * xf * xf).sin();
    let _ = write!(points, "{x},{y:.1}");
    x += 2;
  }
  points
});

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn chirp_trace_keeps_sampling_and_precision() {
    let points: Vec<&str> = CHIRP.split(' ').collect();
    assert_eq!(points.len(), 33);
    assert_eq!(points[0], "8,19.3");
    assert_eq!(points[16], "40,26.8");
    assert_eq!(points[32], "72,24.1");
    for (step, point) in points.iter().enumerate() {
      let (x, y) = point.split_once(',').expect("点应含逗号");
      assert_eq!(x.parse::<usize>().expect("x"), 8 + step * 2);
      assert_eq!(y.split_once('.').map(|(_, d)| d.len()), Some(1));
      let y: f64 = y.parse().expect("y");
      assert!((8.0..=40.0).contains(&y));
    }
  }
}
