//! 吸顶求解条（设计板 `.s9-nec-status`）：模型摘要 + 四态灯 + 6 个关键读数 + 页内跳转。
//!
//! 读数保留上一份结果：`Stale`（输入已改、防抖窗口内）与 `Solving`（后台正在算）
//! 都把旧值留在原位并降透明度，不闪成空白；只有 `Unsolved` 才整排换成「—」。
//! 状态词与灯由 `ModernStateBadge` 承担，文字通道永远在（颜色不是唯一信息）。

use leptos::prelude::*;

use crate::components::common::StickyPanel;
use crate::i18n::t;
use crate::kit_modern::{ModernReadoutRow, ModernStateBadge, ReadoutItem};
use crate::ui::intl::decimal;
use crate::ui::{ButtonLink, Size, Variant};

use super::super::fmt_z;
use super::super::names::{ground_label, material_label, preset_label};
use super::super::nec_page::{NecWorkbench, SolvePhase};
use super::labels::{
  label_eff, label_elev, label_fb, label_gain, label_swr, label_z, state_label, state_tone,
};

/// 页内跳转：拦下默认的 `#hash` 导航（路由器会把它当成一次换页），按吸顶层的实际下沿
/// 把目标滚到可见位置 —— 求解条与顶栏都是吸顶的，直接 `scrollIntoView` 会盖住标题。
fn jump(id: &'static str) -> Callback<web_sys::MouseEvent> {
  Callback::new(move |e: web_sys::MouseEvent| {
    e.prevent_default();
    if let Some(el) = crate::util::document().get_element_by_id(id) {
      crate::util::scroll_to_element(&el);
    }
  })
}

/// 一格读数：标签走信号（切语言跟着变），值 / 单位是本次求解的快照。
fn cell(label: fn() -> String, value: String, unit: &'static str) -> ReadoutItem {
  ReadoutItem::new(
    Signal::derive(label),
    Signal::stored(value),
    Signal::stored(unit.to_owned()),
  )
}

#[component]
pub(super) fn StatusBar(wb: NecWorkbench) -> impl IntoView {
  let phase = wb.phase;
  let result = wb.result;

  let tone = Signal::derive(move || state_tone(phase.get()));
  let state_text = Signal::derive(move || state_label(phase.get()));

  let model_name = Signal::derive(move || preset_label(wb.preset.get()));
  let model_meta = Signal::derive(move || {
    // 频率 / 主尺寸按三位小数写（设计板 `14.100 MHz · 10.100 m`）；解析不了时
    // 空串写 `—`（不留出「 MHz ·  m」这种空档），其余原样显示用户输入。
    let number = |text: String| {
      let text = text.trim().to_owned();
      if text.is_empty() {
        return "—".to_owned();
      }
      text.parse::<f64>().map_or(text, |v| decimal(v, 3))
    };
    let freq = number(wb.freq_mhz.get());
    let len = number(wb.len_m.get());
    format!(
      "{} MHz · {} m · {} · {}",
      freq,
      len,
      ground_label(wb.ground_kind.get()),
      material_label(wb.material.get())
    )
  });

  // 6 个关键读数：阻抗 / SWR / 增益 / 前后比 / 效率 / 最大仰角。
  let items = move || {
    let Some(r) = result.get() else {
      return vec![
        cell(label_z, "—".to_owned(), "Ω"),
        cell(label_swr, "—".to_owned(), ""),
        cell(label_gain, "—".to_owned(), "dBi"),
        cell(label_fb, "—".to_owned(), "dB"),
        cell(label_eff, "—".to_owned(), "%"),
        cell(label_elev, "—".to_owned(), "°"),
      ];
    };
    vec![
      cell(label_z, fmt_z(r.impedance.0, r.impedance.1), "Ω"),
      cell(label_swr, decimal(r.swr_50, 2), ""),
      cell(label_gain, decimal(r.gain_max_dbi, 2), "dBi"),
      cell(label_fb, decimal(r.front_to_back_db, 1), "dB"),
      cell(label_eff, decimal(r.efficiency * 100.0, 1), "%"),
      cell(label_elev, decimal(r.gain_max_elevation_deg, 0), "°"),
    ]
  };

  // 没有解时整排读数换成一句「参数无法求解」；求解中 / 待更新只降透明度。
  let dim = move || {
    if matches!(phase.get(), SolvePhase::Stale | SolvePhase::Solving) {
      "opacity-60"
    } else {
      ""
    }
  };

  view! {
    <StickyPanel class="md-nec-dock">
      <div class="md-panel flex flex-col gap-2 p-3.5">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          // 只有状态词是「播报」对象：六个读数每次求解都会变，整块 live 会让读屏反复重读。
          <span role="status" aria-live="polite">
            <ModernStateBadge tone=tone label=state_text />
          </span>
          <strong class="md-card-title min-w-0">{move || model_name.get()}</strong>
          <span class="md-meta min-w-0">{move || model_meta.get()}</span>
          <nav class="ms-auto flex flex-wrap gap-1.5" aria-label=move || t("tools.nec-jump-label")>
            <ButtonLink
              href="#nec-readout"
              variant=Variant::Outline
              size=Size::Sm
              on_click=jump("nec-readout")
            >
              {move || t("tools.nec-jump-pattern")}
            </ButtonLink>
            <ButtonLink
              href="#nec-sweep"
              variant=Variant::Outline
              size=Size::Sm
              on_click=jump("nec-sweep")
            >
              {move || t("tools.nec-jump-sweep")}
            </ButtonLink>
            <ButtonLink
              href="#nec-nvis"
              variant=Variant::Outline
              size=Size::Sm
              on_click=jump("nec-nvis")
            >
              {move || t("tools.nec-jump-nvis")}
            </ButtonLink>
            <ButtonLink
              href="#nec-direction"
              variant=Variant::Outline
              size=Size::Sm
              on_click=jump("nec-direction")
            >
              {move || t("tools.nec-jump-direction")}
            </ButtonLink>
          </nav>
        </div>
        {move || {
          if phase.get() == SolvePhase::Unsolved {
            view! {
              <p class="md-danger-text text-xs">{move || t("tools.nec-cannot-solve")}</p>
            }
              .into_any()
          } else {
            view! {
              <div class=dim>
                <ModernReadoutRow items=items() cols=6 narrow_cols=3 dense=true />
              </div>
            }
              .into_any()
          }
        }}
      </div>
    </StickyPanel>
  }
}
