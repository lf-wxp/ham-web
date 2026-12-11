//! 分页页码窗口计算（纯逻辑，不依赖浏览器；供 `ui::Pagination` 渲染）。

/// 页码序列里的一项：一个页码，或一段省略号。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PageItem {
  Page(u32),
  Ellipsis,
}

/// 总页数：`total` 条按每页 `size` 条切，至少 1 页（空列表也有「第 1 页」）。
///
/// `size == 0` 按 1 处理，避免除零。
#[must_use]
pub fn page_count(total: usize, size: usize) -> usize {
  total.div_ceil(size.max(1)).max(1)
}

/// 第 `page`（1 起）页对应的半开区间 `start..end`（0 起的下标）。
///
/// `page` 越界时夹进 `1..=page_count`，所以返回值永远能直接拿去切片：
/// 空列表给 `0..0`，末页不足一整页时 `end` 停在 `total`。
#[must_use]
pub fn page_range(page: u32, total: usize, size: usize) -> std::ops::Range<usize> {
  let size = size.max(1);
  let last = page_count(total, size);
  let current = (page as usize).clamp(1, last);
  let start = ((current - 1) * size).min(total);
  let end = (start + size).min(total);
  start..end
}

/// 计算要显示的页码窗口：首尾两页固定，中间给当前页前后各 1 页的邻域，
/// 邻域与首尾之间有空隙时插省略号。页数少（≤ 7）时全列，不加省略号。
///
/// `current` 越界时按 `1..=total` 夹取；`total == 0` 返回空序列。
pub fn page_window(current: u32, total: u32) -> Vec<PageItem> {
  if total == 0 {
    return Vec::new();
  }
  let c = current.clamp(1, total);
  if total <= 7 {
    return (1..=total).map(PageItem::Page).collect();
  }
  let mut items = Vec::with_capacity(7);
  items.push(PageItem::Page(1));
  let start = c.saturating_sub(1).max(2);
  let end = c.saturating_add(1).min(total - 1);
  if start > 2 {
    items.push(PageItem::Ellipsis);
  }
  for p in start..=end {
    items.push(PageItem::Page(p));
  }
  if end < total - 1 {
    items.push(PageItem::Ellipsis);
  }
  items.push(PageItem::Page(total));
  items
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn page_count_is_at_least_one() {
    assert_eq!(page_count(0, 10), 1);
    assert_eq!(page_count(1, 10), 1);
    assert_eq!(page_count(10, 10), 1);
    assert_eq!(page_count(11, 10), 2);
    assert_eq!(page_count(90, 10), 9);
    // 每页 0 条按 1 条算，不除零。
    assert_eq!(page_count(3, 0), 3);
  }

  #[test]
  fn page_range_slices_contiguously() {
    assert_eq!(page_range(1, 90, 10), 0..10);
    assert_eq!(page_range(2, 90, 10), 10..20);
    assert_eq!(page_range(9, 90, 10), 80..90);
    // 末页不足一整页。
    assert_eq!(page_range(3, 25, 10), 20..25);
    // 页码越界：夹回首 / 末页，仍可直接切片。
    assert_eq!(page_range(0, 25, 10), 0..10);
    assert_eq!(page_range(99, 25, 10), 20..25);
    // 空列表：永远是空区间。
    assert_eq!(page_range(1, 0, 10), 0..0);
    assert_eq!(page_range(5, 0, 10), 0..0);
  }

  #[test]
  fn page_ranges_cover_every_item_once() {
    let (total, size) = (47, 10);
    let covered: usize = (1..=page_count(total, size) as u32)
      .map(|p| page_range(p, total, size).len())
      .sum();
    assert_eq!(covered, total);
  }

  #[test]
  fn empty_total_gives_no_items() {
    assert!(page_window(1, 0).is_empty());
  }

  #[test]
  fn small_total_lists_all_pages() {
    assert_eq!(
      page_window(3, 7),
      (1..=7).map(PageItem::Page).collect::<Vec<_>>()
    );
  }

  #[test]
  fn current_clamped_into_range() {
    assert_eq!(
      page_window(99, 7),
      (1..=7).map(PageItem::Page).collect::<Vec<_>>()
    );
    assert_eq!(
      page_window(0, 7),
      (1..=7).map(PageItem::Page).collect::<Vec<_>>()
    );
  }

  #[test]
  fn middle_page_has_both_ellipses() {
    assert_eq!(
      page_window(10, 50),
      vec![
        PageItem::Page(1),
        PageItem::Ellipsis,
        PageItem::Page(9),
        PageItem::Page(10),
        PageItem::Page(11),
        PageItem::Ellipsis,
        PageItem::Page(50),
      ]
    );
  }

  #[test]
  fn near_start_keeps_leading_run_without_ellipsis() {
    assert_eq!(
      page_window(2, 50),
      vec![
        PageItem::Page(1),
        PageItem::Page(2),
        PageItem::Page(3),
        PageItem::Ellipsis,
        PageItem::Page(50),
      ]
    );
  }

  #[test]
  fn near_end_keeps_trailing_run_without_ellipsis() {
    assert_eq!(
      page_window(49, 50),
      vec![
        PageItem::Page(1),
        PageItem::Ellipsis,
        PageItem::Page(48),
        PageItem::Page(49),
        PageItem::Page(50),
      ]
    );
  }
}
