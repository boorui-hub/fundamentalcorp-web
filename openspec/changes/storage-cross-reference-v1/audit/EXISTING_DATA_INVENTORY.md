# EXISTING_DATA_INVENTORY — Storage Cross-Reference V1

盘点日期：2026-12-16。数据来源：本地开发库只读查询（`127.0.0.1:5432/ic_storage`）。

## 1. 集合总量

| 集合 | 总数 | 备注 |
|---|---:|---|
| `products` | 116 | 自有产品/系列概览 |
| `part-records` | 90 | 已发布且已核验 32；`sourceUrl` 全为空 |
| `cross-brand-parts` | 0 | 保持原语义，不复用 |
| `part-queries` | 0 | — |
| `series` | 8 | — |
| `documents` | 33 | 已发布且 `distribution=public` 28 条，全部有 URL |
| `competitor-parts` | 23 | 本次导入的工作簿种子，全部 `draft + unverified + pending` |
| `cross-reference-candidates` | 0 | 候选关系尚未由 Owner 发布 |
| `part-market-signals` | 0 | V1 不导入未授权数据 |

## 2. 自有型号候选池（`products`，只读统计）

可候选口径：`publicationStatus=published`、`isSample!=true`、`specificationsConfirmed=true`、`recordType=model`、`modelNumber` 非空、品类属于公开启用范围。

| 品类 | 总数 | 可候选型号 | 有已发布公开规格书 |
|---|---:|---:|---:|
| eMMC | 49 | **24** | 24 |
| SPI NAND | 15 | **4** | 4 |
| UFS（内部测试） | 14 | **4** | — |
| LPDDR | 33 | 0 | — |
| ePOP | 5 | 0 | — |

### UFS 差额说明

早期审计记录为 5 个 UFS 候选；本次逐条核对发现：

- 可订货型号 4 个：`FEUDME128G-B8A19`、`FEUDME256G-C8H09`、`FEUDME128G-C8H09`、`FEUDME064G-B8A19`；
- 另有 1 条 `FORESEE-UFS-FAMILY` 为 `recordType=overview` 系列概览，不是具体型号，不能作为 UFS 候选型号计入。

eMMC 的早期 25 与本次 24 同理：`FORESEE-EMMC-FAMILY` 为 overview，不计入可候选型号。

## 3. 资料（`documents`）

- 已发布且公开：28 条；可候选 eMMC 24/24、SPI NAND 4/4 均至少关联一条已发布公开规格书。
- 竞品 Datasheet 原文件未复制入 `documents`；工作簿仅保存来源元数据与生成链接，待授权与 Owner 核对后再决定是否需要保存链接或补充证据。
- `part-records` 已发布且已核验 32 条的 `sourceUrl` 全为空，说明新页面必须以 `documents` 关联和 `competitor-parts` 来源字段为准展示证据。

## 4. 本次竞品种子库内现状

来源：`storage_cross_reference_competitor_seed_2026-12-16.xlsx`，批次 `cross-reference-workbook-2026-12-16`。

| 品牌 | 品类 | 记录数 | 生命周期 | 资料状态 | 来源类型 |
|---|---|---:|---|---|---|
| Micron | eMMC | 6 | 4 active + 2 eol | current | manufacturer_product_page |
| Micron | SPI NAND | 1 | unknown（来源 Contact Sales） | current | manufacturer_product_page |
| Samsung | eMMC | 11 | unknown（2013 历史手册） | historical | manufacturer_datasheet |
| SK hynix | eMMC | 5 | unknown（2020 目录待核实） | verify_lifecycle | manufacturer_datasheet |
| **合计** | — | **23** | active 4 / eol 2 / unknown 17 | current 7 / historical 11 / verify_lifecycle 5 | — |

全部 23 条：`publicationStatus=draft`、`verificationStatus=unverified`、`rightsStatus=pending`、`permittedUse=['storage']`；未产生公开搜索结果。

## 5. 旧种子处理

- 本次之前本地导入的 12 条旧草稿种子批次 `cross-reference-v1-2026-12-16` 已按确认方案校验安全后删除，并用工作簿 23 条记录替换。
- 旧数据中 2 个 Micron 料号 `MTFC64GAXAQEA-WT`、`MT29F1G01ABAFD12-IT:F` 不在工作簿中，未保留在库内；已记录在数据覆盖差异中。
