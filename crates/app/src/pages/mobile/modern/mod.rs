//! 车载 / 移动电台（现代风）：按设计板 `pg_mobile` 落成 S9「整车安装台」（MOBILE INSTALL BAY）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `4 个核心概念 · 4 条安装要点 ·
//! 4 条操作要点 · 20 段文字` / 副标题「车台安装 · 电源布线 · 噪声抑制」/ 导语 / 三步读法索引 /
//! 范围说明 + 380px 整车安装图）→ 4 项读数 → 01 核心概念（4 张落点卡）→ 02 安装要点
//! （4 张工位卡）→ 03 操作要点（4 张规则卡）。页头、读数与 01 在首屏同步挂载；02 与 03
//! 在首屏以下，各包一层 `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 条概念 × 2 字段 + 4 条安装 × 2 字段 + 4 条操作 = 20 段来自
//! `ham_web_core::mobile`，C/P 编号、色相、落点、字形、摘词与段数都由 core 元数据派生，
//! 不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，
//! 页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，设计板专用的状态 /
//! 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与脚注说明不进产品页。

mod bay_card;
mod bay_glyph;
mod concept_card;
mod concepts_panel;
mod head;
mod install_map;
mod install_panel;
mod labels;
mod page;
mod readouts;
mod tip_card;
mod tips_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernMobilePage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法：认四个词 → 装四工位 → 记四条操作（编号与色相沿用设计板）。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("A", "knowledge.mob-readpath-concepts", "blue"),
  ("B", "knowledge.mob-readpath-install", "gold"),
  ("C", "knowledge.mob-readpath-tips", "green"),
];

/// 4 项读数色序：蓝（核心概念）/ 金（安装要点）/ 绿（操作要点）/ 紫（文字段数）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "gold", "green", "violet"];
