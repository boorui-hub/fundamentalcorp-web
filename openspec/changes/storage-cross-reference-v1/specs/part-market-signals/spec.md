# Capability: part-market-signals

## Requirement: 市场信号与技术参数分离
系统必须新增独立 Collection `part-market-signals` 承载经授权的市场信号（库存、供货商数量、交期、价格、内部询价/报价/成交等），并关联竞品料号或自有型号；信号的更新、过期或删除不得改变竞品料号技术参数或候选匹配结果。

### Scenario: 信号更新
- **WHEN** 某竞品或自有型号的信号值更新
- **THEN** 仅新增/更新带采集时间的信号记录
- **AND** 技术参数与候选结论保持不变，除非单独更新技术数据。

## Requirement: 销量口径不得混淆
系统必须区分实际销售量、市场供货情况与内部业务热度。平台库存、供货商数量、搜索结果数、价格条目数禁止被当作或标注为实际销量；内部热度必须注明统计口径与时间范围。

### Scenario: 无销量的平台信号
- **WHEN** 数据来源只提供库存或供货商数量
- **THEN** 只能记录为 `stock` 或 `supplier_count`
- **AND** 不得展示或排序为“销量/热销”。

### Scenario: 内部业务热度
- **WHEN** 展示内部询价/报价/成交统计
- **THEN** 必须同时展示统计口径、时间范围（`periodStart`/`periodEnd`）与采集/更新时间
- **AND** 不得统称为市场销量。

## Requirement: 授权与保留期限控制
每条信号必须有 `sourcePlatform`、来源记录、`collectedAt`、`rightsStatus`、`permittedUse`、`retentionUntil`；未获批准或未包含 `public_display` 的记录不得展示，超过保留期限的记录必须停止展示并按策略清理。

### Scenario: 未授权平台数据
- **WHEN** 来源平台许可未确认或授权被撤销
- **THEN** 信号不得存储/展示/再采集
- **AND** 相关系数不得用于推荐排序。

### Scenario: 第三方平台暂缓
- **WHEN** 目前没有 Nexar/Octopart、Mouser、DigiKey 的 API Key 或商业数据使用授权
- **THEN** 首期不接入上述平台 API、不作为依赖、不缓存其数据
- **AND** 仅保留集合结构与后续授权后的扩展入口。

### Scenario: 首期展示范围
- **WHEN** V1 首期搜索页运行
- **THEN** 页面默认不展示销量或市场信号排序
- **AND** 仅预留数据结构与扩展接口，待授权数据与后续批准后再启用展示。
