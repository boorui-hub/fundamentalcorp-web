'use client'

import Link from 'next/link'
import {useRouter} from 'next/navigation'
import React,{useState} from 'react'
import {useAuth} from '@payloadcms/ui'
import {Eye,Pencil,Trash2} from 'lucide-react'

type RowActionsProps = {
  collectionSlug?: string
  rowData?: {id?: number|string; slug?: string|null}
  viewBase?: string
}

export function RowActionsCell({collectionSlug,rowData,viewBase}:RowActionsProps){
  const router=useRouter()
  const {permissions}=useAuth()
  const [deleting,setDeleting]=useState(false)
  const id=rowData?.id
  if(!id||!collectionSlug)return null
  const canDelete=Boolean(permissions?.collections?.[collectionSlug]?.delete)
  const editURL=`/admin/collections/${collectionSlug}/${encodeURIComponent(String(id))}`
  const publicURL=viewBase&&rowData?.slug?`${viewBase}/${rowData.slug}`:null
  const handleDelete=async()=>{
    if(!window.confirm('确定删除这条内容吗？此操作不可撤销。'))return
    setDeleting(true)
    try{
      const res=await fetch(`/api/${collectionSlug}/${id}`,{method:'DELETE',credentials:'include'})
      if(!res.ok)throw new Error('删除失败，请重试。')
      router.refresh()
    }catch(err){
      window.alert(err instanceof Error?err.message:'删除失败')
    }finally{
      setDeleting(false)
    }
  }
  return (
    <span className="ic-row-actions">
      {publicURL?(
        <a className="ic-row-actions__btn" href={publicURL} target="_blank" rel="noreferrer" title="在前台查看" aria-label="在前台查看">
          <Eye size={15}/>
        </a>
      ):null}
      <Link className="ic-row-actions__btn" href={editURL} title="编辑" aria-label="编辑">
        <Pencil size={15}/>
      </Link>
      {canDelete?(
        <button className="ic-row-actions__btn ic-row-actions__btn--danger" type="button" onClick={handleDelete} disabled={deleting} title="删除" aria-label="删除">
          <Trash2 size={15}/>
        </button>
      ):null}
    </span>
  )
}

export function RowActionsField(){return null}
