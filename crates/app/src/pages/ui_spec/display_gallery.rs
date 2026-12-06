//! 只读展示·数据形态：徽标、统计格、进度、骨架屏与分隔线；滑杆驱动进度与统计。

use leptos::prelude::*;

use crate::components::common::{SectionCard, Skeleton};
use crate::i18n::t;
use crate::ui::{
  Badge, BadgeTone, Button, Progress, ProgressTone, Separator, Size, Slider, Stat, Variant,
};

#[component]
pub fn DisplayGallery() -> impl IntoView {
  let amount = RwSignal::new(68.0_f64);
  let value = Signal::derive(move || amount.get().round() as i64);
  let facts = RwSignal::new(false);

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-display"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-display-hint")}
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <Badge>"REG"</Badge>
          <Badge tone=BadgeTone::Accent>"S9 PASS"</Badge>
          <Badge tone=BadgeTone::Blue>"20M"</Badge>
          <Badge tone=BadgeTone::Green>"CLEAR"</Badge>
        </div>
        <div class="space-y-2">
          <code class="text-xs text-muted-foreground">{move || t("design.comp-formula")}</code>
          <div class=super::spec_data::pixel_only("font-mono text-sm text-foreground", "md-formula-block", "")>
            "L = (300 / f) × k / 2 · SWR = (1+|Γ|)/(1−|Γ|)"
          </div>
        </div>

        <div class="space-y-2">
          <code class="text-xs text-muted-foreground">{move || t("design.comp-qrow")}</code>
          // 样张与分类浏览 / 收藏 / 错题的真实题目卡同族：容器 / 头行 / 题干 / 折叠块 /
          // footer 直接复用 `.md-qcard*`（`QuestionRow` 的类），规范页展示的就是线上真卡。
          <article class=super::spec_data::pixel_only("border-2 border-ink bg-card p-3", "md-qcard", "")>
            <div class=super::spec_data::pixel_only("flex items-center gap-2", "md-qcard-head", "")>
              <span class=super::spec_data::pixel_only("text-sm", "md-qcard-title", "")>
                "Q 024 · REG"
              </span>
              <span class=super::spec_data::pixel_only("ml-auto text-xs", "md-qcard-kind", "")>
                "PASS"
              </span>
            </div>
            <div class=super::spec_data::pixel_only("mt-2", "md-qcard-body", "")>
              <p class=super::spec_data::pixel_only("my-2 text-sm leading-relaxed", "md-qcard-q", "")>
                {move || t("design.comp-qrow-text")}
              </p>
              <Button
                variant=Variant::Text
                size=Size::Xs
                aria_expanded=Signal::derive(move || facts.get())
                aria_controls="spec-qrow-detail"
                on_click=Callback::new(move |_| facts.update(|v| *v = !*v))
              >
                {move || t("design.comp-qrow-facts")}
              </Button>
              <div
                id="spec-qrow-detail"
                class=super::spec_data::pixel_only("mt-2 text-xs text-muted-foreground", "md-qcard-facts", "")
                class:hidden=move || !facts.get()
              >
                {move || t("design.comp-qrow-detail")}
              </div>
              <div class=super::spec_data::pixel_only("mt-2 flex flex-wrap gap-2 border-t border-border pt-2 text-xs text-muted-foreground", "md-qcard-foot", "")>
                <span>{move || t("design.comp-qrow-answer")}</span>
                <span>{move || t("design.comp-qrow-topic")}</span>
                <span>{move || t("exam.practise-similar")}</span>
                <span>{move || t("design.comp-qrow-cause")}</span>
              </div>
            </div>
          </article>
        </div>

        <div class="grid gap-3 md:grid-cols-3">
          <Stat label=Signal::derive(move || t("design.comp-stat")) value=Signal::derive(move || value.get() as usize) />
          <Stat label=Signal::derive(move || t("design.comp-stat")) value=Signal::derive(move || (value.get() * 2) as usize) />
          <Stat label=Signal::derive(move || t("design.comp-stat")) value=Signal::derive(move || (100 - value.get()).clamp(0, 100) as usize) />
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <code class="text-xs text-muted-foreground">"Progress / Stat"</code>
            <span class=crate::kit::stat_text_class("text-xs")>{move || format!("{}%", amount.get().round() as i64)}</span>
          </div>
          <Slider
            id="spec-display-slider"
            value=amount
            on_change=Callback::new(move |v: f64| amount.set(v))
            aria_label=Signal::derive(move || t("design.comp-progress"))
            aria_valuetext=Signal::derive(move || format!("{}%", amount.get().round() as i64))
          />
          <Progress value=value label=Signal::derive(move || t("design.comp-progress")) />
          <Progress
            value=value
            tone=ProgressTone::Green
            label=Signal::derive(move || t("design.comp-progress"))
          />
          <Progress
            value=value
            tone=ProgressTone::Danger
            label=Signal::derive(move || t("design.comp-progress"))
          />
          <Progress
            value=value
            tone=ProgressTone::Gold
            label=Signal::derive(move || t("design.comp-progress"))
          />
        </div>
        <Separator />
        <div class="space-y-2">
          <code class="text-xs text-muted-foreground">{move || t("design.md-demo-skeleton")}</code>
          <Skeleton class="h-3 w-2/3" />
          <Skeleton class="h-3 w-1/2" />
          <Skeleton class="h-3 w-3/4" />
        </div>
      </div>
    </SectionCard>
  }
}
