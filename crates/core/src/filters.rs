//! 滤波器与双工器：低通、带通、陷波器与双工器。

/// 器件类型。
pub const FILTER_TYPES: &[(&str, &str, &str)] = &[
  (
    "低通滤波器",
    "LPF（Low Pass Filter）",
    "只通过低频，抑制谐波，接在发射机输出端。",
  ),
  (
    "高通滤波器",
    "HPF（High Pass Filter）",
    "只通过高频，用于抑制低频干扰。",
  ),
  (
    "带通滤波器",
    "BPF（Band Pass Filter）",
    "只通过某频段，竞赛多机工作时隔离收发。",
  ),
  (
    "陷波器",
    "Notch Filter",
    "滤除特定频率的强干扰，如广播干扰。",
  ),
  ("双工器", "Duplexer", "让收发共用一根天线，中继台核心器件。"),
  (
    "晶体滤波器",
    "Crystal Filter",
    "窄带高选择性，用于收信机中频。",
  ),
];

/// 滤波器关键指标。
pub const FILTER_METRICS: &[(&str, &str)] = &[
  (
    "品质因数 Q",
    "Q = f₀ / BW，中心频率与 3dB 带宽之比；Q 越高选择性越强、带宽越窄。",
  ),
  (
    "矩形系数 Shape Factor",
    "60dB 带宽与 6dB 带宽之比，≥1 且越小越好（1 为理想矩形）。晶体滤波器典型 2:1–3:1，LC 滤波器常 >4:1。",
  ),
  (
    "插入损耗 Insertion Loss",
    "信号通过滤波器后的功率损耗（dB），越小越好；多级级联会累加。",
  ),
  (
    "带内纹波 Ripple",
    "通带内增益的起伏（dB），等纹波设计用它换取更陡的滚降。",
  ),
];

/// 四类经典滤波器响应对比。
pub const FILTER_RESPONSES: &[(&str, &str)] = &[
  (
    "Butterworth 巴特沃斯",
    "通带最平坦、无纹波，滚降较缓；适合对通带平坦度要求高的场合。",
  ),
  (
    "Chebyshev 切比雪夫",
    "通带内等纹波，换取更陡的滚降；纹波越大过渡带越窄。",
  ),
  (
    "Bessel 贝塞尔",
    "线性相位、群时延平坦，瞬态响应好；幅频滚降最缓，适合脉冲类信号。",
  ),
  (
    "Elliptic 椭圆（Cauer）",
    "滚降最陡，但通带与阻带都有纹波，且阻带零点有限。",
  ),
];

/// 选用要点。
pub const FILTER_TIPS: &[&str] = &[
  "发射低通滤波器按最高工作频段选择，抑制谐波干扰电视 / 电话。",
  "多机竞赛台用带通滤波器隔离，避免互相压制。",
  "中继台双工器需承受大功率且收发隔离度足够。",
  "接收端陷波器可压制本地强广播干扰，改善信噪比。",
];

/// 器件分组（按原文用途归成 2 组：频率门 / 专用器件）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FilterTypeGroup {
  pub key: &'static str,
  pub tone: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub hint: &'static str,
}

/// 两组器件的顺序：频率门（低通 / 高通 / 带通）→ 专用器件（陷波 / 双工 / 晶体），
/// 组内保持 [`FILTER_TYPES`] 源顺序。
pub const FILTER_GROUPS: [FilterTypeGroup; 2] = [
  FilterTypeGroup {
    key: "gate",
    tone: "blue",
    name: "A · 频率门",
    en: "FREQUENCY GATE",
    hint: "只放行一段频率：低通 / 高通 / 带通",
  },
  FilterTypeGroup {
    key: "special",
    tone: "gold",
    name: "B · 专用器件",
    en: "SPECIAL PURPOSE",
    hint: "点阻 / 收发共用 / 窄带中频",
  },
];

/// 一条器件的呈现元数据（与 [`FILTER_TYPES`] 源顺序一一对应）。
///
/// `kind` 是响应曲线的形状键（`lpf` / `hpf` / `bpf` / `notch` / `duplex` / `crystal`），
/// 只画通与阻的相对位置；`short` / `short_en` 是矩阵与卡片的短名；
/// `key` 是曲线读法；`chips` 是原句里出现的用途词（整句仍在 [`FILTER_TYPES`] 里）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FilterTypeMeta {
  pub group: &'static str,
  pub tone: &'static str,
  pub kind: &'static str,
  pub short: &'static str,
  pub short_en: &'static str,
  pub key: &'static str,
  pub chips: &'static [&'static str],
}

/// 6 种器件的呈现元数据。
pub const FILTER_TYPE_META: [FilterTypeMeta; 6] = [
  FilterTypeMeta {
    group: "gate",
    tone: "blue",
    kind: "lpf",
    short: "低通",
    short_en: "LPF",
    key: "通低 · 阻高",
    chips: &["接在发射机输出端", "抑制谐波"],
  },
  FilterTypeMeta {
    group: "gate",
    tone: "blue",
    kind: "hpf",
    short: "高通",
    short_en: "HPF",
    key: "阻低 · 通高",
    chips: &["只通过高频", "抑制低频干扰"],
  },
  FilterTypeMeta {
    group: "gate",
    tone: "green",
    kind: "bpf",
    short: "带通",
    short_en: "BPF",
    key: "只通一段",
    chips: &["只通过某频段", "竞赛多机工作时隔离收发"],
  },
  FilterTypeMeta {
    group: "special",
    tone: "gold",
    kind: "notch",
    short: "陷波器",
    short_en: "NOTCH",
    key: "挖掉一点",
    chips: &["特定频率的强干扰", "广播干扰"],
  },
  FilterTypeMeta {
    group: "special",
    tone: "accent",
    kind: "duplex",
    short: "双工器",
    short_en: "DUP",
    key: "两路共用",
    chips: &["收发共用一根天线", "中继台核心器件"],
  },
  FilterTypeMeta {
    group: "special",
    tone: "violet",
    kind: "crystal",
    short: "晶体",
    short_en: "XTAL",
    key: "窄带一片",
    chips: &["窄带高选择性", "收信机中频"],
  },
];

/// 一条选用要点的呈现元数据（与 [`FILTER_TIPS`] 源顺序一一对应）。
///
/// `scene` / `device` / `guard` / `keys` 都从原句摘出（`device` 是 [`FILTER_TYPES`]
/// 里的名称，`keys` 是原句子串）；整句仍在 [`FILTER_TIPS`] 里。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FilterSelectMeta {
  pub tone: &'static str,
  pub scene: &'static str,
  pub device: &'static str,
  pub guard: &'static str,
  pub keys: &'static [&'static str],
}

/// 4 条选用要点的呈现元数据。
pub const FILTER_SELECT_META: [FilterSelectMeta; 4] = [
  FilterSelectMeta {
    tone: "blue",
    scene: "发射",
    device: "低通滤波器",
    guard: "谐波（电视 / 电话）",
    keys: &["最高工作频段", "谐波", "电视 / 电话"],
  },
  FilterSelectMeta {
    tone: "green",
    scene: "多机竞赛台",
    device: "带通滤波器",
    guard: "互相压制",
    keys: &["多机竞赛台", "隔离", "互相压制"],
  },
  FilterSelectMeta {
    tone: "accent",
    scene: "中继台",
    device: "双工器",
    guard: "大功率 + 隔离度",
    keys: &["大功率", "收发隔离度"],
  },
  FilterSelectMeta {
    tone: "gold",
    scene: "接收端",
    device: "陷波器",
    guard: "本地强广播干扰",
    keys: &["本地强广播干扰", "信噪比"],
  },
];

/// 按分组 key 取分组下标。
#[must_use]
pub fn filter_group_index(key: &str) -> Option<usize> {
  FILTER_GROUPS.iter().position(|group| group.key == key)
}

/// 分组内的器件下标（保持 [`FILTER_TYPES`] 源顺序）。
#[must_use]
pub fn filter_group_indices(key: &str) -> Vec<usize> {
  FILTER_TYPE_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == key)
    .map(|(index, _)| index)
    .collect()
}

/// 分组内的器件种数。
#[must_use]
pub fn filter_group_count(key: &str) -> usize {
  FILTER_TYPE_META
    .iter()
    .filter(|meta| meta.group == key)
    .count()
}

/// 被四条选用要点点名的器件下标：器件名在任一条原句里出现即算。
#[must_use]
pub fn filter_covered_indices() -> Vec<usize> {
  FILTER_TYPES
    .iter()
    .enumerate()
    .filter(|(_, (name, _, _))| FILTER_TIPS.iter().any(|tip| tip.contains(name)))
    .map(|(index, _)| index)
    .collect()
}

/// 被四条选用要点点名的器件种数。
#[must_use]
pub fn filter_covered_count() -> usize {
  filter_covered_indices().len()
}

/// 正文段数：6 器件 × 3 + 4 要点 = 22。
#[must_use]
pub fn filter_segment_count() -> usize {
  FILTER_TYPES.len() * 3 + FILTER_TIPS.len()
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use super::*;

  #[test]
  fn filters_data_populated() {
    assert!(FILTER_TYPES.len() >= 5);
    assert!(!FILTER_TIPS.is_empty());
    assert_eq!(filter_segment_count(), 22);
  }

  #[test]
  fn type_meta_and_groups_follow_the_source_order() {
    assert_eq!(FILTER_TYPE_META.len(), FILTER_TYPES.len());
    let group_keys: Vec<&str> = FILTER_GROUPS.iter().map(|g| g.key).collect();
    assert_eq!(group_keys, ["gate", "special"]);
    assert_eq!(FILTER_GROUPS.map(|g| g.tone), ["blue", "gold"]);
    assert_eq!(filter_group_count("gate"), 3);
    assert_eq!(filter_group_count("special"), 3);
    assert_eq!(filter_group_indices("gate"), vec![0, 1, 2]);
    assert_eq!(filter_group_indices("special"), vec![3, 4, 5]);
    assert_eq!(filter_group_index("special"), Some(1));
    assert_eq!(filter_group_index("missing"), None);
    for group in FILTER_GROUPS {
      assert!(!group.name.is_empty() && !group.en.is_empty() && !group.hint.is_empty());
    }
    let mut kinds = BTreeSet::new();
    for (index, meta) in FILTER_TYPE_META.iter().enumerate() {
      let (_, _, desc) = FILTER_TYPES[index];
      assert!(
        filter_group_index(meta.group).is_some(),
        "未知分组：{}",
        meta.group
      );
      assert!(
        matches!(meta.tone, "blue" | "green" | "gold" | "accent" | "violet"),
        "未知色相：{}",
        meta.tone
      );
      assert!(kinds.insert(meta.kind), "重复曲线键：{}", meta.kind);
      assert!(!meta.short.is_empty() && !meta.short_en.is_empty() && !meta.key.is_empty());
      assert!(!meta.chips.is_empty());
      for chip in meta.chips {
        assert!(
          desc.contains(chip),
          "器件 {} 的摘词「{}」应是原句子串：{desc}",
          index + 1,
          chip
        );
      }
    }
    assert_eq!(kinds.len(), FILTER_TYPES.len(), "六种曲线各不相同");
  }

  #[test]
  fn select_meta_is_excerpted_from_the_tips() {
    assert_eq!(FILTER_SELECT_META.len(), FILTER_TIPS.len());
    let names: Vec<&str> = FILTER_TYPES.iter().map(|&(name, _, _)| name).collect();
    for (index, meta) in FILTER_SELECT_META.iter().enumerate() {
      let tip = FILTER_TIPS[index];
      assert!(
        matches!(meta.tone, "blue" | "green" | "gold" | "accent"),
        "未知色相：{}",
        meta.tone
      );
      assert!(names.contains(&meta.device), "未知器件：{}", meta.device);
      assert!(
        tip.contains(meta.device),
        "要点 {} 未点名器件「{}」：{tip}",
        index + 1,
        meta.device
      );
      assert!(
        tip.contains(meta.scene),
        "要点 {} 的场景「{}」应是原句子串：{tip}",
        index + 1,
        meta.scene
      );
      assert!(!meta.guard.is_empty());
      for token in meta
        .guard
        .split(['（', '）', '+', '/'])
        .map(str::trim)
        .filter(|token| !token.is_empty())
      {
        assert!(
          tip.contains(token),
          "要点 {} 的「要防」词「{}」应是原句子串：{tip}",
          index + 1,
          token
        );
      }
      assert!(!meta.keys.is_empty());
      for key in meta.keys {
        assert!(
          tip.contains(key),
          "要点 {} 的摘词「{}」应是原句子串：{tip}",
          index + 1,
          key
        );
      }
    }
  }

  #[test]
  fn coverage_counts_the_device_names_in_the_tips() {
    assert_eq!(filter_covered_indices(), vec![0, 2, 3, 4]);
    assert_eq!(filter_covered_count(), 4);
    let uncovered: Vec<&str> = FILTER_TYPES
      .iter()
      .enumerate()
      .filter(|(index, _)| !filter_covered_indices().contains(index))
      .map(|(_, &(name, _, _))| name)
      .collect();
    assert_eq!(uncovered, ["高通滤波器", "晶体滤波器"]);
  }
}
