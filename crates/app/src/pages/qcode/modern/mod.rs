//! 简语速查（现代风）：按设计板 `docs/design/modern/s9/src/pages/pg_q_code.js` 落地。
//!
//! 版式是「页头 → 吸顶查询条 → 8/4 双栏（三组词典 + 练习台）」：
//! 查询与词条回到第一屏，练习从词条之前挪到右栏；窄屏顺序为「查询 → 词条 → 练习」。
//! 数据全部来自 `data/glossary/slang.json` 的「用语」分类，计数由三组 `Memo` 实时派生。
//!
//! 设计板上的「数据契约」「状态矩阵」是评审用的板面说明，不是页面内容（同图鉴页），
//! 这里不画。

mod dict_panel;
mod drill;
mod entry_row;
mod page;
mod query_bar;
mod skeleton;

pub(in crate::pages::qcode) use page::ModernQCodePage;
pub(in crate::pages::qcode) use skeleton::ModernQCodeSkeleton;

/// 三组的页内锚点（查询条的跳转胶囊与 `aria-labelledby` 共用）。
pub(super) const GROUP_Q: &str = "qcode-group-q";
pub(super) const GROUP_ABBR: &str = "qcode-group-abbr";
pub(super) const GROUP_PHRASE: &str = "qcode-group-phrase";
/// 练习台锚点（查询条的「练习」胶囊跳到这里）。
pub(super) const DRILL: &str = "qcode-drill";
/// 查询条自身的 id：跳转时量它的高度，避免目标被吸顶条盖住。
pub(super) const QUERY: &str = "qcode-query";
