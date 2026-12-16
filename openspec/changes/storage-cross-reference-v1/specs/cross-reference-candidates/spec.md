# Capability: cross-reference-candidates

## Requirement: 候选关系与已认证关系统一隔离
系统必须新增独立 Collection `cross-reference-candidates`，记录“竞品料号 ↔ FORESEE/江波龙自有型号”的候选关系；一个竞品料号可对应多个候选，一个自有型号可被多个竞品对标；不得以产品记录本身暗示替代关系。

### Scenario: 跨品类候选
- **WHEN** 竞品料号与自有型号品类不同，或任一品类不在公开启用列表（`eMMC`、`SPI NAND`）
- **THEN** 不允许创建/发布公开候选关系
- **AND** 公开结果永不展示跨品类候选。
- **NOTE** UFS 候选仅允许用于第一阶段内部测试数据，不得公开发布或出现在公开搜索/API。

### Scenario: 自有型号不满足候选条件
- **WHEN** 关联的自有产品不是已发布、非示例、参数已确认或缺少可订货码
- **THEN** 该候选不得对外展示
- **AND** 不生成任何推测性型号。

## Requirement: 推荐/审核状态独立且语义明确
候选关系必须保存 `reviewStatus`：`candidate`、`parameter_checked`、`engineering_review`、`approved`、`rejected`。首期不强制多级 FAE 审批，默认状态为 `candidate`；任何状态都不得自动表示“完全兼容/可直接替代”。

### Scenario: 默认候选展示
- **WHEN** 候选关系已发布、双方满足公开条件且 `reviewStatus=candidate`
- **THEN** 页面可以展示为“候选替代推荐（需验证）”
- **AND** 必须显示“候选匹配 ≠ 参数已验证 ≠ 可以直接替代”的说明与样品测试免责声明。

### Scenario: 拒绝的候选
- **WHEN** `reviewStatus=rejected`
- **THEN** 该候选不得出现在公开搜索结果中
- **AND** 记录与历史仍可由后台查看。

### Scenario: 已通过状态
- **WHEN** `reviewStatus=approved`
- **THEN** 页面可显示已通过状态，但其含义仅限记录范围
- **AND** 仍不得输出通用兼容承诺或兼容百分比。

## Requirement: 匹配结果按字段三态计算且无单一数字分数
候选的匹配程度必须由确定性纯函数按品类字段比较计算，输出每个字段的 `match` / `differs` / `unknown` 三态，不保存或展示 0–100 分、百分比或兼容结论；规则必须带版本号。缺值、无法规范化或来源冲突的字段一律为 `unknown`，不得当作通过。

### Scenario: 存在差异
- **WHEN** 任一对比字段双方有值且规范化后不一致
- **THEN** 该字段标记为 `differs` 并在页面突出展示
- **AND** 不得把该候选描述为高度匹配或兼容。

### Scenario: 字段缺失
- **WHEN** 任一对比字段任一方缺失或无法解析
- **THEN** 该字段标记为 `unknown`
- **AND** 不能计入“一致”，页面提示资料不足/需人工确认。

### Scenario: 全部字段一致
- **WHEN** 所有对比字段双方有值且规范化后一致
- **THEN** 结果仍为候选参考，注明“参数一致（仍为候选，需样品测试）”
- **AND** 不得自动升级为已验证替代或兼容。

## Requirement: 排序不依赖销量与商业信号
多候选排序必须按同品类、差异字段少、未知字段少、资料/来源完整度、状态级别、`sortOrder` 与型号稳定排序；禁止使用平台库存、供货商数量、价格或销量作为技术匹配排序依据。

### Scenario: 存在市场信号数据
- **WHEN** 某候选关联了市场信号
- **THEN** 技术候选排序与匹配结论不受其影响
- **AND** 市场信号未获公开授权时不展示。
