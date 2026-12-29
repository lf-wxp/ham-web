//! 接收机关键指标（现代风）：按设计板 `pg_receiver` 落成 S9「接收机指标台」（RX BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `6 项指标 · 7 条噪声基础 ·
//! 4 条改善要点 · 36 段文字` / 副标题 / 导语 / 三步读法索引 / 范围说明 + 380px 信号窗口）→
//! 4 项读数 → 01 指标牌（A 核心三项 3 + B 失真与假响应 3，每张牌一张关系小图）→
//! 02 噪声链（N1–N7）→ 03 接收调整（4 张场景卡）。页头、读数与 01 在首屏同步挂载；
//! 02 / 03 在首屏以下，各自包 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 项指标 × 3 字段 + 7 条噪声 × 2 字段 + 4 条要点 = 36 段来自
//! `ham_web_core::receiver`，编号 / 色相 / 分组 / 小图键 / 摘词与段数都由 core 元数据派生，
//! 不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，
//! 页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，设计板专用的版式
//! 状态 / 数据契约 / 族级参考面板、页头签名徽标与页尾说明不进产品页。

mod adjust_panel;
mod figure;
mod group;
mod head;
mod labels;
mod metric_card;
mod noise_panel;
mod noise_row;
mod page;
mod readouts;
mod spec_panel;
mod tip_card;
mod window;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernReceiverPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：看窗口 → 读指标 → 调接收。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.rcv-readpath-window", "blue"),
  // `读指标` 复用 `/transceiver` 的读法词条，避免中文释义重复。
  ("02", "knowledge.trx-readpath-spec", "accent"),
  ("03", "knowledge.rcv-readpath-adjust", "green"),
];

/// 4 项读数色序：蓝（指标）/ 行动橙（噪声基础）/ 绿（改善要点）/ 紫（文字段数）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "accent", "green", "violet"];
