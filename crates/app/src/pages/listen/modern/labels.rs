//! 听题页读数与文案的翻译。只在响应式闭包内取词，让原地切换语言同时更新可见与读屏文案。

use ham_web_core::listen::{Phase, Source, StepState};
use ham_web_core::{Bank, QuestionItem};

use crate::i18n::{bank_class, t, tf, tp, tp_around};

/// 阶段轨步数：题目 / 思考 / 答案 / 解析。
pub(super) const STEP_COUNT: usize = 4;

/// 题源标签：A / B / C 走题库类别名，错题集 / 收藏集走既有入口词条。
pub(super) fn source_label(source: Source) -> String {
  match source {
    Source::A => bank_class("A"),
    Source::B => bank_class("B"),
    Source::C => bank_class("C"),
    Source::Mistakes => t("shell.mistakes"),
    Source::Bookmarks => t("shell.bookmarks"),
  }
}

/// 题源对应的题库类别（错题集 / 收藏集没有题库类别）。
pub(super) fn bank_of(source: Source) -> Option<Bank> {
  match source {
    Source::A => Some(Bank::A),
    Source::B => Some(Bank::B),
    Source::C => Some(Bank::C),
    Source::Mistakes | Source::Bookmarks => None,
  }
}

/// `N 题`（单复数走 `common.questions`）。
pub(super) fn count_text(total: usize) -> String {
  tp("common.questions", total, &[&total.to_string()])
}

/// 接收机面板 meta：`A 类 · 35 题`；加载中只显示题源。
pub(super) fn receiver_meta(source: Source, total: usize, loading: bool) -> String {
  let label = source_label(source);
  if loading {
    label
  } else {
    format!("{label} · {}", count_text(total))
  }
}

/// 进度大读数拆三段（`第 ` / 当前题号 / ` / 35 题`），当前题号单独放大。
pub(super) fn position_parts(position: usize, total: usize) -> (String, String, String) {
  let (_, after) = tp_around("common.questions", total);
  (
    t("exam.no"),
    position.to_string(),
    format!(" / {total}{after}"),
  )
}

/// 状态行：加载 → 不支持 → 空 → 阶段完整名（暂停为「已暂停」）。
///
/// 加载优先于语音不可用：方案 §4.8 加载态的状态行是「加载题目中…」，
/// 此时题面 `LoadingBlock` 已在播报，状态行不再抢先写成「语音合成不可用」。
pub(super) fn state_text(
  supported: bool,
  loading: bool,
  empty: bool,
  phase: Option<Phase>,
) -> String {
  if loading {
    t("exam.loading-questions-ellipsis")
  } else if !supported {
    t("exam.listen-speech-unavailable")
  } else if empty {
    t("exam.no-questions-here-yet")
  } else {
    t(phase_key(phase))
  }
}

/// 完整阶段名（五个可见文案沿用既有词条，状态行之外不再重复）。
pub(super) fn phase_key(phase: Option<Phase>) -> &'static str {
  match phase {
    None => "morse.paused",
    Some(Phase::Question) => "morse.reading-the-question",
    Some(Phase::Think) => "morse.thinking",
    Some(Phase::Answer) => "morse.revealing-the-answer",
    Some(Phase::Explain) => "learning.read-explanation-aloud",
  }
}

/// 状态行的英文仪器后缀（PAUSED / READ / THINK / ANSWER / EXPLAIN）。
pub(super) fn phase_en_key(phase: Option<Phase>) -> &'static str {
  match phase {
    None => "exam.listen-en-paused",
    Some(Phase::Question) => "exam.listen-en-read",
    Some(Phase::Think) => "exam.listen-en-think",
    Some(Phase::Answer) => "exam.listen-en-answer",
    Some(Phase::Explain) => "exam.listen-en-explain",
  }
}

/// 阶段轨短名：题目 / 思考 / 答案 / 解析（完整阶段名只留在状态行，避免同文重复）。
pub(super) fn step_name(index: usize) -> String {
  match index {
    0 => t("exam.listen-step-question"),
    1 => t("exam.listen-step-think"),
    2 => t("radio.answer"),
    _ => t("exam.explanation"),
  }
}

/// 阶段轨一步的读屏状态词：已完成 / 进行中 / 待播放 / 未开启。
pub(super) fn step_state_text(state: StepState) -> String {
  match state {
    StepState::Done => t("rpg.done-tag"),
    StepState::Now => t("exam.listen-step-now"),
    StepState::Next => t("morse.phonetic-status-idle"),
    StepState::Off => t("exam.listen-step-off"),
  }
}

/// 阶段轨一步的 meta：`READ` / `THINK · 5 秒` / `ANSWER` / `EXPLAIN · 已开启 | OFF`。
pub(super) fn step_meta(index: usize, think_secs: u32, explain: bool) -> String {
  match index {
    0 => t("exam.listen-en-read"),
    1 => format!(
      "{} · {}",
      t("exam.listen-en-think"),
      tf("common.s", &[&think_secs.to_string()])
    ),
    2 => t("exam.listen-en-answer"),
    _ => {
      let state = if explain {
        t("settings.on")
      } else {
        t("common.switch-off")
      };
      format!("{} · {state}", t("exam.listen-en-explain"))
    }
  }
}

/// 开关状态的可见文字：已开启 / 已关闭（与通知设置等既有开关同一组词条）。
pub(super) fn switch_state(checked: bool) -> String {
  if checked {
    t("settings.on")
  } else {
    t("settings.off")
  }
}

/// 当前位置注：随机 → 不记位置；顺序 → 已保存 / 会记住位置。
pub(super) fn position_note(shuffle: bool, saved: bool) -> String {
  if shuffle {
    t("exam.listen-position-shuffle")
  } else if saved {
    t("exam.listen-position-saved")
  } else {
    t("exam.listen-position-order")
  }
}

/// 题面面板 meta：只读 · 不记作答（答案公布后再接一截）。
pub(super) fn question_meta(revealed: bool) -> String {
  let base = t("exam.listen-question-meta");
  if revealed {
    format!("{base} · {}", t("exam.listen-answer-revealed"))
  } else {
    base
  }
}

/// 当前题读数 meta 的各段：题源 / 题型 / 可选 `P <分类码>` 与分类名。
///
/// 分段交给视图渲染成独立 span：P 码单独用等宽 `--md-fg`（设计板 `.s9-listen-meta .s9-mono`）。
pub(super) struct NowMeta {
  pub(super) source: String,
  pub(super) kind: String,
  pub(super) code: Option<String>,
  pub(super) name: Option<String>,
}

/// 当前题的读数 meta：题源 · 题型 · `P <分类码>` 分类名（分类名走知识库词典，词典由题卡挂载）。
pub(super) fn now_meta(question: &QuestionItem, source: Source) -> NowMeta {
  let (code, name) = question.p_code().map_or((None, None), |code| {
    let name =
      ham_web_core::categories::sub_category(code).map(|c| crate::data::core_text_tracked(c.name));
    (Some(format!("P {code}")), name)
  });
  NowMeta {
    source: source_label(source),
    kind: t(question.kind.label()),
    code,
    name,
  }
}
