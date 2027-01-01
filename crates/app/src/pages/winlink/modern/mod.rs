//! Winlink 无线邮件（现代风）：按设计板 `pg_winlink` 落成 S9「Winlink 邮件中继台」
//! （MAIL RELAY CONSOLE）。
//!
//! 版式：页头（眉标 `OPERATING / WINLINK` / 30px 标题 + 等宽后缀 `RADIO EMAIL VIA RMS
//! GATEWAY` + 3 组派生计数 `6 概念 · 6 种调制 · 4 条要点` / 副标题 / 范围说明 + 320px
//! 邮件分发单）→ 01 系统与网关（四段链路 + C1 / C2 概念卡）→ 02 调制方式（C3 / C4 路线卡 +
//! 介质条 + A / B / C 三组六行调制架）→ 03 可靠性与速率（ARQ / FEC 两张卡与示意图）→
//! 04 应急用法与要点（金色主条 + 三张操作卡）。页尾自测与相关主题未登记，整块不出现。
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 概念 + 6 调制 × 3 字段 + 4 要点 = 34 段原文来自 `ham_web_core::winlink`；
//! 编号、英文小标、角色、分组、介质、链路、分发单与摘词都由 core 元数据派生，不改写原文；
//! 中文原文经 `kt_tracked` 走知识库词典。页面没有输入 / 筛选 / 排序 / 存储 / 请求。
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾 0 块面板、页头签名徽标与设计期脚注不进产品页。

mod arq_diagram;
mod chain;
mod concept_card;
mod fec_diagram;
mod field_note;
mod head;
mod keys;
mod labels;
mod mode_group;
mod mode_row;
mod modes_panel;
mod notes_panel;
mod page;
mod rel_card;
mod reliability_panel;
mod slip;
mod stamp;
mod system_panel;
mod transport;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernWinlinkPage;
