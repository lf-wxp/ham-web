//! 易错知识点（现代风）：按设计板 `pg_mistake_topics` 落成归因图谱。
//!
//! 页头 → 总览读数 → 热度图例 → 域图谱（域头 + 知识点热力格网）。
//! 数据读取在页面根上做一次，读数模型（总览 / 份额 / 热度 / 正确率）在核心的
//! `ham_web_core::mistake_atlas`，带单元测试；这里只做视图。

mod domain;
mod head;
mod page;
mod summary;

pub(super) use page::ModernMistakeTopics;
