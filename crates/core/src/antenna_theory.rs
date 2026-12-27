//! 天线理论深化：近场/远场边界、天线 Q 与带宽、噪声温度与 G/T、互耦。
//!
//! 每条公式同时带 `expr`（Unicode 排版，无 JS 时直接用）与 `tex`（KaTeX 源），
//! 界面在 KaTeX 可用时用后者渲染，不可用时回退前者 —— 两条都是同一公式的两种写法。

/// 一条公式的类型：公式速查或实例对照。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TheoryFormulaKind {
  /// 普通公式条目（页面上标 `FORMULA`）。
  Formula,
  /// 实例条目（页面上标 `EXAMPLE`，带两栏对照）。
  Example,
}

impl TheoryFormulaKind {
  /// 小写类型名，供页面 `data-kind` 与样式钩子使用。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Formula => "formula",
      Self::Example => "example",
    }
  }
}

/// 一条理论公式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TheoryFormula {
  /// 稳定键（`far-field` / `example-2m-yagi` 等）：界面按它绑定读法键与实例对照，
  /// 不随条目排序变化。
  pub key: &'static str,
  /// 条目类型（公式或实例）。
  pub kind: TheoryFormulaKind,
  /// 名称。
  pub name: &'static str,
  /// Unicode 表达式（无 KaTeX 时的回退显示）。
  pub expr: &'static str,
  /// KaTeX 源（界面启用 KaTeX 时用）。
  pub tex: &'static str,
  /// 一句话说明。
  pub desc: &'static str,
}

const fn f(
  key: &'static str,
  name: &'static str,
  expr: &'static str,
  tex: &'static str,
  desc: &'static str,
) -> TheoryFormula {
  TheoryFormula {
    key,
    kind: TheoryFormulaKind::Formula,
    name,
    expr,
    tex,
    desc,
  }
}

const fn example(
  key: &'static str,
  name: &'static str,
  expr: &'static str,
  tex: &'static str,
  desc: &'static str,
) -> TheoryFormula {
  TheoryFormula {
    key,
    kind: TheoryFormulaKind::Example,
    name,
    expr,
    tex,
    desc,
  }
}

/// 近场 / 远场边界。
pub const NEAR_FAR: &[TheoryFormula] = &[
  f(
    "far-field",
    "远场边界（夫琅禾费距离）",
    "r = 2D² / λ",
    r"r = \frac{2D^2}{\lambda}",
    "D 为天线最大尺寸，λ 为波长。超过这个距离才谈得上方向图与增益；天线越大、频率越高，远场越远。",
  ),
  f(
    "reactive-near-field",
    "电抗近场边界",
    "r = λ / 2π",
    r"r = \frac{\lambda}{2\pi}",
    "更近的距离内储能场占主导，测量与辐射模式都失真 —— 场地测量要在这条线之外。",
  ),
  example(
    "example-2m-yagi",
    "实例 · 2m 波段八木",
    "D ≈ λ → r ≈ 2λ ≈ 4 m",
    r"D \approx \lambda \Rightarrow r \approx 2\lambda \approx 4\,\mathrm{m}",
    "2m 波段一根约 2 米的八木（D≈λ），远场只有 4 米左右；同样 D≈λ 的八木搬到 20m 波段（λ=20m，天线约 20 米长），远场要到 40m。",
  ),
];

/// 天线 Q 与带宽。
pub const Q_BANDWIDTH: &[TheoryFormula] = &[
  f(
    "q-definition",
    "Q 的定义",
    "Q = 2π · 储能 / 每周损耗",
    r"Q = \frac{2\pi W_s}{W_l}",
    "天线与匹配电路的「尖锐程度」：Q 越高，谐振越尖锐。",
  ),
  f(
    "bandwidth-q",
    "带宽与 Q",
    "BW ≈ f₀ / Q",
    r"\mathrm{BW} \approx \frac{f_0}{Q}",
    "带宽与 Q 成反比：谐振点相同，Q 翻倍则带宽减半。电小天线（短于 λ/10）天然高 Q、窄带。",
  ),
  example(
    "example-loop",
    "实例 · 磁环小环",
    "Q ≈ 100 → BW ≈ 1%",
    r"Q \approx 100 \Rightarrow \mathrm{BW} \approx 1\%",
    "7 MHz 谐振的小环天线带宽只有几十 kHz —— 这就是小环「换频段要重调」的数学原因。",
  ),
];

/// 噪声温度与 G/T。
pub const G_T: &[TheoryFormula] = &[
  f(
    "noise-temperature",
    "噪声温度",
    "T = 噪声功率 / (k·B)",
    r"T = \frac{P_n}{k\,B}",
    "把噪声功率折算成等效温度：室温约 290 K，对应约 −174 dBm/Hz 的热噪声底（kTB 取 1 Hz）。",
  ),
  f(
    "system-noise",
    "系统噪声温度",
    "T系统 = T天线 + T接收机",
    r"T_\mathrm{sys} = T_\mathrm{ant} + T_\mathrm{rx}",
    "天线指向冷空时 T天线 很低（几十 K），指向地面/热源时接近室温。",
  ),
  f(
    "g-t",
    "品质因数 G/T",
    "G/T = G(dBi) − 10·lg(T/K)",
    r"G/T = G_{\mathrm{dBi}} - 10\lg(T)",
    "弱信号（卫星 / EME）看的是增益与噪声的比：增益高但噪声大，弱信号照样出不来。",
  ),
];

/// 互耦。
pub const MUTUAL_COUPLING: &[TheoryFormula] = &[
  f(
    "mutual-coupling",
    "互耦是什么",
    "Z₁ = Z₁₁ + Z₁₂ · I₂ / I₁",
    r"Z_1 = Z_{11} + Z_{12}\frac{I_2}{I_1}",
    "两根天线靠得太近会互相「看得到」：输入阻抗漂移、方向图畸变、谐振点移动。",
  ),
  f(
    "spacing-rule",
    "工程惯例",
    "间距 ≥ λ/2 起步",
    r"d \gtrsim \lambda/2",
    "多单元阵列与多天线架设的起步间距；阵列天线的单元间距正是有意利用互耦来成形。",
  ),
];

/// 全部小节：`(节标题, 公式列表)`。
pub const THEORY_SECTIONS: &[(&str, &[TheoryFormula])] = &[
  ("近场 / 远场边界", NEAR_FAR),
  ("天线 Q 与带宽", Q_BANDWIDTH),
  ("噪声温度与 G/T", G_T),
  ("互耦", MUTUAL_COUPLING),
];

/// 一个小节的呈现元数据：两位编号、键、色相、英文小标、理论台符号关系与仪器旗标。
///
/// 节标题与公式仍以 [`THEORY_SECTIONS`] 为唯一事实；这里的英文小标、理论台符号、
/// 仪器旗标都只摘原文里的符号与词，只服务扫读，不新增数据。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TheorySectionMeta {
  /// 两位序号（`01`–`04`）。
  pub no: &'static str,
  /// 小节键（`range` / `q` / `noise` / `coupling`），供页面选择读法、仪器与词条。
  pub key: &'static str,
  /// 色相名（`accent` / `blue` / `green` / `gold`），由界面层映射到主题 token。
  pub tone: &'static str,
  /// 英文小标（`NEAR–FAR` / `Q & BANDWIDTH` / `NOISE & G/T` / `MUTUAL COUPLING`），只服务扫读、不翻译。
  pub en: &'static str,
  /// 页头理论台该行的符号关系（`r = 2D²/λ` / `BW ≈ f₀/Q` / `G/T` / `d ≥ λ/2`）。
  pub bench: &'static str,
  /// 仪器卡片头的右旗标（`2 BOUNDARIES` / `SAME f₀` / `T sys` / `d ≥ λ/2`）。
  pub flag: &'static str,
}

/// 四个小节的呈现元数据，顺序与 [`THEORY_SECTIONS`] 一致。
pub const THEORY_SECTION_META: [TheorySectionMeta; 4] = [
  TheorySectionMeta {
    no: "01",
    key: "range",
    tone: "accent",
    en: "NEAR–FAR",
    bench: "r = 2D²/λ",
    flag: "2 BOUNDARIES",
  },
  TheorySectionMeta {
    no: "02",
    key: "q",
    tone: "blue",
    en: "Q & BANDWIDTH",
    bench: "BW ≈ f₀/Q",
    flag: "SAME f₀",
  },
  TheorySectionMeta {
    no: "03",
    key: "noise",
    tone: "green",
    en: "NOISE & G/T",
    bench: "G/T",
    flag: "T sys",
  },
  TheorySectionMeta {
    no: "04",
    key: "coupling",
    tone: "gold",
    en: "MUTUAL COUPLING",
    bench: "d ≥ λ/2",
    flag: "d ≥ λ/2",
  },
];

/// 整页公式条数（各小节公式列表长度之和）。
pub fn theory_formula_count() -> usize {
  THEORY_SECTIONS.iter().map(|(_, rows)| rows.len()).sum()
}

/// 一条公式的类型字符串（`formula` / `example`），取自条目的 [`TheoryFormulaKind`]。
pub fn theory_formula_kind(formula: &TheoryFormula) -> &'static str {
  formula.kind.as_str()
}

/// 实例公式条数（类型为 `example` 的条目）。
pub fn theory_example_count() -> usize {
  THEORY_SECTIONS
    .iter()
    .flat_map(|(_, rows)| rows.iter())
    .filter(|f| f.kind == TheoryFormulaKind::Example)
    .count()
}

/// 第 `section` 个小节之前累计的公式条数；越界时返回整页公式条数。
pub fn theory_section_offset(section: usize) -> usize {
  THEORY_SECTIONS
    .iter()
    .take(section)
    .map(|(_, rows)| rows.len())
    .sum()
}

/// 小节内第 `row` 条公式在整页的扁平下标（从 0 起）；越界返回 `None`。
pub fn theory_formula_index(section: usize, row: usize) -> Option<usize> {
  let (_, rows) = THEORY_SECTIONS.get(section)?;
  if row >= rows.len() {
    return None;
  }
  Some(theory_section_offset(section) + row)
}

/// 公式编号：按整页顺序从 `F1` 起编号（当前为 `F1`–`F11`）。
pub fn theory_formula_id(index: usize) -> String {
  format!("F{}", index + 1)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn all_sections_are_populated_and_well_formed() {
    assert_eq!(THEORY_SECTIONS.len(), 4, "四个小节");
    for (title, formulas) in THEORY_SECTIONS {
      assert!(!title.is_empty());
      assert!(!formulas.is_empty(), "{title} 没有公式");
      for f in formulas.iter() {
        assert!(
          !f.key.is_empty() && !f.name.is_empty() && !f.expr.is_empty() && !f.tex.is_empty(),
          "{title}"
        );
        // tex 里不能出现 Unicode 排版符号（KaTeX 要的是 ASCII 数学源）。
        for bad in ['·', '²', '√', '−'] {
          assert!(
            !f.tex.contains(bad),
            "{title}：{} 的 tex 里混进了 {bad}",
            f.name
          );
        }
      }
    }
  }

  #[test]
  fn the_key_formulas_are_what_the_exam_expects() {
    // 远场边界与带宽公式是考试口径，钉住写法。
    assert_eq!(NEAR_FAR[0].expr, "r = 2D² / λ");
    assert_eq!(Q_BANDWIDTH[1].expr, "BW ≈ f₀ / Q");
  }

  #[test]
  fn section_meta_aligns_with_the_sections() {
    assert_eq!(THEORY_SECTION_META.len(), THEORY_SECTIONS.len());
    let tones = ["accent", "blue", "green", "gold"];
    for (index, meta) in THEORY_SECTION_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(tones.contains(&meta.tone), "未知色相：{}", meta.tone);
      assert!(
        !meta.key.is_empty()
          && !meta.en.is_empty()
          && !meta.bench.is_empty()
          && !meta.flag.is_empty(),
        "第 {} 节缺少呈现元数据",
        index + 1
      );
    }
    let keys: Vec<&str> = THEORY_SECTION_META.iter().map(|meta| meta.key).collect();
    assert_eq!(keys, ["range", "q", "noise", "coupling"]);
    let benches: Vec<&str> = THEORY_SECTION_META.iter().map(|meta| meta.bench).collect();
    assert_eq!(benches, ["r = 2D²/λ", "BW ≈ f₀/Q", "G/T", "d ≥ λ/2"]);
    let flags: Vec<&str> = THEORY_SECTION_META.iter().map(|meta| meta.flag).collect();
    assert_eq!(flags, ["2 BOUNDARIES", "SAME f₀", "T sys", "d ≥ λ/2"]);
  }

  #[test]
  fn formula_ids_and_kinds_follow_the_source_rows() {
    assert_eq!(theory_formula_count(), 11);
    assert_eq!(theory_example_count(), 2);
    assert_eq!(theory_section_offset(0), 0);
    assert_eq!(theory_section_offset(1), 3);
    assert_eq!(theory_section_offset(2), 6);
    assert_eq!(theory_section_offset(3), 9);
    assert_eq!(theory_section_offset(4), 11);
    let mut examples = Vec::new();
    let mut example_keys = Vec::new();
    let mut keys = Vec::new();
    for (section, (_, rows)) in THEORY_SECTIONS.iter().enumerate() {
      for row in 0..rows.len() {
        let index = theory_formula_index(section, row).expect("小节内条目应有扁平下标");
        assert_eq!(index, theory_section_offset(section) + row);
        assert_eq!(theory_formula_id(index), format!("F{}", index + 1));
        let formula = &rows[row];
        let kind = theory_formula_kind(formula);
        assert_eq!(kind, formula.kind.as_str());
        assert!(kind == "formula" || kind == "example");
        keys.push(formula.key);
        if kind == "example" {
          examples.push(theory_formula_id(index));
          example_keys.push(formula.key);
        }
      }
      assert_eq!(theory_formula_index(section, rows.len()), None);
    }
    keys.sort_unstable();
    keys.dedup();
    assert_eq!(keys.len(), theory_formula_count(), "公式稳定键应唯一");
    assert_eq!(examples, ["F3", "F6"]);
    assert_eq!(example_keys, ["example-2m-yagi", "example-loop"]);
  }
}
