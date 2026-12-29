# 学术文献与研究数据库入口

- **适用范围**：核查论文元数据、DOI、学科前沿、实验方法与研究综述
- **何时读**：角色是科研人员、医生、工程师，或强逻辑非虚构文章需要核查研究证据时
- **数据时效**：核对日 `2026-12-29`
- **权威源列表**：[../sources.yaml](../sources.yaml)（`nih-pubmed`、`acm-dl`、`crossref`、`openalex`、`arxiv`、`cn-ncpssd`）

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
