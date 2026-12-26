//! 实用天线专题：EFHW 端馈半波、磁环小环、接收天线与倒 V 的选型与要点。

/// 核心概念。
pub const PRACTICAL_ANTENNAS_CONCEPTS: &[(&str, &str)] = &[
  (
    "EFHW 端馈半波",
    "一根半波长导线，一端馈电约 2.5–3.2 kΩ，需经 49:1 或 64:1 不平衡变压器（unun）匹配到 50Ω。严格说它不是巴伦（balun）而是 unun；实际还常需馈线侧共模扼流圈与短线地网 / counterpoise，否则高频电流会沿馈线外皮回流。",
  ),
  (
    "磁环天线 Mag Loop",
    "小直径环形 + 高压可调电容，体积小、Q 值高，适合阳台/楼顶与低噪声接收。",
  ),
  (
    "接收天线",
    "Beverage、K9AY loop 等专为低波段 DX 设计的低噪声接收天线。",
  ),
  (
    "倒 V / 正 V",
    "偶极子两臂下垂（或上扬）成夹角，减少架设空间。阻抗随夹角减小而下降：约 120° 时约 50Ω、90° 时约 42Ω，明显低于水平偶极的 73Ω —— 这正是倒 V 可以直接用 50Ω 同轴馈电的原因。方向图也由「8」字趋于近全向。",
  ),
];

/// 天线对比表：`(方案, 优势, 适用场景, 可加载的 `.nec` 模板 id)`。
///
/// 最后一列为空表示**目前没有可加载的模型** —— 小环、Beverage、K9AY 这类
/// 对外部元件（调谐电容、终端电阻、匹配变压器）的依赖很强，用当前这套
/// 「理想细线 + 反射系数地面」的模型给不出有意义的数字，宁可不给。
pub const PRACTICAL_ANTENNAS_TABLE: &[(&str, &str, &str, &str)] = &[
  (
    "EFHW 端馈半波",
    "单端馈电、架设简单、多波段",
    "便携、SOTA/POTA、空间受限",
    "efhw-40m",
  ),
  (
    "磁环小环",
    "体积极小、低噪、带宽极窄需频繁调谐",
    "阳台/室内、强干扰市区接收",
    "",
  ),
  (
    "Beverage",
    "超长行波天线、方向性强、低噪",
    "160/80m 低波段 DX 接收",
    "",
  ),
  (
    "K9AY loop",
    "小型环形、可切换方向",
    "低波段接收、空间有限",
    "",
  ),
  (
    "倒 V",
    "单支撑杆、半波偶极变体",
    "野外架设、应急通信",
    "inverted-v-14mhz",
  ),
];

/// 制作与使用要点。
pub const PRACTICAL_ANTENNAS_TIPS: &[&str] = &[
  "EFHW 需 49:1 或 64:1 不平衡变压器，长线对端应远离人体与导电物。",
  "磁环天线调谐电容两端电压极高：100W 时可达数千伏（kV 量级），数百伏只适用于 QRP 几瓦的场景。必须按功率留足电容耐压与间距，调谐时勿触碰。",
  "接收天线不承担发射，可与发射天线分离，重点优化信噪比而非驻波比。",
  "低波段（160/80m）DX 收听优先上接收天线，效果常优于发射天线加前置放大。",
];

/// 一条候选方案的呈现派生：编号 / 锚点键 / 色相 / 拓扑图类型 / 英文小标。
///
/// 名称、特点、适用场景与模板 id 仍以 [`PRACTICAL_ANTENNAS_TABLE`] 为唯一事实；
/// 编号按数组顺序给，拓扑图只示意形态，不按比例，也不表示能力分级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PracticalRow {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub en: &'static str,
}

/// 5 条候选方案的呈现派生，与 [`PRACTICAL_ANTENNAS_TABLE`] 逐项对应（单测钉住顺序与长度）。
pub const PRACTICAL_ROWS: &[PracticalRow] = &[
  PracticalRow {
    no: "P1",
    key: "efhw",
    tone: "accent",
    glyph: "efhw",
    en: "EFHW",
  },
  PracticalRow {
    no: "P2",
    key: "loop",
    tone: "blue",
    glyph: "loop",
    en: "MAG LOOP",
  },
  PracticalRow {
    no: "P3",
    key: "beverage",
    tone: "green",
    glyph: "beverage",
    en: "BEVERAGE",
  },
  PracticalRow {
    no: "P4",
    key: "k9ay",
    tone: "gold",
    glyph: "k9ay",
    en: "K9AY",
  },
  PracticalRow {
    no: "P5",
    key: "invv",
    tone: "accent",
    glyph: "invv",
    en: "INVERTED V",
  },
];

/// 页头选型盘的一条场景车道：场景键 / 色相 / 指向的候选下标（均指 [`PRACTICAL_ANTENNAS_TABLE`]）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PracticalLane {
  pub key: &'static str,
  pub tone: &'static str,
  pub picks: &'static [usize],
}

/// 4 条场景车道只归拢表内方案，不表示推荐排序；每条候选至少归入一条车道。
pub const PRACTICAL_LANES: &[PracticalLane] = &[
  PracticalLane {
    key: "portable",
    tone: "accent",
    picks: &[0],
  },
  PracticalLane {
    key: "balcony",
    tone: "blue",
    picks: &[1],
  },
  PracticalLane {
    key: "lowband",
    tone: "green",
    picks: &[2, 3],
  },
  PracticalLane {
    key: "field",
    tone: "gold",
    picks: &[4],
  },
];

/// 4 条原理注记的呈现派生：编号 / 锚点键 / 色相 / 读图类型（`chain` / `loop` / `receive` / `bars`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PracticalNote {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub kind: &'static str,
}

/// 4 条原理注记按 [`PRACTICAL_ANTENNAS_CONCEPTS`] 顺序编号；术语与说明仍以概念表为唯一事实。
pub const PRACTICAL_NOTES: &[PracticalNote] = &[
  PracticalNote {
    no: "N1",
    key: "efhw",
    tone: "accent",
    kind: "chain",
  },
  PracticalNote {
    no: "N2",
    key: "loop",
    tone: "blue",
    kind: "loop",
  },
  PracticalNote {
    no: "N3",
    key: "receive",
    tone: "green",
    kind: "receive",
  },
  PracticalNote {
    no: "N4",
    key: "invv",
    tone: "gold",
    kind: "bars",
  },
];

/// 4 条要点的呈现派生：编号 / 分组（`tx` 发射与调谐、`rx` 接收与低波段）/ 色相 /
/// 额外读图（`hv` = 两档电压，空串 = 无）/ 关联候选下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PracticalTip {
  pub no: &'static str,
  pub group: &'static str,
  pub tone: &'static str,
  pub figure: &'static str,
  pub links: &'static [usize],
}

/// 分组只按要点主语归拢（前两条发射侧、后两条接收侧），不改变 [`PRACTICAL_ANTENNAS_TIPS`] 的顺序。
/// 额外读图只归 F2（电容两端电压两档），由 `figure` 字段显式给出，不按下标猜。
pub const PRACTICAL_TIPS_META: &[PracticalTip] = &[
  PracticalTip {
    no: "F1",
    group: "tx",
    tone: "accent",
    figure: "",
    links: &[0],
  },
  PracticalTip {
    no: "F2",
    group: "tx",
    tone: "blue",
    figure: "hv",
    links: &[1],
  },
  PracticalTip {
    no: "F3",
    group: "rx",
    tone: "green",
    figure: "",
    links: &[2, 3],
  },
  PracticalTip {
    no: "F4",
    group: "rx",
    tone: "gold",
    figure: "",
    links: &[2, 3],
  },
];

/// 页头领域标签：`2.5–3.2 kΩ → 50 Ω`（取自 EFHW 概念原文；`kΩ` 不能被转成大写）。
pub const PRACTICAL_RATIO_TAG: &str = "2.5–3.2 kΩ → 50 Ω";

/// N1 链路三个节点的读数，按原文量级从端馈到同轴排列（单位不换算）。
pub const PRACTICAL_EFHW_CHAIN: [&str; 3] = ["2.5–3.2 kΩ", "49:1 / 64:1", "50 Ω"];

/// N3 两条接收天线的名称（专名不译，取自接收天线概念原文）。
pub const PRACTICAL_RX_NAMES: [&str; 2] = ["Beverage", "K9AY loop"];

/// N4 三条阻抗条的电阻值（Ω）：90° ≈ 42、120° ≈ 50、水平偶极 73；比例以 73 Ω 为满格。
pub const PRACTICAL_INVV_OHMS: [u16; 3] = [42, 50, 73];

/// 倒 V 阻抗条满格对应的电阻（水平偶极 73 Ω）。
pub const PRACTICAL_INVV_BASE_OHM: u16 = 73;

/// 阻抗条长度（百分比，线性比例，保留一位小数；整除时不留 `.0`）。
#[must_use]
pub fn practical_invv_width(ohm: u16) -> String {
  let pct = f64::from(ohm) / f64::from(PRACTICAL_INVV_BASE_OHM) * 100.0;
  let rounded = (pct * 10.0).round() / 10.0;
  if (rounded - rounded.round()).abs() < f64::EPSILON {
    format!("{}%", rounded.round() as i64)
  } else {
    format!("{rounded:.1}%")
  }
}

/// 阻抗读数：前两档是约值，水平偶极给原值。
#[must_use]
pub fn practical_invv_text(ohm: u16, approx: bool) -> String {
  if approx {
    format!("≈ {ohm} Ω")
  } else {
    format!("{ohm} Ω")
  }
}

/// 可加载求解器的模型数：模板 id 非空即计入（5 条候选里 2 条挂模型）。
#[must_use]
pub fn practical_model_count() -> usize {
  PRACTICAL_ANTENNAS_TABLE
    .iter()
    .filter(|row| !row.3.is_empty())
    .count()
}

/// 正文段数：概念 4 × 2 段 + 对比表 5 × 3 段 + 要点 4 条 = 27 段文字。
#[must_use]
pub fn practical_segment_count() -> usize {
  PRACTICAL_ANTENNAS_CONCEPTS.len() * 2
    + PRACTICAL_ANTENNAS_TABLE.len() * 3
    + PRACTICAL_ANTENNAS_TIPS.len()
}

/// 一条候选的求解器侧模型名（与 `nec_templates` 同源，空模板返回 `None`）。
#[must_use]
pub fn practical_model_name(template: &str) -> Option<&'static str> {
  if template.is_empty() {
    return None;
  }
  crate::nec_templates::nec_template(template).map(|found| found.name)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn practical_antennas_populated() {
    assert!(!PRACTICAL_ANTENNAS_CONCEPTS.is_empty());
    assert!(!PRACTICAL_ANTENNAS_TABLE.is_empty());
    assert!(!PRACTICAL_ANTENNAS_TIPS.is_empty());
  }

  #[test]
  fn table_models_point_at_real_templates() {
    // 表里挂的模板 id 必须真的存在；没有模型的方案用空串明确表达
    // （小环 / Beverage / K9AY 对外部元件依赖太强，当前模型给不出有意义的数字）。
    let with_model = PRACTICAL_ANTENNAS_TABLE
      .iter()
      .filter(|(_, _, _, t)| !t.is_empty())
      .count();
    assert!(with_model >= 2, "至少倒 V 与 EFHW 应当能加载模型");
    for (name, _, _, template) in PRACTICAL_ANTENNAS_TABLE {
      if !template.is_empty() {
        assert!(
          crate::nec_templates::nec_template(template).is_some(),
          "{name} 指向了不存在的模板 {template}"
        );
      }
    }
  }

  #[test]
  fn row_meta_matches_table_order() {
    assert_eq!(PRACTICAL_ROWS.len(), PRACTICAL_ANTENNAS_TABLE.len());
    for ((name, _, _, _), row) in PRACTICAL_ANTENNAS_TABLE.iter().zip(PRACTICAL_ROWS) {
      assert!(!name.is_empty());
      assert!(row.no.starts_with('P'));
      assert!(!row.key.is_empty());
      assert!(!row.glyph.is_empty());
      assert!(!row.en.is_empty());
      assert!(matches!(row.tone, "accent" | "blue" | "green" | "gold"));
    }
  }

  #[test]
  fn lanes_cover_every_candidate_in_order() {
    let mut seen = vec![false; PRACTICAL_ANTENNAS_TABLE.len()];
    for lane in PRACTICAL_LANES {
      assert!(!lane.key.is_empty());
      assert!(!lane.picks.is_empty());
      assert!(matches!(lane.tone, "accent" | "blue" | "green" | "gold"));
      for &pick in lane.picks {
        assert!(pick < seen.len(), "车道 {} 指向越界下标 {pick}", lane.key);
        assert!(!seen[pick], "候选 P{} 被重复归入车道", pick + 1);
        seen[pick] = true;
      }
    }
    assert!(seen.into_iter().all(|hit| hit), "每条候选都应归入一条车道");
  }

  #[test]
  fn note_meta_matches_concepts() {
    assert_eq!(PRACTICAL_NOTES.len(), PRACTICAL_ANTENNAS_CONCEPTS.len());
    for (note, &(term, text)) in PRACTICAL_NOTES.iter().zip(PRACTICAL_ANTENNAS_CONCEPTS) {
      assert!(note.no.starts_with('N'));
      assert!(!note.key.is_empty());
      assert!(!term.is_empty() && !text.is_empty());
      assert!(matches!(note.tone, "accent" | "blue" | "green" | "gold"));
      assert!(matches!(note.kind, "chain" | "loop" | "receive" | "bars"));
    }
  }

  #[test]
  fn tip_meta_keeps_original_order_and_tx_rx_groups() {
    assert_eq!(PRACTICAL_TIPS_META.len(), PRACTICAL_ANTENNAS_TIPS.len());
    for (index, tip) in PRACTICAL_TIPS_META.iter().enumerate() {
      assert_eq!(tip.no, format!("F{}", index + 1));
      let expected_group = if index < 2 { "tx" } else { "rx" };
      assert_eq!(tip.group, expected_group);
      assert!(matches!(tip.tone, "accent" | "blue" | "green" | "gold"));
      assert!(matches!(tip.figure, "" | "hv"));
      for &link in tip.links {
        assert!(link < PRACTICAL_ANTENNAS_TABLE.len());
      }
    }
    // 两档电压读图只挂 F2（电容两端电压那条），按字段显式声明。
    let figures: Vec<_> = PRACTICAL_TIPS_META
      .iter()
      .filter(|tip| !tip.figure.is_empty())
      .map(|tip| (tip.no, tip.figure))
      .collect();
    assert_eq!(figures, vec![("F2", "hv")]);
  }

  #[test]
  fn derived_texts_stay_within_the_source_sentences() {
    let concept_text = |index: usize| PRACTICAL_ANTENNAS_CONCEPTS[index].1;
    let efhw = concept_text(0);
    for piece in ["2.5–3.2 kΩ", "49:1", "64:1", "50Ω"] {
      assert!(efhw.contains(piece), "EFHW 概念缺少 {piece}");
    }
    assert!(PRACTICAL_RATIO_TAG.contains("2.5–3.2 kΩ"));
    assert!(PRACTICAL_RATIO_TAG.contains("50 Ω"));
    assert_eq!(PRACTICAL_EFHW_CHAIN[0], "2.5–3.2 kΩ");
    assert!(PRACTICAL_EFHW_CHAIN[1].contains("49:1"));
    assert!(PRACTICAL_EFHW_CHAIN[1].contains("64:1"));

    let rx = concept_text(2);
    for name in PRACTICAL_RX_NAMES {
      assert!(rx.contains(name), "接收天线概念缺少 {name}");
    }

    let invv = concept_text(3);
    for ohm in PRACTICAL_INVV_OHMS {
      assert!(invv.contains(&format!("{ohm}Ω")), "倒 V 概念缺少 {ohm}Ω");
    }
  }

  #[test]
  fn invv_bars_use_linear_widths() {
    assert_eq!(practical_invv_width(42), "57.5%");
    assert_eq!(practical_invv_width(50), "68.5%");
    assert_eq!(practical_invv_width(73), "100%");
    assert_eq!(practical_invv_text(42, true), "≈ 42 Ω");
    assert_eq!(practical_invv_text(50, true), "≈ 50 Ω");
    assert_eq!(practical_invv_text(73, false), "73 Ω");
  }

  #[test]
  fn counts_follow_the_arrays() {
    assert_eq!(practical_model_count(), 2);
    assert_eq!(practical_segment_count(), 27);
    let templates: Vec<_> = PRACTICAL_ANTENNAS_TABLE
      .iter()
      .map(|row| row.3)
      .filter(|template| !template.is_empty())
      .collect();
    for template in templates {
      assert!(practical_model_name(template).is_some());
    }
    assert_eq!(practical_model_name(""), None);
  }
}
