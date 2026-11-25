'use client'

import {useState,type FormEvent} from 'react'
import Link from 'next/link'
import type {PageBlock} from '@/lib/builder'
import {builderLeadPayload} from '@/lib/builder'

export default function BuilderLeadForm({block}:{block:PageBlock}){
 const options=block as {title?:string|null;text?:string|null;formGoal?:string|null;showCompany?:boolean|null;showApplication?:boolean|null;showEstimatedVolume?:boolean|null}
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [success,setSuccess]=useState(false)
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(busy)return
  const form=event.currentTarget
  const data=builderLeadPayload(new FormData(form),options)
  if(!data.consent){setMessage('请先阅读隐私政策并同意处理本次询盘。');return}
  setBusy(true);setMessage('')
  try{
   const response=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,submissionId:crypto.randomUUID(),utmSource:'builder_lead_form'})})
   const body=await response.json()
   if(!response.ok)throw new Error(body.error||'提交失败，请稍后重试')
   setSuccess(true);setMessage('需求已成功提交，我们将通过您留下的联系方式与您沟通。');form.reset()
  }catch(error){setMessage(error instanceof Error?error.message:'网络异常，请重试。')}
  finally{setBusy(false)}
 }
 return <section className="builder-content builder-lead-form">
  <div className="builder-lead-copy"><p className="eyebrow">B2B INQUIRY & SAMPLE REQUEST</p><h2>{options.title||'获取产品选型支持与样品评估'}</h2><p>{options.text||options.formGoal||'填写项目需求，确认规格、适配与下一步验证计划。'}</p></div>
  <form onSubmit={submit}>
   {options.showCompany!==false&&<label>公司名称 *<input required minLength={2} maxLength={120} name="companyName" autoComplete="organization"/></label>}
   <label>联系人 *<input required maxLength={80} name="contactName" autoComplete="name"/></label>
   <label>电子邮箱 *<input required type="email" maxLength={180} name="email" autoComplete="email"/></label>
   <label>联系电话<input maxLength={40} name="phone" autoComplete="tel"/></label>
   {options.showApplication!==false&&<label>应用领域 *<select required name="application" defaultValue=""><option value="" disabled>请选择应用领域</option><option value="automotive">汽车电子</option><option value="industrial">工业控制</option><option value="security">安防监控</option><option value="medical">医疗设备</option><option value="consumer">消费电子</option></select></label>}
   {options.showEstimatedVolume!==false&&<label>预计采购规模<input maxLength={80} name="estimatedVolume" placeholder="选填，如 10,000 件/年"/></label>}
   <label className="builder-lead-requirement">项目需求 *<textarea required minLength={10} maxLength={5000} name="requirement" rows={4} placeholder="请描述主控平台、容量、接口、工作温度与项目时间。"/></label>
   <label className="builder-lead-consent"><input required type="checkbox" name="consent"/>我已阅读<Link href="/privacy" target="_blank">隐私政策</Link>，同意为处理本次询盘使用所填信息。</label>
   {message&&<p className={success?'builder-form-status':'builder-form-error'} role={success?'status':'alert'}>{message}</p>}
   <button type="submit" disabled={busy||success}>{busy?'正在提交…':success?'已提交':'提交需求'}</button>
  </form>
 </section>
}
