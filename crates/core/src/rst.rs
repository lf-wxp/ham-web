//! RST 信号报告：可懂度（R）、信号强度（S）、音调（T）与常用报告示例。
//!
//! 试听音量、听辨抽档与 RST 测验抽题都收在这里的纯函数里，页面只做视图与播报；
//! 计数与题池一律从 [`READABILITY`] / [`SIGNAL_STRENGTH`] / [`TONE`] 的长度派生。

use crate::exam::pick_four_choices;

/// R（Readability 可懂度）1–5。
pub const READABILITY: &[(&str, &str)] = &[
  ("R1", "无法辨别"),
  ("R2", "偶尔可辨个别字"),
  ("R3", "有相当困难才能辨别"),
  ("R4", "基本可辨，略有困难"),
  ("R5", "完全清晰可辨"),
];

/// S（Strength 信号强度）S1–S9（S9 对应接收机输入端约 50 μV / 50 Ω）。
pub const SIGNAL_STRENGTH: &[(&str, &str)] = &[
  ("S1", "极微弱信号"),
  ("S2", "很弱信号"),
  ("S3", "弱信号"),
  ("S4", "较弱信号"),
  ("S5", "中等信号"),
  ("S6", "中等偏强"),
  ("S7", "较强信号"),
  ("S8", "很强信号"),
  ("S9", "极强信号"),
];

/// T（Tone 音调）1–9，仅用于 CW。
pub const TONE: &[(&str, &str)] = &[
  ("T1", "极粗糙的交流声"),
  ("T2", "很粗糙的交流声"),
  ("T3", "粗糙、带交流声"),
  ("T4", "略带粗糙"),
  ("T5", "轻微滤波的交流声"),
  ("T6", "滤波音，略有波纹"),
  ("T7", "接近纯音，稍有波纹"),
  ("T8", "接近纯音"),
  ("T9", "纯净音调"),
];

/// 常用报告示例与说明。
pub const RST_EXAMPLES: &[(&str, &str)] = &[
  ("59", "语音通联的完美报告（R5 + S9）"),
  ("599", "CW 通联的完美报告（R5 + S9 + T9）"),
  ("RS(T)", "语音报 R+S 两位，CW 报 R+S+T 三位"),
];

/// S 档下标（0 起）对应的试听音量：S1≈0.05 … S9≈0.85。
#[must_use]
pub fn level_of(index: usize) -> f32 {
  0.05 + 0.10 * index as f32
}

/// S 档下标（0 起）对应的试听音量百分比（S1 = 5 … S9 = 85）。
#[must_use]
pub fn volume_percent(index: usize) -> u32 {
  (level_of(index) * 100.0).round() as u32
}

/// 随机抽一个 S 档下标（0 起）；`rng` 返回 `[0, 1)`，越界时夹到首档或末档。
#[must_use]
pub fn next_signal(rng: &mut impl FnMut() -> f64) -> usize {
  let len = SIGNAL_STRENGTH.len();
  if len == 0 {
    return 0;
  }
  ((rng() * len as f64) as usize).min(len - 1)
}

/// 一道 RST 测验题：给出代码，从已洗牌的四个不同含义中选出正确答案。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RstQuestion {
  /// 正确含义（用于判分与 `kt_tracked` 译文）。
  pub answer: &'static str,
  /// 正确代码（如 `R4` / `S7` / `T9`）。
  pub code: &'static str,
  /// 通道字母：`R` / `S` / `T`（由代码首字母得出）。
  pub channel: char,
  /// 4 个选项含义（含正确答案，已洗牌）。
  pub options: [&'static str; 4],
}

impl RstQuestion {
  /// 按含义原文判分，不受译文加载或语言切换影响。
  #[must_use]
  pub fn is_correct(&self, index: usize) -> bool {
    self.options.get(index) == Some(&self.answer)
  }
}

/// 抽一道 RST 测验题（R 5 + S 9 + T 9 = 23 个代码）。
///
/// 题池不足 4 条或抽不出 3 个不同含义的干扰项时返回 `None`。
#[must_use]
pub fn next_question(rng: &mut impl FnMut() -> f64) -> Option<RstQuestion> {
  let pool: Vec<(&'static str, &'static str)> = READABILITY
    .iter()
    .chain(SIGNAL_STRENGTH)
    .chain(TONE)
    .copied()
    .collect();
  let pick = pick_four_choices(&pool, |&(_, meaning)| meaning, rng)?;
  let (code, answer) = pool[pick.answer];
  Some(RstQuestion {
    answer,
    code,
    channel: code.chars().next().unwrap_or('R'),
    options: pick.options.map(|index| pool[index].1),
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  fn lcg() -> impl FnMut() -> f64 {
    let mut state = 0u64;
    move || {
      state = state
        .wrapping_mul(6364136223846793005)
        .wrapping_add(1442695040888963407);
      ((state >> 11) as f64) / ((1u64 << 53) as f64)
    }
  }

  #[test]
  fn rst_tables_populated() {
    assert_eq!(READABILITY.len(), 5);
    assert_eq!(SIGNAL_STRENGTH.len(), 9);
    assert_eq!(TONE.len(), 9);
    assert!(!RST_EXAMPLES.is_empty());
  }

  #[test]
  fn listen_volume_rises_from_s1_to_s9() {
    assert_eq!(level_of(0), 0.05);
    assert_eq!(level_of(SIGNAL_STRENGTH.len() - 1), 0.85);
    for (i, expected) in [5, 15, 25, 35, 45, 55, 65, 75, 85].into_iter().enumerate() {
      assert_eq!(volume_percent(i), expected);
    }
  }

  #[test]
  fn next_signal_stays_in_range() {
    let mut rng = lcg();
    for _ in 0..50 {
      assert!(next_signal(&mut rng) < SIGNAL_STRENGTH.len());
    }
    // 上界越界值夹到末档，下界 0 命中首档。
    assert_eq!(next_signal(&mut || 1.0), SIGNAL_STRENGTH.len() - 1);
    assert_eq!(next_signal(&mut || 0.0), 0);
    assert_eq!(next_signal(&mut || -1.0), 0);
  }

  #[test]
  fn constant_rng_never_yields_a_partial_question() {
    assert_eq!(next_question(&mut || 0.5), None);
  }

  #[test]
  fn question_has_four_unique_meanings_and_channel() {
    let mut rng = lcg();
    let mut seen = std::collections::BTreeSet::new();
    for _ in 0..80 {
      let q = next_question(&mut rng).expect("23 entries yield a question");
      assert_eq!(q.options.len(), 4);
      assert!(q.options.contains(&q.answer));
      let unique: std::collections::BTreeSet<_> = q.options.iter().copied().collect();
      assert_eq!(unique.len(), 4);
      for (index, &option) in q.options.iter().enumerate() {
        assert_eq!(q.is_correct(index), option == q.answer);
      }
      assert!(!q.is_correct(q.options.len()));
      assert_eq!(q.channel, q.code.chars().next().unwrap_or('R'));
      let table = match q.channel {
        'R' => READABILITY,
        'S' => SIGNAL_STRENGTH,
        'T' => TONE,
        other => panic!("unexpected channel {other}"),
      };
      assert!(table.contains(&(q.code, q.answer)));
      seen.insert(q.code);
    }
    assert!(seen.len() > 1, "抽题应覆盖多个代码");
  }

  #[test]
  fn question_rng_at_upper_bound_stays_in_range() {
    let values = [1.0, 0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
    let mut i = 0;
    let mut rng = || {
      let v = values[i % values.len()];
      i += 1;
      v
    };
    let q = next_question(&mut rng).expect("clamped draw still builds");
    assert_eq!(q.options.len(), 4);
    assert!(q.options.contains(&q.answer));
  }
}
