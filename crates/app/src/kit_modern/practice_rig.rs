//! 练习页右侧「PRACTICE RIG / 仪器面板」：设计板 `s9/src/pages/practice.js` 右栏的落地。
//!
//! 设计板把右栏画成一台电台仪器（调谐旋钮 / 波段滑块 / S 表 / 频谱），并标注
//! 「示意样本 · 非业务读数」。产品版按同一结构换成**本次练习的真实读数**：
//! 当前分类读数 = 当前题的分类码；旋钮位换成连对数；滑块位换成题序刻度；
//! 三颗 LED 跟着判分态亮；S 表 = 本次正确率；频谱 = 10 个一级分类的会话正确率，
//! 当前题所属分类带橙描边（设计板的「锁定」柱）。SCAN 打开跳题搜索（真实功能）。
//!
//! 与像素风的 `pages/practice/rig_panel.rs` 是两份视图、同一批数据信号。

use std::collections::HashMap;

use ham_web_core::Bank;
use ham_web_core::categories::TOP_CATEGORIES;
use ham_web_core::exam::ExamRule;
use ham_web_core::rig_panel::{S_SEGMENTS, pass_ratio, s_reading, s_units};
use leptos::prelude::*;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

use super::ModernRigTuner;
use super::led::LedKind;
use super::{MIcon, ModernIcon, ModernLed, ModernReadout, SMeter};

/// 频谱柱底的三字母代码（与首页知识频谱同一组词条）。
fn spectrum_code(index: usize) -> String {
  match index {
    0 => t("home.spectrum-code-1"),
    1 => t("home.spectrum-code-2"),
    2 => t("home.spectrum-code-3"),
    3 => t("home.spectrum-code-4"),
    4 => t("home.spectrum-code-5"),
    5 => t("home.spectrum-code-6"),
    6 => t("home.spectrum-code-7"),
    7 => t("home.spectrum-code-8"),
    8 => t("home.spectrum-code-9"),
    _ => t("home.spectrum-code-10"),
  }
}

#[component]
pub fn ModernPracticeRig(
  /// 当前题的二级分类码（如「1.1.1」）：当前分类读数。
  #[prop(into)]
  category_code: Signal<Option<String>>,
  /// 当前题的一级分类 key：频谱里高亮的那根柱。
  #[prop(into)]
  category_top: Signal<Option<String>>,
  /// 当前题判分：`None` 未判、`Some(true)` 判对、`Some(false)` 判错 —— 三颗 LED。
  #[prop(into)]
  verdict: Signal<Option<bool>>,
  /// 当前题序与总数：调谐台（旋钮 + 滑块）的读数。
  #[prop(into)]
  index: Signal<usize>,
  #[prop(into)] total: Signal<usize>,
  /// 调谐台跳题（拖动 / 滚轮 / 方向键）。
  on_jump: Callback<usize>,
  /// 会话统计：S 表（正确率）与频谱（分类分布）的数据源。
  #[prop(into)]
  session_answered: Signal<u32>,
  #[prop(into)] session_correct: Signal<u32>,
  #[prop(into)] session_cat: Signal<HashMap<String, (u32, u32)>>,
  #[prop(into)] bank: Signal<Bank>,
  /// SCAN · 重新搜索：打开跳题搜索弹层。
  on_scan: Callback<()>,
  /// 练习设置（顺序 / 显示答案 / 解析 / 筛选）：入口放在 SCAN 同行，面板本体与设计板一致。
  on_open_settings: Callback<()>,
) -> impl IntoView {
  // S 表与频谱共用「合格线」口径（与首页知识频谱同一条 `s_units`）。
  // 读 `bank` 而不是挂载时取一次：题库切换时即便面板没重挂，合格线也跟着走。
  let pass = move || pass_ratio(&ExamRule::of(bank.get()));
  let meter_units = move || {
    let answered = session_answered.get();
    (answered > 0).then(|| {
      s_units(
        f64::from(session_correct.get()) / f64::from(answered),
        pass(),
      )
    })
  };
  // 一个分类至少作答一次才有读数；没答过的是 8% 的空柱，不假装有信号。
  let cat_units = move |key: &str| -> Option<u8> {
    session_cat
      .with(|m| m.get(key).copied())
      .and_then(|(answered, correct)| {
        (answered > 0).then(|| s_units(f64::from(correct) / f64::from(answered), pass()))
      })
  };
  // 判分三态：接收中（未判）/ 已锁定（判对）/ 告警（判错）。
  let locked = move || verdict.get() == Some(true);
  let warned = move || verdict.get() == Some(false);
  // 当前分类读数：设计板 seven「FRQ 03」的形态 —— 一级分类三字母码 + 二级分类码
  // （真实数据：`REG 1.1.1`）；没有分类码的题（计算变体）给占位符。
  let cat_text = move || {
    let Some(code) = category_code.get() else {
      return "—".to_owned();
    };
    let top = category_top
      .get()
      .and_then(|k| TOP_CATEGORIES.iter().position(|c| c.key == k))
      .map(spectrum_code);
    top.map_or_else(|| code.clone(), |t| format!("{t} {code}"))
  };

  view! {
    <section class="md-practice-rig" aria-label=move || t("learning.rig-panel-title")>
      <div class="md-practice-rig-head">
        <span class="md-rig-title">{move || t("learning.rig-panel-title")}</span>
        <span class="md-label">{move || t("learning.rig-meta")}</span>
      </div>
      <div class="md-practice-rig-body">
        <div class="md-practice-rig-spread">
          <span class="md-label">{move || t("learning.rig-category")}</span>
          <ModernReadout text=Signal::derive(cat_text) />
        </div>

        // 调谐台：设计板的旋钮 + 滑块（TUNE 读数），调的是题序（真实数据）：
        // 拖动 / 滚轮 / ←→ 即跳题。滑块由共享 `ui::Slider` 渲染（现代风 = 设计板 `s9-slider`）。
        <ModernRigTuner index=index total=total on_jump=on_jump />

        <div class="md-rule" role="separator"></div>


        <div class="md-rig-leds">
          {move || {
            if locked() {
              view! { <ModernLed kind=LedKind::Tx>{move || t("learning.rig-led-lock")}</ModernLed> }
            } else {
              // 「RX 接收中」与首页首屏共用同一条词条（反向索引要求中文唯一）。
              view! { <ModernLed kind=LedKind::Rx>{move || t("home.hero-led-rx")}</ModernLed> }
            }
          }}
          <ModernLed kind=LedKind::Tx on=Signal::derive(warned)>
            {move || t("learning.rig-led-warn")}
          </ModernLed>
          <ModernLed kind=LedKind::Info>{move || t("learning.rig-led-info")}</ModernLed>
        </div>

        <div class="md-rig-meter">
          <span class="md-label">{move || t("learning.rig-meter")}</span>
          <SMeter
            units=Signal::derive(meter_units)
            label=Signal::derive(move || t("learning.session-accuracy-label"))
            pass_label=Signal::derive(move || t("home.readiness-kicker"))
          />
          {move || {
            meter_units()
              .map(|units| {
                tf("home.s-gap", &[&9_u32.saturating_sub(u32::from(units.min(9))).to_string()])
              })
              .map(|text| view! { <p class="md-practice-rig-note">{text}</p> })
          }}
        </div>

        <div>
          <ul class="md-ks" role="list">
            {TOP_CATEGORIES
              .iter()
              .enumerate()
              .map(|(i, c)| {
                let key = c.key;
                let units = Signal::derive(move || cat_units(key));
                let focus = Signal::derive(move || {
                  category_top.get().as_deref() == Some(key)
                });
                let height = move || {
                  units.get().map_or(8.0, |u| {
                    8.0 + f64::from(u.min(S_SEGMENTS)) / f64::from(S_SEGMENTS) * 88.0
                  })
                };
                view! {
                  <li>
                    <div
                      class="md-ks-bar-wrap"
                      data-focus=move || focus.get().then_some("1")
                      data-empty=move || units.get().is_none().then_some("1")
                    >
                      <span class="md-ks-bar" style=move || format!("height: {:.1}%", height())></span>
                      <span class="md-ks-label" aria-hidden="true">{spectrum_code(i)}</span>
                      <span class="sr-only">
                        {move || {
                          let reading = units
                            .get()
                            .map_or_else(|| t("learning.rig-cat-unanswered"), s_reading);
                          format!("{} · {reading}", core_text_tracked(c.name))
                        }}
                      </span>
                    </div>
                  </li>
                }
              })
              .collect_view()}
          </ul>
          <div class="md-ks-axis">
            <span class="md-ks-label">{move || t("home.spectrum-code-1")}</span>
            <span class="md-ks-legend">{move || t("home.knowledge-spectrum-legend")}</span>
            <span class="md-ks-label">{move || t("home.spectrum-code-10")}</span>
          </div>
        </div>

        <p class="md-practice-rig-note">{move || t("learning.rig-note")}</p>

        <div class="md-rig-actions">
          <Button
            variant=Variant::Outline
            size=Size::Compact
            on_click=Callback::new(move |_| on_scan.run(()))
          >
            {move || t("learning.rig-scan")}
            <ModernIcon kind=MIcon::Search />
          </Button>
          <button
            type="button"
            class="md-icon-btn md-icon-btn-xs"
            aria-label=move || t("exam.settings")
            on:click=move |_| on_open_settings.run(())
          >
            // 不用 `Settings`：顶栏「通用设置」已经是这个图标；页内设置是「调参数」，用 `Sliders`。
            <ModernIcon kind=MIcon::Sliders />
          </button>
        </div>
      </div>
    </section>
  }
}
