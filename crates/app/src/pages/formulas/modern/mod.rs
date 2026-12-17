//! 公式速查（现代风）：按设计板 `indexref` 落成 S9 公式台。
//!
//! 版式：页头读数（眉标 / 30px 标题 / `49 条 · 7 章` / 副标题 / `43 个计算入口` 读数）
//! → 7 章吸顶章节条（横向通道，只跳锚点不筛选）→ 连续公式台（01–06 公式章 + 07 单位换算
//! 章，共 49 条读数行）→「公式台完」。全部读数由 `FORMULA_GROUPS` /
//! `UNIT_CONVERSION_GROUPS` 的长度与 `tool` 是否存在派生；不写 URL、不落盘、不发请求，
//! 也没有搜索、筛选、收藏、已读、详情、打印或第二套数据。页尾「自测 3 题」与「相关主题」
//! 仍由路由外壳追加。像素风保留旧卡片布局（`../pixel.rs`）。

mod action;
mod bench;
mod chapter;
mod index;
mod page;
mod row;
mod unit_chapter;
mod unit_group;
mod unit_row;

use ham_web_core::formulas::{FORMULA_GROUPS, Formula};
use ham_web_core::unit_conversions::UNIT_CONVERSION_GROUPS;
use wasm_bindgen::JsCast;

use crate::i18n::{t, tf, tp};
use crate::util::document;

pub(super) use page::ModernFormulas;

/// 章节跳转标记的持续时间（与设计板一致：2s 后清除，不假装当前章）。
const HIGHLIGHT_MS: u64 = 2000;

/// 章节条与章头共用的一份章节摘要（只放定位与计数，不复制条目）。
#[derive(Clone, PartialEq, Eq)]
pub(super) struct IndexEntry {
  pub index: usize,
  pub name: &'static str,
  pub units: bool,
  pub count: usize,
}

/// 章节锚点 ID：章节条、章头与跳转目标共用同一份，改编号不会静默断链。
pub(super) fn chapter_id(index: usize) -> String {
  format!("ch-{:02}", index + 1)
}

/// 章节条与章头共用的两位章号。
pub(super) fn chapter_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 公式条目总数（6 组 35 条）。
pub(super) fn total_formula_rows() -> usize {
  FORMULA_GROUPS.iter().map(|g| g.items.len()).sum()
}

/// 单位换算条目总数（4 组 14 项）。
pub(super) fn total_unit_rows() -> usize {
  UNIT_CONVERSION_GROUPS.iter().map(|g| g.items.len()).sum()
}

/// 公式 + 换算的条目总数（49 条）。
pub(super) fn total_rows() -> usize {
  total_formula_rows() + total_unit_rows()
}

/// 一组公式里带计算入口的条数。
pub(super) fn formula_tool_count(items: &[Formula]) -> usize {
  items.iter().filter(|f| f.tool.is_some()).count()
}

/// 有计算入口的公式条数（29 条）。
pub(super) fn formula_tool_rows() -> usize {
  FORMULA_GROUPS
    .iter()
    .map(|g| formula_tool_count(g.items))
    .sum()
}

/// 全部计算入口（29 条公式 + 14 项换算 = 43 条）。
pub(super) fn tool_rows() -> usize {
  formula_tool_rows() + total_unit_rows()
}

/// 只展示、没有计算入口的公式条数（6 条）。
pub(super) fn readonly_rows() -> usize {
  total_formula_rows() - formula_tool_rows()
}

/// 章数：6 组公式 + 第 07 章单位换算。
pub(super) fn chapter_count() -> usize {
  FORMULA_GROUPS.len() + 1
}

/// 章节条只拿章名、条目数与是否换算章，不复制整组公式。
pub(super) fn index_entries() -> Vec<IndexEntry> {
  let mut entries: Vec<IndexEntry> = FORMULA_GROUPS
    .iter()
    .enumerate()
    .map(|(index, group)| IndexEntry {
      index,
      name: group.name,
      units: false,
      count: group.items.len(),
    })
    .collect();
  let units_index = entries.len();
  entries.push(IndexEntry {
    index: units_index,
    name: "exam.units-title",
    units: true,
    count: total_unit_rows(),
  });
  entries
}

/// 章节条 / 章头共用的章名翻译（公式组走知识库词典，换算章走界面词条）。
pub(super) fn chapter_name(entry: &IndexEntry) -> String {
  if entry.units {
    t("exam.units-title")
  } else {
    crate::data::kt_tracked(entry.name)
  }
}

/// 「N 条」的复数文案（公式页专用；不与首页 / DX 的裸数字读数共用键）。
pub(super) fn rows_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 「N 项」的复数文案（单位换算条目）。
pub(super) fn unit_count_text(count: usize) -> String {
  format!("{count} {}", tp("exam.formula-unit-count", count, &[]))
}

/// 「N 章」的复数文案。
pub(super) fn chapters_text(count: usize) -> String {
  format!("{count} {}", tp("exam.formula-chapter-count", count, &[]))
}

/// 「N 可算」的复数文案（章头计数）。
pub(super) fn tool_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-tool-count", count, &[&n])
}

/// 「N 组公式」的复数文案（公式台面板头）。
pub(super) fn formula_groups_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-formula-groups", count, &[&n])
}

/// 「N 组换算」的复数文案（公式台面板头）。
pub(super) fn unit_groups_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-unit-groups", count, &[&n])
}

/// 页头计数：`49 条 · 7 章`。
pub(super) fn total_scale_text() -> String {
  let rows = rows_text(total_rows());
  let chapters = chapters_text(chapter_count());
  tf("common.pair", &[&rows, &chapters])
}

/// 公式台面板头：`6 组公式 + 4 组换算 · 49 条`。
pub(super) fn bench_meta_text() -> String {
  let groups = format!(
    "{} + {}",
    formula_groups_text(FORMULA_GROUPS.len()),
    unit_groups_text(UNIT_CONVERSION_GROUPS.len())
  );
  tf("common.pair", &[&groups, &rows_text(total_rows())])
}

/// 公式章头计数：`10 条 · 6 可算`。
pub(super) fn chapter_meta_text(rows: usize, tools: usize) -> String {
  let rows = rows_text(rows);
  let tools = tool_count_text(tools);
  tf("common.pair", &[&rows, &tools])
}

/// 换算章头计数：`14 项 · 4 组 · 全可算`。
pub(super) fn units_meta_text(items: usize, groups: usize) -> String {
  let items_n = items.to_string();
  let groups_n = groups.to_string();
  tp("exam.formula-units-meta", items, &[&items_n, &groups_n])
}

/// 公式台收束行：`公式台完 · 49 条`。
pub(super) fn bench_end_text(total: usize) -> String {
  let n = total.to_string();
  tp("exam.formula-bench-end", total, &[&n])
}

/// 章节项的可访问名：`跳到第 N 章：章名，N 条`。
pub(super) fn jump_label(entry: &IndexEntry) -> String {
  let name = chapter_name(entry);
  let count = if entry.units {
    unit_count_text(entry.count)
  } else {
    rows_text(entry.count)
  };
  tf(
    "exam.formula-jump",
    &[&(entry.index + 1).to_string(), &name, &count],
  )
}

/// 批量设置 / 移除 DOM 属性（跳转标记不触发渲染）。
fn set_attr_on_all(selector: &str, attr: &str, value: Option<&str>) {
  let Ok(list) = document().query_selector_all(selector) else {
    return;
  };
  for i in 0..list.length() {
    let Some(node) = list.item(i) else {
      continue;
    };
    let Some(el) = node.dyn_ref::<web_sys::Element>() else {
      continue;
    };
    if let Some(v) = value {
      let _ = el.set_attribute(attr, v);
    } else {
      let _ = el.remove_attribute(attr);
    }
  }
}

/// 清除章节条与章头上的跳转标记（2s 后或新跳转时）。
pub(super) fn clear_chapter_marks() {
  set_attr_on_all(".md-form-chapter[data-on]", "data-on", None);
  set_attr_on_all(".md-form-index-row[data-on]", "data-on", None);
  set_attr_on_all(".md-form-index-row[aria-current]", "aria-current", None);
}

/// 吸顶章节条最终位置距导航栏下沿的间距。
///
/// `StickyPanel` 挂载后约 400ms 才写入 inline `top`：写入后直接取 `top - 导航下沿`；
/// 还没写入时页头与章节条都还在自然流里，两者底 / 顶差就是同一间距（不受滚动影响）。
fn sticky_bar_gap(bar: &web_sys::Element) -> f64 {
  let nav_bottom = document()
    .query_selector(".md-nav")
    .ok()
    .flatten()
    .map_or(0.0, |nav| nav.get_bounding_client_rect().bottom());
  let inline_top = bar
    .dyn_ref::<web_sys::HtmlElement>()
    .and_then(|el| {
      web_sys::HtmlElement::style(el)
        .get_property_value("top")
        .ok()
    })
    .and_then(|v| {
      v.trim()
        .strip_suffix("px")
        .and_then(|n| n.parse::<f64>().ok())
    });
  if let Some(top) = inline_top {
    return (top - nav_bottom).max(0.0);
  }
  document()
    .query_selector("main header")
    .ok()
    .flatten()
    .map_or(0.0, |header| {
      (bar.get_bounding_client_rect().top() - header.get_bounding_client_rect().bottom()).max(0.0)
    })
}

/// 跳到某一章：滚动到章头下方、把焦点交给章节、章节项与章头亮 2s。
///
/// 只改 DOM 属性与滚动位置 —— 不写 location.hash、不触发信号更新 / 重渲染，
/// 刷新回到页首（章节条不是 URL 状态）。目标章尚未挂载时返回 `false`，
/// 由章节条等挂载完成后再调用。
pub(super) fn jump_to_chapter(index: usize) -> bool {
  let id = chapter_id(index);
  let Some(target) = document().get_element_by_id(&id) else {
    return false;
  };
  clear_chapter_marks();
  let _ = target.set_attribute("data-on", "1");
  if let Ok(Some(link)) =
    document().query_selector(&format!(".md-form-index-row[aria-controls=\"{id}\"]"))
  {
    let _ = link.set_attribute("data-on", "1");
    let _ = link.set_attribute("aria-current", "location");
  }
  if let Some(el) = target.dyn_ref::<web_sys::HtmlElement>() {
    let _ = el.focus();
  }
  // 吸顶章节条的实际高度与自身间距从 DOM 量，不写死偏移。
  let bar = document().query_selector(".md-form-index").ok().flatten();
  let (bar_height, bar_gap) = bar.as_ref().map_or((0.0, 0.0), |bar| {
    (bar.get_bounding_client_rect().height(), sticky_bar_gap(bar))
  });
  crate::util::scroll_to_element_below(&target, bar_height + bar_gap);
  // 兜底校正：目标若仍被章节条压住，按实际矩形再补一次。
  if let Some(bar) = bar {
    let gap =
      target.get_bounding_client_rect().top() - (bar.get_bounding_client_rect().bottom() + 12.0);
    if gap < 0.0 {
      crate::util::window().scroll_by_with_x_and_y(0.0, gap);
    }
  }
  true
}
