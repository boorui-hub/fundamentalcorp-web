# Proposal: Storage Cross-Reference V1（国产存储料号参考搜索页）

## Why

工程师选型时经常先拿到 Micron / Samsung / SK hynix 等竞品料号，需要一个由江波龙 / FORESEE 提供的候选参考入口；现有 `/compare` 只对比两个自有型号，`cross-brand-parts` 为空且只面向已核验跨品牌参数，无法承载“竞品料号 → 江波龙候选”的双向搜索。

同时，项目已有硬约束：

- 不得编造料号、规格、来源或 Datasheet；缺值/冲突必须为 `unknown`，不得判为通过。
- 禁止无授权批量抓取或转载竞品资料；外部数据必须带来源、权利与许可元数据。
- 候选匹配 ≠ 参数已验证 ≠ 可以直接替代；不得输出兼容百分比、单一分数或绝对化兼容/平替承诺。
- 公共数据结构变更前必须先说明影响面；不改五套模板契约与生产数据库。

本 Change 先完成**数据模型、来源授权机制、匹配规则、页面规格与验收标准**，再按 OpenSpec 流程实施；当前不修改现有业务源码。

## What Changes

- 新增独立搜索页 `/alternatives`（首个可见功能）：默认“竞品料号 → 江波龙候选”，支持“江波龙料号 → 竞品对标”反向查询；结果页固定参考/需样品测试提示，默认 `noindex`。
- 新增三个 Payload Collection：
  1. `competitor-parts`（竞品料号主数据与来源授权元数据）
  2. `cross-reference-candidates`（竞品料号 ↔ FORESEE 自有型号候选关系与推荐/审核状态）
  3. `part-market-signals`（市场信号扩展接口：库存、供货商、交期、价格、内部热度等，带授权与保留期限）
- 定义统一来源元数据与授权门：`source_type`、`source_name`、`source_url`、`source_document_version`、`collected_at`、`verification_status`，外加许可用途、授权状态、保存期限与展示权限；不完整或未授权数据不得发布/展示，也不得自动采集。
- 定义首期匹配规则：仅启用 **eMMC / SPI NAND**；同品类过滤；复用现有规范化与匹配内核；逐字段输出 `一致 / 存在差异 / 资料未知`；未知不计通过；不输出单一数字分数或兼容百分比。
- 定义推荐状态：`Candidate / Parameter Checked / Engineering Review / Approved / Rejected`；默认展示为 `Candidate` 并明确“候选匹配 ≠ 参数已验证 ≠ 可以直接替代”。首期不强制多级 FAE 审批，但来源核对与发布状态门保留。
- 定义双向搜索页的展示字段、排序、禁用措辞、免责声明、无结果/未收录处理、询盘/样品入口与验收标准。
- 完成现有代码库与本地数据库只读审计，确定首期导入范围：eMMC 25 个 + SPI NAND 4 个可候选自有型号；DDR4/LPDDR/ePOP 暂不启用，UFS 放第二阶段。

## 已确认的产品决策（2026-12-16）

1. **首批对标品牌**：Micron、Samsung、SK hynix。首批公开品类为 `eMMC`、`SPI NAND`；`DDR4` / `LPDDR` / `ePOP` 暂缓。
2. **首批数据来源**：仅使用官方公开资料建立测试种子数据集（Micron / Samsung / SK hynix 官方产品页与官方 PDF），**目前没有经过完整审核、可直接导入生产的 CSV**。Samsung 2013 eMMC 手册与 SK hynix 2020 目录属于历史/需核实生命周期的资料，必须标记数据状态，不能冒充现役产品；所有种子记录默认 `draft` + `unverified`，由 Owner 核对后才可发布。
3. **数据负责人**：唯一责任人为项目 Owner（用户）。必须记录 `verified_by`、`verified_at`、`published_by`、`published_at`；开发代理可收集资料和提取参数，但不得把未经确认的数据发布为正式推荐。
4. **页面语言**：`en` 默认，`zh` 完整支持，`vi` 暂不要求完整翻译且缺失文案统一回退 `en`（禁止回退中文）。所有界面文案使用 i18n 语言资源，不得硬编码；料号、Datasheet 原文与技术单位不随语言变化。
5. **UFS**：正式公开放第二阶段；第一阶段纳入内部测试（现有 5 个 FORESEE/江波龙 UFS 可候选型号用于验证产品主数据结构与 UFS 竞品参数映射测试），不开放公开搜索/推荐。
6. **第三方平台 API**：目前没有 Nexar/Octopart、Mouser、DigiKey 的 API Key 或商业数据使用授权，明确暂缓授权，不作为首期依赖；首期先用官方公开资料跑通数据链路。
7. **阶段批准**：开发、数据模型、导入、双向搜索页与 i18n 回退机制**批准进入 Tests / Implementation**；但“开发批准”与“正式发布批准”分离——未审核数据公开、未经核验来源正式发布**不批准**，正式发布必须通过数据来源与匹配质量验收。

## Capabilities

### New Capabilities

- `source-authorization`：来源元数据、数据权利边界、禁止未授权采集与展示/保留规则。
- `competitor-part-catalog`：竞品料号主数据字段、来源追溯、核验与发布访问规则。
- `cross-reference-candidates`：候选关系、推荐/审核状态、匹配结论边界与多候选规则。
- `part-market-signals`：市场/销量信号的来源授权、口径隔离与展示边界。
- `reference-search-portal`：双向搜索页、结果展示、免责声明、SEO 与无结果行为。

## Out of Scope

- 不修改任何现有业务源码、Collection、`templates/contracts.ts`、模板组件或 `payload-types.ts`（本轮只交付方案与规格）。
- 不做未授权爬虫：不批量抓取 Micron / Samsung / SK hynix 官网或 Nexar / Mouser / DigiKey 等第三方平台数据；不搬运/公开竞品 Datasheet 原文件。
- 不做平台 API 集成（Nexar/Octopart、Mouser、DigiKey）直到取得账号、服务条款确认与许可；当前无授权，首期明确暂缓，仅预留导入与信号结构。
- 首期不做 DDR4 / LPDDR / UFS 公开搜索启用；UFS 只做第一阶段内部测试；ePOP 暂缓；不自动生成不存在的 FORESEE 料号。
- 不做未审核数据的正式公开发布；开发完成不等于正式发布批准，发布必须经 Owner 核对与数据来源/匹配质量验收。
- 不做销量排序或市场销量展示；不把库存/供货商数量/搜索命中数当作实际销量。
- 不做单型号可收录 SEO 页面（`/alternatives/[pn]`），不改现有 SEO 白名单；不做替代认证、自动兼容判定或客户项目验证流程。
- 不做生产数据库迁移、不碰生产数据、不自动发布未审核来源的数据。

## Preconditions

- 已有审计证据：`docs/cross-reference-data-audit-2026-12-16.md`。
- 首批官方公开资料线索已登记到 `design.md` §4.4；实际入库/发布前由项目 Owner 逐条核对来源、生命周期与参数，未确认前只能使用本地测试实例的数据或草稿完成开发验证。
- 第三方平台 API 未获授权，首期不接入、不依赖、不缓存其数据。
- 实施开始前完成本规格评审；实施批准不等于正式发布批准，正式发布需另过数据来源与匹配质量验收。
