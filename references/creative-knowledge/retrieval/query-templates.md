# 分领域检索式模板

- **适用范围**：联网检索与 `knowledge_lookup.py` 辅助查询
- **何时读**：执行 [protocol.md](protocol.md) 第 3 步“路由来源”时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources/sources.yaml](../sources/sources.yaml)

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
