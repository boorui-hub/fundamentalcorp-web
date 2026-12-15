# OpenSpec Roadmap — Spec-Driven Delivery

## 1. 流程原则

采用 OpenSpec 当前 `spec-driven` 默认 schema：

- `proposal.md`：为什么做、改什么。
- `specs/<capability-path>/spec.md`：行为与验收要求。
- `design.md`：技术方案和关键决策。
- `tasks.md`：实现任务清单。

正常编写顺序：Proposal → Specs / Design → Tasks → 人工评审 → Apply → 验证 → Sync / Archive。

本项目额外设置强制治理门：未获得 Product Owner、FAE Owner、Data Owner 和 Security / Privacy Owner 的书面批准，不允许进入 Apply。

## 2. 先做代码仓库审计

由于目前没有提供代码仓库，不能确认当前项目是否已运行 OpenSpec、已有 specs、技术栈和查询 API。

第一步在实际项目根目录只读审计：
- 确认 repo root、branch、working tree。
- 识别框架、CMS、数据库、搜索、上传、认证、后台角色、邮件/CRM集成。
- 检查 `openspec/config.yaml`、`openspec/specs/`、`openspec/changes/` 和 archive。
- 找到现有 Part Lookup、Product Catalog、Datasheet、Inquiry 的路由、组件、API 和数据来源。
- 不创建、覆盖、迁移或删除任何源码/配置/数据库。

## 3. 推荐 OpenSpec 变更拆分

依赖顺序：

1. `cross-reference-domain-and-data-governance`：领域模型、来源权限、状态定义、数据责任。
2. `fundamental-product-master-normalization`：FORESEE / H-FLASH 产品主数据和正式 PN 映射。
3. `competitor-part-catalog-ingestion`：竞品 PN、来源登记、导入与版本管理。
4. `datasheet-ai-extraction`：PDF 解析、字段证据、置信度和人审。
5. `cross-reference-matching-engine`：PN 解析、eMMC 规则、候选分类和解释。
6. `fae-review-workflow`：审核、补资料、项目范围、批准和撤销。
7. `customer-cross-reference-portal`：前台查询、结果对比和资料上传。
8. `inquiry-crm-conversion`：FAE、样品、报价、销售线索。
9. `security-privacy-and-seo`：权限、保留策略、SEO和合规验收。
10. `ufs-lpddr-and-advanced-memory-expansion`：后续产品类别扩展。

不要在第一轮同时生成并批准所有变更。每个 Change 独立评审、实施、验证和归档。

## 4. 目录建议

```text
openspec/
├── config.yaml
├── specs/
│   ├── cross-reference-domain/
│   ├── competitor-part-catalog/
│   ├── fundamental-product-master/
│   ├── datasheet-ingestion/
│   ├── matching-engine/
│   ├── fae-review/
│   ├── customer-portal/
│   ├── inquiry-conversion/
│   └── security-privacy-seo/
├── changes/
│   ├── cross-reference-domain-and-data-governance/
│   ├── fundamental-product-master-normalization/
│   ├── competitor-part-catalog-ingestion/
│   ├── datasheet-ai-extraction/
│   ├── cross-reference-matching-engine/
│   ├── fae-review-workflow/
│   ├── customer-cross-reference-portal/
│   ├── inquiry-crm-conversion/
│   └── security-privacy-and-seo/
└── changes/archive/
```

具体目录必须先检查项目现状并遵守已有 OpenSpec config/schema，不可机械覆盖。

## 5. 命令建议

- `/opsx:explore`：阅读现有仓库、厘清边界和选项；不写源码。
- `/opsx:propose <change-id>`：在需求清晰后创建完整提案、规格、设计和任务。
- `/opsx:update`：评审后修改规格，不绕过评审直接实现。
- `/opsx:apply`：只有批准后才实施。
- `/opsx:sync`：将完成的规格变化同步到主 specs。
- `/opsx:archive`：验证通过后归档。

如使用 Expanded Profile，按安装的 OpenSpec 版本启用额外命令（例如显式 verify）；不得假定所有工具当前都安装了同一命令集。

## 6. 评审门

G0 — Repo & Existing System Audit：确认项目根目录、代码现状和已有功能。  
G1 — Data Rights & Product Data Approval：确认竞品数据来源、FORESEE/H-FLASH PN、Datasheet。  
G2 — Matching Rules Approval：FAE 批准 eMMC 字段、硬性门槛和状态语义。  
G3 — Security & Privacy Approval：确认客户文件和个人数据处理规则。  
G4 — UX / PRD Approval：确认前台流程、结果解释和询价。  
G5 — Implementation Authorization：批准后才运行 Apply。  
G6 — Release Approval：功能、工程、安全、内容和运营验收通过后发布。

## 7. 第一项 OpenSpec Change

建议先批准 `cross-reference-domain-and-data-governance`，范围只定义数据模型、来源/权利、字段来源、状态机、角色与治理规则。它不实现搜索、AI 或前台功能。
