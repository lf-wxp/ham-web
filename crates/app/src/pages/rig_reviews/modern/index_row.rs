//! 00 索引的一行：编号 / 品牌型号 / 档位 · 频段 / 实测状态 / 数据时间 / 结论 / 定位。

use ham_web_core::gear;
use ham_web_core::gear_rx;
use ham_web_core::rig_reviews::RIG_REVIEWS;
use leptos::prelude::*;

use super::jump_button::RvwJumpButton;
use super::labels::{index_state_text, jump_dossier_aria};
use super::{dossier_id, review_no};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn RvwIndexRow(
  index: usize,
  gear: &'static gear::Gear,
  on_jump: Callback<String, bool>,
) -> impl IntoView {
  let review = &RIG_REVIEWS[index];
  let measured = gear_rx::for_gear(review.rig_id).is_some();
  let tone = if measured { "blue" } else { "gold" };
  let brand = gear.brand;
  let model = gear.model;

  view! {
    <div class="md-rvw-idx-row" role="listitem" data-tone=tone>
      <span class="md-rvw-idx-no md-mono" aria-hidden="true">
        {review_no(index)}
      </span>
      <div class="md-rvw-idx-name">
        <b>{format!("{brand} {model}")}</b>
        <span>
          {move || format!("{} · {}", kt_tracked(gear.tier), kt_tracked(gear.bands))}
        </span>
      </div>
      <span
        class="md-rvw-idx-state"
        data-on=if measured { "1" } else { "0" }
      >
        <i aria-hidden="true"></i>
        {move || index_state_text(measured)}
      </span>
      <span class="md-rvw-idx-date md-mono">{review.conditions.when}</span>
      <p class="md-rvw-idx-concl">{move || kt_tracked(review.conclusion)}</p>
      <RvwJumpButton
        target=dossier_id(review.rig_id)
        class="md-rvw-jump"
        aria_label=Signal::derive(move || jump_dossier_aria(brand, model))
        on_jump=on_jump
      >
        <span>{move || t("log.locate")}</span>
        <ModernIcon
          kind=MIcon::ChevronRight
          class=Signal::derive(move || String::from("md-rvw-jump-ico"))
        />
      </RvwJumpButton>
    </div>
  }
}
