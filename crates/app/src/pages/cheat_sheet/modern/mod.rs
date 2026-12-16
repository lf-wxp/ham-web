//! 考点速查手册（现代风）：按设计板 `pg_cheat_sheet` 落成 S9 手册版式。
//!
//! 版式：封面（眉标 / 标题 / 规模徽标 / 副标题 / 打印 CTA）→ 264px 吸顶目录 +
//! 10 章定义行 → 手册完 → A4 两栏打印。全部读数与条目来自
//! `ham_web_core::cheat_sheet::sections()`，章数 / 总数 / 每章计数都在渲染时派生；
//! 不请求后端、不保存本地状态，也没有搜索、筛选、折叠与详情。
//! 页尾的「自测 3 题」与「相关主题」仍由路由外壳追加，不属于本页数据契约。
//! 像素风保留旧卡片布局（`../pixel.rs`）。

mod chapter;
mod page;
mod toc;

use crate::i18n::tp;

use super::points_text;

pub(super) use page::ModernCheatSheet;

/// 目录与章节共用的锚点 ID：两处都从这里取，改编号规则不会静默断链。
pub(super) fn chapter_id(index: usize) -> String {
  format!("ch-{:02}", index + 1)
}

/// 目录与章头共用的两位章号。
pub(super) fn chapter_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 「N 章」的复数文案。
pub(super) fn chapters_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.cheat-sheet-chapters", count, &[&n])
}

/// 目录只拿章名与条目数，避免复制整组 112 条考点。
#[derive(Clone, PartialEq, Eq)]
pub(super) struct TocEntry {
  pub name: &'static str,
  pub count: usize,
}

/// 封面徽标 / 打印封面的规模读数：非空为「N 章 / M 个考点」，空态只显示「0 个考点」。
pub(super) fn scale_text(chapter_count: usize, total: usize) -> String {
  if chapter_count == 0 {
    return points_text(total);
  }
  format!("{} / {}", chapters_text(chapter_count), points_text(total))
}
