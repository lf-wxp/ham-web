/* S9 CONSOLE · s9/src/pages/pg_cheat_sheet.js · 考点速查手册（/cheat-sheet）页面级板
   功能基线：categories::SUB_NOTES / SUB_CATEGORIES / TOP_CATEGORIES → sections()；
   10 章 112 条静态考点、章级计数、打印（window.print）、空态；
   页尾 TopicQuiz / RelatedTopics 由路由外壳追加，本板只标位置与打印隐藏。
   数据源：crates/core/src/categories.rs 内容快照；不写存储、不发请求、不新增检索。
   版面：封面 → 目录 + 章节定义行 → 手册完 → 页尾 → 状态矩阵 / 数据契约 / 族级参考。 */

/* 内容快照：crates/core/src/categories.rs · SUB_NOTES / SUB_CATEGORIES / TOP_CATEGORIES。
   本板直接渲染 10 章 112 条真实文案；计数由 items.length 派生，不写死。 */
S9.CHEAT_SECTIONS = [
  {
    "key": "法规",
    "name": "无线电法规与管理",
    "items": [
      {
        "code": "1.1.1",
        "name": "无线电管理法规体系",
        "note": "我国无线电管理法律体系自上而下为：法律 → 行政法规《中华人民共和国无线电管理条例》（国务院、中央军委制定）→ 部门规章《业余无线电台管理办法》（工业和信息化部令第 67 号，2024 年 3 月 1 日起施行）。"
      },
      {
        "code": "1.1.2",
        "name": "无线电管理基本术语",
        "note": "频率管理分三个层次：划分（把频段列入频率划分表）→ 分配（把频率规定给一个或多个部门在指定区域使用）→ 指配（把频率批准给具体电台使用）。辐射泛指任何源向外发出的能量流；发射专指由无线电发信电台产生的辐射或辐射产物。"
      },
      {
        "code": "1.2.1",
        "name": "电台设置许可申请",
        "note": "《办法》第七条设台三条件：熟悉无线电管理规定、通过操作技术能力验证、使用符合规定的设备。第十一条（个人）需提交申请表、身份证明复印件、设备说明材料；第十二条（单位）另需营业执照复印件及技术负责人为本单位工作人员的说明。"
      },
      {
        "code": "1.2.2",
        "name": "执照换发/变更/注销",
        "note": "《办法》第二十条：执照有效期不超过 5 年，届满 30 个工作日前申请更换；第二十一条变更事项办理变更；第二十二条终止使用办理注销，注销后 60 个工作日内拆除电台及天线。"
      },
      {
        "code": "1.2.4",
        "name": "业余中继台与信标台",
        "note": "《办法》第五十四条：业余中继台通过接收并放大转发业余信号扩大通联范围；业余信标台通过发射信标信号辅助验证电波传播条件。第九条要求中继台台址布局资源共享、集约；第四十二条要求向覆盖区域内电台提供平等服务。"
      },
      {
        "code": "1.3.1",
        "name": "操作技术能力验证组织",
        "note": "《办法》第二十七条：国家无线电管理机构可组织实施 A、B、C 三类验证；省级可组织实施 A 类和 B 类验证。第二十八条不得收取费用，第二十九条合格者颁发证书。"
      },
      {
        "code": "1.3.2",
        "name": "操作能力类别与权限",
        "note": "《办法》第二十五条操作能力分 A、B、C 三类。第三十条权限：A 类 30–3000MHz 且 ≤25W；B 类 30MHz 以下 ≤15W（不大于 15W）或 30MHz 以上 ≤25W；C 类 30MHz 以下 ≤1000W 或 30MHz 以上 ≤25W。"
      },
      {
        "code": "1.4.1",
        "name": "电台呼号管理",
        "note": "《办法》第十八条颁发执照时同时核发呼号；第二十三条呼号停止使用应注销，注销 1 年后可重新投入分配；第三十七条通信建立及结束时应发送呼号，过程中间隔不超过 10 分钟。"
      },
      {
        "code": "1.4.2",
        "name": "业余电台分区号",
        "note": "呼号第 3 位数字（分区号是呼号第三部分）为业余电台分区号：1 北京、2 黑龙江吉林辽宁、3 天津河北内蒙古山西、4 上海山东江苏、5 浙江江西福建、6 安徽河南湖北、7 湖南广东广西海南、8 四川重庆贵州云南、9 陕西甘肃宁夏青海、0 新疆西藏。空间业余无线电台的分区号规定为 1。"
      },
      {
        "code": "1.5.1",
        "name": "电台设置与使用规范",
        "note": "《办法》第三条：业余电台只能用于相互通信、技术研究和自我训练，并在业余业务频率范围内收发信号，不得谋取商业利益。第三十八条取得操作能力前可实习，须现场监督指导。"
      },
      {
        "code": "1.5.2",
        "name": "通联行为禁止性规定",
        "note": "《办法》第四十三条列举九项禁止行为：传播违法信息、谋取商业利益、故意干扰、故意收发执照外信号、利用无意接收信息、擅自编制呼号、涂改倒卖出租出借执照、向境外提供涉密电波参数等。"
      },
      {
        "code": "1.5.3",
        "name": "应急通信",
        "note": "《办法》第三条第二款：突发事件应急处置需要，业余电台可与非业余电台通信，内容限于直接相关紧急事务。第六条第二款：紧急情况可不经批准临时设台，48 小时内报告，紧急情况消除后关闭。"
      },
      {
        "code": "1.6.1",
        "name": "监督检查与频谱资源",
        "note": "《办法》第四十四条：无线电管理机构定期检查检测在用业余电台。第四十五条受到有害干扰可向管理机构投诉，境外干扰向国家无线电管理机构投诉。"
      },
      {
        "code": "1.6.2",
        "name": "违法行为与处罚",
        "note": "《办法》第四十七条至第五十二条：按违法情形分别依《无线电管理条例》第七十条、第七十二条、第七十三条、第七十五条处理；构成犯罪的依法追究刑事责任。"
      },
      {
        "code": "1.6.3",
        "name": "国家安全与网络安全",
        "note": "涉及《国家安全法》《网络安全法》《数据安全法》，公民有维护国家安全、保守国家秘密、不得利用网络危害网络安全的义务。"
      },
      {
        "code": "1.2.3",
        "name": "国家许可的电台",
        "note": "国家无线电管理机构直接许可的业余电台包括空间电台（业余卫星）及需跨省域协调的特殊设台等；申请设置使用此类电台应向国家无线电管理机构提交申请。"
      },
      {
        "code": "1.4.3",
        "name": "呼号前缀与 CQ 分区",
        "note": "呼号前缀由 ITU 分配给各国或地区，中国为 B 系列（BA–BZ）、埃及为 SU 系列等；根据前缀可判断电台所属国家，并对应相应 CQ 分区。"
      }
    ]
  },
  {
    "key": "频率",
    "name": "频率与波段",
    "items": [
      {
        "code": "1.7.1",
        "name": "频率使用规则",
        "note": "同一频段划分给多种业务时分主要业务和次要业务。次要业务电台不得对主要业务产生有害干扰，也不得对来自主要业务的有害干扰提出保护要求。"
      },
      {
        "code": "1.7.2",
        "name": "业余频段与频率划分",
        "note": "业余业务频段由《无线电频率划分规定》确定，实际发信频率应落在划分频段内。业余电台使用业余业务频率无需取得频率使用许可，免收频率占用费。"
      },
      {
        "code": "2.1.1",
        "name": "ITU 无线电区域划分",
        "note": "ITU《无线电规则》把全球划分为三个区域：一区欧洲、非洲、原苏联地区、蒙古，以及波斯湾以西的中东（含伊拉克）；二区美洲及格陵兰、部分太平洋岛屿；三区亚洲大部与大洋洲。我国属第三区。"
      },
      {
        "code": "2.1.2",
        "name": "波段规划与频段使用",
        "note": "IARU 第 3 区波段规划把各波段细分为 CW/数据段与话音段，如 2 米波段话音联络通常位于 144.035–145.800MHz。"
      },
      {
        "code": "2.1.3",
        "name": "CQ 分区",
        "note": "CQ 分区是美国 CQ 杂志为 DX 竞赛划分的 40 个地理分区（CQ Zone 1–40），我国大陆大部在 23、24 区，是计算 WAZ 等奖状成绩的基础。"
      },
      {
        "code": "2.1.4",
        "name": "ITU 分区",
        "note": "ITU 分区是国际电联《无线电规则》划分的 90 个分区（ITU Zone 1–90），我国属 42、43、44 区，是 IARU 竞赛成绩计算的基础。"
      },
      {
        "code": "3.4.6",
        "name": "低频段 135.7kHz",
        "note": "135.7–137.8kHz 为低频业余频段，受法规脚注约束、功率受限；e.i.r.p. 用于衡量含天线增益的总辐射功率。"
      },
      {
        "code": "3.5.6",
        "name": "高频段",
        "note": "高频段（微波/毫米波）受降雨衰减显著，频率越高越严重；122.25–123GHz 等高频业余频段限用于特定业务。"
      }
    ]
  },
  {
    "key": "操作",
    "name": "通联程序与规范",
    "items": [
      {
        "code": "2.2.1",
        "name": "CQ 呼叫与应答",
        "note": "CQ 是普遍呼叫，意为呼叫任何电台。发起前应守听确认频率空闲，呼叫时重复 2–3 次并取得对方呼号。"
      },
      {
        "code": "2.2.2",
        "name": "频率占用与插入呼叫",
        "note": "误判频率空闲盲目呼叫会干扰他人，发起前应守听并询问频率是否占用。加入已有联络应在其发送间隙插入本台呼号；遇险电台要求插入应立即让出。"
      },
      {
        "code": "2.2.3",
        "name": "电台日志与 QSL 卡片",
        "note": "《办法》第三十六条应如实记载通信时间、频率、模式和通信对象，日志保留 2 年以上。QSL 卡片是通联书面确认凭证。"
      },
      {
        "code": "2.2.4",
        "name": "中继台通联",
        "note": "通过中继台通联应事先设好收发频差与亚音参数，呼叫先守听确认空闲，并发送本台呼号。中继台应向覆盖区域提供平等服务。"
      },
      {
        "code": "2.3.1",
        "name": "通联英语常用短句",
        "note": "通联英语固定句式：发起 CQ 用 “CQ CQ CQ, this is <呼号> calling CQ and standing by”；询问占用用 “Is the frequency in use?”；确认抄收用 “Roger / QSL”。"
      },
      {
        "code": "2.3.2",
        "name": "CW 通联程序",
        "note": "CW 通联：回应 CQ 时发送速度应跟随对方；发起呼叫前先守听确认频率空闲。CW 用莫尔斯电码，带宽最窄，速度单位 WPM（每分钟词数）。"
      },
      {
        "code": "2.7.1",
        "name": "DX 通联与竞赛",
        "note": "DX 呼叫用「CQ DX」呼叫远方电台；竞赛中要交换信号报告与序号或分区，遵守竞赛规则与良好操作习惯。"
      },
      {
        "code": "2.7.2",
        "name": "DX 通联与竞赛",
        "note": "大圆距离是地球上两点间最短距离；定向天线应按大圆方位角指向目标地区，例如北京指向欧洲约 300°。"
      },
      {
        "code": "2.7.3",
        "name": "DX 通联与竞赛",
        "note": "竞赛中「TEST」表示比赛、「UP 5」表示在发射频率上方 5kHz 守听；回答前先听清对方守听频率。"
      },
      {
        "code": "2.7.4",
        "name": "DX 通联与竞赛",
        "note": "梅登海德网格定位系统（Maidenhead Grid Locator）用 6 位或 4 位字母数字编码表示经纬度区域，用于交换台址位置。"
      },
      {
        "code": "2.7.5",
        "name": "DX 通联与竞赛",
        "note": "地球按经度 15° 划分 24 个时区，本初子午线为零时区；业余通联统一使用 UTC（协调世界时）。"
      },
      {
        "code": "2.7.6",
        "name": "DX 通联与竞赛",
        "note": "「B4」或「WKD」表示该台之前已通过；参加竞赛应及时提交日志，以便对方确认通联有效性。"
      },
      {
        "code": "3.7.1",
        "name": "业余无线电测向",
        "note": "业余无线电测向（ARDF）用接收机加定向天线定位信号源，可组织竞赛或定位干扰源（QRM）。"
      },
      {
        "code": "3.7.2",
        "name": "业余无线电测向",
        "note": "测向机用环形天线接收磁场、鞭状天线接收电场，通过比较两信号幅度判定来波方向。"
      }
    ]
  },
  {
    "key": "用语",
    "name": "通联用语与缩语",
    "items": [
      {
        "code": "2.1.5",
        "name": "ITU 语音字母拼读法",
        "note": "ITU 语音字母表用固定单词代表字母，避免近音字母混淆：A Alfa、B Bravo、C Charlie、D Delta、E Echo、F Foxtrot、G Golf、H Hotel、I India、J Juliett、K Kilo、L Lima、M Mike、N November、O Oscar、P Papa、Q Quebec、R Romeo、S Sierra、T Tango、U Uniform、V Victor、W Whiskey、X X-ray、Y Yankee、Z Zulu。"
      },
      {
        "code": "2.4.1",
        "name": "Q 简语",
        "note": "Q 简语是 ITU 规定的三字母简语，可兼作问句或陈述句。常见：QRM 人为干扰、QRN 天电干扰、QRO 加大功率、QRP 减小功率、QRQ 加快、QRS 放慢、QRT 停止、QRV 准备好、QRZ 谁在呼叫我、QSB 信号衰落、QSL 确认收妥、QSO 联络、QSY 改变频率、QTH 位置。"
      },
      {
        "code": "2.4.2",
        "name": "通联常用缩语",
        "note": "CW 与文字通联使用大量缩语：73 致敬、CQ 普遍呼叫、DE 来自、R 收到、PSE 请、TNX 谢谢、RST 信号报告、DX 远距离、FB 很好、YL 女操作员、XYL 妻子、OM 老朋友、GND 接地等。天线缩写 DP 偶极、GP 地网垂直、YAGI 八木。"
      },
      {
        "code": "2.1.6",
        "name": "字母解释法",
        "note": "除 ITU 标准字母解释法外，还有民间流传的另类解释法（用国家名、城市名等拼读），常见于 DX 通联，正式场合应使用 ITU 标准拼读法。"
      }
    ]
  },
  {
    "key": "调制",
    "name": "调制方式与数字通信",
    "items": [
      {
        "code": "2.5.1",
        "name": "发射类别与调制方式",
        "note": "发射类别用标准符号标示：J3E 单边带话、F3E 调频话、A3E 双边带调幅话、A1A 等幅电报。SSB 带宽窄适合 HF 远距离；FM 抗干扰适合 VHF/UHF 本地；CW 带宽最窄。"
      },
      {
        "code": "2.6.3",
        "name": "数字语音与数据通信",
        "note": "数字语音与数据：YSF 融合数字语音与数据；D-STAR 提供数字语音与数据并支持联网中继；FreeDV 是开源数字语音，可在 HF 窄带传输。"
      },
      {
        "code": "2.6.4",
        "name": "数字业余电视 DATV",
        "note": "数字业余电视 DATV 把音视频压缩后用于实时图像通信，通过卫星转发器常用 DVB-S/DVB-S2 标准。DSSTV 通常用单边带传输。"
      },
      {
        "code": "2.5.2",
        "name": "发射类别与调制方式",
        "note": "调幅 AM 是载波幅度随调制信号变化的调制，带宽约为 2 倍音频带宽；含载波与上下边带，可细分出 DSB、SSB、抑制载波等类型。"
      },
      {
        "code": "2.6.1",
        "name": "发射类别",
        "note": "发射类别用标准符号标示主载波调制类型，首字母表示主载波调制方式：如 J3E 单边带话、F3E 调频话、A1A 等幅电报。"
      },
      {
        "code": "2.6.2",
        "name": "频移电报",
        "note": "频移电报（FSK）用载波频率偏移表示数字信息，RTTY 即用两音 FSK 传输，常用 45.45 波特、频移 170Hz。"
      },
      {
        "code": "3.7.3",
        "name": "数据通信",
        "note": "HF 数据通信常见 FT8、JT65、PSK31、RTTY 等；FT8 用 8 音（8-FSK）弱信号解码，适合弱信号远距离通信。"
      }
    ]
  },
  {
    "key": "设备",
    "name": "收发设备与技术指标",
    "items": [
      {
        "code": "3.1.1",
        "name": "收发信机基本组成",
        "note": "收发信机由接收与发射两部分组成。接收系统至少含天线、接收机与扬声器/耳机；发射系统至少含话筒/键控器、发射机与天线。"
      },
      {
        "code": "3.1.3",
        "name": "接收辅助设备与功能",
        "note": "接收辅助设备：NB 抑制脉冲干扰；SQL 无信号时关闭音频；AGC 自动稳定输出；前置放大器改善弱信号但可能过载。"
      },
      {
        "code": "3.6.1",
        "name": "发射机与接收机原理",
        "note": "发射机中调制器把待传送信息加载到载波。自制设备取得执照前应接假负载调测。优良接收能力取决于灵敏度、选择性、动态范围与本振稳定性。"
      },
      {
        "code": "3.6.3",
        "name": "接收机技术指标",
        "note": "接收机抗邻近频率干扰能力用选择性表示：镜像抑制比、中频抑制比、邻道抑制比、阻塞特性、互调抑制等。"
      },
      {
        "code": "2.6.5",
        "name": "发射功率与效率",
        "note": "发射功率与电源效率：FM/CW 等恒包络方式电源效率较高（约 80%），输出功率、电源电压与电流关系用 P=UI 计算。"
      },
      {
        "code": "3.1.2",
        "name": "收发信机基本组成",
        "note": "中继台上下行共用一副天线时，在接收机、发射机与天线间插入双工器，利用滤波或环形器隔离上下行信号，防止收发互扰。"
      },
      {
        "code": "3.2.1",
        "name": "收发信机面板功能",
        "note": "RIT（收信微调）在接收时微调频率而不影响发射；XIT（发信微调）在发射时微调频率而不影响接收，用于补偿对方频率偏差。"
      },
      {
        "code": "3.2.2",
        "name": "SDR 接收机",
        "note": "独立 SDR 接收机用宽带数字采样辅助 CW/FT8 解码；SDR 的核心是把射频信号数字化后由软件完成滤波、解调等。"
      },
      {
        "code": "3.2.3",
        "name": "收发信机接口",
        "note": "收发信机与线性功放间连接射频接口、PTT 控制线与 ALC（自动电平控制）线，ALC 用于防止过激励、控制功放输出。"
      },
      {
        "code": "3.6.2",
        "name": "发射机技术指标",
        "note": "必要带宽是恰好保证信息以规定速率和质量传输所需的频带宽度，随发射类别与码速而定，如 25WPM 的 CW 约 150Hz。"
      },
      {
        "code": "3.6.4",
        "name": "软件无线电",
        "note": "SDR 收发信机主要功能由软件实现，提供频谱显示、数字滤波与多种解调；采样率须满足奈奎斯特采样定理。"
      }
    ]
  },
  {
    "key": "天线",
    "name": "天线与馈线",
    "items": [
      {
        "code": "3.3.1",
        "name": "天线基础与增益",
        "note": "天线增益是相对参考天线（半波偶极 dBi/dBd）在最大辐射方向功率密度的比值，来自方向性集中而非能量放大。天线具有互易性。"
      },
      {
        "code": "3.3.2",
        "name": "驻波比 SWR",
        "note": "驻波比 SWR 反映天线与馈线阻抗匹配程度：SWR=(1+|Γ|)/(1-|Γ|)，Γ=(ZL−Z0)/(ZL+Z0)。SWR=1 完全匹配，工程上宜 ≤1.5:1。"
      },
      {
        "code": "3.3.3",
        "name": "馈线与同轴电缆",
        "note": "业余电台馈线通常选 50Ω 同轴电缆，屏蔽好、辐射泄漏小、架设方便、阻抗匹配。"
      },
      {
        "code": "3.3.4",
        "name": "常见天线型式",
        "note": "半波偶极水平架设水平极化增益约 2.15dBi；垂直天线垂直极化低辐射角适合 DX；八木定向高增益。收发极化不一致会产生极化损耗。"
      },
      {
        "code": "3.4.1",
        "name": "常见天线型式",
        "note": "半波偶极天线理想状态是阻抗匹配（约 73Ω）、谐振于工作频率；实际因端点效应振子略短于半波长。"
      },
      {
        "code": "3.4.2",
        "name": "常见天线型式",
        "note": "八木天线由主振子加引向器和反射器组成，是定向天线，引向器方向为最大辐射方向，增益高、前后比大。"
      },
      {
        "code": "3.4.3",
        "name": "常见天线型式",
        "note": "行波天线（如 T2FD、贝伐列奇）靠射频电流沿长导线行进辐射，终端接无感负载吸收能量，形成宽带单向辐射。"
      },
      {
        "code": "3.4.4",
        "name": "野外通联天线",
        "note": "野外短距（100–200km）通联宜用高仰角天线（如低架偶极、NVIS 近垂直入射），借电离层反射实现无盲区通信。"
      },
      {
        "code": "3.4.5",
        "name": "天线调谐器",
        "note": "天线调谐器（天调）把天线呈现的复阻抗变换为发射机所需的 50Ω，使发射机满功率输出，但不能改善天线本身辐射效率。"
      },
      {
        "code": "3.5.1",
        "name": "传输线与馈线",
        "note": "常见传输线有平行双线与同轴电缆；同轴电缆特性阻抗由内外导体尺寸与介质决定，业余电台常用 50Ω。"
      }
    ]
  },
  {
    "key": "传播",
    "name": "电波传播与卫星",
    "items": [
      {
        "code": "3.3.5",
        "name": "多径传播",
        "note": "VHF/UHF 信号随移动周期性变化主要因多径传播：直射波与反射波叠加，相位随位置变化产生驻波式起伏。移动几步或改变频率可改善。"
      },
      {
        "code": "3.3.6",
        "name": "视距与超视距传播",
        "note": "超短波以空间波视距传播为主，极限距离主要取决于收发天线高度；大气波导、对流层散射、突发 E 层、流星余迹可造成超视距联络。"
      },
      {
        "code": "3.8.1",
        "name": "业余卫星与特殊传播",
        "note": "AMSAT 是业余卫星组织；OSCAR 是业余卫星系列名。我国首颗业余卫星为希望一号（HO-68）。EME 宜在月球距离近时进行，接收极微弱信号应把低噪声前置放大器装在天线端。流星余迹最常用 6 米波段。"
      },
      {
        "code": "2.2.5",
        "name": "深空通信",
        "note": "深空指距地球约 200 万公里及更远的空间；卫星轨道参数包括轨道倾角、周期、远/近地点等，业余地球卫星多为近地轨道（LEO）。"
      },
      {
        "code": "3.5.2",
        "name": "电磁波基础",
        "note": "电磁波由电场与磁场组成，二者相互垂直且都与传播方向垂直，属横波，由交变电磁场交替激励向外传播。"
      },
      {
        "code": "3.5.3",
        "name": "电磁波基础",
        "note": "自由空间波阻抗约 377Ω；远场辐射场强与距离成反比、功率密度与距离平方成反比。"
      },
      {
        "code": "3.5.4",
        "name": "电波传播形式",
        "note": "电波传播形式分为地波、天波（电离层反射）与空间波（视距）；地面波衰减与地表导电率和频率有关。"
      },
      {
        "code": "3.5.5",
        "name": "电离层传播预测",
        "note": "短波电离层传播预测需太阳黑子数（或太阳通量）、月份、时间等参数；太阳通量（10.7cm 射电流量）取值范围约 50–300：最低值可取 50 左右，最高值可取 300。"
      }
    ]
  },
  {
    "key": "基础",
    "name": "电子电工基础",
    "items": [
      {
        "code": "4.1.1",
        "name": "导体与绝缘体",
        "note": "导体内部有大量自由电子（如铜、铝、银）；绝缘体自由电荷极少（如橡胶、陶瓷）。介于两者之间为半导体。"
      },
      {
        "code": "4.1.2",
        "name": "静电与直流电",
        "note": "静电放电可击穿半导体器件。导体置于静电场中内部场强为零、表面为等势面、电荷分布在表面。直流电是电荷运动方向不变的电流。"
      },
      {
        "code": "4.1.3",
        "name": "电学基本单位",
        "note": "基本电学单位：电压伏特 V、电流安培 A、电阻欧姆 Ω、功率瓦特 W、频率赫兹 Hz，并掌握 k/M/m/μ/n/p 词头换算。"
      },
      {
        "code": "4.1.4",
        "name": "电源",
        "note": "电源把其他形式能量转换为电能。电动势方向由低电位指向高电位（内部），端电压方向由高电位指向低电位（外部），端电压 = 电动势 − 内阻压降。"
      },
      {
        "code": "4.6.1",
        "name": "万用表测量",
        "note": "指针式万用表直流档读平均值、交流档按正弦有效值标定，测非正弦波有偏差；真有效值表才能正确测量任意波形有效值。"
      },
      {
        "code": "4.1.5",
        "name": "万用表测量",
        "note": "万用表可测电压、电流、电阻等；交流档按正弦有效值标定，测非正弦波会有偏差；测电流须串联、测电压须并联。"
      },
      {
        "code": "4.2.1",
        "name": "电路分析",
        "note": "欧姆定律：U=IR，功率 P=UI=I²R=U²/R，用于计算负载的电压、电流与功耗。"
      },
      {
        "code": "4.2.2",
        "name": "电路分析",
        "note": "正弦交流有效值 = 峰值/√2，峰-峰值 = 2×峰值；有效值是与直流产生相同热效应的等效值。"
      },
      {
        "code": "4.2.3",
        "name": "电子元件",
        "note": "电容器以电场形式储能，容抗 Xc=1/(2πfC)；频率越高容抗越小，只有电压变化时才有电流流过。"
      },
      {
        "code": "4.2.4",
        "name": "电路分析",
        "note": "相位差描述同频周期信号在时间上的超前/滞后关系；相差 360° 的两个等幅正弦串联叠加为 2 倍幅度。"
      },
      {
        "code": "4.2.5",
        "name": "谐振电路",
        "note": "LC 谐振时容抗与感抗相等相互抵消，谐振频率 f=1/(2π√(LC))；串联谐振阻抗最小、并联谐振阻抗最大。"
      },
      {
        "code": "4.3.1",
        "name": "电子元件与符号",
        "note": "电路图中元器件用标准符号表示：电阻、电容、电感、二极管、三极管等，识别符号是分析电路的基础。"
      },
      {
        "code": "4.3.2",
        "name": "电子元件",
        "note": "电阻按材料分碳膜、金属膜、线绕等；额定耗散功率是电阻的重要参数，超过额定功率会发热损坏。"
      },
      {
        "code": "4.3.3",
        "name": "电子元件",
        "note": "高频下电流趋向导体表面（趋肤效应），实心导线有效导电截面减小、损耗增大，故高频用空心管或多股线。"
      },
      {
        "code": "4.3.4",
        "name": "电子元件",
        "note": "有源器件需电源供电才能工作（二极管、三极管、场效应管、集成电路），能放大或整流；无源器件无需电源。"
      },
      {
        "code": "4.4.1",
        "name": "电子电路",
        "note": "常见电子电路：半波/全波/桥式整流、环形调制等；整流把交流变直流，环形调制用于混频或产生 DSB。"
      },
      {
        "code": "4.4.2",
        "name": "电子电路",
        "note": "三极管放大电路分共基、共发、共集（射随）；放大器分甲、乙、甲乙、丙、丁类，导通角越小效率越高、失真越大。"
      },
      {
        "code": "4.4.3",
        "name": "电子电路",
        "note": "非线性失真会生成新频率分量（谐波、互调）；倍频、混频、检波、差拍均利用非线性特性。"
      },
      {
        "code": "4.4.4",
        "name": "电子电路",
        "note": "线性失真分频率失真与相位失真；滤波器有低通、高通、带通、带阻，截止频率取 -3dB 点。"
      },
      {
        "code": "4.4.5",
        "name": "电子电路",
        "note": "整流滤波与电源：全波整流把 50Hz 变成 100Hz 脉动直流，滤波电容平滑波形，泄放电阻在关机后放电保护。"
      },
      {
        "code": "4.4.6",
        "name": "电子电路",
        "note": "噪声：电阻产生热噪声，有源器件还有散粒噪声、闪烁噪声；噪声大小与温度、阻值、带宽有关。"
      },
      {
        "code": "4.5.1",
        "name": "数字逻辑电路",
        "note": "基本逻辑门：与、或、非、异或、与非、或非等；D 触发器在时钟沿采样输入，可构成分频器。"
      },
      {
        "code": "4.5.2",
        "name": "数字信号处理",
        "note": "模数转换须满足奈奎斯特采样定理（采样率大于 2 倍最高频率）；量化精度由位数决定。"
      },
      {
        "code": "4.5.3",
        "name": "软件无线电",
        "note": "SDR 用中心频率为 0Hz 的 I/Q 复信号表示基带，混频、滤波、调制、解调均由算法实现。"
      },
      {
        "code": "4.5.4",
        "name": "软件无线电",
        "note": "SDR 算法：I/Q 混频用复数乘法、解调 AM 求模值；数字滤波器有 FIR/IIR；FFT 用于频谱分析与快速卷积。"
      },
      {
        "code": "4.6.2",
        "name": "图表与测量",
        "note": "不同调制原理用不同图表表达：PSK 用相位矢量图、FM/SSB 用频谱图、RTTY/SSTV 用频率-时间曲线。"
      },
      {
        "code": "4.6.3",
        "name": "万用表测量",
        "note": "简易场强表由天线、调谐回路、检波二极管与表头组成；网络/天线分析仪校准需假负载、开路、短路校准件。"
      },
      {
        "code": "4.6.4",
        "name": "测量与单位",
        "note": "分贝 dB 是对数比值：功率增益 dB=10lg(P出/P入)，电压增益 dB=20lg(U出/U入)；0dBm=1mW，级联增益 dB 值直接加减。"
      }
    ]
  },
  {
    "key": "安全",
    "name": "安全与电磁防护",
    "items": [
      {
        "code": "5.1.1",
        "name": "发射设备技术指标",
        "note": "业余发射设备必须符合频率容限、必要带宽、杂散发射限值、发射功率等技术指标。"
      },
      {
        "code": "5.1.2",
        "name": "电磁辐射与环境限值",
        "note": "GB 8702-2014 规定公众曝露的电磁场控制限值与豁免范围；限值随频率变化，因人体对不同频率能量吸收率（SAR）不同。"
      },
      {
        "code": "5.1.3",
        "name": "防雷接地",
        "note": "防雷装置由接闪器、引下线、接地装置组成，作用是把雷电流迅速泄入大地，接地电阻越小越好。"
      },
      {
        "code": "5.1.4",
        "name": "用电安全",
        "note": "安全特低电压限值按 GB/T 3805-2008 确定，潮湿条件下限值更低。射频电压因集肤效应与工频触电危害不同。"
      },
      {
        "code": "5.1.5",
        "name": "电池与防火安全",
        "note": "铅酸蓄电池短路放电会产生大电流导致灼伤、爆炸或火灾。电器失火应先切断电源，再用二氧化碳或干粉灭火器扑救。"
      }
    ]
  }
];

S9.B.pg_cheat_sheet = () => {
  const contract = S9.routeDataContract('/cheat-sheet', 'reference');
  const sections = S9.CHEAT_SECTIONS;
  const chapterCount = sections.length;
  const total = sections.reduce((n, s) => n + s.items.length, 0);
  const pad2 = (n) => String(n).padStart(2, '0');
  const chapterId = (i) => `cheat-ch-${pad2(i + 1)}`;
  const countText = (n) => `${n} 个考点`;

  const tocRow = (s, i) => F.dirItem(
    `<span class="s9-cheat-toc-num">${pad2(i + 1)}</span><span class="s9-cheat-toc-name">${escText(s.name)}</span>`,
    {
      act: 'cheat-jump',
      data: { target: chapterId(i) },
      count: countText(s.items.length),
      extra: `aria-controls="${chapterId(i)}" title="${escText(s.name)} · ${countText(s.items.length)}"`,
    },
  );

  const entry = (it) => `
    <div class="s9-cheat-item">
      <dt class="s9-cheat-item-head">
        <span class="s9-cheat-item-name">${escText(it.name)}</span>
        <span class="s9-cheat-item-code">${escText(it.code)}</span>
      </dt>
      <dd class="s9-cheat-item-note">${escText(it.note)}</dd>
    </div>`;

  const chapter = (s, i) => `
    <section class="s9-cheat-chapter" id="${chapterId(i)}" data-on="0" aria-labelledby="${chapterId(i)}-title">
      <div class="s9-cheat-chapter-head">
        <span class="s9-cheat-chapter-num" aria-hidden="true">${pad2(i + 1)}</span>
        <h3 class="s9-cheat-chapter-name" id="${chapterId(i)}-title">${escText(s.name)}</h3>
        <span class="s9-cheat-chapter-count">${countText(s.items.length)}</span>
      </div>
      <dl class="s9-cheat-items">${s.items.map(entry).join('')}</dl>
    </section>`;

  const paperRow = (it) => `
    <div class="s9-cheat-paper-row">
      <b>${escText(it.name)}</b>
      <span class="s9-mono">${escText(it.code)}</span>
      <span>${escText(it.note.slice(0, 38))}…</span>
    </div>`;
  const paperItems = sections.slice(0, 2).flatMap((s) => s.items.slice(0, 2));

  const afterword = `
    <div class="s9-cheat-afterword" ${S9.attrI(5)}>
      ${F.panel('考后 / AFTERWORD', '路由外壳 · 保留现有行为', `
        <div class="s9-cheat-afterword-row">
          <div class="s9-cheat-afterword-cell">
            ${F.label('自测 3 题 / SELF CHECK')}
            ${F.note('基础分类 · 最多 3 题 · 即时判分 · 解析 · 换一组；由 TopicQuiz 追加，不在本板重画。')}
          </div>
          <div class="s9-cheat-afterword-cell">
            ${F.label('相关主题 / RELATED')}
            ${F.note('考试速查 / 公式速查 / 术语表 / 操作证权限 / 题库分类浏览；由 RelatedTopics 追加。')}
          </div>
        </div>
        ${F.note('两块在打印时隐藏；它们不属于本页数据契约。')}
      `)}
    </div>`;

  const states = `
    <div class="s9-cheat-states-wrap" ${S9.attrI(6)}>
      ${F.panel('状态矩阵 / STATES', '默认 · 空态 · 打印版式', `
        <div class="s9-cheat-states">
          <div class="s9-cheat-state">
            ${F.tag('DEFAULT')}
            <h3>${chapterCount} 章 · ${total} 条</h3>
            ${F.note('目录吸顶；章内两栏定义行；手册完收束。条目不可点，没有筛选与详情。')}
            <div class="s9-cheat-state-line">
              ${F.mono('01')}
              <span>${escText(sections[0].name)}</span>
              <span class="s9-mono">${countText(sections[0].items.length)}</span>
            </div>
            <div class="s9-cheat-state-line">
              ${F.mono('02')}
              <span>${escText(sections[1].name)}</span>
              <span class="s9-mono">${countText(sections[1].items.length)}</span>
            </div>
          </div>
          <div class="s9-cheat-state">
            ${F.tag('EMPTY', { tone: 'gold' })}
            <h3>本版手册暂无可整理的考点</h3>
            ${F.note('分类体系补齐考点后，这里会自动出现；目录不渲染，不补示例考点。')}
            ${F.btn('打印 / 存为 PDF', { act: 'print', variant: 'outline', small: true, disabled: true })}
          </div>
          <div class="s9-cheat-state s9-cheat-state--print">
            ${F.tag('A4 · 2 COL', { tone: 'blue' })}
            <h3>打印版式</h3>
            <div class="s9-cheat-paper">
              <div class="s9-cheat-paper-head">
                <b>考点速查手册</b>
                <span class="s9-mono">${chapterCount} 章 · ${total} 个考点</span>
              </div>
              <div class="s9-cheat-paper-cols">
                <div class="s9-cheat-paper-col">${paperItems.slice(0, 2).map(paperRow).join('')}</div>
                <div class="s9-cheat-paper-col">${paperItems.slice(2, 4).map(paperRow).join('')}</div>
              </div>
            </div>
            ${F.note('A4 · 两栏；隐藏顶栏 / 目录 / 自测 / 相关；条目不断行、章头不落单。')}
          </div>
        </div>
      `)}
    </div>`;

  const contractPanel = `
    <div class="s9-cheat-contract-wrap" ${S9.attrI(7)}>
      ${F.panel('数据契约 / DATA CONTRACT', contract.availability, `
        ${F.table(
          ['契约项', '内容', '来源 / 判定', '状态'],
          contract.rows.map((r) => [
            F.mono(r[0]),
            r[1],
            r[2],
            F.badge(r[3], r[3] === '已登记' ? 'accent' : ''),
          ]),
          { density: 'compact' },
        )}
        ${F.note(contract.note)}
        ${F.note(`本板 ${chapterCount} 章 ${total} 条为 categories.rs 内容快照；计数由 items.length 派生；页尾自测 / 相关由路由外壳追加。`)}
        ${F.note('计数是真实集合长度；只有状态矩阵里的打印版式卡片是版式示意，非业务读数。')}
      `)}
    </div>`;

  const family = `
    <div class="s9-cheat-family-wrap" ${S9.attrI(8)}>
      ${F.panel('', '', `
          ${F.table(['维度', '内容'], [
            ['共享骨架', '封面 → 目录 + 章节定义行 → 手册完 → 页尾'],
            ['组件规范', 'F.dirItem · F.tag · F.btn · F.panel · F.table'],
            ['差异清单', '本页只有静态速查与打印；无搜索 / 筛选 / 详情 / 收藏。'],
            ['覆盖路由', '/cheat-sheet · 见 s9-console-page-coverage.md §6'],
          ], { density: 'compact' })}
          ${F.note('说明：本矩阵只是组件契约参考，不作为页面覆盖口径；数据来源见上方数据契约面板。')}
        `, { className: 's9-family-matrix', bodyClassName: 's9-stack', head: F.panelHead('族级参考 / FAMILY REFERENCE · F-REF', 'reference 族 · 逐项见覆盖矩阵') })}
    </div>`;

  return `
  ${F.frame('工具')}
  <div class="s9-page s9-cheat-page">
    <div class="s9-cheat-head" ${S9.attrI(1)}>
      <div class="s9-cheat-head-main">
        ${F.label('REFERENCE / CHEAT SHEET')}
        <div class="s9-cheat-title-row">
          <h2 class="s9-h s9-cheat-title">考点速查手册</h2>
          <span class="s9-cheat-badge s9-mono">${chapterCount} 章 / ${total} 个考点</span>
        </div>
        <div class="s9-note s9-cheat-sub">按分类整理的高频考点，考前可打印速查。</div>
      </div>
      <div class="s9-cheat-head-side">
        <div class="s9-row">
          ${F.tag('LOCAL · STATIC')}
          ${F.tag('SIG · INDEX', { tone: 'blue' })}
        </div>
        ${F.btn('打印 / 存为 PDF', { act: 'cheat-print', variant: 'accent', extra: 'title="打印当前板；产品页只打印手册"' })}
        <span class="s9-cheat-print-note">A4 · 整册打印</span>
      </div>
    </div>

    <div class="s9-cheat-grid" ${S9.attrI(2)}>
      <aside class="s9-cheat-index">
        ${F.panel('目录 / CONTENTS', `${total} 个考点`, `
          <nav class="s9-cheat-toc" aria-label="章节目录">${sections.map(tocRow).join('')}</nav>
          <div class="s9-cheat-manual-meta">
            ${F.label('手册信息 / MANUAL')}
            ${F.note(`${chapterCount} 章 · 静态数据 · 不写入浏览器`)}
          </div>
        `, { attrs: S9.attrI(3) })}
      </aside>
      <div class="s9-cheat-manual" ${S9.attrI(4)}>
        ${sections.map(chapter).join('')}
        <div class="s9-cheat-end" aria-hidden="true"><span>手册完</span></div>
      </div>
    </div>

    ${afterword}
    ${states}
    ${contractPanel}
    ${family}
  </div>`;
};
