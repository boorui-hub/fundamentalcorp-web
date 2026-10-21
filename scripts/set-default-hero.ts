import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

const { getPayload } = await import('payload')
const { default: config } = await import('../payload.config')

const p = await getPayload({ config })
console.log('Updating site-settings with Image 2 initial copy...');
await p.updateGlobal({
  slug: 'site-settings',
  data: {
    heroTitleLine1: '面向工业现场的',
    heroTitleLine2: '稳定存储基石',
    heroTitleHighlight: '为严苛环境而生',
    heroDescription: '为工控机、电力终端、轨道交通及边缘计算服务器打造，提供固件级掉电保护算法与超长擦写寿命。',
    heroCtaLabel: '了解工业方案',
    heroCtaHref: '/applications/industrial-pc',
    heroSecondaryCtaLabel: '申请对应型号样品',
    heroSecondaryCtaHref: '/inquiry'
  }
})
console.log('Site settings updated successfully in database!');
await p.destroy();
process.exit(0);
