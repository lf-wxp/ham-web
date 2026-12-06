use std::collections::HashSet;

use ham_web_core::QuestionItem;
use ham_web_core::categories;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::icons::{Icon, IconKind};
use crate::store;
use crate::tone;
use crate::ui::{Button, ChipToggle, Size, Variant};

use super::facts::QuestionFacts;

/// 一道题的完整展示卡（题号 / 分类、题型、题干、选项、解析、知识点、参考依据）。
///
/// **全站题目卡的唯一实现**：分类浏览、收藏集、错题集共用这一张卡（收藏集与错题集只通过
/// `children` 在卡片末尾追加自己的分组 / 笔记 / 复盘操作区），三处不另画题目版式。
///
/// 现代风按设计板 `s9-qcard-*`：面板头（题号 · 分类 + 单选/多选）、题干、盒式选项（正确项 ✓ + 绿边）、
/// 解析、折叠考点，footer 是「知识考点 / 收藏 / meta」—— 错题集里「我的选择」同样落在选项行上。
/// 知识点与参考依据是解题的补充资料，收在 [`QuestionFacts`] 里默认折叠。
#[component]
pub(crate) fn QuestionRow(
  q: QuestionItem,
  /// 列表页持有的收藏快照：本行从里面读自己的状态，切换时就地改它。
  /// 不直接读 `store::is_bookmarked()`：那是普通函数、不参与响应式，点了不会变色。
  bookmarks: RwSignal<HashSet<String>>,
  /// 收藏状态切换后的回调，参数是切换后的真实状态（`true` = 已收藏）。
  /// 收藏集靠它在取消收藏后把这一题从列表里拿掉。
  #[prop(optional)]
  on_bookmark_change: Option<Callback<bool>>,
  /// 解析文本的来源；不传就用题目自带的 `explanation`。
  /// 错题本里的题是答错当时的快照，解析可能已被订正，调用方传入「读题库现在的解析」
  /// 的信号（`data::snapshot_explanation`），索引到达后只换这一块文字，整张卡不重建。
  #[prop(optional)]
  explanation: Option<Signal<Option<String>>>,
  /// 用户当时选的选项字母（错题本用）：命中的选项标上「我的选择」，选错的另加红色描边，
  /// 与正确项并排对照。文字标记是必须的，颜色之外读屏与灰度打印也能分辨。
  #[prop(optional)]
  chosen: Vec<String>,
  /// 卡片末尾的追加内容（分隔线以下的操作区）。
  #[prop(optional)]
  children: Option<Children>,
  /// footer 里的页面附加动作（排在「知识考点」之后、收藏按钮之前，如收藏集的「笔记」）。
  #[prop(optional)]
  footer_actions: Option<ViewFn>,
  /// 收藏按钮的文案覆盖（收藏集显示「移出收藏」；不传则随状态显示「收藏 / 已收藏」）。
  #[prop(optional, into)]
  bookmark_text: Option<Signal<String>>,
  /// footer 右侧的展示信息（覆盖默认的「二级分类 · P 码」；收藏集放分组选择）。
  /// 挂载时确定、不参与响应式：调用方保证传入后不再改变（当前三处调用都是静态传参）。
  #[prop(optional)]
  foot_meta: Option<ViewFn>,
) -> impl IntoView {
  let explanation = explanation.unwrap_or_else(|| Signal::stored(q.explanation.clone()));
  // 没有稳定编号（`id` 与 `J` 都缺）的题不给收藏入口：位置兜底键 `pos:N` 随列表顺序变，
  // 写进存储后练习页对不上、收藏集也列不出来，用户还取消不了。
  let stable_id = q.stable_id();
  // 每行一个 Memo：快照整体变了，只有本题那一位翻转的行才继续通知下游绑定。
  // 与列表持有的快照同步派生（不在挂载时取一次初值再用本地信号同步 —— 其它标签页改了收藏、
  // 快照重读后，这张卡会停在旧状态）；两套皮肤共用。
  let marked = Memo::new({
    let id = stable_id.clone();
    move |_| {
      id.as_ref()
        .is_some_and(|id| bookmarks.with(|set| set.contains(id)))
    }
  });
  // 以存储为准：`toggle_bookmark` 返回切换后的真实状态，不信按钮传来的目标值。
  // 两套皮肤共用这一份切换逻辑：存储、快照、回调三步不能在两处各写一遍。
  let toggle_bookmark = Callback::new({
    let id = stable_id.clone();
    move |_: bool| {
      let Some(id) = id.clone() else { return };
      let added = store::toggle_bookmark(&id);
      bookmarks.update(|set| {
        if added {
          set.insert(id.clone());
        } else {
          set.remove(&id);
        }
      });
      if let Some(cb) = on_bookmark_change {
        cb.run(added);
      }
    }
  });
  let bookmark_toggle = stable_id.clone().map(|id| {
    // 名称恒定、带题号：切换状态只交给 `aria-pressed`，读屏也分得清是哪一题。
    let label = Signal::derive(move || tf("exam.bookmark-question", &[&id]));
    let title = Signal::derive(move || {
      if marked.get() {
        t("exam.remove-bookmark")
      } else {
        t("exam.bookmark-this-question")
      }
    });
    let on_change = toggle_bookmark;
    view! {
      <ChipToggle active=marked on_change=on_change aria_label=label title=title>
        {view! {
          {move || if marked.get() { t("exam.bookmarked") } else { t("exam.bookmark") }}
        }
          .into_any()}
      </ChipToggle>
    }
  });
  let sub = q.p_code().and_then(categories::sub_category);
  let top_cat = sub.and_then(|s| categories::top_category(s.top));
  // 正确选项的字母（按选项顺序）：像素风的标题里要写出来，不能只靠选项的颜色 / 边框区分对错 ——
  // 读屏、色觉障碍与灰度打印都看不到颜色。现代风把 ✓ 直接标在选项键上（同一条文字通道）。
  let answer_letters: Vec<&str> = q
    .options
    .iter()
    .filter(|o| q.answer_keys.contains(&o.key))
    .map(|o| o.key.as_str())
    .collect();
  let answer_count = answer_letters.len();
  let answer_letters = answer_letters.join("、");
  let note = q.p_code().and_then(categories::sub_note);
  let refs = top_cat.map_or(&[][..], |c| categories::top_refs(c.key));
  let is_multiple = q.is_multiple();
  let answer_title = move || {
    if is_multiple {
      tp(
        "common.correct-answers-items",
        answer_count,
        &[&answer_count.to_string()],
      )
    } else {
      t("exam.correct-answer")
    }
  };
  // 折叠考点的状态归卡片所有：现代风的开关在 footer、面板在解析之后，两者共用这一对信号 / id。
  let facts_open = RwSignal::new(false);
  let facts_panel_id = crate::util::unique_id("q-facts");
  let has_facts = note.is_some() || !refs.is_empty();

  if crate::kit::is_modern_at_mount() {
    let modern_id = q.stable_id();
    // 与像素风同一个无障碍名：带题号，收藏集里一屏有多张卡时读屏分得清是哪一题。
    let bookmark_label_id = modern_id.clone().unwrap_or_default();
    // 头部标题与像素风的标签行取同一组字段（`id` 退化到 `J`、一级分类），
    // 两套皮肤对「这一题是什么」给出同一份答案。`id` 形如 `A-1`，本身就带题库类字母。
    let row_id = q.id_str().or(q.j_code()).map(ToOwned::to_owned);
    let p_code = q.p_code().map(ToOwned::to_owned);
    // 设计板 qcard 的头部标题：`题号 · 一级分类`。
    let head_title = Signal::derive({
      let row_id = row_id.clone();
      move || match (row_id.clone(), top_cat) {
        (Some(id), Some(c)) => format!("{id} · {}", crate::data::core_text_tracked(c.name)),
        (Some(id), None) => id,
        (None, Some(c)) => crate::data::core_text_tracked(c.name),
        (None, None) => String::new(),
      }
    });
    // footer 右侧的默认展示信息：二级分类 + 官方分类码（与设计板「分组 xx」同一个位置），
    // 不占独立控件位；两者都缺时整格不渲染。页面传了 `foot_meta` 就整个换掉。
    let the_default_meta = foot_meta.is_some();
    let default_meta = Signal::derive({
      let p_code = p_code.clone();
      move || {
        let mut parts: Vec<String> = Vec::new();
        if let Some(s) = sub {
          parts.push(crate::data::kt_tracked(s.name));
        }
        if let Some(p) = p_code.clone() {
          parts.push(p);
        }
        parts.join(" · ")
      }
    });
    let toggle_facts = Callback::new(move |_| facts_open.update(|v| *v = !*v));

    return view! {
      <article class="md-qcard">
        <div class="md-qcard-head">
          <span class="md-qcard-title">{move || head_title.get()}</span>
          <span class="md-qcard-kind md-label">
            {move || if is_multiple { t("exam.multiple") } else { t("exam.single") }}
          </span>
        </div>
        <div class="md-qcard-body">
          <p class="md-qcard-q">{q.question.clone()}</p>
          {q
            .image()
            .map(|src| {
              view! {
                <img
                  class="md-qcard-img"
                  src=src.to_owned()
                  alt=move || t("exam.question-image")
                  loading="lazy"
                />
              }
            })}

          <div class="md-qcard-opts">
            {q
              .options
              .iter()
              .map(|o| {
                let right = q.answer_keys.contains(&o.key);
                let picked = chosen.contains(&o.key);
                // 正确项带 ✓ 前缀：颜色 / 描边之外的文字通道，读屏、色觉障碍与灰度打印都认得出。
                let key = if right {
                  format!("✓ {}", o.key)
                } else {
                  o.key.clone()
                };
                view! {
                  <div
                    class="md-qcard-opt"
                    data-right=right.to_string()
                    data-chosen=picked.to_string()
                  >
                    <span class="md-qcard-key md-mono">{key}</span>
                    <span class="md-qcard-opt-text">{o.text.clone()}</span>
                    {picked
                      .then(|| {
                        view! { <span class="md-qcard-chosen">{move || t("learning.my-choice")}</span> }
                      })}
                  </div>
                }
              })
              .collect_view()}
          </div>

          <div class="md-qcard-explain">
            <span class="md-label">{move || t("exam.explanation")}</span>
            {move || {
              let text = explanation
                .get()
                .filter(|e| !e.is_empty())
                .unwrap_or_else(|| t("knowledge.no-explanation-yet-for"));
              view! { <p class="md-qcard-explain-text">{text}</p> }
            }}
          </div>

          <QuestionFacts
            open=facts_open
            panel_id=facts_panel_id.clone()
            sub_name=sub.map(|s| s.name)
            note=note
            refs=refs
          />

          <div class="md-qcard-foot">
            {has_facts
              .then(|| {
                view! {
                  <Button
                    variant=Variant::Secondary
                    size=Size::Sm
                    aria_expanded=Signal::derive(move || facts_open.get())
                    aria_controls=facts_panel_id.clone()
                    on_click=toggle_facts
                  >
                    {move || t("exam.knowledge-points")}
                  </Button>
                }
              })}
            {footer_actions.map(|actions| actions.run())}
            {modern_id
              .is_some()
              .then(|| {
                view! {
                  <Button
                    variant=Variant::Secondary
                    size=Size::Sm
                    aria_pressed=Signal::derive(move || marked.get())
                    aria_label=Signal::derive(move || {
                        tf("exam.bookmark-question", &[&bookmark_label_id])
                    })
                    on_click=Callback::new(move |_| toggle_bookmark.run(false))
                  >
                    {move || {
                        bookmark_text
                          .as_ref()
                          .map(|text| text.get())
                          .unwrap_or_else(|| {
                            if marked.get() { t("exam.bookmarked") } else { t("exam.bookmark") }
                          })
                    }}
                  </Button>
                }
              })}
            {foot_meta.map(|foot_meta| view! { <span class="md-qcard-group">{foot_meta.run()}</span> })}
            {move || {
              (!the_default_meta && !default_meta.get().is_empty())
                .then(|| {
                  view! {
                    <span class="md-qcard-foot-meta md-label">{move || default_meta.get()}</span>
                  }
                })
            }}
          </div>
          {children.map(|c| c())}
        </div>
      </article>
    }
    .into_any();
  }

  view! {
    <article class=crate::kit::card_class_with("p-4 sm:p-5")>
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <span class="bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
          {q.id_str().or(q.j_code()).map(ToOwned::to_owned)}
        </span>
        {top_cat
          .map(|c| {
            let chip = tone::chip(c.tone);
            view! {
              <span class=format!("border-2 px-2 py-0.5 text-xs text-foreground {chip}")>
                {move || crate::data::core_text_tracked(c.name)}
              </span>
            }
          })}
        {sub.map(|s| view! { <span class="bg-accent px-2.5 py-0.5 text-xs text-muted-foreground">{move || crate::data::kt_tracked(s.name)}</span> })}
        {is_multiple
          .then(|| {
            view! {
              <span class="bg-gold/10 px-2 py-0.5 text-xs text-gold-text">
                {move || t("exam.multiple")}
              </span>
            }
          })}
        // 编号与收藏同组：窄屏换行时两者一起靠右，不会让收藏单独落在一行的最左边。
        <span class="ml-auto flex items-center gap-2">
          <span class="font-mono text-xs text-muted-foreground">{q.p_code().map(ToOwned::to_owned)}</span>
          {bookmark_toggle}
        </span>
      </div>

      <div class="mb-3 leading-relaxed">{q.question.clone()}</div>
      {q.image().map(|src| view! { <img src=src.to_owned() alt=move || t("exam.question-image") loading="lazy" class="mb-3 max-h-64 border" /> })}

      <div class="mb-3 border border-win/40 bg-win/5 p-3">
        <div class="mb-1.5 flex items-center gap-1.5 text-xs text-win-text">
          <Icon kind=IconKind::CheckCircle2 class="size-6 w-3.5" />
          {answer_title} <span class="font-mono">{answer_letters}</span>
        </div>
        // 列出全部选项，正确项用绿色实心标出：只给正确项的话，读者看不到干扰项长什么样。
        {q
          .options
          .iter()
          .map(|o| {
            let right = q.answer_keys.contains(&o.key);
            let picked = chosen.contains(&o.key);
            let key_class = if right {
              "mt-0.5 flex size-5 shrink-0 items-center justify-center border-2 border-win bg-win/15 text-xs text-win-text"
            } else if picked {
              "mt-0.5 flex size-5 shrink-0 items-center justify-center border-2 border-hp bg-hp/15 text-xs text-hp-text"
            } else {
              "mt-0.5 flex size-5 shrink-0 items-center justify-center border-2 bg-card text-xs text-muted-foreground"
            };
            let text_class = if right || picked { "flex-1" } else { "flex-1 text-muted-foreground" };
            view! {
              <div
                class="flex items-start gap-2 py-0.5 text-sm"
                data-right=right.to_string()
                data-chosen=picked.to_string()
              >
                <span class=key_class>{o.key.clone()}</span>
                <span class=text_class>{o.text.clone()}</span>
                {picked
                  .then(|| view! { <span class="shrink-0 text-xs text-hp-text">{move || t("learning.my-choice")}</span> })}
              </div>
            }
          })
          .collect_view()}
      </div>

      {move || {
        explanation
          .get()
          .filter(|e| !e.is_empty())
          .map_or_else(
            || {
              view! {
                <div class="mb-3 border-t border-dashed pt-3">
                  <div class="mb-1 text-xs text-muted-foreground">{move || t("exam.explanation")}</div>
                  <div class="text-sm leading-6 text-muted-foreground">{move || t("knowledge.no-explanation-yet-for")}</div>
                </div>
              }
              .into_any()
            },
            |e| {
              view! {
                <div class="mb-3 border-t border-dashed pt-3">
                  <div class="mb-1 text-xs text-muted-foreground">{move || t("exam.explanation")}</div>
                  <div class="whitespace-pre-line text-sm leading-6 text-muted-foreground">{e}</div>
                </div>
              }
              .into_any()
            },
          )
      }}

      <QuestionFacts
        open=facts_open
        panel_id=facts_panel_id
        sub_name=sub.map(|s| s.name)
        note=note
        refs=refs
      />
      {children.map(|c| c())}
    </article>
  }
  .into_any()
}
