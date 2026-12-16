//! 当前工位：工位头（组名 / BAY / 档位 / LOCAL / 标题 / 路径 / 说明）+
//! 工位栏（元信息 + 位置尺）+ 计算器主体 + 同组工位。

use leptos::prelude::*;

use super::super::tool_groups::{PAGE_ORDER, group_of, key_of, order_of};
use super::super::tool_registry::{description_key_of, title_key_of};
use super::super::tools_page::{ToolTier, tier_of};
use super::calculator_body::CalculatorBody;
use super::state::ToolsDeckState;
use super::tier_tag::TierTag;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPositionRuler;
use crate::ui::TextValue;

#[component]
pub(super) fn WorkBay(state: ToolsDeckState, id: &'static str) -> impl IntoView {
  let total = PAGE_ORDER.len();
  let index = order_of(id).unwrap_or(1);
  let group = group_of(id);
  let tier = tier_of(id).unwrap_or(ToolTier::A);
  let group_name_key = group.map(|g| g.name).unwrap_or("");
  let title_key = title_key_of(id);
  let desc_key = description_key_of(id);
  let work_path = format!("/tools#{id}");
  let work_label = move || {
    tf(
      "tools.deck-work-label",
      &[&crate::data::core_text_tracked(title_key)],
    )
  };

  let siblings: Vec<&'static str> = group
    .map(|g| {
      g.tools
        .iter()
        .copied()
        .filter(|tool_id| *tool_id != id)
        .collect()
    })
    .unwrap_or_default();
  let sibling_total = group.map(|g| g.tools.len()).unwrap_or(1);
  let show_more = siblings.len() > 5;
  let siblings_view = siblings
    .iter()
    .take(5)
    .map(|sibling| {
      let sibling = *sibling;
      let sib_index = order_of(sibling).unwrap_or(1);
      let sib_title_key = key_of(sibling);
      let sib_tier = tier_of(sibling).map(|tier| tier.code()).unwrap_or("");
      view! {
        <button
          type="button"
          class="md-tools-sib"
          on:click=move |_| state.active.set(sibling)
        >
          <span class="md-tools-sib-no">{format!("{sib_index:02}")}</span>
          {move || crate::data::core_text_tracked(sib_title_key)}
          <i class="md-tools-sib-tier">{sib_tier}</i>
        </button>
      }
    })
    .collect_view();

  view! {
    <section
      id=id
      class="md-tools-work"
      data-tools-work=id
      aria-label=work_label
    >
      <header class="md-tools-work-head">
        <div class="md-tools-work-top">
          <span class="md-tools-crumb">{move || t(group_name_key)}</span>
          <span class="md-tools-work-no">
            {move || format!("{} {:02} / {total}", t("tools.deck-bay"), index)}
          </span>
          <TierTag tier=tier detail=true />
          <span class="md-tools-local">{move || t("tools.deck-local")}</span>
        </div>
        <div class="md-tools-work-title-row">
          <h3 class="md-tools-work-title" aria-live="polite">
            {move || crate::data::core_text_tracked(title_key)}
          </h3>
          <span class="md-tools-work-id">{work_path}</span>
        </div>
        <p class="md-tools-work-desc">
          {move || crate::data::core_text_tracked(desc_key)}
        </p>
      </header>

      <div class="md-tools-work-body">
        <aside class="md-tools-rail">
          <div class="md-tools-bank-head">
            <span>{move || t("tools.deck-work-rail")}</span>
            <span>{format!("{index:02} / {total}")}</span>
          </div>
          <dl class="md-tools-rail-meta">
            <div class="md-tools-rail-row">
              <dt class="md-tools-rail-label">{move || t("exam.group")}</dt>
              <dd class="md-tools-rail-value">{move || t(group_name_key)}</dd>
            </div>
            <div class="md-tools-rail-row">
              <dt class="md-tools-rail-label">{move || t("tools.deck-rail-tier")}</dt>
              <dd class="md-tools-rail-value">
                {move || format!("{} · {}", tier.code(), t(tier.short_label_key()))}
              </dd>
            </div>
            <div class="md-tools-rail-row">
              <dt class="md-tools-rail-label">{move || t("tools.deck-rail-kind")}</dt>
              <dd class="md-tools-rail-value">{move || t("tools.deck-local")}</dd>
            </div>
          </dl>
          <p class="md-tools-rail-note">{move || t("tools.deck-rail-note")}</p>
          <ModernPositionRuler
            label=TextValue::i18n("tools.deck-ruler-label")
            total=total
            current=index
          />
        </aside>

        <div class="md-tools-work-main">
          <div class="md-tools-bank-head">
            <span>{move || t("tools.deck-bank-read")}</span>
            <span>{tier.code()}</span>
          </div>
          <CalculatorBody id=id />
        </div>
      </div>

      {(!siblings.is_empty())
        .then(|| {
          view! {
            <footer class="md-tools-work-foot">
              <span class="md-tools-foot-label">{move || t("tools.deck-sibs")}</span>
              <div class="md-tools-sibs">
                {siblings_view}
                {show_more
                  .then(|| {
                    view! {
                      <span class="md-tools-sib-more">
                        {move || tf("tools.deck-sib-count", &[&sibling_total.to_string()])}
                      </span>
                    }
                  })}
              </div>
            </footer>
          }
        })}
    </section>
  }
}
