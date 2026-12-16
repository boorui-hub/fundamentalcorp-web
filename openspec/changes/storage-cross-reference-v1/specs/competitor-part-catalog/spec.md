# Capability: competitor-part-catalog

## Requirement: 独立集合保存竞品料号主数据
系统必须新增独立 Collection `competitor-parts` 保存竞品料号主数据，不复用 `cross-brand-parts` 作为候选临时存储。首期公开品类仅允许 `eMMC`、`SPI NAND`，首批品牌限定 `Micron`、`Samsung`、`SK hynix`；UFS 数据仅可用于第一阶段内部测试，不得通过公开接口发布。

### Scenario: 非法品类或品牌
- **WHEN** 录入品类不在允许列表或品牌不在批准列表
- **THEN** 保存校验必须拒绝或强制保持草稿
- **AND** 不得出现在公开结果中。

### Scenario: UFS 内部测试
- **WHEN** 录入 UFS 竞品料号用于第一阶段内部测试
- **THEN** 仅允许作为草稿/内部测试数据存在
- **AND** 公开搜索/API 必须过滤 UFS，不得对外展示。

### Scenario: 料号身份保留
- **WHEN** 保存竞品料号
- **THEN** 原始 `modelNumber` 必须原样保留大小写与后缀
- **AND** 单独生成去重键 `normalizedKey = brand.toLowerCase() + ':' + 去非字母数字后的大写料号`
- **AND** 相同归一化键不得产生重复记录或错误归属。

## Requirement: 规格参数与来源可追溯
每条竞品料号必须保存首期对比所需规格字段（至少 `capacity`、`interface`、`voltage`、`temperature`、`package`；按品类可包含 `protocol`、`dataRate`、`nandFlash` 等）及完整来源元数据与授权字段（见 `source-authorization`）。不得编造未由来源支持的参数或来源链接；缺失字段留空并在展示/对比中为 `unknown`。

### Scenario: 缺关键规格
- **WHEN** 某规格字段没有来源依据
- **THEN** 字段留空并在对比中显示 `unknown`
- **AND** 不得填默认值或推断值。

### Scenario: 来源不完整
- **WHEN** `sourceType`、`sourceName`、`sourceUrl`、`sourceDocumentVersion`、`collectedAt`、`verificationStatus`、`historicalStatus` 任一为空
- **THEN** 不允许发布
- **AND** 导入时标记为 `blocked`。

### Scenario: 来源追踪
- **WHEN** 页面展示任一参数或来源摘要
- **THEN** 可追溯至原始来源链接与文档版本/采集时间
- **AND** 不得出现无来源的参数。

## Requirement: 生命周期与历史资料标记
系统必须记录 `lifecycle`（`active` / `nrnd` / `eol` / `discontinued` / `unknown`）与 `historicalStatus`（`current` / `historical` / `verify_lifecycle` / `unknown`）。历史资料（如 Samsung 2013 eMMC 手册、SK hynix 2020 目录）与 EOL 型号必须显式标注，不得显示为现役产品。

### Scenario: EOL 或历史资料
- **WHEN** 料号为 EOL/停产或来源为历史目录/手册
- **THEN** 必须标记相应 `lifecycle` / `historicalStatus`
- **AND** 页面醒目提示历史/EOL 状态，不得写成现役供货或推荐为现役替代。

### Scenario: 生命周期未核实
- **WHEN** 目录年份较旧或来源无法确认当前供货状态
- **THEN** 标为 `verify_lifecycle` 或 `lifecycle=unknown`
- **AND** 不得自动推断为 `active`。

## Requirement: 核验、Owner 责任与发布门
系统必须保留轻量来源核对与发布状态：`verificationStatus` 为 `unverified` / `source_checked` / `rejected`，`publicationStatus` 为 `draft` / `published`。唯一数据责任人为项目 Owner；发布前必须记录 `verifiedBy`、`verifiedAt`、`publishedBy`、`publishedAt`。不要求多级 FAE 审批，但只能由 Owner 核对后的已发布记录对外展示。

### Scenario: 未核对或未授权发布
- **WHEN** 记录为 `unverified`、`rejected`、`rightsStatus != approved`、缺少 `public_display`、缺少 `verifiedBy/verifiedAt` 或 `publishedBy/publishedAt`
- **THEN** 发布操作必须被拒绝（400）
- **AND** 公开读取接口不得返回该记录。

### Scenario: 开发代理/导入脚本
- **WHEN** 开发阶段运行导入脚本或生成官方公开资料种子数据
- **THEN** 记录必须保持 `draft` + `unverified` + `rightsStatus=pending`（或受限），填写来源元数据与缺失字段
- **AND** 开发代理不得自动设置正式发布或伪造 Owner 核对/发布字段。

### Scenario: 后台操作
- **WHEN** 内容编辑/项目 Owner 在后台录入并核对
- **THEN** 可保存草稿，发布必须通过上述发布门并记录 Owner 责任字段
- **AND** 删除权限仅管理员拥有。

## Requirement: 公开读取最小暴露
`competitor-parts` 的公开读取必须仅返回满足公开门的记录；未核对、未授权、草稿、被拒、历史未标注或非公开启用品牌的记录不得通过任何公开 API/页面泄露。

### Scenario: 直接访问公开 API
- **WHEN** 匿名调用读取接口
- **THEN** 仅返回已发布且通过来源/授权/核验/Owner 发布门的记录
- **AND** 不返回内部导入批次、受限备注等内部字段。
