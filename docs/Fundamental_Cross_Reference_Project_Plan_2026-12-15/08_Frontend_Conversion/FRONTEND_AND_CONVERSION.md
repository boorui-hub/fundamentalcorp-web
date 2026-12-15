# Frontend Experience & Commercial Conversion

## 1. 建议页面结构

- `/cross-reference/`：产品服务说明、搜索入口、品牌/类别选择和使用限制。
- `/cross-reference/results/<opaque-id>`：客户专属查询结果；默认 noindex，不暴露原始客户 PN 或项目数据。
- `/cross-reference/how-it-works/`：匹配和 FAE 审核流程说明。
- `/cross-reference/request-review/`：请求人工审核。
- `/engineering-support/`：技术支持中心，连接兼容性、样品、质量、售后服务。

实际路由应以现有站点代码和导航架构审计为准，避免重建已有组件。

## 2. 搜索表单

必填：原厂品牌、完整 PN、器件类别、隐私声明确认。  
可选：应用、SoC、容量、温度、工作负载、项目阶段、年需求量、交付地区。  
附件：Datasheet / BOM 片段，上传前清楚说明用途、访问权限、保留期限和删除途径。

## 3. 结果页面

展示：
- Original Part Identification。
- 候选 Fundamental PN（仅在正式 PN 已审核时显示）。
- 关键规格对照。
- Passed / Difference / Unknown / Failed。
- 来源与 Datasheet revision。
- Candidate classification。
- 已知限制和需要客户验证的事项。
- 供货状态只展示已核实信息。

不展示：无依据的兼容百分比、虚构节省成本、虚构现货或交期、未经许可公开的厂商资料。

## 4. 商业转化入口

- Request FAE Review
- Request Engineering Samples
- Request a Quote
- Submit Additional Datasheet
- Contact Sales

提交后生成 Case ID / Ticket ID；自动邮件说明已收到，不自动承诺技术结论或响应时限，除非已批准 SLA。

## 5. CRM 字段

Lead source、original brand、original PN、category、target candidate、application、SoC、project stage、annual volume、sample requirement、delivery region、sales owner、FAE owner、case status、quote status、next action。

## 6. 转化设计原则

- 基础查询优先免注册，降低首次使用阻力。
- 不要求客户在未看到任何价值前提供过量个人信息。
- 可在查看完整技术报告、请求 FAE 或样品时收集必要业务资料。
- 客户项目数据默认仅客户授权的销售/FAE角色可见。
- 把无结果查询也作为商机：客户可申请人工寻源，而不是显示空白页面。
