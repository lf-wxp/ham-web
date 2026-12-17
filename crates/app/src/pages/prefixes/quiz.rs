//! 分区测验出题：两套皮肤共用；逻辑在 `ham-web-core`，这里只注入浏览器 RNG。

use ham_web_core::reference::{self, CallAreaQuestion};

use crate::util::random;

/// 随机抽一道新题；分区表不足 4 条或抽干扰项失败时返回 `None`。
pub(super) fn next_call_area_question() -> Option<CallAreaQuestion> {
  let mut rng = random;
  reference::next_call_area_question(&mut rng)
}
