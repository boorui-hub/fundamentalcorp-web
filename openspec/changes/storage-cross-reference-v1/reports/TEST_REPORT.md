# TEST_REPORT — Storage Cross-Reference V1

日期：2026-12-16。以下结果均为本次实际执行记录。

## 1. 单元测试

- `npx tsx --test tests/cross-reference-search.test.ts`：**15/15 通过**（含三态对比、扩展字段对比与性能归一、来源/发布门、UFS 内部测试过滤、历史/EOL 标记、排序、双向搜索、i18n 回退）。
- `npx tsx --test tests/competitor-csv.test.ts`：**5/5 通过**（模板、BOM/引号/多行解析、行号/字段错误、公式注入拒绝、重复料号、字段枚举映射）。
- `npm test`：**307/307 通过**（0 fail / 0 cancelled / 0 skipped）。
- `npm run baseline`：更新为 **48 文件 / 326 用例 / 1380 断言**。

## 2. 类型检查与构建

- `npm run typecheck`：通过，无错误。
- `npm run build`：通过（Next.js 15.4.11 编译成功，路由表包含 `ƒ /alternatives`、`ƒ /api/alternatives`；生成静态页 16/16）。

## 3. 本地端到端验收

- `npx tsx scripts/verify-alternatives.ts`：通过，报告写入 `docs/verification/verify-alternatives.json`，截图 `docs/verification/alternatives-desktop.png`、`alternatives-mobile.png`。
- 覆盖并断言：
  - 竞品料号查询 200、候选关系仅返回已发布且有效记录；三态对比包含 `interface=differs` 与多个 `unknown`（扩展字段为空时为 unknown）；规格书链接来自已发布公开资料；
  - 自有型号反向查询 200；EOL 竞品 `eol=true`、历史资料 `historical=true`；草稿查询 404；未收录 404；空查询 400；
  - 严格发布门：UFS 公开发布被拒、缺 Owner 核对人发布被拒；
  - 页面 1440×1000 与 390×844 无整页横向溢出（scrollWidth = viewportWidth）、无 console/page error、`robots: noindex, follow`、空查询无结果卡片、未收录有提示与询盘入口；
  - i18n：默认 en、zh 完整、vi 回退 en 且本功能界面不含中文文案；料号不变；
  - 禁用词检查通过；测试夹具清理确认 `verifiedClean: true`。

## 4. 导入验证

- 工作簿 dry-run：23 accepted、0 blocked、0 warnings；旧草稿批次 12 条可安全替换；
- 工作簿 `--apply --replace-previous-seed`：替换 12 条、创建 23 条，全部 draft/unverified/pending；
- 重复 dry-run：23 duplicate、0 conflict、0 blocked（幂等）；
- CSV 模板生成 47 列；模板 preview 0 行、0 校验错误。

## 5. 已知未覆盖

- 未实现后台 UI 文件上传/审核页面（当前为脚本级 CSV 流水线）；
- 未接入第三方 API / 爬虫（按决策暂缓）；
- 未执行生产数据库迁移或回滚演练。
