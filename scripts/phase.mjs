// L2 阶段门禁：强制按spec/PHASES.yaml 顺序推进，跳步即拒绝。
//
// 设计要点：
//   1. 阶段状态存在 .phase-state.json，不靠 Agent 自述。
//   2. 每次推进都校验上一阶段的证据文件真实存在、命令真实运行过。
//   3. human 阶段不可自动跳过——这正是"选择性人工介入"的落点。
import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'

const root = process.cwd()
const statePath = path.join(root, '.phase-state.json')
const phasesPath = path.join(root, 'spec', 'PHASES.yaml')

const raw = await fs.readFile(phasesPath, 'utf8')

// 解析 PHASES.yaml 的 phases 列表。
// 结构固定为：`- name: x` / `  title: y` / `  required_evidence:` / `    - item`
function parsePhases(text) {
  const lines = text.split('\n')
  const phases = []
  let inList = false
  let cur = null
  let listKey = null

  for (const line of lines) {
    if (/^phases:\s*$/.test(line)) {
      inList = true
      continue
    }
    if (!inList) continue
    if (/^[a-zA-Z]/.test(line) && !/^\s/.test(line)) break
    if (!line.trim()) continue

    // 新阶段的起始：`- name: x`（缩进 2 格）
    const start = line.match(/^ {2}-\s+name:\s*(\S+)\s*$/)
    if (start) {
      if (cur) phases.push(cur)
      cur = { name: start[1], title: '', evidence: [], commands: [], human_only: false }
      listKey = null
      continue
    }
    if (!cur) continue

    // 列表项：缩进 6 格的 `- xxx`
    const item = line.match(/^ {6}-\s+(.+)$/)
    if (item && listKey) {
      cur[listKey].push(item[1].trim())
      continue
    }

    // 属性行：缩进 4 格的 `key: value`
    const kv = line.match(/^ {4}(\w+):\s*(.*)$/)
    if (kv) {
      const [, key, value] = kv
      if (key === 'required_evidence') listKey = 'evidence'
      else if (key === 'commands') listKey = 'commands'
      else {
        listKey = null
        if (key === 'title') cur.title = value
        else if (key === 'description') cur.description = value
        else if (key === 'human_only') cur.human_only = value.trim() === 'true'
      }
      continue
    }
    listKey = null
  }
  if (cur) phases.push(cur)
  return phases
}

const phases = parsePhases(raw)

if (phases.length < 2) {
  console.error('✗ 无法从 spec/PHASES.yaml 解析出阶段定义，拒绝放行')
  process.exit(1)
}

const loadState = async () => {
  try {
    return JSON.parse(await fs.readFile(statePath, 'utf8'))
  } catch {
    return { index: -1, history: [] }
  }
}
const saveState = (s) => fs.writeFile(statePath, JSON.stringify(s, null, 2) + '\n')

function run(cmd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, { cwd: root, shell: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', (code) => resolve({ code: code ?? 1, out }))
  })
}

const exists = async (rel) => {
  const abs = path.join(root, rel)
  try {
    const st = await fs.stat(abs)
    return st.isDirectory() ? (await fs.readdir(abs)).length > 0 : true
  } catch {
    return false
  }
}

const cmd = process.argv[2] ?? 'status'
const state = await loadState()
const current = state.index >= 0 ? phases[state.index] : null
const next = state.index + 1 < phases.length ? phases[state.index + 1] : null

function printStatus() {
  console.log('阶段门禁（spec/PHASES.yaml）\n')
  phases.forEach((p, i) => {
    const done = i < state.index
    const active = i === state.index
    const mark = done ? '✓' : active ? '●' : '○'
    const extra = p.human_only ? ' [需人工确认]' : ''
    console.log(`  ${mark} ${p.name.padEnd(15)} ${p.title}${extra}`)
  })
  console.log('')
  if (!current) console.log('当前：未开始。执行 npm run phase -- start')
  else if (next) console.log(`当前：${current.name} → 下一步：npm run phase -- advance（进入 ${next.name}）`)
  else console.log(`当前：${current.name} → 已到最后阶段`)
  if (current?.evidence?.length) console.log(`待满足证据：${current.evidence.join(', ')}`)
}

if (cmd === 'status') {
  printStatus()
  process.exit(0)
}

if (cmd === 'reset') {
  await fs.rm(statePath, { force: true })
  console.log('✓ 阶段状态已重置')
  process.exit(0)
}

if (cmd === 'start') {
  if (state.index >= 0) {
    console.error(`✗ 阶段已在进行中（${current.name}）。如需重来先执行 npm run phase -- reset`)
    process.exit(1)
  }
  state.index = 0
  state.history = [{ phase: phases[0].name, at: new Date().toISOString(), event: 'start' }]
  await saveState(state)
  console.log(`✓ 已进入阶段 ${phases[0].name}：${phases[0].title}`)
  printStatus()
  process.exit(0)
}

if (cmd === 'advance') {
  if (state.index < 0) {
    console.error('✗ 尚未开始。请先执行 npm run phase -- start')
    process.exit(1)
  }
  // 1) 校验当前阶段的证据
  const missing = []
  for (const ev of current.evidence ?? []) {
    if (!(await exists(ev))) missing.push(ev)
  }
  if (missing.length) {
    console.error(`✗ 阶段 ${current.name} 的证据不完整，拒绝推进：`)
    for (const m of missing) console.error(`    缺少：${m}`)
    process.exit(1)
  }
  // 2) 真实执行当前阶段绑定的命令
  for (const c of current.commands ?? []) {
    console.log(`▶ ${current.name}: ${c}`)
    const { code, out } = await run(c)
    if (code !== 0) {
      console.error(`✗ 命令失败：${c}`)
      console.error(out.split('\n').slice(-15).map((l) => `    ${l}`).join('\n'))
      process.exit(1)
    }
  }
  // 3) 人工阶段不自动通过
  if (next?.human_only) {
    console.error(`\n⏸ 下一阶段 ${next.name}（${next.title}）必须由人确认，无法自动推进。`)
    console.error('   确认无误后执行：npm run phase -- approve-human')
    process.exit(2)
  }
  state.index++
  state.history.push({ phase: next.name, at: new Date().toISOString(), event: 'advance' })
  await saveState(state)
  console.log(`\n✓ 已推进到阶段 ${next.name}：${next.title}`)
  printStatus()
  process.exit(0)
}

if (cmd === 'approve-human') {
  if (!next?.human_only) {
    console.error('✗ 当前下一阶段不是人工确认阶段，无需 approve-human')
    process.exit(1)
  }
  state.index++
  state.history.push({ phase: next.name, at: new Date().toISOString(), event: 'human-approve' })
  await saveState(state)
  console.log(`✓ 人工已确认 ${next.name}：${next.title}`)
  process.exit(0)
}

console.error(`未知命令：${cmd}\n可用：status | start | advance | approve-human | reset`)
process.exit(1)