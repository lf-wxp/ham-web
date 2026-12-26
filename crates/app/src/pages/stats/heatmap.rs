use crate::i18n::tp;
use crate::ui::{ScrollRegion, TextValue, Tooltip};
use leptos::prelude::*;

/// 根据计数值与最大值返回色阶类名（完整字面量，供 Tailwind 扫描）。
fn cell_class(count: u32, max: u32) -> &'static str {
  if count == 0 {
    return "bg-inset";
  }
  let ratio = count as f64 / max as f64;
  if ratio >= 0.8 {
    "bg-primary"
  } else if ratio >= 0.6 {
    "bg-primary/70"
  } else if ratio >= 0.4 {
    "bg-primary/40"
  } else if ratio >= 0.2 {
    "bg-primary/20"
  } else {
    "bg-primary/10"
  }
}

/// 现代风色阶：0 = 空格，1–5 由浅到深（CSS 里按 `data-level` 取色）。
pub(super) fn heat_level(count: u32, max: u32) -> u8 {
  if count == 0 {
    return 0;
  }
  let ratio = f64::from(count) / f64::from(max.max(1));
  if ratio >= 0.8 {
    5
  } else if ratio >= 0.6 {
    4
  } else if ratio >= 0.4 {
    3
  } else if ratio >= 0.2 {
    2
  } else {
    1
  }
}

/// 全表最大值，至少 1：色阶按它归一（两个 `cell_class` / `heat_level` 都要除以它）。
fn max_cell(rows: &[(String, [u32; 24])]) -> u32 {
  rows
    .iter()
    .flat_map(|(_, h)| h.iter().copied())
    .max()
    .unwrap_or(0)
    .max(1)
}

/// UTC 时段 × 波段的通联密度热力图。
#[component]
pub(super) fn Heatmap(rows: Vec<(String, [u32; 24])>) -> impl IntoView {
  if crate::kit::is_modern_at_mount() {
    let max = max_cell(&rows);
    return view! {
      <ScrollRegion class="md-heat" aria_label=TextValue::i18n("radio.hour-band-heatmap")>
        <div class="md-heat-head">
          <span class="md-heat-rowlabel">"UTC"</span>
          <div class="md-heat-cells">
            {(0..24)
              .map(|h| {
                view! { <span class="md-heat-tick">{if h % 3 == 0 { h.to_string() } else { String::new() }}</span> }
              })
              .collect_view()}
          </div>
          <span class="md-heat-total"></span>
        </div>
        {rows
          .iter()
          .map(|(band, hours)| {
            let total: u32 = hours.iter().sum();
            view! {
              <div class="md-heat-row">
                <span class="md-heat-rowlabel">{band.clone()}</span>
                <div class="md-heat-cells">
                  {hours
                    .iter()
                    .enumerate()
                    .map(|(h, &c)| {
                      // 无障碍名按当前语言现算（`band` 先克隆：闭包要 `'static`）。
                      let band_text = band.clone();
                      view! {
                        <span
                          class="md-heat-cell"
                          data-level=heat_level(c, max).to_string()
                          tabindex="0"
                          role="img"
                          aria-label=move || {
                            tp(
                              "common.00-utc-records",
                              c,
                              &[&band_text, &h.to_string(), &c.to_string()],
                            )
                          }
                        ></span>
                      }
                    })
                    .collect_view()}
                </div>
                <span class="md-heat-total">{total}</span>
              </div>
            }
          })
          .collect_view()}
      </ScrollRegion>
    }
    .into_any();
  }
  let max = max_cell(&rows);
  view! {
    <div class="space-y-1.5">
      <div class="flex items-center gap-1">
        <span class="w-12 shrink-0 text-right text-xs text-muted-foreground">"UTC"</span>
        <div class="flex flex-1 gap-px">
          {(0..24)
            .map(|h| {
              view! {
                <div class="min-w-0 flex-1 text-center text-xs leading-none text-muted-foreground">
                  {if h % 3 == 0 { h.to_string() } else { String::new() }}
                </div>
              }
            })
            .collect_view()}
        </div>
      </div>
      {rows
        .into_iter()
        .map(|(band, hours)| {
          let total: u32 = hours.iter().sum();
          view! {
            <div class="flex items-center gap-1">
              <span class="w-12 shrink-0 text-right text-xs text-muted-foreground">{band.clone()}</span>
              <div class="flex flex-1 gap-px">
                {hours
                  .iter()
                  .enumerate()
                  .map(|(h, &c)| {
                    let label =
                      tp("common.00-utc-records", c, &[&(band).to_string(), &(h).to_string(), &(c).to_string()]);
                    view! {
                      // 数值不能只挂在 hover 气泡上：格子补 `tabindex` + `aria-label`，
                      // 键盘与读屏也能拿到「这个波段这个时段答了多少题」。
                      <Tooltip class="flex-1" label=label.clone()>
                        <div
                          class=format!(
                            "h-5 w-full {} outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-ring",
                            cell_class(c, max)
                          )
                          tabindex="0"
                          role="img"
                          aria-label=label
                        ></div>
                      </Tooltip>
                    }
                  })
                  .collect_view()}
              </div>
              <span class="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {total}
              </span>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
  .into_any()
}
