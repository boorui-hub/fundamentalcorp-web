# 前端模板维护

## 边界

- `lib/site-data.ts` 读取同一套 CMS 数据；路由负责查询条件、404 和数据加载。
- `templates/contracts.ts` 是展示接口（contractVersion 1）。模板只接收数据，不导入 CMS 客户端、Collection、迁移、备份脚本或管理后台。
- 每个模板有自己的页面、Chrome、样式和版本。`default` 保留经典品牌页面，`minimal` 是独立的简洁产品模板。两个模板不互相引用。
- `components/forms/InquiryForm.tsx`、`app/api/lead`、访问统计、3D 加载器属于公共能力。更新模板不得复制或改写提交、评分、权限规则。
- 模板图片等独占资源放入 `public/templates/<id>/`。现有 `/images/chip.png`、模型和 CMS 媒体属于共享资源，更新模板不得删除它们。

## 切换

后台「主题配置 → 页面模板」选择并保存，刷新官网。只更新 `theme-config.activeTemplate`，不会重建表、重新 seed、改写产品/新闻/询盘或更换上传目录。保留的未安装选项及未知值回退到 default；不通过用户输入拼接加载路径。

## 更新已有模板

1. 只修改对应目录中的页面/Chrome/styles.css，保留 props 接口与公共业务组件。
2. 更新该模板 `index.tsx` 的 version、stylesheet 版本参数，以及 catalog.ts 中的版本。保留旧版本源码/发布包以便回滚。
3. `npm run templates:build` 独立生成 public/templates 下的 CSS；`npm run build` 和 `npm run dev` 会自动先生成。不要直接编辑生成的 style.css。
4. 运行类型检查与模板隔离检查，再在本地生产实例运行 `scripts/verify-templates.ts`。
5. 回滚使用旧模板代码/构建，或在后台切回 default。模板发布不执行数据导入或数据库迁移。

## 添加模板

新建目录，实现 Shell 和全部 TemplatePages 接口；登记 catalog.ts、registry.ts、build-templates.mjs。新模板 ID 若超出现有 Payload select 枚举，必须单独审查 schema 迁移并生成 types，不能当作普通 UI 更新部署。模板代码是受信任的项目源码，不支持用户上传可执行模板包。

## 样式隔离

官网 HTML 只链接当前模板的一份 CSS，后台不加载模板 CSS。模板的 style.css 独立编译、独立路径和版本参数；minimal 样式是独立快照，修改 default 的样式不会传递给 minimal。品牌颜色和字体来自站点主题配置，作为运行时变量共享。默认模板的 3D 配置不影响简洁模板的静态首页。

## 智能科技模板（2026-09-21）
新增 dark-tech 独立模板，参考中科创达首页视觉结构。设计与验收记录：docs/design-thundersoft-v2.md。旧 default/minimal 保留，在后台主题配置中选择即可恢复。旧页面备份：backups/ui-before-thundersoft。

## UI/UX Pro Max 改版（2026-09-26）

dark-tech 当前版本 3.0.0，规范见 `docs/design-uiux-pro-max.md`。独立基础样式 `styles.css` 和业务页面样式 `industry.css` 共同编译；不要修改生成文件。`Technology.tsx` 为本模板的滚动/按钮拆解交互，共享 ChipHero 与原 GLB。

改版前源码保存在 `backups/ui-before-uiux-pro-max-20260926`。生产构建后运行 `$env:NODE_ENV='production'; npx tsx scripts/verify-uiux.ts` 验证本地 3100 实例：页面、响应式、菜单、搜索、产品筛选/对比、3D、真实询盘、评分与后台权限/阶段更新。脚本只创建临时账号与询盘，并在 finally 中删除测试记录；不对生产数据库执行。结果与截图位于 `docs/verification/uiux-pro-max`。
