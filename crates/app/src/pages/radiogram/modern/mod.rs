//! NTS Radiogram / ICS-213 报文（现代风）：按设计板 `pg_radiogram` 落成 S9「报文台」
//! （MESSAGE DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 6 组派生计数 / 副标题 / 范围说明 → 右栏
//! 样例报头）→ 6 项报文索引（吸顶、窄屏横滑，只跳锚点）→ 01 两种格式（NTS / ICS-213
//! 两卡 + 不互通轴）→ 02 NTS 报文结构（4 段样板 + 检查读数）→ 03 报头字段（8 张卡，
//! 三态）→ 04 优先级（4 档阶梯 + 4 格尺）→ 05 处理指令 HX（7 张投递条）→
//! 06 ICS-213 字段（8 格纸面表单）。页头、索引、两种格式与 NTS 报文结构同步挂载；
//! 03–06 在首屏以下，各包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 条概念 / 8 个报头字段 / 4 档优先级 / 7 条 HX / 8 个 ICS-213 字段 /
//! 4 条要点来自 `ham_web_core::radiogram_knowledge`，样例报头与 7 组正文由
//! `sample_radiogram()` 派生（检查 = `count_groups` 数出正文）；中文原文经 `kt_tracked`
//! 走知识库词典。页面没有筛选 / 搜索 / 存储 / 请求，页内没有按钮；页尾没有自测与
//! 相关主题（`topic_quiz::page_top` / `related::RELATED` 未登记），设计板专用的
//! 状态 / 版式 / 数据契约 / 族级参考面板、页头签名徽标与脚注说明不进产品页。

mod anatomy_panel;
mod check_band;
mod field_card;
mod format_card;
mod formats_panel;
mod group_item;
mod head;
mod head_side;
mod hx_card;
mod hx_panel;
mod ics_cell;
mod ics_panel;
mod index;
mod labels;
mod page;
mod preamble_panel;
mod precedence_panel;
mod precedence_row;
mod sample_sheet;
mod slot;
mod zone;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernRadiogramPage;

use crate::util;

/// 页内锚点 id：索引、格式卡链接、目标面板与跳转共用同一份。
pub(super) const FORMATS_ID: &str = "rg-formats";
pub(super) const NTS_ID: &str = "rg-nts";
pub(super) const PREAMBLE_ID: &str = "rg-preamble";
pub(super) const PRECEDENCE_ID: &str = "rg-precedence";
pub(super) const HX_ID: &str = "rg-hx";
pub(super) const ICS_ID: &str = "rg-ics";

/// 跳转高亮持续时间（与设计板 `S9.motion.bubble` 一致：2s 后清除）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 索引项选择器与 6 个跳转目标面板（高亮标记的 DOM 选择器，只在跳转时用）。
const INDEX_ROW: &str = ".md-rg-index-row";
const SECTION_MARKS: &str =
  ".md-rg-formats, .md-rg-nts, .md-rg-preamble, .md-rg-precedence, .md-rg-hx, .md-rg-ics";
const INDEX_BAR: &str = ".md-rg-index";

/// 清除索引项与目标面板上的跳转标记（2s 后或新跳转时）。
pub(super) fn clear_jump_marks() {
  util::clear_section_jump_marks(INDEX_ROW, SECTION_MARKS);
}

/// 跳到页内区块：目标面板与对应索引项亮 2s（`aria-current="location"` 只在这 2s 内存在），
/// 焦点交给目标面板并让出吸顶索引条；不写 URL hash。
pub(super) fn jump_to_section(id: &'static str) -> bool {
  util::jump_to_marked_section(id, INDEX_ROW, SECTION_MARKS, INDEX_BAR)
}
