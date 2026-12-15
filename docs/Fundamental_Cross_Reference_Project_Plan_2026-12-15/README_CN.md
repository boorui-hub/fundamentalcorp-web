# Fundamental Memory Cross Reference Center — 立项规划包

版本：0.1（规划草案）  
日期：2026-12-15  
状态：审计与规划阶段；未批准实施；未修改任何线上源码或项目仓库。

## 文件导航

- `01_Project_Charter/PROJECT_CHARTER.md`：项目立项书、目标、范围、非目标、阶段与商业价值。
- `02_Audit/CURRENT_SITE_AUDIT.md`：当前官网基础、已发现缺口和开发前阻断项。
- `03_Product_Requirements/PRD.md`：用户角色、核心流程、功能需求及边界。
- `04_Data_Model/DATA_MODEL.md`：竞品型号库、Fundamental 产品库、替代映射、Datasheet 和审核记录的数据模型。
- `04_Data_Model/product_master_import_template.csv`：产品数据导入模板。
- `04_Data_Model/cross_reference_mapping_template.csv`：替代关系导入模板。
- `05_Matching_Engine/MATCHING_RULES.md`：规格标准化、硬性门槛、候选分类、排名和拒绝规则。
- `06_AI_Datasheet/AI_DATASHEET_PIPELINE.md`：PDF 接收、提取、证据定位、置信度、人审及安全要求。
- `07_FAE_Workflow/FAE_REVIEW_WORKFLOW.md`：技术审核状态、审核表单、角色与责任。
- `08_Frontend_Conversion/FRONTEND_AND_CONVERSION.md`：客户前台、查询结果、询价和 CRM 转化。
- `09_Security_SEO/SECURITY_AND_SEO.md`：数据安全、隐私、商标、内容授权与 SEO。
- `10_OpenSpec/OPENSPEC_ROADMAP.md`：OpenSpec 工作流、建议目录、变更拆分及评审门槛。
- `10_OpenSpec/initial_change/`：第一个 OpenSpec Change 的提案、能力规格、技术设计和任务草案。
- `11_Acceptance/ACCEPTANCE_CRITERIA.md`：功能、数据、工程、安全和上线验收标准。
- `12_Prompts/PHASE_0_AUDIT_MASTER_PROMPT.md`：可直接交给 Codex / OpenCode 等 Agent 的第一阶段审计主提示词。

## 重要说明

1. 本包是规划交付物，不是已在 Fundamental 仓库中执行的 OpenSpec 变更。
2. 当前公开网站能看到 Part Lookup、FORESEE 系列规格页和询价入口；无法仅凭公开页面证明后端竞品库、匹配算法、FAE 工单和文件处理安全已经存在。
3. 正式开发前必须取得当前网站源码/仓库、数据库结构、后台访问方式（只读审计即可）、真实产品 Datasheet，以及有权使用的竞品资料来源。
4. 不得将“参数相近”表述为“完全兼容”“即插即用”或“已认证替代”。任何 Verified 状态必须限定到具体产品、硬件平台、固件版本、测试环境与审核证据。
5. 竞品 Datasheet 只可在具备合法使用依据的范围内处理；不要未经授权批量抓取或重新分发厂商文件。
