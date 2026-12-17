//! 术语表：业余无线电常用术语、英文缩写与通俗解释，按题目类型分类，并统计在各题库中出现的题数。

mod glossary_page;
mod glossary_view;
mod hits;
mod modern;
mod stat;
mod state;
mod term_card;

pub use glossary_page::GlossaryPage;

use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::categories::{CategoryTone, top_category};
use ham_web_core::glossary::OTHER_CATEGORY;

const PAGE: usize = 60;
/// 进页面的第一帧先建的术语卡数，以及之后每帧补几张（补到 [`PAGE`] 为止，见 `glossary_view`）。
const FIRST_CARDS: usize = 12;
const CARD_STEP: usize = 16;
const ALL: &str = "全部";

/// 搜索框的 id（清空筛选后把焦点交还输入框）。
const SEARCH_ID: &str = "glossary-q";
/// 词条册 / 内容区的 id（参见跳转的滚动与焦点目标）。
const LEXICON_ID: &str = "glossary-lexicon";

/// 各题库题目的小写搜索文本（与分类浏览页的关键词搜索范围一致）。
type Haystacks = Arc<Vec<(Bank, Vec<String>)>>;

fn category_meta(key: &str) -> (&'static str, Option<CategoryTone>) {
  top_category(key).map_or((OTHER_CATEGORY, None), |c| (c.name, Some(c.tone)))
}

/// 过短的纯 ASCII 术语（如 `K`、`73`、`DE`）做子串统计会产生大量误匹配，不统计题库出现次数。
fn is_countable(term: &str) -> bool {
  !term.is_ascii() || term.chars().count() >= 3
}

fn browse_href(bank: Bank, term: &str) -> String {
  format!(
    "/browse?bank={bank}&q={}",
    String::from(js_sys::encode_uri_component(term))
  )
}

/// 参见跳转：滚到词条册并把焦点交给目标（不写 URL）。
fn scroll_to_lexicon() {
  let Some(target) = crate::util::document().get_element_by_id(LEXICON_ID) else {
    return;
  };
  crate::util::focus_and_scroll_below_sticky(&target, None);
}

/// 清空筛选后把焦点还给搜索框。
fn focus_search() {
  use wasm_bindgen::JsCast;
  if let Some(el) = crate::util::document().get_element_by_id(SEARCH_ID)
    && let Some(el) = el.dyn_ref::<web_sys::HtmlElement>()
  {
    let _ = el.focus();
  }
}
