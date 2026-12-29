//! 实测台账的一行：机型（系列色点 + 品牌型号 + 录入日期）/ 四项输入 / 清空。
//!
//! 整行**不订阅 `measurements`**：落库会通知订阅者，整块重建会连输入框与焦点一起换掉
//! —— 快速连打时后面的字符就丢了（e2e 的 `pressSequentially` 钉的就是这条）。输入框的
//! 值由草稿信号驱动，只有日期那一行自己订阅存储。

use ham_web_core::gear::Gear;
use ham_web_core::gear_user::UserField;
use leptos::prelude::*;

use super::full_name;
use super::ledger_field::GearLedgerField;
use super::state::GearState;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn GearLedgerRow(gear: &'static Gear, color: usize) -> impl IntoView {
  let state = GearState::use_state();
  let id = gear.id;
  let fields = UserField::ALL
    .iter()
    .map(|field| view! { <GearLedgerField gear=gear field=*field /> })
    .collect_view();

  view! {
    <div class="md-gear-ledger-row" data-series=color.to_string() role="row">
      <div class="md-gear-ledger-model" role="rowheader">
        <div class="md-gear-ledger-name">
          <i class="md-gear-dot" aria-hidden="true"></i>
          <b>{gear.brand}</b>
          <span>{gear.model}</span>
        </div>
        <i class="md-gear-ledger-date md-mono">
          {move || {
            let on = state
              .measurements
              .get()
              .get(id)
              .map(|m| m.measured_on.clone())
              .unwrap_or_default();
            tf("knowledge.measured-on", &[if on.is_empty() { "—" } else { &on }])
          }}
        </i>
      </div>
      {fields}
      <div class="md-gear-ledger-act" role="cell">
        <Button
          variant=Variant::Ghost
          size=Size::Sm
          class="md-gear-clear"
          aria_label=Signal::derive(move || format!("{} {}", full_name(gear), t("exam.clear")))
          on_click=Callback::new(move |_| state.clear_measure(id))
        >
          {move || t("exam.clear")}
        </Button>
      </div>
    </div>
  }
}
