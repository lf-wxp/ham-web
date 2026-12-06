//! 量条行：一组「名称 + 连续量条 + 百分比」的横向读数。
//!
//! 与 [`ModernDistRows`](super::ModernDistRows) 的分工：那边是**计数**分布（条宽按组内最大值归一，
//! 右侧读数是条数），这里读数是**百分比本身**（条宽就是数值，右侧写 `NN%`）。考试结算的
//! 分类正确率用它；学习周报 / 进度页这类「按百分比列读数」的表格可以直接复用，
//! 不必再各写一套 `md-bar-track` + 手写宽度的循环。
//!
//! 行是纯值（`key` / `name` / `percent` / `low`），调用方用 `Memo` 派生整组行；阈值语义
//! （低于多少算薄弱）留在调用方，组件只按 `low` 换填充色：薄弱走行动橙，其余走选中蓝。

use leptos::prelude::*;

use crate::ui::BarMeter;

/// 量条行的一行。
#[derive(Debug, Clone, PartialEq)]
pub struct MeterRow {
  /// 稳定标识：组内唯一，且不随语言变化。与 `low` 一起构成 `<For>` 的键。
  pub key: String,
  /// 显示名（已翻译）。
  pub name: String,
  /// 数值，0–100（超出由量条夹住）。
  pub percent: f64,
  /// 是否属于「薄弱」档：填充色从选中蓝换成行动橙。
  pub low: bool,
}

/// 百分比量条列表。量条是纯装饰（`aria-hidden`），读数由右侧的 `NN%` 文字承担。
#[component]
pub fn ModernMeterRows(#[prop(into)] rows: Signal<Vec<MeterRow>>) -> impl IntoView {
  view! {
    <div class="md-meter-rows">
      <For
        each=move || rows.get()
        // 键带上 `low`：`BarMeter` 的填充色是一次性入参（不是信号），薄弱档变了就必须换一个子节点，
        // 否则同键行会留着旧颜色。
        key=|r| (r.key.clone(), r.low)
        children=move |row| {
          // 同键的子节点在行集合重建后不会被 `<For>` 重建：数值与名称从**当前**行读；
          // 语气随键变（见上），所以这里的 `row.low` 在该子节点的一生里不会过期。
          let key = row.key.clone();
          let current = Memo::new({
            let key = key.clone();
            move |_| rows.with(|rs| rs.iter().find(|r| r.key == key).cloned())
          });
          let name = move || current.with(|r| r.as_ref().map(|r| r.name.clone()).unwrap_or_default());
          let percent = move || current.with(|r| r.as_ref().map_or(0.0, |r| r.percent));
          let color = if row.low {
            "var(--md-accent)".to_owned()
          } else {
            "var(--md-blue)".to_owned()
          };
          view! {
            <div class="md-meter-row">
              <span class="md-meter-name md-label">{name}</span>
              <BarMeter value=Signal::derive(percent) color=color />
              <span class="md-meter-value">
                {move || format!("{:.0}%", percent())}
              </span>
            </div>
          }
        }
      />
    </div>
  }
}
