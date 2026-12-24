//! WSPR 弱信号传播报告：原理、使用与传播研究。

/// 核心概念。
pub const WSPR_CONCEPTS: &[(&str, &str)] = &[
  (
    "WSPR",
    "Weak Signal Propagation Reporter，用极低功率（mW 级）测试传播的弱信号模式。",
  ),
  (
    "信标",
    "周期发送呼号、网格、功率等信息，接收站解码并上传到 WSPRnet 数据库。",
  ),
  ("传播研究", "全球接收站汇总数据，可查看各波段实时传播图。"),
];

/// 使用要点。
pub const WSPR_NOTES: &[&str] = &[
  "发射功率可低至 mW 级（WSPR 编码下限 0 dBm = 1mW），传播良好时即可被全球接收站解码。",
  "与 FT8 同样需要严格时间同步。",
  "发射后到 wsprnet.org 查看自己的信号被哪些台站接收。",
  "遵守功率限制，WSPR 是信标模式，不应占用话音通联频率。",
];

/// 页面语义色：只表达「发射 / 功率」「接收 / 时间 / 核验」「研究 / 读图」「边界」，不表示对错。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WpTone {
  Accent,
  Blue,
  Green,
  Gold,
}

impl WpTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Accent => "accent",
      Self::Blue => "blue",
      Self::Green => "green",
      Self::Gold => "gold",
    }
  }
}

/// 概念卡右上角字形：功率刻度 / 信标脉冲 / 传播图。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WpGlyphKind {
  Power,
  Beacon,
  Map,
}

/// 报告链四站字形：天线 / 收信 / 上传 / 读图。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WpStepGlyph {
  Tx,
  Rx,
  View,
  Map,
}

/// 概念卡的呈现元数据，与 [`WSPR_CONCEPTS`] 同下标（源顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WpConceptMeta {
  /// 展示编码（`01`–`03`），只标读法顺序。
  pub no: &'static str,
  /// 英文小标（各语言共用，不翻译）。
  pub en: &'static str,
  /// 读法键的标签：只摘原文里的词。
  pub read_label: &'static str,
  /// 读法键：只摘原文里的词与数字。
  pub read: &'static str,
  /// 字形形态。
  pub glyph: WpGlyphKind,
  /// 语义色。
  pub tone: WpTone,
}

/// 三条概念的呈现元数据（`WSPR_CONCEPTS` 下标 0–2：WSPR / 信标 / 传播研究）。
pub const WP_CONCEPT_META: [WpConceptMeta; 3] = [
  WpConceptMeta {
    no: "01",
    en: "WEAK-SIGNAL MODE",
    read_label: "功率",
    read: "mW 级",
    glyph: WpGlyphKind::Power,
    tone: WpTone::Accent,
  },
  WpConceptMeta {
    no: "02",
    en: "BEACON",
    read_label: "发送",
    read: "呼号 · 网格 · 功率",
    glyph: WpGlyphKind::Beacon,
    tone: WpTone::Blue,
  },
  WpConceptMeta {
    no: "03",
    en: "PROPAGATION STUDY",
    read_label: "成果",
    read: "全球 · 分波段",
    glyph: WpGlyphKind::Map,
    tone: WpTone::Green,
  },
];

/// 一条使用要点的呈现元数据，与 [`WSPR_NOTES`] 同下标（源顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WpNoteMeta {
  /// 展示编号（`01`–`04`）。
  pub no: &'static str,
  /// 标签：功率 / 时间 / 核验 / 边界。
  pub tag: &'static str,
  /// 读法键：只摘正文里的词与数字。
  pub key: &'static str,
  /// 语义色。
  pub tone: WpTone,
  /// 使用边界：单独着色，不当作操作步骤。
  pub boundary: bool,
}

/// 四条要点的呈现元数据（`WSPR_NOTES` 下标 0–3）。
pub const WP_NOTE_META: [WpNoteMeta; 4] = [
  WpNoteMeta {
    no: "01",
    tag: "功率",
    key: "0 dBm = 1 mW",
    tone: WpTone::Accent,
    boundary: false,
  },
  WpNoteMeta {
    no: "02",
    tag: "时间",
    key: "严格同步",
    tone: WpTone::Blue,
    boundary: false,
  },
  WpNoteMeta {
    no: "03",
    tag: "核验",
    key: "wsprnet.org",
    tone: WpTone::Blue,
    boundary: false,
  },
  WpNoteMeta {
    no: "04",
    tag: "边界",
    key: "信标 · 不占话音",
    tone: WpTone::Gold,
    boundary: true,
  },
];

/// 报告链的一站：只把三条概念与第 3 条要点按读法顺序连起来，不是新数据。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WpPathStep {
  /// 站号（`01`–`04`）。
  pub no: &'static str,
  /// 站名：发射 / 解码 / 查看 / 读图。
  pub title: &'static str,
  /// 英文小标（各语言共用，不翻译）。
  pub en: &'static str,
  /// 短句：只由原文句子或短语组成。
  pub text: &'static str,
  /// 来源标签：标出这一站出来自哪条概念 / 要点。
  pub src: &'static str,
  /// 字形形态。
  pub glyph: WpStepGlyph,
  /// 语义色。
  pub tone: WpTone,
}

/// 报告链四站：发射 → 解码 → 查看 → 读图。
pub const WP_PATH: [WpPathStep; 4] = [
  WpPathStep {
    no: "01",
    title: "发射",
    en: "TX",
    text: "mW 级信标周期发送呼号、网格、功率。",
    src: "信标 · 功率",
    glyph: WpStepGlyph::Tx,
    tone: WpTone::Accent,
  },
  WpPathStep {
    no: "02",
    title: "解码",
    en: "RX",
    text: "接收站解码并上传到 WSPRnet 数据库。",
    src: "信标",
    glyph: WpStepGlyph::Rx,
    tone: WpTone::Blue,
  },
  WpPathStep {
    no: "03",
    title: "查看",
    en: "CHECK",
    text: "到 wsprnet.org 查看自己的信号被哪些台站接收。",
    src: "核验",
    glyph: WpStepGlyph::View,
    tone: WpTone::Blue,
  },
  WpPathStep {
    no: "04",
    title: "读图",
    en: "MAP",
    text: "全球接收站汇总数据，可查看各波段实时传播图。",
    src: "传播研究",
    glyph: WpStepGlyph::Map,
    tone: WpTone::Green,
  },
];

/// 页头链路仪的三段读数（值 + 标签）。
pub const WP_LINK_READS: [(&str, &str); 3] = [
  ("0 dBm", "编码下限"),
  ("1 mW", "最低功率"),
  ("全球", "接收站汇总"),
];

/// 03 左栏「功率下限」刻度的读数：都取第 1 条要点里的词与数字。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WpPowerFloor {
  /// 大读数：`0 dBm`。
  pub zero: &'static str,
  /// 等价值：`1 mW`。
  pub eq: &'static str,
  /// 底线左注：`编码下限`。
  pub label: &'static str,
  /// 底线右注：`可低至 mW 级`。
  pub sub: &'static str,
  /// 底部片段：第 1 条要点里的后半句。
  pub note: &'static str,
}

/// 功率下限刻度（不是滑块或读数轴，只是印出来的静态刻度）。
pub const WP_POWER_FLOOR: WpPowerFloor = WpPowerFloor {
  zero: "0 dBm",
  eq: "1 mW",
  label: "编码下限",
  sub: "可低至 mW 级",
  note: "传播良好时即可被全球接收站解码。",
};

/// 三条概念（术语 + 说明）与四条要点的原文段数：3 × 2 + 4 = 10。
#[must_use]
pub fn text_count() -> usize {
  WSPR_CONCEPTS.len() * 2 + WSPR_NOTES.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn wspr_data_populated() {
    assert!(!WSPR_CONCEPTS.is_empty());
    assert!(!WSPR_NOTES.is_empty());
  }

  #[test]
  fn metadata_tables_align_with_source_tables() {
    assert_eq!(WP_CONCEPT_META.len(), WSPR_CONCEPTS.len());
    assert_eq!(WP_NOTE_META.len(), WSPR_NOTES.len());
    assert_eq!(WP_PATH.len(), 4);
    assert_eq!(text_count(), 10);
    for (index, meta) in WP_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty());
      assert!(!meta.read_label.is_empty());
      assert!(!meta.read.is_empty());
    }
    for (index, meta) in WP_NOTE_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.tag.is_empty());
      assert!(!meta.key.is_empty());
    }
  }

  #[test]
  fn concept_and_path_tones_follow_the_four_roles() {
    assert_eq!(
      WP_CONCEPT_META.map(|meta| (meta.glyph, meta.tone)),
      [
        (WpGlyphKind::Power, WpTone::Accent),
        (WpGlyphKind::Beacon, WpTone::Blue),
        (WpGlyphKind::Map, WpTone::Green),
      ]
    );
    assert_eq!(
      WP_PATH.map(|step| (step.glyph, step.tone)),
      [
        (WpStepGlyph::Tx, WpTone::Accent),
        (WpStepGlyph::Rx, WpTone::Blue),
        (WpStepGlyph::View, WpTone::Blue),
        (WpStepGlyph::Map, WpTone::Green),
      ]
    );
    assert_eq!(
      WP_NOTE_META.map(|meta| (meta.tone, meta.boundary)),
      [
        (WpTone::Accent, false),
        (WpTone::Blue, false),
        (WpTone::Blue, false),
        (WpTone::Gold, true),
      ]
    );
  }

  #[test]
  fn power_floor_reads_come_from_the_first_note() {
    let source = WSPR_NOTES[0];
    assert!(source.contains(WP_POWER_FLOOR.zero));
    assert!(
      source
        .replace(' ', "")
        .contains(&WP_POWER_FLOOR.eq.replace(' ', ""))
    );
    assert!(source.contains(WP_POWER_FLOOR.note));
    assert_eq!(WP_POWER_FLOOR.zero, WP_LINK_READS[0].0);
    assert_eq!(WP_POWER_FLOOR.eq, WP_LINK_READS[1].0);
    assert_eq!(WP_POWER_FLOOR.label, WP_LINK_READS[0].1);
  }

  #[test]
  fn concept_read_keys_extract_words_from_the_source_copy() {
    let terms: [&[&str]; 3] = [
      &["mW 级", "功率"],
      &["呼号", "网格", "功率"],
      &["全球", "波段"],
    ];
    for (index, meta) in WP_CONCEPT_META.iter().enumerate() {
      let (_, text) = WSPR_CONCEPTS[index];
      for term in terms[index] {
        assert!(text.contains(term), "source term '{term}' missing");
      }
      for token in meta.read.split(" · ") {
        assert!(
          terms[index].iter().any(|term| token.contains(term)),
          "read key '{token}' does not come from the source terms"
        );
      }
    }
  }
}
