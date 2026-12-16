# 跨品牌料号参考（Storage Cross-Reference V1）现有代码库与数据库审计

日期：2026-12-16。分支 `feature/cross-reference`。审计方式：只读阅读源码 + 通过 Payload 只读查询本地开发库；**未写入数据库、未修改现有业务源码、未运行迁移**。

## 1. 结论

- 首批可启用品类：**eMMC**（25 个已发布、非示例、参数确认、带可订货码的自有型号）与 **SPI NAND**（4 个符合条件的自有型号），两者全部有已发布规格书关联。
- **LPDDR、ePOP、DDR4 暂不启用**：LPDDR 33 条产品中发布 9 条，但非示例且参数确认的为 0；ePOP 5 条全部缺可订货码与参数确认；站内没有裸 DDR4 颗粒产品。UFS 有 5 个符合条件的型号，按产品决策放第二阶段。
- 现有 `cross-brand-parts` 共 **0 条**，不能直接承担新候选数据；按产品决策新建 3 个独立集合：`competitor-parts`、`cross-reference-candidates`、`part-market-signals`。
- 现有已发布且已核验的 `part-records` 共 32 条（eMMC 24、SPI NAND 4、UFS 4），它们的 `sourceUrl` 全为空；规格书通过 `documents` 关联存在。新候选的证据显示必须使用规格书/来源元数据，不能依赖空 `sourceUrl`。

## 2. 代码库审计

### 2.1 现有路由与能力

| 路由/模块 | 现状 |
|---|---|
| `app/(frontend)/search/page.tsx` | 全站通用搜索（产品/系列/应用/文章），结果页 `robots: index:false, follow:true` |
| `app/(frontend)/products/selection/page.tsx` | 多品牌选型中心，加载 `siteSelectionData`（含已核验跨品牌资料） |
| `app/(frontend)/compare/page.tsx` + `app/api/compare/route.ts` | C07 自有型号双料号规格对比，只输出 `match / differs / unknown`，无替代结论 |
| `lib/spec-compare.ts` | 9 项规格对比与规范化，可复用规范化思路 |
| `lib/cross-reference-matching.ts` | eMMC 确定性匹配内核（证据/门槛/候选分类），纯函数、不读库 |
| `lib/advanced-memory.ts` | UFS/LPDDR/eMCP 等类别规则内核 |
| `lib/competitor-catalog.ts` | 竞品目录导入的来源权利、去重、冲突与发布门契约内核 |
| `lib/datasheet-evidence.ts` | Datasheet 证据绑定与版本契约内核 |
| `lib/security-privacy-seo.ts` | 上传、审计、SEO 白名单、结构化数据可信门契约 |
| `lib/cross-reference-governance.ts` | 领域治理、来源权利、状态独立性契约 |

### 2.2 现有集合

| 集合 | slug | 关键事实 |
|---|---|---|
| 产品 | `products` | 分类枚举来自 `lib/product-catalog.ts`：eMMC / UFS / SPI NAND / Parallel NAND / LPDDR / ePOP；规格字段为文本（capacity / interface / protocol / temperature / package / voltage / dimensions / dataRate / nandFlash / lifecycle 等） |
| 料号档案 | `part-records` | 90 条；品牌、料号、归一化键、判定、系列、关联产品、关联规格书、来源链接、已核验、发布状态；公开读取仅 `published + verified` |
| 跨品牌资料库 | `cross-brand-parts` | **0 条**；品牌选项仅 Samsung / Kioxia / Micron / SK hynix / SanDisk / WD / YMTC / Winbond / Macronix / Other，**无江波龙/龙瑆等国产自有品牌入口**；分类复用 `storageCategories`；有 `capacity / interface / protocol / temperature / package / voltage / dimensions / dataRate / nandFlash / datasheetUrl / sourceUrl / verified / notes` 等字段；`beforeChange` 强制 `published ⇒ verified`；公开读取仅 `published + verified` |
| 技术资料 | `documents` | 33 条，已发布 28 条且 `distribution` 全为 `public`；通过 `products` / `series` 关联型号；文件地址形如 `/api/documents/file/<name>.pdf`；无独立竞品文档集合 |
| 系列 | `series` | 8 条 |
| 型号查询 | `part-queries` | 0 条；客户查询/资料申请入口，私有文件目录 |

### 2.3 新方案影响面（仅说明，本轮不改）

- 新增三个 Collection：`competitor-parts`、`cross-reference-candidates`、`part-market-signals`（字段设计见 OpenSpec `design.md` 与各 capability `spec.md`）。
- `payload.config.ts` 注册新集合；`payload-types.ts` 需通过 `generate:types` 重新生成，必要时 `generate:importmap`。
- 新增搜索页路由（建议 `/alternatives`）与只读 API（建议 `/api/alternatives`），采用类似 `/compare` 的独立 fallback 路由，**不改 `templates/contracts.ts` 与五套模板组件**。
- 不新增第三方爬虫运行时依赖；如后续接入授权平台 API，需在方案中单列并说明用途。

## 3. 数据库只读审计（2026-12-16 实际查询）

### 3.1 集合总量

| 集合 | 总数 | 说明 |
|---|---:|---|
| `products` | 116 | 见下表分类明细 |
| `part-records` | 90 | 已发布且已核验 32 |
| `cross-brand-parts` | 0 | 无任何竞品数据 |
| `part-queries` | 0 | 无历史查询 |
| `series` | 8 | — |
| `documents` | 33 | 已发布 28，全部公开下载；0 条示例 |

### 3.2 产品与规格书覆盖（`products`）

“可候选”口径：`publicationStatus=published` 且 `isSample!=true` 且 `specificationsConfirmed=true` 且 `modelNumber` 非空。

| 品类 | 总数 | 已发布 | 非示例 | 参数已确认 | 有可订货码 | **可候选** | 可候选有已发布规格书 | 核心五字段齐全* |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| eMMC | 49 | 38 | 25 | 25 | 36 | **25** | 25（经系列 25，经型号 11） | 24/25 |
| SPI NAND | 15 | 4 | 4 | 4 | 15 | **4** | 4（经系列 4，经型号 2） | 4/4 |
| UFS | 14 | 9 | 5 | 5 | 10 | 5 | 未纳入首批 | — |
| LPDDR | 33 | 9 | 0 | 0 | 24 | **0** | — | — |
| ePOP | 5 | 5 | 0 | 0 | 0 | **0** | — | — |

\* 核心五字段：`capacity`、`interface`、`temperature`、`package`、`voltage` 均非空。eMMC 有 1 条可候选型号缺 `voltage`，对比结果必须显示为 `unknown`，不能猜测。

可候选 eMMC 的规格字段覆盖：capacity 25/25、interface 25/25、temperature 25/25、package 25/25、voltage 24/25、series 25/25。可候选 SPI NAND 四项示例：`FS35ND04G-S2Y2QWFI000`、`F35SQA002G-WWT`、`F35UQA001G-WWT`、`F35SQA001G-WWT`，核心字段均齐全。

### 3.3 料号档案（`part-records`）已发布且已核验

| 品类 | 总数 | 已发布且已核验 | 有 `sourceUrl` | 关联规格书 | 关联产品 |
|---|---:|---:|---:|---:|---:|
| eMMC | 39 | 24 | 0 | 24 | 24 |
| SPI NAND | 15 | 4 | 0 | 4 | 4 |
| UFS | 9 | 4 | 0 | 4 | 4 |
| LPDDR | 27 | 0 | — | — | — |

发现：已发布且已核验的 32 条 `part-records` 中 `sourceUrl` 全部为空；虽然都通过 `documents` 关联了规格书，但新页面展示证据来源时需要规格书链接或补充来源，不能显示空来源。

### 3.4 资料（`documents`）

- 33 条全部有文件 URL；28 条已发布且均为 `public`。
- 20 条已发布资料关联具体产品，27 条关联系列。
- 现有资料均为 FORESEE 自有规格书；无竞品 Datasheet 入库。

## 4. 首期导入范围建议

1. **启用 eMMC 与 SPI NAND**：只读取站内符合条件的 29 个自有型号（25 + 4）作为候选池；不满足“已发布 + 非示例 + 参数确认 + 可订货码”的型号不得出现在结果中。
2. **暂不启用 DDR4 / LPDDR / ePOP**；UFS 保留到第二阶段，待产品主数据补齐后再开启。
3. **竞品数据先合法取得再导入**：首批对标品牌 Micron / Samsung / SK hynix；竞品条目先按来源授权规则录入 `competitor-parts`（可手工或 CSV 导入，需填写来源元数据与授权状态）。没有授权或来源的条目不发布、不产生公开推荐。
4. **候选关系**：可用纯函数按品类与规格对比生成候选预览，再写入 `cross-reference-candidates`；首期只展示同品类候选，未知字段记 `unknown`，不显示兼容百分比/单一数字分数，不自动宣称兼容或可替代。
5. **展示提示**：所有结果页固定提示“本系统仅提供选型参考，不构成兼容保证；实际使用前请索取样品并在您的项目中测试验证。”；搜索结果页默认 `noindex`。
6. **数据固定流程**：任何对本地/生产库的写入先在本地测试实例验证；本轮不写库、不运行迁移，实施前按 `AGENTS.md` 与 `spec/INVARIANTS.md` 补备份与门禁。
