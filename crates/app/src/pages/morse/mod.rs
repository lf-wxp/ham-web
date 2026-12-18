//! 莫尔斯电码：速查码表、四路训练与三项听抄。
//!
//! 两套皮肤各一份视图：现代风按设计板 `morse` 落成「电键台」（`modern/`：页头 → 台面 →
//! 四路信道与舞台 → 码表 → 三项听抄）；像素风保留原卡片与 Tabs 版式（`pixel/`）。
//! 数据口径两套共用 `ham_web_core::{morse, morse_store, morse_trainer, koch, cw_runner}`：
//! 编译期常量与本地存档，不写 URL、不请求题库。

mod callsign_session;
mod decode_drill;
mod decode_keys;
mod drills;
mod microphone;
mod modern;
mod morse_key;
mod morse_page;
mod pixel;
mod signal_bars;

pub use morse_page::MorsePage;

use ham_web_core::cw_runner::RunnerStats;
use ham_web_core::koch::KochProgress;
use ham_web_core::morse_store::{MorseStats, SendStats, TrainerSettings};

use crate::util::random;

pub use ham_web_core::morse_trainer::{
  MODES, Mode, Question, Scope, Target, random_choice, random_question,
};

/// 卡片试听的默认速度。
const CARD_WPM: f64 = 20.0;

/// 本地存档 key（两套皮肤共用一份口径）。
const KOCH_KEY: &str = "morse-koch";
const RUNNER_KEY: &str = "morse-runner";
const STATS_KEY: &str = "morse-stats";
const SEND_KEY: &str = "morse-send";
const TRAINER_KEY: &str = "morse-trainer";

fn load_koch() -> KochProgress {
  let mut progress = crate::util::storage::get_json::<KochProgress>(KOCH_KEY).unwrap_or_default();
  // 旧版可能保存了高于字符速度的有效速度，修正后导出与实际播放才能一致。
  if progress.normalize_speeds() {
    save_koch(&progress);
  }
  progress
}

fn save_koch(progress: &KochProgress) {
  crate::util::storage::set_json(KOCH_KEY, progress);
}

/// CW 专用符号（合并码，整体拍发、字符间无间隔）。
const PROSIGNS: &[(&str, &str, &str)] = &[
  ("AR", ".-.-.", "报文结束"),
  ("SK", "...-.-", "通联结束"),
  ("KN", "-.--.", "仅邀指定台"),
  ("BT", "-...-", "分隔/暂停"),
  ("AS", ".-...", "请稍候"),
  ("HH", "........", "更正（误发）"),
];

/// 把点划序列渲染为更直观的视觉符号：`.` → `•`、`-` → `—`（词间隔 `/` 原样保留）。
fn morse_display(code: &str) -> String {
  code
    .chars()
    .map(|c| match c {
      '.' => '•',
      '-' => '—',
      other => other,
    })
    .collect()
}

/// 提交反馈。
#[derive(Debug, Clone, PartialEq, Eq)]
struct Feedback {
  ok: bool,
  question: Question,
}

fn load_stats() -> MorseStats {
  crate::util::storage::get_json(STATS_KEY).unwrap_or_default()
}

fn save_stats(stats: &MorseStats) {
  crate::util::storage::set_json(STATS_KEY, stats);
}

fn load_runner() -> RunnerStats {
  crate::util::storage::get_json(RUNNER_KEY).unwrap_or_default()
}

fn save_runner(stats: &RunnerStats) {
  crate::util::storage::set_json(RUNNER_KEY, stats);
}

fn load_send() -> SendStats {
  crate::util::storage::get_json(SEND_KEY).unwrap_or_default()
}

fn save_send(stats: &SendStats) {
  crate::util::storage::set_json(SEND_KEY, stats);
}

fn draw_question(
  stats: &MorseStats,
  scope: Scope,
  target: Target,
  mode: Mode,
) -> (Question, Vec<String>) {
  if mode == Mode::Choice {
    let (q, options, _) = random_choice(scope, target, &stats.mistakes, true, &mut random);
    (q, options)
  } else {
    (
      random_question(scope, target, &stats.mistakes, true, &mut random),
      Vec::new(),
    )
  }
}

/// 导出全部摩尔斯练习统计（解码/Koch/呼号/发报）为单个 JSON 文件。
fn export_all_morse_stats() {
  let mut map = serde_json::Map::new();
  for key in [STATS_KEY, KOCH_KEY, RUNNER_KEY, SEND_KEY] {
    if let Some(v) = crate::util::storage::get(key)
      && let Ok(j) = serde_json::from_str::<serde_json::Value>(&v)
    {
      map.insert(key.to_owned(), j);
    }
  }
  if let Ok(json) = serde_json::to_string_pretty(&serde_json::Value::Object(map)) {
    crate::util::download_text("morse-all-stats.json", &json, "application/json");
  }
}

fn load_trainer_settings() -> TrainerSettings {
  crate::util::storage::get_json(TRAINER_KEY).unwrap_or_default()
}

fn save_trainer_settings(s: &TrainerSettings) {
  crate::util::storage::set_json(TRAINER_KEY, s);
}

fn random_index(len: usize) -> usize {
  (random() * len as f64) as usize
}

/// 百分比取整（0 总数时为 0），两套皮肤共用一份舍入口径。
fn percent(correct: usize, total: usize) -> u32 {
  if total == 0 {
    0
  } else {
    (correct as f64 / total as f64 * 100.0).round() as u32
  }
}

/// 呼号抄收页里「静态标签」的胶囊样式。
///
/// 曾经带一个 `active` 参数、还有一支主色底 + `shadow-primary/20` 的分支，但唯一的调用点
/// （`callsign_runner.rs`）一直传 `false` 且挂在 `<span>` 上 —— 那一支是死代码，已删。
fn pill_class() -> &'static str {
  "inline-flex items-center justify-center whitespace-nowrap border bg-card px-3 py-1 text-xs"
}
