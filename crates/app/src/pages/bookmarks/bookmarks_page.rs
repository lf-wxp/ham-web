use std::collections::HashSet;

use ham_web_core::bookmark_groups::BookmarkGroups;
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::components::common::{
  EmptyState, ErrorState, LoadMore, PageContainer, PageHeader, ResultCount, Skeleton,
};
use crate::data;
use crate::pages::browse::PAGE;
use crate::store;
use crate::ui::{Badge, BadgeTone, Button, ButtonLink, ChipTag, Input, Size, Variant};
use crate::util::set_title;

use super::bookmark_card::BookmarkCard;
use crate::i18n::{t, tf, tp};

/// 收藏分组过滤方式。
#[derive(Clone, PartialEq)]
enum Filter {
  All,
  Ungrouped,
  Group(String),
}

#[component]
pub fn BookmarksPage() -> impl IntoView {
  set_title("shell.bookmarks");
  // 题目卡与分类浏览共用 `QuestionRow`，它渲染 `crates/core` 的中文原文（`kt_tracked`），
  // 译文词典要在本页挂一次拉取，否则以英文 / 西语直接打开本页时标签停在中文。
  data::use_knowledge_i18n();

  let questions = RwSignal::new(Vec::<QuestionItem>::new());
  let loading = RwSignal::new(true);
  // 有题库没拉下来：全空时显示错误态（带重试），不能让「加载失败」伪装成「暂无收藏」。
  let load_failed = RwSignal::new(false);
  let reload = RwSignal::new(0u32);
  let groups = RwSignal::new(store::load_groups());
  let group_filter = RwSignal::new(Filter::All);
  let new_group = RwSignal::new(String::new());
  // 列表一次显示多少条：卡片带完整解析，一次铺开几百张会很重；筛选条件变了回到第一页。
  let visible = RwSignal::new(PAGE);
  // 收藏快照：每张题目卡从里面读自己的收藏状态，切换时由卡片就地改它；
  // 其它标签页改了收藏时由 `store` 的修订号触发重读。
  let bookmarks = store::use_bookmark_snapshot();

  // 只在挂载和「别的标签页改了收藏」时拉一次库。本页自己的取消收藏走下面的就地删除，
  // 不再整页重载 —— 重载会重建所有卡片，别的卡里展开着的笔记和未保存的草稿都会丢。
  let external_change = store::bookmarks_revision();
  Effect::new(move |_| {
    external_change.get();
    reload.get();
    loading.set(true);
    load_failed.set(false);
    spawn_local(async move {
      let ids = store::load_bookmarks();
      // 列表按题号键控渲染，同一题号只留一份（收藏本来就以题号为键）。
      let mut seen = HashSet::new();
      let mut result = Vec::new();
      let mut failed = false;
      for bank in Bank::ALL {
        match data::load_bank(None, bank, false).await {
          Ok(qs) => result.extend(
            qs.iter()
              .filter(|q| {
                q.stable_id()
                  .is_some_and(|id| ids.contains(&id) && seen.insert(id))
              })
              .cloned(),
          ),
          Err(_) => failed = true,
        }
      }
      // 全空才占整块列表区；只丢了一部分题库时列表照常显示，弹一条提示让人知道可能不全。
      if failed && result.is_empty() {
        load_failed.set(true);
      } else if failed {
        crate::ui::push_error(t("exam.load-failed"));
      }
      questions.set(result);
      loading.set(false);
    });
  });

  let retry = Callback::new(move |_| reload.update(|n| *n += 1));

  // 题目卡自己切换了存储与快照；取消收藏后这一题不再属于收藏集，就地拿掉它。
  // 延后一拍：这个回调是在那张卡自己的点击处理里被调用的，当场卸载它等于在处理函数
  // 执行到一半时销毁它的响应式所有者。
  let on_unbookmark = Callback::new(move |id: String| {
    spawn_local(async move {
      questions.update(|qs| qs.retain(|q| q.stable_id().as_deref() != Some(id.as_str())));
      // `toggle_bookmark` 已把存储里各分组的残留清掉了，页面持有的副本要跟着重读，
      // 否则分组计数过期，之后任何分组操作还会把残留条目写回存储。
      groups.set(store::load_groups());
    });
  });

  let create_group = move || {
    let name = new_group.get_untracked().trim().to_owned();
    if name.is_empty() {
      return;
    }
    let mut gs = groups.get_untracked();
    if gs.create(&name) {
      store::save_groups(&gs);
      groups.set(gs);
      new_group.set(String::new());
    } else {
      // 非空名却建不成，只能是重名：不吭声会让人以为按钮坏了。
      crate::ui::push_error(tf("exam.group-name-duplicate", &[&name]));
    }
  };

  // 分组连同它的成员关系一起删，误点一次就得重建：先问一句。
  let delete_group = move |name: String| {
    crate::ui::confirm(
      tf("exam.delete-group-confirm", &[&name]),
      t("exam.delete-group-hint"),
      t("exam.delete-this-group"),
      crate::ui::ConfirmTone::Danger,
      Callback::new(move |_| {
        let mut gs = groups.get_untracked();
        gs.delete(&name);
        store::save_groups(&gs);
        groups.set(gs);
        if matches!(group_filter.get_untracked(), Filter::Group(n) if n == name) {
          group_filter.set(Filter::All);
        }
        crate::ui::push_success(t("exam.group-deleted"));
      }),
    );
  };

  // 分组是单选归属：改选即从原分组移出、加入新分组（`None` = 未分组）。
  // `set_group` 返回是否真的有变化：无变化（重复选同一分组 / 本就未分组再移出）不写存储、
  // 不通知卡片，避免一次空操作刷一遍 localStorage。
  let set_group = move |(q, name): (QuestionItem, Option<String>)| {
    let Some(id) = q.stable_id() else {
      return;
    };
    let mut gs = groups.get_untracked();
    if gs.set_group(&id, name.as_deref()) {
      store::save_groups(&gs);
      groups.set(gs);
    }
  };

  // 过滤后的题目列表。
  // 全部走 `.with` 借用：收藏几百道、每道带完整解析，`.get()` 会把整个 `Vec<QuestionItem>`
  // 与分组克隆一遍，`total` 与 `page_items` 各来一次；这里只克隆最后要渲染的那一页。
  let in_filter = |q: &QuestionItem, gs: &BookmarkGroups, flt: &Filter| match flt {
    // 「全部」不需要查分组，也就不必为每道题算一次 `stable_id`。
    Filter::All => true,
    Filter::Ungrouped => q.stable_id().is_none_or(|id| gs.group_of(&id).is_none()),
    Filter::Group(name) => q
      .stable_id()
      .is_some_and(|id| gs.group_of(&id).as_deref() == Some(name.as_str())),
  };

  // 外层渲染闭包只订阅这几个「会改变分支」的 Memo（有没有收藏 / 筛选后是否为空）：
  // 列表里少一张卡、多一个分组都不会让它重跑，也就不会重建整个列表。
  // 列表本身交给 `<For>` 按题号键控，只增删真正变化的那几张卡。
  let has_any = Memo::new(move |_| questions.with(|qs| !qs.is_empty()));
  let total = Memo::new(move |_| {
    let flt = group_filter.get();
    questions.with(|qs| groups.with(|gs| qs.iter().filter(|q| in_filter(q, gs, &flt)).count()))
  });
  let list_empty = Memo::new(move |_| total.get() == 0);
  let page_items = move || {
    let flt = group_filter.get();
    let n = visible.get();
    questions.with(|qs| {
      groups.with(|gs| {
        qs.iter()
          .filter(|q| in_filter(q, gs, &flt))
          .take(n)
          .cloned()
          .collect::<Vec<QuestionItem>>()
      })
    })
  };
  Effect::new(move |_| {
    group_filter.with(|_| ());
    crate::debounced::set_if_changed(visible, PAGE);
  });

  let filter_tab = |on: bool| {
    if on {
      "border bg-primary px-3 py-1 text-xs text-primary-foreground"
    } else {
      "border px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent"
    }
  };

  if crate::kit::is_modern_at_mount() {
    // 概览读数：全部由收藏集合与分组派生，图表与列表共用同一份数据。
    let total_count = Memo::new(move |_| questions.with(Vec::len));
    let group_count = Memo::new(move |_| groups.with(|gs| gs.groups.len()));
    let loose_count = Memo::new(move |_| {
      questions.with(|qs| {
        groups.with(|gs| {
          qs.iter()
            .filter(|q| q.stable_id().is_none_or(|id| gs.group_of(&id).is_none()))
            .count()
        })
      })
    });
    // 题库分布：按题号前缀 A / B / C。
    let bank_counts = Memo::new(move |_| {
      questions.with(|qs| {
        let mut counts = [0usize; 3];
        for q in qs.iter() {
          match Bank::of_id(q.stable_id().as_deref()) {
            Bank::A => counts[0] += 1,
            Bank::B => counts[1] += 1,
            Bank::C => counts[2] += 1,
          }
        }
        counts
      })
    });
    // 第四格是复合读数（`5·3·1`），不参与数字滚动。
    let bank_value = Signal::derive(move || {
      let [a, b, c] = bank_counts.get();
      format!("{a}·{b}·{c}")
    });
    // 分组分布：每组一行（名称 + 度量条 + 计数）。
    let group_rows = Memo::new(move |_| {
      groups.with(|gs| {
        gs.groups
          .iter()
          .map(|g| crate::kit_modern::DistRow {
            key: g.name.clone(),
            name: g.name.clone(),
            count: g.ids.len(),
            color: None,
            active: false,
          })
          .collect::<Vec<_>>()
      })
    });
    // 题库分布柱：A / B / C 三根，高度按最多的那个题库归一。
    let bank_bars = Signal::stored(
      (0..3)
        .map(|i| crate::kit_modern::DistBar {
          value: Signal::derive(move || {
            let counts = bank_counts.get();
            let max = counts.iter().copied().max().unwrap_or(0).max(1);
            counts[i] as f64 / max as f64 * 100.0
          }),
          label: Some(
            Signal::derive(move || {
              let counts = bank_counts.get();
              format!("{} · {}", ["A", "B", "C"][i], counts[i])
            })
            .into(),
          ),
          value_text: None,
        })
        .collect::<Vec<_>>(),
    );
    let create = move || create_group();

    let modern_list = move || {
      if loading.get() {
        // 骨架按题目卡的轮廓铺：数据到了不会有一次明显的高度跳变。
        return view! {
          <div class="flex flex-col gap-2.5">
            <span class="sr-only" role="status">{move || t("exam.loading")}</span>
            {(0..4)
              .map(|_| {
                view! {
                  <div class="md-panel md-panel-flush">
                    <div class="flex flex-col gap-2.5 p-3.5">
                      <span class="md-skel" style="height: 12px; width: 140px"></span>
                      <span class="md-skel" style="height: 16px; width: 78%"></span>
                      <span class="md-skel" style="height: 16px; width: 46%"></span>
                    </div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        }
        .into_any();
      }
      if load_failed.get() {
        return view! { <ErrorState title=Signal::derive(move || t("exam.load-failed")) on_retry=retry /> }
          .into_any();
      }
      if !has_any.get() {
        return view! {
          <EmptyState
            title=Signal::derive(move || t("exam.no-bookmarks-yet"))
            description=Signal::derive(move || t("exam.tap-the-bookmark-icon"))
            action_text=Signal::derive(move || t("exam.practice"))
            action_href="/practice".to_owned()
          />
        }
        .into_any();
      }
      if list_empty.get() {
        return view! {
          <EmptyState
            title=Signal::derive(move || t("exam.no-questions-in-this"))
            description=Signal::derive(move || t("exam.add-bookmarks-to-this"))
          />
        }
        .into_any();
      }
      view! {
        <div class="flex flex-col gap-2.5">
          <For
            each=page_items
            key=|q| q.stable_id().unwrap_or_default()
            children=move |q| {
              view! {
                <BookmarkCard
                  question=q
                  groups=groups
                  bookmarks=bookmarks
                  on_unbookmark=on_unbookmark
                  on_set_group=Callback::new(set_group)
                />
              }
            }
          />
        </div>
        <LoadMore visible=visible total=total step=PAGE />
      }
      .into_any()
    };

    return view! {
      <div class="md-root">
        <div class="md-page">
          <crate::kit_modern::ModernPageHead
            title=Signal::derive(move || t("exam.bookmarks-title"))
            subtitle=Signal::derive(move || t("exam.bookmarks-lede"))
            actions=ViewFn::from(move || {
              view! {
                <Badge tone=BadgeTone::Blue>{move || t("exam.bookmarks-data-badge")}</Badge>
              }
            })
          />
          <div class="flex flex-col gap-4">
            // ---------- 收藏概览 / OVERVIEW ----------
            <section class="md-panel md-panel-flush">
              <div class="md-section-title">
                <h2 class="min-w-0">{move || t("exam.bookmarks-overview-panel")}</h2>
                <span class="md-card-meta md-label">
                  {move || t("exam.bookmarks-overview-kicker")}
                </span>
              </div>
              <div class="flex flex-col gap-2.5 p-3.5">
                <div class="md-stat-grid">
                  <crate::kit_modern::ModernStatCard
                    value=Signal::derive(move || Some(total_count.get()))
                    label=Signal::derive(move || t("exam.bookmarks-total"))
                    kicker=Signal::derive(move || t("exam.bookmarks-stat-kicker-bookmarks"))
                  />
                  <crate::kit_modern::ModernStatCard
                    value=Signal::derive(move || Some(group_count.get()))
                    label=Signal::derive(move || t("exam.group"))
                    kicker=Signal::derive(move || t("exam.bookmarks-stat-kicker-groups"))
                  />
                  <crate::kit_modern::ModernStatCard
                    value=Signal::derive(move || Some(loose_count.get()))
                    label=Signal::derive(move || t("exam.ungrouped"))
                    kicker=Signal::derive(move || t("exam.bookmarks-stat-kicker-loose"))
                  />
                  <crate::kit_modern::ModernStatCard
                    value=Signal::stored(None)
                    value_text=bank_value
                    label=Signal::derive(move || t("exam.bookmarks-bank-stat"))
                    kicker=Signal::derive(move || t("exam.bookmarks-stat-kicker-bank"))
                  />
                </div>
                <div class="md-chart-pair">
                  <div class="md-panel md-panel-flush">
                    <div class="md-section-title">
                      <h3 class="min-w-0">{move || t("exam.bookmarks-group-dist")}</h3>
                      <span class="md-card-meta md-label">
                        {move || t("exam.bookmarks-group-dist-kicker")}
                      </span>
                    </div>
                    <div class="flex flex-col gap-2.5 p-3.5">
                      <crate::kit_modern::ModernDistRows rows=group_rows />
                      <p class="md-muted md-sm">{move || {
                          tf(
                            "exam.bookmarks-loose-note",
                            &[&loose_count.get().to_string()],
                          )
                      }}</p>
                    </div>
                  </div>
                  <div class="md-panel md-panel-flush">
                    <div class="md-section-title">
                      <h3 class="min-w-0">{move || t("exam.bookmarks-bank-dist")}</h3>
                      <span class="md-card-meta md-label">
                        {move || t("exam.bookmarks-bank-dist-kicker")}
                      </span>
                    </div>
                    <div class="p-3.5">
                      <crate::kit_modern::ModernDistBars bars=bank_bars />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            // ---------- 分组管理 / GROUPS ----------
            <section class="md-panel md-panel-flush">
              <div class="md-section-title">
                <h2 class="min-w-0">{move || t("exam.bookmarks-groups-panel")}</h2>
                <span class="md-card-meta md-label">
                  {move || t("exam.bookmarks-groups-kicker")}
                </span>
              </div>
              <div class="flex flex-col gap-2.5 p-3.5">
                <div class="flex flex-wrap items-center gap-2.5">
                  <div class="flex min-w-60 flex-1 items-center gap-2.5">
                    <crate::kit_modern::ModernInput
                      value=new_group
                      on_input=Callback::new(move |v: String| new_group.set(v))
                      placeholder=Signal::derive(move || t("exam.new-group-name"))
                      aria_label=Signal::derive(move || t("exam.new-group-name"))
                      class="flex-1"
                    />
                    <Button
                      variant=Variant::Secondary
                      size=Size::Sm
                      on_click=Callback::new(move |_| create())
                    >
                      {move || t("exam.new-group")}
                    </Button>
                  </div>
                  <ButtonLink variant=Variant::Outline size=Size::Sm href="/print?src=bookmarks">
                    {move || t("learning.print")}
                  </ButtonLink>
                </div>
                // 筛选胶囊：全部 / 未分组 / 各分组（带计数与删除 ×，设计板的可关闭 chip）。
                <div class="md-chip-row">
                  <ChipTag
                    selected=Signal::derive(move || matches!(group_filter.get(), Filter::All))
                    on_select=Callback::new(move |_| group_filter.set(Filter::All))
                  >
                    {move || t("exam.all")}
                  </ChipTag>
                  <ChipTag
                    selected=Signal::derive(move || {
                        matches!(group_filter.get(), Filter::Ungrouped)
                    })
                    on_select=Callback::new(move |_| group_filter.set(Filter::Ungrouped))
                  >
                    {move || t("exam.ungrouped")}
                  </ChipTag>
                  {move || {
                    // 只借 name 与题数：`.get()` 会把所有分组的 id 向量整体克隆一遍，
                    // 分组一变（增删 / 改归属）就整组重算，几百道收藏时是几千次 String 克隆。
                    groups
                      .with(|gs| {
                        gs.groups
                          .iter()
                          .map(|g| (g.name.clone(), g.ids.len()))
                          .collect::<Vec<_>>()
                      })
                      .into_iter()
                      .map(|(name, count)| {
                        let filter_name = name.clone();
                        let select_name = name.clone();
                        let del_name = name.clone();
                        view! {
                          <ChipTag
                            selected=Signal::derive(move || {
                                matches!(group_filter.get(), Filter::Group(n) if n == filter_name)
                            })
                            on_select=Callback::new(move |_| {
                                group_filter.set(Filter::Group(select_name.clone()))
                            })
                            count=Signal::stored(count)
                            on_remove=Callback::new(move |_| delete_group(del_name.clone()))
                            remove_label=Signal::derive(move || t("exam.delete-this-group"))
                          >
                            {name}
                          </ChipTag>
                        }
                      })
                      .collect_view()
                  }}
                </div>
              </div>
            </section>

            // ---------- 收藏列表 / LIST ----------
            <section class="md-panel md-panel-flush md-panel-inset">
              <div class="md-section-title">
                <h2 class="min-w-0">{move || t("exam.bookmarks-list-panel")}</h2>
                <ResultCount
                  count=Signal::derive(move || total.get())
                  pending=loading
                  class="md-card-meta md-label"
                />
              </div>
              <div class="flex flex-col gap-2.5 p-3.5">{modern_list}</div>
            </section>
          </div>
        </div>
      </div>
    }
    .into_any();
  }

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.bookmarks")
        subtitle=move || t("exam.key-questions-bookmarked-during")
        actions=ViewFn::from(move || {
          view! {
            <span class="border px-3 py-1 text-xs text-muted-foreground">
              {move || tp("common.questions-total", questions.get().len(), &[&(questions.get().len()).to_string()])}
            </span>
            <ButtonLink
              href="/print?src=bookmarks"
              variant=Variant::Outline
              size=Size::Sm
            >{move || t("learning.print")}</ButtonLink>
          }
        })
      >
        <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 pb-3">
          <Input
            value=new_group
            on_change=Callback::new(move |v: String| new_group.set(v))
            placeholder=Signal::derive(move || t("exam.new-group-name"))
            class="w-40"
          />
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| create_group())
          >
            {move || t("exam.new-group")}
          </Button>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" class=move || filter_tab(group_filter.get() == Filter::All) on:click=move |_| group_filter.set(Filter::All)>
              {move || t("exam.all")}
            </button>
            <button type="button" class=move || filter_tab(group_filter.get() == Filter::Ungrouped) on:click=move |_| group_filter.set(Filter::Ungrouped)>
              {move || t("exam.ungrouped")}
            </button>
            {move || {
              // 与现代风同一条理由：只借 name 与题数，不整体克隆 id 向量。
              groups.with(|gs| {
                gs.groups
                  .iter()
                  .map(|g| (g.name.clone(), g.ids.len()))
                  .collect::<Vec<_>>()
              }).into_iter().map(|(label_name, count)| {
                let class_name = label_name.clone();
                let click_name = label_name.clone();
                let del_name = label_name.clone();
                view! {
                  <span class="inline-flex items-center gap-1">
                    <button
                      type="button"
                      class=move || filter_tab(group_filter.get() == Filter::Group(class_name.clone()))
                      on:click=move |_| group_filter.set(Filter::Group(click_name.clone()))
                    >
                      {label_name.clone()} " " <span class="tabular-nums">{count}</span>
                    </button>
                    <button
                      type="button"
                      class="text-muted-foreground/60 transition-colors hover:text-hp-text"
                      aria-label=move || t("exam.delete-this-group")
                      on:click=move |_| delete_group(del_name.clone())
                    >
                      "×"
                    </button>
                  </span>
                }
              }).collect_view()
            }}
          </div>
        </div>
      </PageHeader>

      <PageContainer class="space-y-4">
        {move || {
          if loading.get() {
            view! {
              <div class="space-y-3">
                <span class="sr-only" role="status">{move || t("exam.loading")}</span>
                {(0..4)
                  .map(|_| {
                    view! {
                      <div class=crate::kit::card_pad_class()>
                        <Skeleton class="h-3 w-32" />
                        <Skeleton class="mt-3 h-4 w-3/4" />
                      </div>
                    }
                  })
                  .collect_view()}
              </div>
            }
              .into_any()
          } else if load_failed.get() {
            view! { <ErrorState title=Signal::derive(move || t("exam.load-failed")) on_retry=retry /> }
              .into_any()
          } else if !has_any.get() {
            view! {
              <EmptyState
                title=Signal::derive(move || t("exam.no-bookmarks-yet"))
                description=Signal::derive(move || t("exam.tap-the-bookmark-icon"))
              />
            }
            .into_any()
          } else if list_empty.get() {
            view! {
              <EmptyState title=Signal::derive(move || t("exam.no-questions-in-this")) description=t("exam.add-bookmarks-to-this") />
            }
            .into_any()
          } else {
            view! {
              <For
                each=page_items
                key=|q| q.stable_id().unwrap_or_default()
                children=move |q| {
                  view! {
                    <BookmarkCard
                      question=q
                      groups=groups
                      bookmarks=bookmarks
                      on_unbookmark=on_unbookmark
                      on_set_group=Callback::new(set_group)
                    />
                  }
                }
              />
              <LoadMore visible=visible total=total step=PAGE class="w-full" />
            }
            .into_any()
          }
        }}
      </PageContainer>
    </div>
  }
  .into_any()
}
