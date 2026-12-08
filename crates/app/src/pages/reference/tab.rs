//! 速查页的分组胶囊：选一个主题就只留对应面板，不选＝全部。
//!
//! 这一层只描述「有哪几个主题」与它们的参数值，筛选后的布局组合在 `modern_page.rs`。

/// 一个主题面板。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum RefTab {
  Licence,
  Areas,
  Rst,
  Emission,
  Levels,
  Prefixes,
  Phrases,
}

impl RefTab {
  /// 胶囊顺序（设计板 `F.chips` 的顺序，`全部` 由调用方补在最前）。
  pub(super) const ALL: [Self; 7] = [
    Self::Licence,
    Self::Areas,
    Self::Rst,
    Self::Emission,
    Self::Levels,
    Self::Prefixes,
    Self::Phrases,
  ];

  /// 胶囊的取值（也是 `ChipGroup` 的选中值）。
  pub(super) const fn param(self) -> &'static str {
    match self {
      Self::Licence => "licence",
      Self::Areas => "areas",
      Self::Rst => "rst",
      Self::Emission => "emission",
      Self::Levels => "levels",
      Self::Prefixes => "prefixes",
      Self::Phrases => "phrases",
    }
  }

  /// 胶囊的文案词条。
  ///
  /// 除「短语」外都复用已有的词条（`操作证` / `分区` / `RST` / `发射类别` / `电平` / `前缀`
  /// 在别的页面已经有一份）：中文释义要全局唯一（`zh_reverse()` 是单值映射），
  /// 同一个概念只能有一个 key。
  pub(super) const fn label(self) -> &'static str {
    match self {
      Self::Licence => "home.hero-title-em",
      Self::Areas => "radio.zone-label",
      Self::Rst => "radio.rst",
      Self::Emission => "knowledge.emission-type",
      Self::Levels => "morse.level",
      Self::Prefixes => "radio.prefix",
      Self::Phrases => "exam.reference-tab-phrases",
    }
  }

  /// 参数值 → 主题；空串与未知值都是「全部」（`None`）。
  pub(super) fn from_param(value: &str) -> Option<Self> {
    Self::ALL.into_iter().find(|tab| tab.param() == value)
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn params_round_trip() {
    for tab in RefTab::ALL {
      assert_eq!(RefTab::from_param(tab.param()), Some(tab));
    }
    // 空串（「全部」）与未知值都回到全部，不会误选中某个主题。
    assert_eq!(RefTab::from_param(""), None);
    assert_eq!(RefTab::from_param("nope"), None);
  }

  /// 参数值与文案词条都不能重样：前者会让两个胶囊联动，后者会让两处印同一句话。
  #[test]
  fn params_and_labels_are_unique() {
    let params: std::collections::BTreeSet<_> = RefTab::ALL.iter().map(|t| t.param()).collect();
    let labels: std::collections::BTreeSet<_> = RefTab::ALL.iter().map(|t| t.label()).collect();
    assert_eq!(params.len(), RefTab::ALL.len());
    assert_eq!(labels.len(), RefTab::ALL.len());
  }
}
