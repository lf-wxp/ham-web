//! 传播预测页共用的输入口径与接口字段。矩阵允许边输入边预览，联网预测只提交完整参数。

use serde::Deserialize;

use super::ssn_from_sfi;
use crate::grid::lat_lon_from_grid;
use crate::voacap::{HOURS_PER_DAY, Heatmap, heatmap};

/// 矩阵区分「还没输够」和「格式不对」两种提示；长度不能用来判定网格合法。
#[must_use]
pub fn grids_incomplete(tx: &str, rx: &str) -> bool {
  tx.trim().chars().count() < 4 || rx.trim().chars().count() < 4
}

/// 空白输入框暂不标错，提交时仍要求两端都是有效网格。
#[must_use]
pub fn grid_unparseable(value: &str) -> bool {
  !value.trim().is_empty() && lat_lon_from_grid(value).is_none()
}

#[must_use]
pub fn parse_month(raw: &str) -> Option<u32> {
  raw.trim().parse::<u32>().ok().map(|v| v.clamp(1, 12))
}

#[must_use]
pub fn parse_ssn(raw: &str) -> Option<f64> {
  raw
    .trim()
    .parse::<f64>()
    .ok()
    .filter(|v| v.is_finite())
    .map(|v| v.clamp(0.0, 400.0))
}

/// 数字框清空或尚未输入完时，矩阵沿用默认值，不沿用上一次输入。
#[must_use]
pub fn matrix_from_inputs(tx: &str, rx: &str, month: &str, ssn: &str) -> Option<Heatmap> {
  heatmap(
    tx,
    rx,
    parse_month(month).unwrap_or(10),
    parse_ssn(ssn).unwrap_or(100.0),
  )
}

#[derive(Debug, PartialEq, Eq)]
pub enum ForecastInputError {
  Grid,
  Number,
}

/// 只拼接解析通过的 ASCII 网格和数字；未指定 UTC 整点时省略 `hour`，与零点不同。
pub fn voacap_url(
  tx: &str,
  rx: &str,
  month: &str,
  ssn: &str,
  hour: &str,
) -> Result<String, ForecastInputError> {
  use ForecastInputError::{Grid, Number};

  lat_lon_from_grid(tx).ok_or(Grid)?;
  lat_lon_from_grid(rx).ok_or(Grid)?;
  let tx = tx.trim().to_ascii_uppercase();
  let rx = rx.trim().to_ascii_uppercase();
  let month = parse_month(month).ok_or(Number)?;
  let ssn = parse_ssn(ssn).ok_or(Number)?;
  let mut url = format!("/api/voacap?tx={tx}&rx={rx}&month={month}&ssn={ssn}");
  if !hour.is_empty() {
    let hour = hour
      .parse::<usize>()
      .ok()
      .filter(|&h| h < HOURS_PER_DAY)
      .ok_or(Number)?;
    url.push_str("&hour=");
    url.push_str(&hour.to_string());
  }
  Ok(url)
}

/// 仅接收界面使用的字段；服务端 `Prediction` 的波段名是静态引用，不能直接反序列化。
#[derive(Deserialize, Clone)]
pub struct VoacapResponse {
  pub distance_km: f64,
  pub bearing_deg: f64,
  pub fo_f2: f64,
  pub muf: f64,
  pub bands: Vec<VoacapBand>,
  local_hour: Option<f64>,
  diurnal: f64,
}

#[derive(Deserialize, Clone)]
pub struct VoacapBand {
  pub band: String,
  pub usable: bool,
  pub reliability: f64,
}

impl VoacapResponse {
  /// 路径中点的地方时、分与昼夜因子百分比。未指定时刻时不伪造地方时。
  #[must_use]
  pub fn local_time_parts(&self) -> Option<[String; 3]> {
    // 先按分钟取整再拆分，23.996 时应进位到次日 00:00。
    let minutes = (self.local_hour? * 60.0).round() as usize % (HOURS_PER_DAY * 60);
    Some([
      format!("{:02}", minutes / 60),
      format!("{:02}", minutes % 60),
      format!("{:.0}", self.diurnal * 100.0),
    ])
  }
}

/// `/api/solar`（HamQSL）返回的字段子集。
#[derive(Deserialize)]
pub struct SolarApi {
  solar_flux: Option<f64>,
  a_index: Option<f64>,
  k_index: Option<f64>,
  sunspots: Option<f64>,
}

#[derive(Clone, Copy)]
pub struct LiveSolar {
  pub sfi: f64,
  pub ssn: f64,
  pub a: Option<f64>,
  pub k: Option<f64>,
}

impl SolarApi {
  #[must_use]
  pub fn snapshot(self) -> Option<LiveSolar> {
    let sfi = self.solar_flux?;
    // 上游偶有黑子数缺失或为 0，此时用全站统一的 SFI ↔ SSN 换算兜底。
    let ssn = self
      .sunspots
      .filter(|v| *v > 0.0)
      .unwrap_or_else(|| ssn_from_sfi(sfi));
    Some(LiveSolar {
      sfi,
      ssn,
      a: self.a_index,
      k: self.k_index,
    })
  }
}

impl LiveSolar {
  /// 简化模型不含地磁扰动项，K 指数达到 4 时需提醒读者。
  #[must_use]
  pub fn geomagnetic_alert(self) -> bool {
    self.k.is_some_and(|k| k >= 4.0)
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::voacap::predict;

  #[test]
  fn incomplete_and_malformed_grids_both_block_forecasts() {
    assert!(grids_incomplete(" OM8 ", "IO91"));
    assert!(!grids_incomplete("BADX", "IO91"));
    assert!(!grid_unparseable(" "));
    assert!(!grid_unparseable(" rr99xx "));
    for grid in [
      "",
      "OM8",
      "BADX",
      "SA00",
      "AA00A",
      "AA00AY",
      "OM89&hour=1",
      "中A00",
    ] {
      assert_eq!(grid_unparseable(grid), !grid.is_empty());
      assert!(matrix_from_inputs(grid, "IO91", "10", "100").is_none());
      for (tx, rx) in [(grid, "IO91"), ("OM89", grid)] {
        assert_eq!(
          voacap_url(tx, rx, "10", "100", ""),
          Err(ForecastInputError::Grid)
        );
      }
    }
  }

  #[test]
  fn preview_defaults_do_not_silently_turn_into_requests() {
    let default = heatmap("OM89", "IO91", 10, 100.0).unwrap();
    for (month, ssn) in [
      ("", "100"),
      ("10", " "),
      ("1.5", "100"),
      ("-1", "100"),
      ("10", "abc"),
      ("10", "NaN"),
      ("10", "inf"),
      ("10", "-inf"),
      ("10", "1e999"),
    ] {
      assert_eq!(
        matrix_from_inputs(" om89 ", " io91 ", month, ssn).as_ref(),
        Some(&default)
      );
      assert_eq!(
        voacap_url("OM89", "IO91", month, ssn, ""),
        Err(ForecastInputError::Number)
      );
    }
  }

  #[test]
  fn parameters_clamp_and_midnight_is_not_the_best_window() {
    assert_eq!(parse_month("0"), Some(1));
    assert_eq!(parse_month("13"), Some(12));
    assert_eq!(parse_ssn("-5"), Some(0.0));
    assert_eq!(parse_ssn("999"), Some(400.0));
    let url = "/api/voacap?tx=OM89&rx=RR99XX&month=7&ssn=150.5";
    for (hour, suffix) in [("", ""), ("0", "&hour=0"), ("23", "&hour=23")] {
      assert_eq!(
        voacap_url(" om89 ", "rr99xx ", " 7 ", "150.5", hour),
        Ok(format!("{url}{suffix}"))
      );
    }
    for hour in ["24", "-1", "12.5", "bad"] {
      assert_eq!(
        voacap_url("OM89", "IO91", "10", "100", hour),
        Err(ForecastInputError::Number)
      );
    }
  }

  #[test]
  fn response_reads_server_prediction_and_rounds_across_midnight() {
    let prediction = predict("OM89", "IO91", 10, 100.0).unwrap();
    let mut result: VoacapResponse =
      serde_json::from_value(serde_json::to_value(&prediction).unwrap()).unwrap();
    assert_eq!(result.bands.len(), prediction.bands.len());
    assert_eq!(result.local_time_parts(), None);
    result.local_hour = Some(23.996);
    result.diurnal = 0.94;
    assert_eq!(
      result.local_time_parts(),
      Some(["00".into(), "00".into(), "94".into()])
    );
  }

  #[test]
  fn solar_snapshot_requires_flux_and_falls_back_to_converted_ssn() {
    let snapshot = |flux, spots, k| {
      SolarApi {
        solar_flux: flux,
        sunspots: spots,
        a_index: None,
        k_index: k,
      }
      .snapshot()
    };
    assert!(snapshot(None, Some(95.0), None).is_none());
    for spots in [None, Some(0.0), Some(-1.0)] {
      let live = snapshot(Some(141.0), spots, Some(4.0)).unwrap();
      assert_eq!(live.ssn, 100.0);
      assert!(live.geomagnetic_alert());
    }
    let live = snapshot(Some(141.0), Some(95.0), Some(3.9)).unwrap();
    assert_eq!(live.ssn, 95.0);
    assert!(!live.geomagnetic_alert());
  }
}
