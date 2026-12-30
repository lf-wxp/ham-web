//! 微波通信（现代风）：按设计板 `pg_microwave` 落成 S9「微波链路台」（MICROWAVE LINK BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `3 个波段 · 3 个核心概念 ·
//! 3 条操作要点 · 18 段文字` / 副标题「10GHz+ · 抛物面天线 · 波导」/ 导语 / 三步读法索引 /
//! 范围说明 + 360px 点对点链路台）→ 4 项读数 → 01 波段梯（共用 8–52 GHz 频率尺 + 3 行）→
//! 02 抛物面链（链路剖面 + 3 条概念卡）→ 03 开台三则（3 张要点卡）。页头、读数与 01 在首屏
//! 同步挂载；02 与 03 在首屏以下，各包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：3 段频段 × 3 字段 + 3 条概念 × 2 字段 + 3 条要点 = 18 段来自
//! `ham_web_core::microwave`，编号 / 色相 / 波长短名 / 频率尺落位 / 剖面落点 / 字形 /
//! 摘词与段数都由 core 元数据派生，不改写原文；中文原文经 `kt_tracked` 走知识库词典。
//! 页面没有筛选 / 搜索 / 存储 / 请求，页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」
//! 由路由外壳追加，设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标
//! 与脚注说明不进产品页。

mod axis;
mod band_row;
mod bands_panel;
mod chain_panel;
mod concept_card;
mod dish_fig;
mod head;
mod labels;
mod link_bench;
mod link_fig;
mod page;
mod readouts;
mod tip_card;
mod tip_glyph;
mod tips_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernMicrowavePage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法：选波段 → 认链路 → 先对准再发射（编号与色相沿用设计板）。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.mw-readpath-band", "accent"),
  ("02", "knowledge.trx-readpath-chain", "gold"),
  ("03", "knowledge.mw-tip-title-aim", "green"),
];

/// 4 项读数色序：行动橙（波段）/ 金（核心概念）/ 绿（操作要点）/ 紫（文字段数）。
pub(super) const READOUT_TONES: [&str; 4] = ["accent", "gold", "green", "violet"];
