//! 电源供应：线性电源、开关电源与稳压供电要点。

/// 电源类型（名称 / 原理 / 特点）。
pub const SUPPLY_TYPES: &[(&str, &str, &str)] = &[
  (
    "线性电源",
    "工频变压器 + 整流 + 线性稳压",
    "纹波小、无高频干扰，但笨重、效率低、发热大。",
  ),
  (
    "开关电源",
    "高频开关 + 变压器",
    "轻便高效，但可能产生高频噪声干扰接收。",
  ),
  (
    "电池直供",
    "铅酸 / 磷酸铁锂",
    "无纹波与干扰，便携与应急首选，注意电压范围。",
  ),
];

/// 稳压与供电概念（术语 / 说明）。
pub const SUPPLY_CONCEPTS: &[(&str, &str)] = &[
  (
    "13.8V 标准电压",
    "多数电台按 13.8V（对应 12V 铅酸浮充）设计，稳压电源应输出 13.8V。",
  ),
  (
    "纹波 Ripple",
    "输出电压中的交流残余，线性电源纹波小，劣质开关电源纹波大会引入「嗡嗡」声。",
  ),
  (
    "压降",
    "电流在电源线与接头上产生的电压降，大功率发射时需粗线短距离供电。",
  ),
  ("过流保护", "电源应有限流与短路保护，防止故障时烧毁设备。"),
];

/// 选用要点。
pub const SUPPLY_TIPS: &[&str] = &[
  "基地台首选线性电源（纹波小、无干扰），便携用磷酸铁锂电池。",
  "开关电源若用于 HF 接收，需选择电磁兼容好、带屏蔽的产品，必要时加共模扼流圈。",
  "电源额定电流应大于电台最大发射电流，并留约 20% 余量。",
  "电源线用足线径并可靠压接，避免接头松动导致压降与发热。",
];

/// 一张电源类型卡的呈现元数据（与 [`SUPPLY_TYPES`] 源顺序一一对应）。
///
/// `tone` 是页面色相槽位（金 = 工频 / 热，蓝 = 高频开关，绿 = 化学储能），
/// `glyph` 是只画形状的符号键（正弦 / 方波 / 电芯），不标型号、电压或波形参数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SupplyTypeMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
}

/// 三型电源卡的编号、色相与符号键（顺序同 [`SUPPLY_TYPES`]）。
pub const SUPPLY_TYPE_META: [SupplyTypeMeta; 3] = [
  SupplyTypeMeta {
    no: "01",
    tone: "gold",
    glyph: "linear",
  },
  SupplyTypeMeta {
    no: "02",
    tone: "blue",
    glyph: "switch",
  },
  SupplyTypeMeta {
    no: "03",
    tone: "green",
    glyph: "battery",
  },
];

/// 母线一站的呈现元数据（与 [`SUPPLY_CONCEPTS`] 源顺序一一对应）。
///
/// `fig` 是右侧示意图形的键：电压板 / 纹波 / ΔU 压降 / 断路器。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SupplyConceptMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub fig: &'static str,
}

/// 四站的站号、色相与图形键（顺序同 [`SUPPLY_CONCEPTS`]）。
pub const SUPPLY_CONCEPT_META: [SupplyConceptMeta; 4] = [
  SupplyConceptMeta {
    no: "S1",
    tone: "accent",
    fig: "voltage",
  },
  SupplyConceptMeta {
    no: "S2",
    tone: "blue",
    fig: "ripple",
  },
  SupplyConceptMeta {
    no: "S3",
    tone: "gold",
    fig: "drop",
  },
  SupplyConceptMeta {
    no: "S4",
    tone: "red",
    fig: "breaker",
  },
];

/// 一张选用检查卡的呈现元数据（与 [`SUPPLY_TIPS`] 源顺序一一对应）。
///
/// `key` 是查项（场景 / 干扰 / 余量 / 接线），`tags` 只截原句里出现的词，
/// 用来先扫对象再回到整句；不新增推荐顺序或数值。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SupplyCheckMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub key: &'static str,
  pub tags: [&'static str; 3],
}

/// 四查的编号、色相、查项与摘词（顺序同 [`SUPPLY_TIPS`]）。
pub const SUPPLY_CHECK_META: [SupplyCheckMeta; 4] = [
  SupplyCheckMeta {
    no: "C1",
    tone: "green",
    key: "场景",
    tags: ["基地台", "便携", "磷酸铁锂电池"],
  },
  SupplyCheckMeta {
    no: "C2",
    tone: "blue",
    key: "干扰",
    tags: ["HF 接收", "屏蔽", "共模扼流圈"],
  },
  SupplyCheckMeta {
    no: "C3",
    tone: "gold",
    key: "余量",
    tags: ["额定电流", "最大发射电流", "20% 余量"],
  },
  SupplyCheckMeta {
    no: "C4",
    tone: "accent",
    key: "接线",
    tags: ["线径", "压接", "压降与发热"],
  },
];

/// 「原理」里的级联分隔符：有 ` + ` 就按加号链拆，否则按 ` / `（并列举出）。
const STAGE_SPLIT_ADD: &str = " + ";
const STAGE_SPLIT_ALT: &str = " / ";

/// 把「原理」按原文自带的分隔符拆成级联段：线性 3 级、开关 2 级、电池 2 体系。
///
/// 拆分对本地化后的整句同样成立（译文保留同一组分隔符），返回的片段可逐段上色。
#[must_use]
pub fn supply_stage_parts(principle: &str) -> Vec<&str> {
  if principle.contains(STAGE_SPLIT_ADD) {
    principle.split(STAGE_SPLIT_ADD).collect()
  } else if principle.contains(STAGE_SPLIT_ALT) {
    principle.split(STAGE_SPLIT_ALT).collect()
  } else {
    vec![principle]
  }
}

/// 级联链的分隔符：`+`（级联）或 `/`（并列）。
#[must_use]
pub fn supply_stage_join(principle: &str) -> &'static str {
  if principle.contains(STAGE_SPLIT_ALT) && !principle.contains(STAGE_SPLIT_ADD) {
    "/"
  } else {
    "+"
  }
}

/// 「特点」里长处与代价 / 提醒的取舍标记（中 / 英 / 西语的转折与提醒词）。
///
/// 标记前带空格的（英 / 西语）把空格留在长处末尾，代价从转折词本身开始。
const GAIN_COST_MARKERS: &[&str] = &["但", "注意", " but ", " pero ", " mind ", " vigile "];

/// 把「特点」拆成长处 / 代价两段（`(长处, 代价)`）：整句连续，拼起来等于原句。
///
/// 找不到取舍标记时整句算长处、代价为空串；只按原文里的转折与提醒词分段，不改字序。
#[must_use]
pub fn supply_feature_parts(feature: &str) -> (&str, &str) {
  for marker in GAIN_COST_MARKERS {
    if let Some(index) = feature.find(marker) {
      let split = if marker.starts_with(' ') {
        index + 1
      } else {
        index
      };
      return (&feature[..split], &feature[split..]);
    }
  }
  (feature, "")
}

/// 本页原文段数：3 类电源 × 3 字段 + 4 条概念 × 2 字段 + 4 条要点 = 21。
#[must_use]
pub fn supply_segment_count() -> usize {
  SUPPLY_TYPES.len() * 3 + SUPPLY_CONCEPTS.len() * 2 + SUPPLY_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn supply_data_populated() {
    assert!(SUPPLY_TYPES.len() >= 3);
    assert!(SUPPLY_CONCEPTS.len() >= 4);
    assert!(!SUPPLY_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(SUPPLY_TYPE_META.len(), SUPPLY_TYPES.len());
    assert_eq!(SUPPLY_CONCEPT_META.len(), SUPPLY_CONCEPTS.len());
    assert_eq!(SUPPLY_CHECK_META.len(), SUPPLY_TIPS.len());
    assert_eq!(SUPPLY_TYPE_META.map(|meta| meta.no), ["01", "02", "03"]);
    assert_eq!(
      SUPPLY_CONCEPT_META.map(|meta| meta.no),
      ["S1", "S2", "S3", "S4"]
    );
    assert_eq!(
      SUPPLY_CHECK_META.map(|meta| meta.no),
      ["C1", "C2", "C3", "C4"]
    );
    // 顺序锁定：页面按下标一一对应（`SUPPLY_TYPES[0]` = 线性电源 / 正弦符号 / 金，
    // S1–S4 与四张图按源顺序挂母线），改顺序必须同时改元数据与视图。
    assert_eq!(
      SUPPLY_TYPE_META.map(|meta| meta.tone),
      ["gold", "blue", "green"]
    );
    assert_eq!(
      SUPPLY_TYPE_META.map(|meta| meta.glyph),
      ["linear", "switch", "battery"]
    );
    assert_eq!(
      SUPPLY_TYPES.iter().map(|row| row.0).collect::<Vec<_>>(),
      ["线性电源", "开关电源", "电池直供"]
    );
    assert_eq!(
      SUPPLY_CONCEPT_META.map(|meta| meta.tone),
      ["accent", "blue", "gold", "red"]
    );
    assert_eq!(
      SUPPLY_CONCEPT_META.map(|meta| meta.fig),
      ["voltage", "ripple", "drop", "breaker"]
    );
  }

  #[test]
  fn check_keys_and_tags_come_from_each_tip() {
    for (index, meta) in SUPPLY_CHECK_META.iter().enumerate() {
      let tip = SUPPLY_TIPS[index];
      assert!(!meta.key.is_empty() && !meta.tone.is_empty());
      for tag in meta.tags {
        assert!(!tag.is_empty(), "第 {index} 条摘词为空");
        assert!(
          tip.contains(tag),
          "第 {index} 条摘词「{tag}」应出现在原句「{tip}」里"
        );
      }
      for (a, tag) in meta.tags.iter().enumerate() {
        assert!(
          meta.tags.iter().skip(a + 1).all(|other| other != tag),
          "第 {index} 条摘词重复：{tag}"
        );
      }
    }
  }

  #[test]
  fn stages_split_on_the_original_separators() {
    let linear = supply_stage_parts(SUPPLY_TYPES[0].1);
    assert_eq!(linear, vec!["工频变压器", "整流", "线性稳压"]);
    assert_eq!(supply_stage_join(SUPPLY_TYPES[0].1), "+");
    let switched = supply_stage_parts(SUPPLY_TYPES[1].1);
    assert_eq!(switched, vec!["高频开关", "变压器"]);
    assert_eq!(supply_stage_join(SUPPLY_TYPES[1].1), "+");
    let battery = supply_stage_parts(SUPPLY_TYPES[2].1);
    assert_eq!(battery, vec!["铅酸", "磷酸铁锂"]);
    assert_eq!(supply_stage_join(SUPPLY_TYPES[2].1), "/");
    for (index, &(_, principle, _)) in SUPPLY_TYPES.iter().enumerate() {
      let join = supply_stage_join(principle);
      assert_eq!(
        supply_stage_parts(principle).join(&format!(" {join} ")),
        principle
      );
      assert!(
        supply_stage_parts(principle).len() >= 2,
        "第 {index} 条不是级联链"
      );
    }
    // 本地化后的整句保留同一组分隔符，拆分同样成立。
    assert_eq!(
      supply_stage_parts("Lead-acid / LiFePO4"),
      vec!["Lead-acid", "LiFePO4"]
    );
    assert_eq!(
      supply_stage_parts("Mains-frequency transformer + rectifier + linear regulator"),
      vec![
        "Mains-frequency transformer",
        "rectifier",
        "linear regulator"
      ]
    );
    // 没有分隔符时整句算一段。
    assert_eq!(supply_stage_parts("整流"), vec!["整流"]);
    assert_eq!(supply_stage_join("整流"), "+");
  }

  #[test]
  fn feature_splits_into_gain_and_cost_without_changing_text() {
    let zh_expected = [
      ("纹波小、无高频干扰，", "但笨重、效率低、发热大。"),
      ("轻便高效，", "但可能产生高频噪声干扰接收。"),
      ("无纹波与干扰，便携与应急首选，", "注意电压范围。"),
    ];
    for (index, &(_, _, feature)) in SUPPLY_TYPES.iter().enumerate() {
      let (gain, cost) = supply_feature_parts(feature);
      assert_eq!((gain, cost), zh_expected[index]);
      assert_eq!(format!("{gain}{cost}"), feature);
    }
    // 英 / 西语译文（与知识库词典同句）分别按 but / pero / mind / vigile 分段。
    let en = [
      (
        "Low ripple and no RF interference, but bulky, inefficient and hot.",
        "Low ripple and no RF interference, ",
        "but bulky, inefficient and hot.",
      ),
      (
        "Light and efficient, but may produce RF noise that interferes with reception.",
        "Light and efficient, ",
        "but may produce RF noise that interferes with reception.",
      ),
      (
        "No ripple or interference; the first choice for portable and emergency use — mind the voltage range.",
        "No ripple or interference; the first choice for portable and emergency use — ",
        "mind the voltage range.",
      ),
    ];
    for (feature, gain, cost) in en {
      assert_eq!(supply_feature_parts(feature), (gain, cost));
      assert_eq!(format!("{gain}{cost}"), feature);
    }
    let es = [
      (
        "Poco rizado y sin interferencias de RF, pero voluminosa, poco eficiente y muy caliente.",
        "Poco rizado y sin interferencias de RF, ",
        "pero voluminosa, poco eficiente y muy caliente.",
      ),
      (
        "Ligera y eficiente, pero puede generar ruido de RF que interfiera la recepción.",
        "Ligera y eficiente, ",
        "pero puede generar ruido de RF que interfiera la recepción.",
      ),
      (
        "Sin rizado ni interferencias: la primera opción para uso portátil y de emergencia; vigile el rango de tensión.",
        "Sin rizado ni interferencias: la primera opción para uso portátil y de emergencia; ",
        "vigile el rango de tensión.",
      ),
    ];
    for (feature, gain, cost) in es {
      assert_eq!(supply_feature_parts(feature), (gain, cost));
      assert_eq!(format!("{gain}{cost}"), feature);
    }
    // 没有取舍标记时整句算长处。
    assert_eq!(
      supply_feature_parts("整句都是长处。"),
      ("整句都是长处。", "")
    );
  }

  #[test]
  fn segment_count_is_types_concepts_and_tips() {
    assert_eq!(supply_segment_count(), 21);
    assert_eq!(
      supply_segment_count(),
      SUPPLY_TYPES.len() * 3 + SUPPLY_CONCEPTS.len() * 2 + SUPPLY_TIPS.len()
    );
  }
}
