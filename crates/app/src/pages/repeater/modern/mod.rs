//! 中继台与数字网关（现代风）：按设计板 `pg_repeater` 落成 S9「中继台值班台」。
//!
//! 版式：页头（眉标 `OPERATING / REPEATER` / 标题 + 等宽后缀 `REPEATER · GATEWAY` +
//! 派生计数 `4 概念 · 4 数字中继 · 3 互联网网关 · 1 查询台` / 副标题 / 范围说明 /
//! 300px 数据管线卡）→ 四格读数带 → 01 中继原理（4 张带语义形状的卡）→
//! 02 数字中继与网关（4 跳链路 + 4 张卡）→ 03 查询台（四步流程 + 查询条 +
//! CHIRP 导出 + 结果表 / 条目卡片 + 无线电地平线）→ 04 互联网语音网关（3 张卡）。
//!
//! 数据口径：原理 / 数字中继 / 网关与派生标签来自 `ham_web_core::repeater`，
//! 查询走 `/api/repeaters?country=`，筛选与导出在共享 `lookup.rs`；中文原文经
//! `kt_tracked` 走知识库词典。页头、读数与 01 同步挂载；02 / 03 / 04 各自包一层
//! `Deferred` 让出首帧，占位取下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加；设计板专用的页尾 / 状态 /
//! 数据契约 / 版式 / 族级参考面板与页头签名徽标不进产品页。

mod basics_panel;
mod data_path;
mod head;
mod horizon_cell;
mod labels;
mod lookup_chirp;
mod lookup_horizon;
mod lookup_panel;
mod lookup_query;
mod lookup_results;
mod lookup_steps;
mod net_card;
mod net_chain;
mod net_panel;
mod page;
mod principle_card;
mod principle_viz;
mod readouts;
mod result_card;
mod result_cards;
mod result_table;
#[cfg(test)]
mod tests;
mod voip_card;
mod voip_panel;

pub(crate) use page::ModernRepeaterPage;
