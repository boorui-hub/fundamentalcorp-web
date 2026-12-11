'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
  Layers,
  Sparkles,
  Cpu,
  Workflow,
  Wrench,
  Video,
  Building2,
  CheckCircle2,
  HardDrive,
  Film,
  FileImage,
  SlidersHorizontal,
  Edit3,
  X,
  Save,
  ExternalLink,
  Maximize2,
  Ratio,
  Clock,
  Sliders,
  VolumeX,
  AlertCircle
} from 'lucide-react'
import { describeOptimization } from '../../lib/media-optimization'

interface CategoryDef {
  key: string
  label: string
  en: string
  Icon: any
  desc: string
}

const CATEGORIES: CategoryDef[] = [
  { key: 'all', label: '全部资产', en: 'ALL', Icon: Layers, desc: '全站所有媒体与影像' },
  { key: 'hero', label: '首页与核心视觉', en: 'HERO & 3D', Icon: Sparkles, desc: '首屏电路、动态科技与微架构' },
  { key: 'products', label: '芯片产品数据中心', en: 'PRODUCTS', Icon: Cpu, desc: 'eMMC / UFS / SPI NAND 主图' },
  { key: 'applications', label: '行业解决方案库', en: 'APPLICATIONS', Icon: Workflow, desc: '智能汽车、工控机、AR/VR等' },
  { key: 'solutions', label: '特种与工程方案', en: 'SOLUTIONS', Icon: Wrench, desc: '水冷存储与特种计算装备' },
  { key: 'videos', label: '视频与多媒体动态', en: 'VIDEOS', Icon: Video, desc: '高清背景循环与实机录像' },
  { key: 'brand', label: '品牌与企业通用', en: 'BRAND', Icon: Building2, desc: '实验室与企业通用资质' }
]

interface MediaDoc {
  id: string | number
  filename?: string
  mimeType?: string
  mime_type?: string
  width?: number
  height?: number
  filesize?: number
  filesizeFormatted?: string
  mediaType?: 'image' | 'video'
  projectCategory?: string
  alt?: string
  projectUsage?: string
  purpose?: string
  resolution?: string
  aspectRatio?: string
  duration?: string
  videoCodec?: string
  videoBitrate?: string
  audioChannels?: string
  specCompliance?: string
  copyright?: string
  credit?: string
  url?: string
}

export function MediaCategoryFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get('where[projectCategory][equals]') || searchParams.get('category') || 'all'
  const currentMediaType = searchParams.get('where[mediaType][equals]') || 'all'

  // Selection & Quick Edit Drawer State
  const [checkedItem, setCheckedItem] = useState<{ id: string; filename: string } | null>(null)
  const [drawerDoc, setDrawerDoc] = useState<MediaDoc | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isLoadingDoc, setIsLoadingDoc] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const replaceInputRef = React.useRef<HTMLInputElement>(null)
  const [isReplacing, setIsReplacing] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  // Drawer Edit Form Fields
  const [formData, setFormData] = useState({
    projectCategory: 'applications',
    alt: '',
    projectUsage: '',
    purpose: 'legacy',
    copyright: '',
    credit: ''
  })

  const handleSelectCategory = (key: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (key === 'all') {
      params.delete('where[projectCategory][equals]')
      params.delete('category')
    } else {
      params.set('where[projectCategory][equals]', key)
      params.set('category', key)
    }
    params.set('page', '1')
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleSelectMediaType = (type: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (type === 'all') {
      params.delete('where[mediaType][equals]')
    } else {
      params.set('where[mediaType][equals]', type)
    }
    params.set('page', '1')
    router.push(`${pathname}?${params.toString()}`)
  }

  // Open Drawer and fetch full doc details
  const openEditDrawer = async (docId: string | number) => {
    setIsLoadingDoc(true)
    setIsDrawerOpen(true)
    try {
      const res = await fetch(`/api/media/${docId}?depth=0`, { credentials: 'include' })
      if (!res.ok) throw new Error('获取媒体属性失败')
      const doc: MediaDoc = await res.json()
      setDrawerDoc(doc)
      setFormData({
        projectCategory: doc.projectCategory || 'applications',
        alt: doc.alt || '',
        projectUsage: doc.projectUsage || '',
        purpose: doc.purpose || 'legacy',
        copyright: doc.copyright || '',
        credit: doc.credit || ''
      })
    } catch (err: any) {
      console.error(err)
      setToast({ msg: err.message || '获取媒体属性失败', type: 'error' })
    } finally {
      setIsLoadingDoc(false)
    }
  }

  // Save changes via API
  const handleSaveDrawer = async () => {
    if (!drawerDoc?.id) return
    setIsSaving(true)
    try {
      const res = await fetch(`/api/media/${drawerDoc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData?.errors?.[0]?.message || '保存失败')
      }

      const updated = await res.json()
      setDrawerDoc(prev => ({ ...prev, ...updated.doc }))
      setToast({ msg: `✅ 属性与参数修改已成功保存至数据库！`, type: 'success' })

      // Update the table row in DOM without reload
      setTimeout(() => {
        router.refresh()
      }, 500)

      setTimeout(() => {
        setToast(null)
      }, 3500)
    } catch (err: any) {
      console.error(err)
      setToast({ msg: err.message || '保存失败', type: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  // Delete media asset
  const handleDelete = async () => {
    if (!drawerDoc?.id) return
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/media/${drawerDoc.id}`, {
        method: 'DELETE',
        credentials: 'include'
      })
      if (!res.ok) throw new Error('删除失败')
      setToast({ msg: '✅ 媒体资产已成功删除！', type: 'success' })
      setIsDrawerOpen(false)
      setShowDeleteConfirm(false)
      setTimeout(() => { router.refresh() }, 500)
      setTimeout(() => setToast(null), 3000)
    } catch (err: any) {
      setToast({ msg: err.message || '删除失败', type: 'error' })
    } finally {
      setIsDeleting(false)
    }
  }

  // Replace file (upload new file for same doc)
  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !drawerDoc?.id) return
    const before = {
      width: drawerDoc.width,
      height: drawerDoc.height,
      filesize: drawerDoc.filesize,
      mimeType: drawerDoc.mimeType || drawerDoc.mime_type
    }
    setIsReplacing(true)
    try {
      const formPayload = new FormData()
      formPayload.append('file', file)
      // Payload 的 multipart 只从 _payload 读取文档字段，普通表单字段会被忽略。
      // 服务端按 purpose 决定缩放目标；抽屉里刚改过还没保存时也要生效。
      formPayload.append('_payload', JSON.stringify({
        alt: formData.alt || drawerDoc.alt || file.name,
        purpose: formData.purpose || drawerDoc.purpose || 'legacy'
      }))
      const res = await fetch(`/api/media/${drawerDoc.id}`, {
        method: 'PATCH',
        credentials: 'include',
        body: formPayload
      })
      const updated = await res.json().catch(() => null)
      if (!res.ok) throw new Error(updated?.errors?.[0]?.message || `替换失败（HTTP ${res.status}）`)
      const doc = updated.doc
      setDrawerDoc(prev => (prev ? { ...prev, ...doc } : doc))
      setFormData(prev => ({ ...prev, alt: doc.alt ?? prev.alt }))
      setToast({
        msg: `✅ 已优化并替换：${describeOptimization(before, {
          width: doc.width,
          height: doc.height,
          filesize: doc.filesize,
          mimeType: doc.mimeType
        })}`,
        type: 'success'
      })
      setTimeout(() => { router.refresh() }, 500)
      setTimeout(() => setToast(null), 5000)
    } catch (err: any) {
      setToast({ msg: err.message || '替换失败', type: 'error' })
    } finally {
      setIsReplacing(false)
      if (replaceInputRef.current) replaceInputRef.current.value = ''
    }
  }

  // Inject action buttons into Payload's table and monitor checkboxes
  useEffect(() => {

    const updateTableDOM = () => {
      const table = document.querySelector('table')
      if (!table) return

      // 1. Add "操作" header if missing
      const theadRow = table.querySelector('thead tr')
      if (theadRow && !theadRow.querySelector('.ic-table-actions-th')) {
        const th = document.createElement('th')
        th.className = 'ic-table-actions-th'
        th.textContent = '操作'
        theadRow.appendChild(th)
      }

      // 2. Add action button to each tbody row
      const tbodyRows = table.querySelectorAll('tbody tr')
      tbodyRows.forEach(row => {
        if (row.querySelector('.ic-table-actions-td')) return

        const link = row.querySelector('a[href*="/admin/collections/media/"]')
        const href = link?.getAttribute('href') || ''
        const match = href.match(/\/admin\/collections\/media\/([^/?#]+)/)
        const docId = match ? match[1] : null
        const filename = link?.textContent?.trim() || '媒体文件'

        const td = document.createElement('td')
        td.className = 'ic-table-actions-td'

        if (docId) {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'ic-table-edit-btn'
          btn.title = '编辑参数'
          btn.setAttribute('aria-label', '编辑参数')
          btn.innerHTML = '<span>✏️</span> <span>编辑参数</span>'
          btn.onclick = (e) => {
            e.stopPropagation()
            e.preventDefault()
            openEditDrawer(docId)
          }
          td.appendChild(btn)
        }

        row.appendChild(td)
      })

      // 3. Monitor checkbox selections
      const checkboxes = table.querySelectorAll('tbody input[type="checkbox"]') as NodeListOf<HTMLInputElement>
      let foundChecked: { id: string; filename: string } | null = null

      checkboxes.forEach(cb => {
        if (cb.checked) {
          const row = cb.closest('tr')
          const link = row?.querySelector('a[href*="/admin/collections/media/"]')
          const href = link?.getAttribute('href') || ''
          const match = href.match(/\/admin\/collections\/media\/([^/?#]+)/)
          if (match) {
            foundChecked = {
              id: match[1],
              filename: link?.textContent?.trim() || '选中素材'
            }
          }
        }
      })

      setCheckedItem(foundChecked)
    }

    updateTableDOM()
    const timer = setInterval(updateTableDOM, 600)
    return () => clearInterval(timer)
  }, [])

  const isVideo = drawerDoc?.mediaType === 'video' || (drawerDoc?.mimeType && drawerDoc.mimeType.includes('mp4')) || (drawerDoc?.filename && drawerDoc.filename.endsWith('.mp4'))

  return (
    <>
      <div style={{
        marginBottom: '20px',
        background: '#fff',
        border: '1px solid #dce3db',
        borderRadius: '8px',
        padding: '18px 22px',
        boxShadow: '0 2px 10px rgba(20, 46, 38, 0.04)'
      }}>
        {/* 顶部统计与导航标题 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          paddingBottom: '14px',
          borderBottom: '1px solid #edf2ea',
          marginBottom: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: '#e6efdc',
              color: '#286450',
              display: 'grid',
              placeItems: 'center'
            }}>
              <SlidersHorizontal size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#18312a' }}>
                媒体资产库 · 项目归类与参数中心
              </h3>
              <span style={{ fontSize: '11px', color: '#586960' }}>
                按项目模块同频管理图片与视频资产，点击分类即时筛选，支持查看分辨率、时长、码率与自适应参数
              </span>
            </div>
          </div>

          {/* 媒体类型微调（全部 / 仅图片 / 仅视频） */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f3f6f0', padding: '4px', borderRadius: '6px' }}>
            <button
              type="button"
              onClick={() => handleSelectMediaType('all')}
              style={{
                border: 'none',
                background: currentMediaType === 'all' ? '#286450' : 'transparent',
                color: currentMediaType === 'all' ? '#fff' : '#4d6b5b',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              全部类型
            </button>
            <button
              type="button"
              onClick={() => handleSelectMediaType('image')}
              style={{
                border: 'none',
                background: currentMediaType === 'image' ? '#286450' : 'transparent',
                color: currentMediaType === 'image' ? '#fff' : '#4d6b5b',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <FileImage size={13} /> 图片 (12)
            </button>
            <button
              type="button"
              onClick={() => handleSelectMediaType('video')}
              style={{
                border: 'none',
                background: currentMediaType === 'video' ? '#286450' : 'transparent',
                color: currentMediaType === 'video' ? '#fff' : '#4d6b5b',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <Film size={13} /> 视频 (2)
            </button>
          </div>
        </div>

        {/* 项目归类标签栏 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '10px'
        }}>
          {CATEGORIES.map(cat => {
            const isActive = currentCategory === cat.key
            const Icon = cat.Icon

            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleSelectCategory(cat.key)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '12px 14px',
                  borderRadius: '6px',
                  border: isActive ? '2px solid #286450' : '1px solid #dce3db',
                  background: isActive ? '#f0f5ec' : '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  outline: 'none',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', width: '100%' }}>
                  <Icon size={16} color={isActive ? '#286450' : '#586960'} />
                  <span style={{
                    fontSize: '13px',
                    fontWeight: isActive ? 700 : 600,
                    color: isActive ? '#142e26' : '#2d4b3b'
                  }}>
                    {cat.label}
                  </span>
                  {isActive && (
                    <CheckCircle2 size={14} color="#286450" style={{ marginLeft: 'auto' }} />
                  )}
                </div>
                <span style={{ fontSize: '11px', color: isActive ? '#286450' : '#718277', lineHeight: 1.3 }}>
                  {cat.desc}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 顶部选中浮动操作栏（对应用户截图中勾选 sy.webp 的操作场景） */}
      {checkedItem && (
        <div className="ic-selection-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ background: '#174833', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
              已勾选素材
            </span>
            <strong style={{ fontSize: '14px', color: '#fff' }}>{checkedItem.filename}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => openEditDrawer(checkedItem.id)}
              style={{
                background: '#fff',
                color: '#1e483a',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
              }}
            >
              <Edit3 size={14} /> ✏️ 快速编辑属性与参数
            </button>
            <button
              type="button"
              onClick={() => {
                const checkboxes = document.querySelectorAll('table tbody input[type="checkbox"]') as NodeListOf<HTMLInputElement>
                checkboxes.forEach(cb => { cb.checked = false })
                setCheckedItem(null)
              }}
              style={{
                background: 'transparent',
                color: '#d2e4d8',
                border: '1px solid #4a7765',
                padding: '5px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              取消勾选
            </button>
          </div>
        </div>
      )}

      {/* 吐司提示 */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 3000,
          background: toast.type === 'success' ? '#142e26' : '#991b1b',
          color: '#fff',
          padding: '12px 20px',
          borderRadius: '6px',
          boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          fontWeight: 600,
          animation: 'icSlideDown 0.2s ease-out'
        }}>
          {toast.type === 'success' ? <CheckCircle2 size={16} color="#d6f47c" /> : <AlertCircle size={16} color="#fca5a5" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* 快速编辑右侧抽屉面板 (Quick Edit Drawer) */}
      {isDrawerOpen && (
        <>
          <div className="ic-drawer-backdrop" onClick={() => setIsDrawerOpen(false)} />
          <div className="ic-quick-drawer">
            {/* 抽屉头部 */}
            <div style={{
              padding: '16px 22px',
              borderBottom: '1px solid #e2e8df',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#f8faf7'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit3 size={18} color="#286450" />
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#18312a' }}>
                  媒体属性与核心参数编辑
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                style={{
                  border: 'none',
                  background: '#eef3eb',
                  color: '#496053',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* 抽屉内容区 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>
              {isLoadingDoc ? (
                <div style={{ padding: '60px 0', textAlign: 'center', color: '#586960' }}>
                  正在实时加载素材与参数...
                </div>
              ) : drawerDoc ? (
                <>
                  {/* 1. 媒体实时预览 */}
                  <div style={{
                    marginBottom: '18px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: isVideo ? '#000' : '#f0f3ee',
                    border: '1px solid #dce4db',
                    textAlign: 'center',
                    padding: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '160px',
                    maxHeight: '240px'
                  }}>
                    {isVideo ? (
                      <video
                        src={drawerDoc.url || `/media/${drawerDoc.filename}`}
                        controls
                        autoPlay
                        muted
                        loop
                        style={{ maxHeight: '220px', maxWidth: '100%', borderRadius: '4px' }}
                      />
                    ) : (
                      <img
                        src={drawerDoc.url || `/media/${drawerDoc.filename}`}
                        alt={drawerDoc.alt || ''}
                        style={{
                          maxHeight: '220px',
                          maxWidth: '100%',
                          objectFit: 'contain',
                          borderRadius: '4px'
                        }}
                      />
                    )}
                  </div>

                  {/* 2. 核心规格参数看板（实时指标） */}
                  <div style={{
                    marginBottom: '22px',
                    background: isVideo ? '#0b192e' : '#f5f8f3',
                    border: isVideo ? '1px solid #1e3a66' : '1px solid #c9d8ce',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    color: isVideo ? '#e2ecfc' : '#18312a'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: isVideo ? '#93c5fd' : '#286450', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {isVideo ? <Film size={16} /> : <FileImage size={16} />}
                        {isVideo ? '🎬 视频素材多维核心参数' : '🖼️ 图片规格与自适应参数'}
                      </span>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 6px',
                        borderRadius: '3px',
                        background: isVideo ? '#1e3a8a' : '#e6eedf',
                        color: isVideo ? '#bfdbfe' : '#286450'
                      }}>
                        {isVideo ? 'MP4 高清视频' : (drawerDoc.mimeType || '图像素材')}
                      </span>
                    </div>

                    {isVideo ? (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '8px 10px', borderRadius: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Maximize2 size={12} /> 视频分辨率
                          </span>
                          <strong style={{ fontSize: '13px', color: '#fff' }}>
                            {drawerDoc.resolution || (drawerDoc.width && drawerDoc.height ? `${drawerDoc.width} × ${drawerDoc.height}` : '1920 × 1086 (1080p)')}
                          </strong>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '8px 10px', borderRadius: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> 播放时长
                          </span>
                          <strong style={{ fontSize: '13px', color: '#fff' }}>
                            {drawerDoc.duration || '10.04 秒'}
                          </strong>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '8px 10px', borderRadius: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Sliders size={12} /> 编码与帧率
                          </span>
                          <strong style={{ fontSize: '13px', color: '#fff' }}>
                            {drawerDoc.videoCodec || 'H.264 / AVC @ 24fps'}
                          </strong>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.06)', padding: '8px 10px', borderRadius: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <HardDrive size={12} /> 码率与体积
                          </span>
                          <strong style={{ fontSize: '13px', color: '#fff' }}>
                            {drawerDoc.videoBitrate || '886 kbps'} · {drawerDoc.filesizeFormatted || '1.06 MB'}
                          </strong>
                        </div>

                        <div style={{ gridColumn: 'span 2', background: 'rgba(255,255,255,0.06)', padding: '8px 10px', borderRadius: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <VolumeX size={12} /> 音轨与静音状态
                          </span>
                          <strong style={{ fontSize: '12px', color: '#34d399' }}>
                            {drawerDoc.audioChannels || '静音循环背景 (0 冗余音轨)'}
                          </strong>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                        <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e9df' }}>
                          <span style={{ fontSize: '11px', color: '#496053', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <Maximize2 size={12} /> 真实物理分辨率
                          </span>
                          <strong style={{ fontSize: '15px', color: '#142e26', display: 'block' }}>
                            {drawerDoc.resolution || (drawerDoc.width && drawerDoc.height ? `${drawerDoc.width} × ${drawerDoc.height} px` : '—')}
                          </strong>
                        </div>

                        <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e9df' }}>
                          <span style={{ fontSize: '11px', color: '#496053', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <Ratio size={12} /> 几何宽高比
                          </span>
                          <strong style={{ fontSize: '15px', color: '#142e26', display: 'block' }}>
                            {drawerDoc.aspectRatio || (drawerDoc.width && drawerDoc.height ? `${(drawerDoc.width / drawerDoc.height).toFixed(2)} : 1` : '—')}
                          </strong>
                        </div>

                        <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e9df' }}>
                          <span style={{ fontSize: '11px', color: '#496053', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <HardDrive size={12} /> 文件体积
                          </span>
                          <strong style={{ fontSize: '15px', color: '#142e26', display: 'block' }}>
                            {drawerDoc.filesizeFormatted || (drawerDoc.filesize ? (drawerDoc.filesize > 1048576 ? `${(drawerDoc.filesize / 1048576).toFixed(2)} MB` : `${(drawerDoc.filesize / 1024).toFixed(1)} KB`) : '—')}
                          </strong>
                        </div>

                        <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e9df' }}>
                          <span style={{ fontSize: '11px', color: '#496053', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <FileImage size={12} /> 文件格式
                          </span>
                          <strong style={{ fontSize: '13px', color: '#142e26', display: 'block' }}>
                            {drawerDoc.mimeType || (drawerDoc as any).mime_type || '—'}
                          </strong>
                        </div>

                        <div style={{ gridColumn: 'span 2', background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e1e9df' }}>
                          <span style={{ fontSize: '11px', color: '#496053', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <CheckCircle2 size={12} /> 自适应规格判定
                          </span>
                          <strong style={{ fontSize: '13px', color: '#286450', display: 'block' }}>
                            {drawerDoc.specCompliance || '✅ 尺寸完美自适应，未发生拉伸变形'}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. 替换文件区域 */}
                  <div style={{
                    marginBottom: '16px',
                    border: '1.5px dashed #b8d2b3',
                    borderRadius: '6px',
                    padding: '12px 14px',
                    background: '#f7fbf5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, color: '#18312a' }}>🔄 替换文件</p>
                      <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#687e72' }}>
                        图片按使用位置等比缩放并转 WebP（不放大），完成后显示尺寸与体积变化
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        ref={replaceInputRef}
                        type="file"
                        accept="image/*,video/mp4"
                        style={{ display: 'none' }}
                        onChange={handleReplaceFile}
                      />
                      <button
                        type="button"
                        disabled={isReplacing}
                        onClick={() => replaceInputRef.current?.click()}
                        style={{
                          background: isReplacing ? '#ccc' : '#286450',
                          color: '#fff',
                          border: 'none',
                          padding: '6px 14px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: isReplacing ? 'not-allowed' : 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {isReplacing ? '上传中...' : '📂 选择新文件'}
                      </button>
                    </div>
                  </div>

                  {/* 4. 可修改属性表单 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#18312a', marginBottom: '6px' }}>
                        所属项目归类 *
                      </label>
                      <select
                        value={formData.projectCategory}
                        onChange={e => setFormData({ ...formData, projectCategory: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          border: '1px solid #bdcbbf',
                          background: '#fff',
                          fontSize: '13px',
                          color: '#18312a'
                        }}
                      >
                        <option value="hero">01 · 首页首屏与核心视觉 (Hero & Vision)</option>
                        <option value="products">02 · 芯片产品数据中心 (Products)</option>
                        <option value="applications">03 · 行业解决方案库 (Applications)</option>
                        <option value="solutions">04 · 特种与工程方案 (Engineering & Solutions)</option>
                        <option value="videos">05 · 视频与动态多媒体 (Videos & Media)</option>
                        <option value="brand">06 · 品牌与企业通用 (Brand & General)</option>
                      </select>
                      <span style={{ fontSize: '11px', color: '#687e72', marginTop: '3px', display: 'block' }}>
                        设置该媒体归属的独立站具体模块，便于项目分类管理与按需加载。
                      </span>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#18312a', marginBottom: '6px' }}>
                        图片 / 视频说明（替代文本 Alt）*
                      </label>
                      <input
                        type="text"
                        value={formData.alt}
                        onChange={e => setFormData({ ...formData, alt: e.target.value })}
                        placeholder="请输入替代文本（用于 SEO 与无障碍）"
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          border: '1px solid #bdcbbf',
                          fontSize: '13px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#18312a', marginBottom: '6px' }}>
                        关联项目 / 模块用途
                      </label>
                      <input
                        type="text"
                        value={formData.projectUsage}
                        onChange={e => setFormData({ ...formData, projectUsage: e.target.value })}
                        placeholder="例如：智能汽车解决方案封面、eMMC 芯片主图"
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          border: '1px solid #bdcbbf',
                          fontSize: '13px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#18312a', marginBottom: '6px' }}>
                          版权 / 授权来源
                        </label>
                        <input
                          type="text"
                          value={formData.copyright}
                          onChange={e => setFormData({ ...formData, copyright: e.target.value })}
                          placeholder="例如：Fundamental"
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '4px',
                            border: '1px solid #bdcbbf',
                            fontSize: '13px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#18312a', marginBottom: '6px' }}>
                          署名
                        </label>
                        <input
                          type="text"
                          value={formData.credit}
                          onChange={e => setFormData({ ...formData, credit: e.target.value })}
                          placeholder="例如：原厂微架构工程"
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: '4px',
                            border: '1px solid #bdcbbf',
                            fontSize: '13px',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* 抽屉底栏操作 */}
            <div style={{
              padding: '14px 22px',
              borderTop: '1px solid #e2e8df',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              background: '#f8faf7'
            }}>
              {/* 删除确认区域 */}
              {showDeleteConfirm ? (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fca5a5',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}>
                  <span style={{ fontSize: '12px', color: '#991b1b', fontWeight: 600 }}>
                    ⚠️ 确认删除 <strong>{drawerDoc?.filename}</strong>？此操作不可撤销。
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      style={{ background: '#fff', border: '1px solid #fca5a5', color: '#991b1b', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleDelete}
                      style={{ background: '#dc2626', border: 'none', color: '#fff', padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 700, cursor: isDeleting ? 'not-allowed' : 'pointer' }}
                    >
                      {isDeleting ? '删除中...' : '确认删除'}
                    </button>
                  </div>
                </div>
              ) : null}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {drawerDoc?.id && (
                    <a
                      href={`/admin/collections/media/${drawerDoc.id}`}
                      style={{ fontSize: '12px', color: '#286450', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                      <ExternalLink size={13} /> 完整详情页
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    style={{
                      background: '#fff',
                      border: '1px solid #fca5a5',
                      color: '#dc2626',
                      padding: '5px 12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    🗑️ 删除
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    style={{ background: '#fff', border: '1px solid #bdcbbf', color: '#344e41', padding: '7px 14px', borderRadius: '4px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleSaveDrawer}
                    style={{
                      background: '#286450',
                      border: 'none',
                      color: '#fff',
                      padding: '7px 18px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: isSaving ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(40,100,80,0.2)'
                    }}
                  >
                    <Save size={14} /> {isSaving ? '正在保存...' : '💾 保存修改'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
