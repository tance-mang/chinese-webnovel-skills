# 网文工坊网页版 / WebNovel Studio Web

[打开创作网页](https://webnovel-studio-6js.pages.dev/) · [隐私与安全说明](SECURITY.md) · [实测记录](TESTING.md) · [调研与范围](RESEARCH.md)

白色创作工作台，无广告、不强制账号、自带 API。直接复用仓库的 39 个 Skill 和 35 份参考库，保留原有 Claude Code 插件、CLI 和 Python 工具。

## 创建、解锁和保存

这里没有网站账号注册或服务器登录记录。“首次使用”只创建一次本地加密空间；以后检测到同一浏览器中的保险库，会显示“用原密码解锁”。无需每次重新设置密码。新密码至少 12 个字符，两次输入须一致；解锁时使用原密码或恢复密钥。

密码不是邮箱登录密码，站点不保存明文密码。作品和解锁所需加密参数存放在当前浏览器的 IndexedDB。切换设备、浏览器、网址或无痕窗口不会自动带走作品；请从“保险库 → 导出加密备份”下载文件，换设备后导入并输入原密码。不要通过清理站点数据来解决密码问题。

单人本地产品也可设计成免密码，但本版本为保存作品加密保护，仍要求保险库密码；没有悄悄改为明文存储。邮箱注册、邮件找回和云端自动同步目前不提供。

## 本地运行

安装 Node.js 22 或更新版本，下载**完整仓库**并解压。Windows 双击本目录 `start.bat`；macOS/Linux 运行 `sh web/start.sh`。不需要安装 npm 依赖。打开 `http://127.0.0.1:4173`。不要直接双击 HTML 文件。

```sh
cd web
npm test
npm run build
npm run preview
```

创建保险库密码，离线保存恢复密钥，新建作品即可写作。写完后从“保险库”导出加密备份，浏览器数据不是永久备份。公开网站、本地网站、其他浏览器和设备是不同存储空间；用加密备份迁移。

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

密钥默认只在本次解锁会话使用；可主动选择加密保存在保险库中。没有开发者公共 Key、免费生成额度或自动换模型。服务商按自己的规则收费，取消请求不能保证免除已发生费用。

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

Use the language switch to select English independently of your story language or market. The static, ad-free workspace stores an encrypted vault in your browser. Bring your own API key; review each outgoing prompt before sending. A provider receives the plaintext you select. Export encrypted backups regularly. No account or server-side manuscript library is required.

Run the complete repository with Node 22+: `cd web && npm run build && npm run preview`, then open `http://127.0.0.1:4173`. The optional loopback connector handles supported providers that block browser CORS. Novel editing, records, genre modules, screenplay planning and exports work without a paid AI connection. Image/video rendering, automated submission and cloud synchronization are not implemented.
