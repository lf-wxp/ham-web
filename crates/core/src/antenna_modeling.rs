//! 天线建模软件：EZNEC、MMANA-GAL、4NEC2 等仿真工具。

use crate::antenna_pattern::{PatternKind, elevation_pattern, pattern};

/// 软件类型「免费」的源串（[`MODELING_SOFTWARE`] 第 2 列的取值；另一类是「算法」）。
pub const MODELING_FREE_KIND: &str = "免费";

/// 常用软件。
pub const MODELING_SOFTWARE: &[(&str, &str, &str)] = &[
  (
    "EZNEC",
    MODELING_FREE_KIND,
    "基于矩量法（NEC 内核），界面友好，经典首选；作者 2022 年退休后已免费发布。",
  ),
  (
    "MMANA-GAL",
    MODELING_FREE_KIND,
    "免费天线建模与优化，界面简洁。",
  ),
  (
    "4NEC2",
    MODELING_FREE_KIND,
    "NEC2 内核的免费建模工具，功能全面。",
  ),
  (
    "NEC2 内核",
    "算法",
    "数值电磁学代码，计算天线的方向图与阻抗。",
  ),
];

/// 建模流程。
pub const MODELING_STEPS: &[(&str, &str)] = &[
  ("建模", "输入振子坐标、线径、材料，定义天线几何结构。"),
  ("设频段", "指定仿真频率范围，设置地面类型与架设高度。"),
  ("求解", "运行求解器，得到阻抗、驻波比与方向图。"),
  ("优化", "调整尺寸观察驻波比与增益变化，迭代到满意。"),
];

/// 使用要点。
pub const MODELING_TIPS: &[&str] = &[
  "先建模后动手，仿真能大幅减少天线调试的试错成本。",
  "仿真结果受地面与周围环境影响，实际架设后仍需微调。",
  "注意线径与分段数设置，分段过少会导致结果不准。",
  "免费工具（MMANA-GAL / 4NEC2）足以满足绝大多数业余需求。",
];

/// 一步建模流程的呈现元数据：两位序号、稳定键与色相。
///
/// 步骤名与说明仍以 [`MODELING_STEPS`] 为唯一事实；`key` 供页面取对应的动作词与锚点，
/// `tone` 由界面层映射到主题 token。
pub struct ModelingStepMeta {
  /// 两位序号（`01`–`04`）。
  pub no: &'static str,
  /// 稳定键（`model` / `band` / `solve` / `tune`）。
  pub key: &'static str,
  /// 色相名（`blue` / `accent` / `green` / `gold`）。
  pub tone: &'static str,
}

/// 4 步建模流程的序号、键与色相，顺序与 [`MODELING_STEPS`] 一致。
pub const MODELING_STEP_META: [ModelingStepMeta; 4] = [
  ModelingStepMeta {
    no: "01",
    key: "model",
    tone: "blue",
  },
  ModelingStepMeta {
    no: "02",
    key: "band",
    tone: "accent",
  },
  ModelingStepMeta {
    no: "03",
    key: "solve",
    tone: "green",
  },
  ModelingStepMeta {
    no: "04",
    key: "tune",
    tone: "gold",
  },
];

/// 一条使用要点的呈现元数据：编号、稳定键与色相。
pub struct ModelingTipMeta {
  /// 要点编号（`T1`–`T4`）。
  pub no: &'static str,
  /// 稳定键（`model-first` / `environment` / `wire-segments` / `free-tools`）。
  pub key: &'static str,
  /// 色相名（`accent` / `blue` / `gold` / `green`）。
  pub tone: &'static str,
}

/// 4 条使用要点的编号、键与色相，顺序与 [`MODELING_TIPS`] 一致。
pub const MODELING_TIP_META: [ModelingTipMeta; 4] = [
  ModelingTipMeta {
    no: "T1",
    key: "model-first",
    tone: "accent",
  },
  ModelingTipMeta {
    no: "T2",
    key: "environment",
    tone: "blue",
  },
  ModelingTipMeta {
    no: "T3",
    key: "wire-segments",
    tone: "gold",
  },
  ModelingTipMeta {
    no: "T4",
    key: "free-tools",
    tone: "green",
  },
];

/// 一型方向图的呈现元数据：对应的 [`PatternKind`]、稳定键与英文小标。
pub struct ModelingPatternMeta {
  /// 方向图型式（中文名取 `PatternKind::label()`）。
  pub kind: PatternKind,
  /// 稳定键（`dipole-e` / `yagi3` / `vertical-gp` 等），供页面取读法与译文。
  pub key: &'static str,
  /// 英文小标（只服务扫读，不随界面语言翻译）。
  pub en: &'static str,
}

/// 11 型方向图的顺序、键与英文小标，顺序与 [`PatternKind::all`] 一致。
pub const MODELING_PATTERN_META: [ModelingPatternMeta; 11] = [
  ModelingPatternMeta {
    kind: PatternKind::DipoleE,
    key: "dipole-e",
    en: "DIPOLE E",
  },
  ModelingPatternMeta {
    kind: PatternKind::DipoleH,
    key: "dipole-h",
    en: "DIPOLE H",
  },
  ModelingPatternMeta {
    kind: PatternKind::Yagi,
    key: "yagi3",
    en: "YAGI 3",
  },
  ModelingPatternMeta {
    kind: PatternKind::Yagi2,
    key: "yagi2",
    en: "YAGI 2",
  },
  ModelingPatternMeta {
    kind: PatternKind::Yagi4,
    key: "yagi4",
    en: "YAGI 4",
  },
  ModelingPatternMeta {
    kind: PatternKind::SquareLoop,
    key: "square",
    en: "SQUARE LOOP",
  },
  ModelingPatternMeta {
    kind: PatternKind::DeltaLoop,
    key: "delta",
    en: "DELTA LOOP",
  },
  ModelingPatternMeta {
    kind: PatternKind::Vertical,
    key: "vertical",
    en: "VERTICAL",
  },
  ModelingPatternMeta {
    kind: PatternKind::VerticalGP,
    key: "vertical-gp",
    en: "VERTICAL + GP",
  },
  ModelingPatternMeta {
    kind: PatternKind::DipoleEl,
    key: "dipole-el",
    en: "DIPOLE @ HEIGHT",
  },
  ModelingPatternMeta {
    kind: PatternKind::Loop,
    key: "loop",
    en: "HORIZONTAL LOOP",
  },
];

/// 一个尺寸估算器的呈现元数据：编号、稳定键与色相。
pub struct ModelingCalcMeta {
  /// 估算器编号（`D1`–`D3`）。
  pub no: &'static str,
  /// 稳定键（`dipole` / `yagi` / `vertical`）。
  pub key: &'static str,
  /// 色相名（`accent` / `blue` / `green`）。
  pub tone: &'static str,
}

/// 3 个尺寸估算器的顺序、编号与色相。
pub const MODELING_CALC_META: [ModelingCalcMeta; 3] = [
  ModelingCalcMeta {
    no: "D1",
    key: "dipole",
    tone: "accent",
  },
  ModelingCalcMeta {
    no: "D2",
    key: "yagi",
    tone: "blue",
  },
  ModelingCalcMeta {
    no: "D3",
    key: "vertical",
    tone: "green",
  },
];

/// 一个关联计算器的标签词条键与 `/tools` 锚点路径。
pub struct ModelingTool {
  /// 标签的界面词典键。
  pub label_key: &'static str,
  /// `/tools` 页的真实锚点路径（同时是链接目标）。
  pub path: &'static str,
}

/// 5 个关联计算器：标签词条键与锚点路径，顺序即展示顺序。
pub const MODELING_TOOLS: [ModelingTool; 5] = [
  ModelingTool {
    label_key: "tools.antenna-length",
    path: "/tools#antenna-length",
  },
  ModelingTool {
    label_key: "knowledge.coil-yagi-elements",
    path: "/tools#coil-yagi",
  },
  ModelingTool {
    label_key: "knowledge.swr-conversion",
    path: "/tools#swr",
  },
  ModelingTool {
    label_key: "tools.feedline-loss",
    path: "/tools#feedline-loss",
  },
  ModelingTool {
    label_key: "tools.gain-conversion",
    path: "/tools#gain-conversion",
  },
];

/// 归一化方向图的 SVG 路径（一位小数取整、闭合到起点）。
///
/// 与设计板 `amtPathAt` 同一口径：`kind` 为 [`PatternKind::DipoleEl`] 时按 `height_wl`
/// 取 [`elevation_pattern`]，其余取 [`pattern`]；角度自 0 起按 `steps` 等分，
/// 增益夹到 0–1 后映射到以 `(cx, cy)` 为圆心、`radius` 为半径的极坐标，仰角图跨 0–90°。
#[must_use]
pub fn pattern_path(
  kind: PatternKind,
  height_wl: f64,
  cx: f64,
  cy: f64,
  radius: f64,
  steps: usize,
) -> String {
  let points = if kind == PatternKind::DipoleEl {
    elevation_pattern(height_wl, steps)
  } else {
    pattern(kind, steps)
  };
  let mut d = String::new();
  for (index, (theta, gain)) in points.iter().enumerate() {
    let angle = theta.to_radians();
    let r = gain.clamp(0.0, 1.0) * radius;
    let x = cx + r * angle.cos();
    let y = cy - r * angle.sin();
    if index == 0 {
      d.push_str(&format!("M {x:.1} {y:.1}"));
    } else {
      d.push_str(&format!(" L {x:.1} {y:.1}"));
    }
  }
  d.push_str(" Z");
  d
}

#[cfg(test)]
mod tests {
  use super::*;

  const TONES: [&str; 4] = ["accent", "blue", "green", "gold"];

  #[test]
  fn antenna_modeling_data_populated() {
    assert!(MODELING_SOFTWARE.len() >= 4);
    assert!(MODELING_STEPS.len() >= 4);
    assert!(!MODELING_TIPS.is_empty());
    // 「免费」徽标判定按类型源串：前三款免费、最后一款是算法。
    let free = MODELING_SOFTWARE
      .iter()
      .filter(|(_, kind, _)| *kind == MODELING_FREE_KIND)
      .count();
    assert_eq!(free, 3);
    assert!(
      MODELING_SOFTWARE
        .iter()
        .any(|(_, kind, _)| *kind != MODELING_FREE_KIND)
    );
  }

  #[test]
  fn step_and_tip_meta_align_with_the_source_rows() {
    assert_eq!(MODELING_STEP_META.len(), MODELING_STEPS.len());
    assert_eq!(MODELING_TIP_META.len(), MODELING_TIPS.len());
    for (index, meta) in MODELING_STEP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(TONES.contains(&meta.tone), "未知色相：{}", meta.tone);
    }
    for (index, meta) in MODELING_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("T{}", index + 1));
      assert!(TONES.contains(&meta.tone), "未知色相：{}", meta.tone);
    }
    let step_keys: Vec<&str> = MODELING_STEP_META.iter().map(|meta| meta.key).collect();
    assert_eq!(step_keys, ["model", "band", "solve", "tune"]);
    let tip_keys: Vec<&str> = MODELING_TIP_META.iter().map(|meta| meta.key).collect();
    assert_eq!(
      tip_keys,
      ["model-first", "environment", "wire-segments", "free-tools"]
    );
  }

  #[test]
  fn pattern_meta_covers_every_kind_in_display_order() {
    assert_eq!(MODELING_PATTERN_META.len(), PatternKind::all().len());
    let kinds: Vec<PatternKind> = MODELING_PATTERN_META.iter().map(|m| m.kind).collect();
    assert_eq!(kinds, PatternKind::all());
    let mut keys: Vec<&str> = MODELING_PATTERN_META.iter().map(|m| m.key).collect();
    keys.sort_unstable();
    keys.dedup();
    assert_eq!(keys.len(), MODELING_PATTERN_META.len());
    assert!(MODELING_PATTERN_META.iter().all(|m| !m.en.is_empty()));
    assert_eq!(
      MODELING_PATTERN_META
        .iter()
        .filter(|m| m.kind.is_elevation())
        .count(),
      4
    );
  }

  #[test]
  fn calc_meta_and_tools_are_consistent() {
    assert_eq!(MODELING_CALC_META.len(), 3);
    for (index, meta) in MODELING_CALC_META.iter().enumerate() {
      assert_eq!(meta.no, format!("D{}", index + 1));
      assert!(TONES.contains(&meta.tone), "未知色相：{}", meta.tone);
    }
    let calc_keys: Vec<&str> = MODELING_CALC_META.iter().map(|meta| meta.key).collect();
    assert_eq!(calc_keys, ["dipole", "yagi", "vertical"]);
    assert_eq!(MODELING_TOOLS.len(), 5);
    for tool in &MODELING_TOOLS {
      let anchor = tool.path.split('#').nth(1).unwrap_or("");
      assert!(tool.path.starts_with("/tools#"));
      assert!(!anchor.is_empty());
      assert!(!tool.label_key.is_empty());
    }
  }

  #[test]
  fn pattern_path_draws_a_closed_polar_curve() {
    let dipole = pattern_path(PatternKind::DipoleE, 0.5, 180.0, 180.0, 150.0, 72);
    assert!(dipole.starts_with("M 180.0 180.0 L "), "{dipole}");
    assert!(dipole.ends_with(" Z"));
    assert_eq!(dipole.matches(" L ").count(), 72);
    // 方位图跨 360°：0° 与 180° 是零点、90° 峰值在 (180, 30)。
    assert!(dipole.contains(" L 180.0 30.0"), "{dipole}");
    assert!(dipole.contains(" L 180.0 330.0"), "{dipole}");
    let vertical = pattern_path(PatternKind::Vertical, 0.5, 3.0, 21.0, 18.0, 72);
    assert!(vertical.starts_with("M 21.0 21.0 L "), "{vertical}");
    assert_eq!(vertical.matches(" L ").count(), 72);
  }

  #[test]
  fn pattern_path_height_changes_only_the_adjustable_dipole() {
    let low = pattern_path(PatternKind::DipoleEl, 0.25, 8.0, 72.0, 64.0, 72);
    let high = pattern_path(PatternKind::DipoleEl, 1.0, 8.0, 72.0, 64.0, 72);
    assert_ne!(low, high);
    let fixed = pattern_path(PatternKind::Loop, 0.25, 8.0, 72.0, 64.0, 72);
    let same = pattern_path(PatternKind::Loop, 1.0, 8.0, 72.0, 64.0, 72);
    assert_eq!(fixed, same);
    // 架高 0.25λ 主瓣在天顶：曲线上应有点落在 (8, 8)。
    assert!(low.contains(" 8.0 8.0"), "{low}");
  }
}
