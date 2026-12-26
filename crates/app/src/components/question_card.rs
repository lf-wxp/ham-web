//! 题目卡片：题干、附图、选项（单选/多选），可选即时显示答案。

use ham_web_core::question::AnswerGate;
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;

use crate::components::common::{OptionMark, OptionVerdict, PreviewableImage};
use crate::i18n::{t, tf};
use crate::icons::{Icon, IconKind};
use crate::speech;
use crate::ui::{
  Badge, BadgeTone, Button, CARD_HEADER, Checkbox, Label, Led, LedState, LedTone, RadioGroup,
  RadioGroupItem, Size, Tooltip, Variant, card_class, card_content_class, card_title_class,
};
use crate::util::unique_id;

/// 选项行的选中态与判分态：**形状不动**（单选是切角八边形、多选是方形，改了会破坏辨识），
/// 用「整行浅底 + 左 2px 色条」表达状态。
///
/// - 未判分：选中 = 主色条 + 浅主色底；
/// - 判分后：正确选项 = 通关绿，用户选错的 = 危险红（同时行尾有 ✓ / ✗，不只靠颜色）。
///   判分配色是另一套语义，不与「选中」混用（`docs/ui/pixel.md` §2 硬规则 11）。
///
/// 只向左出血 8px（`-ml-2 pl-2`）：色条与浅底比文字更靠左，文字位置一动不动。
/// 不能向右出血——负的右外边距会让选项行溢出容器（`scrollWidth > clientWidth`），
/// 被布局审计判成「文本裁剪」。
fn option_row_class(selected: bool, verdict: OptionVerdict, modern: bool) -> &'static str {
  if modern {
    // 现代风：整行卡片式选项，选中 / 判分只换描边与浅底（`style/modern/kit.css` 的 `.md-opt*`）。
    return match (verdict, selected) {
      (OptionVerdict::Right, _) => "md-opt md-opt-right",
      (OptionVerdict::Wrong, _) => "md-opt md-opt-wrong",
      (OptionVerdict::None, true) => "md-opt md-opt-sel",
      (OptionVerdict::None, false) => "md-opt",
    };
  }
  match (verdict, selected) {
    (OptionVerdict::Right, _) => {
      "flex items-start gap-2 -ml-2 border-l-2 border-win bg-win/10 pl-2"
    }
    (OptionVerdict::Wrong, _) => {
      "flex items-start gap-2 -ml-2 border-l-2 border-destructive bg-destructive/10 pl-2"
    }
    (OptionVerdict::None, true) => {
      "flex items-start gap-2 -ml-2 border-l-2 border-primary bg-primary/5 pl-2"
    }
    (OptionVerdict::None, false) => {
      "flex items-start gap-2 -ml-2 border-l-2 border-transparent pl-2"
    }
  }
}

#[component]
pub fn QuestionCard(
  index: usize,
  total: usize,
  question: QuestionItem,
  #[prop(into)] selected: Signal<Vec<String>>,
  on_change: Callback<Vec<String>>,
  #[prop(into)] show_answer: Signal<bool>,
  #[prop(optional, into)] read_only: Signal<bool>,
  /// 未作答也直接显示正确答案（交卷后的回顾用）。
  ///
  /// 默认 `false`：练习页「允许显示答案」不等于「提前给答案」，没作答就画答案行会让练习
  /// 变成开卷。但考试交卷后已经结束作答，空白题的答案正是回顾最需要的信息，不该再让人
  /// 逐题点按钮。
  #[prop(optional)]
  reveal_unanswered: bool,
  /// 多选题要先点「检查答案」才判分（练习页开启）。
  ///
  /// 默认 `false`：对战 / 每日挑战这类由页面自己控制判分时机的场景不受影响。练习页开启，
  /// 因为多选题勾上第一个框就算「已作答」，答案行会当场亮出整套正确答案，后面的框照抄即可。
  #[prop(optional)]
  confirm_multiple: bool,
  /// 这道题此前是否已经「偷看」过答案（卡片按题重建，由调用方把记录带回来）。
  #[prop(optional)]
  peeked: bool,
  /// 用户主动点了「显示正确答案」时通知调用方。
  ///
  /// 为什么要通知：看过答案再点出来的「答对」不是自测结果，调用方需要据此不把它计为
  /// 掌握 / 连对 —— 只在卡片里藏一个本地布尔，统计层就无从知道。
  ///
  /// 注意：只有**主动点按钮**才算偷看。「先选 → 看到答案行 → 改成正确项」目前仍按最终作答计入
  /// （`e2e/tests/study.spec.ts`「自己答对的才计」把它当契约），这个口径是否合理见
  /// `docs/ui/pixel.md` §2 规则 11 的待决项，不在界面层擅自改统计语义。
  #[prop(optional, into)]
  on_reveal: Option<Callback<()>>,
  /// 判分结论的出口：判分可见后写 `Some(true)`（锁定）/ `Some(false)`（干扰），没判分时写 `None`。
  /// 练习页上方的读数屏（LOCK / QRM 两颗灯）读它；结论本身在结果卡 / 答案行（live region）。
  #[prop(optional)]
  verdict_out: Option<WriteSignal<Option<bool>>>,
  /// 现代风题卡头部的左标签（设计板 `s9-spread` 左件）。
  ///
  /// 默认由题卡自己按「分类码 分类名 / Q 题号」生成；只有考试页这种要在左标签里
  /// 追加「交卷前不显示对错」的页面才覆盖它。像素风不读这个 prop（沿用「第 N / M 题」）。
  #[prop(optional_no_strip)]
  head_lead: Option<Signal<String>>,
  /// 设计板式样头部的右标签（「A 类 · 单选」）。
  ///
  /// 默认由 `bank` + 题型拼成；考试页传自己的版本。像素风不读。
  #[prop(optional_no_strip)]
  head_meta: Option<Signal<String>>,
  /// 现代风卡头右端的第三件：状态标签（每日挑战的「已答 / 未答 / 答对 / 答错」）。
  ///
  /// 与 `head_meta` 同排、跟在题型标签后面（西语 320px 实测不溢出：左标签会让位，`daily_challenge.spec.ts` 守着），
  /// 色调由调用方包在题卡外层的 `data-state` 决定（`.md-q-state` 默认次要色，
  /// 页面样式按「已答 / 答对 / 答错」上色，每日挑战的外层是 `.md-daily-q`）。像素风不读。
  #[prop(optional_no_strip)]
  head_state: Option<Signal<String>>,
  /// 题库类别：现代风卡头右标签「A 类 · 单选」需要它。不传则只显示题型。
  ///
  /// 创建题卡时取一次值（不是响应式）：切题库一定会换题、从而重建题卡，所以不需要跟随。
  #[prop(optional_no_strip)]
  bank: Option<Bank>,
  /// 现代风：判分可见后挂在题卡下方的解析卡（判分结论 + 解析正文）。
  ///
  /// 全站做题页共用这一张卡；像素风不读它，仍由页面自己挂 `ExplanationCard`
  /// （各页的出现时机不同：练习看设置、对战只在答错、考试要交卷后，没法收进卡里）。
  #[prop(optional_no_strip)]
  explanation: Option<Signal<Option<String>>>,
  /// 解析正文是否展开（默认展示）；判分标题行不受它影响。
  #[prop(optional_no_strip)]
  show_explanation: Option<Signal<bool>>,
  /// 现代风：解析卡标题行改成 `aria-expanded` 开关、正文默认折叠（闪卡「先想后揭晓」用）。
  /// 像素风不读（像素闪卡本来就用折叠的 `ExplanationCard`）。
  #[prop(optional)]
  collapsible_explanation: bool,
  /// 未判分前不渲染选项（闪卡 / 错题闪卡的「先想答案再揭晓」）；两套皮肤都生效。
  #[prop(optional)]
  hide_options: bool,
  /// 隐藏选项下方的判分结论行（现代风练习页用设计板的解析卡承担结论，卡里不再重复一行）。
  #[prop(optional)]
  hide_verdict: bool,
  /// 显式提交模式：判分只在外部把 `submitted` 置为 `true` 后进行（练习页底栏的「提交答案」），
  /// 单选不会「点了选项就判分」；卡片自带的「检查答案」按钮随之隐藏。
  /// 不传则沿用原语义（单选选完即判、多选点检查答案）。
  #[prop(optional_no_strip)]
  require_submit: Option<Signal<bool>>,
  /// 选中后行尾的小标签（设计板考试页的「已锁定，可改」）。
  ///
  /// 只给「选中不等于判分」的场景：考试答题时选项立刻锁定但可以改，练习页有 LOCK / QRM 角标
  /// 与解析卡，不需要这条文字。像素风不渲染（它用选项行左端的色条表达选中）。
  #[prop(optional_no_strip)]
  selected_hint: Option<Signal<String>>,
  /// 题卡正文末尾的附加内容（设计板考试页的键位行）。
  ///
  /// 用 `ViewFn` 而不是 `Children`：调用点要在每次重建时按「是否已交卷」决定渲不渲染，
  /// 传一个闭包进来即可，不必把整段键位行搬到题卡外面。
  #[prop(optional_no_strip)]
  foot: Option<ViewFn>,
) -> impl IntoView {
  let base_id = unique_id("q");
  // 风格在组件挂载时定一次即可：练习页没有切风格的入口，切风格要走导航（页面会重建）。
  let modern = crate::kit::is_modern_at_mount();
  let input_class = if modern { "md-opt-input" } else { "mt-1" };
  let is_multiple = question.is_multiple();
  let answer_keys = question.answer_keys.clone();
  let answer_keys_sv = StoredValue::new(answer_keys.clone());
  let question_text = question.question.clone();
  let j_code = question.j_code().map(ToOwned::to_owned);
  // 像素风标题栏上的一级分类（「法规」）：题目带分类码时才有。它是 core 的中文原文，
  // 英 / 西语要靠知识库词典 —— 题卡被很多页面复用，词典拉取挂在这里而不是指望每个页面都挂。
  let top_key = question
    .codes
    .p
    .as_deref()
    .and_then(ham_web_core::categories::top_of)
    .map(|c| c.key);
  // 知识库词典：像素风卡头直接渲染分类名；现代风设计板式样的分类名由卡内默认
  // `head_lead` 拼好后同样走 `core_text_tracked`。不区分皮肤、只要有分类码就挂一次 ——
  // 调用方忘挂时卡内兜底，词典是共享资源，重复挂不会重复拉取。
  if top_key.is_some() {
    crate::data::use_knowledge_i18n();
  }
  let kind_label = question.kind.label();
  let pages = question.pages.and_then(|p| {
    let start = p.start?;
    Some(match p.end {
      Some(end) if end != start => format!("P.{start}-{end}"),
      _ => format!("P.{start}"),
    })
  });

  // 现代风卡头的默认两件：左「分类码 分类名 / Q 题号」、右「A 类 · 题型」。
  // 分类名是 `crates/core` 的中文原文，必须走可追踪的翻译查询，词典晚到时这一行才会跟着换。
  let lead_code = question.p_code().map(ToOwned::to_owned);
  let lead_name = question
    .p_code()
    .and_then(ham_web_core::categories::sub_category)
    .map(|c| c.name);
  let default_lead = Signal::derive(move || {
    let q = format!("{} {:02}", t("learning.rig-q"), index + 1);
    // 没有分类码的题（自编 / 旧数据）只留题号，不拼「— —」这种占位。
    let Some(code) = lead_code.as_deref() else {
      return q;
    };
    let name = lead_name.map_or_else(|| code.to_owned(), crate::data::core_text_tracked);
    format!("{code} {name} / {q}")
  });
  let default_meta = Signal::derive(move || {
    let kind = t(kind_label);
    bank.map_or_else(
      || kind.clone(),
      |b| format!("{} · {kind}", crate::i18n::bank_class(b.as_str())),
    )
  });
  let head_lead = head_lead.unwrap_or(default_lead);
  let head_meta = head_meta.unwrap_or(default_meta);

  let image = question.image().map(|src| {
    let (alt, title) = match &j_code {
      Some(j) => (
        tf("exam.no-image", &[(j.as_str())]),
        tf("exam.question-figure", &[(j.as_str())]),
      ),
      None => (t("exam.question-image"), t("exam.question-image")),
    };
    view! {
      <div class="mt-2">
        <PreviewableImage src=src.to_owned() alt=alt title=title />
      </div>
    }
  });

  // 手动「看答案」：不想作答、只想对一眼答案时用。它只展开答案行，不写作答，
  // 因此不会污染错题本与统计。
  let revealed = RwSignal::new(peeked);
  // 多选题「检查答案」：回到已作答的题（卡片按题重建）时视为已检查 —— 离开题目时那次作答
  // 已经计入统计，这里不该再让人重点一遍。
  //
  // 已知取舍：此时答案保持可见，改选项时答案会跟着变，等价于对这道题「开卷」。它与
  // 「先选 → 看到答案行 → 改成正确项」是同一件事，属于统计语义（`docs/ui/pixel.md` §2 规则 11 的
  // B1 / H15 待决），要改就同时改这里与 `study.spec.ts` 的契约，别在界面层单独动。
  // 设计板式样头部在现代风下是**唯一**的卡头（练习、考试、对战、每日挑战、闪卡、听题共用）；
  // 卡头只有左右两件标签，没有朗读按钮，也没有「显示正确答案」入口。
  let needs_check = require_submit.is_some() || (confirm_multiple && is_multiple);
  // 卡片自己的「检查答案」状态：显式提交模式下由外部 `submitted` 取代，不再使用。
  let checked = RwSignal::new(
    require_submit.is_none() && needs_check && !selected.with_untracked(Vec::is_empty),
  );
  let checked_now =
    move || require_submit.map_or_else(|| checked.get(), |submitted| submitted.get());

  // `show_answer` 是「允许显示答案」，不是「提前给答案」：没作答（也没主动展开）就不画
  // 这一行，否则练习页从第 1 题起就是开卷（错题本记下的也是「照着答案答」的行为）。
  // 判定本身在 core（`AnswerGate`，带单测），这里只把信号喂进去。
  let gate = move || AnswerGate {
    allowed: show_answer.get(),
    reveal_unanswered,
    revealed: revealed.get(),
    answered: selected.with(|s| !s.is_empty()),
    needs_check,
    checked: checked_now(),
  };
  // 判分结论（结果卡用）：没作答时是 `None`（回顾 / 闪卡的「看答案」），
  // 有作答才分对错。选项行的判分标记仍由 `verdict_of` 按同一个 gate 决定。
  let verdict = Signal::derive(move || {
    selected.with(|sel| {
      (!sel.is_empty())
        .then(|| answer_keys_sv.with_value(|ks| ham_web_core::question::same_set(sel, ks)))
    })
  });
  // 解析正文默认展开；练习页的「显示解析」开关只决定正文，判分标题行始终保留。
  let show_explanation = show_explanation.unwrap_or_else(|| Signal::stored(true));
  // 某个选项行在判分后的结论：正确项 / 用户选错的 / 无关。
  let verdict_of = move |key: &str, picked: bool| {
    if !gate().visible() {
      OptionVerdict::None
    } else if answer_keys_sv.with_value(|ks| ks.iter().any(|k| k == key)) {
      OptionVerdict::Right
    } else if picked {
      OptionVerdict::Wrong
    } else {
      OptionVerdict::None
    }
  };

  let options = if is_multiple {
    let items = question
      .options
      .clone()
      .into_iter()
      .map(|opt| {
        let key = StoredValue::new(opt.key.clone());
        let checked_sel =
          Signal::derive(move || selected.with(|s| key.with_value(|k| s.contains(k))));
        let verdict = Signal::derive(move || key.with_value(|k| verdict_of(k, checked_sel.get())));
        let toggle = Callback::new(move |on: bool| {
          if read_only.get_untracked() {
            return;
          }
          let k = key.get_value();
          let mut next = selected.get_untracked();
          next.retain(|x| *x != k);
          if on {
            next.push(k);
          }
          on_change.run(next);
        });
        view! {
          <label class=move || option_row_class(checked_sel.get(), verdict.get(), modern)>
            <Checkbox class=input_class checked=checked_sel on_change=toggle disabled=read_only />
            // 现代风：选项键是独立的 flex 列（设计板 `.s9-option` 的 `[key][text]` 两件，
            // 长选项折行时文字与键首行对齐）；像素风沿用行内加粗键 + 右边距。
            {if modern {
              view! {
                <span class="md-opt-key">{opt.key} " "</span>
                <span data-slot="option-text" class="min-w-0 flex-auto whitespace-pre-line">
                  {opt.text}
                </span>
              }
                .into_any()
            } else {
              view! {
                <span data-slot="option-text" class="whitespace-pre-line leading-6 text-base">
                  <strong class="mr-2">{opt.key} "."</strong>
                  {opt.text}
                </span>
              }
                .into_any()
            }}
            <OptionMark verdict=verdict />
            {modern
              .then(|| {
                selected_hint
                  .map(|hint| {
                    view! {
                      {move || {
                        (checked_sel.get() && !read_only.get())
                          .then(|| view! { <span class="md-opt-lock md-label">{move || hint.get()}</span> })
                      }}
                    }
                  })
              })}
          </label>
        }
      })
      .collect_view();
    view! { <div data-slot="option-group" class="grid gap-2">{items}</div> }.into_any()
  } else {
    let options = question.options.clone();
    let base_id = base_id.clone();
    // 单选值要在构建选项行之前就有：行的选中态（整行浅底 + 左主色条）由它驱动。
    let value = Signal::derive(move || selected.with(|s| s.first().cloned().unwrap_or_default()));
    // 选项必须在 RadioGroup 内部（其 context 提供之后）再构建
    let items = move || {
      options
        .clone()
        .into_iter()
        .map(|opt| {
          let id = format!("{base_id}-{index}-{}", opt.key);
          // 单选：整行是 `<Label>`（`for` 指向 Radio 控件），现代风里让 Label 自己当
          // 两列 flex（键列 + 文本列），与多选分支同一版式。
          let label_class = Signal::derive(move || {
            let base = if modern {
              if read_only.get() {
                "flex gap-3 whitespace-pre-line cursor-default"
              } else {
                "flex gap-3 whitespace-pre-line cursor-pointer"
              }
            } else if read_only.get() {
              "block whitespace-pre-line leading-6 text-base cursor-default"
            } else {
              "block whitespace-pre-line leading-6 text-base cursor-pointer"
            };
            base.to_owned()
          });
          let key = opt.key.clone();
          let verdict = {
            let key = key.clone();
            Signal::derive(move || verdict_of(&key, value.get() == key))
          };
          let row_class = {
            let key = key.clone();
            move || option_row_class(value.get() == key, verdict.get(), modern)
          };
          // 选中提示在事件闭包里比较题号：单独持有一份，避免与 `row_class` 争同一个 `key`。
          let hint_key = key.clone();
          view! {
            <div class=row_class>
              <RadioGroupItem class=input_class value=opt.key.clone() id=id.clone() disabled=read_only />
              <Label r#for=id class=label_class>
                {if modern {
                  view! {
                    <span class="md-opt-key">{opt.key} " "</span>
                    <span class="min-w-0 flex-auto">{opt.text}</span>
                  }
                    .into_any()
                } else {
                  view! {
                    <strong class="mr-2">{opt.key} "."</strong>
                    {opt.text}
                  }
                    .into_any()
                }}
              </Label>
              <OptionMark verdict=verdict />
              {modern
                .then(|| {
                  selected_hint
                    .map(|hint| {
                      view! {
                        {move || {
                          ((value.get() == hint_key) && !read_only.get())
                            .then(|| view! { <span class="md-opt-lock md-label">{move || hint.get()}</span> })
                        }}
                      }
                    })
                })}
            </div>
          }
        })
        .collect_view()
    };
    let on_value = Callback::new(move |v: String| {
      if !read_only.get_untracked() {
        on_change.run(if v.is_empty() { vec![] } else { vec![v] });
      }
    });
    // `RadioGroup` 默认 `gap-3`：表单里选项之间留 12px 好点。题卡的两种题型是同一张
    // 卡片里的并列选项，多选那边是 `grid gap-2`（8px），这里必须跟着收，否则同一道题
    // 换个题型、选项之间的空隙就变一次。
    view! {
      <RadioGroup value=value on_change=on_value disabled=read_only class="gap-2">
        {items()}
      </RadioGroup>
    }
    .into_any()
  };

  // 答案行：结论 = 图标 + 文字 + 动效三个通道（不只靠红绿），并住在常驻的 live region 里
  // —— 读屏用户作答后能听到「已答对 / 答错了」；节点必须先于内容存在，否则部分读屏器
  // 不播报「插入时就带内容」的区域。`empty:hidden`：没有内容时不占 `space-y-3` 的间距。
  let answer_line = move || {
    gate().visible().then(|| {
      let sel = selected.get();
      let correct = !sel.is_empty() && ham_web_core::question::same_set(&sel, &answer_keys);
      let verdict = (!sel.is_empty()).then(|| {
        if correct {
          if modern {
            view! {
              <span class="md-verdict md-verdict-right">
                "✓ " {move || t("exam.answered-correct")}
              </span>
            }
            .into_any()
          } else {
            view! {
              <span class="motion-pop ml-2 inline-flex items-center gap-1 align-middle text-base text-win-text">
                <Led tone=LedTone::Rx state=LedState::On />
                <Icon kind=IconKind::CheckCircle class="size-6" />
                {move || t("exam.answered-correct")}
              </span>
            }
            .into_any()
          }
        } else {
          let err = if is_multiple {
            ham_web_core::question::multi_error_kind(&sel, &answer_keys)
              .map(|e| format!(" · {}", e.label()))
              .unwrap_or_default()
          } else {
            String::new()
          };
          if modern {
            view! {
              <span class="md-verdict md-verdict-wrong">
                "✗ " {move || t("exam.answered-wrong")}
                <span class="md-sm">
                  {" · "}
                  {tf("common.your-answer", &[&(sel.join(", ")).to_string(), &err])}
                </span>
              </span>
            }
            .into_any()
          } else {
            view! {
              <span class="pxl-shake ml-2 inline-flex flex-wrap items-center gap-x-1 align-middle text-base text-hp-text">
                <Led tone=LedTone::Tx state=LedState::On />
                <Icon kind=IconKind::XCircle class="size-6" />
                {move || t("exam.answered-wrong")}
                <span class="text-sm">
                  {" · "}
                  {tf("common.your-answer", &[&(sel.join(", ")).to_string(), &err])}
                </span>
              </span>
            }
            .into_any()
          }
        }
      });
      view! {
        {move || t("exam.correct-answer-prefix")} {answer_keys.join(", ")} {verdict}
      }
    })
  };

  // 多选题「检查答案」：选好之后再点，才判分。没选任何项时不出现（没东西可检查）。
  // 显式提交模式（练习页）下由底栏的「提交答案」承担，卡内不再出现该按钮。
  let check_button = move || {
    (require_submit.is_none()
      && needs_check
      && show_answer.get()
      && !read_only.get()
      && !checked.get()
      && !selected.with(Vec::is_empty))
    .then(|| {
      view! {
        {if modern {
          view! {
            <Button
              variant=Variant::Default
              size=Size::Sm
              on_click=Callback::new(move |_| checked.set(true))
            >
              <crate::kit_modern::ModernIcon kind=crate::kit_modern::MIcon::Check />
              {move || t("exam.check-answer")}
            </Button>
          }
            .into_any()
        } else {
          view! {
            <Button
              variant=Variant::Default
              size=Size::Sm
              on_click=Callback::new(move |_| checked.set(true))
            >
              <Icon kind=IconKind::Check class="size-6" />
              {move || t("exam.check-answer")}
            </Button>
          }
            .into_any()
        }}
      }
    })
  };

  // 未作答时给一个「显示正确答案」入口（作答后答案自动出现，按钮随之隐藏）。
  // 设计板式样的题卡（练习页）没有这个入口：练习只有「提交答案」一条判分路径。
  let reveal_button = move || {
    (!modern
      && show_answer.get()
      && !reveal_unanswered
      && selected.with(Vec::is_empty)
      && !revealed.get())
    .then(|| {
      view! {
        {if modern {
          view! {
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              on_click=Callback::new(move |_| {
                revealed.set(true);
                if let Some(cb) = on_reveal {
                  cb.run(());
                }
              })
            >
              {move || t("exam.show-correct-answer")}
            </Button>
          }
            .into_any()
        } else {
          view! {
            <Button
              variant=Variant::Text
              size=Size::Xs
              on_click=Callback::new(move |_| {
                revealed.set(true);
                if let Some(cb) = on_reveal {
                  cb.run(());
                }
              })
            >
              {move || t("exam.show-correct-answer")}
            </Button>
          }
            .into_any()
        }}
      }
    })
  };

  // 判分结论落到卡片根上（中性属性，与皮肤无关）：像素风据此播「锁定」闪框 / 「干扰」噪点
  // （`motion.css` 的 `[data-signal]`，`docs/ui/motion.md` §8），现代风不读它。
  let signal = move || {
    gate()
      .visible()
      .then(|| {
        selected.with(|sel| {
          (!sel.is_empty()).then(|| {
            if answer_keys_sv.with_value(|ks| ham_web_core::question::same_set(sel, ks)) {
              "lock"
            } else {
              "qrm"
            }
          })
        })
      })
      .flatten()
  };

  if let Some(out) = verdict_out {
    Effect::new(move |_| out.set(signal().map(|s| s == "lock")));
  }

  // 像素风的题卡头部是一条标题栏（`pxl-q-card`，样式在 controls.css）：题号、题型、分类、题号徽标。
  // 现代风一律是设计板两件式头部（`md-q-head`）；两套皮肤共用同一个 DOM 根，只有外观不同。
  view! {
    <div data-slot="card" data-signal=signal class=card_class(if modern { "md-q" } else { "pxl-q-card" })>
      <div data-slot="card-header" class=CARD_HEADER>
        // `flex-wrap`：「第 N / M 题」+ 题型 + 题号三个徽标都是不换行的定宽内容，
        // 320px 下（英文 / 西语最明显）会把标题行撑出视口，整页横向滚动。
        <div
          data-slot="card-title"
          class=card_title_class(if modern { "md-q-head" } else { "flex flex-wrap items-center gap-2" })
        >
          {if modern {
            // 设计板 `s9-spread` 头部：左「分类 / Q N」、右「A 类 · 单选」，仅此两件。
            view! {
              <span class="md-q-lead">{move || head_lead.get()}</span>
              {move || {
                (head_state.is_some() || !head_meta.with(String::is_empty))
                  .then(|| {
                    view! {
                      <span class="md-q-meta">
                        {move || head_meta.get()}
                        {head_state
                          .map(|state| {
                            view! { <span class="md-q-state">{move || state.get()}</span> }
                          })}
                      </span>
                    }
                  })
              }}
            }
              .into_any()
          } else {
            // 像素风旧版式：「第 N / M 题」+ 题型 / 页码 / 题号徽标 + 分类名。
            view! {
              <span>{move || tf("exam.question", &[&(index + 1).to_string(), &total.to_string()])}</span>
              <Badge tone=BadgeTone::Blue>
                {move || t(kind_label)}
              </Badge>
              {top_key
                .map(|k| view! { <span class="text-xs text-muted-foreground">{move || crate::data::core_text_tracked(k)}</span> })}
              {pages.map(|p| view! { <Badge>{p}</Badge> })}
              {j_code
                .clone()
                .map(|j| {
                  view! {
                    <Tooltip label=Signal::derive(move || t("exam.question-number-label"))>
                      <Badge>{j}</Badge>
                    </Tooltip>
                  }
                })}
            }
              .into_any()
          }}
        </div>
        // 朗读按钮只属于像素风：设计板式样的现代卡头只有左右两件标签。
        // 朗读按钮是 `card-header` 的直接子元素（`data-slot="card-action"`），不挤在标题行里：
        // `CARD_HEADER` 见到 action 就切成 `1fr auto` 两列，标题无论怎么折行，按钮都钉在右上。
        {(!modern).then(|| view! {
        <div data-slot="card-action" class="ml-auto shrink-0 self-start">
          <Button
            variant=Variant::Ghost
            size=Size::IconSm
            title=Signal::derive(move || t("exam.read-question-aloud"))
            aria_label=Signal::derive(move || t("exam.read-question-aloud"))
            on_click=Callback::new(move |_| speech::speak_zh(&question_text))
          >
            <Icon kind=IconKind::Volume2 class="size-6" />
          </Button>
        </div>
        })}
      </div>
      <div data-slot="card-content" class=card_content_class("space-y-3")>
        <div data-slot="question-stem" class="whitespace-pre-line">{question.question.clone()}</div>
        {image}
        <div class="space-y-2" class:hidden=move || hide_options && !gate().visible()>{options}</div>
        {check_button}
        {reveal_button}
        {(!hide_verdict).then(|| {
          view! {
            <div role="status" aria-live="polite" class="text-sm text-muted-foreground empty:hidden">
              {answer_line}
            </div>
          }
        })}
        {foot.map(|f| f.run())}
      </div>
    </div>
    // 全站统一的判分结果卡：判分可见后挂在题卡下方（父级的块距负责与题卡分开）。
    // 现代风由设计板的 `s9-explain` 承担；像素风仍由页面自己挂 `ExplanationCard`。
    {move || {
      if !modern {
        return ().into_any();
      }
      let Some(explanation) = explanation else {
        return ().into_any();
      };
      if !gate().visible() {
        return ().into_any();
      }
      view! {
        <crate::kit_modern::ModernQuestionExplain
          verdict=verdict
          explanation=explanation
          show_body=show_explanation
          collapsible=collapsible_explanation
        />
      }
        .into_any()
    }}
  }
}
