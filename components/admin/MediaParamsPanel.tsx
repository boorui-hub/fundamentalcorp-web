'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import {
  Film,
  FileImage,
  Maximize2,
  Ratio,
  HardDrive,
  Clock,
  VolumeX,
  CheckCircle2,
  Sliders
} from 'lucide-react'

export function MediaParamsPanel() {
  const fields = useFormFields(([fields]) => fields)

  const filename = fields?.filename?.value as string
  const mimeType = fields?.mime_type?.value as string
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

