import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {presetNames} from '../lib/builder'

const ids=['default','minimal','dark-tech','chip-atlas'] as const
const read=(file:string)=>fs.readFile(file,'utf8')

test('四套模板的关键页面与样式都登记完整',async()=>{
 const catalog=await read('templates/catalog.ts')
 const registry=await read('templates/registry.ts')
 const build=await read('scripts/build-templates.mjs')
 const required=['Home','Products','Product','Applications','Application','News','Article','Inquiry','About','Privacy']
 for(const id of ids){
  assert.match(catalog,new RegExp(`id:'${id}'`),`${id} 未登记模板目录`)
  assert.match(registry,new RegExp(`(?:'${id}'|\\b${id})\\s*:\\s*\\(\\)\\s*=>\\s*import\\('./${id}'\\)`),`${id} 未登记安全加载器`)
  assert.match(build,new RegExp(`'${id}'`),`${id} 未登记样式构建`)
  const index=await read(`templates/${id}/index.tsx`)
  for(const page of required)assert.match(index,new RegExp(`\\b${page}:`),`${id} 缺少 ${page}`)
  assert.match(index,/Shell:/,`${id} 缺少 Shell`)
  const version=catalog.match(new RegExp(`id:'${id}'[^}]*version:'([^']+)'`))?.[1]
  assert.ok(version,`${id} 缺少目录版本`)
  assert.ok(index.includes(`version:'${version}'`),`${id} 页面版本与目录不一致`)
  assert.ok(index.includes(`/templates/${id}/style.css?v=${version}`),`${id} 样式缓存版本与目录不一致`)
  await fs.stat(`templates/${id}/styles.css`)
 }
})

test('经典与简洁模板不对外公告示例、待办或占位状态',async()=>{
 const banned=['产品系列示例','规格待企业确认','技术内容示例','内容整理中','产品资料整理中','请稍后再来']
 for(const id of ['default','minimal'] as const){
  const files=(await fs.readdir(`templates/${id}`)).filter(file=>file.endsWith('.tsx'))
  for(const file of files){
   const text=await read(`templates/${id}/${file}`)
   for(const phrase of banned)assert.ok(!text.includes(phrase),`${id}/${file} 不得对外显示「${phrase}」`)
  }
 }
})

test('搭建器每种区块和专属字段都有真实消费入口',async()=>{
 const files=['templates/default/Home.tsx','templates/minimal/Home.tsx','templates/dark-tech/Home.tsx','templates/chip-atlas/Home.tsx','components/builder/GenericHome.tsx','components/builder/PageBlocks.tsx','components/builder/BuilderLeadForm.tsx','lib/builder.ts']
 const source=(await Promise.all(files.map(read))).join('\n')
 for(const block of Object.keys(presetNames))assert.match(source,new RegExp(`['"]${block}['"]|blockType==='${block}'|\\b${block}:`),`搭建器区块 ${block} 没有渲染分支`)
 for(const field of ['dataSourceCollection','dataSourceCategory','dataSourceLimit','features','marqueeText','formGoal','showCompany','showApplication','showEstimatedVolume','imageSide','secondaryButtonLabel','secondaryButtonURL','titleHighlight']){
  assert.match(source,new RegExp(`\\b${field}\\b`),`搭建器字段 ${field} 没有被前台读取`)
 }
})

test('搭建器询盘表单和共享询盘都要求显式同意',async()=>{
 const builderHome=await read('templates/dark-tech/Home.tsx')
 assert.match(builderHome,/<input\s+required\s+type="checkbox"\s+name="consent"/)
 assert.doesNotMatch(builderHome,/consent\s*:\s*true/)
 const form=await read('components/forms/InquiryForm.tsx')
 assert.match(form,/<input\s+name="consent"\s+type="checkbox"\s+required/)
 assert.match(form,/consent:data\.consent==='on'/)
 const helper=await read('lib/builder.ts')
 assert.match(helper,/payload\.consent=form\.get\('consent'\)==='on'/)
})

test('Cookie 政策服务端兜底不直接访问 window',async()=>{
 const page=await read('app/(frontend)/cookie-policy/page.tsx')
 assert.doesNotMatch(page,/onClick=|window\./)
 assert.match(page,/CookieSettingsButton/)
 const button=await read('components/CookieSettingsButton.tsx')
 assert.match(button,/'use client'/)
 assert.match(button,/ic:consent-open/)
})

test('芯片模板不保留跨类目参数、图片和兼容平台兜底',async()=>{
 const chrome=await read('templates/chip-atlas/Chrome.tsx')
 assert.doesNotMatch(chrome,/IC Storage QR|二维码示意|modal==='wechat'/)
 const product=await read('templates/chip-atlas/Product.tsx')
 assert.doesNotMatch(product,/\|\|\s*'eMMC'/)
 assert.doesNotMatch(product,/DEFAULT_GALLERY_IMAGES|DEFAULT_APPLICATIONS|DEFAULT_PLATFORMS/)
 assert.doesNotMatch(product,/江波龙|FORESEE|Longsys|独创|全球主流SoC平台|全流程自主固件|平台认证支持/)
 assert.match(product,/atlasProductSpecifications/)
})
