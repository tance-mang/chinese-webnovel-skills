# 单独使用写作技能 · Agent installation

从 [正式发布页](https://github.com/tance-mang/chinese-webnovel-skills/releases/tag/v1.0.0) 选择一个专项 ZIP。解压后保留技能文件夹及其 references 和 LICENSE，避免多套一层目录。只需装想用的技能。以 mystery 为例，安装后应能看到下表路径。

|工具与官方说明|项目路径|调用检查|
|---|---|---|
|[Codex](https://developers.openai.com/codex/skills/)|.agents/skills/mystery/SKILL.md|在技能列表查找，或输入 `$mystery`|
|[Antigravity IDE](https://antigravity.google/docs/skills/?tab=ide)|.agents/skills/mystery/SKILL.md|按描述请求检查谜面，CLI 交互界面另可用 /mystery|
|[Qoder CLI](https://docs.qoder.com/cli/Skills)|.qoder/skills/mystery/SKILL.md|在 /skills 核对启用状态，按描述或 /mystery 调用|
|[Claude Code](https://code.claude.com/docs/en/skills)|完整插件自动发现 skills 目录|用插件命令 /webnovel:mystery|

以上按 2026-12-28 官方文档核查。ZIP 内容与链接做离线验证，未在前三个客户端完成原生装载测试。Claude Code 做清单验证，未运行真实生成。其他模型使用 [通用文件](../exports/SETUP.md)，仅粘贴指令不会自动安装技能。

维护者在仓库根目录用 Python 3 运行 `python tools/package_skills.py`，在 output/skills 生成八个压缩包。文件由同一目录源生成，职业包附 20 张资料卡。若要修改，编辑源文件并重新打包。

Extract a release ZIP into the project skill directory above. Keep its references next to SKILL.md. Documentation and packaging checked, native client loading untested. File uploads and system prompts are separate integrations.
