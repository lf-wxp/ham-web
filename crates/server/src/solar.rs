//! 太阳活动数据代理：服务端拉取 HamQSL（无浏览器 CORS 限制），解析为 JSON 供前端同源访问。
//!
//! 结果缓存 5 分钟，避免频繁请求上游，同时降低对 HamQSL 的访问压力。
//! 除通量 / A/K / 黑子 / X 射线 / HF 波段条件外，一并转发太阳风、Bz、极光与 VHF 开口；
//! 缺测、`No Report`、空串一律给空值，不编造。`fof2` / `muf` / `normalization` 不入库。

use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::response::Response;
use regex::Regex;
use serde::Serialize;

use crate::cache::JsonCache;

/// HamQSL 太阳活动数据源（N0NBH 维护）。
const HAMQSL_URL: &str = "https://www.hamqsl.com/solarxml.php";
/// 服务端缓存时长。
const CACHE_TTL: Duration = Duration::from_secs(300);
/// 上游响应体上限。
const MAX_BODY: u64 = 1 << 20;

/// 各波段传播条件。
#[derive(Serialize)]
struct BandCondition {
  band: String,
  time: String,
  condition: String,
}

/// HamQSL `calculatedvhfconditions` 里的一条现象。
#[derive(Serialize, Debug, PartialEq)]
struct VhfCondition {
  name: String,
  location: String,
  condition: String,
}

/// 返回给前端的 JSON 结构。
#[derive(Serialize)]
struct SolarPayload {
  source: &'static str,
  updated: Option<String>,
  solar_flux: Option<i32>,
  a_index: Option<i32>,
  k_index: Option<i32>,
  sunspots: Option<i32>,
  xray: Option<String>,
  conditions: Vec<BandCondition>,
  k_index_nt: Option<String>,
  helium_line: Option<f64>,
  proton_flux: Option<f64>,
  electron_flux: Option<f64>,
  /// 上游可能是 `1` 或 `10++`，保持原文。
  aurora: Option<String>,
  aurora_lat: Option<f64>,
  solar_wind: Option<f64>,
  /// ACE Bz，单位 nT，可负。
  bz: Option<f64>,
  geomag_field: Option<String>,
  signal_noise: Option<String>,
  vhf_conditions: Vec<VhfCondition>,
}

/// 提取 `<name>value</name>`。
fn tag(xml: &str, name: &str) -> Option<String> {
  let open = format!("<{name}>");
  let close = format!("</{name}>");
  let start = xml.find(&open)? + open.len();
  let end = xml[start..].find(&close)? + start;
  Some(xml[start..end].trim().to_owned())
}

/// 空串、`No Report`、`NoRpt` 视为缺测。
fn optional_text(xml: &str, name: &str) -> Option<String> {
  tag(xml, name).filter(|s| {
    let t = s.trim();
    !t.is_empty() && !t.eq_ignore_ascii_case("No Report") && !t.eq_ignore_ascii_case("NoRpt")
  })
}

fn parse_int(xml: &str, name: &str) -> Option<i32> {
  optional_text(xml, name).and_then(|s| s.trim().parse().ok())
}

fn parse_f64(xml: &str, name: &str) -> Option<f64> {
  optional_text(xml, name).and_then(|s| s.trim().parse().ok())
}

/// 解析 `<band name=".." time="..">..</band>` 序列。
fn parse_conditions(xml: &str) -> Vec<BandCondition> {
  let re =
    Regex::new(r#"<band name="([^"]+)" time="([^"]+)">([^<]+)</band>"#).expect("valid regex");
  re.captures_iter(xml)
    .map(|c| BandCondition {
      band: c[1].to_owned(),
      time: c[2].to_owned(),
      condition: c[3].to_owned(),
    })
    .collect()
}

/// 解析 `<phenomenon name=".." location="..">..</phenomenon>`。
fn parse_vhf(xml: &str) -> Vec<VhfCondition> {
  let re = Regex::new(r#"<phenomenon name="([^"]+)" location="([^"]+)">([^<]+)</phenomenon>"#)
    .expect("valid regex");
  re.captures_iter(xml)
    .map(|c| VhfCondition {
      name: c[1].to_owned(),
      location: c[2].to_owned(),
      condition: c[3].trim().to_owned(),
    })
    .collect()
}

fn parse_xml(xml: &str) -> SolarPayload {
  SolarPayload {
    source: "N0NBH / HamQSL",
    updated: optional_text(xml, "updated"),
    solar_flux: parse_int(xml, "solarflux"),
    a_index: parse_int(xml, "aindex"),
    k_index: parse_int(xml, "kindex"),
    sunspots: parse_int(xml, "sunspots"),
    xray: optional_text(xml, "xray"),
    conditions: parse_conditions(xml),
    k_index_nt: optional_text(xml, "kindexnt"),
    helium_line: parse_f64(xml, "heliumline"),
    proton_flux: parse_f64(xml, "protonflux"),
    electron_flux: parse_f64(xml, "electonflux"),
    aurora: optional_text(xml, "aurora"),
    aurora_lat: parse_f64(xml, "latdegree"),
    solar_wind: parse_f64(xml, "solarwind"),
    bz: parse_f64(xml, "magneticfield"),
    geomag_field: optional_text(xml, "geomagfield"),
    signal_noise: optional_text(xml, "signalnoise"),
    vhf_conditions: parse_vhf(xml),
  }
}

/// 拉取并解析 HamQSL（同步，在 `spawn_blocking` 中执行）。
fn fetch_and_parse() -> anyhow::Result<SolarPayload> {
  let xml = crate::util::get_text(HAMQSL_URL, MAX_BODY, None).context("fetch HamQSL failed")?;
  Ok(parse_xml(&xml))
}

/// 太阳活动缓存。
pub type Cache = JsonCache;

/// `GET /api/solar` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  cache
    .get(CACHE_TTL, fetch_and_parse, "solar data unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use super::*;

  const SAMPLE: &str = r#"
<solar><solardata>
<updated> 23 Dec 2026 0640 GMT</updated>
<solarflux>87</solarflux><aindex> 3</aindex><kindex> 0</kindex>
<kindexnt>No Report</kindexnt><xray>B2.1</xray><sunspots>16</sunspots>
<heliumline> 98.9</heliumline><protonflux>79</protonflux><electonflux>2630</electonflux>
<aurora> 1</aurora><latdegree>67.5</latdegree>
<solarwind>322.1</solarwind><magneticfield> -0.3</magneticfield>
<calculatedconditions>
<band name="80m-40m" time="day">Good</band>
<band name="20m-17m" time="night">Fair</band>
</calculatedconditions>
<calculatedvhfconditions>
<phenomenon name="vhf-aurora" location="northern_hemi">Band Closed</phenomenon>
<phenomenon name="E-Skip" location="europe">Band Closed</phenomenon>
</calculatedvhfconditions>
<geomagfield>INACTIVE</geomagfield><signalnoise>S0-S1</signalnoise>
<fof2></fof2><muf>NoRpt</muf>
</solardata></solar>"#;

  #[test]
  fn extracts_tags() {
    let xml = "<solar><solarflux>92</solarflux><aindex> 4 </aindex><xray>B3.2</xray></solar>";
    assert_eq!(tag(xml, "solarflux").as_deref(), Some("92"));
    assert_eq!(parse_int(xml, "aindex"), Some(4));
    assert_eq!(tag(xml, "xray").as_deref(), Some("B3.2"));
    assert_eq!(tag(xml, "missing"), None);
  }

  #[test]
  fn parses_band_conditions() {
    let xml = r#"<calculatedconditions><band name="80m-40m" time="day">Fair</band><band name="20m-17m" time="night">Good</band></calculatedconditions>"#;
    let conds = parse_conditions(xml);
    assert_eq!(conds.len(), 2);
    assert_eq!(conds[0].band, "80m-40m");
    assert_eq!(conds[0].time, "day");
    assert_eq!(conds[0].condition, "Fair");
  }

  #[test]
  fn parses_extended_fields_and_negative_bz() {
    let p = parse_xml(SAMPLE);
    assert_eq!(p.solar_flux, Some(87));
    assert_eq!(p.k_index_nt, None);
    assert_eq!(p.solar_wind, Some(322.1));
    assert_eq!(p.bz, Some(-0.3));
    assert_eq!(p.aurora.as_deref(), Some("1"));
    assert_eq!(p.aurora_lat, Some(67.5));
    assert_eq!(p.geomag_field.as_deref(), Some("INACTIVE"));
    assert_eq!(p.vhf_conditions.len(), 2);
    assert_eq!(p.vhf_conditions[0].name, "vhf-aurora");
    assert_eq!(p.vhf_conditions[0].condition, "Band Closed");
  }

  #[test]
  fn missing_extended_fields_stay_empty() {
    let p = parse_xml("<solar><solarflux>92</solarflux></solar>");
    assert_eq!(p.solar_wind, None);
    assert_eq!(p.bz, None);
    assert!(p.vhf_conditions.is_empty());
  }
}
