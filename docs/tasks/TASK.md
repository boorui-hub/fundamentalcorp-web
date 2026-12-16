# Storage Cross-Reference V1：数据审计与 OpenSpec 规格（仅文档，不改源码）

日期：2026-12-16。分支 `feature/cross-reference`。按产品决策先做现有代码库/数据库只读审计，并在 `openspec/changes/storage-cross-reference-v1/` 完成数据模型、来源授权机制、匹配规则、页面规格与验收标准；本轮不修改现有业务源码、schema、模板或数据库。

## 交付

- `docs/cross-reference-data-audit-2026-12-16.md`：只读审计结果（本地库 2026-12-16 实际查询：products 116、part-records 90、cross-brand-parts 0、documents 33；可候选 eMMC 25 / SPI NAND 4 / UFS 5，其余为 0）。
- `openspec/changes/storage-cross-reference-v1/proposal.md`、`design.md`、`acceptance-criteria.md`、`tasks.md`。
- `specs/{source-authorization,competitor-part-catalog,cross-reference-candidates,part-market-signals,reference-search-portal}/spec.md`。
- 范围：首期搜索页 `/alternatives` 双向查询，仅启用 eMMC / SPI NAND；新增 `competitor-parts`、`cross-reference-candidates`、`part-market-signals` 三个集合的设计；禁止无授权爬取；来源/授权/发布门；逐字段三态对比、无单一数字分数、固定参考与样品测试声明。

## 真实运行记录 · 2026-12-16

- 只读数据库审计：Payload 只读查询（未写库）；`npm run gate`（文档改动后复核）通过；阶段进入 `spec` 后停在规格阶段，未进入开发、未提交。
- 规格评审更新（同日）：按产品决策正式写入规格包——官方公开资料种子来源（Micron / Samsung / SK hynix，历史资料标记 historical/verify_lifecycle）、Owner 唯一责任（verifiedBy/verifiedAt/publishedBy/publishedAt）、en 默认 / zh 完整 / vi 回退 en、UFS 第一阶段内部测试 / 第二阶段公开、第三方平台 API 暂缓、开发批准与正式发布批准分离；8 项实施前必测项列入验收标准。`npm run gate` 复核通过；仍未修改业务源码、未写库、未提交。
- 未修改现有业务源码；未推送、未碰生产数据。

---

# 跨品牌替代规划 · 验收归档整理（不新增功能代码）

日期：2026-12-16。分支 `feature/cross-reference`；C01–C10 已完成并提交，用户选择“验收归档整理”。本轮只新增归档文档并记录对照结果，不改 `lib/`、`tests/`、schema、CMS、模板或依赖。

## 交付

- 新增 `docs/cross-reference-acceptance-2026-12-16.md`：变更清单（编号/Change ID/提交/交付物/测试）、本地验证证据、对照 `ACCEPTANCE_CRITERIA.md` A–G 的完成状态（区分契约已覆盖与待接入/待人工）、人工门禁与遗留事项。
- 明确保留 `openspec/changes/cross-reference-domain-and-data-governance/` 未归档（tasks 未勾选、G1–G5 未批准）。

## 真实运行记录 · 2026-12-16

- `npm test`：287/287 通过；`npm run typecheck`：通过；`npm run gate`：六项 required 检查全部 PASS；`npm run phase -- advance` 推进到 `verification`。
- 工作区仅 `docs/tasks/TASK.md` 与新增归档文档改动；未推送、未改生产数据。

---

# 高级存储类别扩展（ufs-lpddr-and-advanced-memory-expansion）：类别规则/门槛契约内核

日期：2026-12-16。分支 `feature/cross-reference`；C09 已完成并提交 `fda987d`，用户要求继续。本轮实施规划第 10 项 `ufs-lpddr-and-advanced-memory-expansion` 的存储无关契约。不改 schema/CMS/模板。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 类别门 | 禁止跨不兼容器件类别匹配（如 eMMC 不得因容量相近匹配 UFS/裸 NAND） | `05_Matching_Engine/MATCHING_RULES.md:11` |
| UFS 规则 | UFS/JEDEC 版本、Gear、Lane、HS-Gear、容量、封装、球位、电源轨、终端要求、WriteBooster/HPB、温度、主控/固件支持 | 同上 §4 UFS |
| LPDDR/DRAM 规则 | 代际、数据速率、密度、总线宽度、组织结构、Package/Ball Map、VDD/VDDQ/VDD2、时序、刷新、温度、主控训练支持 | 同上 §4 LPDDR/DRAM |
| eMCP/uMCP/ePOP | 必须整器件评估 NAND+DRAM 组合、封装、球位、接口、容量映射、电源域、时序、平台初始化；不能只比 NAND 容量 | 同上 §4 |
| SPI NAND / SSD / Module / Card | SPI NAND 比较协议/密度/Page/Block/ECC/坏块/状态寄存器/时序/电压/封装/温度/驱动；SSD、DRAM Module、Cards 各自独立字段 | 同上 §4 |
| 候选分类与安全 | 复用五类候选语义；Unknown/冲突不算 Pass；Ball Map 缺失不得标 Pin-to-Pin；不输出兼容百分比或单一分数 | 同上 §5-7 |
| 现有类别 | 真实产品类别为 eMMC / UFS / SPI NAND / Parallel NAND / LPDDR / ePOP；高级类别规则尚缺 | `lib/product-catalog.ts:21-23` |
| 硬规则 | 不编造规格/阈值/认证，不改 schema/CMS/模板 | AGENTS §4/§6 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts`、`collections/**`、`templates/contracts.ts`、产品主数据或页面。新增纯函数模块 `lib/advanced-memory.ts` 与单测 `tests/advanced-memory.test.ts`；复用 `CandidateClass` 类型与 `CANDIDATE_LABELS` 的分类语义，不复制 eMMC 字段门槛；不新增依赖。公共数据结构零改动。

## 本轮定位

交付高级存储类别的规则契约：类别兼容门、类别字段/关键度注册表、通用字段门槛评估、候选分类与人工审核标记。仅提供规则内核与确定性判定，不做类别页面、CMS 导入或完整替代结论；高级类别一律 `manualReviewRequired: true`，不得自动输出项目级已验证结论。

## 关键设计决定

1. **类别严格相等**：类别规范化后必须完全一致；eMMC/UFS/LPDDR/eMCP/uMCP/ePOP 等互相不可混配，未知类别直接拒绝。
2. **规则注册表来自规划文档**：每类声明字段、标签、关键度（hard_gate/degrading/informative）与 Pin-to-Pin 必需标记；不声明未给出的数值阈值。
3. **整器件标记**：eMCP/uMCP/ePOP 的 `wholeDevice=true`，NAND 与 DRAM 密度均为硬门槛，任一不同/缺失都不得通过。
4. **缺证据不算 Pass**：字段必须有值、有出处且无 conflict；缺值/缺出处/冲突 → unknown；hard_gate unknown → insufficient_data，不进入 Pin-to-Pin。
5. **门槛分层**：hard_gate fail → no_verified_match；Pin-to-Pin 必需字段 fail 或非信息性 degrading fail → potential_functional_alternative；全部硬门槛与 Pin-to-Pin 字段 pass → potential_pin_to_pin_candidate（仍仅候选，需板级验证与人工审核）。
6. **不产出项目级结论**：本模块不接受项目验证证据，不输出 verified_for_specific_project；所有结果 `manualReviewRequired=true`。
7. **未定义规则类别**：已知但尚无扩展规则的类别（eMMC / Parallel NAND）返回 insufficient_data 并提示人工审核；未知类别返回 no_verified_match，不套用其他类别规则。
8. **不编造**：空输入/空字段只产生 unknown/拒绝，不生成规格值、证据或结论。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/advanced-memory.ts`（新） | 类别门、类别规则注册表、字段门槛评估、分类与依据纯函数 |
| `tests/advanced-memory.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / collections / templates / CSS / 配置；不碰保护路径；不新增依赖。

## 验收标准

1. 跨类别（eMMC/UFS/LPDDR/eMCP/uMCP/ePOP/SPI NAND）永不通过；类别名大小写/空白规范化后相等才通过；未知类别拒绝。
2. 高级类别规则覆盖规划文档字段；eMCP/uMCP/ePOP 标记整器件；所有高级规则 `manualReviewRequired=true`。
3. UFS/LPDDR/eMCP/SPI NAND 全部门槛与证据通过时只能得到 `potential_pin_to_pin_candidate`，且仍标人工审核。
4. 缺 Ball Map/关键字段、缺出处或 conflict → `insufficient_data`，不判 Pin-to-Pin。
5. hard_gate fail → `no_verified_match`；degrading 或 Pin-to-Pin 必需字段 fail → `potential_functional_alternative`。
6. eMCP/uMCP/ePOP NAND 相同但 DRAM 不同/缺失时不得通过。
7. 未定义扩展规则的已知类别返回 `insufficient_data`；空输入不编造规则或结论。
8. 文案/依据不含兼容百分比、单一分数或禁用措辞。
9. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 verification。

## 明确不做

- 不做 UFS/LPDDR/eMCP/SPI NAND/SSD/Module/Card 页面、CMS 导入或完整匹配引擎。
- 不编造规格值、证据、阈值、认证或项目级验证结论。
- 不修改 `lib/cross-reference-matching.ts` 的 eMMC 规则；不删除或弱化已有测试断言。

## 真实运行记录 · 2026-12-16

- `npx tsx --test tests/advanced-memory.test.ts`：先确认模块缺失导致红测；实现后 9/9 通过。
- `npm test`：287/287 通过；`npm run typecheck`：通过；`npm run baseline -- --dry-run`：基线由 45 文件 / 296 用例 / 1159 断言上调至 46 文件 / 306 用例 / 1223 断言（仅新增 `advanced-memory.test.ts`）；`npm run gate`：六项 required 检查全部 PASS。
- 阶段：推进至 `verification`，停在 `human` 人工确认门，未推送、未碰生产数据。

---

# 安全、隐私与 SEO（security-privacy-and-seo）：上传/隔离/审计/索引契约内核

日期：2026-12-16。分支 `feature/cross-reference`；C08 已完成并提交 `83ccf72`，用户要求继续。本轮实施规划第 9 项 `security-privacy-and-seo` 的存储无关契约。不改上传端点、权限实现、schema 或 SEO 页面。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 上传安全 | 文件先隔离再扫描/解析；禁止公开 URL 访问原始文件；限制类型/大小/页数/解压大小/解析时间/并发；PDF 解析沙箱化，不执行脚本/链接/附件 | `09_Security_SEO/SECURITY_AND_SEO.md:5-11` |
| 训练与访问 | 客户上传默认 case-private、不得用于模型训练（除非单独明确授权）；客户项目/文件按 account/case 隔离 | 同上 §1、PRD 首期限制 |
| 审计与 MFA | 查询/导出/下载/批准/撤销/删除等敏感操作留审计；管理员与 FAE 审核员在身份系统支持时启用 MFA | 同上 §1 |
| 竞品来源治理 | 记录来源 URL/版本/发布日期/访问日期/权利依据；不绕过访问限制批量抓取；不暗示官方合作/认证；需品牌免责声明 | 同上 §2 |
| SEO | 公开索引介绍/说明/人工批准的独立文章；结果页、客户报告、带原始 PN/客户输入页面默认 noindex；查询参数不产生无限索引；EN 主、ZH 辅、正确 hreflang；结构化数据只用可信字段 | 同上 §3 |
| 可复用内核 | C01 `SourceRights` / `canExposeSourcePublicly`；C08 `canViewConversionCase`；现有 `lib/seo.ts` 仅负责页面 metadata/schema 输出 | `lib/cross-reference-governance.ts`、`lib/inquiry-conversion.ts`、`lib/seo.ts` |
| 硬规则 | 不改 schema / payload-types / collections / 上传路由 / 页面；不编造认证、SLA 或权限 | AGENTS §4/§6 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts`、`collections/**`、`templates/contracts.ts`、上传路由、`/api/*` 或页面。新增纯函数模块 `lib/security-privacy-seo.ts` 与单测 `tests/security-privacy-seo.test.ts`；复用 C01 权利判定与 C08 项目可见性，不重复实现；不新增依赖。公共数据结构零改动。

## 本轮定位

交付安全、隐私与 SEO 的存储无关契约：上传配额校验与隔离状态机、沙箱解析计划、客户文件训练同意与公开门、MFA 要求、敏感操作审计判定、竞品来源元数据完整性与自动采集门、参考页索引策略/robots、hreflang、可信结构化数据门。不做真实文件扫描、WAF、MFA 登录或页面改动。

## 关键设计决定

1. **上传先隔离**：状态只能 `received → quarantined → scanned → parsed`，不得跳过隔离/扫描直接解析；扫描未通过不能解析；拒绝态可终止。
2. **默认拒绝超限**：类型、大小、页数、解压大小、解析时间、并发任一超限即拒绝并返回原因；默认策略值作为项目配置常量（20MB/200页/100MB/30s/4并发，与现有 20MB 上传上限一致）。
3. **永不执行文档内容**：解析计划只在隔离 worker 中运行，脚本/链接/附件执行标记固定为 false；不支持的文档类型不进入 worker。
4. **客户文件严格隔离**：客户上传永不可公开；训练用途需单独明确授权；访问复用 C08 项目可见性（本人/授权且分配/管理员）。
5. **敏感操作可审计**：query/export/download/approve/withdraw/delete 必须触发审计；普通公开浏览不要求。
6. **MFA 可降级但显式**：admin/fae_reviewer/fae_owner 要求 MFA；身份系统不支持时 `enforced=false`，不伪装已启用。
7. **竞品来源先合规**：来源 URL/版本/发布日期/访问日期/权利依据缺一不可；受限访问或权利不允许自动化时禁止采集。
8. **SEO 白名单索引**：仅 `/cross-reference` 与 `/cross-reference/how-it-works`（规范化尾斜杠）可索引；结果页、含查询参数、未知参考路径默认 noindex；robots 与 hreflang 由策略函数统一生成。
9. **不编造**：空输入返回缺失原因或拒绝，不生成来源元数据、索引许可或结构化数据许可。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/security-privacy-seo.ts`（新） | 上传策略/状态机/沙箱、训练同意、文件公开门、MFA、审计、来源治理、SEO/robots/hreflang/schema 纯函数 |
| `tests/security-privacy-seo.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / collections / templates / CSS / 配置；不碰保护路径；不新增依赖。

## 验收标准

1. 上传任一限制超限被拒并列出原因；隔离状态不可跳步，扫描失败不能解析。
2. 解析计划固定隔离 worker，脚本/链接/附件执行恒为 false；不支持类型不进入 worker。
3. 客户上传不可公开，默认不可用于训练；仅显式授权可用于训练；文件访问与项目可见性一致。
4. admin/FAE MFA 要求正确，身份系统不支持时 `enforced=false`；其他角色不强制。
5. 六类敏感操作均要求审计；普通公开浏览不要求。
6. 竞品来源五项元数据缺失即不完整；受限访问/权利不允许时禁止自动采集；免责声明文案不含未授权承诺。
7. 公开页可索引；结果页、带查询参数、未知参考路径 noindex；robots 与策略一致；hreflang EN 为 x-default、ZH 完整；未人审/无证据/示例数据不得输出可索引结构化数据。
8. 空输入不编造来源、许可或索引结论。
9. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 verification。

## 明确不做

- 不做真实 PDF 扫描/解析/沙箱 worker、WAF、MFA 登录、上传端点或页面 SEO 改造。
- 不批量采集竞品内容；不改 `lib/seo.ts` 现有输出逻辑。
- 不替代 C01/C08 既有判定；不删除或弱化已有测试断言。

## 真实运行记录 · 2026-12-16

- `npx tsx --test tests/security-privacy-seo.test.ts`：先确认模块缺失导致红测；实现后 12/12 通过。
- `npm test`：278/278 通过；`npm run typecheck`：通过；`npm run baseline`：基线升至 45 文件 / 296 用例 / 1159 断言；`npm run gate`：六项 required 检查全部 PASS。
- 阶段：已完成 `verification`，并于 2026-12-16 由人工确认 `human`；本轮未推送、未碰生产数据。

---

# 询盘与 CRM 转化（inquiry-crm-conversion）：Case/Ticket/CRM 字段/回执契约内核

日期：2026-12-16。分支 `feature/cross-reference`；C06 已完成并提交 `e84449d`，用户要求继续。本轮实施规划第 8 项 `inquiry-crm-conversion` 的存储无关契约。不改 schema/CMS/邮件发送。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 转化入口 | Request FAE Review / Engineering Samples / Quote / Submit Additional Datasheet / Contact Sales；无结果可转人工寻源 | `08_Frontend_Conversion/FRONTEND_AND_CONVERSION.md:33-53` |
| CRM 字段 | lead source、original brand/PN、category、target candidate、application、SoC、project stage、annual volume、sample requirement、delivery region、sales owner、FAE owner、case status、quote status、next action | 同上 §5 |
| 转化原则 | 基础查询免注册；未看到价值前不索取过量个人信息；完整报告/FAE/样品时才收集业务资料；客户项目数据仅授权角色可见；无结果也作为商机 | 同上 §6、PRD FR-07 |
| 现有实现 | `lib/lead.ts` 已有 `statuses` 与 `scoreLead`；`collections/index.ts` 的 `leads` 已存联系方式/来源/阶段/BANT/stageHistory；`/api/lead` 只接收站内表单 | `lib/lead.ts:4-9`、`collections/index.ts` |
| 回执约束 | 自动邮件只说明已收到；不自动承诺技术结论或响应时限，除非 SLA 已批准 | FRONTEND_AND_CONVERSION §4 |
| 硬规则 | 不改 schema / payload-types / collections；不写邮件；不编造 Ticket、SLA 或客户资料 | AGENTS §4/§6 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts`、`collections/**`、`templates/contracts.ts`、`/api/lead` 或数据库。新增纯函数模块 `lib/inquiry-conversion.ts` 与单测 `tests/inquiry-conversion.test.ts`；复用 `lib/lead.ts` 的 `statuses` 类型，不重复销售阶段枚举；不新增依赖。公共数据结构零改动。

## 本轮定位

交付询盘转化契约：基础搜索校验（免联系方式）、转化请求类型必填字段、无结果转人工寻源、Ticket/Case ID 唯一分配、CRM Case 构建、回执文案（仅已批准 SLA 才提响应时限）、客户项目数据可见性。不做表单 UI、邮件发送、CRM 推送或数据库写入。

## 关键设计决定

1. **基础查询免注册**：搜索校验只要求原厂品牌、完整 PN、器件类别、隐私确认；不要求姓名/邮箱/账号。
2. **按请求类型收最小业务资料**：FAE 审核需应用/SoC/项目阶段；报价需年需求量/交付地区；样品需样品需求/交付地区；补充 Datasheet 需文档引用；Contact Sales / 人工寻源只收基础联系与需求。
3. **Ticket ID 不透明且唯一**：格式 `IC-CR-YYYYMMDD-NNNN`，接收已有 ID 集合分配下一个未占用序号；不嵌入邮箱、PN 或项目信息。
4. **CRM 字段完整映射**：转化成功输出统一 Case，保留原始 PN 大小写/后缀，写入 lead source、请求类型、case/quote 状态、next action、负责人占位（未分配为空）。
5. **回执不越权承诺**：默认只确认收到；只有显式 `slaApproved=true` 且给出有效小时数才附加响应时限；不生成技术结论。
6. **无结果不是空白**：无候选时动作集包含 `manual_sourcing`，不生成报价/样品直达；有候选时提供 FAE/样品/报价/补资料/联系销售。
7. **客户数据最小可见**：仅案件本人、经客户授权且被分配的销售/FAE、管理员可见；Product Data Admin 不默认可见客户项目。
8. **不编造**：缺必填项返回缺失列表与失败结果，不生成 Case ID、负责人或 SLA。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/inquiry-conversion.ts`（新） | 搜索/转化校验、Ticket ID 分配、Case 构建、回执、无结果动作、可见性纯函数 |
| `tests/inquiry-conversion.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / collections / templates / CSS / 配置；不碰保护路径；不新增依赖。

## 验收标准

1. 基础搜索不要求账号、姓名或邮箱；缺品牌/PN/类别/隐私确认时列出缺失项。
2. 各请求类型缺对应必填业务资料时拒绝创建 Case；资料齐全时创建成功。
3. Ticket ID 唯一、不透明、不包含邮箱或 PN；与已有 ID 集合冲突时顺延序号。
4. CRM Case 含全部约定字段，保留原始 PN 后缀与大小写；quote 请求初始 `quoteStatus=pending`，其他为 `not_requested`。
5. 回执默认不含响应时限或技术结论；仅 `slaApproved=true` 且有效 SLA 时附加时限。
6. 无结果动作含 `manual_sourcing`，有结果动作含 FAE/样品/报价等入口。
7. 客户项目可见性符合最小权限；未授权或未分配返回 false。
8. 空输入不编造 Case ID、负责人、SLA 或结论。
9. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 verification。

## 明确不做

- 不做询盘表单 UI、邮件发送、CRM 外部推送、附件上传或数据库写库。
- 不改 `/api/lead`、`collections/`、`payload-types.ts` 或权限实现。
- 不替代现有 `scoreLead` / `statuses`；不删除或弱化已有测试断言。

## 真实运行记录 · 2026-12-16

- `npx tsx --test tests/inquiry-conversion.test.ts`：先确认模块缺失导致红测；实现后先发现一处 nextAction 字符串不一致并按测试对齐，最终 8/8 通过。
- `npm test`：266/266 通过；`npm run typecheck`：通过；`npm run baseline`：基线升至 44 文件 / 284 用例 / 1070 断言；`npm run gate`：六项 required 检查全部 PASS。
- 阶段：已完成 `verification`，并于 2026-12-16 由人工确认 `human`；本轮未推送、未碰生产数据。

---

# FAE 审核工作流（fae-review-workflow）：审核状态/范围/双人复核/复验契约内核

日期：2026-12-16。分支 `feature/cross-reference`；用户确认 visible-spec-compare 的 human 门后要求继续未完成任务。按规划顺序 1–5 已落地、7 已有可见对比页，本轮实施第 6 项 `fae-review-workflow`。纯契约内核，不改 schema/CMS/模板。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 审核状态机 | `draft → pending_data_review → pending_fae_review → needs_customer_info / approved_limited_scope / rejected / no_verified_match → published_or_shared → revalidation_required / withdrawn` | `docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/07_FAE_Workflow/FAE_REVIEW_WORKFLOW.md:5` |
| 审核范围 | 必须记录双料号、Datasheet 版本、主控/板卡/固件/封装/Ball Map/电源/IO/时序/温度/负载/容量/用途、测试证据、适用范围与限制 | 同上 §2 |
| 决策语义 | 仅限特定项目通过必须写明项目与条件；不得提升为全客户通用结论 | 同上 §3 |
| 双人复核 | 普通非车规 eMMC 功能候选至少 1 名 FAE + 数据管理员确认来源；Pin-to-Pin 需第二审核人复核 Ball Map/电气；车规/安全关键/医疗需相应资质负责人 | 同上 §4 |
| 复验触发 | Datasheet/PN 后缀、PCN/EOL/NRND/供货、主控/PCB/固件/OS/温度、现场失效/投诉、测试方法/验收标准变化 | 同上 §5 |
| 角色权限 | Data Admin 不得单独批工程结论；FAE 不改原始厂商证据；Sales 只看获准展示信息；Customer 只见自己项目/文件；Admin 敏感操作留审计 | 同上 §6 |
| 可复用内核 | `Role` / `canApproveMapping` / `AuditAction`（C01）；`CandidateClass` / `parsePartIdentity`（change 5） | `lib/cross-reference-governance.ts`、`lib/cross-reference-matching.ts` |
| 硬规则 | 不改 schema/CMS/模板/契约类型；不输出兼容百分比或单一分数；不替代人工审批 | AGENTS §4/§6 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts`、`collections/**`、`templates/contracts.ts`、数据库与迁移。新增纯函数模块 `lib/fae-review-workflow.ts` 与单测 `tests/fae-review-workflow.test.ts`；只消费显式 typed 入参，不读 CMS，不写文件，不引入依赖。对公共数据结构零改动。

## 本轮定位

交付 FAE 审核的存储无关契约：状态机转换、审核记录完整性、决策到状态映射、按风险分级的最小审核人要求、重新验证触发检测、角色权限与客户可见信息裁剪。不做真实审核页面、不写工单、不发邮件、不改 CMS 权限。

## 关键设计决定

1. **状态机与治理内核一致**：复用 `MappingWorkflow` 的语义并扩展 `needs_customer_info`、`no_verified_match`、`published_or_shared` 等审核态；非法跳转拒绝，不跳级。
2. **审核不是相似度确认**：缺任一必填审核范围字段 → 不完整，不得进入批准；批准必须写明项目范围、限制与客户验证步骤。
3. **Pin-to-Pin / 高风险加签**：Pin-to-Pin 必须 FAE + 第二技术审核人；Automotive / safety-critical / medical 必须由 `fae_owner` 且具备对应资质批准，单名普通 FAE 不足。
4. **决策不越权**：`approved_for_specific_project` 只能映射到 `approved_limited_scope`，不得直接跳到 `published_or_shared`；`no_verified_match` 与 `rejected` 不产生批准结论。
5. **角色边界**：Data Admin 不能单独批准工程结论；FAE 不能修改原始厂商证据；Sales 只能看到已批准且允许客户展示的字段；Customer 只能见自己项目。
6. **复验显式**：任一触发条件变化返回 `revalidation_required` 及触发项；旧结论保留但不再视为当前有效。
7. **不编造**：空记录返回缺失列表，不生成审核人、测试报告、范围或结论。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/fae-review-workflow.ts`（新） | 状态机、审核完整性、审核要求、决策映射、复验触发、角色权限、客户可见裁剪纯函数 |
| `tests/fae-review-workflow.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / collections / templates / CSS / 配置；不碰保护路径；不新增依赖。

## 验收标准

1. 状态只能按审核流程合法转换；不合法跳转返回失败且不改变状态。
2. 审核范围必填字段缺失 → 不完整并列出缺失项；批准必须有项目范围、限制、客户验证步骤与测试证据。
3. 普通候选至少 1 名指定 FAE；Pin-to-Pin 必须第二审核人；高风险项目必须升级至具备对应资质的 `fae_owner`。
4. `approved_for_specific_project` 只到 `approved_limited_scope`，不允许自动公开或提升为通用结论。
5. 任一复验触发条件变化 → `revalidation_required` 并返回触发项；无变化不误报。
6. 角色权限符合 §6；客户不可见内部字段，Sales 仅见获准展示字段。
7. 空输入不编造审核人、证据或结论。
8. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 verification。

## 明确不做

- 不做审核 UI、工单、通知、邮件、CMS 权限或数据库迁移。
- 不自动批准、不替 FAE/owner 签名、不生成测试报告或客户文件。
- 不改 `openspec/` 包；不删除或弱化已有测试断言。

## 真实运行记录 · 2026-12-16

- `npx tsx --test tests/fae-review-workflow.test.ts`：先确认模块缺失导致红测，实现后 11/11 通过。
- `npm test`：258/258 通过；`npm run typecheck`：通过；`npm run baseline`：基线升至 43 文件 / 276 用例 / 993 断言；`npm run gate`：六项 required 检查全部 PASS。
- 阶段：已完成 `verification`，并于 2026-12-16 由人工确认 `human`；本轮未推送、未碰生产数据。

---

# 真实料号规格对比（visible-spec-compare）：用现有 CMS 数据做客户可见效果

日期：2026-12-15。分支 `feature/cross-reference`。用户在看完实测评估后明确选择"用现有真实数据做可见功能"：把已写的匹配/证据内核接到现有 116 个真实产品上，做一个浏览器里能看到"真实料号规格对比 + 判定依据"的页面与 API。**不编造竞品数据**。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 真实产品 | products=116、part-records=90、series=8、documents=33；cross-brand-parts=0 | 只读 getPayload count |
| 可用样本 | 已发布 + 非 Sample + 参数确认 + model 的真实料号，如 FS35ND04G-S2Y2QWFI000（4Gbit/SPI/WSON8/-40~85/3.3V/SLC/108MHz） | 只读 getPayload.find |
| 产品字段 | modelNumber / category / capacity / interface / protocol / temperature / package / voltage / dimensions / dataRate / nandFlash / lifecycle | `payload-types.ts:406-457` |
| 路由模式 | app/(frontend)/X/page.tsx → template.pages.X，无视图时自带 fallback 直出（如 `/search`） | `app/(frontend)/search/page.tsx:40-47` |
| 现成内核 | `lib/cross-reference-matching.ts` 的 normalizeCapacity/normalizeTemperature/normalizeVoltage/normalizeInterfaceModes 与 classifyCandidate；`lib/datasheet-evidence.ts` 的 evidenceCompleteness | 已测试 |
| 硬规则 | 不改 templates/contracts.ts（公共契约，影响五套模板）；不改 schema/CMS；样式不手改 public/templates/*/style.css；页面改动需 verify 脚本真实运行记录 | AGENTS §4/§5/§6 |

## 影响面说明（AGENTS §6：公共数据结构）

为避免改 `templates/contracts.ts`（会影响五套模板），本页采用 `/search` 的 **fallback 直出模式**：新增独立路由 `app/(frontend)/compare/page.tsx`，自带内联样式与模板无关的简洁表格；不注册到 `template.pages`，不改任何模板组件或 contracts。公共契约零改动。

## 本轮定位

做一个客户可见、可操作的"真实料号规格对比"：
1. API `GET /api/compare?parts=A,B` —— 从真实 CMS 取两条已发布、非 Sample、参数确认的型号，逐字段规范化后给出 `match | differs | unknown` 与原始值，附判定依据（规则版本 + 哪些字段未知）。**只对比自有 FORESEE 型号，不输出替代/兼容结论**。
2. 页面 `/compare` —— 两个料号输入（带真实料号 datalist 提示）、对比表格、依据说明、指向产品页与询盘的链接。英文优先、中文文案兜底。
3. 复用 `lib/cross-reference-matching.ts` 的规范化纯函数，不另写一套。

## 关键设计决定

1. **只读真实数据**：`cms().find` 加 `publicationStatus=published`、`isSample!=true`、`specificationsConfirmed=true`；查不到的料号返回明确"未收录/未确认"，不猜测。
2. **不碰替代结论**：页面与 API 文案固定为"规格对比/差异提示"，不含"兼容/替代/drop-in/百分比"（沿用 `CANDIDATE_LABELS` 边界）。
3. **Unknown 不判等**：缺值字段标 `unknown`，不按默认相等处理。
4. **不新增运行时依赖**：用 Next 内置路由 + 现有 `cms()`。
5. **可验证**：新增 `scripts/verify-compare.ts`，对本地 3100 实测页面与 API，记录真实运行输出。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/spec-compare.ts`（新，纯函数） | 两条规范化产品记录 → 逐字段 match/differs/unknown + 依据；单测 |
| `tests/spec-compare.test.ts`（新） | 断言，先失败后实现 |
| `app/api/compare/route.ts`（新） | 取真实 CMS 数据 → 调纯函数 → JSON；noindex 由页面侧处理 |
| `app/(frontend)/compare/page.tsx`（新） | 服务端渲染对比 UI，自带样式，不碰模板契约 |
| `scripts/verify-compare.ts`（新） | 本地 3100 真实运行验证 |
| `docs/tasks/TASK.md` / `spec/test-baseline.json` | spec + baseline 上调 |

不改 schema / payload-types / collections / templates/** / contracts.ts；不碰保护路径；不新增依赖。

## 验收标准

1. 页面 `/compare` 在 3100 返回 200，可输入两个真实料号，展示逐字段对比与依据。
2. API 对真实料号返回 match/differs/unknown 三态；缺值字段为 unknown 不判等；查不到的料号明确报错。
3. 页面与 API 不含"兼容/替代/drop-in/百分比"字样。
4. `npm test` / `typecheck` / `gate` 通过；baseline 上调；`verify-compare.ts` 真实运行记录随交付。
5. 阶段停在 human 前（verification）。

## 明确不做

- 不做竞品替代映射、不编造竞品数据、不输出兼容结论。
- 不改模板契约与任何模板组件；不改 schema/CMS；不发邮件。

## 真实运行记录 · 2026-12-16

- `npx tsx scripts/verify-compare.ts`：通过。API 对 `F35SQA002G-WWT` 与 `FS35ND04G-S2Y2QWFI000` 返回 200，九字段中出现 `differs` 与 `unknown`；同料号仅有 `match`/`unknown`；未收录料号 404、单料号 400；页面在 1440×1000 与 390×844 均无横向溢出、无浏览器报错，判定、依据、noindex 与禁用词检查均通过。
- 截图：`docs/verification/compare-desktop.png`、`docs/verification/compare-mobile.png`。
- `npm test`：247/247 通过；`npm run typecheck`：通过；`npm run baseline`：基线升至 42 文件 / 265 用例 / 903 断言；`npm run gate`：六项 required 检查全部 PASS。
- 阶段：已完成 `verification`，并于 2026-12-16 由人工确认 `human`；本轮未推送、未碰生产数据。

---

# Datasheet 证据与版本管线（datasheet-evidence-version-pipeline）：证据/校验/版本契约内核

日期：2026-12-15。分支 `feature/cross-reference`；C03 human 门已过。用户"批准继续"启动 C04。逐个 Change 推进，每个到 verification 停下。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 管线规范 | Upload→Quarantine→Security Scan→Fingerprint→Text/Table→AI 抽取→Evidence Binding→Validation→Human Review→Publish→Reprocess；关键字段必须人审；PDF 内容视为不可信数据 | `06_AI_Datasheet/AI_DATASHEET_PIPELINE.md:7-30` |
| 现有上传 | `/api/part-query` 已做 20MB + `%PDF-` 魔数 + 限流 + submissionId 去重；**无解析、无证据、无审核** | `app/api/part-query/route.ts:6-27,60-73` |
| 现有资料 | `Documents`：PDF 上传 `private/documents`、version/releasedAt 必填、distribution(public/request)、changeLog；≤30MB | `collections/assets.ts:18` |
| 离线提取 | `lib/datasheet-specs.ts::extractSpecs` 用 pdftotext -layout，返回 `{value,line}` 出处；`parseDatasheetMeta` 取版本/日期 | `lib/datasheet-specs.ts:357-382`、`lib/foresee-pn.ts:208` |
| 证据状态 | C01 定义 unreviewed / machine_extracted / needs_clarification / reviewed_accepted / reviewed_rejected / superseded | `lib/cross-reference-governance.ts:15-17` |
| 权利边界 | 客户 Datasheet 默认 case-private、不用于训练；权利不明只留链接 | 管线 §5 |
| 禁止项 | 不引入 AI provider、不写文件、不改上传路由、不编造字段值/页码/置信度 | AGENTS §4 / 主提示词 §8/§14 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts` / `collections/**` / `templates/contracts.ts` / 上传路由。新增纯函数 `lib/datasheet-evidence.ts`，消费显式 typed 入参（已抽取的字段 + 页码/段落 + 出处文本 + 方法 + 置信度）。对公共数据结构零改动。

## 本轮定位

C04 交付"证据与版本治理契约"：管线状态机、不可信输入判定（PDF 内指令不执行）、字段证据绑定（值/单位/页/段/原文/方法/模型版本/置信度/审核态）、"Not stated vs Not applicable" 区分、冲突检测、关键字段人审门槛、发布资格、重处理版本链（保留历史）。不做真实 PDF 解析或 AI 抽取——那是后续带 provider 的独立 Change。

## 关键设计决定

1. **状态机**：registered→quarantined→scanned→fingerprinted→extracted→validated→reviewed→published；任一失败/冲突转 needs_clarification，不跳级。
2. **不可信输入**：文本中出现的"ignore previous / system prompt / 忽略以上"等指令片段只作为数据记录，返回 `untrustedInstructionDetected=true` 交人审，绝不执行也不影响字段值。
3. **证据绑定**：每个字段必须含 raw / normalized / unit / page / section / evidenceText / extractionMethod / modelVersion / confidence / reviewStatus；缺任一 → insufficient。
4. **三态区分**：`not_stated`（来源未提）、`not_applicable`（来源明确不适用）、`value`；不可把 not_stated 当 0 或默认值。
5. **人审门槛**：容量/协议/温度/电压/封装/Ball Map/时序必须 reviewed_accepted 才可发布；OCR 来源强制人审。
6. **版本链**：同指纹不同内容 → 新版本且旧版本 retained；不同指纹不共用版本。
7. **不编造**：空输入返回空；不生成页码、置信度或 URL。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/datasheet-evidence.ts`（新） | 状态机、不可信指令检测、证据绑定校验、三态、冲突、人审门槛、发布资格、版本链纯函数 |
| `tests/datasheet-evidence.test.ts`（新） | 断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / 上传路由 / 模板；不碰保护路径；不新增依赖。

## 验收标准

1. 管线状态只能按序推进；冲突/失败转 needs_clarification。
2. PDF 文本内指令片段被标记 untrusted，不进入字段值。
3. 缺证据要素 → insufficient；not_stated 与 not_applicable 区分；同字段多值 → conflict。
4. 关键字段必须 reviewed_accepted；OCR 来源强制人审；未过不得 publishable。
5. 版本链保留历史；同指纹不同内容产生新版本。
6. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 human。

## 明确不做

- 不实现 PDF 解析 / OCR / AI provider / 队列 / 文件写入 / 上传端点改动。
- 不编造字段值、页码、置信度、模型版本或 Datasheet URL。
- 不改 openspec 包、不建 collection / 迁移、不做匹配 / 前台 / FAE 工作流。

---

# 竞品料号目录与导入（competitor-part-catalog-and-import）：来源/去重/版本契约内核

日期：2026-12-15。分支 `feature/cross-reference`；C02 human 门已过。用户"批准继续"启动 C03。按主提示词命名，逐个 Change 推进，每个到 verification 停下。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 竞品目录 collection | `CrossBrandParts`：品牌 select、modelNumber、normalizedKey（`brand:COMPACT`）、category、规格文本、verified / verifiedAt、datasheetUrl / sourceUrl、发布门 = published && verified | `collections/selection.ts:23-79` |
| 竞品品牌枚举 | Samsung / Kioxia / Micron / SK hynix / SanDisk-WD / YMTC / Winbond / Macronix / Other | `collections/selection.ts:8-18` |
| 已有匹配语义 | `vendorOf` 只认 K4E/KLM/H9CC/MT52L/MT62F 前缀；`crossBrandOptions` 更广 | `lib/foresee-pn.ts:69-80` |
| 权利规则 | C01 `canStoreSourceContent` / `canExposeSourcePublicly`：元数据齐全 + rights_basis 允许落库；客户资料默认私有 | `lib/cross-reference-governance.ts:150-162` |
| 禁止项 | 不得未经授权批量抓取竞品站点；不得编造竞品规格 / Datasheet URL；不得自动发布 | 规划 README_CN:5 / 主提示词 §14 |
| 未决 | 竞品资料实际来源与权利依据未提供；schema 决策（CMS vs 独立）仍属 owner 人工门 | C01 design.md:73 |

## 影响面说明（AGENTS §6）

本轮**不改** `payload-types.ts` / `collections/**` / `templates/contracts.ts`。新增纯函数 `lib/competitor-catalog.ts`，消费显式 typed 入参。对公共数据结构零改动；真实竞品记录的入库是后续 owner 授权 + schema 决策后的独立 Change。

## 本轮定位

C03 交付"导入前契约"：来源登记（权利基础/允许用途/访问范围/留存）、逐行校验、规范化键去重、冲突检测、版本记录、数据质量报告、发布资格门。不做真实采集、不写 collection、不生成 Datasheet URL。

## 关键设计决定

1. **权利优先**：来源权利元数据不全 → 该行 `blocked`，不进入待入库集（复用 C01 权利语义，不复制实现）。
2. **去重键一致**：normalizedKey 规则与 `CrossBrandParts.beforeValidate`（`brand:COMPACT`）一致；同键不同规格 → `conflict` 交人工，不静默覆盖。
3. **版本可追溯**：每行带 source / revision / importedAt / rowHash；重复导入同 hash 为 `duplicate`，不同 hash 为 `conflict`。
4. **发布门**：只有 verified + 权利允许 + 关键规格齐全才 `publishable`；与 `collections/selection.ts:32-55` 同语义。
5. **不编造**：空输入返回空报告；不生成料号、规格或 URL。品牌枚举来自真实 collection。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/competitor-catalog.ts`（新） | 来源登记、逐行校验、去重、冲突、版本、质量报告、发布资格纯函数 |
| `tests/competitor-catalog.test.ts`（新） | 上述断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / 模板 / 配置；不碰保护路径；不新增依赖。

## 验收标准

1. 来源权利元数据齐全且允许落库才放行；客户来源默认私有、不得公开。
2. 规范化键与 `CrossBrandParts` 一致；同键不同内容 → conflict，不静默覆盖。
3. 重复导入同 hash → duplicate；不同 hash → conflict。
4. 只有 verified + 权利允许 + 关键规格齐全 → publishable。
5. 空输入 → 空报告，无编造料号/URL。
6. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 human。

## 明确不做

- 不批量抓取竞品网站、不编造规格与 Datasheet URL、不写 collection / 迁移。
- 不自动发布；不改 openspec 包（schema 决策属人工门）。
- 不做匹配引擎 / AI / 前台（后续 Change）。

---

# FORESEE / H-FLASH 产品主数据（foresee-hflash-product-master）：规范化契约内核

日期：2026-12-15。分支 `feature/cross-reference`；C01 已完成含 human 门并提交 `6bcb00a`。用户授权 A 方案：保留 human 门、逐个 Change 推进、每个到 verification 停下。C02 按主提示词命名实施。

## 依据与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 库存品牌数据 | 官方订货码只有 FORESEE 段（FEMDNN/FEMDM/FEMDR/FSEIA/FEMJNM/FEMKNN/FEUDNN/FEUDM/FS35ND/F35/FLXC/FAP）；**无 H-FLASH 产品数据** | `lib/foresee-pn.ts:53-66`、`lib/longsys-spec-catalog.json`（0 处 H-FLASH） |
| 品牌文案 | `lib/page-copy.ts:9` 写作 "H-FLASN"（拼写错），非结构化品牌字段 | `lib/page-copy.ts:9` |
| 现有产品模型 | `Products` 有 modelNumber / series / lifecycle / specificationsConfirmed / isSample / publicationStatus；发布门已要求型号+系列+参数确认 | `collections/index.ts:23`、`payload.config.ts:19` |
| 已有规范化函数 | `normalizePn`（part-registry:34）、`parsePartIdentity`（matching:173）、`isForeseeCode`/`vendorOf`（foresee-pn:77-86）、`isOrderableIdentity`（governance:68） | 均已测试 |
| Schema 开放决策 | `openspec/.../design.md`:73 列出"现有 CMS collection 能否承载规范模型，还是需独立关系 schema"为未决，需 owner 批准 | C01 design.md |
| 硬规则 | 不改 schema / payload-types 不手改 / 不建迁移 / 不虚构产品与 Datasheet URL | AGENTS.md §4 |

## 影响面说明（AGENTS §6：公共数据结构先说明）

本轮**不改** `payload-types.ts`、`collections/**`、`templates/contracts.ts`。新增纯函数模块 `lib/product-master.ts`，只消费显式 typed 入参；不新增运行时依赖。对公共数据结构零改动，后续待 C01 的 schema 开放决策由 owner 拍板后再单独 Change 接入 collection。

## 本轮定位

C02 目标是把 FORESEE / H-FLASH 产品主数据规范化。真实库存只有 FORESEE 且 H-FLASH 无数据，所以本轮不编造 H-FLASH 记录，只交付**与存储无关的规范化契约**：品牌分离（自有品牌 vs 竞品）、精确 PN vs 系列级记录区分、后缀保留、Draft/Sample 不得升级为可推荐 SKU、供货状态独立、关键规格必须有出处。这些是后续把 `Products` / `CrossBrandParts` 映射进规范模型的前置纯函数。

## 关键设计决定

1. **不虚构数据**：H-FLASH 作为品牌枚举存在，但未提供任何产品记录；`normalizeBrand` 仅做字符串归一，不生成料号。
2. **身份分离**：复用 `parsePartIdentity` 的原始码/规范化键/后缀语义；系列级记录（series-level）明确标记为不可订货。
3. **发布资格**：Draft / Sample / 未确认参数 / 系列概览不得进入"可公开推荐"集；与 `Collections.Products` 的发布门同语义（`collections/index.ts:23`）。
4. **供货独立**：供货状态带时间戳与来源，不参与技术判定（与 C01 `isSupplyDimensionIndependent` 一致）。
5. **证据要求**：关键规格缺值或出处缺失 → `insufficient`，不计 Pass（与 C05 `cross-reference-matching.ts` 一致）。
6. **复用不重写**：品牌/系列判定调用 `foresee-pn`、`part-registry`；不复制其前缀表。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/product-master.ts`（新） | 品牌归一、记录分类（exact/series/sample/draft）、可发布判定、规格完整度、供货状态纯函数 |
| `tests/product-master.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调 |

不改 schema / migrations / payload-types / 模板 / CSS / 配置；不碰保护路径；不新增运行时依赖。

## 验收标准

1. FORESEE 码归自有品牌；Samsung/Micron/SK hynix/Kioxia 归竞品；H-FLASH 作为独立品牌，无数据时返回空集而非编造。
2. 精确 PN 保留后缀；系列级/概览记录标 series-level，不可订货。
3. Draft / Sample / 未确认参数不得进入可公开推荐集。
4. 规格缺值或缺出处 → insufficient，不计 Pass。
5. 供货状态独立：变化不改技术结论，且带时间戳与来源。
6. `npm test` / `typecheck` / `gate` 通过；baseline 上调；停在 human。

## 明确不做

- 不建 collection、不写迁移、不改 payload-types、不虚构 H-FLASH 产品或 Datasheet URL。
- 不改 `openspec/` 包（schema 决策属 owner 人工门）。
- 不做匹配/前台/AI/FAE 工作流（后续 C05/C07/C04/C06）。

---

# 跨域与数据治理（cross-reference-domain-and-data-governance）：领域契约内核

日期：2026-12-15。用户导入 `C01-cross-reference-domain-governance-openspec.zip` 到 `openspec/`，选择启动 change 1 实施，并明确**本人批准，按纯契约范围实施**（视为 G5 授权）。本轮只写领域契约纯函数与单测，不改 schema、不迁移 DB、不写 CMS、不做前台。

## 依据与边界（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| OpenSpec 包 | 5 文件已导入 `openspec/`：config.yaml + changes/cross-reference-domain-and-data-governance/{proposal,design,tasks,specs/cross-reference-domain/spec}.md | `find openspec -type f` |
| 实施门 | `tasks.md` 全部未勾选；明确"实施不在本 Change 范围内，直到 Change 被批准且 G1–G5 审批证据记录" | 包内 tasks.md / proposal.md |
| 禁止项 | 不授权数据库迁移、不批量采集竞品数据、不自动发布、不做搜索/匹配/AI/上传/CRM、不做全局 Pin-to-Pin 或兼容百分比 | 包内 Out of Scope / design.md |
| 领域需求 | 精确 PN 身份与后缀保留；字段级证据状态；产品与替代映射分离；数据权利治理；四套独立状态维度；项目限定验证；关键决策可审计 | 包内 spec.md 7 条 Requirement |
| 已存在内核 | `lib/cross-reference-matching.ts`（change 5）已实现证据值类型、候选状态机、项目限定验证；本轮不重复、只补治理侧 | 上一任务交付 |
| 角色 | product_owner / data_owner / fae_owner / security_privacy_owner / product_data_admin / fae_reviewer / sales / customer；职责分离 | design.md §Roles |

## 本轮定位

change 1 的正式交付是 OpenSpec 文档 + 四类 owner 审批（G1–G4）。G1–G4 属人工门，不能由 Agent 代签。在 G5 授权下，本轮把其中**可用纯函数表达、且不触碰 schema/DB 的契约**落成 `lib/cross-reference-governance.ts` + 单测：身份/证据状态/独立状态机/角色权限/审计事件/数据权利。审批证据与文档勾选项仍留在 human 阶段由责任人完成。

## 关键设计决定

1. **纯函数、零运行时依赖**：新文件 `lib/cross-reference-governance.ts`，只消费显式入参；与 `cross-reference-matching.ts` 分职责——前者定义治理契约与状态机，后者做参数门槛判定。
2. **身份契约**：复用 `parsePartIdentity` 的"原始码/规范化键/后缀分离"语义；新增 series-level / 未核验记录不得当作可订货 SKU 的判定。
3. **证据状态**：`unreviewed / machine_extracted / needs_clarification / reviewed_accepted / reviewed_rejected / superseded`；只有 `reviewed_accepted` 计为可用；unknown/conflict 不得计 Pass（与 change 5 一致）。
4. **四套独立状态维度**：产品生命周期、供货状态、映射分类、映射工作流各自独立；供货变化不得改变技术映射结论；withdrawn/revalidation_required 不再展示为 approved，但历史可追溯。
5. **职责分离**：sales 不得审批技术映射；数据录入 admin 不得审批自己的关键证据；FAE 不得授予公开文档权利；customer 仅可访问自己的 case；一人多角色需书面授权且不放宽证据要求。
6. **审计只记元数据**：事件含 actor / effectiveRole / action / entity+version / reason / timestamp / correlationId；payload 不得含密钥或原始客户敏感内容。
7. **数据权利**：source_type / rights_basis / permitted_use / access_scope / retention_policy 齐全才允许存储复用；客户文件默认 case-private；权利不明只留元数据/链接且不公开。

## 影响面

| 文件 | 改什么 |
|---|---|
| `openspec/`（已导入） | 本轮不改包内文档勾选项——那属于审批动作，留 human 阶段 |
| `lib/cross-reference-governance.ts`（新） | 身份/证据/状态/角色/审计/权利纯函数与类型 |
| `tests/cross-reference-governance.test.ts`（新） | 上述契约断言，先失败再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调，不手改 |

不改 schema、`collections/**`、`payload-types.ts`、migrations、模板与 CSS；不新增运行时依赖；不碰 `.env.local` / `.runtime/` / `backups/` / `private/`。

## 验收标准

1. 精确 PN 与后缀分离；series-level / Sample / Draft / 未核验记录不得作为可订货 SKU 或已验证替代。
2. 证据状态机完整；unknown/conflict/machine_extracted 未人审不得计 Pass。
3. 四套状态维度独立：供货变化不改映射结论；withdrawn / revalidation 后不再展示为 approved 且历史保留。
4. 职责分离：sales 不审批映射、admin 不审批自己的证据、FAE 不授予公开文档权利、customer 只见自己 case。
5. 审计事件含必要字段，payload 拒绝密钥/原始敏感内容；关键动作全部可审计。
6. 数据权利元数据齐全才准存储复用；客户文件默认 case-private；权利不明不公开。
7. `npm test` / `npm run typecheck` / `npm run gate` 通过；`npm run baseline` 上调。
8. 阶段停在 human；G1–G4 owner 审批与 tasks.md 勾选项作为人工项列出，不由 Agent 代签。

## 明确不做

- 不改 OpenSpec 包文档、不勾选审批项、不代签 G1–G4。
- 不建 CMS collection、不写迁移、不写生产数据、不做数据库 baseline。
- 不实现搜索/匹配/AI 提取/上传/CRM/前台路由；不引入权重打分或兼容百分比。
- 不删除或弱化已有测试断言；不用 mock 绕过真实逻辑。

---

# 跨品牌替代引擎（cross-reference-matching-engine）：eMMC 确定性规则内核

日期：2026-12-15。用户在多轮确认中选择：导入 `Fundamental_Cross_Reference_Project_Plan_2026-12-15.zip` → 启动某章节实施 → **第 5 项 `cross-reference-matching-engine`** → **本人批准，直接实施**（视为 G5 / human 授权）。本轮只写领域纯函数与单测，不接 CMS、不写数据库、不做前台。

## 依据与依赖现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| 匹配规则 | `MATCHING_RULES.md`：确定性规则优先；先 PN 精确 → 身份 → 品类门 → 字段规范化 → 硬门槛 → 排序 → 证据 → FAE | `docs/Fundamental_Cross_Reference_Project_Plan_2026-12-15/05_Matching_Engine/MATCHING_RULES.md` |
| 候选分类 | 五类：`potential_pin_to_pin_candidate` / `potential_functional_alternative` / `verified_for_specific_project` / `insufficient_data` / `no_verified_match` | 同上 §5 |
| 禁止事项 | 不展示兼容百分比/单一分数；Unknown 不算 Pass；Ball Map 缺失不得标 Pin-to-Pin；后缀不明不得合并；厂商冲突转人工；EOL/NRND 不隐瞒 | 同上 §6-7 |
| 领域边界 | 原始 PN 与规范化键分离；关键属性必须带出处；被验证结论限定到具体项目配置；产品存在不等于存在替代关系 | `10_OpenSpec/initial_change/specs/cross-reference-domain/spec.md` |
| 前置 change 1-4 | **仓库内不存在** `openspec/`、竞品库、产品主数据规范化表、Datasheet 提取表 | `ls openspec` → 无；变更文件清单见 git status |
| 可复用纯函数 | `lib/foresee-pn.ts`（订单码判系列/厂商）、`lib/part-registry.ts::normalizePn`、`lib/datasheet-specs.ts`（字段+出处行） | 已存在，均带单测 |

## 本轮定位

第 5 项 change 在规划里依赖 1-4 的数据基础；这些基础尚未建立。因此本轮**只交付与数据源无关的确定性规则内核**：输入是调用方传入的、已带出处的 typed 规格值，输出是可解释的门槛判定与候选类别。它不读取数据库、不读取 CMS、不猜料号、不编造规格。待 change 1-4 落地后，由适配层把库内记录映射为本模块输入——那是后续 change，不在本轮范围。

## 关键设计决定

1. **纯函数、零依赖**：新文件 `lib/cross-reference-matching.ts`，只消费显式入参；`lib/` 的纯函数配套 `tests/` 断言（AGENTS §3.2）。
2. **值 + 出处成对**：每个规格值含 `raw` / `normalized` / `evidence` / `conflict`。缺出处或 `normalized=null` 判 Unknown；冲突判 conflict；两者都不得计为 Pass。
3. **门槛分层**：品类、容量为 blocking（失败即排除）；接口模式、协议版本、电源、温度、封装、Ball Map、主控要求为 degrading（失败降级为功能候选，Unknown/冲突则 `insufficient_data`）。全部 Pass 才给 `potential_pin_to_pin_candidate`。
4. **Verified 不自动产生**：只有调用方提供完整且限定到 SoC/PCB/固件/温度/测试证据的 `validatedProject`，才输出 `verified_for_specific_project`；相似度、参数相同或单项目通过都不得产出该类别。
5. **排序不打分**：内部排序只列可核验依据与规则版本，不输出兼容百分比或单一分数；客户可见文案固定为五个类别名，不含 "drop-in / 兼容 / 即插即用 / 已验证替代"。
6. **生命周期显式**：EOL / NRND / 供货未知作为结果标志透出，不隐藏、不参与"通过"判定。
7. **不复用选型中心的相似匹配语义**：`lib/part-selection.ts` 的 prefix/close 只用于选型参考，本模块不引用其评分，避免把"前缀相近"误作替代依据。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/cross-reference-matching.ts`（新） | 类别/字段/证据类型；PN 身份解析；容量/温度/电压/接口规范化；硬门槛评估；候选分类；确定性排序；结果汇总 |
| `tests/cross-reference-matching.test.ts`（新） | 上述纯函数断言；先写断言确认失败，再实现 |
| `docs/tasks/TASK.md` | 本节 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调，不手改 |

不改 schema、不动 `collections/**` / `payload-types.ts`、不生成迁移、不改模板与 CSS、不新增运行时依赖、不碰 `.env.local` / `.runtime/` / `backups/` / `private/`。

## 验收标准

1. 跨品类（eMMC vs UFS / SPI NAND）永不产出候选类别。
2. 缺 Ball Map 出处 → 不产出 `potential_pin_to_pin_candidate`。
3. 关键字段 Unknown 或 conflict → `insufficient_data`，不计 Pass、不进入排序通过集。
4. 无精确 PN 或后缀歧义 → 请求 Datasheet / 澄清，不猜 PN、不自动合并后缀。
5. 只有提供完整 project-scoped 验证证据才产出 `verified_for_specific_project`，且结果带作用范围。
6. EOL / NRND / 供货未知在结果中显式标志。
7. 输出文案不含 "drop-in / 即插即用 / 兼容 / 已验证替代 / 兼容百分比"。
8. 排序确定性（同输入同输出）、记录规则版本；仅通过门槛的候选参与排序。
9. `npm test` / `npm run typecheck` / `npm run gate` 通过；`npm run baseline` 上调计数。
10. 阶段推进到 `verification`，停在 `human` 等待人工确认，不自动 approve。

## 明确不做

- 不接 Payload API / 数据库 / 前台路由；不写 CMS 内容；不发邮件。
- 不实现 UFS / LPDDR / eMCP 规则（规划 §4 列为后续类别）。
- 不引入 AI/向量相似度；不做权重打分；不做 CRM/FAE 工单。
- 不删除或弱化已有测试断言；不用 mock 绕过真实逻辑。

---

# llms.txt 分语言：英文默认 + 独立中文出口

日期：2026-12-13。用户在四个选择中确认：**分语言文件**、**英文默认**、**新增 `/llms-en.txt` 与 `/llms-zh.txt` 两个文件**、**只改 llms.txt 链路**。本轮不做越南语，不做多语言路径化。

## 背景与现状（动手前核实）

| 项 | 现状 | 证据 |
|---|---|---|
| `/llms.txt` 语言 | 硬编码中文 | `app/llms.txt/route.ts` 的 `catalogBundle('zh')` / `siteApplications('zh')` / `siteMeta('zh')` / `pageCopy(...,'zh')` |
| 渲染文案 | 分区标题、字段标签、`[已隐去]` 全为中文字面量 | `lib/llms.ts` |
| 站点默认语言 | `cookie \|\| 'en'`，`Accept-Language` 不参与判断 | `lib/locale.ts:74` `resolveSiteLocale` |
| 既有断言 | 5 个单测 + 验证脚本断言中文分区标题 | `tests/llms.test.ts`、`scripts/verify-seo-geo.ts:133` |
| 三语文案齐备度 | `siteMeta` 三语齐备；`pageCopy` 的 `vi` 可选、缺失回退 `en` | `lib/locale.ts`、`lib/page-copy.ts:63` |

## 目标

1. `/llms.txt` 返回英文快照，与站点默认语言一致。
2. 新增 `/llms-en.txt`（英文，与 `/llms.txt` 同内容）与 `/llms-zh.txt`（中文，保留原有快照内容）。
3. 三个出口互相链接，爬虫无需内容协商即可发现全部语言。
4. 原有内容真实性与安全约束不变：过滤 `isSample` / `noIndex`、只输出含真实型号的系列、`request` 类资料不外泄 URL、不出现邮箱与手机号。

## 关键设计决定

1. **纯函数契约不破坏**：`LlmsSnapshot` 新增可选 `locale`，缺省仍为 `'zh'`，因此 `tests/llms.test.ts` 既有 5 个用例的断言全部保留、不改一字；路由必须显式传入 locale。
2. **文案字典放 `lib/llms.ts`**：zh / en 两套标签（分区标题、字段标签、更新时间、系列页、型号计数、使用说明、隐去标记）。不引入新依赖，不改 `templates/contracts.ts`。
3. **取数与渲染分离**：新增 `lib/llms-feed.ts` 承载"按 locale 取数 + 调 `llmsText`"的服务端逻辑（与 `lib/site-data.ts` 同类，非纯函数，不进单测，由验证脚本对本地实例断言）。三个 `route.ts` 各自只调它，避免三份重复取数代码。
4. **英文内容出现在两个 URL 是用户明确选择**：`/llms.txt` 与 `/llms-en.txt` 共用同一渲染路径与同一 locale，不存在第二份文案，因此不会漂移；后续改英文文案只需改字典一处。
5. **验证脚本断言随出口语言更新（契约变更说明）**：`scripts/verify-seo-geo.ts` 第 9 项原本断言 `/llms.txt` 含中文分区标题。默认语言改为英文后，该断言改为英文标题，并**新增** `/llms-zh.txt` 的中文标题断言与 `/llms-en.txt` 的一致性断言。断言总数只增不减，中文覆盖迁移到新出口而非删除。
6. **不动 robots / sitemap**：三个出口都在根路径，已被 robots 的 `allow: '/'` 覆盖；本轮不把 llms.txt 加入 sitemap（范围外）。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/llms.ts` | `LlmsSnapshot` 增加可选 `locale`；zh/en 标签字典；语言互链行；隐去标记按语言 |
| `lib/llms-feed.ts`（新） | 按 locale 取数并渲染，供三个路由共用 |
| `app/llms.txt/route.ts` | 改为 locale `'en'`，调用 llms-feed |
| `app/llms-en.txt/route.ts`（新） | 英文出口 |
| `app/llms-zh.txt/route.ts`（新） | 中文出口 |
| `tests/llms.test.ts` | 只新增用例（英文输出、显式中文、语言互链、英文隐去标记、request 资料不外泄），既有 5 个用例不动 |
| `scripts/verify-seo-geo.ts` | 第 9 项改为英文断言 + 新增两个出口的断言 |
| `spec/test-baseline.json` | 由 `npm run baseline` 上调，不手改 |
| `docs/tasks/TASK.md` | 本节 |

不改 schema、不动 `collections/**`、不动 `payload-types.ts`、不生成迁移、不改模板、不新增运行时依赖。

## 验收标准

1. `/llms.txt` 与 `/llms-en.txt` 返回 200 + `text/plain`，含英文分区标题（Product lines / Applications / Documents / Key pages），两者内容一致。
2. `/llms-zh.txt` 返回 200 + `text/plain`，含原有中文分区标题（`## 产品系列` / `## 应用领域` / `## 技术资料` / `## 主要页面`）。
3. 三个出口都列出另外两个出口的绝对地址（配置 `SITE_URL` 时）。
4. 三个出口都不含邮箱与手机号；`request` 类资料只列标题、不出现私有 URL；示例型号与只含示例数据的系列不出现。
5. `tests/llms.test.ts` 既有 5 个用例断言未被修改或弱化；新增用例通过；`npm run baseline` 计数上调。
6. `npm test`、`npm run typecheck`、`npm run gate` 全部通过。
7. `scripts/verify-seo-geo.ts` 对本地 3100（以 `SITE_URL=https://ic.example.com` 启动）的真实运行记录随交付给出。

## 明确不做

- 不做越南语出口，不补 `pageCopy` 的 vi 文案。
- 不做多语言路径化与 hreflang（84 处 `getServerLocale` 引用，单独一轮）。
- 不改 `/api/open/products.json`、不补其他模板的 FAQPage。
- 不修改 `.env.local`、`.runtime/`、`backups/`、`private/`；不执行迁移；不写业务数据。
- 不删除或弱化已有测试断言；不手改 `public/templates/*/style.css`；不新增运行时依赖。

## 真实运行记录（2026-12-13）

环境：本地 PostgreSQL 17.11（`127.0.0.1:5432`，启动时自动完成 recovery）+ `SITE_URL=https://ic.example.com npx next dev -H 127.0.0.1 -p 3100`。`SITE_URL` 只作为临时环境变量注入，**未写入 `.env.local`**。

`npx tsx scripts/verify-seo-geo.ts` → **15 项全 PASS**：

- `llms.txt`（英文默认）12314 字符、85 条链接，无邮箱与手机号
- `/llms-en.txt` 与 `/llms.txt` **逐字一致**
- `llms-zh.txt`（中文）10251 字符，保留 `## 产品系列` / `## 应用领域` / `## 技术资料` / `## 主要页面`
- 三个出口互相链接（绝对地址），且未出现总览行料号 `FORESEE-EMMC-FAMILY`
- 既有 10 项不受影响：首页 FAQPage 6 条问答、Organization + WebSite、canonical、开放数据 32 个已发布型号、产品页 Product + BreadcrumbList、系列页 CollectionPage + ItemList、sitemap 72 条无重复、文章页 BlogPosting、应用详情 BreadcrumbList、robots `allow /api/open/`；不存在的产品仍 404

英文输出实例：`### Automotive / Industrial Wide-Temperature eMMC (24 models)`，型号行 `Model FEMDME004G-A8A39, Capacity 4GB, Temperature -40°C~105°C, Interface HS400` —— 系列名与参数取自 CMS 英文本地化内容，不是翻译占位。

## 门禁结果

- `npm test`：200 个用例全通过（`llms.test.ts` 由 5 个增至 13 个，既有 5 个用例断言一字未改）
- `npm run typecheck`：无错误
- `npm run baseline`：35 文件 / 用例 204→217 / 断言 634→672
- `npm run gate`：**6 项 required 全 PASS**（tests_pass / typecheck_pass / test_integrity / invariants / template_release / scope）

计数口径说明：`scripts/check-test-integrity.mjs` 用 `\btest\(` 统计用例，会把 `RegExp.prototype.test(...)` 一并计入，因此 `llms.test.ts` 记为 17（13 个 `test()` + 4 处正则 `.test()`）。这是脚本既有口径，本轮未改。基线中 `cloudflare-image-loader.test.ts`、`media-file.test.ts` 的增量属**既有基线落后于已提交代码**，非本轮改动（`git status` 显示只有 `tests/llms.test.ts` 被修改）。

---

# 新模板 kowin：工程导向首页（料号搜索优先）

## 2026-12-04 改版：按 anker.com 首页信息架构重做

用户要求按 anker.com 首页修改。已按其信息架构重排首页（视觉语言仍为浅底 + 深蓝/金属灰，不引入促销、倒计时、价格或生活方式叙事）：

1. 首屏：浅底左文右图，料号搜索胶囊 + RFQ / 技术资料按钮
2. 信任带：四个可核验计数（已发布型号 / 系列 / 应用场景 / 覆盖类目），替代 Anker 的「全球第一」类宣称
3. 主力型号：两栏大卡（真实产品图 + 料号 + 容量/接口/温度/封装胶囊）
4. 类目磁贴：按已发布产品类目聚合，图片取该类目真实素材，无素材时文字占位
5. 旗舰系列：两栏横幅 + Learn More
6. 场景入口：四栏图片卡（CMS 真实应用图）
7. 参数速查表 → 工程支持四入口 → 技术文章 → 询盘 CTA

价格、促销、倒计时、资质与客户一律不出现；未核验内容不写。

---

日期：2026-12-04。用户确认三件事：**新建独立模板 `kowin`**、首屏主入口为**搜索 + RFQ + 系列直达**、文案与数据**全部来自真实 CMS（空态兜底，不编造）**。参考稿为用户上传的 `Fundamental_KOWIN_Style_Interactive_Preview`（分销商风格：芯片照片首屏 + 四大产品族卡片 + 应用场景 + 公司陈述 + 能力 + 洞察 + RFQ），并参考 Anker / UGREEN / Mophie 的**信息层级**（首屏系列收敛、场景入口后置、长期专业身份前置），不移植其消费级视觉语言。

## 目标

1. 新增第五套模板 `templates/kowin`，首页按“工程师/分销商找料号”路径组织：首屏搜索 + RFQ + 系列直达 → 系列索引 → 参数速查表 → 应用场景（克制）→ 工程支持入口 → 技术文章 → 询盘 CTA。
2. 视觉基底保持深蓝 / 金属灰的工程风格，料号、容量、接口、温度、封装一律等宽字体呈现；不引入生活方式 imagery。
3. 不改动现有四套模板的页面与样式；`dark-tech` 仍为当前线上模板，kowin 通过后台「主题配置 → 页面模板」切换。

## 关键设计决定

1. **数据只用已发布内容**：系列索引与参数速查表都从 `Home` 的 `products`（已发布）派生，`catalogMenu.series` 仅用于补系列描述；无数据时显示可操作空态，不写占位型号。
2. **诚实标记**：`isSample` 行显示「示例数据」标记；`specificationsConfirmed !== true` 的字段显示「待确认」而不是留空或猜测。
3. **首屏数字只用可核验计数**（已发布型号数 / 系列数 / 应用场景数），不写年限、认证、客户、业绩。
4. **模板隔离**：kowin 自带 `i18n.tsx`、`Chrome.tsx`、`styles.css` 与全部 `TemplatePages`；不引用其他模板的页面或样式。共享组件（`components/forms/InquiryForm` 等）内部依赖 `templates/dark-tech/i18n` 的上下文，kowin 的 Shell 仅为共享组件提供该上下文（`initialLocale` 来自路由传入的 `locale`），不引用其页面与样式。
5. **样式产物**：只写 `templates/kowin/styles.css`，由 `npm run templates:build` 生成 `public/templates/kowin/style.css`；模板独占图片放 `public/images/kowin/`（`public/templates/` 被 `scripts/check-scope.mjs` 视为构建产物目录，新增非 `style.css` 文件会被判违规）。
6. **不新增运行时依赖**，不改 `templates/contracts.ts`、不改任何 Collection。

## 影响面

| 文件 | 改什么 |
|---|---|
| `templates/kowin/**`（新） | `index.tsx`、`i18n.tsx`、`Chrome.tsx`、`Home.tsx`、`Products/Product/Applications/Application/News/Article/Inquiry/About/Privacy.tsx`、`styles.css` |
| `templates/catalog.ts`、`templates/registry.ts` | 登记 `kowin` 与安全加载器 |
| `scripts/build-templates.mjs` | `TEMPLATE_IDS` 增加 `kowin` |
| `globals/index.ts`、`globals/site-builder.ts` | 模板 select 增加 `kowin` 选项（仅枚举扩展，无新字段、无迁移） |
| `payload-types.ts` | 由 `npm run payload -- generate:types` 生成，不手改 |
| `scripts/check-scope.mjs`、`scripts/check-template-release.mjs`、`scripts/check-invariants.mjs` | 把 `kowin` 纳入既有机械校验（只扩大覆盖，不放宽判据） |
| `public/images/kowin/**`（新） | 模板独占图片（用户上传的芯片首屏与产品照片） |
| `app/(kowin-preview)/layout.tsx`、`app/(kowin-preview)/preview/home-kowin/page.tsx`（新） | 不改数据库的内部预览入口：自带根布局与 kowin 样式，数据与正式首页一致，noindex |
| `scripts/activate-kowin-template.ts`、`scripts/verify-kowin-home.ts`（新） | 本地切换模板与真实浏览器验收 |

## 数据库枚举现状（未执行任何迁移）

`theme_config.active_template`、`site_builder.template` 及其版本表在 Postgres 中是枚举类型，新增 `kowin` 需要 `ALTER TYPE ... ADD VALUE 'kowin'`（三处）。用户 2026-12-04 明确选择**不动数据库**，因此本轮不激活 kowin，改用 `/preview/home-kowin` 预览；正式启用前需先执行 `scripts/backup-db.ps1` 再做上述枚举扩展。

## 验收标准

1. `/preview/home-kowin`（数据库未改，模板未激活时的预览入口）下：首屏含料号搜索表单（`GET /products?q=`）、RFQ 入口（`/inquiry`）与系列直达；系列索引、参数速查表、应用、技术文章均来自 CMS，无数据时显示空态引导。
2. 1440 / 1024 / 390 三档视口无整页横向溢出；首屏图片加载成功；浏览器控制台无报错。
3. 示例数据与未确认参数有明确标记；页面不出现未核验的资质、认证、年限、客户或业绩表述。
4. `npm test`、`npm run typecheck`、`npm run gate` 全部通过；`scripts/verify-kowin-home.ts` 真实运行记录随交付给出。
5. 其余四套模板的关键页面与样式不受影响。

## 明确不做

- 不修改 `.env.local`、`.runtime/`、`backups/`、`private/`；不执行初始迁移；不写业务数据（仅本地切换 `theme-config.activeTemplate` 以便验收）。
- 不删除或弱化已有测试断言；不手改 `public/templates/*/style.css`。
- 不引入新的运行时依赖；不改 `templates/contracts.ts` 与任何 Collection schema。

---

# UI 评审整改：当前界面断点 → 正确性与性能 → 模板发布门禁

日期：2026-11-24。用户确认“按顺序整改”。本轮只修改本地代码与测试，不发布、不切换线上模板、不写业务数据库。

## 目标与顺序

### 第一批：当前界面断点

1. 删除 dark-tech 页脚未接线的订阅邮箱，保留清晰的询盘入口。
2. 接通搭建器 `dataSourceCollection`；`showCompany`、`showApplication`、`showEstimatedVolume` 必须真实控制前台表单。公司名与应用领域在关闭时允许不提交，服务端校验、Collection 与生成类型同步调整；采购规模并入需求正文，不新增业务字段。
3. 自定义后台在窄屏使用可收起导航，搭建器改为单栏/分区布局，保存与发布始终可达。
4. SelectionCenter 弹窗补齐初始焦点、Tab/Shift+Tab 循环、关闭后焦点恢复、背景 inert 与滚动恢复。
5. 增加根级 404，未匹配路由显示品牌化恢复入口。

### 第二批：正确性与性能

1. 跨系列参数对比按所选系列列定义取并集。
2. 目录增加移动端吸顶工具和分页/虚拟化；资料页保持现有内容结构，不引入假数据。
3. iframe 增加最小 sandbox，`postMessage` 与接收端校验 origin/source。
4. 后台补齐集合入口和手风琴 ARIA。
5. Hero 使用响应式优化图片，页脚视频进入视口后再加载。

### 第三批：模板发布门禁

1. chip-atlas 删除假二维码；未知类目不得回退 eMMC 参数/图片；无证据通用主张不得对所有型号展示。
2. leadForm 使用显式隐私同意，不固定 `consent: true`。
3. 修复 Cookie 政策兜底的客户端边界；四套模板关键路径纳入同一验证。
4. 清理 default/minimal 对外占位文案；增加模板关键路径与搭建器字段消费检查。

## 影响面

- 前台：`templates/dark-tech/{Chrome,Home,SelectionCenter,Hero,Catalog}.tsx`、相关模板 CSS、根级 not-found。
- 后台：`components/admin/**`、`components/admin/visual-builder/**`。
- 领域逻辑与契约：`lib/builder.ts`、`lib/lead.ts`、`lib/product-catalog.ts`、`templates/contracts.ts`（仅在确有需要时）。
- Schema：`globals/site-builder.ts`、`collections/index.ts`、`payload-types.ts`、import map；按项目流程生成，不手改生成物。
- 其他模板：`templates/chip-atlas/**`、`templates/default/**`、`templates/minimal/**`、`app/(frontend)/cookie-policy/page.tsx`。
- 测试与验证：`tests/**`、`scripts/verify-ui-remediation.ts`、模板构建产物。

## 验收标准

1. 页脚没有不可提交的邮箱框；询盘链接清晰可达。
2. 搭建器每个已展示控件都有前台消费者；关闭公司/应用后表单仍能通过服务端校验，提交内容真实。
3. 390px 视口下自定义后台主区不被 244px 侧栏挤占，搭建器保存/发布按钮在视口内且可操作。
4. 弹窗打开焦点进入内部；Tab/Shift+Tab 不离开；Escape/关闭后焦点回触发按钮；背景不可交互；滚动状态恢复。
5. 未匹配 URL 返回 404 且有导航/恢复入口。
6. 跨系列对比不丢字段；桌面与手机目录无整页横向溢出。
7. iframe 不接受跨源伪造选择消息；后台导航状态可被辅助技术识别。
8. Hero 移动端不下载桌面原图；页脚视频离屏不自动预载。
9. chip-atlas 不展示假二维码、错误类目参数和无证据统一主张；leadForm 未同意不能提交。
10. `npm test`、`npm run typecheck`、`npm run gate` 通过；真实浏览器验证覆盖桌面与手机；human 阶段保留人工确认。

## 明确不做

- 不发布、不切换模板、不修改 `.env.local`、不执行初始迁移、不写业务数据。
- 不删除或弱化已有测试断言；不手改 `public/templates/*/style.css`。

---

# 上一任务记录：SEO / GEO 增量优化

日期：2026-10-26。范围由用户在两项选择中确认：**只做第一批增量，不碰多语言路径化**；站点尚未上线，`SITE_URL` 本地为空属设计如此。

## 审计结论（动手前的现状）

| 项 | 现状 | 缺口 |
|---|---|---|
| 结构化数据 | 只有全站 Organization + WebSite（`app/(frontend)/layout.tsx`）与产品详情 Product（`lib/seo.ts:11`） | 无 BreadcrumbList、BlogPosting、系列 ItemList、首页 FAQPage |
| sitemap | `app/sitemap.ts` 输出 8 个静态页 + products + applications + posts | 缺 `/products/series/*`、`/products/catalog`、`/products/selection`、`/documents` |
| GEO 入口 | 无 | 无 `/llms.txt`，无机器可读的公开数据出口 |
| robots | `disallow: ['/admin','/api/','/preview/']` | `/api/open/` 会被一并挡掉，需显式放行 |
| 已正确、不动 | 逐页 canonical、空数据 404+noindex、示例数据 noindex、`/search` noindex、未配 SITE_URL 整站禁抓 | — |

**本次明确不做**：多语言路径化与 hreflang（24 个文件，单独一轮）；性能与缓存；站外实体与内容生产。

## 关键设计决定

1. **schema 构建器全部是纯函数，显式接收 `base`（站点源站）**，不读环境变量，便于单测；调用方在 `publicOrigin()` 为空（本地未配 SITE_URL）时不渲染，避免输出假 URL。
2. **FAQPage 的知识留在模板里**：问答文案在 `templates/dark-tech/faq-copy.ts`，由同目录 `FaqSection` 自己渲染 JSON-LD；`lib/seo.ts` 只提供通用 `faqPageSchema(items)`。不把模板文案搬进 `lib/`，也不改 `templates/contracts.ts`。
3. **sitemap 与 llms.txt 抽出纯函数**（`lib/sitemap-entries.ts`、`lib/llms.ts`），路由只负责取数；排除规则（草稿 / 示例数据 / noIndex）在纯函数里，可被单测锁住。
4. **开放数据只读公开字段**：`/api/open/products.json` 仅输出已发布、非示例、非 noIndex 的型号；不含 id、联系方式、内部状态、价格、私有资料链接。robots 显式 `allow: '/api/open/'`。
5. **不新增运行时依赖**。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/seo.ts` | 新增 `breadcrumbSchema` / `articleSchema` / `itemListSchema` / `faqPageSchema` |
| `lib/page-copy.ts` | 新增 `breadcrumbLabels(locale)`（首页/产品/应用/资讯四档文案） |
| `lib/sitemap-entries.ts`（新） | 纯函数：输入源站与四类数据，输出 sitemap 条目（含排除规则与去重） |
| `lib/llms.ts`（新） | 纯函数：把站点快照渲染成 llms.txt 文本 |
| `lib/open-data.ts`（新） | 纯函数：产品 → 开放数据记录；目录过滤与投影 |
| `app/sitemap.ts` | 改为取数 + 调纯函数 |
| `app/llms.txt/route.ts`（新） | 动态生成 `/llms.txt`（text/plain） |
| `app/api/open/products.json/route.ts`（新） | 公开产品 JSON（CORS `*`，只读） |
| `app/robots.ts` | `allow` 加入 `/api/open/` |
| `app/(frontend)/products/[slug]/page.tsx` | Product + BreadcrumbList |
| `app/(frontend)/products/series/[slug]/page.tsx` | CollectionPage + ItemList + BreadcrumbList |
| `app/(frontend)/applications/[slug]/page.tsx` | BreadcrumbList |
| `app/(frontend)/blog/[slug]/page.tsx` | BlogPosting + BreadcrumbList（复用现有 `crumbs`） |
| `templates/dark-tech/faq-copy.ts` | 新增纯函数 `faqSchemaItems(copy)`：文本块拍平成 Question/Answer |
| `templates/dark-tech/FaqSection.tsx` | 渲染 FAQPage JSON-LD（服务端 SSR 输出） |
| `tests/seo-schema.test.ts`、`tests/sitemap-entries.test.ts`、`tests/llms.test.ts`、`tests/open-data.test.ts`（新） | 纯函数断言 |
| `scripts/verify-seo-geo.ts`（新） | 对本地 3100 实例的真实运行断言 |

不改 schema、不动 `payload-types.ts`、不动 `collections/**`、不生成迁移。

## 验收标准

1. 首页 HTML 含 `FAQPage`，产品详情含 `Product` + `BreadcrumbList`，系列页含 `CollectionPage` + `ItemList`，博客详情含 `BlogPosting` + `BreadcrumbList`；本地无 SITE_URL 时不输出任何指向假域名的 schema。
2. sitemap 条目包含 `/products/series/*`、`/products/catalog`、`/products/selection`、`/documents`；示例数据与 noIndex 型号、示例文章不出现；同一 URL 不重复。
3. `/llms.txt` 返回 200 + `text/plain`，含站点摘要、品类、系列、应用、资料与主要页面清单，**不含邮箱/电话**。
4. `/api/open/products.json` 返回 200 + `application/json`，只含已发布、非示例型号，字段白名单内，无内部字段。
5. `robots.txt` 的 `allow` 覆盖 `/api/open/`，其余 `/api/` 仍禁止。
6. `npm test` 通过；`npm run typecheck` 无错误；`npm run gate` 全绿（模板构建产物为已知项时按既有说明处理）。
7. `scripts/verify-seo-geo.ts` 的真实运行记录随交付给出。

## 真实运行记录（2026-10-26）

`npx tsx scripts/verify-seo-geo.ts`（本地 `127.0.0.1:3100`，实例以 `SITE_URL=https://ic.example.com` 启动以便输出绝对地址，验证后已恢复为空）→ **12 项全 PASS**：

- 首页 FAQPage 6 条问答；Organization + WebSite 仍在；canonical 指向源站根路径
- 开放数据 32 个已发布型号，仅公开字段、CORS `*`
- 产品页 Product + BreadcrumbList（4 层）+ canonical；系列页 CollectionPage + ItemList（4 个型号）+ 面包屑
- sitemap 64 条，含系列页 / 选型表 / 选型中心 / 资料下载，无重复
- 文章页 BlogPosting + 面包屑；应用详情 BreadcrumbList
- robots：`Allow: /api/open/`，其余 `/api/` 仍禁止
- llms.txt 10089 字符、82 条链接，无邮箱与手机号
- 不存在的产品仍 404

跑验证时发现的数据事实（已按规则处理，未改数据）：

1. **消费级 eMMC 系列（id=1）下 8 个型号全是 `isSample=true`**，另有 1 条 `recordType=overview` 的总览行（`modelNumber=FORESEE-EMMC-FAMILY`，不是可订料号）。
   → 该系列页不进 sitemap；llms.txt 不列该系列；开放数据排除总览行。
   结果：sitemap 系列页 8 → 3，开放数据 34 → 32。剩下 3 个系列（车规/工业 eMMC 24、车规 UFS 4、SPI NAND 4）都有真实型号。
2. `productSchema` 仍保留原有的 `https://www.ic-storage.com` 兜底，本次未改；新增的四个构建器在无 `SITE_URL` 时直接不渲染，不输出假域名。

## 门禁结果

`npm run test` 148 用例全通过；`npm run typecheck` 无错误；`npm run baseline` 已上调至 28 文件 / 160 用例 / 496 断言。

`npm run gate` 5 项 required 中 4 项通过，`scope` 仍红在 `public/templates/*/style.css`：四个文件的 md5 在 `templates:build` 前后一致（已验证），属既有构建产物误报——根因是同期另一会话改了 `templates/dark-tech/styles.css` 等源文件且尚未提交，不是本次改动引入，也没有手改产物。

