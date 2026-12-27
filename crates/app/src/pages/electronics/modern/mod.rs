//! 电子电路基础（现代风）：按设计板 `pg_electronics` 落成 S9「电路实验台」（CIRCUIT BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `10 元件 · 8 电路 · 8 公式 ·
//! 62 段文字` / 副标题 / 导语 / 四档读法索引 + 340px 十枚通用符号墙）→ 4 项读数 →
//! 01 元件册（3 组 10 张卡 + 通用符号）→ 02 识别台（题面 + 四选一 + 题源 + 四条口径 +
//! 三态）→ 03 电路册（4 条泳道 8 张卡）→ 04 公式台（8 条表达式 + 原文）。页头、读数与
//! 01 元件册在首屏同步挂载，02 / 03 / 04 各包 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：10 种元件、8 个电路单元与 8 条公式来自 `ham_web_core::electronics`；
//! 元件分族、通用符号键、电路泳道与公式主行都由 core 派生的元数据给出，不改写原文。
//! 中文原文经 `kt_tracked` 走知识库词典；识别台从同一张 `COMPONENTS` 表出题，计数只在
//! 本次浏览内存里累计。页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与「相关主题」
//! 由路由外壳追加，设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、页头签名
//! 徽标与页尾说明不进产品页。

mod circuits_panel;
mod formulas_panel;
mod head;
mod head_side;
mod labels;
mod page;
mod part_symbol;
mod parts_panel;
mod quiz_card;
mod quiz_panel;
mod quiz_side;
mod readouts;
mod symbol_wall;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernElectronicsPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 四步读法索引：认元件 → 辨符号 → 组电路 → 套公式。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.el-readpath-parts", "blue"),
  ("02", "knowledge.el-readpath-symbols", "accent"),
  ("03", "knowledge.el-readpath-circuits", "green"),
  ("04", "knowledge.el-readpath-formulas", "gold"),
];

/// 4 项读数色序：蓝（元件）/ 绿（电路）/ 金（公式）/ 行动橙（识别台）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "green", "gold", "accent"];

/// 页内识别台模块数（读数的第 4 格按它显示）。
pub(super) const QUIZ_BENCH_COUNT: usize = 1;
