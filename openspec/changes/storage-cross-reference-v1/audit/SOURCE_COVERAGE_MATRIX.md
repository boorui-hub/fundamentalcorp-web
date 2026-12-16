# SOURCE_COVERAGE_MATRIX — Storage Cross-Reference V1

工作簿：`storage_cross_reference_competitor_seed_2026-12-16.xlsx`。所有记录在来源授权确认前仅能以草稿保存，不得公开推荐。

## 1. 精确 MPN 覆盖矩阵

| 品牌 | 品类 | 精确 MPN 数 | 来源质量 | 生命周期 / 资料状态 | 参数缺口摘要 | 下一步 |
|---|---|---:|---|---|---|---|
| Micron | eMMC | 6 | 官方 MPN 详情页 + 工业级 Datasheet 线索 | 4 production(active) / 2 end_of_life(eol)；current | 电压、接口模式、eMMC Class、性能（顺序/随机读写）未从已索引页面确认 | Owner 核对 MPN 对应 Datasheet 与 I/O 电压、性能后再进入审核 |
| Micron | SPI NAND | 1 | 官方 MPN 详情页 + Datasheet listing | contact_sales → 库内 lifecycle=unknown；current | x1/x2/x4 需按订货码确认；部分扩展字段为空 | 下载并校验精确订货码 Datasheet、哈希留证 |
| Samsung | eMMC | 11 | 2013 官方历史手册 | 当前生命周期未知；库内 historical / lifecycle=unknown | 电压、温度、接口模式、NAND 类型、性能等从历史手册表提取，完整度有限 | 获取现役 MPN Datasheet 与生命周期证据前不得公开 |
| SK hynix | eMMC | 5 | 2020 官方 eMMC 目录 | 当前生命周期未知；库内 verify_lifecycle / lifecycle=unknown | 温度、NAND 类型、组件配置、性能缺失；电压仅 VCC/VCCQ 标称值 | 逐型号核实生命周期并取得现役 Datasheet |
| Samsung | SPI NAND | 0 | 未在官方来源集中确认精确 MPN | 未建立 | — | 找到官方料号与 Datasheet 前不创建记录 |
| SK hynix | SPI NAND | 0 | 未在官方来源集中确认精确 MPN | 未建立 | — | 找到官方料号与 Datasheet 前不创建记录 |

## 2. 来源与证据统计

- Evidence Sources：10 个；Part Parameters：279 条（全部 `value_status=known`）；Field Evidence：279 条（全部 `verification_status=pending_owner_review`）。
- 每个 MPN 的参数均绑定到其 `source_id`；没有跨来源多源绑定，也没有发现参数键缺失字段证据绑定的情况。
- 来源权限全部为 `public_reference_only_reuse_rights_not_confirmed`，因此全部记录 `rightsStatus=pending`、`permittedUse` 仅 `storage`。
- 官方来源链接使用工作簿中列出的厂商官方域（Micron 区域域/主域、Samsung 下载域、SK hynix 产品域）；未发生在编写阶段的外部抓取或第三方平台 API 调用。

## 3. 系列级资料（不入 MPN 表）

工作簿 `Series Profiles` 有 2 条 Samsung 系列级资料：

- `SAMSUNG-EMMC51-GENERAL`（eMMC 5.1 系列，8–256GB 系列范围）
- `SAMSUNG-EMMC51-AUTOMOTIVE`（Automotive eMMC 5.1，32–128GB 系列范围）

两条均标注 `record_type=series_profile_not_mpn` 且明确要求不得复制到具体 MPN；本次**未导入**为竞品料号，也未拿系列值去填充任何精确 MPN，避免虚构参数。

## 4. 缺失参数与禁止推断清单

- 缺失字段保持空值，页面/对比显示 `unknown`，不计为一致。
- 不得从同系列型号推断具体参数；不得把 Contact Sales 当作现役；不得把 Samsung 2013 手册或 SK hynix 2020 目录当作当前供货证明。
- 公开的 eMMC / SPI NAND 细分字段（Bus Width、RPMB、Page/Block Size、ECC、Plane、Boot Partition 等）已在模型中预留字段；当前工作簿未提供的数据保持为空，后续由 Datasheet 证据补充。
