//! Maidenhead 网格定位：网格层级、精度与应用。

/// 网格层级（位数 / 名称示例 / 精度与用途）。
pub const GRID_LEVELS: &[(&str, &str, &str)] = &[
  (
    "2 位",
    "字段（Field），如 OM",
    "经度 20° × 纬度 10°，覆盖大区域。",
  ),
  (
    "4 位",
    "网格（Square），如 OM89",
    "经度 2° × 纬度 1°，最常用，交换台址的标准精度。",
  ),
  (
    "6 位",
    "子网格（Subsquare），如 OM89EW",
    "经度 5′ × 纬度 2.5′，约 9×5 km（赤道附近，随纬度收缩）。",
  ),
  ("8 位", "扩展精度", "更高精度，用于卫星、测向等。"),
];

/// 说明要点。
pub const GRID_NOTES: &[&str] = &[
  "网格由经纬度编码而成，第一个字母按经度 20° 分，第二个字母按纬度 10° 分。",
  "通联中通常交换 4 位网格（如 OM89），用于距离与方向计算。",
  "本工具支持经纬度 ↔ 网格互转，见「小工具 · Maidenhead 网格定位」。",
];

/// 层级呈现元数据（与 [`GRID_LEVELS`] 同序）：英文扫读标签、色相与是否交换标准。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct GridLevelMeta {
  /// 英文层级标签（`FIELD` / `SQUARE` / `SUBSQUARE` / `EXTENDED`）。
  pub en: &'static str,
  /// 色相键：`accent` / `gold` / `blue` / `green`，只服务层级识别。
  pub tone: &'static str,
  /// 4 位网格是通联中交换台址的标准精度。
  pub standard: bool,
}

/// 4 个层级的英文标签、色相与标准标记（顺序同 [`GRID_LEVELS`]）。
pub const GRID_LEVEL_META: [GridLevelMeta; GRID_LEVELS.len()] = [
  GridLevelMeta {
    en: "FIELD",
    tone: "accent",
    standard: false,
  },
  GridLevelMeta {
    en: "SQUARE",
    tone: "gold",
    standard: true,
  },
  GridLevelMeta {
    en: "SUBSQUARE",
    tone: "blue",
    standard: false,
  },
  GridLevelMeta {
    en: "EXTENDED",
    tone: "green",
    standard: false,
  },
];

/// 说明条目的类型键与色相（与 [`GRID_NOTES`] 同序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct GridNoteMeta {
  /// 类型键：`order`（编码顺序）/ `standard`（4 位交换）/ `cross`（跨页工具）。
  pub kind: &'static str,
  /// 色相键：`accent` / `gold` / `blue`。
  pub tone: &'static str,
}

/// 3 条说明的类型键与色相（顺序同 [`GRID_NOTES`]）。
pub const GRID_NOTE_META: [GridNoteMeta; GRID_NOTES.len()] = [
  GridNoteMeta {
    kind: "order",
    tone: "accent",
  },
  GridNoteMeta {
    kind: "standard",
    tone: "gold",
  },
  GridNoteMeta {
    kind: "cross",
    tone: "blue",
  },
];

/// 层级位数（`2` / `4` / `6` / `8`）：从「2 位」拆出数字。
#[must_use]
pub fn grid_level_bit(index: usize) -> Option<&'static str> {
  GRID_LEVELS.get(index)?.0.strip_suffix(" 位")
}

/// 层级中文名：`字段（Field），如 OM` 取括号前；8 位「扩展精度」没有括号，取整串。
#[must_use]
pub fn grid_level_name(index: usize) -> Option<&'static str> {
  let example = GRID_LEVELS.get(index)?.1;
  Some(match example.find('（') {
    Some(pos) => &example[..pos],
    None => example,
  })
}

/// 层级示例码：`…如 OM89` 取「如 」之后；8 位没有示例，返回 `None`。
#[must_use]
pub fn grid_level_example(index: usize) -> Option<&'static str> {
  let example = GRID_LEVELS.get(index)?.1;
  example.rsplit_once("如 ").map(|(_, code)| code)
}

/// 6 位示例码的 6 个字位（`OM89EW`）：后一级示例以前一级为前缀，只取新增的两位。
#[must_use]
pub fn grid_locator_chars() -> Option<[char; 6]> {
  let first = grid_level_example(0)?;
  let second_level = grid_level_example(1)?;
  let second = second_level.strip_prefix(first)?;
  let third = grid_level_example(2)?.strip_prefix(second_level)?;
  let mut chars = first.chars().chain(second.chars()).chain(third.chars());
  let mut out = ['\0'; 6];
  for slot in &mut out {
    *slot = chars.next()?;
  }
  chars.next().is_none().then_some(out)
}

/// 6 位码的经度位与纬度位（`1 · 3 · 5` 与 `2 · 4 · 6`）：奇数位经度、偶数位纬度。
#[must_use]
pub fn grid_axis_positions(chars: usize) -> (String, String) {
  let join = |parity: usize| {
    (parity..=chars)
      .step_by(2)
      .map(|n| n.to_string())
      .collect::<Vec<_>>()
      .join(" · ")
  };
  (join(1), join(2))
}

/// 精度句开头的短精度：`经度 20° × 纬度 10°` → `20° × 10°`；8 位取「更高精度」。
#[must_use]
pub fn grid_level_short(index: usize) -> Option<String> {
  let precision = GRID_LEVELS.get(index)?.2;
  let head = precision.split('，').next()?;
  Some(
    match head
      .strip_prefix("经度 ")
      .and_then(|rest| rest.split_once(" × 纬度 "))
    {
      Some((lon, lat)) => format!("{lon} × {lat}"),
      None => head.to_owned(),
    },
  )
}

/// 精度句里的用途 / 量级短句：`覆盖大区域` / `最常用` / `约 9×5 km` / `卫星、测向`。
#[must_use]
pub fn grid_level_use(index: usize) -> Option<&'static str> {
  let precision = GRID_LEVELS.get(index)?.2;
  let tail = precision.split_once('，')?.1;
  // 6 位句在括注里还有一个逗号：先取整段的第二个逗号前，再去掉括注。
  let clause = tail.split_once('，').map_or(tail, |(first, _)| first);
  let clause = clause.split_once('（').map_or(clause, |(head, _)| head);
  let clause = clause.strip_suffix('。').unwrap_or(clause);
  let clause = clause.strip_prefix("用于").unwrap_or(clause);
  Some(clause.strip_suffix('等').unwrap_or(clause))
}

fn parse_angle_minutes(text: &str) -> Option<f64> {
  if let Some(deg) = text.strip_suffix('°') {
    deg.parse::<f64>().ok().map(|value| value * 60.0)
  } else {
    text.strip_suffix('′')?.parse::<f64>().ok()
  }
}

/// 精度句开头的经度 / 纬度跨度（单位：角分）；8 位没有数值精度，返回 `None`。
fn grid_span_minutes(index: usize) -> Option<(f64, f64)> {
  let head = GRID_LEVELS.get(index)?.2.split('，').next()?;
  let rest = head.strip_prefix("经度 ")?;
  let (lon, lat) = rest.split_once(" × 纬度 ")?;
  Some((parse_angle_minutes(lon)?, parse_angle_minutes(lat)?))
}

/// 相邻两级的细分数：`20°/2° = 10`、`10°/1° = 10`、`2°/5′ = 24`、`1°/2.5′ = 24`。
///
/// 经度与纬度两侧的细分数必须一致才算数；任一级没有数值跨度时返回 `None`。
#[must_use]
pub fn grid_zoom_split(upper: usize, lower: usize) -> Option<usize> {
  let (lon_upper, lat_upper) = grid_span_minutes(upper)?;
  let (lon_lower, lat_lower) = grid_span_minutes(lower)?;
  let lon = lon_upper / lon_lower;
  let lat = lat_upper / lat_lower;
  let ratio = lon.round();
  let even = (lon - ratio).abs() < 1e-9 && (lat - ratio).abs() < 1e-9;
  if ratio < 1.0 || !even || !ratio.is_finite() {
    return None;
  }
  #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
  let n = ratio as usize;
  Some(n)
}

/// 缩放格的格数：第 1 级看下一级的细分（10×10），第 2 / 3 级看自己在上一级里的格数
/// （10×10 / 24×24）；8 位没有数值精度，返回 `None`。
#[must_use]
pub fn grid_zoom_n(index: usize) -> Option<usize> {
  if index == 0 {
    grid_zoom_split(0, 1)
  } else if grid_span_minutes(index).is_some() {
    grid_zoom_split(index - 1, index)
  } else {
    None
  }
}

/// 有缩放格数的层级数（3 级）。
#[must_use]
pub fn grid_zoom_numeric_count() -> usize {
  (0..GRID_LEVELS.len())
    .filter(|&index| grid_zoom_n(index).is_some())
    .count()
}

/// 未给缩放细分的层级数（1 级）。
#[must_use]
pub fn grid_zoom_unknown_count() -> usize {
  GRID_LEVELS.len() - grid_zoom_numeric_count()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn grid_system_populated() {
    assert!(GRID_LEVELS.len() >= 3);
    assert!(!GRID_NOTES.is_empty());
    assert_eq!(GRID_LEVEL_META.len(), GRID_LEVELS.len());
    assert_eq!(GRID_NOTE_META.len(), GRID_NOTES.len());
  }

  #[test]
  fn level_meta_splits_the_source_strings() {
    assert_eq!(
      (0..GRID_LEVELS.len())
        .map(grid_level_bit)
        .collect::<Vec<_>>(),
      [Some("2"), Some("4"), Some("6"), Some("8")]
    );
    assert_eq!(
      (0..GRID_LEVELS.len())
        .map(grid_level_name)
        .collect::<Vec<_>>(),
      [Some("字段"), Some("网格"), Some("子网格"), Some("扩展精度")]
    );
    assert_eq!(
      (0..GRID_LEVELS.len())
        .map(grid_level_example)
        .collect::<Vec<_>>(),
      [Some("OM"), Some("OM89"), Some("OM89EW"), None]
    );
    assert_eq!(
      (0..GRID_LEVELS.len())
        .map(grid_level_short)
        .collect::<Vec<_>>(),
      [
        Some("20° × 10°".to_owned()),
        Some("2° × 1°".to_owned()),
        Some("5′ × 2.5′".to_owned()),
        Some("更高精度".to_owned()),
      ]
    );
    assert_eq!(
      (0..GRID_LEVELS.len())
        .map(grid_level_use)
        .collect::<Vec<_>>(),
      [
        Some("覆盖大区域"),
        Some("最常用"),
        Some("约 9×5 km"),
        Some("卫星、测向"),
      ]
    );
    assert_eq!(GRID_LEVEL_META[1].en, "SQUARE");
    assert!(GRID_LEVEL_META[1].standard);
    assert_eq!(
      GRID_LEVEL_META.iter().filter(|meta| meta.standard).count(),
      1
    );
  }

  #[test]
  fn locator_chars_and_axis_positions_follow_the_examples() {
    assert_eq!(grid_locator_chars(), Some(['O', 'M', '8', '9', 'E', 'W']));
    assert_eq!(
      grid_axis_positions(6),
      ("1 · 3 · 5".to_owned(), "2 · 4 · 6".to_owned())
    );
    assert_eq!(grid_axis_positions(2), ("1".to_owned(), "2".to_owned()));
  }

  #[test]
  fn zoom_splits_follow_the_precision_ratios() {
    assert_eq!(grid_zoom_split(0, 1), Some(10));
    assert_eq!(grid_zoom_split(1, 2), Some(24));
    assert_eq!(grid_zoom_split(2, 3), None);
    assert_eq!(
      (0..GRID_LEVELS.len()).map(grid_zoom_n).collect::<Vec<_>>(),
      [Some(10), Some(10), Some(24), None]
    );
    assert_eq!(grid_zoom_numeric_count(), 3);
    assert_eq!(grid_zoom_unknown_count(), 1);
    assert_eq!(grid_zoom_n(GRID_LEVELS.len()), None);
    assert_eq!(
      GRID_NOTE_META.map(|meta| meta.kind),
      ["order", "standard", "cross"]
    );
  }
}
