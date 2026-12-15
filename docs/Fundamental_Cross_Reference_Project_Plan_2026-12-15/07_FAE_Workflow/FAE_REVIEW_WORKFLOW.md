# FAE Review Workflow

## 1. 审核状态机

`draft → pending_data_review → pending_fae_review → needs_customer_info / approved_limited_scope / rejected / no_verified_match → published_or_shared → revalidation_required / withdrawn`

## 2. 审核范围

审核不是“型号相似度确认”，而是对一个候选关系在指定条件下的技术判断。

必须记录：
- 原厂完整 PN、候选完整 PN。
- 原型号与候选型号对应的 Datasheet 版本。
- SoC / host controller、板卡版本、固件/OS 版本。
- PCB 封装、Ball Map、电源轨、I/O、电气时序。
- 工作温度、读写工作负载、容量和系统使用方式。
- 测试环境、样品批次、测试报告和异常记录。
- 适用范围、不能保证的条件、需要客户执行的验证。

## 3. FAE 决策

- **Approved for Specific Project**：测试证据支持，必须写明项目和条件，不自动提升为所有客户通用替代。
- **Potential Candidate / Further Validation**：关键条件仍需客户板级、固件或系统测试。
- **Needs More Data**：缺少 Datasheet、主控、Ball Map 或工作负载等关键资料。
- **Rejected**：存在明确技术不兼容或风险不可接受。
- **No Verified Match**：当前资料库没有能够支持推荐的候选。

## 4. 双人审核建议

- 普通非车规 eMMC 功能候选：至少 1 名指定 FAE 审核，产品数据管理员确认来源。
- Pin-to-Pin 候选：FAE + 第二名技术审核人复核 Ball Map 与电气条件。
- Automotive / safety-critical / medical 项目：必须升级至具备相应项目资质和权限的负责人；不能仅凭一般规格相似批准。

## 5. 重新验证触发条件

- 任一型号 Datasheet 修订或 PN 后缀改变。
- 产品 PCN / EOL / NRND / 供应状态变化。
- 主控、PCB、固件、OS 或工作温度发生变化。
- 发生现场失效或客户质量投诉。
- 测试方法或验收标准发生变化。

## 6. 角色权限

- Product Data Admin：可以维护规格草稿，不得单独批准工程兼容结论。
- FAE Reviewer：可以给出技术结论，不得修改原始厂商证据。
- Second Reviewer：复核高风险结论。
- Sales：可看获准对客户展示的信息，不得编辑技术结果。
- Customer：只能访问自己的项目和自己上传的文件。
- Admin：管理权限，但所有敏感操作留审计记录。
