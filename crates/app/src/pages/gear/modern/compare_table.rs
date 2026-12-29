//! 03 对比台的参数对比表：12 行按三组（器材库 / 接收机实测 / 结论与点评）排列。
//!
//! 列序 = 对比顺序（`state.models`）；每行最好的一格带 `BEST` 标（`gear_score::best_indices`）；
//! 原表未收录的格写「未收录」，不补数字。表格走共享 `ui::Table`（自带滚动容器与键盘可达：
//! 溢出时才进 Tab 序并带 `role="region"`），窄屏时在自身滚动框内横向滚动、首列固定。

use ham_web_core::gear::Gear;
use ham_web_core::gear_rx;
use ham_web_core::gear_score::{self, Axis, Preset, Score};
use ham_web_core::gear_user::UserMeasurements;
use leptos::prelude::*;

use super::state::GearState;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TextValue};

/// 对比表的一行（行标题、各机型取值、该行最好的下标）。
struct RowSpec {
  label: String,
  values: Vec<String>,
  best: Vec<usize>,
}

/// 某条实测轴的一行：值取有效值（原表 + 用户实测），最好按归一化后的值判。
fn axis_row(axis: Axis, label: String, models: &[&'static Gear], ms: &UserMeasurements) -> RowSpec {
  let normalized: Vec<Option<f64>> = models
    .iter()
    .map(|g| {
      let rx = gear_score::rx_values(g.id, ms.get(g.id));
      gear_score::value(axis, g, &rx).map(|v| gear_score::normalize(axis, v))
    })
    .collect();
  let best = gear_score::best_indices(&normalized);
  let values = models
    .iter()
    .map(|g| {
      gear_score::axis_display(axis, g, ms.get(g.id)).unwrap_or_else(|| t("knowledge.not-listed"))
    })
    .collect();
  RowSpec {
    label,
    values,
    best,
  }
}

/// 三组 × 12 行（分组只是版式分组，不改写任何字段）。
fn build_groups(
  models: &[&'static Gear],
  preset: &'static Preset,
  ms: &UserMeasurements,
) -> Vec<(String, Vec<RowSpec>)> {
  if models.is_empty() {
    return Vec::new();
  }
  let library = |label: String, f: fn(&Gear) -> &'static str| RowSpec {
    label,
    values: models.iter().map(|g| kt_tracked(f(g))).collect(),
    best: Vec::new(),
  };
  let measured = RowSpec {
    label: t("knowledge.rx-measured"),
    values: models
      .iter()
      .map(|g| {
        gear_rx::for_gear(g.id).map_or_else(|| t("knowledge.not-listed"), |r| r.measured.to_owned())
      })
      .collect(),
    best: Vec::new(),
  };
  let scores: Vec<Score> = models
    .iter()
    .map(|g| gear_score::score(g, &gear_score::rx_values(g.id, ms.get(g.id)), preset))
    .collect();
  let best_score = gear_score::best_indices(
    &scores
      .iter()
      .map(|s| s.points)
      .collect::<Vec<Option<f64>>>(),
  );
  let score_row = RowSpec {
    label: t("knowledge.weighted-score"),
    values: scores
      .iter()
      .map(|s| {
        s.points
          .map_or_else(|| t("knowledge.score-insufficient"), |p| format!("{p:.0}"))
      })
      .collect(),
    best: best_score,
  };

  vec![
    (
      t("knowledge.gear-group-library"),
      vec![
        library(t("knowledge.brand"), |g| g.brand),
        library(t("knowledge.price-tier"), |g| g.tier),
        library(t("knowledge.band"), |g| g.bands),
        library(t("contest.power"), |g| g.power),
        library(t("log.mode"), |g| g.modes),
      ],
    ),
    (
      t("knowledge.gear-group-rx"),
      vec![
        axis_row(Axis::ImdNarrow, t("knowledge.rx-imd-narrow"), models, ms),
        axis_row(Axis::ImdWide, t("knowledge.rx-imd-wide"), models, ms),
        axis_row(Axis::NoiseFloor, t("knowledge.rx-noise-floor"), models, ms),
        measured,
      ],
    ),
    (
      t("knowledge.gear-group-verdict"),
      vec![
        score_row,
        library(t("knowledge.features"), |g| g.highlight),
        library(t("knowledge.comments"), |g| g.note),
      ],
    ),
  ]
}

#[component]
pub(super) fn GearCompareTable() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <Table
      class="md-gear-table"
      wrapper_class="md-gear-tablewrap"
      aria_label=TextValue::i18n("knowledge.gear-table-aria")
    >
      <TableHead>
        <TableRow>
          <TableHeader scope="col">{move || t("knowledge.specs")}</TableHeader>
          {move || {
            state
              .models
              .get()
              .into_iter()
              .enumerate()
              .map(|(i, gear)| {
                view! {
                  <TableHeader scope="col">
                    <span class="md-gear-th">
                      <i class="md-gear-dot" data-series=i.to_string() aria-hidden="true"></i>
                      <span>
                        <b>{gear.brand}</b>
                        <i>{gear.model}</i>
                      </span>
                    </span>
                  </TableHeader>
                }
              })
              .collect_view()
          }}
        </TableRow>
      </TableHead>
      <TableBody>
        {move || {
          let models = state.models.get();
          let preset = state.preset.get();
          let ms = state.measurements.get();
          let groups = build_groups(&models, preset, &ms);
          let span = (models.len() + 1) as u32;
          groups
            .into_iter()
            .map(|(group, rows)| {
              let group_row = view! {
                <TableRow class="md-gear-group">
                  <TableHeader scope="colgroup" colspan=span>
                    {group}
                  </TableHeader>
                </TableRow>
              };
              let row_views = rows
                .into_iter()
                .map(|row| {
                  let best = row.best;
                  view! {
                    <TableRow>
                      <TableHeader scope="row">{row.label}</TableHeader>
                      {row
                        .values
                        .into_iter()
                        .enumerate()
                        .map(|(i, value)| {
                          let is_best = best.contains(&i);
                          let class = if is_best { "md-gear-best" } else { "" };
                          view! {
                            <TableCell class=class>
                              {is_best
                                .then(|| {
                                  view! {
                                    <i class="md-gear-best-tag md-mono">
                                      {move || t("knowledge.gear-best-tag")}
                                    </i>
                                  }
                                })}
                              {value}
                            </TableCell>
                          }
                        })
                        .collect_view()}
                    </TableRow>
                  }
                })
                .collect_view();
              view! {
                {group_row}
                {row_views}
              }
            })
            .collect_view()
        }}
      </TableBody>
    </Table>
  }
}
