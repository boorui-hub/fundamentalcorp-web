# Capability: source-authorization

## Requirement: 每条外部数据必须有完整来源元数据
系统必须为每条竞品料号记录至少保存并可追溯：`source_type`、`source_name`、`source_url`、`source_document_version`、`collected_at`、`verification_status`。同时必须记录授权状态、允许用途、访问范围与保存期限。缺失任一必填来源元数据的数据必须被保存校验拒绝或保持草稿，禁止发布与公开展示。

### Scenario: 来源元数据缺失
- **WHEN** 录入或导入缺少来源链接、来源名称、文档版本、采集时间或核验状态
- **THEN** 保存/导入必须返回明确错误或 `blocked`，并列出缺失项
- **AND** 该记录不得进入公开搜索结果。

### Scenario: 来源字段为空字符串
- **WHEN** 字段只有空白字符或非 http(s) 链接
- **THEN** 视为缺失并拒绝发布
- **AND** 不得用“未知”“见官网”等占位文本替代可追溯链接。

## Requirement: 权利与用途控制
每条外部数据的授权状态与允许用途必须独立存储：`rights_status`（`pending` / `approved` / `restricted`）与 `permitted_use`（`storage` / `internal_display` / `public_display`）。没有授权或允许用途不包含对应操作的数据，不得存储、展示或再次采集。

### Scenario: 未授权数据
- **WHEN** `rights_status` 为 `pending` 或 `restricted`，或 `permitted_use` 不包含 `public_display`
- **THEN** 记录不得对外展示，爬虫/采集适配器不得采集该来源
- **AND** 已存储数据在授权到期/撤销后必须停止展示并按保留策略处理。

### Scenario: 第三方平台数据
- **WHEN** 拟接入 Nexar/Octopart、Mouser、DigiKey 等第三方平台
- **THEN** 必须先记录账号/API Key 许可状态、服务条款允许用途与展示范围
- **AND** 在没有确认许可前不得批量下载、不得建立商业数据库副本、不得展示其数据。

### Scenario: 竞品 Datasheet 文件
- **WHEN** 竞品规格书需要作为资料保存
- **THEN** 只有在明确允许存储/再分发的授权范围内才可保存或公开
- **AND** 否则只保存来源链接与必要事实参数，不复制/公开原文件。

## Requirement: 禁止未授权自动采集
系统不得实现绕过登录、付费墙、验证码、robots 或平台服务条款的采集逻辑；首期不内置对竞品官网或第三方平台的自动爬取。导入以人工录入或经授权的 CSV/JSON 导入为主。

### Scenario: 自动采集未获授权
- **WHEN** 来源未登记为允许自动采集或缺少授权元数据
- **THEN** 采集适配器必须拒绝采集并记录原因
- **AND** 不得静默使用缓存或猜测补齐字段。

### Scenario: 导入安全
- **WHEN** 运行导入脚本
- **THEN** 默认执行 dry-run 并输出 accepted / duplicate / conflict / blocked 汇总
- **AND** 写库前必须校验目标为本地测试实例（`127.0.0.1` / `localhost` 断言）
- **AND** `blocked` 行不得写入数据库。

## Requirement: 来源变更可追溯
来源、授权或保留期限的变更必须保留历史记录或版本，可追踪谁在何时修改了何字段与原因；不得静默覆盖来源证据。

### Scenario: 冲突数据
- **WHEN** 同一竞品料号出现内容不同的来源数据
- **THEN** 保留双方来源记录，标记冲突并交人工处理
- **AND** 不得静默选择其中一个覆盖另一个。

## Requirement: 官方公开资料种子与第三方平台暂缓
首期仅使用官方公开资料建立测试种子数据集；没有完整审核、可直接导入生产的 CSV。种子记录默认 `draft` + `unverified`，由项目 Owner 核对后才能发布；开发代理可收集资料和提取参数，但不得把未经确认的数据发布为正式推荐。

### Scenario: 官方种子录入
- **WHEN** 从 Micron / Samsung / SK hynix 官方公开资料建立种子记录
- **THEN** 必须记录来源链接、文档版本、采集时间、生命周期与历史状态
- **AND** 历史目录/手册（如 2013 Samsung、2020 SK hynix）必须标记历史/需核实，不得当作现役
- **AND** 缺失参数留空，不补默认值。

### Scenario: 第三方平台 API
- **WHEN** 当前没有 Nexar/Octopart、Mouser、DigiKey 的 API Key 或商业数据使用授权
- **THEN** 首期必须暂缓接入，不作为依赖、不缓存其数据
- **AND** 未获授权前不得实现自动采集或批量导入。

### Scenario: 未核对数据发布
- **WHEN** 开发代理、导入脚本或编辑尝试发布 `unverified`、缺来源、缺授权或未经 Owner 核对的数据
- **THEN** 发布必须被拒绝
- **AND** 记录保持草稿状态。
