//! 收发信机（现代风）：按设计板 `pg_transceiver` 落成 S9「收发双链台」（DUAL-CHAIN RIG）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `6 项接收指标 · 4 个核心概念 ·
//! 4 条选购要点 · 30 段文字` / 副标题 / 导语 / 三步读法索引 / 范围说明 + 380px 双链仪）→
//! 4 项读数 → 01 接收指标（6 张行卡 + 动态范围 / IP3 两张关系图）→ 02 概念落点（C1–C4）→
//! 03 选购（4 张决策卡）。页头、读数与 01 在首屏同步挂载；02 / 03 在首屏以下，各自包
//! `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 项指标 × 3 字段 + 4 条概念 × 2 字段 + 4 条要点 = 30 段来自
//! `ham_web_core::transceiver`，编号 / 色相 / 链位 / 摘词与段数都由 core 元数据派生，
//! 不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，
//! 页内没有按钮；页尾「自测 3 题」与「相关主题 4 条」由路由外壳追加，设计板专用的版式
//! 状态 / 数据契约 / 族级参考面板、页头签名徽标与页尾说明不进产品页。

mod buy_card;
mod buy_panel;
mod concept_card;
mod concept_panel;
mod figure;
mod glyph;
mod head;
mod labels;
mod metric_row;
mod page;
mod readouts;
mod rig;
mod rig_node;
mod spec_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernTransceiverPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：读指标 → 认链路 → 按用途选。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.trx-readpath-spec", "blue"),
  ("02", "knowledge.trx-readpath-chain", "accent"),
  ("03", "knowledge.trx-readpath-pick", "green"),
];

/// 4 项读数色序：蓝（接收指标）/ 行动橙（核心概念）/ 绿（选购要点）/ 紫（文字段数）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "accent", "green", "violet"];
