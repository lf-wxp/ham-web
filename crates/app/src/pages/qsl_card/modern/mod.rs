//! QSL 卡片设计速查（现代风）：按设计板 `pg_qsl_card` 落成 S9「卡面校样单」
//! （CARD BRIEF）。
//!
//! 版式：页头（眉标 `REFERENCE / QSL CARD` / 30px 标题 + 3 组派生计数
//! `4 必备 · 4 建议 · 8 项校样` / 副标题 + 读法与跳转链接 + 校样章）→ 3 项校样目录 →
//! 01 卡面剖面（刻度 / 裁切线 / 140:89 纸面四区）+ 02 必备信息（7:5 双栏）→
//! （首帧后）03 设计四关（05–08 竖轨 + 右侧读法）。页头、校样目录与 01 / 02 在首屏
//! 同步挂载；03 在首屏以下包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 条必备（名称 + 说明）与 4 条建议共 12 段原文来自 `ham_web_core::qsl_card`，
//! 卡面四区（编号 / 英文微标签 / 位置 / 填写位摘词）与设计四关标签由 core 元数据派生，
//! 中文原文经 `kt_tracked` 走知识库词典。页面没有输入 / 搜索 / 筛选 / 存储 / 请求；
//! 页内目录只做锚点与 2 秒高亮；页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加。
//! 设计板专用的版式矩阵 / 数据契约 / 族级参考 / 04 页尾位置面板、页头签名徽标与设计期
//! 脚注不进产品页。

mod card_panel;
mod head;
mod index;
mod labels;
mod page;
mod pass_row;
mod passes_panel;
mod passes_side;
mod req_row;
mod required_panel;
mod ruler;
mod stamp;
mod zone;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernQslCardPage;

use crate::util;

/// 页内锚点 id：校样目录、跳转链接与目标面板共用同一份。
pub(super) const CARD_ID: &str = "md-qslc-card";
pub(super) const REQUIRED_ID: &str = "md-qslc-required";
pub(super) const PASSES_ID: &str = "md-qslc-passes";

/// 跳转高亮持续时间（与设计板 `S9.motion.bubble` 一致：2s 后清除）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 索引项选择器与三个跳转目标面板（高亮标记的 DOM 选择器，只在跳转时用）。
const INDEX_ROW: &str = ".md-qslc-index-row";
const SECTION_MARKS: &str = ".md-qslc-card, .md-qslc-required, .md-qslc-passes";

/// 清除索引项与目标面板上的跳转标记（2s 后或新跳转时）。
pub(super) fn clear_jump_marks() {
  util::clear_section_jump_marks(INDEX_ROW, SECTION_MARKS);
}

/// 跳到页内区块：目标面板与对应索引项亮 2s（`aria-current="location"` 只在这 2s 内存在），
/// 焦点交给目标面板；不写 URL hash。索引不吸顶，目标只让出顶栏高度。
pub(super) fn jump_to_section(id: &'static str) -> bool {
  util::jump_to_marked_section_plain(id, INDEX_ROW, SECTION_MARKS)
}
