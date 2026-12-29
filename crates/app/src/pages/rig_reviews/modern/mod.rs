//! 设备评测文章（现代风）：按设计板 `pg_rig_reviews` 落成 S9「评测档案台」
//! （REVIEW DOSSIER）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 / 副标题 / 立场句 /
//! 三条口径 / 三步读法索引 / 范围说明 / 机型库入口 + 360px 实测覆盖盘）→
//! 4 项读数 → 00 评测索引（5 行，页内定位）→ 01 评测档案（五份，条件在前 / 三格读数 /
//! 主观印章 / 04–05 判定条）→ 02 指标名词表（3 条，保留 `glossary-N` 锚点）。
//!
//! 页头、读数与索引同步挂载；01 档案与 02 名词表都在首屏以下，各自包 `Deferred`
//! 让出首帧（占位见 `docs/engineering/performance.md` §2）。评测原文与指标数值来自
//! `ham_web_core::rig_reviews` 与 `ham_web_core::gear_rx`（未收录如实留空）；
//! 索引「定位」与指标名只做页内锚点：滚动、聚焦并短暂高亮，不改 URL。
//! 设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与页尾说明
//! 不进产品页；页尾没有自测 / 相关主题 / 溯源。

mod article;
mod condition_cell;
mod coverage;
mod coverage_slot;
mod dossiers;
mod gloss_card;
mod glossary_panel;
mod head;
mod index_panel;
mod index_row;
mod jump_button;
mod labels;
mod metric_cell;
mod page;
mod readouts;
mod rule_chip;
mod section_head;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernRigReviewsPage;

use wasm_bindgen::JsCast;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：00 索引 → 01 档案 → 02 名词。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("00", "knowledge.rvw-readpath-index", "gold"),
  ("01", "knowledge.rvw-readpath-dossier", "blue"),
  ("02", "knowledge.rvw-readpath-glossary", "violet"),
];

/// 4 项读数色序：金（评测档案）/ 蓝（第三方实测）/ 绿（指标）/ 紫（指标名词）。
pub(super) const READOUT_TONES: [&str; 4] = ["gold", "blue", "green", "violet"];

/// 页内跳转高亮持续时间（与设计板一致：2s）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 评测编号：core 行序的 `01`–`05`。
pub(super) fn review_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 指标序号：`M-01`–`M-03`（与术语表下标同序）。
pub(super) fn metric_code(glossary: usize) -> String {
  format!("M-{:02}", glossary + 1)
}

/// 名词编号：`G-01`–`G-03`。
pub(super) fn gloss_code(glossary: usize) -> String {
  format!("G-{:02}", glossary + 1)
}

/// 档案锚点 id：`rvw-<器材 id>`（供索引「定位」跳转）。
pub(super) fn dossier_id(rig_id: &str) -> String {
  format!("rvw-{rig_id}")
}

/// 名词锚点 id：`glossary-<序号>`（保留产品既有互链契约）。
pub(super) fn gloss_id(glossary: usize) -> String {
  format!("glossary-{glossary}")
}

/// 清除页内跳转高亮标记。
pub(super) fn clear_marks() {
  crate::util::set_attr_on_all(".md-rvw-page [data-hit]", "data-hit", None);
}

/// 跳到本页档案 / 名词锚点：先清旧标记，滚动到目标、把焦点交给它并设高亮，不写 URL。
/// 返回目标是否存在（不存在时不动旧标记，由调用方决定是否忽略）。
pub(super) fn jump_to(target_id: &str) -> bool {
  let Some(target) = crate::util::document().get_element_by_id(target_id) else {
    return false;
  };
  clear_marks();
  let _ = target.set_attribute("data-hit", "1");
  if let Some(html) = target.dyn_ref::<web_sys::HtmlElement>() {
    crate::util::focus_without_scroll(html);
  }
  crate::util::scroll_to_element(&target);
  true
}
