//! 页面文案映射：把 core 的摘词与稳定键接到三语词条，并给读数做本地化数字格式。
//!
//! 摘词（耦合方式、频率上限、结构 / 柔性、工艺键、故障词、排查站）在 core 里以中文
//! 原文或稳定键保存；这里的映射表把它们一一对到 `knowledge.cn-*` 词条，单测保证每条
//! 摘词都能命中，且中文界面下词条取值与 core 摘词逐字一致。

use ham_web_core::feedline::feedline_number;

use crate::i18n::{decimal_comma, tf};

/// 频率上限摘词 → 词条键（`约 300 MHz` / `4 GHz` / … / `非射频`）。
pub(super) fn limit_key(limit: &str) -> &'static str {
  match limit {
    "约 300 MHz" => "knowledge.cn-limit-300mhz",
    "约 1 GHz" => "knowledge.cn-limit-1ghz",
    "4 GHz" => "knowledge.cn-limit-4ghz",
    "7.5 GHz" => "knowledge.cn-limit-7g5hz",
    "11 GHz" => "knowledge.cn-limit-11ghz",
    "18 GHz" => "knowledge.cn-limit-18ghz",
    "非射频" => "knowledge.cn-limit-nonrf",
    _ => "knowledge.cn-limit-nonrf",
  }
}

/// 接头的耦合方式摘词 → 词条键。
pub(super) fn couple_key(couple: &str) -> &'static str {
  match couple {
    "螺纹 · 插头 / 插座" => "knowledge.cn-couple-thread-plug",
    "卡口" => "knowledge.cn-couple-bayonet",
    "卡扣" => "knowledge.cn-couple-snap",
    "螺纹" => "knowledge.cn-couple-thread",
    "插拔" => "knowledge.cn-couple-plug",
    _ => "knowledge.cn-couple-thread",
  }
}

/// 电缆的结构摘词 → 词条键（`极细同轴` 复用馈线页既有词条）。
pub(super) fn cable_tag_key(tag: &str) -> &'static str {
  match tag {
    "单层编织" => "knowledge.cn-cable-tag-single-braid",
    "极细同轴" => "knowledge.fl-kind-very-thin-coax",
    "铝箔 + 编织" => "knowledge.cn-cable-tag-foil-braid",
    "视频同轴" => "knowledge.cn-cable-tag-video",
    "空气介质" => "knowledge.cn-cable-tag-air",
    _ => "knowledge.cn-cable-tag-single-braid",
  }
}

/// 电缆的柔性摘词 → 词条键。
pub(super) fn cable_flex_key(flex: &str) -> &'static str {
  match flex {
    "柔性好" => "knowledge.cn-cable-flex-good",
    "较柔软" => "knowledge.cn-cable-flex-soft",
    "较硬" => "knowledge.cn-cable-flex-stiff",
    "柔性最好" => "knowledge.cn-cable-flex-best",
    "低损耗" => "knowledge.cn-cable-flex-low-loss",
    _ => "knowledge.cn-cable-flex-good",
  }
}

/// 选型卡的键 → 词条键（`频率` / `位置` 复用既有短词条）。
pub(super) fn select_word_key(key: &str) -> &'static str {
  match key {
    "frequency" => "contest.freq",
    "location" => "tools.position",
    "impedance" => "knowledge.cn-word-impedance",
    "adapter" => "knowledge.cn-word-adapter",
    "power-size" => "knowledge.cn-word-power-size",
    "quarter-wave" => "knowledge.amt-read-quarter",
    _ => "knowledge.cn-word-impedance",
  }
}

/// 选型卡的判据 chips（词条键，按卡片顺序）。
pub(super) fn select_chips(key: &str) -> &'static [&'static str] {
  match key {
    "frequency" => &["knowledge.cn-chip-freq-hf", "knowledge.cn-chip-freq-vhf"],
    "location" => &[
      "knowledge.cn-chip-loc-outdoor",
      "knowledge.cn-chip-loc-handheld",
      "knowledge.cn-chip-loc-bench",
    ],
    "impedance" => &["knowledge.cn-chip-z-system", "knowledge.cn-chip-z-no75"],
    "adapter" => &[
      "knowledge.cn-chip-adapter-loss",
      "knowledge.cn-chip-adapter-fixed",
    ],
    "power-size" => &[
      "knowledge.cn-chip-power-high",
      "knowledge.cn-chip-power-low",
    ],
    "quarter-wave" => &[
      "knowledge.cn-chip-quarter-formula",
      "knowledge.cn-chip-quarter-vf",
    ],
    _ => &[],
  }
}

/// 安装步骤的键 → 词条键（`屏蔽` 与电缆读数共用同一个词）。
pub(super) fn install_word_key(key: &str) -> &'static str {
  match key {
    "solder" => "knowledge.cn-word-solder",
    "shield" => "knowledge.cn-word-shield",
    "waterproof" => "knowledge.cn-word-waterproof",
    "bend" => "knowledge.cn-word-bend",
    "recheck" => "knowledge.cn-word-recheck",
    _ => "knowledge.cn-word-solder",
  }
}

/// 安装步骤的摘词 chips（词条键，按步骤顺序）。
pub(super) fn install_chips(key: &str) -> &'static [&'static str] {
  match key {
    "solder" => &[
      "knowledge.cn-chip-solder-through",
      "knowledge.cn-chip-solder-clean",
      "knowledge.cn-chip-solder-crimp",
    ],
    "shield" => &[
      "knowledge.cn-chip-shield-ring",
      "knowledge.cn-chip-shield-no-pigtail",
    ],
    "waterproof" => &[
      "knowledge.cn-chip-waterproof-tape",
      "knowledge.cn-chip-waterproof-shrink",
      "knowledge.cn-chip-waterproof-drip",
    ],
    "bend" => &[
      "knowledge.cn-chip-bend-radius",
      "knowledge.cn-chip-bend-ties",
    ],
    "recheck" => &[
      "knowledge.cn-chip-recheck-meter",
      "knowledge.cn-chip-recheck-swr",
    ],
    _ => &[],
  }
}

/// 故障症状词 → 词条键（只覆盖 4 张故障卡；排查顺序标题走 `knowledge.cn-order-title`）。
pub(super) fn fault_word_key(key: &str) -> &'static str {
  match key {
    "moisture" => "knowledge.cn-fault-moisture",
    "shield" => "knowledge.cn-fault-shield",
    "loose" => "knowledge.cn-fault-loose",
    "mix" => "knowledge.cn-fault-mix",
    _ => "knowledge.cn-fault-moisture",
  }
}

/// 故障卡的「表现」摘词 → 词条键；排查顺序没有表现摘词。
pub(super) fn fault_read_key(key: &str) -> &'static str {
  match key {
    "moisture" => "knowledge.cn-fault-read-moisture",
    "shield" => "knowledge.cn-fault-read-shield",
    "loose" => "knowledge.cn-fault-read-loose",
    "mix" => "knowledge.cn-fault-read-mix",
    _ => "knowledge.cn-fault-read-moisture",
  }
}

/// 排查站的站名 → 词条键（`万用表` 复用 DIY 工具既有词条）。
pub(super) fn order_name_key(key: &str) -> &'static str {
  match key {
    "appearance" => "knowledge.cn-station-appearance",
    "multimeter" => "diy.instrument-multimeter",
    "analyzer" => "knowledge.cn-station-analyzer",
    "locate" => "knowledge.cn-station-locate",
    _ => "knowledge.cn-station-appearance",
  }
}

/// 排查站的副标 → 词条键。
pub(super) fn order_sub_key(key: &str) -> &'static str {
  match key {
    "appearance" => "knowledge.cn-station-appearance-sub",
    "multimeter" => "knowledge.cn-station-multimeter-sub",
    "analyzer" => "knowledge.cn-station-analyzer-sub",
    "locate" => "knowledge.cn-station-locate-sub",
    _ => "knowledge.cn-station-appearance-sub",
  }
}

fn trim_mm(od: f64) -> String {
  if od.fract().abs() < f64::EPSILON {
    format!("{od:.0}")
  } else {
    format!("{od}")
  }
}

/// 外径读数：`约 5 mm` / `约 2.5 mm`（西语小数用逗号）。
pub(super) fn od_text(od_mm: f64) -> String {
  let number = feedline_number(&trim_mm(od_mm), decimal_comma());
  tf("knowledge.cn-od-approx", &[&number])
}

#[cfg(test)]
mod tests {
  use ham_web_core::connectors::{
    CABLES, CONNECTORS, CableGroup, ConnectorGroup, FAULT_META, FAULT_ORDER, FAULTS, INSTALL_META,
    INSTALL_TIPS, SELECTION_META, SELECTION_TIPS, cable_bench_row, cable_group_rows,
    connector_bench_row, connector_group_rows,
  };

  use super::*;
  use crate::i18n::{Locale, t};

  /// 能在原文里逐字找到的摘词（其余是布局词或跨行改写）。
  #[test]
  fn source_words_map_to_translated_labels() {
    let _ = t("knowledge.cn-kicker");
    for index in 0..CONNECTORS.len() {
      let row = connector_bench_row(index).expect("接头行可归组");
      assert_eq!(
        t(limit_key(row.limit)),
        row.limit,
        "第 {} 条接头上限词条应与 core 摘词一致",
        index + 1
      );
      assert_ne!(t(couple_key(row.couple)), couple_key(row.couple));
      assert_ne!(t(couple_key(row.couple)), "");
    }
    for index in 0..CABLES.len() {
      let row = cable_bench_row(index).expect("电缆行可归组");
      assert_ne!(t(cable_tag_key(row.tag)), "");
      if !row.flex.is_empty() {
        assert_ne!(t(cable_flex_key(row.flex)), "");
      }
    }
    for meta in SELECTION_META {
      assert_ne!(t(select_word_key(meta.key)), "");
      assert!(!select_chips(meta.key).is_empty());
      for key in select_chips(meta.key) {
        assert_ne!(t(key), *key, "缺少词条：{key}");
      }
    }
    for meta in INSTALL_META {
      assert_ne!(t(install_word_key(meta.key)), "");
      assert!(!install_chips(meta.key).is_empty());
      for key in install_chips(meta.key) {
        assert_ne!(t(key), *key, "缺少词条：{key}");
      }
    }
    for meta in FAULT_META.iter() {
      assert_ne!(t(fault_word_key(meta.key)), "");
      assert_ne!(t(fault_read_key(meta.key)), "");
    }
    for station in FAULT_ORDER {
      assert_ne!(t(order_name_key(station.key)), "");
      assert_ne!(t(order_sub_key(station.key)), "");
    }
  }

  /// 中文界面下：词条取值与 core 摘词逐字一致，工艺键与站名出现在对应原文里。
  #[test]
  fn chinese_labels_match_the_core_words_and_source_sentences() {
    for index in 0..CONNECTORS.len() {
      let row = connector_bench_row(index).unwrap();
      assert_eq!(t(limit_key(row.limit)), row.limit);
      assert_eq!(t(couple_key(row.couple)), row.couple);
    }
    for group in ConnectorGroup::ALL {
      for index in connector_group_rows(group) {
        let row = connector_bench_row(index).unwrap();
        assert_eq!(t(limit_key(row.limit)), row.limit);
      }
    }
    for group in CableGroup::ALL {
      for index in cable_group_rows(group) {
        let row = cable_bench_row(index).unwrap();
        assert_eq!(t(cable_tag_key(row.tag)), row.tag);
        if !row.flex.is_empty() {
          assert_eq!(t(cable_flex_key(row.flex)), row.flex);
        }
      }
    }
    for (index, meta) in SELECTION_META.iter().enumerate() {
      let word = t(select_word_key(meta.key));
      for piece in word.split(" / ").map(str::trim).filter(|p| !p.is_empty()) {
        assert!(
          SELECTION_TIPS[index].contains(piece),
          "选型键 {word}（{piece}）应能在第 {} 条原文里找到",
          index + 1
        );
      }
    }
    for (index, meta) in INSTALL_META.iter().enumerate() {
      let word = t(install_word_key(meta.key));
      assert!(
        INSTALL_TIPS[index].contains(&word),
        "安装键 {word} 应能在第 {} 条原文里找到",
        index + 1
      );
    }
    for (index, meta) in FAULT_META.iter().enumerate() {
      let word = t(fault_word_key(meta.key));
      let first = word.split('/').next().unwrap_or_default().trim();
      let pieces: Vec<&str> = first.split_whitespace().collect();
      for piece in pieces {
        assert!(
          FAULTS[index].contains(piece),
          "故障词 {word}（{piece}）应出现在第 {} 条原文：{}",
          index + 1,
          FAULTS[index]
        );
      }
    }
    for station in FAULT_ORDER {
      let word = t(order_name_key(station.key));
      let probe = if station.key == "multimeter" {
        "万用表".to_owned()
      } else {
        word.clone()
      };
      for piece in probe.split(" / ").map(str::trim).filter(|p| !p.is_empty()) {
        assert!(
          FAULTS[4].contains(piece),
          "排查站 {word}（{piece}）应能在第 5 条原文找到"
        );
      }
    }
  }

  /// 工艺键与站名各有独立词条：未登记的新 core 键会回退到默认键而与已有条目撞车，这里钉住。
  #[test]
  fn distinct_core_keys_never_share_a_fallback_label() {
    use std::collections::BTreeSet;

    let unique = |keys: Vec<&'static str>| {
      let mut seen = BTreeSet::new();
      for key in keys {
        assert!(seen.insert(key), "词条键重复（疑似回退到默认键）：{key}");
      }
    };
    unique(
      SELECTION_META
        .iter()
        .map(|m| select_word_key(m.key))
        .collect(),
    );
    unique(
      INSTALL_META
        .iter()
        .map(|m| install_word_key(m.key))
        .collect(),
    );
    unique(FAULT_META.iter().map(|m| fault_word_key(m.key)).collect());
    unique(FAULT_META.iter().map(|m| fault_read_key(m.key)).collect());
    unique(FAULT_ORDER.iter().map(|s| order_name_key(s.key)).collect());
    unique(FAULT_ORDER.iter().map(|s| order_sub_key(s.key)).collect());
  }

  #[test]
  fn outside_diameter_uses_decimal_comma_for_spanish() {
    use leptos::prelude::{Set, WithUntracked};
    let signal = crate::i18n::locale();
    let previous = signal.with_untracked(|locale| *locale);
    signal.set(Locale::Es);
    assert!(od_text(2.5).contains("2,5"));
    assert!(od_text(5.0).contains(" 5 "));
    signal.set(Locale::Zh);
    assert_eq!(od_text(5.0), "约 5 mm");
    assert_eq!(od_text(2.5), "约 2.5 mm");
    signal.set(previous);
  }
}
