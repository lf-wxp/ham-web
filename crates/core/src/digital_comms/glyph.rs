//! 数字通信示意图形：星座点与 FSK / MSK 波形。
//!
//! 采样沿用设计板 `pg_digital_comms.js`，MSK 换频时保持相位连续。
//! 只表示符号怎么排，不是实测图。页头星座监看
//! 与调制方式行共用同一份星座数据；波形同样只在首次取用时生成。

use std::fmt::Write;
use std::sync::LazyLock;

/// 星座示意种类（与 `Scheme::constellation` 对应）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Constellation {
  Bpsk,
  Qpsk,
  Psk8,
  Qam16,
}

impl Constellation {
  /// 与设计板 `glyph` / `data-kind` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Bpsk => "bpsk",
      Self::Qpsk => "qpsk",
      Self::Psk8 => "8psk",
      Self::Qam16 => "16qam",
    }
  }

  /// 返回 `(点坐标, 半径)`；坐标是设计板格式化后的字面值（8PSK 保留一位小数）。
  #[must_use]
  pub const fn spec(self) -> (&'static [(&'static str, &'static str)], &'static str) {
    match self {
      Self::Bpsk => (BPSK_DOTS, "2.2"),
      Self::Qpsk => (QPSK_DOTS, "2.2"),
      Self::Psk8 => (PSK8_DOTS, "2.2"),
      Self::Qam16 => (QAM16_DOTS, "1.9"),
    }
  }
}

/// BPSK：2 点。
pub const BPSK_DOTS: &[(&str, &str)] = &[("20", "24"), ("52", "24")];
/// QPSK：4 点。
pub const QPSK_DOTS: &[(&str, &str)] = &[("22", "14"), ("50", "14"), ("22", "34"), ("50", "34")];
/// 8PSK：圆周 8 点，按设计板 `toFixed(1)` 字面值。
pub const PSK8_DOTS: &[(&str, &str)] = &[
  ("36.0", "10.0"),
  ("45.9", "14.1"),
  ("50.0", "24.0"),
  ("45.9", "33.9"),
  ("36.0", "38.0"),
  ("26.1", "33.9"),
  ("22.0", "24.0"),
  ("26.1", "14.1"),
];
/// 16QAM：4×4 网格。
pub const QAM16_DOTS: &[(&str, &str)] = &[
  ("18", "12"),
  ("30", "12"),
  ("42", "12"),
  ("54", "12"),
  ("18", "20"),
  ("30", "20"),
  ("42", "20"),
  ("54", "20"),
  ("18", "28"),
  ("30", "28"),
  ("42", "28"),
  ("54", "28"),
  ("18", "36"),
  ("30", "36"),
  ("42", "36"),
  ("54", "36"),
];

fn trace(y: impl Fn(f64) -> f64, start: u32, end: u32) -> String {
  // 每点最多占 ` 64,18.3` 八个字节，按点数预留即可。
  let count = ((end - start) / 2 + 1) as usize;
  let mut points = String::with_capacity(count * 8);
  let mut x = start;
  while x <= end {
    if x != start {
      points.push(' ');
    }
    let _ = write!(points, "{x},{:.1}", y(f64::from(x)));
    x += 2;
  }
  points
}

/// FSK 上支路（较慢的正弦）。
pub static FSK_HIGH: LazyLock<String> =
  LazyLock::new(|| trace(|x| 14.0 - 5.0 * (x * 0.18).sin(), 0, 64));
/// FSK 下支路（较快的正弦）。
pub static FSK_LOW: LazyLock<String> =
  LazyLock::new(|| trace(|x| 32.0 - 5.0 * (x * 0.5).sin(), 0, 64));

const MSK_SWITCH: u32 = 36;

fn msk_y(x: f64) -> f64 {
  // 两段共用累计相位，换频只改变相位的增长率。
  let left = x.min(f64::from(MSK_SWITCH));
  let phase = left * 0.22 + (x - left) * 0.46;
  24.0 - 8.0 * phase.sin()
}

/// MSK / GFSK 前半段（0–36，较低频）。
pub static MSK_LEFT: LazyLock<String> = LazyLock::new(|| trace(msk_y, 0, MSK_SWITCH));
/// MSK / GFSK 后半段（36–72，换频后的连续波形）。
pub static MSK_RIGHT: LazyLock<String> = LazyLock::new(|| trace(msk_y, MSK_SWITCH, 72));

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn constellation_dots_match_the_design_board() {
    for (constellation, count, radius) in [
      (Constellation::Bpsk, 2, "2.2"),
      (Constellation::Qpsk, 4, "2.2"),
      (Constellation::Psk8, 8, "2.2"),
      (Constellation::Qam16, 16, "1.9"),
    ] {
      let (dots, r) = constellation.spec();
      assert_eq!(dots.len(), count);
      assert_eq!(r, radius);
      for (x, y) in dots {
        let x: f64 = x.parse().expect("x 应为数字");
        let y: f64 = y.parse().expect("y 应为数字");
        assert!((10.0..=62.0).contains(&x));
        assert!((8.0..=40.0).contains(&y));
      }
    }
    assert_eq!(Constellation::Bpsk.as_str(), "bpsk");
    assert_eq!(Constellation::Qpsk.as_str(), "qpsk");
    assert_eq!(Constellation::Psk8.as_str(), "8psk");
    assert_eq!(Constellation::Qam16.as_str(), "16qam");
    assert_eq!(PSK8_DOTS[0], ("36.0", "10.0"));
    assert_eq!(PSK8_DOTS[2], ("50.0", "24.0"));
    assert_eq!(QAM16_DOTS[0], ("18", "12"));
    assert_eq!(QAM16_DOTS[15], ("54", "36"));
  }

  #[test]
  fn msk_traces_share_the_frequency_switch_point() {
    let end = MSK_LEFT.split_whitespace().next_back().expect("左段末点");
    assert_eq!(MSK_RIGHT.split_whitespace().next(), Some(end));
  }

  #[test]
  fn waveform_traces_keep_the_original_sampling_and_precision() {
    for (trace, start, middle, end, count) in [
      (&*FSK_HIGH, "0,14.0 2,12.2", "32,16.5", "64,18.3", 33),
      (&*FSK_LOW, "0,32.0 2,27.8", "32,33.4", "64,29.2", 33),
      (&*MSK_LEFT, "0,24.0 2,20.6", "18,29.8", "36,16.0", 19),
      (&*MSK_RIGHT, "36,16.0 38,19.6", "54,27.8", "72,28.9", 19),
    ] {
      assert!(trace.starts_with(start));
      assert_eq!(trace.split(' ').nth(count / 2), Some(middle));
      assert!(trace.ends_with(end));
      let points: Vec<&str> = trace.split(' ').collect();
      assert_eq!(points.len(), count);
      for (step, point) in points.iter().enumerate() {
        let (x, y) = point.split_once(',').expect("点应含逗号");
        let base = if count == 19 && start.starts_with("36") {
          36
        } else {
          0
        };
        assert_eq!(x.parse::<usize>().expect("x"), base + step * 2);
        assert_eq!(y.split_once('.').map(|(_, d)| d.len()), Some(1));
        let y: f64 = y.parse().expect("y");
        assert!((8.0..=38.0).contains(&y));
      }
    }
  }
}
