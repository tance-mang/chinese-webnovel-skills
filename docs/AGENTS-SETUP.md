# 单独使用写作技能 · Agent installation

从 [正式发布页](https://github.com/tance-mang/chinese-webnovel-skills/releases/tag/v1.1.0) 选择一个专项 ZIP。解压后保留技能文件夹及其 `references` 和 `LICENSE`，避免多套一层目录。只需装想用的技能。`profession.zip` 附 20 张美国基线职业卡及完整 `creative-knowledge/` 共享知识底座，`factcheck.zip` 附检索/冲突/降级协议与 `sources.yaml`。以 `mystery` 为例，安装后应能看到下表路径。

|工具与官方说明|项目路径|调用检查|
|---|---|---|
|[Codex](https://developers.openai.com/codex/skills/)|.agents/skills/mystery/SKILL.md|在技能列表查找，或输入 `$mystery`|
|[Antigravity IDE](https://antigravity.google/docs/skills/?tab=ide)|.agents/skills/mystery/SKILL.md|按描述请求检查谜面，CLI 交互界面另可用 `/mystery`|
|[Qoder CLI](https://docs.qoder.com/cli/Skills)|.qoder/skills/mystery/SKILL.md|在 `/skills` 核对启用状态，按描述或 `/mystery` 调用|
|[Claude Code](https://code.claude.com/docs/en/skills)|完整插件自动发现 skills 目录|用插件命令 `/webnovel:mystery`|

从仓库源码**一键安装到 Antigravity / Codex / Qoder**（单源生成，避免维护多套副本，兼容 Windows / macOS / Linux）：

```bash
# 安装全部 47 个技能到 .agents/skills/
python3 tools/package_skills.py --install-agents .agents/skills --all

# 或只装强逻辑与职业核查常用技能
python3 tools/package_skills.py --install-agents .agents/skills --skills narrative-logic,mystery,plot-twist,profession,factcheck

# 打包 8 个独立专项 ZIP 到 output/skills/
python3 tools/package_skills.py
```

以上按 2026-12 官方文档核查。ZIP 内容、`.agents/skills/` 安装结构与内部链接已做离线自动化验证；未在全部外部桌面客户端逐一完成原生装载实测。Claude Code 做清单验证，其他模型使用 [通用文件](../exports/SETUP.md)。

Extract a release ZIP into the project skill directory above or run `python3 tools/package_skills.py --install-agents .agents/skills --all`. Keep `references/` next to `SKILL.md`. Documentation and packaging checked; native desktop client auto-trigger testing remains manual.
