//! `/eme` 计划器的纯计算部分：把「网格 + 频段 + 最低仰角 + 此刻」变成页面要展示的全部数字。
//!
//! 月球本身的算法与精度见 [`crate::moon`]；这里只做组装与输入校验，页面只管 DOM。
//! 放在 core 里是为了让「缺网格不硬算」「对方网格不合法」「最低仰角越界」这些分支有单测，
//! 而不是只靠 e2e 兜底。

use crate::grid::lat_lon_from_grid;
use crate::moon::{
  Observer, Phase, Topo, Window, echo_doppler_hz, phase, range_rate_km_s, topocentric, windows,
};

/// 表格与窗口扫描覆盖的总时长（小时）。
pub const SPAN_HOURS: f64 = 24.0;
/// 表格相邻两行的间隔（秒）：从「此刻」起每隔 1 小时一行，不是钟点整点。
pub const TABLE_STEP_S: f64 = 3600.0;
/// 窗口扫描的采样步长（秒）：窗口边界的分辨率就是它。
pub const WINDOW_STEP_S: f64 = 60.0;

/// 表格的一行：月球在地平线之上的一个时刻。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Row {
  pub t: f64,
  pub topo: Topo,
  /// 自己的回波多普勒（Hz）。
  pub doppler_hz: f64,
}

/// 对方网格的处理结果。
#[derive(Debug, Clone, PartialEq)]
pub enum Mutual {
  /// 没填对方网格：不算共同窗口。
  NotRequested,
  /// 填了但不是合法网格。
  InvalidGrid,
  /// 两端同时在最低仰角之上的窗口。
  Windows(Vec<Window>),
}

/// 一次计算的全部结果。
#[derive(Debug, Clone, PartialEq)]
pub struct Plan {
  pub now: f64,
  /// 读数、窗口与剖面共用计算时的门槛，避免显示与输入脱节。
  pub min_el: f64,
  pub here: Topo,
  /// 此刻的站心距离变化率（km/s，正 = 远离）。
  pub rate: f64,
  pub phase: Phase,
  pub doppler_hz: f64,
  pub rows: Vec<Row>,
  pub mine: Vec<Window>,
  pub mutual: Mutual,
}

fn observer_of(grid: &str) -> Option<Observer> {
  lat_lon_from_grid(grid).map(|(lat, lon)| Observer::at(lat, lon))
}

/// 空串和未完成的输入没有默认值，不能沿用上一次的门槛。
#[must_use]
pub fn parse_min_el(raw: &str) -> Option<f64> {
  raw
    .trim()
    .parse()
    .ok()
    .filter(|el| (-90.0..=90.0).contains(el))
}

/// 门槛按实际计算精度显示；度数符号由词条提供。
#[must_use]
pub fn degree_value(value: f64) -> String {
  if value == 0.0 {
    "0".to_owned()
  } else {
    value.to_string()
  }
}

/// 本台网格非法、最低仰角越界（须在 −90°–90°）或时刻不是有限数时为 `None`，不硬算。
/// `dx_grid` 留空表示不要共同窗口。
#[must_use]
pub fn plan(my_grid: &str, dx_grid: &str, band_mhz: u32, min_el: f64, now: f64) -> Option<Plan> {
  let my = observer_of(my_grid)?;
  if !now.is_finite() || !min_el.is_finite() || !(-90.0..=90.0).contains(&min_el) {
    return None;
  }
  let f_hz = f64::from(band_mhz) * 1.0e6;
  let rate = range_rate_km_s(now, my);
  let steps = (SPAN_HOURS * 3600.0 / TABLE_STEP_S) as usize;
  let rows = (0..=steps)
    .filter_map(|k| {
      let t = now + k as f64 * TABLE_STEP_S;
      let topo = topocentric(t, my);
      (topo.el_deg >= 0.0).then(|| Row {
        t,
        topo,
        doppler_hz: echo_doppler_hz(f_hz, range_rate_km_s(t, my)),
      })
    })
    .collect();
  let mutual = if dx_grid.trim().is_empty() {
    Mutual::NotRequested
  } else {
    observer_of(dx_grid).map_or(Mutual::InvalidGrid, |other| {
      Mutual::Windows(windows(
        my,
        Some(other),
        now,
        SPAN_HOURS,
        WINDOW_STEP_S,
        min_el,
      ))
    })
  };
  Some(Plan {
    now,
    min_el,
    here: topocentric(now, my),
    rate,
    phase: phase(now),
    doppler_hz: echo_doppler_hz(f_hz, rate),
    rows,
    mine: windows(my, None, now, SPAN_HOURS, WINDOW_STEP_S, min_el),
    mutual,
  })
}

/// 带符号的定点数，但「四舍五入后是零」时不带符号：`{:+.0}` 会把 −0.3 写成 `-0`。
#[must_use]
pub fn signed(v: f64, decimals: usize) -> String {
  let s = format!("{v:+.decimals$}");
  if s[1..].chars().all(|c| c == '0' || c == '.') {
    format!("{:.decimals$}", 0.0)
  } else {
    s
  }
}

/// Unix 秒 → UTC `MM-DD HH:MM`（向下取整到分钟）；非有限数给 `--`。
///
/// 不走浏览器的 `Date`：纯整数的民用历算法，原生环境里也能测。
#[must_use]
pub fn utc_stamp(unix_s: f64) -> String {
  if !unix_s.is_finite() {
    return "--".to_owned();
  }
  let secs = unix_s.floor() as i64;
  let (month, day) = month_day(secs.div_euclid(86_400));
  let sod = secs.rem_euclid(86_400);
  format!(
    "{month:02}-{day:02} {:02}:{:02}",
    sod / 3600,
    sod % 3600 / 60
  )
}

/// 自 1970-01-01 起的天数 → `(月, 日)`（Howard Hinnant 的 civil_from_days）。
fn month_day(days: i64) -> (i64, i64) {
  // 只要月和日，用不到纪元（年份）部分。
  let z = days + 719_468;
  let doe = z.rem_euclid(146_097);
  let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
  let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
  let mp = (5 * doy + 2) / 153;
  let day = doy - (153 * mp + 2) / 5 + 1;
  let month = if mp < 10 { mp + 3 } else { mp - 9 };
  (month, day)
}

/// 仰角剖面的横轴跨度（分钟）：从此刻起未来 24 小时。
pub const PROFILE_SPAN_MIN: f64 = 1440.0;
/// 仰角剖面 SVG 的设计 viewBox 宽高（只画几何，文字都在 HTML 里）。
pub const PROFILE_VIEW_WIDTH: f64 = 1000.0;
pub const PROFILE_VIEW_HEIGHT: f64 = 132.0;

const PROFILE_LEFT: f64 = 40.0;
const PROFILE_RIGHT: f64 = 980.0;
/// 剖面绘图区上沿的 y（90° 对应位置）。
pub const PROFILE_TOP: f64 = 12.0;
/// 剖面绘图区下沿的 y（0° 基线、窗口阴影底边与底刻线起点）。
pub const PROFILE_BOTTOM: f64 = 112.0;

/// 剖面横坐标：把距此刻的分钟数（超出 24 小时的部分夹到两端）映射到 40–980。
#[must_use]
pub fn profile_x(minute: f64) -> f64 {
  let m = if minute.is_finite() { minute } else { 0.0 };
  PROFILE_LEFT
    + (m.clamp(0.0, PROFILE_SPAN_MIN) / PROFILE_SPAN_MIN) * (PROFILE_RIGHT - PROFILE_LEFT)
}

/// 剖面纵坐标：把仰角（夹到 0–90°）映射到 112–12（0° 在底、90° 在顶）。
#[must_use]
pub fn profile_y(el_deg: f64) -> f64 {
  let el = if el_deg.is_finite() { el_deg } else { 0.0 };
  PROFILE_BOTTOM - (el.clamp(0.0, 90.0) / 90.0) * (PROFILE_BOTTOM - PROFILE_TOP)
}

/// 仰角剖面的几何：窗口阴影、门槛虚线、只连地平线之上整点的曲线、峰值点与三根底刻线。
/// 窗口阴影逐段保留，不能把中间不可用的时段合并进来。
#[derive(Debug, Clone, PartialEq)]
pub struct ProfileShape {
  /// 每段窗口的 `(左端 x, 宽度)`（viewBox 坐标）。
  pub windows: Vec<(f64, f64)>,
  /// 最低仰角门槛虚线的 y（门槛在 0–90° 之外时为 `None`，不画到图外）。
  pub threshold_y: Option<f64>,
  /// 曲线路径；没有地平线之上的整点时空串。
  pub curve: String,
  /// 底刻线路径（0 点、最后一个整点、24 小时）。
  pub stems: String,
  /// 峰值点 `(x, y)`（并列最高取最早一个）。
  pub peak: Option<(f64, f64)>,
}

/// 由计划结果与最低仰角门槛派生仰角剖面。只重排 `rows` 与 `mine` 的几何，不新增读数。
#[must_use]
pub fn profile_shape(plan: &Plan) -> ProfileShape {
  let points: Vec<(f64, f64)> = plan
    .rows
    .iter()
    .map(|r| ((r.t - plan.now) / 60.0, r.topo.el_deg))
    .collect();
  let curve = points
    .iter()
    .enumerate()
    .map(|(index, (minute, el))| {
      // rows 已滤掉地平线下的时刻，月升后的第一点必须另起一段。
      let cmd = if index == 0 || minute - points[index - 1].0 > TABLE_STEP_S / 60.0 {
        "M"
      } else {
        "L"
      };
      format!("{cmd}{:.1} {:.1}", profile_x(*minute), profile_y(*el))
    })
    .collect::<Vec<_>>()
    .join(" ");

  let mut peak: Option<(f64, f64)> = None;
  for (minute, el) in &points {
    if peak.is_none_or(|(_, y)| profile_y(*el) < y) {
      peak = Some((profile_x(*minute), profile_y(*el)));
    }
  }

  let windows = plan
    .mine
    .iter()
    .filter_map(|w| {
      let (start, end) = window_minutes(w.start_unix, w.end_unix, plan.now)?;
      let x = profile_x(start);
      Some((x, profile_x(end) - x))
    })
    .collect();
  let threshold_y = (0.0..=90.0)
    .contains(&plan.min_el)
    .then(|| profile_y(plan.min_el));

  let mut stem_points = vec![0.0];
  if let Some((minute, _)) = points.last()
    && *minute > 0.0
    && *minute < PROFILE_SPAN_MIN
  {
    stem_points.push(*minute);
  }
  stem_points.push(PROFILE_SPAN_MIN);
  let stems = stem_points
    .iter()
    .map(|minute| format!("M{:.1} {PROFILE_BOTTOM}v4", profile_x(*minute)))
    .collect::<Vec<_>>()
    .join(" ");

  ProfileShape {
    windows,
    threshold_y,
    curve,
    stems,
    peak,
  }
}

/// 「几点之后月球落到地平线以下」的分钟位置：最后一个地平线之上的整点之后还有下一个整点采样时才有；
/// 24 小时都在地平线之上（最后一行落在 24 小时处）则为 `None`。
#[must_use]
pub fn profile_fall_minute(plan: &Plan) -> Option<f64> {
  let last = plan.rows.last()?;
  let minute = (last.t - plan.now) / 60.0;
  (minute + TABLE_STEP_S / 60.0 <= PROFILE_SPAN_MIN).then_some(minute)
}

/// 窗口条在 24 小时轴上的位置：返回 `(起点百分比, 宽度百分比)`，起止都夹在 0–100%。
/// 窗口完全落在查询区间之外或数据非法时为 `None`。
#[must_use]
pub fn window_bar(start_unix: f64, end_unix: f64, now: f64) -> Option<(f64, f64)> {
  let (start, end) = window_minutes(start_unix, end_unix, now)?;
  Some((
    start / PROFILE_SPAN_MIN * 100.0,
    (end - start) / PROFILE_SPAN_MIN * 100.0,
  ))
}

fn window_minutes(start_unix: f64, end_unix: f64, now: f64) -> Option<(f64, f64)> {
  if ![start_unix, end_unix, now].iter().all(|v| v.is_finite()) {
    return None;
  }
  let start = ((start_unix - now) / 60.0).clamp(0.0, PROFILE_SPAN_MIN);
  let end = ((end_unix - now) / 60.0).clamp(0.0, PROFILE_SPAN_MIN);
  (end > start).then_some((start, end))
}

/// Unix 秒 → UTC `HH:MM`（向下取整到分钟）；非有限数给 `--:--`。
#[must_use]
pub fn clock_hhmm(unix_s: f64) -> String {
  if !unix_s.is_finite() {
    return "--:--".to_owned();
  }
  let secs = unix_s.floor() as i64;
  let sod = secs.rem_euclid(86_400);
  format!("{:02}:{:02}", sod / 3600, sod % 3600 / 60)
}

#[cfg(test)]
mod tests {
  use super::*;

  /// 2026-11-10 00:00 UTC。
  const T0: f64 = 1_794_268_800.0;

  #[test]
  fn utc_stamp_formats_known_instants() {
    assert_eq!(utc_stamp(T0), "11-10 00:00");
    assert_eq!(
      utc_stamp(T0 + 8.0 * 3600.0 + 31.0 * 60.0 + 59.9),
      "11-10 08:31"
    );
    assert_eq!(utc_stamp(0.0), "01-01 00:00");
    // 闰日与跨年：2024-02-29 12:34:56 / 1999-12-31 23:59:59。
    assert_eq!(utc_stamp(1_709_210_096.0), "02-29 12:34");
    assert_eq!(utc_stamp(946_684_799.0), "12-31 23:59");
    // 1970 年之前向下取整，而不是向零取整。
    assert_eq!(utc_stamp(-1.0), "12-31 23:59");
    assert_eq!(utc_stamp(f64::NAN), "--");
  }

  #[test]
  fn signed_never_prints_negative_zero() {
    assert_eq!(signed(-0.3, 0), "0");
    assert_eq!(signed(0.4, 0), "0");
    assert_eq!(signed(-0.004, 2), "0.00");
    assert_eq!(signed(244.7, 0), "+245");
    assert_eq!(signed(-259.69, 0), "-260");
    assert_eq!(signed(-0.2547, 3), "-0.255");
  }

  #[test]
  fn plan_refuses_to_guess_when_the_inputs_are_unusable() {
    assert!(plan("", "", 144, 5.0, T0).is_none(), "缺本台网格");
    assert!(plan("ZZ99", "", 144, 5.0, T0).is_none(), "本台网格不合法");
    for bad in [-90.1, 90.1, f64::NAN, f64::INFINITY] {
      assert!(plan("OM89", "", 144, bad, T0).is_none(), "最低仰角 {bad}");
    }
    assert!(plan("OM89", "", 144, 5.0, f64::NAN).is_none());
    // 边界值本身合法。
    assert!(plan("OM89", "", 144, -90.0, T0).is_some());
    assert!(plan("OM89", "", 144, 90.0, T0).is_some());
  }

  /// 数值与 `e2e/tests/eme_planner.spec.ts` 里的 Horizons 参照一致（OM89，2026-11-10 00:00 UTC 起）。
  #[test]
  fn plan_lists_only_the_hours_when_the_moon_is_up() {
    let p = plan("OM89", "", 144, 5.0, T0).unwrap();
    assert_eq!(p.rows.len(), 10, "0–9 时月球在地平线之上");
    assert_eq!(p.rows[0].t, T0);
    assert!(p.rows.windows(2).all(|w| w[1].t - w[0].t == TABLE_STEP_S));
    assert!(p.rows.iter().all(|r| r.topo.el_deg >= 0.0));
    assert!((p.here.el_deg - 0.81).abs() < 0.25);
    assert_eq!(p.mutual, Mutual::NotRequested);
    // 同一时刻的多普勒与表格第一行一致；频段翻 9 倍，多普勒也翻 9 倍。
    assert!((p.doppler_hz - p.rows[0].doppler_hz).abs() < 1e-9);
    let p1296 = plan("OM89", "", 1296, 5.0, T0).unwrap();
    assert!((p1296.doppler_hz / p.doppler_hz - 9.0).abs() < 1e-9);
  }

  #[test]
  fn plan_windows_match_horizons_and_mutual_follows_the_dx_grid() {
    let p = plan("OM89", "", 144, 5.0, T0).unwrap();
    assert_eq!(p.mine.len(), 1);
    let w = p.mine[0];
    // Horizons 1 分钟序列：00:28–08:31（≥ 5°），容差 2 分钟。
    assert!((w.start_unix - (T0 + 28.0 * 60.0)).abs() <= 120.0);
    assert!((w.end_unix - (T0 + 511.0 * 60.0)).abs() <= 120.0);
    assert!(!w.clipped_start && !w.clipped_end);

    let both = plan("OM89", "QF56", 144, 5.0, T0).unwrap();
    let Mutual::Windows(list) = &both.mutual else {
      panic!("应有共同窗口：{:?}", both.mutual);
    };
    assert_eq!(list.len(), 1);
    assert!((list[0].start_unix - w.start_unix).abs() <= 120.0);

    assert_eq!(
      plan("OM89", "ZZ99", 144, 5.0, T0).unwrap().mutual,
      Mutual::InvalidGrid
    );
    assert_eq!(
      plan("OM89", "  ", 144, 5.0, T0).unwrap().mutual,
      Mutual::NotRequested
    );
    // 对方网格前后空白不影响。
    assert!(matches!(
      plan("OM89", " QF56 ", 144, 5.0, T0).unwrap().mutual,
      Mutual::Windows(_)
    ));
  }

  #[test]
  fn a_threshold_above_the_moons_peak_gives_no_windows() {
    let p = plan("OM89", "QF56", 144, 60.0, T0).unwrap();
    assert!(p.mine.is_empty());
    assert_eq!(p.mutual, Mutual::Windows(Vec::new()));
  }

  #[test]
  fn elevation_input_rejects_missing_or_invalid_thresholds_and_preserves_decimals() {
    for raw in ["", " ", "-", "NaN", "inf", "-90.1", "90.1"] {
      assert_eq!(parse_min_el(raw), None);
    }
    for raw in ["-90", "5", "7.5", "7.55", "90"] {
      assert_eq!(degree_value(parse_min_el(raw).unwrap()), raw);
    }
    assert_eq!(degree_value(parse_min_el(" -0 ").unwrap()), "0");
  }

  #[test]
  fn profile_geometry_follows_rows_and_windows() {
    assert_eq!(PROFILE_VIEW_WIDTH, 1000.0);
    assert_eq!(PROFILE_VIEW_HEIGHT, 132.0);
    const { assert!(PROFILE_BOTTOM > PROFILE_TOP) };
    let p = plan("OM89", "", 144, 5.0, T0).unwrap();
    let shape = profile_shape(&p);
    let start_min = (p.mine[0].start_unix - T0) / 60.0;
    let end_min = (p.mine[0].end_unix - T0) / 60.0;
    assert!((start_min - 28.0).abs() <= 2.0);
    assert!((end_min - 511.0).abs() <= 2.0);
    let x = profile_x(start_min);
    assert_eq!(shape.windows, vec![(x, profile_x(end_min) - x)]);
    assert_eq!(shape.threshold_y, Some(profile_y(5.0)));
    let first = format!(
      "M{:.1} {:.1}",
      profile_x(0.0),
      profile_y(p.rows[0].topo.el_deg)
    );
    assert!(shape.curve.starts_with(&first), "{}", shape.curve);
    assert_eq!(shape.curve.matches("L").count(), p.rows.len() - 1);
    let (px, py) = shape.peak.unwrap();
    assert!((px - profile_x(240.0)).abs() < 1e-9);
    assert!((py - profile_y(24.76)).abs() < 0.1);
    assert!(shape.stems.contains("M40.0 112v4"));
    assert_eq!(profile_fall_minute(&p), Some(540.0));
    assert_eq!(clock_hhmm(T0 + 540.0 * 60.0), "09:00");
    assert_eq!(clock_hhmm(T0 + 28.0 * 60.0), "00:28");
    assert_eq!(clock_hhmm(f64::NAN), "--:--");
    assert_eq!(profile_x(-10.0), profile_x(0.0));
    assert_eq!(profile_x(2000.0), profile_x(1440.0));
    assert_eq!(profile_y(-5.0), profile_y(0.0));
    assert_eq!(profile_y(95.0), profile_y(90.0));

    let high = profile_shape(&plan("OM89", "", 144, 60.0, T0).unwrap());
    assert!(high.threshold_y.is_some());
    assert!(high.windows.is_empty());
    let negative = profile_shape(&plan("OM89", "", 144, -5.0, T0).unwrap());
    assert_eq!(negative.threshold_y, None);
  }

  #[test]
  fn profile_preserves_the_gap_between_moonset_and_the_next_moonrise() {
    let p = plan("OM89", "", 144, 5.0, T0 + 4.0 * TABLE_STEP_S).unwrap();
    let shape = profile_shape(&p);
    assert_eq!(shape.windows.len(), 2);
    let (x, width) = shape.windows[0];
    assert_eq!(x, profile_x(0.0));
    assert_eq!(x + width, profile_x(271.0));
    assert_eq!(shape.windows[1].0, profile_x(1292.0));
    assert_eq!(shape.curve.matches('M').count(), 2);
    assert!(shape.curve.contains(&format!("M{:.1} ", profile_x(1260.0))));
  }

  #[test]
  fn profile_extremes_handle_empty_and_full_spans() {
    let mut p = plan("OM89", "", 144, 5.0, T0).unwrap();
    let start_min = (p.mine[0].start_unix - T0) / 60.0;
    p.rows.clear();
    let empty = profile_shape(&p);
    assert!(empty.curve.is_empty());
    assert!(empty.peak.is_none());
    assert_eq!(profile_fall_minute(&p), None);
    assert_eq!(empty.windows[0].0, profile_x(start_min));

    let mut full = plan("OM89", "", 144, 5.0, T0).unwrap();
    let last = full.rows.last().copied().unwrap();
    full.rows = (0..=24)
      .map(|k| Row {
        t: T0 + k as f64 * TABLE_STEP_S,
        ..last
      })
      .collect();
    assert_eq!(profile_fall_minute(&full), None);
  }

  #[test]
  fn window_bars_clamp_to_the_span() {
    let (from, width) = window_bar(T0 + 28.0 * 60.0, T0 + 511.0 * 60.0, T0).unwrap();
    assert!((from - 28.0 / 1440.0 * 100.0).abs() < 1e-9);
    assert!((width - (511.0 - 28.0) / 1440.0 * 100.0).abs() < 1e-9);
    let (from, width) = window_bar(T0 - 600.0 * 60.0, T0 + 600.0 * 60.0, T0).unwrap();
    assert_eq!((from, width), (0.0, 600.0 / 1440.0 * 100.0));
    let (from, width) = window_bar(T0, T0 + 100_000.0, T0).unwrap();
    assert_eq!((from, width), (0.0, 100.0));
    assert_eq!(window_bar(T0 + 120.0 * 60.0, T0, T0), None);
    assert_eq!(window_bar(f64::NAN, T0, T0), None);
  }
}
