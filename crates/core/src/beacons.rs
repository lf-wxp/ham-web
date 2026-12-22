//! NCDXF/IARU 国际信标网络（International Beacon Project）：
//! 18 个信标台在 5 个 HF 波段轮流发射，供判断传播路径开通情况。

/// 信标波段（波段名，频率 MHz）。
pub const BEACON_BANDS: &[(&str, f64)] = &[
  ("20m", 14.100),
  ("17m", 18.110),
  ("15m", 21.150),
  ("12m", 24.930),
  ("10m", 28.200),
];

/// 信标台（呼号，位置，洲），按轮询顺序排列。
pub const BEACONS: &[(&str, &str, &str)] = &[
  ("4U1UN", "联合国 · 美国纽约", "北美洲"),
  ("VE8AT", "加拿大", "北美洲"),
  ("W6WX", "美国", "北美洲"),
  ("KH6WO", "夏威夷", "太平洋"),
  ("ZL6B", "新西兰", "大洋洲"),
  ("VK6RBP", "澳大利亚", "大洋洲"),
  ("JA2IGY", "日本", "亚洲"),
  ("RR9O", "俄罗斯 · 亚洲", "亚洲"),
  ("VR2B", "香港", "亚洲"),
  ("4S7B", "斯里兰卡", "亚洲"),
  ("ZS6DN", "南非", "非洲"),
  ("5Z4B", "肯尼亚", "非洲"),
  ("4X6TU", "以色列", "亚洲"),
  ("OH2B", "芬兰", "欧洲"),
  ("CS3B", "马德拉", "欧洲"),
  ("LU4AA", "阿根廷", "南美洲"),
  ("OA4B", "秘鲁", "南美洲"),
  ("YV5B", "委内瑞拉", "南美洲"),
];

/// 递减功率 dash：每级下降 10 dB，用于估算路径损耗余量。
pub const DASH_POWERS: &[(&str, f64)] = &[
  ("第 1 划", 100.0),
  ("第 2 划", 10.0),
  ("第 3 划", 1.0),
  ("第 4 划", 0.1),
];

/// 一轮时长（秒）：18 台 × 10 秒。
pub const CYCLE_SECS: i64 = 180;
/// 每台信标的时隙（秒）。实际发射约 5–6 秒（呼号 + 4 个 1 秒 dash，末尾静默）。
pub const SLOT_SECS: i64 = 10;
/// 时隙进度条格数：每台 10 格，每格 1 秒。
pub const SLOT_CELLS: usize = SLOT_SECS as usize;

/// 「怎么看」三步标签：只摘正文里的词，不新增步骤。
pub const HOW_TO_LISTEN_TAGS: [&str; 3] = ["调谐", "判读", "时机"];

/// 4 级功率条的宽度（百分比）：按 −10 dB 等距示意，不是线性功率比例。
pub const DASH_BAR_WIDTHS: [&str; 4] = ["100%", "76%", "52%", "28%"];

/// 轮转盘一根刻度的 SVG 坐标（`viewBox="0 0 200 200"`，圆心 100,100）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct DialTick {
  pub x1: f64,
  pub y1: f64,
  pub x2: f64,
  pub y2: f64,
}

/// 轮转盘刻度相对 12 点钟方向的角度（弧度，顺时针为正）。
fn dial_angle(index: usize) -> f64 {
  let count = BEACONS.len().max(1);
  let step = 360.0 / count as f64;
  (-90.0 + (index % count) as f64 * step).to_radians()
}

/// 坐标保留一位小数，与设计板 `toFixed(1)` 的取值一致。
fn round1(value: f64) -> f64 {
  (value * 10.0).round() / 10.0
}

/// 第 `index` 根刻度；当前刻度更长（50 → 80），普通刻度（62 → 73）。
#[must_use]
pub fn dial_tick(index: usize, active: bool) -> DialTick {
  let angle = dial_angle(index);
  let (r1, r2) = if active { (50.0, 80.0) } else { (62.0, 73.0) };
  DialTick {
    x1: round1(100.0 + angle.cos() * r1),
    y1: round1(100.0 + angle.sin() * r1),
    x2: round1(100.0 + angle.cos() * r2),
    y2: round1(100.0 + angle.sin() * r2),
  }
}

/// 当前刻度指针的端点（从圆心指向半径 46 处）。
#[must_use]
pub fn dial_hand(index: usize) -> (f64, f64) {
  let angle = dial_angle(index);
  (
    round1(100.0 + angle.cos() * 46.0),
    round1(100.0 + angle.sin() * 46.0),
  )
}

/// 时隙进度条 10 格：前 `into` 格点亮（`into` 取 0..=10）。
#[must_use]
pub fn slot_progress_cells(into: i64) -> [bool; SLOT_CELLS] {
  let done = into.clamp(0, SLOT_SECS);
  std::array::from_fn(|i| (i as i64) < done)
}

/// 本台时隙剩余秒数（`into` 为进入该台的秒数 0..9）。
#[must_use]
pub fn slot_remaining(into: i64) -> i64 {
  SLOT_SECS - into.clamp(0, SLOT_SECS)
}

/// 本机 UTC epoch 秒格式化为 `HH:MM:SS`（UTC 日期，不受本地时区影响）。
#[must_use]
pub fn utc_clock(utc_epoch_secs: i64) -> String {
  let day = utc_epoch_secs.rem_euclid(86_400);
  format!("{:02}:{:02}:{:02}", day / 3600, (day % 3600) / 60, day % 60)
}

/// 由 UTC epoch 秒计算「当前信标下标」与「进入该台的秒数（0..9）」。
///
/// 轮询以 UTC 整 3 分钟边界对齐（epoch 0 = 1970-01-01T00:00:00Z 恰为周期起点）。
pub fn beacon_slot(utc_epoch_secs: i64) -> (usize, i64) {
  let cycle = utc_epoch_secs.rem_euclid(CYCLE_SECS); // 0..179
  ((cycle / SLOT_SECS) as usize, cycle % SLOT_SECS)
}

/// 由 UTC epoch 秒计算当前信标所在的波段下标（对应 [`BEACON_BANDS`]）。
///
/// 每 3 分钟切换一个波段，5 个波段轮完为 15 分钟。只靠 [`beacon_slot`] 无法知道
/// 当前在哪一频段 —— 收听时必须同时给出波段。
#[must_use]
pub fn beacon_band(utc_epoch_secs: i64) -> usize {
  (utc_epoch_secs.rem_euclid(CYCLE_SECS * BEACON_BANDS.len() as i64) / CYCLE_SECS) as usize
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn beacons_populated() {
    assert_eq!(BEACONS.len(), 18);
    assert_eq!(BEACON_BANDS.len(), 5);
    for (callsign, loc, region) in BEACONS {
      assert!(!callsign.is_empty());
      assert!(!loc.is_empty());
      assert!(!region.is_empty());
    }
  }

  #[test]
  fn dash_powers_descend_by_10db() {
    assert_eq!(DASH_POWERS.len(), 4);
    for i in 1..DASH_POWERS.len() {
      assert!((DASH_POWERS[i - 1].1 / DASH_POWERS[i].1 - 10.0).abs() < 1e-6);
    }
  }

  #[test]
  fn slot_cycle_boundaries() {
    assert_eq!(beacon_slot(0), (0, 0));
    assert_eq!(beacon_slot(9), (0, 9));
    assert_eq!(beacon_slot(10), (1, 0));
    assert_eq!(beacon_slot(179), (17, 9));
    assert_eq!(beacon_slot(180), (0, 0));
    // 设计板快照 06:24:13 UTC = 23,053 s：第 02 台（VE8AT），进入 3 s、剩余 7 s。
    assert_eq!(beacon_slot(23_053), (1, 3));
    assert_eq!(slot_remaining(3), 7);
    assert_eq!(slot_remaining(0), SLOT_SECS);
    assert_eq!(slot_remaining(99), 0);
  }

  #[test]
  fn cycle_and_arrays_stay_in_sync() {
    assert_eq!(BEACONS.len() as i64 * SLOT_SECS, CYCLE_SECS);
    assert_eq!(DASH_BAR_WIDTHS.len(), DASH_POWERS.len());
    assert_eq!(HOW_TO_LISTEN_TAGS.len(), 3);
    assert_eq!(SLOT_CELLS, 10);
  }

  #[test]
  fn dial_ticks_and_hand_follow_slot_angle() {
    // 第 01 根在 12 点钟：普通刻度 62→73、当前刻度 50→80，指针半径 46。
    assert_eq!(
      dial_tick(0, false),
      DialTick {
        x1: 100.0,
        y1: 38.0,
        x2: 100.0,
        y2: 27.0,
      }
    );
    assert_eq!(
      dial_tick(0, true),
      DialTick {
        x1: 100.0,
        y1: 50.0,
        x2: 100.0,
        y2: 20.0,
      }
    );
    assert_eq!(dial_hand(0), (100.0, 54.0));
    // 第 02 根在 -70°：刻度更长、更靠外，且与第 01 根不同。
    let second = dial_tick(1, true);
    assert_eq!(
      second,
      DialTick {
        x1: 117.1,
        y1: 53.0,
        x2: 127.4,
        y2: 24.8
      }
    );
    assert_eq!(dial_hand(1), (115.7, 56.8));
    assert_ne!(dial_tick(1, true), dial_tick(2, true));
    // 第 19 根绕回第 01 根。
    assert_eq!(dial_tick(BEACONS.len(), false), dial_tick(0, false));
  }

  #[test]
  fn progress_cells_light_prefix() {
    assert_eq!(slot_progress_cells(0), [false; SLOT_CELLS]);
    let three = slot_progress_cells(3);
    assert_eq!(three.iter().filter(|on| **on).count(), 3);
    assert!(three[..3].iter().all(|on| *on));
    assert!(three[3..].iter().all(|on| !*on));
    assert_eq!(slot_progress_cells(99), [true; SLOT_CELLS]);
    assert_eq!(slot_progress_cells(-1), [false; SLOT_CELLS]);
  }

  #[test]
  fn utc_clock_formats_epoch_seconds() {
    assert_eq!(utc_clock(0), "00:00:00");
    assert_eq!(utc_clock(23_053), "06:24:13");
    assert_eq!(utc_clock(86_399), "23:59:59");
    assert_eq!(utc_clock(-1), "23:59:59");
    assert_eq!(utc_clock(86_400 + 59), "00:00:59");
  }
}
