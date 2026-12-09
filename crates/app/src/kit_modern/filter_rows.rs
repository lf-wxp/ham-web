//! 单选筛选行（设计板 `.s9-cat-row`）：一行一个筛选项 —— 名称 + 占比条 + 计数。
//!
//! 与 `ModernDistRows` 的分工：那个是**分布**（全部类别各一行、条宽按组内最大值归一、
//! 选中态取行动色）；这里是**筛选控件**（一个受控单值、恰好一行是当前项，选中态按
//! 现代风的「蓝 = 选中」走 `--md-blue`）。两者都把行当纯值传，调用方用 `Memo` 派生。
//!
//! 设计板里「全部专题」不画占比条（总量不是分布），所以每行有 `meter` 开关；
//! 不画条的行仍占住中间那一格，计数列因此始终对齐。
//!
//! 复用场景：图鉴的专题筛选（桌面行式）；任何「点一行就筛列表、并顺带看到分布」的
//! 单选列表。窄屏的胶囊形态仍走 `ui::ChipGroup`。

use leptos::prelude::*;

use crate::ui::{BarMeter, TextValue};

/// 筛选行的纯值。
#[derive(Debug, Clone, PartialEq)]
pub struct FilterRow {
  /// 稳定标识：`<For>` 的键，也是 `on_select` 收到的参数。组内唯一，且不随语言变化。
  pub key: String,
  /// 显示名（已翻译）。
  pub name: String,
  pub count: usize,
  /// 是否画占比条（「全部专题」这类总量行不画）。
  pub meter: bool,
  /// 当前是否选中（输出 `aria-pressed`，并画蓝色左轨 + 蓝底）。
  pub active: bool,
}

/// 单选筛选行组。
#[component]
pub fn ModernFilterRows(
  /// 行集合；`FilterRow::key` 是 `<For>` 的键，调用方保证唯一。建议传 `Memo`。
  #[prop(into)]
  rows: Signal<Vec<FilterRow>>,
  /// 点行时回传该行的 `key`。
  on_select: Callback<String>,
  /// 整组的无障碍名（「按专题筛选」）。
  #[prop(into)]
  aria_label: TextValue,
) -> impl IntoView {
  // 占比条按「画条的行」里的最大计数归一：「全部专题」不是分布，不参与分母。
  let max = Memo::new(move |_| {
    rows
      .with(|rs| rs.iter().filter(|r| r.meter).map(|r| r.count).max())
      .unwrap_or(0)
  });
  view! {
    <div class="md-filter-rows" role="group" aria-label=move || aria_label.get()>
      <For
        each=move || rows.get()
        key=|r| r.key.clone()
        children=move |row| {
          // 同键的子节点在行集合重建后不会被 `<For>` 重建：计数 / 名称 / 选中态都从
          // **当前**行读，闭包里捕获的 `row` 只是首次渲染时的快照。
          let key = row.key.clone();
          let current = Memo::new({
            let key = key.clone();
            move |_| rows.with(|rs| rs.iter().find(|r| r.key == key).cloned())
          });
          let name =
            move || current.with(|r| r.as_ref().map(|r| r.name.clone()).unwrap_or_default());
          // 名称列会省略号截断，原生 tooltip 给出完整名字（设计板 `.s9-cat-row[title]`）。
          let title = name;
          let count = move || current.with(|r| r.as_ref().map_or(0, |r| r.count));
          let pressed = move || current.with(|r| r.as_ref().is_some_and(|r| r.active));
          let meter = move || current.with(|r| r.as_ref().is_some_and(|r| r.meter));
          let pct = move || {
            let m = max.get();
            if m == 0 {
              0.0
            } else {
              count() as f64 / m as f64 * 100.0
            }
          };
          view! {
            <button
              type="button"
              class="md-filter-row"
              title=title
              aria-pressed=move || pressed().to_string()
              on:click={
                let key = key.clone();
                move |_| on_select.run(key.clone())
              }
            >
              <span class="md-filter-row-name">{name}</span>
              <span class="md-filter-row-track">
                {move || {
                  meter()
                    .then(|| {
                      view! {
                        <BarMeter
                          value=Signal::derive(pct)
                          color="var(--md-blue)".to_owned()
                        />
                      }
                    })
                }}
              </span>
              <span class="md-filter-row-count">{move || count().to_string()}</span>
            </button>
          }
        }
      />
    </div>
  }
}
