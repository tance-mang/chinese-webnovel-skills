# 在各家 AI 里用"网文工坊"

## v1.0.0 · 专项写作 / Specialist workflows

[完整目录](../exports/catalog.md) · [独立安装](../docs/AGENTS-SETUP.md) · [原创案例](../docs/BENCHMARK.md)

网页在创作工具箱筛选悬疑与强逻辑、专业与核查，或打开文章论证和剧情逻辑审查。选择作品后填写任务，例如“天文学，检查角色说的三光年”。专项会附对应方法和匹配的职业卡，预览可检查。附章节需主动勾选。推演档案可按表录入、下载明文 JSON 或 Markdown。导入结构化建议会把记录降为计划，核准后才进入上下文。写作建议历史与正文独立。

在仓库根目录用 Python 运行 `python cli/webnovel.py --list` 查看技能，`--version` 查看版本。配置服务后，可用 `python cli/webnovel.py --workflow mystery "列出两种解释"` 发送一次请求。交互时可明确用 /narrative-logic、/mystery、/plot-twist、/profession、/factcheck、/multiline、/character-strategy、/micro-detail、/article、/audit。自然语言按关键词匹配，歧义时优先指定命令。通用聊天模型按平台能力导入 instructions.md 与两份 knowledge 文件，超出上下文时只提供需要的技能与资料。

Choose a tool, review the request, then send it to your provider or copy the prompt. Select a field by name, for example astronomy. Use /article for argument analysis or /audit for plot diagnostics. Ledger downloads contain plain text. Model proposals require explicit confirmation.


> 这套方法论**和模型无关**——任何能"设系统提示词"或"建自定义智能体"的 AI 都能用。
> Claude 是原生插件形态；其它模型用本目录的 3 个文件：
> - `instructions.md` —— 指令（智能体的"大脑" / 系统提示词）
> - `knowledge-skills.md` —— 21 个技能工作流（知识库）
> - `knowledge-references.md` —— 18 个知识库（知识库）
>
> 所有文件由 `python tools/build_exports.py` 自动生成，**改了插件重跑一次就同步**。

---

## 通用规律（看这一条基本就够）

| 你的 AI 支持… | 怎么用 |
|---|---|
| **建自定义智能体**（Custom GPT / Gemini Gem / 豆包/通义/智谱/文心 智能体） | 指令框粘 `instructions.md`，知识库上传两个 `knowledge-*.md`。一次配置，长期用。 |
| **只能设系统提示词**（API、部分网页的"系统设定"） | 系统提示词放 `instructions.md`；要用到的知识库段落按需贴。 |
| **啥都不支持，只能聊天** | 新对话第一条粘 `instructions.md`；支持传文件就把两个 `knowledge-*.md` 传上去，否则用到哪段贴哪段。 |

---

## 分平台具体步骤

### 🟣 Claude（原生，最佳）
Claude Code 里 `/plugin marketplace add tance-mang/chinese-webnovel-skills` + `/plugin install webnovel@webnovel-studio`。直接 `/webnovel:xxx`。

### 🟢 ChatGPT
- **Plus**：Explore GPTs → Create → Configure，指令粘 `instructions.md`，Knowledge 上传两个 `knowledge-*.md`。
- **免费**：用 Projects 或新对话粘指令。

### 🔵 DeepSeek（中文写作强，推荐）
- **网页 chat.deepseek.com**：新建对话，**上传**两个 `knowledge-*.md`，再把 `instructions.md` 作为第一条消息发出去。
- **API**：`system` 角色放 `instructions.md`，知识库随消息带上或检索。
- 国内访问稳定，写中文网文质量高。

### 🟡 Gemini（Google）
- **Gemini 网页 → Gems（自定义 Gem）**：新建 Gem，指令粘 `instructions.md`，上传两个 `knowledge-*.md`。用法同 Custom GPT。
- **Google AI Studio**：System instructions 字段放 `instructions.md`，可上传文件；免费额度大，适合长文。
- 需要梯子。

### 🟠 Kimi（月之暗面，长上下文）
- 网页传两个 `knowledge-*.md` 文件 + 粘 `instructions.md`；或用"Kimi+"建智能体。
- 超长上下文，适合整本大纲/全书设定常驻。

### 🔴 国产智能体（豆包 / 通义千问 / 智谱清言 / 文心一言）
这几家都有"创建 AI 智能体/智能体中心"：
- **人设/指令**：粘 `instructions.md`
- **知识库**：上传两个 `knowledge-*.md`
- 没有智能体功能的，就新对话粘指令 + 传文件。
- 优点：国内免实名梯子、访问稳。

---

## 哪个 AI 写网文更合适？

| AI | 特点 | 适合 |
|---|---|---|
| Claude | 超长上下文、长文连贯最稳、原生插件 | 海外、长篇、全流程 |
| DeepSeek | 中文网文质量高、便宜、国内稳 | 国内主力码字 |
| Gemini | 免费额度大、长上下文 | 海外、整本设定 |
| Kimi | 长上下文、传文件方便 | 喂整本参考 |
| 豆包/通义/智谱/文心 | 国内稳、有智能体 | 国内日常 |
| ChatGPT | 生态成熟、Custom GPT 好用 | 习惯 ChatGPT 的 |

> 海外用 Claude/ChatGPT/Gemini，国内用 DeepSeek/Kimi/豆包——**一套方法论，哪个顺手用哪个**。

---

## 保持同步
加了新技能后，跑 `python tools/build_exports.py` 重新生成，把新的两个 `knowledge-*.md` 重新上传到你的智能体即可。指令 `instructions.md` 一般不用动。

## Codex 与 Grok 使用

在 Codex 中打开仓库，告诉它先读目标技能的 `SKILL.md`，再按文中引用加载相关参考库。例如：“使用 `skills/english/SKILL.md` 的 adapt，保留中国背景，先给改编决策表。”默认把正文、说明和作者待确认项分别交付。

Grok 聊天可手动提供本目录的指令和知识库。程序调用 xAI 可用 [Grok 快速开始](../cli/README.md#grok-快速开始)；用 Grok Bot 做研究或独立审稿请看[任务文件交接](../integrations/grokbot/README.md)。
