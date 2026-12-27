//! 天线分析仪与史密斯圆图（现代风）：按设计板 `pg_antenna_analyzer` 落成 S9「分析仪测量台」
//! （ANALYZER BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 5 组派生计数 `3 工具 · 4 概念 · 4 应用 · 4 要点 ·
//! 29 段文字` / 副标题 / 导语 / 四档读法索引 / 带竖线与 `SCOPE` 标签的范围说明 + 360px 史密斯盘）
//! → 4 项读数 → 01 测量工具（三张仪表卡 + 选型条）→ 02 史密斯圆图（大圆图 + 四条概念）→
//! 03 测量应用（扫频示意 + 四条应用）→ 04 使用要点（四行测量条件 + 四张小图）。
//! 页头、读数与 01 测量工具在首屏同步挂载，02 / 03 / 04 各包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：3 行工具、4 条概念、4 条应用与 4 条要点来自
//! `ham_web_core::antenna_analyzer`；每条的短名、读数摘词、读法与仪器 / 要点小图由 core 元数据
//! 派生，不补型号、价格、精度、校准步骤或匹配计算。中文原文经 `kt_tracked` 走知识库词典；
//! 页头史密斯盘几何由 `ham_web_core::page_head_svg::anz_mini_geometry` 按宽度重绘。
//! 页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，
//! 设计板专用的版式状态 / 数据契约 / 族级参考面板与页头签名徽标不进产品页。

mod chart_card;
mod chart_panel;
mod chart_svg;
mod concept_row;
mod fig;
mod head;
mod labels;
mod page;
mod plate;
mod plate_svg;
mod readouts;
mod sweep_card;
mod sweep_svg;
#[cfg(test)]
mod tests;
mod tip_row;
mod tips_panel;
mod tool_card;
mod tools_panel;
mod use_row;
mod uses_panel;

pub(crate) use page::ModernAntennaAnalyzerPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.anz-readpath-tools", "blue"),
  ("02", "knowledge.anz-readpath-chart", "accent"),
  ("03", "knowledge.anz-readpath-uses", "green"),
  ("04", "knowledge.anz-readpath-tips", "gold"),
];

/// 4 项读数色序：蓝 / 行动橙 / 绿 / 金（按设计板）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "accent", "green", "gold"];
