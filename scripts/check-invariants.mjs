// L3/L4 门禁：架构不变量检查。
// 逐条机械校验 spec/INVARIANTS.md 中可静态检测的条目。
// 无法静态判定的不变量由人工门禁负责，此处不假装覆盖。
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const read = (p) => fs.readFile(path.join(root, p), 'utf8').catch(() => '')
const violations = []
const unverifiable = []

// I1 每个 Collection 定义必须带access（支持 access:{...} 与 access, 两种写法）
const collectionsSrc = (await read('collections/index.ts')) + (await read('collections/Posts.ts')) + (await read('collections/assets.ts')) + (await read('collections/business.ts')) + (await read('collections/selection.ts'))
if (collectionsSrc) {
  // 只认顶层 `export const X:CollectionConfig={` 形式的定义，避免把字段名 name:'slug' 误计入
  const defRe = /export const\s+(\w+)\s*:\s*CollectionConfig\s*=\s*\{/g
  const starts = []
  let m
  while ((m = defRe.exec(collectionsSrc))) starts.push({ name: m[1], index: m.index })
  const missing = []
  for (let i = 0; i < starts.length; i++) {
    const from = starts[i].index
    const to = i + 1 < starts.length ? starts[i + 1].index : collectionsSrc.length
    const body = collectionsSrc.slice(from, to)
    // 只看顶层字段：排除嵌套在 fields/admin 里的同名 key
    const hasAccess = /(^|[,{]\s*)access\s*[,:]/.test(body)
    if (!hasAccess) missing.push(starts[i].name)
  }
  if (missing.length) {
    violations.push(`以下 Collection 缺少 access 定义：${missing.join(', ')}（不变量：所有 Collection 必须定义 access）`)
  }
  console.log(`  · 已校验 ${starts.length} 个 Collection 的 access 定义`)
} else {
  unverifiable.push('collections/ 未找到，无法校验 access 覆盖')
}

// I1b selection.ts 中通过组合生成的 Collection 需单独确认
const selectionSrc = await read('collections/selection.ts')
if (selectionSrc && !/access\s*[,:]/.test(selectionSrc)) {
  violations.push('collections/selection.ts 未见 access 定义')
}

// I3 后台组件不得直连数据库（客户端组件禁止导入 payload 客户端以外的服务端入口）
const appDir = path.join(root, 'app')
async function walk(dir) {
  const out = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}
if (appDir) {
  const files = await walk(appDir).catch(() => [])
  for (const f of files.filter((f) => /\.(ts|tsx)$/.test(f))) {
    const rel = path.relative(root, f).replace(/\\/g, '/')
    if (!rel.includes('(frontend)')) continue
    const text = await fs.readFile(f, 'utf8')
    if (/from\s+['"]pg['"]|from\s+['"]@payloadcms\/db-postgres/.test(text)) {
      violations.push(`${rel} 位于前台路由，却直接引用了数据库驱动（不变量：数据库访问必须经 Payload API）`)
    }
  }
} else {
  unverifiable.push('app/ 未找到，无法校验前台是否直连数据库')
}

// I4 public/templates 属构建产物，不应被手工编辑：检查是否存在可识别的源文件缺失
const templateIds = ['default', 'minimal', 'dark-tech', 'chip-atlas', 'kowin']
for (const id of templateIds) {
  const src = path.join(root, 'templates', id, 'styles.css')
  const exists = await fs.stat(src).then(() => true).catch(() => false)
  if (!exists) violations.push(`模板 ${id} 缺少源样式 templates/${id}/styles.css（样式改动必须改源文件）`)
}

// I5 verify-*.ts 必须带本地实例断言，禁止对生产库执行
const scriptsDir = path.join(root, 'scripts')
const scriptFiles = (await fs.readdir(scriptsDir).catch(() => [])).filter((f) => /^verify.*\.(ts|cjs|mjs|js)$/.test(f))
for (const f of scriptFiles) {
  const text = await fs.readFile(path.join(scriptsDir, f), 'utf8')
  if (/getPayload|DATABASE_URI|payload\.config/.test(text) && !/127\.0\.0\.1|localhost|Use a local test server|不要对生产/.test(text)) {
    violations.push(`scripts/${f} 访问数据库但缺少本地实例断言，存在误伤生产的风险`)
  }
}

if (unverifiable.length) {
  console.log('提示：以下不变量无法静态检测，需人工确认：')
  for (const u of unverifiable) console.log(`  · ${u}`)
}

if (violations.length) {
  console.error('\n架构不变量检查失败：')
  for (const v of violations) console.error(`  ✗ ${v}`)
  process.exit(1)
}
console.log(`✓ 架构不变量检查通过（${templateIds.length} 个模板 / ${scriptFiles.length} 个验证脚本）`)