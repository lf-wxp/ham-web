//! 法规原文库（现代风）：按设计板 `pg_radio_law` 落成 S9「法典卷宗」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 + 静态标签、
//! 双卷书脊）→ 280px 吸顶目录 + 两卷正文（卷头 → 题目关联索引 → 章 → 条 → 引用题目）
//! → 溯源行。桌面目录吸顶；平板 / 窄屏目录落到正文上方，两列章节；窄屏条号改行内、
//! 引用块整宽。
//!
//! 数据口径：2 部 / 16 章 / 143 条 / 12 条映射 / 22 处引用 / 19 道题全部由
//! `ham_web_core::radio_law` 的条文表与 `ARTICLE_QUESTIONS` 派生；条文、章名与书名逐字照录
//! 中文官方文本（不译），界面文案走 `t()` / `tf()` / `tp()`，题干走知识库词典（`kt_tracked`）。
//! 页面无输入 / 判分 / 筛选 / 存储 / 请求；设计板专用的版式状态 / 数据契约 / 族级参考不进产品页。

mod article;
mod chapter;
mod cite;
mod cites;
mod head;
mod index;
mod page;
mod spines;
mod vol_cites;
mod volume;

use ham_web_core::radio_law::{Law, law_summary, laws, library_summary};
use leptos::prelude::GetUntracked;
use wasm_bindgen::JsCast;

use crate::i18n::{Locale, t, tf, tp};

pub(crate) use page::ModernRadioLawPage;

/// 页内跳转高亮标记的持续时间（与设计板一致：2s 后清除，不假装当前条）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 中点连接（`A · B`）。
pub(super) fn pair(left: &str, right: &str) -> String {
  tf("common.pair", &[left, right])
}

/// 「N 部」复数文案。
pub(super) fn laws_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rl-count-laws", count, &[&n])
}

/// 「N 卷」复数文案。
pub(super) fn volumes_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rl-count-volumes", count, &[&n])
}

/// 「N 章」复数文案（复用考点速查手册的通用「章」词条）。
pub(super) fn chapters_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.cheat-sheet-chapters", count, &[&n])
}

/// 「N 条」复数文案：中文复用公式页的通用「条」词条（中文释义唯一，反向索引只能有一份），
/// 英西语用法规专用的 articles / artículos 词条，避免「条」被译成 items / entradas。
pub(super) fn articles_text(count: usize) -> String {
  let n = count.to_string();
  if crate::i18n::locale().get_untracked() == Locale::Zh {
    tp("exam.formula-item-count", count, &[&n])
  } else {
    tp("knowledge.rl-count-articles", count, &[&n])
  }
}

/// 「N 条关联」复数文案（被题库引用的条文数）。
pub(super) fn mapped_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rl-count-mapped", count, &[&n])
}

/// 「N 处引用」复数文案（题目引用处数，同一题引用多条时按处计）。
pub(super) fn refs_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rl-count-refs", count, &[&n])
}

/// 「N 道题」复数文案（复用通联路线的计数词条，中文与设计板同为「道题」）。
pub(super) fn questions_text(count: usize) -> String {
  let n = count.to_string();
  tp("rpg.stage-questions", count, &[&n])
}

/// 页头标题后缀：`CN · 2 部在册`。
pub(super) fn title_mod_text() -> String {
  let count = laws().len();
  tp("knowledge.rl-title-mod", count, &[&count.to_string()])
}

/// 「N 条关联 M 处引用」：中文按设计板用空格分隔，英西语用中点。
pub(super) fn mapped_refs_text(mapped: usize, refs: usize) -> String {
  tf(
    "knowledge.rl-mapped-refs",
    &[&mapped_text(mapped), &refs_text(refs)],
  )
}

/// 页头计数：`2 部 · 16 章 · 143 条 · 12 条关联 22 处引用（19 道题）`。
pub(super) fn summary_text() -> String {
  let s = library_summary();
  let counts = pair(
    &pair(&laws_text(s.laws), &chapters_text(s.chapters)),
    &articles_text(s.articles),
  );
  let refs = mapped_refs_text(s.mapped_articles, s.question_refs);
  let unique = tf(
    "knowledge.lc-freq-note",
    &[&questions_text(s.unique_questions)],
  );
  pair(&counts, &tf("knowledge.rl-refs-unique", &[&refs, &unique]))
}

/// 目录面板头口径：`2 卷 · 16 章`。
pub(super) fn index_meta_text() -> String {
  let s = library_summary();
  pair(&volumes_text(s.laws), &chapters_text(s.chapters))
}

/// 一部法律的题目关联计数：`10 条 · 18 处引用`（卷头题目索引用）。
pub(super) fn volume_cited_count_text(law: &Law) -> String {
  let s = law_summary(law.key);
  pair(
    &articles_text(s.mapped_articles),
    &refs_text(s.question_refs),
  )
}

/// 双卷书脊的读屏替代：`《…》，7 章，58 条，10 条被题库引用。`
pub(super) fn spine_sr_text(law: &Law) -> String {
  let s = law_summary(law.key);
  tf(
    "knowledge.rl-spine-sr",
    &[
      law.title,
      &chapters_text(s.chapters),
      &articles_text(s.articles),
      &articles_text(s.mapped_articles),
    ],
  )
}

/// 条号范围：`第 1–5 条` / 单条 `第 1 条`。
pub(super) fn range_text(from: u16, to: u16) -> String {
  if from == to {
    tf("knowledge.rl-range-single", &[&from.to_string()])
  } else {
    tf("knowledge.rl-range", &[&from.to_string(), &to.to_string()])
  }
}

/// 条文标签：`第30条` / `Article 30` / `Artículo 30`。
pub(super) fn article_label(number: u16) -> String {
  tf("knowledge.radio-law-article-n", &[&number.to_string()])
}

/// 目录行的读屏名：`跳到《…》第一章 总则（第 1–5 条）`。
pub(super) fn index_jump_aria(law: &Law, label: &str, from: u16, to: u16) -> String {
  tf(
    "knowledge.rl-index-jump",
    &[law.title, label, &range_text(from, to)],
  )
}

/// 卷头题目索引 chip 的读屏名：`跳到第30条（3 道题引用）`。
pub(super) fn cited_chip_aria(number: u16, count: usize) -> String {
  tf(
    "knowledge.rl-cited-chip-aria",
    &[&article_label(number), &questions_text(count)],
  )
}

/// 条号旁「题 N」小标。
pub(super) fn q_tag_text(count: usize) -> String {
  tf("knowledge.rl-q-tag", &[&count.to_string()])
}

/// 专项练习链接的读屏名：`专项练习 · A-57 · 知识点 1.3.2`。
pub(super) fn cite_go_aria(id: &str, p_code: &str) -> String {
  let practice = t("learning.focused-practice");
  let topic = tf("knowledge.rl-cite-topic", &[p_code]);
  pair(&pair(&practice, id), &topic)
}

/// 清除目录行与条文上的跳转高亮标记。
pub(super) fn clear_article_marks() {
  crate::util::set_attr_on_all(".md-rl-page [data-hit]", "data-hit", None);
}

/// 跳到一条条文：滚到吸顶栏下方、焦点交给条文、条文与对应目录行亮 2s。
pub(super) fn jump_to_article(id: &str) -> bool {
  // 地址里的片段可能指向站点外壳，只有本页条文能接管焦点与高亮。
  let Some(target) = crate::util::document()
    .get_element_by_id(id)
    .filter(|el| el.matches(".md-rl-art").unwrap_or(false))
  else {
    return false;
  };
  let _ = target.set_attribute("data-hit", "1");
  if let Ok(Some(link)) =
    crate::util::document().query_selector(&format!(".md-rl-ch-row[href=\"#{id}\"]"))
  {
    let _ = link.set_attribute("data-hit", "1");
  }
  if let Some(el) = target.dyn_ref::<web_sys::HtmlElement>() {
    crate::util::focus_without_scroll(el);
  }
  crate::util::scroll_to_element(&target);
  true
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(
      summary_text(),
      "2 部 · 16 章 · 143 条 · 12 条关联 22 处引用（19 道题）"
    );
    assert_eq!(title_mod_text(), "CN · 2 部在册");
    assert_eq!(index_meta_text(), "2 卷 · 16 章");
  }

  #[test]
  fn range_text_covers_both_forms() {
    assert_eq!(range_text(1, 5), "第 1–5 条");
    assert_eq!(range_text(7, 7), "第 7 条");
  }

  #[test]
  fn spine_sr_text_mentions_chapters_articles_and_mappings() {
    let law = ham_web_core::radio_law::law("办法").expect("办法");
    assert_eq!(
      spine_sr_text(law),
      "《业余无线电台管理办法》，7 章，58 条，10 条被题库引用。"
    );
  }
}
