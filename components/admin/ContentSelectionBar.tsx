'use client'

import {useState} from 'react'
import {usePathname, useRouter} from 'next/navigation'
import {useConfig,useSelection} from '@payloadcms/ui'
import {bulkStatusData, bulkTargets, bulkUpdateUrl, summarizeBulk, type BulkScope, type BulkStatusAction, type BulkSummary} from '../../lib/admin-bulk'

type BulkAction='edit'|'delete'

const TRIGGER_SELECTORS:Record<BulkAction,string>={
  edit: '.list-header__actions .edit-many__toggle button',
  delete: '.list-header__actions .delete-documents__toggle',
}
/* 只有产品列表要批量上下架：这是用户 2026-10-24 定的范围（其它列表保持现状）。 */
const STATUS_BULK_SLUGS=['products']
const STATUS_LABELS:Record<BulkStatusAction,string>={publish:'批量发布',unpublish:'批量下架'}

/* 内容集合列表的批量操作条：替代 Payload 原生位于标题右侧的列表选择条，
   让选中状态以深绿色横条落在表格卡片顶部（与内容后台设计稿一致）。
   深浅两套操作条会触发同一个抽屉/确认框，所以这里只负责点击原生按钮。 */
export function ContentSelectionBar(){
  const pathname=usePathname()
  const router=useRouter()
  const {getEntityConfig}=useConfig()
  const {count, selectedIDs, selectAll, totalDocs, toggleAll}=useSelection()
  const collectionSlug=pathname?.split('/')[3]
  const [busy,setBusy]=useState<BulkStatusAction|null>(null)
  const [result,setResult]=useState<{action:BulkStatusAction;summary:BulkSummary}|null>(null)
  if(!collectionSlug||count===0)return null
  if(!getEntityConfig({collectionSlug}))return null
  const selectingAll=String(selectAll)==='allAvailable'
  const supportsStatusBulk=STATUS_BULK_SLUGS.includes(collectionSlug)
  const trigger=(action:BulkAction)=>{
    document.querySelector<HTMLButtonElement>(TRIGGER_SELECTORS[action])?.click()
  }
  async function runStatus(action:BulkStatusAction){
    const ids=selectedIDs ?? []
    if(!ids.length){
      setResult({action,summary:{ok:0,failed:1,failures:['没有勾选到具体的行，请在本页逐行打勾。']}})
      return
    }
    setBusy(action)
    setResult(null)
    try{
      /* 批量选择上下文只有 id，状态要从服务端读：先按 id 查一次当前发布状态，
         再只对真正需要改的行发写请求，避免把已发布的行重写一遍、多出无意义的版本记录。 */
      const readRes=await fetch(bulkUpdateUrl(collectionSlug as string,{ids}),{
        credentials:'include',
        headers:{Accept:'application/json'},
      })
      const readJson=await readRes.json().catch(()=>({}))
      const rows=(readJson.docs ?? []) as {id:string|number;publicationStatus?:string|null}[]
      const targets=bulkTargets(rows,action)
      if(!targets.length){
        setResult({action,summary:{ok:0,failed:0,failures:[`选中的 ${rows.length} 行已经是${action==='publish'?'已发布':'草稿'}状态，没有需要改的。`]}})
        return
      }
      /* 只按勾选到的行 id 写；「全选全部」时不用 where 兜底——列表地址栏里只有筛选条件，
         搜索框的关键词不在其中，按 where 发写请求会波及当前看不到的行。 */
      const scope:BulkScope={ids:targets.map(row=>row.id)}
      if(!window.confirm(`确定把选中的 ${targets.length} 行${action==='publish'?'发布到官网':'从官网下架'}？`))return
      const res=await fetch(bulkUpdateUrl(collectionSlug as string,scope),{
        method:'PATCH',
        credentials:'include',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify(bulkStatusData(action)),
      })
      const json=await res.json().catch(()=>({}))
      const summary=summarizeBulk(json)
      if(!res.ok&&!summary.failed&&!summary.ok)summary.failed=1,summary.failures.push(`服务端返回 ${res.status}，请刷新后逐条确认。`)
      setResult({action,summary})
      router.refresh()
    }catch{
      setResult({action,summary:{ok:0,failed:ids.length,failures:['请求没有发出去，检查本地服务是否在跑。']}})
    }finally{
      setBusy(null)
    }
  }
  return (
    <div className="ic-bulkbar">
      <span className="ic-bulkbar__count">
        已选 <strong>{count}</strong> 项{selectingAll?'（当前筛选下的全部内容）':''}
      </span>
      <div className="ic-bulkbar__actions">
        {!selectingAll&&count<totalDocs?(
          <button className="ic-bulkbar__selectall" type="button" onClick={()=>toggleAll(true)}>
            全选全部 {totalDocs} 项
          </button>
        ):null}
        {supportsStatusBulk?(
          <>
            <button
              className="ic-bulkbar__btn"
              disabled={busy!==null||selectingAll}
              title={selectingAll?'请只勾选本页的行：全选全部时搜索关键词不会带进写请求':''}
              type="button"
              onClick={()=>runStatus('publish')}
            >
              {busy==='publish'?'发布中…':'批量发布'}
            </button>
            <button
              className="ic-bulkbar__btn"
              disabled={busy!==null||selectingAll}
              title={selectingAll?'请只勾选本页的行：全选全部时搜索关键词不会带进写请求':''}
              type="button"
              onClick={()=>runStatus('unpublish')}
            >
              {busy==='unpublish'?'下架中…':'批量下架'}
            </button>
          </>
        ):null}
        <button className="ic-bulkbar__btn" type="button" onClick={()=>trigger('edit')}>
          批量编辑
        </button>
        <button className="ic-bulkbar__btn ic-bulkbar__btn--danger" type="button" onClick={()=>trigger('delete')}>
          删除
        </button>
      </div>
      {result?(
        <div className={`ic-bulkbar__result ic-bulkbar__result--${result.summary.failed?'warn':'ok'}`} role="status">
          {result.summary.ok+result.summary.failed>0?(
            <span>
              {STATUS_LABELS[result.action]}：成功 {result.summary.ok} 项，未通过 {result.summary.failed} 项
            </span>
          ):null}
          {result.summary.failures.length?(
            <ul>{result.summary.failures.map((message,i)=>(<li key={`${i}-${message}`}>{message}</li>))}</ul>
          ):null}
          <button className="ic-bulkbar__result-close" type="button" onClick={()=>setResult(null)} aria-label="关闭提示">×</button>
        </div>
      ):null}
    </div>
  )
}
