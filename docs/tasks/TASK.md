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

