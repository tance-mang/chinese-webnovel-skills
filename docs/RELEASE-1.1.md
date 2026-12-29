# v1.1.0 验收记录

基线 `5558d65`（`v1.0.0`）。待发布树由 [v1.1.0 标签](https://github.com/tance-mang/chinese-webnovel-skills/commits/v1.1.0) 定位，远端构建与部署状态见 [Actions](https://github.com/tance-mang/chinese-webnovel-skills/actions/workflows/web.yml)。`2026-12-29`，Ubuntu 24.04 Linux，Python `3.12.16`，Node `v22.23.5`。

| 项目 | v1.0.0 | v1.1.0 |
| --- | --- | --- |
| 技能 / 参考资料 | 47 / 63 | **47 / 104**（新增共享 `creative-knowledge/`，不新增重复技能） |
| 权威源注册表 / 示范卡 | 0 / 0 | **42** 条核实源入口（`sources.yaml`） / **5** 张示范卡（区分 `general` 与 `project_only`） |
| 协作路由 / 查询工具 | 10 条 / 无 | 14 条（新增 4 条非打包协作路由）+ `knowledge_topics` 按需加载 + `tools/knowledge_lookup.py` |
| 评测题库 | 40 题 | **52 题**（新增 12 道全球创作知识验收题 + 6 项质量指标） |
| 自动化测试 | Python 22 / Web 35 | Python **27** / Web **36** |
| Agent 安装方式 | 手动解压 ZIP | 新增 `tools/package_skills.py --install-agents .agents/skills` 一键安装 |

## 测试范围与真实边界

- **Antigravity 单会话实测**：完整记录于 [试写与体检报告](ANTIGRAVITY-TRIAL-v1.1.md)，包括：
  1. 悬疑短章《第1章 霜还没干》试写、自审抓出两处逻辑断点（便签经手人沉默漏洞、白霜线索过度推断）及最小修复；发现已反哺 [skills/mystery/SKILL.md](../skills/mystery/SKILL.md)。
  2. 强逻辑非虚构文章（`article` / `narrative-logic` 文章分支）论点限定、论证地图、谬误筛查、最强反例与范围收窄定稿。
  3. 6 道全球创作知识验收题实测（`#41` 宠物殡葬师、`#43` 韩国职场、`#49` 广西多方言区、`#50` AI 漫剧急诊分镜、`#51` 薪资口径冲突、`#52` 不存在证书拒答与 L0 高风险自动升级）。
- **未验证范围**：尚未运行跨厂商付费模型（Claude / DeepSeek / GPT / Grok）同题盲评、独立人类双盲评审与五万字长篇连续性压测；未在全部桌面客户端 UI 逐一实测 `.agents/skills/` 自动触发；`knowledge_lookup.py --live` 目前仅完成 mock HTTP 回归测试，未配置真实 `ONET_API_KEY`；漫剧模块仅生成剧本/分镜/提示词，不执行实际视频渲染。

## 实际命令与结果

从仓库根目录运行（本地复核结果，远端另见当前提交的 CI）：

| 命令 | 结果 |
| --- | --- |
| `python3 -X utf8 tools/build_exports.py` | 47 个技能、104 份资料与目录生成成功 |
| `python3 -X utf8 tools/knowledge_lookup.py --validate` | 42 条权威源、JSON Schemas、5 张示范卡全部通过 |
| `python3 -X utf8 tools/package_skills.py` | 生成 8 份含 MIT 与依赖的 ZIP（`profession.zip` 含 20 张基线卡及完整 `creative-knowledge/`） |
| `python3 -X utf8 -m unittest discover -s tests -v` | **27** 通过，0 失败，0 跳过 |
| `python3 -X utf8 cli/webnovel.py --version` / `--list` | `WebNovel Studio v1.1.0`，列出 47 项 |
| 在 `web/` 运行 `npm run build && npm test` | 构建 47 / 104；**36** 通过，0 失败，0 跳过 |
| `python3 -X utf8 tools/check_release.py` | `v1.1.0: 47 skills, 104 references, metadata, links and credential checks OK` |
