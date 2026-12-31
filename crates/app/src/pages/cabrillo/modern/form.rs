//! 生成器左栏：4 个输入（本台呼号 / 竞赛 / 操作员 / 本台网格）、竞赛参数 chip、
//! 来源块（通联计数 + 竞赛录入出口）、生成 / 下载与常驻说明。
//!
//! 呼号与网格输入转大写并保留大写显示；改输入不自动重生成，换竞赛由生成器清空输出；
//! 下载在未生成时禁用，按钮用 `aria-describedby` 指向常驻说明（写明原因与文件名）。

use ham_web_core::contest::{CONTESTS, contest};
use leptos::prelude::*;

use super::generator::Generator;
use super::labels::{action_note_text, contest_mode_text, exchange_text, scoring_text};
use crate::i18n::{t, tf, tp_around};
use crate::ui::{Button, Field, Input, SelectOption, SimpleSelect, Size, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn CbForm(state: Generator) -> impl IntoView {
  let Generator {
    callsign,
    operator,
    grid,
    contest_id,
    generated,
    tagged_count,
    ..
  } = state;
  let callsign_id = unique_id("cabrillo-callsign");
  let operator_id = unique_id("cabrillo-operator");
  let grid_id = unique_id("cabrillo-grid");
  let contest_dom_id = unique_id("cabrillo-contest");
  let note_id = unique_id("cabrillo-action-note");

  let contest_options: Vec<SelectOption> = CONTESTS
    .iter()
    .map(|c| {
      SelectOption::new(
        c.id,
        Signal::derive(move || crate::data::core_text_tracked(c.name)),
      )
    })
    .collect();

  // 竞赛参数 chip：模式 / 交换 / 系数规则都取 `ContestDef` 既有字段。
  let meta_chips = move || {
    let def = contest(&contest_id.get()).unwrap_or(&CONTESTS[0]);
    let mode = contest_mode_text(def);
    let exchange = tf(
      "knowledge.cb-meta-exchange",
      &[&exchange_text(def.sent), &exchange_text(def.rcvd)],
    );
    let scoring = tf("knowledge.cb-meta-scoring", &[&scoring_text(def.scoring)]);
    view! {
      <span class="md-cb-metachip" data-tone="blue">{mode}</span>
      <span class="md-cb-metachip">{exchange}</span>
      <span class="md-cb-metachip">{scoring}</span>
    }
  };

  view! {
    <div class="md-cb-form">
      <div class="md-cb-form-head">
        <span class="md-cb-form-no md-mono">"INPUT / 01"</span>
        <span class="md-cb-form-note">{move || t("knowledge.cb-form-note")}</span>
      </div>

      <div class="md-cb-fields">
        <Field label=Signal::derive(move || t("log.station-callsign")) r#for=callsign_id.clone()>
          <Input
            id=callsign_id
            value=callsign
            on_change=Callback::new(move |v: String| callsign.set(v.to_uppercase()))
            placeholder="BG4ABC"
            autocomplete="off"
            spellcheck="false"
            class="uppercase"
          />
        </Field>
        <Field label=Signal::derive(move || t("contest.contest")) r#for=contest_dom_id.clone()>
          <SimpleSelect
            id=contest_dom_id
            value=contest_id
            on_change=Callback::new(move |id| state.select(id))
            options=contest_options
            clearable=false
            aria_label=Signal::derive(move || t("contest.contest"))
          />
        </Field>
        <Field label=Signal::derive(move || t("log.operator")) r#for=operator_id.clone()>
          <Input
            id=operator_id
            value=operator
            on_change=Callback::new(move |v: String| operator.set(v))
            placeholder="BG4ABC"
            autocomplete="off"
            spellcheck="false"
          />
        </Field>
        <Field label=Signal::derive(move || t("log.station-grid")) r#for=grid_id.clone()>
          <Input
            id=grid_id
            value=grid
            on_change=Callback::new(move |v: String| grid.set(v.to_uppercase()))
            placeholder="PM01"
            autocomplete="off"
            spellcheck="false"
            class="uppercase"
          />
        </Field>
      </div>

      <div class="md-cb-contest-meta">{meta_chips}</div>

      <div class="md-cb-source">
        <div class="md-cb-source-row">
          <span class="md-cb-source-label md-label">"SOURCE"</span>
          <span class="md-cb-source-text">
            {move || {
              let n = tagged_count.get();
              let (before, after) = tp_around("log.qsos-tagged-with-this", n);
              view! {
                {before}
                <b class="md-mono">{n}</b>
                {after}
              }
            }}
          </span>
        </div>
        <a class="md-link md-cb-source-link" href="/contest-log">
          {move || t("knowledge.cb-source-link")}
        </a>
      </div>

      <div class="md-cb-actions">
        <Button
          variant=Variant::Default
          size=Size::Default
          on_click=Callback::new(move |_| state.generate())
        >
          {move || t("log.generate-cabrillo")}
        </Button>
        <Button
          variant=Variant::Outline
          size=Size::Default
          disabled=Signal::derive(move || generated.with(Option::is_none))
          aria_describedby=note_id.clone()
          on_click=Callback::new(move |_| state.download())
        >
          {move || t("log.download-cbr")}
        </Button>
      </div>
      <p class="md-cb-action-note" id=note_id>
        {move || {
          let ready = generated.with(Option::is_some);
          action_note_text(&contest_id.get(), ready)
        }}
      </p>
    </div>
  }
}
