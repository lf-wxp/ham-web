//! 莫尔斯电码（现代风）：按 S9 设计板 `morse` 落成「电键台」（MORSE KEY BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 / 派生计数 / 副标题 / 范围说明 / 静态标签与页内跳转）
//! → 台面（音调 / 音量 / 试听 / 播放回执 / 一行字符统计）
//! → 训练台（左侧四路信道 + 右侧单舞台，四个训练器常驻隐藏切换、各自保留输入与统计）
//! → 码表（字母两列连续行 + 数字 / 标点 / 专用符号 / 时值）
//! → 三项听抄（缩语速答 + 单词抄收并排，麦克风解码通栏）。
//!
//! 数据口径：字符与专用符号来自 `ham_web_core::morse`；各项训练读写原 6 个 localStorage
//! key（`morse-koch` / `morse-runner` / `morse-stats` / `morse-trainer` / `morse-send` /
//! `morse-settings`）。页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的
//! 状态矩阵 / 数据契约 / 族级参考与说明脚注不进产品页。

mod abbrev_quiz;
mod aux;
mod bench;
mod callsign;
mod decode;
mod decode_stats;
mod decoder;
mod head;
mod koch;
mod page;
mod send;
mod sheet;
mod sheet_cells;
mod sheet_letters;
mod sheet_prosigns;
mod sheet_timing;
mod store;
mod studio;
mod tape;
mod trainer;
mod word_copy;

use ham_web_core::morse::{DIGITS, LETTERS, PUNCTUATION};
use leptos::prelude::request_animation_frame;

use crate::i18n::tf;

pub(crate) use page::ModernMorsePage;

use bench::MorseBench;
use head::MorseHead;
use sheet::MorseSheet;
use studio::use_studio;
use tape::MorseTape;
use trainer::MorseTrainerBench;

/// 页内锚点 id：页头跳转、码表索引与聚焦目标共用同一份。
pub(super) const BENCH_ID: &str = "morse-bench";
pub(super) const SHEET_ID: &str = "morse-sheet";
pub(super) const DIGITS_ID: &str = "morse-digits";
pub(super) const PUNCT_ID: &str = "morse-punct";
pub(super) const PROSIGNS_ID: &str = "morse-prosigns";
pub(super) const TIMING_ID: &str = "morse-timing";

/// 训练台四路信道的面板 id（`aria-controls` 与面板节点共用）。
pub(super) const STAGE_IDS: [&str; 4] = [
  "morse-stage-koch",
  "morse-stage-callsign",
  "morse-stage-decode",
  "morse-stage-send",
];

/// 四路训练与三项听抄的固定路数（页头计数由它派生）。
pub(super) const CHANNEL_COUNT: usize = 4;
pub(super) const AUX_COUNT: usize = 3;

/// 码表索引里的条目类别（按字母 / 数字 / 标点 / 专用 / 时值顺序）。
pub(super) fn total_chars() -> usize {
  LETTERS.len() + DIGITS.len() + PUNCTUATION.len()
}

/// 页头派生读数：`54 字符 · 6 专用符号 · 4 路训练 · 3 项听抄`。
pub(super) fn summary_text() -> String {
  let total = total_chars().to_string();
  let prosigns = super::PROSIGNS.len().to_string();
  tf(
    "morse.head-count",
    &[
      &total,
      &prosigns,
      &CHANNEL_COUNT.to_string(),
      &AUX_COUNT.to_string(),
    ],
  )
}

/// 页头右侧数据注：`26 字母 · 10 数字 · 18 标点 · 6 专用`。
pub(super) fn head_note_text() -> String {
  tf(
    "morse.head-note",
    &[
      &LETTERS.len().to_string(),
      &DIGITS.len().to_string(),
      &PUNCTUATION.len().to_string(),
      &super::PROSIGNS.len().to_string(),
    ],
  )
}

/// 页头范围说明（`字符总计` 由常量派生）。
pub(super) fn scope_text() -> String {
  tf("morse.head-scope", &[&total_chars().to_string()])
}

/// 码表索引右侧注：`54 条一点即听`。
pub(super) fn sheet_index_note_text() -> String {
  tf("morse.sheet-index-note", &[&total_chars().to_string()])
}

/// 跳到页内区块：只滚到区块并把焦点交给容器（`tabindex="-1"`），不写 URL。
///
/// 码表 / 听抄在 `Deferred` 里挂载，首帧刚过时目标可能还没出现：重试一帧再跳。
pub(super) fn jump_to_section(id: &'static str) {
  let find_and_go = move || -> bool {
    let Some(target) = crate::util::document().get_element_by_id(id) else {
      return false;
    };
    crate::util::focus_and_scroll_below_sticky(&target, None);
    true
  };
  if find_and_go() {
    return;
  }
  request_animation_frame(move || {
    let _ = find_and_go();
  });
}
