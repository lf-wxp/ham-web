//! 天线阵列与相控阵：堆叠增益、波束成形与常见阵列。

/// 核心概念。
pub const ARRAY_CONCEPTS: &[(&str, &str)] = &[
  ("天线阵", "多个单元按一定间距与相位排列，合成定向波束。"),
  (
    "阵列因子",
    "阵列中各单元信号的矢量叠加，决定波束方向与旁瓣。",
  ),
  (
    "增益叠加",
    "单元数加倍时理论增益约 +3 dB（需满足间距与同相馈电）。",
  ),
  ("波束成形", "通过调整各单元相位，使主瓣指向特定方向。"),
];

/// 常见阵列类型。
pub const ARRAY_TYPES: &[(&str, &str)] = &[
  ("八木堆叠", "多个八木上下/左右并列，增益提高、波束变窄。"),
  (
    "共线阵 Collinear",
    "垂直方向串联半波单元，水平全向、垂直压缩。",
  ),
  ("相控阵", "电控相位，波束可快速扫描，无需机械转动。"),
  ("宽边阵 Broadside", "单元并排，主瓣垂直于阵列平面。"),
  ("端射阵 End-fire", "单元轴向排列，主瓣沿阵列轴线方向。"),
];

/// 设计要点。
pub const ARRAY_TIPS: &[&str] = &[
  "单元间距通常取 0.5–1 个波长，过近耦合强、过远产生栅瓣。",
  "各单元需等幅同相馈电，用功分器或匹配网络保证一致性。",
  "相控阵用移相器控制波束，适合 VHF/UHF 及以上频段。",
  "堆叠单元数每加倍，增益约 +3 dB，同时主瓣变窄。",
];

/// 单元数每翻一倍的理论增益增量（dB）：原文「每加倍约 +3 dB」。
pub const ARRAY_STACK_GAIN_DB: f64 = 3.0;

/// 堆叠倍增梯的单元数列：1 → 2 → 4 → 8。
pub const ARRAY_STACK_STEPS: [u32; 4] = [1, 2, 4, 8];

/// 相对 1 单元的近似增益（dB）：按原文「每加倍约 +3 dB」逐级翻倍换算。
///
/// 1 单元为 0 dB，2 / 4 / 8 单元依次 +3 / +6 / +9 dB；不足 2 的幂时向上取到下一级。
/// 只用于页面倍增梯的示意读数，不是实测或计算器。
#[must_use]
pub fn stack_gain_db(units: u32) -> f64 {
  let mut steps = 0u32;
  let mut n = 1u32;
  while n < units {
    n = n.saturating_mul(2);
    steps += 1;
  }
  ARRAY_STACK_GAIN_DB * f64::from(steps)
}

/// 间距示意尺的量程上限（波长）：原文区间取 0.5–1λ，尺面画到 1.5λ。
pub const ARRAY_SPACING_MAX_LAMBDA: f64 = 1.5;
/// 原文给出的推荐间距下界与上界（波长）。
pub const ARRAY_SPACING_SAFE_LO: f64 = 0.5;
pub const ARRAY_SPACING_SAFE_HI: f64 = 1.0;
/// 间距尺的四枚刻度（波长）。
pub const ARRAY_SPACING_TICKS: [f64; 4] = [0.0, 0.5, 1.0, 1.5];

/// 把波长值映射到间距尺的百分比位置（0–100）。
#[must_use]
pub fn spacing_pct(lambda: f64) -> f64 {
  if !lambda.is_finite() {
    return 0.0;
  }
  (lambda / ARRAY_SPACING_MAX_LAMBDA * 100.0).clamp(0.0, 100.0)
}

/// 把 `ARRAY_TYPES`（或本地化后的名称）拆成主名称与可选的拉丁小字：
/// `共线阵 Collinear` → `(共线阵, Some(Collinear))`；`相控阵` 与 `Collinear array`
/// 这类不含「非拉丁主名 + 拉丁小字」结构的名称原样返回。
#[must_use]
pub fn split_array_type_name(name: &str) -> (&str, Option<&str>) {
  let trimmed = name.trim();
  let Some(first) = trimmed.chars().next() else {
    return (trimmed, None);
  };
  if first.is_ascii() {
    return (trimmed, None);
  }
  let Some((head, tail)) = trimmed.rsplit_once(' ') else {
    return (trimmed, None);
  };
  let head = head.trim_end();
  let tail = tail.trim();
  let has_alpha = tail.chars().any(|c| c.is_ascii_alphabetic());
  let tail_ok = has_alpha
    && tail
      .chars()
      .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == ' ');
  if head.is_empty() || !tail_ok || head.is_ascii() {
    return (trimmed, None);
  }
  (head, Some(tail))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn array_data_populated() {
    assert!(ARRAY_CONCEPTS.len() >= 3);
    assert!(ARRAY_TYPES.len() >= 4);
    assert!(!ARRAY_TIPS.is_empty());
  }

  #[test]
  fn stack_ladder_derives_from_the_doubling_rule() {
    assert_eq!(ARRAY_STACK_GAIN_DB, 3.0);
    assert_eq!(ARRAY_STACK_STEPS, [1, 2, 4, 8]);
    let gains: Vec<f64> = ARRAY_STACK_STEPS
      .iter()
      .map(|&n| stack_gain_db(n))
      .collect();
    assert_eq!(gains, vec![0.0, 3.0, 6.0, 9.0]);
    // 不足 2 的幂时向上取级，0 单元按 0 dB 兜底。
    assert_eq!(stack_gain_db(3), 6.0);
    assert_eq!(stack_gain_db(0), 0.0);
  }

  #[test]
  fn spacing_scale_maps_the_source_range() {
    assert!((spacing_pct(ARRAY_SPACING_SAFE_LO) - 100.0 / 3.0).abs() < 1e-4);
    assert!((spacing_pct(ARRAY_SPACING_SAFE_HI) - 200.0 / 3.0).abs() < 1e-4);
    assert_eq!(spacing_pct(0.0), 0.0);
    assert_eq!(spacing_pct(ARRAY_SPACING_MAX_LAMBDA), 100.0);
    assert_eq!(spacing_pct(9.0), 100.0);
    assert_eq!(spacing_pct(-1.0), 0.0);
    assert_eq!(spacing_pct(f64::NAN), 0.0);
    assert_eq!(
      ARRAY_SPACING_TICKS
        .map(spacing_pct)
        .map(|v| (v * 100.0).round()),
      [0.0, 3333.0, 6667.0, 10000.0]
    );
  }

  #[test]
  fn type_names_split_into_base_and_latin_suffix() {
    assert_eq!(
      split_array_type_name("共线阵 Collinear"),
      ("共线阵", Some("Collinear"))
    );
    assert_eq!(
      split_array_type_name("宽边阵 Broadside"),
      ("宽边阵", Some("Broadside"))
    );
    assert_eq!(
      split_array_type_name("端射阵 End-fire"),
      ("端射阵", Some("End-fire"))
    );
    assert_eq!(split_array_type_name("相控阵"), ("相控阵", None));
    assert_eq!(split_array_type_name("八木堆叠"), ("八木堆叠", None));
    // 英文 / 西语本地化整名以拉丁字母开头，不再拆出第二段。
    assert_eq!(
      split_array_type_name("Collinear array"),
      ("Collinear array", None)
    );
    assert_eq!(
      split_array_type_name("Arreglo colineal"),
      ("Arreglo colineal", None)
    );
    assert_eq!(split_array_type_name(""), ("", None));
    // 5 种型式里恰有 3 条带英文小字。
    let with_en = ARRAY_TYPES
      .iter()
      .filter(|(name, _)| split_array_type_name(name).1.is_some())
      .count();
    assert_eq!(with_en, 3);
  }
}
