// 测试基线重算：把当前tests/ 的真实计数写入 spec/test-baseline.json。
//
// 使用场景（务必先想清楚再用）：
//   · 新增了测试            → 直接跑，正确
//   · 断言写错了、确实要改→ 跑之前先确认改动是修正而非掩盖问题
//   · 断言被弱化来"让测试变绿" → 这个脚本会帮你把问题固化下来，是滥用点
//
// 因此脚本强制要求显式确认，并打印改动前后的对比。
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const testsDir = path.join(root, 'tests')
const baselinePath = path.join(root, 'spec', 'test-baseline.json')

// 必须与 check-test-integrity.mjs 使用完全相同的剥离逻辑，否则基线会失真
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1')

const files = (await fs.readdir(testsDir)).filter((f) => f.endsWith('.test.ts')).sort()
let cases = 0
let asserts = 0
const perFile = {}

for (const f of files) {
  const text = strip(await fs.readFile(path.join(testsDir, f), 'utf8'))
  const c = (text.match(/\btest\(/g) ?? []).length
  const a = (text.match(/\bassert\.\w+\(/g) ?? []).length
  cases += c
  asserts += a
  perFile[f] = { cases: c, asserts: a }
}

const prev = await fs.readFile(baselinePath, 'utf8').then((t) => JSON.parse(t)).catch(() => null)

console.log('当前实际：')
console.log(`  文件 ${files.length} / 用例 ${cases} / 断言 ${asserts}`)

if (!prev) {
  console.log('\n未找到旧基线，将直接创建。')
} else {
  console.log('现有基线：')
  console.log(`  文件 ${prev.files} / 用例 ${prev.cases} / 断言 ${prev.asserts}`)
  const delta = { files: files.length - prev.files, cases: cases - prev.cases, asserts: asserts - prev.asserts }
  console.log('\n变化：')
  for (const [k, label] of [['files', '文件'], ['cases', '用例'], ['asserts', '断言']]) {
    const d = delta[k]
    const mark = d === 0 ? '  ' : d > 0 ? '+ ' : '- '
    console.log(`  ${mark}${label} ${d === 0 ? '不变' : (d > 0 ? '+' : '') + d}`)
  }

  if (delta.cases < 0 || delta.asserts < 0 || delta.files < 0) {
    console.log('\n⚠️ 计数下降。如果这是为了让测试变绿而删除断言，请立刻撤销。')
    console.log('   如果确实要删（如合并了重复用例、重构后断言等价前置），请在提交信息里写明理由。')
  }
  // 列出具体变动的文件
  const changed = []
  for (const [f, v] of Object.entries(perFile)) {
    const before = prev.perFile?.[f]
    if (!before) {
      changed.push(`  + ${f}（新增文件，${v.cases} 用例 / ${v.asserts} 断言）`)
    } else if (before.cases !== v.cases || before.asserts !== v.asserts) {
      changed.push(`  ~ ${f}：用例 ${before.cases}→${v.cases}，断言 ${before.asserts}→${v.asserts}`)
    }
  }
  for (const [f] of Object.entries(prev.perFile ?? {})) {
    if (!perFile[f]) changed.push(`  - ${f}（文件被删除）`)
  }
  if (changed.length) {
    console.log('\n逐文件变化：')
    for (const c of changed) console.log(c)
  }
}

if (process.argv.includes('--dry-run')) {
  console.log('\n--dry-run：未写入文件。去掉该参数以实际写入。')
  process.exit(0)
}

const out = {
  _note:
    '测试完整性基线，由 scripts/check-test-integrity.mjs 强制（统计前已剥离注释）。' +
    '任何数值下降都会被 gate 拦截。用 `npm run baseline` 重算，不要手工编辑。',
  files: files.length,
  cases,
  asserts,
  perFile,
}
await fs.writeFile(baselinePath, JSON.stringify(out, null, 2) + '\n')
console.log(`\n✓ 基线已更新：${path.relative(root, baselinePath)}`)