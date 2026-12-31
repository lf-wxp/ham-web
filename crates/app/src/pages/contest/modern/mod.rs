//! 通联竞赛（现代风）：按设计板 `pg_contest` 落成 S9「竞赛发令台」（CONTEST START DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `CONTEST START DESK` / 副标题 / 范围说明 +
//! 348px 赛历结构牌）→ 01 下一个竞赛（左按月 + 右最近开赛日按日）→ 02 赛季轨道
//! （12 个月份格）→ 03 发令表（10 个 UTC 开赛日，最近开赛日高亮）→ 04 全年竞赛
//! （Q1–Q4 四列季度卡）→ 05 参赛要点（编号 + 摘词 + 原文）。页头、01 与 02 在首屏同步
//! 挂载；03 / 04 / 05 在首屏以下，各包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：7 站竞赛 + 10 个开赛日 + 5 条要点来自 `ham_web_core::contest_almanac`；
//! 下一站按月判定、最近开赛日按 UTC 日期判定，两套读数不互相改写；倒计时与 UTC 时钟每分钟
//! 刷新，已开赛显示「已开赛」。页面没有筛选 / 搜索 / 存储 / 请求，页内没有按钮；页尾
//! 「自测 3 题」与「相关主题 3 条」由路由外壳追加，设计板专用的页尾 / 版式 / 数据契约 /
//! 改版 / 族级参考面板、页头签名徽标与脚注说明不进产品页。

mod gate;
mod head;
mod labels;
mod next_panel;
mod notes_panel;
mod page;
mod rail_panel;
mod roster_card;
mod roster_panel;
mod start_list_panel;
mod start_row;
mod structure;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernContestPage;
