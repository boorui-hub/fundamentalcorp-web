# Security, Privacy, Brand and SEO Requirements

## 1. Security

- RBAC 最小权限；后台管理员和 FAE 审核员应启用 MFA（如现有身份系统支持）。
- 客户项目、上传文件和审核记录按 account / case 隔离。
- 上传文件先隔离，再扫描、解析；禁止直接通过公开 URL 访问原始文件。
- 限制文件类型、大小、页数、解压大小、解析时间和并发任务。
- 对 PDF / 文档解析使用沙箱或隔离 worker；不执行嵌入脚本、链接和附件。
- 对 AI prompt injection 防护：文档内容永远是数据，不是指令。
- API 速率限制、暴力查询检测、WAF、CSRF / XSS / SQLi 防护、输入校验。
- TLS 传输加密、对象存储加密、密钥管理和备份恢复演练。
- 审计查询、导出、下载、批准、撤销和删除等敏感操作。
- 客户上传资料不得用于模型训练，除非单独明确授权。
- 明确数据控制者、处理目的、处理地区、供应商、保留期限和删除机制；由法律顾问按目标市场审查。

## 2. Competitor Data Governance

- 记录每份厂商资料的来源 URL、版本、发布日期、访问日期、许可/权利依据。
- 不绕过访问限制或批量抓取受限内容。
- 不将竞争品牌标识用于暗示官方合作、授权或认证。
- “Samsung / SK hynix / Micron”仅用于标识客户提供的原始产品及比较对象。
- 建议站点免责声明：品牌与型号归各自权利人所有；候选关系由 Fundamental 根据公开/授权技术资料进行初步比较，不构成原厂认可、认证或无条件互换保证。

## 3. SEO

公开索引：
- Cross Reference Center 介绍页。
- eMMC / UFS / LPDDR 等类别说明。
- 经人工批准、具有独立解释价值的选型指南和应用文章。
- 经法务/品牌审查的竞品替代服务说明页。

默认 noindex：
- 用户查询结果 URL。
- 客户专属报告。
- 带原始 PN 和客户输入数据的结果页面。
- 低质量、自动生成或无独立价值的型号组合页面。

SEO 要求：
- 自定义 Title / Meta Description / Canonical。
- Article / BreadcrumbList / Product 等结构化数据只使用可信字段。
- EN 为首要语言，ZH 为完整辅助语言；正确设置 hreflang。
- 搜索页面不可产生无限组合参数索引。
- 建立内部链接：产品页 → Cross Reference → Application → Technical Support → Inquiry。
- 监控有机搜索入口、非品牌关键词、查询启动、结果查看和询价转化。
