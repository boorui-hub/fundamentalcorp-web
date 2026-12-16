# DATA_MODEL_REPORT — Storage Cross-Reference V1

## 1. 新增集合

| 集合 | 用途 | 访问控制 | 关键约束 |
|---|---|---|---|
| `competitor-parts` | 有来源的竞品料号参数与授权/核对元数据 | 公开读取 `publicCompetitorWhere`；写 `contentAccess`；删 `admin` | `normalizedKey` 唯一；发布 hook 强制来源齐全、`source_checked`、Owner 字段、`rightsStatus=approved`、`permittedUse` 含 `public_display`、公开品类且仅 eMMC/SPI NAND；历史资料不得 active；UFS 不可发布 |
| `cross-reference-candidates` | 竞品料号 ↔ 自有型号候选关系 | 公开读取 `publicCandidateWhere`；写 `contentAccess`；删 `admin` | 双关系必填、品类一致、组合去重；发布需要双方满足公开条件、非 rejected、非 UFS；保存时写入 `ruleVersion` / `matchLevel` / `differenceKeys` |
| `part-market-signals` | 市场信号扩展接口 | 公开读取需 `rightsStatus=approved` 且含 `public_display`；写 `contentAccess`；删 `admin` | 内部信号必须填时间范围；V1 未导入任何数据、页面不展示；未接入第三方 API |

## 2. 字段扩展

- `competitor-parts` 在原有来源/授权/Owner/生命周期字段基础上新增：
  - `sourceLocator`、`lifecycleSource`（来源定位与生命周期依据原文）
  - eMMC / SPI NAND 细分字段：`busWidth`、`componentConfiguration`、`sequentialRead`、`sequentialWrite`、`randomReadIops`、`randomWriteIops`、`sustainedPerformance`、`reliability`、`bootPartition`、`rpmb`、`emmcClass`、`pinCount`、`pageSize`、`blockSize`、`planeConfiguration`、`eccCapability`、`eccRequirement`、`badBlockManagement`、`endurance`、`commandCompatibility`。
- `products` 同步新增上述细分字段（可选文本），用于未来自有型号参数对比；存量数据保持空值，不推断填充。
- `payload-types.ts` 通过 `npm run payload -- generate:types` 重新生成，无手工修改。
- 本地开发库通过仓库既有 `scripts/sync-db.ts`（仅本地开发库 push）同步新增表与列；未执行生产迁移。

## 3. 匹配与对比内核

- `lib/cross-reference-search.ts`：`CROSS_REFERENCE_RULE_VERSION = cross-reference-v1-2026-12-16`；按品类字段列表三态对比 `match / differs / unknown`；任一缺失或无法归一即 `unknown`，不计通过。
- 归一化复用 `lib/cross-reference-matching.ts` 的容量（区分 GB/Gb）、温度区间、多轨电压、接口模式、协议版本；新增封装顺序归一与性能数值/单位归一（如 `400` 与 `400 MB/s`）。
- 候选排序：差异少 → 未知少 → 审核状态等级 → `sortOrder` → 型号；不使用销量、库存或价格。
- 不输出兼容百分比或单一数字分数；保持既有“候选匹配 ≠ 参数已验证 ≠ 可直接替代”三态/定性摘要口径。
- 公开读取只经 Payload 公共访问规则（`lib/cross-reference-data.ts`，`overrideAccess: false`），并在纯函数入口再次过滤公开/合格数据。

## 4. 导入与模板

- `scripts/import-competitor-workbook.ts`：工作簿校验（来源、证据绑定、参数键、生命周期、权限状态、Coverage 交叉核对）→ 默认 dry-run → `--apply --replace-previous-seed` 替换旧草稿批次；仅本地库；全部记录默认 draft/unverified/pending；幂等（重复 dry-run 显示 duplicate）。
- `lib/competitor-csv.ts` + `scripts/import-competitor-csv.ts` + `scripts/competitor-parts-template.csv`：CSV 模板、RFC4180 解析、按行号/字段错误、公式注入前缀拒绝、枚举与必填校验、preview/`--commit` 幂等本地写入（仅 draft）。
- `scripts/extract-seed-workbook.py`：只读提取 xlsx 各 sheet 为 JSON（因工作簿使用前缀 OOXML 标签 ExcelJS 无法解析；需要 Python + openpyxl）。
