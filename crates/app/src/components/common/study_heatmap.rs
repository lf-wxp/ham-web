use leptos::prelude::*;

use crate::i18n::{t, tp};
use crate::ui::Tooltip;

/// 按每日作答量返回色阶类名（完整字面量，供 Tailwind 扫描）。
fn level(count: u32) -> &'static str {
  if count == 0 {
    "bg-inset"
  } else if count < 5 {
    "bg-primary/20"
  } else if count < 15 {
    "bg-primary/40"
  } else if count < 30 {
    "bg-primary/70"
  } else {
    "bg-primary"
  }
}

const WEEKDAYS: [&str; 7] = ["日", "一", "二", "三", "四", "五", "六"];

/// GitHub 风格的每日学习打卡热力图：近 [`HEATMAP_WEEKS`](ham_web_core::study_plan::HEATMAP_WEEKS)
/// 周，按周 × 7 天排列。`days` 来自 `DailyLog::calendar_days`：连续的日期与作答量，
/// 长度是 7 的倍数、第一项是周日（日历范围只在 core 里算一次）。
#[component]
pub fn StudyHeatmap(days: Vec<(String, u32)>) -> impl IntoView {
  let grid: Vec<Vec<(String, u32)>> = days.chunks(7).map(<[_]>::to_vec).collect();

  view! {
    <div class="space-y-1.5">
      <div class="flex items-center gap-1">
        <span class="w-8 shrink-0"></span>
        <div class="flex flex-1 gap-px">
          {WEEKDAYS
            .iter()
            .map(|wd| {
              view! {
                <div class="flex-1 text-center text-xs leading-none text-muted-foreground">
                  {move || t(wd)}
                </div>
              }
            })
            .collect_view()}
        </div>
      </div>
      {grid
        .into_iter()
        .map(|row| {
          let month = row[0].0.get(5..7).unwrap_or("").to_owned();
          view! {
            <div class="flex items-center gap-1">
              <span class="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {month}
              </span>
              <div class="flex flex-1 gap-px">
                {row
                  .into_iter()
                  .map(|(day, c)| {
                    // 数值信息不能只挂在 hover 气泡上：格子补 `tabindex` + `aria-label`，
                    // 键盘用户与读屏也能拿到「这天答了多少题」（tooltip 由 `:focus-within` 触发）。
                    let label = Signal::derive(move || tp("learning.answered", c, &[&day, &c.to_string()]));
                    view! {
                      <Tooltip class="flex-1" label=label>
                        <div
                          class=format!(
                            "h-4 w-full {} outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-ring",
                            level(c)
                          )
                          tabindex="0"
                          role="img"
                          aria-label=move || label.get()
                        ></div>
                      </Tooltip>
                    }
                  })
                  .collect_view()}
              </div>
            </div>
          }
        })
        .collect_view()}
      <div class="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
        <span>{move || t("learning.less")}</span>
        <span class="h-3 w-3 bg-inset"></span>
        <span class="h-3 w-3 bg-primary/20"></span>
        <span class="h-3 w-3 bg-primary/40"></span>
        <span class="h-3 w-3 bg-primary/70"></span>
        <span class="h-3 w-3 bg-primary"></span>
        <span>{move || t("learning.more")}</span>
      </div>
    </div>
  }
}
