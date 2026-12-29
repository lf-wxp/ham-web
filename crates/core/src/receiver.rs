//! 接收机关键指标详解：灵敏度、选择性、动态范围与三阶截点。

/// 关键指标（指标、含义、决定因素）。
pub const RECEIVER_METRICS: &[(&str, &str, &str)] = &[
  (
    "灵敏度",
    "能接收的最弱信号电平（dBm / μV）",
    "由噪声系数与带宽共同决定，数值越小越灵敏。",
  ),
  (
    "选择性",
    "区分相邻频率信号的能力",
    "取决于中频滤波器带宽与矩形系数。",
  ),
  (
    "动态范围",
    "同时处理强信号与弱信号的能力",
    "下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。",
  ),
  (
    "三阶截点 IP3",
    "衡量互调失真抑制能力",
    "IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。",
  ),
  (
    "阻塞",
    "强邻道信号压制弱信号的现象",
    "取决于前端滤波与 AGC 性能。",
  ),
  (
    "镜像抑制",
    "抑制镜像频率假响应的能力",
    "超外差指标，二次变频可明显改善。",
  ),
];

/// 噪声与灵敏度基础。
pub const NOISE_BASICS: &[(&str, &str)] = &[
  (
    "热噪声底线",
    "常温下约 -174 dBm/Hz，是接收灵敏度的物理极限。",
  ),
  ("噪声系数 NF", "接收机自身引入的噪声（dB），越小越好。"),
  (
    "最小可辨信号 MDS",
    "MDS ≈ −174 + NF + 10·lg(B) + S/N_min（B 为带宽 Hz）。缺了 S/N_min 的式子算出来的是**噪声底**（0dB 信噪比），不是可辨门限；通常取 S/N_min ≈ 3dB，若按「10dB 信噪比灵敏度」口径还要再 +10dB。",
  ),
  ("带宽每增 10 倍", "噪声底线升高约 10 dB，灵敏度相应变差。"),
  (
    "灵敏度典型值",
    "典型 HF 接收机约 0.2 μV @50Ω（≈ −121 dBm）；同一灵敏度用 dBm 与 μV 表示时必须注明阻抗。",
  ),
  (
    "噪声温度",
    "Te = T₀·(F − 1)（T₀ = 290K），与噪声系数等价的另一种表述，级联计算时用噪声温度更方便。",
  ),
  (
    "噪声系数级联（Friis）",
    "F = F₁ + (F₂−1)/G₁ + (F₃−1)/(G₁G₂) + …；前级增益越高、噪声系数越低，整机越好。",
  ),
];

/// 改善接收的要点。
pub const RECEIVER_TIPS: &[&str] = &[
  "优先关注灵敏度、选择性、动态范围三项，而非只看发射功率。",
  "弱信号可开启前置放大器（preamp），但会降低动态范围。",
  "CW/数据模式用窄带滤波器，能显著提升弱信号可辨度。",
  "本地强干扰可加陷波器或适当衰减，保护前端不过载。",
];

/// 一项指标的呈现元数据（与 [`RECEIVER_METRICS`] 源顺序一一对应）。
///
/// `en` 是牌头的英文微标（固定英文，不随语言翻译）；`group` 指向 [`RCV_GROUPS`] 的
/// `key`；`tone` 是色相键；`figure` 是关系小图键（`sens` / `sel` / `dr` / `ip3` /
/// `block` / `image`），六张图只画关系、不标读数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RcvMetricMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub group: &'static str,
  pub tone: &'static str,
  pub figure: &'static str,
}

/// 6 项指标的编号、英文微标、分组、色相与关系小图键（顺序同 [`RECEIVER_METRICS`]）。
pub const RCV_METRIC_META: [RcvMetricMeta; 6] = [
  RcvMetricMeta {
    no: "01",
    en: "SENSITIVITY",
    group: "core",
    tone: "blue",
    figure: "sens",
  },
  RcvMetricMeta {
    no: "02",
    en: "SELECTIVITY",
    group: "core",
    tone: "green",
    figure: "sel",
  },
  RcvMetricMeta {
    no: "03",
    en: "DYNAMIC RANGE",
    group: "core",
    tone: "accent",
    figure: "dr",
  },
  RcvMetricMeta {
    no: "04",
    en: "THIRD-ORDER INTERCEPT",
    group: "spur",
    tone: "violet",
    figure: "ip3",
  },
  RcvMetricMeta {
    no: "05",
    en: "BLOCKING",
    group: "spur",
    tone: "red",
    figure: "block",
  },
  RcvMetricMeta {
    no: "06",
    en: "IMAGE REJECTION",
    group: "spur",
    tone: "gold",
    figure: "image",
  },
];

/// 指标分组（呈现派生）：`core` 是第一条要点点名优先关注的三项，`spur` 是余下三项。
///
/// `name` 与 `hint` 是中文派生值，由页面映射到三语词条；`en` 是固定英文微标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RcvGroupMeta {
  pub key: &'static str,
  pub letter: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub hint: &'static str,
}

/// A 核心三项 / B 失真与假响应两组（顺序即页面展示顺序）。
pub const RCV_GROUPS: [RcvGroupMeta; 2] = [
  RcvGroupMeta {
    key: "core",
    letter: "A",
    name: "核心三项",
    en: "CORE THREE",
    tone: "blue",
    hint: "优先关注：灵敏度 / 选择性 / 动态范围",
  },
  RcvGroupMeta {
    key: "spur",
    letter: "B",
    name: "失真与假响应",
    en: "DISTORTION & SPUR",
    tone: "gold",
    hint: "强信号下才显形：互调 / 压制 / 镜像",
  },
];

/// 一条噪声基础的呈现元数据（与 [`NOISE_BASICS`] 源顺序一一对应）。
///
/// `tag` 是读法标签（呈现派生）；`formula` 标记原文自带公式的三条（N3 / N6 / N7）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RcvNoiseMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub tag: &'static str,
  pub formula: bool,
}

/// 7 条噪声基础的编号、色相、英文微标、读法标签与公式标记。
pub const RCV_NOISE_META: [RcvNoiseMeta; 7] = [
  RcvNoiseMeta {
    no: "N1",
    tone: "blue",
    en: "THERMAL FLOOR",
    tag: "物理极限",
    formula: false,
  },
  RcvNoiseMeta {
    no: "N2",
    tone: "blue",
    en: "NOISE FIGURE",
    tag: "器件参数",
    formula: false,
  },
  RcvNoiseMeta {
    no: "N3",
    tone: "accent",
    en: "MINIMUM DISCERNIBLE SIGNAL",
    tag: "可辨门限",
    formula: true,
  },
  RcvNoiseMeta {
    no: "N4",
    tone: "green",
    en: "BANDWIDTH ×10",
    tag: "带宽换算",
    formula: false,
  },
  RcvNoiseMeta {
    no: "N5",
    tone: "gold",
    en: "TYPICAL SENSITIVITY",
    tag: "典型值",
    formula: false,
  },
  RcvNoiseMeta {
    no: "N6",
    tone: "violet",
    en: "NOISE TEMPERATURE",
    tag: "等效表述",
    formula: true,
  },
  RcvNoiseMeta {
    no: "N7",
    tone: "red",
    en: "FRIIS CASCADE",
    tag: "级联计算",
    formula: true,
  },
];

/// 一张接收调整卡（与 [`RECEIVER_TIPS`] 源顺序一一对应）。
///
/// 场景、动作与「代价 / 目的」都从要点原句摘词；`scene_en` 是固定英文微标，
/// 其余中文派生值由页面映射到三语词条，完整意思仍以每条要点为准。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RcvTipMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub scene: &'static str,
  pub scene_en: &'static str,
  pub action_label: &'static str,
  pub action: &'static str,
  pub key_label: &'static str,
  pub key: &'static str,
}

/// 4 张接收调整卡的编号、色相、场景与摘词。
pub const RCV_TIP_META: [RcvTipMeta; 4] = [
  RcvTipMeta {
    no: "01",
    tone: "blue",
    scene: "常态接收",
    scene_en: "ALWAYS",
    action_label: "先看",
    action: "灵敏度 · 选择性 · 动态范围",
    key_label: "而不是",
    key: "只看发射功率",
  },
  RcvTipMeta {
    no: "02",
    tone: "accent",
    scene: "弱信号",
    scene_en: "WEAK SIGNAL",
    action_label: "动作",
    action: "开启前置放大器（preamp）",
    key_label: "代价",
    key: "会降低动态范围",
  },
  RcvTipMeta {
    no: "03",
    tone: "green",
    scene: "CW / 数据",
    scene_en: "CW / DATA",
    action_label: "动作",
    action: "窄带滤波器",
    key_label: "收益",
    key: "弱信号可辨度",
  },
  RcvTipMeta {
    no: "04",
    tone: "gold",
    scene: "本地强干扰",
    scene_en: "STRONG LOCAL QRM",
    action_label: "动作",
    action: "陷波器 / 适当衰减",
    key_label: "目的",
    key: "保护前端不过载",
  },
];

/// 某一组的指标数（`core` / `spur`，其余键返回 0）。
#[must_use]
pub fn receiver_group_count(group: &str) -> usize {
  RCV_METRIC_META
    .iter()
    .filter(|meta| meta.group == group)
    .count()
}

/// 本页原文段数：6 项指标 × 3 字段 + 7 条噪声 × 2 字段 + 4 条要点 = 36。
#[must_use]
pub fn receiver_segment_count() -> usize {
  RECEIVER_METRICS.len() * 3 + NOISE_BASICS.len() * 2 + RECEIVER_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn receiver_data_populated() {
    assert!(RECEIVER_METRICS.len() >= 4);
    assert!(!NOISE_BASICS.is_empty());
    assert!(!RECEIVER_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(RCV_METRIC_META.len(), RECEIVER_METRICS.len());
    assert_eq!(RCV_NOISE_META.len(), NOISE_BASICS.len());
    assert_eq!(RCV_TIP_META.len(), RECEIVER_TIPS.len());
    assert_eq!(
      RCV_METRIC_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05", "06"]
    );
    assert_eq!(
      RCV_NOISE_META.map(|meta| meta.no),
      ["N1", "N2", "N3", "N4", "N5", "N6", "N7"]
    );
    assert_eq!(RCV_TIP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    // 顺序锁定：页面按下标一一对应，改顺序必须同时改元数据与视图。
    assert_eq!(
      RCV_METRIC_META.map(|meta| meta.en),
      [
        "SENSITIVITY",
        "SELECTIVITY",
        "DYNAMIC RANGE",
        "THIRD-ORDER INTERCEPT",
        "BLOCKING",
        "IMAGE REJECTION"
      ]
    );
    assert_eq!(
      RCV_METRIC_META.map(|meta| meta.group),
      ["core", "core", "core", "spur", "spur", "spur"]
    );
    assert_eq!(
      RCV_METRIC_META.map(|meta| meta.tone),
      ["blue", "green", "accent", "violet", "red", "gold"]
    );
    assert_eq!(
      RCV_METRIC_META.map(|meta| meta.figure),
      ["sens", "sel", "dr", "ip3", "block", "image"]
    );
    assert_eq!(
      RCV_NOISE_META.map(|meta| meta.tone),
      ["blue", "blue", "accent", "green", "gold", "violet", "red"]
    );
    assert_eq!(
      RCV_NOISE_META.map(|meta| meta.tag),
      [
        "物理极限",
        "器件参数",
        "可辨门限",
        "带宽换算",
        "典型值",
        "等效表述",
        "级联计算"
      ]
    );
    assert_eq!(
      RCV_NOISE_META.map(|meta| meta.formula),
      [false, false, true, false, false, true, true]
    );
    assert_eq!(
      RCV_TIP_META.map(|meta| meta.tone),
      ["blue", "accent", "green", "gold"]
    );
    assert_eq!(
      RCV_TIP_META.map(|meta| meta.scene),
      ["常态接收", "弱信号", "CW / 数据", "本地强干扰"]
    );
  }

  #[test]
  fn groups_cover_every_metric_in_order() {
    assert_eq!(RCV_GROUPS.len(), 2);
    assert_eq!(RCV_GROUPS.map(|group| group.key), ["core", "spur"]);
    assert_eq!(RCV_GROUPS.map(|group| group.letter), ["A", "B"]);
    assert_eq!(receiver_group_count("core"), 3);
    assert_eq!(receiver_group_count("spur"), 3);
    assert_eq!(receiver_group_count("other"), 0);
    assert_eq!(
      receiver_group_count("core") + receiver_group_count("spur"),
      RECEIVER_METRICS.len()
    );
    for meta in RCV_METRIC_META {
      assert!(
        RCV_GROUPS.iter().any(|group| group.key == meta.group),
        "指标 {} 的分组 {} 不在 RCV_GROUPS 里",
        meta.no,
        meta.group
      );
    }
    for group in RCV_GROUPS {
      assert!(!group.name.is_empty() && !group.en.is_empty() && !group.hint.is_empty());
    }
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in RCV_METRIC_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty() && !meta.figure.is_empty());
    }
    for meta in RCV_NOISE_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty() && !meta.tag.is_empty());
    }
    for meta in RCV_TIP_META {
      assert!(
        !meta.scene.is_empty()
          && !meta.scene_en.is_empty()
          && !meta.action_label.is_empty()
          && !meta.action.is_empty()
          && !meta.key_label.is_empty()
          && !meta.key.is_empty()
      );
    }
  }

  #[test]
  fn receiver_segments_are_thirty_six_distinct_strings() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, meaning, factor) in RECEIVER_METRICS {
      all.extend([name, meaning, factor]);
    }
    for &(term, desc) in NOISE_BASICS {
      all.extend([term, desc]);
    }
    all.extend(RECEIVER_TIPS.iter().copied());
    assert_eq!(all.len(), receiver_segment_count());
    assert_eq!(receiver_segment_count(), 36);
    let unique: std::collections::HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
