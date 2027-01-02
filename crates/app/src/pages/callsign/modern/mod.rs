//! 呼号知识（现代风）：按设计板 `pg_callsign` 落成 S9「呼号解剖台」。
//!
//! 版式：页头（眉标 `OPERATING / CALLSIGN ANATOMY` / 标题 + 等宽后缀 `CALLSIGN LAB` +
//! 4 组派生计数 `12 解析字段 · 26 表行 · 6 条规则 · 5 项 DX 判读` / 副标题 / 范围说明）
//! → 四格读数带（本地解析 / DXCC 前缀库 / 参考台账 / 分区制式）→ 01 解剖条
//! （`B / G / 4 / XYZ / —` 五段 + 输入 + 5 项解析）→ 02 解码台（查询条 + 5 示例 +
//! 12 项解析三组 + 在线补全）→ 03 DX 判读（仅在有呼号时出现，5 项事实各自成行）→
//! 04 参考台账（4 表 26 行 + 6 条规则）→ 05 分区地图（CQ / ITU 切换 + `ZoneMap` +
//! 当前实体读数 + 图例）→ 06 五条用法。
//!
//! 数据口径：12 项本地解析、5 项 DX 判读、4 表 26 行、6 条规则、5 条用法都来自
//! `ham_web_core::callsign`、`callsign_insight`、`dx_facts`、`dxcc`、`most_wanted` 与
//! `/api/solar`、`/api/callsign`；中文原文经 `kt_tracked` 走知识库词典。页头与 01、02
//! 同步挂载；03（有呼号时）与 04 / 05 / 06 各自包一层 `Deferred` 让出首帧，占位取下限
//! （见 `docs/engineering/performance.md` §2）。页尾「相关主题」由路由外壳追加；
//! 本页未登记自测；设计板专用的页尾 / 状态 / 数据契约 / 版式 / 族级参考面板与页头
//! 签名徽标不进产品页。

mod anatomy_panel;
mod anatomy_seg;
mod area_block;
mod atlas_index;
mod atlas_panel;
mod decode_panel;
mod dx_panel;
mod head;
mod kv_row;
mod labels;
mod map_panel;
mod online_block;
mod page;
mod parse_box;
mod query_bar;
mod readouts;
mod rules_block;
mod slash_block;
mod station_block;
mod structure_block;
#[cfg(test)]
mod tests;
mod tip_row;
mod tips_panel;

pub(crate) use page::ModernCallsignPage;
