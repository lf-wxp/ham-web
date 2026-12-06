//! 收藏分组：把收藏题目归入自定义分组，便于按主题组织与复习。
//!
//! 收藏本身仍以扁平集合（`stable_id`）存储，分组是其上的**单选**归属：
//! **每道题只属于一个分组**（设计板 `/bookmarks` 的 `g` 字段就是单值）。
//! 旧数据里可能残留一题多组，读取时取第一个分组，写入时统一收敛为单组。

use std::collections::HashSet;

use serde::{Deserialize, Serialize};

/// 一个收藏分组。
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct BookmarkGroup {
  pub name: String,
  /// 该分组下的题目 `stable_id` 集合（有序）。
  #[serde(default)]
  pub ids: Vec<String>,
}

/// 全部收藏分组。
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct BookmarkGroups {
  #[serde(default)]
  pub groups: Vec<BookmarkGroup>,
}

impl BookmarkGroups {
  /// 新建分组；空名或重名返回 `false`。
  pub fn create(&mut self, name: &str) -> bool {
    let name = name.trim();
    if name.is_empty() || self.groups.iter().any(|g| g.name == name) {
      return false;
    }
    self.groups.push(BookmarkGroup {
      name: name.to_owned(),
      ids: Vec::new(),
    });
    true
  }

  /// 重命名分组；空名或与其他组重名返回 `false`。
  pub fn rename(&mut self, old: &str, new: &str) -> bool {
    let new = new.trim();
    if new.is_empty() || self.groups.iter().any(|g| g.name == new && g.name != old) {
      return false;
    }
    self
      .groups
      .iter_mut()
      .find(|g| g.name == old)
      .is_some_and(|g| {
        g.name = new.to_owned();
        true
      })
  }

  /// 删除分组（不删除题目本身）。
  pub fn delete(&mut self, name: &str) {
    self.groups.retain(|g| g.name != name);
  }

  /// 把题目归入指定分组（**每题只属于一个分组**）：先从所有分组移除，再加入目标分组。
  ///
  /// `name` 为 `None` 表示移出分组（回到「未分组」）。返回是否**改动了数据**：
  /// 分组不存在、或目标归属与当前归属相同（含「本就未分组再移出」）时返回 `false`，
  /// 调用方可以据此跳过写存储与通知，不把空操作当成一次变更。
  pub fn set_group(&mut self, id: &str, name: Option<&str>) -> bool {
    if let Some(name) = name
      && !self.groups.iter().any(|g| g.name == name)
    {
      return false;
    }
    // 目标就是当前归属：不用动任何数据（旧数据一题多组时 `group_of` 只认第一组，
    // 用户改选到第二组仍算一次变化，会把归属收敛过去）。
    if self.group_of(id).as_deref() == name {
      return false;
    }
    for g in &mut self.groups {
      g.ids.retain(|x| x != id);
    }
    if let Some(name) = name
      && let Some(g) = self.groups.iter_mut().find(|g| g.name == name)
    {
      g.ids.push(id.to_owned());
    }
    true
  }

  /// 题目所属的分组名（每题只属于一个；旧数据若在多组里，取第一个）。
  #[must_use]
  pub fn group_of(&self, id: &str) -> Option<String> {
    self
      .groups
      .iter()
      .find(|g| g.ids.iter().any(|x| x == id))
      .map(|g| g.name.clone())
  }

  /// 把旧数据里「一题多组」收敛成单组：每道题只留在**第一个**含它的分组里（与 [`Self::group_of`]
  /// 取同一个），分组内的重复条目一并去掉。返回是否改动了数据。
  ///
  /// 分组的题数按 `ids.len()` 数、列表按 `group_of` 筛：不在读取处统一口径，一题同在两组时，
  /// 后一个分组显示的题数会比点进去看到的多。
  pub fn normalize(&mut self) -> bool {
    let mut seen: HashSet<String> = HashSet::new();
    let mut changed = false;
    for g in &mut self.groups {
      let before = g.ids.len();
      g.ids.retain(|id| seen.insert(id.clone()));
      changed |= g.ids.len() != before;
    }
    changed
  }

  /// 清除所有分组中不在 `valid_ids` 里的题目（收藏被取消后清理残留）。
  pub fn prune(&mut self, valid_ids: &HashSet<String>) {
    for g in &mut self.groups {
      g.ids.retain(|x| valid_ids.contains(x));
    }
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn create_rename_delete() {
    let mut g = BookmarkGroups::default();
    assert!(g.create("法规"));
    assert!(!g.create("法规")); // 重名
    assert!(!g.create("  ")); // 空名
    assert!(g.rename("法规", "无线电法规"));
    assert!(!g.rename("无线电法规", "")); // 空名
    assert!(!g.rename("不存在", "x"));
    g.delete("无线电法规");
    assert!(g.groups.is_empty());
  }

  #[test]
  fn set_group_keeps_single_membership() {
    let mut g = BookmarkGroups::default();
    g.create("易混淆");
    g.create("天线");
    assert!(g.set_group("a", Some("易混淆")));
    // 已在目标分组：无变化。
    assert!(
      !g.set_group("a", Some("易混淆")),
      "重复归入同一分组是无操作"
    );
    // 改到另一个分组：从原分组移出，只留一组。
    assert!(g.set_group("a", Some("天线")));
    assert_eq!(g.group_of("a"), Some("天线".to_owned()));
    assert!(g.groups[0].ids.is_empty());
    // 未知分组：归属不变。
    assert!(!g.set_group("a", Some("不存在")));
    assert_eq!(g.group_of("a"), Some("天线".to_owned()));
    // 移出分组 = 未分组。
    assert!(g.set_group("a", None));
    assert_eq!(g.group_of("a"), None);
    // 本就未分组再移出：无变化。
    assert!(!g.set_group("a", None), "未分组再移出是无操作");
    assert!(!g.set_group("b", None), "从未分组过的题移出也是无操作");
  }

  #[test]
  fn normalize_collapses_legacy_multi_membership_to_the_first_group() {
    let mut g = BookmarkGroups {
      groups: vec![
        BookmarkGroup {
          name: "易混淆".into(),
          ids: vec!["a".into(), "b".into(), "a".into()],
        },
        BookmarkGroup {
          name: "天线".into(),
          ids: vec!["a".into(), "c".into()],
        },
      ],
    };
    assert!(g.normalize(), "有残留时返回 true");
    assert_eq!(g.groups[0].ids, vec!["a".to_owned(), "b".to_owned()]);
    assert_eq!(g.groups[1].ids, vec!["c".to_owned()]);
    // 收敛之后计数口径与 `group_of` 一致：每组题数 = 以它为归属的题数。
    for grp in &g.groups {
      let owned = grp
        .ids
        .iter()
        .filter(|id| g.group_of(id).as_deref() == Some(grp.name.as_str()))
        .count();
      assert_eq!(grp.ids.len(), owned);
    }
    assert!(!g.normalize(), "已经是单组时不改动");
  }

  #[test]
  fn prune_removes_stale_ids() {
    let mut g = BookmarkGroups::default();
    g.create("g");
    g.set_group("a", Some("g"));
    g.set_group("b", Some("g"));
    let valid = HashSet::from(["a".to_owned()]);
    g.prune(&valid);
    assert_eq!(g.groups[0].ids, vec!["a".to_owned()]);
  }
}
