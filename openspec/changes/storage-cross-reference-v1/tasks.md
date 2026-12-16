# Tasks: Storage Cross-Reference V1

> 状态：规格评审已按 2026-12-16 决策更新；开发、数据模型、导入、双向搜索页与 i18n 回退机制已批准进入 Tests / Implementation。**正式发布批准尚未授予**：未审核数据公开展示不批准，需数据来源与匹配质量验收及 Owner 核对后另行确认。

## 审计与规格（已完成）

- [x] 只读审计现有代码库：路由、Collection（`products` / `part-records` / `cross-brand-parts` / `documents` / `series`）、纯函数内核。
- [x] 只读审计本地开发库：核对 FORESEE 真实料号数量、eMMC / SPI NAND 参数完整度、规格书覆盖与 `cross-brand-parts` 现状。
- [x] 产出审计记录 `docs/cross-reference-data-audit-2026-12-16.md`。
- [x] 完成 OpenSpec 变更包：proposal / design / 5 份 capability spec / 验收标准 / tasks。
- [x] 明确首期范围：eMMC + SPI NAND 公开；UFS 第一阶段内部测试、第二阶段公开；DDR4 / LPDDR / ePOP 暂缓；不直接修改现有业务源码。
- [x] 按 2026-12-16 补充决策更新规格：官方公开资料种子来源、Owner 唯一责任、en/zh/vi 回退、UFS 内部测试、第三方 API 暂缓、开发与发布批准分离。

## 已确认决策（2026-12-16）

- [x] 首批竞品数据来源：Micron / Samsung / SK hynix 官方公开资料种子；无完整已审核 CSV；历史资料（Samsung 2013、SK hynix 2020 目录）必须标历史/生命周期；种子默认草稿/未核对。
- [x] 唯一数据负责人：项目 Owner（用户）；记录 `verifiedBy/verifiedAt/publishedBy/publishedAt`；开发代理不得自动发布。
- [x] 页面语言：`en` 默认、`zh` 完整、`vi` 缺失回退 `en`（禁止回退中文）；文案用 i18n 资源；料号/原文/单位不翻译。
- [x] UFS：第一阶段内部测试（5 个 UFS 候选型号 + 竞品参数映射测试），第二阶段公开启用。
- [x] 第三方平台 API：目前无授权，暂缓接入，不作为首期依赖。
- [x] 批准进入 Tests / Implementation（仅开发与内部测试；正式发布需另过数据来源与匹配质量验收）。
- [ ] 实施前确认项目 Owner 的 CMS 账号/发布操作流程（开发阶段先本地测试实例 + 草稿/测试数据）。
- [ ] 实施/发布前由 Owner 核对首批种子数据的具体参数与生命周期（Micron 参数、Samsung 现役料号、SK hynix 逐型号生命周期）。

## 数据模型与权限（实施）

- [x] 新增 `competitor-parts` Collection 与字段（品牌/品类/规格/完整来源元数据/授权字段/生命周期与历史状态/Owner 责任字段/核验/发布状态）。
- [x] 新增 `cross-reference-candidates` Collection 与字段（双关系、状态枚举、发布状态、备注、唯一性/同品类校验）。
- [x] 新增 `part-market-signals` Collection 与字段（来源平台、授权/用途/保留期限、口径字段）。
- [x] 为三个集合定义显式 `access`：公开只读满足公开门；编辑/管理员按现有权限体系；删除仅管理员。
- [x] 实现发布 hook：来源字段齐全、`verificationStatus=source_checked`、`verifiedBy/verifiedAt/publishedBy/publishedAt` 完整、`rightsStatus=approved`、`permittedUse` 包含 `public_display`、公开启用品类；不自动补齐来源或伪造 Owner 字段。
- [x] 在 `payload.config.ts` 注册新集合；运行 `npm run payload -- generate:types` 与必要的 `generate:importmap`；不手改 `payload-types.ts`。
- [x] 不修改 `templates/**`、`templates/contracts.ts`、现有 `cross-brand-parts` 语义。

## 匹配规则内核（测试先行）

- [x] 在 `lib/` 新增纯函数模块（如 `lib/cross-reference-search.ts`）：规范化复用现有函数，输出字段 `match/differs/unknown`、候选等级摘要、排序与状态标签、规则版本、来源/历史/生命周期展示数据。
- [x] 新增 i18n 资源模块（如 `lib/cross-reference-copy.ts` 或复用现有字典）：en/zh 完整，vi 缺失回退 en 且不回退中文；料号/原文/单位不翻译。
- [x] 先写 `tests/cross-reference-search.test.ts` 失败用例，再实现至全绿。
- [x] 覆盖：eMMC / SPI NAND 字段对比；容量 GB/Gb；温度范围；多轨电压；未知不计通过；差异显式；跨品类排除；不输出百分比/单一分数；排序不依赖销量/库存；EOL/历史标记；来源/Owner 发布门；i18n 回退。
- [x] UFS 内部测试：5 个 UFS 自有候选型号主数据结构与竞品参数映射测试；公开查询过滤 UFS。

## 导入与来源授权工具

- [x] 新增官方公开资料种子数据集（Micron / Samsung / SK hynix，按 `design.md` §4.4 来源，历史资料标注历史/待核实，缺失参数留空）与导入脚本。
- [x] 导入脚本默认 dry-run，校验来源元数据、授权、生命周期/历史状态、重复/冲突/blocked；仅允许本地测试实例（`127.0.0.1`/`localhost` 断言）；种子默认 `draft` + `unverified`，不自动发布；写库前先备份/确认。
- [x] 不实现未授权爬虫；第三方平台 API（Nexar/Octopart、Mouser、DigiKey）不接入、不缓存、不作为依赖。
- [x] 市场信号结构预留但不启用首期展示与销量排序。

## 搜索页与 API

- [x] 新增 `app/(frontend)/alternatives/page.tsx` 与 `app/api/alternatives/route.ts`（独立 fallback 路由，不依赖模板契约；前端只经 Payload/CMS 读取）。
- [x] 实现双向查询、逐字段对比、差异/未知提示、生命周期/历史提示、来源与规格书链接、状态标签、询盘/样品入口、固定参考声明与 i18n 资源。
- [x] 实现未收录/未启用/空查询行为；不生成虚构料号或推荐；不泄露草稿/未授权/被拒/UFS 内部测试记录。
- [x] 禁用措辞检查；结果页 `robots: index:false, follow:true`；桌面与 390px 移动端无横向溢出、无浏览器错误。
- [x] 首期公开展示仅 eMMC / SPI NAND 启用；候选池限定已发布 + 非示例 + 参数确认 + 有可订货码的自有型号。

## 验证与交付

- [x] `npm test` 全部通过；`npm run baseline` 上调；`npm run typecheck` 无错误。
- [x] `npm run gate` 全部 required 检查通过。
- [x] 新增 `scripts/verify-alternatives.ts`：仅本地 3100，断言本地实例；覆盖页面/API/双向搜索/对比三态/未收录/免责声明/禁用词/移动端/i18n 回退，并输出真实运行记录；测试数据自清理。
- [ ] 按阶段门禁推进至 `verification`，在 `human` 门由产品负责人确认后再提交；正式发布数据另需 Owner 核对与数据来源/匹配质量验收。
- [x] 不执行生产库迁移、不推送远端、不触碰受保护路径。
