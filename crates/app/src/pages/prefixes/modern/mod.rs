//! 呼号前缀（现代风）：按设计板 `pg_prefixes` 落成 S9 前缀登记册 + 分区测验。
//!
//! 版式：页头（眉标 / 标题 / 派生计数 / 副标题 / 范围说明）
//! → 6 项大洲索引（吸顶，只跳锚点不筛选）→ 一块连续登记册（01–06 六组 83 条前缀）
//! → 分区测验（分区号读数瓦片 + 4 选 1 判读 + 判定带 + 下一题）→「登记册完」。
//! 计数全部由 `PREFIX_GROUPS` / `CALL_AREAS` 的长度派生；不写 URL、不落盘、不发请求，
//! 也不新增搜索、筛选、收藏或详情。页尾「自测 3 题」与「相关主题」仍由路由外壳追加。

mod drill;
mod head;
mod index;
mod page;
mod region;
mod register;

use ham_web_core::prefixes::PREFIX_GROUPS;
use ham_web_core::reference::CALL_AREAS;

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};
use crate::util::{self, document};

pub(super) use page::ModernPrefixes;

/// 跳转高亮标记的持续时间（与设计板一致：2s 后清除，不假装当前大洲）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 测验面板锚点 id（页头 / 索引入口、目标面板与滚动定位共用）。
pub(super) const DRILL_ID: &str = "pfx-drill";

/// 测验面板标题 id（面板 `aria-labelledby` 与标题本身共用；e2e 定位契约）。
pub(super) const DRILL_TITLE_ID: &str = "pfx-drill-title";

/// 题面 id（选项组 `aria-labelledby` 引用）。
pub(super) const PROMPT_ID: &str = "pfx-prompt";

/// 索引的跳转目标：大洲组（带 2s 高亮）或分区测验面板（不高亮）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum PrefixJump {
  Region(usize),
  Drill,
}

/// 大洲锚点 id：索引、组头与跳转目标共用同一份，改编号不会静默断链。
pub(super) fn region_id(index: usize) -> String {
  format!("pfx-region-{:02}", index + 1)
}

/// 大洲标题 id（`aria-labelledby`）。
pub(super) fn region_title_id(index: usize) -> String {
  format!("{}-title", region_id(index))
}

/// 大洲组号（两位）。
pub(super) fn region_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 前缀条目总数（6 组 83 条）。
pub(super) fn total_prefixes() -> usize {
  PREFIX_GROUPS.iter().map(|group| group.prefixes.len()).sum()
}

/// 「N 大洲」的复数文案。
pub(super) fn continents_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.prefixes-continents", count, &[&n])
}

/// 「N 条前缀」的复数文案。
pub(super) fn prefixes_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.prefixes-count", count, &[&n])
}

/// 「N 个分区号」的复数文案。
pub(super) fn zones_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.prefixes-zones", count, &[&n])
}

/// 裸条目计数（`12 条`）：复用公式页的通用「条」词条（中文释义已占用，不重复新增）。
pub(super) fn items_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 页头计数：`6 大洲 · 83 条前缀 · 10 个分区号`。
pub(super) fn summary_text() -> String {
  let continents = continents_text(PREFIX_GROUPS.len());
  let prefixes = prefixes_text(total_prefixes());
  let zones = zones_text(CALL_AREAS.len());
  let head = tf("common.pair", &[&continents, &prefixes]);
  tf("common.pair", &[&head, &zones])
}

/// 登记册面板头：`6 大洲 · 83 条 · ITU 分配`。
pub(super) fn register_meta_text() -> String {
  let continents = continents_text(PREFIX_GROUPS.len());
  let items = items_text(total_prefixes());
  let counts = tf("common.pair", &[&continents, &items]);
  tf(
    "common.pair",
    &[&counts, &t("exam.prefixes-itu-allocation")],
  )
}

/// 册尾：`登记册完 · 6 大洲 · 83 条`。
pub(super) fn register_end_text() -> String {
  tf(
    "exam.prefixes-register-end",
    &[
      &continents_text(PREFIX_GROUPS.len()),
      &items_text(total_prefixes()),
    ],
  )
}

/// 测验面板头：`10 个分区号 · 随机抽题`。
pub(super) fn drill_meta_text() -> String {
  tf(
    "common.pair",
    &[
      &zones_text(CALL_AREAS.len()),
      &t("exam.prefixes-random-quiz"),
    ],
  )
}

/// 索引项的可访问名：`跳到亚洲，12 条前缀`。
pub(super) fn jump_label(region: &str, count: usize) -> String {
  tf(
    "exam.prefixes-jump",
    &[&kt_tracked(region), &prefixes_text(count)],
  )
}

/// 分区号显示补零（`5` → `05`）。
pub(super) fn padded_zone(digit: &str) -> String {
  digit
    .parse::<u8>()
    .map_or_else(|_| digit.to_owned(), |n| format!("{n:02}"))
}

/// 清除大洲组与索引项上的跳转标记（2s 后或新跳转时）。
pub(super) fn clear_region_marks() {
  util::set_attr_on_all(".md-pfx-region[data-on]", "data-on", None);
  util::set_attr_on_all(".md-pfx-index-row[data-on]", "data-on", None);
  util::set_attr_on_all(".md-pfx-index-row[aria-current]", "aria-current", None);
}

/// 跳到一个大洲组：焦点交给组头，索引项与该组亮 2s（`aria-current="location"` 只在这 2s 内存在）。
pub(super) fn jump_to_region(index: usize) -> bool {
  let id = region_id(index);
  let Some(target) = document().get_element_by_id(&id) else {
    return false;
  };
  clear_region_marks();
  let _ = target.set_attribute("data-on", "1");
  if let Ok(Some(link)) =
    document().query_selector(&format!(".md-pfx-index-row[aria-controls=\"{id}\"]"))
  {
    let _ = link.set_attribute("data-on", "1");
    let _ = link.set_attribute("aria-current", "location");
  }
  util::focus_and_scroll_below_sticky(&target, Some(".md-pfx-index"));
  true
}

/// 跳到分区测验面板：只滚到索引条下方并把焦点交给面板，不产生索引高亮。
pub(super) fn jump_to_drill() -> bool {
  let Some(target) = document().get_element_by_id(DRILL_ID) else {
    return false;
  };
  clear_region_marks();
  util::focus_and_scroll_below_sticky(&target, Some(".md-pfx-index"));
  true
}
