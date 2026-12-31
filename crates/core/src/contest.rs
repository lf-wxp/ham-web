//! 竞赛录入：常见竞赛的交换格式、查重、记分（自报分数）与 Cabrillo 3.0 导出。
//!
//! 记分按 DX 一方（中国台站）的视角简化实现，最终成绩以主办方核对为准。

use std::collections::HashSet;
use std::fmt::Write as _;

use serde::{Deserialize, Serialize};

use crate::dxcc::{Entity, lookup};
use crate::logbook::LogEntry;
use crate::study_plan::{day_number, format_day};

/// 交换内容。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Exch {
  /// CQ 分区（1–40）。
  CqZone,
  /// 通联序号。
  Serial,
  /// 发射功率（ARRL DX 中 DX 方发送）。
  Power,
  /// 美国州 / 加拿大省（ARRL DX 中 W/VE 方发送）。
  StateProvince,
  /// 任意文本。
  Free,
}

impl Exch {
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::CqZone => "CQ 分区",
      Self::Serial => "序号",
      Self::Power => "功率",
      Self::StateProvince => "州 / 省",
      Self::Free => "交换",
    }
  }

  #[must_use]
  pub const fn placeholder(self) -> &'static str {
    match self {
      Self::CqZone => "24",
      Self::Serial => "001",
      Self::Power => "100",
      Self::StateProvince => "CA",
      Self::Free => "",
    }
  }
}

/// 记分规则。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Scoring {
  /// CQ WW：同实体 0 分、同洲 1 分（北美之间 2 分）、跨洲 3 分；乘数 = 各波段分区数 + 各波段实体数。
  CqWw,
  /// CQ WPX：跨洲 3 分（160/80/40m 6 分）、同洲异国 1 分（低波段 2 分）、同国 1 分；乘数 = 不同前缀数。
  Wpx,
  /// ARRL DX（DX 方）：只有与 W/VE 的通联计分，每个 3 分；乘数 = 各波段州 / 省数。
  ArrlDx,
  /// 每个通联 1 分，无乘数。
  Simple,
  /// 每个通联 1 分、乘数 = 各波段 DXCC 实体数（All Asian、WAE 等）。
  DxccPerBand,
  /// 每个通联 1 分、乘数 = 各波段 CQ 分区数（JIDX、俄罗斯 DX 等简化）。
  ZoneMults,
}

/// 一个竞赛。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ContestDef {
  /// Cabrillo `CONTEST` 值，同时写入日志的 `CONTEST_ID`。
  pub id: &'static str,
  pub name: &'static str,
  /// 限定模式（`CW` / `SSB`），`None` 为混合。
  pub mode: Option<&'static str>,
  pub sent: Exch,
  pub rcvd: Exch,
  pub scoring: Scoring,
}

pub const CONTESTS: &[ContestDef] = &[
  ContestDef {
    id: "CQ-WW-CW",
    name: "CQ WW DX CW",
    mode: Some("CW"),
    sent: Exch::CqZone,
    rcvd: Exch::CqZone,
    scoring: Scoring::CqWw,
  },
  ContestDef {
    id: "CQ-WW-SSB",
    name: "CQ WW DX SSB",
    mode: Some("SSB"),
    sent: Exch::CqZone,
    rcvd: Exch::CqZone,
    scoring: Scoring::CqWw,
  },
  ContestDef {
    id: "CQ-WPX-CW",
    name: "CQ WPX CW",
    mode: Some("CW"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::Wpx,
  },
  ContestDef {
    id: "CQ-WPX-SSB",
    name: "CQ WPX SSB",
    mode: Some("SSB"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::Wpx,
  },
  ContestDef {
    id: "ARRL-DX-CW",
    name: "ARRL International DX CW",
    mode: Some("CW"),
    sent: Exch::Power,
    rcvd: Exch::StateProvince,
    scoring: Scoring::ArrlDx,
  },
  ContestDef {
    id: "ARRL-DX-SSB",
    name: "ARRL International DX SSB",
    mode: Some("SSB"),
    sent: Exch::Power,
    rcvd: Exch::StateProvince,
    scoring: Scoring::ArrlDx,
  },
  ContestDef {
    id: "OTHER",
    name: "其他竞赛（序号交换）",
    mode: None,
    sent: Exch::Serial,
    rcvd: Exch::Free,
    scoring: Scoring::Simple,
  },
  ContestDef {
    id: "ALL-ASIAN-CW",
    name: "All Asian DX CW",
    mode: Some("CW"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::DxccPerBand,
  },
  ContestDef {
    id: "ALL-ASIAN-SSB",
    name: "All Asian DX SSB",
    mode: Some("SSB"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::DxccPerBand,
  },
  ContestDef {
    id: "JIDX-CW",
    name: "JIDX CW",
    mode: Some("CW"),
    sent: Exch::CqZone,
    rcvd: Exch::Free,
    scoring: Scoring::ZoneMults,
  },
  ContestDef {
    id: "JIDX-SSB",
    name: "JIDX SSB",
    mode: Some("SSB"),
    sent: Exch::CqZone,
    rcvd: Exch::Free,
    scoring: Scoring::ZoneMults,
  },
  ContestDef {
    id: "WAE-CW",
    name: "WAE DX CW",
    mode: Some("CW"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::DxccPerBand,
  },
  ContestDef {
    id: "WAE-SSB",
    name: "WAE DX SSB",
    mode: Some("SSB"),
    sent: Exch::Serial,
    rcvd: Exch::Serial,
    scoring: Scoring::DxccPerBand,
  },
  ContestDef {
    id: "IARU-HF",
    name: "IARU HF 锦标赛",
    mode: None,
    sent: Exch::Free,
    rcvd: Exch::Free,
    scoring: Scoring::ZoneMults,
  },
  ContestDef {
    id: "RUSSIAN-DX",
    name: "俄罗斯 DX",
    mode: None,
    sent: Exch::Serial,
    rcvd: Exch::CqZone,
    scoring: Scoring::ZoneMults,
  },
];

/// 按 ID 查找竞赛。
#[must_use]
pub fn contest(id: &str) -> Option<&'static ContestDef> {
  CONTESTS.iter().find(|c| c.id == id)
}

/// 模式大类：`CW` / `PH` / `DG`（也是 Cabrillo 的模式代码，RTTY 为 `RY`）。
#[must_use]
pub fn mode_code(mode: &str) -> &'static str {
  match mode.trim().to_ascii_uppercase().as_str() {
    "CW" => "CW",
    "SSB" | "AM" | "FM" | "USB" | "LSB" => "PH",
    "RTTY" => "RY",
    _ => "DG",
  }
}

/// Cabrillo 身份代码：FM 有独立代码，不与计分用的话音大类混淆。
#[must_use]
pub fn cabrillo_mode(mode: &str) -> &'static str {
  if mode.trim().eq_ignore_ascii_case("FM") {
    "FM"
  } else {
    mode_code(mode)
  }
}

/// 场次范围与台站判定；旧存档的空上界／零台站保留兼容语义。
#[must_use]
pub fn session_contains(
  e: &LogEntry,
  id: &str,
  station_id: u64,
  stations: &crate::station::StationBook,
  start: &str,
  end: &str,
) -> bool {
  let stamp = e.minutes_on().map(crate::logbook::stamp).map_or_else(
    || format!("{} {}", e.date, e.time),
    |(d, h)| format!("{d} {h}"),
  );
  e.contest_id == id
    && (station_id == 0 || stations.of_entry(e).id == station_id)
    && stamp.as_str() >= start
    && (end.is_empty() || stamp.as_str() < end)
}

/// 当前竞赛场次（`localStorage` 的 `contest-session`）。
///
/// 放在 core 是因为账号同步的服务端要把它存进数据库表，前后端必须是同一份定义。
/// 没有 `Default`：新场次的开始时间要读时钟，core 不读时钟，由页面用 [`ContestSession::starting`] 构造。
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ContestSession {
  pub contest_id: String,
  /// 本场开始时间（UTC，`YYYY-MM-DD HH:MM`），之前的同名竞赛通联不计入。
  pub start: String,
  /// 导入快照的结束上界（不含）；空值兼容未限定结束时间的旧场次。
  #[serde(default)]
  pub end: String,
  #[serde(default)]
  pub station_id: u64,
  /// 我发出的固定交换（CQ 分区 / 功率），序号类交换自动递增。
  pub my_exch: String,
  pub freq: String,
  pub mode: String,
  #[serde(default)]
  pub power: String,
  /// 赛前目标 QSO 数；0 = 未设。
  #[serde(default)]
  pub target_qsos: u32,
  /// 计划比赛时长（分钟）；0 = 未设。
  #[serde(default)]
  pub planned_minutes: u32,
}

impl ContestSession {
  /// 新场次：第一个竞赛、从 `start` 开始，其余取默认。
  #[must_use]
  pub fn starting(start: String) -> Self {
    Self {
      contest_id: CONTESTS[0].id.to_owned(),
      start,
      end: String::new(),
      station_id: 0,
      my_exch: String::new(),
      freq: "14.025".to_owned(),
      mode: "CW".to_owned(),
      power: "LOW".to_owned(),
      target_qsos: 0,
      planned_minutes: 0,
    }
  }

  /// 竞赛定义；id 认不出来时回落到第一个。
  #[must_use]
  pub fn def(&self) -> &'static ContestDef {
    contest(&self.contest_id).unwrap_or(&CONTESTS[0])
  }

  /// 竞赛限定了模式就用它，否则用场次里填的。
  #[must_use]
  pub fn mode(&self) -> String {
    match self.def().mode {
      Some(m) => m.to_owned(),
      None => self.mode.clone(),
    }
  }

  /// 这条通联是否属于本场。
  #[must_use]
  pub fn includes(&self, e: &LogEntry, stations: &crate::station::StationBook) -> bool {
    session_contains(
      e,
      &self.contest_id,
      self.station_id,
      stations,
      &self.start,
      &self.end,
    )
  }
}

/// 下一发送序号：迁移来的部分日志未必从 001 开始。
#[must_use]
pub fn next_serial(entries: &[LogEntry]) -> u64 {
  entries
    .iter()
    .filter_map(|e| e.stx.trim().parse::<u64>().ok())
    .max()
    .unwrap_or(entries.len() as u64)
    .saturating_add(1)
}

/// 显式续录只扩展最近一天内的导入快照；历史场次必须先开新场，不能默默跨年。
#[must_use]
pub fn continuation_end(end: &str, now: i64) -> Option<String> {
  if end.is_empty() {
    return Some(String::new());
  }
  let (date, time) = end.split_once(' ')?;
  let last = crate::logbook::minutes_of(date, time)?;
  if now < last {
    return Some(end.to_owned());
  }
  if now.checked_sub(last)? > 1440 {
    return None;
  }
  let (date, time) = crate::logbook::stamp(now.checked_add(1)?);
  Some(format!("{date} {time}"))
}

/// 默认信号报告：CW / 数字 599，话音 59。
#[must_use]
pub fn default_rst(mode: &str) -> &'static str {
  if mode_code(mode) == "PH" { "59" } else { "599" }
}

/// CQ WPX 前缀：呼号主体中到最后一个数字为止的部分；没有数字时取前两个字母加 `0`。
/// `W1AW/3` → `W3`，`PA/W1AW` → `PA0`，`/P`、`/MM` 等后缀忽略。
#[must_use]
pub fn wpx_prefix(call: &str) -> Option<String> {
  let call = call.trim().to_ascii_uppercase();
  let parts: Vec<&str> = call.split('/').filter(|p| !p.is_empty()).collect();
  let ignored = ["P", "M", "MM", "AM", "QRP", "A", "LH"];
  let named: Vec<&str> = parts
    .iter()
    .copied()
    .filter(|p| !ignored.contains(p) && !(p.len() == 1 && p.chars().all(|c| c.is_ascii_digit())))
    .collect();
  // 两段时较短的一段是前缀标识（等长时取前面那段，如 `VP2E/W1AW`）
  let (base, designator) = match named.as_slice() {
    [] => return None,
    [one] => (*one, None),
    [a, b, ..] if a.len() <= b.len() => (*b, Some(*a)),
    [a, b, ..] => (*a, Some(*b)),
  };
  let lead = |s: &str| -> String {
    match s.rfind(|c: char| c.is_ascii_digit()) {
      Some(i) if i > 0 || s.len() == 1 => s[..=i].to_owned(),
      Some(_) | None => format!("{}0", s.get(..2.min(s.len())).unwrap_or(s)),
    }
  };
  // 单个数字后缀：换区
  if let Some(d) = parts
    .iter()
    .find(|p| p.len() == 1 && p.chars().all(|c| c.is_ascii_digit()))
  {
    let p = lead(base);
    return Some(format!(
      "{}{d}",
      p.trim_end_matches(|c: char| c.is_ascii_digit())
    ));
  }
  Some(lead(designator.unwrap_or(base)))
}

/// 同一竞赛里判断重复的 key：呼号 + 波段（混合模式竞赛再加模式大类）。
fn dupe_key(def: &ContestDef, e: &LogEntry) -> String {
  let mode = if def.mode.is_none() {
    mode_code(&e.mode)
  } else {
    ""
  };
  format!(
    "{}|{}|{mode}",
    e.callsign.trim().to_ascii_uppercase(),
    e.band_label()
  )
}

/// 是否与已录入的通联重复。
#[must_use]
pub fn is_dupe(def: &ContestDef, entries: &[LogEntry], candidate: &LogEntry) -> bool {
  let key = dupe_key(def, candidate);
  entries
    .iter()
    .filter(|e| e.id != candidate.id)
    .any(|e| dupe_key(def, e) == key)
}

/// 自报分数。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Score {
  /// 有效通联（不含重复）。
  pub qsos: u32,
  pub dupes: u32,
  pub points: u32,
  pub mults: u32,
  /// 总分：有乘数的竞赛为点数 × 乘数，否则为点数。
  pub total: u32,
}

fn low_band(band: &str) -> bool {
  matches!(band, "160m" | "80m" | "40m")
}

/// 美国 / 加拿大（ARRL DX 计分对象）。
fn is_w_ve(e: Option<&Entity>) -> bool {
  e.is_some_and(|e| matches!(e.dxcc, 291 | 1))
}

/// 乘数的种类。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum MultKind {
  /// CQ 分区。
  Zone,
  /// DXCC 实体（`value` 是 DXCC 编号）。
  Entity,
  /// 呼号前缀（WPX）。
  Prefix,
  /// 美国州 / 加拿大省（ARRL DX）。
  State,
}

/// 一个乘数：同一个 `(kind, band, value)` 只算一次。
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Mult {
  pub kind: MultKind,
  /// 按波段计的乘数带波段（`20m`）；与波段无关的（WPX 前缀）为 `None`。
  pub band: Option<String>,
  pub value: String,
}

impl Mult {
  fn per_band(kind: MultKind, band: &str, value: impl Into<String>) -> Self {
    Self {
      kind,
      band: Some(band.to_owned()),
      value: value.into(),
    }
  }
}

/// 日志里日期和时间都是文本，先缓存排序键，避免在比较器里反复解析。
fn sorted_qsos<'a>(entries: impl Iterator<Item = &'a LogEntry>) -> Vec<&'a LogEntry> {
  let mut sorted: Vec<_> = entries.collect();
  sorted.sort_by_cached_key(|e| (e.minutes_on().unwrap_or(i64::MAX), e.id));
  sorted
}

/// 计分和赛后分析只认最早的一条，导出时仍要保留全部重复行。
fn unique_qsos<'a>(
  def: &ContestDef,
  sorted: &[&'a LogEntry],
) -> impl Iterator<Item = &'a LogEntry> {
  let mut seen = HashSet::new();
  sorted
    .iter()
    .copied()
    .filter(move |e| seen.insert(dupe_key(def, e)))
}

/// 按时间排序并剔除重复通联：返回（有效通联，重复数）。
pub(crate) fn valid_qsos<'a>(
  def: &ContestDef,
  entries: &'a [LogEntry],
) -> (Vec<&'a LogEntry>, u32) {
  let sorted = sorted_qsos(entries.iter());
  let valid: Vec<_> = unique_qsos(def, &sorted).collect();
  let dupes = (sorted.len() - valid.len()) as u32;
  (valid, dupes)
}

/// 一条（非重复）通联的得分，以及它「带来」的乘数。
pub(crate) fn qso_value(def: &ContestDef, me: Option<&Entity>, e: &LogEntry) -> (u32, Vec<Mult>) {
  let them = e.entity();
  let band = e.band_label();
  let same_entity = matches!((me, them), (Some(a), Some(b)) if a.dxcc == b.dxcc);
  let same_cont = matches!((me, them), (Some(a), Some(b)) if a.continent == b.continent);
  let zone = || {
    e.srx
      .trim()
      .parse::<u8>()
      .ok()
      .filter(|z| (1..=40).contains(z))
      .or_else(|| e.cq_zone())
  };
  let mut mults = Vec::new();
  let points = match def.scoring {
    Scoring::CqWw => {
      let points = if same_entity {
        0
      } else if same_cont {
        if me.is_some_and(|m| m.continent == "NA") {
          2
        } else {
          1
        }
      } else if them.is_some() {
        3
      } else {
        0
      };
      if let Some(z) = zone() {
        mults.push(Mult::per_band(MultKind::Zone, &band, z.to_string()));
      }
      if let Some(t) = them {
        mults.push(Mult::per_band(MultKind::Entity, &band, t.dxcc.to_string()));
      }
      points
    }
    Scoring::Wpx => {
      let low = low_band(&band);
      let points = if them.is_none() {
        0
      } else if !same_cont {
        if low { 6 } else { 3 }
      } else if !same_entity && low {
        2
      } else {
        1
      };
      if let Some(p) = wpx_prefix(&e.callsign) {
        mults.push(Mult {
          kind: MultKind::Prefix,
          band: None,
          value: p,
        });
      }
      points
    }
    Scoring::ArrlDx => {
      if is_w_ve(them) {
        let sp = e.srx.trim().to_ascii_uppercase();
        if !sp.is_empty() {
          mults.push(Mult::per_band(MultKind::State, &band, sp));
        }
        3
      } else {
        0
      }
    }
    Scoring::Simple => 1,
    Scoring::DxccPerBand => {
      if let Some(t) = them {
        mults.push(Mult::per_band(MultKind::Entity, &band, t.dxcc.to_string()));
      }
      u32::from(them.is_some())
    }
    Scoring::ZoneMults => {
      if let Some(z) = zone() {
        mults.push(Mult::per_band(MultKind::Zone, &band, z.to_string()));
      }
      u32::from(them.is_some())
    }
  };
  (points, mults)
}

/// 计算自报分数（按时间顺序，重复通联不计分）。`my_call` 为本台呼号。
#[must_use]
pub fn score(def: &ContestDef, entries: &[LogEntry], my_call: &str) -> Score {
  score_sorted(def, &sorted_qsos(entries.iter()), my_call)
}

fn score_sorted(def: &ContestDef, sorted: &[&LogEntry], my_call: &str) -> Score {
  let me = lookup(my_call);
  let mut mults: HashSet<Mult> = HashSet::new();
  let mut s = Score::default();
  for e in unique_qsos(def, sorted) {
    s.qsos += 1;
    let (points, ms) = qso_value(def, me, e);
    s.points += points;
    mults.extend(ms);
  }
  s.dupes = sorted.len() as u32 - s.qsos;
  s.mults = mults.len() as u32;
  s.total = if def.scoring == Scoring::Simple {
    s.points
  } else {
    s.points * s.mults
  };
  s
}

/// 频率（kHz）列：有频率用频率，否则用波段下沿；VHF 以上按 Cabrillo 约定写 `50`、`144` 等。
fn cabrillo_freq(e: &LogEntry) -> String {
  if let Ok(mhz) = e.freq.trim().parse::<f64>()
    && mhz < 30.0
  {
    return format!("{:.0}", mhz * 1000.0);
  }
  match e.band_label().as_str() {
    "160m" => "1800",
    "80m" => "3500",
    "40m" => "7000",
    "20m" => "14000",
    "15m" => "21000",
    "10m" => "28000",
    "6m" => "50",
    "2m" => "144",
    "70cm" => "432",
    _ => "0",
  }
  .to_owned()
}

/// 时间列 `HHMM`：接受 `0:10`、`08:30`、`08:30:15` 与裸 `HHMM`，缺零补零、带秒去秒。
///
/// 此前用 `replace(':', "").get(..4)`：`8:30` 变成 3 个字符，`get(..4)` 取不到，
/// 静默回落成 `0000` —— 导出的日志里这条通联的时间是错的。
/// 裸 `HHMM` 是同一处改动的另一面：改成按 `:` 分段后它反而会落进 `0000`，
/// 而备份恢复 / 手改过的数据里确实有这种写法（正常写路径都会先归一化成 `HH:MM`）。
/// 实在解析不出时仍写 `0000`（Cabrillo 的 QSO 行必须有时间），但这种记录本来就缺时间。
fn cabrillo_time(time: &str) -> String {
  let t = time.trim();
  let (h, m) = if t.len() == 4 && t.bytes().all(|b| b.is_ascii_digit()) {
    // 整串就是 4 位数字（`2359`）：按 `HH` `MM` 切开。
    (t[..2].parse::<u32>().ok(), t[2..].parse::<u32>().ok())
  } else {
    let mut parts = t.split(':');
    let mut num = || parts.next().and_then(|p| p.trim().parse::<u32>().ok());
    (num(), num())
  };
  match (h, m) {
    (Some(h), Some(m)) if h < 24 && m < 60 => format!("{h:02}{m:02}"),
    _ => "0000".to_owned(),
  }
}

/// 日期列 `YYYY-MM-DD`。
///
/// 与 [`cabrillo_time`] 同一个理由：`2026-1-5` 这类非定宽的写法在日志里真实存在
/// （见 `logbook::normalized_date` 的说明），原样导出会破坏 QSO 行的定宽格式，
/// 再导入时被 `cabrillo_import::parse_date`（要求正好 10 字节）静默跳过 —— 通联就丢了。
/// 解析不出时原样保留（宁可留着怪写法，也不要凭空改记录）。
fn cabrillo_date(date: &str) -> String {
  match day_number(date) {
    Some(days) => format_day(days),
    None => date.trim().to_owned(),
  }
}

/// Cabrillo 头信息。
#[derive(Debug, Clone, Default)]
pub struct CabrilloHeader {
  pub callsign: String,
  pub operators: String,
  pub name: String,
  pub location: String,
  pub grid: String,
  /// `HIGH` / `LOW` / `QRP`。
  pub power: String,
  pub soapbox: String,
}

/// 生成 Cabrillo 3.0 日志。
#[must_use]
pub fn cabrillo(def: &ContestDef, h: &CabrilloHeader, entries: &[LogEntry]) -> String {
  cabrillo_with_score(def, h, entries).0
}

/// 生成 Cabrillo 3.0 日志，并一并返回生成时算出的自报分数（`CLAIMED-SCORE` 即 `score.total`）。
///
/// 页面要同时给出文本与「自报分数」读数时用它，不必在 [`cabrillo`] 之后再调用一次 [`score`]
/// 把整份通联重算一遍。
#[must_use]
pub fn cabrillo_with_score(
  def: &ContestDef,
  h: &CabrilloHeader,
  entries: &[LogEntry],
) -> (String, Score) {
  render_cabrillo(def, h, &sorted_qsos(entries.iter()))
}

/// 从整本日志按竞赛标记生成的快照。只存一份下载原文，预览按换行符的字节位置借用各行。
#[derive(Debug)]
pub struct CabrilloOutput {
  pub contest_id: &'static str,
  /// 包括重复通联在内的写出条数，与计分时的有效通联数不同。
  pub qsos: usize,
  pub score: Score,
  text: String,
  line_ends: Vec<usize>,
}

impl CabrilloOutput {
  /// 不按场次或台站缩小范围；场次导出仍由竞赛录入页筛选后调用 [`cabrillo`]。
  #[must_use]
  pub fn from_log(def: &ContestDef, h: &CabrilloHeader, entries: &[LogEntry]) -> Self {
    let sorted = sorted_qsos(entries.iter().filter(|e| e.contest_id == def.id));
    let (text, score) = render_cabrillo(def, h, &sorted);
    let line_ends = text.match_indices('\n').map(|(end, _)| end).collect();
    Self {
      contest_id: def.id,
      qsos: sorted.len(),
      score,
      text,
      line_ends,
    }
  }

  /// 原样下载，包含最后一个换行符；不受预览渲染进度影响。
  #[must_use]
  pub fn text(&self) -> &str {
    &self.text
  }

  #[must_use]
  pub fn line_count(&self) -> usize {
    self.line_ends.len()
  }

  /// 从零开始的预览行，不包含换行符。
  #[must_use]
  pub fn line(&self, index: usize) -> Option<&str> {
    let end = *self.line_ends.get(index)?;
    let start = if index == 0 {
      0
    } else {
      self.line_ends[index - 1] + 1
    };
    self.text.get(start..end)
  }
}

fn render_cabrillo(def: &ContestDef, h: &CabrilloHeader, sorted: &[&LogEntry]) -> (String, Score) {
  let call = h.callsign.trim().to_ascii_uppercase();
  let score = score_sorted(def, sorted, &call);
  let mode = def.mode.unwrap_or("MIXED");
  let mut s = String::with_capacity(384 + sorted.len() * 82);
  let mut line = |k: &str, v: &str| {
    s.push_str(k);
    s.push(':');
    if !v.is_empty() {
      s.push(' ');
      s.push_str(v);
    }
    s.push('\n');
  };
  line("START-OF-LOG", "3.0");
  line("CREATED-BY", "HamExamWeb");
  line("CONTEST", def.id);
  line("CALLSIGN", &call);
  line("CATEGORY-OPERATOR", "SINGLE-OP");
  line("CATEGORY-ASSISTED", "NON-ASSISTED");
  line("CATEGORY-BAND", "ALL");
  line(
    "CATEGORY-MODE",
    if mode == "CW" {
      "CW"
    } else if mode == "SSB" {
      "SSB"
    } else {
      "MIXED"
    },
  );
  line(
    "CATEGORY-POWER",
    if h.power.is_empty() {
      "LOW"
    } else {
      h.power.as_str()
    },
  );
  line("CATEGORY-TRANSMITTER", "ONE");
  line("CLAIMED-SCORE", &score.total.to_string());
  line("GRID-LOCATOR", &h.grid.trim().to_ascii_uppercase());
  line("LOCATION", h.location.trim());
  line("NAME", h.name.trim());
  line(
    "OPERATORS",
    if h.operators.trim().is_empty() {
      &call
    } else {
      h.operators.trim()
    },
  );
  line("SOAPBOX", h.soapbox.trim());
  for e in sorted {
    let rst_s = if e.rst_sent.trim().is_empty() {
      default_rst(&e.mode)
    } else {
      e.rst_sent.trim()
    };
    let rst_r = if e.rst_rcvd.trim().is_empty() {
      default_rst(&e.mode)
    } else {
      e.rst_rcvd.trim()
    };
    let x = |v: &str| {
      if v.trim().is_empty() {
        "-".to_owned()
      } else {
        v.trim().to_ascii_uppercase()
      }
    };
    let _ = writeln!(
      s,
      "QSO: {:>5} {} {} {} {:<13} {:>3} {:<6} {:<13} {:>3} {:<6} 0",
      cabrillo_freq(e),
      cabrillo_mode(&e.mode),
      cabrillo_date(&e.date),
      cabrillo_time(&e.time),
      call,
      rst_s,
      x(&e.stx),
      e.callsign.trim().to_ascii_uppercase(),
      rst_r,
      x(&e.srx),
    );
  }
  s.push_str("END-OF-LOG:\n");
  (s, score)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn imported_serials_and_bounded_sessions() {
    let entries = [
      LogEntry {
        stx: "100".into(),
        ..Default::default()
      },
      LogEntry {
        stx: "101".into(),
        ..Default::default()
      },
    ];
    assert_eq!(next_serial(&entries), 102);
    assert_eq!(cabrillo_mode("FM"), "FM");
    let now = crate::logbook::minutes_of("2026-10-31", "12:00").unwrap();
    assert_eq!(
      continuation_end("2026-10-31 11:00", now).as_deref(),
      Some("2026-10-31 12:01")
    );
    assert!(continuation_end("2025-10-31 11:00", now).is_none());
    let e = LogEntry {
      contest_id: "CQ-WW-CW".into(),
      date: "2026-10-31".into(),
      time: "8:30".into(),
      ..Default::default()
    };
    let book = crate::station::StationBook::default();
    assert!(session_contains(
      &e,
      "CQ-WW-CW",
      0,
      &book,
      "2026-10-31 08:00",
      "2026-10-31 09:00"
    ));
    assert!(!session_contains(
      &e,
      "CQ-WW-CW",
      0,
      &book,
      "2025-10-31 08:00",
      "2025-10-31 09:00"
    ));
  }

  fn qso(id: u64, call: &str, freq: &str, srx: &str) -> LogEntry {
    LogEntry {
      id,
      date: "2026-10-31".into(),
      time: format!("00:{id:02}"),
      freq: freq.into(),
      mode: "CW".into(),
      callsign: call.into(),
      stx: "24".into(),
      srx: srx.into(),
      ..Default::default()
    }
  }

  #[test]
  fn wpx_prefixes() {
    for (call, p) in [
      ("BG4ABC", "BG4"),
      ("W1AW", "W1"),
      ("N8ZZ", "N8"),
      ("KP4XX", "KP4"),
      ("9A1AA", "9A1"),
      ("4X4AA", "4X4"),
      ("W1AW/3", "W3"),
      ("PA/W1AW", "PA0"),
      ("VP2E/W1AW", "VP2"),
      ("RAEM", "RA0"),
      ("DL1ABC/P", "DL1"),
    ] {
      assert_eq!(wpx_prefix(call).as_deref(), Some(p), "{call}");
    }
  }

  #[test]
  fn detects_dupes_per_band() {
    let def = contest("CQ-WW-CW").unwrap();
    let log = vec![qso(1, "JA1ABC", "14.020", "25")];
    assert!(is_dupe(def, &log, &qso(2, "ja1abc", "14.030", "25")));
    assert!(!is_dupe(def, &log, &qso(2, "JA1ABC", "7.010", "25")));
    // 编辑自身不算重复
    assert!(!is_dupe(def, &log, &qso(1, "JA1ABC", "14.020", "25")));
  }

  #[test]
  fn cq_ww_score_from_china() {
    let def = contest("CQ-WW-CW").unwrap();
    let log = vec![
      qso(1, "JA1ABC", "14.020", "25"), // 同洲异国 1 分
      qso(2, "W1AW", "14.021", "5"),    // 跨洲 3 分
      qso(3, "BG1XYZ", "14.022", "24"), // 同实体 0 分
      qso(4, "W1AW", "14.023", "5"),    // 重复
      qso(5, "W1AW", "7.010", "5"),     // 另一波段 3 分
    ];
    let s = score(def, &log, "BG4ABC");
    assert_eq!((s.qsos, s.dupes, s.points), (4, 1, 7));
    // 分区：20m 25/5/24 + 40m 5 = 4；实体：20m 日本/美国/中国 + 40m 美国 = 4
    assert_eq!(s.mults, 8);
    assert_eq!(s.total, 56);
  }

  #[test]
  fn wpx_and_arrl_scores() {
    let wpx = contest("CQ-WPX-CW").unwrap();
    let log = vec![
      qso(1, "W1AW", "7.010", "1"),
      qso(2, "JA1ABC", "14.020", "2"),
    ];
    let s = score(wpx, &log, "BG4ABC");
    assert_eq!((s.points, s.mults, s.total), (6 + 1, 2, 14));

    let arrl = contest("ARRL-DX-CW").unwrap();
    let log = vec![
      qso(1, "W1AW", "14.020", "CT"),
      qso(2, "VE3ABC", "14.021", "ON"),
      qso(3, "JA1ABC", "14.022", ""),
    ];
    let s = score(arrl, &log, "BG4ABC");
    assert_eq!((s.points, s.mults, s.total), (6, 2, 12));

    let other = contest("OTHER").unwrap();
    assert_eq!(score(other, &log, "BG4ABC").total, 3);
  }

  #[test]
  fn dxcc_per_band_and_zone_mults() {
    let aa = contest("ALL-ASIAN-CW").unwrap();
    let log = vec![
      qso(1, "W1AW", "14.020", "001"),
      qso(2, "JA1ABC", "14.021", "002"),
      qso(3, "W1AW", "7.010", "003"),
    ];
    let s = score(aa, &log, "BG4ABC");
    // 3 分；乘数 = 20m 美国/日本 + 40m 美国 = 3
    assert_eq!((s.points, s.mults, s.total), (3, 3, 9));

    let jidx = contest("JIDX-CW").unwrap();
    let log = vec![
      qso(1, "JA1ABC", "14.020", "10"),
      qso(2, "JA2DEF", "14.021", "11"),
      qso(3, "JA3GHI", "7.010", "10"),
    ];
    let s = score(jidx, &log, "BG4ABC");
    // 3 分；乘数 = 20m 10/11 + 40m 10 = 3
    assert_eq!((s.points, s.mults, s.total), (3, 3, 9));
  }

  #[test]
  fn cabrillo_lines() {
    let def = contest("CQ-WW-CW").unwrap();
    let h = CabrilloHeader {
      callsign: "bg4abc".into(),
      ..Default::default()
    };
    let text = cabrillo(def, &h, &[qso(1, "W1AW", "14.021", "5")]);
    assert!(text.starts_with("START-OF-LOG: 3.0\n"));
    assert!(text.contains("CONTEST: CQ-WW-CW\n"));
    assert!(text.contains("CLAIMED-SCORE: 6\n"));
    assert!(text.contains("SOAPBOX:\n"));
    assert!(
      text.contains(
        "QSO: 14021 CW 2026-10-31 0001 BG4ABC        599 24     W1AW          599 5      0\n"
      ),
      "{text}"
    );
    assert!(text.ends_with("END-OF-LOG:\n"));
  }

  #[test]
  fn cabrillo_with_score_matches_text_and_plain_cabrillo() {
    let def = contest("CQ-WW-CW").unwrap();
    let h = CabrilloHeader {
      callsign: "bg4abc".into(),
      ..Default::default()
    };
    let entries = [
      qso(1, "W1AW", "14.021", "5"),
      qso(2, "JA1ABC", "14.020", "25"),
    ];
    let (text, scored) = cabrillo_with_score(def, &h, &entries);
    assert_eq!(text, cabrillo(def, &h, &entries));
    assert!(text.contains(&format!("CLAIMED-SCORE: {}\n", scored.total)));
    assert_eq!(scored.total, 16);
    assert_eq!(scored.total, score(def, &entries, "BG4ABC").total);
  }

  #[test]
  fn cabrillo_preview_matches_download_and_counts_duplicates_only_once() {
    let def = contest("CQ-WW-CW").unwrap();
    let h = CabrilloHeader {
      callsign: "bg4abc".into(),
      grid: " pm01 ".into(),
      operators: "测试台".into(),
      ..Default::default()
    };
    let mut log = [
      qso(3, "JA1ABC", "14.030", "26"),
      qso(1, "JA1ABC", "14.020", "25"),
      qso(2, "W1AW", "14.021", "5"),
      qso(4, "W2AW", "14.023", "5"),
    ];
    for entry in &mut log[..3] {
      entry.contest_id = def.id.into();
    }
    log[3].contest_id = "OTHER".into();
    let out = CabrilloOutput::from_log(def, &h, &log);
    assert_eq!(out.contest_id, def.id);
    assert_eq!(
      (out.qsos, out.score.qsos, out.score.dupes, out.score.total),
      (3, 2, 1, 16)
    );
    assert_eq!(out.text(), cabrillo(def, &h, &log[..3]));
    assert_eq!(out.line_count(), 20);
    assert_eq!(out.line(11), Some("GRID-LOCATOR: PM01"));
    assert!(out.line(16).unwrap().starts_with("QSO: 14020"));
    assert!(out.line(18).unwrap().starts_with("QSO: 14030"));
    for (index, line) in out.text().lines().enumerate() {
      assert_eq!(out.line(index), Some(line));
    }
    assert_eq!(out.line(out.line_count()), None);
    assert!(out.text().ends_with("END-OF-LOG:\n"));
  }

  #[test]
  fn cabrillo_frequency_and_mode_match_the_field_guide() {
    for (freq, band, expected) in [
      ("14.0206", "", "14021"),
      ("", "20m", "14000"),
      ("50.1", "", "50"),
      ("144.100", "", "144"),
      ("", "70cm", "432"),
      ("", "", "0"),
    ] {
      let mut entry = qso(1, "JA1ABC", freq, "25");
      entry.band = band.into();
      assert_eq!(cabrillo_freq(&entry), expected);
    }
    let note = crate::cabrillo::CABRILLO_QSO_COLUMNS[1].note;
    for mode in ["CW", "SSB", "FM", "RTTY", "FT8"] {
      assert!(note.split(" / ").any(|code| code == cabrillo_mode(mode)));
    }
  }

  #[test]
  fn cabrillo_large_log_keeps_every_row_in_chronological_order() {
    let def = contest("OTHER").unwrap();
    let entries: Vec<_> = (0..10_000)
      .rev()
      .map(|id| {
        let mut entry = qso(id, &format!("JA{id}AB"), "14.020", "25");
        entry.contest_id = def.id.into();
        entry.time = format!("{:02}:{:02}", id / 60 % 24, id % 60);
        entry
      })
      .collect();
    let out = CabrilloOutput::from_log(def, &CabrilloHeader::default(), &entries);
    assert_eq!((out.line_count(), out.score.total), (10_017, 10_000));
    assert!(out.line(16).unwrap().contains("JA0AB "));
    assert!(out.line(17).unwrap().contains("JA1440AB "));
    assert!(out.line(10_015).unwrap().contains("JA8639AB "));
    assert_eq!(out.line(10_016), Some("END-OF-LOG:"));
    assert_eq!(out.text().lines().count(), out.line_count());
  }

  #[test]
  fn non_canonical_dates_and_bare_times_are_normalised_on_export() {
    // `2026-1-5` / `2359` 这类写法在日志里真实存在（手改过、备份恢复、第三方 ADIF）。
    // 原样导出会破坏 `QSO:` 行的定宽格式，再导入时被 `parse_date` / `parse_time`
    // 静默跳过 —— 通联就从日志里消失了。
    use crate::cabrillo_import::parse_cabrillo;

    let def = contest("CQ-WW-CW").unwrap();
    let h = CabrilloHeader {
      callsign: "BG4ABC".into(),
      ..Default::default()
    };
    let mut e = qso(1, "W1AW", "14.021", "5");
    e.date = "2026-1-5".into();
    e.time = "2359".into();
    let text = cabrillo(def, &h, std::slice::from_ref(&e));
    assert!(text.contains("QSO: 14021 CW 2026-01-05 2359 "), "{text}");
    // 往返：导出后必须还能被自己的导入器读回来（日期 10 字节、时间 4 位）。
    let c = parse_cabrillo(&text);
    assert_eq!(c.records.len(), 1, "{text}");
    assert_eq!(
      (
        c.records[0].qso_date.as_str(),
        c.records[0].time_on.as_str()
      ),
      ("20260105", "2359")
    );
  }

  #[test]
  fn cabrillo_time_handles_the_padded_bare_and_broken_forms() {
    assert_eq!(cabrillo_time("0:10"), "0010");
    assert_eq!(cabrillo_time("8:30"), "0830");
    assert_eq!(cabrillo_time("08:30"), "0830");
    assert_eq!(cabrillo_time("08:30:15"), "0830");
    assert_eq!(cabrillo_time(" 7:05 "), "0705");
    // 裸 4 位：备份恢复 / 手改过的数据。
    assert_eq!(cabrillo_time("2359"), "2359");
    assert_eq!(cabrillo_time("0010"), "0010");
    // 越界与垃圾输入：Cabrillo 的 QSO 行必须有时间，写 `0000`。
    assert_eq!(cabrillo_time("25:00"), "0000");
    assert_eq!(cabrillo_time(""), "0000");
    assert_eq!(cabrillo_time("??"), "0000");
  }

  #[test]
  fn cabrillo_date_keeps_whatever_it_cannot_parse() {
    assert_eq!(cabrillo_date("2026-10-31"), "2026-10-31");
    assert_eq!(cabrillo_date("2026-1-5"), "2026-01-05");
    assert_eq!(cabrillo_date(" 2026-10-31 "), "2026-10-31");
    // 解析不出时原样保留（宁可留着怪写法，也不要凭空改记录）。
    assert_eq!(cabrillo_date("?"), "?");
  }

  #[test]
  fn a_session_keeps_its_stored_shape_and_falls_back_to_the_first_contest() {
    let mut s = ContestSession::starting("2026-11-05 08:00".into());
    let json = r#"{"contest_id":"CQ-WW-CW","start":"2026-11-05 08:00","end":"","station_id":0,"my_exch":"","freq":"14.025","mode":"CW","power":"LOW","target_qsos":0,"planned_minutes":0}"#;
    assert_eq!(s.contest_id, CONTESTS[0].id);
    // 默认竞赛不一定叫这个名字：只钉字段顺序与取值，id 用实际的。
    let json = json.replace("CQ-WW-CW", CONTESTS[0].id);
    assert_eq!(serde_json::to_string(&s).unwrap(), json);
    assert_eq!(serde_json::from_str::<ContestSession>(&json).unwrap(), s);
    // 旧存档缺的字段读成默认值。
    let old: ContestSession = serde_json::from_str(
      r#"{"contest_id":"x","start":"s","my_exch":"","freq":"7","mode":"SSB"}"#,
    )
    .unwrap();
    assert_eq!(
      (old.end.as_str(), old.station_id, old.target_qsos),
      ("", 0, 0)
    );
    // 认不出的竞赛 id 回落到第一个，不 panic。
    s.contest_id = "no-such-contest".into();
    assert_eq!(s.def().id, CONTESTS[0].id);
  }
}
