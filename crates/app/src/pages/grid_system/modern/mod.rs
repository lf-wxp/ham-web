//! Maidenhead 网格定位（现代风）：按设计板 `pg_grid` 落成 S9「网格定位尺」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `GRID LOCATOR` + 派生计数 `4 级 · 3 条说明` /
//! 副标题 / 范围说明 + 360px 4 级索引卡）→ 01 字位拆解（`OM89EW` 六槽 + 扩展 `+2` 槽 +
//! 三组托架 + 读法带）→ 02 精度阶梯（10×10 / 24×24 缩放 + 4 行账簿）→ 03 三条读法
//! （键图 + 整句 + 跨页入口）。页头与 01 在首屏同步挂载；02 与 03 各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 个层级与 3 条说明来自 `ham_web_core::grid_system::{GRID_LEVELS, GRID_NOTES}`
//! （编译期常量），中文原文经 `kt_tracked` 走知识库词典；位数、示例码、短精度、用途短句、
//! 缩放格数与字位全部由 core 派生。页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」由路由外壳追加，设计板专用的页尾位置 / 版式状态 / 数据契约 / 族级参考面板与
//! 页头签名徽标不进产品页。

mod char_pair;
mod chars_panel;
mod ghost_pair;
mod head;
mod head_index;
mod labels;
mod ladder_panel;
mod level_row;
mod note_card;
mod notes_panel;
mod page;
mod pips;
#[cfg(test)]
mod tests;
mod zoom_figure;

pub(crate) use page::ModernGridSystemPage;
