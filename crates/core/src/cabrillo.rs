//! Cabrillo 竞赛日志：格式、记分与提交。

/// 格式结构。
pub const CABRILLO_CONCEPTS: &[(&str, &str)] = &[
  ("Cabrillo", "业余无线电竞赛提交日志的标准纯文本格式。"),
  (
    "头信息",
    "以 START-OF-LOG / END-OF-LOG 包裹，含台站与比赛信息。",
  ),
  (
    "QSO 行",
    "每条记录：频率、模式、日期、时间、对方呼号、交换信息。",
  ),
  ("记分", "按规则统计通联数、系数（分区 / 前缀 / 州）与总分。"),
];

/// 提交要点。
pub const CABRILLO_TIPS: &[&str] = &[
  "用日志软件（N1MM、DXLog 等）自动导出 Cabrillo，避免手工出错。",
  "提交前核对呼号、交换信息与时间，格式错误会被拒收。",
  "在比赛官网指定截止时间前提交日志。",
  "保留原始日志，便于申诉或核对通联有效性。",
];

/// 文件行类别：决定文件剖面与输出屏里每一行的着色。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CabrilloLineKind {
  /// `START-OF-LOG` / `END-OF-LOG` 包裹行。
  File,
  /// `CREATED-BY` / `CONTEST` 元信息行。
  Meta,
  /// `CATEGORY-*` 类别行。
  Cat,
  /// `CLAIMED-SCORE` 自报分数行。
  Score,
  /// 台站与操作员信息行（其余头信息）。
  Station,
  /// `QSO:` 通联行。
  Qso,
}

/// 头信息模板行：`key` 是键名，`sample` 是读法示例值（空串表示该行只留键名），
/// `kind` 是行类型。`CLAIMED-SCORE` 的示例值由 [`sample_score`] 派生，不写在这里。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CabrilloHeaderLine {
  pub key: &'static str,
  pub sample: &'static str,
  pub kind: CabrilloLineKind,
}

/// 读法样例的竞赛值（`CONTEST` 行）。
pub const CABRILLO_SAMPLE_CONTEST: &str = "CQ-WW-CW";
/// 读法样例的台站呼号。
pub const CABRILLO_SAMPLE_CALLSIGN: &str = "BG4ABC";
/// 读法样例的台站网格。
pub const CABRILLO_SAMPLE_GRID: &str = "PM01";
/// 读法样例的 UTC 日期。
pub const CABRILLO_SAMPLE_DATE: &str = "2026-10-31";

/// 16 行头信息：顺序与 `contest::cabrillo` 的写出顺序一致。
///
/// `LOCATION` / `NAME` / `SOAPBOX` 本页不填，示例里只留键名；
/// `OPERATORS` 为空时 `cabrillo()` 回落到本台呼号，所以示例值同呼号。
pub const CABRILLO_HEADER_LINES: &[CabrilloHeaderLine] = &[
  CabrilloHeaderLine {
    key: "START-OF-LOG",
    sample: "3.0",
    kind: CabrilloLineKind::File,
  },
  CabrilloHeaderLine {
    key: "CREATED-BY",
    sample: "HamExamWeb",
    kind: CabrilloLineKind::Meta,
  },
  CabrilloHeaderLine {
    key: "CONTEST",
    sample: CABRILLO_SAMPLE_CONTEST,
    kind: CabrilloLineKind::Meta,
  },
  CabrilloHeaderLine {
    key: "CALLSIGN",
    sample: CABRILLO_SAMPLE_CALLSIGN,
    kind: CabrilloLineKind::Station,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-OPERATOR",
    sample: "SINGLE-OP",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-ASSISTED",
    sample: "NON-ASSISTED",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-BAND",
    sample: "ALL",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-MODE",
    sample: "CW",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-POWER",
    sample: "LOW",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CATEGORY-TRANSMITTER",
    sample: "ONE",
    kind: CabrilloLineKind::Cat,
  },
  CabrilloHeaderLine {
    key: "CLAIMED-SCORE",
    sample: "",
    kind: CabrilloLineKind::Score,
  },
  CabrilloHeaderLine {
    key: "GRID-LOCATOR",
    sample: CABRILLO_SAMPLE_GRID,
    kind: CabrilloLineKind::Station,
  },
  CabrilloHeaderLine {
    key: "LOCATION",
    sample: "",
    kind: CabrilloLineKind::Station,
  },
  CabrilloHeaderLine {
    key: "NAME",
    sample: "",
    kind: CabrilloLineKind::Station,
  },
  CabrilloHeaderLine {
    key: "OPERATORS",
    sample: CABRILLO_SAMPLE_CALLSIGN,
    kind: CabrilloLineKind::Station,
  },
  CabrilloHeaderLine {
    key: "SOAPBOX",
    sample: "",
    kind: CabrilloLineKind::Station,
  },
];

impl CabrilloHeaderLine {
  /// 这一行的读法示例值：`CLAIMED-SCORE` 由 [`sample_score`] 派生，其余取源表。
  #[must_use]
  pub fn sample_value(&self) -> String {
    if self.key == "CLAIMED-SCORE" {
      sample_score().total.to_string()
    } else {
      self.sample.to_owned()
    }
  }
}

/// 一条读法样例通联：`freq` 频率（kHz）、`time` UTC 时间、`dx` 对方呼号、
/// `stx` / `srx` 交换发 / 交换收。它们是读法示例，不是 logbook 实测。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CabrilloSampleQso {
  pub freq: &'static str,
  pub time: &'static str,
  pub dx: &'static str,
  pub stx: &'static str,
  pub srx: &'static str,
}

/// 4 条读法样例通联（CQ WW CW）。
pub const CABRILLO_SAMPLE_QSOS: &[CabrilloSampleQso] = &[
  CabrilloSampleQso {
    freq: "14020",
    time: "0010",
    dx: "JA1ABC",
    stx: "24",
    srx: "25",
  },
  CabrilloSampleQso {
    freq: "14035",
    time: "0023",
    dx: "BY1AA",
    stx: "25",
    srx: "24",
  },
  CabrilloSampleQso {
    freq: "21015",
    time: "0107",
    dx: "HL1ZZ",
    stx: "24",
    srx: "25",
  },
  CabrilloSampleQso {
    freq: "28025",
    time: "0212",
    dx: "9V1SG",
    stx: "25",
    srx: "28",
  },
];

/// 样例 QSO 原始行：由 [`CABRILLO_SAMPLE_QSOS`] 首条与样例台站拼出，按单空格展示 11 列。
#[must_use]
pub fn sample_qso_line() -> String {
  let q = &CABRILLO_SAMPLE_QSOS[0];
  format!(
    "QSO: {} CW {} {} {} 599 {} {} 599 {} 0",
    q.freq, CABRILLO_SAMPLE_DATE, q.time, CABRILLO_SAMPLE_CALLSIGN, q.stx, q.dx, q.srx
  )
}

/// 样例记分（读法示例）：每条通联 1 分，系数取不重复的交换收（分区）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SampleScore {
  pub qsos: u32,
  pub points: u32,
  pub mults: u32,
  pub total: u32,
}

/// 样例记分：由 [`CABRILLO_SAMPLE_QSOS`] 派生（4 条 × 1 分 × 3 个分区 = 12）。
#[must_use]
pub fn sample_score() -> SampleScore {
  let qsos = CABRILLO_SAMPLE_QSOS.len() as u32;
  let mut mults: Vec<&str> = CABRILLO_SAMPLE_QSOS.iter().map(|q| q.srx).collect();
  mults.sort_unstable();
  mults.dedup();
  let mults = mults.len() as u32;
  let points = qsos;
  SampleScore {
    qsos,
    points,
    mults,
    total: points * mults,
  }
}

/// 头信息行数（16）。
#[must_use]
pub fn header_line_count() -> usize {
  CABRILLO_HEADER_LINES.len()
}

/// 样例文件总行数：头信息 + 样例 QSO 行 + END-OF-LOG（21）。
#[must_use]
pub fn sample_line_count() -> usize {
  CABRILLO_HEADER_LINES.len() + CABRILLO_SAMPLE_QSOS.len() + 1
}

/// `CLAIMED-SCORE` 在头信息里的行号（1 起；样例写在第 11 行）。
#[must_use]
pub fn claimed_score_line_no() -> usize {
  CABRILLO_HEADER_LINES
    .iter()
    .position(|line| line.key == "CLAIMED-SCORE")
    .map_or(0, |index| index + 1)
}

/// QSO 行的列分组语气（只决定列令牌的着色，不改变数据）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum QsoColTone {
  /// 格式列：频率 / 模式 / 日期 / 时间。
  Format,
  /// 本台列：本台 / RST 发 / 交换发。
  Station,
  /// 对方列：对方 / RST 收 / 交换收。
  Partner,
  /// 发射机列。
  Transmitter,
}

/// QSO 行的 11 列：字段序与 `contest::cabrillo` 的 QSO 行一致。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CabrilloQsoColumn {
  pub label: &'static str,
  pub sample: &'static str,
  pub note: &'static str,
  pub tone: QsoColTone,
}

/// 11 列 QSO 令牌：`sample` 与 [`sample_qso_line`] 的 11 个字段逐列一致。
pub const CABRILLO_QSO_COLUMNS: &[CabrilloQsoColumn] = &[
  CabrilloQsoColumn {
    label: "频率",
    sample: "14020",
    note: "kHz",
    tone: QsoColTone::Format,
  },
  CabrilloQsoColumn {
    label: "模式",
    sample: "CW",
    note: "CW / PH / FM / RY / DG",
    tone: QsoColTone::Format,
  },
  CabrilloQsoColumn {
    label: "日期",
    sample: CABRILLO_SAMPLE_DATE,
    note: "UTC 日期",
    tone: QsoColTone::Format,
  },
  CabrilloQsoColumn {
    label: "时间",
    sample: "0010",
    note: "UTC 时间",
    tone: QsoColTone::Format,
  },
  CabrilloQsoColumn {
    label: "本台",
    sample: CABRILLO_SAMPLE_CALLSIGN,
    note: "呼号大写",
    tone: QsoColTone::Station,
  },
  CabrilloQsoColumn {
    label: "RST 发",
    sample: "599",
    note: "空值补 599 / 59",
    tone: QsoColTone::Station,
  },
  CabrilloQsoColumn {
    label: "交换发",
    sample: "24",
    note: "分区 / 序号 / 功率",
    tone: QsoColTone::Station,
  },
  CabrilloQsoColumn {
    label: "对方",
    sample: "JA1ABC",
    note: "呼号大写",
    tone: QsoColTone::Partner,
  },
  CabrilloQsoColumn {
    label: "RST 收",
    sample: "599",
    note: "空值补 599 / 59",
    tone: QsoColTone::Partner,
  },
  CabrilloQsoColumn {
    label: "交换收",
    sample: "25",
    note: "与竞赛一致",
    tone: QsoColTone::Partner,
  },
  CabrilloQsoColumn {
    label: "发射机",
    sample: "0",
    note: "固定 0",
    tone: QsoColTone::Transmitter,
  },
];

/// 按行首键名判定 `contest::cabrillo` 生成文本里某一行的类别。
#[must_use]
pub fn line_kind(line: &str) -> CabrilloLineKind {
  let key = line.split_once(':').map_or("", |(key, _)| key.trim());
  match key {
    "START-OF-LOG" | "END-OF-LOG" => CabrilloLineKind::File,
    "CREATED-BY" | "CONTEST" => CabrilloLineKind::Meta,
    "CLAIMED-SCORE" => CabrilloLineKind::Score,
    "QSO" => CabrilloLineKind::Qso,
    key if key.starts_with("CATEGORY-") => CabrilloLineKind::Cat,
    _ => CabrilloLineKind::Station,
  }
}

#[cfg(test)]
mod tests {
  use crate::contest::{CabrilloHeader, cabrillo, contest};
  use crate::logbook::LogEntry;

  use super::*;

  #[test]
  fn cabrillo_data_populated() {
    assert!(CABRILLO_CONCEPTS.len() >= 4);
    assert!(!CABRILLO_TIPS.is_empty());
  }

  /// 样例头信息与真实生成器同序同键：空日志生成 16 行头信息 + END-OF-LOG。
  #[test]
  fn header_lines_match_generated_output() {
    let def = contest(CABRILLO_SAMPLE_CONTEST).unwrap();
    let header = CabrilloHeader {
      callsign: CABRILLO_SAMPLE_CALLSIGN.into(),
      operators: CABRILLO_SAMPLE_CALLSIGN.into(),
      grid: CABRILLO_SAMPLE_GRID.into(),
      ..Default::default()
    };
    let text = cabrillo(def, &header, &[]);
    let lines: Vec<&str> = text.lines().collect();
    assert_eq!(lines.len(), header_line_count() + 1);
    assert_eq!(header_line_count(), 16);
    assert_eq!(lines.last().copied(), Some("END-OF-LOG:"));
    for (index, spec) in CABRILLO_HEADER_LINES.iter().enumerate() {
      let line = lines[index];
      assert_eq!(line_kind(line), spec.kind, "{line}");
      let key = line.split_once(':').map_or("", |(key, _)| key);
      assert_eq!(key, spec.key, "{line}");
      let value = line.split_once(':').map_or("", |(_, value)| value.trim());
      if spec.key == "CLAIMED-SCORE" {
        assert_eq!(value, "0", "empty log claimed score must be 0");
        assert_eq!(spec.sample_value(), "12");
      } else {
        assert_eq!(value, spec.sample_value(), "{line}");
      }
    }
  }

  #[test]
  fn sample_score_is_derived_from_rows() {
    let score = sample_score();
    assert_eq!(
      score,
      SampleScore {
        qsos: 4,
        points: 4,
        mults: 3,
        total: 12,
      }
    );
    assert_eq!(sample_line_count(), 21);
    assert_eq!(claimed_score_line_no(), 11);
    let scored = CABRILLO_HEADER_LINES[claimed_score_line_no() - 1];
    assert_eq!(scored.kind, CabrilloLineKind::Score);
  }

  #[test]
  fn sample_qso_line_matches_columns() {
    let line = sample_qso_line();
    assert_eq!(
      line,
      "QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0"
    );
    assert_eq!(CABRILLO_QSO_COLUMNS.len(), 11);
    let tokens: Vec<&str> = line.split_whitespace().skip(1).collect();
    let samples: Vec<&str> = CABRILLO_QSO_COLUMNS.iter().map(|c| c.sample).collect();
    assert_eq!(tokens, samples);
  }

  #[test]
  fn line_kind_classifies_generated_lines() {
    let def = contest(CABRILLO_SAMPLE_CONTEST).unwrap();
    let header = CabrilloHeader {
      callsign: CABRILLO_SAMPLE_CALLSIGN.into(),
      grid: CABRILLO_SAMPLE_GRID.into(),
      ..Default::default()
    };
    let entry = LogEntry {
      id: 1,
      date: "2026-10-31".into(),
      time: "00:10".into(),
      freq: "14.020".into(),
      mode: "CW".into(),
      callsign: "JA1ABC".into(),
      stx: "24".into(),
      srx: "25".into(),
      ..Default::default()
    };
    let text = cabrillo(def, &header, &[entry]);
    let kinds: Vec<CabrilloLineKind> = text.lines().map(line_kind).collect();
    assert_eq!(kinds[0], CabrilloLineKind::File);
    assert_eq!(kinds[1], CabrilloLineKind::Meta);
    assert_eq!(kinds[2], CabrilloLineKind::Meta);
    assert_eq!(kinds[3], CabrilloLineKind::Station);
    assert_eq!(kinds[7], CabrilloLineKind::Cat);
    assert_eq!(kinds[10], CabrilloLineKind::Score);
    assert_eq!(kinds[15], CabrilloLineKind::Station);
    assert_eq!(kinds[16], CabrilloLineKind::Qso);
    assert_eq!(kinds[17], CabrilloLineKind::File);
    assert_eq!(kinds.len(), 18);
  }
}
