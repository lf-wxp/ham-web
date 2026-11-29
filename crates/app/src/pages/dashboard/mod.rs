//! 实时仪表盘：聚合太阳活动、空间天气警报、DX 热点、ISS 位置与 DXCC 稀有度。

mod alert_card;
mod dashboard_page;
mod flux_trend_card;
mod iss_card;
mod psk_card;
mod solar_card;
mod spots_card;
mod wanted_card;
mod watch_card;
mod watch_window_row;

pub use dashboard_page::DashboardPage;
