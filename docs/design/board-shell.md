# 设计板外壳与双版本切换规范

> 适用于两个设计板：[S9 CONSOLE](modern/s9-console-design.html) 与 [PIXEL PRESS](pixel/pixel-press.html)。
> 两者共用同一套外壳结构、导航口径与切换控件；页面内容仍各自独立，不共享类名与 token。
>
> 本规范只约束**设计板展示层**，不约束 `crates/app/` 的产品实现；产品落地仍按
> [`docs/ui/pixel.md`](../ui/pixel.md) 与 [`docs/ui/modern.md`](../ui/modern.md)。

---

## 1. 外壳结构

| 区域 | 尺寸 / 位置 | 内容 |
| --- | --- | --- |
| 顶栏 | 高 **60px**，跨整宽（含侧栏上方）；**外壳层固定 header**，不在滚动容器内 | 品牌 → 页面面包屑 → 右侧切换区 |
| 侧栏 | 宽 **260px**，顶栏之下，独立滚动 | 搜索 + 分组页面目录 + 底部统计 |
| 主区 | 顶栏之下、侧栏右侧，独立滚动 | 当前设计板 / 页面 |
| 画布内边距 | 24px | 页面板与外壳之间只留这一层 |

- 品牌固定在顶栏左侧：标记 + 名称 + `DESIGN BOARD` 副标；窄屏依次隐藏副标与路由码。
- 面包屑显示`分组 / 页面标题 / 路由 / 签名`；S9 与 Pixel 使用同一位置与字号层级。
- 主区与侧栏各自滚动，顶栏不随任一滚动；页面内的站点 header 在主区顶部吸顶（外壳 header 之下，间隔 12px），footer 随页面滚动。
- 弹层 / 调谐台覆盖在两层 header 之上。
- 侧栏顶部是搜索框，下面是分组目录，底部是覆盖统计；不放大块品牌区。
- 两侧页面都直接铺在主区：**没有板卡或板头**；页面自带站点 header（吸顶）与站点 footer，标题 / 路由 / 签名由外壳面包屑承担。
- 两个板都不再使用「移动端预览」作为独立入口：视口切换在顶栏右侧，作用于当前页。

### 1.1 断点分工

- **页面内容**与产品同档：360 / 400 / 640 / 768 / 1024 / 1280；窄屏一侧写「减 1」的上界（`max-width: 359 / 639 / 767 / 1023 / 1279`）。
- **外壳 chrome** 另有四个密度档，只隐藏次要元素、不改版式：< 1200 侧栏收为抽屉；< 1350 收起工具区的 `GRID / REDUCE / ⌘K / 设置 / PRINT`；< 1500 隐藏面包屑里的路由码与签名；< 480 收窄顶栏内距并隐藏品牌文字。
- 两套不混用：`.pp-*`（页面）只取前一组值，`.pr-*`（外壳）只取后一组。

## 2. 导航口径

两侧共用 5 个产品分区，顺序固定：

| 顺序 | 分区 | 典型页面 |
| --- | --- | --- |
| 1 | 备考闭环 | 首页 / 练习 / 模拟考 / 复习 / 进度 / 闯关 |
| 2 | 知识与速查 | 速查 / 术语 / 公式 / 模式 / 呼号 |
| 3 | 传播与设备 | 传播 / 天线 / 设备 / 通联活动 |
| 4 | 工具与实时 | 计算 / 解码 / 日志 / 地图 / 实时数据 |
| 5 | 站点直链 | 成就 / 备份 / 报告等直链 |

两侧都有 `规格与思路` 与 `全局与组件` 两组，共 7 组、**197 条**，条目清单一致：

| 分组 | 条数 | 编号 | 内容 |
| --- | --- | --- | --- |
| 规格与思路 | 1 | `M` | 设计总版（S9 `spec` / Pixel `/_spec`） |
| 备考闭环 | 19 | `01`–`19` | 首页 / 练习 / 模拟考 / 复习 / 进度 / 闯关 |
| 知识与速查 | 50 | `20`–`69` | 速查 / 术语 / 公式 / 模式 / 呼号 |
| 传播与设备 | 67 | `70`–`136` | 传播 / 天线 / 设备 / 通联活动 |
| 工具与实时 | 46 | `137`–`182` | 计算 / 解码 / 日志 / 地图 / 实时数据 |
| 站点直链 | 4 | `183`–`186` | 成就 / 备份 / 报告等直链 |
| 全局与组件 | 10 | `K01`–`K10` | 组件 / 规范板；Pixel 打开总版对应章节 |
| **合计** | **197** | | |

- 产品页标题统一取 `crates/core/src/registry.rs` 的产品标题；S9 旧的设计隐喻标题已退役。
- 产品页顺序沿用 `S9.pages` 的页面板顺序；Pixel manifest 按同一顺序生成，条目相邻关系一致。
- `K01–K10` 的顺序也统一：`⌘K 调谐台 · 设置弹层`、基础组件总览、表单输入、表格布局、侧边导航、选择器、只读展示、弹层反馈、状态矩阵、动效分镜。
- 当前项用左侧 2px 主色轨 + 浅底；悬停换浅底；分组标题 10px、大写、字距 `.12em`；项标题 13px，单行省略。
- 搜索按标题、路由、分组过滤，过滤后只保留有命中项的分组；S9 与 Pixel 行为一致。
- 点击 `M` / `01–186` 打开对应页面；点击 `K01–K10`：S9 打开组件板，Pixel 打开设计总版并滚动到对应章节（同一交互结果、不同实现）。

## 3. 切换控件

顶栏右侧的核心切换区顺序固定：

```
[ MOBILE ]  [ DARK / LIGHT ]  [ S9 | PIXEL ]
```

| 控件 | 行为 |
| --- | --- |
| `MOBILE` | 切换当前页的 390×844 视口；再点回到桌面。S9 用板内手机壳，Pixel 用 390px iframe（`embed=1`），两者都不另开「移动端板」。 |
| `DARK / LIGHT` | 切换深 / 浅主题；按钮文字显示**当前主题**，浅色时 `data-on=1`。 |
| `S9 / PIXEL` | 跨设计版切换；当前版本填充高亮，另一版本可点。 |

辅助工具区还包含 **配色方案** 选择器（顶栏下拉，≥1350px 可见；设置抽屉内也有同一份下拉）：
- 方案与产品 `crates/core/src/color_scheme.rs` 同源，共 11 套：`classic` 经典像素、`forest` 森林、`ocean` 海洋、`sunset` 晚霞、`graphite` 石墨、`pico` PICO-8、`gameboy` Game Boy、`nes` 红白机、`commodore` C64、`cga` CGA、`spectrum` ZX Spectrum。
- 两套设计板各自派生自己的 CSS：S9 写 `modern/s9/style/schemes.css`，Pixel 写 `pixel/press/schemes.css`；只换对应皮肤的 token，状态色与字体 / 圆角 / 动效不随方案变。
- 与明暗主题正交：每套方案都有日间 / 夜间两套取值；选择落在 `<html data-scheme="…">`，切换后立即生效，无需重载页面。
- 跨版切换时 `scheme` 写入查询串；未知 id 回退 `classic`。

核心切换区左侧是辅助工具区，两侧同序：

- **Pixel**：`GRID`（网格纸开 / 关）、`REDUCE`（停止逐帧动画）、`⌘K`（页面调谐台）、`设置`（显示抽屉：网格 / 动效 / 主题 / 视口）、`PRINT`（打印当前页）。
- **S9**：同样的 `GRID / REDUCE / ⌘K / 设置 / 输出`，最前面多一个 `SCAN`（信号扫描）。

`<1350px` 时辅助工具整组收起，只保留 `MOBILE / THEME / SKIN`；核心切换区的位置、尺寸与顺序始终不变。

## 4. 跨版切换契约

两个板都从 URL 查询串恢复状态；切换时把同一组参数传给对端：

| 参数 | 取值 | 含义 |
| --- | --- | --- |
| `route` | `/practice` 等 | 当前产品路由；没有对应板时回首页 |
| `board` | `spec` `practice` … | S9 板 id；用于回到 S9 专有板（规格 / 组件） |
| `theme` | `light` / `dark` | 主题；Pixel 内部映射为 `day` / `night` |
| `scheme` | `classic` `forest` … | 配色方案 id；两套设计板共用同一组 id，缺省 / 未知回退 `classic` |
| `rail` | `标题\|偏移[\|序号]`（如 `WSPR 弱信号传播\|3`） | 左侧目录当前顶部首条目的标题与相对偏移；同名条目再带「第几个」（0 起，缺省 0）；两板按标题对齐，保留切换前的菜单滚动位置。编码与恢复只在共享的 `docs/design/rail-sync.js` 里实现 |
| `view` | `desktop` / `mobile` | 当前视口 |

示例：

```text
S9 → Pixel:
pixel-press.html?route=/practice&board=practice&theme=light&scheme=forest&view=mobile#/practice

Pixel → S9:
s9-console-design.html?route=/practice&board=practice&theme=light&scheme=forest&view=mobile
```

规则：

1. **同一页面**：`route` 精确匹配；S9 专有板通过 `board` 保留，Pixel 回到首页时再带回。
2. **同一主题**：跨版只传 `light` / `dark`，一一对应。Pixel 自己的移动预览 iframe 用 `day` / `night`
   （同一份主题的内部写法），所以 Pixel 两种写法都认；任何其它取值两边都忽略、沿用默认。
3. **同一视口**：`desktop` / `mobile`；切换后仍停在手机壳 / 手机 iframe。
4. **页面内状态不跨文档**：表单草稿、正文滚动位置属于各自文档；切回原板时由原板自己的状态恢复，
   不通过 URL 传递。跨版保证「页 / 主题 / 配色 / 视口 / 左侧目录位置」一致：左侧目录位置通过 `rail`
   传「当前顶部首条目标题 + 相对偏移」，两板按标题定位（条目顺序与高度略有差异也不会漂移）。
5. 参数只放查询串；页面路由放 hash（Pixel）或板 id（S9），两者不混用。

## 5. 移动端

- **不设独立移动端板**：S9 的 `移动端 390 × 844` 板已移除；每个页面通过 `MOBILE` 进入 390 视口。
- S9：当前板装进 `.s9-mobile-shell`，在板内保留原有交互与宽度档 360 / 390 / 480。
- Pixel：当前页保留在 DOM，另渲染 390×844 的 iframe；iframe 以 `?embed=1` 打开，隐藏侧栏、顶栏与移动预览控件，只显示页面本身。
- 两侧的 `MOBILE` 都在顶栏同一位置，再点退出；退出后回到桌面视图，页面不换。

## 6. 文件与实现

| 内容 | S9 | Pixel |
| --- | --- | --- |
| 入口 | `modern/s9-console-design.html` | `pixel/pixel-press.html` |
| 侧栏 / 顶栏样式 | `modern/s9/style/shell.css` | `pixel/press/press.css` |
| 导航 / 渲染 | `modern/s9/src/runtime/render.js` | `pixel/press/app.js` |
| 切换 / 状态 | `modern/s9/src/runtime/actions.js`、`modern/s9/src/main.js` | `pixel/press/app.js` |
| 配色方案 | `modern/s9/style/schemes.css`（`html[data-scheme]`） | `pixel/press/schemes.css`（`html[data-scheme]`） |
| 目录位置同步 | 共享 `docs/design/rail-sync.js`（`window.HAM_DESIGN_RAIL`）；取条目 / 标题的适配在 `modern/s9/src/runtime/render.js` | 同左；适配在 `pixel/press/app.js` |
| 移动预览 | 板内 `.s9-mobile-shell` | `?embed=1` iframe |

修改任一外壳时同步本文件与两边入口；新增页面分区时先改 §2 的顺序表，再改两侧导航排序。

**S9 专有板（规格 / 组件）与 Pixel 路径的对应表有两份，必须同步改**：
S9 侧是 `modern/s9/src/runtime/actions.js` 的 `PIXEL_META`（S9 板 id → Pixel 路径），
Pixel 侧是 `pixel/press/manifest.js` 里 `/_spec/*` 条目的 `s9` 字段（Pixel 路径 → S9 板 id）。
新增或改名规格 / 组件板时两处一起改，否则跨版切换会落回首页。

## 7. 验收

- [ ] 两侧侧栏 260px、顶栏 60px；品牌、面包屑、搜索、导航、底部统计位置一致。
- [ ] 页面 header 在主区顶部吸顶（外壳 header 之下，间隔 12px），页面 footer 随页面滚动；两层 header 不重叠。
- [ ] 两侧核心切换控件 `MOBILE / THEME / SKIN` 都在顶栏最右，顺序相同。
- [ ] 两侧辅助工具（GRID / REDUCE / ⌘K / 设置 / 输出）同序；Pixel 有 PRINT，S9 多一个 SCAN；窄屏整组收起。
- [ ] S9 侧栏不再出现「移动端 390 × 844」板；每页 `MOBILE` 仍可用。
- [ ] S9 ↔ Pixel 切换后，页面、主题、视口三者一致；S9 专有板经 `board` 参数可回到原板。
- [ ] Pixel 手机预览的 iframe 内没有侧栏与顶栏；S9 手机壳不出现双重外壳。
- [ ] 1440 与 1200 下顶栏不横向溢出；侧栏搜索过滤后分组/计数同步。
- [ ] 两侧 `cargo make check-structure` / `readme-check` 通过。
