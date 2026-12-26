/* S9 CONSOLE · s9/src/pages/pg_antenna_topics.js · 天线补充专题（/antenna-topics）页面级板
   功能基线：crates/app/src/pages/antenna_topics.rs
   + crates/core/src/antenna_topics.rs::VERTICAL_CONCEPTS / VERTICAL_TIPS
     · TRAP_CONCEPTS / TRAP_TIPS · LPDA_CONCEPTS / LPDA_TIPS · GAIN_CONCEPTS / GAIN_TIPS
   + crates/app/src/components/nec_template_link.rs（LPDA 模型的「在求解器中打开」）
   + 路由外壳：/antenna-topics → topic_quiz 分类「天线」（自测 3 题）与 related 4 条。
   版面：页头（身份 + 四题索引 + 读法）→ 4 项读数
        → 01 垂直天线与地网（效率 / 下垂 / 根数 + 8 概念 + 4 要点）
        → 02 天线陷阱（谐振曲线 + 替代做法 + 6 概念 + 4 要点）
        → 03 对数周期天线（楔形 + 算例读数 + 模型交接 + 7 概念 + 3 要点）
        → 04 增益口径（双刻度 + 地面反射 + 测量方法 + 9 概念 + 3 要点）
        → 页尾 → 状态 / 版式 / 契约 / 改版 / 族级。

   30 条概念、14 条要点都是 core 的逐字快照；分组、读数、楔形、曲线与刻度只服务扫读，
   原文整句仍在各条里。真实口径与差异见 docs/design/modern/s9-antenna-topics-page-redesign.md。 */

/* ---------- 数据：四个专题 ----------
   group 只按原文语义分组；keyRead 只摘原文里的数字或公式，不新增读数。 ---------- */

S9.ATP_SECTIONS = [
  {
    key: 'vertical',
    no: '01',
    tone: 'blue',
    title: '垂直天线与地网',
    en: 'VERTICAL & RADIALS',
    meta: '8 概念 · 4 要点 · 2 组',
    lead:
      '垂直振子把地面当作另一半：理想大地上它等价于「振子 + 镜像」的半波偶极子；地网的电阻与辐射电阻一起决定效率。先读三张图——效率、下垂角、根数，再回到 8 条原文。',
    groups: [
      {
        key: 'A',
        label: '地网与效率',
        hint: '地面是另一半',
        items: [
          {
            no: '01',
            term: '镜像原理',
            text:
              '¼ 波长垂直振子靠地面（或地网）充当另一半：理想大地上它等价于「振子 + 镜像」组成的半波偶极子，馈点电阻是偶极子的一半，增益多 3 dB。核对（necpp，14.2 MHz）：偶极子 72.1 Ω / 2.14 dBi，理想大地上的垂直振子 36.0 Ω / 5.15 dBi，电阻之比 0.500、增益差 +3.01 dB。',
            keyRead: '72.1 Ω / 2.14 dBi ↔ 36.0 Ω / 5.15 dBi · 0.500 · +3.01 dB',
          },
          {
            no: '02',
            term: '地网在做什么',
            text:
              '为振子底端的回流电流提供低电阻通路。地网不足时电流改走大地，大地电阻与辐射电阻串联、白白发热：效率 = 辐射电阻 ÷（辐射电阻 + 地损电阻）。地损电阻与辐射电阻同为 36 Ω 时效率只剩 50%（−3 dB）。',
            keyRead: '效率 = 辐射电阻 ÷（辐射电阻 + 地损电阻）· 36 + 36 Ω → 50%',
          },
          {
            no: '03',
            term: '效率看馈点电阻，不看驻波比',
            text:
              '地网越差，馈点电阻越高、驻波比反而「变好」：36 Ω 的辐射电阻串上 14 Ω 地损正好 50 Ω、驻波比 1.00，效率却只有 72%。驻波比好不等于效率高；判断地网要看馈点电阻比 36 Ω 高出多少，或对比实际信号强度。',
            keyRead: '36 + 14 = 50 Ω · 驻波比 1.00 · 效率 72%',
          },
          {
            no: '04',
            term: '下垂地网与 50 Ω',
            text:
              '自由空间里 4 根 ¼ 波长地网水平伸出时，馈点电阻只有约 23 Ω；让地网向下倾斜电阻就升高：30° 约 43 Ω、45° 约 53 Ω、60° 约 60 Ω（necpp，垂直振子已调到谐振）。所以下垂约 45° 的地网可以直接接 50 Ω 同轴。这是自由空间里的结果，近地架设时数值会随大地变化。',
            keyRead: '23 / 43 / 53 / 60 Ω · 0° / 30° / 45° / 60°',
          },
          {
            no: '05',
            term: '贴地与埋地地网',
            text:
              '地网贴地或埋在浅土里时靠根数取胜。美国 FCC 对调幅广播的要求是：至少 90 根、至少 ¼ 波长、等间隔的埋地径向线，120 根、0.35–0.4 波长算「极好」（47 CFR §73.189(b)(4)）。业余场合到不了这个规模，但方向一致：同样的线材，一般认为分给更多根比拉长少数几根更划算。',
            keyRead: '≥ 90 根 · ≥ ¼ 波长 · 120 根 · 0.35–0.4 波长',
          },
        ],
      },
      {
        key: 'B',
        label: '架设与电流',
        hint: '抬高、扼流、缩短',
        items: [
          {
            no: '06',
            term: '抬高地网',
            text:
              '地网抬离地面、按谐振长度剪，只要少量几根就能把大地损耗压得很低；代价是要有支撑，而且每个波段各剪一组。长度按 ¼ 波长算，约 71.5 ÷ 频率（MHz）米（与「公式速查」里 ¼ 波长天线的公式同一口径），再按谐振修剪。',
            keyRead: '71.5 ÷ 频率（MHz）米 · 每个波段各一组',
          },
          {
            no: '07',
            term: '共模电流',
            text:
              '地网不足时同轴电缆的外皮会充当地网：馈线上出现共模电流，方向图变形，接收时还会把噪声引进来。在馈点加共模扼流圈，并补地网。',
            keyRead: '馈点加共模扼流圈 · 并补地网',
          },
          {
            no: '08',
            term: '缩短垂直天线',
            text:
              '高度小于 ¼ 波长的垂直振子，辐射电阻随（高度 ÷ 波长）² 急剧下降，要用加载线圈抵消容抗。线圈放在振子中段比放在底部好，顶部加容性帽更好；加载线圈的估算见「工具」里的电短天线加载线圈。',
            keyRead: '辐射电阻随（高度 ÷ 波长）² 下降 · 中段加载 · 顶部容性帽',
          },
        ],
      },
    ],
    tipsTitle: '垂直天线要点',
    tips: [
      '先量馈点电阻：把天线调到谐振后用天线分析仪读 R。接近 36 Ω 说明地网基本合格；明显更高而驻波比很漂亮，多半是地损在作怪。',
      '垂直极化的低仰角优势依赖地面：海水边与导电好的土壤最好，城市里的硬化地面最差。',
      '每个波段都要有对应长度的地网：只给 20 米配的地网，用到 40 米上等于地网不足。',
      '屋顶、车载这类没法铺地的场合，用多根抬高的谐振地网，或把天线改成端馈并在馈点加共模扼流圈。',
    ],
    foot:
      '8 条概念与 4 条要点逐字来自 ham_web_core::antenna_topics::{VERTICAL_CONCEPTS, VERTICAL_TIPS}；necpp 数字来自 crates/nec/reference/antenna_topics_necpp.py（14.2 MHz、1 mm 细导线），FCC 条文来自 47 CFR §73.189(b)(4)。效率条、下垂条与根数尺只复述原文数字，不新增测量值。',
  },
  {
    key: 'trap',
    no: '02',
    tone: 'gold',
    title: '天线陷阱（Trap）',
    en: 'TRAPS',
    meta: '6 概念 · 4 要点 · 2 组',
    lead:
      '陷阱是一颗随频率变身的并联 LC：在谐振点把外段隔开，在低波段又变成加载电感。先看清「低感 / 高阻 / 高容」三段，再读代价与三种替代做法。',
    groups: [
      {
        key: 'A',
        label: '器件怎么工作',
        hint: '随频率变化的绝缘子',
        items: [
          {
            no: '01',
            term: '并联谐振 LC',
            text:
              '陷阱是并联的电感和电容，谐振频率 f₀ = 1/(2π√(LC))。在 f₀ 处阻抗很高，相当于一个「随频率变化的绝缘子」，把外段隔开；低于 f₀ 呈感性，高于 f₀ 呈容性。',
            keyRead: 'f₀ = 1 ÷ (2π√(LC)) · 低感 · 高阻 · 高容',
          },
          {
            no: '02',
            term: '双波段偶极子怎么工作',
            text:
              '内段取高波段的半波；高波段上陷阱谐振，外段被隔离。低波段上陷阱呈感性，相当于给天线加载，所以内外两段的总长可以比同频的直导线短（ARRL《QST》1996 年 11 月 Lab Notes）。「工具」里的陷阱偶极子计算器按此算外段长度，并用 NEC 做自证。',
            keyRead: '内段取高波段半波 · 低波段陷阱呈感性',
          },
          {
            no: '03',
            term: '杂散电容',
            text:
              '线圈匝间电容、外壳与导线之间的电容都与陷阱并联，会把谐振点往低处拉；设计时 C 要填含杂散在内的总电容。',
            keyRead: '杂散电容与陷阱并联 · 谐振点往低处拉',
          },
          {
            no: '04',
            term: '非谐振陷阱',
            text:
              '也可以让陷阱谐振在两个波段之间：低波段用它的感抗、高波段用它的容抗，各自凑出一个谐振长度（ARRL Handbook 补充文件里的两波段加载偶极子就是这个思路）。陷阱的损耗因此更小，但整副天线的带宽并不会变宽。',
            keyRead: '低波段感抗 · 高波段容抗 · 带宽不会变宽',
          },
        ],
      },
      {
        key: 'B',
        label: '代价与替代',
        hint: '变短 ≠ 变好',
        items: [
          {
            no: '05',
            term: '代价',
            text:
              '线圈电阻带来损耗，带宽变窄，重量和风阻增加，造价与维护成本上升。陷阱让天线变短、省事，但不会让它变得更好（同一篇 Lab Notes 的结论）。',
            keyRead: '损耗 · 带宽窄 · 重量 / 风阻 · 造价 / 维护',
          },
          {
            no: '06',
            term: '替代方案',
            text:
              '扇形偶极子：几根不同长度的导线并联在同一个馈点，每根对应一个波段；谐振的那根阻抗接近 50–75 Ω，失谐的几根阻抗高得多，合起来仍接近单根谐振导线。跳线偶极子：逐波段短接绝缘子，损耗最低、带宽不打折，但换波段要走到天线旁。再就是天调加开线馈线。',
            keyRead: '扇形偶极 · 跳线偶极 · 天调 + 开线馈线',
          },
        ],
      },
    ],
    tipsTitle: '陷阱要点',
    tips: [
      '先调陷阱、后调天线：用天线分析仪或栅流表单独找出陷阱的并联谐振点，再装上去修外段。',
      '外段先留长，从最高波段开始往低波段调：每改一段只看那一个波段的谐振。',
      '陷阱谐振时两端电压很高：电容耐压与线圈温升要按功率选，不要只看标称电容值。',
      'NEC 建模时，单个频率上的并联 LC 就是一个纯电抗，可以换成该频率下电抗相同的串联元件（本站的陷阱计算器就是这样自证的）。',
    ],
    foot:
      '6 条概念与 4 条要点逐字来自 ham_web_core::antenna_topics::{TRAP_CONCEPTS, TRAP_TIPS}；定性结论来自 ARRL《QST》1996 年 11 月 Lab Notes 与 ARRL Handbook 补充文件。谐振曲线只画「低感 / 高阻 / 高容」三段走势，不是元件实测；替代做法只列原文点名的作用与代价。',
  },
  {
    key: 'lpda',
    no: '03',
    tone: 'green',
    title: '对数周期天线（LPDA）',
    en: 'LOG-PERIODIC',
    meta: '7 概念 · 3 要点 · 1 个模型',
    lead:
      'LPDA 把振子长度与间距按同一个比例缩放，让活动区随频率沿天线滑动。先看楔形与算例读数（τ = 0.90、σ = 0.16、14–28 MHz），再回到 7 条原文；页内提供本站求解器里的现成模型。',
    groups: [
      {
        key: 'A',
        label: '结构与馈电',
        hint: '等比缩放 + 交叉馈电',
        items: [
          {
            no: '01',
            term: '几何级数',
            text:
              '振子长度与间距按同一个比例缩放：τ = L(n+1) ÷ L(n) < 1 是相邻振子的长度比，σ = d(n) ÷ (2·L(n)) 是相对间距（d 为相邻振子的间距）。所有振子的端点落在同一个楔形的两条边上，楔形半顶角 α 满足 tan α = (1 − τ) ÷ (4σ)。',
            keyRead: 'τ = L(n+1) ÷ L(n) · σ = d ÷ (2L) · tan α = (1 − τ) ÷ (4σ)',
          },
          {
            no: '02',
            term: '活动区',
            text:
              '任一频率上只有长度接近半波长的那几根振子在有效辐射，其余起引向或反射作用。换频率时活动区沿天线移动，所以增益与阻抗在很宽的频带内变化不大。',
            keyRead: '只有接近半波长的几根有效 · 活动区随频率移动',
          },
          {
            no: '03',
            term: '馈电',
            text:
              '相邻振子交叉馈电（沿馈线每过一个振子交换一次接法，相邻振子相位差 180°）；波束指向最短振子所在的一端（顶点）。',
            keyRead: '交叉馈电 · 相邻相位差 180° · 波束指向最短振子',
          },
        ],
      },
      {
        key: 'B',
        label: '设计与取舍',
        hint: '带宽、臂长、与八木',
        items: [
          {
            no: '04',
            term: '设计带宽',
            text:
              '活动区自己占一段带宽：B_ar = 1.1 + 7.7(1 − τ)²·cot α（Carrel 1961 的拟合式）。结构（最长到最短振子）要覆盖 B_s = B × B_ar，B 是最高频率 ÷ 最低频率；振子数 N = 1 + ln(B_s) ÷ ln(1/τ)，小数部分超过约 0.3 就进位（Carrel / Cebik 的步骤）。',
            keyRead: 'B_ar = 1.1 + 7.7(1 − τ)²·cot α · B_s = B × B_ar · N = 1 + ln B_s ÷ ln(1/τ)',
          },
          {
            no: '05',
            term: '算例：14–28 MHz',
            text:
              '取 τ = 0.90、σ = 0.16，B = 2：cot α = 4σ ÷ (1 − τ) = 6.40，α = 8.9°；B_ar = 1.59，B_s = 3.19；N = 12.0，取 12 根；最长振子约为 14 MHz 的半波长 10.7 m；臂长 L = (λ_max ÷ 4)(1 − 1/B_s)·cot α = 23.5 m。σ 缩小到 0.05 时 cot α = 2.0，臂长缩到 6.4 m，N = 9.7，取 10 根。',
            keyRead: 'cot α 6.40 · α 8.9° · B_ar 1.59 · B_s 3.19 · 12 根 · 10.7 m · L 23.5 m',
          },
          {
            no: '06',
            term: 'τ 与 σ 的取舍',
            text:
              'τ 大：振子多、增益与阻抗更平坦；σ 大：臂长变长，增益随之升高，直到最佳 σ 为止。Cebik 给的取值范围是 0.8 ≤ τ ≤ 0.98、0.03 ≤ σ ≤ σ_opt；业余常取偏小的 σ，拿一些增益换更短的臂。',
            keyRead: '0.8 ≤ τ ≤ 0.98 · 0.03 ≤ σ ≤ σ_opt',
          },
          {
            no: '07',
            term: '与八木比较',
            text:
              'LPDA 的单位长度增益低于八木，换来整个频带内增益与驻波比都比较平坦：一副按 14–28 MHz 设计的 LPDA 能覆盖 20 / 17 / 15 / 12 米四个波段，以及 10 米波段 28 MHz 以下的部分（设计上限取 29.7 MHz 才能盖满 10 米）；八木在窄带内的增益与前后比更好。',
            keyRead: '单位长度增益低于八木 · 整个频带平坦 · 八木窄带更好',
          },
        ],
      },
    ],
    tipsTitle: '对数周期天线要点',
    tips: [
      '最长振子取低端频率的半波长（实际略长），最短振子要比高端频率再留余量 —— 结构带宽 B_s 多出的部分就是这份余量。',
      '相邻振子的接线接反（没有交叉）会让方向图和驻波比明显变坏；调试时先用天线分析仪扫整个频带，驻波比应平稳。',
      '本站求解器已支持交叉线（TL 的 Z0 取负）：下面的按钮在求解器里打开 τ = 0.90、σ = 0.16、12 根振子的 LPDA 模型（Z0 取 150 Ω，只是一个能用的取值，不是最优设计）；在 14.2–28.5 MHz 的 5 个频点上，馈电阻抗与 necpp 相差在 2% 以内，最大增益相差不超过 0.1 dB，前后比相差不超过 2 dB，波束指向最短振子一侧。这是对另一套 NEC-2 实现的对拍，不是实测。',
    ],
    foot:
      '7 条概念与 3 条要点逐字来自 ham_web_core::antenna_topics::{LPDA_CONCEPTS, LPDA_TIPS}；算例的每个数字由 ham_web_core::antenna_topics::lpda_design 的四条单测对着核对（Carrel 1961 / Cebik 步骤）。楔形按 τ = 0.90、σ = 0.16 等比绘制，活动区位置只是示意；模型窗口里的 Z0 = 150 Ω 与对拍口径都来自 nec_templates 的模板说明。',
  },
  {
    key: 'gain',
    no: '04',
    tone: 'accent',
    title: 'dBi 与 dBd：增益的口径',
    en: 'GAIN BASIS',
    meta: '9 概念 · 3 要点 · 3 组',
    lead:
      '同一副天线，dBi 的数字总比 dBd 大 2.15。先对齐参照与功率口径，再看地面反射与实现增益，最后用替代法、三天线法与远场条件把数字量出来。',
    groups: [
      {
        key: 'A',
        label: '口径与换算',
        hint: '先问参照',
        items: [
          {
            no: '01',
            term: '两个参照',
            text:
              'dBi 以各向同性辐射器（理想点源）为参照，dBd 以自由空间中的半波偶极子为参照；半波偶极子本身是 2.15 dBi，所以 dBi = dBd + 2.15（necpp：细导线偶极子最大增益 2.14 dBi）。同一副天线，dBi 的数字总比 dBd 大 2.15。',
            keyRead: 'dBi = dBd + 2.15 · 半波偶极子 2.14 dBi（necpp）',
          },
          {
            no: '02',
            term: '换算与功率口径',
            text:
              'EIRP 以点源为参照、ERP 以半波偶极子为参照：EIRP = ERP × 1.64（+2.15 dB）。例：标称 8.15 dBi 的天线，相对点源是 6.5 倍功率增益，相对半波偶极子是 6 dBd = 4.0 倍。',
            keyRead: 'EIRP = ERP × 1.64 · 8.15 dBi → 6.5× / 6 dBd = 4.0×',
          },
          {
            no: '03',
            term: '增益不是放大',
            text:
              '天线是无源器件，增益只是把能量集中到某些方向：增益 = 方向性 × 效率（IEEE Std 145：无耗天线的增益等于方向性）。8 dBi 的方向天线，在别的方向一定比点源弱。',
            keyRead: '增益 = 方向性 × 效率 · 无源器件 · 别的方向更弱',
          },
        ],
      },
      {
        key: 'B',
        label: '地面与实现',
        hint: '标称值含不含地面',
        items: [
          {
            no: '04',
            term: '地面反射增益',
            text:
              'HF 水平天线的标称增益常常「含地面反射」。同一副偶极子架在理想大地上方 0.125–1 波长（7 个高度）时，最大增益比自由空间高 4.8–6.9 dB；换成平均大地（εr = 13、σ = 5 mS/m，反射系数近似）是 3.2–5.6 dB（necpp，14.2 MHz）。厂商只写「x dBi」而不说明含不含地面时，这个数字不能与自由空间的值直接比。',
            keyRead: '理想大地 +4.8–6.9 dB · 平均大地 +3.2–5.6 dB · 14.2 MHz',
          },
          {
            no: '05',
            term: '增益与实现增益',
            text:
              'IEEE Std 145 定义的增益不含阻抗失配与极化失配；「实现增益」把阻抗失配也算进去，与接在什么系统上有关。驻波比很差的天线，增益可以很高，实现增益却很低。',
            keyRead: '增益不含失配 · 实现增益含阻抗失配',
          },
        ],
      },
      {
        key: 'C',
        label: '测量与误差',
        hint: '怎么量、在哪量',
        items: [
          {
            no: '06',
            term: '替代法（比较法）',
            text:
              '用已知增益的参考天线（标准增益天线，或校准过的半波偶极子）与被测天线轮流接收同一个信号源，同样的距离、同样的发射功率：读数差加上参考增益就是被测增益；参考是半波偶极子时，结果直接是 dBd。',
            keyRead: '读数差 + 参考增益 · 参考是偶极子时直接得 dBd',
          },
          {
            no: '07',
            term: '三天线法',
            text:
              '手里没有已知增益的天线时，用三副天线两两互测（固定距离，共三次），解三个方程得出三副天线各自的增益；收发角色可以互换。',
            keyRead: '三副两两互测 · 固定距离 · 共三次',
          },
          {
            no: '08',
            term: '远场距离',
            text:
              '测量距离要在远场：R > 2D² ÷ λ（D 为天线最大尺寸）。方向性强的天线、要得到准确数字时，距离还要更远，并要核对邻近耦合的影响。',
            keyRead: 'R > 2D² ÷ λ · 方向性强还要更远',
          },
          {
            no: '09',
            term: '误差来源',
            text:
              '阻抗失配（先测 S11、做失配修正）、馈线损耗与电缆晃动、极化不匹配（线极化对圆极化固有 3 dB）、地面反射与周围物体、读数电平的量化。口径与「测量实验室」一致：每一项都估一个范围，最后合成不确定度。',
            keyRead: 'S11 修正 · 馈线 · 极化（线对圆 3 dB）· 地面 · 量化',
          },
        ],
      },
    ],
    tipsTitle: '增益口径要点',
    tips: [
      '看增益数字先问参照：dBi 还是 dBd？含不含地面？是最大值还是水平面的值？',
      '比较两副天线先统一参照：dBd 加 2.15 再与 dBi 比。',
      '自己测对比增益时，用同高度、同距离、同极化，先后换天线做 A/B 比较，重复几次看起伏；别在近场里测。',
    ],
    foot:
      '9 条概念与 3 条要点逐字来自 ham_web_core::antenna_topics::{GAIN_CONCEPTS, GAIN_TIPS}；dBi / dBd / 实现增益的定义来自 IEEE Std 145-2013，地面反射数字来自 antenna_topics_necpp.py（14.2 MHz）。双刻度只画 0 dBd ↔ 2.15 dBi 与 6 dBd ↔ 8.15 dBi 两组原文换算；地面反射条是原文区间，不是测量曲线上采样。',
  },
];

S9.ATP_COUNT = {
  topics: S9.ATP_SECTIONS.length,
  concepts: S9.ATP_SECTIONS.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.items.length, 0), 0),
  tips: S9.ATP_SECTIONS.reduce((n, s) => n + s.tips.length, 0),
  segments: S9.ATP_SECTIONS.reduce(
    (n, s) => n + s.groups.reduce((m, g) => m + g.items.length, 0) * 2 + s.tips.length,
    0,
  ),
  related: 4,
  models: 1,
  groups: S9.ATP_SECTIONS.reduce((n, s) => n + s.groups.length, 0),
};

S9.ATP_TEXT = {
  kicker: 'ANTENNAS / FIELD NOTES',
  title: '天线补充专题',
  en: 'ANTENNA FIELD NOTES',
  sub: '垂直天线与地网 · 天线陷阱 · 对数周期天线 · dBi 与 dBd 的增益口径',
  vertical: '01 垂直天线与地网 / VERTICAL',
  trap: '02 天线陷阱 / TRAP',
  lpda: '03 对数周期天线 / LPDA',
  gain: '04 增益的口径 / GAIN BASIS',
  after: '页尾 / AFTER',
};

S9.ATP_INDEX = [
  { no: '01', tone: 'blue', name: '垂直与地网', hint: '镜像 · 地网 · 地损', key: '36.0 Ω / 5.15 dBi' },
  { no: '02', tone: 'gold', name: '天线陷阱', hint: '并联谐振 · 外段', key: 'f₀ = 1 ÷ (2π√(LC))' },
  { no: '03', tone: 'green', name: '对数周期天线', hint: '算例 14–28 MHz', key: 'α 8.9° · 12 根' },
  { no: '04', tone: 'accent', name: '增益口径', hint: '参照 · 实现增益', key: 'dBi = dBd + 2.15' },
];

/* ---------- 渲染：页头索引与读数 ---------- */

S9.atpIndexRow = (s) => `<div class="s9-atp-index-row" data-tone="${s.tone}" role="listitem">
  <span class="s9-atp-index-no s9-mono">${s.no}</span>
  <div class="s9-atp-index-main">
    <b>${escText(s.name)}</b>
    <i>${escText(s.hint)}</i>
  </div>
  <span class="s9-atp-index-key s9-mono">${escText(s.key)}</span>
</div>`;

S9.atpIndex = () => `<div class="s9-atp-index" role="list" aria-label="四个专题索引">
  ${S9.ATP_INDEX.map(S9.atpIndexRow).join('')}
</div>
<p class="s9-atp-index-note">键读数只摘原文能引用的数字或公式；四行不是新算的结果，点不进第二层。</p>`;


/* ---------- 渲染：概念与要点 ---------- */

S9.atpConcept = (c) => `<article class="s9-atp-concept">
  <div class="s9-atp-concept-top">
    <span class="s9-atp-concept-no s9-mono">${c.no}</span>
    <h4>${escText(c.term)}</h4>
  </div>
  <p>${escText(c.text)}</p>
  <div class="s9-atp-key"><span class="s9-mono">KEY</span><i>${escText(c.keyRead)}</i></div>
</article>`;

S9.atpGroup = (g) => `<div class="s9-atp-grp">
  <div class="s9-atp-grp-head">
    <span class="s9-mono">${g.key}</span>
    <b>${escText(g.label)}</b>
    <i>${escText(g.hint)}</i>
  </div>
  <div class="s9-atp-grp-items">${g.items.map(S9.atpConcept).join('')}</div>
</div>`;

S9.atpTip = (text, i) => `<li class="s9-atp-tip">
  <span class="s9-atp-tip-no s9-mono">${String(i + 1).padStart(2, '0')}</span>
  <p>${escText(text)}</p>
</li>`;

S9.atpRegister = (sec) => `<div class="s9-atp-reg">
  ${sec.groups.map(S9.atpGroup).join('')}
</div>
<div class="s9-atp-tipsblock">
  <div class="s9-atp-tips-head">
    <h4>${escText(sec.tipsTitle)}</h4>
    <span class="s9-mono">${sec.tips.length} 条 · 原文照录</span>
  </div>
  <ol class="s9-atp-tips">${sec.tips.map(S9.atpTip).join('')}</ol>
</div>`;

/* ---------- 渲染：01 垂直天线与地网 ---------- */

S9.atpEff = () => `<div class="s9-atp-eff">
  <div class="s9-atp-eff-row" data-tone="red">
    <div class="s9-atp-eff-top"><span class="s9-mono">36 + 36 Ω</span><b class="s9-mono">50%</b></div>
    <div class="s9-atp-eff-track" aria-hidden="true"><i style="width:50%"></i></div>
    <div class="s9-atp-eff-foot"><span>辐射 36 Ω + 地损 36 Ω</span><em class="s9-mono">−3 dB</em></div>
  </div>
  <div class="s9-atp-eff-row" data-tone="gold">
    <div class="s9-atp-eff-top"><span class="s9-mono">36 + 14 Ω</span><b class="s9-mono">72%</b></div>
    <div class="s9-atp-eff-track" aria-hidden="true"><i style="width:72%"></i></div>
    <div class="s9-atp-eff-foot"><span>馈点 50 Ω · 驻波比 1.00</span><em>效率仍只有 72%</em></div>
  </div>
</div>
<p class="s9-atp-warn">驻波比好 ≠ 效率高：地损把馈点电阻凑成了 50 Ω。</p>`;

S9.atpDroop = () => {
  const rows = [
    ['0° · 水平', 23, 38.3],
    ['30°', 43, 71.7],
    ['45°', 53, 88.3],
    ['60°', 60, 100],
  ];
  return `<div class="s9-atp-droop">
    ${rows.map(([deg, ohm, pct]) => `<div class="s9-atp-droop-row" data-tone="blue">
      <span class="s9-atp-droop-deg s9-mono">${deg}</span>
      <i class="s9-atp-droop-track" aria-hidden="true"><b style="width:${pct}%"></b></i>
      <span class="s9-atp-droop-ohm s9-mono">约 ${ohm} Ω</span>
    </div>`).join('')}
  </div>
  <p class="s9-atp-rig-note">自由空间 · 4 根 ¼λ · 垂直振子已调到谐振；近地架设数值会随大地变化。</p>`;
};

S9.atpRadial = () => `<div class="s9-atp-radial">
  <div class="s9-atp-radial-track" aria-hidden="true">
    <i class="s9-atp-radial-fill"></i>
    <i class="s9-atp-radial-ext"></i>
    <i class="s9-atp-radial-mark"></i>
  </div>
  <div class="s9-atp-radial-axis s9-mono" aria-hidden="true"><span>0</span><span class="s9-atp-radial-90">90</span><span>120</span></div>
  <div class="s9-atp-radial-legend">
    <span><b class="s9-mono">≥ 90 根</b><i>≥ ¼ 波长 · 等间隔</i></span>
    <span><b class="s9-mono">120 根</b><i>0.35–0.4 波长 · 极好</i></span>
  </div>
  <p class="s9-atp-rig-note">47 CFR §73.189(b)(4) 的广播口径；业余到不了这个规模，方向一致：同样线材分给更多根更划算。</p>
</div>`;

S9.atpVerticalRig = () => `<div class="s9-atp-rig s9-atp-rig--three">
  <div class="s9-atp-rig-cell">
    <div class="s9-atp-rig-head"><span>效率 / EFFICIENCY</span><span class="s9-mono">R_r ÷ (R_r + R_g)</span></div>
    ${S9.atpEff()}
  </div>
  <div class="s9-atp-rig-cell">
    <div class="s9-atp-rig-head"><span>下垂地网 / DROOP</span><span class="s9-mono">4 × ¼λ</span></div>
    ${S9.atpDroop()}
  </div>
  <div class="s9-atp-rig-cell">
    <div class="s9-atp-rig-head"><span>地网根数 / RADIALS</span><span class="s9-mono">FCC AM</span></div>
    ${S9.atpRadial()}
  </div>
</div>`;

/* ---------- 渲染：02 天线陷阱 ---------- */

S9.atpTrapCurve = () => `<div class="s9-atp-trapfig">
  <div class="s9-atp-rig-head"><span>阻抗 / REACTANCE</span><span class="s9-mono">f₀ = 1 ÷ (2π√(LC))</span></div>
  <div role="img" aria-label="并联谐振陷阱的阻抗示意：低于 f0 呈感性，在 f0 处阻抗很高，高于 f0 呈容性；曲线是示意，不是元件实测">
    <svg class="s9-atp-trap-svg" viewBox="0 0 320 150" aria-hidden="true">
      <line class="s9-atp-trapaxis" x1="28" y1="124" x2="296" y2="124"></line>
      <line class="s9-atp-trapaxis" x1="28" y1="18" x2="28" y2="124"></line>
      <line class="s9-atp-trapgrid" x1="28" y1="97" x2="296" y2="97"></line>
      <line class="s9-atp-trapgrid" x1="28" y1="70" x2="296" y2="70"></line>
      <line class="s9-atp-trapgrid" x1="28" y1="43" x2="296" y2="43"></line>
      <line class="s9-atp-trapf0" x1="160" y1="22" x2="160" y2="124"></line>
      <path class="s9-atp-trapcurve" d="M28 116 C 80 112, 120 30, 160 28 C 200 26, 240 112, 292 116"></path>
      <text class="s9-atp-traplabel" x="30" y="138">LOW · INDUCTIVE</text>
      <text class="s9-atp-traplabel" x="160" y="16" text-anchor="middle">f0 · HIGH Z</text>
      <text class="s9-atp-traplabel" x="292" y="138" text-anchor="end">HIGH · CAPACITIVE</text>
    </svg>
  </div>
  <p class="s9-atp-rig-note">曲线只画「低感 / 高阻 / 高容」三段走势，不是元件实测；f₀ 由 L 与 C 决定。</p>
</div>`;

S9.atpChoice = (tone, tag, name, text, note) => `<article class="s9-atp-choice" data-tone="${tone}">
  <span class="s9-atp-choice-tag s9-mono">${tag}</span>
  <h4>${escText(name)}</h4>
  <p>${escText(text)}</p>
  <i>${escText(note)}</i>
</article>`;

S9.atpChoices = () => `<div class="s9-atp-choices">
  ${S9.atpChoice(
    'gold',
    'TRAP',
    '陷阱偶极',
    '线圈电阻带来损耗，带宽变窄，重量和风阻增加，造价与维护成本上升。',
    '陷阱让天线变短、省事，但不会让它变得更好。',
  )}
  ${S9.atpChoice(
    'green',
    'FAN',
    '扇形偶极',
    '几根不同长度的导线并联在同一个馈点；谐振的那根阻抗接近 50–75 Ω，失谐的几根阻抗高得多。',
    '合起来仍接近单根谐振导线。',
  )}
  ${S9.atpChoice(
    'blue',
    'LINK',
    '跳线偶极',
    '逐波段短接绝缘子，损耗最低、带宽不打折。',
    '换波段要走到天线旁。',
  )}
  ${S9.atpChoice(
    'violet',
    'TUNER',
    '天调 + 开线馈线',
    '原文只把它列为替代方向，没有展开。',
    '不补原文没有的损耗或带宽结论。',
  )}
</div>`;

S9.atpTrapRig = () => `<div class="s9-atp-rig s9-atp-rig--two">
  <div class="s9-atp-rig-cell">${S9.atpTrapCurve()}</div>
  <div class="s9-atp-rig-cell">
    <div class="s9-atp-rig-head"><span>替代做法 / ALTERNATIVES</span><span class="s9-mono">原文 06</span></div>
    ${S9.atpChoices()}
  </div>
</div>`;

/* ---------- 渲染：03 对数周期天线 ---------- */

S9.atpWedge = () => {
  const tau = 0.9;
  const sigma = 0.16;
  const n = 12;
  const lens = Array.from({ length: n }, (_, i) => Math.pow(tau, i));
  const dists = [];
  let acc = 0;
  for (let i = 0; i < n - 1; i += 1) {
    dists.push(acc);
    acc += 2 * sigma * lens[i];
  }
  dists.push(acc);
  const boom = dists[n - 1];
  const W = 460;
  const H = 270;
  const x0 = 42;
  const span = 380;
  const y0 = 120;
  const scaleX = span / boom;
  const scaleY = span / boom;
  const elems = lens.map((L, i) => {
    const cx = x0 + dists[i] * scaleX;
    const half = 0.5 * L * scaleY;
    const active = i >= 5 && i <= 7;
    return `<line class="s9-atp-welm${active ? ' s9-atp-welm--active' : ''}" x1="${cx.toFixed(1)}" y1="${(y0 - half).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(y0 + half).toFixed(1)}"></line>`;
  }).join('');
  const tips = lens.map((L, i) => {
    const cx = x0 + dists[i] * scaleX;
    const half = 0.5 * L * scaleY;
    return { cx, top: y0 - half, bottom: y0 + half };
  });
  const topLine = tips.map((t) => `${t.cx.toFixed(1)},${t.top.toFixed(1)}`).join(' ');
  const bottomLine = tips.map((t) => `${t.cx.toFixed(1)},${t.bottom.toFixed(1)}`).join(' ');
  const activeLeft = tips[4].cx;
  const activeRight = tips[8] ? tips[8].cx : tips[7].cx;
  return `<div class="s9-atp-wedge">
    <div class="s9-atp-wedge-head"><span>楔形 / GEOMETRY</span><span class="s9-mono">τ 0.90 · σ 0.16 · 12 根</span></div>
    <div role="img" aria-label="LPDA 楔形示意：12 根振子按 τ = 0.90、σ = 0.16 等比缩放，活动区在振子 6–8 附近，波束指向最短振子一端；几何是示意，活动区位置不代入频率">
      <svg class="s9-atp-wedge-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <rect class="s9-atp-wedge-active" x="${activeLeft.toFixed(1)}" y="${(y0 - 96).toFixed(1)}" width="${(activeRight - activeLeft).toFixed(1)}" height="192"></rect>
      <polyline class="s9-atp-wedge-line" points="${topLine}"></polyline>
      <polyline class="s9-atp-wedge-line" points="${bottomLine}"></polyline>
      <line class="s9-atp-wedge-boom" x1="${x0 - 10}" y1="${y0}" x2="${(x0 + span + 14).toFixed(1)}" y2="${y0}"></line>
      <circle class="s9-atp-wedge-feed" cx="${x0}" cy="${y0}" r="3"></circle>
      ${elems}
      <text class="s9-atp-wedge-label" x="${x0}" y="${y0 - 112}">FEED</text>
      <text class="s9-atp-wedge-label" x="${x0 + span}" y="${y0 - 62}" text-anchor="end">SHORTEST</text>
      <text class="s9-atp-wedge-label" x="${(activeLeft + activeRight) / 2}" y="${y0 + 104}" text-anchor="middle">ACTIVE ZONE</text>
      <path class="s9-atp-wedge-beam" d="M${x0 + 150} ${y0 + 122} h150 M${(x0 + 300)} ${y0 + 122} l-8 -4 M${(x0 + 300)} ${y0 + 122} l-8 4"></path>
      <text class="s9-atp-wedge-label" x="${x0 + 150}" y="${y0 + 138}">BEAM</text>
      </svg>
    </div>
    <div class="s9-atp-wedge-legend">
      <span><i class="s9-atp-lg-line"></i>楔形边 = 振子端点</span>
      <span><i class="s9-atp-lg-active"></i>活动区随频率移动（示意）</span>
      <span><i class="s9-atp-lg-feed"></i>馈电在最长的左端</span>
    </div>
    <p class="s9-atp-rig-note">几何按 τ = 0.90、σ = 0.16 等比绘制；活动区位置只作示意，不代入频率；波束指向最短振子一端。</p>
  </div>`;
};

S9.atpLpdaRead = () => {
  const cells = [
    ['cot α', '6.40', '4σ ÷ (1 − τ)'],
    ['α', '8.9°', '楔形半顶角'],
    ['B_ar', '1.59', '活动区带宽'],
    ['B_s', '3.19', '结构带宽'],
    ['N', '12.0 → 12', '取整后 12 根'],
    ['最长振子', '10.7 m', '14 MHz 半波长'],
    ['臂长 L', '23.5 m', '最长到最短'],
    ['σ 0.05', '6.4 m', '臂长缩到'],
  ];
  return `<div class="s9-atp-lpda-read" role="list" aria-label="14–28 MHz LPDA 算例读数">
    ${cells.map(([name, value, note]) => `<div class="s9-atp-lpda-cell" role="listitem">
      <span>${escText(name)}</span>
      <b class="s9-mono">${escText(value)}</b>
      <i>${escText(note)}</i>
    </div>`).join('')}
  </div>
  <div class="s9-atp-lpda-alt">
    <span class="s9-mono">σ = 0.05</span>
    <span>cot α = 2.0</span>
    <span>臂长缩到 <b class="s9-mono">6.4 m</b></span>
    <span>N = 9.7，取 <b class="s9-mono">10 根</b></span>
  </div>`;
};

S9.atpModel = () => `<div class="s9-atp-model">
  <div class="s9-atp-model-main">
    <div class="s9-atp-model-head">
      <span class="s9-mono">MODEL / lpda-14-28mhz</span>
      <span class="s9-atp-model-tag s9-mono">12 根 · 11 条交叉线</span>
    </div>
    <b>对数周期偶极阵（14–28 MHz，12 根）</b>
    <p>求解器侧名称。14.2–28.5 MHz 的 5 个频点与 necpp 对拍：馈电阻抗相差 2% 以内、最大增益相差不超过 0.1 dB、前后比相差不超过 2 dB，波束指向最短振子一侧。这是对另一套 NEC-2 实现的对拍，不是实测。</p>
  </div>
  <a class="s9-atp-model-open" href="#/nec" data-act="go" data-board="nec" data-template="lpda-14-28mhz" aria-label="在求解器中打开：对数周期偶极阵（14–28 MHz，12 根）">在求解器中打开 <span aria-hidden="true">→</span></a>
</div>`;

S9.atpVs = () => `<div class="s9-atp-vs">
  <div class="s9-atp-vs-cell" data-tone="green">
    <span class="s9-mono">LPDA</span>
    <b>整个频带内增益与驻波比平稳</b>
    <i>单位长度增益低于八木</i>
  </div>
  <div class="s9-atp-vs-cell" data-tone="gold">
    <span class="s9-mono">YAGI</span>
    <b>窄带内增益与前后比更好</b>
    <i>LPDA 用单位长度增益换平坦</i>
  </div>
</div>`;

S9.atpLpdaRig = () => `<div class="s9-atp-rig s9-atp-rig--lpda">
  <div class="s9-atp-rig-cell">${S9.atpWedge()}</div>
  <div class="s9-atp-rig-cell">
    <div class="s9-atp-rig-head"><span>算例 / WORKED EXAMPLE</span><span class="s9-mono">14–28 MHz</span></div>
    ${S9.atpLpdaRead()}
    ${S9.atpVs()}
  </div>
</div>
${S9.atpModel()}`;

/* ---------- 渲染：04 增益口径 ---------- */

S9.atpGainRuler = () => `<div class="s9-atp-gain">
  <div class="s9-atp-rig-head"><span>双刻度 / REFERENCE</span><span class="s9-mono">dBi = dBd + 2.15</span></div>
  <div role="img" aria-label="dBi 与 dBd 双刻度：0 dBd 对齐 2.15 dBi，6 dBd 对齐 8.15 dBi；同一副天线 dBi 的数字总比 dBd 大 2.15">
    <div class="s9-atp-gain-row">
    <span class="s9-atp-gain-label s9-mono">dBd</span>
    <div class="s9-atp-gain-track" aria-hidden="true">
      <i class="s9-atp-gain-fill"></i>
      <i class="s9-atp-gain-mark" style="left:18%"></i>
      <i class="s9-atp-gain-mark" style="left:78%"></i>
      <span class="s9-atp-gain-tick" style="left:18%">0</span>
      <span class="s9-atp-gain-tick" style="left:78%">6</span>
    </div>
  </div>
  <div class="s9-atp-gain-row" data-tone="blue">
    <span class="s9-atp-gain-label s9-mono">dBi</span>
    <div class="s9-atp-gain-track" aria-hidden="true">
      <i class="s9-atp-gain-fill"></i>
      <i class="s9-atp-gain-mark" style="left:18%"></i>
      <i class="s9-atp-gain-mark" style="left:78%"></i>
      <span class="s9-atp-gain-tick" style="left:18%">2.15</span>
      <span class="s9-atp-gain-tick" style="left:78%">8.15</span>
    </div>
  </div>
  <div class="s9-atp-gain-bridge"><span class="s9-mono">+2.15 dB</span>半波偶极子 = 2.15 dBi；同一副天线，dBi 总比 dBd 大 2.15</div>
  </div>
  <div class="s9-atp-gain-power">
    <div><span>相对点源</span><b class="s9-mono">6.5×</b><i>8.15 dBi</i></div>
    <span class="s9-atp-gain-eq s9-mono">EIRP = ERP × 1.64</span>
    <div><span>相对半波偶极</span><b class="s9-mono">4.0×</b><i>6 dBd</i></div>
  </div>
  <p class="s9-atp-rig-note">天线是无源器件：增益只是把能量集中到某些方向；8 dBi 的方向天线，在别的方向一定比点源弱。</p>
</div>`;

S9.atpReflection = () => `<div class="s9-atp-refl">
  <div class="s9-atp-rig-head"><span>地面反射增益 / GROUND</span><span class="s9-mono">14.2 MHz · 0.125–1λ</span></div>
  <div class="s9-atp-refl-row" data-tone="muted">
    <span>自由空间</span>
    <i class="s9-atp-refl-track" aria-hidden="true"><b style="left:0;width:0"></b></i>
    <span class="s9-atp-refl-val s9-mono">基准</span>
  </div>
  <div class="s9-atp-refl-row" data-tone="green">
    <span>理想大地</span>
    <i class="s9-atp-refl-track" aria-hidden="true"><b style="left:68.6%;width:30%"></b></i>
    <span class="s9-atp-refl-val s9-mono">+4.8–6.9 dB</span>
  </div>
  <div class="s9-atp-refl-row" data-tone="gold">
    <span>平均大地</span>
    <i class="s9-atp-refl-track" aria-hidden="true"><b style="left:45.7%;width:34.3%"></b></i>
    <span class="s9-atp-refl-val s9-mono">+3.2–5.6 dB</span>
  </div>
  <div class="s9-atp-refl-axis s9-mono" aria-hidden="true"><span>0</span><span>7 dB</span></div>
  <p class="s9-atp-rig-note">同一副偶极子架高 0.125–1 波长（7 个高度）；平均大地 εr = 13、σ = 5 mS/m（反射系数近似）。厂商只写「x dBi」而不说明含不含地面时，不能与自由空间的值直接比。</p>
</div>`;

S9.atpMethods = () => `<div class="s9-atp-methods">
  <article class="s9-atp-method" data-tone="green">
    <span class="s9-mono">A · SUBSTITUTION</span>
    <h4>替代法（比较法）</h4>
    <p>参考天线（标准增益天线或校准过的半波偶极子）与被测天线轮流接收同一信号源，同距离、同发射功率：读数差加上参考增益就是被测增益；参考是偶极子时，结果直接是 dBd。</p>
  </article>
  <article class="s9-atp-method" data-tone="blue">
    <span class="s9-mono">B · THREE ANTENNAS</span>
    <h4>三天线法</h4>
    <p>没有已知增益的天线时，三副天线两两互测（固定距离，共三次），解三个方程得出各自的增益；收发角色可以互换。</p>
  </article>
  <article class="s9-atp-method" data-tone="gold">
    <span class="s9-mono">C · FAR FIELD</span>
    <h4>远场与误差</h4>
    <p>R > 2D² ÷ λ（D 为天线最大尺寸）；方向性强的天线、要准确数字时还要更远，并核对邻近耦合。</p>
    <div class="s9-atp-mchips">
      <span>S11 失配修正</span>
      <span>馈线损耗 · 电缆晃动</span>
      <span>极化失配（线对圆 3 dB）</span>
      <span>地面反射 · 周围物体</span>
      <span>读数量化</span>
    </div>
  </article>
</div>`;

S9.atpGainRig = () => `<div class="s9-atp-rig s9-atp-rig--two">
  <div class="s9-atp-rig-cell">${S9.atpGainRuler()}</div>
  <div class="s9-atp-rig-cell">${S9.atpReflection()}</div>
</div>
${S9.atpMethods()}`;

/* ---------- 页面板 ---------- */

S9.B.pg_antenna_topics = () => {
  const C = S9.ATP_COUNT;
  const contract = S9.routeDataContract('/antenna-topics', 'antennas');
  const [vertical, trap, lpda, gain] = S9.ATP_SECTIONS;
  const related = [
    ['/antennas', '天线型式'],
    ['/antenna-modeling', '天线建模'],
    ['/grounding', '接地与防雷'],
    ['/measurement-lab', '测量实验室'],
  ];

  /* ---------- 页头 ---------- */
  const head = `<div class="s9-atp-head" ${S9.attrI(1)}>
    <div class="s9-atp-head-main">
      <span class="s9-atp-kicker s9-mono">${S9.ATP_TEXT.kicker}</span>
      <div class="s9-atp-title-row">
        <h2 class="s9-h s9-atp-title">${S9.ATP_TEXT.title}</h2>
        <span class="s9-atp-title-en s9-mono">${S9.ATP_TEXT.en}</span>
        <span class="s9-atp-count s9-mono">${C.topics} 专题 · ${C.concepts} 概念 · ${C.tips} 要点 · ${C.segments} 段原文</span>
      </div>
      <p class="s9-atp-sub">${escText(S9.ATP_TEXT.sub)}</p>
      <p class="s9-atp-intro">四个常被跳过的天线题：先把垂直天线的地网与效率读清楚，再看陷阱怎么隔开波段、LPDA 怎么把带宽摊平，最后统一增益的参照。原文逐字照录，页内只做分组、读图与算式复述；页尾「自测 3 题」与「相关主题 ${C.related} 条」由路由外壳追加。</p>
      <div class="s9-atp-readpath" role="list" aria-label="本页读法顺序">
        <span class="s9-atp-readpath-label s9-mono" aria-hidden="true">READ PATH</span>
        <span role="listitem" data-tone="blue"><b class="s9-mono">01</b>读地网</span>
        <span role="listitem" data-tone="gold"><b class="s9-mono">02</b>拆陷阱</span>
        <span role="listitem" data-tone="green"><b class="s9-mono">03</b>算 LPDA</span>
        <span role="listitem" data-tone="accent"><b class="s9-mono">04</b>对增益</span>
      </div>
      <div class="s9-atp-tags">${F.tag('STATIC · 编译期')}${F.tag('SIG · READ', { tone: 'blue' })}${F.tag('necpp · 14.2 MHz 核对')}</div>
      <p class="s9-atp-scope"><span class="s9-mono">SCOPE</span>只读速查 · 不含天线设计 / 计算 / 测量，也不联网取器件参数；唯一的动作是把现成 LPDA 模型交给求解器。</p>
    </div>
    <div class="s9-atp-head-side">
      ${S9.atpIndex()}
    </div>
  </div>`;

  /* ---------- 4 项读数 ---------- */
  const readout = `<div class="s9-atp-readout" role="list" aria-label="本页规模读数" ${S9.attrI(2)}>
    ${F.readoutCard('atp', C.concepts, '条', '核心概念', '8 / 6 / 7 / 9 · 逐字照录', 'blue')}
    ${F.readoutCard('atp', C.tips, '条', '操作要点', '4 / 4 / 3 / 3 · 原文整句', 'gold')}
    ${F.readoutCard('atp', C.segments, '段', '原文总量', `${C.concepts * 2} 概念字段 + ${C.tips} 要点`, 'green')}
    ${F.readoutCard('atp', C.models, '个', '可载入模型', 'lpda-14-28mhz · 一次性交接', 'accent')}
  </div>`;

  /* ---------- 01 垂直天线与地网 ---------- */
  const verticalSec = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="atp-vertical-h">${escText(vertical.title)}</h3>
    <p class="s9-atp-intro-p">${escText(vertical.lead)}</p>
    ${S9.atpVerticalRig()}
    ${S9.atpRegister(vertical)}
    <div class="s9-atp-foot">${F.note(vertical.foot)}</div>
  `, { className: 's9-atp-sec', attrs: `data-topic="vertical" aria-labelledby="atp-vertical-h" ${S9.attrI(3)}`, flush: true, tag: 'section', head: F.panelHead(S9.ATP_TEXT.vertical, vertical.meta) })}`;

  /* ---------- 02 天线陷阱 ---------- */
  const trapSec = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="atp-trap-h">${escText(trap.title)}</h3>
    <p class="s9-atp-intro-p">${escText(trap.lead)}</p>
    ${S9.atpTrapRig()}
    ${S9.atpRegister(trap)}
    <div class="s9-atp-foot">${F.note(trap.foot)}</div>
  `, { className: 's9-atp-sec', attrs: `data-topic="trap" aria-labelledby="atp-trap-h" ${S9.attrI(4)}`, flush: true, tag: 'section', head: F.panelHead(S9.ATP_TEXT.trap, trap.meta) })}`;

  /* ---------- 03 对数周期天线 ---------- */
  const lpdaSec = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="atp-lpda-h">${escText(lpda.title)}</h3>
    <p class="s9-atp-intro-p">${escText(lpda.lead)}</p>
    ${S9.atpLpdaRig()}
    ${S9.atpRegister(lpda)}
    <div class="s9-atp-foot">${F.note(lpda.foot)}</div>
  `, { className: 's9-atp-sec', attrs: `data-topic="lpda" aria-labelledby="atp-lpda-h" ${S9.attrI(5)}`, flush: true, tag: 'section', head: F.panelHead(S9.ATP_TEXT.lpda, lpda.meta) })}`;

  /* ---------- 04 增益口径 ---------- */
  const gainSec = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="atp-gain-h">${escText(gain.title)}</h3>
    <p class="s9-atp-intro-p">${escText(gain.lead)}</p>
    ${S9.atpGainRig()}
    ${S9.atpRegister(gain)}
    <div class="s9-atp-foot">${F.note(gain.foot)}</div>
  `, { className: 's9-atp-sec', attrs: `data-topic="gain" aria-labelledby="atp-gain-h" ${S9.attrI(6)}`, flush: true, tag: 'section', head: F.panelHead(S9.ATP_TEXT.gain, gain.meta) })}`;

  /* ---------- 页尾 ---------- */
  const after = `${F.panel('', '', `
    <h3 class="s9-sr-only" id="atp-after-h">页尾：自测 3 题、相关主题 4 条与本页没有溯源行</h3>
    <div class="s9-atp-after-body">
      <div class="s9-atp-after-cell">
        <div class="s9-atp-after-head"><span class="s9-atp-after-no s9-mono">01</span><span class="s9-atp-after-flag s9-mono">题库驱动 · 可空</span></div>
        <div class="s9-atp-after-figure"><span class="s9-atp-after-num s9-mono">3</span><span class="s9-atp-after-unit s9-mono">题</span></div>
        <h4>自测 3 题</h4>
        <p class="s9-note">按 /antenna-topics → 天线 从 A 类题库抽 3 题；单选 / 多选，作答即判分，显示已答与答对，可「换一组」。候选不足 3 道按实际条数；题库无候选时整块不出现。</p>
      </div>
      <div class="s9-atp-after-cell">
        <div class="s9-atp-after-head"><span class="s9-atp-after-no s9-mono">02</span><span class="s9-atp-after-flag s9-mono">静态登记 · 4 条</span></div>
        <div class="s9-atp-after-topics">${related.map(([path, name]) => {
          const board = routeBoardId(path);
          return `<a class="s9-atp-topic" href="#/${escText(board)}" data-act="go" data-board="${escText(board)}">${escText(name)}</a>`;
        }).join('')}</div>
        <h4>相关主题</h4>
        <p class="s9-note">4 条由 core::related::RELATED 登记；跳转后离开本页。旧页同样展示 4 条，不是 6 条。</p>
      </div>
      <div class="s9-atp-after-cell">
        <div class="s9-atp-after-head"><span class="s9-atp-after-no s9-mono">03</span><span class="s9-atp-after-flag s9-mono">页面内</span></div>
        <h4>溯源</h4>
        <p class="s9-atp-source">本页没有溯源行。</p>
        <p class="s9-note">AntennaTopicsPage 只挂 KnowledgePage 与 8 个 Section；未使用 ProvenanceNote。设计不补一条没有来源戳的「依据」；核心数字的出处写在每节脚注里。</p>
      </div>
    </div>
  `, { className: 's9-atp-after', attrs: `aria-labelledby="atp-after-h" ${S9.attrI(7)}`, flush: true, tag: 'section', head: F.panelHead(S9.ATP_TEXT.after, '路由外壳 · 2 块 + 1 条说明') })}`;

  /* ---------- 状态与空态 ---------- */
  const states = [
    ['4 个专题', '每节都有概念与要点；常量恒非空（单测断言每节 ≥ 6 概念、要点 ≥ 3 条）；不画骨架屏', '单测钉住'],
    ['数字口径', 'necpp / FCC / LPDA 算例 / 地面反射的数字都有出处；页面不改写、不四舍五入到失真', '单测钉住'],
    ['分组', '8 概念分 2 组、6 概念分 2 组、7 概念分 2 组、9 概念分 3 组；只按原文语义分组', '呈现派生'],
    ['读图', '效率条、下垂地网、根数尺、谐振曲线、楔形、双刻度、反射条都是示意，不是测量曲线', '示意样本'],
    ['模型交接', '1 个模板 lpda-14-28mhz；点链接写一次模板 id，/nec 取走并清除', '一次性'],
    ['页尾自测', '题库分类「天线」抽 3 题；不足按实际条数，无候选整块不出现', '外壳 · 可空'],
    ['相关主题', '固定 4 条：天线型式 / 天线建模 / 接地与防雷 / 测量实验室', '外壳 · 静态'],
    ['译文缺失', '知识库词典缺 en / es 时回退中文；数字、公式、型号不翻译', '译文层'],
    ['搜索 / 深链', '30 条概念 + 14 条要点 = 44 条入站内搜索；模板 id 不进搜索文本；页面不写 URL', '外壳能力'],
    ['窄屏', '三列读数与三列仪器在 ≤1024 收成单列；概念卡 ≤720 单列；页面不横向溢出', '版式状态'],
  ];
  const stateRows = states.map(([k, v, n]) => [F.mono(k), v, F.badge(n, n.includes('派生') || n.includes('可空') || n.includes('一次性') || n.includes('示意') || n.includes('版式') ? '' : 'accent')]);
  const statePanel = `${F.panel('', '', `
      ${F.alert('本页没有加载 / 错误态：30 条概念与 14 条要点都是编译期常量，图形全部由原文数字与比例画出。', { tone: 'info' })}
      <div class="s9-atp-tw" tabindex="0" role="region" aria-label="状态与空态表（可横向滚动）">
        ${F.table(['触发', '页面表现', '口径'], stateRows, { density: 'compact' })}
      </div>
      ${F.note('空态只可能来自外壳：题库不足 3 题或相关主题未登记；页面主体不补 0、不补示例读数。')}
    `, { className: 's9-atp-states', bodyClassName: 's9-stack', head: F.panelHead('状态与空态 / STATES', `${states.length} 条 · 静态页只有这些分支`) })}`;

  /* ---------- 版式状态 ---------- */
  const layoutCard = (label, tone, title, note) => `<div class="s9-atp-layout" data-tone="${tone}">
    ${F.tag(label, { tone })}
    <h3>${title}</h3>
    <p class="s9-atp-layout-note">${note}</p>
  </div>`;
  const layouts = `${F.panel('', '', `
    <div class="s9-atp-layouts">
      ${layoutCard('桌面', 'accent', '≥ 1025px', '页头左文右四题索引（360px）；4 项读数一行；01 三列仪器 + 两列概念；02 曲线与替代做法两列；03 楔形与算例两列 + 模型条；04 双刻度 / 反射两列 + 三张方法卡；页尾三格。')}
      ${layoutCard('平板', 'blue', '721–1024px', '页头纵排、索引整宽；读数 2×2；01 三列仪器改单列或两列；概念仍两列；02 / 03 / 04 纵排；模型条纵排；页尾三格压紧。')}
      ${layoutCard('窄屏', 'blue', '≤ 720px', '页头纵排、索引整宽；读数 2×2；所有仪器单列；概念单列；要点单列；页尾单列；版式四列改一列。长公式与长标识符换行不截断。')}
      ${layoutCard('手机预览', 'gold', '360 / 390 / 480', '保持同一信息结构：4 个专题、30 张概念卡、14 条要点、1 个模型条与 4 条相关主题；不折成第二套卡片，不横向滚。')}
    </div>
    <div class="s9-atp-layouts-foot">${F.note('旧页是一串同权的两列概念与项目符号；新页仍只有一套信息结构（专题 → 概念组 → 条目），窄屏只换列数，不换语义。')}</div>
  `, { className: 's9-atp-layouts-panel', flush: true, head: F.panelHead('版式状态 / LAYOUT', '3 档重排 · 1 个页尾位置') })}`;

  /* ---------- 数据契约 ---------- */
  const contractPanel = `${F.panel('', '', `
    <div class="s9-atp-tw" tabindex="0" role="region" aria-label="数据契约表（可横向滚动）">
      ${F.table(
        ['契约项', '内容', '来源 / 判定', '状态'],
        [
          [F.mono('页面元数据'), '路径 / 标题 / 副标题 / 8 个区块标题 / 签名', 'registry.rs · shell.json · knowledge.json · interaction.rs', F.badge('已登记', 'accent')],
          [F.mono('垂直天线与地网'), '8 条概念（术语 + 说明）+ 4 条要点', 'ham_web_core::antenna_topics::{VERTICAL_CONCEPTS, VERTICAL_TIPS}', F.badge('静态数据', 'accent')],
          [F.mono('天线陷阱'), '6 条概念 + 4 条要点', 'TRAP_CONCEPTS / TRAP_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('对数周期天线'), '7 条概念 + 3 条要点', 'LPDA_CONCEPTS / LPDA_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('增益口径'), '9 条概念 + 3 条要点', 'GAIN_CONCEPTS / GAIN_TIPS', F.badge('静态数据', 'accent')],
          [F.mono('页面头计数'), `${C.topics} 专题 · ${C.concepts} 概念 · ${C.tips} 要点 · ${C.segments} 段原文`, '设计板派生 · 真实集合长度与字段数', F.badge('派生')],
          [F.mono('概念分组'), `${C.groups} 组：2 / 2 / 2 / 3`, '设计板派生 · 只按原文语义分组', F.badge('派生')],
          [F.mono('垂直三张图'), '36 + 36 → 50%；36 + 14 = 50 Ω → 72%；23 / 43 / 53 / 60 Ω；≥ 90 / 120 根', '原文数字 + 比例尺', F.badge('呈现派生')],
          [F.mono('陷阱曲线'), '低感 / f₀ 高阻 / 高容；f₀ = 1 ÷ (2π√(LC))', '原文 01 的定性走势', F.badge('示意')],
          [F.mono('LPDA 算例'), 'cot α 6.40 · α 8.9° · B_ar 1.59 · B_s 3.19 · N 12 · 10.7 m · 23.5 m · σ 0.05 → 6.4 m / 10 根', 'LPDA_CONCEPTS 算例 + lpda_design 单测', F.badge('原文 + 单测', 'accent')],
          [F.mono('LPDA 模型'), 'lpda-14-28mhz · 12 根 · 11 条交叉线 · Z0 = 150 Ω', 'crates/nec/src/nec_templates.rs', F.badge('静态数据', 'accent')],
          [F.mono('增益刻度'), '+2.15 dB · 8.15 dBi = 6 dBd · 6.5× / 4.0× · EIRP = ERP × 1.64', 'GAIN_CONCEPTS 原文数字', F.badge('呈现派生')],
          [F.mono('地面反射条'), '理想大地 +4.8–6.9 dB；平均大地 +3.2–5.6 dB（εr = 13、σ = 5 mS/m）', 'GAIN_CONCEPTS 原文 + necpp', F.badge('原文摘录')],
          [F.mono('页尾自测'), '/antenna-topics → 天线，A 类题库抽 3 题', 'topic_quiz::TOPIC_TOPS + TopicQuiz', F.badge('外壳 · 可为空')],
          [F.mono('相关主题'), '天线型式 / 天线建模 / 接地与防雷 / 测量实验室 4 条', 'core::related::RELATED', F.badge('静态数据', 'accent')],
          [F.mono('站内搜索'), '30 条概念 + 14 条要点 = 44 条入索引；模板 id 不索引', 'core::search::build_index', F.badge('外壳能力')],
          [F.mono('多语言'), `${C.segments} 段正文经 kt_tracked 挂知识库词典（en / es）；数字与公式不译`, 'data/knowledge-i18n/{en,es}/antenna_topics.json', F.badge('译文层')],
          [F.mono('模型交接'), '点链接写模板 id → /nec 挂载取走并清除；一次性', 'nec_template_link.rs · util::stash_nec_template', F.badge('现行行为')],
          [F.mono('溯源'), '页面未挂 ProvenanceNote', 'AntennaTopicsPage', F.badge('无')],
          [F.mono('空态策略'), '常量恒非空；只有外壳块可为空', '页面分支', F.badge('必须保持')],
          [F.mono('写入边界'), '页面不写 URL / 不落盘 / 不发请求；只有交接点击写一次模板 id', '页面只读 + 链接动作', F.badge('只读')],
          [F.mono('工具边界'), '不含天线设计 / 计算 / 测量；/nec 是求解器，/tools 是计算器', '本页不引用工具数据', F.badge('边界')],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note(contract.note)}
    ${F.note(`30 条概念、14 条要点是 core 的编译期表；分组、读数、楔形、曲线与刻度是呈现派生，不改写任何读数。`)}
  `, { className: 's9-atp-contract', flush: true, head: F.panelHead('数据契约 / DATA CONTRACT', contract.availability) })}`;

  /* ---------- 改版对照 ---------- */
  const changed = [
    ['第一屏', '标题 + 副标题 + 八个同权区块', '页头 + **四题索引** + 4 项读数；先看到 36.0 Ω / 5.15 dBi、f₀、α 8.9° 与 +2.15 dB'],
    ['结构', '4 个概念块 + 4 个要点块依次排列，旧页每块都从「01」起', '**四个专题 01–04**；每个专题先读仪器、再读概念组、最后读要点'],
    ['垂直', '8 条长定义平铺', '**效率双读数 / 下垂地网 / 根数尺** 三张图 + 8 条原文；「驻波比好 ≠ 效率高」被提到图下'],
    ['陷阱', '6 条定义与 4 条要点', '**谐振曲线 + 四种做法**；代价与替代方案并排，原文整句仍保留'],
    ['LPDA', '7 条定义，算例埋在第 5 条长句里', '**楔形 + 7 项算例读数 + 模型条**；σ = 0.05 的对照单独一行'],
    ['增益', '9 条定义，参照与测量混在一起', '**dBi/dBd 双刻度 + 地面反射条 + 三张测量卡**；参照、实现增益、误差分层'],
    ['页尾', '自测 3 题 + 相关主题 4 条；无溯源', '同一位置；相关主题 4 条可点，明确「本页没有溯源行」'],
    ['能力', '30 概念 + 14 要点 + 1 个模型链接 + 自测 + 相关', '**一条不多**：无筛选 / 排序 / 搜索框 / 详情 / 收藏 / 导出 / 计算 / 存储'],
  ];
  const changedRows = changed.map(([k, o, n]) => [F.mono(k), o, n.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]);
  const changedPanel = `${F.panel('', '', `
    <div class="s9-atp-tw" tabindex="0" role="region" aria-label="改版对照表（可横向滚动）">
      ${F.table(['维度', '旧页', '新页'], changedRows, { density: 'compact' })}
    </div>
    ${F.note('旧页高度与逐项对照见 docs/design/modern/s9-antenna-topics-page-redesign.md §1.2、§8；本页只改呈现，不改任何数据与外壳行为。')}
  `, { className: 's9-atp-changed', flush: true, head: F.panelHead('改版对照 / WHAT CHANGED', '旧页 → 新页 · 8 条') })}`;

  /* ---------- 族级参考 ---------- */
  const family = `${F.panel('', '', `
    <div class="s9-atp-tw" tabindex="0" role="region" aria-label="族级参考表（可横向滚动）">
      ${F.table(
        ['维度', '内容'],
        [
          ['共享骨架', '页头（身份 + 四题索引 + 读法）→ 4 项读数 → 01 垂直 → 02 陷阱 → 03 LPDA → 04 增益 → 页尾 → 状态 / 版式 / 契约 / 改版 / 族级'],
          ['组件规范', 'F.panel · F.panelHead · F.tag · F.badge · F.table · F.note'],
          ['差异清单', `本页 = ${C.concepts} 条概念 + ${C.tips} 条要点 + ${C.models} 个模型 + ${C.related} 条相关；无搜索 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储。`],
          ['相邻页面', '/antennas 天线型式；/antenna-modeling 天线建模；/grounding 接地与防雷；/measurement-lab 测量实验室；/nec 矩量法求解器；/balun 巴伦；/feedline 馈线。'],
          ['覆盖路由', '/antenna-topics · 见 s9-console-page-coverage.md §6'],
        ],
        { density: 'compact' },
      )}
    </div>
    ${F.note('族级矩阵只作组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
  `, { className: 's9-atp-family', flush: true, head: F.panelHead('族级参考 / FAMILY REFERENCE · F-READ', 'read 族 · 静态速查') })}`;

  return `
  ${F.frame()}
  <div class="s9-page s9-atp-page">
    ${head}
    ${readout}
    ${verticalSec}
    ${trapSec}
    ${lpdaSec}
    ${gainSec}
    ${after}
    ${statePanel}
    ${layouts}
    ${contractPanel}
    ${changedPanel}
    ${family}
  </div>`;
};
