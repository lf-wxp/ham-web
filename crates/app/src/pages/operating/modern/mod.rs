//! 通联实务（现代风）：按设计板 `pg_operating` 落成 S9「通联工序台」（QSO RUN SHEET）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `QSO PRACTICE` + 3 组派生计数
//! `23 条 · 38 段文字 · 5 道工序` / 副标题「通联流程 · 日志 · QSL · 中继台 · 接地防雷」/
//! 导语 / 范围说明 + 348px 工序单）→ 01 通联流程（四拍阶段卡，第 1 条用发信屏）→
//! 02 通联日志（日志张）+ 03 QSL 卡片（卡面）→ 04 中继台（上下行示意 + 4 条要点）+
//! 05 接地与防雷（四道检查）。页头与 01 在首屏同步挂载；02 / 03 与 04 / 05 两组双栏
//! 在首屏以下，各包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 对流程 + 7 对日志字段 + 4 对 QSL 区块 + 4 条中继 + 4 条接地 = 23 个条目 /
//! 38 段原文来自 `ham_web_core::operating`，编号、英文标签、色相、短标签与短名都由 core
//! 元数据派生，不改写原文；中文原文经 `kt_tracked` 走知识库词典。页面没有筛选 / 搜索 /
//! 存储 / 请求，页内没有按钮；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，
//! 设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与脚注说明
//! 不进产品页。

mod duplex_svg;
mod ground_card;
mod grounding_panel;
mod head;
mod labels;
mod log_panel;
mod log_row;
mod page;
mod qsl_cell;
mod qsl_panel;
mod repeater_card;
mod repeater_panel;
mod run_sheet;
mod sequence_panel;
mod step_card;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernOperatingPage;
