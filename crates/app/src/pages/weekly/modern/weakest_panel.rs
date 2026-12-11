//! 最薄弱分类（累计口径）：名称 + 累计标签 + 正确率量条 + 档位 + 专项练习。
//!
//! 常驻面板：数据不足 5 题时给紧凑空态，不整块消失、不补假分类。
//! 量条颜色只按 `RateLevel` 取（红 / 金 / 绿），百分比与档位文字保持正文色。

use ham_web_core::Bank;
use ham_web_core::category_stats::{RateLevel, rate_level};
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{t, tp_around};
use crate::kit_modern::{MIcon, ModernPanel};
use crate::ui::{Badge, BarMeter, BarSize, ButtonLink, ProgressTone, TextValue};

use super::Weakest;

/// 正确率档位对应的语气（量条填充色）。
fn tone_of(rate: f64) -> ProgressTone {
  match rate_level(rate) {
    RateLevel::Low => ProgressTone::Danger,
    RateLevel::Mid => ProgressTone::Gold,
    RateLevel::High => ProgressTone::Green,
  }
}

/// 档位文案（`<50` 危险、`<80` 还要练、其余掌握良好）。
fn level_key(rate: f64) -> &'static str {
  match rate_level(rate) {
    RateLevel::Low => "learning.weekly-rate-low",
    RateLevel::Mid => "learning.weekly-rate-mid",
    RateLevel::High => "learning.weekly-rate-high",
  }
}

/// 最薄弱分类面板。
#[component]
pub(super) fn WeeklyWeakest(weakest: Option<Weakest>, main_bank: Option<Bank>) -> impl IntoView {
  let Some(weakest) = weakest else {
    return view! {
      <ModernPanel
        title=TextValue::i18n("exam.weakest-category")
        meta=TextValue::i18n("learning.weekly-weak-meta")
      >
        <EmptyState
          plain=true
          kicker=TextValue::i18n("learning.weekly-empty-weak")
          modern_icon=MIcon::Alert
          title=Signal::derive(move || t("learning.weekly-weak-empty"))
          description=TextValue::from(Signal::derive(move || {
              t("learning.weekly-weak-empty-note")
          }))
        />
      </ModernPanel>
    }
    .into_any();
  };

  let Weakest {
    key,
    name,
    rate,
    answered,
  } = weakest;
  let href = match main_bank {
    Some(b) => format!("/practice?bank={b}&topic={key}"),
    None => format!("/practice?topic={key}"),
  };
  let tone = tone_of(rate);
  let level = level_key(rate);
  let rate_text = format!("{rate:.0}%");
  let name_title = name.clone();

  view! {
    <ModernPanel
      title=TextValue::i18n("exam.weakest-category")
      meta=TextValue::i18n("learning.weekly-weak-meta")
    >
      <div class="md-weekly-weak">
        <div class="md-weekly-weak-head">
          <span class="md-weekly-weak-name" title=move || t(&name_title)>
            {move || t(&name)}
          </span>
          <Badge>{move || t("learning.weekly-cumulative")}</Badge>
        </div>
        <div class="md-weekly-meter-row">
          <span class="md-label">{move || t("learning.accuracy")}</span>
          <BarMeter
            value=Signal::derive(move || rate)
            tone=tone
            size=BarSize::Sm
            meter=true
            label=TextValue::i18n("learning.accuracy")
            class="flex-1"
          />
          <span class="md-mono md-weekly-rate">{rate_text}</span>
        </div>
        <div class="md-weekly-weak-meta">
          {move || {
            let (before, after) = tp_around("learning.weekly-answered-total", answered);
            view! { {before}<span class="md-mono">{answered}</span>{after} }
          }}
          " · "
          <span>{move || t(level)}</span>
        </div>
        <p class="md-weekly-weak-note">{move || t("learning.weekly-weak-note")}</p>
        <ButtonLink href=href arrow=true class="md-weekly-cta">
          {move || t("learning.focused-practice")}
        </ButtonLink>
      </div>
    </ModernPanel>
  }
  .into_any()
}
