import nextEnv from '@next/env'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config}),base=process.env.TEST_BASE_URL||'http://127.0.0.1:3100',id=crypto.randomUUID(),email=`auth-${id}@example.com`,password='VerifySecure123!'+id
let browser,userID:number|undefined
try{
 assert.ok((await p.count({collection:'users'})).totalDocs>0,'Requires initialized local admin')
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors:string[]=[];page.on('pageerror',e=>errors.push(page.url()+' '+e.message))
 await page.goto(base+'/admin/login?manual=1');await page.screenshot({path:'docs/verification/auth-login-desktop.png',fullPage:true});await page.getByRole('link',{name:'注册账号',exact:true}).click()
 await page.getByLabel('姓名',{exact:true}).fill('注册验证');await page.getByLabel('电子邮箱',{exact:true}).fill(email);await page.getByLabel('密码',{exact:true}).fill(password);await page.getByLabel('确认密码',{exact:true}).fill(password);await page.locator('input[name=consent]').check();await page.getByRole('button',{name:'提交注册申请'}).click();await page.locator('.ic-auth-success').waitFor()
 const user=(await p.find({collection:'users',where:{email:{equals:email}}})).docs[0];userID=user.id;assert.equal(user.role,'sales');assert.equal(user.approved,false);await page.screenshot({path:'docs/verification/auth-register-desktop.png',fullPage:true})
 const duplicate=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'伪造角色',email,password,confirmPassword:password,consent:true,role:'admin',approved:true})});assert.equal(duplicate.status,200);assert.equal((await p.findByID({collection:'users',id:user.id})).approved,false);assert.equal((await p.count({collection:'users',where:{email:{equals:email}}})).totalDocs,1)
 await page.goto(base+'/admin/login?manual=1');await page.getByLabel('电子邮箱',{exact:true}).fill(email);await page.getByLabel('密码',{exact:true}).fill(password);await page.locator('button[type=submit]').click();await page.locator('.ic-auth-error').waitFor();assert.match(await page.locator('.ic-auth-error').innerText(),/审核/);assert.ok(!((await page.context().cookies()).some(c=>c.name==='payload-token')))
 await p.update({collection:'users',id:user.id,data:{approved:true}});await page.locator('button[type=submit]').click();await page.waitForURL(base+'/admin');await page.getByRole('heading',{name:'业务概览',exact:true}).waitFor()
 const update=await page.evaluate(async id=>{const r=await fetch('/api/users/'+id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'admin',approved:false})});return r.status},user.id);assert.equal(update,200);const checked=await p.findByID({collection:'users',id:user.id});assert.equal(checked.role,'sales');assert.equal(checked.approved,true)
 await page.setViewportSize({width:390,height:844});for(const mode of ['login','register']){await page.goto(base+'/admin/'+mode+(mode==='login'?'?manual=1':''));await page.screenshot({path:`docs/verification/auth-${mode}-mobile.png`,fullPage:true});assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true)}assert.deepEqual(errors,[]);console.log('PASS: registration UI, pending sales account, duplicate/role injection protection, pending login rejected, approved login success, self privilege update denied, desktop/mobile screenshots.')
}finally{await browser?.close();if(userID)await p.delete({collection:'users',id:userID});else await p.delete({collection:'users',where:{email:{equals:email}}});await p.destroy()}
process.exit(0)






