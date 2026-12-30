//! 车载 / 移动电台：车载台安装、电源布线与噪声抑制。

/// 核心概念。
pub const MOBILE_CONCEPTS: &[(&str, &str)] = &[
  ("车台", "安装在车辆上的 VHF/UHF 收发信机，功率通常 25–50W。"),
  ("直连电瓶", "电源线直接接电瓶，避免点烟器限流与共模噪声。"),
  (
    "点火噪声",
    "发动机点火系统产生的脉冲干扰，需滤波与屏蔽抑制。",
  ),
  ("射频接地", "天线系统与车身良好搭铁，改善辐射并降低噪声。"),
];

/// 安装要点。
pub const MOBILE_INSTALL: &[(&str, &str)] = &[
  (
    "电源",
    "正负极均接电瓶，串接合适保险丝，线径足够粗以减小压降。",
  ),
  ("天线", "磁吸或夹边固定，尽量装在车顶中央，用车身作地网。"),
  ("降噪", "点火系统加滤波，馈线绕磁环抑制屏蔽层共模电流。"),
  ("接地", "天线座与车身金属可靠连接，必要时加装接地编织带。"),
];

/// 操作要点。
pub const MOBILE_TIPS: &[&str] = &[
  "行驶中操作电台须遵守当地法规，优先保证驾驶安全。",
  "移动中信号受多径与遮挡影响出现起伏，属正常现象。",
  "停车操作时远离加油站等危险区域，避免在易燃环境中发射。",
  "呼号后缀 /M 表示陆地移动操作，/MM 表示海上移动。",
];

/// 一条核心概念卡的呈现元数据（与 [`MOBILE_CONCEPTS`] 源顺序一一对应）。
///
/// `station_where` / `station_at` 把落点（`车内 · 主机`）拆成前后两段，前段作等宽
/// 小标签；`en` 只作仪器微标签；`key` 是卡底摘词，只截原句里的词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MobConceptMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub station_where: &'static str,
  pub station_at: &'static str,
  pub key: &'static str,
}

/// 4 条概念的 C 编号、色相、英文微标、车上落点与摘词（顺序同 [`MOBILE_CONCEPTS`]）。
pub const MOB_CONCEPT_META: [MobConceptMeta; 4] = [
  MobConceptMeta {
    no: "C1",
    tone: "blue",
    en: "MOBILE RIG",
    station_where: "车内",
    station_at: "主机",
    key: "VHF/UHF · 25–50W",
  },
  MobConceptMeta {
    no: "C2",
    tone: "gold",
    en: "DIRECT TO BATTERY",
    station_where: "车头",
    station_at: "电瓶",
    key: "避开点烟器限流",
  },
  MobConceptMeta {
    no: "C3",
    tone: "accent",
    en: "IGNITION NOISE",
    station_where: "车头",
    station_at: "点火系统",
    key: "滤波 + 屏蔽",
  },
  MobConceptMeta {
    no: "C4",
    tone: "green",
    en: "RF GROUND",
    station_where: "天线座",
    station_at: "车身",
    key: "改善辐射 · 降低噪声",
  },
];

/// 一条安装工位卡的呈现元数据（与 [`MOBILE_INSTALL`] 源顺序一一对应）。
///
/// `glyph` 是字形键（`battery` / `antenna` / `choke` / `earth`）；`bay` 是车上的位置；
/// `key` 与 `chips` 是摘词，只截原句里的词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MobInstallMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub en: &'static str,
  pub bay: &'static str,
  pub key: &'static str,
  pub chips: &'static [&'static str],
}

/// 4 个工位的 P 编号、色相、字形、英文微标、位置、关键行与摘词
/// （顺序同 [`MOBILE_INSTALL`]）。
pub const MOB_INSTALL_META: [MobInstallMeta; 4] = [
  MobInstallMeta {
    no: "P1",
    tone: "gold",
    glyph: "battery",
    en: "POWER",
    bay: "车头 · 电瓶舱",
    key: "正负极 · 保险丝 · 线径",
    chips: &["正负极接电瓶", "保险丝", "线径足够粗", "减小压降"],
  },
  MobInstallMeta {
    no: "P2",
    tone: "blue",
    glyph: "antenna",
    en: "ANTENNA",
    bay: "车顶 · 中央",
    key: "磁吸 / 夹边 · 车顶中央",
    chips: &["磁吸", "夹边", "车顶中央", "车身地网"],
  },
  MobInstallMeta {
    no: "P3",
    tone: "accent",
    glyph: "choke",
    en: "NOISE",
    bay: "点火系统 · 馈线",
    key: "点火滤波 · 磁环",
    chips: &["点火滤波", "绕磁环", "屏蔽层", "共模电流"],
  },
  MobInstallMeta {
    no: "P4",
    tone: "green",
    glyph: "earth",
    en: "GROUND",
    bay: "天线座 · 车身金属",
    key: "可靠连接 · 编织带",
    chips: &["天线座", "车身金属", "可靠连接", "接地编织带"],
  },
];

/// 一条操作规则卡的呈现元数据（与 [`MOBILE_TIPS`] 源顺序一一对应）。
///
/// `short` 是短名；`scene_when` / `scene_at` 把场合（`行驶中 · 当地法规`）拆成前后两段，
/// 前段作等宽小标签；`key` 是摘词，只截原句里的词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MobTipMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub short: &'static str,
  pub en: &'static str,
  pub scene_when: &'static str,
  pub scene_at: &'static str,
  pub key: &'static str,
}

/// 4 条操作要点的编号、色相、短名、英文微标、场合与关键行（顺序同 [`MOBILE_TIPS`]）。
pub const MOB_TIP_META: [MobTipMeta; 4] = [
  MobTipMeta {
    no: "01",
    tone: "red",
    short: "驾驶",
    en: "DRIVING",
    scene_when: "行驶中",
    scene_at: "当地法规",
    key: "安全优先",
  },
  MobTipMeta {
    no: "02",
    tone: "blue",
    short: "起伏",
    en: "MOBILE",
    scene_when: "移动中",
    scene_at: "电波传播",
    key: "多径起伏 · 正常",
  },
  MobTipMeta {
    no: "03",
    tone: "accent",
    short: "禁区",
    en: "PARKED",
    scene_when: "停车",
    scene_at: "危险区域",
    key: "远离易燃环境",
  },
  MobTipMeta {
    no: "04",
    tone: "violet",
    short: "后缀",
    en: "SUFFIX",
    scene_when: "呼号",
    scene_at: "移动标识",
    key: "/M 陆地 · /MM 海上",
  },
];

/// 整车安装图上的标记：`p` 是工位或唯一标记（`P1–P4` / `C1`），`c` 是相邻的概念；
/// 坐标按 380 × 210 的原稿视图。
///
/// `P1 · C2` 只表示呈现上的相邻关系，不是电路节点；图只画安装位置与线路走向。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct MobPinMeta {
  pub p: &'static str,
  pub c: Option<&'static str>,
  pub tone: &'static str,
  pub x: f64,
  pub y: f64,
}

/// 5 枚标记：P1·C2（电瓶）、C1（车内主机）、P2（车顶天线）、P3·C3（馈线与点火）、
/// P4·C4（车身接地）。
pub const MOB_PINS: [MobPinMeta; 5] = [
  MobPinMeta {
    p: "P1",
    c: Some("C2"),
    tone: "gold",
    x: 52.3,
    y: 128.4,
  },
  MobPinMeta {
    p: "C1",
    c: None,
    tone: "blue",
    x: 263.0,
    y: 124.3,
  },
  MobPinMeta {
    p: "P2",
    c: None,
    tone: "blue",
    x: 206.7,
    y: 26.4,
  },
  MobPinMeta {
    p: "P3",
    c: Some("C3"),
    tone: "accent",
    x: 185.6,
    y: 101.8,
  },
  MobPinMeta {
    p: "P4",
    c: Some("C4"),
    tone: "green",
    x: 152.3,
    y: 138.7,
  },
];

/// 本页原文段数：4 条概念 × 2 字段 + 4 条安装 × 2 字段 + 4 条操作 = 20。
#[must_use]
pub fn mob_segment_count() -> usize {
  MOBILE_CONCEPTS.len() * 2 + MOBILE_INSTALL.len() * 2 + MOBILE_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  #[test]
  fn mobile_data_populated() {
    assert!(MOBILE_CONCEPTS.len() >= 4);
    assert!(MOBILE_INSTALL.len() >= 4);
    assert!(!MOBILE_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(MOB_CONCEPT_META.len(), MOBILE_CONCEPTS.len());
    assert_eq!(MOB_INSTALL_META.len(), MOBILE_INSTALL.len());
    assert_eq!(MOB_TIP_META.len(), MOBILE_TIPS.len());
    assert_eq!(
      MOB_CONCEPT_META.map(|meta| meta.no),
      ["C1", "C2", "C3", "C4"]
    );
    assert_eq!(
      MOB_INSTALL_META.map(|meta| meta.no),
      ["P1", "P2", "P3", "P4"]
    );
    assert_eq!(MOB_TIP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    // 顺序锁定：页面按下标一一对应，改顺序必须同时改元数据与视图。
    assert_eq!(
      MOB_CONCEPT_META.map(|meta| meta.en),
      [
        "MOBILE RIG",
        "DIRECT TO BATTERY",
        "IGNITION NOISE",
        "RF GROUND"
      ]
    );
    assert_eq!(
      MOB_CONCEPT_META.map(|meta| meta.tone),
      ["blue", "gold", "accent", "green"]
    );
    assert_eq!(
      MOB_INSTALL_META.map(|meta| meta.glyph),
      ["battery", "antenna", "choke", "earth"]
    );
    assert_eq!(
      MOB_INSTALL_META.map(|meta| meta.en),
      ["POWER", "ANTENNA", "NOISE", "GROUND"]
    );
    assert_eq!(
      MOB_INSTALL_META.map(|meta| meta.tone),
      ["gold", "blue", "accent", "green"]
    );
    assert_eq!(
      MOB_TIP_META.map(|meta| meta.short),
      ["驾驶", "起伏", "禁区", "后缀"]
    );
    assert_eq!(
      MOB_TIP_META.map(|meta| meta.en),
      ["DRIVING", "MOBILE", "PARKED", "SUFFIX"]
    );
    assert_eq!(
      MOB_TIP_META.map(|meta| meta.tone),
      ["red", "blue", "accent", "violet"]
    );
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in MOB_CONCEPT_META {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty() && !meta.en.is_empty());
      assert!(!meta.station_where.is_empty() && !meta.station_at.is_empty());
      assert!(!meta.key.is_empty());
    }
    for (index, meta) in MOB_INSTALL_META.iter().enumerate() {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty() && !meta.glyph.is_empty());
      assert!(!meta.en.is_empty() && !meta.bay.is_empty() && !meta.key.is_empty());
      assert!(!meta.chips.is_empty(), "第 {index} 个工位没有摘词");
      for (a, chip) in meta.chips.iter().enumerate() {
        assert!(!chip.is_empty(), "第 {index} 个工位有空摘词");
        assert!(
          meta.chips.iter().skip(a + 1).all(|other| other != chip),
          "第 {index} 个工位摘词重复：{chip}"
        );
      }
    }
    for meta in MOB_TIP_META {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty() && !meta.short.is_empty());
      assert!(!meta.en.is_empty() && !meta.scene_when.is_empty());
      assert!(!meta.scene_at.is_empty() && !meta.key.is_empty());
    }
  }

  #[test]
  fn pins_cover_the_four_bays_and_four_concepts_inside_the_view() {
    assert_eq!(MOB_PINS.len(), 5);
    let mut bays = HashSet::new();
    let mut concepts = HashSet::new();
    for pin in MOB_PINS {
      assert!(!pin.tone.is_empty());
      assert!(pin.x > 0.0 && pin.x < 380.0, "标记横坐标越界：{}", pin.p);
      assert!(pin.y > 0.0 && pin.y < 210.0, "标记纵坐标越界：{}", pin.p);
      if pin.p.starts_with('P') {
        assert!(bays.insert(pin.p), "工位标记重复：{}", pin.p);
      } else {
        assert!(concepts.insert(pin.p), "概念标记重复：{}", pin.p);
      }
      if let Some(c) = pin.c {
        assert!(concepts.insert(c), "概念标记重复：{c}");
      }
    }
    assert_eq!(bays.len(), 4);
    assert_eq!(concepts.len(), 4);
  }

  #[test]
  fn mobile_segments_are_twenty_distinct_strings() {
    let mut all: Vec<&str> = Vec::new();
    for &(term, desc) in MOBILE_CONCEPTS {
      all.extend([term, desc]);
    }
    for &(name, desc) in MOBILE_INSTALL {
      all.extend([name, desc]);
    }
    all.extend(MOBILE_TIPS.iter().copied());
    assert_eq!(all.len(), mob_segment_count());
    assert_eq!(mob_segment_count(), 20);
    let unique: HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
