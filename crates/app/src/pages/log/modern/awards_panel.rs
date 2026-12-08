//! 奖状进度面板（设计板「奖状进度 / AWARDS」）：已通联 / 已确认两种口径、七张奖状的
//! 进度条、冲刺建议与 DXCC 申请记录表。
//!
//! 进度来自 `LogStore::derived.awards`（会话级缓存，日志变了才重算）；「通联 / 目标」
//! 的目标值与像素实现共用 `award_progress` 里的常量，不在这里另写一套。

use ham_web_core::award_progress::{
  AwardProgress, CONTINENTS, DXCC_TARGET, IOTA_TARGET, Progress, WAS_TARGET, WAZ_TARGET,
  WPX_TARGET, award_gaps, vucc_target,
};
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::ModernTableBlock;
use crate::ui::{BarMeter, Button, RadioGroup, RadioGroupItem, Size, TableCell, TableRow, Variant};

use super::super::awards_panel::DxccApplyBody;
use super::super::use_log_store;

/// 某一口径下的完成数。
fn count<T: Ord>(p: &Progress<T>, confirmed: bool) -> usize {
  if confirmed {
    p.confirmed.len()
  } else {
    p.worked.len()
  }
}

/// 七张奖状的 `(名称, 完成数, 目标)`（设计板固定的清单）。
fn award_rows(p: &AwardProgress, confirmed: bool) -> Vec<(&'static str, usize, usize)> {
  vec![
    ("DXCC", count(&p.dxcc, confirmed), DXCC_TARGET),
    ("WAZ", count(&p.waz, confirmed), WAZ_TARGET),
    ("WAC", count(&p.wac, confirmed), CONTINENTS.len()),
    (
      "VUCC 6m",
      p.vucc.get("6m").map_or(0, |x| count(x, confirmed)),
      vucc_target("6m").unwrap_or(100),
    ),
    ("WPX", count(&p.wpx, confirmed), WPX_TARGET),
    ("WAS", count(&p.was, confirmed), WAS_TARGET),
    ("IOTA", count(&p.iota, confirmed), IOTA_TARGET),
  ]
}

#[component]
pub(super) fn ModernAwardsPanel() -> impl IntoView {
  let store = use_log_store();
  let awards = store.derived.awards;
  let dxcc_sheet = store.derived.dxcc_sheet;
  let confirmed = RwSignal::new(false);
  let apply_open = RwSignal::new(false);

  view! {
    <section id="awards" class="md-panel md-panel-flush scroll-mt-24">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.awards-panel-title")}</h2>
        <span class="md-card-meta md-label">{move || t("log.awards-panel-meta")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <RadioGroup
            value=Signal::derive(move || {
              if confirmed.get() { "confirmed" } else { "worked" }.to_owned()
            })
            on_change=Callback::new(move |v: String| confirmed.set(v == "confirmed"))
            aria_label=Signal::derive(move || t("log.award-progress"))
            class="flex items-center gap-4"
          >
            <label class=format!("{} text-sm", crate::kit::check_row_class())>
              <RadioGroupItem value="worked" />
              {move || t("log.worked")}
            </label>
            <label class=format!("{} text-sm", crate::kit::check_row_class())>
              <RadioGroupItem value="confirmed" />
              {move || t("log.confirmed-qsl")}
            </label>
          </RadioGroup>
          <span class="md-label">{move || t("log.scope-follows")}</span>
        </div>

        {move || {
          let c = confirmed.get();
          let rows = awards.with(|p| award_rows(p, c));
          let gaps = awards.with(|p| award_gaps(p, c));
          let body = rows
            .into_iter()
            .map(|(name, done, target)| {
              let percent = if target == 0 {
                100.0
              } else {
                (done.min(target) as f64 / target as f64) * 100.0
              };
              view! {
                <TableRow>
                  <TableCell class="whitespace-nowrap">{name}</TableCell>
                  <TableCell class="w-[45%]">
                    <BarMeter value=Signal::stored(percent) color="var(--md-blue)" />
                  </TableCell>
                  <TableCell numeric=true>{format!("{done} / {target}")}</TableCell>
                </TableRow>
              }
            })
            .collect_view();
          let gap_line = gaps
            .iter()
            .take(3)
            .map(|g| tf("log.needs-more", &[g.label, &g.remaining().to_string()]))
            .collect::<Vec<_>>()
            .join(" · ");
          // 全部达标时没有缺口可列：整块「冲刺建议」不画，免得留下一个只有标题的空卡。
          let sprint = (!gap_line.is_empty())
            .then(|| {
              view! {
                <div class="md-tile flex flex-col gap-1">
                  <span class="md-label">{move || t("log.sprint-suggestions")}</span>
                  <div>
                    {gap_line}
                    <span class="text-muted-foreground">
                      " · " {move || t("log.closer-to-the-goal")}
                    </span>
                  </div>
                </div>
              }
            });
          view! {
            <ModernTableBlock
              label=Signal::derive(move || t("log.award-progress"))
              middle=true
              headers=vec!["log.col-award", "exam.progress", "log.col-worked-target"]
            >
              {body}
            </ModernTableBlock>
            {sprint}
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="md-muted md-sm min-w-0 flex-1">{move || t("log.records-without-a-cq")}</p>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                aria_expanded=Signal::derive(move || apply_open.get())
                aria_controls="dxcc-apply-body"
                on_click=Callback::new(move |_| apply_open.update(|v| *v = !*v))
              >
                {move || {
                  let n = dxcc_sheet.with(|rows| rows.len());
                  tp("log.apply-sheet", n, &[&n.to_string()])
                }}
              </Button>
            </div>
          }
        }}
      </div>
      <DxccApplyBody sheet=dxcc_sheet open=apply_open class="px-3.5 pb-3.5" />
    </section>
  }
}
