//! 考后复盘（现代风）：按设计板 `pg_exam_review` 落成判读台。
//!
//! 页头 → 成绩判读（正确率 + 三格读数 + 全卷判读带）→ 分类诊断 / 逐题判读双栏。
//! 逐题按考试题序一题不少，只做 10 题 / 页的连续切片；选项对照、收藏与解析
//! 都沿用现有数据与组件（`store` / `ExplanationCard`）。

mod category_rail;
mod head;
mod options;
mod page;
mod question_panel;
mod question_row;
mod scorecard;

pub(super) use page::ModernExamReview;
