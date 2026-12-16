//! 工具索引的五个功能分组（设计板 `docs/design/modern/s9/src/pages/tools.js` 的「工具索引」）。
//!
//! `TOOL_NAV` 是 66 行扁平清单，设计上按功能折成五组；这里只登记「哪个工具属于哪一组」，
//! 组名 / 说明 / 数量都从这份登记与 `TOOL_NAV` 现算，页面不写死读数。
//! 分组顺序同时是页面上五个分组区块的顺序；组内工具保持 `TOOL_NAV` 的先后。
//!
//! 判据：一个工具恰好属于一组（单测守着）；新增工具必须同时登记到某一组，
//! 否则 `every_tool_has_exactly_one_group` 会红。

/// 一个功能分组。
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) struct ToolGroup {
  /// 稳定的组 id（胶囊的值、分组的 DOM id 都用它，不随译文变化）。
  pub id: &'static str,
  /// 组名词条 key。
  pub name: &'static str,
  /// 索引表「代表工具」一列：每组四个真实工具（不是示意名称）。
  pub reps: &'static [&'static str],
  /// 组内工具（`TOOL_NAV` 的 id，按 `TOOL_NAV` 顺序）。
  pub tools: &'static [&'static str],
}

/// 五个功能分组。数量由 [`ToolGroup::tools`] 的长度现算（18 / 16 / 12 / 11 / 9）。
pub(super) const TOOL_GROUPS: &[ToolGroup] = &[
  ToolGroup {
    id: "frequency",
    name: "tools.group-frequency",
    reps: &[
      "freq-wavelength",
      "antenna-length",
      "freq-units",
      "cw-bandwidth",
    ],
    tools: &[
      "freq-wavelength",
      "cw-bandwidth",
      "lc-resonance",
      "reactance",
      "antenna-length",
      "freq-units",
      "filter-design",
      "doppler",
      "parabolic-dish",
      "waveguide",
      "gain-conversion",
      "coil-yagi",
      "utc-clock",
      "magnetic-loop",
      "loading-coil",
      "trap",
      "oscillator",
      "tone-squelch",
    ],
  },
  ToolGroup {
    id: "circuit",
    name: "tools.group-circuit",
    reps: &["ohms-law", "swr", "dbm-power", "ip3-cascade"],
    tools: &[
      "dbm-power",
      "decibel-gain",
      "dbc",
      "ohms-law",
      "swr",
      "cascade-gain",
      "resistor",
      "battery",
      "off-grid",
      "dbm-dbuv",
      "intermod",
      "duty-power",
      "ip3-cascade",
      "eirp",
      "attenuator",
      "rf-exposure",
    ],
  },
  ToolGroup {
    id: "antenna",
    name: "tools.group-antenna",
    reps: &[
      "feedline-loss",
      "toroid-winding",
      "transformer",
      "receiver-sensitivity",
    ],
    tools: &[
      "antenna-matcher",
      "smith",
      "feedline-loss",
      "receiver-sensitivity",
      "noise-cascade",
      "transformer",
      "tx-line",
      "stub-match",
      "atu-synth",
      "toroid-winding",
      "common-mode-choke",
      "wire-gauge",
    ],
  },
  ToolGroup {
    id: "propagation",
    name: "tools.group-propagation",
    reps: &["link-budget", "path-profile", "ground-wave", "rain-fade"],
    tools: &[
      "distance-bearing",
      "propagation-muf",
      "fspl",
      "fresnel-zone",
      "path-profile",
      "rain-fade",
      "link-budget",
      "station-link",
      "external-noise",
      "ground-wave",
      "lora",
    ],
  },
  ToolGroup {
    id: "reference",
    name: "tools.group-reference",
    reps: &[
      "capacitor-code",
      "smd-resistor",
      "callsign-lookup",
      "contest-scorer",
    ],
    tools: &[
      "callsign-lookup",
      "radiogram",
      "resistor-code",
      "smd-resistor",
      "capacitor-code",
      "contest-scorer",
      "aprs-codec",
      "soft-tnc",
      "mode-encoder",
    ],
  },
];

/// 页面上计算器的实际先后（按分组铺开，组内保持 `TOOL_NAV` 顺序），元素是 `(id, 标题词条 key)`。
///
/// 与 `TOOL_NAV` 的顺序**不同**：滚动高亮（取「顶边已越过阅读线的最后一个」）与分批挂载（先挂
/// 屏幕上先出现的）都必须按页面顺序给 id，否则滚到第二组时，会被排在 `TOOL_NAV` 后面、
/// 却位于页面更上方的第一组工具抢走高亮。
pub(super) static PAGE_ORDER: std::sync::LazyLock<Vec<(&'static str, &'static str)>> =
  std::sync::LazyLock::new(|| {
    TOOL_GROUPS
      .iter()
      .flat_map(|group| group.tools.iter().copied())
      .map(|id| (id, key_of(id)))
      .collect()
  });

/// 某个工具所属的分组（滚动高亮把当前工具折成当前组）。
pub(super) fn group_of(id: &str) -> Option<&'static ToolGroup> {
  TOOL_GROUPS.iter().find(|group| group.tools.contains(&id))
}

/// 工具在页面分组顺序里的 1 基编号（`01–66`）。
pub(super) fn order_of(id: &str) -> Option<usize> {
  PAGE_ORDER
    .iter()
    .position(|(tool_id, _)| *tool_id == id)
    .map(|index| index + 1)
}

/// 工具的标题词条 key（`TOOL_NAV` 是这份 key 的唯一来源）。
///
/// 查不到时原样返回 id：页面上露出一个明显不是文案的英文 id，比悄悄换成别的词条更容易被发现；
/// debug 构建直接断言。分组里的 id 都在 `TOOL_NAV` 里由单测守着，正常走不到这里。
pub(super) fn key_of(id: &'static str) -> &'static str {
  let key = super::tools_page::TOOL_NAV
    .iter()
    .find(|(nav_id, _)| *nav_id == id)
    .map(|(_, key)| *key);
  debug_assert!(key.is_some(), "TOOL_NAV is missing {id}");
  key.unwrap_or(id)
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::super::tools_page::TOOL_NAV;
  use super::TOOL_GROUPS;

  #[test]
  fn every_tool_has_exactly_one_group() {
    let nav: HashSet<&str> = TOOL_NAV.iter().map(|(id, _)| *id).collect();
    let mut grouped = HashSet::new();
    for group in TOOL_GROUPS {
      assert!(!group.tools.is_empty(), "分组 {} 是空的", group.id);
      for id in group.tools {
        assert!(nav.contains(id), "分组 {} 里有未知工具：{id}", group.id);
        assert!(grouped.insert(*id), "工具 {id} 被分进了多组");
      }
    }
    assert_eq!(grouped.len(), nav.len(), "有工具没有进任何分组");
    for group in TOOL_GROUPS {
      assert_eq!(group.reps.len(), 4, "分组 {} 的代表工具应有 4 个", group.id);
      for id in group.reps {
        assert!(
          group.tools.contains(id),
          "分组 {} 的代表工具不在组内：{id}",
          group.id
        );
      }
    }
  }

  /// 只守不变量：具体每组几项、一共几项由 `TOOL_NAV` / 分组表现算，不在测试里再抄一遍；
  /// 否则每新增一个计算器，这里和 e2e 都要跟着改一个数。
  #[test]
  fn group_sizes_add_up_to_the_nav() {
    let total: usize = TOOL_GROUPS.iter().map(|g| g.tools.len()).sum();
    assert_eq!(total, TOOL_NAV.len());
  }

  #[test]
  fn page_order_covers_the_nav_in_group_order() {
    assert_eq!(super::PAGE_ORDER.len(), TOOL_NAV.len());
    let first_group = TOOL_GROUPS[0].tools;
    let page: Vec<&str> = super::PAGE_ORDER.iter().map(|(id, _)| *id).collect();
    assert_eq!(
      &page[..first_group.len()],
      first_group,
      "页面顺序应按分组铺开"
    );
  }

  #[test]
  fn group_ids_are_unique() {
    let ids: HashSet<&str> = TOOL_GROUPS.iter().map(|g| g.id).collect();
    assert_eq!(ids.len(), TOOL_GROUPS.len());
  }
}
