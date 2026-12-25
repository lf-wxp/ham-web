//! 01 馈线册的一行：编号 / 型号 / 阻抗 chip / 线型 + 说明，右侧是损耗条或速度因子。
//!
//! 型号与说明经 `kt_tracked` 走知识库词典；右侧读数只复述说明句里的 14 MHz 数值
//! 或速度因子，75Ω 同轴与梯形线不补损耗数字；源数据缺数值时以「—」兜底。

use ham_web_core::feedline::{FEEDLINES, FeedlineGroup, feedline_bench_row, feedline_number};
use leptos::prelude::*;

use super::{
  group_meta, index_no, kind_key, loss_bar_width, loss_readout_text, velocity_readout_text,
  vf_label_key,
};
use crate::data::kt_tracked;
use crate::i18n::{decimal_comma, t};

#[component]
pub(super) fn FlLineRow(index: usize) -> impl IntoView {
  let Some(&(name, z0, desc)) = FEEDLINES.get(index) else {
    return ().into_any();
  };
  let Some(row) = feedline_bench_row(index) else {
    return ().into_any();
  };
  let tone = group_meta(row.group).tone;
  let no = index_no(index);
  let kind = kind_key(row.kind);

  let read = match row.group {
    FeedlineGroup::Coax50 => match row.loss_db_per_100m {
      Some(db) => view! {
        <div class="md-fl-line-read">
          <div class="md-fl-line-read-top">
            <span>{move || t("knowledge.fl-read-loss-14")}</span>
            <b class="md-mono">
              {move || loss_readout_text(db)}
              " "
              <i>"dB/100m"</i>
            </b>
          </div>
          <div class="md-fl-rail" aria-hidden="true">
            <i style:width=loss_bar_width(db)></i>
          </div>
          <div class="md-fl-rail-scale md-mono" aria-hidden="true">
            <span>"0"</span>
            <span>"12"</span>
          </div>
        </div>
      }
      .into_any(),
      None => view! {
        <div class="md-fl-line-read">
          <div class="md-fl-line-read-top">
            <span>{move || t("knowledge.fl-read-loss-14")}</span>
            <b class="md-mono">"—"</b>
          </div>
        </div>
      }
      .into_any(),
    },
    FeedlineGroup::Coax75 => {
      let rows = row
        .velocity_rows
        .iter()
        .map(|vf| {
          let label_key = vf_label_key(vf.label);
          let value = vf.value;
          view! {
            <span>
              <i>{move || t(label_key)}</i>
              <b class="md-mono">{move || feedline_number(value, decimal_comma())}</b>
            </span>
          }
        })
        .collect_view();
      view! {
        <div class="md-fl-line-read">
          <div class="md-fl-line-read-top">
            <span>{move || t("tools.nec-line-vf")}</span>
            <b class="md-mono">{move || velocity_readout_text(row.velocity_rows)}</b>
          </div>
          <div class="md-fl-vf">{rows}</div>
        </div>
      }
      .into_any()
    }
    FeedlineGroup::Balanced => {
      let rows = row
        .velocity_rows
        .iter()
        .map(|vf| {
          let label_key = vf_label_key(vf.label);
          let value = vf.value;
          view! {
            <span>
              <i>{move || t(label_key)}</i>
              <b class="md-mono">{move || feedline_number(value, decimal_comma())}</b>
            </span>
          }
        })
        .collect_view();
      let low_loss = move || {
        if row.very_low_loss {
          t("knowledge.fl-loss-very-low")
        } else {
          "—".to_owned()
        }
      };
      view! {
        <div class="md-fl-line-read">
          <div class="md-fl-line-read-top">
            <span>{move || t("tools.nec-r-loss")}</span>
            <b class="md-mono">{low_loss}</b>
          </div>
          <div class="md-fl-vf">{rows}</div>
        </div>
      }
      .into_any()
    }
  };

  view! {
    <li class="md-fl-line" data-tone=tone>
      <div class="md-fl-line-main">
        <div class="md-fl-line-top">
          <span class="md-fl-line-no md-mono">{no}</span>
          <b class="md-fl-line-name md-mono">{move || kt_tracked(name)}</b>
          <span class="md-fl-line-z md-mono">{move || kt_tracked(z0)}</span>
          <span class="md-fl-line-kind">{move || t(kind)}</span>
        </div>
        <p>{move || kt_tracked(desc)}</p>
      </div>
      {read}
    </li>
  }
  .into_any()
}
