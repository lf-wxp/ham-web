//! 术语表（现代风）：按设计板 `pg_glossary` 落成 S9 词条检索台（LEXICON CONSOLE）。
//!
//! 版式：页头（眉标 / 30px 标题 / 派生总量 / 副标题 / 范围说明 + 静态标签）
//! → 检索条（44px 搜索框 + 只看英文缩写 + 窄屏分类横滑条）
//! → 236px 吸顶分类索引 + 连续词条册（编号 / 术语 / 题库读数三列）。
//!
//! 数据口径：`GlossaryEntry` 列表来自 `data/glossary/*.json`（排除「用语」分类），
//! 计数、分类、筛选与排序全部派生；题库题数仍由 `hits` 在首帧后分批统计。
//! 不写 URL / 存储、不发请求，也不新增收藏、详情、排序或字母索引。

mod chips;
mod entry;
mod glossary;
mod head;
mod lexicon;
mod page;
mod query;
mod rail;
mod skeleton;

pub(super) use page::ModernGlossaryPage;

use ham_web_core::Bank;
use ham_web_core::categories::TopCategory;
use ham_web_core::glossary::{GlossaryEntry, page_categories};

use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::pages::SLANG_CATEGORY;

use super::{ALL, PAGE, category_meta};

pub(super) use super::{LEXICON_ID, SEARCH_ID, focus_search, scroll_to_lexicon};

/// 术语表页显示的一级分类（与 [`page_categories`] 同一口径，排除「用语」）。
pub(super) fn listed_categories() -> Vec<&'static TopCategory> {
  page_categories().collect()
}

/// 术语总数（排除「用语」分类）。
pub(super) fn total_terms(entries: &[GlossaryEntry]) -> usize {
  entries
    .iter()
    .filter(|e| e.category_key() != SLANG_CATEGORY)
    .count()
}

/// 英文缩写条数（含 ASCII 术语，口径同 `GlossaryEntry::abbreviation`）。
pub(super) fn abbr_total(entries: &[GlossaryEntry]) -> usize {
  entries
    .iter()
    .filter(|e| e.category_key() != SLANG_CATEGORY && e.abbreviation().is_some())
    .count()
}

/// 页头总量：`359 条术语 · 170 条英文缩写 · 9 个分类`。
pub(super) fn summary_text(total: usize, abbr: usize, cats: usize) -> String {
  tf(
    "knowledge.glossary-summary",
    &[&total.to_string(), &abbr.to_string(), &cats.to_string()],
  )
}

/// 词条册面板头：`359 条 · 9 类 · 相关度优先`。
pub(super) fn entries_meta_text(total: usize, cats: usize) -> String {
  tf(
    "knowledge.glossary-entries-meta",
    &[&total.to_string(), &cats.to_string()],
  )
}

/// 加载更多按钮：`加载更多（已显示 N / M）`。
pub(super) fn load_more_text(shown: usize, total: usize) -> String {
  tf(
    "knowledge.load-more-count",
    &[&shown.to_string(), &total.to_string()],
  )
}

/// 词条册脚注：`静态词条 · 每批 60 条 · 题库题数在首帧后分批统计；不写 URL / 存储。`。
pub(super) fn footnote_text() -> String {
  tf("knowledge.glossary-footnote", &[&PAGE.to_string()])
}

/// 分类显示名：`ALL` 为「全部术语」，其余走一级分类的中文名 + 知识库译文。
pub(super) fn category_label(key: &str) -> String {
  if key == ALL {
    return t("knowledge.all-terms");
  }
  let (name, _) = category_meta(key);
  core_text_tracked(name)
}

/// 基础 / 安全用空心圆点（设计板第 8 / 9 档）；分类集合固定，两枚 key 集中在这一处。
pub(super) fn is_ring_category(key: &str) -> bool {
  key == "基础" || key == "安全"
}

/// 分类索引编号（`01`–`09`）。
pub(super) fn category_number(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 词条行编号（当前结果位置 01–60）。
pub(super) fn row_number(position: usize) -> String {
  format!("{:02}", position + 1)
}

/// 题库读数键：`A 类` / `A class`（复用 `knowledge.class` 的前后空格）。
pub(super) fn bank_key(bank: Bank) -> String {
  format!("{}{}", bank.as_str(), t("knowledge.class"))
}
