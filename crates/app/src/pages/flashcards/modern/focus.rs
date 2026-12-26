//! 揭晓 / 换题后的焦点移交（只服务现代风闪卡；像素风保持旧行为）。
//!
//! 题卡本身沿用共享 `QuestionCard`：答案区是题卡下方的 `.md-expl`（带 `tabindex="-1"`），
//! 主操作是操作条里唯一的实心按钮 `.md-btn-accent`（显示答案 / 会 / 再来一轮）。

use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::util::document;

/// 把焦点交给第一个命中的元素（`preventScroll`，不打断页面位置）。
fn focus_selector(selector: &str) -> bool {
  document()
    .query_selector(selector)
    .ok()
    .flatten()
    .and_then(|e| e.dyn_into::<web_sys::HtmlElement>().ok())
    .is_some_and(|el| {
      crate::util::focus_without_scroll(&el);
      true
    })
}

/// 揭晓后焦点进入答案区；该题没有解析卡时退回主操作（此时是「会」）。
pub(super) fn focus_answer() {
  request_animation_frame(|| {
    if !focus_selector(".md-flash-cardzone .md-expl") {
      focus_selector(".md-flash-actions .md-btn-accent");
    }
  });
}

/// 自评 / 跳过 / 切题后焦点回到主操作（下一题的「显示答案」或结算的「再来一轮」）。
pub(super) fn focus_primary() {
  request_animation_frame(|| {
    focus_selector(".md-flash-actions .md-btn-accent");
  });
}
