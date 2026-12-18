//! 每日挑战（现代风）：按设计板 `pg_daily_challenge` 落地。
//!
//! 四个节拍各有独立版式：今日简报（8/4 双栏：挑战 + 战绩/规则）、答题控制台
//! （吸顶会话条 + 题卡流 + 答题卡）、结算（分数 + 逐题条 + 打卡）、复盘
//! （摘要 + 索引 + 只读题卡）。数据全部来自 `super::DailyState` 的现有信号，
//! 逐题结论由 `answers` + `questions` 派生，不新增存储。

mod bank_scope;
mod brief_panel;
mod card;
mod checkin_panel;
mod model;
mod page;
mod record_panel;
mod report_panel;
mod review_panel;
mod rules_panel;
mod running_view;
mod session_bar;
mod sheet_panel;
mod skeleton;
mod stat_rows;

pub(crate) use page::ModernDailyChallenge;

use wasm_bindgen::JsCast;

use crate::util::document;

/// `YYYY-MM-DD` → `MM.DD`（只裁字符串，不加时区 / 日历逻辑）。
fn short_date(today: &str) -> String {
  today
    .get(5..)
    .map_or_else(|| today.to_owned(), |rest| rest.replace('-', "."))
}

/// 题卡锚点：答题卡的格子跳到对应题（答题中与复盘共用同一组 id）。
fn question_id(number: usize) -> String {
  format!("daily-q-{number}")
}

/// 滚到第 `number` 题（1 起）并把焦点交给它。`extra` 是要额外让出的吸顶高度（会话条）。
///
/// 只滚动不移焦点的话，键盘 / 读屏用户点完答题卡格子后仍停在格子上，读不到目标题。
/// 聚焦用 `preventScroll`：`focus()` 默认会先把目标瞬时滚进视口，冲掉现代风的平滑滚动；
/// 落位统一交给按吸顶高度算好的 [`crate::util::scroll_to_element_below`]。
fn jump_to(number: usize, extra: f64) {
  let Some(target) = document().get_element_by_id(&question_id(number)) else {
    return;
  };
  if let Some(el) = target.dyn_ref::<web_sys::HtmlElement>() {
    crate::util::focus_without_scroll(el);
  }
  crate::util::scroll_to_element_below(&target, extra);
}

/// 当前吸顶会话条的高度（复盘态没有会话条，返回 0）。
fn session_offset() -> f64 {
  document()
    .get_element_by_id("daily-session")
    .map_or(0.0, |el| el.get_bounding_client_rect().height() + 8.0)
}
