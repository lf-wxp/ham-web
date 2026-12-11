//! 三个分享动作（下载 / 复制 / 系统分享）：两套皮肤共用同一份回调与卡片参数。
//!
//! 卡片画面仍由现有 `share_score::render_weekly_card` 生成（白底、蓝色顶条、
//! 4 项读数 + 薄弱分类），本模块只负责把页面读数接上去；文件名固定
//! `ham-weekly-YYYY-MM-DD.png`，失败 Toast 沿用 `learning.copy-failed` / `learning.share-failed`。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::share_score;

use super::WeeklyData;

/// 生成分享卡片的输入（owned：回调要求 `'static`）。
#[derive(Clone)]
struct CardSource {
  answered: u32,
  new: u32,
  streak: usize,
  mistakes: usize,
  /// 分类名（中文原文）、正确率、作答数；没有薄弱分类时不画那一行。
  weakest: Option<(String, f64, u32)>,
}

impl CardSource {
  fn render(&self) -> Result<String, String> {
    // 分类名要按当前语言反查：点击时现算，切语言后拿到的就是新译文。
    let label = self.weakest.as_ref().map(|(name, rate, answered)| {
      tf(
        "common.correct-answered",
        &[&t(name), &format!("{rate:.0}"), &answered.to_string()],
      )
    });
    share_score::render_weekly_card(
      self.answered,
      self.new,
      self.streak,
      self.mistakes,
      label.as_deref(),
    )
  }
}

/// 三个分享动作。
#[derive(Clone, Copy)]
pub(super) struct WeeklyShare {
  pub download: Callback<()>,
  pub copy: Callback<()>,
  pub system: Callback<()>,
}

impl WeeklyShare {
  /// 从周报数据构造回调。三个动作共用同一张图，参数一致。
  pub fn new(data: &WeeklyData) -> Self {
    let source = CardSource {
      answered: data.report.week_answered,
      new: data.report.week_new,
      streak: data.report.streak,
      mistakes: data.mistakes,
      weakest: data
        .weakest
        .as_ref()
        .map(|w| (w.name.clone(), w.rate, w.answered)),
    };
    let today = data.today.clone();

    let download = Callback::new({
      let source = source.clone();
      let today = today.clone();
      move |_: ()| match source.render() {
        Ok(data_url) => share_score::download(&data_url, &format!("ham-weekly-{today}.png")),
        Err(e) => crate::ui::push_error(tf("learning.card-failed", &[&e])),
      }
    });
    let copy = Callback::new({
      let source = source.clone();
      move |_: ()| match source.render() {
        Ok(data_url) => {
          leptos::task::spawn_local(async move {
            match share_score::copy_image(&data_url).await {
              Ok(()) => crate::ui::push_success(t("learning.copied-to-clipboard")),
              Err(e) => crate::ui::push_error(tf("learning.copy-failed", &[&e])),
            }
          });
        }
        Err(e) => crate::ui::push_error(tf("learning.card-failed", &[&e])),
      }
    });
    let system = Callback::new({
      let source = source.clone();
      let today = today.clone();
      move |_: ()| match source.render() {
        Ok(data_url) => {
          let filename = format!("ham-weekly-{today}.png");
          let title = t("shell.weekly-report");
          leptos::task::spawn_local(async move {
            if let Err(e) = share_score::share_image(&data_url, &filename, &title).await {
              crate::ui::push_error(tf("learning.share-failed", &[&e]));
            }
          });
        }
        Err(e) => crate::ui::push_error(tf("learning.card-failed", &[&e])),
      }
    });

    Self {
      download,
      copy,
      system,
    }
  }
}
