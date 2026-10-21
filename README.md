# IC 嵌入式存储企业站

Next.js 15、Payload CMS 3、PostgreSQL。需求来自 `IC.docx`，视觉依据见 `docs/design-spec.md`。

芯片图片交互：[2026-09-29 交互验收](docs/chip-image-interaction-20260929.md)，包含信息标记、图片缩放、触控拖动与键盘操作。

最新验收：[2026-09-28 虚拟业务闭环报告](docs/closed-loop-acceptance-20260928.md)。工业影像与芯片影像均完成页面询盘至回款闭环、三种屏幕尺寸检查与数据清理审计；当前仍保留工业影像为启用模板。

## AI 开发约束

`AGENTS.md` 是本项目的硬规则文件（改代码前必读）。规范不靠更长的提示词，而靠模型外部的确定性约束：

| 层 | 文件 / 命令 | 作用时机 |
|---|---|---|
| L1 | `AGENTS.md` | Agent 行动之前 |
| L2 | `spec/PHASES.yaml` + `npm run phase` | 开发过程中，跳步被拒 |
| L3 | `spec/INVARIANTS.md` | 实现前 / 提交前 |
| L4 | `spec/DONE.yaml` + `npm run gate` | commit 前，已接 pre-commit |

支持文件：`spec/test-baseline.json`（测试完整性基线）、`.phase-state.json`（阶段状态，不入库）。

阶段门禁流程：

```bash
npm run phase -- start        # 进入 spec 阶段
# 在 docs/tasks/TASK.md 写清需求与验收标准
npm run phase -- advance# 校验证据 → 执行绑定命令 → 推进
npm run phase -- status       # 查看当前阶段
npm run phase -- reset        # 任务结束或重来
```

`human` 阶段必须由人确认，执行 `npm run phase -- approve-human` 才能推进。

`git commit` 会自动执行 `npm run gate`，不通过则拒绝提交。

## 本地运行

1. `npm install`
2. 从 `.env.example` 创建 `.env.local`，配置 PostgreSQL 连接和至少 32 字符的随机 `PAYLOAD_SECRET`。生产环境缺少有效密钥时会拒绝启动。
3. 启动 PostgreSQL。本机已初始化的数据库可在 PowerShell 中运行：
   `& .runtime/postgres/pgsql/bin/pg_ctl.exe -D .runtime/postgres/data -l .runtime/postgres/server.log -o "-h 127.0.0.1 -p 5432" start`
4. `npm run seed`：仅创建缺失的示例产品、应用和文章，不覆盖已有内容。
5. `npm run dev -- -p 3100`，访问 http://127.0.0.1:3100。本项目使用 3100，避免占用其他项目的 3000。

`/admin` 首次访问可创建管理员；无预设账号或密码。管理员可以创建销售账号，销售账号不能修改自己的角色。官网询盘通过 `/api/lead` 写入；公开 REST 接口不能直接创建、读取或修改线索。

## 验证

- `npm run check`：**交付前跑这个**。先执行全部自动门禁，再列出无法机械判定、必须由人确认的事项（自动从 `spec/INVARIANTS.md` 提取 `[人工]` 条目）。
- `npm run gate`：只跑自动门禁，输出简洁，供 CI 与 pre-commit 使用。退出码非0 即失败。
- `npm test`：评分、输入边界与来源校验。
- `npm run typecheck`：TypeScript 检查。
- `npm run baseline`：重算 `spec/test-baseline.json`。新增测试后需上调计数；`node scripts/update-baseline.mjs --dry-run` 可先看逐文件差异。计数下降时脚本会警告 —— 确认不是靠删断言让测试变绿。
- `npm run check:test-integrity`：统计测试文件/用例/断言数并与基线比对，任何下降或出现 `skip`/`only` 均失败。
- `npm run check:invariants`：校验 `spec/INVARIANTS.md` 中可静态判定的条目（Collection access 覆盖、前台不直连数据库、四套模板源样式齐备、验证脚本须带本地实例断言）。
- `npm run check:scope`：变更范围与受保护路径检查。
- `npm run build`，然后 `npm start -- -p 3100`：生产构建与运行。
- `node_modules/.bin/tsx.cmd scripts/verify-site.ts`：本机 Chrome 浏览器端到端检查，截图写入 `docs/verification`。脚本创建临时账号、询盘、101 条线索分页数据、505 条访问分页数据及内容/配图，验证跟进、阶段历史、内容增删改、站点设置和主题，再恢复设置并删除自身创建的记录。连续运行应间隔至少一分钟，或重启专用测试服务，以避免前一次请求占用限流额度。默认测试本地 3000 端口，可用 `TEST_BASE_URL` 指定隔离测试实例。不要对生产数据库执行。
- 修改 Collection 后执行 `npm run payload -- generate:types`；修改后台组件注册后执行 `npm run payload -- generate:importmap`。

## 数据库备份与迁移

- 执行 `& scripts/backup-db.ps1` 导出 PostgreSQL 自定义格式备份。脚本读取环境变量 `DATABASE_URI`，本地缺失时读取 `.env.local`，并用 `pg_restore --list` 校验归档。如果存在 `public/media`，同时生成同名 `.media.zip`。备份默认写入被 Git 忽略的 `backups/`；应将数据库与媒体归档一同另存到受控的异地存储。
- 全新数据库先设置 `DATABASE_URI` 和生产 `PAYLOAD_SECRET`，再执行 `npm run payload -- migrate`，然后启动服务。初始迁移位于 `migrations/`；后续修改 Collection 时先生成 types，再用 `npm run payload -- migrate:create <name>` 生成并审查迁移。
- 现有开发数据库由 Payload `push` 建立，**不要直接对它运行初始迁移**，否则会与已有表冲突。迁移现有实例时先备份并停止应用；创建一个全新参考库并在参考库运行初始迁移。将参考库和待迁移库的连接分别放入 `BASELINE_REFERENCE_DATABASE_URI`、`BASELINE_TARGET_DATABASE_URI` 环境变量，运行 `& scripts/baseline-migration.ps1`。脚本比较两个库的完整 schema-only 导出，默认只检查；结构一致后运行 `& scripts/baseline-migration.ps1 -Apply`，在事务中登记初始迁移并移除开发标记。随后在 `NODE_ENV=production` 下运行 `npm run payload -- migrate:status` 核对状态。登记基线后不要再对该数据库启用开发模式 schema push。
- 恢复时创建空数据库，使用 `pg_restore --no-owner --no-acl -d <database> <backup.dump>`，再核查表与记录；若有 `.media.zip`，解压到 `public/` 目录以恢复 `public/media`。备份与恢复命令需要匹配的 PostgreSQL 版本和权限。

## 当前范围

### 登录与注册（2026-09-21）

- 登录入口 `/admin/login`，注册入口 `/admin/register`。界面采用深蓝网络地图与浅色右侧面板，地图为代码绘制的 SVG，无新增生成图片。
- 注册需要姓名、邮箱、至少 12 位且包含字母和数字的密码、重复密码与隐私同意。服务端白名单处理数据，不接受客户端指定角色或审核状态。
- 注册成功后为未审核的销售账号，不自动登录。管理员在“用户”中找到该账号，勾选“审核通过 / 允许登录”并保存后，账号才能登录。现有账号默认保留登录权限。注册不发送邮件。
- 系统尚无账号时，公开注册拒绝创建账号；由负责人通过登录页的“初始化管理员”入口创建首位管理员。
- 增量迁移 `20260921_062128_registration_approval` 新增 approved 字段。当前本地开发库已先备份到 `backups/ic-before-registration-20260921.dump` 并应用新增字段；迁移管理的其他实例需执行相应迁移。
- `scripts/verify-auth.ts` 验证注册入库、待审核登录拒绝、审核后登录、重复注册、角色保护及桌面/手机截图，测试账号在完成后清理。

### 线索的两类入口（2026-09-21）

- **用户提交资料**：`/admin/collections/leads`，保留公司、联系人、联系方式、需求、评分及销售跟进；也可人工录入。
- **访客访问记录**：`/admin/visitors`，从访问统计中仅展示 `pageview`，包含 IP、服务器接收时间、页面、渠道、来源页、浏览器 / 设备头及会话，支持 IP 精确查询、上海时区日期筛选和分页。性能指标不混入访客列表，仍由访问分析汇总。
- IP 只采信配置了 `TRUST_PROXY_IP_HEADER=x-forwarded-for` 的入口代理；代理必须删除客户端传入值并写入实际地址。未配置时不采信该头，显示“未获取”。IP 与会话都不等于真实身份或独立用户。来源页移除查询参数和片段，浏览器/来源数据仅作参考；访问时间由服务器写入。
- 新增迁移 `20260921_055306_visitor_metadata` 仅添加 analytics 的三个可空字段及 IP 索引。当前本地库仍带 dev 标记，已备份至 `backups/ic-before-visitors-20260921.dump`，随后在事务中应用同等新增 SQL，未执行冲突的初始迁移。迁移管理的其他实例按顺序运行待执行迁移。
- 运行 `scripts/verify-visitors.ts` 前，启动普通本地 3000 服务和仅用于测试、启用可信代理头的 3200 服务。脚本验证入库、伪造 IP 不被采信、权限、筛选、分页和响应式，最后清理自身创建的记录。当前测试专用 3200 服务已停止。

产品分类与搜索、详情与询盘预填、应用场景、新闻富文本、关于与隐私说明、真实询盘入库、BANT 评分、销售管道、来源及阶段统计、原生内容管理。

统计看板按上海时区汇总所有可访问线索，展示本月与上月新增量、来源、应用、当前阶段及有记录的阶段转化路径；结果最多缓存五分钟。管道分页读取全部线索，支持公司搜索、负责人显示与七个销售阶段流转。待跟进数包含全部月份的新线索；看板展示转化漏斗及各来源平均评分、成交量和成交率。网站访问分析展示每日趋势、会话数、热门页面、来源占比及 LCP/INP/CLS/FCP/TTFB 的 P75 和样本量，按上海时区分页汇总；会话不等于独立访客。本月与上月比较使用本月累计对上月全月。未接入营销费用数据，不能计算真实 ROI。按用户要求不接入邮件服务，热线索仅记录服务日志。公开接口限流使用进程内存。默认不信任请求中的 `X-Forwarded-For`，所有无法识别来源的请求共用限额；上线前应让入口代理删除客户端传入的该头并写入真实客户端地址，再设置 `TRUST_PROXY_IP_HEADER=x-forwarded-for`。横向扩展前还需切换共享限流存储。

产品参数和文章是明确标注的示例。当前不安排邮件服务或新闻内容制作；现有新闻栏目仍可在后台管理。正式上线前需由企业确认产品参数、隐私说明与联络方式，并配置生产密钥、备份保管和部署环境。前端已按模板模块化：default（经典品牌）与 minimal（简洁产品）使用独立页面和 CSS，共享 CMS 业务数据。后台主题配置保存后刷新官网切换；未安装的历史选项回退 default。模板升级不执行 seed 或数据库迁移。维护说明见 templates/README.md。当前继续使用已有芯片模型和渲染图，未生成新图片或修改 Blender 几何。





## 产品发布与 SEO（2026-09-25）

后台“产品”新增发布状态、主图、搜索标题、搜索描述与禁止索引。新增产品默认草稿；保存后通过预览按钮查看，只有登录人员可访问预览。选择“已发布”并保存后官网可见；改回草稿即下架。当前版本预览保存后的数据，不是未保存输入的实时预览，也不提供保留线上旧版的并行草稿。

三个模板均使用上传主图，无主图时仍使用原芯片示意。产品 SEO 标题/描述用于页面 metadata，公开产品输出 Product JSON-LD；不虚构价格、库存或评价。

配置 SITE_URL 为正式 HTTPS 源站后，生成 canonical 和 sitemap。未配置时 robots 禁止抓取、页面 noindex、sitemap 为空，适用于本地测试。示例产品和禁止索引的产品不进入 sitemap。草稿从公开 API、产品列表和详情排除；robots 不是权限控制。

数据库新增迁移 20260925_211200_product_publishing；保留原产品为 published，新建产品默认 draft。当前带 dev 标记的本地数据库已备份并应用同等 SQL，不重复运行该增量 SQL。管理迁移的全新/正式实例按 migrations 顺序执行。迁移前备份：backups/ic-storage-20260925T131207Z-c797051b.dump 与同名媒体 zip。空媒体目录备份现可正常完成。

验证：NODE_ENV=production，运行 npx tsx scripts/verify-publishing.ts（专用本地 3100 实例）。正式提交 Search Console、实际抓取与排名需公网环境；本地不代表 Google 已收录。

## 本地测试默认登录
本机 .env.local 已启用 LOCAL_TEST_AUTO_LOGIN，访问 /admin/login 会以专用本地测试管理员登录。仅允许 127.0.0.1:3100 / localhost:3100，要求同源 POST，拒绝非本机转发地址与多跳转发请求（允许 Next.js 补充的本机转发信息），配置 SITE_URL 后关闭。保持服务绑定回环地址，不将测试环境通过隧道或端口转发公开。
切换账号使用 /admin/login?manual=1。关闭方式：LOCAL_TEST_AUTO_LOGIN=false 后重启服务。正式部署不复制 LOCAL_TEST_EMAIL/LOCAL_TEST_PASSWORD/LOCAL_TEST_AUTO_LOGIN；删除本地测试管理员。自动化账号权限测试应使用 manual=1 入口。


## 渠道归因（2026-09-26）
- 访客记录新增流量类型、推广媒介、活动、依据与落地页；后台访客页可按类型及平台筛选，业务概览增加流量类型汇总。原始访问集合也展示渠道字段。
- 自动识别 Google/Bing/百度等自然搜索与 LinkedIn/Facebook/Instagram/X/YouTube 等社交流量。子域通过域名边界匹配，不把 google.com.evil.example 当 Google。
- UTM medium 区分 paid_social、cpc/ppc/paid_search、organic/social、email 等。gclid/gbraid/wbraid/msclkid 作为广告标记；仅保留标记类型，不储存点击 ID。fbclid 不作为付费证据。
- 每个浏览器标签页保存归因，闲置 30 分钟过期；站内导航保留来源，新带标记入口覆盖；询盘提交关联相同归因。不是跨设备用户追踪，也不是多触点归因。
- 无可识别来源记为直接／未知；旧记录不补造渠道。客户端标签可能被修改，不能当作广告平台账单或已验证转化。referrer 去除账号、查询和片段；落地页仅保留路径。
- 领英广告链接示例：/?utm_source=linkedin&utm_medium=paid_social&utm_campaign=ufs_launch
- 增量迁移 20260926_095000_attribution；当前 dev 标记本地库在备份后应用同等新增 SQL。迁移管理实例按 migrations 顺序执行，避免在当前库重复应用。

## 本地业务补齐（2026-09-27）

本节替代上文历史版本中“未接入营销费用、不能计算 ROI”等描述。功能与验证记录见 [业务交付记录](docs/business-completion-20260927.md)。仅本地验收，未上线。

- `/admin/business`：报价、寄样、合同订单、回款、跟进任务与营销回款 ROI。金额以分录入，按 CNY / USD / EUR 分开汇总；ROI 不是利润率。报价和订单保存后，编辑页顶部可打印 / 保存 PDF；工作台可导出 CSV。
- 管理员管理全部数据；主管管理本团队；销售管理本人线索及其单据；内容编辑维护网站。官网新询盘先由管理员分配负责人。账号角色、团队与审核状态由管理员设置。
- 产品系列与具体型号分开维护；正式型号发布要求确认参数。应用场景由 CMS 维护，设备、行业、产品和询盘已关联。产品列表在数据库筛选并分页，每页 24 条。
- 技术资料支持 PDF、版本和型号关联。公开资料直接下载；受限资料经询盘申请后，在“资料申请”审批并复制 7 天有效链接给客户。撤销审批立即禁用链接；未自动发送邮件。
- 报价发出、寄样发货、订单确认会推进适用的销售阶段并生成站内待办；工作台每分钟刷新。提醒不包含邮件、系统推送或离站通知。
- `/admin/image-guide` 列出每个图片位置的尺寸。上传选择用途，校验实际像素、比例与 10 MB 上限；旧素材继续保留。首页文案、桌面/手机封面、背景视频、字幕、关于图片、3D 静态图和分享图均可维护。新闻和应用支持草稿/发布。
- 全量备份：`scripts/backup-db.ps1` 生成 `.dump`、`.media.zip`、`.private.zip`（技术资料和商务附件）以及存在上传目录时的 `.videos.zip`。恢复媒体到 `public/media`、私有文件到 `private`、视频到 `public/videos/uploads`，保持原相对路径，私有归档不得解压到 public。
- 最新验证：生产构建通过；27 项单元测试、26 项业务集成检查、6 组浏览器流程通过。运行 `npm test`；设置 `TEST_BASE_URL=http://127.0.0.1:3100` 后执行 `npx tsx scripts/verify-completion.ts`；启动生产预览后执行 `npx tsx scripts/verify-completion-browser.ts`。后两者会创建并清理专用测试记录。
- 正式产品参数、企业介绍、联系方式、授权图片和资料仍由企业提供与确认。未安排公网部署和邮件服务。

## 页面设计与导航（2026-09-27）

入口：`/admin/globals/site-builder`，管理员与内容编辑可使用。

- 首页区块：开启区块编排后，可添加、删除、开关和拖动排序预设区块，调整标题、正文、图片、附加按钮、背景与间距。首屏只能放在第一位；产品等业务数据继续在对应栏目维护。
- 模板与样式：选择工业影像、经典品牌或简洁产品模板；启用自定义样式后可调整主色、强调色、背景、字号、标题大小、字体、内容宽度与区块间距。
- 主导航：启用自定义导航后，可维护最多 6 个一级项目，每项最多 8 个下拉链接，并拖动排序。
- 操作流程：保存草稿 → 预览已保存草稿 → 返回编辑 → 发布更改。草稿不会影响公开页面；预览仅限有权限的登录用户，退出预览后恢复公开版本。此草稿隔离适用于页面设计与导航，其他内容栏目保持各自的发布方式。
- 验收：`npm test` 28 项通过；生产构建通过；`npx tsx scripts/verify-site-builder.ts` 的 8 组检查通过，覆盖后台保存/发布、公开隔离、权限、三种模板、区块顺序、导航、非法配置与 1440/390 响应式。脚本需本地 3100 生产预览及本地默认测试登录；会暂时发布测试设计，完成后恢复配置并清理测试账号，不应对正式环境执行。
- 记录与截图：`docs/verification/builder/report.json` 及同目录 PNG。手机预览提示条已调整为全宽文字行和独立操作行。
