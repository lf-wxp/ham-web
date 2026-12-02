//! 目录树一族：容器、分组标题、可展开的目录项与缩进子项。
//!
//! 设计板 `F.dirItem` / `F.dirSub` / `F.dirSubItem` / `F.pkGroup` 的共享实现。
//! 语义是「可展开的导航按钮」，不是 ARIA tree：按钮带 `aria-expanded` / `aria-current`，
//! 子项缩进挂在父项下；展开状态由调用方持有。

mod directory_group;
mod directory_item;
mod directory_label;
mod directory_root;
mod directory_sub_item;

pub use directory_group::DirectoryGroup;
pub use directory_item::DirectoryItem;
pub use directory_root::Directory;
pub use directory_sub_item::DirectorySubItem;
