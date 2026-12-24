//! 常见业余天线型式速查：名称、缩写、增益参考、典型用途、简述与示意简图（SVG 内联内容）。
//!
//! 收录范围是**考试口径的常见型式**：术语表「天线」类里作为独立型式给出的条目、题库与
//! 方案库（实用天线 / 天线 DIY / `.nec` 模板）里出现过的型式，再加增益基准各向同性天线。
//! 收录与否只看「这种型式在考试与站内资料里出现过吗」，不做百科式罗列。

/// 一种天线型式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AntennaType {
  pub name: &'static str,
  pub abbr: &'static str,
  /// 增益参考（dBi，随结构/频率变化，仅作量级参考）。
  pub gain: &'static str,
  /// 典型用途。
  pub usage: &'static str,
  pub desc: &'static str,
  /// SVG 内联内容（不含外层 `<svg>`），viewBox 为 `0 0 100 60`。
  pub svg: &'static str,
}

#[allow(clippy::too_many_arguments)]
const fn antenna(
  name: &'static str,
  abbr: &'static str,
  gain: &'static str,
  usage: &'static str,
  desc: &'static str,
  svg: &'static str,
) -> AntennaType {
  AntennaType {
    name,
    abbr,
    gain,
    usage,
    desc,
    svg,
  }
}

/// 增益量级尺的刻度下限（dBi）。
pub const GAIN_DOMAIN_LO: f64 = -25.0;
/// 增益量级尺的刻度上限（dBi）。
pub const GAIN_DOMAIN_HI: f64 = 30.0;

/// 把 dBi 值映射到增益量级尺的 0–100 百分比位置。
#[must_use]
pub fn gain_pct(value: f64) -> f64 {
  (value - GAIN_DOMAIN_LO) / (GAIN_DOMAIN_HI - GAIN_DOMAIN_LO) * 100.0
}

/// 增益尺上的一段区间；单值即 `lo == hi`（画成点）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct GainBand {
  pub lo: f64,
  pub hi: f64,
}

/// 一条型式的增益归类：最多两段区间（鞭状天线的车台 / 手台是两个场景）。
///
/// `open` 表示上端开口（`dBi+`）；`relative` 表示只有相对增量（`+3 dB`，不落尺）。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct GainBands {
  bands: [GainBand; 2],
  len: u8,
  pub open: bool,
  pub relative: bool,
}

impl GainBands {
  /// 落尺的区间（无区间时为空，例如相对增量）。
  #[must_use]
  pub fn as_slice(&self) -> &[GainBand] {
    &self.bands[..usize::from(self.len)]
  }
}

/// 去掉全角括号里的补充说明（括号里的上限 / 场景不是常规读数）。
fn strip_parentheses(text: &str) -> String {
  let mut out = String::with_capacity(text.len());
  let mut depth = 0u32;
  for c in text.chars() {
    match c {
      '（' => depth += 1,
      '）' => depth = depth.saturating_sub(1),
      _ if depth == 0 => out.push(c),
      _ => {}
    }
  }
  out
}

/// 取 `dBi` 之前表示量级的数字片段（`约 2.15`、`车台 2–4`、`约 -10~0` 等）。
fn trailing_number_expr(head: &str) -> &str {
  let end = head
    .char_indices()
    .rev()
    .take_while(|&(_, c)| matches!(c, '0'..='9' | '.' | '-' | '–' | '~' | ' '))
    .last()
    .map_or(head.len(), |(index, _)| index);
  head[end..].trim()
}

/// 解析一段量级表达式：`X`（单值）或 `X–Y` / `X~Y`（区间，负号用 ASCII `-`）。
fn parse_band_expr(expr: &str) -> Option<GainBand> {
  if let Some((lo, hi)) = expr.split_once(['–', '~']) {
    let lo = lo.trim().parse::<f64>().ok()?;
    let hi = hi.trim().parse::<f64>().ok()?;
    return (lo <= hi).then_some(GainBand { lo, hi });
  }
  let value = expr.trim().parse::<f64>().ok()?;
  Some(GainBand {
    lo: value,
    hi: value,
  })
}

/// 从 `gain` 文本归出增益尺区间（呈现派生）。
///
/// 规则：每个 `；` 分段单独看；去掉全角括号内的补充说明后找结尾的 `dBi` / `dBi+`；
/// 「远低于 …」这类只给方向的段不落尺；没有 `dBi` 的 `+3 dB` 是相对增量。
/// `gain` 原文仍是唯一事实，改动文本时本函数与单测会一起暴露不一致。
#[must_use]
pub fn gain_bands(gain: &str) -> GainBands {
  let mut bands = [GainBand { lo: 0.0, hi: 0.0 }; 2];
  let mut len = 0usize;
  let mut open = false;
  for part in gain.split('；') {
    let clean = strip_parentheses(part);
    let trimmed = clean.trim();
    if trimmed.contains("远低于") {
      continue;
    }
    let (head, part_open) = if let Some(head) = trimmed.strip_suffix("dBi+") {
      (head, true)
    } else if let Some(head) = trimmed.strip_suffix("dBi") {
      (head, false)
    } else {
      continue;
    };
    let Some(band) = parse_band_expr(trailing_number_expr(head)) else {
      continue;
    };
    if len < bands.len() {
      bands[len] = band;
      len += 1;
      open |= part_open;
    }
  }
  // `relative` 只在没有区间时成立：无 `dBi` 而带 `+N dB` 的文本（如天线阵列）。
  let relative = len == 0 && !gain.contains("dBi") && gain.contains('+') && gain.contains("dB");
  GainBands {
    bands,
    len: len as u8,
    open,
    relative,
  }
}

/// 常见业余天线型式。
///
/// 顺序按「从基础到专用」：基础偶极类 → 全向垂直类 → 定向高增益类 → 环与接收类 →
/// 行波与长线类 → 参考基准。分组只落在顺序与注释上，数据结构不变。
pub const ANTENNAS: &[AntennaType] = &[
  // ── 基础偶极类 ──
  antenna(
    "半波偶极天线",
    "DP",
    "约 2.15 dBi",
    "HF 远距离基础天线",
    "总长约半个波长、从中间馈电的基础天线，输入阻抗约 73Ω。",
    r#"<line x1="10" y1="30" x2="46" y2="30"/><line x1="54" y1="30" x2="90" y2="30"/><line x1="50" y1="30" x2="50" y2="52"/><line x1="44" y1="52" x2="56" y2="52"/>"#,
  ),
  antenna(
    "折合偶极天线",
    "FoldDP",
    "约 2.15 dBi（与半波偶极相同）",
    "带宽较宽的基础天线",
    "把偶极两端连成回路的折合振子，输入阻抗约 300Ω，带宽明显宽于普通偶极，常用来覆盖整个波段。",
    r#"<line x1="18" y1="20" x2="82" y2="20"/><line x1="18" y1="30" x2="82" y2="30"/><line x1="18" y1="20" x2="18" y2="30"/><line x1="82" y1="20" x2="82" y2="30"/><line x1="50" y1="30" x2="50" y2="44"/><line x1="42" y1="44" x2="58" y2="44"/>"#,
  ),
  antenna(
    "半波垂直偶极天线",
    "VDP",
    "约 2.15 dBi（自由空间）",
    "低仰角 DX、场地受限",
    "把半波偶极竖直架设、从中间馈电，垂直极化、辐射仰角低，适合 DX；不需要地网，但架设高度要求高。",
    r#"<line x1="50" y1="8" x2="50" y2="26"/><line x1="50" y1="34" x2="50" y2="52"/><line x1="42" y1="30" x2="58" y2="30"/>"#,
  ),
  antenna(
    "倒 V 天线",
    "Inv-V",
    "约 2 dBi（顶点够高时）",
    "野外架设、应急通信",
    "半波偶极两端下垂成倒 V，只需一根支撑杆，顶点宜在 0.25λ 以上；辐射略向上，兼顾近距与 DX。",
    r#"<line x1="50" y1="10" x2="16" y2="46"/><line x1="50" y1="10" x2="84" y2="46"/><line x1="50" y1="10" x2="50" y2="52"/><line x1="42" y1="52" x2="58" y2="52"/>"#,
  ),
  antenna(
    "端馈半波天线",
    "EFHW",
    "约 2.15 dBi（多波段可用）",
    "便携、SOTA / POTA",
    "从半波振子的一端馈电，对地网和架设高度不敏感；端馈阻抗在千欧量级，必须配 49:1 或 64:1 不平衡变压器。",
    r#"<rect x="6" y="22" width="10" height="8"/><line x1="16" y1="26" x2="88" y2="26"/><line x1="11" y1="30" x2="11" y2="46"/><line x1="4" y1="46" x2="18" y2="46"/>"#,
  ),
  // ── 全向垂直类 ──
  antenna(
    "地网天线",
    "GP",
    "约 0–3 dBi（理想导电地理论上限 5.15 dBi）",
    "VHF/UHF 全向，基地台与中继",
    "四分之一波长垂直振子加若干地网，全向、低仰角，俗称垂直天线；地网不足时增益会明显下降。",
    r#"<line x1="50" y1="6" x2="50" y2="48"/><line x1="50" y1="48" x2="30" y2="56"/><line x1="50" y1="48" x2="70" y2="56"/><line x1="50" y1="48" x2="50" y2="56"/>"#,
  ),
  antenna(
    "鞭状天线",
    "Whip",
    "车台 2–4 dBi；手台橡胶天线约 -5~0 dBi",
    "手台 / 车台",
    "单根垂直导体，常见于手台和车台，便于携带与移动。手台的短橡胶天线效率很低，与车台不能同日而语。",
    r#"<line x1="50" y1="6" x2="50" y2="48"/><line x1="42" y1="48" x2="58" y2="48"/><line x1="42" y1="54" x2="58" y2="54"/>"#,
  ),
  antenna(
    "J 型天线",
    "J-Pole",
    "约 2–3 dBi",
    "2m / 70cm 基地台",
    "半波辐射体加一根四分之一波长短路支节做匹配，不用地网、结构简单，常用于 2m/70cm 基地台。",
    r#"<line x1="42" y1="8" x2="42" y2="52"/><line x1="54" y1="28" x2="54" y2="52"/><line x1="42" y1="52" x2="54" y2="52"/><line x1="54" y1="44" x2="64" y2="44"/>"#,
  ),
  // ── 定向与高增益类 ──
  antenna(
    "八木天线",
    "YAGI",
    "5–15 dBi（2 单元约 6、3 单元 7–8、4 单元 8.5–9.5、6 单元 10–11 dBi）",
    "DX 与定向通联",
    "有源振子加反射器与若干引向器组成的定向天线，增益高、前后比大（3–4 单元典型 F/B 15–20 dB，优质设计可达 25 dB）；超过 15 dBi 多属堆叠阵或 UHF 长阵。",
    r#"<line x1="18" y1="10" x2="18" y2="50"/><line x1="38" y1="10" x2="38" y2="50"/><line x1="54" y1="14" x2="54" y2="46"/><line x1="68" y1="18" x2="68" y2="42"/><line x1="82" y1="22" x2="82" y2="38"/><line x1="18" y1="30" x2="82" y2="30"/>"#,
  ),
  antenna(
    "对数周期天线",
    "LPDA",
    "5–12 dBi",
    "宽带监测、DX",
    "振子长度和间距按比例递增，宽频带定向天线。",
    r#"<line x1="15" y1="8" x2="15" y2="52"/><line x1="30" y1="14" x2="30" y2="46"/><line x1="45" y1="20" x2="45" y2="40"/><line x1="60" y1="24" x2="60" y2="36"/><line x1="75" y1="28" x2="75" y2="32"/><line x1="15" y1="30" x2="75" y2="30"/>"#,
  ),
  antenna(
    "抛物面天线",
    "Dish",
    "15–30 dBi+",
    "微波 / EME",
    "用抛物面反射器聚焦电波的高增益天线，用于微波和 EME。",
    r#"<path d="M 18 8 Q 55 58 82 8"/><circle cx="55" cy="24" r="3"/><line x1="55" y1="27" x2="55" y2="34"/>"#,
  ),
  antenna(
    "螺旋天线",
    "Helix",
    "10–15 dBi（轴向模式）",
    "业余卫星、圆极化",
    "导线绕成螺旋，轴向模式辐射圆极化波、频带较宽，常用于姿态会变化的业余卫星通信。",
    r#"<ellipse cx="32" cy="16" rx="7" ry="4"/><ellipse cx="46" cy="26" rx="7" ry="4"/><ellipse cx="60" cy="36" rx="7" ry="4"/><line x1="32" y1="16" x2="46" y2="26"/><line x1="46" y1="26" x2="60" y2="36"/><line x1="32" y1="16" x2="20" y2="10"/>"#,
  ),
  antenna(
    "天线阵列",
    "Array",
    "单元加倍约 +3 dB（同相合成）",
    "堆叠增益、压低辐射仰角",
    "多个单元按约 0.5–1λ 间距同相馈电：垂直堆叠压低仰角、水平排布窄化波束；单元越多波束越窄。",
    r#"<line x1="24" y1="12" x2="76" y2="12"/><line x1="24" y1="30" x2="76" y2="30"/><line x1="24" y1="48" x2="76" y2="48"/><line x1="50" y1="12" x2="50" y2="56"/><line x1="44" y1="56" x2="56" y2="56"/>"#,
  ),
  // ── 环与接收类 ──
  antenna(
    "环形天线",
    "Loop",
    "全波环（周长约 1λ）约 3 dBi；测向用小环远低于 0 dBi",
    "测向、便携接收",
    "导线绕成环状，方向性明显，常用于测向。周长 1λ 的全波环有约 3 dBi 方向性增益；测向用的小环效率极低，不能按同一数值看待。",
    r#"<circle cx="50" cy="30" r="20"/><line x1="50" y1="50" x2="50" y2="56"/><line x1="42" y1="56" x2="58" y2="56"/>"#,
  ),
  antenna(
    "磁环天线",
    "MagLoop",
    "约 -10~0 dBi（效率很低，视直径/波长比与工艺）",
    "空间受限 / 阳台",
    "周长远小于波长的小型环天线，带宽很窄、需精细调谐。",
    r#"<circle cx="50" cy="30" r="10"/><line x1="50" y1="40" x2="50" y2="56"/><line x1="42" y1="56" x2="58" y2="56"/>"#,
  ),
  antenna(
    "K9AY 接收环",
    "K9AY",
    "约 -25~-15 dBi（需低噪声前置放大）",
    "低波段接收、方向可切换",
    "端接的小型环形接收天线，用继电器切换端接方向即可换向，噪声低，专用于 160/80m 接收。",
    r#"<path d="M 50 10 L 76 44 L 24 44 Z"/><line x1="50" y1="10" x2="50" y2="54"/><line x1="24" y1="44" x2="16" y2="52"/>"#,
  ),
  // ── 行波与长线类 ──
  antenna(
    "长线天线",
    "LongWire",
    "1–5 dBi",
    "野外简易架设",
    "长度为多个波长的单根导线天线，架设简单。",
    r#"<path d="M 10 14 L 90 46"/><line x1="10" y1="14" x2="10" y2="52"/>"#,
  ),
  antenna(
    "行波天线（T2FD）",
    "T2FD",
    "约 0–3 dBi（低于全尺寸天线）",
    "宽带 HF、便携与固定",
    "终端接吸收电阻的宽带行波天线，没有自然谐振点、全 HF 段驻波平坦；代价是效率低、需要较大的架设空间。",
    r#"<line x1="16" y1="18" x2="70" y2="38"/><rect x="70" y="34" width="10" height="8"/><line x1="80" y1="38" x2="80" y2="50"/><line x1="71" y1="50" x2="89" y2="50"/><line x1="16" y1="18" x2="16" y2="10"/>"#,
  ),
  antenna(
    "菱形天线",
    "Rhombic",
    "10–20 dBi",
    "HF 远距离固定台",
    "四根长导线拉成菱形、远端接电阻的行波定向天线，增益高、频带宽，但占地极大，只适合固定台。",
    r#"<path d="M 10 30 L 38 10 L 68 30 L 38 50 Z"/><line x1="2" y1="30" x2="10" y2="30"/><rect x="68" y="26" width="10" height="8"/><line x1="78" y1="30" x2="86" y2="30"/>"#,
  ),
  antenna(
    "贝伐列奇天线",
    "Beverage",
    "约 -10~0 dBi（接收为主）",
    "低波段 DX 接收",
    "贴近地面、长数百米的单根行波导线，沿导线方向单向接收、噪声低，长度通常要一至数个波长，几乎只用于接收。",
    r#"<line x1="10" y1="36" x2="90" y2="36"/><line x1="16" y1="36" x2="16" y2="50"/><line x1="50" y1="36" x2="50" y2="50"/><line x1="84" y1="36" x2="84" y2="50"/><rect x="2" y="32" width="8" height="8"/>"#,
  ),
  // ── 参考基准 ──
  antenna(
    "各向同性天线",
    "Isotropic",
    "0 dBi（定义值）",
    "理论基准、计算参考",
    "向所有方向均匀辐射的理想点源，现实中并不存在，只作为 dBi 增益的参考基准。",
    r#"<circle cx="50" cy="30" r="6"/><line x1="50" y1="22" x2="50" y2="8"/><line x1="50" y1="38" x2="50" y2="52"/><line x1="42" y1="30" x2="24" y2="30"/><line x1="58" y1="30" x2="76" y2="30"/><line x1="42" y1="23" x2="30" y2="14"/><line x1="58" y1="23" x2="70" y2="14"/><line x1="42" y1="37" x2="30" y2="46"/><line x1="58" y1="37" x2="70" y2="46"/>"#,
  ),
];

/// 天线理论要点：近场 / 远场、效率与增益、噪声温度等。
pub const ANTENNA_THEORY: &[(&str, &str)] = &[
  (
    "近场与远场",
    "天线近场边界约 r = 2D²/λ（D 为天线最大尺寸）。近场能量尚未完全形成辐射波，方向图与增益必须在远场测量才准确。",
  ),
  (
    "天线 Q 与带宽",
    "电小天线 Q 值高、带宽窄（分数带宽约 1/Q）。缩小尺寸必然牺牲带宽与效率，这是小型天线的根本限制。",
  ),
  (
    "效率与增益",
    "增益 = 方向性 × 效率。地面、导体与匹配网络的损耗都会降低效率——增益高的天线未必辐射效率高。",
  ),
  (
    "有效面积",
    "接收天线把空间功率密度转换为可用功率的能力：Ae = G·λ² / (4π)。同一增益下频率越高，有效面积越小。",
  ),
  (
    "噪声温度与 G/T",
    "接收系统灵敏度常用 G/T（增益 ÷ 系统噪声温度，dB/K）衡量；天线噪声温度（天空、地面、损耗）往往是系统噪声的主要来源。",
  ),
  (
    "互耦与阵列",
    "阵列单元之间存在互耦，会改变各单元阻抗与方向图；间距过密耦合强、过疏易生栅瓣，通常取 0.5–1λ。",
  ),
];

/// 一个天线族：`key` 供样式与测试定位，`abbrs` 按 `ANTENNAS` 顺序列出族内型式。
///
/// 数组顺序即「从基础到专用」的 6 段（F1…F6），与 core 顶部注释一致。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AntennaFamily {
  pub key: &'static str,
  pub abbrs: &'static [&'static str],
}

/// 六个天线族（5 / 3 / 5 / 3 / 4 / 1 型）。
pub const ANTENNA_FAMILIES: &[AntennaFamily] = &[
  AntennaFamily {
    key: "dipole",
    abbrs: &["DP", "FoldDP", "VDP", "Inv-V", "EFHW"],
  },
  AntennaFamily {
    key: "vertical",
    abbrs: &["GP", "Whip", "J-Pole"],
  },
  AntennaFamily {
    key: "directional",
    abbrs: &["YAGI", "LPDA", "Dish", "Helix", "Array"],
  },
  AntennaFamily {
    key: "loop",
    abbrs: &["Loop", "MagLoop", "K9AY"],
  },
  AntennaFamily {
    key: "travel",
    abbrs: &["LongWire", "T2FD", "Rhombic", "Beverage"],
  },
  AntennaFamily {
    key: "ref",
    abbrs: &["Isotropic"],
  },
];

/// 用途索引的四个常问：每问给出已有型式的缩写（不新增推荐顺序）。
pub const ANTENNA_PICKS: &[&[&str]] = &[
  &["YAGI", "LPDA", "Rhombic", "Dish", "Helix"],
  &["MagLoop", "VDP", "J-Pole", "Whip"],
  &["EFHW", "Inv-V", "LongWire", "T2FD"],
  &["K9AY", "Beverage", "Loop"],
];

/// 每个用途下的按钮各算一个入口，和型式册收录的总数无关。
#[must_use]
pub fn antenna_pick_count() -> usize {
  ANTENNA_PICKS.iter().map(|row| row.len()).sum()
}

/// 六条理论要点各自原文中的公式片段（与 `ANTENNA_THEORY` 同序、是正文子串）。
pub const ANTENNA_THEORY_FORMULAS: [&str; 6] = [
  "r = 2D²/λ",
  "1/Q",
  "增益 = 方向性 × 效率",
  "Ae = G·λ² / (4π)",
  "dB/K",
  "0.5–1λ",
];

/// 按缩写查一条型式。
#[must_use]
pub fn antenna_by_abbr(abbr: &str) -> Option<&'static AntennaType> {
  ANTENNAS.iter().find(|a| a.abbr == abbr)
}

/// 族级增益跨度：取该族所有落尺区间的并集；只有相对增量时返回 `None`。
#[must_use]
pub fn family_gain_span(family: &AntennaFamily) -> Option<(f64, f64)> {
  let mut lo = f64::INFINITY;
  let mut hi = f64::NEG_INFINITY;
  let mut found = false;
  for abbr in family.abbrs {
    let Some(entry) = antenna_by_abbr(abbr) else {
      continue;
    };
    for band in gain_bands(entry.gain).as_slice() {
      lo = lo.min(band.lo);
      hi = hi.max(band.hi);
      found = true;
    }
  }
  found.then_some((lo, hi))
}

/// 增益数字的显示文本：最多两位小数，去掉末尾的 `0` 与小数点（`2.15`、`-5`、`0`）。
#[must_use]
pub fn format_gain_number(value: f64) -> String {
  let text = format!("{value:.2}");
  text.trim_end_matches('0').trim_end_matches('.').to_owned()
}

/// 族级 / 单条增益跨度的显示文本（`2–2.15 dBi`、`0 dBi`）。
#[must_use]
pub fn format_gain_span(lo: f64, hi: f64) -> String {
  let lo = format_gain_number(lo);
  let hi = format_gain_number(hi);
  if lo == hi {
    format!("{lo} dBi")
  } else {
    format!("{lo}–{hi} dBi")
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn antennas_have_svg_and_meta() {
    assert!(!ANTENNAS.is_empty());
    for a in ANTENNAS {
      assert!(!a.name.is_empty());
      assert!(!a.abbr.is_empty());
      assert!(!a.svg.is_empty());
      assert!(!a.gain.is_empty());
      assert!(!a.usage.is_empty());
      assert!(!a.desc.is_empty());
    }
  }

  /// 别把「哪些型式算常见」交给下一个人去猜：这里钉住考试口径的全集，
  /// 少一类就在这里红掉，而不是等用户翻页面时发现「怎么没有螺旋天线」。
  #[test]
  fn antennas_cover_every_common_type() {
    let abbrs: Vec<&str> = ANTENNAS.iter().map(|a| a.abbr).collect();
    for want in [
      "DP",
      "FoldDP",
      "VDP",
      "Inv-V",
      "EFHW",
      "GP",
      "Whip",
      "J-Pole",
      "YAGI",
      "LPDA",
      "Dish",
      "Helix",
      "Array",
      "Loop",
      "MagLoop",
      "K9AY",
      "LongWire",
      "T2FD",
      "Rhombic",
      "Beverage",
      "Isotropic",
    ] {
      assert!(abbrs.contains(&want), "缺少天线型式：{want}");
    }

    // 缩写是卡片上的身份标识，重复会让「哪张是哪张」失去依据。
    let mut sorted = abbrs.clone();
    sorted.sort_unstable();
    sorted.dedup();
    assert_eq!(sorted.len(), abbrs.len(), "天线缩写不能重复");
  }

  #[test]
  fn antenna_theory_populated() {
    assert!(ANTENNA_THEORY.len() >= 5);
    // 近场边界公式与 G/T 口径应在要点中出现。
    assert!(ANTENNA_THEORY.iter().any(|(_, d)| d.contains("2D²/λ")));
    assert!(ANTENNA_THEORY.iter().any(|(_, d)| d.contains("dB/K")));
  }

  fn bands_of(abbr: &str) -> (Vec<(f64, f64)>, bool, bool) {
    let entry = antenna_by_abbr(abbr).expect("缩写应存在");
    let bands = gain_bands(entry.gain);
    (
      bands.as_slice().iter().map(|b| (b.lo, b.hi)).collect(),
      bands.open,
      bands.relative,
    )
  }

  #[test]
  fn gain_bands_follow_the_gain_text_of_every_type() {
    let expected: [(&str, &[(f64, f64)]); 21] = [
      ("DP", &[(2.15, 2.15)]),
      ("FoldDP", &[(2.15, 2.15)]),
      ("VDP", &[(2.15, 2.15)]),
      ("Inv-V", &[(2.0, 2.0)]),
      ("EFHW", &[(2.15, 2.15)]),
      ("GP", &[(0.0, 3.0)]),
      ("Whip", &[(2.0, 4.0), (-5.0, 0.0)]),
      ("J-Pole", &[(2.0, 3.0)]),
      ("YAGI", &[(5.0, 15.0)]),
      ("LPDA", &[(5.0, 12.0)]),
      ("Dish", &[(15.0, 30.0)]),
      ("Helix", &[(10.0, 15.0)]),
      ("Array", &[]),
      ("Loop", &[(3.0, 3.0)]),
      ("MagLoop", &[(-10.0, 0.0)]),
      ("K9AY", &[(-25.0, -15.0)]),
      ("LongWire", &[(1.0, 5.0)]),
      ("T2FD", &[(0.0, 3.0)]),
      ("Rhombic", &[(10.0, 20.0)]),
      ("Beverage", &[(-10.0, 0.0)]),
      ("Isotropic", &[(0.0, 0.0)]),
    ];
    for (abbr, want) in expected {
      let (got, open, relative) = bands_of(abbr);
      assert_eq!(got, want, "{abbr} 的增益区间");
      assert_eq!(open, abbr == "Dish", "{abbr} 的开口标记");
      assert_eq!(relative, abbr == "Array", "{abbr} 的相对增量标记");
    }
  }

  #[test]
  fn gain_bands_skip_direction_only_parts_and_parenthetical_upper_bound() {
    // 测向小环只写「远低于 0 dBi」，不猜数值；括号里的 5.15 dBi 上限不是常规读数。
    assert_eq!(bands_of("Loop").0, vec![(3.0, 3.0)]);
    assert_eq!(bands_of("GP").0, vec![(0.0, 3.0)]);
    // 鞭状天线的车台与手台是两个场景，两段都画。
    assert_eq!(bands_of("Whip").0, vec![(2.0, 4.0), (-5.0, 0.0)]);
    // 相对增量不落尺：区间为空且标了 relative。
    let (got, open, relative) = bands_of("Array");
    assert!(got.is_empty() && !open && relative);
  }

  #[test]
  fn family_spans_cover_every_family() {
    let expected = [
      ("dipole", 2.0, 2.15, "2–2.15 dBi"),
      ("vertical", -5.0, 4.0, "-5–4 dBi"),
      ("directional", 5.0, 30.0, "5–30 dBi"),
      ("loop", -25.0, 3.0, "-25–3 dBi"),
      ("travel", -10.0, 20.0, "-10–20 dBi"),
      ("ref", 0.0, 0.0, "0 dBi"),
    ];
    assert_eq!(ANTENNA_FAMILIES.len(), expected.len());
    for (family, (key, lo, hi, text)) in ANTENNA_FAMILIES.iter().zip(expected) {
      assert_eq!(family.key, key);
      let span = family_gain_span(family).expect("每族都有落尺区间");
      assert!((span.0 - lo).abs() < f64::EPSILON, "{key} 下限");
      assert!((span.1 - hi).abs() < f64::EPSILON, "{key} 上限");
      assert_eq!(format_gain_span(span.0, span.1), text, "{key} 跨度文本");
    }
  }

  #[test]
  fn families_cover_every_type_once_in_core_order() {
    let counts: Vec<usize> = ANTENNA_FAMILIES
      .iter()
      .map(|family| family.abbrs.len())
      .collect();
    assert_eq!(counts, vec![5, 3, 5, 3, 4, 1]);
    let flat: Vec<&str> = ANTENNA_FAMILIES
      .iter()
      .flat_map(|family| family.abbrs.iter().copied())
      .collect();
    let core: Vec<&str> = ANTENNAS.iter().map(|a| a.abbr).collect();
    assert_eq!(flat, core, "族分组的展开顺序应与 ANTENNAS 一致");
    let mut unique = flat.clone();
    unique.sort_unstable();
    unique.dedup();
    assert_eq!(unique.len(), flat.len(), "每条型式只属于一个族");
  }

  #[test]
  fn picks_reference_existing_types() {
    assert_eq!(ANTENNA_PICKS.len(), 4);
    assert_eq!(antenna_pick_count(), 16);
    for items in ANTENNA_PICKS {
      assert!((3..=5).contains(&items.len()));
      for abbr in *items {
        assert!(
          antenna_by_abbr(abbr).is_some(),
          "用途索引中的 {abbr} 不在型式表里"
        );
      }
      let mut sorted: Vec<&str> = items.to_vec();
      sorted.sort_unstable();
      sorted.dedup();
      assert_eq!(sorted.len(), items.len(), "同一用途行内不应重复");
    }
  }

  #[test]
  fn theory_formulas_are_substrings_of_theory_text() {
    assert_eq!(ANTENNA_THEORY_FORMULAS.len(), ANTENNA_THEORY.len());
    for ((_, desc), formula) in ANTENNA_THEORY.iter().zip(ANTENNA_THEORY_FORMULAS) {
      assert!(
        desc.contains(formula),
        "公式片段「{formula}」应是正文子串：{desc}"
      );
    }
  }

  #[test]
  fn gain_scale_and_number_format() {
    assert!((gain_pct(GAIN_DOMAIN_LO) - 0.0).abs() < f64::EPSILON);
    assert!((gain_pct(GAIN_DOMAIN_HI) - 100.0).abs() < 1e-9);
    assert!((gain_pct(0.0) - 45.4545).abs() < 0.01);
    assert_eq!(format_gain_number(2.15), "2.15");
    assert_eq!(format_gain_number(-5.0), "-5");
    assert_eq!(format_gain_number(0.0), "0");
    assert_eq!(format_gain_number(30.0), "30");
    assert_eq!(format_gain_span(2.15, 2.15), "2.15 dBi");
  }
}
