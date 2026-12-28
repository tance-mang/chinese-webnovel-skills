# v1.0.0 验收记录

基线 d5eb3d0549c492a4f12b9de79f728c558a0f58b2。待发布树由 [v1.0.0 标签](https://github.com/tance-mang/chinese-webnovel-skills/commits/v1.0.0) 定位，具体 SHA 与运行结果见 [Actions](https://github.com/tance-mang/chinese-webnovel-skills/actions/workflows/web.yml)。2026-12-28，Windows，Python 3.13.5，Node 24.15.0，Claude Code 2.1.150。Qoder 的文档和现有功能对照见 [审查记录](UPGRADE_PROGRESS.md)。

|项目|旧版|候选版|
|---|---|---|
|技能与资料|39 / 35|47 / 63，含 20 张职业卡|
|写作|正向大纲、事后查错、追读诊断|增加写前依赖推演、解谜公平性、人物决策与文章论证|
|档案|人物、时间、资源、伏笔等|增加 11 张可选表，建议与确认分开|
|分发|插件、CLI、通用文件、网页|增加八个带依赖的专项 ZIP、共享路由及校验|

## 测试范围

离线 [原创 40 题](BENCHMARK.md) 与回归测试有交集，不相加。四题独立 Codex 试用覆盖留白、反转、论证、反事实，没有做人工双盲评分。未发付费 API 请求，未做无技能、旧版、新版同参生成及跨厂商对比。不能据此推算写作质量提升比例。

校验发现旧英文首页链接到未入库的文件，中文安装目录锚点失配，改为仓库中已有说明和实际标题。首次请求第三方徽章与详情页面超时，后续分别取得 SVG Listed 与包含仓库名的 HTML。未测试三个外部客户端的原生加载。职业卡范围与未核实数据见各卡。

## 实际命令与结果

从仓库根目录运行。下列数字为本地结果，远端另看当前提交的 CI。

|命令|结果|
|---|---|
|python -X utf8 tools/build_exports.py|47 个技能、63 份资料、目录生成成功|
|python -X utf8 -m unittest discover -s tests -v|22 通过，0 失败，0 跳过|
|python -X utf8 cli/webnovel.py --list 和 --version|列出 47 项，版本 v1.0.0|
|python tools/package_skills.py|8 份带 MIT 和引用的 ZIP|
|python tools/benchmark.py output/benchmark|120 份三组离线输入|
|claude plugin validate .claude-plugin/plugin.json 及 marketplace.json|两份清单通过，另逐项执行 quick_validate.py 检查技能|
|在 web 运行 npm ci、npm test、npm run build|35 通过，0 失败，0 跳过。构建共用 47 / 63|
|python -X utf8 tools/check_release.py|版本、元数据、目录、内部链接和常见凭据模式通过。模式检查无法覆盖所有私密信息|

11 个结构化样例和旧档读写实际通过，已包含在网页 35 项里。四个独立试用样例由主会话对照判据阅读，不能等同于独立人类盲评。未运行全长五万字对照。网页没有账号同步、自动投稿或视频渲染。
