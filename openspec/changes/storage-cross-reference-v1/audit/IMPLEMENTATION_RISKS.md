# IMPLEMENTATION_RISKS — Storage Cross-Reference V1

## 1. 阻塞正式发布的合规与数据风险

| 风险 | 影响 | 当前缓解 | 关闭条件 |
|---|---|---|---|
| 种子来源授权未确认（全部 `public_reference_only_reuse_rights_not_confirmed`） | 不能公开陈列竞品参数/来源 | 全部 `draft + rightsStatus=pending`，公开访问门过滤 | Owner 确认授权与允许用途；必要时改为 `approved + public_display` |
| Seed 未核对（279 条字段证据全部 `pending_owner_review`） | 参数可能错误或过期 | 全部 `verificationStatus=unverified`，不发布 | Owner 逐条或抽样核对来源与参数 |
| 生命周期未核实：Samsung 2013（11 条）、SK hynix 2020（5 条）、Micron SPI NAND Contact Sales（1 条） | 可能把历史/停售型号误当现役 | 标记 `historical` / `verify_lifecycle` / `lifecycle=unknown` / `eol` | 获取当前生命周期证据并记录 `lifecycleSource` |
| 缺失关键参数（Micron 电压/接口/性能、Samsung 电压/温度等） | 对比结果大量 `unknown` | 缺失即 unknown，不推断不补默认值 | 补充 MPN-specific Datasheet 与字段证据 |
| Samsung/SK hynix SPI NAND 无精确 MPN | SPI NAND 仅 Micron 1 条竞品，覆盖不足 | 不创建无来源记录 | 找到官方料号与 Datasheet |
| UFS 声称 5 个实为 4 个可订货型号 + 1 条 overview | 范围沟通偏差 | 报告差异，公开仍关闭 UFS | Owner 确认 UFS 第二阶段范围与补充竞品证据 |

## 2. 工程与流程风险

- **CSV 导入为脚本级流水线**：当前支持模板、解析、按行号/字段校验、服务端 dry-run 预览、幂等 commit、公式注入前缀拒绝；尚未实现后台 UI 上传/审核页面，需 Owner 通过 CMS 现有后台完成审核与发布。
- **字段扩展已落模型**：eMMC/SPI NAND 细分字段已加入 `competitor-parts` 与 `products`（可选文本字段），但存量自有产品在这些字段上均为空，比较时会显示 `unknown`；不得用推断值填满。
- **发布权限由 CMS 角色体系提供**：`contentAccess`/`admin` 复用 `lib/access.ts`；本项目当前没有专门为 Owner 新建账号或独立发布按钮，需按现有 CMS 角色流程确认发布操作人。
- **本地验证依赖本地实例**：`verify-alternatives.ts` 与导入脚本均强制断言本地数据库与本地 3100；测试夹具自清理；正式发布前需在目标环境补部署构建与迁移验证。
- **规则变更历史**：本次未引入数字匹配分数/百分比；采用既有三态对比 + 定性摘要 + 审核状态，与主提示词中的 matching_score 存在口径差异，已按用户 2026-12-16 决策保留“不显示分数”。
- **保护边界**：未修改 `.env.local`、`templates/**`、`public/templates/**`、现有 `cross-brand-parts`；未执行生产数据库写入/迁移或远端推送。
