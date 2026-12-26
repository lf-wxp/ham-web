//! 天线 DIY：几种经典自制天线的材料与尺寸估算。

/// (天线, 材料, 尺寸估算, 说明, 可加载的 `.nec` 模板 id)
///
/// 最后一列指向 [`crate::nec_templates`] 里的模型；空串表示暂无可加载的模型。
/// 这些尺寸与模板里的几何**出自同一组公式**（`143/f`、`71.5/f`），
/// 有单测同时钉住两边，不会出现「文章说 10.14 m、加载出来是别的长度」。
pub const DIY_ANTENNAS: &[(&str, &str, &str, &str, &str)] = &[
  (
    "半波偶极",
    "铜导线 / 振子管",
    "总长 143/f(MHz) 米，中点馈电",
    "最易制作的基础天线，架设水平或倒 V。",
    "dipole-14mhz",
  ),
  (
    "四分之一波长 GP",
    "金属杆 + 地网",
    "振子长 71.5/f(MHz) 米（与 143/f 同源），配 3–4 根地网",
    "VHF/UHF 基地台全向天线。",
    "vertical-gp-2m",
  ),
  (
    "J 型天线",
    "铜管或导线",
    "总长约 3λ/4，短臂 1λ/4",
    "无需地网，适合 2m/70cm。",
    "j-pole-2m",
  ),
  (
    "2m 八木",
    "铝管",
    "反射器约 0.52λ（须比半波长长 3%–5%）、振子约 0.47λ、引向器约 0.44λ",
    "定向高增益，卫星与远距离通联。",
    "yagi3-2m",
  ),
];

/// 页头长度关系图与读数共用的同源因子：偶极总长 `143/f`、GP 振子 `71.5/f`。
pub const DIY_DIPOLE_FACTOR: u16 = 143;
/// GP 振子的除数（米 · MHz），与偶极是 2:1（GP 原文「与 143/f 同源」）。
pub const DIY_GP_FACTOR: f64 = 71.5;
/// 偶极与 GP 的比值（`143 ÷ 71.5 = 2`）。
pub const DIY_SAME_ORIGIN_RATIO: u8 = 2;

/// 一条工单的呈现派生：工单号 / 锚点键 / 色相 / λ 标签 / 一词标签。
///
/// 名称、材料、尺寸估算、说明与模板 id 仍以 [`DIY_ANTENNAS`] 为唯一事实；
/// 工单号按数组顺序给，λ 标签与一词标签只从名称 / 尺寸 / 说明原文里摘，
/// 不补频率系数、不补米数。色相只区分工单身份，不表示能力分级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DiyBuild {
  pub no: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub lambda: &'static str,
  pub tag: &'static str,
}

/// 4 条工单的呈现派生，与 [`DIY_ANTENNAS`] 逐项对应（单测钉住顺序与长度）。
pub const DIY_BUILDS: &[DiyBuild] = &[
  DiyBuild {
    no: "B1",
    key: "dipole",
    tone: "accent",
    lambda: "½λ",
    tag: "最易制作",
  },
  DiyBuild {
    no: "B2",
    key: "gp",
    tone: "blue",
    lambda: "¼λ",
    tag: "与 143/f 同源",
  },
  DiyBuild {
    no: "B3",
    key: "jpole",
    tone: "green",
    lambda: "¾λ",
    tag: "无需地网",
  },
  DiyBuild {
    no: "B4",
    key: "yagi",
    tone: "gold",
    lambda: "0.44–0.52λ",
    tag: "定向高增益",
  },
];

/// 长度关系图的轨型：相对长度条、分数条加短臂刻度、三单元刻度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DiyTrack {
  /// 相对长度条（`width` 为百分比：偶极 100、GP 50）。
  Bar { width: u8 },
  /// 分数条 + 短臂刻度（J 型总长 75%、短臂落在 25%）。
  Mark { width: u8, mark: u8 },
  /// 三单元刻度（八木：反射器 52% / 振子 47% / 引向器 44%）。
  Dots([u8; 3]),
}

/// 页头长度关系图的一行：工单号 / 色相 / 原文数值 / 轨型。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DiyRelation {
  pub no: &'static str,
  pub tone: &'static str,
  pub value: &'static str,
  pub track: DiyTrack,
}

/// 4 行长度关系：只画原文写出的 2:1 与 λ 分数，不画频率下的米数。
pub const DIY_RELATIONS: &[DiyRelation] = &[
  DiyRelation {
    no: "B1",
    tone: "accent",
    value: "143/f",
    track: DiyTrack::Bar { width: 100 },
  },
  DiyRelation {
    no: "B2",
    tone: "blue",
    value: "71.5/f",
    track: DiyTrack::Bar { width: 50 },
  },
  DiyRelation {
    no: "B3",
    tone: "green",
    value: "3λ/4 · 1λ/4",
    track: DiyTrack::Mark {
      width: 75,
      mark: 25,
    },
  },
  DiyRelation {
    no: "B4",
    tone: "gold",
    value: "0.52 / 0.47 / 0.44λ",
    track: DiyTrack::Dots([52, 47, 44]),
  },
];

/// 页头领域标签：`143/f ↔ 71.5/f`（公式里的 `f` 是频率，不要被转成大写）。
/// 与 [`DIY_RELATIONS`] 前两行的数值同源，单测钉住。
pub const DIY_RATIO_TAG: &str = "143/f ↔ 71.5/f";

/// 每条工单有名称 / 材料 / 尺寸估算 / 说明 4 段文字（模板 id 不计）。
pub const DIY_SEGMENT_PER_BUILD: usize = 4;

/// 给频率除数的同源公式条数：关系图里两条比例轨（偶极与 GP）。
#[must_use]
pub fn diy_formula_count() -> usize {
  DIY_RELATIONS
    .iter()
    .filter(|relation| matches!(relation.track, DiyTrack::Bar { .. }))
    .count()
}

/// 页头算式：`143 ÷ 2 = 71.5`。
#[must_use]
pub fn diy_same_origin_formula() -> String {
  format!(
    "{} ÷ {} = {}",
    DIY_DIPOLE_FACTOR, DIY_SAME_ORIGIN_RATIO, DIY_GP_FACTOR
  )
}

/// 关系图图例：`143 / 71.5 = 2 : 1`。
#[must_use]
pub fn diy_ratio_legend() -> String {
  format!(
    "{} / {} = {} : 1",
    DIY_DIPOLE_FACTOR, DIY_GP_FACTOR, DIY_SAME_ORIGIN_RATIO
  )
}

/// 可载入求解器的模型数：模板 id 非空即计入（4/4 全部挂模型）。
#[must_use]
pub fn diy_model_count() -> usize {
  DIY_ANTENNAS.iter().filter(|row| !row.4.is_empty()).count()
}

/// 工单正文段数：4 条 × 4 段 = 16 段。
#[must_use]
pub fn diy_segment_count() -> usize {
  DIY_ANTENNAS.len() * DIY_SEGMENT_PER_BUILD
}

/// 一条工单的求解器侧模型名（与 `nec_templates` 同源，缺模板时为空）。
#[must_use]
pub fn diy_model_name(template: &str) -> Option<&'static str> {
  crate::nec_templates::nec_template(template).map(|found| found.name)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn antenna_diy_data_populated() {
    assert!(DIY_ANTENNAS.len() >= 3);
    for (name, material, size, desc, template) in DIY_ANTENNAS {
      assert!(!name.is_empty());
      assert!(!material.is_empty());
      assert!(!size.is_empty());
      assert!(!desc.is_empty());
      // 模板 id 要么为空，要么指向真实存在的模型。
      if !template.is_empty() {
        assert!(
          crate::nec_templates::nec_template(template).is_some(),
          "{name} 指向了不存在的模板 {template}"
        );
      }
    }
  }

  #[test]
  fn diy_builds_match_source_rows() {
    assert_eq!(DIY_BUILDS.len(), DIY_ANTENNAS.len());
    for (index, ((name, _material, size, desc, template), build)) in
      DIY_ANTENNAS.iter().zip(DIY_BUILDS).enumerate()
    {
      assert_eq!(build.no, format!("B{}", index + 1));
      assert!(!build.key.is_empty());
      assert!(matches!(build.tone, "accent" | "blue" | "green" | "gold"));
      assert!(!build.lambda.is_empty());
      // 一词标签只从说明或尺寸原文里摘，不另造新词。
      assert!(
        desc.contains(build.tag) || size.contains(build.tag),
        "{name} 的标签「{}」不在说明或尺寸原文里",
        build.tag
      );
      // 模型名取自求解器侧，两边同源。
      let model = diy_model_name(template).expect("模板应存在");
      assert!(!model.is_empty());
    }
  }

  #[test]
  fn diy_relations_keep_the_two_to_one_ratio() {
    let ratio = f64::from(DIY_DIPOLE_FACTOR) / DIY_GP_FACTOR;
    assert!((ratio - f64::from(DIY_SAME_ORIGIN_RATIO)).abs() < 1e-9);
    assert_eq!(
      f64::from(DIY_DIPOLE_FACTOR) / f64::from(DIY_SAME_ORIGIN_RATIO),
      DIY_GP_FACTOR
    );
    assert_eq!(diy_same_origin_formula(), "143 ÷ 2 = 71.5");
    assert_eq!(diy_ratio_legend(), "143 / 71.5 = 2 : 1");

    assert_eq!(DIY_RELATIONS.len(), DIY_BUILDS.len());
    for (relation, build) in DIY_RELATIONS.iter().zip(DIY_BUILDS) {
      assert_eq!(relation.no, build.no);
      assert_eq!(relation.tone, build.tone);
      assert!(!relation.value.is_empty());
    }
    assert_eq!(
      DIY_RELATIONS[2].track,
      DiyTrack::Mark {
        width: 75,
        mark: 25
      }
    );
    assert_eq!(DIY_RELATIONS[3].track, DiyTrack::Dots([52, 47, 44]));
    assert_eq!(
      DIY_RATIO_TAG,
      format!("{} ↔ {}", DIY_RELATIONS[0].value, DIY_RELATIONS[1].value)
    );
    assert_eq!(diy_formula_count(), 2);
  }

  #[test]
  fn diy_counts_derive_from_rows() {
    assert_eq!(diy_model_count(), DIY_ANTENNAS.len());
    assert_eq!(diy_segment_count(), DIY_ANTENNAS.len() * 4);
    assert_eq!(diy_segment_count(), 16);
  }
}
