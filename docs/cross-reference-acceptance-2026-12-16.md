# 跨品牌替代规划 · 验收与归档记录 · 2026-12-16

结论：规划包第 1–10 项变更的**存储无关契约内核**与 C07 的只读对比页/API 已全部实现、测试并提交到本地分支 `feature/cross-reference`，本地门禁全绿。本记录做验收归档整理，**不表示**真实竞品数据已入库、schema/CMS 已接入、OpenSpec 变更已获 G1–G5 批准或已上线。未推送远端、未改生产数据库、未执行迁移、未新增运行时依赖。

## 一、变更交付清单

| 编号 | Change ID | 提交 | 交付物 | 测试（`spec/test-baseline.json` 静态计数） |
|---|---|---|---|---|
| C01 | `cross-reference-domain-and-data-governance` | `6bcb00a` | `lib/cross-reference-governance.ts`、`openspec/config.yaml`、`openspec/changes/cross-reference-domain-and-data-governance/` | `cross-reference-governance.test.ts`：9 用例 / 55 断言 |
| C02 | `foresee-hflash-product-master` | `8324039` | `lib/product-master.ts` | `product-master.test.ts`：6 用例 / 36 断言 |
| C03 | `competitor-part-catalog-and-import` | `d313ffb` | `lib/competitor-catalog.ts` | `competitor-catalog.test.ts`：6 用例 / 27 断言 |
| C04 | `datasheet-evidence-version-pipeline` | `9c40e1a` | `lib/datasheet-evidence.ts` | `datasheet-evidence.test.ts`：6 用例 / 30 断言 |
| C05 | `cross-reference-matching-engine` | `35dd054` | `lib/cross-reference-matching.ts`、规划包导入 | `cross-reference-matching.test.ts`：11 用例 / 52 断言 |
| C06 | `fae-review-workflow` | `e84449d` | `lib/fae-review-workflow.ts` | `fae-review-workflow.test.ts`：11 用例 / 90 断言 |
| C07 | `customer-cross-reference-portal`（可见子集） | `1184001` | `app/(frontend)/compare/page.tsx`、`app/api/compare/route.ts`、`lib/spec-compare.ts`、`scripts/verify-compare.ts` | `spec-compare.test.ts`：5 用例 / 19 断言；另有本地 3100 实测记录 |
| C08 | `inquiry-crm-conversion` | `83ccf72` | `lib/inquiry-conversion.ts` | `inquiry-conversion.test.ts`：8 用例 / 77 断言 |
| C09 | `security-privacy-and-seo` | `fda987d` | `lib/security-privacy-seo.ts` | `security-privacy-seo.test.ts`：12 用例 / 89 断言 |
| C10 | `ufs-lpddr-and-advanced-memory-expansion` | `4a164d0` | `lib/advanced-memory.ts` | `advanced-memory.test.ts`：10 用例 / 64 断言 |

边界说明：

- C01–C04、C06–C10 的契约内核提交未修改 `collections/**`、`payload-types.ts`、`payload.config.ts`、`templates/**`、`package.json`。
- C05 所在提交 `35dd054` 同时包含该分支此前已有的应用文章与联系邮箱同步改动、以及规划包导入；其自身交付为 eMMC 确定性规则内核与测试。
- C07 采用独立 `/compare` 路由与 `/api/compare`，只读现有 CMS 已发布、非 Sample、参数确认的真实型号，不改 `templates/contracts.ts` 或任何模板组件；只输出规格对比 `match | differs | unknown`，不输出替代/兼容结论或百分比。

## 二、本地验证证据（2026-12-16 实际运行）

| 检查 | 结果 |
|---|---|
| `npx tsx --test tests/*.test.ts` | 287 项测试，287 通过，0 失败，0 跳过 |
| `npm run typecheck` | 无错误 |
| `npm run gate` | 6 项 required 全部 PASS：tests_pass / typecheck_pass / test_integrity / invariants / template_release / scope |
| `spec/test-baseline.json` | 46 文件 / 306 用例 / 1223 断言（门禁静态计数，按正则 `test(` 与 `assert.*(` 统计，含正则 `.test(` 命中，与运行时 287 项口径不同） |
| `npm run phase -- status` | 当前任务已完成 `spec → tests → implementation → verification → human`，`human` 于 2026-12-16 由人工确认 |
| C07 `scripts/verify-compare.ts`（此前实测记录） | 通过：真实料号 API 200 且含 `differs`/`unknown`；同料号仅 `match`/`unknown`；未收录 404、单料号 400；1440/390 无横向溢出与浏览器报错；判定、依据、noindex 与禁用词检查通过；截图位于被忽略的 `docs/verification/compare-desktop.png`、`docs/verification/compare-mobile.png`（未入库） |

## 三、对照规划包验收标准

以下状态只按现有证据判定：`契约已覆盖` 指纯函数与单测/实测覆盖；`待接入/待人工` 指尚未做真实接入或需批准，不得据此当作已上线。

### A. Data correctness

| 验收项 | 状态 | 依据 |
|---|---|---|
| 已发布候选须精确订货码，系列级排除 | 契约已覆盖，真实数据待接入 | C02/C03 单测 |
| 关键规格须有来源与审核人 | 契约已覆盖，真实库待接入 | C02/C04 单测 |
| 原 PN 与后缀保留、归一化测试 | 契约已覆盖 | C02/C03 单测 |
| 冲突 Datasheet 值标记复核 | 契约已覆盖 | C02/C04 单测 |
| 停更/EOL/NRND/unknown 不得表示确认库存 | 契约已覆盖 | C02 单测 |

### B. Matching safety

| 验收项 | 状态 | 依据 |
|---|---|---|
| 缺 Ball Map 不得标 Pin-to-Pin | 契约已覆盖 | C05/C10 单测 |
| 协议/接口不同过不了 Pin-to-Pin 硬门槛 | 契约已覆盖 | C05/C10 单测 |
| 电压不兼容失败或阻断 | 契约已覆盖 | C05/C10 单测 |
| 温度不匹配须暴露并阻断范围外候选 | 契约已覆盖 | C05/C10 单测 |
| 关键字段未知 → Insufficient Data 或人工审核 | 契约已覆盖 | C05/C10 单测 |
| UFS/eMMC/LPDDR/ePOP 不得按语义相近混比 | 契约已覆盖 | C10 类别门单测 |
| 无结果不编造 PN | 部分覆盖 | C05 只从输入记录分类，C07 未收录返回 404；真实检索引擎未接入 |
| MVP 不显示兼容百分比 | 契约与页面已覆盖 | C05/C10 单测与 C07 禁用词实测 |

### C. AI Datasheet extraction

| 验收项 | 状态 | 依据 |
|---|---|---|
| 关键值链接页/段/表/源文件版本 | 契约已覆盖，抽取管线未接入 | C04 单测 |
| 低置信/冲突/OCR 关键字段需人审 | 契约已覆盖，管线未接入 | C04 单测 |
| 恶意/超大/畸形/加密文件安全拒绝或复核 | 契约已覆盖，上传端点未接入 | C04/C09 单测 |
| PDF 内嵌指令按不可信数据处理 | 契约已覆盖 | C04 单测 |
| 客户文件默认私有且不用于训练 | 契约已覆盖，真实存储/权限未接入 | C09 单测 |

### D. FAE workflow

| 验收项 | 状态 | 依据 |
|---|---|---|
| 批准映射含审核人/日期/范围/证据包 | 契约已覆盖，后台流程未接入 | C06 单测 |
| Pin-to-Pin 候选显式封装/Ball Map/电气复核 | 契约已覆盖 | C06 单测 |
| 项目验证含 SoC/PCB/固件/OS/工况/测试证据 | 契约已覆盖 | C06 单测 |
| 版本/PCN/EOL/环境变化触发复验 | 契约已覆盖 | C06 单测 |
| 销售不得改技术结论 | 契约已覆盖，真实权限未接入 | C06/C09 单测 |

### E. Customer and business flow

| 验收项 | 状态 | 依据 |
|---|---|---|
| 基础查询免强制注册 | 现有站点能力 + C07 只读公开页 | `/compare` 与现有站点页面 |
| 可请求 FAE/样品/报价 | 契约已覆盖，Case 入库与 CRM 未接入 | C08 单测 |
| 提交生成唯一 Case/Ticket ID | 契约已覆盖，未接入真实接口 | C08 单测 |
| 内部可见销售/FAE 归属 | 契约已覆盖，后台未接入 | C06/C08 单测 |
| 客户只能访问自己的项目数据与文件 | 契约已覆盖，项目存储未接入 | C09 单测与既有权限机制 |
| 无结果可转人工寻源 | 契约已覆盖，入口未接入 | C08 单测 |

### F. Security, privacy and SEO

| 验收项 | 状态 | 依据 |
|---|---|---|
| 角色权限与审计事件有测试 | 契约已覆盖，真实接入待验证 | C09 单测 |
| 上传扫描/隔离/限流/访问控制有测试 | 契约已覆盖，真实端点待接入 | C09 单测 |
| 隐私声明/同意/保留/删除/角色获批准 | 待人工审批 | 既有隐私文案与 C09 契约，法务/隐私审批记录缺失 |
| 客户结果 URL noindex 且不可枚举 | 契约已覆盖；`/compare` 已实测 noindex，真实结果页未上线 | C09 单测与 C07 实测 |
| 公开 SEO 页有独立价值且不泄露客户数据 | 部分覆盖，内容运营待人工复核 | 既有站点页面与 C09 契约 |
| 商标与免责声明经法务审查 | 待人工审查 | 无审查记录 |

### G. Release gates

全部待人工确认，均未在本次归档中视为满足：

- P0 仓库审计：规划包已有 `02_Audit/CURRENT_SITE_AUDIT.md`，但无正式批准记录。
- G1 产品数据来源与权利批准：未记录；真实竞品库 `cross-brand-parts` 仍为 0，未编造数据。
- G2 eMMC 匹配规则由 FAE 批准：未记录人工批准。
- G3 安全/隐私审查批准：未记录。
- UAT（真实授权测试料号与负例）：未执行。
- 回滚与备份恢复演练：本次未执行。
- 无未解决严重问题：未做上线前单独审计。

## 四、人工门禁与遗留事项

- `npm run check` 列出的 11 条 `[人工]` 不变量（角色隔离、`/api/lead` 剥离内部字段、代理 IP、`/api/leads` 暴露、示例数据发布条件、真实内容、`payload-types.ts` 生成来源、验证脚本仅本地、迁移与备份流程、断言变更理由）仍需人工逐项确认；门禁通过不代表已满足。
- `openspec/changes/cross-reference-domain-and-data-governance/` **保留在 `changes/` 未归档**：其 `tasks.md` 仍为未勾选状态，G1–G5 审批证据未记录；在真实审批前不应移入 `archive/` 或声称该 OpenSpec Change 已归档完成。
- 后续任何把契约内核接入真实 Payload schema/CMS/前台/CRM 的工作，都属于新的独立 Change：需要先出公共数据结构影响面说明，取得数据权利、FAE、安全隐私与实施授权（G1–G5）后再实施；不得把本归档记录当作接入授权。
- 分支 `feature/cross-reference` 仍仅在本地，未推送远端。

## 五、归档文件

- 本文件：`docs/cross-reference-acceptance-2026-12-16.md`
- 原始任务记录：`docs/tasks/TASK.md`（C01–C10 的任务定义、影响面与逐次运行记录）
- 机器基线：`spec/test-baseline.json`
- OpenSpec 首个变更包：`openspec/changes/cross-reference-domain-and-data-governance/`（未归档，原因见上）
