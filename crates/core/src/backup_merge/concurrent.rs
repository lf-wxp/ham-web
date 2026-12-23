//! 自动同步的三方合并。只从远端扣一次共同历史，再复用手动导入的饱和加法、
//! 集合并集和最佳纪录规则；先扣再加，避免接近计数上限时先饱和而少算。

use super::*;
use crate::morse_trainer::roll_daily_snapshot;

/// 并发修改时，是否需要上次共同的值才能区分累计量与增量、未修改与删除。
#[must_use]
pub fn needs_common_base(key: &str) -> bool {
  merger(key).is_some()
}

/// 只合并需要共同基线的键。未知键、解析失败、累计量回退或笔记冲突均返回 `None`，
/// 调用方应保留两端原值，不能再回落到手动导入。
#[must_use]
pub fn merge_concurrent(key: &str, base: &str, local: &str, remote: &str) -> Option<String> {
  merger(key)?(Inputs {
    base: Some(base),
    local,
    remote,
  })
}

pub(super) fn merge_import(key: &str, local: &str, remote: &str) -> Option<String> {
  merger(key)?(Inputs {
    base: None,
    local,
    remote,
  })
}

struct Inputs<'a> {
  base: Option<&'a str>,
  local: &'a str,
  remote: &'a str,
}

type Merger = fn(Inputs<'_>) -> Option<String>;

fn merger(key: &str) -> Option<Merger> {
  Some(match key {
    "study-stats" => |i| i.merge(study_delta, merge_study_stats),
    "question-stats" => |i| i.merge(question_delta, merge_question_stats),
    "study-daily" => |i| i.merge(daily_delta, merge_study_daily),
    "morse-stats" => |i| i.merge(morse_delta, merge_morse_stats),
    "morse-koch" => |i| i.merge(koch_delta, merge_morse_koch),
    "morse-runner" => |i| i.merge(runner_delta, merge_morse_runner),
    "morse-send" => |i| i.merge(send_delta, merge_morse_send),
    "question-notes" => |i| i.merge(notes_delta, merge_notes),
    _ => return None,
  })
}

impl Inputs<'_> {
  fn merge<T: serde::de::DeserializeOwned + serde::Serialize>(
    self,
    delta: impl FnOnce(T, &mut T, &mut T) -> Option<()>,
    combine: impl FnOnce(&mut T, T),
  ) -> Option<String> {
    let mut local = match serde_json::from_str::<T>(self.local) {
      Ok(value) => value,
      // 只有手动恢复才允许用备份替换损坏的本机值。
      Err(_) if self.base.is_none() => return adopt_backup::<T>(self.remote),
      Err(_) => return None,
    };
    let mut remote = serde_json::from_str(self.remote).ok()?;
    if let Some(base) = self.base {
      delta(serde_json::from_str(base).ok()?, &mut local, &mut remote)?;
    }
    combine(&mut local, remote);
    serde_json::to_string(&local).ok()
  }
}

fn subtract<T: Copy + Ord + std::ops::SubAssign>(base: T, local: T, remote: &mut T) -> Option<()> {
  if local < base || *remote < base {
    return None;
  }
  *remote -= base;
  Some(())
}

// 答对数是总数的子集；即使两个数都没减，答错数减少也说明改写过历史。
fn tally(base: (u32, u32), local: (u32, u32), remote: (&mut u32, &mut u32)) -> Option<()> {
  let other = base.0.checked_sub(base.1)?;
  for (total, part) in [local, (*remote.0, *remote.1)] {
    if total < part || (total != u32::MAX && total - part < other) {
      return None;
    }
  }
  subtract(base.0, local.0, remote.0)?;
  subtract(base.1, local.1, remote.1)
}

fn study_delta(base: StudyStats, local: &mut StudyStats, remote: &mut StudyStats) -> Option<()> {
  category_delta(&base.total, &local.total, &mut remote.total)?;
  for (bank, old) in base.banks {
    let left = local.banks.get(&bank)?;
    let right = remote.banks.get_mut(&bank)?;
    if !old.seen.is_subset(&left.seen) || !old.seen.is_subset(&right.seen) {
      return None;
    }
    category_delta(&old.stats, &left.stats, &mut right.stats)?;
  }
  Some(())
}

fn category_delta(
  base: &CategoryStats,
  local: &CategoryStats,
  remote: &mut CategoryStats,
) -> Option<()> {
  tally(
    (base.answered, base.correct),
    (local.answered, local.correct),
    (&mut remote.answered, &mut remote.correct),
  )?;
  for (old, left, right) in [
    (&base.categories, &local.categories, &mut remote.categories),
    (&base.subs, &local.subs, &mut remote.subs),
  ] {
    for (key, b) in old {
      let l = left.get(key)?;
      let r = right.get_mut(key)?;
      tally(
        (b.answered, b.correct),
        (l.answered, l.correct),
        (&mut r.answered, &mut r.correct),
      )?;
    }
  }
  Some(())
}

fn question_delta(
  base: QuestionStats,
  local: &mut QuestionStats,
  remote: &mut QuestionStats,
) -> Option<()> {
  for (id, b) in base.items {
    let l = local.items.get(&id)?;
    let r = remote.items.get_mut(&id)?;
    tally(
      (b.attempts, b.correct),
      (l.attempts, l.correct),
      (&mut r.attempts, &mut r.correct),
    )?;
    subtract(b.duration_ms, l.duration_ms, &mut r.duration_ms)?;
  }
  Some(())
}

fn daily_delta(base: DailyLog, local: &mut DailyLog, remote: &mut DailyLog) -> Option<()> {
  // 滚动窗口满了以后，正常淘汰的日期也必然落在合并后的窗口之外。
  let expired = |log: &DailyLog, day: &str| {
    log.days.len() >= KEEP_DAYS && log.days.keys().next().is_some_and(|k| k.as_str() > day)
  };
  for (day, b) in base.days {
    if expired(local, &day) || expired(remote, &day) {
      continue;
    }
    let l = local.days.get(&day)?;
    let r = remote.days.get_mut(&day)?;
    tally(
      (b.answered, b.new),
      (l.answered, l.new),
      (&mut r.answered, &mut r.new),
    )?;
    subtract(b.duration_ms, l.duration_ms, &mut r.duration_ms)?;
  }
  Some(())
}

fn morse_delta(
  mut base: MorseStats,
  local: &mut MorseStats,
  remote: &mut MorseStats,
) -> Option<()> {
  subtract(base.correct, local.correct, &mut remote.correct)?;
  subtract(base.wrong, local.wrong, &mut remote.wrong)?;
  for (ch, &count) in &base.mistakes {
    subtract(
      count,
      *local.mistakes.get(ch)?,
      remote.mistakes.get_mut(ch)?,
    )?;
  }
  // 换日会把前一天的统计从 today_* 挪到 daily。先对齐日期，才能按同一天扣掉基线。
  if local.today < base.today
    || remote.today < base.today
    || local.best_streak.min(remote.best_streak) < base.best_streak
    || local.top_wpm.min(remote.top_wpm) < base.top_wpm
  {
    return None;
  }
  let today = std::cmp::max(&local.today, &remote.today).clone();
  for stats in [&mut base, &mut *local, &mut *remote] {
    if stats.daily.contains_key(&stats.today)
      || stats.daily.contains_key(&today)
      || (stats.today.is_empty() && (stats.today_correct != 0 || stats.today_wrong != 0))
    {
      return None;
    }
    roll_daily_snapshot(
      &mut stats.daily,
      &mut stats.today,
      &mut stats.today_correct,
      &mut stats.today_wrong,
      &today,
    );
  }
  subtract(
    base.today_correct,
    local.today_correct,
    &mut remote.today_correct,
  )?;
  subtract(base.today_wrong, local.today_wrong, &mut remote.today_wrong)?;
  for (day, (right, wrong)) in base.daily {
    let l = local.daily.get(&day)?;
    let r = remote.daily.get_mut(&day)?;
    subtract(right, l.0, &mut r.0)?;
    subtract(wrong, l.1, &mut r.1)?;
  }
  Some(())
}

fn char_delta(b: CharTally, l: CharTally, r: &mut CharTally) -> Option<()> {
  tally(
    (b.sent, b.correct),
    (l.sent, l.correct),
    (&mut r.sent, &mut r.correct),
  )
}

fn koch_delta(
  base: KochProgress,
  local: &mut KochProgress,
  remote: &mut KochProgress,
) -> Option<()> {
  if local.level < base.level || remote.level < base.level {
    return None;
  }
  // 升级后本级统计从零开始；只有双方都留在基线等级才会重复累计旧的本级统计。
  if local.level == base.level && remote.level == base.level {
    char_delta(base.level_tally, local.level_tally, &mut remote.level_tally)?;
  }
  for (ch, old) in base.chars {
    char_delta(old, *local.chars.get(&ch)?, remote.chars.get_mut(&ch)?)?;
  }
  Some(())
}

fn runner_delta(
  base: RunnerStats,
  local: &mut RunnerStats,
  remote: &mut RunnerStats,
) -> Option<()> {
  if local.best_score.min(remote.best_score) < base.best_score
    || local.top_wpm.min(remote.top_wpm) < base.top_wpm
  {
    return None;
  }
  subtract(base.sessions, local.sessions, &mut remote.sessions)?;
  tally(
    (base.qsos, base.calls_ok),
    (local.qsos, local.calls_ok),
    (&mut remote.qsos, &mut remote.calls_ok),
  )?;
  for (ch, count) in base.missed {
    subtract(count, *local.missed.get(&ch)?, remote.missed.get_mut(&ch)?)?;
  }
  Some(())
}

fn send_delta(base: SendStats, local: &mut SendStats, remote: &mut SendStats) -> Option<()> {
  if local.best_streak.min(remote.best_streak) < base.best_streak {
    return None;
  }
  subtract(base.correct, local.correct, &mut remote.correct)?;
  subtract(base.wrong, local.wrong, &mut remote.wrong)
}

type Notes = BTreeMap<String, String>;

fn notes_delta(base: Notes, local: &mut Notes, remote: &mut Notes) -> Option<()> {
  // 去掉每道题未修改的一侧，另一侧的缺席就能准确表示删除。
  for (id, old) in base {
    if remote.get(&id) == Some(&old) {
      remote.remove(&id);
    } else if local.get(&id) == Some(&old) {
      local.remove(&id);
    } else if local.get(&id) != remote.get(&id) {
      return None;
    }
  }
  // 基线里没有的题，双方同时新增也可能写了不同内容。
  for (id, note) in remote {
    if local.get(id).is_some_and(|other| other != note) {
      return None;
    }
  }
  Some(())
}

// 手动导入同题保留本机；并发合并走到这里时，同题只可能是相同的笔记。
fn merge_notes(local: &mut Notes, remote: Notes) {
  for (id, note) in remote {
    local.entry(id).or_insert(note);
  }
}

#[cfg(test)]
mod tests;
