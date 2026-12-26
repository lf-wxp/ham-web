//! 知识卡片页：页头 + 卡组胶囊 + 翻卡 / 评级 / 掌握度 / 队列。
//!
//! 现代风按设计板 `docs/design/modern/s9/src/pages/review.js` 的两栏布局落地；
//! 像素风保留旧版单列布局。

use ham_web_core::card_review::{Deck, DeckReading, Grade};
use leptos::ev;
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_query_map;
use wasm_bindgen::JsCast;

use crate::components::common::{EmptyState, PageContainer, PageHeader, SectionCard, Skeleton};
use crate::gesture::{Swipe, swipe_handlers};
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernPageHead, ModernPanelBody};
use crate::morse_audio::play_morse;
use crate::ui::{Badge, BadgeTone, Button, Chip, ChipGroup, ChipToggle, Size, Tooltip, Variant};
use crate::util::{local_today, now_ms, set_title};

use super::flip_card::FlipCard;
use super::mastery_panel::MasteryPanel;
use super::queue_panel::QueuePanel;
use super::{Card, DeckStats, MORSE_WPM, load_cards, load_schedule, save_schedule};

fn typing_in_field(e: &web_sys::KeyboardEvent) -> bool {
  e.target()
    .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
    .is_some_and(|el| {
      matches!(el.tag_name().as_str(), "INPUT" | "TEXTAREA" | "SELECT")
        || el.closest("[role=dialog]").ok().flatten().is_some()
    })
}

#[component]
pub fn CardsPage() -> impl IntoView {
  set_title("shell.study-cards");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  let modern = crate::kit::is_modern_at_mount();
  let query = use_query_map();
  let schedule = RwSignal::new(load_schedule());
  let initial = query
    .with_untracked(|q| q.get("deck").and_then(|d| Deck::from_param(&d)))
    .or_else(|| {
      schedule.with_untracked(|s| {
        s.due_by_deck(now_ms())
          .into_iter()
          .max_by_key(|&(_, n)| n)
          .map(|(d, _)| d)
      })
    })
    .unwrap_or(Deck::QCode);
  let deck = RwSignal::new(initial);
  let weak_only = RwSignal::new(false);
  let cards = RwSignal::new(None::<Vec<Card>>);
  let queue = RwSignal::new(Vec::<String>::new());
  let pos = RwSignal::new(0usize);
  let revealed = RwSignal::new(false);
  let feedback = RwSignal::new(None::<String>);
  let reviewed = RwSignal::new(0usize);
  // 评级后下一张卡面接过焦点（评级按钮随 `revealed=false` 变禁用，焦点会掉回 `body`）。
  let refocus = RwSignal::new(false);

  Effect::new(move |_| {
    let d = deck.get();
    let weak = weak_only.get();
    // 队列与卡片一起清空：加载期间读数面板看到的是「空」，不是上一个卡组的残影。
    cards.set(None);
    queue.set(Vec::new());
    feedback.set(None);
    refocus.set(false);
    spawn_local(async move {
      let list = load_cards(d).await;
      if deck.get_untracked() != d {
        return;
      }
      let mut ids: Vec<String> = list.iter().map(|c| c.id.clone()).collect();
      if weak {
        ids.retain(|id| {
          schedule.with_untracked(|s| s.cards.get(id).is_none_or(|c| c.s_level() < 5))
        });
      }
      queue.set(schedule.with_untracked(|s| s.queue(d, &ids, now_ms(), &local_today())));
      pos.set(0);
      revealed.set(false);
      reviewed.set(0);
      cards.set(Some(list));
    });
  });

  let current = Memo::new(move |_| {
    let id = queue.with(|q| q.get(pos.get()).cloned())?;
    cards.with(|c| c.as_ref()?.iter().find(|c| c.id == id).cloned())
  });

  // 只翻开、不收回：键盘 / 滑动 / 像素风卡面都走它（原先就是幂等的）。
  let reveal = move || {
    if current.get_untracked().is_none() || revealed.get_untracked() {
      return;
    }
    revealed.set(true);
    if let Some(code) = current.get_untracked().and_then(|c| c.morse) {
      play_morse(code, MORSE_WPM);
    }
  };
  // 开关：只有现代风的卡面按钮与「翻卡 / 收起释义」按钮用，已翻开时再点一次收回去。
  let flip = move || {
    if revealed.get_untracked() {
      revealed.set(false);
    } else {
      reveal();
    }
  };

  let grade = move |g: Grade| {
    let Some(card) = current.get_untracked() else {
      return;
    };
    if !revealed.get_untracked() {
      return;
    }
    let mut days = 0.0;
    schedule.update(|s| {
      days = s.grade(&card.id, g, now_ms(), &local_today());
      save_schedule(s);
    });
    // 忘了的卡放到本轮末尾，趁热再记一遍
    if g == Grade::Again {
      queue.update(|q| q.push(card.id.clone()));
    }
    feedback.set(Some(super::days_label(days)));
    reviewed.update(|n| *n += 1);
    refocus.set(modern);
    revealed.set(false);
    pos.update(|p| *p += 1);
  };

  let handle = window_event_listener(ev::keydown, move |e| {
    if e.repeat()
      || e.ctrl_key()
      || e.meta_key()
      || e.alt_key()
      || typing_in_field(&e)
      || crate::shortcuts::modal_is_open()
    {
      return;
    }
    match e.key().as_str() {
      " " | "Enter" if !revealed.get_untracked() && current.get_untracked().is_some() => {
        e.prevent_default();
        reveal();
      }
      "1" => grade(Grade::Again),
      "2" => grade(Grade::Hard),
      "3" => grade(Grade::Good),
      _ => {}
    }
  });
  on_cleanup(move || handle.remove());

  let (swipe_start, swipe_end) = swipe_handlers(Callback::new(move |s| {
    match (revealed.get_untracked(), s) {
      (false, _) => reveal(),
      (true, Swipe::Right) => grade(Grade::Good),
      (true, Swipe::Left) => grade(Grade::Again),
    }
  }));

  let chip = move |d: Deck| {
    let due = move || schedule.with(|s| s.due_by_deck(now_ms()).get(&d).copied().unwrap_or(0));
    let label = view! {
      {move || crate::data::core_text_tracked(d.label())}
      {move || (due() > 0).then(|| {
        if modern {
          view! { <span class="md-chip-count">{due()}</span> }.into_any()
        } else {
          view! {
            <span class="bg-gold/20 px-1.5 tabular-nums text-gold-text">{due()}</span>
          }
            .into_any()
        }
      })}
    }
    .into_any();
    view! { <Chip value=d.label().to_owned()>{label}</Chip> }.into_any()
  };

  let progress = move || {
    let d = deck.get();
    let ids: Vec<String> = cards.with(|c| {
      c.as_ref()
        .map(|l| l.iter().map(|c| c.id.clone()).collect())
        .unwrap_or_default()
    });
    let (learned, mature) = schedule.with(|s| s.progress(&ids));
    let left = schedule.with(|s| s.new_left(d, &local_today()));
    tp(
      "common.cards-learned-mature-new",
      ids.len(),
      &[
        &(ids.len()).to_string(),
        &(learned).to_string(),
        &(mature).to_string(),
        &(left).to_string(),
      ],
    )
  };

  // 记忆巩固分段条：熟记（≥21 天）与学习中（已学未熟记）占当前卡组的比例。
  let mastery_bar = move || {
    // 订阅 deck 变化（切换卡组时重算），计算本身只用 cards / schedule。
    let _ = deck.get();
    let ids: Vec<String> = cards.with(|c| {
      c.as_ref()
        .map(|l| l.iter().map(|c| c.id.clone()).collect())
        .unwrap_or_default()
    });
    let (learned, mature) = schedule.with(|s| s.progress(&ids));
    let total = ids.len();
    (total > 0).then(|| {
      let pct = |n: usize, total: usize| -> String {
        format!("{:.2}%", n as f64 / total as f64 * 100.0)
      };
      let mature_w = pct(mature, total);
      let learned_w = pct(learned - mature, total);
      let tip = tf("learning.learned-mature", &[&learned.to_string(), &mature.to_string()]);
      view! {
        <Tooltip class="w-full" label=tip.clone()>
          <div
            data-testid="card-mastery-bar"
            class="flex h-2 w-full overflow-hidden bg-muted outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-ring"
            tabindex="0"
            role="img"
            aria-label=tip
          >
            <div class="bg-win/70" style=format!("width: {mature_w}")></div>
            <div class="bg-xp/70" style=format!("width: {learned_w}")></div>
          </div>
        </Tooltip>
      }
    })
  };

  // ---------- 现代风：设计板 review 板 ----------
  if modern {
    // 卡组读数：统计口径在 `ham_web_core::card_review::Schedule::deck_reading`（带单测），
    // 这里只订阅。拆成两层：评级只改 `pos` 时，遍历整个卡组的那一层不重算。
    let reading = Memo::new(move |_| {
      schedule.with(|s| {
        cards.with(|list| {
          queue.with(|q| match list {
            Some(list) => s.deck_reading(list.iter().map(|c| c.id.as_str()), q),
            None => DeckReading::default(),
          })
        })
      })
    });
    let stats = Memo::new(move |_| {
      let r = reading.get();
      DeckStats {
        learned: r.learned,
        mature: r.mature,
        total: r.total,
        queue: queue.with(Vec::len),
        remaining: queue.with(|q| q.len().saturating_sub(pos.get())),
        new_left: schedule.with(|s| s.new_left(deck.get(), &local_today())),
        avg_units: r.avg_units,
        queue_levels: r.queue_levels,
      }
    });

    // 队列为空时连同读数的外壳一起撤下，避免标题旁留下占位和间距。
    let position = ViewFn::from(move || {
      current.with(Option::is_some).then(|| {
        let text = tf(
          "common.card",
          &[
            &(pos.get() + 1).to_string(),
            &queue.with(Vec::len).to_string(),
          ],
        );
        view! { <span class="md-card-meta md-label">{text}</span> }
      })
    });

    let card_body = move || {
      if cards.with(Option::is_none) {
        return view! {
          <ModernPanelBody stack=true class="min-h-[180px] items-center justify-center gap-4">
            <span class="sr-only" role="status">{move || t("exam.loading-cards")}</span>
            <Skeleton class="h-3 w-20" />
            <Skeleton class="h-8 w-2/3" />
            <Skeleton class="h-3 w-1/3" />
          </ModernPanelBody>
        }
        .into_any();
      }
      let Some(card) = current.get() else {
        let other: Vec<(Deck, usize)> = schedule.with(|s| {
          s.due_by_deck(now_ms())
            .into_iter()
            .filter(|&(d, n)| d != deck.get_untracked() && n > 0)
            .collect()
        });
        let title = Signal::derive(move || {
          if weak_only.get() {
            t("learning.no-weak-cards")
          } else {
            tf("common.today-s-cards-are", &[deck.get().label()])
          }
        });
        let weak = weak_only.get();
        let description = Signal::derive(move || {
          if reviewed.get() > 0 {
            tp(
              "common.reviewed-cards-this-round",
              reviewed.get(),
              &[&reviewed.get().to_string()],
            )
          } else {
            t("exam.due-cards-and-new")
          }
        });
        let actions = other
          .into_iter()
          .map(|(d, n)| {
            view! {
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| deck.set(d))
              >
                {tf("common.review-with-count", &[d.label(), &n.to_string()])}
              </Button>
            }
          })
          .collect_view();
        // 与像素风一致：「只看薄弱卡」打开时没有「到期的卡片和新卡…」这句解释（它在说另一件事）。
        let empty = if weak {
          view! { <EmptyState plain=true title=title /> }.into_any()
        } else {
          view! { <EmptyState plain=true title=title description=description /> }.into_any()
        };
        return view! {
          <ModernPanelBody stack=true class="min-h-[180px] justify-center">
            {empty}
            <div class="flex flex-wrap justify-center gap-2">{actions}</div>
          </ModernPanelBody>
        }
        .into_any();
      };
      // FlipCard 在动态闭包里渲染：换卡时整个视图重建、组件重新挂载。卡面内容的克隆
      // （front/back）与 `refocus` 焦点接力都依赖这条不变量；不要把它提到静态位置
      // 或加 `key` 持久化，否则两处都会静默失效。
      view! {
        <FlipCard
          card=card
          revealed=revealed
          on_flip=Callback::new(move |_| flip())
          refocus=refocus
        />
      }
      .into_any()
    };

    let status = move || {
      feedback
        .get()
        .unwrap_or_else(|| t("exam.after-flipping-swipe-right"))
    };
    let grade_disabled = Signal::derive(move || !revealed.get());

    let deck_badge = ViewFn::from(move || {
      view! {
        <Badge tone=BadgeTone::Blue>
          {move || tf("exam.deck-badge", &[&deck.get().param().to_uppercase()])}
        </Badge>
      }
    });

    return view! {
      <div class="md-root">
        <div class="md-page">
          <ModernPageHead
            title=Signal::derive(move || t("shell.study-cards"))
            subtitle=Signal::derive(move || t("exam.reviews-follow-a-forgetting"))
            badge=deck_badge
          />
          <div class="flex flex-col gap-4">
            <ChipGroup
              value=Signal::derive(move || deck.get().label().to_owned())
              on_change=Callback::new(move |v: String| {
                if let Some(d) = Deck::ALL.into_iter().find(|d| d.label() == v) {
                  deck.set(d);
                }
              })
              aria_label=Signal::derive(move || t("exam.deck"))
              class="gap-1.5"
            >
              {Deck::ALL.into_iter().map(chip).collect_view()}
            </ChipGroup>
            <div class="md-cols-7-5">
              // 触屏滑动（翻面后右滑「记得」、左滑「忘了」）绑在整根左栏上：与状态行的提示一致。
              <div
                class="flex min-w-0 flex-col gap-2.5"
                on:touchstart=swipe_start
                on:touchend=swipe_end
              >
                <SectionCard
                  title=Signal::derive(move || t("exam.card-panel"))
                  actions=position
                  class="md-panel-inset min-h-[250px]"
                >
                  {card_body}
                </SectionCard>
                <div class="md-panel md-panel-flush">
                  <ModernPanelBody stack=true class="gap-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant=Variant::Outline
                        size=Size::Sm
                        disabled=grade_disabled
                        on_click=Callback::new(move |_| grade(Grade::Again))
                      >
                        {move || t("exam.forgot")}
                        <kbd class="ml-1 hidden text-xs opacity-60 sm:inline">"1"</kbd>
                      </Button>
                      <Button
                        variant=Variant::Outline
                        size=Size::Sm
                        disabled=grade_disabled
                        on_click=Callback::new(move |_| grade(Grade::Hard))
                      >
                        {move || t("exam.unsure")}
                        <kbd class="ml-1 hidden text-xs opacity-60 sm:inline">"2"</kbd>
                      </Button>
                      <Button
                        variant=Variant::Default
                        size=Size::Sm
                        disabled=grade_disabled
                        tx=true
                        on_click=Callback::new(move |_| grade(Grade::Good))
                      >
                        {move || t("exam.remember-button")}
                        <kbd class="ml-1 hidden text-xs opacity-70 sm:inline">"3"</kbd>
                      </Button>
                    </div>
                    <p class="md-muted text-xs" role="status">{status}</p>
                  </ModernPanelBody>
                </div>
              </div>
              <div class="flex min-w-0 flex-col gap-2.5">
                <MasteryPanel stats=stats />
                <QueuePanel weak_only=weak_only stats=stats />
              </div>
            </div>
          </div>
        </div>
      </div>
    }
    .into_any();
  }

  // ---------- 像素风：沿用旧版单列 ----------
  let card_view = move || {
    if cards.with(Option::is_none) {
      // 首屏数据未到时铺骨架卡（轮廓占位，避免 spinner 消失瞬间的高度跳变）。
      return view! {
        <div class=crate::kit::card_class_with("p-6")>
          <span class="sr-only" role="status">{move || t("exam.loading-cards")}</span>
          <Skeleton class="h-3 w-20" />
          <Skeleton class="mt-4 h-6 w-2/3" />
          <Skeleton class="mt-2.5 h-4 w-1/3" />
          <Skeleton class="mt-8 h-3 w-full" />
          <Skeleton class="mt-2.5 h-3 w-5/6" />
        </div>
      }
      .into_any();
    }
    let Some(c) = current.get() else {
      let other: Vec<(Deck, usize)> = schedule.with(|s| {
        s.due_by_deck(now_ms())
          .into_iter()
          .filter(|&(d, n)| d != deck.get_untracked() && n > 0)
          .collect()
      });
      return view! {
        <div class="space-y-3 py-10 text-center">
          <p class="text-base">
            {move || if weak_only.get() {
              t("learning.no-weak-cards")
            } else {
              tf("common.today-s-cards-are", &[(deck.get_untracked().label())])
            }}
          </p>
          {move || (!weak_only.get()).then(|| view! {
            <p class="text-sm text-muted-foreground">
              {move || if reviewed.get() > 0 { tp("common.reviewed-cards-this-round", reviewed.get(), &[&(reviewed.get()).to_string()]) } else { t("exam.due-cards-and-new") }}
            </p>
          })}
          <div class="flex flex-wrap justify-center gap-2">
            {other.into_iter().map(|(d, n)| view! {
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| deck.set(d))
              >
                {tf("common.review-with-count", &[(d.label()), &(n).to_string()])}
              </Button>
            }).collect_view()}
          </div>
        </div>
      }
      .into_any();
    };
    let total = queue.with(Vec::len);
    let speak = c.speak.clone();
    let morse = c.morse;
    view! {
      <div on:touchstart=swipe_start on:touchend=swipe_end class="space-y-4">
        <div class="flex items-center justify-between text-xs text-muted-foreground">
          <span class="tabular-nums">{tf("common.card", &[&(pos.get() + 1).to_string(), &(total).to_string()])}</span>
          <span>{move || feedback.get().unwrap_or_default()}</span>
        </div>
        <button
          type="button"
          class=crate::kit::card_class_with("flex min-h-48 w-full flex-col items-center justify-center gap-2 p-6 text-center shadow-sm")
          on:click=move |_| reveal()
        >
          // 卡面上的字符（摩斯码 / 字母）就是这张卡的内容，必须留在无障碍名里：
          // 挂 `aria-label` 会把它整个盖掉，读屏只听到「翻面查看答案」，看不到在学什么。
          <span class="sr-only">
            {move || if revealed.get() { t("knowledge.back-of-the-card") } else { t("knowledge.flip-to-see-the") }}
          </span>
          <span class="font-mono text-3xl tracking-wide">{c.front.clone()}</span>
          {c.hint.clone().filter(|_| !revealed.get_untracked()).map(|h| view! { <span class="text-xs text-muted-foreground">{h}</span> })}
          {move || revealed.get().then(|| {
            let c = c.clone();
            view! {
              <span class="mt-3 border-t pt-3 text-base leading-relaxed" data-testid="card-back">{c.back}</span>
              {c.detail.map(|d| view! { <span class="text-xs text-muted-foreground">{d}</span> })}
            }
          })}
          {move || (!revealed.get()).then(|| view! { <span class="mt-3 text-xs text-muted-foreground">{move || t("exam.click-press-space-or")}</span> })}
        </button>
        <div class="flex flex-wrap items-center justify-center gap-2">
          {speak.map(|w| view! {
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              on_click=Callback::new(move |_| crate::speech::speak_en(&w))
            >{move || t("exam.read-aloud")}</Button>
          })}
          {morse.map(|code| view! {
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              on_click=Callback::new(move |_| play_morse(code, MORSE_WPM))
            >{move || t("exam.preview")}</Button>
          })}
        </div>
        <div class="grid grid-cols-3 gap-2">
          <Button
            variant=Variant::Outline
            size=Size::Default
            disabled=Signal::derive(move || !revealed.get())
            on_click=Callback::new(move |_| grade(Grade::Again))
          >
            {move || t("exam.forgot")} <kbd class="ml-1 hidden text-xs text-muted-foreground sm:inline">"1"</kbd>
          </Button>
          <Button
            variant=Variant::Outline
            size=Size::Default
            disabled=Signal::derive(move || !revealed.get())
            on_click=Callback::new(move |_| grade(Grade::Hard))
          >
            {move || t("exam.unsure")} <kbd class="ml-1 hidden text-xs text-muted-foreground sm:inline">"2"</kbd>
          </Button>
          <Button
            variant=Variant::Default
            size=Size::Default
            disabled=Signal::derive(move || !revealed.get())
            on_click=Callback::new(move |_| grade(Grade::Good))
          >
            {move || t("exam.remember-button")} <kbd class="ml-1 hidden text-xs opacity-70 sm:inline">"3"</kbd>
          </Button>
        </div>
        <p class="text-center text-xs text-muted-foreground">{move || t("exam.after-flipping-swipe-right")}</p>
      </div>
    }
    .into_any()
  };

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      // 页头走 `PageHeader`（与全站一致：吸顶 + `pxl-title` + 主色左轨）。
      // 以前是页内手写的 `<h1 class="text-base">`：标题用的是正文字体、没有响应式字号，
      // 和别的页面放在一起看就是「另一套标题」。
      <PageHeader
        title=Signal::derive(move || t("shell.study-cards"))
        subtitle=Signal::derive(move || t("exam.reviews-follow-a-forgetting"))
      />
      <PageContainer class="space-y-4 py-6">
        <ChipGroup
        value=Signal::derive(move || deck.get().label().to_owned())
        on_change=Callback::new(move |v: String| {
          if let Some(d) = Deck::ALL.into_iter().find(|d| d.label() == v) {
            deck.set(d);
          }
        })
        aria_label=Signal::derive(move || t("exam.deck"))
        class="flex-nowrap overflow-x-auto pb-1"
      >
        {Deck::ALL.into_iter().map(chip).collect_view()}
      </ChipGroup>
        <div class="flex flex-wrap items-center gap-2">
          <ChipToggle
            active=weak_only
            on_change=Callback::new(move |v: bool| weak_only.set(v))
          >
            {view! { {move || t("learning.only-weak-cards")} }.into_any()}
          </ChipToggle>
          <p class="text-xs text-muted-foreground tabular-nums">{progress}</p>
        </div>
        {mastery_bar}
        {card_view}
      </PageContainer>
    </div>
  }
  .into_any()
}
