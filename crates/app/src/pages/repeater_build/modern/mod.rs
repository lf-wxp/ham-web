//! 中继台建设与维护（现代风）：S9 台站剖面台（STATION SECTION）。
//!
//! 版式：页头（眉标 `REFERENCE / REPEATER SITE` / 标题 + 等宽后缀 `建设 / BUILD` +
//! 派生计数 `5 个建设要素 · 4 条维护要点 · 3 条相关主题` / 副标题 / 范围说明 /
//! 三步读法 / 300px 台站铭牌）→ 01 台站剖面与五要素（320px 剖面 + B1–B5 五行）→
//! 02 维护四则（M1–M4 2×2 卡片）。（02 包 `Deferred` 让出首帧，见
//! `docs/engineering/performance.md` §2。）页尾「自测 3 题」与「相关主题 3 条」
//! 由路由外壳追加；设计板专用的页尾 / 版式状态 / 数据契约 / 族级参考面板、
//! 页头签名徽标与设计期说明不进产品页。

mod build_row;
mod figure;
mod figure_svg;
mod head;
mod labels;
mod maint_card;
mod maint_glyph;
mod maint_panel;
mod page;
mod plate;
mod site_panel;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernRepeaterBuildPage;
