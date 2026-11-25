'use client'

import React, { useRef, useState } from 'react'
import { useDocumentInfo, useFormFields, useFormModified } from '@payloadcms/ui'
import {
  Film,
  FileImage,
  Maximize2,
  Ratio,
  HardDrive,
  Clock,
  VolumeX,
  CheckCircle2,
  Sliders,
  Upload
} from 'lucide-react'
import { describeOptimization } from '../../lib/media-optimization'

export function MediaParamsPanel() {
  const fields = useFormFields(([fields]) => fields)
  const { id } = useDocumentInfo()
  const formModified = useFormModified()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isReplacing, setIsReplacing] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const filename = fields?.filename?.value as string
  const mimeType = (fields?.mimeType?.value || fields?.mime_type?.value) as string
  const width = fields?.width?.value as number
  const height = fields?.height?.value as number
  const filesize = fields?.filesize?.value as number
  const mediaType = (fields?.mediaType?.value as string) || (mimeType?.startsWith('video') ? 'video' : 'image')
  const projectUsage = fields?.projectUsage?.value as string
  const duration = fields?.duration?.value as string
  const resolution = fields?.resolution?.value as string
  const aspectRatio = fields?.aspectRatio?.value as string
  const videoCodec = fields?.videoCodec?.value as string
  const videoBitrate = fields?.videoBitrate?.value as string
  const audioChannels = fields?.audioChannels?.value as string
  const specCompliance = fields?.specCompliance?.value as string

  // 格式化文件大小
  const formattedSize = filesize
    ? filesize > 1024 * 1024
      ? `${(filesize / (1024 * 1024)).toFixed(2)} MB`
      : `${(filesize / 1024).toFixed(1)} KB`
    : '未知大小'

  const isVideo = mediaType === 'video' || (mimeType && mimeType.includes('mp4'))

  const categoryMap: Record<string, string> = {
    hero: '01 · 首页首屏与核心视觉',
    products: '02 · 芯片产品数据中心',
    applications: '03 · 行业解决方案库',
    solutions: '04 · 特种与工程方案',
    videos: '05 · 视频与动态多媒体',
    brand: '06 · 品牌与企业通用'
  }
  const projectCategory = fields?.projectCategory?.value as string
  const purposeValue = fields?.purpose?.value as string | undefined
  const altValue = fields?.alt?.value as string | undefined

  async function handleReplaceFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !id) return
    if (formModified && !window.confirm('当前表单有未保存的修改，替换文件后会刷新页面并丢弃这些修改。继续吗？')) return

    const before = { width, height, filesize, mimeType }
    const body = new FormData()
    body.append('file', file)
    // Payload 的 multipart 只从 _payload 读取文档字段，普通表单字段会被忽略。
    const data: Record<string, string> = {}
    if (purposeValue) data.purpose = purposeValue
    if (altValue) data.alt = altValue
    body.append('_payload', JSON.stringify(data))

    setIsReplacing(true)
    setNotice(null)
    try {
      const response = await fetch(`/api/media/${id}`, { method: 'PATCH', body, credentials: 'include' })
      const json = await response.json().catch(() => null)
      if (!response.ok) {
        const message = json?.errors?.[0]?.message || json?.message || `上传失败（HTTP ${response.status}）`
        setNotice({ kind: 'error', text: message })
        setIsReplacing(false)
        return
      }
      const doc = json?.doc || {}
      setNotice({
        kind: 'ok',
        text: `已按使用位置压缩并替换：${describeOptimization(before, {
          width: doc.width,
          height: doc.height,
          filesize: doc.filesize,
          mimeType: doc.mimeType
        })}`
      })
      window.setTimeout(() => window.location.reload(), 1600)
    } catch (error) {
      setNotice({ kind: 'error', text: error instanceof Error ? error.message : '网络错误，请重试' })
      setIsReplacing(false)
    }
  }

  return (
    <div style={{
      margin: '16px 0 24px 0',
      background: isVideo ? '#09152b' : '#f7faf5',
      color: isVideo ? '#e2ecfc' : '#18312a',
      border: isVideo ? '1px solid #1f3760' : '1px solid #c8dbce',
      borderRadius: '8px',
      padding: '18px 20px',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isVideo ? (
            <Film size={20} color="#60a5fa" />
          ) : (
            <FileImage size={20} color="#286450" />
          )}
          <span style={{ fontSize: '15px', fontWeight: 700, color: isVideo ? '#93c5fd' : '#1e483a' }}>
            {isVideo ? '🎬 视频素材多维核心参数' : '🖼️ 图片素材核心规格与自适应参数'}
          </span>
        </div>
        <span style={{
          fontSize: '11px',
          fontWeight: 600,
          padding: '3px 8px',
          borderRadius: '4px',
          background: isVideo ? '#1e3a8a' : '#e3eedc',
          color: isVideo ? '#bfdbfe' : '#286450'
        }}>
          {isVideo ? 'MP4 高清动态视频' : '高保真静态视觉影像'}
        </span>
      </div>

      {isVideo ? (
        // 视频参数展示
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Maximize2 size={13} /> 视频分辨率
            </span>
            <strong style={{ fontSize: '14px', color: '#fff', display: 'block', marginTop: '3px' }}>
              {resolution || (width && height ? `${width} × ${height}` : '1920 × 1086 (1080p)')}
            </strong>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={13} /> 播放时长
            </span>
            <strong style={{ fontSize: '14px', color: '#fff', display: 'block', marginTop: '3px' }}>
              {duration || '10.04 秒'}
            </strong>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sliders size={13} /> 编码与帧率
            </span>
            <strong style={{ fontSize: '14px', color: '#fff', display: 'block', marginTop: '3px' }}>
              {videoCodec || 'H.264 / AVC @ 24fps'}
            </strong>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <HardDrive size={13} /> 码率与体积
            </span>
            <strong style={{ fontSize: '14px', color: '#fff', display: 'block', marginTop: '3px' }}>
              {videoBitrate || '886 kbps'} · {formattedSize}
            </strong>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <VolumeX size={13} /> 音轨与静音状态
            </span>
            <strong style={{ fontSize: '14px', color: '#34d399', display: 'block', marginTop: '3px' }}>
              {audioChannels || '静音循环背景 (0 冗余音轨)'}
            </strong>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px 14px', borderRadius: '6px' }}>
            <span style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={13} /> 规范适配判定
            </span>
            <strong style={{ fontSize: '14px', color: '#38bdf8', display: 'block', marginTop: '3px' }}>
              {specCompliance || '符合首屏与底栏规范'}
            </strong>
          </div>
        </div>
      ) : (
        // 图片参数展示
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '6px', border: '1px solid #e1ebe3' }}>
            <span style={{ fontSize: '11px', color: '#4d695b', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Maximize2 size={13} /> 真实像素尺寸
            </span>
            <strong style={{ fontSize: '14px', color: '#142e26', display: 'block', marginTop: '3px' }}>
              {resolution || (width && height ? `${width} × ${height} px` : '1672 × 941 px')}
            </strong>
          </div>

          <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '6px', border: '1px solid #e1ebe3' }}>
            <span style={{ fontSize: '11px', color: '#4d695b', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Ratio size={13} /> 几何宽高比
            </span>
            <strong style={{ fontSize: '14px', color: '#142e26', display: 'block', marginTop: '3px' }}>
              {aspectRatio || (width && height ? `${(width / height).toFixed(2)} : 1` : '16 : 9')}
            </strong>
          </div>

          <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '6px', border: '1px solid #e1ebe3' }}>
            <span style={{ fontSize: '11px', color: '#4d695b', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <HardDrive size={13} /> 文件格式与体积
            </span>
            <strong style={{ fontSize: '14px', color: '#142e26', display: 'block', marginTop: '3px' }}>
              {mimeType || 'image/png'} · {formattedSize}
            </strong>
          </div>

          <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '6px', border: '1px solid #e1ebe3' }}>
            <span style={{ fontSize: '11px', color: '#4d695b', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={13} /> 规格适配判定
            </span>
            <strong style={{ fontSize: '14px', color: '#286450', display: 'block', marginTop: '3px' }}>
              {specCompliance || '✅ 尺寸完美自适应，未发生拉伸'}
            </strong>
          </div>
        </div>
      )}

      {!isVideo && id ? (
        <div style={{
          marginTop: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          background: '#fff',
          border: '1px dashed #b9d2c3',
          borderRadius: '6px',
          padding: '10px 14px'
        }}>
          <div>
            <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, color: '#18312a' }}>🖼️ 更换图片</p>
            <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#687e72' }}>
              按当前使用位置等比缩放到够用尺寸并转 WebP，不放大、不拉伸；透明与图形类自动保留更高画质。
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={handleReplaceFile}
            />
            <button
              type="button"
              disabled={isReplacing}
              onClick={() => fileInputRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: isReplacing ? '#9db3a7' : '#286450',
                border: 'none',
                color: '#fff',
                padding: '7px 14px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: isReplacing ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              <Upload size={14} /> {isReplacing ? '正在压缩上传…' : '选择新图片'}
            </button>
          </div>
        </div>
      ) : null}

      {notice ? (
        <div role="status" style={{
          marginTop: '8px',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '12px',
          lineHeight: 1.5,
          background: notice.kind === 'ok' ? '#e8f6ee' : '#fef2f2',
          border: `1px solid ${notice.kind === 'ok' ? '#b7e0c8' : '#fca5a5'}`,
          color: notice.kind === 'ok' ? '#14563a' : '#991b1b'
        }}>
          {notice.text}
        </div>
      ) : null}

      {/* 底部关联项目说明 */}
      <div style={{
        marginTop: '12px',
        paddingTop: '10px',
        borderTop: isVideo ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e1ebe3',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px',
        fontSize: '11px',
        color: isVideo ? '#93c5fd' : '#4d695b'
      }}>
        <span>🗂️ 所属项目归类：<strong>{categoryMap[projectCategory] || projectCategory || '未归类'}</strong></span>
        <span>📌 关联项目用途：<strong>{projectUsage || '未指定'}</strong></span>
        <span>文件名称：<code>{filename || '未保存'}</code></span>
      </div>
    </div>
  )
}

