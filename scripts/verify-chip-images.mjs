import nextEnv from '@next/env'
import pg from 'pg'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
assert.ok(['localhost','127.0.0.1'].includes(new URL(process.env.DATABASE_URI).hostname))
const db=new pg.Client({connectionString:process.env.DATABASE_URI})
await db.connect()
const original=(await db.query('SELECT id, template FROM site_builder')).rows
const out='docs/verification/chip-images'
await fs.mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[],checks=[]
try{
 for(const template of ['dark-tech','chip-atlas']){
  await db.query('UPDATE site_builder SET template=$1',[template])
  for(const width of [390,768,1440]){
   const context=await browser.newContext({viewport:{width,height:900},hasTouch:width===390,reducedMotion:'reduce'})
   await context.route('**/api/analytics',r=>r.fulfill({status:204}))
   const page=await context.newPage()
   page.on('pageerror',e=>errors.push(e.message))
   for(const route of ['/','/products/emmc']){
    assert.equal((await page.goto('http://127.0.0.1:3100'+route)).status(),200)
    assert.equal(await page.locator('body').getAttribute('data-template'),template)
    const explorer=page.locator('.chip-image-explorer').first()
    await explorer.scrollIntoViewIfNeeded()
    for(const name of ['接口','容量','封装']){
     await explorer.getByRole('button',{name:`查看${name}信息`}).click()
     assert.ok((await explorer.locator('.chip-image-info-index').innerText()).includes(name))
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await explorer.screenshot({path:`${out}/${template}-${width}-${route==='/'?'home':'product'}.png`})
    const trigger=explorer.locator('.chip-image-open')
    await trigger.click()
    const dialog=page.locator('dialog[open]')
    await dialog.waitFor()
    assert.equal(await dialog.locator('output').evaluate(el=>getComputedStyle(el).color),'rgb(20, 44, 64)')
    assert.equal(await dialog.locator('output').evaluate(el=>getComputedStyle(el).color),'rgb(20, 44, 64)')
    await dialog.getByRole('button',{name:'放大图片',exact:true}).click()
    assert.equal(await dialog.locator('output').innerText(),'150%')
    const stage=dialog.locator('.chip-image-zoom-stage')
    await stage.focus();await page.keyboard.press('ArrowRight')
    assert.ok((await stage.locator('img').getAttribute('style')).includes('-40px'))
    await page.keyboard.press('0')
    assert.equal(await dialog.locator('output').innerText(),'100%')
    await dialog.getByRole('button',{name:'放大图片',exact:true}).click()
    const box=await stage.boundingBox()
    if(width===390){
     const cdp=await context.newCDPSession(page)
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:box.x+box.width/2+50,y:box.y+box.height/2+30}]})
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
     await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+50,box.y+box.height/2+30);await page.mouse.up()
    }
    assert.ok(!(await stage.locator('img').getAttribute('style')).includes('translate(0px, 0px)'))
    await dialog.screenshot({path:`${out}/${template}-${width}-${route==='/'?'home':'product'}-zoom.png`})
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'})
    assert.ok(await trigger.evaluate(el=>el===document.activeElement))
    await page.waitForFunction(()=>document.body.style.overflow!=='hidden')
    await trigger.click();assert.equal(await page.locator('dialog[open] output').innerText(),'100%')
    await page.getByRole('button',{name:'关闭图片预览'}).click()
    checks.push(`${template} ${width} ${route}: markers, zoom, keyboard, drag, reset, close/focus, overflow`)
   }
   await context.close()
  }
 }
 assert.deepEqual(errors,[])
}finally{
 for(const row of original)await db.query('UPDATE site_builder SET template=$1 WHERE id=$2',[row.template,row.id])
 assert.deepEqual((await db.query('SELECT id, template FROM site_builder')).rows,original)
 await fs.writeFile(out+'/report.json',JSON.stringify({checks,errors,configurationRestored:true},null,2))
 await browser.close();await db.end()
}
console.log(`${checks.length} page/viewport checks passed; configuration restored`)
