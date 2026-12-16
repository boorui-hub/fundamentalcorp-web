# DATA_COVERAGE_REPORT — Storage Cross-Reference V1

## 1. 实际导入的竞品料号

本地库 `competitor-parts` 实际导入 **23 条**（批次 `cross-reference-workbook-2026-12-16`），全部为 `draft + unverified + rightsStatus=pending`，未公开发布：

| 品牌 | 品类 | 总数 | 生命周期（库内） | 资料状态 |
|---|---|---:|---|---|
| Micron | eMMC | 6 | active 4 / eol 2 | current |
| Micron | SPI NAND | 1 | unknown（Contact Sales） | current |
| Samsung | eMMC | 11 | unknown（2013 历史手册） | historical |
| SK hynix | eMMC | 5 | unknown（2020 目录） | verify_lifecycle |
| Samsung | SPI NAND | 0 | — | — |
| SK hynix | SPI NAND | 0 | — | — |
| **合计** | — | **23** | — | — |

- 证据来源 10 个；参数 279 条；字段证据绑定 279 条。
- Samsung 系列级资料 2 条（`SAMSUNG-EMMC51-GENERAL`、`SAMSUNG-EMMC51-AUTOMOTIVE`）为 `series_profile_not_mpn`，未扁平化入 MPN 记录。
- 旧 12 条草稿种子已按确认替换删除；旧 Micron 2 个料号（`MTFC64GAXAQEA-WT`、`MT29F1G01ABAFD12-IT:F`）不在工作簿中，未保留在库，记录于覆盖差异。

## 2. 自有产品候选池（本地库实际查询）

| 品类 | 可候选型号（published + 非示例 + 参数确认 + recordType=model + 有料号） | 有已发布公开规格书 |
|---|---:|---:|
| eMMC | 24 | 24 |
| SPI NAND | 4 | 4 |
| UFS（仅内部测试） | 4 | 未纳入首批公开 |
| LPDDR | 0 | — |
| ePOP | 0 | — |

- 与早期审计差异：早期记录 eMMC 25 / UFS 5，实查发现各含 1 条 `recordType=overview` 系列概览（`FORESEE-EMMC-FAMILY`、`FORESEE-UFS-FAMILY`），不是具体订货型号，因此按数据库审计结果修正为 eMMC 24、SPI NAND 4、UFS 4。
- UFS 可订货型号：`FEUDME128G-B8A19`、`FEUDME256G-C8H09`、`FEUDME128G-C8H09`、`FEUDME064G-B8A19`。

## 3. Datasheet 与缺口

- 本地 `documents` 中竞品 Datasheet 原文件为 **0**；本次导入的 23 条竞品记录只保存来源链接/文档版本/定位/采集时间，未复制版权受限 PDF。
- 23 条均缺少 MPN-specific 可下载 Datasheet 的本地证据与哈希；其中：
  - Micron 7 条：引用官方 part detail / 工业级 Datasheet 线索，需 Owner 核对并下载精确订货码 Datasheet；
  - Samsung 11 条：来自 2013 官方历史手册，不是现役证明；
  - SK hynix 5 条：来自 2020 官方目录，当前生命周期未知。
- 参数缺口：电压可用 6/23、温度 7/23、协议 19/23、接口模式 6/23；扩展细分字段（Bus Width、RPMB、Page/Block Size、ECC、Plane 等）当前工作簿未提供，库内保持空值，显示 `unknown`。
- DDR4 暂缓；LPDDR / ePOP 不启用；UFS 公开关闭。
