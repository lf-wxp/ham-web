//! 统计口径选择器（全部 / 某个台站 / 某个操作员）：日志页统计面板、`/stats`、
//! `/dxcc-map`、`/report`、`/grid-map` 共用同一个控件与同一份持久化值 —— 在一处选了「野外台站」，
//! 别的统计页也按它算，不会出现「日志页说 12 个实体、地图上是 30 个」。

use std::sync::Arc;

use leptos::prelude::*;

use ham_web_core::log_stats::StatsScope;

use super::LogEntry;
use super::derived::{SCOPE_KEY, build_live, build_scoped};
use super::log_helpers::station_title;
use super::use_log_store;
use crate::i18n::{t, tp};
use crate::ui::{SelectOption, SimpleSelect};

/// 当前的统计口径（短串，见 [`StatsScope::key`]）。
///
/// 全站共用 `LogStore::derived` 上的同一个信号：在一处改了口径，别处立刻跟着变。
///
/// 每次取用时再对一次持久化的值（一次 `localStorage` 读，与改前「每进一次页面读一次」同口径）：
/// 另一个标签页改了口径，换到本页就跟上；值没变不写信号，不惊动订阅者。
pub fn use_stats_scope() -> RwSignal<String> {
  let scope = use_log_store().derived.scope;
  let stored = crate::util::storage::get(SCOPE_KEY).unwrap_or_default();
  crate::debounced::set_if_changed(scope, stored);
  scope
}

/// 按口径过滤后的通联（跟随日志、台站档案与口径变化）。
///
/// 上层统计（`AwardProgress::from_entries`、`overview`…）都吃 `&[LogEntry]`，
/// 这里克隆一份子集交给它们，见 [`ham_web_core::log_stats::scoped_entries`]。
/// 传入的是共享口径（[`use_stats_scope`] 的返回值）时直接给出会话级缓存的那一份。
pub fn scoped_log_entries(scope: RwSignal<String>) -> Memo<Vec<LogEntry>> {
  let store = use_log_store();
  if scope == store.derived.scope {
    return store.derived.scoped;
  }
  build_scoped(store.logbook, store.station, scope)
}

/// 当前能选的统计范围：全部台站档案 + 日志里出现过的操作员。
///
/// 「有没有得选」的判据与下拉的选项都从这一份来：[`StatsScopeSelect`] 渲染它，
/// [`has_scope_choices`] 判断它 —— 判据只有一处，不会出现「下拉没渲染、页面也没显示当前范围」的空档。
/// 操作员列表是 store 上的 [`super::LogDerived::operators`]，这里只做一份轻量组合，不重扫日志。
#[derive(Clone, PartialEq)]
struct ScopeChoices {
  /// `(台站 id, 展示名)`，按档案顺序。
  stations: Vec<(u64, String)>,
  operators: Arc<Vec<String>>,
}

impl ScopeChoices {
  /// 只有一个台站且只有一个操作员时没得选（不渲染下拉）。
  fn has_many(&self) -> bool {
    self.stations.len() > 1 || self.operators.len() > 1
  }
}

/// 可选范围的派生值（跟随日志与台站档案；值没变不惊动订阅者）。
fn scope_choices() -> Memo<ScopeChoices> {
  let store = use_log_store();
  Memo::new(move |_| ScopeChoices {
    stations: store.station.with(|book| {
      book
        .profiles
        .iter()
        .map(|p| (p.id, station_title(p)))
        .collect()
    }),
    operators: store.derived.operators.get(),
  })
}

/// 本页要用的「剔除失效片段后的口径」。
///
/// 传的是共享口径（[`use_stats_scope`] 的返回值）时直接复用 [`super::LogDerived::live`]：
/// `live()` 内部要扫整本日志取操作员集合，每个调用点各建一个 Memo 会把这笔开销乘以调用点数。
fn resolved_scope(scope: RwSignal<String>) -> Memo<StatsScope> {
  let store = use_log_store();
  if scope == store.derived.scope {
    return store.derived.live;
  }
  build_live(store.logbook, store.station, scope)
}

/// 是否有多个可选范围（与 [`StatsScopeSelect`] 的渲染判据同一份）。
///
/// 页面要在「下拉」与「只读当前范围」之间二选一时用它，别自己数台站 / 操作员。
pub fn has_scope_choices() -> Memo<bool> {
  let choices = scope_choices();
  Memo::new(move |_| choices.with(ScopeChoices::has_many))
}

/// 当前口径的展示名（台站名 / 操作员名）；口径是「全部」或已失效时为 `None`。
///
/// 与 [`scoped_log_entries`] 同口径：失效值按「全部」，不会冒出一个已删除的台站名。
/// 页面要在「全部」时不加任何范围提示、有范围时才点名，就用这个（一个页面建一次、往下传，
/// 别让每个子组件各建一个）。
pub fn stats_scope_active_name(scope: RwSignal<String>) -> Signal<Option<String>> {
  let store = use_log_store();
  let live = resolved_scope(scope);
  Signal::derive(move || {
    let resolved = live.get();
    if resolved.is_all() {
      return None;
    }
    if let Some(id) = resolved.station
      && let Some(title) = store.station.with(|b| b.by_id(id).map(station_title))
    {
      return Some(title);
    }
    (!resolved.operator.is_empty()).then_some(resolved.operator)
  })
}

/// 口径下拉：只有一个台站且只有一个操作员时不渲染（没得选）。
///
/// `count` 是当前口径下的通联条数；口径不是「全部」时在下拉旁给出。
#[component]
pub fn StatsScopeSelect(
  scope: RwSignal<String>,
  #[prop(into)] count: Signal<usize>,
) -> impl IntoView {
  let set_scope = Callback::new(move |key: String| {
    crate::util::storage::set(SCOPE_KEY, &key);
    scope.set(key);
  });
  let choices = scope_choices();
  let live = resolved_scope(scope);
  move || {
    // 先判「有没有得选」：没得选时不必克隆两份选项（台站名 / 操作员名）。
    if !choices.with(ScopeChoices::has_many) {
      return None;
    }
    let ScopeChoices {
      stations: profiles,
      operators: ops,
    } = choices.get();
    Some({
      // 选项带分组（台站 / 操作员两个面），与原生 `optgroup` 对应。
      let mut options: Vec<SelectOption> = Vec::new();
      for (id, title) in &profiles {
        options.push(SelectOption::grouped(
          t("log.stats-scope-by-station"),
          StatsScope::of_station(*id).key(),
          title.clone(),
        ));
      }
      for op in ops.iter() {
        options.push(SelectOption::grouped(
          t("log.stats-scope-by-operator"),
          StatsScope::of_operator(op).key(),
          op.clone(),
        ));
      }
      view! {
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{move || t("log.stats-scope")}</span>
          <SimpleSelect
            value=Signal::derive(move || scope.get())
            on_change=set_scope
            options=options
            // 「全部」这个说法词典里已经有了（`exam.all`）：中文释义全库唯一，
            // 同义的 key 只能复用一个，不能各造一份。
            placeholder=Signal::derive(move || t("exam.all"))
            aria_label=Signal::derive(move || t("log.stats-scope"))
            class="w-40"
          />
          {move || {
            // 与 `scoped_log_entries` 同口径：失效的口径按「全部」算，也就不显示条数。
            (!live.with(|s| s.is_all()))
              .then(|| {
                let n = count.get();
                view! { <span>{tp("log.stats-scope-count", n, &[&n.to_string()])}</span> }
              })
          }}
        </div>
      }
    })
  }
}
