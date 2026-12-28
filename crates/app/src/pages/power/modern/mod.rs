//! 电源与电池（现代风）：按设计板 `pg_power` 落成 S9「直流供电台」（DC POWER BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 3 组派生计数 `5 电池 · 6 要点 · 21 段文字` /
//! 副标题 / 导语 / 四档读法索引 + 340px 13.8V 母线屏）→ 4 项读数 → 01 电池柜（2 组 5 卡 +
//! 0–4V 电压尺）→ 02 母线台（三节点单线图 + 2 条口径）→ 03 安全红线（2 条）→
//! 04 应急与存放（4 件套 + 3 条）。页头、读数与 01 电池柜在首屏同步挂载，02 / 03 / 04 各包
//! `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：5 种电池（15 段）与 6 条要点都来自 `ham_web_core::power`，分组、单格 / 单节
//! 读数、0–4V 电压尺定位、母线节点、口径、红线与应急摘词都由 core 派生，不改写原文；中文
//! 原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，页内没有按钮；
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，设计板专用的版式状态 / 数据契约 /
//! 族级参考 / 页尾位置面板、页头签名徽标与页尾说明不进产品页。

mod battery_card;
mod battery_group;
mod bus_node;
mod bus_panel;
mod bus_rule;
mod busboard;
mod head;
mod head_side;
mod kit_main;
mod kit_panel;
mod labels;
mod page;
mod rack_panel;
mod readouts;
mod safety_line;
mod safety_panel;
mod store_box;
#[cfg(test)]
mod tests;
mod voltage_gauge;

pub(crate) use page::ModernPowerPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 四步读法索引：认电池 → 看母线 → 守红线 → 备应急。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.pw-readpath-batteries", "blue"),
  ("02", "knowledge.pw-readpath-bus", "accent"),
  ("03", "knowledge.pw-readpath-safety", "red"),
  ("04", "knowledge.pw-readpath-kit", "green"),
];

/// 4 项读数色序：蓝（电池）/ 橙（要点）/ 金（母线）/ 绿（应急套）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "accent", "gold", "green"];
