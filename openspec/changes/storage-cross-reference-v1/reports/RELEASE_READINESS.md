# RELEASE_READINESS — Storage Cross-Reference V1

## 1. 当前状态

- 开发实现、单元测试、类型检查、本地端到端验收、生产构建均已通过。
- 本地草稿库已导入 23 条真实来源元数据的竞品种子（全部 `draft + unverified + rightsStatus=pending`），公开搜索不可见。
- OpenSpec 变更 `storage-cross-reference-v1` 处于阶段门禁 `verification`；`human` 门未确认，未执行 commit / push / archive。
- 正式发布授权：**不批准**（Owner 尚未核对数据来源、参数、生命周期与授权）。

## 2. 是否具备正式发布条件

**否。** 主要阻塞项：

1. 23 条竞品记录的来源授权均为“公开参考、复用权利未确认”，`rightsStatus` 仍为 `pending`，不能公开显示；
2. 279 条字段证据均为 `pending_owner_review`，`verificationStatus` 仍为 `unverified`；Owner 尚未逐条/抽样核对；
3. 生命周期证据不足：Samsung 2013 历史手册 11 条、SK hynix 2020 目录 5 条、Micron SPI NAND Contact Sales 1 条；
4. 竞品 Datasheet 文件/哈希与 MPN-specific 完整参数缺失，扩展字段大量为空；
5. Samsung / SK hynix SPI NAND 无精确 MPN，品类覆盖不完整；
6. UFS 实际可订货型号为 4 个（另有 1 条 overview），需 Owner 确认第二阶段范围；
7. 后台 UI 级导入审核页面尚未实现（当前为脚本级流水线 + CMS 后台人工审核发布）；
8. Owner CMS 账号/发布操作流程未确认；生产迁移、回滚与部署环境验证未执行。

## 3. 转为正式发布前需要完成

- Owner 确认来源授权与允许用途，必要时在 CMS 将 `rightsStatus` 改为 `approved`、补充 `public_display`；
- Owner 核对参数与生命周期，填写 `verifiedBy/verifiedAt/publishedBy/publishedAt` 并逐条发布；
- 建立候选关系并完成参数比对与审核；保持“候选匹配 ≠ 参数已验证 ≠ 可直接替代”提示；
- 完成数据来源与匹配质量验收，满足 `spec/INVARIANTS.md` 人工不变量；
- 通过 `human` 门批准后提交，再按发布流程部署；生产迁移使用既有迁移流程，不直接 push。
