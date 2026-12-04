//! 现代风练习设置：顺序/随机分段、三个开关、计算变体说明、快捷键速查。
//!
//! 与像素版 `components/practice/practice_settings_dialog.rs` 同一份入参；
//! 开关用共享的 `ui::Switch`（它自己按风格换成现代外观），不再另写 `aria-pressed` 胶囊。

use ham_web_core::practice::PracticeOrder;
use leptos::prelude::*;

use crate::i18n::t;
use crate::shortcuts::SHORTCUT_HELP;

use super::dialog::ModernDialog;
use crate::ui::{Chip, ChipGroup, ChipToggle, Switch};

#[component]
pub fn ModernPracticeSettings(
  open: RwSignal<bool>,
  #[prop(into)] order: Signal<PracticeOrder>,
  on_change_order: Callback<PracticeOrder>,
  #[prop(into)] show_answer: Signal<bool>,
  on_toggle_show_answer: Callback<bool>,
  #[prop(into)] show_explanation: Signal<bool>,
  on_toggle_show_explanation: Callback<bool>,
  #[prop(into)] variants: Signal<bool>,
  on_toggle_variants: Callback<bool>,
  /// 筛选过滤器（只看本类新增 / 只练没做过 / 只练多选）。
  unique_only: RwSignal<bool>,
  unseen_only: RwSignal<bool>,
  multi_only: RwSignal<bool>,
) -> impl IntoView {
  view! {
    <ModernDialog open=open title=Signal::derive(move || t("exam.settings"))>
      <p class="md-muted md-sm">{move || t("exam.order-answer-display-and")}</p>

      <div class="md-setting-row">
        <span class="md-setting-title">{move || t("exam.order-random")}</span>
        <div class="md-chip-row">
          <ChipGroup
            value=Signal::derive(move || order.get().as_str().to_owned())
            on_change=Callback::new(move |v: String| {
              if let Some(o) = PracticeOrder::parse(&v) {
                on_change_order.run(o);
              }
            })
            // radiogroup 需要可访问名称：旁边的标题是独立元素，不自动关联。
            aria_label=Signal::derive(move || t("exam.order-random"))
          >
            <Chip value="sequential">{move || t("exam.sequential")}</Chip>
            <Chip value="random">{move || t("exam.random")}</Chip>
          </ChipGroup>
        </div>
      </div>

      <div class="md-setting-row">
        <span class="md-setting-title">{move || t("exam.show-correct-answer")}</span>
        <Switch
          checked=show_answer
          on_change=on_toggle_show_answer
          aria_label=Signal::derive(move || t("exam.show-correct-answer"))
        />
      </div>

      <div class="md-setting-row">
        <span class="md-setting-title">{move || t("exam.show-explanation")}</span>
        <Switch
          checked=show_explanation
          on_change=on_toggle_show_explanation
          aria_label=Signal::derive(move || t("exam.show-explanation"))
        />
      </div>

      <div class="md-setting-row md-setting-row-stack">
        <div class="flex flex-col gap-1">
          <span class="md-setting-title">{move || t("exam.calc-variants")}</span>
          <span class="md-muted md-sm">{move || t("exam.calc-variants-hint")}</span>
        </div>
        <Switch
          checked=variants
          on_change=on_toggle_variants
          aria_label=Signal::derive(move || t("exam.calc-variants"))
        />
      </div>

      <div class="md-setting-row md-setting-row-stack">
        <span class="md-setting-title">{move || t("learning.rig-filter")}</span>
        <div class="md-chip-row">
          <ChipToggle
            active=Signal::derive(move || unique_only.get())
            on_change=Callback::new(move |v: bool| unique_only.set(v))
          >
            {move || t("exam.new-in-this-class")}
          </ChipToggle>
          <ChipToggle
            active=Signal::derive(move || unseen_only.get())
            on_change=Callback::new(move |v: bool| unseen_only.set(v))
          >
            {move || t("exam.unseen-only")}
          </ChipToggle>
          <ChipToggle
            active=Signal::derive(move || multi_only.get())
            on_change=Callback::new(move |v: bool| multi_only.set(v))
          >
            {move || t("exam.multi-answer-only")}
          </ChipToggle>
        </div>
      </div>

      <div class="md-kbd-list">
        <span class="md-setting-title">{move || t("exam.shortcuts")}</span>
        {SHORTCUT_HELP
          .iter()
          .map(|(keys, desc)| {
            view! {
              <div class="md-kbd-row">
                <kbd class="md-kbd">{(*keys).to_owned()}</kbd>
                <span class="md-muted">{move || t(desc)}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
    </ModernDialog>
  }
}
