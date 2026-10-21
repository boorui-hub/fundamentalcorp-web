# INVARIANTS — 不可协商的架构不变量

> 本文件由 `scripts/check-invariants.mjs` 机械校验的部分已在下方标注 `[自动]`。
> 标注 `[人工]` 的条目无法静态判定，由人工门禁负责，不要假装已被自动覆盖。

## 一、数据与权限

1. `[自动]` 所有 Collection 必须显式定义 `access`（支持 `access:{...}` 与 `access,` 两种写法）。
2. `[人工]` 角色与团队隔离逻辑只允许出现在 `lib/access.ts`，组件内不得重复实现。
3. `[人工]` `leads` 的公开写入只能经 `/api/lead`，服务端必须剥离 `status`、`bantScore`、`stageHistory` 等内部字段。
4. `[人工]` IP 只采信配置了 `TRUST_PROXY_IP_HEADER` 的入口代理写入的头；未配置时不得采信任何客户端提供的转发头。

## 二、前台与数据访问

5. `[自动]` `app/(frontend)/` 下的任何文件不得直接引用数据库驱动（`pg`、`@payloadcms/db-postgres`），一律经 Payload API。
6. `[人工]` 公开 REST 接口不得暴露 `leads` 的读/写/删。

## 三、内容真实性

7. `[人工]` `products.isSample` 为示例数据；正式发布前必须具备 `modelNumber`、`series`、`specificationsConfirmed`、`capacity`、`interface`、`temperature`、`package`。
8. `[人工]` 不得编造资质、业绩、认证、客户 Logo，或引用不存在的图片资源。

## 四、构建产物边界

9. `[自动]` 四套模板必须各自存在源样式 `templates/<id>/styles.css`；样式改动只允许改源文件。
10. `[自动]` `public/templates/*/style.css` 是 `npm run templates:build` 的产物，不得手工编辑。
11. `[人工]` `payload-types.ts` 只能由 `npm run payload -- generate:types` 生成。

## 五、验证脚本安全

12. `[自动]` 所有 `scripts/verify-*` 若访问数据库，必须带本地实例断言（`127.0.0.1` / `localhost` 或等价中文声明），否则视为可能误伤生产库。
13. `[人工]` 验证脚本只允许操作本地测试实例，且应能清理自身创建的数据。

## 六、数据库迁移

14. `[人工]` 现有开发库由 `push` 建立，**不得直接运行初始迁移**；迁移既有实例须走 `scripts/baseline-migration.ps1`。
15. `[人工]` 任何迁移前必须先执行 `scripts/backup-db.ps1` 并确认归档可用。

## 七、测试完整性

16. `[自动]` 测试文件数、用例数、断言数不得低于 `spec/test-baseline.json` 记录；不得出现 `skip` / `only`。
17. `[人工]` 断言需要变更时，必须能说明契约变化的理由，不得以让测试变绿为目的。