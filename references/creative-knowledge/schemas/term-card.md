# 统一术语卡规范与九项规则修正

- **适用范围**：所有进入 `references/creative-knowledge/cards/` 或作品专属档案的知识卡片
- **何时读**：新增、审校或落库任何职业、学科、制度、方言、架空或影视场景卡前
- **数据时效**：规范核对日 `2026-12-29`
- **权威源列表**：机器校验见 [term-card.schema.json](term-card.schema.json)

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

> 按 `card_type` 选读扩展块：[职业卡](occupation-card.md)、[学科术语卡](discipline-card.md)、[国家制度卡](country-system-card.md)、[架空设定卡](fictional-rule-card.md)。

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
