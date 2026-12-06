use std::collections::HashSet;

use ham_web_core::QuestionItem;
use ham_web_core::bookmark_groups::BookmarkGroups;
use leptos::prelude::*;

use crate::components::common::NoteEditor;
use crate::components::question_row::QuestionRow;
use crate::i18n::t;
use crate::store;
use crate::ui::{Button, ControlSize, SelectOption, SimpleSelect, Size, Variant};

/// 一道收藏题卡片：题目展示直接用分类浏览的 `QuestionRow`（两处同一张卡），
/// 本组件只在卡片 footer 里补收藏集独有的动作（「笔记」「移出收藏」）与分组选择。
///
/// 分组是**单选**归属（设计板 `/bookmarks` 的 `g` 字段）：footer 右侧的 `分组 [选择]`
/// 直接显示当前分组、改选即移动；没有「多个分组标签」这一形态。
///
/// `groups` 是页面持有的分组信号：卡片自己读它，分组增删只更新这块操作区，
/// 不会重建整张卡（否则别的卡片里展开着的笔记和没保存的草稿会跟着丢）。
/// `on_unbookmark` 在卡片上的收藏按钮被取消后触发，参数是这一题的编号（列表据此就地拿掉它）。
#[component]
pub(super) fn BookmarkCard(
  question: QuestionItem,
  groups: RwSignal<BookmarkGroups>,
  bookmarks: RwSignal<HashSet<String>>,
  on_unbookmark: Callback<String>,
  /// 把题目归入分组（`None` = 未分组）。存储的写入与快照都在页面里做。
  on_set_group: Callback<(QuestionItem, Option<String>)>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let id = question.stable_id().unwrap_or_default();
  // 笔记按需展开：收藏列表可能很长，每题都铺开一个输入框会把页面撑得没法浏览。
  let note_open = RwSignal::new(false);
  // 已有笔记的题目标出来，省得逐条展开去找（笔记保存后展开状态会重渲染，此处够用）。
  let has_note = store::load_note(&id).is_some();
  let on_bookmark_change = Callback::new({
    let id = id.clone();
    move |added: bool| {
      if !added {
        on_unbookmark.run(id.clone());
      }
    }
  });
  let note_id = Signal::stored(id.clone());
  let note_panel_id = crate::util::unique_id("q-note");

  // 本题当前所属分组（单选）与全部可选分组：都从分组信号里读，随增删实时更新。
  let current_group = {
    let id = id.clone();
    Signal::derive(move || groups.with(|gs| gs.group_of(&id)))
  };
  let group_options = Signal::derive(move || {
    groups.with(|gs| {
      gs.groups
        .iter()
        .map(|g| SelectOption::new(g.name.clone(), g.name.clone()))
        .collect::<Vec<_>>()
    })
  });
  let set_group = {
    let q = question.clone();
    Callback::new(move |v: String| {
      on_set_group.run((q.clone(), (!v.is_empty()).then_some(v)));
    })
  };
  let group_select = ViewFn::from(move || {
    view! {
      <SimpleSelect
        value=Signal::derive(move || current_group.get().unwrap_or_default())
        on_change=set_group
        options=group_options
        size=ControlSize::Sm
        placeholder=Signal::derive(move || t("exam.ungrouped"))
        aria_label=Signal::derive(move || t("exam.group"))
        class=if modern { "md-select-sm" } else { "h-7 w-auto px-2 py-0 text-xs" }
      />
    }
  });

  // 笔记按钮：现代风进卡片 footer（与「知识考点」「移出收藏」同一行），
  // 像素风仍放在卡片末尾的操作区里。两套皮肤共用同一个展开状态与面板 id。
  let note_button = {
    let panel_id = note_panel_id.clone();
    move || {
      view! {
        <Button
          variant=if modern { Variant::Secondary } else { Variant::Text }
          size=if modern { Size::Sm } else { Size::Xs }
          class=if modern { "" } else { "ml-auto gap-1 px-1 hover:bg-accent" }
          aria_expanded=Signal::derive(move || note_open.get())
          aria_controls=panel_id.clone()
          on_click=Callback::new(move |_| note_open.update(|v| *v = !*v))
        >
          {move || t("exam.notes")}
          {has_note
            .then(|| {
              if modern {
                view! { <span class="md-dot-badge" aria-hidden="true"></span> }.into_any()
              } else {
                view! { <span class="size-1.5 bg-primary"></span> }.into_any()
              }
            })}
        </Button>
      }
    }
  };

  if modern {
    // footer 右侧：`分组 [选择]`——与设计板的「分组 必考」同一个位置，改选即移动。
    // 外层的 `.md-qcard-group` 由 `QuestionRow` 统一包一层，这里只给里面的两个子节点。
    let group_select = group_select.clone();
    let foot_meta = ViewFn::from(move || {
      view! {
        <span class="md-label">{move || t("exam.group")}</span>
        {group_select.run()}
      }
    });
    let footer_actions = ViewFn::from(note_button);
    return view! {
      <QuestionRow
        q=question
        bookmarks=bookmarks
        on_bookmark_change=on_bookmark_change
        footer_actions=footer_actions
        bookmark_text=Signal::derive(move || t("exam.remove-from-bookmarks"))
        foot_meta=foot_meta
      >
        {move || {
          note_open
            .get()
            .then(|| {
              view! {
                <div id=note_panel_id.clone() class="mt-3">
                  <NoteEditor question_id=note_id />
                </div>
              }
            })
        }}
      </QuestionRow>
    }
    .into_any();
  }

  // 像素风：操作区在卡片末尾（没有 footer 一行）。
  view! {
    <QuestionRow q=question bookmarks=bookmarks on_bookmark_change=on_bookmark_change>
      <div class="mt-3 flex flex-wrap items-center gap-1.5 border-t pt-2">
        <span class="text-xs text-muted-foreground">{move || t("exam.group")}</span>
        {group_select.run()}
        {note_button()}
      </div>
      {move || {
        note_open
          .get()
          .then(|| {
            view! {
              <div id=note_panel_id.clone() class="mt-3">
                <NoteEditor question_id=note_id />
              </div>
            }
          })
      }}
    </QuestionRow>
  }
  .into_any()
}
