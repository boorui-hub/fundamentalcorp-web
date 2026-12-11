import fs from 'node:fs/promises'
import path from 'node:path'

const root=process.cwd()
const read=file=>fs.readFile(path.join(root,file),'utf8').catch(()=>'')
const violations=[]
const ids=['default','minimal','dark-tech','chip-atlas','kowin']
const requiredPages=['Home','Products','Product','Applications','Application','News','Article','Inquiry','About','Privacy']
const [catalog,registry,build]=await Promise.all([read('templates/catalog.ts'),read('templates/registry.ts'),read('scripts/build-templates.mjs')])

for(const id of ids){
 if(!new RegExp(`id:'${id}'`).test(catalog))violations.push(`${id} 未登记 templates/catalog.ts`)
 if(!new RegExp(`(?:'${id}'|\\b${id})\\s*:\\s*\\(\\)\\s*=>\\s*import\\('./${id}'\\)`).test(registry))violations.push(`${id} 未登记安全模板加载器`)
 if(!new RegExp(`'${id}'`).test(build))violations.push(`${id} 未登记样式构建`)
 const index=await read(`templates/${id}/index.tsx`)
 for(const page of requiredPages)if(!new RegExp(`\\b${page}:`).test(index))violations.push(`${id} 缺少关键页面 ${page}`)
 if(!/Shell:/.test(index))violations.push(`${id} 缺少 Shell`)
 const version=catalog.match(new RegExp(`id:'${id}'[^}]*version:'([^']+)'`))?.[1]
 if(!version)violations.push(`${id} 缺少目录版本`)
 else{
  if(!index.includes(`version:'${version}'`))violations.push(`${id} 页面版本与目录不一致`)
  if(!index.includes(`/templates/${id}/style.css?v=${version}`))violations.push(`${id} 样式缓存版本与目录不一致`)
 }
 if(!(await read(`templates/${id}/styles.css`)))violations.push(`${id} 缺少模板源样式`)
}

for(const id of ['default','minimal']){
 const dir=path.join(root,'templates',id)
 for(const file of await fs.readdir(dir).catch(()=>[])){
  if(!file.endsWith('.tsx'))continue
  const text=await read(`templates/${id}/${file}`)
  for(const phrase of ['产品系列示例','规格待企业确认','技术内容示例','内容整理中','产品资料整理中','请稍后再来']){
   if(text.includes(phrase))violations.push(`${id}/${file} 包含对外占位文案「${phrase}」`)
  }
 }
}

const chipProduct=await read('templates/chip-atlas/Product.tsx')
if(/\|\|\s*'eMMC'|DEFAULT_GALLERY_IMAGES|DEFAULT_APPLICATIONS|DEFAULT_PLATFORMS/.test(chipProduct))violations.push('chip-atlas 产品页仍存在跨类目参数、图片或平台兜底')
if(!chipProduct.includes('atlasProductSpecifications'))violations.push('chip-atlas 产品页没有消费当前型号参数')
const chipChrome=await read('templates/chip-atlas/Chrome.tsx')
if(/IC Storage QR|二维码示意|modal==='wechat'/.test(chipChrome))violations.push('chip-atlas 仍渲染无来源二维码')

const builderSources=await Promise.all([
 'templates/default/Home.tsx','templates/minimal/Home.tsx','templates/dark-tech/Home.tsx','templates/chip-atlas/Home.tsx',
 'components/builder/GenericHome.tsx','components/builder/PageBlocks.tsx','components/builder/BuilderLeadForm.tsx','lib/builder.ts'
].map(read))
const builderSource=builderSources.join('\n')
for(const field of ['dataSourceCollection','dataSourceCategory','dataSourceLimit','features','marqueeText','formGoal','showCompany','showApplication','showEstimatedVolume','imageSide','secondaryButtonLabel','secondaryButtonURL','titleHighlight']){
 if(!new RegExp(`\\b${field}\\b`).test(builderSource))violations.push(`搭建器字段 ${field} 没有前台消费入口`)
}
for(const file of ['templates/dark-tech/Home.tsx','components/builder/BuilderLeadForm.tsx']){
 const text=await read(file)
 if(!/<input\s+required\s+type="checkbox"\s+name="consent"/.test(text))violations.push(`${file} 缺少强制隐私同意`)
 if(/consent\s*:\s*true/.test(text))violations.push(`${file} 固定提交 consent:true`)
}

const cookiePage=await read('app/(frontend)/cookie-policy/page.tsx')
if(/onClick=|window\./.test(cookiePage))violations.push('Cookie 政策服务端兜底仍直接处理浏览器事件')
if(!cookiePage.includes('CookieSettingsButton'))violations.push('Cookie 政策兜底未使用独立客户端按钮')
const cookieButton=await read('components/CookieSettingsButton.tsx')
if(!cookieButton.startsWith("'use client'")||!cookieButton.includes('ic:consent-open'))violations.push('Cookie 设置按钮客户端边界不完整')

if(violations.length){
 console.error('模板发布检查失败：')
 for(const violation of violations)console.error(`  ✗ ${violation}`)
 process.exit(1)
}
console.log(`✓ 模板发布检查通过（${ids.length} 套模板 / ${requiredPages.length} 个关键页面 / 搭建器字段与隐私同意）`)
