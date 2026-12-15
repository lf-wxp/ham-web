//! 现代风首屏：值机标签 + 大字号主张 + 可交互的传播模拟。
//!
//! 版式对齐设计板（`docs/design/modern/s9/src/pages/home.js`）：左栏按「标签 → 主张 → 导语 →
//! 主次操作 → 状态灯 → 操作员经验条 → 传播图例 → BAND 题库行」纵排；右侧是可调的传播路径示意。
//! 题库类别与版本选择器收在左栏底部 BAND 行 —— 与像素首页同一套控件，不再额外占一张卡。
//!
//! 主视觉是纯 SVG（随主题变色、无位图资产、无网络请求）；首屏不随滚动做视差位移。

use ham_web_core::Bank;
use ham_web_core::propagation::{LabParams, simulate};
use leptos::prelude::*;

use crate::components::bank_selector::QuestionBankSelector;
use crate::components::common::Deferred;
use crate::i18n::{bank_class, t};
use crate::kit_modern::{LedKind, ModernLed};
use crate::pages::bank_href;
use crate::ui::{ButtonLink, Variant};

use super::hero_operator::HeroOperator;
use super::lab_readout::LabReadout;
use super::propagation_lab::PropagationLab;

#[component]
pub fn ModernHero(
  version: RwSignal<Option<String>>,
  bank: RwSignal<Bank>,
  /// 题库可用性检查进行中：选择器整体禁用，避免选到半截状态；CTA 不置灰，
  /// 点击由 `on_navigate` 守卫拦截（`ButtonLink` 没有 `disabled` 语义）。
  #[prop(into)]
  disabled: Signal<bool>,
  /// 题库不可用时的拦截器（由 `ModernHome` 提供，与像素首页同一套口径）。
  on_navigate: Callback<web_sys::MouseEvent>,
) -> impl IntoView {
  // 传播模拟的状态提到首屏：左侧读数条与右侧插画共用同一份选择。
  let lab = LabParams::default();
  let lab_freq = RwSignal::new(lab.freq_index);
  let lab_power = RwSignal::new(lab.power_kw);
  let lab_height = RwSignal::new(lab.height_m);
  let lab_night = RwSignal::new(lab.night);
  let lab_reading = Memo::new(move |_| {
    simulate(LabParams {
      freq_index: lab_freq.get(),
      power_kw: lab_power.get(),
      height_m: lab_height.get(),
      night: lab_night.get(),
    })
  });

  let custom_href = move || {
    format!(
      "{}&mode=custom",
      bank_href("/exam", version.get().as_deref(), bank.get())
    )
  };

  view! {
    // `data-pause-offscreen`：滚出视口时暂停极光、电波这些循环动画。
    <section class="md-hero-band md-home-hero" data-pause-offscreen="">
      <div class="md-shell">
        <div class="md-home-hero-grid">
          <div class="md-home-copy">
            <div class="md-home-kicker">
              <span class="md-label">
                {move || format!("{} · {}", t("home.hero-kicker"), bank_class(bank.get().as_str()))}
              </span>
            </div>

            <h1 class="md-home-title">
              <span>{move || t("home.hero-title-a")}</span>
              <span>
                {move || t("home.hero-title-b")}
                <em>{move || t("home.hero-title-em")}</em>
              </span>
            </h1>

            <p class="md-home-lede">{move || t("home.hero-lede")}</p>

            <div class="md-home-cta">
              <ButtonLink
                variant=Variant::Default
                tx=true
                arrow=true
                href=Signal::derive(move || {
                  bank_href("/practice", version.get().as_deref(), bank.get())
                })
                on_click=on_navigate
              >
                {move || t("home.start-practice")}
              </ButtonLink>
              <kbd class="md-home-key" aria-hidden="true">"↵"</kbd>
              <ButtonLink
                variant=Variant::Secondary
                href=Signal::derive(custom_href)
                on_click=on_navigate
              >
                {move || t("exam.custom-paper")}
              </ButtonLink>
            </div>

            <div class="md-home-leds">
              <ModernLed kind=LedKind::Rx>{move || t("home.hero-led-rx")}</ModernLed>
              <ModernLed kind=LedKind::Tx>{move || t("home.hero-led-tx")}</ModernLed>
              <ModernLed kind=LedKind::Info>{move || t("home.hero-led-info")}</ModernLed>
            </div>

            // 平板档把操作员行与图例收进右侧信息栏；桌面 / 手机由 `display: contents`
            // 还原成左栏的直接子项（纵向顺序不变）。
            <div class="md-home-copy-side">
              // 操作员行要读好几份本地存档，不进首帧；占位与真身共用 `--md-home-operator-slot`，
              // 各断点下两行换行高度一致，下一帧填入不再推动下方内容。
              <Deferred min_height="var(--md-home-operator-slot)">
                <HeroOperator />
              </Deferred>

              <div class="md-home-legend">
                <span>
                  <i aria-hidden="true"></i>
                  {move || t("home.prop-legend-ground")}
                </span>
                <span>
                  <i aria-hidden="true"></i>
                  {move || t("home.prop-legend-sky")}
                </span>
                <span>
                  <i aria-hidden="true"></i>
                  {move || t("home.prop-legend-space")}
                </span>
              </div>
            </div>

            <div class="md-home-band">
              <QuestionBankSelector
                selected_version=version
                selected_bank=bank
                disabled=disabled
                compact=true
              />
            </div>
          </div>

          // 传播模拟：标题/状态 → 四列读数 → 场景 → 方式/昼夜 → 三列滑杆 → 参考距离说明。
          <div class="md-home-lab">
            <LabReadout reading=lab_reading power_kw=lab_power />

            <PropagationLab
              freq_index=lab_freq
              power_kw=lab_power
              height_m=lab_height
              night=lab_night
              reading=lab_reading
            />
          </div>
        </div>
        <div class="md-home-rule" aria-hidden="true"></div>
      </div>
    </section>
  }
}
