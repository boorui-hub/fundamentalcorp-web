import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const output='docs/verification/uiux-pro-max'
await fs.mkdir(output,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const results=[]
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 for(const [width,height] of [[1803,826],[1920,1080],[2560,1440],[1920,700],[1440,900],[1024,768],[768,1024],[390,844],[375,667]]){
  await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:3100/')
  const measured=await page.evaluate(()=>{
   const title=document.querySelector('.industry-hero h1'),copy=document.querySelector('.industry-hero-copy'),actions=document.querySelector('.industry-actions'),nav=document.querySelector('.industry-hero-bottom'),header=document.querySelector('.site-header')
   const h=title.getBoundingClientRect(),a=actions.getBoundingClientRect(),n=nav.getBoundingClientRect(),c=copy.getBoundingClientRect()
   return {width:innerWidth,height:innerHeight,titleLines:Math.round(h.height/parseFloat(getComputedStyle(title).lineHeight)),textWidth:h.width,copyX:c.x,headerX:header.querySelector('.brand').getBoundingClientRect().x,actionBottom:a.bottom,navTop:n.top,noOverflow:document.documentElement.scrollWidth<=innerWidth}
  })
  results.push(measured)
  assert.equal(measured.titleLines,2,`${width}×${height}: hero title must remain readable in two lines`)
  assert.ok(measured.actionBottom+24<=measured.navTop,`${width}×${height}: actions overlap the bottom navigation`)
  assert.ok(Math.abs(measured.copyX-measured.headerX)<2,'hero and header should align')
  assert.ok(measured.actionBottom<=height,'primary action should fit in first viewport')
  assert.ok(measured.noOverflow)
  if([1803,1920,2560,390].includes(width))await page.screenshot({path:`${output}/hero-fixed-${width}x${height}.png`,animations:'disabled'})
 }
 await fs.writeFile(`${output}/hero-layout-report.json`,JSON.stringify(results,null,2))
 console.log('PASS: hero line count, CTA clearance, header alignment, first-screen actions and overflow at 9 viewport sizes')
 console.log(JSON.stringify(results,null,2))
}finally{await browser.close()}
