//! 现代风的动效原语。
//!
//! 像素风的动效是「逐帧跳」（`steps()`），现代风要的是「有惯性」：指针聚光由这里提供，
//! 页面只负责把它挂到元素上。（数字滚动在 [`crate::motion::use_count_up`]，两套皮肤共用一份。）

use wasm_bindgen::JsCast;

/// 指针聚光：把指针位置写成 `--mx / --my`（百分比），配合 `.md-spotlight::after`。
///
/// 为什么用百分比而不是像素：聚光跟着卡片的圆角一起缩放，卡片在网格里改宽度时
/// 不必重新算；`radial-gradient` 的半径另用 `px`，两者互不干扰。
///
/// 写成普通函数而不是返回闭包：函数项是 `Copy`，同一页挂十张卡也不用逐个 `clone()`。
pub fn spotlight(ev: web_sys::PointerEvent) {
  let Some(target) = ev.current_target() else {
    return;
  };
  let Ok(el) = target.dyn_into::<web_sys::Element>() else {
    return;
  };
  let rect = el.get_bounding_client_rect();
  if rect.width() <= 0.0 || rect.height() <= 0.0 {
    return;
  }
  let Some(style) = el.dyn_ref::<web_sys::HtmlElement>().map(|h| h.style()) else {
    return;
  };
  let x = (f64::from(ev.client_x()) - rect.left()) / rect.width() * 100.0;
  let y = (f64::from(ev.client_y()) - rect.top()) / rect.height() * 100.0;
  let _ = style.set_property("--mx", &format!("{x:.2}%"));
  let _ = style.set_property("--my", &format!("{y:.2}%"));
}
