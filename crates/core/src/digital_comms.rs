//! 数字通信原理：比特如何经调制、编码与同步在无线信道中传输——
//! 香农极限、Eb/N0、星座图与信道编码，是理解 FT8 / WSPR / 分组 / 数字语音的基础。

use crate::text::split_source_code;

pub mod glyph;

use glyph::Constellation;

/// 核心概念。
pub const DIGITAL_CONCEPTS: &[(&str, &str)] = &[
  ("比特 Bit", "信息的最小单位，取值 0 或 1。"),
  (
    "符号 Symbol",
    "一次调制/传输所承载的波形，可表示 1 个或多个比特。",
  ),
  (
    "波特率 Baud",
    "每秒传输的符号数（符号率 Rs），与调制阶数无关，不等于比特率。",
  ),
  (
    "比特率 bps",
    "每秒传输的比特数：Rb = Rs × log₂M（M 为星座点数）。",
  ),
  (
    "Eb/N0",
    "每比特能量与噪声功率谱密度之比，衡量数字链路质量的核心指标，与带宽无关。",
  ),
  (
    "星座图 Constellation",
    "把每种符号映射为 I/Q 平面上的一个点；点越密每符号比特越多，但抗噪越差。",
  ),
  (
    "码间干扰 ISI",
    "前一符号的拖尾叠加到后一符号，由信道带宽受限或多径引起，是数字传输的主要误差来源。",
  ),
  (
    "香农极限 Shannon",
    "给定带宽 B 与信噪比 S/N，可靠传输的最高速率 C = B · log₂(1 + S/N)。",
  ),
];

/// 数字调制方式（方式 / 每符号比特 / 特点）。
pub const DIGITAL_SCHEMES: &[(&str, &str, &str)] = &[
  (
    "ASK 幅移键控",
    "1",
    "用幅度表示比特，最简单但抗噪差，已少用。",
  ),
  (
    "BPSK",
    "1",
    "二相相移键控，相位 0°/180°，最抗噪，是 PSK31 的调制基础。",
  ),
  (
    "QPSK",
    "2",
    "正交相移键控，四相位，频谱效率翻倍，常用于卫星与数据链路。",
  ),
  ("8PSK", "3", "八相移键控，效率更高但对相位噪声更敏感。"),
  (
    "FSK",
    "1",
    "频移键控，用两个频率表示 0/1，RTTY 用约 170 Hz 频移。",
  ),
  (
    "MSK / GFSK",
    "1",
    "最小频移键控 / 高斯滤波 FSK，恒包络、频谱紧凑，用于 APRS 9600 等。",
  ),
  (
    "16QAM",
    "4",
    "正交调幅，幅度与相位同时承载信息，频谱效率高但需高线性度。",
  ),
];

/// 关键公式（名称 / 公式 / 含义）。
pub const DIGITAL_FORMULAS: &[(&str, &str, &str)] = &[
  (
    "香农容量",
    "C = B · log₂(1 + S/N)",
    "带宽 B、信噪比 S/N 下可靠传输的理论上限（bit/s）。",
  ),
  (
    "比特率",
    "Rb = Rs · log₂M",
    "符号率 Rs 与星座点数 M 决定每秒比特数。",
  ),
  (
    "Eb/N0",
    "Eb/N0 = (S/N) · (B / Rb)",
    "把信噪比换算到「每比特」口径，便于跨带宽、跨模式比较。",
  ),
  (
    "无 ISI 条件",
    "Rs ≤ 2B",
    "奈奎斯特第一准则：符号率不超过带宽的两倍，否则符号间互相干扰。",
  ),
  (
    "BPSK 理论误码率",
    "Pe = Q(√(2 · Eb/N0))",
    "Q 为高斯尾概率函数；Eb/N0 越高，误码率越低。",
  ),
];

/// 信道编码与差错控制。
pub const CHANNEL_CODING: &[(&str, &str, &str)] = &[
  (
    "奇偶校验 / 校验和",
    "追加冗余位使 1 的个数满足约定",
    "最弱，只能发现部分错误，不能纠正。",
  ),
  (
    "CRC",
    "对数据做多项式除法、取余作为校验",
    "强检错（AX.25 用 CRC-16、FT8 用 CRC-14），用于帧校验。",
  ),
  (
    "汉明码",
    "在码字中嵌入多个校验位",
    "能纠正 1 位错误，是最早的纠错码之一。",
  ),
  (
    "卷积码 + Viterbi",
    "把输入编码为受约束的码流，用 Viterbi 最大似然译码",
    "WSPR 等弱信号模式的核心，擅长纠正随机错误。",
  ),
  (
    "Reed-Solomon",
    "以符号为单位的纠错码",
    "擅长纠正成串（突发）错误，用于 JT65 等。",
  ),
  (
    "LDPC",
    "稀疏校验矩阵 + 迭代译码",
    "性能逼近香农极限，FT8 与现代卫星广播采用。",
  ),
  (
    "交织 Interleaving",
    "打乱码字顺序后再发送",
    "把成串突发错误摊成随机错误，与纠错码配合使用。",
  ),
];

/// 数字通信链路（发端 → 收端）。
pub const DIGITAL_STEPS: &[(&str, &str)] = &[
  (
    "信源编码",
    "把话音/文本/图像压缩为比特流（语音压缩、文本 Varicode 等）。",
  ),
  ("信道编码", "加入 CRC / 纠错码 / 交织，用冗余换取抗错能力。"),
  (
    "调制映射",
    "把比特映射到星座点，做脉冲成形以限带并避免 ISI。",
  ),
  ("上变频与发射", "把基带信号搬移到射频载波，经天线辐射。"),
  (
    "接收与同步",
    "低噪放大、下变频、ADC 采样，用前导/同步字完成时间与频率同步。",
  ),
  (
    "解调与译码",
    "判决星座点 → 纠错译码 → 恢复比特 → 信源解码还原信息。",
  ),
];

/// 要点。
pub const DIGITAL_TIPS: &[&str] = &[
  "香农极限说明：要传得更快，要么加带宽，要么提高信噪比——弱信号模式（FT8、WSPR）靠「窄带宽 + 长积分时间 + 纠错码」换取极限灵敏度。",
  "Eb/N0 与带宽无关，是跨模式比较灵敏度的公平口径；SNR 则依赖带宽，直接比较不同模式的 SNR 会误导。",
  "纠错码不是万能的：冗余越多纠错越强，但有效速率越低，需与信道条件权衡。",
  "时间同步对微弱数字模式至关重要：FT8 / WSPR 依赖精确 UTC（误差需在 1 秒内），否则无法解码。",
  "「波特率 ≠ 比特率」：8PSK 每符号 3 比特，同样波特率下比特率是 BPSK 的 3 倍。",
];

/// 弱信号协议机理：WSJT 系的 FT8 / JS8 / Q65 等。
pub const WEAK_SIGNAL_PROTOCOLS: &[(&str, &str, &str)] = &[
  (
    "FT8",
    "8-FSK，15 秒周期",
    "8 个音的多音 FSK + LDPC 前向纠错；全网同步到 15 秒帧，收发严格交替，是当前最流行的 HF 弱信号模式。",
  ),
  (
    "FT4",
    "4-GFSK，7.5 秒周期",
    "FT8 的竞赛变体：帧长减半，灵敏度比 FT8 低约 3 dB 以上，换取比赛节奏。",
  ),
  (
    "JS8",
    "8-FSK，15 秒周期",
    "复用 FT8 的调制与编码，帧里装自由文本消息：把「只交换网格与信噪比」的 FT8 变成可以聊天的弱信号模式。",
  ),
  (
    "Q65",
    "多音，30–300 秒",
    "为极弱信号与特殊传播（EME、对流层散射）设计，支持深度平均与多普勒容忍。",
  ),
  (
    "WSPR",
    "4-FSK，约 2 分钟",
    "单向信标协议：只发呼号 / 网格 / 功率，配合全球监听网看传播开通情况。",
  ),
];

/// 概念对读：4 组 `(左, 右)` 概念下标（与 [`DIGITAL_CONCEPTS`] 顺序对应）。
pub const CONCEPT_PAIRS: [(usize, usize); 4] = [(0, 1), (2, 3), (4, 5), (6, 7)];

/// 数字调制方式枚举，顺序与 [`DIGITAL_SCHEMES`] 一致。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Scheme {
  Ask,
  Bpsk,
  Qpsk,
  Psk8,
  Fsk,
  Msk,
  Qam16,
}

impl Scheme {
  /// 按 [`DIGITAL_SCHEMES`] 顺序列出全部方式。
  pub const ALL: [Self; DIGITAL_SCHEMES.len()] = [
    Self::Ask,
    Self::Bpsk,
    Self::Qpsk,
    Self::Psk8,
    Self::Fsk,
    Self::Msk,
    Self::Qam16,
  ];

  /// 与设计板行图 `glyph` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Ask => "ask",
      Self::Bpsk => "bpsk",
      Self::Qpsk => "qpsk",
      Self::Psk8 => "8psk",
      Self::Fsk => "fsk",
      Self::Msk => "msk",
      Self::Qam16 => "16qam",
    }
  }

  /// 源名中的方式缩写不随界面语言变化。
  #[must_use]
  pub fn code(self) -> &'static str {
    split_source_code(DIGITAL_SCHEMES[self as usize].0).0
  }

  /// 每符号比特取自原文第二列，不另抄一份数字。
  #[must_use]
  pub fn bits(self) -> &'static str {
    DIGITAL_SCHEMES[self as usize].1
  }

  /// 星座方式返回星座种类；ASK / FSK / MSK 画幅度或波形示意。
  #[must_use]
  pub const fn constellation(self) -> Option<Constellation> {
    match self {
      Self::Bpsk => Some(Constellation::Bpsk),
      Self::Qpsk => Some(Constellation::Qpsk),
      Self::Psk8 => Some(Constellation::Psk8),
      Self::Qam16 => Some(Constellation::Qam16),
      Self::Ask | Self::Fsk | Self::Msk => None,
    }
  }
}

/// 按「每符号比特」分组的一档。
pub struct SchemeTier {
  pub bits: usize,
  pub schemes: &'static [Scheme],
}

/// 四档调制阶梯：1 bit 四种，2 / 3 / 4 bit 各一种；组内按原文顺序。
pub const SCHEME_TIERS: [SchemeTier; 4] = [
  SchemeTier {
    bits: 1,
    schemes: &[Scheme::Ask, Scheme::Bpsk, Scheme::Fsk, Scheme::Msk],
  },
  SchemeTier {
    bits: 2,
    schemes: &[Scheme::Qpsk],
  },
  SchemeTier {
    bits: 3,
    schemes: &[Scheme::Psk8],
  },
  SchemeTier {
    bits: 4,
    schemes: &[Scheme::Qam16],
  },
];

/// 方式在阶梯显示顺序中的零基位置（01–07 按显示顺序重排）。
#[must_use]
pub fn scheme_ordinal(scheme: Scheme) -> usize {
  SCHEME_TIERS
    .iter()
    .flat_map(|tier| tier.schemes.iter())
    .position(|&candidate| candidate == scheme)
    .expect("SCHEME_TIERS 必须覆盖 DIGITAL_SCHEMES 的每一条")
}

/// 关键公式的图形种类，与 [`DIGITAL_FORMULAS`] 一一对应。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FormulaKind {
  Shannon,
  Bitrate,
  Ebn0,
  Nyquist,
  Ber,
}

impl FormulaKind {
  /// 与设计板 `data-kind` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Shannon => "shannon",
      Self::Bitrate => "bitrate",
      Self::Ebn0 => "ebn0",
      Self::Nyquist => "nyquist",
      Self::Ber => "ber",
    }
  }
}

/// 与 [`DIGITAL_FORMULAS`] 同序的公式图形种类。
pub const FORMULA_KINDS: [FormulaKind; DIGITAL_FORMULAS.len()] = [
  FormulaKind::Shannon,
  FormulaKind::Bitrate,
  FormulaKind::Ebn0,
  FormulaKind::Nyquist,
  FormulaKind::Ber,
];

/// 信道编码三族：按原文顺序连续切分。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CodingFamily {
  Detect,
  Correct,
  Burst,
}

impl CodingFamily {
  /// 显示顺序：检错 → 纠错 → 抗突发。
  pub const ALL: [Self; 3] = [Self::Detect, Self::Correct, Self::Burst];

  /// 与设计板 `data-family` / 编码块 `data-kind` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Detect => "detect",
      Self::Correct => "correct",
      Self::Burst => "burst",
    }
  }

  /// 该族在 [`CHANNEL_CODING`] 中原序连续切分的行下标。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::Detect => &[0, 1],
      Self::Correct => &[2, 3, 4, 5],
      Self::Burst => &[6],
    }
  }

  /// 源行下标所属的族；越界返回 `None`。
  #[must_use]
  pub fn of_index(index: usize) -> Option<Self> {
    Self::ALL
      .into_iter()
      .find(|family| family.rows().contains(&index))
  }
}

/// 弱信号协议两组：按原文「调制与周期」列的周期分为短帧与长积分。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum WeakGroup {
  Short,
  Long,
}

impl WeakGroup {
  /// 显示顺序：短帧 → 长积分。
  pub const ALL: [Self; 2] = [Self::Short, Self::Long];

  /// 与设计板 `data-group` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Short => "short",
      Self::Long => "long",
    }
  }

  /// 该组在 [`WEAK_SIGNAL_PROTOCOLS`] 中原序连续切分的行下标。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::Short => &[0, 1, 2],
      Self::Long => &[3, 4],
    }
  }

  /// 源行下标所属的组；越界返回 `None`。
  #[must_use]
  pub fn of_index(index: usize) -> Option<Self> {
    Self::ALL
      .into_iter()
      .find(|group| group.rows().contains(&index))
  }
}

/// 数字链路两侧：报告原文前四步为发端、后两步为收端。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ChainSide {
  Tx,
  Rx,
}

impl ChainSide {
  /// 显示顺序：发端 → 收端。
  pub const ALL: [Self; 2] = [Self::Tx, Self::Rx];

  /// 与设计板 `data-side` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Tx => "tx",
      Self::Rx => "rx",
    }
  }

  /// 该侧在 [`DIGITAL_STEPS`] 中原序连续切分的行下标。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::Tx => &[0, 1, 2, 3],
      Self::Rx => &[4, 5],
    }
  }

  /// 源行下标所属的一侧；越界返回 `None`。
  #[must_use]
  pub fn of_index(index: usize) -> Option<Self> {
    Self::ALL
      .into_iter()
      .find(|side| side.rows().contains(&index))
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn digital_comms_data_populated() {
    assert!(DIGITAL_CONCEPTS.len() >= 6);
    assert!(DIGITAL_SCHEMES.len() >= 5);
    assert!(DIGITAL_FORMULAS.len() >= 4);
    assert!(CHANNEL_CODING.len() >= 6);
    assert!(DIGITAL_STEPS.len() >= 5);
    assert!(!DIGITAL_TIPS.is_empty());
    // 香农公式与 Eb/N0 应存在。
    assert!(
      DIGITAL_FORMULAS
        .iter()
        .any(|(_, f, _)| f.contains("log₂(1 + S/N)"))
    );
    assert!(DIGITAL_FORMULAS.iter().any(|(_, f, _)| f.contains("Eb/N0")));
  }

  #[test]
  fn concept_pairs_follow_the_source_order_without_repeating() {
    let mut seen: Vec<usize> = CONCEPT_PAIRS
      .iter()
      .flat_map(|&(left, right)| [left, right])
      .collect();
    assert_eq!(CONCEPT_PAIRS.len(), 4);
    assert_eq!(seen, (0..DIGITAL_CONCEPTS.len()).collect::<Vec<_>>());
    seen.sort_unstable();
    seen.dedup();
    assert_eq!(seen.len(), DIGITAL_CONCEPTS.len());
    assert_eq!(DIGITAL_CONCEPTS[0].0, "比特 Bit");
    assert_eq!(DIGITAL_CONCEPTS[1].0, "符号 Symbol");
    assert_eq!(DIGITAL_CONCEPTS[6].0, "码间干扰 ISI");
    assert_eq!(DIGITAL_CONCEPTS[7].0, "香农极限 Shannon");
  }

  #[test]
  fn scheme_tiers_cover_every_row_and_keep_each_bits_value() {
    assert_eq!(Scheme::ALL.len(), DIGITAL_SCHEMES.len());
    assert_eq!(SCHEME_TIERS.len(), 4);
    assert_eq!(
      SCHEME_TIERS.each_ref().map(|tier| tier.schemes.len()),
      [4, 1, 1, 1]
    );
    let mut order: Vec<Scheme> = Vec::new();
    for tier in &SCHEME_TIERS {
      for &scheme in tier.schemes {
        assert_eq!(scheme.bits(), tier.bits.to_string());
        order.push(scheme);
      }
    }
    assert_eq!(
      order,
      [
        Scheme::Ask,
        Scheme::Bpsk,
        Scheme::Fsk,
        Scheme::Msk,
        Scheme::Qpsk,
        Scheme::Psk8,
        Scheme::Qam16,
      ]
    );
    assert_eq!(
      Scheme::ALL,
      [
        Scheme::Ask,
        Scheme::Bpsk,
        Scheme::Qpsk,
        Scheme::Psk8,
        Scheme::Fsk,
        Scheme::Msk,
        Scheme::Qam16,
      ]
    );
    assert_eq!(
      Scheme::ALL.map(|scheme| scheme.bits()),
      ["1", "1", "2", "3", "1", "1", "4"]
    );
    assert_eq!(
      Scheme::ALL.map(Scheme::code),
      ["ASK", "BPSK", "QPSK", "8PSK", "FSK", "MSK / GFSK", "16QAM"]
    );
    assert_eq!(
      Scheme::ALL.map(Scheme::as_str),
      ["ask", "bpsk", "qpsk", "8psk", "fsk", "msk", "16qam"]
    );
    assert_eq!(
      Scheme::ALL.map(Scheme::constellation),
      [
        None,
        Some(Constellation::Bpsk),
        Some(Constellation::Qpsk),
        Some(Constellation::Psk8),
        None,
        None,
        Some(Constellation::Qam16),
      ]
    );
    assert_eq!(scheme_ordinal(Scheme::Ask), 0);
    assert_eq!(scheme_ordinal(Scheme::Msk), 3);
    assert_eq!(scheme_ordinal(Scheme::Qpsk), 4);
    assert_eq!(scheme_ordinal(Scheme::Psk8), 5);
    assert_eq!(scheme_ordinal(Scheme::Qam16), 6);
  }

  #[test]
  fn formula_kinds_stay_aligned_with_the_source_rows() {
    assert_eq!(FORMULA_KINDS.len(), DIGITAL_FORMULAS.len());
    let expect = [
      ("shannon", "log₂(1 + S/N)"),
      ("bitrate", "Rb = Rs"),
      ("ebn0", "Eb/N0 ="),
      ("nyquist", "Rs ≤ 2B"),
      ("ber", "Pe = Q"),
    ];
    for ((kind, (_, formula, _)), (id, marker)) in
      FORMULA_KINDS.into_iter().zip(DIGITAL_FORMULAS).zip(expect)
    {
      assert_eq!(kind.as_str(), id);
      assert!(formula.contains(marker), "{formula} 应含 {marker}");
    }
  }

  #[test]
  fn coding_families_split_the_source_rows_in_order() {
    assert_eq!(CodingFamily::ALL.len(), 3);
    assert_eq!(
      CodingFamily::ALL.map(CodingFamily::rows),
      [&[0, 1][..], &[2, 3, 4, 5][..], &[6][..]]
    );
    assert_eq!(CodingFamily::Detect.as_str(), "detect");
    assert_eq!(CodingFamily::Correct.as_str(), "correct");
    assert_eq!(CodingFamily::Burst.as_str(), "burst");
    assert!(CHANNEL_CODING[0].0.contains("奇偶"));
    assert_eq!(CHANNEL_CODING[1].0, "CRC");
    assert_eq!(CHANNEL_CODING[2].0, "汉明码");
    assert!(CHANNEL_CODING[5].0.contains("LDPC"));
    assert!(CHANNEL_CODING[6].0.contains("交织"));
    for (index, _) in CHANNEL_CODING.iter().enumerate() {
      assert!(CodingFamily::of_index(index).is_some());
      let family = CodingFamily::of_index(index).expect("族");
      assert!(family.rows().contains(&index));
    }
    assert!(CodingFamily::of_index(CHANNEL_CODING.len()).is_none());
  }

  #[test]
  fn weak_groups_split_the_source_rows_by_period() {
    assert_eq!(WeakGroup::ALL.len(), 2);
    assert_eq!(
      WeakGroup::ALL.map(WeakGroup::rows),
      [&[0, 1, 2][..], &[3, 4][..]]
    );
    assert_eq!(WeakGroup::Short.as_str(), "short");
    assert_eq!(WeakGroup::Long.as_str(), "long");
    assert_eq!(WEAK_SIGNAL_PROTOCOLS.len(), 5);
    assert_eq!(WEAK_SIGNAL_PROTOCOLS[0].0, "FT8");
    assert_eq!(WEAK_SIGNAL_PROTOCOLS[1].0, "FT4");
    assert_eq!(WEAK_SIGNAL_PROTOCOLS[2].0, "JS8");
    assert_eq!(WEAK_SIGNAL_PROTOCOLS[3].0, "Q65");
    assert_eq!(WEAK_SIGNAL_PROTOCOLS[4].0, "WSPR");
    assert!(WEAK_SIGNAL_PROTOCOLS[0].1.contains("15 秒"));
    assert!(WEAK_SIGNAL_PROTOCOLS[1].1.contains("7.5 秒"));
    assert!(WEAK_SIGNAL_PROTOCOLS[3].1.contains("30–300 秒"));
    assert!(WEAK_SIGNAL_PROTOCOLS[4].1.contains("2 分钟"));
    for (index, _) in WEAK_SIGNAL_PROTOCOLS.iter().enumerate() {
      assert!(WeakGroup::of_index(index).is_some());
    }
    assert!(WeakGroup::of_index(WEAK_SIGNAL_PROTOCOLS.len()).is_none());
  }

  #[test]
  fn chain_sides_split_the_six_steps_in_original_order() {
    assert_eq!(ChainSide::ALL.len(), 2);
    assert_eq!(
      ChainSide::ALL.map(ChainSide::rows),
      [&[0, 1, 2, 3][..], &[4, 5][..]]
    );
    assert_eq!(ChainSide::Tx.as_str(), "tx");
    assert_eq!(ChainSide::Rx.as_str(), "rx");
    assert_eq!(DIGITAL_STEPS.len(), 6);
    assert_eq!(DIGITAL_STEPS[0].0, "信源编码");
    assert_eq!(DIGITAL_STEPS[3].0, "上变频与发射");
    assert_eq!(DIGITAL_STEPS[4].0, "接收与同步");
    assert_eq!(DIGITAL_STEPS[5].0, "解调与译码");
    for (index, _) in DIGITAL_STEPS.iter().enumerate() {
      assert!(ChainSide::of_index(index).is_some());
    }
    assert!(ChainSide::of_index(DIGITAL_STEPS.len()).is_none());
  }
}
