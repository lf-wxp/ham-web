//! 特殊传播方式：EME、流星余迹、极光、对流层散射等。

/// (方式, 原理, 特点)
pub const SPECIAL_MODES: &[(&str, &str, &str)] = &[
  (
    "EME 月面反射",
    "利用月球反射电波，实现地球任意两地通联",
    "路径损耗极大（约 250dB+），需高增益天线阵列与大功率。",
  ),
  (
    "流星余迹散射 MS",
    "利用流星电离余迹反射 VHF 电波",
    "短暂增强，常配合高速数字模式（如 MSK144）完成交换。",
  ),
  (
    "极光传播",
    "高纬极光区电离增强反射电波",
    "信号有独特的「嘶嘶」声，用于 VHF/UHF。",
  ),
  (
    "对流层散射",
    "对流层不均匀体散射电波",
    "可实现数百公里 VHF/UHF 稳定通信。",
  ),
  (
    "波导传播",
    "逆温层形成大气波导，超视距传播",
    "UHF 可远达上千公里，多出现在海上与沿海。",
  ),
  ("卫星转发", "经业余卫星中继转发", "见「业余卫星」专题。"),
];

/// 三层路径的组色：只服务扫读，不表示优先级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SpTone {
  Gold,
  Blue,
  Green,
}

impl SpTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Gold => "gold",
      Self::Blue => "blue",
      Self::Green => "green",
    }
  }
}

/// 一条路径分层的呈现元数据：层名取原文机制所在的大气层，只做呈现分组。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SpGroupMeta {
  /// 组码（`A` / `B` / `C`），同时是展示分组顺序。
  pub key: &'static str,
  /// 层名：地外 / 电离层 / 对流层。
  pub name: &'static str,
  /// 英文小标（各语言共用，不翻译）。
  pub en: &'static str,
  /// 卡片「峰值」标签里的层名，与剖面峰值所在层一致。
  pub peak: &'static str,
  /// 组头描述：只摘原文里的机制词。
  pub desc: &'static str,
  /// 组色只用于组码、卡码、峰值标签、轨道与剖面，不替代文字。
  pub tone: SpTone,
  /// 本组两条方式在 [`SPECIAL_MODES`] 里的下标（展示顺序）。
  pub modes: [usize; 2],
}

/// 三层路径：A 地外 → B 电离层 → C 对流层（展示顺序，不是源顺序）。
pub const SP_GROUPS: [SpGroupMeta; 3] = [
  SpGroupMeta {
    key: "A",
    name: "地外",
    en: "CIS-LUNAR",
    peak: "地外",
    desc: "月球反射 · 卫星中继",
    tone: SpTone::Gold,
    modes: [0, 5],
  },
  SpGroupMeta {
    key: "B",
    name: "电离层",
    en: "IONOSPHERE",
    peak: "电离层",
    desc: "流星余迹 · 极光区电离",
    tone: SpTone::Blue,
    modes: [1, 2],
  },
  SpGroupMeta {
    key: "C",
    name: "对流层",
    en: "TROPOSPHERE",
    peak: "对流层",
    desc: "对流层不均匀体 · 逆温层波导",
    tone: SpTone::Green,
    modes: [3, 4],
  },
];

/// 路径形态由视图穷尽匹配，新增方式时不能默认为已有剖面。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SpTraceKind {
  Eme,
  MeteorScatter,
  Aurora,
  TropoScatter,
  Duct,
  Satellite,
}

impl SpTraceKind {
  /// 与页面 `data-mode` 一致的稳定标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Eme => "eme",
      Self::MeteorScatter => "ms",
      Self::Aurora => "aurora",
      Self::TropoScatter => "tropo",
      Self::Duct => "duct",
      Self::Satellite => "sat",
    }
  }
}

/// 特殊传播方式的呈现元数据，与 [`SPECIAL_MODES`] 同下标（源顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SpModeMeta {
  /// 路径剖面形态，同时决定方式标识。
  pub trace: SpTraceKind,
  /// 所属组码（`A` / `B` / `C`），与 [`SP_GROUPS`] 对应。
  pub group: &'static str,
  /// 展示编码（`A1`–`C2`），只标展示顺序。
  pub code: &'static str,
  /// 英文路径名（各语言共用，不翻译）。
  pub en: &'static str,
  /// 类别：六个短标签，只摘原理 / 特点里的词。
  pub klass: &'static str,
  /// 读法键：只摘原文里的词与数字。
  pub keys: &'static [&'static str],
  /// 「见专题」指针：只用虚线边与读法键提示出处，不画跳转按钮。
  pub pointer: bool,
}

/// 六条方式的呈现元数据（`SPECIAL_MODES` 下标 0–5：EME / 流星余迹 / 极光 /
/// 对流层散射 / 波导 / 卫星转发）。
pub const SP_MODE_META: [SpModeMeta; 6] = [
  SpModeMeta {
    trace: SpTraceKind::Eme,
    group: "A",
    code: "A1",
    en: "EARTH–MOON–EARTH",
    klass: "月球反射",
    keys: &["250dB+", "高增益天线阵列", "大功率"],
    pointer: false,
  },
  SpModeMeta {
    trace: SpTraceKind::MeteorScatter,
    group: "B",
    code: "B1",
    en: "METEOR SCATTER",
    klass: "电离余迹",
    keys: &["VHF", "短暂增强", "MSK144"],
    pointer: false,
  },
  SpModeMeta {
    trace: SpTraceKind::Aurora,
    group: "B",
    code: "B2",
    en: "AURORAL PROPAGATION",
    klass: "高纬极光区",
    keys: &["「嘶嘶」声", "VHF/UHF"],
    pointer: false,
  },
  SpModeMeta {
    trace: SpTraceKind::TropoScatter,
    group: "C",
    code: "C1",
    en: "TROPOSPHERIC SCATTER",
    klass: "对流层不均匀体",
    keys: &["VHF/UHF", "数百公里", "稳定"],
    pointer: false,
  },
  SpModeMeta {
    trace: SpTraceKind::Duct,
    group: "C",
    code: "C2",
    en: "DUCTING",
    klass: "大气波导",
    keys: &["UHF", "上千公里", "海上与沿海"],
    pointer: false,
  },
  SpModeMeta {
    trace: SpTraceKind::Satellite,
    group: "A",
    code: "A2",
    en: "SATELLITE RELAY",
    klass: "卫星中继",
    keys: &["业余卫星"],
    pointer: true,
  },
];

/// 六条方式 ×（名称 / 原理 / 特点）的原文段数（18 段）。
#[must_use]
pub fn text_count() -> usize {
  SPECIAL_MODES.len() * 3
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn special_prop_data_populated() {
    assert!(SPECIAL_MODES.len() >= 5);
    for (name, principle, feature) in SPECIAL_MODES {
      assert!(!name.is_empty());
      assert!(!principle.is_empty());
      assert!(!feature.is_empty());
    }
  }

  #[test]
  fn groups_cover_every_mode_once_in_display_order() {
    let order: Vec<usize> = SP_GROUPS
      .iter()
      .flat_map(|group| group.modes.iter().copied())
      .collect();
    // 源顺序为 EME → 流星余迹 → 极光 → 对流层散射 → 波导 → 卫星转发；
    // 展示按层重排为 A 地外、B 电离层、C 对流层。
    assert_eq!(order, vec![0, 5, 1, 2, 3, 4]);
    for group in &SP_GROUPS {
      for (slot, &index) in group.modes.iter().enumerate() {
        let meta = &SP_MODE_META[index];
        assert_eq!(meta.group, group.key);
        assert_eq!(meta.code, format!("{}{}", group.key, slot + 1));
      }
    }
  }

  #[test]
  fn mode_meta_labels_come_from_source_text() {
    for (index, meta) in SP_MODE_META.iter().enumerate() {
      let (name, principle, feature) = SPECIAL_MODES[index];
      let source = format!("{name}{principle}{feature}");
      assert!(source.contains(meta.klass), "klass missing from source");
      for key in meta.keys {
        assert!(source.contains(key), "key '{key}' missing from source");
      }
    }
  }

  #[test]
  fn trace_ids_match_mode_codes() {
    assert_eq!(
      SP_MODE_META.map(|meta| (meta.code, meta.trace.as_str())),
      [
        ("A1", "eme"),
        ("B1", "ms"),
        ("B2", "aurora"),
        ("C1", "tropo"),
        ("C2", "duct"),
        ("A2", "sat"),
      ]
    );
  }

  #[test]
  fn only_satellite_relay_points_to_a_topic() {
    for meta in &SP_MODE_META {
      assert_eq!(meta.pointer, meta.trace == SpTraceKind::Satellite);
    }
  }

  #[test]
  fn text_count_counts_every_mode_field() {
    assert_eq!(SPECIAL_MODES.len(), 6);
    assert_eq!(text_count(), 18);
    let covered: usize = SP_GROUPS.iter().map(|group| group.modes.len()).sum();
    assert_eq!(covered, SPECIAL_MODES.len());
  }
}
