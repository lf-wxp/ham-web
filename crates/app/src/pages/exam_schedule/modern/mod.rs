//! 考试日程（现代风）：按设计板 `pg_exam_schedule` 落成「排期查证台」。
//!
//! 版式：页头 → 口径带（免责声明 + 01 / 02 / 03 阅读路线）→ 01 去哪里查 →
//! 02 核对单 → 03 站内入口 → 口径与边界 → 页脚。三段内容全部来自
//! `CHANNELS` / `CONFIRM_ITEMS` / `NEXT_STEPS` 的静态清单，路线计数由清单长度派生；
//! 不请求后端、不保存本地状态，也没有筛选、详情与写操作。
//! 像素风保留旧卡片布局（`../pixel.rs`）。

mod page;

pub(super) use page::ModernExamSchedule;
