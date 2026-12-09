//! 现代风的干扰图鉴（S9 设计板 `pg_bestiary`）：读数 + 专题筛选 → 档案行。
//!
//! 版式：页头 → 4/8 双栏。左栏是「读 + 筛」（图鉴读数、专题筛选），右栏是「档案」
//! （吸顶工具条 + 单列档案行）。首屏即见档案；同一份专题数据只画一次（数量、占比条、
//! 选中态在同一行里）。空图鉴与「全部消除」是两种独立的零数据状态。
//!
//! 数据全部来自 [`BestiaryState`]（本地错题本 + 已消除集合），没有示意读数。

mod archive_panel;
mod archive_toolbar;
mod cleared_state;
mod dex_panel;
mod empty_state;
mod entry_row;
mod filter_empty;
mod page;
mod topic_panel;

pub(in crate::pages::bestiary) use page::ModernBestiaryPage;

use ham_web_core::mistake_book::{DAY_MS, MistakeRecord};

use super::bestiary_state::topic_of;

/// 一行档案的纯值：题号 / 专题 / 题干 / 答错次数 / 剩余连对 / 到期状态。
#[derive(Clone, PartialEq)]
pub(super) struct DexEntry {
  /// 错题 key（`<For>` 的键，也是排查链接的参数）。
  pub key: String,
  /// 题目 J 码；`None` 表示这道题没有编号（代码位显示 `—`）。
  pub code: Option<String>,
  pub topic_key: &'static str,
  pub topic_name: &'static str,
  pub question: String,
  pub wrong: u32,
  /// 掌握所需连对次数与还差次数。
  pub target: u8,
  pub left: u8,
  pub due: bool,
  /// 距离可排查还有几天（到期时为 0）。
  pub days: i64,
}

/// `MistakeRecord` → 档案行。
pub(super) fn entry_of(record: &MistakeRecord, now: i64) -> DexEntry {
  let (topic_key, topic_name) = topic_of(record);
  let target = record.target_streak();
  let left = target.saturating_sub(record.streak);
  let due = record.is_due(now);
  DexEntry {
    key: record.key.clone(),
    code: record.question.j_code().map(ToOwned::to_owned),
    topic_key,
    topic_name,
    question: record.question.question.clone(),
    wrong: record.wrong_count,
    target,
    left,
    due,
    days: ((record.due_ms - now).max(0) + DAY_MS - 1) / DAY_MS,
  }
}
