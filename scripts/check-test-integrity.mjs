// L4 门禁：测试完整性检查。
// 目的：检测"删除/弱化断言让测试变绿"这一反模式。
// 手段：机械统计测试文件数、用例数与断言数，与基线比对；任何下降即失败。
// 基线文件：spec/test-baseline.json（需与 AGENTS.md 第5节同步）
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const testsDir = path.join(root, 'tests')
const baselinePath = path.join(root, 'spec', 'test-baseline.json')

// 关键：必须先剥离注释，否则被注释掉的断言仍会被计入，门禁形同虚设。
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}

const files = (await fs.readdir(testsDir)).filter((f) => f.endsWith('.test.ts')).sort()
let cases = 0
let asserts = 0
const skipped = []
const perFile = {}

for (const file of files) {
  const raw = await fs.readFile(path.join(testsDir, file), 'utf8')
  const text = stripComments(raw)
  const fileCases = (text.match(/\btest\(/g) ?? []).length
  const fileAsserts = (text.match(/\bassert\.\w+\(/g) ?? []).length
  // 跳过 / only 是明确的绕过信号
  const fileSkipped = (text.match(/\b(?:test|describe)\.skip\b|\btest\.only\b|\bit\.only\b/g) ?? []).length
  cases += fileCases
  asserts += fileAsserts
  skipped.push([file, fileSkipped])
  perFile[file] = { cases: fileCases, asserts: fileAsserts }
}

const violations = []

for (const [file, count] of skipped) {
  if (count > 0) violations.push(`${file}: 含${count} 处 skip/only，视为绕过门禁`)
}

let baseline = null
try {
  baseline = JSON.parse(await fs.readFile(baselinePath, 'utf8'))
} catch {
  violations.push(`缺少基线文件 ${path.relative(root, baselinePath)}，无法校验测试完整性`)
}

if (baseline) {
  if (files.length < baseline.files) violations.push(`测试文件数 ${files.length} < 基线 ${baseline.files}`)
  if (cases < baseline.cases) violations.push(`测试用例数 ${cases} < 基线 ${baseline.cases}`)
  if (asserts < baseline.asserts) violations.push(`断言数 ${asserts} < 基线 ${baseline.asserts}（疑似断言被删除或弱化）`)
  for (const [file, expected] of Object.entries(baseline.perFile ?? {})) {
    const actual = perFile[file]
    if (!actual) {
      violations.push(`测试文件 ${file} 已被删除`)
      continue
    }
    if (actual.cases < expected.cases) violations.push(`${file}: 用例数 ${actual.cases} < 基线 ${expected.cases}`)
    if (actual.asserts < expected.asserts) violations.push(`${file}: 断言数 ${actual.asserts} < 基线 ${expected.asserts}`)
  }
}

console.log(`测试完整性：${files.length} 个文件 / ${cases} 个用例 / ${asserts} 个断言`)
if (violations.length) {
  console.error('\n测试完整性检查失败：')
  for (const v of violations) console.error(`  ✗ ${v}`)
  process.exit(1)
}
console.log('✓ 测试完整性通过')