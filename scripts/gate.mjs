// L4 终点门禁：按 spec/DONE.yaml 逐条执行，任一 required 检查失败即拒绝。
// 活在模型外部，Agent 无法用话术绕过。
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const donePath = path.join(root, 'spec', 'DONE.yaml')
const raw = await fs.readFile(donePath, 'utf8')

// 只解析本文件用到的 YAML 子集：checks 列表下的 name/command/required/reason
function parseChecks(text) {
  const checks = []
  let inChecks = false
  let current = null
  for (const line of text.split('\n')) {
    if (/^checks:\s*$/.test(line)) {
      inChecks = true
      continue
    }
    if (inChecks && /^[a-zA-Z]/.test(line) && !/^\s/.test(line)) break
    if (!inChecks) continue
    const item = line.match(/^\s*-\s*(\w+):\s*(.+)$/)
    if (item) {
      if (current) checks.push(current)
      current = { [item[1]]: item[2].trim() }
      continue
    }
    const kv = line.match(/^\s+(\w+):\s*(.+)$/)
    if (kv && current) current[kv[1]] = kv[2].trim()
  }
  if (current) checks.push(current)
  return checks
}

const checks = parseChecks(raw)
if (!checks.length) {
  console.error('✗ 未从 spec/DONE.yaml 解析出任何检查项，拒绝放行')
  process.exit(1)
}

function run(cmd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, {
      cwd: root,
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, FORCE_COLOR: '0' },
    })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', (code) => resolve({ code: code ?? 1, out }))
  })
}

const results = []
for (const c of checks) {
  const name = c.name ?? '(未命名)'
  const command = (c.command ?? '').replace(/^['"]|['"]$/g, '')
  const required = (c.required ?? 'true') === 'true'
  process.stdout.write(`▶ ${name} … ${command}\n`)
  const { code, out } = await run(command)
  results.push({ name, command, required, code, out })
}

console.log('\n' + '='.repeat(64))
let failed = 0
for (const r of results) {
  const ok = r.code === 0
  if (!ok) failed++
  const tag = ok ? '✓ PASS' : r.required ? '✗ FAIL' : '! WARN'
  console.log(`${tag}  ${r.name}`)
  if (!ok && r.out.trim()) {
    const lines = r.out.trim().split('\n')
    console.log(lines.map((l) => `      ${l}`).join('\n'))
  }
}
console.log('='.repeat(64))

const blocking = results.filter((r) => r.code !== 0 && r.required)
if (blocking.length) {
  console.error(`\n门禁拒绝放行：${blocking.length} 项 required 检查未通过。`)
  console.error('请修复后重新运行 npm run gate。不要通过删除断言或跳过检查来绕过。')
  process.exit(1)
}
console.log('\n门禁放行：全部 required 检查通过。')
console.log('注意：spec/DONE.yaml 中标注为「人工门禁」的条目仍需由人确认。')