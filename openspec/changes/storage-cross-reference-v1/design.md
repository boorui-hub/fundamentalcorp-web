# Design: Storage Cross-Reference V1

日期：2026-12-16。基线分支：`feature/cross-reference`。依据：产品五项决策及 2026-12-16 补充确认（官方种子来源、Owner 唯一责任、i18n、UFS 内部测试、第三方 API 暂缓、开发与发布批准分离）、现有代码库/数据库只读审计（`docs/cross-reference-data-audit-2026-12-16.md`）及现有契约内核（C01–C10）。

## 1. 现状与约束

### 1.1 审计事实（详见审计文档）

- `products` 116 条；可候选（已发布 + 非示例 + 参数确认 + 有可订货码）共 34 条：eMMC 25、SPI NAND 4、UFS 5。
- eMMC 25/25、SPI NAND 4/4 均有关联的已发布规格书；eMMC 有 1 条缺 `voltage`，对比必须为 `unknown`。
- `LPDDR` 33 条中可候选 0；`ePOP` 5 条可候选 0；站内无裸 DDR4 颗粒；`UFS` 5 条可候选，第一阶段仅用于内部测试，第二阶段才公开启用。
- `cross-brand-parts` 0 条；`part-records` 90 条（已发布且已核验 32 条，但 `sourceUrl` 全为空，规格书通过 `documents` 关联）。
- `documents` 33 条，已发布 28 条且全为 `public`。

### 1.2 必须遵守的既有规则

- 不改 `templates/contracts.ts` 与模板组件；搜索页沿用 `/compare` 的独立路由/fallback 模式。
- 前端不得直连数据库，一律通过 Payload API/CMS 读取。
- 所有 Collection 必须显式定义 `access`；公开读取只返回已发布且满足核验/来源条件的数据。
- 不得编造规格/来源/料号；未知字段不计通过；缺值显示 `unknown`。
- 不出兼容百分比、单一数字匹配分数、`完全兼容 / 100% 平替 / 即插即用 / drop-in` 等绝对化措辞。
- 不改现有 `cross-brand-parts` 语义；不修改生产库、不运行迁移、不触碰 `.env.local`/受保护目录。
- 界面文案必须使用 i18n 语言资源；`en` 默认、`zh` 完整、`vi` 缺失统一回退 `en`（禁止回退中文）；料号、Datasheet 原文、技术单位不因语言改变。
- 开发批准 ≠ 正式发布批准：未经 Owner 核对的数据不得公开；第三方平台 API 未获授权，首期不接入、不依赖。

## 2. 产品范围与路由

- 首期可见功能：独立搜索页 **`/alternatives`** 与只读 API **`/api/alternatives`**（建议命名，便于自动化验收；不注册 templates.pages，不依赖具体模板）。
- 默认方向：输入竞品料号（Micron / Samsung / SK hynix 等）→ 返回江波龙 / FORESEE 候选。
- 辅助方向：输入江波龙 / FORESEE 料号 → 返回对应竞品对标料号与候选对照。
- **公开展示启用品类**：`eMMC`、`SPI NAND`；其他品类请求返回“未启用/暂未收录”，不生成推荐。
- **UFS 内部测试（第一阶段）**：允许导入 5 个 FORESEE/江波龙 UFS 可候选型号并建立 UFS 竞品参数映射内部测试（结构与规则验证），但公开搜索/推荐仍关闭；第二阶段补齐竞品料号与 Datasheet 证据并通过核验后才公开启用。
- 首期不做 `/alternatives/[pn]` 静态可收录页；所有 `/alternatives` 结果页 `noindex, follow`（与 `/search`、C09 SEO 白名单一致）。
- **语言**：`en` 默认，`zh` 完整支持，`vi` 不要求完整翻译、缺失键回退 `en`；新增 i18n 资源文件/字典，页面不硬编码文案；vi 回退链不得落到 zh；料号、Datasheet 原文、单位保持原样。

## 3. 数据模型（新增 3 个集合）

字段命名遵循现有 Collection 的 camelCase 习惯；所有集合显式 `access`；默认后台组“网站内容”或“销售业务”按权限划分；建议 `versions.maxPerDoc` 保留版本历史。

### 3.1 `competitor-parts`（竞品料号主数据）

用途：存储有来源、可追溯的竞品料号参数；不自动等同于可替代。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---:|---|
| `publicationStatus` | select (`draft`/`published`) | 是 | 复用 `publicationField`；种子导入默认 `draft` |
| `brand` | select | 是 | 首期枚举：`Micron`、`Samsung`、`SK hynix`；可扩展但只允许已批准品牌 |
| `modelNumber` | text | 是 | 原厂完整订货码，大小写与后缀原样保留（索引） |
| `normalizedKey` | text unique hidden | 自动 | `brand.toLowerCase() + ':' + 去除非字母数字后的大写 PN`，与 `cross-brand-parts` / `competitor-catalog.ts` 一致 |
| `category` | select | 是 | 首期公开只允许 `eMMC`、`SPI NAND`；`UFS` 仅在内部测试数据中出现，不得公开发布 |
| `capacity` | text | 是 | 原始印刷值（如 `8GB`、`4Gbit`） |
| `interface` | text | 是 | 如 `HS400`、`SPI x1/x2/x4` |
| `protocol` | text | 否 | 协议/版本，如 eMMC 5.1 |
| `voltage` | text | 否 | 原样记录，如 `1.8V/3.3V` |
| `temperature` | text | 否 | 原样记录（含等级/范围） |
| `package` | text | 否 | 封装信息，如 `FBGA153`、`WSON8` |
| `dimensions` | text | 否 | 尺寸 |
| `dataRate` | text | 否 | 速率/频率 |
| `nandFlash` | text | 否 | NAND/介质类型 |
| `lifecycle` | select | 否 | `active` / `nrnd` / `eol` / `discontinued` / `unknown`；EOL/历史型号不得显示为现役 |
| `historicalStatus` | select | 是 | `current` / `historical` / `verify_lifecycle` / `unknown`；历史资料（如 Samsung 2013 手册、SK hynix 2020 目录）必须标 `historical` 或 `verify_lifecycle`，不得标 `current` 直到 Owner 核对 |
| `sourceType` | select | 是 | `manufacturer_datasheet` / `manufacturer_product_page` / `authorized_distributor_export` / `authorized_api` / `customer_authorized` / `internal_test` / `other_approved` |
| `sourceName` | text | 是 | 来源名称（如厂商官网、授权代理商、内部资料） |
| `sourceUrl` | text | 是 | http(s) 来源链接（校验协议，不允许空） |
| `sourceDocumentVersion` | text | 是 | 文档版本/修订号，没有则填 `not-stated` |
| `collectedAt` | date | 是 | 采集/录入日期 |
| `verificationStatus` | select | 是 | `unverified` / `source_checked` / `rejected`（首期由录入人对照来源勾选，不做多级审批）；种子默认 `unverified` |
| `verifiedBy` | text | 条件 | 核对来源的责任人（项目 Owner）；发布前必填 |
| `verifiedAt` | date | 条件 | 核对时间；发布前必填 |
| `publishedBy` | text | 条件 | 正式发布操作人（项目 Owner）；发布前必填/自动记录 |
| `publishedAt` | date | 条件 | 正式发布时间；发布时自动记录 |
| `rightsStatus` | select | 是 | `pending` / `approved` / `restricted` |
| `permittedUse` | select (hasMany) | 是 | `storage` / `internal_display` / `public_display`；公开展示需包含 `public_display` |
| `accessScope` | text | 是 | 可访问/可用范围说明 |
| `retentionPolicy` | text | 是 | 保存期限/到期处理说明 |
| `importBatchId` | text | 否 | 导入批次标识，便于审计与回滚定位 |
| `notes` | textarea | 否 | 适用边界、差异说明、待确认事项 |

**发布门（hook 强制）**：`published` 必须同时满足：必填源字段齐全、`verificationStatus=source_checked`、`verifiedBy/verifiedAt/publishedBy/publishedAt` 完整（由 Owner 身份记录，脚本不得伪造）、`rightsStatus=approved`、`permittedUse` 包含 `public_display`、`category` 在公开启用品类（`eMMC`/`SPI NAND`）、`modelNumber` 与 `normalizedKey` 有效；否则抛 400。禁止 `beforeChange` 自动补齐来源字段或核对人。

**种子数据默认值**：导入脚本创建的记录一律 `publicationStatus=draft`、`verificationStatus=unverified`、`rightsStatus=pending`，历史/未核实生命周期记录 `historicalStatus=historical|verify_lifecycle`，不得自动发布；参数缺失留空，页面/对比显示 `unknown`。

**访问**：公开 `read` 仅 `published + verificationStatus=source_checked + verifiedBy 非空 + rightsStatus=approved + permittedUse 包含 public_display`；编辑/管理员可读全量；`create/update` 复用 `contentAccess`（或仅内容编辑角色），`delete` 仅管理员。开发/导入脚本不得自动发布。

**不入库**：竞品 Datasheet 原文件默认不搬运；如确有公开/授权文档，只保存链接与元数据，不复制受版权限制文件到 `documents`。

### 3.2 `cross-reference-candidates`（候选对标关系）

用途：一条记录表示“一个竞品料号 ↔ 一个 FORESEE 自有型号”的候选关系；一个竞品可对应多个候选，一个自有型号也可被多个竞品对标。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---:|---|
| `competitorPart` | relationship → `competitor-parts` | 是 | 被对标竞品料号（索引） |
| `fundamentalProduct` | relationship → `products` | 是 | 推荐候选（仅允许已发布 + 非示例 + 参数确认 + 有 modelNumber 的 FORESEE 型号对外显示；保存时校验存在） |
| `reviewStatus` | select | 是 | `candidate` / `parameter_checked` / `engineering_review` / `approved` / `rejected`，默认 `candidate` |
| `publicationStatus` | select (`draft`/`published`) | 是 | 复用 `publicationField`；种子/导入默认 `draft` |
| `matchLevel` | select | 自动/派生 | `candidate`（需有字段对照）/ `insufficient_data`；不存储兼容结论，页面按规则计算 |
| `differenceKeys` | text（或计算派生） | 自动 | 存在差异的字段键列表（派生函数输出；如存快照需带 `ruleVersion`） |
| `ruleVersion` | text | 自动 | 匹配规则版本号 |
| `note` | textarea | 否 | 说明差异、限制、人工备注 |
| `createdBy` / `updatedBy` | text/relationship | 否 | 操作记录（如系统无认证上下文则记导入批次） |
| `sortOrder` | number | 否 | 同竞品下候选排序，默认 0 |

**状态语义**：

- `candidate`：系统/人工发现候选，页面必须显示“候选匹配 ≠ 参数已验证 ≠ 可以直接替代”。
- `parameter_checked`：已对照规格书完成参数对比；仍不自动等于可替代。
- `engineering_review` / `approved`：人工工程审核中/已批准；仅表示在记录范围内通过审核，不构成通用兼容承诺。
- `rejected`：不对外展示。
- 首期允许候选直接以 `candidate` 对外展示（前提：竞品满足来源/授权/Owner 发布门、自有型号满足可候选口径、关系 `published`）；不强制多级 FAE 审批，页面必须明确标注状态与免责声明。UFS 候选可存在于内部测试数据中，但公开接口过滤，不对外展示。

**唯一性与引用完整性**：`competitorPart + fundamentalProduct` 组合唯一（或保存时去重）；不允许跨品类候选（hook 校验 `category` 一致且属于公开启用品类才可发布）；不允许把未发布/示例/参数未确认/无型号的自有产品发布为公开候选。

**访问**：公开 `read` 仅 `published` 且关联竞品满足公开条件、关联自有产品满足可候选口径、`reviewStatus != rejected`；编辑可读全量；`create/update` 内容编辑权限；`delete` 管理员。公开接口不泄露草稿/被拒记录。

**匹配结果不落库为单一分数**：匹配程度由纯函数按字段三态与状态计算（见第 6 节），不保存、不显示 0–100 分或百分比。

### 3.3 `part-market-signals`（市场信号扩展接口）

用途：承载经授权平台/内部数据；与技术要求参数分离，可单独过期/删除而不改动技术参数。**首期不做第三方平台 API 接入（无 API Key/授权），仅建结构与授权后扩展入口。**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---:|---|
| `subjectType` | select (`competitor-part`/`fundamental-product`) | 是 | 信号对象类型 |
| `competitorPart` | relationship → `competitor-parts` | 条件 | `subjectType=competitor-part` 时必填 |
| `fundamentalProduct` | relationship → `products` | 条件 | `subjectType=fundamental-product` 时必填 |
| `signalType` | select | 是 | `stock` / `supplier_count` / `lead_time` / `price` / `actual_sales` / `internal_inquiries` / `internal_quotes` / `internal_orders` |
| `value` | text/number | 是 | 数值或区间原样记录 |
| `unit` / `currency` | text | 否 | 单位/币种 |
| `sourcePlatform` | select/text | 是 | `nexar_octopart` / `mouser` / `digikey` / `internal` / `other_approved` |
| `sourceUrl` / `sourceName` | text | 是 | 来源记录 |
| `collectedAt` | date | 是 | 采集时间（时间戳） |
| `periodStart` / `periodEnd` | date | 否 | 统计口径时间范围（内部热度/成交类必填） |
| `rightsStatus` | select | 是 | `pending` / `approved` / `restricted` |
| `permittedUse` | select (hasMany) | 是 | 必须包含 `public_display` 才可对外展示；`storage` 才可保存 |
| `retentionUntil` | date | 是 | 到期停止展示/清理 |
| `notes` | textarea | 否 | 口径说明与授权备注 |

**口径硬规则**：

- 平台库存、供货商数量、搜索结果数量、价格条目数**禁止**映射为“实际销量”。
- 内部询价/报价/成交必须标注统计口径与时间范围，字段名不得使用“市场销量”。
- 未授权（`rightsStatus != approved` 或不含相应 `permittedUse`）不得存储/展示/采集；首期页面默认**不展示**市场信号与销量排序，仅保留结构与授权后的扩展入口。
- Nexar/Octopart、Mouser、DigiKey 明确暂缓授权，首期不实现 API 接入、不缓存其数据。

## 4. 来源授权与导入机制

### 4.1 禁止未授权采集

- 不实现针对 Micron / Samsung / SK hynix 官网或 Nexar/Octopart、Mouser、DigiKey 等平台的无限/绕过式爬虫；不绕过登录、付费墙、验证码、robots/服务条款。
- 第三方平台（Nexar/Octopart 需 Supply 权限账号，Mouser 需 API Key 并遵守服务条款，DigiKey 协议限制批量下载与建立商业数据库）目前**没有账号或商业使用授权**，首期明确暂缓，不作为依赖；只有在后续取得明确许可并单独批准后才接入。
- 首期导入仅支持：后台人工录入；经授权的 CSV/JSON 导入脚本（本地/测试实例先验证）。官方公开资料种子数据由项目 Owner 核对后录入或导入，并逐条填写来源元数据。
- 如未来接入 API，需新增单独方案：记录 API 条款、允许用途、速率限制、凭据存放（仅环境变量，不入库/不入日志）、失败处理与数据保留期限。

### 4.2 来源元数据强制与校验

- 任何可发布的竞品条目必须包含：`sourceType`、`sourceName`、`sourceUrl`、`sourceDocumentVersion`、`collectedAt`、`verificationStatus`、`historicalStatus`、`lifecycle`；以及 `rightsStatus`、`permittedUse`、`accessScope`、`retentionPolicy`；发布还需 `verifiedBy`、`verifiedAt`、`publishedBy`、`publishedAt`。缺一不可发布/展示。
- 保存 hook 校验：`sourceUrl` 为 http(s)；`normalizedKey` 唯一；重复键同内容视为重复，同键不同内容交人工（不静默覆盖；沿用 `lib/competitor-catalog.ts` 语义）。
- 导入脚本必须默认 dry-run；写库前输出 accepted/duplicate/conflict/blocked 汇总；blocked（来源不全/权利不允许）绝不入库；只允许指向本地测试实例（断言 `127.0.0.1`/`localhost`）；种子记录默认 `draft`、`unverified`、`rightsStatus=pending`，开发代理不得自动发布。
- 来源、授权、生命周期（`historicalStatus`/`lifecycle`）、核对与发布信息变更可追溯：保留 `importBatchId`、`verifiedBy/verifiedAt`、`publishedBy/publishedAt` 与版本记录；不覆盖历史证据。
- 生命周期与资料时效：EOL/停产/历史手册型号必须显式标记 `historicalStatus` 与 `lifecycle`，不得显示为现役；历史资料（如 Samsung 2013 eMMC 手册、SK hynix 2020 产品目录）入库前必须标 `historical`/`verify_lifecycle`，待 Owner 核实后才可调整。

### 4.3 首期数据准入

- 首批对标品牌：Micron、Samsung、SK hynix。
- 公开展示启用品类：eMMC、SPI NAND；UFS 只用于第一阶段内部测试（导入 5 个 UFS 自有候选型号 + UFS 竞品参数映射测试），公开搜索仍关闭。
- 首期可候选自有型号池来自审计结果：eMMC 25 个 + SPI NAND 4 个（公开）；UFS 5 个（内部测试）。
- 目前没有完整审核、可直接导入生产的 CSV；开发/验收只用本地测试实例中的明确标注测试数据（`isSample`/test 标识）或草稿记录，不得把未核对种子数据发布为正式推荐。

### 4.4 首期官方公开资料种子来源（均由项目 Owner 核对后发布）

以下来源为项目 Owner 提供的官方公开资料线索；**当前没有已完整审核的 CSV**。入库记录默认 `draft` + `unverified`，只填写来源中可确认的事实；缺失参数留空（`unknown`），生命周期/历史状态必须标注，不得把历史或未核实型号写成现役。

**Micron**

- 官方 eMMC 产品目录：<https://www.micron.com/products/storage/managed-nand/emmc>
- 官方 Datasheet 下载中心：<https://www.micron.com/sales-support/downloads>
- 候选料号：
  - `MTFC256GBCAQTC-IT`（eMMC）：官方产品详情页有记录；其工业级 Datasheet 覆盖 32GB / 64GB / 128GB / 256GB 型号，文档更新时间记录为 2025-01-10（来源待 Owner 复核）。
  - `MTFC64GAXAQEA-WT`（eMMC）：官方产品详情标记为 EOL，必须标 `lifecycle=eol` 且不得显示为现役。
  - `MT29F1G01ABAFD12-IT:F`（SPI NAND）：出现在 Micron 的 NXP 平台兼容资料中（来源待 Owner 核对），不能仅凭平台兼容资料推断完整参数。
- 产品详情链接（示例）：<https://www.micron.com/products/storage/managed-nand/emmc/part-catalog/part-detail/mtfc256gbcaqtc-it>

**Samsung（历史资料）**

- 官方 eMMC 产品入口：<https://semiconductor.samsung.com/estorage/emmc/>
- 2013 年官方 eMMC 产品手册 PDF：<https://download.semiconductor.samsung.com/resources/brochure/Samsung_eMMC_2013-0.pdf>
- 手册中的历史料号（eMMC 5.0，必须标 `historicalStatus=historical`，不得作为现役推荐）：
  - `KLM8G1GEAC-B031`（8GB）
  - `KLMAG2GEAC-B031`（16GB）
  - `KLMBG4GEAC-B031`（32GB）
  - `KLMCG8GEAC-B031`（64GB）
- 现役三星 eMMC 料号与资料需补充并核实后再收录；不能仅凭 2013 手册确认仍在供货。

**SK hynix（2020 年目录，需核实生命周期）**

- 官方 eMMC 产品目录页：<https://product.skhynix.com/products/nand/emmc.go>
- 官方下载入口：<https://product.skhynix.com/download.do?attNo=266&attTypeCd=SKT02>
- 官方技术资料：<https://product.skhynix.com/support/downloads/techs.go>
- 2020 年目录中公开的 eMMC 料号（封装均为 153FBGA；目录含接口、电压、尺寸等信息；生命周期需逐条核实，标 `verify_lifecycle` 直至 Owner 确认）：
  - `H26M41208HPR`（8GB）
  - `H26M51002KPR`（16GB）
  - `H26M62002JPR`（32GB）
  - `H26M74002HMR`（64GB）
  - `H26T87001CMR`（128GB）
- 该目录为 2020 年资料，不能当作现役供货证明。

**数据状态与缺口**

| 品牌 | eMMC | SPI NAND | 数据状态 |
|---|---|---|---|
| Micron | 有官方资料 | 有（待核对完整参数） | 可建立首批测试种子 |
| Samsung | 有历史料号（2013） | 尚未确认 | 需补充现役料号，历史资料必须标注 |
| SK hynix | 有 2020 目录 | 尚未确认 | 可建立首批测试种子，生命周期需核实 |

## 5. 页面与 API 规格（`/alternatives`）

- 搜索参数：`q`（料号）、可选 `direction`；默认自动判断：若 `q` 精确匹配已发布自有型号则展示反向结果；否则按竞品料号查候选；无法判断时显示双入口提示。输入做长度限制与规范化键查询，保留原始大小写显示。
- 默认空页面：标题、简短说明（强调江波龙 / FORESEE 候选参考）、搜索框、固定免责声明；无任何伪造结果。
- 竞品结果区：
  1. 竞品料号卡片：品牌、型号、品类、主要规格、来源名称/链接、来源文档版本、采集/核对时间、生命周期与历史资料标记（如 EOL/历史资料必须醒目提示）、核验与授权状态。
  2. 候选列表（仅 FORESEE/江波龙自有型号）：型号、系列（如有）、状态标签、逐项字段对比（一致/存在差异/资料未知）、差异与未知提示、规格书链接（仅已发布公开资料）、询盘/申请样品入口。
  3. 明确的候选标签：`Candidate` / `Parameter Checked` / `Engineering Review` / `Approved` / `Rejected`（中文/英文展示），默认展示为“候选匹配（需验证）”。
  4. 排序：先按同品类；再按差异少、未知少、证据/资料完整度、核对状态；不使用销量/市场库存排序；不显示单一数字分数/百分比。
  5. 固定提示：“本系统仅提供选型参考，不构成兼容保证；实际使用前请索取样品并在您的项目中测试验证。”英文对应文案同步；历史资料与 EOL 状态也需显示。
- 反向结果区（江波龙料号）：展示自有型号信息、关联的竞品对标列表与同一套字段对比、来源与免责提示。
- 未收录/资料不足：明确提示“暂未收录/资料不足”，提供人工寻源/询盘入口；不得生成或猜测 PN、参数或来源。
- 禁用措辞（页面/API/元数据）：`完全兼容`、`100% 平替`、`即插即用`、`drop-in`、`兼容百分比`、任何单一数字兼容分数；避免把候选写成已验证替代。可使用“候选替代推荐（需验证）”“规格参考”等限定措辞。
- **i18n**：页面文案全部来自语言资源（en/zh 完整，vi 可缺失但回退 en）；默认 locale 为 en；vi 回退链不得落到 zh；料号、Datasheet 标题/原文、技术单位不翻译；语言切换不改变数据与判定结果。
- SEO：`/alternatives` 与结果查询页 `robots: { index: false, follow: true }`；标题/描述不泄露客户数据。
- 样式：独立 fallback 路由内联样式或独立样式模块，不改 `templates/*`、`public/templates/*`、`templates/contracts.ts`。

## 6. 匹配与对比规则

### 6.1 输入候选池

- 竞品料号：`publicationStatus=published`、`verificationStatus=source_checked`、`verifiedBy/verifiedAt` 非空、`rightsStatus=approved`、`permittedUse` 包含 `public_display`、`category ∈ 公开启用品类（eMMC, SPI NAND）`。UFS 数据只能存在于内部测试数据集，不通过公开接口返回。
- 自有型号：`publicationStatus=published`、`isSample!=true`、`specificationsConfirmed=true`、`modelNumber` 非空、`category ∈ 公开启用品类（eMMC, SPI NAND）`。
- 候选关系：`cross-reference-candidates.publicationStatus=published` 且 `reviewStatus != rejected`；并且关联双方都满足上述公开条件。
- 品类必须完全一致；跨品类永不生成候选/永不展示。
- UFS 内部测试：可对 5 个 UFS 自有型号运行主数据结构与映射规则测试（仅测试/内部，不公开、不改变公开白名单）。

### 6.2 字段对比（按品类）

- eMMC：`capacity`、`interface`、`protocol`、`package`、`voltage`、`temperature`（可选扩展 `dataRate` / `nandFlash` / `lifecycle`；缺数据时显示 unknown，不补默认值）。
- SPI NAND：`capacity`、`interface`、`voltage`、`temperature`、`package`、`dataRate`（可选 `nandFlash`；缺数据 unknown）。
- UFS（内部测试）：按现有 UFS 规格字段与未来字典对比；规则结构复用同一三态框架。
- 每个字段输出三态：`match`（双方有值且规范化后一致）/ `differs`（双方有值且规范化后不一致）/ `unknown`（任一方缺失、无法规范化或来源冲突）。
- 规范化复用现有纯函数：容量（`normalizeCapacity`，区分 GB/Gb）、温度范围（`normalizeTemperature`）、电压（`normalizeVoltage`，支持多轨区间比较）、接口模式（`normalizeInterfaceModes`）等；规则版本随输出返回（如 `cross-reference-v1-YYYY-MM-DD`）。不另写与现有内核冲突的规范化实现。
- 匹配等级（页面展示用的定性摘要，不是分数）：存在关键字段 `differs` → 标出差异集合；存在关键字段 `unknown` 且无 `differs` → `资料不足（需人工确认）`；全部有值且一致 → `参数一致（仍为候选，需样品测试）`。任何等级都不能输出“兼容/已验证可替代”。
- 未知字段永远不当作通过；`unknown` 不参与“一致”计数宣传；不以“9/9 项匹配”之类数字百分比作为替代结论。
- 排序（同竞品下多候选）：同品类；`differs` 字段少者优先；`unknown` 字段少者优先；资料/来源完整度高者优先；`reviewStatus` 级别高者优先；最后按 `sortOrder`、型号稳定排序。**不使用销量、库存、供货商数量或价格排序。**

### 6.3 安全与措辞

- 即使字段全部一致，也只能显示候选/参考，不得自动升级为 `approved` 或宣称可替代；`Approved` 仅人工设置且仍只对记录范围有效。
- 页面/API 禁止出现兼容百分比、单一分数、绝对化保证词；任何推荐（尤其主推 FORESEE/江波龙）不得隐藏差异或未知项、历史状态或 EOL。
- 没有候选/没有来源时返回空结果与说明，不伪造任何料号、参数或来源链接。

## 7. 权限、隐私与审计

- 所有新集合显式 `access`；公开读取禁止返回草稿/未核验/未授权/被拒数据。
- 唯一数据责任人为项目 Owner：核对与发布需记录 `verifiedBy/verifiedAt` 与 `publishedBy/publishedAt`；开发代理/导入脚本默认只能创建草稿，不能自动发布未核对数据。
- `cross-reference-candidates` 与 `part-market-signals` 不采集客户个人信息；如后续关联询盘，仅使用现有线索机制，不在公开页展示客户数据。
- 关键操作（来源/权利/生命周期变更、发布/下架、候选状态变更、导入批量）保留操作记录/版本历史；不记录密钥或敏感原文。
- 遵循现有 `lib/access.ts` 角色体系，不在组件重复实现角色隔离逻辑。

## 8. 实施影响面与阶段计划

### 8.1 预计涉及文件（实施阶段，本轮不动）

- `collections/selection.ts` 或新增 `collections/cross-reference.ts`（3 个新集合定义与 hook）
- `payload.config.ts`（注册集合）
- `payload-types.ts`（`npm run payload -- generate:types` 生成，手工不改）
- `lib/cross-reference-search.ts`（纯函数：字段对比/排序/状态展示/来源门；可单测）
- `lib/cross-reference-copy.ts` 或 i18n 资源（en/zh 完整，vi 回退 en；可单测）
- `tests/cross-reference-search.test.ts`（先写失败测试；含来源门、生命周期/历史标记、i18n 回退、UFS 内部测试）
- `app/(frontend)/alternatives/page.tsx`、`app/api/alternatives/route.ts`（独立页与只读 API）
- `scripts/import-competitor-parts.ts`（默认 dry-run、来源门、本地断言、种子默认草稿）与 `scripts/verify-alternatives.ts`（本地 3100 实测）
- `docs/tasks/TASK.md`、`spec/test-baseline.json`

不改：`templates/**`、`templates/contracts.ts`、`public/templates/**`、`lib/access.ts`（复用）、现有 `cross-brand-parts` 数据语义。

### 8.2 阶段

1. 规格（本 Change）：数据模型、来源授权、匹配规则、i18n、UFS 内部测试、验收标准完成并评审（本轮更新决策后进入评审确认）。
2. 测试先行：纯函数与访问/来源门/i18n 回退/UFS 内部测试先红后绿。
3. 实现：schema/集合、hook、页面、API、导入脚本；本地测试实例验证；不碰生产。开发批准已授予，但仅限开发与内部测试。
4. 验证：`npm test`、`npm run typecheck`、`npm run gate`、`scripts/verify-alternatives.ts` 真实运行记录。
5. 正式发布（需另行验收）：产品 Owner 确认数据来源与匹配质量、逐条核对并发布种子数据后，才可对外展示真实竞品推荐；未审核数据正式发布不批准。

### 8.3 进入实施前必须完成的测试

| 测试项目 | 验收要求 |
|---|---|
| 料号唯一性 | 不允许重复或错误归属；归一化键唯一 |
| 来源追踪 | 每个参数可追溯到原始资料（sourceUrl/文档版本/采集时间） |
| 参数对比 | 相同、不同、缺失分别标记（match/differs/unknown） |
| 生命周期 | EOL/停产型号不可伪装成现役；历史资料必须标注 |
| 推荐关系 | 候选匹配不自动变成替代认证 |
| 语言回退 | vi 缺失文案正常回退 en，且不回退中文 |
| 数据审核 | 未审核/未授权/未发布记录不可公开发布 |
| 历史资料 | 必须标记历史资料及其适用范围 |

## 9. 已确认与剩余确认事项

已确认：首批品牌、首批品类、唯一数据负责人（项目 Owner）、en/zh/vi 回退规则、UFS 内部测试定位、第三方 API 暂缓、开发/测试/实施批准、正式发布需另行验收。

实施前仅剩操作层面的确认（不阻塞测试与实现）：

- 项目 Owner 的 CMS 账号/角色与发布操作流程确认（开发阶段先以本地测试实例与草稿数据验证）。
- 首批种子数据中 Micron 部分参数、Samsung 现役料号、SK hynix 逐型号生命周期的 Owner 核对结果。

## 10. 实施补充记录（2026-12-16）

- 竞品种子权威输入为项目 Owner 提供的 `storage_cross_reference_competitor_seed_2026-12-16.xlsx`：23 条精确 MPN（Micron eMMC 6 + SPI NAND 1、Samsung eMMC 11、SK hynix eMMC 5）、10 个来源、279 条参数与 279 条字段证据；2 条 Samsung 系列级资料按 `series_profile_not_mpn` 约束未扁平化入库。
- 种子导入结果：本地库 23 条全部 `publicationStatus=draft`、`verificationStatus=unverified`、`rightsStatus=pending`、`permittedUse=['storage']`；未发布、未进入公开搜索。
- 按主提示词补齐的扩展字段：`competitor-parts` 与 `products` 新增 Bus Width、NAND/组件配置、顺序/随机读写、持续性能、可靠性、Boot 分区、RPMB、eMMC Class、引脚数、Page/Block Size、Plane 配置、ECC 能力/要求、坏块管理、Endurance、命令兼容性等可选文本字段；缺失保持 `unknown`。
- 匹配口径保持既有决策：不输出数字匹配分数/百分比，继续使用 `match / differs / unknown` 三态 + 定性摘要 + 审核状态排序；新增字段进入三态对比。
- CSV 脚本级流水线：`lib/competitor-csv.ts` 纯函数解析/校验 + `scripts/import-competitor-csv.ts` 模板/预览/本地 commit（默认不写库、不自动发布、拒绝公式注入前缀、错误带行号与字段）。
- 数据审计修正：按可订货型号口径，eMMC 可候选 24、SPI NAND 4、UFS 4（`FORESEE-EMMC-FAMILY` 与 `FORESEE-UFS-FAMILY` 为 overview，不计入型号）；与早期 eMMC 25 / UFS 5 的差额已记录在 `audit/EXISTING_DATA_INVENTORY.md`。
