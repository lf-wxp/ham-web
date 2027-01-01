//! QRP 低功率操作（现代风）：按设计板 `pg_qrp` 落成 S9「低功率值机台」（LOW-POWER DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `低功率 / QRP` + 3 组派生计数
//! `5 个概念 · 4 件设备 · 4 条要点` / 副标题 / 范围说明 + 300px 功率读数卡）→
//! 01 功率与姿态（四档限值条 + QRP / QRPp / QRP 精神三行）→ 02 传播与频率（两卡）→
//! 03 装台四件（四行清单 + 四枚字形）→ 04 上台四条（总则 + 三张平行卡）。
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：5 概念 + 4 设备 + 4 要点 = 22 段原文来自 `ham_web_core::qrp`，编号、英文标签、
//! 分组、四档功率、读数 / 模式 / 频点牌与摘词都由 core 元数据派生，不改写原文；中文原文经
//! `kt_tracked` 走知识库词典。页面没有输入 / 筛选 / 排序 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加。设计板专用的版式状态 / 数据契约 / 族级参考面板、页头
//! 签名徽标与设计期脚注不进产品页。

mod concept_row;
mod crest;
mod head;
mod kit_panel;
mod kit_row;
mod labels;
mod page;
mod power_panel;
mod prop_card;
mod prop_panel;
mod rig_glyph;
mod rule_card;
mod spot_plate;
mod tier_strip;
mod tips_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernQrpPage;
