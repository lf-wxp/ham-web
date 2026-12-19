//! 模式专题共用读数校验和定位；两种数字模式逐档带单位，模拟模式另有共享单位与范围。

/// 解析只接受轴内的完整十进制读数；先判界再取整，避免把 49.9 Hz 画在 50 Hz 上。
pub(crate) fn parse_hz(number: &str, unit: &str, min_hz: u32, max_hz: u32) -> Option<u32> {
  let number = number.trim();
  if !number.bytes().all(|b| b.is_ascii_digit() || b == b'.')
    || number.starts_with('.')
    || number.ends_with('.')
  {
    return None;
  }
  let scale = if unit.eq_ignore_ascii_case("Hz") {
    1.0
  } else if unit.eq_ignore_ascii_case("kHz") {
    1_000.0
  } else {
    return None;
  };
  let hz = number.parse::<f64>().ok()? * scale;
  (f64::from(min_hz)..=f64::from(max_hz))
    .contains(&hz)
    .then(|| hz.round() as u32)
}

/// 数字模式各档独立带单位；任一档不完整就只显示原文，避免把双档误读成单档。
pub(crate) fn digital_marks(text: &str, min_hz: u32, max_hz: u32) -> Vec<u32> {
  text
    .split('/')
    .map(|part| {
      let part = part.trim();
      let part = part.strip_prefix('约').unwrap_or(part);
      let (number, unit) = part.split_at(part.find(|c: char| c.is_ascii_alphabetic())?);
      parse_hz(number, unit, min_hz, max_hz)
    })
    .collect::<Option<Vec<_>>>()
    .unwrap_or_default()
}

/// 对数轴上的百分比位置。与读数解析不同，定位时轴外频率贴最近的端点。
pub(crate) fn log_position(hz: u32, min_hz: u32, max_hz: u32) -> f64 {
  let hz = hz.clamp(min_hz, max_hz);
  let min = f64::from(min_hz).log10();
  let max = f64::from(max_hz).log10();
  (f64::from(hz).log10() - min) / (max - min) * 100.0
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn readings_require_decimal_numbers_and_known_units() {
    for number in ["", ".", ".5", "1.", "1..5", "+1", "1e2", "1 2"] {
      assert_eq!(parse_hz(number, "kHz", 50, 20_000), None, "{number}");
    }
    assert_eq!(parse_hz("1", "MHz", 50, 20_000), None);
    assert_eq!(parse_hz(" 1.6 ", "kHz", 50, 20_000), Some(1_600));
  }

  #[test]
  fn axis_limits_apply_before_rounding() {
    assert_eq!(parse_hz("49.9", "Hz", 50, 20_000), None);
    assert_eq!(parse_hz("50.5", "Hz", 50, 20_000), Some(51));
    assert_eq!(parse_hz("20.0001", "kHz", 50, 20_000), None);
    assert_eq!(parse_hz("20.0001", "kHz", 100, 30_000), Some(20_000));
  }
}
