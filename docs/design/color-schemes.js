/* 设计板配色方案清单（S9 CONSOLE / PIXEL PRESS 共用）
   - id 与顺序与产品 crates/core/src/color_scheme.rs::SCHEMES 一致；
   - 标签与 data/i18n/zh/shell.json 的 shell.scheme-* 同源；
   - 修改方案时同步两份 CSS：pixel/press/schemes.css 与 modern/s9/style/schemes.css，
     并运行 node docs/design/pixel/press/tools/press.mjs check。 */
window.HAM_DESIGN_SCHEMES = [
  ['classic', '经典像素'],
  ['forest', '森林'],
  ['ocean', '海洋'],
  ['sunset', '晚霞'],
  ['graphite', '石墨'],
  ['pico', 'PICO-8'],
  ['gameboy', 'Game Boy'],
  ['nes', '红白机'],
  ['commodore', 'C64'],
  ['cga', 'CGA'],
  ['spectrum', 'ZX Spectrum'],
];
