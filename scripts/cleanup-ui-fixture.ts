import nextEnv from '@next/env'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
nextEnv.loadEnvConfig(process.cwd())
const marker='.runtime/industry-fixture.json'
const fixture=JSON.parse(await fs.readFile(marker,'utf8'))
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config})
try{
 const settings=await p.findGlobal({slug:'site-settings'})
 const product=await p.findByID({collection:'products',id:fixture.id,depth:0})
 assert.equal(settings.heroVideoURL,'/videos/ui-verification.mp4')
 assert.equal(product.slug,'ui-industry-verification')
 assert.equal(product.name,'UI 验证型号（临时）')
 assert.equal(product.isSample,true)
 assert.equal(fixture.settings.heroVideoURL,null)
 // Archive this positively identified test fixture before restoring its own prior setting.
 await fs.writeFile('backups/ui-before-uiux-pro-max-20260926/legacy-test-fixture.json',JSON.stringify({fixture,heroVideoURL:settings.heroVideoURL,product},null,2))
 await p.updateGlobal({slug:'site-settings',data:{heroVideoURL:fixture.settings.heroVideoURL}})
 await p.delete({collection:'products',id:product.id})
 await fs.rename(marker,'.runtime/industry-fixture.cleaned-uiux.json')
 console.log('Archived and removed legacy test product; restored previous null hero video setting. Media files preserved.')
}finally{await p.destroy()}
process.exit(0)
