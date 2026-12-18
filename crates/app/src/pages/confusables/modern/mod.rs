//! 易混淆概念辨析（现代风）：按设计板 `pg_confusables` 落成 S9 辨析对照台。
//!
//! 版式：页头（眉标 / 标题 / 派生计数 / 模式切换）→ 速查（248px 吸顶索引 +
//! 连续 10 组辨析册）与练习（判断台 + 280px 本轮读数 + 完成态）。全部读数与
//! 内容来自 `ham_web_core::confusables::{CONFUSABLES, CONFUSABLE_QUIZ}`；
//! 模式切换保留本轮进度（`TabsPanel` 首次挂载后常驻），回看定位到关联组并高亮 2s。
//! 不写 URL 查询参数、不读存档、不发请求，也没有筛选 / 折叠 / 详情页。

mod drill;
mod entry;
mod index;
mod manual;
mod page;
mod quiz;
mod result;
mod session;

use ham_web_core::confusables::{CONFUSABLES, QuizSegment, QuizTally};
use wasm_bindgen::JsCast;

use crate::i18n::tp;
use crate::kit_modern::RailState;
use crate::util::{document, window};

pub(super) use page::ModernConfusables;

/// 组号：两位数字（`01`…）。
pub(super) fn group_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 锚点 id：索引、组头与回看共用同一份，避免断链。
pub(super) fn group_id(index: usize) -> String {
  format!("conf-{}", group_no(index))
}

/// 组标题的 id（`aria-labelledby`）。
pub(super) fn group_title_id(index: usize) -> String {
  format!("{}-title", group_id(index))
}

/// 全部概念数（由集合长度派生，不写死 35）。
pub(super) fn total_concepts() -> usize {
  CONFUSABLES.iter().map(|group| group.items.len()).sum()
}

/// 「N 组」的复数文案。
pub(super) fn groups_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("common.group-count", count, &[&n])
}

/// 「N 个概念」的复数文案。
pub(super) fn concepts_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.confusables-concepts-count", count, &[&n])
}

/// 页头总计：`10 组 · 35 个概念 · 19 道判断`。
pub(super) fn summary_text(groups: usize, concepts: usize, questions: usize) -> String {
  format!(
    "{} · {} · {}",
    groups_count_text(groups),
    concepts_count_text(concepts),
    {
      let n = questions.to_string();
      tp("exam.confusables-questions-count", questions, &[&n])
    }
  )
}

/// 逐题状态轨：已答按对错着色，当前未答用行动色，其余未答走表面三档。
pub(super) fn rail_states(
  history: &[Option<bool>],
  current: usize,
  finished: bool,
) -> Vec<RailState> {
  ham_web_core::confusables::quiz_segments(history, current, finished)
    .into_iter()
    .map(|state| match state {
      QuizSegment::Right => RailState::Right,
      QuizSegment::Wrong => RailState::Wrong,
      QuizSegment::Current => RailState::Current,
      QuizSegment::Todo => RailState::Todo,
    })
    .collect()
}

/// 进度轨的完整无障碍说明（题数不写死）。
pub(super) fn progress_label(total: usize, tallied: QuizTally) -> String {
  let total_text = total.to_string();
  let correct_text = tallied.correct.to_string();
  let wrong_text = tallied.wrong.to_string();
  let unanswered_text = tallied.unanswered.to_string();
  tp(
    "exam.confusables-progress-label",
    total,
    &[&total_text, &correct_text, &wrong_text, &unanswered_text],
  )
}

/// 当前 URL hash 对应的组下标；不是组锚点时返回 `None`。
pub(super) fn hash_group_index() -> Option<usize> {
  let hash = window().location().hash().ok()?;
  let id = hash.strip_prefix('#')?;
  CONFUSABLES
    .iter()
    .enumerate()
    .position(|(index, _)| group_id(index) == id)
}

/// 清掉索引跳转留下的组 hash。
///
/// `replaceState` 不新增历史记录、不触发 `hashchange`；不清掉的话 URL 仍停在旧组，
/// 回看另一组时地址栏与当前回看目标不一致，前进 / 后退也会跳回旧目标。
pub(super) fn clear_group_hash() {
  let loc = window().location();
  let Ok(current) = loc.hash() else {
    return;
  };
  let Some(id) = current.strip_prefix('#') else {
    return;
  };
  let is_group = CONFUSABLES
    .iter()
    .enumerate()
    .any(|(index, _)| group_id(index) == id);
  if !is_group {
    return;
  }
  let (Ok(pathname), Ok(search)) = (loc.pathname(), loc.search()) else {
    return;
  };
  let Ok(history) = window().history() else {
    return;
  };
  let url = format!("{pathname}{search}");
  let _ = history.replace_state_with_url(&wasm_bindgen::JsValue::NULL, "", Some(&url));
}

/// 滚到某一组：`scroll-margin-top: 90px` 让组头落在顶栏下方。
pub(super) fn scroll_to_group(index: usize) {
  crate::util::scroll_to_id(&group_id(index));
}

/// 把焦点交给某一组（`section` 带 `tabindex="-1"`）；不触发即时滚动，交给后面的平滑滚动。
pub(super) fn focus_group(index: usize) {
  let Some(el) = document().get_element_by_id(&group_id(index)) else {
    return;
  };
  let Ok(el) = el.dyn_into::<web_sys::HtmlElement>() else {
    return;
  };
  crate::util::focus_without_scroll(&el);
}
