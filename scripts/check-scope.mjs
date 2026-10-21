// L4 门禁：变更范围检查。
// 优先用 git diff --name-only 判定改动文件；无 git 仓库时降级为检查受保护路径是否被改动。
// 越界文件分两类：禁止修改（直接失败）与需声明（打印告警，由人判断）。
import fs from 'node:fs/promises'
import nodeFs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = process.cwd()

// 依据 AGENTS.md 第 4 节「安全边界」与「资产与生成」
const forbidden = [
  '.env.local',
  '.env',
  'payload-types.ts', // schema 生成物，改动必须来自 generate:types
  'templates/**/*.spec.ts',
]
const protectedPrefixes = ['.runtime/', 'backups/', 'private/', '.next/', 'node_modules/']

// 这些目录下的产物由构建生成，手工改动即漂移
const generatedPrefixes = ['public/templates/']

async function changedFiles() {
  try {
    const { stdout } = await run('git', ['diff', '--name-only', 'HEAD'], { cwd: root })
    const staged = await run('git', ['diff', '--cached', '--name-only'], { cwd: root }).catch(() => ({ stdout: '' }))
    const untracked = await run('git', ['ls-files', '--others', '--exclude-standard'], { cwd: root }).catch(() => ({ stdout: '' }))
    const all = [stdout, staged.stdout, untracked.stdout]
      .join('\n')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    return { available: true, files: [...new Set(all)].sort() }
  } catch {
    return { available: false, files: [] }
  }
}

function matchAny(file, patterns) {
  return patterns.some((p) => {
    if (p.includes('*')) {
      const re = new RegExp('^' + p.split('**').map((seg) => seg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('.*') + '$')
      return re.test(file)
    }
    return file === p || file.startsWith(p)
  })
}

const { available, files } = await changedFiles()

if (!available) {
  // 无 git：改为静态校验受保护路径未被纳入版本控制的迹象，并如实告知降级
  console.log('变更范围检查：未检测到 git 仓库，降级为静态检查')
  const gitignore = await fs.readFile(path.join(root, '.gitignore'), 'utf8').catch(() => '')
  const problems = []
  for (const p of ['node_modules/', '.next/', '.env', '.runtime/', 'backups/']) {
    if (!gitignore.includes(p)) problems.push(`.gitignore 未忽略 ${p}`)
  }
  for (const p of protectedPrefixes) {
    if (p === '.next/' || p === 'node_modules/') continue
    const abs = path.join(root, p)
    if (nodeFs.existsSync(abs)) {
      const stat = await fs.stat(abs)
      void stat
      if (!gitignore.includes(p.replace(/\/$/, ''))) problems.push(`受保护目录 ${p} 存在但未被 .gitignore 忽略`)
    }
  }
  if (problems.length) {
    console.error('\n变更范围检查失败：')
    for (const p of problems) console.error(`  ✗ ${p}`)
    process.exit(1)
  }
  console.log('✓ 降级检查通过（建议 `git init` 后启用完整范围门禁）')
  process.exit(0)
}

const violations = []
const warnings = []

for (const file of files) {
  const normalized = file.replace(/\\/g, '/')
  if (matchAny(normalized, forbidden)) violations.push(`${normalized} 属于禁止手工修改范围`)
  if (matchAny(normalized, protectedPrefixes)) violations.push(`${normalized} 位于受保护目录`)
  if (matchAny(normalized, generatedPrefixes)) warnings.push(`${normalized} 是构建产物，应改templates/*/styles.css`)
}

console.log(`变更范围检查：${files.length} 个文件`)
for (const f of files.slice(0, 40)) console.log(`  ${f}`)
if (files.length > 40) console.log(`  ... 其余 ${files.length - 40} 个省略`)

if (warnings.length) {
  console.log('\n告警：')
  for (const w of warnings) console.log(`  ! ${w}`)
}

if (violations.length) {
  console.error('\n变更范围检查失败：')
  for (const v of violations) console.error(`  ✗ ${v}`)
  process.exit(1)
}
console.log('\n✓ 变更范围检查通过')