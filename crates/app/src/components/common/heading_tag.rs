//! 面板与内容卡标题的语义标签层级。

/// 标题标签。
///
/// 默认 `H3`（面板内小节）；页内顶级分区用 `H2`；标题会排在章 / 组 `h2` **之前**时用 `P`，
/// 避免目录 / 索引把大纲跳级。`SectionCard` 的默认档由它的 `prop` 指定为 `H2`。
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub enum HeadingTag {
  H2,
  #[default]
  H3,
  /// 同款样式，不进文档大纲。
  P,
}
