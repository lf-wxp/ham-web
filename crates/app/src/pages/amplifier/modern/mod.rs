//! 功率放大器（现代风）：按设计板 `pg_amplifier` 落成 S9「末级功放台」（FINAL-STAGE BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 3 组派生计数 `5 个核心概念 · 4 条使用要点 ·
//! 14 段文字` / 副标题 / 导语 / 三步读法索引 / 范围说明 + 380px 末级功放台）→ 4 项读数 →
//! 01 核心概念（A 放大链 2 + B 线性度与类别 3，五张关系图，C5 宽卡）→ 02 使用要点
//! （四道边界 + 4 张边界卡）。页头、读数与 01 在首屏同步挂载；02 在首屏以下，包
//! `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：5 条概念 × 2 字段 + 4 条要点 = 14 段来自 `ham_web_core::amplifier`，编号 /
//! 色相 / 分组 / 关系图键 / 摘词、链路三站、类别尺与段数都由 core 元数据派生，不改写原文；
//! 中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，页内没有按钮；
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，设计板专用的版式状态 / 数据契约 /
//! 族级参考面板、页头签名徽标与页尾说明不进产品页；`PA_CLASSES` 的效率数值也不引入。

mod bench;
mod chain;
mod class_ladder;
mod comp_fig;
mod concept_card;
mod concept_fig;
mod concept_group;
mod concepts_panel;
mod gain_fig;
mod glyph;
mod head;
mod imd_fig;
mod labels;
mod page;
mod readouts;
mod tip_card;
mod tips_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernAmplifierPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法：认末级与增益 → 读线性度 → 选类别 · 守边界（对应设计板的 A / B / C 三段）。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("A", "knowledge.amp-readpath-final", "accent"),
  ("B", "knowledge.amp-readpath-linear", "gold"),
  ("C", "knowledge.amp-readpath-class", "green"),
];

/// 4 项读数色序：行动橙（核心概念）/ 绿（使用要点）/ 金（文字段数）/ 紫（自测与相关）。
pub(super) const READOUT_TONES: [&str; 4] = ["accent", "green", "gold", "violet"];
