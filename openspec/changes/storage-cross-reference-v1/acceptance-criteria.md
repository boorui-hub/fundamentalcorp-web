# 验收标准：Storage Cross-Reference V1

本文件是实施与验收的机械检查清单。2026-12-16 决策更新：官方公开资料种子、Owner 唯一责任、en/zh/vi 回退、UFS 第一阶段内部测试、第三方 API 暂缓、开发批准与正式发布批准分离；测试与实施已获批准，但正式发布需另过数据来源与匹配质量验收。

## A. 范围与数据前提（2026-12-16 审计基线）

- [ ] 首期公开展示仅启用 `eMMC`、`SPI NAND`；`DDR4` / `LPDDR` / `ePOP` 不启用；`UFS` 仅第一阶段内部测试，第二阶段补齐竞品证据并核验后才公开启用。
- [ ] 自有候选池（公开）只包含 `publicationStatus=published`、`isSample!=true`、`specificationsConfirmed=true`、`modelNumber` 非空的自有型号；当前审计基线为 eMMC 25 个 + SPI NAND 4 个；UFS 5 个仅用于内部测试。
- [ ] 不编造不存在的 FORESEE/江波龙料号、参数、来源或 Datasheet；缺值显示 `unknown`。
- [ ] 不改 `templates/contracts.ts`、五套模板组件、`public/templates/*` 或现有业务结构语义。
- [ ] 首批对标品牌限定 Micron、Samsung、SK hynix；官方公开资料线索见 `design.md` §4.4，无完整已审核 CSV，种子默认草稿。

## B. 数据模型

- [ ] 新增且仅新增三个集合：`competitor-parts`、`cross-reference-candidates`、`part-market-signals`；全部显式定义 `access`。
- [ ] `competitor-parts` 包含完整来源与授权字段：`sourceType`、`sourceName`、`sourceUrl`、`sourceDocumentVersion`、`collectedAt`、`verificationStatus`、`historicalStatus`、`lifecycle`、`rightsStatus`、`permittedUse`、`accessScope`、`retentionPolicy`。
- [ ] `competitor-parts` 包含 Owner 责任字段：`verifiedBy`、`verifiedAt`、`publishedBy`、`publishedAt`。
- [ ] `normalizedKey` 按品牌 + 去非字母数字大写料号生成且唯一；原始 `modelNumber` 保留大小写/后缀；重复键同内容为 duplicate，不同内容为 conflict，不静默覆盖。
- [ ] `cross-reference-candidates` 支持同一竞品多候选、同一自有型号被多竞品对标；`reviewStatus` 为 `candidate / parameter_checked / engineering_review / approved / rejected`；`rejected` 不对外。
- [ ] `part-market-signals` 分离 `actual_sales`、库存/供货商/交期/价格与内部热度；包含 `periodStart`/`periodEnd`、授权/用途与 `retentionUntil`。
- [ ] 执行 `npm run payload -- generate:types` 生成类型，`payload-types.ts` 无手工编辑。

## C. 来源授权与发布门

- [ ] 缺少任一来源、授权、生命周期/历史状态必填字段的记录保存/导入被拒绝或保持草稿，不能发布。
- [ ] `published` 强制满足：来源齐全、`verificationStatus=source_checked`、`verifiedBy/verifiedAt/publishedBy/publishedAt` 完整、`rightsStatus=approved`、`permittedUse` 包含 `public_display`、品类公开启用；否则返回 400。
- [ ] 匿名公开读取只返回满足公开门的记录；草稿/未核对/未授权/被拒记录不泄露。
- [ ] 导入脚本默认 dry-run，输出 accepted/duplicate/conflict/blocked 汇总；`blocked` 不入库；仅允许本地实例（含 `127.0.0.1`/`localhost` 断言）。
- [ ] 导入种子数据默认 `draft` + `unverified` + `rightsStatus=pending`（或受限），不得自动发布或伪造 Owner 核对/发布字段；开发代理不得把未经确认数据发布为正式推荐。
- [ ] 官方公开资料种子入库时填写来源链接/文档版本/采集时间/生命周期/历史状态；缺失参数留空为 `unknown`。
- [ ] 不包含未授权爬虫；不接入 Nexar/Octopart、Mouser、DigiKey 或官方站点自动抓取（第三方 API 暂缓，无授权，不作为首期依赖）。
- [ ] 竞品 Datasheet 原文件未被擅自复制公开；页面仅链接到允许的来源/公开资料。

## D. 匹配与展示

- [ ] 同品类为硬条件；跨品类无候选/不展示；公开搜索/API 过滤 UFS（仅内部测试）。
- [ ] 每个对比字段输出 `match / differs / unknown`；任一缺失或来源冲突为 `unknown` 且不计通过。
- [ ] 容量区分 GB 与 Gb；温度比较区间覆盖；多轨电压可比较；接口模式可规范化（复用现有纯函数，不另造冲突实现）。
- [ ] 生命周期与历史资料：EOL/停产型号不可伪装成现役；历史资料（如 Samsung 2013、SK hynix 2020 目录）必须标 `historical`/`verify_lifecycle` 并在页面提示；`verify_lifecycle` 不得自动显示为现役。
- [ ] 存在差异时页面醒目标示，不隐藏；全部一致时仍只显示候选/参考并提示需样品测试。
- [ ] 页面/API 不出现兼容百分比、单一数字兼容分数、`完全兼容`、`100% 平替`、`即插即用`、`drop-in` 等绝对化表述。
- [ ] 排序按差异少、未知少、资料完整度、状态、`sortOrder`、型号稳定排序；不使用销量/库存/价格排序。
- [ ] 首期页面不展示销量/市场信号排序；无数据时不显示空占位误导。

## E. 搜索页 `/alternatives` 与 API

- [ ] 空查询页仅显示说明、搜索框与免责声明，无伪造结果。
- [ ] 输入竞品料号返回竞品信息（含生命周期/历史提示） + 候选自有型号 + 逐项对比 + 来源/规格书 + 状态 + 询盘/样品入口。
- [ ] 输入自有料号进入反向查询，展示对应竞品对标与对比。
- [ ] 未收录/未启用/资料不足有明确提示并提供人工寻源/询盘入口；不猜测 PN。
- [ ] 固定展示：“本系统仅提供选型参考，不构成兼容保证；实际使用前请索取样品并在您的项目中测试验证。”（及对应英文文案）。
- [ ] 页面与 API 均不泄露草稿、未核对、未授权、被拒记录或内部字段。
- [ ] 结果页输出 `robots: { index: false, follow: true }`。
- [ ] 1440px 与 390px 视口无整页横向溢出、无浏览器 console/page error；差异与提示清晰可见。
- [ ] 前端不直连数据库，只经 Payload API/CMS。
- [ ] 语言资源：`en` 默认、`zh` 完整；所有界面文案来自 i18n 资源，不硬编码；`vi` 缺失回退 `en` 且不得回退中文；料号、Datasheet 原文、技术单位不随语言变化。

## F. 测试与门禁

- [ ] 以下进入实施前必须覆盖的测试全部通过（先红后绿）：
  - [ ] 料号唯一性：不允许重复或错误归属；
  - [ ] 来源追踪：每个参数可追溯到原始资料（链接/文档版本/采集时间）；
  - [ ] 参数对比：相同、不同、缺失分别标记；
  - [ ] 生命周期：EOL 型号不可伪装成现役型号；
  - [ ] 推荐关系：候选匹配不自动变成替代认证；
  - [ ] 语言回退：vi 缺失文案正常回退 en（不回退中文）；
  - [ ] 数据审核：未审核记录不可公开发布；
  - [ ] 历史资料：必须标记历史资料及其适用范围；
  - [ ] UFS 内部测试：5 个 UFS 自有候选型号主数据结构与竞品参数映射测试，且公开接口过滤 UFS。
- [ ] 纯函数先有失败测试再实现；`tests/cross-reference-search.test.ts` 覆盖 B/C/D/E 关键规则；不得删除/弱化已有断言。
- [ ] `npm test` 全部通过；`npm run baseline` 上调并记录。
- [ ] `npm run typecheck` 无错误。
- [ ] `npm run gate` 六项 required 检查全部通过。
- [ ] `scripts/verify-alternatives.ts` 在本地 3100 真实运行通过并附运行记录；数据测试后清理；不连接生产库。
- [ ] 阶段门禁完成 `spec → tests → implementation → verification → human`；`human` 由产品负责人确认；正式发布数据另需 Owner 核对与数据来源/匹配质量验收（开发批准 ≠ 正式发布批准）。

## G. 安全与合规

- [ ] `npm run check` 列出的既有 `[人工]` 不变量仍由人确认，不因本功能自动视为满足。
- [ ] 未修改/提交 `.env.local`、`.runtime/`、`backups/`、`private/`；未执行 `rm -rf`。
- [ ] 未对生产数据库执行写入、迁移或查询；未推送远端（除非另行批准）。
- [ ] 来源授权变更、生命周期/历史状态变更、发布/下架与导入批次可追溯；不记录密钥或敏感原文。
- [ ] 第三方平台 API 暂缓：无 API Key/商业授权时不接入、不缓存、不作为首期依赖。
- [ ] 正式发布前完成数据来源与匹配质量验收；未审核数据正式发布不批准。
