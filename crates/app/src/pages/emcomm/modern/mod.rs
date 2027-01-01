//! 应急通信 EmComm（现代风）：按设计板 `pg_emcomm` 落成 S9「应急通信值班台」
//! （EMCOMM WATCH DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 `应急 / EMCOMM` + 3 组派生计数
//! `6 个概念 · 4 条频率 · 5 条纪律` / 副标题 / 范围说明 + 300px 值班台卡）→
//! 01 组织与概念（3 张证章卡）→ 02 现场节点与报文（2 张节点卡 + NTS 报文卡）→
//! 03 应急频率（金色警示条 + 3 个波段 + 4 张频点牌）→ 04 值班五律（总则 + 印章 + 4 张平行卡）。
//! 四块面板都走 `ModernPanel` 默认正文内距（14px）；导语下沿与四块脚注上沿是正文内缩进
//! 14px 的分隔线（设计板 `.s9-ew-lead` / `.s9-ew-foot`），页面只给块间上 / 下间距与卡片内距。
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 概念 + 4 频率 + 5 要点 = 25 段原文来自 `ham_web_core::emcomm`；编号、英文小标、
//! 分组、证章 / 节点标签、NTS 报头八段、波段分组与要点短标签都由 core 元数据派生，不改写原文；
//! 中文原文经 `kt_tracked` 走知识库词典。页面没有输入 / 筛选 / 排序 / 存储 / 请求；页尾
//! 「自测 3 题」与「相关主题 3 条」由路由外壳追加。设计板专用的版式状态 / 数据契约 /
//! 族级参考面板、页头签名徽标与设计期脚注不进产品页。

mod band_card;
mod caveat_strip;
mod crest;
mod field_panel;
mod freq_panel;
mod freq_plate;
mod glyph;
mod head;
mod labels;
mod node_card;
mod nts_card;
mod org_card;
mod orgs_panel;
mod page;
mod rule_card;
mod rule_lead;
mod rules_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernEmcommPage;
