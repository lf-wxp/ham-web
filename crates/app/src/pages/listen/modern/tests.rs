//! 这里只核对词条与显示结果；阶段轨、题号与进度派生由 core 的测试覆盖。

use super::labels::*;
use crate::i18n::t;
use ham_web_core::listen::{Phase, Source};
use ham_web_core::{Codes, QuestionItem, QuestionType};

#[test]
fn readout_texts_follow_the_locale() {
  assert_eq!(source_label(Source::A), "A 类");
  assert_eq!(source_label(Source::B), "B 类");
  assert_eq!(source_label(Source::C), "C 类");
  assert_eq!(source_label(Source::Mistakes), "错题集");
  assert_eq!(source_label(Source::Bookmarks), "收藏集");
  assert_eq!(count_text(35), "35 题");
  assert_eq!(count_text(1), "1 题");
  assert_eq!(receiver_meta(Source::A, 35, false), "A 类 · 35 题");
  assert_eq!(receiver_meta(Source::A, 0, true), "A 类");
  assert_eq!(
    position_parts(12, 35),
    ("第 ".to_owned(), "12".to_owned(), " / 35 题".to_owned())
  );
  assert_eq!(
    position_parts(1, 1),
    ("第 ".to_owned(), "1".to_owned(), " / 1 题".to_owned())
  );
  assert_eq!(switch_state(true), "已开启");
  assert_eq!(switch_state(false), "已关闭");
  assert_eq!(position_note(false, false), "顺序模式 · 会记住位置");
  assert_eq!(position_note(false, true), "位置已保存 · 顺序模式");
  assert_eq!(position_note(true, false), "随机顺序 · 不记位置");
  assert_eq!(question_meta(false), "只读 · 不记作答");
  assert_eq!(question_meta(true), "只读 · 不记作答 · 答案已公布");
  assert_eq!(step_name(0), "题目");
  assert_eq!(step_name(1), "思考");
  assert_eq!(step_name(2), "答案");
  assert_eq!(step_name(3), "解析");
  assert_eq!(step_meta(0, 5, true), "READ");
  assert_eq!(step_meta(1, 5, true), "THINK · 5 秒");
  assert_eq!(step_meta(2, 5, true), "ANSWER");
  assert_eq!(step_meta(3, 5, true), "EXPLAIN · 已开启");
  assert_eq!(step_meta(3, 5, false), "EXPLAIN · OFF");
  assert_eq!(state_text(true, true, false, None), "加载题目中…");
  assert_eq!(state_text(false, true, false, None), "加载题目中…");
  assert_eq!(state_text(true, false, true, None), "这里还没有题目。");
  assert_eq!(state_text(false, false, false, None), "语音合成不可用");
  assert_eq!(state_text(true, false, false, None), "已暂停");
  assert_eq!(
    state_text(true, false, false, Some(Phase::Answer)),
    "公布答案"
  );
  assert_eq!(
    state_text(true, false, false, Some(Phase::Explain)),
    "朗读解析"
  );
  assert_eq!(t(phase_en_key(None)), "PAUSED");
  assert_eq!(t(phase_en_key(Some(Phase::Answer))), "ANSWER");
}

#[test]
fn now_meta_splits_the_p_code_from_the_category_name() {
  let mut q = QuestionItem {
    id: None,
    codes: Codes {
      j: None,
      p: Some("1.1.1".to_owned()),
    },
    question: String::new(),
    options: Vec::new(),
    answer_keys: Vec::new(),
    kind: QuestionType::Single,
    pages: None,
    image_url: None,
    explanation: None,
  };
  let meta = now_meta(&q, Source::A);
  assert_eq!(meta.source, "A 类");
  assert_eq!(meta.kind, "单选");
  assert_eq!(meta.code.as_deref(), Some("P 1.1.1"));
  assert_eq!(meta.name.as_deref(), Some("无线电管理法规体系"));

  // 没有分类码的题（自编 / 旧数据）不拼分隔符与空分类名。
  q.codes.p = None;
  let bare = now_meta(&q, Source::Mistakes);
  assert_eq!(bare.source, "错题集");
  assert!(bare.code.is_none());
  assert!(bare.name.is_none());
}

#[test]
fn readout_copy_has_no_design_notes() {
  for key in [
    "exam.listen-kicker",
    "exam.listen-receiver",
    "exam.listen-source",
    "exam.listen-now",
    "exam.listen-rail-aria",
    "exam.listen-step-question",
    "exam.listen-step-think",
    "exam.listen-step-now",
    "exam.listen-step-off",
    "exam.listen-en-paused",
    "exam.listen-en-read",
    "exam.listen-en-think",
    "exam.listen-en-answer",
    "exam.listen-en-explain",
    "exam.listen-position-saved",
    "exam.listen-position-order",
    "exam.listen-position-shuffle",
    "exam.listen-position-note",
    "exam.listen-question",
    "exam.listen-question-meta",
    "exam.listen-answer-revealed",
    "exam.listen-tuning",
    "exam.listen-tuning-meta",
    "exam.listen-rate-label",
    "exam.listen-think-label",
    "exam.listen-explain-label",
    "exam.listen-explain-help",
    "exam.listen-save-note",
    "exam.listen-pause-note",
    "exam.listen-speech-unavailable",
    "exam.listen-empty-hint",
  ] {
    let text = t(key);
    assert_ne!(text, key);
    for banned in [
      "示意样本",
      "非业务读数",
      "数据契约",
      "派生",
      "板内",
      "SIG ·",
      "STATIC",
      "LOCAL",
      "BROWSER SPEECH",
      "SETTINGS SAVED",
    ] {
      assert!(
        !text.contains(banned),
        "{key} 含设计期说明「{banned}」：{text}"
      );
    }
  }
}
