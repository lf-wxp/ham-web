# PWA 与离线

> `postbuild` 生成 Service Worker 的那套机制与缓存策略、更新提示、图标生成都在这份。

- `cargo make build-web` 的最后一步 `postbuild` 会扫描 `dist/`，为所有静态资源计算 SHA-256 修订号并生成 `dist/sw.js`（模板：`crates/tools/templates/sw.js`）；
- 缓存策略与原版保持一致：
  - 题库 JSON（`/questions/*.json`）：**NetworkFirst**，离线回退缓存（最多 10 条，7 天）；
  - 题目图片（`/questions/images/*`）：**StaleWhileRevalidate**（最多 300 张，30 天）；
  - 页面导航：离线时回退到预缓存的 `index.html`；其余静态资源预缓存；
- 部署新版本后，页面可见时与此后每小时检查一次更新；发现新 Service Worker 时在右下角提示「发现新版本」并列出更新内容（读取 `/changelog.json`），点击「刷新以更新」后，等新版 Service Worker 接管页面（`controllerchange`）再刷新，最长等 8 秒兜底。不能点完就刷：waiting 的 worker 常被回收，冷启动处理 `SKIP_WAITING` 可能要好几秒，抢在它激活前刷新会让新页面又在 `reg.waiting` 里看到它、再弹一次；等待期间「刷新以更新」按钮转圈（`aria-busy`）、「稍后」置灰，提示留在页面上，不因 worker 开始激活而被关掉；只有提示所指的 worker 自己离开 `installed`（且用户没点更新）、或被更新的版本顶替时才自动关（判定见 `core/update_prompt.rs`）。提示不遮挡页面，考试中可以先忽略；
- 刷新后首次打开会显示一次「已更新到新版本」及更新内容；首次访问的用户不会看到；
- 更新内容写在 `crates/core/src/changelog.rs` 的 `CHANGELOG` 中（新版本插到最前面，日期 + 条目），`postbuild` 会导出为 `dist/changelog.json`；
- `postbuild` 还会为每个题库计算内容哈希，写入 `dist/questions/config.json` 的 `banks.*.rev`；前端请求题库时带上 `?v=<rev>`，题库内容变化后一定会重新下载。前端记录上次看到的题目摘要，题库变化时提示「题库已更新：修改 N 题，新增 N 题…」；
- 应用图标是 S9 控制台台标「发射中的电台」：深海军蓝仪表面板（#16284a → #0b1324 → #060a14）上铺淡蓝格栅与光晕，塔顶是橙色信标（#ff6a3d）与双侧两道电波，塔身是蓝色桁架（#6f8cff / #a8bcff），塔下一排频段刻度尺（中线是橙色「已调谐」刻线）；几何与顶栏站标（`kit_modern::BrandMark` / 设计板 `F.brand`）同源，配色取现代风暗色令牌。图标由 `cargo make icons` 渲染（纯 Rust，resvg），按五份设计源产出全部平台的图标：
  - `public/pwa-icon.svg`（squircle 母版）→ `pwa-icon-192.png` / `pwa-icon-512.png` 与 `favicon.ico`（16 / 32 / 48 三档打包）：轮廓是超椭圆 `|x|^5 + |y|^5 = 1`（不是圆，也不是普通圆角矩形），占画布约 80%，下方留一圈边缘厚度与柔和投影，其余透明；供 manifest 的 `any`、`favicon` 与快捷方式使用（这些场景不会替我们裁切）—— ICO 的 16 / 32 两档改用 `public/favicon-16.svg`，那是同一套构图按 16px 重取值的一版（母版的光晕与细弧在这个尺度只有 1–2px，插值出来是一团灰；32 档是它的 2 倍整数放大，仍是整像素）；
  - `public/pwa-maskable.svg`（满幅版）→ `apple-touch-icon.png`（iOS / iPadOS 主屏）/ `pwa-maskable-192.png` / `pwa-maskable-512.png`（Android 的 `maskable`，512 档同时作 `og:image` / `twitter:image` 的社媒分享图）与 `mstile-150x150.png`（Windows 开始屏幕图块，`msapplication-TileImage`）：**满幅不透明方形**，轮廓、厚度与投影都交给系统遮罩。iOS 的 `apple-touch-icon` 是按原图直接使用的（不裁圆），自带圆角的 PNG 在四个角会把透明像素合成到白底上，因此这类图标四角必须不透明；图形缩到 0.85 并居中，落在 maskable 的 80% 安全圆内（启动器的圆形遮罩只保证圆里的内容）；
  - `public/pwa-badge.svg`（单色像素版）→ `pwa-badge-96.png`：Web Push 通知栏的 badge。Android 只取它的 alpha 通道再按系统栏颜色着色，拿彩色图标当 badge 会渲染成一个实心方块；图形取 `favicon-16.svg` 的 16px 像素稿（去掉底色）按 6 倍整数放大；
  - `public/pwa-monochrome.svg`（单色矢量版）→ `pwa-monochrome-512.png`：Android 13+ 主题图标的 manifest `monochrome` 档；同一份轮廓的黑色版是 `public/safari-pinned-tab.svg`，供 macOS Safari 固定标签页（`<link rel="mask-icon">`，颜色取品牌橙）；
  - `public/icon.svg` 是母版缩到 64 空间的设计参考，构建不使用；改母版后要同步替换。

