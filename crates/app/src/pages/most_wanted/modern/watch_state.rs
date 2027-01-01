//! 猎取清单的共享状态：手动勾选（本地存档）、日志识别集合（进入页面时的快照）与
//! 防抖后的搜索词。面板、三档分组与行共用这一份，不各存一份状态。

use std::collections::HashSet;

use ham_web_core::most_wanted::wanted_matches_any;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[derive(Clone, Copy)]
pub(super) struct WatchState {
  pub manual: RwSignal<Vec<String>>,
  pub logged: RwSignal<HashSet<String>>,
  pub settled: RwSignal<String>,
}

/// 实体是否命中搜索词：前缀、core 中文名或当前语言译名任一包含即可。
///
/// 面板的命中计数与分组的行过滤都调这一支，口径不会分叉；必须在响应式上下文里调用
/// （内部经 `kt_tracked` 订阅译文加载与语言切换）。
pub(super) fn entity_matches(prefix: &str, name: &str, query: &str) -> bool {
  let translated = kt_tracked(name);
  wanted_matches_any(prefix, &[name, translated.as_str()], query)
}
