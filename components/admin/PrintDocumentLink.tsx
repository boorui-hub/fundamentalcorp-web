'use client'
import {useDocumentInfo} from '@payloadcms/ui'
export function PrintDocumentLink(){
 const {id,collectionSlug}=useDocumentInfo()
 if(!id||!['quotes','orders'].includes(collectionSlug||''))return null
 return <a className="ic-action-secondary" href={`/business/print/${collectionSlug}/${id}`} target="_blank" rel="noreferrer">打印已保存单据 / 保存 PDF ↗</a>
}
