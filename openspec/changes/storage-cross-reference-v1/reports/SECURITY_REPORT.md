# SECURITY_REPORT — Storage Cross-Reference V1

## 1. 权限与数据隔离

- 三个新 Collection 均显式定义 `access`，角色逻辑复用 `lib/access.ts`（`contentAccess`、`admin`），未在组件重复实现。
- 公开读取过滤条件：
  - 竞品：`published` + `verificationStatus=source_checked` + `rightsStatus=approved` + `permittedUse` 含 `public_display` + `verifiedBy/verifiedAt/publishedBy/publishedAt` 非空 + 公开品类（eMMC/SPI NAND）；
  - 候选：`published` + `reviewStatus!=rejected` + 双方满足公开条件；
  - 市场信号：`rightsStatus=approved` + 含 `public_display`。
- 发布 hook 强制来源/Owner/授权/品类条件，历史资料不得标记 active；UFS 不能发布公开竞品或公开候选。
- 服务端读取层显式 `overrideAccess: false`，并且纯函数入口二次过滤；未在客户端或页面直连数据库。
- 公开 API/页面只返回已过滤数据；验收脚本断言草稿查询 404、被拒/未发布不展示、UFS 过滤。

## 2. 脚本与导入安全

- 工作簿导入脚本与 CSV 导入脚本强制断言本地数据库主机（`127.0.0.1`/`localhost`/`::1`），拒绝非本地实例。
- 默认 dry-run；`--apply` 只创建 `draft`，不自动发布。
- 替换旧草稿批次前校验：仅允许 `draft + unverified + pending` 且未被候选关系引用，否则拒绝删除。
- CSV 解析拒绝公式注入前缀（`= + @ Tab CR`）行，错误带行号/字段；模板仅表头、不填充虚构数据。
- 未实现未授权爬虫；未接入 Nexar/Octopart、Mouser、DigiKey；未引入新运行时依赖。
- 工作簿校验包含来源 URL http(s)、品牌/品类/生命周期/权限枚举、字段证据绑定、参数键白名单、Coverage 数量一致性检查。

## 3. 数据与配置边界

- 未修改/提交 `.env.local`、`.runtime/`、`backups/`、`private/` 的内容（仅按 README 启动本地 PostgreSQL 进程）。
- 未执行 `rm -rf`、生产数据库写入/迁移、远端推送。
- 来源授权状态全部保留 `pending`；未伪造 `verifiedBy/verifiedAt/publishedBy/publishedAt`。
- 竞品 Datasheet 原文件未复制进公开 `documents`。

## 4. 验证覆盖

- 单元测试覆盖来源追踪、发布门、拒绝发布条件、UFS 隔离、未知值不计通过、禁用词、i18n 回退、CSV 注入前缀与重复料号。
- 本地验收覆盖草稿/未收录/空查询隔离、测试夹具清理。
- 权限角色（普通用户/非 Owner 发布）依赖现有 CMS 角色体系与 hook；未在本次另行创建 Owner 账号，属于上线前人工确认项。
