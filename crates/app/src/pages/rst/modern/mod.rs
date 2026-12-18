//! RST 信号报告（现代风）：按设计板 `pg_rst` 落成 S9 三通道判读台（RST READOUT BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 / 派生计数 / 副标题 / 范围说明 + 静态标签）
//! → 5 项通道索引（吸顶、窄屏横滑，只跳锚点不筛选）
//! → 报告结构（599 三个数字位 + 试听 S9 + 三条常用报告）
//! → R 可懂度 5 格横条 → S 信号强度 / T 音调两条 9 行竖梯
//! → 判读练习（听信号判断 S 值 + RST 测验，一块面板两台仪器）。
//!
//! 数据口径：R 5 条 / S 9 条 / T 9 条 / 常用报告 3 条来自 `ham_web_core::rst`（编译期常量），
//! 页头 / 索引 / 面板头 / 测验池计数全部由数组长度派生；试听 700 Hz / 0.7 s、音量
//! `level_of(i)`（S1≈5% → S9≈85%）；听辨 0.8 s；听辨与测验抽题由 core 纯函数完成，
//! 正确 / 错误只在内存，刷新清零。不写 URL、不落盘、不发请求。
//! 页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的状态矩阵 / 数据契约 /
//! 族级参考不进产品页。

mod anatomy;
mod drills;
mod head;
mod index;
mod listen;
mod page;
mod quiz;
mod readability;
mod strength;
mod tone;

use ham_web_core::rst::{READABILITY, RST_EXAMPLES, SIGNAL_STRENGTH, TONE, volume_percent};

use crate::i18n::{t, tf, tp};
use crate::kit_modern::JudgeTone;
use crate::util::{self, document};

pub(crate) use page::ModernRstPage;

/// 页面内锚点 id：索引 / 数字位 / 跳转与聚焦目标共用同一份。
pub(super) const ANATOMY_ID: &str = "rst-anatomy";
pub(super) const R_ID: &str = "rst-r";
pub(super) const S_ID: &str = "rst-s";
pub(super) const T_ID: &str = "rst-t";
pub(super) const DRILLS_ID: &str = "rst-drills";

/// 面板标题 id（面板 `aria-labelledby` 引用，跳转后读屏有区域名）。
pub(super) const ANATOMY_TITLE_ID: &str = "rst-anatomy-title";
pub(super) const R_TITLE_ID: &str = "rst-r-title";
pub(super) const S_TITLE_ID: &str = "rst-s-title";
pub(super) const T_TITLE_ID: &str = "rst-t-title";
pub(super) const DRILLS_TITLE_ID: &str = "rst-drills-title";

/// 跳转高亮持续时间（2s 后清除，不假装当前通道）。
pub(super) const HIGHLIGHT_MS: u64 = 2000;

/// 判读练习的仪器数（听辨 + 测验），索引 / 面板头计数用。
pub(super) const DRILL_COUNT: usize = 2;

/// 判读结果的判定语气：未答 / 答对 / 答错。
pub(super) fn outcome_tone(ok: Option<bool>) -> JudgeTone {
  match ok {
    None => JudgeTone::Idle,
    Some(true) => JudgeTone::Right,
    Some(false) => JudgeTone::Wrong,
  }
}

/// 判读结果的判定词：未答返回空串（判定带显示破折号），答后返回「回答正确 / 回答错误」。
pub(super) fn outcome_verdict(ok: Option<bool>) -> String {
  match ok {
    None => String::new(),
    Some(true) => t("exam.prefixes-correct"),
    Some(false) => t("exam.prefixes-wrong"),
  }
}

/// 「N 级」复数文案。
pub(super) fn level_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rst-level-count", count, &[&n])
}

/// 「N 条常用报告」复数文案。
pub(super) fn examples_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rst-example-count", count, &[&n])
}

/// 「N 项判读」复数文案。
pub(super) fn drills_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rst-drill-count", count, &[&n])
}

/// 「N 项」短计数：复用已有「{} 项」词条（中文释义需全局唯一，不能重复新增同译文 key；
/// 英 / 西语词形走「item / elemento」，不再借用「分」的含义）。
pub(super) fn items_text(count: usize) -> String {
  let n = count.to_string();
  tp("learning.exam-schedule-count-checks", count, &[&n])
}

/// 「N 条」短计数：复用已有「{} 条」词条（同上，中文释义唯一；英 / 西语为 item / entrada）。
pub(super) fn example_items_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 级数范围（`1–5` / `1–9`）。
pub(super) fn range_text(count: usize) -> String {
  format!("1–{count}")
}

/// 页头派生计数：`R 5 级 · S 9 级 · T 9 级 · 3 条常用报告 · 2 项判读`。
pub(super) fn summary_text() -> String {
  let r = format!("R {}", level_count_text(READABILITY.len()));
  let s = format!("S {}", level_count_text(SIGNAL_STRENGTH.len()));
  let tone = format!("T {}", level_count_text(TONE.len()));
  let examples = examples_text(RST_EXAMPLES.len());
  let drills = drills_text(DRILL_COUNT);
  let a = tf("common.pair", &[&r, &s]);
  let b = tf("common.pair", &[&a, &tone]);
  let c = tf("common.pair", &[&b, &examples]);
  tf("common.pair", &[&c, &drills])
}

/// 报告结构面板头：`示例 599 · 3 条常用报告`。
pub(super) fn anatomy_meta_text() -> String {
  let sample = t("knowledge.rst-sample-599");
  tf(
    "common.pair",
    &[&sample, &examples_text(RST_EXAMPLES.len())],
  )
}

/// R 面板头：`5 级 · 1–5`。
pub(super) fn readability_meta_text() -> String {
  let levels = level_count_text(READABILITY.len());
  tf("common.pair", &[&levels, &range_text(READABILITY.len())])
}

/// S 面板头：`9 级 · 可试听`。
pub(super) fn strength_meta_text() -> String {
  let levels = level_count_text(SIGNAL_STRENGTH.len());
  tf("common.pair", &[&levels, &t("knowledge.rst-playable")])
}

/// T 面板头：`9 级 · 仅 CW`。
pub(super) fn tone_meta_text() -> String {
  let levels = level_count_text(TONE.len());
  tf("common.pair", &[&levels, &t("knowledge.rst-cw-only")])
}

/// 判读练习面板头：`2 项 · 随机抽题 · 成绩只在内存`。
pub(super) fn drills_meta_text() -> String {
  let base = tf(
    "common.pair",
    &[&items_text(DRILL_COUNT), &t("exam.prefixes-random-quiz")],
  );
  tf("common.pair", &[&base, &t("knowledge.rst-memory-only")])
}

/// 听辨面板头：`9 档 · 听音判读`。
pub(super) fn listen_meta_text() -> String {
  let n = SIGNAL_STRENGTH.len();
  tp("knowledge.rst-listen-meta", n, &[&n.to_string()])
}

/// 测验面板头：`23 个代码 · 4 选 1`。
pub(super) fn quiz_meta_text() -> String {
  let total = READABILITY.len() + SIGNAL_STRENGTH.len() + TONE.len();
  tp("knowledge.rst-quiz-meta", total, &[&total.to_string()])
}

/// 报告结构试听按钮旁的口径注（音量取 S9 行同一档）。
pub(super) fn report_note_text() -> String {
  let pct = volume_percent(SIGNAL_STRENGTH.len().saturating_sub(1)).to_string();
  tf("knowledge.rst-report-note", &[&pct])
}

/// S 面板脚注（音量首尾由 core 的 `volume_percent` 派生）。
pub(super) fn strength_foot_text() -> String {
  let first = volume_percent(0).to_string();
  let last = volume_percent(SIGNAL_STRENGTH.len().saturating_sub(1)).to_string();
  tf("knowledge.rst-s-foot", &[&first, &last])
}

/// 测验通道名 i18n 词条（R / S 复用解剖图数字位，T 带 CW 限定）。
pub(super) fn channel_name_key(channel: char) -> &'static str {
  match channel {
    'R' => "knowledge.rst-digit-r",
    'S' => "knowledge.rst-digit-s",
    _ => "knowledge.rst-channel-t",
  }
}

/// 测验通道的级数上限（`从 1–5 中选择` / `从 1–9 中选择`）。
pub(super) fn channel_max(channel: char) -> usize {
  match channel {
    'R' => READABILITY.len(),
    'S' => SIGNAL_STRENGTH.len(),
    _ => TONE.len(),
  }
}

/// 清除索引项与目标段上的跳转标记（2s 后或新跳转时）。
pub(super) fn clear_jump_marks() {
  util::set_attr_on_all(".md-rst-index-row[data-on]", "data-on", None);
  util::set_attr_on_all(".md-rst-index-row[aria-current]", "aria-current", None);
  util::set_attr_on_all(
    ".md-rst-anatomy[data-on], .md-rst-r[data-on], .md-rst-channel[data-on], .md-rst-drills[data-on]",
    "data-on",
    None,
  );
}

/// 跳到页内区块：目标段与对应索引项亮 2s（`aria-current="location"` 只在这 2s 内存在），
/// 焦点交给目标段并让出吸顶索引条；不写 URL hash。
pub(super) fn jump_to_section(id: &str) -> bool {
  let Some(target) = document().get_element_by_id(id) else {
    return false;
  };
  clear_jump_marks();
  let _ = target.set_attribute("data-on", "1");
  if let Ok(Some(link)) =
    document().query_selector(&format!(".md-rst-index-row[aria-controls=\"{id}\"]"))
  {
    let _ = link.set_attribute("data-on", "1");
    let _ = link.set_attribute("aria-current", "location");
  }
  util::focus_and_scroll_below_sticky(&target, Some(".md-rst-index"));
  true
}
