//! 字母解释法（现代风）：按设计板 `pg_phonetic` 落成 S9 拼读台（PHONETIC BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 / 派生读数 / 副标题 / 窄屏「听辨台」锚点 / 范围说明 + 静态标签）
//! → 用法条（规则 + 呼号示例 + 读音脚注）→ 桌面左栏 A–M / N–Z 连续拼读册 + 360px 吸顶听辨台；
//! ≤1024px 拼读台改单列并把听辨台放到拼读册之后，听辨台内部改双栏。
//!
//! 数据口径：26 条字母 / 代表单词 / 读音来自 `ham_web_core::phonetic::PHONETIC`（编译期常量），
//! 计数、列范围与每一列条数全部由数组长度派生；听辨题随机抽 1 个字母 + 3 个干扰字母并洗牌，
//! 朗读代表单词；正确 / 错误只在内存，刷新清零。不写 URL、不落盘、不发请求。
//! 页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的状态矩阵 / 数据契约 /
//! 族级参考不进产品页。

mod column;
mod head;
mod listen;
mod manual;
mod page;
mod row;
mod usage;

use ham_web_core::phonetic::PHONETIC;

use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernPhoneticPage;

/// 听辨台面板 id：页头「听辨台」锚点、滚动定位与面板聚焦目标共用。
pub(super) const LISTEN_ID: &str = "phon-listen";

/// 听辨台面板标题 id：面板 `aria-labelledby` 引用（锚点把焦点交给面板时读屏有可访问名）。
pub(super) const LISTEN_TITLE_ID: &str = "phon-listen-title";

/// A–M / N–Z 两列的分界（26 条各 13 条）。
pub(super) const COLUMN_SPLIT: usize = PHONETIC.len() / 2;

/// 字母条目的两位索引号（`01`–`26`）。
pub(super) fn row_number(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 「N 个字母」的复数文案。
pub(super) fn letters_text(count: usize) -> String {
  let n = count.to_string();
  tp("morse.phonetic-letters-count", count, &[&n])
}

/// 「N 个拼读词」的复数文案。
pub(super) fn words_text(count: usize) -> String {
  let n = count.to_string();
  tp("morse.phonetic-words-count", count, &[&n])
}

/// 页头读数：`26 个字母 · 26 个拼读词 · 听辨 4 选 1`。
pub(super) fn summary_text() -> String {
  let counts = tf(
    "common.pair",
    &[&letters_text(PHONETIC.len()), &words_text(PHONETIC.len())],
  );
  tf("common.pair", &[&counts, &t("morse.phonetic-listen-mode")])
}

/// 页头右侧静态数据注：`ITU 字母表 · 26 条静态数据`。
pub(super) fn head_note_text() -> String {
  tf("morse.phonetic-head-note", &[&PHONETIC.len().to_string()])
}

/// 范围说明：`26 个字母各配一个固定单词；…`。
pub(super) fn scope_text() -> String {
  tf("morse.phonetic-scope", &[&PHONETIC.len().to_string()])
}

/// 拼读册面板头：`26 个拼读词 · 点击任意行朗读`。
pub(super) fn manual_meta_text() -> String {
  tf(
    "common.pair",
    &[&words_text(PHONETIC.len()), &t("morse.phonetic-click-row")],
  )
}

/// 听辨台面板头：`26 个词 · 4 选 1`。
pub(super) fn listen_meta_text() -> String {
  let n = PHONETIC.len();
  tp("morse.phonetic-listen-meta", n, &[&n.to_string()])
}

/// 页头「听辨台 ↓」（窄屏显示）：滚到听辨台并把焦点交给面板（不写 URL hash）。
pub(super) fn jump_to_listen() {
  let Some(target) = crate::util::document().get_element_by_id(LISTEN_ID) else {
    return;
  };
  crate::util::focus_and_scroll_below_sticky(&target, None);
}
