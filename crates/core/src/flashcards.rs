//! 闪卡刷题：本轮会话读数（阶段、题号、已过 / 剩余、进度）的纯派生。
//!
//! 页面状态只有 `current`（0 基）、`known` / `unknown` / `skipped`、`finished`、
//! `loading` 与题库总数；所有展示用读数都从这几个值算出，不另存一份。
//! 进度取「当前位置 / 总题数」：第 1 题就有一格游标，进入结算时满格。

/// 卡面阶段（`slug` 直接写到 DOM 的 `data-*` 上）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Phase {
  Front,
  Back,
  Finished,
  Loading,
  Empty,
}

impl Phase {
  /// 小写 slug（`front` / `back` / `finished` / `loading` / `empty`）。
  #[must_use]
  pub const fn slug(self) -> &'static str {
    match self {
      Self::Front => "front",
      Self::Back => "back",
      Self::Finished => "finished",
      Self::Loading => "loading",
      Self::Empty => "empty",
    }
  }

  /// 是否已揭晓答案。
  #[must_use]
  pub const fn is_back(self) -> bool {
    matches!(self, Self::Back)
  }
}

/// 阶段判定：加载 → 空题库 → 结算 → 背面 → 正面（排在前面的状态优先）。
#[must_use]
pub fn phase(loading: bool, total: usize, finished: bool, revealed: bool) -> Phase {
  if loading {
    Phase::Loading
  } else if total == 0 {
    Phase::Empty
  } else if finished {
    Phase::Finished
  } else if revealed {
    Phase::Back
  } else {
    Phase::Front
  }
}

/// 当前题号（1 基）：空题库为 0，超出范围时夹到 `total`。
#[must_use]
pub fn position(current: usize, total: usize) -> usize {
  if total == 0 {
    0
  } else {
    current.saturating_add(1).min(total)
  }
}

/// 已过题数：正常态 = `current`（0 基，已处理题数）；结算态 = `total`。
#[must_use]
pub fn processed(current: usize, total: usize, finished: bool) -> usize {
  if finished { total } else { current.min(total) }
}

/// 剩余题数：正常态 = `total - (current + 1)`；结算态 = 0。
#[must_use]
pub fn remaining(current: usize, total: usize, finished: bool) -> usize {
  if finished {
    0
  } else {
    total.saturating_sub(current.saturating_add(1))
  }
}

/// 进度轨位置（0..=1）：`position / total`，结算态满格；空题库 0。
#[must_use]
pub fn progress(current: usize, total: usize, finished: bool) -> f64 {
  if total == 0 {
    0.0
  } else if finished {
    1.0
  } else {
    #[allow(clippy::cast_precision_loss)]
    let ratio = position(current, total) as f64 / total as f64;
    ratio.clamp(0.0, 1.0)
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn phase_prefers_loading_and_empty_before_finished() {
    assert_eq!(phase(true, 0, false, false), Phase::Loading);
    assert_eq!(phase(true, 10, true, true), Phase::Loading);
    assert_eq!(phase(false, 0, true, true), Phase::Empty);
    assert_eq!(phase(false, 10, true, true), Phase::Finished);
    assert_eq!(phase(false, 10, false, true), Phase::Back);
    assert_eq!(phase(false, 10, false, false), Phase::Front);
    assert!(Phase::Back.is_back());
    assert!(!Phase::Front.is_back());
    assert_eq!(Phase::Finished.slug(), "finished");
  }

  #[test]
  fn position_is_one_based_and_clamped() {
    assert_eq!(position(0, 683), 1);
    assert_eq!(position(11, 683), 12);
    assert_eq!(position(682, 683), 683);
    assert_eq!(position(999, 683), 683);
    assert_eq!(position(0, 0), 0);
  }

  #[test]
  fn processed_and_remaining_follow_the_round() {
    assert_eq!(processed(11, 683, false), 11);
    assert_eq!(remaining(11, 683, false), 671);
    assert_eq!(processed(0, 683, false), 0);
    assert_eq!(remaining(0, 683, false), 682);
    assert_eq!(processed(682, 683, false), 682);
    assert_eq!(remaining(682, 683, false), 0);
    assert_eq!(processed(682, 683, true), 683);
    assert_eq!(remaining(682, 683, true), 0);
    assert_eq!(processed(0, 0, false), 0);
    assert_eq!(remaining(0, 0, false), 0);
  }

  #[test]
  fn progress_tracks_the_one_based_position() {
    assert!((progress(0, 683, false) - 1.0 / 683.0).abs() < 1e-12);
    assert!((progress(11, 683, false) - 12.0 / 683.0).abs() < 1e-12);
    assert!((progress(682, 683, false) - 1.0).abs() < 1e-12);
    assert!((progress(682, 683, true) - 1.0).abs() < 1e-12);
    assert!((progress(0, 0, false)).abs() < 1e-12);
    // 超出范围夹到满格，不会画出轨道外。
    assert!((progress(999, 683, false) - 1.0).abs() < 1e-12);
  }
}
