# AGENTS.md — IC 嵌入式存储企业站

> 硬规则文件。每条尽量可验证；判断"是否违反"由 `npm run gate` 机械裁决，不依赖自觉。

## 0. 项目事实

- 产品：面向工程师的 eMMC / UFS / SPI NAND / LPDDR 等嵌入式存储选型企业站，含询盘闭环与 Payload 后台。
- 栈：Next.js 15.4（App Router）+ Payload CMS 3.89 + PostgreSQL + Tailwind v4。
- 端口：本地开发与测试固定 **3100**（不占用 3000）。
- 需求来源：`IC.docx`。设计依据：`docs/design-spec.md`。视觉参考：Tata 官网。
- 模板体系：`templates/{default,minimal,dark-tech,chip-atlas}`，样式由 `npm run templates:build` 编译到 `public/templates/*/style.css`。

## 1. 修改代码前的强制阅读顺序

1. `docs/design-spec.md` — 设计依据与 Tokens
2. 本文件的第 4 节不可协商规则
3. 涉及后台/schema 时：`collections/index.ts` 与 `lib/access.ts`

## 2. 目录职责

| 路径 | 职责 |
|---|---|
| `app/(frontend)/` | 官网页面，只做取数与SEO，筛选交互在模板内 |
| `app/admin/` | 后台自定义组件 |
| `collections/` | Payload schema 定义 |
| `lib/` | 领域逻辑与纯函数（**可单测的部分必须放这里**） |
| `templates/` | 四套模板的页面组件，只消费 `templates/contracts.ts` 的 props |
| `tests/` | `node:test` 单元测试，`npm test` 执行 |
| `scripts/` | 种子、验证、运维脚本，**不参与 tsconfig 检查** |
| `docs/` | 设计、验收、验证记录 |

## 3. 工作流程

1. 先确认需求无歧义；有歧义先列出假设等待确认，不得自行决策。
2. `lib/` 里的纯函数改动必须同步补 `tests/` 断言。
3. schema 改动后依次执行：`npm run payload -- generate:types` → 必要时 `generate:importmap` → `npm run typecheck`。
4. 交付前执行 `npm run gate`（等价于 `npm test && npm run typecheck`）。
5. 涉及页面表现的改动，附 `scripts/verify-*.ts` 的真实运行记录，不接受"应该没问题"。

## 4. 不可协商的规则

**数据与权限**
- 禁止在客户端代码中直连数据库，一律通过 Payload API。
- 所有 Collection 必须定义 `access`；`leads` 的公开写入只能经`/api/lead`，且服务端剥离 `status`、`bantScore` 等内部字段。
- 角色/团队隔离逻辑集中在 `lib/access.ts`，不得在组件内重复实现。
- IP 只采信配置了 `TRUST_PROXY_IP_HEADER` 的入口代理写入的头。

**内容真实性**
- `products.isSample` 为示例数据，正式发布必须补齐 `modelNumber`、`series`、`specificationsConfirmed`、容量、接口、温度、封装。
- 不得编造资质、业绩、认证、客户 Logo 或不存在的图片资源。

**资产与生成**
- Blender 修改一律新建 `scripts/blender_*_vNNN.py` 版本化脚本，产出版本化 blend/GLB，并报告实际几何数量与文件大小。
- 生成图片使用可验证的 gpt-image-2 高质量设置。
- 样式改动只写在 `templates/*/styles.css`，不手改 `public/templates/*/style.css`（构建产物）。

**测试完整性**
- **不得删除或弱化已有测试断言来"让测试变绿"**；不得用 mock 绕过真实逻辑。
- 实现变更导致断言需要更新时，必须在同一次改动中说明契约为何变化。
- `scripts/verify-*.ts` 只允许操作本地测试实例，禁止对生产数据库执行。

**安全边界**
- 不得修改或提交 `.env.local`、`.runtime/`、`backups/`、`private/`。
- 不得执行 `rm -rf`。
- 不得引入新的运行时依赖而不在 `package.json` 说明用途。

**数据库**
- 现有开发库由 `push` 建立，**不得直接运行初始迁移**（会与既有表冲突）。迁移实例走 `scripts/baseline-migration.ps1`。

## 5. 完成的定义（Definition of Done）

- [ ] `npm test` 全部通过（当前基线：30 个测试）
- [ ] `npm run typecheck` 无错误
- [ ] `npm run gate` 五项 required 检查全部通过
- [ ] 变更范围与声明任务一致，无范围外文件改动
- [ ] 涉及页面表现时附真实验证脚本运行记录
- [ ] 未违反第 4 节任一条

## 6. 需求模糊时的行为边界

- 不得猜测需求后直接改代码。先列出你的假设，等待确认。
- 涉及公共数据结构（`templates/contracts.ts`、`payload-types.ts`）的改动，先说明影响面。

## 7. 机械门禁

规范不靠更长的提示词，而靠模型外部的确定性约束：

| 层 | 时机 | 机制 |
|---|---|---|
| L1 | 行动之前 | 本文件（不可协商的规则） |
| L2 | 开发过程中 | 阶段门禁 `npm run phase`，跳步被拒 |
| L3 | 实现前 / 提交前 | `spec/INVARIANTS.md` |
| L4 | commit 前 | `npm run gate` + pre-commit 钩子 |

阶段门禁定义在 `spec/PHASES.yaml`：`spec → tests → implementation → verification → human`。
每个阶段有必须存在的证据文件与必须真实执行的命令；`human` 阶段不可自动跳过，需人确认后执行
`npm run phase -- approve-human`。

| 命令 | 作用 |
|---|---|
| `npm run check` | **交付前用这个**：跑门禁 + 列出需人工确认的事项 |
| `npm run gate` | 只跑自动检查（pre-commit 与 CI 用这个） |
| `npm run baseline` | 重算测试基线；`--dry-run` 可先看差异 |
| `npm run phase -- status` | 查看当前阶段与待满足证据 |
| `npm run phase -- start` | 开始一个任务，进入 spec 阶段 |
| `npm run phase -- advance` | 校验证据并执行绑定命令，通过才推进 |
| `npm run check:test-integrity` | 用例数/断言数不得低于 `spec/test-baseline.json`；拦截 skip/only |
| `npm run check:invariants` | 校验 22 个 Collection 的 access、前台不得直连数据库、验证脚本须带本地断言 |
| `npm run check:scope` | 变更范围与受保护路径检查 |

**测试基线**：新增测试后跑 `npm run baseline` 上调计数。若计数下降，先确认不是靠删断言让测试变绿 —— 该脚本会打印逐文件差异并警告。

`npm run check` 会从 `spec/INVARIANTS.md` 自动提取所有 `[人工]` 条目。门禁全绿**不代表**这些已满足，只代表机器能判的都判过了。

`.git/hooks/pre-commit` 已接入门禁，`git commit` 时自动执行。规则来源：`spec/DONE.yaml`。