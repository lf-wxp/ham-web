//! 练习页顶部：设计板 `s9/src/pages/practice.js` 顶栏的 1:1 落地 —— 一条仪器条，
//! 只有四件：题库胶囊 → Q 读数 → 分格进度 → 收藏。设计板顶栏下面直接就是
//! 双栏题卡，所以页头**没有**任何附加行：筛选胶囊进了右栏仪器面板的「滤波器」，
//! 跳题搜索由仪器面板的 SCAN 承担，练习设置按钮也收在仪器面板里。
//! 练习不计时（计时只属于考试），顶栏不出现时间读数。

use ham_web_core::Bank;
use leptos::prelude::*;

use crate::i18n::{bank_class, t};
use crate::ui::{Button, Chip, ChipGroup, Progress, Size, Variant};

use super::{MIcon, ModernIcon, ModernReadout};

#[component]
pub fn ModernPracticeHeader(
  #[prop(into)] percent: Signal<i64>,
  #[prop(into)] bank: Signal<Bank>,
  /// 题号读数（「Q 24/040」）：当前题 / 总数，由调用方按 `exam.q-counter` 拼好。
  #[prop(into)]
  q_label: Signal<String>,
  on_switch_bank: Callback<Bank>,
  bookmarked: RwSignal<bool>,
  /// 当前题不能收藏（计算变体）：按钮置灰（像素版在提示里说明原因，这里只置灰）。
  #[prop(into)]
  bookmark_disabled: Signal<bool>,
  on_toggle_bookmark: Callback<()>,
) -> impl IntoView {
  view! {
    <div class="md-practice-head">
      // 顶部仪器条：设计板练习页顶栏的落地（波段键 + Q 读数 + 分格进度 + 收藏）。
      // 窄屏按 flex-wrap 折行，进度条独占一行（设计板同款行为）。
      <div class="md-practice-bar">
        <ChipGroup
          value=Signal::derive(move || bank.get().as_str().to_owned())
          on_change=Callback::new(move |v: String| {
            if let Ok(b) = v.parse::<Bank>() {
              on_switch_bank.run(b);
            }
          })
          aria_label=Signal::derive(move || t("exam.bank-class"))
        >
          {Bank::ALL
            .into_iter()
            .map(|b| {
              view! {
                <Chip value=b.as_str()>
                  {move || bank_class(b.as_str())}
                </Chip>
              }
            })
            .collect_view()}
        </ChipGroup>

        <ModernReadout text=q_label />

        <Progress
          value=percent
          label=Signal::derive(move || t("common.answering-progress"))
          class="md-practice-progress"
        />

        // 收藏：通用 `ui::Button`（更小的图标档 `IconXs` 24×24 + 开关语义），
        // 悬停/按压动画与全站按钮一致；已收藏走 `.md-btn[aria-pressed='true']` 的蓝档。
        <Button
          variant=Variant::Secondary
          size=Size::IconXs
          aria_label=Signal::derive(move || t("exam.bookmark"))
          aria_pressed=Signal::derive(move || bookmarked.get())
          disabled=Signal::derive(move || bookmark_disabled.get())
          on_click=Callback::new(move |_| on_toggle_bookmark.run(()))
        >
          <ModernIcon kind=MIcon::Star class="size-4" />
        </Button>
      </div>
    </div>
  }
}
