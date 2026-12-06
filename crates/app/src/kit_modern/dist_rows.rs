//! 分布行：一组「名称 + 度量条 + 计数」的横向分布条。
//!
//! 题库浏览的「分类分布」（每类题数）、收藏集的「分组分布」与错题本的「薄弱分类」（点分类筛列表）
//! 共用这一形态，只实现现代风；像素风沿用各自的列表写法。条形由 [`BarMeter`] 画（`md-bar-track`），
//! 宽度按组内最大计数归一；填充默认行动色，需要分类语义色时按行传 `color`。
//!
//! 行是**纯值**（`key` / `name` / `count` / `active`），调用方用 `Memo` 派生整组行；点击不再挂在行上，
//! 而是组件的一个 `on_select` 回调、收到被点行的 `key`。这样行集合可以 `PartialEq` 比较（`Memo` 才能
//! 在数据没变时不通知下游），也不用在每次重建行时再造一批会被释放的信号。

use leptos::prelude::*;

use crate::ui::BarMeter;

/// 分布行的一行。
#[derive(Debug, Clone, PartialEq)]
pub struct DistRow {
  /// 稳定标识：`<For>` 的键，也是 `on_select` 收到的参数。组内唯一，且不随语言变化。
  pub key: String,
  /// 显示名（已翻译）。切语言时同键的行不会重建，名字从当前行里读，所以换语言后会跟着变。
  pub name: String,
  pub count: usize,
  /// 条形填充色（`None` 用默认行动色）。
  pub color: Option<String>,
  /// 当前行是否处于选中态（与列表联动时用；可点行会输出 `aria-pressed`）。
  pub active: bool,
}

/// 横向分布条列表。条形是纯装饰（`aria-hidden`），读数由旁边的名称与计数文字承担；
/// 计数 0 的类别也会渲染（条宽为 0），保持「每个分类都有一行」的完整轴。
#[component]
pub fn ModernDistRows(
  /// 行集合；`DistRow::key` 是 `<For>` 的键，调用方保证唯一。建议传 `Memo`。
  #[prop(into)]
  rows: Signal<Vec<DistRow>>,
  /// 传了就整行是一个按钮（`aria-pressed` 反映 `active`），点击时回传该行的 `key`。
  #[prop(optional)]
  on_select: Option<Callback<String>>,
) -> impl IntoView {
  // 组内最大计数：每行的条宽都以它为满档，避免「题最多的分类」之外全部贴着零。
  let max = Memo::new(move |_| {
    rows
      .with(|rs| rs.iter().map(|r| r.count).max())
      .unwrap_or(0)
  });
  view! {
    <div class="md-dist-rows">
      <For
        each=move || rows.get()
        key=|r| r.key.clone()
        children=move |row| {
          // 同键的子节点在行集合重建后不会被 `<For>` 重建：计数 / 名称 / 选中态都要从**当前**行读，
          // 闭包里捕获的 `row` 只是首次渲染时的快照。每行一个 `Memo`，行集合变了只重算一次。
          let key = row.key.clone();
          let color = row.color.clone().unwrap_or_default();
          let current = Memo::new({
            let key = key.clone();
            move |_| rows.with(|rs| rs.iter().find(|r| r.key == key).cloned())
          });
          let name = move || current.with(|r| r.as_ref().map(|r| r.name.clone()).unwrap_or_default());
          let count = move || current.with(|r| r.as_ref().map_or(0, |r| r.count));
          let pressed = move || current.with(|r| r.as_ref().is_some_and(|r| r.active));
          let pct = move || {
            let m = max.get();
            if m == 0 {
              0.0
            } else {
              count() as f64 / m as f64 * 100.0
            }
          };
          let inner = view! {
            <span class="md-dist-name">{name}</span>
            <BarMeter value=Signal::derive(pct) color=color />
            <span class="md-dist-count">{move || count().to_string()}</span>
          };
          match on_select {
            Some(cb) => view! {
              <button
                type="button"
                class="md-dist-row"
                aria-pressed=move || pressed().to_string()
                on:click={
                  let key = key.clone();
                  move |_| cb.run(key.clone())
                }
              >
                {inner}
              </button>
            }
            .into_any(),
            None => view! { <div class="md-dist-row">{inner}</div> }.into_any(),
          }
        }
      />
    </div>
  }
}
