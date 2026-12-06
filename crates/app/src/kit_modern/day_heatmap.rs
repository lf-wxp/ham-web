//! 每日活动热力图：7 行（星期）× N 列（周）的日历格。
//!
//! 与 [`ModernHeatStrip`](super::ModernHeatStrip) 的分工：那个是「一列一个时间单位、
//! 列高表示强度」的瀑布（首页近 28 天）；这里是 GitHub 风格的日历（学习统计近 13 周、
//! 通联日历这类需要按星期对齐的长区间）。颜色只表示当天作答量，行标签与日期轴由组件自己出。
//!
//! 格子不逐格进 Tab 序：整张图是一个 `role="img"`，无障碍名由调用方给汇总读数；
//! 逐日明细走原生 `title`，鼠标可看，键盘用户拿到的是整段区间的合计。
//! 逐格的 `title` 随语言变化，但不是 91 个闭包：整片格子放进**一个**响应式闭包，切语言时重建一次。

use ham_web_core::study_plan::intensity_levels;
use leptos::prelude::*;

use crate::i18n::{tf, weekday_short};

/// 一格的数据：日期、当天作答量、强度档、是否还没到来。
#[derive(Clone)]
struct Cell {
  day: String,
  count: u32,
  level: u8,
  future: bool,
}

/// 日历热力图。`days` 按日期升序、连续排列（含 0 题的日子），长度应为 7 的倍数。
#[component]
pub fn ModernDayHeatmap(
  /// 连续的日子（`YYYY-MM-DD` 与当日作答量），第一项是周日。
  days: Vec<(String, u32)>,
  /// 今天（`YYYY-MM-DD`）。传了之后，晚于今天的格子画成留白、不带「作答 0」提示，
  /// 免得本周还没到的几天被读成「没学习」。
  #[prop(optional, into)]
  today: Option<String>,
  /// 整图的无障碍名称（读屏不逐格念）。
  #[prop(into)]
  aria_label: Signal<String>,
) -> impl IntoView {
  let weeks = days.len().div_ceil(7);
  let levels = intensity_levels(days.iter().map(|(_, count)| *count), None);
  // 行 = 星期，列 = 周。调用方传满整周时不会有空位。
  let rows: Vec<Vec<Option<Cell>>> = (0..7)
    .map(|weekday| {
      (0..weeks)
        .map(|week| {
          let i = week * 7 + weekday;
          days.get(i).map(|(day, count)| Cell {
            day: day.clone(),
            count: *count,
            level: levels[i],
            future: today.as_deref().is_some_and(|t| day.as_str() > t),
          })
        })
        .collect()
    })
    .collect();
  let rows = StoredValue::new(rows);
  // 日期轴：横跨整段区间取 5 个采样点（首尾必取），与设计板的五段刻度一致。
  let ticks: Vec<String> = if days.is_empty() {
    Vec::new()
  } else {
    let last = days.len() - 1;
    [0usize, last / 4, last / 2, last * 3 / 4, last]
      .into_iter()
      .map(|i| days[i].0.get(5..).unwrap_or(&days[i].0).to_owned())
      .collect()
  };
  let weeks_var = format!("--md-dayheat-weeks: {weeks}");
  view! {
    <div class="md-dayheat" style=weeks_var role="img" aria-label=move || aria_label.get()>
      {move || {
        rows
          .with_value(|rows| {
            rows
              .iter()
              .enumerate()
              .map(|(weekday, row)| {
                view! {
                  <div class="md-dayheat-row">
                    <span class="md-dayheat-wd" aria-hidden="true">
                      {weekday_short(weekday)}
                    </span>
                    <div class="md-dayheat-cells">
                      {row
                        .iter()
                        .map(|cell| match cell {
                          Some(c) if !c.future => {
                            let title = tf("learning.answered", &[&c.day, &c.count.to_string()]);
                            view! {
                              <span
                                class="md-dayheat-cell"
                                data-level=c.level.to_string()
                                title=title
                              ></span>
                            }
                              .into_any()
                          }
                          _ => {
                            view! { <span class="md-dayheat-cell" data-empty="true"></span> }
                              .into_any()
                          }
                        })
                        .collect_view()}
                    </div>
                  </div>
                }
              })
              .collect_view()
          })
      }}
      <div class="md-dayheat-axis" aria-hidden="true">
        {ticks.into_iter().map(|d| view! { <span>{d}</span> }).collect_view()}
      </div>
    </div>
  }
}
