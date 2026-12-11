// 本地切换官网模板，仅允许本地数据库实例。
// 运行：npx tsx scripts/activate-kowin-template.ts kowin
import nextEnv from '@next/env'
import assert from 'node:assert/strict'

nextEnv.loadEnvConfig(process.cwd())

const uri = process.env.DATABASE_URI || ''
assert.ok(/127\.0\.0\.1|localhost/.test(uri), '只允许操作本地数据库实例，不要对生产库执行')

const target = process.argv[2]
assert.ok(['default', 'minimal', 'dark-tech', 'chip-atlas', 'kowin'].includes(target), '请传入已登记的模板 ID')

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')

const payload = await getPayload({ config })
const [theme, builder] = await Promise.all([
  payload.findGlobal({ slug: 'theme-config' }),
  payload.findGlobal({ slug: 'site-builder' })
])

console.log('切换前 theme-config.activeTemplate =', theme.activeTemplate)
console.log('site-builder.template =', builder.template)
if (builder.template && builder.template !== 'inherit') {
  console.log('⚠ 站点搭建器指定了模板，主题配置的切换不会生效；请在后台「站点搭建 → 模板与样式」改回「沿用主题配置」。')
}

await payload.updateGlobal({ slug: 'theme-config', data: { activeTemplate: target } })
console.log('已切换 theme-config.activeTemplate =', target)

await payload.destroy()
process.exit(0)
