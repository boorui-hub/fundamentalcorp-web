# OWNER_REVIEW_CHECKLIST — 竞品种子逐条核对清单

日期：2026-12-16。本地批次：`cross-reference-workbook-2026-12-16`，共 23 条，当前全部 `draft + unverified + rightsStatus=pending`。
填写方式：Owner 逐条核对后，将结论填写为「通过 / 退回 / 不发布」；通过项需在 CMS 中补齐 `verificationStatus=source_checked`、`rightsStatus=approved`、`permittedUse` 含 `public_display`、`verifiedBy/verifiedAt`、`publishedBy/publishedAt`，不得由脚本自动填写。

## 统一来源索引

| 来源 ID | 品牌 | 来源 / 文档版本 | 链接 |
|---|---|---|---|
| SRC-MICRON-MTFC32GBCAQTC-IT 等 6 条 | Micron | 官方 part detail + e.MMC Industrial Data Sheet，2025-01-10 | `https://www.micron.com/products/storage/managed-nand/emmc/part-catalog/part-detail/<mpn>`（区域域见各记录 sourceUrl） |
| SRC-MICRON-MT29F1G01ABAFDSF-AAT-F | Micron | 1Gb 1.8V, 3.3V x1/x2/x4 SPI NAND Data Sheet (Automotive)，2023-10-04 | `https://www.micron.com/products/storage/nand-flash/slc-nand/part-catalog/part-detail/mt29f1g01abafdsf-aat-f` |
| SRC-SKHYNIX-EMMC-CATALOG-2020 | SK hynix | SK hynix eMMC 5.1 Line-up (B-EMMC-E01-201118-R00)，2020-11-18 | `https://product.skhynix.com/download.do?attNo=266&attTypeCd=SKT02` |
| SRC-SAMSUNG-EMMC-BROCHURE-2013 | Samsung | Samsung eMMC official product brochure / Part Number Matrix，2013 | `https://download.semiconductor.samsung.com/resources/brochure/Samsung_eMMC_2013-0.pdf` |

统一待确认：全部 10 个来源的权限均为 `public_reference_only_reuse_rights_not_confirmed`；Owner 确认允许公开引用前，`rightsStatus` 必须保持 `pending`。

---

## Micron（7 条：eMMC 6 + SPI NAND 1）

来源均为官方 MPN 详情页；全部 `historicalStatus=current`。

| # | MPN | 品类 | 当前生命周期 | 已填参数摘要 | 缺失参数（库内为空） | 核对结论（Owner） |
|---:|---|---|---|---|---|---|
| 1 | MTFC32GBCAQTC-IT | eMMC | active（Production） | 32 GB / MMC 5.1 / -40~+85°C / 153-ball WFBGA / 32Gb x8；无电压/接口/性能 | interface, busWidth, voltage, sequentialRead/Write, randomRead/WriteIops, sustainedPerformance, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 2 | MTFC64GBCAQTC-IT | eMMC | active（Production） | 64 GB / MMC 5.1 / -40~+85°C / 153-ball WFBGA / 64Gb x8；无电压/接口/性能 | 同上 | □通过 □退回 □不发布 |
| 3 | MTFC128GBCAQTC-IT | eMMC | active（Production） | 128 GB / MMC 5.1 / -40~+85°C / 153-ball WFBGA / 128Gb x8；无电压/接口/性能 | 同上 | □通过 □退回 □不发布 |
| 4 | MTFC256GBCAQTC-IT | eMMC | active（Production） | 256 GB / MMC 5.1 / -40~+85°C / 153-ball WFBGA / 256Gb x8；无电压/接口/性能 | 同上 | □通过 □退回 □不发布 |
| 5 | MTFC64GBCAQTC-WT | eMMC | eol（End of Life） | 64 GB / MMC 5.1 / -25~+85°C / 153-ball WFBGA / 64Gb x8；无电压/接口/性能 | 同上 | □通过 □退回 □不发布 |
| 6 | MTFC128GBCAQTC-WT | eMMC | eol（End of Life） | 128 GB / MMC 5.1 / -25~+85°C / 153-ball WFBGA / 128Gb x8；无电压/接口/性能 | 同上 | □通过 □退回 □不发布 |
| 7 | MT29F1G01ABAFDSF-AAT:F | SPI NAND | unknown（Contact Sales） | 1 Gb / x1（详情页；Datasheet 系列支持 x1/x2/x4，需按订货码确认）/ 3.3V / -40~+105°C / GREEN 封装 / 1Gb x1 | dataRate, pageSize, blockSize, planeConfiguration, eccCapability, eccRequirement, badBlockManagement, endurance, commandCompatibility；另需确认 x1/x2/x4 与精确 Datasheet | □通过 □退回 □不发布 |

> 注意：两张 WT 型号必须保持 `lifecycle=eol`，不得显示为现役；Micron eMMC 的电压/接口/性能需从 MPN 对应 Datasheet 核对后才能补，不能从同系列猜测。

---

## Samsung（11 条：全部 eMMC，2013 历史手册）

来源均为 `SRC-SAMSUNG-EMMC-BROCHURE-2013`；全部 `historicalStatus=historical`、`lifecycle=unknown`。**当前生命周期未确认，不得作为现役推荐或直接公开。**

| # | MPN | 容量 | 协议 | 组件配置 | 性能（顺序读/写 MB/s） | 缺失参数（库内为空） | 核对结论（Owner） |
|---:|---|---|---|---|---|---|---|
| 8 | KLM4G1YEMD-C031 | 4 GB | 无 | 32Gb*1 | 100 / 6 | protocol, interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 9 | KLM8G1WEMB-B031 | 8 GB | 无 | 64Gb*1 | 100 / 6 | protocol, interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 10 | KLMAG2WEMB-B031 | 16 GB | eMMC 5.0 | 64Gb*2 | 170 / 11 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 11 | KLMBG4WEBC-B031 | 32 GB | eMMC 5.0 | 64Gb*4 | 200 / 50 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 12 | KLMCG8WEBC-B031 | 64 GB | eMMC 5.0 | 64Gb*8 | 200 / 50 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 13 | KLM4G1FEAC-B031 | 4 GB | 无 | 32Gb*1 | 150 / 10 | protocol, interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 14 | KLM8G1GEAC-B031 | 8 GB | 无 | 64Gb*1 | 180 / 20 | protocol, interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 15 | KLMAG2GEAC-B031 | 16 GB | eMMC 5.0 | 64Gb*2 | 240 / 40 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 16 | KLMBG4GEAC-B031 | 32 GB | eMMC 5.0 | 64Gb*4 | 240 / 60 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 17 | KLMCG8GEAC-B031 | 64 GB | eMMC 5.0 | 64Gb*8 | 240 / 60 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 18 | KLMDGAGEAC-B001 | 128 GB | eMMC 4.5 | 64Gb*16 | 150 / 50 | interface, busWidth, voltage, temperature, sustainedPerformance, nandFlash, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |

> 全部 Samsung 条目封装字段仅为 `FBGA (package family not specified in matrix)`，尺寸来自 2013 手册；需 Owner 确认历史资料适用范围。系列级资料 2 条（`SAMSUNG-EMMC51-GENERAL`、`SAMSUNG-EMMC51-AUTOMOTIVE`）未入库、不得复制到 MPN。

---

## SK hynix（5 条：全部 eMMC，2020 目录）

来源均为 `SRC-SKHYNIX-EMMC-CATALOG-2020`；全部 `historicalStatus=verify_lifecycle`、`lifecycle=unknown`。

| # | MPN | 容量 | 协议 / 接口 | 电压 | 封装 / 尺寸 | 缺失参数（库内为空） | 核对结论（Owner） |
|---:|---|---|---|---|---|---|---|
| 19 | H26M41208HPR | 8 GB | eMMC 5.1 / HS400 + CMDQ | VCC 3.3 V; VCCQ 1.8 V | 153FBGA / 11.5 x 13 x 0.8 | busWidth, temperature, sequentialRead/Write, randomRead/WriteIops, sustainedPerformance, nandFlash, componentConfiguration, reliability, bootPartition, rpmb | □通过 □退回 □不发布 |
| 20 | H26M51002KPR | 16 GB | eMMC 5.1 / HS400 + CMDQ | VCC 3.3 V; VCCQ 1.8 V | 153FBGA / 11.5 x 13 x 0.8 | 同上 | □通过 □退回 □不发布 |
| 21 | H26M62002JPR | 32 GB | eMMC 5.1 / HS400 + CMDQ | VCC 3.3 V; VCCQ 1.8 V | 153FBGA / 11.5 x 13 x 1.0 | 同上 | □通过 □退回 □不发布 |
| 22 | H26M74002HMR | 64 GB | eMMC 5.1 / HS400 + CMDQ | VCC 3.3 V; VCCQ 1.8 V | 153FBGA / 11.5 x 13 x 1.0 | 同上 | □通过 □退回 □不发布 |
| 23 | H26T87001CMR | 128 GB | eMMC 5.1 / HS400 + CMDQ | VCC 3.3 V; VCCQ 1.8 V | 153FBGA / 11.5 x 13 x 1.0 | 同上 | □通过 □退回 □不发布 |

> 2020 目录仅证明当时产品线，不构成当前供货/生命周期证明；需 Owner 逐型号确认当前生命周期。温度、NAND 类型、性能未在目录中给出，保持 unknown。

---

## 范围与发布决策（Owner 填写）

- [ ] 确认 eMMC 公开品类：可订货型号按数据库审计为 24 个（`FORESEE-EMMC-FAMILY` overview 不计入）。
- [ ] 确认 SPI NAND 公开品类：可订货型号 4 个。
- [ ] 确认 UFS 范围：实际可订货型号 4 个（`FEUDME128G-B8A19`、`FEUDME256G-C8H09`、`FEUDME128G-C8H09`、`FEUDME064G-B8A19`），`FORESEE-UFS-FAMILY` 为 overview；是否修正此前“5 个”口径：________。
- [ ] 确认 Samsung / SK hynix SPI NAND 暂缓建立记录（当前 0 条精确 MPN）。
- [ ] 确认来源授权范围与可公开展示的允许用途：________。
- [ ] 确认通过核对的 MPN 列表（可附页）：________。
- [ ] 指定 CMS 发布操作账号 / 流程：________。

Owner 签字：____________　日期：____________

> 在 Owner 完成上述确认并在 CMS 执行发布前，23 条记录继续保持 `draft + unverified + pending`，`/alternatives` 与 `/api/alternatives` 不返回任何竞品草稿数据。
