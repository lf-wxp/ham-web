//! 国内业余卫星与 409 MHz 对讲机（现代风）：按设计板 `pg_china_ham` 落成 S9「星地双题台」。
//!
//! 版式：页头（眉标 / 标题 + 等宽后缀 `XW-2 / PMR 409` + 4 组派生计数
//! `4 概念 · 6 转发器 · 6 维对比 · 4 要点` / 副标题「希望二号转发器频率表与公众对讲机 /
//! 业余手台的合规区别」/ 范围说明 + 320px 频段归属梯：145 ↓ / 409 公众 / 430–440 业余含 435 ↑）
//! → 01 核心概念（A 太空段 + B 地面段，各 2 张概念卡）→ 02 希望二号（XW-2）转发器频率
//! （制式条 + 3 个范围 + 6 行读数卡：下行 ↓ / 上行 ↑ / CW 信标 • / 信标偏移 `−15 kHz`）
//! → 03 公众对讲机 vs 业余手台（两张身份证卡 + 6 维对读，设备限制行标「不得越界」）
//! → 04 要点（4 行：序号 / 标签 / 原文）。
//!
//! 数据口径：4 条概念 × 2 + 6 颗转发器 × 4 字段 + 6 维 × 2 列 + 4 条要点都是
//! `ham_web_core::china_ham` 的常量原文，中文原文经 `kt_tracked` 走知识库词典；
//! 频段端点、信标 `−15 kHz` 偏移、业余段内位置与计数由 core 派生函数与表长给出，
//! 不改写原文。页面没有筛选 / 搜索 / 存储 / 请求 / 按钮，也没有页内链接；
//! 页尾未登记自测 / 相关主题 / 溯源（路由外壳不追加）。设计板专用的页尾位置 /
//! 版式 / 数据契约 / 族级参考面板、页头签名徽标与脚注说明不进产品页。

mod band_ladder;
mod compare_row;
mod concept_card;
mod concept_segment;
mod concepts_panel;
mod glyph;
mod ham_card;
mod head;
mod id_cards;
mod labels;
mod page;
mod pair_panel;
mod pmr_card;
mod tips_panel;
mod xw2_cell;
mod xw2_meta;
mod xw2_panel;
mod xw2_row;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernChinaHamPage;
