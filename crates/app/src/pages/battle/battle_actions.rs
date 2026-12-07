//! 战斗操作条：出招 / 继续 / 撤退。

use leptos::html;
use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Button, ButtonLink, Size, Variant};

use super::run::Run;

/// 操作条。
///
/// 出招后立刻把焦点交给「继续」：键盘用户按 Enter 就能进下一回合，
/// 不必再 Tab 一路找回按钮（题目选项的 Enter 被单选组自己吃掉了，全局快捷键接不到）。
///
/// 现代风套用练习页底栏的页内面板（`md-practice-foot`）：撤退在左、主行动在右，
/// 与练习 / 考试的「上一题 / 提交答案」同一条底边语言。
#[component]
pub(super) fn BattleActions(
  run: Run,
  on_attack: Callback<()>,
  on_continue: Callback<()>,
  #[prop(into)] retreat_href: Signal<String>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  // 像素风保持原来的大按钮；现代风与练习底栏同尺寸。
  let size = if modern { Size::Default } else { Size::Lg };
  let no_answer = Signal::derive(move || run.answer.with(Vec::is_empty));
  let primary = move || match run.feedback.get() {
    Some(fb) => {
      let node = NodeRef::<html::Button>::new();
      node.on_load(|b| {
        let _ = b.focus();
      });
      view! {
        <Button variant=Variant::Default size=size tx=modern node_ref=node on_click=on_continue>
          {if fb.finished { t("rpg.settle") } else { t("rpg.continue") }}
        </Button>
      }
      .into_any()
    }
    None => view! {
      <Button
        variant=Variant::Default
        size=size
        tx=modern
        disabled=no_answer
        title=Signal::derive(move || {
          if no_answer.get() { t("rpg.pick-answer-first") } else { t("rpg.attack") }
        })
        on_click=on_attack
      >
        {t("rpg.attack")}
      </Button>
    }
    .into_any(),
  };

  let retreat = move || {
    view! {
      <ButtonLink href=retreat_href variant=Variant::Ghost size=Size::Default>
        {move || t("rpg.retreat")}
      </ButtonLink>
    }
  };

  if modern {
    // 撤退在左、主行动在右，与练习 / 考试的「上一题 / 提交答案」同一条底边语言。
    view! {
      <div class="md-practice-foot">
        <div class="md-practice-foot-row">{retreat()} {primary}</div>
      </div>
    }
    .into_any()
  } else {
    // 像素风：主行动在前、撤退在后，保持原样。
    view! { <div class="flex flex-wrap items-center gap-3">{primary} {retreat()}</div> }.into_any()
  }
}
