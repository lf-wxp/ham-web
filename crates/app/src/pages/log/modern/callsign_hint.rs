//! 呼号提示（设计板录入表单里的「呼号提示」小块）：DXCC 实体、距离 / 方位、
//! 「新 DXCC / 该实体新波段 / 重复」三枚旗标与已通联次数。
//!
//! 派生全在 `ham-web-core`（`logbook::call_hint` / `path_to`、`dxcc::lookup`），
//! 这里只负责排版。

use ham_web_core::logbook::{call_hint, path_to};
use leptos::prelude::*;

use crate::i18n::{localized_name, t, tf, tp};
use crate::ui::{Badge, BadgeTone};

use super::super::form_state::LogFormState;
use super::super::log_helpers::compass;
use super::super::{LogEntry, Logbook, StationBook};

#[component]
pub(super) fn ModernCallsignHint(
  form: LogFormState,
  logbook: RwSignal<Logbook>,
  book: RwSignal<StationBook>,
  editing: RwSignal<Option<u64>>,
) -> impl IntoView {
  let hint = Memo::new(move |_| {
    let call = form.callsign.get().trim().to_uppercase();
    if call.len() < 3 {
      return None;
    }
    let draft = LogEntry {
      freq: form.freq.get(),
      band: form.band.get(),
      ..Default::default()
    };
    let (m, skip) = (form.mode.get(), editing.get());
    let h = logbook.with(|lb| call_hint(&lb.entries, &call, &draft.band_label(), &m, skip));
    // 这条记录会用哪个台站的网格算距离：表单里指定的那个，没指定就用当前台站。
    let grid = book.with(|b| b.resolve(form.station_id.get()).gridsquare.clone());
    let path = path_to(&grid, &form.gridsquare.get(), &call);
    Some((h, path))
  });

  view! {
    {move || {
      hint.get()
        .map(|(h, path)| {
          let entity = h.entity.map_or_else(
            || t("log.unknown-dxcc-entity"),
            |e| {
              let name = localized_name(e.name, e.name_en);
              let (cq, itu) = (e.cq.to_string(), e.itu.to_string());
              tf("log.cq-itu", &[&name, e.continent, &cq, &itu])
            },
          );
          let distance = path.map(|p| {
            tf(
              "log.km-bearing",
              &[
                &if p.approximate {
                  t("log.entry-approximate")
                } else {
                  String::new()
                },
                &format!("{:.0}", p.km),
                &format!("{:.0}", p.bearing),
                &t(compass(p.bearing)),
              ],
            )
          });
          view! {
            <div class="md-tile flex flex-wrap items-center gap-2">
              <span class="md-label">{move || t("log.hint-label")}</span>
              <span class="md-mono min-w-0 flex-1 text-sm">
                {entity}
                {distance.map(|d| view! { <span class="text-muted-foreground">" · " {d}</span> })}
              </span>
              <span class="flex shrink-0 flex-wrap items-center gap-1.5">
                {h.new_dxcc
                  .then(|| {
                    view! { <Badge tone=BadgeTone::Accent>{move || t("log.new-dxcc")}</Badge> }
                  })}
                {h.new_band
                  .then(|| {
                    view! {
                      <Badge tone=BadgeTone::Green>{move || t("log.new-band-for-this")}</Badge>
                    }
                  })}
                {h.dupe
                  .then(|| {
                    view! { <Badge>{move || t("log.dupe-already-worked-on")}</Badge> }
                  })}
              </span>
            </div>
            <p class="md-label">
              {match (h.worked, h.last.clone()) {
                (0, _) | (_, None) => t("log.first-qso-with-this"),
                (n, Some(last)) => {
                  tp("log.worked-times-last", n, &[&n.to_string(), &last])
                }
              }}
            </p>
          }
        })
    }}
  }
}
