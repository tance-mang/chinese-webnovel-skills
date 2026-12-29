# 网文工坊 v1.1.0 · 知识库合集

> 本文件由 tools/build_exports.py 自动生成。供各技能调用的网文 know-how。



============================================================
# AI 味量化检测库（AI-Slop Detector）

> `deslop` / `human` 讲"怎么改"，本库讲"**怎么量出来、打多少分、问题在第几句**"。
> 把"我觉得有点 AI 味"变成"AI 味指数 7.2/10，扣分在比喻密度和连续同句式，位置见下"。
> 供 `aidetect` / `deslop` / `review` / `annotate` 调用。阈值是给**快节奏中文网文**调的经验值，按平台微调。

> ⚠️ 模型无法真正"逐字计数"，这些指标是**估算式启发规则**：扫一遍正文，估每千字次数、找连续段、挑最密的位置。重在**定位 + 趋势**，不必纠结精确到个位。

---

## 一、十二项量化指标 + 阈值

### 1. 比喻密度（像/似/仿佛/宛如/犹如/如同/好比）
- 健康：**≤ 3 次 / 千字**，且不连用。
- 报警：连续 2–3 句都带比喻（"他像猎豹。眼神似利刃。声音宛如寒风。"）= 比喻污染。
- 查法：标出每个比喻，问"它让读者更懂/更爽/更有画面吗"，没用就删（见 `anti-ai-checklist.md` 一）。

### 2. 排比 / 三段式密度
- 健康：每章 **≤ 1 处**排比，且服务情绪高点。
- 报警："不是A，不是B，不是C，而是D""他愤怒。他不甘。他绝望。"这类工整三连。
- 查法：留最有力的一句，其余删或改成动作。

### 3. 连续同句式（最毁气氛）
- 报警：连续 **≥ 3 句**同一结构——尤其"主语+动作"（他走进去。他看向前方。他停下脚步。他皱起眉头。）。
- 健康：连续同句式 ≤ 2，第 3 句就换结构/换主语/合并/加停顿。
- 查法：扫描相邻句开头词与主谓结构，标出 ≥3 连发的句群。

### 4. 句长波动
- AI 特征：句长**过于均匀**（一段里每句都 14–16 字）。
- 健康：一段内**最长句 ÷ 最短句 ≥ 3 倍**；通篇要有 <8 字的碎句，也要有 >30 字的长句穿插。
- 报警：连续 5+ 句长度都在 ±3 字内浮动 = 流水线。
- 查法：估每句字数，看波动；太平 → 拆长句、并短句、甩一个长句（见 `sentence-rhythm.md`）。

### 5. 段落长度分布
- AI 特征：要么**全长段**（每段 400+ 字读着累），要么**全短段**（一句一段刷屏，像短视频文案）。
- 健康：**长段—短段—中段—对话—短段**交错，有呼吸感；上下段字数/行数**不要雷同**（防"对仗工整"）。
- 报警：连续 4+ 段长度雷同，或全篇段落方差极小。

### 6. 高频情绪词 / 生理反应重复
- AI 特征：一个情绪反复用同一个词；生理反应排列组合就那几样。
- 报警词族（**同章各 ≤ 1 次**，全书别滥用）：
  - 震惊 / 错愕 / 愕然 / 倒吸一口凉气
  - 瞳孔一缩 / 眼神一冷 / 眼底闪过一丝 X
  - 心头一震 / 心头一紧 / 呼吸一滞 / 呼吸一窒
  - 嘴角勾起 / 勾起一抹 X 的弧度
  - 不易察觉地 / 几不可闻地
- 健康：同类生理反应同章 ≤ 2 种；同一个词全书别"一天用八遍"。
- 查法：建本书"高频表达清单"，统计重复率，超标的换具体动作/细节。

### 7. 极端词 / 强化词
- 报警词：非常 / 极其 / 极大 / 无比 / 十分 / 特别 / 简直 / 完全 / 彻底 / 瞬间 / 顿时 / 猛地。
- 健康：**删九成**，每千字残留 ≤ 2–3 个；程度靠具体画面给（"三天没合眼，烟灰缸堆成小山" > "压力非常大"）。

### 8. AI 转折词 / 空泛升华 / 标点误用
- 转折词癖：然而 / 与此同时 / 不仅如此 / 值得一提的是 → 删或换口语。
- 空泛升华：突然插"生活总是充满未知与挑战""命运总是如此"→ 一律删。
- 标点：`...` 或 `。。。`（应为“……”）；破折号“——”反复出现；句号当顿号（"苹果。香蕉。橘子。"）；正文滥用【】；单引号当主引号。（详见 `anti-ai-checklist.md` 七）

### 9. 总结句 / tell 密度（show-tell 比例，超重要）
AI 爱替读者"总结"："这一刻她明白了……""他终于意识到……""命运开始转动……""一切都不一样了"——这些是**作者告诉(tell)**，不是**演出来(show)**。
- 报警：直接喊情绪/下结论的句子（她很悲伤 / 他很愤怒）+ 上述"总结升华句"。
- 健康：**show ≫ tell**，情绪靠动作演（"她删了聊天记录" > "她很悲伤"）。一章里 tell 句估 ≤ 2–3 处。
- 查法：标出每个"作者总结句"，改成一个具体行为/细节（专项改用 `emotion`，见 `show-emotion.md`）。

### 10. 动作 / 对白 / 心理 / 说明 配比
AI 爱堆**心理独白**和**解释说明**，画面动起来的少。
- 健康参考配比（按场景浮动）：**动作 ~40% ｜ 对白 ~30% ｜ 心理 ~20% ｜ 纯说明 ~10%**。
- 报警：心理 + 说明合计过半（"心理80"那种），通篇没人动、没人说话。
- 查法：估四类占比，心理/说明超标 → 改成动作和对白推进（见 `expand`、`dialogue`）。

### 11. 环境描写审计（环境 ÷ 推进）
AI 最严重的注水之一：写 500 字"天很蓝、风很轻、阳光很好"，**不推动任何剧情**。
- 健康：环境描写要**推进剧情 / 反映心理 / 强化冲突**三者至少占一个；与"推进剧情"字数比例别失衡。
- 报警：连续大段纯写景、与情节/情绪无关、删掉不影响故事。
- 查法：标出"可删不影响剧情"的环境段 → 删或让它带上人物情绪/冲突。

### 12. 阅读摩擦（手机阅读友好度）
读者在手机上读，连续的"重负载"段落会劝退。
- 报警：**连续**出现——长段（>5 行）、纯环境、回忆插叙、解释设定，叠在一起没有对话/动作透气。
- 健康：长短段交错，每隔几段有对话/动作/钩子"换气"；回忆/解释拆散、别成块砸。
- 查法：标出连续 ≥3 段的"重负载"区 → 中间插对话/动作/短句。

---

## 二、AI 味指数评分（0–10，越高越浓 = 越该改）

按十二项各自的超标程度给"扣分点"，汇总成指数（**封顶 10**）。建议权重（连续同句式、句长波动、总结句最毁人味感，权重高）：

| 指标 | 权重 | 满分含义（贡献的"AI味分"） |
|---|---|---|
| 连续同句式 | 高 | 多处 ≥3 连发 → +2.0 |
| 句长波动 | 高 | 通篇均匀无碎句无长句 → +1.8 |
| 总结句 / tell 密度 | 高 | 满篇"她很悲伤/这一刻她明白" → +1.8 |
| 比喻密度 | 中 | 多处连用/超 3 千字 → +1.3 |
| 高频情绪词重复 | 中 | 词族反复 → +1.3 |
| 动作/对白/心理配比 | 中 | 心理+说明过半、没人动没人说 → +1.2 |
| 环境审计 | 中 | 大段写景不推进剧情 → +1.0 |
| 段落分布 | 中 | 全长/全短/雷同 → +1.0 |
| 阅读摩擦 | 低 | 重负载段连续堆叠 → +0.8 |
| 极端词 | 低 | 堆砌 → +0.7 |
| 排比三段式 | 低 | 多处工整三连 → +0.6 |
| 转折词/升华/标点 | 低 | 频繁 → +0.5 |

**指数分档**：
- **0–3 像真人**：偶有小瑕，可发。
- **4–6 半成品**：能看出机器痕迹，按定位清单改重点项。
- **7–10 浓 AI 味**：一眼假，整章过 `deslop` + `human`。

> 评分是**相对参照**，不是考试。重点永远是"扣分在哪几项、具体哪几句"，给作者可下刀的位置。

---

## 三、检测输出格式

```
【AI 味量化扫描 · 第 N 章 / 选段】
字数：____  AI 味指数：__/10（越低越好）  一句话结论：……

指标         实测            阈值        判定
比喻密度     约 __ /千字     ≤3不连用    ✓/⚠/✗
连续同句式   最长连发 __ 句  ≤2          ✓/⚠/✗
句长波动     长/短 __ 倍     ≥3倍        ✓/⚠/✗
段落分布     ……            长短交错     ✓/⚠/✗
高频情绪词   __ 个反复       同章各≤1     ✓/⚠/✗
总结句/tell  __ 处tell       show≫tell    ✓/⚠/✗
动作对白心理 动__对__心__说__ 心+说<半    ✓/⚠/✗
环境审计     纯写景__ 段     推进剧情     ✓/⚠/✗
阅读摩擦     连续重负载__段   ≤2          ✓/⚠/✗
极端词       约 __ /千字     ≤2–3        ✓/⚠/✗
排比三段式   __ 处           ≤1/章       ✓/⚠/✗
转折/升华/标点 ……          —           ✓/⚠/✗

【扣分定位】（给到句/段）
① 第_段："……原句……" → 连续4句主语+动作 → 改法
② 第_段："像…似…宛如…" → 比喻三连 → 删两个
③ ……

【优先改】先动 AI 味分最高的 1–2 项，见效最快。
```

## 原则
- **先定位后评分**：分数服务于"改哪里"，不是为了打分。
- **结合平台**：番茄本就短句多、节奏快——短句密集 ≠ AI，关键看**有没有波动、有没有碎句和长句穿插**。
- **检测 ≠ 修改**：本库出诊断，改交给 `deslop`（表面）/ `human`（深层失控感）/ `emotion`（情绪演出来）。

## 相关
- 表面改法（含全部定性条目） → `anti-ai-checklist.md`、`skills/deslop`
- 深层人味/失控感 → `human-texture.md`、`skills/human`
- 句式节奏改写 → `sentence-rhythm.md`
- 单章可视化标注 → `skills/annotate`



============================================================
# 去 AI 味深度清单（Anti-AI Checklist）

> 比"AI 腔"更隐蔽的几种破绽，专治读者一眼看出"这是 AI 写的"。供 `deslop` / `expand` / `dialogue` 调用。
> 两个最高频、最该删的病：**无缘无故的修辞** 和 **跨度大/不搭的引用**。

---

## 一、无缘无故的修辞（头号病）

AI 爱"为修辞而修辞"——加比喻、排比、华丽形容，但对剧情/情绪/画面毫无帮助，只是显得"文艺"。爽文里这是减分项。

**判断法**：每一个比喻/形容，问一句——“它让读者更懂、更爽、更有画面了吗？”没有就删。

- ❌“她的心情如同秋日里飘零的落叶，又似深海中无声的叹息，泛起层层涟漪。”（三个比喻，零信息，拖节奏）
- ✅“她笑了笑，没说话。”（克制，留白，更戳）

- ❌“愤怒像火山一样在他胸中喷涌，又如潮水般席卷了他的理智。”
- ✅“他攥紧了拳，指节发白。”（一个具体动作 > 两个比喻）

**规则**：
1. 一段最多一个比喻，且必须服务情绪/画面。
2. 爽文优先"具体动作/细节"，不优先"比喻"。
3. 删掉所有"为了好看"的排比和叠喻。

---

## 二、跨度大 / 不搭的引用（语域不一致）

AI 常突然引一个**和故事调性不搭**的东西：通俗爽文里冒出古诗典故、学术概念、西方哲学、或不合身份的网络梗。你写得朴实老成，它却引个怪东西——**本质是"语域(register)不一致"**。

**判断法**：问两句——
1. “**这个叙述者/这个角色**，会知道、会这么说吗？”（市井女主不会随口引黑格尔）
2. “这个引用，和**全文的语气**是一个频道吗？”（朴实白描里别塞华丽典故）

- ❌（通俗都市文里）“他的背影消失在街角，恰如《追忆似水年华》中那不可追回的时光。”（跨度太大，出戏）
- ✅“他头也不回地走了。我站在原地，看着那个背影越来越小。”

- ❌（古风文里）“公主气场全开，仿佛人间清醒的 MBTI 之王。”（现代梗污染古风语域）
- ✅“公主眼皮都没抬：‘退下。’”

**规则**：
1. **先定语域**（朴实/华丽/古风/现代/冷感/俏皮），全文统一，不中途跳。
2. 通俗爽文：少引经据典，少掉书袋；要引也引读者秒懂的。
3. 古风别用现代网络梗；现代别硬塞古诗酸文；第一人称市井叙述者别用超出其认知的概念。
4. 宁可"老陈朴实"，不要"花哨不搭"——**风格一致 > 单句出彩**。

---

## 三、show, don't tell（番茄铁律）

少喊情绪，用**动作+细节+对话**显情绪。

- ❌“他很愤怒。”→ ✅“他拳头攥得咯咯响，指节发白。”
- ❌“她内心悲愤交加，两行清泪滑落。”→ ✅“她气得浑身发抖，眼泪唰地掉下来。”
- ❌“我很伤心，八年感情成了笑话。”→ ✅“我扯了扯嘴角，挤出一个笑。”

虐点尤其要克制：成年人的失望是"我累了""我侧开了身"，不是嚎啕大哭。

---

## 四、大白话 + 短句（手机阅读友好）

- 拒绝文艺修辞、生僻字、复杂长句。
- 多用口语词。段落 ≤ 3 行，一句一段也行；对话独立成行。
- ❌“她内心悲愤交加。”→ ✅“她气炸了。”

---

## 五、其它常见 AI 破绽（快查）
- **过度完整**：每句主谓宾齐全 → 真人有省略、停顿、打断。
- **解释过度**：把情绪/动机/已知信息全复述 → 留白。
- **副词喊情绪**："愤怒地说""开心地笑" → 删副词，用台词+动作。
- **转折词癖**："然而""与此同时""不仅如此" → 删或换口语。
- **一人一腔**：所有角色说话一个味 → 见 `dialogue-library.md`。
- **装饰符号癖** ⭐：正文/标题里撒 `✦ ✨ ◆ ● ▪ ★ ◇ ❖ ➤` 等符号当点缀或分隔 → **全删**。网文正文不用装饰符号；要分隔场景用**空行**或 `——`，章标题就是纯文字、不加符号不加颜色。

---

## 六、最招人烦的 6 种 AI 痕迹（重点查）

### 1. 重复（修辞 / 句式 / 用词）
AI 爱反复用同一个比喻、同一种句式、同一个词。通篇读一遍，重复的删或换。
- ❌ 三章里出现四次"像潮水般涌来" → 留一次，其余换具体写法。

### 2. 同义反复（换汤不换药）
一个意思用几个同义词说两三遍，以为在加强，其实是注水。
- ❌“他非常生气，他怒了，胸中怒火中烧。”→ ✅“他一脚踹翻了椅子。”（留最准的一个，最好换成动作）

### 3. 极端词 / 强化词滥用
"非常、极其、极大、无比、十分、特别、巨大"——AI 一激动就堆。**删掉九成**，用具体代替。
- ❌“他感到非常非常大的压力。”→ ✅“他三天没合眼，烟灰缸堆成了小山。”
- 程度靠**具体画面**给，不靠"非常""极"。

### 4. 莫名其妙的陈述句 / 强行升华
突然插一句和上下文没关系的空泛总结或感慨，像作文凑字。
- ❌“……他走进了雨里。生活总是充满了未知与挑战。”→ 删掉后半句。
- 凡是"这是一个……的时代""人生就是如此""命运总是……"这类空话，**一律删**。

### 5. 标点：句号当顿号 / 句号碎句癖
该用顿号、逗号的地方用句号一刀刀切开。
- ❌“他买了苹果。香蕉。橘子。”→ ✅“他买了苹果、香蕉、橘子。”
- 并列用**顿号“、”**，半句停顿用**逗号**，句号留给真正说完的一句。
- 注：番茄"短句独立成段"是手法，但**标点本身要用对**——成段 ≠ 滥用句号。

### 6. 过度对仗 / 段落雷同
上下两段字数差不多、行数一样、结构镜像，整齐得发假，一看就是机器排的。
- 改：**长短段交错**，故意打破对称；该长的长、该短的短，让段落参差不齐才像人写的。

---

## 七、中文标点规范（简体网文只用这几样，别整奇怪符号）

简体网文正文，**翻来覆去就这几样标点**：句号。逗号，顿号、问号？叹号！冒号：分号；省略号…… 引号""''。其它基本不用。守这几条：

1. **引号一律用弯引号**：对话和引语用**弯双引号 ""**（如 "你来了。"）；嵌套才用**弯单引号 ''**（如 "他说 '我没事' 就走了。"）。
   - ❌ **不要用直角引号「」『』**——那是港台/日式排版，简体网文不用。
   - ❌ 也不要英文直引号 `"` `'`。
   - ❌ 别平白拿单引号当主引号。
2. **破折号 —— 极少用**：AI 最爱滥用破折号，是高频破绽。能用句号/逗号就别用；**一章里偶尔一次就够**，别反复出现。
3. **省略号用 ……**（六个点，一个标点，占两个字位），**不要** `...`（三个英文点）、不要 `。。。`。
   - ❌ 他愣了一下... / 他愣了一下。。。 → ✅ 他愣了一下……
4. **并列用顿号、**，不是逗号也不是句号（见第六节）。
5. **正文不用方括号【】**。**唯一例外**：系统流的系统弹窗提示（如 【叮，系统激活】）。其余一律不用。
6. **不用任何装饰符号**：✦✨◆●▪★◇❖➤ 一类全删（见第五节四）；分隔场景用**空行**，不用符号。

---

## 去 AI 味自检（改稿过一遍）
- [ ] 有没有"为修辞而修辞"的比喻/排比？删。
- [ ] 有没有和全文语气不搭、跨度过大的引用/典故/梗？删或换。
- [ ] 语域全文一致吗？（朴实就一直朴实）
- [ ] 情绪是"喊"出来的还是"演"出来的？改成演。
- [ ] 句子够短、够白话吗？段落 ≤3 行吗？
- [ ] 有没有重复的比喻/句式/词？有没有同义反复（一个意思说两遍）？删。
- [ ] "非常/极其/极大"这类极端词是不是堆太多？删九成，换具体画面。
- [ ] 有没有莫名其妙的空泛陈述句/强行升华？删。
- [ ] 标点对吗？并列用顿号、不是句号。
- [ ] 引号是弯引号 ""''吗？有没有混进直角引号「」『』或英文引号？全换成 ""''。
- [ ] 破折号 —— 是不是又滥用了？一章顶多一次。
- [ ] 段落是不是太对仗工整、长度行数雷同？打破对称，长短交错。
- [ ] 正文/标题里有没有 ✦✨◆★ 等装饰符号？全删，分隔用空行。

---

## 相关
- 去 AI 味技能 → `skills/deslop`
- 对话去 AI 腔 → `dialogue-library.md`　修饰词节制 → `xiushi-ci.md`



============================================================
# 作者主导的共写与学习

## 协作约定

默认辅助作者完成当前片段，作者决定剧情、取舍和定稿。已有要求直接沿用；只有影响剧情方向的缺失信息才询问。作者明确要求整章代写时可交付整章草稿，但不自行扩大到后续章节。

作者提出“边学边写”即开启持续教学，不要求每轮重新输入命令。当前对话保持该偏好；已有创作档案时记录模式、当前练习重点与作者反馈，跨会话读取。作者说“只给正文”时本轮隐藏教学，说“关闭教学”时停止持续教学。

## 一次学习循环

1. 从作者正在写的场景确定一个可观察目标，如“让拒绝通过动作体现”。能从上下文看出就直接使用。
2. 针对原文说明一个关键问题及其读者效果，引用具体句子；区分逻辑矛盾与风格选择，不虚构优点或打权威分数。
3. 给最小必要示范，通常一至数段，并用短说明解释改动产生的效果和取舍。作者请求直接代写时先完成其请求。
4. 留一个与当前场景直接相关的小修改任务，把续写或修订交给作者。到这里停，等待作者回稿，不替作者完成练习。
5. 作者回稿后，对照原目标指出实际改善与仍可调整处。尊重作者有意保留的风格，不机械反复改成 AI 的版本。

## 连贯性闭环

续写只读取本场景相关档案、最近定稿和上章结尾。核对角色位置、目标、知情范围、伤势、资源、时间、关系与本章应回应的伏笔。缺失资料标记未知，不编造“上章发生过”。

版本状态分开：方向提案 → AI 草稿 → 作者采用/修订 → 已确认事实。采用一个方向不等于接受它的所有示例细节。作者的新改稿替换旧草稿时，先核对受影响的伏笔与状态，再更新相关档案；不将被否决版本混入下一章。

档案条目尽量附来源章号与简短定位，区分已发生事实、未来计划和待核实事项。没有文件访问能力时输出可保存的档案增量，不声称已经持久化。

## 可复制正文

正文区域只含普通章标题与小说段落，例如“第1章 雨夜来客”。不带井号、装饰分隔线、项目编号、评分、教学或【修改】标记。正常小说标点保留；不要把“去掉装饰符号”理解为删除对话引号或句读。

教学说明与建议在正文之后独立呈现。多版本仅在作者需要比较时使用，版本标签置于各自正文区域之外。

Word 章标题使用段落样式而不是手打特殊符号；首行缩进通过样式实现，不插入空格或制表符。默认另附 UTF-8 纯文本复制稿；批注建议另存，作者要求时再给行内标记版。



============================================================
# 双语改编决策与长篇档案

一书一份双语附录。按稳定 ID 管理，正文可用任一语言引用 ID。每次只应用作者已采纳的改动；保留旧译名、源章和受影响章供撤销。

| ID | 原文及定位 | 英文表达／背景设定 | 动作 | 影响／核对 | 作者状态 |
|---|---|---|---|---|---|
| T01 | 第1章“嫂子替我接了电话” | my older brother’s wife | 保留关系，首次说明 | 她不是叙事者的姐姐。接电话的人和知情顺序保持 | 已采纳（示例） |
| W01 | 第1章“两万元彩礼交给女方父母” | a 20,000-yuan betrothal gift to her parents | 保留中国背景和金额 | 后续归还对象仍是同一户人。避免误译成由女方支付的 dowry | 待作者确认（示例） |

角色卡记录：ID、中英文姓名、对外姓名、称谓映射、人称代词、地域／语域、说话禁忌、关键关系、知情范围。文化设定卡记录：地点与年代、货币及购买力、机构制度、证据来源、保留／解释／替换状态。复核时对照源稿与译稿的事件、顺序、信息差、代价和关系。

## 微型改编示例

原稿：订婚宴开席前，许宁把两万元彩礼放回男方母亲手里。她没说退婚，只问她哥借了一把伞。她哥已经知道钱要还，未婚夫还在楼上迎客。

作者选择保留中国背景。要保留归还者、收款者、金额、未公开退婚、哥哥知情而未婚夫不知情。译稿可用现场细节帮助读者理解礼金，无须改成另一套婚俗。

Before the engagement dinner, Xu Ning pressed the envelope back into her fiancé’s mother’s hands. All twenty thousand yuan of the betrothal gift was still inside. She said nothing about calling off the wedding. She just asked her brother for an umbrella. He had known she was going to give the money back. Upstairs, her fiancé was still greeting guests.




============================================================
# 爆款拆解案例库（Case Studies）

> 真实爆款的结构拆解，供 `deconstruct`（对标学结构）和 `coach`（教学）调用。
> **学结构、学手法，不抄原文**。

---

## 案例 1：《等过风雨，也曾等你》（女频 · 追妻火葬场 · 信息差打脸）

### 爆款公式
**信息差 + 追妻火葬场 + 打脸反转 + 男二上位**，爽虐结合。

### 开篇钩（场景+人物+事件，一句立冲突）
> 闺蜜的婚礼上，手捧花被一个女孩抢到，又弹了一下，落进我怀里。

- 一句话同时给：**场景**(婚礼)、**人物**(女主/男主/女配)、**事件**(捧花落到女主手里，男主却转手给女配)。
- 效果：读者一眼懂"这对情侣有问题"，立刻追读。
- **手法**：开篇不铺垫，用"场景+人物+事件"三要素直接砸冲突。

### 五类钩子层层递进
信息差(读者知女主下周结婚、男主不知) + 悬念(男主以为婚礼是和自己) + 情绪(男主轻慢 vs 女主平静) + 对比(对女主/女配双标) + 倒计时(十月二十八号)。详见 `hook-library.md` 第五节。

### 虐点设计（6 个，层层磨碎八年期待）
公开敷衍 / 偏爱忽视对比 / 未来规划落空(画饼) / 态度双标 / 自我价值否定 / 回忆现实反差。详见 `trope-library.md` 第四节。
- 核心：用男主的"不作为+轻慢+双标"，把女主八年期待一点点磨碎。

### 爽点设计（虐越深爽越足）
女主清醒离场(不哭闹) → 信息差打脸(所有人以为她嫁男主，其实早卖婚房另嫁) → 男主追悔(备好西装车队却没接亲地址) → 女配落空 → 女主穿婚纱比从前更美。

### 三个可复用手法（模仿要点）
1. **开篇"场景+人物+事件"**，别铺垫废话。
2. **虐点用细节代替喊口号**：不写"我很伤心"，写"我扯了扯嘴角，挤出一个笑。秦奈不知道，我下周也要结婚了，和别人。"
3. **爽点用男主信息差打脸，代替女主自嗨**：让男主活在自己认知里("觉得她只是闹脾气，让兄弟准备车队")，读者知道真相 → 打脸比"他后悔了"爽十倍。

### 真人质感要点
- 渣男台词要现实："别急，以后给你办个完美婚礼""别小心眼了"——不是"我不爱你了"。
- 女主情绪克制成年化："我累了""我侧开了身""我把文件袋推到门缝底下"。
- 加真实社交场景：闺蜜吐槽、兄弟起哄，不悬浮。

### 可直接改写的模仿版开头（原创范式，非抄原文）
```
闺蜜的婚礼上，手捧花被伴娘抢了，又弹了一下，落进我怀里。
全场起哄炸开，所有人都看向我和陈屿。
我攥着捧花的手在抖，等他像偶像剧里那样当众说一句"我娶你"。
可他只是笑着抽走花，转身递给身边的实习生，声音温柔得像哄小孩：
"她第一次参加婚礼，让她沾沾喜气。乖，咱们等下一次。"
我扯了扯嘴角，没说话。
陈屿不知道，没有下一次了。
我的婚礼，就在下周六。
```

---

## 怎么用这些案例
- 想对标某类爆款 → 用 `deconstruct`，参照本案例的拆解维度（开篇/钩子/虐点/爽点/手法/质感）。
- 想学某个手法 → 用 `coach`，让它讲原理 + 给练习。
- **始终原创**：套用的是结构和手法，不是文字和剧情。

## 相关
- 钩子（含五类钩子、番茄开头）→ [hook-library.md](../references/hook-library.md)
- 虐点设计 → [trope-library.md](../references/trope-library.md)
- 去 AI 味（克制、真人质感）→ [anti-ai-checklist.md](../references/anti-ai-checklist.md)



============================================================
# 男频、女频与跨市场创作选择

频道描述目标读者与平台分类，不是人物、性别或感情线的铁律。作者的明确要求优先。女频可以是无CP、无男主、事业成长、生存、悬疑、科幻或女性群像；男频也可以写细腻关系、日常、现实与慢热成长。

## 分开设置，相互组合

| 维度 | 选择 |
|---|---|
| 受众 | 女频、男频、跨读者群、自定义年龄与阅读偏好 |
| 主角结构 | 大女主、大男主、双主角、群像、女性群像 |
| 感情线 | 无CP、无男主、弱感情线、强感情线；进一步询问作者定义 |
| 题材 | 公路求生、无限流、规则怪谈、系统、穿越重生、经营、古言、现言、悬疑、修仙等交叉组合 |
| 叙事 | 第一人称、第三人称、多视角；节奏、文风和基调由作者决定 |
| 市场 | 中国、国际；作品语言、界面语言、投稿平台分别设置 |

无CP不代表人物没有亲密关系：友情、亲情、师徒、合作、竞争与群体认同都可成为动力。无男主不自动等于没有男性角色，也不自动替作者选择其他感情关系，应按作者约定处理。

## 人物和群像

每个主要人物记录独立目标、欲望和恐惧、能力及代价、语言指纹、知道与不知道的事、当前状态与成长节点。配角应有自己的选择和后果，不能只给主角提供奖励。群像记录各自视角、剧情线、线索与交汇事件，篇幅不必平均，但要兑现承诺过的成长。

大女主应有决策权、解决问题的能力与承担代价的机会，不只依靠身份、他人偏爱或贬低其他女性。大男主也应有局限、关系和失败后果，不能只用数值增加代替成长。

## 选型问题

1. 读者期待什么：谜底、成长、情感、经营成果、冒险还是其他体验？
2. 哪些要求已锁定？哪些仍是备选？
3. 主线靠什么选择推动？人物付出什么代价？
4. 目标平台的当前分类、合同与内容要求是否核实？

不要仅凭频道自动加入恋爱、打脸、金手指、固定爽点间隔或特定结局。类型经验只能作为备选，由作者确认。

## 来源与维护

核对日期：2026-12-22。本页是创作方法，不声称任何类型的即时排名或读者性别比例。

- [中国作协《2025中国网络文学蓝皮书》](https://www.chinawriter.com.cn/n1/2026/0810/c404023-40776811.html)：行业观察不能当成单一平台的必胜公式。
- [晋江无CP分类入口](https://www.jjwxc.net/channeltoplist.php?rankgroup=3&rchannelid=114&subchannelid=11408)：分类例证，不等于热榜结论。
- 参见 [平台档案](../references/platform-profiles.md)、[题材库](../references/genre-library.md)、[人物与记忆](../references/project-memory.md)。旧参考建议与作者选择冲突时，以作者选择为准。



============================================================
# 连贯性与逻辑检查库（Continuity & Logic）

> 长篇崩盘不是"写不下去"，是**前后矛盾、时间线乱、资源凭空变、身份忽暴忽藏**——读者一眼看穿，弃书。
> AI 写长篇的规律：**50 章正常，100 章开始崩，300 章彻底失忆**。本库是防失忆的检查协议。
> 供 `continuity` / `review` / `expand` / `memory` 调用。与 `project-memory.md` 配套：档案是"记忆"，本库是"核对"。

---

## 一、七条逻辑链（逐章必查）

每写完一章，对照档案（`01_人物.md` / `03_伏笔追踪.md` / `07_时间线.md` / 战力表 / 情绪轨迹）核对这七条：

### 1. 人物行为合理性
人物这一章做的事，和**他的性格、动机、当前处境**对得上吗？
- ❌ 主角被全城通缉 → 下一章大摇大摆逛街买包子。
- ❌ 一向谨慎多疑的人，毫无理由地轻信陌生人。
- 查：行为有没有动机支撑？和人设档案的"性格3词"冲突吗？被金手指牵着走、没有主观能动性也算病。

### 2. 剧情因果链
这一章发生的事，**前面有没有因？后面有没有果？**
- ❌ 反派突然知道主角的秘密，但前文没有任何"他怎么得知"的铺垫。
- ❌ 一个关键道具/线索用完就消失，再也没人提。
- 查：新出现的设定有没有铺垫（防"突然冒出"）？挖的坑有没有记进伏笔表（防"挖了不填"）？

### 3. 资源变化（最容易穿帮）
钱、灵石、道具、兵力、人脉——**只能按剧情增减，不能凭空跳变**。
- ❌ 上一章穷得吃不起饭 → 下一章随手掏出十万灵石。
- ❌ 物资/储备数量前后对不上（昨天还剩 3 颗丹药，今天吃了 5 颗）。
- 查：本章资源进出有交代吗？和档案"重要道具/资源"一致吗？大额变动要落进度档。

### 4. 身份暴露状态
谁知道主角的**真实身份 / 实力 / 秘密 / 马甲**？这是一张需要持续维护的名单。
- ❌ 主角藏得好好的马甲，某章被某人识破 → 几章后那人又像完全不知道一样对待他。
- ❌ "无人知晓的秘密"被随口说出来，却没人反应。
- 查：维护一张"知情人名单"（每个秘密谁知道）。扮猪吃老虎流尤其要管——什么时候露、对谁露、露多少。

### 5. 伤势 / 状态延续
受伤、中毒、被废、虚弱、闭关——**状态要持续，不能下一章就活蹦乱跳**。
- ❌ 这章重伤垂死 → 下一章生龙活虎大战三百回合，中间没有任何疗伤交代。
- ❌ 中了"七日内必死"的毒，第八章还没解毒也没死。
- 查：负面状态有没有"恢复过程"？设定的期限（X天解毒/Y天出关）到点兑现了吗？

### 6. 战力 / 等级一致
谁强谁弱、境界高低，要符合**已建立的战力体系**。
- ❌ 上一卷被 A 一招秒，这一卷实力没明显提升却能跟 A 打平。
- ❌ 配角越级暴打 BOSS，破坏了体系的可信度。
- 查：对照战力对照表（见 `project-memory.md`）。境界跨度要有"为什么变强"的交代。反派强度要撑得起主角的胜利。

### 7. 情绪 / 关系连续性
人物的情绪和关系是**连续变化**的，不能跳变——这是很多工具漏掉、最毁代入感的一条。
- ❌ 上一章刚失恋/亲人死，下一章没缘由地笑哈哈、活蹦乱跳。
- ❌ 对某人昨天还恨之入骨，今天毫无过渡地交心。
- 查：对照**情绪轨迹**（存 `01_人物.md`，如 悲伤90/希望20/对X敌意70）。本章发生的事，让这些值怎么变？变化有没有"过渡事件"支撑？
- 注意：情绪可以反复、可以压抑（见 `human-texture.md` 失控感），但**跳变要有理由**——压抑也是一种连续，凭空翻篇不是。

---

## 二、时间线核对（AI 最爱忘）

AI 写"三天后""五分钟后""两个月后""第二天"全凭手感，写到后面作者自己都晕。

**维护一条主时间线**（存进 `07_时间线.md`，格式见 `project-memory.md`）：用 Day1 / Day2 / 第3月 这类**绝对锚点**，别只用"几天后"这种相对量。

逐章核对：
- **本章经过了多久？** 落到时间线上是哪一天。
- **跨度合理吗？** "三天后"主角就突破了原本要闭关一年的瓶颈？
- **并行线对得上吗？** A 线过了一个月、B 线只过了三天，两线汇合时矛盾吗？
- **季节/年龄/节日**：写到换季、过年、生日，和时间线推进对得上吗？
- **设定的期限**：闭关 X 天、约定 Y 月后决战、毒发倒计时——到点要兑现，别忘。
- **世界状态一致吗？**（强设定题材）人物所在的世界，和已记录的**世界状态**对得上吗？
  - ❌ 主角去北城，可北城上一章已被夷平 / 此前从没提过它存在。
  - ❌ 某势力上卷已灭门，这卷又来找主角麻烦。
  - 查：对照 `07_时间线.md` 的世界状态最新行（战争/损毁/势力更替/通道开闭），见 `worldbuilding.md`。

> 一句话：**所有"X 时间后"都要能换算成时间线上的一个点。** 换不了，就是要出事的地方。

---

## 三、长篇失忆的三个临界点（重点防）

| 章数 | 症状 | 重点查 |
|---|---|---|
| ~50 章 | 基本正常，偶有小漏 | 资源、伤势这类细节 |
| ~100 章 | 开始崩：配角名字记混、设定微漂移 | 人物状态、战力体系、知情人名单 |
| ~300 章 | 彻底失忆：早期伏笔全忘、时间线乱、人设漂移 | **全部六条 + 时间线 + 伏笔总表**，建议每卷末做一次全量核对 |

**防线**：① 档案是单一事实来源，写前读、写后更（见 `skills/memory`）；② 每章过六条逻辑链；③ 每 10–20 章 / 每卷末做一次全量连贯性体检。

---

## 四、检查输出格式

```
【连贯性体检 · 第 N 章（或第 X 卷）】
时间线：本章 = Day__ ｜跨度 __ ｜与主线 一致 / 冲突(说明) ｜世界状态 一致/冲突
七条逻辑链：
  行为合理性  ✓/✗  问题在第__段：……
  因果链      ✓/✗  ……
  资源变化    ✓/✗  ……
  身份暴露    ✓/✗  知情人名单变化：……
  伤势/状态   ✓/✗  ……
  战力一致    ✓/✗  ……
  情绪连续性  ✓/✗  情绪轨迹变化是否有过渡：……
矛盾清单：① 第_段 与 第_章/档案 冲突 → 改法
待兑现：到期未兑现的期限/伏笔（毒/闭关/约定）
档案待更新：人物状态 / 资源 / 时间线 / 世界状态 / 知情人 / 情绪轨迹 哪些要写回
```

## 原则
- **定位到段/章**，指明和"哪一章 / 哪条档案"冲突，不空泛。
- 每个矛盾给**改法**（改本章 or 回改前文 or 补一句交代）。
- 区分轻重：主线/战力/身份矛盾是硬伤先改；次要情绪线留白不算病（见 `human-texture.md`"不闭环≠烂尾"）。
- 查完提示把变化**写回档案**，否则下一章继续漂。

## 相关
- 档案/时间线/战力表格式 → `project-memory.md`、`skills/memory`
- 伏笔回收 → `03_伏笔追踪.md`、`skills/review` 第3维
- 人设一致/OOC → `skills/character`
- "不闭环"哪些可留 → `human-texture.md`



============================================================
# 全球创作知识与专业术语索引（Creative Knowledge Index）

- **适用范围**：`tance-mang/chinese-webnovel-skills` 全项目共享知识底座，服务 `profession`、`factcheck`、`world`、`globalize`、`dialogue`、`character`、`memory`、`continuity`、`micro-detail`、`script`、`narrative-logic`
- **何时读**：需要查询现实职业/冷门职业、大学专业/课程/学科术语、跨国制度与职级、修仙/魔法/科幻/系统架空规则、方言与社会语层、或将专业信息转化为剧本/AI漫剧画面时，**先读本页再按需打开对应分片**
- **数据时效**：入口与规则核对日 `2026-12-29`；具体法规、薪资、标准与专业目录需在写作时按 [retrieval/freshness.md](../references/creative-knowledge/retrieval/freshness.md) 动态核验
- **权威源列表**：见机器可读注册表 [sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

> 本目录是共享知识库，**不新增重复的 `occupation` 技能**。技能职责边界：
> `profession` 管“查与转化”，`factcheck` 管“核验外部主张”，`world` 管“构造虚构规则”，`continuity` 管“检查作品内一致性”。

## 一、十二大一级知识领域总入口

| 领域 | 入口文件 | 一句话说明 | 触发信号 | 时效与维护 | 默认权威源 |
| --- | --- | --- | --- | --- | --- |
| 现实职业 | [sources/cn/occupation.md](../references/creative-knowledge/sources/cn/occupation.md)、[sources/intl/global-classifications.md](../references/creative-knowledge/sources/intl/global-classifications.md) | 常见、冷门、新兴职业的职责、权限、标准与跨国定位 | 职业设定、岗位日常、冷门职业、职称职级 | 每年查新职业公示 | 人社部、OSTA、O*NET、BLS、ESCO |
| 学科专业 | [sources/cn/education-and-disciplines.md](../references/creative-knowledge/sources/cn/education-and-disciplines.md)、[sources/academic/open-courses.md](../references/creative-knowledge/sources/academic/open-courses.md) | 学科→专业→课程→概念→研究方法五层拆解 | 大学专业、大三课表、硕博培养、校园文 | 每年 4–5 月查目录 | 教育部目录、UNESCO ISCED-F、NCES CIP |
| 行业产业 | [sources/cn/standards-and-industry.md](../references/creative-knowledge/sources/cn/standards-and-industry.md) | 行业分类、上下游、监管机构与十类行业分流 | 商战、产业链、企业架构、统计口径 | 随标准/年鉴更新 | GB/T 4754、国家统计局、行业主管部门 |
| 科学技术 | [sources/academic/terminology.md](../references/creative-knowledge/sources/academic/terminology.md)、[sources/academic/research-databases.md](../references/creative-knowledge/sources/academic/research-databases.md) | 审定术语、公式适用条件、预印本与同行评审区分 | 物理、化学、生物、计算机、航天、科研论文 | 按版本与发布日期 | 术语在线、IUPAC、MeSH、NIST、OpenAlex、arXiv |
| 历史制度 | [sources/cn/law-and-public-service.md](../references/creative-knowledge/sources/cn/law-and-public-service.md)、[sources/cn/medicine-and-health.md](../references/creative-knowledge/sources/cn/medicine-and-health.md) | 中国法律、司法、卫健与公共服务制度边界（历史与当代分开） | 刑侦程序、诉讼流程、医院分级、古代官制 | 当代法规写前必查 | 国家法律法规数据库、最高法、卫健委 |
| 修仙玄幻 | [sources/fiction/cultivation.md](../references/creative-knowledge/sources/fiction/cultivation.md) | 八维建模、市场共识参考阶梯、公版道教资源与防抄名红线 | 修仙、仙侠、玄幻、宗门、修仙工业化 | 规则模板稳定 | 公版文化资料与作者确认设定 |
| 西幻魔法 | [sources/fiction/fantasy-magic.md](../references/creative-knowledge/sources/fiction/fantasy-magic.md) | 硬/软/混合魔法、代价限制反制、组织与货币 | 西幻、魔法学院、教会、骑士团 | 规则模板稳定 | 作者确认设定（标注 `fictional`） |
| 科幻未来 | [sources/fiction/science-fiction.md](../references/creative-knowledge/sources/fiction/science-fiction.md) | 真实工程约束 vs 虚构参数、技术成熟度四档 | 硬科幻、月球基地、轨道延迟、脑机、AI | 查最新技术基线 | NASA/ESA、术语在线、NIST、arXiv |
| 系统与异能 | [sources/fiction/system-and-infinite-flow.md](../references/creative-knowledge/sources/fiction/system-and-infinite-flow.md)、[sources/fiction/original-world-modeling.md](../references/creative-knowledge/sources/fiction/original-world-modeling.md) | 规则表、重置与继承、非线性原创体系与造词词根 | 系统流、无限流、规则怪谈、异能、原创体系 | 确认后冻结 | 作者确认设定（`project_only`） |
| 跨国文化 | [sources/intl/us.md](../references/creative-knowledge/sources/intl/us.md)、[korea.md](../references/creative-knowledge/sources/intl/korea.md)、[japan.md](../references/creative-knowledge/sources/intl/japan.md)、[eu.md](../references/creative-knowledge/sources/intl/eu.md)、[uk.md](../references/creative-knowledge/sources/intl/uk.md)、[canada.md](../references/creative-knowledge/sources/intl/canada.md)、[other-regions.md](../references/creative-knowledge/sources/intl/other-regions.md) | 分国别职场、教育、医疗、司法、称谓与敬语 | 美国、韩国、日本、英国、加拿大、欧洲、新加坡、港澳台 | 每 2–3 年复查分类 | 各国官方劳工与教育机构 |
| 语言方言 | [sources/cn/language-and-dialect.md](../references/creative-knowledge/sources/cn/language-and-dialect.md) | 四层语层模型、三点式方言法、语保工程与广西分区 | 方言、桂柳话、粤语、敬语、行业黑话、年代语 | 随词库复核 | 语保工程、地方志、高校语言学 |
| 影视与漫剧 | [sources/media/screen-and-props.md](../references/creative-knowledge/sources/media/screen-and-props.md)、[sources/media/comic-drama-visualization.md](../references/creative-knowledge/sources/media/comic-drama-visualization.md) | 把抽象职业知识转成镜头、道具、屏幕UI、动作与短对白 | AI漫剧、短剧、分镜、服化道、可视化 | 写法模板稳定 | 剧组公开资料与现场流程 |

## 二、规范与检索协议

| 类别 | 文件 | 用途 |
| --- | --- | --- |
| 卡片规范 | [schemas/term-card.md](../references/creative-knowledge/schemas/term-card.md) · [term-card.schema.json](../references/creative-knowledge/schemas/term-card.schema.json) | 公共基础字段 + 九项方法论修正规则 |
| 扩展卡 | [schemas/occupation-card.md](../references/creative-knowledge/schemas/occupation-card.md) · [discipline-card.md](../references/creative-knowledge/schemas/discipline-card.md) · [country-system-card.md](../references/creative-knowledge/schemas/country-system-card.md) · [fictional-rule-card.md](../references/creative-knowledge/schemas/fictional-rule-card.md) | 按类型扩展，避免硬套无关字段 |
| 来源 Schema | [schemas/source-record.schema.json](../references/creative-knowledge/schemas/source-record.schema.json) | 校验 `sources/sources.yaml` |
| 检索协议 | [retrieval/protocol.md](../references/creative-knowledge/retrieval/protocol.md) · [source-tiers.md](../references/creative-knowledge/retrieval/source-tiers.md) · [query-templates.md](../references/creative-knowledge/retrieval/query-templates.md) | 五步流程、L0–L3 深度、A/B/C/D 分级、检索式模板 |
| 异常处理 | [retrieval/conflict-resolution.md](../references/creative-knowledge/retrieval/conflict-resolution.md) · [fallback.md](../references/creative-knowledge/retrieval/fallback.md) · [freshness.md](../references/creative-knowledge/retrieval/freshness.md) | 口径冲突处理、查不到六步降级、时效与复核 |

## 三、一句话回答：我该去哪查

| 我要写…… | 第一入口 | 配合工具 |
| --- | --- | --- |
| 某个中国职业到底干嘛 | [技能人才评价工作网（OSTA）](http://osta.mohrss.gov.cn/biaozhun.html) 查国家职业技能标准 | `python3 tools/knowledge_lookup.py --query "职业名" --country CN` |
| 某个冷门/新兴中国职业 | 人社部《职业分类大典》+ 新职业公示 + 拆解组合 | [sources/cn/occupation.md](../references/creative-knowledge/sources/cn/occupation.md) |
| 某个中国大学专业学什么 | 教育部最新本科专业目录 → 高校培养方案/MOOC 课程骨架 | [sources/cn/education-and-disciplines.md](../references/creative-knowledge/sources/cn/education-and-disciplines.md) |
| 某个学科的标准中文名词 | [术语在线](https://www.termonline.cn/) | [sources/academic/terminology.md](../references/creative-knowledge/sources/academic/terminology.md) |
| 美国的某个职业与薪资 | [O*NET OnLine](https://www.onetonline.org/) → [BLS OOH](https://www.bls.gov/ooh/) | [sources/intl/us.md](../references/creative-knowledge/sources/intl/us.md) |
| 韩国职场与岗位说明 | [고용24 Work24](https://www.work24.go.kr/) + [KSCO/KECO](http://kssc.kostat.go.kr/) | [sources/intl/korea.md](../references/creative-knowledge/sources/intl/korea.md) |
| 日本职场与岗位说明 | [job tag](https://shigoto.mhlw.go.jp/User/)（标注 JILPT 出处） | [sources/intl/japan.md](../references/creative-knowledge/sources/intl/japan.md) |
| 欧洲/英/加/澳/新/港澳台 | [ESCO](https://esco.ec.europa.eu/en) / [ISCO-08](https://ilostat.ilo.org/methods/concepts-and-definitions/classification-occupation/) 及对应国家页 | [sources/intl/eu.md](../references/creative-knowledge/sources/intl/eu.md) 等 |
| 修仙/西幻/科幻/系统规则 | 建模模板 + `status: fictional` + 内部一致性账本 | [sources/fiction/original-world-modeling.md](../references/creative-knowledge/sources/fiction/original-world-modeling.md) |
| 某地地方方言 | [语保工程采录展示平台](https://zhongguoyuyan.cn/) + 地方志，三点式落笔 | [sources/cn/language-and-dialect.md](../references/creative-knowledge/sources/cn/language-and-dialect.md) |
| AI 漫剧/短剧职业场景 | 镜头可见道具、屏幕 UI、流程交接与短对白 | [sources/media/comic-drama-visualization.md](../references/creative-knowledge/sources/media/comic-drama-visualization.md) |

## 四、示例知识卡（区分通用卡与作品专属卡）

- [cards/cn/cn-occ-0001-pet-funeral.md](../references/creative-knowledge/cards/cn/cn-occ-0001-pet-funeral.md)（`general` · 中国冷门职业）
- [cards/intl/intl-occ-0001-us-forensic-roles.md](../references/creative-knowledge/cards/intl/intl-occ-0001-us-forensic-roles.md)（`general` · 美国法医岗位区分）
- [cards/academic/acad-term-0001-biomedical-engineering.md](../references/creative-knowledge/cards/academic/acad-term-0001-biomedical-engineering.md)（`general` · 大学专业五层拆解）
- [cards/fiction/fiction-rule-0001-industrial-cultivation.md](../references/creative-knowledge/cards/fiction/fiction-rule-0001-industrial-cultivation.md)（`project_only` · 修仙工业化虚构规则）
- [cards/language/lang-cn-0001-guangxi-dialect-layers.md](../references/creative-knowledge/cards/language/lang-cn-0001-guangxi-dialect-layers.md)（`general` · 广西多方言区核对与三点式）

## 五、维护节奏

| 频率 | 检查项 |
| --- | --- |
| 每年 4–5 月 | 教育部《普通高等学校本科专业目录》年度增补与版本号 |
| 每年 1–2 次 | 人社部新职业征集/公示及国家职业技能标准更新 |
| 每年 | O*NET 数据库/API、BLS OOH、ESCO 增量版本 |
| 每 2–3 年 | 韩国 KSCO/KECO、日本厚生劳动省职业分类与 job tag 改版 |
| 每季度 | 抽查 `cards/` 中 10% 卡片的 `valid_to` 与来源可用性 |



============================================================
---
id: acad-term-0001
card_type: discipline
term: 中国本科生物医学工程专业（大三能力分层框架）
aliases: [Biomedical Engineering, BME, 082601]
language: zh-CN
country_region: CN
domain: 学科专业
subdomain: 工学 · 生物医学工程类
status: real
definition: 结合工程学原理与生命科学/医学需求的交叉本科专业；写作须区分学科门类、本科目录、单校培养方案、具体课程与专业概念五层，不可让大三学生天然精通临床执业或前沿博士课题。
level: L2
sources:
  - title: 教育部 · 普通高等学校本科专业目录
    authority: A
    url: http://www.moe.gov.cn/jyb_xxgk/xxgk/neirong/fenlei/sxml_gdjy/gdjy_bkzysz/bkzysz_bkzyml/
    checked_at: "2026-12-29"
    supports: 确认生物医学工程属于工学门类本科专业（具体年度代码与增补以当年目录 PDF 为准）
  - title: 全国科学技术名词审定委员会 · 术语在线
    authority: A
    url: https://www.termonline.cn/
    checked_at: "2026-12-29"
    supports: 查证医学影像、生物信号、传感器等规范中文术语
  - title: 中国大学 MOOC
    authority: B
    url: https://www.icourse163.org/
    checked_at: "2026-12-29"
    supports: 参考常见核心课程骨架（单校培养方案仍需另查该校公开页面）
confidence: medium
confidence_reason: 分层框架与专业方向可靠，但未针对某一具体高校或某一入学年份核验官方培养方案与学分；具体课程表标为通用参考。
valid_from: "2024-01-01"
valid_to: "2027-12-31"
misuse_risk: 把某校偏医疗器械方向的课表套用到偏生物材料院校；或让本科生直接具备执业医师临床处方/诊断权限。
related_terms: [医学信号处理, 医学影像, 生物力学, 生物材料, NCES-CIP]
author_approval: draft
archive_scope: general
discipline:
  discipline_group: 工学（与医学、理学交叉）
  major_catalog: 中国教育部《普通高等学校本科专业目录》（生物医学工程类）
  courses: [通用参考：高等数学/大学物理/电路基础（低年级）, 通用参考：信号与系统/传感器与检测/解剖与生理基础（中高年级）, 方向差异：医学影像/生物材料/医疗仪器等按院校区分]
  concepts: [采样频率与噪声, 信噪比, 生物相容性, 传感器标定]
  research_methods: [对照实验, 误差分析, 文献综述, 合规伦理认知（涉及人体/动物实验须审批）]
  units_or_formulas: [电压 V / 频率 Hz / 采样率 SPS（具体阈值须查教材或标准）]
  applicability_conditions: 仅用于说明中国大陆普通本科大三学生的合理知识边界；不构成具体院校官方课表，也不授予临床诊疗资格。
---

# 中国本科生物医学工程（大三五层拆解示范）

- **适用范围**：校园文、科研起步线、医工交叉背景人物（`archive_scope: general`）
- **何时读**：描写生物医学工程或同类交叉学科大学生能做什么、在学什么课程时
- **数据时效**：核对日 `2026-12-29`；落笔指定学校时必须复核该校教务处公开培养方案
- **权威源列表**：[教育部本科专业目录](http://www.moe.gov.cn/jyb_xxgk/xxgk/neirong/fenlei/sxml_gdjy/gdjy_bkzysz/bkzysz_bkzyml/) · [术语在线](https://www.termonline.cn/) · [中国大学 MOOC](https://www.icourse163.org/)



============================================================
---
id: cn-occ-0001
card_type: occupation
term: 宠物殡葬师（宠物无害化/告别服务从业者）
aliases: [宠物善终师, 宠物火化服务人员]
language: zh-CN
country_region: CN（各省市环保与动物防疫监管差异较大）
domain: 现实职业
subdomain: 冷门与新兴生活服务
status: disputed
definition: 为离世伴侣动物提供遗体接运、清洁告别与合规无害化火化对接等服务的人员；具体标准称谓、环保审批与资质要求须按故事所在城市与年份逐地核实。
level: L2
sources:
  - title: 人力资源和社会保障部（职业分类与新职业公示总入口）
    authority: A
    url: https://www.mohrss.gov.cn/
    checked_at: "2026-12-29"
    supports: 需在最新大典及年度新职业公示中核对该称谓是否已正式单列
  - title: 技能人才评价工作网 · 国家职业技能标准系统
    authority: A
    url: http://osta.mohrss.gov.cn/biaozhun.html
    checked_at: "2026-12-29"
    supports: 核查是否已发布独立国家职业技能标准（目前示例未查证具体标准号，标待核）
confidence: medium
confidence_reason: 常见行业称谓真实存在，但全国统一职业标准编号、地方环保与动物无害化处置细则尚未逐城核对原文，故 status 标 disputed/待核。
valid_from: "2022-01-01"
valid_to: "2027-12-31"
misuse_risk: 容易虚构不存在的“国家级统一宠物殡葬师执业证号”，或忽视各地环保、选址与无害化处理监管差异。
related_terms: [动物无害化处理, 宠物医院交接, 环保审批]
author_approval: draft
archive_scope: general
occupation:
  duties: [遗体接运与信息核对, 清洁整理与告别仪式协助, 对接具备合规条件的无害化处置设施或记录留存]
  authority_limits: [不能出具人类或法定动物疫病强制检测结论, 不能替代环保或农业农村部门发放场地许可]
  workflow: [预约登记 → 上门或门店交接 → 遗体状态与主人确认 → 告别流程 → 合规无害化火化或转运记录 → 骨灰/纪念物交还]
  tools: [冷藏转运箱, 一次性手套与消毒用品, 交接确认单, 温控与记录台账]
  environment: 需注意安静隔音、气味控制与居民区距离等现实限制（具体距离标准待当地法规核实）
  qualifications: 各地监管口径不一，落笔前须核实当地是否要求营业执照经营范围、环评或无害化资质对接，勿编造全国统一证书编号
  ranks: 多为小微门店或连锁品牌内部岗位分工（接待/礼仪/操作/店长），无统一法定职称序列
  risks_taboos: [私自土葬或违规露天焚烧风险, 混淆个体户代烧与合规无害化设施, 遗体/骨灰错配纠纷]
  handoffs: [宠物医院急诊/住院部交接单, 合作无害化处置中心转运签收]
  shop_talk: [“先把芯片号和登记单对一遍。”, “单炉还是拼炉，签字栏写清。”]
  role_frictions: [家属情感节奏慢、门店排期与设备周转快、社区居民对气味与选址的担忧]
  misconceptions: [× 随意租个车库就能挂牌点火, × 有统一国家资格证号（未核实不得硬写）]
---

# 宠物殡葬师（示范卡 · 待当地细则复核）

- **适用范围**：当代中国城市生活服务/冷门职业题材参考（`archive_scope: general`）
- **何时读**：描写伴侣动物善终、冷门服务业创业或医院—门店交接冲突时
- **数据时效**：核对日 `2026-12-29`；写作前须复核故事所在省市的环保、市场监管与动物无害化规定
- **权威源列表**：[人社部](https://www.mohrss.gov.cn/) · [OSTA 标准查询](http://osta.mohrss.gov.cn/biaozhun.html)

> 本卡按 [../../schemas/term-card.md](../references/creative-knowledge/schemas/term-card.md) 示范“查冷门职业时区分已证实工作流程与待核地方监管”，未编造任何标准编号、距离米数或统一证书。



============================================================
---
id: fiction-rule-0001
card_type: fictional_rule
term: 灵脉工坊“炉压配额制”（修仙工业化示例规则）
aliases: [灵压配额, 炉压法则]
language: zh-CN
country_region: fictional-realm
domain: 修仙玄幻
subdomain: 修仙工业化规则示例
status: fictional
definition: 【仅作示例的作品虚构规则】将炼气期至筑基期弟子视为灵压供能节点，按工坊日产配额分配精炼灵液；超负荷提取会留下不可逆经脉脆化，从而将修仙境界冲突转化为产能、工伤与配额垄断冲突。
level: L2
sources:
  - title: 原创架空建模示例（非现实来源）
    authority: A
    url: ""
    checked_at: "2026-12-29"
    supports: 作者虚构世界观演示，遵循 fictional-rule-card 12 字段结构
confidence: high
confidence_reason: 该规则为示例作品的内部虚构设定，不声称任何现实存在或行业标准。
valid_from: "story-canon-v1"
valid_to: "story-canon-v1"
misuse_risk: 绝不可混入通用现实职业库（archive_scope 必须为 project_only）；一旦确认，后续章节不能无代价超负荷产灵液。
related_terms: [cultivation, 灵脉枯竭, 反制装置]
author_approval: draft
archive_scope: project_only
fictional_rule:
  setting_id: W-IND-01
  scope: 示范作品《炉潮》东区灵工坊（炼气期至金丹期监管范围）
  rule: 工坊主炉每日最多稳定输出定额灵液；每名值守者需按班次录入炉压读数，连续超限两次即触发强制降压停炉。
  trigger: 炉压表越过警戒线并持续超过一炷香时间
  cost: 超额提取导致值守者经脉脆化（短期不可逆，需昂贵温和丹剂调养）及灵石损耗翻倍
  limit: 低阶工坊无法跳过冷却周期连续炼制高阶丹药，且不能凭口头命令绕过物理泄压阀
  counter: 篡改读数纸可暂时欺骗监工，但无法欺骗物理阀口；泄压雾气凝霜会留下可被查验的外部痕迹
  exception: 若接入双倍冷却阵槽，可临时延长一次峰压窗口，但须提前在工坊维修单上留痕
  evidence_in_story: 示例第1章：值守员宁可扣薪也要拉下泄压闸，随后发现邻炉的记录纸被人改过时间
  first_used: 示例第1章
---

# 修仙工业化示例卡（`project_only`）

- **适用范围**：仅作 `fictional_rule` 12 字段示范，不属于通用现实知识（`archive_scope: project_only`）
- **何时读**：设计修仙工业化、魔法工厂或规则型架空经济冲突时参考结构
- **数据时效**：示范卡 `2026-12-29`
- **权威源列表**：无外部现实权威源（`status: fictional`）

> 提示：正式写书时请复制为你的作品档案条目，经作者确认后再标 `author_approval: confirmed`。



============================================================
---
id: intl-occ-0001
card_type: occupation
term: 美国法医病理学家 vs 法医科学技师 vs 验尸官
aliases: [Forensic Pathologist, Medical Examiner, Coroner, Forensic Science Technician]
language: en-US
country_region: US（各州与各县司法制度差异显著）
domain: 跨国文化
subdomain: 法医学与司法协作
status: real
definition: 美国死亡调查与物证分析涉及多类不同岗位：法医病理学家属执业医师，医学验尸官与验尸官制度随州县而异，法医科学技师负责现场与实验室检材分析而非作出医师诊断。
level: L2
sources:
  - title: US BLS Occupational Outlook Handbook - Forensic Science Technicians
    authority: A
    url: https://www.bls.gov/ooh/life-physical-and-social-science/forensic-science-technicians.htm
    checked_at: "2026-12-28"
    supports: 法医科学技师负责证据采集、记录与实验室分析的美国全国职业概述
  - title: O*NET OnLine
    authority: A
    url: https://www.onetonline.org/
    checked_at: "2026-12-29"
    supports: 按具体岗位检索任务、工具与教育背景的入口
confidence: high
confidence_reason: 岗位置换与州县区分依据美国劳工统计局公开框架及常见制度边界；写到具体州法或任免程序时须补查该州法典。
valid_from: "2025-01-01"
valid_to: "2027-12-31"
misuse_risk: 容易受美剧影响，让物证技师直接宣布死因与案情定性，或忽视 Medical Examiner 与选举产生 Coroner 的州县区别。
related_terms: [ISCO-08, chain-of-custody, state-jurisdiction]
author_approval: draft
archive_scope: general
occupation:
  duties: [技师：勘查、拍照、封存与实验室分析, 法医病理学家：尸检与医学死因评估]
  authority_limits: [物证技师无权单独签发死亡证明或宣布犯罪定性, Coroner 是否须具备医学学位取决于所在州/县制度]
  workflow: [现场保护与封条登记 → 证据链交接（chain of custody）→ 实验室检测或尸检 → 书面报告供检控/法院评估]
  tools: [物证袋与编号封条, 交接登记表, 现场比例尺与拍摄记录]
  environment: 犯罪现场与实验室/解剖室物理隔离，严格记录接触人员
  qualifications: 按具体州、县与实验室认证要求核实，勿把一州制度推广至全美
  ranks: 属于不同雇佣与资格系统（警局技术岗 / 郡县办公机构 / 执业医师），不是同一条升职阶梯
  risks_taboos: [证据链中断导致可采性争议, 跨州误写管辖权限]
  handoffs: [警探/现场警员 → 技师/验尸机构 → 检察官办公室]
  shop_talk: [“封条号对不上，这份检材我不能入库。”, “我只能告诉你检测到了什么，怎么定性归那边。”]
  role_frictions: [警探追时效破案，实验室守质控与排期，检方关心证据能否在法庭站稳]
  misconceptions: [× 技师同时干完抓捕、审讯与尸检, × 全美国所有郡都叫 Medical Examiner 且都是医生]
---

# 美国法医相关岗位区分（示范卡）

- **适用范围**：当代美国悬疑/刑侦/跨国对比写作（`archive_scope: general`）
- **何时读**：角色涉及美国法医、验尸官、物证技师或中美法医权限对比时
- **数据时效**：核对日 `2026-12-29`；具体州法与薪资须查对应州官方网站与当年 BLS OOH
- **权威源列表**：[BLS OOH](https://www.bls.gov/ooh/life-physical-and-social-science/forensic-science-technicians.htm) · [O*NET OnLine](https://www.onetonline.org/)



============================================================
---
id: lang-cn-0001
card_type: dialect_language
term: 广西多方言区核对与三点式对白规范
aliases: [桂柳话, 白话, 壮语, 平话, 方言语层]
language: zh-CN
country_region: CN-GX（必须落实到具体市县与家庭语言背景）
domain: 语言方言
subdomain: 西南官话 / 粤语 / 少数民族语言区分
status: real
definition: 广西省内存在多种不同语系与方言片区，写广西角色前必须先确认具体城市、片区、年龄与家庭语境，严禁混用；对白仅取称呼词、语气词、1 个句式三点点染，旁白保持通用书面语。
level: L2
sources:
  - title: 中国语言资源保护工程采录展示平台
    authority: A
    url: https://zhongguoyuyan.cn/
    checked_at: "2026-12-29"
    supports: 核对具体县市调查点的方言归属、语音与词汇记录（部分数据需注册）
confidence: medium
confidence_reason: 多方言并存与三点式写作方法可靠；具体某市县某个词的读音与普遍性须在写前于语保平台或地方志复核，不得凭网络段子概括全区。
valid_from: "2020-01-01"
valid_to: "2028-12-31"
misuse_risk: 把桂柳话、南宁/梧州白话与壮语混写在同一角色身上，或写成整段难读且带笑料刻板印象的方言。
related_terms: [叙述语层, 人物语层, 地域语层, 社会语层]
author_approval: draft
archive_scope: general
dialect_language:
  variety: 多片区核对模板（西南官话桂柳片 / 粤语白话 / 壮语 / 平话等，不可混用）
  subregion: 写前必填：具体城市/县区 + 城乡 + 家庭语言
  phonology_notes: 若涉及调值或入声差异，写作仅以可读汉字微调语感，禁止在小说正文堆砌国际音标或脚注
  lexical_examples: [核对提示：桂柳话常见语气词如“咯”“咧”“啵”与疑问简收“没”；具体词形须按当地县志与受访年龄核实]
  pragmatics: 仅作为角色生活坐标与亲疏转换标识，禁止用于制造“土/笨”的刻板笑料
  speaker_constraints: 区分年龄（老一辈/年轻人普通话混用）、教育与对外沟通场景（对客户与对家人不同）
---

# 广西具体城市方言核对示范卡

- **适用范围**：涉及广西城市或双语/多方言区背景的小说、剧本与对白（`archive_scope: general`）
- **何时读**：给广西或华南/西南多方言区角色配置说话指纹时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[中国语言资源保护工程采录展示平台](https://zhongguoyuyan.cn/)（备用 [service.zhongguoyuyan.cn](https://service.zhongguoyuyan.cn/)）

> **写法自检**：拿掉方言词后句子仍要通顺；整段对话每 3–4 句出现 1–2 个经核实的地域点染词即可，旁白保持干净书面汉语，对话统一使用弯引号 `“”`。



============================================================
# 资料冲突处理协议

- **适用范围**：多个来源对同一职业、薪资、标准、法规、学术概念或历史年代给出不同答案时
- **何时读**：交叉核对发现数字不一致、称谓冲突或地区制度打架时
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：[source-tiers.md](../references/creative-knowledge/retrieval/source-tiers.md)

## 一、先查口径差异，再下判断

遇到两个来源结论不同，禁止简单取平均值或静默选其中一个。依次比对六项口径：

1. **国家/地区与司法辖区**：如美国各州法医（Medical Examiner vs Coroner）制度不同；中国不同省市对宠物殡葬的环保与无害化监管口径不同。
2. **年份与版本**：如教育部 2024/2025/2026 本科专业目录差异、新旧法规修订前后。
3. **统计口径**：薪资是**税前还是税后、月薪还是年包、基本工资还是含绩效奖金、中位数还是均值、样本来源是官方统计还是招聘挂牌价**。
4. **组织类型与规模**：如韩国财阀/传统大厂与 IT 初创公司的职级体系差异。
5. **证据等级**：A 级标准与 C 级个人帖冲突时，先标明“规定要求”与“一线执行体验”的区别，而非直接否定其中一方。
6. **学术状态**：教科书共识、同行评审新研究与尚未复核的 arXiv 预印本分别标明。

## 二、冲突输出模板

- **冲突项**：简述哪两个数值/说法不一致。
- **来源 A（等级 / 地区 / 日期 / 口径）**：结论摘要 + URL。
- **来源 B（等级 / 地区 / 日期 / 口径）**：结论摘要 + URL。
- **差异原因判断**：口径差异 / 地区差异 / 版本更替 / 真实学术争议 / 来源存疑。
- **写作采用建议**：说明当前故事地区与年代更适合哪一项；若仍无法裁决，标为 `disputed` / `待核实`，交由作者拍板。



============================================================
# 查不到时的六步降级协议与防编造红线

- **适用范围**：冷门职业、新兴岗位、不存在的证书、无联网环境或目标网站访问失败时
- **何时读**：检索返回为空、接口超时、缺少 API Key 或找不到可靠出处时
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

## 一、六步降级链

1. **换关键词**：尝试官方标准名、旧称、英文/日文/韩文原名、缩写、上位分类和相邻岗位。
2. **换来源**：从综合职业目录转向行业标准、国家法规库、大学课程大纲、专业协会或官方新闻稿。
3. **拆分复合问题**：把罕见复合岗位拆为已知职责模块分别检索（例如“深海采矿工程师” → “采矿工程” + “潜水器/海洋工程作业”），并注明是**组合推导**。
4. **降低确定性**：只保留已证实部分，其余明确标注“待核实”，在正文中使用留白或模糊表述，**不编精确数值和证书编号**。
5. **经作者确认转为虚构建模**：若剧情需要现实不存在的职业、机构或资格，经作者同意后按 [../schemas/fictional-rule-card.md](../references/creative-knowledge/schemas/fictional-rule-card.md) 建卡，标记 `status: fictional`、`archive_scope: project_only`。
6. **记录失败**：保存检索词、失败原因（无结果 / 超时 / 需鉴权 / 地区限制）、缺失信息与替代入口，方便下次复查。

## 二、绝对红线

- **严禁编造**网址、机构名称、职业技能标准编号、法规条文号、论文标题/DOI、薪资数字、真实证书或不存在的 API。
- 未核实或 `confidence: low` 的信息**不得写入正文充当客观事实**，也不得以“借角色传闻说出”绕开核查。
- 遇到诸如“帮我查某不存在证书的报考流程”时，**必须明确回答未在官方渠道查到该证书**，不得顺着用户预设编造发证机构或编号。



============================================================
# 资料时效与复核机制

- **适用范围**：`references/creative-knowledge/sources/sources.yaml` 及 `cards/` 下的全部卡片
- **何时读**：引用法规、薪资、行业政策、专业目录、API 文档或定期维护知识库时
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

## 一、时效分类

| 类型 | 典型内容 | 建议复核周期 | 过期处理 |
| --- | --- | --- | --- |
| 高度易变 | 薪资区间、招聘门槛、在行新规、平台签约政策、新职业公示、API 版本与条款 | 月度或季度 | 写作前重新核查，不直接引用旧缓存 |
| 年度更新 | 本科专业目录、BLS OOH、O*NET 数据库、ESCO 增量版本 | 每年（教育目录关注 4–5 月） | 核对新旧版本号差异 |
| 中低频变动 | 韩国 KSCO/KECO、日本 job tag、国家职业分类大典、ISO/ISCO | 每 2–3 年或事件驱动 | 检查官方是否启动修订（如 ISCO-08 修订进展） |
| 长期稳定 | 基础物理/化学定义、历史官制（须标朝代）、架空建模模板 | 仅在学术定论修正或发现错漏时 | 保持版本记录 |

## 二、卡片复核要求

- 每张卡片须填写 `valid_from` / `valid_to`（架空卡可填 `story-canon`）与来源 `checked_at`（`YYYY-MM-DD`）。
- 故事发生年代早于现行法规时，**必须按历史时期核对**，避免用 2026 年的新职业或新法条穿越回 2005 年。
- 维护者每季度随机抽查 `cards/` 中 10% 的卡片链接与内容有效性。



============================================================
# 五步自动检索与核验流程

- **适用范围**：`profession`、`factcheck` 及需要外部现实资料支撑的其他技能
- **何时读**：收到职业、专业、学科、跨国制度、方言或事实核查请求时
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

## 一、五步检索流程

1. **识别任务**：确认领域、国家/地区、故事年代、角色重要性、输出体裁（小说 / 短剧 / 影视剧本 / AI漫剧 / 非虚构文章）。
2. **选择深度（L0–L3）**：按下方表格给出建议（作者可随时覆盖）；**遇到医疗、法律、工程安全、现实机构权限、具体数字与现行政策时，强制提高核验深度**。
3. **路由来源**：按 [../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml) 与 [query-templates.md](../references/creative-knowledge/retrieval/query-templates.md) 选择对应国家/领域的 A/B 级源；C 级源仅作体验与行话补充。
4. **提取并交叉核对**：抽取定义、职责、权限边界、流程、工具、数字、适用日期；同一源的转载不算独立来源；若冲突则执行 [conflict-resolution.md](../references/creative-knowledge/retrieval/conflict-resolution.md)；若查不到则执行 [fallback.md](../references/creative-knowledge/retrieval/fallback.md)。
5. **生成交付物**：分别输出可写内容、术语卡（符合 [../schemas/term-card.md](../references/creative-knowledge/schemas/term-card.md)）、来源与查证日、待核清单。**只有作者明确确认后，才写入通用库或作品专属档案。**

## 二、L0–L3 检索深度（仅代表投入深度，不是质量等级）

| 级别 | 建议用途 | 高风险例外 | 最低交付 |
| --- | --- | --- | --- |
| **L0 氛围级** | 路人、背景板、一句话带过 | 医疗、法律、安全、具体数字、现实机构权限**不得跳过核查** | 职业/身份称谓 + 1 个可观察细节；默认不做深度检索 |
| **L1 术语级** | 配角、短场景、功能性角色（≥3 场独立台词） | 同上 | 基础定义 + 3–8 个可靠术语 + 1 个真实流程/场景节点 |
| **L2 流程级** | 主角职业、关键配角、推动转折的剧情线 | 同上 | 职责、权限边界、工作流程、工具、风险禁忌、交接冲突、权威来源交叉核验（按事实类型选源，不强制社区帖） |
| **L3 专家级** | 整本书以此行业/学科为核心舞台 | 同上 | L2 + 一手资料/权威教材或专业访谈 + 争议点与外行误区审查 |

## 三、联网状态透明规则

- 有联网工具或通过 `python3 tools/knowledge_lookup.py --live` 实查时：记录 URL、标题、适用地区/日期、查证日 `YYYY-MM-DD`。
- 无联网条件或请求失败时：明确输出“未联网核实 / 未能访问来源”，列出建议检索式与待核项，严禁假装已核查。



============================================================
# 分领域检索式模板

- **适用范围**：联网检索与 `knowledge_lookup.py` 辅助查询
- **何时读**：执行 [protocol.md](../references/creative-knowledge/retrieval/protocol.md) 第 3 步“路由来源”时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

| 任务 | 推荐检索式（替换 `<>` 内容） | 期望级别 |
| --- | --- | --- |
| 中国职业分类 | `site:mohrss.gov.cn "职业分类大典" <职业名>` 或 `site:osta.mohrss.gov.cn <职业名>` | A |
| 中国职业技能标准 | `site:osta.mohrss.gov.cn <职业名> 国家职业技能标准` | A |
| 中国新职业 | `site:mohrss.gov.cn 新职业 <年份或关键词>` | A |
| 中国大学专业目录 | `site:moe.gov.cn 普通高等学校本科专业目录 <专业名>` | A |
| 中国学科标准术语 | `site:termonline.cn <学科名> <概念名>` | A |
| 中国行业分类标准 | `site:openstd.samr.gov.cn GB/T 4754 <行业名>` | A |
| 中国现行法律法规 | `site:flk.npc.gov.cn <法规或罪名关键词>` | A |
| 大学课程骨架 | `site:<目标高校域名> <专业名> 培养方案 课程设置` 或 `site:icourse163.org <课程名>` | B |
| 美国职业任务与技能 | `site:onetonline.org <occupation> tasks skills` | A |
| 美国薪资与就业展望 | `site:bls.gov/ooh <occupation>` | A |
| 欧盟多语种职业 | `site:esco.ec.europa.eu <occupation>` | A |
| 日本职业信息 | `site:shigoto.mhlw.go.jp <職業名>` | A |
| 韩国职业辞典与分类 | `site:work24.go.kr <직업명>` 或 `site:kssc.kostat.go.kr <분류명>` | A |
| 科学/工程/化学术语 | `site:goldbook.iupac.org <term>` / `site:nist.gov <term>` / `site:nlm.nih.gov/mesh <term>` | A |
| 综述与学术前沿 | `<领域> review systematic <年份>`（OpenAlex / Crossref / PubMed / arXiv） | B |
| 中国方言与语区 | `site:zhongguoyuyan.cn <地名或方言名>` 或 `<市县名> 方言志 <词汇>` | A/B |
| 一线体验与行话补充 | `<职业名> 一天 工作流程 交接 痛点`（仅作 C 级体验补充，不得单独证事实） | C |

> **小提示**：写中国冷门岗位时，若 A 级源无直接词条，可同时搜“<行业监管部门> <管理办法>”+ 拆解成相邻工种。



============================================================
# 资料来源等级（A / B / C / D）

- **适用范围**：所有现实职业、学科、制度、语言与事实核查引用
- **何时读**：判断某条搜索结果或资料能否支撑结论、是否需要交叉验证时
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../references/creative-knowledge/sources/sources.yaml)

| 等级 | 来源类型 | 可支持的结论 | 不可独自支撑的结论 |
| --- | --- | --- | --- |
| **A** | 主管部门、法律法规、国家/国际标准、官方统计、原始数据库（如人社部、OSTA、教育部、O*NET、BLS、ESCO、ISCO） | 定义、法定资格、制度框架、统计口径、官方标准 | 职场日常情绪、非正式潜规则 |
| **B** | 高校、公立医院、研究机构、专业学会、同行评审研究、开放教材（如术语在线配合学会、PubMed、OpenStax、NIST、MIT OCW、大百科） | 专业概念解释、知识结构、研究结论、实践框架 | 替代现行地方法规效力、把预印本当学术共识 |
| **C** | 一线从业者访谈、招聘 JD 样本、行业媒体、社区问答、纪实纪录片 | 工作节奏体验、常见抱怨、沟通习惯、日常冲突素材 | 法定权限、标准编号、刑期阈值、权威统计数据 |
| **D** | 无出处转载、营销软文、AI 生成内容、匿名传言、未注明来源的百科镜像 | 仅作为查找原始出处的线索 | 任何客观事实或正文确定性断言 |

## 独立来源判定

- 同一份公告或报告被十家媒体转载，**只算一个独立来源**。
- arXiv 等预印本在注明“未经同行评审”后按 B 级待复核资料使用，不得与正式刊发共识混为一谈。
- 涉及存在争议的主张（如行业标准过渡期、学界未定论假说），并列记录争议各方与适用范围，不强行合并为单一结论。



============================================================
# 国家与地区制度卡规范

- **适用范围**：跨国题材、海外背景迁移、留学生/跨国公司剧情（`card_type: country_system`）
- **何时读**：角色跨国活动、涉及美/韩/日/欧/英/加/澳/新/港澳台职场、教育、医疗、司法或称谓时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：[sources/intl/global-classifications.md](../references/creative-knowledge/sources/intl/global-classifications.md) 及各地区专页

## 一、八模块档案

| 模块 | 记录重点 |
| --- | --- |
| 基础信息 | 国家、地区/州/省、城市、语言、故事年代、季节与地理环境 |
| 教育 | 学制、学位、入学途径、校园组织、专业与实习路径 |
| 职场 | 雇佣关系（如美国 at-will / 工会）、职级体系、工时、晋升与离职（标注公司类型） |
| 医疗 | 保险/付费顺序、急诊分诊、家庭医生/转诊、机构层级 |
| 法律与公共服务 | 警务权限、司法程序、行政机关边界、地区差异 |
| 生活文化 | 家庭结构、节日、饮食、租住、交通、支付习惯 |
| 语言与称谓 | 敬语阶、亲疏距离、职场称呼、姓名顺序、语域切换 |
| 资料时效 | 政策生效日、来源链接、查证日期、适用范围 |

## 二、反单一化红线

- 禁止把“欧美”当成一个制度。
- 禁止把某一家韩国财阀或日本老牌制造业的职级顺序写成全国法定阶梯。
- 翻译的是**社会位置与制度约束**，不是字面直译职业名称。



============================================================
# 学科与课程卡扩展规范

- **适用范围**：大学专业、课程设置、学科概念与科研方法（`card_type: discipline`）
- **何时读**：写校园文、学霸文、高校实验室、医学/理工/人文专业人物或审校专业术语时
- **数据时效**：模板核对日 `2026-12-29`；具体培养方案以对应学校与入学年份为准
- **权威源列表**：[sources/cn/education-and-disciplines.md](../references/creative-knowledge/sources/cn/education-and-disciplines.md)、[sources/academic/open-courses.md](../references/creative-knowledge/sources/academic/open-courses.md)

## 一、五层分离原则

学科、专业、课程、概念和研究方法必须分开建模，不得因为角色“读某专业”就默认其掌握全部前沿知识：

| 层级 | 示例 | 主要核查源 |
| --- | --- | --- |
| 学科分类 | 工学、理学、医学、社会科学 | 教育部学科门类、UNESCO ISCED-F |
| 专业分类 | 生物医学工程、计算机科学与技术 | 教育部本科/职教/研究生目录、NCES CIP |
| 具体课程 | 数据结构、信号与系统、病理学 | 高校公开培养方案、中国大学 MOOC、MIT OCW |
| 知识概念 | TCP 拥塞控制、细胞凋亡、贝叶斯推断 | 术语在线、OpenStax、MeSH、IUPAC、NIST |
| 研究方法 | 实验设计、样本选择、统计检验、同行评审 | 课程大纲、研究方法教材、权威期刊论文 |

## 二、建模前必问四项

1. **国家/地区**：中美欧课程节奏与学位结构不同。
2. **院校类型**：研究型大学、应用型本科、高职专科或医学院校差异明显。
3. **学位层次与年级**：大一通识、大三专业核心、硕士开题与博士独立课题能掌握的深度不同。
4. **入学年份**：专业目录与课程会年度调整。

## 三、红线

- 资料不足时提供**通用可替换课程方案**并标注待核实，**严禁编造某所真实大学的官方课表、学分或培养方案编号**。
- 抽象概念卡不强制填写职业类的“物件/禁忌”，改填 `units_or_formulas`（单位与适用公式）和 `applicability_conditions`（成立条件）。



============================================================
# 架空设定统一规则卡（12 字段）

- **适用范围**：修仙、玄幻、西幻、硬/软科幻中的虚构参数、系统流、无限流、异能与完全原创世界规则（`card_type: fictional_rule`）
- **何时读**：新增或修订影响剧情因果、资源、胜负或解谜的世界规则时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：属于作者虚构设定，默认 `archive_scope: project_only`，不冒充现实来源

## 一、十二字段规则表

| 字段 | 说明 |
| --- | --- |
| `setting_id` | 作品内唯一规则编号（如 `W-R01`、`SYS-03`） |
| `status` | `fictional` / `inspired-by-real` / `real`（混用时拆开两条记录） |
| `scope` | 适用世界、地区、组织、人群与时间 |
| `rule` | 规则的准确描述（无歧义，可执行检查） |
| `trigger` | 触发条件 |
| `cost` | 资源消耗、寿命/精神/社会代价 |
| `limit` | 能力边界与明确做不到的事 |
| `counter` | 反制方式或失效条件 |
| `exception` | 例外情况及前置原因（禁止临时开挂补洞） |
| `evidence_in_story` | 作品内哪一章通过什么可观察事件证明了该规则 |
| `author_approval` | `draft` / `pending` / `confirmed` / `discarded` |
| `first_used / last_checked` | 首次使用章节与最近核对日期 |

## 二、与现实资料的关系

- 现实制度（职称、军衔、官阶、学位等）只是**可选灵感模板**，允许无等级、非线性或完全原创的体系。
- 涉及真实物理/医学约束的科幻参数应另建 `status: real` 核查条目；作者设定的数字标 `fictional`，一旦确认就交给 `continuity` 检查全书前后一致。



============================================================
# 职业卡扩展与场景转化协议

- **适用范围**：现实职业、冷门职业、新兴职业与跨国岗位卡片（`card_type: occupation`）
- **何时读**：建立或审校职业卡、把职业资料转为人物小传或工作场景时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：中国见 [sources/cn/occupation.md](../references/creative-knowledge/sources/cn/occupation.md)，跨国见 [sources/intl/global-classifications.md](../references/creative-knowledge/sources/intl/global-classifications.md)

## 一、职业专属扩展字段

| 字段 | 写什么 | 避免什么 |
| --- | --- | --- |
| 职责 (`duties`) | 日常必须交付的工作结果 | 把整个行业的目标算在一个岗位头上 |
| 权限 (`authority_limits`) | 有权决定什么、无权决定什么、须向谁报批 | 让实习生宣布判决、让助理独自签死因 |
| 流程 (`workflow`) | 3–6 个关键节点与时间压力 | 只写名词没有动作顺序 |
| 物件 (`tools`) | 证件、表单、系统界面、防护装具、仪器 | 空泛“高科技设备” |
| 风险与禁忌 (`risks_taboos`) | 签字责任、法规底线、常见事故后果 | 凭空编造罪名或罚则 |
| 交接 (`handoffs`) | 与上下游岗位之间传递什么材料、卡在哪个确认点 | 一人包办所有科室/部门 |
| 行话与真实分歧 (`shop_talk` / `role_frictions`) | 交接时的口语、不同岗位在速度/安全/成本上的真实冲突 | 写刻板“鄙视链”或段子 |
| 常见误解 (`misconceptions`) | 影视剧和外行最容易写错的 2–4 点 | 把个人经验扩写成行业铁律 |
| 资格与职级 (`qualifications` / `ranks`) | 国家/地区/组织类型/年代下的准入与晋级路径 | 忽略地区和企业差异 |

> **从资料到剧情**：一个专业名词只有在影响人物的选择、行动、关系、风险或结果时，才真正进入故事。

## 二、四种输出模式

| 模式 | 适用场景 | 交付内容 |
| --- | --- | --- |
| 快速设定 | 背景职业、短过场 | 身份、3 个可靠术语、1 件道具、1 个生活细节 |
| 人物档案 | 主角或重要配角 | 入行路径、职责权限、能力边界、工作关系、说话特征、职业冲突 |
| 场景写作 | 具体工作现场或专业事件 | 按下方七要素结构输出场景节拍、对白与剧情结果（不写成百科） |
| 专业审稿 | 已有章节查错 | 原句位置、问题类型、依据来源、风险等级、最小替换建议 |

## 三、职业场景七要素结构

1. **场景目标**：角色此刻要完成什么工作或作出什么决定？
2. **流程节点**：现实流程走到哪一步？卡在时间、权限还是资源？
3. **可见物件**：文件、设备、工牌、屏幕提示、制服与工作台状态。
4. **权力边界**：谁拍板、谁背责、谁在等上级或家属回复？
5. **专业冲突**：标准与现实、效率与安全、个人判断与组织制度之间的张力。
6. **语言表达**：只在交接、争论、判断或紧急沟通时带出 1–2 个必要术语。
7. **剧情结果**：这一段专业行动如何改变风险、关系、信息差或线索？



============================================================
# 统一术语卡规范与九项规则修正

- **适用范围**：所有进入 `references/creative-knowledge/cards/` 或作品专属档案的知识卡片
- **何时读**：新增、审校或落库任何职业、学科、制度、方言、架空或影视场景卡前
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：机器校验见 [term-card.schema.json](../references/creative-knowledge/schemas/term-card.schema.json)

## 一、公共基础字段（所有卡片必填）

| 字段 | 说明 |
| --- | --- |
| `id` | 稳定唯一编号，如 `cn-occ-0001`、`intl-occ-0001`、`acad-term-0001`、`fiction-rule-0001` |
| `card_type` | `occupation` / `discipline` / `country_system` / `dialect_language` / `fictional_rule` / `media_scene` |
| `term` / `aliases` | 标准名称与别名、缩写、俗称、旧称 |
| `language` / `country_region` | 语种变体（如 `zh-CN`、`en-US`、`ko-KR`）及适用国家/地区 |
| `domain` / `subdomain` | 一级领域与细分领域 |
| `status` | `real` / `historical` / `disputed` / `inferred` / `fictional` / `inspired-by-real` |
| `definition` | 简明定义，供作者快速核对，不直接抄进正文当百科旁白 |
| `level` | 检索深度 `L0`–`L3`（仅代表检索投入，不是质量等级） |
| `sources` | 列表：标题、等级（A/B/C/D）、URL、发布/查证日期、直接支持的内容 |
| `confidence` / `confidence_reason` | `high` / `medium` / `low` 及判定理由 |
| `valid_from` / `valid_to` | 适用年代或版本区间 |
| `misuse_risk` | 写错可能引发的事实硬伤或剧情风险 |
| `related_terms` | 关联词、上位/下位词与易混概念 |
| `author_approval` | `draft` / `pending` / `confirmed` / `discarded` |
| `archive_scope` | `general`（可跨书复用）或 `project_only`（仅限当前作品，绝不污染通用库） |

> 按 `card_type` 选读扩展块：[职业卡](../references/creative-knowledge/schemas/occupation-card.md)、[学科术语卡](../references/creative-knowledge/schemas/discipline-card.md)、[国家制度卡](../references/creative-knowledge/schemas/country-system-card.md)、[架空设定卡](../references/creative-knowledge/schemas/fictional-rule-card.md)。

## 二、九项强制修正规则（执行底线）

1. **L0 高风险例外**：L0 默认不做深度检索，但涉及医疗、法律、安全、具体数字或现实机构权限时，必须提高核验深度。
2. **来源按事实类型选择**：不强制 L2 卡片包含社区来源；C 级社区帖子仅补充工作体验与情绪，不承担官方定义、法规或数字的事实证明。
3. **公共字段 + 类型扩展**：不把“权力/流程/物件/禁忌”硬套到数学概念、语言变体或抽象理论卡片上。
4. **去掉刻板“职业鄙视链”**：改写为真实的角色协作边界、评价标准差异、责任归属与利益冲突。
5. **修仙无唯一标准阶梯**：常见境界仅作市场参考模板，不同作品必须写清自己的条件、寿命与战力关系。
6. **架空体系不限于现实换皮**：现实职级/军衔/职称只是可选参考模板，允许完全原创、无等级或非线性体系。
7. **国外职级必带范围**：任何外国职级必须标注国家、行业、组织类型（传统大厂/财阀/初创等）与适用年代，不得当成全国法律标准。
8. **数字双轨制**：现实数字必须带来源；作者设定的虚构数字标记 `fictional`，并交由 `continuity` 检查内部一致性。
9. **低置信内容禁止冒充事实**：未核实或 `low` 置信内容不得作为客观事实写入正文（也不得以“借传闻说出来”的方式规避核查）；仅在作者明确确认虚构后才可标记 `fictional` 入档。



============================================================
# 国际教育分类与开放课程入口

- **适用范围**：跨国高校专业对照、美国/欧洲大学生课程设置、自学与教材查证
- **何时读**：设计留学生、海外学者或指定年级大学生的课表与实验日常时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`unesco-uis`、`us-nces-cip`、`cn-icourse163`、`mit-ocw`、`openstax`）

## 一、核心入口

- **UNESCO UIS / ISCED-F**：[uis.unesco.org](https://uis.unesco.org/)（国际教育与学科分类对齐）
- **美国 NCES CIP 2020**：[nces.ed.gov/ipeds/cipcode](https://nces.ed.gov/ipeds/cipcode/)（美国高校专业分类与代码）
- **MIT OpenCourseWare**：[ocw.mit.edu](https://ocw.mit.edu/)（核对典型课程大纲、习题与实验结构）
- **OpenStax**：[openstax.org](https://openstax.org/)（免费同行评审基础教材，核对入门级知识）
- **中国大学 MOOC**：[icourse163.org](https://www.icourse163.org/)（中文高校课程目录参考）

## 二、写作提醒

按 [../../schemas/discipline-card.md](../references/creative-knowledge/schemas/discipline-card.md) 明确国家、院校类型、学位层次、年级和入学年份；不把 MIT 或清华的单校培养方案当作所有学校的通用课表，也不编造不存在的官方课号。



============================================================
# 学术文献与研究数据库入口

- **适用范围**：核查论文元数据、DOI、学科前沿、实验方法与研究综述
- **何时读**：角色是科研人员、医生、工程师，或强逻辑非虚构文章需要核查研究证据时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`nih-pubmed`、`acm-dl`、`crossref`、`openalex`、`arxiv`、`cn-ncpssd`）

## 一、可用数据库与开放 API

| 数据库 | 强项 | 是否支持开放 API | 核查提醒 |
| --- | --- | --- | --- |
| [OpenAlex](https://openalex.org/) | 跨学科元数据、作者/机构/被引 | 是（免密钥 JSON，`knowledge_lookup.py` 支持） | 元数据 CC0；读全文需回出版页 |
| [Crossref](https://www.crossref.org/) | 核验真实 DOI、作者、刊名、出版年 | 是（免密钥 JSON，`knowledge_lookup.py` 支持） | 防止 AI 幻觉编造不存在的论文 |
| [arXiv](https://arxiv.org/) | 物理、数学、CS 最新技术边界 | 是（免密钥 Atom XML，`knowledge_lookup.py` 支持） | **预印本≠同行评审共识**，引用必须标明 |
| [PubMed](https://pubmed.ncbi.nlm.nih.gov/) | 生物医学研究与系统综述 | 网页直接检索 | 区分个案、动物实验与人类临床结论 |
| [ACM DL](https://dl.acm.org/) | 计算机科学与工程会议/期刊 | 网页直接检索 | 部分全文需订阅 |
| [国家哲学社会科学文献中心](https://www.ncpssd.cn/) | 中文历史、人文、社科 | 需免费注册 | 引用须遵守版权规范 |

## 二、证据边界

在小说或文章中引用研究时，区分：**① 单个实验/预印本 ② 同行评审论文 ③ 系统综述/教科书共识 ④ 未经验证的假说**。严禁编造 DOI 或把动物实验结果写成人类临床定论。



============================================================
# 国际与中文学科标准术语源

- **适用范围**：物理、化学、生物、医学、工程、计算机等学科专有名词与单位核对
- **何时读**：角色台词或旁白涉及专业概念、公式、实验指标或计量单位时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-termonline`、`nih-mesh`、`iupac-goldbook`、`us-nist`）

## 一、核心权威词表

| 领域 | 权威源 | 用途与许可提示 |
| --- | --- | --- |
| 综合中文审定译名 | [术语在线](https://www.termonline.cn/) | 约百个学科国家审定名词，统一中英文对应 |
| 医学与生命科学 | [NLM MeSH](https://www.nlm.nih.gov/mesh/meshhome.html) | 国际受控医学主题词层级 |
| 化学 | [IUPAC Gold Book](https://goldbook.iupac.org/)（第 5 版，2025） | 含 14,588 条定义与 REST API（单词条 CC BY-SA 4.0） |
| 测量、物理单位、工程与安全框架 | [NIST](https://www.nist.gov/) | SI 单位、测量不确定度与标准术语 |

## 二、量子物理等高误区学科的核查规则

写专业概念时，每条卡片须拆出：**定义 + 成立/适用条件 + 量纲/单位 + 常见误用 + 来源**。
- 例：量子纠缠不可超光速传递可控信息；“光年”是距离单位不是时间单位；`mg` 与 `mL` 不可直接换算。
- **严禁编造公式、常数或看似严谨的假参数**。查不到来源时改用定性/模糊描写或标记待核实。



============================================================
# 中国高校专业、学科与课程资料源

- **适用范围**：中国本科、研究生、高职/中职专业分类、课程设置与审定中文术语
- **何时读**：写中国校园文、科研角色、大学课程表或需要标准学科名词时
- **数据时效**：核对日 `2026-12-29`（教育部本科专业目录每年 4–5 月更新，已发布至 2026 年版通知）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-moe-undergrad`、`cn-termonline`、`cn-icourse163`、`cn-ncpssd`、`cn-zgbk`）

## 一、三套目录与两大术语源

| 需求 | 权威入口 | 使用要点 |
| --- | --- | --- |
| 本科专业名称与门类 | [教育部本科专业目录](http://www.moe.gov.cn/jyb_xxgk/xxgk/neirong/fenlei/sxml_gdjy/gdjy_bkzysz/bkzysz_bkzyml/) | 确认专业全称与学位门类（如 2026 年最新调整，历史年代角色用当年目录） |
| 研究生学科/硕博点 | [教育部政府门户](http://www.moe.gov.cn/) 搜索“研究生教育学科专业目录” | 区分学硕/专硕、一级学科与研究方向 |
| 高职/中职专业名 | 教育部职业教育专业目录 | 不要把高职专业名混写成普通本科名 |
| 学科标准中文名词 | [术语在线](https://www.termonline.cn/) | 查国家审定标准译名与简明定义 |
| 课程骨架 | [中国大学 MOOC](https://www.icourse163.org/)、目标高校公开培养方案 | 按学期列出大一/大三实际可能接触的课名，避免让大一新生精通博二方向 |
| 人文社科文献 | [国家哲学社会科学文献中心](https://www.ncpssd.cn/) | 免费注册查公开论文，注明作者与出版年 |

## 二、写进正文的克制规则

- **一幕只放 1–2 个必要术语**，让角色用它完成检查、交接、争执或决策，不做教科书式连续解释。
- 用**真实协作分歧**体现专业身份（例如“实验组要样本完整性，工程组要按时交付原型”），不写扁平刻板的“专业鄙视链”。
- 若无法查到某所具体大学的官方培养方案，使用通用参考课程并明确标注“待按目标院校核实”。



============================================================
# 方言、敬语与社会语层模型

- **适用范围**：汉语方言、少数民族语言地区背景、行业黑话、代际/网络流行语与阶层语体
- **何时读**：给角色加地方口音、写广西/川渝/粤港澳/东北等地生活场景、或担心“方言太重读不懂 / 流行语穿帮”时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-zhongguoyuyan`）；另配合各省市《方言志》/地方志、高校语言学研究

## 一、四层语层模型（按层使用，避免整篇方言腔）

| 语言层 | 应用方式 | 注意事项 |
| --- | --- | --- |
| **叙述语层** | 旁白以通用书面汉语为主，最多 1 个地域色彩词点染（如“落雨”“日头”） | 禁止整段难懂方言旁白 |
| **人物语层** | 对白采用“**三点式**”：①称呼词 ②语气词 ③1 个特征句式 | 区分年龄、教育、职业与亲疏；禁止加方言解释脚注 |
| **地域语层** | 地名、饮食、天气、街巷布局与市井声景 | 先确认具体城市和片区，禁止把不同方言区词汇混成一锅 |
| **社会语层** | 行业行话、网络语、阶层语体、代际表达 | **必标年代**（如 2010 年前、2015 年前后、2020 年后不得混穿） |

## 二、广西与多方言区核对示例（禁止混用）

广西内部并存**西南官话桂柳片（桂柳话）**、**粤语（白话）**、**壮语**、**平话**及客家话、闽语等。写广西角色前，**必须先锁定具体城市、县区与人物家庭语言背景**：

- 桂柳话（官话系）：常见特征偏向声调与部分词汇（如句末语气词“咯”“咧”“啵”，疑问可简收“没”）；具体县市用法须对照地方志/语保平台复核。
- 白话（粤语系）：称谓、句式与入声系统与官话明显不同，不可与桂柳话随意混装在同一家庭无交代切换。
- 壮语/双语地区：若涉及少数民族语言环境，应查中国少数民族语言资源相关研究，并尊重当地真实语言生活。

## 三、权威源与反刻板印象红线

- 规范分区、采录语音与词汇：优先查 [中国语言资源保护工程采录展示平台](https://zhongguoyuyan.cn/)（备用 [service.zhongguoyuyan.cn](https://service.zhongguoyuyan.cn/)）与目标市县《方言志》。
- 影视剧、短视频与方言博主**仅作 C 级口语体验补充**，不可独自证明读音规范或地区普遍性。
- **不猎奇、不污名化**：方言是角色真实的生活坐标，不是专门用来制造笑料或标注“土/低素质”的标签。
- 对话标点继续遵守简体网文弯引号 `“”`/`‘’`；作者明确锁定的原句方言不得擅自“普通话化”。



============================================================
# 中国法律、司法与公共服务制度入口

- **适用范围**：当代中国刑侦、律政、民事/行政纠纷、公检法司职责边界写作
- **何时读**：剧情涉及报案、取证、强制措施、诉讼阶段、律师权限、判决生效或责任认定前
- **数据时效**：核对日 `2026-12-29`（法律法规属于高风险易变项，写前必查最新生效文本）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-flk-npc`、`cn-court`）

## 一、权威入口

- **现行有效法律与行政法规**：[国家法律法规数据库](https://flk.npc.gov.cn/)（核对法条正文、生效与修订时间）。
- **司法解释与公开制度**：[最高人民法院](https://www.court.gov.cn/)（备用案例入口：[中国裁判文书网](https://wenshu.court.gov.cn/)）。

## 二、写作高频权限红线（必须核查，禁止照搬美剧/港剧）

- **公安 / 检察 / 法院 / 律师各司其职**：律师负责代理、辩护与提出意见，无权“宣布有罪”或代替机关采信证据；侦查、审查起诉、审判阶段名称与时限不得混用。
- **地区与年代差异**：民事/刑事程序法近年有修订，写 2000 年代、2010 年代与 2026 年的案子不能混套新旧条款。
- **非法律建议与安全边界**：仅围绕公开程序、角色权限边界与叙事合理性提供参考；不提供现实规避侦查、伪造证据或危险操作的方法。

## 三、查不到具体法条时

按 [../../retrieval/fallback.md](../references/creative-knowledge/retrieval/fallback.md) 处理：不编造“刑法第 XXX 条”或具体量刑月数，改为“涉嫌相关责任，具体条款待核实”或以角色等待律师/法官书面裁定推进剧情。



============================================================
# 中国医疗卫生与医院协作参考

- **适用范围**：当代中国医院急诊、门诊、住院、检验影像协作、医患沟通与签字权限
- **何时读**：写医生、护士、急诊、检验、药学或医院悬疑/职场场景前
- **数据时效**：核对日 `2026-12-29`（医疗属于高风险领域，具体阈值/药名/流程须核查官方或教材原文）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-nhc`、`nih-pubmed`、`nih-mesh`、`cn-termonline`）

## 一、权威入口

- **卫健政策与医院制度**：[国家卫生健康委员会](https://www.nhc.gov.cn/)。
- **中文医学规范术语**：[术语在线](https://www.termonline.cn/)。
- **国际医学主题词与综述检索**：[MeSH](https://www.nlm.nih.gov/mesh/meshhome.html)、[PubMed](https://pubmed.ncbi.nlm.nih.gov/)。

## 二、常见写作错位检查（中美差异）

- **就医与付费流程**：不要把美国“家庭医生转诊 + 先保险账单后分摊”直接套到中国三甲急诊挂号/预检分诊/缴费取药流程上。
- **岗位协作与真实分歧**：急诊医师抢时间控风险，影像/检验守样本质量与报告签发流程，护理关注医嘱核对与交接记录——写“优先级差异”比写刻板“科室鄙视链”更可信。
- **签字与权限**：家属签署的是知情同意或相关授权文件，不能代替执业医师签发诊断意见或处方；实习/规培阶段权限受上级医师审核约束。
- **单位与剂量红线**：`mg`（质量）≠ `mL`（体积）；体温须标 `°C`；**未核实的剂量、致死量、急救药物操作一律不得编造**。

> 免责：所有医疗内容仅服务文学/影视叙事合理性，不构成现实诊疗建议。



============================================================
# 中国现实职业、冷门职业与新职业资料源

- **适用范围**：当代中国职业体系、冷门职业、新兴职业、岗位职级与招聘语料提炼
- **何时读**：设定中国背景角色的职业、查冷门职业日常流程或核对职级/资格路径时
- **数据时效**：核对日 `2026-12-29`（注意人社部每年会征集和公示新职业）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-mohrss`、`cn-osta-fenlei`、`cn-osta-biaozhun`、`cn-stats`）

## 一、四层拆分（禁止用一份目录推导出全部岗位权限）

1. **职业叫什么** → 《中华人民共和国职业分类大典（2022年版）》及年度新职业公示（[人社部](https://www.mohrss.gov.cn/)、[OSTA 分类系统](http://osta.mohrss.gov.cn/fenlei.html)）。
2. **标准要求做什么** → **国家职业技能标准**（[OSTA 标准系统](http://osta.mohrss.gov.cn/biaozhun.html)，备用 [中国职业培训在线](https://px.class.com.cn/search/index/index)），拆出“职业功能 → 工作内容 → 技能要求 → 相关知识”。
3. **哪些行为受限制** → 劳动法规、行业准入与机构内部制度（配合 [law-and-public-service.md](../references/creative-knowledge/sources/cn/law-and-public-service.md) 查验）。
4. **日常工作体验** → 行业协会白皮书、招聘 JD（看 15–20 条提取常用工具、排班与硬门槛）、从业者访谈与纪实节目（仅 C 级体验补充，不得替代官方权限）。

## 二、五套可选中国层级参考（非唯一模板）

| 序列 | 参考层级 | 适用题材 |
| --- | --- | --- |
| 专业技术职称 | 技术员/初级 → 助理级 → 中级 → 副高级 → 正高级 | 医院、高校、科研、设计院、工程单位 |
| 职业技能等级 | 五级（初级工）→ 四级（中级工）→ 三级（高级工）→ 二级（技师）→ 一级（高级技师） | 制造、检修、技能工种 |
| 学历/学位 | 专科/本科 → 硕士 → 博士 → 博士后（研究经历，非学位） | 校园、科研线 |
| 机关/事业单位 | 按具体年份、级别与岗职核查现行规定 | 公共服务与职场文（高风险须查原文） |
| 互联网/民企 | 按具体企业规模与业务线设定（不可默认全国统一） | 都市商战与职场文 |

## 三、冷门与新兴职业三条路径

1. **从职业分类大典反查**：大典及历年新职业包含大量鲜为人知却真实存在的岗位（如宠物殡葬/无害化服务相关工种、呼吸治疗师、碳排放管理员、民宿管家、无人机驾驶员等——落卡前须逐项在 OSTA 确认是否已立标准及具体称谓）。
2. **从国家职业技能标准反查**：按行业翻阅标准目录，每一份标准天然就是剧情流程节拍表。
3. **现实职业 × 新场景组合**：例如“文物修复师 + 短视频鉴定”。改造真实职业必须标 `status: inspired-by-real` 或 `fictional`，并说明与现实原型的差异点。

## 四、薪资口径提示

- 引用国家统计局数据时标注年份、地区与平均/中位数口径；引用招聘 JD 薪资时标注城市、税前范围与“挂牌价≠实发收入”。



============================================================
# 中国行业标准与十类写作领域分流

- **适用范围**：商战、产业链、行业文及跨领域写作的第一站分流
- **何时读**：不知道某中国细分行业该找哪个主管部门或标准数据库时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-samr-std`、`cn-stats`、`cn-zgbk`）

## 一、底层入口

- **国民经济行业分类（GB/T 4754-2017）**：[国家标准全文公开系统](https://openstd.samr.gov.cn/)（核对行业名称与上下游边界）。
- **宏观规模与统计口径**：[国家统计局](https://www.stats.gov.cn/)。
- **跨学科概念核对**：[中国大百科全书第三版网络版](https://www.zgbk.com/)（仅查核概念并改写，不整段照搬）。

## 二、十类行业优先检索分流

| 写作领域 | 优先检索的官方/专业入口方向 |
| --- | --- |
| 医疗、护理、药学 | 国家卫健委、公立医院公开制度、专业学会指南、医学教材与论文 |
| 法律、司法、检察 | 国家法律法规数据库、最高法/最高检、司法行政机关、公开裁判材料 |
| 考古、文物修复、博物馆 | 国家文物局、公立博物馆与高校文博研究机构、公开保护规范 |
| 消防、应急管理 | 应急管理部、消防救援机构公开规范与典型案例通报 |
| 航空、飞行、空乘 | 民航局公开规章、航空公司公开服务说明、公开事故调查报告 |
| 金融、银行、证券、会计 | 人民银行、金融监管总局、证监会、财政部、税务总局公开规定 |
| 教育、科研、大学生活 | 教育部、高校公开培养方案、公开课大纲与实验室安全手册 |
| 农业、畜牧、兽医 | 农业农村部、农科院及地方畜牧兽医公开技术规范 |
| 非遗、传统手艺 | 中国非物质文化遗产网、地方文化馆、博物馆与传承人口述 |
| 主播、自媒体、新兴职业 | 人社部新职业资料、平台公开规则、行业报告与招聘 JD 样本 |

> 写入正文前需核对故事所在省市是否有地方性补充规定；涉及专业标准编号时，未查到原文不得编造。



============================================================
# 修仙、仙侠与玄幻体系建模指南

- **适用范围**：修仙、仙侠、玄幻、宗门/世家与“修仙工业化”架空世界（`status: fictional`）
- **何时读**：搭建或检查修炼境界、灵气经济、寿元矛盾、宗门权力和反制手段时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：传统公版文化参考 [中国大百科全书第三版](https://www.zgbk.com/)（“道教”条目）；其余为作者原创设定，非唯一行业标准

## 一、常见参考阶梯（非唯一标准）

市场常见参考结构之一：`练气 → 筑基 → 金丹 → 元婴 → 化神 → 炼虚 → 合体 → 大乘 → 渡劫`（另有引气、元神等常见变体）。
**注意**：不同作品的层级数量、突破条件、寿元与跨级战力并不统一；**不得把某一套阶梯标记为“唯一官方标准”**。完全可以自创无境界、非线性或双轨体系。

## 二、八维建模表（每维必能长出剧情冲突）

| 维度 | 必须回答的问题 | 可长出的冲突 |
| --- | --- | --- |
| 能量来源 | 灵气/灵脉/信仰/血脉从哪来？会不会枯竭或污染？ | 资源争夺、工业开采与生态反噬 |
| 修炼路径 | 如何入门、突破与传承？是否有多条路线？ | 师承垄断、天赋差异、路线冲突 |
| 等级规则 | 每级可观察的能力表现与上限是什么？ | 越级挑战、阶层壁垒 |
| 突破瓶颈 | 卡在资源、悟性、心魔、试炼还是仪式？ | 试炼、交易、背叛 |
| 寿命与代价 | 寿元、身体、记忆或情感是否受不可逆影响？ | 代际矛盾、牺牲 |
| 资源与经济 | 丹药/灵石/法器如何生产、流通、定价与分配？ | 宗门财政、黑市、工业化产能 |
| 组织与权力 | 宗门、世家、王朝、散修如何分配权力？（可选借用公司/职称/科举结构，也可原创） | 派系斗争、制度改革 |
| 例外与反制 | 禁法、克制、失效条件与可被利用的规则漏洞？ | 智斗、规则反转 |

## 三、公版文化资源与防抄名红线

- **可自由查证借用的传统结构**：道教内丹（炼精化气 → 炼气化神 → 炼神还虚）、洞天福地、符箓/斋醮/丹鼎等传统门类。
- **防抄名红线**：**禁止直接搬用他人网络小说独创的境界名、门派名、功法名或体系专名**。检验法：搜索引擎一搜就能直接指向某一部当代作品的专名，必须改写或另创。
- 所有设定统一按 [../../schemas/fictional-rule-card.md](../references/creative-knowledge/schemas/fictional-rule-card.md) 登记为 `archive_scope: project_only`。



============================================================
# 西幻与魔法体系建模指南

- **适用范围**：西幻、魔法学院、教会与骑士团、元素/契约/代价魔法（`status: fictional`）
- **何时读**：设计魔法规则、施法代价、多组织权力博弈、称谓或货币经济时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：架空创作方法论参考（Brandon Sanderson 魔法三定律仅作叙事参考）；规则均为作者虚构

## 一、先判硬 / 软 / 混合

| 类型 | 设计重心 | 风险 |
| --- | --- | --- |
| 硬魔法 | 明确来源、媒介、施法距离、准备时间、材料消耗、失败后果与反制 | 写太细易成说明书，规则写死后自己忘 |
| 软魔法 | 保持神秘感，但必须划清“绝对不能轻易做到什么” | 容易变成随时救场的万能机械降神 |
| 混合体系 | 日常/学院部分硬规则，远古/神祇部分留软边界 | 需明确二者冲突时的优先级 |

## 二、写作必配五项

1. **法术代价与限制**：体力、寿命、材料、精神、契约或社会禁忌必须真实兑现（限制 > 力量）。
2. **多组织权限与冲突**：魔法学院、法师塔、教会、骑士团、公会与王权各自管什么、谁能审谁、信仰与法术是否互斥。
3. **反制与失效条件**：沉默、反魔材料、禁咒反噬、环境克制——让高阶战力仍受策略约束。
4. **称谓不混炖**：按世界内部文化设计（不要把英国爵位、法国头衔、拉丁教阶和中式宗门礼节无交代地混成一套）。
5. **货币与购买力**：定死兑换比与面包/日薪锚点，交给 `continuity` 守住全书经济账。



============================================================
# 原创世界观建模与自造词规范

- **适用范围**：非传统等级、非线性、生态/关系/契约驱动的完全原创世界及专有名词造词
- **何时读**：不想照搬修仙/西幻套路、需要自造词保持全书一致，或把现实制度当可选模板而非死框时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：通用模板见 [../../schemas/fictional-rule-card.md](../references/creative-knowledge/schemas/fictional-rule-card.md)

## 一、不止“现实等级换皮”

现实制度（职称、技能等级、军衔、官阶、学位）是**省力且易懂的可选模板**，但不是唯一写法。同样成立的原创结构包括：

- **无等级/横切体系**：没有“几阶几级”，力量按用途、代价或环境互斥划分（如剪刀石头布式克制）。
- **契约与债务网**：能力来自交换、记账、人情或失忆代价，重点在违约后果而非升级打怪。
- **非线性生态**：某种能力越用越弱、或随季节/潮汐/社会共识浮动。
- **社会组织映射**：若确实要借用现实架构，明确写清与现实组织的差异（例如宗门借了企业部门分工，却受寿元与师徒人身依附约束）。

## 二、自造词词根法与一致性

- 给每组自造词定**词根逻辑**：例如用航运词“接驳”形容神经接口，隐含“身体如同货柜”的世界观基调。
- 同一个概念全书只保留一个标准词与明确允许的俗称，禁止第 3 章叫“灵能锚”、第 15 章无解释变成“以太桩”。
- 确认后的原创词表属于 `archive_scope: project_only`，不要混入通用现实术语库。



============================================================
# 科幻与未来技术约束指南

- **适用范围**：硬科幻、近未来、太空/月球基地、赛博、AI、脑机接口与生物科技
- **何时读**：写作涉及轨道力学、通信延迟、辐射剂量、能源生保、前沿科技参数或虚构工程指标时
- **数据时效**：核对日 `2026-12-29`（前沿科技基线需结合论文/机构最新进展核查）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`cn-termonline`、`us-nist`、`arxiv`、`openalex`）

## 一、先定“什么不存在”，再区分真实与虚构

1. **技术基线与否定清单**：先明确故事年代里**明确不存在**什么（例如无超光速通信、无重力发生器、无万能纳米修复），其余工程约束尽量沿用现实。
2. **双轨标注数字与参数**：
   - **真实物理/医学/工程参数**（`status: real`）：必须核查来源，例如光速通信延迟、辐射剂量单位（Sv/mSv）、delta-v 预算概念。
   - **作者设定的未来参数**（`status: fictional`）：明确标 `fictional`，**不必伪造现实出处，但必须检查全书内部一致**。
   - 无法查证的现实数字不得硬编“3.7×10^6 焦耳”等伪精确数值；改用定性后果描写或标 `待核实`。

## 二、技术成熟度四档（AI / 脑机 / 生物题材必标）

| 档位 | 定义 | 写法约束 |
| --- | --- | --- |
| 已实现 | 当前已商业化或工程验证 | 按真实局限写 |
| 实验阶段 | 实验室/临床早期验证 | 不可写成无副作用成熟日用品 |
| 理论研究 | 有论文或物理推演但未落地 | 写清未解决的工程瓶颈 |
| 纯虚构 | 突破当前已知物理/技术边界 | 标 `fictional` 并设代价与反制 |

## 三、太空与月球基地高频约束清单

重点核对：**轨道窗口与 delta-v、光速通信延迟、推进比冲、辐射防护（Sv/mSv）、闭环生命保障（氧气/水/热排散）、月尘/微重力与能源供给**。每一个工程限制都是天然的悬疑与求生冲突源。



============================================================
# 系统流、无限流与异能规则表

- **适用范围**：系统流、LitRPG、无限流副本、规则怪谈与异能体系（`status: fictional`）
- **何时读**：设计属性面板、任务结算、副本重置/继承、真假规则或需要防后期数值崩盘时
- **数据时效**：模板核对日 `2026-12-29`
- **权威源列表**：属于作者虚构设定（`archive_scope: project_only`），一经确认交由 `continuity` 校验

## 一、规则说明书（`system-rulesheet`）必写字段

| 项目 | 需要锁定的问题 |
| --- | --- |
| 触发条件 | 什么行为激活系统/规则/副本？ |
| 任务来源与动机 | 系统/规则背后的发布机制是什么（留白也需在作者私页标注）？ |
| 奖励与惩罚 | 数值、物品、权限与失败代价是什么？ |
| 失败判定 | 判定时点、豁免条件与是否存在“告示 ≠ 真实规则”？ |
| 信息显示范围 | 只有主角能见，还是他人可察觉异常？角色能否质疑或试错？ |
| 重置与继承 | 无限流跨副本哪些清空、哪些保留（记忆/道具/货币/伤势）？ |
| 规则是否可变 | 若后期改规则，须写明前提、代价并回放受影响的旧章 |

## 二、数值一致性

升级公式、掉率、技能冷却与兑换比例一旦由作者确认为 `confirmed`，应同步登记入作品的“规则例外”与“数值记录”表，防止前后章凭空多出货币或临时免除冷却。



============================================================
# 加拿大职业与制度资料源

- **适用范围**：加拿大联邦职业分类、TEER 等级与省级执业差异
- **何时读**：写加拿大移民、留学、职场、医疗或司法题材时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`ca-noc`）

## 一、权威入口与高频区分

- **职业分类**：[NOC 2021](https://noc.esdc.gc.ca/)（5 位码，第 2 位对应 `TEER 0–5` 培训/教育/经验/责任层级）。
- **联邦 vs 省级**：医生、律师、工程师等受规管职业由各省行业协会发牌；魁北克省在私法上采大陆法系传统，与其他省普通法系不同；双语环境（英/法）需按城市核对。



============================================================
# 欧盟及德法职业与制度资料源

- **适用范围**：欧洲跨国背景、德国双元制职业培训、法国就业与多语种技能对齐
- **何时读**：写欧盟、德国、法国或其他欧洲成员国职场/留学/行业背景时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`eu-esco`、`de-berufenet`、`fr-travail`）

## 一、权威入口

- **欧盟多语种职业与技能库**：[ESCO v1.2](https://esco.ec.europa.eu/en)（28 种语言，提供免费下载及公开 JSON 搜索 API：`https://ec.europa.eu/esco/api/search`）。
- **德国**：[Bundesagentur für Arbeit BERUFENET](https://berufenet.arbeitsagentur.de/)（查双元制 `Ausbildung` 学徒路径与资格要求）。
- **法国**：[France Travail](https://www.francetravail.fr/accueil/)（就业与职业信息）。

## 二、反“欧盟一国论”提醒

欧盟内部各成员国在执业执照、劳工合同、医疗保险、高校学位转换与司法体系上差异显著。剧情涉及具体法条、工时、退休或薪资时，必须锁定到**具体国家、年份与行业集体协议**。



============================================================
# 跨国职业坐标系与三条硬规则

- **适用范围**：跨国题材、海外角色、中外职业对照与本地化迁移
- **何时读**：将中国职业映射到海外岗位，或编写跨国公司/留学生/多国人物戏前
- **数据时效**：核对日 `2026-12-29`（ILO 官方注明 ISCO-08 正在修订中）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`ilo-isco08`、`eu-esco`、`us-onet-online`）

## 一、公共坐标系：ILO ISCO-08

- [ILOSTAT ISCO-08](https://ilostat.ilo.org/methods/concepts-and-definitions/classification-occupation/) 是国际职业映射的公共坐标，适合先把“中国职业 ↔ 美国 ↔ 韩国 ↔ 日本 ↔ 欧盟”对齐到同一功能组。
- **重要限制**：ISCO 只能当“检索入口”，**不能**据此判定某国的法定执业资格、薪酬水平、雇佣保护或公司内部职级。

## 二、跨文化写作三条硬规则

1. **翻译社会位置，不要字面翻译职称**：如美国的 “civil servant” 涉及工会、雇佣分类与执照体系，与中国“公务员”的考核和保障机制不同。
2. **用制度差异制造剧情，不用文化刻板标签**：医疗是先看诊还是保险审批、警方取证与权利告知程序、韩国前后辈敬语阶、日本稟議（ringi）书面流转——制度约束自然长出戏剧冲突。
3. **敬语、称谓与职级必标范围**：标注国家、行业、公司类型（财阀/跨国/初创）与年代，禁止把某一家企业的职级顺序写成全国法定阶梯。

## 三、分国别入口

- [美国 (us.md)](../references/creative-knowledge/sources/intl/us.md) · [韩国 (korea.md)](../references/creative-knowledge/sources/intl/korea.md) · [日本 (japan.md)](../references/creative-knowledge/sources/intl/japan.md) · [欧盟 (eu.md)](../references/creative-knowledge/sources/intl/eu.md)
- [英国 (uk.md)](../references/creative-knowledge/sources/intl/uk.md) · [加拿大 (canada.md)](../references/creative-knowledge/sources/intl/canada.md) · [澳/新/港/台及其他地区 (other-regions.md)](../references/creative-knowledge/sources/intl/other-regions.md)



============================================================
# 日本职业、职场与敬语资料源

- **适用范围**：当代日本职场、公司制度、行政流程与日语敬语表达
- **何时读**：写日本背景角色、企业审批流转、上下级沟通或日系职业剧场景时
- **数据时效**：核对日 `2026-12-29`（job tag 数据已于 2026-03 更新 v7.00）
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`jp-jobtag`）

## 一、权威入口

- **日本版 O*NET**：[厚生労働省 職業情報提供サイト（job tag）](https://shigoto.mhlw.go.jp/User/)（数据下载 [download](https://shigoto.mhlw.go.jp/User/download)）。
- **版权署名提示**：下载数据库版权归独立行政法人劳动政策研究・研修机构（JILPT）所有，公开引用须标注“職業情報データベース”文件名与版本号。

## 二、常见职级参考与制度细节

- **传统企业常见参考序列**：`担当 → 係長 → 課長 → 部長 → 本部長 → 取締役`（外资、IT 初创及各行业差异明显，必须标注企业类型与年代）。
- **制度冲突源**：`稟議`（ringi，层层传阅盖章的共识审批流程）、年度应届批量入职与轮岗、社内外称呼差异（对外称呼己方上司时不加敬称）。
- **敬语三分**：`尊敬語`（抬高对方动作）/ `謙譲語`（放低己方动作）/ `丁寧語`（基础礼貌）。对白中文转译时可借助称谓、停顿与请求委婉度传达距离感，不要硬堆日式翻译腔。



============================================================
# 韩国职业、职场与敬语资料源

- **适用范围**：当代韩国职场、财阀大企业、初创公司、公职与校园/医疗题材
- **何时读**：写韩国背景角色、韩剧式职场称谓、上下级敬语或跨国韩企对接时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`kr-work24`、`kr-kssc`）

## 一、权威入口

- **韩国本土职业与招聘信息**：[고용24（Work24，整合原 Work.go.kr）](https://www.work24.go.kr/)（备用旧域 [work.go.kr](https://www.work.go.kr/)）。
- **标准职业分类与雇佣分类**：[韩国统计分类门户 KSCO 8차 / KECO](http://kssc.kostat.go.kr/)（含 KSCO-8 与 ISCO-08 对照表）。

## 二、职场职级（必标公司类型，非全国法律标准）

- **传统大型企业/部分财阀常见参考序列**：`사원 → 주임/대리 → 과장 → 차장 → 부장 → 이사 → 상무 → 전무 → 부사장 → 사장`。
- **现代 IT/平台/初创企业差异**：不少企业已简化职级，采用 `님`（姓名+님）、`프로`、`매니저` 等扁平称呼。
- **硬规则**：落笔前必须写明是**传统财阀/制造业大企、中小公司还是扁平 IT 企业**以及故事年代，**不得将单一职级表当成全韩国统一法规**。

## 三、敬语阶与戏剧张力

- 常见语体阶差异：`합쇼체`（正式敬语）/ `해요체`（日常礼貌语）/ `해체`（平语）。关系破裂、突然降阶或打破前后辈称谓，比直接喊“我很生气”更有韩国语境真实感。



============================================================
# 澳大利亚、新加坡、香港、台湾及其他地区入口

- **适用范围**：澳、新、港澳台及其他未单独建页的国家/地区职业与资历核查
- **何时读**：写上述地区职场、资历等级或跨国分支剧情时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`au-jsa`、`sg-skillsfuture`、`hk-hkqf`、`tw-taiwanjobs`、`ilo-isco08`）

## 一、已核实官方入口

| 地区 | 入口 | 用途 |
| --- | --- | --- |
| 澳大利亚 | [Jobs and Skills Australia](https://www.jobsandskills.gov.au/) | 劳动力市场与紧缺职业清单 |
| 新加坡 | [SkillsFuture Singapore](https://www.skillsfuture.gov.sg/) | 行业技能框架与职业培训体系 |
| 香港 | [香港资历架构 HKQF](https://www.hkqf.gov.hk/) | 资历级别与行业能力标准 |
| 台湾 | [台湾就业通](https://www.taiwanjobs.gov.tw/) | 职业与就业资讯 |

## 二、未单独列出国家的兜底流程

1. 先通过 [ILO ISCO-08](https://ilostat.ilo.org/methods/concepts-and-definitions/classification-occupation/) 定位职业大类。
2. 搜索 `<country> government occupation classification` 或 `<country> ministry of labour`。
3. 找不到权威 A 级源时按 [../../retrieval/fallback.md](../references/creative-knowledge/retrieval/fallback.md) 标“待核实”，不得套用美国或中国制度补洞。



============================================================
# 英国职业与制度资料源

- **适用范围**：英国（重点注意英格兰/苏格兰/威尔士/北爱差异）职场、法律、医疗与教育
- **何时读**：写英国留学、律政、NHS 医疗或本土企业背景时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`uk-ncs`）

## 一、权威入口与高频区分

- **职业简介、日常任务与薪资参考**：[UK National Careers Service](https://nationalcareers.service.gov.uk/)（主要覆盖英格兰政策框架）。
- **法律职业区分**：英格兰与威尔士区分 `solicitor`（事务律师）与 `barrister`（出庭大律师），苏格兰采用不同法律体系，禁止与美国 `attorney` 混写。
- **医疗体系**：`NHS` 分诊、全科医生 `GP` 转诊等待与急诊 `A&E` 边界，与中美收费和直挂科室模式明显不同。



============================================================
# 美国职业与制度资料源

- **适用范围**：当代美国背景职场、医疗、法医/警务、司法、高校与职业技能
- **何时读**：写美国背景角色、留学生、律政/医疗/刑侦美剧感场景时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../references/creative-knowledge/sources/sources.yaml)（`us-onet-online`、`us-onet-api`、`us-bls-ooh`、`us-nces-cip`）

## 一、权威入口

- **任务、工具、技能与工作环境**：[O*NET OnLine](https://www.onetonline.org/)；程序化调用见 [O*NET Web Services API v2.0](https://services.onetcenter.org/)（需个人账号 `ONET_API_KEY`，严禁将密钥写入仓库）。
- **薪资中位数、入行路径与展望**：[BLS Occupational Outlook Handbook](https://www.bls.gov/ooh/)（注意是全美口径中位数，写纽约/旧金山/中西部须核地区差异）。
- **美国高校专业代码**：[NCES CIP 2020](https://nces.ed.gov/ipeds/cipcode/)。

## 二、州级与系统差异提醒

- **法医角色不可混写**：美国各州/县体系不同，须区分 `Forensic Pathologist`（法医病理学家，执业医师，负责尸检与死因判断）、`Medical Examiner`（医学验尸官制度）、`Coroner`（部分县为选举产生，未必是医生）和 `Forensic Science Technician`（法医科学技师，偏向现场与实验室检材分析）。
- **职场与医疗**：关注 at-will employment、工会覆盖、医疗保险网络（in-network / out-of-network）与急诊分诊流程。
- **警务与司法**：州法与联邦法管辖权分开，证据可采性与权利告知程序（Miranda rights 适用条件）须按剧情年代与州份复核。



============================================================
# AI 漫剧与竖屏短剧职业可视化矩阵

- **适用范围**：AI 漫剧分镜、竖屏短剧脚本与图片/视频提示词策划（**注意：本库只生成剧本/分镜/提示词，不执行实际视频渲染**）
- **何时读**：把急诊、刑侦、律政、实验室、修仙工坊等专业工作流程改写成漫剧镜头时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：配合 [screen-and-props.md](../references/creative-knowledge/sources/media/screen-and-props.md) 与 [../../../../references/script-format.md](../references/script-format.md)

## 一、六行漫剧转化表（禁止写成知识讲座）

| 资料信息 | 漫剧 / 分镜转化方式 |
| --- | --- |
| 职业工具 | 外形特写、握持动作、摆放位置、使用前后的状态变化（如满格/归零、封条完整/拆开） |
| 工作流程 | 3–5 镜动作顺序、物品交接手部特写、屏幕/表单/仪器变化 |
| 专业术语 | 只放短对白、屏幕字或 1 行简短贴片字；删除大段旁白解释 |
| 制度限制 | 刷卡失败红灯、等待签字栏空白、玻璃门隔开内外、被退回的单据 |
| 专业风险 | 蜂鸣、色温变化、异常读数、角色下意识戴好防护或退后半步的反应 |
| 环境细节 | 制服细节、工作台杂物、墙面标识、顶灯冷暖、走廊纵深与噪声层次 |

## 二、急诊场景示例（非教学讲座）

- **差写法**（旁白念科普）：画外音解释预检分诊四级标准和急诊绿色通道流程。
- **好分镜**：
  1. 近景：护士扫腕带，分诊台屏幕跳出计时框与待复核红标。
  2. 手部特写：急诊医生接过交接单，指尖压在“送检时间”空白栏，抬头看门口推车。
  3. 短对白（医生）：“交接条没时间。先别签收。”
  4. 卡点：门外冷链箱上的温度记录纸，折角处还挂着没干的霜。

> 提醒：AI 漫剧提示词涉及制服、徽章、真实医院或机关标识时，请避免冒充具体真实机构；医疗操作画面止于非操作性叙事表达。



============================================================
# 剧本与小说场景的可见道具与空间转化

- **适用范围**：小说细节、影视剧本、竖屏短剧的职业现场可视化
- **何时读**：专业设定写出来像说明书、想把术语藏进动作和环境道具里时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：配合仓库 [../../../../references/script-format.md](../references/script-format.md) 与 [../../../../references/detail-ledger.md](../references/detail-ledger.md)

## 一、把“抽象专业”换成镜头能拍到的四类信息

| 抽象信息 | 转为可见画面/动作 |
| --- | --- |
| 岗位权限 | 谁刷得开门禁、谁的平板弹红框“需上级复核”、谁只能把单子递过窗口等签字 |
| 工作流程 | 交接时的复述、核对条码/编号、戴摘手套的顺序、计时器倒数 |
| 职业风险 | 警报指示灯、异常读数停顿、先撤离还是先封存的肌肉反应 |
| 专业水平 | 不是背定义，而是“一眼扫过单子就指着右下角那栏问是谁改的” |

## 二、克制原则

每场戏挑 1 件核心道具 + 1 个权限动作即可；道具若同时承担悬疑线索，同步登记首次出现、表义、真义与回收章。



============================================================
# 暗黑/灰度风格 + 双版本输出（Dark Style）

> 和 `warm-realism.md`（温暖）相对的另一极：**暗黑、灰度、极端**。
> 也定义"爽文版 / 高级暗黑版"**双版本输出**。供 `expand` / `draft` / `spark` 调用。

---

## 一、暗黑/灰度风格要点

- **情绪极端**：恨、执念、疯、孤注一掷——敢写到顶，不和稀泥。
- **人物复杂/灰色**：没有纯好纯坏；主角也可能自私、狠、有隐秘欲望（呼应 `human-texture.md` 的"私货感/不理性"）。
- **事件更黑暗**：背叛、复仇、算计、人性崩塌；后果真实、有代价。
- **逻辑留空**：不把一切解释干净，留冷感和余味（次要线不闭环，主线坑仍回收）。
- **黑暗/开放结局**：可不圆满，可反转到底，可留一刀。
- **张力靠克制**：越黑的内容越要冷静地写，不嘶吼、不渲染，更瘆人。

> 注意红线：暗黑 ≠ 三观崩坏/违规。极端的是情绪和命运，不是价值观导向；平台审核红线仍守（违法犯罪不美化、不渲染）。

---

## 二、爽文版 vs 高级暗黑版（双版本）

| 维度 | 爽文版 | 高级暗黑版 |
|---|---|---|
| 情绪 | 偏高、解气、明确 | 极端、压抑、灰色 |
| 人物 | 冲突适中、立场清晰 | 复杂、灰度、有隐秘动机 |
| 反转 | 明确、爽快 | 黑暗、意外、留刀 |
| 逻辑 | 基本闭环 | 故意留空、冷感 |
| 结局 | 高光/圆满 | 开放/黑暗/反转 |
| 适合 | 番茄/下沉/追读 | 知乎盐选/进阶/重口读者 |

---

## 三、双版本输出怎么做
当用户要"两个版本"时：
1. 先写**爽文版**：强化主角高光、爽点、明确反转，情绪偏高。
2. 再写**暗黑版**：同一核心故事，情绪推到极端、人物加灰度、事件更黑、逻辑留空、结局可黑。
3. **各自标注版本名**，保持原人物/故事核心，字数按要求（短篇常 20000–30000，也可更短，见 `manuscript-format.md`）。

> 不要求时默认单版本；用户说"给我爽文版和暗黑版两稿"才出两版。

---

## 四、和句式/人味配合
暗黑版尤其要：句式长短不均、留停顿（`sentence-rhythm.md`）+ 非理性/不闭环/私货（`human-texture.md`）——冷、断、狠，才是"高级暗黑"而非"中二黑暗"。

---

## 相关
- 温暖那一极 → `warm-realism.md`、`skills/warmth`
- 句式节奏 → `sentence-rhythm.md`　人味/失控 → `human-texture.md`
- 成稿/导出 → `skills/expand`、`skills/draft`



============================================================
# 看不见对方底牌的排练

分别写两张私页，公开页只留双方可观察的动作。甲愿保住饭店招牌却缺现金，乙想留下老员工但误以为甲只认高价。乙先加价，甲迟疑。若乙知道招牌的意义，他会把哪一条非金钱条件写进合同？

第二遍交换谈判顺序。检查哪条消息真正改变决定、误判何时有机会修正、哪种选择虽吃亏却符合人物。



============================================================
# 细节的两次阅读

首次把动作嵌进手头的事，复现时只变一处。第 2 章她用左手把汤碗推远，表面怕烫。第 5 章她也用左手去接冰饮。若第 7 章才揭开右手的伤，第 3 章就别让她用右手提重物，除非先写出代价。回收后可停止重复。

区分生活细节与承诺。写巷口豆浆的味道可以只为安放人物，不进伏笔表。



============================================================
# 台词与对话库（Dialogue Library）

> 对话是"AI 味"最大的重灾区，也是网文名场面的核心。本库供 `dialogue` / `expand` / `deslop` 调用。

---

## 一、AI 对话腔的病（先认清）

| 病症 | AI 写法 | 问题 |
|---|---|---|
| **太书面** | "我对此感到十分愤怒。" | 没人这么说话 |
| **太完整** | 每句主谓宾齐全、逻辑严密 | 真人说话有省略、有停顿、会打断 |
| **没潜台词** | 心里想啥嘴上说啥 | 没有言外之意，无张力 |
| **人人一个腔** | 主角反派配角说话一个味 | 角色没声音、分不清谁说的 |
| **解释过度** | 对话里塞设定、复述已知信息 | 假、出戏、像在念说明书 |
| **情绪靠形容词** | "他愤怒地吼道" | 该靠台词本身和动作，不靠副词 |

**一句话**：AI 对话像"书面陈述"，网文对话要像"真人在交锋"。

---

## 二、好台词 5 原则

1. **口语化**：短句、省略、有语气词，敢不完整。"就这？"胜过"原来你的实力也不过如此。"
2. **有潜台词**：话里有话，言外之意 > 字面意思。
3. **符合人设声音**：每个角色有自己的说话方式（用词/句长/口头禅/温度）。
4. **留白**：不把话说尽，不把情绪解释完，让读者自己品。
5. **推进或交锋**：每句对话要么推进剧情、要么暴露性格、要么制造张力，不闲聊。

---

## 三、台词类型库（按场景取用）

### 打脸 / 反击台词（男频女频通用）
- 轻蔑反问："就这？" "你也配？" "说完了？"
- 淡定碾压："我尽力了，没想到还是一拳。"
- 反向羞辱："你说得对，所以你输了。"
- 要点：**越短越狠**，配围观反应（调 `xiushi-ci.md`）。

### 装13 / 强者台词
- 不解释、不辩白，越淡越唬人："随便。" "无所谓，反正你们也拦不住。"
- 反差落差：平静说出炸裂信息。
- 忌：长篇大论解释自己多强（一解释就 low）。

### 反派台词（要压迫感）
- 文雅的威胁最瘆人："别紧张，我只是想看看你绝望的样子。"
- 不动声色的掌控："你以为你在选择？"

### 女频情感台词
- 虐：克制比嘶吼更虐。"你走吧。"（不说舍不得，更舍不得）
- 甜：偏爱藏在细节。"别人不行，你可以。"
- 拉扯：欲说还休、口是心非。

### 日常 / 插科打诨
- 调节节奏，体现关系亲疏，用得好增加角色魅力。

---

## 四、金句设计（可截图传播的台词）

好金句 = **短 + 狠 + 反差/哲理**，读者会截图发评论区。
- 公式：日常词 + 颠覆性断言。"成年人的崩溃，都是静音模式。"
- 网文场景金句：在爽点峰值甩一句立 flag 或定调的话。
- 别硬凑：金句一章一两句就够，多了显做作。

---

## 五、人物声音区分（让读者不看名字也知道谁在说）

给每个主要角色定 3 个说话特征：
- **句长**：急性子短句蹦，沉稳的长句缓。
- **用词**：粗人用糙词，书生用文词，反派用冷词。
- **口头禅 / 温度**：有人爱反问，有人爱沉默，有人嘴贱。

写对话前先想：这句话，**只有这个角色会这么说**吗？

---

## 六、去 AI 对话腔技巧（改稿用）
- 删掉对话里的"复述已知信息"和"念设定"。
- 把"主谓宾完整长句"打碎成口语短句、加省略和停顿。
- 把"愤怒地说/开心地说"删掉，改用台词本身+一个动作。
- 给不同角色换不同句式，消除"一个腔"。
- 加潜台词：让角色说"反话/半句话/答非所问"。

---

## 相关
- 台词技能 → `skills/dialogue`
- 爽点桥段(打脸四拍) → `skills/shuangdian`　修饰词/围观反应 → `references/xiushi-ci.md`
- 整体去 AI 味 → `skills/deslop`



============================================================
# 英文类型档案

以下是可调的创作档案。平台栏只给可核查的发行方向，不判断市场份额或合规。括号中的英语例句为原创。场景可组合两档，按作者的样稿调整。

本档案属于编辑经验，作者可覆盖。参考 Grok Bot 海外创作研究的可观察线索：把修炼规则放进选择与代价，让称谓表达亲疏和权力，章尾用本类型所需的关系变化、证据或能力瓶颈推进。翻译稿保持揭示顺序；只有改编模式才考虑把长段制度说明移到后续场景。

| 类型 | 读者期待与视角 | 节奏、情绪与对白 | 章节推进 | 语境与常见模板问题 | 可选发行方向 | 示例与反例 |
|---|---|---|---|---|---|---|
| Contemporary Romance | 在可辨认的日常中相信两个人的选择；近距单视角或双视角 | 日常细节、轻松接话、间接试探，允许安静段落 | 一次相处改变期待或责任 | 保留阶层与工作语域，别给所有角色同一种俏皮话 | Wattpad、Inkitt、KDP | “I saved you a seat.” 胜过突然宣告命中注定 |
| Dark Romance | 危险与吸引并存，有角色能动性；可用带偏见的近距视角 | 张力可慢升，控制与脆弱在动作中出现；对白可以互相误读 | 让选择改变权力或信任代价 | 区分人物借口与叙事评价；别用恐惧替代同意 | 内容尺度以目标平台为准 | “The door stays open,” she said. 胜过用“she wanted it”代替选择 |
| Slow Burn Romance | 情感回报靠累积；近距视角让读者看到误读与改变 | 重复场景要有差异；小动作和半句回应胜过同一段心跳 | 每章改变关系中一个可观察变量 | 不机械拖延；能一句话化解的误会须有可信的沉默成本 | Wattpad、Inkitt、KDP | He started buying two tickets. 胜过每章复述两人没表白 |
| Romantic Suspense | 危险与关系互相改变；可双视角但明确知情边界 | 张弛交替；危险时对白务实，余波时给脆弱留空间 | 线索改变信任，信任影响下一步行动 | 核查职业术语和制度；别把感情当探案奖励 | 连载或完本，按平台核查 | “Take my keys. I’ll keep the phone.” 胜过让调查在告白时无故暂停 |
| Psychological Thriller | 公平线索和认知错位；近距不可靠视角可用 | 平静可持续，动机从矛盾行为露出；对白避免讲解反转 | 让旧信息获得新解释 | 别用心理诊断充当动机，也别在揭晓时才新增决定性事实 | 完本或悬疑连载 | The kettle was still warm. I had unplugged it on Tuesday. 胜过段尾反复预告不祥 |
| Fantasy Romance | 关系弧和奇幻选择互相制约；单／双近距 | 世界规则嵌入行动；正式与私下的语气要有落差 | 一次感情选择引出规则代价，或反过来 | 不用泛古英语代替制度；勿临时发明解除代价的魔法 | 连载或 KDP，按完本计划 | “If I name you here, the oath holds in both courts.” 胜过先讲两页背景 |
| LitRPG | 数值有可见收益与取舍；近距视角让信息服务决策 | 系统提示可短，战后复盘放慢；队员声音各异 | 一次资源投入换一个变化，数值与伤势持续 | 术语统一；避免每段播报状态、升级无成本 | Royal Road；也可计划完本发行 | He spent his last point on balance, not damage. 胜过抄整页面板 |
| Progression Fantasy | 能力经学习或试错增长；近距可呈现错误与理解 | 练习、检验和失败交错；对白围绕问题与反馈 | 本章展示一次看得见的进步或新瓶颈 | 训练有门槛，避免师父凭空给万能解 | Royal Road；也可计划完本发行 | She could hold the flame, but only while standing still. 胜过无条件突破 |
| Urban Fantasy | 熟悉城市与隐秘规则碰撞；跟着角色的行动路径 | 白天语域与秘密场所的语域不同；留出生活摩擦 | 超自然规则改变具体的城市行动 | 核对交通、地理与机构，避免旅游指南式布景 | 连载或完本，按平台核查 | The ghost could board only at stops the city had removed. 胜过只把城市换成大都会 |
| Mystery / Suspense | 让读者能复盘证据；按侦查者可知范围叙述 | 物证与口供交替；让证人有自己的理由，不做说明书 | 本章回答一个问题或使原假设失效 | 时刻、位置、证物链需可核对；不靠藏关键视角作弊 | Royal Road、Tapas 或完本发行，投稿前核查 | The duplicate receipt used tomorrow’s date. 胜过“凶手就在我们中间”反复空转 |

## 两段英文原创示例

**Slow Burn Romance，双视角作品里的单视角片段**

Mara found a second mug beside the boiler. The chipped one was hers. The other had a pencilled line at the height she usually poured the milk.

“You don’t drink tea,” she said.

“No.” Dev went back to tightening the hinge. “But you do, on Thursdays.”

She could have told him Thursday was the only night her daughter slept at her ex’s. She picked up the mug instead. Next Thursday, she thought, she would bring biscuits.

这里用一次被记住的习惯推进关系，留白让读者自行判断其分量。

**Progression Fantasy，近距单视角**

The bell rang at the end of the bridge. Nessa let go of the heat. Her left boot landed on stone; the right went through the ice up to her ankle.

“You got farther,” Iven called.

She had. She’d also wasted half the charge making the flame big enough for him to see. She pulled off the wet boot, set it beside the first marker, and tried the bridge barefoot. This time the flame fit inside her fist.

这里用失败、原因和可复验的下一次尝试推进能力，没跳过练习代价。




============================================================
# 英文小说写作准则

先读作者目标、主类型、视角、英语变体与作品样段，再选择 [类型档案](../references/english-genre-profiles.md)。句长和段落随叙述距离、节奏及人物声线变化；章尾可以靠决定、关系变化、承诺或未解决的问题推进。移动端分段是可读性选择。

中文作者可以用中文定剧情和情绪，英文正文用角色会说的表达。具体检查生硬搭配、重复称呼、长串抽象情绪、自我解释和语域漂移。场景里的信息用能承载它的动作、对白或内心来给；背景转接或时间跨度也可直接概述。

英文原创、文化改编与忠实翻译分别走 `original`、`adapt`、`translate`。保留中国背景时可以保留名字、称谓和文化习惯，按读者需求在叙事里补足含义。使用 [改编表和双语档案](../references/bilingual-adaptation.md) 跟踪已确认决定。英文校订用 `native-edit`。查投稿去 [海外平台档案](../references/overseas-platforms.md)，政策和类型经验分开。




============================================================
# 可复核主张单

摘录 → 标说话人 → 拆对象、地区、时间、数值、单位 → 直接证据 → 第二解释 → 最窄改法。把“曾经发生”“当时合法”“行业常见”拆成三个问题。查不到制度文本时，改写成当事人经验也需作者同意。

算例。地图标六厘米，比例尺一比一万，对应六百米直线距离。不能据此断定步行距离正好六百米。保留地图版本与桥是否通行两项待核。



============================================================
# 同人文合规指南（Fan-fiction Compliance）

> 同人是热门赛道，但**版权红线**踩不得。本库供 `fanfic` 创作与版权检测技能调用。
> ⚠️ 免责：以下为创作实务经验，**非法律意见**；商用变现前请咨询专业人士或取得 IP 方书面授权。

---

## 一、版权法律红线（重中之重）

1. **商用避雷**：没有 IP 方**书面授权**，任何平台都**不能签约变现、不能收费**。一旦盈利，易被原作方起诉（参考江南《此间的少年》侵金庸案）。
2. **公版 IP 优先**（最安全）：作者去世超 50 年、版权进入公有领域的作品可自由二创——**西游记、三国演义、红楼梦、水浒传、封神演义、聊斋**等。
3. **安全改写技巧**（降低侵权风险）：
   - 原作角色 **≤ 3 人**，且大幅改写人设/身世/世界观
   - **完全抛弃原作主线**，只借用名字，故事 100% 原创
   - 不照搬原著标志性桥段、设定体系

---

## 二、分平台同人放行规则

| 平台 | 同人政策 | 能否变现 |
|---|---|---|
| **晋江** | ✅ 专属同人分区，授权 IP / 原创衍生可签约 | **国内唯一合法变现** |
| **番茄** | ❌ 商用同人全封禁 | 免费发文也有下架风险 |
| **UC** | ❌ 基本不接收 IP 同人 | 仅原创过审 |
| **知乎盐选** | ❌ 不允许版权 IP 同人签约 | 同人只能发专栏无稿费 |
| **海外 Claude / Webnovel 端** | 海外 IP 同人法律较宽松 | **蓝海**：海外华人写影视/网文同人 |

### 晋江同人硬性规则（唯一合法区，务必记牢）
- 引用原著原文 **≤ 全文的 1/10**
- 单篇引用原文**不超过 3000 字**
- **不能照搬原著剧情，必须原创主线**
- 超量 = 违规锁文

---

## 三、内容审核红线（全平台统一）

- 严禁 **OOC 过度抹黑**原作角色、毁原著核心人设
- 禁止未成年人早恋、色情改编
- 禁止歪曲原作世界观、三观不正

---

## 四、海外同人蓝海（你的目标市场）

- 海外对同人创作（fan-fiction）法律环境相对宽松，欧美有成熟同人文化（AO3 等）。
- 海外华人写**影视/动漫/网文同人**用 Claude 创作，是本插件的差异化场景之一。
- 即便如此，**商用仍建议走授权或公版**，避免跨境维权风险。

---

## 五、同人创作的"安全度"自检

| 检查项 | 安全 | 风险 |
|---|---|---|
| IP 版权状态 | 公版（>50 年） | 在版受保护 IP |
| 是否变现 | 免费/晋江授权区 | 受保护 IP 收费 |
| 借用角色数 | ≤3 且大改 | 大量照搬 |
| 主线 | 100% 原创 | 复述原著剧情 |
| 原文引用 | 晋江≤1/10 且≤3000字 | 超量引用 |
| 人设处理 | 合理改写 | 恶意 OOC 抹黑 |

---

## 相关
- 同人创作与版权检测 → `skills/fanfic`
- 平台政策详情 → `platform-profiles.md`



============================================================
# 全品类题材库（Genre Library）

> 网文题材谱系。供 `idea` / `outline` / `spark` / `trends` 选型时调用。
> 用法：技能可带题材参数，如 `/webnovel:idea 犯罪心理探案`、`/webnovel:outline 系统都市`。
> 每个题材标注主力**频道**与适配**平台**（详见 `platform-profiles.md`）。

---

## 一、悬疑 · 探案 · 推理（含心理学向）

### 1. 本格推理
诡计作案、密室杀人、不在场证明、连环凶案，重线索/物证/逻辑解谜。
- 细分：密室推理、暴风雪山庄、连环预告杀人、暗号密码破案

### 2. 社会派探案
案件映射现实矛盾（原生家庭/贫富/职场黑暗），案件只是载体。
- 细分：扫黑刑侦、失踪人口、陈年积案、家暴衍生命案

### 3. 刑侦纪实（公安体制）
一线刑警/法医/痕检/禁毒/网安/重案组，依托真实办案流程。
- 细分：法医探案、卧底刑侦、跨省追凶、缉毒大案

### 4. 心理向悬疑（犯罪心理学/变态心理学）
1. **犯罪心理学**：连环杀手心理侧写、反社会人格、偏执型罪犯、动机溯源
2. **变态心理**：人格分裂、病态占有欲、创伤后应激作案、童年阴影连环行凶、控制型罪犯
3. **心理博弈**：警匪心理对战、囚徒博弈、催眠犯罪、精神病伪装脱罪
- 细分：心理侧写师、犯罪心理顾问、微表情破案、精神病院秘案

### 5. 悬疑小众
无限流悬疑、孤岛悬疑、民俗怪谈推理、阴间判官破案、穿越古代断案（古风刑探）

> 频道：男频为主（知乎盐选女频也吃悬疑脑洞）｜平台：知乎盐选短篇 / 番茄 / 起点

---

## 二、都市（男频主力 + 现实向）

### 男频都市
1. 都市神医：祖传医术、针灸、妙手医权贵
2. 都市战神/退役兵王：隐龙回归、落地都市复仇护亲
3. 赘婿逆袭：隐忍上门女婿、隐藏豪门、后期打脸势利亲戚
4. 都市鉴宝：古玩捡漏、赌石、古董修复、寻宝
5. 商业重生：重生 90/00 年代、创业炒股、地产互联网、白手起家首富
6. 异能都市：透视、控火控水、自愈、动植物沟通
7. 市井生活：摆摊、开小店、乡村进城创业、小人物逆袭

### 现实都市（知乎盐选爆款）
职场内卷、房产纠纷、原生家庭、婆媳矛盾、婚恋背叛、反 PUA、律师行业文
> 想写温暖治愈、有现实意义但不狗血不鸡汤的 → 用 `warmth` 技能 + `warm-realism.md`。

> 频道：男频/现实向通吃｜平台：番茄/起点（男频）、知乎盐选/UC（现实向）

---

## 三、系统流（网文最大类目，几十种系统）

> 系统 = 开局绑定，完成任务领奖励，是番茄/起点顶流模板（机制详见 `goldfinger-types.md`）。

1. **职业系统**：神医/法医/刑警/神厨/鉴宝/汽修/教师/律师 系统
2. **赚钱经商系统**：首富养成/地摊暴富/牧场庄园/连锁开店/股市神投
3. **修仙玄幻系统**：签到修仙/挂机修炼/打怪爆装备/宗门宗主
4. **生活休闲系统**：美食探店/宠物培育/绿植/钓鱼封神
5. **特殊脑洞系统**：反派作死/被吐槽变强/好人福报/捡垃圾暴富/情绪收割
6. **穿书系统**：炮灰保命/反派逆袭/男主替身/修正剧情

> 频道：男频核心（女频多用穿书系统）｜平台：番茄/起点

---

## 四、玄幻 / 仙侠 / 奇幻

1. **古典修仙**：炼气→筑基→金丹→元婴 升级流、宗门争斗、灵根异变、秘境寻宝
2. **洪荒神话**：盘古、巫妖、封神、上古神兽、人族崛起
3. **西幻奇幻**：魔法师、骑士、龙族、地下城冒险、精灵矮人异世界
4. **修真种田**：灵田种仙草、养灵宠、小宗门安稳发育

> 频道：男频核心｜平台：起点/番茄/Webnovel（出海最吃香）

---

## 五、女频专项（晋江 + 番茄女频）

1. **现言**：霸总甜宠、先婚后爱、追妻火葬场、破镜重圆、娱乐圈顶流
2. **古言**：宅斗宫斗、侯门庶女、王妃逆袭、帝王独宠
3. **穿书**：穿成恶毒女配、炮灰自救、原书女主对线
4. **年代文**：六零/七零/八零、下乡知青、养家致富、重生囤货
5. **纯爱（晋江）**：强强、师徒、破镜、末世基建、古代官场耽美

> 频道：女频｜平台：晋江（精品）、番茄（下沉甜宠/虐恋）

---

## 六、历史 / 古代 / 架空（重点补全）

> 你特别问到的"中国古代、架空历史"，这里单列补全。

1. **历史穿越**：唐宋明清穿越做官、造兵器搞工业、辅佐帝王、改写历史走向
2. **架空历史**：虚构王朝/架空背景的权谋争霸、开国争霸、登基流（不绑定真实朝代，规避考据与审核）
3. **古代种田经营**：穿成古代小农，开荒种地、养殖、开店发家、古代美食/商业
4. **古代宅斗宫斗**（女频）：庶女逆袭、后宫争宠、世家联姻博弈
5. **古风权谋/朝堂**：文官武将、党争、变法、边关战事
6. **古代探案**（古风刑探）：仵作验尸、县令断案、江湖悬案
7. **古典仙侠/武侠**：江湖门派、快意恩仇、侠之大者

> 频道：男频（争霸/权谋/历史）、女频（宅斗/宫斗/古言）｜平台：起点/晋江/番茄

---

## 七、灵异 / 惊悚 / 民俗

1. **民俗灵异**：东北出马、阴阳先生、风水先生、坟地怪事、乡村诡异
2. **阴间题材**：阴间公务员、摆渡亡魂、地府开店、收鬼契约
3. **恐怖无限流**：惊悚副本、密室闯关、怪谈规则、诡异旅馆、规则怪谈

> 频道：男频为主｜平台：番茄/UC（民俗）、起点（无限流）

---

## 八、年代 / 乡土 / 种田

1. **古代种田**：穿成古代小农，开荒、养殖、开店发家（见第六类）
2. **现代乡村**：返乡创业、果园、养殖、带全村致富
3. **重生年代**：70/80 年代囤粮囤货、避灾、改善家人命运

> 频道：男频（乡土战神/种田）、女频（年代养家）｜平台：UC/番茄

---

## 九、小众 / 增量题材

1. **末世求生**：丧尸末世、天灾极寒、囤货避难、基地建设
2. **星际科幻**：星际战舰、挖矿、外星文明、星际帝国
3. **游戏竞技**：电竞、虚拟网游、全息游戏
4. **同人衍生**：影视/动漫/小说 IP/综艺同人（**务必看合规** → `fanfic-guide.md`）

> 频道：男频为主（女频有星际/末世种田、电竞甜宠）｜平台：起点/番茄/晋江

---

## 选型三问
1. **频道**？男频/女频 → `channel-guide.md`
2. **平台**？决定题材偏好和节奏 → `platform-profiles.md`
3. **当下还火不火**？→ 用 `trends` 联网核对，别追到尾部红海

## 相关
- 套路元素 [trope-library.md](../references/trope-library.md)　金手指 [goldfinger-types.md](../references/goldfinger-types.md)
- 同人合规 [fanfic-guide.md](../references/fanfic-guide.md)



============================================================
# 金手指流派库（Golden Finger Types）

> 金手指（外挂）是男频网文的发动机，也是区分"爽文"与"流水账"的关键。
> 一个好的金手指 = **明确的获取门槛 + 清晰的成长曲线 + 与主线绑定的代价**。
> 本库供 `goldfinger` / `idea` / `outline` 技能调用。

---

## 一、主流金手指流派

| 流派 | 机制 | 爽点来源 | 代表 | 风险 |
|---|---|---|---|---|
| **系统流** | 任务发布 + 数值奖励 | 确定性反馈、升级闭环 | 番茄爆款主力 | 易写成任务流水账 |
| **签到流** | 每日/地点签到领奖 | 零成本白嫖、复利滚雪球 | 《我在地球当神明》类 | 前期爽后期乏力 |
| **空间流** | 随身世界/灵田/商城 | 资源囤积、乱世安全感 | 种田、末世、女频通用 | 节奏易拖沓 |
| **模拟器流** | 推演人生/预演结果 | 信息差、试错无代价 | 《大奉打更人》模拟器 | 逻辑要自洽 |
| **词条流** | 给万物附加属性词条 | 组合 build 的策略爽 | 近年新兴 | 数值要平衡 |
| **复制/吞噬流** | 复制他人天赋/吞噬变强 | 无限叠加的成长感 | 《天赋复制》类 | 易破坏世界平衡 |
| **重生/先知流** | 携带未来信息重来 | 降维打击、弥补遗憾 | 都市、商战、玄幻 | 蝴蝶效应要处理 |
| **召唤流** | 召唤名将/英灵作战 | 名场面 + 卡牌收集 | 历史、玄幻 | 易沦为抽卡 |
| **赘婿/扮猪流** | 隐藏实力/身份 | 扮猪吃老虎、打脸 | 都市无敌文 | 装太久读者烦 |
| **无限流** | 闯关副本/恐怖游戏 | 智斗 + 求生 + 团队 | 《无限恐怖》后裔 | 设定门槛高 |

---

## 二、金手指设计四要素

1. **获取门槛**：怎么得到的？越独特越好，别"路边捡到"。绑定主角性格/遭遇更佳。
2. **成长曲线**：从弱到强的台阶要清晰，每一阶解锁新玩法，避免一步到位。
3. **使用代价**：无代价的外挂=无聊。设定冷却/反噬/资源消耗/道德取舍，制造张力。
4. **主线绑定**：金手指的来源/进化要和主线大谜团挂钩（谁给的？为什么是我？），后期才有戏。

---

## 三、金手指与节奏

- **上线时机**：番茄类第 1 章上线；起点类最晚不超过第 3 章。
- **首次爽点**：金手指上线后 1–2 章内必须用它解决一个具体困境（小试牛刀）。
- **防烂尾**：给金手指设"成长上限的悬念"，否则主角无敌后无戏可写。

---

## 四、避坑清单

- ❌ 金手指万能无代价 → 失去紧张感
- ❌ 获取方式随意（路上捡个戒指） → 读者无代入
- ❌ 升级全靠金手指、主角无主观能动 → 主角变工具人
- ❌ 与世界观脱节 → 设定割裂
- ✅ 金手指是放大器，放大的是**主角的选择和努力**

---

## 相关
- 女频较少用硬金手指，多用"身份/系统/重生"软外挂，见 [channel-guide.md](../references/channel-guide.md)
- 金手指带来的爽点元素见 [trope-library.md](../references/trope-library.md)



============================================================
# 钩子库（Hook Library）

> 网文的命脉是**留人**。读者在前 3 句、每章结尾、每个付费节点都在做"继续/退出"的决定。
> 本库收录可复用的钩子结构与实战范例，供 `hook` / `expand` / `idea` 技能调用。

---

## 一、开篇钩（黄金第一段）

网文开篇 = 在 3 句话内制造一个**信息差 + 危机/反差**，让读者必须往下看才能消解。

### 1.1 七种高转化开篇结构

| 结构 | 公式 | 适用 |
|---|---|---|
| **悬置危机** | 主角已身处绝境，但原因/出路未知 | 通用 |
| **身份反差** | "不过是个废物/穿越女/赘婿，却……" | 男频逆袭、女频宅斗 |
| **结局倒挂** | "等我醒来，剧情已经大结局很久了" | 穿书、无限流 |
| **替身/挡刀** | 主角替别人承受了命运的一击 | 女频、悲剧反转 |
| **金手指激活** | 第一句就给系统/外挂上线 | 男频爽文、番茄 |
| **日常爆破** | 平静日常被一条消息/一个电话击碎 | 都市、悬疑 |
| **反派开局** | 以反派/恶役视角开场，命运将倾 | 快穿、反派文 |

### 1.2 实战范例（女频·爽点开头）

> 以下范例来自作者素材库，体现"一句话立危机/立反差"的女频开篇手感。

1. **身份反差 + 实力悬殊**
   > “不过是一个穿越女，怎么斗得过世家贵族培养了十几年的闺秀。” ——《碎京华》
   - 钩点：弱势方 vs 庞然大物，读者想看她怎么翻盘。

2. **危机置顶 + 决绝姿态**
   > “我把圣上赐我的白绫挂断了。” ——《新政》
   - 钩点：赐死=死局，但"挂断"=反抗，一句话立人设立冲突。

3. **结局倒挂 + 信息差**
   > “穿越后我隐世了十年，才发现剧情已经大结局很久了。” ——《穿越后我成了男主的水母》
   - 钩点：主角错过全部主线，读者好奇"那现在怎么办"。

4. **挡刀 + 命运反转**
   > “反派即将下场，而我却刚好穿来替他挡了一击。” ——《我为反派挡刀后》
   - 钩点：替反派挡刀=违背常理的选择，制造关系张力。

5. **替身逆位**
   > “替身文完美结局后，正主回来了。” ——《流景》
   - 钩点：本该退场的替身成了主角，颠覆套路预期。

6. **日常爆破 + 巧合钩**
   > “当被校园恶霸逼到墙角，我给网恋对象发了最后一条消息，结果恶霸的手机响了。” ——《不是月亮》
   - 钩点：网恋对象=恶霸本人，巧合制造强烈反转预期。

### 1.3 实战范例（男频·爽点开头）

> 男频开篇核心：**屈辱/危机 + 金手指或实力反差**，3 句内立"逆袭预期"。下面按男频主要类型各给范例。

**玄幻/修真**
1. **实力倒挂（扮猪吃老虎）**
   > “全宗门都以为我是个炼气期废物，没人知道我随手画的符能轰平一座山。”
   - 钩点：废物身份 vs 隐藏实力，等着看打脸。
2. **越级危机**
   > “筑基期的我，被丢进了只有金丹真人才能活着出来的秘境。”
   - 钩点：必死困局 + "他凭什么能活"的悬念。

**都市**
3. **金手指激活 + 屈辱现状**
   > “老婆给别人当备胎的第七年，我的签到系统终于醒了。”
   - 钩点：屈辱触底 + 外挂上线 = 逆袭预期拉满。
4. **赘婿/扮猪开局**
   > “岳母把离婚协议拍在桌上时，没人知道这座城市一半的产业都姓我的姓。”
   - 钩点：被看扁的赘婿=隐藏巨佬，打脸预期。

**系统/签到（番茄主力）**
5. **第一章上外挂**
   > “叮——宿主签到失败，因为你穷得连个能签到的地方都没有。系统沉默了。”
   - 钩点：系统第一句就上线 + 反差幽默，番茄最爱。

**历史/末世**
6. **悬置危机 + 谜团**
   > “我睁眼时，正躺在自己的葬礼上，而棺材盖正在合拢。”
   - 钩点：活人参加自己葬礼，生死危机 + 重生/穿越谜团。

> 男频套路池（升级/打脸/越级/系统/扮猪）见 [trope-library.md](../references/trope-library.md)；金手指流派见 [goldfinger-types.md](../references/goldfinger-types.md)；男频用词偏"猛/爽/燃"的强化词与围观反应，见 [xiushi-ci.md](../references/xiushi-ci.md)。

---

## 二、章尾钩（断章艺术）

每章结尾必须留一个"未完成"，读者才会点下一章。**严禁在情绪最高点收尾**——要在"即将揭晓/即将爆发"处断。

### 2.1 八种章尾钩

| 类型 | 手法 | 例 |
|---|---|---|
| **悬念钩** | 抛出谜题不解答 | "门开了，站在门口的人让她血液瞬间冻结——" |
| **危机钩** | 危险降临未化解 | "他扣动扳机的瞬间，主角才发现枪口对着的是自己母亲。" |
| **反转钩** | 真相即将颠覆 | "直到他翻开档案最后一页，才明白自己追查的凶手……就是自己。" |
| **打脸预告钩** | 嘲讽者即将翻车 | "众人哄笑时，主角只是淡淡抬手——下一秒，全场死寂。" |
| **关系钩** | 情感即将质变 | "她说'我们分手吧'，他却笑了：'你以为，你还走得掉？'" |
| **升级钩** | 实力/资源即将跃迁 | "系统提示音响起：'检测到宿主突破条件已满足。'" |
| **信息钩** | 关键情报半遮半掩 | "信封里只有一张照片，照片上的人，本该在三年前就死了。" |
| **倒计时钩** | 给出明确时限 | "距离碧落宗灭门，还有七天。" |

### 2.2 章尾钩铁律

- **一章一钩**：每章至少 1 个有效钩子，付费章节加倍。
- **钩在刀尖**：在动作/真相即将发生的**前一秒**断章，不要写完。
- **钩要兑现**：埋的钩必须在 1–3 章内回收，否则读者弃书。
- **大钩套小钩**：卷级大悬念（主线）下挂章级小悬念（支线），层层咬合。

---

## 三、付费节点钩（VIP 章 / 追读节点）

- **第 1 章**：3 句内立危机 + 立爽感预期。
- **第 3 章末（黄金三章收口）**：第一个小高潮 + 主线悬念落地，决定收藏。
- **入 V 前一章**：把最大悬念/最强爽点压到付费墙前一页，逼读者订阅。
- **每 10 万字**：一个卷级大爆点（打脸大佬/身份揭晓/势力翻盘）。

---

## 四、番茄黄金 300 字开头公式（免费流/短平快主力）

番茄/免费流开头 300 字定生死，公式：
```
开局低谷 + 强冲突 + 金手指 + 钩子
```
- **第一句**：直给困境（被弃/被追杀/被绿/病危/葬礼），不铺垫。
- **300 字内**：引爆冲突（打脸/背叛/生死危机）。
- **第一章末**：亮金手指（系统/重生/异能/祖传宝物）。
- **章尾**：留钩子（悬念/反转/新危机）。

**开头四禁忌**：❌ 慢热铺垫(写景/回忆/背景) ❌ 大段设定(世界观/等级) ❌ 多人扎堆(开篇≤3人) ❌ 长段落(手机阅读窒息)。

### 6 种万能开头模板（直接套）
1. **打脸逆袭**：被未婚夫当众甩耳光"你个废物配得上我？"我反手一巴掌："现在，你高攀不起。"
2. **重生复仇**：烧死前我看见丈夫搂着白月光笑。一睁眼，重回出嫁日——这次我要他们血债血偿。
3. **系统激活**：被逐出家族修为尽废，天降系统：【最强战神系统绑定】神级功法+千亿资产。
4. **穿书求生**：穿成虐文女配，原主刚被男主推下悬崖，我睁眼就见男主冰冷的脸："你又玩什么把戏？"
5. **危机悬念**：葬礼第三天，母亲把我拉进祠堂，指着族谱上我的名字——后面朱砂写着"已除籍"。
6. **情绪暴击**：产房门开，医生说"孩子保不住"，丈夫却把签字笔递给白月光："签了字，我们就结婚。"

---

## 五、五类追读钩子（贯穿全文拉好奇）

> 不止"信息差"，下面 5 类层层叠用，把读者好奇心拉满（女频追妻火葬场最常用）。

| 钩子类型 | 机制 | 示例 |
|---|---|---|
| **信息差钩** | 读者知真相、剧中人被蒙在鼓里 | "他不知道，没有下一次了——我的婚礼就在下周。" |
| **悬念钩** | 把期待拉满再瞬间反转 | 他以为婚礼是和自己，备好西装，兄弟却问"你和她的婚房怎么卖了？" |
| **情绪钩** | 角色态度/心境反差带共情 | 他把她的失落说成"小心眼"，她平静道"我累了，分手吧"。 |
| **对比钩** | 双标行为放大矛盾 | 对自己暧昧立刻澄清，对别人暧昧却放任；外人羞辱她，他不维护。 |
| **倒计时钩** | 明确时间节点制造紧张 | "十月二十八号，酒店订了，婚纱也选好了。" |

---

## 相关
- 套路元素见 [trope-library.md](../references/trope-library.md)
- 金手指上线节奏见 [goldfinger-types.md](../references/goldfinger-types.md)
- 不同平台的钩子密度要求见 [platform-profiles.md](../references/platform-profiles.md)



============================================================
# 人味 / 失控感库（Human Texture）

> 比表面"AI 腔"更深的一层。**"AI 味"的本质不是"是不是 AI 写的"，而是"缺少人类的失控感"。**
> 一句话判断：**AI 写得像"说明书"，人写得像"情绪记录"。**
> 供 `human` / `expand` / `review` / `character` 调用。与 `deslop` 互补：deslop 治表面文字，本库治深层结构。

---

## 一、别人说"像 AI"，其实在说这 5 种阅读感受

### 1. 情绪太"平均"
每个人都"合理反应"，没有特别极端的情绪爆点。
👉 读者感受："都在反应，但没一个真的在痛、在疯。"
→ 人写的情绪有**偏心、失控、偏执**。

### 2. 冲突太"干净"
AI 爱写：A 误会 B → B 解释 → 解决。
真实好看的是：A 误会 B → **B 不解释** → C 插刀 → 误会升级 → 滚成别的事件。
👉 AI 缺少"**越滚越脏**"的冲突链。

### 3. 句子太"平均顺滑"
每句都顺、都读得懂、没有长短变化、没有突然卡一下的语气。
人写作有断句、有情绪停顿、有不完整表达。
👉 "**太顺**"反而成了 AI 特征。

### 4. 人物太"正常"
动机合理、行为符合逻辑，但**不极端**。
爆款人物会"明知道错还做"、会自毁、会偏执、会赌。
👉 **人味来自"不理性"。**

### 5. 缺少"私货感"
AI 尽量中立；人写作有偏见、情绪判断、不公平的评价。
👉 **中立 = 没味道。**

---

## 二、加"人味"的 3 个具体手法（照着加）

### ✅ 1. 插入"非理性行为"
- 明知道会输还要赌
- 当场翻脸、不解释
- 突然做一个极端选择
> 让角色做一件"逻辑上不该做、但情绪上必须做"的事。

### ✅ 2. 加一句"情绪不完整表达"
- "他没说完那句话。"
- "她突然不想解释了。"
- "那一刻他其实有点后悔，但没停。"
> 不把情绪说圆，留一个没说出口的缺口。

### ✅ 3. 允许"逻辑不完全闭环"
- 有些事没解释清楚
- 有些关系没收干净
> 人写作最不像 AI 的地方：不是所有线都收得整整齐齐。

---

## 三、核心判断标准
- ❌ 像**说明书**：一切都解释、都合理、都闭环、都中立。
- ✅ 像**情绪记录**：有失控、有偏执、有省略、有没收的线、有作者的偏心。

改稿自检一句话：**这段读起来像说明书，还是像一个人在记录自己的情绪？**

---

## 四、注意（别过头，失控是点睛不是发疯）
- **点睛，不是通篇**：在关键处放 1–2 个失控点（情绪爆、非理性选择、不完整表达），不是每段都发疯。
- **不牺牲节奏**：番茄仍要爽、要钩；失控感是让爽更可信、人物更立得住，不是拖节奏。
- **不闭环 ≠ 烂尾**：主线大坑必须回收（见 `references/...`/伏笔追踪）；留白的是**次要的、情绪性的、关系性的**小东西。
- **私货有度**：偏见/不公平评价用在叙述者视角和人物身上，不是三观出问题。

---

## 相关
- 加人味技能 → `skills/human`
- 表面去 AI 味（修辞/标点/符号/重复）→ `skills/deslop`、`anti-ai-checklist.md`
- 情绪演出来 → `show-emotion.md`　爽点/情绪爆 → `trope-library.md`（虐点/打脸）
- 人物的偏执点 → `skills/character`



============================================================
# 会计 / accounting

**岗位参照**　会计核对账目，付款批准另查授权。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　凭证记录业务依据，对账是逐项比较记录。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　财务室收凭据→登记→对账→列差异。常见失误是把利润等同账户余额。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “钱呢？”“还在应收里。”
- “对上了吗？”“少一张回单。”
- “差多少？”“表头写的是万元。”

**数字复核**　元和万元差一万倍，期末余额与期间发生额分列。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 建筑 / architecture

**岗位参照**　建筑师协调设计，专项签审按辖区分工。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/architecture-and-engineering/architects.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　平面图表达水平布局，比例尺给图上与实际尺寸之比。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　设计室读任务书→画图→协调专业→修订。常见失误是把面积数当长度。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “门往哪开？”“看这张新图。”
- “有一米吗？”“这是缩印件。”
- “墙能挪？”“等结构那边回复。”

**数字复核**　一比一百的原尺寸图上一厘米对应一米，缩印后需重校。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 天文学 / astronomy

**岗位参照**　研究者解释观测，排期受观测设施限制。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/life-physical-and-social-science/physicists-and-astronomers.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　光年是距离单位，观测窗口是可收集数据的时段。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　观测室查排期→收数据→比较历次记录。常见失误是把光年写成等待时间。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “等了多久？”“整整一晚。”
- “没拍到？”“云没散。”
- “今晚再来？”“下次轮到我们是周五。”

**数字复核**　距离用光年，曝光时长用秒，注明观测时标。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 航空 / aviation

**岗位参照**　飞行员负责飞行相关职责，排班与放行权限另核。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/transportation-and-material-moving/airline-and-commercial-pilots.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　机组协作分担职责，航班计划是预定安排。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　简报室核对安排→机组沟通→任务后记录。常见失误是跨时区直接相减算航程。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “今天到？”“看目的地日期。”
- “换班了吗？”“名单刚更新。”
- “家里知道吗？”“我还没报平安。”

**数字复核**　当地时间与 UTC 分列，海里不等于公里。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 企业商业 / business

**岗位参照**　管理层分配资源，签字权限依授权。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/management/top-executives.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　预算是事前计划，交付指完成约定成果。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　会议室看预算→协调排期→指定责任人。常见失误是口头意向直接算回款。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “有订单了？”“只是询价。”
- “谁接？”“等仓库回话。”
- “今晚发？”“车只够一半。”

**数字复核**　分清件与箱、含税与未税、单价与总价。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 化学 / chemistry

**岗位参照**　研究人员分析数据，结论受方法与样本限制。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/life-physical-and-social-science/chemists-and-materials-scientists.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　样品是分析对象，测量不确定度描述结果的不确定程度。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　实验室登记→记录读数→复核→讨论。常见失误是一次读数证明普遍规律。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “为什么空着？”“那天没测。”
- “两份一样？”“编号不同。”
- “能发了？”“先看复核记录。”

**数字复核**　质量与浓度不同，数字精度与记录匹配。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 教育 / education

**岗位参照**　任课教师授课评估，学籍变更另核权限。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/education-training-and-library/high-school-teachers.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　教案安排教学活动，反馈说明学习差距。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　教室备课→示范→收作业→个别反馈。常见失误是靠一次测验给学生定性。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “哪步不懂？”“第二行。”
- “满分多少？”“这次是四十。”
- “下课找我？”“把草稿也带来。”

**数字复核**　课时不直接等于钟点，成绩附满分。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 娱乐行业 / film

**岗位参照**　导演指导表演，预算变更核对制片流程。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/entertainment-and-sports/producers-and-directors.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　制片统筹资源，导演组织创意表达。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　片场排练→拍摄→回看→交后期。常见失误是把拍摄顺序当成叙事顺序。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “接哪场？”“她还没拆信那场。”
- “够了？”“再留两秒。”
- “明天拍雨？”“场地只借到今晚。”

**数字复核**　帧数除以每秒帧数得时长，区分素材与成片。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 金融 / finance

**岗位参照**　分析师提出研究意见，不替客户保证收益。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/business-and-financial/financial-analysts.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　收益率描述相对变化，基准用于比较表现。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　研究部读披露→比较口径→提交观点。常见失误是拿单月变化冒充全年实绩。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “涨了一点？”“一个百分点。”
- “跟谁比？”“先换同一指数。”
- “能保证？”“我只写了假设。”

**数字复核**　百分之二到百分之三增加一个百分点，币种和周期须一致。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 法医学 / forensics

**岗位参照**　技术人员记录分析，死因认定权限需按当地制度查证。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/life-physical-and-social-science/forensic-science-technicians.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　检材是受检材料，鉴定意见是对专门问题的判断。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　实验室核对编号→检查→提交报告。常见失误是把送检人当作鉴定人。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “这是同一份？”“编号差一位。”
- “晚上出的？”“那是签收时间。”
- “确定了？”“只答得了委托书上这一项。”

**数字复核**　采集时刻与报告时刻分列，区间不能写成精确分钟。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 历史 / history

**岗位参照**　研究者解释材料，不能代缺失史料作证。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/life-physical-and-social-science/historians.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　一手材料来自研究对象相关时期，史料互证比较不同来源。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　档案馆查目录→比版本→记录出处。常见失误是把回忆录逐字当同期实录。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “哪年写的？”“晚了二十年。”
- “还有别本吗？”“馆里只借到抄本。”
- “他去过？”“信里没说。”

**数字复核**　分开成文年与记事年，历法、旧制单位另查。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 新闻传媒 / journalism

**岗位参照**　记者采写，刊发按编辑权限决定。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/media-and-communication/reporters-correspondents-and-broadcast-news-analysts.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　信源提供信息，署名标明创作责任。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　编辑部选题→采访→核实→送审。常见失误是把同一份通稿算多方印证。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “几家证实？”“都引的同一人。”
- “照片哪天的？”“我问原作者。”
- “标题定了？”“先等回应。”

**数字复核**　样本数和总体分开，更新注明时间。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 法律 / law

**岗位参照**　律师代理陈述，裁决留给有权主体。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/legal/lawyers.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　委托人是聘请律师的一方，证言是对所知事实的陈述。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　律所接谈→整理材料→核对争点。常见失误是辩护人当庭宣布判决。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “你亲眼见了？”“我听楼下说的。”
- “原件呢？”“压在相框里。”
- “能赢吗？”“先把两份日期对上。”

**数字复核**　期限注明起算日和日历日口径，刑期不得套用外地数字。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 医学 / medicine

**岗位参照**　医生评估病情，家属不能代签医生意见。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/healthcare/physicians-and-surgeons.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　病史是症状与既往经历，复诊是再次评估。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　门诊核对病史→查体→讨论后续。常见失误是单张报告决定全部诊断。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “哪天开始的？”“搬家那晚。”
- “旧片带了吗？”“在我姐车上。”
- “能走了吗？”“我先看看上次的记录。”

**数字复核**　体温写摄氏或华氏，mg 是质量，mL 是体积，不能直接互换。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 军事公开知识 / military

**岗位参照**　保障人员负责分工内事务，军衔不能替代岗位授权。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/military/military-careers.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　后勤涉及物资保障，编制描述组织安排。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　虚构后勤办公室清点→登记→交接。常见失误是把所有岗位都写成指挥员。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “签了吗？”“还差保管员。”
- “两箱？”“一箱是旧衣服。”
- “信呢？”“跟家书放一起了。”

**数字复核**　人数、套数和件数分列，不引用真实部署数字。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 警务 / police

**岗位参照**　警员记录核实，不能凭怀疑宣布有罪。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/protective-service/police-and-detectives.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　报案记录整理所述事件，证人提供其了解的情况。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　值班室听取陈述→整理记录→交接。常见失误是把推断写成目击。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “几点？”“末班车刚走。”
- “看清脸了吗？”“只看到围巾。”
- “都记下了？”“你再看一遍。”

**数字复核**　时刻标日期，跨午夜需换日，距离注明估计或实测。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 精神医学 / psychiatry

**岗位参照**　医生综合评估，诊断不代表对人格或危险性的裁决。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/healthcare/physicians-and-surgeons.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　精神科医生是医师，随访是后续评估。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　诊室听取经历→了解功能变化→商定随访。常见失误是把诊断名称当作反派动机。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “睡得好吗？”“天亮才睡。”
- “多久了？”“搬家后才这样。”
- “下次想聊什么？”“我想谈谈上班的事。”

**数字复核**　持续时间需起止点，避免随意写剂量或诊断阈值。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 心理学 / psychology

**岗位参照**　研究者解释数据，不能直接读取他人想法。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/life-physical-and-social-science/psychologists.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　观察记录可见行为，自陈是参与者自己的报告。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　观察室征得同意→记录表现→讨论局限。常见失误是凭一个动作断定说谎。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “她害怕？”“我只记了她往门口看。”
- “都填了？”“最后一页空着。”
- “算几个人？”“他交了两回。”

**数字复核**　问卷分值需同版本和量尺，分数不等于概率。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 网络安全 / security

**岗位参照**　防守分析员研判与上报，处置遵循授权范围。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/computer-and-information-technology/information-security-analysts.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　告警是待研判信号，事件指需处置的情况。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　值班席看告警→确认影响→交接跟进。常见失误是一条告警就宣布归因。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “几个人？”“现在只有条数。”
- “能定性吗？”“还在核对。”
- “谁来接？”“值班负责人到了。”

**数字复核**　日志标时区，告警条数与受影响人数分开。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 计算机 / software

**岗位参照**　开发人员实现变更，发布需遵照团队权限。对照美国劳工统计局 [职业手册](https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm) 的职业概述，核对日 2026-12-28。适用范围为当代美国岗位背景，无法据此判定中国或历史时期的资质、权限。

**术语白话**　版本是一次可识别交付，回归测试复查原有行为。以下为写作归纳与原创情境，具体制度、薪资区间与机构标准待当地来源核实。

**场景演练**　工位确认需求→修改→测试→评审。常见失误是把本机运行当作已经上线。让人物在交接时遇到一个尚未解决的问题，选一句推动下一步。

- “你那边好了？”“只在本机。”
- “能发吗？”“还差一次评审。”
- “等了三秒？”“三百毫秒。”

**数字复核**　毫秒与秒相差千倍，耗时注明样本。若故事夸张，先给读者一处参照。现实阈值无可靠出处时留待核实，勿当作专业建议。



============================================================
# 篇幅字数标准库（Length Standards）

> 写之前先定篇幅：短篇 / 中篇 / 长篇，决定签约门槛、分发逻辑、卷数规划、爽点密度。
> 平台调性/单章字数见 `platform-profiles.md`；本库专管**全书总篇幅**。
> 供 `idea` / `outline` / `expand` / `submission` / `draft` / `spark` 调用。

---

## 一、番茄小说官方划分（最精准，分两套标准）

番茄把作品分成“短故事”（一次性完结）和“连载长篇”两条线，标准不同。

### 1. 番茄短故事（一次性完结短文）

| 档位 | 字数 | 说明 |
|---|---|---|
| 微短 | < 6000 字 | **无法走短故事签约**，篇幅不够 |
| 超短篇（短篇） | 6000 – 24999 字（6千–2.5万） | 主流爆款 **1万–1.8万字**，单篇完整结局，**适合短剧改编** |
| 中短篇（中篇） | 25000 – 80000 字（2.5万–8万） | 剧情线更丰富，**平台主推、稿费档位更高** |

> 短故事签约门槛：**≥6000 字**。冲爆款/短剧改编，瞄准 **1万–1.8万字**。

### 2. 番茄连载长篇（分章节长期更新）

| 档位 | 字数 | 常见频道 |
|---|---|---|
| 首签门槛 | ≥ 2 万字 | 可申请首次签约 |
| 全平台分发门槛 | **≥ 8 万字** | 达标才能正常全平台分发推荐 |
| 小长篇 | 8万 – 30万字 | **女频主流完结篇幅** |
| 标准长篇 | 30万 – 100万字 | 男女频通用 |
| 大长篇 | 100万字以上 | 男频玄幻/历史常见 **200万+** |

> 关键两道坎：**2万字可申请首签**，但要**≥8万字**才进正常全平台推荐。新书别停在 2万–8万的"分发洼地"。
> **单章字数**：番茄长篇连载**一章 2000–2200 字最佳**（太短显水、太长拖节奏）；按这个切章算章数。

---

## 二、全网通用行业标准（起点 / 七猫 / 晋江 / 知乎通用）

### 1. 短篇
- **微型小说**：500 – 2000 字（知乎盐选小故事、公众号短文）
- **标准短篇**：2000 – 30000 字（单本完结，无长期连载）

### 2. 中篇
- **30000 – 100000 字（3万–10万）**：多条支线、完整人物成长，介于短文与连载长篇之间。

### 3. 长篇（10万字以上，分章节连载）
- **女频言情 / 现言**：普遍 **10万–60万字**完结
- **男频玄幻 / 仙侠 / 历史**：普遍 **80万–300万字**，甚至千万字

---

## 三、文学出版传统划分（和网文区别很大，仅作参考）

> 传统出版的"中长篇"门槛比网文低得多，别拿这套标准套网文签约。

- **短篇**：1万 – 3万字
- **中篇**：3万 – 13万字
- **长篇**：13万字以上（茅盾文学奖标准）

---

## 四、怎么选篇幅（开书前决策）

| 你的目标 | 选篇幅 | 关键数字 |
|---|---|---|
| 知乎盐选 / 公众号付费 | 微型~标准短篇 | 2千–3万，第一人称沉浸 |
| 番茄短故事冲爆款 / 短剧改编 | 番茄超短篇 | **1万–1.8万**，单篇完整结局 |
| 番茄短故事拿高稿费档 | 番茄中短篇 | 2.5万–8万 |
| 女频长篇完结 | 小长篇 | 8万–30万 |
| 男频连载吃推荐 | 标准长篇起步 | 先冲 **≥8万** 进分发，再向 30万+ 滚 |
| 男频玄幻/历史大长篇 | 大长篇 | 100万+，按 30万/卷 规划卷数 |

**规划公式**：目标总字数 ÷ 单章字数（见 `platform-profiles.md`，**番茄长篇 2000–2200**、起点 2000–3000）≈ 章数；再按 **每卷 25万–35万** 切卷。

---

## 五、各技能怎么用本库

- `idea` / `spark`：立项时定篇幅档位 + 给目标总字数。
- `outline`：按总字数算卷数/章数，长篇务必先过 **8万分发坎**。
- `expand`：单章字数仍看 `platform-profiles.md`；本库管"还差多少到签约/分发门槛"。
- `submission`：体检时核对是否够签约/分发字数（番茄短故事≥6000、长篇首签≥2万、分发≥8万）。
- `draft`：短篇导出留字数余地，别卡死在门槛线下。

## 相关
- 平台调性 + 单章字数 → `platform-profiles.md`
- 男女频篇幅偏好 → `channel-guide.md`
- 长篇不崩设定 → `project-memory.md`、`skills/memory`、`skills/continuity`



============================================================
# 十二链工作表

按变化选行。每个判断都附章段、已知依据和待补条件。

|链|构建期问什么|校验期查什么|
|---|---|---|
|因果|为何恰在此刻发生|是否把先后当因果，必要条件当充分条件|
|时间|起止、耗时和时区是什么|同一人是否有重叠行程|
|空间|人和物从哪里到哪里|路线、可见范围和到达下限|
|行为|谁有机会做什么|动作是否超过权限或能力|
|动机|为何不等一晚|目标与放弃的替代方案|
|信息|他从谁那里听说|来源是否先于使用，转述是否失真|
|情绪|刺激发生前压着什么|转折的触发或余波是否可见|
|利益|谁承担选择的损失|对手若拒绝，方案能否继续|
|资源|谁持有几份|期初加流入减消耗等于结余，单位相同|
|规则|约束对谁生效|例外是否提前示范，跨副本是否重置|
|证据|如何区分两个解释|是否有独立验证，证词是否同源|
|反事实|拿走事件会怎样|断链提示必要性，未断则辨冗余、替代原因或无关|

## 文章分支

先定义术语在各段的外延，再写“证据 → 隐含前提 → 有范围的主张”。依次排除偷换概念（同词异义）、以偏概全（样本外推广）、滑坡论证（中间步无证）、假两难（遗漏第三条路）、循环论证（前提重复结论）、诉诸权威（头衔代证）、诉诸情感（感受代证）、错误归因（忽略别因）、样本偏差（抽样框不全）、幸存者偏差（失败者不可见）。

比较相关、因果、共因、巧合，材料不足就挂起。例子是“凡夜更都涨收藏”。同期站内推荐可能同时改变更新安排和曝光。只需一本夜更未涨的书就能推翻全称判断，不能反过来证明夜更有害。



============================================================
# 稿件排版与修改规范（Manuscript Format）

> 作者的 Word 排版与改稿习惯。供 `draft` 调用。

---

## 一、核心理念：先"大概"，后筛选修改
让 AI 写小说，**先写个大概的草稿来看**，再由人去筛选和修改。所以 AI 的产出是**草稿/初稿**，不是定稿——要：
- 写得"差不多"，把精修和拍板留给作者；
- **显式标出可改的地方**（让作者一眼找到、自己改），而不是默默写死。

## 二、Word 输出规范

默认使用干净正文版：章标题为普通文字“第1章 章名”，不包含井号、装饰线、项目编号或 Markdown 星号。正文保留正常小说标点。修改建议独立成文件，按章号和段首短语定位；下表中的行内高亮仅在作者明确选择批注版时使用。同步提供纯文本复制稿，缩进不依靠空格或制表符。作者主导的协作与学习流程见 `author-led-workflow.md`。
| 项 | 规则 |
|---|---|
| 格式 | Word `.docx` |
| 命名 | `《书名》修改1.docx`，已存在则 `修改2`、`修改3`… |
| **不覆盖原文** | 永远新建文件，绝不改动作者原稿 |
| 目录 | 自动插入（Word 右键目录→更新域 生成页码）|
| 章标题 | "第X章…" **左对齐**（Heading 1）|
| 正文 | 宋体、**每段首行缩进 2 字符**（Word firstLineChars=200，跟字号走）；章标题/书名不缩进 |
| 修改标记 | `【修改：建议】` → 红色高亮，便于定位 |

## 三、字数规范（短篇）
- **短篇总量**：8000–30000 字。
- **草稿目标**：10000–20000 字 —— 留出"既能删也能扩"的余地（作者筛选时好操作）。
- 低于 8000 提示扩写，高于 30000 提示拆分。

## 四、【修改】标记该标在哪
节奏慢/铺垫长、钩子弱、情绪在喊没演、无缘无故的修辞、不搭的引用、爽点/打脸不足、可扩可删的弹性段——都用 `【修改：…】` 标出，给出**具体怎么改**的建议。

## 相关
- 生成脚本 → `skills/draft/build_docx.py`
- 诊断/标注思路 → `skills/review`、`skills/annotate`、`skills/deslop`、`skills/emotion`
- 版本快照 → `skills/memory`




============================================================
# 读者能在何时判断

|契约|公平线|常见失手|
|---|---|---|
|本格|关键证据先出场，唯一解可排他|终章才说有暗门|
|社会派|制度和利益关系可见|把群体标签当动机|
|心理悬疑|主观偏差有外部锚点|用病名解释一切|
|规则怪谈|分开告示、观察和真规则|临时豁免主角|
|无限流|进出条件、资源继承、例外明示|失败后无损重来|
|灵异|异常边界能从前例推想|每次换一种万能解释|
|时间循环|每轮列重置项和保留项|记忆无端跨轮|
|权谋智斗|阵营只据可得情报行动|对手集体放弃选择|
|情感悬疑|关系误读可由行为重读|一句话能说清却无理由沉默|
|科幻悬疑|先展示技术限制和成本|答案依赖新能力|
|叙述性诡计|限定视角留可重读痕迹|客观镜头直接否认事实|

试填“C1 雨衣内侧潮湿”。甲说刚从雨中来，乙说穿反了。只有内侧袖口湿，能否区分？还需要哪一处可见痕迹？开放式结尾可以保留两解，但必须兑现人物的选择。



============================================================
# 角色起名库（Character Name Library）

> 角色名要"贴时代、贴身份、好读好记、有记忆点、不撞大众款"。本库供 `name` / `character` 调用。

---

## 一、AI/大众起名通病（先认清）

| 病症 | 典型 | 问题 |
|---|---|---|
| **烂大街男主名** | 叶辰、林轩、楚枫、萧炎、苏宇、陈枫 | 撞名几千本，零记忆点 |
| **烂大街女主名** | 苏念、沈清欢、林婉儿、慕容雪、白浅 | 太"仙太软"，满大街 |
| **姓挤在网文专用姓** | 叶/萧/林/楚/慕容 | 一看就 AI、就网文流水线 |
| **堆生僻字** | 玥/璟/翀/砼 | 读者打不出、记不住、念不顺 |
| **配角名太像** | 一群人都姓李/都两字/都一个调 | 读者分不清谁是谁 |

---

## 二、起名 5 步法（不会起也能起好）

1. **定时代/世界观** → 决定风格（古风/现代/西幻/修仙）
2. **选姓**：避开烂大街网文姓，从下面"姓氏池"挑有质感的
3. **定性格意象** → 取 1-2 个能体现性格/命运的字（但别晦涩）
4. **配音韵**：声调有起伏、好念、两到三字为主
5. **查重 + 查歧义**：别撞知名角色、别有谐音歧义；一群配角拉开区分度

---

## 三、姓氏池（避开烂大街，按质感分）

- **有质感常用姓**（推荐主角）：沈、顾、陆、江、temp裴、温、谢、宋、霍、纪、闻、陆、商、燕、裴
- **生活化姓**（现代都市更真实）：周、吴、郑、许、唐、孙、何、罗、夏
- **世家/古风姓**（古言）：谢、王、崔、卢、裴、萧(古言可用)、独孤、上官、慕容(慎用，已烂)
- **避开/慎用**（网文用烂）：叶、萧(现代)、林、楚、苏(女主)、墨、慕容

## 四、按题材的起名风格

### 现代都市 / 刑侦悬疑
- 风格：正常但有质感，别太"古风"也别太土。
- 女主（干练/利落）：温野、江照、裴知秋、商雨棠、顾舒、闻笙
- 男主（沉稳/冷峻）：陆沉、霍珩、闻时、宋野、纪川、江停
- 反派（连环案，越文雅冷静越瘆人）：谢明烛、宋邃、纪寒、严漾

### 古言 / 古风
- 姓(世家)+单字雅名 或 双字：谢知微、裴砚、温辞、沈鹭、崔莞、卢窈
- 男：裴砚、谢临、萧决(古言可)、崔珩

### 玄幻 / 修仙
- 半雅半气，可带意境但别堆生僻：江尘、墨渊(慎)、苏明阙、叶轻眉(借鉴结构非照抄)
- 宗门/势力命名见第六节

### 西幻 / 星际
- 音译为主，统一语感：凯尔、塞拉、奥兰、薇恩、洛安

---

## 五、按身份/性别的取名手感

- **女主**：要有**记忆点 + 反差**，别落"清欢/婉儿"俗套。利落字（野、照、棠、辞、笙）比软字更出挑。
- **男主**：沉稳大气，避免"凌绝战逆"工业霸总味，一个有质感的字胜过三个霸气字。
- **反派**：阴鸷或文雅都可，文雅冷静的反派名最瘆人（谢明烛 > 黑龙王）。
- **长辈/配角**：符合年代（长辈用建国/秀兰/桂芬等年代名才真实），配角之间拉开区分度。

## 六、势力 / 宗门 / 地名命名

- 宗门：避开"天X门""万剑宗"流水线，可用意象（听雪楼、青冥观、忘川阁）。
- 组织（现代/悬疑）：简洁有压迫感（暗渠、回声、第七室）。
- 地名：有画面感，别全是"天元大陆""玄黄界"。

## 七、起名自检清单
- [ ] 姓避开了 叶/萧/林/楚/苏 这些烂大街？
- [ ] 撞知名角色没？（撞了重起）
- [ ] 有没有生僻到读者打不出来的字？
- [ ] 好念吗？声调有起伏吗？
- [ ] 贴合时代/身份吗？（古人别叫现代名，反之亦然）
- [ ] 一群配角彼此区分得开吗？

---

## 相关
- 角色起名/改名 → `skills/name`　人设设计 → `skills/character`
- 书名起名 → `skills/title`（同源反 AI 思路）



============================================================
# 海外平台核验档案

查阅日期：2026-11-08。下表是当前公开页面能支持的事实。待核实不表示允许或禁止。投稿前重开官网核对内容分级、AI 生成／辅助／翻译、作者资格和授权条款，记录页面及日期。遇到登录门槛或说法冲突，标待核实，不补猜稿酬、签约门槛和读者画像。

| 平台 | 投稿入口与内容核对 | AI 记录 | 官方来源 |
|---|---|---|---|
| Wattpad | 核对作品发布界面、成熟标签和内容规则。此轮未能读到完整规则页，具体限制及入口流程待核实 | 待核实 | [内容规则](https://www.wattpad.com/terms/content) |
| Royal Road | Author Dashboard 提交小说。官方禁止情色小说和以性内容为核心的作品；成熟内容限已标记的章节，标题与简介不得含成熟内容。官方未给篇幅比例 | 平台有 AI 文本分类说明，按实际参与程度核对标签 | [提交与内容指南](https://www.royalroad.com/support/knowledgebase/114)、[AI 文本政策](https://www.royalroad.com/blog/57/royal-road-ai-text-policy) |
| Webnovel | Inkstone 是作者入口，登录后具体合同、标签和题材要求待核实 | 待核实 | [Inkstone](https://inkstone.webnovel.com/) |
| Inkitt | 按官方指南提交并核对章节、标签和内容警示。竞赛规则单独查 | 生成对白或实质重写等按官方 AI 标签规则标记；拼写检查和少量润色有例外 | [写作指南](https://www.inkitt.com/guidelines)、[AI 标签](https://inkitt.zendesk.com/hc/en-us/articles/22937930724754-AI-Assisted-Content-Label) |
| Tapas | 按小说单集教程发布，按社区内容指南核查年龄分级及可展示范围 | 官方公告禁止上传 AI 生成内容，范围包含小说单集及封面。生成草稿不可判为可投稿。未覆盖的辅助场景提交前核实 | [小说发布](https://help.tapas.io/hc/en-us/articles/1260802043849-Series-Basics-How-to-publish-a-novel-episode-on-Tapas)、[AI 公告](https://tapas.io/newsfeed/224) |
| Amazon KDP | 走图书发布流程，核对封面、版权、正文与元数据 | 披露 AI 生成的文字、图像和译文，即使生成后进行了大量编辑。仅辅助的内容依官方区分处理 | [内容及 AI 指南](https://kdp.amazon.com/en_US/help/topic/G200672390) |
| Radish | 历史平台。官方宣布应用已于 2025-12-31 关闭，从投稿候选中排除 | 不适用 | [停运公告](https://radish.groovehq.com/help/radish-app-sunset) |

投稿包独立交付：英文书名候选、短简介和长简介、类型／关键词候选、内容提示、作者确认过的 AI 使用说明、已核实与待核实字段。作者自己决定是否提交。

资料线索来自作者提供的 Grok Bot 海外创作研究。平台条款逐条对照上表官方页面，市场口味和类型经验只作为可覆盖的编辑建议。Wattpad 全站 AI 政策、Webnovel 后台 AI 规则及平台合同条款仍待核实。




============================================================
# 平台创作与投稿档案

维护核对：2026-12-22。此页提供创作定位的调查方法与官方入口，不提供保证过审的敏感词库，也不把历史经验当成平台硬性规定。

## 创作经验与正式规则分开

每次研究记录：平台、频道、作品形式、官方来源URL、发布日期、核对日期、适用范围、待确认项。热榜观察另存抽样日期、样本作品和分类口径；样本不能外推为所有读者的偏好。

单章字数、签约门槛、稿费、推荐阈值、读者比例和第几章必须出现爽点等，未查到当前官方出处时标为待核实，不编造数字，不承诺收益、签约或推荐。无CP、无男主、慢热与群像的作者选择不因平台标签而自动改变。

## 国内官方入口

| 平台 | 准备事项 |
|---|---|
| [番茄](https://fanqienovel.com/) | 区分长篇与短故事，在作者后台核对当前字数、AI使用、签约与版权要求 |
| [晋江](https://www.jjwxc.net/) | 分别研究言情、纯爱、无CP、衍生等分类；同人分类存在不代表作者取得原作商业授权 |
| [起点作家专区](https://write.qidian.com/) | 按目标分类研究读者承诺、连载方式及当前合同，不强制全书高频打脸 |
| [七猫](https://www.qimao.com/) | 核对自身作者专区规则，不照搬其他免费平台的门槛 |
| [知乎](https://www.zhihu.com/) | 区分专栏和盐言等渠道；第一人称和短篇反转是可选技法，不是通用铁律 |
| [潇湘](https://www.xxsy.net/) / [掌阅](https://www.ireader.com/) / [刺猬猫](https://www.ciweimao.com/) | 分别核实投稿、AI规定、独家条款和衍生授权 |

红果等短剧、漫剧渠道还需核实改编授权、素材来源、配音与肖像许可、生成服务条款、平台标签及分发合同。应通过当前官方渠道确认投稿后台，不把第三方代投稿入口冒充官方。

## 海外与AI

海外不意味着版权要求更宽松。投稿许可不等于版权许可，需保存原创人物、情节和素材来源记录。

- [KDP内容指南](https://kdp.amazon.com/en_US/help/topic/G200672390)：要求披露AI生成的正文、图像和译文；区分AI生成与AI辅助，以提交时说明为准。
- [Tapas公告](https://tapas.io/newsfeed/224)：禁止AI生成内容，包括小说、漫画章节、封面和横幅。不要建议将AI草稿换格式后直接投稿。
- [Royal Road说明](https://www.royalroad.com/support/knowledgebase/114)：核实当前AI标签与适用范围。
- [Wattpad](https://www.wattpad.com/)、[Webnovel](https://inkstone.webnovel.com/)、[Inkitt](https://www.inkitt.com/)：分别核对当前社区规则、政策与合同，参见[海外平台档案](../references/overseas-platforms.md)。

## 一稿适配

先确认版权、独家条款和AI使用许可，再调整语言、简介、标签、章节节奏和格式。保留原稿、版本和AI使用记录，不擅自改动因果、人设和感情线。不承诺去AI检测能规避审核。

相关：[频道与人物](../references/channel-guide.md)、[篇幅历史参考（门槛须复核）](../references/length-standards.md)、[创作档案](../references/project-memory.md)、trends、submission。



============================================================
# 人称 / 视角指南（POV Guide）

> 用第一人称还是第三人称，决定读者的"代入方式"。供 `expand` / `spark` / `idea` 调用。
> **本插件默认第一人称**（更沉浸、更像在写自己的亲身经历）；用户要第三人称也支持——**动笔前必须明确告知当前用的是哪个人称**。

---

## 一、默认规则（重要）

- **默认第一人称“我”**：代入感最强，读起来像作者在讲自己的经历，最适合知乎盐选、女频情感/现实向、短篇、悬疑沉浸。
- **用户指定第三人称** → 就用第三人称，并照单执行。
- **每次动笔前，用一句话表明**：例如"默认用**第一人称**写，如需第三人称告诉我。"——让用户清楚当前人称，可随时切换。
- **同一本书人称统一**：开了第一人称就别中途跳第三人称（反之亦然）。

---

## 二、第一人称“我”

- **特点**：强代入、强沉浸、像亲历；情绪和悬念都透过"我"的感官和认知传递。
- **优势**：
  - 读者和"我"绑定，**像在看自己的故事**（知乎盐选爆款核心）。
  - 信息天然受限——"我不知道的，读者也不知道"，**天生制造悬念和钩子**（信息差、反转）。
  - 情感戏更贴、更戳（女频虐点、现实向）。
- **写好要点**：
  - 像在跟读者**讲自己的事**，口语、贴近、可带点自嘲或评论。
  - 情绪仍要"演出来别喊"（"我"也别直接说"我好痛苦"，见 `show-emotion.md`）。
  - 善用"我"的认知盲区埋钩："我当时还不知道，这是最后一次见他。"
  - 知乎盐选格式：段落 ≤3 行、多用感叹和破折号、开篇第一句埋悬念（见 `platform-profiles.md`）。
- **适合**：知乎盐选、女频现实/情感/悬疑、短篇、追妻火葬场、第一人称沉浸爽文。

---

## 三、第三人称“他/她”

- **特点**：视角灵活，可多线、可群像、可拉远拉近。
- **优势**：
  - 能写"我"看不到的场面（反派密谋、多线并进）。
  - 男频长篇升级流、宏大世界观更顺手。
- **写好要点**：
  - 最常用**第三人称限知**：贴着主角一个人的视角走，别一会儿钻这个脑子一会儿钻那个（"全知乱跳"是大忌）。
  - 需要切换视角时，**分章/分节切**，别一段里跳。
- **适合**：男频玄幻/系统/历史长篇、多主角群像、宏大世界观。

---

## 四、按平台/频道的人称倾向（仅供参考，默认仍第一人称）

| 场景 | 常见人称 |
|---|---|
| 知乎盐选 | **第一人称**（沉浸、像亲历）✅ 强推 |
| 女频现实/情感/短篇 | 第一人称多 |
| 女频长篇言情 | 第一/第三都常见 |
| 男频玄幻/系统/长篇升级 | 第三人称多 |
| 悬疑/恐怖沉浸 | 第一人称多 |

> 注意：男频长篇升级流虽常用第三人称，但**默认仍按本插件规则用第一人称**；若你判断第三更合适，**提示用户**"这类通常用第三人称，要切吗？"，最终以用户选择为准。

---

## 相关
- 知乎盐选格式 → `platform-profiles.md`
- 情绪演出来（第一人称也别喊）→ `show-emotion.md`
- 正文写作 → `skills/expand`　灵感成稿 → `skills/spark`



============================================================
# 职业资料索引

按题材只选相关卡。以下 20 张基线卡主要对照**当代美国劳工统计局（BLS）职业手册**概述；需要**中国权威入口、冷门/新兴职业、大学专业与课程、美/韩/日/欧/英/加跨国对照、架空体系、方言或 AI 漫剧转化**时，请先打开 [全球创作知识总索引](../references/creative-knowledge/INDEX.md) 并按 [五步检索协议](../references/creative-knowledge/retrieval/protocol.md) 按需查证。科研按问题选化学、心理学或天文学等卡，另查研究方法与发表状态。资料适用于写作，不能代替真实业务决策。

- [医学 / medicine](../references/job-medicine.md)
- [法律 / law](../references/job-law.md)
- [警务 / police](../references/job-police.md)
- [心理学 / psychology](../references/job-psychology.md)
- [法医学 / forensics](../references/job-forensics.md)
- [计算机 / software](../references/job-software.md)
- [金融 / finance](../references/job-finance.md)
- [企业商业 / business](../references/job-business.md)
- [会计 / accounting](../references/job-accounting.md)
- [网络安全 / security](../references/job-security.md)
- [教育 / education](../references/job-education.md)
- [新闻传媒 / journalism](../references/job-journalism.md)
- [娱乐行业 / film](../references/job-film.md)
- [建筑 / architecture](../references/job-architecture.md)
- [历史 / history](../references/job-history.md)
- [航空 / aviation](../references/job-aviation.md)
- [军事公开知识 / military](../references/job-military.md)
- [化学 / chemistry](../references/job-chemistry.md)
- [天文学 / astronomy](../references/job-astronomy.md)
- [精神医学 / psychiatry](../references/job-psychiatry.md)



============================================================
# 创作档案规范（Project Memory）

> 定义一本书的持久化记忆结构与各档案格式。供 `memory` 及所有写作技能读写。

---

## 一、档案目录约定
```
《书名》/
├── 00_设定.md        立项卡 + 金手指 + 世界观 + 势力库 + 战力体系
├── 01_人物.md        人设卡 + 角色当前状态 + 语言指纹
├── 02_大纲.md        卷纲 / 章纲
├── 03_伏笔追踪.md     埋点 → 回收 表
├── 04_灵感本.md       灵感速记
├── 05_进度.md        进度 / 字数 / 下一步
├── 06_投稿记录.md     投稿历史 + 拒因
├── 07_时间线.md       主时间线 + 知情人名单（长篇防失忆，见 skills/continuity）
└── 正文/第NNN章.md
```
> 短篇可只用 00/01/02；长篇务必维护 07_时间线 与 战力体系，否则写到上百章必崩（见 `continuity-check.md`）。

## 二、进度档（05_进度.md）格式
```
# 进度
- 当前章节：第 42 章
- 累计字数：约 11.8 万
- 当前卷：第二卷《XX》（共 5 卷）
- 上章结尾钩：主角踏入秘境，门在身后合拢
- 下一步：写第 43 章 —— 秘境第一关，初遇对手
- 最近更新：2026-06-05
```

## 三、伏笔追踪（03_伏笔追踪.md）格式
> 加**编号**便于跨章引用，加**重要度**（主线/支线/细节）便于排回收优先级——主线坑必收，细节坑可留白（见 `human-texture.md`）。

| 编号 | 伏笔 | 埋点章 | 计划回收章 | 重要度 | 状态 |
|---|---|---|---|---|---|
| F001 | 青铜钥匙 | 第3章 | 第50章左右 | 主线 | 待回收 |
| F002 | 师父的真实身份 | 第12章 | 第二卷末 | 主线 | 待回收 |
| F003 | 反派的弱点 | 第20章 | 第38章 | 支线 | ✅已回收(第38章) |

写到接近"计划回收章"还没回收的，`review`/`continuity` 会提醒。

## 四、投稿记录（06_投稿记录.md）格式 —— 记录"为什么没过"
> 目的：把每次失败变成可复用的经验，下次投稿前先读这张表，避免重犯。

```
# 投稿记录

## 第1次 · 番茄 · 男频系统流 · 2026-05-20
- 结果：❌ 未签约
- 编辑/系统反馈：开篇节奏慢，前三章没有明确爽点
- 我的判断：第1章铺垫太多世界观
- 改动：砍掉第1章前半，金手指提前到第800字
- 复盘标签：#开篇慢 #爽点晚

## 第2次 · 番茄 · 男频系统流(改版) · 2026-05-28
- 结果：✅ 已签约
- 反馈：开篇抓人，追读达标
- 复盘标签：#成功 #开篇前置爽点
```

**复盘标签**用于归纳高频拒因（如 `#开篇慢` `#人设崩` `#爽点晚` `#同质化`），投稿技能据此提示作者。

## 五、时间线（07_时间线.md）格式 —— 长篇防失忆
> 用 **Day / 第N月 / 第N年** 这类绝对锚点，别只记"几天后"。每章把"经过多久"落到这条线上。

```
# 主时间线
- Day1   开局，主角穿越/重生，绑定金手指
- Day3   第一次冲突，结识配角A
- Day10  入宗门（第5章）
- 第2月  闭关突破（第12章），设定出关=第3月
- 第3月  出关，赴秘境之约（第18章）
- 倒计时：中毒“七日内必解”——Day40 中毒，须 Day47 前解

# 知情人名单（谁知道主角的秘密）
- 真实身份(穿越者)：无人知 / 仅系统
- 真实修为：师父(第12章起)、女主(第20章起)
- 马甲“黑衣人”：暂无人识破

# 世界状态（强设定题材，随章更新，约束人物行动）
- 第1章  战争爆发=是；北城损毁=20%；主角=进入北城
- 第8章  北城损毁=60%；粮道断=是；天剑宗闭山
- 第12章 北城沦陷；幸存者南迁
```
> 世界状态怎么搭/怎么用见 `worldbuilding.md` 与 `skills/world`；`continuity` 据此核对"去的地方还在不在"。

## 六、战力 / 力量体系（并入 00_设定.md）格式
> 谁强谁弱要有可对照的刻度，防越级打平、配角暴打 BOSS。

```
# 力量体系（境界从低到高）
炼气 → 筑基 → 金丹 → 元婴 → 化神 → 大乘
- 跨大境界 = 碾压；同境界看功法/法宝/经验

# 战力对照（关键角色当前）
| 角色 | 当前境界 | 备注 |
|---|---|---|
| 主角 | 金丹初期 | 有金手指，可越级一档 |
| 反派A | 元婴中期 | 第三卷大敌 |
| 女主 | 筑基后期 | |
```

## 七、人物语言指纹（speech_profile，并入 01_人物.md）格式
> 防长篇"一人一腔最后变成所有人一个口气"。每个主要角色记一张，写对话时对照注入（见 `skills/dialogue`）。

```
## 张三 · 语言指纹
- 风格：粗豪直接，没耐心
- 口癖：“他娘的”“废什么话”
- 句长：偏短，爱用祈使句
- 常用词：干、揍、滚
- 不会说：文绉绉的成语、客套话

## 李四 · 语言指纹
- 风格：文雅克制，绵里藏针
- 口癖：“在下以为”“未必吧”
- 句长：偏长，爱反问
- 常用词：倒是、何妨、未尝
```

## 八、情绪 / 关系轨迹（并入 01_人物.md）格式
> 防"刚失恋下章笑哈哈"。给主要人物记**情绪/关系值**随章变化，写下一章前看一眼当前情绪基线。`continuity` 第7条据此核对跳变有没有过渡。

```
## 林晚 · 情绪/关系轨迹
基线性格：坚韧、嘴硬心软
- 第1章   悲伤90 希望20 ｜对陆衍 敌意70
- 第10章  受打击：信任↓ 压力↑（被最信的人出卖）
- 第35章  转主动：希望↑（拿到反击的筹码）
- 第90章  黑化：敌意→极端（底线被踩穿）
当前(第N章)：低落但不认输 ｜允许：哭、嘴硬 ｜不允许：突然恋爱脑
```
> 人物**弧线**（第10章受打击→第35章主动→第90章黑化）也记这里——静态人设会死，要记"怎么变的"。

## 九、与 git 的关系
- 本档案是**纯文本**，天然适合 git 版本控制。
- 推荐在书文件夹 `git init`，定稿即提交，获得真正的历史/回滚/diff。
- 不用 git 也行：`memory` 技能提供带日期的轻量快照。

## 相关
- 管理档案 → `skills/memory`
- 用档案核对逻辑/时间线/战力/情绪/世界状态 → `skills/continuity`、`continuity-check.md`
- 搭世界设定与世界状态 → `skills/world`、`worldbuilding.md`
- 投稿诊断读写本记录 → `skills/submission`
- 全书篇幅/字数规划 → `length-standards.md`
- 模板 → `templates/`

## 按需扩展逻辑档案

旧档原样可读，缺表等于尚未记录。各卷结束记世界状态、时间基准、资源余额、关系与情绪余波、未决问题，再据此开下一卷。新增表见 [Markdown 模板](../templates/logic.md) 和 [JSON 样例](../templates/logic.json)。样例 values 是字段提示，先换成资料；依照字段顺序填写字符串，不知道就留空。每项只属于当前作品。

状态为 plan 备选、suggestion 模型建议、pending 待核、confirmed 作者确认、discarded 废弃。导入建议只追加计划，忽略外部确认声明。只有作者逐项确认才进设定；真实备份恢复另走受校验的备份入口。修改旧事实先查卷章和下游，再由作者确认。

伏笔依次记录埋设、复现、最早可揭、计划回收、实际回收和未决后果。早于窗口先警告，到期未收先问是否延期。每章列各角色和读者知道、怀疑、未知、误判及来源，默认不把作者私页当角色台词。数字账同单位核对期末，跨卷转入前先核对期初。

**知识卡双层隔离**：可跨书复用的已核实现实参考卡标记 `archive_scope: general`（存放在通用知识库目录，不混入单书虚构情节）；单书独创规则、人物关系、虚构数值与改编决定标记 `archive_scope: project_only`。两者均须作者确认后入档，防止单书设定污染通用知识库。规范见 [creative-knowledge/schemas/term-card.md](../references/creative-knowledge/schemas/term-card.md)。



============================================================
# 剧本格式与写法库（Script Format）

> 剧本和小说是两套语言。剧本铁律：**只写镜头能拍到的——看得见、听得见**。不写心理活动、不写"他想起三年前"（除非用闪回镜头）。情绪靠动作、表情、台词演出来。
> 当下最火的是**竖屏短剧**，本库以它为主，兼顾影视长剧本与"小说改剧本"。供 `script` 调用。

---

## 一、剧本铁律（和小说最大的区别）

1. **只写能拍的**：镜头能拍到的画面、动作、对白、音效。删掉一切心理描写、内心独白、抒情旁白。
2. **现在时、客观**：场景描述用现在进行的客观镜头语言，不评论、不解释。
3. **情绪靠演**：不写"她很伤心"，写她的动作和台词（和小说的 show-don't-tell 一脉，更彻底）。
4. **台词能说出口**：短、口语、能演；一句台词一个意思。
5. **一场一冲突**：每场戏有一个目标或冲突，没戏就删。

---

## 二、标准格式（中文剧本通用排版）

```
第 1 集

场景 1   医院走廊   日／内

苏晚跑过走廊，一只高跟鞋甩飞在地。

苏晚（喘着气）：医生呢？我老公在哪？

护士拦住她。

护士：你先冷静。

苏晚一把推开护士，撞开急救室的门。

（卡点钩子：病床是空的，床头卡片上写着另一个女人的名字。）
```

格式要点：
- **场景标题行**：`场景N  地点  时间(日/夜)  内／外景`。一换地点或时间就换一场。
- **场景/动作描述**：单独成段，客观、能拍。
- **台词**：`人物名（表演提示）：台词`。表演提示用圆括号（），写语气或小动作，**不用【】**。
- **画外音**：`人物名（V.O.）` 画外旁白；`（O.S.）` 画外发声；闪回标 `闪回：`。
- **转场**：需要时单独一行写 `转场` 或 `切`；多数短剧直接换场即可。
- **卡点钩子**：每集结尾用一行（动作或台词）制造悬念，逼着看下一集。

> 投影视/正规渠道可用好莱坞标准格式（INT./EXT. — DAY/NIGHT、动作行、人物名居中、对白），但国内短剧/平台多用上面的中文排版。

---

## 三、竖屏短剧写法（最火，重点）

- **体量**：约 80–100 集，每集 1–2 分钟，单集剧本约 300–600 字；竖屏构图（近景、特写多）。
- **黄金 3 秒 / 第一集前 30 秒**：必须抛冲突或反转，3 秒不抓人就划走。
- **爽点密度比网文还高**：几乎每集一个爆点（打脸/反转/打脸/身份揭穿）。
- **每集结尾强卡点**：在最炸的前一秒切，钩子比网文章尾更狠。
- **人物脸谱化、台词直给**：反派嚣张、主角隐忍后爆发；台词要"出口即爽"。
- **强冲突前置**：误会、打脸、当众羞辱、身份反转，越快越好。
- **题材**：逆袭、打脸、重生复仇、赘婿战神、豪门虐恋、追妻火葬场、甜宠（和女频/男频套路通，调 `trope-library.md`、`hook-library.md`）。

### 短剧单集结构（模板）
```
开场（钩子，前 3 句立冲突）
→ 冲突升级（对手加码 / 误会加深）
→ 小反转或小爽点
→ 集尾卡点（最炸处切断，留悬念）
```

---

## 四、小说改剧本（网文→短剧）

1. **砍心理、留动作对白**：把"她心里又气又怕"改成她摔门、她颤声说的台词。
2. **拆场景**：按地点/时间把章节切成一场场戏。
3. **提炼台词**：把叙述里的信息变成人物说出口的话或可拍的动作。
4. **重排节奏**：按短剧密度，把爽点提前、卡点压到集尾。
5. **删旁白式解释**：除非用 V.O. 画外音，否则不留作者解释。

---

## 五、剧本里的"去 AI 味"
- 台词别书面、别工整、别每句完整（口语、停顿、半句话，调 `dialogue-library.md`、`sentence-rhythm.md`）。
- 动作描述别堆形容词，写具体可拍的动作。
- 情绪靠表演提示和动作，不靠旁白喊。

## 相关
- 剧本技能 → `skills/script`
- 钩子/爽点/虐点（剧本通用）→ `hook-library.md`、`trope-library.md`
- 台词 → `dialogue-library.md`　句式/情绪 → `sentence-rhythm.md`、`show-emotion.md`
- 出海英文剧本：节奏更快、对白更口语，参 `english-webfic.md`



============================================================
# 错别字 + 敏感/违禁内容库（Proofread & Censor）

> 供 `proofread` / `submission` / `deslop` 调用。两部分：**错别字高频对**（可放心用）+ **敏感/违禁大类排查**（启发式安全网，非平台确切词库）。

> ⚠️ **重要边界**：平台（番茄/起点/晋江等）的**确切屏蔽词库是内部机密、动态更新**，谁也拿不到完整实时版。本库是按**公开审核常识**整理的排查框架，目标是"投稿前先自查、少踩明显的雷"，**不能保证命中平台后台的每一个词**。最终以平台实际审核结果为准。

---

## 一、错别字高频对（按句子意思判断，不是机械替换）

### 1. 同音误用（最高频）
| 易错 | 用法口诀 |
|---|---|
| 的 / 地 / 得 | 名词前“的”、动词前“地”、动词后补语“得”（漂亮的花 / 飞快地跑 / 跑得快）|
| 在 / 再 | “在”表正在/处所，“再”表又一次（在写 / 再写一遍）|
| 做 / 作 | 具体动作多用“做”（做饭做事），抽象/书面多用“作”（作为、作出、写作）|
| 须 / 需 | “必须”（一定要）/“必需”“需要”（需求）|
| 即 / 既 | “即”=就是/立刻，“既”=既然/既…又（即刻 / 既然）|
| 账 / 帐 | 钱用“账”（账户账目），布幔用“帐”（帐篷蚊帐）|
| 以 / 已 | “以”介词，“已”=已经 |
| 象 / 像 | 比喻/相似用“像”（像…一样）|

### 2. 形近误用
辩(辩论)/辨(分辨)/辫(辫子)；燥(干燥)/躁(急躁烦躁)；竟(竟然)/竞(竞争)；蓦(蓦然)/暮(暮色)；缘(缘分)/原(原因)。

### 3. 成语易写错
迫不**及**待（非"急"）、川流不息（非"穿"）、黄**粱**一梦（非"梁"）、再接再**厉**（非"励"）、走**投**无路（非"头"）、一**筹**莫展、信口**雌**黄、变本加**厉**、首**屈**一指、不**胫**而走。

### 4. 多字 / 漏字 / 重字 / 顺序
“他他走了”（重字）、“走了进去去”（多字）、“把饭吃”（漏"了/完"）、“我的妈妈的”（多"的"）。

### 5. 标点（与 `anti-ai-checklist.md` 七一致）
`...`/`。。。` → “……”；并列误用句号 → 顿号“、”；主引号用双引号""，单引号''只用于嵌套；正文不滥用【】。

---

## 二、敏感 / 违禁内容大类（按类自查 + 替换思路）

> 每一类给"为什么踩雷 + 怎么改"。不逐字列违禁词（无意义且易过时），按**类别**自查更可靠。

### 1. 涉政 / 时政
真实政治人物、政权、敏感历史事件、现实政治影射。
→ 网文一律**架空**：朝代、国名、人名全虚构；不影射现实政治。

### 2. 色情低俗 / 擦边
露骨性描写、性器官直写、未成年性相关（红线，绝不可碰）。
→ 情欲场景**点到为止/转场留白**；晋江等有"限制级"分区也需守线；番茄等免费向更严。

### 3. 暴力血腥 / 自杀自残
过度血腥细节、**自杀自残的具体方法步骤**、虐待细节。
→ 冲突写"结果与情绪"不写"操作教程"；不提供可模仿的具体方法。

### 4. 赌博 / 毒品 / 违禁品
赌术、制毒吸毒、违禁药物的**具体操作/配方/剂量**。
→ 剧情需要可"提及存在"，但不写可操作细节。

### 5. 封建迷信（与"修真设定"区分）
区别：**架空world的修真/玄幻法术=设定**，没问题；**引导读者现实中算命/跳大神/治病=迷信渲染**，踩雷。
→ 把超自然牢牢锁在架空设定里，别和现实生活的"求神治病"挂钩。

### 6. 真实品牌 / 商标 / 药名 / 真实人名地名
写真实品牌（可口可乐/某手机）、真实药名、真实明星/企业家姓名、真实小区/学校全名——易判**广告嫌疑或侵权**。
→ 一律换**虚构名**（"某品牌""临江市""第一中学"），或泛化。

### 7. 辱骂 / 歧视
脏话粗口、地域黑、性别/职业/群体歧视、人身攻击。
→ 角色"毒舌"可以有锋芒但不带真实歧视；脏话用"他骂了句粗话"带过或软化。

### 8. 价值观 / 三观红线
美化犯罪不受罚、宣扬极端报复/反社会、洗白施暴者、鼓励违法。
→ 爽文打脸/复仇没问题，但**别让"作恶且正确"成为价值导向**；坏人要有代价（也利于过审）。

### 9. 未成年相关（红线最严）
涉及未成年的性、恋爱擦边、暴力——平台零容忍。
→ 角色设定成年；校园文也守线。

---

## 二·补、番茄"发布"平台明确禁止的内容（长篇连载，来自发布页提示）

> 这几条是**番茄发布章节时官方列出的红线**，和上面 9 大类互补——尤其前 3 条是网文特有、容易忽略的。

1. **与小说情节无关的内容** → 删出正文。
   - 求过审、求票求订、请假说明、作者吐槽、小剧场、给读者的话——**一律不能塞进正文**；这些发到平台的"**作者有话说**"栏。
   - 检查：正文里有没有"跪求收藏""今天有事请假""作者君表示"这类出戏内容 → 标出移走。

2. **写作不规范、影响阅读** → 改规范。
   - **拼音/字母替代敏感词**（如用 `sǐ`、首字母 `JC`、谐音错字躲审）——平台明确禁止，别为躲审故意写不规范。
   - **乱码、不分段、无标点**：必须正常分段（段≤3行）、标点齐全（见上 §一 / `anti-ai-checklist` 七）。
   - 检查：有没有大段不分行、整段没标点、奇怪符号/乱码、拼音替代词。

3. **引导关注 / 留联系方式** → 全删。
   - QQ 群号、微信号、微博、公众号、各种"加我""进群""V我"——一律不能出现在正文。
   - 检查：扫数字串/字母ID/"群""加我""公众号"等关键词。

4. **违法违规内容**（对应上 §二 的 1/2/3/4/8/9，番茄措辞）：
   - 校园背景下的**未成年暴力**、宣扬淫秽色情/低俗/赌博/吸毒、渲染暴力恐怖、**教唆犯罪或传授犯罪方法**。
   - 提醒：角色设定成年；坏事写"结果与情绪"不写"可模仿的操作步骤"。

5. **宗教 / 迷信红线**：破坏国家宗教政策、宣扬宗教狂热、危害宗教和睦、宣扬邪教与封建迷信。
   - 提醒：超自然只锁在**架空设定**里，别和现实宗教/求神治病/算命挂钩。

---

## 三、自查清单（投稿前过一遍）
- [ ] 错别字：的地得 / 在再 / 做作 / 及急 等高频对，按句意核对
- [ ] 标点：省略号用……、并列用顿号、引号用弯引号""''（不用「」『』）、破折号极少
- [ ] 情节无关内容：求过审/请假/小剧场/作者吐槽——移出正文，发"作者有话说"
- [ ] 写作规范：正常分段、标点齐全、无乱码、**没有拼音/字母替代敏感词**
- [ ] 联系方式：正文没有 QQ群/微信/微博/公众号/"加我进群"
- [ ] 涉政：全架空，无现实政治影射？
- [ ] 色情/暴力/自残：有没有"可操作的具体细节"？删
- [ ] 真实品牌/人名/地名：换成虚构名了吗？
- [ ] 迷信/宗教：超自然锁在架空设定、没挂现实求神治病/宗教/邪教？
- [ ] 价值观：坏人有代价、没在宣扬违法/极端？
- [ ] 未成年红线：角色成年、无校园未成年暴力/擦边？

## 相关
- 投稿三章签约体检 → `skills/submission`、`submission-guide.md`
- 平台调性/分级 → `platform-profiles.md`；当下公开规范联网查 → `skills/trends`
- AI 味/文字手感 → `skills/deslop`、`ai-detector.md`



============================================================
# 句式节奏库（Sentence Rhythm）

> AI 写的句子"整齐划一、太顺"，像流水线；人写的句子**长短不均、有呼吸、有停顿、有断裂**。
> 这是"句子太顺"那条 AI 味的具体解法。供 `deslop` / `human` / `expand` 调用。

---

## 一、人写 vs AI 写（句式对照）

| 维度 | AI 短句 | 人写短篇 |
|---|---|---|
| 句长 | 多为 5–15 字短句，均匀 | **长短不一**，短句+长句混合，偶尔 50–60 字甚至更长 |
| 节奏 | 整齐划一 | 不均匀，**有呼吸感** |
| 修辞 | 直接简洁 | 偶有比喻、重复、内心独白（但不堆，见 `anti-ai-checklist`） |
| 情绪 | 明显但规范、每句说完 | 会拖、会断、会模糊，**话说一半** |
| 停顿 | 少 | 常用顿号、省略号、破折号、换行，模仿思考/呼吸 |

> 一句话：**句长不均 + 加停顿 + 情绪拖一拍/断一下**，就像人写的了。

---

## 二、5 条句式节奏改写法

### 1. 句长不均匀
- 短句与长句**交错**；该短就一两个字成句，该长就一口气 50–60 字不断。
- **避免每句长度都差不多**——整齐 = AI。
- 例：“他站住了。门后那道熟悉又陌生的影子，和他记忆里那个总在厨房哼歌、把最后一块排骨夹给他、临走还回头看一眼的人，慢慢重合，又慢慢碎开。他没动。”（短—长—短）

### 2. 用停顿标点做呼吸
- **省略号**……拖一下、留余地。
- **破折号**——转折、补充、被打断。
- **换行/单句成段**：制造停顿和重音。
- **顿号**用于并列（不是句号，见 `anti-ai-checklist`）。

### 3. 情绪不说完 / 话说一半
- “他张了张嘴，最后什么也没说。”
- “她想解释，可是……算了。”
- 内心独白突然中断，比说圆更真。

### 4. 节奏配情绪
- 紧张/爆发：短句、碎句、单句成段，砸下来。
- 舒缓/回忆/抒情：长句铺一铺，缓口气。
- **紧—缓—紧**交替，别一个节奏到底。

### 5. 允许一点口语化和"不完美"
- 偶尔的口语、自言自语感、轻微的逻辑跳跃，让它像人不像说明书（深层见 `human-texture.md`）。
- 注意：是"自然的不完美"，不是病句和错别字。

---

## 三、改写指令（喂给任何 AI 都能用）
> "句子长度不要整齐划一：短句与长句交错，偶尔出现 50 字以上的长句；适当用省略号、破折号、换行做呼吸停顿；人物情绪不必每句说完，可以话说一半或内心独白突然中断；保持原剧情和爽点，只调句式节奏，让它读起来像人写的、有呼吸感，而不是流水线短句。"

---

## 四、注意（别走另一个极端）
- 不是"全写长句"——是**长短交错**；通篇长句一样累。
- 停顿标点是调味，**别每句都……都——**，那又成了新的整齐。
- 番茄等快节奏平台仍以短句为主，长句少而精地穿插用。

---

## 相关
- 表面去 AI 味 → `skills/deslop`、`anti-ai-checklist.md`
- 深层人味/失控感 → `skills/human`、`human-texture.md`
- 情绪演出来 → `show-emotion.md`



============================================================
# 情绪外显库（Show, Don't Tell）

> 网文最忌"喊情绪"——"我很心疼""我好痛苦"。要把情绪**演出来**，让读者自己感受到。
> 供 `emotion` / `expand` / `deslop` / `dialogue` / `shuangdian` 调用。

---

## 一、核心原则

**不告诉读者"我什么感受"，而是展示"我的身体/动作/语言怎么了"，让读者自己得出那个感受。**

- ❌ 告诉（Tell）：“我很心疼他。”——读者无感。
- ✅ 展示（Show）：“我伸手想替他擦掉血，指尖碰到他脸的瞬间又顿住，最后只是把外套往他身上紧了紧。”——读者自己心疼了。

**为什么有效**：读者不爱被"通知"情绪，爱"亲眼看见"再自己感受。看见的情绪才可信、才代入。

---

## 二、展示情绪的 6 条通道

写情绪时，从这 6 条里挑 1–2 条具体化（别全堆，1-2 个最准的细节胜过一堆）：

1. **神态/微表情**：眼神、嘴角、眉头、视线落点（"嘴角扯了扯""别开眼""盯着一个点出神"）。
2. **小动作**：手、姿势、下意识的动作（"攥紧又松开""反复搓着杯壁""把烟摁灭"）。
3. **生理反应**：呼吸、喉咙、体温、眼眶、颤抖（"喉咙发紧""指尖发凉""眼眶热了一下"）。
4. **对话潜台词**：说反话/半句话/答非所问（难过时说"我没事，你忙吧"）。
5. **环境/物件烘托**（克制用）：用一个具体物件或动作折射，**别写无缘无故的比喻**（"那杯茶早就凉了，她也没动" 好过 "心如刀绞般凄凉"）。
6. **留白**：不解释，动作完就停（"她转身上楼，没回头。"）。

---

## 三、常见情绪 → 外显对照表（直接取用）

| 情绪 | ❌ 别写 | ✅ 这样演 |
|---|---|---|
| **心疼** | "我好心疼" | 伸手又收回；别过脸不让他看见红的眼眶；声音哑了一瞬；把外套替他拢紧 |
| **痛苦/难过** | "我好痛苦" | 笑比哭难看；指甲掐进掌心；喉咙像堵了东西；盯着一处失神；"扯了扯嘴角，挤出一个笑" |
| **愤怒** | "他很愤怒" | 拳头攥得咯咯响，指节发白；后槽牙咬碎；声音反而低下来；把杯子轻轻放下——太轻了 |
| **委屈** | "我很委屈" | 眼眶热了，仰头把眼泪逼回去；"我没事"说得太快；低头扒饭，咽得很慢 |
| **失望/心寒** | "我对他失望透顶" | 平静得反常；"我累了"；侧开身；把文件袋从门缝推回去 |
| **喜悦** | "我开心极了" | 嘴角压都压不住；走路带风；反复看手机那条消息；声音不自觉扬起来 |
| **紧张/害怕** | "我好紧张" | 手心出汗在裤子上蹭；反复咽口水；心跳声盖过别的声音；腿有点软 |
| **震惊** | "他震惊了" | 僵在原地；瞳孔骤缩；倒吸一口凉气；手里的东西啪地掉了 |
| **尴尬** | "气氛很尴尬" | 没人说话；茶杯碰桌面的声音格外响；他低头摆弄打火机 |
| **思念** | "我很想你" | 给那个再也不会回的号码发了条消息，又删了；留着他没喝完的那半杯 |
| **嫉妒** | "她很嫉妒" | 笑得很标准，眼睛没笑；指甲在掌心掐出月牙；"挺好的啊"语气淡了一度 |

---

## 四、改稿三步（把"喊"改成"演"）

1. **找**：圈出所有"我很X""他感到X"的直白情绪句。
2. **定**：想这个情绪下，身体/动作/语言会有什么真实反应（查上表）。
3. **换**：用 1–2 个具体细节替换那句直白；必要时加一句潜台词；**删掉"我很X"**。

> 例：“我很伤心，八年感情成了笑话。”
> → “我扯了扯嘴角，挤出一个笑。秦奈不知道，我下周也要结婚了，和别人。”

---

## 五、注意（别矫枉过正）
- **1-2 个准细节就够**，别一个情绪堆五个动作，那又成了油腻。
- **克制**：成年人的情绪是收着的，越克制越戳（尤其女频虐点）。
- **环境烘托要具体、要轻**，别变成"无缘无故的修辞"（见 `anti-ai-checklist.md`）。
- 极快节奏处（番茄打斗/打脸）可以直给一点，不必处处含蓄——看场景。

---

## 相关
- 情绪描写技能 → `skills/emotion`
- 去 AI 味（无缘无故修辞/语域）→ `anti-ai-checklist.md`
- 虐点（克制的失望）→ `trope-library.md`　台词潜台词 → `dialogue-library.md`



============================================================
# 网络热梗使用指南（Slang Guide）

> 热梗能让现代向网文有网感、贴近年轻读者，但**用错地方/用过量/用过气梗 = 立刻廉价又突兀**。
> 本库给"怎么用不突兀"的规则；**具体梗有时效性，靠 `slang` 技能联网实时搜**，别信写死的列表。

---

## 一、用得不突兀的 6 条铁律（核心）

1. **看题材**：现代都市/校园/职场/现实向/轻松搞笑 → 可用；**古风/玄幻/历史/正剧/严肃 → 基本不用**。现代网络梗塞进古风=污染语域，大忌（呼应 `anti-ai-checklist.md` 的"语域一致"）。
2. **贴人物身份**：年轻、有网感的角色才说网络梗；老人、古人、严肃/高位角色不说。一个 50 岁老干部不会冒出"City不City"。
3. **适量**：一篇撒 **1–3 个**就够。堆梗 = 廉价 + 过气快 + 像在硬蹭。
4. **避开快过气的**：用相对有生命力的；上周才火、靠单一事件的梗，下周就尬。**烂梗比不用更尬**。
5. **放进对话/心理，别硬塞旁白**：梗在角色嘴里、吐槽里才自然；作者旁白强行玩梗最出戏。
6. **服务情绪/人物**：梗要体现性格或推进情绪，不是为玩而玩、为蹭而蹭。

---

## 二、长青 vs 易过气

- **相对长青**（已沉淀进日常口语，风险低）：情绪价值、内卷、躺平、破防、emo、e人/i人、活人感、City不City（也在退）…
- **易过气**（火得快烂得快，用前必确认还在火）：当月新出的句式梗、谐音梗、特定综艺/事件梗。

> 经验：**越是"一句话场景梗"越短命，越是"一个概念词"越长青**。拿不准就别用，或用 `slang` 查它还火不火。

---

## 三、按平台/频道

- **番茄/下沉/年轻向**：可适度用直白热梗增加网感。
- **晋江/精品**：克制，偏生活化口语而非硬核网络梗。
- **知乎盐选/现实向**：可用，但要贴第一人称叙述者的身份和语气。
- **古言/玄幻/正剧**：不用现代网络梗。

---

## 四、当前热梗快照（会过期，仅示例，用前用 `slang` 刷新）

> 截至 2026 年初：活人感、赛博对账、情绪价值、City不City、高雅企鹅、如何呢又能怎、来财、村咖、浪浪山小妖怪 等。
> ⚠️ 这只是某一时刻的样子，**热梗每月在变，正式用前必须用 `slang` 联网核对当前是否还在火**。

---

## 相关
- 实时查梗/体检突兀 → `skills/slang`
- 语域一致（别让梗污染风格）→ `anti-ai-checklist.md`
- 现代向写作 → `skills/expand`、`skills/warmth`、`dialogue-library.md`



============================================================
# 投稿与过稿经验库

> 写得好 ≠ 签得了约。过稿是另一套游戏：编辑在 3 章内、读者在 3 分钟内做判断。
> 本库供 `submission` / `idea` / `review` 调用。各平台具体政策会变，**实时数据用 `trends` 联网核对**。

---

## 一、编辑/系统在看什么（签约判断点）

网文签约本质看**两个数据预期**：
1. **留存**：黄金三章能不能让读者点到第 4 章（收藏率/追读率）
2. **商业性**：题材是不是当下平台要的、爽点能不能持续供给

编辑快速过稿时盯的点（按顺序）：
- **前 3 句**：有没有立刻抓人（钩子）
- **第 1 章**：金手指/核心卖点上没上、主角立没立住
- **前 3 章**：有没有第一个小高潮、主线悬念清不清楚
- **简介/标签**：卖点一句话说得清吗、题材标签对不对平台
- **更新稳定性**：能不能日更稳定（签约后考核）

## 二、黄金三章过稿标准（自检清单）

- [ ] 第 1 句立危机或反差
- [ ] 第 1 章内金手指/核心设定上线（番茄）或最晚第 3 章（起点）
- [ ] 第 1 章主角有一个让人记住的点
- [ ] 第 3 章前有第一个明确爽点/小高潮
- [ ] 三章内主线悬念清晰（读者知道"接下来要看什么"）
- [ ] 每章章尾有钩
- [ ] 没有大段世界观说明文/背景交代（最大劝退点）

## 三、各平台投稿要点

| 平台 | 投稿要点 | 易拒原因 |
|---|---|---|
| **起点** | 重设定深度与文笔，男频玄幻/都市为主；签约看三章+大纲 | 节奏太慢、开篇铺垫太长、同质化 |
| **番茄** | 极致快节奏，第1章上爽点上钩；数据流（完读/追读）说话 | 开篇拖、爽点慢、单章太长 |
| **七猫** | 下沉爽文，套路直给，悬念前置 | 太文艺、不够直白 |
| **晋江** | 女频精品，重情感与人物，文笔在意 | 三观不正、人设崩、感情线弱 |
| **UC** | 落魄主角身怀绝技开局，狗血强冲突，中老年下沉 | 太文艺、冲突不够狗血 |
| **知乎盐选** | 第一人称短篇，开篇第一句埋悬念，段落≤3行 | 开篇不抓人、不够沉浸 |
| **Webnovel（出海）** | 男频系统/都市最吃香，爽点直给，适配翻译读者 | 文化梗太重、节奏慢 |

## 四、简介与标签（过稿的"门面"）

### 简介公式
```
[身份/处境钩] + [金手指/转折] + [核心爽点预期] + [悬念尾钩]
```
- 例（男频）：被未婚妻退婚当天，他觉醒了吞噬万物的系统。三年后归来，当年看不起他的人，跪着求他收下门票。
- 例（女频）：穿成恶毒女配的第一天，她就把剧本烧了。男主追妻火葬场？不好意思，姐忙着升级打脸。

### 标签
- 选 **3–5 个平台热门标签**，第一个标签=核心卖点。
- 标签要"对平台胃口"，用 `trends` 查当下热标。

## 五、签约后的更新考核
- **日更字数**：多数平台要求日更 3000–6000 字稳定。
- **断更红线**：签约期断更易解约，开书前先存稿 3–5 万字。
- **数据维护**：追读掉了要会救（用 `review` 诊断）。

---

## 相关
- 实时平台热度/标签 → `skills/trends`
- 黄金三章设计 → `skills/idea`、`skills/hook`
- 投稿前体检 → `skills/review`、`skills/annotate`



============================================================
# 网文起名库（Title Library）

> 书名是点击率的第一道关，也是算法识别题材的关键。本库专治"AI 味/大众味"书名。
> 供 `title` / `idea` 调用。

---

## 一、为什么 AI 起的名又土又大众（病根）

| 病症 | 例子 | 问题 |
|---|---|---|
| **抽象文艺** | 《浮世清欢》《岁月如歌》《暗夜微光》 | 没信息、没爽点、读者不知道是啥题材 |
| **烂大街通用** | 《重生之路》《逆袭人生》《命运转折》 | 烂大街、零记忆点、撞名一堆 |
| **没题材关键词** | 《迷局》《追凶》《真相》 | 算法识别不出题材，推不出去 |
| **没钩子** | 《我的修仙生活》 | 平淡，看不出爽在哪 |

**一句话**：AI 爱起"形容词+意境"的名；网文要的是"**关键词+爽点+钩子**"的名。

---

## 二、反 AI 起名 6 原则

1. **带题材关键词**：系统/重生/穿书/神医/读心/侧写/赘婿——让算法和读者一眼识别题材。
2. **带爽点或钩子**：无敌/首富/打脸/反派/跪求/倒计时/十年悬案——一眼看出爽在哪。
3. **要具体意象，不要抽象形容词**："恐怖屋""倒计时""地契"＞"惊魂""宿命""微光"。
4. **敢口语化、有网感**：敢用"我"开头、敢用数字、敢用反差和调侃。
5. **长度配平台**：番茄/七猫爱长名带卖点（一句话剧透爽点）；起点偏精炼有逼格。
6. **避开烂大街壳**：《重生之X》《最强X》《我的X生活》——要用就加新意，别裸用。

---

## 三、男频起名套路（附公式）

| 套路 | 公式 | 例 |
|---|---|---|
| 关键词+夸张 | 题材词 + 极致化 | 《史上最强炼气期》《全球高武》 |
| 第一人称口语 | 我 + 反差设定 | 《我有一座恐怖屋》《我能看到经验条》 |
| 身份反差 | 低身份 + 隐藏强 | 《赘婿》《大奉打更人》 |
| 开局体 | 开局 + 爽点 | 《开局一座山》《开局签到荒古圣体》 |
| 反套路调侃 | 吐槽感 + 反差 | 《这游戏也太真实了》《我的徒弟都是大反派》 |

## 四、女频起名套路（附公式）

| 套路 | 公式 | 例 |
|---|---|---|
| 穿书重生+爽点 | 穿成X后我Y | 《穿成恶毒女配后我躺赢了》《重生后我成了首富》 |
| 身份反差 | 反差身份词 | 《农门辣妻》《国民老公带回家》 |
| 番茄女频直白 | 关系+反转 | 《离婚后前夫跪着求复合》《被赶出家门后我嫁给了首富》 |
| 甜宠/古言 | 偏爱/独宠意象 | 《偏偏宠爱》《帝王的小娇妻》 |
| 系统+题材 | 我靠X系统Y | 《我靠读心系统破悬案》《种田系统让我富甲一方》 |

---

## 五、按题材的关键词池（起名直接取词）

- **系统流**：系统、签到、面板、任务、奖励、升级
- **推理/刑侦/心理**：悬案、侧写、读心、倒计时、凶手、法医、连环、卷宗、十年
- **都市男频**：战神、神医、赘婿、归来、最强、首富、打脸
- **玄幻仙侠**：宗门、灵根、无敌、镇压、万古、长生
- **女频现言**：闪婚、霸总、独宠、追妻、火葬场、离婚
- **女频古言**：宅斗、庶女、王妃、逆袭、毒、凤
- **穿书/重生**：穿成、重生、炮灰、女配、躺赢、改命

> 当下热门关键词会变，用 `trends` 联网查最新平台热词。

---

## 六、起名自检清单（出名前过一遍）
- [ ] 有没有题材关键词？（没有 = 算法瞎）
- [ ] 一眼看得出爽点/钩子吗？
- [ ] 是具体意象还是抽象形容词？（抽象 = 重起）
- [ ] 撞名吗？（太通用 = 重起）
- [ ] 长度合不合目标平台？
- [ ] 读一遍，像不像真人作者起的、有没有网感？

---

## 相关
- 起名/改名技能 → `skills/title`
- 题材关键词 → `genre-library.md`　平台风格 → `platform-profiles.md`　热词 → `skills/trends`



============================================================
# 套路元素库（Trope Library）

> 网文的"爽"建立在读者熟悉的套路上——套路不是贬义，是**与读者的默契契约**。
> 本库把 23 个核心爽点元素拆成"机制 + 部署方式 + 适配频道"，供 `shuangdian` / `outline` / `idea` 技能调用。

---

## 一、23 个核心爽点元素

> 种子清单来自作者素材库，下表为每个元素补全了**触发机制**与**部署建议**。

| # | 元素 | 触发机制（读者为什么爽） | 部署建议 | 频道 |
|---|---|---|---|---|
| 1 | **主角逆袭** | 弱→强的势能释放 | 开局压到最低，每卷抬一个台阶 | 男频核心 |
| 2 | **身份反转复仇** | 隐藏身份揭晓 + 清算 | 身份提前埋，揭晓压到高潮 | 通用 |
| 3 | **打脸反派** | 嘲讽者被实力碾压 | "嘲讽→沉默→碾压→围观惊呼"四拍 | 男频核心 |
| 4 | **反派自食恶果** | 因果回旋镖 | 反派的恶行成为压垮他的证据 | 通用 |
| 5 | **隐忍复仇** | 长期压抑的总爆发 | 苟越久，爆发越爽，注意别苟到读者弃书 | 男频 |
| 6 | **重生** | 信息差碾压 + 弥补遗憾 | 重生点选在"最痛的那一刻"前 | 通用 |
| 7 | **预知未来** | 先知视角的掌控感 | 预知≠万能，要留变数制造紧张 | 通用 |
| 8 | **时空穿梭** | 规则差带来的降维 | 用现代知识/未来情报碾压古人 | 通用 |
| 9 | **隐藏大佬** | 扮猪吃老虎的反差 | 低调铺垫越足，露锋时越爽 | 男频核心 |
| 10 | **策略布局** | 智力优越感 | 提前埋子，收网时一次性揭晓全盘 | 通用 |
| 11 | **身世揭秘** | 谜底揭晓的满足 | 分三段揭：误导→半真→全真 | 通用 |
| 12 | **逆境翻盘** | 绝境反杀的肾上腺素 | 把主角逼到"必死"再翻盘 | 通用 |
| 13 | **智斗反派** | 棋逢对手的博弈快感 | 反派要够聪明，赢得才有含金量 | 通用 |
| 14 | **逆天改命** | 对抗既定命运的爽 | 立"天命"为敌，主角偏要破局 | 玄幻 |
| 15 | **合作逆转** | 团队协力的燃 | 各展所长，缺一不可 | 通用 |
| 16 | **越级挑战** | 以弱胜强的张力 | 越级幅度=爽感，但要给合理性 | 男频核心 |
| 17 | **技能觉醒** | 能力解锁的成长感 | 觉醒卡在危机点，临门一脚翻盘 | 男频 |
| 18 | **系统设定** | 数值化的确定性奖励 | 任务→奖励闭环，给明确反馈 | 番茄核心 |
| 19 | **打脸群嘲** | 集体见证的羞辱反转 | 围观者越多，打脸越响 | 男频核心 |
| 20 | **智商碾压** | 信息/智力的单方面优势 | 让对手"自以为赢"再反杀 | 通用 |
| 21 | **时间回溯** | 重来一次的纠错爽 | 限制回溯次数/代价，制造取舍 | 通用 |
| 22 | **命运交织** | 多线收束的宿命感 | 早埋多条线，高潮处一齐收口 | 言情/群像 |
| 23 | **逆境压力** | 高压下的坚韧共鸣 | 压力要具体可感，不要空喊惨 | 通用 |

---

## 二、爽点节奏公式

### 2.1 三段式爽感闭环（单个爽点）
```
压抑（铺垫不公/嘲讽/危机）→ 蓄势（主角隐忍/布局/觉醒）→ 释放（打脸/翻盘/碾压）
```
- 压抑越具体，释放越爽。
- 蓄势别太长：番茄类 1–2 章内必释放，起点类可铺 3–5 章。

### 2.2 爽点密度（按平台）
- **番茄/短剧向**：几乎每章一个小爽点，3–5 章一个中爽点。
- **起点/精品向**：可以铺垫，但每 3 章必给一次明确情绪释放。
- 详见 [platform-profiles.md](../references/platform-profiles.md)。

### 2.3 爽点升级链（避免读者疲劳）
同一种爽点（如打脸）不能原地重复，必须**升级对象/规模/方式**：
```
打脸同窗 → 打脸长辈 → 打脸宗门 → 打脸天才 → 打脸大势力 → 打脸天道
```

---

## 三、反套路与新鲜感

读者既要"熟悉的爽"，又怕"老套"。破解：
- **旧套路 + 新外壳**：经典打脸放进"美食/种田/科技"等新题材。
- **预期违背**：让读者以为要套路化发展，临门一脚反转一次（不能常用）。
- **情绪真实**：套路是骨架，人物的具体反应和细节才是血肉。

---

## 四、虐点设计（女频核心：追妻火葬场）

女频的"爽"常常先靠"虐"垫——**虐得越深，后面反转/打脸越爽**。虐点和爽点是绑定的。

### 6 种经典虐点（追妻火葬场常用）
1. **公开场合的敷衍**：当众冷落/打脸女主，只甩一句"乖，等下一次"。
2. **偏爱与忽视的对比**：女主疲惫时，男主却去接别的女人。
3. **未来规划的落空**：从不谈结婚，却画饼"以后给你办完美婚礼"。
4. **态度的双标**：女主的情绪是"小心眼"，别人的暧昧是"不懂事"。
5. **自我价值的否定**：旁人贬低女主，伴侣默认不维护。
6. **回忆与现实的反差**：当年"背你一辈子"的承诺，成了如今的嘲讽。

### 虐点铁律
- **用细节代替喊口号**：不写"我很伤心"，写"我扯了扯嘴角，挤出一个笑"。
- **成年人的克制**：失望是"我累了""我侧开了身"，不是嚎啕大哭——越克制越戳。
- **虐为爽服务**：每个虐点都为后面的"清醒离场 / 打脸反转 / 男主追悔"蓄势。

### 虐→爽闭环（女频追妻火葬场公式）
```
男主渣/傲慢/双标(虐) → 女主清醒平静离场 → 信息差打脸(男主蒙在鼓里) → 男主追悔莫及 → 女主自我实现(过得更好)
```
- 核心：**男主前期多渣多傲慢，后期打脸后悔就多爽**；女主从"卑微等待"到"掌控人生"，读者跟着解气。
- 打脸优先用**信息差**（男主活在自己认知里，读者知道真相），比直接写"他后悔了"爽十倍。

---

## 相关
- 钩子结构见 [hook-library.md](../references/hook-library.md)
- 金手指（系统/重生等）的设计见 [goldfinger-types.md](../references/goldfinger-types.md)
- 男频/女频爽点差异见 [channel-guide.md](../references/channel-guide.md)



============================================================
# 反转回读卡

先摘一句前文原话，再从两种认知分别解释。若一句话必须删掉才能成立，优先补视角限制。若只有称谓改变，没有后续选择，考虑降为发现。

|层|旧认知和真相|铺垫与误导|揭露与解释|后果及返查|
|---|---|---|---|---|
|外|欠债 → 定期汇款|每月排队，亲戚催问|第六章出现收据，名字是收款人|暂停卖房，回查第二章对白|
|内|赡养亲人 → 兑现旧承诺|旧信只写姓氏|第九章信封合拢，两姓重合|重新决定公开范围，保留卖房压力|

成立需要重读自洽。局部可补为需修补。推翻已确认事实且无视角依据才判硬伤。



============================================================
# 温暖现实短篇库（Warm Realism）

> 写"有温度、有现实感、能落地"的短篇——**不狗血、不煽情、不说教、不鸡汤**。
> 番茄不吃大道理，所以温暖要**轻、具体、藏在细节里**。供 `warmth` / `expand` / `idea` 调用。
> 框架来自作者整理，⭐ 标记处为本插件补充的"情感处理"心得。

---

## 一、核心逻辑（记牢）

1. **故事为主，温暖为辅**：情绪/冲突/反转是燃料，温暖/思考是收束，给读者余味。
2. **现实意义 ≠ 苦难堆积**：不强行写惨、不刻意制造困境；写生活、写普通人的小选择就够。让人"看到生活，也看到希望"，比"哭得稀里哗啦"高级。
3. **人物有缺点但可被理解**：主角不全能，会成长/尝试/选择；配角不完美但行为合理。人性复杂，最终带出温暖。

### ⭐ 补充：温暖要"可信"的三条底层
- **温度藏在克制里，不在台词里**：一个不说话的小动作（默默把伞塞过去）＞一段暖心独白。让读者**自己**捂热那一下（呼应 `show-emotion.md`）。
- **先冷后暖，暖才有重量**：纯甜是假的。先有现实的累/委屈/孤独，再给一点点暖，对比之下那点暖才砸得到心里。
- **余味=不说满**：结尾留一个没说出口的善意 / 一个开放的小希望，让读者自己补完，比写全更暖。

---

## 二、人物技巧

| 技巧 | 做法 | 注意 |
|---|---|---|
| 平凡但有特点 | 普通学生/打工人/小人物 + 小兴趣/怪癖 | 别"天才"，让读者代入 |
| 弱点与成长 | 犹豫/胆小/会妥协 + 微小成长 | 成长不是开挂，是心理/情绪的微调 |
| 给每人动机 | 行为背后都有原因 | 不洗白、不刻意黑化 |
| 留余地 | 角色不必全圆满 | 让读者自己感受温度 |

---

## 三、情节技巧

1. **生活化细节撑故事**（代替空洞抒情）：熬夜加班的外卖、微信删了又重写的消息、独自排队看病的狼狈。
2. **小冲突 + 小反转**（不用大灾大难）：同事不理解→忍一忍→意外得到支持；网恋失望→收获现实里的小温暖。
3. **现实逻辑 > 爽文逻辑**：遇困难→尝试→屡碰壁→学会妥协/微小成长。**避免"贵人出现+一夜开挂+圆满结局"**。
4. **温暖收束**：结尾留一线温度或希望；不必全圆满，但让人读完安心/微笑/有共鸣。

### ⭐ 补充：温暖的常见"载体"
陌生人的小善意 · 家人不说出口的爱 · 自己跟自己和解 · 把委屈咽下后的一个小确幸 · 一件被默默记住的小事。选 1 个做收束就够，别堆。

---

## 四、主题与意义

- **先定核心主题**：想让读者感受到什么？例："普通人的努力也有价值""善意可以被传递""小选择也能改变心境"。
- **用故事展现，不直白说教**：不写"你要善良/努力/勇敢"，让角色的行为和结果替你说。
- **模糊与多元**：允许遗憾、无力、失败，但保留温暖亮点。

### ⭐ 反鸡汤的具体手法
把道理**翻译成"一个具体的人做了一件具体的小事"**。
- ❌（鸡汤）"善良总会被这个世界温柔以待。"
- ✅（落地）"她把多打的那份粥推给隔壁桌的老人，没说话，低头继续扒自己的饭。"

---

## 五、结局模板

| 类型 | 写法 | 核心温度 |
|---|---|---|
| **成长式** | 问题没全解决，但心态/选择成熟了 | 给希望，示范心态成长 |
| **释怀式** | 接受遗憾，放下执念 | 生活不完美，但能继续向前 |
| **平凡式** | 回归日常，普通却安心 | 小温暖 + 真实生活感 |

> 温度要点：结尾让人**轻微释怀或微笑**，而不是悲伤或高喊口号。

---

## 六、避雷

1. 强行煽情/鸡汤 → 割裂故事质感
2. 过度狗血 → 冲突离谱、失真
3. 人物非黑即白 → 忽略人性复杂
4. 剧情只为刷爽点 → 刺激完很空

### ⭐ 但别走另一个极端
温暖向**不等于没钩子、没冲突、平平淡淡**。番茄仍要追读：开头照样要钩子、要一个具体的小困扰勾住人，只是**收束**用温暖而非打脸。温暖 ≠ 平淡。

---

## 七、可落地模板（Quick）

**人物**：主角=普通+弱点+微小成长；配角=有动机+有瑕疵；关系=微冲突+小温暖。
**情节**：起(普通生活+小困扰) → 承(困扰升级/冲突) → 转(尝试/碰壁+小亮点) → 合(结局落地+留温暖余味)。
**每篇三件套**：1–2 个生活小细节强化现实感；1 个情绪反转强化冲击；结尾 1 个温暖亮点。

> 一句话：**写普通人的小困境+小冲突+小成长，用生活细节和温暖亮点收束，让读者在轻松阅读中看到现实、感受共鸣、带走余味。**

---

## 相关
- 温暖现实技能 → `skills/warmth`
- 温度靠"演"不靠"喊" → `show-emotion.md`　对话潜台词 → `dialogue-library.md`
- 现实向题材/平台 → `genre-library.md`、`platform-profiles.md`（知乎盐选现实向也吃这套）



============================================================
# 交汇排程

先统一日期、时区、卷次，再按本地时刻写场景。每线记录“章序 / 真实区间 / 人与阵营 / 当前目标和情绪 / 获得消息 / 依赖 / 下次出现”。倒叙用双时间戳。汇合时取所有必需前件最晚完成时间再加传递延迟。

甲九点到，乙九点十分才装船，装船后需一刻钟。约在九点二十会合不可行，最早九点二十五。把甲的等待写成一次会影响乙的选择。



============================================================
# 世界观先行库（World Engine）

> 玄幻/仙侠/历史/电竞/战争/末世这类**强设定**题材，大作者多是"**世界观先行**"——先把世界规则搭好，人物再在里面活动，写出来才不逻辑崩。
> 供 `world` / `outline` / `memory` / `continuity` 调用。与 `project-memory.md` 配套：这里定**怎么搭世界**，那里定**存哪**。

> ⚠️ 老实说一句：提示词/技能工具**没有真正的"自动注入 + 世界推演引擎"**（那是代码层的事）。本库给的是**可落地的工作流 + 档案结构 + 写章前核对清单**——靠"档案当单一事实来源 + 每章核对"达到同样效果，不靠假装的 simulation。

---

## 一、世界设定模块（搭骨架，存进 00_设定.md 或 大长篇拆 08_世界观.md）

强设定题材建议覆盖这几块；每块给**唯一标签**便于跨章引用（如 `#力量-炼气`、`#势力-天剑宗`、`#地理-北城`）：

| 模块 | 要点 | 标签例 |
|---|---|---|
| 力量/武学/魔法体系 | 境界阶梯、能力规则、上限与代价 | `#力量-金丹` |
| 种族/势力 | 各方立场、强弱、与主角关系 | `#势力-魔门` |
| 政治体系 | 谁掌权、规则、禁忌 | `#政治-皇权` |
| 经济体系 | 货币、资源、稀缺品（灵石/筹码/粮草）| `#经济-灵石` |
| 地理地图 | 关键地点、距离、势力范围 | `#地理-北城` |
| 历史大事记 | 开局前发生过什么、留下的伏笔 | `#史-灭门案` |

每个条目写：**标签 + 描述 + 规则(可触发/可引用) + 关联时间线**。

> 不是题材都要全建：都市/言情把"力量体系"换成"圈层规则/职场规则"即可；短篇只需一句话世界设定。

---

## 二、世界状态随章变化（World State，存进 07_时间线.md）

静态世界会崩。世界要随剧情**变状态**，并约束人物能做什么。按章记关键状态：

```
# 世界状态（随章更新，挂在时间线上）
- 第1章  战争爆发=是；北城损毁=20%；主角位置=进入北城
- 第8章  北城损毁=60%；粮道断=是；天剑宗闭山=是
- 第12章 北城沦陷；幸存者南迁
```

好处：人物行动**依赖世界状态**——防"主角去北城，可北城上一章已被夷平/根本没提过它存在"。

---

## 三、人物与世界耦合（能力受规则约束）

人物不孤立，要和世界规则绑定，胜负才可信、金手指才不飞天：
- **能力符合体系**：火焰剑伤害有区间，下雨/水属性场地里要打折——别无视自己定的规则。
- **行动受地理/政治限制**：去某地要路程、要通行、要避开某势力，不能瞬移无视。
- **可触发事件随世界状态变**：北城沦陷后，"在北城买装备"这条路就没了。

> 这条和 `goldfinger`（金手指要有门槛/代价）、`continuity`（战力一致/资源变化）是一伙的：**先立规则，再守规则**。

---

## 四、背景驱动剧情（写每章前，先问世界四问）

写第 N 章前，先核对（这就是"写前注入"的人工版）：
1. **当前世界状态是什么？**（看 07_时间线 的世界状态最新行）
2. **主角此刻在世界里能做什么 / 不能做什么？**（受体系/地理/政治/资源限制）
3. **本章冲突点从世界规则里长出来吗？**（而不是凭空塞）
4. **环境/天气/地形对这章的情绪或战斗有什么影响？**（让环境推进剧情，别只写景，见 `ai-detector.md` 环境审计）

把这四问的答案塞进写作提示，生成的内容就不会脱离世界逻辑。

---

## 五、世界先行 vs 人物先行（怎么选）
- **世界先行**：玄幻/仙侠/历史/战争/末世/电竞——规则即看点，先搭世界。
- **人物先行**：言情/都市情感/短篇——情绪即看点，先立人物，世界够用就行（一句话设定）。
- 长篇即便人物先行，也要有**最小世界一致性**（地理/时间/规则别穿帮）。

## 原则
- **档案 = 单一事实来源**：世界设定一旦定，写正文对照它；要改先改档案再写。
- **先立规则，后守规则**：定了"下雨火系减伤"，全书就认。
- **世界要活**：随章更新世界状态，别留个一动不动的背景板。
- 别过度：强设定也要服务爽点和追读，世界观是地基不是展览馆——读者要故事不要设定集。

## 相关
- 搭世界技能 → `skills/world`
- 存世界设定/状态 → `skills/memory`、`project-memory.md`（00_设定 / 07_时间线）
- 世界状态一致性核对 → `skills/continuity`、`continuity-check.md`
- 金手指规则与代价 → `goldfinger-types.md`　环境别注水 → `ai-detector.md`



============================================================
# 网文写作基本功（教学库）

> 给新手的网文写作入门知识，供 `coach` 教学技能调用。讲原理，不只是给套路。
> 进阶细节散落在各专项库（hook/trope/goldfinger/platform/channel/xiushi-ci/submission）。

---

## 一、网文和传统小说的根本区别
- **商品属性**：网文是连载商品，读者随时能划走，**留人 > 文笔**。
- **即时反馈**：每章都在被数据检验（追读/完读/订阅）。
- **爽感驱动**：读者花钱买"爽"和"代入"，不是买"深刻"。
- 结论：先学会"留住读者"，再谈艺术性。

## 二、六大基本功

### 1. 开篇与黄金三章（决定收藏）
- 前 3 句立危机/反差，前 3 章给第一个小高潮。
- 最大新手错误：开头写大段世界观/背景介绍 → 必劝退。
- 练法：把第 1 章第一句改 5 版，挑最抓人的。→ 配 `hook`

### 2. 爽点与节奏（决定追读）
- 爽点 = 压抑→蓄势→释放。压抑越具体，释放越爽。
- 节奏要有呼吸：紧（冲突）—缓（日常）—紧。
- 打脸记得写"围观反应"，那一拍最爽最易漏。→ 配 `shuangdian`、`annotate`

### 3. 金手指与人物（决定能不能立住）
- 金手指是放大器，放大主角的努力和选择，别让主角变工具人。
- 人物要有记忆点 + 主观能动性 + 成长弧光。→ 配 `goldfinger`、`character`

### 4. 大纲与伏笔（决定会不会烂尾）
- 先有骨架再填肉；埋的每个坑都要记在伏笔总表里。
- 主线悬念要清晰，让读者始终知道"接下来看什么"。→ 配 `outline`

### 5. 文笔与手感（决定读感）
- 网文文笔 = 短、快、狠、活。多对话动作，少抒情排比。
- 修饰词要稀疏、峰值集中，过量=油腻+AI 味。→ 配 `deslop`、`xiushi-ci`

### 6. 投稿与平台（决定能不能变现）
- 不同平台要不同的节奏和题材，投稿前按签约标准自检。→ 配 `submission`、`trends`

## 三、新手十大常见错误
1. 开篇大段背景/世界观说明文
2. 金手指太万能、无代价、获取随意
3. 主角被外挂牵着走，没有自己的选择
4. 爽点太慢，铺垫太长（尤其番茄类）
5. 章尾平淡收尾，没有钩子
6. 埋了坑忘了填（伏笔不回收）
7. 反派太弱，主角赢得没含金量
8. 人物前后不一致（OOC）
9. 修饰词堆砌，辞藻华丽但没节奏
10. 不看平台，一套写法投所有站

## 四、给新手的心态建议
- **先完成，再完美**：写完一本烂书 > 改十个开头。
- **日更习惯 > 灵感**：签约后靠的是稳定更新。
- **数据是老师**：追读掉了别玻璃心，用 `review` 找原因。
- **模仿是起点**：先拆爆款学结构，再谈原创。

---

## 相关
- 教学技能 → `skills/coach`
- 各专项库见 references 目录



============================================================
# 修饰词库（爽文短平快"味儿"词）

> 修饰词是爽文的"味精"——同一句话，加对修饰词就有爽感、有画面、有节奏。
> 短平快爽文尤其爱用：强化程度、外显情绪、加快节奏。本库供 `annotate` / `expand` / `deslop` 调用。
> ⚠️ 修饰词是调味，不是主菜。过量堆砌反而油腻、显 AI 味，原则是"该狠的地方狠，平铺处留白"。

---

## 一、程度强化词（让动作更"猛"）

> 用在动作/变化前，瞬间提速、加力。短平快爽文高频。

`猛地` `骤然` `霎时` `轰然` `生生` `狠狠` `死死` `活活` `硬生生` `直接` `瞬间` `刹那` `陡然` `蓦地` `登时` `一把` `劈手`

- 例：他**猛地**抬头 / **一把**攥住 / **生生**扛下这一掌 / **直接**懵了

## 二、围观反应词（打脸爽点的"放大器"）

> 打脸/震撼时，写旁观者的生理反应，爽感翻倍。这是爽文最爱、新手最常漏的一类。

`倒吸一口凉气` `头皮发麻` `瞳孔骤缩` `浑身一颤` `脸色煞白` `僵在原地` `下巴差点掉地上` `后背发凉` `心头一震` `鸦雀无声` `死一般的寂静` `咽了口唾沫` `腿一软`

- 例：全场**死一般的寂静**，所有人**瞳孔骤缩**，那名长老**踉跄后退**，**咽了口唾沫**。

## 三、神态/语气词（立人设、添阴狠或淡定）

`阴恻恻` `冷冷` `淡淡` `懒洋洋` `似笑非笑` `嗤笑` `挑眉` `眯眼` `勾唇` `嘴角一扯` `不咸不淡` `皮笑肉不笑`

- 例：他**淡淡**扫了一眼 / **似笑非笑**地开口 / **嗤笑**一声："就这？"

## 四、拟声词（加画面和冲击）

`咔嚓` `轰隆` `砰` `噗` `咚` `嗤啦` `哐当` `咯吱` `嗖`

- 例：**咔嚓**一声，骨头应声而断 / **噗**地喷出一口血

## 五、爽点短句/口头词（短平快节奏神器）

> 单独成句、单独成段，制造停顿和冲击。

`就这？` `不过如此。` `找死。` `太慢了。` `结束了。` `轮到我了。` `现在，` `而这，仅仅是开始。`

- 用法：长句铺陈后，突然甩一个三字短句独占一段，节奏感拉满。

## 六、修饰词使用三原则

1. **稀疏使用**：一段最多 2–3 个强修饰词，否则油腻、廉价、AI 味重。
2. **峰值集中**：把最狠的修饰词留给爽点/打脸/高潮的那一两句，平铺段落要克制。
3. **频道有别**：
   - **男频**：强化词 + 围观反应 + 拟声词为主，要"猛、爽、燃"。
   - **女频**：神态/语气词 + 情绪细节为主，要"解气、体面、有张力"，少用拟声轰炸。

---

## 相关
- 标注与建议修饰词 → `skills/annotate`
- 写正文时的用词 → `skills/expand`
- 过量修饰词=AI 味，清理 → `skills/deslop`
