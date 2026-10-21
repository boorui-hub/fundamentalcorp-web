import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import type {Page} from 'playwright'
import type {Payload} from 'payload'
import {richText,statuses} from '../lib/lead'
import {summarizeLeads} from '../lib/metrics'

// Runs with the temporary administrator already logged in by verify-site.ts.
export async function verifyBusiness(page:Page,p:Payload,base:string,leadID:number,salesID:number,password:string){
 const stamp=crypto.randomUUID()
 const created:{collection:'products'|'applications'|'news'|'media'|'leads';id:number}[]=[]
 const settings=await p.findGlobal({slug:'site-settings'})
 const theme=await p.findGlobal({slug:'theme-config'})
 const api=async(path:string,method='GET',data?:unknown)=>{
  const response=await page.request.fetch(base+path,{method,data})
  return {status:response.status(),body:await response.json()}
 }
 try{
  for(const collection of ['leads','users','analytics'])assert.ok([401,403].includes((await fetch(`${base}/api/${collection}`)).status),collection)
  assert.ok([401,403].includes((await fetch(base+'/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({companyName:'forbidden'})})).status))
  const sales=await p.findByID({collection:'users',id:salesID})
  const login=await fetch(base+'/api/users/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:sales.email,password})})
  assert.equal(login.status,200)
  const {token}=await login.json()
  const salesRequest=async(path:string,method:string,data?:unknown)=>fetch(base+path,{method,headers:{Authorization:`JWT ${token}`,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)})
  assert.ok([401,403].includes((await salesRequest(`/api/leads/${leadID}`,'DELETE')).status))
  assert.ok([401,403].includes((await salesRequest('/api/users','POST',{email:`blocked-${stamp}@example.com`,password})).status))
  assert.equal((await api(`/api/leads/${leadID}`,'PATCH',{assignedTo:salesID})).status,200)
  const note='已电话确认接口与采购量，安排技术评估。'
  assert.equal((await salesRequest(`/api/leads/${leadID}`,'PATCH',{notes:[{text:note}],bantScore:0})).status,200)
  let saved=await p.findByID({collection:'leads',id:leadID,depth:0})
  assert.equal(saved.assignedTo,salesID);assert.equal(saved.notes?.[0].text,note);assert.ok(saved.notes?.[0].createdAt);assert.equal(saved.bantScore,100)
  await page.goto(base+'/admin/pipeline')
  const stage=page.getByLabel(`${saved.companyName} 销售阶段`)
  for(const status of statuses){
   await stage.selectOption(status)
   await page.waitForFunction(()=>!document.querySelector('select:disabled'))
   saved=await p.findByID({collection:'leads',id:leadID,depth:0})
   assert.equal(saved.status,status);assert.equal(saved.bantScore,100);assert.equal(saved.stageHistory?.at(-1)?.status,status)
  }
  assert.equal((await api(`/api/leads/${leadID}`,'PATCH',{status:'invalid'})).status,400)
  assert.equal((await api(`/api/leads/${leadID}`,'PATCH',{status:'closed_won'})).status,200)
  saved=await p.findByID({collection:'leads',id:leadID,depth:0})
  assert.deepEqual(summarizeLeads([saved]).funnel.map(row=>row.count),[1,1,1,1])
  await page.goto(base+`/admin/collections/leads/${leadID}`)
  await page.getByText(note,{exact:true}).or(page.locator('textarea').filter({hasText:note})).first().waitFor()
  await page.screenshot({path:'docs/verification/business-followup.png',fullPage:true})

  // Ensure an older lead remains reachable after the first API page.
  for(let index=0;index<101;index++){
   const record=await p.create({collection:'leads',data:{companyName:`分页验证 ${stamp} ${index}`,contactName:'分页测试',email:`page-${stamp}@example.com`,application:'consumer',status:'new'}})
   created.push({collection:'leads',id:record.id})
  }
  await page.goto(base+'/admin/pipeline')
  await page.getByLabel(`${saved.companyName} 销售阶段`).waitFor()
  await page.getByLabel('搜索公司').fill(saved.companyName)
  assert.equal(await page.locator('.ic-pipeline__card').count(),1)

  const image=await p.create({collection:'media',data:{alt:`业务配图 ${stamp}`},file:{data:await fs.readFile('public/images/chip.png'),mimetype:'image/png',name:`verify-${stamp}.png`,size:(await fs.stat('public/images/chip.png')).size}})
  created.push({collection:'media',id:image.id})
  for(const collection of ['products','applications','news'] as const){
   const title=`业务内容 ${collection} ${stamp}`
   const data=collection==='products'?{publicationStatus:'published',name:title,slug:`verify-${stamp}`,category:'UFS',description:'后台创建并验证官网可见',interface:'verify-interface',isSample:true}:collection==='applications'?{title,slug:`verify-${stamp}`,description:'应用场景验证',image:image.id}:{title,slug:`verify-${stamp}`,summary:'新闻摘要验证',content:richText('这是后台维护的验证正文。'),image:image.id,isSample:true}
   const result=await api(`/api/${collection}`,'POST',data)
   assert.equal(result.status,201,JSON.stringify(result.body))
   const id=result.body.doc.id;created.push({collection,id})
   await page.goto(`${base}/${collection}/verify-${stamp}`)
   await page.getByRole('heading',{name:title,exact:true}).waitFor()
   if(collection!=='products'){
    await page.getByAltText(image.alt).scrollIntoViewIfNeeded()
    await page.waitForFunction(alt=>Array.from(document.images).some(el=>el.alt===alt&&el.complete&&el.naturalWidth>0),image.alt)
   }
   const updated=`${title} 更新`
   assert.equal((await api(`/api/${collection}/${id}`,'PATCH',collection==='products'?{name:updated}:{title:updated})).status,200)
   await page.reload();await page.getByRole('heading',{name:updated,exact:true}).waitFor()
   if(collection==='products'){
    await page.getByRole('link',{name:'咨询产品与样品'}).click()
    assert.ok((await page.getByLabel('项目需求',{exact:true}).inputValue()).includes(updated))
   }
   assert.equal((await api(`/api/${collection}/${id}`,'DELETE')).status,200)
   created.splice(created.findIndex(record=>record.collection===collection&&record.id===id),1)
   const response=await page.goto(`${base}/${collection}/verify-${stamp}`)
   assert.equal(response?.status(),404)
  }
  assert.equal((await api('/api/globals/site-settings','POST',{brandName:'业务验证品牌',tagline:'业务验证标语',contactEmail:'verify@example.com',phone:'4000000000',address:'业务验证地址'})).status,200)
  await page.goto(base+'/inquiry');await page.locator('footer').getByText('业务验证品牌',{exact:false}).first().waitFor()
  assert.equal(await page.locator('footer a[href="mailto:verify@example.com"]').count(),1)
  assert.equal(await page.locator('footer a[href="tel:4000000000"]').count(),1)
  await page.locator('footer').getByText('业务验证地址',{exact:true}).waitFor()
  assert.equal((await api('/api/globals/theme-config','POST',{enable3D:false,heroStyle:'static-image',primaryColor:'#123456'})).status,200)
  await page.goto(base+'/');assert.equal(await page.locator('canvas').count(),0)
  assert.equal(await page.locator('body').evaluate(el=>el.style.getPropertyValue('--primary')),'#123456')
  const session=crypto.randomUUID()
  const analytics=await fetch(base+'/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'pageview',path:'/verify-business',source:'verification',session})})
  assert.equal(analytics.status,204)
  const events=await p.find({collection:'analytics',where:{session:{equals:session}}});assert.equal(events.totalDocs,1)
  try{
   const listed=await api(`/api/analytics?where[session][equals]=${session}`)
   assert.equal(listed.status,200);assert.equal(listed.body.totalDocs,1)
   await page.goto(base+'/admin/collections/analytics')
   await page.locator('.table').waitFor()
  }finally{await p.delete({collection:'analytics',id:events.docs[0].id})}
  console.log('PASS: assignment, sales follow-up, all seven stages, persisted history, funnel, >100 leads, content CRUD, uploaded images, inquiry prefill, settings, theme, analytics and role boundaries.')
 }finally{
  await p.updateGlobal({slug:'site-settings',data:settings})
  await p.updateGlobal({slug:'theme-config',data:theme})
  for(const record of created.reverse())await p.delete({collection:record.collection,id:record.id})
 }
}



