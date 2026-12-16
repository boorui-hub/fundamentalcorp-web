# PROJECT_AUDIT — Storage Cross-Reference V1

- 项目：Fundamental 嵌入式存储企业站（Next.js 15.4 App Router + Payload CMS 3.89 + PostgreSQL + Tailwind v4）。
- 分支：`feature/cross-reference`；工作区保留用户未提交修改；生产数据库与远端未触碰。
- 既有业务：`products` 116 条、`documents` 33 条（28 条公开已发布）、`part-records` 90 条、`cross-brand-parts` 0 条、`part-queries` 0 条、`series` 8 条。
- 本次新增能力：3 个集合、双向搜索页 `/alternatives` 与只读 API `/api/alternatives`、扩展字段对比、竞品工作簿导入、CSV 脚本级流水线、本地验收脚本与单元测试。
- 约束遵守：未改模板与 `templates/contracts.ts`，未引入第三方平台 API/未授权爬虫，未把草稿/未授权数据公开。
- 审计产出：`audit/AUDIT_REPORT.md`、`audit/EXISTING_DATA_INVENTORY.md`、`audit/SOURCE_COVERAGE_MATRIX.md`、`audit/IMPLEMENTATION_RISKS.md`。
