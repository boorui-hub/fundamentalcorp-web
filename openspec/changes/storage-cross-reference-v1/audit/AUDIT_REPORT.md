# AUDIT_REPORT — Storage Cross-Reference V1

审计日期：2026-12-16。分支：`feature/cross-reference`。项目根目录：`d:/app/IC`。

## 1. 仓库与技术栈

- Next.js 15.4（App Router）+ Payload CMS 3.89 + PostgreSQL + Tailwind v4。
- 本地开发/测试固定端口 3100，本地数据库 `127.0.0.1:5432/ic_storage`。
- 工作区原有未提交修改已保留；未触碰 `.env.local`、`.runtime/`、`backups/`、`private/` 的内容修改（本地 PostgreSQL 仅按 README 使用既有 `.runtime/postgres` 数据目录启动）。
- 既有集合 `cross-brand-parts` 共 0 条，未改变其字段语义；前后端业务代码未另起炉灶。

## 2. 代码库关键能力

| 能力 | 位置 | 说明 |
|---|---|---|
| 参数对比页/API | `app/(frontend)/compare/page.tsx`、`app/api/compare/route.ts` | 只输出 match/differs/unknown |
| 规范化内核 | `lib/cross-reference-matching.ts` | 容量/温度/电压/接口模式/料号归一化 |
| 候选匹配内核 | `lib/cross-reference-search.ts` | 本次新增/扩展：来源门、发布门、三态对比、排序、双向搜索 |
| 数据读取层 | `lib/cross-reference-data.ts` | 仅经 Payload 公共访问规则读取 |
| 搜索页/API | `app/(frontend)/alternatives/page.tsx`、`app/api/alternatives/route.ts` | 独立 fallback 路由，不依赖模板契约 |
| 新集合 | `collections/cross-reference.ts` | `competitor-parts`、`cross-reference-candidates`、`part-market-signals` |
| CSV 模板/校验 | `lib/competitor-csv.ts`、`scripts/import-competitor-csv.ts` | 脚本级 parse/validate/preview/commit |
| 工作簿种子导入 | `scripts/import-competitor-workbook.ts`、`scripts/extract-seed-workbook.py` | 仅本地、默认 dry-run、替换旧草稿批次 |

## 3. 数据审计结论

- `products` 总数 116；按 eligibility 口径（published + 非 sample + 参数确认 + `recordType=model` + 型号非空）：
  - eMMC 可候选型号 **24 个**（24/24 有已发布公开规格书关联）；
  - SPI NAND 可候选型号 **4 个**（4/4 有已发布公开规格书关联）；
  - UFS 可候选型号 **4 个**（`FEUDME128G-B8A19`、`FEUDME256G-C8H09`、`FEUDME128G-C8H09`、`FEUDME064G-B8A19`），另有 1 条 `FORESEE-UFS-FAMILY` 的 `recordType=overview`，不是可订货型号。
- **与早期审计差异**：早期记录为 eMMC 25 / UFS 5，核对后发现各含 1 条 `recordType=overview` 系列概览记录（`FORESEE-EMMC-FAMILY`、`FORESEE-UFS-FAMILY`），不满足可订货型号口径；按数据库审计结果修正为 eMMC 24、SPI NAND 4、UFS 4，并在此报告差异。
- `documents` 已发布且 `public` 共 28 条；`part-records` 90 条中已发布且已核验 32 条但 `sourceUrl` 全为空。
- `cross-brand-parts` 0 条；`part-queries` 0 条。
- 竞品种子：项目 Owner 提供的 `storage_cross_reference_competitor_seed_2026-12-16.xlsx` 含 23 条精确 MPN、10 个来源、279 条参数与 279 条字段证据、2 条 Samsung 系列级资料；已导入本地草稿库为 23 条 `draft + unverified + rightsStatus=pending`。2 条系列级资料按工作簿约束未扁平化到具体 MPN。

## 4. 范围与约束核对

- 公开品类：eMMC、SPI NAND；UFS 仅内部测试，公开搜索与发布门过滤 UFS。
- DDR4 / LPDDR / ePOP 未启用；不生成虚构料号/参数/来源。
- 既有页面、模板、`templates/contracts.ts` 未修改。
- 未接入 Nexar/Octopart、Mouser、DigiKey 或官方站点爬虫；未执行生产库操作与远端推送。
