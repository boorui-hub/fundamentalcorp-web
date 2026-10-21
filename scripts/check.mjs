// 一键自检：跑 L4 门禁，并把无法机械判定的事项显式列出来。
//
// 与 npm run gate 的区别：
//   gate  —— 只管能机械判定的，输出简洁，适合 CI 与 pre-commit
//   check —— 在 gate 之后补一份「仍需你亲自确认」的清单，适合交付前自查
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()

function run(cmd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, { cwd: root, shell: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', (code) => resolve({ code: code ?? 1, out }))
  })
}

console.log('━━━ 第1 步：自动门禁 ━━━')
const { code, out } = await run('npm run gate')
process.stdout.write(out)

// 从 spec/INVARIANTS.md 提取 [人工] 条目
const invariants = await fs.readFile(path.join(root, 'spec', 'INVARIANTS.md'), 'utf8').catch(() => '')
const manual = []
let section = ''
for (const line of invariants.split('\n')) {
  const h = line.match(/^##\s+(.+)$/)
  if (h) {
    section = h[1].trim()
    continue
  }
  const m = line.match(/^(\d+)\.\s+`\[人工\]`\s*(.+)$/)
  if (m) manual.push({ num: m[1], section, text: m[2] })
}

console.log('\n━━━ 第 2 步：自动门禁覆盖不到的事项 ━━━')
if (!manual.length) {
  console.log('未在 spec/INVARIANTS.md 中找到 [人工] 条目。')
} else {
  console.log(`以下 ${manual.length} 条无法机械判定，必须由人确认。门禁通过 ≠ 这些已满足。\n`)
  const bySection = new Map()
  for (const m of manual) {
    if (!bySection.has(m.section)) bySection.set(m.section, [])
    bySection.get(m.section).push(m)
  }
  for (const [sec, items] of bySection) {
    console.log(`▸ ${sec}`)
    for (const it of items) console.log(`   ${it.num}. ${it.text}`)
    console.log('')
  }
}

console.log('━━━ 交付自查 ━━━')
console.log('门禁之外，这些只能你自己确认：')
console.log('  · 改了页面表现 → 是否附了 scripts/verify-*.ts 的真实运行记录')
console.log('  · 改了 schema     → 是否已跑 generate:types / generate:importmap')
console.log('  · 生成图片       → 是否用了可验证的 gpt-image-2 高质量设置')
console.log('  · 内容真实性     → 是否编造了资质、业绩、参数或不存在的图片')
console.log('  · 数据库         → 迁移前是否已执行 backup-db.ps1并确认归档')
console.log('')

process.exit(code)