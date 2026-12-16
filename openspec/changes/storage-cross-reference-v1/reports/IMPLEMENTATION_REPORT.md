# IMPLEMENTATION_REPORT — Storage Cross-Reference V1

## 1. 新增/修改文件（核心）

新增：
- `collections/cross-reference.ts`
- `lib/cross-reference-search.ts`
- `lib/cross-reference-copy.ts`
- `lib/cross-reference-data.ts`
- `lib/competitor-csv.ts`
- `app/(frontend)/alternatives/page.tsx`
- `app/api/alternatives/route.ts`
- `scripts/import-competitor-workbook.ts`
- `scripts/extract-seed-workbook.py`
- `scripts/import-competitor-csv.ts`
- `scripts/competitor-parts-template.csv`
- `scripts/verify-alternatives.ts`
- `tests/cross-reference-search.test.ts`
- `tests/competitor-csv.test.ts`
- `openspec/changes/storage-cross-reference-v1/**`（规格、审计、报告）
- `docs/cross-reference-acceptance-2026-12-16.md`、`docs/cross-reference-data-audit-2026-12-16.md`

修改：
- `payload.config.ts`（注册 3 个集合）
- `payload-types.ts`（`generate:types` 生成）
- `collections/index.ts`（`products` 新增可选细分字段）
- `spec/test-baseline.json`（基线更新）
- `docs/tasks/TASK.md`（任务记录）

未修改：`templates/**`、`templates/contracts.ts`、`public/templates/**`、`.env.local`、`backups/`、`private/`、现有 `cross-brand-parts` 语义。

## 2. 已实现功能

- `/alternatives` 双向搜索页与 `/api/alternatives` 只读 API：竞品→自有候选、自有→竞品对标、三态逐字段对比、差异/未知显式提示、EOL/历史资料提示、来源与规格书链接、询盘入口、固定免责声明、`noindex,follow`。
- en 默认 / zh 完整 / vi 回退 en 的 i18n 文案资源；料号与原始参数不随语言变化。
- 3 个集合、显式 access、来源/授权/Owner/发布门、UFS 内部测试过滤、候选关系唯一性与同品类校验。
- 扩展 eMMC / SPI NAND 细分字段与对比规则。
- 工作簿种子导入（替换旧 12 条草稿，导入 23 条 draft/unverified/pending；幂等）。
- CSV 模板 + 脚本级 parse/validate/preview/commit（默认 dry-run、不自动发布、本地库断言）。
- 本地 E2E 验收脚本与纯函数单元测试。

## 3. 需求口径说明

- 按 2026-12-16 确认口径：不显示数字 matching_score / 兼容百分比，不使用五级数值分数；保持三态 + 定性摘要 + 审核状态。
- 主提示词中的 7 个能力规格名与现有 5 个 capability spec 已按项目现有结构映射，不重复拆分；对应审计/报告已按提示词文件名补齐在 `audit/` 与 `reports/`。
- UFS 候选型号实际为 4 个可订货型号 + 1 条 overview 系列记录，已在报告标明差异；UFS 公开仍关闭。
