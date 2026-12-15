# Product Requirements Document (PRD)

## 1. 用户角色

### Customer Engineer
- 搜索竞品完整 PN。
- 查看候选型号和差异。
- 上传自己有权提供的 Datasheet / BOM 片段。
- 提交平台、容量、温度、应用和项目阶段。
- 请求 FAE 审核、样品及报价。

### Procurement / Sourcing
- 按价格、供货风险、交期和第二供应来源目标提交需求。
- 查看候选列表及产品供货状态（仅在内部确认后展示）。
- 请求报价和样品。

### FAE Reviewer
- 检查原型号及候选型号的证据。
- 标记关键参数 Pass / Fail / Unknown / Not Applicable。
- 要求补充资料。
- 限定结论适用的 SoC、PCB、固件、温度和测试环境。
- 批准、拒绝或限定候选关系。

### Product Data Administrator
- 导入、编辑、版本化和停用产品规格。
- 管理 Datasheet 来源、发布日期、版本和权限。
- 维护 PN 别名与历史状态。

### Sales / Account Manager
- 接收合格商机。
- 跟进客户、项目、报价、样品和 PO 状态。
- 不得修改 FAE 技术结论。

### System Administrator / Security Owner
- 管理角色、审计、保留策略、密钥和安全事件。

## 2. 核心用户旅程

1. 客户进入 `/cross-reference/`。
2. 选择原厂品牌和器件类别，输入完整 PN。
3. 系统先进行精确 PN 解析，再进行受控别名和模糊候选检索。
4. 若原型号数据可信且匹配类别可支持，则展示候选；否则说明数据不足并请求 Datasheet。
5. 系统显示参数对照、差异、未知项和证据来源。
6. 客户选择 Request FAE Review / Request Sample / Request Quote。
7. 创建项目 Lead / Case，提供 Ticket ID。
8. FAE 审核、要求补充信息、发布限定范围结论。
9. Sales 跟进样品、报价和订单。

## 3. 功能需求

### FR-01 Part Number Resolution
- 接受完整 PN；保留原始字符串。
- 建立安全的规范化版本：去除允许忽略的空格/分隔符，但不得删除可能有意义的后缀。
- 精确匹配优先；别名匹配次之；模糊搜索只显示“可能的型号”，不得自动转成精确命中。
- 记录品牌、器件类别、解析规则版本及命中依据。
- 无命中必须显示 No exact record found，不生成猜测 PN。

### FR-02 Product Family Selection
首期只开放 eMMC。其它类别显示“Planned / Request Manual Review”，不得套用 eMMC 规则。

### FR-03 Specification Comparison
- 对比原型号与候选型号的字段值、单位、证据、来源页码和差异。
- 缺失字段展示 Unknown，不可当作 Pass。
- 关键字段不满足时阻止 Pin-to-Pin 分类。

### FR-04 Candidate Classification
- Potential Functional Alternative
- Potential Pin-to-Pin Candidate
- Verified for Specific Project Configuration
- No Verified Match
- Insufficient Data

“Verified for Specific Project Configuration”必须限定具体项目条件，不可解释成全球通用兼容。

### FR-05 Datasheet Upload and Analysis
- 接受已批准格式和大小范围的 PDF。
- 隔离、扫描、解析、提取、人工核验。
- 每个提取字段附页码/表格/文本证据及置信度。
- 关键规格未经人工确认不能进入正式产品主数据。
- 用户文件不得被用于模型训练，除非获得单独、明确授权。

### FR-06 FAE Review
- 创建审核工单、分配 reviewer、状态追踪、补资料、评论和附件。
- 审核结论附带适用范围和限制。
- 所有批准/拒绝/修改有审计记录。

### FR-07 Customer Project and Conversion
- 收集原厂、完整 PN、器件类型、应用、SoC、OS、容量、温度、项目阶段、年需求、样品需求和交付地区。
- 支持 Request FAE Review、Request Samples、Request Quote。
- 成功提交后显示 Ticket ID 和下一步说明。
- 商机可导出或推送至现有 CRM（需代码审计后确定接口）。

### FR-08 Admin Data Governance
- 产品、竞品型号、Datasheet、映射关系和审核记录分开管理。
- 支持 draft / review / published / deprecated / withdrawn 状态。
- 支持字段级来源、版本、审核人和最后更新日期。

## 4. 非功能需求

- 可追溯：每条公开参数可追溯到来源。
- 安全：客户文件隔离、权限最小化、传输和存储加密。
- 稳定：索引与原始数据库分离，导入任务可重试。
- 可维护：产品类别规则模块化，支持版本化。
- 可解释：每个候选结果给出通过项、差异项、未知项及依据。
- 可访问性：键盘操作、屏幕阅读器标签、明确错误提示。
- 国际化：首期英文优先，中文辅助；品牌名和 PN 不翻译。

## 5. 首期明确限制

- 不自动推荐未核实的 FORESEE / H-FLASH PN。
- 不对未知竞品 PN 生成推测参数。
- 不公开客户上传的 Datasheet、BOM 或项目结果。
- 不将任何匹配等级表述为原厂认证或厂商背书。
