# 网文工坊网页版 / WebNovel Studio Web

## v1.0.0 · 专项写作 / Specialist workflows

[完整目录](../exports/catalog.md) · [独立安装](../docs/AGENTS-SETUP.md) · [原创案例](../docs/BENCHMARK.md)

网页在创作工具箱筛选悬疑与强逻辑、专业与核查，或打开文章论证和剧情逻辑审查。选择作品后填写任务，例如“天文学，检查角色说的三光年”。专项会附对应方法和匹配的职业卡，预览可检查。附章节需主动勾选。推演档案可按表录入、下载明文 JSON 或 Markdown。导入结构化建议会把记录降为计划，核准后才进入上下文。写作建议历史与正文独立。

在仓库根目录用 Python 运行 `python cli/webnovel.py --list` 查看技能，`--version` 查看版本。配置服务后，可用 `python cli/webnovel.py --workflow mystery "列出两种解释"` 发送一次请求。交互时可明确用 /narrative-logic、/mystery、/plot-twist、/profession、/factcheck、/multiline、/character-strategy、/micro-detail、/article、/audit。自然语言按关键词匹配，歧义时优先指定命令。通用聊天模型按平台能力导入 instructions.md 与两份 knowledge 文件，超出上下文时只提供需要的技能与资料。

Choose a tool, review the request, then send it to your provider or copy the prompt. Select a field by name, for example astronomy. Use /article for argument analysis or /audit for plot diagnostics. Ledger downloads contain plain text. Model proposals require explicit confirmation.


[打开创作网页](https://webnovel-studio-6js.pages.dev/) · [隐私与安全说明](SECURITY.md) · [实测记录](TESTING.md) · [调研与范围](RESEARCH.md)

白色创作工作台，无广告、不强制账号、自带 API。直接复用仓库的 47 个 Skill 和 104 份参考库，保留原有 Claude Code 插件、CLI 和 Python 工具。

## 创作首页与类型入口

首页直接提供四种创作入口：长篇小说、短篇小说、影视/短剧剧本、AI漫剧/分镜；另外提供英文国际创作和边学边写。入口会带入实际类型、篇幅、分集参数、对应 Skill 与初始任务，保留作者修改权。

侧边导航分为“开始创作”“我的作品”“题材灵感”“改编工作室”“全部创作工具”。书库支持按长篇/短篇/剧本/漫剧筛选与作品名搜索。题材目录的组合可以带入新建表单，再自由调整全部51个题材、人物结构和感情线。

在改编工作室选择来源作品、具体章节和目标形式，会复制成独立改编项目：仅包含所选章节和已确认人物、世界规则，保留原稿；复制不立即请求AI。进入剧本/分镜工作区后，仍先预览、确认发送，再由作者决定采用结果。漫剧制作资料、提示词、JSON与SRT是当前输出，图片/配音/成片渲染由外部工具完成。

## 打开即写，不用密码

无需注册或设置密码，首次打开自动创建本地空间，以后自动恢复作品。作品仍用浏览器 Web Crypto 加密存储，密钥由当前浏览器保管；这不是身份验证，能使用同一浏览器配置文件的人也能打开作品。已去掉日常锁定、空闲锁定和更换工作台密码入口。

两个浏览器的数据互相独立，不能仅靠免密码自动共享。点击“下载作品备份”，在另一个浏览器点击“导入作品备份”即可，无需密码。导入会替换目标浏览器的版本，先确认哪份更新，必要时先给目标版本下载备份。普通备份是明文，不含应用保存的 API Key；不要公开上传。如需保护备份文件，可在“本地与备份”主动选择“可选：加密备份文件”，该密码只用于文件导入，不影响日常写作。

旧版已经加密的作品需原密码或恢复密钥迁移一次；迁移后自动打开。迁移前的旧库另存本地副本，也可下载。暂时不迁移时，可选择“保留旧库副本，开始空白创作”，不会尝试解密旧作品。忘记旧密码的旧作品不能绕过加密找回。

固定使用同一正式网址；本地版、预览域名、不同浏览器和设备各有独立空间。不要清理站点数据来刷新网页，以免删除作品和本机密钥。没有云端账号、服务器作品库或跨浏览器自动同步。

## 本地运行

安装 Node.js 22 或更新版本，下载**完整仓库**并解压。Windows 双击本目录 `start.bat`；macOS/Linux 运行 `sh web/start.sh`。不需要安装 npm 依赖。打开 `http://127.0.0.1:4173`。不要直接双击 HTML 文件。

```sh
cd web
npm ci --ignore-scripts # Development tests: Node 22.22.2+ or 24.15+
npm test
npm run build
npm run preview
```

打开后直接新建作品即可写作。写完后从“本地与备份”下载作品备份；浏览器数据不是永久备份。

## 可用流程

1. 作品设定中分别选择语言、市场、题材、人物结构、感情线、视角、目标篇幅及教学开关。支持 51 个题材标签交叉组合，女频不自动加恋爱。
2. 正文自动加密保存；章节拖拽/按钮排序、分卷、专注、字号/行距/宽度、版本、回收站、全书查找替换、TXT/Markdown 导入、TXT 与项目 JSON 导出/导入。
3. 人物、大纲、时间线、伏笔、世界规则、资源和投稿记录分别管理。计划、已确认和废弃分开，事实可锁定；人物关系建立实际连线。
4. 题材引擎提供 10 组专属表单：公路求生、副本、规则诡异、系统数值、穿越世界线、成长群像、修炼势力、经营生产、悬疑证据、短篇反转。按题材建议开启，也可关闭。
5. 连接自己的模型，选择 Skill 或快捷任务。先预览完整指令、目标服务商和模型，再确认发送。只附当前作品的已确认资料；正文与历史参考库分别主动勾选。自定义 Skill 仅作为文本偏好，不执行代码。
6. AI 结果先保存为建议，保留最近 10 份完整结果，可并排比较。作者采用后新增章节，不覆盖正文。结构化 JSON 建议先检查、预览，再导入为计划条目；可复制导入窗口给出的格式要求模型输出。
7. 小说可改编剧本、分镜，维护角色/服装/场景、音画提示词和授权来源；导出制作 JSON 包和 SRT 字幕。实际图像、配音、视频渲染交给作者选择的外部工具。
8. 发布准备汇集官方入口和投稿记录。AI 校对、改编、翻译和教学可走原有 Skill；本地诊断检查结构化时间/地点/因果、资源、伏笔、重复句及 12 项描述性文风统计，不作 AI 作者判定。

“手动”只执行当前任务；“快速方案”先产出可编辑方案；“深度确认”先查缺口并等待作者选择。它们是同一工作台中的操作方式，不是自动发布流水线。

## 接 AI

预设 DeepSeek、Kimi、千问、豆包、GLM、硅基流动、OpenAI、Grok、Claude、Gemini、OpenRouter、Ollama/LM Studio 与自定义地址。支持 Chat Completions、Responses、Anthropic Messages、Gemini 的文本流接口，可查询模型，也可手填账号实际支持的模型 ID。预设不保证服务商永远保持地址、计费、模型或 CORS 策略不变。

公开网页直连模型；服务商阻止 CORS 时，本地版会自动使用本机中转。中转只监听 `127.0.0.1:4173`，检查来源、主机名、临时会话令牌、请求大小、目标主机白名单，不保存密钥或请求日志，不部署到 Cloudflare。自定义中转目标需在启动前设置 `WN_RELAY_HOSTS` 为可信主机名（逗号分隔），默认只允许预设服务商，以及本机 11434/1234 端口。不要将本地端口映射到公网。

API Key 默认仅留在当前打开的页面；可主动选择加密保存在此浏览器中，同一浏览器配置文件的使用者可以访问。没有开发者公共 Key、免费生成额度或自动换模型。服务商按自己的规则收费，取消请求不能保证免除已发生费用。

## 部署与后续更新

当前站点为 Cloudflare Pages Direct Upload。无需购买应用服务器，Cloudflare 只接收静态程序，不接收保险库。实际免费额度与中国大陆访问情况见 [调研](RESEARCH.md)。

```sh
cd web
npm test
npm run build
npx wrangler pages deploy dist --project-name webnovel-studio --branch main
```

首次部署已通过作者现有的本机 Cloudflare 登录进行。凭据不入仓库。本项目当前**不是** Cloudflare Git 集成项目，不会仅因 push 自动上线。仓库工作流自动测试和构建；若未来配置 Pages 部署 Token 和账户 ID，工作流可自动部署，参见 `.github/workflows/web.yml`。不要把个人 OAuth 登录文件上传到 GitHub。

## English

Use the language switch to select English independently of your story language or market. The static, ad-free workspace opens without a password and stores encrypted work with a browser-held key. Anyone using the same browser profile can open it. Bring your own API key; review each outgoing prompt before sending. A provider receives the plaintext you select. Download regular story backups (plaintext, without saved API keys) to move work between browsers. Password-protected file backups are optional. No account or server-side manuscript library is required.

Run the complete repository with Node 22+: `cd web && npm run build && npm run preview`, then open `http://127.0.0.1:4173`. The optional loopback connector handles supported providers that block browser CORS. Novel editing, records, genre modules, screenplay planning and exports work without a paid AI connection. Image/video rendering, automated submission and cloud synchronization are not implemented.
