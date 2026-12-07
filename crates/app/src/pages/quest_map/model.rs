//! 通联路线的数据装载：题库 → 关卡 → 关卡状态 / 进度 / 下一站。
//!
//! 两套皮肤共用这一份口径（现代风 `modern_page.rs`、像素风 `pixel_page.rs`）：
//! 关卡顺序与名称来自 `ham_web_core::rpg::stages_of`，信号格来自本地 `rpg-stars`。
//! 页面只渲染，不在视图里重算读数。

use ham_web_core::Bank;
use ham_web_core::rpg::{RouteSummary, Stage, StageState, stage_id, stage_states, stages_of};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::NavigateOptions;
use leptos_router::hooks::use_navigate;

use crate::data;
use crate::i18n::t;
use crate::pages::{bank_href, use_bank_query};
use crate::rpg::load_stars;

/// 一个题库版本的关卡与各关状态。
#[derive(Debug, Clone)]
pub(super) struct MapData {
  pub stages: Vec<Stage>,
  pub states: Vec<StageState>,
}

impl MapData {
  /// 路线进度读数（已通关 / 信号格 / 下一站 / 完成度）。口径在 `core::rpg::RouteSummary`，
  /// 这里只是把本页的 `states` 递过去 —— 两套皮肤和三块面板都读同一份结果。
  pub fn summary(&self) -> RouteSummary {
    RouteSummary::of(&self.states)
  }
}

/// 站点短名（关卡带与各面板共用的口径）：一级分类 key → 文案 key。
///
/// 分类 key 是题库与 `rpg-stars` 的存储键（中文），不能直接喂给 `t()`：中文反向索引里
/// 「频率」「操作」「设备」这些短词已经被日志 / 考试域的同值词条占用，`t("频率")`
/// 会解析到 `contest.freq` 之类不相干的条目。所以这里显式给短名一份语义 key。
///
/// 没登记的分类返回 `None`，由 [`station_name`] 回退到完整分类名 —— 宁可名字长一点，
/// 也不能让几个新分类全都叫「其它站」而分不出谁是谁。
pub(super) fn station_label(key: &str) -> Option<&'static str> {
  Some(match key {
    "法规" => "rpg.station-regulations",
    "频率" => "rpg.station-frequency",
    "操作" => "rpg.station-operating",
    "用语" => "rpg.station-phrases",
    "调制" => "rpg.station-modulation",
    "设备" => "rpg.station-equipment",
    "天线" => "rpg.station-antennas",
    "传播" => "rpg.station-propagation",
    "基础" => "rpg.station-basics",
    "安全" => "rpg.station-safety",
    _ => return None,
  })
}

/// 站点的显示名（已翻译）：有短名用短名，没有就用完整分类名。
///
/// 关卡带、下一站、路线提示三处都走它，同一站在一页里只有一个名字（设计板 `quest.js` 也是这个口径）。
pub(super) fn station_name(stage: &Stage) -> String {
  station_label(stage.key).map_or_else(|| t(stage.name), t)
}

/// 页面要用的信号集合：装载结果 + 题库切换。
pub(super) struct QuestData {
  pub map: RwSignal<Option<MapData>>,
  pub failed: RwSignal<bool>,
  pub attempt: RwSignal<u32>,
  pub version: Memo<Option<String>>,
  pub bank: Memo<Bank>,
  pub switch_bank: Callback<String>,
}

/// 装载当前题库版本的关卡；题库或版本变化时重新装载。
pub(super) fn use_quest_data() -> QuestData {
  let (version, bank) = use_bank_query();
  let navigate = use_navigate();

  let map = RwSignal::new(None::<MapData>);
  let failed = RwSignal::new(false);
  let attempt = RwSignal::new(0u32);
  // 竞态守卫：切题库后旧请求的结果不能覆盖新请求。
  let generation = StoredValue::new(0u32);

  Effect::new(move |_| {
    let (v, b) = (version.get(), bank.get());
    attempt.track();
    generation.update_value(|g| *g += 1);
    let current = generation.get_value();
    map.set(None);
    failed.set(false);
    spawn_local(async move {
      let result = data::load_bank(v.as_deref(), b, true).await;
      if generation.try_get_value() != Some(current) {
        return;
      }
      match result {
        Ok(all) => {
          let stages = stages_of(&all);
          let order: Vec<String> = stages.iter().map(|s| stage_id(b.as_str(), s.key)).collect();
          let states = stage_states(&order, &load_stars());
          map.set(Some(MapData { stages, states }));
        }
        Err(_) => failed.set(true),
      }
    });
  });

  let switch_bank = Callback::new(move |value: String| {
    let b = Bank::from_param(Some(&value));
    if b == bank.get_untracked() {
      return;
    }
    navigate(
      &bank_href("/map", version.get_untracked().as_deref(), b),
      NavigateOptions {
        replace: true,
        ..Default::default()
      },
    );
  });

  QuestData {
    map,
    failed,
    attempt,
    version,
    bank,
    switch_bank,
  }
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use ham_web_core::categories::TOP_CATEGORIES;

  use super::*;

  #[test]
  fn every_top_category_has_its_own_station_label() {
    // core 新增一级分类时在这里红：逼着同时补 `rpg.station-*` 词条，而不是悄悄走回退。
    let keys: Vec<&str> = TOP_CATEGORIES
      .iter()
      .map(|c| station_label(c.key).unwrap_or_else(|| panic!("分类 {} 没有短名", c.key)))
      .collect();
    let unique: HashSet<&str> = keys.iter().copied().collect();
    assert_eq!(unique.len(), keys.len(), "两个分类共用了同一个短名词条");
  }

  #[test]
  fn an_unknown_category_has_no_label_so_the_full_name_is_used() {
    assert_eq!(station_label("不存在的分类"), None);
  }

  #[test]
  fn map_data_summary_reads_its_own_states() {
    let data = MapData {
      stages: Vec::new(),
      states: vec![StageState::Cleared(2), StageState::Open, StageState::Locked],
    };
    let s = data.summary();
    assert_eq!((s.total, s.cleared, s.stars, s.next), (3, 1, 2, Some(1)));
  }
}
