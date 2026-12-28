//! 电源与电池：电池类型、直流供电与应急电源要点。

/// 常见电池类型。
pub const BATTERIES: &[(&str, &str, &str)] = &[
  (
    "铅酸电池",
    "单格 2V，常见 12V",
    "便宜、电流大，但重、需防过放，应急电源常用。",
  ),
  (
    "磷酸铁锂 LiFePO₄",
    "单节 3.2V，4 串约 12.8V",
    "轻、寿命长、安全，业余便携电源首选。",
  ),
  (
    "锂离子 Li-ion",
    "单节 3.7V",
    "能量密度高，手台普遍使用，需保护板防过充过放。",
  ),
  ("镍氢 NiMH", "单节 1.2V", "可充电、较环保，记忆效应低。"),
  (
    "镍镉 NiCd",
    "单节 1.2V",
    "耐过充、可大电流，但有记忆效应且含镉，已少用。",
  ),
];

/// 供电与应急电源要点。
pub const POWER_TIPS: &[&str] = &[
  "多数业余电台按 13.8V 直流供电设计（对应 12V 铅酸浮充电压），直接接 13.8V 稳压电源。",
  "大功率发射时电流大，需用足够粗的电源线与可靠接头，避免压降与发热。",
  "电池严禁短路，短路会产生极大电流导致灼伤、起火甚至爆炸。",
  "锂电池充电需使用匹配的充电器与保护电路，过充过放都会损坏甚至起火。",
  "应急电源可选择汽车电瓶 + 太阳能板 + 充电控制器，注意正负极与熔断保护。",
  "长期存放电池应保持适当电量并定期补电，避免深度放电。",
];

/// 0–4V 电压尺的满量程（十分之一伏）：4.0V。
pub const BATTERY_SCALE_MAX_TENTHS: u16 = 40;

/// 电池电压分组（按原文电压口径归成 2 组；组内保持 [`BATTERIES`] 源顺序）。
///
/// 组名与提示只从原文摘词（「常见 12V」「4 串约 12.8V」「单节标称 1.2–3.7V」），
/// 不新增化学或封装结论。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BatteryGroup {
  pub key: &'static str,
  pub tone: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub hint: &'static str,
}

/// 两组的顺序：12V 级成组 → 单节电芯。
pub const BATTERY_GROUPS: [BatteryGroup; 2] = [
  BatteryGroup {
    key: "pack",
    tone: "accent",
    name: "12V 级成组",
    en: "12V PACKS",
    hint: "常见 12V · 4 串约 12.8V",
  },
  BatteryGroup {
    key: "cell",
    tone: "blue",
    name: "单节电芯",
    en: "SINGLE CELLS",
    hint: "单节标称 1.2–3.7V",
  },
];

/// 一条电池的呈现元数据（与 [`BATTERIES`] 源顺序一一对应）。
///
/// `cell_label` / `cell_digits` / `scale_tenths` 只从该条「电压」原文串摘出：
/// 大字与 0–4V 电压尺只服务扫读，完整电压串仍保留在 [`BATTERIES`] 里。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BatteryMeta {
  pub group: &'static str,
  pub cell_label: &'static str,
  pub cell_digits: &'static str,
  pub scale_tenths: u16,
}

/// 5 条电池的呈现元数据（分组、单格 / 单节读数与电压尺定位）。
pub const BATTERY_META: [BatteryMeta; 5] = [
  BatteryMeta {
    group: "pack",
    cell_label: "单格",
    cell_digits: "2",
    scale_tenths: 20,
  },
  BatteryMeta {
    group: "pack",
    cell_label: "单节",
    cell_digits: "3.2",
    scale_tenths: 32,
  },
  BatteryMeta {
    group: "cell",
    cell_label: "单节",
    cell_digits: "3.7",
    scale_tenths: 37,
  },
  BatteryMeta {
    group: "cell",
    cell_label: "单节",
    cell_digits: "1.2",
    scale_tenths: 12,
  },
  BatteryMeta {
    group: "cell",
    cell_label: "单节",
    cell_digits: "1.2",
    scale_tenths: 12,
  },
];

/// 分组在 [`BATTERY_GROUPS`] 里的下标。
#[must_use]
pub fn battery_group_index(key: &str) -> Option<usize> {
  BATTERY_GROUPS.iter().position(|group| group.key == key)
}

/// 某组里的电池下标（保持 [`BATTERIES`] 源顺序）。
#[must_use]
pub fn battery_group_indices(key: &str) -> Vec<usize> {
  BATTERY_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == key)
    .map(|(index, _)| index)
    .collect()
}

/// 某组里的电池条数。
#[must_use]
pub fn battery_group_count(key: &str) -> usize {
  BATTERY_META.iter().filter(|meta| meta.group == key).count()
}

/// 单格 / 单节读数在 0–4V 电压尺上的位置（百分比，保留至多一位小数）。
///
/// 只由 `scale_tenths`（十分之一伏）整数换算：`20 → 50%`、`32 → 80%`、
/// `37 → 92.5%`、`12 → 30%`；超过满量程时夹到 `100%`。
#[must_use]
pub fn battery_scale_percent(scale_tenths: u16) -> String {
  let clamped = u32::from(scale_tenths.min(BATTERY_SCALE_MAX_TENTHS));
  // 满量程 400（十分之一伏）对应 1000（十分之一百分比）：tenths × 1000 / 400 = tenths × 25。
  let pct_tenths = clamped * 25;
  if pct_tenths % 10 == 0 {
    format!("{}%", pct_tenths / 10)
  } else {
    format!("{}.{}%", pct_tenths / 10, pct_tenths % 10)
  }
}

/// 母线台三节点：电源 / 线材与接头 / 电台；读数都从 [`POWER_TIPS`] 的前两条摘词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PowerBusNode {
  pub key: &'static str,
  pub no: &'static str,
  pub name: &'static str,
  pub value: &'static str,
  pub note: &'static str,
}

/// 三节点顺序：电源 → 线材与接头 → 电台。
pub const POWER_BUS_NODES: [PowerBusNode; 3] = [
  PowerBusNode {
    key: "source",
    no: "01",
    name: "电源",
    value: "13.8V",
    note: "12V 铅酸浮充电压",
  },
  PowerBusNode {
    key: "line",
    no: "02",
    name: "线材与接头",
    value: "足够粗",
    note: "可靠接头 · 避免压降与发热",
  },
  PowerBusNode {
    key: "radio",
    no: "03",
    name: "电台",
    value: "13.8V",
    note: "按 13.8V 直流供电设计",
  },
];

/// 母线台的两条口径（对应 [`POWER_TIPS`] 第 1–2 条，整句仍逐字照录在 `tip`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PowerBusRule {
  pub key: &'static str,
  pub no: &'static str,
  pub label: &'static str,
  pub title: &'static str,
  pub sub: &'static str,
  pub tip: usize,
}

/// 两条口径：电压、电流。
pub const POWER_BUS_RULES: [PowerBusRule; 2] = [
  PowerBusRule {
    key: "voltage",
    no: "01",
    label: "电压",
    title: "13.8V 直流",
    sub: "12V 铅酸浮充",
    tip: 0,
  },
  PowerBusRule {
    key: "current",
    no: "02",
    label: "电流",
    title: "粗线 + 可靠接头",
    sub: "大功率发射电流大",
    tip: 1,
  },
];

/// 安全红线：标题从 [`POWER_TIPS`] 第 3–4 条摘词，整句原文逐字保留在 `tip`。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PowerSafety {
  pub key: &'static str,
  pub no: &'static str,
  pub tag: &'static str,
  pub verdict: &'static str,
  pub title: &'static str,
  pub tip: usize,
}

/// 两条安全红线：短路、锂电池充电。
pub const POWER_SAFETY: [PowerSafety; 2] = [
  PowerSafety {
    key: "short",
    no: "01",
    tag: "DO NOT",
    verdict: "严禁",
    title: "电池短路",
    tip: 2,
  },
  PowerSafety {
    key: "charger",
    no: "02",
    tag: "CHECK",
    verdict: "必须",
    title: "匹配充电器 + 保护电路",
    tip: 3,
  },
];

/// 应急四件套与存放三要求里的一个名词（只从 [`POWER_TIPS`] 第 5–6 条摘词）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PowerTerm {
  pub key: &'static str,
  pub name: &'static str,
}

/// 应急电源四件套所在的要点下标（[`POWER_TIPS`] 第 5 条）。
///
/// 页面按它取整句原文、也按 `format_ordinal(POWER_KIT_TIP)` 显示编号，不再写死 `4` / `05`。
pub const POWER_KIT_TIP: usize = 4;

/// 长期存放三条要求所在的要点下标（[`POWER_TIPS`] 第 6 条）。
pub const POWER_STORAGE_TIP: usize = 5;

/// 应急电源四件套（对应 [`POWER_TIPS`] 第 5 条，即 [`POWER_KIT_TIP`]）。
pub const POWER_KIT: [PowerTerm; 4] = [
  PowerTerm {
    key: "battery",
    name: "汽车电瓶",
  },
  PowerTerm {
    key: "solar",
    name: "太阳能板",
  },
  PowerTerm {
    key: "controller",
    name: "充电控制器",
  },
  PowerTerm {
    key: "fuse",
    name: "熔断保护",
  },
];

/// 长期存放三条要求（对应 [`POWER_TIPS`] 第 6 条，即 [`POWER_STORAGE_TIP`]）。
pub const POWER_STORAGE: [PowerTerm; 3] = [
  PowerTerm {
    key: "charge",
    name: "适当电量",
  },
  PowerTerm {
    key: "topup",
    name: "定期补电",
  },
  PowerTerm {
    key: "deep",
    name: "避免深度放电",
  },
];

/// 本页原文段数：5 条电池 × 3 字段 + 6 条要点 = 21。
#[must_use]
pub fn power_segment_count() -> usize {
  BATTERIES.len() * 3 + POWER_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn power_data_populated() {
    assert!(BATTERIES.len() >= 4);
    // 页面按 `POWER_KIT_TIP` / `POWER_STORAGE_TIP` 直接取要点整句，长度必须覆盖这两个下标。
    assert!(POWER_TIPS.len() > POWER_STORAGE_TIP);
    assert!(POWER_TIPS.len() > POWER_KIT_TIP);
    for (name, v, desc) in BATTERIES {
      assert!(!name.is_empty());
      assert!(!v.is_empty());
      assert!(!desc.is_empty());
    }
  }

  #[test]
  fn battery_groups_partition_batteries_in_source_order() {
    assert_eq!(BATTERY_GROUPS.len(), 2);
    assert_eq!(battery_group_count("pack"), 2);
    assert_eq!(battery_group_count("cell"), 3);
    assert_eq!(battery_group_indices("pack"), vec![0, 1]);
    assert_eq!(battery_group_indices("cell"), vec![2, 3, 4]);
    assert_eq!(battery_group_index("pack"), Some(0));
    assert_eq!(battery_group_index("cell"), Some(1));
    assert_eq!(battery_group_index("missing"), None);
    assert!(battery_group_indices("missing").is_empty());
    for (index, meta) in BATTERY_META.iter().enumerate() {
      assert!(
        battery_group_index(meta.group).is_some(),
        "第 {index} 条的分组无效：{}",
        meta.group
      );
    }
  }

  #[test]
  fn battery_meta_matches_the_source_voltage_text() {
    assert_eq!(BATTERIES.len(), BATTERY_META.len());
    for (index, meta) in BATTERY_META.iter().enumerate() {
      let (_, voltage, _) = BATTERIES[index];
      let prefix = format!("{} {}", meta.cell_label, meta.cell_digits);
      assert!(
        voltage.starts_with(&prefix),
        "第 {index} 条的电压串「{voltage}」应以「{prefix}」开头"
      );
      let after = &voltage[prefix.len()..];
      assert!(
        after.starts_with('V'),
        "第 {index} 条的电压串在读数后应紧跟单位 V：{voltage}"
      );
      let parsed: f32 = meta.cell_digits.parse().expect("单格读数应是数字");
      assert!(
        (parsed * 10.0 - f32::from(meta.scale_tenths)).abs() < 0.001,
        "第 {index} 条电压尺定位与读数不一致：{}",
        meta.cell_digits
      );
      assert!(f32::from(meta.scale_tenths) <= f32::from(BATTERY_SCALE_MAX_TENTHS));
    }
  }

  #[test]
  fn battery_scale_percent_maps_tenths_to_zero_four_volt() {
    assert_eq!(battery_scale_percent(20), "50%");
    assert_eq!(battery_scale_percent(32), "80%");
    assert_eq!(battery_scale_percent(37), "92.5%");
    assert_eq!(battery_scale_percent(12), "30%");
    assert_eq!(battery_scale_percent(0), "0%");
    assert_eq!(battery_scale_percent(40), "100%");
    assert_eq!(battery_scale_percent(45), "100%");
  }

  #[test]
  fn bus_nodes_rules_and_safety_point_into_the_tips() {
    assert_eq!(POWER_BUS_NODES.len(), 3);
    assert_eq!(POWER_BUS_NODES.map(|node| node.no), ["01", "02", "03"]);
    assert_eq!(POWER_BUS_RULES.len(), 2);
    for rule in POWER_BUS_RULES {
      assert!(rule.tip < POWER_TIPS.len());
      assert!(!rule.label.is_empty() && !rule.title.is_empty() && !rule.sub.is_empty());
    }
    // 母线台只取 tip 1–2：13.8V 直流与足够粗的电源线都在这两句原文里。
    assert!(POWER_TIPS[POWER_BUS_RULES[0].tip].contains("13.8V 直流"));
    assert!(POWER_TIPS[POWER_BUS_RULES[0].tip].contains("12V 铅酸浮充"));
    assert!(POWER_TIPS[POWER_BUS_RULES[1].tip].contains("足够粗"));
    assert_eq!(POWER_SAFETY.len(), 2);
    for safety in POWER_SAFETY {
      assert!(safety.tip < POWER_TIPS.len());
      assert!(!safety.tag.is_empty() && !safety.verdict.is_empty() && !safety.title.is_empty());
    }
    assert!(POWER_TIPS[POWER_SAFETY[0].tip].contains("短路"));
    assert!(POWER_TIPS[POWER_SAFETY[1].tip].contains("充电器"));
    assert!(POWER_TIPS[POWER_SAFETY[1].tip].contains("保护电路"));
  }

  #[test]
  fn kit_and_storage_words_come_from_the_last_two_tips() {
    assert_eq!(POWER_KIT.len(), 4);
    assert_eq!(POWER_STORAGE.len(), 3);
    let kit_tip = POWER_TIPS[POWER_KIT_TIP];
    for item in POWER_KIT {
      assert!(!item.name.is_empty());
      assert!(
        kit_tip.contains(item.name),
        "应急套件「{}」应来自第 5 条要点",
        item.name
      );
    }
    let storage_tip = POWER_TIPS[POWER_STORAGE_TIP];
    for item in POWER_STORAGE {
      assert!(!item.name.is_empty());
      assert!(
        storage_tip.contains(item.name),
        "存放要求「{}」应来自第 6 条要点",
        item.name
      );
    }
    // 摘词互不重复，避免同一个词被列两次。
    for (index, item) in POWER_KIT.iter().enumerate() {
      assert!(
        POWER_KIT
          .iter()
          .skip(index + 1)
          .all(|other| other.name != item.name),
        "应急套件摘词重复：{}",
        item.name
      );
    }
    for (index, item) in POWER_STORAGE.iter().enumerate() {
      assert!(
        POWER_STORAGE
          .iter()
          .skip(index + 1)
          .all(|other| other.name != item.name),
        "存放要求摘词重复：{}",
        item.name
      );
    }
  }

  #[test]
  fn segment_count_is_battery_fields_plus_tips() {
    assert_eq!(power_segment_count(), 21);
    assert_eq!(
      power_segment_count(),
      BATTERIES.len() * 3 + POWER_TIPS.len()
    );
  }
}
