//! 电源供应（现代风）：按设计板 `pg_power_supply` 落成 S9「直流供电台」（DC POWER BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `3 类电源 · 4 个概念 · 4 条要点 ·
//! 21 段文字` / 副标题 / 导语 / 三档读法索引 / 范围说明 + 320px 13.8V 母线示意）→
//! 4 项读数 → 01 电源三型（3 张拓扑卡：符号 / 级联链 / 特点分色）→ 02 直流母线（母线脊 +
//! S1–S4 四站 + 四张示意图形）→ 03 选用四查（C1–C4 检查卡：查项 / 原句 / 摘词）。
//! 页头、读数与 01 电源三型在首屏同步挂载；02 / 03 在首屏以下，各自包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：3 类电源（9 段）+ 4 条概念（8 段）+ 4 条要点 = 21 段来自
//! `ham_web_core::power_supply`，编号 / 色相 / 查项 / 摘词与段数都由 core 元数据派生，
//! 不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，
//! 页内没有按钮；页尾「自测 3 题」与「相关主题」由路由外壳追加，设计板专用的版式状态 /
//! 数据契约 / 族级参考面板、页头签名徽标与页尾说明不进产品页。

mod check_card;
mod checks_panel;
mod fig;
mod glyph;
mod head;
mod head_side;
mod labels;
mod net;
mod page;
mod rail_panel;
mod readouts;
mod station;
mod type_card;
mod types_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernPowerSupplyPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：看拓扑 → 认母线 → 核接线。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.pws-readpath-topology", "gold"),
  ("02", "knowledge.pws-readpath-bus", "blue"),
  ("03", "knowledge.pws-readpath-wire", "green"),
];

/// 4 项读数色序：金（电源类型）/ 行动橙（标称母线）/ 蓝（稳压概念）/ 绿（选用要点）。
pub(super) const READOUT_TONES: [&str; 4] = ["gold", "accent", "blue", "green"];
