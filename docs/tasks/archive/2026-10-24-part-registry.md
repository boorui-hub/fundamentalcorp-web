# 后台「料号档案」管理页（品牌 / PN / 归类判定）

## 背景

选型中心搜 `MEMDNN016G-W1C78` 返回 "No matching part number was found"。排查出两类完全不同的原因，但目前都只能从代码和脚本日志看到：

1. 该料号官方不存在——FORESEE 商规 eMMC 前缀是 `FEMDNN`，截图里 7 个码（`MEMDNN008G-W1N74`、`MEMDNN016G-W1C78`、`MEMDNN016G-W1N84`、`MEMDNN064G-M1D03`、`FL5K2004G-60`、`FL5K4006G-62`、`FL5K4008G-60`）在官方与分销商来源均查无。
2. 库里 51 个带料号的型号仍是草稿，选型中心只下发已发布型号（`lib/site-data.ts:118` → `publishedAccess`），所以刚挂上官方规格书的 `FEMDNN064G-C9C99`、`FEMDNN128G-C9C76`、`FLXC4008G-30` 也搜不到。

现有后台里，`跨品牌资料库`（`collections/selection.ts:22`）管的是别家品牌料号，`产品` 管的是站内型号；FORESEE 的订货码→系列判定锁在 `lib/foresee-pn.ts` 的代码常量里，18 个按规则留空的料号没有可登记的落点。

## 需求（用户 2026-10-24 确认的四项）

| 决策点 | 选择 |
|---|---|
| 页面管哪一层 | 料号档案为主：一行一个 PN，含品牌、产品类型、归属系列、判定结论、规格书、来源与备注 |
| 系列判定谁说了算 | **代码为准**，`lib/foresee-pn.ts` 的 `resolveSeries` 仍是唯一判定来源；后台只登记判定结果，不驱动匹配 |
| 初始数据 | 自动灌入现有全部料号（83 带料号型号 + 18 规则留空 + 7 官方查无此码 + 2 份未入库规格书对应料号） |
| 读取权限 | 前台公开数据源：仅 `已发布 + 已核验` 的行对匿名可读 |

## 影响面

- `lib/part-registry.ts`（新）：纯函数 `normalizePn` / `registryKey` / `registryVerdict` / `canPublishRecord`。判定复用 `resolveSeries`，不改其行为。
- `lib/foresee-pn.ts`：仅新增导出 `vendorOf(modelNumber)`，把已有的 `OTHER_VENDOR_RULES` 前缀→原厂暴露给档案使用。`resolveSeries` 的签名与返回不变。
- `collections/selection.ts`：新增 `PartRecords`（slug `part-records`，后台分组「网站内容」）。
- `payload.config.ts`：collections 数组注册 `PartRecords`。
- `payload-types.ts`：`npm run payload -- generate:types` 重新生成；开发库由 `push` 建表。
- `scripts/seed-part-registry.ts`（新）：dry-run 默认，`--apply` 写库。
- `scripts/verify-part-registry.ts`（新）：只读验证，带 `127.0.0.1` 本地断言（不变量 I5）。
- `tests/part-registry.test.ts`（新） + `spec/test-baseline.json` 上调。

## 发布边界

自动发布只覆盖「站外已经可见、不新增对外事实」的行：站内型号已发布 ∧ 参数已确认 ∧ 已挂系列 ∧ 关联到已发布的公开规格书。其余行一律 `draft` + `verified=false`，需要人工逐条核验后才发布——特别是 7 个官方查无此码与 18 个留空料号，它们的判定是内部结论，不构成对外承诺。

## 不做

- 不改选型中心的匹配逻辑与模板 props（`templates/contracts.ts` 不动）。
- 不把规则表搬进后台编辑；改判定仍然走代码 + 单测。
- 不删除 `products` 里的任何行，不把 6 个第三方料号迁出 `products`（那是另一项待确认的处置）。
- 不动 `templates/*/styles.css` 与 `public/templates/*/style.css`。

## 验收标准

1. `npm test` 通过，`tests/part-registry.test.ts` 覆盖 8 条真实规则判定 + 6 条第三方前缀 + 归一化键 + 发布边界。
2. `npm run typecheck`、`npm run gate` 五项 required 全部通过。
3. 后台 `/admin/collections/part-records` 列表出现，可按品牌 / 判定结论 / 发布状态筛选。
4. 匿名 `GET /api/part-records` 只返回 `已发布 + 已核验` 的行；编辑者登录返回全量。
5. 灌入行数 = 83 个带料号型号 + 9 个非型号档案行（7 查无此码 + 2 未入库规格书料号），且每行的 `ruleVerdict` / `ruleEvidence` 与 `resolveSeries` 一致。
6. `scripts/verify-part-registry.ts` 真实运行记录随交付给出。
