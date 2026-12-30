//! 国内特色专题：国内业余卫星转发器频率表 + 公众对讲机（409 MHz）与业余手台的合规区别。
//!
//! # 数据出处
//!
//! - **希望二号（XW-2 / CAS-3）转发器频率**：PE0SAT 网站的 SatPC32 `doppler.sqf` 频率表
//!   （<https://www.pe0sat.vgnet.nl/2015/xw-2cas-3-launch-information/>），原始来源为
//!   Alan Kung, BA1DU（中国业余卫星协会 CAMSAT，Amsat-BB 邮件列表）。频率为**发射时的设计值**；
//!   系列 6 颗中有多颗已再入，**当前可用状态以 AMSAT 卫星状态页为准**，这里不标「在轨/再入」。
//! - **公众对讲机（409 MHz）**：工业和信息化部《国家无线电办公室关于 150MHz 和 400MHz 频段
//!   对讲机频率使用管理和设备技术要求有关事宜的通知》（国无办〔2025〕1 号，2025-03-01 施行）。
//!   正文明确「免执照、免频率使用许可」与「不得要求免受有害干扰保护」；发射功率正文表述为
//!   「按照较低功率配置」，**具体限值在该通知附件 3**（历史常见口径为 ≤ 0.5 W e.r.p.，正式以附件为准）。

/// 希望二号（XW-2 / CAS-3）系列转发器频率（发射设计值，中心频率）。
///
/// 全部为 **U/V 模式**（上行 UHF 435 MHz、下行 VHF 145 MHz）、**反相**（上行向高、下行向低）、
/// **20 kHz 带宽**线性转发器，配 145 MHz CW 信标与 GMSK 遥测下行。
pub const XW2_TRANSPONDERS: &[(&str, &str, &str, &str)] = &[
  (
    "XW-2A（CAS-3A）",
    "145.675 MHz",
    "435.040 MHz",
    "145.660 MHz",
  ),
  (
    "XW-2B（CAS-3B）",
    "145.740 MHz",
    "435.100 MHz",
    "145.725 MHz",
  ),
  (
    "XW-2C（CAS-3C）",
    "145.805 MHz",
    "435.160 MHz",
    "145.790 MHz",
  ),
  (
    "XW-2D（CAS-3D）",
    "145.870 MHz",
    "435.220 MHz",
    "145.855 MHz",
  ),
  (
    "XW-2E（CAS-3E）",
    "145.925 MHz",
    "435.280 MHz",
    "145.910 MHz",
  ),
  (
    "XW-2F（CAS-3F）",
    "145.990 MHz",
    "435.340 MHz",
    "145.975 MHz",
  ),
];

/// 公众对讲机（409 MHz）与业余手台（UHF）的合规对比。
///
/// 公众对讲机口径按国无办〔2025〕1 号；业余手台口径按《业余无线电台管理办法》。
pub const PMR_VS_HAM: &[(&str, &str, &str)] = &[
  (
    "使用频段",
    "409.7500–409.9875 MHz（12.5 kHz 间隔 20 个信道）",
    "430–440 MHz 业余 UHF 段（次要业务）",
  ),
  (
    "执照",
    "免执照、免频率使用许可",
    "需《业余无线电台操作证书》+ 电台执照",
  ),
  (
    "发射功率",
    "低功率（约 0.5 W e.r.p.，以附件 3 为准）",
    "按执照类别，可较大功率",
  ),
  (
    "干扰保护",
    "不得要求免受有害干扰",
    "按业余业务规则，次要业务需避让主要业务",
  ),
  (
    "设备限制",
    "不得具备使用业余电台频段的能力",
    "不得按公众对讲机免执照使用",
  ),
  (
    "典型用途",
    "短距离日常通信（家庭、户外）",
    "业余无线电通信与实验",
  ),
];

/// 核心概念。
pub const CHINA_HAM_CONCEPTS: &[(&str, &str)] = &[
  (
    "希望二号（XW-2）",
    "中国业余卫星系列（CAS-3），共 6 颗，均搭载 U/V 模式 20 kHz 带宽线性转发器；多颗已再入，可用状态以 AMSAT 现状为准。",
  ),
  (
    "线性转发器",
    "把上行通带里的整段信号搬到下行通带，SSB/CW 可同时通联；XW-2 为反相（上行向高、下行向低）。",
  ),
  (
    "公众对讲机",
    "工作于 409 MHz 频段、免执照的低功率对讲机，只用于短距离日常通信，不能进业余频段。",
  ),
  (
    "业余手台",
    "工作在业余频段的收发信机，操作者须持操作证书、设备须办执照，功率与用途都受业余电台规则约束。",
  ),
];

/// 要点。
pub const CHINA_HAM_TIPS: &[&str] = &[
  "XW-2 转发器频率是发射时的设计值；卫星会随寿命关停，操作前务必查 AMSAT 卫星状态页确认还在不在。",
  "公众对讲机「免执照」只适用于 409 MHz 低功率那一类：拿业余手台当公众对讲机用、或把公众对讲机改到业余频段，都违反各自的规则。",
  "公众对讲机与业余手台的频段、功率、执照要求完全不同，两者不能互相替代。",
  "409 MHz 公众对讲机不享有干扰保护，遇到干扰自行换信道即可。",
];

/// 一条核心概念的呈现元数据（与 [`CHINA_HAM_CONCEPTS`] 源顺序一一对应）。
///
/// `segment` 把 4 条概念分成 A 太空段（前两条）与 B 地面段（后两条）；
/// `glyph` 是线条图示键（`orbit` / `transponder` / `pmr` / `ham`），只表示形态。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChmConceptMeta {
  pub segment: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
}

/// 4 条概念的分段、色相与图示（顺序同 [`CHINA_HAM_CONCEPTS`]）。
pub const CHM_CONCEPT_META: [ChmConceptMeta; 4] = [
  ChmConceptMeta {
    segment: "space",
    tone: "blue",
    glyph: "orbit",
  },
  ChmConceptMeta {
    segment: "space",
    tone: "blue",
    glyph: "transponder",
  },
  ChmConceptMeta {
    segment: "ground",
    tone: "green",
    glyph: "pmr",
  },
  ChmConceptMeta {
    segment: "ground",
    tone: "gold",
    glyph: "ham",
  },
];

/// 一条要点的呈现元数据（与 [`CHINA_HAM_TIPS`] 源顺序一一对应）；`tag` 是扫读标签的中文原词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChmTipMeta {
  pub tag: &'static str,
}

/// 4 条要点的扫读标签（顺序同 [`CHINA_HAM_TIPS`]）。
pub const CHM_TIP_META: [ChmTipMeta; 4] = [
  ChmTipMeta { tag: "时效" },
  ChmTipMeta { tag: "越界" },
  ChmTipMeta {
    tag: "不可互替"
  },
  ChmTipMeta { tag: "干扰" },
];

/// 把 `145.675 MHz` 拆成数值与单位（`("145.675", "MHz")`）；没有单位时第二段为空。
pub fn split_frequency(text: &str) -> (&str, &str) {
  match text.trim().strip_suffix(" MHz") {
    Some(value) => (value, "MHz"),
    None => (text, ""),
  }
}

/// 把卫星名拆成主名与括号副名：`XW-2A（CAS-3A）` → (`XW-2A`, `（CAS-3A）`)；
/// 本地化后的 `XW-2A (CAS-3A)` 同样成立（副名保留原分隔与空格）。
pub fn split_satellite_name(text: &str) -> (&str, &str) {
  match text.find(['(', '（']) {
    Some(pos) => {
      let main = text[..pos].trim_end();
      (main, &text[main.len()..])
    }
    None => (text, ""),
  }
}

fn parse_mhz(text: &str) -> Option<f64> {
  split_frequency(text).0.parse().ok()
}

/// 取转发器表一行里的第 `column` 列（0 卫星 / 1 下行 / 2 上行 / 3 CW 信标）。
fn row_cell(
  row: &(&'static str, &'static str, &'static str, &'static str),
  column: usize,
) -> Option<&'static str> {
  match column {
    0 => Some(row.0),
    1 => Some(row.1),
    2 => Some(row.2),
    3 => Some(row.3),
    _ => None,
  }
}

fn format_range(min: f64, max: f64) -> (String, String) {
  (format!("{min:.3}"), format!("{max:.3}"))
}

/// 取 [`XW2_TRANSPONDERS`] 某一列（1 下行 / 2 上行 / 3 CW 信标）的表内最小 / 最大值，保留 3 位小数。
pub fn xw2_range(column: usize) -> (String, String) {
  let values: Vec<f64> = XW2_TRANSPONDERS
    .iter()
    .filter_map(|row| row_cell(row, column).and_then(parse_mhz))
    .collect();
  let Some(&first) = values.first() else {
    return (String::new(), String::new());
  };
  let (mut min, mut max) = (first, first);
  for &value in &values[1..] {
    min = min.min(value);
    max = max.max(value);
  }
  format_range(min, max)
}

/// XW-2 下行（接收）频率的表内范围（`145.675` / `145.990`）。
pub fn xw2_downlink_range() -> (String, String) {
  xw2_range(1)
}

/// XW-2 上行（发射）频率的表内范围（`435.040` / `435.340`）。
pub fn xw2_uplink_range() -> (String, String) {
  xw2_range(2)
}

/// XW-2 CW 信标的表内范围（`145.660` / `145.975`）。
pub fn xw2_beacon_range() -> (String, String) {
  xw2_range(3)
}

/// 第 `index` 颗卫星的 CW 信标比下行低多少 kHz（表内两列相减，保留 1 位小数）。
pub fn beacon_offset_khz(index: usize) -> Option<f64> {
  let row = XW2_TRANSPONDERS.get(index)?;
  let down = parse_mhz(row_cell(row, 1)?)?;
  let beacon = parse_mhz(row_cell(row, 3)?)?;
  let khz = ((down - beacon) * 1000.0 * 10.0).round() / 10.0;
  (khz > 0.0).then_some(khz)
}

/// kHz 读数排版：最多 1 位小数，去掉末尾的 `.0`（`15.0` → `15`）。
pub fn format_khz(value: f64) -> String {
  let rounded = (value * 10.0).round() / 10.0;
  if rounded.fract().abs() < 1e-9 {
    format!("{rounded:.0}")
  } else {
    format!("{rounded:.1}")
  }
}

fn leading_range(text: &'static str) -> Option<(&'static str, &'static str)> {
  let head = text.split(" MHz").next()?;
  let (start, end) = head.split_once('–')?;
  (!start.is_empty() && !end.is_empty()).then_some((start, end))
}

/// 从 [`PMR_VS_HAM`] 的「使用频段」原文里取 409 MHz 公众对讲机频段端点（`409.7500` / `409.9875`）。
pub fn pmr_band_range() -> (&'static str, &'static str) {
  PMR_VS_HAM
    .first()
    .and_then(|row| leading_range(row.1))
    .unwrap_or(("", ""))
}

/// 从 [`PMR_VS_HAM`] 的「使用频段」原文里取业余 UHF 段端点（`430` / `440`）。
pub fn ham_band_range() -> (&'static str, &'static str) {
  PMR_VS_HAM
    .first()
    .and_then(|row| leading_range(row.2))
    .unwrap_or(("", ""))
}

/// 卫星上行范围嵌在 430–440 MHz 业余段内的位置（按频率等比）：`(left, width)` 百分比，保留 1 位小数。
pub fn ham_uplink_inset() -> (String, String) {
  let (up_start, up_end) = xw2_uplink_range();
  let (ham_start, ham_end) = ham_band_range();
  let (Some(up_start), Some(up_end), Some(ham_start), Some(ham_end)) = (
    up_start.parse::<f64>().ok(),
    up_end.parse::<f64>().ok(),
    ham_start.parse::<f64>().ok(),
    ham_end.parse::<f64>().ok(),
  ) else {
    return (String::new(), String::new());
  };
  let span = ham_end - ham_start;
  if span <= 0.0 {
    return (String::new(), String::new());
  }
  let left = (up_start - ham_start) / span * 100.0;
  let width = (up_end - up_start) / span * 100.0;
  (format!("{left:.1}%"), format!("{width:.1}%"))
}

/// 从 [`PMR_VS_HAM`] 的「使用频段」原文里取信道数（`20`）。
pub fn pmr_channel_count() -> usize {
  PMR_VS_HAM
    .first()
    .and_then(|row| {
      let before = row.1.split(" 个信道").next()?;
      before.split_whitespace().last()?.parse().ok()
    })
    .unwrap_or(0)
}

/// 「设备限制」是两种设备互不替代的边界行在 [`PMR_VS_HAM`] 里的下标。
pub fn guard_row_index() -> Option<usize> {
  PMR_VS_HAM.iter().position(|row| row.0 == "设备限制")
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn transponder_ranges_match_the_source_table() {
    assert_eq!(
      xw2_downlink_range(),
      ("145.675".to_owned(), "145.990".to_owned())
    );
    assert_eq!(
      xw2_uplink_range(),
      ("435.040".to_owned(), "435.340".to_owned())
    );
    assert_eq!(
      xw2_beacon_range(),
      ("145.660".to_owned(), "145.975".to_owned())
    );
    assert_eq!(xw2_range(0), (String::new(), String::new()));
    assert_eq!(xw2_range(9), (String::new(), String::new()));
  }

  #[test]
  fn beacon_offset_is_uniform_across_the_six_satellites() {
    let offsets: Vec<f64> = (0..XW2_TRANSPONDERS.len())
      .filter_map(beacon_offset_khz)
      .collect();
    assert_eq!(offsets.len(), XW2_TRANSPONDERS.len());
    assert!(offsets.iter().all(|&khz| (khz - 15.0).abs() < f64::EPSILON));
    assert_eq!(beacon_offset_khz(0), Some(15.0));
    assert_eq!(beacon_offset_khz(XW2_TRANSPONDERS.len()), None);
    assert_eq!(format_khz(15.0), "15");
    assert_eq!(format_khz(15.5), "15.5");
  }

  #[test]
  fn frequency_and_name_splits_keep_the_original_text() {
    assert_eq!(split_frequency("145.675 MHz"), ("145.675", "MHz"));
    assert_eq!(split_frequency("435.040 MHz"), ("435.040", "MHz"));
    assert_eq!(split_frequency("裸值"), ("裸值", ""));

    assert_eq!(
      split_satellite_name("XW-2A（CAS-3A）"),
      ("XW-2A", "（CAS-3A）")
    );
    assert_eq!(
      split_satellite_name("XW-2A (CAS-3A)"),
      ("XW-2A", " (CAS-3A)")
    );
    assert_eq!(split_satellite_name("XW-2F"), ("XW-2F", ""));
    for row in XW2_TRANSPONDERS {
      for (index, cell) in [row.1, row.2, row.3].into_iter().enumerate() {
        let (value, unit) = split_frequency(cell);
        assert_eq!(unit, "MHz", "第 {index} 列缺少单位：{cell}");
        assert!(value.parse::<f64>().is_ok(), "{cell}");
      }
      let (main, sub) = split_satellite_name(row.0);
      assert!(main.starts_with("XW-2"), "主名不是卫星代号：{}", row.0);
      assert!(!sub.is_empty(), "{}", row.0);
    }
  }

  #[test]
  fn band_ranges_come_from_the_comparison_table() {
    assert_eq!(pmr_band_range(), ("409.7500", "409.9875"));
    assert_eq!(ham_band_range(), ("430", "440"));
    assert_eq!(pmr_channel_count(), 20);
    assert_eq!(ham_uplink_inset(), ("50.4%".to_owned(), "3.0%".to_owned()));
    assert_eq!(guard_row_index(), Some(4));
    assert_eq!(PMR_VS_HAM[4].0, "设备限制");
  }

  #[test]
  fn concept_and_tip_meta_match_the_source_tables() {
    assert_eq!(CHM_CONCEPT_META.len(), CHINA_HAM_CONCEPTS.len());
    assert_eq!(CHM_TIP_META.len(), CHINA_HAM_TIPS.len());
    assert_eq!(
      CHM_CONCEPT_META
        .iter()
        .filter(|meta| meta.segment == "space")
        .count(),
      2
    );
    assert_eq!(
      CHM_CONCEPT_META
        .iter()
        .filter(|meta| meta.segment == "ground")
        .count(),
      2
    );
    assert_eq!(
      CHM_CONCEPT_META.map(|meta| meta.glyph),
      ["orbit", "transponder", "pmr", "ham"]
    );
    assert_eq!(
      CHM_CONCEPT_META.map(|meta| meta.tone),
      ["blue", "blue", "green", "gold"]
    );
    assert_eq!(
      CHM_TIP_META.map(|meta| meta.tag),
      ["时效", "越界", "不可互替", "干扰"]
    );
    for meta in CHM_CONCEPT_META {
      assert!(matches!(meta.segment, "space" | "ground"));
      assert!(!meta.tone.is_empty() && !meta.glyph.is_empty());
    }
  }
}
