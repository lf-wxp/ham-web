//! 天线架设与支撑：高度、拉线、桅杆/塔与安全。

/// 支撑方式。
pub const SUPPORT_TYPES: &[(&str, &str, &str)] = &[
  (
    "便携撑杆",
    "数米，玻璃钢/铝管",
    "临时架设，SOTA/POTA 常用。",
  ),
  ("桅杆", "10–20m，拉线固定", "基地台常用，倒 V、偶极天线。"),
  ("铁塔", "20m+，需基础与拉线", "大型八木、高增益定向天线。"),
];

/// 架设要点。
pub const INSTALL_TIPS: &[&str] = &[
  "高度决定覆盖：VHF/UHF 天线越高越远，HF 则按波段选择合适高度。",
  "拉线用绝缘子分段，避免拉线感应电流影响天线方向图。",
  "馈线进入室内前加装避雷器并就近接地。",
  "架设远离电力线，雷雨天气停止操作并断开天线。",
];

/// 一条支撑方式的呈现派生：编号 / 锚点键 / 色相 / 层级。
///
/// 名称、规模与用途仍以 [`SUPPORT_TYPES`] 为唯一事实；编号按数组顺序给，
/// 层级只表示由低到高（1–3），不是米数比例。色相只区分支撑身份，不表示能力分级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct InstallSupport {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub level: u8,
}

/// 3 种支撑方式的呈现派生，与 [`SUPPORT_TYPES`] 逐项对应（单测钉住顺序与长度）。
pub const INSTALL_SUPPORTS: &[InstallSupport] = &[
  InstallSupport {
    no: "S1",
    key: "portable",
    tone: "blue",
    level: 1,
  },
  InstallSupport {
    no: "S2",
    key: "mast",
    tone: "accent",
    level: 2,
  },
  InstallSupport {
    no: "S3",
    key: "tower",
    tone: "gold",
    level: 3,
  },
];

/// 一条架设要点的呈现派生：编号 / 锚点键 / 剖面位置键 / 色相。
///
/// 要点原文仍以 [`INSTALL_TIPS`] 为唯一事实；编号按数组顺序给，
/// 位置键 H/G/F/S 与页头剖面的四个圆标一一对应。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct InstallGate {
  pub no: &'static str,
  pub key: &'static str,
  pub mark: &'static str,
  pub tone: &'static str,
}

/// 4 条架设要点的呈现派生，与 [`INSTALL_TIPS`] 逐项对应（单测钉住顺序与长度）。
pub const INSTALL_GATES: &[InstallGate] = &[
  InstallGate {
    no: "C1",
    key: "height",
    mark: "H",
    tone: "accent",
  },
  InstallGate {
    no: "C2",
    key: "guy",
    mark: "G",
    tone: "blue",
  },
  InstallGate {
    no: "C3",
    key: "feedline",
    mark: "F",
    tone: "green",
  },
  InstallGate {
    no: "C4",
    key: "safety",
    mark: "S",
    tone: "gold",
  },
];

/// 原文条目总数：3 行支撑方式 + 4 条架设要点。
#[must_use]
pub fn install_record_count() -> usize {
  SUPPORT_TYPES.len() + INSTALL_TIPS.len()
}

/// 取出规模短语的第一段（`数米，玻璃钢/铝管` → `数米`、`10–20m，拉线固定` → `10–20m`）。
///
/// 中英文分隔符（`，` / `,`）都认，取不到时返回去掉首尾空白的整句。
/// 只做截取，不改写也不补单位；调用方传入已翻译的规模文本。
#[must_use]
pub fn install_scale_head(scale: &str) -> &str {
  scale.split(['，', ',']).next().map_or("", str::trim)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn installation_data_populated() {
    assert!(SUPPORT_TYPES.len() >= 3);
    assert!(!INSTALL_TIPS.is_empty());
  }

  #[test]
  fn supports_align_with_source_rows() {
    assert_eq!(INSTALL_SUPPORTS.len(), SUPPORT_TYPES.len());
    for (index, (support, (name, scale, usage))) in
      INSTALL_SUPPORTS.iter().zip(SUPPORT_TYPES).enumerate()
    {
      assert_eq!(support.no, format!("S{}", index + 1));
      assert!(!support.key.is_empty());
      assert!(matches!(support.tone, "accent" | "blue" | "green" | "gold"));
      assert_eq!(support.level, index as u8 + 1);
      assert!(!name.is_empty() && !scale.is_empty() && !usage.is_empty());
    }
  }

  #[test]
  fn gates_align_with_tips() {
    assert_eq!(INSTALL_GATES.len(), INSTALL_TIPS.len());
    for (index, (gate, tip)) in INSTALL_GATES.iter().zip(INSTALL_TIPS).enumerate() {
      assert_eq!(gate.no, format!("C{}", index + 1));
      assert!(!gate.key.is_empty());
      assert!(matches!(gate.tone, "accent" | "blue" | "green" | "gold"));
      assert!(!tip.is_empty());
    }
    let marks: Vec<&str> = INSTALL_GATES.iter().map(|gate| gate.mark).collect();
    assert_eq!(marks, ["H", "G", "F", "S"]);
  }

  #[test]
  fn counts_derive_from_rows() {
    assert_eq!(
      install_record_count(),
      SUPPORT_TYPES.len() + INSTALL_TIPS.len()
    );
    assert_eq!(install_record_count(), 7);
  }

  #[test]
  fn scale_head_keeps_only_the_first_clause() {
    assert_eq!(install_scale_head("数米，玻璃钢/铝管"), "数米");
    assert_eq!(install_scale_head("10–20m，拉线固定"), "10–20m");
    assert_eq!(install_scale_head("20m+，需基础与拉线"), "20m+");
    assert_eq!(
      install_scale_head("A few metres, fibreglass / aluminium tubing"),
      "A few metres"
    );
    assert_eq!(install_scale_head("  20m+  "), "20m+");
    assert_eq!(install_scale_head(""), "");
  }
}
