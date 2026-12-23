use super::*;
use crate::bank::Bank;
use crate::study_plan::DayTally;

fn merged<T: serde::de::DeserializeOwned>(key: &str, base: &str, local: &str, remote: &str) -> T {
  let json = merge_concurrent(key, base, local, remote).expect("应能合并");
  serde_json::from_str(&json).expect("合并结果应能读回原类型")
}

#[test]
fn only_additive_stats_and_notes_need_common_values() {
  for key in [
    "study-stats",
    "question-stats",
    "study-daily",
    "morse-stats",
    "morse-koch",
    "morse-runner",
    "morse-send",
    "question-notes",
  ] {
    assert!(needs_common_base(key), "{key}");
  }
  for key in [
    "morse-settings",
    "card-review",
    "mistake-book",
    "rpg-stars",
    "unknown",
  ] {
    assert!(!needs_common_base(key), "{key}");
    assert_eq!(merge_concurrent(key, "{}", "{}", "{}"), None, "{key}");
  }
}

#[test]
fn successive_rounds_count_shared_history_once_but_manual_import_still_adds() {
  let local = r#"{"answered":2}"#;
  let remote = r#"{"answered":5}"#;
  let first = merge_concurrent("study-stats", r#"{"answered":1}"#, local, remote).unwrap();
  assert_eq!(
    serde_json::from_str::<StudyStats>(&first)
      .unwrap()
      .total
      .answered,
    6
  );
  let second: StudyStats = merged(
    "study-stats",
    &first,
    r#"{"answered":7}"#,
    r#"{"answered":9}"#,
  );
  assert_eq!(second.total.answered, 10);
  let third: StudyStats = merged("study-stats", &first, &first, &first);
  assert_eq!(third.total.answered, 6);
  let manual = merge_value("study-stats", Some(local), remote).unwrap();
  assert_eq!(
    serde_json::from_str::<StudyStats>(&manual)
      .unwrap()
      .total
      .answered,
    7
  );
}

#[test]
fn nested_study_counts_use_their_own_bases_and_seen_is_a_union() {
  let stats: StudyStats = merged(
    "study-stats",
    r#"{"categories":{"x":{"answered":2,"correct":1}},"banks":{"A":{"answered":3,"subs":{"p":{"answered":2,"correct":1}},"seen":["a"]}}}"#,
    r#"{"categories":{"x":{"answered":3,"correct":2}},"banks":{"A":{"answered":4,"subs":{"p":{"answered":3,"correct":2}},"seen":["a","b"]}}}"#,
    r#"{"categories":{"x":{"answered":4,"correct":1}},"banks":{"A":{"answered":5,"subs":{"p":{"answered":4,"correct":1}},"seen":["a","c"]},"B":{"answered":1}}}"#,
  );
  let a = &stats.banks[&Bank::A];
  let tally = Tally {
    answered: 5,
    correct: 2,
  };
  assert_eq!(stats.total.categories["x"], tally);
  assert_eq!(a.stats.subs["p"], tally);
  assert_eq!(a.stats.answered, 6);
  assert_eq!(a.seen, ["a".into(), "b".into(), "c".into()].into());
  assert_eq!(stats.banks[&Bank::B].stats.answered, 1);
}

#[test]
fn question_time_adds_only_new_duration_and_uses_latest_timestamp() {
  let stats: QuestionStats = merged(
    "question-stats",
    r#"{"items":{"q":{"attempts":1,"correct":1,"duration_ms":500,"last_ms":10}}}"#,
    r#"{"items":{"q":{"attempts":2,"correct":1,"duration_ms":600,"last_ms":40}}}"#,
    r#"{"items":{"q":{"attempts":5,"correct":4,"duration_ms":1000,"last_ms":30},"r":{"attempts":1,"correct":0,"last_ms":30}}}"#,
  );
  let q = stats.items["q"];
  assert_eq!(
    (q.attempts, q.correct, q.duration_ms, q.last_ms),
    (6, 4, 1100, 40)
  );
  assert_eq!(stats.items["r"].attempts, 1);
}

#[test]
fn daily_totals_allow_eviction_but_not_deletion_within_the_window() {
  let mut base = DailyLog::default();
  for i in 0..KEEP_DAYS {
    base.add(&format!("{i:03}"), false, 10);
  }
  let mut local = base.clone();
  local.add("001", false, 20);
  local.add("999", true, 15);
  let mut remote = base.clone();
  remote.add("001", true, 40);
  let base = serde_json::to_string(&base).unwrap();
  let local = serde_json::to_string(&local).unwrap();
  let remote = serde_json::to_string(&remote).unwrap();
  let log: DailyLog = merged("study-daily", &base, &local, &remote);
  assert_eq!(log.days.len(), KEEP_DAYS);
  assert!(!log.days.contains_key("000"));
  assert_eq!(
    log.on("001"),
    DayTally {
      answered: 3,
      new: 1,
      duration_ms: 70
    }
  );
  assert_eq!(log.on("999").new, 1);
  assert_eq!(merge_concurrent("study-daily", &base, "{}", &remote), None);
}

#[test]
fn morse_rollover_combines_the_same_date_across_today_and_history() {
  let base = r#"{"correct":1,"wrong":1,"mistakes":{"A":1},"today":"2026-12-20","today_correct":1,"today_wrong":1}"#;
  let local = r#"{"correct":2,"wrong":2,"mistakes":{"A":2},"today":"2026-12-20","today_correct":2,"today_wrong":2,"best_streak":2}"#;
  let remote = r#"{"correct":5,"wrong":3,"mistakes":{"A":3},"today":"2026-12-21","today_correct":2,"today_wrong":1,"daily":{"2026-12-20":[3,2]},"top_wpm":20}"#;
  for (l, r) in [(local, remote), (remote, local)] {
    let stats: MorseStats = merged("morse-stats", base, l, r);
    assert_eq!((stats.correct, stats.wrong, stats.mistakes["A"]), (6, 4, 4));
    assert_eq!((stats.best_streak, stats.top_wpm), (2, 20.0));
    assert_eq!(stats.daily["2026-12-20"], (4, 3));
    assert_eq!(stats.today, "2026-12-21");
    assert_eq!((stats.today_correct, stats.today_wrong), (2, 1));
  }
  let stats: MorseStats = merged("morse-stats", base, local, local);
  assert_eq!((stats.today_correct, stats.today_wrong), (3, 3));
}

#[test]
fn koch_only_subtracts_level_history_at_the_same_level() {
  let base = r#"{"level":2,"char_wpm":20,"effective_wpm":10,"level_tally":{"sent":3,"correct":1},"chars":{"K":{"sent":3,"correct":1}}}"#;
  let local = r#"{"level":2,"char_wpm":20,"effective_wpm":10,"level_tally":{"sent":4,"correct":2},"chars":{"K":{"sent":4,"correct":2}}}"#;
  let next = r#"{"level":3,"char_wpm":23,"effective_wpm":12,"level_tally":{"sent":1,"correct":0},"chars":{"K":{"sent":6,"correct":3}}}"#;
  let same: KochProgress = merged("morse-koch", base, local, local);
  assert_eq!(
    same.level_tally,
    CharTally {
      sent: 5,
      correct: 3
    }
  );
  let upgraded: KochProgress = merged("morse-koch", base, local, next);
  assert_eq!(
    (upgraded.level, upgraded.char_wpm, upgraded.effective_wpm),
    (3, 23, 12)
  );
  assert_eq!(upgraded.level_tally.sent, 1);
  assert_eq!(
    upgraded.chars[&'K'],
    CharTally {
      sent: 7,
      correct: 4
    }
  );
  let both: KochProgress = merged("morse-koch", base, next, next);
  assert_eq!(both.level_tally.sent, 2);
}

#[test]
fn runner_adds_sessions_and_misses_but_keeps_best_records_and_local_preferences() {
  let stats: RunnerStats = merged(
    "morse-runner",
    r#"{"sessions":1,"qsos":2,"calls_ok":1,"missed":{"K":1}}"#,
    r#"{"sessions":2,"qsos":4,"calls_ok":2,"missed":{"K":2},"wpm":15,"best_score":20}"#,
    r#"{"sessions":5,"qsos":9,"calls_ok":4,"missed":{"K":3,"M":1},"wpm":30,"top_wpm":26}"#,
  );
  assert_eq!((stats.sessions, stats.qsos, stats.calls_ok), (6, 11, 5));
  assert_eq!((stats.missed[&'K'], stats.missed[&'M']), (4, 1));
  assert_eq!((stats.wpm, stats.best_score, stats.top_wpm), (15, 20, 26));
}

#[test]
fn send_counts_are_additive_but_streak_is_a_record() {
  let stats: SendStats = merged(
    "morse-send",
    r#"{"correct":1,"wrong":1,"best_streak":1}"#,
    r#"{"correct":2,"wrong":2,"best_streak":2}"#,
    r#"{"correct":5,"wrong":3,"best_streak":4}"#,
  );
  assert_eq!((stats.correct, stats.wrong, stats.best_streak), (6, 4, 4));
  let before = r#"{"correct":2,"wrong":1,"best_streak":2}"#;
  let reset = r#"{"correct":3,"wrong":2,"best_streak":1}"#;
  assert_eq!(merge_concurrent("morse-send", before, reset, before), None);
}

#[test]
fn subtraction_precedes_saturation() {
  let full: StudyStats = merged(
    "study-stats",
    r#"{"answered":5}"#,
    r#"{"answered":4294967294}"#,
    r#"{"answered":9}"#,
  );
  assert_eq!(full.total.answered, u32::MAX);
}

#[test]
fn broken_or_reset_values_do_not_fall_back_to_import() {
  let key = "study-stats";
  let base = r#"{"answered":2,"correct":1}"#;
  let good = r#"{"answered":4,"correct":2}"#;
  for bad in [
    "{",
    "{}",
    r#"{"answered":3}"#,
    r#"{"answered":3,"correct":3}"#,
  ] {
    assert_eq!(merge_concurrent(key, base, good, bad), None, "{bad}");
    assert_eq!(merge_concurrent(key, base, bad, good), None, "{bad}");
  }
  assert_eq!(merge_concurrent(key, "{", good, good), None);
  assert_eq!(merge_value(key, Some("{"), good).as_deref(), Some(good));
  let nested = r#"{"banks":{"A":{"answered":1}}}"#;
  assert_eq!(merge_concurrent(key, nested, nested, good), None);
}

#[test]
fn notes_propagate_independent_edits_deletions_and_identical_changes() {
  let base = r#"{"a":"旧","b":"旧","c":"旧","d":"旧","e":"旧","f":"旧","g":"留"}"#;
  let local = r#"{"a":"甲","b":"旧","d":"旧","e":"同","g":"留","h":"新"}"#;
  let remote = r#"{"a":"旧","b":"乙","c":"旧","e":"同","g":"留","i":"新"}"#;
  for (l, r) in [(local, remote), (remote, local)] {
    assert_eq!(
      merge_concurrent("question-notes", base, l, r).as_deref(),
      Some(r#"{"a":"甲","b":"乙","e":"同","g":"留","h":"新","i":"新"}"#)
    );
  }
}

#[test]
fn notes_conflict_on_different_edits_or_additions_and_delete_vs_edit() {
  let old = r#"{"q":"旧"}"#;
  let a = r#"{"q":"甲"}"#;
  let b = r#"{"q":"乙"}"#;
  for (base, local, remote) in [(old, a, b), ("{}", a, b), (old, "{}", b), (old, a, "{}")] {
    assert_eq!(
      merge_concurrent("question-notes", base, local, remote),
      None
    );
  }
}
