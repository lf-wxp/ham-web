//! 干扰图鉴：错题的「干扰信号」视图。
//!
//! 每道错题都是一个干扰：同一专题画成同一种频谱，连续答对 `target_streak` 次才消除；
//! 被消除的错题会记进图鉴的已消除名单（见 `study::record_items`）。
//! 数据全部来自错题本，没有另存一份；经典列表仍在 `/mistakes`。
//!
//! 两套皮肤各一份页面（现代风单列档案行 / 像素风怪物卡），共享
//! [`bestiary_state::BestiaryState`]：排序、筛选与分批口径只有一处。

mod bestiary_page;
mod bestiary_state;
mod bestiary_summary;
mod modern;
mod monster_card;
mod pixel_page;
mod topic_bars;

pub use bestiary_page::BestiaryPage;
