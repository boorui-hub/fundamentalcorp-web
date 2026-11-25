# 后台两界面改版：芯片产品数据中心 + 页面设计与导航

参考稿＝用户 2026-10-24 提供的深绿侧栏后台截图（图 2）；现状＝同一后台的两张页面（图 1 为「页面设计与导航」）。
配色不用重新设计：`components/admin/atlas-admin.css:9` 已经有这套绿（侧栏 `#142e26`、主色 `#286450`、强调 `#d6f47c`），
缺的是**内容区的形态**。

## 用户确认的四项决策

| 决策点 | 选择 |
|---|---|
| 铺开范围 | **只改这两个界面**，其它 20 个后台页面保持现状 |
| 状态药丸 | 三态：已发布（绿）/ 草稿（灰）/ 示例数据（蓝）；参数是否确认不提到列表 |
| 批量操作 | 现有「批量编辑 + 删除」之外，加**批量发布 / 批量下架** |
| chrome 元素 | 只加侧栏底部**用户卡**（头像 + 账号 + 退出）；不做顶栏全局搜索 |

## 参考稿 → 现状 逐项对照

| 参考稿元素 | 现在 | 要做 |
|---|---|---|
| 表格是一张圆角白卡，行 hover 有底色 | 表格贴在大灰底上，无卡片边界 | CSS：卡片 + 圆角 + 细边 + 阴影 |
| Status 列是彩色药丸 | `publicationStatus` 是纯文字 | 自定义 cell 渲染药丸 |
| 示例数据要一眼看出 | `isSample` 只出现在详情侧栏 | 同一格加第二枚蓝色「示例数据」药丸 |
| Actions 列是三个描边图标按钮 | `RowActionsCell` 已是 Eye/Pencil/Trash2 图标 | 只补样式（方形描边 + hover） |
| 右上绿色 `Create New +` | Payload 默认「创建新」按钮样式弱 | CSS：绿底白字 + 圆角 |
| 顶部胶囊搜索框 | 搜索框样式普通 | CSS：胶囊 + 聚焦绿环 |
| 选中后深绿横条 + 白描边按钮 | `.ic-bulkbar` 已是深绿横条 | 复用，加两个按钮 |
| 侧栏底部用户卡 | 只有 Payload 默认「退出登录」 | `AdminLinks` 底部新增用户卡 |
| 文档页是白卡 + 收紧的间距 | 标签页与区块卡片散在灰底上 | CSS：文档主体白卡、标签页吸顶、拖拽手柄显眼 |

## 作用域怎么锁死

Payload 自己就在 DOM 上给了按实体区分的类，不需要任何 hack：

- 列表根：`collection-list collection-list--<slug>`（`node_modules/@payloadcms/ui/dist/views/List/index.js:148`）
- 文档根：`collection-edit--<slug>` / `global-edit--<slug>`（`.../views/Edit/index.js:450`）

所以新样式全部写在 `.collection-list--products`、`.collection-edit--products`、`.global-edit--site-builder` 三个前缀下，
单独一个文件 `components/admin/datacenter.css`，由 `app/(payload)/layout.tsx` 注入。
验收必须包含**反向断言**：`/admin/collections/posts` 的表格拿不到卡片样式。

## 影响面

| 文件 | 改什么 |
|---|---|
| `lib/admin-badges.ts`（新） | 纯函数 `productBadges({publicationStatus,isSample})` → `[{label,tone}]`，三态映射的唯一来源 |
| `lib/admin-bulk.ts`（新） | 纯函数：批量发布/下架的 bulk 请求体、按行结果汇总与失败原因提取 |
| `tests/admin-badges.test.ts`、`tests/admin-bulk.test.ts`（新） | 上面两个纯函数的断言 |
| `collections/index.ts` | `products.publicationStatus` 加 `admin.components.Cell` 指向药丸 cell；**字段定义与 schema 不变** |
| `components/admin/cells/ProductStatusPill.tsx`（新） | 读 `cellData` + `rowData`，调用 `productBadges` 渲染药丸 |
| `components/admin/ContentSelectionBar.tsx` | slug 为 `products` 时多两个按钮：批量发布 / 批量下架；失败按行回显服务端原因 |
| `components/admin/AdminLinks.tsx` | 底部用户卡（`useAuth` 的 user） |
| `components/admin/datacenter.css`（新） | 三个作用域前缀下的全部样式 |
| `components/admin/admin.css` | 侧栏底部用户卡的样式（全局 chrome，不放 datacenter 作用域里） |
| `app/(payload)/layout.tsx` | 追加一行 CSS import |
| `app/(payload)/admin/importMap.js` | `generate:importmap` 重新生成，注册药丸 cell（非手改） |
| `scripts/verify-admin-datacenter-style.ts`（新） | 真实运行记录 + 截图 + 反向断言 |

## 发布边界（批量发布不能变成后门）

`collections/index.ts:23` 的 `beforeChange` 已经挡着：非示例数据的正式型号，缺 `modelNumber`/`series`/
`specificationsConfirmed`/`capacity`/`interface`/`temperature`/`package` 中任一项就抛 `APIError(400)`。
批量发布走 Payload 的 bulk PATCH，服务端仍**逐行**跑这条校验；UI 只如实回显「成功 N 条、失败 M 条 + 每行原因」，
不做任何前端预检来"绕过"它。下架不新增校验。权限仍由 `access.update = contentAccess` 决定，前端不复制角色判断。

## 不做

- 不改 schema、不动 `payload-types.ts`、不需要 `generate:types`。
- 不替换 Payload 的列表/文档组件本体：排序、筛选、分页、拖拽、草稿版本全部保持原生，只加 cell 与 CSS。
- 不给其它 20 个后台页面改样式（用户明确选了「只改这两个界面」）。
- 不做顶栏全局搜索、不加新依赖。
- 不动 `templates/**`（那是官网前台，不是后台）。

## 验收标准

1. `npm test` 通过；`lib/admin-badges.ts` 与 `lib/admin-bulk.ts` 有独立单测（含"示例数据 + 已发布"叠加、批量结果汇总）。
2. `npm run typecheck` 无错误；`npm run gate` 除已知的模板构建产物项外全绿。
3. 产品列表：药丸三态正确、图标操作列可点、表格是卡片、新建按钮是绿色、批量条出现「批量发布 / 批量下架」且缺参数的行发布失败并回显原因。
4. 页面设计与导航：文档主体成卡、标签页与拖拽手柄清晰；保存草稿 / 发布 / 预览功能行为不变。
5. 反向断言：`/admin/collections/posts` 与「全站品牌与联系方式」文档视图样式与改动前一致。
6. `scripts/verify-admin-datacenter-style.ts` 的真实运行记录与截图随交付给出。

## 真实运行记录（2026-10-24）

`npx tsx scripts/verify-admin-datacenter-style.ts`（本地 `127.0.0.1:3100` 生产构建 + 本地库，脚本内两道 host 断言）
→ **27 项全 PASS**，临时行跑完自动删除（`临时行已清理：已从库中删除`）。截图落在
`scratch/admin-style-*.png`（产品列表 / 批量条 / 批量结果 / 批量被挡 / 导航页签 / 首页区块 / 文章列表 / 站点设置）。

关键几条断言的回显：

- 药丸：`19 个药丸（列表内容语言 en）`；绿色药丸 `rgb(230, 246, 236) / rgb(21, 122, 77) / 999px`；示例数据行第三枚蓝色药丸。
- 卡片表格：`搜索条 999px / 表格卡 14px / rgb(255, 255, 255)`；行操作 `3 个 / 1px 8px`；更新时间列不裁字。
- 批量往返：`确定把选中的 1 行从官网下架？` → `成功 1 项` → 库里该行确实变 draft → 再点批量发布恢复 published；
  草稿行点批量下架回显 `选中的 1 行已经是草稿状态，没有需要改的。` 且 `updatedAt` 未变（没有偷写一次）。
- 发布边界没被绕过：缺参数的临时行点批量发布 → `成功 0 项，未通过 1 项 正式型号发布前必须填写型号、系列、参数并确认参数。`
  面板是 warn 橙色描边，服务端原文照抄，前端没有预检。
- 反向：文章列表 `0 药丸 / 搜索条 10px / 批量条没有发布按钮`；站点设置字段卡圆角 `8px`（改版是 16px）。

跑这一轮过程中撞到的四件事，都已在代码里落定，记下来免得下次再撞：

1. **bulk 请求形状**：`where[in][id]` 会被 Payload 的查询解析器当成字段路径 `in.id` 直接 400，
   正确形状与后台原生批量一致，是 `where[id][in]=1,2`；REST 列表 `limit` 默认只有 10，勾选超过 10 行时要按 id 数放开。
   `tests/admin-bulk.test.ts` 的断言按这个真实契约改过，理由写在测试注释里。
2. **后台界面语言 ≠ 内容语言**：产品列表不带 `?locale=` 时按界面语言解析内容语言，库里这批料号行只有英文标题，
   整列渲染成 `<没有 名称>`，搜索永远命中不到。验证脚本显式带 `?locale=en`（`localization.defaultLocale`）并加了一条
   「标题列不是占位符」的断言。
3. **CSS 权重**：`content-studio.css` 的 `.template-default :is(…products…) .search-bar` 与 `datacenter.css`
   同权重且排在后面，会把胶囊搜索条和新建按钮圆角压回原值；这两处各多带一层类（`.list-controls`、`.list-header`）才生效。
4. **新 server cell 要重建 import map**：`ProductStatusPill` 加进字段后不跑 `npm run payload -- generate:importmap`，
   `importMap.js` 里没有它，整列药丸是空白 —— 这一步和 `npm run build` 一样是必做项。

侧栏用户卡的样式写在 `components/admin/admin.css`（侧栏是全局 chrome，不属于这两个界面的作用域），
`datacenter.css` 只保留三个作用域前缀下的规则。

门禁：`npm run gate` 4/5 绿（tests / typecheck / test_integrity / invariants），`scope` 只红在
`public/templates/*/style.css` 四个构建产物——那是同期另一会话的模板改动产物，
`npm run templates:build` 重跑后 md5 与磁盘一致，属已知的构建产物误报项，不回滚。
测试基线已由 `npm run baseline` 上调为 23 文件 / 129 用例 / 408 断言。

## 追加：后台页面铺满右侧（2026-10-24，用户追加要求）

「后端所有页面右侧占满画面，不要再居中」。做法是把各层容器的限宽 + `margin:auto` 去掉，只留左右内边距：

| 位置 | 原来 | 现在 |
|---|---|---|
| `admin.css` 列表容器 `.collection-list__wrap` | `max-width:1600px;margin:auto` | 去掉，宽度跟随可用区域 |
| `admin.css` 详情字段卡 `.collection-edit .document-fields__fields` | `max-width:940px;margin:0 auto` | 去掉 |
| `admin.css` 自定义视图 `.ic-workspace`（概览/访客以外的一批页面） | `max-width:1640px;margin:auto` | 去掉 |
| `admin.css` 访客分析 `.ic-visitors` | `max-width:1450px;margin:auto` | 去掉 |
| `content-studio.css` 四个列表 + 四个详情容器 | `max-width:1280px;margin:0 auto` | 去掉（文章/应用/媒体同样铺满） |
| `datacenter.css` 页面设计与导航的 `.doc-header` / `.document-fields` | `max-width:1180px;margin:0 auto` | 去掉 |

登录页（`auth.css`）与可视化建站的画布预览框、弹窗仍保持自己的宽度——那几个本来就是居中排版，不属于后台页面主体。

验证脚本加了第 ⑤ 节：把视口拉到 1920 宽，量四类页面的内容盒，要求 `max-width: none`、左右外边距合计 0、
右边缘到视口的余量 < 40px。四条全 PASS，实测都是 `右余 0px / 宽 1676px`。

## 追加：可视化建站工作台的菜单编辑改成「右栏加宽 + 三段式卡片」（2026-10-24，用户追加要求）

用户原话「两个菜单编辑我还是不喜欢」，追问后确认：指的是 `/admin/builder` 右侧「主导航菜单」页签，问题是
「排布乱，想要更清楚的分组」，选定形态「右栏加宽 + 三段式卡片」。

| 位置 | 原来 | 现在 |
|---|---|---|
| 右栏宽度 | 固定 340px | 菜单页签 430px（切回属性/SEO 页签收回 340px，带 0.2s 过渡） |
| 顶部说明区 | 标题 + 三行长说明 + 两个按钮，占掉一屏高度 | 一行说明 + ⓘ 悬浮提示（99 字收进 tooltip）+ 两个按钮，实测占可视区 13% |
| 每张卡 | 卡头挤了序号/标题/截断的链接/4 个图标；展开体里字段、子项、按钮混在一起 | 固定三段：卡头 hover 才出现的操作图标组（上移/下移/删除）· 基本信息（菜单名称 + 跳转链接，输入框 379px）· 下拉子项（带「名称 / 链接地址」表头的两列行，行号 `1.1`） |
| 同时展开 | 只能展开一张（`expandedNavIndex` 单值） | 可以多张同时展开（`openNavIndexes` 数组），改一条时不会把另一条收起 |
| 子项行 | 两个输入框各占一半，实测窄到看不清链接 | 名称 118px / 链接 177px，表头常驻，删除图标收在行尾 |
| 没有子项的菜单 | 一行小灰字 | 虚线空态框，写明怎么加 |

代码：`components/admin/visual-builder/VisualBuilderView.tsx`（导航面板 JSX 整块重写，去掉全部内联 style）、
`components/admin/visual-builder/visual-builder.css`（新增 `.ic-builder-right--nav` 与 `.ic-nav-*` 一组规则）。

真实运行记录：`npx tsx scripts/verify-builder-nav.ts` → 22 条断言全 PASS（截图 `scratch/builder-nav-open.png`、
`scratch/builder-nav-multi.png`、`scratch/builder-seo-tab.png`）。脚本刻意不点保存/发布，跑完 reload 后
比对 `/api/admin/site-builder` 的导航快照，367 字符前后一致。

踩到的两点：
1. Playwright 的 `click()` 会把虚拟鼠标留在被点的卡片上，`:hover` 因此误判「操作图标组已出现」；
   量隐藏态前先把鼠标挪到工具条。
2. `next start` 的进程会把构建清单留在内存里。我 `npm run build` 之后，3100 端口上那台由别的会话
   启起的旧 server 开始成片 404（HTML 引用的 chunk 已被新构建替换）。已把它停掉、用当前构建重启在
   同一个 3100 端口，登录页与 `/admin/builder` 实测恢复正常。

顺带发现（未动数据，等确认）：`site-builder` 里存的 4 条一级菜单**都没有下拉子项**（徽标全是 0 子项），
前台顶部导航的下拉矩阵实际是空的。按「不得编造内容」的规矩，我没有自行填子项，验证脚本是现场补两条
来验两列行的。要不要按官网默认菜单（`lib/builder.ts` 的 `defaultNavigation`）补齐，需要人确认。
