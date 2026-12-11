// L4 门禁：变更范围检查。
//
// 关键设计：禁止路径的检测**不依赖 git**。
// 被 .gitignore 忽略的文件（如 .env.local、private/、scratch/）恰恰是最该拦的，
// 而 git 看不见它们——早期版本正是因此漏放 .env.local 的改动。
// 因此这里分两条独立通道：
//   A. 直接扫描文件系统：受保护/禁止路径是否存在且近期被修改
//   B. git 通道：跟踪文件的越界改动与构建产物手工编辑
import fs from 'node:fs/promises'
import nodeFs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { compileTemplateStylesheet } from './build-templates.mjs'

const run = promisify(execFile)
const root = process.cwd()

// 绝对禁止手工修改：改这些会造成安全或数据事故
// 注意：payload-types.ts 与 package-lock.json 应当纳入版本库（前者是类型契约，
// 后者是依赖锁定），只是不允许手工编辑，故不在此列。
const forbiddenExact = ['.env', '.env.local', '.env.production']

// 受保护目录：内容敏感或体积巨大，不得进入版本库
const protectedPrefixes = ['.runtime/', 'backups/', 'private/', 'scratch/', 'node_modules/', '.next/']

// 构建产物：手改即漂移
const generatedPrefixes = ['public/templates/']

// 允许的临时窗口（毫秒）。超过则视为"近期被改动"，需要说明。
const RECENT_WINDOW_MS = 15 * 60 * 1000

const violations = []
const warnings = []
const notes = []

// ---------- 通道 A：文件系统直扫（不依赖 git）----------
const now = Date.now()
const protectedFiles = []

async function walk(dir, base, out) {
  let entries = []
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const e of entries) {
    const full = path.join(dir, e.name)
    const rel = path.relative(root, full).replace(/\\/g, '/')
    if (e.isDirectory()) await walk(full, base, out)
    else out.push({ rel, full })
  }
  return out
}

for (const prefix of protectedPrefixes) {
  const abs = path.join(root, prefix)
  if (!nodeFs.existsSync(abs)) continue
  const files = await walk(abs, prefix, [])
  let recent = 0
  let newest = 0
  for (const f of files) {
    const st = await fs.stat(f.full).catch(() => null)
    if (!st) continue
    if (st.mtimeMs > newest) newest = st.mtimeMs
    if (now - st.mtimeMs < RECENT_WINDOW_MS) recent++
  }
  protectedFiles.push({ prefix, count: files.length, recent, newest })
  if (recent > 0) {
    warnings.push(
      `${prefix} 下有 ${recent}/${files.length} 个文件在最近 15 分钟内被修改（最近一次 ${new Date(newest).toLocaleString('zh-CN')}）。该目录不受git 跟踪，请确认改动是有意为之。`
    )
  }
  const gitignore = await fs.readFile(path.join(root, '.gitignore'), 'utf8').catch(() => '')
  if (!gitignore.includes(prefix.replace(/\/$/, ''))) {
    violations.push(`${prefix} 存在但未被 .gitignore 忽略，可能造成敏感文件泄露`)
  }
}

// 禁止文件的"被创建"检测：存在即需确认来源
for (const f of forbiddenExact) {
  const abs = path.join(root, f)
  if (!nodeFs.existsSync(abs)) continue
  const st = await fs.stat(abs)
  const ageMin = Math.round((now - st.mtimeMs) / 60000)
  // 存在是正常的（.env.local 本就该在本地），但必须确认它没被纳入版本库
  const tracked = await run('git', ['ls-files', '--error-unmatch', f], { cwd: root }).then(() => true).catch(() => false)
  if (tracked) violations.push(`${f} 含敏感配置，却已被 git 跟踪，需执行 git rm --cached ${f}`)
  if (ageMin < 2) warnings.push(`${f} 刚刚被修改过（${ageMin} 分钟内），确认是否为预期改动`)
}

notes.push(`已直扫 ${protectedPrefixes.length} 个受保护目录，共 ${protectedFiles.reduce((s, p) => s + p.count, 0)} 个文件`)

// ---------- 通道 B：git 变更范围 ----------
async function gitFiles() {
  try {
    const tracked = await run('git', ['diff', '--name-only', 'HEAD'], { cwd: root })
    const staged = await run('git', ['diff', '--cached', '--name-only'], { cwd: root }).catch(() => ({ stdout: '' }))
    const untracked = await run('git', ['ls-files', '--others', '--exclude-standard'], { cwd: root }).catch(() => ({ stdout: '' }))
    const all = [tracked.stdout, staged.stdout, untracked.stdout]
      .join('\n')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    return { available: true, files: [...new Set(all)].sort() }
  } catch {
    return { available: false, files: [] }
  }
}

const { available, files } = await gitFiles()

if (!available) {
  notes.push('未检测到 git 仓库，git 通道已跳过（文件系统通道仍然生效）')
} else {
  for (const file of files) {
    const n = file.replace(/\\/g, '/')
    if (forbiddenExact.includes(n)) violations.push(`${n} 属于禁止手工修改范围`)
    if (protectedPrefixes.some((p) => n.startsWith(p))) violations.push(`${n} 位于受保护目录，不应出现在变更中`)
    if (generatedPrefixes.some((p) => n.startsWith(p))) {
      const match = n.match(/^public\/templates\/(default|minimal|dark-tech|chip-atlas|kowin)\/style\.css$/)
      if (!match) {
        violations.push(`${n} 是构建产物，不得手工编辑；请改 templates/*/styles.css 后运行 npm run templates:build`)
        continue
      }
      try {
        const expected = await compileTemplateStylesheet(match[1], root)
        const actual = await fs.readFile(path.join(root, n), 'utf8')
        if (actual !== expected.css) {
          violations.push(`${n} 与 templates:build 的输出不一致，疑似手工编辑；请重新运行 npm run templates:build`)
        } else {
          notes.push(`${n} 与当前模板源码的重建结果逐字节一致`)
        }
      } catch (error) {
        violations.push(`${n} 无法验证构建来源：${error.message}`)
      }
    }
    // 生成物：应通过 generate:types 产生，手工改动会让契约与 schema脱节
    if (n === 'payload-types.ts') warnings.push(`${n} 由 generate:types 生成，请确认改动来自该命令而非手工编辑`)
  }
  notes.push(`git 通道：${files.length} 个变更文件`)
}

// ---------- 输出 ----------
console.log('变更范围检查')
for (const n of notes) console.log(`  · ${n}`)

if (files.length && available) {
  console.log('')
  for (const f of files.slice(0, 30)) console.log(`    ${f}`)
  if (files.length > 30) console.log(`    ... 其余 ${files.length - 30} 个省略`)
}

if (warnings.length) {
  console.log('\n告警（需人工确认，不阻断）：')
  for (const w of warnings) console.log(`  ! ${w}`)
}

if (violations.length) {
  console.error('\n变更范围检查失败：')
  for (const v of violations) console.error(`  ✗ ${v}`)
  process.exit(1)
}
console.log('\n✓ 变更范围检查通过')