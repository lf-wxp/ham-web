//! 户外便携操作（现代风）：按设计板 `pg_portable` 落成 S9「野外设台台面」
//! （FIELD STATION）。
//!
//! 版式：页头（眉标 `OPERATING / PORTABLE` / 标题 + 等宽后缀 `PORTABLE OPERATION` +
//! 4 组派生计数 `3 个项目 · 4 条要点 · 2 种编号 · 13 段文字` / 副标题 / 导语 /
//! 三步读法 / 范围说明 + 380px 野外设台图）→ 4 项读数 → 01 主要项目（A1–A3 三张项目卡）→
//! （首帧后）02 SOTA / POTA 编号查询（查询台 + 结果卡 + 字段表）→（首帧后）03 便携要点
//! （B1–B4 四张要点卡 + 装包带）。
//!
//! 数据口径：3 条项目 × 3 字段 + 4 条要点 = 13 段来自 `ham_web_core::portable`；
//! A/B 编号、英文小标、场地 / 玩法 / 关键行摘词、装包带、查询字段表与设台图标记都由
//! core 元数据派生，不改写原文；中文原文经 `kt_tracked` 走知识库词典。编号查询一次只显示
//! 一张结果卡（失败与命中互斥），本地激活次数只读日志、不写回。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画；设计板专用的版式状态 / 数据契约 /
//! 族级参考面板、页头签名徽标与设计期脚注不进产品页。

mod failed_card;
mod field_map;
mod head;
mod labels;
mod lookup_console;
mod lookup_fields;
mod lookup_panel;
mod lookup_result;
mod pack_glyph;
mod pack_strip;
mod page;
mod park_card;
mod program_card;
mod program_glyph;
mod programs_panel;
mod readouts;
mod summit_card;
mod tip_card;
mod tips_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernPortablePage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法：认三个项目 → 查一个编号 → 记四条要点（色相沿用设计板）。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("A", "knowledge.por-read-1", "blue"),
  ("B", "knowledge.por-read-2", "green"),
  ("C", "knowledge.por-read-3", "gold"),
];

/// 4 项读数色序：蓝（项目）/ 金（要点）/ 绿（编号查询）/ 紫（文字段数）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "gold", "green", "violet"];
