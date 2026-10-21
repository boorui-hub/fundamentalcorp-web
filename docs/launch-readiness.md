# 本地交付核查 — 2026-09-26

## 产品范围
当前交付为 IC 单站的“产品与素材 → SEO → 预览发布 → 询盘 → 销售跟进”工作台。借鉴 Shopify 商户端的管理与发布流程；不将本项目表述为完整 Shopify 替代品，不引入多租户、购物车、支付或物流。按用户要求先本地验收，公网部署另行决定。

## 已完成
- 产品主图、独立搜索标题与描述、草稿/发布/下架、保存后登录预览；旧产品保留公开状态。
- 服务端草稿访问控制、canonical、Product JSON-LD、安全转义、sitemap、robots。示例和 noindex 产品不进站点地图。
- 真实询盘、重复提交防护、评分、负责人分配、备注、七阶段流转及历史记录。
- 注册审核与权限边界、访客记录、访问统计、响应式看板。
- 3D 旋转/滚动拆解、三个模板和旧页面备份保留。
- 本地默认管理员登录已启用，专用随机凭据只在 .env.local。只允许本机 3100 同源请求；SITE_URL 配置后关闭。普通登录 /admin/login?manual=1。

## 当前验证
- 生产构建通过，24 项单元测试通过。
- 默认登录浏览器验收：成功进入业务概览，HttpOnly 会话有效，普通登录保留，跨域及非本机转发被拒绝。
- 完整 verify-site.ts 已更新旧列表/侧栏断言后通过：询盘入库、并发去重、权限、访问统计超过 500 条、销售阶段、内容 CRUD、图片、主题与响应式。
- 依赖 pg 输出非阻断的并发 query 弃用提示，当前 PostgreSQL 驱动执行与数据断言均通过；未擅自升级依赖。

## 本地入口与使用
- 官网 http://127.0.0.1:3100/
- 测试后台 http://127.0.0.1:3100/admin/login
- 切换账号 http://127.0.0.1:3100/admin/login?manual=1
- 不将测试服务通过隧道公开；正式环境不带 LOCAL_TEST_* 配置和测试账号。

## 明确限制与上线前事项
- 预览是保存后的内容；没有并行版本化草稿及自动 URL 重定向。
- 未配置 SITE_URL 时禁止抓取，sitemap 为空。实际 Google 收录需公网部署与 Search Console 验证，不能在本地宣称完成。
- 正式产品参数、企业联系方式、隐私文案由企业确认。数据库迁移、备份恢复、域名 HTTPS 和持久媒体存储按实际部署目标再验收。
- 当前限流为单实例内存实现；多实例部署需要共享限流存储。

## 参考
https://help.shopify.com/en/manual/promoting-marketing/seo/find-site-map
https://help.shopify.com/en/manual/promoting-marketing/seo/seo-overview
https://help.shopify.com/en/manual/your-account/users/roles

补充验收：verify-auth、verify-publishing、verify-overview-board 与 verify-tech-3d 全部通过；覆盖普通账号审核、产品发布、看板拖拽/失败恢复、桌面与手机 3D 开关和减少动态降级。

## 渠道归因补全（2026-09-26）
- 新访问区分自然搜索、付费搜索、自然社交、付费社交、其他付费、外部推荐、邮件、其他推广及直接／未知；分别展示平台、媒介、活动、落地页和判断依据。
- 访客页面支持渠道与平台筛选，业务概览增加流量类型分布；询盘保留会话来源。会话按 30 分钟不活跃过期，新带标签入口覆盖来源。
- verify-attribution.ts 浏览器验收通过：Google 自然搜索、LinkedIn 社交、UTM 广告、点击标记、直接访问、跨页面来源保留、新活动覆盖、会话过期、真实询盘入库、后台筛选及手机布局。测试数据已清理。
- 历史缺少来源的记录不补造；来源判断依赖浏览器来源页或入口参数，不能替代广告平台费用及转化核对。
- 数据库变更前已备份，新增字段迁移已登记，本地开发数据库已应用。截图见 docs/verification/attribution-visitors-desktop.png 和 attribution-visitors-mobile.png。
